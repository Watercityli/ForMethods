"use client";
import dynamic from "next/dynamic";
import type { RefObject } from "react";
import type { PlaygroundControl } from "./playground-control";
import type { ProgrammingTechnology } from "@/lib/technologies";
const PythonRuntime = dynamic(() =>
  import("./python-sandbox").then((m) => m.PythonSandbox),
);
const CppRuntime = dynamic(() =>
  import("./cpp-sandbox").then((m) => m.CppSandbox),
);
export type PlaygroundProps = {
  defaultCode: string;
  code?: string;
  onCodeChange?: (code: string) => void;
  expectedOutput?: string;
  defaultStdin?: string;
  stdin?: string;
  onStdinChange?: (stdin: string) => void;
  control?: RefObject<PlaygroundControl | null>;
  onActivity?: () => void;
};
const JavascriptRuntime = dynamic(() => import("./javascript-sandbox").then(m => m.JavascriptSandbox));
const CsharpRuntime = dynamic(() => import("./csharp-sandbox").then(m => m.CsharpSandbox));
const runtimes = { python: PythonRuntime, cpp: CppRuntime, javascript: JavascriptRuntime, csharp: CsharpRuntime };
export function RuntimePlayground({
  language,
  ...props
}: PlaygroundProps & { language: ProgrammingTechnology }) {
  const Runtime = runtimes[language];
  return <Runtime key={language} {...props} />;
}
