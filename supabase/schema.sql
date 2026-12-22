-- Clearweek database schema for Supabase (Postgres).
-- Paste the WHOLE file in Supabase -> SQL Editor -> New query -> Run. Safe to run once on an empty project.
--
-- SECURITY MODEL
--   * No accounts, no personal data: a class is identified by two secret codes.
--       student_code (8 chars)  -> read-only
--       teacher_code (12 chars) -> read + write
--   * Row Level Security is ON and there are NO policies, so the browser can never read or write the tables directly.
--   * The app talks to the database only through the functions at the bottom (supabase.rpc(...)).

create table if not exists public.classes (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 60),
  student_code text not null unique,
  teacher_code text not null unique,
  holidays     date[] not null default '{}',
  notice_days  int not null default 7 check (notice_days between 0 and 30),
  created_at   timestamptz not null default now()
);

create table if not exists public.assessments (
  id         uuid primary key default gen_random_uuid(),
  class_id   uuid not null references public.classes(id) on delete cascade,
  subject    text not null check (char_length(subject) between 1 and 40),
  test_date  date not null,
  hours      numeric(4,1) not null check (hours between 0.5 and 20),
  spread     int not null check (spread between 1 and 14),
  locked     boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists assessments_class_idx on public.assessments(class_id);

alter table public.classes     enable row level security;
alter table public.assessments enable row level security;
-- (intentionally no policies)

-- Random code from a CSPRNG (gen_random_uuid): first N hex characters, uppercase.
create or replace function public.cw_code(n int) returns text
language sql volatile set search_path = public, pg_temp as $$
  select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, n));
$$;

create or replace function public.create_class(
  p_name text,
  p_holidays date[] default '{}',
  p_notice int default 7
) returns table (student_code text, teacher_code text)
language plpgsql security definer set search_path = public, pg_temp as $$
declare s text; t text;
begin
  if p_name is null or char_length(trim(p_name)) = 0 then raise exception 'NAME_REQUIRED'; end if;
  s := public.cw_code(8);
  t := public.cw_code(12);
  insert into public.classes(name, student_code, teacher_code, holidays, notice_days)
  values (left(trim(p_name), 60), s, t, coalesce(p_holidays, '{}'), greatest(0, least(30, coalesce(p_notice, 7))));
  return query select s, t;
end $$;

-- Accepts a student code OR a teacher code. Returns null when unknown.
-- The teacher code is only ever returned to someone who already knows it.
create or replace function public.get_class(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c public.classes; is_teacher boolean; code text := upper(trim(coalesce(p_code, '')));
begin
  select * into c from public.classes where student_code = code;
  is_teacher := false;
  if not found then
    select * into c from public.classes where teacher_code = code;
    if not found then return null; end if;
    is_teacher := true;
  end if;
  return jsonb_build_object(
    'name', c.name,
    'role', case when is_teacher then 'teacher' else 'student' end,
    'studentCode', c.student_code,
    'teacherCode', case when is_teacher then c.teacher_code else null end,
    'holidays', to_jsonb(c.holidays),
    'noticeDays', c.notice_days,
    'assessments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', a.id, 'subject', a.subject, 'date', a.test_date,
        'hours', a.hours, 'spread', a.spread, 'locked', a.locked
      ) order by a.test_date, a.subject)
      from public.assessments a where a.class_id = c.id
    ), '[]'::jsonb)
  );
end $$;

-- Insert (p_id null) or update (p_id given). Needs the TEACHER code.
create or replace function public.save_assessment(
  p_teacher_code text, p_id uuid, p_subject text, p_date date,
  p_hours numeric, p_spread int, p_locked boolean
) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare cid uuid; rid uuid;
begin
  select id into cid from public.classes where teacher_code = upper(trim(coalesce(p_teacher_code, '')));
  if cid is null then raise exception 'FORBIDDEN'; end if;
  if p_id is null then
    insert into public.assessments(class_id, subject, test_date, hours, spread, locked)
    values (cid, left(trim(p_subject), 40), p_date, p_hours, p_spread, coalesce(p_locked, false))
    returning id into rid;
  else
    update public.assessments
       set subject = left(trim(p_subject), 40), test_date = p_date, hours = p_hours,
           spread = p_spread, locked = coalesce(p_locked, false), updated_at = now()
     where id = p_id and class_id = cid
    returning id into rid;
    if rid is null then raise exception 'NOT_FOUND'; end if;
  end if;
  return rid;
end $$;

create or replace function public.delete_assessment(p_teacher_code text, p_id uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare cid uuid;
begin
  select id into cid from public.classes where teacher_code = upper(trim(coalesce(p_teacher_code, '')));
  if cid is null then raise exception 'FORBIDDEN'; end if;
  delete from public.assessments where id = p_id and class_id = cid;
end $$;

-- Lock everything down, then open only the four public functions.
revoke all on public.classes, public.assessments from anon, authenticated;
revoke execute on function public.cw_code(int) from public, anon, authenticated;
revoke execute on function public.create_class(text, date[], int) from public;
revoke execute on function public.get_class(text) from public;
revoke execute on function public.save_assessment(text, uuid, text, date, numeric, int, boolean) from public;
revoke execute on function public.delete_assessment(text, uuid) from public;
grant execute on function public.create_class(text, date[], int) to anon, authenticated;
grant execute on function public.get_class(text) to anon, authenticated;
grant execute on function public.save_assessment(text, uuid, text, date, numeric, int, boolean) to anon, authenticated;
grant execute on function public.delete_assessment(text, uuid) to anon, authenticated;
