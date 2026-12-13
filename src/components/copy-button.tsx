"use client";
import { useState, useRef, useEffect } from "react";
import { Check, Copy, AlertCircle } from "lucide-react";
import { usePreferences } from "./preferences";

let lastAnnouncement = "";

export function CopyButton({
  value,
  label,
  ariaLabel,
  compact = false,
}: {
  value: string;
  label?: string;
  ariaLabel?: string;
  compact?: boolean;
}) {
  const { t } = usePreferences();
  const [status, setStatus] = useState<"copied" | "copyFailed" | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  async function copy(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    let nextState: "copied" | "copyFailed" = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      nextState = "copyFailed";
    }
    setStatus(nextState);
    let msg = t[nextState];
    if (msg === lastAnnouncement) msg += "\u00A0";
    lastAnnouncement = msg;
    setAnnouncement(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setStatus(null);
      setAnnouncement("");
    }, 1600);
  }
  const visibleText = status ? t[status] : (label ?? t.copy);
  return (
    <span className={`copy-control-wrap${compact ? " is-compact" : ""}`}>
      <button
        type="button"
        className={`small-button copy-control${compact ? " copy-control-compact" : ""}`}
        data-state={status ?? "idle"}
        onClick={copy}
        aria-label={ariaLabel}
      >
        {status === "copied" ? (
          <Check size={13} aria-hidden="true" />
        ) : status === "copyFailed" ? (
          <AlertCircle size={13} aria-hidden="true" />
        ) : (
          <Copy size={13} aria-hidden="true" />
        )}
        <span>{visibleText}</span>
      </button>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </span>
  );
}
