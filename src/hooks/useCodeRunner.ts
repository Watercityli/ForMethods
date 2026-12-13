"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CodeRunner,
  initialRunnerState,
  precompileRuntime,
  stripCompletionSuffix,
  subscribeRuntimeWarmup,
  warmupRuntime,
  type RunOptions,
  type RunnerState,
  type RuntimeWarmupState,
} from "@/lib/runtime/runner";
import { isBusyStatus, type InputMode, type RuntimeLanguage } from "@/lib/runtime/protocol";

export function useCodeRunner(language: RuntimeLanguage) {
  const runnerRef = useRef<CodeRunner | null>(null);
  const [state, setState] = useState<RunnerState>(initialRunnerState);
  const [warmupState, setWarmupState] = useState<RuntimeWarmupState>("cold");

  useEffect(() => {
    const instance = new CodeRunner(language);
    runnerRef.current = instance;
    const unsubscribe = instance.subscribe(setState);
    const unsubscribeWarmup = subscribeRuntimeWarmup(language, setWarmupState);
    warmupRuntime(language);
    return () => {
      unsubscribe();
      unsubscribeWarmup();
      instance.dispose();
      if (runnerRef.current === instance) {
        runnerRef.current = null;
      }
    };
  }, [language]);

  const getRunner = useCallback(() => {
    if (!runnerRef.current) {
      const instance = new CodeRunner(language);
      runnerRef.current = instance;
      instance.subscribe(setState);
    }
    return runnerRef.current;
  }, [language]);

  const run = useCallback(
    (
      code: string,
      stdin = "",
      mode: InputMode = "predefined",
      options?: Omit<RunOptions, "code" | "stdin" | "mode">,
    ) => {
      return getRunner().run({ code, stdin, mode, ...options });
    },
    [getRunner],
  );

  const runOnce = useCallback(
    (code: string, stdin = "", signal?: AbortSignal, completionSuffix?: string) => {
      return getRunner().run({
        code,
        stdin,
        mode: "predefined",
        signal,
        completionSuffix,
      });
    },
    [getRunner],
  );

  const submitInput = useCallback((text: string | null) => {
    return runnerRef.current?.submitInput(text) ?? false;
  }, []);

  const stop = useCallback(() => {
    runnerRef.current?.stop();
  }, []);

  const clear = useCallback(() => {
    runnerRef.current?.clear();
  }, []);

  const clearCheckOutput = useCallback(() => {
    runnerRef.current?.clearCheckSuffix();
  }, []);

  const precompile = useCallback(
    (code: string) => {
      precompileRuntime(language, code);
    },
    [language],
  );

  const visibleStdout = useCallback(
    (stdout: string) => stripCompletionSuffix(stdout, state.completionSuffix),
    [state.completionSuffix],
  );

  return {
    ...state,
    warmupState,
    isDownloading: warmupState === "downloading",
    isWarm: warmupState === "ready",
    isBusy: isBusyStatus(state.status),
    isRunning: isBusyStatus(state.status),
    run,
    runOnce,
    submitInput,
    stop,
    clear,
    clearCheckOutput,
    precompile,
    visibleStdout,
  };
}
