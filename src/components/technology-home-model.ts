import type { ReactNode } from "react";
import type { Locale, messages } from "@/lib/i18n";
import type { Technology } from "@/lib/technologies";
import type { CurriculumHome } from "@/curriculum/types";

export type HomeEntry = {
  id: string;
  category: string;
  title: string;
  suffix?: string;
  prefix?: string | string[];
  href: string;
  summary: string;
  meta: string;
  mutates?: boolean;
  contentSource?: "lesson" | "legacy";
};
export type HomeTopic = {
  id: string;
  title: string;
  summary: string;
  symbol: string;
  href: string;
  kind?: "foundations" | "reference";
};
export type HomeDemo = {
  fileName: string;
  lines: ReactNode[];
  result: string;
};
export type TechnologyHomeConfig = {
  technology: Technology;
  hero: {
    eyebrow: string;
    title: ReactNode;
    intro: string;
    startLabel: string;
    discoveryLinks: { label: string; href: string }[];
    notice?: ReactNode;
  };
  entryLabel: string;
  entries: HomeEntry[];
  learningIds: string[];
  topics: HomeTopic[];
  learning: { title: string; description: string };
  search: { label: string; placeholder: string };
  comparison: { title: string; rule: string; href: string };
  demo: HomeDemo;
};
export type HomeMessages = {
  [Key in keyof typeof messages.en]: string;
};
export type HomeConfigFactory = (
  messages: HomeMessages,
  locale: Locale,
  curriculum: CurriculumHome,
) => TechnologyHomeConfig;
