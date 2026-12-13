"use client";
import { Check, ChevronDown } from "lucide-react";
import { LanguageFlag } from "./language-flag";
import {
  useLayoutEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePreferences } from "./preferences";

const languages = [
  { id: "tr", label: "Türkçe", note: "TR" },
  { id: "en", label: "English", note: "EN" },
  { id: "de", label: "Deutsch", note: "DE" },
  { id: "fr", label: "Français", note: "FR" },
  { id: "es", label: "Español", note: "ES" },
] as const;
const subscribe = () => () => {};
export function LanguageMenu() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { locale, setLocale, t } = usePreferences();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    if (!open) return;
    root.current
      ?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      ?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <div
      className="language-control"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
        if (event.key === "Tab" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        disabled={!hydrated}
        className="language-trigger"
        aria-label={t.language}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <LanguageFlag locale={locale} />
        <span>{locale.toUpperCase()}</span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      <div
        id={id}
        className="language-popover"
        data-open={open}
        inert={!open}
        role="menu"
        aria-label={t.language}
        onKeyDown={(event) => {
          const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              '[role="menuitemradio"]',
            ),
          );
          const index = items.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? items.length - 1
                : event.key === "ArrowDown"
                  ? (index + 1) % items.length
                  : event.key === "ArrowUp"
                    ? (index + items.length - 1) % items.length
                    : -1;
          if (next >= 0) {
            event.preventDefault();
            items[next].focus();
          }
        }}
      >
        <p className="popover-label">{t.language}</p>
        {languages.map((language) => (
          <button
            key={language.id}
            type="button"
            role="menuitemradio"
            aria-checked={locale === language.id}
            tabIndex={-1}
            onClick={() => {
              setLocale(language.id);
              setOpen(false);
              trigger.current?.focus();
            }}
          >
            <LanguageFlag locale={language.id} />
            <span className="language-code">{language.note}</span>
            <span lang={language.id}>{language.label}</span>
            <Check size={15} className="selected-check" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
