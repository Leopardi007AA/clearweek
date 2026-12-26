import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import type { ClassData, Role } from "../data/types";
import { dataApi, DEMO_STUDENT_CODE, DEMO_TEACHER_CODE, isDemoCode, loadDemo } from "./data";
import { Brand, Modal, Toast } from "./components";
import { Icon } from "./icons";
import { initialLanguage, initialTheme, persistLanguage, persistTheme, translate, type Language, type Theme } from "./i18n";
import { navigate, parseRoute, type Route } from "./router";
import { todayIso } from "./utils";

const TeacherCalendar = lazy(() => import("./TeacherCalendar"));
const { LandingPage, CreateClassPage, StudentPage, NotFoundPage } = lazyPageModules();

function lazyPageModules() {
  return {
    LandingPage: lazy(() => import("./pages").then((module) => ({ default: module.LandingPage }))),
    CreateClassPage: lazy(() => import("./pages").then((module) => ({ default: module.CreateClassPage }))),
    StudentPage: lazy(() => import("./pages").then((module) => ({ default: module.StudentPage }))),
    NotFoundPage: lazy(() => import("./pages").then((module) => ({ default: module.NotFoundPage }))),
  };
}

type ToastState = { message: string; actionLabel?: string; onAction?: () => void; duration?: number };

function Header({ route, language, theme, onLanguage, onTheme, onSettings, t }: {
  route: Route; language: Language; theme: Theme; onLanguage: (value: Language) => void;
  onTheme: (value: Theme) => void; onSettings: () => void; t: (key: string, vars?: Record<string, string | number>) => string;
}) {
  const isClass = route.kind === "demo" || route.kind === "teacher" || route.kind === "student";
  return <header className="site-header">
    <Brand />
    <nav className="main-nav" aria-label={language === "it" ? "Navigazione principale" : "Main navigation"}>
      <a href="#/" aria-current={route.kind === "landing" ? "page" : undefined}>{t("nav.home")}</a>
      <a href="#/demo" aria-current={route.kind === "demo" ? "page" : undefined}>{t("nav.calendar")}</a>
      <a href="#/new">{t("landing.cta.create")}</a>
    </nav>
    <div className="header-tools">
      {isClass && <span className="header-role">{t(route.kind === "student" ? "nav.student" : "nav.teacher")}</span>}
      <button className="header-locale" type="button" onClick={() => onLanguage(language === "it" ? "en" : "it")} aria-label={language === "it" ? "Switch language to English" : "Cambia lingua in italiano"}>{language.toUpperCase()}</button>
      <label className="theme-control">
        <Icon name={theme === "dark" ? "moon" : "sun"} size={16} />
        <span className="visually-hidden">{t("settings.theme")}</span>
        <select aria-label={t("settings.theme")} value={theme} onChange={(event) => onTheme(event.target.value as Theme)}>
          <option value="auto">{t("settings.theme.auto")}</option>
          <option value="light">{t("settings.theme.light")}</option>
          <option value="dark">{t("settings.theme.dark")}</option>
        </select>
      </label>
      <button className="icon-button settings-button" type="button" aria-label={t("nav.settings")} onClick={onSettings}><Icon name="settings" /></button>
    </div>
  </header>;
}

function SettingsDialog({ open, onClose, language, theme, onLanguage, onTheme, classData, isDemo, t }: {
  open: boolean; onClose: () => void; language: Language; theme: Theme; onLanguage: (value: Language) => void;
  onTheme: (value: Theme) => void; classData: ClassData | null; isDemo: boolean; t: (key: string, vars?: Record<string, string | number>) => string;
}) {
  return <Modal open={open} titleId="settings-title" title={t("nav.settings")} onClose={onClose} className="settings-modal">
    <div className="settings-grid">
      <label className="field" htmlFor="settings-language"><span>{t("settings.language")}</span>
        <select id="settings-language" value={language} onChange={(event) => onLanguage(event.target.value as Language)}>
          <option value="it">Italiano</option><option value="en">English</option>
        </select>
      </label>
      <label className="field" htmlFor="settings-theme"><span>{t("settings.theme")}</span>
        <select id="settings-theme" value={theme} onChange={(event) => onTheme(event.target.value as Theme)}>
          <option value="auto">{t("settings.theme.auto")}</option><option value="light">{t("settings.theme.light")}</option><option value="dark">{t("settings.theme.dark")}</option>
        </select>
      </label>
    </div>
    {classData && <section className="settings-class">
      <h3>{t("settings.holidays")}</h3>
      {classData.holidays.length ? <ul>{classData.holidays.map((holiday) => <li key={holiday}>{holiday}</li>)}</ul> : <p>{t("settings.noHolidays")}</p>}
      <p>{t("settings.notice", { n: classData.noticeDays })}</p>
      <small>{isDemo ? t("settings.demoLimit") : t("settings.sessionOnly")}</small>
    </section>}
    <p className="privacy-note">{t("privacy.note")}</p>
  </Modal>;
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash || "#/");
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [classData, setClassData] = useState<ClassData | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const route = useMemo(() => parseRoute(hash), [hash]);
  const t = useCallback((key: string, vars?: Record<string, string | number>) => translate(language, key, vars), [language]);

  useEffect(() => {
    const sync = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    persistLanguage(language);
    persistTheme(theme);
  }, [language, theme]);

  useEffect(() => {
    const titleKey = route.kind === "landing" ? "nav.home" : route.kind === "create" ? "create.title" : route.kind === "student" ? "nav.student" : route.kind === "notFound" ? "notfound.title" : "nav.calendar";
    document.title = `${t(titleKey)} · Clearweek`;
  }, [route.kind, t]);

  useEffect(() => {
    let active = true;
    const setDemo = (role: Role) => {
      setIsDemo(true);
      setClassData({ ...loadDemo(role), name: t("demo.className") });
      setLoading(false);
      setLoadError(false);
    };
    if (route.kind === "demo") { setDemo("teacher"); return () => { active = false; }; }
    if (route.kind === "teacher" || route.kind === "student") {
      if (isDemoCode(route.code)) { setDemo(route.code === DEMO_STUDENT_CODE ? "student" : "teacher"); return () => { active = false; }; }
      setIsDemo(false); setClassData(null); setLoading(true); setLoadError(false);
      dataApi.getClass(route.code).then((result) => {
        if (!active) return;
        setClassData(result); setLoading(false); setLoadError(!result);
      }).catch(() => { if (active) { setLoading(false); setLoadError(true); } });
      return () => { active = false; };
    }
    setIsDemo(false); setClassData(null); setLoading(false); setLoadError(false);
    return () => { active = false; };
  }, [route.kind, route.kind === "teacher" || route.kind === "student" ? route.code : "", t]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.duration ?? 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string, actionLabel?: string, onAction?: () => void, duration?: number) => {
    setToast({ message, actionLabel, onAction, duration });
  }, []);

  const handleJoin = async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    if (isDemoCode(code)) { navigate(code === DEMO_STUDENT_CODE ? `/c/${code}` : `/t/${code}`); return; }
    try {
      const found = await dataApi.getClass(code);
      if (!found) { showToast(t("join.error")); return; }
      navigate(found.role === "student" ? `/c/${code}` : `/t/${code}`);
    } catch { showToast(t("error.generic")); }
  };

  const resetDemo = () => {
    const role: Role = route.kind === "student" ? "student" : "teacher";
    setClassData({ ...loadDemo(role), name: t("demo.className") });
    showToast(t("demo.reset"));
  };

  const refreshClass = async () => {
    if (isDemo || (route.kind !== "teacher" && route.kind !== "student")) return;
    const latest = await dataApi.getClass(route.code);
    setClassData(latest);
  };

  const currentCode = route.kind === "teacher" || route.kind === "student" ? route.code : isDemo ? DEMO_TEACHER_CODE : "local";

  return <div className="app-shell">
    <a className="skip-link" href="#main">{t("a11y.skip")}</a>
    <Header route={route} language={language} theme={theme} onLanguage={setLanguage} onTheme={setTheme} onSettings={() => setSettingsOpen(true)} t={t} />
    <main id="main" className="main-content" tabIndex={-1}>
      <Suspense fallback={<div className="page-loading" role="status">{t("common.loading")}</div>}>
        {route.kind === "landing" && <LandingPage language={language} onJoin={handleJoin} onSettings={() => setSettingsOpen(true)} t={t} />}
        {route.kind === "create" && <CreateClassPage language={language} t={t} />}
        {(route.kind === "demo" || route.kind === "teacher") && loading && <div className="page-loading" role="status">{t("calendar.loading")}</div>}
        {(route.kind === "demo" || route.kind === "teacher") && !loading && classData && !loadError && classData.role === "teacher" && <TeacherCalendar
          key={`${route.kind}-${currentCode}`} classData={classData} setClassData={setClassData} isDemo={isDemo} language={language} t={t} onResetDemo={resetDemo} onToast={showToast} onShare={() => document.dispatchEvent(new CustomEvent("clearweek:share"))}
        />}
        {route.kind === "student" && loading && <div className="page-loading" role="status">{t("calendar.loading")}</div>}
        {route.kind === "student" && !loading && classData && <StudentPage classData={classData} language={language} classCode={currentCode} isDemo={isDemo} t={t} onToast={showToast} />}
        {((route.kind === "teacher" || route.kind === "student") && loadError) && <NotFoundPage t={t} />}
        {route.kind === "notFound" && <NotFoundPage t={t} />}
      </Suspense>
    </main>
    <footer className="site-footer"><span>{t("privacy.note")}</span><span>© Clearweek · {todayIso().slice(0, 4)}</span></footer>
    <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} language={language} theme={theme} onLanguage={setLanguage} onTheme={setTheme} classData={classData} isDemo={isDemo} t={t} />
    {toast && <Toast message={toast.message} actionLabel={toast.actionLabel} onAction={toast.onAction} onDismiss={() => setToast(null)} />}
  </div>;
}
