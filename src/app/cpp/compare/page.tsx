import { CppCompare } from "@/components/cpp-experience";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Compare C++20 APIs & Containers",
  description:
    "Compare similar C++20 standard library methods, containers, and idioms side-by-side with runnable Clang-Wasm examples.",
  path: "/cpp/compare",
});

export default function Page() {
  return <CppCompare />;
}
