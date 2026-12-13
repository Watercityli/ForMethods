/* eslint-disable @typescript-eslint/no-require-imports -- Local release compatibility evidence. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const baseline=JSON.parse(fs.readFileSync('test-results/v7.8/before.json'));
const permitted=new Set(['src/components/header.tsx','src/components/curriculum-lesson.tsx','src/components/curriculum-explore.tsx']);
const files={},hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function walk(p){const s=fs.lstatSync(p);assert(!s.isSymbolicLink(),'Unexpected production source link');if(s.isDirectory()){for(const n of fs.readdirSync(p)){if(p.replaceAll('\\','/')==='runtime/csharp'&&['bin','obj'].includes(n))continue;walk(path.join(p,n));}}else files[p.replaceAll('\\','/')]=hash(p);}
for(const p of ['src','public','runtime','next.config.ts','package.json','package-lock.json'])walk(p);
assert.deepEqual(Object.keys(files).sort(),Object.keys(baseline.files).sort(),'No production files added or removed');
const changed=[];for(const [p,before]of Object.entries(baseline.files)){if(files[p]===before)continue;assert(permitted.has(p),'Unrelated change: '+p);changed.push(p);}
const counts={};for(const [t,old]of Object.entries(baseline.curricula)){const c=JSON.parse(fs.readFileSync(`src/curriculum/indexes/${t}.json`));assert.deepEqual(c.topics.map(x=>({id:x.id,href:x.href,category:x.category,chapterId:x.chapterId,prerequisites:x.prerequisites})),old.topics,t+' identities/order/relationships');assert.deepEqual(c.chapters,old.chapters,t+' chapters');counts[t]=c.topics.length;}
const result={counts,total:Object.values(counts).reduce((a,b)=>a+b,0),protectedFiles:Object.keys(files).length-changed.length,changed,passed:true};fs.writeFileSync('test-results/v7.8/integrity.json',JSON.stringify(result,null,2));console.log(result);
