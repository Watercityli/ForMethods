/* eslint-disable @typescript-eslint/no-require-imports -- This Node-only validator installs a CommonJS TypeScript loader. */
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return originalResolve.call(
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

async function main() {
  const { METHODS } = require("../src/data/methods/index.ts");
  const { searchMethods } = require("../src/lib/search.ts");
  const { comparisons } = require("../src/data/comparisons.ts");
  const { challenges } = require("../src/data/challenges.ts");
  const { locales, messages } = require("../src/lib/i18n.ts");
  const {
    methodContent,
    exampleContent,
    intentText,
  } = require("../src/lib/localized-content.ts");
  const { intents } = require("../src/data/discovery.ts");
  const { methodTranslations } = require("../src/lib/locales/methods.ts");
  const {
    comparisonTranslations,
    challengeTranslations,
  } = require("../src/lib/locales/content.ts");
  assert.deepEqual(
    Object.keys(methodTranslations).sort(),
    METHODS.map((m) => m.id).sort(),
  );
  for (const locale of locales) {
    assert.deepEqual(
      Object.keys(messages[locale]).sort(),
      Object.keys(messages.en).sort(),
      `${locale}: UI keys`,
    );
    assert(
      Object.values(messages[locale]).every(
        (value) => typeof value === "string" && value.trim(),
      ),
      `${locale}: empty UI string`,
    );
    for (const method of METHODS) {
      const content = methodContent(method, locale);
      assert(
        content.summary && content.description && content.gotchas.length,
        `${locale}: ${method.id}`,
      );
      for (const example of method.examples ?? []) {
        const content = exampleContent(method, example, locale);
        assert(
          content.label && content.explanation,
          `${locale}: ${method.id} / ${example.label}`,
        );
      }
    }
    for (const intent of intents) {
      assert.equal(
        searchMethods(intentText(intent, locale))[0]?.id,
        intent.id,
        `${locale}: ${intent.id}`,
      );
    }
  }
  for (const locale of ["de", "fr", "es"]) {
    const index = { de: 0, fr: 1, es: 2 }[locale];
    for (const comparison of comparisons) {
      assert(
        comparisonTranslations[comparison.id]?.every((side) => side[index]),
        `${locale}: ${comparison.id}`,
      );
    }
    for (const id of Object.keys(challenges))
      assert(challengeTranslations[id]?.[index], `${locale}: challenge ${id}`);
  }
  require("../src/data/learning-path.ts");
  const { loadPyodide } = require("pyodide");
  const python = await loadPyodide({
    indexURL: path.join(root, "node_modules/pyodide/"),
  });
  assert(python.runPython("import sys; sys.version").startsWith("3.12."));
  for (const category of ["list", "dict", "str", "set", "tuple"]) {
    const actual = JSON.parse(
      python.runPython(
        `import json\njson.dumps([name for name in dir(${category}) if not name.startswith('_')])`,
      ),
    ).sort();
    const entries = METHODS.filter((m) => m.category === category)
      .map((m) => m.name)
      .sort();
    assert.deepEqual(entries, actual, `${category}: public API coverage`);
  }
  for (const [query, expected] of [
    ["append", "list-append"],
    ["list append", "list-append"],
    ["add item to list", "list-append"],
    ["remove last item", "list-pop"],
    ["dictionary safe access", "dict-get"],
    ["split text", "str-split"],
    ["listeye eleman ekle", "list-append"],
    ["son elemanı sil", "list-pop"],
    ["sözlükten güvenli değer al", "dict-get"],
    ["metni parçalara ayır", "str-split"],
  ])
    assert.equal(searchMethods(query)[0]?.id, expected, query);
  let count = 0;
  async function check(code, label) {
    const globals = python.toPy({ __name__: "__main__" });
    try {
      await python.runPythonAsync(code, { globals });
      count++;
    } catch (error) {
      throw new Error(`Invalid example: ${label}\n${error.message}`);
    } finally {
      globals.destroy();
    }
  }
  python.setStdout({ batched: () => {} });
  for (const method of METHODS) {
    assert(
      method.tr?.summary && method.tr?.description && method.tr.gotchas.length,
      method.id,
    );
    await check(method.defaultCode, `${method.id}: starter`);
    for (const example of method.examples ?? [])
      await check(example.code, `${method.id}: ${example.label}`);
  }
  for (const comparison of comparisons)
    for (const side of comparison.sides)
      await check(side.code, `${comparison.id}: ${side.title}`);
  for (const [id, challenge] of Object.entries(challenges)) {
    let output = "";
    python.setStdout({ batched: (text) => (output += text + "\n") });
    await check(
      challenge.code.replace("# ...", challenge.hint),
      `${id}: solution`,
    );
    assert.equal(output.trim(), challenge.expected, `${id}: challenge output`);
  }
  console.log(
    `Validated ${METHODS.length} methods against Python 3.12, ${count} executable snippets, ${locales.length} complete locales, references and multilingual search intents.`,
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
