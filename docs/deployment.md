# Production deployment at /formethods

Public URL: `https://egun.dev/formethods`. This preparation does not deploy anything or modify proxy configuration.

## Build, start and local development

```sh
npm ci
npm run build
npm start -- --hostname 127.0.0.1 --port 3005
```

Open `http://localhost:3005/formethods` or `http://localhost:3005/formethods/cpp/playground`. Development uses `npm run dev -- --port 3005` at the same prefix. The origin root is not the app homepage.

`src/lib/base-path.ts` is the single source of the prefix. Next's `basePath` is a build-time setting: changing it requires rebuilding. A start-time environment variable or proxy header cannot retrofit a root build. No separate `assetPrefix` or external asset origin is needed.

Deploy the generated `public` directory alongside `.next`, package files, `runtime/csharp/distribution/v1` and production dependencies when using `next start`. Configuration verifies and copies pinned Python/C++ assets from installed dependencies and C# assets from its reviewed distribution on build/start. Do not upload `.next` alone or omit `public/pyodide`, `public/cpp-runtime` or `public/csharp-runtime`. Ensure the public directory is writable when configuration runs. This uses the Next server, not static export. The .NET SDK and `.tools` directory are not production dependencies.

## Reverse-proxy requirements

- Route both the exact `/formethods` path and all `/formethods/` descendants to the Next server on port 3005. Preserve the complete path and query string: do not strip or duplicate the prefix. Other paths on egun.dev can retain their existing handlers.
- Forward the original Host and forwarded protocol/client headers. TLS terminates at the existing proxy; the origin server can listen on loopback HTTP.
- Forward JS, CSS, fonts, icons, workers, manifests, Wasm, gzip and zip assets under the prefix. Do not rewrite missing asset responses to homepage HTML.
- Preserve Next's Content-Type, Cache-Control and Vary response headers. Preserve the Content-Security-Policy response headers on `/formethods/javascript-worker.js` and `/formethods/csharp-worker.js`; they apply each runtime's execution policy. Do not indiscriminately cache dynamic HTML/RSC responses.
- Serve stored `.gz` compiler files as opaque compressed assets; the runtime loader decompresses them. Do not incorrectly mark the stored bytes as HTTP Content-Encoding gzip. Normal additional HTTP compression must be decoded back to the original stored file bytes.
- No new COOP/COEP requirement was introduced. No Cloudflare configuration was changed.

For Nginx, a `proxy_pass` origin with no trailing URI slash preserves the full incoming prefix; a trailing URI slash inside a prefix location can strip it. This is guidance only, not installed configuration.

## URL handling

- Next Link/router and generated Next assets use built-in base-path handling. Conceptual routes remain `/cpp/playground`, `/learn`, etc. App Router pathname handling continues to expose the conceptual route to the existing language context.
- `publicPath()` prefixes direct browser API URLs, native form actions and plain asset anchors. Do not apply it to Next Link/router.
- Worker constructors use `publicPath()`. Public workers derive their asset directory from `self.location.href`, keeping importScripts, runtime fetches and relative compiler-manifest references on the deployment origin and prefix.
- C++ Cache Storage retains its versioned name. Full prefixed URL keys prevent root/prefixed resources colliding. Next automatically prefixes the compiler cache-header rule.
- Next supplies the prefixed favicon. Language SVG icons are inline. There is no PWA manifest or service worker; the existing compiler manifest is self-hosted and tested.
- V4's native JavaScript Worker is also served beneath the prefix. It has no separate compiler/runtime asset package. Include `public/javascript-worker.js` in the deployed public directory.
- V5's module Worker is `/formethods/csharp-worker.js`. All .NET, Roslyn, metadata references, manifests and notices are self-hosted beneath `/formethods/csharp-runtime/v1/`. Include the whole reviewed distribution. Its immutable URLs and cache namespace must advance together for future runtime updates. No new proxy or COOP/COEP configuration is required.
- Runtime limits, compiler options, guest isolation, catalogs, localization, progress, favorites and history are unchanged. Browser storage remains origin-scoped with existing keys.

## Validation

Build before running `npm run test:e2e`. Playwright serves production on port 3005 and navigates through `/formethods`. Tests prefix direct browser/request URLs, validate document/worker/manifest assets and native form submission, and reject browser/worker requests escaping the configured origin or prefix. The suite retains real Python execution and all 124 C++ programs, cache reuse, EN/TR, both themes and five responsive widths.

Other checks: `npx tsc --noEmit`, `npm run lint -- --no-cache`, `npm run test:catalog`, `git diff --check`. Native C++ validation requires a C++20 compiler (`CPP_COMPILER` can select its executable).
