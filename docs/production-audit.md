# Production quality audit — 2026-09-29

Audited the production build at `http://localhost:3005/formethods` and the actual HTTPS reverse proxy at `https://egun.dev/formethods`. No proxy, runtime, catalog or persistence architecture changes were made.

## Meaningful findings and fixes

| Severity | Location | Verified problem | Smallest fix |
| --- | --- | --- | --- |
| P1 | Unmatched C++ URLs, e.g. `/cpp/this-does-not-exist` | React hydration error 418 on both localhost and HTTPS. The generic static 404 rendered a Python header while the browser recognized a C++ URL. | `src/app/cpp/[...notFound]/page.tsx` calls the existing `notFound()` boundary within the actual C++ route context. Unknown paths still return HTTP 404; valid routes are unchanged. |
| P1 | C++ 404 recovery | The return link switched the learner into the Python catalog; heading also called the missing API a Python method. | `src/app/not-found.tsx` uses the existing programming-language context and route helper, with English/Turkish C++ wording. |
| P2 | C++ detail navigation | Explore lost its active indication on C++ API pages while Python details retained it. | `src/components/header.tsx` recognizes C++ detail paths for the existing Explore active state. |
| P2 | Mobile C++ include/copy row | Long include names nearly touched the Copy control; longer localized feedback left inadequate separation. | Scoped `.cpp-header-line` gap/wrapping in `src/app/globals.css`, keeping Copy aligned right. No Playground layout changes. |

`tests/audit.spec.ts` adds two regression tests covering malformed routes, 404 status, hydration errors, localized recovery, active navigation and include/copy separation at five widths, including copied feedback.

## Actual validation

- TypeScript: passed (`npx tsc --noEmit`).
- ESLint: passed (`npm run lint -- --no-cache`).
- Fresh production build: passed (`npm run build`), 222 static pages plus dynamic routes.
- Catalog/content: 88 Python entries, 121 C++ entries; reference/category/search checks passed.
- Python: 207 executable snippets passed against Python 3.12.
- C++: all 124 complete programs passed native C++20 validation and real browser compilation/execution.
- Full Playwright suite: **33/33 passed**, 3.9 minutes. Existing tests retained without weakening.
- `git diff --check`: passed; only Git's existing LF/CRLF conversion notices remain.
- Responsive: 360, 390, 768, 1024 and 1440px; EN/TR; dark/light; representative Python/C++ detail pages and all principal surfaces. Inspected actual screenshots before/after fixes, including Turkish mobile and English desktop.
- Keyboard: both selectors, command palette opening/navigation/selection/Escape, focus return, shortcuts, reduced motion and runtime controls checked.
- Persistence, search, favorites/progress/history isolation, learning paths, comparisons, challenges, empty states, invalid routes, Worker recovery, compiler caching and runtime limits passed existing browser coverage.
- Application requests remained under `/formethods`. The existing Cloudflare beacon and `/cdn-cgi/rum` requests on HTTPS are edge-injected infrastructure, not application/runtime path leaks; they were not changed.

## Final HTTPS smoke test

Both homepages, Learn, Explore, Compare, Playgrounds and representative details returned 200. Python aliases/partial/uppercase queries and English/Turkish C++ queries returned relevant results. Search selection, nested-route refresh, programming-language switching, EN/TR, theme switching and mobile navigation worked.

Real Python execution returned `proxy-python-ok`; real C++ compilation/execution returned `proxy-cpp-ok`. Compiler cache entries all used `https://egun.dev/formethods/cpp-runtime/v0.3.0/`. Invalid C++ routes returned 404 and recovered into `/formethods/cpp/explore` with no hydration error. The final smoke recorded no page errors, failed requests or unexpected application origins/paths.

A fresh HTTPS homepage observation transferred approximately 253 KB of JavaScript (including transport overhead) and requested no Python/C++ runtime assets. This is a single practical sanity measurement, not a performance guarantee or Lighthouse score. No speculative optimizations were introduced.

## Deferred / scope limits

No subjective redesigns or feature work. Existing Cloudflare measurement scripts were left untouched. Browser verification used installed desktop Chrome with responsive viewports; Firefox, Safari, physical-device behavior and formal screen-reader/WCAG certification were not established by this audit.

No known P0 or P1 defect remains in the audited scope. Production continues on loopback port 3005 with the existing `/formethods` base path and reverse-proxy architecture.
