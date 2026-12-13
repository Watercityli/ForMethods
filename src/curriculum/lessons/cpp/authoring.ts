import { bi, type Bilingual } from "@/lib/reference";
import type { CurriculumExample, CurriculumLesson } from "../../types";

/** Editorial helpers only; lesson prose is supplied explicitly by each module. */
export { bi };
export interface CppLessonSpec extends Omit<CurriculumLesson, "id" | "technology" | "type" | "order" | "prerequisites" | "related"> {
  requires: string[];
  links?: string[];
}
export function program(body: string, headers: string[] = [], declarations = "", useStdNamespace = true) {
  const includes = [...new Set(["iostream", ...headers])].map(header => `#include <${header}>`).join("\n");
  const namespaceLine = useStdNamespace ? "\nusing namespace std;" : "";
  const declBlock = declarations ? `\n\n${declarations}` : "";
  const bodyLines = body ? `${body.split("\n").map(line => `    ${line}`).join("\n")}\n` : "";
  return `${includes}${namespaceLine}${declBlock}\n\nint main() {\n${bodyLines}    return 0;\n}`;
}
export function sample(title: Bilingual, explanation: Bilingual, code: string, output?: string, options: Pick<CurriculumExample, "stdin" | "expectedBehavior" | "executionScope"> & { executable?: boolean } = {}): CurriculumExample {
  return { id: "example", title, explanation, code, runtime: "clang-wasi", executable: options.executable ?? true,
    ...(output === undefined ? {} : { expectedOutput: { kind: "stdout", value: output } }), ...options };
}
export function practice(prompt: Bilingual, hint: Bilingual, code: string, solution: string, expectedOutput: string, stdin?: string): NonNullable<CurriculumLesson["practice"]> {
  return { prompt, hint, code, solution, expectedOutput, ...(stdin === undefined ? {} : { stdin }) };
}
export const hostOnly = {
  executable: false, executionScope: "host-dependent" as const,
  expectedBehavior: bi("Read-only here: use a local C++20 toolchain for this host-dependent example. The browser sandbox does not provide this capability.", "Burada salt okunur: ana bilgisayar özelliği gerektiren bu örnek için yerel C++20 araç zinciri kullanın. Tarayıcı yalıtımı bu yeteneği sağlamaz."),
};
