import type { Technology } from "@/lib/technologies";

export type OutputPolicy = { lineEndings: "lf" | "exact"; finalNewline: "optional-one" | "exact" };
export type OutputCheck = { expected: string; policy?: OutputPolicy };
export type PracticeContract = { version: 1 } & (
  | { kind: "output"; output: OutputCheck }
  | { kind: "function"; name: string; cases: { args: number[]; expected: number }[]; output: OutputCheck; silentCalls?: boolean }
  /** Trusted, authored Boolean probes run inside the existing language Worker only. */
  | { kind: "behavior"; checks: { label: { en: string; tr: string }; expression: string; raises?: "ValueError" | "TypeError" | "IndexError" }[]; output?: OutputCheck }
  | { kind: "stdin"; cases: { input: string; output: OutputCheck }[] }
  | { kind: "python-print-arguments"; output: OutputCheck }
  | { kind: "html-label"; id: string; name: string; text: string }
  | { kind: "html-dom"; checks: { selector: string; count?: number; text?: string | string[]; attributes?: Record<string, string>; absentAttributes?: string[]; after?: string; withinSectionOf?: string }[] }
  | { kind: "css-declarations"; html: string; targets: { selector: string; properties: Record<string, string> }[] }
  | { kind: "css-heading-color"; color: string; html: string }
  | { kind: "preview-checks"; html?: string; checks: import("@/curriculum/types").CurriculumPreviewCheck[] }
  | { kind: "manual"; output?: OutputCheck }
);
export type PracticeStatus = "not-attempted" | "running" | "passed" | "failed" | "execution-error" | "cancelled" | "unsupported";
export type PracticeResult = { status: PracticeStatus; message?: { en: string; tr: string }; expected?: string; actual?: string };
export type ExecutionOutcome = { status: "success" | "error" | "cancelled"; stdout: string; stderr?: string; error?: string; truncated?: boolean };
export type ExecutePractice = (code: string, input: string, signal: AbortSignal, completionSuffix?: string) => Promise<ExecutionOutcome>;
export type PracticeSubmission = { technology: Technology; lessonId: string; code: string; stdin: string; html: string; css: string };
