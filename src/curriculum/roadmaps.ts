import { bi } from "@/lib/reference";
import { technologies, type Technology } from "@/lib/technologies";
import type { CurriculumData, CurriculumRoadmap } from "./types";

type Skill = { id: string; en: string; tr: string; categories?: string[]; ids?: string[]; complete?: boolean; runtimeScope?: [string, string] };
type ChapterSpec = [id: string, english: string, turkish: string, skills: Skill[]];
const skill = (id: string, en: string, tr: string, coverage: Omit<Skill, "id" | "en" | "tr"> = {}): Skill => ({ id, en, tr, ...coverage });

// Planned competencies are an editorial expansion map, never published lessons.
// Existing coverage is resolved from validated canonical IDs, not a second catalog.
const roadmapSpecs: Record<Technology, ChapterSpec[]> = {
  python: [
    ["foundations", "Getting started", "Başlangıç", [
      skill("execution", "Programs, statements, comments and the interactive environment", "Programlar, deyimler, yorumlar ve etkileşimli ortam", { categories: ["introduction", "syntax"], complete: true }),
      skill("variables", "Variables and assignment", "Değişkenler ve atama", { ids: ["python:foundations:variables"], complete: true }),
      skill("basic-types", "Basic types and explicit conversions", "Temel türler ve açık dönüşümler", { categories: ["types"], complete: true }),
      skill("printing", "Printing, separators and f-strings", "Yazdırma, ayraçlar ve f-string", { ids: ["python:foundations:printing", "python:introduction:first-program"], complete: true }),
      skill("input", "Terminal input and interactive browser stdin", "Terminal girdisi ve etkileşimli tarayıcı stdin", { categories: ["io"], complete: true, runtimeScope: ["input() runs in the browser with predefined standard input (stdin) everywhere and live interactive input on JSPI-capable browsers.", "input() tüm tarayıcılarda önceden verilen standart girdi (stdin) ile, JSPI destekli tarayıcılarda ise canlı etkileşimli girdiyle çalışır."] }),
    ]],
    ["expressions", "Operators and expressions", "İşleçler ve ifadeler", [
      skill("arithmetic", "Arithmetic, precedence, comparisons and boolean logic", "Aritmetik, öncelik, karşılaştırmalar ve boolean mantığı", { ids: ["python:types:arithmetic", "python:conditions:comparisons"], complete: true }),
      skill("identity", "Truthiness, equality, identity and membership", "Doğruluk değeri, eşitlik, kimlik ve üyelik", { ids: ["python:conditions:comparisons", "python:list:references-copying", "python:str:string-basics", "python:list:list-basics", "python:dict:dictionary-basics", "python:set:set-basics"], complete: true }),
    ]],
    ["control-flow", "Control flow", "Kontrol akışı", [
      skill("conditions", "if, elif, else and nested decisions", "if, elif, else ve iç içe kararlar", { categories: ["conditions"], complete: true }),
      skill("loops", "for, range, while, break, continue and loop else", "for, range, while, break, continue ve döngü else", { categories: ["loops"], complete: true }),
    ]],
    ["collections", "Collections and text", "Koleksiyonlar ve metin", [
      skill("lists", "List construction, indexing, slicing, copying and methods", "Liste kurma, indeksleme, dilimleme, kopyalama ve metotlar", { categories: ["list"], complete: true }),
      skill("dictionaries", "Dictionary construction, lookup, iteration and methods", "Sözlük kurma, arama, yineleme ve metotlar", { categories: ["dict"], complete: true }),
      skill("strings", "String literals, Unicode, formatting and methods", "Metin sabitleri, Unicode, biçimlendirme ve metotlar", { categories: ["str"], complete: true }),
      skill("sets-tuples", "Sets, frozensets, tuples, unpacking and collection methods", "Kümeler, frozenset, demetler, açılım ve koleksiyon metotları", { categories: ["set", "tuple"], complete: true }),
    ]],
    ["functions", "Functions and scope", "Fonksiyonlar ve kapsam", [
      skill("function-definition", "def, parameters, return, defaults, *args and **kwargs", "def, parametreler, return, varsayılanlar, *args ve **kwargs", { categories: ["functions"], complete: true }),
      skill("scope", "LEGB, global, nonlocal, closures and first-class functions", "LEGB, global, nonlocal, closure ve birinci sınıf fonksiyonlar", { ids: ["python:functions:scope", "python:advanced:closures-decorators"], complete: true }),
    ]],
    ["modules", "Modules and packages", "Modüller ve paketler", [
      skill("imports", "import, module namespaces and __main__", "import, modül ad alanları ve __main__", { categories: ["modules"], complete: true }),
      skill("environments", "Packages, virtual environments and dependency management", "Paketler, sanal ortamlar ve bağımlılık yönetimi", { ids: ["python:modules:packages-and-projects"], complete: true, runtimeScope: ["Multi-file packages, venv, pip and distribution builds are host-only contracts, not executed in this single-source Pyodide editor.", "Çok dosyalı paket, venv, pip ve dağıtım derlemesi ortam sözleşmesidir; tek kaynaklı Pyodide düzenleyicide yürütülmez."] }),
    ]],
    ["exceptions", "Errors and exceptions", "Hatalar ve istisnalar", [
      skill("exception-flow", "try, except, else, finally and raise", "try, except, else, finally ve raise", { categories: ["exceptions"], complete: true }),
      skill("exception-design", "Custom exceptions, chaining and error boundaries", "Özel istisnalar, zincirleme ve hata sınırları", { ids: ["python:exceptions:raising", "python:advanced:exception-chaining"], complete: true }),
    ]],
    ["files", "Files and structured data", "Dosyalar ve yapılandırılmış veri", [
      skill("file-io", "with, text/binary modes, paths and encodings", "with, metin/ikili kipleri, yollar ve kodlamalar", { categories: ["files"], complete: true, runtimeScope: ["Examples use virtual files or memory streams only. Host filesystem access and persistent storage are not provided.", "Örnekler yalnız sanal dosya veya bellek akışı kullanır. Gerçek dosya sistemi erişimi ve kalıcı saklama sağlanmaz."] }),
      skill("data-formats", "JSON, CSV and data validation", "JSON, CSV ve veri doğrulama", { ids: ["python:modules:structured-data", "python:files:bytes-and-csv"], complete: true }),
    ]],
    ["objects", "Object-oriented Python", "Nesne yönelimli Python", [
      skill("classes", "Classes, instances, __init__, methods and properties", "Sınıflar, örnekler, __init__, metotlar ve property", { categories: ["oop"], complete: true }),
      skill("object-model", "Inheritance, composition, protocols and special methods", "Kalıtım, bileşim, protokoller ve özel metotlar", { ids: ["python:oop:composition-inheritance", "python:oop:dataclasses-properties", "python:oop:binding-and-mro", "python:iteration:iterators", "python:advanced:structural-typing"], complete: true }),
      skill("dataclasses", "Dataclasses, equality, hashing and immutability", "Dataclass, eşitlik, hash ve değişmezlik", { ids: ["python:oop:dataclasses-properties"], complete: true }),
    ]],
    ["typing", "Typing and API contracts", "Türler ve API sözleşmeleri", [
      skill("annotations", "Annotations, unions, generics and callable types", "Tür işaretleri, birleşimler, generikler ve callable türleri", { ids: ["python:advanced:typing"], complete: true }),
      skill("protocols", "Protocols, TypedDict, type aliases and narrowing", "Protocol, TypedDict, tür takma adları ve daraltma", { ids: ["python:advanced:typing", "python:advanced:structural-typing"], runtimeScope: ["Protocol, TypedDict and aliases are taught. Exhaustive narrowing/variance and static-checker diagnostics need a separate host checker; this Playground performs no static analysis.", "Protocol, TypedDict ve takma ad öğretilir. Ayrıntılı daraltma/varyans ve statik tanı ayrı ortam denetleyicisi ister; Playground statik analiz yapmaz."] }),
    ]],
    ["iteration", "Iteration and comprehensions", "Yineleme ve comprehension", [
      skill("iterators", "Iterable/iterator protocols, iter, next and exhaustion", "Iterable/iterator protokolleri, iter, next ve tükenme", { ids: ["python:iteration:iterators"], complete: true }),
      skill("generators", "yield, generator expressions and lazy pipelines", "yield, generator ifadeleri ve tembel işlem hatları", { ids: ["python:iteration:generators", "python:iteration:generator-delegation"], complete: true }),
      skill("comprehensions", "List, set and dictionary comprehensions", "Liste, küme ve sözlük comprehension", { ids: ["python:iteration:comprehensions"], complete: true }),
    ]],
    ["advanced-functions", "Decorators and context managers", "Dekoratörler ve bağlam yöneticileri", [
      skill("decorators", "Wrappers, decorator factories and functools.wraps", "Sarmalayıcılar, dekoratör fabrikaları ve functools.wraps", { ids: ["python:advanced:closures-decorators"], complete: true }),
      skill("contexts", "Context manager protocol, contextlib and resource cleanup", "Bağlam yöneticisi protokolü, contextlib ve kaynak temizliği", { ids: ["python:advanced:context-managers"], complete: true }),
    ]],
    ["concurrency", "Concurrency and async", "Eşzamanlılık ve async", [
      skill("concurrency-models", "Threads, processes, shared state and the GIL", "Thread, süreçler, paylaşılan durum ve GIL", { ids: ["python:advanced:async"], runtimeScope: ["Native thread/process examples require a separate runtime capability decision; they are not promised by the current Pyodide Worker.", "Yerel thread/süreç örnekleri ayrı çalışma ortamı yetenek kararı ister; mevcut Pyodide Worker bunları vaat etmez."] }),
      skill("asyncio", "Coroutines, tasks, cancellation and async context managers", "Coroutine, task, iptal ve async bağlam yöneticileri", { ids: ["python:advanced:async", "python:advanced:async-task-ownership"], complete: true }),
    ]],
    ["testing", "Testing and debugging", "Test ve hata ayıklama", [
      skill("unit-tests", "Assertions, unittest, fixtures and isolated tests", "Assert, unittest, fixture ve yalıtılmış testler", { ids: ["python:advanced:testing-debugging"], complete: true }),
      skill("debugging", "Tracebacks, debugging, profiling and reproducibility", "Traceback, hata ayıklama, profilleme ve yeniden üretilebilirlik", { ids: ["python:advanced:testing-debugging"] }),
    ]],
    ["advanced", "Advanced Python", "İleri Python", [
      skill("descriptors", "Descriptors, attribute lookup and metaclasses", "Descriptor, öznitelik arama ve metaclass", { ids: ["python:oop:attribute-lookup-descriptors", "python:advanced:class-creation-metaclasses"], complete: true }),
      skill("performance", "Memory model, complexity, caching and performance tradeoffs", "Bellek modeli, karmaşıklık, önbellek ve performans ödünleşimleri", { ids: ["python:advanced:performance"], complete: true }),
    ]],
  ],
  cpp: [
    ["foundations", "Programs, types and variables", "Programlar, türler ve değişkenler", [
      skill("program", "Source files, includes, main, compilation and diagnostics", "Kaynak dosyaları, include, main, derleme ve tanılama", { categories: ["introduction"], complete: true }),
      skill("values", "Fundamental types, literals, initialization, const and conversions", "Temel türler, sabitler, başlatma, const ve dönüşümler", { categories: ["types"], complete: true }),
      skill("operators", "Operators, precedence, integer arithmetic and overflow", "İşleçler, öncelik, tamsayı aritmetiği ve taşma", { ids: ["cpp:types:arithmetic", "cpp:types:comparisons-and-logic"], complete: true }),
      skill("streams", "cout, cin, getline, formatting and input recovery", "cout, cin, getline, biçimlendirme ve girdi toparlama", { categories: ["io"], complete: true, runtimeScope: ["Browser stdin is a finite buffer supplied before Run, followed by EOF; not an interactive terminal.", "Tarayıcı stdin girdisi Çalıştır öncesinde verilen sonlu tampon ve ardından EOF’tur; etkileşimli terminal değildir."] }),
    ]],
    ["control-flow", "Control flow and functions", "Kontrol akışı ve fonksiyonlar", [
      skill("control", "if, switch, loops, break, continue and range-for", "if, switch, döngüler, break, continue ve range-for", { categories: ["control"], ids: ["cpp:collections:range-for"], complete: true }),
      skill("functions", "Declarations, parameters, return values and overloads", "Bildirimler, parametreler, dönüş değerleri ve aşırı yükleme", { categories: ["functions"], complete: true }),
    ]],
    ["references", "References, pointers and lifetime", "Reference, pointer ve yaşam süresi", [
      skill("references", "References, const correctness and value categories", "Reference, const doğruluğu ve değer kategorileri", { ids: ["cpp:functions:value-and-reference", "cpp:functions:const-references", "cpp:memory:move-semantics"], complete: true }),
      skill("pointers", "Addresses, pointers, null, arrays and lifetime errors", "Adresler, pointer, null, diziler ve yaşam süresi hataları", { ids: ["cpp:memory:pointers", "cpp:memory:borrowed-lifetimes"], complete: true }),
    ]],
    ["containers", "Standard containers and text", "Standart container ve metin", [
      skill("sequences", "Vector, string, arrays, list, deque and container adaptors", "Vector, string, diziler, list, deque ve container adaptörleri", { categories: ["text", "collections", "vector", "string", "deque", "stack", "queue", "priority_queue"], ids: ["cpp:library:sequence-containers"], complete: true }),
      skill("associative", "Ordered and unordered maps/sets, comparators and hashing", "Sıralı ve sırasız map/set, karşılaştırıcılar ve hash", { categories: ["map", "set", "unordered_map", "unordered_set"], ids: ["cpp:library:ordered-containers", "cpp:library:hash-containers"], complete: true }),
    ]],
    ["algorithms", "Iterators, algorithms and lambdas", "Iterator, algoritmalar ve lambda", [
      skill("iterators", "Iterator categories, ranges and invalidation", "Iterator kategorileri, aralıklar ve geçersizleşme", { ids: ["cpp:library:iterators"], complete: true }),
      skill("algorithms", "Searching, sorting, transformation and removal algorithms", "Arama, sıralama, dönüşüm ve silme algoritmaları", { categories: ["algorithms"], ids: ["cpp:library:standard-algorithms", "cpp:library:complexity"], complete: true }),
      skill("lambdas", "Captures, closures, generic lambdas and callable objects", "Capture, closure, generic lambda ve callable nesneler", { ids: ["cpp:library:lambdas", "cpp:modern:function-templates"], complete: true }),
      skill("mathematics", "Numerical functions and valid domains", "Sayısal fonksiyonlar ve geçerli alanlar", { ids: ["cpp:library:math-functions"], complete: true }),
    ]],
    ["resources", "Memory and RAII", "Bellek ve RAII", [
      skill("storage", "Automatic/dynamic storage, ownership and allocation", "Otomatik/dinamik saklama, sahiplik ve bellek ayırma", { ids: ["cpp:memory:storage-and-ownership"], complete: true }),
      skill("raii", "Destructors, RAII, exception safety and resource ownership", "Destructor, RAII, istisna güvenliği ve kaynak sahipliği", { ids: ["cpp:memory:raii", "cpp:oop:destructors"], complete: true }),
      skill("smart-pointers", "unique_ptr, shared_ptr and weak_ptr", "unique_ptr, shared_ptr ve weak_ptr", { ids: ["cpp:memory:unique-pointers", "cpp:memory:shared-pointers"], complete: true }),
    ]],
    ["classes", "Classes and object-oriented design", "Sınıflar ve nesne yönelimli tasarım", [
      skill("classes", "Classes, constructors, invariants and encapsulation", "Sınıflar, constructor, değişmezler ve kapsülleme", { categories: ["oop"], complete: true }),
      skill("polymorphism", "Inheritance, virtual dispatch, composition and interfaces", "Kalıtım, sanal çağrı, bileşim ve arayüzler", { ids: ["cpp:oop:inheritance", "cpp:oop:polymorphism", "cpp:oop:composition-and-slicing"], complete: true }),
    ]],
    ["value-semantics", "Copy and move semantics", "Kopyalama ve taşıma semantiği", [
      skill("special-members", "Special member functions and the rule of zero/five", "Özel üye fonksiyonları ve sıfır/beş kuralı", { ids: ["cpp:oop:copy-and-move"], complete: true }),
      skill("moves", "Rvalue references, std::move and perfect forwarding", "Rvalue reference, std::move ve perfect forwarding", { ids: ["cpp:memory:move-semantics", "cpp:modern:forwarding"], complete: true }),
    ]],
    ["templates", "Templates and generic programming", "Template ve generic programlama", [
      skill("templates", "Function/class templates, deduction and specialization", "Fonksiyon/sınıf template, çıkarım ve özelleştirme", { ids: ["cpp:modern:function-templates", "cpp:modern:class-templates", "cpp:modern:deduction-and-bindings"], complete: true }),
      skill("concepts", "Concepts, requires clauses and constraints", "Concept, requires deyimleri ve kısıtlar", { ids: ["cpp:modern:concepts-and-requires"], complete: true }),
    ]],
    ["errors", "Exceptions and robust APIs", "İstisnalar ve sağlam API", [
      skill("exceptions", "try/catch, throwing, noexcept and exception guarantees", "try/catch, throw, noexcept ve istisna garantileri", { categories: ["errors"], complete: true, runtimeScope: ["Exception examples are read-only because this browser build disables exceptions; explicit status/optional examples run normally.", "İstisna örnekleri bu tarayıcıda istisnalar kapalı olduğu için salt okunurdur; açık durum/optional örnekleri normal çalışır."] }),
      skill("sum-types", "optional, variant and explicit error modeling", "optional, variant ve açık hata modelleme", { ids: ["cpp:library:vocabulary-types", "cpp:library:pairs-and-tuples"], complete: true }),
      skill("files", "File streams, paths and binary format contracts", "Dosya akışları, yollar ve ikili biçim sözleşmeleri", { categories: ["files"], complete: true, runtimeScope: ["Read-only host examples; the browser guest has no exposed host filesystem.", "Salt okunur yerel örnekler; tarayıcı konuğuna ana bilgisayar dosya sistemi açılmamıştır."] }),
    ]],
    ["modern-cpp", "Modern C++20", "Modern C++20", [
      skill("ranges", "Ranges, views, projections and lazy composition", "Ranges, view, projection ve tembel bileşim", { ids: ["cpp:modern:ranges-and-views", "cpp:modern:span-and-string-view", "cpp:modern:format"], complete: true }),
      skill("constexpr", "constexpr, consteval, constinit and compile-time work", "constexpr, consteval, constinit ve derleme zamanı işlemleri", { ids: ["cpp:modern:constant-evaluation"], complete: true }),
      skill("coroutines-modules", "Coroutines and modules with toolchain support limits", "Araç zinciri sınırlarıyla coroutine ve modüller", { ids: ["cpp:modern:coroutines", "cpp:advanced:build-tooling"], complete: true, runtimeScope: ["Coroutine examples use the pinned browser compiler. Multi-file modules/build tooling remain host-only conceptual coverage.", "Coroutine örnekleri sabit tarayıcı derleyicisini kullanır. Çok dosyalı modül/derleme araçları yerel kavramsal kapsamda kalır."] }),
    ]],
    ["advanced", "Advanced design and performance", "İleri tasarım ve performans", [
      skill("concurrency", "Threads, atomics, synchronization and the memory model", "Thread, atomik işlemler, senkronizasyon ve bellek modeli", { ids: ["cpp:advanced:threads", "cpp:advanced:synchronization"], complete: true, runtimeScope: ["Native concurrency examples are read-only. The browser WASI guest cannot start native threads.", "Yerel eşzamanlılık örnekleri salt okunurdur. Tarayıcı WASI konuğu yerel thread başlatamaz."] }),
      skill("performance", "Complexity, profiling, allocators and undefined behavior", "Karmaşıklık, profilleme, allocator ve tanımsız davranış", { categories: ["advanced"], ids: ["cpp:library:complexity"], complete: true }),
    ]],
  ],
  javascript: [
    ["foundations", "First programs and values", "İlk programlar ve değerler", [
      skill("execution", "Source, console output, errors and strict scripts", "Kaynak, konsol çıktısı, hatalar ve strict betikler", { categories: ["programming"], complete: true }),
      skill("let-const", "let, const, assignment and naming", "let, const, atama ve adlandırma", { ids: ["javascript:foundations:let-const"], complete: true }),
      skill("primitives", "Primitive types and explicit conversion", "İlkel türler ve açık dönüşüm", { ids: ["javascript:foundations:primitive-types"], complete: true }),
      skill("operators", "Arithmetic, comparison and logical expressions", "Aritmetik, karşılaştırma ve mantıksal ifadeler", { ids: ["javascript:foundations:basic-operators"], complete: true }),
      skill("coercion", "Truthiness, equality, numeric limits and templates", "Doğruluk değeri, eşitlik, sayı sınırları ve şablonlar", { categories: ["types"], complete: true }),
      skill("math-api", "Rounding and numeric tools", "Yuvarlama ve sayısal araçlar", { categories: ["math"], complete: true }),
    ]],
    ["control-flow", "Decisions and repetition", "Kararlar ve tekrar", [
      skill("conditions", "Branches, switch and finite loop boundaries", "Dallar, switch ve sonlu döngü sınırları", { categories: ["control"], complete: true }),
    ]],
    ["functions", "Functions and scope", "Fonksiyonlar ve kapsam", [
      skill("functions", "Calls, parameters, return, arrows and recursion", "Çağrılar, parametreler, return, ok fonksiyonlar ve özyineleme", { categories: ["functions"], complete: true }),
      skill("closures", "Lexical environments and per-iteration bindings", "Sözcüksel ortamlar ve tur başına bağlar", { ids: ["javascript:engineering:execution-contexts-in-depth"], complete: true }),
    ]],
    ["collections", "Text, arrays and object values", "Metin, dizi ve nesne değerleri", [
      skill("strings", "Immutable text and string APIs", "Değişmez metin ve string API’leri", { categories: ["string"], complete: true }),
      skill("arrays", "Indexing, mutation, iteration and array APIs", "İndeksleme, değişim, yineleme ve dizi API’leri", { categories: ["array"], complete: true }),
      skill("objects", "Enumeration and object APIs", "Dolaşma ve nesne API’leri", { categories: ["object"], complete: true }),
    ]],
    ["objects-model", "Objects, receivers and classes", "Nesneler, alıcılar ve sınıflar", [
      skill("prototypes", "Identity, copies, receivers, prototypes and class design", "Kimlik, kopyalar, alıcılar, prototype ve sınıf tasarımı", { categories: ["object-model"], complete: true }),
    ]],
    ["keyed", "Collections and iteration protocols", "Koleksiyonlar ve yineleme protokolleri", [
      skill("maps-sets", "Map, Set, weak collections and binary views", "Map, Set, zayıf koleksiyonlar ve ikili görünümler", { categories: ["collections", "map", "set"], complete: true }),
      skill("iterators", "Symbols, iterators and generators", "Symbol, yineleyiciler ve generator yapıları", { categories: ["iteration"], complete: true }),
    ]],
    ["errors", "Errors, testing and data", "Hatalar, test ve veri", [
      skill("exceptions", "Failures, custom errors, tests and debugging", "Hatalar, özel hatalar, test ve ayıklama", { categories: ["errors"], complete: true }),
      skill("json", "JSON parsing, serialization and validation", "JSON ayrıştırma, serileştirme ve doğrulama", { categories: ["json"], complete: true }),
    ]],
    ["async", "Scheduling and asynchronous work", "Zamanlama ve asenkron iş", [
      skill("promises", "Stacks, queues, promises, cancellation and async iteration", "Yığınlar, kuyruklar, promise, iptal ve asenkron yineleme", { categories: ["promise"], complete: true }),
    ]],
    ["modules", "Modules and project tooling", "Modüller ve proje araçları", [
      skill("modules", "ESM, CommonJS, resolution, packages and builds", "ESM, CommonJS, çözümleme, paketler ve derlemeler", { categories: ["modules"], complete: true, runtimeScope: ["Multi-file ESM, Node.js and npm examples are read-only. This Worker does not load modules or host files.", "Çok dosyalı ESM, Node.js ve npm örnekleri salt okunurdur. Bu Worker modül veya ortam dosyası yüklemez."] }),
    ]],
    ["platforms", "Browser pages and host boundaries", "Tarayıcı sayfaları ve ortam sınırları", [
      skill("dom-events", "Documents, events, forms, storage, fetch and Workers", "Document, olaylar, formlar, depolama, fetch ve Worker", { categories: ["browser"], complete: true, runtimeScope: ["Page, storage, network and child-Worker examples require their stated host. Isolation and CSP remain unchanged.", "Sayfa, depolama, ağ ve alt Worker örnekleri belirtilen ortamı ister. Yalıtım ve CSP değişmez."] }),
    ]],
    ["modern", "Advanced language tools", "İleri dil araçları", [
      skill("metaprogramming", "Unicode, dates, Intl, cloning, Proxy, Reflect and weak references", "Unicode, tarih, Intl, klonlama, Proxy, Reflect ve zayıf başvurular", { categories: ["advanced"], complete: true }),
    ]],
    ["functional", "Engineering and maintainability", "Mühendislik ve sürdürülebilirlik", [
      skill("transforms", "Immutability, composition, profiling, trust and project contracts", "Değişmezlik, bileşim, profil, güven ve proje sözleşmeleri", { categories: ["engineering"], complete: true }),
    ]],
  ],
  csharp: [
    ["foundations", "Programs and C# types", "Programlar ve C# türleri", [
      skill("program", "Top-level statements, namespaces, using and diagnostics", "Üst düzey deyimler, ad alanları, using ve tanılama", { categories: ["programming"], complete: true }),
      skill("types", "Variables, built-in types, var, conversions and operators", "Değişkenler, yerleşik türler, var, dönüşümler ve işleçler", { categories: ["types", "parse", "math"], complete: true }),
      skill("console", "Output and validated pre-supplied stdin", "Çıktı ve doğrulanan önceden verilmiş stdin", { categories: ["io"], complete: true, runtimeScope: ["Real supplied lines are consumed by Console.ReadLine; this is not an interactive terminal waiting for later keyboard input.", "Gerçek verilen satırlar Console.ReadLine ile tüketilir; sonradan klavye girdisi bekleyen etkileşimli terminal değildir."] }),
    ]],
    ["control", "Control flow and methods", "Kontrol akışı ve metotlar", [
      skill("flow", "if, switch, loops, foreach, break and continue", "if, switch, döngüler, foreach, break ve continue", { categories: ["control"], complete: true }),
      skill("methods", "Parameters, return values, overloads, ref, in and out", "Parametreler, dönüş değerleri, aşırı yükleme, ref, in ve out", { categories: ["methods"], complete: true }),
    ]],
    ["values", "Value and reference semantics", "Değer ve referans semantiği", [
      skill("semantics", "Value/reference types, structs, aliasing and boxing", "Değer/referans türleri, struct, paylaşım ve boxing", { ids: ["csharp:oop:value-reference-structs"], complete: true }),
      skill("text-time", "String immutability, text comparison, dates and time", "String değişmezliği, metin karşılaştırma, tarih ve zaman", { categories: ["string", "datetime"], complete: true, runtimeScope: ["The invariant browser build does not promise full culture, named-zone or Unicode normalization services.", "Invariant tarayıcı build’i tam kültür, adlandırılmış saat dilimi veya Unicode normalleştirme servisi vaat etmez."] }),
    ]],
    ["objects", "Classes and object-oriented design", "Sınıflar ve nesne yönelimli tasarım", [
      skill("classes", "Classes, constructors, properties and access modifiers", "Sınıflar, constructor, property ve erişim belirleyicileri", { categories: ["oop"], complete: true }),
      skill("oop", "Inheritance, virtual methods, interfaces and composition", "Kalıtım, sanal metotlar, arayüzler ve bileşim", { ids: ["csharp:oop:inheritance-and-polymorphism", "csharp:oop:interfaces-and-composition"], complete: true }),
    ]],
    ["generics", "Generics and collections", "Generikler ve koleksiyonlar", [
      skill("generics", "Generic types/methods, constraints and variance", "Generic tür/metot, kısıtlar ve variance", { categories: ["generics"], complete: true }),
      skill("collections", "Arrays, List<T>, Dictionary and HashSet", "Diziler, List<T>, Dictionary ve HashSet", { categories: ["array", "list", "dictionary", "hashset", "collections"], complete: true }),
    ]],
    ["queries", "Enumeration and LINQ", "Dolaşma ve LINQ", [
      skill("enumeration", "IEnumerable, IEnumerator, yield and deferred work", "IEnumerable, IEnumerator, yield ve ertelenmiş işlemler", { ids: ["csharp:linq:enumeration-and-yield"], complete: true }),
      skill("linq", "Filtering, projection, ordering, aggregation and materialization", "Süzme, dönüşüm, sıralama, biriktirme ve somutlaştırma", { categories: ["linq"], complete: true }),
    ]],
    ["delegates", "Delegates, lambdas and events", "Delegate, lambda ve olaylar", [
      skill("delegates", "Delegate types, Func, Action and captures", "Delegate türleri, Func, Action ve capture", { categories: ["delegates"], complete: true }),
      skill("events", "Events, subscription lifetime and observer patterns", "Olaylar, abonelik yaşam süresi ve gözlemci örüntüleri", { ids: ["csharp:delegates:events-and-lifetime"], complete: true }),
    ]],
    ["errors", "Exceptions and resource management", "İstisnalar ve kaynak yönetimi", [
      skill("errors", "try/catch/finally, exception filters and throw", "try/catch/finally, istisna filtreleri ve throw", { categories: ["errors"], complete: true }),
      skill("resources", "IDisposable, using, managed lifetime and virtual files", "IDisposable, using, yönetilen yaşam süresi ve sanal dosyalar", { categories: ["resources"], complete: true, runtimeScope: ["Tested /tmp files are disposable Worker virtual storage, not device disk persistence.", "Doğrulanan /tmp dosyaları tek kullanımlık Worker sanal deposudur; cihaz diski kalıcılığı değildir."] }),
    ]],
    ["async", "Async and Task", "Async ve Task", [
      skill("tasks", "Task, async/await and completion combinators", "Task, async/await ve tamamlanma birleştiricileri", { categories: ["task"], complete: true }),
      skill("cancellation", "Cancellation, async streams and synchronization", "İptal, async akışları ve senkronizasyon", { categories: ["async"], complete: true, runtimeScope: ["Task coordination runs on one browser thread. Native Thread and Parallel samples require a normal multithreaded .NET host and are read-only here.", "Task koordinasyonu tek tarayıcı thread’inde çalışır. Yerel Thread ve Parallel örnekleri normal çok thread’li .NET ortamı ister; burada salt okunurdur."] }),
    ]],
    ["modern", "Modern C#", "Modern C#", [
      skill("patterns", "Pattern matching, switch expressions and tuples", "Örüntü eşleme, switch ifadeleri ve tuple", { categories: ["patterns"], complete: true }),
      skill("records", "Records, init/required members and value equality", "Record, init/required üyeler ve değer eşitliği", { ids: ["csharp:oop:records-and-equality", "csharp:oop:init-required-primary"], complete: true }),
      skill("nullable", "Nullable reference types, annotations and flow analysis", "Nullable referans türleri, işaretler ve akış analizi", { ids: ["csharp:patterns:nullable-references"], complete: true }),
      skill("csharp14", "C# 14 features with pinned Roslyn compiler validation", "Sabitlenmiş Roslyn derleyici doğrulamasıyla C# 14 özellikleri", { ids: ["csharp:advanced:extension-members", "csharp:advanced:field-null-assignment", "csharp:advanced:csharp14-partial-and-lambdas", "csharp:advanced:operator-overloading"], complete: true }),
    ]],
    ["advanced", "Testing, contracts and performance", "Test, sözleşmeler ve performans", [
      skill("tests", "Unit testing, API contracts and testable design", "Birim testi, API sözleşmeleri ve test edilebilir tasarım", { categories: ["architecture"], complete: true, runtimeScope: ["Pure in-memory contracts execute here. ASP.NET servers, EF Core and database providers require an external configured host.", "Saf bellek içi sözleşmeler burada çalışır. ASP.NET sunucusu, EF Core ve veritabanı sağlayıcısı dış yapılandırılmış ortam ister."] }),
      skill("performance", "Span, memory, allocation, reflection and profiling", "Span, bellek, ayırma, reflection ve profilleme", { categories: ["advanced"], complete: true }),
      skill("tooling", "SDK, assemblies, tests, generators, files, JSON and configuration", "SDK, assembly, test, üretici, dosya, JSON ve yapılandırma", { categories: ["tooling"], complete: true, runtimeScope: ["Host examples require the stated SDK or packages. System.Text.Json is absent from the pinned browser compiler reference pack, so JSON examples are read-only.", "Ortam örnekleri belirtilen SDK veya paketleri ister. System.Text.Json sabit tarayıcı derleyici referans paketinde yoktur; JSON örnekleri salt okunurdur."] }),
    ]],
  ],
  html: [
    ["foundations", "Web, source and first document", "Web, kaynak ve ilk belge", [skill("foundations", "Web, source and first document", "Web, kaynak ve ilk belge", { categories: ["foundations"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["syntax", "Markup, parsing and conformance", "İşaretleme, ayrıştırma ve uygunluk", [skill("syntax", "Markup, parsing and conformance", "İşaretleme, ayrıştırma ve uygunluk", { categories: ["syntax"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["text", "Text and document meaning", "Metin ve belge anlamı", [skill("text", "Text and document meaning", "Metin ve belge anlamı", { categories: ["text"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["semantic", "Landmarks and semantic regions", "Sayfa bölgeleri ve anlamsal yapı", [skill("semantic", "Landmarks and semantic regions", "Sayfa bölgeleri ve anlamsal yapı", { categories: ["semantic"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["lists", "Lists and term relationships", "Listeler ve terim ilişkisi", [skill("lists", "Lists and term relationships", "Listeler ve terim ilişkisi", { categories: ["lists"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["navigation", "URLs and keyboard navigation", "URL ve klavye gezinmesi", [skill("navigation", "URLs and keyboard navigation", "URL ve klavye gezinmesi", { categories: ["navigation"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["images", "Image alternatives and responsive contracts", "Resim alternatifi ve duyarlı kaynak sözleşmesi", [skill("images", "Image alternatives and responsive contracts", "Resim alternatifi ve duyarlı kaynak sözleşmesi", { categories: ["images"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["metadata", "Metadata and external conventions", "Üst veri ve dış gelenekler", [skill("metadata", "Metadata and external conventions", "Üst veri ve dış gelenekler", { categories: ["metadata"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["document", "Document element references", "Belge öğesi referansları", [skill("document", "Document element references", "Belge öğesi referansları", { categories: ["document"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["tables", "Data and header relationships", "Veri ve başlık ilişkisi", [skill("tables", "Data and header relationships", "Veri ve başlık ilişkisi", { categories: ["tables"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["forms", "Controls, constraints and delivery", "Kontroller, kısıtlar ve gönderim", [skill("forms", "Controls, constraints and delivery", "Kontroller, kısıtlar ve gönderim", { categories: ["forms"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["interactive", "Native interaction and inert templates", "Yerleşik etkileşim ve etkisiz şablonlar", [skill("interactive", "Native interaction and inert templates", "Yerleşik etkileşim ve etkisiz şablonlar", { categories: ["interactive"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["media", "Audio, video and media alternatives", "Ses, video ve medya alternatifleri", [skill("media", "Audio, video and media alternatives", "Ses, video ve medya alternatifleri", { categories: ["media"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["accessibility", "Names, focus and inclusive review", "Adlar, odak ve kapsayıcı inceleme", [skill("accessibility", "Names, focus and inclusive review", "Adlar, odak ve kapsayıcı inceleme", { categories: ["accessibility"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["security", "Trust boundaries and host policies", "Güven sınırları ve ortam kuralları", [skill("security", "Trust boundaries and host policies", "Güven sınırları ve ortam kuralları", { categories: ["security"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
    ["projects", "Practical HTML documents", "Uygulamalı HTML belgeleri", [skill("projects", "Practical HTML documents", "Uygulamalı HTML belgeleri", { categories: ["projects"], complete: true, runtimeScope: ["Self-contained markup uses the unchanged sandbox. External resources, submission, scripts, text tracks and component registration are taught as explicitly limited contracts. DOM checks are not complete conformance or WCAG certification.","Kendi içinde bütün işaretleme değişmeyen sandbox kullanır. Dış kaynak, gönderim, script, metin izi ve bileşen kaydı açık sınırlı sözleşme olarak öğretilir. DOM denetimi tam uygunluk veya WCAG belgesi değildir."] })]],
  ],
  css: [
    ["foundations", "Pages and first rules", "Sayfa ve ilk kurallar", [skill("foundations", "Pages and first rules", "Sayfa ve ilk kurallar", { categories: ["foundations"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["selectors", "Matching, states and relationships", "Eşleşme, durum ve ilişki", [skill("selectors", "Matching, states and relationships", "Eşleşme, durum ve ilişki", { categories: ["selectors"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["cascade", "Origins, importance, layers and inheritance", "Kaynak, önem, katman ve kalıtım", [skill("cascade", "Origins, importance, layers and inheritance", "Kaynak, önem, katman ve kalıtım", { categories: ["cascade"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["values", "Units, functions and color models", "Birim, fonksiyon ve renk modelleri", [skill("values", "Units, functions and color models", "Birim, fonksiyon ve renk modelleri", { categories: ["values"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["typography", "Readable text and writing direction", "Okunur yazı ve yazım yönü", [skill("typography", "Readable text and writing direction", "Okunur yazı ve yazım yönü", { categories: ["typography"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["box", "Sizing, intrinsic space and overflow", "Boyut, içsel alan ve taşma", [skill("box", "Sizing, intrinsic space and overflow", "Boyut, içsel alan ve taşma", { categories: ["box"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["layout", "Flow, positioning and stacking contexts", "Akış, konum ve yığılma bağlamı", [skill("layout", "Flow, positioning and stacking contexts", "Akış, konum ve yığılma bağlamı", { categories: ["layout"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["flex", "Flexible axes and sizing", "Esnek eksen ve boyut", [skill("flex", "Flexible axes and sizing", "Esnek eksen ve boyut", { categories: ["flex"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["grid", "Tracks, placement and subgrid", "İz, yerleşim ve subgrid", [skill("grid", "Tracks, placement and subgrid", "İz, yerleşim ve subgrid", { categories: ["grid"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["responsive", "Media, containers and fluid design", "Medya, kapsayıcı ve akışkan tasarım", [skill("responsive", "Media, containers and fluid design", "Medya, kapsayıcı ve akışkan tasarım", { categories: ["responsive"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["colors", "Color and generated backgrounds", "Renk ve üretilen arka plan", [skill("colors", "Color and generated backgrounds", "Renk ve üretilen arka plan", { categories: ["colors"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["visual", "Fitted images, clipping and effects", "Sığdırılan görsel, kırpma ve efekt", [skill("visual", "Fitted images, clipping and effects", "Sığdırılan görsel, kırpma ve efekt", { categories: ["visual"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["forms", "Native controls and validation states", "Yerleşik kontrol ve geçerlilik durumu", [skill("forms", "Native controls and validation states", "Yerleşik kontrol ve geçerlilik durumu", { categories: ["forms"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["accessibility", "Focus, preferences, reflow and forced colors", "Odak, tercih, yeniden akış ve zorunlu renk", [skill("accessibility", "Focus, preferences, reflow and forced colors", "Odak, tercih, yeniden akış ve zorunlu renk", { categories: ["accessibility"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["motion", "Finite, optional motion and rendering", "Sonlu isteğe bağlı hareket ve çizim", [skill("motion", "Finite, optional motion and rendering", "Sonlu isteğe bağlı hareket ve çizim", { categories: ["motion"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["modern", "Tokens, scoping and progressive enhancement", "Token, kapsam ve kademeli geliştirme", [skill("modern", "Tokens, scoping and progressive enhancement", "Token, kapsam ve kademeli geliştirme", { categories: ["modern"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["architecture", "Components, themes and measured debugging", "Bileşen, tema ve ölçülmüş hata ayıklama", [skill("architecture", "Components, themes and measured debugging", "Bileşen, tema ve ölçülmüş hata ayıklama", { categories: ["architecture"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
    ["projects", "Twelve practical interface projects", "On iki uygulamalı arayüz projesi", [skill("projects", "Twelve practical interface projects", "On iki uygulamalı arayüz projesi", { categories: ["projects"], complete: true, runtimeScope: ["Real sandbox rendering and selected computed/layout checks; browser support varies. External CSS/fonts and view transitions requiring host script/navigation remain read-only. Not full conformance, WCAG certification or a performance benchmark.","Gerçek sandbox çizimi ve seçili hesaplanan stil/düzen kontrolü; tarayıcı desteği değişir. Dış CSS/yazı tipi ve ortam betiği/gezinmesi isteyen görünüm geçişi salt okunur kalır. Tam uygunluk, WCAG belgesi veya performans ölçümü değildir."] })]],
  ],
};

export function getCurriculumRoadmap(curriculum: CurriculumData): CurriculumRoadmap {
  const technology = curriculum.technology;
  const existingIds = new Set(curriculum.topics.map((topic) => topic.id));
  let previousChapter: string | undefined;
  const chapters = roadmapSpecs[technology].map(([id, en, tr, skills], index) => {
    const chapterId = `${technology}:roadmap:${id}`;
    let previousSkill: string | undefined;
    const competencies = skills.map((item) => {
      const competencyId = `${technology}:roadmap:${id}:${item.id}`;
      for (const topicId of item.ids ?? [])
        if (!existingIds.has(topicId)) throw new Error(`${competencyId}: unknown published coverage ${topicId}`);
      for (const category of item.categories ?? [])
        if (!curriculum.categories.some((entry) => entry.id === category)) throw new Error(`${competencyId}: unknown coverage category ${category}`);
      const publishedTopicIds = [...new Set([
        ...(item.ids ?? []),
        ...curriculum.topics.filter((topic) => item.categories?.includes(topic.category)).map((topic) => topic.id),
      ])];
      const prerequisiteIds = previousSkill ? [previousSkill] : previousChapter ? [previousChapter] : [];
      previousSkill = competencyId;
      return { id: competencyId, title: bi(item.en, item.tr), prerequisiteIds, publishedTopicIds,
        status: !publishedTopicIds.length ? "planned" as const : item.complete ? "covered" as const : "partial" as const,
        validation: publishedTopicIds.length ? "validated" as const : "not-published" as const,
        ...(item.runtimeScope ? { runtimeScope: bi(...item.runtimeScope) } : {}) };
    });
    const prerequisiteIds = previousChapter ? [previousChapter] : [];
    previousChapter = chapterId;
    return { id: chapterId, order: index + 1, title: bi(en, tr), prerequisiteIds, competencies };
  });
  return { technology, standard: technologies[technology].standard, chapters };
}
