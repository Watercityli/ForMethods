# JavaScript runtime — V4

## Execution contract

The ES2024 label describes the catalog's standard target. Source executes in the browser's native JavaScript engine, not a pinned ES2024 interpreter, and no compiler package is downloaded. The catalog currently uses features introduced through ES2022; modern browsers are expected. Python/Pyodide and C++/Clang-WASI code paths, assets, cache names and limits are unchanged.

`RuntimePlayground` lazily selects `JavascriptSandbox`. `useJavascript` creates `/formethods/javascript-worker.js` only on Run, using the centralized `publicPath()` helper. The Worker evaluates source using an async function constructor. Dynamic evaluation never occurs in React/window. Every Run gets a new Worker and clean globals. UI completion, reset, Stop, component unmount and the five-second parent timer terminate the Worker. The parent ignores messages from superseded Workers and validates result fields.

`await Promise.resolve(42)` is supported directly. This is an async-function body, not an ECMAScript module: static import/export is unsupported. Explicitly await work whose result matters. Unawaited tasks can be discarded after the main body completes. A short completion grace period allows the current turn's unhandled-rejection event to surface; it is not an idle-event-loop detector or a guarantee for delayed detached work.

## Output and limits

- `console.log`, `info` and `debug` append stdout; `warn`, `error` and failed `assert` append stderr. `console.clear()` clears the current output. Console errors alone do not throw exceptions.
- Thrown values, syntax errors, rejected awaited work, current-turn unhandled rejections and timer errors are reported as execution failures. An empty thrown string is still a failure.
- Output is an immediate text snapshot, not a live DevTools inspector. Strings, numbers, booleans, null, undefined, arrays and objects are readable; BigInt, functions, Error, Map/Set and circular values have explicit representations. Getter/serialization failures yield `[Unserializable]`.
- Source: 100,000 characters. Combined stdout/stderr: 50,000 characters. Values have additional depth/item/string preview limits. Error text is bounded. The parent validates and bounds incoming strings as well.
- Runtime: five seconds from Worker creation, enforced on the main thread, so synchronous infinite loops in the Worker can be terminated. Browser suspension or main-thread scheduling can delay a timer; this is not a real-time deadline.
- No hard JavaScript heap quota is provided by browser Workers. Very large allocations can exhaust browser resources. This is a disposable educational environment, not a hardened sandbox for adversarial code or a complete IDE.

## Isolation and network policy

Workers have no direct access to the page's DOM, window or localStorage. Ordinary network/storage globals (`fetch`, XHR, WebSocket, WebTransport, EventSource, importScripts, Worker, SharedWorker, BroadcastChannel, indexedDB, caches, navigator) are hidden before user code executes. The host messaging callback remains private to the runtime closure.

The Worker response independently carries:

```http
Content-Security-Policy: default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'; worker-src 'none'
```

This allows the native async function constructor but denies network connections, module/script imports and nested workers. It applies only to the JavaScript Worker; it does not relax application-page policy or affect Python/C++ workers. This defense does not make the JavaScript realm immutable or establish a hostile-code security guarantee. Code remains able to mutate its own disposable realm.

The existing reverse proxy must preserve this response header and the JavaScript Content-Type, and forward the full `/formethods` prefix. No proxy/Cloudflare change, new origin, backend service, COOP or COEP requirement was introduced.

## Content and validation

There are 40 API records across eight categories, 40 catalog examples and four challenge solutions, ten learning chapters and seven comparisons. Catalog validation checks IDs/routes, categories, required bilingual fields, related links, search intentions and chapter coverage. It executes all 44 programs with the same evaluator/formatter in fresh VM contexts; the browser suite repeats all 44 in actual Workers served under the deployment prefix.

The catalog's `since` metadata identifies the API's original standard edition, not every later behavior or overload. `sort` stability is separately documented as ES2019; `split`'s limit/regular-expression support is later than its ES1 introduction. ES1 corrections were checked against the [original ECMA-262 standard](https://www.ecma-international.org/wp-content/uploads/ECMA-262_1st_edition_june_1997.pdf).

Primary references: [ECMAScript 2024](https://tc39.es/ecma262/2024/), [MDN Worker execution environment](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers), [CSP directives](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [async functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function), and each entry's direct MDN built-in reference.
