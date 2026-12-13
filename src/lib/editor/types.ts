export type EditorLanguage =
  | "python"
  | "javascript"
  | "cpp"
  | "csharp"
  | "html"
  | "css";

export type TokenType =
  | "plain"
  | "keyword"
  | "type"
  | "function"
  | "string"
  | "escape"
  | "number"
  | "comment"
  | "preprocessor"
  | "constant"
  | "property"
  | "tag"
  | "operator"
  | "punctuation";

export interface SyntaxToken {
  type: TokenType;
  text: string;
  start: number;
  end: number;
}

export type BracketMatch =
  | { open: number; close: number; unmatched?: false }
  | { pos: number; unmatched: true };
