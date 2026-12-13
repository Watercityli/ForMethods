import { test, expect, publicPath } from "./fixtures";
import { CPP_ENTRIES } from "../src/data/cpp/catalog";
import cppCurriculum from "../src/curriculum/indexes/cpp.json";
import pythonCurriculum from "../src/curriculum/indexes/python.json";

test("all C++ reference routes and intentional Python connection resolve", async ({
  request,
}) => {
  for (const entry of CPP_ENTRIES) {
    const response = await request.get(
      publicPath(`/cpp/${entry.category}/${entry.slug}`),
    );
    expect(response.status(), entry.id).toBe(200);
  }
  expect(
    (await request.get(publicPath("/cpp/vector/missing-api"))).status(),
  ).toBe(404);
  expect((await request.get(publicPath("/methods/list/append"))).status()).toBe(
    200,
  );
});

test("programming language is independent, persistent, and search is scoped", async ({
  page,
}) => {
  await page.goto(publicPath("/"));
  await page.getByRole("button", { name: /^Technology:/ }).click();
  await page
    .getByRole("menuitemradio", { name: "C++ C++20", exact: true })
    .click();
  await expect(page).toHaveURL(/\/cpp$/);
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await expect(page.locator("h1")).toContainText("Küçük API");
  await page.goto(publicPath("/"));
  await expect(page.locator(".home-resume-banner-cta")).toBeVisible();
  await page.locator(".home-resume-banner-cta").click();
  await expect(page).toHaveURL(/\/cpp$/);
  await expect(page.locator("h1")).toContainText("Küçük API");
  await expect(page.getByRole("button", { name: /^Teknoloji:/ })).toHaveText(
    "C++",
  );
  await page.keyboard.press("Control+k");
  await page
    .getByRole("combobox", { name: "C++ konusu ara" })
    .fill("vektörü sırala");
  await expect(page.locator("[cmdk-item]")).toContainText("std::sort");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/cpp\/algorithms\/sort$/);
  await page.getByRole("button", { name: /^Teknoloji:/ }).click();
  await page
    .getByRole("menuitemradio", { name: "Python Python 3.12", exact: true })
    .click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator(".method-card")).toHaveCount(
    pythonCurriculum.topics.length,
  );
});

test("C++ progress, saved entries, history and reset preserve Python data", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          learned: ["list-append"],
          saved: ["list-append"],
          recent: [],
        }),
      );
  });
  await page.goto(publicPath("/cpp/vector/push_back"));
  await page
    .getByRole("button", { name: "Mark as learned", exact: true })
    .click();
  await page.getByRole("button", { name: "Save API", exact: true }).click();
  await page.goto(publicPath("/cpp"));
  await expect(page.locator(".home-resume progress")).toHaveAttribute(
    "value",
    "1",
  );
  await expect(page.locator(".home-resume progress")).toHaveAttribute(
    "max",
    String(cppCurriculum.topics.length),
  );
  await expect(page.locator(".resume-saved")).toHaveAttribute(
    "href",
    publicPath("/cpp/explore?saved=1"),
  );
  await expect(page.locator(".resume-saved > span")).toHaveText("1");
  await expect(page.locator(".saved-section")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Recently viewed", exact: true }),
  ).toBeVisible();
  await page.goto(publicPath("/cpp/learn"));
  await page.getByRole("button", { name: "Reset progress", exact: true }).click();
  await page.getByRole("button", { name: "Clear progress", exact: true }).click();
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(data.learned).toEqual(["list-append"]);
  expect(data.saved).toContain("cpp:vector:push_back");
  expect(data.saved).toContain("list-append");
});

test("source editor is honest, downloadable, resettable and challenges reveal solutions", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto(publicPath("/cpp/playground"));
  const editor = page.getByRole("textbox", { name: "C++ code" });
  await expect(
    page.getByText("Ready", {
      exact: false,
    }),
  ).toBeVisible();
  await editor.fill("// my local C++ program");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page
    .locator(".cpp-editor-bar")
    .getByRole("button", { name: "Copy", exact: true })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "// my local C++ program",
  );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download .cpp" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("main.cpp");
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString()).toBe("// my local C++ program");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(editor).toHaveValue(/values.push_back/);
  await page.getByRole("button", { name: "algorithms", exact: true }).click();
  await expect(editor).toHaveValue(/sort\(/);
  await page.goto(publicPath("/cpp/vector/push_back"));
  await page.getByText("Reveal a solution", { exact: true }).click();
  await expect(page.locator("details.cpp-details[open]")).toContainText(
    "scores.push_back(87)",
  );
  expect(requests.some((url) => url.includes("pyodide"))).toBe(false);
});

test("catalog filters, comparisons and mobile layouts across themes", async ({
  page,
}) => {
  for (const locale of ["en", "tr"]) {
    await page.goto(publicPath("/cpp"));
    if (locale === "tr") {
      await page.getByRole("button", { name: "Language", exact: true }).click();
      await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
    }
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of [
        "/cpp",
        "/cpp/explore",
        "/cpp/compare",
        "/cpp/learn",
        "/cpp/playground",
        "/cpp/unordered_map/operator-subscript",
      ]) {
        await page.goto(publicPath(route));
        await expect(
          page.getByRole("button", {
            name: locale === "en" ? /^Technology:/ : /^Teknoloji:/,
          }),
        ).toBeVisible();
        for (const dark of [false, true]) {
          await page.evaluate(
            (d) => document.documentElement.classList.toggle("dark", d),
            dark,
          );
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            `${locale} ${width} ${route} dark=${dark}`,
          ).toBe(true);
        }
      }
    }
  }
  await page.getByRole("button", { name: "Dil", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "EN English" }).click();
  await page.goto(publicPath("/cpp/explore?category=vector"));
  await expect(page.locator(".cpp-card")).toHaveCount(18);
  await page.getByRole("button", { name: "All topics", exact: true }).click();
  await expect(page.locator(".cpp-card")).toHaveCount(cppCurriculum.topics.length);
  await page
    .getByRole("textbox", { name: "Search C++ topics" })
    .fill("nothingzzzz");
  await expect(
    page.getByRole("heading", { name: "No matching APIs" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".cpp-card")).toHaveCount(cppCurriculum.topics.length);
  await page.goto(publicPath("/cpp/compare"));
  await expect(page.locator(".comparison-section")).toHaveCount(7);
});

test("mixed preferences stay isolated and both locale switches preserve editor drafts", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("formethods:v2"))
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({
          locale: "en",
          programmingLanguage: "cpp",
          learned: ["list-append", "cpp:vector:push_back"],
          saved: ["list-append", "cpp:vector:push_back"],
          recent: ["list-append", "cpp:vector:push_back"],
        }),
      );
  });
  await page.goto(publicPath("/explore"));
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(page.locator(".method-card")).toHaveCount(1);
  await expect(page.locator(".method-card").first()).toHaveAttribute(
    "href",
    publicPath("/methods/list/append"),
  );
  await page.goto(publicPath("/"));
  await expect(page.locator(".recent-section .method-card")).toHaveCount(1);
  await page.goto(publicPath("/cpp"));
  await expect(
    page.locator(".technology-home .recent-section .method-card"),
  ).toHaveCount(1);
  await expect(
    page.locator(".technology-home .recent-section .method-card"),
  ).toHaveAttribute("href", publicPath("/cpp/vector/push_back"));
  await expect(
    page.locator(".technology-home .resume-saved > span"),
  ).toHaveText("1");
  await expect(page.locator(".technology-home .saved-section")).toHaveCount(0);
  await page.goto(publicPath("/cpp/explore"));
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(page.locator(".cpp-card")).toHaveCount(1);
  await expect(page.locator(".cpp-card a")).toHaveAttribute(
    "href",
    publicPath("/cpp/vector/push_back"),
  );
  await page.goto(publicPath("/learn"));
  await page.getByRole("button", { name: "Reset progress", exact: true }).click();
  await page.getByRole("button", { name: "Clear progress", exact: true }).click();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("formethods:v2")!).learned,
    ),
  ).toEqual(["cpp:vector:push_back"]);
  for (const language of ["python", "cpp"]) {
    await page.goto(
      publicPath(language === "python" ? "/playground" : "/cpp/playground"),
    );
    const editor = page.getByRole("textbox", {
      name: language === "python" ? "Python source code" : "C++ code",
    });
    const draft = language === "python" ? 'print("draft")' : "// yerel taslak";
    await editor.fill(draft);
    await page.getByRole("button", { name: "Language", exact: true }).click();
    await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(
      page.locator(
        language === "cpp"
          ? ".cpp-editor > .editor-source > textarea"
          : ".editor-source > textarea",
      ),
    ).toHaveValue(draft);
    if (language === "cpp") {
      await expect(
        page.getByText("Derlemeye hazır", {
          exact: false,
        }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", {
          name: /^(Run code|Kodu çalıştır|Stop|Durdur)$/,
        }),
      ).toHaveCount(1);
      await expect(
        page.getByText(
          "Orijinal örneğin beklenen çıktısı (çalıştırma sonucu değil)",
        ),
      ).toBeVisible();
    }
    await page.getByRole("button", { name: "Dil", exact: true }).click();
    await page.getByRole("menuitemradio", { name: "EN English" }).click();
    await expect(
      page.locator(
        language === "cpp"
          ? ".cpp-editor > .editor-source > textarea"
          : ".editor-source > textarea",
      ),
    ).toHaveValue(draft);
  }
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("formethods:v2")!),
  );
  expect(data.saved).toEqual(["list-append", "cpp:vector:push_back"]);
  expect(data.recent).toEqual(["list-append", "cpp:vector:push_back"]);
});
