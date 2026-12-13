import { Suspense } from "react";
import { CurriculumExplore } from "@/components/curriculum-explore";
import { loadExploreCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore C++20 APIs & Topics",
  description:
    "Search and filter C++20 standard library containers, algorithms, and guided lessons with runnable in-browser examples.",
  path: "/cpp/explore",
});

export default async function Page() {
  const curriculum = await loadExploreCurriculum("cpp");
  return (
    <Suspense>
      <CurriculumExplore curriculum={curriculum} />
    </Suspense>
  );
}
