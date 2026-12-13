import { JavascriptCompare } from "@/components/javascript-experience";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Compare JavaScript APIs",
  description:
    "Compare similar JavaScript ES2024 array, string, and object methods side-by-side with runnable examples.",
  path: "/javascript/compare",
});

export default function Page() {
  return <JavascriptCompare />;
}
