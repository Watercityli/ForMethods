import { test, expect } from "@playwright/test";
import { CSHARP_LESSONS } from "../src/curriculum/lessons/csharp";
import { loadCurriculum } from "../src/curriculum/registry";
import { publicPath } from "../src/lib/base-path";

test("C# unified curriculum preserves legacy completion, favorites, history and technology isolation",async({page,context,baseURL},info)=>{
  const data=await loadCurriculum("csharp");
  await context.addInitScript(()=>{if(!localStorage.getItem("formethods:v2")){localStorage.setItem("theme","dark");localStorage.setItem("formethods:v2",JSON.stringify({locale:"en",programmingLanguage:"csharp",learned:["csharp:list:Add","csharp:list:Add","list-append","cpp:vector:push_back","javascript:array:map"],saved:["csharp:list:Add","list-append"],recent:["csharp:list:Add"]}));}});
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await page.setViewportSize({width:1440,height:900});
  await page.goto(baseURL+"/csharp/learn");
  await page.locator('.curriculum-track-pill[data-track="all"]').click();
  await expect(page.locator(".progress-panel progress")).toHaveAttribute("max","159");await expect(page.locator(".progress-panel progress")).toHaveAttribute("value","1");
  await expect(page.locator(".progress-panel a")).toHaveAttribute("href",publicPath("/csharp/lessons/programming"));
  await expect(page.locator(".learning-section summary strong")).toHaveText(data.chapters.map(c=>c.title.en));
  await expect(page.locator(".chapter-number")).toHaveText(data.chapters.map((_,i)=>String(i+1).padStart(2,"0")));
  expect(await page.locator(".learning-step").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-topic-id")))).toEqual(data.topics.map(t=>t.id));
  await page.screenshot({path:info.outputPath("learn-en-dark.png")});
  await page.goto(baseURL+"/csharp/list/Add");await expect(page.locator(".save-button")).toHaveAttribute("aria-pressed","true");await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed","true");
  const lesson=data.topics.find(t=>t.slug==="first-output")!,position=data.topics.indexOf(lesson);
  await page.goto(baseURL+lesson.href);await page.locator(".save-button").click();await page.locator(".completion-panel button").click();
  await expect(page.locator(".curriculum-completion-track")).toHaveAttribute("value","2");
  await expect(page.locator(".lesson-navigation a").first()).toHaveAttribute("href",publicPath(data.topics[position-1].href));await expect(page.locator(".lesson-navigation a").last()).toHaveAttribute("href",publicPath(data.topics[position+1].href));
  await page.reload();await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed","true");
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem("formethods:v2")!));expect(state.learned).toEqual(expect.arrayContaining(["csharp:list:Add",lesson.id,"list-append","cpp:vector:push_back","javascript:array:map"]));expect(state.saved).toEqual(expect.arrayContaining(["csharp:list:Add",lesson.id,"list-append"]));expect(state.recent[0]).toBe(lesson.id);
  await page.goto(baseURL+"/csharp");await expect(page.locator(".recent-section")).toContainText(lesson.title.en);
  await page.goto(baseURL+"/csharp/explore");await expect(page.locator(".method-card")).toHaveCount(159);await expect(page.locator(".filter-row button")).toHaveCount(28);
  await page.goto(baseURL+"/csharp/explore?q=extension");await expect(page.locator(`.method-card[href="${publicPath("/csharp/lessons/extension-members")}"]`)).toBeVisible();
  await page.locator(".language-trigger").click();await page.getByRole("menuitemradio",{name:"TR Türkçe"}).click();await page.locator(".theme-toggle").click();await page.setViewportSize({width:390,height:844});
  await page.goto(baseURL+"/csharp/learn");await page.locator('.curriculum-track-pill[data-track="all"]').click();await expect(page.locator("html")).toHaveAttribute("lang","tr");await expect(page.locator(".theme-toggle")).toHaveAttribute("data-theme","light");await expect(page.locator(".learning-section summary strong")).toHaveText(data.chapters.map(c=>c.title.tr));await expect(page.locator(".progress-panel progress")).toHaveAttribute("value","2");await page.screenshot({path:info.outputPath("learn-tr-light.png")});
  for(const route of ["/lessons/programming","/cpp/lessons/programming","/javascript/lessons/programming"]){const response=await page.goto(baseURL+route);expect(response?.status()).toBe(200);await expect(page.locator("h1")).toBeVisible();}
  expect(errors).toEqual([]);
});

test("C# authored workspace is bilingual, responsive, lazy and truthful about host-only code",async({page,context,baseURL},info)=>{
  test.setTimeout(180000);
  await context.addInitScript(()=>{if(!localStorage.getItem("formethods:v2")){localStorage.setItem("theme","dark");localStorage.setItem("formethods:v2",JSON.stringify({locale:"en",programmingLanguage:"csharp"}));}});
  const errors:string[]=[],runtime:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(/csharp-runtime|csharp-worker/.test(r.url()))runtime.push(r.url());});
  const slugs=["first-output","basic-types","console-input","conditions","for-loops","methods-and-local-functions","array-basics","list-basics","objects-and-classes","generic-methods","linq-filter-project","exceptions-and-validation","task-and-await","extension-members","json-serialization"];
  for(const locale of ["en","tr"] as const){
    await page.setViewportSize(locale==="en"?{width:1440,height:900}:{width:390,height:844});
    if(locale==="tr"){await page.locator(".language-trigger").click();await page.getByRole("menuitemradio",{name:"TR Türkçe"}).click();await page.locator(".theme-toggle").click();}
    for(const slug of slugs){
      const lesson=CSHARP_LESSONS.find(l=>l.slug===slug)!;const response=await page.goto(baseURL+`/csharp/lessons/${slug}`);expect(response?.status()).toBe(200);
      await expect(page.locator(".curriculum-lesson h1")).toHaveText(lesson.title[locale]);await expect(page.locator(".lesson-explanation-toggle")).toHaveAttribute("aria-expanded","false");await expect(page.locator(".lesson-explanation-content")).toBeHidden();await expect(page.locator(".example-tabs button")).toHaveCount(lesson.examples.length);
      const editor=page.locator(".editor-panel .editor-source textarea");
      if(lesson.examples[0].executable){
        await expect(editor).toHaveValue(lesson.examples[0].code);await page.locator(".example-tabs button").nth(1).click();await expect(editor).toHaveValue(lesson.examples[1].code);
        const practice=page.locator(".lesson-practice");await practice.getByRole("button").first().click();await expect(editor).toHaveValue(lesson.practice!.code);await expect(editor).toBeFocused();await practice.locator("details summary").first().click();await expect(practice.locator("details").first()).toHaveAttribute("open","");await practice.locator("details summary").last().click();await expect(practice.locator("details pre")).toHaveText(lesson.practice!.solution);
        if(slug==="console-input"){
          await expect(page.locator(".csharp-input textarea")).toHaveValue(lesson.practice!.stdin!);await expect(page.locator(".csharp-input")).toHaveAttribute("open","");await expect(page.locator(".csharp-input textarea")).toBeVisible();await page.locator(".csharp-input textarea").fill("changed");await page.locator(".sandbox-toolbar").getByRole("button",{name:locale==="en"?"Reset":"Sıfırla",exact:true}).click();await expect(page.locator(".csharp-input textarea")).toHaveValue(lesson.practice!.stdin!);
          const link=page.locator(".lesson-example-actions a");await link.click();await expect(page.locator(".editor-source textarea")).toHaveValue(lesson.examples[1].code);await expect(page.locator(".csharp-input textarea")).toHaveValue(lesson.examples[1].stdin!);await page.goBack();
        }
      }else{await expect(editor).toHaveCount(0);await expect(page.locator(".editor-panel [role=status]")).toContainText(locale==="en"?"Read-only":"Salt okunur");await expect(page.locator(".editor-panel button")).toHaveCount(0);await expect(page.locator(".example-panel")).toContainText(lesson.examples[0].expectedBehavior![locale]);}
      const geometry=await page.locator(".practice-layout").evaluate(n=>{const l=n.querySelector(".lesson-learning-panel")!.getBoundingClientRect(),r=n.querySelector(".editor-panel")!.getBoundingClientRect();return{ratio:l.width/r.width,stacked:l.bottom<=r.top,overflow:document.documentElement.scrollWidth>innerWidth+1};});expect(geometry.overflow,slug).toBe(false);if(locale==="en")expect(geometry.ratio).toBeCloseTo(2/3,1);else expect(geometry.stacked).toBe(true);
      if(["first-output","extension-members","json-serialization"].includes(slug)){await page.evaluate(()=>{if(document.activeElement instanceof HTMLElement)document.activeElement.blur();scrollTo({top:0,behavior:"instant"});});await page.screenshot({path:info.outputPath(`${slug}-${locale}.png`),fullPage:true});}
    }
  }
  expect(runtime,"Reading and editing must not prepare the compiler").toEqual([]);expect(errors).toEqual([]);
});

test("C# lesson Run uses authored code and supplied stdin with cold and warm execution",async({page,context,baseURL},info)=>{
  test.setTimeout(180000);const binaries:string[]=[];context.on("request",r=>{if(/csharp-runtime.*\.gz/.test(r.url()))binaries.push(r.url());});
  await page.goto(baseURL+"/csharp/lessons/console-input");const lesson=CSHARP_LESSONS.find(l=>l.slug==="console-input")!;
  const shell=page.locator(".csharp-sandbox");await shell.getByRole("button",{name:"Run code",exact:true}).click();await expect(shell).toHaveAttribute("data-status","success",{timeout:90000});await expect(shell.locator('[data-stream="stdout"]')).toHaveText(lesson.examples[0].expectedOutput!.value);const cold=binaries.length;expect(cold).toBeGreaterThan(100);
  await page.locator(".example-tabs button").nth(1).click();await shell.getByRole("button",{name:"Run code",exact:true}).click();await expect(shell).toHaveAttribute("data-status","success",{timeout:30000});await expect(shell.locator('[data-stream="stdout"]')).toHaveText(lesson.examples[1].expectedOutput!.value);expect(binaries).toHaveLength(cold);
  for(const slug of ["task-and-await","extension-members"]){const l=CSHARP_LESSONS.find(l=>l.slug===slug)!;await page.goto(baseURL+`/csharp/lessons/${slug}`);await shell.getByRole("button",{name:"Run code",exact:true}).click();await expect(shell).toHaveAttribute("data-status","success",{timeout:30000});await expect(shell.locator('[data-stream="stdout"]')).toHaveText(l.examples[0].expectedOutput!.value);}
  expect(binaries).toHaveLength(cold);await info.attach("Cold/warm binary requests",{body:JSON.stringify({coldRequests:cold,warmAdditionalRequests:binaries.length-cold}),contentType:"application/json"});
});
