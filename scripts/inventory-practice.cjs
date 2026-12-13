/* eslint-disable @typescript-eslint/no-require-imports -- Reproducible editorial inventory, not application delivery. */
require('./curriculum-loader.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const technologies=['python','cpp','javascript','csharp','html','css'];
const baseline=JSON.parse(fs.readFileSync('docs/evidence/v8.1/baseline.json','utf8'));
const legacy=require('../src/data/challenges.ts').challenges;
const {getTopicDetail}=require('../src/curriculum/detail-loaders.ts');
const dir='docs/evidence/v8.1';fs.mkdirSync(dir,{recursive:true});
// Deliberately small, editorially justified associations. No blanket reference exemption.
const indirect={
 'str-split':['python:str:string-basics','The legacy tags challenge directly practices comma splitting.'],
 'dict-get':['python:dict:dictionary-basics','The profile exercise reads an absent key with a non-mutating fallback.'],
 'cpp:algorithms:sort':['cpp:collections:bubble-sort','The independent task sorts duplicate values with std::sort.'],
 'cpp:vector:push_back':['cpp:collections:vector-basics','The task appends a value before summing all vector elements.'],
 'cpp:map:contains':['cpp:library:ordered-containers','The empty-map lookup task checks membership without insertion.'],
 'javascript:array:map':['javascript:array:array-transformations','The independent callback task transforms [2,4] into [3,5].'],
 'javascript:array:filter':['javascript:array:predicates-and-accumulators','The task retains values meeting a threshold before aggregation.'],
 'javascript:string:trim':['javascript:string:string-basics','Needs a dedicated trim practice; string indexing does not practice trimming.'],
 'csharp:parse:TryParse':['csharp:io:parsing-input','The supplied zero must parse successfully without confusing zero with failure.'],
 'html:text:h1':['html:foundations:first-elements','The task independently constructs a meaningful heading and paragraph.'],
 'html:text:p':['html:foundations:first-elements','The task independently constructs a meaningful heading and paragraph.'],
 'html:text:em':['html:foundations:nesting-and-text','The learner must emphasize only the specified word inside a paragraph.'],
 'html:document:title':['html:foundations:first-document','The task separately sets document title and visible heading.'],
 'css:selectors:type-selector':['css:foundations:html-targets','The independent task targets the heading while leaving the paragraph unchanged.'],
};
delete indirect['javascript:string:trim']; // Explicitly rejected association: not the same skill.
(async()=>{
const report={generated:new Date().toISOString(),scope:'Full inventory; bounded V8.1 migration. Unmigrated tasks are not claimed automatically verified.',technologies:{},totals:{}};
const add=(obj,key,n=1)=>obj[key]=(obj[key]??0)+n;
for(const tech of technologies){
 const index=JSON.parse(fs.readFileSync(`src/curriculum/indexes/${tech}.json`,'utf8'));
 const lessons=require(`../src/curriculum/lessons/${tech}.ts`)[tech.toUpperCase()+'_LESSONS'];
 const contracts=require(`../src/lib/practice/contracts/${tech}.ts`).contracts;
 const before=baseline.technologies[tech];assert.deepEqual(index,before.index,`${tech} discovery/identity changed`);
 const details=new Map(await Promise.all(index.topics.map(async t=>[t.id,await getTopicDetail(t.id)])));
 assert.deepEqual(lessons.map(l=>({...l,practice:undefined})),before.lessons.map(l=>({...l,practice:undefined})),`${tech} non-practice lesson content changed`);
 for(const old of before.lessons.filter(l=>l.practice))assert.deepEqual(lessons.find(l=>l.id===old.id).practice,old.practice,`${old.id} existing exercise rewritten`);
 const counts={published:index.topics.length,originalPractices:before.lessons.filter(l=>l.practice).length+(tech==='python'?6:0),originalAutomatic:Object.values(before.contracts).filter(c=>c.kind!=='manual').length,originalWithoutDirectPractice:0,newPractices:0,migratedExisting:0,direct:0,indirect:0,excluded:0,missing:0,automatic:0,reviewRequired:0,A:0,B:0,C:0,D:0,E:0,F:0};
 const rows=index.topics.map(topic=>{
  const lesson=lessons.find(l=>l.id===topic.id),old=before.lessons.find(l=>l.id===topic.id),challenge=tech==='python'?legacy[topic.id]:undefined;
  const practice=lesson?.practice ?? (challenge?{prompt:{en:challenge.en,tr:challenge.tr},code:challenge.code,hint:{en:challenge.hint,tr:challenge.hint},expectedOutput:challenge.expected}:undefined);
  const contract=contracts[topic.id]??practice?.validation??{version:1,kind:'manual'};
  const hasOriginal=Boolean(old?.practice||challenge);if(!hasOriginal)counts.originalWithoutDirectPractice++;
  let classification,coverage,reason,coveredBy;
  if(practice){coverage='direct';counts.direct++;if(!hasOriginal)counts.newPractices++;
   if(contract.kind!=='manual'){classification='A';reason=`Explicit ${contract.kind} checks for this stated task; representative runtime evidence is recorded separately.`;counts.automatic++;if(hasOriginal&&!(before.contracts[topic.id]&&before.contracts[topic.id].kind!=='manual'))counts.migratedExisting++;}
   else {classification=practice.reviewReason||lesson?.examples.every(e=>!e.executable)||tech==='css'?'C':'B';reason=practice.reviewReason?.en??`${classification==='C'?'Current sandbox/validator cannot certify':'Stronger concept/behavior checks remain necessary for'} the full task: ${practice.prompt.en}`;counts.reviewRequired++;}
  }else if(indirect[topic.id]&&lessons.find(l=>l.id===indirect[topic.id][0])?.practice){coverage='indirect';classification='F';[coveredBy,reason]=indirect[topic.id];counts.indirect++;}
  else {coverage='missing';classification='E';reason=`No independent task or audited equivalent coverage for ${topic.title.en}. Examples demonstrate usage but are not independent practice.`;counts.missing++;}
  counts[classification]++;
  return {id:topic.id,href:topic.href,title:topic.title,contentSource:topic.contentSource,difficulty:topic.difficulty,prerequisites:topic.prerequisites,classification,coverage,reason,coveredBy,originalPractice:hasOriginal,newPractice:Boolean(practice&&!hasOriginal),practice:practice??null,solutionAvailability:practice?.solution?'authored solution':challenge?'legacy code hint only':'no practice',examples:details.get(topic.id)?.examples??[],contract:practice?contract:null,runtime:topic.runtime,executable:topic.executable,objective:practice?.prompt??topic.summary,audit:classification==='A'?'contract-backed; see execution evidence':classification==='B'?'task inventoried; deeper validator migration remains':classification==='C'?'explicit current verification boundary':'coverage gap or documented overlap'};
 });
 assert.equal(rows.length,counts.direct+counts.indirect+counts.excluded+counts.missing);
 assert.equal(counts.direct,counts.automatic+counts.reviewRequired);
 fs.writeFileSync(`${dir}/inventory-${tech}.json`,JSON.stringify({technology:tech,counts,topics:rows},null,2));
 report.technologies[tech]=counts;for(const[k,v]of Object.entries(counts))add(report.totals,k,v);
}
assert.equal(report.totals.published,936);assert.equal(report.totals.originalPractices,456);assert.equal(report.totals.originalAutomatic,11);
fs.writeFileSync(`${dir}/inventory-summary.json`,JSON.stringify(report,null,2));
const columns=['published','originalPractices','newPractices','migratedExisting','direct','indirect','missing','automatic','reviewRequired'];
fs.writeFileSync('docs/V8.1-PRACTICE-COVERAGE.md',`# V8.1 practice inventory\n\nGenerated by \`node scripts/inventory-practice.cjs\`. All 936 published identities, route metadata, non-practice lesson bodies and 450 original authored practices are checked against the V8.0 snapshot. Six legacy challenges are included in direct coverage.\n\n| Technology | ${columns.join(' | ')} |\n| --- | ${columns.map(()=>'---:').join(' | ')} |\n${Object.entries({...report.technologies,Total:report.totals}).map(([t,c])=>`| ${t} | ${columns.map(k=>c[k]).join(' | ')} |`).join('\n')}\n\nA: contract-backed, B: stronger verification needed, C: current unsupported/review boundary, D: identified weak task, E: uncovered, F: reference overlap with a specifically named practice. F is only used for the audited overlap links; it is not a blanket reference exemption. Zero D is not a claim that every unmigrated exercise passed an exhaustive pedagogical review. B items still need deeper migration review. No topic is intentionally excluded from coverage solely because it is a reference.\n\nThis is a substantial bounded expansion, not 100% coverage or universal grading. Remaining E items are explicit, unjustified practice gaps for the next continuation. Classification A is a contract inventory, not a claim that every test was executed; execution reports identify actual runtime checks. Per-topic JSON includes the exact bilingual task, starter, official solution, hint, output, contract and review reason.\n`);
console.log(JSON.stringify(report,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
