import { bi } from "@/lib/reference";
import type { CurriculumCategory, CurriculumChapter, CurriculumLesson, CurriculumTopic } from "./types";

const categories = [
  ["programming", "First C# programs", "İlk C# programları", "Understand source, compilation and observable output.", "Kaynağı, derlemeyi ve gözlenebilir çıktıyı anlayın."],
  ["types", "Values and expressions", "Değerler ve ifadeler", "Choose types, conversions, operators and null policies deliberately.", "Tür, dönüşüm, işleç ve null kurallarını bilinçli seçin."],
  ["io", "Console input and output", "Konsol girdisi ve çıktısı", "Format output and validate pre-supplied standard input.", "Çıktıyı biçimlendirin; önceden verilen standart girdiyi doğrulayın."],
  ["control", "Decisions and loops", "Kararlar ve döngüler", "Trace conditions, finite loops and their boundaries.", "Koşulları, sonlu döngüleri ve sınırlarını izleyin."],
  ["methods", "Methods and parameters", "Metotlar ve parametreler", "Define reusable behavior and explicit argument contracts.", "Yeniden kullanılabilir davranış ve açık argüman sözleşmeleri tanımlayın."],
  ["oop", "Objects and type design", "Nesneler ve tür tasarımı", "Model state, behavior, identity and composition.", "Durum, davranış, kimlik ve bileşimi modelleyin."],
  ["collections", "Collection models", "Koleksiyon modelleri", "Choose typed collections according to access and ownership.", "Erişim ve sahipliğe göre türlenmiş koleksiyon seçin."],
  ["generics", "Generic contracts", "Generic sözleşmeler", "Express reusable type-safe algorithms and constraints.", "Yeniden kullanılabilir tür güvenli algoritma ve kısıtlar ifade edin."],
  ["delegates", "Delegates and events", "Delegate ve olaylar", "Pass behavior, capture state and manage subscriptions.", "Davranış geçirin, durum yakalayın ve abonelikleri yönetin."],
  ["patterns", "Nullability and patterns", "Null olabilirlik ve örüntüler", "Analyze optional values and match data shapes safely.", "İsteğe bağlı değerleri inceleyip veri yapılarını güvenle eşleyin."],
  ["errors", "Errors and testing", "Hatalar ve test", "Read diagnostics, validate inputs and test behavior.", "Tanıları okuyun, girdileri doğrulayın ve davranışı sınayın."],
  ["resources", "Resource lifetime", "Kaynak yaşam süresi", "Separate managed reachability from deterministic cleanup.", "Yönetilen erişilebilirliği belirli kaynak temizliğinden ayırın."],
  ["async", "Asynchronous design", "Asenkron tasarım", "Coordinate tasks, cancellation and ownership without blocking.", "Engellemeden görev, iptal ve sahipliği yönetin."],
  ["tooling", "Projects and host tools", "Projeler ve ortam araçları", "Learn SDK, packages and host APIs with truthful boundaries.", "SDK, paket ve ortam API’lerini açık sınırlarla öğrenin."],
  ["advanced", "Advanced C# and .NET", "İleri C# ve .NET", "Use modern syntax, memory views and metaprogramming carefully.", "Modern sözdizimini, bellek görünümlerini ve metaprogramlamayı dikkatle kullanın."],
  ["architecture", "Application architecture", "Uygulama mimarisi", "Connect testable contracts to real application hosts.", "Sınanabilir sözleşmeleri gerçek uygulama ortamlarına bağlayın."],
];
export const csharpLessonCategories: Omit<CurriculumCategory, "topicIds">[] = categories.map(([id,en,tr,se,st]) => ({ id, title:bi(en,tr), summary:bi(se,st), keywords:[en,tr], symbol:"{ }" }));

// References are explicitly interleaved after the concepts their actual code uses.
// Existing numeric chapter IDs remain stable; titles never carry manual ordinals.
const plan = [
  ["introduction", "Your first C# program", "İlk C# programınız", "Read source, compile instructions and understand console output.", "Kaynağı okuyun, yönergeleri derleyin ve konsol çıktısını anlayın.", ["programming","csharp-and-dotnet","source-and-execution","first-output","statements-and-comments","debugging-basics","top-level-and-usings"]],
  ["bindings", "Bindings, types and scope", "Bağlar, türler ve kapsam", "Name values, infer static types and distinguish initialization from assignment.", "Değerlere ad verin; statik tür çıkarımını, başlatmayı ve atamayı ayırın.", ["variables-and-assignment","basic-types","type-inference","constants-and-scope"]],
  ["1", "Numbers, conversion and operators", "Sayılar, dönüşüm ve işleçler", "Calculate with deliberate precision, overflow and comparison rules.", "Hassasiyet, taşma ve karşılaştırma kurallarını bilinçli seçerek hesaplayın.", ["numeric-types","arithmetic-and-conversions","checked-arithmetic","comparisons-and-logic","nullable-values","enums-and-flags","@math:Round","@math:Clamp","@math:Abs","@parse:ToInt32"]],
  ["io", "Console messages and input", "Konsol iletileri ve girdisi", "Format messages and validate the lines supplied before a run.", "İletileri biçimlendirin; çalıştırma öncesinde verilen satırları doğrulayın.", ["formatting-output","console-input","parsing-input","@parse:TryParse"]],
  ["control", "Decisions and finite loops", "Kararlar ve sonlu döngüler", "Trace branches, repetition, exits and off-by-one errors.", "Dalları, tekrarları, çıkışları ve bir eksik/fazla sınır hatalarını izleyin.", ["conditions","switch-expressions","for-loops","while-and-do","loop-control","nested-loops-debugging"]],
  ["methods", "Methods and argument contracts", "Metotlar ve argüman sözleşmeleri", "Define behavior, return results and choose parameter passing deliberately.", "Davranış tanımlayın, sonuç döndürün ve parametre aktarımını bilinçli seçin.", ["methods-and-local-functions","parameters-and-return","parameter-modifiers","recursion"]],
  ["9", "Diagnostics and recoverable failure", "Tanılar ve ele alınabilir hatalar", "Separate compiler messages, invalid input and runtime exceptions.", "Derleyici iletilerini, geçersiz girdiyi ve çalışma zamanı istisnalarını ayırın.", ["compiler-diagnostics","exceptions-and-validation","@parse:Parse","testing-functions"]],
  ["2", "Immutable text and characters", "Değişmez metin ve karakterler", "Read strings, compare explicitly and build text without changing old values.", "Metni okuyun; açık karşılaştırın ve eski değeri değiştirmeden yeni metin kurun.", ["string-basics","characters-and-unicode","string-building","@string:Contains","@string:StartsWith","@string:IndexOf","@string:Substring","@string:Replace","@string:Trim","@string:Equals"]],
  ["3", "Arrays, indexing and copies", "Diziler, indeksleme ve kopyalar", "Traverse bounded sequences and distinguish shared arrays from copied elements.", "Sınırlı dizileri dolaşın; paylaşılan diziyi kopyalanmış elemanlardan ayırın.", ["array-basics","array-iteration","array-shapes","array-copying","params-and-expression-bodies","@string:Split","@array:Sort","@array:Reverse","@array:Resize","@array:Copy"]],
  ["4", "Typed growable collections", "Türlenmiş büyüyen koleksiyonlar", "Use type arguments, list growth and deliberate queue/stack behavior.", "Tür argümanlarını, liste büyümesini ve bilinçli kuyruk/yığın davranışını kullanın.", ["generic-collections","list-basics","@list:Add","@list:AddRange","@list:Remove","@list:Sort","@list:Contains","queues-stacks-choices"]],
  ["objects", "Objects, state and encapsulation", "Nesneler, durum ve kapsülleme", "Build classes with explicit fields, properties, constructors and ownership.", "Açık alan, özellik, kurucu ve sahiplik taşıyan sınıflar kurun.", ["objects-and-classes","fields-and-properties","constructors-and-this","access-and-encapsulation","static-readonly-members","overloads-and-arguments","traditional-main"]],
  ["type-model", "Value semantics and polymorphism", "Değer semantiği ve çok biçimlilik", "Distinguish copying from aliasing and composition from inheritance.", "Kopyalamayı ortak başvurudan; bileşimi kalıtımdan ayırın.", ["value-reference-structs","inheritance-and-polymorphism","interfaces-and-composition","custom-exceptions"]],
  ["patterns", "Optional data and pattern matching", "İsteğe bağlı veri ve örüntü eşleme", "Use null analysis, tuples and patterns to express data contracts.", "Veri sözleşmelerini null analizi, tuple ve örüntülerle ifade edin.", ["nullable-references","tuples-and-deconstruction","pattern-matching","property-and-list-patterns"]],
  ["generics", "Writing generic contracts", "Generic sözleşmeler yazma", "Define reusable methods, types and variance with meaningful constraints.", "Anlamlı kısıtlarla yeniden kullanılabilir metot, tür ve varyans tanımlayın.", ["generic-methods","generic-types-constraints","generic-interfaces-variance"]],
  ["5", "Keyed lookup and equality", "Anahtarlı arama ve eşitlik", "Choose key comparison and handle missing values explicitly.", "Anahtar karşılaştırmasını seçin; eksik değerleri açıkça ele alın.", ["dictionary-basics","@dictionary:Add","@dictionary:TryAdd","@dictionary:TryGetValue","@dictionary:ContainsKey","@dictionary:Remove"]],
  ["7", "Passing behavior and observing events", "Davranış geçirme ve olay gözleme", "Use delegates, captures and subscriptions before predicate-based APIs.", "Koşul işlevli API’lerden önce delegate, yakalama ve abonelikleri kullanın.", ["delegates-and-functions","lambdas-and-captures","events-and-lifetime","extension-methods","@array:Find","@list:RemoveAll"]],
  ["8", "Enumeration and LINQ for in-memory data", "Dolaşma ve bellekteki veri için LINQ", "Understand IEnumerable and yield, then filter, project, materialize and group sequences.", "IEnumerable ve yield mantığını anlayın; dizileri süzün, dönüştürün, somutlaştırın ve gruplayın.", ["enumeration-and-yield","linq-filter-project","linq-deferred-materialized","@linq:Where","@linq:Select","@linq:ToList","@linq:Any","linq-order-group-aggregate","@linq:OrderBy","@linq:Sum","linq-cardinality-queries","@linq:First","@linq:FirstOrDefault","@linq:Single","@linq:SingleOrDefault","linq-providers-and-net10"]],
  ["6", "Set membership and combination", "Küme üyeliği ve birleştirme", "Model uniqueness and explicitly order values for presentation.", "Benzersizliği modelleyin; gösterim için değerleri açıkça sıralayın.", ["set-basics","@hashset:Add","@hashset:Contains","@hashset:UnionWith","@hashset:IntersectWith"]],
  ["modern-types", "Records and modern type declarations", "Record ve modern tür bildirimleri", "Choose equality, initialization and source organization deliberately.", "Eşitliği, başlatmayı ve kaynak düzenini bilinçli seçin.", ["records-and-equality","init-required-primary","partial-types-namespaces","operator-overloading"]],
  ["resources", "Cleanup, memory and streams", "Temizlik, bellek ve akışlar", "Distinguish disposal, reachability and isolated virtual-file storage.", "Kaynak bırakmayı, erişilebilirliği ve yalıtılmış sanal dosyayı ayırın.", ["using-and-disposal","garbage-collection","streams-and-virtual-files"]],
  ["time", "Instants, dates and time zones", "Anlar, tarihler ve saat dilimleri", "Separate calendar values, UTC instants and formatting policies.", "Takvim değerlerini, UTC anlarını ve biçimlendirme kurallarını ayırın.", ["dates-and-timezones","@datetime:Now","@datetime:UtcNow","@datetime:AddDays","@datetime:Parse","@datetime:ToString"]],
  ["10", "Tasks and asynchronous results", "Görevler ve asenkron sonuçlar", "Await completion and compose work without blocking the browser runtime.", "Tarayıcı ortamını engellemeden tamamlanmayı bekleyin ve işleri birleştirin.", ["task-and-await","@task:Delay","task-composition","@task:WhenAll","@task:WhenAny","async-errors-and-cancellation"]],
  ["async-design", "Async ownership and synchronization", "Asenkron sahiplik ve senkronizasyon", "Manage streams, cleanup, cancellation and shared state explicitly.", "Akışları, temizliği, iptali ve ortak durumu açıkça yönetin.", ["async-streams-and-disposal","concurrency-and-synchronization","native-threads-and-parallelism","async-design"]],
  ["memory", "Memory views and measured allocation", "Bellek görünümleri ve ölçülen ayırma", "Use bounded views and distinguish evidence from performance guesses.", "Sınırlı görünümler kullanın; kanıtı performans tahmininden ayırın.", ["spans-and-memory","profiling-and-allocations"]],
  ["csharp14", "Confirmed C# 14 syntax", "Doğrulanmış C# 14 sözdizimi", "Use extension blocks, field-backed properties and modern partial members.", "Extension bloklarını, field destekli özellikleri ve modern partial üyeleri kullanın.", ["extension-members","field-null-assignment","csharp14-partial-and-lambdas"]],
  ["reflection", "Runtime metadata and expressions", "Çalışma zamanı üst verisi ve ifadeler", "Inspect attributes and expression structure without assuming dynamic code generation.", "Dinamik kod üretimini varsaymadan nitelik ve ifade yapısını inceleyin.", ["reflection-and-attributes","expression-trees"]],
  ["tooling", "SDK projects, packages and tests", "SDK projeleri, paketler ve test", "Understand project boundaries and tools that require a normal SDK host.", "Proje sınırlarını ve normal SDK ortamı isteyen araçları anlayın.", ["sdk-projects-nuget","assemblies-and-builds","unit-test-frameworks","source-generators"]],
  ["host-data", "Host files, JSON and configuration", "Ortam dosyaları, JSON ve yapılandırma", "Learn persistence and serialization with explicit host and reference requirements.", "Kalıcılığı ve serileştirmeyi açık ortam ve referans gereksinimleriyle öğrenin.", ["host-files-and-directories","json-serialization","logging-and-configuration"]],
  ["architecture", "Application boundaries and frameworks", "Uygulama sınırları ve framework yapıları", "Connect injected contracts to HTTP, database and maintainable application designs.", "Verilen sözleşmeleri HTTP, veritabanı ve sürdürülebilir uygulama tasarımına bağlayın.", ["dependency-injection","aspnet-core-and-http","database-access","maintainable-dotnet-design"]],
] as const;

export function csharpLessonChapters(lessons: CurriculumLesson[], references: CurriculumTopic[]): CurriculumChapter[] {
  const chapters = plan.map(([id,en,tr,se,st,entries]) => ({ id:`csharp:chapter:${id}`, title:bi(en,tr), description:bi(se,st), topicIds:entries.map(entry => {
    const topic = entry.startsWith("@") ? references.find(item=>item.id===`csharp:${entry.slice(1)}`) : lessons.find(item=>item.slug===entry);
    if (!topic) throw new Error(`C# timeline: unresolved ${entry}`);
    return topic.id;
  }) }));
  const expected=[...lessons,...references].map(topic=>topic.id), actual=chapters.flatMap(chapter=>chapter.topicIds);
  if (new Set(actual).size!==actual.length || new Set(expected).size!==expected.length || actual.length!==expected.length || expected.some(id=>!actual.includes(id))) throw new Error("C# timeline must explicitly include every lesson and reference exactly once");
  return chapters;
}

export function csharpReferencePrerequisites(category: string, slug: string): string[] {
  const id=(category: string, slug: string)=>`csharp:${category}:${slug}`;
  switch(category) {
    case "math": return [id("types","numeric-types"),id("types","arithmetic-and-conversions")];
    case "parse": return slug==="Parse" ? [id("errors","exceptions-and-validation"),id("io","parsing-input")] : slug==="TryParse" ? [id("io","parsing-input")] : [id("types","arithmetic-and-conversions")];
    case "string": return [id("string","string-basics"),...(slug==="Split"?[id("array","array-basics"),id("types","arithmetic-and-conversions")]:[])];
    case "array": return [id("array","array-copying"),...(slug==="Find"?[id("delegates","lambdas-and-captures")]:slug==="Resize"?[id("methods","parameter-modifiers")]:[])];
    case "list": return [id("list","list-basics"),...(slug==="RemoveAll"?[id("delegates","lambdas-and-captures")]:[])];
    case "dictionary": return [id("dictionary","dictionary-basics"),...(slug==="TryGetValue"?[id("methods","parameter-modifiers")]:[])];
    case "hashset": return [id("hashset","set-basics"),...(["UnionWith","IntersectWith"].includes(slug)?[id("linq","linq-order-group-aggregate")]:[])];
    case "linq": return [id("linq",["Where","Select","ToList","Any"].includes(slug)?"linq-deferred-materialized":["OrderBy","Sum"].includes(slug)?"linq-order-group-aggregate":"linq-cardinality-queries")];
    case "datetime": return [id("datetime","dates-and-timezones")];
    case "task": return [id("async",slug==="Delay"?"task-and-await":"task-composition")];
    default: throw new Error(`[category] C#: unknown reference family ${category}`);
  }
}
