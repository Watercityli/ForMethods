# V5 final validation — 4 October 2026

The existing implementation was preserved. Local production validation passed,
including **49/49 Playwright tests (6.9 minutes)**. Public C# execution is still
blocked by one runtime asset returning HTTP 404. This is not a fully green
production release; the delivery blocker below must be resolved before sign-off.

Measured browser records and the asset-audit result are preserved in
[`v5-validation-evidence.json`](v5-validation-evidence.json).

## Runtime and product

- Actual browser-reported versions: **.NET 10.0.12; Roslyn 5.9.0.0**. Source is
  parsed as C# 14. Official .NET WebAssembly hosts Roslyn compilation and emitted
  IL execution locally; no execution backend receives source code.
- Every Run creates a fresh module Worker. Stop, Reset and navigation terminate
  it. Preparation, compilation and execution deadlines are 90, 30 and 5 seconds.
  Infinite-loop cancellation, timeout and immediate successful recovery passed.
- Top-level await, explicit synchronous/async Main, collections/LINQ, batch stdin,
  separate stdout/stderr, Roslyn diagnostics and runtime exceptions passed.
- Source/input limits are 100,000/10,000 characters. Each output stream is bounded
  to 25,000 characters. Existing limits and runtime architecture were preserved.
- C# has **10 categories, 52 APIs, 10 learning chapters, 8 comparisons and 5
  challenges**. All 52 catalog examples and 5 challenge solutions executed in
  the real browser runtime. The standalone validator additionally checks seven
  representative successful programs: **64/64**, plus failure/lifecycle cases.
- Routes are `/formethods/csharp`, `/explore`, `/learn`, `/compare`, `/playground`
  under that C# prefix and 52 category/API detail routes. The shared selector,
  search and runtime dispatch support all four programming languages.

## Measured local production cold/warm behavior

Fresh Chrome browser context, production build at
`http://localhost:3005/formethods/csharp/playground`. The measured program was
`await Task.Delay(100); Console.WriteLine("V5 C#");`. These are local production
measurements, **not successful public-network C# measurements**. Timing varies
with the machine and load; the full regression was running concurrently.

| Measurement | Observed value |
| --- | ---: |
| Packaged assets, 196 manifest entries | 23,089,928 bytes |
| Sum of decoded asset sizes | 54,316,047 bytes |
| Cold runtime binary/reference downloads | 22,574,223 bytes, 189 requests |
| Cold response bodies including compressed JS and manifest | 22,702,760 bytes |
| Response headers for those cold requests | 59,333 bytes |
| Runtime ready, from Worker construction | 708 ms |
| First compilation phase | 1,057 ms |
| First execution/result phase, including explicit 100 ms delay | 159 ms |
| Total first Worker run | 1,928 ms |
| First Run click through observed UI success | 2,379 ms |
| Next two fresh Worker runs | 1,672 / 1,756 ms |
| Next two UI-observed runs | 1,859 / 1,853 ms |
| Warm binary re-downloads | **0 requests / 0 bytes** |
| Binary bytes reused by each warm Worker | 22,574,223 bytes |

Ready time includes downloads, decompression, reference registration and runtime
initialization; CPU-only initialization was not independently isolated. Request
body sizes are measured by Playwright, not inferred from decoded file sizes.
They exclude the HTML/page bundle and the small Worker entry script. The complete
package also contains license/notices that execution does not download.

Compressed binaries use Cache Storage `formethods-csharp-v1`. Small JS modules
use HTTP caching. Both subsequent runs created new Workers; no `.gz` requests
were added. The Playwright suite also verified reuse after page reload, lazy
loading, stopping preparation, real offline failure and recovery after restoring
the connection. All application runtime URLs remained under `/formethods`.

## Regression results

| Check | Result |
| --- | --- |
| Python 3.12: 88 entries, five locales | 207 executable snippets passed |
| C++20: 121 entries | 124 native programs passed; all 124 also passed in browser |
| JavaScript ES2024: 40 entries | 44/44 executable examples passed, including browser coverage |
| C# 14: 52 entries | 64/64 successful validator programs; 57/57 catalog/challenge programs also passed in production Workers |
| `npx tsc --noEmit` | Passed |
| `npm run lint -- --no-cache` | Passed |
| `npm run build` | Passed |
| `git diff --check` | Passed |
| Full Playwright suite | **49/49 passed** |
| Local production four-language smoke | Passed |

C# EN/TR, dark/light, 360/390/768/1024/1440 px, long generic signatures and compiler
diagnostics passed without document overflow. Desktop dark and mobile Turkish
light screenshots were also inspected. C# transitions to/from every other
language, section-preserving routes, keyboard/typeahead, Escape, outside click,
menu placement and selected state passed. Progress, saved entries, history,
refresh and language-specific reset preserve the existing language namespaces.
The existing global six-item history capacity remains unchanged.

## Public deployment result and remaining P1

On `https://egun.dev/formethods`, all four homepages, Explore/search, Learn,
Compare and a detail route per language were checked. Python, JavaScript and C++
executed real code. C# Playground rendered but its runtime could not initialize.

The following exact asset returns **200 locally and 404 publicly**:

`/formethods/csharp-runtime/v1/System.Runtime.Serialization.Formatters.0tva4xapi7.dll.gz`

The local file is 31,827 bytes and is included in the verified distribution and
public directory. A public HEAD audit found **195/196 assets returned 200**, with
only this file returning 404. A fresh query-string request also returned 404
with `cf-cache-status: MISS`; restarting the ForMethods production server did
not change that result. The public response is an Express `Cannot GET` response.
This proves a delivery discrepancy; its exact upstream cause was not established.
No Cloudflare, reverse-proxy or other project configuration was modified.

Consequently, public C# cold-start completion, warm execution and binary cache
reuse **remain unverified**. Local measurements above must not be presented as
public deployment timings. The delivery path must serve the complete distribution
at its exact manifest URLs, then the public smoke must pass. Existing cached 404
responses may also need to expire or be invalidated by the deployment owner.

**Known P0 defects: none found. Known P1: public C# execution blocked by the asset
404 above.** Local passing tests do not close this production blocker.

## Final-pass changes and reproduction

Only validation was refined during this resume: the lazy-loading test now uses
browser-wide offline mode, because route interception did not reliably intercept
native module-Worker fetches. Its failure, recovery and cache assertions remain.
Selector coverage now explicitly covers every transition to/from C#. The V5
smoke verifies all four sets of surfaces, empty/result search recovery, records
network sizes and Worker phases, and correctly treats query strings on the base
path as inside the deployment. No catalog, feature, design or runtime redesign
was introduced in this resume.

Major existing V5 systems: `runtime/csharp/`, `public/csharp-worker.js`,
`src/hooks/useCsharp.ts`, `src/components/csharp-sandbox.tsx`,
`src/components/csharp-experience.tsx`, `src/data/csharp/`, `src/app/csharp/`, the
shared language registry/menu/search/dispatch, runtime asset packaging and
`next.config.ts`. Final validation code is in `tests/csharp.spec.ts` and
`scripts/smoke-v5.cjs`.

Production start command: `npm start -- --hostname 127.0.0.1 --port 3005`.
The full regression used the same fresh build on temporary port 3006, which was
stopped afterward. Port 3005 remains available. The proxy must preserve the
entire `/formethods` prefix and serve all descendants; see `deployment.md`.

Run `npm run test:catalog` (with `CPP_COMPILER` set to an available C++20 compiler),
then `npm run test:e2e`. Run `node scripts/smoke-v5.cjs` locally; for public smoke,
set `SMOKE_ORIGIN=https://egun.dev`. Smoke reports are written under
`test-results/v5-smoke/`; Playwright cleans `test-results` when a suite starts.

## Other verified limitations

No NuGet packages, native libraries, host filesystem, DOM or network access from
submitted C# programs. Stdin is supplied before Run. The runtime is single-threaded
with invariant globalization; blocking task waits may fail or time out. Unfinished
background tasks end with the Worker. There is no per-program heap quota beyond
browser memory constraints. Storage-denied contexts cannot retain the persistent
binary cache. Browser execution was validated in installed Chrome, not certified
across every Firefox/Safari version. C#/C++/JavaScript educational localization is
EN/TR; other selected locales use the existing explicit English fallback.
