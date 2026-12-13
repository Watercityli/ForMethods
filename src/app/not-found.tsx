"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/components/preferences";
import { useTechnology } from "@/components/programming-context";
import { technologyRoute } from "@/lib/technologies";

export default function NotFound() {
  const { t } = usePreferences();
  const pathname = usePathname() || "/";
  const language = useTechnology();

  const segments = pathname.split("/").filter(Boolean);
  const isLessonPath =
    pathname.startsWith("/lessons/") ||
    (language.prefix !== "" && pathname.startsWith(`${language.prefix}/lessons/`));
  const isPythonMethodPath = pathname.startsWith("/methods/");
  const isTechCatalogPath =
    language.prefix !== "" &&
    pathname.startsWith(`${language.prefix}/`) &&
    segments.length >= 2 &&
    !isLessonPath;

  const heading = isLessonPath
    ? t.notFoundLesson
    : isPythonMethodPath
      ? t.notFound
      : isTechCatalogPath
        ? language.group === "web"
          ? t.notFoundEntry
          : t.notFoundApi
        : t.notFoundPage;

  return (
    <div className="empty-state">
      <p className="eyebrow">404</p>
      <h1>{heading}</h1>
      <p>{t.notFoundHint}</p>
      <div className="actions">
        <Link
          className="button primary"
          href={technologyRoute(language.id, "explore")}
        >
          {t.back} →
        </Link>
        <Link className="button secondary" href={technologyRoute(language.id)}>
          {t.home}
        </Link>
      </div>
    </div>
  );
}
