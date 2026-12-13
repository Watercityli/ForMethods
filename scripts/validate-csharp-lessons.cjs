/* eslint-disable @typescript-eslint/no-require-imports -- Focused editorial and compatibility gate. */
require("./curriculum-loader.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),{performance}=require("node:perf_hooks");
const {CSHARP_LESSONS:lessons}=require("../src/curriculum/lessons/csharp.ts");
const {CS_ENTRIES}=require("../src/data/csharp/catalog.ts");
const {generateCurriculum}=require("../src/curriculum/generate.ts");
const {getTopicDetail}=require("../src/curriculum/detail-loaders.ts");
const {assertCurriculum,validateCurriculum}=require("../src/curriculum/validation.ts");
const {csharpLessonChapters}=require("../src/curriculum/csharp-path.ts");
const {getLearningContext,searchCurriculum}=require("../src/curriculum/selectors.ts");
const {projectHome,projectLearn,projectExplore}=require("../src/curriculum/projections.ts");
const {curriculumProgress}=require("../src/curriculum/progress.ts");
const compatibility=require("../src/curriculum/legacy-compatibility.json").csharp;
async function main(){
 const data=generateCurriculum().csharp,ids=data.topics.map(t=>t.id),references=data.topics.filter(t=>t.contentSource==="legacy");
 assert.deepEqual(data,JSON.parse(fs.readFileSync("src/curriculum/indexes/csharp.json","utf8")),"Regenerate canonical indexes");
 const details=new Map(await Promise.all(ids.map(async id=>[id,await getTopicDetail(id)])));
 assertCurriculum(data,details,compatibility);
 assert.equal(CS_ENTRIES.length,52);assert.equal(lessons.length,107);assert.equal(data.topics.length,159);assert.equal(data.chapters.length,29);assert.equal(data.categories.length,26);
 for(const category of ["programming","io","types","control","methods","string","array","collections","oop","generics","patterns","delegates","linq","errors","resources","async","advanced","tooling","architecture"])
  assert(lessons.some(l=>l.category===category),`Authored coverage: ${category}`);
 for(const slug of ["first-output","console-input","traditional-main","characters-and-unicode","enums-and-flags","generic-interfaces-variance","async-streams-and-disposal","extension-members","field-null-assignment","csharp14-partial-and-lambdas","json-serialization","source-generators","database-access"])
  assert(lessons.some(l=>l.slug===slug),`Required coverage: ${slug}`);
 const earlier=(a,b)=>assert(data.topics.find(t=>t.slug===a).order<data.topics.find(t=>t.slug===b).order,`${a} before ${b}`);
 for(const pair of [["first-output","variables-and-assignment"],["basic-types","console-input"],["array-iteration","params-and-expression-bodies"],["static-readonly-members","overloads-and-arguments"],["parsing-input","TryParse"],["exceptions-and-validation","Parse"],["lambdas-and-captures","Find"],["linq-order-group-aggregate","UnionWith"],["task-composition","WhenAll"],["extension-methods","extension-members"],["linq-providers-and-net10","database-access"]])earlier(...pair);
 for(const locale of ["en","tr"]){
  const titles=data.chapters.map(c=>c.title[locale]);assert.equal(new Set(titles).size,titles.length);
  assert(data.chapters.every(c=>c.description[locale].length<=160&&!/[{}]/.test(c.description[locale])));
  const bad=structuredClone(data);bad.chapters[0].title[locale]="01 / "+titles[0];assert(validateCurriculum(bad).some(i=>i.code==="chapter-numbering"));
 }
 assert.throws(()=>csharpLessonChapters(lessons.slice(1),references),/unresolved/);
 assert.throws(()=>csharpLessonChapters([...lessons,lessons[0]],references),/exactly once/);
 assert.throws(()=>csharpLessonChapters(lessons,[...references,references[0]]),/exactly once/);
 assert.throws(()=>csharpLessonChapters([...lessons,{...lessons[0],slug:"omitted-fixture",id:"csharp:programming:omitted-fixture"}],references),/exactly once/);
 for(const [code,mutate]of [
  ["prerequisite",d=>{d.topics[0].prerequisites=["csharp:missing:identity"];}],
  ["prerequisite-order",d=>{d.topics[0].prerequisites=[d.topics[1].id];}],
  ["dependency-cycle",d=>{d.topics[0].prerequisites=[d.topics[1].id];d.topics[1].prerequisites=[d.topics[0].id];}],
 ]){const bad=structuredClone(data);mutate(bad);assert(validateCurriculum(bad).some(i=>i.code===code),code);}
 let runnable=0,readonly=0,solutions=0,stdin=0;
 const descriptions=new Set();
 for(const l of lessons){
  for(const field of ["title","summary","what","why","how"]){
   assert.notEqual(l[field].en,l[field].tr,`${l.id}: bilingual ${field}`);
   assert(!/\b(?:TODO|TBD|lorem ipsum|coming soon)\b/i.test(l[field].en+l[field].tr));
  }
  assert(l.what.en.length>=300&&l.what.tr.length>=300,`${l.id}: substantive concept`);
  assert(l.what.en.includes("\n\n")&&l.what.tr.includes("\n\n"),`${l.id}: essential + optional explanation`);
  assert.equal(l.what.en.split("\n\n").length,l.what.tr.split("\n\n").length);
  assert(!descriptions.has(l.what.en),`${l.id}: original body`);descriptions.add(l.what.en);
  assert(l.syntax&&l.keywords.length&&l.commonMistakes.length&&l.examples.length>=2);
  for(const e of l.examples){
   assert.equal(e.runtime,"dotnet-roslyn");assert(e.code.length<=100000);
   assert(e.explanation.en&&e.explanation.tr);assert.notEqual(e.explanation.en,e.explanation.tr);
   if(e.executable){runnable++;assert.equal(e.executionScope,"browser");assert.equal(e.expectedOutput?.kind,"stdout");assert.equal(typeof e.expectedOutput.value,"string");if(e.stdin!==undefined)stdin++;}
   else{readonly++;assert.equal(e.executionScope,"host-dependent");assert(e.expectedBehavior.en&&e.expectedBehavior.tr);assert.equal(e.expectedOutput,undefined,"Host-only samples must not fabricate stdout");}
  }
  if(l.practice){solutions++;assert(l.examples.some(e=>e.executable)||(l.practice.reviewReason?.en&&l.practice.reviewReason?.tr),'Host-only practice must explain its review boundary');assert.notEqual(l.practice.code,l.practice.solution,`${l.id}: meaningful exercise`);assert.notEqual(l.practice.prompt.en,l.practice.prompt.tr);assert.notEqual(l.practice.hint.en,l.practice.hint.tr);}
 }
 assert.equal(runnable,197);assert.equal(readonly,20);assert.equal(solutions,103);assert(stdin>=4,"Real supplied stdin cases, including V8.2 EOF and retry");
 for(const topic of data.topics){
  assert.equal(data.chapters.flatMap(c=>c.topicIds).filter(id=>id===topic.id).length,1);
  assert.equal(data.categories.flatMap(c=>c.topicIds).filter(id=>id===topic.id).length,1);
  const nav=getLearningContext(data,topic.id),i=ids.indexOf(topic.id);assert.equal(nav.previous?.id,ids[i-1]);assert.equal(nav.next?.id,ids[i+1]);
 }
 for(const old of compatibility)assert(data.topics.some(t=>t.id===old.id&&t.href===old.href));
 for(let n=1;n<=10;n++)assert(data.chapters.some(c=>c.id===`csharp:chapter:${n}`),"Preserve chapter identity");
 const oldIds=["csharp:list:Add","csharp:linq:Select"];
 assert.deepEqual(curriculumProgress(ids,[...oldIds,oldIds[0],"list-append","cpp:vector:push_back","javascript:array:map","missing"]),{completed:2,completedIds:new Set(oldIds),total:159,percent:Math.round(200/159)});
 for(const projection of [projectHome(data),projectLearn(data),projectExplore(data)]){assert.deepEqual(projection.topics.map(t=>t.id),ids);assert(!JSON.stringify(projection).includes('"examples"'));assert(!JSON.stringify(projection).includes('"what"'));}
 const view=projectExplore(data),queries=["Console.WriteLine","değişken","stdin","döngü","inheritance","generics","nullable","LINQ","iptal","extension","JSON","SDK","database"];
 for(const query of queries)assert(searchCurriculum(view,query).length,`Search ${query}`);
 for(const [query,id]of [["Add","csharp:list:Add"],["Select","csharp:linq:Select"]])assert.equal(searchCurriculum(view,query)[0].topic.id,id);
 assert.equal(searchCurriculum(view,"TryParse")[0].topic.contentSource,"legacy");assert(searchCurriculum(view,"TryParse").some(hit=>hit.topic.id==="csharp:parse:TryParse"));
 const times=[];for(let n=0;n<100;n++){const start=performance.now();for(const q of queries)searchCurriculum(view,q);times.push((performance.now()-start)/queries.length);}times.sort((a,b)=>a-b);assert(times[95]<5,"Preserve search 5ms p95 budget");
 console.log(`C# education: 52 preserved references + 107 bilingual lessons = 159 topics; 30 unified chapters, 26 categories; ${runnable} runnable examples + ${solutions} practice items (actual execution is a separate gate), 20 host-only examples; graph/negative fixtures, localization, progress, routes, projection and search checks passed; search p95 ${times[95].toFixed(3)}ms.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
