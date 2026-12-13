# C# → Python ergonomic alignment

Implemented 2026-10-07 in the actual application components. Python remains the unchanged canonical reference. Production build: `gHYOvWe1qZsBmpS0Cao5R`, served at `http://127.0.0.1:3005/formethods`.

## Application changes

- **Detail structure:** reuses Python's `.method-heading`, `.signature-row`, `.facts`, `.practice-layout`, `.gotchas`, `.technical`, `.completion-panel`, `.lesson-navigation` and `.method-grid`. The practice region has the same 40/60 columns, 34px gap and `01 / EXAMPLES` / `02 / TRY IT YOURSELF` hierarchy. Below 900px, it follows Python's editor-first single-column flow.
- **Left example:** a lightweight formatted `main.cs` sample, Copy, the existing description and Load example. Loading updates the mounted controlled editor and focuses its source field without navigation, automatic execution, clearing actual output or changing stdin. The left column contains no runtime controls.
- **Embedded and dedicated Playground:** same toolbar dimensions, quiet Copy/Reset, right-hand primary Run/Stop, file row, gutter, source padding, focus treatment, radius, borders and Output/status header as Python. The existing source editor remains 280px tall with the shared 12px/1.9 typography. The dedicated page's existing starters, descriptions and runtime information remain intact.
- **Output and preparation:** canonical compact status icons and header. Ready, Preparing runtime, Compiling, Running, Completed, Compilation failed, Runtime error, Stopped and Timed out retain their real meanings. Diagnostics, stdout, stderr and exceptions appear in the shared output surface with concise semantic labels; there is no new diagnostics dashboard or preparation card. Existing captured text and warning/error information are preserved.
- **Stdin and reference output:** the existing collapsible stdin control stays within the shell as a secondary row; its expanded field is compact and theme-aware. Expected-output feedback still compares actual stdout only after a successful run with matching source and stdin. Catalog output never substitutes for execution output.
- **Explore:** actual Python page width, search, filter row, result count/reset, empty surface, method grid and compact native linked cards. The grid follows the shared 3/2/1 responsive columns and 14px gap. API identity and compact version metadata remain visible. Save is a separate keyboard-accessible sibling control outside each link.
- **Progress and navigation:** favorite remains in the heading; learned/completion moves to the standard bottom position. The chapter/progress strip follows breadcrumbs. Previous/Next derives from the existing 52-entry C# path; boundaries return to C# Learn. Related cards use the same card component and grid as Explore. Existing challenges remain intact and use the same aligned Playground shell.
- **Learning:** existing ten chapters use Python's progress/chapter/step surfaces and native collapsible sections. Continue is the primary action in the progress panel; the existing confirmed Reset remains secondary at the bottom. Step completion markers reflect the same stored state, without adding new completion behavior.
- **Responsive, EN/TR and themes:** the shared breakpoints and mobile toolbar treatment are used at 390/768/1024/1440. Page widths are 350/696/952/1168px respectively. Turkish statuses, controls and helper text fit the shell. Themes reuse existing shared tokens, including focus and error treatment.

## Scope preservation

The C# Worker, hook, runtime adapter, sidecar, .NET 10.0.12, Roslyn 5.9.0.0, C# 14, manifests, packaged binaries, asset loading, lazy preparation, cache behavior, stdin handling, captured streams, diagnostics serialization and compiler behavior are unchanged. The existing preparation/compile/execution limits remain 90/30/5 seconds. Stop and recovery are unchanged.

Catalogs, educational text, progress/favorites/history persistence, routes, `/formethods`, deployment, immutable cache headers and Cloudflare are unchanged. Other language implementations are unchanged.

An independent audit compared 2,396 protected files: 2,395 were byte-identical; the remaining existing C# test differs only by two mechanical selectors required by the new presentation. Reversing those selectors restores its original hash. All original stylesheet bytes are an exact prefix; 41 appended selectors are scoped to C#. Fourteen sandbox behavior-contract checks passed. Home, Compare, Challenge, the legacy card and shared C# heading/content functions are text-identical. The dedicated Playground differs only in its outer class.

## Validation

| Check | Result |
| --- | --- |
| TypeScript, `npx tsc --noEmit` | Passed |
| ESLint, `npm run lint -- --no-cache` | Passed |
| Production build, `npm run build` | Passed; 445 pages |
| `git diff --check` | Passed |
| C# catalog validation | 52 APIs, 10 categories, 10 chapters, 8 comparisons, 5 challenges |
| C# executable/runtime validation | 64 successful programs; compiler/runtime errors, Stop, timeout, recovery, cache and base-path requests passed |
| New focused alignment tests | 5/5 passed in 46.9 seconds |
| Full production Playwright suite | 82/82 passed in 9.6 minutes, including all eight existing C# tests |
| Actual paired Detail/Playground/Explore matrix | 96 page contexts; 48/48 geometry/style comparisons passed |
| Additional Learn inspection | 16 page contexts passed |
| Isolated Playground and long generic API inspection | 32 shell captures and 16 long-generic detail contexts passed |
| Public long compiler diagnostics | EN/TR, dark/light, 390/1440; eight settings without page overflow |
| Settled real compiler-diagnostic visual inspection | Eight local production settings passed; stable theme colors, readable wrapped diagnostics, enabled Run, no overflow |
| Final independent public cold run | Passed; fresh browser context, 189 binary requests, 22,574,223 downloaded bytes, zero cached bytes |

The focused tests verify real Copy/Load/Reset, retained stdin and actual output, reference-output guards, runtime preparation and execution, all 52 lesson positions and boundary links, native keyboard navigation and saving, scoped favorites/completion/history, every Explore category and composed filter, empty reset, hover/focus and shared geometry across all 16 viewport/theme/locale settings. Existing tests were not weakened; only two selectors changed to follow the real new hierarchy.

No horizontal page overflow, nested card controls or browser exceptions were found. Full working regions, lower detail, technical content, related cards, completion/navigation, focused editors and empty states were inspected. Long CS0103 diagnostics were also captured after the shared theme transition finished in all eight EN/TR, dark/light, 390/1440 settings; actual output remained readable and Run remained enabled. Intermediate theme-transition frames were excluded from settled visual proof.

**Strict visual verdict:** with language labels and syntax hidden, Python and C# clearly belong to the same ForMethods component family. C# keeps the secondary stdin row, real preparation states and compiler-specific output; these adapt the shared shell without adding a separate visual system.

## Public production safety

The real public page, `https://egun.dev/formethods/csharp/playground`, served the exact final build. Runtime loading remained lazy. All requested runtime assets returned 200 with the existing immutable cache policy; no runtime asset 404 or browser exception occurred.

Real public execution verified stdin/stdout/stderr, async LINQ, compiler diagnostics, long CS0103 diagnostics, runtime exceptions, Stop, execution timeout, recovery, Copy and Reset. After preparation, async LINQ completed in 2.080 seconds. Warm execution and a subsequent reload each requested **zero binary downloads**, reused 22,574,223 cached compressed bytes, and reported zero downloaded bytes. Reload execution completed in 1.935 seconds.

**Cold-start limitation:** two real public cold preparations reached the unchanged 90-second loading limit. In the instrumented attempt, 175 of 176 core binaries had been cached; the large `Microsoft.CodeAnalysis.CSharp.au91cz1jo5.dll.gz` body was outstanding. The next run in the same browser context recovered in 30.159 seconds, reusing 13,718,310 bytes and downloading only the remaining core binary and 13 reference binaries (8,855,913 bytes). Once all 189 binaries were cached, warm runs, Stop recovery, timeout recovery and reload needed no binary downloads.

A final independent cold run, after the full suite completed, used another fresh browser context and passed in **89.675 seconds**. It downloaded all 189 required binaries (22,574,223 compressed bytes), reused zero cached bytes, reached runtime ready in 87.994 seconds, compiled, and produced `Ada / Eren / True` stdout and `notice` stderr. All 194 runtime/Worker requests returned 200. The large CSharp assembly returned headers in 73ms but needed another 86.374 seconds to complete its body. This confirms actual cold execution rather than counting the earlier partial-cache recovery as cold success.

The earlier cold-start failures remain a real limitation. Runtime limits, assets, delivery, cache configuration and infrastructure were not modified to make the test pass. No new P0/P1 UX or runtime regression was found; public first-run reliability remains a production concern because the observed transfer duration is close to the existing preparation limit. No P0 issue remains; cold-start delivery latency is recorded as a remaining P1 production risk outside this UX change.

## Files changed in this pass

- `src/components/csharp-experience.tsx`: Detail, Explore and learning hierarchy; existing-route lesson navigation/progress; dedicated Playground outer class.
- `src/components/csharp-detail-learning.tsx`: Examples/Try It structure and controlled Load flow.
- `src/components/csharp-entry-card.tsx`: shared Explore/related cards and separate Save control.
- `src/components/csharp-sandbox.tsx`: toolbar, status and output presentation.
- `src/app/globals.css`: C#-scoped alignment styles.
- `tests/csharp-alignment.spec.ts`: five behavioral and visual regression tests.
- `tests/csharp.spec.ts`: two presentation selector updates, with assertions preserved.
- `docs/csharp-python-alignment.md`: this final record.

Temporary preparation scripts, text fragments, snapshots and browser-analysis artifacts under `.tools/csharp-ux` were removed after validation. They are not application implementation or dependencies.
