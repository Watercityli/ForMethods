/* eslint-disable @typescript-eslint/no-require-imports -- Focused Node validation. */
require('./curriculum-loader.cjs');
const fs=require('node:fs'), assert=require('node:assert/strict');
const ts=require('typescript'), {performance}=require('node:perf_hooks'), {gzipSync}=require('node:zlib');
require.extensions['.tsx']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const {projectHome,projectLearn,projectExplore}=require('../src/curriculum/projections.ts');
const {searchCurriculum}=require('../src/curriculum/selectors.ts');
const React=require('react'),{renderToString}=require('react-dom/server');
const {CurriculumLearning}=require('../src/components/curriculum-learning.tsx');
const technologies=['python','cpp','javascript','csharp','html','css'];
const size=value=>{const json=JSON.stringify(value);return{raw:Buffer.byteLength(json),gzip:gzipSync(json).length}};
const report={methodology:'Canonical, unpublished stress fixtures only. Projected and full-data timelines render the same real component and must produce identical HTML. Cold projection CPU is separate from cached lookup and warmed search. Existing 20ms large-search and 1000ms timeline budgets are retained.',current:[],stress:[]};
for(const technology of technologies){
  const c=JSON.parse(fs.readFileSync(`src/curriculum/indexes/${technology}.json`,'utf8'));
  const original=size(c),home=size(projectHome(c)),learn=size(projectLearn(c)),explore=size(projectExplore(c));
  assert(home.raw<original.raw*.5,`${technology}: Home retains unnecessary data`);
  assert(learn.raw<original.raw*.5,`${technology}: Learn retains unnecessary data`);
  assert(explore.raw<original.raw*.75,`${technology}: Explore retains unnecessary data`);
  report.current.push({technology,topics:c.topics.length,canonical:original,home,learn,explore});
}
const source=JSON.parse(fs.readFileSync('src/curriculum/indexes/python.json','utf8'));
for(const count of [1000,5000]){
  const data={...source,topics:[],chapters:[]};
  for(let offset=0;offset<count;offset+=100){const id='stress:chapter:'+offset,topicIds=[];for(let i=offset;i<Math.min(count,offset+100);i++){const topic={...source.topics[i%source.topics.length],id:'stress:'+i,chapterId:id,order:i+1};data.topics.push(topic);topicIds.push(topic.id)}data.chapters.push({...source.chapters[0],id,topicIds})}
  const begin=performance.now();const home=projectHome(data),learn=projectLearn(data),explore=projectExplore(data);const projectionMs=performance.now()-begin;
  assert.deepEqual(learn.topics.map(t=>t.id),data.topics.map(t=>t.id));
  const originalHTML=renderToString(React.createElement(CurriculumLearning,{curriculum:data}));
  const samples=[];for(let i=0;i<3;i++){const start=performance.now();const html=renderToString(React.createElement(CurriculumLearning,{curriculum:learn}));samples.push(performance.now()-start);assert.equal(html,originalHTML,'Projected timeline must preserve the complete original SSR content')}
  samples.sort((a,b)=>a-b);const search=[];searchCurriculum(explore,'append');
  for(let i=0;i<50;i++){const start=performance.now();searchCurriculum(explore,i%2?'append':'variable');search.push(performance.now()-start)}search.sort((a,b)=>a-b);
  const searchP95=search[Math.floor(search.length*.95)],medianRender=samples[1];
  assert(searchP95<20,'Existing large-index search budget');assert(medianRender<1000,'Existing large-timeline SSR budget');
  report.stress.push({topics:count,canonical:size(data),home:size(home),learn:size(learn),explore:size(explore),projectionMs,timelineMedianMs:medianRender,searchP95Ms:searchP95});
}
fs.mkdirSync('test-results/v7.1.3',{recursive:true});fs.writeFileSync('test-results/v7.1.3/projection-scalability.json',JSON.stringify(report,null,2));
console.log('Curriculum delivery passed: six exact projections; 1,000 / 5,000 topic payloads, identical timeline HTML and unchanged CPU budgets.');
for(const row of report.stress)console.log(row.topics,'topics; projection',row.projectionMs.toFixed(1),'ms; timeline',row.timelineMedianMs.toFixed(1),'ms; search p95',row.searchP95Ms.toFixed(2),'ms');
