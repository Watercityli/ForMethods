/* eslint-disable @typescript-eslint/no-require-imports -- Local authored C++ content validation. */
require("./curriculum-loader.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { performance } = require("node:perf_hooks");
const { CPP_LESSONS } = require("../src/curriculum/lessons/cpp.ts");
const { CPP_ENTRIES } = require("../src/data/cpp/catalog.ts");
const { generateCurriculum } = require("../src/curriculum/generate.ts");
const { getTopicDetail } = require("../src/curriculum/detail-loaders.ts");
const { assertCurriculum, validateCurriculum } = require("../src/curriculum/validation.ts");
const { cppLessonChapters } = require("../src/curriculum/cpp-path.ts");
const { getLearningContext } = require("../src/curriculum/selectors.ts");
const { projectHome, projectLearn, projectExplore } = require("../src/curriculum/projections.ts");
const { searchCurriculum } = require("../src/curriculum/selectors.ts");
const { curriculumProgress } = require("../src/curriculum/progress.ts");
const compatibility = require("../src/curriculum/legacy-compatibility.json").cpp;

async function main() {
  const cpp = generateCurriculum().cpp;
  const generated = JSON.parse(fs.readFileSync("src/curriculum/indexes/cpp.json", "utf8"));
  assert.deepEqual(cpp, generated, "Generated C++ discovery index must match its canonical source");
  const details = new Map(await Promise.all(cpp.topics.map(async topic => [topic.id, await getTopicDetail(topic.id)])));
  assertCurriculum(cpp, details, compatibility);
  assert.equal(cpp.topics.length, CPP_ENTRIES.length + CPP_LESSONS.length);
  assert.equal(CPP_ENTRIES.length, 121, "Original reference catalog remains intact");
  assert.equal(CPP_LESSONS.length, 96);
  assert.equal(cpp.topics.length, 217);
  assert.equal(cpp.chapters.length, 25);
  assert.equal(cpp.categories.length, 25);
  for (const locale of ["en", "tr"]) {
    const titles = cpp.chapters.map(chapter => chapter.title[locale]);
    assert.equal(new Set(titles).size, titles.length, `${locale}: distinct chapter purposes`);
    assert(titles.every(title => !/^\s*\d+\s*\//.test(title)), `${locale}: no second numbering sequence`);
    assert(cpp.chapters.every(chapter => chapter.description[locale].length <= 150 && !/[{}]/.test(chapter.description[locale])), `${locale}: compact prose summaries, not code fragments`);
    const invalid = { ...cpp, chapters: cpp.chapters.map((chapter, index) => index ? chapter : { ...chapter, title: { ...chapter.title, [locale]: `01 / ${chapter.title[locale]}` } }) };
    assert(validateCurriculum(invalid).some(issue => issue.code === "chapter-numbering"), `${locale}: numbering regressions must fail validation`);
  }
  const earlier = (prerequisite, dependent) => assert(cpp.topics.find(topic => topic.id === prerequisite).order < cpp.topics.find(topic => topic.id === dependent).order, `${prerequisite} must precede ${dependent}`);
  for (const [prerequisite, dependent] of [
    ["cpp:text:encoding-and-cstrings", "cpp:string:c_str"],
    ["cpp:library:iterators", "cpp:vector:insert"],
    ["cpp:library:complexity", "cpp:vector:reserve"],
    ["cpp:library:lambdas", "cpp:algorithms:remove_if"],
    ["cpp:oop:destructors", "cpp:memory:raii"],
    ["cpp:library:sequence-containers", "cpp:deque:insert"],
    ["cpp:library:pairs-and-tuples", "cpp:map:insert"],
    ["cpp:library:hash-containers", "cpp:unordered_set:contains"],
  ]) earlier(prerequisite, dependent);
  assert.equal(cpp.topics.find(topic => topic.id === "cpp:library:ordered-containers").chapterId, cpp.topics.find(topic => topic.id === "cpp:map:insert").chapterId);
  assert.equal(cpp.topics.find(topic => topic.id === "cpp:library:lambdas").chapterId, cpp.topics.find(topic => topic.id === "cpp:algorithms:remove_if").chapterId);
  for (const [index, topic] of cpp.topics.entries()) {
    const navigation = getLearningContext(cpp, topic.id);
    assert.equal(navigation.previous?.id, cpp.topics[index - 1]?.id);
    assert.equal(navigation.next?.id, cpp.topics[index + 1]?.id);
    assert.equal(navigation.position, index + 1);
  }
  const references = cpp.chapters.map(chapter => ({ ...chapter, topicIds: chapter.topicIds.filter(id => cpp.topics.find(topic => topic.id === id).contentSource === "legacy") })).filter(chapter => chapter.topicIds.length);
  assert.throws(() => cppLessonChapters(CPP_LESSONS.filter(lesson => lesson.slug !== "iterators"), references), /missing lesson/);
  const duplicateReferences = structuredClone(references);
  duplicateReferences[0].topicIds.push(duplicateReferences[0].topicIds[0]);
  assert.throws(() => cppLessonChapters(CPP_LESSONS, duplicateReferences), /exactly once/);
  let runnable = 0, restricted = 0, practices = 0;
  for (const lesson of CPP_LESSONS) {
    for (const field of ["title", "summary", "what", "why", "how"]) {
      assert.notEqual(lesson[field].en, lesson[field].tr, `${lesson.id}: original EN/TR ${field}`);
      assert(!/\b(?:TODO|TBD|lorem ipsum|coming soon)\b/i.test(lesson[field].en + lesson[field].tr), `${lesson.id}: no placeholder prose`);
    }
    for (const example of lesson.examples) {
      assert.equal(example.runtime, "clang-wasi");
      assert(example.code.length <= 100000 && (example.stdin?.length ?? 0) <= 16000);
      if (example.executable) {
        runnable++;
        assert.equal(example.executionScope, "browser");
        assert(example.code.includes("int main()"), `${lesson.id}: complete runnable program`);
        assert.equal(typeof example.expectedOutput?.value, "string");
      } else {
        restricted++;
        assert(["host-dependent", "runtime-unsupported", "conceptual"].includes(example.executionScope));
        assert(example.expectedBehavior?.en && example.expectedBehavior?.tr, `${lesson.id}: truthful restriction in both languages`);
      }
    }
    if (lesson.practice) {
      practices++;
      if(lesson.examples.some(example => example.executable)) assert(lesson.practice.solution.includes("int main()"));
      else assert(lesson.practice.reviewReason?.en && lesson.practice.reviewReason?.tr, 'Host-only practice must explain its review boundary');
      assert(lesson.practice.solution.length <= 100000 && (lesson.practice.stdin?.length ?? 0) <= 16000);
    }
  }
  const ids = cpp.topics.map(topic => topic.id);
  assert.deepEqual(curriculumProgress(ids, [ids[0], ids[0], "list-append", "missing"]), { completed: 1, completedIds: new Set([ids[0]]), total: ids.length, percent: Math.round(100 / ids.length) });
  for (const view of [projectHome(cpp), projectLearn(cpp), projectExplore(cpp)]) {
    assert.deepEqual(view.topics.map(topic => topic.id), ids);
    assert(!JSON.stringify(view).includes('"examples"'));
    assert(!JSON.stringify(view).includes('"what"'));
    assert(!JSON.stringify(view).includes('"prerequisites"'));
  }
  const queries = ["cout", "cin", "getline", "girdi", "özyineleme", "sahiplik", "concepts", "RAII", "karekök"];
  const index = projectExplore(cpp);
  for (const query of queries) assert(searchCurriculum(index, query).length, `${query}: discoverable C++ content`);
  const elapsed = [];
  for (let round = 0; round < 100; round++) {
    const start = performance.now();
    for (const query of queries) searchCurriculum(index, query);
    elapsed.push((performance.now() - start) / queries.length);
  }
  elapsed.sort((a, b) => a - b);
  assert(elapsed[95] < 5, "Existing current-search p95 budget remains 5 ms");
  console.log(`C++ lessons passed: ${CPP_LESSONS.length} original bilingual lessons, ${runnable} browser examples, ${restricted} explicitly restricted examples, ${practices} practice solutions; ${CPP_ENTRIES.length} original references; ${cpp.topics.length} topics, ${cpp.chapters.length} chapters, ${cpp.categories.length} categories. Search p95 ${elapsed[95].toFixed(3)} ms. Runtime execution is verified separately by cpp-curriculum Playwright.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
