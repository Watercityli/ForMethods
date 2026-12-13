import { PYTHON_FOUNDATION_LESSONS } from "./python/foundations";
import { PYTHON_CONTROL_FUNCTION_LESSONS } from "./python/control-functions";
import { PYTHON_COLLECTION_INTERMEDIATE_LESSONS } from "./python/collections-intermediate";
import { PYTHON_ADVANCED_LESSONS } from "./python/advanced";
import { PYTHON_COMPLETION_LESSONS } from "./python/completion";
import { PYTHON_OBJECT_COMPLETION } from "./python/completion-object-model";
import { PYTHON_ADVANCED_COMPLETION } from "./python/completion-advanced";
import type { CurriculumLesson } from "../types";
import { applyPractices } from "../practice/authoring";
import { pythonPractices } from "../practice/python";

/** One canonical authored source; chapter placement is derived from metadata. */
export const PYTHON_LESSONS: CurriculumLesson[] = applyPractices([
  ...PYTHON_FOUNDATION_LESSONS,
  ...PYTHON_CONTROL_FUNCTION_LESSONS,
  ...PYTHON_COLLECTION_INTERMEDIATE_LESSONS,
  ...PYTHON_ADVANCED_LESSONS,
  ...PYTHON_COMPLETION_LESSONS,
  ...PYTHON_OBJECT_COMPLETION,
  ...PYTHON_ADVANCED_COMPLETION,
], pythonPractices);
