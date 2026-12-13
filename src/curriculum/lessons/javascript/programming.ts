import { bi, sample as s, practice as p, host, type JavascriptLessonSpec } from "./authoring";
export const programming: JavascriptLessonSpec[] = [
  {
    category:"programming", slug:"programming", difficulty:"beginner", requires:[],
    title:bi("What does a program do?","Bir program ne yapar?"),
    summary:bi("Turn an intention into precise instructions with an observable result.","Bir amacı gözlenebilir sonuç üreten açık yönergelere dönüştürün."),
    what:bi("A program is a set of instructions written so a computer can carry them out. The computer follows the instructions given, not the intention in the author's head. Source code is the text you write; running it asks an execution environment to perform those instructions.\n\nIn these first examples, console.log means display the supplied text as output. Read the lines from top to bottom. The next lessons unpack the spelling and punctuation; you do not need to memorize the entire language to observe two instructions in order.","Program, bilgisayarın yerine getirebileceği biçimde yazılmış yönergeler bütünüdür. Bilgisayar yazarın zihnindeki amacı değil, verilen yönergeleri izler. Kaynak kod yazdığınız metindir; çalıştırma, bir yürütme ortamından bu yönergeleri yerine getirmesini ister.\n\nİlk örneklerde console.log verilen metni çıktı olarak gösterir. Satırları yukarıdan aşağı okuyun. Sonraki dersler yazımı ve noktalama işaretlerini açar; iki yönergenin sırasını görmek için bütün dili ezberlemeniz gerekmez."),
    why:bi("Breaking a task into observable steps makes mistakes easier to locate. A displayed result lets you compare what happened with what you expected; a computer cannot decide whether your chosen steps solve the right problem.","İşi gözlenebilir adımlara ayırmak hatanın yerini bulmayı kolaylaştırır. Görünen sonuç, olanla beklediğinizi karşılaştırmanızı sağlar; bilgisayar seçilen adımların doğru problemi çözüp çözmediğine karar veremez."),
    how:bi("Run the two messages, then swap their lines. The output changes order because these instructions execute sequentially. Output is a report produced by the program, not a change to the lesson page itself.","İki iletiyi çalıştırıp satırların yerini değiştirin. Yönergeler sırayla yürütüldüğü için çıktı sırası değişir. Çıktı programın ürettiği rapordur; ders sayfasının kendisini değiştirmez."),
    syntax:'console.log("A step");', keywords:["program","source","instruction","programlama","yönerge"],
    commonMistakes:[bi("A computer does not fill in omitted steps or correct an incorrect goal. State the expected result before changing the code.","Bilgisayar atlanan adımları tamamlamaz veya yanlış amacı düzeltmez. Kodu değiştirmeden beklenen sonucu belirtin.")],
    examples:[s("Two instructions","İki yönerge",bi("Each display instruction produces its own output line.","Her görüntüleme yönergesi kendi çıktı satırını üretir."),'console.log("Prepare");\nconsole.log("Serve");',"Prepare\nServe"),s("Order matters","Sıra önemlidir",bi("Reversing instructions reverses these messages.","Yönergeleri ters çevirmek bu iletileri ters sıraya koyar."),'console.log("Serve");\nconsole.log("Prepare");',"Serve\nPrepare")],
    practice:p(bi("Display Open, then Close, on separate lines.","Ayrı satırlarda önce Open, sonra Close gösterin."),bi("Use two display instructions in the required order.","Gereken sırayla iki görüntüleme yönergesi kullanın."),'console.log("Close");','console.log("Open");\nconsole.log("Close");',"Open\nClose"),
  },
  {
    "category": "programming",
    "slug": "javascript-and-hosts",
    "difficulty": "beginner",
    "requires": [
      "programming"
    ],
    "title": {
      "en": "JavaScript, ECMAScript and its hosts",
      "tr": "JavaScript, ECMAScript ve ortamları"
    },
    "summary": {
      "en": "Separate the language from the browser, server and educational runtime that run it.",
      "tr": "Dili, onu çalıştıran tarayıcıdan, sunucudan ve eğitim ortamından ayırın."
    },
    "what": {
      "en": "JavaScript is a programming language. ECMAScript is the specification for its core rules, such as evaluating arithmetic and calling functions. A host supplies extra facilities: a browser page provides a document; Node.js provides server and file APIs. Those facilities are not all part of the language itself.\n\nForMethods runs your JavaScript in a disposable isolated Worker. It captures console output and supports language built-ins, but intentionally removes document access, network transports and persistent storage. A program can be valid JavaScript yet require a different host.",
      "tr": "JavaScript bir programlama dilidir. ECMAScript, aritmetiği değerlendirme ve fonksiyon çağırma gibi çekirdek kuralların belirtimidir. Ortam ek olanaklar sunar: tarayıcı sayfası document, Node.js ise sunucu ve dosya API’leri sağlar. Bunların hepsi dilin parçası değildir.\n\nForMethods JavaScript’inizi tek kullanımlık yalıtılmış Worker içinde yürütür. Konsol çıktısını yakalar ve dilin yerleşik araçlarını destekler; document erişimini, ağ taşıyıcılarını ve kalıcı depolamayı bilinçli olarak kaldırır. Geçerli JavaScript başka bir ortam gerektirebilir."
    },
    "why": {
      "en": "Knowing the host prevents a missing API from being mistaken for a language error. A .js file is source text; its extension does not grant filesystem, browser-page or network permission.",
      "tr": "Ortamı bilmek, bulunmayan bir API’yi dil hatası sanmayı önler. .js dosyası kaynak metindir; uzantısı dosya sistemi, tarayıcı sayfası veya ağ izni vermez."
    },
    "how": {
      "en": "A literal calculation has the same core meaning in these hosts. console.log is supplied here as a captured output interface. Read-only examples later name their required host instead of claiming the Worker can do everything a web page can.\n\nHost input APIs differ: browser window.prompt() shows a dialog (returning a string or null when cancelled), while Node.js readline reads a terminal stream. In this isolated ForMethods Worker, prompt(), readline(), and input() read line-by-line from the Standard input (stdin) box before Run and return null when lines end. On a real browser page, still prefer labelled form controls and input/submit events for interactive interfaces.",
      "tr": "Sabitlerle yapılan hesap bu ortamlarda aynı çekirdek anlama sahiptir. console.log burada yakalanan çıktı arayüzü olarak sağlanır. Sonraki salt okunur örnekler Worker’ın sayfadaki her işi yapabildiğini söylemek yerine gereken ortamı belirtir.\n\nOrtama göre girdi API’leri değişir: tarayıcıda window.prompt() iletişim kutusu açar (string veya iptalde null döndürür), Node.js readline ise terminal akışı okur. Bu yalıtılmış ForMethods Worker içinde prompt(), readline() ve input(), Çalıştır öncesinde Standart girdi (stdin) kutusundaki satırları sırayla okur ve girdi bitince null döndürür. Gerçek web sayfalarında etkileşimli arayüzler için yine etiketli form kontrolleriyle input/submit olaylarını tercih edin."
    },
    "syntax": "console.log(\"Runs in this Worker\");",
    "keywords": [
      "ECMAScript",
      "host",
      "browser",
      "Node.js",
      "Worker",
      "ortam"
    ],
    "commonMistakes": [
      {
        "en": "Do not assume browser-page globals or Node.js modules exist merely because a runtime executes JavaScript.",
        "tr": "Bir ortam JavaScript çalıştırıyor diye tarayıcı sayfası globallerinin veya Node.js modüllerinin bulunduğunu varsaymayın."
      }
    ],
    "examples": [
      {
        "id": "sample",
        "title": {
          "en": "Core expression",
          "tr": "Çekirdek ifade"
        },
        "explanation": {
          "en": "The plus sign adds two numeric literals.",
          "tr": "Artı işareti iki sayısal sabiti toplar."
        },
        "code": "console.log(2 + 3);",
        "expectedOutput": {
          "kind": "stdout",
          "value": "5"
        },
        "runtime": "native-worker",
        "executable": true,
        "executionScope": "browser"
      },
      {
        "id": "sample",
        "title": {
          "en": "Captured output",
          "tr": "Yakalanan çıktı"
        },
        "explanation": {
          "en": "This host displays the message in Output.",
          "tr": "Bu ortam iletiyi Çıktı alanında gösterir."
        },
        "code": "console.log(\"JavaScript source\");",
        "expectedOutput": {
          "kind": "stdout",
          "value": "JavaScript source"
        },
        "runtime": "native-worker",
        "executable": true,
        "executionScope": "browser"
      }
    ],
    "practice": {
      "prompt": {
        "en": "Display the result of adding 4 and 5.",
        "tr": "4 ile 5’in toplamını gösterin."
      },
      "hint": {
        "en": "The numeric expression goes inside the call's parentheses.",
        "tr": "Sayısal ifade çağrının parantezleri içine yazılır."
      },
      "code": "console.log(4);",
      "solution": "console.log(4 + 5);",
      "expectedOutput": "9"
    }
  },
  {
    category:"programming",slug:"first-output",difficulty:"beginner",requires:["javascript-and-hosts"],
    title:bi("Your first console.log call","İlk console.log çağrınız"),
    summary:bi("Understand every part of a first message, including quotes, dots and parentheses.","Tırnak, nokta ve parantezler dâhil ilk iletinin her parçasını anlayın."),
    what:bi("console.log(\"Hello, World!\"); is a call: it asks a function to do a job. console names the output facility; the dot selects its log function. Parentheses begin and end the argument list. The quoted text is one argument, the value supplied to the function.\n\nThe quotation marks delimit a string literal; they are not printed. The semicolon terminates this statement. JavaScript is case-sensitive: console.log and Console.Log do not name the same thing. Output appears below the editor after Run; it is not a precomputed reference result.","console.log(\"Hello, World!\"); bir çağrıdır: fonksiyondan iş yapmasını ister. console çıktı aracını adlandırır; nokta onun log fonksiyonunu seçer. Parantezler argüman listesini başlatıp bitirir. Tırnaklı metin bir argümandır, yani fonksiyona verilen değerdir.\n\nTırnaklar string sabitini sınırlar; kendileri yazdırılmaz. Noktalı virgül bu deyimi sonlandırır. JavaScript büyük/küçük harfe duyarlıdır: console.log ile Console.Log aynı şeyi adlandırmaz. Çıktı Çalıştır sonrasında editörün altında görünür; önceden hesaplanmış referans sonuç değildir."),
    why:bi("Reading punctuation as structure makes syntax errors less mysterious. A string is data; the unquoted function name is an instruction about what to do with that data.","Noktalamayı yapı olarak okumak sözdizimi hatalarını anlaşılır kılar. String veridir; tırnaksız fonksiyon adı bu veriyle ne yapılacağını söyleyen yönergedir."),
    how:bi("Single or double quotes can delimit a string if the closing quote matches. Multiple comma-separated arguments are displayed with spaces by this runtime. A line break between calls is different from a newline character inside one string.","Kapanış tırnağı eşleşirse tek veya çift tırnak string sınırı olabilir. Virgülle ayrılan birden çok argüman bu ortamda aralarında boşlukla gösterilir. Çağrılar arasındaki satır sonu, tek string içindeki yeni satır karakterinden farklıdır."),
    syntax:'console.log("Hello, World!");',keywords:["console.log","output","quotes","parentheses","çıktı","parantez"],
    commonMistakes:[bi("Close the quote and the parenthesis separately. Smart quotation marks copied from a word processor are not JavaScript quote delimiters.","Tırnağı ve parantezi ayrı ayrı kapatın. Kelime işlemciden kopyalanan kıvrımlı tırnaklar JavaScript string sınırlayıcısı değildir.")],
    examples:[s("First message","İlk ileti",bi("Only the content between the double quotes is printed.","Yalnız çift tırnaklar arasındaki içerik yazdırılır."),'console.log("Hello, World!");',"Hello, World!"),s("Two arguments","İki argüman",bi("The comma separates arguments; the captured console inserts a space.","Virgül argümanları ayırır; yakalanan konsol araya boşluk ekler."),"console.log('Hello', 'Ada');","Hello Ada")],
    practice:p(bi("Print the exact message I can code!.","Tam olarak I can code! iletisini yazdırın."),bi("Put the entire message inside matching quotes.","İletinin tamamını eşleşen tırnakların içine yazın."),'console.log("Hello");','console.log("I can code!");',"I can code!"),
  },
  {
    category:"programming",slug:"statements-and-comments",difficulty:"beginner",requires:["first-output"],
    title:bi("Statements, comments and source files","Deyimler, yorumlar ve kaynak dosyaları"),
    summary:bi("Separate executable instructions from explanatory notes in a .js file.",".js dosyasında çalıştırılabilir yönergelerle açıklama notlarını ayırın."),
    what:bi("A statement performs an action; an expression produces a value. The string inside a display call is an expression, while the complete call followed by a semicolon is an expression statement. Whitespace separates and lays out source; spaces inside quotes remain part of the value.\n\nA // comment ends at the line break. A /* block comment */ can span lines but cannot nest. Comments explain source to people and do not run. A .js file stores source text; an editor filename such as experiment.js is not itself an output command.","Deyim bir eylem yapar; ifade değer üretir. Görüntüleme çağrısının içindeki string bir ifadedir; noktalı virgülle biten tam çağrı ise ifade deyimidir. Boşluklar kaynağı ayırıp düzenler; tırnak içindeki boşluklar değerin parçası kalır.\n\n// yorumu satır sonunda biter. /* blok yorumu */ birden çok satıra yayılır ama iç içe geçmez. Yorumlar kaynağı insanlara açıklar ve çalışmaz. .js dosyası kaynak metni saklar; experiment.js gibi editör dosya adı kendi başına çıktı komutu değildir."),
    why:bi("Useful comments explain intent or constraints. They do not repair an incorrect instruction, and commenting out a line removes its behavior rather than hiding its output after execution.","Yararlı yorum amaç veya kısıt açıklar. Yanlış yönergeyi düzeltmez; bir satırı yoruma almak çıktısını çalıştıktan sonra saklamak yerine davranışını kaldırır."),
    how:bi("This course writes explicit semicolons. Automatic semicolon insertion has grammar rules, not a promise that every newline ends a statement. Keep an expression returned by return on the same line when functions are introduced later.","Bu kursta açık noktalı virgül kullanılır. Otomatik noktalı virgül eklemenin dilbilgisi kuralları vardır; her satır sonunun deyimi bitireceği sözü değildir. Fonksiyonlar öğrenildiğinde return ile döndürülen ifadeyi aynı satırda tutun."),
    syntax:'// one-line note\n/* longer note */\nconsole.log("run");',keywords:["statement","expression","comment","semicolon","ASI","yorum","deyim"],
    commonMistakes:[bi("A comment marker inside quotes is text. A block comment cannot contain another independently nested block comment.","Tırnak içindeki yorum işareti metindir. Blok yorumu kendi içinde bağımsız başka blok yorumu içeremez.")],
    examples:[s("Explain a step","Adımı açıklayın",bi("The note has no output of its own.","Not kendi başına çıktı üretmez."),'// Show the chosen label.\nconsole.log("Ready");',"Ready"),s("Text is preserved","Metin korunur",bi("The slash characters are inside a string, so they are displayed.","Eğik çizgiler string içindedir; bu nedenle görüntülenir."),'/* This instruction is active. */\nconsole.log("a // b");',"a // b")],
    practice:p(bi("Comment out the first call so only Keep is displayed.","İlk çağrıyı yoruma alın; yalnız Keep görüntülensin."),bi("Prefix the complete first line with //.","İlk satırın tamamının önüne // koyun."),'console.log("Skip");\nconsole.log("Keep");','// console.log("Skip");\nconsole.log("Keep");',"Keep"),
  },
  {
    category:"programming",slug:"reading-errors",difficulty:"beginner",requires:["statements-and-comments"],
    title:bi("Read the first useful error","İlk anlamlı hatayı okuyun"),
    summary:bi("Distinguish unreadable syntax, failed execution and a wrong result.","Okunamayan sözdizimini, başarısız yürütmeyi ve yanlış sonucu ayırın."),
    what:bi("A syntax error means the engine cannot parse the source into a valid program. A runtime error happens while a valid program is executing, for example when it tries to read an unknown name. A logic error can finish successfully while producing the wrong answer.\n\nStart with the first useful message and its location, then inspect the surrounding line. A missing closing quote can make a later symbol look wrong. This Playground executes the whole snippet as one program; a parse failure can prevent even an earlier-looking display call from running.","Sözdizimi hatası, motorun kaynağı geçerli programa ayrıştıramaması demektir. Çalışma zamanı hatası geçerli program yürütülürken, örneğin bilinmeyen ad okunurken oluşur. Mantık hatası ise başarıyla bitip yanlış yanıt üretebilir.\n\nİlk anlamlı ileti ve konumuyla başlayıp çevresindeki satırı inceleyin. Eksik kapanış tırnağı sonraki sembolü hatalı gösterebilir. Bu Kod Alanı tüm parçayı tek program olarak yürütür; ayrıştırma hatası daha önce görünen bir çıktı çağrısını bile engelleyebilir."),
    why:bi("Changing one thing at a time connects a cause to an observation. Successful execution only proves the engine accepted the operations; it does not prove they match your intended calculation.","Bir seferde tek şeyi değiştirmek nedeni gözleme bağlar. Başarılı yürütme yalnız motorun işlemleri kabul ettiğini gösterir; işlemlerin amaçlanan hesapla örtüştüğünü kanıtlamaz."),
    how:bi("The runnable examples show corrected syntax and a corrected answer. To inspect a syntax failure, remove one closing quote, run, then restore it. To inspect an unknown name, remove the quotes from a message; restore them before continuing.","Çalışabilir örnekler düzeltilmiş sözdizimini ve yanıtı gösterir. Sözdizimi hatası için bir kapanış tırnağını silip çalıştırın, sonra geri koyun. Bilinmeyen ad hatası için iletinin tırnaklarını kaldırın; devam etmeden geri ekleyin."),
    syntax:'console.log("A complete call");',keywords:["SyntaxError","ReferenceError","debugging","logic error","hata","ayıklama"],
    commonMistakes:[bi("Do not remove random punctuation until the message disappears. First state what the corrected line is supposed to do.","İleti kaybolana kadar rastgele noktalama silmeyin. Önce düzeltilen satırın ne yapması gerektiğini söyleyin.")],
    examples:[s("Balanced syntax","Dengeli sözdizimi",bi("Both delimiters close before the statement terminator.","İki sınırlayıcı da deyim sonlandırıcısından önce kapanır."),'console.log("Fixed");',"Fixed"),s("Correct the operation","İşlemi düzeltin",bi("Adding the quantities matches this stated goal, unlike subtracting them.","Adetleri toplamak belirtilen amaçla örtüşür; çıkarmak örtüşmez."),"console.log(3 + 2);","5")],
    practice:p(bi("The goal is a total of 10 from 6 and 4. Correct the operation.","Amaç 6 ve 4’ten toplam 10 elde etmek. İşlemi düzeltin."),bi("A valid subtraction can still be the wrong algorithm.","Geçerli çıkarma yine de yanlış algoritma olabilir."),"console.log(6 - 4);","console.log(6 + 4);","10"),
  },
  {
    category:"programming",slug:"developer-tools",difficulty:"beginner",requires:["reading-errors"],
    title:bi("Console and browser developer tools","Konsol ve tarayıcı geliştirici araçları"),
    summary:bi("Use output and source inspection without confusing a page console with the isolated editor.","Sayfa konsolunu yalıtılmış editörle karıştırmadan çıktı ve kaynak incelemesini kullanın."),
    what:bi("Developer tools are a browser's inspection interface. The Console displays messages and accepts expressions in a selected execution context. Sources can show a file and pause at a breakpoint, a chosen location where you inspect state before continuing.\n\nForMethods Output contains only the educational Worker's captured messages. It is not the browser page's privileged console. A command that can read a real page's document in developer tools cannot necessarily do so inside this Playground. Never paste a stranger's code into a console on a signed-in site.","Geliştirici araçları tarayıcının inceleme arayüzüdür. Console iletileri gösterir ve seçili yürütme bağlamında ifadeleri kabul eder. Sources dosyayı gösterebilir ve durumu incelemek için seçilen konum olan kesme noktasında duraklayabilir.\n\nForMethods Çıktı alanı yalnız eğitim Worker’ının yakalanan iletilerini içerir. Tarayıcı sayfasının yetkili konsolu değildir. Geliştirici araçlarında gerçek sayfanın document nesnesini okuyabilen komut burada bunu yapamayabilir. Oturum açılmış sitede yabancı birinin kodunu konsola yapıştırmayın."),
    why:bi("Context determines which page, frame or Worker you are inspecting. Keeping code and observation together makes a reproducible debugging note more useful than a screenshot of an unexplained error.","Bağlam hangi sayfayı, çerçeveyi veya Worker’ı incelediğinizi belirler. Kodu gözlemle birlikte tutmak, tekrarlanabilir hata ayıklama notunu açıklamasız hata görüntüsünden daha yararlı kılar."),
    how:bi("In a local test page, select Sources, place a breakpoint on a display call and step to the next instruction. The read-only samples show debugger and a page-console lookup; they require their stated host and are not offered as Worker runs.","Yerel deneme sayfasında Sources’u seçip çıktı çağrısına kesme noktası koyun ve sonraki yönergeye adımlayın. Salt okunur örnekler debugger ile sayfa konsolunda aramayı gösterir; belirtilen ortamı gerektirir ve Worker çalıştırması olarak sunulmaz."),
    syntax:"debugger; // pause only when an attached debugger honors it",keywords:["DevTools","Console","Sources","breakpoint","debugger","geliştirici araçları"],
    commonMistakes:[bi("Do not treat the page console as a harmless scratchpad: pasted code can act with that page's permissions.","Sayfa konsolunu zararsız karalama alanı sanmayın; yapıştırılan kod sayfanın izinleriyle işlem yapabilir.")],
    examples:[host("dom","Pause a local source file","Yerel kaynak dosyasını duraklatın",bi("An attached debugger can pause at this statement in a local page script.","Bağlı hata ayıklayıcı yerel sayfa betiğinde bu deyimde duraklayabilir."),'debugger;\nconsole.log("step here");'),host("dom","Inspect the selected page","Seçilen sayfayı inceleyin",bi("The selected page console has a document; the educational Worker does not.","Seçilen sayfanın konsolunda document bulunur; eğitim Worker’ında bulunmaz."),"console.log(document.title);")],
  },
  {
    category:"programming",slug:"scripts-and-strict",difficulty:"beginner",requires:["developer-tools"],
    title:bi("Scripts, strict mode and module boundaries","Betikler, strict kip ve modül sınırları"),
    summary:bi("Know how source is loaded and why this Playground rejects accidental globals.","Kaynağın nasıl yüklendiğini ve bu Kod Alanı’nın yanlışlıkla oluşturulan globalleri neden reddettiğini bilin."),
    what:bi("A browser can load a classic script or an ES module. A module has its own scope, supports import/export and always uses strict semantics. A classic script can opt into strict mode with a directive such as 'use strict' at the start of the script or a function body.\n\nStrict mode rejects several error-prone actions, including assignment to an undeclared name. This Playground already evaluates one async function in strict mode. That is not a multi-file ES module host: import declarations and exporting files are taught later as host-dependent examples.","Tarayıcı klasik betik veya ES modülü yükleyebilir. Modülün kendi kapsamı vardır, import/export destekler ve her zaman strict semantiği kullanır. Klasik betik, betiğin ya da fonksiyon gövdesinin başındaki 'use strict' yönergesiyle strict kipine geçebilir.\n\nStrict kip, bildirilmemiş ada atama gibi hataya açık bazı işlemleri reddeder. Bu Kod Alanı zaten tek asenkron fonksiyonu strict kipinde değerlendirir. Bu, çok dosyalı ES modülü ortamı değildir: import bildirimleri ve dosya dışa aktarma ileride ortama bağlı örnekler olarak öğretilir."),
    why:bi("A source-loading choice changes scope and evaluation rules. Avoid relying on accidental globals; the next lesson introduces declarations that make a name's intended lifetime explicit.","Kaynağı yükleme seçimi kapsamı ve değerlendirme kurallarını değiştirir. Yanlışlıkla oluşan globallere güvenmeyin; sonraki ders adın amaçlanan yaşamını açık eden bildirimleri tanıtır."),
    how:bi("The directive is a string literal in a special initial position, not a function call. It does not grant extra APIs. Both runnable samples merely display messages; module file examples appear only after functions and scope are established.","Yönerge özel başlangıç konumundaki string sabitidir; fonksiyon çağrısı değildir. Ek API izni vermez. İki çalışabilir örnek yalnız ileti gösterir; modül dosyaları fonksiyon ve kapsam temeli kurulduktan sonra gelir."),
    syntax:'"use strict";\nconsole.log("Explicit source");',keywords:["strict mode","script","module","ESM","scope","betik"],
    commonMistakes:[bi("A string saying use strict in the middle of unrelated statements is not an enabling directive. This editor is strict already.","İlgisiz deyimlerin ortasındaki use strict metni etkinleştirme yönergesi değildir. Bu editör zaten strict kipindedir.")],
    examples:[s("Explicit directive","Açık yönerge",bi("A leading directive keeps the code's intent visible.","Başlangıç yönergesi kodun amacını görünür tutar."),'"use strict";\nconsole.log("Strict source");',"Strict source"),s("Host remains isolated","Ortam yalıtılmış kalır",bi("Strict syntax does not turn output into a page modification.","Strict sözdizimi çıktıyı sayfa değişikliğine dönüştürmez."),'"use strict";\nconsole.log("Output only");',"Output only")],
    practice:p(bi("Keep the leading strict directive and display Ready.","Başlangıçtaki strict yönergesini tutup Ready gösterin."),bi("Only change the argument of the output call.","Yalnız çıktı çağrısının argümanını değiştirin."),'"use strict";\nconsole.log("Waiting");','"use strict";\nconsole.log("Ready");',"Ready"),
  },
];
