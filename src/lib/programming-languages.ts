// Compatibility exports for existing catalog tooling; selectable items are technologies.
export {
  technologies as programmingLanguages,
  isTechnology as isProgrammingLanguage,
  technologyRoute as languageRoute,
  technologyFromPath as languageFromPath,
  entryTechnology as entryLanguage,
} from "./technologies";
export type { Technology as ProgrammingLanguage } from "./technologies";
