import type { OutputCheck, OutputPolicy } from "./types";

export const ordinaryOutput: OutputPolicy = { lineEndings: "lf", finalNewline: "optional-one" };
export function normalizeOutput(value: string, policy = ordinaryOutput): string {
  const normalized = policy.lineEndings === "lf" ? value.replaceAll("\r\n", "\n") : value;
  return policy.finalNewline === "optional-one" && normalized.endsWith("\n") ? normalized.slice(0, -1) : normalized;
}
export function outputMatches(actual: string, expected: string, policy = ordinaryOutput): boolean {
  return normalizeOutput(actual, policy) === normalizeOutput(expected, policy);
}
export function matchesCheck(actual: string, check: OutputCheck): boolean {
  return outputMatches(actual, check.expected, check.policy);
}
