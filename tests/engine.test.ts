import { describe, expect, it } from "vitest";
import demo from "../content/demo-class.json";
import {
  addDays, calmDays, candidates, clashDays, dailyLoad, evaluate, isSchoolDay, light,
  mondayOf, optimize, score, suggest, weekForecast, MAX_SHIFT_DAYS,
  type Assessment, type Calendar,
} from "../src/engine/engine";

const cal: Calendar = { today: demo.frozenToday, holidays: demo.holidays, noticeDays: demo.noticeDays };
const L = demo.assessments as Assessment[];
const physics: Assessment = { id: "physics", subject: "Physics", date: "2027-01-27", hours: 5, spread: 4, locked: false };

describe("calendar helpers", () => {
  it("adds days across month ends", () => expect(addDays("2027-01-31", 1)).toBe("2027-02-01"));
  it("finds Monday", () => {
    expect(mondayOf("2027-01-27")).toBe("2027-01-25");
    expect(mondayOf("2027-01-31")).toBe("2027-01-25"); // Sunday belongs to the week before
  });
  it("weekends and holidays are not school days", () => {
    expect(isSchoolDay("2027-01-16", cal)).toBe(false); // Saturday
    expect(isSchoolDay("2027-01-06", cal)).toBe(false); // Epiphany
    expect(isSchoolDay("2027-01-18", cal)).toBe(true);
  });
});

describe("load and score", () => {
  it("spreads the hours of one test over its preparation days and keeps the total", () => {
    const load = dailyLoad([L[0]]); // math: 6h over 4 days
    expect([...load.values()]).toEqual([1.5, 1.5, 1.5, 1.5]);
    expect([...load.values()].reduce((a, b) => a + b, 0)).toBe(6);
  });
  it("the demo class scores exactly 74", () => expect(score(L)).toBe(74));
  it("two tests on one day cost more than the same tests on two days", () => {
    const a: Assessment = { id: "a", subject: "A", date: "2027-02-02", hours: 4, spread: 2, locked: false };
    const same = score([a, { ...a, id: "b", date: "2027-02-02" }]);
    const apart = score([a, { ...a, id: "b", date: "2027-02-09" }]);
    expect(same).toBeGreaterThan(apart);
  });
  it("detects clash days", () => expect(clashDays(L)).toEqual(["2027-01-27"]));
});

describe("candidates and suggestions", () => {
  it("respects notice days, weekends and holidays", () => {
    const c = candidates("2027-01-14", cal);
    expect(c.every((d) => d >= "2027-01-18")).toBe(true); // today + 7
    expect(c.every((d) => isSchoolDay(d, cal))).toBe(true);
    expect(c.every((d) => Math.abs(Date.parse(d) - Date.parse("2027-01-14")) <= MAX_SHIFT_DAYS * 86400000)).toBe(true);
  });
  it("adding physics on the crowded day is a red light and raises the score a lot", () => {
    const f = evaluate(L, physics, "2027-01-27");
    expect(f.sameDay).toBe(2);
    expect(light(f)).toBe("red");
    expect(f.score).toBe(131.25);
  });
  it("suggests three better dates, best first, never the wanted date", () => {
    const wanted = evaluate(L, physics, physics.date);
    const s = suggest(L, physics, cal);
    expect(s).toHaveLength(3);
    expect(s.map((x) => x.date)).toEqual(["2027-01-22", "2027-01-21", "2027-01-20"]);
    expect(s.every((x) => x.date !== physics.date)).toBe(true);
    expect(s[0].score).toBeLessThan(wanted.score);
    expect(s[0].score).toBeLessThanOrEqual(s[1].score);
    expect(light(s[0])).toBe("green");
  });
  it("is deterministic", () => expect(suggest(L, physics, cal)).toEqual(suggest(L, physics, cal)));
});

describe("optimizer (Fix my month)", () => {
  const r = optimize(L, cal);
  it("improves the demo class from 74 to 25.33 with 3 moves", () => {
    expect(r.before).toBe(74);
    expect(r.after).toBe(25.33);
    expect(r.moves).toEqual([
      { id: "math", from: "2027-01-27", to: "2027-01-18" },
      { id: "english", from: "2027-01-28", to: "2027-01-21" },
      { id: "history", from: "2027-01-27", to: "2027-01-25" },
    ]);
  });
  it("never moves a locked test", () => {
    expect(r.assessments.find((a) => a.id === "italian")!.date).toBe("2027-02-03");
    expect(r.moves.some((m) => m.id === "italian")).toBe(false);
  });
  it("is idempotent: optimizing an optimized schedule changes nothing", () => {
    const again = optimize(r.assessments, cal);
    expect(again.moves).toEqual([]);
  });
  it("turns the stormy week of 25 January into a clear one", () => {
    expect(weekForecast(L, "2027-01-25")).toBe("storm");
    expect(weekForecast(r.assessments, "2027-01-25")).toBe("clear");
    expect(clashDays(r.assessments)).toEqual([]);
  });
  it("calm days go up", () => {
    const before = calmDays(L, cal, "2027-01-18", "2027-02-05");
    const after = calmDays(r.assessments, cal, "2027-01-18", "2027-02-05");
    expect(after.total).toBe(before.total);
    expect(after.calm).toBeGreaterThan(before.calm);
  });
});

describe("property: 300 random classes", () => {
  // tiny seeded PRNG so the test is reproducible
  const rng = (seed: number) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  it("optimize never worsens a schedule, never moves locked tests, never breaks the rules", () => {
    const rand = rng(7);
    for (let k = 0; k < 300; k++) {
      const n = 3 + Math.floor(rand() * 8);
      const list: Assessment[] = Array.from({ length: n }, (_, i) => ({
        id: `t${i}`, subject: `S${i}`,
        date: addDays("2027-01-18", Math.floor(rand() * 25)),
        hours: [2, 3, 4, 6][Math.floor(rand() * 4)],
        spread: 2 + Math.floor(rand() * 3),
        locked: rand() < 0.2,
      }));
      const r = optimize(list, cal);
      expect(r.after).toBeLessThanOrEqual(r.before);
      for (const m of r.moves) {
        const a = list.find((x) => x.id === m.id)!;
        expect(a.locked).toBe(false);
      }
      r.assessments.forEach((a, i) => {
        if (list[i].locked) expect(a.date).toBe(list[i].date);
        if (a.date !== list[i].date) {
          expect(isSchoolDay(a.date, cal)).toBe(true);
          expect(a.date >= addDays(cal.today, cal.noticeDays)).toBe(true);
          expect(Math.abs(Date.parse(a.date) - Date.parse(list[i].date))).toBeLessThanOrEqual(MAX_SHIFT_DAYS * 86400000);
        }
      });
    }
  }, 15000);
});
