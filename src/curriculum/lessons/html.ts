// Full editorial bodies are loaded by build tooling and selected detail routes only.
import type {CurriculumLesson} from '../types';
import {foundations} from './html/foundations';
import {text} from './html/text';
import {structure} from './html/structure';
import {navigation} from './html/navigation';
import {imagesMetadata} from './html/images-metadata';
import {tables} from './html/tables';
import {formsControls} from './html/forms-controls';
import {formsFeedback} from './html/forms-feedback';
import {interactive} from './html/interactive';
import {media} from './html/media';
import {review} from './html/review';
import {projects} from './html/projects';
import {applyPractices} from '../practice/authoring';
import {htmlPractices} from '../practice/html';
const authored=[...foundations,...text,...structure,...navigation,...imagesMetadata,...tables,...formsControls,...formsFeedback,...interactive,...media,...review,...projects];
const identities=new Map(authored.map(lesson=>[lesson.slug,`html:${lesson.category}:${lesson.slug}`]));
if(identities.size!==authored.length)throw Error('Duplicate HTML lesson slug');
export function htmlLessonIdentity(value:string):string {
 if(value.startsWith('html:'))return value;
 const identity=identities.get(value);
 if(!identity)throw Error(`Unresolved HTML lesson relationship: ${value}`);
 return identity;
}
export const HTML_LESSONS:CurriculumLesson[]=applyPractices(authored.map(({requires,links,...lesson},index)=>({...lesson,
 id:htmlLessonIdentity(lesson.slug),technology:'html',type:'concept',order:index+1,
 prerequisites:requires.map(htmlLessonIdentity),related:[...new Set([...requires,...(links??[])].map(htmlLessonIdentity))],
 examples:lesson.examples.map((example,i)=>({...example,id:`${lesson.slug}-${i+1}`})),
})),htmlPractices);
