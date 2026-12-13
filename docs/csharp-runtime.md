# C# runtime decision

V5 uses the official .NET 10 browser WebAssembly target (Mono interpreter with
Jiterpreter) and Roslyn's `CSharpCompilation`. This is a console learning host,
not a Blazor application. Compilation and execution stay inside a dedicated
Worker. No source is sent to an execution service.

## Options reviewed

| Option | Assessment |
| --- | --- |
| Official .NET browser WASM + Roslyn | Full C# compiler and matching base class library; self-hostable; supports loading emitted assemblies and async Tasks. Runtime alone does not compile source, so Roslyn is necessary. Chosen. |
| Standalone legacy Mono WASM demos | Demonstrate the same interpreter/compiler technique, but old .NET/framework versions and custom bootstraps increase maintenance risk. Modern .NET already incorporates Mono WASM. |
| Blazor WASM + Roslyn | Credible and self-hostable, but adds UI/framework assemblies that this existing React application does not need. |
| AOT-only C# or a small custom CIL engine | Smaller specialized demos cannot substitute reliably for dynamically compiled C# and the standard library. AOT of arbitrary user code is not a browser-local solution. |

The .NET SDK release metadata currently identifies SDK 10.0.401, runtime 10.0.12,
and C# 14. Runtime and compiler versions are verified from the running host before
the final UI label is accepted. .NET and Roslyn are MIT licensed; distribution
must retain upstream licenses and third-party notices.

Runtime assets are loaded only after Run, separately from Next.js chunks. All
paths derive from the Worker URL under `/formethods`. A fresh Worker per execution
provides clean static state and discards pending async work. Stop and timeouts
terminate the entire Worker; subsequent Run starts another using cached assets.
The application does not enable WASM multithreading or require COOP/COEP changes.

## Primary sources

- [Official standalone WebAssembly host](https://learn.microsoft.com/en-us/aspnet/core/client-side/dotnet-interop/wasm-browser-app?view=aspnetcore-10.0)
- [Runtime hosting, memory, threading, trimming and interpreter options](https://github.com/dotnet/runtime/blob/v10.0.12/src/mono/wasm/features.md)
- [Roslyn compiler source and license](https://github.com/dotnet/roslyn)
- [Official .NET 10 release metadata](https://builds.dotnet.microsoft.com/dotnet/release-metadata/10.0/releases.json)
- [Older standalone Roslyn/WASM proof of concept](https://github.com/ramyD/csharp-wasm-compiler)
- [Earlier C# in browser implementation](https://github.com/nbarkhina/CSharp-In-Browser)

## Verified host and limits

Browser exports report **.NET 10.0.12; Roslyn 5.9.0.0**. Roslyn is pinned by the
SDK's compiler assemblies. The host builds a C# 14 ConsoleApplication with
nullable analysis, emits IL into memory and loads it into Mono WASM. It invokes
the original Task-returning entry point for async programs instead of the
generated blocking wrapper. A separate global-usings syntax tree preserves
the user's diagnostic line numbers. Both top-level programs and ordinary
static Main entry points are supported.

`.NET` distinguishes a full runtime in a Worker from a pthread using its
`dotnetSidecar` flag. The host enables that official mode before importing
`dotnet.js`; it does not patch vendor JavaScript or pretend to have a DOM.
Without this mode the loader's core-asset readiness waits never resolve in an
independent Worker. See the pinned [runtime environment detection](https://github.com/dotnet/runtime/blob/v10.0.12/src/mono/browser/runtime/loader/globals.ts).

- Preparation: 90 seconds; compilation: 30 seconds; execution: 5 seconds.
- Stop, Reset, navigation and any timeout terminate the Worker and release its
  runtime. The next Run starts clean without refreshing the page.
- Source: 100,000 characters; batch stdin: 10,000; stdout/stderr: 25,000 each.
  Compiler diagnostics are a separate bounded channel. Expected output is only
  used to check real successful runs, never substituted for execution.
- Console.ReadLine reads supplied lines; exhaustion returns null. Interactive
  prompts during execution are not supported.
- Timers, top-level await and Task coordination work. This is single-threaded:
  no CPU parallelism, thread pool work, native libraries, arbitrary NuGet or
  server execution. Blocking Task.Wait/Result may fail or stall until timeout.
  Background tasks are discarded when the entry point finishes.
- Invariant globalization keeps examples consistent; arbitrary culture data is
  not shipped. DateTime uses the device clock. No host filesystem or DOM.
- Worker fetch is restricted to the runtime during startup and disabled before
  user code. CSP rejects external script/connect origins and child Workers.
  This is a learning environment with thread isolation, not a hardened sandbox
  or a per-program heap quota. Browser memory limits still apply.
- Modern browsers need WebAssembly SIMD/exception support, ES module Workers,
  BigInt and DecompressionStream. Actual browser validation uses installed
  Chrome; this does not certify every Safari/Firefox version.

Binary assets are SHA-256 checked on download, stored compressed in
`formethods-csharp-v1` Cache Storage, then decompressed in the Worker. If storage
is unavailable, execution still proceeds without that persistent cache. Small
JS modules use ordinary immutable HTTP caching. A subsequent Worker boot reads
cached binary bytes, but still pays runtime initialization and compilation cost.

The initial standalone browser proof measured 22,574,223 binary/reference bytes
downloaded, runtime ready at 541 ms, Hello World finished at 1,257 ms. The next
Worker downloaded zero binary bytes, booted in 325 ms and completed a collections
program in 1,087 ms. These are local-machine observations, not network promises.
Production-build timings and complete packaged/decoded byte counts are recorded
in the V5 validation report. The browser validator checks every catalog program
and challenge against actual Worker output.
