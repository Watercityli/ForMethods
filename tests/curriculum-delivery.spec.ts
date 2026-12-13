import { test, expect, publicPath } from "./fixtures";
import { readFileSync } from "node:fs";
import { loadCurriculum } from "../src/curriculum/registry";
import { projectHome, projectLearn, projectExplore, topicLink } from "../src/curriculum/projections";
import { searchCurriculum, getLearningContext } from "../src/curriculum/selectors";
import { curriculumProgress } from "../src/curriculum/progress";
import { homeConfigurations } from "../src/components/home-adapters";
import { messages } from "../src/lib/i18n";
import type { Locale } from "../src/lib/i18n";
import type { Technology } from "../src/lib/technologies";

const technologies: Technology[] = ["python", "cpp", "javascript", "csharp", "html", "css"];
test("route projections preserve all published identities, order, rendering metadata and real completion without editorial/search leakage", async () => {
  for(const technology of technologies) {
    const canonical=await loadCurriculum(technology),home=projectHome(canonical),learn=projectLearn(canonical),explore=projectExplore(canonical);
    const ids=canonical.topics.map(t=>t.id),records=[ids[0],ids[0],ids.at(-1)!,"missing","other:technology:id"];
    for(const view of [home,learn,explore]) {
      expect(view.topics.map(t=>t.id)).toEqual(ids);
      expect(curriculumProgress(view.topics.map(t=>t.id),records)).toEqual(curriculumProgress(ids,records));
      expect(JSON.stringify(view)).not.toContain('"legacyRoutes"');
      expect(JSON.stringify(view)).not.toContain('"prerequisites"');
      expect(JSON.stringify(view)).not.toContain('"examples"');
      expect(JSON.stringify(view)).not.toContain('"playgroundHref"');
    }
    expect(projectHome(canonical)).toBe(home);expect(projectLearn(canonical)).toBe(learn);expect(projectExplore(canonical)).toBe(explore);
    expect(learn.chapters).toEqual(canonical.chapters);
    expect(home.categories.map(c=>c.id)).toEqual(canonical.categories.map(c=>c.id));
    expect(explore.categories.map(c=>c.id)).toEqual(canonical.categories.map(c=>c.id));
    expect(home.topics.every(t=>!("search" in t))).toBe(true);
    expect(learn.topics.every(t=>!("search" in t))).toBe(true);
    expect(JSON.parse(readFileSync(`src/curriculum/indexes/home/${technology}.json`,"utf8"))).toEqual(JSON.parse(JSON.stringify(home)));
    for(const locale of ["en","tr","de","fr","es"] as Locale[]) {
      const before=homeConfigurations[technology](messages[locale],locale,canonical),after=homeConfigurations[technology](messages[locale],locale,home);
      expect(after.entries).toEqual(before.entries);expect(after.topics).toEqual(before.topics);expect(after.learningIds).toEqual(before.learningIds);
    }
    const context=getLearningContext(canonical,ids[1])!;
    expect(context.topicIds).toEqual(ids);
    expect(context.previous).toEqual(topicLink(canonical.topics[0]));
    expect(context.next).toEqual(topicLink(canonical.topics[2]));
    expect(context.topic).not.toHaveProperty("summary");
    expect(context.chapter).not.toHaveProperty("topicIds");
  }
});

test("projected search has identical rankings, reasons, locale fallbacks and punctuation across the six canonical indexes", async () => {
  for(const technology of technologies) {
    const canonical=await loadCurriculum(technology),projected=projectExplore(canonical);
    const queries=new Set(["", "nothing-matches-xyz", "add item", "değişken", "transform", "sort vector", "append", "<input>", ".card", ":hover", "color:"]);
    for(const topic of canonical.topics) for(const value of [topic.name,...topic.aliases,...topic.keywords,...Object.values(topic.intents??{}).flat()]) {
      queries.add(value);if(value.length>3)queries.add(value.slice(0,3));
    }
    for(const locale of ["en","tr","de","fr","es"] as Locale[])for(const query of queries) {
      const pick=(hits:ReturnType<typeof searchCurriculum>)=>hits.map(hit=>({id:hit.topic.id,score:hit.score,reason:hit.reason}));
      expect(pick(searchCurriculum(projected,query,locale)),`${technology}/${locale}/${query}`).toEqual(pick(searchCurriculum(canonical,query,locale)));
    }
  }
});

test("Python and JavaScript Home, Learn and Explore retain state, navigation and keyboard search after delivery projection", async ({page}) => {
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.addInitScript(()=>{
    if(window!==window.top)return;
    if(!localStorage.getItem("formethods:v2"))localStorage.setItem("formethods:v2",JSON.stringify({locale:"en",learned:["list-append","javascript:array:map","retired"],saved:["list-append","javascript:array:map"],recent:["list-append","javascript:array:map"]}));
  });
  for(const [technology,prefix,query,first] of [["python","","append","/methods/list/append"],["javascript","/javascript","map","/javascript/array/map"]] as const) {
    const data=await loadCurriculum(technology);
    await page.goto(publicPath(prefix||"/"));
    await expect(page.locator(".home-resume progress")).toHaveAttribute("value","1");
    await expect(page.locator(".home-resume progress")).toHaveAttribute("max",String(data.topics.length));
    await expect(page.locator(".recent-section .method-card")).toHaveCount(1);
    await page.locator('.home-category-toggle[aria-expanded="false"]').click();
    await expect(page.locator(".home-category-grid .type-card")).toHaveCount(data.categories.length);
    await page.locator(".section-heading a").first().click();
    await page.locator('button[data-track="all"]').click();
    await expect(page.locator(".learning-step")).toHaveCount(data.topics.length);
    await expect(page.locator(".progress-panel progress")).toHaveAttribute("value","1");
    await page.goto(publicPath(`${prefix}/explore`));
    const input=page.locator(".home-search input");await input.fill(query);
    await expect(page.locator(".method-card").first()).toHaveAttribute("href",publicPath(first));
    if(technology==="python") {await input.press("ArrowDown");await expect(page.locator(".method-card").first()).toBeFocused();await page.keyboard.press("Escape");await expect(input).toBeFocused();}
    await page.locator(".method-card").first().click();
    await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value","1");
    await page.locator(".completion-panel button").click();
    await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value","0");
    await page.locator(".completion-panel button").click();
  }
  await page.goto(publicPath("/lessons/programming"));
  await expect(page.locator(".lesson-explanation-toggle")).toHaveAttribute("aria-expanded","false");
  await expect(page.locator(".editor-panel .editor-source textarea")).toHaveCount(1);
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem("formethods:v2")!));
  expect(state.learned).toContain("retired");expect(state.saved).toEqual(["list-append","javascript:array:map"]);
  expect(errors).toEqual([]);
});

test("localized mobile and preference-selected root Home use the generated minimal view with the existing layout", async ({page}) => {
  await page.setViewportSize({width:390,height:900});
  await page.addInitScript(()=>{
    if(window!==window.top)return;
    if(!localStorage.getItem("formethods:v2"))localStorage.setItem("formethods:v2",JSON.stringify({locale:"tr",programmingLanguage:"javascript",learned:["javascript:array:map","list-append"],recent:["javascript:array:map"]}));
    localStorage.setItem("theme","light");
  });
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(publicPath("/"));
  await expect(page.locator(".technology-home")).toHaveAttribute("data-technology","python");
  await expect(page.locator("html")).toHaveAttribute("lang","tr");
  await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme","light");
  await expect(page.locator(".home-resume-banner-cta")).toBeVisible();
  await page.locator(".home-resume-banner-cta").click();
  await expect(page).toHaveURL(/\/javascript$/);
  await expect(page.locator(".technology-home")).toHaveAttribute("data-technology","javascript");
  await expect(page.locator(".home-resume progress")).toHaveAttribute("value","1");
  await page.locator(".section-heading a").first().click();
  await expect(page).toHaveURL(/\/javascript\/learn$/);
  await page.locator('button[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("value","1");
  await page.goto(publicPath("/javascript/explore"));
  await page.locator(".home-search input").fill("dizi");
  expect(await page.locator(".method-card").count()).toBeGreaterThan(0);
  await page.locator(".filter-row button").nth(1).click();
  await expect(page.locator(".filter-row button").nth(1)).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
