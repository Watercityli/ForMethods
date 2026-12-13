import type { PracticeContract } from "../types";
export const output = (expected: string): PracticeContract => ({version:1,kind:"output",output:{expected}});
export const behavior = (expected: string | undefined, ...checks: [string, string, string][]): PracticeContract => ({version:1,kind:"behavior",output: expected === undefined ? undefined : {expected},checks:checks.map(([expression,en,tr])=>({expression,label:{en,tr}}))});
export const dom = (...checks: Extract<PracticeContract,{kind:"html-dom"}>["checks"]): PracticeContract => ({version:1,kind:"html-dom",checks});
export const declarations = (html: string, selector: string, properties: Record<string,string>): PracticeContract => ({version:1,kind:"css-declarations",html,targets:[{selector,properties}]});
