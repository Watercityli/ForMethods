/* eslint-disable @typescript-eslint/no-require-imports -- Local runtime/content validation. */
require('./curriculum-loader.cjs');
const fs = require('node:fs'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const before = JSON.parse(fs.readFileSync('docs/evidence/v8.2.1/baseline.json'));
const changed = new Set(['cpp:io:cin-numbers', 'cpp:io:input-recovery', 'cpp:control:while-loops', 'cpp:control:do-while']);
const report = { technologies: {}, changedLessons: [], addedExamples: [], protectedFiles: 0 };
const clean = value => value === undefined ? value : JSON.parse(JSON.stringify(value));
for (const tech of Object.keys(before.technologies)) {
  const index = JSON.parse(fs.readFileSync(`src/curriculum/indexes/${tech}.json`));
  const lessons = clean(require(`../src/curriculum/lessons/${tech}.ts`)[tech.toUpperCase() + '_LESSONS']);
  const contracts = require(`../src/lib/practice/contracts/${tech}.ts`).contracts;
  const old = before.technologies[tech];
  assert.deepEqual(index.chapters, old.index.chapters);
  assert.deepEqual(index.topics.map(t => [t.id, t.href, t.prerequisites]), old.index.topics.map(t => [t.id, t.href, t.prerequisites]));
  assert.deepEqual(contracts, old.contracts);
  for (const lesson of lessons) {
    const previous = old.lessons.find(l => l.id === lesson.id); assert(previous);
    assert.deepEqual(lesson.prerequisites, previous.prerequisites);
    assert.deepEqual(lesson.practice, previous.practice);
    for (const example of previous.examples) assert.deepEqual(lesson.examples.find(e => e.id === example.id), example, `${lesson.id}/${example.id}`);
    for (const example of lesson.examples) if (!previous.examples.some(e => e.id === example.id)) report.addedExamples.push({ lesson: lesson.id, ...example });
    if (changed.has(lesson.id)) report.changedLessons.push(lesson.id); else assert.deepEqual(lesson, previous);
  }
  report.technologies[tech] = { topics: index.topics.length, practices: lessons.filter(l => l.practice).length + (tech === 'python' ? 6 : 0), automatic: Object.values(contracts).filter(c => c.kind !== 'manual').length };
}
assert.equal(report.addedExamples.length, 1);
assert.equal(report.addedExamples[0].lesson, 'cpp:io:cin-numbers');
assert.equal(report.addedExamples[0].runtime, 'clang-wasi');
const mutable = new Set(['public/cpp-worker.js','src/hooks/useCppRuntime.ts','src/components/cpp-sandbox.tsx','src/components/csharp-sandbox.tsx','src/components/program-input.tsx','src/curriculum/lessons/cpp/io.ts','src/curriculum/lessons/cpp/control.ts','src/curriculum/indexes/cpp.json','src/curriculum/indexes/home/cpp.json']);
for (const file of before.files) {
  if (mutable.has(file.path)) continue;
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file.path)).digest('hex'), file.sha256, file.path);
  report.protectedFiles++;
}
for (const name of ['wasi.js','wasi_defs.js','fd.js','debug.js']) assert.deepEqual(fs.readFileSync(`public/cpp-input/v1/${name}`), fs.readFileSync(`node_modules/@bjorn3/browser_wasi_shim/dist/${name}`));
assert.deepEqual(fs.readFileSync('public/cpp-input/v1/LICENSE-MIT'), fs.readFileSync('node_modules/@bjorn3/browser_wasi_shim/LICENSE-MIT'));
report.passed = true;
fs.writeFileSync('docs/evidence/v8.2.1/content-integrity.json', JSON.stringify(report, null, 2));
console.log(report);
