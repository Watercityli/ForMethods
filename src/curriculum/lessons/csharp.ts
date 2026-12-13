// Editorial/server-only full bodies. Discovery routes consume generated projections.
import type { CurriculumLesson } from "../types";
import { programming } from "./csharp/programming";
import { values } from "./csharp/values";
import { io } from "./csharp/io";
import { control } from "./csharp/control";
import { methods } from "./csharp/methods";
import { textArrays } from "./csharp/text-arrays";
import { errorsResources } from "./csharp/errors-resources";
import { objects } from "./csharp/objects";
import { collections } from "./csharp/collections";
import { patterns } from "./csharp/patterns";
import { genericsDelegates } from "./csharp/generics-delegates";
import { queries } from "./csharp/queries";
import { asynchronous } from "./csharp/asynchronous";
import { advanced } from "./csharp/advanced";
import { tooling } from "./csharp/tooling";
import { architecture } from "./csharp/architecture";
import { applyPractices } from "../practice/authoring";
import { csharpPractices } from "../practice/csharp";

const authored = [...programming,...values,...io,...control,...methods,...textArrays,...errorsResources,...objects,...collections,...patterns,...genericsDelegates,...queries,...asynchronous,...advanced,...tooling,...architecture];
const identities = new Map(authored.map(lesson => [lesson.slug, `csharp:${lesson.category}:${lesson.slug}`]));
if (identities.size !== authored.length) throw new Error("Duplicate C# lesson slug");
function resolve(identity:string):string {
  if (identity.startsWith("csharp:")) return identity;
  const id=identities.get(identity);
  if (!id) throw new Error(`Unresolved C# lesson relationship: ${identity}`);
  return id;
}
export const CSHARP_LESSONS:CurriculumLesson[] = applyPractices(authored.map(({requires,links,...lesson},index)=>({
  ...lesson,id:identities.get(lesson.slug)!,technology:"csharp",type:"concept",order:index+1,
  prerequisites:requires.map(resolve),related:[...new Set([...requires,...(links??[])].map(resolve))],
  examples:lesson.examples.map((example,i)=>({...example,id:`${lesson.slug}-${i+1}`})),
})), csharpPractices);
