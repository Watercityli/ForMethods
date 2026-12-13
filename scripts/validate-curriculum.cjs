/* eslint-disable @typescript-eslint/no-require-imports -- Standalone curriculum/content validator. */
const { root } = require("./curriculum-loader.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { generateCurriculum } = require("../src/curriculum/generate.ts");
const { assertCurriculum, validateCurriculum } = require("../src/curriculum/validation.ts");
const { getTopicDetail } = require("../src/curriculum/detail-loaders.ts");
const { loadCurriculum } = require("../src/curriculum/registry.ts");
const { getLearningContext, searchCurriculum, topicText } = require("../src/curriculum/selectors.ts");
const { getCurriculumRoadmap } = require("../src/curriculum/roadmaps.ts");
const { PYTHON_LESSONS } = require("../src/curriculum/lessons/python.ts");
const { JAVASCRIPT_LESSONS } = require("../src/curriculum/lessons/javascript.ts");
const { CPP_LESSONS } = require("../src/curriculum/lessons/cpp.ts");
const { CSHARP_LESSONS } = require("../src/curriculum/lessons/csharp.ts");
const { HTML_LESSONS } = require("../src/curriculum/lessons/html.ts");
const { CSS_LESSONS } = require("../src/curriculum/lessons/css.ts");
const { CPP_ENTRIES } = require("../src/data/cpp/catalog.ts");
const curricula = generateCurriculum();
const legacyCompatibility = require("../src/curriculum/legacy-compatibility.json");

function validateSourceInputs() {
  const cases = [
    ["duplicate-id", PYTHON_LESSONS, structuredClone(PYTHON_LESSONS[0])],
    ["duplicate-route", PYTHON_LESSONS, { ...structuredClone(PYTHON_LESSONS[0]), id: "python:foundations:duplicate-route-fixture" }],
    ["category", CPP_ENTRIES, { ...structuredClone(CPP_ENTRIES[0]), id: "cpp:unregistered:source-fixture", category: "unregistered", slug: "source-fixture" }],
  ];
  for (const [code, source, fixture] of cases) {
    source.push(fixture);
    try {
      assert.throws(() => generateCurriculum(), (error) => error.message.includes(`[${code}]`), `Invalid source ${code} must fail before generated normalization`);
    } finally { source.pop(); }
  }
  // A valid lesson outside foundations joins its primary category's chapter.
  const lesson = { ...structuredClone(PYTHON_LESSONS[2]), id: "python:list:category-placement-fixture", category: "list", slug: "category-placement-fixture", order: 1 };
  PYTHON_LESSONS.push(lesson);
  try {
    const curriculum = generateCurriculum().python;
    const topic = curriculum.topics.find((item) => item.id === lesson.id);
    assert.equal(topic.chapterId, "python:chapter:collection-concepts");
    assert.ok(!curriculum.chapters.find((chapter) => chapter.id === "python:chapter:introduction").topicIds.includes(lesson.id));
    assertCurriculum(curriculum, undefined, legacyCompatibility.python);
  } finally { PYTHON_LESSONS.pop(); }
  return cases.length;
}
async function validateLessonNamespaces() {
  for (const [technology, lessons] of [["python", PYTHON_LESSONS], ["javascript", JAVASCRIPT_LESSONS], ["cpp", CPP_LESSONS], ["csharp", CSHARP_LESSONS], ["html", HTML_LESSONS], ["css", CSS_LESSONS]]) {
    const curriculum = await loadCurriculum(technology);
    const lesson = lessons[lessons.length - 1];
    const topic = curriculum.topics.find((item) => item.id === lesson.id);
    const originalId = lesson.id;
    const fixtureId = `${technology}:control-flow:namespace-fixture`;
    // Mutate only in-memory editorial/index objects; no generated files change.
    lesson.id = fixtureId; topic.id = fixtureId;
    try {
      const detail = await getTopicDetail(fixtureId);
      assert.equal(detail?.lesson, lesson, `${technology}: authored lookup must follow canonical contentSource, independent of ID namespace`);
      assert.equal(detail.topicId, fixtureId);
    } finally { lesson.id = originalId; topic.id = originalId; }
  }
  return 6;
}
function validateBrokenFixtures() {
  const cases = [
    ["duplicate-id", (data) => { data.topics[1].id = data.topics[0].id; }],
    ["duplicate-route", (data) => { data.topics[1].href = data.topics[0].href; }],
    ["category", (data) => { data.topics[0].category = "missing-category"; }],
    ["chapter", (data) => { data.topics[0].chapterId = "missing-chapter"; }],
    ["learning-order", (data) => { data.topics[0].order = 0; }],
    ["timeline-coverage", (data) => { data.chapters[0].topicIds.pop(); }],
    ["timeline-coverage", (data) => { data.chapters[0].topicIds.push(data.chapters[0].topicIds[0]); }],
    ["explore-coverage", (data) => { data.categories[0].topicIds.pop(); }],
    ["explore-coverage", (data) => { data.categories[0].topicIds.push(data.categories[0].topicIds[0]); }],
    ["prerequisite", (data) => { data.topics[0].prerequisites = ["missing-topic"]; }],
    ["prerequisite-order", (data) => { data.topics[0].prerequisites = [data.topics[1].id]; }],
    ["dependency-cycle", (data) => { data.topics[0].prerequisites = [data.topics[1].id]; data.topics[1].prerequisites = [data.topics[0].id]; }],
    ["related", (data) => { data.topics[0].related.push("missing-topic"); }],
    ["comparison", (data) => { data.topics[0].comparisonIds.push("missing-comparison"); }],
    ["localization", (data) => { data.topics[0].title.tr = ""; }],
    ["empty-topic", (data) => { data.topics[0].name = ""; }],
    ["detail-link", (data) => { data.topics[0].href = "/broken"; }],
    ["playground-link", (data) => { data.topics[0].playgroundHref = "/playground?example=wrong"; }],
    ["runtime", (data) => { data.topics[0].runtime = "web-preview"; }],
    ["compatibility", (data) => { data.topics.find((topic) => topic.contentSource === "legacy").href = "/broken-old-bookmark"; }],
    ["navigation-order", (data) => { [data.topics[0], data.topics[1]] = [data.topics[1], data.topics[0]]; }],
    ["progress-total", (data) => { data.chapters[0].topicIds.push(data.topics[0].id); }],
  ];
  for (const [code, mutate] of cases) {
    const data = structuredClone(curricula.python);
    mutate(data);
    assert.ok(validateCurriculum(data, undefined, curricula.python.legacyRoutes).some((issue) => issue.code === code), `Broken ${code} fixture was not rejected`);
  }
  return cases.length;
}
function validateRoadmap(curriculum) {
  const roadmap = getCurriculumRoadmap(curriculum);
  const allNodes = roadmap.chapters.flatMap((chapter) => [chapter, ...chapter.competencies]);
  const ids = new Set(allNodes.map((item) => item.id));
  assert.equal(ids.size, allNodes.length, `${curriculum.technology}: duplicate roadmap IDs`);
  const covered = new Set();
  for (const item of allNodes) {
    assert.ok(item.title.en.trim() && item.title.tr.trim(), `${item.id}: EN/TR roadmap title`);
    for (const id of item.prerequisiteIds) assert.ok(ids.has(id), `${item.id}: missing roadmap prerequisite ${id}`);
    for (const id of item.publishedTopicIds ?? []) {
      assert.ok(curriculum.topics.some((topic) => topic.id === id), `${item.id}: invalid published coverage ${id}`);
      covered.add(id);
    }
    if (item.status === "planned") assert.equal(item.validation, "not-published", `${item.id}: planned coverage cannot claim publication validation`);
  }
  assert.equal(covered.size, curriculum.topics.length, `${curriculum.technology}: roadmap must identify all existing published coverage`);
  const states = new Map();
  const visit = (id) => {
    assert.notEqual(states.get(id), "visiting", `${curriculum.technology}: roadmap prerequisite cycle at ${id}`);
    if (states.get(id) === "done") return;
    states.set(id, "visiting"); allNodes.find((item) => item.id === id).prerequisiteIds.forEach(visit); states.set(id, "done");
  };
  ids.forEach(visit);
  return roadmap;
}
async function validateBrokenDetails() {
  const curriculum = curricula.javascript;
  const originals = new Map(await Promise.all(curriculum.topics.map(async (topic) => [topic.id, await getTopicDetail(topic.id)])));
  const id = "javascript:foundations:let-const";
  const cases = [
    ["missing-detail", (details) => { details.delete(id); }],
    ["localization", (details) => { details.get(id).explanation.tr = ""; }],
    ["localization", (details) => { details.get(id).lesson.how.tr = ""; }],
    ["localization", (details) => { details.get(id).examples[0].explanation.tr = ""; }],
    ["examples", (details) => { details.get(id).examples = []; }],
    ["examples", (details) => { details.get(id).examples[0].code = ""; }],
    ["example-id", (details) => { details.get(id).examples[1].id = details.get(id).examples[0].id; }],
    ["runtime", (details) => { details.get(id).examples[0].runtime = "pyodide"; }],
    ["runtime", (details) => { details.get(id).examples[0].code = "console.log(document.body);"; }],
    ["executable-capability", (details) => { details.get(id).lesson.examples.forEach((example) => { example.executable = false; }); }],
    ["expected-output", (details) => { details.get(id).examples[0].expectedOutput.kind = "preview"; }],
    ["expected-output", (details) => { delete details.get(id).lesson.examples[0].expectedOutput; }],
    ["empty-lesson", (details) => { details.get(id).lesson.commonMistakes = []; }],
    ["lesson-order", (details) => { details.get(id).lesson.order = 0; }],
    ["lesson-order", (details) => { details.get("javascript:foundations:primitive-types").lesson.order = details.get(id).lesson.order; }],
    ["lesson-identity", (details) => { details.get(id).lesson.id = "javascript:foundations:wrong-id"; }],
    ["lesson-identity", (details) => { details.get(id).lesson.technology = "python"; }],
    ["lesson-identity", (details) => { details.get(id).lesson.category = "array"; }],
    ["lesson-identity", (details) => { details.get(id).lesson.slug = "wrong-slug"; }],
  ];
  for (const [code, mutate] of cases) {
    const details = structuredClone(originals);
    mutate(details);
    assert.ok(validateCurriculum(curriculum, details).some((issue) => issue.code === code), `Broken detail ${code} fixture was not rejected`);
  }
  return cases.length;
}
async function validateUnsupportedExamples() {
  const lesson = JAVASCRIPT_LESSONS[0], originalExamples = lesson.examples, originalPractice = lesson.practice;
  try {
    // This fixture changes the topic into an unsupported DOM/network lesson;
    // its real console exercise is unrelated to the synthetic capability test.
    delete lesson.practice;
    lesson.examples = originalExamples.map((example, index) => {
      const readOnly = { ...structuredClone(example), executable: false,
        code: index === 0 ? "document.body.textContent = 'Browser document';" : "fetch('/example-resource');" };
      delete readOnly.expectedOutput;
      return readOnly;
    });
    const curriculum = generateCurriculum().javascript;
    const topic = curriculum.topics.find((item) => item.id === lesson.id);
    assert.equal(topic.executable, false, "Unsupported examples cannot publish a runnable topic claim");
    const details = new Map(await Promise.all(curriculum.topics.map(async (item) => [item.id, await getTopicDetail(item.id)])));
    assertCurriculum(curriculum, details, legacyCompatibility.javascript);
    // Mixed lessons remain runnable, but only their eligible samples can run.
    lesson.examples[1] = originalExamples[1];
    const mixed = generateCurriculum().javascript;
    assert.equal(mixed.topics.find((item) => item.id === lesson.id).executable, true);
    const mixedDetails = new Map(await Promise.all(mixed.topics.map(async (item) => [item.id, await getTopicDetail(item.id)])));
    assertCurriculum(mixed, mixedDetails, legacyCompatibility.javascript);
  } finally { lesson.examples = originalExamples; lesson.practice = originalPractice; }
}
function validateSearchCompatibility() {
  let checks = 0;
  const relevanceChecks = [
    ["python", "append", "list-append"],
    ["python", "apend", "list-append"],
    ["python", "add item to list", "list-append"],
    ["python", "listeye ekle", "list-append"],
    ["python", "listeye eleman ekle", "list-append"],
    ["python", "dictionary safe access", "dict-get"],
    ["python", "split text", "str-split"],
    ["python", "metni parcalara ayir", "str-split"],
    ["python", "sort", "list-sort"],
    ["python", "ters çevir", "list-reverse"],
    ["cpp", "cin", "cpp:io:cin-numbers"],
    ["cpp", "sort", "cpp:algorithms:sort"],
    ["cpp", "pushback", "cpp:string:push_back"],
    ["cpp", "operator[]", "cpp:string:operator-subscript"],
    ["cpp", "listeye ekle", "cpp:vector:push_back"],
    ["javascript", "map", "javascript:array:map"],
    ["javascript", "filter", "javascript:array:filter"],
    ["javascript", "fiter", "javascript:array:filter"],
    ["javascript", "for each", "javascript:array:forEach"],
    ["javascript", "diziye ekle", "javascript:array:push"],
    ["javascript", "ters çevir", "javascript:array:immutable-array-updates"],
    ["csharp", "Select", "csharp:linq:Select"],
    ["csharp", "TryGetValue", "csharp:dictionary:TryGetValue"],
    ["csharp", "listeye ekle", "csharp:list:Add"],
    ["csharp", "ters çevir", "csharp:array:Reverse"],
    ["html", "form", "html:forms:form"],
    ["html", "link", "html:document:link"],
    ["html", "<button>", "html:forms:button"],
    ["html", "buton", "html:forms:button"],
    ["css", "padding", "css:box:padding"],
    ["css", "margin", "css:box:margin"],
    ["css", ":hover", "css:selectors:interactive-selectors"],
    ["css", "@media", "css:responsive:at-media"],
    ["css", "ortalama", "css:flex:justify-content"],
  ];
  for (const locale of ["en", "tr"]) {
    for (const [technology, query, expectedId] of relevanceChecks) {
      const hits = searchCurriculum(curricula[technology], query, locale);
      assert.equal(
        hits[0]?.topic.id,
        expectedId,
        `${technology} (${locale}): expected ${expectedId} #1 for ${JSON.stringify(query)}, got ${hits[0]?.topic.id}`,
      );
      checks++;
    }
  }
  for (const technology of Object.keys(curricula)) {
    const emptyHits = searchCurriculum(curricula[technology], "", "en");
    assert.equal(
      emptyHits.length,
      curricula[technology].topics.length,
      `${technology}: empty query must return all topics`,
    );
    checks++;
  }
  return checks;
}
async function executeJavascript(code) {
  const worker = fs.readFileSync(path.join(root, "public", "javascript-worker.js"), "utf8");
  let resolveResult;
  const promise = new Promise((resolve) => { resolveResult = resolve; });
  const timers = new Set();
  // Match available, non-network Worker host APIs. This is a fast validation
  // harness; authored JS also runs in real Chromium Workers in its focused test.
  const context = vm.createContext({ performance, structuredClone, AbortController, TextEncoder, TextDecoder, queueMicrotask, clearTimeout, code, postMessage: (data) => { if (data.type === "done") resolveResult(data); },
    setTimeout: (callback, delay) => { const timer = setTimeout(callback, delay); timers.add(timer); return timer; } });
  vm.runInContext("self = globalThis; addEventListener = (type, handler) => { if (type === 'message') dispatch = handler; };", context);
  let deadline;
  try {
    vm.runInContext(worker, context, { timeout: 1000 });
    vm.runInContext("dispatch({ data: { token: 'curriculum-validation', code } });", context, { timeout: 1000 });
    return await Promise.race([promise, new Promise((_, reject) => { deadline = setTimeout(() => reject(new Error("Curriculum JavaScript example timed out")), 2500); })]);
  } finally { clearTimeout(deadline); for (const timer of timers) clearTimeout(timer); }
}
async function main() {
  let topics = 0, chapters = 0, roadmapPlanned = 0;
  for (const [technology, data] of Object.entries(curricula)) {
    assert.equal(fs.readFileSync(path.join(root, "src", "curriculum", "indexes", `${technology}.json`), "utf8"), JSON.stringify(data) + "\n", `${technology}: stale generated index`);
    const details = new Map(await Promise.all(data.topics.map(async (topic) => [topic.id, await getTopicDetail(topic.id)])));
    assertCurriculum(data, details, legacyCompatibility[technology]);
    for (let index = 0; index < data.topics.length; index++) {
      const topic = data.topics[index], context = getLearningContext(data, topic.id);
      assert.equal(context.position, index + 1); assert.equal(context.total, data.topics.length);
      assert.equal(context.previous?.id, data.topics[index - 1]?.id); assert.equal(context.next?.id, data.topics[index + 1]?.id);
      assert.equal(context.chapter.id, topic.chapterId);
      for (const locale of ["en", "tr"]) assert.ok(topicText(topic, locale).summary.trim());
    }
    const roadmap = validateRoadmap(data);
    const planned = roadmap.chapters.flatMap((chapter) => chapter.competencies).filter((item) => item.status === "planned").length;
    roadmapPlanned += planned;
    console.log(`${technology}: ${data.topics.length} published topics, ${data.chapters.length} complete Learn chapters, ${data.categories.length} primary Explore categories; ${roadmap.chapters.length} roadmap chapters, ${planned} unpublished competencies`);
    topics += data.topics.length; chapters += data.chapters.length;
  }
  const negative = validateSourceInputs() + validateBrokenFixtures() + await validateBrokenDetails();
  const namespaces = await validateLessonNamespaces(), searches = validateSearchCompatibility();
  await validateUnsupportedExamples();
  if (process.argv.includes("--metadata-only") || process.env.FORMETHODS_CURRICULUM_METADATA_ONLY === "1") {
    console.log(`Curriculum metadata passed: ${topics} topics, ${chapters} chapters, ${negative} invalid fixtures rejected, ${namespaces} namespaces, ${searches} legacy search checks. Runtime execution is an explicit separate gate.`);
    return;
  }
  const { loadPyodide } = require("pyodide");
  const python = await loadPyodide({ indexURL: path.join(root, "node_modules", "pyodide") + path.sep });
  let output = [], pythonExamples = 0, practices = 0, readOnly = 0;
  python.setStdout({ batched: (line) => output.push(line) });
  async function executePython(code, expected, label, stdin = "") {
    output = [];
    const globals = python.toPy({ __name__: "__main__" });
    globals.set("_stdin_text", stdin);
    python.runPython("import io as _io, sys as _sys\n_saved_stdin = _sys.stdin\n_sys.stdin = _io.StringIO(_stdin_text)", { globals });
    try {
      await python.runPythonAsync(code, { globals });
      assert.equal(output.join("\n").trimEnd(), expected.trimEnd(), `${label}: actual Python stdout`);
    } finally { python.runPython("_sys.stdin = _saved_stdin", { globals }); globals.destroy(); }
  }
  for (const lesson of PYTHON_LESSONS) for (const example of lesson.examples) {
    if (!example.executable) {
      assert.ok(["host-dependent", "runtime-unsupported", "conceptual"].includes(example.executionScope), "Read-only Python needs an explicit host/input capability boundary");
      assert.ok(example.expectedBehavior?.en && example.expectedBehavior?.tr, "Read-only input requires bilingual runtime behavior");
      assert.equal(example.expectedOutput, undefined, "Unsupported stdin must not promise fabricated stdout");
      readOnly++; continue;
    }
    await executePython(example.code, example.expectedOutput.value, `${lesson.id}/${example.id}`, example.stdin);
    // Inspect real syntax trees rather than matching the word input in prose/comments.
    const inputCalls = python.runPython(`import ast\nsum(isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'input' for node in ast.walk(ast.parse(${JSON.stringify(example.code)})))`);
    if (inputCalls) assert.equal(typeof example.stdin, "string", `${lesson.id}: input examples need deterministic sample stdin`);
    pythonExamples++;
  }
  for (const lesson of PYTHON_LESSONS) if (lesson.practice) {
    if (lesson.practice.reviewReason) continue;
    await executePython(lesson.practice.solution, lesson.practice.expectedOutput, `${lesson.id}/practice`, lesson.practice.stdin); practices++;
  }
  let javascriptExamples = 0, javascriptPractices = 0, javascriptRestricted = 0;
  async function checkJavascript(code, expected, label) {
    const result = await executeJavascript(code);
    assert.equal(result.error, "", `${label}: JavaScript error`);
    assert.equal(result.stderr, "", `${label}: JavaScript stderr`);
    assert.equal(result.stdout.replace(/\n$/, ""), expected, `${label}: actual Worker stdout`);
  }
  for (const lesson of JAVASCRIPT_LESSONS) for (const example of lesson.examples) {
    if (!example.executable) { javascriptRestricted++; continue; }
    await checkJavascript(example.code, example.expectedOutput.value, `${lesson.id}/${example.id}`);
    javascriptExamples++;
  }
  for (const lesson of JAVASCRIPT_LESSONS) if (lesson.practice) {
    if (lesson.practice.reviewReason) continue;
    await checkJavascript(lesson.practice.solution, lesson.practice.expectedOutput, `${lesson.id}/practice`);
    javascriptPractices++;
  }
  console.log(`Curriculum passed: ${topics} topics, ${chapters} Learn chapters, ${negative} rejected invalid fixtures, ${namespaces} authored namespace checks, non-foundation category placement, read-only/mixed execution eligibility, ${searches} legacy search checks, ${pythonExamples} real Python examples, ${practices} real Python practice solutions, ${readOnly} correctly restricted Python examples, ${javascriptExamples} JavaScript examples + ${javascriptPractices} practice solutions in Worker VM harness, ${javascriptRestricted} host-only examples (not executed), ${roadmapPlanned} unpublished roadmap competencies. Real Chromium JS execution is a separate focused gate. Legacy IDs/routes and runtime capabilities remain compatible.`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
