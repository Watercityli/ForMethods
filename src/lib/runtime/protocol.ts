export const RUNTIME_PROTOCOL_VERSION = 4 as const;

export type RuntimeLanguage = "python" | "javascript" | "cpp" | "csharp";
export type InputMode = "predefined" | "interactive";
export type RuntimePhase = "loading" | "compiling" | "running";

export type RuntimeStatus =
  | "idle"
  | "loading"
  | "compiling"
  | "running"
  | "waiting"
  | "success"
  | "compile-error"
  | "runtime-error"
  | "load-error"
  | "stopped"
  | "timeout"
  | "output-limit";

export type TerminalEntry = {
  stream: "stdout" | "stderr" | "input";
  text: string;
};

export type DiagnosticSeverity = "error" | "warning" | "info";

export type DiagnosticItem = {
  line: number;
  column?: number;
  severity: DiagnosticSeverity;
  message: string;
};

export type RuntimeFailureKind = "source-limit" | "stdin-limit" | "worker-unavailable" | "protocol-mismatch" | "live-unavailable";

export type RuntimeResult = {
  status: "success" | "compile-error" | "runtime-error" | "load-error" | "output-limit";
  stdout: string;
  stderr: string;
  diagnostics: string;
  diagnosticItems: DiagnosticItem[];
  error: string;
  errorLine: number | null;
  returnValue: string | null;
  exitCode: number | null;
  compileMs?: number;
  runMs?: number;
  waitedMs?: number;
  truncated: boolean;
  compiled?: boolean;
  failure?: RuntimeFailureKind;
};

export type HostWarmupMessage = {
  type: "warmup";
  id?: number;
  protocol: typeof RUNTIME_PROTOCOL_VERSION;
};

export type HostPrecompileMessage = {
  type: "precompile";
  protocol: typeof RUNTIME_PROTOCOL_VERSION;
  code: string;
};

export type HostRunMessage = {
  type: "run";
  id: number;
  protocol: typeof RUNTIME_PROTOCOL_VERSION;
  code: string;
  stdin: string;
  mode: InputMode;
};

export type HostInputMessage = {
  type: "input";
  id: number;
  protocol: typeof RUNTIME_PROTOCOL_VERSION;
  request: number;
  text: string | null;
};

export type HostToWorkerMessage =
  | HostWarmupMessage
  | HostPrecompileMessage
  | HostRunMessage
  | HostInputMessage;

export type WorkerToHostMessage =
  | { id: number; protocol: number; mode?: InputMode; type: "accepted" }
  | { id?: number; protocol?: number; type: "downloading" }
  | { id?: number; protocol?: number; type: "precompiled"; ok: boolean }
  | { id?: number; protocol?: number; type: "ready"; version?: string; downloadedBytes?: number; cachedBytes?: number }
  | { id?: number; protocol?: number; type: "warmup-error"; error: string }
  | { id: number; protocol: number; mode?: InputMode; type: "phase"; phase: RuntimePhase; compileMs?: number }
  | { id: number; protocol: number; mode?: InputMode; type: "stream"; stream: "stdout" | "stderr"; chunk?: string; stdout: string; stderr: string }
  | { id: number; protocol: number; mode?: InputMode; type: "waiting"; request: number; stdout: string; stderr: string; compileMs?: number }
  | {
      id: number;
      protocol: number;
      mode?: InputMode;
      type: "result";
      status: RuntimeResult["status"];
      stdout: string;
      stderr?: string;
      diagnostics?: string;
      error?: string;
      errorLine?: number | null;
      returnValue?: string | null;
      exitCode?: number | null;
      compileMs?: number;
      runMs?: number;
      waitedMs?: number;
      truncated?: boolean;
      compiled?: boolean;
      loadError?: boolean;
    };

export const RUNTIME_LIMITS = {
  loadingMs: 90_000,
  compilingMs: 30_000,
  runningMs: 5_000,
  waitingMs: 300_000,
  maxSourceChars: 100_000,
  maxStdinChars: 16_000,
  maxOutputChars: 50_000,
  maxCsharpStreamChars: 25_000,
  maxInputRequests: 100,
  maxCsharpWarmRuns: 25,
} as const;

export const HEAVY_WASM_LANGUAGES: ReadonlySet<RuntimeLanguage> = new Set([
  "python",
  "cpp",
  "csharp",
]);

export function parseDiagnostics(
  language: RuntimeLanguage,
  diagnostics: string,
  error: string,
): { items: DiagnosticItem[]; primaryLine: number | null } {
  const items: DiagnosticItem[] = [];
  const seen = new Set<string>();
  const push = (item: DiagnosticItem) => {
    if (!Number.isFinite(item.line) || item.line < 1) return;
    const key = `${item.line}:${item.column ?? ""}:${item.severity}:${item.message}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push(item);
  };

  if (language === "cpp") {
    const regex = /(?:^|\n)main\.cpp:(\d+):(\d+):\s*(fatal error|error|warning|note):\s*([^\n]+)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(diagnostics)) !== null) {
      const sev = match[3] === "warning" ? "warning" : match[3] === "note" ? "info" : "error";
      push({ line: Number(match[1]), column: Number(match[2]), severity: sev, message: match[4].trim() });
    }
  } else if (language === "csharp") {
    const regex = /(?:^|\n)main\.cs\((\d+),(\d+)\):\s*(error|warning|info)\s+([^:\n]+:\s*[^\n]+)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(diagnostics)) !== null) {
      const sev = match[3] === "warning" ? "warning" : match[3] === "info" ? "info" : "error";
      push({ line: Number(match[1]), column: Number(match[2]), severity: sev, message: match[4].trim() });
    }
  } else if (language === "python") {
    const text = `${diagnostics}\n${error}`;
    const matches = Array.from(text.matchAll(/File\s+"<(?:exec|string|unknown)>",\s+line\s+(\d+)/g));
    const summary = error.trim().split("\n").at(-1)?.trim() || "Python error";
    const last = matches.at(-1);
    if (last) {
      push({ line: Number(last[1]), severity: "error", message: summary });
    }
  } else if (language === "javascript") {
    const text = `${diagnostics}\n${error}`;
    const match = text.match(/experiment\.js:(\d+)(?::(\d+))?/);
    if (match) {
      const summary = error.trim().split("\n")[0]?.trim() || "JavaScript error";
      push({
        line: Number(match[1]),
        column: match[2] ? Number(match[2]) : undefined,
        severity: "error",
        message: summary,
      });
    }
  }

  const firstError = items.find((item) => item.severity === "error") ?? items[0];
  return { items, primaryLine: firstError ? firstError.line : null };
}

export function isBusyStatus(status: RuntimeStatus): boolean {
  return status === "loading" || status === "compiling" || status === "running" || status === "waiting";
}

export function toShellStatus(status: RuntimeStatus): "idle" | "loading" | "running" | "waiting" | "success" | "error" | "stopped" {
  switch (status) {
    case "compile-error":
    case "runtime-error":
    case "load-error":
    case "timeout":
    case "output-limit":
      return "error";
    case "compiling":
      return "running";
    default:
      return status;
  }
}
