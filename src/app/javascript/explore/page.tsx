import { Suspense } from "react";
import { CurriculumExplore } from "@/components/curriculum-explore";
import { loadExploreCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore JavaScript APIs & Topics",
  description:
    "Search and filter modern JavaScript ES2024 built-in methods, arrays, strings, objects, promises, and guided lessons.",
  path: "/javascript/explore",
});

export default async function Page() {
  const curriculum = await loadExploreCurriculum("javascript");
  return (
    <Suspense>
      <CurriculumExplore curriculum={curriculum} />
    </Suspense>
  );
}
