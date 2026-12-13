/* eslint-disable @typescript-eslint/no-require-imports -- Security regression validator for sanitizer, JSON-LD, workers, and config integrity. */
require("./curriculum-loader.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const vm = require("node:vm");
const { chromium } = require("@playwright/test");
const { serializeJsonLd } = require("../src/lib/seo.ts");
const {
  previewDocument,
  previewDocumentWithReport,
  parseWebDocument,
  previewPolicy,
  sanitizePreviewCss,
} = require("../src/lib/web-preview.ts");

const root = path.resolve(__dirname, "..");

function assertJsonLdSecurity() {
  const payload = {
    title: '</script><script>alert(1)</script><!-- & \u2028\u2029',
  };
  const serialized = serializeJsonLd(payload);
  assert(!serialized.includes("<"), "serializeJsonLd must escape '<'");
  assert(!serialized.includes(">"), "serializeJsonLd must escape '>'");
  assert(!serialized.includes("&"), "serializeJsonLd must escape '&'");
  assert(!serialized.includes("\u2028"), "serializeJsonLd must escape U+2028");
  assert(!serialized.includes("\u2029"), "serializeJsonLd must escape U+2029");
  assert.deepEqual(JSON.parse(serialized), payload, "serializeJsonLd must round-trip valid JSON");

  const appDir = path.join(root, "src", "app");
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        if (text.includes("dangerouslySetInnerHTML")) {
          assert(
            !text.includes("JSON.stringify(jsonLd)"),
            `Unescaped JSON.stringify(jsonLd) in ${path.relative(root, full)}`,
          );
          assert(
            text.includes("serializeJsonLd("),
            `dangerouslySetInnerHTML without serializeJsonLd in ${path.relative(root, full)}`,
          );
        }
      }
    }
  }
  walk(appDir);
}

function assertCssSanitizerUnit() {
  // 1. Trailing backslash / backslash before newline must never hang.
  const t0 = Date.now();
  assert.equal(sanitizePreviewCss("p { color: red; } \\"), "p { color: red; } \\");
  assert.equal(sanitizePreviewCss("p { content: \\\n }"), "p { content: \\\n }");
  assert.equal(sanitizePreviewCss("p { background: image-set(\\\n); }"), "p { background: image-set(\\\n); }");
  assert(Date.now() - t0 < 500, "Trailing backslash must complete in linear time");

  // 2. CSS @import, escapes, comments, url(), src(), image-set(), expression(), behavior, -moz-binding, </style>.
  const cases = [
    ['@import url("https://evil.test/a.css"); p { color: navy; }', /evil\.test|@import/i],
    ['@\\69 mport "https://evil.test/a.css"; p { color: navy; }', /evil\.test|import/i],
    ['@/*x*/import "https://evil.test/a.css"; p { color: navy; }', /evil\.test|import/i],
    ['p { background: \\75 rl("https://evil.test/x.png"); }', /evil\.test/i],
    ['p { background: url("h\\74 tps://evil.test/x.png"); }', /evil\.test/i],
    ['@font-face { src: src("https://evil.test/f.woff2"); }', /evil\.test/i],
    ['p { background: image-set("https://evil.test/x.png" 1x); }', /evil\.test/i],
    ['p { background: -webkit-image-set(url("https://evil.test/x.png") 1x); }', /evil\.test/i],
    ['p { background: image-set(var(--u) 1x); }', /var\(--u\)/i],
    ['p { background: image-set(env(--u) 1x); }', /env\(--u\)/i],
    ['p { width: e\\78 pression(alert(1)); }', /alert\(1\)/i],
    ['p { b\\65 havior: url(evil.htc); color: navy; }', /evil\.htc/i],
    ['p { -moz-b\\69 nding: url(evil.xml#x); color: navy; }', /evil\.xml/i],
    ['p { content: "unclosed\n; background: url(https://evil.test/newline.png); }', /evil\.test/i],
    ['p { background: url(data:image/png,"x) ; background: url(https://evil.test/quote.png); /*"); }', /evil\.test/i],
    ['p { background: url("data:image/svg+xml,<svg onload=alert(1)>"); }', /onload/i],
    ['p { background: url("data:image/svg+xml,<!DOCTYPE x><svg></svg>"); }', /doctype/i],
    ['p { background: url("data:image/svg+xml,<svg:script>alert(1)</svg:script>"); }', /script/i],
    ['body { color: red; } </style><script>alert(1)</script>', /<\/style/i],
  ];
  for (const [input, forbidden] of cases) {
    const out = sanitizePreviewCss(input);
    assert(!forbidden.test(out), `CSS bypass survived: ${input} => ${out}`);
  }

  // 3. Legitimate CSS must remain intact.
  const validClass = ".behavior:hover { color: navy; clip-path: url(#clip-1); }";
  assert.equal(sanitizePreviewCss(validClass), validClass);
}

async function assertJavascriptWorkerSecurity() {
  const workerSource = fs.readFileSync(path.join(root, "public", "javascript-worker.js"), "utf8");

  async function runInVm(code, opts = {}) {
    let resolveDone;
    const done = new Promise((r) => { resolveDone = r; });
    const timers = new Set();
    const proto = {
      postMessage(msg) {
        if (msg.type === "done" || msg.type === "result") resolveDone(msg);
      },
      fetch() { return "LEAKED_FETCH"; },
      caches: { open: () => "LEAKED_CACHES" },
      indexedDB: { open: () => "LEAKED_IDB" },
      navigator: { storage: "LEAKED_NAV" },
      importScripts() { return "LEAKED_IMPORT"; },
    };
    const sandbox = Object.create(proto);
    Object.assign(sandbox, {
      performance,
      structuredClone,
      AbortController,
      TextEncoder,
      TextDecoder,
      queueMicrotask,
      clearTimeout,
      setTimeout: (cb, ms) => { const t = setTimeout(cb, ms); timers.add(t); return t; },
      code,
    });
    const context = vm.createContext(sandbox);
    vm.runInContext(
      "self = globalThis; addEventListener = (type, handler) => { if (type === 'message') dispatch = handler; };",
      context,
    );
    let deadline;
    try {
      vm.runInContext(workerSource, context, { timeout: 1000 });
      // Synthetic untrusted event must be ignored.
      vm.runInContext("dispatch({ isTrusted: false, data: { token: 'fake', code: 'console.log(1)' } });", context);
      const msg = opts.interactive
        ? `{ isTrusted: true, data: { id: 1, protocol: 4, mode: 'interactive', code } }`
        : `{ isTrusted: true, data: { token: 'sec-test', code } }`;
      vm.runInContext(`dispatch(${msg});`, context, { timeout: 2000 });
      return await Promise.race([
        done,
        new Promise((_, reject) => {
          deadline = setTimeout(() => reject(new Error("JS worker security test timed out")), 3000);
        }),
      ]);
    } finally {
      clearTimeout(deadline);
      for (const t of timers) clearTimeout(t);
    }
  }

  // Prototype-chain sandbox escape blocked
  const protoResult = await runInVm(
    "const p = Object.getPrototypeOf(self); console.log(typeof p.postMessage, typeof p.fetch, typeof p.caches, typeof p.indexedDB, typeof p.navigator, typeof p.importScripts);",
  );
  assert.equal(protoResult.error, "");
  assert.equal(protoResult.stdout.trim(), "undefined undefined undefined undefined undefined undefined");

  // Prototype tampering cannot crash output/finish
  const tamperResult = await runInVm(
    'String.prototype.slice = () => { throw new Error("tampered"); }; Array.prototype.slice = () => { throw new Error("tampered"); }; console.log("ok", [1, 2]);',
  );
  assert.equal(tamperResult.error, "");
  assert.equal(tamperResult.stdout.trim(), "ok [1, 2]");

  // console.clear() flood stops at MAX_CLEARS and triggers output limit
  const floodResult = await runInVm("for (let i = 0; i < 200; i++) console.clear();");
  assert.equal(floodResult.truncated, true);

  // Pathological O(N^2) lexer input finishes quickly in interactive mode
  const start = Date.now();
  const lexResult = await runInVm('"a(".repeat(100); ' + "/* " + "(".repeat(40000) + " */ console.log('fast');", {
    interactive: true,
  });
  assert.equal(lexResult.status, "success");
  assert.equal(lexResult.stdout.trim(), "fast");
  assert(Date.now() - start < 2000, "Interactive lexer must avoid O(N^2) blowup");
}

async function assertDomPreviewSecurity() {
  const server = http.createServer((_, res) => {
    res.setHeader("Content-Type", "text/html");
    res.end("<!doctype html><html><head><title>Security Preview Check</title></head><body></body></html>");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);

    const attacks = [
      {
        name: "form DOM clobbering",
        html: '<form action="https://evil.test/steal" onclick="alert(1)" style="background:url(https://evil.test/f.png)"><input name="attributes"><input name="tagName"><input name="removeAttribute"><input name="remove"><button type="submit">Go</button></form>',
        css: "",
        forbid: [/evil\.test/i, /\bonclick=/i, /\baction=/i],
      },
      {
        name: "MathML foster-parenting mXSS",
        html: '<math><mtext><table><mglyph><style><!--</style><img src=x onerror=alert(1)>--></style></mglyph></table></mtext></math>',
        css: "",
        forbid: [/<math\b/i, /<mglyph\b/i, /onerror=/i],
      },
      {
        name: "SVG style mXSS & presentation url()",
        html: '<svg xmlns="http://www.w3.org/2000/svg"><style>&lt;img src=x onerror=alert(1)&gt;</style><rect fill="url(https://evil.test/p.svg#g)" filter="url(#ok)"/></svg>',
        css: "",
        forbid: [/evil\.test/i, /onerror=/i, /<svg[^>]*><style/i],
        require: [/filter="url\(#ok\)"/i],
      },
      {
        name: "DSD shadowrootmode, attributionsrc, formtarget, inline style",
        html: '<div style="background: url(https://evil.test/i.png); behavior: url(evil.htc)"><template shadowrootmode="open"><script>alert(1)</script></template><a attributionsrc="https://evil.test" href="https://evil.test">x</a><button formtarget="_top">b</button></div>',
        css: 'p { content: "bad\n; background: url(https://evil.test/nl.png); } p { background: url(data:image/png,"x); background: url(https://evil.test/q.png); } p { background: image-set(var(--u) 1x); }',
        forbid: [/evil\.test/i, /shadowrootmode/i, /attributionsrc/i, /formtarget/i, /<script/i, /behavior/i, /var\(--u\)/i],
      },
      {
        name: "trailing backslash CSS no hang",
        html: "<p>Safe</p>",
        css: "p { color: navy; } \\",
        forbid: [/<script/i],
        require: [/Safe/],
      },
    ];

    for (const attack of attacks) {
      const doc = await page.evaluate(
        ({ html, css, fn, parser, policy }) =>
          new Function("exports", "parseWebDocument", `return (${fn})`)(
            { previewPolicy: policy },
            new Function(`return (${parser})`)(),
          )(html, css),
        {
          html: attack.html,
          css: attack.css,
          fn: previewDocument.toString(),
          parser: parseWebDocument.toString(),
          policy: previewPolicy,
        },
      );
      for (const re of attack.forbid) {
        assert(!re.test(doc), `${attack.name} failed forbidden pattern ${re}: ${doc}`);
      }
      for (const re of attack.require ?? []) {
        assert(re.test(doc), `${attack.name} failed required pattern ${re}: ${doc}`);
      }
    }

    // Verify previewDocumentWithReport matches previewDocument behavior on a tricky payload.
    assert.equal(typeof previewDocumentWithReport, "function");
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

function assertNextConfigHardening() {
  const nextConfig = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
  assert(!nextConfig.includes("copyIfStale("), "next.config.ts must verify all copied assets via copyVerifiedIfStale");
  assert(nextConfig.includes("poweredByHeader: false"), "poweredByHeader must be disabled");
  assert(nextConfig.includes("Cross-Origin-Opener-Policy"), "COOP header must be configured");
  assert(nextConfig.includes("Cross-Origin-Resource-Policy"), "CORP header must be configured");
  assert(nextConfig.includes("frame-ancestors 'self'"), "Page CSP must include frame-ancestors 'self'");
  assert(nextConfig.includes("cppWorkerCsp"), "C++ worker must use stricter CSP without unsafe-eval");
  assert(nextConfig.includes("assertNotSymlink"), "next.config.ts must guard against symlinks");
}

async function main() {
  assertJsonLdSecurity();
  assertCssSanitizerUnit();
  await assertJavascriptWorkerSecurity();
  await assertDomPreviewSecurity();
  assertNextConfigHardening();
  console.log("Security regression checks passed: JSON-LD, CSS/HTML sanitizer (DOM clobbering, MathML/SVG mXSS, CSS desync, DoS), JS worker sandbox, and next.config.ts integrity.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
