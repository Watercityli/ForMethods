import { loadCurriculum, getLearningContext } from "@/curriculum/registry";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CS_ENTRIES, getCsharpEntry } from "@/data/csharp/catalog";
import { CsharpReference } from "@/components/csharp-experience";
import {
  buildNotFoundMetadata,
  buildPageMetadata,
  buildTechArticleJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

type Props = { params: Promise<{ category: string; slug: string }> };

export function generateStaticParams() {
  return CS_ENTRIES.map(({ category, slug }) => ({ category, slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const entry = getCsharpEntry(category, slug);
  if (!entry) return buildNotFoundMetadata("API not found");
  const title = `${entry.title} — C# Reference`;
  const desc =
    entry.summary.en ||
    `C# and .NET reference with code examples for ${entry.title}.`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: desc,
    path: `/csharp/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    type: "article",
    twitterCard: "summary",
  });
}

export default async function Page({ params }: Props) {
  const { category, slug } = await params;
  const entry = getCsharpEntry(category, slug);
  if (!entry) notFound();
  const curriculum = await loadCurriculum("csharp");
  const context = getLearningContext(curriculum, entry.id);
  if (!context) notFound();

  const jsonLd = buildTechArticleJsonLd({
    headline: `${entry.title} C# .NET Reference`,
    description: entry.summary.en,
    path: `/csharp/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    language: "C#",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <CsharpReference entry={entry} context={context} />
    </>
  );
}
