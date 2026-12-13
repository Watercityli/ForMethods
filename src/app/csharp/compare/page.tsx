import { CsharpCompare } from "@/components/csharp-experience";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Compare C# APIs",
  description:
    "Compare similar C# and .NET 10 methods, LINQ queries, and collection behaviors side-by-side with runnable examples.",
  path: "/csharp/compare",
});

export default function Page() {
  return <CsharpCompare />;
}
