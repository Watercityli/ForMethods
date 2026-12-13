# Browser C# host

This directory owns the .NET/Roslyn host, its source, license notices and the
versioned production distribution. `distribution/v1` is a required deployment
input, not a temporary build folder. Next configuration checks every manifest
SHA-256 and copies it to ignored `public/csharp-runtime/v1` on build/start.
Normal `npm run build` does **not** download an SDK or compile .NET code.

## Rebuilding the reviewed distribution

Use SDK **10.0.401** with runtime/reference pack **10.0.12**, C# 14 and its bundled
Roslyn **5.9.0.0** assemblies. The Windows SDK ZIP is available from:

https://builds.dotnet.microsoft.com/dotnet/Sdk/10.0.401/dotnet-sdk-10.0.401-win-x64.zip

Official SHA-512:
`24b670ad3d923bfcf47df6c3b034152398b42f6dbc388e10d783aee1cfb5e5817d399fc0ae2a12cfa822a55e61d34830ccb15c50ef6efee437ab874bb7c79430`

Verify the ZIP before extracting it to `.tools/dotnet`, then run from the repository:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-csharp.ps1
npm run build
npm run test:csharp
```

The environment script confines tool caches and temporary build files to this
project. The SDK's WebAssembly targets use a prebuilt native runtime; no system
installation, Emscripten rebuild, AOT, wasm-tools workload or Blazor UI is needed.
Trimming is deliberately disabled because snippets load emitted assemblies and
can call APIs not referenced directly by the host. Reference assemblies define
the supported compile-time library surface; there is no package restore in the
browser. `package-csharp.cjs` compresses binaries and emits a hash manifest.

Treat a published distribution version as immutable. If changing host source,
SDK, references or runtime after release, create a new version directory and
cache namespace together; do not silently replace a year-cached v1 asset.

The SDK license/third-party notices and upstream .NET/Roslyn MIT licenses are
included in the packaged output. See `docs/csharp-runtime.md` for the architecture
and measured behavior. Nothing in `.tools`, `bin` or `obj` is needed at deployment.
