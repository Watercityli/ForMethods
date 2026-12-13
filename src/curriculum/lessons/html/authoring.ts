import { bi, type Bilingual } from "@/lib/reference";
import type { CurriculumExample, CurriculumLesson, CurriculumPreviewCheck } from "../../types";
export { bi };
export type HtmlLessonSpec=Omit<CurriculumLesson,"id"|"technology"|"order"|"type"|"prerequisites"|"related">&{requires:string[];links?:string[]};
/** Editorial shorthand only: every explanation, expectation and task is authored below. */
export function unit(input:Omit<HtmlLessonSpec,"difficulty"|"commonMistakes">&{difficulty?:HtmlLessonSpec["difficulty"];mistake:Bilingual}):HtmlLessonSpec {
 const {mistake,...content}=input;
 return {...content,difficulty:input.difficulty??"beginner",commonMistakes:[mistake]};
}
export function preview(en:string,tr:string,explanation:Bilingual,html:string,expectedBehavior:Bilingual,previewChecks:CurriculumPreviewCheck[]):CurriculumExample {
 return {id:"sample",title:bi(en,tr),explanation,code:html,html,css:"",runtime:"web-preview",executable:true,executionScope:"browser",expectedBehavior,previewChecks};
}
export function reading(en:string,tr:string,explanation:Bilingual,html:string,limitation:Bilingual,scope:"conceptual"|"host-dependent"|"runtime-unsupported"="host-dependent"):CurriculumExample {
 return {id:"sample",title:bi(en,tr),explanation,code:html,html,css:"",runtime:"web-preview",executable:false,executionScope:scope,expectedBehavior:limitation};
}
export function practice(prompt:Bilingual,hint:Bilingual,code:string,solution:string,expectedBehavior:Bilingual,previewChecks:CurriculumPreviewCheck[]):NonNullable<CurriculumLesson["practice"]> {
 return {prompt,hint,code,solution,expectedBehavior,previewChecks};
}
/** Complete source only where a lesson teaches document/head behavior. Early examples stay fragments. */
export function documentSource(body:string,title="Workshop",head="",lang="en"):string {
 return `<!doctype html>\n<html lang="${lang}">\n<head>\n  <meta charset="UTF-8">\n  <title>${title}</title>${head?"\n  "+head:""}\n</head>\n<body>\n${body}\n</body>\n</html>`;
}
export const limitations={
 resources:bi("Read-only here: external URLs and srcset are removed by the preview. Use real files on a permitted web host to observe resource selection or loading; no external request is demonstrated here.","Burada salt okunur: önizleme dış URL ve srcset niteliklerini kaldırır. Kaynak seçimi veya yüklemeyi gözlemek için izinli web ortamında gerçek dosyalar kullanın; burada dış istek gösterilmez."),
 server:bi("Read-only here: this contract requires a backend and a permitted submission destination. The preview blocks form submission; rendering controls does not process, store or protect their values.","Burada salt okunur: bu sözleşme backend ve izinli gönderim hedefi ister. Önizleme form gönderimini engeller; kontrolü göstermek değerini işlemez, saklamaz veya korumaz."),
 script:bi("Read-only here: the behavior requires JavaScript or the stated browser API. Scripts and event-handler attributes are blocked in this preview. Markup alone does not perform that operation.","Burada salt okunur: davranış JavaScript veya belirtilen tarayıcı API’sini ister. Önizlemede script ve olay işleyici nitelikleri engellenir. İşaretleme tek başına bu işlemi yapmaz."),
 embeds:bi("Read-only here: iframe, object and embed are removed, and nested browsing contexts are blocked. A normal host still needs an explicit embedding policy and permission from the source.","Burada salt okunur: iframe, object ve embed kaldırılır; iç içe gezinme bağlamları engellenir. Normal ortamda da açık gömme kuralı ve kaynağın izni gerekir."),
 metadata:bi("Read-only here: the preview removes base, link, scripts and http-equiv metadata. Inspect this contract in a standalone document or permitted host; it cannot change the ForMethods tab or override the preview policy.","Burada salt okunur: önizleme base, link, script ve http-equiv üst verisini kaldırır. Sözleşmeyi bağımsız belgede veya izinli ortamda inceleyin; ForMethods sekmesini değiştiremez, önizleme kuralını geçersiz kılamaz."),
};
