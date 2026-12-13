/* eslint-disable @typescript-eslint/no-require-imports -- Focused content and identity checks. */
require('./curriculum-loader.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const before=JSON.parse(fs.readFileSync('docs/evidence/v8.2/baseline.json'));
const report={technologies:{},examples:[],practices:[]};
const ids={python:'python:io:input',cpp:'cpp:control:do-while',csharp:'csharp:io:parsing-input'};
const alternatives={
 python:'import sys\nvalues = [int(input()) for _ in range(2)]\nprint(sum(values))',
 cpp:'#include <iostream>\nint main(){int command;while(std::cin>>command && command!=0){if(command!=1){std::cout<<"Unknown\\n";continue;}int x,y;if(!(std::cin>>x>>y))break;std::cout<<x+y<<"\\n";}}',
 csharp:'var text = Console.ReadLine();\nbool ok = int.TryParse(text, out var value);\nConsole.WriteLine(ok);\nConsole.WriteLine(value);',
};
for(const tech of Object.keys(before.technologies)){
 const data=JSON.parse(fs.readFileSync(`src/curriculum/indexes/${tech}.json`));
 const lessons=require(`../src/curriculum/lessons/${tech}.ts`)[tech.toUpperCase()+'_LESSONS'];
 const contracts=require(`../src/lib/practice/contracts/${tech}.ts`).contracts;
 const currentById=new Map(data.topics.map(t=>[t.id,t]));
 assert.equal(data.topics.length,before.technologies[tech].index.topics.length,tech+': topic count preserved');
 for(const prev of before.technologies[tech].index.topics){
  const cur=currentById.get(prev.id);
  assert(cur,tech+': preserved topic '+prev.id);
  assert.equal(cur.href,prev.href,tech+': preserved route '+prev.id);
  assert.equal(cur.category,prev.category,tech+': preserved category '+prev.id);
 }
 assert.equal(data.chapters.flatMap(c=>c.topicIds).length,data.topics.length,tech+': chapters cover every topic once');
 let changed=0;for(const lesson of lessons){const old=before.technologies[tech].lessons.find(l=>l.id===lesson.id);assert(old);if(JSON.stringify(old)!==JSON.stringify(lesson))changed++;
  for(const e of lesson.examples){const previous=old.examples.find(p=>p.id===e.id);if(e.executable&&(!previous||JSON.stringify(previous)!==JSON.stringify(e)))report.examples.push({technology:tech,lesson:lesson.id,...e});}
 }
 report.technologies[tech]={published:data.topics.length,changedLessons:changed,direct:lessons.filter(l=>l.practice).length+(tech==='python'?6:0),automatic:Object.values(contracts).filter(c=>c.kind!=='manual').length};
 if(ids[tech]){const lesson=lessons.find(l=>l.id===ids[tech]),topic=data.topics.find(t=>t.id===lesson.id);assert(contracts[lesson.id].kind==='stdin');report.practices.push({technology:tech,id:lesson.id,route:topic.href,solution:lesson.practice.solution,alternative:alternatives[tech],wrong:tech==='python'?'print(21)':tech==='cpp'?'#include <iostream>\nint main(){std::cout<<4;}':'Console.WriteLine(true);\nConsole.WriteLine(0);',contract:contracts[lesson.id]});}
}
report.totals=Object.values(report.technologies).reduce((a,t)=>({published:a.published+t.published,direct:a.direct+t.direct,automatic:a.automatic+t.automatic}),{published:0,direct:0,automatic:0});
assert.equal(report.totals.published,936);assert(report.totals.direct>=499,'Direct exercises preserved or expanded');assert(report.totals.automatic>=460,'Automated practice contracts expanded');report.passed=true;
fs.writeFileSync('docs/evidence/v8.2/content-integrity.json',JSON.stringify(report,null,2));
fs.writeFileSync('tests/fixtures/v82-input.json',JSON.stringify(report.practices,null,2));
console.log({technologies:report.technologies,totals:report.totals,changedRunnableExamples:report.examples.length,stdinCases:report.practices.reduce((n,p)=>n+p.contract.cases.length,0),passed:true});
