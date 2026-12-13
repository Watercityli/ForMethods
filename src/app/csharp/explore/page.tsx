import { Suspense } from "react";
import { CurriculumExplore } from "@/components/curriculum-explore";
import { loadExploreCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore C# APIs & Topics",
  description:
    "Search and filter C# and .NET 10 APIs, LINQ operators, collections, and guided lessons with runnable examples.",
  path: "/csharp/explore",
});

export default async function Page() {
  const curriculum = await loadExploreCurriculum("csharp");
  return (
    <Suspense>
      <CurriculumExplore curriculum={curriculum} />
    </Suspense>
  );
}
