import { bi } from "@/lib/reference";
import type { CurriculumExample, CurriculumLesson } from "../../types";

function runnable(
  id: string,
  titleEn: string,
  titleTr: string,
  explanationEn: string,
  explanationTr: string,
  code: string,
  output: string,
): CurriculumExample {
  return {
    id, title: bi(titleEn, titleTr), explanation: bi(explanationEn, explanationTr), code,
    runtime: "pyodide", executable: true, expectedOutput: { kind: "stdout", value: output },
  };
}

/** Authored concepts precede the preserved collection references in the canonical timeline. */
export const PYTHON_COLLECTION_INTERMEDIATE_LESSONS: CurriculumLesson[] = [
  {
    id: "python:str:string-basics", technology: "python", category: "str", slug: "strings",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("Strings, characters, and slices", "Metinler, karakterler ve dilimler"),
    summary: bi("Read positions and portions of text, combine strings, and understand why text does not change in place.", "Metindeki konumları ve bölümleri okuyun, metinleri birleştirin ve metnin neden yerinde değişmediğini anlayın."),
    what: bi(
      "A string is a sequence of characters: letters, digits, punctuation, or spaces. Quotes mark the start and end of the value in source code; they are not part of the stored text.\n\nEach character has a numbered position called an index. Python starts indexes at 0, so word[0] reads the first character. A negative index counts from the end: word[-1] reads the last character.",
      "Metin, harf, rakam, noktalama işareti veya boşluk gibi karakterlerden oluşan bir dizidir. Tırnaklar kaynak kodda değerin başlangıcını ve sonunu belirtir; saklanan metne dahil değildir.\n\nHer karakterin indeks denen numaralı bir konumu vardır. Python indeksleri 0’dan başlatır; word[0] ilk karakteri okur. Negatif indeks sondan sayar: word[-1] son karakteri okur.",
    ),
    why: bi(
      "Names, messages, and identifiers are text even when they contain digits. Indexing extracts one character; slicing extracts a portion without a loop.\n\nStrings are immutable: their existing characters cannot be replaced in place. To edit text, calculate a new string and assign that result. This makes the difference between changing a variable and changing an object visible.",
      "Adlar, mesajlar ve kimlikler rakam içerseler bile metindir. İndeksleme tek karakteri, dilimleme ise döngü yazmadan bir bölümü alır.\n\nMetinler değiştirilemez: mevcut karakterleri yerinde değiştiremezsiniz. Metni düzenlemek için yeni bir metin hesaplayıp sonucu atayın. Böylece bir değişkeni yeniden atamakla bir nesneyi değiştirmek arasındaki fark belirginleşir.",
    ),
    how: bi(
      "len(text) gives the number of characters. text[start:stop] includes start and excludes stop; omitting a boundary uses the beginning or end. text[::2] uses a step of 2, taking every second character. + joins strings and in checks whether a substring occurs.\n\nA method is a function accessed through a value using a dot. text.upper() returns new uppercase text; empty parentheses mean no extra arguments are needed. Later reference lessons explain individual methods.\n\nOrdinary indexing counts Unicode code points, which are not always complete visible symbols.\n\nPython str holds Unicode text, while bytes holds encoded integer units from 0 through 255. An encoding defines how text becomes those bytes: text.encode('utf-8') uses UTF-8, where some characters occupy several bytes.\n\nencoded.decode('utf-8') turns the bytes back into text using the same encoding. The length of encoded data can therefore differ from the string's length; bytes is not another spelling of str.",
      "len(text) karakter sayısını verir. text[start:stop], start konumunu içerir, stop konumunu içermez; bir sınırı boş bırakmak başlangıcı veya sonu kullanır. text[::2], 2 adımıyla her ikinci karakteri alır. + metinleri birleştirir; in bir alt metnin bulunup bulunmadığını sınar.\n\nMetot, bir değer üzerinden nokta ile erişilen fonksiyondur. text.upper() büyük harfli yeni metin döndürür; boş parantezler ek argüman gerekmediğini gösterir. Sonraki başvuru dersleri metotları tek tek açıklar.\n\nNormal indeksleme, her zaman bütün bir görünür simgeye karşılık gelmeyen Unicode kod noktalarını sayar.\n\nPython str Unicode metin tutar; bytes ise 0’dan 255’e kadar kodlanmış tamsayı birimleri tutar. Kodlama, metnin bu baytlara nasıl dönüşeceğini tanımlar: text.encode('utf-8'), bazı karakterlerin birden çok bayt kapladığı UTF-8 kullanır.\n\nencoded.decode('utf-8'), aynı kodlamayla baytları yeniden metne dönüştürür. Bu yüzden kodlanmış verinin uzunluğu metnin uzunluğundan farklı olabilir; bytes, str için başka yazım değildir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "positions", title: bi("Read character positions", "Karakter konumlarını okuyun"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "text-use", title: bi("Work with meaningful text", "Anlamlı metinle çalışın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "immutability", title: bi("Create new text when editing", "Düzenlerken yeni metin oluşturun"), source: { field: "why", paragraphs: [1] }, kind: "note" },
        { id: "slices", title: bi("Read and combine portions", "Bölümleri okuyun ve birleştirin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "methods", title: bi("Call a method through the value", "Değer üzerinden metot çağırın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "unicode", title: bi("Understand what an index counts", "İndeksin neyi saydığını anlayın"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
        { id: "encoding", title: bi("Convert between text and bytes", "Metin ve baytlar arasında dönüştürün"), source: { field: "how", paragraphs: [3, 4] }, kind: "explanation" },
      ],
    },
    syntax: "text[index]\ntext[start:stop:step]\nlen(text)\ntext.upper()",
    commonMistakes: [
      bi("The last valid nonnegative index is len(text) - 1. text[len(text)] is outside the string and raises IndexError.", "Geçerli son negatif olmayan indeks len(text) - 1’dir. text[len(text)] metnin dışındadır ve IndexError üretir."),
      bi("text[0] = 'A' cannot edit a string. Create a new value, such as 'A' + text[1:], then assign it to a name.", "text[0] = 'A' metni düzenleyemez. 'A' + text[1:] gibi yeni bir değer oluşturup bir ada atayın."),
      bi("upper() returns a result; calling it alone does not replace the original text. Save or print its returned value.", "upper() bir sonuç döndürür; tek başına çağrılması asıl metni değiştirmez. Dönen değeri saklayın veya yazdırın."),
    ],
    prerequisites: ["python:foundations:printing", "python:types:arithmetic"],
    related: ["str-split", "str-upper", "str-replace", "python:list:list-basics"],
    keywords: ["string", "text", "index", "slice", "immutable", "metin", "karakter", "indeks", "dilim"],
    examples: [
      runnable("read-and-slice", "Read a word in parts", "Bir sözcüğü parçalar halinde okuyun",
        "Python has six characters, indexed 0 through 5. The slice [1:4] includes positions 1, 2, and 3, producing yth. The step slice [::2] reads positions 0, 2, and 4.",
        "Python altı karakterlidir; indeksleri 0’dan 5’e gider. [1:4] dilimi 1, 2 ve 3 konumlarını içerip yth üretir. [::2] adımlı dilimi 0, 2 ve 4 konumlarını okur.",
        "word = 'Python'\nprint(len(word))\nprint(word[0], word[-1])\nprint(word[1:4])\nprint(word[::2])", "6\nP n\nyth\nPto"),
      runnable("prepare-label", "Prepare a label without changing its source", "Kaynağı değiştirmeden etiket hazırlayın",
        "upper() creates uppercase text. Joining the prefix and that result creates label, while name still contains its original value. The final test asks whether the substring PY occurs in the label.",
        "upper() büyük harfli metin oluşturur. Önekle bu sonucu birleştirmek label değerini oluşturur; name ilk değerini korur. Son sınama, etikette PY alt metninin bulunup bulunmadığını sorar.",
        "name = 'Python'\nlabel = 'Course: ' + name.upper()\nprint(name)\nprint(label)\nprint('PY' in label)", "Python\nCourse: PYTHON\nTrue"),
      runnable("text-and-encoded-bytes", "Distinguish Unicode text from encoded bytes", "Unicode metni kodlanmış baytlardan ayırın",
        "Café contains four Unicode code points. UTF-8 uses two bytes for é, so the encoded sequence has five bytes. decode reads those bytes with the same encoding and restores the text; it does not change the source string.",
        "Café dört Unicode kod noktası içerir. UTF-8, é için iki bayt kullandığından kodlanmış dizi beş bayttır. decode aynı kodlamayla bu baytları okuyup metni geri oluşturur; kaynak metni değiştirmez.",
        "text = 'Café'\nencoded = text.encode('utf-8')\nprint(len(text))\nprint(len(encoded))\nprint(encoded.decode('utf-8'))", "4\n5\nCafé"),
    ],
    practice: {
      prompt: bi("The code prints the entire ticket code. Change it to print only the final three characters, then predict whether the original value changes.", "Kod bilet kodunun tamamını yazdırıyor. Yalnızca son üç karakteri yazdıracak şekilde değiştirin; ardından asıl değerin değişip değişmeyeceğini tahmin edin."),
      hint: bi("A negative slice boundary counts from the end. Leave the stop boundary empty.", "Negatif dilim sınırı sondan sayar. Bitiş sınırını boş bırakın."),
      code: "ticket = 'TR-482'\nprint(ticket)\nprint(ticket)",
      solution: "ticket = 'TR-482'\nprint(ticket[-3:])\nprint(ticket)", expectedOutput: "482\nTR-482",
    },
  },
  {
    id: "python:list:list-basics", technology: "python", category: "list", slug: "lists",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("Lists and changing a sequence", "Listeler ve bir diziyi değiştirmek"),
    summary: bi("Create an ordered collection, read and replace items, and loop over its values.", "Sıralı bir koleksiyon oluşturun, elemanları okuyup değiştirin ve değerler üzerinde döngü kurun."),
    what: bi(
      "A list stores several values in an order. Write square brackets around comma-separated items, such as ['tea', 'water']. Each item occupies an index starting at 0.\n\nUnlike a string, a list is mutable: its contents can change while the same list continues to exist. Lists can contain different kinds of values, but keeping a collection consistent often makes calculations easier.",
      "Liste, birden çok değeri belirli bir sırada saklar. ['tea', 'water'] örneğindeki gibi virgülle ayrılan elemanları köşeli paranteze alın. Her elemanın 0’dan başlayan bir indeksi vardır.\n\nMetnin aksine liste değiştirilebilir: aynı liste varlığını sürdürürken içeriği değişebilir. Listeler farklı türde değerler içerebilir; yine de bir koleksiyonun tutarlı olması hesaplamaları genellikle kolaylaştırır.",
    ),
    why: bi(
      "A shopping list, a series of scores, or the tasks for today belongs in one collection instead of many unrelated variables. The order lets you read the first or last item and process every item with for. Changing one indexed element replaces that element; it does not insert a new item or shift the others.",
      "Alışveriş listesi, puan dizisi veya bugünün işleri, birbirinden kopuk birçok değişken yerine tek koleksiyonda tutulabilir. Sıra sayesinde ilk veya son elemanı okuyabilir, for ile her elemanı işleyebilirsiniz. İndeksle bir elemanı değiştirmek o elemanı yenisiyle değiştirir; yeni eleman eklemez veya diğerlerini kaydırmaz.",
    ),
    how: bi(
      "Use items[0] to read, items[0] = value to replace, and len(items) for the item count. Slices follow the string rule: the end boundary is excluded and a slice makes a new list.\n\nitems.append(value) is a method call: the dot chooses a list operation, and the parentheses pass the new value. append adds one item at the end and returns None because its useful effect is changing the list.\n\nA for loop receives each value in order; no indexes are needed when you only want the values.",
      "Okumak için items[0], değiştirmek için items[0] = value, eleman sayısı için len(items) kullanın. Dilimler metindeki kurala uyar: bitiş sınırı dışarıda kalır ve dilim yeni liste oluşturur.\n\nitems.append(value) bir metot çağrısıdır: nokta liste işlemini seçer, parantezler yeni değeri iletir. append sona bir eleman ekler ve None döndürür; yararlı etkisi listeyi değiştirmektir.\n\nfor döngüsü sırayla her değeri alır; yalnızca değerler gerektiğinde indekslere ihtiyaç yoktur.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "mutable", title: bi("Change a list in place", "Listeyi yerinde değiştirin"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "ordered", title: bi("Keep related values in order", "İlişkili değerleri sırayla tutun"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "read-replace", title: bi("Read, replace and slice", "Okuyun, değiştirin ve dilimleyin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "append", title: bi("Add one value at the end", "Sona tek değer ekleyin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "traverse", title: bi("Visit the values directly", "Değerleri doğrudan gezin"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
      ],
    },
    syntax: "items = [first, second]\nitems[index] = new_value\nitems.append(value)\nfor item in items:\n    print(item)",
    commonMistakes: [
      bi("items = items.append(value) replaces the list variable with None. Call append on its own line, then read the list.", "items = items.append(value), liste değişkenini None ile değiştirir. append’i kendi satırında çağırıp ardından listeyi okuyun."),
      bi("Index 1 means the second item, not the first. An empty list has no first item.", "1 indeksi ilk değil ikinci elemanı belirtir. Boş listenin ilk elemanı yoktur."),
      bi("Adding or removing items while looping over the same list can skip items or repeat work. Build a separate result list when changing the collection's length.", "Üzerinde döngü kurduğunuz listeye eleman ekleyip çıkarmak elemanların atlanmasına veya işin tekrarlanmasına neden olabilir. Koleksiyonun uzunluğunu değiştirirken ayrı sonuç listesi oluşturun."),
    ],
    prerequisites: ["python:str:string-basics", "python:loops:for-range"],
    related: ["list-append", "list-extend", "list-pop", "python:list:references-copying"],
    keywords: ["list", "sequence", "index", "mutable", "collection", "liste", "eleman", "sıra", "değiştirilebilir"],
    examples: [
      runnable("replace-and-append", "Replace one item and add another", "Bir elemanı değiştirip yenisini ekleyin",
        "The list starts with two items. Index 0 changes tea to coffee. append then adds juice as a third item; printing the list shows its values in their current order.",
        "Liste iki elemanla başlar. 0 indeksi tea değerini coffee ile değiştirir. append ardından üçüncü eleman olarak juice ekler; listeyi yazdırmak değerlerin güncel sırasını gösterir.",
        "drinks = ['tea', 'water']\nprint(drinks[0])\ndrinks[0] = 'coffee'\ndrinks.append('juice')\nprint(drinks)\nprint(len(drinks))", "tea\n['coffee', 'water', 'juice']\n3"),
      runnable("sum-prices", "Total several prices", "Birden çok fiyatı toplayın",
        "for gives price the next number each time. total starts at zero and grows after every addition. The slice [:2] makes a separate list containing the first two prices.",
        "for, her turda sıradaki sayıyı price adına verir. total sıfırdan başlar ve her toplamada büyür. [:2] dilimi ilk iki fiyatı içeren ayrı bir liste oluşturur.",
        "prices = [12, 8, 5]\ntotal = 0\nfor price in prices:\n    total = total + price\nprint(total)\nprint(prices[:2])", "25\n[12, 8]"),
    ],
    practice: {
      prompt: bi("Print each doubled score on its own line without changing scores. Change the loop body rather than replacing the list values.", "scores listesini değiştirmeden her puanın iki katını ayrı satırda yazdırın. Liste değerlerini değiştirmek yerine döngü gövdesini düzenleyin."),
      hint: bi("The loop variable is the current value. Multiply it inside print(), then print the source list to check it is unchanged.", "Döngü değişkeni o anki değerdir. print() içinde çarpın; ardından kaynak listeyi yazdırıp değişmediğini kontrol edin."),
      code: "scores = [3, 5, 7]\nfor score in scores:\n    print(score)\nprint(scores)",
      solution: "scores = [3, 5, 7]\nfor score in scores:\n    print(score * 2)\nprint(scores)", expectedOutput: "6\n10\n14\n[3, 5, 7]",
    },
  },
  {
    id: "python:tuple:tuple-basics", technology: "python", category: "tuple", slug: "tuples",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("Tuples and fixed records", "Tuple ve sabit kayıtlar"),
    summary: bi("Group values whose positions have meaning and unpack them into useful names.", "Konumları anlam taşıyan değerleri gruplayın ve anlamlı adlara açın."),
    what: bi(
      "A tuple is an ordered sequence whose item slots cannot be changed after creation. Commas create it; parentheses usually make the grouping easier to read: ('Ankara', 6).\n\nA tuple can represent one record with a known shape, such as a city and its code. Indexing, negative indexes, slices, and len work as they do for lists.",
      "Tuple, oluşturulduktan sonra eleman konumları değiştirilemeyen sıralı bir dizidir. Onu virgüller oluşturur; parantezler genellikle grubu okumayı kolaylaştırır: ('Ankara', 6).\n\nTuple, şehir ve kodu gibi yapısı bilinen tek bir kaydı temsil edebilir. İndeksleme, negatif indeksler, dilimler ve len listelerde olduğu gibi çalışır.",
    ),
    why: bi(
      "A fixed record makes a promise about which value belongs in each position. Unpacking reads those positions into separate names in one assignment: city, code = record. A list is useful when the number or contents of items should change; a tuple is useful when the record's outer structure should stay fixed. Neither choice automatically validates the meaning of the data.",
      "Sabit kayıt, hangi değerin hangi konuma ait olduğu konusunda bir düzen sağlar. Açma işlemi, bu konumları tek atamayla ayrı adlara okur: city, code = record. Elemanların sayısı veya içeriği değişecekse liste; kaydın dış yapısı sabit kalacaksa tuple kullanışlıdır. İki seçim de verinin anlamını kendiliğinden doğrulamaz.",
    ),
    how: bi(
      "The left side of unpacking needs one name per value. Python assigns the first value to the first name and so on.\n\nA one-item tuple needs a comma: ('tea',); ('tea') is only a parenthesized string. An empty tuple is ().\n\nImmutability applies to the tuple's slots: if one slot contains a list, that inner list can still change. The next copying and nested-collection lessons examine this distinction.",
      "Açma işleminde atamanın solunda her değere karşılık bir ad gerekir. Python ilk değeri ilk ada atar ve böyle devam eder.\n\nTek elemanlı tuple virgül ister: ('tea',); ('tea') yalnızca paranteze alınmış metindir. Boş tuple () biçimindedir.\n\nDeğiştirilememe özelliği tuple’ın eleman konumlarına aittir: bir konumda liste varsa bu iç liste yine değişebilir. Sonraki kopyalama ve iç içe koleksiyon dersleri bu ayrımı inceler.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "record", title: bi("Read a fixed-shape record", "Sabit yapılı kaydı okuyun"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "choice", title: bi("Choose a tuple or a list", "Tuple veya liste seçin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "unpack", title: bi("Assign one name per value", "Her değere bir ad atayın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "literal", title: bi("Keep the comma in a one-item tuple", "Tek elemanlı tuple virgülünü koruyun"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "inner-state", title: bi("Distinguish slots from inner objects", "Konumları iç nesnelerden ayırın"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "record = (first, second)\nfirst_name, second_name = record\nsingle = (value,)",
    commonMistakes: [
      bi("record[0] = value cannot replace a tuple slot. Create a new tuple if a record needs a different value.", "record[0] = value, tuple konumunu değiştiremez. Kayıt farklı değer gerektiriyorsa yeni tuple oluşturun."),
      bi("Unpacking two values into three names fails. Check the shape of the record rather than silently discarding information.", "İki değeri üç ada açmak başarısız olur. Bilgiyi sessizce atmak yerine kaydın yapısını kontrol edin."),
      bi("Parentheses alone do not make a one-item tuple; the trailing comma is essential.", "Yalnızca parantez, tek elemanlı tuple oluşturmaz; sondaki virgül gereklidir."),
    ],
    prerequisites: ["python:list:list-basics"],
    related: ["tuple-count", "tuple-index", "python:tuple:nested-unpacking"],
    keywords: ["tuple", "record", "unpack", "immutable", "demet", "kayıt", "açma", "sabit dizi"],
    examples: [
      runnable("unpack-location", "Name the parts of a record", "Bir kaydın parçalarına ad verin",
        "city and code receive the tuple's first and second values. Reading location[-1] still retrieves its final item. No copy or modification of the record is needed to name its values.",
        "city ve code, tuple’ın ilk ve ikinci değerlerini alır. location[-1] kaydın son elemanını okumaya devam eder. Değerleri adlandırmak için kaydı kopyalamak veya değiştirmek gerekmez.",
        "location = ('Ankara', 6)\ncity, code = location\nprint(city)\nprint(code)\nprint(location[-1])", "Ankara\n6\n6"),
      runnable("fixed-dimensions", "Calculate from fixed dimensions", "Sabit ölçülerden hesaplayın",
        "The two-item tuple describes width and height. Unpacking gives the calculation readable names. The final two prints contrast a one-item tuple with an ordinary string.",
        "İki elemanlı tuple genişlik ve yüksekliği tanımlar. Açma işlemi hesaplamaya okunabilir adlar verir. Son iki print, tek elemanlı tuple ile normal metin arasındaki farkı gösterir.",
        "dimensions = (4, 3)\nwidth, height = dimensions\nprint(width * height)\nprint(('tea',))\nprint(('tea'))", "12\n('tea',)\ntea"),
    ],
  },
  {
    id: "python:dict:dictionary-basics", technology: "python", category: "dict", slug: "dictionaries",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("Dictionaries and named values", "Sözlükler ve anahtarlı değerler"),
    summary: bi("Connect keys to values, update a record, and safely read optional information.", "Anahtarları değerlere bağlayın, bir kaydı güncelleyin ve isteğe bağlı bilgiyi güvenle okuyun."),
    what: bi(
      "A dictionary stores key–value pairs. In {'name': 'Ada', 'age': 20}, 'name' and 'age' are keys, while 'Ada' and 20 are their values.\n\nA key identifies a value rather than a numbered position. Keys must be unique: assigning the same key again updates its value. A dictionary is mutable, so its pairs can be added, changed, or removed.",
      "Sözlük, anahtar–değer çiftlerini saklar. {'name': 'Ada', 'age': 20} içinde 'name' ve 'age' anahtar; 'Ada' ve 20 bunlara bağlı değerlerdir.\n\nAnahtar, numaralı konum yerine bir değeri tanımlar. Anahtarlar benzersiz olmalıdır: aynı anahtara yeniden atamak değerini günceller. Sözlük değiştirilebilir; çiftleri eklenebilir, değiştirilebilir veya silinebilir.",
    ),
    why: bi(
      "Named fields make records easier to understand than remembering that position 0 means name and position 1 means age. A dictionary can also count items or look up information by a code. Direct access is appropriate when a key must exist; an explicit fallback is appropriate when information is optional.",
      "Adlandırılmış alanlar, 0 konumunun ad, 1 konumunun yaş olduğunu hatırlamaktan daha anlaşılır kayıtlar oluşturur. Sözlük elemanları saymak veya bir kodla bilgi aramak için de kullanılabilir. Anahtarın mutlaka bulunması gerektiğinde doğrudan erişim; bilgi isteğe bağlı olduğunda açık bir varsayılan değer uygundur.",
    ),
    how: bi(
      "Write a colon between each key and value and commas between pairs. profile['name'] reads a value; profile['age'] = 21 changes or creates a pair.\n\nprofile.get('city', 'Unknown') is a method: it returns the stored city or the supplied fallback without adding a key.\n\nin checks keys, not values. for key in profile visits keys in insertion order; profile[key] then reads each corresponding value. Typical keys are strings or integers; a mutable list cannot be a key.",
      "Her anahtarla değer arasına iki nokta, çiftler arasına virgül yazın. profile['name'] bir değeri okur; profile['age'] = 21 bir çifti değiştirir veya oluşturur.\n\nprofile.get('city', 'Unknown') bir metottur: anahtar eklemeden kayıtlı şehri veya verilen varsayılanı döndürür.\n\nin değerleri değil anahtarları sınar. for key in profile, eklenme sırasıyla anahtarları gezer; profile[key] bunlara bağlı değerleri okur. Anahtarlar genellikle metin veya tamsayıdır; değiştirilebilir liste anahtar olamaz.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "keys", title: bi("Use names instead of positions", "Konum yerine ad kullanın"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "records", title: bi("Make the record meaningful", "Kaydı anlaşılır kılın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "pairs", title: bi("Write and update pairs", "Çiftleri yazın ve güncelleyin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "fallback", title: bi("Read an optional field", "İsteğe bağlı alanı okuyun"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "visit", title: bi("Check and visit keys", "Anahtarları sınayın ve gezin"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
      ],
    },
    syntax: "record = {'key': value}\nrecord['key'] = new_value\nrecord.get('optional_key', fallback)\n'key' in record",
    commonMistakes: [
      bi("record['missing'] raises KeyError. Use get with a meaningful fallback only when absence is expected.", "record['missing'] KeyError üretir. Yokluk bekleniyorsa get ile anlamlı bir varsayılan değer kullanın."),
      bi("Writing the same key twice does not store two entries. The later value replaces the earlier one.", "Aynı anahtarı iki kez yazmak iki kayıt saklamaz. Sonraki değer öncekini değiştirir."),
      bi("'Ada' in profile checks whether Ada is a key. To test a stored name, compare profile['name'] with 'Ada'.", "'Ada' in profile, Ada anahtarının bulunup bulunmadığını sınar. Kayıtlı adı sınamak için profile['name'] ile 'Ada' değerini karşılaştırın."),
    ],
    prerequisites: ["python:tuple:tuple-basics", "python:conditions:comparisons"],
    related: ["dict-get", "dict-items", "dict-update", "python:tuple:nested-unpacking"],
    keywords: ["dictionary", "dict", "key", "value", "mapping", "sözlük", "anahtar", "değer", "eşleme"],
    examples: [
      runnable("read-and-update-record", "Read and update a profile", "Profili okuyun ve güncelleyin",
        "The age assignment changes an existing pair. get returns Unknown for the absent city, and the final membership test proves that reading with a fallback did not insert city.",
        "Yaş ataması mevcut bir çifti değiştirir. get, bulunmayan şehir için Unknown döndürür; son üyelik sınaması, varsayılan değerle okumanın city anahtarı eklemediğini gösterir.",
        "profile = {'name': 'Ada', 'age': 20}\nprint(profile['name'])\nprofile['age'] = 21\nprint(profile['age'])\nprint(profile.get('city', 'Unknown'))\nprint('city' in profile)", "Ada\n21\nUnknown\nFalse"),
      runnable("count-orders", "Count orders by name", "Siparişleri ada göre sayın",
        "Each drink becomes a key. get(drink, 0) supplies zero for a first occurrence; adding one stores the updated count. The second loop prints keys in the order they first appeared.",
        "Her içecek bir anahtar olur. get(drink, 0), ilk karşılaşmada sıfır verir; bir eklemek güncel sayıyı saklar. İkinci döngü anahtarları ilk görüldükleri sırayla yazdırır.",
        "orders = ['tea', 'coffee', 'tea']\ncounts = {}\nfor drink in orders:\n    counts[drink] = counts.get(drink, 0) + 1\nfor drink in counts:\n    print(drink, counts[drink])", "tea 2\ncoffee 1"),
    ],
    practice: {
      prompt: bi("A profile has no nickname. Print Guest without adding a nickname key, then confirm that the key is still absent.", "Profilde nickname alanı yok. nickname anahtarı eklemeden Guest yazdırın ve anahtarın hâlâ bulunmadığını doğrulayın."),
      hint: bi("Choose a read operation that takes a fallback; membership checks whether a key exists.", "Varsayılan değer alan bir okuma işlemi seçin; üyelik sınaması anahtarın varlığını kontrol eder."),
      code: "profile = {'name': 'Ada'}\nprint(profile['name'])\nprint('nickname' in profile)",
      solution: "profile = {'name': 'Ada'}\nprint(profile.get('nickname', 'Guest'))\nprint('nickname' in profile)", expectedOutput: "Guest\nFalse",
    },
  },
  {
    id: "python:set:set-basics", technology: "python", category: "set", slug: "sets",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("Sets and unique values", "Kümeler ve benzersiz değerler"),
    summary: bi("Remove duplicates, test membership, and compare groups without relying on order.", "Tekrarları kaldırın, üyeliği sınayın ve sıraya güvenmeden grupları karşılaştırın."),
    what: bi(
      "A set is a collection of distinct values. Repeated values are stored once, and items do not have numbered positions.\n\nA set has no guaranteed iteration order; it is different from a list with duplicates removed but its order preserved.\n\nUse {'tea', 'coffee'} for a nonempty set and set() for an empty one. {} is an empty dictionary.",
      "Küme, birbirinden farklı değerlerin koleksiyonudur. Tekrarlanan değerler bir kez saklanır; elemanların numaralı konumları yoktur.\n\nKümenin garantili dolaşım sırası bulunmaz; tekrarları kaldırılırken sırası korunan bir listeden farklıdır.\n\nBoş olmayan küme için {'tea', 'coffee'}, boş küme için set() kullanın. {} boş sözlüktür.",
    ),
    why: bi(
      "Sets answer questions about membership and overlap: which students joined either club, both clubs, or only one club? They can also detect duplicate identifiers. Use a list when presentation order or repeated values matter.\n\nA set's elements must be hashable, meaning Python can use a stable identification value for lookup; ordinary strings and integers qualify, but mutable lists do not.",
      "Kümeler üyelik ve ortaklık sorularını yanıtlar: hangi öğrenciler kulüplerden en az birine, ikisine de veya yalnızca birine katılmıştır? Tekrarlanan kimlikleri bulmak için de kullanılabilirler. Sunum sırası veya tekrarlar önemliyse liste kullanın.\n\nKüme elemanları hashlenebilir olmalıdır; yani Python arama için sabit bir tanımlayıcı değeri kullanabilmelidir. Normal metin ve tamsayılar uygundur; değiştirilebilir listeler değildir.",
    ),
    how: bi("set(values) builds a set from values. item in group checks membership; group.add(item) adds one value without creating duplicates.\n\n| computes union, the values in either group; & computes intersection, the values in both; - computes difference, the values only in the left group. These operators make new sets.\n\nFor predictable display, sorted(group) makes a sorted list of comparable values rather than changing the set's order. frozenset creates an immutable, hashable set when its elements are hashable. It can be a dictionary key or a set member; it has no add/remove methods. Hashability requires stable equality/hash behavior, not a unique numerical identity.","set(values) değerlerden küme oluşturur. item in group üyeliği sınar; group.add(item) tekrar oluşturmadan tek değer ekler.\n\n| birleşimi, yani gruplardan en az birindeki değerleri; & kesişimi, yani ikisindeki değerleri; - farkı, yani yalnızca soldaki grupta bulunanları hesaplar. Bu işleçler yeni kümeler oluşturur.\n\nÖngörülebilir gösterim için sorted(group), kümenin sırasını değiştirmek yerine karşılaştırılabilir değerlerden sıralı liste oluşturur. frozenset öğeleri hashlenebilirse değişmez ve hashlenebilir küme oluşturur. Sözlük anahtarı veya küme öğesi olabilir; add/remove metodu yoktur. Hashlenebilirlik benzersiz sayısal kimlik değil kararlı eşitlik/hash davranışı ister."),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "order", title: bi("Separate uniqueness from order", "Benzersizliği sıradan ayırın"), source: { field: "what", paragraphs: [1] }, kind: "note" },
        { id: "literal", title: bi("Create an empty or nonempty set", "Boş veya dolu küme oluşturun"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "membership", title: bi("Ask about membership and overlap", "Üyelik ve ortaklığı sorgulayın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "hashable", title: bi("Choose values a set can store", "Kümenin saklayabileceği değerleri seçin"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "build", title: bi("Build and update membership", "Kümeyi oluşturun ve üyeliği güncelleyin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "operations", title: bi("Compare two groups", "İki grubu karşılaştırın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "display", title: bi("Sort when display order matters", "Gösterim sırası önemliyse sıralayın"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "unique = set(values)\nunique.add(value)\nvalue in unique\nleft | right\nleft & right\nleft - right",
    commonMistakes: [
      bi("A set cannot be read with group[0]; it has no index order. Loop over it or sort its values into a list when ordered display matters.", "Küme group[0] ile okunamaz; indeks sırası yoktur. Üzerinde döngü kurun veya sıralı gösterim gerektiğinde değerleri listeye sıralayın."),
      bi("{} creates a dict, so {}.add(value) is not a set operation. Start an empty set with set().", "{} bir dict oluşturur; bu yüzden {}.add(value) küme işlemi değildir. Boş kümeyi set() ile başlatın."),
      bi("Set display order may change across runs. Do not use raw set output as an ordered report or promise it matches the input order.", "Kümenin gösterim sırası çalıştırmalar arasında değişebilir. Ham küme çıktısını sıralı rapor olarak kullanmayın veya girdi sırasıyla aynı olacağını varsaymayın."),
    ],
    prerequisites: ["python:dict:dictionary-basics", "python:list:list-basics"],
    related: ["set-add", "set-union", "set-intersection", "set-difference"],
    keywords: ["set", "unique", "membership", "union", "intersection", "küme", "benzersiz", "üyelik", "birleşim", "kesişim"],
    examples: [
      runnable("unique-visitors", "Count unique visitors", "Benzersiz ziyaretçileri sayın",
        "set removes the repeated Ada. add('Ada') leaves the count unchanged, while adding Eren increases it. sorted provides a stable display without promising a set order.",
        "set tekrarlanan Ada değerini kaldırır. add('Ada') sayıyı değiştirmez; Eren eklemek artırır. sorted, küme sırası vaat etmeden sabit gösterim sağlar.",
        "visitors = set(['Ada', 'Can', 'Ada'])\nvisitors.add('Ada')\nvisitors.add('Eren')\nprint(len(visitors))\nprint('Can' in visitors)\nprint(sorted(visitors))", "3\nTrue\n['Ada', 'Can', 'Eren']"),
      runnable("club-membership", "Compare two clubs", "İki kulübü karşılaştırın",
        "The union contains everyone, the intersection contains only Ada, and the difference contains the coding members absent from music. sorted makes each output deterministic.",
        "Birleşim herkesi, kesişim yalnızca Ada’yı içerir; fark, müzikte olmayan kodlama üyelerini içerir. sorted her çıktıyı belirli sıraya getirir.",
        "coding = {'Ada', 'Can'}\nmusic = {'Ada', 'Deniz'}\nprint(sorted(coding | music))\nprint(sorted(coding & music))\nprint(sorted(coding - music))", "['Ada', 'Can', 'Deniz']\n['Ada']\n['Can']"),
    
{
  "id": "frozen-membership",
  "title": {
    "en": "An immutable membership key",
    "tr": "Değişmez üyelik anahtarı"
  },
  "explanation": {
    "en": "A frozenset is hashable; its iteration order still is not a display contract.",
    "tr": "frozenset hashlenebilir; gezinme sırası yine gösterim sözleşmesi değildir."
  },
  "code": "group = frozenset([\"tea\", \"coffee\"])\ncounts = {group: 2}\nprint(counts[frozenset([\"coffee\", \"tea\"])])\nprint(sorted(group))",
  "runtime": "pyodide",
  "executable": true,
  "executionScope": "browser",
  "expectedOutput": {
    "kind": "stdout",
    "value": "2\n['coffee', 'tea']"
  }
}
],
  },
  {
    id: "python:list:references-copying", technology: "python", category: "list", slug: "references-and-copying",
    type: "concept", difficulty: "beginner", order: 2,
    title: bi("References, identity, and copying", "Referanslar, kimlik ve kopyalama"),
    summary: bi("Distinguish two names for one list from separate copies, including the limits of a shallow copy.", "Bir listeye verilen iki adı ayrı kopyalardan ayırt edin; yüzeysel kopyanın sınırlarını öğrenin."),
    what: bi(
      "A variable name refers to an object, the stored value that Python operates on.\n\nalias = original binds another name to the same list; it does not copy the contents. Both names see changes made to that list.\n\nThe == operator compares values, while is asks whether two names refer to exactly the same object. Two separate lists can be equal without being identical.",
      "Değişken adı bir nesneye, yani Python’ın işlem yaptığı saklanan değere işaret eder.\n\nalias = original, aynı listeye başka bir ad bağlar; içeriği kopyalamaz. İki ad da bu listede yapılan değişiklikleri görür.\n\n== değerleri karşılaştırır; is iki adın tam olarak aynı nesneye işaret edip etmediğini sorar. İki ayrı liste eşit olabilir ama aynı nesne olmayabilir.",
    ),
    why: bi(
      "Sharing one list is useful when two parts of a program should work on the same collection. It is a bug when you intended an independent draft and editing the draft also edits the original. Understanding references explains this without inspecting memory addresses.\n\nReassigning alias to a different list changes that name's reference; it does not replace what original refers to.",
      "Programın iki bölümü aynı koleksiyon üzerinde çalışacaksa bir listeyi paylaşmak yararlıdır. Bağımsız taslak amaçlandığı halde taslağı düzenlemek aslı da değiştiriyorsa hata olur. Referansları anlamak, bellek adreslerine bakmadan bu davranışı açıklar.\n\nalias adını farklı listeye yeniden atamak o adın referansını değiştirir; original adının işaret ettiği değeri değiştirmez.",
    ),
    how: bi(
      "original.copy() is a list method that makes a new outer list containing references to the same items; original[:] does the same. This is a shallow copy. With integers or strings, replacing a copied slot leaves the original slot alone.\n\nA list can also contain another list. If an item is an inner list, a shallow copy shares that inner list, so copied[0][0] changes both views. Copying that inner list as well separates it.\n\nA general recursive deep copy is introduced through standard-library tools later; copying is a choice, not automatically the correct solution.",
      "original.copy(), aynı elemanlara referanslar içeren yeni dış liste oluşturan bir liste metodudur; original[:] de bunu yapar. Bu, yüzeysel kopyadır. Tamsayı veya metin elemanlarda kopyalanan konumu değiştirmek asıl konumu etkilemez.\n\nListe başka bir listeyi de içerebilir. Bir eleman iç listeyse yüzeysel kopya onu paylaşır; copied[0][0] iki görünümü de değiştirir. İç listeyi de kopyalamak onları ayırır.\n\nGenel özyinelemeli derin kopya daha sonra standart kütüphane araçlarıyla tanıtılır; kopyalama kendiliğinden doğru çözüm değil bir seçimdir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0, 1] },
      after: [
        { id: "identity", title: bi("Compare value and identity", "Değeri ve nesne kimliğini karşılaştırın"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "ownership", title: bi("Decide whether sharing is intended", "Paylaşımın amaçlanıp amaçlanmadığına karar verin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "rebind", title: bi("Reassigning changes the name", "Yeniden atamak adı değiştirir"), source: { field: "why", paragraphs: [1] }, kind: "note" },
        { id: "outer-copy", title: bi("Make an independent outer list", "Bağımsız dış liste oluşturun"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "inner-copy", title: bi("Follow the shared inner list", "Paylaşılan iç listeyi izleyin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "deep-copy", title: bi("Choose how far to copy", "Ne kadar kopyalayacağınıza karar verin"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "alias = original\ncopy = original.copy()\nalias is original\ncopy == original",
    commonMistakes: [
      bi("Assignment does not clone a mutable value. Create an explicit copy when you need independent outer contents.", "Atama, değiştirilebilir değeri klonlamaz. Bağımsız dış içerik gerektiğinde açıkça kopya oluşturun."),
      bi("A shallow copy does not recursively copy inner collections. Check which level your later mutation reaches.", "Yüzeysel kopya iç koleksiyonları özyinelemeli olarak kopyalamaz. Sonraki değişikliğin hangi seviyeye ulaştığını kontrol edin."),
      bi("Use == to compare ordinary values. is is an identity test and is not a substitute for numerical or text equality.", "Normal değerleri karşılaştırmak için == kullanın. is kimlik sınamasıdır; sayısal veya metinsel eşitliğin yerine geçmez."),
    ],
    prerequisites: ["python:set:set-basics", "python:list:list-basics", "python:conditions:comparisons"],
    related: ["list-copy", "dict-copy", "python:tuple:nested-unpacking"],
    keywords: ["reference", "alias", "copy", "shallow", "identity", "memory", "referans", "kopyalama", "yüzeysel kopya", "kimlik", "bellek"],
    examples: [
      runnable("alias-and-copy", "Compare an alias with a copy", "İkinci ad ile kopyayı karşılaştırın",
        "alias and original refer to one list, so the replacement appears through both names. copied is a separate outer list created before the change, so it still stores [1, 2]. The final tests compare object identity.",
        "alias ve original tek listeye işaret eder; değiştirme iki addan da görünür. copied, değişiklikten önce oluşturulan ayrı dış listedir ve [1, 2] saklamaya devam eder. Son sınamalar nesne kimliğini karşılaştırır.",
        "original = [1, 2]\nalias = original\ncopied = original.copy()\nalias[0] = 9\nprint(original)\nprint(copied)\nprint(alias is original)\nprint(copied is original)", "[9, 2]\n[1, 2]\nTrue\nFalse"),
      runnable("nested-copy-boundary", "See where a shallow copy stops", "Yüzeysel kopyanın sınırını görün",
        "outer_copy contains the same two inner lists as rows, so changing its first inner item also changes rows. separate explicitly copies both inner lists; its later change no longer reaches rows.",
        "outer_copy, rows ile aynı iki iç listeyi içerir; ilk iç elemanını değiştirmek rows değerini de değiştirir. separate iki iç listeyi de açıkça kopyalar; sonraki değişikliği artık rows değerine ulaşmaz.",
        "rows = [[1, 2], [3, 4]]\nouter_copy = rows.copy()\nouter_copy[0][0] = 9\nprint(rows)\nseparate = [rows[0].copy(), rows[1].copy()]\nseparate[0][0] = 7\nprint(rows)\nprint(separate)", "[[9, 2], [3, 4]]\n[[9, 2], [3, 4]]\n[[7, 2], [3, 4]]"),
    ],
    practice: {
      prompt: bi("The draft should change without changing the saved scores. Replace one assignment so the final two lists differ.", "Taslak, kayıtlı puanları değiştirmeden değişmeli. Son iki listenin farklı olması için tek atamayı değiştirin."),
      hint: bi("Give draft a new outer list rather than another reference to saved.", "draft adına saved için ikinci referans yerine yeni dış liste verin."),
      code: "saved = [10, 20]\ndraft = saved\ndraft[0] = 99\nprint(saved)\nprint(draft)",
      solution: "saved = [10, 20]\ndraft = saved.copy()\ndraft[0] = 99\nprint(saved)\nprint(draft)", expectedOutput: "[10, 20]\n[99, 20]",
    },
  },
  {
    id: "python:tuple:nested-unpacking", technology: "python", category: "tuple", slug: "nested-collections-and-unpacking",
    type: "concept", difficulty: "beginner", order: 2,
    title: bi("Nested collections and unpacking", "İç içe koleksiyonlar ve açma"),
    summary: bi("Represent rows and records, follow each nesting level, and give record values readable names.", "Satırları ve kayıtları temsil edin, iç içe seviyeleri izleyin ve kayıt değerlerine okunabilir adlar verin."),
    what: bi(
      "A nested collection holds other collections as its items. A list of rows can hold one list per row; a list of records can hold tuples or dictionaries.\n\nAccess happens one level at a time: grid[1] reads a row and grid[1][0] reads the first item of that row. Unpacking assigns several values to several names, which can make fixed-shape records clearer than repeated indexes.",
      "İç içe koleksiyon, eleman olarak başka koleksiyonları tutar. Satır listesi her satır için bir liste; kayıt listesi tuple veya sözlükler tutabilir.\n\nErişim birer seviye ilerler: grid[1] bir satırı, grid[1][0] o satırın ilk elemanını okur. Açma işlemi birden çok değeri birden çok ada atar; böylece sabit yapılı kayıtlar tekrarlanan indekslerden daha anlaşılır olabilir.",
    ),
    why: bi(
      "Tables, coordinates, and orders rarely fit in a single flat sequence. Choose a structure that follows the meaning: rows for a table, named dictionary fields for flexible records, and tuples for a fixed pair. A loop can unpack each tuple directly into names. This separates the question of how data is stored from what each field means.",
      "Tablolar, koordinatlar ve siparişler çoğu zaman tek düz diziye sığmaz. Anlama uygun yapı seçin: tablo için satırlar, esnek kayıtlar için adlandırılmış sözlük alanları, sabit çift için tuple. Döngü her tuple’ı doğrudan adlara açabilir. Böylece verinin nasıl saklandığıyla her alanın ne anlama geldiği ayrılır.",
    ),
    how: bi(
      "for product, count in records unpacks two values on each turn.\n\nExactly one starred target can collect the remaining values: first, *middle, last = values stores the middle values in a list. This star is an assignment feature, not multiplication.\n\nConstruct independent inner lists when you will change them; [row] * 2 repeats references to the same row rather than copying it. Nested loops process one row at a time, and indentation shows which work belongs to each loop.",
      "for product, count in records, her turda iki değeri açar.\n\nYıldızlı tek hedef, kalan değerleri toplayabilir: first, *middle, last = values, ortadaki değerleri listeye koyar. Bu yıldız atama özelliğidir, çarpma değildir.\n\nİç listeleri değiştirecekseniz bağımsız oluşturun; [row] * 2 satırı kopyalamak yerine aynı satıra referansları tekrarlar. İç içe döngüler her defasında bir satır işler; girinti hangi işin hangi döngüye ait olduğunu gösterir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "levels", title: bi("Read one level at a time", "Her defasında tek seviye okuyun"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "shape", title: bi("Match the structure to the data", "Yapıyı veriye uydurun"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "pairs", title: bi("Unpack each record in a loop", "Döngüde her kaydı açın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "star", title: bi("Collect the remaining values", "Kalan değerleri toplayın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "rows", title: bi("Keep mutable rows independent", "Değiştirilebilir satırları bağımsız tutun"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "grid[row_index][column_index]\nfor first, second in records:\n    print(first, second)\nfirst, *middle, last = values",
    commonMistakes: [
      bi("grid[row][column] selects the row first. Reversing the two indexes reads a different cell or a nonexistent one.", "grid[row][column] önce satırı seçer. İki indeksi ters çevirmek farklı veya bulunmayan hücreyi okur."),
      bi("Unpacking assumes the expected number of fields. A starred target handles a deliberate variable-length portion, not every malformed record.", "Açma işlemi beklenen alan sayısını varsayar. Yıldızlı hedef bilinçli olarak değişken uzunluklu bir bölümü işler; her bozuk kaydı düzeltmez."),
      bi("Repeated inner references are not independent rows. Build separate lists before changing individual cells.", "Tekrarlanan iç referanslar bağımsız satırlar değildir. Tek hücreleri değiştirmeden önce ayrı listeler oluşturun."),
    ],
    prerequisites: ["python:list:references-copying", "python:tuple:tuple-basics", "python:dict:dictionary-basics", "python:loops:for-range"],
    related: ["tuple-index", "dict-items", "list-copy", "python:functions:arguments"],
    keywords: ["nested", "unpacking", "starred assignment", "rows", "iç içe", "açma", "satır", "yıldızlı atama"],
    examples: [
      runnable("read-table", "Read and total table rows", "Tablo satırlarını okuyun ve toplayın",
        "grid[1][0] first selects [3, 4], then 3. The outer loop selects each row. The inner loop adds each number of that row to a new row_total.",
        "grid[1][0] önce [3, 4], sonra 3 seçer. Dış döngü her satırı seçer. İç döngü, o satırın sayılarını yeni row_total değerine ekler.",
        "grid = [[1, 2], [3, 4]]\nprint(grid[1][0])\nfor row in grid:\n    row_total = 0\n    for value in row:\n        row_total = row_total + value\n    print(row_total)", "3\n3\n7"),
      runnable("unpack-orders", "Name fields and collect a middle portion", "Alanları adlandırın ve orta bölümü toplayın",
        "The loop turns each two-item tuple into product and count. In the last assignment, first and last receive the endpoints while the starred middle receives a new list with the remaining two values.",
        "Döngü her iki elemanlı tuple’ı product ve count adlarına açar. Son atamada first ve last uç değerleri; yıldızlı middle ise kalan iki değeri içeren yeni listeyi alır.",
        "orders = [('tea', 2), ('coffee', 1)]\nfor product, count in orders:\n    print(product, count)\nfirst, *middle, last = [10, 20, 30, 40]\nprint(first, middle, last)", "tea 2\ncoffee 1\n10 [20, 30] 40"),
    ],
  },
  {
    id: "python:modules:imports", technology: "python", category: "modules", slug: "modules-and-packages",
    type: "concept", difficulty: "intermediate", order: 1,
    title: bi("Modules, packages, and import", "Modüller, paketler ve import"),
    summary: bi("Reuse library code with explicit imports and distinguish bundled libraries from installable third-party packages.", "Açık import ifadeleriyle kütüphane kodunu kullanın; hazır kütüphaneleri kurulabilir üçüncü taraf paketlerden ayırın."),
    what: bi(
      "A module is a unit of Python code with its own names, commonly stored in a .py file. A package groups related modules. A library supplies reusable code, and Python's standard library ships with Python.\n\nimport math makes the math module available under the name math; math.sqrt(25) then calls its square-root function. Importing does not copy the function's source into your editor.",
      "Modül, genellikle .py dosyasında saklanan ve kendi adlarını taşıyan Python kodu birimidir. Paket, ilişkili modülleri gruplar. Kütüphane yeniden kullanılabilir kod sunar; Python’ın standart kütüphanesi Python ile gelir.\n\nimport math, math modülünü math adıyla kullanılabilir kılar; math.sqrt(25) ardından onun karekök fonksiyonunu çağırır. İçe aktarmak, fonksiyonun kaynak kodunu editörünüze kopyalamaz.",
    ),
    why: bi(
      "Libraries avoid reimplementing common calculations and data tools. Keeping a module prefix visible explains where a function came from and prevents unrelated names from colliding.\n\nYour own larger programs can split related functions into files, but this Playground edits a single source document; it is not a multi-file package installer or a host-computer terminal.",
      "Kütüphaneler yaygın hesaplama ve veri araçlarını tekrar yazma ihtiyacını azaltır. Modül önekini görünür tutmak, fonksiyonun nereden geldiğini açıklar ve ilgisiz adların çakışmasını önler.\n\nKendi büyük programlarınız ilişkili fonksiyonları dosyalara ayırabilir; fakat bu Playground tek kaynak belge düzenler. Çok dosyalı paket kurucusu veya bilgisayarınızın terminali değildir.",
    ),
    how: bi(
      "import module uses qualified access such as module.function(). from module import function binds one selected name directly. as gives an explicit local alias.\n\nImports execute a module's top-level code on its first import, then reuse the cached module within that interpreter. Avoid wildcard imports because they hide which names were introduced.\n\nThese examples use standard-library modules available in bundled Pyodide. Third-party libraries may need extra files, unsupported native binaries, or network delivery; arbitrary pip installation is not offered here. Never assume that a desktop-specific library works in a browser Worker.",
      "import module, module.function() gibi modül adıyla erişim kullanır. from module import function yalnızca seçilen adı doğrudan bağlar. as açık yerel takma ad verir.\n\nİçe aktarma, modülün üst düzey kodunu ilk kullanımda çalıştırır; aynı yorumlayıcıda sonraki kullanım önbellekteki modülü kullanır. Hangi adların eklendiğini gizlediği için yıldızlı içe aktarmadan kaçının.\n\nBu örnekler, hazır Pyodide içinde bulunan standart kütüphane modüllerini kullanır. Üçüncü taraf kütüphaneler ek dosyalar, desteklenmeyen yerel ikili dosyalar veya ağdan yükleme gerektirebilir; burada rastgele pip kurulumu sunulmaz. Masaüstüne özgü kütüphanenin tarayıcı Worker’ında çalıştığını varsaymayın.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      before: [
        { id: "single-source", title: bi("This Playground edits one source file", "Bu Playground tek kaynak dosyası düzenler"), source: { field: "why", paragraphs: [1] }, kind: "note" },
      ],
      after: [
        { id: "qualified", title: bi("Call a function through its module", "Fonksiyonu modülü üzerinden çağırın"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "reuse", title: bi("Keep the source of a name clear", "Adın kaynağını açık tutun"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "forms", title: bi("Choose an import form", "İçe aktarma biçimini seçin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "cache", title: bi("Understand first import and reuse", "İlk içe aktarmayı ve yeniden kullanımı anlayın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "availability", title: bi("Check browser library availability", "Tarayıcı kütüphanesi kullanılabilirliğini kontrol edin"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "import module\nmodule.function(argument)\nfrom module import function\nimport module as local_name",
    commonMistakes: [
      bi("After import math, call math.sqrt(), not an unbound sqrt(). The import form determines which names exist.", "import math sonrasında bağlanmamış sqrt() yerine math.sqrt() çağırın. İçe aktarma biçimi hangi adların var olduğunu belirler."),
      bi("Naming your own desktop file math.py can shadow the standard-library module. Choose project filenames that do not collide with library names.", "Masaüstündeki kendi dosyanıza math.py adını vermek standart kütüphane modülünü gölgeleyebilir. Kütüphane adlarıyla çakışmayan proje dosya adları seçin."),
      bi("An import name is not always a package's installation name. Browser support must be checked rather than inferred from a successful desktop installation.", "İçe aktarma adı her zaman paketin kurulum adı değildir. Tarayıcı desteği, başarılı masaüstü kurulumundan çıkarılmamalı; ayrıca kontrol edilmelidir."),
    ],
    prerequisites: ["python:functions:defining", "python:functions:scope"],
    related: ["python:modules:math-random", "python:modules:structured-data", "python:modules:dates-iteration"],
    keywords: ["import", "module", "package", "standard library", "alias", "modül", "paket", "standart kütüphane", "içe aktarma"],
    examples: [
      runnable("module-prefix", "Use a module prefix", "Modül öneki kullanın",
        "import binds math to the module. sqrt returns a float, while factorial multiplies the whole numbers from 1 through 4. The prefix makes both functions' source explicit.",
        "import, math adını modüle bağlar. sqrt ondalıklı sayı döndürür; factorial ise 1’den 4’e kadar tamsayıları çarpar. Önek, iki fonksiyonun da kaynağını açık eder.",
        "import math\nprint(math.sqrt(25))\nprint(math.factorial(4))", "5.0\n24"),
      runnable("selected-name-and-alias", "Choose explicit imported names", "İçe aktarılan adları açıkça seçin",
        "The first import makes ceil callable directly: it rounds upward to a whole number. The second gives the module the local name mathematics, so floor is accessed through that alias and rounds downward.",
        "İlk içe aktarma, ceil fonksiyonunu doğrudan çağrılabilir yapar: üstteki tamsayıya yuvarlar. İkincisi modüle yerel mathematics adını verir; floor bu takma adla erişilip aşağıdaki tamsayıya yuvarlar.",
        "from math import ceil\nimport math as mathematics\nprint(ceil(2.3))\nprint(mathematics.floor(2.3))", "3\n2"),
    ],
  },
  {
    id: "python:modules:math-random", technology: "python", category: "modules", slug: "math-and-random",
    type: "concept", difficulty: "intermediate", order: 2,
    title: bi("Math and reproducible randomness", "Matematik ve tekrarlanabilir rastgelelik"),
    summary: bi("Use numerical library functions and a locally seeded random generator for repeatable experiments.", "Sayısal kütüphane fonksiyonlarını ve tekrarlanabilir deneyler için yerel, tohumlanmış rastgele üreteci kullanın."),
    what: bi(
      "math contains numerical functions such as sqrt, ceil, floor, and isclose.\n\nrandom produces pseudorandom values: a deterministic algorithm generates a sequence that appears varied. A seed sets its starting state. A local random.Random(seed) generator owns its own state, so examples can be repeated without changing the module's shared generator.",
      "math, sqrt, ceil, floor ve isclose gibi sayısal fonksiyonlar içerir.\n\nrandom sözde rastgele değerler üretir: belirli bir algoritma, çeşitli görünen bir dizi oluşturur. Tohum, başlangıç durumunu belirler. Yerel random.Random(seed) üreteci kendi durumunu taşır; böylece örnekler modülün ortak üretecini değiştirmeden tekrarlanabilir.",
    ),
    why: bi(
      "Library functions express the intended calculation more clearly than manually approximating every operation. Reproducible randomness helps you debug a simulation or compare two versions with the same test data.\n\nA fixed seed is appropriate for teaching, not for a secret password, secure token, or cryptographic decision. The random module is not designed for security.",
      "Kütüphane fonksiyonları, her işlemi elle yaklaşık hesaplamaktan daha açık biçimde amaçlanan hesabı ifade eder. Tekrarlanabilir rastgelelik bir benzetimin hatasını ayıklamanıza veya iki sürümü aynı test verisiyle karşılaştırmanıza yardım eder.\n\nSabit tohum öğretime uygundur; gizli parola, güvenli belirteç veya kriptografik karar için uygun değildir. random modülü güvenlik amacıyla tasarlanmamıştır.",
    ),
    how: bi(
      "sqrt calculates a square root; ceil and floor choose neighboring integers. Floating-point arithmetic is approximate, so math.isclose(a, b) tests numerical closeness with tolerances rather than exact equality.\n\nRandom(7) creates a generator; its randint(1, 6) method includes both endpoints. Consecutive calls advance the state rather than returning the same value repeatedly.\n\nResetting a fresh generator to the same seed repeats the sequence for the same algorithm and Python version. Do not assume every random API has identical results across all future versions.",
      "sqrt karekök hesaplar; ceil ve floor komşu tamsayıları seçer. Kayan noktalı hesap yaklaşık olduğundan math.isclose(a, b), tam eşitlik yerine toleranslarla sayısal yakınlığı sınar.\n\nRandom(7) bir üreteç oluşturur; randint(1, 6) metodu iki sınırı da içerir. Ardışık çağrılar aynı değeri sürekli döndürmek yerine durumu ilerletir.\n\nAynı tohumla yeni üreteç oluşturmak, aynı algoritma ve Python sürümünde diziyi tekrarlar. Her rastgelelik API’sinin tüm gelecek sürümlerde aynı sonuçları verdiğini varsaymayın.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "state", title: bi("Give a random generator its own state", "Rastgele üretecine kendi durumunu verin"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "repeatability", title: bi("Repeat the same teaching input", "Aynı öğretim girdisini tekrarlayın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "security", title: bi("Teaching randomness is not security", "Öğretim rastgeleliği güvenlik aracı değildir"), source: { field: "why", paragraphs: [1] }, kind: "note" },
        { id: "numbers", title: bi("Calculate and compare approximate numbers", "Yaklaşık sayıları hesaplayın ve karşılaştırın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "sequence", title: bi("Advance the seeded sequence", "Tohumlanan diziyi ilerletin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "versions", title: bi("Keep reproducibility claims bounded", "Tekrarlanabilirlik iddiasını sınırlı tutun"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "math.sqrt(value)\nmath.isclose(left, right)\nrng = random.Random(seed)\nrng.randint(low, high)",
    commonMistakes: [
      bi("Do not use random for security-sensitive secrets. Reproducibility and unpredictability are different goals.", "Güvenlik açısından hassas sırlar için random kullanmayın. Tekrarlanabilirlik ve tahmin edilemezlik farklı hedeflerdir."),
      bi("Reseeding before every draw restarts the sequence. Seed once, then take successive values.", "Her seçimden önce yeniden tohumlamak diziyi başlatır. Bir kez tohumlayıp ardışık değerler alın."),
      bi("0.1 + 0.2 is not stored exactly as 0.3. Use a numerical tolerance when approximate comparison is appropriate.", "0.1 + 0.2, tam olarak 0.3 biçiminde saklanmaz. Yaklaşık karşılaştırma uygunsa sayısal tolerans kullanın."),
    ],
    prerequisites: ["python:modules:imports", "python:types:arithmetic", "python:loops:for-range"],
    related: ["python:modules:dates-iteration", "python:exceptions:handling"],
    keywords: ["math", "random", "seed", "float", "isclose", "matematik", "rastgele", "tohum", "yaklaşık hesap"],
    examples: [
      runnable("numeric-library", "Calculate and compare approximate values", "Yaklaşık değerleri hesaplayın ve karşılaştırın",
        "sqrt returns 5.0 for 25. The exact equality test exposes the floating-point rounding difference; isclose accepts the small difference using its default tolerances. floor and ceil select the integers around 2.3.",
        "sqrt, 25 için 5.0 döndürür. Tam eşitlik sınaması kayan noktalı yuvarlama farkını ortaya çıkarır; isclose varsayılan toleranslarıyla küçük farkı kabul eder. floor ve ceil, 2.3 çevresindeki tamsayıları seçer.",
        "import math\nprint(math.sqrt(25))\nprint(0.1 + 0.2 == 0.3)\nprint(math.isclose(0.1 + 0.2, 0.3))\nprint(math.floor(2.3), math.ceil(2.3))", "5.0\nFalse\nTrue\n2 3"),
      runnable("repeatable-dice", "Repeat a small dice simulation", "Küçük zar benzetimini tekrarlayın",
        "Each fresh generator starts at seed 7. Three consecutive randint calls build one list. Because both generators begin in the same state, the two printed sequences match without sharing global random state.",
        "Her yeni üreteç 7 tohumundan başlar. Üç ardışık randint çağrısı bir liste oluşturur. İki üreteç aynı durumdan başladığı için yazdırılan iki dizi, genel rastgelelik durumunu paylaşmadan eşleşir.",
        "import random\nfirst = random.Random(7)\nsecond = random.Random(7)\nfirst_rolls = []\nsecond_rolls = []\nfor turn in range(3):\n    first_rolls.append(first.randint(1, 6))\n    second_rolls.append(second.randint(1, 6))\nprint(first_rolls)\nprint(second_rolls)", "[3, 2, 4]\n[3, 2, 4]"),
    ],
  },
  {
    id: "python:modules:structured-data", technology: "python", category: "modules", slug: "json-and-collections",
    type: "concept", difficulty: "intermediate", order: 3,
    title: bi("JSON, counting tools, and deep copies", "JSON, sayma araçları ve derin kopyalar"),
    summary: bi("Translate structured data to text, count values with Counter, and copy nested structures deliberately.", "Yapısal veriyi metne çevirin, Counter ile değerleri sayın ve iç içe yapıları bilinçli olarak kopyalayın."),
    what: bi(
      "JSON is a text format for exchanging structured values such as objects, arrays, strings, numbers, booleans, and null. It is not Python source code.\n\njson.dumps converts supported Python values to JSON text; json.loads reads JSON text into Python values.\n\ncollections provides specialized containers, including Counter for counts. copy.deepcopy recursively copies supported nested objects instead of copying only the outer collection.",
      "JSON; nesne, dizi, metin, sayı, boolean ve null gibi yapısal değerleri paylaşan metin biçimidir. Python kaynak kodu değildir.\n\njson.dumps desteklenen Python değerlerini JSON metnine çevirir; json.loads JSON metnini Python değerlerine okur.\n\ncollections, sayım için Counter dahil özel koleksiyonlar sunar. copy.deepcopy, yalnızca dış koleksiyonu kopyalamak yerine desteklenen iç içe nesneleri özyinelemeli olarak kopyalar.",
    ),
    why: bi(
      "A dictionary in memory cannot directly serve as a portable text document. JSON gives it a common representation, and decoding restores values for your program.\n\nCounter replaces a repeated counting pattern with a named tool. Deep copying is useful for independent nested drafts, but copying everything costs memory and is not a substitute for choosing clear ownership of shared data.",
      "Bellekteki sözlük doğrudan taşınabilir metin belgesi değildir. JSON ortak bir gösterim sağlar; çözümleme değerleri programınız için geri oluşturur.\n\nCounter, tekrarlanan sayma düzenini adlandırılmış araçla değiştirir. Derin kopyalama bağımsız iç içe taslaklar için yararlıdır; ancak her şeyi kopyalamak bellek harcar ve paylaşılan verinin kim tarafından değiştirileceğini açıkça seçmenin yerini tutmaz.",
    ),
    how: bi(
      "JSON objects become dict values and JSON arrays become lists. JSON true, false, and null become Python True, False, and None. Use the JSON library instead of building text with manual quotes. sort_keys=True makes encoded dictionary keys deterministic here.\n\nCounter(values) counts occurrences; counter['missing'] returns zero without inserting a stored count.\n\ndeepcopy is appropriate for the plain nested lists in this lesson; resources such as open files are not ordinary cloneable data. Parsing JSON does not execute its text as Python, but malformed input still needs error handling, taught next.",
      "JSON nesneleri dict, JSON dizileri liste olur. JSON true, false ve null değerleri Python True, False ve None değerlerine dönüşür. Tırnakları elle birleştirmek yerine JSON kütüphanesini kullanın. sort_keys=True, burada kodlanan sözlüğün anahtar sırasını belirli yapar.\n\nCounter(values) tekrarları sayar; counter['missing'] saklanan sayaç eklemeden sıfır döndürür.\n\ndeepcopy bu dersin sade iç içe listeleri için uygundur; açık dosya gibi kaynaklar sıradan kopyalanabilir veri değildir. JSON çözümlemek metni Python olarak çalıştırmaz; yine de bozuk girdi, sonraki dersin öğreteceği hata yönetimini gerektirir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "tools", title: bi("Use the structured-data tools", "Yapısal veri araçlarını kullanın"), source: { field: "what", paragraphs: [1, 2] }, kind: "explanation" },
        { id: "representation", title: bi("Move between values and text", "Değerlerle metin arasında geçin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "ownership", title: bi("Keep counting and ownership explicit", "Sayımı ve veri sahipliğini açık tutun"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "json-types", title: bi("Read JSON values correctly", "JSON değerlerini doğru okuyun"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "counts", title: bi("Count without repeating the pattern", "Düzeni tekrarlamadan sayın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "boundaries", title: bi("Copy data and handle malformed text", "Veriyi kopyalayın ve bozuk metni ele alın"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "text = json.dumps(value, sort_keys=True)\nvalue = json.loads(text)\ncounts = Counter(values)\nindependent = deepcopy(nested)",
    commonMistakes: [
      bi("Python's {'ready': True} display is not valid JSON. Use dumps to produce JSON with double-quoted keys and lowercase true.", "Python’ın {'ready': True} gösterimi geçerli JSON değildir. Çift tırnaklı anahtarlar ve küçük harfli true içeren JSON üretmek için dumps kullanın."),
      bi("JSON cannot preserve every Python type or object identity. For example, a tuple is encoded as an array and decoded as a list.", "JSON her Python türünü veya nesne kimliğini koruyamaz. Örneğin tuple dizi olarak kodlanır ve liste olarak okunur."),
      bi("A shallow copy still shares inner lists. Deep copy deliberately when those inner values must be independent; do not blindly clone external resources.", "Yüzeysel kopya iç listeleri hâlâ paylaşır. İç değerlerin bağımsız olması gerektiğinde bilinçli derin kopya kullanın; dış kaynakları körü körüne klonlamayın."),
    ],
    prerequisites: ["python:modules:math-random", "python:dict:dictionary-basics", "python:list:references-copying"],
    related: ["dict-get", "dict-copy", "python:exceptions:handling", "python:files:virtual-files"],
    keywords: ["json", "serialization", "collections", "Counter", "deepcopy", "serileştirme", "sayım", "derin kopya"],
    examples: [
      runnable("json-round-trip", "Encode and read a small record", "Küçük kaydı kodlayıp okuyun",
        "dumps produces JSON text, so True appears as true. loads reconstructs a dictionary. Reading its fields demonstrates that the count is again a number and ready is again a Python bool.",
        "dumps JSON metni üretir; bu yüzden True, true olarak görünür. loads sözlüğü yeniden oluşturur. Alanları okumak, count değerinin yine sayı ve ready değerinin yine Python bool olduğunu gösterir.",
        "import json\nrecord = {'count': 2, 'ready': True}\ntext = json.dumps(record, sort_keys=True)\nprint(text)\nrestored = json.loads(text)\nprint(restored['count'] + 1)\nprint(restored['ready'])", '{"count": 2, "ready": true}\n3\nTrue'),
      runnable("count-and-copy", "Count tags and protect nested data", "Etiketleri sayın ve iç içe veriyi koruyun",
        "Counter counts two python tags and one web tag; the absent cpp tag reads as zero. deepcopy makes the nested score list independent, so changing draft leaves source unchanged.",
        "Counter iki python ve bir web etiketi sayar; bulunmayan cpp etiketi sıfır okunur. deepcopy, iç puan listesini bağımsız yapar; draft değiştirilince source aynı kalır.",
        "from collections import Counter\nfrom copy import deepcopy\ncounts = Counter(['python', 'web', 'python'])\nprint(counts['python'], counts['web'], counts['cpp'])\nsource = {'scores': [10, 20]}\ndraft = deepcopy(source)\ndraft['scores'][0] = 99\nprint(source['scores'])\nprint(draft['scores'])", "2 1 0\n[10, 20]\n[99, 20]"),
    ],
    practice: {
      prompt: bi("Add the quantity 3 as an actual JSON number, not the text '3'. Encode the updated record with sorted keys and print it.", "3 miktarını '3' metni olarak değil gerçek JSON sayısı olarak ekleyin. Güncel kaydı sıralı anahtarlarla kodlayıp yazdırın."),
      hint: bi("Assign an int value to the dictionary, then let dumps handle the JSON punctuation.", "Sözlüğe int değer atayın; JSON noktalamasını dumps yapsın."),
      code: "import json\norder = {'item': 'tea'}\nprint(json.dumps(order, sort_keys=True))",
      solution: "import json\norder = {'item': 'tea'}\norder['quantity'] = 3\nprint(json.dumps(order, sort_keys=True))", expectedOutput: '{"item": "tea", "quantity": 3}',
    },
  },
  {
    id: "python:modules:dates-iteration", technology: "python", category: "modules", slug: "dates-and-iteration-tools",
    type: "concept", difficulty: "intermediate", order: 4,
    title: bi("Dates and iteration tools", "Tarihler ve dolaşım araçları"),
    summary: bi("Calculate with fixed dates and combine sequences using lazy standard-library tools.", "Sabit tarihlerle hesaplayın ve gecikmeli standart kütüphane araçlarıyla dizileri birleştirin."),
    what: bi(
      "datetime supplies types for dates, times, and durations. date(2024, 2, 28) represents a calendar date, and timedelta(days=2) represents a two-day duration.\n\nitertools supplies tools for processing sequences. An iterable is a value that a for loop can obtain items from. An iterator is a cursor that produces those items one by one and remembers where it is; most itertools results are iterators rather than ready-made lists.",
      "datetime tarih, saat ve süreler için türler sunar. date(2024, 2, 28) takvim tarihini; timedelta(days=2) iki günlük süreyi temsil eder.\n\nitertools dizileri işlemek için araçlar sunar. Dolaşılabilir değer, for döngüsünün eleman alabileceği değerdir. Dolaştırıcı ise bu elemanları birer birer üreten ve konumunu hatırlayan imleçtir; çoğu itertools sonucu hazır liste değil dolaştırıcıdır.",
    ),
    why: bi(
      "Date arithmetic should follow the calendar rather than adding an integer to a day field and forgetting month lengths or leap years.\n\nLazy sequence tools avoid building every intermediate list before work starts. They are helpful for combining inputs or generating pairs. Laziness does not make a huge final list cheap; materializing all results still uses memory.",
      "Tarih hesabı, gün alanına tamsayı ekleyip ay uzunluklarını veya artık yılları unutmak yerine takvime uymalıdır.\n\nGecikmeli dizi araçları, işe başlamadan bütün ara listeleri oluşturmayı önler. Girdileri birleştirmek veya çiftler üretmek için yararlıdır. Gecikmeli üretim çok büyük sonuç listesini ucuz yapmaz; tüm sonuçları somutlaştırmak yine bellek harcar.",
    ),
    how: bi(
      "Adding timedelta to a date gives another date; subtracting dates gives a duration whose days attribute contains the day count. isoformat() produces an unambiguous year-month-day string.\n\nchain(a, b) yields a's items followed by b's; combinations(values, 2) yields each two-item combination. list(iterator) consumes all remaining items into a list, so consuming the same iterator again gives an empty list.\n\nThese fixed-date examples do not depend on today's date or the user's timezone. A date has no timezone or time-of-day; datetime values need explicit timezone decisions when representing real instants.",
      "Tarihe timedelta eklemek başka tarih verir; tarihleri çıkarmak, days niteliğinde gün sayısını taşıyan süre verir. isoformat() belirsiz olmayan yıl-ay-gün metni üretir.\n\nchain(a, b) önce a, sonra b elemanlarını üretir; combinations(values, 2) her ikili birleşimi üretir. list(iterator), kalan tüm elemanları listeye tüketir; aynı dolaştırıcıyı tekrar tüketmek boş liste verir.\n\nBu sabit tarih örnekleri bugüne veya kullanıcının saat dilimine bağlı değildir. date saat dilimi veya gün içi saat taşımaz; gerçek zaman anları için datetime kullanırken saat dilimi açıkça seçilmelidir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "lazy", title: bi("Read a sequence through its cursor", "Diziyi imleci üzerinden okuyun"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "calendar", title: bi("Follow the calendar", "Takvime uyun"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "materialize", title: bi("Know when a lazy result becomes a list", "Gecikmeli sonucun ne zaman liste olduğunu bilin"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "dates", title: bi("Calculate and format dates", "Tarihleri hesaplayın ve biçimleyin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "consume", title: bi("Combine and consume iterator values", "Dolaştırıcı değerlerini birleştirin ve tüketin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "timezone", title: bi("Separate a date from a real instant", "Tarihi gerçek zaman anından ayırın"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "later = start + timedelta(days=2)\n(later - start).days\nchain(first, second)\ncombinations(values, 2)",
    commonMistakes: [
      bi("A date is not a timezone-aware instant. Do not compare local clock values from different locations without a clear timezone model.", "Tarih, saat dilimi taşıyan zaman anı değildir. Açık bir saat dilimi modeli olmadan farklı yerlerin yerel saatlerini karşılaştırmayın."),
      bi("An iterator is consumed as it produces values. Store a list if you deliberately need to traverse the same results several times.", "Dolaştırıcı değer ürettikçe tüketilir. Aynı sonuçları birkaç kez dolaşmak gerekiyorsa bilinçli olarak liste saklayın."),
      bi("Combinations grow quickly as the input gets larger. Keep materialized examples small and estimate result size before building a large list.", "Girdi büyüdükçe birleşim sayısı hızla artar. Listeye dönüştürülen örnekleri küçük tutun; büyük liste oluşturmadan sonuç boyutunu tahmin edin."),
    ],
    prerequisites: ["python:modules:structured-data", "python:tuple:nested-unpacking", "python:loops:for-range"],
    related: ["python:iteration:iterators", "python:iteration:generators", "python:files:virtual-files"],
    keywords: ["datetime", "date", "timedelta", "itertools", "chain", "combinations", "iterator", "tarih", "süre", "dolaştırıcı"],
    examples: [
      runnable("calendar-arithmetic", "Cross a leap-year boundary", "Artık yıl sınırını geçin",
        "2024 is a leap year, so two days after February 28 is March 1. timedelta handles the calendar boundary. Subtracting the dates confirms the two-day duration without reading the system clock.",
        "2024 artık yıldır; bu nedenle 28 Şubat’tan iki gün sonrası 1 Mart’tır. timedelta takvim sınırını işler. Tarihlerin farkı, sistem saatini okumadan iki günlük süreyi doğrular.",
        "from datetime import date, timedelta\nstart = date(2024, 2, 28)\nfinish = start + timedelta(days=2)\nprint(start.isoformat())\nprint(finish.isoformat())\nprint((finish - start).days)", "2024-02-28\n2024-03-01\n2"),
      runnable("combine-and-consume", "Combine values and see consumption", "Değerleri birleştirin ve tüketimi görün",
        "chain produces one combined stream. The first list call consumes it and the second finds nothing left. combinations then creates the three possible unordered pairs from three labels, keeping the input's order within each pair.",
        "chain birleşik tek akış üretir. İlk list çağrısı onu tüketir; ikincisi kalan eleman bulamaz. combinations ardından üç etiketten üç olası sırasız çifti oluşturur; her çiftin içinde girdi sırası korunur.",
        "from itertools import chain, combinations\nstream = chain([1, 2], [3])\nprint(list(stream))\nprint(list(stream))\nprint(list(combinations(['A', 'B', 'C'], 2)))", "[1, 2, 3]\n[]\n[('A', 'B'), ('A', 'C'), ('B', 'C')]"),
    ],
  },
  {
    "id": "python:exceptions:handling",
    "technology": "python",
    "category": "exceptions",
    "slug": "handling-exceptions",
    "type": "syntax",
    "difficulty": "intermediate",
    "order": 1,
    "title": {
      "en": "Handling exceptions deliberately",
      "tr": "Hataları bilinçli olarak yönetmek"
    },
    "summary": {
      "en": "Recover from expected failures with specific handlers and distinguish success work from cleanup.",
      "tr": "Beklenen hataları belirli yakalayıcılarla yönetin; başarı sonrası işi temizleme işleminden ayırın."
    },
    "what": {
      "en": "An exception is an object describing a failure while Python executes code. Without a suitable handler, it stops the current run and the Playground shows the error.\n\ntry marks the operation you want to monitor. except ValueError runs only if that operation raises a matching conversion error. A handler does not undo changes that already happened before the failure.",
      "tr": "İstisna, Python kod çalıştırırken oluşan başarısızlığı tanımlayan nesnedir. Uygun yakalayıcı yoksa mevcut çalışmayı durdurur ve Playground hatayı gösterir.\n\ntry, izlemek istediğiniz işlemi belirtir. except ValueError yalnızca o işlem eşleşen dönüşüm hatası üretirse çalışır. Yakalayıcı, başarısızlıktan önce yapılmış değişiklikleri geri almaz."
    },
    "why": {
      "en": "A number supplied as text can be invalid, a dictionary key can be absent, and a document can contain malformed JSON. These are different failures and need different decisions.\n\nCatch an exception when your program can meaningfully recover or explain the problem. Let unexpected programming errors remain visible instead of turning every failure into a misleading success.",
      "tr": "Metin olarak gelen sayı geçersiz, sözlük anahtarı eksik veya belgedeki JSON bozuk olabilir. Bunlar farklı başarısızlıklardır ve farklı kararlar gerektirir.\n\nProgram anlamlı biçimde toparlanabiliyor veya sorunu açıklayabiliyorsa istisnayı yakalayın. Her hatayı yanıltıcı başarıya dönüştürmek yerine beklenmeyen programlama hatalarını görünür bırakın."
    },
    "how": {
      "en": "Keep try small so it is clear which operation may fail. except handles matching errors; else runs only when try finishes without an exception.\n\nfinally runs when control leaves the try statement through normal Python execution, whether it succeeded or failed. It is useful for cleanup, but terminating the entire Worker with Stop or a timeout does not guarantee Python cleanup runs.\n\nexcept ValueError as error binds the exception to a temporary name when you need its details. Do not use a bare except to hide unrelated failures.\n\nFor interactive numeric input, catch ValueError only around conversion, retry invalid text, and treat EOFError as a separate exit. The added example accepts a nonnegative integer. Predefined stdin can replay tea, -1, then 4; live mode can request those lines as the same program runs.",
      "tr": "Hangi işlemin başarısız olabileceği açık olsun diye try bölümünü küçük tutun. except eşleşen hataları işler; else yalnızca try istisnasız tamamlanırsa çalışır.\n\nfinally, normal Python çalışması sırasında try ifadesinden çıkılırken başarı veya başarısızlık fark etmeksizin çalışır. Temizleme için yararlıdır; fakat Worker’ın Stop veya zaman aşımıyla tamamen sonlandırılması Python temizleme kodunun çalışmasını garanti etmez.\n\nexcept ValueError as error, ayrıntılar gerektiğinde istisnayı geçici bir ada bağlar. İlgisiz hataları gizleyen çıplak except kullanmayın.\n\nEtkileşimli sayısal girdide ValueError yalnızca dönüşüm çevresinde yakalanır; geçersiz metinde yeniden denenir, EOFError ayrı çıkış sayılır. Ek örnek negatif olmayan tamsayı kabul eder. Hazır stdin ile tea, -1 ve 4 sırası yeniden oynatılabilir; canlı modda aynı program çalışırken bu satırlar istenebilir."
    },
    "presentation": {
      "introduction": {
        "field": "what",
        "paragraphs": [
          0
        ]
      },
      "after": [
        {
          "id": "handler",
          "title": {
            "en": "Match the handler to the failure",
            "tr": "Yakalayıcıyı başarısızlıkla eşleştirin"
          },
          "source": {
            "field": "what",
            "paragraphs": [
              1
            ]
          },
          "kind": "explanation"
        },
        {
          "id": "failure-types",
          "title": {
            "en": "Distinguish different failures",
            "tr": "Farklı başarısızlıkları ayırın"
          },
          "source": {
            "field": "why",
            "paragraphs": [
              0
            ]
          },
          "kind": "explanation"
        },
        {
          "id": "recovery",
          "title": {
            "en": "Recover only when it is meaningful",
            "tr": "Yalnızca anlamlıysa toparlanın"
          },
          "source": {
            "field": "why",
            "paragraphs": [
              1
            ]
          },
          "kind": "explanation"
        },
        {
          "id": "branches",
          "title": {
            "en": "Keep the monitored operation small",
            "tr": "İzlenen işlemi küçük tutun"
          },
          "source": {
            "field": "how",
            "paragraphs": [
              0
            ]
          },
          "kind": "explanation"
        },
        {
          "id": "cleanup",
          "title": {
            "en": "Know the cleanup boundary",
            "tr": "Temizleme sınırını bilin"
          },
          "source": {
            "field": "how",
            "paragraphs": [
              1
            ]
          },
          "kind": "note"
        },
        {
          "id": "details",
          "title": {
            "en": "Read the exception details",
            "tr": "İstisna ayrıntılarını okuyun"
          },
          "source": {
            "field": "how",
            "paragraphs": [
              2,
              3
            ]
          },
          "kind": "explanation"
        }
      ]
    },
    "syntax": "try:\n    operation()\nexcept ValueError:\n    recover()\nelse:\n    success()\nfinally:\n    cleanup()",
    "commonMistakes": [
      {
        "en": "except Exception catches many unrelated errors. Prefer the specific failure you have a recovery plan for.",
        "tr": "except Exception birçok ilgisiz hatayı yakalar. Toparlanma planınız olan belirli başarısızlığı tercih edin."
      },
      {
        "en": "Code after a failing line inside try is skipped. Do not assume a partially updated record was completed.",
        "tr": "try içindeki başarısız satırdan sonraki kod atlanır. Kısmen güncellenen kaydın tamamlandığını varsaymayın."
      },
      {
        "en": "finally is not a promise against process or Worker termination. Do not depend on it for persistent host resources in this browser sandbox.",
        "tr": "finally, süreç veya Worker sonlandırmasına karşı garanti değildir. Bu tarayıcı yalıtımında kalıcı bilgisayar kaynakları için ona güvenmeyin."
      }
    ],
    "prerequisites": [
      "python:modules:dates-iteration",
      "python:types:conversions",
      "python:conditions:conditions",
      "python:io:input",
      "python:loops:while"
    ],
    "related": [
      "python:exceptions:raising",
      "python:files:virtual-files",
      "python:modules:structured-data"
    ],
    "keywords": [
      "exception",
      "try",
      "except",
      "else",
      "finally",
      "ValueError",
      "istisna",
      "hata",
      "yakalama",
      "temizleme"
    ],
    "examples": [
      {
        "id": "recover-conversion",
        "title": {
          "en": "Handle one invalid number",
          "tr": "Bir geçersiz sayıyı yönetin"
        },
        "explanation": {
          "en": "int('three') cannot read an integer and raises ValueError. The matching handler prints a clear message. The program then continues after the try statement instead of pretending a number was produced.",
          "tr": "int('three') tamsayı okuyamaz ve ValueError üretir. Eşleşen yakalayıcı açık mesaj yazdırır. Program, sayı üretilmiş gibi davranmak yerine try ifadesinden sonra devam eder."
        },
        "code": "text = 'three'\ntry:\n    count = int(text)\nexcept ValueError:\n    print('Enter whole-number text.')\nprint('Program continues.')",
        "runtime": "pyodide",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "Enter whole-number text.\nProgram continues."
        }
      },
      {
        "id": "success-and-cleanup",
        "title": {
          "en": "Separate success from final work",
          "tr": "Başarı işini son işlemden ayırın"
        },
        "explanation": {
          "en": "The loop deliberately tries one valid and one invalid value. else prints the doubled count only for the valid conversion. finally prints Checked in both cases, making the control flow visible.",
          "tr": "Döngü bilinçli olarak bir geçerli ve bir geçersiz değer dener. else, iki kat adedi yalnızca geçerli dönüşüm için yazdırır. finally iki durumda da Checked yazdırarak akışı görünür kılar."
        },
        "code": "for text in ['3', 'bad']:\n    try:\n        count = int(text)\n    except ValueError:\n        print('Invalid count')\n    else:\n        print('Double:', count * 2)\n    finally:\n        print('Checked')",
        "runtime": "pyodide",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "Double: 6\nChecked\nInvalid count\nChecked"
        }
      },
      {
        "id": "retry-input-until-valid",
        "title": {
          "en": "Retry input without losing EOF",
          "tr": "EOF durumunu kaybetmeden girdiyi yeniden deneyin"
        },
        "explanation": {
          "en": "Bad text and negative quantities are rejected. EOF exits deliberately instead of retrying forever; zero is valid.",
          "tr": "Kötü metin ve negatif miktarlar reddedilir. EOF sonsuz yeniden deneme yerine bilinçli çıkış sağlar; sıfır geçerlidir."
        },
        "code": "while True:\n    try:\n        quantity = int(input(\"Quantity: \"))\n    except EOFError:\n        print(\"End of input\")\n        break\n    except ValueError:\n        print(\"Invalid integer\")\n        continue\n    if quantity < 0:\n        print(\"Nonnegative required\")\n        continue\n    print(\"Accepted:\", quantity)\n    break",
        "runtime": "pyodide",
        "executable": true,
        "stdin": "tea\n-1\n4\n",
        "expectedOutput": {
          "kind": "stdout",
          "value": "Quantity: Invalid integer\nQuantity: Nonnegative required\nQuantity: Accepted: 4"
        }
      }
    ],
    "practice": {
      "prompt": {
        "en": "Handle invalid whole-number text with the message Invalid. Print the converted number only after a successful conversion.",
        "tr": "Geçersiz tamsayı metnini Invalid mesajıyla yönetin. Dönüşen sayıyı yalnızca başarılı dönüşümden sonra yazdırın."
      },
      "hint": {
        "en": "Put int() in try, handle ValueError, and use else for the success print.",
        "tr": "int() çağrısını try içine alın, ValueError yakalayın ve başarılı yazdırma için else kullanın."
      },
      "code": "text = 'not-a-number'\ncount = int(text)\nprint(count)",
      "solution": "text = 'not-a-number'\ntry:\n    count = int(text)\nexcept ValueError:\n    print('Invalid')\nelse:\n    print(count)",
      "expectedOutput": "Invalid"
    }
  },
  {
    id: "python:exceptions:raising", technology: "python", category: "exceptions", slug: "raising-errors",
    type: "syntax", difficulty: "intermediate", order: 2,
    title: bi("Raising errors and validating a contract", "Hata üretmek ve kullanım koşulunu doğrulamak"),
    summary: bi("Reject invalid arguments with meaningful exceptions and understand what a custom exception class represents.", "Geçersiz argümanları anlamlı istisnalarla reddedin; özel istisna sınıfının neyi temsil ettiğini anlayın."),
    what: bi(
      "A function can set requirements for its arguments, such as a count being positive. raise ValueError('message') creates a failure explicitly instead of calculating an invalid result.\n\nThe caller can catch that error or let it remain visible. An exception type groups related failures so callers can choose a precise handler; its message explains this particular failure.",
      "Fonksiyon, adedin pozitif olması gibi argüman koşulları belirleyebilir. raise ValueError('message'), geçersiz sonuç hesaplamak yerine açıkça başarısızlık oluşturur.\n\nÇağıran kod bu hatayı yakalayabilir veya görünür bırakabilir. İstisna türü ilişkili başarısızlıkları gruplar; çağıranlar belirli bir yakalayıcı seçebilir. Mesaj ise bu belirli başarısızlığı açıklar.",
    ),
    why: bi(
      "Returning zero for an impossible order can look like a genuine free order. Raising an error separates a valid result from invalid use.\n\nPrefer an existing exception type when it describes the problem: ValueError for an unacceptable value, TypeError for the wrong kind of argument. A project may later define a custom type when callers need to distinguish a domain-specific failure from other errors.",
      "İmkânsız sipariş için sıfır döndürmek gerçek ücretsiz sipariş gibi görünebilir. Hata üretmek, geçerli sonucu hatalı kullanımdan ayırır.\n\nSorunu tanımlıyorsa mevcut istisna türünü tercih edin: kabul edilemeyen değer için ValueError, yanlış argüman türü için TypeError. Proje, çağıranların alana özgü başarısızlığı diğer hatalardan ayırması gerektiğinde özel tür tanımlayabilir.",
    ),
    how: bi(
      "Check arguments before changing shared data, and raise with an actionable message. Once raise executes, the remaining function body does not run unless another handler catches the error.\n\nA bare raise inside except re-raises the active exception after useful local work; do not invent a successful result to conceal it.\n\nCustom exception classes use class OrderError(Exception): pass: this creates a named subtype of Exception, and pass makes its otherwise empty body valid. Class construction and inheritance are taught fully in the following OOP chapter, where the custom exception example is runnable. This lesson uses existing exception types first.",
      "Paylaşılan veriyi değiştirmeden argümanları kontrol edin ve ne yapılabileceğini açıklayan mesajla hata üretin. raise çalışınca başka yakalayıcı hatayı yakalamazsa fonksiyonun kalan gövdesi çalışmaz.\n\nexcept içindeki tek başına raise, yararlı yerel işlemden sonra aktif istisnayı yeniden üretir; onu saklamak için başarılı sonuç uydurmayın.\n\nÖzel istisna sınıfları class OrderError(Exception): pass biçimini kullanır: bu, Exception’ın adlandırılmış alt türünü oluşturur; pass boş gövdeyi geçerli kılar. Sınıf oluşturma ve kalıtım sonraki OOP bölümünde ayrıntılı öğretilir; özel istisna örneği orada çalıştırılabilir. Bu ders önce mevcut istisna türlerini kullanır.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "contract", title: bi("Let callers distinguish a failure", "Çağıran kodun başarısızlığı ayırmasını sağlayın"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "valid-result", title: bi("Separate invalid use from valid results", "Hatalı kullanımı geçerli sonuçtan ayırın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "error-type", title: bi("Choose the appropriate exception type", "Uygun istisna türünü seçin"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "check-first", title: bi("Check before changing shared data", "Paylaşılan veriyi değiştirmeden kontrol edin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "reraise", title: bi("Preserve a failure after local work", "Yerel işlemden sonra hatayı koruyun"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "custom-next", title: bi("Later: a custom exception class", "Sonraki adım: özel istisna sınıfı"), source: { field: "how", paragraphs: [2] }, kind: "details" },
      ],
    },
    syntax: "if invalid_condition:\n    raise ValueError('Explain the requirement')\n\nexcept ValueError:\n    raise",
    commonMistakes: [
      bi("Returning None for every invalid argument mixes error signaling with ordinary absence. Choose and document a clear function contract.", "Her geçersiz argümanda None döndürmek, hata bildirimini normal değer yokluğuyla karıştırır. Açık kullanım koşulu seçip açıklayın."),
      bi("Raising a string is not valid Python. Raise an exception object or exception class.", "Metni doğrudan raise ile üretmek geçerli Python değildir. İstisna nesnesi veya istisna sınıfı üretin."),
      bi("An assert statement may be disabled in optimized execution. Use explicit checks and raise for required input validation.", "assert, optimize edilmiş çalıştırmada devre dışı bırakılabilir. Zorunlu girdi doğrulaması için açık kontrol ve raise kullanın."),
    ],
    prerequisites: ["python:exceptions:handling", "python:functions:arguments"],
    related: ["python:oop:composition-inheritance", "python:oop:classes", "python:files:virtual-files"],
    keywords: ["raise", "validation", "ValueError", "TypeError", "custom exception", "contract", "doğrulama", "hata üretme", "özel istisna"],
    examples: [
      runnable("reject-negative-count", "Reject an invalid order count", "Geçersiz sipariş adedini reddedin",
        "total_price returns a number for a positive count. For zero, the guard raises ValueError before calculating; the caller catches it and prints its message. str(error) reads the exception's text.",
        "total_price, pozitif adet için sayı döndürür. Sıfır için koruyucu kontrol hesaplamadan önce ValueError üretir; çağıran kod onu yakalayıp mesajı yazdırır. str(error) istisnanın metnini okur.",
        "def total_price(count):\n    if count <= 0:\n        raise ValueError('Count must be positive')\n    return count * 5\n\nprint(total_price(2))\ntry:\n    total_price(0)\nexcept ValueError as error:\n    print(str(error))", "10\nCount must be positive"),
      runnable("preserve-failure", "Explain and re-raise a conversion failure", "Dönüşüm hatasını açıklayın ve yeniden üretin",
        "read_count records a useful local message, then bare raise preserves the original ValueError. The outer handler decides how to recover. Without it, the same error would reach the Playground's error output.",
        "read_count yararlı yerel mesajı yazdırır; ardından tek başına raise asıl ValueError hatasını korur. Dış yakalayıcı toparlanma kararını verir. O olmasa aynı hata Playground’un hata çıktısına ulaşırdı.",
        "def read_count(text):\n    try:\n        return int(text)\n    except ValueError:\n        print('Could not read a count')\n        raise\n\ntry:\n    read_count('bad')\nexcept ValueError:\n    print('Caller chose a fallback')", "Could not read a count\nCaller chose a fallback"),
    ],
  },
  {
    id: "python:files:virtual-files", technology: "python", category: "files", slug: "files-and-paths",
    type: "concept", difficulty: "intermediate", order: 1,
    title: bi("Files, paths, and safe cleanup", "Dosyalar, yollar ve güvenli temizleme"),
    summary: bi("Read and write text in Pyodide's temporary virtual filesystem using explicit modes and context managers.", "Açık dosya kipleri ve bağlam yöneticileriyle Pyodide’ın geçici sanal dosya sisteminde metin okuyup yazın."),
    what: bi(
      "A file stores a stream of data under a path. A path describes where a file lives in a filesystem; pathlib.Path represents that path as a Python value.\n\nopen creates a file object that can read or write.\n\nIn this Playground, file operations use Pyodide's virtual filesystem inside the Worker. They do not open your computer's folders, upload your files, or promise persistence after Stop, Reset, a Worker restart, or leaving the page.",
      "Dosya, veri akışını bir yol altında saklar. Yol, dosyanın dosya sistemindeki yerini tanımlar; pathlib.Path bu yolu Python değeri olarak temsil eder.\n\nopen okuyabilen veya yazabilen dosya nesnesi oluşturur.\n\nBu Playground’da dosya işlemleri Worker içindeki Pyodide sanal dosya sistemini kullanır. Bilgisayarınızın klasörlerini açmaz, dosyalarınızı yüklemez; Stop, Reset, Worker’ın yeniden başlaması veya sayfadan ayrılma sonrasında kalıcılık vaat etmez.",
    ),
    why: bi(
      "Files separate stored text from the program that processes it. Explicit modes help prevent accidental overwriting, and explicit encoding makes the relationship between text and bytes clear.\n\nEvery example creates its own TemporaryDirectory, writes only inside it, and cleans it afterward. The directory's generated name is intentionally not printed, so the lesson remains deterministic.",
      "Dosyalar saklanan metni onu işleyen programdan ayırır. Açık kipler yanlışlıkla üzerine yazmayı önlemeye yardım eder; açık kodlama ise metinle bayt ilişkisini belirginleştirir.\n\nHer örnek kendi TemporaryDirectory klasörünü oluşturur, yalnızca içine yazar ve ardından temizler. Üretilen klasör adı bilerek yazdırılmaz; böylece dersin sonucu belirli kalır.",
    ),
    how: bi("with manages a resource's setup and cleanup. with open(path, 'w', encoding='utf-8') as file binds the opened file to a name and closes it when normal execution leaves the indented block, even after a Python exception.\n\n'w' creates or truncates a file, 'r' reads, and 'a' appends. read() returns text and write(text) writes it.\n\nPath(directory) / 'notes.txt' joins path components; the slash here belongs to Path, not division. TemporaryDirectory is another context manager that removes the temporary directory on normal exit. Forced Worker termination can interrupt cleanup, but no host filesystem is exposed. Implementing custom context-manager methods is deferred to the advanced lesson. Catch FileNotFoundError for a missing path and UnicodeDecodeError for invalid text decoding; these are different failures. Temporary virtual paths do not provide host permissions or persistent storage.","with bir kaynağın hazırlanmasını ve temizlenmesini yönetir. with open(path, 'w', encoding='utf-8') as file, açılan dosyayı bir ada bağlar; normal çalışma girintili bloktan çıkarken Python istisnası olsa bile dosyayı kapatır.\n\n'w' dosya oluşturur veya içeriğini sıfırlar, 'r' okur, 'a' sona ekler. read() metin döndürür; write(text) metni yazar.\n\nPath(directory) / 'notes.txt' yol parçalarını birleştirir; buradaki eğik çizgi Path işlemidir, bölme değildir. TemporaryDirectory de normal çıkışta geçici klasörü kaldıran bağlam yöneticisidir. Worker’ı zorla sonlandırmak temizlemeyi kesebilir; buna rağmen bilgisayarın dosya sistemi açığa çıkmaz. Özel bağlam yöneticisi metotlarını yazmak ileri derse bırakılır. Eksik yolda FileNotFoundError, geçersiz metin çözmede UnicodeDecodeError yakalayın; farklı hatalardır. Geçici sanal yol gerçek ortam izni veya kalıcı saklama sağlamaz."),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      before: [
        { id: "virtual-boundary", title: bi("These files stay inside the Worker", "Bu dosyalar Worker içinde kalır"), source: { field: "what", paragraphs: [2] }, kind: "note" },
      ],
      after: [
        { id: "file-object", title: bi("Open a file object", "Dosya nesnesi açın"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "modes-purpose", title: bi("Choose explicit modes and encoding", "Kip ve kodlamayı açıkça seçin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "temporary", title: bi("Keep examples temporary and deterministic", "Örnekleri geçici ve belirli tutun"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "with", title: bi("Let with manage the resource", "Kaynağı with ile yönetin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "read-write", title: bi("Read, write or append", "Okuyun, yazın veya ekleyin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "paths-cleanup", title: bi("Join paths and clean temporary resources", "Yolları birleştirin ve geçici kaynakları temizleyin"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
      ],
    },
    syntax: "with TemporaryDirectory() as directory:\n    path = Path(directory) / 'notes.txt'\n    with open(path, 'w', encoding='utf-8') as file:\n        file.write('Hello')\n    with open(path, 'r', encoding='utf-8') as file:\n        text = file.read()",
    commonMistakes: [
      bi("'w' replaces existing contents. Choose 'a' only when appending is intentional, and keep lesson writes inside the temporary directory.", "'w' mevcut içeriği değiştirir. Yalnızca sona eklemek amaçlandığında 'a' seçin; dersin yazmalarını geçici klasör içinde tutun."),
      bi("A virtual path is not permission to read a local computer file. This editor does not provide host filesystem access or persistent storage.", "Sanal yol, bilgisayardaki dosyayı okuma izni değildir. Bu editör bilgisayar dosya sistemi erişimi veya kalıcı depolama sunmaz."),
      bi("A closed file object cannot be read later. Keep reads inside with and keep the returned text if you need it afterward.", "Kapatılmış dosya nesnesi daha sonra okunamaz. Okumayı with içinde yapın; sonrasında gerekirse dönen metni saklayın."),
    ],
    prerequisites: ["python:exceptions:raising", "python:modules:structured-data", "python:modules:imports"],
    related: ["python:exceptions:handling", "python:advanced:context-managers", "str-splitlines"],
    keywords: ["file", "open", "with", "pathlib", "Path", "TemporaryDirectory", "encoding", "virtual filesystem", "dosya", "yol", "bağlam yöneticisi", "sanal dosya sistemi"],
    examples: [
      runnable("temporary-text-file", "Write and read one temporary text file", "Geçici metin dosyası yazın ve okuyun",
        "The outer with creates a private temporary directory. The first file block writes Hello and closes the handle. The second opens that file for reading. After the outer block, path.exists() is False because cleanup removed the file and directory.",
        "Dış with ayrı geçici klasör oluşturur. İlk dosya bloğu Hello yazar ve dosyayı kapatır. İkincisi bu dosyayı okumak için açar. Dış bloktan sonra temizleme dosyayla klasörü kaldırdığı için path.exists() False olur.",
        "from pathlib import Path\nfrom tempfile import TemporaryDirectory\n\nwith TemporaryDirectory() as directory:\n    path = Path(directory) / 'hello.txt'\n    with open(path, 'w', encoding='utf-8') as file:\n        file.write('Hello')\n    with open(path, 'r', encoding='utf-8') as file:\n        print(file.read())\nprint(path.exists())", "Hello\nFalse"),
      runnable("temporary-json-report", "Save, append, and read a small report", "Küçük raporu kaydedin, ekleyin ve okuyun",
        "JSON is written as text using mode w. Mode a then adds a newline without replacing the JSON. Reading and loading restores the dictionary, so its numeric count can be used in a calculation. Every path stays inside the temporary virtual directory.",
        "JSON, w kipiyle metin olarak yazılır. a kipi ardından JSON’ı değiştirmeden yeni satır ekler. Okuyup çözümlemek sözlüğü geri oluşturur; sayısal adet hesaplamada kullanılabilir. Her yol geçici sanal klasör içinde kalır.",
        "import json\nfrom pathlib import Path\nfrom tempfile import TemporaryDirectory\n\nwith TemporaryDirectory() as directory:\n    path = Path(directory) / 'report.json'\n    with open(path, 'w', encoding='utf-8') as file:\n        file.write(json.dumps({'count': 3}))\n    with open(path, 'a', encoding='utf-8') as file:\n        file.write('\\n')\n    with open(path, 'r', encoding='utf-8') as file:\n        report = json.loads(file.read())\n    print(path.name)\n    print(report['count'] * 2)", "report.json\n6"),
    
{
  "id": "missing-virtual-file",
  "title": {
    "en": "Handle a missing virtual path",
    "tr": "Eksik sanal yolu ele alma"
  },
  "explanation": {
    "en": "The path is deliberately absent inside an owned temporary virtual directory.",
    "tr": "Yol sahip olunan geçici sanal dizinde bilinçli olarak yoktur."
  },
  "code": "from pathlib import Path\nfrom tempfile import TemporaryDirectory\nwith TemporaryDirectory() as directory:\n    try:\n        (Path(directory) / \"missing.txt\").read_text(encoding=\"utf-8\")\n    except FileNotFoundError:\n        print(\"missing virtual file\")",
  "runtime": "pyodide",
  "executable": true,
  "executionScope": "browser",
  "expectedOutput": {
    "kind": "stdout",
    "value": "missing virtual file"
  }
}
],
    practice: {
      prompt: bi("Change the greeting to Merhaba and print the file contents. Keep both writes and reads inside the existing temporary directory and with blocks.", "Karşılamayı Merhaba yapıp dosya içeriğini yazdırın. Yazma ve okumayı mevcut geçici klasör ve with blokları içinde tutun."),
      hint: bi("Change the data written, not the path or the resource-management structure.", "Yolu veya kaynak yönetimi yapısını değil, yazılan veriyi değiştirin."),
      code: "from pathlib import Path\nfrom tempfile import TemporaryDirectory\nwith TemporaryDirectory() as directory:\n    path = Path(directory) / 'greeting.txt'\n    with open(path, 'w', encoding='utf-8') as file:\n        file.write('Hello')\n    with open(path, 'r', encoding='utf-8') as file:\n        print(file.read())",
      solution: "from pathlib import Path\nfrom tempfile import TemporaryDirectory\nwith TemporaryDirectory() as directory:\n    path = Path(directory) / 'greeting.txt'\n    with open(path, 'w', encoding='utf-8') as file:\n        file.write('Merhaba')\n    with open(path, 'r', encoding='utf-8') as file:\n        print(file.read())", expectedOutput: "Merhaba",
    },
  },
  {
    id: "python:oop:classes", technology: "python", category: "oop", slug: "classes-and-instances",
    type: "concept", difficulty: "intermediate", order: 1,
    title: bi("Classes, instances, and methods", "Sınıflar, örnekler ve metotlar"),
    summary: bi("Keep related state and behavior together, create independent objects, and follow self through a method call.", "İlişkili durumla davranışı bir arada tutun, bağımsız nesneler oluşturun ve metot çağrısında self’i izleyin."),
    what: bi(
      "A class defines a kind of object and its behavior. An instance is one particular object created from that class: Counter() creates one counter, and another Counter() creates another.\n\nAn attribute is a value accessed with a dot, such as counter.value. A method is a function defined on a class and called through an instance; it can read or change that instance's attributes.",
      "Sınıf, bir nesne türünü ve davranışını tanımlar. Örnek, o sınıftan oluşturulmuş belirli nesnedir: Counter() bir sayaç; başka Counter() başka sayaç oluşturur.\n\nNitelik, counter.value gibi noktayla erişilen değerdir. Metot, sınıfta tanımlanan ve örnek üzerinden çağrılan fonksiyondur; o örneğin niteliklerini okuyabilir veya değiştirebilir.",
    ),
    why: bi(
      "A few plain functions and dictionaries are often enough. A class becomes useful when several operations share a clear piece of state, such as a counter with its current value or a basket with its items.\n\nEach instance should own the state that must remain independent. Choosing a class does not automatically make a program better; its responsibility should be understandable.",
      "Çoğu zaman birkaç sade fonksiyon ve sözlük yeterlidir. Sayaç değeri veya sepet elemanları gibi açık bir durum parçasını birden çok işlem paylaştığında sınıf kullanışlı olur.\n\nHer örnek, bağımsız kalması gereken durumun sahibi olmalıdır. Sınıf seçmek programı kendiliğinden daha iyi yapmaz; sorumluluğu anlaşılır olmalıdır.",
    ),
    how: bi(
      "class Counter: starts a definition, with attributes and methods inside its indented body. Python calls __init__ after creating an instance to initialize it.\n\nself is the conventional first parameter of instance methods; it receives the particular object used in the call. counter.increment() therefore supplies counter as self automatically. self.value = start stores an instance attribute.\n\nPut a new mutable list in __init__ when each instance needs its own list; a list defined at class level would be shared. Use CapitalizedWords for class names and ordinary snake_case for method and attribute names.",
      "class Counter: tanımı başlatır; nitelik ve metotlar girintili gövdededir. Python örneği oluşturduktan sonra başlatmak için __init__ çağırır.\n\nself, örnek metotlarının geleneksel ilk parametresidir; çağrıda kullanılan belirli nesneyi alır. Bu nedenle counter.increment(), self için counter nesnesini otomatik verir. self.value = start örnek niteliği saklar.\n\nHer örneğin kendi listesi olacaksa yeni değiştirilebilir listeyi __init__ içinde oluşturun; sınıf seviyesinde tanımlanan liste paylaşılır. Sınıf adlarında CapitalizedWords, metot ve nitelik adlarında normal snake_case kullanın.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "members", title: bi("Read attributes and call methods", "Nitelikleri okuyun ve metotları çağırın"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "responsibility", title: bi("Give the class a clear responsibility", "Sınıfa açık sorumluluk verin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "own-state", title: bi("Let each instance own its state", "Her örnek kendi durumuna sahip olsun"), source: { field: "why", paragraphs: [1] }, kind: "note" },
        { id: "initialize", title: bi("Define and initialize the class", "Sınıfı tanımlayın ve başlatın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "self", title: bi("Follow the object supplied as self", "self olarak verilen nesneyi izleyin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "mutable-state", title: bi("Keep mutable state independent", "Değiştirilebilir durumu bağımsız tutun"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: "class Counter:\n    def __init__(self, start=0):\n        self.value = start\n\n    def increment(self):\n        self.value += 1\n\ncounter = Counter()\ncounter.increment()",
    commonMistakes: [
      bi("Forgetting self makes an instance method's parameter list disagree with its call. The object is passed automatically as the first argument.", "self’i unutmak, örnek metodunun parametre listesini çağrıyla uyuşmaz hale getirir. Nesne otomatik olarak ilk argüman verilir."),
      bi("Assigning value = start creates a local variable, not an instance attribute. Use self.value when state must survive the method call.", "value = start ataması örnek niteliği değil yerel değişken oluşturur. Durumun metot çağrısından sonra yaşaması gerekiyorsa self.value kullanın."),
      bi("__init__ initializes an existing new instance and must not return a different value. Keep independent mutable attributes inside this method.", "__init__ yeni oluşturulmuş örneği başlatır; farklı değer döndürmemelidir. Bağımsız değiştirilebilir nitelikleri bu metotta oluşturun."),
    ],
    prerequisites: ["python:files:virtual-files", "python:functions:defining", "python:functions:arguments", "python:functions:scope"],
    related: ["python:oop:composition-inheritance", "python:oop:dataclasses-properties", "python:list:references-copying"],
    keywords: ["class", "instance", "attribute", "method", "__init__", "self", "sınıf", "örnek", "nitelik", "metot"],
    examples: [
      runnable("independent-counters", "Create two independent counters", "İki bağımsız sayaç oluşturun",
        "Each call to Counter runs __init__ for a different object. first.increment() changes only first.value because self receives first. second.value remains 10.",
        "Her Counter çağrısı farklı nesne için __init__ çalıştırır. first.increment() yalnızca first.value değerini değiştirir; çünkü self, first nesnesini alır. second.value 10 kalır.",
        "class Counter:\n    def __init__(self, start=0):\n        self.value = start\n\n    def increment(self):\n        self.value = self.value + 1\n\nfirst = Counter()\nsecond = Counter(10)\nfirst.increment()\nprint(first.value)\nprint(second.value)", "1\n10"),
      runnable("independent-baskets", "Give each basket its own item list", "Her sepete kendi eleman listesini verin",
        "__init__ creates a new items list on each instance. add delegates to the already learned append operation. Adding tea to first does not change second.items because their lists are separate.",
        "__init__, her örnekte yeni items listesi oluşturur. add, önceden öğrenilen append işlemine işi aktarır. first içine tea eklemek second.items değerini değiştirmez; çünkü listeleri ayrıdır.",
        "class Basket:\n    def __init__(self):\n        self.items = []\n\n    def add(self, item):\n        self.items.append(item)\n\nfirst = Basket()\nsecond = Basket()\nfirst.add('tea')\nprint(first.items)\nprint(second.items)", "['tea']\n[]"),
    ],
    practice: {
      prompt: bi("Add a decrease method that reduces this counter by one, then call it twice. Keep the starting value 5.", "Bu sayacı bir azaltan decrease metodu ekleyip iki kez çağırın. Başlangıç değeri 5 kalsın."),
      hint: bi("The method needs self and changes self.value; calling it uses the instance followed by the method name.", "Metot self alır ve self.value değiştirir; çağrı örnek adı ve ardından metot adıyla yapılır."),
      code: "class Counter:\n    def __init__(self, start):\n        self.value = start\n\ncounter = Counter(5)\nprint(counter.value)",
      solution: "class Counter:\n    def __init__(self, start):\n        self.value = start\n\n    def decrease(self):\n        self.value = self.value - 1\n\ncounter = Counter(5)\ncounter.decrease()\ncounter.decrease()\nprint(counter.value)", expectedOutput: "3",
    },
  },
  {
    id: "python:oop:composition-inheritance", technology: "python", category: "oop", slug: "composition-and-inheritance",
    type: "concept", difficulty: "intermediate", order: 2,
    title: bi("Composition, inheritance, and shared behavior", "Bileşim, kalıtım ve ortak davranış"),
    summary: bi("Choose between objects that contain helpers and specialized classes, and use a common method contract.", "Yardımcı nesne içeren nesnelerle özelleşmiş sınıflar arasında seçim yapın; ortak metot koşulunu kullanın."),
    what: bi(
      "Composition means one object contains another and delegates work to it: a Report has a formatter.\n\nInheritance means one class specializes another: class FriendlyFormatter(Formatter) can reuse or replace Formatter's methods.\n\nPolymorphism means code can use the same operation, such as format(), on different objects as long as each provides the expected behavior. It does not require every object to inherit from one base class.",
      "Bileşim, bir nesnenin başka nesne içermesi ve işi ona aktarmasıdır: Report bir biçimleyiciye sahiptir.\n\nKalıtım, bir sınıfın diğerini özelleştirmesidir: class FriendlyFormatter(Formatter), Formatter metotlarını kullanabilir veya değiştirebilir.\n\nÇok biçimlilik, her nesne beklenen davranışı sunduğunda kodun farklı nesnelerde format() gibi aynı işlemi kullanabilmesidir. Her nesnenin tek temel sınıftan kalıtılmasını gerektirmez.",
    ),
    why: bi(
      "Composition lets you switch one helper without changing the containing object's role. Inheritance is suitable when the specialized object can genuinely be used wherever the base object is expected; it is not merely a shortcut for copying a few methods.\n\nA small shared method contract often keeps dependencies simpler than a deep inheritance tree. Custom exceptions are a useful inheritance case because callers can catch a named subtype of Exception.",
      "Bileşim, içeren nesnenin rolünü değiştirmeden yardımcısını değiştirmenizi sağlar. Kalıtım, özelleşmiş nesne temel nesnenin beklendiği yerde gerçekten kullanılabiliyorsa uygundur; birkaç metodu kopyalamak için kestirme değildir.\n\nKüçük ortak metot koşulu, bağımlılıkları çoğu zaman derin kalıtım ağacından daha sade tutar. Özel istisnalar yararlı kalıtım örneğidir; çünkü çağıran kod Exception’ın adlandırılmış alt türünü yakalayabilir.",
    ),
    how: bi(
      "Store a helper in self.formatter and call its format method. Define an override by writing a method of the same name in a subclass; super() can access inherited behavior when extension rather than replacement is needed.\n\nA leading underscore, such as _formatter, communicates an internal implementation convention; it is not access control or a security boundary.\n\nHere OrderError(Exception) defines a domain-specific exception with pass as its empty body. A handler for OrderError catches it precisely, while a handler for Exception also matches it because it is a subtype.",
      "Yardımcıyı self.formatter içinde saklayıp format metodunu çağırın. Alt sınıfta aynı adlı metot yazarak davranışı değiştirin; tamamen değiştirmek yerine genişletmek gerektiğinde super() kalıtılmış davranışa erişebilir.\n\n_formatter gibi baştaki alt çizgi, iç uygulama ayrıntısı geleneğini bildirir; erişim denetimi veya güvenlik sınırı değildir.\n\nBurada OrderError(Exception), boş gövdesi pass olan alana özgü istisna tanımlar. OrderError yakalayıcısı onu belirli olarak yakalar; alt tür olduğu için Exception yakalayıcısı da eşleşir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "specialize", title: bi("Specialize inherited behavior", "Kalıtılan davranışı özelleştirin"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "contract", title: bi("Use a shared operation across objects", "Nesnelerde ortak işlem kullanın"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "design", title: bi("Choose composition or inheritance deliberately", "Bileşim veya kalıtımı bilinçli seçin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "simple-contract", title: bi("Keep the shared contract small", "Ortak koşulu küçük tutun"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "delegate", title: bi("Delegate or override the work", "İşi aktarın veya davranışı değiştirin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "underscore", title: bi("An underscore is a convention", "Alt çizgi bir gelenektir"), source: { field: "how", paragraphs: [1] }, kind: "note" },
        { id: "exceptions", title: bi("Follow the custom exception hierarchy", "Özel istisna hiyerarşisini izleyin"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
      ],
    },
    syntax: "class Specialized(Base):\n    def operation(self):\n        return 'new behavior'\n\nclass Container:\n    def __init__(self, helper):\n        self.helper = helper\n\nclass OrderError(Exception):\n    pass",
    commonMistakes: [
      bi("An internal underscore is a convention, not private storage. Do not use it to protect secrets or enforce sandbox restrictions.", "İç kullanımı belirten alt çizgi gelenektir, özel depolama değildir. Sırları korumak veya yalıtım kısıtlarını uygulamak için kullanmayın."),
      bi("An override should honor the behavior callers expect. A different signature or incompatible return value can break interchangeable use.", "Değiştirilen metot, çağıranların beklediği davranışa uymalıdır. Farklı imza veya uyumsuz dönüş değeri, yerine kullanılabilmeyi bozabilir."),
      bi("Inheritance is not the only reuse tool. Prefer containing a helper when the relationship is has-a rather than is-a.", "Yeniden kullanımın tek aracı kalıtım değildir. İlişki bir türü olmak yerine bir şeye sahip olmaksa yardımcı nesne içermeyi tercih edin."),
    ],
    prerequisites: ["python:oop:classes", "python:exceptions:raising"],
    related: ["python:oop:dataclasses-properties", "python:functions:arguments", "python:exceptions:handling"],
    keywords: ["composition", "inheritance", "polymorphism", "encapsulation", "super", "custom exception", "bileşim", "kalıtım", "çok biçimlilik", "kapsülleme"],
    examples: [
      runnable("replaceable-formatter", "Compose a report with a replaceable formatter", "Raporu değiştirilebilir biçimleyiciyle birleştirin",
        "Report contains a formatter and knows only its format(text) method. FriendlyFormatter overrides the base implementation. The same render method works with both helpers, demonstrating composition and polymorphism together.",
        "Report bir biçimleyici içerir ve yalnızca onun format(text) metodunu bilir. FriendlyFormatter temel uygulamayı değiştirir. Aynı render metodu iki yardımcıyla da çalışarak bileşimle çok biçimliliği birlikte gösterir.",
        "class Formatter:\n    def format(self, text):\n        return text.upper()\n\nclass FriendlyFormatter(Formatter):\n    def format(self, text):\n        return 'Hello, ' + text\n\nclass Report:\n    def __init__(self, formatter):\n        self._formatter = formatter\n\n    def render(self, text):\n        return self._formatter.format(text)\n\nprint(Report(Formatter()).render('Ada'))\nprint(Report(FriendlyFormatter()).render('Ada'))", "ADA\nHello, Ada"),
      runnable("custom-order-error", "Catch a domain-specific exception", "Alana özgü istisnayı yakalayın",
        "OrderError inherits Exception's existing initialization and message behavior, so its own body can be pass. place_order raises that named type for an invalid count. The caller handles OrderError specifically and prints the supplied message.",
        "OrderError, Exception’ın mevcut başlatma ve mesaj davranışını kalıtır; kendi gövdesi pass olabilir. place_order, geçersiz adet için bu adlı türü üretir. Çağıran kod özellikle OrderError yakalayıp verilen mesajı yazdırır.",
        "class OrderError(Exception):\n    pass\n\ndef place_order(count):\n    if count <= 0:\n        raise OrderError('Order needs at least one item')\n    return count\n\ntry:\n    place_order(0)\nexcept OrderError as error:\n    print(str(error))", "Order needs at least one item"),
    ],
    practice: {
      prompt: bi("Create a ShoutFormatter subclass of Formatter that returns text.upper() + '!'. Pass it to Report and print the rendered result for 'ready'.", "Formatter sınıfından text.upper() + '!' döndüren bir ShoutFormatter alt sınıfı oluşturun. Bunu Report’a verip 'ready' için sonucu yazdırın."),
      hint: bi("Override format(self, text) in ShoutFormatter, then print Report(ShoutFormatter()).render('ready').", "ShoutFormatter içinde format(self, text) metodunu geçersiz kılın ve Report(ShoutFormatter()).render('ready') sonucunu yazdırın."),
      code: "class Formatter:\n    def format(self, text):\n        return text\n\nclass Report:\n    def __init__(self, formatter):\n        self._formatter = formatter\n\n    def render(self, text):\n        return self._formatter.format(text)\n\nprint(Report(Formatter()).render('ready'))",
      solution: "class Formatter:\n    def format(self, text):\n        return text\n\nclass ShoutFormatter(Formatter):\n    def format(self, text):\n        return text.upper() + '!'\n\nclass Report:\n    def __init__(self, formatter):\n        self._formatter = formatter\n\n    def render(self, text):\n        return self._formatter.format(text)\n\nprint(Report(ShoutFormatter()).render('ready'))",
      expectedOutput: "READY!",
    },
  },
  {
    id: "python:oop:dataclasses-properties", technology: "python", category: "oop", slug: "dataclasses-and-properties",
    type: "concept", difficulty: "intermediate", order: 3,
    title: bi("Properties, dataclasses, and special methods", "Özellikler, dataclass ve özel metotlar"),
    summary: bi("Expose calculated attributes, reduce repetitive record code, and define meaningful object display.", "Hesaplanan nitelikler sunun, tekrarlanan kayıt kodunu azaltın ve anlamlı nesne gösterimi tanımlayın."),
    what: bi(
      "A property looks like an attribute to a caller but computes its value through a method. @property marks a no-argument instance method for that access pattern.\n\nA dataclass is a class whose declared fields let the dataclasses library generate routine code such as __init__ and equality.\n\nSpecial methods have double underscores on both sides; Python calls them for operations such as str(object), which uses __str__.",
      "Özellik, çağıran koda nitelik gibi görünür; ama değerini metotla hesaplar. @property, bu erişim düzeni için ek argüman almayan örnek metodunu işaretler.\n\nDataclass, bildirilen alanları sayesinde dataclasses kütüphanesinin __init__ ve eşitlik gibi rutin kodu oluşturduğu sınıftır.\n\nÖzel metotların iki yanında çift alt çizgi vardır; Python bunları __str__ kullanan str(object) gibi işlemler için çağırır.",
    ),
    why: bi(
      "A calculated property avoids storing two values that must always agree, such as width, height, and a separately maintained area. Dataclasses reduce boilerplate for data-centered objects while leaving room for ordinary methods.\n\nA clear string representation makes reports readable without exposing a default memory-address display. These tools solve specific repetition and consistency problems; they do not replace understanding classes.",
      "Hesaplanan özellik; genişlik, yükseklik ve ayrıca güncel tutulması gereken alan gibi sürekli uyumlu olması gereken değerleri tekrar saklamayı önler. Dataclass veri odaklı nesnelerde rutin kodu azaltırken normal metotlara alan bırakır.\n\nAçık metin gösterimi, varsayılan bellek adresli gösterim yerine raporları okunabilir yapar. Bu araçlar belirli tekrar ve tutarlılık sorunlarını çözer; sınıfları anlamanın yerini almaz.",
    ),
    how: bi("Use @property directly above a method and read rectangle.area without parentheses. Here the property has no setter, so callers update width and height rather than assigning area.\n\n@dataclass is another decorator: the @ line applies a library transformation when the class is defined; writing your own decorators comes later. A field annotation such as name: str tells tools its intended type; it does not automatically reject every wrong runtime value.\n\nfield(default_factory=list) creates a separate list per instance instead of a shared mutable default.\n\n__str__ must return a string. Do not add double underscores to arbitrary method names; use the protocols Python actually defines. frozen=True rejects ordinary field assignment but is shallow: a mutable field may still mutate. Equality and hashing need compatible field values; frozen does not guarantee every possible field is hashable. Prefer immutable fields for dictionary keys.","@property ifadesini doğrudan metodun üstüne koyun; rectangle.area değerini parantezsiz okuyun. Buradaki özelliğin atama metodu yoktur; çağıranlar area atamak yerine width ve height günceller.\n\n@dataclass başka bir dekoratördür: @ satırı, sınıf tanımlanırken kütüphane dönüşümünü uygular; kendi dekoratörlerinizi yazmak daha sonra gelir. name: str gibi alan tür açıklaması, araçlara amaçlanan türü bildirir; yanlış her çalışma zamanı değerini otomatik reddetmez.\n\nfield(default_factory=list), paylaşılan değiştirilebilir varsayılan yerine her örneğe ayrı liste oluşturur.\n\n__str__ metin döndürmelidir. Rastgele metotlara çift alt çizgi eklemeyin; Python’ın gerçekten tanımladığı protokolleri kullanın. frozen=True normal alan atamasını reddeder ama yüzeyseldir; değişebilir alan yine değişebilir. Eşitlik ve hash uyumlu alan ister; frozen her alanın hashlenebildiğini garantilemez. Sözlük anahtarında değişmez alan seçin."),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "dataclass", title: bi("Generate routine data-object behavior", "Veri nesnesinin rutin davranışını oluşturun"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "protocols", title: bi("Use Python’s defined special methods", "Python’ın tanımlı özel metotlarını kullanın"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "consistency", title: bi("Avoid storing values that must agree", "Uyumlu kalması gereken değerleri tekrar saklamayın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "representation", title: bi("Keep the representation readable", "Gösterimi okunabilir tutun"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "property", title: bi("Read a calculated property", "Hesaplanan özelliği okuyun"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "decoration", title: bi("Understand the dataclass transformation", "Dataclass dönüşümünü anlayın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "factory", title: bi("Create a fresh default for every instance", "Her örnek için yeni varsayılan oluşturun"), source: { field: "how", paragraphs: [2] }, kind: "note" },
        { id: "str", title: bi("Return a string from __str__", "__str__ içinden metin döndürün"), source: { field: "how", paragraphs: [3] }, kind: "explanation" },
      ],
    },
    syntax: "@property\ndef calculated(self):\n    return expression\n\n@dataclass\nclass Record:\n    name: str\n    items: list = field(default_factory=list)\n\ndef __str__(self):\n    return 'Readable text'",
    commonMistakes: [
      bi("A property is read as rectangle.area, not rectangle.area(). The latter tries to call its calculated result.", "Özellik rectangle.area olarak okunur, rectangle.area() olarak değil. İkincisi hesaplanmış sonucu çağırmaya çalışır."),
      bi("Type annotations document intent and support tooling; dataclasses do not turn them into automatic runtime validation.", "Tür açıklamaları amacı belgeler ve araçları destekler; dataclass bunları otomatik çalışma zamanı doğrulamasına dönüştürmez."),
      bi("Mutable defaults need a factory that creates a fresh value per instance. Sharing one default list makes independent records unexpectedly affect each other.", "Değiştirilebilir varsayılanlar, her örneğe yeni değer oluşturan fabrika ister. Tek varsayılan listeyi paylaşmak bağımsız kayıtların beklenmedik şekilde birbirini etkilemesine yol açar."),
    ],
    prerequisites: ["python:oop:composition-inheritance", "python:modules:imports", "python:list:references-copying", "python:functions:arguments"],
    related: ["python:advanced:typing", "python:advanced:closures-decorators", "python:oop:classes"],
    keywords: ["property", "dataclass", "special method", "dunder", "__str__", "default_factory", "özellik", "özel metot", "tür açıklaması"],
    examples: [
      runnable("calculated-area", "Read a calculated property", "Hesaplanan özelliği okuyun",
        "The area method is accessed as a property, so it multiplies the current dimensions whenever read. Updating width changes the next area result without manually synchronizing another stored value.",
        "area metoduna özellik olarak erişilir; her okumada güncel ölçüleri çarpar. width güncellenince ayrı saklanan değeri elle eşitlemeden sonraki alan sonucu değişir.",
        "class Rectangle:\n    def __init__(self, width, height):\n        self.width = width\n        self.height = height\n\n    @property\n    def area(self):\n        return self.width * self.height\n\nrectangle = Rectangle(4, 3)\nprint(rectangle.area)\nrectangle.width = 5\nprint(rectangle.area)", "12\n15"),
      runnable("dataclass-owned-items", "Create independent data records", "Bağımsız veri kayıtları oluşturun",
        "dataclass generates initialization for name and items. default_factory calls list separately for each record. __str__ controls print(first)'s readable text; the second record's empty items list confirms there is no shared default.",
        "dataclass, name ve items için başlatma kodu oluşturur. default_factory her kayıt için list’i ayrı çağırır. __str__, print(first) çağrısının okunabilir metnini belirler; ikinci kaydın boş items listesi ortak varsayılan olmadığını doğrular.",
        "from dataclasses import dataclass, field\n\n@dataclass\nclass Basket:\n    name: str\n    items: list = field(default_factory=list)\n\n    def __str__(self):\n        return f'{self.name}: {len(self.items)} items'\n\nfirst = Basket('Ada')\nsecond = Basket('Can')\nfirst.items.append('tea')\nprint(first)\nprint(second.items)\nprint(Basket('Can') == second)", "Ada: 1 items\n[]\nTrue"),
    
{
  "id": "frozen-value",
  "title": {
    "en": "Frozen value and hash contract",
    "tr": "Donmuş değer ve hash sözleşmesi"
  },
  "explanation": {
    "en": "Only immutable fields form this value key; no numerical hash value is asserted.",
    "tr": "Bu değer anahtarını yalnız değişmez alan oluşturur; sayısal hash değeri varsayılmaz."
  },
  "code": "from dataclasses import dataclass, FrozenInstanceError\n@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int\npoint = Point(2, 3)\nprint({point: \"known\"}[Point(2, 3)])\ntry:\n    point.x = 9\nexcept FrozenInstanceError:\n    print(\"frozen\")",
  "runtime": "pyodide",
  "executable": true,
  "executionScope": "browser",
  "expectedOutput": {
    "kind": "stdout",
    "value": "known\nfrozen"
  }
}
],
  },
];
