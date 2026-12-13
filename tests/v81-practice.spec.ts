import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import fixtures from './fixtures/v81-runtime.json';
const panel=(page:Page)=>page.locator('.practice-validation');
async function seed(context:BrowserContext,locale='en',theme='dark'){
 await context.addInitScript(({locale,theme})=>{if(window!==window.top)return;localStorage.setItem('theme',theme);localStorage.setItem('formethods:v2',JSON.stringify({locale,programmingLanguage:'python',learned:[],saved:['list-append'],recent:[]}));},{locale,theme});
}
async function open(page:Page,base:string,route:string){await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.locator('.lesson-practice .button.primary').click();await expect(panel(page)).toHaveAttribute('data-practice-status','not-attempted');}
async function check(page:Page,source:string,expected:string,selector='.editor-panel textarea'){
 if(process.env.V81_TRACE)console.log('CHECK_START',page.url(),expected);
 await page.locator(selector).first().fill(source);await panel(page).getByRole('button',{name:/Check solution|Çözümü kontrol et/}).click();
 await expect.poll(()=>panel(page).getAttribute('data-practice-status'),{timeout:180000}).toMatch(/^(passed|failed|execution-error|cancelled|unsupported)$/);
 const actual=await panel(page).getAttribute('data-practice-status');
 if(process.env.V81_TRACE)console.log('CHECK_END',actual);
 if(expected==='not-passed')expect(actual,await panel(page).innerText()).not.toBe('passed');else expect(actual,await panel(page).innerText()).toBe(expected);
}
for(const tech of ['python','cpp','javascript','csharp'])test(`V8.1 ${tech}: ${process.env.V81_PUBLIC_SMOKE?'selected public':'every expanded'} runtime contract accepts official/alternative and rejects incorrect`,async({page,context,baseURL})=>{
 test.setTimeout(process.env.V81_PUBLIC_SMOKE?240000:600000);await seed(context);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const rows=fixtures.filter(f=>f.technology===tech);const selected=process.env.V81_PUBLIC_SMOKE?rows.filter(f=>f.id===({python:'python:exceptions:raising',cpp:'cpp:io:words-and-lines',javascript:'javascript:functions:closures',csharp:'csharp:async:async-design'}[tech])):rows;
 for(const f of selected){await test.step(f.id,async()=>{await open(page,baseURL!,f.route);const start=Date.now();await check(page,f.solution,'passed');console.log('V81_CHECK',f.id,'official',Date.now()-start);const binaries:string[]=[];const listener=(r:{url:()=>string})=>{if(/(?:cpp-runtime|csharp-runtime).*\.(?:wasm|dll|bin|gz|tar)/.test(r.url()))binaries.push(r.url());};page.on('request',listener);
 await check(page,f.alternative,'passed');page.off('request',listener);expect(binaries).toEqual([]);await check(page,f.incorrect,'not-passed');
 if(f.kind==='behavior'){const early=f.solution+'\n'+(tech==='python'?'raise RuntimeError("after output")':'return;');await check(page,early,tech==='python'?'execution-error':'unsupported');}
 await expect(page.locator('.completion-panel button')).toHaveAttribute('aria-pressed','false');expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('formethods:v2')!).saved)).toContain('list-append');});}
 expect(errors).toEqual([]);
});
for(const config of [{tech:'html',route:'/html/lessons/document-shell',locale:'tr',theme:'light',width:390,selector:'.web-editor[id$="-pane-html"] textarea',solution:'<!doctype html><html lang="en"><head><title>Seed list</title><meta charset="UTF-8"></head><body><p>Beans</p></body></html>',wrong:'<h1>Beans</h1>'},{tech:'css',route:'/css/lessons/colors-and-backgrounds',locale:'en',theme:'dark',width:1440,selector:'.web-editor[id$="-pane-css"] textarea',solution:'p { color: #fff; background-color: rgb(0 0 128); }',wrong:'p { color: red; background-color: navy; }'}])test(`V8.1 ${config.tech}: public-capable workspace, localization, disclosure and reset`,async({page,context,baseURL})=>{
 await seed(context,config.locale,config.theme);await page.setViewportSize({width:config.width,height:1000});const issues:string[]=[];page.on('pageerror',e=>issues.push(e.message));page.on('response',r=>{if(r.status()>=400)issues.push(`${r.status()} ${r.url()}`);});await open(page,baseURL!,config.route);
 const details=page.locator('.lesson-practice details');await expect(details.nth(0)).not.toHaveAttribute('open','');await expect(details.nth(1)).not.toHaveAttribute('open','');await details.nth(0).locator('summary').click();await expect(details.nth(0)).toHaveAttribute('open','');await expect(details.nth(1)).not.toHaveAttribute('open','');
 await check(page,config.solution,'passed',config.selector);await expect(panel(page)).toContainText(config.locale==='tr'?'Alıştırma tamamlandı!':'Practice completed!');await expect(page.locator('iframe')).toHaveAttribute('sandbox','');
 await check(page,config.wrong,'failed',config.selector);await expect(page.locator('.completion-panel button')).toHaveAttribute('aria-pressed','false');
 const reset=page.locator('.web-playground').getByRole('button',{name:/Reset|Sıfırla/});await reset.click();await expect(panel(page)).toHaveAttribute('data-practice-status','not-attempted');await check(page,config.solution,'passed',config.selector);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(issues).toEqual([]);
});
test('V8.1 host practice remains explicitly review-only without interactive runner controls',async({page,context,baseURL})=>{
 await seed(context,'tr','light');await page.goto(baseURL+'/cpp/lessons/threads',{waitUntil:'domcontentloaded'});await expect(page.locator('.lesson-practice')).toContainText('İnceleme gerektiren alıştırma');await expect(page.locator('.lesson-practice .button.primary')).toHaveCount(0);await expect(panel(page)).toHaveCount(0);await page.locator('.lesson-practice details').last().locator('summary').click();await expect(page.locator('.lesson-practice details').last()).toContainText('thread worker');
});
