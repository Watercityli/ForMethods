import { bi, type Bilingual } from "@/lib/reference";
import type { CurriculumExample, CurriculumLesson } from "../../types";
export { bi };
export type CsharpLessonSpec = Omit<CurriculumLesson,"id"|"technology"|"order"|"type"|"prerequisites"|"related"> & { requires:string[]; links?:string[] };
/** Metadata helpers; educational prose and exercises are authored explicitly. */
export function sample(en:string,tr:string,explanation:Bilingual,code:string,output:string,stdin?:string):CurriculumExample {
  return { id:"sample", title:bi(en,tr), explanation, code, runtime:"dotnet-roslyn", executable:true, executionScope:"browser", expectedOutput:{kind:"stdout",value:output}, ...(stdin!==undefined?{stdin}:{}) };
}
export function practice(prompt:Bilingual,hint:Bilingual,code:string,solution:string,expectedOutput:string,stdin?:string):NonNullable<CurriculumLesson["practice"]> {
  return {prompt,hint,code,solution,expectedOutput,...(stdin!==undefined?{stdin}:{})};
}
const hosts = {
  sdk:bi("Read-only here: requires the shown files and a normal .NET 10 SDK project or terminal. This Playground compiles one source unit; it does not run SDK commands or restore packages.","Burada salt okunur: gösterilen dosyaları ve normal .NET 10 SDK projesi veya terminal gerektirir. Bu Kod Alanı tek kaynak birimi derler; SDK komutu çalıştırmaz ve paket geri yüklemez."),
  filesystem:bi("Read-only here: requires a permitted host filesystem. The browser Worker does not expose your device's disk; its disposable virtual files are a different capability.","Burada salt okunur: izinli ana bilgisayar dosya sistemi gerektirir. Tarayıcı Worker’ı cihazınızın diskini açmaz; tek kullanımlık sanal dosyaları farklı bir yetenektir."),
  json:bi("Read-only here: requires a normal .NET project referencing System.Text.Json. The current Playground's pinned compiler reference pack does not include that assembly.","Burada salt okunur: System.Text.Json referansı taşıyan normal .NET projesi gerektirir. Mevcut Kod Alanı’nın sabit derleyici referans paketi bu assembly’yi içermez."),
  threads:bi("Read-only here: requires a native multithreaded .NET host and its threading references. This single-thread browser host does not provide native Thread execution or parallel CPU workers.","Burada salt okunur: yerel çok thread’li .NET ortamı ve thread referanslarını gerektirir. Tek thread’li tarayıcı ortamı yerel Thread yürütmesi veya paralel CPU çalışanları sağlamaz."),
  framework:bi("Read-only here: requires the stated framework/package and host services. Package restore, HTTP servers and database connections are not provided by this Playground.","Burada salt okunur: belirtilen framework/paket ve ortam servislerini gerektirir. Bu Kod Alanı paket geri yükleme, HTTP sunucusu veya veritabanı bağlantısı sağlamaz."),
};
export function host(environment:keyof typeof hosts,en:string,tr:string,explanation:Bilingual,code:string):CurriculumExample {
  return {id:"sample",title:bi(en,tr),explanation,code,runtime:"dotnet-roslyn",executable:false,executionScope:"host-dependent",expectedBehavior:hosts[environment]};
}
