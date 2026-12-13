import { test, expect, publicPath } from "./fixtures";
import pythonCurriculum from "../src/curriculum/indexes/python.json";

test("Turkish comparison, search shortcut, progress reset and empty states", async ({
  page,
}) => {
  await page.goto(publicPath("/explore"));
  await page.keyboard.press("/");
  await expect(
    page.getByRole("textbox", { name: "Find a Python topic" }),
  ).toBeFocused();
  await page
    .getByRole("textbox", { name: "Find a Python topic" })
    .fill("zzzz-no-such-method");
  await expect(
    page.getByRole("heading", { name: "No matching topics" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).first().click();
  await expect(page.locator(".method-card")).toHaveCount(
    pythonCurriculum.topics.length,
  );
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await page.goto(publicPath("/compare#append-extend"));
  await expect(page.locator("h1")).toContainText("Benzer adlar");
  const comparison = page.locator("#append-extend");
  await comparison.locator("summary").first().click();
  await comparison.getByRole("button", { name: "Kodu çalıştır" }).click();
  await expect(comparison.locator(".output-content")).toContainText(
    "[1, 2, [3, 4]]",
  );
  await expect(comparison.locator(".output-content")).toContainText(
    "[1, 2, 3, 4]",
  );
  await page.goto(publicPath("/methods/list/append"));
  await page
    .getByRole("button", { name: "Öğrenildi olarak işaretle", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Metodu kaydet", exact: true })
    .click();
  await page.goto(publicPath("/learn"));
  await page.locator(".curriculum-track-pill").nth(1).click();
  await page
    .getByRole("button", { name: "İlerlemeyi sıfırla", exact: true })
    .click();
  await page.locator(".curriculum-reset-confirm button").first().click();
  await expect(page.locator(".curriculum-hero-card progress")).toHaveAttribute(
    "value",
    "0",
  );
  await page.goto(publicPath("/explore"));
  await page
    .getByRole("button", { name: "Kaydedilenler", exact: true })
    .click();
  await expect(page.locator(".method-card")).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(publicPath("/"));
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/home-turkish-mobile.png",
    fullPage: true,
  });
});

test("runtime load failure is recoverable and browser storage can be unavailable", async ({
  page,
}) => {
  await page.route("**/pyodide/**", (route) => route.abort());
  await page.goto(publicPath("/playground"));
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".output-content")).toContainText(
    "The Python runtime could not load",
  );
  await page.unroute("**/pyodide/**");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".output-content")).toContainText(
    "['learn', 'try', 'build']",
  );
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage disabled");
      },
    });
  });
  await page.goto(publicPath("/learn"));
  await expect(page.getByRole("status")).toContainText(
    "Browser storage is unavailable",
  );
  await page.locator(".curriculum-track-pill").nth(1).click();
  const chapter = page
    .locator(".learning-section")
    .filter({ has: page.locator('[data-topic-id="list-append"]') });
  if ((await chapter.getAttribute("open")) === null)
    await chapter.locator("summary").click();
  await page
    .getByRole("button", { name: "Mark as learned: append", exact: true })
    .click();
  await expect(page.locator(".curriculum-hero-card progress")).toHaveAttribute(
    "value",
    "1",
  );
});

test("English and Turkish discovery, persistence, saved methods and learning progress", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(publicPath("/"));
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Small methods",
  );
  await page
    .getByRole("combobox", { name: "Find a Python topic" })
    .fill("remove last item");
  await page
    .getByRole("combobox", { name: "Find a Python topic" })
    .press("Enter");
  await expect(page.locator(".method-card").first()).toContainText("list.pop");
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await page
    .getByRole("textbox", { name: "Python konusu bul" })
    .fill("sözlükten güvenli değer al");
  await expect(page.locator(".method-card").first()).toContainText("dict.get");
  await page.locator(".method-card").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "dict.get",
  );
  await page
    .getByRole("button", { name: "Metodu kaydet", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Öğrenildi olarak işaretle", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Öğrenildi", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(
    page.getByRole("button", { name: "Kaydedilenlerden kaldır", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto(publicPath("/learn"));
  await page.locator(".curriculum-track-pill").nth(1).click();
  await expect(page.locator(".curriculum-hero-card progress")).toHaveAttribute(
    "value",
    "1",
  );
  await expect(page.locator(".curriculum-hero-card progress")).toHaveAttribute(
    "max",
    String(pythonCurriculum.topics.length),
  );
  await page.goto(publicPath("/explore"));
  await page
    .getByRole("button", { name: "Kaydedilenler", exact: true })
    .click();
  await expect(page.locator(".method-card")).toHaveCount(1);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("combobox")
    .fill("listeye eleman ekle");
  await expect(page.getByRole("dialog").getByRole("option").first()).toContainText("list.append()");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/list\/append/);
  await page.keyboard.press("Control+k");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(errors).toEqual([]);
});

test("all core routes, related links, themes and mobile layout", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/learn",
    "/explore?type=str",
    "/compare",
    "/playground",
    "/methods/list/append",
    "/methods/dict/get",
    "/methods/str/casefold",
    "/methods/set/symmetric_difference",
    "/methods/tuple/count",
  ]) {
    const response = await page.goto(publicPath(route));
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
  }
  await page.goto(publicPath("/methods/str/casefold"));
  const links = await page
    .locator(".method-card")
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLAnchorElement).pathname),
    );
  for (const link of links)
    expect((await page.request.get(publicPath(link))).status()).toBe(200);
  expect(
    (await page.goto(publicPath("/methods/list/not-a-method")))?.status(),
  ).toBe(404);
  await expect(page.locator("h1")).toContainText("isn’t in the library");
  await page.goto(publicPath("/"));
  await page.getByRole("button", { name: "Switch theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.screenshot({ path: "test-results/home-dark.png", fullPage: true });
  await page.getByRole("button", { name: "Switch theme" }).click();
  await page.screenshot({
    path: "test-results/home-light.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/",
    "/learn",
    "/explore",
    "/compare",
    "/playground",
    "/methods/set/symmetric_difference_update",
  ]) {
    await page.goto(publicPath(route));
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.screenshot({
    path: "test-results/method-mobile.png",
    fullPage: true,
  });
});

test("real Python execution, errors, reset, keyboard shortcut, challenge and cancellation", async ({
  page,
}) => {
  await page.goto(publicPath("/methods/list/append"));
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".output-content")).toContainText(
    "Build a project",
    { timeout: 60000 },
  );
  await page
    .getByRole("button", { name: "Try the challenge →", exact: true })
    .click();
  const editor = page.getByRole("textbox", { name: "Python source code" });
  await editor.fill(
    'tasks = ["study", "exercise"]\ntasks.append("build")\nprint(tasks)',
  );
  await editor.press("Control+Enter");
  await expect(page.locator(".output-content")).toContainText(
    "['study', 'exercise', 'build']",
  );
  await editor.fill("print(1 / 0)");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".python-error summary")).toContainText(
    "ZeroDivisionError",
  );
  await editor.fill("while True:\n    pass");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(page.locator(".output-content")).toContainText(
    "Execution stopped",
  );
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(/tasks =/);
  await editor.fill('print("recovered")');
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".output-content")).toContainText("recovered", {
    timeout: 60000,
  });
});
