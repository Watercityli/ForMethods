import type { MethodEntry } from "./types";

export const listMethods: MethodEntry[] = [
  {
    id: "list-append",
    language: "python",
    category: "list",
    name: "append",
    signature: "list.append(object, /) -> None",
    summary:
      "Pushes a single object onto the end of a list. Returns None because the list is mutated in place rather than copied.",
    description:
      "Adds one item to the tail of a list and mutates the original container in place.",
    keywords: ["add", "last", "push", "extend", "insert"],
    aliases: ["add to end", "push"],
    relatedMethods: ["list-extend", "list-insert", "list-pop"],
    pythonVersion: "3.0+",
    notes: [
      "The method mutates the list and returns None.",
      "Appending a list adds that list as one item, not its elements.",
      "A common use is building a result list gradually inside a loop.",
    ],
    examples: [
      {
        label: "Add a task",
        code: `tasks = ["Study Python", "Practice lists"]\ntasks.append("Build a project")\nprint(tasks)`,
        explanation: "append adds one new item to the end of a growing list.",
      },
      {
        label: "Nested list behavior",
        code: `nums = [1, 2]\nnums.append([3, 4])\nprint(nums)`,
        explanation: "The list is appended as one element, not flattened.",
      },
      {
        label: "Build results in a loop",
        code: `scores = [10, 12, 15]\ndoubled_scores = []\nfor score in scores:\n    doubled_scores.append(score * 2)\nprint(doubled_scores)`,
        explanation:
          "append is useful when each loop iteration produces one new result.",
      },
    ],
    mutates: true,
    complexity: {
      timeAverage: "O(1)",
      timeWorst: "O(n)",
      space: "O(n) on resize",
    },
    cpythonInternals:
      "CPython lists are over-allocated contiguous arrays of PyObject* pointers (ob_item) plus an allocated-capacity field. list_append checks whether the new size exceeds that capacity. On overflow, list_resize grows the buffer and may copy the pointer table. Amortized append is therefore O(1); a single resize is O(n) because pointers may need to move. The appended object is referenced by the list, but its payload is not copied — only the pointer is stored.",
    gotchas: [
      "append returns None. Writing xs = xs.append(x) silently replaces the list with None.",
      "append adds one item. Passing another list nests it; use extend or += to concatenate.",
      "Appending inside a loop that also resizes other views of the same list can surprise aliases — mutation is shared.",
      "Worst-case O(n) appears only on reallocation. Do not treat a single append as O(n) in complexity proofs.",
    ],
    defaultCode: `shopping_cart = ["Laptop", "Mouse"]

result = shopping_cart.append("Keyboard")

print("cart:", shopping_cart)
print("append returned:", result)

# append adds a list as one item
shopping_cart.append(["USB cable", "Charger"])
print("nested item:", shopping_cart)
`,
  },
  {
    id: "list-sort",
    language: "python",
    category: "list",
    name: "sort",
    signature: "list.sort(*, key=None, reverse=False) -> None",
    summary:
      "Sorts the existing list in place and returns None. Use key to choose what to sort by, or reverse=True for descending order.",
    description:
      "Reorders the items in a list using Timsort while mutating the original list object.",
    keywords: ["order", "ordered", "sorted", "key", "reverse"],
    aliases: ["order"],
    relatedMethods: ["list-reverse", "list-copy"],
    pythonVersion: "3.0+",
    notes: [
      "The method sorts in place and does not return a new list.",
      "A key function lets you sort by computed values without altering the original data.",
    ],
    examples: [
      {
        label: "Sort scores",
        code: `scores = [72, 95, 81, 68]\nscores.sort()\nprint(scores)`,
        explanation: "Sorts the list in ascending order in place.",
      },
      {
        label: "Custom sort key",
        code: `rows = [{"name": "zeta", "score": 10}, {"name": "alpha", "score": 10}, {"name": "mu", "score": 3}]\nrows.sort(key=lambda r: (-r["score"], r["name"]))\nprint(rows)`,
        explanation:
          "Sorts by a computed key while preserving a stable order within equal values.",
      },
    ],
    mutates: true,
    complexity: {
      timeAverage: "O(n log n)",
      timeWorst: "O(n log n)",
      space: "O(n)",
    },
    cpythonInternals:
      "CPython implements list.sort in listobject.c using an adaptive stable merge sort. It detects already ordered runs and merges them. A key function is evaluated once per element. The list is temporarily made to appear empty during sorting; inspecting or mutating it from a callback is unsupported. Merge storage can take O(n) additional references. The list identity is preserved, but in-place sorting does not mean constant auxiliary memory.",
    gotchas: [
      "sort returns None. Chainable expressions like data.sort().reverse() fail.",
      "Items must be mutually comparable (or the key must produce comparable values) or you get TypeError.",
      "Sorting a list of lists/dicts without a key compares elementwise and can raise or produce surprising order.",
      "Never mutate the list from a key function. CPython empties the list during sort to make this safer, but it is still undefined behavior for your program.",
      "Use sorted(xs) when you need a new list; list.sort when you own the container and want to avoid the extra allocation.",
    ],
    defaultCode: `rows = [
    {"name": "zeta", "score": 10},
    {"name": "alpha", "score": 10},
    {"name": "mu", "score": 3},
]

print("identity before:", id(rows))
rows.sort(key=lambda r: (-r["score"], r["name"]))
print("identity after:", id(rows))
print("stable by score then name:", rows)

mixed = [3, "2", 1]
try:
    mixed.sort()
except TypeError as exc:
    print("incomparable items:", type(exc).__name__, "-", exc)
`,
  },
  {
    id: "list-extend",
    language: "python",
    category: "list",
    name: "extend",
    signature: "list.extend(iterable, /) -> None",
    summary: "Adds each item from an iterable to the end of a list in place.",
    description:
      "Consumes an iterable and appends its items individually, unlike append which adds the iterable as one item.",
    keywords: ["add many", "concatenate", "merge", "iterable"],
    aliases: ["add items", "join lists"],
    pythonVersion: "3.0+",
    notes: [
      "The iterable is consumed once.",
      "Strings contribute one character per item.",
    ],
    examples: [
      {
        label: "Add search results",
        code: `results = ["python basics"]\nnew_results = ["lists", "dictionaries"]\nresults.extend(new_results)\nprint(results)`,
        explanation: "Each incoming item becomes an item in the original list.",
      },
    ],
    relatedMethods: ["list-append", "list-copy"],
    mutates: true,
    complexity: {
      timeAverage: "O(k) amortized",
      timeWorst: "O(n + k)",
      space: "O(n + k) on resize",
    },
    cpythonInternals:
      "CPython grows the list's dynamic array and stores references to the iterable's yielded objects. The list object is retained while its pointer array is expanded.",
    gotchas: [
      "extend returns None.",
      "append([3, 4]) adds one nested list, while extend([3, 4]) adds two items.",
      "A string is an iterable of characters; use append to add it as one item.",
      "The iterable may be a generator and can therefore have side effects while being consumed.",
    ],
    defaultCode: `shopping_cart = ["Laptop"]
more_items = ["Mouse", "Keyboard"]
shopping_cart.extend(more_items)
print(shopping_cart)

# Strings are iterables of characters
letters = []
letters.extend("Py")
print(letters)
`,
  },
  {
    id: "list-insert",
    language: "python",
    category: "list",
    name: "insert",
    signature: "list.insert(index, object, /) -> None",
    summary: "Inserts one object before a given list position.",
    description:
      "Moves later elements to make room for an item and mutates the original list.",
    keywords: ["position", "add", "index", "place"],
    aliases: ["insert item", "add at index"],
    pythonVersion: "3.0+",
    notes: [
      "An index larger than the list appends.",
      "Negative indexes are clamped near the beginning.",
    ],
    examples: [
      {
        label: "Insert a priority task",
        code: `tasks = ["Reply to email", "Write report"]\ntasks.insert(0, "Attend meeting")\nprint(tasks)`,
      },
    ],
    relatedMethods: ["list-append", "list-pop", "list-index"],
    mutates: true,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "Lists are dynamic arrays of object references, so insertion shifts the suffix of the pointer array to the right.",
    gotchas: [
      "insert returns None.",
      "Repeated inserts at the front can be quadratic.",
      "It inserts before the index rather than replacing the existing item.",
    ],
    defaultCode: `playlist = ["Second song", "Third song"]\nplaylist.insert(0, "Opening song")\nprint(playlist)\n`,
  },
  {
    id: "list-remove",
    language: "python",
    category: "list",
    name: "remove",
    signature: "list.remove(value, /) -> None",
    summary: "Removes the first matching value from a list.",
    description:
      "Searches from the left, deletes the first equal item, and raises ValueError when no match exists.",
    keywords: ["delete", "first match", "value", "remove item"],
    aliases: ["delete item", "remove value"],
    pythonVersion: "3.0+",
    notes: [
      "Comparison uses equality, not object identity.",
      "Only the first match is removed.",
    ],
    examples: [
      {
        label: "Remove a completed task",
        code: `tasks = ["study", "practice", "submit project"]\ntasks.remove("practice")\nprint(tasks)`,
      },
      {
        label: "Missing values raise",
        code: `items = ["draft", "published"]\ntry:\n    items.remove("archived")\nexcept ValueError as exc:\n    print(type(exc).__name__, "-", exc)`,
      },
    ],
    relatedMethods: ["list-pop", "list-index", "list-clear"],
    mutates: true,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython scans the contiguous pointer array and compares each object until a match is found, then shifts the remaining pointers left.",
    gotchas: [
      "remove deletes by value, not by index.",
      "Missing values raise ValueError.",
      "Use pop when you need the removed item or an index.",
      "Only the first equal value is removed.",
      "Do not mutate the list while iterating over it with a removal loop unless you understand the skipped indexes.",
    ],
    defaultCode: `tasks = ["study", "practice", "practice"]\nremoved = tasks.remove("practice")\nprint("returned:", removed)\nprint("remaining:", tasks)\n`,
  },
  {
    id: "list-pop",
    language: "python",
    category: "list",
    name: "pop",
    signature: "list.pop(index=-1, /) -> object",
    summary:
      "Removes and returns an item at an index, defaulting to the last item.",
    description:
      "Combines lookup and deletion, making it useful for stacks and indexed removal.",
    keywords: ["remove", "return", "stack", "last", "index"],
    aliases: ["take item", "remove and return"],
    pythonVersion: "3.0+",
    notes: [
      "pop() is a stack operation.",
      "Removing from the front shifts the remaining items.",
    ],
    examples: [
      {
        label: "Process the latest task",
        code: `tasks = ["write", "review", "submit"]\nlatest = tasks.pop()\nprint("processing:", latest)\nprint("remaining:", tasks)`,
      },
    ],
    relatedMethods: ["list-remove", "list-append", "list-insert"],
    mutates: true,
    complexity: {
      timeAverage: "O(1) at the end",
      timeWorst: "O(n) at the front",
      space: "O(1)",
    },
    cpythonInternals:
      "Removing the last pointer only shrinks the logical size; removing another position shifts later pointers left in the dynamic array.",
    gotchas: [
      "pop returns the removed value; remove returns None.",
      "Empty lists raise IndexError.",
      "pop(0) is costly for queues; use collections.deque for frequent front removals.",
      "The returned object is the removed value.",
    ],
    defaultCode: `shopping_cart = ["Laptop", "Mouse", "Keyboard"]\nremoved = shopping_cart.pop()\nprint("removed:", removed)\nprint("cart:", shopping_cart)\n`,
  },
  {
    id: "list-clear",
    language: "python",
    category: "list",
    name: "clear",
    signature: "list.clear() -> None",
    summary: "Removes all items from a list in place.",
    description:
      "Empties the existing list object so aliases to that object observe the change.",
    keywords: ["empty", "delete all", "reset", "remove all"],
    aliases: ["empty list", "reset list"],
    pythonVersion: "3.3+",
    notes: [
      "clear preserves the list object.",
      "Assignment to [] instead rebinds one name.",
    ],
    examples: [
      {
        label: "Clear shared state",
        code: `items = [1, 2]\nalias = items\nitems.clear()\nprint(items, alias)`,
      },
    ],
    relatedMethods: ["list-pop", "list-copy"],
    mutates: true,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython decrements references for the stored pointers and resets the list size while keeping the list object itself available to aliases.",
    gotchas: [
      "clear returns None.",
      "Use items = [] when rebinding is what you want.",
      "Other references to the same list see it become empty.",
    ],
    defaultCode: `items = ["temporary", "values"]\nitems.clear()\nprint(items)\n`,
  },
  {
    id: "list-index",
    language: "python",
    category: "list",
    name: "index",
    signature: "list.index(value, start=0, stop=sys.maxsize, /) -> int",
    summary: "Returns the index of the first matching value in a list.",
    description:
      "Performs a left-to-right equality search and can restrict the search to a slice-like range.",
    keywords: ["find", "position", "search", "first match"],
    aliases: ["find index", "locate item"],
    pythonVersion: "3.0+",
    notes: [
      "The returned position is relative to the original list.",
      "start and stop use normal slice-bound conventions.",
    ],
    examples: [
      {
        label: "Find a position",
        code: `items = ["low", "medium", "high"]\nprint(items.index("high"))`,
      },
    ],
    relatedMethods: ["list-count", "list-remove", "list-insert"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "The implementation scans the list's pointer array and applies rich equality until the first match is found.",
    gotchas: [
      "Missing values raise ValueError.",
      "Duplicate values return the first position.",
      "Use a membership test when you only need to know whether a value exists.",
    ],
    defaultCode: `items = ["draft", "review", "published"]\nprint(items.index("review"))\n`,
  },
  {
    id: "list-count",
    language: "python",
    category: "list",
    name: "count",
    signature: "list.count(value, /) -> int",
    summary: "Counts how many list items compare equal to a value.",
    description:
      "Scans the complete list and returns the number of matching items without changing the list.",
    keywords: ["frequency", "occurrences", "duplicate", "count"],
    aliases: ["count items", "frequency"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Count duplicates",
        code: `votes = ["yes", "no", "yes"]\nprint(votes.count("yes"))`,
      },
    ],
    relatedMethods: ["list-index", "list-remove"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython visits every pointer and performs equality comparisons, because a list does not maintain a separate frequency index.",
    gotchas: [
      "count scans the whole list even after finding matches.",
      "Equality can execute custom code for user-defined objects.",
    ],
    defaultCode: `values = [1, 2, 1, 3, 1]\nprint(values.count(1))\n`,
  },
  {
    id: "list-reverse",
    language: "python",
    category: "list",
    name: "reverse",
    signature: "list.reverse() -> None",
    summary: "Reverses a list in place.",
    description:
      "Swaps the list's element references from both ends toward the center and returns None.",
    keywords: ["backwards", "reverse order", "in place"],
    aliases: ["reverse list", "backwards"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Reverse in place",
        code: `items = [1, 2, 3]\nitems.reverse()\nprint(items)`,
      },
    ],
    relatedMethods: ["list-sort", "list-copy"],
    mutates: true,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "The pointer array is swapped symmetrically; no element objects are copied.",
    gotchas: [
      "reverse returns None.",
      "Use reversed(items) when you need an iterator without changing the list.",
    ],
    defaultCode: `items = ["first", "second", "third"]\nitems.reverse()\nprint(items)\n`,
  },
  {
    id: "list-copy",
    language: "python",
    category: "list",
    name: "copy",
    signature: "list.copy() -> list",
    summary: "Returns a shallow copy of a list.",
    description:
      "Creates a new list object containing the same item references as the original.",
    keywords: ["clone", "shallow copy", "duplicate", "new list"],
    aliases: ["copy list", "clone list"],
    pythonVersion: "3.3+",
    examples: [
      {
        label: "Copy the container",
        code: `original = [[1], [2]]\nclone = original.copy()\nclone[0].append(9)\nprint(original)\nprint(clone)`,
        explanation: "The outer list is new, but nested lists are shared.",
      },
    ],
    relatedMethods: ["list-clear", "list-sort", "list-reverse"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython allocates a new list pointer array and increments references to the existing elements; nested objects are not recursively copied.",
    gotchas: [
      "copy is shallow.",
      "Use copy.deepcopy for recursive copying when appropriate.",
      "Changing the new list's structure does not change the original list.",
    ],
    defaultCode: `original = [1, 2, 3]\nclone = original.copy()\nclone.append(4)\nprint(original)\nprint(clone)\n`,
  },
];
