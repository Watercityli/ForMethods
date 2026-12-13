"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { ExecutePractice, ExecutionOutcome } from "@/lib/practice/types";

export type PlaygroundControl = {
  stopActive: () => void;
  execute: ExecutePractice;
  /** Direct imperative Promise runner without React-effect polling races. */
  runOnce: (code: string, input: string, signal?: AbortSignal, completionSuffix?: string) => Promise<ExecutionOutcome>;
};

export type PlaygroundSnapshot = { busy: boolean; result: object | null; outcome?: ExecutionOutcome };

export type ImperativePlaygroundBridge = {
  runOnce: (code: string, input: string, signal?: AbortSignal, completionSuffix?: string) => Promise<ExecutionOutcome>;
  beforeExecute?: () => void;
};

/**
 * Connects a mounted sandbox runtime to lesson actions and PracticeCheck.
 * Prefer passing `imperative` (direct Promise execution with zero React-effect races);
 * legacy `bridge` snapshot mode remains supported for backward compatibility.
 */
export function usePlaygroundControl(
  controlRef: RefObject<PlaygroundControl | null> | undefined,
  busy: boolean,
  stop: () => void,
  bridge?:
    | ImperativePlaygroundBridge
    | { snapshot: PlaygroundSnapshot; run: (code: string, input: string) => void },
) {
  const [completionSuffix, setCompletionSuffix] = useState<string>();
  const busyRef = useRef(busy);
  const stopRef = useRef(stop);
  const bridgeRef = useRef(bridge);
  const activeAbortRef = useRef<AbortController | null>(null);
  const legacyPending = useRef<{ baseline: object | null; seenBusy: boolean; settle: (outcome: ExecutionOutcome) => void } | null>(null);

  useEffect(() => {
    busyRef.current = busy;
    stopRef.current = stop;
    bridgeRef.current = bridge;
  });

  // Legacy snapshot bridge fallback (if any caller still passes { snapshot, run }).
  useEffect(() => {
    const task = legacyPending.current;
    if (!task || !bridge || "runOnce" in bridge) return;
    const snapshot = bridge.snapshot;
    if (snapshot.busy) task.seenBusy = true;
    if (!snapshot.busy && snapshot.outcome && (task.seenBusy || snapshot.result !== task.baseline)) {
      task.settle(snapshot.outcome);
    }
  }, [bridge]);

  useEffect(() => () => {
    activeAbortRef.current?.abort();
    legacyPending.current?.settle({ status: "cancelled", stdout: "" });
  }, []);

  useEffect(() => {
    if (!controlRef) return;

    const runOnce = (
      code: string,
      input: string,
      signal?: AbortSignal,
      suffix?: string,
    ): Promise<ExecutionOutcome> => {
      const currentBridge = bridgeRef.current;
      if (!currentBridge || signal?.aborted) {
        return Promise.resolve({ status: "cancelled", stdout: "" });
      }
      if ("runOnce" in currentBridge) {
        const localAbort = new AbortController();
        activeAbortRef.current = localAbort;
        const onExternalAbort = () => localAbort.abort();
        signal?.addEventListener("abort", onExternalAbort, { once: true });
        setCompletionSuffix(suffix);
        currentBridge.beforeExecute?.();
        const cleanup = () => {
          signal?.removeEventListener("abort", onExternalAbort);
          if (activeAbortRef.current === localAbort) activeAbortRef.current = null;
        };
        return currentBridge.runOnce(code, input, localAbort.signal, suffix).then(
          (outcome) => {
            cleanup();
            return outcome;
          },
          (error) => {
            cleanup();
            throw error;
          },
        );
      }

      // Legacy fallback path
      return new Promise<ExecutionOutcome>((resolve) => {
        if (busyRef.current || signal?.aborted || legacyPending.current) {
          resolve({ status: "cancelled", stdout: "" });
          return;
        }
        const abort = () => {
          stopRef.current();
          task.settle({ status: "cancelled", stdout: "" });
        };
        const task = {
          baseline: currentBridge.snapshot.result,
          seenBusy: false,
          settle: (outcome: ExecutionOutcome) => {
            if (legacyPending.current !== task) return;
            legacyPending.current = null;
            signal?.removeEventListener("abort", abort);
            resolve(outcome);
          },
        };
        legacyPending.current = task;
        signal?.addEventListener("abort", abort, { once: true });
        setCompletionSuffix(suffix);
        currentBridge.run(code, input);
      });
    };

    const handle: PlaygroundControl = {
      stopActive: () => {
        activeAbortRef.current?.abort();
        activeAbortRef.current = null;
        legacyPending.current?.settle({ status: "cancelled", stdout: "" });
        if (busyRef.current) stopRef.current();
      },
      execute: (code, input, signal, suffix) => runOnce(code, input, signal, suffix),
      runOnce,
    };

    controlRef.current = handle;
    return () => {
      if (controlRef.current === handle) controlRef.current = null;
    };
  }, [controlRef]);

  return {
    visibleStdout: (stdout: string) =>
      completionSuffix && stdout.endsWith(completionSuffix)
        ? stdout.slice(0, -completionSuffix.length)
        : stdout,
    clearCheckOutput: () => setCompletionSuffix(undefined),
  };
}
