/* eslint-disable @typescript-eslint/no-require-imports -- Local fixture/browser validation. */
const fs = require("node:fs"),
  path = require("node:path"),
  Module = require("node:module"),
  ts = require("typescript"),
  assert = require("node:assert/strict"),
  postcss = require("postcss"),
  { chromium } = require("@playwright/test");
const root = path.resolve(__dirname, ".."),
  resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return resolve.call(
    this,
    request.startsWith("@/")
      ? path.join(root, "src", request.slice(2))
      : request,
    ...args,
  );
};
require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    filename,
  );
const { webCatalogs } = require("../src/data/web/catalog.ts"),
  { starterHtml, starterCss } = require("../src/data/web/types.ts"),
  { presentWebExample } = require("../src/lib/web-source-presentation.ts");
function cssSemantics(source) {
  const nodes = [];
  postcss
    .parse(source)
    .walk((n) =>
      nodes.push([
        n.type,
        n.selector,
        n.name,
        n.params,
        n.prop,
        n.value,
        n.important,
        n.text,
      ]),
    );
  return nodes;
}
async function main() {
  const cases = [{ id: "playground", html: starterHtml, css: starterCss }];
  for (const [technology, catalog] of Object.entries(webCatalogs)) {
    cases.push(...catalog.entries);
    catalog.comparisons.forEach((pair, i) =>
      cases.push(
        { id: `${technology}:comparison:${i}:left`, ...pair.leftExample },
        { id: `${technology}:comparison:${i}:right`, ...pair.rightExample },
      ),
    );
    catalog.challenges.forEach((c) =>
      cases.push(
        { id: `${c.entry}:starter`, ...c.starter },
        { id: `${c.entry}:answer`, ...c.answer },
      ),
    );
  }
  const sensitive = [
    "<div><pre>  first\n    second &lt;b&gt;  </pre><textarea>  a\n b  </textarea></div>",
    "<div><p><span>one</span> <span>two</span></p><p>three <b>four</b> five</p></div>",
    "<div><span>a</span><span>b</span><p>block</p><span>c</span> <span>d</span></div>",
    "<div>\n  <span>Existing</span>  <span>format</span>\n</div>",
    '<div style="white-space:pre-wrap"><div>a</div><div>b</div></div>',
    '<div contenteditable="true"><p>a</p><p>b</p></div>',
    '<div><svg viewBox="0 0 20 20"><text x="1" y="10"> a  b </text></svg><p>next</p></div>',
  ];
  sensitive.forEach((html, i) =>
    cases.push({ id: `whitespace:${i}`, html, css: "" }),
  );
  for (const css of [
    "div{white-space:pre-wrap}",
    "div{display:inline-block}",
    "div{display:contents}",
    "div{display:var(--display)}",
  ]) {
    const html = "<div><div>a</div><div>b</div></div>";
    assert.equal(
      presentWebExample({ html, css }).html,
      html,
      "Whitespace-sensitive styles opt out",
    );
  }
  for (const css of [
    'p{content:"a ; { }";font-family:"A B";background:url("data:image/svg+xml;a{b}")}',
    ":root{--message:  a  b  ;}p{color:red}",
    "/* a ; { } */p{color:rgb(1, 2, 3);margin:calc(1px + 2px)}",
  ]) {
    assert.deepEqual(
      cssSemantics(presentWebExample({ html: "", css }).css),
      cssSemantics(css),
    );
  }
  assert.equal(
    presentWebExample({ html: sensitive[3], css: starterCss }).html,
    sensitive[3],
  );
  assert.equal(
    presentWebExample({ html: "", css: starterCss }).css,
    starterCss,
  );
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 2000, height: 900 },
    });
    const helper = ts.transpileModule(
      fs.readFileSync(path.join(root, "src/lib/web-preview.ts"), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText;
    await page.setContent(
      '<iframe name="original" sandbox=""></iframe><iframe name="formatted" sandbox=""></iframe>',
    );
    const snapshot = async (frame) =>
      frame.evaluate(() => {
        // Compare authored motion at the same timeline position in each frame.
        for (const animation of document.getAnimations()) {
          animation.pause();
          animation.currentTime = 0;
        }
        const elements = [...document.body.querySelectorAll("*")].map((el) => {
          const rect = el.getBoundingClientRect(),
            style = getComputedStyle(el);
          return {
            tag: el.tagName,
            attrs: [...el.attributes].map((a) => [a.name, a.value]),
            text: [...el.childNodes]
              .filter((n) => n.nodeType === 3 && n.textContent.trim())
              .map((n) => n.textContent),
            rect: [rect.x, rect.y, rect.width, rect.height].map(
              (n) => Math.round(n * 100) / 100,
            ),
            style: [
              style.display,
              style.color,
              style.backgroundColor,
              style.fontSize,
              style.whiteSpace,
            ],
            value: "value" in el ? el.value : null,
          };
        });
        return { title: document.title, elements };
      });
    let changed = 0;
    for (const example of cases) {
      const presented = presentWebExample(example);
      assert.deepEqual(
        cssSemantics(presented.css),
        cssSemantics(example.css),
        `${example.id}: CSS semantics`,
      );
      if (example.html !== presented.html || example.css !== presented.css)
        changed++;
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.evaluate(
          ({ helper, original, formatted, width }) => {
            const exports = {};
            new Function("exports", helper)(exports);
            [original, formatted].forEach((example, i) => {
              const frame = document.querySelectorAll("iframe")[i];
              frame.style.cssText = `width:${width}px;height:650px;border:0;`;
              frame.srcdoc = exports.previewDocument(example.html, example.css);
            });
          },
          { helper, original: example, formatted: presented, width },
        );
        const original = page.frame({ name: "original" }),
          formatted = page.frame({ name: "formatted" });
        await Promise.all([
          original.waitForLoadState(),
          formatted.waitForLoadState(),
        ]);
        // Wait for the newly assigned srcdoc, not the preceding frame document.
        await Promise.all([
          original.waitForFunction(
            () => !!document.head.querySelector("meta[http-equiv]"),
          ),
          formatted.waitForFunction(
            () => !!document.head.querySelector("meta[http-equiv]"),
          ),
        ]);
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        assert.deepEqual(
          await snapshot(formatted),
          await snapshot(original),
          `${example.id}: rendered semantics at ${width}px`,
        );
      }
    }
    console.log(
      `PASS: ${cases.length} original/formatted fixtures at 360/390/768/1024/1440px; DOM attributes, meaningful text, control values, computed styles and element geometry identical; CSS AST identical. ${changed} fixtures gain formatting.`,
    );
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
