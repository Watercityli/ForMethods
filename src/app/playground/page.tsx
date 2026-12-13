import { Suspense } from "react";
import { PlaygroundPage } from "@/components/playground-page";
import { getPlaygroundExample } from "@/lib/curriculum-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Interactive Python Code Playground",
  description:
    "Free in-browser Python coding sandbox with no installation required. Test code snippets and algorithms instantly.",
  path: "/playground",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ example?: string; sample?: string }>;
}) {
  const params = await searchParams;
  const initialExample = await getPlaygroundExample(
    "python",
    params.example,
    params.sample,
  );

  return (
    <Suspense>
      <PlaygroundPage
        key={`${initialExample?.topic.id}:${initialExample?.example.id}`}
        initialExample={initialExample}
      />
    </Suspense>
  );
}
