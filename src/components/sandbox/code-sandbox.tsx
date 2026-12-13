"use client";

import "@/styles/sandbox.css";
import {
  Play,
  Square,
  Terminal,
  RotateCcw,
  LoaderCircle,
  CircleCheck,
  CircleAlert,
  CirclePause,
  CornerDownRight,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publicPath } from "@/lib/base-path";
import { CopyButton } from "@/components/copy-button";
import { usePreferences } from "@/components/preferences";
import { usePlaygroundControl } from "@/components/playground-control";
import {
  ProgramInput,
  TerminalInput,
  TerminalTranscript,
  useLiveInputSupport,
} from "@/components/program-input";
import type { PlaygroundProps } from "@/components/runtime-playground";
import { useCodeRunner } from "@/hooks/useCodeRunner";
import { outputMatches } from "@/lib/practice/output";
import { getSandboxCopy } from "@/lib/runtime/i18n";
import {
  RUNTIME_LIMITS,
  toShellStatus,
  type InputMode,
  type RuntimeLanguage,
  type RuntimeStatus,
} from "@/lib/runtime/protocol";
import { CodeEditor, type CursorPosition } from "./code-editor";

type LanguageDescriptor = {
  title: string;
  versionBadge: string;
  fileName: (editorFileLabel: string) => string;
  fileEncoding: string;
  downloadName: string;
  supportsLiveInput: boolean;
  requiresJspi: boolean;
  stdinLimit: number;
  outputLimit: number;
  containerClass: string;
  inputClass: string;
};

const DESCRIPTORS: Record<RuntimeLanguage, LanguageDescriptor> = {
  python: {
    title: "Python",
    versionBadge: "3.12",
    fileName: (editorFileLabel) => editorFileLabel,
    fileEncoding: "UTF-8",
    downloadName: "main.py",
    supportsLiveInput: true,
    requiresJspi: false,
    stdinLimit: RUNTIME_LIMITS.maxStdinChars,
    outputLimit: RUNTIME_LIMITS.maxOutputChars,
    containerClass: "sandbox python-sandbox",
    inputClass: "python-input",
  },
  javascript: {
    title: "JavaScript",
    versionBadge: "ES2024",
    fileName: () => "experiment.js",
    fileEncoding: "UTF-8",
    downloadName: "experiment.js",
    supportsLiveInput: true,
    requiresJspi: false,
    stdinLimit: RUNTIME_LIMITS.maxStdinChars,
    outputLimit: RUNTIME_LIMITS.maxOutputChars,
    containerClass: "sandbox javascript-sandbox",
    inputClass: "javascript-input",
  },
  cpp: {
    title: "C++",
    versionBadge: "20",
    fileName: () => "main.cpp",
    fileEncoding: "UTF-8",
    downloadName: "main.cpp",
    supportsLiveInput: true,
    requiresJspi: false,
    stdinLimit: RUNTIME_LIMITS.maxStdinChars,
    outputLimit: RUNTIME_LIMITS.maxOutputChars,
    containerClass: "sandbox cpp-editor",
    inputClass: "cpp-input",
  },
  csharp: {
    title: "C#",
    versionBadge: ".NET 10",
    fileName: () => "main.cs",
    fileEncoding: "C# 14 · UTF-8",
    downloadName: "main.cs",
    supportsLiveInput: true,
    requiresJspi: false,
    stdinLimit: RUNTIME_LIMITS.maxStdinChars,
    outputLimit: RUNTIME_LIMITS.maxCsharpStreamChars,
    containerClass: "sandbox csharp-sandbox",
    inputClass: "csharp-input",
  },
};

function computeContainerDataStatus(
  language: RuntimeLanguage,
  rawStatus: RuntimeStatus,
  hasResult: boolean,
  loadError: boolean,
  truncated: boolean,
  error: string,
  compiled?: boolean,
): string {
  if (language === "python") {
    if (loadError || rawStatus === "timeout" || error || truncated || rawStatus === "load-error" || rawStatus === "runtime-error" || rawStatus === "output-limit") {
      return "error";
    }
    if (rawStatus === "loading" || rawStatus === "running" || rawStatus === "waiting") {
      return rawStatus;
    }
    if (rawStatus === "stopped") return "stopped";
    return hasResult ? "success" : "idle";
  }
  if (language === "javascript") {
    if (rawStatus === "running" || rawStatus === "loading" || rawStatus === "compiling") return "running";
    if (rawStatus === "waiting") return "waiting";
    if (rawStatus === "success" || (rawStatus === "output-limit" && !error)) return "success";
    if (rawStatus === "stopped") return "stopped";
    if (rawStatus === "timeout") return "timeout";
    if (rawStatus === "idle") return "idle";
    return "error";
  }
  if (language === "csharp") {
    if (
      rawStatus === "idle" ||
      rawStatus === "loading" ||
      rawStatus === "compiling" ||
      rawStatus === "running" ||
      rawStatus === "waiting" ||
      rawStatus === "stopped" ||
      rawStatus === "timeout"
    ) {
      return rawStatus;
    }
    if (rawStatus === "success" || (rawStatus === "output-limit" && compiled && !error)) {
      return "success";
    }
    return "error";
  }
  // C++ container data-status
  return toShellStatus(rawStatus);
}

export function CodeSandbox({
  language,
  defaultCode,
  code,
  onCodeChange,
  defaultStdin = "",
  stdin: suppliedStdin,
  onStdinChange,
  expectedOutput,
  control,
  onActivity,
}: PlaygroundProps & { language: RuntimeLanguage }) {
  const { t, locale, ready } = usePreferences();
  const tr = locale === "tr";
  const copy = getSandboxCopy(locale);
  const descriptor = DESCRIPTORS[language];
  const runtime = useCodeRunner(language);
  const jspiSupported = useLiveInputSupport();
  const canUseLiveInput =
    descriptor.supportsLiveInput && (!descriptor.requiresJspi || jspiSupported);

  const [internalCode, setInternalCode] = useState(defaultCode);
  const [internalStdin, setInternalStdin] = useState(defaultStdin);
  const currentCode = code ?? internalCode;
  const setCode = onCodeChange ?? setInternalCode;
  const stdin = suppliedStdin ?? internalStdin;
  const setStdin = onStdinChange ?? setInternalStdin;

  const [modeOverride, setModeOverride] = useState<InputMode | null>(null);
  const defaultMode: InputMode = canUseLiveInput ? "interactive" : "predefined";
  const mode: InputMode =
    modeOverride !== null
      ? modeOverride === "interactive" && !canUseLiveInput
        ? "predefined"
        : modeOverride
      : defaultMode;
  const [lastMode, setLastMode] = useState<InputMode>(defaultMode);
  const [lastRun, setLastRun] = useState<{ code: string; input: string; mode: InputMode } | null>(
    null,
  );
  const [cursorPos, setCursorPos] = useState<CursorPosition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const terminalInputRef = useRef<HTMLTextAreaElement | null>(null);
  const lastPrecompileCodeRef = useRef<string | null>(null);
  const { isBusy: runtimeIsBusy, precompile: precompileRuntimeCode } = runtime;

  useEffect(() => {
    if (language !== "cpp" || !ready || runtimeIsBusy) return;
    if (!currentCode.trim()) return;
    const isInitialOrReset = lastPrecompileCodeRef.current === null || currentCode === defaultCode;
    const delayMs = isInitialOrReset ? 0 : 450;
    const timer = setTimeout(() => {
      lastPrecompileCodeRef.current = currentCode;
      precompileRuntimeCode(currentCode);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [language, ready, runtimeIsBusy, precompileRuntimeCode, currentCode, defaultCode]);

  useEffect(() => {
    const el = outputRef.current;
    if (!el) return;
    if (lastMode === "interactive" && (runtime.transcript.length > 0 || runtime.status === "waiting")) {
      el.scrollTop = el.scrollHeight;
    }
  }, [lastMode, runtime.transcript.length, runtime.status]);

  const { visibleStdout, clearCheckOutput } = usePlaygroundControl(
    control,
    runtime.isBusy,
    runtime.stop,
    {
      beforeExecute: () => {
        setLastRun(null);
        setLastMode("predefined");
      },
      runOnce: (source, input, signal, suffix) =>
        runtime.runOnce(source, input, signal, suffix),
    },
  );

  const result = runtime.result;
  const rawStdout = result?.stdout ?? runtime.liveOutput.stdout;
  const rawStderr = result?.stderr ?? runtime.liveOutput.stderr;
  const stdout = visibleStdout(rawStdout);
  const truncated = Boolean(result?.truncated);
  const errorText = (() => {
    if (!result) return "";
    if (result.failure === "source-limit") return copy.sourceLimitError;
    if (result.failure === "stdin-limit") {
      return language === "csharp"
        ? tr
          ? "Kod 100.000, girdi 16.000 karakterle sınırlıdır."
          : "Source is limited to 100,000 characters; input to 16,000."
        : copy.stdinLimitError;
    }
    if (result.failure === "worker-unavailable") {
      return language === "javascript"
        ? tr
          ? "JavaScript çalıştırıcısı yüklenemedi. Yeniden deneyin."
          : "The JavaScript Worker could not load. Try again."
        : language === "csharp"
          ? tr
            ? "C# runtime’ı yüklenemedi veya çalıştırma kesildi. Yeniden deneyin."
            : "The C# runtime could not load or execution was interrupted. Try again."
          : copy.workerUnavailableError(language);
    }
    if (result.failure === "protocol-mismatch") return copy.protocolMismatchError;
    if (result.failure === "live-unavailable") return copy.liveUnavailableError;
    return result.error;
  })();

  const containerStatus = computeContainerDataStatus(
    language,
    runtime.status,
    result !== null,
    runtime.loadError,
    truncated,
    errorText,
    result?.compiled,
  );
  const shellStatus =
    language === "csharp" && containerStatus === "success"
      ? "success"
      : toShellStatus(runtime.status);

  const StatusIcon =
    runtime.status === "waiting"
      ? Terminal
      : runtime.isBusy
        ? LoaderCircle
        : shellStatus === "error"
          ? CircleAlert
          : shellStatus === "success"
            ? CircleCheck
            : shellStatus === "stopped"
              ? CirclePause
              : CornerDownRight;

  const badgeText = (() => {
    if (runtime.isBusy && runtime.isDownloading) {
      return copy.oneTimeDownload;
    }
    if (language === "python") {
      if (shellStatus === "error") return t.executionError;
      if (shellStatus === "success") return t.success;
      if (runtime.status === "waiting") return copy.statusText("waiting", false);
      if (runtime.status === "running" || runtime.status === "loading") return t.running;
      if (runtime.status === "stopped") return t.stoppedLabel;
      return t.idle;
    }
    if (language === "javascript") {
      if (runtime.status === "idle") return tr ? "Çalıştırmaya hazır" : "Ready to run";
      if (runtime.status === "running" || runtime.status === "loading") return t.running;
      if (runtime.status === "waiting") return copy.statusText("waiting", false);
      if (containerStatus === "success") return t.success;
      if (runtime.status === "stopped") return t.stoppedLabel;
      if (runtime.status === "timeout") return tr ? "Süre sınırı: 5 saniye" : "Time limit: 5 seconds";
      return tr ? "JavaScript hatası" : "JavaScript error";
    }
    if (language === "csharp") {
      if (runtime.status === "idle") return tr ? "Derlemeye hazır" : "Ready to compile";
      if (runtime.status === "compiling" || runtime.status === "loading") return tr ? "Derleniyor" : "Compiling";
      if (runtime.status === "running") return t.running;
      if (runtime.status === "waiting") return copy.statusText("waiting", false);
      if (containerStatus === "success") return t.success;
      if (runtime.status === "stopped") return t.stoppedLabel;
      if (runtime.status === "timeout") return tr ? "Süre sınırı aşıldı" : "Timed out";
      if (result?.failure) return tr ? "C# hatası" : "C# error";
      return result?.compiled
        ? tr
          ? "Çalıştırma hatası"
          : "Runtime error"
        : tr
          ? "Derleme başarısız"
          : "Compilation failed";
    }
    if (runtime.status === "idle") {
      return tr ? "Derlemeye hazır" : "Ready to compile";
    }
    if (runtime.status === "loading") {
      return copy.statusText("compiling", false);
    }
    return copy.statusText(runtime.status, runtime.waitExpired, result?.compiled, Boolean(result?.failure));
  })();

  function handleRun() {
    if (!ready || runtime.isBusy) return;
    const selectedMode: InputMode = canUseLiveInput ? mode : "predefined";
    clearCheckOutput();
    onActivity?.();
    setLastMode(selectedMode);
    setLastRun({
      code: currentCode,
      input: selectedMode === "predefined" ? stdin : "",
      mode: selectedMode,
    });
    void runtime.run(
      currentCode,
      selectedMode === "predefined" ? stdin : "",
      selectedMode,
    );
  }

  function handleReset() {
    control?.current?.stopActive();
    clearCheckOutput();
    onActivity?.();
    runtime.clear();
    setCode(defaultCode);
    setStdin(defaultStdin);
    setLastRun(null);
  }

  function handleDownload() {
    const url = URL.createObjectURL(
      new Blob([currentCode], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = descriptor.downloadName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function jumpToLine(lineNumber: number) {
    const el = textareaRef.current;
    if (!el) return;
    const lines = el.value.split("\n");
    const targetIdx = Math.max(0, Math.min(lines.length - 1, lineNumber - 1));
    let startOffset = 0;
    for (let i = 0; i < targetIdx; i++) {
      startOffset += lines[i].length + 1;
    }
    const endOffset = startOffset + lines[targetIdx].length;
    el.focus();
    el.setSelectionRange(startOffset, endOffset);
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 22;
    el.scrollTop = Math.max(0, targetIdx * lineHeight - el.clientHeight / 3);
  }

  const isStale =
    lastRun !== null &&
    (lastRun.code !== currentCode ||
      (lastRun.mode === "predefined" && lastRun.input !== stdin));

  const primaryErrorLine = result?.errorLine ?? null;
  const practiceCanShow =
    expectedOutput !== undefined &&
    result !== null &&
    containerStatus === "success" &&
    !truncated &&
    !errorText &&
    (result.exitCode === null || result.exitCode === 0) &&
    lastRun?.code === currentCode &&
    (lastMode === "predefined" ? lastRun?.input === stdin : true);

  const Wrapper = language === "cpp" ? "section" : "div";

  return (
    <Wrapper
      className={descriptor.containerClass}
      data-status={containerStatus}
      data-shell-status={shellStatus}
      data-runtime-warm={runtime.warmupState}
      aria-label={
        language === "cpp"
          ? tr
            ? "C++ kaynak editörü"
            : "C++ source editor"
          : undefined
      }
    >
      <div
        className={`sandbox-toolbar${language === "cpp" ? " cpp-editor-bar" : ""}`}
        role="toolbar"
        aria-label={copy.toolbarLabel}
      >
        <span>
          <Terminal size={16} aria-hidden="true" />{" "}
          <span>
            {descriptor.title} <strong>{descriptor.versionBadge}</strong>
          </span>
        </span>
        <div role="group" aria-label={copy.toolbarLabel}>
          <CopyButton value={currentCode} />
          {language === "cpp" && (
            <button
              type="button"
              className="small-button cpp-download"
              aria-label={tr ? ".cpp indir" : "Download .cpp"}
              onClick={handleDownload}
            >
              <span className="cpp-download-label" aria-hidden="true">
                {tr ? ".cpp indir" : "Download .cpp"}
              </span>
              <span className="cpp-download-compact" aria-hidden="true">
                .cpp
              </span>
            </button>
          )}
          <button type="button" className="small-button" onClick={handleReset}>
            {t.reset}
            <RotateCcw size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`button ${runtime.isBusy ? "stop" : "primary"}`}
            disabled={!ready}
            onClick={runtime.isBusy ? runtime.stop : handleRun}
          >
            {runtime.isBusy ? (
              <Square size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
            {runtime.isBusy ? t.stop : t.run}
          </button>
        </div>
      </div>

      <div className="editor-file">
        <span className="file-dot" aria-hidden="true" />
        {descriptor.fileName(t.editorFile)}
        {runtime.isDownloading && (
          <span className="runtime-download-pill" role="status">
            <LoaderCircle size={11} className="spin" aria-hidden="true" />
            {copy.oneTimeDownload}
          </span>
        )}
        <span>
          {cursorPos
            ? `Ln ${cursorPos.line}, Col ${cursorPos.col} · ${descriptor.fileEncoding}`
            : descriptor.fileEncoding}
        </span>
      </div>

      <CodeEditor
        language={language}
        value={currentCode}
        onChange={setCode}
        onRun={handleRun}
        readOnly={!ready}
        ariaLabel={
          language === "python"
            ? t.source
            : copy.sourceAriaLabel(language)
        }
        errorLine={primaryErrorLine}
        diagnostics={result?.diagnosticItems}
        textareaRef={textareaRef}
        onCursorChange={setCursorPos}
      />

      {primaryErrorLine !== null && (
        <div className="editor-error-rail">
          <button
            type="button"
            className="editor-error-jump"
            onClick={() => jumpToLine(primaryErrorLine)}
            aria-label={copy.lineLabel(primaryErrorLine)}
          >
            {copy.jumpToLine(primaryErrorLine)} ↗
          </button>
          <span>
            {result?.diagnosticItems[0]?.message ||
              errorText.trim().split("\n").at(-1)}
          </span>
        </div>
      )}

      <ProgramInput
        className={descriptor.inputClass}
        value={stdin}
        onChange={setStdin}
        language={locale}
        ready={ready}
        limit={descriptor.stdinLimit}
        defaultOpen={false}
        mode={descriptor.supportsLiveInput ? mode : "predefined"}
        onModeChange={
          descriptor.supportsLiveInput
            ? (next) => {
                setModeOverride(next);
                setLastRun(null);
              }
            : undefined
        }
        liveSupported={canUseLiveInput}
        requiresJspi={descriptor.requiresJspi}
        disabled={runtime.isBusy}
        exampleInput={defaultStdin}
        inputLabel={copy.stdinAriaLabel(language)}
        placeholder={
          language === "javascript"
            ? tr
              ? "Satır satır girdi (ör. Ada\n25)"
              : "Line-by-line input (e.g. Ada\n25)"
            : undefined
        }
        helperText={
          language === "javascript"
            ? mode === "interactive"
              ? copy.stdinHelperJsInteractive
              : copy.stdinHelperJsPredefined
            : undefined
        }
      />

      <div className={`output-heading${language === "cpp" ? " cpp-output-heading" : ""}`}>
        <span>
          {t.output}
          <span
            className={`run-state${language === "cpp" ? " cpp-runtime-status" : ""}`}
            role="status"
            data-status={runtime.status}
          >
            <StatusIcon
              size={12}
              className={
                runtime.isBusy && runtime.status !== "waiting"
                  ? language === "cpp"
                    ? "cpp-spinner"
                    : "spin"
                  : ""
              }
              aria-hidden="true"
            />
            {badgeText}
          </span>
        </span>
        <span>
          {result?.runMs !== undefined && language !== "cpp"
            ? result.compileMs !== undefined
              ? `${Math.round(result.compileMs)} ms + ${Math.round(result.runMs)} ms`
              : `${Math.round(result.runMs)} ms`
            : t.shortcut}
        </span>
      </div>

      <div
        ref={outputRef}
        className={`output-content${language === "cpp" ? " cpp-runtime-output" : ""}`}
        aria-label={
          language === "cpp"
            ? tr
              ? "Çalıştırma çıktısı"
              : "Execution output"
            : undefined
        }
        aria-live="polite"
        aria-busy={runtime.isBusy}
      >
        {lastMode === "interactive" &&
          (runtime.transcript.length > 0 || runtime.status === "waiting") && (() => {
            const lastNonEmptyText =
              [...runtime.transcript]
                .reverse()
                .find((entry) => entry.text.length > 0)?.text ?? "";
            const inlineContinuation =
              runtime.status === "waiting" &&
              lastNonEmptyText.length > 0 &&
              !lastNonEmptyText.endsWith("\n");
            return (
              <div
                className="terminal-surface"
                data-waiting={runtime.status === "waiting" ? "true" : "false"}
                data-inline={inlineContinuation ? "true" : "false"}
                onClick={(e) => {
                  if (runtime.status !== "waiting") return;
                  const target = e.target as HTMLElement | null;
                  if (target?.closest("button, a, summary")) return;
                  if (window.getSelection()?.toString()) return;
                  terminalInputRef.current?.focus({ preventScroll: true });
                }}
              >
                {runtime.transcript.length > 0 && (
                  <TerminalTranscript
                    entries={runtime.transcript}
                    className={
                      language === "cpp" &&
                      !runtime.transcript.some((entry) => entry.stream === "input")
                        ? "cpp-stdout"
                        : undefined
                    }
                  />
                )}
                <TerminalInput
                  key={runtime.isBusy ? "active" : "inactive"}
                  waiting={runtime.status === "waiting"}
                  inlineContinuation={inlineContinuation}
                  promptTurn={runtime.transcript.length}
                  inputRef={terminalInputRef}
                  language={locale}
                  submit={runtime.submitInput}
                />
              </div>
            );
          })()}

        {lastMode === "interactive" &&
          language === "cpp" &&
          result &&
          runtime.transcript.length === 0 &&
          !errorText &&
          !result.diagnostics && (
            <pre className="cpp-stdout" data-stream="stdout">
              {tr ? "Çıktı yok" : "No output"}
            </pre>
          )}

        {lastMode === "interactive" && language === "python" && result?.returnValue && (
          <pre>{result.returnValue}</pre>
        )}

        {isStale && (
          <p className="cpp-stale-output sandbox-stale-banner">{copy.staleOutput}</p>
        )}

        {language === "cpp" &&
          (result?.compileMs !== undefined ||
            result?.runMs !== undefined ||
            (result?.exitCode !== null && result?.exitCode !== undefined)) && (
          <div className="cpp-timings sandbox-timings">
            {result?.compileMs !== undefined && (
              <span>
                {copy.compileLabel}: {Math.round(result.compileMs)} ms
              </span>
            )}
            {result?.runMs !== undefined && (
              <span>
                {copy.runLabel}: {Math.round(result.runMs)} ms
              </span>
            )}
            {result?.exitCode !== null && result?.exitCode !== undefined && (
              <span>
                {copy.exitCodeLabel}: {result.exitCode}
              </span>
            )}
          </div>
        )}

        {/* Compiler Diagnostics (C++ & C#) */}
        {result?.diagnostics &&
          (language === "csharp" ? (
            <section aria-label={tr ? "Derleyici tanıları" : "Compiler diagnostics"}>
              <strong>{tr ? "Derleyici tanıları" : "Compiler diagnostics"}</strong>
              <pre
                className={result.compiled ? "" : "error"}
                data-output="diagnostics"
              >
                {result.diagnostics}
              </pre>
            </section>
          ) : (
            <>
              <h4>{tr ? "Derleyici iletileri" : "Compiler diagnostics"}</h4>
              <pre className="cpp-diagnostics" data-output="diagnostics">
                {result.diagnostics}
              </pre>
            </>
          ))}

        {/* Predefined stdout & stderr */}
        {lastMode === "predefined" && (
          <>
            {language === "cpp" && result && (
              <>
                <h4>stdout</h4>
                <pre className="cpp-stdout" data-stream="stdout">
                  {stdout || (tr ? "Çıktı yok" : "No output")}
                </pre>
                {rawStderr && (
                  <>
                    <h4>stderr</h4>
                    <pre className="cpp-stderr" data-stream="stderr">
                      {rawStderr}
                    </pre>
                  </>
                )}
              </>
            )}

            {language === "python" && (
              <>
                {stdout && <pre data-stream="stdout">{stdout}</pre>}
                {rawStderr && (
                  <pre className="error" data-stream="stderr">
                    {rawStderr}
                  </pre>
                )}
                {result?.returnValue && <pre>{result.returnValue}</pre>}
              </>
            )}

            {language === "javascript" && (
              <>
                {stdout && (
                  <pre
                    data-output="stdout"
                    data-stream="stdout"
                    aria-label={tr ? "Konsol çıktısı" : "Console output"}
                  >
                    {stdout}
                  </pre>
                )}
                {rawStderr && (
                  <pre
                    className="error javascript-console-error"
                    data-output="stderr"
                    data-stream="stderr"
                    aria-label={
                      tr
                        ? "Konsol uyarıları ve hataları"
                        : "Console warnings and errors"
                    }
                  >
                    {rawStderr}
                  </pre>
                )}
              </>
            )}

            {language === "csharp" && (
              <>
                {stdout && <pre data-stream="stdout">{stdout}</pre>}
                {rawStderr && (
                  <section aria-label="stderr">
                    <strong>stderr</strong>
                    <pre className="error" data-stream="stderr">
                      {rawStderr}
                    </pre>
                  </section>
                )}
              </>
            )}
          </>
        )}

        {/* Runtime / Load Errors */}
        {errorText &&
          (language === "python" ? (
            <details className="python-error" open>
              <summary>{errorText.trim().split("\n").at(-1)}</summary>
              <pre>{errorText}</pre>
            </details>
          ) : language === "csharp" && !result?.failure ? (
            <section aria-label={tr ? "Çalıştırma hatası" : "Runtime error"}>
              <strong>{tr ? "Çalıştırma hatası" : "Runtime error"}</strong>
              <pre className="error" data-output="runtime-error">
                {errorText}
              </pre>
            </section>
          ) : language === "cpp" ? (
            <pre className="cpp-runtime-error" data-output="runtime-error">
              {errorText}
            </pre>
          ) : (
            <pre
              className="error javascript-runtime-error"
              data-output="runtime-error"
              aria-label={tr ? "JavaScript hatası" : "JavaScript error"}
            >
              {errorText}
            </pre>
          ))}

        {/* Output Truncated */}
        {truncated && (
          <p className="error">
            {language === "csharp"
              ? tr
                ? "Çıktı, akış başına 25.000 karakterde kesildi."
                : "Output truncated at 25,000 characters per stream."
              : copy.outputTruncated(descriptor.outputLimit)}
          </p>
        )}

        {/* Timeout */}
        {runtime.status === "timeout" && (
          <p className="error javascript-runtime-error" data-output="timeout">
            {copy.timeoutMessage(runtime.timeoutPhase ?? "running", runtime.waitExpired)}
            {language === "csharp" &&
              ` (${runtime.timeoutPhase === "loading" ? "90 s" : runtime.timeoutPhase === "compiling" ? "30 s" : "5 s"})`}
          </p>
        )}

        {/* Load error fallback for Python */}
        {language === "python" && runtime.loadError && !errorText && (
          <p className="error">{t.loadError}</p>
        )}

        {/* Idle / Running / Stopped / Empty states */}
        {!stdout &&
          !rawStderr &&
          !errorText &&
          !result?.diagnostics &&
          !result?.returnValue &&
          !(lastMode === "interactive" && runtime.transcript.length > 0) &&
          runtime.status !== "timeout" &&
          runtime.status !== "waiting" && (
            <p>
              {runtime.status === "stopped"
                ? t.stopped
                : runtime.isBusy
                  ? badgeText
                  : runtime.status === "idle"
                    ? t.awaiting
                    : language === "python"
                      ? t.noOutput
                      : copy.emptyFinishedHint(language)}
            </p>
          )}
      </div>

      {practiceCanShow && (
        <div
          className="practice-feedback"
          data-matches={outputMatches(result.stdout, expectedOutput)}
          role="status"
        >
          <CircleCheck size={15} aria-hidden="true" />
          {outputMatches(result.stdout, expectedOutput)
            ? t.outputMatches
            : t.outputDiffers}
        </div>
      )}

      {expectedOutput !== undefined && language === "cpp" && (
        <details>
          <summary>{copy.expectedExampleOutput}</summary>
          <pre>{expectedOutput}</pre>
        </details>
      )}

      {language === "cpp" && (
        <details className="cpp-runtime-limits">
          <summary>
            {tr ? "Tarayıcı ortamı ve sınırlar" : "Browser runtime & limits"}
          </summary>
          <p>
            {tr
              ? "Clang 22.1.8 · C++20 · WASI. Yerel bir worker içinde çalışır. Toplam çalıştırma: 5 saniye; derleme: 30 saniye; hazırlık: 90 saniye. Canlı girdi bekleme ayrıca toplam 5 dakika ve 100 istekle sınırlıdır. Program belleği: 128 MiB; girdi: 16.000 karakter; çıktı: 50.000 karakter."
              : "Clang 22.1.8 · C++20 · WASI. Runs locally in a worker. Execution: 5 seconds total; compilation: 30 seconds; preparation: 90 seconds. Live input waiting is separately limited to 5 minutes total and 100 requests. Program memory: 128 MiB; input: 16,000 characters; output: 50,000 characters."}
          </p>
          <a
            className="text-link"
            href={publicPath("/cpp-runtime/v0.3.0/THIRD-PARTY-NOTICES.md")}
          >
            {tr ? "Çalıştırma ortamı lisansları" : "Runtime licenses"} ↗
          </a>
        </details>
      )}

      <p className="runtime-note">
        {language === "cpp"
          ? tr
            ? "Kodunuz bu tarayıcıda çalışır."
            : "Your code runs in this browser."
          : copy.runtimeNote(language)}
      </p>
    </Wrapper>
  );
}
