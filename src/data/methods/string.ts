import type { MethodEntry } from "./types";

export const stringMethods: MethodEntry[] = [
  {
    id: "str-split",
    language: "python",
    category: "str",
    name: "split",
    signature: "str.split(sep=None, maxsplit=-1) -> list[str]",
    summary:
      "Splits a string into a new list of substrings. With sep=None, splits on arbitrary whitespace and discards empties; with an explicit sep, delimiters are kept as empty fields.",
    description:
      "Splits a string into substrings using whitespace or a specified separator and returns a new list.",
    keywords: ["delimiter", "tokenize", "partition", "whitespace", "separator"],
    aliases: ["tokenize", "break apart"],
    relatedMethods: [
      "str-rsplit",
      "str-partition",
      "str-join",
      "str-splitlines",
    ],
    pythonVersion: "3.0+",
    notes: [
      "Whitespace splitting ignores repeated separators and leading/trailing whitespace.",
      "Explicit separators keep empty fields, so delimiters are represented in the result.",
    ],
    examples: [
      {
        label: "Split a message into words",
        code: `message = "Python is easy to learn"\nwords = message.split()\nprint(words)`,
        explanation: "Splits on any run of whitespace and drops empty pieces.",
      },
      {
        label: "Read comma-separated values",
        code: `line = "Ada,Python,20"\nname, language, age = line.split(",")\nprint(name, language, age)`,
        explanation:
          "Uses a literal separator and optionally limits the number of splits.",
      },
    ],
    mutates: false,
    complexity: {
      timeAverage: "O(n)",
      timeWorst: "O(n)",
      space: "O(n)",
    },
    cpythonInternals:
      "str.split uses CPython's Unicode splitting routines selected for the separator form. The implementation scans the immutable Unicode representation, identifies boundaries, and creates the result list and substring objects. sep=None uses a Unicode whitespace predicate and collapses consecutive whitespace, never returning leading/trailing empties. An explicit sep performs literal separator matching. maxsplit stops after N cuts and leaves the remainder unsplit. The original str is immutable; nothing in its data is rewritten.",
    gotchas: [
      "\"a  b\".split() -> ['a', 'b'] but \"a  b\".split(' ') -> ['a', '', 'b']. Whitespace mode is not the same as sep=' '.",
      "\"\".split() is [] but \"\".split(',') is ['']. Empty-string edge cases depend on sep.",
      "split(sep='') raises ValueError; an empty separator is illegal.",
      "str are immutable. split allocates a new list and result strings; it cannot mutate the source.",
      "For a single left/right cut, partition / rpartition avoids building a full list.",
      "split returns a list; join performs the opposite style of operation by building one string.",
    ],
    defaultCode: `message = "Python is easy to learn"
words = message.split()
print("words:", words)

line = "Ada,Python,20"
name, language, age = line.split(",")
print("name:", name)
print("language:", language)
print("age:", age)
`,
  },
  {
    id: "str-strip",
    language: "python",
    category: "str",
    name: "strip",
    signature: "str.strip(chars=None, /) -> str",
    summary:
      "Returns a string with leading and trailing whitespace or selected characters removed.",
    description:
      "Removes characters from both ends of an immutable string without changing the original.",
    keywords: ["trim", "whitespace", "clean", "edges"],
    aliases: ["trim string", "remove spaces"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Clean user input",
        code: `username = "   eren123   "\nusername = username.strip()\nprint(username)`,
      },
    ],
    relatedMethods: ["str-lstrip", "str-rstrip", "str-replace"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "Strings are immutable Unicode objects, so CPython scans the edges and returns a new string object when trimming is needed.",
    gotchas: [
      "chars is a set of characters, not a substring.",
      "strip does not alter the original string.",
    ],
    defaultCode: `value = "  hello world \\n"\nprint(repr(value.strip()))\n`,
  },
  {
    id: "str-lstrip",
    language: "python",
    category: "str",
    name: "lstrip",
    signature: "str.lstrip(chars=None, /) -> str",
    summary:
      "Returns a string with leading whitespace or selected characters removed.",
    description: "Trims only the left edge of an immutable string.",
    keywords: ["trim left", "leading whitespace", "clean"],
    aliases: ["left trim", "remove leading spaces"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Clean a pasted line",
        code: `line = "   Python code"\nprint(repr(line.lstrip()))`,
      },
    ],
    relatedMethods: ["str-strip", "str-rstrip"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython scans Unicode code points from the left edge and creates an immutable result representing the remaining text.",
    gotchas: [
      "chars describes individual removable characters, not a prefix string.",
    ],
    defaultCode: `line = "   content"\nprint(line.lstrip())\n`,
  },
  {
    id: "str-rstrip",
    language: "python",
    category: "str",
    name: "rstrip",
    signature: "str.rstrip(chars=None, /) -> str",
    summary:
      "Returns a string with trailing whitespace or selected characters removed.",
    description: "Trims only the right edge of an immutable string.",
    keywords: ["trim right", "trailing whitespace", "clean"],
    aliases: ["right trim", "remove trailing spaces"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Clean a line ending",
        code: `line = "record\\n"\nclean_line = line.rstrip()\nprint(repr(clean_line))`,
      },
    ],
    relatedMethods: ["str-strip", "str-lstrip"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython scans from the right edge of the Unicode buffer and returns an immutable string containing the retained range.",
    gotchas: [
      "rstrip() removes whitespace, not an arbitrary suffix; use removeprefix or removesuffix for exact text.",
    ],
    defaultCode: `line = "record   "\nprint(repr(line.rstrip()))\n`,
  },
  {
    id: "str-lower",
    language: "python",
    category: "str",
    name: "lower",
    signature: "str.lower() -> str",
    summary: "Returns a lowercase copy of a string.",
    description:
      "Performs Unicode-aware lowercase conversion while leaving the original immutable string unchanged.",
    keywords: ["case", "normalize", "lowercase", "text"],
    aliases: ["lowercase text", "case normalize"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Normalize a username",
        code: `username = "EREN123"\nprint(username.lower())`,
      },
    ],
    relatedMethods: ["str-upper", "str-title"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "Unicode case mapping may produce a new string and can change length for some characters; the source object remains immutable.",
    gotchas: [
      "lower is not always enough for caseless comparison; casefold is designed for that purpose.",
      "It does not mutate the string.",
    ],
    defaultCode: `text = "PyThOn"\nprint(text.lower())\n`,
  },
  {
    id: "str-upper",
    language: "python",
    category: "str",
    name: "upper",
    signature: "str.upper() -> str",
    summary: "Returns an uppercase copy of a string.",
    description:
      "Performs Unicode-aware uppercase conversion on an immutable string.",
    keywords: ["case", "uppercase", "normalize", "text"],
    aliases: ["uppercase text", "make uppercase"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Format a status label",
        code: `status = "ready"\nprint(status.upper())`,
      },
    ],
    relatedMethods: ["str-lower", "str-title"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython applies Unicode uppercase mappings and returns a new immutable string when the content changes.",
    gotchas: [
      "upper is presentation-oriented, not a complete locale-aware formatting system.",
    ],
    defaultCode: `status = "ready"\nprint(status.upper())\n`,
  },
  {
    id: "str-title",
    language: "python",
    category: "str",
    name: "title",
    signature: "str.title() -> str",
    summary:
      "Returns a title-cased copy with word-initial characters uppercase.",
    description: "Applies Unicode title casing based on word boundaries.",
    keywords: ["title case", "capitalize", "format", "heading"],
    aliases: ["title case", "format title"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Format a label",
        code: `label = "python method atlas"\nprint(label.title())`,
      },
    ],
    relatedMethods: ["str-capitalize", "str-upper", "str-lower"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "The Unicode implementation scans code points and applies title-case mappings into a new immutable string.",
    gotchas: [
      "Apostrophes can produce surprising word boundaries, such as O'Neil becoming O'Neil-like casing.",
    ],
    defaultCode: `text = "python method atlas"\nprint(text.title())\n`,
  },
  {
    id: "str-capitalize",
    language: "python",
    category: "str",
    name: "capitalize",
    signature: "str.capitalize() -> str",
    summary:
      "Returns a string with the first character capitalized and the remaining characters lowercased.",
    description:
      "Applies a simple first-character capitalization rule to an immutable string.",
    keywords: ["first letter", "capitalize", "sentence case", "format"],
    aliases: ["capitalize text", "sentence case"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Capitalize a sentence",
        code: `message = "hello WORLD"\nprint(message.capitalize())`,
      },
    ],
    relatedMethods: ["str-title", "str-upper", "str-lower"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython builds a new Unicode result after applying the first-character and remaining-character case mappings.",
    gotchas: [
      "The rest of the string is lowercased, which may not preserve intentional capitalization.",
    ],
    defaultCode: `message = "hello python"\nprint(message.capitalize())\n`,
  },
  {
    id: "str-replace",
    language: "python",
    category: "str",
    name: "replace",
    signature: "str.replace(old, new, count=-1, /) -> str",
    summary:
      "Returns a string with occurrences of one substring replaced by another.",
    description:
      "Performs literal, non-overlapping substring replacement on an immutable string.",
    keywords: ["substitute", "change text", "replacement", "literal"],
    aliases: ["replace text", "substitute string"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Update a message",
        code: `message = "I like Java"\nmessage = message.replace("Java", "Python")\nprint(message)`,
      },
    ],
    relatedMethods: ["str-find", "str-count", "str-split"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "Because strings are immutable, CPython searches the Unicode buffer and, when replacement is needed, builds a result from copied and replacement segments. If no replacement is needed, it may return the original string object.",
    gotchas: [
      "replace is literal and not a regular-expression operation.",
      "It returns a new string because strings are immutable.",
      "count limits replacements, not the number of characters examined.",
      "Replacing with an empty string removes matches.",
    ],
    defaultCode: `text = "one two two"\nprint(text.replace("two", "2"))\n`,
  },
  {
    id: "str-find",
    language: "python",
    category: "str",
    name: "find",
    signature: "str.find(sub[, start[, end]]) -> int",
    summary: "Returns the first index of a substring, or -1 when it is absent.",
    description:
      "Searches a string within optional bounds without raising an exception for a miss.",
    keywords: ["substring", "search", "position", "index"],
    aliases: ["find substring", "search text"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Search a message",
        code: `message = "Learn Python with practice"\nprint(message.find("Python"))\nprint(message.find("Ruby"))`,
      },
    ],
    relatedMethods: ["str-index", "str-count"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython uses optimized Unicode substring search routines over the immutable representation and returns an integer offset.",
    gotchas: [
      "-1 is a valid integer result to handle, not an exception.",
      "find returns a position, not the matching text.",
      "Use index when a missing substring should be an error.",
    ],
    defaultCode: `text = "python methods"\nposition = text.find("methods")\nprint(position)\n`,
  },
  {
    id: "str-index",
    language: "python",
    category: "str",
    name: "index",
    signature: "str.index(sub[, start[, end]]) -> int",
    summary:
      "Returns the first substring index and raises ValueError when it is absent.",
    description: "Like find, but makes a missing substring an explicit error.",
    keywords: ["substring", "search", "position", "error"],
    aliases: ["find required substring", "substring index"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Require a marker",
        code: `line = "name: Ada"\ncolon = line.index(":")\nprint(line[colon + 1:].strip())`,
      },
    ],
    relatedMethods: ["str-find", "str-partition"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "The same optimized Unicode search machinery used for substring lookup produces an offset or signals a missing match.",
    gotchas: [
      "Missing substrings raise ValueError.",
      "index returns the first match, just like find, but uses an exception for absence.",
      "Use find when a missing match is expected and should not raise.",
    ],
    defaultCode: `text = "key=value"\nprint(text.index("="))\n`,
  },
  {
    id: "str-count",
    language: "python",
    category: "str",
    name: "count",
    signature: "str.count(sub[, start[, end]]) -> int",
    summary: "Counts non-overlapping occurrences of a substring.",
    description:
      "Scans optional bounds and counts literal, non-overlapping matches without changing the string.",
    keywords: ["frequency", "occurrences", "substring", "count"],
    aliases: ["count substring", "text frequency"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Count a token",
        code: `text = "ha ha ha"\nprint(text.count("ha"))`,
      },
    ],
    relatedMethods: ["str-find", "str-replace"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(1)" },
    cpythonInternals:
      "CPython scans the Unicode buffer with optimized search logic and increments a count after each non-overlapping match.",
    gotchas: [
      "Matches do not overlap.",
      "An empty substring has special boundary-counting behavior.",
    ],
    defaultCode: `text = "banana"\nprint(text.count("an"))\n`,
  },
  {
    id: "str-startswith",
    language: "python",
    category: "str",
    name: "startswith",
    signature: "str.startswith(prefix[, start[, end]]) -> bool",
    summary: "Checks whether a string begins with a prefix.",
    description:
      "Returns a boolean for a literal prefix test, optionally within string bounds.",
    keywords: ["prefix", "check", "validation", "beginning"],
    aliases: ["starts with", "prefix check"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Check a prefix",
        code: `filename = "report.csv"\nprint(filename.startswith("report"))`,
      },
    ],
    relatedMethods: ["str-endswith", "str-find", "str-strip"],
    mutates: false,
    complexity: { timeAverage: "O(k)", timeWorst: "O(k)", space: "O(1)" },
    cpythonInternals:
      "CPython compares the candidate prefix against the relevant Unicode range without modifying the source object.",
    gotchas: [
      "A tuple of prefixes is supported.",
      "This is literal matching, not a regular expression.",
    ],
    defaultCode: `path = "src/data.py"\nprint(path.startswith("src/"))\n`,
  },
  {
    id: "str-endswith",
    language: "python",
    category: "str",
    name: "endswith",
    signature: "str.endswith(suffix[, start[, end]]) -> bool",
    summary: "Checks whether a string ends with a suffix.",
    description:
      "Returns a boolean for a literal suffix test, optionally within string bounds.",
    keywords: ["suffix", "extension", "check", "ending"],
    aliases: ["ends with", "suffix check"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Check a file type",
        code: `filename = "report.csv"\nprint(filename.endswith(".csv"))`,
      },
    ],
    relatedMethods: ["str-startswith", "str-find", "str-strip"],
    mutates: false,
    complexity: { timeAverage: "O(k)", timeWorst: "O(k)", space: "O(1)" },
    cpythonInternals:
      "CPython compares the suffix with the selected Unicode range and returns a boolean without changing the immutable string.",
    gotchas: [
      "A tuple of suffixes is supported.",
      "The check is case-sensitive unless you normalize first.",
    ],
    defaultCode: `filename = "notes.txt"\nprint(filename.endswith((".md", ".txt")))\n`,
  },
  {
    id: "str-join",
    language: "python",
    category: "str",
    name: "join",
    signature: "str.join(iterable) -> str",
    summary:
      "Combines iterable items into one string using the receiver as a separator.",
    description:
      "Builds a new string from string items and inserts the separator between adjacent items.",
    keywords: ["combine", "concatenate", "separator", "list to string"],
    aliases: ["join strings", "combine text"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Build a sentence",
        code: `words = ["Python", "is", "fun"]\nsentence = " ".join(words)\nprint(sentence)`,
      },
    ],
    relatedMethods: ["str-split", "str-partition", "str-replace"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython computes the final size and allocates one Unicode result, avoiding repeated intermediate strings from chained concatenation.",
    gotchas: [
      "Every item must be a string.",
      "The separator belongs between items, not at the ends.",
      "Calling join on the separator is the usual direction: ','.join(values).",
    ],
    defaultCode: `username_parts = ["eren", "python"]\nusername = "_".join(username_parts)\nprint(username)\n`,
  },
  {
    id: "str-partition",
    language: "python",
    category: "str",
    name: "partition",
    signature: "str.partition(sep) -> tuple[str, str, str]",
    summary:
      "Splits at the first separator and returns the text before, separator, and text after it.",
    description:
      "Always returns a three-item tuple, making one-cut parsing predictable even when the separator is absent.",
    keywords: ["split once", "delimiter", "parse", "separator"],
    aliases: ["split at first", "parse delimiter"],
    pythonVersion: "3.0+",
    examples: [
      {
        label: "Parse a key-value pair",
        code: `key, separator, value = "name=Ada".partition("=")\nprint(key, value)`,
      },
    ],
    relatedMethods: ["str-split", "str-find"],
    mutates: false,
    complexity: { timeAverage: "O(n)", timeWorst: "O(n)", space: "O(n)" },
    cpythonInternals:
      "CPython searches the immutable Unicode buffer and creates three result strings representing the ranges around the first match.",
    gotchas: [
      "When absent, the result is (original, '', '').",
      "Use split when multiple pieces are required.",
    ],
    defaultCode: `header = "Content-Type: text/plain"\nname, _, value = header.partition(":")\nprint(name.strip(), value.strip())\n`,
  },
];
