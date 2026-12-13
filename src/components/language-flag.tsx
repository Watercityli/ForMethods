import type { Locale } from "@/lib/i18n";

// Local vectors render consistently on Windows, where flag emoji may display as letters.
export function LanguageFlag({ locale }: { locale: Locale }) {
  return (
    <svg
      className="language-flag"
      viewBox="0 0 30 20"
      aria-hidden="true"
      focusable="false"
    >
      {locale === "de" && (
        <>
          <path fill="#171717" d="M0 0h30v7H0z" />
          <path fill="#d32430" d="M0 7h30v6H0z" />
          <path fill="#f6ce46" d="M0 13h30v7H0z" />
        </>
      )}
      {locale === "fr" && (
        <>
          <path fill="#153c8c" d="M0 0h10v20H0z" />
          <path fill="#fff" d="M10 0h10v20H10z" />
          <path fill="#ed3545" d="M20 0h10v20H20z" />
        </>
      )}
      {locale === "es" && (
        <>
          <path fill="#b91c32" d="M0 0h30v20H0z" />
          <path fill="#f9cf46" d="M0 5h30v10H0z" />
          <path fill="#b91c32" d="M8 8h4v4l-2 2-2-2z" />
          <path fill="#d6a93b" d="M8 7h4v2H8z" />
        </>
      )}
      {locale === "tr" && (
        <>
          <path fill="#e32438" d="M0 0h30v20H0z" />
          <circle fill="#fff" cx="12" cy="10" r="6" />
          <circle fill="#e32438" cx="13.6" cy="10" r="4.8" />
          <path
            fill="#fff"
            d="m20 6 1 2.7 2.9.1-2.3 1.8.8 2.8-2.4-1.6-2.4 1.6.8-2.8-2.3-1.8 2.9-.1z"
          />
        </>
      )}
      {locale === "en" && (
        <>
          <path fill="#193674" d="M0 0h30v20H0z" />
          <path stroke="#fff" strokeWidth="5" d="m0 0 30 20M30 0 0 20" />
          <path stroke="#c82842" strokeWidth="2" d="m0 0 30 20M30 0 0 20" />
          <path stroke="#fff" strokeWidth="7" d="M15 0v20M0 10h30" />
          <path stroke="#c82842" strokeWidth="4" d="M15 0v20M0 10h30" />
        </>
      )}
    </svg>
  );
}
