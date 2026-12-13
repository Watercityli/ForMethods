/* eslint-disable @typescript-eslint/no-require-imports -- Actual browser runtime validation. */
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const publicRoot = path.resolve(__dirname, '../public');
async function main() {
  const server = http.createServer((request, response) => {
    const pathname = new URL(request.url || '/', 'http://127.0.0.1').pathname;
    if (pathname === '/formethods/probe') return response.end('<!doctype html><link rel="icon" href="data:,"><title>C# runtime validation</title>');
    if (!pathname.startsWith('/formethods/')) return response.writeHead(404).end();
    let decoded;
    try {
      decoded = decodeURIComponent(pathname.replace(/^\/formethods\//, ''));
    } catch {
      return response.writeHead(400).end();
    }
    const file = path.resolve(publicRoot, decoded);
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!file.startsWith(publicRoot + path.sep) || !stat || stat.isSymbolicLink() || !stat.isFile()) {
      return response.writeHead(404).end();
    }
    response.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
    if (file.endsWith('csharp-worker.js')) {
      response.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'",
      );
    }
    fs.createReadStream(file).pipe(response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage();
    const escaped = [];
    page.on('request', request => { if (request.url().startsWith('http') && !request.url().startsWith(origin + '/formethods/')) escaped.push(request.url()); });
    await page.goto(origin + '/formethods/probe');
    const run = (code, input = '', terminate = '') => page.evaluate(({ code, input, terminate }) => new Promise(resolve => {
      const worker = new Worker('/formethods/csharp-worker.js', { type: 'module' });
      const started = performance.now(), messages = [];
      let deadline;
      const finish = status => { clearTimeout(deadline); worker.terminate(); resolve({ status, messages, milliseconds: Math.round(performance.now() - started) }); };
      deadline = setTimeout(() => finish('loading-timeout'), 90000);
      worker.onerror = event => { messages.push({ error: event.message }); finish('worker-error'); };
      worker.onmessage = ({ data }) => {
        messages.push({ ...data, ms: Math.round(performance.now() - started) });
        if (data.type === 'phase' && data.phase === 'running' && terminate) { clearTimeout(deadline); deadline = setTimeout(() => finish(terminate), terminate === 'stop' ? 50 : 5000); }
        if (data.type === 'result' || data.type === 'failure') finish(data.type);
      };
      worker.postMessage({ type: 'run', code, input });
    }), { code, input, terminate });
    const cases = [
      ['hello', 'Console.WriteLine("Hello from C#");', 'Hello from C#\n'],
      ['collections', 'var values = new List<int> { 3, 1, 2 }; values.Sort(); foreach (var value in values) Console.Write($"{value} ");', '1 2 3 '],
      ['linq', 'var values = new[] { 1, 2, 3, 4 }; var result = values.Where(x => x % 2 == 0).Select(x => x * 10); Console.WriteLine(string.Join(", ", result));', '20, 40\n'],
      ['async', 'await Task.Delay(100); Console.WriteLine("Done");', 'Done\n'],
      ['stdin', 'Console.WriteLine(Console.ReadLine()); Console.Error.Write("warning");', 'input value\n'],
      ['static-main', 'class Example { public static void Main(string[] args) { Console.WriteLine(args.Length); } }', '0\n'],
      ['async-main', 'class Example { public static async Task<int> Main() { await Task.Delay(10); Console.WriteLine("async Main"); return 0; } }', 'async Main\n'],
    ];
    if (process.argv.includes('--catalog')) cases.push(...require('./validate-csharp.cjs').cases);
    const measurements = [];
    for (const [name, code, output] of cases) {
      const record = await run(code, name === 'stdin' ? 'input value' : '');
      const result = record.messages.find(message => message.type === 'result')?.result;
      assert.equal(record.status, 'result', JSON.stringify(record));
      assert.equal(result.error, '', name); assert.equal(result.diagnostics, '', `${name}: ${result.diagnostics}`); assert.equal(result.stdout, output, name);
      if (name === 'stdin') assert.equal(result.stderr, 'warning');
      measurements.push({ name, ...record });
    }
    const invalid = await run('int value = ;');
    assert.match(invalid.messages.at(-1).result.diagnostics, /CS1525/);
    assert.equal(invalid.messages.at(-1).result.compiled, false);
    const exception = await run('throw new Exception("runtime test");');
    assert.equal(exception.messages.at(-1).result.error, 'Exception: runtime test');
    for (const mode of ['stop', 'timeout']) {
      const loop = await run('while (true) { }', '', mode);
      assert.equal(loop.status, mode);
      assert.equal(await page.evaluate(() => 6 * 7), 42, 'Main thread stays responsive');
      const recovery = await run('Console.WriteLine("Recovered");');
      assert.equal(recovery.messages.at(-1).result.stdout, 'Recovered\n');
      measurements.push({ name: mode, ...loop }, { name: `${mode}-recovery`, ...recovery });
    }
    assert.equal(measurements[1].messages.find(message => message.type === 'ready').downloadedBytes, 0, 'Warm Worker uses cached binaries');
    assert.deepEqual(escaped, []);
    fs.mkdirSync('test-results/csharp-runtime', { recursive: true });
    fs.writeFileSync('test-results/csharp-runtime/proof.json', JSON.stringify(measurements, null, 2));
    console.log(`PASS: ${cases.length} successful programs, compiler/runtime errors, Stop/timeout/recovery, cache and /formethods requests.`);
    console.log(JSON.stringify(measurements.map(({ name, milliseconds, messages }) => ({ name, milliseconds, ready: messages.find(message => message.type === 'ready') })), null, 2));
  } finally { await browser.close(); server.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
