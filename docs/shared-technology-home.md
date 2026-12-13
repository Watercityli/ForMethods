# One Python-derived Home implementation

## Production architecture

The complete Python Home composition is now the production implementation for all six technologies. Its sections retain the original order through the shared application Footer. Adapters supply catalog content and destinations; they do not compose pages.

- Canonical composition: `src/components/technology-home.tsx` (`TechnologyHome`).
- Shared presentation: `src/components/technology-home-primitives.tsx`.
- Typed data contract: `src/components/technology-home-model.ts`.
- Data dispatch: `src/components/language-home.tsx` and `src/components/home-adapters/index.ts`.
- Footer: the existing `Footer` in `src/components/header.tsx` through the unchanged application layout.

Every Home uses this component tree:

```text
LanguageHome
└─ TechnologyHome
   ├─ HomeHero
   │  └─ HomePreview
   ├─ HomeSearch
   ├─ HomeResume
   ├─ HomeLearn
   │  └─ HomeCategoryGrid
   │     └─ HomeTopicCard × category count
   ├─ HomeCompareBanner
   └─ HomeRecentList
      └─ HomeRecentCard × valid recent count
RootLayout → Footer
```

`HomeResume` and `HomeRecentList` return no DOM when the corresponding scoped data is absent. All technologies still pass through the same component types. There is no additional Home section between Recently Viewed and the global Footer.

| Technology | Data adapter | Home route | Component tree |
| --- | --- | --- | --- |
| Python | `src/components/home-adapters/python.tsx` | `src/app/page.tsx` | The complete tree above |
| C++ | `src/components/home-adapters/cpp.tsx` | `src/app/cpp/page.tsx` | The complete tree above |
| JavaScript | `src/components/home-adapters/javascript.tsx` | `src/app/javascript/page.tsx` | The complete tree above |
| C# | `src/components/home-adapters/csharp.tsx` | `src/app/csharp/page.tsx` | The complete tree above |
| HTML | `src/components/home-adapters/html.tsx` | `src/app/html/page.tsx` | The complete tree above |
| CSS | `src/components/home-adapters/css.tsx` | `src/app/css/page.tsx` | The complete tree above |

All route files are thin wrappers around `LanguageHome`. It selects a **data factory** and renders `TechnologyHome`; it no longer dynamically selects six different Home component types.

## Removed alternate compositions

- Removed `Home` JSX from `home.tsx`; that module retains the existing `typeInfo` data used by Python Explore and the Python Home adapter.
- Removed `CppHome`, `JavascriptHome`, and `CsharpHome` from their experience modules.
- Removed `WebHome`, `HtmlHome`, and `CssHome` from `web-experience.tsx`.
- Removed the former dynamic component dispatch from `language-home.tsx`.
- No language-specific Hero, preview, Learn grid, Compare banner, Resume, or Recent implementation remains.

`HomeExplorer` is the existing Python **Explore** implementation and is unchanged. Detail, Explore, Compare, Learn, Playground, runtime, preference, and infrastructure implementations are outside this refactor.

## One edit changes all six Homes

Changing section order in `technology-home.tsx` changes all six Homes. Changing any shared Hero, preview, search, Resume, Learn, category card, Compare, or Recent presentation in `technology-home-primitives.tsx` changes all six Homes.

The Learn-to-Compare spacing uses the same `.compare-banner` presentation rule in `src/app/globals.css` for every technology. The stylesheet was not changed in this task; no adapter-specific spacing override was added.

Content differences remain data: labels, file names, syntax fragments, topic counts, standards, descriptions, comparison destinations, and category URLs. Python preserves `?type=` while the other catalogs preserve `?category=`. Python mutation metadata and muted category prefixes remain intact. Data-level text prefix/suffix fields preserve Python's original text shaping without introducing technology-specific card markup.

Progress uses existing guided-path IDs, saved items and history are filtered to the active catalog, and the original preference store is untouched. Home previews remain lightweight examples and initialize no runtime.

## Architectural regression coverage

`tests/home-architecture.spec.ts` compares the **actual mounted React function objects** for the canonical composition and every major section/card while navigating through the existing technology selector in one SPA document. It does not infer architecture from similar HTML or component names, and adds no production instrumentation. It checks all six technologies at 390/768/1024/1440, EN/TR, dark/light: 96 settings.

`tests/home-alignment.spec.ts` retains section order, whole-page/footer rhythm, navigation, category search, progress/resume, saved items, recent history, focus/hover, and responsive checks. Its Python root assertion now verifies the same explicit technology marker as the other five Homes.

## Python before/after proof

The unchanged previous production build (`CHDYDlDSFy2N6WSZmwbRn`) supplied the Python visual baseline. The final refactored production build (`iS0EjGkbbSGWmA2d6e7Ll`) was served at `http://127.0.0.1:3008/formethods`.

The 96 raw full-page image pairs cover 390/768/1024/1440, EN/TR, dark/light, and six preference states: fresh, foreign-only, saved-only, learned-only, six recent items, and completed learning path. **96/96 images are pixel-exact, with zero changed pixels.** Measured geometry, text, destinations, and styles also have zero differences. This includes the full category grid, Resume, Recently Viewed, and Footer transition.

The comparison uses unmasked raw RGBA images with no tolerance. Data-level text segmentation preserves the original Python glyph positioning as well as its layout. Standard QA evidence is saved in `test-results/shared-home-visual/python-before-after.json`; temporary capture/probe helper code is not part of the application.

## Files changed in this task

- Canonical/shared Home: `src/components/technology-home.tsx`, `technology-home-primitives.tsx`, new `technology-home-model.ts`, `language-home.tsx`, and the reduced `home.tsx`.
- Six data factories and their data-only dispatch/helpers: `src/components/home-adapters/{python,cpp,javascript,csharp,html,css}.tsx`, `index.ts`, and `content.tsx`.
- Thin route updates: `src/app/{cpp,javascript,csharp,html,css}/page.tsx`. The Python route already used `LanguageHome` and remains unchanged.
- Home-only deletions: `src/components/{cpp,javascript,csharp,web}-experience.tsx`. Their other functions remain byte-identical.
- Tests: updated `tests/home-alignment.spec.ts`, new `tests/home-architecture.spec.ts`.
- Documentation: this file.

No stylesheet, runtime, asset, catalog, non-Home route, preference store, deployment, or infrastructure source changed.

## Full-page responsive and interaction validation

The final production build was inspected at 390, 768, 1024, and 1440 pixels, in EN/TR and dark/light, for all six technologies. Six preference states per setting produced **576 complete full-page captures and scroll inspections**. The review includes upper, middle, and lower sections, Resume, empty and populated history, completed learning paths, and the Footer transition. Fifty-six comparison sheets were manually inspected across all 16 viewport/locale/theme combinations.

There were no section-order, shared-spacing, grid/style, focus/hover, history-row, state-isolation, overflow, nested-interaction, console-error, failed-response, or Home runtime-loading issues. All **96 keyboard technology transitions** passed. Different descriptions and category counts naturally change total page height; the shared layout rules, widths, card tracks, and section rhythm remain the same.

Evidence: `test-results/shared-home-visual/final/review.json`, `analysis.json`, and `switching.json`. React function identity evidence is in `test-results/shared-home/component-tree-proof.json` and the Playwright architectural test attachments.

## Scope preservation

The task-start baseline and final source audit prove **2,389 protected files** remain byte-identical. The 38 non-Home functions in the four experience modules also remain byte-identical; only their obsolete Home exports and corresponding import were removed. The complete stylesheet, all runtime code and binaries, catalogs, preferences, non-Home pages, and infrastructure configuration are unchanged. This task modifies 25 application/test/documentation files: 14 existing files and 11 additions, listed above.

The existing root production process and its `.next` build were left untouched. Validation used an exact source copy with the unchanged Next.js configuration and normal production build command under the existing `/formethods` base path.

## Final validation results

| Validation | Result |
| --- | --- |
| `npx tsc --noEmit` | PASS |
| `npm run lint -- --no-cache` | PASS |
| `npm run build` | PASS; 445 static pages, final build `iS0EjGkbbSGWmA2d6e7Ll` |
| `git diff --check` | PASS |
| Home tests | **7/7 PASS**, no skipped, unexpected, or flaky tests |
| Full Playwright suite | **92/92 PASS** in 763.83 seconds; no skipped, unexpected, flaky tests, global errors, or failure records |
| Actual shared React component identity | **96/96 settings PASS**, verified in the completed full Playwright run |
| Python before/after full-page parity | **96/96 pixel-exact**, zero changed pixels |
| Six-technology full-page visual/state review | **576/576 PASS**, all four widths, EN/TR, dark/light |
| Keyboard selector transitions | **96/96 PASS** |
| Catalog, snippet, and runtime validation | PASS; Python, C++, JavaScript, C#, HTML and CSS |
| Protected source audit | PASS; 2,389 files and 38 non-Home functions byte-identical |

The completed full suite covers Home navigation, technology switching, search, Learn and Compare destinations, Recently Viewed/history, progress/resume, saved-item isolation, all existing runtime regressions, localization, themes, and responsive behavior. Browser coverage uses the project's existing Chrome configuration. The optional native C++ compiler check was unavailable because `CPP_COMPILER` is not configured; the real browser C++ compilation/execution tests passed, including 124 catalog/challenge programs.

The first two full-suite attempts were interrupted when external process churn terminated ordinary Node processes, without a Playwright test failure. The completed run used a task-local **byte-identical** copy of the installed Node executable (same SHA-256 and Node v24.20.0), with the same application, test files, configuration, arguments, and limits. No application runtime or infrastructure workaround was added. Evidence is retained in `test-results/shared-home/full-playwright.json`, `playwright-summary.json`, `component-tree-proof.json`, and `validation-node-isolation.json`.

No P0/P1 issue remains observed in this task's architecture, visual, state, or regression validation. All six technologies route through the canonical Home composition; one shared layout edit changes all six, and one shared Learn-to-Compare spacing rule governs all six.

## Temporary-file cleanup

Removed the task-created `.tools/home-shared-refactor` workspace, including its 4,182 staging/helper files and temporary Node copy. Its dependency junction was detached without deleting the original dependencies. Only the verified task-owned production server on port 3008 was stopped; ports 3008 and 3009 are now free. The original port 3005 process, root `.next` build, prior validation tooling, and unrelated services were preserved.

Removed `.tools/home-shared-visual` and its eight capture/analysis helpers, 212 intermediate screenshots, and seven glyph/probe/debug files. Final screenshots, architectural proof, test reports, build/check logs, baseline/scope evidence, and cleanup records remain under the normal ignored `test-results/shared-home` and `test-results/shared-home-visual` directories. No task-only helper source remains in the product repository. Staging/server cleanup evidence: `test-results/shared-home/cleanup.json` and `server-cleanup.json`.
