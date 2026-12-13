import { test, expect, publicPath } from "./fixtures";

test("all four executable compilers display a collapsed Standard input bar by default in EN and TR", async ({ page }) => {
  for (const route of ["/playground", "/cpp/playground", "/javascript/playground", "/csharp/playground"]) {
    await page.goto(publicPath(route));
    const details = page.locator(".sandbox details.program-input");
    await expect(details, route).not.toHaveAttribute("open", "");
    await expect(details.locator("summary")).toContainText("Standard input (stdin)");
    await details.locator("summary").click();
    await expect(details, `${route} opened`).toHaveAttribute("open", "");
    await expect(details.locator('.input-mode-btn[data-mode="interactive"]')).toHaveAttribute("aria-pressed", "true");
    await details.locator('.input-mode-btn[data-mode="predefined"]').click();
    await expect(details.locator("textarea")).toBeVisible();
    await expect(details.locator("textarea")).toBeEditable();
  }
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  for (const route of ["/playground", "/cpp/playground", "/javascript/playground", "/csharp/playground"]) {
    await page.goto(publicPath(route));
    const details = page.locator(".sandbox details.program-input");
    await expect(details, `${route} TR`).not.toHaveAttribute("open", "");
    await expect(details.locator("summary")).toContainText("Standart girdi (stdin)");
    await details.locator("summary").click();
    await expect(details, `${route} TR opened`).toHaveAttribute("open", "");
    await details.locator('.input-mode-btn[data-mode="predefined"]').click();
    await expect(details.locator("textarea")).toBeVisible();
  }
});

test("JavaScript standard input supports prompt(), readline(), input(), EOF null, CRLF, limit, Reset and localization", async ({ page }) => {
  await page.goto(publicPath("/javascript/playground"));
  const sandbox = page.locator(".javascript-sandbox");
  const code = sandbox.locator(".editor-source textarea");
  await sandbox.locator(".javascript-input > summary").click();
  await sandbox.locator('.input-mode-btn[data-mode="predefined"]').click();
  const stdin = sandbox.locator(".javascript-input textarea");
  const output = sandbox.locator(".output-content");

  await expect(sandbox.locator(".javascript-input")).toContainText("prompt()");
  await expect(sandbox.locator(".javascript-input")).toContainText("readline()");
  await expect(sandbox.locator(".javascript-input")).toContainText("input()");

  await stdin.fill("Ada\r\n\r\nEren\n");
  await code.fill([
    'const a = prompt("Name: ");',
    'const b = readline();',
    'const c = input();',
    'const eof = readline();',
    'console.log(JSON.stringify([a, b, c, eof]));',
  ].join("\n"));
  await sandbox.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox).toHaveAttribute("data-status", "success");
  await expect(output).toHaveText('["Ada","","Eren",null]');

  await stdin.fill("changed");
  await code.fill("console.log('draft');");
  await sandbox.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(stdin).toHaveValue("");
  await expect(code).not.toHaveValue("console.log('draft');");

  await stdin.fill("x".repeat(16001));
  expect((await stdin.inputValue()).length).toBe(16000);
  const limitError = await page.evaluate(async url => {
    const worker = new Worker(url);
    try {
      return await new Promise<string>(resolve => {
        worker.onmessage = ({ data }) => { if (data.type === "done") resolve(data.error); };
        worker.postMessage({ token: "limit", code: "console.log(1)", stdin: "x".repeat(16001) });
      });
    } finally {
      worker.terminate();
    }
  }, publicPath("/javascript-worker.js"));
  expect(limitError).toContain("16,000");

  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(sandbox.locator(".javascript-input")).toContainText("prompt(), readline() ve input()");
});

test("C++ predefined stdin runs across lessons, checks practice feedback, and transfers to Playground via ?sample=", async ({ page }) => {
  await page.goto(publicPath("/cpp/lessons/cin-numbers"));
  const sandbox = page.locator(".cpp-editor");
  await expect(sandbox.locator(".cpp-input")).not.toHaveAttribute("open", "");
  await sandbox.locator(".cpp-input > summary").click();
  await sandbox.locator('.input-mode-btn[data-mode="predefined"]').click();
  const stdin = sandbox.locator(".cpp-input textarea");
  await expect(sandbox.locator(".cpp-input")).toHaveAttribute("open", "");
  await expect(sandbox.locator('.input-mode-btn[data-mode="predefined"]')).toHaveAttribute("aria-pressed", "true");
  await expect(stdin).toHaveValue("8\n");

  await sandbox.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox.locator(".cpp-runtime-status")).toHaveAttribute("data-status", "success", { timeout: 60000 });
  await expect(sandbox.locator(".cpp-stdout")).toHaveText("16");
  await expect(sandbox.locator(".practice-feedback")).toHaveAttribute("data-matches", "true");

  await stdin.fill("9");
  await expect(sandbox.locator(".practice-feedback")).toHaveCount(0);
  await expect(sandbox.locator(".cpp-stale-output")).toBeVisible();
  await sandbox.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(sandbox.locator(".cpp-runtime-status")).toHaveAttribute("data-status", "success", { timeout: 60000 });
  await expect(sandbox.locator(".cpp-stdout")).toHaveText("18");
  await expect(sandbox.locator(".practice-feedback")).toHaveAttribute("data-matches", "false");

  await sandbox.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(stdin).toHaveValue("8\n");

  await page.getByRole("link", { name: /^Open this example in Playground/ }).click();
  await expect(page).toHaveURL(/\/cpp\/playground\?/);
  await page.locator(".cpp-input > summary").click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await expect(page.locator(".cpp-input textarea")).toHaveValue("8\n");
  await page.locator(".cpp-editor .editor-source textarea").press("Control+Enter");
  await expect(page.locator(".cpp-runtime-status")).toHaveAttribute("data-status", "success", { timeout: 60000 });
  await expect(page.locator(".cpp-stdout")).toHaveText("16");
});

test("C# playground stdin reads lines with EOF null and HTML/CSS live preview renders interactively", async ({ page }) => {
  await page.goto(publicPath("/csharp/playground"));
  const csSandbox = page.locator(".csharp-sandbox");
  await csSandbox.locator(".csharp-input > summary").click();
  await csSandbox.locator('.input-mode-btn[data-mode="predefined"]').click();
  const csStdin = csSandbox.locator(".csharp-input textarea");
  await expect(csSandbox.locator(".csharp-input")).toHaveAttribute("open", "");
  await csStdin.fill("Line 1\nLine 2");
  await csSandbox.locator(".editor-source textarea").fill('Console.WriteLine($"{Console.ReadLine()}|{Console.ReadLine()}|{Console.ReadLine() is null}");');
  await csSandbox.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(csSandbox).toHaveAttribute("data-status", "success", { timeout: 120000 });
  await expect(csSandbox.locator(".output-content")).toContainText("Line 1|Line 2|True");

  await page.goto(publicPath("/html/playground"));
  await page.getByRole("tab", { name: "Preview" }).click();
  await expect(page.locator("iframe.web-preview")).toBeVisible();
});
