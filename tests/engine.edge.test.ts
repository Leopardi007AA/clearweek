import { describe, expect, it } from "vitest";
import {
  addDays,
  dailyLoad,
  evaluate,
  light,
  optimize,
  score,
  suggest,
  weekForecast,
  type Assessment,
  type Calendar,
} from "../src/engine/engine";

const calendar: Calendar = {
  today: "2027-01-04",
  holidays: ["2027-01-06", "2027-02-15"],
  noticeDays: 2,
};

const assessment = (overrides: Partial<Assessment> = {}): Assessment => ({
  id: "test",
  subject: "Math",
  date: "2027-01-20",
  hours: 4,
  spread: 2,
  locked: false,
  ...overrides,
});

describe("engine edge cases", () => {
  it("spreads a one-day preparation window onto exactly one day", () => {
    const load = dailyLoad([assessment({ hours: 3, spread: 1 })]);
    expect([...load.entries()]).toEqual([["2027-01-19", 3]]);
  });

  it("crosses a weekend without changing the calendar-day spread", () => {
    const load = dailyLoad([assessment({ date: "2027-01-25", hours: 4, spread: 3 })]);
    expect([...load.keys()]).toEqual(["2027-01-24", "2027-01-23", "2027-01-22"]);
  });

  it("keeps a holiday in the study window because spread uses calendar days", () => {
    const load = dailyLoad([assessment({ date: "2027-01-08", hours: 4, spread: 3 })]);
    expect(load.get("2027-01-06")).toBe(4 / 3);
  });

  it("adds the clash penalty for two tests on the same day", () => {
    const a = assessment({ id: "a", hours: 1, spread: 1 });
    const b = assessment({ id: "b", hours: 1, spread: 1 });
    // Two hours on one day cost 2² = 4, plus one clash penalty of 8.
    expect(score([a, b])).toBe(12);
  });

  it("never moves a locked test", () => {
    const locked = assessment({ id: "locked", locked: true, date: "2027-01-20" });
    const movable = assessment({ id: "movable", date: "2027-01-20" });
    const result = optimize([locked, movable], calendar);
    expect(result.assessments.find((a) => a.id === "locked")?.date).toBe("2027-01-20");
    expect(result.moves.some((move) => move.id === "locked")).toBe(false);
  });

  it("never moves a test more than 14 days from its original date", () => {
    const original = assessment({ date: "2027-01-20" });
    const result = optimize([original], calendar);
    for (const item of result.assessments) {
      expect(Math.abs(Date.parse(item.date) - Date.parse(original.date))).toBeLessThanOrEqual(14 * 86_400_000);
    }
  });

  it("is deterministic for identical optimizer inputs", () => {
    const list = [assessment({ id: "a" }), assessment({ id: "b", date: "2027-01-21" })];
    expect(optimize(list, calendar)).toEqual(optimize(list, calendar));
  });

  it("returns no moves for an already calm single-test calendar", () => {
    const result = optimize([assessment({ hours: 1, spread: 1 })], calendar);
    expect(result.moves).toEqual([]);
    expect(result.after).toBe(result.before);
  });

  it("suggests no wanted date and respects notice days and holidays", () => {
    const wanted = assessment({ date: "2027-01-06" });
    const alternatives = suggest([], wanted, calendar, 20);
    expect(alternatives.every((fact) => fact.date !== wanted.date)).toBe(true);
    expect(alternatives.every((fact) => fact.date >= "2027-01-06")).toBe(true);
    expect(alternatives.every((fact) => fact.date !== "2027-01-06")).toBe(true);
  });

  it("classifies exactly 2.5 study hours as cloudy", () => {
    const test = assessment({ hours: 2.5, spread: 1 });
    expect(weekForecast([test], "2027-01-18")).toBe("cloudy");
    expect(light(evaluate([], test, test.date))).toBe("amber");
  });

  it("classifies exactly 4 study hours as storm", () => {
    const test = assessment({ hours: 4, spread: 1 });
    expect(weekForecast([test], "2027-01-18")).toBe("storm");
    expect(light(evaluate([], test, test.date))).toBe("red");
  });

  it("handles 31 December to 1 January", () => {
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2028-01-01", -1)).toBe("2027-12-31");
  });

  it("handles leap-day and non-leap-year February boundaries", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2028-02-29", 1)).toBe("2028-03-01");
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
  });

  it("does not change score when assessment order changes", () => {
    const list = [assessment({ id: "a" }), assessment({ id: "b", date: "2027-01-22" })];
    expect(score(list)).toBe(score([...list].reverse()));
  });

  it("returns an empty forecast for an empty class", () => {
    expect(weekForecast([], "2027-01-18")).toBe("clear");
    expect(dailyLoad([]).size).toBe(0);
  });

  it("evaluates same-day tests separately from preparation peak", () => {
    const other = assessment({ id: "other", date: "2027-01-20" });
    const test = assessment({ id: "new", date: "2027-01-22", hours: 2, spread: 2 });
    const fact = evaluate([other], test, "2027-01-20");
    expect(fact.sameDay).toBe(1);
    expect(fact.date).toBe("2027-01-20");
  });
});
