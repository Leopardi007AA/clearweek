import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, createClient } = vi.hoisted(() => ({
  rpc: vi.fn(),
  createClient: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient }));

import { createSupabaseApi } from "../src/data/api.supabase";
import { getDataApi } from "../src/data";

const classJson = {
  name: "3B",
  role: "teacher",
  studentCode: "STUDENT01",
  teacherCode: "TEACHER000001",
  holidays: ["2027-01-06"],
  noticeDays: 7,
  assessments: [{ id: "a1", subject: "Math", date: "2027-02-02", hours: "4.0", spread: 3, locked: false }],
};

describe("Supabase DataApi", () => {
  beforeEach(() => {
    rpc.mockReset();
    createClient.mockReset();
    createClient.mockReturnValue({ rpc });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("creates a class and maps the RPC row", async () => {
    rpc.mockResolvedValueOnce({ data: [{ student_code: "STUDENT01", teacher_code: "TEACHER000001" }], error: null });
    const result = await createSupabaseApi("https://example.supabase.co", "sb_publishable_public").createClass("3B", ["2027-01-06"], 7);
    expect(result).toEqual({ studentCode: "STUDENT01", teacherCode: "TEACHER000001" });
    expect(rpc).toHaveBeenCalledWith("create_class", { p_name: "3B", p_holidays: ["2027-01-06"], p_notice: 7 });
  });

  it("maps a class and numeric assessment hours returned as JSON strings", async () => {
    rpc.mockResolvedValueOnce({ data: classJson, error: null });
    const result = await createSupabaseApi("https://example.supabase.co", "sb_publishable_public").getClass("student01");
    expect(result).toMatchObject({ name: "3B", role: "teacher", noticeDays: 7 });
    expect(result?.assessments[0]).toMatchObject({ id: "a1", hours: 4, spread: 3 });
    expect(rpc).toHaveBeenCalledWith("get_class", { p_code: "student01" });
  });

  it("maps an unknown class to null", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: null });
    await expect(createSupabaseApi("https://example.supabase.co", "sb_publishable_public").getClass("UNKNOWN")).resolves.toBeNull();
  });

  it("saves new and existing assessments through the same RPC", async () => {
    rpc.mockResolvedValueOnce({ data: "new-id", error: null });
    const api = createSupabaseApi("https://example.supabase.co", "sb_publishable_public");
    await expect(api.saveAssessment("TEACHER00001", { subject: "Math", date: "2027-02-02", hours: 4, spread: 3, locked: false })).resolves.toBe("new-id");
    expect(rpc).toHaveBeenLastCalledWith("save_assessment", expect.objectContaining({ p_id: null }));

    rpc.mockResolvedValueOnce({ data: "existing-id", error: null });
    await api.saveAssessment("TEACHER00001", { id: "existing-id", subject: "Math", date: "2027-02-04", hours: 5, spread: 3, locked: true });
    expect(rpc).toHaveBeenLastCalledWith("save_assessment", expect.objectContaining({ p_id: "existing-id", p_locked: true }));
  });

  it("deletes an assessment through the RPC", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: null });
    await createSupabaseApi("https://example.supabase.co", "sb_publishable_public").deleteAssessment("TEACHER00001", "assessment-id");
    expect(rpc).toHaveBeenCalledWith("delete_assessment", { p_teacher_code: "TEACHER00001", p_id: "assessment-id" });
  });

  it("normalizes a forbidden RPC error", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: "permission FORBIDDEN" } });
    await expect(createSupabaseApi("https://example.supabase.co", "sb_publishable_public").saveAssessment("bad-code", {
      subject: "Math", date: "2027-02-02", hours: 4, spread: 3, locked: false,
    })).rejects.toThrow("FORBIDDEN");
  });

  it("rejects invalid inputs before making a network call", async () => {
    const api = createSupabaseApi("https://example.supabase.co", "sb_publishable_public");
    await expect(api.createClass(" ")).rejects.toThrow("name is required");
    await expect(api.saveAssessment("TEACHER00001", { subject: "", date: "2027-02-02", hours: 4, spread: 3, locked: false })).rejects.toThrow("subject is required");
    await expect(api.saveAssessment("TEACHER00001", { subject: "Math", date: "02/02/2027", hours: 4, spread: 3, locked: false })).rejects.toThrow("YYYY-MM-DD");
    await expect(api.saveAssessment("TEACHER00001", { subject: "Math", date: "2027-02-02", hours: 21, spread: 3, locked: false })).rejects.toThrow("hours");
    await expect(api.saveAssessment("TEACHER00001", { subject: "Math", date: "2027-02-02", hours: 4, spread: 15, locked: false })).rejects.toThrow("spread");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("falls back to the local API when Supabase configuration is incomplete", async () => {
    vi.stubEnv("VITE_DATA_MODE", "supabase");
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    const api = getDataApi();
    await expect(api.createClass("Local class")).resolves.toMatchObject({ studentCode: expect.any(String), teacherCode: expect.any(String) });
    expect(createClient).not.toHaveBeenCalled();
  });

  it("refuses secret keys before creating a client", () => {
    expect(() => createSupabaseApi("https://example.supabase.co", "sb_secret_not-for-browser")).toThrow("Secret Supabase keys");
    vi.stubEnv("VITE_DATA_MODE", "supabase");
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "service_role_secret");
    expect(() => getDataApi()).toThrow("Secret Supabase keys");
  });
});
