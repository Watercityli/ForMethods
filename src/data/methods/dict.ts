import type { MethodEntry } from "./types";

export const dictMethods: MethodEntry[] = [
  {
    id: "dict-get",
    language: "python",
    category: "dict",
    name: "get",
    signature: "dict.get(key, default=None, /) -> object",
    summary:
      "Returns the value for key if present, otherwise default. Unlike d[key], a missing key is not an error and does not insert.",
    description:
      "Looks up a key without raising KeyError and allows a fallback value for missing entries.",
    keywords: ["lookup", "missing", "default", "key", "safe access"],
    aliases: ["safe get", "lookup"],
    relatedMethods: ["dict-setdefault", "dict-pop", "dict-items"],
    pythonVersion: "3.0+",
    notes: [
      "The method never inserts into the dictionary on a miss.",
      "Unlike direct indexing, get distinguishes missing data from stored None only when you pass a sentinel.",
      "Use d[key] when a missing key should be treated as an error; use get when absence is expected.",
    ],
    examples: [
      {
        label: "Read optional profile data",
        code: `user = {"name": "Eren", "username": "eren123"}\nemail = user.get("email", "Email not provided")\nprint(email)`,
        explanation:
          "Resolves a value or returns a fallback without throwing an exception.",
      },
      {
        label: "Missing vs None",
        code: `config = {"note": None}\nsentinel = object()\nprint(config.get("note", sentinel) is None)\nprint(config.get("missing", sentinel) is sentinel)`,
        explanation:
          "Shows how to differentiate a stored None value from a true missing key.",
      },
      {
        label: "Optional profile data",
        code: `user = {"name": "Eren", "age": 18}\nprint(user.get("email", "not provided"))`,
        explanation:
          "Safe lookup is useful when a field is optional and should not raise KeyError.",
      },
    ],
    mutates: false,
    complexity: {
      timeAverage: "O(1)",
      timeWorst: "O(n)",
      space: "O(1)",
    },
    cpythonInternals:
      "dict.get hashes the key and probes the dictionary's hash table. Average lookup is O(1); pathological hash collisions can degrade a lookup toward O(n). On a miss, the provided default is returned with no insertion — unlike setdefault, which would write. No dictionary entry or insertion-order state is added, and the mapping structure remains unchanged.",
    gotchas: [
      "get never inserts. Use setdefault or collections.defaultdict when you intend to populate missing keys.",
      "default is None if omitted, which collides with stored None values. Use a sentinel if you must distinguish missing vs None.",
      "d[key] raises KeyError on a miss; prefer it when the key is required.",
      "Passing a mutable default (e.g. []) is safe here because get does not retain it, unlike function defaults.",
    ],
    defaultCode: `user = {
    "name": "Eren",
    "username": "eren123",
}

print("name:", user.get("name"))
print("email:", user.get("email", "Email not provided"))
print("dictionary after lookup:", user)
`,
  },
  {
    id: "dict-keys",
    language: "python",
    category: "dict",
    name: "keys",
    signature: "dict.keys() -> dict_keys",
    summary: "Returns a dynamic view of a dictionary's keys.",
    description:
      "Provides an iterable view over keys without copying them into a list.",
    keywords: ["keys", "view", "iterate", "dictionary"],
    aliases: ["dictionary keys", "key view"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Read profile fields",
        code: `profile = {"name": "Ada", "role": "developer"}\nfor field in profile.keys():\n    print(field)`,
      },
    ],
    relatedMethods: ["dict-values", "dict-items", "dict-get"],
    mutates: false,
    complexity: { timeAverage: "O(1)", timeWorst: "O(1)", space: "O(1)" },
    cpythonInternals:
      "CPython creates a lightweight dict view object backed by the dictionary. The view reflects later changes rather than storing a copied key array.",
    gotchas: [
      "The view is dynamic.",
      "Changing dictionary size while iterating can raise RuntimeError.",
      "Use list(data.keys()) when a snapshot is required.",
    ],
    defaultCode: `profile = {"name": "Ada", "role": "developer"}\nprint("fields:", list(profile.keys()))\n`,
  },
  {
    id: "dict-values",
    language: "python",
    category: "dict",
    name: "values",
    signature: "dict.values() -> dict_values",
    summary: "Returns a dynamic view of a dictionary's values.",
    description:
      "Exposes values for iteration without constructing a separate list.",
    keywords: ["values", "view", "iterate", "dictionary"],
    aliases: ["dictionary values", "value view"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Review inventory counts",
        code: `inventory = {"pens": 4, "books": 2}\nfor quantity in inventory.values():\n    print(quantity)`,
      },
    ],
    relatedMethods: ["dict-keys", "dict-items"],
    mutates: false,
    complexity: { timeAverage: "O(1)", timeWorst: "O(1)", space: "O(1)" },
    cpythonInternals:
      "The returned view refers to the dictionary's internal values through the same hash-table-backed mapping and does not copy them.",
    gotchas: [
      "Values views are not sets and do not provide key-based lookup.",
      "The view changes as the dictionary changes.",
    ],
    defaultCode: `inventory = {"pens": 4, "books": 2}\nprint("quantities:", list(inventory.values()))\n`,
  },
  {
    id: "dict-items",
    language: "python",
    category: "dict",
    name: "items",
    signature: "dict.items() -> dict_items",
    summary: "Returns a dynamic view of a dictionary's key-value pairs.",
    description:
      "Provides iterable two-item tuples that are useful for unpacking while iterating.",
    keywords: ["pairs", "key value", "iterate", "unpack"],
    aliases: ["dictionary items", "entries"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Print product details",
        code: `product = {"name": "Laptop", "price": 50000, "stock": 12}\nfor key, value in product.items():\n    print(key, ":", value)`,
      },
    ],
    relatedMethods: ["dict-keys", "dict-values", "dict-update"],
    mutates: false,
    complexity: { timeAverage: "O(1)", timeWorst: "O(1)", space: "O(1)" },
    cpythonInternals:
      "A dict_items view reads key and value references from the hash table as it is iterated, avoiding an eager list allocation.",
    gotchas: [
      "Items are view entries, not a mutable list.",
      "Dictionary size should not change during iteration.",
    ],
    defaultCode: `product = {"name": "Laptop", "price": 50000, "stock": 12}\nfor key, value in product.items():\n    print(key, ":", value)\n`,
  },
  {
    id: "dict-update",
    language: "python",
    category: "dict",
    name: "update",
    signature: "dict.update([mapping_or_iterable], **kwargs) -> None",
    summary:
      "Adds entries from another mapping or iterable and overwrites matching keys.",
    description:
      "Mutates a dictionary by merging entries from a mapping, iterable of pairs, or keyword arguments.",
    keywords: ["merge", "assign", "overwrite", "mapping"],
    aliases: ["merge dictionary", "bulk assign"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Update a user profile",
        code: `user = {"name": "Eren", "age": 20}\nuser.update({"age": 21, "city": "Istanbul"})\nprint(user)`,
      },
    ],
    relatedMethods: ["dict-items", "dict-setdefault", "dict-copy"],
    mutates: true,
    complexity: {
      timeAverage: "O(k) amortized",
      timeWorst: "O(k × (n + k))",
      space: "O(n + k) on resize",
    },
    cpythonInternals:
      "CPython hashes each incoming key and inserts or replaces its entry in the dictionary's hash table while preserving insertion order for new keys.",
    gotchas: [
      "Existing values are overwritten.",
      "update returns None.",
      "An iterable must yield pairs such as tuples of length two.",
    ],
    defaultCode: `settings = {"theme": "dark", "font_size": 12}\nsettings.update({"font_size": 14}, language="en")\nprint(settings)\n`,
  },
  {
    id: "dict-setdefault",
    language: "python",
    category: "dict",
    name: "setdefault",
    signature: "dict.setdefault(key, default=None, /) -> object",
    summary:
      "Returns a key's value and inserts the default when the key is missing.",
    description:
      "Combines lookup with conditional insertion, unlike get which never changes the dictionary.",
    keywords: ["default", "insert", "missing", "grouping"],
    aliases: ["insert default", "lookup or create"],
    pythonVersion: "3.0+",
    notes: [
      "The default is inserted only on a miss.",
      "It is useful for building groups, though defaultdict is often clearer.",
    ],
    examples: [
      {
        label: "Group topics by language",
        code: `groups = {}\nfor language, topic in [("python", "list"), ("python", "dict")]:\n    groups.setdefault(language, []).append(topic)\nprint(groups)`,
      },
    ],
    relatedMethods: ["dict-get", "dict-update", "dict-pop"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "The key is hashed once for lookup; on a miss CPython creates an entry pointing at the supplied default object and updates the hash table.",
    gotchas: [
      "Unlike get, setdefault mutates on a miss.",
      "A mutable default expression is created before the call.",
      "Use setdefault for conditional insertion, not for ordinary reads.",
      "Use get when insertion is not intended.",
    ],
    defaultCode: `groups = {}\nfor language, topic in [("python", "list"), ("python", "dict")]:\n    groups.setdefault(language, []).append(topic)\nprint(groups)\n`,
  },
  {
    id: "dict-pop",
    language: "python",
    category: "dict",
    name: "pop",
    signature: "dict.pop(key[, default]) -> object",
    summary:
      "Removes and returns a value by key, optionally using a fallback when absent.",
    description:
      "Deletes one dictionary entry and returns its value, avoiding KeyError when a default is supplied.",
    keywords: ["remove", "delete", "return", "key"],
    aliases: ["remove dictionary key", "take key"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Remove a key safely",
        code: `data = {"draft": 2, "done": 5}\ncompleted = data.pop("done")\nprint(completed, data)\nprint(data.pop("missing", 0))`,
      },
    ],
    relatedMethods: ["dict-get", "dict-popitem", "dict-clear"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython hashes the key, removes the matching table entry, updates insertion-order bookkeeping, and returns the stored object reference.",
    gotchas: [
      "pop removes by key and returns the value; popitem removes the newest key-value pair.",
      "Without a default, a missing key raises KeyError.",
      "pop returns the removed value.",
      "The default is returned but not inserted.",
    ],
    defaultCode: `cache = {"page": "home"}\nprint(cache.pop("page"))\nprint(cache.pop("missing", "not cached"))\n`,
  },
  {
    id: "dict-popitem",
    language: "python",
    category: "dict",
    name: "popitem",
    signature: "dict.popitem() -> tuple",
    summary: "Removes and returns the last inserted key-value pair.",
    description:
      "Provides a LIFO operation over dictionary entries, raising KeyError when the dictionary is empty.",
    keywords: ["last", "entry", "remove", "LIFO"],
    aliases: ["remove last entry", "take entry"],
    pythonVersion: "3.7+",
    examples: [
      {
        label: "Consume entries",
        code: `tasks = {"first": 1, "second": 2}\nprint(tasks.popitem())\nprint(tasks)`,
      },
    ],
    relatedMethods: ["dict-pop", "dict-items", "dict-clear"],
    mutates: true,
    complexity: { timeAverage: "O(1)", timeWorst: "O(1)", space: "O(1)" },
    cpythonInternals:
      "Insertion-order bookkeeping lets CPython locate the newest live entry efficiently before unlinking it from the hash table.",
    gotchas: [
      "It removes the last inserted entry, not an arbitrary one on modern Python.",
      "Empty dictionaries raise KeyError.",
    ],
    defaultCode: `queue = {"a": 1, "b": 2}\nkey, value = queue.popitem()\nprint(key, value)\nprint(queue)\n`,
  },
  {
    id: "dict-clear",
    language: "python",
    category: "dict",
    name: "clear",
    signature: "dict.clear() -> None",
    summary: "Removes every entry from a dictionary in place.",
    description:
      "Empties the existing mapping object so aliases observe the same cleared dictionary.",
    keywords: ["empty", "reset", "delete all", "mapping"],
    aliases: ["empty dictionary", "reset mapping"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Clear shared mapping",
        code: `data = {"ready": True}\nalias = data\ndata.clear()\nprint(data, alias)`,
      },
    ],
    relatedMethods: ["dict-pop", "dict-popitem", "dict-copy"],
    mutates: true,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython releases references to all entries and resets the hash table while retaining the dictionary object.",
    gotchas: [
      "clear returns None.",
      "Rebinding data = {} does not clear aliases to the old dictionary.",
    ],
    defaultCode: `data = {"temporary": 1, "cached": 2}\ndata.clear()\nprint(data)\n`,
  },
  {
    id: "dict-copy",
    language: "python",
    category: "dict",
    name: "copy",
    signature: "dict.copy() -> dict",
    summary: "Returns a shallow copy of a dictionary.",
    description:
      "Creates a new mapping with the same key and value references as the original.",
    keywords: ["clone", "shallow copy", "duplicate", "mapping"],
    aliases: ["copy dictionary", "clone mapping"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Copy a mapping",
        code: `original = {"items": [1]}\nclone = original.copy()\nclone["items"].append(2)\nprint(original)\nprint(clone)`,
        explanation:
          "The outer dictionaries differ, but the nested list is shared.",
      },
    ],
    relatedMethods: ["dict-update", "dict-clear", "dict-get"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython allocates a new dictionary table and copies references to keys and values; nested objects are not recursively copied.",
    gotchas: [
      "copy is shallow.",
      "Changing a top-level key in the copy does not change the original.",
      "Nested mutable values remain shared.",
    ],
    defaultCode: `original = {"theme": "dark"}\nclone = original.copy()\nclone["theme"] = "light"\nprint(original)\nprint(clone)\n`,
  },
];
