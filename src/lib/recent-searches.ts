import type { Technology } from "./technologies";

const STORAGE_KEY = "formethods:recent-searches:v1";
const MAX_ITEMS = 6;
const MAX_QUERY_LENGTH = 200;
const ALLOWED_SCOPES: readonly (Technology | "all")[] = [
  "all",
  "python",
  "cpp",
  "javascript",
  "csharp",
  "html",
  "css",
];

type StoredHistory = Partial<Record<Technology | "all", string[]>>;

function sanitizeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is string =>
        typeof item === "string" &&
        item.trim().length > 0 &&
        item.length <= MAX_QUERY_LENGTH,
    )
    .slice(0, MAX_ITEMS);
}

function readStore(): StoredHistory {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: StoredHistory = Object.create(null);
    for (const scope of ALLOWED_SCOPES) {
      if (Object.hasOwn(parsed, scope)) {
        clean[scope] = sanitizeList(
          (parsed as Record<string, unknown>)[scope],
        );
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function writeStore(next: StoredHistory) {
  if (typeof window === "undefined") return;
  try {
    const serializable: StoredHistory = {};
    for (const scope of ALLOWED_SCOPES) {
      if (Object.hasOwn(next, scope) && Array.isArray(next[scope])) {
        serializable[scope] = sanitizeList(next[scope]);
      }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore quota or storage restriction errors silently.
  }
}

export function getRecentSearches(scope: Technology | "all"): string[] {
  const store = readStore();
  return sanitizeList(store[scope]);
}

export function addRecentSearch(query: string, scope: Technology | "all"): string[] {
  const cleaned = query.trim().slice(0, MAX_QUERY_LENGTH);
  if (cleaned.length < 2) return getRecentSearches(scope);
  const store = readStore();
  const prev = getRecentSearches(scope);
  const lower = cleaned.toLocaleLowerCase("tr");
  const next = [cleaned, ...prev.filter((item) => item.toLocaleLowerCase("tr") !== lower)].slice(
    0,
    MAX_ITEMS,
  );
  store[scope] = next;
  writeStore(store);
  return next;
}

export function removeRecentSearch(query: string, scope: Technology | "all"): string[] {
  const store = readStore();
  const next = getRecentSearches(scope).filter((item) => item !== query);
  store[scope] = next;
  writeStore(store);
  return next;
}

export function clearRecentSearches(scope: Technology | "all"): string[] {
  const store = readStore();
  store[scope] = [];
  writeStore(store);
  return [];
}
