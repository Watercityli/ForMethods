import type { MethodEntry } from "./types";

export const setMethods: MethodEntry[] = [
  {
    id: "set-add",
    language: "python",
    category: "set",
    name: "add",
    signature: "set.add(element, /) -> None",
    summary: "Adds an element to a set if it is not already present.",
    description:
      "Mutates a set with one hashable element; adding an existing element has no visible effect.",
    keywords: ["insert", "unique", "membership", "collection"],
    aliases: ["add to set", "insert element"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Collect unique tags",
        code: `tags = {"python"}\ntags.add("sets")\ntags.add("python")\nprint(tags)`,
      },
    ],
    relatedMethods: ["set-update", "set-remove", "set-discard"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython hashes the element and inserts it into the set's open-addressed hash table when no equal entry exists.",
    gotchas: [
      "Elements must be hashable.",
      "Sets do not preserve a meaningful positional order.",
      "add returns None.",
    ],
    defaultCode: `seen = set()\nfor word in ["python", "set", "python"]:\n    seen.add(word)\nprint(seen)\n`,
  },
  {
    id: "set-remove",
    language: "python",
    category: "set",
    name: "remove",
    signature: "set.remove(element, /) -> None",
    summary:
      "Removes an element from a set and raises KeyError if it is absent.",
    description:
      "Mutates a set while making a missing-element mistake explicit.",
    keywords: ["delete", "membership", "remove", "key error"],
    aliases: ["remove from set", "delete set item"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Revoke a permission",
        code: `permissions = {"read", "write"}\npermissions.remove("write")\nprint(permissions)`,
      },
    ],
    relatedMethods: ["set-discard", "set-pop", "set-add"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython hashes the element, locates its table slot, and marks the entry deleted so future probes remain correct.",
    gotchas: [
      "remove deletes by value, not by position.",
      "Missing elements raise KeyError.",
      "Use discard when absence is normal.",
      "remove returns None.",
    ],
    defaultCode: `active = {"alice", "bob"}\nactive.remove("bob")\nprint(active)\n`,
  },
  {
    id: "set-discard",
    language: "python",
    category: "set",
    name: "discard",
    signature: "set.discard(element, /) -> None",
    summary: "Removes an element from a set without raising when it is absent.",
    description: "Provides idempotent removal for set membership cleanup.",
    keywords: ["delete safely", "optional", "membership", "remove"],
    aliases: ["safe remove from set"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Remove an optional tag",
        code: `tags = {"python", "ai", "web"}\ntags.discard("javascript")\nprint(tags)`,
      },
    ],
    relatedMethods: ["set-remove", "set-add", "set-clear"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "The hash-table lookup is the same as remove, but a missing slot simply leaves the set unchanged.",
    gotchas: [
      "discard silently ignores missing elements, unlike remove.",
      "It returns None rather than a success boolean.",
      "Use discard for cleanup code that should be safe to repeat.",
    ],
    defaultCode: `options = {"fast"}\noptions.discard("safe")\nprint(options)\n`,
  },
  {
    id: "set-pop",
    language: "python",
    category: "set",
    name: "pop",
    signature: "set.pop() -> object",
    summary: "Removes and returns an arbitrary set element.",
    description:
      "Consumes one element from a set when no particular element is required.",
    keywords: ["remove", "return", "consume", "arbitrary"],
    aliases: ["take set item"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Process one pending item",
        code: `pending = {"email", "report"}\nitem = pending.pop()\nprint("processing:", item)\nprint("left:", pending)`,
      },
    ],
    relatedMethods: ["set-remove", "set-clear"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython searches for a live table entry, removes it, and returns the stored object reference.",
    gotchas: [
      "The chosen element is not a reliable ordering mechanism.",
      "Empty sets raise KeyError.",
    ],
    defaultCode: `items = {"red", "green"}\nprint(items.pop())\nprint(items)\n`,
  },
  {
    id: "set-clear",
    language: "python",
    category: "set",
    name: "clear",
    signature: "set.clear() -> None",
    summary: "Removes all elements from a set in place.",
    description:
      "Empties the existing set object so aliases see the same mutation.",
    keywords: ["empty", "reset", "delete all"],
    aliases: ["empty set", "reset set"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Clear shared state",
        code: `values = {1, 2}\nalias = values\nvalues.clear()\nprint(values, alias)`,
      },
    ],
    relatedMethods: ["set-pop", "set-copy"],
    mutates: true,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython releases references to table entries and resets the set while retaining the set object.",
    gotchas: [
      "clear returns None.",
      "Rebinding values = set() does not clear aliases.",
    ],
    defaultCode: `cache = {"a", "b"}\ncache.clear()\nprint(cache)\n`,
  },
  {
    id: "set-copy",
    language: "python",
    category: "set",
    name: "copy",
    signature: "set.copy() -> set",
    summary: "Returns a shallow copy of a set.",
    description:
      "Creates an independent set container containing the same immutable or referenced elements.",
    keywords: ["clone", "duplicate", "shallow copy"],
    aliases: ["copy set", "clone set"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Copy before changing",
        code: `original = {"a", "b"}\nclone = original.copy()\nclone.add("c")\nprint(original, clone)`,
      },
    ],
    relatedMethods: ["set-clear", "set-update", "set-union"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython allocates a new hash table and reuses references to the existing elements.",
    gotchas: [
      "The elements themselves are not recursively copied.",
      "Changing membership in the copy does not change the original.",
    ],
    defaultCode: `original = {1, 2}\nclone = original.copy()\nclone.add(3)\nprint(original)\nprint(clone)\n`,
  },
  {
    id: "set-update",
    language: "python",
    category: "set",
    name: "update",
    signature: "set.update(*others) -> None",
    summary: "Adds all elements from one or more iterables to a set in place.",
    description: "Mutates a set with the union of incoming iterables.",
    keywords: ["merge", "union", "add many", "iterable"],
    aliases: ["merge sets", "add set values"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Merge user interests",
        code: `interests = {"python"}\nnew_interests = ["data", "web"]\ninterests.update(new_interests)\nprint(interests)`,
      },
    ],
    relatedMethods: ["set-add", "set-union", "set-intersection"],
    mutates: true,
    complexity: {
      timeAverage: "O(k) amortized",
      timeWorst: "O(k × (n + k))",
      space: "O(n + k) on resize",
    },
    cpythonInternals:
      "Each incoming hashable element is inserted into the destination hash table; duplicates are ignored.",
    gotchas: [
      "Each iterable is consumed.",
      "Strings add individual characters unless wrapped as one item.",
      "update returns None.",
    ],
    defaultCode: `features = {"lists"}\nfeatures.update({"dicts", "sets"})\nprint(features)\n`,
  },
  {
    id: "set-union",
    language: "python",
    category: "set",
    name: "union",
    signature: "set.union(*others) -> set",
    summary: "Returns a new set containing elements from all operands.",
    description:
      "Computes a non-mutating union and leaves the original set unchanged.",
    keywords: ["combine", "merge", "all elements", "union"],
    aliases: ["combine sets", "merge without mutation"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Combine course topics",
        code: `beginner = {"variables", "lists"}\nadvanced = {"sets", "dictionaries"}\nall_topics = beginner.union(advanced)\nprint(all_topics)\nprint("beginner topics:", beginner)`,
      },
    ],
    relatedMethods: ["set-update", "set-intersection", "set-difference"],
    mutates: false,
    complexity: {
      timeAverage: "O(n + m)",
      timeWorst: "O((n + m)²)",
      space: "O(n + m)",
    },
    cpythonInternals:
      "CPython allocates a result table and inserts unique entries from each operand using hash lookups.",
    gotchas: [
      "union returns a new set and leaves both operands unchanged.",
      "Use update when mutation is intended.",
      "Operands can be other iterables, not only sets.",
    ],
    defaultCode: `a = {"list", "dict"}\nb = {"set", "tuple"}\nprint(a.union(b))\nprint(a)\n`,
  },
  {
    id: "set-intersection",
    language: "python",
    category: "set",
    name: "intersection",
    signature: "set.intersection(*others) -> set",
    summary: "Returns a new set containing elements common to all operands.",
    description: "Computes overlap without modifying the source set.",
    keywords: ["common elements", "overlap", "shared", "intersection"],
    aliases: ["common set values", "set overlap"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Find common students",
        code: `python_students = {"Ali", "Ayse", "Mehmet"}\nai_students = {"Ayse", "Mehmet", "Zeynep"}\ncommon_students = python_students.intersection(ai_students)\nprint(common_students)`,
      },
    ],
    relatedMethods: ["set-union", "set-difference", "set-issubset"],
    mutates: false,
    complexity: {
      timeAverage: "O(min(n, m))",
      timeWorst: "O(n * m)",
      space: "O(min(n, m))",
    },
    cpythonInternals:
      "CPython probes the smaller operand's entries against the other hash tables and stores matches in a new result set.",
    gotchas: [
      "intersection is non-mutating; use update when you want to change the existing set.",
      "An empty result is a valid set, not None.",
      "The result contains only values shared by every operand.",
    ],
    defaultCode: `required = {"python", "sql"}\nlearned = {"python", "html"}\nprint(required.intersection(learned))\n`,
  },
  {
    id: "set-difference",
    language: "python",
    category: "set",
    name: "difference",
    signature: "set.difference(*others) -> set",
    summary:
      "Returns a new set containing elements not found in the other operands.",
    description:
      "Computes one-sided membership difference without mutating the source.",
    keywords: ["remove", "unique", "exclude", "difference"],
    aliases: ["set minus", "exclude values"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Find unfinished tasks",
        code: `all_tasks = {"read", "write", "test"}\ndone = {"read"}\nremaining = all_tasks.difference(done)\nprint(remaining)`,
      },
    ],
    relatedMethods: ["set-update", "set-intersection", "set-union"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n * m)", space: "O(n)" },
    cpythonInternals:
      "CPython copies candidates into a result table and removes entries found in the other operands through hash lookups.",
    gotchas: [
      "difference is directional: a.difference(b) is not the same as b.difference(a).",
      "Use difference_update for in-place removal.",
    ],
    defaultCode: `available = {"a", "b", "c"}\nused = {"b"}\nprint(available.difference(used))\n`,
  },
  {
    id: "set-issubset",
    language: "python",
    category: "set",
    name: "issubset",
    signature: "set.issubset(other) -> bool",
    summary:
      "Checks whether every element of a set is contained in another iterable.",
    description:
      "Tests containment of the complete left-hand set without creating a result set.",
    keywords: ["subset", "contains", "membership", "included"],
    aliases: ["is subset", "contained set"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Check required permissions",
        code: `required = {"read", "write"}\ngranted = {"read", "write", "admin"}\nprint(required.issubset(granted))`,
      },
    ],
    relatedMethods: ["set-issuperset", "set-intersection", "set-isdisjoint"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n * m)", space: "O(1)" },
    cpythonInternals:
      "CPython checks each candidate against the other operand's hash table, often stopping early on a missing element.",
    gotchas: [
      "An empty set is a subset of every set.",
      "The method returns a boolean and does not mutate either operand.",
    ],
    defaultCode: `required = {"read"}\npermissions = {"read", "write"}\nprint(required.issubset(permissions))\n`,
  },
  {
    id: "set-issuperset",
    language: "python",
    category: "set",
    name: "issuperset",
    signature: "set.issuperset(other) -> bool",
    summary: "Checks whether a set contains every element of another iterable.",
    description:
      "Tests the inverse relationship of issubset without changing either operand.",
    keywords: ["superset", "contains", "membership", "permissions"],
    aliases: ["is superset", "contains set"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Check granted permissions",
        code: `granted = {"read", "write", "admin"}\nrequired = {"read", "write"}\nprint(granted.issuperset(required))`,
      },
    ],
    relatedMethods: ["set-issubset", "set-isdisjoint"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n * m)", space: "O(1)" },
    cpythonInternals:
      "CPython probes each element from the other operand against the receiver's hash table.",
    gotchas: [
      "issuperset is the reverse perspective of issubset.",
      "It returns a boolean, not the contained elements.",
    ],
    defaultCode: `available = {"read", "write", "admin"}\nneeded = {"read"}\nprint(available.issuperset(needed))\n`,
  },
  {
    id: "set-isdisjoint",
    language: "python",
    category: "set",
    name: "isdisjoint",
    signature: "set.isdisjoint(other) -> bool",
    summary: "Checks whether two collections have no elements in common.",
    description:
      "Returns True when the intersection is empty, often without building that intersection.",
    keywords: ["no overlap", "disjoint", "common elements", "collision"],
    aliases: ["no shared values", "disjoint sets"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Check for conflicts",
        code: `reserved = {"admin", "root"}\nrequested = {"guest"}\nprint(reserved.isdisjoint(requested))`,
      },
    ],
    relatedMethods: ["set-intersection", "set-issubset"],
    mutates: false,
    complexity: {
      timeAverage: "O(min(n, m))",
      timeWorst: "O(n * m)",
      space: "O(1)",
    },
    cpythonInternals:
      "CPython performs membership probes and can stop as soon as a shared element is found.",
    gotchas: [
      "It accepts any iterable.",
      "True means no overlap, not that both sets are empty.",
    ],
    defaultCode: `blocked = {"admin", "root"}\nrequested = {"guest"}\nprint(blocked.isdisjoint(requested))\n`,
  },
];
