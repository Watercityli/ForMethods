"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { usePreferences } from "./preferences";
import {
  technologyFromPath,
  technologies,
  type Technology,
} from "@/lib/technologies";
import { warmupRuntime } from "@/lib/runtime/runner";
import type { RuntimeLanguage } from "@/lib/runtime/protocol";

function toRuntimeLanguage(language: Technology | undefined): RuntimeLanguage | null {
  if (
    language === "python" ||
    language === "cpp" ||
    language === "javascript" ||
    language === "csharp"
  ) {
    return language;
  }
  return null;
}

export function useTechnology() {
  const pathname = usePathname();
  const { programmingLanguage } = usePreferences();
  return technologies[
    technologyFromPath(pathname) ?? programmingLanguage
  ];
}
export function TechnologySync() {
  const pathname = usePathname();
  const { setTechnology } = usePreferences();
  useEffect(() => {
    const language = technologyFromPath(pathname);
    if (language) {
      setTechnology(language);
      const runtimeLanguage = toRuntimeLanguage(language);
      if (runtimeLanguage) {
        warmupRuntime(runtimeLanguage);
      }
    }
  }, [pathname, setTechnology]);
  return null;
}
