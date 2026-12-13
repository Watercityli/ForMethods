export const technologies = {
  python: {
    id: "python",
    group: "programming",
    label: "Python",
    standard: "Python 3.12",
    prefix: "",
    referencePrefix: "/methods",
    reference: "https://docs.python.org/3.12/library/stdtypes.html",
    runtime: "pyodide",
    contentLocales: ["en", "tr", "de", "fr", "es"],
  },
  cpp: {
    id: "cpp",
    group: "programming",
    label: "C++",
    standard: "C++20",
    prefix: "/cpp",
    referencePrefix: "/cpp",
    reference: "https://timsong-cpp.github.io/cppwp/n4861/",
    runtime: "clang-wasi",
    contentLocales: ["en", "tr"],
  },
  javascript: {
    id: "javascript",
    group: "programming",
    label: "JavaScript",
    standard: "ES2024",
    prefix: "/javascript",
    referencePrefix: "/javascript",
    reference: "https://tc39.es/ecma262/2024/",
    runtime: "native-worker",
    contentLocales: ["en", "tr"],
  },
  csharp: {
    id: "csharp",
    group: "programming",
    label: "C#",
    standard: ".NET 10",
    prefix: "/csharp",
    referencePrefix: "/csharp",
    reference: "https://learn.microsoft.com/en-us/dotnet/api/?view=net-10.0",
    runtime: "dotnet-roslyn",
    contentLocales: ["en", "tr"],
  },
  html: {
    id: "html",
    group: "web",
    label: "HTML",
    standard: "Living Standard",
    prefix: "/html",
    referencePrefix: "/html",
    reference: "https://html.spec.whatwg.org/",
    runtime: "web-preview",
    contentLocales: ["en", "tr"],
  },
  css: {
    id: "css",
    group: "web",
    label: "CSS",
    standard: "Modern CSS",
    prefix: "/css",
    referencePrefix: "/css",
    reference: "https://www.w3.org/Style/CSS/",
    runtime: "web-preview",
    contentLocales: ["en", "tr"],
  },
} as const;
export type Technology = keyof typeof technologies;
export type WebTechnology = "html" | "css";
export type ProgrammingTechnology = Exclude<Technology, WebTechnology>;
export function isTechnology(value: unknown): value is Technology {
  return typeof value === "string" && Object.hasOwn(technologies, value);
}
export function technologyRoute(technology: Technology, page = "") {
  return `${technologies[technology].prefix}${page ? `/${page}` : ""}` || "/";
}
export function technologyFromPath(path: string): Technology | undefined {
  if (path === "/") return undefined;
  return (
    Object.values(technologies).find(
      ({ prefix }) =>
        prefix && (path === prefix || path.startsWith(`${prefix}/`)),
    )?.id ?? "python"
  );
}
// Python's legacy IDs and the persisted preferences schema remain unchanged.
export function entryTechnology(id: string): Technology {
  const prefix = id.split(":")[0];
  return isTechnology(prefix) ? prefix : "python";
}
