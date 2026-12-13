import { loadCurriculum, getLearningContext } from "@/curriculum/registry";
import { getTopicDetail } from "@/curriculum/detail-loaders";
import { topicLink } from "@/curriculum/projections";
import type { CurriculumExample, CurriculumTopic } from "@/curriculum/types";
import type { Technology } from "./technologies";

export async function getLessonPage(technology: "python" | "javascript" | "cpp" | "csharp" | "html" | "css", slug: string) {
  const curriculum = await loadCurriculum(technology);
  const topic = curriculum.topics.find(item => item.contentSource === "lesson" && item.slug === slug);
  if (!topic) return undefined;
  const detail = await getTopicDetail(topic.id);
  const context = getLearningContext(curriculum, topic.id);
  if (!detail?.lesson || !context) return undefined;
  return {
    lesson: detail.lesson,
    categoryTitle: curriculum.categories.find(category => category.id === topic.category)!.title,
    context,
    prerequisites: topic.prerequisites.map(id => curriculum.topics.find(item => item.id === id)).filter((item): item is CurriculumTopic => Boolean(item)).map(({id, title, href}) => ({id, title, href})),
    related: topic.related.map(id => curriculum.topics.find(item => item.id === id)).filter((item): item is CurriculumTopic => Boolean(item)).map(topicLink),
  };
}

export type InjectedPlaygroundExample = {
  topic: Pick<CurriculumTopic, "id" | "title" | "contentSource">;
  example: CurriculumExample;
};

/** Resolve an existing canonical ID on the server; no arbitrary code travels in URLs. */
export async function getPlaygroundExample(technology: Technology, id?: string, sample?: string): Promise<InjectedPlaygroundExample | undefined> {
  if (!id) return undefined;
  const curriculum = await loadCurriculum(technology);
  const topic = curriculum.topics.find(item => item.id === id);
  if (!topic?.executable) return undefined;
  const detail = await getTopicDetail(topic.id);
  const example = detail?.examples.find(item => item.id === sample) ?? detail?.examples[0];
  if (!example?.executable) return undefined;
  return { topic: { id: topic.id, title: topic.title, contentSource: topic.contentSource }, example };
}
