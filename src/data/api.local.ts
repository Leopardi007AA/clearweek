// Local implementation of DataApi: works with no backend (localStorage in the browser, any object in tests).
// The app runs on this from day one; the Supabase version is added later with the same interface.
import type { Assessment } from "../engine/engine";
import type { AssessmentInput, ClassData, DataApi } from "./types";

export type KeyValueStorage = { getItem(k: string): string | null; setItem(k: string, v: string): void };

type StoredClass = {
  name: string;
  studentCode: string;
  teacherCode: string;
  holidays: string[];
  noticeDays: number;
  assessments: Assessment[];
};

const KEY = "clearweek:classes:v1";

// Unambiguous characters only (no 0/O, 1/I).
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function randomCode(len: number): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function createLocalApi(storage: KeyValueStorage): DataApi {
  const load = (): Record<string, StoredClass> => {
    try {
      return JSON.parse(storage.getItem(KEY) ?? "{}");
    } catch {
      return {};
    }
  };
  const save = (all: Record<string, StoredClass>) => storage.setItem(KEY, JSON.stringify(all));
  const byTeacher = (all: Record<string, StoredClass>, code: string) =>
    Object.values(all).find((c) => c.teacherCode === code.toUpperCase());

  return {
    async createClass(name, holidays = [], noticeDays = 7) {
      const all = load();
      const studentCode = randomCode(8);
      const teacherCode = randomCode(12);
      all[studentCode] = { name: name.slice(0, 60), studentCode, teacherCode, holidays, noticeDays, assessments: [] };
      save(all);
      return { studentCode, teacherCode };
    },

    async getClass(code) {
      const c = code.trim().toUpperCase();
      const all = load();
      const student = all[c];
      const teacher = student ? undefined : byTeacher(all, c);
      const found = student ?? teacher;
      if (!found) return null;
      const data: ClassData = {
        name: found.name,
        role: teacher ? "teacher" : "student",
        studentCode: found.studentCode,
        holidays: found.holidays,
        noticeDays: found.noticeDays,
        assessments: found.assessments,
      };
      if (teacher) data.teacherCode = teacher.teacherCode;
      return data;
    },

    async saveAssessment(teacherCode, a: AssessmentInput) {
      const all = load();
      const cls = byTeacher(all, teacherCode);
      if (!cls) throw new Error("FORBIDDEN");
      const id = a.id ?? crypto.randomUUID();
      const next: Assessment = { ...a, id };
      const i = cls.assessments.findIndex((x) => x.id === id);
      if (i >= 0) cls.assessments[i] = next;
      else cls.assessments.push(next);
      save(all);
      return id;
    },

    async deleteAssessment(teacherCode, id) {
      const all = load();
      const cls = byTeacher(all, teacherCode);
      if (!cls) throw new Error("FORBIDDEN");
      cls.assessments = cls.assessments.filter((x) => x.id !== id);
      save(all);
    },
  };
}
