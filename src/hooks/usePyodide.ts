"use client";

import { useCallback, useMemo } from "react";
import { useCodeRunner } from "./useCodeRunner";
import type { InputMode, TerminalEntry } from "@/lib/runtime/protocol";

export type { InputMode, TerminalEntry };

export interface RunResult {
  stdout: string;
  stderr?: string;
  truncated?: boolean;
  error: string | null;
  errorLine?: number | null;
  returnValue: string | null;
  durationMs: number;
}

export function usePyodide() {
  const runner = useCodeRunner("python");

  const status: "idle" | "loading" | "running" | "waiting" | "stopped" =
    runner.status === "loading" || runner.status === "running" || runner.status === "waiting" || runner.status === "stopped"
      ? runner.status
      : "idle";

  const output = useMemo<RunResult | null>(() => {
    if (!runner.result) return null;
    return {
      stdout: runner.result.stdout,
      stderr: runner.result.stderr,
      truncated: runner.result.truncated,
      error: runner.result.error || null,
      errorLine: runner.result.errorLine,
      returnValue: runner.result.returnValue,
      durationMs: runner.result.runMs ?? 0,
    };
  }, [runner.result]);

  const runCode = useCallback(
    (code: string, stdin = "", mode: InputMode = "predefined") => {
      void runner.run(code, stdin, mode);
    },
    [runner],
  );

  return {
    status,
     rawStatus: runner.status,
    output,
    result: runner.result,
    loadError: runner.loadError,
    timedOut: runner.status === "timeout",
    timeoutPhase: runner.timeoutPhase,
    waitExpired: runner.waitExpired,
    liveOutput: runner.liveOutput,
    transcript: runner.transcript,
    submitInput: runner.submitInput,
    runCode,
    runOnce: runner.runOnce,
    stop: runner.stop,
    clear: runner.clear,
    isRunning: runner.isBusy,
  };
}
