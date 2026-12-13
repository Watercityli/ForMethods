"use client";

import { useCallback, useMemo } from "react";
import { useCodeRunner } from "./useCodeRunner";
import type { InputMode } from "@/lib/runtime/protocol";

export type JavascriptStatus = "idle" | "running" | "waiting" | "success" | "error" | "stopped" | "timeout";

type Result = {
  stdout: string;
  stderr: string;
  error: string;
  errorLine: number | null;
  runMs?: number;
  truncated: boolean;
  failure?: "source-limit" | "stdin-limit" | "worker-unavailable";
};

const blank: Result = { stdout: "", stderr: "", error: "", errorLine: null, truncated: false };

export function useJavascript() {
  const runner = useCodeRunner("javascript");

  const status: JavascriptStatus =
    runner.status === "running" || runner.status === "loading" || runner.status === "compiling"
      ? "running"
      : runner.status === "waiting"
        ? "waiting"
        : runner.status === "success"
          ? "success"
          : runner.status === "stopped"
            ? "stopped"
            : runner.status === "timeout"
              ? "timeout"
              : runner.status === "idle"
                ? "idle"
                : "error";

  const output = useMemo<Result>(() => {
    if (!runner.result) {
      if (runner.liveOutput.stdout || runner.liveOutput.stderr) {
        return {
          ...blank,
          stdout: runner.liveOutput.stdout,
          stderr: runner.liveOutput.stderr,
        };
      }
      return blank;
    }
    const failure =
      runner.result.failure === "source-limit" ||
      runner.result.failure === "stdin-limit" ||
      runner.result.failure === "worker-unavailable"
        ? runner.result.failure
        : undefined;
    return {
      stdout: runner.result.stdout,
      stderr: runner.result.stderr,
      error: runner.result.error,
      errorLine: runner.result.errorLine,
      runMs: runner.result.runMs,
      truncated: runner.result.truncated,
      failure,
    };
  }, [runner.result, runner.liveOutput]);

  const run = useCallback(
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
    transcript: runner.transcript,
    submitInput: runner.submitInput,
    waitExpired: runner.waitExpired,
    run,
    runOnce: runner.runOnce,
    stop: runner.stop,
    clear: runner.clear,
    isRunning: runner.isBusy,
  };
}
