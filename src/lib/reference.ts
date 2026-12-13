import {
  technologies,
  type Technology,
} from "./technologies";
export type Bilingual = { en: string; tr: string };
export const bi = (en: string, tr: string): Bilingual => ({ en, tr });
export type ReferenceKind =
  | "member"
  | "algorithm"
  | "free-function"
  | "operator";
export interface ReferenceEntry {
  id: string;
  language: Technology;
  category: string;
  slug: string;
  name: string;
  title: string;
  kind: ReferenceKind;
  header: string;
  signature: string;
  since: string;
  summary: Bilingual;
  usage: Bilingual;
  gotchas: Bilingual;
  complexity: Bilingual;
  invalidation: Bilingual;
  mutates: boolean;
  code: string;
  output: string;
  aliases: string[];
  related: string[];
  source: string;
}
export function referenceHref(
  entry: Pick<ReferenceEntry, "language" | "category" | "slug">,
) {
  return `${technologies[entry.language].referencePrefix}/${entry.category}/${entry.slug}`;
}
