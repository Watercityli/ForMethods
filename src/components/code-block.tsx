import type { Technology } from "@/lib/technologies";
import { CopyButton } from "./copy-button";

// Small presentation lexer; source stays ordinary text and is never injected as HTML.
export function PythonCode({ code }: { code: string }) {
  return <SyntaxCode code={code} language="python" />;
}

const TOKEN_PATTERNS: Record<Technology, RegExp> = {
  python:
    /(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield)\b|\b\d+(?:\.\d+)?\b)/g,
  javascript:
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|yield)\b|\b\d+(?:\.\d+)?\b)/g,
  cpp:
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#\s*(?:include|define|ifdef|ifndef|endif|pragma)\b|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:auto|bool|break|case|catch|char|class|const|constexpr|continue|default|delete|do|double|else|enum|explicit|false|float|for|if|inline|int|long|namespace|new|noexcept|nullptr|operator|override|private|protected|public|return|short|signed|sizeof|static|std|struct|switch|template|this|throw|true|try|typename|unsigned|using|virtual|void|while)\b|\b\d+(?:\.\d+)?\b)/g,
  csharp:
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|\$?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:abstract|as|async|await|base|bool|break|byte|case|catch|char|checked|class|const|continue|decimal|default|delegate|do|double|else|enum|event|explicit|false|finally|float|for|foreach|if|in|int|interface|internal|is|long|namespace|new|null|object|out|override|params|private|protected|public|readonly|record|ref|return|sealed|short|static|string|struct|switch|this|throw|true|try|typeof|uint|ulong|unchecked|using|var|virtual|void|while|yield)\b|\b\d+(?:\.\d+)?\b)/g,
  html: /(<!--[\s\S]*?-->|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|<\/?[a-zA-Z][\w:-]*|\/?>)/g,
  css: /(\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[a-zA-Z-]+|:[a-zA-Z-]+(?:\([^)]*\))?|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|dvh|dvw|ch|fr|ms|s|deg)?\b)/g,
};

function classifyToken(token: string, language: Technology): string | undefined {
  if (!token) return undefined;
  if (
    (language === "python" && token.startsWith("#")) ||
    token.startsWith("//") ||
    token.startsWith("/*") ||
    token.startsWith("<!--")
  ) {
    return "comment";
  }
  if (/^(?:\$?["'`])/.test(token)) {
    return "string";
  }
  if (/^\d/.test(token)) {
    return "number";
  }
  if (language === "html") {
    if (token.startsWith("<") || token === ">" || token === "/>") return "keyword";
    return undefined;
  }
  if (language === "css") {
    if (token.startsWith("@") || token.startsWith(":")) return "keyword";
    return undefined;
  }
  if (/^(?:#\s*[a-z]+|[A-Za-z_]\w*)$/.test(token)) {
    return "keyword";
  }
  return undefined;
}

export function SyntaxCode({
  code,
  language = "python",
}: {
  code: string;
  language?: Technology;
}) {
  const tokens = code.split(TOKEN_PATTERNS[language]);
  return (
    <code>
      {tokens.map((token, i) => {
        const kind = classifyToken(token, language);
        return kind ? (
          <span className={`syntax-${kind}`} key={i}>
            {token}
          </span>
        ) : (
          token
        );
      })}
    </code>
  );
}

export function CodeBlock({
  code,
  label,
  language = "python",
}: {
  code: string;
  label: string;
  language?: Technology;
}) {
  return (
    <div className="code-sample">
      <div className="code-sample-heading">
        <span>{label}</span>
        <CopyButton value={code} />
      </div>
      <pre className="example-code" tabIndex={0} aria-label={label}>
        <SyntaxCode code={code} language={language} />
      </pre>
    </div>
  );
}
