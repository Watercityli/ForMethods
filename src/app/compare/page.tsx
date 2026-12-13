import { ComparisonPage } from "@/components/comparison-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Compare Python Methods & Behaviors",
  description:
    "Compare similar Python methods side-by-side with runnable code examples to choose the right approach.",
  path: "/compare",
});

export default function Page() {
  return <ComparisonPage />;
}
