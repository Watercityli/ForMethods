# Focused C# production asset investigation

## Status

The public C# asset failure is fixed. The exact root cause was outside the
ForMethods application: an unanchored Cloudflare Tunnel path regex. After explicit
user approval, only the dedicated ForMethods ingress rule was added and the
single shared tunnel connector was replaced. The runtime package, manifest,
generated resource map, active Next build and local proxy were correct and
remain unchanged. Exact-path public HTTP and cold/warm UI runtime checks pass.

Exact failing URL:

`https://egun.dev/formethods/csharp-runtime/v1/System.Runtime.Serialization.Formatters.0tva4xapi7.dll.gz`

## Three-layer trace

HEAD and GET were tested against the exact same path on 2026-10-04.

| Origin                   | Status | Content-Type               | Content-Length             | Cache-Control                         | ETag                   |
| ------------------------ | ------ | -------------------------- | -------------------------- | ------------------------------------- | ---------------------- |
| `http://127.0.0.1:3005`  | 200    | `application/gzip`         | 31827                      | `public, max-age=31536000, immutable` | `W/"7c53-1a10738cacb"` |
| `http://localhost:55754` | 200    | `application/gzip`         | 31827                      | `public, max-age=31536000, immutable` | `W/"7c53-1a10738cacb"` |
| `https://egun.dev`       | 404    | `text/html; charset=utf-8` | Absent; GET body 225 bytes | `max-age=14400`                       | Absent                 |

Public responses include `Server: cloudflare`, CF-RAY and CF-Cache-Status.
The first exact HEAD was EXPIRED; subsequent responses were HIT. A GET with a
unique `asset_probe` query was **MISS and still 404**, with the identical 225-byte
Express error document. Thus negative caching exists but is not the originating
cause. Fresh-query HEAD checks for all 196 manifest files found exactly one
failure; the other 195 returned 200.

After the fix, the exact public URL returned 200 with CF-Cache-Status EXPIRED,
then HIT. Its Content-Type is `application/gzip`, Content-Length 31827,
Cache-Control `public, max-age=31536000, immutable` and ETag
`W/"7c53-1a10738cacb"`, matching both local layers. GET bytes have the same
expected SHA-256. The unique-query public GET is also 200/MISS, and all
**196/196 manifest assets are accessible**. No manual cache invalidation was
required: the expired negative entry revalidated to the correct 200 response.
The cache behavior is preserved, including a subsequent exact-URL HIT.

Full headers, response hashes and all-file checks are recorded in
`.tools/csharp-asset-fix/before-trace.json` and `after-trace.json`.
Those persisted exact-URL snapshots show HIT; the initial EXPIRED observations
were captured in the separate HTTP command output during this session.

## Root cause

`~/.cloudflared/config.yml` has an `egun.dev` rule whose path is
`api/*`, forwarding to `http://localhost:3000`. Cloudflared's actual
`tunnel ingress rule` command matches the failing asset to this rule (#2).
The unanchored regex matches `api` inside the generated hash `0tva4xapi7`.
Ingress paths use regular expressions, and the first matching rule wins.
[Cloudflare configuration documentation](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/local-management/configuration-file/).

The request therefore reaches the unrelated Express backend, which has no
ForMethods runtime asset route, rather than the intended 55754 → 3005 path.
Directly requesting port 3000 reproduces the public 225-byte error document and
SHA-256 `0dac382f0623c401587cf702dd2bd01db29493a7ca104bd96b616612a66b8784`.
The 55754 proxy preserves `/formethods` and serves the correct file through Next.

## File, manifest and build identity

The distribution and public files use exactly the ASCII, case-sensitive stored
name `System.Runtime.Serialization.Formatters.0tva4xapi7.dll.gz`.
The manifest `name` omits only the final compression suffix. Its `stored` name
matches the physical file byte-for-byte. The generated `dotnet.js` resource map
names the same DLL and has the correct decoded integrity hash.

Distribution/public/local HTTP bytes are 31,827 bytes with SHA-256
`845dbd54f2ce2c3872ba2d9e2b80d62d773fb07de604368fb9aacb257f766dad`.
The decompressed DLL is 65,832 bytes with SHA-256
`7cb889e589ee1afe910b73980fc6e60ce7189739babe97e0edb0dc8475928821`.
The SDK publish gzip differs only in compression: its decoded bytes are identical,
and the reviewed packaging script recompresses them at level 9.

The manifest at 3005, 55754 and public is identical, SHA-256
`3f1a3c23d89a71a966aead9c21360a295a0451c806737176e04f64ad278cbf6a`,
with 196 files and the correct stored name/hash. Next does not bundle this public
binary into page chunks; `next.config.ts` verifies and copies the pinned package.
The running 3005 `next start` build matches `.next/BUILD_ID`:
`jAKBztQs2On5KO4Jg2Ufp`. No stale local build or binary/hash mismatch was found.

## Applied fix

The approved change adds an explicit ForMethods-only ingress rule before the
existing `egun.dev` API rule, keeping all existing rules intact:

```yaml
- hostname: egun.dev
  path: ^/formethods(?:/.*)?$
  service: http://localhost:55754
```

This restores the intended origin for the complete ForMethods prefix. Ingress
validation passed for 196/196 runtime assets and 20/20 representative ForMethods
URLs; all 13 API/admin/portfolio/boundary control routes retain their old target.
Live config exactly matches the reviewed proposal, differing from the backup by
these three added lines only. There is no binary rename, manifest alias, runtime
architecture change or global cache disabling.

Only the Cloudflared connector was restarted. The replacement registered a
connection before the old connector was stopped: PID 11484 → 32144. All four
Node listeners were preserved, including ForMethods PID 35400. No ForMethods
rebuild or Next restart was needed; its build ID remains unchanged. The normal
start command remains `npm start -- --hostname 127.0.0.1 --port 3005`.

The connector was relaunched independently of FastStart's in-memory child table.
FastStart source/configuration was not modified, and its global Stop was not
used, because it would stop unrelated Node services. Its existing launch command
will read the corrected persisted tunnel configuration on future launches.

Changed files are only the explicitly approved external
`~/.cloudflared/config.yml`, this report, and ignored investigation/
verification/backup files under `.tools/csharp-asset-fix/`. No application source,
existing test or other project file was changed.

## Validation

| Check                                                    | Result                                                                                                                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                                       | Pass                                                                                                                                                                    |
| `npm run lint -- --no-cache`                             | Pass, no warnings                                                                                                                                                       |
| `git diff --check`                                       | Pass                                                                                                                                                                    |
| Production build                                         | Existing verified 445-page build preserved; source unchanged, so rebuild not required                                                                                   |
| `npm run test:csharp-runtime`                            | Pass: seven programs plus diagnostics, exceptions, Stop/timeout/recovery/cache; 19.85 seconds                                                                           |
| `npm run test:csharp`                                    | Pass: 64 programs (seven standard, 52 catalog, five challenge solutions); 89.10 seconds                                                                                 |
| Local C# Playwright                                      | 8/8 passed, zero skipped/flaky tests; 128.55 seconds                                                                                                                    |
| Public C# functional assertions                          | All eight unchanged test bodies completed; 57/57 programs correct, with successful UI/controls/cache/isolation/routes/localization checks                               |
| Public C# formal Playwright outcome                      | 0 passed / 8 failed solely in the unchanged origin-audit teardown because of Cloudflare-injected analytics; 184.80 seconds                                              |
| Dedicated public UI/runtime verification                 | Pass: fresh cold Run, stdout, warm Run, compiler diagnostics, Stop/recovery, execution timeout/recovery, reload-cache and correct runtime URLs; zero browser exceptions |
| Full unchanged local Playwright suite                    | 68/68 passed in 497.61 seconds (8.3 minutes); zero skipped, unexpected or flaky tests and zero global errors                                                            |
| Final independent config/build/process/public-file audit | Pass                                                                                                                                                                    |

The public eight-test runner failures are all the same assertion at
`tests/fixtures.ts:18`: Cloudflare injects `static.cloudflareinsights.com/beacon.min.js`
and `https://egun.dev/cdn-cgi/rum?` outside the application prefix. Each test has
only this teardown error; no functional assertion failed. Existing fixtures and
tests were not weakened, and Cloudflare telemetry was not changed. The raw formal
failures and their functional evidence are both retained. A full public run
would encounter this same audit mismatch, so the complete unchanged suite runs
against the actual local production build.

The completed full local suite includes real Python, all 124 C++ catalog programs
and solutions, JavaScript/C# execution and Worker/cache recovery, production
base-path loading, HTML/CSS sandbox security, responsive/localized product
surfaces, and all V6.5 detail tests. Its final JSON has 68 passes and no skipped,
unexpected or flaky tests or global errors. Last-run status is passed with an
empty failedTests list. The same existing Next production process was reused.

The dedicated production proof uses a fresh Chrome context and the exact public
Playground URL, without query workarounds, runtime response mocking or analytics
blocking. It records provider analytics separately while strictly checking all
C# Worker/runtime URLs and HTTP responses. A temporary page-only Worker listener
records actual runtime ready messages; it does not modify application source or
Worker behavior. Actual cold compile/run output was `Public cold run`.

Cold download is **22,574,223 bytes**, cached zero. Warm and reloaded Worker
downloads are **zero bytes**, with 22,574,223 cached bytes. Across warm runs,
diagnostics, Stop/timeout recovery and reload, binary requests remained **189 →
189**, and Cache Storage retains 189 correctly prefixed assets. Runtime is
`.NET 10.0.12; Roslyn 5.9.0.0`. There were zero failed runtime HTTP responses,
zero runtime requests outside the deployment prefix and zero browser exceptions.

Evidence is under `.tools/csharp-asset-fix/`: before/after traces, exact ingress
diff and matcher results, activation and independent verification, local validator
proofs, unchanged local/public Playwright reports, `public-ui-proof.json` and
native cold/warm-reload UI screenshots.

The pre-fix fresh public context recorded zero runtime requests before Run, then
three 404 responses for the target asset and the 90-second loading timeout. The
same production cold workflow now succeeds. The original public C# asset P1 is
resolved; no remaining P0/P1 is identified in this focused fix. The public
regression fixture's incompatibility with provider-injected analytics is a
validation limitation, explicitly recorded above rather than hidden or fixed by
changing unrelated Cloudflare settings.
