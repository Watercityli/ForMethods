"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Bookmark,
  SearchX,
  X,
  ArrowUpRight,
  Sparkles,
  Clock,
  SlidersHorizontal,
  Globe,
} from "lucide-react";
import { CurriculumTopicCard } from "./curriculum-topic-card";
import type { CurriculumExploreData } from "@/curriculum/types";
import { searchCurriculum } from "@/curriculum/selectors";
import { getDidYouMean } from "@/lib/search-engine";
import {
  EXPLORE_SUGGESTIONS,
  suggestionLabel,
} from "@/lib/search-intents";
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from "@/lib/recent-searches";
import { searchCopy } from "@/lib/search-i18n";
import { usePreferences } from "./preferences";
import { families, intents } from "@/data/discovery";
import { intentText } from "@/lib/localized-content";
import "@/styles/search-home.css";

const explorerHeadings = {
  cpp: {
    title: ["Find the right C++ tool.", "Doğru C++ aracını bulun."],
    intro: [
      "Search lessons, library APIs or what you want to do. Try “cin”, “ownership” or “sort vector”.",
      "Ders, kütüphane API’si veya yapmak istediğiniz işle arayın. “cin”, “sahiplik” ya da “vektörü sırala” deneyin.",
    ],
    eyebrow: ["C++20 / LANGUAGE & STANDARD LIBRARY", "C++20 / DİL VE STANDART KÜTÜPHANE"],
    search: ["Search C++ topics", "C++ konusu ara"],
  },
  javascript: {
    title: ["Find the right JavaScript tool.", "Doğru JavaScript aracını bulun."],
    intro: [
      "Search language concepts, APIs or intent. Try “let”, “object entries” or “transform”.",
      "Dil kavramı, API veya amaçla arayın. “değişken”, “dizi” veya “metin” deneyin.",
    ],
    eyebrow: [
      "JavaScript / ES2024 · LANGUAGE & BUILT-INS",
      "JavaScript / ES2024 · DİL VE YERLEŞİK API’LER",
    ],
    search: ["Search JavaScript topics", "JavaScript konusu ara"],
  },
  csharp: {
    title: ["Find the right C# tool.", "Doğru C# aracını bulun."],
    intro: [
      "Search by API, topic or intent. Try “list add”, “dictionary” or “linq”.",
      "API, konu veya amaçla arayın. “liste”, “sözlük” veya “metin” deneyin.",
    ],
    eyebrow: [
      "C# / .NET 10 · C# 14 · STANDARD LIBRARY",
      "C# / .NET 10 · C# 14 · STANDART KÜTÜPHANE",
    ],
    search: ["Search C# APIs", "C# API ara"],
  },
  html: {
    title: ["Find the right element.", "Doğru öğeyi bulun."],
    intro: [
      "Search by element, meaning or intent. Try “semantic”, “form” or “button”.",
      "Öğe, anlam veya amaçla arayın. “anlamsal”, “form” veya “düğme” deneyin.",
    ],
    eyebrow: ["Explore / HTML · Web", "Keşfet / HTML · Web"],
    search: ["Search HTML", "HTML ara"],
  },
  css: {
    title: ["Find the right rule.", "Doğru kuralı bulun."],
    intro: [
      "Search properties, selectors and layout ideas. Try “flex”, “grid” or “spacing”.",
      "Özellik, seçici veya yerleşim fikri arayın. “flex”, “ızgara” veya “kenar boşluğu” deneyin.",
    ],
    eyebrow: ["Explore / CSS · Web", "Keşfet / CSS · Web"],
    search: ["Search CSS", "CSS ara"],
  },
} as const;

const explorerNotices = {
  cpp: {
    de: "C++-Lerninhalte sind derzeit auf Englisch und Türkisch verfügbar. Die Oberfläche behält deine Sprachauswahl.",
    fr: "Le contenu pédagogique C++ est disponible en anglais et en turc. Votre langue d’interface est conservée.",
    es: "El contenido educativo de C++ está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
  },
  javascript: {
    de: "JavaScript-Lerninhalte sind auf Englisch und Türkisch verfügbar. Deine Oberflächensprache bleibt erhalten.",
    fr: "Le contenu JavaScript est disponible en anglais et en turc. Votre langue d’interface est conservée.",
    es: "El contenido JavaScript está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
  },
  csharp: {
    de: "C#-Lerninhalte sind auf Englisch und Türkisch verfügbar. Deine Oberflächensprache bleibt erhalten.",
    fr: "Le contenu C# est disponible en anglais et en turc. Votre langue d’interface est conservée.",
    es: "El contenido C# está disponible en inglés y turco. Se conserva el idioma de la interfaz.",
  },
  web: {
    de: "HTML/CSS-Lerninhalte sind auf Englisch und Türkisch verfügbar.",
    fr: "Le contenu HTML/CSS est disponible en anglais et en turc.",
    es: "El contenido HTML/CSS está disponible en inglés y turco.",
  },
} as const;

type ContentMode = "all" | "lessons" | "reference";
type MutabilityMode = "all" | "mutates" | "pure";

const emptySubscribe = () => () => {};

export function UnifiedExplorer({
  curriculum,
}: {
  curriculum: CurriculumExploreData;
}) {
  const technology = curriculum.technology;
  const python = technology === "python";
  const web = technology === "html" || technology === "css";
  const { t, locale, saved } = usePreferences();
  const ui = searchCopy(locale);
  const lang = locale === "tr" ? "tr" : "en";
  const languageIndex = lang === "tr" ? 1 : 0;
  const say = (en: string, tr: string) => (lang === "tr" ? tr : en);

  const params = useSearchParams();
  const urlQuery = params.get("q") ?? "";
  const [draft, setDraft] = useState<{ url: string; value: string }>({
    url: urlQuery,
    value: urlQuery,
  });
  const query = draft.url === urlQuery ? draft.value : urlQuery;

  // Support both `?type=` (Python convention) and `?category=` (other technologies)
  const rawCategory = params.get("type") ?? params.get("category") ?? "";
  const category = curriculum.categories.some((item) => item.id === rawCategory)
    ? rawCategory
    : "all";
  const categoryParamKey = python ? "type" : "category";

  const familyParam = params.get("family") || "";
  const family =
    python && Object.hasOwn(families, familyParam)
      ? (familyParam as keyof typeof families)
      : "";
  const onlySaved = params.get("saved") === "1";

  const modeParam = params.get("mode");
  const contentMode: ContentMode =
    modeParam === "lessons" || modeParam === "reference" ? modeParam : "all";

  const mutParam = params.get("mutates");
  const mutabilityMode: MutabilityMode =
    mutParam === "1" ? "mutates" : mutParam === "0" ? "pure" : "all";

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [recentVersion, setRecentVersion] = useState(0);
  const recentQueries = useMemo(() => {
    void recentVersion;
    return hydrated ? getRecentSearches(technology) : [];
  }, [hydrated, technology, recentVersion]);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [railFade, setRailFade] = useState({ start: false, end: false });

  function updateFilters(values: Record<string, string>, replace = false) {
    const base =
      typeof window !== "undefined" ? window.location.search : params.toString();
    const next = new URLSearchParams(base);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const url = `${window.location.pathname}${next.size ? `?${next}` : ""}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }

  const setQuery = (value: string) => {
    setDraft({ url: urlQuery, value });
    updateFilters({ q: value }, true);
  };
  const setCategory = (value: string) =>
    updateFilters({
      [categoryParamKey]: value === "all" ? "" : value,
      ...(python ? { category: "" } : { type: "" }),
    });
  const setFamily = (value: string) => {
    const patch: Record<string, string> = { family: value };
    if (value) {
      if (contentMode === "lessons") {
        patch.mode = "";
      }
      if (category !== "all" && Object.hasOwn(families, value)) {
        const familyIds = families[value as keyof typeof families];
        const categoryHasFamilyTopic = curriculum.topics.some(
          (topic) => topic.category === category && familyIds.includes(topic.id),
        );
        if (!categoryHasFamilyTopic) {
          patch[categoryParamKey] = "";
          patch[python ? "category" : "type"] = "";
        }
      }
    }
    updateFilters(patch);
  };
  const setOnlySaved = (value: boolean) =>
    updateFilters({ saved: value ? "1" : "" });
  const setContentMode = (value: ContentMode) =>
    updateFilters({
      mode: value === "all" ? "" : value,
      ...(value === "lessons" ? { mutates: "", family: "" } : {}),
    });
  const setMutabilityMode = (value: MutabilityMode) =>
    updateFilters({
      mutates: value === "mutates" ? "1" : value === "pure" ? "0" : "",
      ...(value !== "all" && contentMode === "lessons" ? { mode: "" } : {}),
    });

  const hasFilters = Boolean(
    query ||
      category !== "all" ||
      family ||
      onlySaved ||
      contentMode !== "all" ||
      mutabilityMode !== "all",
  );

  const input = useRef<HTMLInputElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const categoryScroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Track horizontal scrollability for category rail edge fades without breaking reduced motion
  useEffect(() => {
    const scroller = categoryScroller.current;
    if (!scroller || showAllCategories) return;
    const updateFade = () => {
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      const start = scroller.scrollLeft > 2;
      const end = maxScroll > 2 && scroller.scrollLeft < maxScroll - 2;
      setRailFade((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      );
    };
    const raf = requestAnimationFrame(updateFade);
    scroller.addEventListener("scroll", updateFade, { passive: true });
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateFade) : null;
    observer?.observe(scroller);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", updateFade);
      observer?.disconnect();
    };
  }, [showAllCategories, locale, curriculum.categories.length]);

  // Horizontally scroll active category button into view without scrolling the page vertically
  useEffect(() => {
    const scroller = categoryScroller.current;
    if (!scroller || showAllCategories || category === "all") return;
    const activeBtn = scroller.querySelector<HTMLButtonElement>(
      'button[aria-pressed="true"]',
    );
    if (!activeBtn) return;
    const scrollerRect = scroller.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const pad = 40;
    const relLeft = btnRect.left - scrollerRect.left + scroller.scrollLeft;
    const relRight = relLeft + btnRect.width;
    if (relLeft < scroller.scrollLeft + pad) {
      scroller.scrollTo({ left: Math.max(0, relLeft - pad), behavior: "auto" });
    } else if (relRight > scroller.scrollLeft + scroller.clientWidth - pad) {
      scroller.scrollTo({
        left: relRight - scroller.clientWidth + pad,
        behavior: "auto",
      });
    }
  }, [category, showAllCategories]);

  const matching = useMemo(
    () => searchCurriculum(curriculum, query, locale),
    [curriculum, query, locale],
  );

  const hasMutabilityData = useMemo(
    () => curriculum.topics.some((topic) => typeof topic.mutates === "boolean"),
    [curriculum.topics],
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const { topic } of matching) {
      if (family && !families[family].includes(topic.id)) continue;
      if (onlySaved && !saved.includes(topic.id)) continue;
      if (contentMode === "lessons" && topic.contentSource !== "lesson") continue;
      if (contentMode === "reference" && topic.contentSource !== "legacy") continue;
      if (mutabilityMode === "mutates" && topic.mutates !== true) continue;
      if (mutabilityMode === "pure" && topic.mutates !== false) continue;
      map.set(topic.category, (map.get(topic.category) ?? 0) + 1);
    }
    return map;
  }, [matching, family, onlySaved, saved, contentMode, mutabilityMode]);

  const modeCounts = useMemo(() => {
    let lessons = 0;
    let reference = 0;
    for (const { topic } of matching) {
      if (category !== "all" && topic.category !== category) continue;
      if (family && !families[family].includes(topic.id)) continue;
      if (onlySaved && !saved.includes(topic.id)) continue;
      if (mutabilityMode === "mutates" && topic.mutates !== true) continue;
      if (mutabilityMode === "pure" && topic.mutates !== false) continue;
      if (topic.contentSource === "lesson") lessons++;
      else reference++;
    }
    return { all: lessons + reference, lessons, reference };
  }, [matching, category, family, onlySaved, saved, mutabilityMode]);

  const results = useMemo(
    () =>
      matching.filter(({ topic }) => {
        if (category !== "all" && topic.category !== category) return false;
        if (family && !families[family].includes(topic.id)) return false;
        if (onlySaved && !saved.includes(topic.id)) return false;
        if (contentMode === "lessons" && topic.contentSource !== "lesson")
          return false;
        if (contentMode === "reference" && topic.contentSource !== "legacy")
          return false;
        if (mutabilityMode === "mutates" && topic.mutates !== true) return false;
        if (mutabilityMode === "pure" && topic.mutates !== false) return false;
        return true;
      }),
    [matching, category, family, onlySaved, saved, contentMode, mutabilityMode],
  );

  const didYouMean = useMemo(() => {
    if (!query || results.length > 0) return [];
    return getDidYouMean(curriculum, query, locale, 3);
  }, [curriculum, query, locale, results.length]);

  function clear() {
    setDraft({ url: urlQuery, value: "" });
    updateFilters({
      q: "",
      type: "",
      category: "",
      family: "",
      saved: "",
      mode: "",
      mutates: "",
    });
  }

  function formatCategoryTitle(item: { id: string; title: { en: string; tr: string } }) {
    if (python && ["list", "dict", "str", "set", "tuple"].includes(item.id)) {
      return item.id;
    }
    if (
      technology === "cpp" &&
      (item.title.en === `std::${item.id}` || item.id === "algorithms")
    ) {
      return item.id;
    }
    return item.title[lang];
  }

  const activeCategoryObj =
    category === "all"
      ? undefined
      : curriculum.categories.find((c) => c.id === category);
  const activeCategoryLabel = activeCategoryObj
    ? formatCategoryTitle(activeCategoryObj)
    : "";

  const heading = !python ? explorerHeadings[technology] : undefined;
  const notice = !python
    ? explorerNotices[web ? "web" : (technology as "cpp" | "javascript" | "csharp")]
    : undefined;

  const searchAriaLabel = python ? t.searchLabel : heading!.search[languageIndex];
  const searchPlaceholder = python
    ? t.search
    : web
      ? say("What would you like to build?", "Ne kurmak istiyorsunuz?")
      : say("What would you like to do?", "Ne yapmak istiyorsunuz?");

  function commitRecentSearch(value: string) {
    if (value.trim().length >= 2) {
      addRecentSearch(value, technology);
      setRecentVersion((v) => v + 1);
    }
  }

  function openGlobalSearch() {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("formethods:open-command-palette", {
        detail: { query, scope: "all" },
      }),
    );
  }

  return (
    <div
      className={
        python
          ? "python-aligned-explore"
          : web
            ? "web-page web-explore"
            : `${technology}-aligned-explore`
      }
    >
      <header className="page-heading">
        {python ? (
          <>
            <p className="eyebrow">{t.explore} / Python 3.12</p>
            <h1>{t.catalog}</h1>
            <p>{t.catalogIntro}</p>
          </>
        ) : (
          <>
            <p className="eyebrow">
              {!web && <span className="live-dot" aria-hidden="true" />}
              {!web && " "}
              {heading!.eyebrow[languageIndex]}
            </p>
            <h1>{heading!.title[languageIndex]}</h1>
            <p>{heading!.intro[languageIndex]}</p>
            {locale !== "en" && locale !== "tr" && notice && (
              <p className="cpp-notice">{notice[locale]}</p>
            )}
          </>
        )}
      </header>

      <div className="home-search explore-search-box">
        <Search size={20} aria-hidden="true" />
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onBlur={() => commitRecentSearch(query)}
          placeholder={searchPlaceholder}
          aria-label={searchAriaLabel}
          aria-describedby="search-keyboard-help"
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229)
            ) {
              return;
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              commitRecentSearch(query);
              grid.current?.querySelector<HTMLAnchorElement>("a.method-card")?.focus();
            }
            if (event.key === "Escape") event.currentTarget.blur();
          }}
        />
        {query ? (
          <button
            type="button"
            className="search-clear"
            aria-label={t.clearSearch}
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </div>

      {!hasFilters && (
        <div className="explore-discovery-strip">
          <div className="search-suggestions">
            <span>{t.trySearching}</span>
            {python
              ? [intents[0], intents[3], intents[4]].map((intent) => {
                  const text = intentText(intent, locale);
                  return (
                    <button
                      type="button"
                      key={intent.id}
                      onClick={() => {
                        setQuery(text);
                        commitRecentSearch(text);
                      }}
                    >
                      {text} <ArrowUpRight size={13} aria-hidden="true" />
                    </button>
                  );
                })
              : EXPLORE_SUGGESTIONS[technology].map((item) => {
                  const text = suggestionLabel(item, locale);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setQuery(text);
                        commitRecentSearch(text);
                      }}
                    >
                      {text} <ArrowUpRight size={13} aria-hidden="true" />
                    </button>
                  );
                })}
          </div>
          {recentQueries.length > 0 && (
            <div className="recent-searches-row" aria-label={ui.recentSearches}>
              <span className="recent-searches-label">
                <Clock size={12} aria-hidden="true" />
                {ui.recentSearches}
              </span>
              {recentQueries.map((item) => (
                <span key={item} className="recent-search-chip">
                  <button
                    type="button"
                    className="recent-search-apply"
                    onClick={() => setQuery(item)}
                  >
                    {item}
                  </button>
                  <button
                    type="button"
                    className="recent-search-remove"
                    aria-label={`${ui.removeRecent}: ${item}`}
                    onClick={() => {
                      removeRecentSearch(item, technology);
                      setRecentVersion((v) => v + 1);
                    }}
                  >
                    <X size={11} aria-hidden="true" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                className="recent-searches-clear"
                onClick={() => {
                  clearRecentSearches(technology);
                  setRecentVersion((v) => v + 1);
                }}
              >
                {ui.clearRecent}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="explore-controls-bar">
        <div
          className="explore-mode-tabs"
          role="tablist"
          aria-label={ui.modeLabel}
          onKeyDown={(e) => {
            const order: ContentMode[] = ["all", "lessons", "reference"];
            const idx = order.indexOf(contentMode);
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
            setContentMode(order[next]);
            const tabs = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
            tabs[next]?.focus();
          }}
        >
          {(
            [
              ["all", ui.modeAll, modeCounts.all],
              ["lessons", ui.modeLessons, modeCounts.lessons],
              ["reference", ui.modeReference, modeCounts.reference],
            ] as const
          ).map(([modeId, label, count]) => (
            <button
              key={modeId}
              type="button"
              role="tab"
              aria-selected={contentMode === modeId}
              tabIndex={contentMode === modeId ? 0 : -1}
              className="explore-mode-tab"
              onClick={() => setContentMode(modeId)}
            >
              <span>{label}</span>
              <small className="explore-tab-count" aria-hidden="true">
                {count}
              </small>
            </button>
          ))}
        </div>

        {hasMutabilityData && (
          <div
            className="explore-mutability-pills"
            role="group"
            aria-label={ui.mutabilityLabel}
          >
            {(
              [
                ["all", ui.mutabilityAll],
                ["mutates", ui.mutabilityMutates],
                ["pure", ui.mutabilityPure],
              ] as const
            ).map(([mutId, label]) => (
              <button
                key={mutId}
                type="button"
                aria-pressed={mutabilityMode === mutId}
                className="explore-mutability-pill"
                onClick={() =>
                  setMutabilityMode(
                    mutabilityMode === mutId && mutId !== "all" ? "all" : mutId,
                  )
                }
              >
                {mutId !== "all" && (
                  <span
                    className={`behavior-dot ${mutId === "mutates" ? "mutable" : ""}`}
                    aria-hidden="true"
                  />
                )}
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}

        {curriculum.categories.length > 8 && (
          <button
            type="button"
            className="explore-category-expand"
            aria-expanded={showAllCategories}
            onClick={() => setShowAllCategories((v) => !v)}
          >
            <SlidersHorizontal size={13} aria-hidden="true" />
            <span>
              {showAllCategories ? ui.showCompactCategories : ui.showAllCategories}
            </span>
          </button>
        )}
      </div>

      <div
        ref={categoryScroller}
        className={`filter-row explore-category-rail${showAllCategories ? " is-expanded" : " is-scrollable"}`}
        data-fade-start={showAllCategories ? "false" : String(railFade.start)}
        data-fade-end={showAllCategories ? "false" : String(railFade.end)}
      >
        <button
          type="button"
          aria-pressed={category === "all"}
          onClick={() => setCategory("all")}
        >
          {python ? t.all : say("All topics", "Tüm konular")}
        </button>
        {curriculum.categories.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={category === item.id}
            data-count={categoryCounts.get(item.id) ?? 0}
            onClick={() => setCategory(item.id)}
          >
            {formatCategoryTitle(item)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved(!onlySaved)}
        >
          {(python || web) && <Bookmark size={13} aria-hidden="true" />}{" "}
          {python ? t.saved : say("Saved", "Kaydedilenler")}
        </button>
      </div>

      {python && (
        <div className="family-row">
          <span>{t.family}</span>
          {(Object.keys(families) as (keyof typeof families)[]).map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={family === key}
              onClick={() => setFamily(family === key ? "" : key)}
            >
              {t[key]}
            </button>
          ))}
        </div>
      )}

      {hasFilters && (
        <div className="active-filters" aria-label={t.activeFilters}>
          <span>{t.activeFilters}</span>
          {[
            { id: "q", label: query, remove: () => setQuery("") },
            {
              id: "category",
              label: activeCategoryLabel,
              remove: () => setCategory("all"),
            },
            {
              id: "family",
              label: family ? t[family] : "",
              remove: () => setFamily(""),
            },
            {
              id: "mode",
              label:
                contentMode === "lessons"
                  ? ui.modeLessons
                  : contentMode === "reference"
                    ? ui.modeReference
                    : "",
              remove: () => setContentMode("all"),
            },
            {
              id: "mutates",
              label:
                mutabilityMode === "mutates"
                  ? ui.mutabilityMutates
                  : mutabilityMode === "pure"
                    ? ui.mutabilityPure
                    : "",
              remove: () => setMutabilityMode("all"),
            },
            {
              id: "saved",
              label: onlySaved ? t.saved : "",
              remove: () => setOnlySaved(false),
            },
          ]
            .filter((filter) => filter.label)
            .map((filter) => (
              <button
                type="button"
                key={filter.id}
                onClick={filter.remove}
                aria-label={`${t.removeFilter}: ${filter.label}`}
              >
                <span>{filter.label}</span>
                <X size={12} aria-hidden="true" />
              </button>
            ))}
        </div>
      )}

      <div className="result-bar">
        {python ? (
          <span role="status">
            {results.length} {t.results}
          </span>
        ) : web ? (
          <span role="status">
            {results.length} {say("entries", "öğe")}
          </span>
        ) : (
          <p aria-live={technology === "cpp" ? undefined : "polite"}>
            {results.length} {say("topics", "konu")}
          </p>
        )}
        <span className="results-key-hint" id="search-keyboard-help">
          {t.keyboardResults}
        </span>
        {hasFilters && (
          <button type="button" onClick={clear}>
            {python ? t.clear : say("Clear filters", "Filtreleri temizle")}
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div
          className="method-grid"
          ref={grid}
          onKeyDown={(event) => {
            const links = Array.from(
              event.currentTarget.querySelectorAll<HTMLAnchorElement>(
                "a.method-card",
              ),
            );
            const index = links.indexOf(
              document.activeElement as HTMLAnchorElement,
            );
            const columns = getComputedStyle(
              event.currentTarget,
            ).gridTemplateColumns.split(" ").length;
            const delta =
              event.key === "ArrowDown"
                ? columns
                : event.key === "ArrowUp"
                  ? -columns
                  : event.key === "ArrowRight"
                    ? 1
                    : event.key === "ArrowLeft"
                      ? -1
                      : 0;
            if (event.key === "Escape") {
              event.preventDefault();
              input.current?.focus();
            }
            if (delta && index >= 0) {
              event.preventDefault();
              links[
                Math.max(0, Math.min(links.length - 1, index + delta))
              ]?.focus();
            }
          }}
        >
          {results.map(({ topic, reason, fuzzy }) => (
            <CurriculumTopicCard
              key={topic.id}
              topic={{ ...topic, fuzzy }}
              category={curriculum.categories.find(
                (item) => item.id === topic.category,
              )}
              reason={query ? reason : undefined}
              query={query}
            />
          ))}
        </div>
      ) : (
        <section className={`empty-state${python ? "" : " cpp-empty"}`}>
          <span className="empty-state-icon">
            {onlySaved ? (
              <Bookmark size={24} aria-hidden="true" />
            ) : (
              <SearchX size={24} aria-hidden="true" />
            )}
          </span>
          <h2>
            {onlySaved
              ? t.emptySaved
              : python
                ? t.noResults
                : web
                  ? say("No matching entries", "Eşleşen öğe yok")
                  : technology === "javascript"
                    ? say("No matching topics", "Eşleşen konu yok")
                    : say("No matching APIs", "Eşleşen API yok")}
          </h2>
          <p>
            {onlySaved
              ? t.favoritesEmpty
              : python
                ? t.noResultsHint
                : technology === "cpp"
                  ? say(
                      "Try a different term or clear the filters.",
                      "Farklı bir ifade deneyin veya filtreleri temizleyin.",
                    )
                  : say(
                      "Try another term or clear the filters.",
                      "Başka bir ifade deneyin veya filtreleri temizleyin.",
                    )}
          </p>

          {didYouMean.length > 0 && (
            <div className="did-you-mean-row">
              <span>
                <Sparkles size={14} aria-hidden="true" /> {ui.didYouMean}:
              </span>
              {didYouMean.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion.term}
                  className="small-button did-you-mean-chip"
                  onClick={() => setQuery(suggestion.term)}
                >
                  <code>{suggestion.term}</code>
                </button>
              ))}
            </div>
          )}

          <div className="actions">
            {(python
              ? intents.slice(0, 4).map((i) => ({
                  id: i.id,
                  label: intentText(i, locale),
                }))
              : EXPLORE_SUGGESTIONS[technology].map((s) => ({
                  id: s.id,
                  label: suggestionLabel(s, locale),
                }))
            ).map((item) => (
              <button
                type="button"
                className="small-button"
                key={item.id}
                onClick={() => {
                  setDraft({ url: urlQuery, value: item.label });
                  updateFilters({
                    q: item.label,
                    type: "",
                    category: "",
                    family: "",
                    saved: "",
                    mode: "",
                    mutates: "",
                  });
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {query && (
            <div className="empty-state-global-actions">
              <button
                type="button"
                className="button secondary"
                onClick={openGlobalSearch}
              >
                <Globe size={15} aria-hidden="true" />
                <span>
                  {ui.searchAllTechnologies}: “{query.slice(0, 24)}”
                </span>
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function HomeExplorer({
  curriculum,
}: {
  curriculum: CurriculumExploreData;
}) {
  return <UnifiedExplorer curriculum={curriculum} />;
}
