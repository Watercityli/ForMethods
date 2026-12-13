"use client";
import {
  Search,
  ArrowUpRight,
  BookOpen,
  Coffee,
  Compass,
  Columns2,
  Code2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CommandPalette } from "./command-palette";
import { ThemeToggle } from "./theme-toggle";
import { usePreferences } from "./preferences";
import { LanguageMenu } from "./language-menu";
import { TechnologyMenu } from "./programming-menu";
import { useTechnology } from "./programming-context";
import { technologyRoute } from "@/lib/technologies";
import { searchCopy } from "@/lib/search-i18n";
import "@/styles/search-home.css";

export function Header() {
  const [open, setOpen] = useState(false);
  const { t } = usePreferences();
  const pathname = usePathname();
  const language = useTechnology();
  const isLessonDetail = pathname.startsWith(`${language.prefix}/lessons/`);
  const isReferenceDetail =
    !isLessonDetail &&
    pathname.startsWith(`${language.referencePrefix}/`) &&
    pathname.slice(language.referencePrefix.length + 1).split("/").length === 2;

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link href={technologyRoute(language.id)} className="wordmark">
            <span className="brand-symbol">
              f<span>.</span>
            </span>
            ForMethods
          </Link>
          <TechnologyMenu />
          <nav className="primary-nav" aria-label={t.explore}>
            {[
              { href: "/learn", label: t.learn, icon: BookOpen },
              { href: "/explore", label: t.explore, icon: Compass },
              { href: "/compare", label: t.compare, icon: Columns2 },
              { href: "/playground", label: t.playground, icon: Code2 },
            ].map(({ href: page, label, icon: Icon }) => {
              const href = technologyRoute(language.id, page.slice(1));
              const isCurrent =
                pathname === href ||
                (page === "/learn" && isLessonDetail) ||
                (page === "/explore" && isReferenceDetail);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="header-tools">
            <button
              type="button"
              className="icon-button search-trigger"
              onClick={() => setOpen(true)}
              aria-label={
                language.id !== "python"
                  ? `${t.searchAction} ${language.label}`
                  : t.searchLabel
              }
            >
              <Search size={17} aria-hidden="true" />
              <span className="search-trigger-label">{t.searchAction}</span>
              <kbd>⌘ K</kbd>
            </button>
            <LanguageMenu />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}

export function Footer() {
  const { t, locale } = usePreferences();
  const ui = searchCopy(locale);
  const language = useTechnology();
  return (
    <footer className="site-footer">
      <Link className="wordmark" href={technologyRoute(language.id)}>
        ForMethods <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
      <span>
        {t.footer} · {ui.builtBy}{" "}
        <a
          href="https://egun.dev/"
          target="_blank"
          rel="noopener noreferrer author"
          style={{ color: "inherit", textDecoration: "underline" }}
        >
          Eren Gün
        </a>
      </span>
      <div className="footer-links">
        <a
          className="footer-support-link"
          href="https://www.patreon.com/cw/ErenGun/membership"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ui.buyMeACoffeeAria}
        >
          <Coffee size={13} aria-hidden="true" />
          <span>{ui.buyMeACoffee}</span>
        </a>
        <a href={language.reference} target="_blank" rel="noopener noreferrer">
          {language.standard} ↗
        </a>
      </div>
    </footer>
  );
}
