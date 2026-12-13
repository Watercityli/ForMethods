import {test,expect} from '@playwright/test';
import fixtures from './fixtures/v82-input.json';
for(const fixture of fixtures)test(`V8.2 ${fixture.technology} input contract: real official/alternative, hardcoded failure, deterministic mode and warm reuse`,async({page,context,baseURL})=>{
 test.setTimeout(300000);
 await context.addInitScript(()=>{localStorage.setItem('formethods:v2',JSON.stringify({locale:'en',programmingLanguage:'python',learned:[],saved:['list-append'],recent:[]}));});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(baseURL+fixture.route,{waitUntil:'domcontentloaded'});await page.locator('.lesson-practice .button.primary').click();
 if(['python','cpp','csharp','javascript'].includes(fixture.technology)){await expect(page.locator('.program-input')).not.toHaveAttribute('open','');await expect(page.locator('.program-input .program-input-badge')).toHaveAttribute('data-mode','interactive');}
 const panel=page.locator('.practice-validation'),source=page.locator('.editor-source textarea').first();
 async function check(code:string,status:string){await source.fill(code);await panel.getByRole('button',{name:'Check solution'}).click();await expect(panel).toHaveAttribute('data-practice-status',status,{timeout:180000});await expect(page.locator('.terminal-input')).not.toBeVisible();}
 await check(fixture.solution,'passed');const binaries:string[]=[];page.on('request',r=>{if(/(?:cpp-runtime|csharp-runtime).*\.(?:wasm|dll|bin|gz|tar)/.test(r.url()))binaries.push(r.url());});
 await check(fixture.alternative,'passed');await check(fixture.wrong,'failed');expect(binaries).toEqual([]);
 await source.fill(fixture.solution);await expect(panel).toHaveAttribute('data-practice-status','not-attempted');
 await page.locator('.sandbox-toolbar .button.primary').click();
 if(['python','cpp','csharp','javascript'].includes(fixture.technology)){await expect(page.locator('.terminal-input')).toBeVisible({timeout:120000});await page.locator('.sandbox-toolbar .stop').click();}
 else await expect(page.locator('.sandbox')).toHaveAttribute('data-status','success',{timeout:120000});
 await expect(panel).toHaveAttribute('data-practice-status','not-attempted');
 await expect(page.locator('.completion-panel button')).toHaveAttribute('aria-pressed','false');expect(errors).toEqual([]);
});
