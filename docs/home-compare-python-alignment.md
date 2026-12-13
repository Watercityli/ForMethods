# Global Home menu and Compare: Python canonical UI

This pass continues the existing working tree. Python Home and `ComparisonPage` remain unchanged. The five technology Homes already use `TechnologyHome` and Python's actual Home classes from the previous completed pass; no Home changes were necessary here.

## Audit before implementation

Classification: A = canonical/aligned; B = mostly aligned; C = structurally different; D = missing/unsupported. The audit describes source in the current working tree, rather than the older build still served by the production process on port 3005.

| Technology | Before Home | Before Compare | Changes in this pass | Final |
| --- | --- | --- | --- | --- |
| Python | A | A | None; immutable reference | A / A |
| C++ | A | C | Canonical anchor index, sections, joined comparison sides and existing source examples | A / A |
| JavaScript | A | C | Same surfaces, with existing return/mutation facts and reference actions | A / A |
| C# | A | C | Same surfaces; existing property names, metadata and reference actions preserved | A / A |
| HTML | A | C | Canonical anchor index and paired source surfaces; existing live-example links preserved | A / A |
| CSS | A | C | Same HTML adaptation using existing CSS snippets and live-example links | A / A |

All six Compare experiences are supported. Existing section counts remain Python 9, C++ 7, JavaScript 7, C# 8, HTML 6 and CSS 8: 45 existing pairs in total.

## Home verification

The existing technology Home composition reuses Python's `home-page`, `hero`, `hero-copy`, `hero-code`, `code-tab`, `code-body`, `hero-output`, `code-cta`, `home-search`, `home-resume`, `section-heading`, `type-grid`, `type-card`, `compare-banner`, `recent-section` and `method-card` presentation.

Hero geometry and preview chrome, Start/Continue and Explore hierarchy, search placement, numbered Learn/Compare sections, category grids, recent history and progress remain unchanged. Technology content, taxonomy, counts and scoped preferences remain intact. The previous scoped adjustment for long category labels remains intact.

## Compare implementation

The canonical Python experience is an anchor index followed by inline comparison sections. It has no search/filter control and no separate comparison detail routes. This pass follows that existing model, rather than adding another navigation or content model.

The five non-Python variants now use Python's real `page-heading`, `comparison-index`, `comparison-section`, `comparison-grid`, `code-sample`, `code-sample-heading`, `example-code` and `text-link` classes. Each pair uses one joined surface with two direct article children, rather than independent or nested language-specific cards. Headings, radii, dividers, padding, typography, column widths and responsive behavior inherit the canonical rules.

Existing decision summaries, side descriptions, category/header/version metadata, save controls, learned indicators, return/mutation facts and reference links are preserved. C++/JavaScript/C# source shown inline comes directly from the existing catalog. HTML/CSS source and the exact `?comparison=N&side=left|right` Playground destinations remain intact. Non-Python source is rendered as ordinary React text, with the existing localized `CopyButton`; it is never injected as markup or passed through the Python lexer.

Four small presentation primitives in `technology-compare.tsx` handle the anchor index, section, side and code chrome. Three obsolete helpers used exclusively by Compare were removed. The remaining additions to CSS are scoped to `.technology-compare` and cover text wrapping, compact metadata and existing facts/actions. No canonical Python rule was changed.

At 390px, comparison sides stack using Python's joined mobile surface. At 768/1024/1440, they remain balanced columns. Code can scroll inside its own surface, while the page remains within the viewport. Keyboard links, Copy and save controls use the existing focus-visible treatment. EN/TR and dark/light use the existing preferences/theme architecture.

## Scope and files

Production files changed in this pass:

- `src/components/technology-compare.tsx` — new small presentation primitives.
- `src/components/cpp-experience.tsx` — Compare only; obsolete Compare-only helper removed.
- `src/components/javascript-experience.tsx` — Compare only; obsolete Compare-only helper removed.
- `src/components/csharp-experience.tsx` — Compare only; obsolete Compare-only helper removed.
- `src/components/web-experience.tsx` — Compare only, shared by HTML/CSS.
- `src/app/globals.css` — scoped Compare additions only.

Validation/report files:

- `tests/compare-alignment.spec.ts` — localized source/content, anchor/deep-link/clipboard, reference/live-example navigation, scoped saving and technology switching, plus 96 canonical-style/responsive/focus settings.
- `tests/cpp.spec.ts` — one obsolete Compare selector changed; the seven-section assertion is retained.
- `docs/home-compare-python-alignment.md` — this report.

Source/hash auditing confirms all six Home implementations, Python Compare, other functions in the four experience files, existing global CSS prefix, Explore/Learn/detail/Playground systems, catalogs, runtime code/assets, routes, preferences, deployment/basePath configuration and infrastructure remain unchanged. All pre-existing working-tree changes are preserved.

## Validation

All required checks passed:

| Check | Final result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npm run lint -- --no-cache` | Pass |
| Normal `npm run build` | Pass; 445 static pages |
| `git diff --check` | Pass |
| Home tests | 4/4 pass |
| Compare tests | 3/3 pass |
| Full Playwright suite | 89/89 pass in one uninterrupted run, 11.9 minutes; no failures, skips or flaky tests |
| Browser visual matrix | 96 Home contexts and 96 Compare contexts; 288 rendered states |
| Visual review | 96 inspected sheets, including masked families, every comparison section and progress/history; representative focus and actual technology-switch views |
| Keyboard/responsive checks | 1,744 focus-control instances; all 12 real Home/Compare technology switches passed |
| Browser errors/overflow | Zero page errors, failed same-origin responses, page overflow, missing anchors, nested interactive controls or unexpected runtime requests |

The full suite includes real Python execution, all 124 C++ catalog/challenge programs, C# catalog/challenge compilation and execution, JavaScript Worker execution, runtime Stop/timeout/recovery/cache regressions, and HTML/CSS live preview and sandbox restrictions. None of these systems were modified.

Hash auditing verifies 2,402 protected files (407,501,466 bytes), every non-Compare statement/function in the changed adapters, and the original 105,636 CSS bytes are unchanged. Source changes are limited to the six production files and three validation/report files listed above; temporary analysis/capture helpers are not counted as implementation.

No new P0/P1 issue was found. Evidence is retained under `test-results/menu-compare/`, including `full-playwright.json`, `source-scope-audit.json`, `validation-summary.json`, and `visual/review.md`, `visual/matrix.csv` and `visual/evidence-manifest.json`.

The normal `npm run build` uses an exact isolated source copy and the unchanged Next.js configuration. Testing uses `http://127.0.0.1:3007/formethods`; the existing production server on port 3005 and its build output are not replaced or restarted. No deployment is performed.

After validation, only the verified temporary server on port 3007, its dependency junction and its staging directory were removed. The original production process and build ID remain unchanged; validation evidence remains available.
