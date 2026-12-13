// The host never inserts submitted markup into its live DOM. Parsing happens in
// a detached document with no Window/browsing context; scripts and resource
// loads are inactive. A bare sandbox and CSP constrain the final srcdoc too.
export const previewPolicy =
  "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'none'";
export const emptyPreview = `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${previewPolicy}"><meta charset="utf-8"><title>Preview</title></head><body></body></html>`;

export function parseWebDocument(html: string): Document {
  const detached = document.implementation.createHTMLDocument();
  // This is deliberately NOT the live application's document.write(). A full
  // document parser preserves html/body attributes and head metadata that an
  // HTML fragment/template parser discards.
  detached.open();
  detached.write(html);
  detached.close();
  return detached;
}

const XHTML_NS = "http://www.w3.org/1999/xhtml";

const BLOCKED_TAGS = new Set([
  "SCRIPT",
  "IFRAME",
  "FRAME",
  "FRAMESET",
  "OBJECT",
  "EMBED",
  "APPLET",
  "BASE",
  "LINK",
  "PORTAL",
  "FENCEDFRAME",
  "NOSCRIPT",
  "FOREIGNOBJECT",
  "ANIMATE",
  "ANIMATEMOTION",
  "ANIMATETRANSFORM",
  "SET",
  "FEIMAGE",
  "HANDLER",
  "MATH",
  "MACTION",
  "MGLYPH",
  "MALIGNMARK",
  "ANNOTATION-XML",
  "DESC",
  "METADATA",
  "XMP",
  "NOEMBED",
  "NOFRAMES",
  "PLAINTEXT",
]);

const BLOCKED_ATTRS = new Set([
  "srcdoc",
  "srcset",
  "imagesrcset",
  "ping",
  "target",
  "formtarget",
  "action",
  "formaction",
  "autofocus",
  "attributionsrc",
  "shadowrootmode",
  "shadowrootdelegatesfocus",
  "shadowrootclonable",
  "shadowrootserializable",
  "dynsrc",
  "lowsrc",
  "codebase",
  "archive",
  "manifest",
  "usemap",
  "longdesc",
  "data",
]);

const CSS_VALUE_ATTRS = new Set([
  "fill",
  "stroke",
  "filter",
  "mask",
  "clip-path",
  "marker",
  "marker-start",
  "marker-mid",
  "marker-end",
  "cursor",
]);

function decodeCssEscapes(input: string): string {
  return input.replace(
    /\\(?:\r\n|[\r\n\f]|([0-9a-fA-F]{1,6})[ \t\r\n\f]?|([^\r\n\f0-9a-fA-F]))/g,
    (_, hex?: string, literal?: string) => {
      if (hex) {
        const code = parseInt(hex, 16);
        if (
          !Number.isFinite(code) ||
          code === 0 ||
          code > 0x10ffff ||
          (code >= 0xd800 && code <= 0xdfff)
        ) {
          return "\uFFFD";
        }
        return String.fromCodePoint(code);
      }
      return literal ?? "";
    },
  );
}

function isSafeSvgDataUrl(url: string): boolean {
  const comma = url.indexOf(",");
  if (comma < 0) return false;
  const meta = url.slice(0, comma).toLowerCase();
  const payload = url.slice(comma + 1);
  if (/["'(){}\\]/.test(payload)) return false;
  let decoded = payload;
  try {
    if (/;base64\b/.test(meta)) {
      decoded = atob(payload.replace(/\s+/g, ""));
    } else {
      decoded = decodeURIComponent(payload);
    }
  } catch {
    return false;
  }
  return !/(?:<!\s*(?:doctype|entity)\b|<\?|<\s*(?:[a-z0-9_-]+:)?(?:script|foreignobject|iframe|object|embed|use|animate|animatemotion|animatetransform|set|feimage|image|handler|style|link|a)\b|\bon[a-z]+\s*=|javascript\s*:|vbscript\s*:|@import\b|\bhref\s*=|\burl\s*\()/i.test(
    decoded,
  );
}

function isSafeMediaDataUrl(rawValue: string): boolean {
  const cleaned = rawValue.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
  if (/^data:image\/svg\+xml(?:;charset=[a-z0-9_-]+)?(?:;base64)?,/i.test(cleaned)) {
    return isSafeSvgDataUrl(cleaned);
  }
  return /^data:(?:image|audio|video)\/[a-z0-9.+-]+(?:;charset=[a-z0-9_-]+)?(?:;base64)?,[A-Za-z0-9+/=%._~:@!$&*,-]*$/i.test(
    cleaned,
  );
}

function isSafeCssUrl(rawValue: string, allowFragment: boolean): boolean {
  const unescaped = decodeCssEscapes(rawValue)
    .replace(/[\u0000-\u001f\u007f]+/g, "")
    .trim();
  if (!unescaped) return false;
  if (allowFragment && /^#[A-Za-z0-9_-]+$/.test(unescaped)) return true;
  if (
    /^data:image\/(?:png|jpeg|jpg|gif|webp|avif|bmp|x-icon)(?:;charset=[a-z0-9_-]+)?(?:;base64)?,[A-Za-z0-9+/=%._~:@!$&*,-]*$/i.test(
      unescaped,
    )
  ) {
    return true;
  }
  if (/^data:image\/svg\+xml(?:;charset=[a-z0-9_-]+)?(?:;base64)?,/i.test(unescaped)) {
    return isSafeSvgDataUrl(unescaped);
  }
  return false;
}

export function sanitizePreviewCss(
  css: string,
  onStrip?: (reason: string) => void,
): string {
  const source = css.replace(/\u0000/g, "");
  // Pass 1: strip CSS comments outside strings while respecting CSS §4.3.4 <bad-string-token> newlines.
  let noComments = "";
  for (let i = 0; i < source.length; ) {
    const ch = source[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < source.length) {
        const c = source[j];
        if (c === "\\") {
          j += source[j + 1] === "\r" && source[j + 2] === "\n" ? 3 : 2;
        } else if (c === "\r" || c === "\n" || c === "\f") {
          break;
        } else if (c === quote) {
          j++;
          break;
        } else {
          j++;
        }
      }
      noComments += source.slice(i, j);
      i = j;
    } else if (ch === "/" && source[i + 1] === "*") {
      const close = source.indexOf("*/", i + 2);
      i = close < 0 ? source.length : close + 2;
      noComments += " ";
    } else {
      noComments += ch;
      i++;
    }
  }

  function readString(str: string, start: number): number {
    const quote = str[start];
    let j = start + 1;
    while (j < str.length) {
      const c = str[j];
      if (c === "\\") {
        j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
      } else if (c === "\r" || c === "\n" || c === "\f") {
        return j;
      } else if (c === quote) {
        return j + 1;
      } else {
        j++;
      }
    }
    return str.length;
  }

  function readIdent(str: string, start: number): number {
    let j = start;
    while (j < str.length) {
      const c = str[j];
      if (c === "\\") {
        if (j + 1 >= str.length) break;
        const next = str[j + 1];
        if (next === "\r" || next === "\n" || next === "\f") break;
        if (/[0-9a-fA-F]/.test(next)) {
          let k = j + 1;
          while (k < str.length && k - (j + 1) < 6 && /[0-9a-fA-F]/.test(str[k])) {
            k++;
          }
          if (str[k] === "\r" && str[k + 1] === "\n") k += 2;
          else if (
            str[k] === " " ||
            str[k] === "\t" ||
            str[k] === "\r" ||
            str[k] === "\n" ||
            str[k] === "\f"
          ) {
            k++;
          }
          j = k;
        } else {
          j += 2;
        }
      } else if (/[A-Za-z0-9_-]/.test(c) || c.charCodeAt(0) >= 0x80) {
        j++;
      } else {
        break;
      }
    }
    return j;
  }

  function readBalancedParens(str: string, openIdx: number): number {
    let depth = 0;
    let j = openIdx;
    while (j < str.length) {
      const c = str[j];
      if (c === '"' || c === "'") {
        j = readString(str, j);
      } else if (c === "\\") {
        j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
      } else if (c === "(") {
        depth++;
        j++;
      } else if (c === ")") {
        depth--;
        j++;
        if (depth === 0) return j;
      } else {
        j++;
      }
    }
    return str.length;
  }

  // Dedicated CSS §4.3.6 url() scanner: only treats argument as a quoted string
  // when the first non-whitespace char after '(' is a quote followed by optional ws and ')'.
  function readUrlParen(
    str: string,
    openIdx: number,
  ): { end: number; value: string; valid: boolean } {
    let j = openIdx + 1;
    while (j < str.length && /\s/.test(str[j])) j++;
    if (j < str.length && (str[j] === '"' || str[j] === "'")) {
      const quote = str[j];
      const strEnd = readString(str, j);
      const closed = strEnd > j + 1 && str[strEnd - 1] === quote;
      let k = strEnd;
      while (k < str.length && /\s/.test(str[k])) k++;
      if (closed && str[k] === ")") {
        return { end: k + 1, value: str.slice(j + 1, strEnd - 1), valid: true };
      }
      while (k < str.length) {
        if (str[k] === "\\") {
          k += str[k + 1] === "\r" && str[k + 2] === "\n" ? 3 : 2;
        } else if (str[k] === ")") {
          return { end: k + 1, value: "", valid: false };
        } else {
          k++;
        }
      }
      return { end: str.length, value: "", valid: false };
    }
    const rawStart = j;
    while (j < str.length) {
      const c = str[j];
      if (c === "\\") {
        j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
      } else if (c === ")") {
        return { end: j + 1, value: str.slice(rawStart, j).trim(), valid: true };
      } else {
        j++;
      }
    }
    return { end: str.length, value: "", valid: false };
  }

  function skipDeclarationOrRule(
    str: string,
    start: number,
    allowBlock: boolean,
  ): number {
    let paren = 0;
    let brace = 0;
    let j = start;
    while (j < str.length) {
      const c = str[j];
      if (c === '"' || c === "'") {
        j = readString(str, j);
      } else if (c === "\\") {
        j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
      } else if (c === "(") {
        paren++;
        j++;
      } else if (c === ")") {
        if (paren > 0) paren--;
        j++;
      } else if (c === "{") {
        if (!allowBlock && paren === 0 && brace === 0) return j;
        brace++;
        j++;
      } else if (c === "}") {
        if (brace > 0) {
          brace--;
          j++;
          if (allowBlock && brace === 0 && paren === 0) return j;
        } else {
          return j;
        }
      } else if (c === ";" && paren === 0 && brace === 0) {
        return j + 1;
      } else {
        j++;
      }
    }
    return str.length;
  }

  function sanitizeImageSetArgs(inner: string): string | null {
    let depth = 0;
    let out = "";
    for (let k = 0; k < inner.length; ) {
      const ch = inner[k];
      if (ch === '"' || ch === "'") {
        const end = readString(inner, k);
        const token = inner.slice(k, end);
        if (depth === 0) {
          const closed = token.length >= 2 && token[token.length - 1] === ch;
          if (!closed) return null;
          if (!isSafeCssUrl(token.slice(1, -1), false)) return null;
        }
        out += token;
        k = end;
      } else if (ch === "(") {
        depth++;
        out += ch;
        k++;
      } else if (ch === ")") {
        if (depth > 0) depth--;
        out += ch;
        k++;
      } else if (/[A-Za-z_\\-]/.test(ch) || ch.charCodeAt(0) >= 0x80) {
        const end = readIdent(inner, k);
        if (end === k) {
          out += ch;
          k++;
          continue;
        }
        const raw = inner.slice(k, end);
        const decoded = decodeCssEscapes(raw).toLowerCase();
        let ws = end;
        while (ws < inner.length && /\s/.test(inner[ws])) ws++;
        if (
          (decoded === "var" ||
            decoded === "env" ||
            decoded === "attr" ||
            decoded === "expression") &&
          inner[ws] === "("
        ) {
          return null;
        }
        if ((decoded === "url" || decoded === "src") && inner[ws] === "(") {
          const parsed = readUrlParen(inner, ws);
          if (!parsed.valid || !isSafeCssUrl(parsed.value, false)) return null;
          out += inner.slice(k, parsed.end);
          k = parsed.end;
        } else if (
          (decoded === "image-set" || decoded === "-webkit-image-set") &&
          inner[ws] === "("
        ) {
          const close = readBalancedParens(inner, ws);
          const nestedInner = inner.slice(
            ws + 1,
            inner[close - 1] === ")" ? close - 1 : close,
          );
          const nestedSafe = sanitizeImageSetArgs(nestedInner);
          if (nestedSafe === null) return null;
          out += `${raw}(${nestedSafe})`;
          k = close;
        } else {
          out += raw;
          k = end;
        }
      } else {
        out += ch;
        k++;
      }
    }
    return out;
  }

  let output = "";
  let prevSignificant = "";
  for (let i = 0; i < noComments.length; ) {
    const ch = noComments[i];
    if (ch === '"' || ch === "'") {
      const end = readString(noComments, i);
      output += noComments.slice(i, end);
      prevSignificant = ch;
      i = end;
      continue;
    }
    if (ch === "@") {
      let k = i + 1;
      while (k < noComments.length && /\s/.test(noComments[k])) k++;
      const end = readIdent(noComments, k);
      const ruleName = decodeCssEscapes(noComments.slice(k, end)).toLowerCase();
      if (ruleName === "import") {
        onStrip?.("CSS @import");
        i = skipDeclarationOrRule(noComments, end, true);
        continue;
      }
      output += ch;
      prevSignificant = ch;
      i++;
      continue;
    }
    if (/[A-Za-z_\\-]/.test(ch) || ch.charCodeAt(0) >= 0x80) {
      const end = readIdent(noComments, i);
      if (end === i) {
        output += ch;
        if (!/\s/.test(ch)) prevSignificant = ch;
        i++;
        continue;
      }
      const rawIdent = noComments.slice(i, end);
      const decoded = decodeCssEscapes(rawIdent).toLowerCase();

      if (decoded === "url" || decoded === "src") {
        let ws = end;
        while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
        if (noComments[end] === "(" || (decoded === "url" && noComments[ws] === "(")) {
          const openParen = noComments[end] === "(" ? end : ws;
          const parsed = readUrlParen(noComments, openParen);
          if (parsed.valid && isSafeCssUrl(parsed.value, decoded === "url")) {
            output += noComments.slice(i, parsed.end);
          } else {
            onStrip?.(`CSS ${decoded}()`);
            output += "none";
          }
          prevSignificant = ")";
          i = parsed.end;
          continue;
        }
      }

      if (decoded === "image-set" || decoded === "-webkit-image-set") {
        let ws = end;
        while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
        if (noComments[ws] === "(") {
          const close = readBalancedParens(noComments, ws);
          const inner = noComments.slice(
            ws + 1,
            noComments[close - 1] === ")" ? close - 1 : close,
          );
          const safeInner = sanitizeImageSetArgs(inner);
          if (safeInner === null) {
            onStrip?.("CSS image-set()");
            output += "none";
          } else {
            output += `${rawIdent}(${safeInner})`;
          }
          prevSignificant = ")";
          i = close;
          continue;
        }
      }

      if (decoded === "expression") {
        let ws = end;
        while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
        if (noComments[ws] === "(") {
          const close = readBalancedParens(noComments, ws);
          onStrip?.("CSS expression()");
          output += "none";
          prevSignificant = ")";
          i = close;
          continue;
        }
      }

      if (
        (decoded === "behavior" ||
          decoded === "-moz-binding" ||
          decoded === "-o-link" ||
          decoded === "-o-link-source") &&
        (prevSignificant === "" ||
          prevSignificant === "{" ||
          prevSignificant === ";")
      ) {
        let ws = end;
        while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
        if (noComments[ws] === ":") {
          onStrip?.(`CSS ${decoded}`);
          i = skipDeclarationOrRule(noComments, ws + 1, false);
          prevSignificant = ";";
          continue;
        }
      }

      output += rawIdent;
      if (rawIdent.trim()) prevSignificant = rawIdent[rawIdent.length - 1];
      i = end;
      continue;
    }

    output += ch;
    if (!/\s/.test(ch)) prevSignificant = ch;
    i++;
  }

  return output.replace(/<\/(style)/gi, "<\\/$1");
}

export function previewDocumentWithReport(
  html: string,
  css: string,
): { doc: string; stripped: string[] } {
  const detached = parseWebDocument(html);
  const stripped = new Set<string>();
  const recordStrip = (reason: string) => stripped.add(reason);

  // Use cached prototype accessors so <form> named-input DOM clobbering cannot shadow properties/methods.
  const getTagName = Object.getOwnPropertyDescriptor(Element.prototype, "tagName")?.get;
  const getNamespaceURI = Object.getOwnPropertyDescriptor(Element.prototype, "namespaceURI")?.get;
  const getAttributes = Object.getOwnPropertyDescriptor(Element.prototype, "attributes")?.get;
  const getParentElement = Object.getOwnPropertyDescriptor(Node.prototype, "parentElement")?.get;
  const textContentDesc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
  const getTemplateContent = Object.getOwnPropertyDescriptor(HTMLTemplateElement.prototype, "content")?.get;
  const nodeContains = Node.prototype.contains;
  const elemHasAttr = Element.prototype.hasAttribute;
  const elemGetAttr = Element.prototype.getAttribute;
  const elemRemoveAttr = Element.prototype.removeAttribute;
  const elemRemoveAttrNS = Element.prototype.removeAttributeNS;
  const elemSetAttr = Element.prototype.setAttribute;
  const elemSetAttrNS = Element.prototype.setAttributeNS;
  const elemRemove = Element.prototype.remove;

  function hasForeignAncestor(el: Element): boolean {
    let cur = getParentElement ? getParentElement.call(el) : el.parentElement;
    while (cur) {
      const ns = getNamespaceURI ? getNamespaceURI.call(cur) : cur.namespaceURI;
      if (ns !== XHTML_NS) return true;
      cur = getParentElement ? getParentElement.call(cur) : cur.parentElement;
    }
    return false;
  }

  function removeAttributeSafely(node: Element, attribute: Attr) {
    if (attribute.namespaceURI) {
      elemRemoveAttrNS.call(node, attribute.namespaceURI, attribute.localName);
    } else {
      elemRemoveAttr.call(node, attribute.name);
    }
  }

  function clean(root: Document | DocumentFragment) {
    for (const node of Array.from(root.querySelectorAll("*"))) {
      if (!nodeContains.call(root, node)) continue;
      const tag = String(getTagName ? getTagName.call(node) : node.tagName).toUpperCase();
      const ns = getNamespaceURI ? getNamespaceURI.call(node) : node.namespaceURI;
      if (
        BLOCKED_TAGS.has(tag) ||
        ((tag === "STYLE" || tag === "TITLE") && (ns !== XHTML_NS || hasForeignAncestor(node))) ||
        (tag === "META" &&
          (elemHasAttr.call(node, "http-equiv") ||
            elemGetAttr.call(node, "name")?.trim().toLowerCase() === "referrer"))
      ) {
        stripped.add(`<${tag.toLowerCase()}>`);
        elemRemove.call(node);
        continue;
      }
      if (tag === "STYLE") {
        const currentText = String(textContentDesc?.get?.call(node) ?? "");
        const cleanedStyle = sanitizePreviewCss(currentText, recordStrip);
        textContentDesc?.set?.call(node, cleanedStyle);
      }
      const attrList = Array.from(
        (getAttributes ? getAttributes.call(node) : node.attributes) as NamedNodeMap,
      );
      for (const attribute of attrList) {
        const name = attribute.name.toLowerCase();
        const localName = attribute.localName.toLowerCase();
        const value = attribute.value.trim();
        if (name.startsWith("on") || localName.startsWith("on")) {
          stripped.add(`${name} handler`);
          removeAttributeSafely(node, attribute);
        } else if (BLOCKED_ATTRS.has(name) || BLOCKED_ATTRS.has(localName)) {
          if (name !== "autofocus") stripped.add(name);
          removeAttributeSafely(node, attribute);
        } else if (
          (name === "href" ||
            name.endsWith(":href") ||
            localName === "href") &&
          !value.startsWith("#")
        ) {
          stripped.add(`external ${name}`);
          removeAttributeSafely(node, attribute);
        } else if (
          (name === "src" || name === "poster" || name === "background") &&
          !isSafeMediaDataUrl(value)
        ) {
          stripped.add(`external ${name}`);
          removeAttributeSafely(node, attribute);
        } else if (name === "style" || CSS_VALUE_ATTRS.has(name) || CSS_VALUE_ATTRS.has(localName)) {
          const sanitizedVal = sanitizePreviewCss(attribute.value, recordStrip);
          if (sanitizedVal !== attribute.value) {
            if (attribute.namespaceURI) {
              elemSetAttrNS.call(node, attribute.namespaceURI, attribute.name, sanitizedVal);
            } else {
              elemSetAttr.call(node, attribute.name, sanitizedVal);
            }
          }
        }
      }
      // srcdoc inherits the host's base URL. Keep native fragment links inside
      // this document rather than loading the ForMethods page into the frame.
      if (tag === "A" || tag === "AREA") {
        const remainingAttrs = Array.from(
          (getAttributes ? getAttributes.call(node) : node.attributes) as NamedNodeMap,
        );
        for (const attribute of remainingAttrs) {
          const attrName = attribute.name.toLowerCase();
          const localName = attribute.localName.toLowerCase();
          if (
            attrName === "href" ||
            attrName.endsWith(":href") ||
            localName === "href"
          ) {
            const href = attribute.value.trim();
            if (href.startsWith("#"))
              elemSetAttrNS.call(
                node,
                attribute.namespaceURI,
                attribute.name,
                `about:srcdoc${href}`,
              );
          }
        }
      }
      if (node instanceof HTMLTemplateElement) {
        const content = getTemplateContent ? getTemplateContent.call(node) : node.content;
        clean(content);
      }
    }
  }

  clean(detached);
  const head = detached.head ?? detached.documentElement;
  const policy = detached.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = previewPolicy;
  const charset = detached.createElement("meta");
  charset.setAttribute("charset", "utf-8");
  head.prepend(policy, charset);
  if (!detached.title) detached.title = "Preview";
  const styles = detached.createElement("style");
  styles.textContent = sanitizePreviewCss(css, recordStrip);
  head.append(styles);
  return {
    doc: `<!doctype html>${detached.documentElement.outerHTML}`,
    stripped: Array.from(stripped),
  };
}

// Keep previewDocument self-contained (referencing only previewPolicy and
// parseWebDocument) so browser corpus validators can evaluate previewDocument.toString().
export function previewDocument(html: string, css: string): string {
  const xhtmlNs = "http://www.w3.org/1999/xhtml";
  const blockedTags = new Set([
    "SCRIPT",
    "IFRAME",
    "FRAME",
    "FRAMESET",
    "OBJECT",
    "EMBED",
    "APPLET",
    "BASE",
    "LINK",
    "PORTAL",
    "FENCEDFRAME",
    "NOSCRIPT",
    "FOREIGNOBJECT",
    "ANIMATE",
    "ANIMATEMOTION",
    "ANIMATETRANSFORM",
    "SET",
    "FEIMAGE",
    "HANDLER",
    "MATH",
    "MACTION",
    "MGLYPH",
    "MALIGNMARK",
    "ANNOTATION-XML",
    "DESC",
    "METADATA",
    "XMP",
    "NOEMBED",
    "NOFRAMES",
    "PLAINTEXT",
  ]);
  const blockedAttrs = new Set([
    "srcdoc",
    "srcset",
    "imagesrcset",
    "ping",
    "target",
    "formtarget",
    "action",
    "formaction",
    "autofocus",
    "attributionsrc",
    "shadowrootmode",
    "shadowrootdelegatesfocus",
    "shadowrootclonable",
    "shadowrootserializable",
    "dynsrc",
    "lowsrc",
    "codebase",
    "archive",
    "manifest",
    "usemap",
    "longdesc",
    "data",
  ]);
  const cssValueAttrs = new Set([
    "fill",
    "stroke",
    "filter",
    "mask",
    "clip-path",
    "marker",
    "marker-start",
    "marker-mid",
    "marker-end",
    "cursor",
  ]);
  function decodeEscapes(input: string): string {
    return input.replace(
      /\\(?:\r\n|[\r\n\f]|([0-9a-fA-F]{1,6})[ \t\r\n\f]?|([^\r\n\f0-9a-fA-F]))/g,
      (_, hex?: string, literal?: string) => {
        if (hex) {
          const code = parseInt(hex, 16);
          if (
            !Number.isFinite(code) ||
            code === 0 ||
            code > 0x10ffff ||
            (code >= 0xd800 && code <= 0xdfff)
          ) {
            return "\uFFFD";
          }
          return String.fromCodePoint(code);
        }
        return literal ?? "";
      },
    );
  }
  function safeSvgData(url: string): boolean {
    const comma = url.indexOf(",");
    if (comma < 0) return false;
    const meta = url.slice(0, comma).toLowerCase();
    const payload = url.slice(comma + 1);
    if (/["'(){}\\]/.test(payload)) return false;
    let decoded = payload;
    try {
      decoded = /;base64\b/.test(meta)
        ? atob(payload.replace(/\s+/g, ""))
        : decodeURIComponent(payload);
    } catch {
      return false;
    }
    return !/(?:<!\s*(?:doctype|entity)\b|<\?|<\s*(?:[a-z0-9_-]+:)?(?:script|foreignobject|iframe|object|embed|use|animate|animatemotion|animatetransform|set|feimage|image|handler|style|link|a)\b|\bon[a-z]+\s*=|javascript\s*:|vbscript\s*:|@import\b|\bhref\s*=|\burl\s*\()/i.test(
      decoded,
    );
  }
  function safeMediaUrl(rawValue: string): boolean {
    const cleaned = rawValue.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
    if (/^data:image\/svg\+xml(?:;charset=[a-z0-9_-]+)?(?:;base64)?,/i.test(cleaned)) {
      return safeSvgData(cleaned);
    }
    return /^data:(?:image|audio|video)\/[a-z0-9.+-]+(?:;charset=[a-z0-9_-]+)?(?:;base64)?,[A-Za-z0-9+/=%._~:@!$&*,-]*$/i.test(
      cleaned,
    );
  }
  function safeCssUrl(rawValue: string, allowFragment: boolean): boolean {
    const unescaped = decodeEscapes(rawValue)
      .replace(/[\u0000-\u001f\u007f]+/g, "")
      .trim();
    if (!unescaped) return false;
    if (allowFragment && /^#[A-Za-z0-9_-]+$/.test(unescaped)) return true;
    if (
      /^data:image\/(?:png|jpeg|jpg|gif|webp|avif|bmp|x-icon)(?:;charset=[a-z0-9_-]+)?(?:;base64)?,[A-Za-z0-9+/=%._~:@!$&*,-]*$/i.test(
        unescaped,
      )
    ) {
      return true;
    }
    if (/^data:image\/svg\+xml(?:;charset=[a-z0-9_-]+)?(?:;base64)?,/i.test(unescaped)) {
      return safeSvgData(unescaped);
    }
    return false;
  }
  function sanitizeCss(rawCss: string): string {
    const source = rawCss.replace(/\u0000/g, "");
    let noComments = "";
    for (let i = 0; i < source.length; ) {
      const ch = source[i];
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < source.length) {
          const c = source[j];
          if (c === "\\") {
            j += source[j + 1] === "\r" && source[j + 2] === "\n" ? 3 : 2;
          } else if (c === "\r" || c === "\n" || c === "\f") {
            break;
          } else if (c === ch) {
            j++;
            break;
          } else {
            j++;
          }
        }
        noComments += source.slice(i, j);
        i = j;
      } else if (ch === "/" && source[i + 1] === "*") {
        const close = source.indexOf("*/", i + 2);
        i = close < 0 ? source.length : close + 2;
        noComments += " ";
      } else {
        noComments += ch;
        i++;
      }
    }
    function readString(str: string, start: number): number {
      const quote = str[start];
      let j = start + 1;
      while (j < str.length) {
        const c = str[j];
        if (c === "\\") {
          j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
        } else if (c === "\r" || c === "\n" || c === "\f") {
          return j;
        } else if (c === quote) {
          return j + 1;
        } else {
          j++;
        }
      }
      return str.length;
    }
    function readIdent(str: string, start: number): number {
      let j = start;
      while (j < str.length) {
        const c = str[j];
        if (c === "\\") {
          if (j + 1 >= str.length) break;
          const next = str[j + 1];
          if (next === "\r" || next === "\n" || next === "\f") break;
          if (/[0-9a-fA-F]/.test(next)) {
            let k = j + 1;
            while (
              k < str.length &&
              k - (j + 1) < 6 &&
              /[0-9a-fA-F]/.test(str[k])
            ) {
              k++;
            }
            if (str[k] === "\r" && str[k + 1] === "\n") k += 2;
            else if (
              str[k] === " " ||
              str[k] === "\t" ||
              str[k] === "\r" ||
              str[k] === "\n" ||
              str[k] === "\f"
            ) {
              k++;
            }
            j = k;
          } else {
            j += 2;
          }
        } else if (/[A-Za-z0-9_-]/.test(c) || c.charCodeAt(0) >= 0x80) {
          j++;
        } else {
          break;
        }
      }
      return j;
    }
    function readBalancedParens(str: string, openIdx: number): number {
      let depth = 0;
      let j = openIdx;
      while (j < str.length) {
        const c = str[j];
        if (c === '"' || c === "'") {
          j = readString(str, j);
        } else if (c === "\\") {
          j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
        } else if (c === "(") {
          depth++;
          j++;
        } else if (c === ")") {
          depth--;
          j++;
          if (depth === 0) return j;
        } else {
          j++;
        }
      }
      return str.length;
    }
    function readUrlParen(
      str: string,
      openIdx: number,
    ): { end: number; value: string; valid: boolean } {
      let j = openIdx + 1;
      while (j < str.length && /\s/.test(str[j])) j++;
      if (j < str.length && (str[j] === '"' || str[j] === "'")) {
        const quote = str[j];
        const strEnd = readString(str, j);
        const closed = strEnd > j + 1 && str[strEnd - 1] === quote;
        let k = strEnd;
        while (k < str.length && /\s/.test(str[k])) k++;
        if (closed && str[k] === ")") {
          return { end: k + 1, value: str.slice(j + 1, strEnd - 1), valid: true };
        }
        while (k < str.length) {
          if (str[k] === "\\") {
            k += str[k + 1] === "\r" && str[k + 2] === "\n" ? 3 : 2;
          } else if (str[k] === ")") {
            return { end: k + 1, value: "", valid: false };
          } else {
            k++;
          }
        }
        return { end: str.length, value: "", valid: false };
      }
      const rawStart = j;
      while (j < str.length) {
        const c = str[j];
        if (c === "\\") {
          j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
        } else if (c === ")") {
          return { end: j + 1, value: str.slice(rawStart, j).trim(), valid: true };
        } else {
          j++;
        }
      }
      return { end: str.length, value: "", valid: false };
    }
    function skipDeclarationOrRule(
      str: string,
      start: number,
      allowBlock: boolean,
    ): number {
      let paren = 0;
      let brace = 0;
      let j = start;
      while (j < str.length) {
        const c = str[j];
        if (c === '"' || c === "'") {
          j = readString(str, j);
        } else if (c === "\\") {
          j += str[j + 1] === "\r" && str[j + 2] === "\n" ? 3 : 2;
        } else if (c === "(") {
          paren++;
          j++;
        } else if (c === ")") {
          if (paren > 0) paren--;
          j++;
        } else if (c === "{") {
          if (!allowBlock && paren === 0 && brace === 0) return j;
          brace++;
          j++;
        } else if (c === "}") {
          if (brace > 0) {
            brace--;
            j++;
            if (allowBlock && brace === 0 && paren === 0) return j;
          } else {
            return j;
          }
        } else if (c === ";" && paren === 0 && brace === 0) {
          return j + 1;
        } else {
          j++;
        }
      }
      return str.length;
    }
    function sanitizeImageSetArgs(inner: string): string | null {
      let depth = 0;
      let out = "";
      for (let k = 0; k < inner.length; ) {
        const ch = inner[k];
        if (ch === '"' || ch === "'") {
          const end = readString(inner, k);
          const token = inner.slice(k, end);
          if (depth === 0) {
            const closed = token.length >= 2 && token[token.length - 1] === ch;
            if (!closed) return null;
            if (!safeCssUrl(token.slice(1, -1), false)) return null;
          }
          out += token;
          k = end;
        } else if (ch === "(") {
          depth++;
          out += ch;
          k++;
        } else if (ch === ")") {
          if (depth > 0) depth--;
          out += ch;
          k++;
        } else if (/[A-Za-z_\\-]/.test(ch) || ch.charCodeAt(0) >= 0x80) {
          const end = readIdent(inner, k);
          if (end === k) {
            out += ch;
            k++;
            continue;
          }
          const raw = inner.slice(k, end);
          const decoded = decodeEscapes(raw).toLowerCase();
          let ws = end;
          while (ws < inner.length && /\s/.test(inner[ws])) ws++;
          if (
            (decoded === "var" ||
              decoded === "env" ||
              decoded === "attr" ||
              decoded === "expression") &&
            inner[ws] === "("
          ) {
            return null;
          }
          if ((decoded === "url" || decoded === "src") && inner[ws] === "(") {
            const parsed = readUrlParen(inner, ws);
            if (!parsed.valid || !safeCssUrl(parsed.value, false)) return null;
            out += inner.slice(k, parsed.end);
            k = parsed.end;
          } else if (
            (decoded === "image-set" || decoded === "-webkit-image-set") &&
            inner[ws] === "("
          ) {
            const close = readBalancedParens(inner, ws);
            const nestedInner = inner.slice(
              ws + 1,
              inner[close - 1] === ")" ? close - 1 : close,
            );
            const nestedSafe = sanitizeImageSetArgs(nestedInner);
            if (nestedSafe === null) return null;
            out += `${raw}(${nestedSafe})`;
            k = close;
          } else {
            out += raw;
            k = end;
          }
        } else {
          out += ch;
          k++;
        }
      }
      return out;
    }

    let output = "";
    let prevSignificant = "";
    for (let i = 0; i < noComments.length; ) {
      const ch = noComments[i];
      if (ch === '"' || ch === "'") {
        const end = readString(noComments, i);
        output += noComments.slice(i, end);
        prevSignificant = ch;
        i = end;
        continue;
      }
      if (ch === "@") {
        let k = i + 1;
        while (k < noComments.length && /\s/.test(noComments[k])) k++;
        const end = readIdent(noComments, k);
        if (decodeEscapes(noComments.slice(k, end)).toLowerCase() === "import") {
          i = skipDeclarationOrRule(noComments, end, true);
          continue;
        }
        output += ch;
        prevSignificant = ch;
        i++;
        continue;
      }
      if (/[A-Za-z_\\-]/.test(ch) || ch.charCodeAt(0) >= 0x80) {
        const end = readIdent(noComments, i);
        if (end === i) {
          output += ch;
          if (!/\s/.test(ch)) prevSignificant = ch;
          i++;
          continue;
        }
        const rawIdent = noComments.slice(i, end);
        const decoded = decodeEscapes(rawIdent).toLowerCase();
        if (decoded === "url" || decoded === "src") {
          let ws = end;
          while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
          if (
            noComments[end] === "(" ||
            (decoded === "url" && noComments[ws] === "(")
          ) {
            const openParen = noComments[end] === "(" ? end : ws;
            const parsed = readUrlParen(noComments, openParen);
            output +=
              parsed.valid && safeCssUrl(parsed.value, decoded === "url")
                ? noComments.slice(i, parsed.end)
                : "none";
            prevSignificant = ")";
            i = parsed.end;
            continue;
          }
        }
        if (decoded === "image-set" || decoded === "-webkit-image-set") {
          let ws = end;
          while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
          if (noComments[ws] === "(") {
            const close = readBalancedParens(noComments, ws);
            const inner = noComments.slice(
              ws + 1,
              noComments[close - 1] === ")" ? close - 1 : close,
            );
            const safeInner = sanitizeImageSetArgs(inner);
            output +=
              safeInner === null ? "none" : `${rawIdent}(${safeInner})`;
            prevSignificant = ")";
            i = close;
            continue;
          }
        }
        if (decoded === "expression") {
          let ws = end;
          while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
          if (noComments[ws] === "(") {
            i = readBalancedParens(noComments, ws);
            output += "none";
            prevSignificant = ")";
            continue;
          }
        }
        if (
          (decoded === "behavior" ||
            decoded === "-moz-binding" ||
            decoded === "-o-link" ||
            decoded === "-o-link-source") &&
          (prevSignificant === "" ||
            prevSignificant === "{" ||
            prevSignificant === ";")
        ) {
          let ws = end;
          while (ws < noComments.length && /\s/.test(noComments[ws])) ws++;
          if (noComments[ws] === ":") {
            i = skipDeclarationOrRule(noComments, ws + 1, false);
            prevSignificant = ";";
            continue;
          }
        }
        output += rawIdent;
        if (rawIdent.trim()) prevSignificant = rawIdent[rawIdent.length - 1];
        i = end;
        continue;
      }
      output += ch;
      if (!/\s/.test(ch)) prevSignificant = ch;
      i++;
    }
    return output.replace(/<\/(style)/gi, "<\\/$1");
  }

  const detached = parseWebDocument(html);
  const getTagName = Object.getOwnPropertyDescriptor(Element.prototype, "tagName")?.get;
  const getNamespaceURI = Object.getOwnPropertyDescriptor(Element.prototype, "namespaceURI")?.get;
  const getAttributes = Object.getOwnPropertyDescriptor(Element.prototype, "attributes")?.get;
  const getParentElement = Object.getOwnPropertyDescriptor(Node.prototype, "parentElement")?.get;
  const textContentDesc = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
  const getTemplateContent = Object.getOwnPropertyDescriptor(HTMLTemplateElement.prototype, "content")?.get;
  const nodeContains = Node.prototype.contains;
  const elemHasAttr = Element.prototype.hasAttribute;
  const elemGetAttr = Element.prototype.getAttribute;
  const elemRemoveAttr = Element.prototype.removeAttribute;
  const elemRemoveAttrNS = Element.prototype.removeAttributeNS;
  const elemSetAttr = Element.prototype.setAttribute;
  const elemSetAttrNS = Element.prototype.setAttributeNS;
  const elemRemove = Element.prototype.remove;

  function hasForeignAncestor(el: Element): boolean {
    let cur = getParentElement ? getParentElement.call(el) : el.parentElement;
    while (cur) {
      const ns = getNamespaceURI ? getNamespaceURI.call(cur) : cur.namespaceURI;
      if (ns !== xhtmlNs) return true;
      cur = getParentElement ? getParentElement.call(cur) : cur.parentElement;
    }
    return false;
  }

  function removeAttributeSafely(node: Element, attribute: Attr) {
    if (attribute.namespaceURI) {
      elemRemoveAttrNS.call(node, attribute.namespaceURI, attribute.localName);
    } else {
      elemRemoveAttr.call(node, attribute.name);
    }
  }

  function clean(root: Document | DocumentFragment) {
    for (const node of Array.from(root.querySelectorAll("*"))) {
      if (!nodeContains.call(root, node)) continue;
      const tag = String(getTagName ? getTagName.call(node) : node.tagName).toUpperCase();
      const ns = getNamespaceURI ? getNamespaceURI.call(node) : node.namespaceURI;
      if (
        blockedTags.has(tag) ||
        ((tag === "STYLE" || tag === "TITLE") && (ns !== xhtmlNs || hasForeignAncestor(node))) ||
        (tag === "META" &&
          (elemHasAttr.call(node, "http-equiv") ||
            elemGetAttr.call(node, "name")?.trim().toLowerCase() === "referrer"))
      ) {
        elemRemove.call(node);
        continue;
      }
      if (tag === "STYLE") {
        const currentText = String(textContentDesc?.get?.call(node) ?? "");
        textContentDesc?.set?.call(node, sanitizeCss(currentText));
      }
      const attrList = Array.from(
        (getAttributes ? getAttributes.call(node) : node.attributes) as NamedNodeMap,
      );
      for (const attribute of attrList) {
        const name = attribute.name.toLowerCase();
        const localName = attribute.localName.toLowerCase();
        const value = attribute.value.trim();
        if (
          name.startsWith("on") ||
          localName.startsWith("on") ||
          blockedAttrs.has(name) ||
          blockedAttrs.has(localName) ||
          ((name === "href" ||
            name.endsWith(":href") ||
            localName === "href") &&
            !value.startsWith("#")) ||
          ((name === "src" || name === "poster" || name === "background") &&
            !safeMediaUrl(value))
        ) {
          removeAttributeSafely(node, attribute);
        } else if (name === "style" || cssValueAttrs.has(name) || cssValueAttrs.has(localName)) {
          const sanitizedVal = sanitizeCss(attribute.value);
          if (sanitizedVal !== attribute.value) {
            if (attribute.namespaceURI) {
              elemSetAttrNS.call(node, attribute.namespaceURI, attribute.name, sanitizedVal);
            } else {
              elemSetAttr.call(node, attribute.name, sanitizedVal);
            }
          }
        }
      }
      if (tag === "A" || tag === "AREA") {
        const remainingAttrs = Array.from(
          (getAttributes ? getAttributes.call(node) : node.attributes) as NamedNodeMap,
        );
        for (const attribute of remainingAttrs) {
          const attrName = attribute.name.toLowerCase();
          const localName = attribute.localName.toLowerCase();
          if (
            attrName === "href" ||
            attrName.endsWith(":href") ||
            localName === "href"
          ) {
            const href = attribute.value.trim();
            if (href.startsWith("#"))
              elemSetAttrNS.call(
                node,
                attribute.namespaceURI,
                attribute.name,
                `about:srcdoc${href}`,
              );
          }
        }
      }
      if (node instanceof HTMLTemplateElement) {
        const content = getTemplateContent ? getTemplateContent.call(node) : node.content;
        clean(content);
      }
    }
  }
  clean(detached);
  const head = detached.head ?? detached.documentElement;
  const policy = detached.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = previewPolicy;
  const charset = detached.createElement("meta");
  charset.setAttribute("charset", "utf-8");
  head.prepend(policy, charset);
  if (!detached.title) detached.title = "Preview";
  const styles = detached.createElement("style");
  styles.textContent = sanitizeCss(css);
  head.append(styles);
  return `<!doctype html>${detached.documentElement.outerHTML}`;
}

export function copyWebDocument(html: string, css: string) {
  const detached = parseWebDocument(html);
  const head = detached.head ?? detached.documentElement;
  if (!head.querySelector("meta[charset]")) {
    const charset = detached.createElement("meta");
    charset.setAttribute("charset", "utf-8");
    head.prepend(charset);
  }
  if (!head.querySelector('meta[name="viewport"]')) {
    const viewport = detached.createElement("meta");
    viewport.name = "viewport";
    viewport.content = "width=device-width, initial-scale=1";
    head.append(viewport);
  }
  if (!detached.title) detached.title = "My example";
  const styles = detached.createElement("style");
  styles.textContent = css.replace(/<\/style/gi, "<\\/style");
  head.append(styles);
  return `<!doctype html>\n${detached.documentElement.outerHTML}`;
}
