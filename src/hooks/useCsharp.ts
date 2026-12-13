"use client";

import { useCallback, useMemo } from "react";
import { useCodeRunner } from "./useCodeRunner";
import { RUNTIME_LIMITS } from "@/lib/runtime/protocol";

export type CsharpStatus =
  | "idle"
  | "loading"
  | "compiling"
  | "running"
  | "success"
  | "error"
  | "stopped"
  | "timeout";

type Result = {
  stdout: string;
  stderr: string;
  diagnostics: string;
  error: string;
  errorLine: number | null;
  compileMs?: number;
  runMs?: number;
  compiled: boolean;
  truncated: boolean;
  failure?: "limit" | "worker";
};

const blank: Result = {
  stdout: "",
  stderr: "",
  diagnostics: "",
  error: "",
  errorLine: null,
  compiled: false,
  truncated: false,
};

export const csharpLimits = {
  loading: RUNTIME_LIMITS.loadingMs,
  compiling: RUNTIME_LIMITS.compilingMs,
  running: RUNTIME_LIMITS.runningMs,
  source: RUNTIME_LIMITS.maxSourceChars,
  input: RUNTIME_LIMITS.maxStdinChars,
} as const;

export function useCsharp() {
  const runner = useCodeRunner("csharp");

  const status: CsharpStatus =
    runner.status === "idle" ||
    runner.status === "loading" ||
    runner.status === "compiling" ||
    runner.status === "running" ||
    runner.status === "stopped" ||
    runner.status === "timeout"
      ? runner.status
      : runner.status === "success" ||
          (runner.status === "output-limit" && runner.result?.compiled && !runner.result?.error)
        ? "success"
        : "error";

  const output = useMemo<Result>(() => {
    if (!runner.result) {
      if (runner.liveOutput.stdout || runner.liveOutput.stderr) {
        return {
          ...blank,
          stdout: runner.liveOutput.stdout,
          stderr: runner.liveOutput.stderr,
          compiled: true,
        };
      }
      return blank;
    }
    const failure =
      runner.result.failure === "source-limit" || runner.result.failure === "stdin-limit"
        ? ("limit" as const)
        : runner.result.failure === "worker-unavailable" || runner.result.status === "load-error"
          ? ("worker" as const)
          : undefined;
    return {
      stdout: runner.result.stdout,
      stderr: runner.result.stderr,
      diagnostics: runner.result.diagnostics,
      error: runner.result.error,
      errorLine: runner.result.errorLine,
      compileMs: runner.result.compileMs,
      runMs: runner.result.runMs,
      compiled: Boolean(runner.result.compiled),
      truncated: runner.result.truncated,
      failure,
    };
  }, [runner.result, runner.liveOutput]);

  const run = useCallback(
    (code: string, input = "") => {
      void runner.run(code, input, "predefined");
    },
    [runner],
  );

  return {
    status,
    rawStatus: runner.status,
    output,
    result: runner.result,
    timeoutPhase: runner.timeoutPhase ?? "running",
    run,
    runOnce: runner.runOnce,
    stop: runner.stop,
    clear: runner.clear,
    isRunning: runner.isBusy,
  };
}
