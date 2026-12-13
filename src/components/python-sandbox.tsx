"use client";

import type { PlaygroundProps } from "./runtime-playground";
import { CodeSandbox } from "./sandbox/code-sandbox";

export function PythonSandbox(props: PlaygroundProps) {
  return <CodeSandbox language="python" {...props} />;
}
