import type { Assessment, Calendar } from "../engine/engine";
import { addDays, dailyLoad, mondayOf, weekday } from "../engine/engine";

export const todayIso = (): string => new Date().toISOString().slice(0, 10);

export function formatHours(hours: number): string {
  return String(Math.round(hours * 100) / 100);
}

export function formatDate(iso: string, language: "it" | "en", options: Intl.DateTimeFormatOptions = {}): string {
  const locale = language === "it" ? "it-IT" : "en-US";
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "short", ...options })
    .format(new Date(`${iso}T00:00:00Z`));
}

export function formatLongDate(iso: string, language: "it" | "en"): string {
  return formatDate(iso, language, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

export function shiftMonth(isoMonth: string, offset: number): string {
  const [year, month] = isoMonth.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + offset, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

export function monthDays(isoMonth: string): string[] {
  const [year, month] = isoMonth.split("-").map(Number);
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const mondayOffset = (weekday(first) + 6) % 7;
  const total = Math.ceil((mondayOffset + count) / 7) * 7;
  const start = addDays(first, -mondayOffset);
  return Array.from({ length: total }, (_, index) => addDays(start, index));
}

export function weekdayLabels(language: "it" | "en", style: "short" | "long" = "short"): string[] {
  const locale = language === "it" ? "it-IT" : "en-US";
  return Array.from({ length: 7 }, (_, i) => {
    const mondayBased = addDays("2027-01-04", i);
    return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(new Date(`${mondayBased}T00:00:00Z`));
  });
}

export function nextThreeSchoolWeeks(cal: Calendar): { from: string; to: string } {
  const from = addDays(mondayOf(cal.today), 7);
  return { from, to: addDays(from, 18) };
}

export type StudyDay = { date: string; hours: number; subjects: Array<{ subject: string; hours: number }>; tests: Assessment[] };

/** Per-test breakdown following the engine rule: hours/spread on each calendar day before the test. */
export function studyPlan(list: Assessment[], start: string, count = 14): StudyDay[] {
  const days = new Map<string, StudyDay>();
  for (let offset = 0; offset < count; offset++) {
    const date = addDays(start, offset);
    days.set(date, { date, hours: 0, subjects: [], tests: [] });
  }
  for (const assessment of list) {
    const testDay = days.get(assessment.date);
    if (testDay) testDay.tests.push(assessment);
    for (let index = 1; index <= assessment.spread; index++) {
      const date = addDays(assessment.date, -index);
      const day = days.get(date);
      if (!day) continue;
      const hours = assessment.hours / assessment.spread;
      day.hours += hours;
      day.subjects.push({ subject: assessment.subject, hours });
    }
  }
  const rawLoad = dailyLoad(list);
  return [...days.values()].map((day) => ({
    ...day,
    hours: Math.round((rawLoad.get(day.date) ?? 0) * 100) / 100,
    subjects: day.subjects.map((item) => ({ ...item, hours: Math.round(item.hours * 100) / 100 })),
  }));
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}

function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  let output = "";
  let current = "";
  let bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      output += `${current}\r\n`;
      current = ` ${character}`;
      bytes = 1 + size;
    } else {
      current += character;
      bytes += size;
    }
  }
  return output + current;
}

export function buildIcs(list: Assessment[], classCode: string, language: "it" | "en"): string {
  const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const events: string[][] = [];
  for (const assessment of list) {
    const slug = `${classCode.toLowerCase()}-${assessment.id}`.replace(/[^a-z0-9-]/g, "-");
    events.push([
      `UID:test-${slug}@clearweek.local`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${assessment.date.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${addDays(assessment.date, 1).replace(/-/g, "")}`,
      `SUMMARY:${escapeIcs(`${language === "it" ? "Verifica" : "Test"}: ${assessment.subject}`)}`,
    ]);
    for (let index = 1; index <= assessment.spread; index++) {
      const date = addDays(assessment.date, -index);
      const hours = Math.round((assessment.hours / assessment.spread) * 100) / 100;
      events.push([
        `UID:study-${slug}-${date}@clearweek.local`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${date.replace(/-/g, "")}`,
        `DTEND;VALUE=DATE:${addDays(date, 1).replace(/-/g, "")}`,
        `SUMMARY:${escapeIcs(`${language === "it" ? "Studio" : "Study"}: ${assessment.subject} (${hours} h)`)}`,
      ]);
    }
  }
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Clearweek//School Calendar//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const event of events) lines.push("BEGIN:VEVENT", ...event, "END:VEVENT");
  lines.push("END:VCALENDAR");
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

export function downloadIcs(list: Assessment[], classCode: string, language: "it" | "en"): void {
  const blob = new Blob([buildIcs(list, classCode, language)], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = `clearweek-${classCode.toLowerCase()}.ics`;
  link.click();
  URL.revokeObjectURL(href);
}

export function dailyLoadEntries(list: Assessment[], date: string) {
  const load = dailyLoad(list);
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(date, index);
    return { date: day, hours: Math.round((load.get(day) ?? 0) * 100) / 100 };
  });
}
