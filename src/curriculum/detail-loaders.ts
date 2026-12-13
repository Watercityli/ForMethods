import { entryTechnology } from "@/lib/technologies";
import { bi } from "@/lib/reference";
import { loadCurriculum } from "./registry";
import type { CurriculumDetail, CurriculumExample } from "./types";

/** Loaded only by a detail route or an explicit Example → Playground action. */
export async function getTopicDetail(id: string): Promise<CurriculumDetail | undefined> {
  const technology = entryTechnology(id);
  const topic = (await loadCurriculum(technology)).topics.find((item) => item.id === id);
  if (!topic) return undefined;
  if (topic.contentSource === "lesson") {
    const lessons = technology === "python"
      ? (await import("./lessons/python")).PYTHON_LESSONS
      : technology === "javascript" ? (await import("./lessons/javascript")).JAVASCRIPT_LESSONS
      : technology === "cpp" ? (await import("./lessons/cpp")).CPP_LESSONS
      : technology === "csharp" ? (await import("./lessons/csharp")).CSHARP_LESSONS
      : technology === "html" ? (await import("./lessons/html")).HTML_LESSONS
      : technology === "css" ? (await import("./lessons/css")).CSS_LESSONS : [];
    const lesson = lessons.find((item) => item.id === id);
    return lesson ? { topicId: id, explanation: lesson.what, syntax: lesson.syntax,
      commonMistakes: lesson.commonMistakes, examples: lesson.examples, lesson } : undefined;
  }
  if (technology === "python") {
    const entry = (await import("@/data/methods/index")).METHODS.find((item) => item.id === id);
    if (!entry) return undefined;
    const examples: CurriculumExample[] = (entry.examples?.length ? entry.examples : [{ label: entry.name, code: entry.defaultCode,
      explanation: entry.description ?? entry.summary, tr: { label: entry.name, explanation: entry.tr!.description } }]).map((example, index) => ({
      id: `example-${index}`, title: bi(example.label, example.tr?.label ?? example.label),
      explanation: bi(example.explanation ?? entry.description ?? entry.summary, example.tr?.explanation ?? entry.tr!.description),
      code: example.code, runtime: "pyodide", executable: true,
    }));
    return { topicId: id, explanation: bi(entry.description ?? entry.summary, entry.tr!.description), syntax: entry.signature,
      commonMistakes: entry.gotchas.map((gotcha, index) => bi(gotcha, entry.tr!.gotchas[index] ?? entry.tr!.gotchas[0])), examples };
  }
  if (technology === "cpp") {
    const entry = (await import("@/data/cpp/catalog")).CPP_ENTRIES.find((item) => item.id === id);
    return entry ? { topicId: id, explanation: bi(`${entry.summary.en}\n\n${entry.usage.en}`, `${entry.summary.tr}\n\n${entry.usage.tr}`), syntax: entry.signature, commonMistakes: [entry.gotchas], examples: [{
      id: "example-0", title: entry.summary, explanation: entry.usage, code: entry.code, runtime: "clang-wasi", executable: true,
      expectedOutput: { kind: "stdout", value: entry.output },
    }] } : undefined;
  }
  if (technology === "javascript" || technology === "csharp") {
    const entries = technology === "javascript" ? (await import("@/data/javascript/catalog")).JS_ENTRIES : (await import("@/data/csharp/catalog")).CS_ENTRIES;
    const entry = entries.find((item) => item.id === id);
    return entry ? { topicId: id, explanation: entry.description, syntax: entry.signature, commonMistakes: [entry.gotchas], examples: [{
      id: "example-0", title: entry.summary, explanation: entry.description, code: entry.code,
      runtime: technology === "javascript" ? "native-worker" : "dotnet-roslyn", executable: true,
      expectedOutput: { kind: "stdout", value: entry.output },
    }] } : undefined;
  }
  const entries = technology === "html" ? (await import("@/data/web/html")).HTML_ENTRIES : (await import("@/data/web/css")).CSS_ENTRIES;
  const entry = entries.find((item) => item.id === id);
  return entry ? { topicId: id, explanation: bi(entry.facts.map((fact) => fact.text.en).join("\n\n"), entry.facts.map((fact) => fact.text.tr).join("\n\n")),
    syntax: entry.syntax, commonMistakes: [entry.gotchas], examples: [{ id: "example-0", title: entry.summary,
      explanation: entry.summary, code: technology === "html" ? entry.html : entry.css, html: entry.html, css: entry.css,
      runtime: "web-preview", executable: true }] } : undefined;
}
