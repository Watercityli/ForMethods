<div align="center">

<p><strong>English</strong> · <a href="README.tr.md">Türkçe</a></p>

# ForMethods

**Interactive programming learning and reference platform for Python 3.12, C++20, JavaScript (ES2024), C# 14 (.NET 10), HTML, and CSS — running 100% in the browser.**

<p>
  <a href="https://egun.dev/formethods"><strong>Live Demo</strong></a> ·
  <a href="SECURITY.md"><strong>Security</strong></a> ·
  <a href="CONTRIBUTING.md"><strong>Contributing</strong></a> ·
  <a href="https://www.patreon.com/cw/ErenGun/membership"><strong>Support on Patreon</strong></a>
</p>

<p>
  <a href="https://egun.dev/formethods"><img src="https://img.shields.io/badge/Live-egun.dev%2Fformethods-0EA5E9?style=flat-square" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Runtime-WebAssembly-654FF0?style=flat-square&logo=webassembly&logoColor=white" alt="WebAssembly" />
  <img src="https://img.shields.io/badge/Topics-936-10B981?style=flat-square" alt="936 Topics" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-F59E0B?style=flat-square" alt="License: PolyForm Noncommercial 1.0.0" /></a>
  <a href="https://www.patreon.com/cw/ErenGun/membership"><img src="https://img.shields.io/badge/Patreon-Buy_Me_a_Coffee-FF424D?style=flat-square&logo=patreon&logoColor=white" alt="Support on Patreon" /></a>
</p>

<br />

<a href="https://egun.dev/formethods">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/hero-light.png" />
    <img src="docs/screenshots/hero-dark.png" alt="ForMethods home workspace with 6-technology hub, live preview, and search" width="100%" />
  </picture>
</a>

</div>

---

ForMethods is built with Next.js App Router, React 19, TypeScript, and self-hosted browser-local runtimes, deployed at **[`https://egun.dev/formethods`](https://egun.dev/formethods)**. There are **no accounts, no backend database, no third-party analytics, and no external execution or AI services** — progress, favorites, history, theme, and language preferences stay locally in the browser (`formethods:v2`).

## Feature Gallery

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/playground-python.png" alt="ForMethods Python playground with live browser-local Pyodide terminal output" width="100%" />
      <p align="center"><strong>Browser-Local Interactive Terminal</strong><br /><sub>Run Python, C++20, JavaScript, and C# 14 directly inside isolated Web Workers with live 1-by-1 stdin support and zero backend execution.</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/web-preview.png" alt="ForMethods CSS and HTML playground with side-by-side syntax editor and sandboxed live preview" width="100%" />
      <p align="center"><strong>Sandboxed HTML &amp; CSS Live Preview</strong><br /><sub>Edit HTML and CSS side by side with instant rendering inside an opaque, empty-sandbox <code>srcdoc</code> iframe with strict sanitization and CSP.</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/screenshots/curriculum-learn.png" alt="ForMethods guided curriculum learning path with structured chapters and progress tracking" width="100%" />
      <p align="center"><strong>Structured Zero-to-Hero Curriculum</strong><br /><sub>137 chapters, 524 guided lessons, and 412 reference entries with prerequisite flow, practice checks, and local progress persistence.</sub></p>
    </td>
  </tr>
</table>

## Six Technologies, One Unified Workspace

| Technology | Standard / Target | Chapters | Guided Lessons | Reference Entries | Total Topics | Browser Runtime |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| **Python** | Python 3.12 | 20 | 56 | 88 | 144 | Self-hosted Pyodide 0.27.7 (CPython 3.12.7) Worker |
| **C++** | C++20 | 25 | 96 | 121 | 217 | Self-hosted Clang / WASI WebAssembly Worker |
| **JavaScript** | ES2024 | 24 | 93 | 40 | 133 | Isolated native Web Worker (Worker CSP) |
| **C#** | C# 14 / .NET 10 | 29 | 107 | 52 | 159 | Self-hosted .NET 10 WebAssembly + Roslyn Worker |
| **HTML** | HTML Living Standard | 22 | 85 | 54 | 139 | Sandboxed `srcdoc` HTML/CSS live preview iframe |
| **CSS** | Modern CSS | 17 | 87 | 57 | 144 | Sandboxed `srcdoc` HTML/CSS live preview iframe |
| **Total** | **6 technologies** | **137** | **524** | **412** | **936** | **100% browser-local** |

### Core Highlights

- **Consistent 6-Surface Workspace**: Every technology provides **Home** (`/`, `/cpp`, `/javascript`, `/csharp`, `/html`, `/css`), **Learn** (`.../learn`), **Explore** (`.../explore`), **Compare** (`.../compare`), **Playground** (`.../playground`), and statically generated **Lesson & Reference Detail** pages.
- **Universal Interactive Terminal**: Supports live interactive input (`input()`, `std::cin` / `std::getline`, `readline()` / `prompt()`, `Console.ReadLine()`) with automatic non-JSPI fallback, plus an optional predefined stdin drawer for batch testing and practice verification.
- **Multilingual Experience**: **5 UI & Python languages** (English, Turkish, German, French, Spanish) and complete **English + Turkish curricula** across all 6 technologies, served on clean unprefixed URLs with automatic browser language detection on first visit.
- **Self-Hosted Immutable Runtimes**: `next.config.ts` SHA-256-verifies and copies pinned Pyodide, Clang/WASI, and `.NET 10 / Roslyn` runtime assets into ignored `public/` paths with 1-year immutable caching (`Cache-Control: public, max-age=31536000, immutable`).

## Security & Isolation

All learner code runs strictly client-side — never on the server and never on the main document thread:

- **Web Worker Isolation & CSP**: Python, C++, JavaScript, and C# execute inside disposable browser Web Workers with global/prototype lockdown, strict `Content-Security-Policy` headers, bounded I/O limits, and execution timeouts.
- **Sandboxed HTML & CSS Preview**: Live previews are sanitized against DOM clobbering, MathML/SVG mXSS, and CSS parser desyncs before rendering inside an opaque `sandbox=""` `srcdoc` `<iframe>` with scripts, external requests, nested frames, and form submissions blocked.
- **Integrity & Headers**: Pinned WebAssembly runtimes are self-hosted, symlink-checked, and SHA-256 verified both at build time and on Worker Cache Storage read. Page routes enforce CSP, COOP, CORP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and escaped JSON-LD serialization.

Read **[SECURITY.md](SECURITY.md)** for the full threat model, supported versions, and private vulnerability reporting instructions.

## Developer & Deployment Guide

<details>
<summary><strong>Local Development &amp; Self-Hosted Assets</strong></summary>

<br />

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/formethods` (or run `npm run dev -- --port 3005` for `http://localhost:3005/formethods`).

- `predev` and `prebuild` automatically run `npm run curriculum:generate && npm run test:curriculum`.
- `next.config.ts` verifies SHA-256 hashes and copies pinned Python (`node_modules/pyodide`), C++ (`node_modules/@live-codes/clang-wasm`), and C# (`runtime/csharp/distribution/v1/`) runtime assets into gitignored `public/` subdirectories.
- Normal development and builds require **no `.NET` SDK or native C++ compiler**. Rebuilding the C# host from source is documented in [runtime/csharp/README.md](runtime/csharp/README.md). See also [docs/cpp-runtime.md](docs/cpp-runtime.md), [docs/javascript-runtime.md](docs/javascript-runtime.md), and [docs/csharp-runtime.md](docs/csharp-runtime.md).

</details>

<details>
<summary><strong>Validation, Security Regression Checks &amp; Testing</strong></summary>

<br />

```sh
# Type checking, linting & security regressions
npx tsc --noEmit
npm run lint -- --no-cache
npm run test:security

# Curriculum, catalog & live-preview validators
npm run curriculum:generate
npm run test:curriculum
npm run test:curriculum-performance
npm run test:catalog
npm run test:cpp-lessons
npm run test:javascript-lessons
npm run test:csharp-lessons
npm run test:html-lessons
npm run test:html-preview
npm run test:css-lessons
npm run test:css-preview

# Production build & Playwright E2E suite
npm run build
npm run test:e2e
```

Playwright tests run against a built production server (override the port with `TEST_BASE_URL=http://127.0.0.1:3006/formethods` if port `3005` is busy).

</details>

<details>
<summary><strong>Production Build &amp; Deployment (<code>https://egun.dev/formethods</code>)</strong></summary>

<br />

```sh
npm ci
npm run build
npm start -- --hostname 127.0.0.1 --port 3005
```

Key deployment requirements (see [docs/deployment.md](docs/deployment.md) for full reverse-proxy guidance):

- **`basePath` is `/formethods`** (`src/lib/base-path.ts`), compiled at build time. Proxy both `/formethods` and `/formethods/*` without stripping or duplicating the prefix.
- **Deploy generated assets together**: Ship `.next/`, `public/` (including `public/pyodide/`, `public/cpp-runtime/`, `public/cpp-input/`, `public/csharp-runtime/`, and `public/*-worker*.js`), `runtime/csharp/distribution/v1/`, and production `node_modules/`.
- **Preserve headers**: Keep Next.js `Content-Type`, `Cache-Control`, `Vary`, and page/Worker `Content-Security-Policy` headers intact. Serve stored `.gz` compiler assets as opaque bytes without adding HTTP `Content-Encoding: gzip`.
- **SEO & Subpath Sitemap**: Generates `/formethods/robots.txt`, `/formethods/sitemap.xml` (966 URLs), `/formethods/manifest.webmanifest`, `/formethods/opengraph-image`, and `/formethods/apple-icon`. Reference `Sitemap: https://egun.dev/formethods/sitemap.xml` from the root domain's `robots.txt` or submit directly in Search Console.

</details>

Additional architecture and validation documentation lives in [`docs/`](docs/), including [docs/deployment.md](docs/deployment.md), [docs/curriculum.md](docs/curriculum.md), and [docs/v7-performance.md](docs/v7-performance.md). Contributions are welcome — see **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## Support / Buy Me a Coffee

ForMethods is free for learning, teaching, and personal study — with zero ads, zero paywalls, and zero tracking. If ForMethods helped you learn or you'd like to support ongoing curriculum and runtime development, you can buy me a coffee on Patreon:

<p>
  <a href="https://www.patreon.com/cw/ErenGun/membership">
    <img src="https://img.shields.io/badge/Support_on_Patreon-Buy_Me_a_Coffee-FF424D?style=for-the-badge&logo=patreon&logoColor=white" alt="Support ForMethods on Patreon" />
  </a>
</p>

## License

ForMethods (`Copyright (c) 2026 Eren Gün`) is licensed under the **[PolyForm Noncommercial License 1.0.0](LICENSE)**. Personal, educational, and noncommercial use is permitted under those terms; **commercial use is strictly prohibited** without prior written permission from Eren Gün.

Bundled third-party browser runtime components (including `runtime/csharp/licenses/`, `public/cpp-input/v1/LICENSE-MIT`, Pyodide/CPython, LLVM/Clang WASI, and .NET/Roslyn) remain under their respective upstream open-source licenses and notices.

---

<div align="center">

[egun.dev](https://egun.dev) · **Eren Gün** tarafından geliştirilmiştir.

[Live Platform](https://egun.dev/formethods) · [GitHub](https://github.com/Watercityli) · [Patreon](https://www.patreon.com/cw/ErenGun/membership)

</div>
