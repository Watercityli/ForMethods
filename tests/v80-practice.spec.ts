import { test, expect, type Page, type BrowserContext } from "@playwright/test";
async function seed(context: BrowserContext, locale = "en", theme = "dark") {
  await context.addInitScript(({ locale, theme }) => {
    if (window !== window.top || localStorage.getItem("formethods:v2")) return;
    localStorage.setItem("theme", theme);
    localStorage.setItem("formethods:v2", JSON.stringify({ locale, programmingLanguage: "python", learned: [], saved: [], recent: [] }));
  }, { locale, theme });
}
const status = (page: Page) => page.locator(".practice-validation");
async function open(page: Page, base: string, route: string) {
  await page.goto(base + route);
  await page.locator(".lesson-practice > .challenge > .button.primary").click();
  await expect(status(page)).toHaveAttribute("data-practice-status", "not-attempted");
}
async function check(page: Page, code: string, expected: string, selector = ".editor-panel textarea") {
  await page.locator(selector).first().fill(code);
  await status(page).getByRole("button", { name: /Check solution|Çözümü kontrol et/ }).click();
  await expect.poll(() => status(page).getAttribute("data-practice-status"), { timeout: 180000 }).toMatch(/^(passed|failed|execution-error|cancelled|unsupported)$/);
  if (process.env.TRACE_PRACTICE) console.log(page.url(), await status(page).getAttribute('data-practice-status'), (await page.locator('.output-content').innerText()).slice(0,1500));
  await expect(status(page)).toHaveAttribute("data-practice-status", expected);
  if (expected === "passed") { await expect(status(page)).toContainText(/Practice completed!|Alıştırma tamamlandı!/); await expect(page.locator('.output-content')).not.toContainText('ForMethods-check:'); }
}
function errors(page: Page) {
  const entries: string[] = [];
  page.on("pageerror", e => entries.push(e.message));
  page.on("response", r => { if (r.status() >= 400) entries.push(`${r.status()} ${r.url()}`); });
  return entries;
}
test("Python: real CRLF regression, two alternatives, wrong order, formatting and exceptions", async ({ page, context, baseURL }) => {
  test.setTimeout(180000); await seed(context); const issues = errors(page);
  await open(page, baseURL!, "/lessons/source-and-execution");
  await check(page, 'print("Open")\nprint("Read")\nprint("Close")', "passed");
  await check(page, 'print("Open\\r\\nRead\\r\\nClose")', "passed");
  await check(page, 'print("Open\\nClose\\nRead")', "failed");
  await check(page, 'print(" Open\\nRead\\nClose")', "failed");
  await check(page, 'print("Open\\nRead\\nClose ", end="")', "failed");
  await check(page, 'print("Open\\nRead\\nClose")\nraise ValueError("after stdout")', "execution-error");
  await expect(page.locator(".completion-panel button")).toHaveAttribute("aria-pressed", "false");
  expect(issues).toEqual([]);
});
test("Python: executed print arguments and function behavior, not comments, dead code or hardcoded output", async ({ page, context, baseURL }) => {
  test.setTimeout(180000); await seed(context);
  await open(page, baseURL!, "/lessons/first-program");
  await check(page, 'print("Books:", 4)', "passed");
  await check(page, 'label = "Books:"\ncount = 2 + 2\nprint(label, count)', "passed");
  await check(page, '# print("Books:", 4)\nif False: print("Books:", 4)\nprint("Books: 4")', "failed");
  await open(page, baseURL!, "/lessons/defining-functions");
  await check(page, 'def add(a,b):\n    return a+b\nprint(add(2,3)+10)', "passed");
  await check(page, 'def add(a,b):\n    return sum((a,b))\nprint(add(2,3)+10)', "passed");
  await check(page, 'def add(a,b):\n    return 5\nprint(add(2,3)+10)', "failed");
});
test("C++: existing compiler, stdin boundaries, two implementations, hardcoding and compilation failure", async ({ page, context, baseURL }) => {
  test.setTimeout(300000); await seed(context); const issues = errors(page);
  await open(page, baseURL!, "/cpp/lessons/cin-numbers");
  await check(page, '#include <iostream>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b;}', "passed");
  const binary: string[] = []; page.on("request", r => { if (/cpp-runtime.*\.(wasm|bin|tar)/.test(r.url())) binary.push(r.url()); });
  await check(page, '#include <iostream>\nint main(){int values[2];for(int &v:values)std::cin>>v;std::cout<<(values[0]+values[1])<<"\\n";return 0;}', "passed");
  expect(binary).toEqual([]);
  await check(page, '#include <iostream>\nint main(){std::cout<<21;}', "failed");
  await check(page, 'int main( {', "execution-error"); expect(issues).toEqual([]);
});
test("JavaScript: behavioral square alternatives including await; hardcoding and errors rejected", async ({ page, context, baseURL }) => {
  await seed(context); const issues = errors(page); await open(page, baseURL!, "/javascript/lessons/functions");
  await check(page, 'function square(n){return n*n;}\nconsole.log(square(5));', "passed");
  await check(page, 'const square = async n => n ** 2;\nconsole.log(await square(5));', "passed");
  await check(page, 'function square(n){return 25;}\nconsole.log(square(5));', "failed");
  await check(page, 'function square(n){return 25;}\nconsole.log(square(5));\nreturn;', "unsupported");
  await check(page, 'console.log(25); throw new Error("failure")', "execution-error"); expect(issues).toEqual([]);
  await check(page, 'console.log(25); while(true){}', "execution-error");
  await check(page, 'function square(n){return n*n;}\nconsole.log(square(5));', "passed");
});
test("Python raw streams preserve end/Unicode, stderr and output limits without changing example completion", async ({ page, context, baseURL }) => {
  test.setTimeout(180000); await seed(context); await page.goto(baseURL+'/lessons/source-and-execution');
  const code=page.locator('.editor-panel textarea').first();
  await code.fill('import sys\nprint("ğİ🙂 ", end="")\nprint("notice", file=sys.stderr)');
  await page.locator('.sandbox-toolbar').getByRole('button',{name:'Run code',exact:true}).click();
  await expect(page.locator('.sandbox')).toHaveAttribute('data-status','success',{timeout:65000});
  await expect(page.locator('[data-stream="stdout"]')).toHaveText('ğİ🙂 ');
  expect(await page.locator('[data-stream="stdout"]').textContent()).toBe('ğİ🙂 ');
  expect(await page.locator('[data-stream="stderr"]').textContent()).toBe('notice\n');
  await expect(page.getByText('Practice completed!',{exact:true})).toHaveCount(0);
  await code.fill('print("next")'); await page.locator('.sandbox-toolbar').getByRole('button',{name:'Run code',exact:true}).click();
  await expect(page.locator('.sandbox')).toHaveAttribute('data-status','success');
  expect(await page.locator('[data-stream="stdout"]').textContent()).toBe('next\n');
  await page.locator('.lesson-practice .button.primary').click();
  await check(page, 'print("x" * 60000)', 'execution-error');
});
test("C#: real .NET, batched return tests, two alternatives, hardcoding, prints inside function", async ({ page, context, baseURL }) => {
  test.setTimeout(300000); await seed(context); const issues = errors(page); await open(page, baseURL!, "/csharp/lessons/parameters-and-return");
  await check(page, 'static int Square(int n){return n*n;}\nConsole.WriteLine(Square(5));', "passed");
  await expect(page.locator('[data-output="diagnostics"]')).toHaveCount(0);
  const binaries: string[] = []; page.on("request", r => { if (/csharp-runtime.*\.(wasm|dll|gz)/.test(r.url())) binaries.push(r.url()); });
  await check(page, 'static int Square(int n) => (int)System.Math.Pow(n,2);\nConsole.WriteLine(Square(5));', "passed");
  await expect(page.locator('[data-output="diagnostics"]')).toHaveCount(0);
  expect(binaries).toEqual([]);
  await check(page, 'static int Square(int n) => 25;\nConsole.WriteLine(Square(5));', "failed");
  await check(page, 'static int Square(int n) => 25;\nConsole.WriteLine(Square(5));\nreturn;', "unsupported");
  await check(page, 'static int Square(int n){if(n != 5) Console.WriteLine("noise");return n*n;}\nConsole.WriteLine(Square(5));', "failed");
  await check(page, 'static int Square(int n){if(n == 5) Console.WriteLine(25);return n*n;}', "failed");
  await check(page, 'static int Square(int n){if(n == 0) Console.Error.WriteLine("noise");return n*n;}\nConsole.WriteLine(Square(5));', "failed");
  await check(page, 'static int Square(int n) => n*n;\nConsole.WriteLine(Square(5)); throw new Exception("after stdout");', "execution-error"); expect(issues).toEqual([]);
});
test("HTML: real semantic labels accept explicit/nested association, reject wrong association without relaxing sandbox", async ({ page, context, baseURL }) => {
  await seed(context); const issues = errors(page); await open(page, baseURL!, "/html/lessons/labels-names-values");
  await check(page, '<label for="city">City</label><input id="city" name="homeCity" type="text">', "passed", '.web-editor[id$="-pane-html"] textarea');
  await check(page, '<label>City <input name="homeCity" id="city" type="text"></label>', "passed", '.web-editor[id$="-pane-html"] textarea');
  await check(page, '<label for="wrong">City</label><input id="city" name="homeCity" type="text">', "failed", '.web-editor[id$="-pane-html"] textarea');
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', ''); expect(issues).toEqual([]);
});
test("CSS: browser CSSOM color equivalence; wrong style fails, unobservable cascade/layout remains unverified", async ({ page, context, baseURL }) => {
  await seed(context); const issues = errors(page); await open(page, baseURL!, "/css/lessons/first-rule");
  await check(page, 'h1 { color: navy; }', "passed", '.web-editor[id$="-pane-css"] textarea');
  await expect(page.frameLocator('iframe').locator('h1')).toHaveCSS('color','rgb(0, 0, 128)');
  await check(page, 'body > h1 { color: rgb(0 0 128); }', "passed", '.web-editor[id$="-pane-css"] textarea');
  await expect(page.frameLocator('iframe').locator('h1')).toHaveCSS('color','rgb(0, 0, 128)');
  await check(page, 'h1 { color: red; }', "failed", '.web-editor[id$="-pane-css"] textarea');
  await check(page, '@media (min-width: 1px) { h1 { color: navy; } }', "unsupported", '.web-editor[id$="-pane-css"] textarea');
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', ''); expect(issues).toEqual([]);
});
test("Current attempt only: edit, edit-back, reset, active example switch, Stop, late execution and technology switch", async ({ page, context, baseURL }) => {
  await seed(context); await open(page, baseURL!, "/javascript/lessons/programming");
  const correct = 'console.log("Open\\nClose")';
  await check(page, correct, "passed");
  const editor = page.locator('.editor-panel textarea').first(); await editor.fill(correct+';'); await editor.fill(correct);
  await expect(status(page)).toHaveAttribute('data-practice-status','not-attempted');
  await check(page, correct, "passed"); await page.locator('.sandbox-toolbar').getByRole('button',{name:'Reset',exact:true}).click();
  await expect(status(page)).toHaveAttribute('data-practice-status','not-attempted');
  await check(page, correct, "passed"); await page.locator('.example-tabs button').first().click(); await expect(status(page)).toHaveCount(0);
  await page.locator('.sandbox-toolbar').getByRole('button',{name:'Run code',exact:true}).click(); await expect(page.locator('.sandbox')).toHaveAttribute('data-status','success'); await expect(page.getByText('Practice completed!',{exact:true})).toHaveCount(0);
  await page.locator('.lesson-practice .button.primary').click(); await editor.fill('console.log("Open\\nClose"); await new Promise(r=>setTimeout(r,1500));');
  await status(page).getByRole('button',{name:'Check solution',exact:true}).click(); await expect(page.locator('.sandbox')).toHaveAttribute('data-status','running');
  await editor.fill(correct); await page.waitForTimeout(1700); await expect(status(page)).toHaveAttribute('data-practice-status','not-attempted');
  await editor.fill('console.log("Open\\nClose"); while(true){}'); await status(page).getByRole('button',{name:'Check solution',exact:true}).click();
  await page.locator('.sandbox-toolbar').getByRole('button',{name:'Stop',exact:true}).click(); await expect(status(page)).toHaveAttribute('data-practice-status','cancelled');
  await editor.fill('console.log("Open\\nClose"); while(true){}'); await status(page).getByRole('button',{name:'Check solution',exact:true}).click();
  await status(page).getByRole('button',{name:'Cancel check',exact:true}).click(); await expect(status(page)).toHaveAttribute('data-practice-status','cancelled');
  await editor.fill('while(true){}'); await status(page).getByRole('button',{name:'Check solution',exact:true}).click();
  await expect(page.locator('.sandbox')).toHaveAttribute('data-status','running');await page.locator('.sandbox-toolbar').getByRole('button',{name:'Reset',exact:true}).click();
  await expect(page.locator('.sandbox')).toHaveAttribute('data-status','idle');await expect(status(page)).toHaveAttribute('data-practice-status','not-attempted');
  await check(page, correct, "passed"); await page.goto(baseURL+'/cpp/lessons/programming'); await expect(status(page)).toHaveCount(0);
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('formethods:v2')!)); expect(stored.learned).toEqual([]); expect(stored.saved).toEqual([]);
});
test("C++ Lesson 1 enforces exact newline output automatically", async ({ page, context, baseURL }) => {
  test.setTimeout(180000); await seed(context); await open(page, baseURL!, '/cpp/lessons/programming');
  await check(page, '#include <iostream>\nint main(){std::cout<<"Welcome!\\n";}', 'passed');
  await check(page, '#include <iostream>\nint main(){std::cout<<"Welcome!";}', 'failed');
});
test("Six legacy reference challenges share the manual compatibility check without changing IDs or examples", async ({page,context,baseURL})=>{
  test.setTimeout(180000);await seed(context);await page.goto(baseURL+'/methods/list/append');
  await page.locator('.challenge .button.secondary').click();
  await check(page,'tasks = ["study", "exercise"]\ntasks.append("build")\nprint(tasks)','unsupported');
  await check(page,'tasks = ["study", "exercise"]\ntasks += ["build"]\nprint(tasks)','unsupported');
  await check(page,'print([])','failed');
  await page.locator('.example-tabs button').first().click();await expect(status(page)).toHaveCount(0);
  await page.locator('.sandbox-toolbar').getByRole('button',{name:'Run code',exact:true}).click();await expect(page.locator('.sandbox')).toHaveAttribute('data-status','success');await expect(page.getByText('Practice completed!',{exact:true})).toHaveCount(0);
});
test("EN/TR, dark/light, keyboard check, mobile layout and reset across web practices", async ({ page, context, baseURL }, info) => {
  await seed(context); await page.emulateMedia({reducedMotion:'reduce'});
  for(const [width,locale,theme] of [[1440,'en','dark'],[390,'tr','light'],[390,'en','dark'],[1440,'tr','light']] as const){
    await page.setViewportSize({width,height:950}); await page.goto(baseURL+'/');
    await page.evaluate(({locale,theme})=>{const s=JSON.parse(localStorage.getItem('formethods:v2')!);localStorage.setItem('formethods:v2',JSON.stringify({...s,locale}));localStorage.setItem('theme',theme);},{locale,theme});
    await open(page,baseURL!,'/css/lessons/first-rule');await page.locator('.web-editor[id$="-pane-css"] textarea').fill('h1 { color: #000080; }');
    const button=status(page).getByRole('button',{name:/Check solution|Çözümü kontrol et/});await button.focus();expect(await button.evaluate(n=>getComputedStyle(n).outlineWidth)).not.toBe('0px');await page.keyboard.press('Enter');await expect(status(page)).toHaveAttribute('data-practice-status','passed');await expect(status(page)).toContainText(locale==='tr'?'Alıştırma tamamlandı!':'Practice completed!');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await status(page).screenshot({path:info.outputPath(`${width}-${locale}-${theme}.png`)});
    await check(page,'h1 { color: red; }','failed','.web-editor[id$="-pane-css"] textarea');await expect(status(page)).toContainText(locale==='tr'?'Koşullar henüz karşılanmadı':'Requirements not met yet');
    await check(page,'@media (min-width: 1px) { h1 { color: navy; } }','unsupported','.web-editor[id$="-pane-css"] textarea');await expect(status(page)).toContainText(locale==='tr'?'Tamamlanma doğrulanmadı':'Completion not verified');
    await page.locator('.sandbox-toolbar').getByRole('button',{name:locale==='tr'?'Sıfırla':'Reset',exact:true}).click();await expect(status(page)).toHaveAttribute('data-practice-status','not-attempted');
  }
});

