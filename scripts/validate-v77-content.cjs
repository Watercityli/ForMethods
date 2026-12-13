/* eslint-disable @typescript-eslint/no-require-imports -- Versioned editorial and compatibility evidence. */
require('./curriculum-loader.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {generateCurriculum}=require('../src/curriculum/generate.ts'),{getTopicDetail}=require('../src/curriculum/detail-loaders.ts'),{assertCurriculum}=require('../src/curriculum/validation.ts');
const {projectHome,projectLearn,projectExplore}=require('../src/curriculum/projections.ts');
const before=JSON.parse(fs.readFileSync('test-results/v7.7/before.json')),edits=JSON.parse(fs.readFileSync('test-results/v7.7/edits.json'));
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
(async()=>{const curricula=generateCurriculum(),programs={},report={counts:{},changed:[],new:[],readOnly:[],indexBytes:{},protected:[]};
for(const [tech,data]of Object.entries(curricula)){
 const lessons=require(`../src/curriculum/lessons/${tech}.ts`)[tech.toUpperCase()+'_LESSONS'],old=before.curricula[tech],details=new Map();programs[tech]=[];
 for(const topic of data.topics)details.set(topic.id,await getTopicDetail(topic.id));assertCurriculum(data,details,old.legacyRoutes);
 assert.deepEqual(data.topics.filter(t=>old.topics.some(o=>o.id===t.id)).map(t=>t.id),old.topics.map(t=>t.id),tech+' existing relative timeline order');
 for(const topic of old.topics){const now=data.topics.find(t=>t.id===topic.id);assert(now,topic.id);assert.equal(now.href,topic.href,topic.id+' URL');assert.equal(now.category,topic.category,topic.id+' category');}
 for(const l of lessons){const prev=before.lessons[tech].find(o=>o.id===l.id),changed=JSON.stringify(l)!==JSON.stringify(prev);if(!changed)continue;
  if(prev){assert(edits.some(e=>e.technology===tech&&e.slug===l.slug),'Unreviewed edit '+l.id);report.changed.push(l.id);for(const oldEx of prev.examples)assert.deepEqual(l.examples.find(e=>e.id===oldEx.id),oldEx,'Preserved old example '+l.id+'/'+oldEx.id);}
  else {assert.equal(tech,'python');report.new.push(l.id);for(const locale of ['en','tr']){assert(l.what[locale].length>=250,l.id+' depth');assert.equal(l.what[locale].split(/\n\s*\n/).length,2,l.id+' compact introduction');assert.notEqual(l.what.en,l.what.tr);}}
  for(const e of l.examples){const prior=prev?.examples.find(p=>p.id===e.id);if(prior&&JSON.stringify(prior)===JSON.stringify(e))continue;const record={id:l.slug+'/'+e.id,lessonId:l.id,slug:l.slug,html:e.html,css:e.css,code:e.code,expected:e.expectedOutput?.value,checks:e.previewChecks,input:e.stdin??''};if(e.executable)programs[tech].push(record);else{assert(e.expectedBehavior.en&&e.expectedBehavior.tr);assert.notEqual(e.executionScope,'browser');assert.equal(e.expectedOutput,undefined);report.readOnly.push({id:l.id+'/'+e.id,scope:e.executionScope});}}
  if(l.practice&&JSON.stringify(l.practice)!==JSON.stringify(prev?.practice))programs[tech].push({id:l.slug+'/practice',lessonId:l.id,slug:l.slug,html:tech==='html'?l.practice.solution:l.practice.html,css:tech==='css'?l.practice.solution:undefined,code:l.practice.solution,starter:l.practice.code,expected:l.practice.expectedOutput,checks:l.practice.previewChecks,input:l.practice.stdin??''});
 }
 for(const projection of [projectHome(data),projectLearn(data),projectExplore(data)])for(const topic of projection.topics)for(const field of ['what','why','how','examples','practice'])assert.equal(topic[field],undefined,'No body in discovery '+tech);
 const bytes=fs.statSync(`src/curriculum/indexes/${tech}.json`).size;report.indexBytes[tech]={before:before.indexSizes[tech],after:bytes};report.counts[tech]={before:old.topics.length,after:data.topics.length,added:lessons.length-before.lessons[tech].length,chapters:data.chapters.length,categories:data.categories.length,runnableChanges:programs[tech].length};
}
assert.equal(report.new.length,9);assert.equal(report.changed.length,19);
for(const [file,expected]of Object.entries(before.files)){
 const permitted=file.startsWith('src/curriculum/lessons/')||file==='src/curriculum/roadmaps.ts'||(file.startsWith('src/curriculum/indexes/')&&file.endsWith('/python.json'));
 if(!permitted){assert.equal(hash(fs.readFileSync(file)),expected,'Protected '+file);report.protected.push(file);}
}
report.runtimeCounts=Object.fromEntries(Object.entries(programs).map(([t,p])=>[t,p.length]));fs.writeFileSync('test-results/v7.7/programs.json',JSON.stringify(programs,null,2));report.passed=true;fs.writeFileSync('test-results/v7.7/content.json',JSON.stringify(report,null,2));console.log({counts:report.counts,new:report.new.length,strengthened:report.changed.length,readOnly:report.readOnly.length,programs:report.runtimeCounts});
})().catch(e=>{console.error(e);process.exitCode=1});
