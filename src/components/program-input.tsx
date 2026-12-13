"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { Locale } from "@/lib/i18n";
import { getSandboxCopy } from "@/lib/runtime/i18n";
import type { InputMode, TerminalEntry } from "@/lib/runtime/protocol";

const subscribe = () => () => {};

export function useLiveInputSupport() {
  return useSyncExternalStore(
    subscribe,
    () => {
      const wasm = WebAssembly as typeof WebAssembly & { Suspending?: unknown; promising?: unknown };
      return typeof wasm.Suspending === "function" && typeof wasm.promising === "function";
    },
    () => false,
  );
}

export function ProgramInput({
  value,
  onChange,
  language,
  ready,
  limit,
  mode = "predefined",
  onModeChange,
  liveSupported = false,
  requiresJspi = true,
  disabled = false,
  inputLabel,
  className = "",
  exampleInput = "",
  defaultOpen = false,
  placeholder,
  helperText,
}: {
  value: string;
  onChange: (value: string) => void;
  language: Locale;
  ready: boolean;
  limit: number;
  inputLabel?: string;
  className?: string;
  mode?: InputMode;
  onModeChange?: (mode: InputMode) => void;
  liveSupported?: boolean;
  requiresJspi?: boolean;
  disabled?: boolean;
  exampleInput?: string;
  defaultOpen?: boolean;
  placeholder?: string;
  helperText?: string;
}) {
  const copy = getSandboxCopy(language);
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <details
      className={`cpp-input program-input ${className}`.trim()}
      data-mode={mode}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>
        <span className="program-input-title">{copy.stdinSummary}</span>
        <span className="program-input-badge" data-mode={mode}>
          {mode === "interactive" ? copy.stdinLive : copy.stdinPredefined}
        </span>
        {!open && mode === "interactive" && onModeChange && (
          <span className="muted program-input-cue">· {copy.stdinTogglePredefined}</span>
        )}
        {exampleInput && mode === "predefined" && value === exampleInput && (
          <span className="muted">
            · {copy.stdinExampleLoaded}:{" "}
            <code>
              {value.replaceAll("\n", " ↵ ").slice(0, 60)}
              {value.length > 60 ? "…" : ""}
            </code>
          </span>
        )}
        {exampleInput && mode === "interactive" && (
          <span className="muted program-input-unused">· {copy.stdinExampleUnused}</span>
        )}
      </summary>
      {onModeChange && (
        <div className="input-mode" role="group" aria-label={copy.stdinModeLabel}>
          <button
            type="button"
            className="input-mode-btn"
            data-mode="interactive"
            aria-pressed={mode === "interactive"}
            disabled={!ready || disabled || !liveSupported}
            onClick={() => onModeChange("interactive")}
          >
            {copy.stdinModeInteractive}
          </button>
          <button
            type="button"
            className="input-mode-btn"
            data-mode="predefined"
            aria-pressed={mode === "predefined"}
            disabled={!ready || disabled}
            onClick={() => onModeChange("predefined")}
          >
            {copy.stdinModePredefined}
          </button>
          {mode === "predefined" && exampleInput && value !== exampleInput && (
            <button
              type="button"
              className="small-button program-input-sample"
              disabled={!ready || disabled}
              onClick={() => onChange(exampleInput)}
            >
              {copy.stdinLoadExample}
            </button>
          )}
        </div>
      )}
      <p id={id} className="program-input-helper">
        {helperText ??
          (mode === "interactive"
            ? copy.stdinHelperInteractive
            : copy.stdinHelperPredefined)}
      </p>
      {onModeChange && !liveSupported && (
        <p className="muted">{requiresJspi ? copy.stdinNoJspi : copy.stdinNoLive}</p>
      )}
      {!onModeChange && <p className="muted">{copy.stdinNoLive}</p>}
      {mode === "predefined" && (
        <textarea
          maxLength={limit}
          aria-label={inputLabel ?? copy.stdinAriaLabel("python")}
          aria-describedby={id}
          placeholder={placeholder ?? copy.stdinPlaceholder}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          value={value}
          readOnly={!ready || disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </details>
  );
}

export function TerminalTranscript({
  entries,
  className = "",
}: {
  entries: TerminalEntry[];
  className?: string;
}) {
  return (
    <pre
      className={`terminal-transcript ${className}`.trim()}
      data-terminal="transcript"
    >
      {entries.map((entry, index) => (
        <span
          key={index}
          data-terminal-stream={entry.stream}
          className={entry.stream === "stderr" ? "error" : undefined}
        >
          {entry.text}
        </span>
      ))}
    </pre>
  );
}

export function TerminalInput({
  language,
  submit,
  waiting,
  inlineContinuation = false,
  promptTurn = 0,
  inputRef,
}: {
  language: Locale;
  submit: (line: string | null) => boolean;
  waiting: boolean;
  inlineContinuation?: boolean;
  promptTurn?: number;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
}) {
  const copy = getSandboxCopy(language);
  const [line, setLine] = useState("");
  const [error, setError] = useState(false);
  const id = useId();
  const field = useRef<HTMLTextAreaElement | null>(null);
  const submittingRef = useRef(false);
  const lastCompositionEndAt = useRef<number | null>(null);

  function setFieldRef(node: HTMLTextAreaElement | null) {
    field.current = node;
    if (inputRef) {
      inputRef.current = node;
    }
  }

  useEffect(() => {
    submittingRef.current = false;
    if (!waiting) return;
    const focusNow = () => {
      const el = field.current;
      if (el && document.activeElement !== el) {
        el.focus({ preventScroll: true });
      }
    };
    focusNow();
    const frame = requestAnimationFrame(focusNow);
    return () => cancelAnimationFrame(frame);
  }, [waiting, promptTurn]);

  function send(value: string | null) {
    if (!waiting || submittingRef.current) return;
    submittingRef.current = true;
    if (submit(value)) {
      setLine("");
      setError(false);
    } else {
      submittingRef.current = false;
      if (value !== null && value.length > 0) {
        setError(true);
      }
    }
  }

  return (
    <form
      className="terminal-input"
      data-inline={inlineContinuation ? "true" : "false"}
      hidden={!waiting}
      onSubmit={(e) => {
        e.preventDefault();
        send(line);
      }}
    >
      <label className="sr-only" htmlFor={id}>
        {copy.terminalWaitingLabel}
      </label>
      <span className="terminal-inline-entry">
        {!inlineContinuation && (
          <span className="terminal-prompt-glyph" aria-hidden="true">
            ❯
          </span>
        )}
        <span
          className="terminal-input-wrap"
          data-multiline={line.includes("\n") ? "true" : "false"}
        >
          <span className="terminal-input-mirror" aria-hidden="true">
            {`${line}\u200b`}
          </span>
          <textarea
            ref={setFieldRef}
            id={id}
            rows={1}
            readOnly={!waiting}
            tabIndex={waiting ? 0 : -1}
            value={line}
            maxLength={16000}
            aria-label={copy.terminalWaitingLabel}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => setLine(e.target.value)}
            onCompositionEnd={(e) => {
              lastCompositionEndAt.current = e.nativeEvent.timeStamp;
            }}
            onKeyDown={(e) => {
              const composing =
                e.nativeEvent.isComposing ||
                e.nativeEvent.keyCode === 229 ||
                (lastCompositionEndAt.current !== null &&
                  Math.abs(e.nativeEvent.timeStamp - lastCompositionEndAt.current) < 50);

              if (
                (e.ctrlKey || e.metaKey) &&
                e.key.toLowerCase() === "d" &&
                line === "" &&
                !composing
              ) {
                e.preventDefault();
                send(null);
                return;
              }

              if (e.key === "Enter") {
                if (composing) {
                  e.preventDefault();
                  return;
                }
                if (!e.shiftKey) {
                  e.preventDefault();
                  send(line);
                }
              }
            }}
          />
        </span>
      </span>
      {error && (
        <p className="terminal-limit-alert" role="alert">
          {copy.terminalLimitError}
        </p>
      )}
      <div className="terminal-status-bar">
        <span className="terminal-hints" aria-hidden="true">
          <span className="terminal-hint-item">
            <kbd>Enter</kbd> {copy.terminalHintSend}
          </span>
          <span className="terminal-hint-sep">·</span>
          <span className="terminal-hint-item">
            <kbd>Shift+Enter</kbd> {copy.terminalHintNewline}
          </span>
          <span className="terminal-hint-sep">·</span>
          <span className="terminal-hint-item">
            <kbd>Ctrl+D</kbd> {copy.terminalHintEof}
          </span>
        </span>
        <div className="terminal-prompt-actions">
          <button className="terminal-action-btn" type="submit">
            {copy.terminalSend} ↵
          </button>
          <button
            className="terminal-action-btn terminal-action-eof"
            type="button"
            onClick={() => send(null)}
            aria-label={copy.terminalEof}
          >
            EOF
          </button>
        </div>
      </div>
    </form>
  );
}
