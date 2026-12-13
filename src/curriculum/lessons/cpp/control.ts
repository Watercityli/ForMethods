import { bi, program as p, sample as s, practice, type CppLessonSpec } from "./authoring";

export const control: CppLessonSpec[] = [
  {
    category: "control", slug: "conditions", difficulty: "beginner", requires: ["stream-formatting"],
    title: bi("if, else and nested decisions", "if, else ve iç içe kararlar"),
    summary: bi("Choose statements by testing conditions in a deliberate order.", "Koşulları bilinçli sırayla sınayarak çalışacak deyimleri seçin."),
    what: bi("if (condition) runs its following statement when condition is true. Use braces to make that statement a block. else runs a different block when the condition is false. An else if chain tests conditions in order and runs only the first matching branch.\n\nA nested if makes a decision inside another branch. Indentation should reflect the braces. For ranges, test the most specific or highest threshold first as appropriate. Two independent if statements may both run; an if/else chain chooses one path.", "if (koşul), koşul doğruysa sonraki deyimi çalıştırır. Bu deyimi blok yapmak için süslü parantez kullanın. Koşul yanlışsa else farklı blok çalıştırır. else if zinciri koşulları sırayla sınayıp yalnızca ilk eşleşen dalı çalıştırır.\n\nİç içe if, bir dalın içinde karar verir. Girinti süslü parantezleri yansıtmalıdır. Aralıklar için duruma göre en özel koşulu veya en yüksek eşiği önce sınayın. İki bağımsız if de çalışabilir; if/else zinciri tek yol seçer."),
    why: bi("Boundary values expose mistakes: compare a threshold itself, one below and one above. An unconditional semicolon immediately after if creates an empty controlled statement, leaving the apparent body unconditional. Consistent braces make that mistake easier to spot.", "Sınır değerleri hataları ortaya çıkarır: eşiği, bir altını ve bir üstünü karşılaştırın. if sonrasındaki noktalı virgül boş denetlenen deyim oluşturur; görünürdeki gövde koşulsuz kalır. Tutarlı süslü parantezler bu hatayı görmeyi kolaylaştırır."),
    how: bi("At score 75 the first condition fails, the second succeeds, and later branches are skipped. In the nested decision the inner test runs only after stock is positive. Change the values and predict the selected branch before Run.", "75 puanda ilk koşul yanlış, ikinci doğrudur; sonraki dallar atlanır. İç içe kararda iç sınama ancak stok pozitifse çalışır. Değerleri değiştirip Çalıştır öncesinde seçilen dalı tahmin edin."),
    syntax: "if (condition) { /* true */ } else { /* false */ }", keywords: ["if", "else", "else if", "nested", "condition", "koşul", "dallanma"],
    commonMistakes: [bi("Use == to compare. Put a semicolon after statements inside the block, not immediately after if (...).", "Karşılaştırmada == kullanın. Noktalı virgülü if (...) hemen sonrasına değil, blok içindeki deyimlerin sonuna koyun.")],
    examples: [s(bi("Ordered thresholds", "Sıralı eşikler"), bi("75 reaches the second branch because it is below 90 but at least 60.", "75, 90’dan küçük ama en az 60 olduğu için ikinci dala ulaşır."), p('int score{75};\nif (score >= 90) { cout << "Excellent"; }\nelse if (score >= 60) { cout << "Pass"; }\nelse { cout << "Retry"; }'), "Pass"), s(bi("A nested decision", "İç içe karar"), bi("The price test belongs inside the available-stock branch.", "Fiyat sınaması stok bulunan dalın içindedir."), p('int stock{2}, price{8};\nif (stock > 0) {\n    if (price <= 10) { cout << "Buy"; }\n    else { cout << "Wait"; }\n} else { cout << "Sold out"; }'), "Buy")],
    practice: practice(bi("Print Even when n is divisible by 2; otherwise print Odd. Test n = 7.", "n, 2’ye bölünüyorsa Even, aksi hâlde Odd yazdırın. n = 7 ile sınayın."), bi("Compare n % 2 with zero using ==.", "n % 2 değerini == ile sıfırla karşılaştırın."), p("int n{7};\ncout << n;"), p('int n{7};\nif (n % 2 == 0) { cout << "Even"; }\nelse { cout << "Odd"; }'), "Odd"),
  },
  {
    category: "control", slug: "switch", difficulty: "beginner", requires: ["conditions"],
    title: bi("switch and discrete choices", "switch ve ayrık seçenekler"),
    summary: bi("Dispatch on integral or enumeration values with explicit case endings.", "Tamsayı veya enum değerleriyle, dalları açıkça bitirerek seçim yapın."),
    what: bi("switch evaluates a value and jumps to its matching case label. Case values must be distinct constant expressions of a suitable integral or enumeration type. default handles unmatched values. A break exits the switch; without it, execution can fall through to the following case.\n\nUse switch for discrete choices, not arbitrary string matches or floating-point ranges. Multiple case labels may share one body. Intentional fallthrough can be marked [[fallthrough]]; normally beginners should end each independent action with break.", "switch bir değeri değerlendirip eşleşen case etiketine gider. case değerleri uygun tamsayı veya enum türünde, birbirinden farklı sabit ifadeler olmalıdır. default eşleşmeyen değerleri ele alır. break switch’ten çıkar; yoksa yürütme sonraki case’e akabilir.\n\nswitch’i keyfî metin eşleştirmeleri veya kayan noktalı aralıklar için değil, ayrık seçenekler için kullanın. Birden fazla case etiketi aynı gövdeyi paylaşabilir. Kasıtlı geçiş [[fallthrough]] ile işaretlenebilir; başlangıçta bağımsız her işi normalde break ile bitirin."),
    why: bi("A menu often selects one operation by number. Omitting break can perform several operations unintentionally. Braces around a case body also provide a scope for local initialization, avoiding jumps across definitions.", "Menü çoğu zaman sayıyla bir işlem seçer. break unutmak istemeden birkaç işlem yaptırabilir. case gövdesini süslü parantezlemek yerel başlatmaya kapsam da sağlar ve tanımlar üzerinden atlamayı önler."),
    how: bi("The first example selects choice 2 and exits after Blue. The second groups two labels for the same action and leaves other values to default. The colon belongs to the label; it is not the semicolon that ends a statement.", "İlk örnek 2 seçeneğini seçip Blue sonrasında çıkar. İkinci örnek aynı iş için iki etiketi gruplar; diğer değerleri default’a bırakır. İki nokta etikete aittir; deyimi bitiren noktalı virgül değildir."),
    syntax: "switch (choice) { case 1: /* action */ break; default: /* fallback */ }", keywords: ["switch", "case", "break", "fallthrough", "menü", "seçim"],
    commonMistakes: [bi("A case label does not automatically stop execution. Supply break or another deliberate control transfer.", "case etiketi yürütmeyi kendiliğinden durdurmaz. break veya başka bilinçli akış aktarımı sağlayın.")],
    examples: [s(bi("One menu action", "Tek menü işlemi"), bi("break prevents the matched branch from continuing into default.", "break, eşleşen dalın default’a devam etmesini önler."), p('int choice{2};\nswitch (choice) {\ncase 1: cout << "Red"; break;\ncase 2: cout << "Blue"; break;\ndefault: cout << "Unknown";\n}'), "Blue"), s(bi("Shared labels", "Ortak etiketler"), bi("Both y and Y select the same confirmation message.", "Hem y hem Y aynı onay mesajını seçer."), p('char answer{\'Y\'};\nswitch (answer) {\ncase \'y\': case \'Y\': cout << "Yes"; break;\ndefault: cout << "No";\n}'), "Yes")],
    practice: practice(bi("Map choice 1 to Open, choice 2 to Save, and any other choice to Unknown. Test 3.", "1 seçeneğini Open, 2’yi Save, diğerlerini Unknown yapın. 3 ile sınayın."), bi("Use default for values not covered by either case.", "İki case dışında kalan değerler için default kullanın."), p("int choice{3};\ncout << choice;"), p('int choice{3};\nswitch (choice) {\ncase 1: cout << "Open"; break;\ncase 2: cout << "Save"; break;\ndefault: cout << "Unknown";\n}'), "Unknown"),
  },
  {
    category: "control", slug: "for-loops", difficulty: "beginner", requires: ["switch"],
    title: bi("Counted repetition with for", "for ile sayaçlı tekrar"),
    summary: bi("Trace initialization, condition, body and update without off-by-one errors.", "Başlatma, koşul, gövde ve güncellemeyi bir eksik/fazla hatası olmadan izleyin."),
    what: bi("A loop repeats statements. for (int i{0}; i < 3; ++i) initializes i once, tests i < 3 before each iteration, runs the body when true, then increments i. An iteration is one pass through the body. This loop visits 0, 1 and 2, then stops.\n\nThe two semicolons separate the header's three parts. The counter declared there belongs to the loop's scope. An accumulator stores a running result; initialize a sum to zero, or a product to one, before the loop so that it is not reset on every iteration.", "Döngü deyimleri tekrarlar. for (int i{0}; i < 3; ++i), i değişkenini bir kez başlatır, her tur öncesi i < 3 sınar, doğruysa gövdeyi çalıştırır ve ardından i değerini artırır. Yineleme gövdenin bir turudur. Bu döngü 0, 1 ve 2 değerlerini ziyaret edip durur.\n\nİki noktalı virgül başlığın üç parçasını ayırır. Orada tanımlanan sayaç döngünün kapsamındadır. Biriktirici ara sonucu saklar; her tur sıfırlanmaması için toplamı sıfırla veya çarpımı birle döngüden önce başlatın."),
    why: bi("A half-open range [0, count) has exactly count positions and later matches array indexing. <= includes the upper endpoint and may perform one extra iteration. For can also express condition-based repetition; it is not restricted by the language to a known iteration count.", "Yarı açık [0, count) aralığı tam count konum içerir ve ileride dizi indekslemeyle eşleşir. <= üst sınırı içerir ve bir fazla tur yapabilir. for koşula bağlı tekrarı da ifade edebilir; dil onu bilinen tur sayısıyla sınırlamaz."),
    how: bi("Trace i = 0, 1, 2 in the counter example. In the sum, i = 1 through 4 updates total to 1, 3, 6, 10. Make a small table of counter and accumulator values when the result surprises you.", "Sayaç örneğinde i = 0, 1, 2 değerlerini izleyin. Toplamda i = 1’den 4’e giderken total sırasıyla 1, 3, 6, 10 olur. Sonuç şaşırtınca sayaç ve biriktirici için küçük tablo yapın."),
    syntax: "for (int i{0}; i < count; ++i) { /* repeated work */ }", keywords: ["for", "loop", "counter", "accumulator", "off by one", "döngü", "sayaç"],
    commonMistakes: [bi("A semicolon immediately after the for header makes an empty body. Keep the intended body in braces.", "for başlığının hemen sonundaki noktalı virgül boş gövde oluşturur. Amaçlanan gövdeyi süslü paranteze alın.")],
    examples: [s(bi("Three iterations", "Üç tur"), bi("The upper bound 3 is excluded, so only 0, 1 and 2 are inserted.", "Üst sınır 3 dışarıda kalır; yalnızca 0, 1 ve 2 eklenir."), p("for (int i{0}; i < 3; ++i) { cout << i; }"), "012"), s(bi("An accumulated sum", "Biriktirilen toplam"), bi("total persists outside the loop while i takes each value from 1 through 4.", "i, 1’den 4’e her değeri alırken total döngü dışında yaşamaya devam eder."), p("int total{};\nfor (int i{1}; i <= 4; ++i) { total += i; }\ncout << total;"), "10")],
    practice: practice(bi("Use a for loop to print the sum of integers from 1 through 6.", "for döngüsüyle 1’den 6’ya kadar tamsayıların toplamını yazdırın."), bi("Initialize total outside the loop and include 6 with <=.", "total değişkenini döngü dışında başlatıp <= ile 6’yı dâhil edin."), p("int total{};\ncout << total;"), p("int total{};\nfor (int i{1}; i <= 6; ++i) { total += i; }\ncout << total;"), "21"),
  },
  {
    "category": "control",
    "slug": "while-loops",
    "difficulty": "beginner",
    "requires": [
      "for-loops"
    ],
    "title": {
      "en": "while and stopping conditions",
      "tr": "while ve bitiş koşulları"
    },
    "summary": {
      "en": "Repeat while a condition holds and ensure every path makes progress.",
      "tr": "Koşul doğru kaldıkça tekrarlayın ve her yolun ilerleme sağladığını denetleyin."
    },
    "what": {
      "en": "while (condition) tests before each iteration. If the initial condition is false, the body runs zero times. The body must change relevant state or perform an input operation so that termination is possible. An unchanged true condition creates an infinite loop.\n\nA sentinel is a special value that signals stopping, such as zero ending a sequence of positive amounts. In while (cin >> value && value != 0), extraction must succeed and the value must differ from zero. Short-circuiting prevents the second test from using a failed read.",
      "tr": "while (koşul) her turdan önce sınar. İlk koşul yanlışsa gövde sıfır kez çalışır. Sonlanabilmesi için gövde ilgili durumu değiştirmeli veya girdi işlemi yapmalıdır. Değişmeyen doğru koşul sonsuz döngü oluşturur.\n\nSonlandırıcı değer, pozitif miktarlar dizisini bitiren sıfır gibi durmayı bildirir. while (cin >> value && value != 0) içinde okuma başarılı olmalı ve değer sıfırdan farklı olmalıdır. Kısa devre, ikinci sınamanın başarısız okumayı kullanmasını önler."
    },
    "why": {
  "en": "Use a loop condition that describes the remaining work. The live terminal ends input when you send EOF; internal deterministic stdin ends when its test buffer ends, so always permit extraction failure to stop an input loop. A browser time limit is protection, not a normal algorithmic stopping rule.",
  "tr": "Kalan işi anlatan döngü koşulu kullanın. Canlı terminal girdisi EOF gönderildiğinde; dahili deterministik stdin ise test tamponu bitince sona erer; girdi döngüsünde okuma hatasının durdurmasına izin verin. Tarayıcı zaman sınırı korumadır, normal algoritma bitiş kuralı değildir."
},
    "how": {
      "en": "The countdown changes remaining on every pass. The sentinel example adds 3 and 4, then stops at zero without adding or reading the final 99. Inspect the order of read, test and accumulation; changing it can accidentally include the sentinel.",
      "tr": "Geri sayım her tur remaining değerini değiştirir. Sonlandırıcı örneği 3 ve 4’ü toplar; sıfırda durup sondaki 99’u okumaz veya eklemez. Okuma, sınama ve biriktirme sırasını inceleyin; değiştirmek sonlandırıcıyı yanlışlıkla toplama katabilir."
    },
    "syntax": "while (condition) { /* work and progress */ }",
    "keywords": [
      "while",
      "sentinel",
      "infinite loop",
      "EOF",
      "bitiş koşulu",
      "sonsuz döngü"
    ],
    "commonMistakes": [
      {
        "en": "If continue skips your counter update, a while loop may never terminate. Check every path.",
        "tr": "continue sayaç güncellemesini atlarsa while hiç bitmeyebilir. Her yolu kontrol edin."
      }
    ],
    "examples": [
      {
        "id": "example",
        "title": {
          "en": "Countdown",
          "tr": "Geri sayım"
        },
        "explanation": {
          "en": "The decrement makes remaining approach zero, where the condition becomes false.",
          "tr": "Azaltma remaining değerini sıfıra yaklaştırır; orada koşul yanlış olur."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int remaining{3};\n    while (remaining > 0) {\n        cout << remaining;\n        --remaining;\n    }\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "321"
        }
      },
      {
        "id": "example",
        "title": {
          "en": "Sentinel input",
          "tr": "Sonlandırıcılı girdi"
        },
        "explanation": {
          "en": "The zero ends processing before the final token, so the sum is 7.",
          "tr": "Sıfır son parçadan önce işlemeyi bitirir; toplam 7 olur."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int value{}, total{};\n    while (cin >> value && value != 0) { total += value; }\n    cout << total;\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "7"
        },
        "stdin": "3 4 0 99\n"
      }
    ],
    "practice": {
      "prompt": {
        "en": "Count how many positive values appear before zero in the supplied input.",
        "tr": "Verilen girdide sıfırdan önce kaç pozitif değer bulunduğunu sayın."
      },
      "hint": {
        "en": "Read and test in the condition; increment count inside the body.",
        "tr": "Koşulda okuyup sınayın; gövdede count değerini artırın."
      },
      "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n{}, count{};\n    cout << count;\n    return 0;\n}",
      "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n{}, count{};\n    while (cin >> n && n > 0) { ++count; }\n    cout << count;\n    return 0;\n}",
      "expectedOutput": "3",
      "stdin": "4 7 2 0\n"
    }
  },
  {
    "category": "control",
    "slug": "do-while",
    "difficulty": "beginner",
    "requires": [
      "while-loops"
    ],
    "title": {
      "en": "do while and at-least-once work",
      "tr": "do while ve en az bir kez yapılan iş"
    },
    "summary": {
      "en": "Place the condition after the body when the first pass must happen.",
      "tr": "İlk turun mutlaka çalışması gerekiyorsa koşulu gövdeden sonraya koyun."
    },
    "what": {
  "en": "do { body } while (condition); executes the body before testing. Even an initially false condition allows one iteration. The trailing semicolon is required here. Prefer this form when doing the action first is part of the requirement, not merely to avoid thinking about initialization.\n\nInput validation often tries one read before deciding whether another is needed. A robust loop must still distinguish invalid input from EOF. Normal Run pauses for each submitted terminal line in a JSPI-compatible browser. Check solution supplies finite test input internally; the loop itself does not choose the input workflow.",
  "tr": "do { gövde } while (koşul); sınamadan önce gövdeyi çalıştırır. İlk koşul yanlış olsa bile bir tur yapılır. Burada sondaki noktalı virgül gereklidir. Bu biçimi başlatmayı düşünmemek için değil, önce işlem yapmak gereksinimin parçasıysa tercih edin.\n\nGirdi doğrulama çoğu zaman yeniden deneme kararından önce bir kez okur. Sağlam döngü yine geçersiz girdiyle EOF durumunu ayırmalıdır. Normal Çalıştır, JSPI uyumlu tarayıcıda gönderilen her terminal satırı için duraklar. Çözümü kontrol et sonlu test girdilerini dahili olarak sağlar; girdi akışını döngünün kendisi seçmez."
},
    "why": {
      "en": "Choosing pre-test or post-test repetition changes edge-case behavior. A countdown starting at zero should normally run zero times with while; with do while it performs the body once. Write a test for that boundary instead of assuming the two forms are interchangeable.",
      "tr": "Önce veya sonra sınama sınır durumunu değiştirir. Sıfırdan başlayan geri sayım while ile normalde sıfır tur yapmalı; do while ile gövde bir kez çalışır. İki biçimi eşdeğer varsaymak yerine bu sınırı sınayın."
    },
    "how": {
      "en": "The first example prints one marker even though again is false. The second halves a positive value until it reaches 1. Each pass changes value before the condition is reevaluated, which gives a clear stopping argument for the supplied value.\n\nThe menu example separates reading, deciding and reporting. Choice 1 reads two operands, choice 0 quits, and other integers are rejected. Every read is checked, so EOF also exits. The supplied lines are a replayable conversation, not live input. The arithmetic is small and bounded; do not use platform-specific screen clearing or shell commands.",
      "tr": "İlk örnek again yanlış olsa bile bir işaret yazar. İkincisi pozitif değeri 1’e ulaşana kadar yarıya böler. Her tur koşul yeniden değerlendirilmeden value değişir; verilen değer için bitiş gerekçesi açıktır.\n\nMenü örneği okuma, karar verme ve raporlamayı ayırır. 1 seçimi iki işlem terimini okur; 0 çıkar, diğer tamsayılar reddedilir. Her okuma kontrol edilir; EOF de çıkış sağlar. Verilen satırlar canlı giriş değil, yeniden oynatılabilir konuşmadır. Aritmetik küçük ve sınırlıdır; platforma özel ekran temizleme veya kabuk komutu kullanmayın."
    },
    "syntax": "do { /* action */ } while (condition);",
    "keywords": [
      "do while",
      "post test",
      "at least once",
      "en az bir",
      "sondan koşul"
    ],
    "commonMistakes": [
      {
        "en": "Unlike an ordinary while block, do while needs a semicolon after its condition.",
        "tr": "Normal while bloğundan farklı olarak do while koşulundan sonra noktalı virgül ister."
      }
    ],
    "examples": [
      {
        "id": "example",
        "title": {
          "en": "One guaranteed pass",
          "tr": "Garanti edilen tek tur"
        },
        "explanation": {
          "en": "The false condition is checked only after the marker has been printed.",
          "tr": "Yanlış koşul ancak işaret yazdırıldıktan sonra sınanır."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    bool again{false};\n    do { cout << \"Once\"; } while (again);\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "Once"
        }
      },
      {
        "id": "example",
        "title": {
          "en": "Repeated halving",
          "tr": "Tekrarlı yarıya bölme"
        },
        "explanation": {
          "en": "The body produces 4, 2 and 1; only then does value > 1 become false.",
          "tr": "Gövde 4, 2 ve 1 üretir; ancak sonra value > 1 yanlış olur."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int value{8};\n    do { value /= 2; cout << value; } while (value > 1);\n    return 0;\n}",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "421"
        }
      },
      {
        "id": "input-menu",
        "title": {
          "en": "A finite input menu",
          "tr": "Sonlu girdi menüsü"
        },
        "explanation": {
          "en": "The invalid choice is reported, then the sum is calculated, and 0 ends the loop. Missing operands end the program safely.",
          "tr": "Geçersiz seçim bildirilir, sonra toplam hesaplanır ve 0 döngüyü bitirir. Eksik işlem terimleri programı güvenle sonlandırır."
        },
        "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int choice{};\n    do {\n        cout << \"1 sum, 0 quit: \";\n        if (!(cin >> choice)) { break; }\n        if (choice == 1) {\n            int a{}, b{};\n            if (!(cin >> a >> b)) { break; }\n            cout << \"Sum: \" << a + b << \"\\n\";\n        } else if (choice != 0) {\n            cout << \"Unknown\\n\";\n        }\n    } while (choice != 0);\n    return 0;\n}",
        "stdin": "7\n1 6 -2\n0\n",
        "runtime": "clang-wasi",
        "executable": true,
        "expectedOutput": {
          "kind": "stdout",
          "value": "1 sum, 0 quit: Unknown\n1 sum, 0 quit: Sum: 4\n1 sum, 0 quit: "
        }
      }
    ],
    "practice": {
      "prompt": {
        "en": "Process a finite menu: command 1 reads two small integers and prints their sum on a new line; 0 quits; every other integer prints Unknown on a new line. EOF or missing operands exits safely. Print no prompts. Equivalent loop structures are accepted.",
        "tr": "Sonlu menüyü işleyin: 1 komutu iki küçük tamsayı okuyup toplamı yeni satıra yazar; 0 çıkar; diğer her tamsayı yeni satırda Unknown yazar. EOF veya eksik işlem terimleri güvenle çıkar. İstem yazdırmayın. Eşdeğer döngü yapıları kabul edilir."
      },
      "hint": {
        "en": "Read the command, check extraction, then branch. Always allow EOF to end the loop.",
        "tr": "Komutu okuyun, okuma başarısını kontrol edip dallanın. EOF durumunun döngüyü bitirmesine her zaman izin verin."
      },
      "code": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int command{};\n    cin >> command;\n    return 0;\n}",
      "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int command{};\n    do {\n        if (!(cin >> command)) { break; }\n        if (command == 1) {\n            int a{}, b{};\n            if (!(cin >> a >> b)) { break; }\n            cout << a + b << \"\\n\";\n        } else if (command != 0) {\n            cout << \"Unknown\\n\";\n        }\n    } while (command != 0);\n    return 0;\n}",
      "stdin": "1 6 -2\n0\n",
      "expectedOutput": "4\n"
    }
  },
  {
    category: "control", slug: "loop-control", difficulty: "beginner", requires: ["do-while"],
    title: bi("break, continue and nested loops", "break, continue ve iç içe döngüler"),
    summary: bi("Exit or skip the nearest loop and reason about inner-loop repetition.", "En yakın döngüden çıkın veya tur atlayın; iç döngü tekrarını izleyin."),
    what: bi("break exits the nearest enclosing loop or switch. continue skips the rest of the current iteration. In a for loop, continue still proceeds to the update expression; in while, it proceeds to the next condition test, so an update placed later in the body would be skipped.\n\nA nested loop starts its inner loop for each outer iteration. With two rows and three columns, the inner body runs six times. A break in the inner loop does not exit the outer loop. Keep counters distinct and choose bounds that match the intended number of positions.", "break en yakın çevreleyen döngü veya switch’ten çıkar. continue mevcut turun kalanını atlar. for içinde continue yine güncelleme ifadesine gider; while içinde sonraki koşul sınamasına gider, bu yüzden gövdede daha sonraki güncelleme atlanabilir.\n\nİç içe döngüde her dış tur için iç döngü başlar. İki satır ve üç sütunda iç gövde altı kez çalışır. İç döngüdeki break dış döngüden çıkarmaz. Sayaçları farklı tutup amaçlanan konum sayısına uygun sınırlar seçin."),
    why: bi("Early exits can make a search or validation loop clearer, but scattered exits can hide termination rules. A flag or a small helper function can express a multi-level exit when needed. Avoid goto for ordinary loop tasks; structured loops make the possible paths visible.", "Erken çıkış arama veya doğrulama döngüsünü netleştirebilir; dağınık çıkışlar bitiş kurallarını gizleyebilir. Gerektiğinde bayrak veya küçük yardımcı fonksiyon çok düzeyli çıkışı ifade edebilir. Normal döngü işleri için goto kullanmayın; yapısal döngüler yolları görünür kılar."),
    how: bi("The filter skips 2 and stops before printing 5, producing 134. The grid prints three markers per row and a newline after each row. Count the inner-body executions separately from the newline statements placed in the outer body.", "Filtre 2’yi atlar ve 5’i yazdırmadan durarak 134 üretir. Izgara her satırda üç işaret, her satır sonunda yeni satır yazar. İç gövde yürütmelerini dış gövdedeki yeni satır deyimlerinden ayrı sayın."),
    syntax: "if (skip) { continue; }\nif (done) { break; }", keywords: ["break", "continue", "nested loop", "off-by-one", "iç içe döngü", "çıkış"],
    commonMistakes: [bi("An inner break affects only the nearest loop. A continue can bypass a while counter update.", "İçteki break yalnızca en yakın döngüyü etkiler. continue, while sayaç güncellemesini atlayabilir.")],
    examples: [s(bi("Skip and stop", "Atlayın ve durun"), bi("2 is skipped; reaching 5 exits the loop before insertion.", "2 atlanır; 5’e ulaşmak eklemeden önce döngüden çıkarır."), p("for (int i{1}; i <= 6; ++i) {\n    if (i == 2) { continue; }\n    if (i == 5) { break; }\n    cout << i;\n}"), "134"), s(bi("Two-dimensional repetition", "İki boyutlu tekrar"), bi("The inner counter restarts at zero for each row; the newline belongs to the outer body.", "İç sayaç her satırda sıfırdan başlar; yeni satır dış gövdeye aittir."), p('for (int row{0}; row < 2; ++row) {\n    for (int column{0}; column < 3; ++column) { cout << "*"; }\n    cout << "\\n";\n}'), "***\n***\n")],
    practice: practice(bi("Print odd values from 1 through 7 using continue to skip even values.", "Çiftleri continue ile atlayarak 1’den 7’ye tek değerleri yazdırın."), bi("Continue when i % 2 == 0; insert i otherwise.", "i % 2 == 0 iken continue yapın; aksi durumda i değerini ekleyin."), p("for (int i{1}; i <= 7; ++i) { cout << i; }"), p("for (int i{1}; i <= 7; ++i) {\n    if (i % 2 == 0) { continue; }\n    cout << i;\n}"), "1357"),
  },
];
