import type { WebExample } from "@/data/web/types";

// Format authored fixtures once, never on input. Phrasing content, whitespace
// sensitive subtrees and existing multiline formatting are kept byte-for-byte.
// Arbitrary styles that can make inter-element whitespace visible opt out.
const blocks = new Set(
  "html head body main header footer nav section article aside div h1 h2 h3 h4 h5 h6 p ul ol li dl dt dd table thead tbody tfoot tr th td caption form fieldset legend details summary dialog figure figcaption blockquote pre hr".split(
    " ",
  ),
);
const protectedTags = new Set(
  "pre textarea script style svg math xmp plaintext".split(" "),
);
const voidTags = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(
    " ",
  ),
);
type Node = { raw: string; tag?: string; end?: string; children?: Node[] };

function formatHtml(html: string, css: string) {
  if (
    /white-space|content\s*:|display\s*:\s*(?:inline|contents|var\s*\()|\bstyle\s*=|contenteditable/i.test(
      css + html,
    )
  )
    return html;
  // Keep intentionally formatted input intact (a doctype newline alone is not
  // structured formatting). This also preserves inline spaces on authored lines.
  if (
    />(?:[ \t]*\r?\n[ \t]*)+</.test(html.replace(/^\s*<!doctype[^>]*>\s*/i, ""))
  )
    return html;
  const roots: Node[] = [],
    stack: Node[] = [];
  const append = (node: Node) => (stack.at(-1)?.children ?? roots).push(node);
  let i = 0;
  while (i < html.length) {
    if (html[i] !== "<") {
      const end = html.indexOf("<", i);
      const next = end === -1 ? html.length : end;
      append({ raw: html.slice(i, next) });
      i = next;
      continue;
    }
    if (html.startsWith("<!--", i)) {
      const end = html.indexOf("-->", i + 4);
      if (end === -1) return html;
      append({ raw: html.slice(i, end + 3) });
      i = end + 3;
      continue;
    }
    let end = i + 1,
      quote = "";
    for (; end < html.length; end++) {
      const char = html[end];
      if (quote) {
        if (char === quote) quote = "";
      } else if (char === '"' || char === "'") quote = char;
      else if (char === ">") break;
    }
    if (end === html.length) return html;
    const raw = html.slice(i, end + 1),
      close = raw.match(/^<\/([\w-]+)\s*>$/),
      open = raw.match(/^<([\w-]+)(?=\s|\/?>)/);
    if (close) {
      if (stack.at(-1)?.tag !== close[1].toLowerCase()) return html;
      stack.pop()!.end = raw;
      i = end + 1;
      continue;
    }
    if (!open) {
      append({ raw });
      i = end + 1;
      continue;
    }
    const tag = open[1].toLowerCase();
    if (protectedTags.has(tag)) {
      const match = new RegExp(`</${tag}\\s*>`, "ig");
      match.lastIndex = end + 1;
      const closing = match.exec(html);
      if (!closing) return html;
      append({ raw: html.slice(i, match.lastIndex), tag });
      i = match.lastIndex;
      continue;
    }
    const node: Node = { raw, tag };
    append(node);
    if (!voidTags.has(tag) && !/\/\s*>$/.test(raw)) {
      node.children = [];
      stack.push(node);
    }
    i = end + 1;
  }
  if (stack.length) return html;
  const original = (node: Node): string =>
    node.raw + (node.children?.map(original).join("") ?? "") + (node.end ?? "");
  function render(node: Node, depth: number): string {
    if (!node.children?.length || !node.tag || !blocks.has(node.tag))
      return original(node);
    // Never split mixed/phrasing text or neighboring inline elements. Leading
    // and trailing whitespace is only normalized inside structural containers.
    if (
      node.children.some(
        (child) =>
          !child.tag && child.raw.trim() && !child.raw.startsWith("<!--"),
      )
    )
      return original(node);
    const children = node.children;
    if (!children.length) return original(node);
    // Leaf blocks stay compact, e.g. <h1>Title</h1>. An inline-only block keeps
    // exactly its own text/spaces. Metadata is safe inside head specifically.
    if (
      !children.some((child) => child.tag && blocks.has(child.tag)) &&
      node.tag !== "head"
    )
      return original(node);
    const lines: string[] = [];
    let previousBlock = false;
    for (const child of children) {
      const structural =
        child.tag && (blocks.has(child.tag) || node.tag === "head");
      if (structural || (child.tag && previousBlock) || !lines.length)
        lines.push("  ".repeat(depth + 1) + render(child, depth + 1));
      else lines[lines.length - 1] += original(child);
      if (child.tag) previousBlock = !!structural;
    }
    return `${node.raw}\n${lines.join("\n")}\n${"  ".repeat(depth)}${node.end ?? ""}`;
  }
  return roots.map((node) => render(node, 0)).join("");
}

function formatCss(css: string) {
  if (!css.trim() || css.includes("\n") || /--[\w-]+\s*:/.test(css)) return css;
  let result = "",
    depth = 0,
    parentheses = 0,
    quote = "",
    comment = false;
  const newline = () => {
    result = result.trimEnd() + "\n" + "  ".repeat(depth);
  };
  for (let i = 0; i < css.length; i++) {
    const char = css[i],
      next = css[i + 1];
    if (comment) {
      result += char;
      if (char === "*" && next === "/") {
        result += next;
        i++;
        comment = false;
      }
      continue;
    }
    if (quote) {
      result += char;
      if (char === "\\") {
        result += next ?? "";
        i++;
      } else if (char === quote) quote = "";
      continue;
    }
    if (char === "/" && next === "*") {
      result += "/*";
      i++;
      comment = true;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      result += char;
      continue;
    }
    if (char === "(") parentheses++;
    if (char === ")") parentheses--;
    if (!parentheses && char === "{") {
      result += "{";
      depth++;
      newline();
    } else if (!parentheses && char === "}") {
      depth--;
      if (depth < 0) return css;
      newline();
      result += "}";
      newline();
    } else if (!parentheses && depth && char === ";") {
      result += ";";
      newline();
    } else if (/\s/.test(char) && /\n[ ]*$/.test(result)) continue;
    else result += char;
  }
  return depth || parentheses || quote || comment ? css : result.trimEnd();
}

export function presentWebExample(example: WebExample): WebExample {
  return {
    html: formatHtml(example.html, example.css),
    css: formatCss(example.css),
  };
}
