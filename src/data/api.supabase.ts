import { createClient } from "@supabase/supabase-js";
import type { AssessmentInput, ClassData, DataApi } from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type SupabaseClass = Omit<ClassData, "assessments"> & {
  assessments?: Array<{
    id: string;
    subject: string;
    date: string;
    hours: number | string;
    spread: number | string;
    locked: boolean;
  }>;
};

function requiredText(value: string, field: string, max: number): string {
  const text = value.trim();
  if (!text) throw new Error(`${field} is required`);
  if (text.length > max) throw new Error(`${field} must be at most ${max} characters`);
  return text;
}

function validDate(value: string): string {
  if (!DATE_RE.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error("date must use YYYY-MM-DD");
  }
  return value;
}

function validAssessment(a: AssessmentInput): void {
  requiredText(a.subject, "subject", 40);
  if (!Number.isFinite(a.hours) || a.hours < 0.5 || a.hours > 20) {
    throw new Error("hours must be between 0.5 and 20");
  }
  if (!Number.isInteger(a.spread) || a.spread < 1 || a.spread > 14) {
    throw new Error("spread must be an integer between 1 and 14");
  }
  validDate(a.date);
}

function mapClass(data: SupabaseClass): ClassData {
  return {
    name: data.name,
    role: data.role,
    studentCode: data.studentCode,
    ...(data.teacherCode ? { teacherCode: data.teacherCode } : {}),
    holidays: data.holidays ?? [],
    noticeDays: Number(data.noticeDays),
    ...(data.frozenToday ? { frozenToday: data.frozenToday } : {}),
    assessments: (data.assessments ?? []).map((a) => ({
      id: a.id,
      subject: a.subject,
      date: validDate(a.date),
      hours: Number(a.hours),
      spread: Number(a.spread),
      locked: Boolean(a.locked),
    })),
  };
}

function throwRpcError(error: { message?: string } | null): never {
  const message = error?.message ?? "Supabase request failed";
  if (message.includes("FORBIDDEN")) throw new Error("FORBIDDEN");
  throw new Error(message);
}

export function createSupabaseApi(url: string, publishableKey: string): DataApi {
  if (!url.trim()) throw new Error("Supabase URL is required");
  if (!publishableKey.trim()) throw new Error("Supabase publishable key is required");
  if (publishableKey.startsWith("sb_secret_") || publishableKey.includes("service_role")) {
    throw new Error("Secret Supabase keys are not allowed in the browser");
  }

  const client = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  return {
    async createClass(name, holidays = [], noticeDays = 7) {
      const p_name = requiredText(name, "name", 60);
      if (!Number.isInteger(noticeDays) || noticeDays < 0 || noticeDays > 30) {
        throw new Error("noticeDays must be an integer between 0 and 30");
      }
      const { data, error } = await client.rpc("create_class", {
        p_name,
        p_holidays: holidays,
        p_notice: noticeDays,
      });
      if (error) throwRpcError(error);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row?.student_code || !row?.teacher_code) throw new Error("Invalid create_class response");
      return { studentCode: row.student_code, teacherCode: row.teacher_code };
    },

    async getClass(code) {
      const p_code = requiredText(code, "code", 12);
      const { data, error } = await client.rpc("get_class", { p_code });
      if (error) throwRpcError(error);
      return data == null ? null : mapClass(data as SupabaseClass);
    },

    async saveAssessment(teacherCode, a) {
      const p_teacher_code = requiredText(teacherCode, "teacher code", 12);
      validAssessment(a);
      const { data, error } = await client.rpc("save_assessment", {
        p_teacher_code,
        p_id: a.id ?? null,
        p_subject: a.subject.trim(),
        p_date: a.date,
        p_hours: a.hours,
        p_spread: a.spread,
        p_locked: a.locked,
      });
      if (error) throwRpcError(error);
      if (typeof data !== "string" || !data) throw new Error("Invalid save_assessment response");
      return data;
    },

    async deleteAssessment(teacherCode, id) {
      const p_teacher_code = requiredText(teacherCode, "teacher code", 12);
      const p_id = requiredText(id, "assessment id", 64);
      const { error } = await client.rpc("delete_assessment", { p_teacher_code, p_id });
      if (error) throwRpcError(error);
    },
  };
}
