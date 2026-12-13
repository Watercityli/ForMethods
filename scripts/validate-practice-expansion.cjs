/* eslint-disable @typescript-eslint/no-require-imports -- Focused validation tooling. */
require('./curriculum-loader.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const alternatives=require('../tests/fixtures/v81-alternatives.json'),incorrect=require('../tests/fixtures/v81-incorrect.json');
const {evaluatePractice}=require('../src/lib/practice/evaluate.ts');
(async()=>{let checked=0;const fixtures=[];for(const tech of ['python','cpp','javascript','csharp','html','css']){
 const lessons=require(`../src/curriculum/lessons/${tech}.ts`)[tech.toUpperCase()+'_LESSONS'];
 const contracts=require(`../src/lib/practice/expansion/${tech}.ts`).expansion;
 const index=JSON.parse(fs.readFileSync(`src/curriculum/indexes/${tech}.json`));
 for(const [id,contract]of Object.entries(contracts)){
  const lesson=lessons.find(l=>l.id===id);assert(lesson?.practice,id);assert(alternatives[id],id+' alternative');assert.notEqual(alternatives[id],lesson.practice.solution,id+' different alternative');
  assert(lesson.examples.some(e=>e.executable),id+' automatic practice must be reachable in the supported workspace');
  if(contract.output)assert.equal(contract.output.expected,lesson.practice.expectedOutput,id);
  if(contract.kind==='behavior')for(const c of contract.checks){assert(c.label.en&&c.label.tr&&c.expression);assert(c.expression.length<=4000);}
  assert(lesson.practice.prompt.en&&lesson.practice.prompt.tr&&lesson.practice.hint.en&&lesson.practice.hint.tr);
  if(!['html','css'].includes(tech))fixtures.push({technology:tech,id,route:index.topics.find(t=>t.id===id).href.replace(/^\/formethods/,''),solution:lesson.practice.solution,alternative:alternatives[id],incorrect:incorrect[id]??(tech==='cpp'?'#include <iostream>\nint main(){std::cout<<"wrong";}':tech==='csharp'?'Console.WriteLine("wrong");':'console.log("wrong");'),kind:contract.kind});checked++;
 }
}
fs.writeFileSync('tests/fixtures/v81-runtime.json',JSON.stringify(fixtures,null,2));
const base={technology:'javascript',lessonId:'unit',code:'const f=()=>1;',stdin:'',html:'',css:''};
const contract={version:1,kind:'behavior',checks:[{expression:'f()===1',label:{en:'Return one.',tr:'Bir döndürün.'}}],output:{expected:'one'}};
let units=0;
for(const outcome of [{status:'error',stdout:'one',error:'boom'},{status:'success',stdout:'one',truncated:true},{status:'cancelled',stdout:'one'},{status:'success',stdout:'one'}]){assert.notEqual((await evaluatePractice(base,contract,async()=>outcome,new AbortController().signal)).status,'passed');units++;}
assert.equal((await evaluatePractice(base,contract,async(code,input,signal,suffix)=>({status:'success',stdout:'one\n'+suffix}),new AbortController().signal)).status,'passed');units++;
for(const checks of [[],Array(21).fill(contract.checks[0]),[{...contract.checks[0],expression:'x'.repeat(4001)}],[{...contract.checks[0],raises:'ValueError'}]]){let ran=false;assert.equal((await evaluatePractice(base,{...contract,checks},async()=>{ran=true;return{status:'success',stdout:'one'};},new AbortController().signal)).status,'unsupported');assert.equal(ran,false);units++;}
const controller=new AbortController();let calls=0;const stdin={version:1,kind:'stdin',cases:[{input:'1',output:{expected:'1'}},{input:'2',output:{expected:'2'}}]};
assert.equal((await evaluatePractice({...base,technology:'cpp'},stdin,async()=>{calls++;controller.abort();return{status:'success',stdout:'1'};},controller.signal)).status,'cancelled');assert.equal(calls,1);units++;
calls=0;assert.equal((await evaluatePractice({...base,technology:'cpp'},stdin,async()=>({status:'success',stdout:++calls===1?'1':'wrong'}),new AbortController().signal)).status,'failed');assert.equal(calls,2);units++;
const report={contracts:checked,runtimeFixtures:fixtures.length,unitCases:units,passed:true};fs.writeFileSync('docs/evidence/v8.1/contract-integrity.json',JSON.stringify(report,null,2));console.log(report);
})().catch(e=>{console.error(e);process.exitCode=1;});
