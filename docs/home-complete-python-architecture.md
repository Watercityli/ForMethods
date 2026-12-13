# Complete Python Home architecture — corrective audit

This pass changes only the five non-Python Home presentations. Python is the canonical implementation and remains byte-for-byte unchanged. The before audit used the current working-tree source in a separate production build, rather than the older application running on port 3005.

## 1. Actual Python section map, top to bottom

The full rendered page and `src/components/home.tsx` agree on this order:

1. **Hero**: eyebrow, heading, lead, two inline technology-discovery links, primary Start/Continue/Browse action and secondary Explore action, three-part metadata. Its right-hand lightweight preview contains file row, four code lines, Output, and Playground link.
2. **Search**: native GET form targeting the active technology's Explore page.
3. **Resume / learning progress**, conditional: after Search and before Learn. Contains guided-path progress, next lesson or completed-path state, and an optional saved-count link to filtered Explore.
4. **01 / Learn**: section heading, subtitle, learning-path action, complete category grid, category counts and conditional chapter progress.
5. **02 / Compare**: accent banner, existing first comparison, explanation and secondary comparison action.
6. **Recently viewed**, conditional: shared localized heading and direct linked cards with passive learned/saved indicators.
7. **End of Home and shared Footer**: no intervening product section. Footer belongs to the application layout.

There is no separate Saved shelf, suggested-content shelf, featured block, statistics section, or secondary discovery section below Recent in the actual Python Home. The Playground entry exists inside the hero preview, and resume appears before Learn. Fresh or foreign-only preferences omit Resume and Recent. Saved-only and learned-only preferences add Resume; valid recent history adds Recent. These omissions reproduce Python's existing empty-state behavior.

## 2. Existing Home routes

| Technology | Public path |
| --- | --- |
| Python | `/formethods/` |
| C++ | `/formethods/cpp` |
| JavaScript | `/formethods/javascript` |
| C# | `/formethods/csharp` |
| HTML | `/formethods/html` |
| CSS | `/formethods/css` |

The root Home already respects the remembered technology. Select Python through the existing technology selector or a Python discovery link to view its canonical root Home. Routing and this preference model are unchanged.

## 3. Before: complete-page mismatch table

| Home | Hero | Search | Resume / Learn | Compare | Recent | Lower page / Footer |
| --- | --- | --- | --- | --- | --- | --- |
| Python | Canonical | Canonical | Canonical | Canonical | Canonical | Canonical |
| C++ | Discovery row absent; four metadata fields; custom Output label | Shared shell already aligned | Catalog rather than guided-path progress; only six of ten existing topics | Shared banner; action did not target first pair | Three-card limit; custom heading; wrapper and favorite button | Extra Saved shelf before Recent |
| JavaScript | Discovery row absent; four metadata fields | Shared shell already aligned | Catalog progress; custom heading wrapper and final mobile card rule | Shared banner; missing first-pair anchor | Custom heading; wrapper and favorite button | Extra Saved shelf before Recent |
| C# | Discovery row absent; four metadata fields | Shared shell already aligned | Catalog progress; custom heading wrapper and final mobile card rule | Shared banner; missing first-pair anchor | Custom heading; wrapper and favorite button | Extra Saved shelf before Recent |
| HTML | Discovery row absent; four metadata fields; Preview label | Shared shell already aligned | Catalog progress; custom heading wrapper and final mobile card rule | Shared banner; missing first-pair anchor | Custom heading; wrapper and favorite button | Extra Saved shelf before Recent |
| CSS | Discovery row absent; four metadata fields; Preview label | Shared shell already aligned | Catalog progress instead of unique guided lessons; custom heading wrapper | Shared banner; missing first-pair anchor | Custom heading; wrapper and favorite button | Extra Saved shelf before Recent |

Before screenshots include the whole category grid, all recent cards, extra Saved shelves and Footer. The audit did not filter away additional sections when comparing page structure.

## 4–5. Shared presentation and removed variants

`TechnologyHome` composes one complete Home skeleton for all five technologies. Small home-only primitives provide `HomePreview`, `HomeSearch`, `HomeTopicCard`, `HomeCompareBanner`, and `HomeRecentList`. The four existing adapter files supply technology content, catalog IDs, existing learning IDs, topics and navigation destinations; HTML and CSS use the same Web adapter.

These primitives reuse Python's actual markup hierarchy and existing shared CSS. Python itself and its general-purpose `MethodCard` were not refactored. Removed variants include the separate Saved shelf, recent-card wrappers and mutating favorite controls, the C++ three-card cap, four-field hero metadata, custom recent labels, and the technology-specific final-mobile-card override. C# remains a lightweight Home; no editor or runtime is embedded. HTML/CSS use the same complete Home shell.

## 6–11. Alignment of every section

- **Hero:** same two-column composition, discovery-link row, primary/secondary action placement, three metadata fields, file/code/Output/Playground preview hierarchy and shared shell. Existing snippets and preview output are retained. Discovery links select the destination through the existing preference API, including Python at the remembered root.
- **Search:** same immediately-following native form, icon, submit arrow, typography, control dimensions and width. Search remains technology-scoped.
- **Learn:** same numbered heading, action, card internals, counts, arrow and conditional chapter progress. All ten existing C++ chapters are now included rather than a six-chapter subset. Progress uses unique existing guided IDs and retains their original order; repeated CSS lessons do not increase the denominator twice. Catalog and Learn-page data are unchanged.
- **Compare:** same `02 / Compare` banner and CTA hierarchy. Each action targets the first existing real pair. No comparison content or Compare-page implementation changed.
- **Recent:** the same localized heading, direct native links, compact row/grid styling, passive learned/saved icons and hidden metadata treatment. All six valid recent entries remain visible. Foreign or invalid IDs cannot introduce another technology's history. Saving remains available through existing detail pages and filtered Explore.
- **Lower sections and Footer:** optional Resume is in Python's original position before Learn; completion and saved-count states match that hierarchy. No invented shelf remains between Compare, Recent and Footer. The shared Footer and its transition spacing are unchanged.

## 12. Responsive behavior

All Homes inherit Python's container, hero collapse, section gaps, card grid, borders and focus/hover rules. At 390px category cards use two columns with the final card spanning the row; at 768px three columns; at 1024/1440px five columns. Recent uses one, two or three columns respectively. Different category counts and text lengths may change page height, but not the page architecture or section spacing. Only localized overflow safeguards remain scoped to `.technology-home`; other CSS is unchanged.

## 13. Files changed in this corrective pass

- `src/components/technology-home.tsx`
- `src/components/technology-home-primitives.tsx` (new, used by the application)
- `src/components/cpp-experience.tsx` — Home adapter only
- `src/components/javascript-experience.tsx` — Home adapter only
- `src/components/csharp-experience.tsx` — Home adapter only
- `src/components/web-experience.tsx` — Home adapter only
- `src/app/globals.css` — technology Home overrides only
- `tests/home-alignment.spec.ts`
- `tests/cpp.spec.ts` — canonical Home assertions only
- `tests/javascript.spec.ts` — canonical Home heading, saved count and recent-card assertions only
- `tests/csharp.spec.ts` — canonical Home heading, saved count and recent-card assertions only
- This report

Validation scripts and before/after artifacts are retained under ignored `.tools/home-architecture` and `test-results/home-architecture`; they are evidence, not application implementation. Existing work elsewhere in the working tree is preserved.

## 14–16. Automated validation

The final uninterrupted full Playwright run passes **91/91 tests in 13.3 minutes**, with zero skipped tests, failures, flaky tests or runner errors. All six tests in `tests/home-alignment.spec.ts` pass within that run.

| Check | Result |
| --- | --- |
| Home navigation/search/Learn/Compare/Playground | Pass for all six Homes |
| Guided progress, saved items and scoped recent history | Pass, including foreign/reference-only IDs, completed paths and repeated CSS lessons |
| Canonical hierarchy/styles/focus/hover/responsive matrix | 96 settings pass |
| Complete conditional section and Footer comparison | 144 Home/state/width cases pass |
| Native hero discovery links and persistence | 12 destinations pass; 96 separate keyboard technology transitions pass |
| Home-only CPP/JS/C# mixed-state regression checks | 3/3 targeted checks pass and pass again in the full suite |
| Full Playwright | 91/91 pass; zero skipped/flaky/error results |
| `npx tsc --noEmit` | Pass after final test changes |
| `npm run lint -- --no-cache` | Pass after final test changes |
| `npm run build` | Pass; 445 routes generated |
| `npm run test:catalog` | Pass for Python, C++, JavaScript, C# and HTML/CSS |
| `git diff --check` | Pass |

The full regression run includes 124 real browser C++ programs, 64 real C# programs, 44 JavaScript examples/solutions, Python Run/Stop/Reset, and Web preview/sandbox/debounce regressions. Catalog validation additionally checks 207 Python snippets and HTML/CSS documents, declarations, selectors and challenges. The optional native C++ compiler check is skipped because that compiler is unavailable; all 124 real C++ browser executions pass.

Three older CPP/JS/C# Home assertions still expected the removed duplicate Saved shelf. Their replacements explicitly verify the single scoped recent card, saved-count link and canonical absence of that shelf; the JS/C# assertions also verify the passive saved badge and shared localized recent heading. Existing runtime, editor, localization and reset assertions are preserved.

Validation uses the exact-source normal production build on `http://127.0.0.1:3007/formethods`, build ID `CHDYDlDSFy2N6WSZmwbRn`, with unchanged Next configuration. On resume, source/staging hashes matched, so the already successful build was retained and only the isolated test server was started again. Existing production port 3005 and its output were not replaced. Native final results are retained in `test-results/home-architecture/full-playwright.json`; command/build/scope proofs are beside it.

## 17. Full-page visual matrix

The final matrix covers all six Homes × 390/768/1024/1440px × English/Turkish × dark/light: **96 settings**. Each setting is scrolled from hero through all category cards, Compare, optional recent history, and Footer in six preference states: fresh, foreign-only, saved-only, learned-only, six valid recent entries with saved/progress, and completed guided path. This produces **576 full-page state inspections**. Full-height captures and separate top/middle/tail sheets retain the lower sections without truncation. Additional native keyboard technology switching checks cover all 96 settings.

The actual Python page is measured alongside every technology: unfiltered section sequence, gaps, container/section widths, card geometry, heading styles, conditional sections, direct-link Recent grammar, last-section-to-Footer gap, keyboard focus, hover, localization, theme and overflow.

| Width | EN dark | EN light | TR dark | TR light |
| --- | --- | --- | --- | --- |
| 390 | Pass | Pass | Pass | Pass |
| 768 | Pass | Pass | Pass | Pass |
| 1024 | Pass | Pass | Pass | Pass |
| 1440 | Pass | Pass | Pass | Pass |

Each matrix cell includes all six Homes and all six preference states. Final `visual/final/analysis.json` records 576 complete scroll inspections with zero ordering, gap, geometry, style, focus, hover, row, state, overflow, browser or asset-request issues. `visual/final/review.json` records visual inspection of 48 top/middle/tail sheets covering every matrix cell, plus eight fresh/completed/masked sheets. Retained evidence includes 288 full-page screenshots, 48 masked screenshots and 168 comparison sheets. `visual/final/switching.json` records 96 passing native keyboard technology transitions without progress/favorite/history mutation.

## 18–19. Completion and severity

**Yes: all six rendered Homes now use the complete Python page skeleton from Hero to Footer.** All required conditional sections, lower-page cards, spacing, responsive behavior and preference states align. The remaining differences are technology content, counts, code, categories and navigation destinations.

No P0/P1 issue was found in this pass. Source-scope verification confirms Python Home, MethodCard, Compare, all 40 non-Home adapter functions, non-Home CSS declarations/imports and 2,397 protected files are unchanged. Runtime, catalog, preference architecture, routing, deployment/basePath and infrastructure are preserved. No deployment was performed.
