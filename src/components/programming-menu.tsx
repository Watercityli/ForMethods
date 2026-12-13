"use client";
import { useRouter, usePathname } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { usePreferences } from "./preferences";
import { useTechnology } from "./programming-context";
import {
  technologyRoute,
  technologies,
  type Technology,
} from "@/lib/technologies";

export function LanguageIcon({ language }: { language: Technology }) {
  if (language === "html" || language === "css")
    return (
      <svg className="programming-icon" viewBox="0 0 32 32" aria-hidden="true">
        <path
          d="M3 2h26l-3 25-10 3-10-3Z"
          fill={language === "html" ? "#d96537" : "#397cbe"}
        />
        <path
          d={
            language === "html"
              ? "m12 10-4 6 4 6m8-12 4 6-4 6"
              : "M10 10h13l-1 6H11l1 6h9"
          }
          fill="none"
          stroke="white"
          strokeWidth="2.3"
        />
      </svg>
    );
  if (language === "csharp")
    return (
      <svg className="programming-icon" viewBox="0 0 32 32" aria-hidden="true">
        <path d="m16 1 13 7.5v15L16 31 3 23.5v-15Z" fill="#8655b7" />
        <text
          x="16"
          y="21"
          textAnchor="middle"
          fontFamily="Arial,sans-serif"
          fontSize="17"
          fontWeight="700"
          fill="white"
        >
          C#
        </text>
      </svg>
    );
  if (language === "javascript")
    return (
      <svg className="programming-icon" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="4" fill="#f7df1e" />
        <text
          x="29"
          y="26"
          textAnchor="end"
          fontFamily="Arial,sans-serif"
          fontSize="20"
          fontWeight="700"
          fill="#171717"
        >
          JS
        </text>
      </svg>
    );
  return language === "python" ? (
    <svg
      className="programming-icon"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        fill="#4584b6"
        d="M16 2C8 2 8 5 8 8v3h9v1H5c-4 0-4 12 0 12h3v-5c0-4 3-6 7-6h8V7c0-4-3-5-7-5Z"
      />
      <path
        fill="#e8c85a"
        d="M16 30c8 0 8-3 8-6v-3h-9v-1h12c4 0 4-12 0-12h-3v5c0 4-3 6-7 6H9v6c0 4 3 5 7 5Z"
      />
      <circle cx="12" cy="6.5" r="1.3" fill="white" />
      <circle cx="20" cy="25.5" r="1.3" fill="#514617" />
    </svg>
  ) : (
    <svg
      className="programming-icon"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path d="m16 1 13 7.5v15L16 31 3 23.5v-15Z" fill="#5386ae" />
      <path d="m16 16 13 7.5L16 31 3 23.5Z" fill="#35658c" />
      <path
        d="M18 10a8 8 0 1 0 0 12l-2-3a4.5 4.5 0 1 1 0-6Z"
        fill="white"
      />
      <path
        d="M21 13v6m-3-3h6m3-3v6m-3-3h6"
        stroke="white"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function TechnologyMenu() {
  const { locale, setTechnology } = usePreferences();
  const language = useTechnology();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();
  const title = {
    en: "Technology",
    tr: "Teknoloji",
    de: "Technologie",
    fr: "Technologie",
    es: "Tecnología",
  }[locale];
  const programmingGroup = {
    en: "Programming",
    tr: "Programlama",
    de: "Programmierung",
    fr: "Programmation",
    es: "Programación",
  }[locale];

  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      if (!root.current || !menu.current) return;
      const rect = root.current.getBoundingClientRect();
      const width = menu.current.offsetWidth;
      const left = Math.max(
        12,
        Math.min(rect.left, window.innerWidth - width - 12),
      );
      menu.current.style.left = `${left - rect.left}px`;
    };
    position();
    menu.current
      ?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      ?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("resize", position);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("resize", position);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  function select(selected: Technology) {
    setOpen(false);
    trigger.current?.focus();
    if (selected === language.id) return;
    setTechnology(selected);
    const segments = path.split("/").filter(Boolean);
    const section = segments.at(-1) ?? "";
    const isLessonPage = segments.includes("lessons");
    const isHomePage = Object.values(technologies).some(
      (item) => path === (item.prefix || "/"),
    );
    const destination = ["learn", "explore", "compare", "playground"].includes(
      section,
    )
      ? section
      : isLessonPage
        ? "learn"
        : isHomePage
          ? ""
          : "explore";
    router.push(technologyRoute(selected, destination));
  }

  return (
    <div
      className="programming-menu"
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
        className="programming-trigger"
        ref={trigger}
        aria-label={`${title}: ${language.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <LanguageIcon language={language.id} />
        <span>{language.label}</span>
        <ChevronDown
          size={13}
          className="programming-chevron"
          aria-hidden="true"
        />
      </button>
      <div
        ref={menu}
        id={id}
        className="programming-popover"
        data-open={open}
        inert={!open}
        role="menu"
        aria-labelledby={`${id}-title`}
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
                    : event.key.length === 1
                      ? (Array.from(
                          { length: items.length },
                          (_, offset) => (index + offset + 1) % items.length,
                        ).find((i) =>
                          Object.values(technologies)[i]
                            .label.toLowerCase()
                            .startsWith(event.key.toLowerCase()),
                        ) ?? -1)
                      : -1;
          if (next >= 0) {
            event.preventDefault();
            items[next].focus();
          }
        }}
      >
        <p id={`${id}-title`} className="programming-menu-title">
          {title}
        </p>
        {Object.values(technologies).map((item, index) => (
          <div key={item.id}>
            {(index === 0 || index === 4) && (
              <p className="technology-group">
                {index === 0 ? programmingGroup : "Web"}
              </p>
            )}
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={item.id === language.id}
              className="programming-option"
              tabIndex={-1}
              onClick={() => select(item.id)}
            >
              <span className="programming-icon-tile">
                <LanguageIcon language={item.id} />
              </span>
              <span className="programming-option-copy">
                <span>{item.label}</span>
                <small>{item.standard}</small>
              </span>
              <Check
                size={15}
                className="programming-check"
                aria-hidden="true"
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
