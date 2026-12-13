"use client";

import type { PlaygroundProps } from "./runtime-playground";
import { CodeSandbox } from "./sandbox/code-sandbox";

export function CsharpSandbox(props: PlaygroundProps) {
  return <CodeSandbox language="csharp" {...props} />;
}
