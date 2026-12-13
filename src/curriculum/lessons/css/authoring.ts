import {bi,type Bilingual} from '@/lib/reference';
import {presentWebExample} from '@/lib/web-source-presentation';
import type {CurriculumExample,CurriculumLesson,CurriculumPreviewCheck} from '../../types';
export {bi};
export type CssLessonSpec=Omit<CurriculumLesson,'id'|'technology'|'order'|'type'|'prerequisites'|'related'>&{requires:string[];links?:string[]};
export function unit(input:Omit<CssLessonSpec,'difficulty'|'commonMistakes'>&{difficulty?:CssLessonSpec['difficulty'];mistake:Bilingual}):CssLessonSpec{const{mistake,...content}=input;return{...content,difficulty:input.difficulty??'beginner',commonMistakes:[mistake]};}
export function s(en:string,tr:string,explanation:Bilingual,html:string,css:string,expectedBehavior:Bilingual,previewChecks:CurriculumPreviewCheck[]):CurriculumExample{
 const source=presentWebExample({html,css});return{id:'sample',title:bi(en,tr),explanation,...source,code:source.css,runtime:'web-preview',executable:true,executionScope:'browser',expectedBehavior,previewChecks};
}
export function r(en:string,tr:string,explanation:Bilingual,html:string,css:string,expectedBehavior:Bilingual,executionScope:'conceptual'|'host-dependent'|'runtime-unsupported'='host-dependent'):CurriculumExample{
 const source=presentWebExample({html,css});return{id:'sample',title:bi(en,tr),explanation,...source,code:source.css||source.html,runtime:'web-preview',executable:false,executionScope,expectedBehavior};
}
export function p(prompt:Bilingual,hint:Bilingual,html:string,css:string,solution:string,expectedBehavior:Bilingual,previewChecks:CurriculumPreviewCheck[]):NonNullable<CurriculumLesson['practice']>{
 return{prompt,hint,html:presentWebExample({html,css:''}).html,code:presentWebExample({html,css}).css,solution:presentWebExample({html,css:solution}).css,expectedBehavior,previewChecks};
}
export const items='<div class="demo"><div class="item">One</div><div class="item">Two</div><div class="item">Three</div></div>';
export const note='<p class="demo">A small idea needs room to breathe.</p>';
export const box='<div class="demo">A readable box</div>';
export const controls='<label for="name">Name</label><input id="name" name="name" type="text"><button type="button">Preview only</button>';
export const external=bi('Read-only here: external stylesheets, imports, fonts and network resources are blocked by the existing preview policy. A permitted host must supply and validate these resources; no successful load is claimed.','Burada salt okunur: dış stil dosyası, import, yazı tipi ve ağ kaynağı mevcut önizleme kuralıyla engellenir. İzinli ortam kaynağı sağlamalı ve doğrulamalıdır; başarılı yükleme iddia edilmez.');
