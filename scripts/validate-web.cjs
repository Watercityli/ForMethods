/* eslint-disable @typescript-eslint/no-require-imports -- Local standards/parser/browser validation. */
const fs = require("node:fs"),
  path = require("node:path"),
  Module = require("node:module"),
  ts = require("typescript"),
  assert = require("node:assert/strict"),
  http = require("node:http");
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
const { webCatalogs } = require("../src/data/web/catalog.ts");
const {
  previewDocument,
  previewPolicy,
  parseWebDocument,
} = require("../src/lib/web-preview.ts");
const { referenceHref } = require("../src/lib/reference.ts");
const {
  entryTechnology,
  technologyFromPath,
} = require("../src/lib/technologies.ts");
const postcss = require("postcss");
async function main() {
  const parse5 = await import("parse5");
  const cases = [],
    declarations = [],
    selectors = [];
  function bilingual(value, label) {
    const minimum = label === "fact text" ? 1 : 3;
    assert.ok(
      value?.en?.trim().length >= minimum &&
        value?.tr?.trim().length >= minimum,
      `Bilingual ${label}`,
    );
  }
  function validateExample(id, example) {
    const errors = [];
    const document = parse5.parse(
      /^\s*<!doctype/i.test(example.html)
        ? example.html
        : "<!doctype html>" + example.html,
      { onParseError: (error) => errors.push(error.code) },
    );
    assert.deepEqual(errors, [], `${id}: HTML parser errors`);
    const nodes = [];
    function walk(node, parent) {
      if (node.tagName) nodes.push({ node, parent });
      for (const child of node.childNodes ?? []) walk(child, node);
    }
    walk(document, null);
    const attrs = (node) =>
      Object.fromEntries((node.attrs ?? []).map((a) => [a.name, a.value]));
    const context = {
      li: ["ul", "ol", "menu"],
      dt: ["dl", "div"],
      dd: ["dl", "div"],
      tr: ["table", "thead", "tbody", "tfoot"],
      th: ["tr"],
      td: ["tr"],
      caption: ["table"],
      thead: ["table"],
      tbody: ["table"],
      tfoot: ["table"],
      source: ["picture", "video", "audio"],
      track: ["video", "audio"],
      option: ["select", "optgroup", "datalist"],
      summary: ["details"],
      legend: ["fieldset"],
    };
    for (const { node, parent } of nodes) {
      if (context[node.tagName])
        assert.ok(
          context[node.tagName].includes(parent.tagName),
          `${id}: ${node.tagName} context`,
        );
      if (node.tagName === "img")
        assert.ok(
          Object.hasOwn(attrs(node), "alt"),
          `${id}: image alternative`,
        );
      if (node.tagName === "iframe")
        assert.ok(attrs(node).title, `${id}: iframe title`);
      if (node.tagName === "input" && attrs(node).type !== "hidden") {
        const idValue = attrs(node).id;
        const implicit = parent.tagName === "label";
        const explicit =
          idValue &&
          nodes.some(
            ({ node: n }) => n.tagName === "label" && attrs(n).for === idValue,
          );
        assert.ok(
          implicit || explicit || attrs(node)["aria-label"],
          `${id}: input label`,
        );
      }
    }
    const css = postcss.parse(example.css, { from: undefined });
    css.walkDecls((d) =>
      declarations.push({ id, property: d.prop, value: d.value }),
    );
    css.walkRules((rule) => {
      if (!rule.parent?.name?.endsWith("keyframes"))
        selectors.push({ id, selector: rule.selector });
    });
    for (const { node } of nodes.filter(
      ({ node }) => node.tagName === "style",
    )) {
      const embedded = postcss.parse(
        (node.childNodes ?? []).map((n) => n.value ?? "").join(""),
        { from: undefined },
      );
      embedded.walkDecls((d) =>
        declarations.push({ id, property: d.prop, value: d.value }),
      );
    }
    cases.push({ id, ...example });
  }
  for (const [technology, catalog] of Object.entries(webCatalogs)) {
    const ids = new Set(catalog.entries.map((e) => e.id));
    assert.equal(ids.size, catalog.entries.length);
    assert.equal(new Set(catalog.entries.map(referenceHref)).size, ids.size);
    assert.equal(
      new Set(catalog.path.flatMap((c) => c.entries)).size,
      ids.size,
      `${technology}: complete learning coverage`,
    );
    for (const category of catalog.categories) {
      bilingual(category.name, "category");
      bilingual(category.summary, "category summary");
      assert.ok(catalog.entries.some((e) => e.category === category.id));
    }
    for (const entry of catalog.entries) {
      assert.equal(entry.id, `${technology}:${entry.category}:${entry.slug}`);
      assert.equal(entryTechnology(entry.id), technology);
      assert.equal(technologyFromPath(referenceHref(entry)), technology);
      bilingual(entry.summary, entry.id);
      bilingual(entry.gotchas, entry.id);
      assert.ok(entry.syntax && entry.facts.length >= 3);
      for (const fact of entry.facts) {
        bilingual(fact.label, "fact label");
        bilingual(fact.text, "fact text");
      }
      assert.ok(catalog.categories.some((c) => c.id === entry.category));
      assert.ok(
        entry.related.length > 0 &&
          entry.related.every((id) => ids.has(`${technology}:${id}`)),
        entry.id + " related",
      );
      assert.ok(entry.source.startsWith("https://developer.mozilla.org/"));
      validateExample(entry.id, entry);
    }
    for (const chapter of catalog.path) {
      bilingual(chapter.title, "chapter");
      bilingual(chapter.description, "chapter description");
      assert.ok(chapter.entries.every((id) => ids.has(id)));
    }
    for (const [i, pair] of catalog.comparisons.entries()) {
      bilingual(pair.rule, "comparison");
      bilingual(pair.leftText, "comparison");
      bilingual(pair.rightText, "comparison");
      validateExample(`${technology}:compare:${i}:left`, pair.leftExample);
      validateExample(`${technology}:compare:${i}:right`, pair.rightExample);
    }
    for (const challenge of catalog.challenges) {
      assert.ok(ids.has(challenge.entry));
      bilingual(challenge.task, "challenge");
      bilingual(challenge.hint, "hint");
      validateExample(challenge.entry + ":starter", challenge.starter);
      validateExample(challenge.entry + ":answer", challenge.answer);
    }
    for (const query of technology === "html"
      ? ["section", "form", "input", "semantic", "düğme"]
      : [
          "flex",
          "grid",
          "margin",
          "padding",
          "responsive",
          "selector",
          "pseudo",
          "ızgara",
          "kenar boşluğu",
        ])
      assert.ok(catalog.search(query).length, `${technology}: search ${query}`);
    assert.equal(catalog.search("impossible-zxy987").length, 0);
    console.log(
      `${technology.toUpperCase()}: ${catalog.entries.length} entries, ${catalog.categories.length} categories, ${catalog.path.length} chapters, ${catalog.comparisons.length} comparisons, ${catalog.challenges.length} challenges.`,
    );
  }
  const { chromium } = require("playwright");
  const server = http.createServer((request, response) => {
    if (request.url !== "/formethods/probe")
      return response.writeHead(404).end();
    response.end(
      '<!doctype html><html><head><title>Web validation</title><link rel="icon" href="data:,"></head><body></body></html>',
    );
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    await page.goto(
      `http://127.0.0.1:${server.address().port}/formethods/probe`,
    );
    const unsupported = await page.evaluate(
      ({ declarations, selectors }) => ({
        values: declarations.filter((d) => !CSS.supports(d.property, d.value)),
        selectors: selectors.filter((s) => {
          try {
            new CSSStyleSheet().insertRule(`${s.selector} {}`);
            return false;
          } catch {
            return true;
          }
        }),
      }),
      { declarations, selectors },
    );
    assert.deepEqual(
      unsupported,
      { values: [], selectors: [] },
      "Real browser CSS grammar support",
    );
    for (const catalog of Object.values(webCatalogs))
      for (const challenge of catalog.challenges) {
        const doc = await page.evaluate(
          ({ source, parser, policy, example }) =>
            new Function("exports", "parseWebDocument", `return (${source})`)(
              {
                previewPolicy: policy,
              },
              new Function(`return (${parser})`)(),
            )(example.html, example.css),
          {
            source: previewDocument.toString(),
            parser: parseWebDocument.toString(),
            policy: previewPolicy,
            example: challenge.answer,
          },
        );
        await page.evaluate((doc) => {
          document.querySelector("iframe")?.remove();
          const frame = document.createElement("iframe");
          frame.title = "Challenge";
          frame.sandbox = "";
          frame.srcdoc = doc;
          document.body.append(frame);
        }, doc);
        const frame = page.frameLocator("iframe");
        await frame.locator("body").waitFor();
        for (const check of challenge.checks) {
          const locator = frame.locator(check.selector);
          assert.ok(
            (await locator.count()) >= (check.minCount ?? 1),
            challenge.entry + ": structure",
          );
          if (check.property)
            assert.equal(
              await locator
                .first()
                .evaluate(
                  (node, p) => getComputedStyle(node).getPropertyValue(p),
                  check.property,
                ),
              check.value,
              challenge.entry + ": computed CSS",
            );
        }
        assert.equal(await page.locator("iframe").getAttribute("sandbox"), "");
        assert.equal(
          await page.evaluate(
            () => document.querySelector("iframe").contentDocument,
          ),
          null,
        );
      }
    console.log(
      `PASS: ${cases.length} HTML/CSS catalog, comparison and challenge documents; local HTML parsing/context/labels, CSS parsing, ${declarations.length} browser-supported declarations, ${selectors.length} selectors and 7 live challenge solutions.`,
    );
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
