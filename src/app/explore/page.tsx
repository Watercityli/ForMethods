import { Suspense } from "react";
import { HomeExplorer } from "@/components/home-explorer";
import { loadExploreCurriculum } from "@/curriculum/registry";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Explore Python Methods & Data Types",
  description:
    "Interactive method explorer for Python data types including lists, dicts, strings, sets, tuples, and core language concepts.",
  path: "/explore",
});

export default async function Page() {
  const curriculum = await loadExploreCurriculum("python");
  return (
    <Suspense>
      <HomeExplorer curriculum={curriculum} />
    </Suspense>
  );
}
