import { dictMethods } from "./dict";
import { listMethods } from "./list";
import { setMethods } from "./set";
import { stringMethods } from "./string";
import { tupleMethods } from "./tuple";
import type { MethodCategory, MethodEntry } from "./types";
import { expandedMethods } from "./expanded";
import { turkishMethods } from "./turkish";
import { exampleLabels, exampleExplanations } from "./example-translations";
import { families, intents } from "../discovery";

export type { MethodCategory, MethodComplexity, MethodEntry } from "./types";

export const METHODS: MethodEntry[] = [
  ...listMethods,
  ...dictMethods,
  ...stringMethods,
  ...setMethods,
  ...tupleMethods,
  ...expandedMethods,
].map((method) => {
  const tr = method.tr ?? turkishMethods[method.id];
  return {
    ...method,
    tr,
    examples: method.examples?.map((example) => ({
      ...example,
      tr: {
        label: exampleLabels[example.label],
        explanation: exampleExplanations[example.label] ?? tr.summary,
      },
    })),
  };
});

export const CATEGORIES: { id: MethodCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "list", label: "List" },
  { id: "dict", label: "Dict" },
  { id: "str", label: "String" },
  { id: "set", label: "Set" },
  { id: "tuple", label: "Tuple" },
];

function validateMethodRegistry(
  methods: readonly MethodEntry[],
  categories: readonly { id: MethodCategory | "all"; label: string }[],
): void {
  const categoryIds = new Set(
    categories
      .map((category) => category.id)
      .filter((category): category is MethodCategory => category !== "all"),
  );
  const methodIds = new Set<string>();
  const routes = new Set<string>();

  for (const method of methods) {
    if (
      !method.summary ||
      !method.defaultCode ||
      !method.tr?.summary ||
      !method.tr.gotchas.length
    ) {
      throw new Error(
        `Missing required educational content or Turkish translation: ${method.id}`,
      );
    }
    for (const example of method.examples ?? [])
      if (!example.tr?.label || !example.tr.explanation)
        throw new Error(
          `Missing example translation: ${method.id} / ${example.label}`,
        );
    if (!method.id.trim()) {
      throw new Error("Method registry contains an entry with an empty id.");
    }
    if (!method.name.trim()) {
      throw new Error(
        `Method "${method.id}" has an empty name in the registry.`,
      );
    }
    if (!method.category.trim() || !categoryIds.has(method.category)) {
      throw new Error(
        `Method "${method.id || "<empty>"}" has invalid category "${method.category}".`,
      );
    }
    if (methodIds.has(method.id)) {
      throw new Error(`Duplicate method id: "${method.id}"`);
    }
    methodIds.add(method.id);

    const route = `${method.category}/${method.name}`;
    if (routes.has(route)) {
      throw new Error(`Duplicate method route: "${route}"`);
    }
    routes.add(route);
  }

  for (const method of methods) {
    for (const relatedMethodId of method.relatedMethods ?? []) {
      if (!methodIds.has(relatedMethodId)) {
        throw new Error(
          `Unresolved related method "${relatedMethodId}" referenced by "${method.id}"`,
        );
      }
    }
  }
}

validateMethodRegistry(METHODS, CATEGORIES);
for (const id of [
  ...Object.values(families).flat(),
  ...intents.map((intent) => intent.id),
]) {
  if (!METHODS.some((method) => method.id === id))
    throw new Error(`Unknown discovery reference: ${id}`);
}
