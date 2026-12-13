import type { MethodEntry } from "./types";

export const tupleMethods: MethodEntry[] = [
  {
    id: "tuple-count",
    language: "python",
    category: "tuple",
    name: "count",
    signature: "tuple.count(value, /) -> int",
    summary: "Counts values equal to an item in an immutable tuple.",
    description:
      "Scans the tuple and returns the number of matching elements without mutation.",
    keywords: ["frequency", "occurrences", "immutable", "count"],
    aliases: ["tuple frequency", "count tuple values"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Count a value",
        code: `events = ("open", "close", "open")\nprint(events.count("open"))`,
      },
    ],
    relatedMethods: ["tuple-index", "list-count"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "Tuples store a fixed array of object references, so CPython scans each entry and applies equality comparisons.",
    gotchas: [
      "count returns zero when no item matches.",
      "A tuple cannot be changed in place.",
    ],
    defaultCode: `values = (1, 2, 1, 3)\nprint(values.count(1))\n`,
  },
  {
    id: "tuple-index",
    language: "python",
    category: "tuple",
    name: "index",
    signature: "tuple.index(value, start=0, stop=sys.maxsize, /) -> int",
    summary: "Returns the first index of a matching tuple value.",
    description:
      "Performs a left-to-right search over the immutable tuple and raises ValueError when absent.",
    keywords: ["find", "position", "search", "immutable"],
    aliases: ["tuple find", "locate tuple item"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Find a tuple position",
        code: `fields = ("name", "email", "role")\nprint(fields.index("email"))`,
      },
    ],
    relatedMethods: ["tuple-count", "list-index"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython scans the tuple's fixed reference array and returns the first equality match.",
    gotchas: [
      "Missing values raise ValueError.",
      "Duplicate values return the first index.",
      "The tuple itself remains immutable.",
    ],
    defaultCode: `fields = ("name", "email", "role")\nprint(fields.index("role"))\n`,
  },
];
