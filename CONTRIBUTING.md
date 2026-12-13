# Contributing to ForMethods

Thank you for your interest in contributing to ForMethods! This guide covers local setup, validation commands, code style, and the pull request checklist.

## Prerequisites

- **Node.js 22+** and **npm** (matching CI).
- A modern Chromium-based browser if you plan to run Playwright E2E tests (`npx playwright install chromium`).
- No `.NET` SDK or native C++ compiler is required for normal development, linting, curriculum validation, or Next.js builds.

## Local Development Setup

```sh
git clone <repository-url>
cd formethods
npm ci
npm run dev
```

Open `http://localhost:3000/formethods` (or run `npm run dev -- --port 3005` for `http://localhost:3005/formethods`).

- `predev` and `prebuild` automatically run `npm run curriculum:generate && npm run test:curriculum`.
- `next.config.ts` automatically verifies SHA-256 hashes and copies pinned Python (Pyodide), C++ (Clang/WASI), and C# (`.NET 10 / Roslyn` from `runtime/csharp/distribution/v1/`) runtime assets into gitignored `public/` subdirectories.
- **Rebuilding the C# Host**: The versioned C# WebAssembly distribution (`runtime/csharp/distribution/v1/`) is included in the repository so normal development and CI builds require no `.NET` SDK. Rebuilding it from `runtime/csharp/` source requires the pinned `.NET 10` SDK and `scripts/build-csharp.ps1` (see [runtime/csharp/README.md](runtime/csharp/README.md)).

## Validation & Test Commands

Run the relevant validators before opening a pull request:

```sh
# Type checking, linting & security regressions
npx tsc --noEmit
npm run lint -- --no-cache
npm run test:security

# Curriculum generation & static validators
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

# Production build
npm run build

# Playwright E2E tests (runs against a built production server)
npm run test:e2e
```

If port `3005` is already in use locally, override the Playwright target URL with `TEST_BASE_URL=http://127.0.0.1:3006/formethods`.

## Code Style & Conventions

- **TypeScript & React**: Use strict TypeScript types; follow the existing ESLint rules (`eslint.config.mjs`) and App Router server/client component boundaries.
- **Base Path Handling**: The application compiles with `basePath: "/formethods"` (`src/lib/base-path.ts`). Use Next.js `<Link>`/router for internal navigation and `publicPath()` for direct asset URLs, Worker URLs, and native form actions.
- **Curriculum & Generated Indexes**: Never hand-edit generated curriculum summary indexes. Edit the source curriculum modules under `src/curriculum/` and regenerate with `npm run curriculum:generate`.
- **Localization**: Keep English (`en`) and Turkish (`tr`) lesson/reference content aligned across all six technologies (and `en`, `tr`, `de`, `fr`, `es` UI strings in `src/lib/i18n.ts`).
- **Security & Privacy**:
  - Keep all code execution strictly browser-local inside Web Workers or the sanitized `srcdoc` preview iframe.
  - Never commit secrets, `.env` files, personal machine paths (e.g. `C:\Users\...`), or generated runtime binaries/build artifacts.
  - Do not weaken CSP headers, Worker isolation, HTML/CSS preview sanitization, or runtime integrity checks.

## Pull Request Checklist

Before submitting a PR, please verify:

- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] `npm run lint -- --no-cache` passes with zero errors or warnings.
- [ ] `npm run test:security` passes with zero security regressions.
- [ ] `npm run curriculum:generate` has been run if curriculum data changed, and `npm run test:curriculum` + `npm run test:catalog` pass.
- [ ] Relevant lesson, preview, and Playwright E2E tests pass (`npm run test:html-preview`, `npm run test:css-preview`, etc.).
- [ ] `npm run build` succeeds cleanly.
- [ ] No sensitive data, local filesystem paths, or ignored artifacts (`test-results/`, `.tools/`, `.next/`, `public/pyodide/`, etc.) are staged in the diff.
- [ ] Documentation (`README.md`, `docs/`, `SECURITY.md`) is updated if behavior, architecture, or runtime limits changed.

## Licensing

ForMethods is licensed under the **[PolyForm Noncommercial License 1.0.0](LICENSE)** (`Copyright (c) 2026 Eren Gün`). Personal, educational, and noncommercial use is permitted; commercial use is prohibited without prior written permission from Eren Gün. By submitting a pull request, you agree that your contributions may be distributed under the repository's license.
