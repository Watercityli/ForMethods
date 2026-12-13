import { technologies } from "@/lib/technologies";
import type { Bilingual } from "@/lib/reference";
import type { CurriculumData, CurriculumDetail } from "./types";
import { validateLessonPresentation } from "./lesson-presentation";

export type CurriculumIssue = { code: string; message: string };
/** Build/editor validation; never executed on each browser render. */
export function validateCurriculum(
  curriculum: CurriculumData,
  details?: ReadonlyMap<string, CurriculumDetail>,
  originalRoutes: readonly { id: string; href: string }[] = curriculum.legacyRoutes,
): CurriculumIssue[] {
  const issues: CurriculumIssue[] = [];
  const report = (code: string, message: string) => issues.push({ code, message: `${curriculum.technology}: ${message}` });
  const bilingual = (value: Bilingual | undefined, label: string, minimum = 2) => {
    for (const locale of ["en", "tr"] as const)
      if (typeof value?.[locale] !== "string" || value[locale].trim().length < minimum)
        report("localization", `${label}: missing meaningful ${locale} content`);
  };
  const ids = new Set<string>(), routes = new Set<string>();
  const categories = new Map(curriculum.categories.map((category) => [category.id, category]));
  const chapters = new Map(curriculum.chapters.map((chapter) => [chapter.id, chapter]));
  const topicById = new Map(curriculum.topics.map((topic) => [topic.id, topic]));
  if (!curriculum.topics.length) report("empty-curriculum", "no published topics");
  if (categories.size !== curriculum.categories.length) report("duplicate-category", "duplicate category ID");
  if (chapters.size !== curriculum.chapters.length) report("duplicate-chapter", "duplicate chapter ID");
  for (const topic of curriculum.topics) {
    if (ids.has(topic.id)) report("duplicate-id", `duplicate topic ${topic.id}`);
    if (routes.has(topic.href)) report("duplicate-route", `duplicate detail route ${topic.href}`);
    ids.add(topic.id); routes.add(topic.href);
    if (!topic.id.trim() || topic.technology !== curriculum.technology ||
      (curriculum.technology !== "python" && !topic.id.startsWith(`${curriculum.technology}:`)) ||
      (topic.contentSource === "lesson" && !topic.id.startsWith(`${curriculum.technology}:`)))
      report("identity", `${topic.id}: invalid technology-scoped identity`);
    if (!categories.has(topic.category)) report("category", `${topic.id}: unknown category ${topic.category}`);
    if (!chapters.has(topic.chapterId)) report("chapter", `${topic.id}: unknown chapter ${topic.chapterId}`);
    if (!Number.isInteger(topic.order) || topic.order < 1) report("learning-order", `${topic.id}: missing positive learning order`);
    bilingual(topic.title, `${topic.id} title`); bilingual(topic.summary, `${topic.id} summary`, 8);
    if (!topic.name.trim() || !topic.slug.trim()) report("empty-topic", `${topic.id}: empty name or slug`);
    const expectedHref = topic.contentSource === "lesson"
      ? `${technologies[topic.technology].prefix}/lessons/${topic.slug}`
      : topic.technology === "python" ? `/methods/${topic.category}/${topic.slug}`
        : `${technologies[topic.technology].referencePrefix}/${topic.category}/${topic.slug}`;
    if (topic.href !== expectedHref) report("detail-link", `${topic.id}: expected detail route ${expectedHref}, received ${topic.href}`);
    const playground = `${technologies[topic.technology].prefix}/playground`;
    if (topic.playgroundHref.split("?")[0] !== playground)
      report("playground-link", `${topic.id}: invalid Playground route ${topic.playgroundHref}`);
    const query = new URLSearchParams(topic.playgroundHref.split("?")[1] ?? "");
    if (query.get("example") !== topic.id || [...query.keys()].some((key) => key !== "example"))
      report("playground-link", `${topic.id}: Playground example must use its canonical identity`);
    if (topic.runtime !== technologies[topic.technology].runtime) report("runtime", `${topic.id}: unsupported runtime ${topic.runtime}`);
    for (const id of topic.prerequisites) {
      const prerequisite = topicById.get(id);
      if (!prerequisite) report("prerequisite", `${topic.id}: unknown prerequisite ${id}`);
      else if (prerequisite.order >= topic.order) report("prerequisite-order", `${topic.id}: prerequisite ${id} does not precede it`);
    }
    for (const id of topic.related) if (!topicById.has(id)) report("related", `${topic.id}: unknown related topic ${id}`);
    for (const id of topic.comparisonIds)
      if (!curriculum.comparisons.some((comparison) => comparison.id === id && comparison.topicIds.includes(topic.id)))
        report("comparison", `${topic.id}: unresolved comparison ${id}`);
  }
  const timeline: string[] = [];
  for (const chapter of curriculum.chapters) {
    bilingual(chapter.title, `${chapter.id} title`); bilingual(chapter.description, `${chapter.id} description`, 8);
    if (["cpp", "javascript", "csharp", "html", "css"].includes(curriculum.technology) && [chapter.title.en, chapter.title.tr].some(title => /^\s*\d+\s*\//.test(title)))
      report("chapter-numbering", `${chapter.id}: chapter titles must not repeat the timeline ordinal`);
    if (!chapter.topicIds.length) report("empty-chapter", `${chapter.id}: empty published chapter`);
    for (const id of chapter.topicIds) {
      timeline.push(id);
      const topic = topicById.get(id);
      if (!topic) report("timeline-topic", `${chapter.id}: unknown topic ${id}`);
      else if (topic.chapterId !== chapter.id) report("chapter-placement", `${id}: chapter metadata disagrees with timeline`);
    }
  }
  const explore: string[] = [];
  for (const category of curriculum.categories) {
    bilingual(category.title, `${category.id} title`); bilingual(category.summary, `${category.id} summary`, 8);
    if (!category.topicIds.length) report("empty-category", `${category.id}: no published topics`);
    for (const id of category.topicIds) {
      explore.push(id);
      const topic = topicById.get(id);
      if (!topic) report("explore-topic", `${category.id}: unknown topic ${id}`);
      else if (topic.category !== category.id) report("category-placement", `${id}: primary category disagrees with Explore`);
    }
  }
  for (const [name, placements] of [["timeline", timeline], ["explore", explore]] as const) {
    const counts = new Map<string, number>();
    placements.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
    for (const id of ids) if (counts.get(id) !== 1)
      report(`${name}-coverage`, `${id}: must appear exactly once in ${name}; found ${counts.get(id) ?? 0}`);
    if (placements.length !== curriculum.topics.length) report("progress-total", `${name} total ${placements.length} disagrees with ${curriculum.topics.length} published topics`);
  }
  if (timeline.some((id, index) => curriculum.topics[index]?.id !== id || curriculum.topics[index]?.order !== index + 1))
    report("navigation-order", "topic order must match the complete flattened chapter navigation");
  const colors = new Map<string, "visiting" | "done">();
  const visit = (id: string) => {
    if (colors.get(id) === "visiting") { report("dependency-cycle", `prerequisite cycle at ${id}`); return; }
    if (colors.has(id)) return;
    colors.set(id, "visiting");
    topicById.get(id)?.prerequisites.forEach((prerequisite) => { if (topicById.has(prerequisite)) visit(prerequisite); });
    colors.set(id, "done");
  };
  ids.forEach(visit);
  const comparisonIds = new Set<string>();
  for (const comparison of curriculum.comparisons) {
    if (comparisonIds.has(comparison.id)) report("duplicate-comparison", `duplicate comparison ${comparison.id}`);
    comparisonIds.add(comparison.id);
    if (!comparison.href.startsWith(`${technologies[curriculum.technology].prefix}/compare#`)) report("comparison-link", `${comparison.id}: invalid comparison route`);
    if (!comparison.topicIds.length) report("comparison", `${comparison.id}: no relevant published topics`);
    for (const id of comparison.topicIds) if (!ids.has(id)) report("comparison", `${comparison.id}: missing comparison topic ${id}`);
  }
  for (const original of originalRoutes) {
    const topic = topicById.get(original.id);
    if (!topic || topic.href !== original.href || topic.contentSource !== "legacy")
      report("compatibility", `legacy ID/URL must remain available: ${original.id} → ${original.href}`);
  }
  const authoredOrders = new Map<string, Map<number, string>>();
  if (details) for (const topic of curriculum.topics) {
    const detail = details.get(topic.id);
    if (!detail || detail.topicId !== topic.id) { report("missing-detail", `${topic.id}: missing detail content`); continue; }
    bilingual(detail.explanation, `${topic.id} explanation`, 20);
    if (!detail.examples.length) report("examples", `${topic.id}: no introductory example`);
    detail.commonMistakes.forEach((mistake, index) => bilingual(mistake, `${topic.id} common mistake ${index}`, 8));
    const exampleIds = new Set<string>();
    for (const example of detail.examples) {
      if (exampleIds.has(example.id)) report("example-id", `${topic.id}: duplicate example ${example.id}`);
      exampleIds.add(example.id);
      bilingual(example.title, `${topic.id}/${example.id} title`);
      bilingual(example.explanation, `${topic.id}/${example.id} explanation`, 8);
      if (example.expectedBehavior) bilingual(example.expectedBehavior, `${topic.id}/${example.id} expected behavior`, 8);
      if (example.executionScope && ((example.executable && example.executionScope !== "browser") || (!example.executable && example.executionScope === "browser")))
        report("runtime", `${topic.id}/${example.id}: execution scope contradicts executable metadata`);
      if (example.executionScope && !example.executable && !example.expectedBehavior)
        report("runtime", `${topic.id}/${example.id}: restricted example must explain its execution limitation`);
      if (topic.technology === "cpp" && example.stdin && example.stdin.length > 16000)
        report("runtime", `${topic.id}/${example.id}: sample stdin exceeds the existing runtime limit`);
      if (!example.code.trim()) report("examples", `${topic.id}/${example.id}: empty source code`);
      if (example.executable && (example.runtime !== topic.runtime || !topic.executable)) report("runtime", `${topic.id}/${example.id}: unsupported execution claim`);
      if (example.expectedOutput && (example.expectedOutput.kind !== "stdout" || typeof example.expectedOutput.value !== "string" || example.runtime === "web-preview"))
        report("expected-output", `${topic.id}/${example.id}: invalid expected stdout metadata`);
      if (example.runtime === "native-worker" && example.executable && /\b(?:document|window|fetch|WebSocket)\s*[.(]/.test(example.code))
        report("runtime", `${topic.id}/${example.id}: unsupported browser/network API in isolated JavaScript Worker`);
    }
    if (detail.lesson) {
      const lesson = detail.lesson;
      if (lesson.id !== topic.id || lesson.technology !== topic.technology ||
        lesson.category !== topic.category || lesson.slug !== topic.slug || lesson.type !== topic.type)
        report("lesson-identity", `${topic.id}: authored lesson identity/type disagrees with canonical discovery metadata`);
      if (!Number.isInteger(lesson.order) || lesson.order < 1)
        report("lesson-order", `${topic.id}: authored lesson order must be a positive integer`);
      else {
        const orderGroup = `${topic.chapterId}:${topic.category}`;
        let orders = authoredOrders.get(orderGroup);
        if (!orders) { orders = new Map(); authoredOrders.set(orderGroup, orders); }
        const previous = orders.get(lesson.order);
        if (previous) report("lesson-order", `${topic.id}: authored order ${lesson.order} duplicates ${previous} within ${topic.chapterId}`);
        orders.set(lesson.order, topic.id);
      }
      for (const field of ["what", "why", "how"] as const) bilingual(lesson[field], `${topic.id} ${field}`, 35);
      issues.push(...validateLessonPresentation(lesson));
      if (lesson.practice) {
        bilingual(lesson.practice.prompt, `${topic.id} practice prompt`, 15);
        bilingual(lesson.practice.hint, `${topic.id} practice hint`, 15);
        const manualReview = Boolean(lesson.practice.reviewReason) && (!lesson.practice.validation || lesson.practice.validation.kind === "manual");
        if (lesson.practice.reviewReason) bilingual(lesson.practice.reviewReason, `${topic.id} practice review boundary`, 15);
        if ((!topic.executable && !manualReview) || !lesson.practice.code.trim() || !lesson.practice.solution.trim())
          report("practice", `${topic.id}: practice requires a supported topic, starter and solution`);
        if (topic.runtime === "web-preview") {
          if (topic.technology === "css" && !lesson.practice.html?.trim()) report("practice", `${topic.id}: CSS practice requires its paired HTML context`);
          bilingual(lesson.practice.expectedBehavior, `${topic.id} practice expected behavior`, 15);
          if (lesson.practice.expectedOutput !== undefined) report("expected-output", `${topic.id}: web practice describes behavior, not stdout`);
        } else if (typeof lesson.practice.expectedOutput !== "string" && !manualReview)
          report("practice", `${topic.id}: console practice requires expected stdout`);
      }
      if (!lesson.commonMistakes.length) report("empty-lesson", `${topic.id}: no common mistakes`);
      if (lesson.examples.length < 2) report("examples", `${topic.id}: foundation needs introductory and practical examples`);
      if (topic.executable !== lesson.examples.some((example) => example.executable && example.runtime === topic.runtime))
        report("executable-capability", `${topic.id}: topic execution eligibility disagrees with authored examples`);
      if (lesson.examples.some((example) => example.executable && example.runtime !== "web-preview" && !example.expectedOutput)) report("expected-output", `${topic.id}: runnable foundation lacks expected output`);
    }
  }
  return issues;
}
export function assertCurriculum(curriculum: CurriculumData, details?: ReadonlyMap<string, CurriculumDetail>, originals?: readonly { id: string; href: string }[]) {
  const issues = validateCurriculum(curriculum, details, originals);
  if (issues.length) throw new Error(issues.map((issue) => `[${issue.code}] ${issue.message}`).join("\n"));
}
