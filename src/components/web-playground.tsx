"use client";

import "@/styles/sandbox.css";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Copy,
  RotateCcw,
  Check,
  PanelsTopLeft,
  Code2,
  Braces,
  Eye,
  CornerDownRight,
} from "lucide-react";
import { usePreferences } from "./preferences";
import {
  previewDocumentWithReport,
  emptyPreview,
  copyWebDocument,
} from "@/lib/web-preview";
import type { WebExample } from "@/data/web/types";
import type { WebTechnology } from "@/lib/technologies";
import { presentWebExample } from "@/lib/web-source-presentation";
import { getSandboxCopy } from "@/lib/runtime/i18n";
import { CodeEditor } from "./sandbox/code-editor";

type PreviewViewport = "full" | "tablet" | "mobile";

export function WebPlayground({
  technology,
  example,
  compact = false,
  workspace = false,
  draft: controlledDraft,
  onDraftChange,
}: {
  technology: WebTechnology;
  example: WebExample;
  compact?: boolean;
  workspace?: boolean;
  draft?: WebExample | null;
  onDraftChange?: (draft: WebExample | null) => void;
}) {
  const { locale, ready } = usePreferences();
  const copy = getSandboxCopy(locale);
  const webCopy = copy.web;

  // Follow the localized fixture until the first edit. Then lock both sources
  // as one draft so locale changes never overwrite the user's work.
  const [localDraft, setLocalDraft] = useState<WebExample | null>(null);
  const draft = onDraftChange ? (controlledDraft ?? null) : localDraft;
  const setDraft = onDraftChange ?? setLocalDraft;
  const fixture = useMemo(() => presentWebExample(example), [example]);
  const { html, css } = draft ?? fixture;
  const setHtml = (nextHtml: string) => setDraft({ html: nextHtml, css });
  const setCss = (nextCss: string) => setDraft({ html, css: nextCss });

  const [preview, setPreview] = useState<{
    html: string;
    css: string;
    doc: string;
    stripped: string[];
  }>({
    html: "",
    css: "",
    doc: emptyPreview,
    stripped: [],
  });
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [copyAnnouncement, setCopyAnnouncement] = useState("");
  const lastAnnouncement = useRef("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loadedDocument, setLoadedDocument] = useState("");
  const [viewport, setViewport] = useState<PreviewViewport>("full");
  const id = useId();
  const [activePane, setActivePane] = useState<"html" | "css" | "preview">(
    technology,
  );
  const [lastEditorPane, setLastEditorPane] = useState<WebTechnology>(technology);

  const tooLarge = html.length + css.length > 100000;
  const updating =
    html !== preview.html ||
    css !== preview.css ||
    loadedDocument !== preview.doc;

  useEffect(() => {
    if (html.length + css.length > 100000) return;
    const timer = setTimeout(() => {
      const report = previewDocumentWithReport(html, css);
      setPreview({ html, css, doc: report.doc, stripped: report.stripped });
    }, 150);
    return () => clearTimeout(timer);
  }, [html, css]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const editors = {
    html: { title: "HTML", file: "index.html", value: html, change: setHtml },
    css: { title: "CSS", file: "styles.css", value: css, change: setCss },
  };
  const order =
    technology === "html"
      ? (["html", "css"] as const)
      : (["css", "html"] as const);
  const state = tooLarge ? "limit" : updating ? "updating" : "live";
  const statusText = tooLarge
    ? webCopy.limitStatus
    : updating
      ? webCopy.updating
      : webCopy.live;

  function selectPane(pane: "html" | "css" | "preview") {
    setActivePane(pane);
    if (pane === "html" || pane === "css") {
      setLastEditorPane(pane);
    }
  }

  async function handleCopy() {
    if (copyTimer.current) clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(copyWebDocument(html, css));
      setCopied(true);
      setCopyError(false);
      let msg = copy.copied;
      if (msg === lastAnnouncement.current) msg += "\u00A0";
      lastAnnouncement.current = msg;
      setCopyAnnouncement(msg);
    } catch {
      setCopied(false);
      setCopyError(true);
      let msg = copy.copyFailed;
      if (msg === lastAnnouncement.current) msg += "\u00A0";
      lastAnnouncement.current = msg;
      setCopyAnnouncement(msg);
    }
    copyTimer.current = setTimeout(() => {
      setCopied(false);
      setCopyAnnouncement("");
    }, 1800);
  }

  return (
    <section
      className={`web-playground sandbox${compact ? " web-compact" : ""}${workspace ? " web-full-workspace" : ""}`}
      aria-label={webCopy.livePlaygroundAria(technology.toUpperCase())}
    >
      <div
        className="sandbox-toolbar"
        role="toolbar"
        aria-label={copy.toolbarLabel}
      >
        <span className="web-toolbar-title">
          <PanelsTopLeft size={16} aria-hidden="true" />
          <span>
            {technology.toUpperCase()} <strong>Web</strong>
          </span>
        </span>
        <div className="web-toolbar-actions" role="group" aria-label={copy.toolbarLabel}>
          <button
            type="button"
            className="small-button copy-control web-copy-control"
            data-state={copied ? "copied" : "idle"}
            onClick={handleCopy}
          >
            {copied ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            <span>{copied ? copy.copied : copy.copy}</span>
            <span className="web-copy-size" aria-hidden="true">
              {copy.copied}
            </span>
          </button>
          <span className="sandbox-live-region" aria-live="polite" aria-atomic="true">
            {copyAnnouncement}
          </span>
          <button
            type="button"
            className="small-button"
            onClick={() => {
              setDraft(null);
              setCopyError(false);
            }}
          >
            {copy.reset}
            <RotateCcw size={12} aria-hidden="true" />
          </button>
          <span
            className="web-toolbar-state"
            data-visible={activePane !== "preview"}
            aria-hidden={activePane === "preview"}
          >
            <span
              className="run-state"
              role={activePane !== "preview" ? "status" : undefined}
              data-state={state}
            >
              <CornerDownRight size={12} aria-hidden="true" />
              {tooLarge ? (
                <>
                  <span>{webCopy.limitReached}</span>
                  <span className="sr-only">{statusText}</span>
                </>
              ) : (
                statusText
              )}
            </span>
          </span>
        </div>
      </div>

      <div
        className="editor-file web-pane-tabs"
        role="tablist"
        aria-label={webCopy.paneTabsLabel}
        onKeyDown={(event) => {
          const tabs = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              '[role="tab"]',
            ),
          ).filter((tab) => tab.getClientRects().length > 0);
          const index = tabs.findIndex((tab) => tab === event.target);
          if (index < 0) return;
          const next =
            event.key === "ArrowRight"
              ? (index + 1) % tabs.length
              : event.key === "ArrowLeft"
                ? (index + tabs.length - 1) % tabs.length
                : event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? tabs.length - 1
                    : -1;
          if (next < 0) return;
          event.preventDefault();
          tabs[next].click();
          tabs[next].focus();
          tabs[next].scrollIntoView({ block: "nearest", inline: "nearest" });
        }}
      >
        {([...order, "preview"] as const).map((pane) => (
          <button
            type="button"
            role="tab"
            key={pane}
            id={`${id}-tab-${pane}`}
            data-pane={pane}
            aria-label={
              pane === "preview"
                ? webCopy.preview
                : `${editors[pane].title} / ${editors[pane].file}`
            }
            aria-selected={activePane === pane}
            tabIndex={activePane === pane ? 0 : -1}
            onClick={() => selectPane(pane)}
          >
            {pane === "preview" ? (
              <Eye size={12} aria-hidden="true" />
            ) : pane === "html" ? (
              <Code2 size={12} aria-hidden="true" />
            ) : (
              <Braces size={12} aria-hidden="true" />
            )}
            {pane === "preview" ? webCopy.preview : pane.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="web-workspace" data-active-pane={activePane}>
        <div className="web-editors">
          {order.map((name) => {
            const editor = editors[name];
            return (
              <div
                className="web-editor"
                key={name}
                id={`${id}-pane-${name}`}
                role="tabpanel"
                aria-labelledby={`${id}-tab-${name}`}
                data-active={activePane === name}
                data-last-editor={lastEditorPane === name ? "true" : undefined}
              >
                <CodeEditor
                  id={`${id}-${name}`}
                  language={name}
                  value={editor.value}
                  onChange={editor.change}
                  readOnly={!ready}
                  ariaLabel={webCopy.sourceAria(editor.title)}
                  placeholder={
                    name === "css"
                      ? webCopy.cssPlaceholder
                      : webCopy.htmlPlaceholder
                  }
                />
              </div>
            );
          })}
        </div>

        <div
          className="web-output"
          id={`${id}-pane-preview`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-preview`}
          data-active={activePane === "preview"}
        >
          <div className="output-heading web-preview-heading">
            <span>
              {webCopy.preview}
              <span
                className="run-state"
                role={activePane === "preview" ? "status" : undefined}
                data-state={state}
              >
                <CornerDownRight size={12} aria-hidden="true" />
                {statusText}
              </span>
            </span>
            {activePane === "preview" && (
              <div
                className="web-viewport-controls"
                role="group"
                aria-label={webCopy.viewportLabel}
              >
                {(
                  [
                    ["full", webCopy.viewportFull],
                    ["tablet", webCopy.viewportTablet],
                    ["mobile", webCopy.viewportMobile],
                  ] as const
                ).map(([size, label]) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={viewport === size}
                    onClick={() => setViewport(size)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="output-content">
            <div className="web-preview-frame-shell" data-viewport={viewport}>
              <iframe
                className="web-preview"
                title={webCopy.iframeTitle}
                sandbox=""
                referrerPolicy="no-referrer"
                srcDoc={preview.doc}
                onLoad={() => setLoadedDocument(preview.doc)}
              />
            </div>
          </div>
        </div>
      </div>

      {preview.stripped.length > 0 && (
        <p className="web-sanitized-banner" aria-live="polite">
          {webCopy.sanitizedNotice(preview.stripped)}
        </p>
      )}

      <p className="runtime-note web-policy">{webCopy.policyNote}</p>
      {copyError && (
        <p role="alert" className="runtime-note web-policy">
          {webCopy.clipboardUnavailable}
        </p>
      )}
    </section>
  );
}
