import { bi } from "@/lib/reference";
import type { CurriculumCategory, CurriculumChapter, CurriculumLesson, CurriculumTopic } from "./types";

/** Editorial grouping only. Lesson membership comes from each canonical lesson. */
export const pythonCategories: Omit<CurriculumCategory, "topicIds">[] = [
  ["introduction", "Introduction", "Giriş", "Understand programs, Python, source code and your first printed output.", "Programları, Python’ı, kaynak kodunu ve ilk yazdırılan çıktıyı anlayın.", "01"],
  ["syntax", "Syntax and variables", "Sözdizimi ve değişkenler", "Read statements, comments and errors; give values clear names.", "Deyimleri, yorumları ve hataları okuyun; değerlere açık adlar verin.", "="],
  ["types", "Types and operators", "Türler ve işleçler", "Inspect values, calculate expressions and convert types deliberately.", "Değerleri inceleyin, ifadeleri hesaplayın ve türleri bilinçli dönüştürün.", "±"],
  ["io", "Input and output", "Girdi ve çıktı", "Understand terminal input and format readable browser output.", "Terminal girdisini anlayın ve okunabilir tarayıcı çıktısı biçimlendirin.", "↳"],
  ["conditions", "Conditions", "Koşullar", "Compare values and choose which statements should run.", "Değerleri karşılaştırın ve hangi deyimlerin çalışacağını seçin.", "?"],
  ["loops", "Loops", "Döngüler", "Repeat work with for and while; control and stop repetition.", "for ve while ile işi tekrarlayın; tekrarları yönetin ve durdurun.", "↻"],
  ["str", "Strings", "Metinler", "Create, index, slice, search and assemble immutable text.", "Değişmez metni oluşturun, indeksleyin, dilimleyin, arayın ve birleştirin.", '" "'],
  ["list", "Lists", "Listeler", "Create and change ordered collections; understand references and copying.", "Sıralı koleksiyonları oluşturup değiştirin; başvuruları ve kopyalamayı anlayın.", "[ ]"],
  ["dict", "Dictionaries", "Sözlükler", "Connect keys with values, handle missing keys and iterate over mappings.", "Anahtarları değerlerle eşleştirin, eksik anahtarları ele alın ve sözlükte gezinin.", "{ : }"],
  ["tuple", "Tuples", "Demetler", "Read fixed sequences, unpack values and understand nested collections.", "Sabit dizileri okuyun, değerleri açın ve iç içe koleksiyonları anlayın.", "( )"],
  ["set", "Sets", "Kümeler", "Keep unique values and compare groups without assuming an order.", "Sıra varsaymadan benzersiz değerleri tutun ve grupları karşılaştırın.", "{ }"],
  ["functions", "Functions", "Fonksiyonlar", "Name reusable behavior, pass arguments and return results.", "Yeniden kullanılabilir davranışı adlandırın, argümanları geçirin ve sonuç döndürün.", "ƒ"],
  ["modules", "Modules and standard library", "Modüller ve standart kütüphane", "Organize imports and use Python’s included tools on real data.", "İçe aktarmaları düzenleyin ve Python’ın hazır araçlarını gerçek veride kullanın.", "↗"],
  ["exceptions", "Exceptions", "İstisnalar", "Handle expected failures and raise useful errors at clear boundaries.", "Beklenen hataları ele alın ve açık sınırlar içinde anlamlı hatalar üretin.", "!"],
  ["files", "Files", "Dosyalar", "Read and write text safely inside the browser’s virtual filesystem.", "Tarayıcının sanal dosya sisteminde metni güvenle okuyup yazın.", "▤"],
  ["oop", "Object-oriented Python", "Nesne yönelimli Python", "Model data and behavior with classes, composition and dataclasses.", "Veri ve davranışı sınıflar, bileşim ve dataclass ile modelleyin.", "◈"],
  ["iteration", "Iteration and generators", "Yineleme ve üreteçler", "Understand iterators, lazy generators and comprehensions.", "Yineleyicileri, tembel üreteçleri ve comprehension ifadelerini anlayın.", "→"],
  ["advanced", "Advanced Python", "İleri Python", "Build on the foundations with typing, async, testing and resource management.", "Tür işaretleri, async, test ve kaynak yönetimini temellerin üzerine kurun.", "∗"],
].map(([id, en, tr, se, st, symbol]) => ({ id, title: bi(en, tr), summary: bi(se, st), keywords: [en, tr], symbol }));

export function pythonLessonChapters(lessons: CurriculumLesson[], references: CurriculumChapter[], topics: CurriculumTopic[]): CurriculumChapter[] {
  const byCategory = (id: string) => lessons.filter(lesson => lesson.category === id).sort((a, b) => a.order - b.order);
  const chapter = (id: string): CurriculumChapter => {
    const category = pythonCategories.find(item => item.id === id)!;
    return { id: `python:chapter:${id}`, title: category.title, description: category.summary, topicIds: byCategory(id).map(lesson => lesson.id) };
  };
  const collectionOrder = ["str", "list", "tuple", "dict", "set"];
  const collections = collectionOrder.flatMap(byCategory).sort((a, b) => a.order - b.order || collectionOrder.indexOf(a.category) - collectionOrder.indexOf(b.category));
  const lessonById = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const laterReferences = topics.filter(topic => topic.prerequisites.some(id => {
    const prerequisite = lessonById.get(id);
    return prerequisite && !collectionOrder.includes(prerequisite.category);
  }));
  const laterIds = new Set(laterReferences.map(topic => topic.id));
  return [
    ...["introduction", "syntax", "types", "io", "conditions", "loops"].map(chapter),
    { id: "python:chapter:collection-concepts", title: bi("Understand text and collections", "Metni ve koleksiyonları anlayın"),
      description: bi("Learn what each collection stores before using its reference methods. Then explore shared references, copying and unpacking.", "Başvuru metotlarına geçmeden her koleksiyonun ne sakladığını öğrenin. Ardından ortak başvuruları, kopyalamayı ve açılımı inceleyin."), topicIds: collections.map(lesson => lesson.id) },
    ...["functions", "modules", "exceptions", "files", "oop", "iteration", "advanced"].map(chapter),
    ...references.map(reference => ({ ...reference, topicIds: reference.topicIds.filter(id => !laterIds.has(id)) })),
    { id: "python:chapter:applied-methods", title: bi("Methods with functions and error handling", "Fonksiyonlar ve hata yönetimiyle metotlar"),
      description: bi("Apply sorting functions, import-based checks and exception handling after learning their prerequisites.", "Ön koşullarını öğrendikten sonra sıralama fonksiyonlarını, modül kullanan sınamaları ve istisna yönetimini uygulayın."), topicIds: laterReferences.map(topic => topic.id) },
  ].filter(item => item.topicIds.length);
}
