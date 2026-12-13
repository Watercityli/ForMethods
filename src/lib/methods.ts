import { METHODS } from "@/data/methods/index";
import type { MethodEntry } from "@/data/methods/types";

export function getMethodByRoute(
  category: string,
  methodName: string,
): MethodEntry | undefined {
  return METHODS.find(
    (method) => method.category === category && method.name === methodName,
  );
}

export function getMethodById(methodId: string): MethodEntry | undefined {
  return METHODS.find((method) => method.id === methodId);
}

export function getMethodHref(method: MethodEntry): string {
  return `/methods/${method.category}/${method.name}`;
}

export function getRelatedMethods(method: MethodEntry): MethodEntry[] {
  return (method.relatedMethods ?? [])
    .map((methodId) => getMethodById(methodId))
    .filter((related): related is MethodEntry => Boolean(related));
}
