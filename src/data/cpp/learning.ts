import { bi } from "@/lib/reference";
export const cppPath = [
  {
    title: bi("Vector operations", "Vector işlemleri"),
    intro: bi(
      "Apply vector access, growth and mutation contracts after learning positions and lifetimes.",
      "Konumları ve yaşam sürelerini öğrendikten sonra vector erişim, büyüme ve değişiklik sözleşmelerini uygulayın.",
    ),
    category: "vector",
    slugs: [
      "size",
      "empty",
      "push_back",
      "pop_back",
      "front",
      "back",
      "operator-subscript",
      "at",
      "insert",
      "erase",
      "capacity",
      "reserve",
      "begin",
      "end",
    ],
  },
  {
    title: bi("String operations", "String işlemleri"),
    intro: bi(
      "Search, compare and edit owned text while respecting character-buffer lifetimes.",
      "Karakter tamponlarının yaşam süresini gözeterek sahip olunan metni arayın, karşılaştırın ve düzenleyin.",
    ),
    category: "string",
    slugs: ["size", "append", "find", "substr", "replace", "c_str"],
  },
  {
    title: bi("Algorithms and callable objects", "Algoritmalar ve çağrılabilir nesneler"),
    intro: bi(
      "Use iterator ranges and predicates to search, sort and transform collections.",
      "Koleksiyonları aramak, sıralamak ve dönüştürmek için yineleyici aralıklarını ve koşul işlevlerini kullanın.",
    ),
    category: "algorithms",
    slugs: [
      "find",
      "count",
      "sort",
      "reverse",
      "lower_bound",
      "transform",
      "remove_if",
    ],
  },
  {
    title: bi("Pairs and ordered maps", "Çiftler ve sıralı map yapıları"),
    intro: bi(
      "Group related values, then apply ordered key lookup and insertion contracts.",
      "İlişkili değerleri gruplandırın; ardından sıralı anahtar arama ve ekleme sözleşmelerini uygulayın.",
    ),
    category: "map",
    slugs: ["insert", "find", "contains", "at", "operator-subscript"],
  },
  {
    title: bi("Ordered unique values", "Sıralı benzersiz değerler"),
    intro: bi(
      "Use ordered sets for uniqueness, membership and safe key removal.",
      "Benzersizlik, üyelik ve güvenli anahtar silme için sıralı kümeleri kullanın.",
    ),
    category: "set",
    slugs: ["insert", "contains", "erase"],
  },
  {
    title: bi("Hash-based lookup", "Hash ile arama"),
    intro: bi(
      "Understand hashing, then use unordered maps without relying on traversal order.",
      "Hash yaklaşımını anlayın; ardından dolaşım sırasına güvenmeden unordered map kullanın.",
    ),
    category: "unordered_map",
    slugs: ["insert", "find", "contains"],
  },
  {
    title: bi("Sequences and double-ended access", "Sıralı koleksiyonlar ve iki uçtan erişim"),
    intro: bi(
      "Compare sequences and adaptors, then apply deque access and mutation operations.",
      "Sıralı koleksiyonlarla adaptörleri karşılaştırın; ardından deque erişim ve değişiklik işlemlerini uygulayın.",
    ),
    category: "deque",
    slugs: ["push_front", "push_back", "pop_front"],
  },
  {
    title: bi("Last in, first out", "Son giren ilk çıkar"),
    intro: bi(
      "Apply stack operations while keeping inspection separate from removal.",
      "Elemanı okumayla silmeyi ayrı tutarak stack işlemlerini uygulayın.",
    ),
    category: "stack",
    slugs: ["push", "top", "pop"],
  },
  {
    title: bi("First in, first out", "İlk giren ilk çıkar"),
    intro: bi(
      "Use queues to inspect and process values in their arrival order.",
      "Değerleri geliş sırasıyla okumak ve işlemek için kuyrukları kullanın.",
    ),
    category: "queue",
    slugs: ["push", "front", "pop"],
  },
  {
    title: bi("Priority-based processing", "Önceliğe göre işleme"),
    intro: bi(
      "Select the highest-priority value while preserving heap ordering.",
      "Heap sırasını koruyarak en yüksek öncelikli değeri seçin.",
    ),
    category: "priority_queue",
    slugs: ["push", "top", "pop"],
  },
];
export const cppComparisons = [
  {
    id: "push-emplace",
    left: "cpp:vector:push_back",
    right: "cpp:vector:emplace_back",
    title: "push_back / emplace_back",
    decision: bi(
      "Have a value already? push_back is clear. Have constructor arguments? emplace_back constructs in place. Neither avoids vector reallocation; emplace is not a universal speed boost.",
      "Değeriniz hazır mı? push_back açık bir seçimdir. Constructor argümanlarınız mı var? emplace_back yerinde oluşturur. İkisi de vector'ün yeniden bellek ayırmasını engellemez; emplace her zaman hızlı değildir.",
    ),
  },
  {
    id: "index-at",
    left: "cpp:vector:operator-subscript",
    right: "cpp:vector:at",
    title: "operator[] / at()",
    decision: bi(
      "Use at() when a bounds error should throw. Use [] only when the index is known to be valid; C++20 provides no bounds check and an invalid index is undefined behavior.",
      "Sınır hatasında exception istiyorsanız at() kullanın. [] yalnızca indeksin geçerli olduğu biliniyorsa kullanılmalıdır; C++20'de sınır kontrolü yoktur ve geçersiz indeks tanımsız davranıştır.",
    ),
  },
  {
    id: "map-hash",
    left: "cpp:map:find",
    right: "cpp:unordered_map:find",
    title: "map / unordered_map",
    decision: bi(
      "map keeps keys sorted with logarithmic lookup. unordered_map offers average constant-time lookup but linear worst case and no sorted iteration. Choose according to ordering and workload, not a blanket speed claim.",
      "map anahtarları sıralı tutar ve logaritmik arama sunar. unordered_map ortalama sabit süreli, en kötü doğrusal arama sunar; sıralı gezinme garantisi yoktur. Seçimi sıralama ihtiyacınıza ve iş yükünüze göre yapın.",
    ),
  },
  {
    id: "set-hash",
    left: "cpp:set:insert",
    right: "cpp:unordered_set:insert",
    title: "set / unordered_set",
    decision: bi(
      "Both reject duplicates. set defines equivalence through ordering; unordered_set uses hashing and equality. A custom hash must agree with key equality.",
      "İkisi de tekrarları reddeder. set eşdeğerliği sıralamayla, unordered_set hash ve eşitlikle belirler. Özel hash fonksiyonu anahtar eşitliğiyle uyumlu olmalıdır.",
    ),
  },
  {
    id: "find-contains",
    left: "cpp:map:find",
    right: "cpp:map:contains",
    title: "find / contains",
    decision: bi(
      "Need the value? find gives an iterator. Need only yes/no? contains reads naturally and requires C++20. Neither inserts a missing key.",
      "Değere ihtiyacınız varsa find iterator verir. Yalnızca evet/hayır için contains daha açıktır ve C++20 gerektirir. İkisi de eksik anahtar eklemez.",
    ),
  },
  {
    id: "size-empty",
    left: "cpp:vector:size",
    right: "cpp:vector:empty",
    title: "size / empty",
    decision: bi(
      "size answers how many; empty answers whether there are none. Both are constant-time for vector. Prefer the one that expresses your intent.",
      "size kaç tane olduğunu, empty hiç eleman olup olmadığını söyler. Vector için ikisi de sabit sürelidir. Niyetinizi en açık ifade edeni seçin.",
    ),
  },
  {
    id: "sort-stable",
    left: "cpp:algorithms:sort",
    right: "cpp:algorithms:stable_sort",
    title: "sort / stable_sort",
    decision: bi(
      "Use stable_sort when equivalent keys must keep their previous order, such as records already sorted by another field. Stability can require extra memory; sort has no tie-order guarantee.",
      "Başka bir alana göre önceden sıralanmış kayıtlar gibi, eşdeğer anahtarların eski sırası korunacaksa stable_sort seçin. Kararlılık ek bellek gerektirebilir; sort eşitlik sırası garantisi vermez.",
    ),
  },
];
export const cppChallenges = [
  {
    entry: "cpp:vector:push_back",
    task: bi(
      "Start with scores {80, 92}. Add 87 and print all scores.",
      "scores {80, 92} ile başlayın. Sona 87 ekleyip tüm puanları yazdırın.",
    ),
    setup: "vector<int> scores = {80, 92};",
    answer: "scores.push_back(87);",
    print: "for (int score : scores) cout << score << ' ';",
    output: "80 92 87",
    hint: bi(
      "Add one int to the end with push_back.",
      "Sona tek bir int eklemek için push_back kullanın.",
    ),
  },
  {
    entry: "cpp:algorithms:sort",
    task: bi(
      "Sort scores {92, 80, 87} in ascending order.",
      "scores {92, 80, 87} değerlerini küçükten büyüğe sıralayın.",
    ),
    setup: "vector<int> scores = {92, 80, 87};",
    answer: "sort(scores.begin(), scores.end());",
    print: "for (int score : scores) cout << score << ' ';",
    output: "80 87 92",
    hint: bi(
      "Pass begin() and end() to sort.",
      "sort fonksiyonuna begin() ve end() verin.",
    ),
  },
  {
    entry: "cpp:algorithms:remove_if",
    task: bi(
      "Remove scores below 85 from {80, 92, 87} and print the remaining scores.",
      "{80, 92, 87} içinden 85 altındaki puanları silip kalanları yazdırın.",
    ),
    setup: "vector<int> scores = {80, 92, 87};",
    answer:
      "auto last = remove_if(scores.begin(), scores.end(), [](int score) { return score < 85; });\nscores.erase(last, scores.end());",
    print: "for (int score : scores) cout << score << ' ';",
    output: "92 87",
    hint: bi(
      "remove_if compacts; erase actually shrinks the vector.",
      "remove_if elemanları öne toplar; erase vector'ü gerçekten küçültür.",
    ),
  },
];
