"use client";

import { useCallback, useMemo } from "react";
import { useCodeRunner } from "./useCodeRunner";
import type { InputMode, RuntimeStatus, TerminalEntry } from "@/lib/runtime/protocol";

export type CppStatus = RuntimeStatus;

export type CppResult = {
  stdout: string;
  stderr: string;
  diagnostics?: string;
  error?: string;
  errorLine?: number | null;
  exitCode?: number;
  compileMs?: number;
  runMs?: number;
  waitedMs?: number;
  truncated?: boolean;
};

export function useCppRuntime() {
  const runner = useCodeRunner("cpp");

  const result = useMemo<CppResult | null>(() => {
    if (!runner.result) {
      if (runner.liveOutput.stdout || runner.liveOutput.stderr) {
        return {
          stdout: runner.liveOutput.stdout,
          stderr: runner.liveOutput.stderr,
        };
      }
      return null;
    }
    const mappedError =
      runner.result.failure === "protocol-mismatch"
        ? "CPP_PROTOCOL_MISMATCH"
        : runner.result.failure === "live-unavailable"
          ? "CPP_LIVE_UNAVAILABLE"
          : runner.result.error || undefined;
    return {
      stdout: runner.result.stdout,
      stderr: runner.result.stderr,
      diagnostics: runner.result.diagnostics || undefined,
      error: mappedError,
      errorLine: runner.result.errorLine,
      exitCode: runner.result.exitCode ?? undefined,
      compileMs: runner.result.compileMs,
      runMs: runner.result.runMs,
      waitedMs: runner.result.waitedMs,
      truncated: runner.result.truncated,
    };
  }, [runner.result, runner.liveOutput]);

  const run = useCallback(
    (code: string, stdin = "", mode: InputMode = "interactive") => {
      void runner.run(code, stdin, mode);
    },
    [runner],
  );

  return {
    status: runner.status,
    result,
    rawResult: runner.result,
    run,
    runOnce: runner.runOnce,
    stop: runner.stop,
    clear: runner.clear,
    transcript: runner.transcript as TerminalEntry[],
    submitInput: runner.submitInput,
    waitExpired: runner.waitExpired,
    timeoutPhase: runner.timeoutPhase,
    isBusy: runner.isBusy,
  };
}
