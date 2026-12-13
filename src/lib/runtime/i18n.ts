import type { Locale } from "@/lib/i18n";
import type { RuntimeLanguage, RuntimePhase, RuntimeStatus } from "./protocol";

export type SandboxCopy = {
  run: string;
  stop: string;
  reset: string;
  copy: string;
  copied: string;
  copyFailed: string;
  download: string;
  output: string;
  shortcut: string;
  awaiting: string;
  noOutput: string;
  outputMatches: string;
  outputDiffers: string;
  staleOutput: string;
  compileLabel: string;
  runLabel: string;
  exitCodeLabel: string;
  compilerDiagnostics: string;
  runtimeError: string;
  expectedExampleOutput: string;
  jumpToLine: (line: number) => string;
  lineLabel: (line: number) => string;
  toolbarLabel: string;
  sourceAriaLabel: (language: RuntimeLanguage) => string;
  statusText: (status: RuntimeStatus, waitExpired: boolean, compiled?: boolean, hasFailure?: boolean) => string;
  timeoutMessage: (phase: RuntimePhase | "waiting", waitExpired: boolean) => string;
  sourceLimitError: string;
  stdinLimitError: string;
  workerUnavailableError: (language: RuntimeLanguage) => string;
  protocolMismatchError: string;
  liveUnavailableError: string;
  outputTruncated: (limit: number) => string;
  oneTimeDownload: string;
  firstRunDownloadHint: (mb: number) => string;
  stdinSummary: string;
  stdinLive: string;
  stdinPredefined: string;
  stdinTogglePredefined: string;
  stdinLoadExample: string;
  stdinExampleLoaded: string;
  stdinExampleUnused: string;
  stdinModeLabel: string;
  stdinModePredefined: string;
  stdinModeInteractive: string;
  stdinHelperPredefined: string;
  stdinHelperInteractive: string;
  stdinHelperJsPredefined: string;
  stdinHelperJsInteractive: string;
  stdinNoJspi: string;
  stdinNoLive: string;
  stdinPlaceholder: string;
  stdinAriaLabel: (language: RuntimeLanguage) => string;
  terminalWaitingLabel: string;
  terminalPlaceholder: string;
  terminalSend: string;
  terminalEof: string;
  terminalHintSend: string;
  terminalHintNewline: string;
  terminalHintEof: string;
  terminalLimitError: string;
  runtimeNote: (language: RuntimeLanguage) => string;
  emptyFinishedHint: (language: RuntimeLanguage) => string;
  web: {
    livePlaygroundAria: (tech: string) => string;
    live: string;
    updating: string;
    limitReached: string;
    limitStatus: string;
    paneTabsLabel: string;
    preview: string;
    htmlPlaceholder: string;
    cssPlaceholder: string;
    sourceAria: (title: string) => string;
    iframeTitle: string;
    viewportLabel: string;
    viewportFull: string;
    viewportTablet: string;
    viewportMobile: string;
    policyNote: string;
    clipboardUnavailable: string;
    sanitizedNotice: (items: string[]) => string;
  };
};

const en: SandboxCopy = {
  run: "Run code",
  stop: "Stop",
  reset: "Reset",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  download: "Download",
  output: "Output",
  shortcut: "Ctrl+Enter to run",
  awaiting: "Run the code to see output.",
  noOutput: "Finished with no output.",
  outputMatches: "Output matches the expected result.",
  outputDiffers: "Output differs from the expected result.",
  staleOutput: "Output belongs to the last run. Run again to test your edits.",
  compileLabel: "Compile",
  runLabel: "Run",
  exitCodeLabel: "Exit code",
  compilerDiagnostics: "Compiler diagnostics",
  runtimeError: "Runtime error",
  expectedExampleOutput: "Expected output of the original example (not execution output)",
  jumpToLine: (line) => `Line ${line}`,
  lineLabel: (line) => `Go to line ${line}`,
  toolbarLabel: "Code editor actions",
  sourceAriaLabel: (lang) =>
    lang === "python"
      ? "Python source code"
      : lang === "javascript"
        ? "JavaScript code"
        : lang === "cpp"
          ? "C++ code"
          : "C# code",
  statusText: (status, waitExpired, compiled, hasFailure) => {
    if (waitExpired) return "Stopped: 5-minute total input waiting limit";
    switch (status) {
      case "idle": return "Ready";
      case "loading": return "Running…";
      case "compiling": return "Compiling…";
      case "running": return "Running…";
      case "waiting": return "Waiting for input";
      case "success": return "Completed";
      case "compile-error": return "Compilation failed";
      case "runtime-error": return hasFailure ? "Execution error" : compiled === false ? "Compilation failed" : "Runtime error";
      case "load-error": return "Runtime unavailable — retry Run";
      case "stopped": return "Stopped";
      case "timeout": return "Time limit exceeded";
      case "output-limit": return "Output limit reached";
    }
  },
  timeoutMessage: (phase, waitExpired) => {
    if (waitExpired || phase === "waiting") {
      return "The 5-minute total input waiting limit was reached; the program was stopped.";
    }
    if (phase === "loading") {
      return "The 90-second runtime preparation limit was reached; the Worker was terminated. Retry Run.";
    }
    if (phase === "compiling") {
      return "The 30-second compilation limit was reached; the Worker was terminated. Edit and run again.";
    }
    return "The 5-second limit was reached; the Worker was terminated. Edit and run again.";
  },
  sourceLimitError: "Source exceeds the 100,000-character limit.",
  stdinLimitError: "Standard input exceeds the 16,000-character limit.",
  workerUnavailableError: (lang) =>
    `The ${lang === "cpp" ? "C++" : lang === "csharp" ? "C#" : lang === "javascript" ? "JavaScript" : "Python"} runtime could not load or execution was interrupted. Try again.`,
  protocolMismatchError: "The runtime Worker does not match this application version. Reload the page and retry; no result was accepted.",
  liveUnavailableError: "Live input is unavailable in this browser’s Worker. No predefined input or EOF fallback was used.",
  outputTruncated: (limit) => `Output truncated at ${limit.toLocaleString("en-US")} characters.`,
  oneTimeDownload: "One-time download…",
  firstRunDownloadHint: (mb) =>
    `First run downloads about ${mb} MB of runtime assets. Files are cached for later runs; your code stays in this browser.`,
  stdinSummary: "Standard input (stdin)",
  stdinLive: "Live",
  stdinPredefined: "Predefined",
  stdinTogglePredefined: "Optional predefined input",
  stdinLoadExample: "Use sample input",
  stdinExampleLoaded: "Example input loaded",
  stdinExampleUnused: "Example input is not used",
  stdinModeLabel: "Input mode",
  stdinModePredefined: "Predefined stdin",
  stdinModeInteractive: "Interactive stdin",
  stdinHelperPredefined: "Prepare lines before running. The program reads this text, then EOF; it does not wait for live input. Add a newline for an empty line.",
  stdinHelperInteractive: "Type directly in the terminal below when your program asks for input. Use Enter to send, Shift+Enter for multiple lines, or EOF to finish.",
  stdinHelperJsPredefined: "Prepare lines before running. prompt(), readline(), and input() return the next line on each call, or null at EOF.",
  stdinHelperJsInteractive: "Type directly in the terminal below when your code calls prompt(), readline(), or input() (with or without await). Press Enter to send; EOF returns null.",
  stdinNoJspi: "This browser does not support JSPI; use predefined stdin.",
  stdinNoLive: "This runtime cannot pause and resume for live input.",
  stdinPlaceholder: "Enter line-by-line standard input (e.g. Ada)",
  stdinAriaLabel: (lang) =>
    lang === "python"
      ? "Program input"
      : lang === "javascript"
        ? "JavaScript standard input"
        : lang === "cpp"
          ? "C++ standard input"
          : "C# standard input",
  terminalWaitingLabel: "Program is waiting for input",
  terminalPlaceholder: "Type input · Enter send · Shift+Enter multi-line",
  terminalSend: "Send",
  terminalEof: "End input (EOF)",
  terminalHintSend: "send",
  terminalHintNewline: "new line",
  terminalHintEof: "EOF",
  terminalLimitError: "Total input is limited to 16,000 characters; shorten the line or send EOF.",
  runtimeNote: (lang) => {
    switch (lang) {
      case "python":
        return "Runs locally in Python 3.12 (Pyodide WebAssembly Worker). Run 5 s · live input wait 5 min · 50,000 output chars. No network or host files; code never leaves your browser.";
      case "javascript":
        return "Runs in your browser’s JavaScript engine in a separate Worker. prompt(), readline(), and input() work live in the terminal (with or without await); no DOM, network, storage, or Node.js. 5 s / 50,000 chars.";
      case "cpp":
        return "Clang 22.1.8 · C++20 · WASI Worker. Compile 30 s · run 5 s · 128 MiB memory · 50,000 output chars. Stays warm across runs and compile errors; code never leaves your browser.";
      case "csharp":
        return "C# 14 · .NET 10.0.12 · Roslyn in a local Worker (stays warm across runs). Compile 30 s · run 5 s · 16,000 input chars. No network, DOM, or host files; code stays on your device.";
    }
  },
  emptyFinishedHint: (lang) => {
    switch (lang) {
      case "javascript": return "Finished. Use console.log() to display a value.";
      case "csharp": return "Finished. Use Console.WriteLine() to display a value.";
      case "cpp": return "No output";
      case "python": return "Finished with no output.";
    }
  },
  web: {
    livePlaygroundAria: (tech) => `${tech} live playground`,
    live: "Live",
    updating: "Updating…",
    limitReached: "Limit reached",
    limitStatus: "100,000 character limit. Last preview retained.",
    paneTabsLabel: "Editor and preview panes",
    preview: "Preview",
    htmlPlaceholder: "Add HTML here to structure the preview.",
    cssPlaceholder: "Add CSS here to style the preview.",
    sourceAria: (title) => `${title} source`,
    iframeTitle: "HTML and CSS live preview",
    viewportLabel: "Preview viewport width",
    viewportFull: "Full",
    viewportTablet: "Tablet",
    viewportMobile: "Mobile",
    policyNote: "Your own document, with browser defaults. Scripts, external resources, nested frames and form submission are blocked. Inline styles and data images/media work; only fragment links navigate.",
    clipboardUnavailable: "Clipboard unavailable. Select and copy the source directly.",
    sanitizedNotice: (items) => `Blocked by preview sandbox: ${items.join(", ")}.`,
  },
};

const tr: SandboxCopy = {
  run: "Kodu çalıştır",
  stop: "Durdur",
  reset: "Sıfırla",
  copy: "Kopyala",
  copied: "Kopyalandı",
  copyFailed: "Kopyalanamadı",
  download: "İndir",
  output: "Çıktı",
  shortcut: "Çalıştırmak için Ctrl+Enter",
  awaiting: "Çıktıyı görmek için kodu çalıştırın.",
  noOutput: "Çıktı olmadan tamamlandı.",
  outputMatches: "Çıktı beklenen sonuçla eşleşiyor.",
  outputDiffers: "Çıktı beklenen sonuçtan farklı.",
  staleOutput: "Çıktı son çalıştırmaya aittir. Değişiklikleri denemek için yeniden çalıştırın.",
  compileLabel: "Derleme",
  runLabel: "Çalıştırma",
  exitCodeLabel: "Çıkış kodu",
  compilerDiagnostics: "Derleyici tanıları",
  runtimeError: "Çalıştırma hatası",
  expectedExampleOutput: "Orijinal örneğin beklenen çıktısı (çalıştırma sonucu değil)",
  jumpToLine: (line) => `Satır ${line}`,
  lineLabel: (line) => `${line}. satıra git`,
  toolbarLabel: "Kod editörü eylemleri",
  sourceAriaLabel: (lang) =>
    lang === "python"
      ? "Python kaynak kodu"
      : lang === "javascript"
        ? "JavaScript kodu"
        : lang === "cpp"
          ? "C++ kodu"
          : "C# kodu",
  statusText: (status, waitExpired, compiled, hasFailure) => {
    if (waitExpired) return "Durduruldu: 5 dakikalık toplam girdi bekleme sınırı";
    switch (status) {
      case "idle": return "Hazır";
      case "loading": return "Çalıştırılıyor…";
      case "compiling": return "Derleniyor…";
      case "running": return "Çalıştırılıyor…";
      case "waiting": return "Girdi bekleniyor";
      case "success": return "Tamamlandı";
      case "compile-error": return "Derleme başarısız";
      case "runtime-error": return hasFailure ? "Çalıştırma hatası" : compiled === false ? "Derleme başarısız" : "Çalıştırma hatası";
      case "load-error": return "Ortam yüklenemedi — tekrar çalıştırın";
      case "stopped": return "Durduruldu";
      case "timeout": return "Zaman sınırı aşıldı";
      case "output-limit": return "Çıktı sınırına ulaşıldı";
    }
  },
  timeoutMessage: (phase, waitExpired) => {
    if (waitExpired || phase === "waiting") {
      return "5 dakikalık toplam girdi bekleme sınırı aşıldı; program durduruldu.";
    }
    if (phase === "loading") {
      return "90 saniyelik hazırlık süresi aşıldı; Worker sonlandırıldı. Tekrar çalıştırın.";
    }
    if (phase === "compiling") {
      return "30 saniyelik derleme süresi aşıldı; Worker sonlandırıldı. Kodu düzenleyip tekrar çalıştırabilirsiniz.";
    }
    return "5 saniyelik çalıştırma sınırı aşıldı; Worker sonlandırıldı. Kodu düzenleyip tekrar çalıştırabilirsiniz.";
  },
  sourceLimitError: "Kod 100.000 karakter sınırını aşıyor.",
  stdinLimitError: "Standart girdi 16.000 karakter sınırını aşıyor.",
  workerUnavailableError: (lang) =>
    `${lang === "cpp" ? "C++" : lang === "csharp" ? "C#" : lang === "javascript" ? "JavaScript" : "Python"} çalışma ortamı yüklenemedi veya kesildi. Yeniden deneyin.`,
  protocolMismatchError: "Çalıştırma Worker’ı bu uygulama sürümüyle eşleşmiyor. Sayfayı yenileyip tekrar deneyin; sonuç kabul edilmedi.",
  liveUnavailableError: "Bu tarayıcının Worker ortamında canlı giriş desteklenmiyor. Hazır girdi veya EOF yedeği kullanılmadı.",
  outputTruncated: (limit) => `Çıktı ${limit.toLocaleString("tr-TR")} karakterde kesildi.`,
  oneTimeDownload: "Tek seferlik indiriliyor…",
  firstRunDownloadHint: (mb) =>
    `İlk çalıştırmada yaklaşık ${mb} MB ortam dosyası indirilir. Dosyalar sonraki çalıştırmalar için önbelleğe alınır; kodunuz bu tarayıcıda kalır.`,
  stdinSummary: "Standart girdi (stdin)",
  stdinLive: "Canlı",
  stdinPredefined: "Önceden hazırlanmış",
  stdinTogglePredefined: "İsteğe bağlı hazır girdi",
  stdinLoadExample: "Örnek girdiyi kullan",
  stdinExampleLoaded: "Örnek girdisi yüklendi",
  stdinExampleUnused: "Örnek girdisi kullanılmaz",
  stdinModeLabel: "Girdi modu",
  stdinModePredefined: "Önceden hazırlanmış stdin",
  stdinModeInteractive: "Etkileşimli stdin",
  stdinHelperPredefined: "Çalıştırmadan önce satırları hazırlayın. Program bu metni okur, sonra EOF gelir; canlı giriş beklemez. Boş satır için Enter ekleyin.",
  stdinHelperInteractive: "Program girdi istediğinde doğrudan aşağıdaki terminale yazın. Göndermek için Enter, çoklu satır için Shift+Enter, bitirmek için EOF kullanın.",
  stdinHelperJsPredefined: "Çalıştırmadan önce satırları hazırlayın. prompt(), readline() ve input() her çağrıda sıradaki satırı, girdi bitince null döndürür.",
  stdinHelperJsInteractive: "Kodunuz prompt(), readline() veya input() çağırdığında (await ile veya doğrudan) aşağıdaki terminale yazıp Enter’a basın. EOF null döndürür.",
  stdinNoJspi: "Bu tarayıcı JSPI desteklemiyor; önceden hazırlanmış stdin kullanın.",
  stdinNoLive: "Bu çalışma ortamı canlı girdi için duraklatılıp sürdürülemez.",
  stdinPlaceholder: "Satır satır standart girdi yazın (ör. Ada)",
  stdinAriaLabel: (lang) =>
    lang === "python"
      ? "Program girdisi"
      : lang === "javascript"
        ? "JavaScript standart girdi"
        : lang === "cpp"
          ? "C++ standart girdi"
          : "C# standart girdi",
  terminalWaitingLabel: "Program girdi bekliyor",
  terminalPlaceholder: "Girdi yazın · Enter gönder · Shift+Enter çoklu satır",
  terminalSend: "Gönder",
  terminalEof: "Girdiyi bitir (EOF)",
  terminalHintSend: "gönder",
  terminalHintNewline: "yeni satır",
  terminalHintEof: "EOF",
  terminalLimitError: "Toplam girdi sınırı 16.000 karakterdir; satırı kısaltın veya EOF gönderin.",
  runtimeNote: (lang) => {
    switch (lang) {
      case "python":
        return "Python 3.12 (Pyodide WebAssembly Worker) yerel olarak çalışır. Çalıştırma 5 sn · canlı girdi 5 dk · 50.000 çıktı karakteri. Ağ veya cihaz dosyası erişimi yoktur.";
      case "javascript":
        return "Tarayıcınızın JavaScript motorunda ayrı Worker içinde çalışır. prompt(), readline() ve input() terminalde canlı çalışır (await ile veya doğrudan). 5 sn / 50.000 karakter.";
      case "cpp":
        return "Clang 22.1.8 · C++20 · WASI Worker. Derleme 30 sn · çalıştırma 5 sn · 128 MiB bellek · 50.000 çıktı karakteri. Hatalı derlemelerde ortam sıcak kalır; kod cihazınızdan ayrılmaz.";
      case "csharp":
        return "C# 14 · .NET 10.0.12 · Roslyn yerel Worker içinde sıcak tutulur. Derleme 30 sn · çalıştırma 5 sn · 16.000 girdi karakteri. Ağ, DOM veya cihaz dosyası yoktur.";
    }
  },
  emptyFinishedHint: (lang) => {
    switch (lang) {
      case "javascript": return "Tamamlandı. Değer göstermek için console.log() kullanın.";
      case "csharp": return "Tamamlandı. Değer göstermek için Console.WriteLine() kullanın.";
      case "cpp": return "Çıktı yok";
      case "python": return "Çıktı olmadan tamamlandı.";
    }
  },
  web: {
    livePlaygroundAria: (tech) => `${tech} canlı kod alanı`,
    live: "Canlı",
    updating: "Güncelleniyor…",
    limitReached: "Sınıra ulaşıldı",
    limitStatus: "100.000 karakter sınırı. Son önizleme korundu.",
    paneTabsLabel: "Düzenleyici ve önizleme bölümleri",
    preview: "Önizleme",
    htmlPlaceholder: "Önizlemenin yapısı için buraya HTML ekleyin.",
    cssPlaceholder: "Önizlemeyi biçimlendirmek için buraya CSS ekleyin.",
    sourceAria: (title) => `${title} kaynağı`,
    iframeTitle: "HTML ve CSS canlı önizleme",
    viewportLabel: "Önizleme genişliği",
    viewportFull: "Tam",
    viewportTablet: "Tablet",
    viewportMobile: "Mobil",
    policyNote: "Tarayıcı varsayılanlarıyla kendi belgeniz. Scriptler, dış kaynaklar, iç içe frame’ler ve form gönderimi engellenir. Satır içi stiller ve data görselleri/medya çalışır; yalnızca bölüm bağlantıları gezinir.",
    clipboardUnavailable: "Pano kullanılamıyor. Kaynağı seçip doğrudan kopyalayın.",
    sanitizedNotice: (items) => `Önizleme koruması engelledi: ${items.join(", ")}.`,
  },
};

const de: SandboxCopy = {
  ...en,
  run: "Ausführen",
  stop: "Stopp",
  reset: "Zurücksetzen",
  copy: "Kopieren",
  copied: "Kopiert",
  copyFailed: "Kopieren fehlgeschlagen",
  download: "Herunterladen",
  output: "Ausgabe",
  shortcut: "Strg+Enter zum Ausführen",
  awaiting: "Führe den Code aus, um die Ausgabe zu sehen.",
  noOutput: "Ohne Ausgabe abgeschlossen.",
  outputMatches: "Die Ausgabe stimmt mit dem erwarteten Ergebnis überein.",
  outputDiffers: "Die Ausgabe weicht vom erwarteten Ergebnis ab.",
  staleOutput: "Die Ausgabe gehört zum letzten Lauf. Führe den Code erneut aus.",
  compileLabel: "Kompilieren",
  runLabel: "Laufzeit",
  exitCodeLabel: "Exit-Code",
  compilerDiagnostics: "Compiler-Meldungen",
  runtimeError: "Laufzeitfehler",
  expectedExampleOutput: "Erwartete Ausgabe des Originalbeispiels (keine Ausführungsausgabe)",
  jumpToLine: (line) => `Zeile ${line}`,
  lineLabel: (line) => `Zu Zeile ${line} springen`,
  sourceAriaLabel: (lang) =>
    lang === "python"
      ? "Python-Quellcode"
      : lang === "javascript"
        ? "JavaScript-Code"
        : lang === "cpp"
          ? "C++-Code"
          : "C#-Code",
  statusText: (status, waitExpired, compiled, hasFailure) => {
    if (waitExpired) return "Gestoppt: 5-Minuten-Limit für Eingabe";
    switch (status) {
      case "idle": return "Bereit";
      case "loading": return "Wird ausgeführt…";
      case "compiling": return "Wird kompiliert…";
      case "running": return "Wird ausgeführt…";
      case "waiting": return "Wartet auf Eingabe";
      case "success": return "Abgeschlossen";
      case "compile-error": return "Kompilierung fehlgeschlagen";
      case "runtime-error": return hasFailure ? "Ausführungsfehler" : compiled === false ? "Kompilierung fehlgeschlagen" : "Laufzeitfehler";
      case "load-error": return "Laufzeit nicht verfügbar — erneut ausführen";
      case "stopped": return "Gestoppt";
      case "timeout": return "Zeitlimit überschritten";
      case "output-limit": return "Ausgabelimit erreicht";
    }
  },
  oneTimeDownload: "Laufzeit wird vorbereitet…",
  toolbarLabel: "Code-Editor-Aktionen",
  stdinSummary: "Standardeingabe (stdin)",
  stdinLive: "Live",
  stdinPredefined: "Vordefiniert",
  stdinTogglePredefined: "Optionale vordefinierte Eingabe",
  stdinLoadExample: "Beispieleingabe laden",
  stdinExampleLoaded: "Beispieleingabe geladen",
  stdinExampleUnused: "Beispieleingabe wird nicht verwendet",
  stdinModeLabel: "Eingabemodus",
  stdinModePredefined: "Vordefinierte stdin",
  stdinModeInteractive: "Interaktive stdin",
  stdinHelperPredefined: "Bereite Zeilen vor dem Start vor. Das Programm liest diesen Text, dann EOF.",
  stdinHelperInteractive: "Tippe direkt im Terminal unten, wenn dein Programm eine Eingabe erwartet. Enter sendet, Shift+Enter fügt Zeilen hinzu.",
  stdinPlaceholder: "Zeilenweise Standardeingabe (z. B. Ada)",
  stdinAriaLabel: (lang) =>
    lang === "python"
      ? "Programmeingabe"
      : lang === "javascript"
        ? "JavaScript-Standardeingabe"
        : lang === "cpp"
          ? "C++-Standardeingabe"
          : "C#-Standardeingabe",
  terminalWaitingLabel: "Programm wartet auf Eingabe",
  terminalPlaceholder: "Eingabe · Enter senden · Shift+Enter mehrzeilig",
  terminalSend: "Senden",
  terminalEof: "Eingabe beenden (EOF)",
  terminalHintSend: "senden",
  terminalHintNewline: "neue Zeile",
  terminalHintEof: "EOF",
  runtimeNote: (lang) => {
    switch (lang) {
      case "python":
        return "Läuft lokal in Python 3.12 (Pyodide WebAssembly Worker). Laufzeit 5 s · Live-Eingabe 5 Min. · 50.000 Ausgabezeichen. Dein Code verlässt deinen Browser nicht.";
      case "javascript":
        return "Läuft in der JavaScript-Engine deines Browsers in einem separaten Worker. prompt(), readline() und input() funktionieren live im Terminal. 5 s / 50.000 Zeichen.";
      case "cpp":
        return "Clang 22.1.8 · C++20 · WASI-Worker. Kompilieren 30 s · Laufzeit 5 s · 128 MiB Speicher · 50.000 Ausgabezeichen. Bleibt zwischen Läufen warm; Code bleibt im Browser.";
      case "csharp":
        return "C# 14 · .NET 10.0.12 · Roslyn in einem lokalen Worker (bleibt warm). Kompilieren 30 s · Laufzeit 5 s · 16.000 Eingabezeichen. Code bleibt auf deinem Gerät.";
    }
  },
  emptyFinishedHint: (lang) => {
    switch (lang) {
      case "javascript": return "Abgeschlossen. Verwende console.log(), um einen Wert anzuzeigen.";
      case "csharp": return "Abgeschlossen. Verwende Console.WriteLine(), um einen Wert anzuzeigen.";
      case "cpp": return "Keine Ausgabe";
      case "python": return "Ohne Ausgabe abgeschlossen.";
    }
  },
  web: {
    ...en.web,
    livePlaygroundAria: (tech) => `${tech}-Live-Code-Labor`,
    live: "Live",
    updating: "Wird aktualisiert…",
    limitReached: "Limit erreicht",
    limitStatus: "Limit von 100.000 Zeichen. Letzte Vorschau bleibt erhalten.",
    paneTabsLabel: "Editor- und Vorschaubereiche",
    preview: "Vorschau",
    htmlPlaceholder: "Füge hier HTML für die Struktur der Vorschau ein.",
    cssPlaceholder: "Füge hier CSS für das Styling der Vorschau ein.",
    sourceAria: (title) => `${title}-Quellcode`,
    iframeTitle: "HTML- und CSS-Live-Vorschau",
    viewportLabel: "Vorschaubreite",
    viewportFull: "Voll",
    viewportTablet: "Tablet",
    viewportMobile: "Mobil",
  },
};

const fr: SandboxCopy = {
  ...en,
  run: "Exécuter",
  stop: "Arrêter",
  reset: "Réinitialiser",
  copy: "Copier",
  copied: "Copié",
  copyFailed: "Échec de la copie",
  download: "Télécharger",
  output: "Sortie",
  shortcut: "Ctrl+Entrée pour exécuter",
  awaiting: "Exécutez le code pour voir la sortie.",
  noOutput: "Terminé sans sortie.",
  outputMatches: "La sortie correspond au résultat attendu.",
  outputDiffers: "La sortie diffère du résultat attendu.",
  staleOutput: "La sortie correspond à la dernière exécution. Relancez pour tester vos modifications.",
  compileLabel: "Compilation",
  runLabel: "Exécution",
  exitCodeLabel: "Code de sortie",
  compilerDiagnostics: "Diagnostics du compilateur",
  runtimeError: "Erreur d’exécution",
  expectedExampleOutput: "Sortie attendue de l’exemple d’origine (pas la sortie d’exécution)",
  jumpToLine: (line) => `Ligne ${line}`,
  lineLabel: (line) => `Aller à la ligne ${line}`,
  sourceAriaLabel: (lang) =>
    lang === "python"
      ? "Code source Python"
      : lang === "javascript"
        ? "Code JavaScript"
        : lang === "cpp"
          ? "Code C++"
          : "Code C#",
  statusText: (status, waitExpired, compiled, hasFailure) => {
    if (waitExpired) return "Arrêté : limite d’attente de 5 minutes";
    switch (status) {
      case "idle": return "Prêt";
      case "loading": return "Exécution…";
      case "compiling": return "Compilation…";
      case "running": return "Exécution…";
      case "waiting": return "En attente d’entrée";
      case "success": return "Terminé";
      case "compile-error": return "Échec de compilation";
      case "runtime-error": return hasFailure ? "Erreur d’exécution" : compiled === false ? "Échec de compilation" : "Erreur d’exécution";
      case "load-error": return "Environnement indisponible — réessayez";
      case "stopped": return "Arrêté";
      case "timeout": return "Délai dépassé";
      case "output-limit": return "Limite de sortie atteinte";
    }
  },
  oneTimeDownload: "Préparation de l’environnement…",
  toolbarLabel: "Actions de l’éditeur de code",
  stdinSummary: "Entrée standard (stdin)",
  stdinLive: "Direct",
  stdinPredefined: "Prédéfinie",
  stdinTogglePredefined: "Entrée prédéfinie facultative",
  stdinLoadExample: "Charger l’exemple",
  stdinExampleLoaded: "Exemple d’entrée chargé",
  stdinExampleUnused: "L’exemple d’entrée n’est pas utilisé",
  stdinModeLabel: "Mode d’entrée",
  stdinModePredefined: "stdin prédéfinie",
  stdinModeInteractive: "stdin interactive",
  stdinHelperPredefined: "Préparez les lignes avant l’exécution. Le programme lit ce texte puis reçoit EOF.",
  stdinHelperInteractive: "Saisissez directement dans le terminal ci-dessous lorsque le programme demande une entrée. Entrée pour envoyer, Maj+Entrée pour plusieurs lignes.",
  stdinPlaceholder: "Saisissez l’entrée ligne par ligne (ex. Ada)",
  stdinAriaLabel: (lang) =>
    lang === "python"
      ? "Entrée du programme"
      : lang === "javascript"
        ? "Entrée standard JavaScript"
        : lang === "cpp"
          ? "Entrée standard C++"
          : "Entrée standard C#",
  terminalWaitingLabel: "Le programme attend une entrée",
  terminalPlaceholder: "Saisir · Entrée envoyer · Maj+Entrée multi-ligne",
  terminalSend: "Envoyer",
  terminalEof: "Fin d’entrée (EOF)",
  terminalHintSend: "envoyer",
  terminalHintNewline: "nouvelle ligne",
  terminalHintEof: "EOF",
  runtimeNote: (lang) => {
    switch (lang) {
      case "python":
        return "S’exécute localement dans Python 3.12 (Pyodide WebAssembly Worker). Exécution 5 s · entrée en direct 5 min · 50 000 caractères. Votre code reste dans le navigateur.";
      case "javascript":
        return "S’exécute dans le moteur JavaScript du navigateur via un Worker isolé. prompt(), readline() et input() fonctionnent en direct dans le terminal. 5 s / 50 000 caractères.";
      case "cpp":
        return "Clang 22.1.8 · C++20 · Worker WASI. Compilation 30 s · exécution 5 s · 128 Mio · 50 000 caractères. Reste prêt entre les exécutions ; votre code reste sur votre appareil.";
      case "csharp":
        return "C# 14 · .NET 10.0.12 · Roslyn dans un Worker local (reste prêt entre les exécutions). Compilation 30 s · exécution 5 s · 16 000 caractères d’entrée.";
    }
  },
  emptyFinishedHint: (lang) => {
    switch (lang) {
      case "javascript": return "Terminé. Utilisez console.log() pour afficher une valeur.";
      case "csharp": return "Terminé. Utilisez Console.WriteLine() pour afficher une valeur.";
      case "cpp": return "Aucune sortie";
      case "python": return "Terminé sans sortie.";
    }
  },
  web: {
    ...en.web,
    livePlaygroundAria: (tech) => `Atelier ${tech} en direct`,
    live: "Direct",
    updating: "Mise à jour…",
    limitReached: "Limite atteinte",
    limitStatus: "Limite de 100 000 caractères. Dernier aperçu conservé.",
    paneTabsLabel: "Panneaux éditeur et aperçu",
    preview: "Aperçu",
    htmlPlaceholder: "Ajoutez du HTML ici pour structurer l’aperçu.",
    cssPlaceholder: "Ajoutez du CSS ici pour styliser l’aperçu.",
    sourceAria: (title) => `Source ${title}`,
    iframeTitle: "Aperçu HTML et CSS en direct",
    viewportLabel: "Largeur de l’aperçu",
    viewportFull: "Plein",
    viewportTablet: "Tablette",
    viewportMobile: "Mobile",
  },
};

const es: SandboxCopy = {
  ...en,
  run: "Ejecutar",
  stop: "Detener",
  reset: "Restablecer",
  copy: "Copiar",
  copied: "Copiado",
  copyFailed: "Error al copiar",
  download: "Descargar",
  output: "Salida",
  shortcut: "Ctrl+Enter para ejecutar",
  awaiting: "Ejecuta el código para ver la salida.",
  noOutput: "Finalizado sin salida.",
  outputMatches: "La salida coincide con el resultado esperado.",
  outputDiffers: "La salida difiere del resultado esperado.",
  staleOutput: "La salida pertenece a la última ejecución. Vuelve a ejecutar para probar tus cambios.",
  compileLabel: "Compilación",
  runLabel: "Ejecución",
  exitCodeLabel: "Código de salida",
  compilerDiagnostics: "Diagnósticos del compilador",
  runtimeError: "Error de ejecución",
  expectedExampleOutput: "Salida esperada del ejemplo original (no es la salida de ejecución)",
  jumpToLine: (line) => `Línea ${line}`,
  lineLabel: (line) => `Ir a la línea ${line}`,
  sourceAriaLabel: (lang) =>
    lang === "python"
      ? "Código fuente de Python"
      : lang === "javascript"
        ? "Código JavaScript"
        : lang === "cpp"
          ? "Código C++"
          : "Código C#",
  statusText: (status, waitExpired, compiled, hasFailure) => {
    if (waitExpired) return "Detenido: límite de 5 minutos esperando entrada";
    switch (status) {
      case "idle": return "Listo";
      case "loading": return "Ejecutando…";
      case "compiling": return "Compilando…";
      case "running": return "Ejecutando…";
      case "waiting": return "Esperando entrada";
      case "success": return "Completado";
      case "compile-error": return "Error de compilación";
      case "runtime-error": return hasFailure ? "Error de ejecución" : compiled === false ? "Error de compilación" : "Error de ejecución";
      case "load-error": return "Entorno no disponible — reintenta";
      case "stopped": return "Detenido";
      case "timeout": return "Tiempo límite excedido";
      case "output-limit": return "Límite de salida alcanzado";
    }
  },
  oneTimeDownload: "Preparando entorno…",
  toolbarLabel: "Acciones del editor de código",
  stdinSummary: "Entrada estándar (stdin)",
  stdinLive: "En vivo",
  stdinPredefined: "Predefinida",
  stdinTogglePredefined: "Entrada predefinida opcional",
  stdinLoadExample: "Usar entrada de ejemplo",
  stdinExampleLoaded: "Entrada de ejemplo cargada",
  stdinExampleUnused: "No se usa la entrada de ejemplo",
  stdinModeLabel: "Modo de entrada",
  stdinModePredefined: "stdin predefinida",
  stdinModeInteractive: "stdin interactiva",
  stdinHelperPredefined: "Prepara las líneas antes de ejecutar. El programa lee este texto y luego recibe EOF.",
  stdinHelperInteractive: "Escribe directamente en la terminal de abajo cuando tu programa pida entrada. Enter envía; Shift+Enter añade líneas.",
  stdinPlaceholder: "Escribe entrada línea por línea (ej. Ada)",
  stdinAriaLabel: (lang) =>
    lang === "python"
      ? "Entrada del programa"
      : lang === "javascript"
        ? "Entrada estándar de JavaScript"
        : lang === "cpp"
          ? "Entrada estándar de C++"
          : "Entrada estándar de C#",
  terminalWaitingLabel: "El programa espera entrada",
  terminalPlaceholder: "Escribe · Enter enviar · Shift+Enter multilínea",
  terminalSend: "Enviar",
  terminalEof: "Fin de entrada (EOF)",
  terminalHintSend: "enviar",
  terminalHintNewline: "nueva línea",
  terminalHintEof: "EOF",
  runtimeNote: (lang) => {
    switch (lang) {
      case "python":
        return "Se ejecuta localmente en Python 3.12 (Pyodide WebAssembly Worker). Ejecución 5 s · entrada en vivo 5 min · 50 000 caracteres. Tu código no sale del navegador.";
      case "javascript":
        return "Se ejecuta en el motor JavaScript de tu navegador en un Worker aislado. prompt(), readline() e input() funcionan en vivo en la terminal. 5 s / 50 000 caracteres.";
      case "cpp":
        return "Clang 22.1.8 · C++20 · Worker WASI. Compilación 30 s · ejecución 5 s · 128 MiB · 50 000 caracteres. Permanece activo entre ejecuciones; tu código queda en tu dispositivo.";
      case "csharp":
        return "C# 14 · .NET 10.0.12 · Roslyn en un Worker local (permanece activo entre ejecuciones). Compilación 30 s · ejecución 5 s · 16 000 caracteres de entrada.";
    }
  },
  emptyFinishedHint: (lang) => {
    switch (lang) {
      case "javascript": return "Finalizado. Usa console.log() para mostrar un valor.";
      case "csharp": return "Finalizado. Usa Console.WriteLine() para mostrar un valor.";
      case "cpp": return "Sin salida";
      case "python": return "Finalizado sin salida.";
    }
  },
  web: {
    ...en.web,
    livePlaygroundAria: (tech) => `Laboratorio ${tech} en vivo`,
    live: "En vivo",
    updating: "Actualizando…",
    limitReached: "Límite alcanzado",
    limitStatus: "Límite de 100 000 caracteres. Se conserva la última vista previa.",
    paneTabsLabel: "Paneles de editor y vista previa",
    preview: "Vista previa",
    htmlPlaceholder: "Añade HTML aquí para estructurar la vista previa.",
    cssPlaceholder: "Añade CSS aquí para dar estilo a la vista previa.",
    sourceAria: (title) => `Código ${title}`,
    iframeTitle: "Vista previa en vivo de HTML y CSS",
    viewportLabel: "Ancho de vista previa",
    viewportFull: "Completo",
    viewportTablet: "Tableta",
    viewportMobile: "Móvil",
  },
};

const copies: Record<Locale, SandboxCopy> = { en, tr, de, fr, es };

export function getSandboxCopy(locale: Locale): SandboxCopy {
  return copies[locale] ?? en;
}
