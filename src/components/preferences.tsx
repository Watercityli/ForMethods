"use client";
import { useEffect, useSyncExternalStore } from "react";
import { messages, isLocale, detectBrowserLocale, type Locale } from "@/lib/i18n";
import {
  isTechnology,
  entryTechnology,
  type Technology,
} from "@/lib/technologies";

type Preferences = {
  locale: Locale;
  programmingLanguage: Technology;
  learned: string[];
  practiced: string[];
  saved: string[];
  recent: string[];
  storageError?: boolean;
};
const empty: Preferences = {
  locale: "en",
  programmingLanguage: "python",
  learned: [],
  practiced: [],
  saved: [],
  recent: [],
};
let snapshot = empty;
let initialized = false;
const listeners = new Set<() => void>();
const key = "formethods:v2";
const MAX_STORED_IDS = 2000;
const MAX_ID_LENGTH = 160;
function readOwn(obj: Record<string, unknown>, field: string): unknown {
  return Object.hasOwn(obj, field) ? obj[field] : undefined;
}
function readLegacyCompleted(): unknown {
  try {
    return JSON.parse(
      localStorage.getItem("formethods:completed-methods") || "[]",
    );
  } catch {
    return [];
  }
}
function read() {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) || "null");
    const data =
      raw && typeof raw === "object" && !Array.isArray(raw)
        ? (raw as Record<string, unknown>)
        : null;
    const array = (value: unknown): string[] =>
      Array.isArray(value)
        ? value
            .filter(
              (v): v is string =>
                typeof v === "string" && v.length > 0 && v.length <= MAX_ID_LENGTH,
            )
            .slice(0, MAX_STORED_IDS)
        : [];
    const storedLocale = data ? readOwn(data, "locale") : undefined;
    const storedTech = data ? readOwn(data, "programmingLanguage") : undefined;
    const storedLearned = data ? readOwn(data, "learned") : undefined;
    snapshot = {
      locale: isLocale(storedLocale) ? storedLocale : detectBrowserLocale(),
      programmingLanguage: isTechnology(storedTech) ? storedTech : "python",
      learned: array(storedLearned ?? readLegacyCompleted()),
      practiced: array(data ? readOwn(data, "practiced") : undefined),
      saved: array(data ? readOwn(data, "saved") : undefined),
      recent: array(data ? readOwn(data, "recent") : undefined).slice(0, 6),
    };
  } catch {
    snapshot = { ...snapshot, storageError: true };
  }
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!initialized) {
    initialized = true;
    read();
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === key || e.key === null) {
      read();
      listeners.forEach((fn) => fn());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
function update(patch: Partial<Preferences>) {
  snapshot = { ...snapshot, ...patch };
  try {
    localStorage.setItem(key, JSON.stringify(snapshot));
  } catch {
    snapshot = { ...snapshot, storageError: true };
  }
  listeners.forEach((fn) => fn());
}
export function usePreferences() {
  const value = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => empty,
  );
  const toggle = (field: "learned" | "saved", id: string) =>
    update({
      [field]: snapshot[field].includes(id)
        ? snapshot[field].filter((item) => item !== id)
        : [...snapshot[field], id],
    });
  const markLearned = (id: string) => {
    if (!snapshot.learned.includes(id)) {
      update({ learned: [...snapshot.learned, id] });
    }
  };
  const markPracticed = (id: string) => {
    if (!snapshot.practiced.includes(id)) {
      update({ practiced: [...snapshot.practiced, id] });
    }
  };
  return {
    ...value,
    ready: value !== empty,
    t: messages[value.locale],
    setLocale: (locale: Locale) => update({ locale }),
    setTechnology,
    toggle,
    markLearned,
    markPracticed,
    resetProgress: (language: Technology = "python") =>
      update({
        learned: snapshot.learned.filter((id) =>
          entryTechnology(id) !== language,
        ),
        practiced: snapshot.practiced.filter((id) =>
          entryTechnology(id) !== language,
        ),
      }),
    visit: (id: string) => {
      if (snapshot.recent[0] !== id)
        update({
          recent: [id, ...snapshot.recent.filter((item) => item !== id)].slice(
            0,
            6,
          ),
        });
    },
  };
}
function setTechnology(programmingLanguage: Technology) {
  if (snapshot.programmingLanguage !== programmingLanguage)
    update({ programmingLanguage });
}
export function LanguageSync() {
  const { locale } = usePreferences();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
