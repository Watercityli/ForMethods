# Technology home alignment

This pass aligns only the five inconsistent technology homes to Python's existing home structure. Python's `Home` component is unchanged. Existing catalogs, educational content, preferences, runtime components, deployment configuration and production server are preserved.

## Route and classification audit

Public routes include the existing `/formethods` base path. The root route follows the remembered technology; Python comparisons explicitly restore the Python preference.

| Technology | Actual public home route | Component               | Before                      | Required changes                                   | Final                |
| ---------- | ------------------------ | ----------------------- | --------------------------- | -------------------------------------------------- | -------------------- |
| Python     | `/formethods/`           | `LanguageHome` → `Home` | A: fully aligned, canonical | None                                               | Canonical, unchanged |
| C++        | `/formethods/cpp`        | `CppHome`               | C: structurally different   | Hero, discovery, progress, cards and section order | Aligned              |
| JavaScript | `/formethods/javascript` | `JavascriptHome`        | C: structurally different   | Hero, discovery, progress, cards and section order | Aligned              |
| C#         | `/formethods/csharp`     | `CsharpHome`            | C: structurally different   | Hero, discovery, progress, cards and section order | Aligned              |
| HTML       | `/formethods/html`       | `HtmlHome` → `WebHome`  | C: structurally different   | Hero, discovery, progress, cards and section order | Aligned              |
| CSS        | `/formethods/css`        | `CssHome` → `WebHome`   | C: structurally different   | Hero, discovery, progress, cards and section order | Aligned              |

The old five homes shared Python's page width, but used separate `cpp-hero`, topic cards and unconditional progress panels. JavaScript/C#/HTML/CSS also embedded full editors in the hero. They lacked Python's compact search/resume/numbered learning/comparison rhythm. C++ lacked a home Playground entry.

## Implementation

The small, home-only `TechnologyHome` composition uses Python's actual `home-page`, `hero`, `hero-copy`, `hero-code`, `code-tab`, `code-body`, `hero-output`, `code-cta`, `home-search`, `home-resume`, `section-heading`, `type-grid`, `type-card`, `type-progress`, `compare-banner`, `method-grid` and `method-card` classes.

- Hero: existing technology titles and introductions remain. Compact static source/result examples replace full embedded editors. HTML/CSS label their result as Preview; actual interactive editing/execution remains in the existing Playgrounds.
- Actions: Start/Continue is the primary action and opens the next existing lesson. Explore is the quieter adjacent action. Playground occupies the same example-card footer as Python. A completed guided path leads to Explore.
- Progress: the same conditional resume strip sits immediately below search. Next lesson, saved count and category progress use only the current technology's valid IDs. Existing catalog-based non-Python progress denominators are preserved: C++ 121, JavaScript 40, C# 52, HTML 54, CSS 57. Python still uses its 52 guided steps. C++'s 50 guided entries and CSS's 61 path occurrences retain their existing order; repeated CSS IDs count once in catalog progress.
- Learning/discovery: numbered learning and comparison sections use existing categories, catalog counts, comparisons and destinations. C++ retains its existing six featured topics; home summaries are concise sentence excerpts from the existing chapter introductions. Full chapter copy is unchanged. Saved/recent sections keep their existing filtering and C++'s three-card limit.
- Search: native GET forms submit to each technology's Explore route. Five existing Explore route wrappers forward `q`/`saved`, and four Explore components initialize their existing controls from those values. Their visual design and search algorithms are unchanged. This also makes the resume Saved link functional.
- Responsive: Python's existing five/three/two-column topic grid and hero stacking are reused at 1440/1024, 768 and 390 px. A home-only parity rule keeps even topic lists in complete mobile pairs; odd lists retain Python's final full-width card. Long code/type names wrap safely. Separate save buttons remain outside native card links; the wrapped final recent card retains Python's mobile divider treatment.
- Theme/localization: existing theme tokens and preference architecture are reused. EN/TR content, controls, counts, progress and responsive layout are verified.

## Changed files in this pass

New:

- `src/components/technology-home.tsx`
- `tests/home-alignment.spec.ts`
- `docs/home-python-alignment.md`

Modified:

- `src/components/cpp-experience.tsx`
- `src/components/javascript-experience.tsx`
- `src/components/csharp-experience.tsx`
- `src/components/web-experience.tsx`
- `src/app/globals.css` — appended rules scoped exclusively to `.technology-home`.
- `src/app/{cpp,javascript,csharp,html,css}/explore/page.tsx` — URL filter forwarding only.
- `tests/{cpp,javascript,csharp}.spec.ts` — one obsolete home-card selector each; assertions unchanged.

The rest of the pre-existing working tree is preserved. A baseline audit verifies 599 protected file hashes, unchanged Python, unchanged runtime/assets/catalogs/configuration, unchanged non-home functions apart from the narrow Explore initializer additions, and an unchanged original CSS prefix. The existing production build ID is preserved, and no command targets the production server on 3005.

## Validation

Validation uses a normal Turbopack `npm run build` of an exact isolated project copy, then `next start` on a temporary local port through `/formethods`. The final production test origin is `http://127.0.0.1:3007/formethods`; all 445 pages build successfully. No deployment or production server restart is performed.

- TypeScript: passed.
- Lint without cache: passed, no warnings/errors.
- Production build: passed, 445 pages.
- `git diff --check`: passed.
- Home regressions: 4/4 passed in 45.6 seconds, including all 96 combinations, actual navigation/search/filtering, fresh/mixed/reference-only/completed progress, CSS repeated lessons, favorites/history isolation and keyboard actions.
- Full Playwright: all 86 tests passed on the final application build across the full run and its continuation. The full run reported 84 successful tests before a process interruption stopped both temporary servers without an application error in their logs. Only the final temporary 3007 server was restored; the remaining two tests passed in 25.7 seconds. An uninterrupted final 86-test reporter summary was not produced. The initial build's mobile recent-card regression was fixed and its strict matrix passes on the final build.
- Catalog/content/executable validation: passed. Python 88 entries/207 snippets/five locales; C++ 121 entries; JavaScript 40 entries/44 executable examples; C# 52 entries/64 successful browser programs with diagnostics, Stop/timeout/recovery and cache reuse; HTML 54/CSS 57 entries and 153 parsed/validated example documents. C++'s real browser compiler also validates 124 catalog programs/challenge solutions in the full suite.
- Visual comparison: passed on the final production build. Six homes × four widths (390/768/1024/1440) × EN/TR × dark/light produce 96 browser contexts and 192 rendered states with fresh and mixed progress. All 16 complete-page sheets, 16 progress sheets, region comparisons and the label-hidden skeleton were reviewed. All routes return 200; there are no failed local responses, page errors, overflow, clipped source, nested interactive controls or home runtime binary downloads. The 1,152 keyboard focus samples and 12 additional search focus probes pass. All six clearly share the same page skeleton and interaction hierarchy.

No new P0/P1 issue has been found in this home pass. Natural title/source wrapping and differing catalog/topic counts produce legitimate differences in page height. The previously documented public C# cold-start delivery latency risk is outside this scope; this pass neither changes delivery infrastructure nor claims to resolve it.

The production 3005 PID also changed during the external process interruption. The audit records that process drift without resetting the baseline; source protections and the production build ID still match. No deployment, infrastructure edit or production restart was performed by this pass.

Local validation evidence is retained in the ignored `test-results/home-alignment/` directory: a Playwright coverage summary and native resumed-run report, completed executable-example reports, visual matrix measurements, search focus checks, production build log, scope audit, cleanup proof and representative desktop/mobile/label-hidden comparison images.

Cleanup stopped the owned test server, detached both `node_modules` junctions and removed both isolated project copies. Automatic approval review rejected deletion of the remaining ignored `.tools/home-ux` helper folder, including a separately verified literal workspace path, with only “blocked by policy” as its reason. That helper folder remains; no alternative deletion mechanism was used to bypass the rejection. These helpers are not application implementation or production assets.
