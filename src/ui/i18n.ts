import en from "../i18n/en.json";
import it from "../i18n/it.json";

export type Language = "en" | "it";
export type Theme = "light" | "dark" | "auto";
export type TranslationKey = keyof typeof en;

const LANG_KEY = "clearweek:language:v1";
const THEME_KEY = "clearweek:theme:v1";

function readPreference(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePreference(key: string, value: string): void {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  } catch {
    // Preferences are optional; the interface continues to work when storage is blocked.
  }
}

export function initialLanguage(): Language {
  const saved = readPreference(LANG_KEY);
  if (saved === "it" || saved === "en") return saved;
  return typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("it") ? "it" : "en";
}

export function saveLanguage(language: Language): void {
  writePreference(LANG_KEY, language);
  if (typeof document !== "undefined") document.documentElement.lang = language;
}

export function initialTheme(): Theme {
  const saved = readPreference(THEME_KEY);
  return saved === "light" || saved === "dark" || saved === "auto" ? saved : "auto";
}

export function saveTheme(theme: Theme): void {
  writePreference(THEME_KEY, theme);
  if (typeof document === "undefined") return;
  if (theme === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

export function translate(
  language: Language,
  key: TranslationKey | string,
  vars: Record<string, string | number> = {},
): string {
  const dictionary = language === "it" ? it : en;
  const template = (dictionary as Record<string, string>)[key] ?? (en as Record<string, string>)[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

export function persistLanguage(language: Language): void {
  writePreference(LANG_KEY, language);
  if (typeof document !== "undefined") document.documentElement.lang = language;
}

export function persistTheme(theme: Theme): void {
  writePreference(THEME_KEY, theme);
  if (typeof document === "undefined") return;
  if (theme === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}
