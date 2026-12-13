import {bi} from '@/lib/reference';
import type {CurriculumExample,CurriculumLesson} from '../../types';
export {bi};
export const s=(id:string,en:string,tr:string,explanation:ReturnType<typeof bi>,code:string,value:string):CurriculumExample=>({id,title:bi(en,tr),explanation,code,runtime:'pyodide',executable:true,executionScope:'browser',expectedOutput:{kind:'stdout',value}});
export const r=(id:string,en:string,tr:string,explanation:ReturnType<typeof bi>,code:string,expectedBehavior:ReturnType<typeof bi>):CurriculumExample=>({id,title:bi(en,tr),explanation,code,runtime:'pyodide',executable:false,executionScope:'host-dependent',expectedBehavior});
export const unit=(input:Omit<CurriculumLesson,'id'|'technology'|'type'|'related'>):CurriculumLesson=>({...input,id:`python:${input.category}:${input.slug}`,technology:'python',type:'concept',related:input.prerequisites});
