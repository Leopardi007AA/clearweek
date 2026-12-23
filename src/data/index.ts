import { createLocalApi, type KeyValueStorage } from "./api.local";
import { createSupabaseApi } from "./api.supabase";
import type { DataApi } from "./types";

let warnedAboutFallback = false;

const memoryStorage = (): KeyValueStorage => {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  };
};

function browserStorage(): KeyValueStorage {
  if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  return memoryStorage();
}

function env(): Record<string, string | undefined> {
  const vite = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env ?? {};
  const runtime = typeof process === "undefined" ? {} : process.env;
  return { ...vite, ...runtime };
}

function rejectSecret(value: string | undefined): void {
  if (value?.startsWith("sb_secret_") || value?.includes("service_role")) {
    throw new Error("Secret Supabase keys are not allowed in the browser");
  }
}

export function getDataApi(): DataApi {
  const values = env();
  const mode = values.VITE_DATA_MODE;
  const url = values.VITE_SUPABASE_URL;
  const key = values.VITE_SUPABASE_PUBLISHABLE_KEY;
  rejectSecret(key);

  if (mode === "supabase" && url && key) return createSupabaseApi(url, key);

  if (mode === "supabase" && !warnedAboutFallback) {
    console.warn("Supabase mode is missing public configuration; using local storage.");
    warnedAboutFallback = true;
  }
  return createLocalApi(browserStorage());
}

export { createLocalApi } from "./api.local";
export { createSupabaseApi } from "./api.supabase";
export type { DataApi, AssessmentInput, ClassData, Role } from "./types";
