import { bi, type Bilingual } from "@/lib/reference";
import type { CurriculumLesson, CurriculumExample } from "../../types";
export { bi };
export type JavascriptLessonSpec = Omit<CurriculumLesson, "id" | "technology" | "order" | "type" | "prerequisites" | "related"> & { requires: string[]; links?: string[] };
/** Editorial helpers supply metadata, never generate educational prose. */
export function sample(en: string, tr: string, explanation: Bilingual, code: string, output: string): CurriculumExample {
  return { id:"sample", title:bi(en,tr), explanation, code, expectedOutput:{kind:"stdout",value:output}, runtime:"native-worker", executable:true, executionScope:"browser" };
}
export function practice(prompt: Bilingual, hint: Bilingual, code: string, solution: string, expectedOutput: string): NonNullable<CurriculumLesson["practice"]> {
  return { prompt,hint,code,solution,expectedOutput };
}
const environments = {
  dom: bi("Read-only here: requires a browser page with the described HTML. This isolated Worker has no document or window.", "Burada salt okunur: açıklanan HTML’yi içeren bir tarayıcı sayfası gerektirir. Bu yalıtılmış Worker document veya window sağlamaz."),
  network: bi("Read-only here: requires a permitted network-enabled browser host and a suitable server. Network access is disabled in this Playground.", "Burada salt okunur: ağa izin verilen tarayıcı ortamı ve uygun sunucu gerektirir. Bu Kod Alanı’nda ağ erişimi kapalıdır."),
  node: bi("Read-only here: requires a local Node.js/tooling environment. Server modules, npm commands and host files do not run in this Playground.", "Burada salt okunur: yerel Node.js/araç ortamı gerektirir. Sunucu modülleri, npm komutları ve ana bilgisayar dosyaları bu Kod Alanı’nda çalışmaz."),
  module: bi("Read-only here: requires the shown files in an ES module host. This Playground evaluates one isolated async function; imports and module loading are restricted.", "Burada salt okunur: gösterilen dosyaları içeren ES modülü ortamı gerektirir. Bu Kod Alanı tek yalıtılmış asenkron fonksiyon değerlendirir; import ve modül yükleme kısıtlıdır."),
};
export function host(environment: keyof typeof environments, en: string, tr: string, explanation: Bilingual, code: string): CurriculumExample {
  return { id:"sample", title:bi(en,tr), explanation, code, runtime:"native-worker", executable:false, executionScope:"host-dependent", expectedBehavior:environments[environment] };
}
