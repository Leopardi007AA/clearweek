// Reproducible simulation for the Devpost text and the video.
// Run:  npx tsx scripts/simulate.ts
// It generates many FICTIONAL classes where teachers pick dates independently (no coordination),
// then runs Clearweek's optimizer and compares. These numbers are SIMULATED, never "real classes".
import { addDays, calmDays, clashDays, dailyLoad, isSchoolDay, optimize, score, type Assessment, type Calendar } from "../src/engine/engine";

const SEED = 42;
const CLASSES = 500;
const TESTS_PER_CLASS = 8;
const START = "2027-01-18"; // a Monday
const cal: Calendar = { today: "2027-01-11", holidays: [], noticeDays: 7 };

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function schoolDays(from: string, count: number): string[] {
  const out: string[] = [];
  for (let d = from; out.length < count; d = addDays(d, 1)) if (isSchoolDay(d, cal)) out.push(d);
  return out;
}

function run(name: string, windowSchoolDays: number, lockShare = 0) {
  const rand = mulberry32(SEED);
  const days = schoolDays(START, windowSchoolDays);
  const last = days[days.length - 1];
  let clashBefore = 0, clashAfter = 0, calmBefore = 0, calmAfter = 0, total = 0, peakBefore = 0, peakAfter = 0;
  let scoreBefore = 0, scoreAfter = 0, classesWithClash = 0, classesFixed = 0, moves = 0;

  for (let k = 0; k < CLASSES; k++) {
    const list: Assessment[] = Array.from({ length: TESTS_PER_CLASS }, (_, i) => ({
      id: `t${i}`, subject: `S${i}`,
      date: days[Math.floor(rand() * days.length)],
      hours: [2, 3, 4, 6][Math.floor(rand() * 4)],
      spread: 2 + Math.floor(rand() * 3),
      locked: rand() < lockShare,
    }));
    const r = optimize(list, cal);
    const cb = clashDays(list).length, ca = clashDays(r.assessments).length;
    clashBefore += cb; clashAfter += ca;
    if (cb > 0) classesWithClash++;
    if (cb > 0 && ca === 0) classesFixed++;
    const kb = calmDays(list, cal, START, last), ka = calmDays(r.assessments, cal, START, last);
    calmBefore += kb.calm; calmAfter += ka.calm; total += kb.total;
    peakBefore += Math.max(...dailyLoad(list).values());
    peakAfter += Math.max(...dailyLoad(r.assessments).values());
    scoreBefore += score(list); scoreAfter += r.after; moves += r.moves.length;
  }
  const f = (n: number, d = 2) => (n / CLASSES).toFixed(d);
  console.log(`\n=== ${name}: ${TESTS_PER_CLASS} tests in ${windowSchoolDays} school days, ${CLASSES} classes, seed ${SEED} ===`);
  if (lockShare) console.log(`(${Math.round(lockShare * 100)}% of the tests are locked: their date cannot move)`);
  console.log(`days with 2+ tests per class : ${f(clashBefore)} -> ${f(clashAfter)}`);
  console.log(`classes with at least 1 clash : ${classesWithClash}/${CLASSES}; of those, fully fixed: ${classesFixed}`);
  console.log(`calm days per class           : ${f(calmBefore, 1)} -> ${f(calmAfter, 1)} of ${(total / CLASSES).toFixed(0)}`);
  console.log(`heaviest study day (hours)    : ${f(peakBefore)} -> ${f(peakAfter)}`);
  console.log(`mean load score               : ${f(scoreBefore, 1)} -> ${f(scoreAfter, 1)}  (${(100 * (1 - scoreAfter / scoreBefore)).toFixed(0)}% lower)`);
  console.log(`tests moved per class         : ${f(moves, 1)}`);
}

run("Normal month", 20);
run("End-of-term crunch", 10);
run("Normal month, 30% locked", 20, 0.3);
