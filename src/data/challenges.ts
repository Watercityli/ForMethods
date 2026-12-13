import { getMethodById } from "@/lib/methods";
export const challenges: Record<
  string,
  { en: string; tr: string; code: string; expected: string; hint: string }
> = {
  "list-append": {
    en: 'Add "build" to tasks, then print the list.',
    tr: 'tasks listesine "build" ekle ve listeyi yazdır.',
    code: 'tasks = ["study", "exercise"]\n# ...\nprint(tasks)',
    expected: "['study', 'exercise', 'build']",
    hint: 'tasks.append("build")',
  },
  "list-extend": {
    en: "Add both new tasks as separate items.",
    tr: "İki yeni görevi ayrı elemanlar olarak ekle.",
    code: 'tasks = ["study"]\nnew_tasks = ["exercise", "build"]\n# ...\nprint(tasks)',
    expected: "['study', 'exercise', 'build']",
    hint: "tasks.extend(new_tasks)",
  },
  "dict-get": {
    en: 'Read "city" with "Unknown" as the fallback.',
    tr: '"city" değerini oku; yoksa "Unknown" kullan.',
    code: 'profile = {"name": "Ada"}\n# ...',
    expected: "Unknown",
    hint: 'print(profile.get("city", "Unknown"))',
  },
  "str-split": {
    en: "Split the tags at commas, then print the list.",
    tr: "Etiketleri virgüllerden böl ve listeyi yazdır.",
    code: 'tags = "python,web,learning"\n# ...',
    expected: "['python', 'web', 'learning']",
    hint: 'print(tags.split(","))',
  },
  "set-discard": {
    en: "Remove 3 without an error, then print the sorted values.",
    tr: "Hata oluşturmadan 3 değerini sil ve sıralı değerleri yazdır.",
    code: "values = {1, 2}\n# ...\nprint(sorted(values))",
    expected: "[1, 2]",
    hint: "values.discard(3)",
  },
  "tuple-count": {
    en: "Print how many times 2 appears.",
    tr: "2 değerinin kaç kez geçtiğini yazdır.",
    code: "values = (2, 1, 2, 3, 2)\n# ...",
    expected: "3",
    hint: "print(values.count(2))",
  },
};
for (const id of Object.keys(challenges))
  if (!getMethodById(id)) throw new Error(`Broken challenge: ${id}`);
