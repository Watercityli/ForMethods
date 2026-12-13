/* eslint-disable @typescript-eslint/no-require-imports -- Editorial validation using the existing loader. */
require('./curriculum-loader.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {HTML_LESSONS}=require('../src/curriculum/lessons/html.ts');
const {HTML_ENTRIES}=require('../src/data/web/html.ts');
const {generateCurriculum}=require('../src/curriculum/generate.ts');
const {validateCurriculum,assertCurriculum}=require('../src/curriculum/validation.ts');
const {getTopicDetail}=require('../src/curriculum/detail-loaders.ts');
const {htmlLessonChapters}=require('../src/curriculum/html-path.ts');
const {projectHome,projectLearn,projectExplore}=require('../src/curriculum/projections.ts');
const {searchCurriculum}=require('../src/curriculum/selectors.ts');
const hash=value=>crypto.createHash('sha256').update(value).digest('hex');
async function main(){
 const data=generateCurriculum().html,details=new Map();
 for(const topic of data.topics)details.set(topic.id,await getTopicDetail(topic.id));
 assertCurriculum(data,details,require('../src/curriculum/legacy-compatibility.json').html);
 assert.equal(HTML_ENTRIES.length,54);assert.equal(HTML_LESSONS.length,85);assert.equal(data.topics.length,139);
 const legacy=data.topics.filter(t=>t.contentSource==='legacy');
 assert.throws(()=>htmlLessonChapters(HTML_LESSONS.slice(1),legacy),/unresolved/);
 assert.throws(()=>htmlLessonChapters([...HTML_LESSONS,HTML_LESSONS[0]],legacy),/exactly once/);
 for(const [name,mutate,code]of [
 ['missing',d=>d.topics[0].prerequisites=['html:missing:id'],'prerequisite'],
 ['later',d=>d.topics[0].prerequisites=[d.topics[1].id],'prerequisite-order'],
 ['cycle',d=>{d.topics[0].prerequisites=[d.topics[1].id];d.topics[1].prerequisites=[d.topics[0].id]},'dependency-cycle'],
 ['repeat',d=>d.chapters[0].topicIds.push(d.topics[0].id),'timeline-coverage'],
 ['omission',d=>d.categories[0].topicIds.pop(),'explore-coverage'],
 ]){const fixture=structuredClone(data);mutate(fixture);assert.ok(validateCurriculum(fixture).some(i=>i.code===code),name);}
 let previewable=0,readOnly=0,practices=0;
 for(const lesson of HTML_LESSONS){
  for(const locale of ['en','tr']){
   assert.equal(lesson.what[locale].split(/\n\s*\n/).length,2,lesson.slug+' reading structure');
   assert.ok(lesson.what[locale].length>=250,lesson.slug+' substantive '+locale);
   assert.notEqual(lesson.what.en,lesson.what.tr,lesson.slug+' translation');
  }
  for(const example of lesson.examples){
   assert.equal(example.runtime,'web-preview');assert.equal(example.expectedOutput,undefined);
   assert.ok(example.expectedBehavior.en&&example.expectedBehavior.tr);
   assert.equal(example.html,example.code);assert.equal(example.css,'');
   if(example.executable){previewable++;assert.equal(example.executionScope,'browser');assert.ok(example.previewChecks.length,lesson.slug+' deterministic checks');}
   else{readOnly++;assert.notEqual(example.executionScope,'browser');assert.ok(example.expectedBehavior.en.length>60);}
  }
  if(lesson.practice){practices++;assert.equal(lesson.practice.expectedOutput,undefined);assert.ok(lesson.practice.previewChecks.length);assert.ok(lesson.practice.expectedBehavior.en&&lesson.practice.expectedBehavior.tr);}
 }
 for(const projection of [projectHome(data),projectLearn(data),projectExplore(data)]){
  for(const topic of projection.topics)for(const field of ['what','why','how','examples','practice'])assert.equal(topic[field],undefined,'No lesson bodies in discovery');
 }
 for(const entry of HTML_ENTRIES){
  const topic=data.topics.find(t=>t.id===entry.id);assert.equal(topic.href,`/html/${entry.category}/${entry.slug}`);
  assert.equal(searchCurriculum(data,entry.title)[0]?.topic.id,entry.id,'Exact tag lookup '+entry.title);
 }
 const baselinePath='test-results/v7.5/before.json';
 if(fs.existsSync(baselinePath)){
  const before=JSON.parse(fs.readFileSync(baselinePath));assert.equal(hash(JSON.stringify(HTML_ENTRIES)),before.referencesHash,'Original reference objects unchanged');
  for(const [file,expected]of Object.entries(before.files))assert.equal(hash(fs.readFileSync(file)),expected,'Protected file '+file);
 }
 const result={topics:data.topics.length,authored:HTML_LESSONS.length,legacyReferences:HTML_ENTRIES.length,chapters:data.chapters.length,categories:data.categories.length,examples:previewable+readOnly,previewable,readOnly,practices,graph:'unique, complete, acyclic, prerequisite-correct',projections:'no lesson bodies',legacy:'54 exact routes and tag lookups preserved'};
 fs.mkdirSync('test-results/v7.5',{recursive:true});fs.writeFileSync('test-results/v7.5/content.json',JSON.stringify(result,null,2));console.log(result);
}
main().catch(error=>{console.error(error);process.exitCode=1});
