# C++ / Python ergonomic alignment

Validated locally beneath `/formethods` on port 3005, using the production build `PMfKG19oJl6opKt3HPJHJ`. Python is the unchanged reference; this pass changes C++ presentation and lesson interaction only.

## Presentation changes

- Detail pages use Python's full page width, breadcrumbs, mono API heading, header Save action, signature row and compact metadata. The former C++ 960 px nested width cap is removed. Include copying remains available in the metadata row.
- The main learning region directly reuses `.practice-layout`, `.example-panel` and `.editor-panel`: 40/60 desktop columns with a 34 px gap, switching to Python's single-column, editor-first flow at 900 px.
- The left column contains escaped, formatted C++ source, Copy, the existing explanation and Load example. Loading updates the controlled editor and focuses it without remounting, navigation or automatic execution; stdin and reference output remain intact.
- Embedded and dedicated editors use the same `.sandbox`, toolbar, file header, source, gutter, focus state and output primitives as Python. Source geometry is 280 px high, 12 px text with 1.9 line height, a 44 px desktop / 34 px mobile gutter and the same padding.
- Toolbar order is Copy, Download, Reset, Run/Stop. Utilities are quiet and the primary action remains on the right. The mobile download label is compact while its localized accessible name remains unchanged. At 390 px the idle toolbar is 93.14 px high in both EN and TR, matching Python.
- C++ status icons and the shell's presentation status follow Python's output grammar. Raw C++ states remain available on `.cpp-runtime-status`. stdout, stderr, compiler diagnostics, runtime errors and timing metadata stay inside the integrated output body, which now reserves Python's 130 px idle height. Error colors reuse Python's existing light/dark values.
- stdin remains a collapsed secondary disclosure before output. Expected output remains a clearly labeled, secondary reference disclosure, separate from actual execution output. Runtime limitations and Download remain available.
- Notes and technical details use the shared caution and disclosure styles. Mark learned moves below the lesson; the existing next-API link precedes related content. Existing challenge execution and its separate editor are preserved.
- Explore uses Python's heading, search, filters, result row, empty state, three/two/one-column grid, 14 px gaps, card typography, hover and focus. Related cards use the same new C++ card component. Save stays a separate button beside the native detail link, with no nested interactive elements. Long API names keep their parentheses together when wrapping.
- Learn reuses Python's progress panel, chapter summaries, numbered/completed step markers, current-step treatment, summary spacing and native accordion interaction. The same C++ learning entries, links, reset confirmation and persistence remain in use; completion markers on the path remain read-only.

## Scope preservation

The before/after SHA-256 check covers 2,388 existing protected files, including all language catalogs, runtime hooks/Workers/assets, routing, deployment configuration and the external Cloudflare configuration. No unexpected changes were found. The only protected-file exception is exactly two source textarea selector updates in `tests/cpp.spec.ts`; reversing them restores its baseline hash. All existing assertions remain unchanged.

The existing C++ Home, legacy Home/Compare card, Compare, Challenge and dedicated Playground page functions remain byte-for-byte unchanged. The Sandbox Run, Reset and Download function bodies are unchanged. The original stylesheet is an exact prefix of the final stylesheet; every added rule is scoped to C++ presentation.

No compiler, Worker, caching, timeout, memory, source/output limit, localization architecture, catalog or persistence change was made. No other language was redesigned. No external project or Cloudflare configuration was changed during this pass.

## Validation

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm run lint -- --no-cache` | Passed |
| `npm run build` | Passed, 445 generated pages |
| `git diff --check` | Passed |
| `npm run test:cpp` | Passed: 121 APIs, 10 learning sections, 7 comparisons, 3 challenges and bilingual search |
| `npm run test:catalog` | Passed: Python 207 snippets, JavaScript 44 programs, C# 64 programs plus errors/Stop/recovery/cache, HTML/CSS 153 documents and live checks |
| Focused alignment + existing navigation/include tests | 6/6 passed |
| Existing C++ page and runtime regressions | 10/10 passed; 124/124 real browser programs produced the expected output |
| C++ warm cache / Worker restart | Passed; cold 2,389 ms, warm 1,355 ms, zero binary network fetches on cached restart |
| Full Playwright suite | 72/72 passed in 9.0 minutes on the final production build |
| Visual matrix | Passed: 112 contexts, all 56 comparison sheets reviewed, 48/48 paired geometry/style checks; EN/TR, dark/light, 390/768/1024/1440 px |

The focused tests cover example Copy/Load, editor identity/focus, preserved stdin, Reset, lazy loading, expected/actual output separation, favorites/progress/history isolation, native detail/related/path navigation, category counts, composed filters, empty reset, separate keyboard saving and exact shared geometry/style comparisons. The existing C++ runtime tests additionally execute all 124 catalog/challenge programs and verify real Run/Stop, stdout/stderr, diagnostics, input, limits, timeout, recovery, lazy loading and warm-cache reuse.

No native C++ compiler is configured in this environment; the optional native execution stage is skipped. Actual C++ execution is checked using the production browser compiler rather than claiming native validation.

All required checks are complete. No known P0/P1 regression remains in this pass. Existing runtime restrictions remain unchanged.

Visual evidence and metrics are under `.tools/cpp-ux/reference/`, with the final audit in `final-audit.md`. No horizontal page overflow, browser exceptions or nested card controls were found. Runtime restrictions, C++-specific disclosures, syntax and text-dependent heights are intentional differences. The strict same-component-family verdict is yes: the editor, action, output, grid and lesson structures belong to the same ForMethods component family. No P0/P1 presentation issue remains.

## Changed files

- `src/components/cpp-experience.tsx`
- `src/components/cpp-detail-learning.tsx` (new)
- `src/components/cpp-entry-card.tsx` (new)
- `src/components/cpp-sandbox.tsx`
- `src/app/globals.css` (C++-scoped additions only)
- `tests/cpp-alignment.spec.ts` (new four-test regression file)
- `tests/cpp.spec.ts` (two source selector updates)
- `docs/cpp-python-alignment.md`

Production smoke command: `npm start -- --hostname 127.0.0.1 --port 3005`. This pass prepares and validates the current working tree; it does not change deployment or proxy configuration.
