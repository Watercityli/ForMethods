import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import {PYTHON_LESSONS} from '../src/curriculum/lessons/python';
import {CPP_LESSONS} from '../src/curriculum/lessons/cpp';
import {JAVASCRIPT_LESSONS} from '../src/curriculum/lessons/javascript';
import {CSHARP_LESSONS} from '../src/curriculum/lessons/csharp';
import {loadCurriculum} from '../src/curriculum/registry';
import {publicPath} from '../src/lib/base-path';
const python=(slug:string)=>PYTHON_LESSONS.find(l=>l.slug===slug)!;
const editor=(p:Page)=>p.locator('.editor-panel textarea').first();
const newSlugs=['packages-and-projects','bytes-and-csv','attribute-lookup-descriptors','binding-and-mro','generator-delegation','exception-chaining','structural-typing','async-task-ownership','class-creation-metaclasses'];
async function seed(c:BrowserContext){await c.addInitScript(()=>{if(window!==window.top)return;if(!localStorage.getItem('formethods:v2')){localStorage.setItem('theme','dark');localStorage.setItem('formethods:v2',JSON.stringify({locale:'en',programmingLanguage:'python',learned:['list-append','list-append','css:box:padding'],saved:['list-append','css:box:padding'],recent:['list-append']}));}});}
function watch(p:Page){const errors:string[]=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});return errors;}
async function run(p:Page,output:string){await editor(p).press('Control+Enter');await expect(p.locator('.editor-panel .sandbox')).toHaveAttribute('data-status','success',{timeout:90000});await expect(p.locator('.editor-panel .output-content pre').first()).toHaveText(output);}
const pane=async(p:Page,name:string)=>p.locator(`.web-pane-tabs [data-pane="${name}"]`).click();

test('V7.7 Python timeline and expanded denominator preserve old progress, favorites, search and navigation',async({page,context,baseURL})=>{
 await seed(context);const errors=watch(page),data=await loadCurriculum('python');await page.goto(baseURL+'/learn');await page.locator('.curriculum-track-pill[data-track="all"]').click();await expect(page.locator('.progress-panel progress')).toHaveAttribute('max','144');await expect(page.locator('.progress-panel progress')).toHaveAttribute('value','1');expect(await page.locator('.learning-step').evaluateAll(n=>n.map(n=>n.getAttribute('data-topic-id')))).toEqual(data.topics.map(t=>t.id));
 const item=data.topics.find(t=>t.slug==='attribute-lookup-descriptors')!,i=data.topics.indexOf(item);await page.goto(baseURL+item.href);await page.locator('.save-button').click();await page.locator('.completion-panel button').click();await page.reload();await expect(page.locator('.curriculum-completion-track')).toHaveAttribute('value','2');await expect(page.locator('.save-button')).toHaveAttribute('aria-pressed','true');await expect(page.locator('.lesson-navigation a').first()).toHaveAttribute('href',publicPath(data.topics[i-1].href));await expect(page.locator('.lesson-navigation a').last()).toHaveAttribute('href',publicPath(data.topics[i+1].href));
 await page.goto(baseURL+'/');await expect(page.locator('.recent-section')).toContainText(item.title.en);await page.goto(baseURL+'/explore?q=TypedDict');await expect(page.locator('.method-card[href="/formethods/lessons/structural-typing"]')).toBeVisible();await page.goto(baseURL+'/methods/list/append');await expect(page.locator('.save-button')).toHaveAttribute('aria-pressed','true');await expect(page.locator('.completion-panel button')).toHaveAttribute('aria-pressed','true');
 await page.goto(baseURL+'/css/learn');await page.locator('.curriculum-track-pill[data-track="all"]').click();await expect(page.locator('.progress-panel progress')).toHaveAttribute('value','1');await expect(page.locator('.progress-panel progress')).toHaveAttribute('max','144');const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('formethods:v2')!));expect(state.learned).toEqual(expect.arrayContaining(['list-append','css:box:padding',item.id]));expect(errors).toEqual([]);
});

test('Nine new lessons use the existing bilingual compact workspace and truthful host boundaries',async({page,context,baseURL},info)=>{
 await seed(context);const errors=watch(page);await page.setViewportSize({width:1440,height:1000});
 for(const slug of newSlugs){const item=python(slug);await page.goto(baseURL+'/lessons/'+slug);await expect(page.locator('h1')).toHaveText(item.title.en);await expect(page.locator('.lesson-explanation-toggle')).toHaveAttribute('aria-expanded','true');await expect(page.locator('.example-tabs button')).toHaveCount(2);if(slug==='packages-and-projects'){await expect(page.locator('.editor-panel [role=status]')).toContainText('Read-only');await expect(page.locator('.editor-panel textarea')).toHaveCount(0);}else{await expect(editor(page)).toHaveValue(item.examples[0].code);await expect(page.locator('.editor-panel .sandbox')).toHaveCount(1);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await page.locator('.language-trigger').click();await page.getByRole('menuitemradio',{name:'TR Türkçe'}).click();await page.locator('.theme-toggle').click();await page.setViewportSize({width:390,height:844});
 for(const slug of ['structural-typing','packages-and-projects','async-task-ownership']){await page.goto(baseURL+'/lessons/'+slug);await expect(page.locator('h1')).toHaveText(python(slug).title.tr);await expect(page.locator('html')).toHaveAttribute('lang','tr');await expect(page.locator('.theme-toggle')).toHaveAttribute('data-theme','light');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:info.outputPath(slug+'-tr-light.png'),fullPage:true});}
 expect(errors).toEqual([]);
});

test('New Python TaskGroup and structural practice execute in the real editor and preserve Copy/Reset/injection',async({page,context,baseURL})=>{
 await seed(context);const errors=watch(page);await page.goto(baseURL+'/lessons/async-task-ownership');await page.locator('.example-tabs button').nth(1).click();await run(page,'sibling closed\nfailures 1');
 const item=python('structural-typing');await page.goto(baseURL+'/lessons/structural-typing');await page.locator('.lesson-practice > .challenge > button').click();await expect(editor(page)).toHaveValue(item.practice!.code);await page.locator('.lesson-practice details summary').first().click();await expect(page.locator('.lesson-practice details').first()).toContainText(item.practice!.hint.en);await page.locator('.lesson-practice details summary').last().click();await expect(page.locator('.lesson-practice details pre')).toHaveText(item.practice!.solution);await editor(page).fill(item.practice!.solution);await run(page,'MINT');
 await page.locator('.editor-panel .sandbox-toolbar').getByRole('button',{name:'Copy',exact:true}).click();await page.locator('.editor-panel .sandbox-toolbar').getByRole('button',{name:'Reset',exact:true}).click();await expect(editor(page)).toHaveValue(item.practice!.code);await page.locator('.example-tabs button').first().click();await page.locator('.lesson-example-actions a').click();await expect(page.locator('.sandbox textarea').first()).toHaveValue(item.examples[0].code);expect(errors).toEqual([]);
});

test('Strengthened JS, C++ and C# examples load and execute without changing their shared shell',async({page,context,baseURL})=>{
 test.setTimeout(180000);await seed(context);const errors=watch(page);
 for(const [prefix,slug,collection]of [['/javascript','concurrency-and-parallelism',JAVASCRIPT_LESSONS],['/cpp','copy-and-move',CPP_LESSONS],['/csharp','async-streams-and-disposal',CSHARP_LESSONS]] as const){const item=collection.find(l=>l.slug===slug)!;await page.goto(baseURL+prefix+'/lessons/'+slug);
  // A cold public response can paint SSR controls before hydration. The existing
  // lesson visit effect records its ID only after the interactive client mounts.
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('formethods:v2')||'{}').recent?.[0]===id,item.id);
  const tab=page.locator('.example-tabs button').last();await tab.click();await expect(tab).toHaveAttribute('aria-pressed','true');await expect(editor(page)).toHaveValue(item.examples.at(-1)!.code);await run(page,item.examples.at(-1)!.expectedOutput!.value);await expect(page.locator('.lesson-explanation-toggle')).toHaveAttribute('aria-expanded','true');}
 await page.goto(baseURL+'/cpp/lessons/exception-safety');await page.waitForFunction(()=>JSON.parse(localStorage.getItem('formethods:v2')||'{}').recent?.[0]==='cpp:errors:exception-safety');await page.locator('.example-tabs button').last().click();await expect(page.locator('.editor-panel [role=status]')).toContainText('Read-only');await expect(page.locator('.editor-panel textarea')).toHaveCount(0);expect(errors).toEqual([]);
});

test('HTML naming and CSS project corrections render as taught on desktop and mobile',async({page,context,baseURL},info)=>{
 await seed(context);const errors=watch(page);await page.goto(baseURL+'/html/lessons/native-names-aria');await page.locator('.example-tabs button').last().click();await pane(page,'preview');const input=page.frameLocator('iframe').getByRole('textbox',{name:'Account Email',exact:true});await expect(input).toHaveAccessibleDescription('We use this only for replies.');await page.frameLocator('iframe').locator('label').click();await expect(input).toBeFocused();
 await page.setViewportSize({width:1440,height:1000});await page.goto(baseURL+'/css/lessons/dashboard-layout');await page.locator('.lesson-practice > .challenge > button').click();const text=await page.locator('.lesson-practice details pre').textContent();await editor(page).fill(text!);await pane(page,'preview');await expect(page.frameLocator('iframe').locator('header')).toBeVisible();await expect(page.frameLocator('iframe').locator('.demo')).toHaveCSS('grid-template-areas','"head head" "nav main" "foot foot"');await page.locator('iframe').screenshot({path:info.outputPath('dashboard-desktop.png')});
 await page.setViewportSize({width:390,height:844});await expect(page.frameLocator('iframe').locator('.demo')).toHaveCSS('grid-template-areas','"head" "nav" "main" "foot"');await expect(page.locator('iframe')).toHaveAttribute('sandbox','');expect(await page.locator('iframe').evaluate(n=>(n as HTMLIFrameElement).contentDocument)).toBeNull();expect(errors).toEqual([]);
});
