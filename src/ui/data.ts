import demoSource from "../../content/demo-class.json";
import { getDataApi, type ClassData, type Role } from "../data";

export const dataApi = getDataApi();
export const DEMO_STUDENT_CODE = "K7M2QXPA";
export const DEMO_TEACHER_CODE = "9HF3DEMO2027";

export function isDemoCode(code: string): boolean {
  const normalized = code.trim().toUpperCase();
  return normalized === DEMO_STUDENT_CODE || normalized === DEMO_TEACHER_CODE;
}

/** A fresh in-memory copy every time; demo edits never write to localStorage. */
export function loadDemo(role: Role = "teacher"): ClassData {
  return {
    name: demoSource.name,
    role,
    studentCode: DEMO_STUDENT_CODE,
    ...(role === "teacher" ? { teacherCode: DEMO_TEACHER_CODE } : {}),
    holidays: [...demoSource.holidays],
    noticeDays: demoSource.noticeDays,
    frozenToday: demoSource.frozenToday,
    assessments: demoSource.assessments.map((assessment) => ({ ...assessment })),
  };
}
