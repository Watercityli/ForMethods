/* eslint-disable @typescript-eslint/no-require-imports -- Real Chromium corpus verification in the existing sandbox. */
require('./curriculum-loader.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('@playwright/test');
const {HTML_LESSONS}=require('../src/curriculum/lessons/html.ts');
const {previewDocument,parseWebDocument,previewPolicy}=require('../src/lib/web-preview.ts');
async function main(){
 const parse5=await import('parse5'),cases=[],sources=[];
 for(const lesson of HTML_LESSONS){for(const ex of lesson.examples){sources.push({id:ex.id,html:ex.code});if(ex.executable)cases.push({id:ex.id,html:ex.code,checks:ex.previewChecks});}
  if(lesson.practice){sources.push({id:lesson.slug+'-starter',html:lesson.practice.code});const solution={id:lesson.slug+'-solution',html:lesson.practice.solution,checks:lesson.practice.previewChecks};sources.push(solution);cases.push(solution);}}
 let semanticChecks=0;
 for(const fixture of sources){
  const errors=[],tree=parse5.parse(/^\s*<!doctype/i.test(fixture.html)?fixture.html:'<!doctype html>'+fixture.html,{sourceCodeLocationInfo:true,onParseError:e=>errors.push(e.code)});
  assert.deepEqual(errors,[],fixture.id+' parser errors');const nodes=[];
  function walk(n,parent){if(n.tagName)nodes.push({n,parent,a:Object.fromEntries((n.attrs??[]).map(a=>[a.name,a.value]))});for(const child of n.childNodes??[])walk(child,n);if(n.content)walk(n.content,n);}
  walk(tree,null);const ids=new Set();
  for(const {n,parent,a}of nodes){
   if(a.id){assert.ok(!ids.has(a.id),fixture.id+' duplicate id '+a.id);ids.add(a.id);}
   const contexts={li:['ul','ol','menu'],dt:['dl','div'],dd:['dl','div'],tr:['table','thead','tbody','tfoot'],td:['tr'],th:['tr'],caption:['table'],summary:['details'],legend:['fieldset'],source:['picture','audio','video'],track:['audio','video'],option:['select','optgroup','datalist']};
   if(contexts[n.tagName])assert.ok(contexts[n.tagName].includes(parent?.tagName),fixture.id+' '+n.tagName+' parent');
   if(n.tagName==='img'){assert.ok(Object.hasOwn(a,'alt'),fixture.id+' alternative');semanticChecks++;}
   if(!fixture.id.endsWith('-starter')&&['input','textarea','select','progress','meter','output'].includes(n.tagName)&&a.type!=='hidden'){
    assert.ok(parent?.tagName==='label'||a['aria-label']||a['aria-labelledby']||nodes.some(x=>x.n.tagName==='label'&&a.id&&x.a.for===a.id),fixture.id+' label '+n.tagName);semanticChecks++;
   }
   if(n.tagName==='button'){assert.ok(['button','submit','reset'].includes(a.type),fixture.id+' explicit button type');semanticChecks++;}
   if(n.tagName==='label'&&a.for)assert.ok(nodes.some(x=>x.a.id===a.for),fixture.id+' unresolved label');
   for(const attr of ['aria-labelledby','aria-describedby','headers'])if(a[attr])for(const id of a[attr].split(/\s+/))assert.ok(nodes.some(x=>x.a.id===id),fixture.id+' unresolved '+attr+' '+id);
   if(n.tagName==='a'&&a.href?.startsWith('#'))assert.ok(nodes.some(x=>x.a.id===a.href.slice(1)),fixture.id+' broken fragment');
  }
 }
 const server=http.createServer((_,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><head><title>Preview corpus</title></head><body></body></html>')});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 const result={browser:'',parserDocuments:sources.length,structuralAndNamingChecks:semanticChecks,previewableExamples:cases.filter(c=>!c.id.endsWith('-solution')).length,exerciseSolutions:cases.filter(c=>c.id.endsWith('-solution')).length,passed:[],limitations:'Parsing, selected semantic relationships and actual sandbox behavior are separate checks; this is not full conformance or WCAG certification. Read-only external behavior is not executed.'};
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});result.browser=browser.version();const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  async function frame(html){
   const source=await page.evaluate(({html,fn,parser,policy})=>new Function('exports','parseWebDocument',`return (${fn})`)({previewPolicy:policy},new Function(`return (${parser})`)())(html,''),{html,fn:previewDocument.toString(),parser:parseWebDocument.toString(),policy:previewPolicy});
   await page.evaluate(source=>{document.querySelector('iframe')?.remove();const f=document.createElement('iframe');f.title='Actual sandbox';f.sandbox='';f.srcdoc=source;document.body.append(f)},source);
   const f=page.frameLocator('iframe');await f.locator('meta[http-equiv="Content-Security-Policy"]').waitFor({state:'attached'});return f;
  }
  const normalize=s=>s.replace(/\s+/g,' ').trim();
  for(const fixture of cases){
   const f=await frame(fixture.html);
   for(const check of fixture.checks){const n=f.locator(check.selector);assert.equal(await n.count(),check.count??1,fixture.id+' count '+check.selector);if(check.count===0)continue;
    if(check.text!==undefined)assert.equal(normalize(await n.first().textContent()),normalize(check.text),fixture.id+' text '+check.selector);
    if(check.attribute)assert.equal(await n.first().getAttribute(check.attribute.name),check.attribute.value,fixture.id+' attribute '+check.selector);
    if(check.visible!==undefined)assert.equal(await n.first().isVisible(),check.visible,fixture.id+' visibility '+check.selector);
   }
   for(const media of await f.locator('audio[preload="metadata"],video').all()){
    if(!await media.locator('source').count()&&!await media.getAttribute('src'))continue;
    const loaded=await media.evaluate(n=>new Promise(resolve=>{if(n.readyState>=1)return resolve({ready:n.readyState,duration:n.duration});n.addEventListener('loadedmetadata',()=>resolve({ready:n.readyState,duration:n.duration}),{once:true});setTimeout(()=>resolve({ready:n.readyState,error:n.error?.code}),4000)}));
    assert.ok(loaded.ready>=1,fixture.id+' real media decode '+JSON.stringify(loaded));
   }
   assert.equal(await page.locator('iframe').getAttribute('sandbox'),'');assert.equal(await page.evaluate(()=>document.querySelector('iframe').contentDocument),null);
   result.passed.push(fixture.id);
  }
  assert.deepEqual(errors,[],'No unexpected corpus browser errors');assert.deepEqual(requests,[],'Preview makes no external requests');
  let f=await frame(HTML_LESSONS.find(l=>l.slug==='details-disclosure').examples[0].code);await f.locator('summary').click();assert.equal(await f.locator('details').evaluate(n=>n.open),true);
  f=await frame(HTML_LESSONS.find(l=>l.slug==='dialog-and-focus').examples[1].code);await f.locator('button[command="show-modal"]').click();assert.equal(await f.locator('dialog').evaluate(n=>n.matches(':modal')),true);await f.locator('dialog button').click();assert.equal(await f.locator('dialog').evaluate(n=>n.open),false);await f.locator('button[command="show-modal"]').click();await page.keyboard.press('Escape');assert.equal(await f.locator('dialog').evaluate(n=>n.open),false);
  f=await frame(HTML_LESSONS.find(l=>l.slug==='popover-controls').examples[0].code);await f.locator('button').click();assert.equal(await f.locator('[popover]').evaluate(n=>n.matches(':popover-open')),true);await page.keyboard.press('Escape');assert.equal(await f.locator('[popover]').evaluate(n=>n.matches(':popover-open')),false);
  f=await frame(HTML_LESSONS.find(l=>l.slug==='labels-names-values').examples[0].code);await f.locator('label').click();assert.equal(await f.locator('input').evaluate(n=>n===n.ownerDocument.activeElement),true);
  f=await frame(HTML_LESSONS.find(l=>l.slug==='constraint-validation').examples[0].code);await f.locator('input').fill('AB123');assert.equal(await f.locator('input').evaluate(n=>n.validity.valid),true);await f.locator('input').fill('AB12');assert.equal(await f.locator('input').evaluate(n=>n.validity.patternMismatch),true);
  f=await frame(HTML_LESSONS.find(l=>l.slug==='checkboxes-radios').examples[1].code);await f.locator('#pm').check();assert.equal(await f.locator('#am').isChecked(),false);
  f=await frame(HTML_LESSONS.find(l=>l.slug==='textarea-buttons').examples[1].code);await f.locator('textarea').fill('Changed');await f.locator('button').click();assert.equal(await f.locator('textarea').inputValue(),'Original');
  result.interactions=['details toggle','modal open/close/Escape','popover toggle/Escape','label focus','valid and invalid pattern','exclusive radios','native form reset'];
  result.success=true;console.log({parserDocuments:result.parserDocuments,semanticChecks,previewableExamples:result.previewableExamples,solutions:result.exerciseSolutions,interactions:result.interactions.length});
 }finally{fs.mkdirSync('test-results/v7.5',{recursive:true});fs.writeFileSync('test-results/v7.5/preview-corpus.json',JSON.stringify(result,null,2));if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error);process.exitCode=1});
