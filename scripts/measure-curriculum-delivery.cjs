/* eslint-disable @typescript-eslint/no-require-imports -- Standalone production measurement. */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { performance } = require('node:perf_hooks');
const { chromium, expect } = require('@playwright/test');
const base = (process.env.DELIVERY_BASE_URL || 'http://127.0.0.1:3005/formethods').replace(/\/$/, '');
const output = path.resolve(process.env.DELIVERY_OUTPUT || 'test-results/v7.1.3/before.json');
const routes = [
  ['python', 'home', '', ''], ['python', 'learn', '/learn', ''],
  ['python', 'explore', '/explore', 'append'], ['python', 'lesson', '/lessons/programming', ''],
  ['python', 'reference', '/methods/list/append', ''],
  ['javascript', 'home', '/javascript', ''], ['javascript', 'learn', '/javascript/learn', ''],
  ['javascript', 'explore', '/javascript/explore', 'map'],
];
(async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true});
  const report = {base, methodology:'Fresh Chrome contexts, 1440x900 EN/dark. Raw HTML and embedded Flight gzip sizes use the same gzipSync settings; actual HTML encoded response bytes are recorded separately. Flight is part of HTML, not additive. Initial JS is only script[src] declared by the main document, excluding nomodule polyfills. Automatic prefetch resources are separately recorded. Interaction samples include input/click plus two animation frames. Heap is a CDP observation, not a retained-heap guarantee.', pages:[]};
  try {
    for(const [technology,kind,route,query] of routes) {
      const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
      await context.addInitScript(technology=>{
        if(window!==window.top)return;
        localStorage.setItem('formethods:v2',JSON.stringify({locale:'en',programmingLanguage:technology,learned:[],saved:[],recent:[]}));
        localStorage.setItem('theme','dark');
        window.deliveryCLS=0;
        new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.deliveryCLS+=e.value}).observe({type:'layout-shift',buffered:true});
      },technology);
      const page=await context.newPage(), errors=[],bad=[],scripts=new Map(),pending=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
      page.on('response',r=>{
        if(r.status()>=400)bad.push({url:r.url(),status:r.status()});
        if(r.request().resourceType()==='script'&&!scripts.has(r.url())) {
          scripts.set(r.url(),{decoded:0,encoded:0});
          pending.push(r.body().then(async b=>{const s=await r.request().sizes();scripts.set(r.url(),{decoded:b.length,encoded:s.responseBodySize})}).catch(e=>errors.push(e.message)));
        }
      });
      const response=await page.goto(base+route,{waitUntil:'load'}),html=await response.text();
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang','en');
      const hydrationReady=await page.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()});
      await page.waitForLoadState('networkidle');await Promise.all(pending);
      const initialPaths=new Set([...html.matchAll(/<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>/gi)].filter(m=>!/\bnomodule\b/i.test(m[1]+m[3])).map(m=>new URL(m[2].replaceAll('&amp;','&'),base).pathname));
      const initial=[...scripts].filter(([u])=>initialPaths.has(new URL(u).pathname)),prefetched=[...scripts].filter(([u])=>!initialPaths.has(new URL(u).pathname));
      const flight=(html.match(/<script>self\.__next_f\.push[\s\S]*?<\/script>/g)||[]).join('');
      const cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');
      const heap=(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize')?.value;
      const metrics=await page.evaluate(()=>({cls:window.deliveryCLS,dom:document.querySelectorAll('*').length,overflow:document.documentElement.scrollWidth>innerWidth,resources:performance.getEntriesByType('resource').map(r=>({path:new URL(r.name).pathname,transferred:r.transferSize,decoded:r.decodedBodySize,type:r.initiatorType}))}));
      let search=null,timeline=null,navigation=null;
      if(kind==='explore') {
        const input=page.locator('.home-search input'),samples=[];
        for(let i=0;i<3;i++){await input.fill('');const start=performance.now();await input.fill(query);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));samples.push(performance.now()-start)}
        const first=await page.locator('.method-card').first().getAttribute('href');
        await input.fill('');const button=page.locator('.filter-row button').nth(1),start=performance.now();await button.click();await expect(button).toHaveAttribute('aria-pressed','true');await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        search={query,samples,medianMs:[...samples].sort((a,b)=>a-b)[1],first,categoryMs:performance.now()-start};
      }
      if(kind==='learn') {
        const row=page.locator('.learning-section').nth(1),start=performance.now();await row.locator('summary').click();await expect(row).toHaveAttribute('open','');await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        timeline={expandMs:performance.now()-start,rows:await page.locator('.learning-step').count()};
      }
      if(kind==='home') {
        const start=performance.now(),timeOrigin=await page.evaluate(()=>performance.timeOrigin);
        await page.locator('.section-heading a').first().click();await expect(page.locator('.learning-step').first()).toBeVisible();
        navigation={homeToLearnMs:performance.now()-start,clientNavigation:timeOrigin===await page.evaluate(()=>performance.timeOrigin)};
      }
      const row={technology,kind,route,status:response.status(),htmlRaw:Buffer.byteLength(html),htmlGzip:zlib.gzipSync(html).length,htmlEncoded:(await response.request().sizes()).responseBodySize,htmlEncoding:response.headers()['content-encoding']??'identity',flightRaw:Buffer.byteLength(flight),flightGzip:zlib.gzipSync(flight).length,initialJsDecoded:initial.reduce((n,[,s])=>n+s.decoded,0),initialJsEncoded:initial.reduce((n,[,s])=>n+s.encoded,0),prefetchedJsDecoded:prefetched.reduce((n,[,s])=>n+s.decoded,0),initialScriptPaths:[...initialPaths],hydrationReadyMs:hydrationReady,heapBytes:heap,...metrics,search,timeline,navigation,errors,bad};
      report.pages.push(row);fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2));
      console.log(`${technology}/${kind}: HTML ${row.htmlRaw}/${row.htmlGzip} gzip; Flight ${row.flightRaw}; JS ${row.initialJsDecoded}; heap ${heap}`);
      expect(errors).toEqual([]);expect(bad).toEqual([]);expect(metrics.overflow).toBe(false);
      await context.close();
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
