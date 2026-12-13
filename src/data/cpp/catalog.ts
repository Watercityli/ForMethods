import { bi, type Bilingual, type ReferenceEntry } from "@/lib/reference";

const none = bi(
  "This operation does not invalidate iterators or references.",
  "Bu işlem iterator veya reference geçerliliğini bozmaz.",
);
const constant = bi("O(1).", "O(1).");
const linear = bi(
  "O(n), where n is the number of elements.",
  "O(n); n, eleman sayısıdır.",
);
const vectorInsert = bi(
  "Reallocation invalidates all iterators, pointers and references. Otherwise, positions at or after the insertion, including end(), are invalidated.",
  "Yeniden bellek ayırma tüm iterator, pointer ve reference değerlerini geçersiz kılar. Aksi halde ekleme noktası ve sonrası, end() dahil, geçersiz olur.",
);
const vectorErase = bi(
  "Iterators and references at or after the erased position are invalidated, including the old end().",
  "Silinen konumdaki ve sonrasındaki iterator ve reference değerleri, eski end() dahil, geçersiz olur.",
);
const stringMutation = bi(
  "String modifications can invalidate pointers, references and iterators. Reacquire them after editing; do not rely on spare capacity to preserve them.",
  "String değişiklikleri pointer, reference ve iterator değerlerini geçersiz kılabilir. Düzenlemeden sonra yeniden alın; boş kapasiteye güvenmeyin.",
);
const entries: ReferenceEntry[] = [];
type Spec = {
  name: string;
  signature: string;
  summary: Bilingual;
  body: string;
  output: string;
  gotchas: Bilingual;
  complexity?: Bilingual;
  invalidation?: Bilingual;
  usage?: Bilingual;
  since?: string;
  aliases?: string[];
  mutates?: boolean;
  related?: string[];
};
function add(category: string, setup: string, spec: Spec) {
  const header =
    category === "algorithms"
      ? "algorithm"
      : category === "priority_queue"
        ? "queue"
        : category;
  const slug = spec.name === "operator[]" ? "operator-subscript" : spec.name;
  const sourceSection =
    category === "algorithms"
      ? "algorithms"
      : category === "string"
        ? "string.classes"
        : ["stack", "queue", "priority_queue"].includes(category)
          ? "container.adaptors"
          : category.startsWith("unordered")
            ? "unord.req"
            : ["map", "set"].includes(category)
              ? "associative.reqmts"
              : category;
  entries.push({
    id: `cpp:${category}:${slug}`,
    language: "cpp",
    category,
    slug,
    name: spec.name,
    title:
      category === "algorithms"
        ? `std::${spec.name}`
        : `std::${category}::${spec.name}`,
    kind:
      category === "algorithms"
        ? "algorithm"
        : spec.name === "operator[]"
          ? "operator"
          : "member",
    header: `<${header}>`,
    signature: spec.signature,
    since: spec.since ?? (category.startsWith("unordered") ? "C++11" : "C++98"),
    summary: spec.summary,
    usage: spec.usage ?? spec.summary,
    gotchas: spec.gotchas,
    complexity: spec.complexity ?? constant,
    invalidation: spec.invalidation ?? none,
    mutates: spec.mutates ?? false,
    code: `#include <iostream>\n#include <${header}>\n${category === "algorithms" ? "#include <vector>\n" : ""}using namespace std;\n\nint main() {\n    ${setup}\n    ${spec.body.replaceAll("\n", "\n    ")}\n}\n`,
    output: spec.output,
    aliases: spec.aliases ?? [],
    related: spec.related ?? [],
    source: `https://timsong-cpp.github.io/cppwp/n4861/${sourceSection}`,
  });
}
const emptyGuard = bi(
  "The container must not be empty. Accessing an element of an empty container is undefined behavior in C++20.",
  "Container boş olmamalıdır. Boş container içindeki bir elemana erişmek C++20'de tanımsız davranıştır.",
);
const popGuard = bi(
  "Check empty() first. Popping an empty container is undefined behavior in C++20. pop does not return the removed value.",
  "Önce empty() ile kontrol edin. Boş container üzerinden silme C++20'de tanımsız davranıştır. pop silinen değeri döndürmez.",
);
const sizes: Spec[] = [
  {
    name: "size",
    signature: "size_type size() const",
    summary: bi("Read the number of elements.", "Eleman sayısını öğrenin."),
    body: "cout << values.size();",
    output: "3",
    gotchas: bi(
      "size_type is unsigned. Do not subtract one from size() when empty.",
      "size_type işaretsizdir. Boşken size() değerinden bir çıkarmayın.",
    ),
  },
  {
    name: "empty",
    signature: "bool empty() const",
    summary: bi(
      "Check whether there are no elements.",
      "Hiç eleman olup olmadığını kontrol edin.",
    ),
    body: "cout << boolalpha << values.empty();",
    output: "false",
    gotchas: bi(
      "empty() tests the container; it does not clear it.",
      "empty() yalnızca kontrol eder; container'ı temizlemez.",
    ),
  },
];
for (const category of ["vector", "deque"]) {
  const setup = `${category}<int> values = {10, 20, 30};`;
  const deque = category === "deque";
  const insertion = deque
    ? bi(
        "Inserting at either end invalidates all iterators but preserves references to existing elements. Middle insertion invalidates both.",
        "Uçlara ekleme tüm iterator değerlerini geçersiz kılar; mevcut elemanların reference değerleri korunur. Ortaya ekleme ikisini de geçersiz kılar.",
      )
    : vectorInsert;
  const deletion = deque
    ? bi(
        "Middle erasure invalidates all iterators and references. Removing an endpoint invalidates the erased elements; removing the last element also invalidates end().",
        "Ortadan silme tüm iterator ve reference değerlerini geçersiz kılar. Uçtan silme silinen elemanları etkiler; son elemanın silinmesi end() değerini de geçersiz kılar.",
      )
    : vectorErase;
  const specs: Spec[] = [
    ...sizes,
    {
      name: "push_back",
      signature: "void push_back(const T& value)",
      summary: bi("Add an element to the end.", "Sona bir eleman ekleyin."),
      body: "values.push_back(40);\ncout << values.back();",
      output: "40",
      mutates: true,
      invalidation: insertion,
      complexity: deque
        ? constant
        : bi(
            "Amortized O(1); O(n) when storage must grow.",
            "Amortize O(1); belleğin büyümesi gerektiğinde O(n).",
          ),
      gotchas: bi(
        "push_back returns void. Use back() to access the new element.",
        "push_back void döndürür. Yeni elemana back() ile erişin.",
      ),
      aliases: [
        "add item to vector",
        "vektöre eleman ekle",
        "append",
        "sona ekle",
      ],
    },
    {
      name: "pop_back",
      signature: "void pop_back()",
      summary: bi("Remove the last element.", "Son elemanı silin."),
      body: "values.pop_back();\ncout << values.back();",
      output: "20",
      mutates: true,
      invalidation: deletion,
      gotchas: popGuard,
    },
    {
      name: "front",
      signature: "reference front()",
      summary: bi("Access the first element.", "İlk elemana erişin."),
      body: "cout << values.front();",
      output: "10",
      gotchas: emptyGuard,
    },
    {
      name: "back",
      signature: "reference back()",
      summary: bi("Access the last element.", "Son elemana erişin."),
      body: "cout << values.back();",
      output: "30",
      gotchas: emptyGuard,
    },
    {
      name: "insert",
      signature: "iterator insert(const_iterator position, const T& value)",
      summary: bi(
        "Insert before a chosen position.",
        "Seçilen konumun önüne eleman ekleyin.",
      ),
      body: "auto position = values.insert(values.begin() + 1, 15);\ncout << *position;",
      output: "15",
      mutates: true,
      invalidation: insertion,
      complexity: linear,
      gotchas: bi(
        "The position must belong to this container; end() is allowed. Use the returned iterator after insertion.",
        "Konum bu container'a ait olmalıdır; end() kullanılabilir. Eklemeden sonra dönen iterator değerini kullanın.",
      ),
    },
    {
      name: "erase",
      signature: "iterator erase(const_iterator position)",
      summary: bi(
        "Remove an element and return the following position.",
        "Bir elemanı silip sonraki konumu alın.",
      ),
      body: "auto next = values.erase(values.begin());\ncout << *next;",
      output: "20",
      mutates: true,
      invalidation: deletion,
      complexity: linear,
      gotchas: bi(
        "Do not erase end(). The returned iterator may itself equal end(); check before dereferencing.",
        "end() silinemez. Dönen iterator end() olabilir; erişmeden önce kontrol edin.",
      ),
    },
  ];
  if (deque)
    specs.push(
      {
        name: "push_front",
        signature: "void push_front(const T& value)",
        summary: bi(
          "Add an element at the front without shifting every value.",
          "Tüm değerleri kaydırmadan başa eleman ekleyin.",
        ),
        body: "values.push_front(5);\ncout << values.front();",
        output: "5",
        mutates: true,
        invalidation: insertion,
        gotchas: bi(
          "A deque is not contiguous storage; do not treat its elements as one C array.",
          "deque bellekte kesintisiz değildir; elemanlarını tek bir C dizisi gibi kullanmayın.",
        ),
      },
      {
        name: "pop_front",
        signature: "void pop_front()",
        summary: bi("Remove the first element.", "İlk elemanı silin."),
        body: "values.pop_front();\ncout << values.front();",
        output: "20",
        mutates: true,
        invalidation: deletion,
        gotchas: popGuard,
      },
    );
  else
    specs.push(
      {
        name: "emplace_back",
        signature: "reference emplace_back(Args&&... args)",
        summary: bi(
          "Construct an element at the end from its constructor arguments.",
          "Constructor argümanlarıyla sonda bir eleman oluşturun.",
        ),
        body: "int& item = values.emplace_back(40);\ncout << item;",
        output: "40",
        since: "C++17 (reference return); C++11 (API)",
        mutates: true,
        invalidation: insertion,
        complexity: bi(
          "Amortized O(1); O(n) with reallocation.",
          "Amortize O(1); yeniden bellek ayırmada O(n).",
        ),
        gotchas: bi(
          "Not automatically faster than push_back. The returned reference can become invalid after later growth.",
          "Her zaman push_back'ten hızlı değildir. Dönen reference sonraki büyümede geçersiz olabilir.",
        ),
      },
      {
        name: "clear",
        signature: "void clear()",
        summary: bi(
          "Destroy all elements while retaining capacity.",
          "Kapasiteyi koruyarak tüm elemanları silin.",
        ),
        body: "values.clear();\ncout << values.size();",
        output: "0",
        mutates: true,
        complexity: linear,
        invalidation: vectorErase,
        gotchas: bi(
          "clear does not release the allocated capacity.",
          "clear ayrılmış kapasiteyi serbest bırakmaz.",
        ),
      },
      {
        name: "capacity",
        signature: "size_type capacity() const",
        summary: bi(
          "Read how many elements fit without reallocating.",
          "Yeniden bellek ayırmadan kaç elemanın sığdığını öğrenin.",
        ),
        body: "cout << boolalpha << (values.capacity() >= values.size());",
        output: "true",
        gotchas: bi(
          "The growth factor is not specified. capacity is not the number of accessible elements.",
          "Büyüme katsayısı standart tarafından belirlenmez. capacity erişilebilir eleman sayısı değildir.",
        ),
      },
      {
        name: "reserve",
        signature: "void reserve(size_type new_capacity)",
        summary: bi(
          "Request capacity for a known future number of elements.",
          "Beklenen eleman sayısı için önceden kapasite ayırın.",
        ),
        body: "values.reserve(100);\ncout << values.size();",
        output: "3",
        mutates: true,
        complexity: linear,
        invalidation: bi(
          "All iterators and references are invalidated only if new_capacity exceeds the old capacity.",
          "Yalnızca new_capacity eski kapasiteyi aşarsa tüm iterator ve reference değerleri geçersiz olur.",
        ),
        gotchas: bi(
          "reserve does not change size. Writing values[99] here would be undefined behavior.",
          "reserve size değerini değiştirmez. Bu örnekte values[99] yazmak tanımsız davranış olur.",
        ),
      },
      {
        name: "resize",
        signature: "void resize(size_type count)",
        summary: bi(
          "Change the number of elements, adding default-inserted values or removing the tail.",
          "Varsayılan eleman ekleyerek veya sondan silerek eleman sayısını değiştirin.",
        ),
        body: "values.resize(5);\ncout << values.back();",
        output: "0",
        mutates: true,
        complexity: linear,
        invalidation: bi(
          "Growth follows vector insertion rules; shrinkage invalidates removed elements and end(). Capacity is not reduced.",
          "Büyümede vector ekleme kuralları geçerlidir; küçülme silinen elemanları ve end() değerini geçersiz kılar. Kapasite azalmaz.",
        ),
        gotchas: bi(
          "resize adds actual elements; reserve only allocates storage.",
          "resize gerçek eleman ekler; reserve yalnızca bellek ayırır.",
        ),
      },
      {
        name: "at",
        signature: "reference at(size_type position)",
        summary: bi(
          "Access an element with bounds checking.",
          "Sınır kontrolü yaparak elemana erişin.",
        ),
        body: "cout << values.at(1);",
        output: "20",
        gotchas: bi(
          "Throws std::out_of_range if position >= size(). Indexing starts at zero.",
          "position >= size() ise std::out_of_range fırlatır. İndeksler sıfırdan başlar.",
        ),
      },
      {
        name: "operator[]",
        signature: "reference operator[](size_type position)",
        summary: bi(
          "Access an element without a bounds check.",
          "Sınır kontrolü olmadan elemana erişin.",
        ),
        body: "cout << values[1];",
        output: "20",
        gotchas: bi(
          "position must be smaller than size(). Otherwise behavior is undefined in C++20; prefer at() for checked access.",
          "position size() değerinden küçük olmalıdır. Aksi C++20'de tanımsız davranıştır; kontrol için at() kullanın.",
        ),
      },
      {
        name: "data",
        signature: "T* data()",
        summary: bi(
          "Get a pointer to the contiguous element storage.",
          "Kesintisiz eleman belleğine pointer alın.",
        ),
        body: "cout << values.data()[1];",
        output: "20",
        since: "C++11",
        gotchas: bi(
          "The pointer is borrowed; do not delete it. An empty vector gives no dereferenceable element. vector<bool> is a special case without this API.",
          "Pointer ödünçtür; delete uygulamayın. Boş vector'de erişilebilir eleman yoktur. vector<bool> bu API'yi sunmayan özel bir durumdur.",
        ),
      },
      {
        name: "begin",
        signature: "iterator begin()",
        summary: bi(
          "Get an iterator to the first element.",
          "İlk elemana iterator alın.",
        ),
        body: "cout << *values.begin();",
        output: "10",
        gotchas: bi(
          "For an empty vector, begin() equals end() and cannot be dereferenced.",
          "Boş vector'de begin() end() değerine eşittir ve erişim için kullanılamaz.",
        ),
      },
      {
        name: "end",
        signature: "iterator end()",
        summary: bi(
          "Get the position just after the last element.",
          "Son elemanın hemen sonrasındaki konumu alın.",
        ),
        body: "cout << (values.end() - values.begin());",
        output: "3",
        gotchas: bi(
          "end() is a boundary, never an element. Do not dereference it.",
          "end() bir sınırdır, eleman değildir. Dereference etmeyin.",
        ),
      },
    );
  specs.forEach((spec) => add(category, setup, spec));
}

const stringSpecs: Spec[] = [
  ...sizes,
  {
    name: "length",
    signature: "size_type length() const",
    summary: bi(
      "Read the number of char units, exactly like size().",
      "size() gibi char birimi sayısını alın.",
    ),
    body: "cout << values.length();",
    output: "3",
    gotchas: bi(
      "UTF-8 characters may use multiple bytes. This is not a Unicode character count.",
      "UTF-8 karakterleri birden fazla bayt kullanabilir. Bu bir Unicode karakter sayımı değildir.",
    ),
  },
  {
    name: "append",
    signature: "string& append(const string& text)",
    summary: bi("Add text at the end.", "Metnin sonuna yazı ekleyin."),
    body: 'values.append("def");\ncout << values;',
    output: "abcdef",
    mutates: true,
    gotchas: bi(
      "append changes the original string and returns a reference to it.",
      "append asıl string'i değiştirir ve ona reference döndürür.",
    ),
  },
  {
    name: "push_back",
    signature: "void push_back(char ch)",
    summary: bi("Append one character.", "Sona tek bir karakter ekleyin."),
    body: "values.push_back('d');\ncout << values;",
    output: "abcd",
    mutates: true,
    gotchas: bi(
      "Use a char in single quotes; use append for a string.",
      "Tek tırnak içinde char kullanın; string eklemek için append kullanın.",
    ),
  },
  {
    name: "pop_back",
    signature: "void pop_back()",
    summary: bi("Remove the final character.", "Son karakteri silin."),
    body: "values.pop_back();\ncout << values;",
    output: "ab",
    since: "C++11",
    mutates: true,
    gotchas: popGuard,
  },
  {
    name: "insert",
    signature: "string& insert(size_type position, const string& text)",
    summary: bi(
      "Insert text before an index.",
      "Bir indeksin önüne metin ekleyin.",
    ),
    body: 'values.insert(1, "XY");\ncout << values;',
    output: "aXYbc",
    mutates: true,
    gotchas: bi(
      "position may equal size(), but a larger position throws std::out_of_range.",
      "position size() değerine eşit olabilir; daha büyükse std::out_of_range fırlatır.",
    ),
  },
  {
    name: "erase",
    signature: "string& erase(size_type position = 0, size_type count = npos)",
    summary: bi("Remove a section of text.", "Metnin bir bölümünü silin."),
    body: "values.erase(1, 1);\ncout << values;",
    output: "ac",
    mutates: true,
    gotchas: bi(
      "The second argument is a count, not an ending index. position > size() throws.",
      "İkinci argüman bitiş indeksi değil, adettir. position > size() hata fırlatır.",
    ),
  },
  {
    name: "replace",
    signature:
      "string& replace(size_type position, size_type count, const string& text)",
    summary: bi(
      "Replace a selected section with new text.",
      "Seçilen bölümü yeni metinle değiştirin.",
    ),
    body: 'values.replace(1, 1, "XY");\ncout << values;',
    output: "aXYc",
    mutates: true,
    gotchas: bi(
      "This replaces a position range, not all matching substrings.",
      "Bu işlem tüm eşleşmeleri değil, belirli konumdaki bölümü değiştirir.",
    ),
  },
  {
    name: "find",
    signature:
      "size_type find(const string& text, size_type position = 0) const",
    summary: bi(
      "Find the first matching substring.",
      "İlk eşleşen alt metni bulun.",
    ),
    body: 'auto pos = values.find("b");\nif (pos != string::npos) cout << pos;',
    output: "1",
    gotchas: bi(
      "No match returns string::npos, not -1 in a signed integer. Position zero is a valid match.",
      "Eşleşme yoksa işaretli -1 yerine string::npos döner. Sıfır geçerli bir eşleşme konumudur.",
    ),
    aliases: ["find text", "metin bul", "find item"],
  },
  {
    name: "rfind",
    signature:
      "size_type rfind(const string& text, size_type position = npos) const",
    summary: bi(
      "Search backwards for a substring.",
      "Alt metni sondan başlayarak arayın.",
    ),
    body: 'cout << values.rfind("a");',
    output: "0",
    gotchas: bi(
      "The result is still an index counted from the start, or npos if absent.",
      "Sonuç yine baştan sayılan bir indekstir; bulunamazsa npos döner.",
    ),
  },
  {
    name: "substr",
    signature:
      "string substr(size_type position = 0, size_type count = npos) const",
    summary: bi(
      "Copy a portion into a new string.",
      "Bir bölümü yeni string'e kopyalayın.",
    ),
    body: "cout << values.substr(1, 2);",
    output: "bc",
    complexity: bi(
      "O(k) for k copied characters.",
      "Kopyalanan k karakter için O(k).",
    ),
    gotchas: bi(
      "This allocates a separate string; it is not a view. position > size() throws.",
      "Ayrı bir string oluşturur; view değildir. position > size() hata fırlatır.",
    ),
  },
  {
    name: "compare",
    signature: "int compare(const string& text) const",
    summary: bi(
      "Compare strings lexicographically.",
      "String değerlerini sözlük sırasıyla karşılaştırın.",
    ),
    body: 'cout << boolalpha << (values.compare("abd") < 0);',
    output: "true",
    complexity: linear,
    gotchas: bi(
      "Check the sign, not an exact value of -1 or 1. This is not locale-aware natural-language collation.",
      "Tam -1 veya 1 yerine işareti kontrol edin. Bu işlem dile özgü doğal sıralama yapmaz.",
    ),
  },
  {
    name: "clear",
    signature: "void clear()",
    summary: bi("Remove all characters.", "Tüm karakterleri silin."),
    body: "values.clear();\ncout << values.size();",
    output: "0",
    mutates: true,
    gotchas: bi(
      "Do not assume clear releases allocated memory.",
      "clear işleminin ayrılan belleği serbest bıraktığını varsaymayın.",
    ),
  },
  {
    name: "at",
    signature: "char& at(size_type position)",
    summary: bi(
      "Access a character with bounds checking.",
      "Sınır kontrolüyle bir karaktere erişin.",
    ),
    body: "cout << values.at(1);",
    output: "b",
    gotchas: bi(
      "position >= size() throws std::out_of_range.",
      "position >= size() ise std::out_of_range fırlatır.",
    ),
  },
  {
    name: "operator[]",
    signature: "char& operator[](size_type position)",
    summary: bi(
      "Access a character without throwing for bounds errors.",
      "Sınır hatalarında exception kontrolü olmadan karaktere erişin.",
    ),
    body: "cout << values[1];",
    output: "b",
    gotchas: bi(
      "Use position < size() for characters. At size() the null terminator may be read but must not be changed to a non-null value; beyond size() is undefined behavior.",
      "Karakterler için position < size() olmalıdır. size() konumunda null sonlandırıcı okunabilir ama null dışı değer yazılamaz; daha ötesi tanımsız davranıştır.",
    ),
  },
  ...["front", "back"].map(
    (name): Spec => ({
      name,
      signature: `char& ${name}()`,
      summary: bi(
        `Access the ${name === "front" ? "first" : "last"} character.`,
        `${name === "front" ? "İlk" : "Son"} karaktere erişin.`,
      ),
      body: `cout << values.${name}();`,
      output: name === "front" ? "a" : "c",
      since: "C++11",
      gotchas: emptyGuard,
    }),
  ),
  {
    name: "c_str",
    signature: "const char* c_str() const",
    summary: bi(
      "Get null-terminated text for a C-style API.",
      "C tarzı API için null ile biten metin alın.",
    ),
    body: "cout << values.c_str();",
    output: "abc",
    gotchas: bi(
      "Do not write through or delete this pointer. Embedded null characters truncate C-style interpretation.",
      "Bu pointer üzerinden yazmayın veya delete uygulamayın. Aradaki null karakterler C tarzı okumayı erken bitirir.",
    ),
  },
  {
    name: "data",
    signature: "char* data()",
    summary: bi(
      "Access the string's contiguous character storage.",
      "String'in kesintisiz karakter belleğine erişin.",
    ),
    body: "values.data()[0] = 'A';\ncout << values;",
    output: "Abc",
    since: "C++17 (mutable overload)",
    mutates: true,
    invalidation: none,
    complexity: constant,
    gotchas: bi(
      "You may edit existing characters but must preserve the null terminator at size(). Growing the string can invalidate the pointer.",
      "Mevcut karakterleri değiştirebilirsiniz; size() konumundaki null korunmalıdır. String'in büyümesi pointer'ı geçersiz kılabilir.",
    ),
  },
];
for (const spec of stringSpecs)
  add("string", 'string values = "abc";', {
    ...spec,
    complexity:
      spec.complexity ??
      (["find", "rfind"].includes(spec.name)
        ? bi(
            "Worst-case O(n × m), for text length n and pattern length m, through the C++20 string_view search contract.",
            "C++20 string_view arama koşuluna göre, n metin uzunluğu ve m aranan metin uzunluğu için en kötü O(n × m).",
          )
        : [
              "append",
              "push_back",
              "insert",
              "erase",
              "replace",
              "pop_back",
              "clear",
              "find",
              "rfind",
            ].includes(spec.name)
          ? bi(
              "C++20 does not specify a complexity bound for this string operation. Search and edits can scan or move characters; avoid assuming constant time.",
              "C++20 bu string işlemi için karmaşıklık sınırı belirtmez. Arama ve düzenleme karakterleri tarayabilir veya taşıyabilir; sabit süre varsaymayın.",
            )
          : constant),
    invalidation: spec.invalidation ?? (spec.mutates ? stringMutation : none),
  });

for (const category of ["map", "unordered_map", "set", "unordered_set"]) {
  const map = category.endsWith("map");
  const unordered = category.startsWith("unordered");
  const lookup = unordered
    ? bi(
        "Average O(1), worst O(n). Hashing and key comparison costs are additional.",
        "Ortalama O(1), en kötü O(n). Hash ve anahtar karşılaştırma maliyetleri ayrıca değerlendirilir.",
      )
    : bi("O(log n) key comparisons.", "O(log n) anahtar karşılaştırması.");
  const insertion = unordered
    ? bi(
        "Insertion may rehash and invalidate all iterators. References and pointers to existing elements remain valid.",
        "Ekleme rehash yaparak tüm iterator değerlerini geçersiz kılabilir. Mevcut elemanların reference ve pointer değerleri korunur.",
      )
    : none;
  const setup = map
    ? `${category}<int, int> values = {{1, 10}, {2, 20}, {3, 30}};`
    : `${category}<int> values = {1, 2, 3};`;
  const specs: Spec[] = [
    ...sizes,
    {
      name: "insert",
      signature: "pair<iterator, bool> insert(const value_type& value)",
      summary: bi(
        "Insert a unique key; report whether insertion happened.",
        "Benzersiz anahtar ekleyip eklenme sonucunu alın.",
      ),
      body: `auto result = values.insert(${map ? "{4, 40}" : "4"});\ncout << boolalpha << result.second;`,
      output: "true",
      mutates: true,
      complexity: lookup,
      invalidation: insertion,
      gotchas: bi(
        "An existing key is not replaced. Inspect the bool in the returned pair.",
        "Mevcut anahtarın değeri değiştirilmez. Dönen pair içindeki bool değerini kontrol edin.",
      ),
    },
    {
      name: "emplace",
      signature: "pair<iterator, bool> emplace(Args&&... args)",
      summary: bi(
        "Construct a candidate element from arguments and insert if its key is new.",
        "Argümanlardan eleman oluşturup anahtarı yeniyse ekleyin.",
      ),
      body: `auto result = values.emplace(${map ? "4, 40" : "4"});\ncout << boolalpha << result.second;`,
      output: "true",
      mutates: true,
      since: "C++11",
      complexity: lookup,
      invalidation: insertion,
      gotchas: bi(
        "Construction may happen even if a duplicate key prevents insertion. emplace does not overwrite.",
        "Tekrar eden anahtar eklemeyi engellese bile eleman oluşturulabilir. emplace mevcut değerin üzerine yazmaz.",
      ),
    },
    {
      name: "find",
      signature: "iterator find(const key_type& key)",
      summary: bi(
        "Find an element by its key without inserting.",
        "Ekleme yapmadan anahtarıyla eleman bulun.",
      ),
      body: `auto found = values.find(2);\nif (found != values.end()) cout << ${map ? "found->second" : "*found"};`,
      output: map ? "20" : "2",
      complexity: lookup,
      aliases: ["find item", "eleman bul", "anahtar ara"],
      gotchas: bi(
        "Missing keys return end(). Check before dereferencing. Set keys cannot be changed through the iterator.",
        "Eksik anahtar end() döndürür. Erişmeden önce kontrol edin. Set anahtarları iterator üzerinden değiştirilemez.",
      ),
    },
    {
      name: "contains",
      signature: "bool contains(const key_type& key) const",
      summary: bi(
        "Test whether a key exists.",
        "Anahtarın var olup olmadığını kontrol edin.",
      ),
      body: "cout << boolalpha << values.contains(2);",
      output: "true",
      since: "C++20",
      complexity: lookup,
      gotchas: bi(
        "Returns only a bool. Use find when you also need the element, avoiding a second lookup.",
        "Yalnızca bool döndürür. Elemana da ihtiyaç varsa ikinci aramayı önlemek için find kullanın.",
      ),
    },
    {
      name: "erase",
      signature: "size_type erase(const key_type& key)",
      summary: bi(
        "Remove an element by key; return how many were removed.",
        "Anahtarla eleman silip silinen eleman sayısını alın.",
      ),
      body: "cout << values.erase(2);",
      output: "1",
      mutates: true,
      complexity: lookup,
      invalidation: bi(
        "Only iterators and references to erased elements are invalidated.",
        "Yalnızca silinen elemanların iterator ve reference değerleri geçersiz olur.",
      ),
      gotchas: bi(
        "With unique keys the result is 0 or 1. A missing key is not an error.",
        "Benzersiz anahtarlarda sonuç 0 veya 1'dir. Anahtarın bulunmaması hata değildir.",
      ),
    },
    {
      name: "clear",
      signature: "void clear()",
      summary: bi(
        "Remove all keys and elements.",
        "Tüm anahtarları ve elemanları silin.",
      ),
      body: "values.clear();\ncout << values.size();",
      output: "0",
      mutates: true,
      complexity: linear,
      invalidation: bi(
        "All element iterators, references and pointers are invalidated.",
        "Tüm eleman iterator, reference ve pointer değerleri geçersiz olur.",
      ),
      gotchas: bi(
        "Do not keep using a reference to an element after clear().",
        "clear() sonrasında eski bir elemanın reference değerini kullanmayın.",
      ),
    },
  ];
  if (map)
    specs.push(
      {
        name: "at",
        signature: "mapped_type& at(const key_type& key)",
        summary: bi(
          "Read or update the value of an existing key.",
          "Mevcut anahtarın değerini okuyun veya güncelleyin.",
        ),
        body: "cout << values.at(2);",
        output: "20",
        since: "C++11",
        complexity: lookup,
        gotchas: bi(
          "Throws std::out_of_range for a missing key; never inserts.",
          "Eksik anahtar için std::out_of_range fırlatır; ekleme yapmaz.",
        ),
      },
      {
        name: "operator[]",
        signature: "mapped_type& operator[](const key_type& key)",
        summary: bi(
          "Access a value, inserting a value-initialized mapped value if the key is absent.",
          "Değere erişin; anahtar yoksa başlangıç değeriyle yeni kayıt ekleyin.",
        ),
        body: "cout << values[9] << ' ' << values.size();",
        output: "0 4",
        mutates: true,
        complexity: lookup,
        invalidation: insertion,
        gotchas: bi(
          "Reading with [] can insert! int becomes zero in this example. Use find, contains or at for non-inserting lookup.",
          "[] ile okumak ekleme yapabilir! Bu örnekte int sıfır olur. Eklemesiz arama için find, contains veya at kullanın.",
        ),
      },
      {
        name: "begin",
        signature: "iterator begin()",
        summary: bi(
          "Start iterating over key/value pairs.",
          "Anahtar/değer çiftleri üzerinde gezinmeye başlayın.",
        ),
        body: "cout << boolalpha << (values.begin() != values.end());",
        output: "true",
        gotchas: unordered
          ? bi(
              "Iteration order is unspecified. begin() does not mean the smallest key.",
              "Gezinme sırası belirtilmemiştir. begin() en küçük anahtar anlamına gelmez.",
            )
          : bi(
              "Iteration follows key order, not insertion order. Keys themselves are const.",
              "Gezinme ekleme sırasına değil, anahtar sırasına uyar. Anahtarlar const'tur.",
            ),
      },
      {
        name: "end",
        signature: "iterator end()",
        summary: bi(
          "Get the past-the-end sentinel for iteration and lookup.",
          "Gezinme ve arama için son elemandan sonraki sınırı alın.",
        ),
        body: "cout << boolalpha << (values.find(9) == values.end());",
        output: "true",
        gotchas: bi(
          "end() does not refer to a stored pair; never dereference it.",
          "end() kayıtlı bir çifti göstermez; dereference etmeyin.",
        ),
      },
    );
  specs.forEach((spec) => add(category, setup, spec));
}

for (const category of ["stack", "queue", "priority_queue"]) {
  const priority = category === "priority_queue";
  const queue = category === "queue";
  const setup = `${category}<int> values;\n    values.push(10);\n    values.push(20);\n    values.push(30);`;
  const peek = queue ? "front" : "top";
  const adapterRule = priority
    ? bi(
        "A max-heap exposes the largest value by default. It has no public iterators and no stable order for ties.",
        "Varsayılan max-heap en büyük değeri gösterir. Dışarıya iterator sunmaz; eşit önceliklerde sıra garantisi yoktur.",
      )
    : bi(
        `This adapter exposes ${queue ? "FIFO: first in, first out" : "LIFO: last in, first out"}. There are no public iterators or indexed access.`,
        `Bu adapter ${queue ? "FIFO: ilk giren ilk çıkar" : "LIFO: son giren ilk çıkar"} düzenindedir. Dışarıya iterator veya indeksli erişim sunmaz.`,
      );
  const specs: Spec[] = [
    ...sizes,
    {
      name: "push",
      signature: "void push(const value_type& value)",
      summary: bi(
        "Add a value using the adapter's ordering rule.",
        "Adapter'ın sıralama kuralına göre değer ekleyin.",
      ),
      body: `values.push(40);\ncout << values.${peek}();`,
      output: queue ? "10" : "40",
      mutates: true,
      gotchas: adapterRule,
    },
    {
      name: "emplace",
      signature: priority
        ? "void emplace(Args&&... args)"
        : "decltype(auto) emplace(Args&&... args)",
      summary: bi(
        "Construct an element directly in the underlying container.",
        "Elemanı doğrudan alttaki container içinde oluşturun.",
      ),
      body: `values.emplace(40);\ncout << values.${peek}();`,
      output: queue ? "10" : "40",
      since: priority ? "C++11" : "C++17 (return); C++11 (API)",
      mutates: true,
      gotchas: adapterRule,
    },
    {
      name: "pop",
      signature: "void pop()",
      summary: bi(
        `Remove the ${queue ? "oldest" : priority ? "highest-priority" : "most recent"} element.`,
        `${queue ? "En eski" : priority ? "En yüksek öncelikli" : "En son eklenen"} elemanı silin.`,
      ),
      body: `values.pop();\ncout << values.${peek}();`,
      output: "20",
      mutates: true,
      gotchas: popGuard,
    },
    {
      name: peek,
      signature: priority
        ? "const_reference top() const"
        : `reference ${peek}()`,
      summary: bi(
        `Inspect the ${queue ? "oldest" : priority ? "largest" : "most recent"} element without removing it.`,
        `${queue ? "En eski" : priority ? "En büyük" : "En son eklenen"} elemanı silmeden okuyun.`,
      ),
      body: `cout << values.${peek}();`,
      output: queue ? "10" : "30",
      gotchas: emptyGuard,
    },
  ];
  if (queue)
    specs.push({
      name: "back",
      signature: "reference back()",
      summary: bi(
        "Access the newest queued element.",
        "Kuyruğa en son eklenen elemana erişin.",
      ),
      body: "cout << values.back();",
      output: "30",
      gotchas: emptyGuard,
    });
  for (const spec of specs)
    add(category, setup, {
      ...spec,
      usage: adapterRule,
      complexity:
        priority && spec.mutates
          ? bi(
              "O(log n) heap comparisons, plus the underlying vector's insertion/removal cost. A growing push can take O(n).",
              "O(log n) heap karşılaştırması ve alttaki vector'ün ekleme/silme maliyeti. Büyüyen push O(n) sürebilir.",
            )
          : constant,
      invalidation: spec.mutates
        ? priority
          ? bi(
              "Heap operations reorder values; do not retain top() as a reference to a logical item. Vector growth may invalidate all references.",
              "Heap işlemleri değerleri yeniden sıralar; top() reference değerini aynı mantıksal eleman sanmayın. Vector büyümesi tüm reference değerlerini geçersiz kılabilir.",
            )
          : bi(
              "With the default deque, insertion preserves existing references. pop invalidates references to the removed element.",
              "Varsayılan deque ile ekleme mevcut reference değerlerini korur. pop silinen elemanın reference değerlerini geçersiz kılar.",
            )
        : none,
    });
}

const sorted = bi(
  "The range must be sorted with the same ordering (or satisfy the algorithm's partition requirements). An unsorted range does not meet the precondition.",
  "Aralık aynı karşılaştırma düzeniyle sıralı olmalı veya algoritmanın partition şartlarını sağlamalıdır. Sırasız aralık önkoşulu sağlamaz.",
);
const algorithms: Spec[] = [
  {
    name: "sort",
    signature: "void sort(RandomIt first, RandomIt last)",
    summary: bi(
      "Sort a random-access range in ascending order.",
      "Rastgele erişimli bir aralığı küçükten büyüğe sıralayın.",
    ),
    body: "sort(values.begin(), values.end());\nfor (int x : values) cout << x << ' ';",
    output: "1 2 3",
    mutates: true,
    complexity: bi("O(n log n) comparisons.", "O(n log n) karşılaştırma."),
    gotchas: bi(
      "Needs random-access iterators, so not map/set iterators. A custom comparator must provide strict weak ordering: use <, not <=.",
      "Random-access iterator gerektirir; map/set iterator değerleri uygun değildir. Özel karşılaştırıcı strict weak ordering sağlamalıdır: <= değil < kullanın.",
    ),
    aliases: ["sort vector", "vektörü sırala", "sıralama", "ascending"],
  },
  {
    name: "stable_sort",
    signature: "void stable_sort(RandomIt first, RandomIt last)",
    summary: bi(
      "Sort while preserving the relative order of equivalent elements.",
      "Eşdeğer elemanların kendi aralarındaki sırasını koruyarak sıralayın.",
    ),
    body: "stable_sort(values.begin(), values.end());\nfor (int x : values) cout << x << ' ';",
    output: "1 2 3",
    mutates: true,
    complexity: bi(
      "O(n log n) comparisons with enough extra memory; otherwise O(n log² n) in C++20.",
      "Yeterli ek bellekle O(n log n); aksi halde C++20'de O(n log² n) karşılaştırma.",
    ),
    gotchas: bi(
      "Stability concerns equivalent elements under the comparator, not keeping every element at its old position.",
      "Kararlılık karşılaştırıcıya göre eşdeğer elemanların sırasıdır; her elemanın eski konumunu korumak değildir.",
    ),
  },
  {
    name: "find",
    signature: "InputIt find(InputIt first, InputIt last, const T& value)",
    summary: bi(
      "Find the first equal element by scanning a range.",
      "Aralığı tarayarak ilk eşit elemanı bulun.",
    ),
    body: "auto it = find(values.begin(), values.end(), 2);\nif (it != values.end()) cout << *it;",
    output: "2",
    gotchas: bi(
      "Returns last if absent. Prefer a map/set member find for efficient key lookup.",
      "Bulunamazsa last döner. Verimli anahtar araması için map/set üyesi find tercih edin.",
    ),
    aliases: ["find item", "eleman bul"],
  },
  {
    name: "count",
    signature:
      "difference_type count(InputIt first, InputIt last, const T& value)",
    summary: bi(
      "Count elements equal to a value.",
      "Bir değere eşit elemanları sayın.",
    ),
    body: "cout << count(values.begin(), values.end(), 2);",
    output: "1",
    gotchas: bi(
      "Scans the whole range; it does not stop at the first match.",
      "Tüm aralığı tarar; ilk eşleşmede durmaz.",
    ),
  },
  {
    name: "reverse",
    signature: "void reverse(BidirIt first, BidirIt last)",
    summary: bi(
      "Reverse the order of elements in place.",
      "Elemanların sırasını yerinde ters çevirin.",
    ),
    body: "reverse(values.begin(), values.end());\nfor (int x : values) cout << x << ' ';",
    output: "2 1 3",
    mutates: true,
    gotchas: bi(
      "Needs bidirectional iterators and swappable elements; it does not sort descending unless the input was ascending.",
      "Çift yönlü iterator ve yer değiştirilebilir elemanlar ister; girdi artan sırada değilse azalan sıralama yapmaz.",
    ),
  },
  ...["min_element", "max_element"].map(
    (name): Spec => ({
      name,
      signature: `ForwardIt ${name}(ForwardIt first, ForwardIt last)`,
      summary: bi(
        `Find an iterator to the ${name.startsWith("min") ? "smallest" : "largest"} element.`,
        `${name.startsWith("min") ? "En küçük" : "En büyük"} elemana iterator bulun.`,
      ),
      body: `auto it = ${name}(values.begin(), values.end());\nif (it != values.end()) cout << *it;`,
      output: name.startsWith("min") ? "1" : "3",
      gotchas: bi(
        "Returns last for an empty range. Check before dereferencing; ties select the first occurrence.",
        "Boş aralıkta last döner. Erişimden önce kontrol edin; eşitlikte ilk eleman seçilir.",
      ),
    }),
  ),
  ...["binary_search", "lower_bound", "upper_bound"].map(
    (name): Spec => ({
      name,
      signature: `${name === "binary_search" ? "bool" : "ForwardIt"} ${name}(ForwardIt first, ForwardIt last, const T& value)`,
      summary:
        name === "binary_search"
          ? bi(
              "Check membership in a sorted range.",
              "Sıralı aralıkta üyelik kontrolü yapın.",
            )
          : name === "lower_bound"
            ? bi(
                "Find the first element not less than the target.",
                "Hedeften küçük olmayan ilk elemanı bulun.",
              )
            : bi(
                "Find the first element greater than the target.",
                "Hedeften büyük ilk elemanı bulun.",
              ),
      body: `sort(values.begin(), values.end());\n${name === "binary_search" ? "cout << boolalpha << binary_search(values.begin(), values.end(), 2);" : `auto it = ${name}(values.begin(), values.end(), 2);\nif (it != values.end()) cout << *it;`}`,
      output:
        name === "binary_search" ? "true" : name === "lower_bound" ? "2" : "3",
      complexity: bi(
        "O(log n) comparisons; up to O(n) iterator increments without random access. The example's preparatory sort is separate.",
        "O(log n) karşılaştırma; rastgele erişim yoksa O(n) iterator ilerletmesi olabilir. Örnekteki hazırlık sıralaması ayrı maliyettir.",
      ),
      gotchas: sorted,
    }),
  ),
  {
    name: "for_each",
    signature:
      "UnaryFunction for_each(InputIt first, InputIt last, UnaryFunction f)",
    summary: bi(
      "Apply a function to each element in order.",
      "Her elemana sırayla bir fonksiyon uygulayın.",
    ),
    body: "for_each(values.begin(), values.end(), [](int x) { cout << x << ' '; });",
    output: "3 1 2",
    gotchas: bi(
      "A lambda parameter passed by value is a copy. Use int& to change elements; do not invalidate iterators inside the callback.",
      "Değerle alınan lambda parametresi kopyadır. Elemanı değiştirmek için int& kullanın; callback içinde iterator değerlerini geçersiz kılmayın.",
    ),
  },
  {
    name: "transform",
    signature:
      "OutputIt transform(InputIt first, InputIt last, OutputIt output, UnaryOp op)",
    summary: bi(
      "Write a transformed value for each input element.",
      "Her girdi elemanı için dönüştürülmüş bir değer yazın.",
    ),
    body: "vector<int> doubled(values.size());\ntransform(values.begin(), values.end(), doubled.begin(), [](int x) { return x * 2; });\nfor (int x : doubled) cout << x << ' ';",
    output: "6 2 4",
    mutates: true,
    gotchas: bi(
      "The destination must have enough writable elements, or use an insertion iterator. reserve alone is not enough.",
      "Hedefte yeterli yazılabilir eleman olmalı veya insertion iterator kullanılmalıdır. Yalnızca reserve yeterli değildir.",
    ),
  },
  ...["remove", "remove_if"].map(
    (name): Spec => ({
      name,
      signature: `ForwardIt ${name}(ForwardIt first, ForwardIt last, ${name === "remove" ? "const T& value" : "UnaryPredicate pred"})`,
      summary: bi(
        "Compact retained elements and return a new logical end.",
        "Kalan elemanları öne taşıyıp yeni mantıksal sonu alın.",
      ),
      body: `auto new_end = ${name}(values.begin(), values.end(), ${name === "remove" ? "1" : "[](int x) { return x < 2; }"});\nvalues.erase(new_end, values.end());\nfor (int x : values) cout << x << ' ';`,
      output: "3 2",
      mutates: true,
      gotchas: bi(
        "The algorithm does not change container size. erase removes the leftover tail. Tail values after remove are unspecified; do not treat them as the removed items. C++20 also offers std::erase / std::erase_if.",
        "Algoritma container boyutunu değiştirmez. Kalan kuyruğu erase siler. remove sonrası kuyruk değerleri belirtilmemiştir; silinen elemanlar olarak yorumlamayın. C++20 ayrıca std::erase / std::erase_if sunar.",
      ),
    }),
  ),
];
for (const spec of algorithms)
  add("algorithms", "vector<int> values = {3, 1, 2};", {
    ...spec,
    complexity: spec.complexity ?? linear,
    invalidation: spec.mutates
      ? bi(
          "The algorithm does not resize the container; positions stay valid but their values may change. A subsequent vector::erase invalidates positions at and after the erasure.",
          "Algoritma container boyutunu değiştirmez; konumlar geçerlidir ama değerleri değişebilir. Sonraki vector::erase, silme noktası ve sonrasını geçersiz kılar.",
        )
      : none,
  });

export const CPP_ENTRIES: readonly ReferenceEntry[] = entries.map((entry) => ({
  ...entry,
  related: entries
    .filter(
      (other) => other.category === entry.category && other.id !== entry.id,
    )
    .slice(0, 3)
    .map((other) => other.id),
}));
export const CPP_CATEGORIES = [
  "vector",
  "string",
  "algorithms",
  "map",
  "set",
  "unordered_map",
  "unordered_set",
  "deque",
  "stack",
  "queue",
  "priority_queue",
] as const;
export function getCppEntry(category: string, slug: string) {
  return CPP_ENTRIES.find((e) => e.category === category && e.slug === slug);
}
const normalize = (text: string) =>
  text
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");
export function searchCpp(query: string) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return CPP_ENTRIES.map((entry) => {
    const name = normalize(entry.title);
    const intent = normalize(
      [...entry.aliases, entry.summary.en, entry.summary.tr].join(" "),
    );
    return {
      entry,
      score: words.every((w) => `${name} ${intent}`.includes(w))
        ? words.reduce((sum, w) => sum + (name.includes(w) ? 3 : 1), 1)
        : 0,
    };
  })
    .filter((hit) => hit.score)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.entry);
}
