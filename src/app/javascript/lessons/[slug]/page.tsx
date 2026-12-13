import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCurriculum } from "@/curriculum/registry";
import { getLessonPage } from "@/lib/curriculum-page";
import { CurriculumLessonPage } from "@/components/curriculum-lesson";
import {
  buildLessonJsonLd,
  buildNotFoundMetadata,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const curriculum = await loadCurriculum("javascript");
  return curriculum.topics
    .filter((topic) => topic.contentSource === "lesson")
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getLessonPage("javascript", slug);
  if (!data) return buildNotFoundMetadata("Lesson not found");
  const title = `${data.lesson.title.en} — JavaScript Lesson`;
  return buildPageMetadata({
    title,
    ogTitle: title,
    description: data.lesson.summary.en,
    path: `/javascript/lessons/${encodeURIComponent(slug)}`,
    type: "article",
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const data = await getLessonPage("javascript", slug);
  if (!data) notFound();
  const jsonLd = buildLessonJsonLd({
    headline: `${data.lesson.title.en} — JavaScript Lesson`,
    description: data.lesson.summary.en,
    path: `/javascript/lessons/${encodeURIComponent(slug)}`,
    language: "JavaScript",
    difficulty: data.lesson.difficulty,
  });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <CurriculumLessonPage {...data} />
    </>
  );
}
