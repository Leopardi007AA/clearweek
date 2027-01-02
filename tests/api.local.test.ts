import { beforeEach, describe, expect, it } from "vitest";
import { createLocalApi, type KeyValueStorage } from "../src/data/api.local";

function memory(): KeyValueStorage {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
}

describe("local DataApi", () => {
  let api: ReturnType<typeof createLocalApi>;
  beforeEach(() => { api = createLocalApi(memory()); });

  it("creates a class with an 8-char student code and a 12-char teacher code", async () => {
    const c = await api.createClass("3B");
    expect(c.studentCode).toMatch(/^[A-Z2-9]{8}$/);
    expect(c.teacherCode).toMatch(/^[A-Z2-9]{12}$/);
  });

  it("teacher can write, student can read but not see the teacher code", async () => {
    const { studentCode, teacherCode } = await api.createClass("3B", ["2027-01-06"], 7);
    const id = await api.saveAssessment(teacherCode, { subject: "Math", date: "2027-02-02", hours: 4, spread: 3, locked: false });
    const asStudent = await api.getClass(studentCode.toLowerCase());
    expect(asStudent!.role).toBe("student");
    expect(asStudent!.teacherCode).toBeUndefined();
    expect(asStudent!.assessments).toHaveLength(1);
    const asTeacher = await api.getClass(teacherCode);
    expect(asTeacher!.role).toBe("teacher");
    expect(asTeacher!.teacherCode).toBe(teacherCode);
    expect(asTeacher!.assessments[0].id).toBe(id);
  });

  it("updates in place when an id is given, and deletes", async () => {
    const { teacherCode, studentCode } = await api.createClass("3B");
    const id = await api.saveAssessment(teacherCode, { subject: "Math", date: "2027-02-02", hours: 4, spread: 3, locked: false });
    await api.saveAssessment(teacherCode, { id, subject: "Math", date: "2027-02-04", hours: 5, spread: 3, locked: true });
    let c = await api.getClass(studentCode);
    expect(c!.assessments).toHaveLength(1);
    expect(c!.assessments[0]).toMatchObject({ date: "2027-02-04", hours: 5, locked: true });
    await api.deleteAssessment(teacherCode, id);
    c = await api.getClass(studentCode);
    expect(c!.assessments).toHaveLength(0);
  });

  it("rejects writes with a student code or a wrong code", async () => {
    const { studentCode } = await api.createClass("3B");
    const bad = { subject: "X", date: "2027-02-02", hours: 1, spread: 1, locked: false };
    await expect(api.saveAssessment(studentCode, bad)).rejects.toThrow("FORBIDDEN");
    await expect(api.saveAssessment("NOPE", bad)).rejects.toThrow("FORBIDDEN");
    await expect(api.deleteAssessment("NOPE", "x")).rejects.toThrow("FORBIDDEN");
  });

  it("returns null for an unknown code", async () => expect(await api.getClass("ZZZZZZZZ")).toBeNull());
});
