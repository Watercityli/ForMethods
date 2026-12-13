/* eslint-disable @typescript-eslint/no-require-imports -- Focused Node validation. */
require('./curriculum-loader.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {outputMatches, normalizeOutput} = require('../src/lib/practice/output.ts');
const {practiceContract} = require('../src/lib/practice/contracts.ts');
const {evaluatePractice} = require('../src/lib/practice/evaluate.ts');
(async () => {
  const pairs = [
    ['Open\r\nRead\r\nClose\r\n', 'Open\nRead\nClose', true],
    ['15\n','15',true], ['15','15\n',true], ['15\n\n','15',false],
    [' 15','15',false], ['15 ','15',false], ['a  b','a b',false],
    ['15.0','15',false], ['answer:15','15',false], ['open','Open',false],
    ['Open\nClose','Close\nOpen',false], ['', '15', false], ['15\r','15',false],
  ];
  for(const [a,b,expected] of pairs) assert.equal(outputMatches(a,b),expected,JSON.stringify([a,b]));
  assert.equal(normalizeOutput('x\r\n',{lineEndings:'exact',finalNewline:'exact'}),'x\r\n');
  assert.equal(outputMatches('Welcome!','Welcome!\n',{lineEndings:'lf',finalNewline:'exact'}),false);
  const submission = {technology:'javascript',lessonId:'x',code:'console.log(15)',stdin:'',html:'',css:''};
  const contract = {version:1,kind:'output',output:{expected:'15'}};
  for(const outcome of [{status:'error',stdout:'15',error:'crash'},{status:'success',stdout:'15',truncated:true},{status:'cancelled',stdout:'15'}]) {
    const checked=await evaluatePractice(submission,contract,async()=>outcome,new AbortController().signal);
    assert.notEqual(checked.status,'passed');
  }
  const controller=new AbortController();controller.abort();let ran=false;
  assert.equal((await evaluatePractice(submission,contract,async()=>{ran=true;return {status:'success',stdout:'15'};},controller.signal)).status,'cancelled');assert.equal(ran,false);
  for(const [technology,rules] of [
    ['cpp',{version:1,kind:'function',name:'square',cases:[{args:[5],expected:25}],output:{expected:'25'}}],
    ['javascript',{version:1,kind:'python-print-arguments',output:{expected:'Books: 4'}}],
    ['javascript',{version:1,kind:'stdin',cases:[{input:'1',output:{expected:'1'}}]}],
    ['javascript',{version:1,kind:'function',name:'square',cases:[],output:{expected:'25'}}],
  ]) {let executed=false;assert.equal((await evaluatePractice({...submission,technology},rules,async()=>{executed=true;return{status:'success',stdout:'25'};},new AbortController().signal)).status,'unsupported');assert.equal(executed,false);}
  const fallback=await practiceContract('javascript','not-a-migrated-practice','15');
  assert.equal(fallback.kind,'manual');assert.equal((await evaluatePractice(submission,fallback,async()=>({status:'success',stdout:'15'}),new AbortController().signal)).status,'unsupported');
  const functional={version:1,kind:'function',name:'square',cases:[{args:[5],expected:25}],output:{expected:'25'}};
  assert.equal((await evaluatePractice(submission,functional,async()=>({status:'success',stdout:'25'}),new AbortController().signal)).status,'unsupported','Skipped checks cannot pass');
  assert.equal((await evaluatePractice(submission,functional,async(code,input,signal,suffix)=>({status:'success',stdout:'25\n'+suffix}),new AbortController().signal)).status,'passed','Completed checks retain original stdout semantics');
  const counts={};
  for(const tech of ['python','cpp','javascript','csharp','html','css']){
    const contracts=require('../src/lib/practice/contracts/'+tech+'.ts').contracts;
    const lessons=require('../src/curriculum/lessons/'+tech+'.ts')[tech.toUpperCase()+'_LESSONS'];
    for(const [id,c]of Object.entries(contracts)){const lesson=lessons.find(x=>x.id===id);assert(lesson?.practice, 'Contract identity '+id);assert.equal(c.version,1);if(c.output) assert.equal(c.output.expected,lesson.practice.expectedOutput,id+' expected output');}
    counts[tech]=Object.keys(contracts).length;
  }
  const baseline=JSON.parse(fs.readFileSync('docs/evidence/v8.0/production-before.json'));
  let totalIdentities=0;
  for(const [tech,expected]of Object.entries(baseline.curricula)){
    const current=JSON.parse(fs.readFileSync('src/curriculum/indexes/'+tech+'.json'));
    // Every original topic identity, route and category stays preserved while
    // chapters and prerequisites can improve for zero-to-hero progression.
    const currentById=new Map(current.topics.map(x=>[x.id,x]));
    assert.equal(current.topics.length,expected.topics.length,tech+': topic count preserved');
    for(const topic of expected.topics){
      const match=currentById.get(topic.id);
      assert(match,tech+': missing preserved topic '+topic.id);
      assert.equal(match.href,topic.href,tech+': preserved route '+topic.id);
      assert.equal(match.category,topic.category,tech+': preserved category '+topic.id);
    }
    assert.equal(current.chapters.flatMap(c=>c.topicIds).length,current.topics.length,tech+': chapters cover every topic once');
    totalIdentities+=current.topics.length;
  }
  console.log({normalizationCases:pairs.length+2,resultIntegrityCases:11,contracts:counts,identities:totalIdentities,passed:true});
})().catch(e=>{console.error(e);process.exitCode=1;});
