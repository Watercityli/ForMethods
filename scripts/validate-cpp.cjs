/* eslint-disable @typescript-eslint/no-require-imports -- Standalone catalog and native example validator. */
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const Module = require("node:module");
const ts = require("typescript");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const resolve = Module._resolveFilename;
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
const {
  CPP_ENTRIES,
  CPP_CATEGORIES,
  getCppEntry,
  searchCpp,
} = require("../src/data/cpp/catalog.ts");
const {
  cppPath,
  cppComparisons,
  cppChallenges,
} = require("../src/data/cpp/learning.ts");
const { searchCurriculum } = require("../src/curriculum/selectors.ts");
const { referenceHref } = require("../src/lib/reference.ts");
const cppCurriculum = JSON.parse(
  fs.readFileSync(path.join(root, "src/curriculum/indexes/cpp.json"), "utf8"),
);
const pythonCurriculum = JSON.parse(
  fs.readFileSync(path.join(root, "src/curriculum/indexes/python.json"), "utf8"),
);
assert.equal(CPP_ENTRIES.length, 121);
assert.equal(new Set(CPP_ENTRIES.map((e) => e.id)).size, CPP_ENTRIES.length);
for (const category of CPP_CATEGORIES)
  assert(CPP_ENTRIES.filter((e) => e.category === category).length >= 6);
for (const entry of CPP_ENTRIES) {
  assert.equal(getCppEntry(entry.category, entry.slug), entry);
  assert(referenceHref(entry).startsWith("/cpp/"));
  assert(entry.id.startsWith("cpp:"));
  for (const field of [
    "summary",
    "usage",
    "gotchas",
    "complexity",
    "invalidation",
  ])
    for (const locale of ["en", "tr"])
      assert(
        entry[field][locale].length > 4,
        `${entry.id}: ${field}.${locale}`,
      );
  assert(entry.code.includes(`#include ${entry.header}`));
  assert(entry.signature && entry.since && entry.source);
  for (const id of entry.related) assert(CPP_ENTRIES.some((e) => e.id === id));
}
for (const [query, id] of [
  ["vektöre eleman ekle", "cpp:vector:push_back"],
  ["add item to vector", "cpp:vector:push_back"],
  ["sort vector", "cpp:algorithms:sort"],
  ["vektörü sırala", "cpp:algorithms:sort"],
])
  assert(
    searchCpp(query).some((e) => e.id === id),
    query,
  );
for (const locale of ["en", "tr"]) {
  assert(
    searchCurriculum(cppCurriculum, "find", locale).every(
      (e) => e.topic.technology === "cpp",
    ),
  );
  assert(
    searchCurriculum(pythonCurriculum, "append", locale).every(
      (e) => e.topic.technology === "python",
    ),
  );
  assert.equal(
    searchCurriculum(cppCurriculum, "cin", locale)[0]?.topic.id,
    "cpp:io:cin-numbers",
  );
  assert.equal(
    searchCurriculum(cppCurriculum, "sort", locale)[0]?.topic.id,
    "cpp:algorithms:sort",
  );
  assert.equal(
    searchCurriculum(cppCurriculum, "listeye ekle", locale)[0]?.topic.id,
    "cpp:vector:push_back",
  );
}
for (const section of cppPath)
  for (const slug of section.slugs) assert(getCppEntry(section.category, slug));
for (const comparison of cppComparisons)
  for (const id of [comparison.left, comparison.right])
    assert(CPP_ENTRIES.some((e) => e.id === id));
const examples = CPP_ENTRIES.map((e) => ({
  id: e.id,
  code: e.code,
  output: e.output,
}));
for (const challenge of cppChallenges) {
  assert(CPP_ENTRIES.some((e) => e.id === challenge.entry));
  examples.push({
    id: `${challenge.entry}:challenge`,
    code: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { ${challenge.setup}\n${challenge.answer}\n${challenge.print}\n}`,
    output: challenge.output,
  });
}
console.log(
  `C++ integrity passed: ${CPP_ENTRIES.length} entries, ${cppPath.length} path sections, ${cppComparisons.length} comparisons, ${cppChallenges.length} challenges, bilingual search.`,
);
const compiler = process.env.CPP_COMPILER;
if (!compiler) {
  console.log(
    "Native execution skipped. Set CPP_COMPILER to a C++20 g++/clang++ executable to verify all examples.",
  );
  process.exit(0);
}
const temporary = fs.mkdtempSync(
  path.join(os.tmpdir(), "formethods-cpp-check-"),
);
try {
  const headers = [
    ...new Set(examples.flatMap((e) => e.code.match(/^#include .+$/gm))),
  ].join("\n");
  const functions = examples
    .map((e, i) =>
      e.code
        .replace(/^#include .+$/gm, "")
        .replace(/^using namespace std;\r?$/gm, "")
        .replace("int main()", `void example_${i}()`),
    )
    .join("\n");
  const main = `int main() {\n${examples.map((_, i) => `cout << noboolalpha; example_${i}(); cout << "\\n__FM_END_${i}__\\n";`).join("\n")}\n}`;
  const source = path.join(temporary, "examples.cpp");
  const binary = path.join(
    temporary,
    process.platform === "win32" ? "examples.exe" : "examples",
  );
  fs.writeFileSync(source, headers + "\nusing namespace std;\n" + functions + "\n" + main);
  const env = {
    ...process.env,
    PATH: path.dirname(compiler) + path.delimiter + process.env.PATH,
  };
  const compiled = spawnSync(
    compiler,
    ["-std=c++20", "-Wall", "-Wextra", "-pedantic", source, "-o", binary],
    { encoding: "utf8", timeout: 120000, env },
  );
  assert.equal(compiled.status, 0, compiled.stderr || compiled.error?.message);
  const run = spawnSync(binary, [], { encoding: "utf8", timeout: 15000, env });
  assert.equal(run.status, 0, run.stderr || run.error?.message);
  const outputs = run.stdout.split(/\r?\n__FM_END_\d+__\r?\n/);
  examples.forEach((example, i) =>
    assert.equal(outputs[i].trim(), example.output.trim(), example.id),
  );
  console.log(
    `C++20 native execution passed: ${examples.length} complete programs and expected outputs.`,
  );
} finally {
  assert(
    path
      .resolve(temporary)
      .startsWith(
        path.resolve(os.tmpdir()) + path.sep + "formethods-cpp-check-",
      ),
  );
  fs.rmSync(temporary, { recursive: true, force: true });
}
