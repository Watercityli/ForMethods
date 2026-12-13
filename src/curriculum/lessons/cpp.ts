import { foundations } from "./cpp/foundations";
import { types } from "./cpp/types";
import { io } from "./cpp/io";
import { control } from "./cpp/control";
import { functions } from "./cpp/functions";
import { collections } from "./cpp/collections";
import { memory } from "./cpp/memory";
import { objects } from "./cpp/objects";
import { library } from "./cpp/library";
import { errorsFiles } from "./cpp/errors-files";
import { modern } from "./cpp/modern";
import { engineering } from "./cpp/engineering";
import type { CurriculumLesson } from "../types";
import { applyPractices } from "../practice/authoring";
import { cppPractices } from "../practice/cpp";

const sources = [...foundations, ...types, ...io, ...control, ...functions, ...collections, ...memory, ...objects, ...library, ...errorsFiles, ...modern, ...engineering];
const ids = new Map(sources.map(lesson => [lesson.slug, `cpp:${lesson.category}:${lesson.slug}`]));
// Concept lessons explain the model; these links lead to the preserved API contracts.
const referenceLinks: Record<string, string[]> = {
  strings: ["cpp:string:append", "cpp:string:find", "cpp:string:substr"],
  "vector-basics": ["cpp:vector:push_back", "cpp:vector:size"],
  "text-parsing": ["cpp:string:data", "cpp:string:c_str"],
  iterators: ["cpp:vector:begin", "cpp:vector:end"],
  "standard-algorithms": ["cpp:algorithms:sort", "cpp:algorithms:find", "cpp:algorithms:remove"],
  lambdas: ["cpp:algorithms:transform", "cpp:algorithms:remove_if"],
  "sequence-containers": ["cpp:deque:push_front", "cpp:stack:push", "cpp:queue:push", "cpp:priority_queue:top"],
  "ordered-containers": ["cpp:map:find", "cpp:set:contains"],
  "hash-containers": ["cpp:unordered_map:find", "cpp:unordered_set:contains"],
};
function identity(slug: string) {
  if (slug.startsWith("cpp:")) return slug;
  const id = ids.get(slug);
  if (!id) throw new Error(`Unknown C++ lesson dependency: ${slug}`);
  return id;
}
/** One canonical authored source. Helpers do not create additional discovery data. */
export const CPP_LESSONS: CurriculumLesson[] = applyPractices(sources.map(({ requires, links, ...lesson }, index) => ({
  ...lesson, id: identity(lesson.slug), technology: "cpp", type: "concept", order: index + 1,
  prerequisites: requires.map(identity),
  related: [...new Set([...(links ?? requires).map(identity), ...(referenceLinks[lesson.slug] ?? [])])],
  examples: lesson.examples.map((example, position) => ({ ...example, id: `example-${position}`, executionScope: example.executionScope ?? "browser" })),
})), cppPractices);
