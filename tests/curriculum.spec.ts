import { test, expect, publicPath } from "./fixtures";
import { loadCurriculum } from "../src/curriculum/registry";
import { searchCurriculum, getLearningContext } from "../src/curriculum/selectors";
import { getTopicDetail } from "../src/curriculum/detail-loaders";
import { validateCurriculum } from "../src/curriculum/validation";
import { technologies, technologyRoute, type Technology } from "../src/lib/technologies";
import { messages } from "../src/lib/i18n";
import type { Page } from "@playwright/test";

const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on("pageerror", error => errors.push(error.message));
});
test.afterEach(async ({ page }) => {
  expect(browserErrors.get(page), "Curriculum navigation must not introduce browser or hydration errors").toEqual([]);
});

const technologyIds = Object.keys(technologies) as Technology[];
const legacyState = {
  locale: "en",
  programmingLanguage: "python",
  learned: ["list-append", "cpp:vector:push_back", "javascript:array:map", "csharp:list:Add", "html:forms:button", "css:grid:grid"],
  saved: ["list-append", "cpp:vector:push_back", "javascript:array:map", "csharp:list:Add", "html:forms:button", "css:grid:grid"],
  recent: ["list-append", "cpp:vector:push_back", "javascript:array:map", "csharp:list:Add", "html:forms:button", "css:grid:grid"],
};

test("canonical registration validates complete, unique coverage and rejects dependency/localization regressions", async () => {
  for (const technology of technologyIds) {
    const curriculum = await loadCurriculum(technology);
    expect(validateCurriculum(curriculum)).toEqual([]);
    expect(curriculum.chapters.flatMap((chapter) => chapter.topicIds)).toEqual(curriculum.topics.map((topic) => topic.id));
    expect(curriculum.categories.flatMap((category) => category.topicIds).sort()).toEqual(curriculum.topics.map((topic) => topic.id).sort());
    for (const [index, topic] of curriculum.topics.entries()) {
      const context = getLearningContext(curriculum, topic.id)!;
      expect(context.position).toBe(index + 1);
      expect(context.total).toBe(curriculum.topics.length);
      expect(context.previous?.id).toBe(curriculum.topics[index - 1]?.id);
      expect(context.next?.id).toBe(curriculum.topics[index + 1]?.id);
      expect(topic.runtime).toBe(technologies[technology].runtime);
      expect(topic.title.en.trim()).not.toBe("");
      expect(topic.title.tr.trim()).not.toBe("");
      expect(topic.summary.en.trim()).not.toBe("");
      expect(topic.summary.tr.trim()).not.toBe("");
    }
  }
  const original = await loadCurriculum("python");
  const damaged = structuredClone(original);
  damaged.topics[0].prerequisites = [damaged.topics[1].id];
  damaged.topics[1].prerequisites = [damaged.topics[0].id];
  damaged.topics[0].title.tr = "";
  damaged.chapters[0].topicIds.push(damaged.topics[0].id);
  damaged.categories[0].topicIds.shift();
  const codes = validateCurriculum(damaged).map((issue) => issue.code);
  expect(codes).toContain("prerequisite-order");
  expect(codes).toContain("dependency-cycle");
  expect(codes).toContain("localization");
  expect(codes).toContain("timeline-coverage");
  expect(codes).toContain("explore-coverage");
});

for (const technology of technologyIds) {
  test(`${technology}: every published topic is present once in Learn and exactly one Explore category`, async ({ page }) => {
    const curriculum = await loadCurriculum(technology);
    await page.addInitScript((state) => {
      if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify(state));
    }, { ...legacyState, programmingLanguage: technology });
    await page.goto(publicPath(technologyRoute(technology, "learn")));
    const rows = page.locator(".learning-step");
    const coreCount = curriculum.topics.filter((topic) => topic.contentSource === "lesson").length;
    await expect(rows).toHaveCount(coreCount);
    await page.locator('.curriculum-track-pill[data-track="all"]').click();
    await expect(rows).toHaveCount(curriculum.topics.length);
    expect(await rows.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-topic-id")))).toEqual(curriculum.topics.map((topic) => topic.id));
    const completed = curriculum.topics.filter((topic) => legacyState.learned.includes(topic.id)).length;
    await expect(page.locator(".progress-panel progress")).toHaveAttribute("max", String(curriculum.topics.length));
    await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", String(completed));
    const next = curriculum.topics.find((topic) => !legacyState.learned.includes(topic.id))!;
    await expect(page.locator(".progress-panel .button.primary")).toHaveAttribute("href", publicPath(next.href));
    await page.goto(publicPath(technologyRoute(technology, "explore")));
    const cards = page.locator(".method-grid .method-card");
    await expect(cards).toHaveCount(curriculum.topics.length);
    expect((await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")))).sort()).toEqual(curriculum.topics.map((topic) => publicPath(topic.href)).sort());
    for (const category of curriculum.categories) {
      const name =
        (technology === "cpp" && (category.title.en === `std::${category.id}` || category.id === "algorithms")) ||
        (technology === "python" && ["list", "dict", "str", "set", "tuple"].includes(category.id))
          ? category.id
          : category.title.en;
      await page.locator(".filter-row").getByRole("button", { name, exact: true }).click();
      await expect(cards).toHaveCount(category.topicIds.length);
      expect((await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")))).sort()).toEqual(curriculum.topics.filter((topic) => topic.category === category.id).map((topic) => publicPath(topic.href)).sort());
    }
    await page.reload();
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
    expect(state.learned).toEqual(legacyState.learned);
    expect(state.saved).toEqual(legacyState.saved);
    expect(state.recent).toEqual(legacyState.recent);
  });
}

for (const technology of ["python", "javascript"] as const) {
  test(`${technology}: real beginner lessons share search, detail, favorites, history, completion and persisted Resume`, async ({ page }) => {
    const curriculum = await loadCurriculum(technology);
    const lessons = curriculum.topics.filter((topic) => topic.contentSource === "lesson");
    if (technology === "javascript") { test.setTimeout(600_000); expect(lessons).toHaveLength(93); }
    else {
      test.setTimeout(600_000);
      expect(lessons.length).toBeGreaterThan(3);
    }
    await page.addInitScript((state) => {
      if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify(state));
    }, { ...legacyState, programmingLanguage: technology });
    for (const topic of lessons) {
      for (const locale of ["en", "tr"] as const) {
        const term = topic.keywords.find((word) => locale === "tr" ? /[ğışçöü]|değişken|atama|çıktı/.test(word) : /^[a-z-]+$/.test(word)) ?? topic.title[locale];
        expect(searchCurriculum(curriculum, term, locale).some((hit) => hit.topic.id === topic.id)).toBe(true);
      }
      await page.goto(`${publicPath(technologyRoute(technology, "explore"))}?q=${encodeURIComponent(topic.title.en)}`);
      const card = page.locator(`.method-card[href=${JSON.stringify(publicPath(topic.href))}]`);
      await expect(card).toHaveCount(1);
      await card.click();
      const lesson = page.locator(".curriculum-lesson");
      await expect(lesson.locator("h1")).toHaveText(topic.title.en);
      await expect(lesson.locator(".practice-layout .example-panel .lesson-panel-heading > .eyebrow")).toHaveText(/^01 \/ EXAMPLES$/i);
      await expect(lesson.locator(".practice-layout .editor-panel > .eyebrow")).toHaveText(topic.executable ? /^02 \/ TRY IT YOURSELF$/i : /^02 \/ READ THE EXAMPLE$/i);
      if (!topic.executable) {
        expect(topic.executable).toBe(false);
        await expect(lesson.locator(".editor-panel textarea")).toHaveCount(0);
        await expect(lesson.getByRole("button", { name: "Run code", exact: true })).toHaveCount(0);
        await expect(lesson.getByRole("link", { name: /^Open this example in Playground/ })).toHaveCount(0);
        await expect(lesson.locator(".editor-panel [role=status]")).toContainText("Read-only example");
      }
      await lesson.getByRole("button", { name: "Save lesson", exact: true }).click();
      await lesson.locator(".completion-panel button").click();
      await page.reload();
      await expect(lesson.locator(".save-button")).toHaveAttribute("aria-pressed", "true");
      await expect(lesson.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "true");
      const detail = await getTopicDetail(topic.id);
      expect(detail!.examples.length).toBeGreaterThan(0);
      const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
      expect(persisted.learned).toEqual(expect.arrayContaining([...legacyState.learned, topic.id]));
      expect(persisted.saved).toEqual(expect.arrayContaining([...legacyState.saved, topic.id]));
      expect(persisted.recent[0]).toBe(topic.id);
      await page.goto(publicPath(technologyRoute(technology, "learn")));
      await page.locator('.curriculum-track-pill[data-track="all"]').click();
      const unfinished = curriculum.topics.find((entry) => !persisted.learned.includes(entry.id))!;
      await expect(page.locator(".progress-panel .button.primary")).toHaveAttribute("href", publicPath(unfinished.href));
      const count = curriculum.topics.filter((entry) => persisted.learned.includes(entry.id)).length;
      await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", String(count));
      await page.goto(publicPath(technologyRoute(technology)));
      await expect(page.locator(".resume-next")).toHaveAttribute("href", publicPath(unfinished.href));
      await expect(page.locator(`.recent-section a[href=${JSON.stringify(publicPath(topic.href))}]`)).toHaveCount(1);
    }
  });

  test(`${technology}: every eligible authored example injects and executes in the unchanged runtime`, async ({ page }) => {
    test.setTimeout(600_000);
    const curriculum = await loadCurriculum(technology);
    const lessons = curriculum.topics.filter((topic) => topic.contentSource === "lesson");
    for (const topic of lessons) {
      const detail = await getTopicDetail(topic.id);
      expect(detail!.examples.length).toBeGreaterThanOrEqual(2);
      await page.goto(publicPath(topic.href));
      const lesson = page.locator(".curriculum-lesson");
      const editor = lesson.locator(".editor-panel .editor-source textarea");
      for (const example of detail!.examples) {
        await lesson.locator(".example-tabs").getByRole("button", { name: example.title.en, exact: true }).click();
        if (!example.executable) {
          expect(["host-dependent", "runtime-unsupported", "conceptual"]).toContain(example.executionScope);
          expect(example.expectedOutput).toBeUndefined();
          expect(example.expectedBehavior?.en).toBeTruthy();
          expect(example.expectedBehavior?.tr).toBeTruthy();
          await expect(editor).toHaveCount(0);
          await expect(lesson.locator(".editor-panel .example-code")).toHaveText(example.code);
          await expect(lesson.locator(".example-panel")).toContainText(example.expectedBehavior!.en);
          await expect(lesson.getByRole("button", { name: "Run code", exact: true })).toHaveCount(0);
          await expect(lesson.getByRole("link", { name: /^Open this example in Playground/ })).toHaveCount(0);
          continue;
        }
        await expect(editor).toHaveValue(example.code);
        await lesson.locator(".editor-panel").getByRole("button", { name: "Run code", exact: true }).click();
        await expect(lesson.locator(".editor-panel .sandbox")).toHaveAttribute("data-status", "success");
        await expect(lesson.locator(".output-content pre").first()).toHaveText(example.expectedOutput!.value);
        await lesson.locator(".example-panel").getByRole("link", { name: /^Open this example in Playground/ }).click();
        const playgroundEditor = page.locator(".sandbox .editor-source textarea");
        await expect(playgroundEditor).toHaveValue(example.code);
        await expect(page).toHaveURL(new RegExp(`example=${encodeURIComponent(topic.id)}.*sample=${encodeURIComponent(example.id)}`));
        await page.goto(publicPath(topic.href));
      }
    }
  });
}

for (const technology of technologyIds) {
  test(`${technology}: curriculum remains usable in EN/TR, dark/light and four responsive widths`, async ({ page }, testInfo) => {
    const curriculum = await loadCurriculum(technology);
    const first = curriculum.topics[0];
    for (const width of [390, 768, 1024, 1440]) {
      for (const locale of ["en", "tr"] as const) {
        for (const theme of ["dark", "light"]) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(publicPath(technologyRoute(technology, "learn")));
          await page.evaluate(({ locale, theme, technology }) => {
            localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: technology, learned: [], saved: [], recent: [] }));
            localStorage.setItem("theme", theme);
          }, { locale, theme, technology });
          await page.reload();
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme", theme);
          await expect(page.locator(".learning-step[data-current=true]")).toHaveAttribute("data-topic-id", first.id);
          const chapters = page.locator(".learning-section");
          await chapters.first().locator("summary").focus();
          await expect(chapters.first().locator("summary")).toBeFocused();
          await page.keyboard.press("Enter");
          await expect(chapters.first()).not.toHaveAttribute("open", "");
          await page.keyboard.press("Enter");
          await expect(chapters.first()).toHaveAttribute("open", "");
          const mark = chapters.first().locator(".completion").first();
          await mark.focus();
          await page.keyboard.press("Space");
          await expect(mark).toHaveAttribute("aria-pressed", "true");
          await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "1");
          const changed = await mark.evaluate((node) => getComputedStyle(node).outlineWidth);
          expect(changed).not.toBe("0px");
          await page.goto(publicPath(technologyRoute(technology, "explore")));
          const input = page.locator(".home-search input");
          await input.focus();
          await expect(input).toBeFocused();
          expect(await input.evaluate((node) => getComputedStyle(node.closest(".home-search")!).boxShadow)).not.toBe("none");
          await input.fill(first.contentSource === "lesson" ? first.title[locale] : first.name);
          await expect(page.locator(`.method-card[href=${JSON.stringify(publicPath(first.href))}]`)).toBeVisible();
          for (const [kind, route] of [["learn", technologyRoute(technology, "learn")], ["explore", technologyRoute(technology, "explore")], ["detail", first.href]]) {
            await page.goto(publicPath(route));
            const geometry = await page.evaluate(() => ({ viewport: innerWidth, width: document.documentElement.scrollWidth }));
            expect(geometry.width, `${technology}/${width}/${locale}/${theme}/${route}`).toBeLessThanOrEqual(geometry.viewport);
            if ((width === 390 || width === 1440) && locale === "tr") {
              await testInfo.attach(`${technology}-${width}-${locale}-${theme}-${kind}`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
            }
          }
          expect(messages[locale].markLearned).not.toBe("");
        }
      }
    }
  });
}
