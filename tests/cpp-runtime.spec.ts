import { test, expect, publicPath } from "./fixtures";
import { writeFile } from "node:fs/promises";
import { CPP_ENTRIES } from "../src/data/cpp/catalog";
import { cppChallenges } from "../src/data/cpp/learning";
import type { Page, Locator } from '@playwright/test';
async function rawOutput(root: Page | Locator, stream = 'stdout') {
  const classic = root.locator('.cpp-' + stream);
  if (await classic.count()) return (await classic.textContent()) ?? '';
  return (await root.locator(`[data-terminal-stream="${stream}"]`).allTextContents()).join('');
}

test("real browser compiler executes all 124 catalog programs and solutions", async ({
  page,
}, testInfo) => {
  test.setTimeout(300000);
  await page.goto(publicPath("/cpp"));
  const programs = CPP_ENTRIES.map((e) => ({
    id: e.id,
    code: e.code,
    output: e.output,
  }));
  for (const c of cppChallenges)
    programs.push({
      id: c.entry + ":challenge",
      code: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main(){${c.setup}\n${c.answer}\n${c.print}\n}`,
      output: c.output,
    });
  const report = await page.evaluate(async ({ programs, workerUrl }) => {
    const worker = new Worker(workerUrl);
    const results = [];
    try {
      for (const [id, program] of programs.entries()) {
        const start = performance.now();
        const result = await new Promise<{
          status: string;
          stdout: string;
          diagnostics?: string;
          compileMs?: number;
          runMs?: number;
        }>((resolve, reject) => {
          const timer = setTimeout(
            () => reject(new Error(`Timed out: ${program.id}`)),
            60000,
          );
          worker.onerror = (event) => {
            clearTimeout(timer);
            reject(new Error(event.message));
          };
          worker.onmessage = ({ data }) => {
            if (data.id === id && data.type === "result") {
              clearTimeout(timer);
              resolve(data);
            }
          };
          worker.postMessage({ id, code: program.code, stdin: "" });
        });
        results.push({
          id: program.id,
          expected: program.output.trim(),
          ...result,
          elapsedMs: performance.now() - start,
        });
      }
    } finally {
      worker.terminate();
    }
    return results;
  }, { programs, workerUrl: publicPath("/cpp-worker.js") });
  const reportPath = testInfo.outputPath("browser-cpp-results.json");
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  await testInfo.attach("browser-cpp-results.json", {
    path: reportPath,
    contentType: "application/json",
  });
  for (const result of report) {
    expect(result.status, `${result.id}: ${result.diagnostics}`).toBe(
      "success",
    );
    expect(result.stdout.trim(), result.id).toBe(result.expected);
  }
});

test("Run, diagnostics, stdin, stderr, traps, output cap, stop, timeout, restart and reset", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto(publicPath("/cpp/playground"));
  const editor = page.getByRole("textbox", { name: "C++ code" });
  const status = page.locator(".cpp-runtime-status");
  async function run(code: string, expected = "success") {
    await editor.fill(code);
    await page.getByRole("button", { name: "Run code", exact: true }).click();
    await expect(status).toHaveAttribute("data-status", expected, {
      timeout: 45000,
    });
  }
  await run('#include <iostream>\nint main(){std::cout << "ForMethods";}');
  expect(await rawOutput(page)).toBe("ForMethods");
  await run(
    '#include <iostream>\nint main(){std::cout << "broken"}',
    "compile-error",
  );
  await expect(page.locator(".cpp-diagnostics")).toContainText("main.cpp");
  await expect(page.locator(".cpp-diagnostics")).toContainText("error:");
  await expect(page.locator(".cpp-input")).not.toHaveAttribute("open", "");
  await run(
    '#include <iostream>\nint main(){int n;std::cin>>n;std::cout<<n*2;std::cerr<<"notice";}',
    'waiting',
  );
  await page.locator('.terminal-input textarea').fill('21'); await page.locator('.terminal-input textarea').press('Enter');
  await expect(status).toHaveAttribute('data-status','success');
  expect(await rawOutput(page)).toBe("42");
  expect(await rawOutput(page,'stderr')).toBe("notice");
  await page.locator(".cpp-input > summary").click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await run("int main(){__builtin_trap();}", "runtime-error");
  await run(
    "#include <cstdlib>\n#include <iostream>\nint main(){void* p=std::malloc(256u*1024u*1024u);std::cout<<(p==nullptr);std::free(p);}",
  );
  expect(await rawOutput(page)).toBe("1");
  await run(
    '#include <fstream>\n#include <iostream>\nint main(){std::ofstream f("/tmp/file");std::cout<<f.is_open();}',
  );
  expect(await rawOutput(page)).toBe("0");
  await run("int main(){try{throw 1;}catch(int){return 0;}}", "compile-error");
  await expect(page.locator(".cpp-diagnostics")).toContainText(
    "exceptions disabled",
  );
  await run(
    '#include <iostream>\nint main(){while(true)std::cout<<"AAAAAAAAAAAAAAAA";}',
    "output-limit",
  );
  expect(
    (await rawOutput(page)).length,
  ).toBeLessThanOrEqual(50000);
  await editor.fill("int main(){while(true){}}");
  const runPosition = await page.locator(".cpp-editor-bar .button").boundingBox();
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(status).toHaveAttribute("data-status", "running");
  const stopPosition = await page.locator(".cpp-editor-bar .button").boundingBox();
  expect(stopPosition?.x).toBe(runPosition?.x);
  expect(stopPosition?.width).toBe(runPosition?.width);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(status).toHaveAttribute("data-status", "stopped");
  await run("int main(){while(true){}}", "timeout");
  await run('#include <iostream>\nint main(){std::cout<<"recovered";}');
  expect(await rawOutput(page)).toBe("recovered");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(/values.push_back/);
  await expect(status).toHaveAttribute("data-status", "idle");
});

test("cached assets survive worker restart, code stays local, and warm runs are measured", async ({
  page, baseURL,
}, testInfo) => {
  test.setTimeout(90000);
  const nonLocal: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).origin !== new URL(baseURL!).origin)
      nonLocal.push(r.url());
  });
  await page.goto(publicPath("/cpp/playground"));
  const editor = page.getByRole("textbox", { name: "C++ code" });
  const timings = [];
  for (const value of ["cold", "warm"]) {
    await editor.fill(
      `#include <iostream>\nint main(){std::cout<<"${value}";}`,
    );
    const start = Date.now();
    await page.getByRole("button", { name: "Run code", exact: true }).click();
    await expect(page.locator(".cpp-runtime-status")).toHaveAttribute(
      "data-status",
      "success",
      { timeout: 45000 },
    );
    timings.push({
      case: value,
      elapsedMs: Date.now() - start,
      details: await page.locator(".cpp-timings").innerText(),
    });
  }
  const cached = await page.evaluate(async () =>
    (await (await caches.open("formethods-cpp-v0.3.0")).keys()).map(
      (r) => r.url,
    ),
  );
  expect(cached.filter((url) => url.includes("/bin/"))).toHaveLength(4);
  expect(cached.every((url) => url.startsWith(new URL(baseURL!).origin + publicPath("/cpp-runtime/")))).toBe(true);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  let networkAssetFetches = 0;
  await page.route("**/cpp-runtime/v0.3.0/bin/**", (route) => {
    networkAssetFetches++;
    return route.abort();
  });
  await editor.fill(
    '#include <iostream>\nint main(){std::cout<<"cached restart";}',
  );
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect.poll(()=>rawOutput(page),{timeout:45000}).toBe('cached restart');
  expect(networkAssetFetches).toBe(0);
  expect(nonLocal).toEqual([]);
  const reportPath = testInfo.outputPath("cache-timings.json");
  await writeFile(
    reportPath,
    JSON.stringify({ timings, cached, networkAssetFetches }, null, 2),
  );
  await testInfo.attach("cache-timings.json", {
    path: reportPath,
    contentType: "application/json",
  });
});

test("cross-language isolation, initialization failure recovery and Turkish challenge execution", async ({
  page,
}) => {
  test.setTimeout(90000);
  const assets: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/cpp-runtime/")) assets.push(r.url());
  });
  await page.goto(publicPath("/methods/list/append"));
  expect(assets).toEqual([]);
  await page.route("**/cpp-runtime/**", (route) => route.abort());
  await page.goto(publicPath("/cpp/vector/push_back"));
  const first = page.locator(".cpp-editor").first();
  await first.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(first.locator(".cpp-runtime-status")).toHaveAttribute(
    "data-status",
    "load-error",
  );
  await page.unroute("**/cpp-runtime/**");
  await first.getByRole("button", { name: "Run code", exact: true }).click();
  await expect.poll(()=>rawOutput(first),{timeout:45000}).toBe('40');
  await expect(first).toHaveAttribute("data-runtime-warm", "ready");
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  const challenge = page.locator(".cpp-editor").nth(1);
  const editor = challenge.getByRole("textbox", { name: "C++ kodu" });
  await editor.fill(
    (await editor.inputValue()).replace("// TODO", "scores.push_back(87);"),
  );
  await editor.press("Control+Enter");
  await expect(challenge.locator(".cpp-runtime-status")).toHaveText(
    "Tamamlandı",
    { timeout: 45000 },
  );
  await expect.poll(async () => (await rawOutput(challenge)).trim()).toBe('80 92 87');
});
