// Editorial/build-only adapter. Discovery clients must never import this module.
import { METHODS } from "@/data/methods/index";
import { BEGINNER_PATH } from "@/data/learning-path";
import { CPP_ENTRIES, CPP_CATEGORIES } from "@/data/cpp/catalog";
import { cppPath, cppComparisons } from "@/data/cpp/learning";
import { JS_ENTRIES, JS_CATEGORIES } from "@/data/javascript/catalog";
import { javascriptComparisons } from "@/data/javascript/learning";
import { CS_ENTRIES, CS_CATEGORIES } from "@/data/csharp/catalog";
import { csharpComparisons } from "@/data/csharp/learning";
import { HTML_ENTRIES, HTML_CATEGORIES } from "@/data/web/html";
import { CSS_ENTRIES, CSS_CATEGORIES } from "@/data/web/css";
import { htmlComparisons, cssComparisons } from "@/data/web/learning";
import { comparisons } from "@/data/comparisons";
import { intents } from "@/data/discovery";
import { intentText, methodContent } from "@/lib/localized-content";
import { bi, referenceHref } from "@/lib/reference";
import { technologies, type Technology } from "@/lib/technologies";
import { normalizeCurriculumSearch } from "./selectors";
import { PYTHON_LESSONS } from "./lessons/python";
import { JAVASCRIPT_LESSONS } from "./lessons/javascript";
import { CPP_LESSONS } from "./lessons/cpp";
import { CSHARP_LESSONS } from "./lessons/csharp";
import { HTML_LESSONS, htmlLessonIdentity } from "./lessons/html";
import { CSS_LESSONS, cssLessonIdentity } from "./lessons/css";
import { cssLessonCategories, cssLessonChapters, cssReferencePrerequisites } from "./css-path";
import { htmlLessonCategories, htmlLessonChapters, htmlReferencePrerequisites } from "./html-path";
import { csharpLessonCategories, csharpLessonChapters, csharpReferencePrerequisites } from "./csharp-path";
import { cppLessonCategories, cppLessonChapters, cppReferencePrerequisites } from "./cpp-path";
import { pythonCategories, pythonLessonChapters } from "./python-path";
import { javascriptLessonCategories, javascriptLessonChapters, javascriptReferencePrerequisites } from "./javascript-path";
import type { CurriculumData, CurriculumTopic, CurriculumCategory, CurriculumChapter, CurriculumLesson, CurriculumStage } from "./types";

const pythonStepTr: Record<string, string> = {
  "list-append": "Büyüyen bir listenin sonuna tek öğe ekleyin.",
  "list-extend": "Başka bir yinelenebilirden birden fazla öğe ekleyin.",
  "list-insert": "Bir öğeyi belirli bir konuma yerleştirin.",
  "list-remove": "İlk eşleşen değeri listeden kaldırın.",
  "list-pop": "Bir öğeyi çıkarın ve çıkardığınız değeri kullanın.",
  "list-sort": "Liste değerlerini kullanışlı bir sıraya koyun.",
  "list-index": "Bir değerin ilk kez nerede geçtiğini bulun.",
  "list-count": "Bir değerin kaç kez geçtiğini ölçün.",
  "list-reverse": "Mevcut sırayı yerinde tersine çevirin.",
  "list-clear": "Aynı nesneyi koruyarak listeyi boşaltın.",
  "list-copy": "Deneme yapmak için ayrı bir yüzeysel kopya oluşturun.",
  "dict-get": "Hata üretmeden isteğe bağlı veri okuyun.",
  "dict-keys": "Bir kaydın içerdiği alanları inceleyin.",
  "dict-values": "Bir kayıttaki değerlerle çalışın.",
  "dict-items": "Anahtarları ve değerleri birlikte okuyun.",
  "dict-update": "Değişiklikleri mevcut bir kayda birleştirin.",
  "dict-setdefault": "Değeri okuyun veya eksikse oluşturun.",
  "dict-pop": "Bilinen bir anahtarı çıkarın ve değerini saklayın.",
  "dict-popitem": "En yeni anahtar-değer çiftini tüketin.",
  "dict-clear": "Bir sözlüğü yerinde sıfırlayın.",
  "dict-copy": "Değiştirmeden önce bir kaydı kopyalayın.",
  "str-split": "Bir iletiyi kullanışlı parçalara bölün.",
  "str-strip": "Kullanıcı girdisinin etrafındaki boşlukları temizleyin.",
  "str-lower": "Tutarlı karşılaştırmalar için metni küçük harfe çevirin.",
  "str-upper": "Etiketleri ve durum metinlerini biçimlendirin.",
  "str-replace": "Aslını değiştirmeden seçili metni yenileyin.",
  "str-find": "Eksik eşleşmeyi güvenle ele alarak metin arayın.",
  "str-index": "Bir işaretleyiciyi zorunlu tutun ve yoksa açık hata alın.",
  "str-startswith": "Dosya adı veya değer önekini denetleyin.",
  "str-endswith": "Dosya uzantısını veya sonekini denetleyin.",
  "str-join": "Birkaç parçadan tek bir metin kurun.",
  "str-partition": "Metni öngörülebilir üç parçaya ayırın.",
  "str-lstrip": "Sol kenardaki istenmeyen karakterleri kaldırın.",
  "str-rstrip": "Sağ kenardaki istenmeyen karakterleri kaldırın.",
  "str-title": "Başlık veya okunabilir etiket biçimlendirin.",
  "str-capitalize": "Cümlenin ilk karakterini büyük harf yapın.",
  "str-count": "Çakışmayan metin eşleşmelerini sayın.",
  "set-add": "Tekrar oluşturmadan değer toplayın.",
  "set-remove": "Varlığı zorunlu bir değeri kümeden çıkarın.",
  "set-discard": "İsteğe bağlı bir değeri güvenle çıkarın.",
  "set-update": "Başka bir koleksiyondan değerleri yerinde ekleyin.",
  "set-union": "Kaynakları değiştirmeden grupları birleştirin.",
  "set-intersection": "Grupların ortak değerlerini bulun.",
  "set-difference": "Değerleri dışladıktan sonra kalanı bulun.",
  "set-issubset": "Gerekli her değerin içerilip içerilmediğini denetleyin.",
  "set-issuperset": "Bir grubun diğerini kapsayıp kapsamadığını denetleyin.",
  "set-isdisjoint": "İki grubun ortak öğesi olmadığını denetleyin.",
  "set-pop": "Kimlik önemli değilken herhangi bir değeri tüketin.",
  "set-clear": "Kümeyi yerinde boşaltın.",
  "set-copy": "Bağımsız bir küme kopyası oluşturun.",
  "tuple-count": "Sabit dizide bir değerin kaç kez geçtiğini sayın.",
  "tuple-index": "Bir değerin ilk konumunu bulun.",
};

function computeStage(topic: CurriculumTopic, orderIndex: number, total: number): CurriculumStage {
  if (topic.difficulty === "advanced") return "mastery";
  if (topic.difficulty === "intermediate") return orderIndex >= total * 0.68 ? "mastery" : "core";
  if (topic.contentSource === "legacy" && orderIndex >= total * 0.55) return "mastery";
  return orderIndex < total * 0.34 ? "foundations" : "core";
}

function estimateLessonMinutes(lesson: CurriculumLesson): number {
  const words = `${lesson.what.en} ${lesson.why.en} ${lesson.how.en}`.trim().split(/\s+/).length;
  const reading = Math.max(2, Math.round(words / 110));
  const practice = lesson.practice ? 3 : 0;
  return Math.min(18, reading + Math.min(4, lesson.examples.length) + practice);
}

const foundationCategory: Omit<CurriculumCategory, "topicIds"> = {
  id: "foundations", title: bi("Getting started", "Başlangıç"),
  summary: bi("Understand named values, basic types, and expressions before using collections.", "Koleksiyonlara geçmeden adlandırılmış değerleri, temel türleri ve ifadeleri anlayın."),
  keywords: ["beginner", "fundamentals", "basics", "başlangıç", "temel"], symbol: "01",
};
const pythonReferencePrerequisites: Record<string, string[]> = {
  "list-sort": ["python:functions:lambda-recursion", "python:exceptions:handling"],
  "list-remove": ["python:exceptions:handling"],
  "str-isidentifier": ["python:modules:imports"],
  "dict-items": ["python:tuple:nested-unpacking"],
  "dict-setdefault": ["python:tuple:nested-unpacking", "list-append"],
  "str-format_map": ["python:dict:dictionary-basics"],
  "str-translate": ["python:dict:dictionary-basics"],
};

function base(technology: Technology) {
  return { technology, chapterId: "", order: 0, difficulty: "beginner" as const,
    runtime: technologies[technology].runtime, executable: true, contentSource: "legacy" as const,
    playgroundHref: `${technologies[technology].prefix}/playground`, prerequisites: [] as string[], comparisonIds: [] as string[] };
}
function lessonSummary(lesson: CurriculumLesson): CurriculumTopic {
  return { ...base(lesson.technology), id: lesson.id, category: lesson.category, slug: lesson.slug,
    type: lesson.type, difficulty: lesson.difficulty, hasPractice: Boolean(lesson.practice),
    estimatedMinutes: estimateLessonMinutes(lesson),
    title: lesson.title, summary: lesson.summary,
    name: lesson.title.en, signature: lesson.syntax, aliases: [], keywords: lesson.keywords,
    prerequisites: lesson.prerequisites, related: lesson.related, contentSource: "lesson",
    executable: lesson.examples.some((example) => example.executable && example.runtime === technologies[lesson.technology].runtime),
    playgroundHref: `${technologies[lesson.technology].prefix}/playground?example=${encodeURIComponent(lesson.id)}`,
    href: `${technologies[lesson.technology].prefix}/lessons/${lesson.slug}` };
}
function finish(technology: Technology, topics: CurriculumTopic[], categorySpecs: Omit<CurriculumCategory, "topicIds">[], sourceChapters: CurriculumChapter[], data: Pick<CurriculumData, "comparisons" | "home">): CurriculumData {
  // Check editorial inputs before Map construction or legacy timeline deduplication
  // can hide a duplicate or omit a topic with an unregistered primary category.
  const sourceIds = new Set<string>(), sourceRoutes = new Set<string>();
  const sourceCategories = new Set(categorySpecs.map((category) => category.id));
  for (const topic of topics) {
    if (sourceIds.has(topic.id)) throw new Error(`[duplicate-id] ${technology}: duplicate source topic ${topic.id}`);
    if (sourceRoutes.has(topic.href)) throw new Error(`[duplicate-route] ${technology}: duplicate source detail route ${topic.href}`);
    if (!sourceCategories.has(topic.category)) throw new Error(`[category] ${technology}: source topic ${topic.id} has unregistered category ${topic.category}`);
    sourceIds.add(topic.id); sourceRoutes.add(topic.href);
  }
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  topics.filter((topic) => topic.contentSource === "legacy").forEach((topic, index) => { topic.legacyOrder = index; });
  const seen = new Set<string>();
  const chapters = sourceChapters.map((chapter) => ({ ...chapter, topicIds: chapter.topicIds.filter((id) => {
    if (!topicById.has(id)) throw new Error(`${technology}: unknown original timeline entry ${id}`);
    if (seen.has(id)) return false;
    seen.add(id); return true;
  }) }));
  for (const category of categorySpecs) {
    const missing = topics.filter((topic) => topic.category === category.id && !seen.has(topic.id));
    if (!missing.length) continue;
    let chapter = chapters.find((item) => item.topicIds.some((id) => topicById.get(id)?.category === category.id));
    if (!chapter) {
      chapter = { id: `${technology}:chapter:${category.id}`, title: category.title, description: category.summary, topicIds: [] };
      chapters.push(chapter);
    }
    chapter.topicIds.push(...missing.map((topic) => topic.id));
    missing.forEach((topic) => seen.add(topic.id));
  }
  const orderedTopics = chapters.flatMap((chapter) => chapter.topicIds.map((id) => {
    const topic = topicById.get(id)!;
    topic.chapterId = chapter.id;
    topic.comparisonIds = data.comparisons.filter((comparison) => comparison.topicIds.includes(id)).map((comparison) => comparison.id);
    return topic;
  }));
  if (orderedTopics.length !== topics.length || topics.some((topic) => !seen.has(topic.id)))
    throw new Error(`[source-coverage] ${technology}: every source topic must be emitted exactly once`);
  orderedTopics.forEach((topic, index) => {
    topic.order = index + 1;
    topic.stage = computeStage(topic, index, orderedTopics.length);
    if (topic.estimatedMinutes === undefined) topic.estimatedMinutes = 3;
    topic.playgroundHref = `${technologies[technology].prefix}/playground?example=${encodeURIComponent(topic.id)}`;
    if (!topic.search) topic.search = {
      text: normalizeCurriculumSearch([topic.name, topic.title.en, topic.title.tr, topic.category, topic.signature,
        topic.summary.en, topic.summary.tr, ...topic.aliases, ...topic.keywords].join(" ")),
      fields: [topic.summary.en, topic.summary.tr, ...topic.aliases, ...topic.keywords],
    };
  });
  return { technology, standard: technologies[technology].standard, topics: orderedTopics,
    categories: categorySpecs.map((category) => ({ ...category, topicIds: orderedTopics.filter((topic) => topic.category === category.id).map((topic) => topic.id) })),
    chapters, legacyRoutes: orderedTopics.filter((topic) => topic.contentSource === "legacy").map(({ id, href }) => ({ id, href })), ...data };
}
function pathChapter(technology: Technology, index: number, title: CurriculumChapter["title"], description: CurriculumChapter["description"], topicIds: string[]): CurriculumChapter {
  return { id: `${technology}:chapter:${index + 1}`, title, description, topicIds };
}

export function generateCurriculum(): Record<Technology, CurriculumData> {
  const python: CurriculumTopic[] = METHODS.map((method) => {
    const translated = ["de", "fr", "es"] as const;
    const methodIntents = intents.filter((intent) => intent.id === method.id);
    const localeIntents = Object.fromEntries((["en", "tr", ...translated] as const).map((locale) => [locale, methodIntents.map((intent) => intentText(intent, locale))]));
    return { ...base("python"), id: method.id, category: method.category, slug: method.name, type: "method",
      title: bi(`${method.category}.${method.name}()`, `${method.category}.${method.name}()`),
      summary: bi(method.summary, method.tr!.summary), name: method.name, displayPrefix: [method.category, "."], displaySuffix: "()",
      localized: Object.fromEntries(translated.map((locale) => [locale, { title: `${method.category}.${method.name}()`, summary: methodContent(method, locale).summary }])),
      signature: method.signature, mutates: method.mutates, since: method.pythonVersion ?? "Python 3.12",
      aliases: method.aliases ?? [], keywords: method.keywords ?? [], related: method.relatedMethods ?? [],
      prerequisites: [`python:${method.category}:${({ str: "string-basics", list: "list-basics", dict: "dictionary-basics", tuple: "tuple-basics", set: "set-basics" } as const)[method.category]}`, ...(pythonReferencePrerequisites[method.id] ?? [])],
      href: `/methods/${method.category}/${method.name}`, intents: localeIntents,
      search: { text: normalizeCurriculumSearch([method.category, method.name, method.summary, method.description, method.tr?.summary,
        ...translated.map((locale) => methodContent(method, locale).summary), ...(method.aliases ?? []), ...(method.keywords ?? []),
        ...Object.values(localeIntents).flat()].join(" ")),
        fields: [method.summary, method.tr!.summary, ...(method.aliases ?? []), ...(method.keywords ?? [])] } };
  });
  const pyChapters = BEGINNER_PATH.map((chapter) => {
    const category = pythonCategories.find((item) => item.id === chapter.id)!;
    for (const step of chapter.steps) {
      const topic = python.find((item) => item.id === step.methodId)!;
      topic.learningSummary = bi(step.why, pythonStepTr[step.methodId] ?? topic.summary.tr);
    }
    return { id: `python:chapter:${chapter.id}`, title: category.title, description: bi(chapter.description, category.summary.tr), topicIds: chapter.steps.map((step) => step.methodId) };
  });
  const pyComparisons = comparisons.map((comparison) => ({ id: comparison.id, href: `/compare#${comparison.id}`, topicIds: comparison.sides.flatMap((side) => side.id ? [side.id] : []) }));
  const cpp: CurriculumTopic[] = CPP_ENTRIES.map((entry) => ({ ...base("cpp"), id: entry.id, category: entry.category, slug: entry.slug,
    type: entry.kind === "member" ? "method" : entry.kind, title: bi(entry.title, entry.title), summary: entry.summary,
    name: entry.name, displayPrefix: entry.title.slice(0, entry.title.length - entry.name.length), displaySuffix: entry.kind === "operator" ? "" : "()", signature: entry.signature, header: entry.header, since: entry.since, mutates: entry.mutates,
    aliases: entry.aliases, keywords: [entry.title, entry.header], related: entry.related, href: referenceHref(entry),
    prerequisites: cppReferencePrerequisites(entry.category, entry.slug),
    search: { text: normalizeCurriculumSearch([entry.title, ...entry.aliases, entry.summary.en, entry.summary.tr].join(" ")), fields: [entry.summary.en, entry.summary.tr, ...entry.aliases] } }));
  const cppCats = CPP_CATEGORIES.map((category) => {
    const chapter = cppPath.find((item) => item.category === category);
    return { id: category, title: bi(category === "algorithms" ? "<algorithm>" : `std::${category}`, category === "algorithms" ? "<algorithm>" : `std::${category}`),
      summary: chapter?.intro ?? bi("Hash-based storage for unique keys with average constant-time lookup.", "Ortalama sabit süreli arama sağlayan, benzersiz anahtarlar için hash tabanlı saklama."), keywords: [category], symbol: category === "algorithms" ? "↔" : "{ }" };
  });
  const cppReferences = cppPath.map((chapter, index) => pathChapter("cpp", index, chapter.title, chapter.intro, chapter.slugs.map(slug => `cpp:${chapter.category}:${slug}`)));
  // Complete every reference family before the unified editorial plan places it.
  // The old short path named only a subset; no topic is appended implicitly later.
  for (const category of cppCats) {
    const family = cpp.filter(topic => topic.category === category.id).map(topic => topic.id);
    const existing = cppReferences.find(chapter => chapter.topicIds.some(id => family.includes(id)));
    if (existing) {
      existing.topicIds.push(...family.filter(id => !existing.topicIds.includes(id)));
      continue;
    }
    cppReferences.push({ id: `cpp:chapter:${category.id}`, title: category.title, description: category.summary,
      topicIds: family });
  }
  const js: CurriculumTopic[] = JS_ENTRIES.map((entry) => ({ ...base("javascript"), id: entry.id, category: entry.category, slug: entry.slug,
    prerequisites: javascriptReferencePrerequisites(entry.category, entry.slug),
    type: "api", title: bi(entry.title, entry.title), summary: entry.summary, name: entry.name, displayPrefix: entry.title.slice(0, entry.title.length - entry.name.length), displaySuffix: "()", signature: entry.signature,
    mutates: !/^(?:Does not|No receiver)/.test(entry.mutation.en),
    since: entry.since, aliases: entry.aliases, keywords: [entry.title, JS_CATEGORIES.find((category) => category.id === entry.category)!.keywords], related: entry.related, href: referenceHref(entry),
    search: { text: normalizeCurriculumSearch([entry.title, entry.signature, entry.summary.en, entry.summary.tr, JS_CATEGORIES.find((category) => category.id === entry.category)!.keywords, ...entry.aliases].join(" ")),
      fields: [entry.summary.en, entry.summary.tr, ...entry.aliases] } }));
  const cs: CurriculumTopic[] = CS_ENTRIES.map((entry) => ({ ...base("csharp"), id: entry.id, category: entry.category, slug: entry.slug,
    prerequisites: csharpReferencePrerequisites(entry.category, entry.slug),
    type: entry.property ? "property" : "api", title: bi(entry.title, entry.title), summary: entry.summary, name: entry.name, displayPrefix: entry.title.slice(0, entry.title.length - entry.name.length), displaySuffix: entry.property ? "" : "()",
    property: Boolean(entry.property), mutates: !/^Does not/.test(entry.mutation.en), signature: entry.signature, since: entry.since, aliases: entry.aliases,
    keywords: [entry.title, CS_CATEGORIES.find((category) => category.id === entry.category)!.keywords], related: entry.related, href: referenceHref(entry) }));
  const web = (technology: "html" | "css"): CurriculumTopic[] => (technology === "html" ? HTML_ENTRIES : CSS_ENTRIES).map((entry) => ({
    ...base(technology), id: entry.id, category: entry.category, slug: entry.slug, type: technology === "html" ? "html-element" : "css-feature",
    title: bi(entry.title, entry.title), summary: entry.summary, name: entry.title, signature: entry.syntax, aliases: entry.aliases,
    keywords: [entry.category], prerequisites: technology === "html" ? htmlReferencePrerequisites(entry.category, entry.slug).map(htmlLessonIdentity) : cssReferencePrerequisites(entry.category, entry.slug).map(cssLessonIdentity),
    related: entry.related.map((id) => id.startsWith(`${technology}:`) ? id : `${technology}:${id}`), href: referenceHref(entry) }));
  const indexComparisons = (technology: "javascript" | "csharp", source: typeof javascriptComparisons | typeof csharpComparisons) => source.map((comparison, index) => ({
    id: `comparison-${index}`, href: `/${technology}/compare#comparison-${index}`, topicIds: [comparison.left, comparison.right].map((id) => `${technology}:${id}`) }));
  const webComparisons = (technology: "html" | "css", source: typeof htmlComparisons, topics: CurriculumTopic[]) => source.map((comparison, index) => {
    const match = (label: string) => {
      const exact = topics.filter((topic) => topic.slug === label || topic.name === label);
      if (exact.length) return exact.map((topic) => topic.id);
      const group = label === "Flexbox" ? "flex" : label === "Grid" ? "grid" : undefined;
      if (group) return topics.filter((topic) => topic.category === group).map((topic) => topic.id);
      const representative = ["relative", "absolute"].includes(label) ? "position"
        : ["em", "rem"].includes(label) ? "font-size"
          : label.startsWith("display:") ? "display" : label.startsWith("visibility:") ? "visibility"
            : label.startsWith(":is") ? "is" : label.startsWith(":where") ? "where" : label;
      return topics.filter((topic) => topic.slug === representative || topic.name === representative).map((topic) => topic.id);
    };
    return { id: `comparison-${index}`, href: `/${technology}/compare#comparison-${index}`, topicIds: [...new Set([comparison.left, comparison.right].flatMap(match))] };
  });
  const html = web("html"), css = web("css");
  const webCats = (technology: "html" | "css") => (technology === "html" ? HTML_CATEGORIES : CSS_CATEGORIES).map((category) => ({
    id: category.id, title: category.name, summary: category.summary, keywords: [category.name.en, category.name.tr], symbol: technology === "html" ? "</>" : "{ }" }));
  const referenceCats = (source: typeof JS_CATEGORIES | typeof CS_CATEGORIES) => source.map((category) => ({
    id: category.id, title: bi(category.name, category.name), summary: category.summary, keywords: category.keywords.split(" "),
    symbol: category.id === "array" ? "[ ]" : category.id === "string" ? '" "' : category.id === "math" ? "±" : "{ }" }));
  return {
    python: finish("python", [...python, ...PYTHON_LESSONS.map(lessonSummary)], pythonCategories,
      pythonLessonChapters(PYTHON_LESSONS, pyChapters.map(chapter => ({ ...chapter, topicIds: [
        ...chapter.topicIds, ...python.filter(topic => topic.category === chapter.id.split(":").at(-1) && !chapter.topicIds.includes(topic.id)).map(topic => topic.id),
      ] })), python), { comparisons: pyComparisons }),
    cpp: finish("cpp", [...cpp, ...CPP_LESSONS.map(lessonSummary)], [...cppLessonCategories, ...cppCats], cppLessonChapters(CPP_LESSONS, cppReferences),
      { comparisons: cppComparisons.map((comparison) => ({ id: comparison.id, href: `/cpp/compare#${comparison.id}`, topicIds: [comparison.left, comparison.right] })),
        home: { comparison: { title: cppComparisons[0].title, rule: cppComparisons[0].decision, href: `/cpp/compare#${cppComparisons[0].id}` } } }),
    javascript: finish("javascript", [...js, ...JAVASCRIPT_LESSONS.map(lessonSummary)], [foundationCategory, ...javascriptLessonCategories, ...referenceCats(JS_CATEGORIES)],
      javascriptLessonChapters(JAVASCRIPT_LESSONS, js),
      { comparisons: indexComparisons("javascript", javascriptComparisons), home: { comparison: { title: javascriptComparisons[0].title, rule: javascriptComparisons[0].rule, href: "/javascript/compare#comparison-0" } } }),
    csharp: finish("csharp", [...cs, ...CSHARP_LESSONS.map(lessonSummary)], [...csharpLessonCategories, ...referenceCats(CS_CATEGORIES)], csharpLessonChapters(CSHARP_LESSONS, cs),
      { comparisons: indexComparisons("csharp", csharpComparisons), home: { comparison: { title: csharpComparisons[0].title, rule: csharpComparisons[0].rule, href: "/csharp/compare#comparison-0" }, demo: {
        code: CS_ENTRIES.find((entry) => entry.id === "csharp:linq:Select")!.code,
        output: CS_ENTRIES.find((entry) => entry.id === "csharp:linq:Select")!.output } } }),
    html: finish("html", [...html,...HTML_LESSONS.map(lessonSummary)], [...htmlLessonCategories,...webCats("html")], htmlLessonChapters(HTML_LESSONS,html),
      { comparisons: webComparisons("html", htmlComparisons, html), home: { comparison: { title: htmlComparisons[0].title, rule: htmlComparisons[0].rule, href: "/html/compare#comparison-0" },
        demo: { html: HTML_ENTRIES.find((entry) => entry.slug === "article")!.html } } }),
    css: finish("css", [...css,...CSS_LESSONS.map(lessonSummary)], [...cssLessonCategories,...webCats("css")], cssLessonChapters(CSS_LESSONS,css),
      { comparisons: webComparisons("css", cssComparisons, css), home: { comparison: { title: cssComparisons[0].title, rule: cssComparisons[0].rule, href: "/css/compare#comparison-0" } } }),
  };
}
