"use client";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Search,
  Terminal,
  X,
} from "lucide-react";
import { publicPath } from "@/lib/base-path";
import {
  technologies,
  technologyRoute,
  type Technology,
} from "@/lib/technologies";
import { searchCopy } from "@/lib/search-i18n";
import { EXPLORE_SUGGESTIONS, suggestionLabel } from "@/lib/search-intents";
import {
  compactNormalized,
  normalize,
  normalizeSyntax,
} from "@/lib/search-normalize";
import { usePreferences } from "./preferences";
import { LanguageIcon } from "./programming-menu";
import { SearchHighlight } from "./search-highlight";
import type {
  HomeDemo,
  HomeEntry,
  HomeTopic,
  TechnologyHomeConfig,
} from "./technology-home-model";

const TECH_ORDER: Technology[] = [
  "python",
  "javascript",
  "cpp",
  "csharp",
  "html",
  "css",
];

export function HomeTechnologyHub({
  active,
  resumeTechnology,
  onDismissResume,
}: {
  active: Technology;
  resumeTechnology?: Technology;
  onDismissResume?: () => void;
}) {
  const { locale, setTechnology } = usePreferences();
  const ui = searchCopy(locale);
  const resumeTech = resumeTechnology ? technologies[resumeTechnology] : undefined;

  return (
    <section className="home-tech-hub-section" aria-label={ui.hubAriaLabel}>
      {resumeTech && (
        <div className="home-resume-banner" role="status">
          <div className="home-resume-banner-copy">
            <LanguageIcon language={resumeTech.id} />
            <span>{ui.resumeBanner(resumeTech.label)}</span>
          </div>
          <div className="home-resume-banner-actions">
            <Link
              className="small-button home-resume-banner-cta"
              href={technologyRoute(resumeTech.id)}
              onClick={() => setTechnology(resumeTech.id)}
            >
              {ui.resumeBannerAction(resumeTech.label)}
              <ArrowRight size={13} aria-hidden="true" />
            </Link>
            {onDismissResume && (
              <button
                type="button"
                className="icon-button home-resume-banner-dismiss"
                aria-label={ui.dismiss}
                onClick={onDismissResume}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="home-tech-hub-head">
        <span className="eyebrow">{ui.hubEyebrow}</span>
      </div>

      <nav className="home-tech-hub" aria-label={ui.hubAriaLabel}>
        {TECH_ORDER.map((techId) => {
          const tech = technologies[techId];
          const isCurrent = techId === active;
          return (
            <Link
              key={techId}
              href={technologyRoute(techId)}
              className="home-tech-pill"
              aria-current={isCurrent ? "page" : undefined}
              onClick={() => setTechnology(techId)}
            >
              <span className="home-tech-pill-icon">
                <LanguageIcon language={techId} />
              </span>
              <span className="home-tech-pill-copy">
                <strong>{tech.label}</strong>
                <small>{ui.techPurpose[techId]}</small>
              </span>
            </Link>
          );
        })}
      </nav>
    </section>
  );
}

export function HomeHero({
  hero,
  demo,
  next,
  completed,
  count,
  entryLabel,
  standard,
  explore,
  learn,
  playground,
}: {
  hero: TechnologyHomeConfig["hero"];
  demo: HomeDemo;
  next?: HomeEntry;
  completed: number;
  count: number;
  entryLabel: string;
  standard: string;
  explore: string;
  learn?: string;
  playground: string;
}) {
  const { t, locale } = usePreferences();
  const ui = searchCopy(locale);

  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="live-dot" aria-hidden="true" />
          {hero.eyebrow}
        </p>
        <h1>{hero.title}</h1>
        <p className="lead">{hero.intro}</p>
        <div className="actions">
          <Link className="button primary" href={next?.href ?? learn ?? explore}>
            <BookOpen size={17} aria-hidden="true" />
            {next ? (completed ? t.continue : ui.startFromZero) : t.browse}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link className="button secondary hero-search-cta" href={explore}>
            <Search size={15} aria-hidden="true" />
            {ui.searchMethodsCta}
          </Link>
        </div>
        <p className="hero-caption">
          {count} {entryLabel} <span>·</span>
          {` ${standard}`} <span>·</span> {ui.technologiesCount}{" "}
          <span>·</span> {ui.homeCaptionUiLanguages}
        </p>
        {hero.notice}
      </div>
      <HomePreview demo={demo} href={playground} />
    </section>
  );
}

export function HomePreview({ demo, href }: { demo: HomeDemo; href: string }) {
  const { t } = usePreferences();
  return (
    <div className="hero-code">
      <div className="code-tab">
        <span>
          <i aria-hidden="true" /> {demo.fileName}
        </span>
        <Terminal size={16} aria-hidden="true" />
      </div>
      <div className="code-body">
        {demo.lines.map((line, index) => (
          <Fragment key={index}>
            <span className="line-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <code>{line}</code>
          </Fragment>
        ))}
      </div>
      <div className="hero-output">
        <span>↳ {t.output}</span>
        <code>{demo.result}</code>
      </div>
      <Link className="code-cta" href={href}>
        {t.tryIt}
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </div>
  );
}

function quickFilterHomeEntries(entries: HomeEntry[], rawQuery: string): HomeEntry[] {
  const qNorm = normalize(rawQuery);
  const qSyntax = normalizeSyntax(rawQuery);
  const qCompact = compactNormalized(rawQuery);
  if (!qNorm && !qSyntax) return [];
  const tokens = qNorm.split(" ").filter(Boolean);

  return entries
    .map((entry) => {
      const prefix = Array.isArray(entry.prefix)
        ? entry.prefix.join("")
        : (entry.prefix ?? "");
      const fullTitle = `${prefix}${entry.title}${entry.suffix ?? ""}`;
      const titleNorm = normalize(fullTitle);
      const nameNorm = normalize(entry.title);
      const nameCompact = compactNormalized(entry.title);
      const summaryNorm = normalize(entry.summary);
      const categoryNorm = normalize(entry.category);
      const syntaxTitle = normalizeSyntax(fullTitle);

      let score = 0;
      if (syntaxTitle === qSyntax || nameNorm === qNorm || titleNorm === qNorm) {
        score = 1000;
      } else if (qCompact.length >= 2 && nameCompact === qCompact) {
        score = 950;
      } else if (
        qNorm.length >= 2 &&
        (nameNorm.startsWith(qNorm) || titleNorm.startsWith(qNorm))
      ) {
        score = 750;
      } else if (syntaxTitle.includes(qSyntax) && /[<>:@[\]#]/.test(qSyntax)) {
        score = 650;
      } else if (
        tokens.length > 0 &&
        tokens.every((t) => `${titleNorm} ${categoryNorm}`.includes(t))
      ) {
        score = 500;
      } else if (
        tokens.length > 0 &&
        tokens.every((t) => `${titleNorm} ${categoryNorm} ${summaryNorm}`.includes(t))
      ) {
        score = 250;
      }
      if (score > 0 && entry.contentSource === "legacy") score += 20;
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.entry);
}

export function HomeSearch({
  technology = "python",
  href,
  label,
  placeholder,
  entries = [],
}: {
  technology?: Technology;
  href: string;
  label: string;
  placeholder: string;
  entries?: HomeEntry[];
}) {
  const router = useRouter();
  const { locale } = usePreferences();
  const ui = searchCopy(locale);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const matches = useMemo(
    () => (query.trim() ? quickFilterHomeEntries(entries, query) : []),
    [entries, query],
  );
  const preview = matches.slice(0, 5);
  const showDropdown = open && query.trim().length > 0;

  useEffect(() => {
    const onOutside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, []);

  const suggestions = EXPLORE_SUGGESTIONS[technology].slice(0, 3);

  return (
    <div className="home-search-wrapper" ref={containerRef}>
      <form
        className="home-search"
        action={publicPath(href)}
        onSubmit={(e) => {
          if (activeIndex >= 0 && preview[activeIndex]) {
            e.preventDefault();
            setOpen(false);
            router.push(preview[activeIndex].href);
          }
        }}
      >
        <Search size={21} aria-hidden="true" />
        <input
          name="q"
          role="combobox"
          aria-autocomplete="list"
          value={query}
          autoComplete="off"
          aria-label={label}
          placeholder={placeholder}
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listId : undefined}
          aria-activedescendant={
            showDropdown && activeIndex >= 0 && preview[activeIndex]
              ? `${listId}-opt-${activeIndex}`
              : undefined
          }
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)
            ) {
              e.preventDefault();
              return;
            }
            if (!showDropdown || !preview.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((prev) => (prev + 1) % preview.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((prev) =>
                prev <= 0 ? preview.length - 1 : prev - 1,
              );
            } else if (e.key === "Escape") {
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
        />
        <button type="submit" aria-label={label}>
          <ArrowRight size={21} aria-hidden="true" />
        </button>
      </form>

      {showDropdown && (
        <div
          id={listId}
          className="home-search-dropdown"
          role="listbox"
          aria-label={ui.homeSearchResultsLabel}
        >
          {preview.length > 0 ? (
            <>
              {preview.map((entry, idx) => {
                const prefix = Array.isArray(entry.prefix)
                  ? entry.prefix.join("")
                  : (entry.prefix ?? "");
                const display = `${prefix}${entry.title}${entry.suffix ?? ""}`;
                const isLesson = entry.contentSource === "lesson";
                const refBadge =
                  technology === "python"
                    ? ui.methodBadge
                    : technology === "html"
                      ? ui.elementBadge
                      : technology === "css"
                        ? ui.propertyBadge
                        : ui.apiBadge;
                return (
                  <Link
                    key={entry.id}
                    id={`${listId}-opt-${idx}`}
                    href={entry.href}
                    role="option"
                    aria-selected={idx === activeIndex}
                    className={`home-search-option${idx === activeIndex ? " is-active" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    <div className="home-search-option-copy">
                      <div className="home-search-option-head">
                        <code>
                          <SearchHighlight text={display} query={query} />
                        </code>
                        <span
                          className={`topic-kind-badge ${isLesson ? "is-lesson" : "is-reference"}`}
                        >
                          {isLesson ? ui.lessonBadge : refBadge}
                        </span>
                      </div>
                      <p>
                        <SearchHighlight text={entry.summary} query={query} />
                      </p>
                    </div>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                );
              })}
              <Link
                href={`${href}?q=${encodeURIComponent(query)}`}
                className="home-search-see-all"
                onClick={() => setOpen(false)}
              >
                <span>{ui.homeSearchSeeAll(matches.length)}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <Link
              href={`${href}?q=${encodeURIComponent(query)}`}
              className="home-search-see-all"
              onClick={() => setOpen(false)}
            >
              <span>
                {label}: “{query}”
              </span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}

      <div className="home-search-quick-chips">
        <span>{ui.homeSearchHint}:</span>
        {suggestions.map((item) => {
          const text = suggestionLabel(item, locale);
          return (
            <Link
              key={item.id}
              href={`${href}?q=${encodeURIComponent(text)}`}
              className="home-search-chip"
            >
              {text}
              <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function HomeResume({
  completed,
  total,
  savedCount,
  next,
  explore,
}: {
  completed: number;
  total: number;
  savedCount: number;
  next?: HomeEntry;
  explore: string;
}) {
  const { t } = usePreferences();
  if (!completed && !savedCount) return null;
  return (
    <section className="home-resume" aria-label={t.journey}>
      <div className="resume-progress">
        <span className="eyebrow">{t.journey}</span>
        <strong>
          {completed}{" "}
          <span>
            / {total} {t.complete}
          </span>
        </strong>
        <progress value={completed} max={total} aria-label={t.journey} />
      </div>
      {next ? (
        <Link className="resume-next" href={next.href}>
          <span>{t.next}</span>
          <code>
            {next.prefix}
            {next.title}
            {next.suffix}
          </code>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      ) : (
        <p className="resume-finished">
          <Check size={20} aria-hidden="true" />
          {t.allDone}
        </p>
      )}
      {savedCount > 0 && (
        <Link className="resume-saved" href={`${explore}?saved=1`}>
          <Bookmark size={16} aria-hidden="true" />
          {t.saved}
          <span>{savedCount}</span>
        </Link>
      )}
    </section>
  );
}

export function HomeLearn({
  learning,
  topics,
  entries,
  guided,
  entryLabel,
  href,
}: {
  learning: TechnologyHomeConfig["learning"];
  topics: HomeTopic[];
  entries: HomeEntry[];
  guided: HomeEntry[];
  entryLabel: string;
  href: string;
}) {
  const { t, locale } = usePreferences();
  const ui = searchCopy(locale);
  const [track, setTrack] = useState<"all" | "foundations" | "reference">("all");

  const hasFoundations = topics.some((item) => item.kind === "foundations");
  const hasReference = topics.some((item) => item.kind === "reference");
  const filteredTopics = useMemo(
    () =>
      track === "all" ? topics : topics.filter((item) => item.kind === track),
    [topics, track],
  );

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">01 / {t.learn}</p>
          <h2>{learning.title}</h2>
          <p>{learning.description}</p>
        </div>
        <Link className="text-link" href={href}>
          {t.learnAll} ↗
        </Link>
      </div>
      {hasFoundations && hasReference && (
        <div
          className="home-category-tracks"
          role="tablist"
          aria-label={ui.categoryTrackLabel}
          onKeyDown={(e) => {
            const order = ["all", "foundations", "reference"] as const;
            const idx = order.indexOf(track);
            const next =
              e.key === "ArrowRight"
                ? (idx + 1) % order.length
                : e.key === "ArrowLeft"
                  ? (idx + order.length - 1) % order.length
                  : e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? order.length - 1
                      : -1;
            if (next < 0) return;
            e.preventDefault();
            setTrack(order[next]);
            const tabs = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
            tabs[next]?.focus();
          }}
        >
          {(
            [
              ["all", ui.categoryTrackAll],
              ["foundations", ui.categoryTrackFoundations],
              ["reference", ui.categoryTrackReference],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={track === id}
              tabIndex={track === id ? 0 : -1}
              className="explore-mode-tab"
              onClick={() => setTrack(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <HomeCategoryGrid
        key={`${href}:${track}`}
        topics={filteredTopics}
        entries={entries}
        guided={guided}
        entryLabel={entryLabel}
      />
    </section>
  );
}

const topicColors = ["orange", "blue", "green", "purple", "pink"];
export function HomeCategoryGrid({
  topics,
  entries,
  guided,
  entryLabel,
}: {
  topics: HomeTopic[];
  entries: HomeEntry[];
  guided: HomeEntry[];
  entryLabel: string;
}) {
  const { t, learned } = usePreferences();
  const completedIds = useMemo(() => new Set(learned), [learned]);
  const categories = useMemo(() => {
    const counts = new Map<string, number>(),
      paths = new Map<string, string[]>();
    for (const entry of entries)
      counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    for (const entry of guided) {
      const ids = paths.get(entry.category) ?? [];
      ids.push(entry.id);
      paths.set(entry.category, ids);
    }
    return { counts, paths };
  }, [entries, guided]);
  const [expanded, setExpanded] = useState(false);
  // Two cards also keep the server-rendered mobile view compact. After mount,
  // read the real CSS grid tracks rather than duplicating its breakpoints.
  const [rowSize, setRowSize] = useState(2);
  const grid = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    const update = () => {
      const columns = getComputedStyle(element)
        .gridTemplateColumns.trim()
        .split(/\s+/).length;
      const focusedIndex = [...element.children].findIndex((child) =>
        child.contains(document.activeElement),
      );
      if (!expanded && focusedIndex >= columns)
        control.current?.focus({ preventScroll: true });
      setRowSize(columns);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded]);
  function toggle() {
    if (!expanded) {
      setExpanded(true);
      return;
    }
    const previousTop = control.current?.getBoundingClientRect().top ?? 0;
    control.current?.focus({ preventScroll: true });
    setExpanded(false);
    requestAnimationFrame(() => {
      const button = control.current;
      if (!button) return;
      window.scrollBy({
        top: button.getBoundingClientRect().top - previousTop,
        behavior: "instant",
      });
      button.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }
  return (
    <>
      <div ref={grid} id={id} className="type-grid home-category-grid">
        {(expanded ? topics : topics.slice(0, rowSize)).map((topic, index) => {
          const categoryPath = categories.paths.get(topic.id) ?? [];
          return (
            <HomeTopicCard
              key={topic.id}
              topic={topic}
              color={topicColors[index % topicColors.length]}
              count={categories.counts.get(topic.id) ?? 0}
              completed={
                categoryPath.filter((itemId) => completedIds.has(itemId)).length
              }
              total={categoryPath.length}
              entryLabel={entryLabel}
              journey={t.journey}
            />
          );
        })}
      </div>
      {topics.length > rowSize && (
        <div className="home-category-actions">
          <button
            ref={control}
            type="button"
            className="text-link home-category-toggle"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={toggle}
          >
            {expanded ? t.showLess : t.showMore}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}

export function HomeTopicCard({
  topic,
  color,
  count,
  completed,
  total,
  entryLabel,
  journey,
}: {
  topic: HomeTopic;
  color: string;
  count: number;
  completed: number;
  total: number;
  entryLabel: string;
  journey: string;
}) {
  const { t, locale } = usePreferences();
  const ui = searchCopy(locale);
  return (
    <Link className={`type-card ${color}`} href={topic.href}>
      <div className="type-card-head">
        <span className="type-symbol">{topic.symbol}</span>
        {topic.kind && (
          <span
            className={`topic-kind-badge ${topic.kind === "foundations" ? "is-lesson" : "is-reference"}`}
          >
            {topic.kind === "foundations"
              ? ui.foundationsBadge
              : ui.referenceBadge}
          </span>
        )}
      </div>
      <h3>
        {topic.title}
        <ArrowRight size={17} aria-hidden="true" />
      </h3>
      <p>{topic.summary}</p>
      <span className="type-count">
        {count} {entryLabel}
      </span>
      {completed > 0 && (
        <div className="type-progress">
          <span>
            {completed === total && <Check size={12} aria-hidden="true" />}
            {completed} / {total} {t.complete}
          </span>
          <progress
            value={completed}
            max={total}
            aria-label={`${journey}: ${topic.title}`}
          />
        </div>
      )}
    </Link>
  );
}

export function HomeCompareBanner({
  comparison,
}: {
  comparison: TechnologyHomeConfig["comparison"];
}) {
  const { t } = usePreferences();
  return (
    <section className="compare-banner">
      <span className="eyebrow">02 / {t.compare}</span>
      <div>
        <h2>{comparison.title}</h2>
        <p>{comparison.rule}</p>
      </div>
      <Link className="button secondary" href={comparison.href}>
        {t.compareCta}
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function HomeRecentList({ entries }: { entries: HomeEntry[] }) {
  const { t } = usePreferences();
  if (!entries.length) return null;
  return (
    <section className="section recent-section">
      <div className="section-heading">
        <h2>{t.recent}</h2>
      </div>
      <div className="method-grid">
        {entries.map((entry) => (
          <HomeRecentCard key={entry.id} entry={entry} />
        ))}
      </div>
    </section>
  );
}

export function HomeRecentCard({ entry }: { entry: HomeEntry }) {
  const { t, learned, saved } = usePreferences();
  return (
    <Link href={entry.href} className="method-card">
      <div className="method-card-top">
        <code>
          {entry.prefix && <span>{entry.prefix}</span>}
          {entry.title}
          {entry.suffix}
        </code>
        <span className="card-icons">
          {learned.includes(entry.id) && (
            <Check size={14} aria-label={t.learned} />
          )}{" "}
          {saved.includes(entry.id) && (
            <Bookmark size={14} aria-label={t.saved} />
          )}
          <ArrowUpRight size={16} />
        </span>
      </div>
      <p>{entry.summary}</p>
      <div className="method-card-bottom">
        <span className={`behavior-dot ${entry.mutates ? "mutable" : ""}`} />
        {entry.meta}
      </div>
    </Link>
  );
}
