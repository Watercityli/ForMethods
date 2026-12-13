import { CsharpPlayground } from "@/components/csharp-experience";
import { getPlaygroundExample } from "@/lib/curriculum-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "C# Playground · .NET 10",
  description:
    "Compile and execute C# 14 and .NET 10 code directly in your browser with Roslyn diagnostics and zero setup.",
  path: "/csharp/playground",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ example?: string; sample?: string }>;
}) {
  const params = await searchParams;
  const initialExample = await getPlaygroundExample(
    "csharp",
    params.example,
    params.sample,
  );
  return (
    <CsharpPlayground
      key={`${initialExample?.topic.id}:${initialExample?.example.id}`}
      initialExample={initialExample}
    />
  );
}
