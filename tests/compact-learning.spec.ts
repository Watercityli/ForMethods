import { test, expect, publicPath } from "./fixtures";
import { curriculumProgress } from "../src/curriculum/progress";
import { loadCurriculum } from "../src/curriculum/registry";
import { PYTHON_LESSONS } from "../src/curriculum/lessons/python";
import type { Technology } from "../src/lib/technologies";

const technologies: Technology[] = ["python", "cpp", "javascript", "csharp", "html", "css"];
const short = PYTHON_LESSONS.find(lesson => lesson.slug === "programming")!;

test("completion counts unique published identities, including legacy topics, for each canonical technology", async () => {
  for (const technology of technologies) {
    const curriculum = await loadCurriculum(technology);
    const ids = curriculum.topics.map(topic => topic.id);
    const legacy = curriculum.topics.find(topic => topic.contentSource === "legacy")!.id;
    const other = ids.find(id => id !== legacy)!;
    const mixed = [legacy, legacy, other, "removed-topic", `${technology}:roadmap:not-published`];
    const foreign = await loadCurriculum(technology === "python" ? "cpp" : "python");
    mixed.push(foreign.topics[0].id);
    expect(curriculumProgress([...ids, ids[0]], mixed)).toMatchObject({ completed: 2, total: ids.length, percent: Math.round(200 / ids.length) });
    expect(curriculumProgress(ids, []).percent).toBe(0);
    expect(curriculumProgress(ids, [...ids, ...mixed])).toMatchObject({ completed: ids.length, percent: 100 });
  }
  expect(curriculumProgress([], ["obsolete"])).toMatchObject({completed: 0, total: 0, percent: 0});
});

test("server rendering waits honestly for persisted completion without a false zero", async ({ request }) => {
  const response = await request.get(publicPath("/lessons/programming"));
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("Loading progress…");
  const progress = html.match(/<progress class="curriculum-completion-track"[^>]*>/)?.[0];
  expect(progress).toBeTruthy();
  expect(progress).not.toMatch(/\bvalue=/);
  expect(progress).toContain(`max="${(await loadCurriculum("python")).topics.length}"`);
});

test("27 completed topics keep their true percentage in a later lesson, update immediately and match Learn", async ({ page }) => {
  const curriculum = await loadCurriculum("python");
  const labelText = `27 of ${curriculum.topics.length} completed · ${Math.round(2700 / curriculum.topics.length)}%`;
  const learned = curriculum.topics.slice(0, 27).map(topic => topic.id);
  await page.addInitScript(learned => {
    if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify({ locale: "en", learned, saved: ["python:advanced:typing"], recent: ["python:advanced:typing"] }));
  }, learned);
  await page.goto(publicPath("/lessons/programming"));
  const label = page.locator(".curriculum-completion-label"), track = page.locator(".curriculum-completion-track");
  await expect(label).toHaveText(labelText);
  await page.goto(publicPath("/lessons/typing-and-generics"));
  await expect(label).toHaveText(labelText);
  await expect(track).toHaveAttribute("value", "27");
  await page.locator(".completion-panel button").click();
  await expect(track).toHaveAttribute("value", "28");
  await page.reload();
  await expect(track).toHaveAttribute("value", "28");
  await page.locator(".completion-panel button").click();
  await expect(track).toHaveAttribute("value", "27");
  await page.goto(publicPath("/learn"));
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "27");
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toEqual(learned);
  expect(state.saved).toEqual(["python:advanced:typing"]);
});

test("legacy completion records survive duplicates, foreign and outdated IDs with localized labels", async ({ page }) => {
  const total = (await loadCurriculum("python")).topics.length;
  const records = ["list-append", "list-append", "javascript:array:map", "retired-method", "python:roadmap:planned"];
  await page.addInitScript(records => {
    if (!localStorage.getItem("formethods:v2")) {
      localStorage.setItem("formethods:completed-methods", JSON.stringify(records));
      localStorage.setItem("theme", "light");
    }
  }, records);
  await page.goto(publicPath("/lessons/typing-and-generics"));
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value", "1");
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("formethods:v2")!);
    localStorage.setItem("formethods:v2", JSON.stringify({...state, locale:"tr"}));
  });
  await page.reload();
  await expect(page.locator(".curriculum-completion-label")).toHaveText(`1 / ${total} konu tamamlandı · %${Math.round(100 / total)}`);
  await page.goto(publicPath("/javascript/lessons/let-const"));
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value", "1");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("formethods:v2")!).learned)).toEqual(records);
});

test("all six technologies use isolated completion totals and agree with Learn without loading runtimes", async ({ page }) => {
  const curricula = await Promise.all(technologies.map(loadCurriculum));
  const records = curricula.flatMap(c => [c.topics[0].id, c.topics[0].id, c.topics[1].id]).concat("missing");
  await page.addInitScript(records => {
    if(window !== window.top) return;
    if (!localStorage.getItem("formethods:v2")) localStorage.setItem("formethods:v2", JSON.stringify({learned: records, locale:"en"}));
  }, records);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  const runtimeRequests: string[] = [];
  page.on("request", r => {if (/worker\.js|\/pyodide\/|\/cpp-runtime\/|\/csharp-runtime\//.test(r.url())) runtimeRequests.push(r.url());});
  for (const curriculum of curricula) {
    await page.goto(publicPath(curriculum.topics[0].href));
    const track = page.locator(".curriculum-completion-track");
    await expect(track).toHaveAttribute("value", "2");
    await expect(track).toHaveAttribute("max", String(curriculum.topics.length));
    await page.locator(".completion-panel button").click();
    await expect(track).toHaveAttribute("value", "1");
    await page.locator(".completion-panel button").click();
    await expect(track).toHaveAttribute("value", "2");
    await page.locator(".method-path-context a").click();
    await page.locator('.curriculum-track-pill[data-track="all"]').click();
    await expect(page.locator(".progress-panel progress")).toHaveAttribute("value", "2");
    await expect(page.locator(".progress-panel progress")).toHaveAttribute("max", String(curriculum.topics.length));
  }
  // Background runtime prewarming is allowed for active compilers, but must stay same-origin under basePath.
  for (const url of runtimeRequests) {
    expect(new URL(url).pathname.startsWith(publicPath("/"))).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("representative authored workspaces remain compact, readable, resizable and ordered on desktop and mobile", async ({ page }, testInfo) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => {if(m.type() === "error") errors.push(m.text());});
  for (const [route,width,locale,theme] of [
    ["/lessons/programming",1440,"en","dark"],
    ["/lessons/typing-and-generics",1440,"tr","light"],
    ["/javascript/lessons/let-const",1024,"en","light"],
    ["/lessons/programming",390,"tr","light"],
    ["/javascript/lessons/let-const",390,"tr","dark"],
  ] as const) {
    await page.setViewportSize({width,height:900});
    await page.goto(publicPath(route));
    await page.evaluate(({locale,theme}) => {localStorage.setItem("formethods:v2",JSON.stringify({locale,learned:[]}));localStorage.setItem("theme",theme);},{locale,theme});
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang",locale);
    await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme",theme);
    const textarea = page.locator(".editor-panel .editor-source textarea");
    await expect(textarea).toHaveCount(1);
    const geometry = await page.evaluate(() => {
      const box = (selector:string) => {const b=document.querySelector(selector)!.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom}};
      return {workspace:box(".practice-layout"),examples:box(".example-panel"),editor:box(".editor-panel"),code:box(".editor-panel .editor-source textarea"),practice:document.querySelector(".lesson-practice")?box(".lesson-practice"):null,overflow:document.documentElement.scrollWidth>innerWidth};
    });
    expect(geometry.overflow).toBe(false);
    expect(geometry.code.height).toBe(240);
    if(width>900) expect(geometry.examples.width/geometry.editor.width).toBeCloseTo(2/3,1);
    else expect(geometry.practice?.bottom??geometry.examples.bottom).toBeLessThan(geometry.editor.y);
    if(route==="/lessons/programming") {
      await expect(page.locator(".lesson-practice h3")).toHaveText(short.practice!.prompt[locale]);
      await expect(page.locator(".example-panel > p")).toHaveText(short.examples[0].explanation[locale]);
      await page.evaluate(()=>{const y=document.querySelector(".practice-layout")!.getBoundingClientRect().top+scrollY;const header=document.querySelector(".site-header")!.getBoundingClientRect().height;scrollTo(0,y-header-8);});
      if(width===1440) {
        expect(geometry.workspace.height).toBeLessThan(980);
        for(const selector of [".example-panel", ".lesson-practice", ".editor-panel .editor-source textarea", ".editor-panel .program-input > summary", ".sandbox-toolbar .primary", ".output-heading"]) {
          const b=await page.locator(selector).boundingBox();
          expect(b!.y).toBeGreaterThanOrEqual(80);
          expect(b!.y+b!.height).toBeLessThan(980);
        }
      }
      await testInfo.attach(`compact-${width}-${locale}-${theme}`,{body:await page.screenshot(),contentType:"image/png"});
    }
    expect(await textarea.evaluate(e=>getComputedStyle(e).resize)).toBe("vertical");
    await textarea.evaluate(e=>{e.style.height="360px"});
    expect((await textarea.boundingBox())!.height).toBe(360);
    expect((await page.locator(".line-gutter").boundingBox())!.height).toBe(360);
    await expect(page.locator(".lesson-explanation-toggle")).toHaveAttribute("aria-expanded","false");
  }
  expect(errors).toEqual([]);
});

test("fresh and fully completed curricula show zero and 100 percent independent of current position", async ({ page }) => {
  const curriculum=await loadCurriculum("python");
  await page.goto(publicPath("/lessons/typing-and-generics"));
  await expect(page.locator(".curriculum-completion-label")).toHaveText(`0 of ${curriculum.topics.length} completed · 0%`);
  await page.evaluate(ids=>localStorage.setItem("formethods:v2",JSON.stringify({locale:"en",learned:ids})),curriculum.topics.map(t=>t.id));
  await page.reload();
  await expect(page.locator(".curriculum-completion-label")).toHaveText(`${curriculum.topics.length} of ${curriculum.topics.length} completed · 100%`);
  await page.locator(".completion-panel button").click();
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value",String(curriculum.topics.length-1));
});
