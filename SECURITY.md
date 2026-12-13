# Security Policy

## Supported Versions

Security updates are applied to the latest state of the default branch (`master`) and the live deployment at `https://egun.dev/formethods`.

| Version | Supported |
| --- | --- |
| Latest (`master`) | Yes |
| Older commits / snapshots | No |

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

Instead, report vulnerabilities privately via GitHub's **Private Vulnerability Reporting** feature on the repository's **Security** tab (`Security → Advisories → Report a vulnerability`).

When submitting a report, please include:

- A clear description of the vulnerability and its potential security impact.
- Step-by-step reproduction instructions, proof-of-concept payload, or failing test case.
- Affected route(s), runtime(s) (Python, C++, JavaScript, C#, HTML/CSS preview, or Next.js server/headers), and browser/OS version.
- Any suggested remediation or mitigation, if known.

You can expect an initial acknowledgement within **72 hours** and a status update or remediation plan within **7 days**. Please allow reasonable time for a fix before public disclosure.

## Security Model & Isolation Architecture

ForMethods is a browser-local learning and reference platform with no user accounts, no backend database, no server-side code execution, and no third-party execution APIs.

### Client-Side Code Execution

- **Web Worker Isolation (Python, C++, JavaScript, C#)**: Learner code executes exclusively inside disposable browser Web Workers (`public/python-worker.js`, `public/cpp-worker.js`, `public/javascript-worker.js`, `public/csharp-worker.js`) — never on the server and never on the main document thread. Worker global and prototype chains lock down network/storage/messaging escape surfaces and validate `event.isTrusted`.
- **Worker Content Security Policies**: Each Worker script is served with strict `Content-Security-Policy` headers in `next.config.ts`:
  - `javascript-worker.js`: `default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'` (zero network access, no child workers).
  - `cpp-worker.js` / `cpp-worker-<hash>.js`: `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'` (no `'unsafe-eval'`).
  - `python-worker.js` & `csharp-worker.js`: `default-src 'none'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'`.
- **Self-Hosted & Integrity-Verified Assets**: Pinned Pyodide, Clang/WASI, `@bjorn3/browser_wasi_shim`, and .NET/Roslyn runtime assets are self-hosted under `/formethods`, symlink-checked, and verified by SHA-256 checksums both at build copy time (`next.config.ts`) and on Worker Cache Storage read.
- **Execution Timeouts & Bounded I/O**: Each runtime enforces execution/loading/compilation budgets, input/output byte limits, and full Worker termination on Stop, Reset, navigation, or timeout.
- **HTML & CSS Live Preview Sandbox**: User-authored HTML and CSS (including inline styles, SVG presentation attributes, and SVG data URLs) are sanitized against DOM clobbering, MathML/SVG mXSS, and CSS parser desyncs before rendering inside an opaque, empty-sandbox `srcdoc` `<iframe>` (`sandbox=""`) with a restrictive meta CSP that blocks scripts, external network requests, nested frames, and form submissions.
- **Application Security Headers & JSON-LD Escaping**: Non-worker routes enforce a page-level `Content-Security-Policy` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`, no `'unsafe-eval'` in production), `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`, `X-DNS-Prefetch-Control: off`, HSTS in production, and disable `X-Powered-By`. All JSON-LD `<script type="application/ld+json">` blocks escape HTML-significant characters via `serializeJsonLd()`.
- **Automated Security Verification**: Run `npm run test:security` (`scripts/validate-security.cjs`, also enforced in CI) and `npx playwright test tests/security.spec.ts` to verify sanitizer, JSON-LD, Worker sandbox, and header regressions.

## Out of Scope

The following are generally outside the scope of this project's security boundary (though defense-in-depth improvements are still welcome):

- **Self-XSS / deliberate self-DoS in learner editors**: Running infinite loops, high-memory allocations, or intentional crashes inside your own browser tab's Worker (browser tab/process memory limits still apply; Workers are educational thread isolation, not hardened multi-tenant OS sandboxes).
- **Upstream browser or WASM engine vulnerabilities**: Zero-days in Chromium/V8, Firefox/SpiderMonkey, Safari/WebKit, Pyodide/CPython, LLVM/Clang, or .NET Mono WASM themselves should be reported to the respective upstream maintainers (we still welcome reports if an updated pinned dependency is available).
- **Missing security headers or telemetry injected by downstream hosting/CDN proxies** outside this repository's Next.js configuration.
- **Denial of service via large local client state** (`localStorage` manipulation by the local user).
