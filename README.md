<div align="center">

# ForMethods

**Interactive programming learning and reference platform for Python 3.12, C++20, JavaScript (ES2024), C# 14 (.NET 10), HTML, and CSS — running 100% in the browser.**

<p>
  <a href="https://egun.dev/formethods"><strong>Live Demo</strong></a> ·
  <a href="SECURITY.md"><strong>Security</strong></a> ·
  <a href="CONTRIBUTING.md"><strong>Contributing</strong></a> ·
  <a href="https://www.patreon.com/cw/ErenGun/membership"><strong>Support on Patreon</strong></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Runtime-WebAssembly-654FF0?style=flat-square&logo=webassembly&logoColor=white" alt="WebAssembly" />
  <img src="https://img.shields.io/badge/Topics-936-10B981?style=flat-square" alt="936 Topics" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial_1.0.0-F59E0B?style=flat-square" alt="License: PolyForm Noncommercial 1.0.0" /></a>
  <a href="https://www.patreon.com/cw/ErenGun/membership"><img src="https://img.shields.io/badge/Patreon-Support_ForMethods-FF424D?style=flat-square&logo=patreon&logoColor=white" alt="Support on Patreon" /></a>
</p>

</div>

---

ForMethods is built with Next.js App Router, React 19, TypeScript, and self-hosted browser-local runtimes, deployed at **[`https://egun.dev/formethods`](https://egun.dev/formethods)**. There are no accounts, backend databases, third-party analytics, or external code-execution/AI services — progress, favorites, history, theme, and language preferences stay locally in the browser (`formethods:v2`).

## Platform Overview

There are **936 published topics** (524 guided lessons + 412 API/element/property reference pages) plus 30 hub routes across all six technologies:

| Technology | Standard / Target | Chapters | Guided Lessons | Reference Entries | Total Topics | Browser Runtime |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| **Python** | Python 3.12 | 20 | 56 | 88 | 144 | Self-hosted Pyodide 0.27.7 (CPython 3.12.7) Worker |
| **C++** | C++20 | 25 | 96 | 121 | 217 | Self-hosted Clang / WASI WebAssembly Worker |
| **JavaScript** | ES2024 | 24 | 93 | 40 | 133 | Isolated native Web Worker (Worker CSP) |
| **C#** | C# 14 / .NET 10 | 29 | 107 | 52 | 159 | Self-hosted .NET 10 WebAssembly + Roslyn Worker |
| **HTML** | HTML Living Standard | 22 | 85 | 54 | 139 | Sandboxed `srcdoc` HTML/CSS live preview iframe |
| **CSS** | Modern CSS | 17 | 87 | 57 | 144 | Sandboxed `srcdoc` HTML/CSS live preview iframe |
| **Total** | **6 technologies** | **137** | **524** | **412** | **936** | **100% browser-local** |

Every technology shares the same structured workspace under `/formethods`:

- **Home** (`/`, `/cpp`, `/javascript`, `/csharp`, `/html`, `/css`): task search, guided entry points, category discovery, and recent activity.
- **Learn** (`.../learn`): ordered zero-to-hero curriculum chapters with progress tracking and prerequisites.
- **Explore** (`.../explore`): ranked bilingual/multilingual search, category and filter chips, and saved items.
- **Compare** (`.../compare`): side-by-side behavioral comparisons with runnable examples or live previews.
- **Playground** (`.../playground`): interactive multi-file / starter sandbox with live terminal or HTML/CSS live preview.
- **Lessons & Reference Detail** (`/lessons/[slug]`, `/methods/[category]/[methodName]`, `/[tech]/lessons/[slug]`, `/[tech]/[category]/[slug]`): statically generated pages with runnable examples, practice exercises, related topics, and escaped JSON-LD structured data.

## Browser-Local Runtimes & Interactive Terminal

- **Universal Interactive Terminal (Python, C++, JavaScript, C#)**: All four programming languages run completely client-side inside disposable Web Workers and support live 1-by-1 interactive terminal input (`input()`, `std::cin` / `std::getline`, `readline()` / `prompt()`, `Console.ReadLine()`) with automatic non-JSPI fallback, plus an optional predefined stdin drawer for batch input and automated practice checks.
- **Sandboxed Web Preview (HTML & CSS)**: Shared HTML + CSS editor with debounced rendering inside an opaque, empty-sandbox `srcdoc` iframe (`sandbox=""`) with strict sanitization and CSP (scripts, external requests, nested frames, and form submissions are blocked).
- **Worker Isolation & Caching**: Each runtime Worker is served with strict `Content-Security-Policy` headers in `next.config.ts`. Pinned runtime asset directories (`/pyodide/v0.27.7/`, `/cpp-runtime/v0.3.0/`, `/cpp-input/v1/`, `/csharp-runtime/v1/`) and hashed C++ worker bundles (`/cpp-worker-<hash>.js`) are served with `Cache-Control: public, max-age=31536000, immutable`.
- **Self-Hosted Assets**: `next.config.ts` automatically verifies SHA-256 hashes and copies pinned Python (`node_modules/pyodide`), C++ (`node_modules/@live-codes/clang-wasm`), and C# (`runtime/csharp/distribution/v1/`) runtime assets into ignored `public/` subdirectories on `dev`, `build`, and `start`. Normal builds require no `.NET` SDK or native C++ compiler; rebuilding the C# WebAssembly distribution from source is documented in [runtime/csharp/README.md](runtime/csharp/README.md). See also [docs/cpp-runtime.md](docs/cpp-runtime.md), [docs/javascript-runtime.md](docs/javascript-runtime.md), and [docs/csharp-runtime.md](docs/csharp-runtime.md).

## Localization

- **5 Interface & Python Languages**: English (`en`), Turkish (`tr`), German (`de`), French (`fr`), and Spanish (`es`).
- **EN/TR Curriculum Across All 6 Technologies**: C++, JavaScript, C#, HTML, and CSS include complete English and Turkish educational content, with an explicit English fallback notice when viewing in German, French, or Spanish.
- **Stable URLs**: Routes are unprefixed by locale (`https://egun.dev/formethods/...`), render English on the server for crawlability, and apply the saved browser language after hydration.

## Security & Isolation

All learner code runs strictly client-side — never on the server and never on the main document thread:

- **Web Worker isolation & CSP**: Python, C++, JavaScript, and C# execute inside disposable browser Web Workers with global/prototype lockdown, strict `Content-Security-Policy` headers, bounded I/O limits, and execution timeouts.
- **Sandboxed HTML/CSS preview**: Live HTML and CSS previews are sanitized against DOM clobbering, MathML/SVG mXSS, and CSS parser desyncs before rendering inside an opaque, empty-sandbox `srcdoc` `<iframe>` (`sandbox=""`) with scripts, external requests, nested frames, and form submissions blocked.
- **Asset integrity & security headers**: Pinned WebAssembly runtime packages are self-hosted, symlink-checked, and SHA-256 verified before use. Page routes enforce CSP, COOP, CORP, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and escaped JSON-LD serialization.

See [SECURITY.md](SECURITY.md) for the full threat model, supported versions, and private vulnerability reporting instructions.

## Local Development

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/formethods` (or run `npm run dev -- --port 3005` for `http://localhost:3005/formethods`). `predev` and `prebuild` automatically run `npm run curriculum:generate && npm run test:curriculum`.

## Build & Deployment (`https://egun.dev/formethods`)

```sh
npm ci
npm run build
npm start -- --hostname 127.0.0.1 --port 3005
```

Key deployment requirements (see [docs/deployment.md](docs/deployment.md) for full reverse-proxy details):

- **`basePath` is `/formethods`** (`src/lib/base-path.ts`), compiled at build time. Proxy both `/formethods` and `/formethods/*` without stripping or duplicating the prefix.
- **Deploy generated assets together**: Ship `.next/`, `public/` (including `public/pyodide/`, `public/cpp-runtime/`, `public/cpp-input/`, `public/csharp-runtime/`, and `public/*-worker*.js`), `runtime/csharp/distribution/v1/`, and production `node_modules/`.
- **Preserve headers**: Keep Next.js `Content-Type`, `Cache-Control`, `Vary`, and page/Worker `Content-Security-Policy` headers intact. Serve stored `.gz` compiler assets as opaque bytes without adding HTTP `Content-Encoding: gzip`.
- **SEO & Subpath Sitemap**: The app generates `/formethods/robots.txt`, `/formethods/sitemap.xml` (966 URLs), `/formethods/manifest.webmanifest`, `/formethods/opengraph-image`, and `/formethods/apple-icon`. Because crawlers check domain-root `https://egun.dev/robots.txt`, ensure the root host's `robots.txt` references `Sitemap: https://egun.dev/formethods/sitemap.xml` (or submit the sitemap directly in Search Console).

## Validation & Testing

```sh
# Type checking, linting & security regressions
npx tsc --noEmit
npm run lint -- --no-cache
npm run test:security

# Curriculum & catalog validators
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

Playwright tests run against a built production server (override the target port with `TEST_BASE_URL=http://127.0.0.1:3006/formethods` when port `3005` is already in use).

Additional architecture and validation documentation is available in [`docs/`](docs/), including [docs/deployment.md](docs/deployment.md), [docs/curriculum.md](docs/curriculum.md), and [docs/v7-performance.md](docs/v7-performance.md).

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for local setup, required validation commands, code style conventions, and the pull request checklist.

## Support / Buy Me a Coffee

ForMethods is free to use for learning, teaching, and personal study — with zero ads, zero paywalls, and zero tracking. If ForMethods helped you learn or you want to support ongoing curriculum and runtime development, you can buy me a coffee on Patreon:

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
