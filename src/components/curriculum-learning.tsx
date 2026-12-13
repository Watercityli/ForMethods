"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { memo, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Sparkles } from "lucide-react";
import type {
  CurriculumChapter,
  CurriculumLearn,
  CurriculumLearnTopic,
  CurriculumStage,
} from "@/curriculum/types";
import type { Locale } from "@/lib/i18n";
import { technologies } from "@/lib/technologies";
import { curriculumTopicName } from "@/lib/curriculum-presentation";
import { curriculumProgress } from "@/curriculum/progress";
import { curriculumCopy, type CurriculumCopy } from "@/curriculum/i18n";
import { usePreferences } from "./preferences";
import { typeInfo } from "./home";

const CurriculumStyles = dynamic(() =>
  import("./curriculum-styles").then((module) => module.CurriculumStyles),
);

const pythonColors: Record<string, string> = {
  list: "orange",
  dict: "blue",
  str: "green",
  set: "purple",
  tuple: "pink",
  foundations: "orange",
};

const stageOrder: CurriculumStage[] = ["foundations", "core", "mastery"];

const LearningChapter = memo(function LearningChapter({
  chapter,
  number,
  topics,
  completedIds,
  practicedIds,
  nextId,
  first,
  locale,
  copy,
  onComplete,
  markLearned,
  nextLabel,
  title,
  description,
}: {
  chapter: CurriculumChapter;
  number: number;
  topics: CurriculumLearnTopic[];
  completedIds: Set<string>;
  practicedIds: Set<string>;
  nextId?: string;
  first: boolean;
  locale: Locale;
  copy: CurriculumCopy;
  onComplete: (id: string) => void;
  markLearned: string;
  nextLabel: string;
  title: string;
  description: string;
}) {
  const language = locale === "tr" ? "tr" : "en";
  const completed = topics.filter((topic) => completedIds.has(topic.id)).length;
  const color =
    topics[0]?.technology === "python"
      ? (pythonColors[topics[0].category] ?? "")
      : "";
  return (
    <details
      className={`learning-section ${color}`}
      data-chapter={chapter.id}
      open={nextId ? topics.some((topic) => topic.id === nextId) : first}
    >
      <summary>
        <span className="chapter-number">
          {String(number).padStart(2, "0")}
        </span>
        <span>
          <strong>{title}</strong>
          <span>{description}</span>
        </span>
        <span className="chapter-meta">
          <code>
            {completed}/{topics.length}
          </code>
          <progress
            className="chapter-progress"
            value={completed}
            max={topics.length || 1}
            aria-label={copy.chapterProgress(completed, topics.length)}
          />
        </span>
      </summary>
      <div className="learning-steps">
        {topics.map((topic, index) => {
          const isComplete = completedIds.has(topic.id);
          const isPracticed = practicedIds.has(topic.id);
          const isLesson = topic.contentSource === "lesson";
          const displayTitle = isLesson
            ? topic.title[language]
            : topic.technology === "python"
              ? `${topic.name}${topic.displaySuffix ?? ""}`
              : curriculumTopicName(topic, locale);
          return (
            <div
              className="learning-step"
              key={topic.id}
              data-topic-id={topic.id}
              data-complete={isComplete}
              data-current={nextId === topic.id}
            >
              <button
                type="button"
                className="completion"
                aria-pressed={isComplete}
                aria-label={`${markLearned}: ${topic.technology === "python" && !isLesson ? topic.name : curriculumTopicName(topic, locale)}`}
                onClick={() => onComplete(topic.id)}
              >
                {isComplete ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </button>
              <Link href={topic.href}>
                <div className="learning-step-title-row">
                  {isLesson ? (
                    <span className="step-title">{displayTitle}</span>
                  ) : (
                    <code>{displayTitle}</code>
                  )}
                  {nextId === topic.id && (
                    <span className="current-step-label">{nextLabel}</span>
                  )}
                  {topic.difficulty && (
                    <span className="curriculum-chip" data-tone={topic.difficulty}>
                      {copy.difficultyLabels[topic.difficulty]}
                    </span>
                  )}
                  {topic.estimatedMinutes && (
                    <span className="curriculum-chip">
                      {topic.estimatedMinutes} {copy.minutesShort}
                    </span>
                  )}
                  {isPracticed && (
                    <span className="curriculum-chip" data-tone="practiced">
                      <CheckCircle2 size={11} aria-hidden="true" />
                      {copy.practicedBadge}
                    </span>
                  )}
                </div>
                <p>
                  {locale === "en" || locale === "tr"
                    ? (topic.learningSummary?.[locale] ?? topic.summary[locale])
                    : (topic.localized?.[locale]?.summary ?? topic.summary.en)}
                </p>
              </Link>
              <ArrowUpRight size={15} aria-hidden="true" />
            </div>
          );
        })}
      </div>
    </details>
  );
});

/** Zero-to-hero curriculum timeline fed only this route's lightweight projection. */
export function CurriculumLearning({
  curriculum,
}: {
  curriculum: CurriculumLearn;
}) {
  const { t, locale, learned, practiced, ready, toggle, resetProgress, storageError } =
    usePreferences();
  const [reset, setReset] = useState(false);
  const technology = curriculum.technology;
  const label = technologies[technology].label;
  const tr = locale === "tr";
  const copy = curriculumCopy(locale);

  const hasLessons = useMemo(
    () => curriculum.topics.some((topic) => topic.contentSource === "lesson"),
    [curriculum],
  );
  const hasLegacy = useMemo(
    () => curriculum.topics.some((topic) => topic.contentSource === "legacy"),
    [curriculum],
  );
  const hasMixedTracks = hasLessons && hasLegacy;
  const [track, setTrack] = useState<"core" | "all">("core");
  const activeTrack = hasMixedTracks ? track : "all";

  const visibleTopics = useMemo(
    () =>
      activeTrack === "core"
        ? curriculum.topics.filter((topic) => topic.contentSource === "lesson")
        : curriculum.topics,
    [curriculum, activeTrack],
  );

  const practicedIds = useMemo(() => new Set(practiced), [practiced]);

  const { completedIds, completed, total, percent } = useMemo(
    () =>
      curriculumProgress(
        visibleTopics.map((topic) => topic.id),
        learned,
      ),
    [visibleTopics, learned],
  );

  const chapters = useMemo(() => {
    const topicsById = new Map(
      visibleTopics.map((topic) => [topic.id, topic]),
    );
    return curriculum.chapters
      .map((chapter) => ({
        chapter,
        topics: chapter.topicIds
          .map((id) => topicsById.get(id))
          .filter((topic): topic is CurriculumLearnTopic => Boolean(topic)),
      }))
      .filter((entry) => entry.topics.length > 0);
  }, [curriculum, visibleTopics]);

  const stageGroups = useMemo(() => {
    const buckets: Record<CurriculumStage, typeof chapters> = {
      foundations: [],
      core: [],
      mastery: [],
    };
    const count = chapters.length || 1;
    chapters.forEach((entry, index) => {
      const ratio = index / count;
      const stage: CurriculumStage =
        ratio < 0.34 ? "foundations" : ratio < 0.72 ? "core" : "mastery";
      buckets[stage].push(entry);
    });
    return stageOrder
      .map((stage) => ({ stage, items: buckets[stage] }))
      .filter((group) => group.items.length > 0);
  }, [chapters]);

  const next = visibleTopics.find((topic) => !completedIds.has(topic.id));
  const firstTopic = visibleTopics[0];
  const progressText = copy.overallProgress(completed, total, percent);

  let chapterCounter = 0;

  return (
    <div
      className={`curriculum-learn ${technology === "python" ? "" : `${technology}-aligned-learn`}`}
      data-technology={technology}
      style={
        {
          "--tint": "var(--accent-soft)",
          "--type-color": "var(--accent)",
        } as CSSProperties
      }
    >
      <CurriculumStyles />
      <header className="page-heading">
        <p className="eyebrow">
          {technology === "python"
            ? t.journey
            : `${label} / ${curriculum.standard}`}
        </p>
        <h1>
          {technology === "python"
            ? t.learnTitle
            : {
                en: `Build a ${label} foundation.`,
                tr: `${label} temelinizi kurun.`,
                de: `Lege dein ${label}-Fundament.`,
                fr: `Construisez vos bases en ${label}.`,
                es: `Construye tus bases en ${label}.`,
              }[locale]}
        </h1>
        <p>
          {technology === "python"
            ? t.learnIntro
            : {
                en: "Read a topic, try its example, then mark what you understand. Continue with the next unfinished lesson.",
                tr: "Bir konuyu okuyun, örneğini deneyin ve anladıklarınızı işaretleyin. Sıradaki tamamlanmamış derse devam edin.",
                de: "Lies ein Thema, probiere das Beispiel aus und markiere, was du verstanden hast. Mache mit der nächsten offenen Lektion weiter.",
                fr: "Lisez un sujet, essayez son exemple, puis marquez ce que vous avez compris. Continuez avec la prochaine leçon.",
                es: "Lee un tema, prueba su ejemplo y marca lo que entiendas. Continúa con la siguiente lección pendiente.",
              }[locale]}
        </p>
      </header>

      {hasMixedTracks && (
        <div className="curriculum-track-bar" role="region" aria-label={copy.trackLabel}>
          <div className="curriculum-track-pills" role="group" aria-label={copy.trackLabel}>
            <button
              type="button"
              className="curriculum-track-pill"
              data-track="core"
              aria-pressed={activeTrack === "core"}
              onClick={() => setTrack("core")}
            >
              {copy.coreTrack}
            </button>
            <button
              type="button"
              className="curriculum-track-pill"
              data-track="all"
              aria-pressed={activeTrack === "all"}
              onClick={() => setTrack("all")}
            >
              {copy.fullTrack}
            </button>
          </div>
          <p className="curriculum-track-hint">
            {activeTrack === "core" ? copy.coreTrackHint : copy.fullTrackHint}
          </p>
        </div>
      )}

      <section className="curriculum-hero-card progress-panel" aria-busy={!ready}>
        <div className="curriculum-hero-copy">
          <span className="curriculum-hero-badge">
            <Sparkles size={13} aria-hidden="true" />
            {!next
              ? copy.completedBadge
              : completed === 0
                ? copy.welcomeBadge
                : copy.resumeBadge}
          </span>
          <h2>
            {!next
              ? copy.completedTitle
              : completed === 0
                ? copy.welcomeTitle
                : copy.resumeTitle}
          </h2>
          <p>
            {!next
              ? copy.completedBody
              : copy.welcomeBody}
          </p>
          <div className="curriculum-hero-progress">
            <span className="curriculum-hero-progress-label" aria-live="polite">
              {ready ? progressText : `— / ${total}`}
            </span>
            <progress
              value={ready ? completed : undefined}
              max={total || 1}
              aria-label={t.journey}
              aria-valuetext={ready ? progressText : undefined}
            />
          </div>
        </div>
        <div className="curriculum-hero-actions">
          {next ? (
            <>
              <Link
                className="button primary"
                href={next.href}
                style={{ visibility: ready ? "visible" : "hidden" }}
              >
                {completed === 0 ? copy.startLessonOne : copy.resumeCta}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <span className="curriculum-hero-next-title">
                {next.contentSource === "lesson"
                  ? next.title[tr ? "tr" : "en"]
                  : curriculumTopicName(next, locale)}
              </span>
            </>
          ) : firstTopic ? (
            <Link className="button secondary" href={firstTopic.href}>
              {copy.reviewLesson}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </section>

      {storageError && <p role="status">{t.storageError}</p>}

      <div className="learning-sections">
        {stageGroups.map(({ stage, items }) => {
          const stageTopics = items.flatMap((item) => item.topics);
          const stageDone = stageTopics.filter((topic) => completedIds.has(topic.id)).length;
          return (
            <section className="curriculum-stage-group" key={stage} data-stage={stage}>
              <div className="curriculum-stage-header">
                <h2>{copy.stageLabels[stage]}</h2>
                <span className="curriculum-stage-stat">
                  {copy.chapterProgress(stageDone, stageTopics.length)}
                </span>
                <p>{copy.stageDescriptions[stage]}</p>
              </div>
              {items.map(({ chapter, topics }) => {
                const number = ++chapterCounter;
                const legacy =
                  technology === "python" &&
                  topics.every(
                    (topic) =>
                      topic.contentSource === "legacy" &&
                      topic.category === topics[0]?.category,
                  )
                    ? typeInfo.find((info) => info.id === topics[0]?.category)
                    : undefined;
                return (
                  <LearningChapter
                    key={chapter.id}
                    chapter={chapter}
                    number={number}
                    topics={topics}
                    completedIds={completedIds}
                    practicedIds={practicedIds}
                    nextId={next?.id}
                    first={number === 1}
                    locale={locale}
                    copy={copy}
                    onComplete={(id) => toggle("learned", id)}
                    markLearned={t.markLearned}
                    nextLabel={t.next}
                    title={legacy ? t[legacy.title] : chapter.title[tr ? "tr" : "en"]}
                    description={
                      legacy ? t[legacy.desc] : chapter.description[tr ? "tr" : "en"]
                    }
                  />
                );
              })}
            </section>
          );
        })}
      </div>

      <div className="result-bar">
        <p>{t.local}</p>
        <button type="button" onClick={() => setReset(true)}>
          {copy.resetProgress}
        </button>
      </div>
      {reset && (
        <div
          className="curriculum-reset-confirm"
          role="group"
          aria-label={copy.resetProgress}
        >
          <p>{copy.resetConfirm}</p>
          <div className="curriculum-reset-actions">
            <button
              type="button"
              className="small-button"
              onClick={() => {
                resetProgress(technology);
                setReset(false);
              }}
            >
              {copy.resetConfirmAction}
            </button>
            <button
              type="button"
              className="small-button"
              onClick={() => setReset(false)}
            >
              {copy.resetCancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
