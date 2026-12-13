import {
  METHODS,
  getMethodById,
  type MethodCategory,
  type MethodEntry,
} from "@/data/methods";

export interface LearningStep {
  methodId: string;
  why: string;
}

export interface LearningSection {
  id: MethodCategory;
  title: string;
  description: string;
  steps: LearningStep[];
}

export const BEGINNER_PATH: LearningSection[] = [
  {
    id: "list",
    title: "Lists",
    description: "Store, change, search, and organize collections of values.",
    steps: [
      ["list-append", "Add one item to a growing list."],
      ["list-extend", "Add several items from another iterable."],
      ["list-insert", "Place an item at a specific position."],
      ["list-remove", "Remove the first matching value."],
      ["list-pop", "Remove an item and use the value you removed."],
      ["list-sort", "Put list values into a useful order."],
      ["list-index", "Find where a value first appears."],
      ["list-count", "Measure how often a value appears."],
      ["list-reverse", "Reverse the current order in place."],
      ["list-clear", "Empty a list while keeping the same object."],
      ["list-copy", "Create a separate shallow copy to experiment with."],
    ].map(([methodId, why]) => ({ methodId, why })),
  },
  {
    id: "dict",
    title: "Dictionaries",
    description:
      "Work with key-value data such as profiles, settings, and records.",
    steps: [
      ["dict-get", "Read optional data without raising an error."],
      ["dict-keys", "Inspect the fields a record contains."],
      ["dict-values", "Work with the values in a record."],
      ["dict-items", "Read keys and values together."],
      ["dict-update", "Merge changes into an existing record."],
      ["dict-setdefault", "Read a value or create it when missing."],
      ["dict-pop", "Remove a known key and keep its value."],
      ["dict-popitem", "Consume the newest key-value pair."],
      ["dict-clear", "Reset a dictionary in place."],
      ["dict-copy", "Copy a record before changing it."],
    ].map(([methodId, why]) => ({ methodId, why })),
  },
  {
    id: "str",
    title: "Strings",
    description:
      "Clean, search, split, and assemble the text your programs handle.",
    steps: [
      ["str-split", "Turn a message into useful pieces."],
      ["str-strip", "Clean whitespace around user input."],
      ["str-lower", "Normalize text for consistent comparisons."],
      ["str-upper", "Format labels and status text."],
      ["str-replace", "Change selected text without mutating the original."],
      ["str-find", "Search for text while handling a missing match safely."],
      ["str-index", "Require a marker and get an explicit error when absent."],
      ["str-startswith", "Check a filename or value prefix."],
      ["str-endswith", "Check a file extension or suffix."],
      ["str-join", "Build one string from several pieces."],
      ["str-partition", "Split text into three predictable parts."],
      ["str-lstrip", "Remove unwanted text from the left edge."],
      ["str-rstrip", "Remove unwanted text from the right edge."],
      ["str-title", "Format a heading or readable label."],
      ["str-capitalize", "Format the first character of a sentence."],
      ["str-count", "Count non-overlapping text occurrences."],
    ].map(([methodId, why]) => ({ methodId, why })),
  },
  {
    id: "set",
    title: "Sets",
    description:
      "Work with unique values, membership, and relationships between groups.",
    steps: [
      ["set-add", "Collect a value without creating duplicates."],
      ["set-remove", "Remove a value when its presence is required."],
      ["set-discard", "Remove an optional value safely."],
      ["set-update", "Add values from another collection in place."],
      ["set-union", "Combine groups without changing either source."],
      ["set-intersection", "Find values shared by groups."],
      ["set-difference", "Find what remains after excluding values."],
      ["set-issubset", "Check whether every required value is included."],
      ["set-issuperset", "Check whether a group contains another group."],
      ["set-isdisjoint", "Check whether two groups have no overlap."],
      ["set-pop", "Consume an arbitrary value when identity does not matter."],
      ["set-clear", "Empty a set in place."],
      ["set-copy", "Make an independent set container."],
    ].map(([methodId, why]) => ({ methodId, why })),
  },
  {
    id: "tuple",
    title: "Tuples",
    description:
      "Read fixed, immutable sequences such as coordinates and records.",
    steps: [
      ["tuple-count", "Count a value in a fixed sequence."],
      ["tuple-index", "Find the first position of a value."],
    ].map(([methodId, why]) => ({ methodId, why })),
  },
];

export const LEARNING_STEPS = BEGINNER_PATH.flatMap((section) =>
  section.steps.map((step, index) => ({
    ...step,
    section,
    sectionIndex: index,
  })),
);

export function getLearningMethod(methodId: string): MethodEntry | undefined {
  return getMethodById(methodId);
}

export function getLearningContext(methodId: string) {
  const index = LEARNING_STEPS.findIndex((step) => step.methodId === methodId);
  if (index < 0) return undefined;
  const current = LEARNING_STEPS[index];
  return {
    ...current,
    position: index + 1,
    total: LEARNING_STEPS.length,
    previous:
      index > 0
        ? getLearningMethod(LEARNING_STEPS[index - 1].methodId)
        : undefined,
    next:
      index < LEARNING_STEPS.length - 1
        ? getLearningMethod(LEARNING_STEPS[index + 1].methodId)
        : undefined,
  };
}

function validateLearningPath(): void {
  const methodIds = new Set(METHODS.map((method) => method.id));
  const pathIds = BEGINNER_PATH.flatMap((section) =>
    section.steps.map((step) => step.methodId),
  );

  if (new Set(pathIds).size !== pathIds.length) {
    throw new Error("Learning path contains duplicate method references.");
  }

  for (const methodId of pathIds) {
    if (!methodIds.has(methodId)) {
      throw new Error(`Learning path references unknown method "${methodId}".`);
    }
  }

  // A guided path deliberately teaches a subset; the full catalog is reference material.
}

validateLearningPath();
