import { useEffect, useMemo, useState } from "react";
import { addDays, calmDays, dailyLoad, mondayOf, optimize, weekForecast, type Assessment, type Calendar } from "../engine/engine";
import type { ClassData } from "../data/types";
import type { Language } from "./i18n";
import { Button, Modal, WeatherBadge } from "./components";
import { Icon } from "./icons";
import { formatDate, formatHours, nextThreeSchoolWeeks } from "./utils";

type Props = { open: boolean; onClose: () => void; classData: ClassData; language: Language; t: (key: string, vars?: Record<string, string | number>) => string; onApply: (assessments: Assessment[]) => Promise<boolean> };

function scoreLabel(value: number, language: Language): string {
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, "").replace(/\.$/, "");
  return language === "it" ? rounded.replace(".", ",") : rounded;
}

function useCountUp(value: number, enabled: boolean): number {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); return; }
    let frame = 0;
    const start = performance.now();
    const duration = 480;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.round(value * progress * 100) / 100);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, enabled]);
  return shown;
}

function getRange(list: Assessment[]) {
  if (!list.length) return { start: "2027-01-01", count: 1 };
  const start = list.map((assessment) => addDays(assessment.date, -assessment.spread)).sort()[0];
  const end = list.map((assessment) => assessment.date).sort().at(-1)!;
  const span = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000) + 1;
  const count = Math.max(1, Math.min(42, span));
  return { start, count };
}

function highestDay(list: Assessment[], dates: string[]) {
  const load = dailyLoad(list);
  return dates.reduce((best, date) => {
    const hours = load.get(date) ?? 0;
    return hours > best.hours ? { date, hours } : best;
  }, { date: dates[0] ?? "2027-01-01", hours: 0 });
}

export default function FixDialog({ open, onClose, classData, language, t, onApply }: Props) {
  const [applying, setApplying] = useState(false);
  const calendar: Calendar = { today: classData.frozenToday ?? new Date().toISOString().slice(0, 10), holidays: classData.holidays, noticeDays: classData.noticeDays };
  const result = useMemo(() => optimize(classData.assessments, calendar), [classData.assessments, calendar.today, calendar.noticeDays, classData.holidays]);
  const range = useMemo(() => getRange(classData.assessments), [classData.assessments]);
  const dates = useMemo(() => Array.from({ length: range.count }, (_, index) => addDays(range.start, index)), [range]);
  const beforeLoad = useMemo(() => dailyLoad(classData.assessments), [classData.assessments]);
  const afterLoad = useMemo(() => dailyLoad(result.assessments), [result.assessments]);
  const maxLoad = Math.max(0.5, ...dates.flatMap((date) => [beforeLoad.get(date) ?? 0, afterLoad.get(date) ?? 0]));
  const weekStarts = [...new Set(result.moves.flatMap((move) => [mondayOf(move.from), mondayOf(move.to)]))].sort();
  const window = nextThreeSchoolWeeks(calendar);
  const calmBefore = calmDays(classData.assessments, calendar, window.from, window.to);
  const calmAfter = calmDays(result.assessments, calendar, window.from, window.to);
  const peakBefore = highestDay(classData.assessments, dates);
  const peakAfter = highestDay(result.assessments, dates);
  const beforeCount = useCountUp(result.before, open);
  const afterCount = useCountUp(result.after, open);
  const chartDescription = t("fix.chartAlt", { beforeDay: formatDate(peakBefore.date, language), beforeHours: formatHours(peakBefore.hours), afterDay: formatDate(peakAfter.date, language), afterHours: formatHours(peakAfter.hours) });

  return <Modal open={open} titleId="fix-title" title={t("fix.title")} onClose={onClose} className="fix-modal">
    <p className="modal-intro">{t("fix.intro")}</p>
    {result.moves.length === 0 ? <div className="empty-card"><span className="empty-check"><Icon name="check" size={24} /></span><p>{t("fix.none")}</p></div> : <>
      <div className="comparison-grid">
        <section className="comparison-card before-card"><p className="eyebrow">{t("fix.before")}</p><strong className="comparison-score">{scoreLabel(beforeCount, language)}</strong><span>{t("calendar.score")}</span><p className="calm-count">{calmBefore.calm} / {calmBefore.total} · {t("calendar.calm")}</p></section>
        <div className="comparison-arrow" aria-hidden="true">→</div>
        <section className="comparison-card after-card"><p className="eyebrow">{t("fix.after")}</p><strong className="comparison-score">{scoreLabel(afterCount, language)}</strong><span>{t("calendar.score")}</span><p className="calm-count">{calmAfter.calm} / {calmAfter.total} · {t("calendar.calm")}</p></section>
      </div>
      <p className="fix-summary">{t("fix.summary", { n: result.moves.length, before: scoreLabel(result.before, language), after: scoreLabel(result.after, language) })}</p>

      {weekStarts.length > 0 && <section className="affected-weeks" aria-labelledby="affected-weeks-title">
        <h3 id="affected-weeks-title">{t("calendar.weekForecast")}</h3>
        <div className="affected-week-list">{weekStarts.map((monday) => <div className="affected-week" key={monday}>
          <span>{t("week.label", { date: formatDate(monday, language) })}</span>
          <WeatherBadge weather={weekForecast(classData.assessments, monday)} language={language} small />
          <span aria-hidden="true">→</span>
          <WeatherBadge weather={weekForecast(result.assessments, monday)} language={language} small />
        </div>)}</div>
      </section>}

      <section className="moves-section" aria-labelledby="moves-title">
        <h3 id="moves-title">{t("fix.moveCount", { count: result.moves.length })}</h3>
        <ul className="move-list">
          {result.moves.map((move) => {
            const assessment = classData.assessments.find((item) => item.id === move.id)!;
            return <li key={move.id}><span className="move-subject">{assessment.subject}</span><span>{formatDate(move.from, language, { weekday: "short", day: "numeric", month: "short" })}</span><span aria-hidden="true">→</span><span>{formatDate(move.to, language, { weekday: "short", day: "numeric", month: "short" })}</span></li>;
          })}
          {classData.assessments.filter((item) => item.locked).map((item) => <li className="locked-move" key={`locked-${item.id}`}><span className="move-subject"><Icon name="lock" size={15} />{item.subject}</span><span className="locked-label">{t("fix.locked")}</span><span>{formatDate(item.date, language)}</span></li>)}
        </ul>
      </section>

      <section className="chart-section" aria-labelledby="chart-title">
        <h3 id="chart-title">{t("fix.chartTitle")}</h3>
        <div className="chart-legend"><span><i className="legend-before" />{t("fix.before")}</span><span><i className="legend-after" />{t("fix.after")}</span></div>
        <svg className="load-chart" viewBox={`0 0 ${Math.max(360, dates.length * 18)} 148`} role="img" aria-label={chartDescription} preserveAspectRatio="none">
          <line x1="0" y1="120" x2={Math.max(360, dates.length * 18)} y2="120" className="chart-baseline" />
          {dates.map((date, index) => {
            const x = index * 18 + 3;
            const before = beforeLoad.get(date) ?? 0;
            const after = afterLoad.get(date) ?? 0;
            const beforeHeight = (before / maxLoad) * 100;
            const afterHeight = (after / maxLoad) * 100;
            return <g key={date}>
              <rect x={x} y={120 - beforeHeight} width="6" height={Math.max(1, beforeHeight)} rx="2" className="chart-bar-before"><title>{`${formatDate(date, language)}: ${formatHours(before)} h`}</title></rect>
              <rect x={x + 7} y={120 - afterHeight} width="6" height={Math.max(1, afterHeight)} rx="2" className="chart-bar-after"><title>{`${formatDate(date, language)}: ${formatHours(after)} h`}</title></rect>
            </g>;
          })}
        </svg>
        <p className="chart-alt-text">{chartDescription}</p>
      </section>
    </>}
    <div className="dialog-actions"><span className="action-spacer" /><Button type="button" variant="quiet" onClick={onClose}>{t("add.cancel")}</Button>{result.moves.length > 0 && <Button type="button" variant="primary" disabled={applying} onClick={async () => { setApplying(true); try { if (await onApply(result.assessments)) onClose(); } finally { setApplying(false); } }}>{applying ? t("common.loading") : t("fix.apply")}</Button>}</div>
  </Modal>;
}
