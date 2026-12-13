export type MethodCategory = "list" | "dict" | "str" | "set" | "tuple";

export interface MethodComplexity {
  timeAverage: string;
  timeWorst: string;
  space: string;
}

export interface MethodExample {
  label: string;
  code: string;
  explanation?: string;
  tr?: { label: string; explanation: string };
}

export interface MethodEntry {
  id: string;
  language: "python";
  category: MethodCategory;
  name: string;
  signature: string;
  summary: string;
  description?: string;
  keywords?: string[];
  aliases?: string[];
  pythonVersion?: string;
  notes?: string[];
  examples?: MethodExample[];
  relatedMethods?: string[];
  mutates: boolean;
  complexity: MethodComplexity;
  cpythonInternals: string;
  gotchas: string[];
  defaultCode: string;
  tr?: { summary: string; description: string; gotchas: string[] };
}
