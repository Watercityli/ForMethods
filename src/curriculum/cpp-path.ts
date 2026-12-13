import { bi } from "@/lib/reference";
import type { CurriculumCategory, CurriculumChapter, CurriculumLesson } from "./types";

const groups = [
  ["introduction", "Your first C++ program", "İlk C++ programınız", "Understand source, translation and every part of the first program.", "Kaynağı, çeviriyi ve ilk programın her parçasını anlayın."],
  ["types", "Values, types and expressions", "Değerler, türler ve ifadeler", "Initialize values and calculate without losing track of types or limits.", "Değerleri başlatın; türleri ve sınırları gözeterek hesaplayın."],
  ["io", "Input and output", "Girdi ve çıktı", "Read finite stdin and format understandable output.", "Sonlu stdin okuyun ve anlaşılır çıktı biçimlendirin."],
  ["control", "Decisions and repetition", "Kararlar ve tekrar", "Choose paths and make loops terminate deliberately.", "Yollar seçin ve döngüleri bilinçli biçimde sonlandırın."],
  ["functions", "Functions and scope", "Fonksiyonlar ve kapsam", "Define reusable interfaces, pass values and reason about calls.", "Yeniden kullanılabilir arayüzler tanımlayın; değerleri geçirin ve çağrıları izleyin."],
  ["text", "Text and character data", "Metin ve karakter verileri", "Own text, understand encodings and handle character boundaries.", "Metne sahip olun; kodlamaları ve karakter sınırlarını anlayın."],
  ["collections", "Arrays and sequences", "Diziler ve sıralı koleksiyonlar", "Index safely, iterate and compare elementary algorithms.", "Güvenli indeksleyin, dolaşın ve temel algoritmaları karşılaştırın."],
  ["memory", "Memory and ownership", "Bellek ve sahiplik", "Borrow safely and manage resources with explicit lifetimes.", "Güvenle ödünç alın; kaynakları açık yaşam süreleriyle yönetin."],
  ["oop", "Objects and class design", "Nesneler ve sınıf tasarımı", "Build invariants, compose objects and choose value or polymorphic behavior.", "Değişmezler kurun, nesneleri birleştirin; değer veya çok biçimli davranış seçin."],
  ["library", "Library tools and algorithms", "Kütüphane araçları ve algoritmalar", "Choose containers and use iterators, algorithms and vocabulary types.", "Container seçin; yineleyici, algoritma ve yardımcı türleri kullanın."],
  ["errors", "Errors and robust interfaces", "Hatalar ve sağlam arayüzler", "Distinguish error phases and learn exception guarantees with honest runtime limits.", "Hata aşamalarını ayırın; çalışma ortamı sınırlarını gözeterek istisna garantilerini öğrenin."],
  ["files", "Files and streams", "Dosyalar ve akışlar", "Learn host file handling and its browser-sandbox boundaries.", "Yerel dosya işlemlerini ve tarayıcı yalıtımının sınırlarını öğrenin."],
  ["modern", "Templates and C++20", "Şablonlar ve C++20", "Constrain generic code and explore compile-time work, ranges and coroutines.", "Genel kodu kısıtlayın; derleme zamanı işlemleri, ranges ve coroutine yapılarını inceleyin."],
  ["advanced", "Engineering foundations", "Mühendislik temelleri", "Organize builds, test contracts and reason about performance and concurrency.", "Derlemeleri düzenleyin, sözleşmeleri sınayın; performans ve eşzamanlılığı değerlendirin."],
];
export const cppLessonCategories: Omit<CurriculumCategory, "topicIds">[] = groups.map(([id, en, tr, se, st], index) => ({
  id, title: bi(en, tr), summary: bi(se, st), keywords: [en, tr], symbol: String(index + 1).padStart(2, "0"),
}));
export function cppLessonChapters(lessons: CurriculumLesson[], references: CurriculumChapter[]): CurriculumChapter[] {
  const lessonIds = (...slugs: string[]) => slugs.map(slug => {
    const lesson = lessons.find(item => item.slug === slug);
    if (!lesson) throw new Error(`C++ timeline: missing lesson ${slug}`);
    return lesson.id;
  });
  const categoryIds = (category: string) => lessons.filter(lesson => lesson.category === category).map(lesson => lesson.id);
  const chapter = (id: string, title: CurriculumChapter["title"], description: CurriculumChapter["description"], topicIds: string[]): CurriculumChapter => ({
    id: `cpp:chapter:${id}`, title, description, topicIds,
  });
  const category = (id: string, topicIds = categoryIds(id)) => {
    const metadata = cppLessonCategories.find(item => item.id === id)!;
    return chapter(id, metadata.title, metadata.summary, topicIds);
  };
  const reference = (name: string, introductions: string[] = []) => {
    const source = references.find(item => item.topicIds.some(id => id.startsWith(`cpp:${name}:`)));
    if (!source) throw new Error(`C++ timeline: missing ${name} references`);
    return { ...source, topicIds: [...lessonIds(...introductions), ...source.topicIds] };
  };

  // Learn is an editorial journey, not a concatenation of Explore categories.
  // Keep published chapter IDs, but introduce each API family near its concepts.
  const chapters = [
    category("introduction"),
    category("types"),
    category("io", lessons.filter(item => item.category === "io" && item.slug !== "input-recovery").map(item => item.id)),
    chapter("control", bi("Decisions, repetition and stream recovery", "Kararlar, tekrar ve akış toparlama"),
      bi("Choose paths, end loops deliberately and recover cleanly from bad input or EOF.", "Yollar seçin, döngüleri bilinçli sonlandırın ve hatalı girdi veya EOF durumunu toparlayın."), [...categoryIds("control"), ...lessonIds("input-recovery")]),
    chapter("functions", bi("Functions, scope and numeric tools", "Fonksiyonlar, kapsam ve sayısal araçlar"),
      bi("Define reusable functions, trace their calls and apply numeric library tools.", "Yeniden kullanılabilir fonksiyonlar tanımlayın, çağrılarını izleyin ve sayısal kütüphane araçlarını uygulayın."), [...categoryIds("functions"), ...lessonIds("math-functions")]),
    chapter("collections", bi("Strings, arrays, sequences and cost", "Metinler, diziler, sıralı koleksiyonlar ve maliyet"),
      bi("Own text, store and traverse values, then compare elementary search and sorting costs.", "Metne sahip olun, değerleri saklayıp dolaşın; temel arama ve sıralama maliyetlerini karşılaştırın."), [...lessonIds("strings"), ...categoryIds("collections"), ...lessonIds("complexity")]),
    chapter("memory", bi("Pointers, lifetimes and iterators", "Pointer, yaşam süresi ve yineleyiciler"),
      bi("Distinguish ownership from borrowing and traverse valid element positions.", "Sahiplikle ödünç almayı ayırın ve geçerli eleman konumlarını dolaşın."), lessonIds("pointers", "borrowed-lifetimes", "storage-and-ownership", "iterators")),
    chapter("text-representation", bi("Character representation and parsing", "Karakter gösterimi ve ayrıştırma"),
      bi("Handle character buffers, encoding boundaries and checked numeric parsing.", "Karakter tamponlarını, kodlama sınırlarını ve denetimli sayısal ayrıştırmayı ele alın."), lessonIds("encoding-and-cstrings", "text-parsing")),
    category("oop"),
    chapter("ownership", bi("RAII and modern ownership", "RAII ve modern sahiplik"),
      bi("Use destructors and value semantics to manage resources with explicit owners.", "Kaynakları açık sahiplerle yönetmek için yıkıcıları ve değer semantiğini kullanın."), lessonIds("raii", "unique-pointers", "move-semantics", "shared-pointers")),
    reference("string"),
    reference("vector"),
    reference("algorithms", ["standard-algorithms", "lambdas"]),
    reference("deque", ["sequence-containers"]),
    reference("stack"),
    reference("queue"),
    reference("priority_queue"),
    reference("map", ["pairs-and-tuples", "ordered-containers"]),
    reference("set"),
    reference("unordered_map", ["hash-containers"]),
    { ...reference("unordered_set"), title: bi("Unordered unique values", "Sırasız benzersiz değerler"),
      description: bi("Apply hash-set insertion, membership and removal without assuming traversal order.", "Dolaşım sırası varsaymadan hash kümesinde ekleme, üyelik ve silme işlemlerini uygulayın.") },
    chapter("errors", bi("Optional states, errors and robust interfaces", "İsteğe bağlı durumlar, hatalar ve sağlam arayüzler"),
      bi("Model absent values with optional/variant and distinguish error phases with honest runtime limits.", "Yokluğu optional/variant ile modelleyin; çalışma ortamı sınırlarını gözeterek hata aşamalarını ayırın."), [...lessonIds("vocabulary-types"), ...categoryIds("errors")]),
    category("files"),
    category("modern"),
    category("advanced"),
  ];
  // Fail before the shared legacy adapter can append omissions or deduplicate.
  const expected = [...lessons.map(lesson => lesson.id), ...references.flatMap(item => item.topicIds)];
  const actual = chapters.flatMap(item => item.topicIds);
  if (new Set(expected).size !== expected.length || new Set(actual).size !== actual.length ||
    actual.length !== expected.length || expected.some(id => !actual.includes(id))) {
    throw new Error("C++ timeline must explicitly place every lesson and reference exactly once");
  }
  return chapters;
}

/** Actual concepts used by each preserved API example; independent of chapter positions. */
export function cppReferencePrerequisites(category: string, slug: string): string[] {
  const concept = (name: string) => `cpp:library:${name}`;
  switch (category) {
    case "vector": return ["cpp:collections:vector-basics", concept("iterators"), concept("complexity")];
    case "string": return ["cpp:text:strings", "cpp:text:encoding-and-cstrings", concept("complexity"),
      ...(["c_str", "data"].includes(slug) ? ["cpp:memory:borrowed-lifetimes"] : [])];
    case "algorithms": return [concept("standard-algorithms"), concept("iterators"), concept("complexity"),
      ...(["transform", "remove_if", "for_each"].includes(slug) ? [concept("lambdas")] : [])];
    case "map": case "set": return [concept("ordered-containers"), concept("iterators")];
    case "unordered_map": case "unordered_set": return [concept("hash-containers"), concept("iterators")];
    case "deque": return [concept("sequence-containers"), concept("iterators")];
    case "stack": case "queue": case "priority_queue": return [concept("sequence-containers")];
    default: throw new Error(`[category] cpp: unknown reference family ${category}`);
  }
}
