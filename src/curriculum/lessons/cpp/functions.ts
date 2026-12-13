import { bi, program as p, sample as s, practice, type CppLessonSpec } from "./authoring";

export const functions: CppLessonSpec[] = [
  {
    "category": "functions",
    "slug": "functions",
    "difficulty": "beginner",
    "requires": [
      "loop-control",
      "input-recovery"
    ],
    "title": {
      "en": "Define and call a function",
      "tr": "Fonksiyon tanımlayın ve çağırın"
    },
    "summary": {
      "en": "Name a reusable calculation with typed parameters and a return value.",
      "tr": "Türü belirli parametreler ve dönüş değeriyle yeniden kullanılabilir hesabı adlandırın."
    },
    "what": {
      "en": "A function definition gives a return type, name, parameter list and body. int square(int value) defines square with one int parameter and an int result. A parameter is the local name used inside the function; an argument is the value supplied by a caller. square(4) calls the function with argument 4.\n\nreturn value * value; computes a result and returns control to the caller. The call expression then has that result, so it can initialize a variable or be inserted into cout. Returning a value does not display it. Each parameter needs its own type in a definition.",
      "tr": "Fonksiyon tanımı dönüş türü, ad, parametre listesi ve gövde verir. int square(int value), tek int parametreli ve int sonuçlu square fonksiyonunu tanımlar. Parametre içeride kullanılan yerel addır; argüman çağıranın verdiği değerdir. square(4), fonksiyonu 4 argümanıyla çağırır.\n\nreturn value * value; sonucu hesaplayıp denetimi çağırana döndürür. Çağrı ifadesi bu sonucu taşır; değişken başlatabilir veya cout’a eklenebilir. Değer döndürmek onu göstermez. Tanımda her parametrenin kendi türü olmalıdır."
    },
    "why": {
      "en": "A function isolates one responsibility so callers need not repeat its steps. Choose names that describe the result and state the valid input domain. The square examples use small integers so multiplication cannot overflow; a general public API needs explicit bounds or a different numeric model.",
      "tr": "Fonksiyon tek sorumluluğu ayırır; çağıranlar adımları tekrarlamaz. Sonucu anlatan ad seçip geçerli girdi alanını belirtin. Kare örnekleri çarpım taşmasın diye küçük tamsayı kullanır; genel API açık sınır veya farklı sayı modeli gerektirir."
    },
    "how": {
      "en": "The definition appears before main so the name is known at the call. First value receives 4, returns 16 and disappears when that call finishes. In the second program two arguments initialize distinct parameters. Read commas as argument separators, not arithmetic operators here.\n\nA function can own input validation and return one accepted value. read_quantity returns a nonnegative integer, or -1 at EOF. The caller checks that sentinel before using the result. This keeps the retry policy in one place without global variables; later reference parameters offer another way to report success and a value separately.",
      "tr": "Çağrıda adın bilinmesi için tanım main öncesindedir. Önce value 4 alır, 16 döndürür ve çağrı bitince yaşamı sona erer. İkinci programda iki argüman ayrı parametreleri başlatır. Buradaki virgülleri aritmetik işlem değil argüman ayırıcı olarak okuyun.\n\nFonksiyon girdi doğrulamasını üstlenip kabul edilen tek değeri döndürebilir. read_quantity negatif olmayan tamsayıyı veya EOF durumunda -1 döndürür. Çağıran sonucu kullanmadan bu sonlandırıcıyı kontrol eder. Böylece yeniden deneme politikası global değişken olmadan tek yerde kalır; ileride referans parametreleri başarıyı ve değeri ayrı bildirmenin başka yolunu sunar."
    },
    "syntax": "int square(int value) { return value * value; }",
    "keywords": [
      "function",
      "parameter",
      "argument",
      "return value",
      "fonksiyon",
      "parametre",
      "argüman"
    ],
    "commonMistakes": [
      {
        "en": "int sum(int a, b) is not valid: write int a, int b. Printing a result and returning it are separate operations.",
        "tr": "int sum(int a, b) geçersizdir; int a, int b yazın. Sonucu yazdırmak ve döndürmek ayrı işlemlerdir."
      }
    ],
    "examples": [
      {
        "id": "example",
        "title": {
          "en": "One parameter",
          "tr": "Tek parametre"
        },
        "explanation": {
          "en": "The returned 16 becomes cout's next inserted value.",
          "tr": "Dönen 16, cout’a eklenen sonraki değer olur."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint square(int value) { return value * value; }\n\nint main() {\n    cout << square(4);\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "16"
        }
      },
      {
        "id": "example",
        "title": {
          "en": "Two arguments",
          "tr": "İki argüman"
        },
        "explanation": {
          "en": "The arguments 5 and 8 initialize a and b in the same order.",
          "tr": "5 ve 8 argümanları aynı sırayla a ve b parametrelerini başlatır."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint sum(int a, int b) { return a + b; }\n\nint main() {\n    int result{sum(5, 8)};\n    cout << result;\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "13"
        }
      },
      {
        "id": "validated-input-function",
        "title": {
          "en": "Return an accepted input",
          "tr": "Kabul edilen girdiyi döndürün"
        },
        "explanation": {
          "en": "The function rejects malformed text and negative quantities. The caller doubles only the accepted quantity; EOF returns the sentinel.",
          "tr": "Fonksiyon bozuk metni ve negatif miktarı reddeder. Çağıran yalnızca kabul edilen miktarı ikiyle çarpar; EOF sonlandırıcıyı döndürür."
        },
        "code": "#include <iostream>\n#include <limits>\nusing namespace std;\n\nint read_quantity() {\n    int value{};\n    while (true) {\n        if (cin >> value) {\n            if (value >= 0) { return value; }\n        } else {\n            if (cin.eof()) { return -1; }\n            cin.clear();\n            cin.ignore(numeric_limits<streamsize>::max(), '\\n');\n        }\n    }\n}\n\nint main() {\n    int quantity = read_quantity();\n    if (quantity >= 0) { cout << quantity * 2; }\n    return 0;\n}",
        "stdin": "bad\n-3\n4\n",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "8"
        }
      }
    ],
    "practice": {
      "prompt": {
        "en": "Define cube(int n) and display cube(3). Use multiplication, not ^.",
        "tr": "cube(int n) tanımlayıp cube(3) yazdırın. ^ yerine çarpma kullanın."
      },
      "hint": {
        "en": "Return n * n * n from an int function placed before main.",
        "tr": "main öncesindeki int fonksiyonundan n * n * n döndürün."
      },
      "code": "#include <iostream>\nusing namespace std;\n\nint cube(int n) { return n; }\n\nint main() {\n    cout << cube(3);\n    return 0;\n}",
      "solution": "#include <iostream>\nusing namespace std;\n\nint cube(int n) { return n * n * n; }\n\nint main() {\n    cout << cube(3);\n    return 0;\n}",
      "expectedOutput": "27"
    }
  },
  {
    category: "functions", slug: "void-and-declarations", difficulty: "beginner", requires: ["functions"],
    title: bi("void functions and declarations", "void fonksiyonlar ve bildirimler"),
    summary: bi("Separate a function's interface from its body and return early without a value.", "Fonksiyon arayüzünü gövdesinden ayırın; değer vermeden erken dönün."),
    what: bi("void means a function does not return a value. void greet() may display a message, but its call cannot initialize an int. A bare return; ends a void function early. A value-returning function normally must return a suitable result on every path that reaches its end.\n\nA declaration such as int twice(int value); introduces a callable interface without defining the body. It ends in a semicolon. A matching definition may appear later or in another source file. The compiler needs a declaration before a call; it does not search later text and infer your intended interface.", "void, fonksiyonun değer döndürmediğini belirtir. void greet() mesaj gösterebilir fakat çağrısı int başlatamaz. Yalın return; void fonksiyonunu erken bitirir. Değer döndüren normal fonksiyon, sonuna ulaşan her yolda uygun sonuç döndürmelidir.\n\nint twice(int value); gibi bildirim gövdeyi tanımlamadan çağrılabilir arayüzü tanıtır. Noktalı virgülle biter. Eşleşen tanım daha sonra veya başka kaynak dosyada olabilir. Derleyici çağrıdan önce bildirim ister; sonraki metni arayıp amaçlanan arayüzü çıkarmaz."),
    why: bi("Declarations allow functions to call one another without putting every definition first. Keep parameter types and return types consistent. Parameter names can differ between declaration and definition; the types and relevant qualifiers form the contract.", "Bildirimler tüm tanımları öne koymadan fonksiyonların birbirini çağırmasını sağlar. Parametre ve dönüş türlerini tutarlı tutun. Bildirimle tanımda parametre adları farklı olabilir; sözleşmeyi türler ve ilgili niteleyiciler kurar."),
    how: bi("The greeting has a visible effect instead of a returned number. The second complete program declares twice before main and defines it afterward. The early-return example in the practice avoids division when the divisor is zero and leaves no unreachable output after return.", "Selamlama sayı döndürmek yerine görünür etki üretir. İkinci tam program twice fonksiyonunu main öncesi bildirip sonra tanımlar. Alıştırmadaki erken dönüş sıfır bölenle bölmeyi önler; return sonrasında erişilemez çıktı bırakmaz."),
    syntax: "int twice(int value);\nvoid greet() { /* effect */ }", keywords: ["void", "declaration", "prototype", "early return", "bildirim", "prototip"],
    commonMistakes: [bi("A declaration ending in ; supplies no body. Calling a declared but undefined function can fail at link time.", "; ile biten bildirim gövde sağlamaz. Bildirilmiş fakat tanımlanmamış fonksiyon çağrısı bağlama sırasında başarısız olabilir.")],
    examples: [s(bi("A void action", "void işlem"), bi("greet displays text directly and returns no value to insert.", "greet metni doğrudan gösterir; eklenecek değer döndürmez."), p("greet();", [], 'void greet() { cout << "Welcome"; }'), "Welcome"), s(bi("Declare before use", "Kullanmadan önce bildirin"), bi("The first line is an interface; the final definition provides the implementation.", "İlk satır arayüzdür; sondaki tanım uygulamayı sağlar."), "#include <iostream>\nusing namespace std;\n\nint twice(int value);\n\nint main() {\n    cout << twice(6);\n    return 0;\n}\n\nint twice(int value) { return value * 2; }", "12")],
    practice: practice(bi("Complete showQuotient so a zero divisor prints Invalid and returns before division.", "showQuotient fonksiyonunu sıfır bölen için Invalid yazıp bölmeden önce dönecek şekilde tamamlayın."), bi("Put the zero check and bare return before cout << a / b.", "Sıfır denetimini ve yalın return deyimini cout << a / b öncesine koyun."), p("showQuotient(8, 0);", [], 'void showQuotient(int a, int b) { cout << "Check input"; }'), p("showQuotient(8, 0);", [], 'void showQuotient(int a, int b) {\n    if (b == 0) { cout << "Invalid"; return; }\n    cout << a / b;\n}'), "Invalid"),
  },
  {
    category: "functions", slug: "overloads-and-defaults", difficulty: "beginner", requires: ["void-and-declarations"],
    title: bi("Overloads and default arguments", "Aşırı yükler ve varsayılan argümanlar"),
    summary: bi("Let parameter types select an overload and omitted trailing arguments use defaults.", "Parametre türleriyle aşırı yük seçin; atlanan son argümanlarda varsayılan kullanın."),
    what: bi("Overloading gives several functions the same name with different parameter lists. The compiler chooses a viable best match from argument types. A return type alone cannot distinguish overloads. Mixed int/double arguments can be ambiguous when neither candidate is better for every argument.\n\nA default argument supplies a value when a trailing argument is omitted. int add(int a, int b = 1) allows add(4) and add(4, 3). Defaults belong in a visible declaration and must follow the language's trailing-parameter rules. You cannot skip a middle argument with an empty comma position.", "Aşırı yükleme farklı parametre listelerine sahip fonksiyonlara aynı adı verir. Derleyici argüman türlerinden uygun en iyi eşleşmeyi seçer. Yalnız dönüş türü aşırı yükleri ayıramaz. Karışık int/double argümanlarda hiçbir aday tüm argümanlarda daha iyi değilse belirsizlik oluşabilir.\n\nVarsayılan argüman, sondaki argüman verilmediğinde değer sağlar. int add(int a, int b = 1), add(4) ve add(4, 3) çağrılarını kabul eder. Varsayılanlar görünen bildirimde bulunur ve dilin sondaki parametre kurallarını izler. Ortadaki argümanı boş virgül konumuyla atlayamazsınız."),
    why: bi("Use overloads when related operations need different parameter types. Use defaults for a common configuration, while keeping explicit calls possible. Avoid combinations where defaults make a call match several equally good overloads.", "İlgili işlemler farklı parametre türleri gerektiriyorsa aşırı yük kullanın. Açık çağrı seçeneğini koruyarak yaygın ayar için varsayılan kullanın. Varsayılanların çağrıyı eşit derecede iyi birkaç aşırı yüke uydurduğu birleşimlerden kaçının."),
    how: bi("The typed example calls the int overload and then the double overload. The default example supplies a missing step once and overrides it once. The output follows compile-time overload selection; it is not a runtime type switch.", "Türlü örnek önce int, sonra double aşırı yükünü çağırır. Varsayılan örneği eksik adımı bir kez sağlar, bir kez açıkça değiştirir. Çıktı derleme zamanı aşırı yük seçimini izler; çalışma zamanında tür seçimi yapılmaz."),
    syntax: "int add(int a, int b = 1);", keywords: ["overload", "default argument", "ambiguity", "aşırı yükleme", "varsayılan argüman"],
    commonMistakes: [bi("Do not repeat a default argument in both declaration and definition in the same scope.", "Aynı kapsamda varsayılan argümanı hem bildirimde hem tanımda tekrarlamayın.")],
    examples: [s(bi("Select by type", "Türle seçim"), bi("4 selects int; 4.5 selects double without conversion.", "4 int, 4.5 dönüşümsüz double aşırı yükünü seçer."), p('show(4);\ncout << " ";\nshow(4.5);', [], 'void show(int) { cout << "integer"; }\nvoid show(double) { cout << "decimal"; }'), "integer decimal"), s(bi("Omit a trailing argument", "Sondaki argümanı atlayın"), bi("The first call uses step 1, while the second explicitly uses step 3.", "İlk çağrı 1 adımını, ikincisi açıkça 3 adımını kullanır."), p('cout << advance(4) << " " << advance(4, 3);', [], "int advance(int value, int step = 1) { return value + step; }"), "5 7")],
    practice: practice(bi("Give scale a default factor of 2 so scale(6) returns 12.", "scale(6) çağrısı 12 döndürsün diye scale için varsayılan katsayıyı 2 yapın."), bi("Set the final parameter to int factor = 2.", "Son parametreyi int factor = 2 olarak yazın."), p("cout << scale(6, 1);", [], "int scale(int n, int factor) { return n * factor; }"), p("cout << scale(6);", [], "int scale(int n, int factor = 2) { return n * factor; }"), "12"),
  },
  {
    category: "functions", slug: "value-and-reference", difficulty: "beginner", requires: ["overloads-and-defaults"],
    title: bi("Pass by value and by reference", "Değer ve başvuru ile geçirme"),
    summary: bi("Choose whether a parameter copies a value or aliases the caller's object.", "Parametrenin değer kopyası mı yoksa çağıranın nesnesine başvuru mu olacağını seçin."),
    what: bi("An int value parameter receives a separate copy. Assigning to that parameter does not change the caller's integer. An int& parameter is a reference: another name bound to an existing int object. Assignment through it changes that object. The & belongs to the reference declarator here.\n\nA local reference such as int& alias{count}; must bind to an object and cannot later be reseated to a different object. alias = other assigns a value to count. References do not create ownership or extend every object's lifetime; dangling references remain a risk when their target dies.", "int değer parametresi ayrı kopya alır. Bu parametreye atamak çağıranın tamsayısını değiştirmez. int& parametresi başvurudur: mevcut int nesnesine bağlanan başka addır. Üzerinden atama o nesneyi değiştirir. Burada & başvuru bildirimine aittir.\n\nint& alias{count}; gibi yerel başvuru bir nesneye bağlanmalı, sonradan başka nesneye yeniden bağlanamamalıdır. alias = other count’a değer atar. Başvurular sahiplik oluşturmaz veya her nesnenin yaşamını uzatmaz; hedef ölürse sarkan başvuru riski sürer."),
    why: bi("Value parameters make small independent calculations easy to reason about. Mutable references advertise an output or modification. Prefer returning a result when that is clearer. A reference to a caller object is not an automatically managed copy of that object.", "Değer parametreleri küçük bağımsız hesapları kolay izlenir kılar. Değiştirilebilir başvurular çıktı veya değişiklik bildirir. Daha açıksa sonuç döndürmeyi tercih edin. Çağıranın nesnesine başvuru, onun otomatik yönetilen kopyası değildir."),
    how: bi("Compare the two increment functions: the value version changes only its copy; the reference version updates n itself. The alias example demonstrates assignment through a second name. Pointers and lifetime rules are expanded in the memory chapter.", "İki artırma fonksiyonunu karşılaştırın: değer sürümü yalnız kopyayı, başvuru sürümü n nesnesini değiştirir. Diğer örnek ikinci ad üzerinden atamayı gösterir. Pointer ve yaşam süresi kuralları bellek bölümünde genişletilecek."),
    syntax: "void increment(int& value) { ++value; }", keywords: ["pass by value", "reference", "int&", "alias", "değer ile", "başvuru"],
    commonMistakes: [bi("Assigning through a reference modifies its target; it does not make the reference point to a different target.", "Başvuru üzerinden atama hedefi değiştirir; başvuruyu başka hedefe yöneltmez.")],
    examples: [s(bi("Copy versus alias", "Kopya ve başvuru"), bi("Only byReference changes the caller's n, so it rises once from 4 to 5.", "Yalnız byReference çağıranın n değerini değiştirir; 4’ten 5’e bir kez yükselir."), p("int n{4};\nbyValue(n);\nbyReference(n);\ncout << n;", [], "void byValue(int n) { ++n; }\nvoid byReference(int& n) { ++n; }"), "5"), s(bi("A second name", "İkinci ad"), bi("alias and count designate the same object, so assigning alias changes count.", "alias ve count aynı nesneyi belirtir; alias ataması count değerini değiştirir."), p("int count{3};\nint& alias{count};\nalias = 8;\ncout << count;"), "8")],
    practice: practice(bi("Make reset modify its caller's integer to zero.", "reset fonksiyonunun çağıranın tamsayısını sıfır yapmasını sağlayın."), bi("Change the parameter from int n to int& n.", "Parametreyi int n yerine int& n yapın."), p("int n{9};\nreset(n);\ncout << n;", [], "void reset(int n) { n = 0; }"), p("int n{9};\nreset(n);\ncout << n;", [], "void reset(int& n) { n = 0; }"), "0"),
  },
  {
    category: "functions", slug: "const-references", difficulty: "intermediate", requires: ["value-and-reference"],
    title: bi("Read through a const reference", "const başvuru üzerinden okuyun"),
    summary: bi("Borrow a larger object without copying it or permitting modification through the parameter.", "Büyük nesneyi kopyalamadan ve parametre üzerinden değişime izin vermeden ödünç alın."),
    what: bi("const string& text binds a reference that cannot modify the string through text. It can avoid copying a read-only argument. The string may still be mutable elsewhere; const on the reference does not freeze every alias. Passing an int by value is usually simpler than borrowing it.\n\nA const reference can bind to a temporary for the duration of a function call. Do not store that borrowed reference for later unless the referent's lifetime is guaranteed. Never return a reference to a local object that is about to be destroyed.", "const string& text, text üzerinden metni değiştiremeyen başvuru bağlar. Salt okunan argümanın kopyasını önleyebilir. Metin başka yerde değiştirilebilir; başvurudaki const tüm diğer adları dondurmaz. int için değerle geçirmek genellikle ödünç almaktan basittir.\n\nconst başvuru fonksiyon çağrısı boyunca geçiciye bağlanabilir. Hedefin yaşamı garanti değilse ödünç başvuruyu sonradan kullanmak için saklamayın. Yok edilmek üzere olan yerel nesneye asla başvuru döndürmeyin."),
    why: bi("Function signatures should communicate whether data is read, modified or owned. const reference expresses read-only access through that parameter, not shared ownership. Returning a newly computed string by value safely transfers a result using ordinary value semantics.", "Fonksiyon imzası verinin okunacağını, değiştirileceğini veya sahiplenileceğini anlatmalıdır. const başvuru ortak sahipliği değil, parametre üzerinden salt okumayı ifade eder. Yeni hesaplanan string’i değerle döndürmek normal değer semantiğiyle sonucu güvenle aktarır."),
    how: bi("The first function reads text without copying it into a string parameter. The second returns a new greeting value, which remains valid after the function ends. The + operator joins strings here; it is the string operation rather than integer addition.", "İlk fonksiyon metni string parametresine kopyalamadan okur. İkincisi, fonksiyon bittikten sonra geçerli kalan yeni selamlama değeri döndürür. Buradaki + metinleri birleştirir; tamsayı toplaması değil string işlemidir."),
    syntax: "void show(const string& text);", keywords: ["const reference", "borrow", "read only", "const correctness", "salt okuma", "ödünç alma"],
    commonMistakes: [bi("const& is not a lifetime manager. Borrowed references can dangle when the owned string is destroyed.", "const& yaşam süresi yöneticisi değildir. Sahip olunan string yok edilince ödünç başvurular sarkabilir.")],
    examples: [s(bi("Borrow for reading", "Okumak için ödünç alın"), bi("show cannot assign a different string through text, and its argument remains unchanged.", "show, text üzerinden başka string atayamaz; argümanı değişmez."), p('string name{"Mira"};\nshow(name);', ["string"], "void show(const string& text) { cout << text; }"), "Mira"), s(bi("Return an owned result", "Sahip olunan sonuç döndürün"), bi("The returned string owns its characters and does not refer to a dead local string.", "Dönen string karakterlerine sahiptir; ölmüş yerel string’e başvurmaz."), p('cout << greet("Mira");', ["string"], 'string greet(const string& name) { return "Hi " + name; }'), "Hi Mira")],
    practice: practice(bi("Write showLabel taking const string& and display Label: book.", "const string& alan showLabel yazıp Label: book gösterin."), bi("Read the reference and insert a label; do not assign to text.", "Başvuruyu okuyup etiket ekleyin; text değişkenine atamayın."), p('showLabel("book");', ["string"], "void showLabel(const string& text) { cout << text; }"), p('showLabel("book");', ["string"], 'void showLabel(const string& text) { cout << "Label: " << text; }'), "Label: book"),
  },
  {
    category: "functions", slug: "scope-and-lifetime", difficulty: "intermediate", requires: ["const-references"],
    title: bi("Scope, lifetime and static locals", "Kapsam, yaşam süresi ve static yereller"),
    summary: bi("Separate where a name is visible from how long its object exists.", "Adın nerede göründüğüyle nesnesinin ne kadar yaşadığını ayırın."),
    what: bi("Scope describes where a name can be used. Lifetime describes when its object exists. An automatic local normally starts when its declaration is reached and ends when its block exits. Parameters belong to their own function call. An inner declaration may shadow an outer name without changing the outer object.\n\nA static local retains its object between function calls while its name remains local to the function. It initializes once on first execution of its declaration. A global object has a different lifetime and visibility; using globals for every intermediate result creates hidden coupling between functions.", "Kapsam adın nerede kullanılabildiğini, yaşam süresi nesnenin ne zaman var olduğunu anlatır. Otomatik yerel normalde bildirimine ulaşılınca başlar, bloktan çıkınca sona erer. Parametreler kendi fonksiyon çağrısına aittir. İç bildirim dış adı gizleyebilir; dış nesneyi değiştirmez.\n\nstatic yerel, adı fonksiyonda yerel kalırken nesnesini çağrılar arasında korur. Bildirimine ilk kez ulaşılınca bir kez başlatılır. Global nesnenin yaşamı ve görünürlüğü farklıdır; her ara sonuç için global kullanmak fonksiyonları gizlice birbirine bağlar."),
    why: bi("Returning or storing an address to a dead local is a lifetime error even when its old bytes appear unchanged. Favor explicit inputs and returned results. A static counter intentionally keeps state, so tests and callers must account for previous calls.", "Ölmüş yerele adres döndürmek veya saklamak eski baytlar değişmemiş görünse bile yaşam süresi hatasıdır. Açık girdileri ve döndürülen sonuçları tercih edin. static sayaç kasıtlı durum tutar; test ve çağıranlar önceki çağrıları hesaba katmalıdır."),
    how: bi("The inner n shadows the outer n and prints 9; leaving the block reveals the unchanged 3. The static counter then demonstrates persistence across two calls. This is not persistence across separate Playground runs, which start a new guest program.", "İçteki n dıştaki n’yi gizleyip 9 yazar; bloktan çıkınca değişmemiş 3 görünür. static sayaç iki çağrı boyunca korunmayı gösterir. Bu, ayrı Kod Alanı çalıştırmaları arasında kalıcılık değildir; her çalıştırma yeni konuk program başlatır."),
    syntax: "static int calls{};", keywords: ["scope", "lifetime", "shadowing", "static", "global", "kapsam", "yaşam süresi"],
    commonMistakes: [bi("Two local variables with the same spelling in different calls are separate objects. A reference cannot make a dead local safe.", "Farklı çağrılardaki aynı adlı iki yerel ayrı nesnedir. Başvuru, ölmüş yerele erişimi güvenli yapamaz.")],
    examples: [s(bi("Block shadowing", "Blokta gizleme"), bi("The inner object has its own value and does not overwrite the outer one.", "İç nesnenin kendi değeri vardır; dış nesnenin üzerine yazmaz."), p('int n{3};\n{ int n{9}; cout << n << " "; }\ncout << n;'), "9 3"), s(bi("Persistent local state", "Korunan yerel durum"), bi("calls initializes once, then the two calls increment the same object.", "calls bir kez başlatılır; iki çağrı aynı nesneyi artırır."), p('cout << nextCall() << " " << nextCall();', [], "int nextCall() { static int calls{}; return ++calls; }"), "1 2")],
    practice: practice(bi("Use a static local so three calls to nextTicket produce 1, 2 and 3.", "nextTicket fonksiyonuna üç çağrının 1, 2 ve 3 üretmesi için static yerel kullanın."), bi("An automatic int resets each call; static int preserves the count.", "Otomatik int her çağrıda sıfırlanır; static int sayıyı korur."), p('cout << nextTicket() << nextTicket() << nextTicket();', [], "int nextTicket() { int n{}; return ++n; }"), p('cout << nextTicket() << nextTicket() << nextTicket();', [], "int nextTicket() { static int n{}; return ++n; }"), "123"),
  },
  {
    category: "functions", slug: "recursion", difficulty: "intermediate", requires: ["scope-and-lifetime"],
    title: bi("Recursion and a base case", "Özyineleme ve taban durum"),
    summary: bi("Reduce a problem toward a stopping case and compare recursive and iterative solutions.", "Problemi durma durumuna doğru küçültüp özyinelemeli ve döngülü çözümleri karşılaştırın."),
    what: bi("A recursive function calls itself on a smaller problem. A base case returns without another call. For the sum 1 through n, sum(0) is 0 and sum(n) is n + sum(n - 1) for nonnegative n. Each active call has its own parameter and pending work.\n\nTermination needs both a reachable base case and progress toward it. A negative argument would move away from zero in this definition, so its stated domain is small nonnegative integers. Deep recursion consumes call-stack space; the browser has finite stack and execution time.", "Özyinelemeli fonksiyon daha küçük problem için kendini çağırır. Taban durum başka çağrı yapmadan döner. 1’den n’e toplamda negatif olmayan n için sum(0) sıfır, sum(n) ise n + sum(n - 1) olur. Her etkin çağrının kendi parametresi ve bekleyen işi vardır.\n\nSonlanma hem ulaşılabilir taban durum hem ona doğru ilerleme ister. Negatif argüman bu tanımda sıfırdan uzaklaşır; belirtilen girdi alanı küçük, negatif olmayan tamsayılardır. Derin özyineleme çağrı yığını alanı tüketir; tarayıcının yığını ve çalıştırma süresi sonludur."),
    why: bi("Recursion fits naturally recursive structures, but a simple counted sum often needs only a loop and constant auxiliary space. Do not assume recursive code is automatically faster. An optimized compiler may transform some calls, but tail-call elimination is not a general C++ guarantee.", "Özyineleme kendiliğinden özyinelemeli yapılara uyar; basit sayaçlı toplam çoğu zaman döngü ve sabit ek alan ister. Özyinelemenin kendiliğinden hızlı olduğunu varsaymayın. Derleyici bazı çağrıları dönüştürebilir; ancak kuyruk çağrı kaldırma genel C++ garantisi değildir."),
    how: bi("Trace sum(3) as 3 + sum(2), then 2 + sum(1), then 1 + sum(0). Results return in reverse order. The iterative version computes the same small result with one accumulator. Both are restricted to values that do not overflow int.", "sum(3) çağrısını 3 + sum(2), sonra 2 + sum(1), sonra 1 + sum(0) olarak izleyin. Sonuçlar ters sırada döner. Döngülü sürüm aynı küçük sonucu tek biriktiriciyle hesaplar. İki sürüm de int taşması yaratmayan değerlerle sınırlıdır."),
    syntax: "int sum(int n) { if (n == 0) return 0; return n + sum(n - 1); }", keywords: ["recursion", "base case", "call stack", "factorial", "özyineleme", "taban durum"],
    commonMistakes: [bi("A base case that is never reached cannot stop recursion. Check the input domain and reduction step.", "Ulaşılmayan taban durum özyinelemeyi durduramaz. Girdi alanını ve küçültme adımını kontrol edin.")],
    examples: [s(bi("Recursive sum", "Özyinelemeli toplam"), bi("Each call waits for the smaller sum, then adds its own n.", "Her çağrı küçük toplamı bekleyip kendi n değerini ekler."), p("cout << sum(3);", [], "int sum(int n) { if (n == 0) { return 0; } return n + sum(n - 1); }"), "6"), s(bi("Iterative comparison", "Döngülü karşılaştırma"), bi("The accumulator reaches the same answer without nested calls.", "Biriktirici iç içe çağrılar olmadan aynı cevaba ulaşır."), p("int total{};\nfor (int i{1}; i <= 3; ++i) { total += i; }\ncout << total;"), "6")],
    practice: practice(bi("Define factorial for inputs 0 through 7 and display factorial(5).","0 ile 7 arasındaki girdiler için factorial tanımlayıp factorial(5) gösterin."), bi("Return 1 for n <= 1; otherwise return n * factorial(n - 1).", "n <= 1 için 1, diğer durumda n * factorial(n - 1) döndürün."), p("cout << factorial(5);", [], "int factorial(int n) { return n; }"), p("cout << factorial(5);", [], "int factorial(int n) { if (n <= 1) { return 1; } return n * factorial(n - 1); }"), "120"),
  },
];

