import { lazy, Suspense, useMemo, useState, type FormEvent } from "react";
import { calmDays, mondayOf, optimize, weekForecast, type Calendar } from "../engine/engine";
import type { ClassData } from "../data/types";
import type { Language } from "./i18n";
import { dataApi, loadDemo } from "./data";
import { Button, Field, WeatherBadge } from "./components";
import { Icon, WeatherIcon } from "./icons";
import { formatDate, formatHours, formatLongDate, nextThreeSchoolWeeks, studyPlan, downloadIcs, todayIso } from "./utils";
import { navigate } from "./router";

const ShareDialog = lazy(() => import("./ShareDialog"));

type Translate = (key: string, vars?: Record<string, string | number>) => string;

export function LandingPage({ language, onJoin, t }: { language: Language; onJoin: (code: string) => void; onSettings: () => void; t: Translate }) {
  const demo = loadDemo("teacher");
  const optimized = optimize(demo.assessments, { today: demo.frozenToday!, holidays: demo.holidays, noticeDays: demo.noticeDays });
  const forecastCards = [
    { label: formatDate("2027-01-25", language, { weekday: "short", day: "numeric", month: "short" }), weather: weekForecast(demo.assessments, "2027-01-25"), state: "storm" },
    { label: formatDate("2027-01-18", language, { weekday: "short", day: "numeric", month: "short" }), weather: weekForecast(demo.assessments, "2027-01-18"), state: "cloud" },
    { label: formatDate("2027-01-25", language, { weekday: "short", day: "numeric", month: "short" }), weather: weekForecast(optimized.assessments, "2027-01-25"), state: "clear" },
  ];
  const [code, setCode] = useState("");
  const submit = (event: FormEvent) => { event.preventDefault(); onJoin(code); };

  return <div className="landing-page page-enter">
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow hero-eyebrow">{t("landing.eyebrow")}</p>
        <h1>{t("landing.title")}</h1>
        <p className="hero-subtitle">{t("landing.sub")}</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#/demo"><Icon name="spark" />{t("landing.cta.demo")}</a>
          <a className="btn btn-secondary" href="#/new">{t("landing.cta.create")}<Icon name="arrow-right" /></a>
        </div>
        <p className="hero-privacy"><Icon name="check" size={16} />{t("privacy.note")}</p>
      </div>
      <aside className="forecast-preview" aria-labelledby="forecast-preview-title">
        <div className="preview-topline"><div><p className="eyebrow">{t("landing.forecast.title")}</p><h2 id="forecast-preview-title">3B · gennaio 2027</h2></div><span className="demo-label">{t("demo.badge")}</span></div>
        <div className="forecast-cards">
          {forecastCards.map((card, index) => <div className={`forecast-card preview-${card.state}`} key={`${card.label}-${index}`}>
            <div className="preview-date">{card.label}</div>
            <WeatherBadge weather={card.weather} language={language} />
            {index === 2 && <span className="preview-after">{t("fix.after")}</span>}
          </div>)}
        </div>
        <p className="preview-note">{t("landing.forecast.note")}</p>
      </aside>
    </section>

    <section className="how-section" aria-labelledby="how-title">
      <div className="section-heading"><p className="eyebrow">Clearweek</p><h2 id="how-title">{t("landing.how")}</h2></div>
      <div className="steps-grid">
        {[1, 2, 3].map((step) => <article className="step-card" key={step}>
          <span className="step-number">0{step}</span>
          <span className={`step-icon step-icon-${step}`} aria-hidden="true">{step === 1 ? <Icon name="calendar" size={22} /> : step === 2 ? <WeatherIcon weather="cloudy" label="" /> : <Icon name="check" size={22} />}</span>
          <h3>{t(`landing.step${step}.title`)}</h3><p>{t(`landing.step${step}.desc`)}</p>
        </article>)}
      </div>
    </section>

    <section className="join-section" aria-labelledby="join-title">
      <div><p className="eyebrow">{t("landing.cta.join")}</p><h2 id="join-title">{t("join.title")}</h2><p>{t("share.dialogHint")}</p></div>
      <form className="join-form" onSubmit={submit}>
        <Field htmlFor="join-code" label={t("join.label")}><input id="join-code" autoCapitalize="characters" autoComplete="off" value={code} maxLength={16} placeholder={t("join.placeholder")} onChange={(event) => setCode(event.target.value.toUpperCase())} /></Field>
        <Button type="submit" variant="primary">{t("join.submit")}<Icon name="arrow-right" /></Button>
      </form>
    </section>
  </div>;
}

type Created = { studentCode: string; teacherCode: string };

async function copyText(value: string, input?: HTMLInputElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    if (!input) return false;
    input.focus(); input.select();
    try { return document.execCommand("copy"); } catch { return false; }
  }
}

export function CreateClassPage({ language, t }: { language: Language; t: Translate }) {
  const [name, setName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const [holidays, setHolidays] = useState<string[]>([]);
  const [noticeDays, setNoticeDays] = useState(7);
  const [created, setCreated] = useState<Created | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [studentInput, setStudentInput] = useState<HTMLInputElement | null>(null);
  const [teacherInput, setTeacherInput] = useState<HTMLInputElement | null>(null);

  const studentUrl = created ? `${window.location.origin}/#/c/${created.studentCode}` : "";
  const teacherUrl = created ? `${window.location.origin}/#/t/${created.teacherCode}` : "";

  const addHoliday = () => {
    if (!holidayDate || holidays.includes(holidayDate)) return;
    setHolidays((current) => [...current, holidayDate].sort());
    setHolidayDate("");
  };

  const removeHoliday = (date: string) => setHolidays((current) => current.filter((holiday) => holiday !== date));

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      if (!name.trim()) { setError(t("create.nameError")); return; }
      const result = await dataApi.createClass(name.trim(), holidays, noticeDays);
      setCreated(result);
    } catch {
      setError(t("create.submitError"));
    } finally { setBusy(false); }
  };

  const copyCode = async (kind: "student" | "teacher") => {
    const value = kind === "student" ? studentUrl : teacherUrl;
    const ok = await copyText(value, kind === "student" ? studentInput : teacherInput);
    if (ok) { setCopied(kind); window.setTimeout(() => setCopied(""), 2500); }
  };

  return <div className="create-page page-enter">
    <section className="create-card">
      <div className="create-intro"><span className="create-icon"><Icon name="calendar" size={24} /></span><p className="eyebrow">{t("landing.cta.create")}</p><h1>{created ? t("create.success") : t("create.title")}</h1>
        {!created && <p>{t("create.hint")}</p>}
      </div>
      {!created ? <form className="create-form" onSubmit={submit}>
        <Field htmlFor="class-name" label={t("create.name")}><input id="class-name" value={name} maxLength={60} required onChange={(event) => setName(event.target.value)} autoComplete="off" /></Field>
        <div className="field">
          <label htmlFor="holiday-date">{t("create.noSchoolDays")}</label>
          <div className="create-date-row">
            <input id="holiday-date" type="date" value={holidayDate} onChange={(event) => setHolidayDate(event.target.value)} aria-describedby="no-school-days-hint" />
            <Button type="button" variant="secondary" disabled={!holidayDate || holidays.includes(holidayDate)} onClick={addHoliday}>{t("create.addNoSchoolDay")}</Button>
          </div>
          <small id="no-school-days-hint">{t("create.noSchoolDaysHint")}</small>
          {holidays.length > 0 && <ul className="create-date-list">{holidays.map((date) => <li key={date}>
            <time dateTime={date}>{formatLongDate(date, language)}</time>
            <button className="btn btn-quiet create-date-remove" type="button" aria-label={t("create.removeNoSchoolDay", { date: formatLongDate(date, language) })} onClick={() => removeHoliday(date)}>{t("settings.removeHoliday")}</button>
          </li>)}</ul>}
        </div>
        <Field htmlFor="notice-days" label={t("create.noticeDays")} hint={t("create.noticeDaysHint")}><input id="notice-days" type="number" min="0" max="30" step="1" required value={noticeDays} onChange={(event) => setNoticeDays(Number(event.target.value))} /></Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button type="submit" variant="primary" disabled={busy}>{busy ? t("common.loading") : t("create.submit")}<Icon name="arrow-right" /></Button>
        <p className="privacy-note">{t("privacy.note")}</p>
      </form> : <div className="created-panel">
        <p>{t("privacy.note")}</p>
        <div className="share-code-card"><label htmlFor="created-student-link">{t("create.studentCode")}</label><div className="code-copy-row"><input id="created-student-link" ref={setStudentInput} readOnly value={studentUrl} /><Button type="button" variant="secondary" icon="copy" onClick={() => void copyCode("student")}>{copied === "student" ? t("share.copied") : t("create.copy")}</Button></div></div>
        <div className="share-code-card teacher-code"><label htmlFor="created-teacher-link">{t("create.teacherCode")}</label><div className="code-copy-row"><input id="created-teacher-link" ref={setTeacherInput} readOnly value={teacherUrl} /><Button type="button" variant="secondary" icon="copy" onClick={() => void copyCode("teacher")}>{copied === "teacher" ? t("share.copied") : t("create.copy")}</Button></div><p className="teacher-warning"><Icon name="lock" size={16} />{t("create.teacherWarning")}</p></div>
        <Button type="button" variant="primary" className="full-width" onClick={() => navigate(`/t/${created.teacherCode}`)}>{t("create.goCalendar")}<Icon name="arrow-right" /></Button>
      </div>}
    </section>
  </div>;
}

export function StudentPage({ classData, language, classCode, isDemo, t, onToast }: { classData: ClassData; language: Language; classCode: string; isDemo: boolean; t: Translate; onToast: (message: string) => void }) {
  const [shareOpen, setShareOpen] = useState(false);
  const today = classData.frozenToday ?? todayIso();
  const calendar: Calendar = { today, holidays: classData.holidays, noticeDays: classData.noticeDays };
  const days = useMemo(() => studyPlan(classData.assessments, today, 14), [classData.assessments, today]);
  const heaviest = days.reduce((best, day) => day.hours > best.hours ? day : best, days[0] ?? { date: today, hours: 0, subjects: [], tests: [] });
  const todayPlan = days.find((day) => day.date === today) ?? { date: today, hours: 0, subjects: [], tests: [] };
  const calmWindow = nextThreeSchoolWeeks(calendar);
  const calm = calmDays(classData.assessments, calendar, calmWindow.from, calmWindow.to);
  const weather = weekForecast(classData.assessments, mondayOf(today));
  const studentUrl = `${window.location.origin}/#/c/${classData.studentCode || classCode}`;
  const teacherUrl = classData.teacherCode ? `${window.location.origin}/#/t/${classData.teacherCode}` : undefined;
  const testCount = classData.assessments.filter((assessment) => assessment.date >= today).length;
  const handleWhatsApp = () => {
    const text = t("student.shareText", { url: studentUrl });
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return <div className="student-page page-enter">
    <section className="student-heading"><div><p className="eyebrow">{t("student.readOnly")}</p><h1>{t("student.title")}</h1><p className="student-class-name">{classData.name}</p></div><WeatherBadge weather={weather} language={language} /></section>
    <section className="student-summary-grid">
      <article className="student-today-card"><p className="eyebrow">{t("student.today")}</p><h2>{formatLongDate(today, language)}</h2>
        <strong className="today-hours">{t("student.hours", { h: formatHours(todayPlan.hours) })}</strong>
        {todayPlan.subjects.length ? <ul>{todayPlan.subjects.map((item, index) => <li key={`${item.subject}-${index}`}>{item.subject} · {t("student.hours", { h: formatHours(item.hours) })}</li>)}</ul> : <p>{t("student.noStudyDay")}</p>}
        {todayPlan.tests.length > 0 && <p className="test-today">{t("student.testsHeading")}: {todayPlan.tests.map((item) => item.subject).join(", ")}</p>}
      </article>
      <article className="student-calm-card"><span className="calm-icon"><Icon name="sun" size={24} /></span><p className="eyebrow">{t("calendar.nextWeeks")}</p><strong>{calm.calm} / {calm.total}</strong><p>{t("student.calm", { calm: calm.calm, total: calm.total })}</p></article>
    </section>
    <section className="plan-section" aria-labelledby="plan-title"><div className="section-heading"><div><p className="eyebrow">{t("student.plan")}</p><h2 id="plan-title">{t("landing.step3.title")}</h2></div><span className="plan-period">14 {language === "it" ? "giorni" : "days"}</span></div>
      {testCount === 0 && <div className="empty-card"><span className="empty-check"><Icon name="check" /></span><p>{t("student.none")}</p></div>}
      <div className="study-plan-list">
        {days.map((day) => <article className={`study-day ${day.date === heaviest.date && day.hours > 0 ? "study-day-heavy" : ""}`} key={day.date}>
          <div className="study-day-date"><strong>{formatDate(day.date, language, { weekday: "short", day: "numeric", month: "short" })}</strong>{day.date === heaviest.date && heaviest.hours > 0 && <span className="heavy-pill">{t("student.heaviest")}</span>}</div>
          <div className="study-day-details">
            {day.subjects.length ? <ul>{day.subjects.map((item, index) => <li key={`${item.subject}-${index}`}><span>{item.subject}</span><span>{t("student.hours", { h: formatHours(item.hours) })}</span></li>)}</ul> : <p>{t("student.noStudyDay")}</p>}
            {day.tests.length > 0 && <p className="day-tests">{t("student.testsHeading")}: {day.tests.map((item) => item.subject).join(", ")}</p>}
          </div>
          <div className="study-day-total"><span>{t("student.plan")}</span><strong>{t("student.hours", { h: formatHours(day.hours) })}</strong><div className="load-track"><span style={{ width: `${Math.min(100, (day.hours / Math.max(heaviest.hours, 1)) * 100)}%` }} /></div></div>
        </article>)}
      </div>
    </section>
    <section className="student-actions" aria-label={t("nav.share")}>
      <Button type="button" variant="primary" icon="calendar" onClick={() => downloadIcs(classData.assessments, classCode, language)}>{t("student.ics")}</Button>
      <Button type="button" variant="secondary" icon="share" onClick={handleWhatsApp}>{t("student.share")}</Button>
      <Button type="button" variant="quiet" icon="copy" onClick={() => setShareOpen(true)}>{t("share.title")}</Button>
    </section>
    <p className="privacy-note">{t("privacy.note")}</p>
    <Suspense fallback={null}><ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} language={language} t={t} studentUrl={studentUrl} teacherUrl={teacherUrl} onToast={onToast} /></Suspense>
  </div>;
}

export function NotFoundPage({ t }: { t: Translate }) {
  return <section className="not-found-page"><span className="not-found-mark"><Icon name="spark" /></span><p className="eyebrow">Clearweek</p><h1>{t("notfound.title")}</h1><p>{t("notfound.body")}</p><a className="btn btn-primary" href="#/">{t("common.backHome")}<Icon name="arrow-right" /></a></section>;
}
