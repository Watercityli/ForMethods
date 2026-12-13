import type { Bilingual } from "@/lib/reference";
import type { Locale } from "@/lib/i18n";
import type { Technology } from "@/lib/technologies";

export type CurriculumRuntime =
  | "pyodide"
  | "clang-wasi"
  | "native-worker"
  | "dotnet-roslyn"
  | "web-preview";
export type TopicType =
  | "concept"
  | "syntax"
  | "method"
  | "api"
  | "property"
  | "operator"
  | "algorithm"
  | "free-function"
  | "html-element"
  | "css-feature";
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type CurriculumStage = "foundations" | "core" | "mastery";

/** Lightweight, generated discovery data. Code and explanations stay in detail modules. */
export interface CurriculumTopic {
  id: string;
  technology: Technology;
  category: string;
  slug: string;
  type: TopicType;
  difficulty: Difficulty;
  stage?: CurriculumStage;
  hasPractice?: boolean;
  estimatedMinutes?: number;
  chapterId: string;
  order: number;
  legacyOrder?: number;
  title: Bilingual;
  summary: Bilingual;
  learningSummary?: Bilingual;
  localized?: Partial<Record<Exclude<Locale, "en" | "tr">, { title: string; summary: string }>>;
  name: string;
  displayPrefix?: string | string[];
  displaySuffix?: string;
  signature?: string;
  mutates?: boolean;
  property?: boolean;
  header?: string;
  since?: string;
  meta?: Bilingual;
  aliases: string[];
  keywords: string[];
  intents?: Partial<Record<Locale, string[]>>;
  search?: { text: string; fields: string[] };
  prerequisites: string[];
  related: string[];
  comparisonIds: string[];
  href: string;
  playgroundHref: string;
  runtime: CurriculumRuntime;
  executable: boolean;
  contentSource: "legacy" | "lesson";
}
export interface CurriculumCategory {
  id: string;
  title: Bilingual;
  summary: Bilingual;
  topicIds: string[];
  keywords: string[];
  symbol?: string;
}
export interface CurriculumChapter {
  id: string;
  title: Bilingual;
  description: Bilingual;
  topicIds: string[];
}
export interface CurriculumComparison {
  id: string;
  href: string;
  topicIds: string[];
}
export interface CurriculumData {
  technology: Technology;
  standard: string;
  topics: CurriculumTopic[];
  categories: CurriculumCategory[];
  chapters: CurriculumChapter[];
  comparisons: CurriculumComparison[];
  legacyRoutes: { id: string; href: string }[];
  home?: {
    comparison?: { title: string; rule: Bilingual; href: string };
    demo?: { code?: string; html?: string; output?: string };
  };
}

/** Route delivery contracts. Canonical topics remain the editorial source. */
export type CurriculumTopicLink = Pick<CurriculumTopic,
  "id" | "technology" | "contentSource" | "name" | "title" | "displayPrefix" | "displaySuffix" | "href">;
export type CurriculumHomeTopic = CurriculumTopicLink & Pick<CurriculumTopic,
  "category" | "summary" | "localized" | "meta" | "mutates" | "header" | "since">;
export type CurriculumHome = Pick<CurriculumData, "technology" | "standard" | "home"> & {
  topics: CurriculumHomeTopic[];
  categories: Pick<CurriculumCategory, "id" | "title" | "summary" | "symbol">[];
};
export type CurriculumLearnTopic = CurriculumTopicLink & Pick<CurriculumTopic,
  "category" | "summary" | "learningSummary" | "localized" | "difficulty" | "stage" | "hasPractice" | "estimatedMinutes">;
export type CurriculumLearn = Pick<CurriculumData, "technology" | "standard" | "chapters"> & {
  topics: CurriculumLearnTopic[];
};
export type CurriculumExploreTopic = CurriculumHomeTopic & Pick<CurriculumTopic,
  "order" | "legacyOrder" | "intents" | "difficulty" | "stage"> & {
  search: { text: string; fields: string[] };
};
export type CurriculumExploreData = Pick<CurriculumData, "technology"> & {
  topics: CurriculumExploreTopic[];
  categories: Pick<CurriculumCategory, "id" | "title">[];
};
export interface CurriculumExample {
  id: string;
  title: Bilingual;
  explanation: Bilingual;
  code: string;
  runtime: CurriculumRuntime;
  executable: boolean;
  expectedOutput?: { kind: "stdout"; value: string };
  /** Explicit editorial classification; never grants runtime capabilities. */
  executionScope?: "browser" | "conceptual" | "host-dependent" | "runtime-unsupported";
  expectedBehavior?: Bilingual;
  html?: string;
  css?: string;
  stdin?: string;
  /** Deterministic DOM expectations for educational preview validation, not stdout. */
  previewChecks?: CurriculumPreviewCheck[];
}
export interface CurriculumPreviewCheck {
  selector: string;
  count?: number;
  text?: string;
  attribute?: { name: string; value: string };
  visible?: boolean;
  /** Real-browser CSS expectations; never used to simulate a preview. */
  computed?: Record<string, string | { includes: string }>;
  pseudo?: string;
  rect?: { width?: number; height?: number };
  gapFrom?: { selector: string; axis: "x" | "y"; value: number };
}
export interface CurriculumLesson {
  id: string;
  technology: Technology;
  category: string;
  slug: string;
  type: "concept" | "syntax";
  difficulty: Difficulty;
  order: number;
  title: Bilingual;
  summary: Bilingual;
  what: Bilingual;
  why: Bilingual;
  how: Bilingual;
  /** Editorial structure references the existing prose; no duplicate lesson body. */
  presentation?: LessonPresentation;
  syntax: string;
  commonMistakes: Bilingual[];
  prerequisites: string[];
  related: string[];
  keywords: string[];
  examples: CurriculumExample[];
  practice?: {
    /** Optional audited V8 contract. Unmigrated requirements remain explicitly unverified. */
    validation?: import("@/lib/practice/types").PracticeContract;
    /** Explicit boundary for reflection, host-only work or unverified structure. */
    reviewReason?: Bilingual;
    prompt: Bilingual;
    hint: Bilingual;
    code: string;
    solution: string;
    expectedOutput?: string;
    expectedBehavior?: Bilingual;
    previewChecks?: CurriculumPreviewCheck[];
    /** Optional paired markup for web exercises; console lessons are unchanged. */
    html?: string;
    stdin?: string;
  };
}

export interface LessonTextRef {
  field: "what" | "why" | "how";
  paragraphs: number[];
}
export type LessonReadingBlock = {
  id: string;
  title: Bilingual;
  source: LessonTextRef;
} & (
  | { kind: "explanation" }
  | { kind: "note" }
  | { kind: "steps" }
  | { kind: "details" }
);
export interface LessonPresentation {
  introduction: LessonTextRef;
  before?: LessonReadingBlock[];
  after: LessonReadingBlock[];
}
export interface CurriculumDetail {
  topicId: string;
  explanation: Bilingual;
  commonMistakes: Bilingual[];
  syntax?: string;
  examples: CurriculumExample[];
  lesson?: CurriculumLesson;
}
export interface RoadmapCompetency {
  id: string;
  title: Bilingual;
  prerequisiteIds: string[];
  publishedTopicIds: string[];
  status: "covered" | "partial" | "planned";
  validation: "validated" | "not-published";
  runtimeScope?: Bilingual;
}
export interface CurriculumRoadmap {
  technology: Technology;
  standard: string;
  chapters: {
    id: string;
    order: number;
    title: Bilingual;
    prerequisiteIds: string[];
    competencies: RoadmapCompetency[];
  }[];
}
