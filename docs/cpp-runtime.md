# C++ browser runtime — V3.1

## Decision and investigation (2026-09-25)

Ship the pinned `@live-codes/clang-wasm` 0.3.0 toolchain in a dedicated classic Worker. Its packaged manifest identifies **Clang/LLD 22.1.8**, libc++ and a WASI sysroot. Compile with strict `-std=c++20`, then instantiate the produced WebAssembly with a console-only WASI host. No source or input leaves the browser. Python's existing Pyodide worker is unchanged.

This is a deliberately limited educational runtime, not a claim of complete C++20 or native OS compatibility. The package is new (npm publication history: first release September 17, version 0.3.0 September 23, 2026). Source inspection and our actual catalog tests, rather than the package's broad compatibility claims, determine supported behavior. Keep the version and binary receipts pinned; upgrades must repeat browser and native validation.

| Candidate / primary source | Assessment for ForMethods |
| --- | --- |
| [@live-codes/clang-wasm](https://www.npmjs.com/package/@live-codes/clang-wasm) 0.3.0 | Selected after inspecting the installed source and executing actual examples. Bundled Clang, linker, memfs and libc++ eliminate remote registry dependencies. Classic-worker IIFE supports separate compile/execute phases, real diagnostics and stdin. No cross-origin-isolation headers required for this non-threaded path. Approximately 29 MB compressed toolchain; permissive licenses. Early package maturity is a maintenance risk; own the small adapter and verify pinned assets. |
| [GameGuild Emception](https://github.com/gameguild-gg/gameguild/tree/main/tools/emception) 4.4.0 / published npm READMEs | A current complete Emscripten toolchain, worker adapter, IndexedDB persistence and broader graphics/IDE support. The published browser adapter requires SharedArrayBuffer and COOP/COEP (or its isolation service worker). npm reports a 113,271,752-byte unpacked core package, **not** a measured browser transfer size. More infrastructure and surface area than these console exercises require. MIT core; bundled tool licenses need their own notices. C++20 catalog compatibility, mobile memory and cold/warm timing were not benchmarked for this candidate. |
| [Original Emception](https://github.com/jprendes/emception) | Demonstrates in-browser Emscripten using bundled LLVM/Binaryen tools. Building requires a substantial Docker toolchain build. Useful architecture reference, but not the smallest reproducible integration for this pass. No inference of current C++20/libc++ coverage or mobile performance from the demo alone. |
| [Wasmer Clang](https://wasmer.io/posts/clang-in-browser) | Official example runs a real compiler with the SDK and registry packages; the article reports Chrome/Firefox/Safari testing, a roughly 100 MB package and a future compressed-size target. That target is not a measurement for this project. Self-hosting, C++ STL sysroot selection and registry/SDK integration add work; the article's C examples alone do not validate our C++20 catalog. Not selected; no student source was sent to Wasmer. |
| [binji/wasm-clang](https://github.com/binji/wasm-clang) | Important predecessor with compiler, linker, sysroot and worker design. Its README calls it a CppCon 2019 alpha demo. Not a justified C++20 production dependency without rebuilding and validating the toolchain. |
| [Emscripten](https://github.com/emscripten-core/emscripten), native SDKs and AST-only libclang | Native Emscripten normally compiles on a developer machine; shipping its generated program is different from compiling arbitrary source in the browser. AST parsing alone cannot link/run the catalog. A backend or third-party compiler API was not needed or introduced. |

Only the selected candidate was performance-tested here. Other candidates' unmeasured memory/speed is unknown, not assumed to be worse. The selected runtime is verified in installed desktop Chrome; Firefox, Safari and physical low-memory phones remain unverified. Required capabilities include WebAssembly, Workers, fetch and typed arrays. Cache Storage improves restart/offline asset availability; failure to cache falls back to ordinary HTTP loading. The bundled loader includes gzip decompression support.

## Product and runtime boundaries

- `runtime-playground.tsx` lazily chooses the Python or C++ component. C++ code is never handed to Pyodide.
- `cpp-sandbox.tsx` owns source, optional batch stdin, Run/Stop/Reset, copy/download, bilingual state labels, timings and output panels. Reference examples and challenge starters use the same component. Expected output remains a separate disclosure; it is never substituted for actual output.
- `useCppRuntime.ts` owns the Worker lifecycle and time limits. Only one C++ compiler Worker is retained across mounted editors. Running another editor releases the previous owner. Leaving the page, resetting or stopping releases it too. Repeated runs in the same editor reuse loaded compiler modules.
- `public/cpp-worker.js` loads the self-hosted IIFE only on Run, compiles and links `main.cpp`, then executes a fresh WASI instance. stdout, stderr and compiler diagnostics are separate. Compiler warnings remain available even after successful compilation. Compile and execution times use `performance.now()` around the actual operations; preparation time is not mislabelled as compilation time.
- Compiler failure discards its mutable toolchain state. Worker initialization/crash, Stop and timeout permit a new worker on the next Run. Identical source may reuse the toolchain's exact-source build cache; edited source is compiled again. Neither path uses expected-output data.
- Input is provided once, then EOF. No interactive terminal, multiple source files, additional packages or runtime compiler-flag controls are exposed. The editor allows 100,000 source characters and 16,000 input characters.

## Resource limits and isolation

Preparation: **90 seconds**. Compilation/linking: **30 seconds**. Execution: **5 seconds**. Main-thread timers terminate the Worker, including synchronous infinite loops; the UI remains responsive. These are wall-clock limits and may fire late if the browser suspends/background-throttles the entire page.

The linker imposes `--max-memory=134217728` (**128 MiB**) on guest linear memory, with a 1 MiB stack supplied by the toolchain. Combined stdout/stderr is capped at **50,000 characters**. Exceeding the output cap traps out of execution, preserves the bounded prefix and reports truncation. Intermediate output is throttled to at most one snapshot per 100 ms. Compiler diagnostics are independently capped at 50,000 characters, with a 10-error compiler limit. No unbounded output reaches React.

The guest gets stdin/stdout/stderr only. The host removes even the default in-memory directory preopens, preventing filesystem writes from growing a separate JS filesystem outside the Wasm memory cap. No network, DOM, JavaScript callbacks or host filesystem imports are supplied to guest programs. Linking unresolved interop imports fails. The compiler itself is trusted third-party code; version locking, npm integrity and build-time SHA-256 receipts protect reproducibility, not against an unknown compiler/browser vulnerability.

The 128 MiB limit is **not** a cap on the whole tab: compiler instances, decompressed assets, JIT code and JS allocations consume additional memory. Budget several hundred MiB on a capable device; low-memory browser OOM/process termination cannot be fully recovered by page JavaScript. No hard total-browser-memory claim is made. The source download fallback remains available if initialization fails.

## Measured assets, caching and hosting

Measured from the installed pinned files (decimal bytes):

| Asset | Stored gzip bytes | Decompressed bytes |
| --- | ---: | ---: |
| Clang | 15,721,977 | 44,159,206 |
| LLD | 7,837,837 | 20,795,796 |
| memfs | 38,702 | 95,132 |
| sysroot tar | 5,401,380 | 22,751,744 |
| Total | **28,999,896** | **87,801,878** |

The worker host IIFE adds **297,894 bytes**, plus an 876-byte manifest and the small ForMethods Worker. Thus first-use runtime payload is about **29.3 MB before any transport compression of JS**. Decompressed asset size is not peak runtime memory. A scan of production Next chunks found no embedded compiler/toolchain implementation; compiler binaries are never page-bundle imports.

`next.config.ts` verifies five pinned SHA-256 receipts and copies assets plus licenses to `public/cpp-runtime/v0.3.0/` on dev/build/start. This generated directory is ignored by Git and reproduced from the locked npm package. Deploy it with Next's `public` assets; do not omit it from standalone/custom deployments. Versioned URLs receive a one-year immutable HTTP cache header. Changing bytes requires changing their versioned URL, receipts and Cache Storage name.

The Worker additionally cache-first loads only this same-origin asset prefix using `formethods-cpp-v0.3.0`. Cached compiler assets survive Worker termination; a warm worker avoids asset parsing/decompression too. Cache quota/privacy failures fall back to HTTP. This does **not** make the entire website installable/offline: opening a fresh page and loading the worker script still depend on the site's normal caching. The browser tests block binary network requests after a worker reset to verify real cache reuse.

## Compatibility and validation

The browser test suite compiles and executes **all 121 current C++ reference examples and all 3 challenge solutions**, each through the Worker pipeline, comparing real stdout. This exercises iostream, vector, string, map, unordered_map, set, unordered_set, deque, stack, queue, priority_queue and algorithms including C++20 `contains`. Native GCC validation remains separate. Python retains 88 entries and 207 executable snippets.

C++ exceptions are not enabled by this frontend/sysroot profile (`noeh` libraries); `try`/`throw` produces real diagnostics, and throwing library operations may abort/trap rather than be catchable. The catalog still explains standard C++ semantics; runtime limitations are disclosed alongside the editor. Threads, sockets, host files, GUI, JS interop and full standard-library conformance are outside the supported browser profile. Invalid C++ with undefined behavior is not guaranteed to yield a useful diagnostic.

Run `npx playwright test tests/cpp-runtime.spec.ts` for all-catalog browser execution, real errors, stdin/stderr, output flood, guest memory/file limits, Stop, actual five-second timeout, restart, cache reuse, lazy loading and Turkish challenge integration. Test artifacts `browser-cpp-results.json` and `cache-timings.json` retain per-program compile/run measurements; timings are local observations, not device-independent promises. Run the complete Playwright suite for both languages, 360/390/768/1024/1440px and both themes.

Licensing: package MIT; LLVM assets Apache-2.0 WITH LLVM-exception; sysroot also contains permissively licensed components documented in `THIRD-PARTY-NOTICES.md`. The bundled notices, package license and LLVM license are self-hosted and linked from the runtime disclosure. No paid API, external compilation service or compilation backend is used.
