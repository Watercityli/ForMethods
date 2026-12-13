import { bi, program as p, sample as s, practice, type CppLessonSpec } from "./authoring";

const readLine = p('string name;\ngetline(cin, name);\ncout << "Hello, " << name;', ["string"]);
export const io: CppLessonSpec[] = [
  {
    category: "io", slug: "cout-values", difficulty: "beginner", requires: ["conversions"],
    title: bi("cout with values and variables", "Değerler ve değişkenlerle cout"),
    summary: bi("Build readable output by chaining stream insertions and explicit separators.", "Akış eklemelerini ve açık ayırıcıları birleştirerek okunabilir çıktı oluşturun."),
    what: bi("cout is the standard output stream object declared by <iostream>. << is its insertion operator: it formats a value and sends the resulting characters to the stream. Text literals, numbers and variable values can be inserted in sequence.\n\ncout << \"Count: \" << count; first inserts the label, then count's current value. The result of insertion is the stream, so another << can follow. A semicolon ends the whole statement. Supply spaces, units and newline characters deliberately; stream insertion does not choose them for you.", "cout, <iostream> içinde bildirilen standart çıktı akışı nesnesidir. << onun ekleme işlecidir: değeri biçimlendirip oluşan karakterleri akışa gönderir. Metin sabitleri, sayılar ve değişken değerleri sırayla eklenebilir.\n\ncout << \"Count: \" << count; önce etiketi, sonra count değişkeninin mevcut değerini ekler. Eklemenin sonucu yine akıştır; ardından başka << gelebilir. Noktalı virgül tüm deyimi bitirir. Boşlukları, birimleri ve yeni satırları bilinçli verin; akış ekleme bunları sizin yerinize seçmez."),
    why: bi("Labels help a reader interpret a bare number. They also separate the source expression from the computed output: cout << 2 + 3 displays 5, while cout << \"2 + 3\" displays those five characters. Quoting a variable's name prints its spelling instead of looking up its value.", "Etiketler okuyucunun çıplak sayıyı yorumlamasına yardım eder. Kaynak ifadeyi hesaplanan çıktıdan da ayırır: cout << 2 + 3, 5 gösterir; cout << \"2 + 3\" ise o beş karakteri gösterir. Değişken adını tırnaklamak değeri aramak yerine adın yazımını yazdırır."),
    how: bi("Follow the inserted pieces from left to right. In the receipt, quantity and price are variables; multiplication computes a total before insertion. The displayed text does not change the stored variables. Keep formatting separate from calculations when expressions become hard to read.", "Eklenen parçaları soldan sağa izleyin. Fişte quantity ve price değişkendir; çarpma, eklemeden önce toplamı hesaplar. Gösterilen metin saklanan değişkenleri değiştirmez. İfadeler zor okununca biçimlendirmeyi hesaplamadan ayırın."),
    syntax: 'cout << "Count: " << count << "\\n";', keywords: ["cout", "output stream", "insertion", "print variable", "çıktı akışı", "değişken yazdırma"],
    commonMistakes: [bi("Use << with cout. >> is extraction, the opposite direction used with input streams.", "cout ile << kullanın. >>, girdi akışlarıyla kullanılan ters yöndeki çıkarma işlecidir.")],
    examples: [s(bi("A labelled value", "Etiketli değer"), bi("The spaces belong to the string literals; count supplies a formatted integer.", "Boşluklar metin sabitlerine aittir; count biçimlendirilmiş tamsayı sağlar."), p('int count{4};\ncout << "Count: " << count << " items\\n";'), "Count: 4 items\n"), s(bi("A receipt total", "Fiş toplamı"), bi("The arithmetic expression is evaluated, so the result 18 is displayed rather than the formula.", "Aritmetik ifade değerlendirilir; formül yerine 18 sonucu gösterilir."), p('int quantity{3};\nint price{6};\ncout << quantity << " x " << price << " = " << quantity * price;'), "3 x 6 = 18")],
    practice: practice(bi("With apples equal to 5, display exactly Apples: 5.", "apples değeri 5 iken tam olarak Apples: 5 yazdırın."), bi("Insert the label and then the variable, without quoting the variable name.", "Önce etiketi, sonra adını tırnaklamadan değişkeni ekleyin."), p('int apples{5};\ncout << "apples";'), p('int apples{5};\ncout << "Apples: " << apples;'), "Apples: 5"),
  },
  {
    "category": "io",
    "slug": "cin-numbers",
    "difficulty": "beginner",
    "requires": [
      "cout-values"
    ],
    "title": {
      "en": "Read numbers with cin",
      "tr": "cin ile sayı okuyun"
    },
    "summary": {
  "en": "Supply standard input or use the live terminal, and extract typed values with cin.",
  "tr": "Standart girdi verin veya canlı terminali kullanın ve cin ile türü belli değerleri okuyun."
},
    "what": {
  "en": "cin is the standard input stream. >> extracts a value from it into an existing variable. int amount{}; cin >> amount; declares a zero-initialized integer and then attempts to read an integer. Numeric extraction skips leading whitespace such as spaces and newlines.\n\nBy default, Standard input (stdin) prepares input before Run (and preloads sample input), which works in every browser. On JSPI-compatible browsers, switching Input mode to Interactive pauses each read and lets you type lines live into Output. Empty lines are valid; EOF explicitly ends input. Check solution also uses bounded deterministic stdin cases internally.",
  "tr": "cin standart girdi akışıdır. >> buradan mevcut değişkene değer çıkarır. int amount{}; cin >> amount; sıfırla başlatılmış tamsayı bildirir ve ardından tamsayı okumayı dener. Sayısal okuma, boşluk ve yeni satır gibi baştaki ayırıcıları atlar.\n\nVarsayılan olarak Standart girdi (stdin) çalıştırmadan önce verilir (ve örnek girdiyi yükler); bu mod tüm tarayıcılarda çalışır. JSPI uyumlu tarayıcılarda Girdi modu Etkileşimli seçildiğinde program her okumada duraklar ve Çıktı alanından satır kabul eder. Boş satır geçerlidir; EOF girdiyi açıkça bitirir. Çözümü kontrol et de dahili olarak sınırlı ve deterministik stdin testleri kullanır."
},
    "why": {
      "en": "Input lets one program process different data without editing its source. The variable's type controls parsing: an int expects integer syntax, a double accepts a fractional numeric form. These examples provide valid input; a later lesson handles failed extraction explicitly.",
      "tr": "Girdi, kaynağı değiştirmeden aynı programın farklı verileri işlemesini sağlar. Değişkenin türü ayrıştırmayı belirler: int tamsayı sözdizimi, double kesirli sayı biçimi kabul eder. Bu örnekler geçerli girdi sağlar; sonraki bir ders başarısız okumayı açıkça ele alır."
    },
    "how": {
  "en": "Run the integer example with 8 in stdin (or edit stdin to 5 to obtain 10), or switch Input mode to Interactive to enter lines when it waits. The pair example consumes an int and a double separated by whitespace. A prompt is ordinary output; flush displays it immediately without a newline.",
  "tr": "Tamsayı örneğini stdin’deki 8 ile çalıştırın (10 için stdin’i 5 yapın) ya da Girdi modunu Etkileşimli seçip program beklediğinde satırları canlı yazın. Çift örneği boşlukla ayrılmış int ve double okur. İstem normal çıktıdır; flush yeni satır olmadan hemen gösterir."
},
    "syntax": "cin >> amount;",
    "keywords": [
      "cin",
      "stdin",
      "input",
      "extraction",
      "girdi",
      "sayı okuma"
    ],
    "commonMistakes": [
  {
    "en": "Illustrative input is not automatic input. Run waits for your line; Check solution uses its own internal fixtures. A blank line is not EOF.",
    "tr": "Örnek girdi otomatik girdi değildir. Çalıştır sizin satırınızı bekler; Çözümü kontrol et kendi dahili test verilerini kullanır. Boş satır EOF değildir."
  }
],
    "examples": [
  {
    "id": "example-0",
    "title": {
      "en": "Read one integer",
      "tr": "Bir tamsayı okuyun"
    },
    "explanation": {
      "en": "With 8 in stdin, running sets amount to 8 and prints 16; changing stdin to 5 gives 10. You can also switch Input mode to Interactive to type lines live.",
      "tr": "stdin içinde 8 varken çalıştırmak amount değerini 8 yapıp 16 yazdırır; stdin’i 5 yaparsanız 10 alırsınız. Girdi modunu Etkileşimli seçerek satırları canlı da yazabilirsiniz."
    },
    "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int amount{};\n    cin >> amount;\n    cout << amount * 2;\n    return 0;\n}",
    "runtime": "clang-wasi",
    "executable": true,
    "expectedOutput": {
      "kind": "stdout",
      "value": "16"
    },
    "stdin": "8\n",
    "executionScope": "browser"
  },
  {
    "id": "example-1",
    "title": {
      "en": "Read mixed numbers",
      "tr": "Farklı sayılar okuyun"
    },
    "explanation": {
      "en": "Extraction uses the variable types to read an int followed by a double.",
      "tr": "Okuma, değişken türlerine göre önce int, sonra double okur."
    },
    "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int boxes{};\n    double weight{};\n    cin >> boxes >> weight;\n    cout << boxes << \" boxes, \" << weight << \" kg\";\n    return 0;\n}",
    "runtime": "clang-wasi",
    "executable": true,
    "expectedOutput": {
      "kind": "stdout",
      "value": "3 boxes, 2.5 kg"
    },
    "stdin": "3 2.5\n",
    "executionScope": "browser"
  },
  {
    "id": "example-2",
    "title": {
      "en": "Choose a number after Run",
      "tr": "Çalıştırdıktan sonra sayı seçin"
    },
    "explanation": {
      "en": "Run first. The program prints Number: and pauses; enter your own integer and the same execution doubles it. Sample input 8 illustrates Number: 16 and is not injected. Internal deterministic tests retain that sample.",
      "tr": "Önce çalıştırın. Program Number: yazıp duraklar; kendi tamsayınızı gönderin, aynı çalışma onu ikiyle çarpar. Örnek 8 girdisi Number: 16 sonucunu açıklar, otomatik gönderilmez. Dahili deterministik testler bu örneği korur."
    },
    "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int amount{};\n    cout << \"Number: \" << flush;\n    if (cin >> amount) cout << amount * 2;\n}\n",
    "runtime": "clang-wasi",
    "executable": true,
    "stdin": "8\n",
    "expectedOutput": {
      "kind": "stdout",
      "value": "Number: 16"
    },
    "executionScope": "browser"
  }
],
    "practice": {
      "prompt": {
        "en": "Read two integers from the supplied stdin and print their sum.",
        "tr": "Verilen stdin içinden iki tamsayı okuyup toplamını yazdırın."
      },
      "hint": {
        "en": "Extract into a and b with cin >> a >> b;.",
        "tr": "cin >> a >> b; ile a ve b değişkenlerine okuyun."
      },
      "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a{}, b{};\n    cout << a + b;\n    return 0;\n}",
      "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a{}, b{};\n    cin >> a >> b;\n    cout << a + b;\n    return 0;\n}",
      "expectedOutput": "21",
      "stdin": "9 12\n"
    }
  },
  {
    category: "io", slug: "words-and-lines", difficulty: "beginner", requires: ["cin-numbers"],
    title: bi("Read a word or a whole line", "Sözcük veya tam satır okuyun"),
    summary: bi("Introduce string and choose between token extraction and getline.", "string ile tanışıp parça okuma ve getline arasında seçim yapın."),
    what: bi("string is a standard-library type that owns a sequence of characters. Include <string>, then string name; creates an empty string. cin >> name skips leading whitespace and reads up to the next whitespace. It is useful for a single word.\n\ngetline(cin, name) reads an entire line into name, including internal spaces. It consumes the terminating newline without storing it in the string. A function call uses parentheses; commas separate the stream and destination arguments supplied to getline.", "string, karakter dizisine sahip olan standart kütüphane türüdür. <string> ekleyip string name; yazmak boş metin oluşturur. cin >> name baştaki boşlukları atlar ve sonraki boşluğa kadar okur. Tek sözcük için uygundur.\n\ngetline(cin, name), iç boşlukları da içeren tam satırı name içine okur. Bitiş yeni satırını tüketir fakat metne koymaz. Fonksiyon çağrısında parantezler kullanılır; virgüller getline’a verilen akış ve hedef argümanlarını ayırır."),
    why: bi("A person's full name or an address may contain spaces. Reading it as one word loses the remaining words from that extraction; they stay in the stream for later reads. getline preserves those spaces. An empty line is meaningful and can produce an empty string.", "Tam ad veya adres boşluk içerebilir. Tek sözcük olarak okumak kalan sözcükleri o okumaya katmaz; bunlar sonraki okumalar için akışta kalır. getline boşlukları korur. Boş satır anlamlıdır ve boş string üretebilir."),
    how: bi("Run both examples with the same sample input. Word extraction displays Ada; getline displays Ada Lovelace. This is token parsing versus line parsing, not a failure to wait for keyboard input. String indexing and other operations come after loops.", "İki örneği aynı örnek girdiyle çalıştırın. Sözcük okuma Ada, getline Ada Lovelace gösterir. Fark, klavyeyi bekleme hatası değil parça ve satır ayrıştırmasıdır. String indeksleme ve diğer işlemler döngülerden sonra gelecek."),
    syntax: "string name;\ngetline(cin, name);", keywords: ["getline", "string", "whitespace", "word", "line", "satır", "boşluk", "metin"],
    commonMistakes: [bi("A second >> reads the remaining word; it does not automatically discard the rest of the previous line.", "İkinci >> kalan sözcüğü okur; önceki satırın kalanını kendiliğinden atmaz.")],
    examples: [s(bi("One token", "Tek parça"), bi("Extraction stops before the space, leaving Lovelace for a later read.", "Okuma boşluktan önce durur; Lovelace sonraki okumaya kalır."), p("string name;\ncin >> name;\ncout << name;", ["string"]), "Ada", { stdin: "Ada Lovelace\n" }), s(bi("A full line", "Tam satır"), bi("getline stores both words and the internal space, without the final newline.", "getline son yeni satır olmadan iki sözcüğü ve iç boşluğu saklar."), readLine, "Hello, Ada Lovelace", { stdin: "Ada Lovelace\n" })],
    practice: practice(bi("Read the whole supplied city name and print it unchanged.", "Verilen şehir adının tamamını okuyup değiştirmeden yazdırın."), bi("Use getline instead of >> for text containing spaces.", "Boşluklu metin için >> yerine getline kullanın."), p("string city;\ncin >> city;\ncout << city;", ["string"]), p("string city;\ngetline(cin, city);\ncout << city;", ["string"]), "New York", "New York\n"),
  },
  {
    category: "io", slug: "mixed-input", difficulty: "beginner", requires: ["words-and-lines"],
    title: bi("Mix extraction and getline", "Parça okuma ile getline’ı birleştirin"),
    summary: bi("Account for the newline left by numeric extraction before reading text.", "Metin okumadan önce sayısal okumanın bıraktığı yeni satırı hesaba katın."),
    what: bi("Formatted extraction stops when the next character no longer belongs to its value. Reading 7 with >> leaves the following newline in the input stream. A directly following getline consumes that newline and returns an empty line. No input was mysteriously skipped.\n\nws is an input manipulator that consumes all leading whitespace. getline(cin >> ws, text) is convenient when leading spaces and empty lines are unimportant. If they matter, use cin.ignore(numeric_limits<streamsize>::max(), '\\n') after the numeric read to discard exactly the rest of that line before getline.", "Biçimli okuma, sonraki karakter artık değere ait olmadığında durur. >> ile 7 okumak sonraki yeni satırı girdi akışında bırakır. Hemen ardından getline bu yeni satırı tüketip boş satır verir. Girdi gizemli biçimde atlanmış değildir.\n\nws baştaki tüm boşluk karakterlerini tüketen girdi manipülatörüdür. Baş boşluklar ve boş satırlar önemli değilse getline(cin >> ws, text) kullanışlıdır. Önemliyse sayısal okumadan sonra cin.ignore(numeric_limits<streamsize>::max(), '\\n') ile tam olarak o satırın kalanını atıp ardından getline kullanın."),
    why: bi("Choosing a token grammar or a line grammar is part of program design. ws also discards leading spaces from the next nonempty line, so it is unsuitable when indentation is data. ignore with a newline delimiter preserves the next line's leading spaces.", "Parça veya satır düzenini seçmek program tasarımının parçasıdır. ws sonraki boş olmayan satırın baş boşluklarını da atar; girintinin veri olduğu durumlara uygun değildir. Yeni satır ayırıcılı ignore, sonraki satırın baş boşluklarını korur."),
    how: bi("Both examples read an ID and then a description. The first intentionally skips whitespace; the second consumes the previous line's remainder and preserves two leading spaces. The large ignore limit is a library expression meaning consume up to the delimiter without an arbitrary small cap.", "İki örnek de önce kimlik, sonra açıklama okur. İlki boşlukları bilerek atlar; ikincisi önceki satırın kalanını tüketip iki baş boşluğu korur. Büyük ignore sınırı, rastgele küçük üst sınır yerine ayırıcıya kadar tüketmeyi ifade eden kütüphane ifadesidir."),
    syntax: "getline(cin >> ws, text);", keywords: ["getline", "ws", "ignore", "newline", "cin getline", "yeni satır", "karışık girdi"],
    commonMistakes: [bi("Do not add an unconditional second getline just to make the first one appear to work; define what input should be consumed.", "İlk okuma çalışıyor görünsün diye koşulsuz ikinci getline eklemeyin; hangi girdinin tüketileceğini belirleyin.")],
    examples: [s(bi("Skip leading whitespace", "Baş boşlukları atlayın"), bi("ws consumes the leftover newline before the full name is read.", "ws, tam ad okunmadan önce kalan yeni satırı tüketir."), p('int id{};\nstring name;\ncin >> id;\ngetline(cin >> ws, name);\ncout << id << ": " << name;', ["string"]), "7: Ada Lovelace", { stdin: "7\nAda Lovelace\n" }), s(bi("Preserve indentation", "Girintiyi koruyun"), bi("ignore removes the first line's remainder. getline retains the two spaces in the next line.", "ignore ilk satırın kalanını kaldırır. getline sonraki satırdaki iki boşluğu korur."), p('int id{};\nstring text;\ncin >> id;\ncin.ignore(numeric_limits<streamsize>::max(), \'\\n\');\ngetline(cin, text);\ncout << "[" << text << "]";', ["string", "limits"]), "[  note]", { stdin: "7\n  note\n" })],
    practice: practice(bi("Read the supplied count and full item name, then display 2: green tea.", "Verilen adedi ve tam ürün adını okuyup 2: green tea yazdırın."), bi("Extract count, then use getline with ws for the name.", "count değerini okuyup ad için ws ile getline kullanın."), p('int count{};\nstring name;\ncin >> count;\ngetline(cin, name);\ncout << count << ": " << name;', ["string"]), p('int count{};\nstring name;\ncin >> count;\ngetline(cin >> ws, name);\ncout << count << ": " << name;', ["string"]), "2: green tea", "2\ngreen tea\n"),
  },
  {
    category: "io", slug: "stream-formatting", difficulty: "beginner", requires: ["mixed-input"],
    title: bi("Format streams with manipulators", "Manipülatörlerle akış biçimlendirin"),
    summary: bi("Use fixed, precision, width, alignment and number bases intentionally.", "fixed, hassasiyet, genişlik, hizalama ve sayı tabanlarını bilinçli kullanın."),
    what: bi("A manipulator changes stream formatting. fixed with setprecision(2) prints two fractional digits; without fixed, precision normally controls significant digits. Include <iomanip> for setprecision and setw. Formatting affects text, not the stored floating-point value.\n\nsetw(n) gives a minimum width to the next formatted field only. left and right choose padding alignment. setfill changes the padding character. hex, oct and dec select integer output bases; boolalpha selects boolean words. Many settings persist until changed, unlike setw.", "Manipülatör akış biçimini değiştirir. fixed ile setprecision(2) iki kesir basamağı yazar; fixed olmadan hassasiyet normalde anlamlı basamakları belirler. setprecision ve setw için <iomanip> ekleyin. Biçimlendirme saklanan kayan nokta değerini değil metni etkiler.\n\nsetw(n) yalnızca sonraki biçimli alan için en az genişlik verir. left ve right dolgu hizasını seçer. setfill dolgu karakterini değiştirir. hex, oct ve dec tamsayı çıktı tabanını; boolalpha boolean sözcüklerini seçer. Birçok ayar değiştirilene kadar kalır; setw böyle değildir."),
    why: bi("Tables need consistent columns, while measurements need a justified precision. The default precision is a stream setting, not a property determined by whether the operating system is 32 or 64 bit. Never use displayed rounding as a substitute for numeric validation.", "Tablolar tutarlı sütun, ölçümler gerekçeli hassasiyet ister. Varsayılan hassasiyet akış ayarıdır; işletim sisteminin 32 veya 64 bit olmasıyla belirlenen bir özellik değildir. Görüntüdeki yuvarlamayı sayısal doğrulama yerine kullanmayın."),
    how: bi("The price displays 2.50 because fixed requests decimal places. The table pads 7 to three columns but leaves the following 8 unpadded. Restore dec after hexadecimal output if later numbers should be decimal; restore other persistent flags when sharing a stream.", "Fiyat, fixed ondalık basamak istediği için 2.50 görünür. Tablo 7’yi üç sütuna doldurur, sonraki 8’i doldurmaz. Sonraki sayılar ondalık olmalıysa onaltılı çıktıdan sonra dec kullanın; paylaşılan akışta diğer kalıcı ayarları da geri alın."),
    syntax: "cout << fixed << setprecision(2) << value;", keywords: ["iomanip", "setprecision", "setw", "fixed", "scientific", "hex", "biçimlendirme", "hizalama"],
    commonMistakes: [bi("setw is a minimum width, not truncation, and normally applies only to the next field.", "setw kesme değil en az genişliktir ve normalde yalnızca sonraki alanı etkiler.")],
    examples: [s(bi("Two fractional digits", "İki kesir basamağı"), bi("fixed changes precision into a count of digits after the decimal point.", "fixed, hassasiyeti ondalık noktadan sonraki basamak sayısı yapar."), p("double price{2.5};\ncout << fixed << setprecision(2) << price;", ["iomanip"]), "2.50"), s(bi("Width and bases", "Genişlik ve tabanlar"), bi("Only 7 receives width 3. The base changes for 26, then returns to decimal.", "Yalnızca 7 için genişlik 3 olur. 26 için taban değişip yeniden ondalığa döner."), p('cout << "[" << setw(3) << 7 << 8 << "] "\n     << hex << 26 << " " << dec << 26;', ["iomanip"]), "[  78] 1a 26")],
    practice: practice(bi("Display 3.5 with exactly three fractional digits.", "3.5 değerini tam üç kesir basamağıyla gösterin."), bi("Use fixed and setprecision(3) from <iomanip>.", "<iomanip> içinden fixed ve setprecision(3) kullanın."), p("cout << 3.5;", ["iomanip"]), p("cout << fixed << setprecision(3) << 3.5;", ["iomanip"]), "3.500"),
  },
  {
    "category": "io",
    "slug": "input-recovery",
    "difficulty": "intermediate",
    "requires": [
      "while-loops",
      "mixed-input"
    ],
    "title": {
      "en": "Input failure and stream recovery",
      "tr": "Girdi hatası ve akışı toparlama"
    },
    "summary": {
      "en": "Check extraction, distinguish EOF and clear invalid input before retrying.",
      "tr": "Okumayı kontrol edin, EOF durumunu ayırın ve yeniden denemeden geçersiz girdiyi temizleyin."
    },
    "what": {
      "en": "Extraction can fail because the next text does not match the destination type, the value is out of range or input has ended. A stream converts to a boolean indicating whether operations can continue. if (cin >> value) uses the value only after a successful extraction. fail() reports a failure state; eof() reports reaching end-of-file.\n\nAfter a format failure, later reads stay failed until clear() resets the flags. clear does not remove offending characters. ignore with a newline delimiter discards a bad line. At EOF there is no more buffered browser input to request; stop instead of retrying forever.",
      "tr": "Sonraki metin hedef türe uymadığı, değer aralık dışında olduğu veya girdi bittiği için okuma başarısız olabilir. Akış, işlemlerin sürüp süremeyeceğini belirten boolean değere dönüşür. if (cin >> value) değeri ancak başarılı okumadan sonra kullanır. fail() hata durumunu; eof() dosya sonuna ulaşılmasını bildirir.\n\nBiçim hatasından sonra clear() bayrakları sıfırlayana kadar sonraki okumalar da başarısız kalır. clear sorunlu karakterleri kaldırmaz. Yeni satır ayırıcılı ignore kötü satırı atar. EOF durumunda istenecek başka tamponlanmış tarayıcı girdisi yoktur; sonsuza kadar denemek yerine durun."
    },
    "why": {
      "en": "Initializing a variable prevents an uninitialized read, but does not make invalid input semantically valid. Branch on success and handle failure explicitly. Reading with while (!eof()) tests too early; test the actual read operation instead.",
      "tr": "Değişkeni başlatmak başlatılmamış okumayı önler fakat geçersiz girdiyi anlam bakımından geçerli yapmaz. Başarı durumuna göre dallanın, hatayı açıkça ele alın. while (!eof()) çok erken sınar; asıl okuma işlemini sınayın."
    },
    "how": {
  "en": "The first program rejects a non-number. The second clears the format error, discards that line and reads 12 from the next using the supplied stdin (or live lines if you switch to Interactive mode). Retain a bounded retry limit and an explicit EOF exit path.\n\nThe repeated recovery example also rejects values outside 0–9. A failed extraction leaves its token unread; clear the flags and discard the entire bad line before retrying. Numeric range rejection consumes the number normally. An empty stream ends at EOF immediately; never retry EOF forever.",
  "tr": "İlk program sayı olmayanı reddeder. İkincisi biçim hatasını temizler, o satırı atar ve sonraki satırdan 12 değerini verilen stdin ile okur (Etkileşimli moda geçerseniz satırları canlı da yazabilirsiniz). Sınırlı yeniden deneme sınırı ve açık EOF çıkış yolu bırakın.\n\nTekrarlı toparlama örneği 0–9 dışındaki değerleri de reddeder. Başarısız okuma, sorunlu parçayı okunmamış bırakır; yeniden denemeden önce bayrakları temizleyip kötü satırın tamamını atın. Sayısal aralık reddinde sayı zaten normal okunmuştur. Boş akış hemen EOF ile biter; EOF durumunda sonsuza kadar tekrar denemeyin."
},
    "syntax": "if (cin >> value) { /* use value */ }",
    "keywords": [
      "cin fail",
      "clear",
      "ignore",
      "eof",
      "input validation",
      "girdi hatası",
      "toparlama"
    ],
    "commonMistakes": [
      {
        "en": "clear() alone leaves the bad token in place. Repeated extraction can fail on the same token indefinitely.",
        "tr": "Tek başına clear() kötü parçayı yerinde bırakır. Tekrarlı okuma aynı parçada sürekli başarısız olabilir."
      }
    ],
    "examples": [
      {
        "id": "example",
        "title": {
          "en": "Check extraction",
          "tr": "Okumayı kontrol edin"
        },
        "explanation": {
          "en": "The invalid token takes the failure branch; the program never treats it as a valid number.",
          "tr": "Geçersiz parça hata dalına gider; program onu geçerli sayı gibi kullanmaz."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n{};\n    if (cin >> n) {\n        cout << n * 2;\n    } else {\n        cout << \"Invalid number\";\n    }\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "Invalid number"
        },
        "stdin": "oops\n"
      },
      {
        "id": "example",
        "title": {
          "en": "Recover on the next line",
          "tr": "Sonraki satırda toparlayın"
        },
        "explanation": {
          "en": "Reset flags and remove the bad line before attempting a second extraction.",
          "tr": "İkinci okumadan önce bayrakları sıfırlayıp kötü satırı kaldırın."
        },
        "code": "#include <iostream>\n#include <limits>\nusing namespace std;\n\nint main() {\n    int n{};\n    if (!(cin >> n) && !cin.eof()) {\n        cin.clear();\n        cin.ignore(numeric_limits<streamsize>::max(), '\\n');\n    }\n    if (cin >> n) { cout << n; }\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "12"
        },
        "stdin": "oops\n12\n"
      },
      {
        "id": "retry-valid-number",
        "title": {
          "en": "Retry format and range failures",
          "tr": "Biçim ve aralık hatalarında yeniden deneyin"
        },
        "explanation": {
          "en": "oops fails extraction, -2 fails the domain rule, and 4 is accepted. EOF exits without using an unaccepted value.",
          "tr": "oops okumayı; -2 problem kuralını geçemez, 4 kabul edilir. EOF kabul edilmemiş değeri kullanmadan çıkar."
        },
        "code": "#include <iostream>\n#include <limits>\nusing namespace std;\n\nint main() {\n    int value{};\n    while (true) {\n        if (cin >> value) {\n            if (value >= 0 && value <= 9) { cout << value; break; }\n            cout << \"Range\\n\";\n        } else {\n            if (cin.eof()) { break; }\n            cin.clear();\n            cin.ignore(numeric_limits<streamsize>::max(), '\\n');\n            cout << \"Invalid\\n\";\n        }\n    }\n    return 0;\n}",
        "stdin": "oops\n-2\n4\n",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "Invalid\nRange\n4"
        }
      }
    ],
    "practice": {
      "prompt": {
        "en": "Sum all valid integers until extraction reaches EOF. Input contains 2, 3 and 4.",
        "tr": "Okuma EOF durumuna ulaşana kadar geçerli tamsayıları toplayın. Girdi 2, 3 ve 4 içeriyor."
      },
      "hint": {
        "en": "Use while (cin >> n), adding each successfully read n to total.",
        "tr": "while (cin >> n) kullanıp başarıyla okunan her n değerini total’a ekleyin."
      },
      "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n{}, total{};\n    cout << total;\n    return 0;\n}",
      "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n{}, total{};\n    while (cin >> n) { total += n; }\n    cout << total;\n    return 0;\n}",
      "expectedOutput": "9",
      "stdin": "2 3 4\n"
    }
  },
];
