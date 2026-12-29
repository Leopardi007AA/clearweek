// Clearweek scheduling engine.
// Pure functions, no dependencies, no network. Everything the app "decides" lives here.
//
// MODEL (say this in the video, it is simple and honest):
//   1. Every test needs `hours` of study, spread evenly over the `spread` days BEFORE the test.
//   2. Summing those hours per day gives the study load of each day.
//   3. A schedule is scored by: sum of (daily load)^2  +  8 for every pair of tests on the same day.
//      Squaring makes one terrible day cost more than two mild days.
//   4. Lower score = calmer schedule.

export type Assessment = {
  id: string;
  subject: string;
  date: string; // YYYY-MM-DD
  hours: number; // estimated study hours for this test
  spread: number; // number of days of preparation before the test (>= 1)
  locked: boolean; // true = the date cannot be moved by the optimizer
};

export type Calendar = {
  today: string; // YYYY-MM-DD (frozen in demo mode)
  holidays: string[]; // YYYY-MM-DD
  noticeDays: number; // minimum days between today and a new test
};

export type Weather = "clear" | "cloudy" | "storm";
export type Light = "green" | "amber" | "red";

export const MAX_SHIFT_DAYS = 14; // a test never moves more than 14 days from the wanted date
export const CLASH_PENALTY = 8; // per pair of tests on the same day
export const CLOUDY_AT = 2.5; // study hours/day at which a day starts to feel heavy
export const STORM_AT = 4; // study hours/day at which a day is a storm

const DAY = 86_400_000;
const toMs = (d: string) => Date.parse(d + "T00:00:00Z");
const round2 = (n: number) => Math.round(n * 100) / 100;

export const addDays = (d: string, n: number): string =>
  new Date(toMs(d) + n * DAY).toISOString().slice(0, 10);

export const weekday = (d: string): number => new Date(toMs(d)).getUTCDay(); // 0 = Sunday

export const mondayOf = (d: string): string => {
  const w = weekday(d);
  return addDays(d, w === 0 ? -6 : 1 - w);
};

export const isSchoolDay = (d: string, cal: Calendar): boolean =>
  weekday(d) !== 0 && weekday(d) !== 6 && !cal.holidays.includes(d);

/** Study hours landing on each day. */
export function dailyLoad(list: Assessment[]): Map<string, number> {
  const load = new Map<string, number>();
  for (const a of list) {
    for (let i = 1; i <= a.spread; i++) {
      const d = addDays(a.date, -i);
      load.set(d, (load.get(d) ?? 0) + a.hours / a.spread);
    }
  }
  return load;
}

function testsPerDay(list: Assessment[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const a of list) m.set(a.date, (m.get(a.date) ?? 0) + 1);
  return m;
}

/** Lower is better. */
export function score(list: Assessment[]): number {
  let s = 0;
  for (const h of dailyLoad(list).values()) s += h * h;
  for (const n of testsPerDay(list).values()) s += (CLASH_PENALTY * n * (n - 1)) / 2;
  return round2(s);
}

/** Allowed dates within +/- MAX_SHIFT_DAYS of the wanted date. */
export function candidates(wanted: string, cal: Calendar): string[] {
  const out: string[] = [];
  const first = addDays(cal.today, cal.noticeDays);
  for (let i = -MAX_SHIFT_DAYS; i <= MAX_SHIFT_DAYS; i++) {
    const d = addDays(wanted, i);
    if (d >= first && isSchoolDay(d, cal)) out.push(d);
  }
  return out;
}

export type Fact = {
  date: string;
  score: number; // score of the whole schedule if the test is placed on this date
  sameDay: number; // OTHER tests already on this date
  peak: number; // heaviest study day (hours) in the preparation window of this test
};

/** What happens if `test` is placed on `date`, given the other tests. */
export function evaluate(others: Assessment[], test: Assessment, date: string): Fact {
  const placed = { ...test, date };
  const all = [...others, placed];
  const load = dailyLoad(all);
  let peak = 0;
  for (let i = 1; i <= placed.spread; i++) peak = Math.max(peak, load.get(addDays(date, -i)) ?? 0);
  return {
    date,
    score: score(all),
    sameDay: others.filter((o) => o.date === date).length,
    peak: round2(peak),
  };
}

/** Traffic light for a Fact. */
export function light(f: Fact): Light {
  if (f.sameDay >= 1 || f.peak >= STORM_AT) return "red";
  if (f.peak >= CLOUDY_AT) return "amber";
  return "green";
}

/**
 * Best alternative dates for one test (the wanted date itself is excluded).
 * Ties are broken by: closest to the wanted date, then earliest date.
 */
export function suggest(others: Assessment[], test: Assessment, cal: Calendar, n = 3): Fact[] {
  const dist = (d: string) => Math.abs(toMs(d) - toMs(test.date));
  return candidates(test.date, cal)
    .filter((d) => d !== test.date)
    .map((d) => evaluate(others, test, d))
    .sort((a, b) => a.score - b.score || dist(a.date) - dist(b.date) || a.date.localeCompare(b.date))
    .slice(0, n);
}

export type Move = { id: string; from: string; to: string };

/**
 * "Fix my month": repeatedly apply the single best move (largest score drop) until no move helps.
 * Locked tests never move. No test ends more than MAX_SHIFT_DAYS from its ORIGINAL date.
 * Deterministic: same input, same output.
 */
export function optimize(list: Assessment[], cal: Calendar) {
  const cur = list.map((a) => ({ ...a }));
  const moves: Move[] = [];
  for (let step = 0; step < 200; step++) {
    const now = score(cur);
    let best: { i: number; date: string; score: number } | null = null;
    for (let i = 0; i < cur.length; i++) {
      if (cur[i].locked) continue;
      for (const date of candidates(list[i].date, cal)) {
        if (date === cur[i].date) continue;
        const s = score(cur.map((a, j) => (j === i ? { ...a, date } : a)));
        if (s < now - 0.001 && (!best || s < best.score)) best = { i, date, score: s };
      }
    }
    if (!best) break;
    moves.push({ id: cur[best.i].id, from: cur[best.i].date, to: best.date });
    cur[best.i].date = best.date;
  }
  return { assessments: cur, moves, before: score(list), after: score(cur) };
}

/** Forecast for the week starting on `monday`: clear / cloudy / storm. */
export function weekForecast(list: Assessment[], monday: string): Weather {
  const load = dailyLoad(list);
  const per = testsPerDay(list);
  let peak = 0;
  let clash = false;
  for (let i = 0; i < 7; i++) {
    const d = addDays(monday, i);
    peak = Math.max(peak, load.get(d) ?? 0);
    if ((per.get(d) ?? 0) >= 2) clash = true;
  }
  if (clash || peak >= STORM_AT) return "storm";
  return peak >= CLOUDY_AT ? "cloudy" : "clear";
}

/** Calm days = school days with at most one test and a study load below CLOUDY_AT. */
export function calmDays(list: Assessment[], cal: Calendar, from: string, to: string) {
  const load = dailyLoad(list);
  const per = testsPerDay(list);
  let calm = 0;
  let total = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (!isSchoolDay(d, cal)) continue;
    total++;
    if ((per.get(d) ?? 0) <= 1 && (load.get(d) ?? 0) < CLOUDY_AT) calm++;
  }
  return { calm, total };
}

/** Days on which a class has two or more tests. */
export function clashDays(list: Assessment[]): string[] {
  return [...testsPerDay(list)].filter(([, n]) => n >= 2).map(([d]) => d).sort();
}
