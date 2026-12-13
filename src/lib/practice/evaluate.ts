import { matchesCheck } from "./output";
import type { ExecutePractice, PracticeContract, PracticeResult, PracticeSubmission } from "./types";

const result = (status: PracticeResult["status"], en: string, tr: string): PracticeResult => ({ status, message: { en, tr } });
function insertCSharpTopLevel(code: string, snippet: string): string {
  // Top-level statements must precede type and namespace declarations (CS8803).
  const match = code.match(/^\s*(?:(?:\[[^\]]+\]\s*)*(?:public|private|internal|protected|static|sealed|abstract|partial|readonly|ref|file)\s+)*(?:class|record|struct|interface|enum|delegate|namespace)\b/m);
  if (!match || match.index === undefined) return `${code}\n${snippet}`;
  return `${code.slice(0, match.index)}\n${snippet}\n${code.slice(match.index)}`;
}
function harness(submission: PracticeSubmission, contract: PracticeContract, marker: string, acknowledgment: string): string {
  const { code, technology } = submission;
  if (contract.kind === "python-print-arguments") {
    // Observe actual print arguments, not a keyword in a string/comment or dead code.
    const key = "_fm_" + marker.replaceAll("-", "");
    return `import builtins as ${key}\n${key}_old = ${key}.print\n${key}_calls = []\ndef ${key}_print(*args, **kwargs):\n    if len(${key}_calls) < 2:\n        ${key}_calls.append(args)\n    return ${key}_old(*args, **kwargs)\n${key}.print = ${key}_print\ntry:\n    exec(compile(${JSON.stringify(code)}, '<practice>', 'exec'), globals())\nfinally:\n    ${key}.print = ${key}_old\nif not (len(${key}_calls) == 1 and len(${key}_calls[0]) == 2 and ${key}_calls[0][0] == 'Books:' and type(${key}_calls[0][1]) in (int, float) and ${key}_calls[0][1] == 4):\n    raise AssertionError('${marker}')\n${key}.print(${JSON.stringify(acknowledgment)}, end='')\n`;
  }
  if (contract.kind === "behavior") {
    // Expressions come from reviewed application contracts, never learner input.
    // Actual values/relationships are observed in the language's isolated runtime.
    const checks = contract.checks.map((check, index) => technology === "python"
      ? check.raises ? `try:\n    ${check.expression}\nexcept ${check.raises}:\n    pass\nelse:\n    raise AssertionError('${marker}:${index}')` : `if not (${check.expression}):\n    raise AssertionError('${marker}:${index}')`
      : technology === "javascript" ? `if (!(await (${check.expression}))) throw new Error(${JSON.stringify(marker + ":" + index)});`
      : `if (!(${check.expression})) throw new System.Exception("${marker}:${index}");`).join("\n");
    if (technology === "csharp") {
      return insertCSharpTopLevel(code, `${checks}\nSystem.Console.Write(${JSON.stringify(acknowledgment)});`);
    }
    return code + (technology === "python" ? "\n" : "\n;\n") + checks + (technology === "python"
      ? `\n__import__('builtins').print(${JSON.stringify(acknowledgment)}, end='')\n`
      : `\nconsole.log(${JSON.stringify(acknowledgment.slice(0, -1))});`);
  }
  if (contract.kind !== "function") return code;
  if (technology === "python") return code + "\n" + contract.cases.map(c => `if ${contract.name}(${c.args.join(",")}) != ${c.expected}:\n    raise AssertionError('${marker}')`).join("\n") + `\n__import__('builtins').print(${JSON.stringify(acknowledgment)}, end='')\n`;
  if (technology === "javascript") return code + "\n;\n" + contract.cases.map(c => `if ((await ${contract.name}(${c.args.join(",")})) !== ${c.expected}) throw new Error(${JSON.stringify(marker)});`).join("\n") + `\nconsole.log(${JSON.stringify(acknowledgment.slice(0, -1))});`;
  if (technology === "csharp") {
    const key = "fm" + marker.replaceAll("-", "");
    // All cases share one .NET execution. Reject the first write during test
    // calls without an unbounded StringWriter that bypasses output limits.
    const checks = contract.cases.map(c => `if (${contract.name}(${c.args.join(",")}) != ${c.expected}) throw new System.Exception("${marker}");`).join("\n");
    if (!contract.silentCalls) return insertCSharpTopLevel(code, `${checks}\nSystem.Console.Write(${JSON.stringify(acknowledgment)});`);
    const body = `#nullable enable\nvar ${key}Out = System.Console.Out;\nvar ${key}Error = System.Console.Error;\ntry {\nSystem.Console.SetOut(new ${key}Writer());\nSystem.Console.SetError(new ${key}Writer());\n${checks}\n} finally { System.Console.SetOut(${key}Out); System.Console.SetError(${key}Error); }\nSystem.Console.Write(${JSON.stringify(acknowledgment)});`;
    const writer = `\nclass ${key}Writer : System.IO.TextWriter {\npublic override System.Text.Encoding Encoding => System.Text.Encoding.UTF8;\npublic override void Write(char value) => throw new System.Exception("${marker}");\npublic override void Write(string? value) => throw new System.Exception("${marker}");\n}\n`;
    return insertCSharpTopLevel(code, body) + writer;
  }
  return code;
}

/** Runs only through the mounted technology's existing isolated runtime. No host eval. */
export async function evaluatePractice(submission: PracticeSubmission, contract: PracticeContract, execute: ExecutePractice | undefined, signal: AbortSignal): Promise<PracticeResult> {
  if (signal.aborted) return { status: "cancelled" };
  if (submission.code.length + submission.html.length + submission.css.length > 100000) return result("unsupported", "Source exceeds the validation size limit.", "Kod, doğrulama boyutu sınırını aşıyor.");
  if (submission.technology === "html" || submission.technology === "css") {
    if (contract.kind !== "manual" && (submission.technology === "html" ? !["html-label", "html-dom", "preview-checks"].includes(contract.kind) : !["css-heading-color", "css-declarations", "preview-checks"].includes(contract.kind))) return { status: "unsupported" };
    const { evaluateWebPractice } = await import("./web");
    if (signal.aborted) return { status: "cancelled" };
    return evaluateWebPractice(submission, contract);
  }
  if (!execute) return result("unsupported", "The runtime is not ready. Try again.", "Çalıştırma ortamı hazır değil. Yeniden deneyin.");
  if (!["output", "stdin", "function", "behavior", "python-print-arguments", "manual"].includes(contract.kind)) return { status: "unsupported" };
  if (contract.kind === "behavior" && (!["python", "javascript", "csharp"].includes(submission.technology) || !contract.checks.length || contract.checks.length > 20 || contract.checks.some(c => c.expression.length > 4000))) return { status: "unsupported" };
  if (contract.kind === "behavior" && contract.checks.some(c => c.raises && submission.technology !== "python")) return { status: "unsupported" };
  if (contract.kind === "function" && (!["python", "javascript", "csharp"].includes(submission.technology) || !contract.cases.length)) return { status: "unsupported" };
  if (contract.kind === "python-print-arguments" && submission.technology !== "python") return { status: "unsupported" };
  if (contract.kind === "stdin" && (!["python", "cpp", "csharp"].includes(submission.technology) || !contract.cases.length)) return { status: "unsupported" };
  const marker = crypto.randomUUID();
  const needsAcknowledgment = contract.kind === "function" || contract.kind === "behavior" || contract.kind === "python-print-arguments";
  const acknowledgment = `\nForMethods-check:${marker}\n`;
  const tests = contract.kind === "stdin" ? contract.cases : [{ input: submission.stdin, output: "output" in contract ? contract.output : undefined }];
  for (let testIndex = 0; testIndex < tests.length; testIndex++) {
    const test = tests[testIndex];
    if (testIndex > 0) {
      // Allow React state/effects to settle between sequential multi-case runs.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
    if (signal.aborted) return { status: "cancelled" };
    const outcome = await execute(harness(submission, contract, marker, acknowledgment), test.input, signal, needsAcknowledgment ? acknowledgment : undefined);
    if (signal.aborted || outcome.status === "cancelled") return { status: "cancelled" };
    if (outcome.status !== "success" || outcome.truncated) {
      if (outcome.error?.includes(marker)) {
        const check = contract.kind === "behavior" ? contract.checks.find((_, i) => outcome.error?.includes(`${marker}:${i}`)) : undefined;
        return result("failed", check ? `Check: ${check.label.en}` : "A required behavior or structure check failed. Test different inputs and follow the practice requirements.", check ? `Kontrol: ${check.label.tr}` : "Gerekli davranış veya yapı kontrolü başarısız. Farklı girdileri deneyin ve alıştırmanın koşullarını izleyin.");
      }
      return result("execution-error", "Execution did not finish successfully. Check the output and diagnostics, then retry.", "Çalıştırma başarıyla tamamlanmadı. Çıktıyı ve hata iletilerini inceleyip yeniden deneyin.");
    }
    if (needsAcknowledgment && !outcome.stdout.endsWith(acknowledgment)) return result("unsupported", "The required checks did not finish. An early return or changed output channel can prevent verification.", "Gerekli kontroller tamamlanmadı. Erken return veya değiştirilen çıktı kanalı doğrulamayı engelleyebilir.");
    const stdout = needsAcknowledgment ? outcome.stdout.slice(0, -acknowledgment.length) : outcome.stdout;
    if (test.output && !matchesCheck(stdout, test.output)) return { ...result("failed", `Standard output differs.${contract.kind === "stdin" ? ` Test input: ${JSON.stringify(test.input)}.` : ""} Spaces, case and line order matter.`, `Standart çıktı farklı.${contract.kind === "stdin" ? ` Test girdisi: ${JSON.stringify(test.input)}.` : ""} Boşluklar, büyük/küçük harf ve satır sırası önemlidir.`), expected: test.output.expected, actual: stdout };
  }
  if (contract.kind === "manual") return result("unsupported", contract.output ? "Output matched. The remaining exercise requirements need manual review; completion is not verified." : "This exercise needs manual review. Run and inspect your solution against the requirements.", contract.output ? "Çıktı eşleşti. Kalan alıştırma koşulları elle incelenmeli; tamamlanma doğrulanmadı." : "Bu alıştırma elle incelenmeli. Çözümünüzü çalıştırıp koşullarla karşılaştırın.");
  if (contract.kind === "stdin") return result("passed", `All stdin cases passed. Output shows the final test input: ${JSON.stringify(contract.cases.at(-1)!.input)}.`, `Tüm stdin testleri geçti. Çıktı son test girdisine ait: ${JSON.stringify(contract.cases.at(-1)!.input)}.`);
  return { status: "passed" };
}
