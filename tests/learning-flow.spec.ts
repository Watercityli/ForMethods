import { test, expect, publicPath } from "./fixtures";
import curriculum from "../src/curriculum/indexes/python.json";
const appendIndex = curriculum.topics.findIndex(
  (topic) => topic.id === "list-append",
);
const completedThroughAppend = new Set(
  curriculum.topics.slice(0, appendIndex + 1).map((topic) => topic.id),
);
const listCategory = curriculum.categories.find((category) => category.id === "list")!;
const completedListTopics = listCategory.topicIds.filter((id) => completedThroughAppend.has(id)).length;

test("completed lessons and saved methods connect back to the homepage", async ({
  page,
}) => {
  await page.addInitScript(
    (ids) => {
      if (!localStorage.getItem("formethods:v2"))
        localStorage.setItem(
          "formethods:v2",
          JSON.stringify({
            locale: "en",
            programmingLanguage: "python",
            learned: ids,
            saved: [],
            recent: [],
          }),
        );
    },
    curriculum.topics.slice(0, appendIndex).map((topic) => topic.id),
  );
  await page.goto(publicPath("/methods/list/append"));
  await expect(page.locator(".method-path-context")).toContainText(
    `${appendIndex} of ${curriculum.topics.length} completed · ${Math.round(appendIndex / curriculum.topics.length * 100)}%`,
  );
  await page
    .getByRole("button", { name: "Mark as learned", exact: true })
    .click();
  await page.getByRole("button", { name: "Save method", exact: true }).click();
  await page
    .locator(".lesson-navigation")
    .getByRole("link", { name: /Up next/ })
    .click();
  await expect(page).toHaveURL(/\/methods\/list\/extend$/);
  await page
    .locator(".lesson-navigation")
    .getByRole("link", { name: /Previous/ })
    .click();
  await expect(page).toHaveURL(/\/methods\/list\/append$/);
  await page.goto(publicPath("/"));
  await page.locator('.home-category-toggle[aria-expanded="false"]').click();
  await expect(page.locator(".home-resume progress")).toHaveAttribute(
    "value",
    String(appendIndex + 1),
  );
  await expect(page.locator(".resume-next")).toHaveAttribute(
    "href",
    publicPath("/methods/list/extend"),
  );
  await expect(
    page.locator(
      `.type-card[href="${publicPath("/explore?type=list")}"] .type-progress`,
    ),
  ).toContainText(
    `${completedListTopics} / ${listCategory.topicIds.length} complete`,
  );
  const listProgress = page.locator(
    `.type-card[href="${publicPath("/explore?type=list")}"] .type-progress progress`,
  );
  await expect(listProgress).toHaveAttribute("value", String(completedListTopics));
  await expect(listProgress).toHaveAttribute("max", String(listCategory.topicIds.length));
  await page.screenshot({
    path: "test-results/home-learning-desktop.png",
    fullPage: true,
    animations: "disabled",
  });
  await page.setViewportSize({ width: 360, height: 900 });
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  await page.screenshot({
    path: "test-results/home-learning-mobile.png",
    fullPage: true,
    animations: "disabled",
  });
  await page.locator(".resume-saved").click();
  await expect(page).toHaveURL(/\/explore\?saved=1$/);
  await expect(page.locator(".method-card")).toHaveCount(1);
});

test("finished full curricula and learned legacy reference methods show honest progress", async ({
  page,
}) => {
  await page.addInitScript(
    (ids) => {
      localStorage.setItem(
        "formethods:v2",
        JSON.stringify({ locale: "en", learned: ids, saved: [], recent: [] }),
      );
    },
    curriculum.topics.map((topic) => topic.id),
  );
  await page.goto(publicPath("/"));
  await expect(page.locator(".home-resume progress")).toHaveAttribute(
    "value",
    String(curriculum.topics.length),
  );
  await expect(page.locator(".resume-finished")).toContainText(
    "completed this path",
  );
  await expect(page.locator(".hero .button.primary")).toHaveText(
    "Explore the catalog",
  );
  await page.evaluate(() => {
    localStorage.setItem(
      "formethods:v2",
      JSON.stringify({
        locale: "en",
        learned: ["str-casefold"],
        saved: [],
        recent: [],
      }),
    );
    window.dispatchEvent(new StorageEvent("storage", { key: "formethods:v2" }));
  });
  await expect(page.locator(".home-resume progress")).toHaveAttribute(
    "value",
    "1",
  );
  await expect(page.locator(".home-resume progress")).toHaveAttribute(
    "max",
    String(curriculum.topics.length),
  );
  await expect(page.locator(".resume-next")).toHaveAttribute(
    "href",
    publicPath(curriculum.topics[0].href),
  );
  await expect(page.locator(".hero .button.primary")).toHaveText(
    "Continue learning",
  );
});

test("large published chapters retain a visible curriculum completion bar in both locales and themes", async ({
  page,
}) => {
  test.setTimeout(120000);
  const chapter = curriculum.chapters.reduce((largest, item) =>
    item.topicIds.length > largest.topicIds.length ? item : largest,
  );
  const topic = curriculum.topics.find(
    (item) => item.id === chapter.topicIds[0],
  )!;
  expect(chapter.topicIds.length).toBeGreaterThan(30);
  await page.goto(publicPath(topic.href));
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const locale of ["en", "tr"] as const) {
      if ((await page.locator("html").getAttribute("lang")) !== locale) {
        await page.locator(".language-trigger").click();
        await page
          .getByRole("menuitemradio", {
            name: locale === "en" ? "EN English" : "TR Türkçe",
          })
          .click();
      }
      for (const theme of ["dark", "light"]) {
        if (
          (await page.locator(".theme-toggle").getAttribute("data-theme")) !==
          theme
        )
          await page.locator(".theme-toggle").click();
        const track = page.locator(".curriculum-completion-track");
        await expect(track).toHaveAttribute("max", String(curriculum.topics.length));
        await expect(track).toHaveAttribute("value", "0");
        const bar = await track.boundingBox();
        expect(bar!.width, `${width}/${locale}/${theme}: visible completion bar`).toBeGreaterThan(0);
        expect(bar!.height).toBeGreaterThan(0);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    }
  }
});
