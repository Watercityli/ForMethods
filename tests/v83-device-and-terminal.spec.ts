import { test, expect, publicPath } from "./fixtures";

test.describe("Device locale/theme defaults and real-compiler multi-input terminal", () => {
  test("first visit adopts device Turkish locale and dark color scheme, and explicit overrides persist", async ({
    browser,
    baseURL,
  }) => {
    const trDarkContext = await browser.newContext({
      locale: "tr-TR",
      colorScheme: "dark",
    });
    const trPage = await trDarkContext.newPage();
    await trPage.goto(baseURL + publicPath("/"));
    await expect(trPage.locator("html")).toHaveAttribute("lang", "tr");
    await expect(trPage.locator("html")).toHaveClass(/\bdark\b/);
    await expect(trPage.locator(".language-trigger")).toContainText("TR");

    // Explicit theme and language overrides persist across reloads.
    await trPage.locator(".theme-toggle").click();
    await expect(trPage.locator("html")).not.toHaveClass(/\bdark\b/);
    await trPage.locator(".language-trigger").click();
    await trPage.getByRole("menuitemradio", { name: "EN English" }).click();
    await expect(trPage.locator("html")).toHaveAttribute("lang", "en");
    await trPage.reload();
    await expect(trPage.locator("html")).toHaveAttribute("lang", "en");
    await expect(trPage.locator("html")).not.toHaveClass(/\bdark\b/);
    await trDarkContext.close();

    const deLightContext = await browser.newContext({
      locale: "de-DE",
      colorScheme: "light",
    });
    const dePage = await deLightContext.newPage();
    await dePage.goto(baseURL + publicPath("/"));
    await expect(dePage.locator("html")).toHaveAttribute("lang", "de");
    await expect(dePage.locator("html")).not.toHaveClass(/\bdark\b/);
    await deLightContext.close();
  });

  test("Python defaults to collapsed optional stdin + live mode and supports sequential & multi-line Shift+Enter multi-input", async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.goto(publicPath("/playground"));

    const details = page.locator(".sandbox details.program-input");
    await expect(details).not.toHaveAttribute("open", "");
    await expect(details.locator(".program-input-badge")).toHaveAttribute("data-mode", "interactive");

    const editor = page.locator(".editor-source textarea").first();
    await editor.fill(
      [
        'name = input("Name: ")',
        'age = input("Age: ")',
        'city = input("City: ")',
        'print(f"{name}-{age}-{city}")',
      ].join("\n"),
    );
    await page.locator(".sandbox-toolbar .button.primary").click();

    const terminalField = page.locator(".terminal-input textarea");
    await expect(terminalField).toBeVisible({ timeout: 90000 });
    await expect(terminalField).toBeFocused();

    // Multi-line Shift+Enter submits two inputs at once, then the 3rd prompt auto-focuses.
    await terminalField.type("Ada");
    await terminalField.press("Shift+Enter");
    await terminalField.type("25");
    await terminalField.press("Enter");

    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "waiting");
    await expect(page.locator(".terminal-transcript")).toContainText("City: ");
    await expect(terminalField).toBeFocused();

    await terminalField.type("Ankara");
    await terminalField.press("Enter");

    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success");
    await expect(page.locator(".terminal-transcript")).toContainText("Name: Ada");
    await expect(page.locator(".terminal-transcript")).toContainText("Age: 25");
    await expect(page.locator(".terminal-transcript")).toContainText("City: Ankara");
    await expect(page.locator(".terminal-transcript")).toContainText("Ada-25-Ankara");

    // Optional predefined drawer still works when opened on demand.
    await details.locator("summary").click();
    await expect(details).toHaveAttribute("open", "");
    await details.locator('.input-mode-btn[data-mode="predefined"]').click();
    await details.locator("textarea").fill("Eren\n30\nIzmir\n");
    await page.locator(".sandbox-toolbar .button.primary").click();
    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success");
    await expect(page.locator('.output-content [data-stream="stdout"]')).toContainText("Eren-30-Izmir");
  });

  test("C++ defaults to collapsed live mode and feeds multi-line pasted batch input across multiple cin prompts", async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.goto(publicPath("/cpp/playground"));

    const details = page.locator(".sandbox details.program-input");
    await expect(details).not.toHaveAttribute("open", "");
    await expect(details.locator(".program-input-badge")).toHaveAttribute("data-mode", "interactive");

    const editor = page.locator(".editor-source textarea").first();
    await editor.fill(
      [
        "#include <iostream>",
        "#include <string>",
        "using namespace std;",
        "int main() {",
        "    string name;",
        "    int age = 0;",
        '    cout << "Name: " << flush;',
        "    getline(cin, name);",
        '    cout << "Age: " << flush;',
        "    cin >> age;",
        '    cout << "Hello " << name << " (" << age << ")\\n";',
        "}",
      ].join("\n"),
    );
    await page.locator(".sandbox-toolbar .button.primary").click();

    const terminalField = page.locator(".terminal-input textarea");
    await expect(terminalField).toBeVisible({ timeout: 120000 });
    await expect(terminalField).toBeFocused();

    await terminalField.fill("Ada Lovelace\n36");
    await terminalField.press("Enter");

    await expect(page.locator(".sandbox")).toHaveAttribute("data-status", "success", {
      timeout: 120000,
    });
    await expect(page.locator(".terminal-transcript")).toHaveText(
      "Name: Ada Lovelace\nAge: 36\nHello Ada Lovelace (36)\n",
    );
  });

  test("C++ precompiles in background for near-instant Run and warm workers persist across language switches", async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.goto(publicPath("/cpp/playground"));
    const sandbox = page.locator(".cpp-editor").first();
    await expect(sandbox).toHaveAttribute("data-runtime-warm", "ready", { timeout: 90000 });

    // Wait briefly for speculative background precompilation of the default code, then Run should hit cache (0 ms compile).
    await expect
      .poll(
        async () => {
          await sandbox.locator(".sandbox-toolbar .button.primary").click();
          await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 60000 });
          return await sandbox.locator(".cpp-timings").innerText();
        },
        { timeout: 60000 },
      )
      .toContain("Compile: 0 ms");

    // Re-running edited code after first compile also hits the in-memory artifact cache (0 ms compile).
    const editor = sandbox.locator(".editor-source textarea").first();
    await editor.fill('#include <iostream>\nusing namespace std;\nint main() { cout << "Cached!"; }');
    await sandbox.locator(".sandbox-toolbar .button.primary").click();
    await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 60000 });
    await sandbox.locator(".sandbox-toolbar .button.primary").click();
    await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 15000 });
    await expect(sandbox.locator(".cpp-timings")).toContainText("Compile: 0 ms");

    // Switch client-side C++ -> Python -> C# -> C++ via language menu; all warmed workers stay alive without re-downloading.
    await page.locator(".programming-trigger").click();
    await page.getByRole("menuitemradio", { name: /Python/ }).click();
    await expect(page.locator(".python-sandbox")).toHaveAttribute("data-runtime-warm", "ready", {
      timeout: 90000,
    });
    await page.locator(".programming-trigger").click();
    await page.getByRole("menuitemradio", { name: /C#/ }).click();
    await expect(page.locator(".csharp-sandbox")).toHaveAttribute("data-runtime-warm", "ready", {
      timeout: 90000,
    });
    await page.locator(".programming-trigger").click();
    await page.getByRole("menuitemradio", { name: /C\+\+/ }).click();
    await expect(page.locator(".cpp-editor")).toHaveAttribute("data-runtime-warm", "ready");
    await expect(page.locator(".runtime-download-pill")).toHaveCount(0);
    await sandbox.locator(".sandbox-toolbar .button.primary").click();
    await expect(sandbox).toHaveAttribute("data-status", "success", { timeout: 15000 });
    await expect(sandbox.locator(".cpp-timings")).toContainText("Compile: 0 ms");
  });
});
