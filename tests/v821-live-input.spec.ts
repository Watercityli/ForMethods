import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import cppWorkerAsset from '../src/lib/cpp-worker-asset.json';
const code = '#include <iostream>\n#include <string>\nint main(){std::string name;std::cout<<"Name: "<<std::flush;std::getline(std::cin,name);int age{};std::cout<<"Age: "<<std::flush;std::cin>>age;std::cout<<"Hello "<<name<<", age "<<age<<"\\n";}';
async function seed(context: BrowserContext, locale = "en", theme = "dark") {
  await context.addInitScript(({ locale, theme }) => {
    if (window !== window.top) return;
    localStorage.setItem("theme", theme);
    localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "cpp", learned: [], saved: [], recent: [] }));
  }, { locale, theme });
}
const editor = (p: Page) => p.locator('.editor-source textarea').first();
async function run(p: Page, source: string) {
  await editor(p).fill(source); await p.locator('.sandbox-toolbar .button.primary').click();
}
async function waiting(p: Page) { await expect(p.locator('.terminal-input')).toBeVisible({ timeout: 120000 }); }
async function submit(p: Page, line: string) { await p.locator('.terminal-input textarea').fill(line); await p.locator('.terminal-input textarea').press('Enter'); }
async function success(p: Page) { await expect(p.locator('.sandbox')).toHaveAttribute('data-status', 'success', { timeout: 120000 }); }

for (const view of [{ locale: 'en', theme: 'dark', width: 1440 }, { locale: 'tr', theme: 'light', width: 390 }]) {
  test(`C++ genuine same-attempt live input, EOF, Stop, Reset and recovery ${view.locale}/${view.width}`, async ({ page, context, baseURL }) => {
    test.setTimeout(180000); await seed(context, view.locale, view.theme); await page.setViewportSize({ width: view.width, height: 900 });
    const errors: string[] = [], assets: string[] = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    context.on('request', r => { if (/cpp-runtime.*\.(gz|wasm)/.test(r.url())) assets.push(r.url()); });
    await page.addInitScript(() => {
      const NativeWorker = window.Worker;
      const proof: { direction: string; data: Record<string, unknown> }[] = [];
      Object.assign(window, { inputProof: proof });
      window.Worker = class extends NativeWorker {
        constructor(url: string | URL, options?: WorkerOptions) { super(url, options); this.addEventListener('message', event => proof.push({ direction: 'received', data: event.data })); }
        postMessage(data: Record<string, unknown>) { proof.push({ direction: 'sent', data }); super.postMessage(data); }
      };
    });
    await page.goto(baseURL + '/cpp/playground');
    await expect(page.locator('.cpp-input')).not.toHaveAttribute('open', '');
    await expect(page.locator('.cpp-input .program-input-badge')).toHaveAttribute('data-mode', 'interactive');
    await run(page, code); await waiting(page);
    await expect(page.locator('.terminal-transcript')).toHaveText('Name: ');
    await submit(page, 'Eren'); await waiting(page); await expect(page.locator('.terminal-transcript')).toContainText('Age: ');
    await expect(page.locator('.terminal-input textarea')).toBeFocused();
    await submit(page, '20'); await success(page); await expect(page.locator('.terminal-transcript')).toContainText('Hello Eren, age 20');
    const proof = await page.evaluate(() => (window as unknown as { inputProof: { direction: string; data: Record<string, unknown> }[] }).inputProof);
    expect(proof.filter(e => e.direction === 'sent' && 'code' in e.data)).toHaveLength(1);
    expect(proof.filter(e => e.data.status === 'compiling')).toHaveLength(1);
    const waits = proof.filter(e => e.data.type === 'waiting'); expect(waits).toHaveLength(2);
    expect(new Set(proof.map(e => e.data.id)).size).toBe(1);
    expect(proof.filter(e => e.data.type === 'result')[0].data.stdout).toBe('Name: Age: Hello Eren, age 20\n');
    await test.info().attach('same-attempt-proof', { body: JSON.stringify(proof, null, 2), contentType: 'application/json' });
    const downloaded = assets.length;
    await run(page, '#include <iostream>\n#include <string>\nint main(){std::string a,b;std::cout<<"First: "<<std::flush;std::getline(std::cin,a);std::cout<<"Again: "<<std::flush;std::getline(std::cin,b);std::cout<<"["<<a<<"]["<<b<<"]";}');
    await waiting(page); await submit(page, 'Çağrı Güneş'); await waiting(page); await submit(page, ''); await success(page);
    await expect(page.locator('.terminal-transcript')).toContainText('[Çağrı Güneş][]');
    await run(page, '#include <iostream>\n#include <string>\nint main(){std::string s;std::cout<<"EOF? "<<std::flush;while(std::getline(std::cin,s))std::cout<<s;std::cout<<"ended";}');
    await waiting(page); await page.locator('.terminal-input button').last().click(); await success(page); await expect(page.locator('.terminal-transcript')).toContainText('EOF? ended');
    await run(page, code); await waiting(page); await page.locator('.sandbox-toolbar .stop').click(); await expect(page.locator('.sandbox')).toHaveAttribute('data-status', 'stopped');
    await page.locator('.sandbox-toolbar .small-button').last().click(); await expect(page.locator('.sandbox')).toHaveAttribute('data-status', 'idle'); await expect(page.locator('.terminal-transcript')).toHaveCount(0);
    await run(page, '#include <iostream>\nint main(){int n{};std::cout<<"Number: "<<std::flush;if(std::cin>>n)std::cout<<n*2;else std::cerr<<"invalid";}'); await waiting(page); await submit(page, '-7'); await success(page); await expect(page.locator('.terminal-transcript')).toContainText('Number: -7\n-14');
    await test.info().attach('terminal', { body:await page.screenshot({fullPage:true}),contentType:'image/png' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await run(page, 'int main(){ syntax error; }'); await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status', 'compile-error'); await expect(page.locator('.cpp-diagnostics')).toContainText('error:');
    // The removed learner control stays covered as an explicit internal deterministic API.
    const internal = await page.evaluate(({url}) => new Promise<{stdout:string;status:string}>((resolve,reject) => {
      const worker = new Worker(url), timer = setTimeout(() => {worker.terminate();reject(Error('internal stdin timeout'));},120000);
      worker.onmessage=({data})=>{if(data.type==='result'){clearTimeout(timer);worker.terminate();resolve(data);}};
      worker.postMessage({id:1,protocol:3,mode:'predefined',stdin:'8\n',code:'#include <iostream>\nint main(){int amount{};std::cin>>amount;std::cout<<amount*2;}'});
    }), {url:baseURL+cppWorkerAsset.path});
    expect(internal.status).toBe('success'); expect(internal.stdout).toBe('16');
    // Stop destroys the compiler Worker, but persistent binary cache must survive it.
    expect(assets.length).toBe(downloaded); expect(errors).toEqual([]);
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem('formethods:v2')!)).learned).toEqual([]);
  });
}

test('C++ input waiting is bounded separately from the unchanged 5s execution budget', async ({ page, context, baseURL }) => {
  await seed(context); await page.clock.install(); await page.goto(baseURL + '/cpp/playground');
  await expect(page.locator('.cpp-input')).not.toHaveAttribute('open', '');
  await run(page, code); await waiting(page); await page.clock.fastForward(6000); await waiting(page);
  await page.clock.fastForward(294001); await expect(page.locator('.cpp-runtime-status')).toHaveAttribute('data-status', 'timeout');
  await expect(page.locator('.cpp-runtime-status')).toContainText('5-minute'); await expect(page.locator('.terminal-input')).not.toBeVisible();
});

test('C++ non-JSPI fallback keeps interactive live input enabled, predefined stdin and Check pass, and C# live input is enabled', async ({ page, context, baseURL }) => {
  await seed(context); await page.addInitScript(() => Object.defineProperty(WebAssembly, 'Suspending', { value: undefined, configurable: true }));
  await page.goto(baseURL + '/cpp/lessons/cin-numbers');
  await expect(page.locator('.cpp-input')).not.toHaveAttribute('open', '');
  await page.locator('.cpp-input > summary').click();
  await expect(page.locator('.input-mode-btn[data-mode="interactive"]')).toBeEnabled();
  await expect(page.locator('.input-mode-btn[data-mode="interactive"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.sandbox-toolbar .button.primary')).toBeEnabled();
  expect(page.workers().length).toBeLessThanOrEqual(1);
  await page.locator('.sandbox-toolbar .button.primary').click();
  await waiting(page); await submit(page, '8'); await success(page);
  await expect(page.locator('.terminal-transcript')).toContainText('16');
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await page.locator('.sandbox-toolbar .button.primary').click();
  await success(page); await expect(page.locator('.cpp-stdout')).toHaveText('16');
  await page.locator('.lesson-practice .button.primary').click();
  await expect(page.locator('.practice-validation button')).toBeEnabled();
  await editor(page).fill('#include <iostream>\nint main(){int a{},b{};std::cin>>a>>b;std::cout<<a+b;}');
  await page.locator('.practice-validation button').click();
  await expect(page.locator('.practice-validation')).toHaveAttribute('data-practice-status','passed',{timeout:120000});
  await expect(page.locator('.terminal-input')).not.toBeVisible();
  await page.goto(baseURL + '/csharp/lessons/console-input'); await expect(page.locator('.program-input')).not.toHaveAttribute('open', '');
  await page.locator('.program-input > summary').click();
  await expect(page.locator('.input-mode-btn[data-mode="interactive"]')).toBeEnabled();
  await expect(page.locator('.input-mode-btn[data-mode="interactive"]')).toHaveAttribute('aria-pressed', 'true');
});

test('C++ lesson example loading and Reset supply sample stdin and allow interactive override', async ({ page, context, baseURL }) => {
  await seed(context); await page.goto(baseURL + '/cpp/lessons/cin-numbers');
  await expect(page.locator('.cpp-input')).not.toHaveAttribute('open', '');
  await expect(page.locator('.example-reference figcaption').first()).toContainText('Sample input');
  await page.locator('.example-tabs button').nth(2).click();
  await page.locator('.cpp-input > summary').click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await expect(page.locator('.cpp-input textarea')).not.toHaveValue('');
  await page.locator('.sandbox-toolbar .button.primary').click(); await success(page); await expect(page.locator('.cpp-stdout')).toContainText('Number:');
  await page.locator('.input-mode-btn[data-mode="interactive"]').click();
  await page.locator('.sandbox-toolbar .button.primary').click(); await waiting(page); await expect(page.locator('.terminal-transcript')).toHaveText('Number: ');
  await submit(page, '5'); await success(page); await expect(page.locator('.terminal-transcript')).toHaveText('Number: 5\n10');
  await page.locator('.example-tabs button').first().click();
  await page.locator('.input-mode-btn[data-mode="predefined"]').click();
  await expect(page.locator('.cpp-input textarea')).toHaveValue('8\n');
  await page.locator('.cpp-input textarea').fill('12');
  await page.locator('.sandbox-toolbar .small-button').last().click();
  await expect(page.locator('.cpp-input textarea')).toHaveValue('8\n');
  await page.locator('.input-mode-btn[data-mode="interactive"]').click();
  await page.locator('.sandbox-toolbar .button.primary').click(); await waiting(page);
  await submit(page, '5'); await success(page); await expect(page.locator('.terminal-transcript')).toHaveText('5\n10');
});
