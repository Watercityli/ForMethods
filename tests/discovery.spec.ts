import { test, expect, publicPath } from "./fixtures";
import pythonCurriculum from "../src/curriculum/indexes/python.json";
const listTopicIds = pythonCurriculum.categories.find(category => category.id === "list")!.topicIds;

test("catalog filters survive reload, method visits and browser history", async ({
  page,
}) => {
  await page.goto(publicPath("/explore"));
  await page.getByRole("button", { name: "list", exact: true }).click();
  await page.getByRole("button", { name: "Add items", exact: true }).click();
  await expect(page).toHaveURL(/type=list&family=add/);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Add items", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".method-card")).toHaveCount(3);
  await page.locator(".method-card").first().click();
  await expect(page).toHaveURL(/\/methods\/list\//);
  await page.goBack();
  await expect(page.locator(".method-card")).toHaveCount(3);
  await page
    .getByRole("button", { name: "Remove filter: Add items", exact: true })
    .click();
  await expect(page.locator(".method-card")).toHaveCount(listTopicIds.length);
  expect((await page.locator(".method-card").evaluateAll(cards => cards.map(card => card.getAttribute("href")))).sort()).toEqual(
    pythonCurriculum.topics.filter(topic => listTopicIds.includes(topic.id)).map(topic => publicPath(topic.href)).sort(),
  );
  await page.goBack();
  await expect(page.locator(".method-card")).toHaveCount(3);
  await page
    .getByRole("textbox", { name: "Find a Python topic" })
    .fill("append");
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Find a Python topic" }),
  ).toHaveValue("append");
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Find a Python topic" }),
  ).toBeFocused();
  await expect(page.locator(".method-card")).toHaveCount(3);
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.locator(".method-card")).toHaveCount(
    pythonCurriculum.topics.length,
  );
});

test("suggested tasks, invalid filters and long mobile queries remain usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(publicPath("/explore?type=unknown&family=constructor"));
  await expect(page.locator(".method-card")).toHaveCount(
    pythonCurriculum.topics.length,
  );
  await page.getByRole("button", { name: "Language", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "TR Türkçe" }).click();
  await page
    .getByRole("button", { name: "metni parçalara ayır", exact: true })
    .click();
  await expect(page.locator(".method-card").first()).toContainText(
    "str.split()",
  );
  await page.locator(".home-search input").fill("uzunarama".repeat(30));
  await expect(page.locator(".empty-state")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  await page
    .getByRole("button", { name: "Aramayı temizle", exact: true })
    .click();
  await expect(page.locator(".method-card")).toHaveCount(
    pythonCurriculum.topics.length,
  );
});
