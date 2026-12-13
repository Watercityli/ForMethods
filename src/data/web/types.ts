import { type Bilingual } from "@/lib/reference";
import type { WebTechnology } from "@/lib/technologies";
export type WebExample = { html: string; css: string };
export type WebEntry = WebExample & {
  id: string;
  language: WebTechnology;
  category: string;
  slug: string;
  title: string;
  summary: Bilingual;
  syntax: string;
  facts: { label: Bilingual; text: Bilingual }[];
  gotchas: Bilingual;
  related: string[];
  aliases: string[];
  source: string;
};
export type WebCategory = { id: string; name: Bilingual; summary: Bilingual };
export function searchWeb(entries: WebEntry[], query: string) {
  const normalize = (value: string) =>
    value
      .toLocaleLowerCase("tr")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ı/g, "i");
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const haystack = normalize(
      [
        entry.title,
        entry.category,
        entry.syntax,
        entry.summary.en,
        entry.summary.tr,
        ...entry.aliases,
      ].join(" "),
    );
    return tokens.every((token) => haystack.includes(token));
  });
}
export const starterHtml =
  '<main class="card">\n  <h1>Hello, ForMethods</h1>\n  <p>Edit the HTML and CSS to see the preview update.</p>\n  <button type="button">Explore</button>\n</main>';
export const starterCss =
  ".card {\n  max-width: 32rem;\n  margin: 3rem auto;\n  padding: 2rem;\n  border: 1px solid #c8d6cd;\n  border-radius: 1rem;\n  font-family: system-ui, sans-serif;\n}\n\nbutton {\n  padding: 0.75rem 1rem;\n  background: #285943;\n  color: white;\n  border: 0;\n  border-radius: 0.5rem;\n}";
