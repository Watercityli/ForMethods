/* eslint-disable @typescript-eslint/no-require-imports -- Standalone content validator. */
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return resolve.call(this, request.startsWith("@/") ? path.join(root, "src", request.slice(2)) : request, ...args);
};
require.extensions[".ts"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);
const { JS_ENTRIES, JS_CATEGORIES, searchJavascript } = require("../src/data/javascript/catalog.ts");
const { javascriptPath, javascriptComparisons, javascriptChallenges } = require("../src/data/javascript/learning.ts");
const { referenceHref } = require("../src/lib/reference.ts");
const { entryLanguage, languageFromPath } = require("../src/lib/programming-languages.ts");
const workerSource = fs.readFileSync(path.join(root, "public/javascript-worker.js"), "utf8");
const ids = new Set(JS_ENTRIES.map(entry => entry.id));
assert.equal(ids.size, JS_ENTRIES.length, "Duplicate IDs");
assert.equal(new Set(JS_ENTRIES.map(referenceHref)).size, JS_ENTRIES.length, "Duplicate routes");
const bilingual = value => {
  assert.ok(typeof value?.en === "string" && value.en.trim().length > 5, "Missing English content");
  assert.ok(typeof value?.tr === "string" && value.tr.trim().length > 5, "Missing Turkish content");
};
for (const entry of JS_ENTRIES) {
  assert.equal(entry.id, `javascript:${entry.category}:${entry.slug}`);
  assert.equal(entry.language, "javascript");
  assert.equal(entryLanguage(entry.id), "javascript");
  assert.equal(languageFromPath(referenceHref(entry)), "javascript");
  assert.ok(JS_CATEGORIES.some(category => category.id === entry.category), entry.id);
  for (const key of ["summary", "description", "returns", "mutation", "gotchas"]) bilingual(entry[key]);
  for (const key of ["name", "title", "signature", "code", "output", "since", "source"]) assert.ok(entry[key]?.trim(), `${entry.id}: ${key}`);
  assert.match(entry.source, /^https:\/\/developer.mozilla.org\//);
  assert.ok(entry.related.length > 0);
  for (const related of entry.related) assert.ok(ids.has(related), `${entry.id}: unresolved ${related}`);
  assert.ok(searchJavascript(entry.title).some(result => result.id === entry.id));
}
for (const category of JS_CATEGORIES) assert.ok(JS_ENTRIES.some(entry => entry.category === category.id));
for (const chapter of javascriptPath) {
  bilingual(chapter.title); bilingual(chapter.description);
  for (const id of chapter.entries) assert.ok(ids.has(`javascript:${id}`), id);
}
assert.equal(new Set(javascriptPath.flatMap(chapter => chapter.entries)).size, JS_ENTRIES.length, "Learning path covers catalog");
for (const comparison of javascriptComparisons) {
  bilingual(comparison.rule);
  for (const id of [comparison.left, comparison.right]) assert.ok(ids.has(`javascript:${id}`), id);
}
for (const challenge of javascriptChallenges) {
  assert.ok(ids.has(`javascript:${challenge.entry}`));
  for (const key of ["title", "task", "hint"]) bilingual(challenge[key]);
}
assert.equal(entryLanguage("list-append"), "python");
assert.equal(entryLanguage("cpp:vector:push_back"), "cpp");
for (const query of ["map", "filter", "reduce", "object entries", "promise all", "dizi", "nesne", "metin"]) assert.ok(searchJavascript(query).length, query);

// Execute the exact Worker formatter/evaluator in fresh VM contexts. Browser
// regressions additionally verify actual Worker isolation and response CSP.
async function execute(code) {
  let resolveResult, rejectResult;
  const result = new Promise((resolve, reject) => { resolveResult = resolve; rejectResult = reject; });
  const timers = new Set();
  const timeout = setTimeout(() => rejectResult(new Error("Example timed out")), 2000);
  const context = vm.createContext({
    performance, code,
    setTimeout: (callback, ms) => { const timer = setTimeout(callback, ms); timers.add(timer); return timer; },
    postMessage: data => { if (data.type === "done") resolveResult(data); },
  });
  vm.runInContext('self = globalThis; addEventListener = (type, handler) => { if (type === "message") dispatch = handler; };', context);
  try {
    vm.runInContext(workerSource, context, { timeout: 1000 });
    vm.runInContext('dispatch({ data: { token: "validation", code } });', context, { timeout: 1000 });
    return await result;
  } finally { clearTimeout(timeout); for (const timer of timers) clearTimeout(timer); }
}
async function main() {
  const programs = [...JS_ENTRIES.map(entry => ({ id: entry.id, code: entry.code, output: entry.output })),
    ...javascriptChallenges.map(challenge => ({ id: `${challenge.entry}:challenge`, code: challenge.answer, output: challenge.output }))];
  for (const program of programs) {
    const result = await execute(program.code);
    assert.equal(result.error, "", `${program.id}: ${result.error}`);
    assert.equal(result.stderr, "", program.id);
    assert.equal(result.stdout.trim(), program.output.trim(), program.id);
  }
  console.log(`JavaScript: ${JS_ENTRIES.length} entries, ${JS_CATEGORIES.length} categories, ${javascriptPath.length} chapters, ${javascriptComparisons.length} comparisons, ${javascriptChallenges.length} challenges; ${programs.length}/${programs.length} executable examples passed.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
