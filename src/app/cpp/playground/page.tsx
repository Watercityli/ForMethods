import { CppPlayground } from "@/components/cpp-experience";
import { getPlaygroundExample } from "@/lib/curriculum-page";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "C++20 Playground",
  description:
    "Compile and run modern C++20 programs directly in your browser using a self-hosted Clang and WASI WebAssembly toolchain.",
  path: "/cpp/playground",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ example?: string; sample?: string }>;
}) {
  const params = await searchParams;
  const initialExample = await getPlaygroundExample(
    "cpp",
    params.example,
    params.sample,
  );
  return (
    <CppPlayground
      key={`${initialExample?.topic.id}:${initialExample?.example.id}`}
      initialExample={initialExample}
    />
  );
}
