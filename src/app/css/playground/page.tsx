import { WebPlaygroundPage } from "@/components/web-experience";
import { getPlaygroundExample } from "@/lib/curriculum-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "CSS + HTML Live Playground",
  description:
    "Experiment with modern CSS properties, flexbox, grid, and responsive layouts with an instant sandboxed HTML/CSS preview.",
  path: "/css/playground",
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
  const initialExample = await getPlaygroundExample("css", example, sample);
  return (
    <WebPlaygroundPage
      key={`${example ?? `${comparison}:${side}`}:${sample ?? ""}`}
      technology="css"
      exampleId={example}
      comparison={comparison}
      side={side}
      initialExample={initialExample}
    />
  );
}
