"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore, useRef, useEffect } from "react";
import { usePreferences } from "./preferences";
const subscribe = () => () => {};

export function ThemeToggle() {
  const { t } = usePreferences();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const isDark = mounted && resolvedTheme === "dark";
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      document.documentElement.classList.remove("theme-changing");
    },
    [],
  );

  return (
    <span className="theme-control tooltip-anchor">
      <button
        type="button"
        aria-label={t.theme}
        className="theme-toggle"
        aria-pressed={isDark}
        data-theme={isDark ? "dark" : "light"}
        onClick={() => {
          if (timer.current) clearTimeout(timer.current);
          document.documentElement.classList.add("theme-changing");
          setTheme(isDark ? "light" : "dark");
          timer.current = setTimeout(
            () => document.documentElement.classList.remove("theme-changing"),
            240,
          );
        }}
      >
        <span className="theme-thumb" aria-hidden="true" />
        <Sun size={15} aria-hidden="true" />
        <Moon size={15} aria-hidden="true" />
      </button>
      <span className="control-tooltip" aria-hidden="true">
        {isDark ? t.lightMode : t.darkMode}
      </span>
    </span>
  );
}
