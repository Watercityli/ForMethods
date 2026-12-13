"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { DiagnosticItem } from "@/lib/runtime/protocol";
import type { EditorLanguage } from "@/lib/editor/types";
import { tokenizeCode } from "@/lib/editor/highlight";
import { findMatchingBracket, getBracketDepthMap } from "@/lib/editor/brackets";
import {
  computeEditorKeyEdit,
  type EditResult,
  type SelectionDirection,
} from "@/lib/editor/editing";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const MAX_FALLBACK_UNDO = 100;

export type CursorPosition = {
  line: number;
  col: number;
};

type PendingSelection = {
  value: string;
  start: number;
  end: number;
  direction?: SelectionDirection;
};

type UndoEntry = {
  value: string;
  start: number;
  end: number;
};

export type CodeEditorProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  language?: EditorLanguage;
  readOnly?: boolean;
  ariaLabel: string;
  placeholder?: string;
  maxLength?: number;
  errorLine?: number | null;
  diagnostics?: DiagnosticItem[];
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  onCursorChange?: (position: CursorPosition | null) => void;
};

function computeLineAndCol(text: string, offset: number): CursorPosition {
  const clamped = Math.max(0, Math.min(offset, text.length));
  let line = 1;
  let lastNewline = -1;
  for (let i = 0; i < clamped; i++) {
    if (text.charCodeAt(i) === 10) {
      line++;
      lastNewline = i;
    }
  }
  return { line, col: clamped - lastNewline };
}

function getSelectionDirection(el: HTMLTextAreaElement): SelectionDirection {
  const dir = el.selectionDirection;
  if (dir === "forward" || dir === "backward" || dir === "none") {
    return dir;
  }
  return "none";
}

export function CodeEditor({
  id,
  value,
  onChange,
  onRun,
  language,
  readOnly = false,
  ariaLabel,
  placeholder,
  maxLength,
  errorLine = null,
  diagnostics = [],
  textareaRef: externalRef,
  onCursorChange,
}: CodeEditorProps) {
  const sourceRef = useRef<HTMLDivElement | null>(null);
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const highlightCodeRef = useRef<HTMLElement | null>(null);
  const lineBgInnerRef = useRef<HTMLDivElement | null>(null);
  const lastCompositionEndAt = useRef<number | null>(null);
  const pendingSelectionRef = useRef<PendingSelection | null>(null);
  const undoStackRef = useRef<UndoEntry[]>([]);
  const redoStackRef = useRef<UndoEntry[]>([]);
  const lastFallbackValueRef = useRef<string | null>(null);

  const [isFocused, setIsFocused] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [cursorOffset, setCursorOffset] = useState<number | null>(null);

  const setTextareaNode = useCallback(
    (node: HTMLTextAreaElement | null) => {
      internalRef.current = node;
      if (externalRef) {
        externalRef.current = node;
      }
    },
    [externalRef],
  );

  const lines = useMemo(() => value.split("\n"), [value]);

  const errorLineSet = useMemo(() => {
    const set = new Set<number>();
    if (errorLine && errorLine > 0) set.add(errorLine);
    for (const item of diagnostics) {
      if (item.severity === "error" && item.line > 0) set.add(item.line);
    }
    return set;
  }, [errorLine, diagnostics]);

  const tokens = useMemo(
    () => (language ? tokenizeCode(value, language) : null),
    [value, language],
  );

  const bracketDepthMap = useMemo(
    () => (tokens ? getBracketDepthMap(tokens) : null),
    [tokens],
  );

  const bracketMatch = useMemo(() => {
    if (!tokens || !isFocused || cursorOffset === null) return null;
    return findMatchingBracket(value, cursorOffset, tokens);
  }, [tokens, isFocused, cursorOffset, value]);

  const renderedTokens = useMemo<ReactNode>(() => {
    if (!tokens) return value;
    const matchOpen =
      bracketMatch && !bracketMatch.unmatched ? bracketMatch.open : -1;
    const matchClose =
      bracketMatch && !bracketMatch.unmatched ? bracketMatch.close : -1;
    const unmatchedPos =
      bracketMatch && bracketMatch.unmatched ? bracketMatch.pos : -1;

    return tokens.map((tok, index) => {
      const isSingleChar = tok.end - tok.start === 1;
      const isMatched =
        isSingleChar && (tok.start === matchOpen || tok.start === matchClose);
      const isUnmatched = isSingleChar && tok.start === unmatchedPos;
      const depth =
        isSingleChar && bracketDepthMap
          ? bracketDepthMap.get(tok.start)
          : undefined;

      if (
        tok.type === "plain" &&
        !isMatched &&
        !isUnmatched &&
        depth === undefined
      ) {
        return tok.text;
      }

      return (
        <span
          key={index}
          className={`tok-${tok.type}`}
          data-bracket-depth={depth !== undefined ? String(depth % 3) : undefined}
          data-bracket-match={isMatched ? "true" : undefined}
          data-bracket-unmatched={isUnmatched ? "true" : undefined}
        >
          {tok.text}
        </span>
      );
    });
  }, [tokens, value, bracketMatch, bracketDepthMap]);

  const syncScroll = useCallback(() => {
    const textarea = internalRef.current;
    if (!textarea) return;
    const top = textarea.scrollTop;
    const left = textarea.scrollLeft;

    if (gutterRef.current) {
      gutterRef.current.scrollTop = top;
    }
    if (highlightCodeRef.current) {
      highlightCodeRef.current.style.transform = `translate3d(${-left}px, ${-top}px, 0)`;
    }
    if (lineBgInnerRef.current) {
      lineBgInnerRef.current.style.transform = `translate3d(0, ${-top}px, 0)`;
    }
  }, []);

  const syncGeometry = useCallback(() => {
    const textarea = internalRef.current;
    if (!textarea) return;

    const cs = getComputedStyle(textarea);
    const gutter = gutterRef.current;
    if (gutter) {
      if (getComputedStyle(gutter).position !== "absolute") {
        gutter.style.height = `${textarea.clientHeight}px`;
      }
    }

    const stage = stageRef.current;
    if (stage) {
      stage.style.left = `${textarea.offsetLeft}px`;
      stage.style.top = `${textarea.offsetTop}px`;
      stage.style.width = `${textarea.clientWidth}px`;
      stage.style.height = `${textarea.clientHeight}px`;
    }

    const highlightCode = highlightCodeRef.current;
    if (highlightCode) {
      highlightCode.style.padding = cs.padding;
      highlightCode.style.fontFamily = cs.fontFamily;
      highlightCode.style.fontSize = cs.fontSize;
      highlightCode.style.lineHeight = cs.lineHeight;
      highlightCode.style.letterSpacing = cs.letterSpacing;
      highlightCode.style.tabSize = cs.tabSize;
    }

    const lineBgInner = lineBgInnerRef.current;
    if (lineBgInner) {
      lineBgInner.style.paddingTop = cs.paddingTop;
      lineBgInner.style.paddingBottom = cs.paddingBottom;
      lineBgInner.style.fontFamily = cs.fontFamily;
      lineBgInner.style.fontSize = cs.fontSize;
      lineBgInner.style.lineHeight = cs.lineHeight;
    }

    syncScroll();
  }, [syncScroll]);

  // Keep stage, gutter, typography, and scroll locked across resize, viewport changes, and scrollbars.
  useIsomorphicLayoutEffect(() => {
    const textarea = internalRef.current;
    const source = sourceRef.current;
    if (!textarea) return;

    syncGeometry();

    const handleWindowResize = () => syncGeometry();
    window.addEventListener("resize", handleWindowResize);

    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => syncGeometry());
      observer.observe(textarea);
      if (source) observer.observe(source);
      return () => {
        window.removeEventListener("resize", handleWindowResize);
        observer.disconnect();
      };
    }

    return () => {
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [syncGeometry]);

  // Re-sync geometry & scroll whenever value changes (e.g. scrollbars appearing/disappearing)
  // and restore any pending synthetic selection synchronously before paint.
  useIsomorphicLayoutEffect(() => {
    const el = internalRef.current;
    const pending = pendingSelectionRef.current;
    if (pending) {
      if (pending.value === value && el && document.activeElement === el) {
        el.setSelectionRange(pending.start, pending.end, pending.direction);
      }
      pendingSelectionRef.current = null;
    }

    if (lastFallbackValueRef.current !== null && lastFallbackValueRef.current !== value) {
      undoStackRef.current = [];
      redoStackRef.current = [];
      lastFallbackValueRef.current = null;
    }

    syncGeometry();
  }, [value, syncGeometry]);

  const updateCursorFromElement = useCallback(
    (el?: HTMLTextAreaElement | null) => {
      const target = el ?? internalRef.current;
      if (!target) return;
      const start = target.selectionStart ?? 0;
      const end = target.selectionEnd ?? start;
      const activeOffset =
        target.selectionDirection === "backward" ? start : end;
      const pos = computeLineAndCol(target.value, activeOffset);
      setActiveLine(pos.line);
      setCursorOffset(start === end ? start : null);
      onCursorChange?.(pos);
    },
    [onCursorChange],
  );

  const applyFallbackState = useCallback(
    (
      el: HTMLTextAreaElement,
      nextValue: string,
      selectionStart: number,
      selectionEnd: number,
      direction?: SelectionDirection,
    ) => {
      lastFallbackValueRef.current = nextValue;
      pendingSelectionRef.current = {
        value: nextValue,
        start: selectionStart,
        end: selectionEnd,
        direction,
      };
      onChange(nextValue);
      const pos = computeLineAndCol(
        nextValue,
        direction === "backward" ? selectionStart : selectionEnd,
      );
      setActiveLine(pos.line);
      setCursorOffset(selectionStart === selectionEnd ? selectionStart : null);
      onCursorChange?.(pos);
      requestAnimationFrame(() => {
        if (internalRef.current === el && document.activeElement === el) {
          el.setSelectionRange(selectionStart, selectionEnd, direction);
          syncScroll();
        }
      });
    },
    [onChange, onCursorChange, syncScroll],
  );

  /**
   * Applies an EditResult while preserving Chromium/Firefox/Safari native Ctrl+Z undo stack
   * via document.execCommand("insertText" | "delete"), with a clean fallback undo stack
   * if execCommand is unavailable or rejected.
   */
  const applyEditResult = useCallback(
    (el: HTMLTextAreaElement, result: EditResult) => {
      // Pure cursor move or safe boundary no-op
      if (result.insertText === undefined || result.value === el.value) {
        el.setSelectionRange(
          result.selectionStart,
          result.selectionEnd,
          result.selectionDirection,
        );
        updateCursorFromElement(el);
        syncScroll();
        return;
      }

      if (maxLength !== undefined && result.value.length > maxLength) {
        return;
      }

      const prevValue = el.value;
      const prevStart = el.selectionStart ?? 0;
      const prevEnd = el.selectionEnd ?? prevStart;

      const replaceStart = result.replaceStart ?? 0;
      const replaceEnd = result.replaceEnd ?? prevValue.length;

      let appliedNatively = false;
      if (typeof document.execCommand === "function") {
        el.setSelectionRange(replaceStart, replaceEnd);
        const ok =
          result.insertText.length === 0
            ? document.execCommand("delete")
            : document.execCommand("insertText", false, result.insertText);
        if (ok && el.value === result.value) {
          appliedNatively = true;
        }
      }

      if (appliedNatively) {
        undoStackRef.current = [];
        redoStackRef.current = [];
        lastFallbackValueRef.current = null;
        el.setSelectionRange(
          result.selectionStart,
          result.selectionEnd,
          result.selectionDirection,
        );
        pendingSelectionRef.current = {
          value: result.value,
          start: result.selectionStart,
          end: result.selectionEnd,
          direction: result.selectionDirection,
        };
        updateCursorFromElement(el);
        syncScroll();
        return;
      }

      // Restore native selection if execCommand failed mid-flight before applying controlled fallback.
      if (el.value !== prevValue) {
        el.value = prevValue;
      }
      undoStackRef.current.push({
        value: prevValue,
        start: prevStart,
        end: prevEnd,
      });
      if (undoStackRef.current.length > MAX_FALLBACK_UNDO) {
        undoStackRef.current.shift();
      }
      redoStackRef.current = [];
      applyFallbackState(
        el,
        result.value,
        result.selectionStart,
        result.selectionEnd,
        result.selectionDirection,
      );
    },
    [maxLength, updateCursorFromElement, syncScroll, applyFallbackState],
  );

  const editingLanguage: EditorLanguage = language ?? "python";

  return (
    <div
      ref={sourceRef}
      className="editor-source"
      data-highlighted={language ? "true" : undefined}
      data-language={language}
    >
      <div className="line-gutter" ref={gutterRef} aria-hidden="true">
        {lines.map((_, index) => {
          const lineNumber = index + 1;
          const isError = errorLineSet.has(lineNumber);
          const isActive = isFocused && activeLine === lineNumber;
          return (
            <span
              key={index}
              data-line-error={isError ? "true" : undefined}
              data-line-active={isActive ? "true" : undefined}
            >
              {lineNumber}
            </span>
          );
        })}
      </div>

      {language && (
        <div className="editor-stage" ref={stageRef} aria-hidden="true">
          <div className="editor-line-bg">
            <div className="editor-line-bg-inner" ref={lineBgInnerRef}>
              {lines.map((_, index) => {
                const lineNumber = index + 1;
                const isError = errorLineSet.has(lineNumber);
                const isActive = isFocused && activeLine === lineNumber;
                return (
                  <span
                    key={index}
                    className="editor-line-row"
                    data-line-error={isError ? "true" : undefined}
                    data-line-active={isActive ? "true" : undefined}
                  >
                    {"\u200B"}
                  </span>
                );
              })}
            </div>
          </div>
          <pre className="editor-highlight">
            <code className="editor-highlight-code" ref={highlightCodeRef}>
              {renderedTokens}
              {"\n"}
            </code>
          </pre>
        </div>
      )}

      <textarea
        id={id}
        ref={setTextareaNode}
        aria-label={ariaLabel}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        readOnly={readOnly}
        onChange={(e) => {
          undoStackRef.current = [];
          redoStackRef.current = [];
          lastFallbackValueRef.current = null;
          onChange(e.target.value);
          updateCursorFromElement(e.currentTarget);
          syncScroll();
        }}
        onSelect={(e) => {
          updateCursorFromElement(e.currentTarget);
          syncScroll();
        }}
        onKeyUp={(e) => {
          updateCursorFromElement(e.currentTarget);
          syncScroll();
        }}
        onClick={(e) => {
          updateCursorFromElement(e.currentTarget);
          syncScroll();
        }}
        onFocus={(e) => {
          setIsFocused(true);
          updateCursorFromElement(e.currentTarget);
          syncGeometry();
        }}
        onBlur={() => {
          setIsFocused(false);
          setActiveLine(null);
          setCursorOffset(null);
          onCursorChange?.(null);
        }}
        onScroll={syncScroll}
        onCompositionEnd={(event) => {
          lastCompositionEndAt.current = event.nativeEvent.timeStamp;
        }}
        onKeyDown={(e) => {
          const composing =
            e.nativeEvent.isComposing ||
            e.nativeEvent.keyCode === 229 ||
            (lastCompositionEndAt.current !== null &&
              Math.abs(e.nativeEvent.timeStamp - lastCompositionEndAt.current) < 50);

          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !composing) {
            e.preventDefault();
            onRun?.();
            return;
          }

          if (readOnly || composing) return;

          const el = e.currentTarget;

          // Handle fallback Undo/Redo only if a prior edit bypassed native execCommand
          const lowerKey = e.key.toLowerCase();
          if ((e.ctrlKey || e.metaKey) && !e.altKey) {
            if (lowerKey === "z" && !e.shiftKey && undoStackRef.current.length > 0) {
              e.preventDefault();
              const prev = undoStackRef.current.pop()!;
              redoStackRef.current.push({
                value: el.value,
                start: el.selectionStart ?? 0,
                end: el.selectionEnd ?? 0,
              });
              applyFallbackState(el, prev.value, prev.start, prev.end);
              return;
            }
            if (
              ((lowerKey === "z" && e.shiftKey) || (lowerKey === "y" && !e.shiftKey)) &&
              redoStackRef.current.length > 0
            ) {
              e.preventDefault();
              const next = redoStackRef.current.pop()!;
              undoStackRef.current.push({
                value: el.value,
                start: el.selectionStart ?? 0,
                end: el.selectionEnd ?? 0,
              });
              applyFallbackState(el, next.value, next.start, next.end);
              return;
            }
          }

          const edit = computeEditorKeyEdit(
            {
              value: el.value,
              selectionStart: el.selectionStart ?? 0,
              selectionEnd: el.selectionEnd ?? 0,
              selectionDirection: getSelectionDirection(el),
            },
            {
              key: e.key,
              ctrlKey: e.ctrlKey,
              metaKey: e.metaKey,
              altKey: e.altKey,
              shiftKey: e.shiftKey,
            },
            editingLanguage,
          );

          if (edit) {
            e.preventDefault();
            applyEditResult(el, edit);
          }
        }}
      />
    </div>
  );
}
