import { lazy, Suspense, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { addDays, calmDays, dailyLoad, mondayOf, optimize, score, weekForecast, type Assessment, type Calendar, type Light, type Weather } from "../engine/engine";
import type { AssessmentInput, ClassData } from "../data/types";
import type { Language } from "./i18n";
import { Button, WeatherBadge } from "./components";
import { Icon } from "./icons";
import { dataApi } from "./data";
import { formatDate, monthDays, monthStart, nextThreeSchoolWeeks, shiftMonth, todayIso, weekdayLabels } from "./utils";

const AddAssessmentDialog = lazy(() => import("./AddAssessmentDialog"));
const FixDialog = lazy(() => import("./FixDialog"));
const ShareDialog = lazy(() => import("./ShareDialog"));

type Props = { classData: ClassData; setClassData: Dispatch<SetStateAction<ClassData | null>>; isDemo: boolean; language: Language; t: (key: string, vars?: Record<string, string | number>) => string; onResetDemo: () => void; onToast: (message: string, actionLabel?: string, onAction?: () => void, duration?: number) => void; onShare?: () => void };

function monthHeading(isoMonth: string, language: Language) {
  return new Intl.DateTimeFormat(language === "it" ? "it-IT" : "en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${isoMonth}T00:00:00Z`));
}
function trimHours(value: number) { return Number(value.toFixed(2)).toString(); }

export default function TeacherCalendar({ classData, setClassData, isDemo, language, t, onResetDemo, onToast }: Props) {
  const [month, setMonth] = useState(() => monthStart(classData.frozenToday ?? todayIso()));
  const [addOpen, setAddOpen] = useState(false);
  const [fixOpen, setFixOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [editing, setEditing] = useState<Assessment | undefined>();
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const today = classData.frozenToday ?? todayIso();
  const calendar: Calendar = { today, holidays: classData.holidays, noticeDays: classData.noticeDays };
  const days = useMemo(() => monthDays(month), [month]);
  const calendarWeeks = useMemo(() => {
    const weeks: string[][] = [];
    for (let index = 0; index < days.length; index += 7) weeks.push(days.slice(index, index + 7));
    return weeks;
  }, [days]);
  const agendaWeeks = useMemo(() => {
    const grouped = new Map<string, string[]>();
    for (const date of days) {
      if (date.slice(0, 7) !== month.slice(0, 7)) continue;
      const monday = mondayOf(date);
      grouped.set(monday, [...(grouped.get(monday) ?? []), date]);
    }
    return Array.from(grouped, ([monday, dates]) => ({ monday, dates }));
  }, [days, month]);
  const loads = useMemo(() => dailyLoad(classData.assessments), [classData.assessments]);
  const assessmentsByDate = useMemo(() => {
    const map = new Map<string, Assessment[]>();
    for (const assessment of classData.assessments) map.set(assessment.date, [...(map.get(assessment.date) ?? []), assessment]);
    return map;
  }, [classData.assessments]);
  const window = nextThreeSchoolWeeks(calendar);
  const calm = calmDays(classData.assessments, calendar, window.from, window.to);
  const weekStart = mondayOf(today);
  const forecastWeeks = [0, 1, 2].map((index) => addDays(weekStart, index * 7));
  const nextDays = Array.from({ length: 14 }, (_, index) => addDays(today, index));
  const chartMaximum = Math.max(1, ...nextDays.map((date) => loads.get(date) ?? 0));
  const monthLabel = monthHeading(month, language);
  const studentUrl = `${windowLocation()}/#/c/${classData.studentCode}`;
  const teacherUrl = `${windowLocation()}/#/t/${classData.teacherCode ?? ""}`;

  const openNew = (date?: string) => { setEditing(undefined); setSelectedDate(date); setAddOpen(true); };
  const openEdit = (assessment: Assessment) => { setEditing(assessment); setSelectedDate(undefined); setAddOpen(true); };
  const closeAdd = () => { setAddOpen(false); setEditing(undefined); setSelectedDate(undefined); };

  async function persistAssessment(input: AssessmentInput, result: Light): Promise<boolean> {
    setBusy(true);
    try {
      if (isDemo) {
        const id = input.id ?? (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `assessment-${Date.now()}`);
        const item: Assessment = { ...input, id };
        setClassData((current) => current ? { ...current, assessments: input.id ? current.assessments.map((a) => a.id === input.id ? item : a) : [...current.assessments, item] } : current);
      } else {
        // New records must omit id so the RPC receives p_id = null and inserts.
        await dataApi.saveAssessment(classData.teacherCode ?? "", input);
        const updated = await dataApi.getClass(classData.teacherCode ?? "");
        if (!updated) throw new Error("CLASS_NOT_FOUND");
        setClassData(updated);
      }
      onToast(t("add.saved"));
      return true;
    } catch {
      onToast(t("error.generic"));
      return false;
    } finally { setBusy(false); }
  }

  async function removeAssessment(id: string): Promise<boolean> {
    setBusy(true);
    try {
      if (isDemo) setClassData((current) => current ? { ...current, assessments: current.assessments.filter((item) => item.id !== id) } : current);
      else {
        await dataApi.deleteAssessment(classData.teacherCode ?? "", id);
        const updated = await dataApi.getClass(classData.teacherCode ?? "");
        if (!updated) throw new Error("CLASS_NOT_FOUND");
        setClassData(updated);
      }
      onToast(t("add.saved")); return true;
    } catch { onToast(t("error.generic")); return false; }
    finally { setBusy(false); }
  }

  async function applyOptimization(next: Assessment[]): Promise<boolean> {
    const previous = classData.assessments.map((item) => ({ ...item }));
    try {
      if (isDemo) setClassData((current) => current ? { ...current, assessments: next.map((item) => ({ ...item })) } : current);
      else {
        const changed = next.filter((item) => previous.find((old) => old.id === item.id)?.date !== item.date);
        const saved: Assessment[] = [];
        try {
          for (const item of changed) { await dataApi.saveAssessment(classData.teacherCode ?? "", item); saved.push(item); }
        } catch (error) {
          for (const item of saved) {
            const old = previous.find((candidate) => candidate.id === item.id);
            if (old) await dataApi.saveAssessment(classData.teacherCode ?? "", old).catch(() => undefined);
          }
          throw error;
        }
        const updated = await dataApi.getClass(classData.teacherCode ?? "");
        if (!updated) throw new Error("CLASS_NOT_FOUND");
        setClassData(updated);
      }
      onToast(t("fix.done", { n: next.filter((item) => previous.find((old) => old.id === item.id)?.date !== item.date).length }), t("fix.undo"), () => { void restoreAssessments(previous); }, 10000);
      return true;
    } catch { onToast(t("error.generic")); return false; }
  }

  async function restoreAssessments(previous: Assessment[]) {
    try {
      if (isDemo) setClassData((current) => current ? { ...current, assessments: previous.map((item) => ({ ...item })) } : current);
      else {
        for (const item of previous) await dataApi.saveAssessment(classData.teacherCode ?? "", item);
        const updated = await dataApi.getClass(classData.teacherCode ?? "");
        if (updated) setClassData(updated);
      }
      onToast(t("fix.undoMessage"));
    } catch { onToast(t("error.generic")); }
  }

  return <div className="teacher-page page-enter">
    <section className="calendar-heading">
      <div className="calendar-class-title"><p className="eyebrow">{t("calendar.class")}</p><h1>{classData.name}</h1>{isDemo && <span className="demo-label">{t("demo.badge")}</span>}</div>
      <div className="calendar-actions">
        <Button type="button" variant="secondary" icon="share" onClick={() => setShareOpen(true)}>{t("nav.share")}</Button>
        <Button type="button" variant="secondary" icon="spark" onClick={() => setFixOpen(true)}>{t("calendar.fix")}</Button>
        <Button type="button" variant="primary" icon="plus" onClick={() => openNew()}>{t("calendar.add")}</Button>
      </div>
    </section>

    <section className="teacher-overview" aria-label={t("calendar.nextWeeks")}>
      <article className="overview-score"><span className="overview-icon"><Icon name="spark" /></span><div><span>{t("calendar.score")}</span><strong>{score(classData.assessments)}</strong></div></article>
      <article className="overview-calm"><span className="overview-icon"><Icon name="sun" /></span><div><span>{t("calendar.nextWeeks")}</span><strong>{calm.calm} <small>/ {calm.total} {t("calendar.calm")}</small></strong></div></article>
      <article className="overview-count"><span className="overview-icon"><Icon name="calendar" /></span><div><span>{t("calendar.testsCount", { count: classData.assessments.length })}</span><strong>{classData.assessments.length}</strong></div></article>
    </section>

    <section className="forecast-strip" aria-labelledby="forecast-strip-title">
      <div className="forecast-strip-heading"><h2 id="forecast-strip-title">{t("calendar.weekForecast")}</h2><span className="forecast-caption">{t("calendar.nextWeeks")}</span></div>
      <div className="forecast-strip-cards">{forecastWeeks.map((monday) => <article className="forecast-strip-card" key={monday}><span>{t("week.label", { date: formatDate(monday, language) })}</span><WeatherBadge weather={weekForecast(classData.assessments, monday)} language={language} /></article>)}</div>
    </section>

    <section className="calendar-panel" aria-labelledby="month-title">
      <div className="calendar-toolbar">
        <div className="month-controls"><Button type="button" variant="quiet" icon="chevron-left" aria-label={t("calendar.previous")} onClick={() => setMonth(shiftMonth(month, -1))} /><h2 id="month-title">{monthLabel}</h2><Button type="button" variant="quiet" icon="chevron-right" aria-label={t("calendar.next")} onClick={() => setMonth(shiftMonth(month, 1))} /><Button type="button" variant="quiet" onClick={() => setMonth(monthStart(today))}>{t("calendar.today")}</Button></div>
        <div className="calendar-legend"><span><i className="legend-dot legend-clear" />{t("weather.clear")}</span><span><i className="legend-dot legend-cloudy" />{t("weather.cloudy")}</span><span><i className="legend-dot legend-storm" />{t("weather.storm")}</span></div>
      </div>
      <div className="calendar-grid" role="grid" aria-labelledby="month-title">
        <div className="calendar-week-row" role="row">{weekdayLabels(language).map((label, index) => <div key={label} className="calendar-weekday" role="columnheader" aria-colindex={index + 1}>{label}</div>)}</div>
        {calendarWeeks.map((week, weekIndex) => <div className="calendar-week-row" role="row" key={`${month}-${weekIndex}`}>
        {week.map((date) => {
          const inMonth = date.slice(0, 7) === month.slice(0, 7);
          const dateAssessments = assessmentsByDate.get(date) ?? [];
          const load = loads.get(date) ?? 0;
          const isHoliday = classData.holidays.includes(date);
          const weekend = new Date(`${date}T00:00:00Z`).getUTCDay() % 6 === 0;
          const state: Weather = load >= 4 || dateAssessments.length >= 2 ? "storm" : load >= 2.5 ? "cloudy" : "clear";
          return <div className={`calendar-cell ${inMonth ? "" : "outside-month"} ${date === today ? "is-today" : ""} ${weekend ? "is-weekend" : ""} ${isHoliday ? "is-holiday" : ""}`} role="gridcell" key={date}>
            <div className="calendar-cell-top"><button className="calendar-date" type="button" aria-label={`${t("calendar.add")}: ${formatDate(date, language)}`} onClick={() => openNew(date)}>{new Date(`${date}T00:00:00Z`).getUTCDate()}</button>{isHoliday ? <span className="cell-special">{t("calendar.holiday")}</span> : weekend ? <span className="cell-special">{t("calendar.weekend")}</span> : null}</div>
            {dateAssessments.length > 0 && <div className="calendar-assessments">{dateAssessments.map((assessment) => <button type="button" className={`assessment-pill ${assessment.locked ? "is-locked" : ""}`} key={assessment.id} onClick={() => openEdit(assessment)} title={`${assessment.subject} · ${formatDate(assessment.date, language)}${assessment.locked ? ` · ${t("add.locked")}` : ""}`}><span>{assessment.locked && <Icon name="lock" size={12} />}{assessment.subject}</span></button>)}</div>}
            <div className={`cell-load is-${state}`}><span className="load-dot" aria-hidden="true" /><span>{t("calendar.studyHours", { hours: trimHours(load) })}</span><span className="visually-hidden">{t(`weather.${state}`)}</span></div>
          </div>;
        })}
        </div>)}
      </div>
      <div className="calendar-agenda" aria-labelledby="month-title">
        {agendaWeeks.map(({ monday, dates: weekDates }) => <section className="agenda-week" key={monday} aria-labelledby={`agenda-week-${monday}`}>
          <div className="agenda-week-heading"><h3 id={`agenda-week-${monday}`}>{t("week.label", { date: formatDate(monday, language) })}</h3><WeatherBadge weather={weekForecast(classData.assessments, monday)} language={language} /></div>
          <div className="agenda-week-days" role="list">
            {weekDates.map((date) => {
              const dateAssessments = assessmentsByDate.get(date) ?? [];
              const load = loads.get(date) ?? 0;
              const holiday = classData.holidays.includes(date);
              const weekend = new Date(`${date}T00:00:00Z`).getUTCDay() % 6 === 0;
              const state: Weather = load >= 4 || dateAssessments.length >= 2 ? "storm" : load >= 2.5 ? "cloudy" : "clear";
              return <article className={`agenda-day ${date === today ? "is-today" : ""} ${weekend ? "is-weekend" : ""} ${holiday ? "is-holiday" : ""}`} key={date} role="listitem" aria-label={`${formatDate(date, language, { weekday: "long", day: "numeric", month: "long" })}${dateAssessments.length ? `, ${dateAssessments.length} ${t("calendar.testsCount", { count: dateAssessments.length })}` : `, ${t("calendar.noTests")}`}`}>
                <button className="agenda-date" type="button" aria-label={`${t("calendar.add")}: ${formatDate(date, language, { weekday: "long", day: "numeric", month: "long" })}`} onClick={() => openNew(date)}><span>{formatDate(date, language, { weekday: "short" })}</span><strong>{new Date(`${date}T00:00:00Z`).getUTCDate()}</strong></button>
                <div className="agenda-content"><div className="agenda-status">{holiday ? <span className="agenda-special">{t("calendar.holiday")}</span> : weekend ? <span className="agenda-special">{t("calendar.weekend")}</span> : null}
                  <span className={`agenda-load is-${state}`}><i className="load-dot" aria-hidden="true" />{t("calendar.studyHours", { hours: trimHours(load) })}<span className="visually-hidden">{t(`weather.${state}`)}</span></span></div>
                  <div className="agenda-assessments">{dateAssessments.length ? dateAssessments.map((assessment) => <button type="button" className={`agenda-assessment ${assessment.locked ? "is-locked" : ""}`} key={assessment.id} onClick={() => openEdit(assessment)}><span>{assessment.locked && <Icon name="lock" size={14} />}{assessment.subject}</span><span className="visually-hidden">{t("calendar.testsCount", { count: 1 })}</span></button>) : <span className="agenda-empty">{t("calendar.noTests")}</span>}</div>
                </div>
              </article>;
            })}
          </div>
        </section>)}
      </div>
    </section>

    <section className="load-panel" aria-labelledby="load-title">
      <div className="section-heading"><div><p className="eyebrow">{t("calendar.dailyLoad")}</p><h2 id="load-title">{t("student.plan")}</h2></div></div>
      <div className="load-chart-bars" role="img" aria-label={`${t("calendar.dailyLoad")}, ${formatDate(today, language)} – ${formatDate(addDays(today, 13), language)}`}>
        {nextDays.map((date) => { const load = loads.get(date) ?? 0; return <div className="load-bar-item" key={date} title={`${formatDate(date, language)}: ${trimHours(load)} h`}><div className="load-bar-track"><span className={load >= 4 ? "bar-storm" : load >= 2.5 ? "bar-cloudy" : "bar-clear"} style={{ height: `${Math.max(load > 0 ? 5 : 0, (load / chartMaximum) * 100)}%` }} /></div><span>{formatDate(date, language, { day: "numeric" })}</span></div>; })}
      </div>
    </section>
    <div className="teacher-footer-actions">{isDemo && <Button type="button" variant="quiet" icon="download" onClick={onResetDemo}>{t("calendar.demoReset")}</Button>}<span>{t("privacy.note")}</span></div>

    <Suspense fallback={null}>
      <AddAssessmentDialog open={addOpen} onClose={closeAdd} onSave={persistAssessment} onDelete={removeAssessment} classData={classData} language={language} t={t} assessment={editing} initialDate={selectedDate} />
      <FixDialog open={fixOpen} onClose={() => setFixOpen(false)} classData={classData} language={language} t={t} onApply={applyOptimization} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} language={language} t={t} studentUrl={studentUrl} teacherUrl={teacherUrl} onToast={onToast} />
    </Suspense>
    {busy && <span className="visually-hidden" role="status">{t("common.loading")}</span>}
  </div>;
}

function windowLocation() { return typeof window === "undefined" ? "" : window.location.origin; }
