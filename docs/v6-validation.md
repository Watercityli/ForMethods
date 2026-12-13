# ForMethods V6 — HTML and CSS

Validation date: 2026-10-04. Existing working-tree V5 implementation was preserved.
This pass changes only ForMethods: no proxy, Cloudflare, portfolio, production
port or runtime architecture changes. Production Next runs on the existing port
3005 with the existing `/formethods` base path.

## Architecture and content

The smallest taxonomy change is a shared `Technology` registry with six entries
and a `group` of `programming` or `web`. HTML and CSS are Web Technologies,
not programming languages. The old registry module re-exports compatibility
names; existing persisted `programmingLanguage` and `formethods:v2` storage are
kept. HTML/CSS use `html:category:slug` and `css:category:slug` IDs. Scoped reset,
favorites, recent history and search preserve existing records. History retains
the existing six-record global capacity.

| Technology | Standard | Entries | Categories | Learn sections | Comparisons | Challenges |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| HTML | Living Standard | 54 | 8 | 10 | 6 | 3 |
| CSS | Modern CSS | 57 | 11 | 11 | 8 | 4 |

Each has home, Explore, Learn, Compare, Playground and category/entry detail
routes under `/formethods/html` and `/formethods/css`. All 111 detail routes are
statically generated. Invalid routes retain the selected technology and recover
into its own catalog. Example and comparison links populate the shared Playground;
challenges reuse that component, with hints and loadable solutions. HTML content
teaches semantics, valid context, core attributes and accessibility. CSS explains
common values, actual property inheritance, layout behavior and practical pitfalls.
Reference identifiers are unchanged in Turkish.

Programming catalogs are preserved: Python 88 entries, C++ 121, JavaScript 40,
C# 52. Their versions remain Python 3.12 / Pyodide 0.27.7, C++20 / browser-local
Clang-WASI, ES2024 / native JavaScript Worker, C# 14 / .NET 10.0.12 with Roslyn
5.9.0.0. The Web Playground has no compiler or new execution Worker.

## Preview policy

`WebPlayground` provides labelled HTML/CSS textareas, Copy, Reset and real native
preview. CSS is primary in CSS context, HTML in HTML context. Editors stack on
mobile. Updates debounce for 150 ms without an application refresh; rendered
status follows the iframe's load event. A combined
100,000-character bound retains the last preview until input returns within the
bound. Reset restores both sources for the current starter/example. Untouched
starters follow the selected locale, including stored Turkish on first hydration.
Once edited, both sources become one draft; locale/theme switching preserves it.
Copy exports a combined standalone document, supplying UTF-8 and mobile viewport
metadata when absent, and
reports clipboard failure honestly.

Parsing occurs in a detached `createHTMLDocument` with no Window or browsing
context. Its document stream parser preserves full-document attributes/metadata,
while fragments become ordinary body content. Submitted markup is never mounted
in the application's live DOM. Scripts/resource loads are inactive during parsing;
browser network probes verify this before/after activation. The final document is
serialized into an iframe with `sandbox=""`, no same-origin or script permissions,
and `referrerpolicy="no-referrer"`. The parent cannot read `contentDocument`.
This uses the native document API described by [MDN](https://developer.mozilla.org/en-US/docs/Web/API/DOMImplementation/createHTMLDocument)
and the [WHATWG sandbox model](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#attr-iframe-sandbox).

Scripts, event handlers, base/link/object/embed/iframe elements, HTTP-equivalent
metadata and active navigation/submission attributes are removed. External
resource URLs are removed; HTML/SVG fragment anchors are normalized to
`about:srcdoc#fragment`, avoiding the parent-base-URL fallback. Data image/audio/
video sources and native disclosure controls remain available.

The trusted CSP is first in head:

```text
default-src 'none'; script-src 'none'; style-src 'unsafe-inline';
img-src data:; media-src data:; font-src 'none'; connect-src 'none';
frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'
```

CSS imports and external URLs are blocked by CSP; editor CSS cannot escape its
style element. No ForMethods theme/reset CSS is injected. Preview retains browser
defaults (including body margin), authored CSS and its own viewport; media queries
respond to iframe width. Theme changes affect the tool UI independently.
Copy retains authored source capabilities for use elsewhere; it does not attach
the preview's restrictive CSP to the exported document.

## Validation

The full regression passed **57/57 tests (8.4 minutes)** on the production
application at `http://localhost:3005/formethods`.
After the final Copy export metadata adjustment, all eight Web browser cases
passed again (**8/8, 51.2 seconds**) against the final production build. TypeScript,
lint, build, Web validation and local/public smoke were repeated on that final state.

- TypeScript and lint: passed with no warnings.
- Production build: passed; 445 prerendered/generated pages, correct base path.
- Existing catalog validators: Python 207 executable snippets; C++ 124 C++20
  programs with native GCC; JavaScript 44 programs; C# 64 successful programs
  plus diagnostics, Stop/timeout/recovery and cache checks in actual browser Workers.
- Independent C# runtime validator: seven successful representative programs plus
  failures, timeout, Stop, recovery and cache reuse.
- Web validator: 153 HTML/CSS catalog, comparison and challenge documents parsed
  locally; required bilingual fields, category/path/related references, contextual
  HTML constraints, image alternatives and control labels checked. Real Chrome
  accepts 280 declarations and 122 selectors; seven challenge solutions meet
  their structural and computed-style checks.
- Full Playwright: 57/57 passed. New cases cover six-item selector keyboard
  behavior, all 111 detail routes, invalid routes, edits, full documents, Copy,
  Reset, fragments, native disclosure, malformed-input recovery, source bounds,
  sandbox/CSP isolation, remote resource blocking, scoped storage/search and
  example/challenge handoff. Existing tests still execute all C++/JS/C# examples
  and verify Python execution and all four runtime lifecycle regressions.
- EN/TR, both themes, 360/390/768/1024/1440: new coverage visits home, Explore,
  Learn, Compare, Playground and details across 240 combinations, checks overflow
  and six-item selector bounds. Existing runtime responsive cases remain.
- Local/public smoke: each checks 36 route responses (all 200), real HTML/CSS
  edits and computed styles, opaque sandbox, script removal, fragment navigation
  and Reset. Local execution passes for all four programming runtimes. Public
  Python, JavaScript and C++ cold/warm execution pass; C# is explicitly recorded
  as blocked by the preexisting asset 404 below. No page errors, unexpected browser
  HTTP failures or application requests outside the deployment origin/base path.
  Condensed durable evidence is in [v6-smoke-evidence.json](v6-smoke-evidence.json);
  full reports are `.tools/v6-local-smoke.json` and `.tools/v6-public-smoke.json`.
- Manual visual review: HTML/CSS home, Learn, Playground and details on desktop
  and mobile; native rendered preview and stored Turkish starter confirmed.
  Representative captures are under `.tools/v6-visual/` and Playwright outputs.
- `git diff --check`: passed. New V6 files also checked directly for trailing
  whitespace because much of this existing working tree is untracked.

## Limitations and known defects

Scripts, external assets, nested browsing contexts and form submission are
intentionally disabled in Web preview. Use inline CSS and data media; use the
JavaScript Playground for JavaScript execution. External-media examples explicitly
describe why their resource is unavailable here. Challenges offer real preview,
hints and solutions, without claiming automatic visual or accessibility grading.
Local validation checks practical structural/syntax/accessibility basics; it is
not a complete HTML conformance or accessibility audit. Accepted edits rebuild the
iframe document, so local form/disclosure interaction state starts fresh; editor
drafts remain in the application. Preview starts on a neutral light canvas, with
authored CSS controlling document styling. Browser regressions use
installed Chrome; Firefox/Safari are not separately certified. HTML/CSS educational
content is EN/TR; other selected locales show an explicit English fallback notice.

**Preexisting P1: public C# execution remains blocked.**
`https://egun.dev/formethods/csharp-runtime/v1/System.Runtime.Serialization.Formatters.0tva4xapi7.dll.gz`
returns 404 publicly and 200 locally. This was already documented in
[V5 validation](v5-validation.md). Public smoke verifies availability explicitly
and records C# execution as blocked, never passed. Local C# execution remains
healthy. The infrastructure owner must resolve delivery of the exact manifest
asset; this task does not modify proxy or Cloudflare configuration.

No known V6 P0/P1 regression has been found. The preexisting public P1 remains
open; passing local validation does not close it.

## Changed systems and reproduction

New: `src/lib/technologies.ts`, `src/data/web/`, `src/lib/web-preview.ts`,
`src/components/web-playground.tsx`, `src/components/web-experience.tsx`,
`src/app/html/`, `src/app/css/`, `tests/web.spec.ts`, `scripts/validate-web.cjs`,
`scripts/smoke-v6.cjs`. Shared context, preferences, selector, home/search/route
dispatch and metadata now understand technologies. Existing runtime dispatch is
typed to programming technologies only. CSS additions are scoped to Web surfaces
and the compact six-item selector. parse5/PostCSS are validation-only dependencies.
Runtime Worker files and deployment configuration were preserved.

```powershell
npx tsc --noEmit
npm run lint -- --no-cache
# Set CPP_COMPILER to the available local C++20 compiler for native checks.
npm run test:catalog
npm run test:csharp-runtime
npm run build
npm start -- --hostname 127.0.0.1 --port 3005
# In another terminal, against that production server:
npm run test:e2e
node scripts/smoke-v6.cjs
$env:SMOKE_ORIGIN='https://egun.dev'
node scripts/smoke-v6.cjs
git diff --check
```

Open `http://localhost:3005/formethods/html/playground` or
`http://localhost:3005/formethods/css/playground`. The existing reverse proxy
requirements remain unchanged: preserve `/formethods` and serve every descendant
path, including runtime assets, without stripping the prefix.
