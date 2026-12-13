import { Suspense } from "react";
import { CurriculumExplore } from "@/components/curriculum-explore";
import { loadExploreCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore CSS Properties & Selectors",
  description:
    "Search and filter CSS properties, selectors, flexbox and grid layout tools, and guided lessons with live preview.",
  path: "/css/explore",
});

export default async function Page() {
  const curriculum = await loadExploreCurriculum("css");
  return (
    <Suspense>
      <CurriculumExplore curriculum={curriculum} />
    </Suspense>
  );
}
