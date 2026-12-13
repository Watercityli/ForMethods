"use client";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  loadAllReferenceSearch,
  loadReferenceSearch,
  loadReferenceSuggestions,
  type ReferenceSearchHit,
} from "@/lib/reference-search";
import {
  addRecentSearch,
  getRecentSearches,
} from "@/lib/recent-searches";
import { searchCopy } from "@/lib/search-i18n";
import { technologies, technologyRoute, type Technology } from "@/lib/technologies";
import { useTechnology } from "./programming-context";
import { usePreferences } from "./preferences";
import {
  Search,
  SearchX,
  ArrowUpRight,
  Clock,
  Globe,
  Sparkles,
  X,
} from "lucide-react";
import { SearchHighlight } from "./search-highlight";
import { CopyButton } from "./copy-button";
import { LanguageIcon } from "./programming-menu";
import "@/styles/search-home.css";

type SearchScope = "current" | "all";

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, locale, setTechnology } = usePreferences();
  const ui = searchCopy(locale);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<SearchScope>("current");
  const input = useRef<HTMLInputElement>(null);
  const language = useTechnology();

  const searchKey = `${scope}:${language.id}:${locale}:${query}`;
  const [searchState, setSearchState] = useState<{
    key: string;
    results: ReferenceSearchHit[];
    suggestions: { term: string; label: string; href: string }[];
  }>({ key: "", results: [], suggestions: [] });

  const isLoading = open && searchState.key !== searchKey;
  // Keep previous results visible while the next async search resolves to eliminate keystroke flicker
  const results = searchState.results;
  const suggestions = searchState.key === searchKey ? searchState.suggestions : [];

  const [recentVersion, setRecentVersion] = useState(0);
  const recentQueries = useMemo(() => {
    if (!open) return [];
    void recentVersion;
    return getRecentSearches(scope === "all" ? "all" : language.id);
  }, [open, scope, language.id, recentVersion]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const loader =
      scope === "all"
        ? loadAllReferenceSearch(query, locale)
        : loadReferenceSearch(language.id, query, locale);

    loader.then(async (hits) => {
      if (!active) return;
      let nextSuggestions: { term: string; label: string; href: string }[] = [];
      if (hits.length === 0 && query.trim().length >= 3) {
        nextSuggestions = await loadReferenceSuggestions(
          language.id,
          query,
          locale,
        );
      }
      if (active) {
        setSearchState({
          key: searchKey,
          results: hits,
          suggestions: nextSuggestions,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [language.id, query, locale, open, scope, searchKey]);

  const isTopicLanguage =
    language.id === "javascript" || language.id === "cpp";
  const searchLabel =
    scope === "all"
      ? ui.palettePlaceholderAll
      : language.group === "web"
        ? {
            en: `Search ${language.label}`,
            tr: `${language.label} ara`,
            de: `${language.label} durchsuchen`,
            fr: `Rechercher ${language.label}`,
            es: `Buscar en ${language.label}`,
          }[locale]
        : language.id !== "python"
          ? isTopicLanguage
            ? {
                en: `Search ${language.label} topics`,
                tr: `${language.label} konusu ara`,
                de: `${language.label}-Themen suchen`,
                fr: `Rechercher des sujets ${language.label}`,
                es: `Buscar temas de ${language.label}`,
              }[locale]
            : {
                en: `Search ${language.label} APIs`,
                tr: `${language.label} API ara`,
                de: `${language.label}-APIs suchen`,
                fr: `Rechercher des API ${language.label}`,
                es: `Buscar APIs de ${language.label}`,
              }[locale]
          : t.searchLabel;

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
        if (open) {
          setQuery("");
          setScope("current");
        }
      }
    };
    const onOpenCustom = (event: Event) => {
      const detail = (
        event as CustomEvent<{ query?: string; scope?: SearchScope }>
      ).detail;
      if (detail?.scope === "current" || detail?.scope === "all") {
        setScope(detail.scope);
      }
      if (typeof detail?.query === "string") setQuery(detail.query);
      onOpenChange(true);
    };
    window.addEventListener("keydown", fn);
    window.addEventListener("formethods:open-command-palette", onOpenCustom);
    return () => {
      window.removeEventListener("keydown", fn);
      window.removeEventListener(
        "formethods:open-command-palette",
        onOpenCustom,
      );
    };
  }, [open, onOpenChange]);

  function go(href: string, targetTech?: Technology) {
    if (query.trim().length >= 2) {
      addRecentSearch(query, scope === "all" ? "all" : language.id);
      setRecentVersion((v) => v + 1);
    }
    if (targetTech && targetTech !== language.id) {
      setTechnology(targetTech);
    }
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  const displayedSlice = useMemo(() => results.slice(0, 30), [results]);
  const referenceHits = useMemo(
    () =>
      query
        ? displayedSlice.filter((hit) => hit.contentSource !== "lesson")
        : displayedSlice,
    [displayedSlice, query],
  );
  const lessonHits = useMemo(
    () =>
      query
        ? displayedSlice.filter((hit) => hit.contentSource === "lesson")
        : [],
    [displayedSlice, query],
  );

  const showEmpty = !isLoading && results.length === 0 && Boolean(query);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value);
        if (!value) {
          setQuery("");
          setScope("current");
        }
      }}
      label={searchLabel}
      shouldFilter={false}
      contentClassName="command-dialog"
    >
      <div className="command-heading">
        <Search size={18} aria-hidden="true" />
        <Command.Input
          ref={input}
          value={query}
          onValueChange={setQuery}
          placeholder={
            scope === "all"
              ? ui.palettePlaceholderAll
              : language.id !== "python"
                ? searchLabel
                : t.search
          }
          aria-label={searchLabel}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)
            ) {
              e.preventDefault();
              e.stopPropagation();
              return;
            }
            if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.ctrlKey) {
              e.preventDefault();
              setScope((prev) => (prev === "current" ? "all" : "current"));
            }
          }}
        />
        {query && results.length > 0 && (
          <button
            type="button"
            className="icon-button command-inline-clear"
            aria-label={t.clearSearch}
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="small-button"
          onClick={() => {
            onOpenChange(false);
            setQuery("");
          }}
          aria-label={t.close}
        >
          Esc
        </button>
      </div>

      <div
        className="command-scope-bar"
        role="tablist"
        aria-label={ui.scopeLabel}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const nextScope: SearchScope = scope === "current" ? "all" : "current";
            setScope(nextScope);
            const tabs = Array.from(
              e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
            );
            tabs[nextScope === "current" ? 0 : 1]?.focus();
          }
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={scope === "current"}
          tabIndex={scope === "current" ? 0 : -1}
          className="command-scope-tab"
          onClick={() => {
            setScope("current");
            input.current?.focus();
          }}
        >
          <LanguageIcon language={language.id} />
          <span>{language.label}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scope === "all"}
          tabIndex={scope === "all" ? 0 : -1}
          className="command-scope-tab"
          onClick={() => {
            setScope("all");
            input.current?.focus();
          }}
        >
          <Globe size={14} aria-hidden="true" />
          <span>{ui.scopeAll}</span>
        </button>
        {isLoading && (
          <span className="command-loading-pill" aria-live="polite">
            {ui.searching}
          </span>
        )}
      </div>

      <Command.List>
        {showEmpty && (
          <Command.Empty>
            <SearchX size={26} aria-hidden="true" />
            <strong>
              {language.group === "web"
                ? {
                    en: "No matching entries",
                    tr: "Eşleşen öğe yok",
                    de: "Keine passenden Einträge",
                    fr: "Aucune entrée correspondante",
                    es: "No hay entradas coincidentes",
                  }[locale]
                : language.id !== "python"
                  ? isTopicLanguage
                    ? {
                        en: "No matching topics",
                        tr: "Eşleşen konu yok",
                        de: "Keine passenden Themen",
                        fr: "Aucun sujet correspondant",
                        es: "No hay temas coincidentes",
                      }[locale]
                    : {
                        en: "No matching APIs",
                        tr: "Eşleşen API yok",
                        de: "Keine passenden APIs",
                        fr: "Aucune API correspondante",
                        es: "No hay APIs coincidentes",
                      }[locale]
                  : t.noResults}
            </strong>
            <p>{scope === "all" ? ui.scopeAll : language.standard}</p>

            {suggestions.length > 0 && (
              <div className="command-suggestions-row">
                <span>
                  <Sparkles size={13} aria-hidden="true" /> {ui.didYouMean}:
                </span>
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={s.term}
                    className="small-button"
                    onClick={() => {
                      setQuery(s.term);
                      input.current?.focus();
                    }}
                  >
                    <code>{s.term}</code>
                  </button>
                ))}
              </div>
            )}

            <div className="command-empty-actions">
              {scope === "current" && (
                <button
                  type="button"
                  className="small-button"
                  onClick={() => {
                    setScope("all");
                    input.current?.focus();
                  }}
                >
                  <Globe size={13} aria-hidden="true" />
                  <span>{ui.searchAllTechnologies}</span>
                </button>
              )}
              <button
                type="button"
                className="small-button"
                onClick={() => {
                  setQuery("");
                  input.current?.focus();
                }}
              >
                {t.clearSearch}
              </button>
            </div>
          </Command.Empty>
        )}

        {!query && recentQueries.length > 0 && (
          <Command.Group heading={ui.groupRecent}>
            {recentQueries.map((recentQuery) => (
              <Command.Item
                key={`recent:${recentQuery}`}
                value={`recent:${recentQuery}`}
                onSelect={() => {
                  setQuery(recentQuery);
                  input.current?.focus();
                }}
              >
                <div className="command-item-body">
                  <span className="command-recent-query">
                    <Clock size={13} aria-hidden="true" />
                    <span>{recentQuery}</span>
                  </span>
                </div>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Command.Item>
            ))}
          </Command.Group>
        )}

        {!query && (
          <Command.Group heading={t.explore}>
            {[
              ["/learn", t.learn],
              ["/explore", t.explore],
              ["/compare", t.compare],
              ["/playground", t.playground],
            ].map(([page, label]) => {
              const href = technologyRoute(language.id, page.slice(1));
              return (
                <Command.Item key={href} value={href} onSelect={() => go(href)}>
                  {label}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Command.Item>
              );
            })}
          </Command.Group>
        )}

        {referenceHits.length > 0 && (
          <Command.Group
            heading={
              query
                ? `${ui.groupReference} · ${scope === "all" ? ui.scopeAll : language.standard}`
                : scope === "all"
                  ? ui.scopeAll
                  : language.standard
            }
          >
            {referenceHits.map((hit) => (
              <Command.Item
                key={`${hit.language}:${hit.id}`}
                value={`${hit.language}:${hit.id}`}
                onSelect={() => go(hit.href, hit.language)}
              >
                <div className="command-item-main">
                  <div className="command-item-title-row">
                    {scope === "all" && (
                      <span className="command-tech-badge">
                        <LanguageIcon language={hit.language} />
                        <span>{technologies[hit.language].label}</span>
                      </span>
                    )}
                    <code>
                      <SearchHighlight text={hit.title} query={query} />
                    </code>
                    {hit.category && (
                      <span className="command-category-pill">
                        {hit.category}
                      </span>
                    )}
                  </div>
                  <p>
                    <SearchHighlight text={hit.summary} query={query} />
                  </p>
                  {hit.signature && query && (
                    <code className="command-signature-preview">
                      {hit.signature}
                    </code>
                  )}
                </div>
                <div className="command-item-actions">
                  {hit.signature && (
                    <CopyButton
                      value={hit.signature}
                      compact
                      ariaLabel={`${ui.copySignature}: ${hit.signature}`}
                    />
                  )}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </div>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        {lessonHits.length > 0 && (
          <Command.Group heading={ui.groupLessons}>
            {lessonHits.map((hit) => (
              <Command.Item
                key={`lesson:${hit.language}:${hit.id}`}
                value={`lesson:${hit.language}:${hit.id}`}
                onSelect={() => go(hit.href, hit.language)}
              >
                <div className="command-item-main">
                  <div className="command-item-title-row">
                    {scope === "all" && (
                      <span className="command-tech-badge">
                        <LanguageIcon language={hit.language} />
                        <span>{technologies[hit.language].label}</span>
                      </span>
                    )}
                    <span className="topic-kind-badge is-lesson">
                      {ui.lessonBadge}
                    </span>
                    <code>
                      <SearchHighlight text={hit.title} query={query} />
                    </code>
                  </div>
                  <p>
                    <SearchHighlight text={hit.summary} query={query} />
                  </p>
                </div>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>

      <div className="command-footer">
        <span>↑↓ {t.navigate}</span>
        <span>↵ {t.open}</span>
        <span>⇥ {ui.paletteTabScope}</span>
        {query && (
          <span className="command-result-count">
            {ui.showingOf(displayedSlice.length, results.length)} {t.results}
          </span>
        )}
      </div>
    </Command.Dialog>
  );
}
