"use client";

import type { PlaygroundProps } from "./runtime-playground";
import { CodeSandbox } from "./sandbox/code-sandbox";

export function JavascriptSandbox(props: PlaygroundProps) {
  return <CodeSandbox language="javascript" {...props} />;
}
