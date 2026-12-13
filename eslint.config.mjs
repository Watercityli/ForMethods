import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "public/pyodide/**",
    "public/cpp-runtime/**",
    "public/cpp-input/v1/wasi.js",
    "public/cpp-input/v1/wasi_defs.js",
    "public/cpp-input/v1/fd.js",
    "public/cpp-input/v1/debug.js",
    "public/csharp-runtime/**",
    ".tools/**",
    "runtime/csharp/bin/**",
    "runtime/csharp/obj/**",
    "runtime/csharp/distribution/**",
    "test-results/**",
    "playwright-report/**",
  ]),
]);

export default eslintConfig;
