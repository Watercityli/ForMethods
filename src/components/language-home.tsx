"use client";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { CurriculumHome } from "@/curriculum/types";
import { homeConfigurations } from "./home-adapters";
import { usePreferences } from "./preferences";
import { TechnologyHome } from "./technology-home";

/**
 * Keeps every home route cleanly anchored to its SSR curriculum (zero client-side
 * "Loading topics…" hijack on `/`). When a returning user visits `/` after working
 * in another technology, a subtle dismissible Resume bar offers one-click return.
 */
export function LanguageHome({ curriculum }: { curriculum: CurriculumHome }) {
  const pathname = usePathname();
  const { t, locale, programmingLanguage, ready } = usePreferences();
  const [dismissed, setDismissed] = useState(false);

  const config = useMemo(
    () => homeConfigurations[curriculum.technology](t, locale, curriculum),
    [curriculum, t, locale],
  );

  const resumeTechnology =
    !dismissed &&
    ready &&
    pathname === "/" &&
    curriculum.technology === "python" &&
    programmingLanguage !== "python"
      ? programmingLanguage
      : undefined;

  return (
    <TechnologyHome
      config={config}
      resumeTechnology={resumeTechnology}
      onDismissResume={() => setDismissed(true)}
    />
  );
}
