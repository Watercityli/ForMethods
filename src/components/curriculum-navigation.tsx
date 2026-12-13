"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CurriculumChapter, CurriculumTopic, CurriculumTopicLink } from "@/curriculum/types";
import { curriculumCopy } from "@/curriculum/i18n";
import { technologyRoute } from "@/lib/technologies";
import { usePreferences } from "./preferences";
import { curriculumTopicName } from "@/lib/curriculum-presentation";
import { curriculumProgress } from "@/curriculum/progress";

export interface CurriculumNavigationContext {
  topic: CurriculumTopicLink & Pick<CurriculumTopic, "playgroundHref" | "runtime" | "executable">;
  chapter: Pick<CurriculumChapter, "id" | "title">;
  position: number;
  total: number;
  topicIds: string[];
  previous?: CurriculumTopicLink;
  next?: CurriculumTopicLink;
}

export function CurriculumPathContext({
  context,
}: {
  context: CurriculumNavigationContext;
}) {
  const { t, locale, learned, ready } = usePreferences();
  const copy = curriculumCopy(locale);
  const { completed, total, percent } = curriculumProgress(context.topicIds, learned);
  const label = copy.overallProgress(completed, total, percent);
  return (
    <div className="method-path-context">
      <Link href={technologyRoute(context.topic.technology, "learn")}>
        {t.journey}
        <ArrowRight size={13} aria-hidden="true" />
      </Link>
      <span className="curriculum-completion-label" aria-live="polite" aria-busy={!ready}>
        {ready
          ? label
          : {
              en: "Loading progress…",
              tr: "İlerleme yükleniyor…",
              de: "Fortschritt wird geladen…",
              fr: "Chargement de la progression…",
              es: "Cargando progreso…",
            }[locale]}
      </span>
      <progress className="curriculum-completion-track" value={ready ? completed : undefined}
        max={total || 1} aria-label={t.journey} aria-valuetext={ready ? label : undefined} />
    </div>
  );
}

export function CurriculumLessonNavigation({
  context,
}: {
  context: CurriculumNavigationContext;
}) {
  const { t, locale } = usePreferences();
  const learnHref = technologyRoute(context.topic.technology, "learn");
  const prevIsLegacy = context.previous?.contentSource === "legacy";
  const nextIsLegacy = context.next?.contentSource === "legacy";
  const prevLabel = context.previous ? curriculumTopicName(context.previous, locale) : t.learnAll;
  const nextLabel = context.next ? curriculumTopicName(context.next, locale) : t.learnAll;
  return (
    <nav className="lesson-navigation" aria-label={t.lessonNavigation}>
      <Link href={context.previous?.href ?? learnHref}>
        <ArrowLeft size={18} aria-hidden="true" />
        <span>
          <small>{context.previous ? t.previous : t.journey}</small>
          {prevIsLegacy ? <code>{prevLabel}</code> : <span className="nav-topic-title">{prevLabel}</span>}
        </span>
      </Link>
      <Link href={context.next?.href ?? learnHref}>
        <span>
          <small>{context.next ? t.next : t.journey}</small>
          {nextIsLegacy ? <code>{nextLabel}</code> : <span className="nav-topic-title">{nextLabel}</span>}
        </span>
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </nav>
  );
}
