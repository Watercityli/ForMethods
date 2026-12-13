/* eslint-disable @typescript-eslint/no-require-imports -- Focused canonical JavaScript curriculum validation. */
require("./curriculum-loader.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const { performance } = require("node:perf_hooks");
const { JAVASCRIPT_LESSONS } = require("../src/curriculum/lessons/javascript.ts");
const { JS_ENTRIES } = require("../src/data/javascript/catalog.ts");
const { generateCurriculum } = require("../src/curriculum/generate.ts");
const { getTopicDetail } = require("../src/curriculum/detail-loaders.ts");
const { assertCurriculum, validateCurriculum } = require("../src/curriculum/validation.ts");
const { javascriptLessonChapters } = require("../src/curriculum/javascript-path.ts");
const { getLearningContext, searchCurriculum } = require("../src/curriculum/selectors.ts");
const { projectHome, projectLearn, projectExplore } = require("../src/curriculum/projections.ts");
const { curriculumProgress } = require("../src/curriculum/progress.ts");
const compatibility = require("../src/curriculum/legacy-compatibility.json").javascript;

async function main() {
  const js = generateCurriculum().javascript;
  assert.deepEqual(js, JSON.parse(fs.readFileSync("src/curriculum/indexes/javascript.json", "utf8")));
  const details = new Map(await Promise.all(js.topics.map(async topic => [topic.id, await getTopicDetail(topic.id)])));
  assertCurriculum(js, details, compatibility);
  assert.equal(JS_ENTRIES.length, 40); assert.equal(JAVASCRIPT_LESSONS.length, 93);
  assert.equal(js.topics.length, 133); assert.equal(js.chapters.length, 24); assert.equal(js.categories.length, 21);
  for (const locale of ["en", "tr"]) {
    const titles = js.chapters.map(chapter => chapter.title[locale]);
    assert.equal(new Set(titles).size, titles.length);
    assert(titles.every(title => !/^\s*\d+\s*\//.test(title)));
    assert(js.chapters.every(chapter => chapter.description[locale].length <= 160 && !/[{}]/.test(chapter.description[locale])));
    const invalid = structuredClone(js); invalid.chapters[0].title[locale] = `01 / ${titles[0]}`;
    assert(validateCurriculum(invalid).some(issue => issue.code === "chapter-numbering"));
  }
  const earlier = (first, next) => assert(js.topics.find(topic => topic.slug === first).order < js.topics.find(topic => topic.slug === next).order, `${first} before ${next}`);
  for (const [first, next] of [["programming", "let-const"], ["first-output", "let-const"], ["array-basics", "split"], ["functions", "map"], ["numeric-sorting", "sort"], ["prototypes-and-constructors", "hasOwn"], ["promise-basics", "event-loop-and-timers"], ["async-await", "all"], ["json-and-validation", "parse"]]) earlier(first, next);
  const references = js.topics.filter(topic => topic.contentSource === "legacy");
  assert.throws(() => javascriptLessonChapters(JAVASCRIPT_LESSONS.filter(lesson => lesson.slug !== "functions"), references), /unresolved/);
  assert.throws(() => javascriptLessonChapters([...JAVASCRIPT_LESSONS, JAVASCRIPT_LESSONS[0]], references), /exactly once/);
  assert.throws(() => javascriptLessonChapters(JAVASCRIPT_LESSONS, [...references, references[0]]), /exactly once/);
  assert.throws(() => javascriptLessonChapters([...JAVASCRIPT_LESSONS, { ...JAVASCRIPT_LESSONS[0], id: "javascript:programming:omission-fixture", slug: "omission-fixture" }], references), /exactly once/);
  for (const [code, mutate] of [
    ["prerequisite", data => { data.topics[0].prerequisites = ["javascript:missing:identity"]; }],
    ["prerequisite-order", data => { data.topics[0].prerequisites = [data.topics[1].id]; }],
    ["dependency-cycle", data => { data.topics[0].prerequisites = [data.topics[1].id]; data.topics[1].prerequisites = [data.topics[0].id]; }],
  ]) {
    const invalid = structuredClone(js); mutate(invalid);
    assert(validateCurriculum(invalid).some(issue => issue.code === code), `Reject ${code}`);
  }
  let runnable = 0, restricted = 0, practices = 0, parsedFiles = 0;
  const parse = (code, label) => {
    const source = ts.createSourceFile(`${label}.js`, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    assert.deepEqual(source.parseDiagnostics.map(issue => ts.flattenDiagnosticMessageText(issue.messageText, " ")), [], label);
    parsedFiles++;
  };
  const { parseFragment } = await import("parse5");
  for (const lesson of JAVASCRIPT_LESSONS) {
    for (const field of ["title", "summary", "what", "why", "how"]) {
      assert.notEqual(lesson[field].en, lesson[field].tr, `${lesson.id}: original EN/TR ${field}`);
      assert(!/\b(?:TODO|TBD|lorem ipsum|coming soon)\b/i.test(lesson[field].en + lesson[field].tr));
    }
    for (const example of lesson.examples) {
      assert.equal(example.runtime, "native-worker"); assert(example.code.length <= 100000);
      if (example.executable) {
        runnable++; assert.equal(typeof example.expectedOutput?.value, "string");
        parse(example.code, `${lesson.slug}/${example.id}`);
      } else {
        restricted++; assert.equal(example.executionScope, "host-dependent");
        assert(example.expectedBehavior.en && example.expectedBehavior.tr);
        assert.equal(example.expectedOutput, undefined, "Do not fabricate host stdout");
        let filename = "snippet.js";
        const blocks = example.code.split(/^\/\/ file: (.+)\r?\n/gm);
        for (let index = 0; index < blocks.length; index++) {
          if (index % 2) { filename = blocks[index]; continue; }
          const code = blocks[index].trim(); if (!code) continue;
          if (filename.endsWith(".json")) { JSON.parse(code); parsedFiles++; }
          else if (filename.endsWith(".html")) {
            const errors = []; parseFragment(code, { onParseError: error => errors.push(error.code) });
            assert.deepEqual(errors, [], `${lesson.id}: HTML structure`); parsedFiles++;
          } else parse(code, `${lesson.slug}/${filename}`);
        }
      }
    }
    if (lesson.practice) {
      practices++;
      if(lesson.examples.some(example => example.executable)) {
        parse(lesson.practice.code, `${lesson.slug}/starter`); parse(lesson.practice.solution, `${lesson.slug}/solution`);
      } else assert(lesson.practice.reviewReason?.en && lesson.practice.reviewReason?.tr, 'Host-only practice must explain its review boundary');
      assert.notEqual(lesson.practice.prompt.en, lesson.practice.prompt.tr);
      assert.notEqual(lesson.practice.hint.en, lesson.practice.hint.tr);
    }
  }
  assert.equal(runnable, 158); assert.equal(restricted, 30); assert.equal(practices, 83);
  const ids = js.topics.map(topic => topic.id);
  const oldIds = ["javascript:foundations:let-const", "javascript:array:map"];
  assert.deepEqual(curriculumProgress(ids, [...oldIds, oldIds[0], "list-append", "missing"]), { completed: 2, completedIds: new Set(oldIds), total: 133, percent: Math.round(200 / 133) });
  for (const view of [projectHome(js), projectLearn(js), projectExplore(js)]) {
    assert.deepEqual(view.topics.map(topic => topic.id), ids);
    assert(!JSON.stringify(view).includes('"examples"')); assert(!JSON.stringify(view).includes('"what"'));
  }
  for (const [index, topic] of js.topics.entries()) {
    const navigation = getLearningContext(js, topic.id);
    assert.equal(navigation.previous?.id, ids[index - 1]); assert.equal(navigation.next?.id, ids[index + 1]);
    assert.equal(js.chapters.flatMap(chapter => chapter.topicIds).filter(id => id === topic.id).length, 1);
    assert.equal(js.categories.flatMap(category => category.topicIds).filter(id => id === topic.id).length, 1);
  }
  for (const old of compatibility) assert(js.topics.some(topic => topic.id === old.id && topic.href === old.href));
  const queries = ["console.log", "değişken", "closure", "kapsam", "hoisting", "promise", "DOM", "module", "Unicode", "prototype", "iptal"];
  const index = projectExplore(js), elapsed = [];
  for (const query of ["map", "array map"]) assert.equal(searchCurriculum(index, query)[0].topic.id, "javascript:array:map", `${query}: explicit API lookup remains first`);
  for (const query of queries) assert(searchCurriculum(index, query).length, `${query}: discoverable`);
  for (let round = 0; round < 100; round++) {
    const start = performance.now(); for (const query of queries) searchCurriculum(index, query);
    elapsed.push((performance.now() - start) / queries.length);
  }
  elapsed.sort((a,b) => a-b); assert(elapsed[95] < 5, "Keep existing 5ms search p95 budget");
  console.log(`JavaScript lessons passed: 90 new + 3 preserved bilingual lessons, 40 preserved references; 133 topics, 25 unified chapters, 21 categories; ${runnable} runnable examples + ${practices} practice items (execution is a separate Chromium gate); 30 truthful host-only samples; ${parsedFiles} parsed source/markup/config blocks; graph/negative fixtures, identity, progress, projection and search checks passed; search p95 ${elapsed[95].toFixed(3)}ms.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
