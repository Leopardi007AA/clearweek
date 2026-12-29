import type { Assessment } from "../engine/engine";

export type Role = "student" | "teacher";

export type ClassData = {
  name: string;
  role: Role;
  studentCode: string;
  teacherCode?: string; // only present when role === "teacher"
  holidays: string[];
  noticeDays: number;
  frozenToday?: string; // demo class only: the clock is frozen so the demo never changes
  assessments: Assessment[];
};

export type AssessmentInput = Omit<Assessment, "id"> & { id?: string };

/** The ONLY thing the UI is allowed to call for data. Two implementations: local and Supabase. */
export interface DataApi {
  createClass(name: string, holidays?: string[], noticeDays?: number): Promise<{ studentCode: string; teacherCode: string }>;
  /** Accepts a student code or a teacher code. Returns null when the code is unknown. */
  getClass(code: string): Promise<ClassData | null>;
  /** Inserts when `a.id` is missing, updates otherwise. Throws "FORBIDDEN" for a wrong teacher code. */
  saveAssessment(teacherCode: string, a: AssessmentInput): Promise<string>;
  deleteAssessment(teacherCode: string, id: string): Promise<void>;
}
