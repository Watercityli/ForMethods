import { WebPlaygroundPage } from "@/components/web-experience";
import { getPlaygroundExample } from "@/lib/curriculum-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "HTML + CSS Live Playground",
  description:
    "Interactive HTML and CSS live preview sandbox. Edit markup and styles side-by-side in an isolated browser preview.",
  path: "/html/playground",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    example?: string;
    comparison?: string;
    side?: string;
    sample?: string;
  }>;
}) {
  const { example, comparison, side, sample } = await searchParams;
  const initialExample = await getPlaygroundExample("html", example, sample);
  return (
    <WebPlaygroundPage
      key={`${example ?? `${comparison}:${side}`}:${sample ?? ""}`}
      technology="html"
      exampleId={example}
      comparison={comparison}
      side={side}
      initialExample={initialExample}
    />
  );
}
