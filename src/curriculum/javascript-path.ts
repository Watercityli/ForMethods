import { bi } from "@/lib/reference";
import type { CurriculumCategory, CurriculumChapter, CurriculumLesson, CurriculumTopic } from "./types";

const categories = [
  ["programming", "First programs", "İlk programlar", "Read source, run instructions and understand output.", "Kaynağı okuyun, yönergeleri çalıştırın ve çıktıyı anlayın."],
  ["types", "Values and expressions", "Değerler ve ifadeler", "Reason about conversions, numeric limits and expression results.", "Dönüşümleri, sayısal sınırları ve ifade sonuçlarını değerlendirin."],
  ["control", "Decisions and loops", "Kararlar ve döngüler", "Choose paths and repeat finite work deliberately.", "Yollar seçin ve sonlu işleri bilinçli olarak tekrarlayın."],
  ["functions", "Functions and scope", "Fonksiyonlar ve kapsam", "Define behavior, pass arguments and follow lexical bindings.", "Davranış tanımlayın, argüman geçirin ve sözcüksel bağları izleyin."],
  ["object-model", "Objects and classes", "Nesneler ve sınıflar", "Understand properties, prototypes, call receivers and class design.", "Özellikleri, prototype yapılarını, çağrı alıcılarını ve sınıf tasarımını anlayın."],
  ["collections", "Collection models", "Koleksiyon modelleri", "Choose keyed, weak and binary storage models.", "Anahtarlı, zayıf ve ikili saklama modellerini seçin."],
  ["errors", "Errors and testing", "Hatalar ve test", "Validate inputs, propagate failures and test contracts.", "Girdileri doğrulayın, hataları iletin ve sözleşmeleri sınayın."],
  ["iteration", "Iteration protocols", "Yineleme protokolleri", "Produce values through iterators and generators.", "Yineleyici ve generator yapılarıyla değer üretin."],
  ["modules", "Modules and tooling", "Modüller ve araçlar", "Separate module boundaries from host and build capabilities.", "Modül sınırlarını ortam ve derleme yeteneklerinden ayırın."],
  ["browser", "Browser platform", "Tarayıcı platformu", "Learn document, event, network and storage APIs with explicit host requirements.", "Document, olay, ağ ve depolama API’lerini açık ortam gereksinimleriyle öğrenin."],
  ["advanced", "Advanced language tools", "İleri dil araçları", "Use modern protocols, text tools and metaprogramming carefully.", "Modern protokolleri, metin araçlarını ve metaprogramlamayı dikkatle kullanın."],
  ["engineering", "Engineering practice", "Mühendislik uygulamaları", "Design maintainable, testable and resource-conscious programs.", "Bakımı yapılabilir, sınanabilir ve kaynakları gözeten programlar tasarlayın."],
];
export const javascriptLessonCategories: Omit<CurriculumCategory, "topicIds">[] = categories.map(([id,en,tr,se,st]) => ({
  id, title:bi(en,tr), summary:bi(se,st), keywords:[en,tr], symbol:"{ }",
}));

// This plan is designed before the content expansion. Reference APIs are placed
// beside their teaching prerequisites, never appended as a second curriculum.
const plan = [
  ["programming", "Your first JavaScript program", "İlk JavaScript programınız", "Understand instructions, source, console output and safe experimentation.", "Yönergeleri, kaynağı, konsol çıktısını ve güvenli denemeyi anlayın.",
    ["programming", "javascript-and-hosts", "first-output", "statements-and-comments", "reading-errors", "developer-tools", "scripts-and-strict"]],
  ["foundations", "Bindings, types and expressions", "Bağlar, türler ve ifadeler", "Name values, inspect types and choose explicit conversion and comparison rules.", "Değerlere ad verin, türleri inceleyin; açık dönüşüm ve karşılaştırma kuralları seçin.",
    ["let-const", "primitive-types", "basic-operators", "conversion-and-truthiness", "equality-and-identity", "short-circuit-and-defaults"]],
  ["2", "Numbers and numeric tools", "Sayılar ve sayısal araçlar", "Handle floating-point limits, integer precision, rounding and bitwise operations.", "Kayan nokta sınırlarını, tamsayı hassasiyetini, yuvarlamayı ve bitsel işlemleri ele alın.",
    ["numbers-and-bigint", "bitwise", "@math:round", "@math:floor", "@math:trunc"]],
  ["3", "Text and interpolation", "Metin ve değer yerleştirme", "Read immutable strings, build messages and apply text operations.", "Değişmez metinleri okuyun, iletiler kurun ve metin işlemlerini uygulayın.",
    ["string-basics", "template-literals", "@string:trim", "@string:slice", "@string:replace", "@string:replaceAll", "@string:includes"]],
  ["control", "Decisions and repetition", "Kararlar ve tekrar", "Trace branches and loops, including their boundaries and termination.", "Dalların ve döngülerin sınırlarını ve sonlanmasını izleyin.",
    ["conditions", "switch", "for-loops", "while-and-do", "loop-control", "debugging-loops"]],
  ["6", "Functions and lexical scope", "Fonksiyonlar ve sözcüksel kapsam", "Define reusable behavior, return results and pass functions as values.", "Yeniden kullanılabilir davranış tanımlayın, sonuç döndürün ve fonksiyonları değer olarak geçirin.",
    ["functions", "parameters-and-defaults", "function-expressions-and-arrows", "scope-var-and-hoisting", "closures", "callbacks-and-higher-order", "recursion-and-iife"]],
  ["4", "Arrays and ordered values", "Diziler ve sıralı değerler", "Index, iterate, mutate and copy sequences with deliberate boundaries.", "Sıralı değerleri bilinçli sınırlarla indeksleyin, dolaşın, değiştirin ve kopyalayın.",
    ["array-basics", "array-mutation", "value-iteration", "copying-and-splicing", "@string:split", "@array:at", "@array:push", "@array:slice", "@array:splice"]],
  ["1", "Objects, identity and copies", "Nesneler, kimlik ve kopyalar", "Read properties, distinguish identity from shape and make explicit shallow copies.", "Özellikleri okuyun, kimliği yapıdan ayırın ve açık yüzeysel kopyalar oluşturun.",
    ["object-basics", "object-identity-and-copying", "destructuring-rest-spread", "optional-access", "object-enumeration", "@object:keys", "@object:entries", "@object:fromEntries", "@object:freeze", "@array:includes", "@array:indexOf"]],
  ["7", "Array transformations and predicates", "Dizi dönüşümleri ve koşul işlevleri", "Separate transformation, selection, aggregation and side effects.", "Dönüşümü, seçimi, biriktirmeyi ve yan etkileri ayırın.",
    ["array-transformations", "predicates-and-accumulators", "numeric-sorting", "immutable-array-updates", "@array:map", "@array:forEach", "@array:find", "@array:filter", "@array:reduce", "@array:sort"]],
  ["5", "Receivers, prototypes and class design", "Alıcılar, prototype ve sınıf tasarımı", "Distinguish call receivers, follow property lookup and build classes cleanly.", "Çağrı alıcılarını ayırın, özellik aramasını izleyin ve sınıfları temiz biçimde kurun.",
    ["this-and-binding", "prototypes-and-constructors", "property-descriptors", "@object:hasOwn", "classes", "class-members", "inheritance-and-composition"]],
  ["8", "Keyed, weak and binary collections", "Anahtarlı, zayıf ve ikili koleksiyonlar", "Choose membership, key lookup and binary views according to the data model.", "Veri modeline göre üyelik, anahtar arama ve ikili görünüm araçlarını seçin.",
    ["sets-and-maps", "@set:add", "@set:has", "@set:delete", "@map:set", "@map:get", "@map:has", "weak-collections", "typed-arrays-and-buffers"]],
  ["9", "Failures, tests and structured data", "Hatalar, testler ve yapılandırılmış veri", "Propagate useful failures, test edge cases and validate serialized data.", "Anlamlı hataları iletin, uç durumları sınayın ve serileştirilmiş veriyi doğrulayın.",
    ["errors-and-throw", "custom-errors", "testing-functions", "debugging-and-stacks", "json-and-validation", "@json:stringify", "@json:parse"]],
  ["iteration", "Symbols, iterables and generators", "Symbol, yinelenebilirler ve generator", "Implement value-producing protocols with explicit completion.", "Açık sonlanma bilgisi taşıyan değer üretme protokolleri kurun.", ["iterables-and-symbols", "generators"]],
    ["scheduling", "Execution and scheduling", "Yürütme ve zamanlama", "Separate the call stack, promise jobs and host timer tasks.", "Çağrı yığınını, promise işlerini ve ortamın zamanlayıcı görevlerini ayırın.", ["call-stack-and-execution", "promise-basics", "event-loop-and-timers"]],
  ["10", "Promises and awaited work", "Promise ve beklenen işler", "Compose future results and handle failures without claiming implicit cancellation.", "Gelecekteki sonuçları birleştirin; örtük iptal varsaymadan hataları ele alın.",
    ["promise-chains", "async-await", "promise-combinators", "@promise:resolve", "@promise:reject", "@promise:all", "@promise:allSettled", "@promise:race", "@promise:any"]],
  ["async-control", "Async iteration and cancellation", "Asenkron yineleme ve iptal", "Coordinate asynchronous work, cancellation signals and resource lifetimes.", "Asenkron işleri, iptal sinyallerini ve kaynak yaşam sürelerini düzenleyin.", ["cancellation-and-abort", "async-iteration-and-generators", "concurrency-and-parallelism"]],
  ["modules", "Modules and development tools", "Modüller ve geliştirme araçları", "Understand module graphs, packages and build steps in their required hosts.", "Modül grafiklerini, paketleri ve derleme adımlarını gereken ortamlarla birlikte anlayın.",
    ["esm-exports-imports", "module-scope-and-resolution", "dynamic-imports", "packages-and-dependencies", "bundlers-and-project-layout"]],
  ["dom", "Documents and page updates", "Belgeler ve sayfa güncellemeleri", "Read browser-page examples with explicit document requirements.", "Tarayıcı sayfası örneklerini açık document gereksinimleriyle okuyun.", ["dom-and-script-loading", "dom-selection-and-content", "dom-creation-and-attributes"]],
  ["events", "Events, forms and accessibility", "Olaylar, formlar ve erişilebilirlik", "Handle interactions through useful semantics and controlled event flow.", "Etkileşimleri anlamlı semantik ve denetimli olay akışıyla ele alın.", ["events-and-delegation", "forms-and-accessibility"]],
  ["web-data", "Browser storage and HTTP", "Tarayıcı depolaması ve HTTP", "Understand persistence, network failures and explicit trust boundaries.", "Kalıcılığı, ağ hatalarını ve açık güven sınırlarını anlayın.", ["storage-and-serialization", "fetch-and-http"]],
  ["web-boundaries", "Safe DOM and worker boundaries", "Güvenli DOM ve Worker sınırları", "Keep untrusted data separate from executable behavior and privileged hosts.", "Güvenilmeyen veriyi çalıştırılabilir davranıştan ve yetkili ortamlardan ayırın.", ["dom-security", "workers-and-host-boundaries"]],
  ["text-time", "Text, dates and localization", "Metin, tarihler ve yerelleştirme", "Distinguish code units, patterns, instants and localized presentation.", "Kod birimlerini, örüntüleri, zaman noktalarını ve yerelleştirilmiş gösterimi ayırın.", ["regex-and-unicode", "date-time-and-timezones", "intl-and-localization"]],
  ["metaprogramming", "Cloning, reflection and weak references", "Klonlama, yansıtma ve zayıf başvurular", "Apply advanced protocols without relying on unsupported copying or collection timing.", "Desteklenmeyen kopyalama veya toplama zamanlamasına güvenmeden ileri protokolleri uygulayın.", ["structured-clone", "proxy-and-reflect", "garbage-collection-and-weakrefs"]],
  ["engineering", "Maintainable JavaScript systems", "Bakımı yapılabilir JavaScript sistemleri", "Connect lexical environments, composition, security and measured resource use.", "Sözcüksel ortamları, bileşimi, güvenliği ve ölçülen kaynak kullanımını birleştirin.",
    ["execution-contexts-in-depth", "immutability-and-composition", "memory-leaks-and-profiling", "security-and-untrusted-data", "project-architecture"]],
] as const;

export function javascriptLessonChapters(lessons: CurriculumLesson[], references: CurriculumTopic[]): CurriculumChapter[] {
  const chapters = plan.map(([id,en,tr,se,st,entries]) => ({ id:`javascript:chapter:${id}`, title:bi(en,tr), description:bi(se,st),
    topicIds:entries.map(entry => {
      const topic = entry.startsWith("@") ? references.find(item => item.id === `javascript:${entry.slice(1)}`) : lessons.find(item => item.slug === entry);
      if (!topic) throw new Error(`JavaScript timeline: unresolved ${entry}`);
      return topic.id;
    }),
  }));
  const expected = [...lessons, ...references].map(item=>item.id), actual=chapters.flatMap(chapter=>chapter.topicIds);
  if (new Set(actual).size!==actual.length || new Set(expected).size!==expected.length || expected.length!==actual.length || expected.some(id=>!actual.includes(id)))
    throw new Error("JavaScript timeline must explicitly include every authored lesson and reference exactly once");
  return chapters;
}

export function javascriptReferencePrerequisites(category: string, slug: string): string[] {
  const id = (category: string, slug: string) => `javascript:${category}:${slug}`;
  switch(category) {
    case "math": return [id("types","numbers-and-bigint")];
    case "string": return [id("string","string-basics"), ...(slug === "split" ? [id("array","array-basics")] : [])];
    case "array":
      if (["includes","indexOf"].includes(slug)) return [id("array","array-basics"),id("object-model","object-identity-and-copying")];
      if (["map","forEach","find","filter","reduce"].includes(slug)) return [id("array","array-transformations"),id("array","predicates-and-accumulators")];
      if (slug==="sort") return [id("array","numeric-sorting"),id("object-model","destructuring-rest-spread")];
      return [id("array","array-basics"),id("array","copying-and-splicing")];
    case "object": return [id("object-model",slug==="hasOwn" ? "prototypes-and-constructors" : "object-enumeration")];
    case "map": case "set": return [id("collections","sets-and-maps")];
    case "json": return [id("errors","json-and-validation")];
    case "promise": return [id("promise","async-await"),id("promise","promise-combinators")];
    default: throw new Error(`[category] javascript: unknown reference family ${category}`);
  }
}
