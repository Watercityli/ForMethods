"use client";
import { useMemo } from "react";
import { usePreferences } from "./preferences";
import { technologies, technologyRoute, type Technology } from "@/lib/technologies";
import type { HomeEntry, TechnologyHomeConfig } from "./technology-home-model";
import {
  HomeTechnologyHub,
  HomeHero,
  HomeSearch,
  HomeResume,
  HomeLearn,
  HomeCompareBanner,
  HomeRecentList,
} from "./technology-home-primitives";
import "@/styles/search-home.css";

// Unified Home composition across all 6 technologies.
export function TechnologyHome({
  config,
  resumeTechnology,
  onDismissResume,
}: {
  config: TechnologyHomeConfig;
  resumeTechnology?: Technology;
  onDismissResume?: () => void;
}) {
  const { learned, saved, recent } = usePreferences();
  const entriesById = useMemo(
    () => new Map(config.entries.map((entry) => [entry.id, entry])),
    [config.entries],
  );
  const selected = (ids: string[]) =>
    ids
      .map((id) => entriesById.get(id))
      .filter((entry): entry is HomeEntry => Boolean(entry));
  const guided = useMemo(
    () =>
      [...new Set(config.learningIds)].flatMap((id) => {
        const entry = entriesById.get(id);
        return entry ? [entry] : [];
      }),
    [config.learningIds, entriesById],
  );
  const completedIds = useMemo(() => new Set(learned), [learned]);
  const completed = guided.filter((entry) => completedIds.has(entry.id)).length;
  const ownSaved = selected(saved);
  const next = guided.find((entry) => !completedIds.has(entry.id));
  const explore = technologyRoute(config.technology, "explore");
  const learn = technologyRoute(config.technology, "learn");

  return (
    <div
      className="home-page technology-home"
      data-technology={config.technology}
    >
      <HomeTechnologyHub
        active={config.technology}
        resumeTechnology={resumeTechnology}
        onDismissResume={onDismissResume}
      />
      <HomeHero
        hero={config.hero}
        demo={config.demo}
        next={next}
        completed={completed}
        count={config.entries.length}
        entryLabel={config.entryLabel}
        standard={technologies[config.technology].standard}
        explore={explore}
        learn={learn}
        playground={technologyRoute(config.technology, "playground")}
      />
      <HomeSearch
        technology={config.technology}
        href={explore}
        entries={config.entries}
        {...config.search}
      />
      <HomeResume
        completed={completed}
        total={guided.length}
        savedCount={ownSaved.length}
        next={next}
        explore={explore}
      />
      <HomeLearn
        learning={config.learning}
        topics={config.topics}
        entries={config.entries}
        guided={guided}
        entryLabel={config.entryLabel}
        href={learn}
      />
      <HomeCompareBanner comparison={config.comparison} />
      <HomeRecentList entries={selected(recent)} />
    </div>
  );
}
