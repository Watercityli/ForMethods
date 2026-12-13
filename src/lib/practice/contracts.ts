import type { Technology } from "@/lib/technologies";
import type { PracticeContract } from "./types";
const loaders = {
  python: () => import("./contracts/python"), cpp: () => import("./contracts/cpp"),
  javascript: () => import("./contracts/javascript"), csharp: () => import("./contracts/csharp"),
  html: () => import("./contracts/html"), css: () => import("./contracts/css"),
};
/** Only audited contracts grant completion. Legacy output remains useful without certifying unknown requirements. */
export async function practiceContract(technology: Technology, id: string, expected?: string, explicit?: PracticeContract): Promise<PracticeContract> {
  return explicit ?? (await loaders[technology]()).contracts[id] ?? { version: 1, kind: "manual", output: expected === undefined ? undefined : { expected } };
}
