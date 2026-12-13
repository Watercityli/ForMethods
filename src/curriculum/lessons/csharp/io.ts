import { bi, sample as s, practice as p, type CsharpLessonSpec } from "./authoring";
export const io:CsharpLessonSpec[] = [
  {
    category:"io",slug:"formatting-output",difficulty:"beginner",requires:["variables-and-assignment","numeric-types"],
    title:bi("Write, WriteLine and formatted messages","Write, WriteLine ve biçimli iletiler"),
    summary:bi("Control line breaks, interpolation and literal characters in output.","Çıktıda satır sonunu, değer yerleştirmeyi ve sabit karakterleri yönetin."),
    what:bi("Console.Write writes without ending the current line; Console.WriteLine also appends a line terminator. Both can print values, not only literal messages. In an interpolated string such as $\"Count: {count}\", $ enables interpolation and braces delimit a C# expression whose value becomes text.\n\nEscape sequences such as \\n, \\t and \\\" represent newline, tab and a quote in an ordinary string. A verbatim string prefixed with @ preserves backslashes and doubles an embedded quote. A format after a colon, such as {price:F2}, requests two fractional digits for that value. Formatting can round presentation without changing the stored value.","Console.Write geçerli satırı bitirmeden yazar; Console.WriteLine ayrıca satır sonu ekler. İkisi de yalnız sabit ileti değil değer yazdırabilir. $\"Count: {count}\" gibi interpolasyonlu string’de $ değer yerleştirmeyi açar; süslü parantezler değeri metne dönüşen C# ifadesini sınırlar.\n\nSıradan string’de \\n, \\t ve \\\" kaçışları satır sonu, sekme ve tırnak gösterir. @ önekli verbatim string ters eğik çizgiyi korur, iç tırnağı çiftler. {price:F2} gibi iki noktadan sonraki biçim o değer için iki kesir basamağı ister. Biçimlendirme saklanan değeri değiştirmeden gösterimi yuvarlayabilir."),
    why:bi("Separating data from presentation makes reports readable. Do not store a formatted string in place of the original number if later code still needs arithmetic.","Veriyi gösterimden ayırmak raporu okunabilir yapar. Sonraki kod aritmetik istiyorsa asıl sayı yerine biçimlendirilmiş string saklamayın."),
    how:bi("The first sample builds one line with Write and then ends it. The second contrasts an escape with a literal backslash path. This runtime uses invariant globalization; the broader culture-dependent behavior of a full .NET installation is a separate host concern.","İlk örnek Write ile tek satır kurup sonlandırır. İkincisi kaçışla sabit ters eğik çizgili yolu karşılaştırır. Bu ortam invariant globalizasyon kullanır; tam .NET kurulumunun kültüre bağlı davranışı ayrı ortam konusudur."),
    syntax:'Console.Write("Hello ");\nConsole.WriteLine($"{name}: {amount:F2}");',keywords:["Console.Write","interpolation","escape","verbatim","format","biçimlendirme"],
    commonMistakes:[bi("Braces interpolate only in the appropriate string form. A path-looking string is still just text and grants no filesystem access.","Süslü parantez yalnız uygun string biçiminde değer yerleştirir. Yola benzeyen string yine metindir; dosya sistemi erişimi vermez.")],
    examples:[s("Build a line","Satır kurun",bi("Write and WriteLine contribute to the same first line.","Write ve WriteLine aynı ilk satıra katkı yapar."),'string name = "Ada";\nConsole.Write("Hello ");\nConsole.WriteLine(name);\ndecimal price = 3.5m;\nConsole.WriteLine($"Price: {price:F2}");',"Hello Ada\nPrice: 3.50"),s("Escape or preserve","Kaçırın veya koruyun",bi("The ordinary string contains a newline; the verbatim string preserves its backslash.","Sıradan string satır sonu içerir; verbatim string ters eğik çizgiyi korur."),String.raw`Console.WriteLine("A\nB");
Console.WriteLine(@"C:\notes");`,"A\nB\nC:\\notes")],
    practice:p(bi("Print Qty: 4 with interpolation, using the existing count variable.","Mevcut count değişkeniyle interpolasyon kullanarak Qty: 4 yazdırın."),bi("Prefix the string with $ and place count in braces.","String’in önüne $ koyup count değerini süslü paranteze alın."),'int count = 4;\nConsole.WriteLine("Qty: count");','int count = 4;\nConsole.WriteLine($"Qty: {count}");',"Qty: 4"),
  },
  {
    "category": "io",
    "slug": "console-input",
    "difficulty": "beginner",
    "requires": [
      "formatting-output",
      "nullable-values"
    ],
    "title": {
      "en": "Read pre-supplied standard input",
      "tr": "Önceden verilen standart girdiyi okuyun"
    },
    "summary": {
      "en": "Read lines, distinguish end-of-input from empty text and understand this host's input model.",
      "tr": "Satır okuyun; girdi sonunu boş metinden ayırıp ortamın girdi modelini anlayın."
    },
    "what": {
      "en": "Standard input is a stream from which a console program reads. Console.ReadLine returns the next line without its line terminator, or null when no line remains. An empty line is an empty string, which is different from end-of-input. Output and input are separate streams.\n\nForMethods really supplies the text in Standard input before execution through a StringReader. It does not open an interactive terminal or pause to ask for new keystrokes during a run. Each example loads its sample stdin; you may edit those lines before Run. A question printed by the program does not make the browser collect an answer automatically.\n\nConsole.Read() reads a UTF-16 code unit as an int, or -1 at EOF; it is not the same as ReadLine(). A newline remains a character when reading one unit at a time. ReadLine returns an empty string for an empty line and null only when no line remains.",
      "tr": "Standart girdi konsol programının okuduğu akıştır. Console.ReadLine sonraki satırı sonlandırıcısız verir; satır kalmadığında null döndürür. Boş satır boş string’dir ve girdi sonundan farklıdır. Çıktı ile girdi ayrı akışlardır.\n\nForMethods yürütme öncesinde Standart girdi alanındaki metni gerçekten StringReader ile sağlar. Etkileşimli terminal açmaz veya yürütme sırasında yeni tuş vuruşu istemek için durmaz. Her örnek kendi stdin girdisini yükler; Çalıştır öncesinde satırları değiştirebilirsiniz. Programın soru yazdırması tarayıcının otomatik yanıt toplamasını sağlamaz.\n\nConsole.Read(), bir UTF-16 kod birimini int olarak veya EOF durumunda -1 döndürür; ReadLine() ile aynı değildir. Birer birim okunduğunda yeni satır da bir karakterdir. ReadLine boş satır için boş string, yalnızca satır kalmadığında null döndürür."
    },
    "why": {
      "en": "Treating exhausted input as missing data avoids inventing a response. Pre-supplied input makes the experiment repeatable and keeps the limitations of this browser host clear.",
      "tr": "Tükenen girdiyi eksik veri saymak yanıt uydurmayı önler. Önceden sağlanan girdi denemeyi tekrarlanabilir yapar ve tarayıcı ortamının sınırını açık tutar."
    },
    "how": {
      "en": "The first sample reads two provided lines and then checks EOF. The second uses ?? for absent input. If you change stdin, compare actual output with your new data rather than the original reference result.",
      "tr": "İlk örnek sağlanan iki satırı okuyup EOF denetler. İkincisi eksik girdide ?? kullanır. Stdin’i değiştirirseniz gerçek çıktıyı eski referans yerine yeni verinizle karşılaştırın."
    },
    "syntax": "var name = Console.ReadLine() ?? \"guest\";",
    "keywords": [
      "Console.ReadLine",
      "stdin",
      "EOF",
      "StringReader",
      "girdi",
      "satır"
    ],
    "commonMistakes": [
      {
        "en": "ReadLine does not wait for a later browser answer here. null means no line remains; it is not the same as a deliberately empty line.",
        "tr": "ReadLine burada sonraki tarayıcı yanıtını beklemez. null satır kalmadığını belirtir; bilinçli boş satırla aynı değildir."
      }
    ],
    "examples": [
      {
        "id": "sample",
        "title": {
          "en": "Two lines and EOF",
          "tr": "İki satır ve EOF"
        },
        "explanation": {
          "en": "The third read observes the end of the supplied text.",
          "tr": "Üçüncü okuma verilen metnin sonunu gözler."
        },
        "code": "Console.WriteLine(Console.ReadLine());\nConsole.WriteLine(Console.ReadLine());\nConsole.WriteLine(Console.ReadLine() is null);",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "expectedOutput": {
          "kind": "stdout",
          "value": "Ada\nEren\nTrue"
        },
        "stdin": "Ada\nEren"
      },
      {
        "id": "sample",
        "title": {
          "en": "No supplied line",
          "tr": "Verilmemiş satır"
        },
        "explanation": {
          "en": "The fallback reports absence rather than pretending an interactive response arrived.",
          "tr": "Yedek, etkileşimli yanıt gelmiş gibi yapmak yerine yokluğu bildirir."
        },
        "code": "var name = Console.ReadLine() ?? \"guest\";\nConsole.WriteLine(name);",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "expectedOutput": {
          "kind": "stdout",
          "value": "guest"
        },
        "stdin": ""
      },
      {
        "id": "read-code-unit",
        "title": {
          "en": "One character and EOF",
          "tr": "Tek karakter ve EOF"
        },
        "explanation": {
          "en": "Read consumes X as code unit 88. The next read returns -1 because the exact supplied buffer contains no newline or further character.",
          "tr": "Read, X karakterini 88 kod birimi olarak tüketir. Tam verilen tampon yeni satır veya başka karakter içermediğinden sonraki okuma -1 döndürür."
        },
        "code": "Console.WriteLine(Console.Read());\nConsole.WriteLine(Console.Read());",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "stdin": "X",
        "expectedOutput": {
          "kind": "stdout",
          "value": "88\n-1"
        }
      }
    ],
    "practice": {
      "prompt": {
        "en": "Read the provided line Lin and print Hello Lin.",
        "tr": "Verilen Lin satırını okuyup Hello Lin yazdırın."
      },
      "hint": {
        "en": "Read once and use the value in an interpolated message.",
        "tr": "Bir kez okuyup değeri interpolasyonlu iletide kullanın."
      },
      "code": "Console.WriteLine(\"Hello guest\");",
      "solution": "var name = Console.ReadLine() ?? \"guest\";\nConsole.WriteLine($\"Hello {name}\");",
      "expectedOutput": "Hello Lin",
      "stdin": "Lin"
    }
  },
  {
    "category": "io",
    "slug": "parsing-input",
    "difficulty": "beginner",
    "requires": [
      "console-input",
      "comparisons-and-logic"
    ],
    "title": {
      "en": "Turn input text into a validated number",
      "tr": "Girdi metnini doğrulanmış sayıya dönüştürün"
    },
    "summary": {
      "en": "Use TryParse's success flag and output value without confusing failure with zero.",
      "tr": "TryParse başarı bayrağını ve çıkış değerini kullanıp başarısızlıkla sıfırı karıştırmayın."
    },
    "what": {
      "en": "ReadLine supplies text, even when the user typed digits. int.TryParse attempts to interpret that text as an integer. Its returned bool reports success. The out keyword marks a separate result location: out int number declares a local into which the method writes the parsed value. This is a method-call contract, not another input stream.\n\nOn failure TryParse writes the default int value zero, but zero may also be a valid parsed input. Check the Boolean independently. int.Parse instead returns the number or throws for invalid input, a policy taught with exceptions. Parsing text and casting between numeric types are different operations.",
      "tr": "Kullanıcı rakam yazsa bile ReadLine metin sağlar. int.TryParse metni tamsayı yorumlamayı dener. Dönen bool başarıyı bildirir. out anahtar sözcüğü ayrı sonuç konumunu belirtir: out int number metodun ayrıştırılmış değeri yazacağı yerel değişkeni bildirir. Bu başka girdi akışı değil metot çağrısı sözleşmesidir.\n\nBaşarısızlıkta TryParse varsayılan int sıfırını yazar; ama sıfır geçerli ayrıştırılmış girdi de olabilir. Boolean sonucunu ayrıca denetleyin. int.Parse sayı döndürür veya geçersiz girdide istisna atar; bu politika istisnalarla öğretilir. Metin ayrıştırmakla sayısal türler arasında cast farklı işlemlerdir."
    },
    "why": {
      "en": "Expected invalid input should have a deliberate response rather than an accidental exception or a misleading zero. Bounds and domain rules may still reject a successfully parsed integer.",
      "tr": "Beklenen geçersiz girdinin rastlantısal istisna veya yanıltıcı sıfır yerine bilinçli yanıtı olmalıdır. Sınırlar ve problem kuralları başarıyla ayrıştırılmış sayıyı yine reddedebilir."
    },
    "how": {
      "en": "The first sample reads supplied stdin and prints success and value. The second uses the conditional expression to select an error message; ordinary if branches follow in the next chapter.",
      "tr": "İlk örnek verilen stdin’i okuyup başarıyı ve değeri yazar. İkincisi hata iletisini koşullu ifadeyle seçer; sıradan if dalları sonraki bölümde gelir."
    },
    "syntax": "bool valid = int.TryParse(text, out int number);",
    "keywords": [
      "TryParse",
      "Parse",
      "out",
      "validation",
      "ayrıştırma",
      "doğrulama"
    ],
    "commonMistakes": [
      {
        "en": "Do not infer success from number != 0. A parsed zero is valid, while the output value is also zero on failure.",
        "tr": "Başarıyı number != 0 ile çıkarmayın. Ayrıştırılan sıfır geçerlidir; başarısızlıkta da sonuç değeri sıfırdır."
      }
    ],
    "examples": [
      {
        "id": "sample",
        "title": {
          "en": "Parse supplied digits",
          "tr": "Verilen rakamları ayrıştırın"
        },
        "explanation": {
          "en": "The success flag and result value answer different questions.",
          "tr": "Başarı bayrağıyla sonuç değeri farklı soruları yanıtlar."
        },
        "code": "bool valid = int.TryParse(Console.ReadLine(), out int number);\nConsole.WriteLine(valid);\nConsole.WriteLine(number);",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "expectedOutput": {
          "kind": "stdout",
          "value": "True\n42"
        },
        "stdin": "42"
      },
      {
        "id": "sample",
        "title": {
          "en": "Reject invalid text",
          "tr": "Geçersiz metni reddedin"
        },
        "explanation": {
          "en": "The message follows the Boolean result rather than a guessed numeric value.",
          "tr": "İleti tahmini sayıya değil boolean sonucuna göre seçilir."
        },
        "code": "bool valid = int.TryParse(Console.ReadLine(), out int number);\nConsole.WriteLine(valid ? $\"Value: {number}\" : \"Invalid integer\");",
        "runtime": "dotnet-roslyn",
        "executable": true,
        "executionScope": "browser",
        "expectedOutput": {
          "kind": "stdout",
          "value": "Invalid integer"
        },
        "stdin": "four"
      }
    ],
    "practice": {
      "prompt": {
        "en": "Read any supplied line. Print int.TryParse’s Boolean success flag and its output number on separate lines. Accept zero and signed integers; invalid, empty, overflowing or missing input must report False and 0. The sample input is 0.",
        "tr": "Verilen herhangi bir satırı okuyun. int.TryParse başarı bayrağını ve çıkış sayısını ayrı satırlarda yazdırın. Sıfır ve işaretli tamsayıları kabul edin; geçersiz, boş, taşan veya eksik girdide False ve 0 bildirin. Örnek girdi 0’dır."
      },
      "hint": {
        "en": "Print TryParse's returned bool, not a comparison of its out value.",
        "tr": "out değerinin karşılaştırmasını değil TryParse’ın dönen bool sonucunu yazdırın."
      },
      "code": "int.TryParse(Console.ReadLine(), out int number);\nConsole.WriteLine(number != 0);\nConsole.WriteLine(number);",
      "solution": "bool valid = int.TryParse(Console.ReadLine(), out int number);\nConsole.WriteLine(valid);\nConsole.WriteLine(number);",
      "expectedOutput": "True\n0",
      "stdin": "0"
    }
  },
];
