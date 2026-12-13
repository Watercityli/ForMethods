/* eslint-disable @typescript-eslint/no-require-imports -- Real production browser smoke. */
const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const origin = process.env.SMOKE_ORIGIN || 'http://localhost:3005';
const base = `${origin.replace(/\/$/, '')}/formethods`;
async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addInitScript(() => {
    window.csharpTelemetry = [];
    const Native = window.Worker;
    window.Worker = class extends Native {
      constructor(url, options) {
        super(url, options);
        if (String(url).includes('csharp-worker.js')) {
          const started = performance.now();
          this.addEventListener('message', ({ data }) => window.csharpTelemetry.push({ ...data, ms: Math.round(performance.now() - started) }));
        }
      }
    };
  });
  const page = await context.newPage();
  const results = [], requests = [], failures = [], errors = [], csharpTelemetry = [], network = [], pendingSizes = [];
  context.on('request', req => requests.push(req.url()));
  context.on('requestfinished', req => {
    if (!/csharp-runtime|cpp-runtime/.test(req.url())) return;
    pendingSizes.push((async () => {
      network.push({ url: req.url(), timing: req.timing(), sizes: await req.sizes() });
      console.log(`Asset finished: ${req.url()}`);
    })().catch(error => network.push({ url: req.url(), error: error.message })));
  });
  context.on('requestfailed', req => network.push({ url: req.url(), failure: req.failure() }));
  context.on('response', response => { if (response.status() >= 400) failures.push({ status: response.status(), url: response.url() }); });
  page.on('pageerror', error => errors.push(error.message));
  const outputDirectory = path.resolve('test-results/v5-smoke');
  fs.mkdirSync(outputDirectory, { recursive: true });
  try {
    for (const [route, label] of [['', 'Python'], ['/cpp', 'C++'], ['/javascript', 'JavaScript'], ['/csharp', 'C#']]) {
      const response = await page.goto(`${base}${route}`);
      expect(response.status()).toBe(200);
      await expect(page.getByRole('button', { name: `Technology: ${label}`, exact: true })).toBeVisible();
      results.push({ route, status: response.status() });
      for (const section of ['explore', 'learn', 'compare']) {
        const response = await page.goto(`${base}${route}/${section}`);
        expect(response.status()).toBe(200);
        await expect(page.locator('h1')).toBeVisible();
        if (section === 'explore') {
          await page.locator('.programming-trigger').click();
          await expect(page.getByRole('menu')).toBeVisible();
          await page.keyboard.press('Escape');
          const search = page.getByRole('textbox').first();
          await search.fill('v5-nonexistent-api-987654');
          const empty = page.locator(route ? '.cpp-empty' : '.empty-state');
          await expect(empty).toBeVisible();
          await search.fill(route === '/csharp' ? 'TryGetValue' : route === '/cpp' ? 'push_back' : route === '/javascript' ? 'fromEntries' : 'append');
          await expect(empty).toHaveCount(0);
          await expect(page.locator('main')).toContainText(route === '/csharp' ? 'TryGetValue' : route === '/cpp' ? 'push_back' : route === '/javascript' ? 'fromEntries' : 'append');
        }
        results.push({ route: `${route}/${section}`, status: response.status() });
      }
      const detail = { '': '/methods/list/append', '/cpp': '/vector/push_back', '/javascript': '/object/fromEntries', '/csharp': '/dictionary/TryGetValue' }[route];
      const detailResponse = await page.goto(`${base}${route}${detail}`);
      expect(detailResponse.status()).toBe(200);
      await expect(page.locator('h1')).toBeVisible();
      results.push({ route: route + detail, status: detailResponse.status() });
    }
    for (const language of ['python', 'javascript', 'csharp', 'cpp']) {
      try {
        await page.goto(`${base}${language === 'python' ? '' : '/' + language}/playground`);
        await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('formethods:v2') || 'null')?.programmingLanguage)).toBe(language);
        await page.locator('.programming-trigger').click(); await expect(page.getByRole('menu')).toBeVisible(); await page.keyboard.press('Escape');
        const spec = {
          python: { name: 'Python source code', code: 'print("V5 Python")', selector: '.output-content', expected: 'V5 Python' },
          javascript: { name: 'JavaScript code', code: 'console.log(await Promise.resolve("V5 JavaScript"));', selector: '.output-content', expected: 'V5 JavaScript' },
          csharp: { name: 'C# code', code: 'await Task.Delay(100); Console.WriteLine("V5 C#");', selector: '[data-stream="stdout"]', expected: 'V5 C#' },
          cpp: { name: 'C++ code', code: '#include <iostream>\nint main(){ std::cout << "V5 C++"; }', selector: '.cpp-stdout', expected: 'V5 C++' },
        }[language];
        const editor = page.getByRole('textbox', { name: spec.name, exact: true });
        if (language === 'cpp') { await page.getByRole('button', { name: 'map', exact: true }).click(); await expect(editor).toHaveValue(/std::map/); }
        if (language === 'csharp') { await page.getByRole('button', { name: 'Dictionary<TKey,TValue>.TryGetValue()', exact: true }).click(); await expect(editor).toHaveValue(/TryGetValue/); }
        await editor.fill(spec.code);
        for (const run of (['cpp', 'csharp'].includes(language) ? ['cold', 'warm', 'warm-again'] : ['run'])) {
          const started = Date.now();
          await page.getByRole('button', { name: 'Run code', exact: true }).click();
          if (['csharp', 'cpp'].includes(language)) {
            const state = page.locator(language === 'csharp' ? '.csharp-sandbox' : '.cpp-runtime-status');
            await expect(state).toHaveAttribute('data-status', /^(success|error|timeout)$/, { timeout: 120000 });
            await expect(state).toHaveAttribute('data-status', 'success');
          }
          if (language === 'javascript') await expect(page.locator('.javascript-sandbox')).toHaveAttribute('data-status', 'success');
          await expect(page.locator(spec.selector)).toContainText(spec.expected, { timeout: 90000 });
          results.push({ language, run, elapsedMs: Date.now() - started, output: await page.locator(spec.selector).innerText() });
          console.log(`${language} ${run}: ${Date.now() - started} ms`);
        }
        if (language === 'csharp') csharpTelemetry.push(...await page.evaluate(() => window.csharpTelemetry));
      } catch (error) {
        results.push({ language, failure: error.message });
        if (language === 'csharp') csharpTelemetry.push(...await page.evaluate(() => window.csharpTelemetry));
        await page.screenshot({ path: path.join(outputDirectory, `${language}-failure.png`), fullPage: true });
      }
    }
    const worker = await context.request.get(`${base}/csharp-worker.js`);
    const asset = await context.request.get(`${base}/csharp-runtime/v1/manifest.json`);
    expect(worker.status()).toBe(200); expect(asset.status()).toBe(200);
    expect(worker.headers()['content-security-policy']).toContain("worker-src 'none'");
    expect(asset.headers()['cache-control']).toContain('immutable');
    const edge = url => new URL(url).hostname === 'static.cloudflareinsights.com' || new URL(url).pathname.startsWith('/cdn-cgi/');
    const escaped = requests.filter(url => /^https?:/.test(url) && !(new URL(url).origin === new URL(base).origin && (new URL(url).pathname === '/formethods' || new URL(url).pathname.startsWith('/formethods/'))) && !edge(url));
    await Promise.all(pendingSizes);
    const report = { origin, timestamp: new Date().toISOString(), results, csharpTelemetry, network, errors, failures: failures.filter(item => !edge(item.url)), escaped, edgeRequests: requests.filter(edge), csharpCsp: worker.headers()['content-security-policy'] };
    fs.writeFileSync(path.join(outputDirectory, 'report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    expect(results.filter(item => item.failure)).toEqual([]); expect(errors).toEqual([]); expect(report.failures).toEqual([]); expect(escaped).toEqual([]);
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
