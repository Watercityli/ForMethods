/* eslint-disable @typescript-eslint/no-require-imports -- Focused local content/runtime integrity validation. */
require('./curriculum-loader.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const before=JSON.parse(fs.readFileSync('docs/evidence/v8.2.2/baseline.json'));
const allowedLessons=new Set(['cpp:io:cin-numbers','cpp:io:input-recovery','cpp:control:while-loops','cpp:control:do-while']);
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const clean=value=>JSON.parse(JSON.stringify(value));
const report={technologies:{},changedNotices:[],protectedFiles:0};
for(const [tech,old] of Object.entries(before.technologies)){
 const index=JSON.parse(fs.readFileSync(`src/curriculum/indexes/${tech}.json`));
 const lessons=clean(require(`../src/curriculum/lessons/${tech}.ts`)[tech.toUpperCase()+'_LESSONS']);
 const contracts=require(`../src/lib/practice/contracts/${tech}.ts`).contracts;
 assert.deepEqual(index.chapters,old.index.chapters);
 assert.deepEqual(index.topics.map(t=>[t.id,t.href,t.prerequisites]),old.index.topics.map(t=>[t.id,t.href,t.prerequisites]));
 assert.deepEqual(contracts,old.contracts); assert.equal(lessons.length,old.lessons.length);
 for(const lesson of lessons){
  const previous=old.lessons.find(l=>l.id===lesson.id);assert(previous);
  if(!allowedLessons.has(lesson.id)){assert.deepEqual(lesson,previous);continue;}
  const mutableFields=['summary','what','why','how','commonMistakes'];
  const strip=l=>Object.fromEntries(Object.entries(l).filter(([key])=>!mutableFields.includes(key)&&key!=='examples'));
  assert.deepEqual(strip(lesson),strip(previous));
  const stripExplanation = ({ explanation, ...rest }) => (void explanation, rest);
  assert.deepEqual(lesson.examples.map(stripExplanation), previous.examples.map(stripExplanation));
  if(JSON.stringify(lesson)!==JSON.stringify(previous))report.changedNotices.push(lesson.id);
 }
 report.technologies[tech]={topics:index.topics.length,automatic:Object.values(contracts).filter(c=>c.kind!=='manual').length};
}
assert.equal(Object.values(report.technologies).reduce((n,t)=>n+t.topics,0),936);
const mutable=new Set(['public/cpp-worker.js','src/hooks/useCppRuntime.ts','src/components/cpp-sandbox.tsx','src/components/cpp-experience.tsx','src/components/curriculum-lesson.tsx','src/app/globals.css','src/curriculum/lessons/cpp/io.ts','src/curriculum/lessons/cpp/control.ts','src/curriculum/indexes/cpp.json','src/curriculum/indexes/home/cpp.json','next.config.ts']);
for(const file of before.files){if(mutable.has(file.path))continue;assert.equal(hash(fs.readFileSync(file.path)),file.sha256,file.path);report.protectedFiles++;}
const next=fs.readFileSync('next.config.ts','utf8').replace(/\r\n/g,'\n').replace('import { prepareCppWorker } from "./scripts/prepare-cpp-worker.cjs";\n','').replace('\n// A public CDN/browser may cache the stable Worker URL across app releases.\n// Give each exact Worker source its own path; compiler binary caches stay pinned.\nprepareCppWorker(process.cwd());\n','');
// Preserve original CRLF normalization when comparing the existing configuration.
const expected=before.files.find(f=>f.path==='next.config.ts').sha256;
assert([next,next.replace(/\r?\n/g,'\r\n')].some(text=>hash(text)===expected),'Only Worker preparation may change Next configuration');
const worker=fs.readFileSync('public/cpp-worker.js'),asset=JSON.parse(fs.readFileSync('src/lib/cpp-worker-asset.json'));
assert.equal(asset.path,`/cpp-worker-${hash(worker).slice(0,20)}.js`);
assert.deepEqual(fs.readFileSync('public'+asset.path),worker);
report.worker=asset.path;report.passed=true;
fs.writeFileSync('docs/evidence/v8.2.2/content-integrity.json',JSON.stringify(report,null,2));console.log(report);
