import { bi, sample as s, practice as p, type CsharpLessonSpec } from "./authoring";
export const control:CsharpLessonSpec[] = [
  {
    category:"control",slug:"conditions",difficulty:"beginner",requires:["comparisons-and-logic"],
    title:bi("Choose a path with if and else","if ve else ile yol seçin"),
    summary:bi("Execute a block only when its Boolean condition holds.","Bloğu yalnız boolean koşulu sağlandığında yürütün."),
    what:bi("if (condition) executes its statement when condition is true. Braces group several statements into one block. else supplies the alternative when the condition is false. An else if chain tests later conditions only after earlier ones fail.\n\nWrite the cases in the order the rule requires. Two independent if statements can both execute; an if/else chain selects one branch. An accidental semicolon directly after if ends its controlled statement, leaving a following block unconditional. Indentation helps a person, but braces and grammar determine control flow.","if (koşul) koşul true iken deyimini yürütür. Süslü parantez birçok deyimi tek blokta gruplar. else koşul false iken alternatifi sağlar. else if zinciri sonraki koşulu ancak öncekiler başarısızsa sınar.\n\nDurumları kuralın gerektirdiği sırada yazın. Bağımsız iki if de çalışabilir; if/else zinciri tek dal seçer. if sonrasına yanlışlıkla konan noktalı virgül denetlenen deyimi bitirip sonraki bloğu koşulsuz bırakır. Girinti insana yardım eder; akışı süslü parantez ve dilbilgisi belirler."),
    why:bi("A branch makes a rule visible instead of hiding it inside a long calculation. Test inputs on both sides of every boundary, including the exact boundary itself.","Dal kuralı uzun hesapta gizlemek yerine görünür yapar. Tam sınır dâhil her sınırın iki yanından girdi sınayın."),
    how:bi("The score chain handles the most restrictive threshold first. The input sample combines parsing and a range check so that valid numeric syntax alone is not mistaken for an acceptable count.","Puan zinciri önce en dar eşiği ele alır. Girdi örneği ayrıştırmayla aralık denetimini birleştirir; yalnız geçerli sayı sözdizimi kabul edilebilir adet sanılmaz."),
    syntax:"if (condition) { /* yes */ } else { /* no */ }",keywords:["if","else","else if","branch","koşul","dal"],
    commonMistakes:[bi("Do not add a semicolon between if(condition) and its block. Check an assignment/comparison mix-up instead of trusting indentation.","if(koşul) ile bloğu arasına noktalı virgül eklemeyin. Girintiye güvenmek yerine atama/karşılaştırma karışmasını denetleyin.")],
    examples:[s("One selected grade","Tek seçilen derece",bi("Once a branch matches, later alternatives are skipped.","Dal eşleşince sonraki alternatifler atlanır."),'int score = 8;\nif (score >= 9) { Console.WriteLine("high"); }\nelse if (score >= 5) { Console.WriteLine("pass"); }\nelse { Console.WriteLine("retry"); }',"pass"),s("Validate a count","Adedi doğrulayın",bi("Both numeric syntax and the nonnegative rule must hold.","Sayısal sözdizimi ve negatif olmama kuralı birlikte sağlanmalıdır."),'if (int.TryParse(Console.ReadLine(), out int count) && count >= 0)\n{ Console.WriteLine(count); }\nelse { Console.WriteLine("invalid"); }',"invalid","-2")],
    practice:p(bi("Print eligible only for ages at least 18; age 18 must pass.","Yalnız en az 18 yaşta eligible yazdırın; 18 geçmeli."),bi("Decide whether the boundary belongs to the accepted side.","Sınırın kabul edilen tarafta olup olmadığına karar verin."),'int age = 18;\nif (age > 18) Console.WriteLine("eligible"); else Console.WriteLine("wait");','int age = 18;\nif (age >= 18) Console.WriteLine("eligible"); else Console.WriteLine("wait");',"eligible"),
  },
  {
    category:"control",slug:"switch-expressions",difficulty:"beginner",requires:["conditions","formatting-output"],
    title:bi("Switch statements and switch expressions","Switch deyimleri ve switch ifadeleri"),
    summary:bi("Map discrete choices to actions or values with an explicit fallback.","Ayrık seçimleri açık yedek durumla eyleme veya değere eşleyin."),
    what:bi("A switch statement selects a matching case. A case normally ends with break, return or another permitted transfer; C# does not allow arbitrary implicit fall-through from a nonempty case to the next. default handles the unmatched case.\n\nA switch expression produces a value. Each arm has a pattern, => and a result expression; commas separate arms. _ is a discard pattern matching the remaining cases. The arrow here separates a pattern from its result; the same token has other uses, including lambdas later. More structural patterns follow after types and objects.","Switch deyimi eşleşen case seçer. Case normalde break, return veya izin verilen başka aktarım ile biter; C# dolu case’den sonrakine keyfî örtük düşüşe izin vermez. default eşleşmeyeni ele alır.\n\nSwitch ifadesi değer üretir. Her kol örüntü, => ve sonuç ifadesi taşır; virgül kolları ayırır. _ kalan durumları eşleyen discard örüntüsüdür. Buradaki ok örüntüyü sonucundan ayırır; aynı token ileride lambda dâhil başka kullanım taşır. Yapısal örüntüler tür ve nesnelerden sonra gelir."),
    why:bi("A compact mapping is easier to scan than several unrelated comparisons. A fallback documents what happens when an unexpected command or code arrives.","Küçük eşleme ilgisiz birçok karşılaştırmadan kolay taranır. Yedek kol beklenmeyen komut veya kod geldiğinde ne olacağını belgeler."),
    how:bi("Use a statement when the branch performs actions and an expression when it selects a value. In either case specify behavior for unsupported values instead of assuming the input is one of two examples.","Dal eylem gerçekleştiriyorsa deyim, değer seçiyorsa ifade kullanın. İkisinde de girdiyi iki örnekten biri varsaymak yerine desteklenmeyen değer davranışını belirtin."),
    syntax:'string label = code switch { 1 => "one", _ => "other" };',keywords:["switch","case","default","switch expression","örüntü"],
    commonMistakes:[bi("A switch expression without a matching arm can throw at runtime. An enum's named members do not prove no other numeric value is possible.","Eşleşen kolu olmayan switch ifadesi yürütmede istisna atabilir. Enum’un adlandırılmış üyeleri başka sayı gelmeyeceğini kanıtlamaz.")],
    examples:[s("Choose an action","Eylem seçin",bi("break ends the selected switch case.","break seçilen switch durumunu bitirir."),'string command = "save";\nswitch (command) { case "save": Console.WriteLine("saved"); break; default: Console.WriteLine("unknown"); break; }',"saved"),s("Choose a label","Etiket seçin",bi("The expression returns the value for its matched arm.","İfade eşleşen kolun değerini döndürür."),'int code = 2;\nstring label = code switch { 1 => "one", 2 => "two", _ => "other" };\nConsole.WriteLine(label);',"two")],
    practice:p(bi("Map code 3 to other by adding a fallback arm.","Yedek kol ekleyerek 3 kodunu other değerine eşleyin."),bi("The discard pattern _ catches remaining values.","_ discard örüntüsü kalan değerleri yakalar."),'int code = 3;\nConsole.WriteLine(code switch { 1 => "one", 2 => "two", _ => "missing" });','int code = 3;\nConsole.WriteLine(code switch { 1 => "one", 2 => "two", _ => "other" });',"other"),
  },
  {
    category:"control",slug:"for-loops",difficulty:"beginner",requires:["conditions","arithmetic-and-conversions"],
    title:bi("Count finite work with for","for ile sonlu işi sayın"),
    summary:bi("Follow initialization, condition, body and update in their actual order.","Başlatma, koşul, gövde ve güncellemeyi gerçek sırasıyla izleyin."),
    what:bi("for (initialization; condition; update) runs initialization once, tests before each iteration and performs the update after the body. The two semicolons separate those roles. A counter initialized to 0 with i < 3 visits 0, 1 and 2, excluding the upper bound.\n\nA counter declared in the for initializer is scoped to the loop. The body must make progress toward a condition becoming false, unless a deliberate exit occurs. A loop is not automatically safe merely because it starts with a small number: an incorrect update can prevent termination.","for (başlatma; koşul; güncelleme) başlatmayı bir kez, denetimi her turdan önce, güncellemeyi gövdeden sonra yapar. İki noktalı virgül rolleri ayırır. 0’dan başlayıp i < 3 kullanan sayaç üst sınırı dışlayarak 0, 1 ve 2 ziyaret eder.\n\nfor başlatıcısında bildirilen sayaç döngü kapsamında kalır. Bilinçli çıkış yoksa gövde koşulun false olmasına doğru ilerlemelidir. Döngü küçük sayıyla başlıyor diye otomatik güvenli değildir; yanlış güncelleme sonlanmayı engelleyebilir."),
    why:bi("State whether the upper boundary is included before writing a loop. A small table of counter values often reveals one-too-many iterations faster than changing < and <= at random.","Döngüyü yazmadan üst sınırın içerilip içerilmediğini belirtin. Küçük sayaç tablosu bir fazla turu < ve <= rastgele değiştirmekten hızlı gösterir."),
    how:bi("The first sample prints visited counters; the second keeps an accumulator outside the body. A new accumulator declared inside each iteration would restart rather than retain the running total.","İlk örnek ziyaret edilen sayacı yazar; ikincisi biriktiriciyi gövdenin dışında tutar. Her turda içte bildirilen yeni biriktirici toplamı korumak yerine baştan başlar."),
    syntax:"for (int i = 0; i < count; i++) { /* work */ }",keywords:["for","counter","loop","off by one","sayaç","döngü"],
    commonMistakes:[bi("Do not update the counter in both the body and the update clause unless that extra step is intentional.","Ek adım amaçlanmıyorsa sayacı hem gövdede hem güncelleme bölümünde değiştirmeyin.")],
    examples:[s("An excluded upper bound","Dışlanan üst sınır",bi("The test occurs before each display.","Denetim her gösterimden önce gerçekleşir."),"for (int i = 0; i < 3; i++) Console.WriteLine(i);","0\n1\n2"),s("A running total","Biriken toplam",bi("The total survives the next iteration.","Toplam sonraki tura korunur."),"int total = 0;\nfor (int n = 1; n <= 4; n++) { total += n; }\nConsole.WriteLine(total);","10")],
    practice:p(bi("Print exactly 0 and 1, once each.","Tam olarak 0 ve 1 değerlerini birer kez yazdırın."),bi("Exclude 2 with the upper-bound test.","Üst sınır denetimiyle 2’yi dışlayın."),"for (int i = 0; i <= 2; i++) Console.WriteLine(i);","for (int i = 0; i < 2; i++) Console.WriteLine(i);","0\n1"),
  },
  {
    "category": "control",
    "slug": "while-and-do",
    "difficulty": "beginner",
    "requires": [
      "for-loops",
      "console-input",
      "parsing-input"
    ],
    "title": {
      "en": "Pre-test and post-test loops",
      "tr": "Ön ve son koşullu döngüler"
    },
    "summary": {
      "en": "Choose whether a first attempt happens before checking the condition.",
      "tr": "İlk denemenin koşul sınanmadan önce olup olmayacağını seçin."
    },
    "what": {
      "en": "while tests its Boolean condition before the body, so zero iterations are possible. do { body } while (condition); tests after the body and runs at least once. Its trailing semicolon is part of the syntax.\n\nBoth forms need a termination argument: identify what changes and why the condition eventually becomes false. Console.ReadLine reaching EOF does not wait for new text in this host. A loop that repeatedly retries exhausted input can therefore become an accidental busy loop rather than an interactive conversation.",
      "tr": "while boolean koşulunu gövdeden önce sınar; sıfır tur mümkün olur. do { gövde } while (koşul); sonradan sınar ve en az bir kez çalışır. Sondaki noktalı virgül sözdiziminin parçasıdır.\n\nİki biçim de sonlanma gerekçesi ister: neyin değiştiğini ve koşulun neden sonunda false olduğunu belirleyin. Bu ortamda EOF’ye ulaşan Console.ReadLine yeni metin beklemez. Tükenmiş girdiyi sürekli yeniden deneyen döngü etkileşimli konuşma yerine yanlışlıkla meşgul döngü olabilir."
    },
    "why": {
      "en": "A loop form should express whether an initial attempt is required. Stop can terminate this disposable Worker, but that control is a recovery tool, not proof your loop is correct.",
      "tr": "Döngü biçimi ilk denemenin gerekip gerekmediğini anlatmalıdır. Durdur tek kullanımlık Worker’ı sonlandırabilir; bu toparlanma aracı döngünün doğruluk kanıtı değildir."
    },
    "how": {
      "en": "The countdown decrements the exact value being tested. The post-test example starts with a false stopping rule yet still performs its first body, making the difference observable.\n\nWhen reading input, retry only while lines exist. The added example uses TryParse for expected format errors, rejects negative quantities separately, and exits on null. An empty string is a supplied but invalid number; null is EOF. This runner consumes predefined stdin, so it never pauses for a new keyboard response.",
      "tr": "Geri sayım tam olarak sınanan değeri azaltır. Son koşullu örnekte denetim false olsa bile ilk gövde yapılır; fark gözlenebilir olur.\n\nGirdi okurken yalnızca satır bulunduğu sürece yeniden deneyin. Ek örnek beklenen biçim hatalarında TryParse kullanır, negatif miktarı ayrıca reddeder ve null durumunda çıkar. Boş string verilmiş fakat geçersiz sayıdır; null EOF demektir. Bu çalıştırıcı hazır stdin tüketir; yeni klavye yanıtı için duraklamaz."
    },
    "syntax": "while (condition) { /* progress */ }\ndo { /* attempt */ } while (condition);",
    "keywords": [
      "while",
      "do while",
      "termination",
      "EOF",
      "sonlanma"
    ],
    "commonMistakes": [
      {
        "en": "A condition that is never updated can keep the loop alive forever. Do not confuse reading exhausted input with waiting for a user.",
        "tr": "Hiç güncellenmeyen koşul döngüyü sonsuz tutabilir. Tükenmiş girdi okumayı kullanıcı beklemekle karıştırmayın."
      }
    ],
    "examples": [
      {
        "id": "sample",
        "title": {
          "en": "Count down",
          "tr": "Geri sayın"
        },
        "explanation": {
          "en": "Each pass reduces the remaining work.",
          "tr": "Her tur kalan işi azaltır."
        },
        "code": "int remaining = 2;\nwhile (remaining > 0) { Console.WriteLine(remaining); remaining--; }",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "expectedOutput": {
          "kind": "stdout",
          "value": "2\n1"
        }
      },
      {
        "id": "sample",
        "title": {
          "en": "Run at least once",
          "tr": "En az bir kez çalışın"
        },
        "explanation": {
          "en": "The first body precedes the false condition check.",
          "tr": "İlk gövde false koşul denetiminden önce gelir."
        },
        "code": "int attempts = 0;\ndo { attempts++; } while (attempts < 0);\nConsole.WriteLine(attempts);",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "expectedOutput": {
          "kind": "stdout",
          "value": "1"
        }
      },
      {
        "id": "retry-input",
        "title": {
          "en": "Retry until valid or EOF",
          "tr": "Geçerli değere veya EOF durumuna kadar deneyin"
        },
        "explanation": {
          "en": "The first two lines are invalid; the third is accepted. Replace stdin with an empty buffer to observe EOF without an infinite loop.",
          "tr": "İlk iki satır geçersizdir; üçüncü kabul edilir. Sonsuz döngü olmadan EOF görmek için stdin tamponunu boşaltın."
        },
        "code": "string? line;\nwhile ((line = Console.ReadLine()) != null)\n{\n    if (int.TryParse(line, out int quantity) && quantity >= 0)\n    {\n        Console.WriteLine($\"Accepted: {quantity}\");\n        break;\n    }\n    Console.WriteLine(\"Invalid\");\n}",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "stdin": "tea\n-1\n4\n",
        "expectedOutput": {
          "kind": "stdout",
          "value": "Invalid\nInvalid\nAccepted: 4"
        }
      }
    ],
    "practice": {
      "prompt": {
        "en": "Print the countdown 3, 2, 1 and terminate.",
        "tr": "3, 2, 1 geri sayımını yazdırıp sonlanın."
      },
      "hint": {
        "en": "Decrease remaining after each print.",
        "tr": "Her yazdırmadan sonra remaining azaltın."
      },
      "code": "int remaining = 3;\nwhile (remaining > 0) { Console.WriteLine(remaining); remaining = 0; }",
      "solution": "int remaining = 3;\nwhile (remaining > 0) { Console.WriteLine(remaining); remaining--; }",
      "expectedOutput": "3\n2\n1"
    }
  },
  {
    category:"control",slug:"loop-control",difficulty:"beginner",requires:["while-and-do","conditions"],
    title:bi("break, continue and early return","break, continue ve erken return"),
    summary:bi("Distinguish leaving a loop, skipping one iteration and leaving the current function.","Döngüden çıkmayı, tek turu atlamayı ve geçerli fonksiyondan çıkmayı ayırın."),
    what:bi("break exits the nearest enclosing loop or switch. continue skips the rest of the current loop body and begins the next iteration; a for loop still performs its update. Neither keyword means exit every surrounding loop.\n\nreturn exits the current method or the generated top-level entry point. It can prevent invalid input from reaching later work. A value-returning method uses return with a compatible value, introduced with methods. In a while loop, placing the only state update after a continue can accidentally skip all progress.","break en yakın çevreleyen döngü veya switch’ten çıkar. continue geçerli döngü gövdesinin kalanını atlayıp sonraki tura geçer; for yine güncellemesini yapar. Hiçbiri çevreleyen bütün döngülerden çık demek değildir.\n\nreturn geçerli metottan veya üretilen üst düzey giriş noktasından çıkar. Geçersiz girdinin sonraki işe ulaşmasını önleyebilir. Değer döndüren metot uyumlu değerle return kullanır; bu metotlarla tanıtılır. while içinde tek durum güncellemesi continue sonrasındaysa bütün ilerleme yanlışlıkla atlanabilir."),
    why:bi("An early exit can make a boundary explicit instead of nesting many unrelated branches. Trace the exact target of the exit so cleanup and remaining work are not misunderstood.","Erken çıkış ilgisiz birçok dalı iç içe kurmak yerine sınırı açık edebilir. Temizlik ve kalan iş yanlış anlaşılmasın diye çıkışın tam hedefini izleyin."),
    how:bi("The first sample filters one value then exits at another. The second rejects a negative count with return before its normal output; the source has no unreachable statement after an unconditional return.","İlk örnek bir değeri atlayıp başka değerde çıkar. İkincisi normal çıktıdan önce negatif adedi return ile reddeder; koşulsuz return sonrası erişilmez deyim içermez."),
    syntax:"if (skip) continue;\nif (done) break;\nif (invalid) return;",keywords:["break","continue","return","exit","erken çıkış"],
    commonMistakes:[bi("continue in a while loop does not perform an update for you. Confirm a progress step occurs on every path that repeats.","while içindeki continue sizin yerinize güncelleme yapmaz. Tekrarlayan her yolda ilerleme adımı olduğunu doğrulayın.")],
    examples:[s("Skip and stop","Atlayın ve durun",bi("2 is skipped and 4 terminates the nearest loop.","2 atlanır; 4 en yakın döngüyü bitirir."),"for (int n = 1; n <= 5; n++) { if (n == 2) continue; if (n == 4) break; Console.WriteLine(n); }","1\n3"),s("Reject before work","İşten önce reddedin",bi("The early return leaves the top-level program.","Erken return üst düzey programdan çıkar."),'int count = -1;\nif (count < 0) { Console.WriteLine("invalid"); return; }\nConsole.WriteLine(count);',"invalid")],
    practice:p(bi("Print only 1 and 3 from the loop over 1 through 3.","1’den 3’e döngüde yalnız 1 ve 3 yazdırın."),bi("Skip 2 with continue rather than ending the loop.","Döngüyü bitirmek yerine continue ile 2’yi atlayın."),"for (int n = 1; n <= 3; n++) { if (n == 2) break; Console.WriteLine(n); }","for (int n = 1; n <= 3; n++) { if (n == 2) continue; Console.WriteLine(n); }","1\n3"),
  },
  {
    category:"control",slug:"nested-loops-debugging",difficulty:"beginner",requires:["for-loops","loop-control"],
    title:bi("Nested loops and boundary traces","İç içe döngüler ve sınır izleri"),
    summary:bi("Follow each counter independently and check how much work is really repeated.","Her sayacı ayrı izleyip gerçekte ne kadar iş tekrarlandığını denetleyin."),
    what:bi("A nested loop completes its inner iterations for each outer iteration. For two rows and three columns, visiting every pair performs six bodies, not five. Give the counters different names and identify which one changes fastest.\n\nBoundary mistakes often appear at empty input, a single item or the last permitted position. Write the visited values before optimizing the loop. break exits only the nearest loop; an outer loop can continue after the inner break. Larger products of iteration counts also matter for performance.","İç içe döngü her dış tur için iç turları tamamlar. İki satır ve üç sütunda her çifti ziyaret etmek beş değil altı gövde yürütür. Sayaçlara farklı ad verip hangisinin daha hızlı değiştiğini belirleyin.\n\nSınır yanlışları çoğu kez boş girdide, tek öğede veya son izinli konumda görünür. Döngüyü optimize etmeden ziyaret edilen değerleri yazın. break yalnız en yakın döngüden çıkar; iç break sonrası dış döngü devam edebilir. Tur sayılarının büyüyen çarpımı performans için de önemlidir."),
    why:bi("A correct small trace is a reusable test for a later array or grid algorithm. Counting work also exposes an unexpectedly expensive inner operation.","Doğru küçük iz ilerideki dizi veya ızgara algoritması için yeniden kullanılabilir testtir. İşi saymak beklenmedik pahalı iç işlemi de görünür yapar."),
    how:bi("The pair trace shows the inner counter resetting for each new row. The work-count sample excludes both upper bounds and verifies the product directly.","Çift izi her yeni satırda iç sayacın başa döndüğünü gösterir. İş sayımı iki üst sınırı da dışlar ve çarpımı doğrudan doğrular."),
    syntax:"for (int row = 0; row < rows; row++)\n  for (int column = 0; column < columns; column++) { /* pair */ }",keywords:["nested loops","boundary","off-by-one","trace","iç içe","sınır"],
    commonMistakes:[bi("Do not update the outer counter in the inner loop by mistake. Trace a two-by-two case before a large dataset.","İç döngüde yanlışlıkla dış sayacı güncellemeyin. Büyük veriden önce ikiye iki durumu izleyin.")],
    examples:[s("Trace the pairs","Çiftleri izleyin",bi("The column changes before the row advances.","Satır ilerlemeden sütun değişir."),'for (int row = 0; row < 2; row++)\n  for (int col = 0; col < 2; col++) Console.WriteLine($"{row}:{col}");',"0:0\n0:1\n1:0\n1:1"),s("Count actual work","Gerçek işi sayın",bi("Two outer iterations each perform three inner iterations.","İki dış turun her biri üç iç tur gerçekleştirir."),"int visits = 0;\nfor (int row = 0; row < 2; row++)\n  for (int col = 0; col < 3; col++) visits++;\nConsole.WriteLine(visits);","6")],
    practice:p(bi("Count exactly six visits in a 2-by-3 grid.","2’ye 3 ızgarada tam altı ziyaret sayın."),bi("Both upper bounds should be excluded.","İki üst sınır da dışlanmalı."),"int visits = 0;\nfor (int row = 0; row <= 2; row++)\n  for (int col = 0; col < 3; col++) visits++;\nConsole.WriteLine(visits);","int visits = 0;\nfor (int row = 0; row < 2; row++)\n  for (int col = 0; col < 3; col++) visits++;\nConsole.WriteLine(visits);","6"),
  },
];
