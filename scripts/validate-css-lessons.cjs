/* eslint-disable @typescript-eslint/no-require-imports -- Editorial validation with the existing curriculum loader. */
require('./curriculum-loader.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {CSS_LESSONS}=require('../src/curriculum/lessons/css.ts');
const {CSS_ENTRIES}=require('../src/data/web/css.ts');
const {generateCurriculum}=require('../src/curriculum/generate.ts');
const {validateCurriculum,assertCurriculum}=require('../src/curriculum/validation.ts');
const {getTopicDetail}=require('../src/curriculum/detail-loaders.ts');
const {cssLessonChapters}=require('../src/curriculum/css-path.ts');
const {projectHome,projectLearn,projectExplore}=require('../src/curriculum/projections.ts');
const {searchCurriculum}=require('../src/curriculum/selectors.ts');
const hash=value=>crypto.createHash('sha256').update(value).digest('hex');
async function main(){
 const data=generateCurriculum().css,details=new Map();
 for(const topic of data.topics)details.set(topic.id,await getTopicDetail(topic.id));
 assertCurriculum(data,details,require('../src/curriculum/legacy-compatibility.json').css);
 assert.equal(CSS_ENTRIES.length,57);assert.equal(CSS_LESSONS.length,87);assert.equal(data.topics.length,144);assert.equal(data.chapters.length,17);assert.equal(data.categories.length,18);
 const legacy=data.topics.filter(t=>t.contentSource==='legacy');
 assert.throws(()=>cssLessonChapters(CSS_LESSONS.slice(1),legacy),/unresolved/);
 assert.throws(()=>cssLessonChapters([...CSS_LESSONS,CSS_LESSONS[0]],legacy),/exactly once/);
 for(const [name,mutate,code]of [
 ['missing',d=>d.topics[0].prerequisites=['css:missing:id'],'prerequisite'],
 ['later',d=>d.topics[0].prerequisites=[d.topics[1].id],'prerequisite-order'],
 ['cycle',d=>{d.topics[0].prerequisites=[d.topics[1].id];d.topics[1].prerequisites=[d.topics[0].id]},'dependency-cycle'],
 ['repeat',d=>d.chapters[0].topicIds.push(d.topics[0].id),'timeline-coverage'],
 ['omission',d=>d.categories[0].topicIds.pop(),'explore-coverage'],
 ['numbered title',d=>d.chapters[0].title.en='01 / Foundations','chapter-numbering'],
 ]){const fixture=structuredClone(data);mutate(fixture);const issues=validateCurriculum(fixture);assert.ok(issues.some(i=>i.code===code),name+': '+JSON.stringify(issues));}
 let previewable=0,readOnly=0,practices=0;const scopes={};
 for(const lesson of CSS_LESSONS){
  for(const locale of ['en','tr']){
   assert.equal(lesson.what[locale].split(/\n\s*\n/).length,2,lesson.slug+' reading structure');
   assert.ok(lesson.what[locale].length>=250,lesson.slug+' substantive '+locale);
   assert.notEqual(lesson.what.en,lesson.what.tr,lesson.slug+' translation');
  }
  for(const example of lesson.examples){
   assert.equal(example.runtime,'web-preview');assert.equal(example.expectedOutput,undefined);
   assert.ok(example.expectedBehavior.en&&example.expectedBehavior.tr);
   assert.ok(example.html?.trim(),lesson.slug+' paired HTML');assert.equal(typeof example.css,'string');
   if(example.executable){previewable++;assert.equal(example.executionScope,'browser');assert.equal(example.code,example.css);assert.ok(example.previewChecks.length,lesson.slug+' deterministic checks');}
   else{readOnly++;scopes[example.executionScope]=(scopes[example.executionScope]??0)+1;assert.notEqual(example.executionScope,'browser');assert.ok(example.expectedBehavior.en.length>60);}
  }
  if(lesson.practice){practices++;assert.equal(lesson.practice.expectedOutput,undefined);assert.ok(lesson.practice.html?.trim());assert.ok(lesson.practice.previewChecks.length);assert.ok(lesson.practice.expectedBehavior.en&&lesson.practice.expectedBehavior.tr);}
 }
 for(const projection of [projectHome(data),projectLearn(data),projectExplore(data)])for(const topic of projection.topics)for(const field of ['what','why','how','examples','practice'])assert.equal(topic[field],undefined,'No lesson bodies in discovery');
 for(const entry of CSS_ENTRIES){
  const topic=data.topics.find(t=>t.id===entry.id);assert.equal(topic.href,`/css/${entry.category}/${entry.slug}`);
  const hits=searchCurriculum(data,entry.title);assert.ok(hits.some(h=>h.topic.id===entry.id),'Reference lookup '+entry.title);
  assert.equal(hits[0]?.topic.id,entry.id,'Exact reference priority '+entry.title);
 }
 for(const [query,expected]of [['padding','css:box:padding'],['margin','css:box:margin'],['@media','css:responsive:at-media'],[':hover','css:selectors:interactive-selectors'],['ortalama','css:flex:justify-content'],['display: grid','css:grid:grid']]){
  assert.equal(searchCurriculum(data,query,'tr')[0]?.topic.id,expected,'CSS relevance '+query);
 }
 for(const query of ['','responsive','seçici',':hover','@media','--','%'])assert.ok(searchCurriculum(data,query).length>0,'Non-empty CSS search '+query);
 const baselinePath='test-results/v7.6/before.json';
 if(fs.existsSync(baselinePath)){
  const before=JSON.parse(fs.readFileSync(baselinePath));assert.equal(hash(JSON.stringify(CSS_ENTRIES)),before.referencesHash,'Original reference objects unchanged');
  for(const [file,expected]of Object.entries(before.files))assert.equal(hash(fs.readFileSync(file)),expected,'Protected file '+file);
 }
 const result={topics:data.topics.length,authored:CSS_LESSONS.length,legacyReferences:CSS_ENTRIES.length,chapters:data.chapters.length,categories:data.categories.length,examples:previewable+readOnly,previewable,readOnly,scopes,practices,difficulties:Object.fromEntries(['beginner','intermediate','advanced'].map(d=>[d,CSS_LESSONS.filter(l=>l.difficulty===d).length])),graph:'unique, complete, acyclic, prerequisite-correct',projections:'no lesson bodies',legacy:'57 exact routes, reference objects and exact lookups preserved'};
 fs.mkdirSync('test-results/v7.6',{recursive:true});fs.writeFileSync('test-results/v7.6/content.json',JSON.stringify(result,null,2));console.log(result);
}
main().catch(error=>{console.error(error);process.exitCode=1});
