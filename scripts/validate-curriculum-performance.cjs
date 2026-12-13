/* eslint-disable @typescript-eslint/no-require-imports -- Node-only validator uses the existing CommonJS TypeScript loader. */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { performance } = require('node:perf_hooks');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function(request,...args) { return originalResolve.call(this,request.startsWith('@/') ? path.join(root,'src',request.slice(2)) : request,...args); };
for(const extension of ['.ts','.tsx']) require.extensions[extension] = (module,filename) => module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,filename);
const { searchCurriculum } = require('../src/curriculum/selectors.ts');
const { searchResults } = require('../src/lib/search.ts');
const oldSearch={python:q=>searchResults(q),cpp:require('../src/data/cpp/catalog.ts').searchCpp,javascript:require('../src/data/javascript/catalog.ts').searchJavascript,csharp:require('../src/data/csharp/catalog.ts').searchCsharp,html:require('../src/data/web/html.ts').searchHtml,css:require('../src/data/web/css.ts').searchCss};
const datasets=Object.fromEntries(Object.keys(oldSearch).map(tech=>[tech,JSON.parse(fs.readFileSync('src/curriculum/indexes/'+tech+'.json','utf8'))]));
function times(fn,queries,rounds=100) { const samples=[]; for(let round=0;round<rounds;round++) { const start=performance.now(); for(const query of queries)fn(query); samples.push((performance.now()-start)/queries.length); } samples.sort((a,b)=>a-b); return { medianMs:samples[Math.floor(samples.length/2)],p95Ms:samples[Math.floor(samples.length*.95)],rounds,queriesPerRound:queries.length }; }
const report={generated:new Date().toISOString(),methodology:'Node v24 identical process and queries; median/p95 per search across 100 rounds after initial cache creation. React renderToString uses actual CurriculumLearning component with stress-fixture summary records; no app/catalog mutations. These are CPU measurements, not browser paint metrics.',search:[],timeline:[]};
for(const [tech,data] of Object.entries(datasets)) { const queries=['',...data.topics.filter(t=>t.contentSource==='legacy').slice(0,15).map(t=>t.name),'no-match-xyz']; searchCurriculum(data,queries[0]); const before=times(oldSearch[tech],queries); const after=times(q=>searchCurriculum(data,q),queries); report.search.push({technology:tech,topics:data.topics.length,indexRawBytes:fs.statSync('src/curriculum/indexes/'+tech+'.json').size,before,after}); console.log(tech,'old',before.medianMs.toFixed(4),'new',after.medianMs.toFixed(4)); }
const React = require('react');
const { renderToString } = require('react-dom/server');
const { CurriculumLearning } = require('../src/components/curriculum-learning.tsx');
for(const count of [1000,5000]) { const source=datasets.python; const data={...source,topics:[],chapters:[]}; const chapterSize=100; for(let offset=0;offset<count;offset+=chapterSize) { const id='stress:chapter:'+offset; const topicIds=[]; for(let n=offset;n<Math.min(count,offset+chapterSize);n++) { const old=source.topics[n%source.topics.length]; const topic={...old,id:'stress:'+n,chapterId:id,order:n+1}; data.topics.push(topic);topicIds.push(topic.id); } data.chapters.push({...source.chapters[0],id,topicIds}); } const search=times(q=>searchCurriculum(data,q),['append','variable','no-match-xyz'],50); const samples=[]; let html; for(let n=0;n<5;n++) {const start=performance.now(); html=renderToString(React.createElement(CurriculumLearning,{curriculum:data}));samples.push(performance.now()-start); }samples.sort((a,b)=>a-b);report.timeline.push({topics:count,chapters:data.chapters.length,medianRenderMs:samples[2],worstRenderMs:samples[4],htmlBytes:Buffer.byteLength(html),search}); console.log('stress',count,'SSR',samples[2].toFixed(2),'search',search.medianMs.toFixed(4)); }
// Budgets leave ample headroom above the measured 0.06ms current search,
// 2.17ms 5,000-topic search and 214ms 5,000-topic timeline render medians.
report.budgets = { currentSearchP95Ms: 5, largeSearchP95Ms: 20, largeTimelineMedianMs: 1000 };
for(const result of report.search) assert(result.after.p95Ms < report.budgets.currentSearchP95Ms, `${result.technology}: cached search p95 budget exceeded (${result.after.p95Ms.toFixed(2)}ms)`);
for(const result of report.timeline) {
  assert(result.search.p95Ms < report.budgets.largeSearchP95Ms, `${result.topics}: cached large-index search budget exceeded`);
  assert(result.medianRenderMs < report.budgets.largeTimelineMedianMs, `${result.topics}: actual timeline SSR budget exceeded`);
}
fs.mkdirSync('test-results/v7', { recursive: true });
fs.writeFileSync('test-results/v7/curriculum-cpu-performance.json',JSON.stringify(report,null,2));
console.log('Curriculum performance budgets passed: six technology search indexes and actual 1,000 / 5,000-topic timeline rendering.');
