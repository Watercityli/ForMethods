import {test,expect,type Page,type BrowserContext} from '@playwright/test';
import {HTML_LESSONS} from '../src/curriculum/lessons/html';
import {HTML_ENTRIES} from '../src/data/web/html';
import {loadCurriculum} from '../src/curriculum/registry';
import {publicPath} from '../src/lib/base-path';
import {presentWebExample} from '../src/lib/web-source-presentation';
async function seed(context:BrowserContext){await context.addInitScript(()=>{if(window!==window.top)return;if(!localStorage.getItem('formethods:v2')){localStorage.setItem('theme','dark');localStorage.setItem('formethods:v2',JSON.stringify({locale:'en',programmingLanguage:'html',learned:['html:document:html','html:document:html','list-append'],saved:['html:document:html','list-append'],recent:['html:document:html']}));}});}
function monitor(page:Page){const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});return errors;}
const lesson=(slug:string)=>HTML_LESSONS.find(l=>l.slug===slug)!;
const source=(page:Page)=>page.locator('.editor-panel textarea').first();
async function pane(page:Page,name:'html'|'preview'){await page.locator(`.web-pane-tabs [data-pane="${name}"]`).click();}

test('HTML unified timeline, legacy state, search and category projections remain compatible',async({page,context,baseURL},info)=>{
 test.setTimeout(120000);await seed(context);const errors=monitor(page),data=await loadCurriculum('html');
 await page.goto(baseURL+'/html/learn');await page.locator('.curriculum-track-pill[data-track="all"]').click();await expect(page.locator('.progress-panel progress')).toHaveAttribute('max','139');await expect(page.locator('.progress-panel progress')).toHaveAttribute('value','1');
 expect(await page.locator('.learning-step').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-topic-id')))).toEqual(data.topics.map(t=>t.id));await expect(page.locator('.learning-section summary strong')).toHaveText(data.chapters.map(c=>c.title.en));
 await page.goto(baseURL+'/html/document/html');await expect(page.locator('.save-button')).toHaveAttribute('aria-pressed','true');await expect(page.locator('.completion-panel button')).toHaveAttribute('aria-pressed','true');
 const topic=data.topics.find(t=>t.slug==='first-document')!,position=data.topics.indexOf(topic);await page.goto(baseURL+topic.href);await page.locator('.save-button').click();await page.locator('.completion-panel button').click();
 await expect(page.locator('.curriculum-completion-track')).toHaveAttribute('value','2');await expect(page.locator('.lesson-navigation a').first()).toHaveAttribute('href',publicPath(data.topics[position-1].href));await expect(page.locator('.lesson-navigation a').last()).toHaveAttribute('href',publicPath(data.topics[position+1].href));
 await page.reload();await expect(page.locator('.completion-panel button')).toHaveAttribute('aria-pressed','true');const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('formethods:v2')!));expect(state.learned).toEqual(expect.arrayContaining(['html:document:html',topic.id,'list-append']));expect(state.saved).toEqual(expect.arrayContaining(['html:document:html',topic.id,'list-append']));expect(state.recent[0]).toBe(topic.id);
 await page.goto(baseURL+'/html');await expect(page.locator('.recent-section')).toContainText(topic.title.en);
 await page.goto(baseURL+'/html/explore');await expect(page.locator('.method-card')).toHaveCount(139);
 await page.goto(baseURL+'/html/explore?category=foundations');await expect(page.locator('.method-card')).toHaveCount(data.topics.filter(t=>t.category==='foundations').length);
 await page.goto(baseURL+'/html/explore?q=%3Ch1%3E');await expect(page.locator('.method-card').first()).toHaveAttribute('href',publicPath('/html/text/h1'));
 await page.goto(baseURL+'/html/explore?q=first%20complete');await expect(page.locator(`.method-card[href="${publicPath(topic.href)}"]`)).toBeVisible();
 for(const entry of HTML_ENTRIES)expect((await context.request.get(baseURL+`/html/${entry.category}/${entry.slug}`)).status(),entry.id).toBe(200);
 await page.goto(baseURL+'/javascript/learn');await page.locator('.curriculum-track-pill[data-track="all"]').click();await expect(page.locator('.progress-panel progress')).toHaveAttribute('max','133');await expect(page.locator('.progress-panel progress')).toHaveAttribute('value','0');
 await info.attach('Compatibility',{body:JSON.stringify({legacyURLs:54,topics:139,chapters:22,categories:16,learned:2,isolatedJavaScript:0}),contentType:'application/json'});expect(errors).toEqual([]);
});

test('HTML lessons use the shared compact bilingual workspace across desktop and mobile',async({page,context,baseURL},info)=>{
 test.setTimeout(180000);await seed(context);const errors=monitor(page);
 const slugs=['first-elements','attributes-and-values','first-document','headings-and-paragraphs','nested-description-lists','anchor-navigation','landmarks','images-alternatives','table-header-associations','labels-names-values','details-disclosure','head-title-charset','video-sources-tracks','native-names-aria','popover-controls','final-project'];
 for(const locale of ['en','tr'] as const){
  await page.setViewportSize(locale==='en'?{width:1440,height:1000}:{width:390,height:844});
  if(locale==='tr'){await page.locator('.language-trigger').click();await page.getByRole('menuitemradio',{name:'TR Türkçe'}).click();await page.locator('.theme-toggle').click();}
  for(const slug of slugs){const item=lesson(slug);expect((await page.goto(baseURL+`/html/lessons/${slug}`))?.status()).toBe(200);await expect(page.locator('.curriculum-lesson h1')).toHaveText(item.title[locale]);await expect(page.locator('.lesson-explanation-toggle')).toHaveAttribute('aria-expanded','false');await expect(page.locator('.example-tabs button')).toHaveCount(item.examples.length);await expect(source(page)).toHaveValue(presentWebExample({html:item.examples[0].html!,css:''}).html);
   await expect(page.locator('.web-playground')).toHaveCount(1);await expect(page.locator('iframe')).toHaveCount(1);await expect(page.locator('iframe')).toHaveAttribute('sandbox','');await expect(page.locator('.example-reference')).toHaveCount(0);
   const geometry=await page.locator('.practice-layout').evaluate(n=>{const a=n.querySelector('.lesson-learning-panel')!.getBoundingClientRect(),b=n.querySelector('.editor-panel')!.getBoundingClientRect();return{ratio:a.width/b.width,stacked:a.bottom<=b.top,overflow:document.documentElement.scrollWidth>innerWidth+1};});expect(geometry.overflow,slug).toBe(false);if(locale==='en')expect(geometry.ratio).toBeCloseTo(2/3,1);else expect(geometry.stacked,slug).toBe(true);
   if(['first-document','labels-names-values','popover-controls'].includes(slug)){await pane(page,'preview');await page.screenshot({path:info.outputPath(`${slug}-${locale}.png`),fullPage:true});}
  }
  await expect(page.locator('html')).toHaveAttribute('lang',locale);await expect(page.locator('.theme-toggle')).toHaveAttribute('data-theme',locale==='en'?'dark':'light');
 }
 expect(errors).toEqual([]);
});

test('HTML examples, practice, edit, copy, reset and standalone injection use one real preview',async({page,context,baseURL})=>{
 await seed(context);const errors=monitor(page),item=lesson('first-document');await page.setViewportSize({width:390,height:844});await page.goto(baseURL+'/html/lessons/first-document');
 await pane(page,'preview');await expect(page.frameLocator('iframe').locator('h1')).toHaveText('Hello, World!');
 await page.locator('.example-tabs button').nth(1).click();await expect(source(page)).toHaveValue(item.examples[1].code);await expect(source(page)).toBeFocused();await pane(page,'preview');await expect(page.frameLocator('iframe').locator('h1')).toHaveText('Merhaba!');
 await page.locator('.lesson-practice > .challenge > button').click();await expect(source(page)).toHaveValue(item.practice!.code);await expect(source(page)).toBeFocused();
 await page.locator('.lesson-practice details summary').first().click();await expect(page.locator('.lesson-practice details').first()).toHaveAttribute('open','');await page.locator('.lesson-practice details summary').last().click();await expect(page.locator('.lesson-practice details pre')).toHaveText(item.practice!.solution);
 await source(page).fill(item.practice!.solution);await pane(page,'preview');await expect(page.frameLocator('iframe').locator('h1')).toHaveText('Merhaba');await expect(page.frameLocator('iframe').locator('html')).toHaveAttribute('lang','tr');
 await pane(page,'html');await source(page).fill('<h1>Live edit</h1><p>Debounced document</p>');await pane(page,'preview');await expect(page.frameLocator('iframe').locator('h1')).toHaveText('Live edit');
 await page.locator('.web-playground .sandbox-toolbar').getByRole('button',{name:'Copy',exact:true}).click();await expect(page.locator('.web-copy-control')).toHaveAttribute('data-state','copied');
 await page.locator('.web-playground .sandbox-toolbar').getByRole('button',{name:'Reset',exact:true}).click();await pane(page,'html');await expect(source(page)).toHaveValue(item.practice!.code);
 await page.locator('.example-tabs button').nth(1).click();await page.locator('.lesson-example-actions a').click();await expect(page.locator('.web-playground textarea').first()).toHaveValue(item.examples[1].code);await pane(page,'preview');await expect(page.frameLocator('iframe').locator('h1')).toHaveText('Merhaba!');
 expect(errors).toEqual([]);
});

test('HTML restricted examples are truthful, native interaction works and preview isolation is unchanged',async({page,context,baseURL})=>{
 test.setTimeout(120000);await seed(context);const errors=monitor(page);await page.setViewportSize({width:1440,height:1000});
 for(const slug of ['form-data-contract','responsive-candidates','link-relations-base','embeds-and-sandbox','styles-scripts-boundaries']){
  await page.goto(baseURL+`/html/lessons/${slug}`);await expect(page.locator('.editor-panel [role="status"]')).toContainText('Read-only');await expect(page.locator('iframe')).toHaveCount(0);await expect(page.locator('.lesson-example-actions')).toHaveCount(0);await expect(page.locator('.example-panel')).toContainText(lesson(slug).examples[0].expectedBehavior!.en);
 }
 await page.goto(baseURL+'/html/lessons/details-disclosure');await pane(page,'preview');let frame=page.frameLocator('iframe');await frame.locator('summary').click();await expect(frame.locator('details')).toHaveAttribute('open','');
 await page.goto(baseURL+'/html/lessons/popover-controls');await pane(page,'preview');frame=page.frameLocator('iframe');await frame.locator('button').click();await expect(frame.locator('[popover]')).toBeVisible();await page.keyboard.press('Escape');await expect(frame.locator('[popover]')).toBeHidden();
 await page.goto(baseURL+'/html/lessons/dialog-and-focus');await page.locator('.example-tabs button').nth(1).click();await pane(page,'preview');frame=page.frameLocator('iframe');await frame.locator('button[command="show-modal"]').click();await expect(frame.locator('dialog')).toBeVisible();await frame.locator('dialog button').click();await expect(frame.locator('dialog')).toBeHidden();
 await page.goto(baseURL+'/html/lessons/labels-names-values');await pane(page,'preview');frame=page.frameLocator('iframe');await frame.locator('label').click();await expect(frame.locator('input')).toBeFocused();await expect(page.locator('iframe')).toHaveAttribute('referrerpolicy','no-referrer');expect(await page.locator('iframe').evaluate(n=>(n as HTMLIFrameElement).contentDocument)).toBeNull();
 await pane(page,'html');
 await source(page).fill('<p id="safe">Safe text</p><script>parent.__unsafe=true</script><iframe src="https://example.invalid"></iframe><img src="https://example.invalid/x.png" alt="Blocked image"><form action="https://example.invalid"><input id="x" name="x"><button type="submit">Send</button></form>');
 await pane(page,'preview');await expect(frame.locator('#safe')).toHaveText('Safe text');await expect(frame.locator('script,iframe')).toHaveCount(0);await expect(frame.locator('img')).not.toHaveAttribute('src');await expect(frame.locator('form')).not.toHaveAttribute('action');expect(await page.evaluate(()=>Object.hasOwn(window,'__unsafe'))).toBe(false);
 await page.goto(baseURL+'/css/playground');await expect(page.locator('.web-playground')).toHaveCount(1);await expect(page.locator('iframe')).toHaveAttribute('sandbox','');expect(errors).toEqual([]);
});
