import { Suspense } from "react";
import { CurriculumExplore } from "@/components/curriculum-explore";
import { loadExploreCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore HTML Elements & Topics",
  description:
    "Search and filter HTML elements, attributes, form controls, semantic landmarks, and guided lessons with live preview.",
  path: "/html/explore",
});

export default async function Page() {
  const curriculum = await loadExploreCurriculum("html");
  return (
    <Suspense>
      <CurriculumExplore curriculum={curriculum} />
    </Suspense>
  );
}
