/* eslint-disable @typescript-eslint/no-require-imports -- Deterministic real-browser checks through the unchanged sandbox policy. */
require('./curriculum-loader.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),postcss=require('postcss');
const {chromium,expect}=require('@playwright/test');
const {CSS_LESSONS}=require('../src/curriculum/lessons/css.ts');
const {previewDocument,parseWebDocument,previewPolicy}=require('../src/lib/web-preview.ts');
async function main(){
 const parse5=await import('parse5'),sources=[],cases=[];
 for(const l of CSS_LESSONS){for(const ex of l.examples){const fixture={id:ex.id,html:ex.html,css:ex.css,checks:ex.previewChecks};sources.push(fixture);if(ex.executable)cases.push(fixture);}
  if(l.practice){sources.push({id:l.slug+'-starter',html:l.practice.html,css:l.practice.code});const solution={id:l.slug+'-solution',html:l.practice.html,css:l.practice.solution,checks:l.practice.previewChecks};sources.push(solution);cases.push(solution);}}
 let semanticChecks=0;
 for(const fixture of sources){
  postcss.parse(fixture.css,{from:fixture.id});
  const errors=[],tree=parse5.parse(/^\s*<!doctype/i.test(fixture.html)?fixture.html:'<!doctype html>'+fixture.html,{onParseError:e=>errors.push(e.code)});
  assert.deepEqual(errors,[],fixture.id+' HTML parse errors');const nodes=[];
  function walk(n,parent){if(n.tagName)nodes.push({n,parent,a:Object.fromEntries((n.attrs??[]).map(a=>[a.name,a.value]))});for(const child of n.childNodes??[])walk(child,n);if(n.content)walk(n.content,n);}
  walk(tree,null);const ids=new Set();
  for(const {n,parent,a}of nodes){
   if(a.id){assert.ok(!ids.has(a.id),fixture.id+' duplicate id');ids.add(a.id);}
   if(n.tagName==='img'){assert.ok(Object.hasOwn(a,'alt'),fixture.id+' image alternative');semanticChecks++;}
   if(['input','textarea','select'].includes(n.tagName)&&a.type!=='hidden'){assert.ok(parent?.tagName==='label'||a['aria-label']||a['aria-labelledby']||nodes.some(x=>x.n.tagName==='label'&&a.id&&x.a.for===a.id),fixture.id+' named control');semanticChecks++;}
   if(n.tagName==='button'){assert.ok(['button','submit','reset'].includes(a.type),fixture.id+' explicit button type');semanticChecks++;}
   if(n.tagName==='label'&&a.for)assert.ok(nodes.some(x=>x.a.id===a.for),fixture.id+' label reference');
   for(const attr of ['aria-labelledby','aria-describedby'])if(a[attr])for(const id of a[attr].split(/\s+/))assert.ok(nodes.some(x=>x.a.id===id),fixture.id+' '+attr);
   if(n.tagName==='a'&&a.href?.startsWith('#'))assert.ok(nodes.some(x=>x.a.id===a.href.slice(1)),fixture.id+' fragment reference');
  }
 }
 const server=http.createServer((_,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><html><head><title>CSS sandbox verification</title></head><body></body></html>')});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 const result={browser:'',parserDocuments:sources.length,semanticChecks,previewableExamples:cases.filter(c=>!c.id.endsWith('-solution')).length,exerciseSolutions:cases.filter(c=>c.id.endsWith('-solution')).length,passed:[],failed:[],interactions:[],limitations:'Parsing is separate from computed style, geometry and interaction checks. These checks are not full CSS conformance, WCAG certification or performance benchmarks. Host-only examples are not executed.'};
 try{
  browser=await chromium.launch({channel:'chrome',headless:true});result.browser=browser.version();const page=await browser.newPage({viewport:{width:1000,height:800},colorScheme:'light',reducedMotion:'reduce'});page.setDefaultTimeout(10000);await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  async function frame(fixture,width=640,height=360){
   const source=await page.evaluate(({html,css,fn,parser,policy})=>new Function('exports','parseWebDocument',`return (${fn})`)({previewPolicy:policy},new Function(`return (${parser})`)())(html,css),{html:fixture.html,css:fixture.css,fn:previewDocument.toString(),parser:parseWebDocument.toString(),policy:previewPolicy});
   await page.evaluate(({source,width,height})=>{document.querySelector('iframe')?.remove();const f=document.createElement('iframe');f.title='Actual CSS sandbox';f.sandbox='';f.referrerPolicy='no-referrer';f.style.cssText=`width:${width}px;height:${height}px;border:0;`;f.srcdoc=source;document.body.append(f)},{source,width,height});
   const f=page.frameLocator('iframe');await f.locator('meta[http-equiv="Content-Security-Policy"]').waitFor({state:'attached'});return f;
  }
  const normalize=s=>s.replace(/\s+/g,' ').trim();let assertions=0;
  for(const fixture of cases){
   try{const f=await frame(fixture);
    for(const check of fixture.checks){const nodes=f.locator(check.selector);assert.equal(await nodes.count(),check.count??1,fixture.id+' count '+check.selector);if(check.count===0)continue;
     for(const n of await nodes.all()){
      if(check.text!==undefined)assert.equal(normalize(await n.textContent()),normalize(check.text),fixture.id+' text '+check.selector);
      if(check.attribute){const expected=check.attribute.name==='href'&&check.attribute.value.startsWith('#')?'about:srcdoc'+check.attribute.value:check.attribute.value;assert.equal(await n.getAttribute(check.attribute.name),expected,fixture.id+' attribute '+check.selector);}
      if(check.visible!==undefined)assert.equal(await n.isVisible(),check.visible,fixture.id+' visibility '+check.selector);
      if(check.computed){const actual=await n.evaluate((n,{keys,pseudo})=>Object.fromEntries(keys.map(k=>[k,getComputedStyle(n,pseudo??null).getPropertyValue(k)])),{keys:Object.keys(check.computed),pseudo:check.pseudo});const normAlign=(prop,val)=>/^(?:align|justify)-/.test(prop)?val.replace(/\bflow-(start|end)\b/g,'flex-$1'):val;for(const [property,expected]of Object.entries(check.computed)){assertions++;if(typeof expected==='string')assert.equal(normAlign(property,actual[property]),normAlign(property,expected),fixture.id+' '+check.selector+(check.pseudo??'')+' '+property);else assert.ok(normAlign(property,actual[property]).includes(expected.includes),fixture.id+' '+property+' '+actual[property]);}}
      if(check.rect){const actual=await n.evaluate(n=>{const r=n.getBoundingClientRect();return{width:r.width,height:r.height}});for(const [key,value]of Object.entries(check.rect)){assertions++;assert.ok(Math.abs(actual[key]-value)<0.6,fixture.id+' '+check.selector+' '+key+': '+actual[key]+' != '+value);}}
      if(check.gapFrom){const value=await n.evaluate((n,gap)=>{const r=n.getBoundingClientRect(),other=n.ownerDocument.querySelector(gap.selector).getBoundingClientRect();return gap.axis==='x'?r.left-other.right:r.top-other.bottom},check.gapFrom);assertions++;assert.ok(Math.abs(value-check.gapFrom.value)<0.6,fixture.id+' gap '+value+' != '+check.gapFrom.value);}
     }
    }
    assert.equal(await page.locator('iframe').getAttribute('sandbox'),'');assert.equal(await page.evaluate(()=>document.querySelector('iframe').contentDocument),null);result.passed.push(fixture.id);
   }catch(error){result.failed.push({id:fixture.id,error:error.message});console.error(fixture.id+': '+error.message);}
  }
  result.computedAndGeometryAssertions=assertions;console.log('Corpus complete',result.passed.length,'passed,',result.failed.length,'failed');
  function sample(slug,index=0){return CSS_LESSONS.find(l=>l.slug===slug).examples[index];}
  async function columns(f){return f.locator('.demo').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length);}
  for(const width of [400,800]){let f=await frame(sample('media-mobile-first'),width);assert.equal(await columns(f),width<480?1:3);f=await frame(sample('container-size'),width);assert.equal(await columns(f),width<416?1:2);}
  result.interactions.push('400/800px media and actual container-size breakpoints');
  let layout=await frame(sample('sticky-fixed'));await layout.locator('.scroller').evaluate(n=>{n.scrollTop=100});
  assert.ok(await layout.locator('.sticky').evaluate(n=>{const host=n.parentElement.getBoundingClientRect();return Math.abs(n.getBoundingClientRect().top-host.top-1)<0.6}),'Sticky remains at scrollport top after real scrolling');
  layout=await frame(sample('overflow-scroll'));assert.ok(await layout.locator('.demo').evaluate(n=>{n.scrollTop=40;n.scrollLeft=60;return n.scrollTop===40&&n.scrollLeft===60}),'Overflow really scrolls on both axes');
  layout=await frame(sample('stacking-isolation'));assert.equal(await layout.locator('.sibling').evaluate(n=>{const r=n.getBoundingClientRect();return n.ownerDocument.elementFromPoint(r.left+10,r.top+10).className}),'sibling','Child z-index 9999 stays below the sibling context');
  result.interactions.push('real sticky scrolling, two-axis overflow and stacking-context hit testing');
  console.log('Interactive state checks');let f=await frame(sample('interactive-selectors'));const interactiveInputs=f.locator('input');if(await interactiveInputs.count()){await interactiveInputs.first().focus();assert.equal(await interactiveInputs.first().evaluate(n=>n===n.ownerDocument.activeElement),true);}
  f=await frame(sample('validation-states'));await f.locator('input').fill('name@example.test');assert.equal(await f.locator('input').evaluate(n=>getComputedStyle(n).borderTopColor),'rgb(0, 0, 128)');
  f=await frame(sample('control-styling',1));await f.locator('input').uncheck();assert.equal(await f.locator('input').isChecked(),false);result.interactions.push('native validity change and checked control behavior');
  f=await frame(sample('focus-forced-colors'));await f.locator('button').focus();assert.equal(await f.locator('button').evaluate(n=>getComputedStyle(n).outlineWidth),'3px');assert.equal(await f.locator('.group').evaluate(n=>getComputedStyle(n).borderTopColor),'rgb(0, 0, 128)');
  f=await frame(sample('transitions-states'));await f.locator('button').hover();assert.equal(await f.locator('button').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 255, 224)');result.interactions.push('focus-visible, focus-within and hover computed feedback');
  await page.emulateMedia({forcedColors:'active'});f=await frame(sample('focus-forced-colors',1));await f.locator('button').focus();assert.equal(await f.locator('button').evaluate(n=>({outline:getComputedStyle(n).outlineWidth,border:getComputedStyle(n).borderTopWidth})).then(x=>x.outline),'3px');await page.emulateMedia({forcedColors:'none'});result.interactions.push('forced-colors focus outline');
  for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});f=await frame(sample('light-dark-theme'));assert.equal(await f.locator('.demo').evaluate(n=>getComputedStyle(n).color),scheme==='light'?'rgb(23, 59, 48)':'rgb(241, 255, 248)');}await page.emulateMedia({colorScheme:'light'});result.interactions.push('real light/dark media preference colors');
  // Poll from the parent harness: asynchronous script callbacks inside this
  // script-disabled sandbox must not be needed to observe native CSS effects.
  console.log('Actual animation checks');await page.emulateMedia({reducedMotion:'no-preference'});f=await frame(sample('keyframes-timing'));const timing=await f.locator('.demo').evaluate(n=>n.getAnimations().map(a=>a.effect.getTiming()));assert.equal(timing.length,1);assert.equal(timing[0].duration,300);assert.equal(timing[0].iterations,1);await expect.poll(()=>f.locator('.demo').evaluate(n=>getComputedStyle(n).opacity),{timeout:3000}).toBe('1');
  f=await frame(sample('scroll-view-transitions'));await page.waitForTimeout(100);const start=await f.locator('.progress').evaluate(n=>getComputedStyle(n).transform);await f.locator('.scroll').evaluate(n=>{n.scrollTop=n.scrollHeight-n.clientHeight});await expect.poll(()=>f.locator('.progress').evaluate(n=>getComputedStyle(n).transform),{timeout:3000}).not.toBe(start);
  await page.emulateMedia({reducedMotion:'reduce'});f=await frame(sample('keyframes-timing'));assert.equal(await f.locator('.demo').evaluate(n=>n.getAnimations().length),0);result.interactions.push('finite animation timing/completion, real scroll-linked transform, reduced-motion alternative');
  assert.deepEqual(errors,[],'No unexpected corpus browser errors');assert.deepEqual(requests,[],'No external preview requests');assert.deepEqual(result.failed,[],'Every declared visual expectation must pass');
  result.success=true;console.log({documents:sources.length,examples:result.previewableExamples,solutions:result.exerciseSolutions,assertions,interactions:result.interactions,failures:result.failed.length});
 }finally{fs.mkdirSync('test-results/v7.6',{recursive:true});fs.writeFileSync('test-results/v7.6/preview-corpus.json',JSON.stringify(result,null,2));if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error);process.exitCode=1});
