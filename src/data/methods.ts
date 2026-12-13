export { METHODS, CATEGORIES } from "./methods/index";
export type {
  MethodCategory,
  MethodComplexity,
  MethodEntry,
} from "./methods/types";
export {
  getMethodById,
  getMethodByRoute,
  getMethodHref,
  getRelatedMethods,
} from "@/lib/methods";
export { searchMethods } from "@/lib/search";
