// Build tooling and selected server detail routes only; discovery uses projections.
import type {CurriculumLesson} from '../types';
import {foundations} from './css/foundations';
import {selectors} from './css/selectors';
import {cascade} from './css/cascade';
import {values} from './css/values';
import {typography} from './css/typography';
import {boxes} from './css/boxes';
import {positioning} from './css/positioning';
import {flex} from './css/flex';
import {grid} from './css/grid';
import {responsive} from './css/responsive';
import {visual} from './css/visual';
import {forms} from './css/forms';
import {motion} from './css/motion';
import {modern} from './css/modern';
import {architecture} from './css/architecture';
import {projectsFoundations} from './css/projects-foundations';
import {projectsLayout} from './css/projects-layout';
import {projectsFinish} from './css/projects-finish';
import {applyPractices} from '../practice/authoring';
import {cssPractices} from '../practice/css';
const authored=[...foundations,...selectors,...cascade,...values,...typography,...boxes,...positioning,...flex,...grid,...responsive,...visual,...forms,...motion,...modern,...architecture,...projectsFoundations,...projectsLayout,...projectsFinish];
const identities=new Map(authored.map(lesson=>[lesson.slug,`css:${lesson.category}:${lesson.slug}`]));
if(identities.size!==authored.length)throw Error('Duplicate CSS lesson slug');
export function cssLessonIdentity(value:string):string {
 if(value.startsWith('css:'))return value;
 const identity=identities.get(value);
 if(!identity)throw Error(`Unresolved CSS lesson relationship: ${value}`);
 return identity;
}
export const CSS_LESSONS:CurriculumLesson[]=applyPractices(authored.map(({requires,links,...lesson},index)=>({...lesson,
 id:cssLessonIdentity(lesson.slug),technology:'css',type:'concept',order:index+1,
 prerequisites:requires.map(cssLessonIdentity),related:[...new Set([...requires,...(links??[])].map(cssLessonIdentity))],
 examples:lesson.examples.map((example,i)=>({...example,id:`${lesson.slug}-${i+1}`})),
})),cssPractices);
