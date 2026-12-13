"use client";

import type { PlaygroundProps } from "./runtime-playground";
import { CodeSandbox } from "./sandbox/code-sandbox";

export function CppSandbox(props: PlaygroundProps) {
  return <CodeSandbox language="cpp" {...props} />;
}
