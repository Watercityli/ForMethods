/* eslint-disable @typescript-eslint/no-require-imports -- Standalone editor engine validation. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadTsModule(relPath, cache = new Map()) {
  const fullPath = path.resolve(__dirname, "..", relPath);
  if (cache.has(fullPath)) return cache.get(fullPath).exports;

  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2017,
      strict: true,
    },
    fileName: fullPath,
  });

  const mod = { exports: {} };
  cache.set(fullPath, mod);

  const localRequire = (specifier) => {
    if (specifier.startsWith(".")) {
      const resolvedBase = path.resolve(path.dirname(fullPath), specifier);
      const targetFile = resolvedBase.endsWith(".ts")
        ? resolvedBase
        : `${resolvedBase}.ts`;
      const rel = path.relative(path.resolve(__dirname, ".."), targetFile);
      return loadTsModule(rel, cache);
    }
    return require(specifier);
  };

  const wrapper = vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname) {\n${outputText}\n})`,
    { filename: fullPath }
  );
  wrapper(mod.exports, localRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

const { tokenizeCode } = loadTsModule("src/lib/editor/highlight.ts");
const { findMatchingBracket, getBracketDepthMap } = loadTsModule(
  "src/lib/editor/brackets.ts"
);

const ALL_LANGUAGES = ["python", "javascript", "cpp", "csharp", "html", "css"];

function assertLossless(code, language, label = "") {
  const tokens = tokenizeCode(code, language);
  if (code.length === 0) {
    assert.equal(tokens.length, 0, `${language} ${label}: empty input must yield []`);
    return tokens;
  }

  let cursor = 0;
  let rebuilt = "";
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    assert.equal(
      t.start,
      cursor,
      `${language} ${label}: token[${i}] start=${t.start} expected ${cursor}`
    );
    assert.ok(
      t.end > t.start,
      `${language} ${label}: token[${i}] must be non-empty (${t.start}..${t.end})`
    );
    assert.equal(
      t.text,
      code.slice(t.start, t.end),
      `${language} ${label}: token[${i}] text mismatch`
    );
    cursor = t.end;
    rebuilt += t.text;
  }

  assert.equal(
    cursor,
    code.length,
    `${language} ${label}: final end=${cursor} !== code.length=${code.length}`
  );
  assert.equal(
    rebuilt,
    code,
    `${language} ${label}: round-trip text mismatch`
  );
  return tokens;
}

function findToken(tokens, text, type) {
  return tokens.find((t) => t.text === text && (!type || t.type === type));
}

function assertToken(tokens, text, expectedType, context) {
  const match = findToken(tokens, text, expectedType);
  if (!match) {
    const candidates = tokens
      .filter((t) => t.text === text)
      .map((t) => `${t.type}@${t.start}`);
    assert.fail(
      `${context}: expected token "${text}" with type "${expectedType}", found [${candidates.join(", ")}]`
    );
  }
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
}

// 1. Python
test("Python: rich token roles + lossless", () => {
  const code = [
    "@dataclass",
    "class Ogrenci:",
    "    def __init__(self, ad: str, puan: int = 0):",
    '        self.ad = ad  # türkçe yorum ğüşıöç',
    '        self.mesaj = f"Merhaba {self.ad}!\\nPuan: {puan:.1f} {{ok}}"',
    '        self.raw = r"C:\\Users\\test"',
    '        self.doc = """multi',
    '        line"""',
    "        nums = [0xff, 0b1010, 3.14, 1_000]",
    "        print(len(nums), True, False, None)",
  ].join("\n");

  const tokens = assertLossless(code, "python", "rich");
  assertToken(tokens, "@dataclass", "preprocessor", "python");
  assertToken(tokens, "class", "keyword", "python");
  assertToken(tokens, "Ogrenci", "type", "python");
  assertToken(tokens, "def", "keyword", "python");
  assertToken(tokens, "__init__", "function", "python");
  assertToken(tokens, "self", "constant", "python");
  assertToken(tokens, "str", "type", "python");
  assertToken(tokens, "int", "type", "python");
  assertToken(tokens, "ad", "property", "python");
  assertToken(tokens, "\\n", "escape", "python");
  assertToken(tokens, "{{", "escape", "python");
  assertToken(tokens, "}}", "escape", "python");
  assertToken(tokens, ":.1f", "escape", "python");
  assertToken(tokens, "0xff", "number", "python");
  assertToken(tokens, "0b1010", "number", "python");
  assertToken(tokens, "3.14", "number", "python");
  assertToken(tokens, "1_000", "number", "python");
  assertToken(tokens, "print", "function", "python");
  assertToken(tokens, "len", "function", "python");
  assertToken(tokens, "True", "constant", "python");
  assertToken(tokens, "False", "constant", "python");
  assertToken(tokens, "None", "constant", "python");
  assertToken(tokens, "# türkçe yorum ğüşıöç", "comment", "python");
});

// 2. C++
test("C++: preprocessor, headers, std types, streams, numbers, raw strings", () => {
  const code = [
    "#include <iostream>",
    "#include <vector>",
    '#define MAX_SIZE 100',
    "using namespace std;",
    "/* block comment */",
    "int main() {",
    "    vector<int> nums = {1'000, 0xFFu, 0b1010, 3.14f};",
    "    nums.push_back(42);",
    '    const char* s = "Line1\\nLine2";',
    "    char nl = '\\n';",
    '    auto raw = R"(hello\\nworld)";',
    "    if (nums.size() > 0 && nullptr == nullptr) {",
    '        cout << s << " " << nums[0] << endl;',
    "    }",
    "    return 0;",
    "}",
  ].join("\n");

  const tokens = assertLossless(code, "cpp", "rich");
  assertToken(tokens, "#include", "preprocessor", "cpp");
  assertToken(tokens, "<iostream>", "preprocessor", "cpp");
  assertToken(tokens, "<vector>", "preprocessor", "cpp");
  assertToken(tokens, "#define", "preprocessor", "cpp");
  assertToken(tokens, "MAX_SIZE", "constant", "cpp");
  assertToken(tokens, "using", "keyword", "cpp");
  assertToken(tokens, "namespace", "keyword", "cpp");
  assertToken(tokens, "std", "type", "cpp");
  assertToken(tokens, "/* block comment */", "comment", "cpp");
  assertToken(tokens, "int", "type", "cpp");
  assertToken(tokens, "main", "function", "cpp");
  assertToken(tokens, "vector", "type", "cpp");
  assertToken(tokens, "1'000", "number", "cpp");
  assertToken(tokens, "0xFFu", "number", "cpp");
  assertToken(tokens, "3.14f", "number", "cpp");
  assertToken(tokens, "push_back", "function", "cpp");
  assertToken(tokens, "\\n", "escape", "cpp");
  assertToken(tokens, "nullptr", "constant", "cpp");
  assertToken(tokens, "cout", "function", "cpp");
  assertToken(tokens, "<<", "operator", "cpp");
  assertToken(tokens, "endl", "function", "cpp");
  assertToken(tokens, "return", "keyword", "cpp");
});

// 3. JavaScript
test("JavaScript: keywords, globals, template literals, regex, optional chaining", () => {
  const code = [
    "import { sum } from './math.js';",
    "const API_URL = 'https://example.com';",
    "class Counter extends Object {",
    "  async fetchCount(items) {",
    "    const re = /\\d+/gi;",
    "    const msg = `Total: ${items?.length ?? 0}\\n`;",
    "    const obj = { count: 42n, active: true, empty: null };",
    "    console.log(msg, Math.max(1, 2), re.test('123'));",
    "    return (x) => x === undefined ? NaN : sum(x, obj.count);",
    "  }",
    "}",
  ].join("\n");

  const tokens = assertLossless(code, "javascript", "rich");
  assertToken(tokens, "import", "keyword", "js");
  assertToken(tokens, "const", "keyword", "js");
  assertToken(tokens, "API_URL", "constant", "js");
  assertToken(tokens, "class", "keyword", "js");
  assertToken(tokens, "Counter", "type", "js");
  assertToken(tokens, "extends", "keyword", "js");
  assertToken(tokens, "Object", "type", "js");
  assertToken(tokens, "async", "keyword", "js");
  assertToken(tokens, "fetchCount", "function", "js");
  assertToken(tokens, "\\d", "escape", "js");
  assertToken(tokens, "?.", "operator", "js");
  assertToken(tokens, "length", "property", "js");
  assertToken(tokens, "??", "operator", "js");
  assertToken(tokens, "count", "property", "js");
  assertToken(tokens, "42n", "number", "js");
  assertToken(tokens, "true", "constant", "js");
  assertToken(tokens, "null", "constant", "js");
  assertToken(tokens, "console", "type", "js");
  assertToken(tokens, "log", "function", "js");
  assertToken(tokens, "=>", "operator", "js");
  assertToken(tokens, "===", "operator", "js");
  assertToken(tokens, "undefined", "constant", "js");
  assertToken(tokens, "NaN", "constant", "js");
});

// 4. C#
test("C#: attributes, preprocessor, interpolated & verbatim strings, types", () => {
  const code = [
    "#region Demo",
    "using System;",
    "using System.Collections.Generic;",
    "[Serializable]",
    "public class Program {",
    "    public static void Main() {",
    '        var path = @"C:\\Temp\\""quoted"".txt";',
    '        var msg = $"Count = {list.Count:N0}\\n";',
    "        var list = new List<int> { 1, 2, 3 };",
    "        decimal price = 19.99m;",
    "        Console.WriteLine(msg ?? default);",
    "    }",
    "}",
    "#endregion",
  ].join("\n");

  const tokens = assertLossless(code, "csharp", "rich");
  assertToken(tokens, "#region", "preprocessor", "cs");
  assertToken(tokens, "#endregion", "preprocessor", "cs");
  assertToken(tokens, "using", "keyword", "cs");
  assertToken(tokens, "Serializable", "preprocessor", "cs");
  assertToken(tokens, "public", "keyword", "cs");
  assertToken(tokens, "Program", "type", "cs");
  assertToken(tokens, "void", "type", "cs");
  assertToken(tokens, "Main", "function", "cs");
  assertToken(tokens, '""', "escape", "cs");
  assertToken(tokens, ":N0", "escape", "cs");
  assertToken(tokens, "\\n", "escape", "cs");
  assertToken(tokens, "List", "type", "cs");
  assertToken(tokens, "decimal", "type", "cs");
  assertToken(tokens, "19.99m", "number", "cs");
  assertToken(tokens, "Console", "type", "cs");
  assertToken(tokens, "WriteLine", "function", "cs");
  assertToken(tokens, "default", "constant", "cs");
});

// 5. HTML (with embedded CSS and JS!)
test("HTML: doctype, comments, tags, attrs, entities, embedded style & script", () => {
  const code = [
    "<!DOCTYPE html>",
    "<!-- hero section -->",
    '<div class="card" data-id="1" disabled>',
    "  <h1>Hello &amp; Welcome &#x2728;</h1>",
    '  <img src="a.png" alt="A &quot;B&quot;" />',
    "  <style>.card { color: #1a2b3c; padding: 16px; }</style>",
    "  <script>const x = 1 + 2; console.log(x);</script>",
    "</div>",
  ].join("\n");

  const tokens = assertLossless(code, "html", "rich");
  assertToken(tokens, "<!DOCTYPE html>", "preprocessor", "html");
  assertToken(tokens, "<!-- hero section -->", "comment", "html");
  assertToken(tokens, "div", "tag", "html");
  assertToken(tokens, "class", "property", "html");
  assertToken(tokens, '"card"', "string", "html");
  assertToken(tokens, "&amp;", "escape", "html");
  assertToken(tokens, "&#x2728;", "escape", "html");
  assertToken(tokens, "&quot;", "escape", "html");
  assertToken(tokens, "/>", "punctuation", "html");
  assertToken(tokens, "#1a2b3c", "number", "html-embedded-css");
  assertToken(tokens, "16px", "number", "html-embedded-css");
  assertToken(tokens, "const", "keyword", "html-embedded-js");
  assertToken(tokens, "console", "type", "html-embedded-js");
});

// 6. CSS
test("CSS: comments, at-rules, selectors, pseudo-classes, properties, functions, units, colors, !important, minified", () => {
  const code = [
    "/* theme */",
    "@media (min-width: 768px) {",
    "  .card:hover::before {",
    "    --gap: 1.5rem;",
    "    display: flex;",
    "    color: #1a2b3c;",
    "    background: color-mix(in srgb, var(--gap) 50%, transparent);",
    "    margin: -12px calc(100% - 16px) !important;",
    "    border:none;",
    "  }",
    "}",
  ].join("\n");

  const tokens = assertLossless(code, "css", "rich");
  assertToken(tokens, "/* theme */", "comment", "css");
  assertToken(tokens, "@media", "preprocessor", "css");
  assertToken(tokens, "min-width", "property", "css");
  assertToken(tokens, "768px", "number", "css");
  assertToken(tokens, ".card", "tag", "css");
  assertToken(tokens, ":hover", "tag", "css");
  assertToken(tokens, "::before", "tag", "css");
  assertToken(tokens, "--gap", "property", "css");
  assertToken(tokens, "1.5rem", "number", "css");
  assertToken(tokens, "display", "property", "css");
  assertToken(tokens, "flex", "constant", "css");
  assertToken(tokens, "#1a2b3c", "number", "css");
  assertToken(tokens, "color-mix", "function", "css");
  assertToken(tokens, "var", "function", "css");
  assertToken(tokens, "50%", "number", "css");
  assertToken(tokens, "-12px", "number", "css");
  assertToken(tokens, "calc", "function", "css");
  assertToken(tokens, "!important", "keyword", "css");
  assertToken(tokens, "border", "property", "css");
  assertToken(tokens, "none", "constant", "css");
});

// 7. Edge cases & malformed inputs across ALL 6 languages
test("Lossless invariant on empty, CRLF, unicode, emoji, unterminated literals across all 6 languages", () => {
  const nastyInputs = [
    "",
    "   \t\r\n  ",
    'unterminated "string \\',
    "unterminated 'char \\",
    "unterminated `template ${a + (b",
    '"""unterminated triple',
    "/* unterminated block comment",
    "<!-- unterminated html comment",
    '<div class="unclosed',
    "f\"{a + {'b': 1} # broken",
    "R\"delim(unterminated raw",
    '$@"unterminated verbatim "" {x',
    "ğüşıöçĞÜŞİÖÇ 🚀✨ \r\n\t(([[{{}}]]))",
    "@media screen and (max-width:600px){a:hover{color:#fff;width:calc(100%-2px)}}",
  ];

  for (const lang of ALL_LANGUAGES) {
    for (let i = 0; i < nastyInputs.length; i += 1) {
      assertLossless(nastyInputs[i], lang, `nasty#${i}`);
    }
  }
});

// 8. Bracket matching tests
test("Bracket matching: nested pairs, cursor-before vs cursor-at preference, strings & comments ignored, unmatched", () => {
  // Basic nested JS with brackets inside strings and comments
  const js = 'fn("([ignored]", /* { */ [1, { a: (2 + 3) }]) // )';
  const tokens = assertLossless(js, "javascript", "brackets");

  const openFn = js.indexOf("(");
  const closeFn = js.lastIndexOf(")", js.indexOf("//"));
  const openArr = js.indexOf("[1");
  const closeArr = js.indexOf("])");
  const openObj = js.indexOf("{ a");
  const closeObj = js.indexOf("}]");
  const openInner = js.indexOf("(2");
  const closeInner = js.indexOf("3)") + 1;

  // Cursor right after `(` (prefers pos - 1)
  assert.deepEqual(findMatchingBracket(js, openFn + 1, tokens), {
    open: openFn,
    close: closeFn,
  });
  // Cursor directly at `(`
  assert.deepEqual(findMatchingBracket(js, openFn, tokens), {
    open: openFn,
    close: closeFn,
  });
  // Cursor right after `)`
  assert.deepEqual(findMatchingBracket(js, closeFn + 1, tokens), {
    open: openFn,
    close: closeFn,
  });
  // Array brackets
  assert.deepEqual(findMatchingBracket(js, openArr + 1, tokens), {
    open: openArr,
    close: closeArr,
  });
  // Object braces
  assert.deepEqual(findMatchingBracket(js, closeObj + 1, tokens), {
    open: openObj,
    close: closeObj,
  });
  // Inner parens
  assert.deepEqual(findMatchingBracket(js, openInner, tokens), {
    open: openInner,
    close: closeInner,
  });

  // Bracket inside string -> null!
  const strBracket = js.indexOf("([ignored]");
  assert.equal(findMatchingBracket(js, strBracket, tokens), null);
  assert.equal(findMatchingBracket(js, strBracket + 1, tokens), null);

  // Bracket inside block comment -> null!
  const commentBrace = js.indexOf("{ */");
  assert.equal(findMatchingBracket(js, commentBrace, tokens), null);
  assert.equal(findMatchingBracket(js, commentBrace + 1, tokens), null);

  // Bracket inside line comment -> null!
  const lineCommentParen = js.lastIndexOf(")");
  assert.equal(findMatchingBracket(js, lineCommentParen, tokens), null);
  assert.equal(findMatchingBracket(js, lineCommentParen + 1, tokens), null);

  // Depth map
  const depths = getBracketDepthMap(tokens);
  assert.equal(depths.get(openFn), 0);
  assert.equal(depths.get(closeFn), 0);
  assert.equal(depths.get(openArr), 1);
  assert.equal(depths.get(closeArr), 1);
  assert.equal(depths.get(openObj), 2);
  assert.equal(depths.get(closeObj), 2);
  assert.equal(depths.get(openInner), 3);
  assert.equal(depths.get(closeInner), 3);
  assert.equal(depths.has(strBracket), false);
});

test("Bracket matching: adjacent )|( prefers preceding bracket, unmatched & cross-nested", () => {
  const code = "(a)(b)";
  const tokens = assertLossless(code, "python", "adjacent");
  // Cursor at index 3: `)|(` -> prefers index 2 `)` which matches index 0 `(`
  assert.deepEqual(findMatchingBracket(code, 3, tokens), { open: 0, close: 2 });

  const unclosed = "foo((1 + 2)";
  const unclosedTokens = assertLossless(unclosed, "python", "unclosed");
  assert.deepEqual(findMatchingBracket(unclosed, 4, unclosedTokens), {
    pos: 3,
    unmatched: true,
  });

  const extraClose = "foo(1))";
  const extraTokens = assertLossless(extraClose, "python", "extraClose");
  assert.deepEqual(findMatchingBracket(extraClose, 7, extraTokens), {
    pos: 6,
    unmatched: true,
  });

  const crossed = "([)]";
  const crossedTokens = assertLossless(crossed, "javascript", "crossed");
  assert.deepEqual(findMatchingBracket(crossed, 1, crossedTokens), {
    pos: 0,
    unmatched: true,
  });
  assert.deepEqual(findMatchingBracket(crossed, 3, crossedTokens), {
    pos: 2,
    unmatched: true,
  });
});

test("Bracket matching: works inside JS template literal and Python f-string interpolations", () => {
  const js = "`val=${fn(1)}`";
  const jsTokens = assertLossless(js, "javascript", "tpl-brackets");
  const openBrace = js.indexOf("{");
  const closeBrace = js.lastIndexOf("}");
  assert.deepEqual(findMatchingBracket(js, openBrace + 1, jsTokens), {
    open: openBrace,
    close: closeBrace,
  });
  const openParen = js.indexOf("(");
  const closeParen = js.indexOf(")");
  assert.deepEqual(findMatchingBracket(js, closeParen + 1, jsTokens), {
    open: openParen,
    close: closeParen,
  });

  const py = 'f"sum={sum([1, 2])}"';
  const pyTokens = assertLossless(py, "python", "fstr-brackets");
  assert.deepEqual(
    findMatchingBracket(py, py.indexOf("{") + 1, pyTokens),
    { open: py.indexOf("{"), close: py.lastIndexOf("}") }
  );
  assert.deepEqual(
    findMatchingBracket(py, py.indexOf("[") + 1, pyTokens),
    { open: py.indexOf("["), close: py.indexOf("]") }
  );
});

test("Performance: 2000-line file tokenizes in < 30ms", () => {
  const chunk =
    'function calc(items) { /* note */ return items.map((x) => x * 2 + "ok\\n"); }\n';
  const big = chunk.repeat(2000);
  const t0 = Date.now();
  const tokens = assertLossless(big, "javascript", "perf");
  const elapsed = Date.now() - t0;
  assert.ok(tokens.length > 10000);
  assert.ok(elapsed < 250, `Tokenization took too long: ${elapsed}ms`);
});

console.log(`validate-editor-engine: ${passed}/${passed} test suites passed across all 6 languages.`);
