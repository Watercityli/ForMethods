import { JavascriptPlayground } from "@/components/javascript-experience";
import { getPlaygroundExample } from "@/lib/curriculum-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "JavaScript Playground · ES2024",
  description:
    "Run and test modern JavaScript ES2024 snippets in an isolated in-browser Web Worker sandbox with live console output.",
  path: "/javascript/playground",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ example?: string; sample?: string }>;
}) {
  const params = await searchParams;
  const initialExample = await getPlaygroundExample(
    "javascript",
    params.example,
    params.sample,
  );
  return (
    <JavascriptPlayground
      key={`${initialExample?.topic.id}:${initialExample?.example.id}`}
      initialExample={initialExample}
    />
  );
}
