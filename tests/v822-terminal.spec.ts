import { test, expect, type Page, type Worker } from '@playwright/test';
import cppWorkerAsset from '../src/lib/cpp-worker-asset.json';

const numeric = `#include <iostream>

int main() {
    int sayi = 0;

    std::cout << "Sayi giriniz: " << std::flush;

    if (!(std::cin >> sayi)) {
        std::cout << "Gecerli bir sayi girilmedi.\\n";
        return 1;
    }

    std::cout << "Sonuc: " << sayi * 2 << '\\n';
    return 0;
}`;
const multiple = '#include <iostream>\n#include <string>\nint main(){std::string name;int age{};std::cout<<"Name: "<<std::flush;std::getline(std::cin,name);std::cout<<"Age: "<<std::flush;std::cin>>age;std::cout<<"Hello "<<name<<", age "<<age<<"\\n";}';
declare const activeInput: { id:number; request:number };
declare const toolchain: { runtime: { lastBuildKey:string } };
async function typeSource(page: Page, source: string) {
  const editor = page.locator('.editor-source textarea').first();
  await editor.fill(source);
  await expect(editor).toHaveValue(source);
}
async function state(worker: Worker) {
  // Inspect the actual compiler's buffer and suspended runtime, no Worker shim.
  return worker.evaluate(() => {
    return { id:activeInput.id, request:activeInput.request, code:JSON.parse(toolchain.runtime.lastBuildKey).code };
  });
}
test('V8.2.2 ordinary Run: native Worker, exact visible/compiler source, same-execution multi-input and cache reuse', async ({ page, context, baseURL }, info) => {
  test.setTimeout(240000);
  await context.addInitScript(() => localStorage.setItem('formethods:v2', JSON.stringify({ locale:'en', programmingLanguage:'cpp', learned:[], saved:[], recent:[] })));
  const assets:string[] = [], errors:string[] = [];
  page.on('request', r => { if (/cpp-runtime.*\.(gz|wasm)/.test(r.url())) assets.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if(r.status()>=400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(baseURL + '/cpp/playground');
  await expect(page.locator('.cpp-input')).not.toHaveAttribute('open','');
  await typeSource(page, numeric);
  await info.attach('actual-typed-source-before-run', { body:await page.locator('.editor-source textarea').screenshot({caret:'initial'}),contentType:'image/png' });
  const start = Date.now();
  await page.locator('.sandbox-toolbar .button.primary').click();
  await expect(page.locator('.terminal-input')).toBeVisible({timeout:120000});
  await expect(page.locator('.terminal-transcript')).toHaveText('Sayi giriniz: ');
  const worker = page.workers().find(w => w.url().endsWith(cppWorkerAsset.path))!;
  expect(worker).toBeTruthy();
  const coldMs = Date.now() - start, first = await state(worker);
  expect(first.code).toBe(numeric);
  const submit = Date.now();
  await page.locator('.terminal-input textarea').focus(); await page.keyboard.type('5'); await page.keyboard.press('Enter');
  await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status','success');
  await expect(page.locator('.terminal-transcript')).toHaveText('Sayi giriniz: 5\nSonuc: 10\n');
  await expect(page.locator('.cpp-timings')).toContainText('Exit code: 0');
  const inputMs = Date.now() - submit, downloads = assets.length;
  await typeSource(page, multiple); const warmStart = Date.now();
  await page.locator('.sandbox-toolbar .button.primary').click();
  await expect(page.locator('.terminal-input')).toBeVisible();
  const a = await state(worker); expect(a.code).toBe(multiple); expect(a.id).not.toBe(first.id);
  await page.locator('.terminal-input textarea').focus(); await page.keyboard.type('Eren'); await page.keyboard.press('Enter');
  await expect(page.locator('.terminal-transcript')).toContainText('Age: ');
  await expect(page.locator('.terminal-input')).toBeVisible();
  const b = await state(worker); expect(b.id).toBe(a.id); expect(b.request).toBe(a.request + 1); expect(b.code).toBe(a.code);
  expect(page.workers().filter(w => w.url().includes('cpp-worker'))).toEqual([worker]);
  await page.keyboard.type('20'); await page.keyboard.press('Enter');
  await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status','success');
  await expect(page.locator('.terminal-transcript')).toContainText('Hello Eren, age 20');
  expect(assets.length).toBe(downloads); expect(errors).toEqual([]);
  await info.attach('native-compiler-proof', { body:JSON.stringify({worker:worker.url(),first,a,b,coldMs,inputMs,warmMs:Date.now()-warmStart,binaryRequests:assets,warmBinaryRequests:assets.length-downloads},null,2),contentType:'application/json' });
});

test('V8.2.2 stale Worker protocol cannot report live EOF as a valid result', async ({ page, baseURL }) => {
  // Explicit fault injection: the real-cache regression runs separately with an
  // archived full Worker and Chromium HTTP cache, without replacing Worker APIs.
  await page.route('**' + cppWorkerAsset.path, route => route.fulfill({contentType:'application/javascript',body:'onmessage=({data})=>postMessage({id:data.id,type:"result",status:"runtime-error",stdout:"Sayi giriniz: Gecerli bir sayi girilmedi.",stderr:"",exitCode:1});'}));
  await page.goto(baseURL + '/cpp/playground'); await typeSource(page,numeric);
  await page.locator('.sandbox-toolbar .button.primary').click();
  await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status','load-error');
  await expect(page.locator('.cpp-runtime-error')).toContainText('no result was accepted');
  await expect(page.locator('.terminal-transcript')).toHaveCount(0);
  await expect(page.locator('.output-content')).not.toContainText('Gecerli bir sayi girilmedi.');
});
