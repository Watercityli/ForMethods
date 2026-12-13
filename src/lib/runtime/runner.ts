import { publicPath } from "@/lib/base-path";
import cppWorkerAsset from "@/lib/cpp-worker-asset.json";
import type { ExecutionOutcome } from "@/lib/practice/types";
import {
  HEAVY_WASM_LANGUAGES,
  RUNTIME_LIMITS,
  RUNTIME_PROTOCOL_VERSION,
  parseDiagnostics,
  type InputMode,
  type RuntimeLanguage,
  type RuntimePhase,
  type RuntimeResult,
  type RuntimeStatus,
  type TerminalEntry,
  type WorkerToHostMessage,
} from "./protocol";

export type RuntimeWarmupState = "cold" | "downloading" | "warming" | "ready";

export type RunnerState = {
  status: RuntimeStatus;
  result: RuntimeResult | null;
  liveOutput: { stdout: string; stderr: string };
  transcript: TerminalEntry[];
  timeoutPhase: RuntimePhase | "waiting" | null;
  waitExpired: boolean;
  loadError: boolean;
  lastMode: InputMode;
  completionSuffix?: string;
};

export const initialRunnerState: RunnerState = {
  status: "idle",
  result: null,
  liveOutput: { stdout: "", stderr: "" },
  transcript: [],
  timeoutPhase: null,
  waitExpired: false,
  loadError: false,
  lastMode: "predefined",
};

type PoolSlot = {
  language: RuntimeLanguage;
  worker: Worker;
  status: "downloading" | "warming" | "ready";
  warmRuns: number;
  inUseBy: CodeRunner | null;
  warmupTimer: ReturnType<typeof setTimeout> | null;
  pendingPrecompileCode: string | null;
  lastPrecompiledCode: string | null;
};

// Persistent per-language worker pool shared across sandboxes and route navigations.
// All warmed language workers stay resident in memory so switching languages never re-boots them.
const workerPool = new Map<RuntimeLanguage, PoolSlot>();

const languageSerials: Record<RuntimeLanguage, number> = {
  python: 0,
  javascript: 0,
  cpp: 0,
  csharp: 0,
};

const warmupListeners: Record<RuntimeLanguage, Set<(state: RuntimeWarmupState) => void>> = {
  python: new Set(),
  javascript: new Set(),
  cpp: new Set(),
  csharp: new Set(),
};

function createWorkerFor(language: RuntimeLanguage): Worker {
  switch (language) {
    case "python":
      return new Worker(publicPath("/python-worker.js"), { name: "ForMethods Python" });
    case "javascript":
      return new Worker(publicPath("/javascript-worker.js"), { name: "ForMethods JavaScript" });
    case "cpp":
      return new Worker(publicPath(cppWorkerAsset.path), { name: "ForMethods C++" });
    case "csharp":
      return new Worker(publicPath("/csharp-worker.js"), { type: "module", name: "ForMethods C#" });
  }
}

function activePhaseStatusFor(language: RuntimeLanguage, phase: RuntimePhase): RuntimePhase {
  if (phase !== "loading") return phase;
  return language === "cpp" || language === "csharp" ? "compiling" : "running";
}

export function getRuntimeWarmupState(language: RuntimeLanguage): RuntimeWarmupState {
  return workerPool.get(language)?.status ?? "cold";
}

function notifyWarmup(language: RuntimeLanguage) {
  const state = getRuntimeWarmupState(language);
  for (const listener of warmupListeners[language]) {
    listener(state);
  }
}

export function subscribeRuntimeWarmup(
  language: RuntimeLanguage,
  listener: (state: RuntimeWarmupState) => void,
): () => void {
  warmupListeners[language].add(listener);
  listener(getRuntimeWarmupState(language));
  return () => {
    warmupListeners[language].delete(listener);
  };
}

function destroySlot(slot: PoolSlot) {
  if (slot.warmupTimer !== null) {
    clearTimeout(slot.warmupTimer);
    slot.warmupTimer = null;
  }
  slot.worker.onmessage = null;
  slot.worker.onerror = null;
  slot.worker.terminate();
  slot.inUseBy = null;
  if (workerPool.get(slot.language) === slot) {
    workerPool.delete(slot.language);
    notifyWarmup(slot.language);
  }
}

function attachIdleHandlers(slot: PoolSlot) {
  slot.worker.onmessage = ({ data }: MessageEvent<Record<string, unknown>>) => {
    if (workerPool.get(slot.language) !== slot || slot.inUseBy !== null) return;
    if (!data || typeof data !== "object") return;
    if (data.type === "downloading") {
      if (slot.status !== "ready" && slot.status !== "downloading") {
        slot.status = "downloading";
        notifyWarmup(slot.language);
      }
      return;
    }
    if (data.type === "precompiled") return;
    if (data.type === "ready") {
      if (slot.warmupTimer !== null) {
        clearTimeout(slot.warmupTimer);
        slot.warmupTimer = null;
      }
      if (slot.status !== "ready") {
        slot.status = "ready";
        notifyWarmup(slot.language);
      }
      if (
        slot.language === "cpp" &&
        slot.pendingPrecompileCode &&
        slot.pendingPrecompileCode !== slot.lastPrecompiledCode
      ) {
        const nextCode = slot.pendingPrecompileCode;
        slot.pendingPrecompileCode = null;
        slot.lastPrecompiledCode = nextCode;
        try {
          slot.worker.postMessage({
            type: "precompile",
            protocol: RUNTIME_PROTOCOL_VERSION,
            code: nextCode,
          });
        } catch {
          /* Ignore background precompile post errors. */
        }
      }
      return;
    }
    if (data.type === "warmup-error") {
      destroySlot(slot);
      return;
    }
    // If an idle warming worker replies with a run-only message (e.g. a fault-injection mock
    // that does not implement warmup), evict it so the next explicit Run starts fresh.
    if (
      slot.status !== "ready" &&
      (data.type === "accepted" ||
        data.type === "phase" ||
        data.type === "status" ||
        data.type === "running" ||
        data.type === "waiting" ||
        data.type === "result")
    ) {
      destroySlot(slot);
    }
  };

  slot.worker.onerror = () => {
    if (workerPool.get(slot.language) !== slot || slot.inUseBy !== null) return;
    destroySlot(slot);
  };
}

/**
 * Eagerly spawns and initializes a language worker in the background so compilers are
 * warm and ready before the user clicks Run. Safe and idempotent to call repeatedly.
 */
export function warmupRuntime(language: RuntimeLanguage): void {
  if (typeof window === "undefined" || typeof Worker !== "function") return;
  const existing = workerPool.get(language);
  if (existing) {
    if (
      language === "csharp" &&
      existing.inUseBy === null &&
      existing.warmRuns >= RUNTIME_LIMITS.maxCsharpWarmRuns
    ) {
      destroySlot(existing);
    } else {
      return;
    }
  }

  let worker: Worker;
  try {
    worker = createWorkerFor(language);
  } catch {
    return;
  }

  const slot: PoolSlot = {
    language,
    worker,
    status: "warming",
    warmRuns: 0,
    inUseBy: null,
    warmupTimer: null,
    pendingPrecompileCode: null,
    lastPrecompiledCode: null,
  };
  workerPool.set(language, slot);
  attachIdleHandlers(slot);
  slot.warmupTimer = setTimeout(() => {
    if (workerPool.get(language) === slot && slot.inUseBy === null && slot.status !== "ready") {
      destroySlot(slot);
    }
  }, RUNTIME_LIMITS.loadingMs);
  notifyWarmup(language);

  try {
    worker.postMessage({
      type: "warmup",
      id: languageSerials[language] + 1,
      protocol: RUNTIME_PROTOCOL_VERSION,
    });
  } catch {
    destroySlot(slot);
  }
}

/**
 * Speculatively compiles C++ code in the background while the runtime sits idle so clicking Run executes immediately.
 */
export function precompileRuntime(language: RuntimeLanguage, code: string): void {
  if (language !== "cpp" || typeof window === "undefined" || typeof Worker !== "function") return;
  if (!code.trim() || code.length > RUNTIME_LIMITS.maxSourceChars) return;
  warmupRuntime("cpp");
  const slot = workerPool.get("cpp");
  if (!slot) return;
  if (slot.status === "ready" && slot.inUseBy === null) {
    if (slot.lastPrecompiledCode === code) return;
    slot.lastPrecompiledCode = code;
    slot.pendingPrecompileCode = null;
    try {
      slot.worker.postMessage({
        type: "precompile",
        protocol: RUNTIME_PROTOCOL_VERSION,
        code,
      });
    } catch {
      /* Ignore background precompile post errors. */
    }
  } else {
    slot.pendingPrecompileCode = code;
  }
}

export type RunOptions = {
  code: string;
  stdin?: string;
  mode?: InputMode;
  signal?: AbortSignal;
  completionSuffix?: string;
};

type ActiveRun = {
  id: number;
  mode: InputMode;
  accepted: boolean;
  pendingRequest: number | null;
  inputSize: number;
  inputQueue: string[];
  loadingBudgetMs: number;
  compilingBudgetMs: number;
  runningBudgetMs: number;
  waitingBudgetMs: number;
  phase: RuntimePhase | "waiting";
  maxPhaseRank: number;
  phaseSince: number;
  compileMs?: number;
  completionSuffix?: string;
  signal?: AbortSignal;
  abortHandler?: () => void;
  settle: (outcome: ExecutionOutcome) => void;
};

export class CodeRunner {
  readonly language: RuntimeLanguage;
  private activeSlot: PoolSlot | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private activeRun: ActiveRun | null = null;
  private streams = { stdout: "", stderr: "" };
  private state: RunnerState = { ...initialRunnerState };
  private listeners = new Set<(state: RunnerState) => void>();

  constructor(language: RuntimeLanguage) {
    this.language = language;
  }

  subscribe(listener: (state: RunnerState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): RunnerState {
    return this.state;
  }

  private emit(patch: Partial<RunnerState>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener(this.state);
  }

  private clearTimer() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private destroyActiveSlot() {
    this.clearTimer();
    const slot = this.activeSlot;
    this.activeSlot = null;
    if (slot) {
      destroySlot(slot);
    }
  }

  /** Called by the pool when another heavy-WASM execution preempts this active run. */
  preemptActiveRun() {
    const wasBusy = this.activeRun !== null;
    this.destroyActiveSlot();
    if (wasBusy) {
      this.finishActive({ status: "cancelled", stdout: this.streams.stdout }, "stopped");
    }
  }

  private cleanupSignal(run: ActiveRun) {
    if (run.signal && run.abortHandler) {
      run.signal.removeEventListener("abort", run.abortHandler);
    }
  }

  private finishActive(
    outcome: ExecutionOutcome,
    nextStatus: RuntimeStatus,
    extraPatch?: Partial<RunnerState>,
  ) {
    const run = this.activeRun;
    this.activeRun = null;
    this.clearTimer();
    if (run) {
      this.cleanupSignal(run);
    }
    this.emit({
      status: nextStatus,
      ...extraPatch,
    });
    run?.settle(outcome);
  }

  private armTimer(run: ActiveRun, nextPhase: RuntimePhase | "waiting") {
    this.clearTimer();
    const now = performance.now();
    const elapsed = Math.max(0, now - run.phaseSince);
    if (run.phase === "loading") {
      run.loadingBudgetMs = Math.max(0, run.loadingBudgetMs - elapsed);
    } else if (run.phase === "compiling") {
      run.compilingBudgetMs = Math.max(0, run.compilingBudgetMs - elapsed);
    } else if (run.phase === "running") {
      run.runningBudgetMs = Math.max(0, run.runningBudgetMs - elapsed);
    } else if (run.phase === "waiting") {
      run.waitingBudgetMs = Math.max(0, run.waitingBudgetMs - elapsed);
    }
    const nextRank = nextPhase === "loading" ? 0 : nextPhase === "compiling" ? 1 : 2;
    if (nextRank > run.maxPhaseRank) run.maxPhaseRank = nextRank;
    run.phase = nextPhase;
    run.phaseSince = now;

    const delayMs =
      nextPhase === "loading"
        ? run.loadingBudgetMs
        : nextPhase === "compiling"
          ? run.compilingBudgetMs
          : nextPhase === "waiting"
            ? run.waitingBudgetMs
            : run.runningBudgetMs;

    this.timer = setTimeout(() => {
      if (this.activeRun !== run) return;
      const partialStdout = this.streams.stdout;
      const partialStderr = this.streams.stderr;
      this.destroyActiveSlot();
      const waitExpired = nextPhase === "waiting";
      this.finishActive(
        {
          status: "error",
          stdout: partialStdout,
          stderr: partialStderr,
          error: waitExpired ? "Input waiting limit reached" : `${nextPhase} timeout`,
        },
        "timeout",
        {
          timeoutPhase: nextPhase,
          waitExpired,
          liveOutput: { stdout: partialStdout, stderr: partialStderr },
          result:
            partialStdout || partialStderr
              ? {
                  status: "runtime-error",
                  stdout: partialStdout,
                  stderr: partialStderr,
                  diagnostics: "",
                  diagnosticItems: [],
                  error: "",
                  errorLine: null,
                  returnValue: null,
                  exitCode: null,
                  compileMs: run.compileMs,
                  truncated: false,
                }
              : null,
        },
      );
      // Silently re-warm heavy runtimes from cache after a runtime/compile timeout so recovery is instant.
      if (nextPhase !== "loading" && HEAVY_WASM_LANGUAGES.has(this.language)) {
        warmupRuntime(this.language);
      }
    }, Math.max(0, delayMs));
  }

  private appendStreams(stdout: string, stderr: string) {
    const safeOut = stdout.slice(0, RUNTIME_LIMITS.maxOutputChars);
    const safeErr = stderr.slice(0, RUNTIME_LIMITS.maxOutputChars);
    const additions: TerminalEntry[] = [];
    if (safeOut.length > this.streams.stdout.length) {
      additions.push({ stream: "stdout", text: safeOut.slice(this.streams.stdout.length) });
    }
    if (safeErr.length > this.streams.stderr.length) {
      additions.push({ stream: "stderr", text: safeErr.slice(this.streams.stderr.length) });
    }
    this.streams = { stdout: safeOut, stderr: safeErr };
    const nextTranscript = additions.length ? [...this.state.transcript, ...additions] : this.state.transcript;
    this.emit({
      liveOutput: { stdout: safeOut, stderr: safeErr },
      transcript: nextTranscript,
    });
  }

  run(options: RunOptions): Promise<ExecutionOutcome> {
    if (options.signal?.aborted) {
      return Promise.resolve({ status: "cancelled", stdout: "" });
    }
    if (this.activeRun) {
      return Promise.resolve({ status: "cancelled", stdout: "" });
    }

    const code = options.code;
    const mode: InputMode = options.mode ?? "predefined";
    const stdin = mode === "predefined" ? (options.stdin ?? "") : "";

    this.streams = { stdout: "", stderr: "" };

    if (code.length > RUNTIME_LIMITS.maxSourceChars) {
      const result: RuntimeResult = {
        status: "runtime-error",
        stdout: "",
        stderr: "",
        diagnostics: "",
        diagnosticItems: [],
        error: "",
        errorLine: null,
        returnValue: null,
        exitCode: null,
        truncated: false,
        failure: "source-limit",
      };
      this.emit({
        status: "runtime-error",
        result,
        liveOutput: { stdout: "", stderr: "" },
        transcript: [],
        timeoutPhase: null,
        waitExpired: false,
        loadError: false,
        lastMode: mode,
        completionSuffix: options.completionSuffix,
      });
      return Promise.resolve({ status: "error", stdout: "", error: "Source exceeds limit" });
    }

    if (stdin.length > RUNTIME_LIMITS.maxStdinChars) {
      const result: RuntimeResult = {
        status: "runtime-error",
        stdout: "",
        stderr: "",
        diagnostics: "",
        diagnosticItems: [],
        error: "",
        errorLine: null,
        returnValue: null,
        exitCode: null,
        truncated: false,
        failure: "stdin-limit",
      };
      this.emit({
        status: "runtime-error",
        result,
        liveOutput: { stdout: "", stderr: "" },
        transcript: [],
        timeoutPhase: null,
        waitExpired: false,
        loadError: false,
        lastMode: mode,
        completionSuffix: options.completionSuffix,
      });
      return Promise.resolve({ status: "error", stdout: "", error: "Input exceeds limit" });
    }

    // Check existing pooled slot for this language (other languages remain warm in background).
    let existingSlot = workerPool.get(this.language) ?? null;
    if (existingSlot && existingSlot.inUseBy !== null) {
      existingSlot.inUseBy.preemptActiveRun();
      existingSlot = null;
    }
    if (
      existingSlot &&
      this.language === "csharp" &&
      existingSlot.warmRuns >= RUNTIME_LIMITS.maxCsharpWarmRuns
    ) {
      destroySlot(existingSlot);
      existingSlot = null;
    }

    return new Promise<ExecutionOutcome>((resolve) => {
      const id = ++languageSerials[this.language];

      let slot: PoolSlot;
      try {
        if (existingSlot) {
          if (existingSlot.warmupTimer !== null) {
            clearTimeout(existingSlot.warmupTimer);
            existingSlot.warmupTimer = null;
          }
          existingSlot.inUseBy = this;
          slot = existingSlot;
        } else {
          const worker = createWorkerFor(this.language);
          slot = {
            language: this.language,
            worker,
            status: "warming",
            warmRuns: 0,
            inUseBy: this,
            warmupTimer: null,
            pendingPrecompileCode: null,
            lastPrecompiledCode: null,
          };
          workerPool.set(this.language, slot);
          notifyWarmup(this.language);
        }
      } catch (err) {
        const result: RuntimeResult = {
          status: "load-error",
          stdout: "",
          stderr: "",
          diagnostics: "",
          diagnosticItems: [],
          error: String(err),
          errorLine: null,
          returnValue: null,
          exitCode: null,
          truncated: false,
          failure: "worker-unavailable",
        };
        this.emit({
          status: "load-error",
          result,
          liveOutput: { stdout: "", stderr: "" },
          transcript: [],
          timeoutPhase: null,
          waitExpired: false,
          loadError: true,
          lastMode: mode,
          completionSuffix: options.completionSuffix,
        });
        resolve({ status: "error", stdout: "", error: result.error });
        return;
      }

      this.activeSlot = slot;
      const isReady = slot.status === "ready";
      const timerPhase: RuntimePhase =
        this.language === "javascript"
          ? "running"
          : isReady
            ? this.language === "python"
              ? "running"
              : "compiling"
            : "loading";
      const visibleStatus: RuntimePhase = activePhaseStatusFor(this.language, timerPhase);

      const run: ActiveRun = {
        id,
        mode,
        accepted: false,
        pendingRequest: null,
        inputSize: 0,
        inputQueue: [],
        loadingBudgetMs: RUNTIME_LIMITS.loadingMs,
        compilingBudgetMs: RUNTIME_LIMITS.compilingMs,
        runningBudgetMs: RUNTIME_LIMITS.runningMs,
        waitingBudgetMs: RUNTIME_LIMITS.waitingMs,
        phase: timerPhase,
        maxPhaseRank: timerPhase === "loading" ? 0 : timerPhase === "compiling" ? 1 : 2,
        phaseSince: performance.now(),
        completionSuffix: options.completionSuffix,
        signal: options.signal,
        settle: resolve,
      };
      this.activeRun = run;

      if (options.signal) {
        run.abortHandler = () => {
          if (this.activeRun === run) this.stop();
        };
        options.signal.addEventListener("abort", run.abortHandler, { once: true });
      }

      this.emit({
        status: visibleStatus,
        result: null,
        liveOutput: { stdout: "", stderr: "" },
        transcript: [],
        timeoutPhase: null,
        waitExpired: false,
        loadError: false,
        lastMode: mode,
        completionSuffix: options.completionSuffix,
      });

      this.armTimer(run, timerPhase);

      const instance = slot.worker;

      instance.onmessage = ({ data }: MessageEvent<WorkerToHostMessage | Record<string, unknown>>) => {
        if (this.activeSlot !== slot || this.activeRun !== run) return;
        if (!data || typeof data !== "object") return;
        const msg = data as Record<string, unknown>;
        if (msg.type === "downloading") {
          if (slot.status !== "ready" && slot.status !== "downloading") {
            slot.status = "downloading";
            notifyWarmup(this.language);
          }
          return;
        }
        if (msg.type === "precompiled") return;
        if (msg.type === "ready") {
          if (slot.status !== "ready") {
            slot.status = "ready";
            notifyWarmup(this.language);
          }
          return;
        }
        if (msg.type === "warmup-error") {
          // The active run itself awaits the same boot promise and will report its own load-error result.
          return;
        }
        if (msg.id !== run.id) return;

        // Allow legacy Python fault-injection mocks that emit { id, type: "running" } without v4 handshake.
        if (this.language === "python" && msg.type === "running" && msg.protocol === undefined) {
          run.accepted = true;
          this.armTimer(run, "running");
          this.emit({ status: "running" });
          return;
        }

        const isKnownProtocol = msg.protocol === RUNTIME_PROTOCOL_VERSION || msg.protocol === 3;

        // Handshake check: protect against stale cached Workers (especially C++ CDN caches).
        if (msg.type === "accepted") {
          if (isKnownProtocol && (msg.mode === undefined || msg.mode === mode)) {
            run.accepted = true;
            return;
          }
        }
        if (!run.accepted || !isKnownProtocol) {
          this.destroyActiveSlot();
          const result: RuntimeResult = {
            status: "load-error",
            stdout: "",
            stderr: "",
            diagnostics: "",
            diagnosticItems: [],
            error: "PROTOCOL_MISMATCH",
            errorLine: null,
            returnValue: null,
            exitCode: null,
            truncated: false,
            failure: "protocol-mismatch",
          };
          this.finishActive({ status: "error", stdout: "", error: "PROTOCOL_MISMATCH" }, "load-error", {
            result,
            loadError: true,
          });
          return;
        }

        if (msg.type === "phase" || msg.type === "status") {
          const rawPhase = msg.type === "phase" ? msg.phase : msg.status;
          if (rawPhase !== "loading" && rawPhase !== "compiling" && rawPhase !== "running") {
            return;
          }
          const nextPhase: RuntimePhase = rawPhase;
          // Enforce monotonic phase progression so a worker cannot reset execution deadlines.
          const nextRank = nextPhase === "loading" ? 0 : nextPhase === "compiling" ? 1 : 2;
          if (nextRank < run.maxPhaseRank) return;
          if (
            nextPhase === "compiling" &&
            this.language !== "cpp" &&
            this.language !== "csharp"
          ) {
            return;
          }
          if (nextPhase === "compiling" || nextPhase === "running") {
            if (slot.status !== "ready") {
              slot.status = "ready";
              notifyWarmup(this.language);
            }
          }
          if (typeof msg.compileMs === "number") run.compileMs = msg.compileMs;
          this.armTimer(run, nextPhase);
          this.emit({ status: activePhaseStatusFor(this.language, nextPhase) });
        } else if (msg.type === "stream" || msg.type === "output") {
          this.appendStreams(
            typeof msg.stdout === "string" ? msg.stdout : "",
            typeof msg.stderr === "string" ? msg.stderr : "",
          );
        } else if (msg.type === "waiting") {
          const w = msg as Extract<WorkerToHostMessage, { type: "waiting" }>;
          if (typeof w.request !== "number" || !Number.isInteger(w.request) || w.request < 1) {
            return;
          }
          if (typeof w.compileMs === "number") run.compileMs = w.compileMs;
          this.appendStreams(
            typeof w.stdout === "string" ? w.stdout : "",
            typeof w.stderr === "string" ? w.stderr : "",
          );
          run.pendingRequest = w.request;
          if (run.inputQueue.length > 0) {
            const nextLine = run.inputQueue.shift()!;
            this.deliverInputLine(run, nextLine);
            return;
          }
          this.armTimer(run, "waiting");
          this.emit({ status: "waiting" });
        } else if (msg.type === "result") {
          const r = msg as Extract<WorkerToHostMessage, { type: "result" }>;
          const stdout = typeof r.stdout === "string" ? r.stdout.slice(0, RUNTIME_LIMITS.maxOutputChars) : "";
          const stderr = typeof r.stderr === "string" ? r.stderr.slice(0, RUNTIME_LIMITS.maxOutputChars) : "";
          const diagnostics =
            typeof r.diagnostics === "string" ? r.diagnostics.slice(0, RUNTIME_LIMITS.maxOutputChars) : "";
          const error = typeof r.error === "string" ? r.error.slice(0, 8000) : "";
          const truncated = Boolean(r.truncated);
          this.appendStreams(stdout, stderr);

          const parsed = parseDiagnostics(this.language, diagnostics, error);
          const errorLine = typeof r.errorLine === "number" && r.errorLine > 0 ? r.errorLine : parsed.primaryLine;

          const failure =
            error === "LIVE_UNAVAILABLE" || error === "CPP_LIVE_UNAVAILABLE"
              ? ("live-unavailable" as const)
              : error === "PROTOCOL_MISMATCH" || error === "CPP_PROTOCOL_MISMATCH"
                ? ("protocol-mismatch" as const)
                : r.status === "load-error" || r.loadError
                  ? ("worker-unavailable" as const)
                  : undefined;

          const allowedResultStatuses: ReadonlySet<string> = new Set([
            "success",
            "compile-error",
            "runtime-error",
            "load-error",
            "output-limit",
          ]);
          const normalizedStatus: RuntimeResult["status"] = allowedResultStatuses.has(String(r.status))
            ? r.status
            : "runtime-error";
          const finalStatus: RuntimeResult["status"] = truncated
            ? "output-limit"
            : normalizedStatus;

          const result: RuntimeResult = {
            status: finalStatus,
            stdout,
            stderr,
            diagnostics,
            diagnosticItems: parsed.items,
            error,
            errorLine,
            returnValue:
              typeof r.returnValue === "string"
                ? r.returnValue.slice(0, RUNTIME_LIMITS.maxOutputChars)
                : null,
            exitCode: r.exitCode ?? null,
            compileMs: r.compileMs ?? run.compileMs,
            runMs: r.runMs,
            waitedMs: r.waitedMs,
            truncated,
            compiled: r.compiled,
            failure,
          };

          this.activeSlot = null;
          if (this.language === "javascript") {
            // JS worker is disposable after each execution to guarantee clean globalThis state; re-warm immediately.
            destroySlot(slot);
            warmupRuntime("javascript");
          } else if (finalStatus === "load-error" || r.loadError) {
            destroySlot(slot);
          } else {
            slot.status = "ready";
            slot.warmRuns += 1;
            slot.inUseBy = null;
            attachIdleHandlers(slot);
            notifyWarmup(this.language);
            if (this.language === "csharp" && slot.warmRuns >= RUNTIME_LIMITS.maxCsharpWarmRuns) {
              destroySlot(slot);
              warmupRuntime("csharp");
            } else if (
              slot.language === "cpp" &&
              slot.pendingPrecompileCode &&
              slot.pendingPrecompileCode !== slot.lastPrecompiledCode
            ) {
              const nextCode = slot.pendingPrecompileCode;
              slot.pendingPrecompileCode = null;
              slot.lastPrecompiledCode = nextCode;
              try {
                slot.worker.postMessage({
                  type: "precompile",
                  protocol: RUNTIME_PROTOCOL_VERSION,
                  code: nextCode,
                });
              } catch {
                /* Ignore background precompile errors. */
              }
            }
          }

          const outcomeSuccess =
            finalStatus === "success" &&
            !truncated &&
            !error &&
            (result.exitCode === null || result.exitCode === 0) &&
            result.compiled !== false;

          this.finishActive(
            {
              status: outcomeSuccess ? "success" : "error",
              stdout,
              stderr: stderr || undefined,
              error: error || diagnostics || undefined,
              truncated,
            },
            finalStatus,
            {
              result,
              loadError: finalStatus === "load-error" || Boolean(r.loadError),
              timeoutPhase: null,
              waitExpired: false,
            },
          );
        }
      };

      instance.onerror = (event) => {
        if (this.activeSlot !== slot) return;
        this.destroyActiveSlot();
        const result: RuntimeResult = {
          status: "load-error",
          stdout: this.streams.stdout,
          stderr: this.streams.stderr,
          diagnostics: "",
          diagnosticItems: [],
          error: event.message || "Worker unavailable",
          errorLine: null,
          returnValue: null,
          exitCode: null,
          truncated: false,
          failure: "worker-unavailable",
        };
        this.finishActive({ status: "error", stdout: this.streams.stdout, error: result.error }, "load-error", {
          result,
          loadError: true,
        });
      };

      instance.postMessage({
        type: "run",
        id,
        protocol: RUNTIME_PROTOCOL_VERSION,
        code,
        stdin,
        mode,
      });
    });
  }

  private deliverInputLine(run: ActiveRun, text: string | null): boolean {
    if (run.pendingRequest === null || !this.activeSlot) return false;
    if (text !== null) {
      if (run.inputSize + text.length + 1 > RUNTIME_LIMITS.maxStdinChars) {
        return false;
      }
      run.inputSize += text.length + 1;
      this.emit({
        transcript: [...this.state.transcript, { stream: "input", text: text + "\n" }],
      });
    }
    const request = run.pendingRequest;
    run.pendingRequest = null;
    this.activeSlot.worker.postMessage({
      type: "input",
      id: run.id,
      protocol: RUNTIME_PROTOCOL_VERSION,
      request,
      text,
    });
    this.armTimer(run, "running");
    this.emit({ status: "running" });
    return true;
  }

  submitInput(text: string | null): boolean {
    const run = this.activeRun;
    if (!run || run.pendingRequest === null || !this.activeSlot) return false;
    if (text === null) {
      run.inputQueue = [];
      return this.deliverInputLine(run, null);
    }
    const normalized = text.replace(/\r\n?/g, "\n");
    const lines = normalized.split("\n");
    if (lines.length > 1 && lines[lines.length - 1] === "") {
      lines.pop();
    }
    const totalBytes = lines.reduce((sum, item) => sum + item.length + 1, 0);
    if (
      run.inputSize + totalBytes > RUNTIME_LIMITS.maxStdinChars ||
      run.inputQueue.length + lines.length > RUNTIME_LIMITS.maxInputRequests
    ) {
      return false;
    }
    run.inputQueue.push(...lines.slice(1));
    return this.deliverInputLine(run, lines[0]);
  }

  stop() {
    const wasActive = this.activeRun !== null;
    const wasReady = this.activeSlot?.status === "ready";
    this.destroyActiveSlot();
    if (wasActive) {
      this.finishActive({ status: "cancelled", stdout: this.streams.stdout }, "stopped", {
        timeoutPhase: null,
        waitExpired: false,
      });
      if (wasReady && HEAVY_WASM_LANGUAGES.has(this.language)) {
        warmupRuntime(this.language);
      }
    } else {
      this.emit({ status: "stopped", timeoutPhase: null, waitExpired: false });
    }
  }

  /** Resets visible output while keeping an idle warm worker alive for instant next Run! */
  clear() {
    if (this.activeRun) {
      const wasReady = this.activeSlot?.status === "ready";
      this.destroyActiveSlot();
      this.finishActive({ status: "cancelled", stdout: "" }, "idle", {
        result: null,
        liveOutput: { stdout: "", stderr: "" },
        transcript: [],
        timeoutPhase: null,
        waitExpired: false,
        loadError: false,
        completionSuffix: undefined,
      });
      if (wasReady && HEAVY_WASM_LANGUAGES.has(this.language)) {
        warmupRuntime(this.language);
      }
      return;
    }
    this.streams = { stdout: "", stderr: "" };
    this.emit({
      status: "idle",
      result: null,
      liveOutput: { stdout: "", stderr: "" },
      transcript: [],
      timeoutPhase: null,
      waitExpired: false,
      loadError: false,
      completionSuffix: undefined,
    });
  }

  clearCheckSuffix() {
    if (this.state.completionSuffix !== undefined) {
      this.emit({ completionSuffix: undefined });
    }
  }

  dispose() {
    const run = this.activeRun;
    this.activeRun = null;
    if (run) {
      // Terminate runaway execution if a sandbox unmounts while code is actively running.
      this.destroyActiveSlot();
      this.cleanupSignal(run);
      run.settle({ status: "cancelled", stdout: "" });
    } else {
      // Keep idle warm worker alive in the shared pool across navigations and remounts!
      this.clearTimer();
      this.activeSlot = null;
    }
    this.listeners.clear();
  }
}

export function stripCompletionSuffix(stdout: string, suffix?: string): string {
  return suffix && stdout.endsWith(suffix) ? stdout.slice(0, -suffix.length) : stdout;
}
