"use client";

import type { CurriculumExploreData } from "@/curriculum/types";
import type { Technology } from "@/lib/technologies";
import { UnifiedExplorer } from "./home-explorer";

/** A route supplies its own generated summary index. Detail content is never imported. */
export function CurriculumExplore({
  curriculum,
}: {
  curriculum: CurriculumExploreData;
  technology?: Technology;
  initialCategory?: string;
  initialQuery?: string;
  initialSaved?: boolean;
}) {
  return <UnifiedExplorer curriculum={curriculum} />;
}
