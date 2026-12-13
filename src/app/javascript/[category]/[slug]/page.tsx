import { loadCurriculum, getLearningContext } from "@/curriculum/registry";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JS_ENTRIES, getJavascriptEntry } from "@/data/javascript/catalog";
import { JavascriptReference } from "@/components/javascript-experience";
import {
  buildNotFoundMetadata,
  buildPageMetadata,
  buildTechArticleJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

type Props = { params: Promise<{ category: string; slug: string }> };

export function generateStaticParams() {
  return JS_ENTRIES.map(({ category, slug }) => ({ category, slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const entry = getJavascriptEntry(category, slug);
  if (!entry) return buildNotFoundMetadata("API not found");
  const title = `${entry.title} — JavaScript Reference`;
  const desc =
    entry.summary.en ||
    `Interactive reference and code examples for JavaScript ${entry.title}.`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: desc,
    path: `/javascript/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    type: "article",
    twitterCard: "summary",
  });
}

export default async function Page({ params }: Props) {
  const { category, slug } = await params;
  const entry = getJavascriptEntry(category, slug);
  if (!entry) notFound();
  const curriculum = await loadCurriculum("javascript");
  const context = getLearningContext(curriculum, entry.id);
  if (!context) notFound();

  const jsonLd = buildTechArticleJsonLd({
    headline: `${entry.title} JavaScript Reference`,
    description: entry.summary.en,
    path: `/javascript/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    language: "JavaScript",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <JavascriptReference entry={entry} context={context} />
    </>
  );
}
