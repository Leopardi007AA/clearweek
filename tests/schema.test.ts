// Runs supabase/schema.sql on a real Postgres (PGlite, in-memory) and checks the security model.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  // Supabase ships these roles; plain Postgres does not.
  await db.exec("create role anon nologin; create role authenticated nologin;");
  await db.exec(sql);
  await db.exec("grant usage on schema public to anon, authenticated;");
});

const asAnon = async <T = any>(q: string, params: any[] = []) => {
  await db.exec("set role anon");
  try { return (await db.query<T>(q, params)).rows; } finally { await db.exec("reset role"); }
};

describe("schema.sql", () => {
  it("anonymous users cannot read or write the tables directly", async () => {
    await expect(asAnon("select * from public.classes")).rejects.toThrow(/permission denied/i);
    await expect(asAnon("insert into public.assessments(class_id,subject,test_date,hours,spread) values (gen_random_uuid(),'x','2027-01-01',1,1)"))
      .rejects.toThrow(/permission denied/i);
  });

  it("full flow through the public functions", async () => {
    const [created] = await asAnon("select * from public.create_class($1, $2::date[], $3)", ["3B", ["2027-01-06"], 7]);
    expect(created.student_code).toMatch(/^[0-9A-F]{8}$/);
    expect(created.teacher_code).toMatch(/^[0-9A-F]{12}$/);

    const [{ save_assessment: id }] = await asAnon(
      "select public.save_assessment($1, null, 'Math', '2027-02-02', 4, 3, false)", [created.teacher_code]);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);

    const [{ get_class: asStudent }] = await asAnon("select public.get_class($1)", [created.student_code.toLowerCase()]);
    expect(asStudent.role).toBe("student");
    expect(asStudent.teacherCode).toBeNull();
    expect(asStudent.assessments).toHaveLength(1);
    expect(asStudent.assessments[0]).toMatchObject({ subject: "Math", date: "2027-02-02", hours: 4, spread: 3, locked: false });
    expect(asStudent.holidays).toEqual(["2027-01-06"]);

    const [{ get_class: asTeacher }] = await asAnon("select public.get_class($1)", [created.teacher_code]);
    expect(asTeacher.role).toBe("teacher");
    expect(asTeacher.teacherCode).toBe(created.teacher_code);

    await asAnon("select public.save_assessment($1, $2, 'Math', '2027-02-04', 5, 3, true)", [created.teacher_code, id]);
    const [{ get_class: after }] = await asAnon("select public.get_class($1)", [created.student_code]);
    expect(after.assessments[0]).toMatchObject({ date: "2027-02-04", hours: 5, locked: true });

    await asAnon("select public.delete_assessment($1, $2)", [created.teacher_code, id]);
    const [{ get_class: empty }] = await asAnon("select public.get_class($1)", [created.student_code]);
    expect(empty.assessments).toEqual([]);
  });

  it("a student code cannot write and one class cannot touch another", async () => {
    const [a] = await asAnon("select * from public.create_class('A')");
    const [b] = await asAnon("select * from public.create_class('B')");
    await expect(asAnon("select public.save_assessment($1, null, 'X', '2027-02-02', 1, 1, false)", [a.student_code]))
      .rejects.toThrow(/FORBIDDEN/);
    const [{ save_assessment: id }] = await asAnon("select public.save_assessment($1, null, 'X', '2027-02-02', 1, 1, false)", [a.teacher_code]);
    await expect(asAnon("select public.save_assessment($1, $2, 'Hacked', '2027-02-02', 1, 1, false)", [b.teacher_code, id]))
      .rejects.toThrow(/NOT_FOUND/);
    await asAnon("select public.delete_assessment($1, $2)", [b.teacher_code, id]); // silently does nothing
    const [{ get_class: still }] = await asAnon("select public.get_class($1)", [a.student_code]);
    expect(still.assessments).toHaveLength(1);
  });

  it("unknown code returns null; invalid values are rejected by the database", async () => {
    const [{ get_class: none }] = await asAnon("select public.get_class('NOPE')");
    expect(none).toBeNull();
    const [c] = await asAnon("select * from public.create_class('C')");
    await expect(asAnon("select public.save_assessment($1, null, 'X', '2027-02-02', 99, 1, false)", [c.teacher_code]))
      .rejects.toThrow(/check constraint/i);
    await expect(asAnon("select public.create_class('')")).rejects.toThrow(/NAME_REQUIRED/);
  });

  it("the helper function cw_code is not callable by the browser", async () => {
    await expect(asAnon("select public.cw_code(8)")).rejects.toThrow(/permission denied/i);
  });
});
