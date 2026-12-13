import { bi } from "@/lib/reference";
import type { CurriculumLesson } from "../../types";

/** The first Python lessons introduce vocabulary before the examples need it. */
export const PYTHON_FOUNDATION_LESSONS: CurriculumLesson[] = [
  {
    id: "python:introduction:programming", technology: "python", category: "introduction", slug: "programming",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("What programming means", "Programlama ne demektir?"),
    summary: bi("Meet Python, source code, and output by running one clear instruction.", "Tek bir anlaşılır komut çalıştırarak Python, kaynak kod ve çıktıyla tanışın."),
    what: bi(
      "A program is a set of instructions a computer can follow. Programming means writing those instructions in a language with precise rules.\n\nA computer does not guess what we meant: spelling and punctuation matter.\n\nPython is one programming language. People use it to automate repetitive tasks, process information, create applications, and explore scientific ideas.\n\nThe instructions you write are called source code. The editor on this page holds that source code.\n\nThe result a program shows you is called output. Source code is the instruction; output is what happens when the instruction runs.",
      "Program, bilgisayarın uygulayabileceği komutlar bütünüdür. Programlama, bu komutları belirli kuralları olan bir dilde yazmaktır.\n\nBilgisayar ne demek istediğimizi tahmin etmez; yazım ve noktalama önemlidir.\n\nPython böyle bir programlama dilidir. Tekrarlanan işleri otomatikleştirmek, bilgiyi işlemek, uygulama geliştirmek ve bilimsel fikirleri araştırmak için kullanılır.\n\nYazdığınız komutlara kaynak kod denir. Bu sayfadaki düzenleyici kaynak kodu tutar.\n\nProgramın size gösterdiği sonuca çıktı denir. Kaynak kod yapılacak işin tarifidir; çıktı ise komut çalıştığında ortaya çıkan sonuçtur.",
    ),
    why: bi(
      "You do not need to memorize a large vocabulary to begin. One instruction gives you a complete first experiment: tell Python to show a message and check that it appears. Changing the message lets you see that you, rather than the computer, decide what the program does.\n\nPython supplies a tool named print. A function is a named tool that performs a particular job; print's job is showing a value as output. The text we hand to that tool is its argument. We will inspect the punctuation in the next lesson.",
      "Başlamak için çok sayıda terimi ezberlemeniz gerekmez. Tek bir komutla tam bir ilk deneme yapabilirsiniz: Python’a bir mesaj göstermesini söyleyip mesajın göründüğünü kontrol edin. Mesajı değiştirdiğinizde programın ne yapacağına bilgisayarın değil, sizin karar verdiğinizi görürsünüz.\n\nPython, print adlı hazır bir araç sunar. Belirli bir işi yapan adlandırılmış araca fonksiyon denir; print’in işi bir değeri çıktı olarak göstermektir. Bu araca verdiğimiz metne argüman denir. Sonraki derste komutun noktalama işaretlerini inceleyeceğiz.",
    ),
    how: bi(
      "Read the first line as: show the message Hello, World! Press Run code, then look at the Output panel. The program displays the message without the surrounding quotes or the word print. Those are part of the instruction, not part of the message.\n\nReplace only the words inside the quotes, then run the code again. The editor changes immediately when you type; the output changes when the program runs. Reset restores the starting example so that you can experiment again.",
      "İlk satırı şöyle okuyun: Hello, World! mesajını göster. Kodu çalıştır düğmesine basın, ardından Çıktı paneline bakın. Program, mesajı çevresindeki tırnaklar ve print sözcüğü olmadan gösterir. Bunlar mesajın değil, komutun parçalarıdır.\n\nYalnızca tırnakların içindeki sözcükleri değiştirip kodu yeniden çalıştırın. Yazdığınızda düzenleyici hemen değişir; çıktı ise program çalışınca değişir. Sıfırla, başlangıç örneğini geri getirerek yeniden denemenizi sağlar.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0, 2] },
      before: [
        { id: "explicit-instructions", title: bi("Give explicit instructions", "Açık komutlar verin"), source: { field: "what", paragraphs: [1] }, kind: "note" },
      ],
      after: [
        { id: "source-and-output", title: bi("Source code and output", "Kaynak kod ve çıktı"), source: { field: "what", paragraphs: [3, 4] }, kind: "explanation" },
        { id: "first-experiment", title: bi("One instruction is enough to begin", "Başlamak için tek komut yeter"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "print-tool", title: bi("The tool named print", "print adlı araç"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "run-and-observe", title: bi("Run and observe the message", "Çalıştırın ve mesajı gözlemleyin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "change-and-reset", title: bi("Change the message and try again", "Mesajı değiştirip yeniden deneyin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
      ],
    },
    syntax: 'print("Hello, World!")',
    commonMistakes: [
      bi("Typing a new message does not run it. Press Run code to produce new output.", "Yeni mesajı yazmak onu çalıştırmaz. Yeni çıktı üretmek için Kodu çalıştır düğmesine basın."),
      bi("Keep the quotes and parentheses while changing the message. They tell Python where the text and the instruction end.", "Mesajı değiştirirken tırnakları ve parantezleri koruyun. Bu işaretler Python’a metnin ve komutun nerede bittiğini gösterir."),
      bi("An error message does not mean you cannot program. It is feedback about an instruction that Python could not understand or complete.", "Hata mesajı, programlama yapamayacağınız anlamına gelmez. Python’ın anlayamadığı veya tamamlayamadığı komut hakkında geri bildirimdir."),
    ],
    prerequisites: [], related: ["python:introduction:first-program", "python:introduction:execution"],
    keywords: ["programming", "Python", "source code", "first program", "Hello World", "output", "programlama", "kaynak kod", "ilk program", "çıktı"],
    examples: [
      {
        id: "hello-world", title: bi("Your first instruction", "İlk komutunuz"),
        explanation: bi("print asks Python to show the text inside the quotes. Hello, World! appears in Output. The quotes mark the boundaries of the text and are not printed.", "print, Python’dan tırnakların içindeki metni göstermesini ister. Çıktı panelinde Hello, World! görünür. Tırnaklar metnin sınırlarını belirtir ve yazdırılmaz."),
        code: 'print("Hello, World!")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Hello, World!" },
      },
      {
        id: "two-instructions", title: bi("Give two instructions", "İki komut verin"),
        explanation: bi("The first line shows Welcome. The second shows I am learning Python. Python carries out these instructions in their written order, so the messages appear on two lines in that order.", "İlk satır Welcome mesajını gösterir. İkinci satır I am learning Python mesajını gösterir. Python bu komutları yazıldıkları sırayla uygular; mesajlar aynı sırayla iki ayrı satırda görünür."),
        code: 'print("Welcome")\nprint("I am learning Python")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Welcome\nI am learning Python" },
      },
    ],
    practice: {
      prompt: bi("Change the program so that it welcomes a learner with exactly Welcome, learner! Predict the output before you run it.", "Programı tam olarak Welcome, learner! yazarak bir öğrenciyi karşılayacak şekilde değiştirin. Çalıştırmadan önce çıktıyı tahmin edin."),
      hint: bi("Change the text inside the quotes. Keep print and both parentheses.", "Tırnakların içindeki metni değiştirin. print sözcüğünü ve iki parantezi koruyun."),
      code: 'print("Hello, World!")', solution: 'print("Welcome, learner!")', expectedOutput: "Welcome, learner!",
    },
  },
  {
    id: "python:introduction:first-program", technology: "python", category: "introduction", slug: "first-program",
    type: "syntax", difficulty: "beginner", order: 2,
    title: bi("Understand your first print()", "İlk print() komutunuzu anlayın"),
    summary: bi('Read print("Hello") character by character: a function, parentheses, quotes, and an argument.', 'print("Hello") komutunu adım adım okuyun: fonksiyon, parantezler, tırnaklar ve argüman.'),
    what: bi(
      'In print("Hello"), print is the name of a function: the ready-made tool that shows output.\n\nThe opening parenthesis ( starts the information we give the tool. The quote " starts a text value.\n\nH, e, l, l, and o are the five characters of that text. The next quote " ends the text; the closing parenthesis ) ends the call. A call means asking a function to do its job.\n\nA text value is called a string. The word Hello is the argument supplied to print. Quotes mark text in source code, but they are not part of the value that print displays.',
      'print("Hello") komutunda print bir fonksiyonun, yani çıktı gösteren hazır aracın adıdır.\n\nAçılan parantez (, araca vereceğimiz bilgiyi başlatır. Tırnak ", bir metin değerini başlatır.\n\nH, e, l, l ve o bu metnin beş karakteridir. Sonraki tırnak " metni; kapanan parantez ) çağrıyı bitirir. Çağrı, bir fonksiyondan işini yapmasını istemektir.\n\nMetin değerine string denir. Hello metni, print’e verilen argümandır. Tırnaklar kaynak kodda metni işaretler; print’in gösterdiği değerin parçası değildir.',
    ),
    why: bi(
      'Understanding these marks is more useful than memorizing the whole line. You can replace the text without breaking the instruction, recognize missing punctuation, and distinguish what you wrote from what the program displays.\n\nprint("Hello") supplies text directly. print(Hello), with no quotes, asks Python to look up a name called Hello. We have not given that name a value, so it raises NameError. A later lesson will show how to create names with variables.',
      'Bu işaretleri anlamak, satırın tamamını ezberlemekten daha yararlıdır. Komutu bozmadan metni değiştirebilir, eksik noktalamayı fark edebilir ve yazdığınız kodu programın gösterdiği sonuçtan ayırabilirsiniz.\n\nprint("Hello") metni doğrudan verir. Tırnaksız print(Hello) ise Python’dan Hello adlı bir adı bulmasını ister. Bu ada değer vermediğimiz için NameError oluşur. Sonraki bir derste değişkenlerle nasıl ad oluşturulduğunu öğreneceğiz.',
    ),
    how: bi(
      'Use matching plain quotes around text: "Hello" and \'Hello\' both work. A number such as 7 can be printed without quotes. With quotes, "7" is text; without quotes, 7 is a number. They look the same when printed, but later we will see that they behave differently in calculations.\n\nGive print more than one argument by putting commas between values. print("Age:", 7) prints the text and the number with one space between them. Commas separate arguments in the source; they are not printed. Each ordinary print call ends its output with a new line.',
      'Metni eşleşen düz tırnaklarla çevreleyin: "Hello" ve \'Hello\' geçerlidir. 7 gibi bir sayı tırnaksız yazdırılabilir. Tırnaklı "7" metindir; tırnaksız 7 sayıdır. Yazdırılınca aynı görünürler, ancak ileride hesaplamalarda farklı davrandıklarını göreceğiz.\n\nDeğerlerin arasına virgül koyarak print’e birden fazla argüman verin. print("Age:", 7), metni ve sayıyı aralarında bir boşlukla yazdırır. Virgüller kaynak kodda argümanları ayırır; çıktıya yazdırılmaz. Normal bir print çağrısı çıktısını yeni satırla bitirir.',
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "punctuation", title: bi("Read the punctuation", "Noktalama işaretlerini okuyun"), source: { field: "what", paragraphs: [1, 2] }, kind: "explanation" },
        { id: "string-argument", title: bi("The text argument", "Metin argümanı"), source: { field: "what", paragraphs: [3] }, kind: "explanation" },
        { id: "understanding", title: bi("Understand instead of memorizing", "Ezberlemek yerine anlayın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "text-or-name", title: bi("Text and names are different", "Metin ve adlar farklıdır"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "quotes-and-numbers", title: bi("Quotes, text and numbers", "Tırnaklar, metin ve sayılar"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "several-values", title: bi("Give print several values", "print’e birden fazla değer verin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
      ],
    },
    syntax: 'print("text")\nprint(7)\nprint("Label:", 7)',
    commonMistakes: [
      bi('print(Hello) does not supply text. Without quotes, Python looks for a name; use print("Hello") for the literal message.', 'print(Hello) metin vermez. Tırnak olmadan Python bir ad arar; doğrudan mesaj için print("Hello") kullanın.'),
      bi("Opening a string with a double quote and closing it with a single quote breaks the syntax. Use the same quote style at both ends.", "Metni çift tırnakla açıp tek tırnakla kapatmak söz dizimini bozar. İki uçta da aynı tırnak biçimini kullanın."),
      bi("Use straight keyboard quotes, not typographic “smart quotes”. Python does not use curly quotes to mark a string.", "Klavye ile yazılan düz tırnakları kullanın; “akıllı tırnakları” kullanmayın. Python, kıvrımlı tırnaklarla string başlatmaz."),
      bi("Print and print are different names. The supplied function is spelled print in lowercase.", "Print ve print farklı adlardır. Hazır fonksiyonun adı küçük harfle print olarak yazılır."),
    ],
    prerequisites: ["python:introduction:programming"], related: ["python:introduction:execution", "python:foundations:variables", "python:foundations:printing"],
    keywords: ["print", "function", "argument", "parentheses", "quotes", "string", "fonksiyon", "argüman", "parantez", "tırnak", "metin"],
    examples: [
      {
        id: "text-and-number", title: bi("Print text and numbers", "Metin ve sayı yazdırın"),
        explanation: bi('The first line supplies text. The second supplies a number. The third supplies the text "7". The last two outputs look identical even though the supplied values are different kinds of value.', 'İlk satır metin verir. İkinci satır sayı verir. Üçüncü satır "7" metnini verir. Verilen değerlerin türleri farklı olsa da son iki çıktı aynı görünür.'),
        code: 'print("Hello")\nprint(7)\nprint("7")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Hello\n7\n7" },
      },
      {
        id: "several-arguments", title: bi("Supply more than one value", "Birden fazla değer verin"),
        explanation: bi('The first call receives two arguments: "Age:" and 7. The second receives three text arguments. print places a space between the values and a new line after each call; the commas belong only to the code.', 'İlk çağrı iki argüman alır: "Age:" ve 7. İkinci çağrı üç metin argümanı alır. print değerlerin arasına boşluk, her çağrının sonuna yeni satır koyar; virgüller yalnızca koda aittir.'),
        code: 'print("Age:", 7)\nprint("I", "am", "learning")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Age: 7\nI am learning" },
      },
    ],
    practice: {
      prompt: bi("Use two arguments in one print call to display Books: 4. Supply Books: as text and 4 as a number, rather than putting the whole line in one string.", "Tek print çağrısında iki argüman kullanarak Books: 4 yazdırın. Satırın tamamını tek metne koymak yerine Books: metnini ve 4 sayısını ayrı verin."),
      hint: bi("Put a comma between the quoted label and the number. print adds the separating space.", "Tırnaklı etiketle sayının arasına virgül koyun. Aradaki boşluğu print ekler."),
      code: 'print("Books:")', solution: 'print("Books:", 4)', expectedOutput: "Books: 4",
    },
  },
  {
    id: "python:introduction:execution", technology: "python", category: "introduction", slug: "source-and-execution",
    type: "concept", difficulty: "beginner", order: 3,
    title: bi("From source code to output", "Kaynak koddan çıktıya"),
    summary: bi("Follow a program from top to bottom and understand Run, output, and error messages.", "Programı yukarıdan aşağıya izleyin; çalıştırmayı, çıktıyı ve hata mesajlarını anlayın."),
    what: bi(
      "Writing source code and executing it are two different steps. Execute means carry out the instructions.\n\nPython uses a program called an interpreter to read your source and perform its actions. In this Playground, a browser-hosted Python interpreter runs your example after you press Run code. It does not run simply because you changed the editor.\n\nFor the straight-line programs we have used so far, instructions run from top to bottom. A print call sends a message to output. The editor continues to show the source; the Output panel shows the messages produced by the run.",
      "Kaynak kod yazmak ve onu çalıştırmak farklı adımlardır. Çalıştırmak, komutları uygulamaktır.\n\nPython, kaynağı okuyup işlemleri gerçekleştirmek için yorumlayıcı adlı bir program kullanır. Bu Playground’da, Kodu çalıştır düğmesine bastığınızda örneğinizi tarayıcı içindeki Python yorumlayıcısı çalıştırır. Yalnızca düzenleyiciyi değiştirmeniz programı çalıştırmaz.\n\nŞimdiye kadar kullandığımız düz akışlı programlarda komutlar yukarıdan aşağıya çalışır. print çağrısı çıktıya bir mesaj gönderir. Düzenleyici kaynak kodu göstermeye devam eder; Çıktı paneli çalıştırmanın ürettiği mesajları gösterir.",
    ),
    why: bi(
      "Knowing the order helps you predict a result before running it. Predicting and checking is a useful learning habit: if the output differs, find the first instruction whose result you did not expect. You can often understand a short program by reading one line at a time.\n\nTwo broad kinds of error help explain a failed run. A syntax error means Python cannot read the written instruction. A runtime error happens while carrying out an instruction that it could read. Error messages name the kind of problem and usually identify a source line; they are not instructions to type into the editor.",
      "Sırayı bilmek, çalıştırmadan önce sonucu tahmin etmenizi sağlar. Tahmin edip kontrol etmek yararlı bir öğrenme alışkanlığıdır: çıktı farklıysa sonucu beklediğiniz gibi olmayan ilk komutu bulun. Kısa bir programı çoğu zaman satır satır okuyarak anlayabilirsiniz.\n\nİki genel hata türü başarısız çalıştırmayı açıklamaya yardımcı olur. Söz dizimi hatası, Python’ın yazılı komutu okuyamamasıdır. Çalışma zamanı hatası ise okuyabildiği bir komutu uygularken oluşur. Hata mesajları sorunun türünü belirtir ve genellikle kaynak satırını gösterir; düzenleyiciye yazmanız gereken komutlar değildir.",
    ),
    how: bi(
      'First read the source and predict its lines of output. Run it, compare the result, then change one line and run again. In the second example, moving the instruction print("Second") below print("Third") changes the displayed order; the interpreter follows the source, not the words inside the messages.\n\nPython checks the source block for syntax before executing it. A missing closing parenthesis can prevent the whole block from running. A runtime error, such as print(UnknownName), stops the run at that instruction; earlier output may already exist.\n\nCorrect the source and run again. Stop interrupts a running program; Reset restores the selected starting code. Neither turns an error message into source code.',
      'Önce kaynağı okuyup çıktı satırlarını tahmin edin. Çalıştırın, sonucu karşılaştırın; sonra tek satırı değiştirip yeniden çalıştırın. İkinci örnekte print("Second") komutunu print("Third") altına taşımak görünen sırayı değiştirir; yorumlayıcı mesajların içindeki sözcüklere değil, kaynak koda uyar.\n\nPython, kod bloğunu çalıştırmadan önce söz dizimini kontrol eder. Eksik kapanış parantezi tüm bloğun çalışmasını engelleyebilir. print(UnknownName) gibi çalışma zamanı hatası ise çalıştırmayı o komutta durdurur; önceki çıktı zaten üretilmiş olabilir.\n\nKaynak kodu düzeltip yeniden çalıştırın. Durdur, çalışan programı keser; Sıfırla, seçilen başlangıç kodunu geri getirir. Bu işlemler hata mesajını kaynak koda dönüştürmez.',
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "interpreter", title: bi("The interpreter carries out the code", "Yorumlayıcı kodu uygular"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "written-order", title: bi("Follow the written order", "Yazılan sırayı izleyin"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "predict", title: bi("Predict before running", "Çalıştırmadan önce tahmin edin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "reorder", title: bi("Change one instruction", "Tek bir komutu değiştirin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "error-types", title: bi("Two kinds of error", "İki hata türü"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "failed-run", title: bi("Understand where a run stops", "Çalıştırmanın nerede durduğunu anlayın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "recover", title: bi("Correct, stop or reset", "Düzeltin, durdurun veya sıfırlayın"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
      ],
    },
    syntax: 'print("First")\nprint("Second")',
    commonMistakes: [
      bi("Read source lines in their written order. The interpreter does not reorder messages according to words such as First or Second.", "Kaynak satırlarını yazıldıkları sırayla okuyun. Yorumlayıcı, First veya Second gibi sözcüklere göre mesajları yeniden sıralamaz."),
      bi("Fix the source line named by an error instead of copying the error report into the editor.", "Hata raporunu düzenleyiciye kopyalamak yerine, hatanın işaret ettiği kaynak satırını düzeltin."),
      bi("A syntax error can prevent every line from running. Do not assume the lines above a missing parenthesis must have produced output.", "Söz dizimi hatası tüm satırların çalışmasını engelleyebilir. Eksik parantezin üzerindeki satırların mutlaka çıktı üretmiş olduğunu varsaymayın."),
    ],
    prerequisites: ["python:introduction:first-program"], related: ["python:syntax:comments", "python:foundations:variables"],
    keywords: ["interpreter", "execution", "run", "source", "output", "syntax error", "runtime error", "yorumlayıcı", "çalıştırma", "kaynak", "söz dizimi", "hata"],
    examples: [
      {
        id: "top-to-bottom", title: bi("Read from top to bottom", "Yukarıdan aşağıya okuyun"),
        explanation: bi("There are three instructions. The interpreter completes the first print, then the second, then the third. Three separate calls produce three lines of output.", "Üç komut vardır. Yorumlayıcı önce ilk print çağrısını, sonra ikinciyi, ardından üçüncüyü tamamlar. Üç ayrı çağrı üç çıktı satırı üretir."),
        code: 'print("Start")\nprint("Working")\nprint("Finished")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Start\nWorking\nFinished" },
      },
      {
        id: "change-instruction-order", title: bi("Predict a changed order", "Değişen sırayı tahmin edin"),
        explanation: bi("The second source line prints Third. The third source line prints Second. These words are just messages: they do not change the interpreter's top-to-bottom order.", "İkinci kaynak satırı Third yazdırır. Üçüncü kaynak satırı Second yazdırır. Bu sözcükler yalnızca mesajdır; yorumlayıcının yukarıdan aşağıya sırasını değiştirmez."),
        code: 'print("First")\nprint("Third")\nprint("Second")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "First\nThird\nSecond" },
      },
    ],
    practice: {
      prompt: bi("Reorder the instructions so that the output is Open, Read, Close on three separate lines. Keep all three messages.", "Komutları yeniden sıralayın; çıktı üç ayrı satırda Open, Read, Close olsun. Üç mesajı da koruyun."),
      hint: bi("Move entire print calls. Python follows their positions in the source.", "print çağrılarını bütün olarak taşıyın. Python, kaynak koddaki konumlarına göre çalışır."),
      code: 'print("Close")\nprint("Open")\nprint("Read")', solution: 'print("Open")\nprint("Read")\nprint("Close")', expectedOutput: "Open\nRead\nClose",
    },
  },
  {
    id: "python:syntax:comments", technology: "python", category: "syntax", slug: "comments-and-errors",
    type: "syntax", difficulty: "beginner", order: 1,
    title: bi("Comments and readable syntax", "Yorumlar ve okunabilir söz dizimi"),
    summary: bi("Use # for notes, keep punctuation balanced, and recognize the first syntax mistakes.", "Notlar için # kullanın, noktalama işaretlerini eşleştirin ve ilk söz dizimi hatalarını tanıyın."),
    what: bi(
      "Syntax is the set of writing rules Python understands. Matching quotes, closing parentheses, and correctly spelled names are part of that syntax.\n\nA comment is a note for the person reading the source. Outside a quoted string, # begins a comment that continues to the end of the line. Python ignores the comment when running the code.\n\nA blank line can separate ideas without producing output. Together, comments and blank lines make a program easier to read. They explain the source; they do not add messages to the Output panel.",
      "Söz dizimi, Python’ın anladığı yazım kurallarıdır. Eşleşen tırnaklar, kapanış parantezleri ve doğru yazılan adlar bu kurallara dahildir.\n\nYorum, kaynak kodu okuyan kişi için yazılan nottur. Tırnaklı bir metnin dışında # işareti, satır sonuna kadar devam eden bir yorum başlatır. Python kodu çalıştırırken yorumu yok sayar.\n\nBoş satır, çıktı üretmeden fikirleri ayırabilir. Yorumlar ve boş satırlar birlikte programı okumayı kolaylaştırır. Kaynağı açıklarlar; Çıktı paneline mesaj eklemezler.",
    ),
    why: bi(
      "A helpful comment explains a choice or purpose that is not obvious from the instruction. For example, a note can explain who a greeting is meant for. Repeating every instruction in words usually adds clutter rather than understanding.\n\nSyntax errors are common while learning. Missing a quote or parenthesis makes an instruction incomplete. Knowing which marks belong together gives you a small, systematic checklist instead of making random changes.",
      "Yararlı bir yorum, komuttan hemen anlaşılmayan bir seçimi veya amacı açıklar. Örneğin bir not, karşılamanın kimin için olduğunu belirtebilir. Her komutu sözcüklerle tekrar etmek çoğu zaman açıklamak yerine kalabalık yaratır.\n\nÖğrenirken söz dizimi hataları sık görülür. Bir tırnağın veya parantezin eksik olması komutu yarım bırakır. Hangi işaretlerin eşleşmesi gerektiğini bilmek, rastgele değişiklikler yerine küçük ve düzenli bir kontrol listesi sunar.",
    ),
    how: bi(
      'Put a whole-line comment above an instruction, or an inline comment after it. In print("# is text"), the # character is inside quotes, so it belongs to the message rather than beginning a comment. In # print("Hidden"), the entire print call is commented out and does not run.\n\nKeep these early top-level instructions aligned at the left edge. Leading spaces are indentation; Python uses indentation to group instructions in later lessons about conditions and loops. Adding spaces arbitrarily before a top-level print can cause IndentationError. If a line fails, check paired quotes, paired parentheses, lowercase print, and accidental indentation.',
      'Komutun üstüne tam satırlık bir yorum veya sonuna satır içi bir yorum koyun. print("# is text") içinde # tırnakların arasındadır; yorum başlatmak yerine mesajın parçasıdır. # print("Hidden") içinde ise print çağrısının tamamı yorum yapılmıştır ve çalışmaz.\n\nBu ilk, üst düzey komutları sol kenara hizalayın. Baştaki boşluklara girinti denir; Python, koşullar ve döngülerle ilgili ilerideki derslerde komutları gruplamak için girinti kullanır. Üst düzey bir print önüne rastgele boşluk eklemek IndentationError oluşturabilir. Satır çalışmazsa eşleşen tırnakları, parantezleri, küçük harfli print yazımını ve yanlışlıkla eklenen girintiyi kontrol edin.',
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "source-notes", title: bi("Notes stay in the source", "Notlar kaynak kodda kalır"), source: { field: "what", paragraphs: [1, 2] }, kind: "explanation" },
        { id: "useful-comment", title: bi("Explain the purpose", "Amacı açıklayın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "hash-character", title: bi("Use # inside and outside text", "Metnin içinde ve dışında # kullanın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "syntax-check", title: bi("Check paired punctuation", "Eşleşen işaretleri kontrol edin"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "indentation", title: bi("Keep indentation meaningful", "Girintiyi anlamlı kullanın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
      ],
    },
    syntax: '# A note for the reader\nprint("Hello")  # An inline note',
    commonMistakes: [
      bi("A comment does not appear in output. Use print if the person running the program should see the message.", "Yorum çıktıda görünmez. Programı çalıştıran kişinin mesajı görmesini istiyorsanız print kullanın."),
      bi("# inside quotes is an ordinary text character. It does not hide the rest of that string.", "Tırnakların içindeki # normal bir metin karakteridir. String’in geri kalanını gizlemez."),
      bi("A comment cannot finish a broken string or parenthesis. Repair the instruction itself before adding a note.", "Yorum, yarım kalmış string’i veya parantezi tamamlayamaz. Not eklemeden önce komutun kendisini düzeltin."),
      bi("Do not add indentation just to make a top-level line look decorative. Spaces at the start have meaning in Python.", "Üst düzey satırı yalnızca daha süslü göstermek için girinti eklemeyin. Baştaki boşlukların Python’da anlamı vardır."),
    ],
    prerequisites: ["python:introduction:execution"], related: ["python:foundations:variables", "python:conditions:conditions"],
    keywords: ["comment", "syntax", "indentation", "SyntaxError", "IndentationError", "hash", "yorum", "söz dizimi", "girinti"],
    examples: [
      {
        id: "notes-in-source", title: bi("Add notes without changing output", "Çıktıyı değiştirmeden not ekleyin"),
        explanation: bi("The first line is only a note. The comment after the first print is also ignored. The blank line separates the two instructions, and the output contains only their messages.", "İlk satır yalnızca nottur. İlk print sonrasındaki yorum da yok sayılır. Boş satır iki komutu ayırır; çıktı yalnızca bu komutların mesajlarını içerir."),
        code: '# Greet a new learner\nprint("Welcome")  # This is the visible message\n\nprint("Ready to begin")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Welcome\nReady to begin" },
      },
      {
        id: "hash-in-text", title: bi("Distinguish text from a comment", "Metni yorumdan ayırın"),
        explanation: bi("The # inside the first string is printed. The second line begins with # outside a string, so the whole instruction is ignored. The last print runs normally.", "İlk string’in içindeki # yazdırılır. İkinci satır, string dışında # ile başladığı için komutun tamamı yok sayılır. Son print normal şekilde çalışır."),
        code: 'print("# is text here")\n# print("This is not shown")\nprint("Done")', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "# is text here\nDone" },
      },
    ],
    practice: {
      prompt: bi("Keep all three lines in the editor, but turn the middle instruction into a comment. The output should contain only Start and Finish.", "Üç satırı da düzenleyicide tutun, ancak ortadaki komutu yorum yapın. Çıktıda yalnızca Start ve Finish bulunsun."),
      hint: bi("Put # before the middle print call, outside its quoted text.", "Ortadaki print çağrısının önüne, tırnaklı metnin dışına # koyun."),
      code: 'print("Start")\nprint("Skip this")\nprint("Finish")', solution: 'print("Start")\n# print("Skip this")\nprint("Finish")', expectedOutput: "Start\nFinish",
    },
  },
  {
    id: "python:foundations:variables", technology: "python", category: "syntax", slug: "variables",
    type: "concept", difficulty: "beginner", order: 2,
    title: bi("Variables and assignment", "Değişkenler ve atama"),
    summary: bi("Give a value a meaningful name, use that name, and assign a new value.", "Bir değere anlamlı ad verin, bu adı kullanın ve yeni değer atayın."),
    what: bi(
      'A variable is a name that refers to a value. The instruction name = "Ada" gives the name name the text value "Ada".\n\nThe = sign means assignment: Python first reads the value on the right, then makes the name on the left refer to it. Assignment does not display anything by itself.\n\nAfter that instruction, print(name) reads the value through its name and shows Ada. print("name") is different: the quotes make name literal text, so that call shows the word name. A name lets us refer to a value without writing the value again.',
      'Değişken, bir değere işaret eden addır. name = "Ada" komutu, name adına "Ada" metin değerini verir.\n\n= işareti atama anlamına gelir: Python önce sağdaki değeri okur, sonra soldaki adı o değere bağlar. Atama tek başına çıktı göstermez.\n\nBu komuttan sonra print(name), değeri adı üzerinden okur ve Ada gösterir. print("name") farklıdır: tırnaklar name sözcüğünü doğrudan metin yaptığı için bu çağrı name yazar. Ad, değerin kendisini yeniden yazmadan ona başvurmamızı sağlar.',
    ),
    why: bi(
      "Descriptive names explain what values mean. A greeting can use a name supplied earlier, and later instructions can reuse that value. Reassigning a variable makes the same name refer to a new value; it does not change messages that have already been printed.\n\nChoose readable names such as learner_name or home_city. Python names are case-sensitive: city and City are different. A name may contain letters, digits, and underscores, but cannot begin with a digit or contain a space. Python's reserved words, such as True, cannot be used as variable names.",
      "Açıklayıcı adlar, değerlerin ne anlama geldiğini gösterir. Karşılama mesajı daha önce verilen bir adı kullanabilir; sonraki komutlar da aynı değeri yeniden okuyabilir. Değişkeni yeniden atamak, aynı adı yeni bir değere bağlar; daha önce yazdırılmış mesajları değiştirmez.\n\nlearner_name veya home_city gibi okunabilir adlar seçin. Python adları büyük/küçük harfe duyarlıdır: city ve City farklıdır. Ad harf, rakam ve alt çizgi içerebilir; ancak rakamla başlayamaz veya boşluk içeremez. True gibi Python’a ayrılmış sözcükler değişken adı olamaz.",
    ),
    how: bi(
      'First assign a value, then use the name without quotes when you want to read it. Reassigning learner_name = "Deniz" replaces the earlier binding to "Ada". Nothing is printed until print is called, and each call reads the value at that point in the program.\n\nYou can also assign one existing name to another: original_city = city reads the current text value of city and gives it to original_city. Later reassigning city does not rerun that earlier assignment. The second example demonstrates this with text, without needing arithmetic yet. In a later lesson, names will also hold numbers used in calculations.',
      'Önce değer atayın, sonra değeri okumak istediğinizde adı tırnaksız kullanın. learner_name = "Deniz" ile yeniden atama yapmak, önceki "Ada" bağını değiştirir. print çağrılana kadar çıktı oluşmaz; her çağrı, programın o noktasındaki değeri okur.\n\nVar olan bir adı başka bir ada da atayabilirsiniz: original_city = city, city’nin o anki metin değerini okuyup original_city’ye verir. Daha sonra city’yi yeniden atamak önceki atamayı tekrar çalıştırmaz. İkinci örnek, henüz aritmetik gerektirmeden bunu metinle gösterir. İlerideki bir derste adlar hesaplamalarda kullanılan sayıları da tutacak.',
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "assignment-and-reading", title: bi("Assign, then read the value", "Atayın, sonra değeri okuyun"), source: { field: "what", paragraphs: [1, 2] }, kind: "explanation" },
        { id: "descriptive-names", title: bi("Use names to explain values", "Değerleri adlarla açıklayın"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "valid-names", title: bi("Choose readable, valid names", "Okunabilir ve geçerli adlar seçin"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "reassignment", title: bi("Assign a new value", "Yeni bir değer atayın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "earlier-binding", title: bi("An earlier assignment stays earlier", "Önceki atama geçmişte kalır"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
      ],
    },
    syntax: 'learner_name = "Ada"\nprint(learner_name)',
    commonMistakes: [
      bi("Reading a name before assigning it raises NameError. Give the name a value before the first line that reads it.", "Atamadan önce adı okumak NameError üretir. Adı okuyan ilk satırdan önce ona değer verin."),
      bi('Use quotes for a direct text value, but not for reading a variable: print("city") and print(city) do different jobs.', 'Doğrudan metin değeri için tırnak kullanın, değişkeni okurken kullanmayın: print("city") ve print(city) farklı işler yapar.'),
      bi("Do not reverse assignment. Write the new name on the left and the value on the right.", "Atamanın yönünü ters çevirmeyin. Yeni adı sola, değeri sağa yazın."),
      bi("Avoid naming a variable print or type. Such assignments hide Python's tools under your value and make later calls confusing.", "Değişkene print veya type adı vermeyin. Böyle atamalar Python’ın hazır araçlarını sizin değerinizle gizler ve sonraki çağrıları karıştırır."),
    ],
    prerequisites: ["python:syntax:comments"], related: ["python:foundations:basic-types", "python:types:arithmetic", "python:foundations:printing"],
    keywords: ["variable", "assignment", "name", "binding", "naming", "değişken", "atama", "isim", "adlandırma"],
    examples: [
      {
        id: "assign-and-read", title: bi("Name a value and read it", "Değere ad verin ve okuyun"),
        explanation: bi("The first line assigns the text Ada to learner_name. The next line reads that value. The final line combines a greeting and the same value as two print arguments; it does not need a second copy of Ada in the source.", "İlk satır Ada metnini learner_name adına atar. Sonraki satır bu değeri okur. Son satır, karşılamayı ve aynı değeri iki print argümanı olarak birlikte gösterir; kaynakta ikinci kez Ada yazmak gerekmez."),
        code: 'learner_name = "Ada"\nprint(learner_name)\nprint("Hello,", learner_name)', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Ada\nHello, Ada" },
      },
      {
        id: "reassign-a-name", title: bi("Keep an earlier value", "Önceki değeri koruyun"),
        explanation: bi("original_city receives Ankara from city. Reassigning city to Izmir changes only that name. The two prints therefore show the new value and the earlier value. Assignment happens once at its source line, not continuously.", "original_city, city üzerinden Ankara değerini alır. city’yi Izmir olarak yeniden atamak yalnızca bu adı değiştirir. İki print böylece yeni ve önceki değeri gösterir. Atama sürekli değil, kaynak satırı çalıştığında bir kez gerçekleşir."),
        code: 'city = "Ankara"\noriginal_city = city\ncity = "Izmir"\nprint(city)\nprint(original_city)', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Izmir\nAnkara" },
      },
    ],
    practice: {
      prompt: bi("Keep the initial assignment and first print. Add a new assignment so the two output lines are Ada and Deniz. Read the variable in both print calls.", "İlk atamayı ve ilk print’i koruyun. İki çıktı satırı Ada ve Deniz olacak şekilde yeni atama ekleyin. Her iki print çağrısında da değişkeni okuyun."),
      hint: bi('Between the prints, assign "Deniz" to learner_name again.', 'İki print arasına learner_name adına yeniden "Deniz" atayan bir satır ekleyin.'),
      code: 'learner_name = "Ada"\nprint(learner_name)\nprint(learner_name)', solution: 'learner_name = "Ada"\nprint(learner_name)\nlearner_name = "Deniz"\nprint(learner_name)', expectedOutput: "Ada\nDeniz",
    },
  },
  {
    id: "python:foundations:basic-types", technology: "python", category: "types", slug: "basic-types",
    type: "concept", difficulty: "beginner", order: 1,
    title: bi("Basic value types", "Temel değer türleri"),
    summary: bi("Recognize numbers, text, truth values, and missing values using type().", "type() ile sayıları, metni, doğruluk değerlerini ve değer yokluğunu tanıyın."),
    what: bi(
      "A type tells us what kind of value we have.\n\nPython calls whole numbers int, numbers with a decimal point float, and text str.\n\nA bool is a truth value: either True or False. None is a special value that means no value is available or supplied. It is not the same as zero or empty text.\n\nThe function type lets you inspect the kind of a value. type(12) produces a result describing an integer. print(type(12)) displays that result as <class 'int'>. Here class is Python's word in the type description; you do not need to create classes to use type.",
      "Tür, elimizde ne çeşit değer olduğunu söyler.\n\nPython, tamsayılara int, ondalık noktalı sayılara float, metne str der.\n\nbool bir doğruluk değeridir: True veya False. None, değer bulunmadığını veya verilmediğini belirten özel bir değerdir. Sıfırla veya boş metinle aynı değildir.\n\ntype fonksiyonu, değerin türünü incelemenizi sağlar. type(12), tamsayıyı tanımlayan bir sonuç üretir. print(type(12)) bu sonucu <class 'int'> olarak gösterir. Buradaki class, Python’ın tür açıklamasında kullandığı sözcüktür; type kullanmak için sınıf oluşturmayı öğrenmeniz gerekmez.",
    ),
    why: bi(
      'The number 12 and the string "12" look the same in ordinary output. They are different types, which matters when you ask Python to calculate or combine values. Inspecting a type helps explain surprising behavior instead of guessing.\n\nTypes belong to values. A variable name can first refer to a number and later to text. Reassignment changes what it refers to; it does not transform the earlier number into text. Use names consistently so that a reader can understand which kind of value to expect.',
      '12 sayısı ve "12" string’i normal çıktıda aynı görünür. Türleri farklıdır; Python’dan hesaplama veya birleştirme istediğinizde bu fark önem kazanır. Türü incelemek, tahmin yürütmek yerine beklenmeyen davranışı açıklamaya yardımcı olur.\n\nTürler değerlere aittir. Değişken adı önce sayıya, sonra metne işaret edebilir. Yeniden atama, adın neye işaret ettiğini değiştirir; eski sayıyı metne dönüştürmez. Okuyucunun hangi tür değeri bekleyeceğini anlayabilmesi için adları tutarlı kullanın.',
    ),
    how: bi(
      'Put the value or a variable inside type(...), then put that call inside print(...) to display its result. The inner call obtains the type first; the outer print shows it. Quoted "True" is text, while the unquoted word True is a bool. Python spells True, False, and None with capital initial letters.\n\nUse a dot for a decimal number, such as 2.5. float values approximate many decimal fractions; we will explore arithmetic next. For now, focus on recognizing the five basic kinds and on reading the exact type descriptions in output.',
      'Değeri veya değişkeni type(...) içine, bu çağrıyı da sonucunu göstermek için print(...) içine koyun. İçteki çağrı önce türü bulur; dıştaki print onu gösterir. Tırnaklı "True" metindir, tırnaksız True ise bool değeridir. Python, True, False ve None sözcüklerinin ilk harflerini büyük yazar.\n\nOndalıklı sayı için 2.5 gibi nokta kullanın. float değerleri birçok ondalıklı kesri yaklaşık temsil eder; sıradaki derste aritmetiği inceleyeceğiz. Şimdilik beş temel türü tanımaya ve çıktıda görülen tür açıklamalarını okumaya odaklanın.',
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0, 1] },
      after: [
        { id: "basic-kinds", title: bi("Truth and absence", "Doğruluk ve yokluk"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "type-tool", title: bi("Inspect a value with type()", "type() ile bir değeri inceleyin"), source: { field: "what", paragraphs: [3] }, kind: "explanation" },
        { id: "same-appearance", title: bi("The same appearance can hide different types", "Aynı görünüm farklı türleri gizleyebilir"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "values-have-types", title: bi("Types belong to values", "Türler değerlere aittir"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "nested-calls", title: bi("Read the inner call first", "Önce içteki çağrıyı okuyun"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "decimal-values", title: bi("Recognize decimal values", "Ondalıklı değerleri tanıyın"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
      ],
    },
    syntax: 'print(type(12))\nprint(type("12"))',
    commonMistakes: [
      bi('Quoted digits are text: type("12") reports str, not int.', 'Tırnaklı rakamlar metindir: type("12"), int değil str bildirir.'),
      bi("true, false, and null are not Python's spellings. Use True, False, and None.", "true, false ve null Python’ın kullandığı yazımlar değildir. True, False ve None kullanın."),
      bi("Use a decimal point, not a comma. 2.5 is one float; a comma separates values in a print call.", "Ondalık nokta kullanın, virgül kullanmayın. 2.5 tek bir float değeridir; print çağrısında virgül değerleri ayırır."),
      bi("type examines a value; it does not convert it. Conversion functions are introduced after arithmetic.", "type değeri inceler; dönüştürmez. Dönüşüm fonksiyonları aritmetikten sonra tanıtılır."),
    ],
    prerequisites: ["python:foundations:variables"], related: ["python:types:arithmetic", "python:types:conversions", "python:conditions:comparisons"],
    keywords: ["int", "float", "str", "bool", "None", "type", "data type", "veri türü", "tamsayı", "ondalık", "doğruluk"],
    examples: [
      {
        id: "inspect-basic-values", title: bi("Inspect five kinds of value", "Beş değer türünü inceleyin"),
        explanation: bi("Each inner type call examines one value, and each print displays its type description. The quotes around 12 make it str. True is bool, and None is described by NoneType.", "İçteki her type çağrısı bir değeri inceler, her print de tür açıklamasını gösterir. 12 çevresindeki tırnaklar onu str yapar. True, bool türündedir; None ise NoneType ile tanımlanır."),
        code: 'print(type(12))\nprint(type(2.5))\nprint(type("12"))\nprint(type(True))\nprint(type(None))', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>\n<class 'NoneType'>" },
      },
      {
        id: "types-of-named-values", title: bi("Inspect a variable's current value", "Değişkenin o anki değerini inceleyin"),
        explanation: bi("value first refers to the integer 7 and then to the text 7. Ordinary print looks the same both times, but the type descriptions reveal the difference. type reads the value currently assigned to the name.", "value önce 7 tamsayısına, sonra 7 metnine işaret eder. Normal print iki durumda da aynı görünür; tür açıklamaları ise farkı gösterir. type, ada o anda atanmış değeri okur."),
        code: 'value = 7\nprint(value)\nprint(type(value))\nvalue = "7"\nprint(value)\nprint(type(value))', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "7\n<class 'int'>\n7\n<class 'str'>" },
      },
    ],
    practice: {
      prompt: bi("The label says a whole number is needed, but the current value is text. Change the assigned value so type reports int, while keeping print(type(ticket_count)).", "Etiket bir tamsayı istiyor, ancak mevcut değer metin. print(type(ticket_count)) satırını koruyarak atanmış değeri değiştirin; type, int bildirsin."),
      hint: bi("Digits inside quotes are text. Supply the whole number itself, without quotes.", "Tırnakların içindeki rakamlar metindir. Tamsayının kendisini tırnaksız verin."),
      code: 'ticket_count = "3"\nprint(type(ticket_count))', solution: 'ticket_count = 3\nprint(type(ticket_count))', expectedOutput: "<class 'int'>",
    },
  },
  {
    id: "python:types:arithmetic", technology: "python", category: "types", slug: "arithmetic",
    type: "syntax", difficulty: "beginner", order: 2,
    title: bi("Arithmetic and expressions", "Aritmetik ve ifadeler"),
    summary: bi("Calculate with numbers, follow operator order, and store a computed result.", "Sayılarla hesaplayın, işlem sırasını izleyin ve hesaplanan sonucu saklayın."),
    what: bi(
      "An expression is a piece of code that produces a value. The expression 2 + 3 produces 5.\n\nAn operator is a symbol that tells Python which operation to perform: + adds, - subtracts, * multiplies, and / divides. Python calculates an expression before passing its result to print or assigning it to a name.\n\nFor whole numbers, // gives floor division, % gives the remainder, and ** raises a number to a power. With positive values, 7 // 2 is 3 and 7 % 2 is 1. Ordinary / division produces a float: 7 / 2 is 3.5.",
      "İfade, değer üreten bir kod parçasıdır. 2 + 3 ifadesi 5 üretir.\n\nOperatör, Python’a yapılacak işlemi söyleyen simgedir: + toplar, - çıkarır, * çarpar, / böler. Python, ifadeyi print’e vermeden veya bir ada atamadan önce hesaplar.\n\nTamsayılarda // aşağı yuvarlanan bölümü, % kalanı verir; ** ise kuvvet alır. Pozitif değerlerle 7 // 2 sonucu 3, 7 % 2 sonucu 1’dir. Normal / bölmesi float üretir: 7 / 2 sonucu 3.5’tir.",
    ),
    why: bi(
      "Programs often turn existing values into new results: calculate a price, share a quantity, or count what remains. Named values make these calculations understandable. total = quantity * unit_price explains the purpose better than repeating unexplained numbers.\n\nAn assignment stores the result calculated at that moment. If quantity changes later, total does not update automatically. Recalculate it with another assignment when you need a new result.",
      "Programlar sık sık var olan değerlerden yeni sonuçlar üretir: fiyat hesaplar, miktar paylaştırır veya kalanı bulur. Adlandırılmış değerler bu hesapları anlaşılır kılar. total = quantity * unit_price, açıklamasız sayıları tekrar etmekten daha iyi amaç belirtir.\n\nAtama, o anda hesaplanan sonucu saklar. quantity daha sonra değişirse total kendiliğinden güncellenmez. Yeni sonuç gerektiğinde başka bir atamayla yeniden hesaplayın.",
    ),
    how: bi(
      "Multiplication and division happen before addition and subtraction. Thus 2 + 3 * 4 produces 14. Parentheses group an expression first: (2 + 3) * 4 produces 20. These grouping parentheses are different from the parentheses that mark a function call, but both must be balanced. A leading minus sign makes a number negative.\n\nRead score = score + 3 in two steps: read the old score and add 3, then assign the result back to score. This is an update, not a statement that two mathematical expressions are equal.\n\nFloor division rounds down, so -7 // 2 is -4 rather than -3. Never divide by zero; Python reports ZeroDivisionError.",
      "Çarpma ve bölme, toplama ve çıkarmadan önce yapılır. Bu nedenle 2 + 3 * 4 sonucu 14’tür. Parantezler bir ifadeyi önce gruplar: (2 + 3) * 4 sonucu 20’dir. Bu gruplama parantezleri, fonksiyon çağrısını belirleyen parantezlerden farklı işe yarar; ancak ikisi de eşleşmelidir. Sayının önündeki eksi işareti onu negatif yapar.\n\nscore = score + 3 satırını iki adımda okuyun: eski score değerini okuyup 3 ekle, sonra sonucu tekrar score’a ata. Bu bir güncellemedir; iki matematiksel ifadenin eşit olduğunu söylemez.\n\nAşağı yuvarlanan bölme nedeniyle -7 // 2 sonucu -3 değil -4’tür. Sıfıra bölmeyin; Python, ZeroDivisionError bildirir.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "basic-operators", title: bi("Choose the operation", "İşlemi seçin"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "division-remainder-power", title: bi("Division, remainder and powers", "Bölme, kalan ve kuvvet"), source: { field: "what", paragraphs: [2] }, kind: "explanation" },
        { id: "named-results", title: bi("Give calculations a purpose", "Hesaplamalara amaç verin"), source: { field: "why", paragraphs: [0, 1] }, kind: "explanation" },
        { id: "precedence", title: bi("Group operations with parentheses", "İşlemleri parantezlerle gruplayın"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "update", title: bi("Read an update in two stages", "Güncellemeyi iki aşamada okuyun"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "division-boundaries", title: bi("Watch division boundaries", "Bölmenin sınırlarına dikkat edin"), source: { field: "how", paragraphs: [2] }, kind: "note" },
      ],
    },
    syntax: 'total = quantity * unit_price\nscore = score + 3\nprint((2 + 3) * 4)',
    commonMistakes: [
      bi("Use * for multiplication and ** for powers. The ^ symbol does a different operation; it is not exponentiation in Python.", "Çarpma için *, kuvvet için ** kullanın. ^ simgesi farklı bir işlemdir; Python’da kuvvet alma değildir."),
      bi("Do not expect / to produce an integer. Even 8 / 2 produces the float 4.0.", "/ işleminin tamsayı üretmesini beklemeyin. 8 / 2 bile 4.0 float değerini üretir."),
      bi("Changing an input variable does not rerun an earlier calculation. Assign a newly calculated result explicitly.", "Hesapta kullanılan değişkeni değiştirmek önceki hesabı yeniden çalıştırmaz. Yeni hesaplanan sonucu açıkça atayın."),
      bi("Many decimal fractions are approximate floats. A result such as 0.1 + 0.2 may not display exactly 0.3.", "Birçok ondalıklı kesir yaklaşık float değeridir. 0.1 + 0.2 gibi bir sonuç tam olarak 0.3 görünmeyebilir."),
    ],
    prerequisites: ["python:foundations:basic-types"], related: ["python:types:conversions", "python:conditions:comparisons", "python:foundations:printing"],
    keywords: ["arithmetic", "expression", "operator", "addition", "division", "remainder", "precedence", "aritmetik", "ifade", "operatör", "toplama", "kalan", "işlem sırası"],
    examples: [
      {
        id: "operators-and-order", title: bi("Compare operator results", "İşlem sonuçlarını karşılaştırın"),
        explanation: bi("The first two lines compare normal precedence with explicit grouping. Division gives 3.5, floor division gives 3, and the remainder is 1. The last line calculates 2 to the third power.", "İlk iki satır normal işlem sırasını açık gruplamayla karşılaştırır. Bölme 3.5, aşağı yuvarlanan bölme 3, kalan 1 üretir. Son satır 2’nin üçüncü kuvvetini hesaplar."),
        code: 'print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(7 / 2)\nprint(7 // 2)\nprint(7 % 2)\nprint(2 ** 3)', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "14\n20\n3.5\n3\n1\n8" },
      },
      {
        id: "calculate-and-update", title: bi("Calculate an order", "Sipariş hesaplayın"),
        explanation: bi("The first total is 2 times 15. quantity is then increased to 3, but the stored total is still 30. The final assignment recalculates total using the new quantity, producing 45.", "İlk toplam 2 çarpı 15’tir. Sonra quantity 3’e yükseltilir; ancak saklanan total hâlâ 30’dur. Son atama, yeni adedi kullanarak total değerini yeniden hesaplar ve 45 üretir."),
        code: 'quantity = 2\nunit_price = 15\ntotal = quantity * unit_price\nprint(total)\nquantity = quantity + 1\nprint(total)\ntotal = quantity * unit_price\nprint(total)', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "30\n30\n45" },
      },
    ],
    practice: {
      prompt: bi("Two learners each need three notebooks. Each notebook costs 5. Fix the calculation to print the total cost, 30, instead of adding the three quantities.", "İki öğrencinin her biri üç deftere ihtiyaç duyuyor. Her defter 5 tutuyor. Üç miktarı toplamak yerine toplam tutar 30 yazdırılacak şekilde hesabı düzeltin."),
      hint: bi("First find the notebook count by multiplying learners by notebooks_per_learner. Multiply that count by unit_price.", "Önce learners ile notebooks_per_learner değerlerini çarparak defter adedini bulun. Bu adedi unit_price ile çarpın."),
      code: 'learners = 2\nnotebooks_per_learner = 3\nunit_price = 5\nprint(learners + notebooks_per_learner + unit_price)', solution: 'learners = 2\nnotebooks_per_learner = 3\nunit_price = 5\nprint(learners * notebooks_per_learner * unit_price)', expectedOutput: "30",
    },
  },
  {
    id: "python:types:conversions", technology: "python", category: "types", slug: "conversions",
    type: "concept", difficulty: "beginner", order: 3,
    title: bi("Convert text and numbers", "Metin ve sayıları dönüştürün"),
    summary: bi("Use int(), float(), and str() deliberately, and understand failed conversions.", "int(), float() ve str() fonksiyonlarını bilinçli kullanın; başarısız dönüşümleri anlayın."),
    what: bi(
      'Conversion means obtaining a value of a different type from an existing value.\n\nint("12") reads valid whole-number text and produces the integer 12. float("2.5") produces the decimal number 2.5. str(12) produces the text "12". These functions return new values: a return value is the result a function hands back to the code that called it.\n\nYou can give that result to print or assign it to a variable. count = int(count_text) calculates a number and stores it under count. The original count_text still refers to text; the conversion does not silently replace it.',
      'Dönüşüm, var olan bir değerden başka türde bir değer elde etmektir.\n\nint("12"), geçerli tamsayı metnini okuyup 12 tamsayısını üretir. float("2.5"), 2.5 ondalıklı sayısını üretir. str(12), "12" metnini üretir. Bu fonksiyonlar yeni değer döndürür: dönüş değeri, fonksiyonun kendisini çağıran koda verdiği sonuçtur.\n\nBu sonucu print’e verebilir veya değişkene atayabilirsiniz. count = int(count_text), sayı hesaplayıp count adıyla saklar. İlk count_text hâlâ metne işaret eder; dönüşüm onu sessizce değiştirmez.',
    ),
    why: bi(
      'Information from a form, a file, or user input often arrives as text even when it describes a number. Arithmetic requires appropriate values, not just characters that resemble digits. Converting the text first makes the intended operation clear.\n\nThe + operator adds numbers, but joins two strings. Thus "12" + "3" produces "123", while int("12") + int("3") produces 15. Python does not automatically decide that all digit strings should be numbers, because leading zeros or textual identifiers can be important.',
      'Formdan, dosyadan veya kullanıcı girişinden gelen bilgi, bir sayıyı anlatsa bile çoğu zaman metindir. Aritmetik yalnızca rakama benzeyen karakterleri değil, uygun değerleri gerektirir. Önce metni dönüştürmek, amaçlanan işlemi açık hale getirir.\n\n+ operatörü sayıları toplar, iki string’i ise birleştirir. Bu nedenle "12" + "3" sonucu "123", int("12") + int("3") sonucu 15’tir. Baştaki sıfırlar veya metinsel kimlikler önemli olabileceği için Python tüm rakam metinlerinin sayı olması gerektiğine kendiliğinden karar vermez.',
    ),
    how: bi(
      'Use int for whole-number text, float for decimal text, and str when a number must become text. int("2.5") fails with ValueError because a decimal point is not part of whole-number text. int(2.5) is different: given a float, int removes the fractional part toward zero rather than rounding to the nearest whole number.\n\nConversion can fail when the contents do not match the requested type: int("twelve") is not valid. Read the error, check the original value, and choose the conversion deliberately. A later exceptions lesson will teach how a program handles such errors. For labeled output, print("Count:", count) already accepts the numeric value; converting it just to use print is unnecessary.',
      'Tamsayı metni için int, ondalıklı metin için float, sayının metne dönüşmesi gerektiğinde str kullanın. int("2.5"), ondalık nokta tamsayı metninin parçası olmadığı için ValueError ile başarısız olur. int(2.5) farklıdır: float verildiğinde int, en yakın tamsayıya yuvarlamak yerine kesirli kısmı sıfıra doğru keser.\n\nİçerik istenen türle uyuşmazsa dönüşüm başarısız olabilir: int("twelve") geçerli değildir. Hatayı okuyun, ilk değeri kontrol edin ve dönüşümü bilinçli seçin. İlerideki hata yönetimi dersi programın bu hataları nasıl ele aldığını öğretecek. Etiketli çıktı için print("Count:", count) sayıyı zaten kabul eder; yalnızca print kullanmak için dönüştürmek gerekmez.',
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "new-value", title: bi("Conversion returns a new value", "Dönüşüm yeni bir değer döndürür"), source: { field: "what", paragraphs: [1, 2] }, kind: "explanation" },
        { id: "text-and-arithmetic", title: bi("Text is not automatically a number", "Metin kendiliğinden sayı değildir"), source: { field: "why", paragraphs: [0, 1] }, kind: "explanation" },
        { id: "choose-format", title: bi("Match the conversion to the value", "Dönüşümü değere göre seçin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "conversion-failures", title: bi("Check invalid conversions", "Geçersiz dönüşümleri kontrol edin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
      ],
    },
    syntax: 'count = int("12")\nprice = float("2.5")\ntext = str(12)',
    commonMistakes: [
      bi('Calling int("2.5") does not round decimal text. Use float for decimal text; decide separately whether removing its fraction is appropriate.', 'int("2.5") ondalıklı metni yuvarlamaz. Ondalıklı metin için float kullanın; kesirli kısmı kaldırmanın uygun olup olmadığına ayrıca karar verin.'),
      bi('A number and a string cannot be joined directly with +. Convert deliberately, or give both values as separate print arguments.', 'Sayı ve string doğrudan + ile birleştirilemez. Bilinçli dönüşüm yapın veya iki değeri ayrı print argümanları olarak verin.'),
      bi("Conversion returns a new value. Calling int(count_text) without assigning or using the result leaves count_text unchanged.", "Dönüşüm yeni değer döndürür. Sonucu atamadan veya kullanmadan int(count_text) çağırmak, count_text değerini değiştirmez."),
      bi("float expects a dot in decimal text such as '2.5', not the localized comma notation '2,5'.", "float, '2,5' gibi yerel virgüllü yazımı değil, '2.5' gibi noktalı ondalık metni bekler."),
    ],
    prerequisites: ["python:types:arithmetic"], related: ["python:io:input", "python:foundations:printing", "python:str:string-basics"],
    keywords: ["conversion", "int", "float", "str", "return value", "ValueError", "numeric text", "dönüşüm", "dönüş değeri", "sayısal metin"],
    examples: [
      {
        id: "numeric-text-or-number", title: bi("Choose joining or addition", "Birleştirme veya toplama seçin"),
        explanation: bi("The first print joins two strings. The second converts each string to an integer before adding. The final print converts the computed number back to text so it can be joined to the label with +.", "İlk print iki string’i birleştirir. İkinci satır toplamadan önce her metni tamsayıya dönüştürür. Son print, hesaplanan sayıyı metne dönüştürerek + ile etikete katılmasını sağlar."),
        code: 'first_text = "12"\nsecond_text = "3"\nprint(first_text + second_text)\ntotal = int(first_text) + int(second_text)\nprint(total)\nprint("Total: " + str(total))', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "123\n15\nTotal: 15" },
      },
      {
        id: "decimal-text-and-truncation", title: bi("Convert a decimal value", "Ondalıklı değeri dönüştürün"),
        explanation: bi("float reads the decimal text and supplies a numeric price for multiplication. int(2.9) removes the fraction and produces 2. The last line shows that the original price_text is still str.", "float, ondalıklı metni okuyup çarpmada kullanılacak sayısal fiyatı verir. int(2.9) kesirli kısmı kaldırıp 2 üretir. Son satır, ilk price_text değerinin hâlâ str olduğunu gösterir."),
        code: 'price_text = "2.5"\nprice = float(price_text)\nprint(price * 2)\nprint(int(2.9))\nprint(type(price_text))', runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "5.0\n2\n<class 'str'>" },
      },
    ],
    practice: {
      prompt: bi("The two counts are text. Fix the program to add their numeric values and print 11, while keeping the original text assignments.", "İki adet metin olarak verilmiş. İlk metin atamalarını koruyarak programı sayısal değerleri toplayıp 11 yazdıracak şekilde düzeltin."),
      hint: bi("Convert each count with int before using +. Joining the two strings would produce 83.", "+ kullanmadan önce her adedi int ile dönüştürün. İki string’i birleştirmek 83 üretir."),
      code: 'first_count = "8"\nsecond_count = "3"\nprint(first_count + second_count)', solution: 'first_count = "8"\nsecond_count = "3"\nprint(int(first_count) + int(second_count))', expectedOutput: "11",
    },
  },
  {
    "id": "python:io:input",
    "technology": "python",
    "category": "io",
    "slug": "input",
    "type": "concept",
    "difficulty": "beginner",
    "order": 1,
    "title": {
      "en": "Receiving text with input()",
      "tr": "input() ile metin alma"
    },
    "summary": {
      "en": "Receive text, convert numbers and choose live or predefined stdin in the Playground.",
      "tr": "Metin alın, sayıları dönüştürün ve Kod Alanı’nda canlı ya da önceden hazırlanmış stdin seçin."
    },
    "what": {
      "en": "input() reads one line and returns a str without its final newline. Its optional prompt is output, shown before the read. Empty text is a valid line; EOF means there is no line and input() raises EOFError.\n\nChoose predefined stdin to prepare all lines before Run. This mode consumes exactly that text and then reaches EOF. A newline represents an empty line; an empty buffer represents immediate EOF.\n\nOn browsers supporting WebAssembly JSPI, choose Interactive stdin, run first, then submit each line in Output. The actual Python stack pauses and resumes; it is not restarted. Unsupported browsers retain predefined input.\n\nStop and Reset terminate an active or waiting program. Preparation/computation keeps its 60-second allowance; waiting for input has a separate five-minute total limit. Input is bounded to 16,000 characters and 100 requests. Check solution always supplies deterministic stdin and never waits for typing.",
      "tr": "input() bir satır okuyup sonundaki yeni satır olmadan str döndürür. İsteğe bağlı istemi çıktıdır; okumadan önce gösterilir. Boş metin geçerli bir satırdır; EOF ise satır olmadığı anlamına gelir ve input(), EOFError yükseltir.\n\nTüm satırları Çalıştır öncesi hazırlamak için önceden hazırlanmış stdin seçin. Bu mod tam olarak verilen metni tüketir, sonra EOF olur. Yeni satır boş bir satırı; boş tampon hemen EOF durumunu temsil eder.\n\nWebAssembly JSPI destekleyen tarayıcılarda Etkileşimli stdin seçip önce çalıştırın; sonra her satırı Çıktı alanında gönderin. Gerçek Python çağrı yığını duraklar ve devam eder; program baştan başlamaz. Desteklemeyen tarayıcılarda önceden hazırlanmış girdi kullanılabilir.\n\nDurdur ve Sıfırla, çalışan veya bekleyen programı sonlandırır. Hazırlık/hesaplama 60 saniyelik hakkını korur; girdi beklemenin toplam sınırı ayrıca beş dakikadır. Girdi 16.000 karakter ve 100 istekle sınırlıdır. Çözümü kontrol et her zaman belirli stdin verilerini kullanır, yazmanızı beklemez."
    },
    "why": {
      "en": "Input lets the same program respond to different people without editing its source. name = input(\"Your name: \") stores the text that a person enters, rather than a fixed name written by the programmer.\n\ninput always returns str, even when the person enters digits. Receiving \"3\" is not the same as receiving the integer 3. Use the conversion lesson to decide whether the entered text needs int or float before calculating. Text that cannot be converted will raise an error; robust handling is taught in the exceptions chapter.",
      "tr": "Giriş, kaynak kodu değiştirmeden aynı programın farklı kişilere yanıt vermesini sağlar. name = input(\"Your name: \"), programcının yazdığı sabit bir ad yerine kişinin girdiği metni saklar.\n\nKişi rakam girse bile input her zaman str döndürür. \"3\" almak, 3 tamsayısını almakla aynı değildir. Hesaplamadan önce girilen metnin int veya float ile dönüştürülmesi gerekip gerekmediğine dönüşüm dersinden yararlanarak karar verin. Dönüştürülemeyen metin hata üretir; güvenilir hata yönetimi, istisnalar bölümünde öğretilir."
    },
    "how": {
      "en": "Run the name example with its supplied Ada line, then try a name containing spaces or Turkish letters. Predefined input is not echoed as program output. In live mode the submitted line is shown separately from captured stdout.\n\nThe quantity example converts input text with int before multiplying. The final example reads two lines; changing either line changes the sum. int and float can raise ValueError for invalid text. Retry loops and EOF recovery are introduced after conditions, loops and exceptions.",
      "tr": "Ad örneğini sağlanan Ada satırıyla çalıştırın; sonra boşluk veya Türkçe harf içeren bir ad deneyin. Önceden hazırlanmış girdi program çıktısı olarak yankılanmaz. Canlı modda gönderilen satır, yakalanan stdout verisinden ayrı gösterilir.\n\nAdet örneği çarpmadan önce girdi metnini int ile dönüştürür. Son örnek iki satır okur; herhangi birini değiştirmek toplamı değiştirir. int ve float, geçersiz metinde ValueError yükseltebilir. Yeniden deneme döngüleri ve EOF yönetimi koşullar, döngüler ve istisnalardan sonra ele alınır."
    },
    "presentation": {
      "introduction": {
        "field": "what",
        "paragraphs": [
          0
        ]
      },
      "before": [
        {
          "id": "browser-limitation",
          "title": {
            "en": "Choose the input workflow",
            "tr": "Girdi akışını seçin"
          },
          "source": {
            "field": "what",
            "paragraphs": [
              1,
              2
            ]
          },
          "kind": "note"
        }
      ],
      "after": [
        {
          "id": "returned-text",
          "title": {
            "en": "Text and conversion",
            "tr": "Metin ve dönüşüm"
          },
          "source": {
            "field": "why",
            "paragraphs": [
              0,
              1
            ]
          },
          "kind": "explanation"
        },
        {
          "id": "terminal-example",
          "title": {
            "en": "Run with supplied or live lines",
            "tr": "Hazır veya canlı satırlarla çalıştırın"
          },
          "source": {
            "field": "how",
            "paragraphs": [
              0,
              1
            ]
          },
          "kind": "explanation"
        },
        {
          "id": "supported-environment",
          "title": {
            "en": "Cancellation and limits",
            "tr": "İptal ve sınırlar"
          },
          "source": {
            "field": "what",
            "paragraphs": [
              3
            ]
          },
          "kind": "note"
        }
      ]
    },
    "syntax": "learner_name = input(\"Your name: \")\nquantity = int(input(\"Quantity: \"))",
    "commonMistakes": [
      {
        "en": "Digits are still text. Convert before arithmetic; invalid numeric text raises ValueError.",
        "tr": "Rakamlar yine metindir. Aritmetikten önce dönüştürün; geçersiz sayısal metin ValueError yükseltir."
      },
      {
        "en": "A blank line is not EOF. Send an empty line with Enter, or use EOF to end input.",
        "tr": "Boş satır EOF değildir. Enter ile boş satır gönderin; girdiyi bitirmek için EOF kullanın."
      },
      {
        "en": "A prompt is output, not input validation. Do not count the terminal’s input echo as stdout.",
        "tr": "İstem çıktıdır, girdi doğrulama değildir. Terminalin girdi yankısını stdout saymayın."
      }
    ],
    "prerequisites": [
      "python:types:conversions"
    ],
    "related": [
      "python:types:conversions",
      "python:foundations:printing"
    ],
    "keywords": [
      "input",
      "stdin",
      "prompt",
      "terminal",
      "int",
      "float",
      "EOF",
      "girdi",
      "istem",
      "canlı girdi"
    ],
    "examples": [
      {
        "id": "terminal-name-input",
        "title": {
          "en": "Ask for a name",
          "tr": "Ad isteyin"
        },
        "explanation": {
          "en": "input reads the supplied line including spaces. Live mode waits for a real submitted line instead.",
          "tr": "input, verilen satırı boşluklarla birlikte okur. Canlı mod ise gerçekten gönderilen satırı bekler."
        },
        "code": "learner_name = input(\"Your name: \")\nprint(\"Hello,\", learner_name)",
        "runtime": "pyodide",
        "executable": true,
        "stdin": "Ada\n",
        "expectedOutput": {
          "kind": "stdout",
          "value": "Your name: Hello, Ada"
        }
      },
      {
        "id": "terminal-numeric-input",
        "title": {
          "en": "Convert an entered quantity",
          "tr": "Girilen adedi dönüştürün"
        },
        "explanation": {
          "en": "int converts the supplied text before multiplication. Try 0, a negative integer and invalid text.",
          "tr": "int, verilen metni çarpmadan önce dönüştürür. 0, negatif tamsayı ve geçersiz metin deneyin."
        },
        "code": "quantity_text = input(\"Quantity: \")\nquantity = int(quantity_text)\nprint(\"Total:\", quantity * 5)",
        "runtime": "pyodide",
        "executable": true,
        "stdin": "3\n",
        "expectedOutput": {
          "kind": "stdout",
          "value": "Quantity: Total: 15"
        }
      },
      {
        "id": "two-input-lines",
        "title": {
          "en": "Read two numbers",
          "tr": "İki sayı okuyun"
        },
        "explanation": {
          "en": "Each input call consumes one line. int converts both returned strings; float is suitable when fractional values are required.",
          "tr": "Her input çağrısı bir satır tüketir. int, dönen iki string değerini dönüştürür; kesirli değer gerektiğinde float uygundur."
        },
        "code": "first = int(input())\nsecond = int(input())\nprint(first + second)",
        "runtime": "pyodide",
        "executable": true,
        "stdin": "9\n12\n",
        "expectedOutput": {
          "kind": "stdout",
          "value": "21"
        }
      }
    ]
  },
  {
    id: "python:foundations:printing", technology: "python", category: "io", slug: "printing",
    type: "syntax", difficulty: "beginner", order: 2,
    title: bi("Printing useful output", "Anlamlı çıktı yazdırma"),
    summary: bi("Label values, choose separators and line endings, and build readable f-strings.", "Değerleri etiketleyin, ayraç ve satır sonlarını seçin, okunabilir f-string oluşturun."),
    what: bi(
      "You already know that print shows its arguments in Output. By default, it puts one space between arguments and a new line after the last one.\n\nThese messages are sent to standard output, often called stdout; the Playground collects them in its Output panel.\n\nprint also accepts named options. An option is an extra instruction about how the function should work.\n\nsep controls the separator between values, and end controls what is written after them. Giving sep=' / ' changes the space to a slash with surrounding spaces. Giving end=': ' lets the next print continue on the same output line.",
      "print’in argümanlarını Çıktı panelinde gösterdiğini artık biliyorsunuz. Varsayılan olarak argümanların arasına bir boşluk, son argümandan sonra yeni satır koyar.\n\nBu mesajlar standart çıktıya, sık kullanılan adıyla stdout’a gönderilir; Playground onları Çıktı panelinde toplar.\n\nprint, adlandırılmış seçenekler de alır. Seçenek, fonksiyonun nasıl çalışacağına ilişkin ek talimattır.\n\nsep değerler arasındaki ayracı, end ise sonlarına yazılan şeyi belirler. sep=' / ' vermek boşluğu çevresi boşluklu eğik çizgiyle değiştirir. end=': ' vermek, sonraki print’in aynı çıktı satırında devam etmesini sağlar.",
    ),
    why: bi(
      "Labels explain what a number means. Total: 25.00 is easier to interpret than an unexplained 25.0. Readable output helps another person use the program and helps you check a calculation without changing the stored result.\n\nAn f-string is text with places for values to be inserted. Write f immediately before the opening quote, then put a variable or expression inside braces such as {total}. Python evaluates the expression and puts its textual representation into the message. This avoids manually joining several converted values with +.",
      "Etiketler bir sayının ne anlama geldiğini açıklar. Total: 25.00, açıklamasız 25.0 değerinden daha kolay anlaşılır. Okunabilir çıktı, başka kişinin programı kullanmasına ve sizin saklanan sonucu değiştirmeden hesabı kontrol etmenize yardımcı olur.\n\nf-string, içine değer yerleştirilecek alanları olan metindir. Açılış tırnağının hemen önüne f yazın; sonra {total} gibi süslü parantez içine değişken veya ifade koyun. Python ifadeyi hesaplayıp metin gösterimini mesaja yerleştirir. Böylece dönüştürülmüş değerleri + ile tek tek birleştirmek gerekmez.",
    ),
    how: bi(
      "Pass ordinary values first, then options such as sep and end. The special text '\\n' means a new-line character; it is print's usual ending. An empty ending, end='', adds nothing, while end=': ' adds a colon and a space. Changing end affects output layout, not the order in which source lines execute.\n\nIn f'{total:.2f}', the colon begins a display format, .2 asks for two digits after the decimal point, and f selects fixed-point decimal display. The stored number is still a float; only its printed appearance changes.\n\nFinally, print's return value is None: printing a calculation shows it, but does not give the displayed number back for storage. Assign the calculation itself, then print the variable.",
      "Önce normal değerleri, ardından sep ve end gibi seçenekleri verin. Özel '\\n' metni yeni satır karakterini belirtir; print’in normal sonudur. end='' boş son ekiyle hiçbir şey eklemez; end=': ' ise iki nokta ve boşluk ekler. end değiştirmek, kaynak satırlarının çalıştırılma sırasını değil, çıktı düzenini değiştirir.\n\nf'{total:.2f}' içinde iki nokta görüntüleme biçimini başlatır, .2 ondalık noktadan sonra iki basamak ister, f ise sabit basamaklı ondalık gösterimi seçer. Saklanan sayı hâlâ float’tır; yalnızca yazdırılmış görünümü değişir.\n\nSon olarak print’in dönüş değeri None’dır: hesabı yazdırmak onu gösterir, ancak görünen sayıyı saklanmak üzere geri vermez. Hesabın kendisini atayın, sonra değişkeni yazdırın.",
    ),
    presentation: {
      introduction: { field: "what", paragraphs: [0] },
      after: [
        { id: "stdout", title: bi("Messages go to standard output", "Mesajlar standart çıktıya gider"), source: { field: "what", paragraphs: [1] }, kind: "explanation" },
        { id: "named-options", title: bi("Choose separators and endings", "Ayraçları ve son ekleri seçin"), source: { field: "what", paragraphs: [2, 3] }, kind: "explanation" },
        { id: "line-endings", title: bi("Control the output layout", "Çıktı düzenini kontrol edin"), source: { field: "how", paragraphs: [0] }, kind: "explanation" },
        { id: "labels", title: bi("Give displayed values a label", "Görünen değerleri etiketleyin"), source: { field: "why", paragraphs: [0] }, kind: "explanation" },
        { id: "f-strings", title: bi("Insert values with f-strings", "f-string ile değer yerleştirin"), source: { field: "why", paragraphs: [1] }, kind: "explanation" },
        { id: "display-format", title: bi("Format the display, not the value", "Değeri değil, görünümü biçimlendirin"), source: { field: "how", paragraphs: [1] }, kind: "explanation" },
        { id: "display-or-return", title: bi("Displaying is different from returning", "Göstermek ve döndürmek farklıdır"), source: { field: "how", paragraphs: [2] }, kind: "explanation" },
      ],
    },
    syntax: "print(value, ..., sep=' ', end='\\n')\nf'Label: {value}'\nf'Total: {total:.2f}'",
    commonMistakes: [
      bi("Without the f before the quote, '{total}' remains literal text. Use f'{total}' to insert the current value.", "Tırnaktan önce f yoksa '{total}' düz metin olarak kalır. O anki değeri yerleştirmek için f'{total}' kullanın."),
      bi("sep goes between arguments and end goes after all of them. sep does not change spaces already inside a supplied string.", "sep argümanların arasına, end hepsinin sonuna gelir. sep, verilmiş string’in içindeki boşlukları değiştirmez."),
      bi("total = print(2 + 3) stores None, although 5 is displayed. Use total = 2 + 3 and print(total) instead.", "total = print(2 + 3), ekranda 5 görünse bile None saklar. Bunun yerine total = 2 + 3 ve print(total) kullanın."),
      bi("Formatting a float to two decimals changes its display, not the original value or the precision of later calculations.", "float değerini iki ondalık basamakla biçimlendirmek, ilk değeri veya sonraki hesapların hassasiyetini değil, görünümünü değiştirir."),
    ],
    prerequisites: ["python:types:conversions"], related: ["python:io:input", "python:str:string-basics", "python:types:arithmetic"],
    keywords: ["print", "output", "stdout", "f-string", "sep", "end", "format", "çıktı", "yazdır", "ayraç", "biçimlendirme"],
    examples: [
      {
        id: "separators-and-lines", title: bi("Control separators and line endings", "Ayraçları ve satır sonlarını ayarlayın"),
        explanation: bi("The first call uses the default space. The second supplies sep to replace that space. The third uses end=': ', so the fourth call adds ready to the same line and then finishes it with the usual new line.", "İlk çağrı varsayılan boşluğu kullanır. İkinci çağrı bu boşluğu değiştirmek için sep verir. Üçüncü çağrı end=': ' kullandığı için dördüncü çağrı aynı satıra ready ekler, ardından normal yeni satırla bitirir."),
        code: "print('Python', 3, 12)\nprint('learn', 'try', 'build', sep=' / ')\nprint('Status', end=': ')\nprint('ready')", runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "Python 3 12\nlearn / try / build\nStatus: ready" },
      },
      {
        id: "receipt", title: bi("Print a short receipt", "Kısa fiş yazdırın"),
        explanation: bi("The first four lines prepare named values and calculate total. Each f-string reads those values between braces. The .2f option displays 25.00 even though the stored float prints as 25.0 in the final line.", "İlk dört satır adlandırılmış değerleri hazırlar ve total hesaplar. Her f-string, süslü parantezlerin arasındaki değerleri okur. .2f seçeneği 25.00 gösterir; saklanan float ise son satırda 25.0 olarak görünür."),
        code: "item = 'Notebook'\nquantity = 2\nunit_price = 12.5\ntotal = quantity * unit_price\nprint(f'{quantity} x {item}')\nprint(f'Total: {total:.2f}')\nprint(total)", runtime: "pyodide", executable: true,
        expectedOutput: { kind: "stdout", value: "2 x Notebook\nTotal: 25.00\n25.0" },
      },
    ],
    practice: {
      prompt: bi("Complete the two print calls so the one-line output is Route: Ankara -> Izmir. Keep the cities as separate arguments in the second call.", "İki print çağrısını tamamlayın; tek satırlık çıktı Route: Ankara -> Izmir olsun. İkinci çağrıda şehirleri ayrı argümanlar olarak koruyun."),
      hint: bi("Change the first call's end to ': '. Set the second call's sep to ' -> '.", "İlk çağrının end seçeneğini ': ' yapın. İkinci çağrının sep seçeneğini ' -> ' yapın."),
      code: "print('Route')\nprint('Ankara', 'Izmir')", solution: "print('Route', end=': ')\nprint('Ankara', 'Izmir', sep=' -> ')", expectedOutput: "Route: Ankara -> Izmir",
    },
  },
];
