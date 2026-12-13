import { loadCurriculum, getLearningContext } from "@/curriculum/registry";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CPP_ENTRIES, getCppEntry } from "@/data/cpp/catalog";
import { CppReference } from "@/components/cpp-experience";
import {
  buildNotFoundMetadata,
  buildPageMetadata,
  buildTechArticleJsonLd,
  serializeJsonLd,
} from "@/lib/seo";

type Props = { params: Promise<{ category: string; slug: string }> };

export function generateStaticParams() {
  return CPP_ENTRIES.map(({ category, slug }) => ({ category, slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const entry = getCppEntry(category, slug);
  if (!entry) return buildNotFoundMetadata("API not found");
  const title = `${entry.title} — C++20 Reference`;
  const desc =
    entry.summary.en ||
    `C++20 Standard Library reference and examples for ${entry.title}.`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: desc,
    path: `/cpp/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    type: "article",
    twitterCard: "summary",
  });
}

export default async function Page({ params }: Props) {
  const { category, slug } = await params;
  const entry = getCppEntry(category, slug);
  if (!entry) notFound();
  const curriculum = await loadCurriculum("cpp");
  const context = getLearningContext(curriculum, entry.id);
  if (!context) notFound();

  const jsonLd = buildTechArticleJsonLd({
    headline: `${entry.title} C++20 Reference`,
    description: entry.summary.en,
    path: `/cpp/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`,
    language: "C++",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <CppReference entry={entry} context={context} />
    </>
  );
}
