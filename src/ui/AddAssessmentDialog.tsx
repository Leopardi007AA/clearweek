import { useEffect, useMemo, useState, type FormEvent } from "react";
import { addDays, evaluate, light, mondayOf, suggest, weekForecast, type Assessment, type Calendar, type Light } from "../engine/engine";
import type { AssessmentInput, ClassData } from "../data/types";
import type { Language } from "./i18n";
import { Button, Field, Modal, WeatherBadge } from "./components";
import { Icon } from "./icons";
import { formatDate, formatHours, todayIso } from "./utils";

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (assessment: AssessmentInput, result: Light) => Promise<boolean>;
  onDelete?: (id: string) => Promise<boolean>;
  classData: ClassData;
  language: Language;
  t: (key: string, vars?: Record<string, string | number>) => string;
  assessment?: Assessment;
  initialDate?: string;
};

const presets: Record<string, { hours: number; spread: number }> = {
  quiz: { hours: 2, spread: 2 },
  written: { hours: 4, spread: 3 },
  big: { hours: 6, spread: 4 },
  project: { hours: 8, spread: 7 },
};

const niceHours = (hours: number) => formatHours(hours);

export default function AddAssessmentDialog({ open, onClose, onSave, onDelete, classData, language, t, assessment, initialDate }: Props) {
  const [subject, setSubject] = useState(assessment?.subject ?? "");
  const [date, setDate] = useState(assessment?.date ?? (classData.frozenToday ? "2027-01-27" : todayIso()));
  const [kind, setKind] = useState("written");
  const [hours, setHours] = useState(assessment?.hours ?? 4);
  const [spread, setSpread] = useState(assessment?.spread ?? 3);
  const [locked, setLocked] = useState(assessment?.locked ?? false);
  const [noticeConfirmed, setNoticeConfirmed] = useState(false);
  const [calendarDateConfirmed, setCalendarDateConfirmed] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!open) return;
    setSubject(assessment?.subject ?? "");
    setDate(assessment?.date ?? initialDate ?? (classData.frozenToday ? "2027-01-27" : todayIso()));
    setKind("written");
    setHours(assessment?.hours ?? 4);
    setSpread(assessment?.spread ?? 3);
    setLocked(assessment?.locked ?? false);
    setNoticeConfirmed(false);
    setCalendarDateConfirmed(false);
    setDeleteConfirm(false);
    setError("");
  }, [open, assessment, initialDate, classData.frozenToday]);
  const today = classData.frozenToday ?? todayIso();
  const calendar: Calendar = { today, holidays: classData.holidays, noticeDays: classData.noticeDays };
  const others = useMemo(() => classData.assessments.filter((item) => item.id !== assessment?.id), [classData.assessments, assessment?.id]);
  const draft: Assessment = { id: assessment?.id ?? "draft", subject: subject.trim() || "—", date, hours: Number(hours) || 0.5, spread: Number(spread) || 1, locked };
  const currentFact = date ? evaluate(others, draft, date) : null;
  const currentLight = currentFact ? light(currentFact) : "green";
  const suggestions = date ? suggest(others, draft, calendar, 3) : [];
  const alreadyBest = currentFact && currentLight === "green" && (!suggestions.length || suggestions[0].score >= currentFact.score);
  const selectedWeekWeather = date ? weekForecast([...others, { ...draft, date }], mondayOf(date)) : "clear";
  const earliest = addDays(today, classData.noticeDays);
  const noticeWarning = date < earliest;
  const dateDay = date ? new Date(`${date}T00:00:00Z`).getUTCDay() : -1;
  const weekendWarning = dateDay === 0 || dateDay === 6;
  const holidayWarning = Boolean(date && classData.holidays.includes(date));
  const sameDayText = currentFact?.sameDay === 0 ? t("check.none") : currentFact?.sameDay === 1 ? t("check.one") : t("check.many", { n: currentFact?.sameDay ?? 0 });
  const lightText = t(`light.${currentLight}`);

  const applyPreset = (value: string) => {
    setKind(value);
    const preset = presets[value];
    if (preset) { setHours(preset.hours); setSpread(preset.spread); }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!subject.trim() || subject.trim().length > 40 || !date || Number(hours) < 0.5 || Number(hours) > 20 || Number(spread) < 1 || Number(spread) > 14) {
      setError(t("error.generic")); return;
    }
    if (noticeWarning && !noticeConfirmed) return;
    if ((weekendWarning || holidayWarning) && !calendarDateConfirmed) return;
    const ok = await onSave({ ...(assessment?.id ? { id: assessment.id } : {}), subject: subject.trim(), date, hours: Number(hours), spread: Number(spread), locked }, currentLight);
    if (ok) onClose();
  };

  const remove = async () => {
    if (!assessment || !onDelete) return;
    const ok = await onDelete(assessment.id);
    if (ok) onClose();
  };

  return <Modal open={open} titleId="assessment-dialog-title" title={assessment ? t("add.editTitle") : t("add.title")} onClose={onClose} className="drawer-modal">
    <form className="assessment-form" onSubmit={submit}>
      <Field htmlFor="assessment-subject" label={t("add.subject")}>
        <input id="assessment-subject" autoFocus value={subject} maxLength={40} required onChange={(event) => setSubject(event.target.value)} />
      </Field>
      <div className="form-two-col">
        <Field htmlFor="assessment-date" label={t("add.date")}>
          <input id="assessment-date" type="date" value={date} required onChange={(event) => { setDate(event.target.value); setNoticeConfirmed(false); setCalendarDateConfirmed(false); }} />
        </Field>
        <Field htmlFor="assessment-type" label={t("add.type")}>
          <select id="assessment-type" value={kind} onChange={(event) => applyPreset(event.target.value)}>
            {Object.keys(presets).map((value) => <option key={value} value={value}>{t(`type.${value}`)}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-two-col">
        <Field htmlFor="assessment-hours" label={t("add.hours")}>
          <input id="assessment-hours" type="number" min="0.5" max="20" step="0.5" value={hours} onChange={(event) => setHours(Number(event.target.value))} />
        </Field>
        <Field htmlFor="assessment-spread" label={t("add.spread")}>
          <input id="assessment-spread" type="number" min="1" max="14" step="1" value={spread} onChange={(event) => setSpread(Number(event.target.value))} />
        </Field>
      </div>
      <label className="check-field"><input type="checkbox" checked={locked} onChange={(event) => setLocked(event.target.checked)} /><span>{t("add.lock")}</span></label>
      {locked && <p className="inline-note"><Icon name="lock" size={16} />{t("add.locked")}</p>}

      {noticeWarning && <div className="notice-warning" role="alert">
        <p>{t("add.notice", { n: classData.noticeDays })} {t("add.datePastError", { date: formatDate(earliest, language) })}</p>
        <label className="check-field"><input type="checkbox" checked={noticeConfirmed} onChange={(event) => setNoticeConfirmed(event.target.checked)} /><span>{t("add.confirmNotice")}</span></label>
      </div>}

      {(weekendWarning || holidayWarning) && <div className="notice-warning" role="alert">
        {weekendWarning && <p>{t("add.weekendWarning")}</p>}
        {holidayWarning && <p>{t("add.holidayWarning")}</p>}
        <label className="check-field"><input type="checkbox" checked={calendarDateConfirmed} onChange={(event) => setCalendarDateConfirmed(event.target.checked)} /><span>{t("add.confirmCalendarDate")}</span></label>
      </div>}

      <section className="live-check" aria-labelledby="live-check-title" aria-live="polite">
        <div className="live-check-heading"><div><p className="eyebrow">{t("add.checkTitle")}</p><h3 id="live-check-title">{lightText}</h3></div>
          <span className={`traffic-light is-${currentLight}`} role="img" aria-label={lightText}><span aria-hidden="true">{currentLight === "green" ? "✓" : currentLight === "amber" ? "!" : "×"}</span></span>
        </div>
        <p>{sameDayText} · {t("check.peak", { h: niceHours(currentFact?.peak ?? 0) })}</p>
        <div className="live-weather"><span>{t("add.weekForecast")}</span><WeatherBadge weather={selectedWeekWeather} language={language} small /></div>
      </section>

      <section className="suggestions" aria-labelledby="suggestions-title">
        <div className="section-label"><h3 id="suggestions-title">{t("suggest.title")}</h3><span>1–3</span></div>
        {alreadyBest ? <p className="suggestion-empty">{t("add.noBetter")}</p> : <div className="suggestion-list">
          {suggestions.map((suggestion) => {
            const suggestionLight = light(suggestion);
            const reason = t("suggest.item", { date: formatDate(suggestion.date, language), clash: suggestion.sameDay === 0 ? t("check.none") : suggestion.sameDay === 1 ? t("check.one") : t("check.many", { n: suggestion.sameDay }), h: niceHours(suggestion.peak), hWanted: niceHours(currentFact?.peak ?? 0) });
            return <article className="suggestion-card" key={suggestion.date}>
              <div className="suggestion-main"><WeatherBadge weather={suggestionLight === "green" ? "clear" : suggestionLight === "amber" ? "cloudy" : "storm"} language={language} small /><strong>{formatDate(suggestion.date, language, { weekday: "short", day: "numeric", month: "short" })}</strong><p>{reason}</p></div>
              <Button type="button" variant="quiet" onClick={() => { setDate(suggestion.date); setNoticeConfirmed(false); setCalendarDateConfirmed(false); }}>{t("suggest.use")}</Button>
            </article>;
          })}
        </div>}
      </section>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="dialog-actions">
        {assessment && onDelete && <Button type="button" variant="danger" icon="trash" onClick={() => setDeleteConfirm(true)}>{t("add.delete")}</Button>}
        <span className="action-spacer" />
        <Button type="button" variant="quiet" onClick={onClose}>{t("add.cancel")}</Button>
        <Button type="submit" variant="primary">{t("add.save")}</Button>
      </div>
      {deleteConfirm && <div className="confirm-panel" role="alertdialog" aria-labelledby="delete-confirm-title">
        <h3 id="delete-confirm-title">{t("add.deleteConfirm")}</h3>
        <div className="dialog-actions"><Button type="button" variant="quiet" onClick={() => setDeleteConfirm(false)}>{t("add.cancel")}</Button><Button type="button" variant="danger" onClick={remove}>{t("add.delete")}</Button></div>
      </div>}
    </form>
  </Modal>;
}
