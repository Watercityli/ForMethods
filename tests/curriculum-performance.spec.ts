import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { test, expect } from "./fixtures";

// Playwright transforms JSX into browser component references. Run the actual
// React timeline CPU validation in a native Node process so it measures the real
// component and React renderer, rather than that test-runner representation.
test("technology-scoped summary search and the actual large timeline remain within measured CPU budgets", async ({ baseURL }, testInfo) => {
  const result = await promisify(execFile)(process.execPath, ["scripts/validate-curriculum-performance.cjs"], { cwd: process.cwd(), timeout: 60000 });
  expect(result.stdout).toContain("Curriculum performance budgets passed");
  const evidence = await readFile("test-results/v7/curriculum-cpu-performance.json");
  await testInfo.attach("Curriculum CPU budgets", { body: evidence, contentType: "application/json" });
  await testInfo.attach("Validation host", { body: JSON.stringify({ baseURL }), contentType: "application/json" });
});