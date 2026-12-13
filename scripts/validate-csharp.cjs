/* eslint-disable @typescript-eslint/no-require-imports -- Standalone catalog validation. */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) { return resolve.call(this, request.startsWith('@/') ? path.join(root, 'src', request.slice(2)) : request, ...args); };
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const { CS_ENTRIES, CS_CATEGORIES, searchCsharp } = require('../src/data/csharp/catalog.ts');
const { csharpPath, csharpComparisons, csharpChallenges } = require('../src/data/csharp/learning.ts');
const { referenceHref } = require('../src/lib/reference.ts');
const { entryLanguage, languageFromPath } = require('../src/lib/programming-languages.ts');
const ids = new Set(CS_ENTRIES.map(entry => entry.id));
assert.equal(ids.size, CS_ENTRIES.length, 'Duplicate IDs');
assert.equal(new Set(CS_ENTRIES.map(referenceHref)).size, CS_ENTRIES.length, 'Duplicate routes');
const bilingual = value => { for (const locale of ['en', 'tr']) assert.ok(value?.[locale]?.trim().length > 4, `Missing ${locale} content`); };
for (const entry of CS_ENTRIES) {
  assert.equal(entry.id, `csharp:${entry.category}:${entry.slug}`);
  assert.equal(entry.language, 'csharp');
  assert.equal(entryLanguage(entry.id), 'csharp');
  assert.equal(languageFromPath(referenceHref(entry)), 'csharp');
  assert.ok(CS_CATEGORIES.some(category => category.id === entry.category));
  for (const field of ['summary', 'description', 'returns', 'mutation', 'exceptions', 'nullability', 'complexity', 'gotchas']) bilingual(entry[field]);
  for (const field of ['name', 'title', 'signature', 'since', 'code', 'output', 'source']) assert.ok(entry[field]?.trim(), `${entry.id}: ${field}`);
  assert.match(entry.source, /^https:\/\/learn.microsoft.com\/en-us\/dotnet\/api\//);
  assert.ok(entry.related.length);
  for (const related of entry.related) assert.ok(ids.has(related), related);
  assert.ok(searchCsharp(entry.title).some(result => result.id === entry.id), `Search: ${entry.title}`);
}
for (const category of CS_CATEGORIES) assert.ok(CS_ENTRIES.some(entry => entry.category === category.id));
for (const chapter of csharpPath) { bilingual(chapter.title); bilingual(chapter.description); for (const id of chapter.entries) assert.ok(ids.has(`csharp:${id}`), id); }
assert.equal(new Set(csharpPath.flatMap(chapter => chapter.entries)).size, ids.size, 'Path coverage');
for (const comparison of csharpComparisons) { bilingual(comparison.rule); for (const id of [comparison.left, comparison.right]) assert.ok(ids.has(`csharp:${id}`), id); }
for (const challenge of csharpChallenges) { assert.ok(ids.has(`csharp:${challenge.entry}`)); for (const field of ['title', 'task', 'hint']) bilingual(challenge[field]); for (const field of ['starter', 'answer', 'output']) assert.ok(challenge[field].trim()); }
for (const query of ['list add', 'dictionary', 'trygetvalue', 'linq', 'where', 'select', 'array sort', 'string split', 'liste', 'sözlük', 'dizi', 'metin', 'Dictionary<TKey,TValue>']) assert.ok(searchCsharp(query).length, query);
console.log(`C# integrity: ${CS_ENTRIES.length} APIs, ${CS_CATEGORIES.length} categories, ${csharpPath.length} chapters, ${csharpComparisons.length} comparisons, ${csharpChallenges.length} challenges.`);
module.exports = { cases: [...CS_ENTRIES.map(entry => [entry.id, entry.code, entry.output + '\n']), ...csharpChallenges.map(challenge => [`challenge:${challenge.entry}`, challenge.answer, challenge.output + '\n'])] };
if (require.main === module) {
  const result = require('node:child_process').spawnSync(process.execPath, [path.join(__dirname, 'validate-csharp-runtime.cjs'), '--catalog'], { stdio: 'inherit', windowsHide: true });
  process.exitCode = result.status ?? 1;
}
