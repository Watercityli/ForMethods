"use client";

import Link from "next/link";
import { ArrowUpRight, Bookmark, Check } from "lucide-react";
import type { CurriculumCategory, CurriculumTopic } from "@/curriculum/types";
import { searchCopy } from "@/lib/search-i18n";
import { usePreferences } from "./preferences";
import { SearchHighlight } from "./search-highlight";
import { CopyButton } from "./copy-button";

export type TopicCardData = Pick<
  CurriculumTopic,
  | "id"
  | "technology"
  | "category"
  | "contentSource"
  | "name"
  | "title"
  | "summary"
  | "localized"
  | "displayPrefix"
  | "displaySuffix"
  | "mutates"
  | "header"
  | "since"
  | "meta"
  | "href"
> & {
  signature?: string;
  fuzzy?: boolean;
};

function buildCopySnippet(topic: TopicCardData, fundamental: boolean): string | undefined {
  if (topic.signature) {
    return topic.signature.split("\n")[0]?.trim();
  }
  if (fundamental) return undefined;
  const prefix = Array.isArray(topic.displayPrefix)
    ? topic.displayPrefix.join("")
    : (topic.displayPrefix ?? "");
  const call = `${prefix}${topic.name}${topic.displaySuffix ?? ""}`;
  return call.trim() || undefined;
}

/** Discovery cards need summary metadata, never the full lesson or its examples. */
export function CurriculumTopicCard({
  topic,
  category,
  reason,
  query,
}: {
  topic: TopicCardData;
  category?: Pick<CurriculumCategory, "title">;
  reason?: string;
  query?: string;
}) {
  const { t, locale, learned, saved, toggle } = usePreferences();
  const ui = searchCopy(locale);
  const lang = locale === "tr" ? "tr" : "en";
  const translation =
    locale !== "en" && locale !== "tr" ? topic.localized?.[locale] : undefined;
  const summary = translation?.summary ?? topic.summary[lang];
  const python = topic.technology === "python";
  const web = topic.technology === "html" || topic.technology === "css";
  const fundamental = topic.contentSource === "lesson";
  const title = translation?.title ?? topic.title[lang];
  const label = fundamental ? title : topic.name;
  const hasMutates = typeof topic.mutates === "boolean" && !fundamental;
  const footer =
    python && !fundamental
      ? topic.mutates
        ? t.mutates
        : t.noMutation
      : (topic.header ??
        topic.since ??
        category?.title[lang] ??
        topic.meta?.[lang] ??
        topic.category);

  const badgeLabel = fundamental
    ? ui.lessonBadge
    : topic.technology === "python"
      ? ui.methodBadge
      : topic.technology === "html"
        ? ui.elementBadge
        : topic.technology === "css"
          ? ui.propertyBadge
          : ui.apiBadge;

  const snippet = buildCopySnippet(topic, fundamental);
  const isSaved = saved.includes(topic.id);
  const isLearned = learned.includes(topic.id);
  const prefixText = Array.isArray(topic.displayPrefix)
    ? topic.displayPrefix.join("")
    : topic.displayPrefix;

  const link = (
    <Link href={topic.href} className={`method-card${web ? " web-card" : ""}`}>
      <div className="method-card-top">
        <code>
          {prefixText && <span>{prefixText}</span>}
          {python || web || fundamental ? (
            <SearchHighlight text={label} query={query} />
          ) : (
            <span className={`${topic.technology}-api-name`}>
              <SearchHighlight text={label} query={query} />
              {topic.displaySuffix}
            </span>
          )}
          {(python || web || fundamental) && topic.displaySuffix}
        </code>
        <span className="card-icons">
          <span
            className={`topic-kind-badge ${fundamental ? "is-lesson" : "is-reference"}`}
          >
            {badgeLabel}
          </span>
          {isLearned && <Check size={14} aria-label={t.learned} />}
          <span
            className={`${web ? "web-explore" : `${topic.technology}-entry`}-save-slot topic-save-slot`}
            aria-hidden="true"
          />
          <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </div>
      <p>
        <SearchHighlight text={summary} query={query} />
      </p>
      {reason && reason !== summary && (
        <small className="match-reason">
          {t.matched}: <SearchHighlight text={reason} query={query} />
        </small>
      )}
      <div className="method-card-bottom">
        {python || web || fundamental ? (
          <>
            <span
              className={`behavior-dot ${hasMutates && topic.mutates ? "mutable" : ""}`}
              aria-hidden="true"
            />
            <span>{footer}</span>
          </>
        ) : (
          <>
            {hasMutates && (
              <span
                className={`behavior-dot ${topic.mutates ? "mutable" : ""}`}
                title={topic.mutates ? t.mutates : t.noMutation}
                aria-hidden="true"
              />
            )}
            <code>{footer}</code>
          </>
        )}
        {topic.fuzzy && <span className="topic-fuzzy-pill">{ui.fuzzyMatch}</span>}
      </div>
    </Link>
  );

  const save = (
    <button
      type="button"
      className={`icon-button ${web ? "web-explore" : `${topic.technology}-entry`}-save topic-card-save`}
      aria-label={`${ui.saveTopic} ${title}`}
      aria-pressed={isSaved}
      onClick={() => toggle("saved", topic.id)}
    >
      <Bookmark
        size={web ? 14 : 15}
        aria-hidden="true"
        fill={isSaved ? "currentColor" : "none"}
      />
    </button>
  );

  const quickCopy = snippet ? (
    <div className="topic-card-copy">
      <CopyButton
        value={snippet}
        compact
        label={t.copy}
        ariaLabel={`${ui.copySnippet}: ${snippet}`}
      />
    </div>
  ) : null;

  if (web) {
    return (
      <div className="web-explore-item topic-card-shell">
        {link}
        {save}
        {quickCopy}
      </div>
    );
  }
  return (
    <article
      className={`${python ? "" : "cpp-card "}${topic.technology}-entry-item topic-card-shell`}
    >
      {link}
      {save}
      {quickCopy}
    </article>
  );
}
