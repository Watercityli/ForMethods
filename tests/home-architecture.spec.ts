import { test, expect, publicPath } from "./fixtures";
import pythonCurriculum from "../src/curriculum/indexes/python.json";
import cppCurriculum from "../src/curriculum/indexes/cpp.json";
import javascriptCurriculum from "../src/curriculum/indexes/javascript.json";
import csharpCurriculum from "../src/curriculum/indexes/csharp.json";
import htmlCurriculum from "../src/curriculum/indexes/html.json";
import cssCurriculum from "../src/curriculum/indexes/css.json";
import { technologies } from "../src/lib/technologies";

test("all six homes use identical live React component types, including every lower section, after selector navigation", async ({
  page,
}, testInfo) => {
  test.setTimeout(180000);
  const curricula = [
    pythonCurriculum,
    cppCurriculum,
    javascriptCurriculum,
    csharpCurriculum,
    htmlCurriculum,
    cssCurriculum,
  ];
  const firstIds = curricula.map((curriculum) => curriculum.topics[0].id);
  for (const curriculum of curricula) {
    expect(new Set(curriculum.topics.map((topic) => topic.id)).size).toBe(
      curriculum.topics.length,
    );
    expect(curriculum.chapters.flatMap((chapter) => chapter.topicIds)).toEqual(
      curriculum.topics.map((topic) => topic.id),
    );
  }
  await page.addInitScript(
    (state) => {
      localStorage.setItem("formethods:v2", JSON.stringify(state));
      localStorage.setItem("formethods-theme", "dark");
    },
    {
      locale: "en",
      programmingLanguage: "python",
      learned: firstIds,
      saved: firstIds,
      recent: firstIds,
    },
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  const runtimeRequests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (
      /\/(?:python|cpp|javascript|csharp)-worker\.js|\.wasm(?:\?|$)|\/csharp-runtime\//.test(
        request.url(),
      )
    )
      runtimeRequests.push(request.url());
  });
  await page.goto(publicPath("/"));
  const documentTimeOrigin = await page.evaluate(() => performance.timeOrigin);
  const selectors = {
    composition: ".home-page",
    hero: ".hero",
    preview: ".hero-code",
    search: ".home-search",
    resume: ".home-resume",
    learn: ".home-page > .section:not(.recent-section)",
    categories: ".type-grid",
    category: ".type-card",
    compare: ".compare-banner",
    recent: ".recent-section",
    recentCard: ".recent-section .method-card",
  };
  let canonical: Record<string, number[]> | undefined;
  const proof: { setting: string; tree: Record<string, number[]> }[] = [];
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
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
        for (const identity of Object.values(technologies)) {
          if (
            (await page
              .locator(".home-page")
              .getAttribute("data-technology")) !== identity.id
          ) {
            await page.locator(".programming-trigger").click();
            await page
              .getByRole("menuitemradio", {
                name: `${identity.label} ${identity.standard}`,
                exact: true,
              })
              .click();
          }
          const setting = `${identity.id}/${width}/${locale}/${theme}`;
          expect(
            await page.evaluate(() => performance.timeOrigin),
            `${setting}: selector navigation must preserve the shared type registry`,
          ).toBe(documentTimeOrigin);
          await expect(page.locator(".home-page"), setting).toHaveAttribute(
            "data-technology",
            identity.id,
          );
          await expect(page.locator(".home-resume"), setting).toBeVisible();
          await expect(page.locator(".recent-section"), setting).toHaveCount(1);
          await expect(
            page.locator(
              ".home-page .sandbox, .home-page .runtime-playground, .home-page iframe",
            ),
            setting,
          ).toHaveCount(0);
          // Compare actual function objects inside one SPA session, rather than
          // matching HTML/classes or relying on production-minified names.
          // This browser-only inspection adds no instrumentation to the app.
          const tree = await page.evaluate((fields) => {
            type Fiber = { type: unknown; return: Fiber | null };
            const session = window as unknown as {
              homeTypeProof?: {
                types: WeakMap<object, number>;
                next: number;
                timeOrigin: number;
              };
            };
            session.homeTypeProof ??= {
              types: new WeakMap(),
              next: 1,
              timeOrigin: performance.timeOrigin,
            };
            if (session.homeTypeProof.timeOrigin !== performance.timeOrigin)
              throw new Error("Technology selection reloaded the document");
            const registry = session.homeTypeProof;
            const fiberFor = (selector: string) => {
              const element = document.querySelector(selector);
              if (!element)
                throw new Error(`Missing canonical section: ${selector}`);
              const property = Object.keys(element).find((key) =>
                key.startsWith("__reactFiber$"),
              );
              if (!property)
                throw new Error(`No mounted React owner: ${selector}`);
              return (element as unknown as Record<string, Fiber>)[property];
            };
            let root = fiberFor(fields.composition);
            while (root && typeof root.type !== "function") root = root.return!;
            if (!root) throw new Error("Missing canonical Home owner");
            const canonicalType = root.type;
            return Object.fromEntries(
              Object.entries(fields).map(([section, selector]) => {
                let fiber: Fiber | null = fiberFor(selector);
                const chain: number[] = [];
                let foundRoot = false;
                while (fiber) {
                  if (typeof fiber.type === "function") {
                    const type = fiber.type;
                    if (!registry.types.has(type))
                      registry.types.set(type, registry.next++);
                    chain.push(registry.types.get(type)!);
                    if (type === canonicalType) {
                      foundRoot = true;
                      break;
                    }
                  }
                  fiber = fiber.return;
                }
                if (!foundRoot)
                  throw new Error(
                    `${section} is outside the canonical Home tree`,
                  );
                return [section, chain.reverse()];
              }),
            );
          }, selectors);
          canonical ??= tree;
          expect(
            tree,
            `${setting}: component identities must equal Python's actual mounted tree`,
          ).toEqual(canonical);
          // Separate shared owners, not one large element masquerading as all sections.
          expect(
            new Set([
              tree.hero.at(-1),
              tree.preview.at(-1),
              tree.search.at(-1),
              tree.resume.at(-1),
              tree.learn.at(-1),
              tree.categories.at(-1),
              tree.compare.at(-1),
              tree.recent.at(-1),
            ]).size,
          ).toBe(8);
          for (const chain of Object.values(tree))
            expect(chain[0]).toBe(tree.composition[0]);
          proof.push({ setting, tree });
          const stored = await page.evaluate(() =>
            JSON.parse(localStorage.getItem("formethods:v2")!),
          );
          expect(stored.learned, setting).toEqual(firstIds);
          expect(stored.saved, setting).toEqual(firstIds);
          expect(stored.recent, setting).toEqual(firstIds);
        }
      }
    }
  }
  expect(proof).toHaveLength(96);
  expect(errors).toEqual([]);
  // Background runtime prewarming is allowed for active compilers, but must stay same-origin under basePath.
  for (const url of runtimeRequests) {
    expect(new URL(url).pathname.startsWith(publicPath("/"))).toBe(true);
  }
  await testInfo.attach("shared-component-type-proof", {
    body: JSON.stringify(proof, null, 2),
    contentType: "application/json",
  });
});
