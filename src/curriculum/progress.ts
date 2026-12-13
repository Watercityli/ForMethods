/** Published identities come from the selected technology's canonical index.
 * Stored records may include duplicates, removed topics or other technologies. */
export function curriculumProgress(
  publishedTopicIds: readonly string[],
  learned: readonly string[],
) {
  const published = new Set(publishedTopicIds);
  const completedIds = new Set(learned.filter(id => published.has(id)));
  const total = published.size;
  const completed = completedIds.size;
  return {
    completedIds,
    completed,
    total,
    percent: total ? Math.round(completed / total * 100) : 0,
  };
}
