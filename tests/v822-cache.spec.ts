import { test, expect } from '@playwright/test';
import { createServer, get } from 'node:http';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import cppWorkerAsset from '../src/lib/cpp-worker-asset.json';

test('V8.2.2 cached real V8.2 Worker cannot shadow the live-input release', async ({ page, baseURL }, info) => {
  test.setTimeout(150000);
  // Archived actual pre-JSPI Worker, matching the V8.2/V8.2.1 baseline hash.
  // This test uses real Chromium HTTP cache and native Worker, not route mocks.
  const legacy = readFileSync('tests/fixtures/cpp-worker-v82.js');
  expect(createHash('sha256').update(legacy).digest('hex')).toBe('0399fb5c6c6dfc0de0ef6c114f7c325c00df9ee9859acda2ac6f76a335307f81');
  const base = new URL(baseURL!), path = base.pathname.replace(/\/$/,'');
  let stableRequests=0, versionedRequests=0;
  const server = createServer((req,res) => {
    if(req.url==='/probe'){res.setHeader('Content-Type','text/html');res.end('<link rel="icon" href="data:,"><title>Worker cache regression</title>');return;}
    if(req.url===path+'/cpp-worker.js'){stableRequests++;res.setHeader('Content-Type','application/javascript');res.setHeader('Cache-Control','public, max-age=14400');res.end(legacy);return;}
    if(req.url===path+cppWorkerAsset.path)versionedRequests++;
    const upstream=get(base.origin+req.url,{headers:req.headers},r=>{res.writeHead(r.statusCode!,r.headers);r.pipe(res);});
    upstream.on('error',e=>{res.statusCode=502;res.end(String(e));});
  });
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address=server.address(); if(!address||typeof address==='string')throw Error('No probe port');
  const origin=`http://127.0.0.1:${address.port}`;
  try {
    await page.goto(origin+'/probe');
    await page.evaluate(async url=>{const w=new Worker(url);await new Promise<void>((resolve,reject)=>{w.onerror=reject;setTimeout(resolve,500);});w.terminate();},path+'/cpp-worker.js');
    expect(stableRequests).toBe(1);
    // The old URL stays cached for four hours, as observed on public delivery.
    await page.goto(origin+path+'/cpp/playground');
    await expect(page.locator('.cpp-input')).not.toHaveAttribute('open','');
    const editor=page.locator('.editor-source textarea');
    await expect(editor).toBeEditable();await editor.focus();await page.keyboard.press('Control+A');
    await page.keyboard.type('#include <iostream>\nint main(){int n{};std::cout<<"Sayi giriniz: "<<std::flush;if(!(std::cin>>n)){std::cout<<"Gecerli bir sayi girilmedi.";return 1;}std::cout<<"Sonuc: "<<n*2;}',{delay:1});
    await page.locator('.sandbox-toolbar .button.primary').click();
    await expect(page.locator('.terminal-input')).toBeVisible({timeout:120000});
    await expect(page.locator('.terminal-transcript')).toHaveText('Sayi giriniz: ');
    await page.locator('.terminal-input textarea').focus();await page.keyboard.type('5');await page.keyboard.press('Enter');
    await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status','success');
    await expect(page.locator('.terminal-transcript')).toContainText('Sonuc: 10');
    expect(stableRequests).toBe(1);expect(versionedRequests).toBe(1);
    await info.attach('actual-http-cache-transition', {body:JSON.stringify({legacyHash:createHash('sha256').update(legacy).digest('hex'),cachedStableRequests:stableRequests,newVersionedRequests:versionedRequests,newWorker:cppWorkerAsset.path,output:await page.locator('.terminal-transcript').innerText()},null,2),contentType:'application/json'});
  } finally { server.closeAllConnections(); await new Promise<void>(resolve=>server.close(()=>resolve())); }
});
