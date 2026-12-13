/* eslint-disable @typescript-eslint/no-require-imports -- Standalone editorial validation. */
require("./curriculum-loader.cjs");
const assert = require("node:assert/strict");
const { PYTHON_LESSONS } = require("../src/curriculum/lessons/python.ts");
const { JAVASCRIPT_LESSONS } = require("../src/curriculum/lessons/javascript.ts");
const { getLessonPresentation, getLessonParagraphs, validateLessonPresentation } = require("../src/curriculum/lesson-presentation.ts");

const fields = ["what", "why", "how"];
let localizedParagraphs = 0, readingBlocks = 0;

function checkCompleteReading(lesson) {
  const presentation = getLessonPresentation(lesson);
  const blocks = [...(presentation.before ?? []), ...presentation.after];
  const refs = [presentation.introduction, ...blocks.map(block => block.source)];
  for (const locale of ["en", "tr"]) {
    for (const field of fields) {
      const original = lesson[field][locale].split("\n\n");
      const indices = refs.filter(ref => ref.field === field).flatMap(ref => ref.paragraphs);
      assert.deepEqual([...indices].sort((a, b) => a - b), original.map((_, i) => i), `${lesson.id}/${locale}/${field}: complete prose appears once`);
      const rendered = refs.filter(ref => ref.field === field).flatMap(ref => getLessonParagraphs(lesson, ref, locale));
      assert.deepEqual([...rendered].sort(), [...original].sort(), `${lesson.id}/${locale}/${field}: no rewriting or discarded text`);
      localizedParagraphs += original.length;
    }
    for (const block of blocks) assert.ok(block.title[locale].trim().length >= 2, `${lesson.id}/${block.id}: meaningful ${locale} heading`);
  }
  assert.equal(validateLessonPresentation(lesson).length, 0, `${lesson.id}: editorial structure is valid`);
  assert.equal(new Set(blocks.map(block => block.id)).size, blocks.length, `${lesson.id}: stable unique block IDs`);
  readingBlocks += blocks.length;
}

assert.equal(PYTHON_LESSONS.length, 56, "Python lessons remain intact");
assert.equal(PYTHON_LESSONS.filter(lesson => lesson.presentation).length, 47, "V7.1 authors remain intact");
for (const lesson of PYTHON_LESSONS) checkCompleteReading(lesson);
for (const lesson of JAVASCRIPT_LESSONS) checkCompleteReading(lesson);

// The reading adapter has no Python runtime assumptions; future authors can use it unchanged.
for (const technology of ["cpp", "javascript", "csharp", "html", "css"]) {
  const sample = { ...structuredClone(PYTHON_LESSONS[0]), technology, id: `${technology}:concept:presentation-fixture` };
  assert.deepEqual(getLessonPresentation(sample), sample.presentation, `${technology}: shared typed presentation`);
  assert.deepEqual(getLessonParagraphs(sample, sample.presentation.introduction, "tr"), getLessonParagraphs(PYTHON_LESSONS[0], PYTHON_LESSONS[0].presentation.introduction, "tr"));
  assert.equal(validateLessonPresentation(sample).length, 0, `${technology}: runtime-independent reading validation`);
}

const exemplar = PYTHON_LESSONS[0];
const fixtures = [
  ["missing paragraph", lesson => { lesson.presentation.introduction.paragraphs = []; }],
  ["duplicate paragraph", lesson => { const ref = lesson.presentation.introduction; ref.paragraphs.push(ref.paragraphs[0]); }],
  ["negative paragraph", lesson => { lesson.presentation.introduction.paragraphs[0] = -1; }],
  ["out-of-range paragraph", lesson => { lesson.presentation.introduction.paragraphs[0] = 999; }],
  ["fractional paragraph", lesson => { lesson.presentation.introduction.paragraphs[0] = 0.5; }],
  ["unknown source", lesson => { lesson.presentation.introduction.field = "summary"; }],
  ["missing English title", lesson => { lesson.presentation.after[0].title.en = ""; }],
  ["missing Turkish title", lesson => { lesson.presentation.after[0].title.tr = ""; }],
  ["duplicate block ID", lesson => { const first = [...(lesson.presentation.before ?? []), ...lesson.presentation.after][0]; lesson.presentation.after.push(structuredClone(first)); }],
  ["unsupported block kind", lesson => { lesson.presentation.after[0].kind = "dashboard"; }],
  ["different localized source structure", lesson => { lesson.what.tr += "\n\nA new unreferenced Turkish paragraph."; }],
];
for (const [name, mutate] of fixtures) {
  const lesson = structuredClone(exemplar);
  mutate(lesson);
  assert.ok(validateLessonPresentation(lesson).some(issue => issue.code === "lesson-presentation"), `Reject ${name}`);
}

console.log(`PASS: ${PYTHON_LESSONS.length} Python authored presentations, ${JAVASCRIPT_LESSONS.length} legacy-compatible JavaScript lessons, ${localizedParagraphs} EN/TR source paragraphs retained once, ${readingBlocks} reading blocks, ${fixtures.length} invalid editorial fixtures rejected.`);
