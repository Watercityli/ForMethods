import type { NextConfig } from "next";
import { basePath } from "./src/lib/base-path";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { prepareCppWorker } from "./scripts/prepare-cpp-worker.cjs";

function sha256Hex(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function fileMatchesSha256(filePath: string, expectedSha256: string): boolean {
  if (!existsSync(filePath)) return false;
  return sha256Hex(readFileSync(filePath)) === expectedSha256;
}

function resolveContained(
  rootDir: string,
  relativePath: string,
  label: string,
): string {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, relativePath);
  if (
    resolvedTarget === resolvedRoot ||
    !resolvedTarget.startsWith(resolvedRoot + path.sep)
  ) {
    throw new Error(`${label} invalid path: ${relativePath}`);
  }
  return resolvedTarget;
}

function assertNotSymlink(filePath: string, label: string): void {
  if (existsSync(filePath) && lstatSync(filePath).isSymbolicLink()) {
    throw new Error(`${label} refused symlink: ${path.basename(filePath)}`);
  }
}

function copyVerifiedIfStale(
  source: string,
  destination: string,
  expectedSha256: string,
  label: string,
): void {
  assertNotSymlink(source, label);
  assertNotSymlink(destination, label);
  const bytes = readFileSync(source);
  if (sha256Hex(bytes) !== expectedSha256) {
    throw new Error(`${label} integrity failure: ${path.basename(source)}`);
  }
  if (fileMatchesSha256(destination, expectedSha256)) return;
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, bytes);
}

// A public CDN/browser may cache the stable Worker URL across app releases.
// Give each exact Worker source its own path; compiler binary caches stay pinned.
prepareCppWorker(process.cwd());

// Serve the pinned Pyodide runtime from this site, verified by SHA-256 without a CDN dependency.
// This also runs for `npx next build`, not just the npm wrapper scripts.
const runtimeDirectory = path.join(
  process.cwd(),
  "public",
  "pyodide",
  "v0.27.7",
);
mkdirSync(runtimeDirectory, { recursive: true });
const pyodideReceipts = [
  [
    "pyodide.js",
    "b4cb23a53aba19c221659b9fb40a2f18281d685691dc06647fb0afd0681baf98",
  ],
  [
    "pyodide.asm.js",
    "6b4c90de5b7172873f04f21884d0e9d2274e305fe32116558fe3e4fbe3618d51",
  ],
  [
    "pyodide.asm.wasm",
    "a50dd1843f805a0b7c45b61037ee0d7b26dfe85efe0e18ef95a34ad24e401f5f",
  ],
  [
    "python_stdlib.zip",
    "16611534726e5d8ac2bd8f926410b2dcb8d6f49aa24913463533b457a2115c16",
  ],
  [
    "pyodide-lock.json",
    "9c45b916001a750f4102fc287494f3eab215909c7535c626a20db80fd6333e2c",
  ],
] as const;
for (const [file, hash] of pyodideReceipts) {
  copyVerifiedIfStale(
    path.join(process.cwd(), "node_modules", "pyodide", file),
    path.join(runtimeDirectory, file),
    hash,
    `Python runtime (${file})`,
  );
}

// Compiler assets stay out of Next page chunks. Pin, verify, and self-host them.
const cppPackage = path.join(
  process.cwd(),
  "node_modules/@live-codes/clang-wasm",
);
const cppPublic = path.join(process.cwd(), "public/cpp-runtime/v0.3.0");
const receipts = [
  [
    "runtime-manifest.v1.json",
    "1420808d0391ff2d8a2fdf2a9f6bbce8f728e06b1ed1651029ed80b226101444",
  ],
  [
    "bin/memfs.wasm.gz",
    "cbca9e27ceafbca840603a39fc71e4f83bfb085237c8eab84fd0401ac76806c7",
  ],
  [
    "bin/clang.wasm.gz",
    "b1174438d9a67b7ff11e623541b9a0572c024a9e798084b9b021dd9da2da0874",
  ],
  [
    "bin/lld.wasm.gz",
    "f842a9b5df3c6d326f0260bfd313c11c2e22bc8b8ae0387deede9a4af55779cd",
  ],
  [
    "bin/sysroot.tar.gz",
    "195e8083bace1baf86014f134a210db354cd77825988eaac7d262161cf496c4f",
  ],
] as const;
for (const [file, hash] of receipts) {
  copyVerifiedIfStale(
    path.join(cppPackage, "assets", file),
    path.join(cppPublic, file),
    hash,
    `C++ runtime (${file})`,
  );
}
const cppPackageReceipts = [
  [
    "LICENSE",
    "cccf6b6fdb3dc9d59be406ad89f05b44aa54a233f75ebc302aee6f6563f2f617",
  ],
  [
    "THIRD-PARTY-NOTICES.md",
    "3fcb0bb5521ed2a4e769794a2c27413b62f3f7a2decb11e395a7e484eadb6ae2",
  ],
  [
    "dist/clang-wasm-toolchain.global.js",
    "dfc2459e4e99d2b3e57485c68a129b4ebb1e7e24c0f8d15a070e114a029831f5",
  ],
] as const;
for (const [file, hash] of cppPackageReceipts) {
  copyVerifiedIfStale(
    path.join(cppPackage, file),
    path.join(cppPublic, path.basename(file)),
    hash,
    `C++ toolchain (${path.basename(file)})`,
  );
}
copyVerifiedIfStale(
  path.join(
    process.cwd(),
    "node_modules/@wasm-idle/llvm-core/LICENSE.llvm.txt",
  ),
  path.join(cppPublic, "LICENSE.llvm.txt"),
  "8d85c1057d742e597985c7d4e6320b015a9139385cff4cbae06ffc0ebe89afee",
  "C++ LLVM license",
);

const wasiShimPackage = path.join(
  process.cwd(),
  "node_modules/@bjorn3/browser_wasi_shim",
);
const cppInputPublic = path.join(process.cwd(), "public/cpp-input/v1");
const wasiShimReceipts = [
  [
    "dist/wasi.js",
    "wasi.js",
    "168eb977a826f75ab0c39f9322f78cc58dbd5b233019ad1d6a7e940af8a7c4aa",
  ],
  [
    "dist/wasi_defs.js",
    "wasi_defs.js",
    "0db0f42ba330749a7b05095ea1fd0ff63fd2b30e84cead30fe4c28359d15f194",
  ],
  [
    "dist/fd.js",
    "fd.js",
    "9e82e1fc1bfd3e3573f64349dc42b4b624ed61d24e5c553f2bb4d041444f166c",
  ],
  [
    "dist/debug.js",
    "debug.js",
    "a91848ee180529e2a60c05dfb9584cad19cd4e1c6f391fdb76a938bcae4c0328",
  ],
  [
    "LICENSE-MIT",
    "LICENSE-MIT",
    "23f18e03dc49df91622fe2a76176497404e46ced8a715d9d2b67a7446571cca3",
  ],
] as const;
for (const [srcFile, dstFile, hash] of wasiShimReceipts) {
  copyVerifiedIfStale(
    path.join(wasiShimPackage, srcFile),
    path.join(cppInputPublic, dstFile),
    hash,
    `C++ WASI shim (${dstFile})`,
  );
}

// The reviewed C# distribution is packaged separately from page JavaScript.
// Normal Next builds only verify/copy it; rebuilding it requires the local SDK.
const csharpDistribution = path.join(
  process.cwd(),
  "runtime/csharp/distribution/v1",
);
const csharpManifestPath = path.join(csharpDistribution, "manifest.json");
const csharpManifestSha256 =
  "2770029cc82b0dafc5553d30bf89de797e886c7040387a7da0b2786a2b28c4e4";
const csharpPublic = path.join(process.cwd(), "public/csharp-runtime/v1");
copyVerifiedIfStale(
  csharpManifestPath,
  path.join(csharpPublic, "manifest.json"),
  csharpManifestSha256,
  "C# runtime (manifest.json)",
);
const csharpManifest = JSON.parse(readFileSync(csharpManifestPath, "utf8")) as {
  files: { stored: string; sha256: string }[];
};
for (const { stored, sha256 } of csharpManifest.files) {
  const source = resolveContained(
    csharpDistribution,
    stored,
    `C# runtime source (${stored})`,
  );
  const destination = resolveContained(
    csharpPublic,
    stored,
    `C# runtime destination (${stored})`,
  );
  copyVerifiedIfStale(source, destination, sha256, `C# runtime (${stored})`);
}

const isDev = process.env.NODE_ENV === "development";
const pageCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' data:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "worker-src 'self'",
  "child-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const wasmWorkerCsp =
  "default-src 'none'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'";
const cppWorkerCsp =
  "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'";
const javascriptWorkerCsp =
  "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'";
const immutableCache = "public, max-age=31536000, immutable";

const nextConfig: NextConfig = {
  basePath,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(), usb=()",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          ...(isDev
            ? []
            : [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000",
                },
              ]),
        ],
      },
      {
        source: "/",
        headers: [{ key: "Content-Security-Policy", value: pageCsp }],
      },
      {
        source:
          "/((?!python-worker\\.js$|cpp-worker(?:-[0-9a-f]{20})?\\.js$|csharp-worker\\.js$|javascript-worker\\.js$).*)",
        headers: [{ key: "Content-Security-Policy", value: pageCsp }],
      },
      {
        source: "/python-worker.js",
        headers: [{ key: "Content-Security-Policy", value: wasmWorkerCsp }],
      },
      {
        source: "/pyodide/v0.27.7/:path*",
        headers: [{ key: "Cache-Control", value: immutableCache }],
      },
      {
        source: "/cpp-worker.js",
        headers: [{ key: "Content-Security-Policy", value: cppWorkerCsp }],
      },
      {
        source: "/cpp-worker-:hash.js",
        headers: [
          { key: "Content-Security-Policy", value: cppWorkerCsp },
          { key: "Cache-Control", value: immutableCache },
        ],
      },
      {
        source: "/cpp-runtime/v0.3.0/:path*",
        headers: [{ key: "Cache-Control", value: immutableCache }],
      },
      {
        source: "/cpp-input/v1/:path*",
        headers: [{ key: "Cache-Control", value: immutableCache }],
      },
      {
        source: "/csharp-worker.js",
        headers: [{ key: "Content-Security-Policy", value: wasmWorkerCsp }],
      },
      {
        source: "/csharp-runtime/v1/:path*",
        headers: [{ key: "Cache-Control", value: immutableCache }],
      },
      {
        source: "/javascript-worker.js",
        headers: [
          { key: "Content-Security-Policy", value: javascriptWorkerCsp },
        ],
      },
    ];
  },
};

export default nextConfig;
