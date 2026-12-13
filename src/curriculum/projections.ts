// Server/build projections of the canonical index. Clients import these types,
// not the editorial data or this projection pipeline.
import type {
  CurriculumData, CurriculumTopic, CurriculumHome,
  CurriculumLearn, CurriculumExploreData,
} from "./types";
import { normalizeCurriculumSearch, prepareSearchTopic, topicLink, projectFields } from "./selectors";
export { topicLink } from "./selectors";
function homeTopic(topic: CurriculumTopic) {
  return { ...topicLink(topic), ...projectFields(topic, ["category", "summary", "localized", "meta", "mutates", "header", "since"]) };
}
const homes = new WeakMap<CurriculumData, CurriculumHome>();
export function projectHome(curriculum: CurriculumData): CurriculumHome {
  let projection = homes.get(curriculum);
  if (!projection) {
    projection = {
      ...projectFields(curriculum, ["technology", "standard", "home"]),
      topics: curriculum.topics.map(homeTopic),
      categories: curriculum.categories.map(category => projectFields(category, ["id", "title", "summary", "symbol"])),
    };
    homes.set(curriculum, projection);
  }
  return projection;
}
const timelines = new WeakMap<CurriculumData, CurriculumLearn>();
export function projectLearn(curriculum: CurriculumData): CurriculumLearn {
  let projection = timelines.get(curriculum);
  if (!projection) {
    projection = {
      technology: curriculum.technology, standard: curriculum.standard, chapters: curriculum.chapters,
      topics: curriculum.topics.map(topic => {
        return {
          ...topicLink(topic),
          ...projectFields(topic, ["category", "summary", "learningSummary", "localized", "difficulty", "stage", "hasPractice", "estimatedMinutes"]),
        };
      }),
    };
    timelines.set(curriculum, projection);
  }
  return projection;
}
const catalogs = new WeakMap<CurriculumData, CurriculumExploreData>();
export function projectExplore(curriculum: CurriculumData): CurriculumExploreData {
  let projection = catalogs.get(curriculum);
  if (!projection) {
    projection = {
      technology: curriculum.technology,
      categories: curriculum.categories.map(({ id, title }) => ({ id, title })),
      topics: curriculum.topics.map(topic => {
        const prepared = prepareSearchTopic(topic, curriculum.technology);
        const summaries = new Set([topic.summary.en, topic.summary.tr].map(normalizeCurriculumSearch));
        return {
          ...homeTopic(topic), ...projectFields(topic, ["order", "legacyOrder", "intents", "difficulty", "stage"]),
          search: {
            text: prepared.haystack,
            // Display summaries already travel with the card and are indexed by
            // the client once. Do not serialize them a second time as fields.
            fields: [...new Set(prepared.fields)].filter(field => !summaries.has(field)),
          },
        };
      }),
    };
    catalogs.set(curriculum, projection);
  }
  return projection;
}
