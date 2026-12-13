# ForMethods curriculum authoring

ForMethods V7 has one logical curriculum built from the existing technology catalogs plus modular authored lessons. Existing catalogs remain the authoritative detailed reference content. Generated discovery indexes contain identity, bilingual summaries, categories, learning placement, relationships, runtime claims and card metadata; they do not duplicate explanations or executable example bodies. The existing C# and HTML Home preview snippets remain deliberately small exceptions.

## Production data flow

1. `src/curriculum/types.ts` defines technology-neutral topics, chapters, categories, examples and lessons. A Python concept is not forced into the method schema; HTML elements and CSS features have their own topic types.
2. `src/curriculum/generate.ts` adapts original catalogs and learning paths. Python's editorial taxonomy in `python-path.ts` derives authored membership from category/order metadata: introduction, syntax, values, control flow and collection concepts precede references, then intermediate/advanced lessons follow. Three references using lambdas, exceptions or imports follow those prerequisites. Original IDs/URLs and guided relative ordering remain; repeated legacy CSS placement is deduplicated.
3. `scripts/generate-curriculum.cjs` validates and emits `src/curriculum/indexes/{technology}.json`. These are derived build artifacts, not editorial databases. Do not edit them manually.
4. `loadCurriculum(technology)` in `registry.ts` dynamically loads only the requested technology's discovery index. Server routes pass that lightweight data to interactive clients. Clients use `selectors.ts`; they must not import `generate.ts`, `detail-loaders.ts`, or all six full catalogs.
5. `detail-loaders.ts` loads detailed original content or a published lesson only for a detail route or an explicit example action. Runnable samples keep the existing technology runtime. Expected stdout is optional for existing Python reference samples whose source never provided it, and required for the new runnable foundations.

`topic.id` is the shared completion, favorite, history and search identity. Python reference IDs such as `list-append` remain unchanged. Other reference IDs retain `technology:category:slug`. New lessons use `python:foundations:variables` and equivalent scoped IDs. The existing `formethods:v2` browser-storage schema requires no destructive migration.

## Add a published lesson once

Add one complete `CurriculumLesson` to the relevant module under `src/curriculum/lessons/python/` (aggregated once in `python.ts`) or to `javascript.ts`. Give it:

- A unique stable ID and slug, a registered primary category, a positive order within that category, and explicit prerequisites that precede it. Python uses `introduction`, `syntax`, `types`, `io`, `conditions`, `loops`, the five collection categories, `functions`, `modules`, `exceptions`, `files`, `oop`, `iteration` and `advanced`. Its three existing `python:foundations:*` identities remain stable while primary categories change. JavaScript retains `foundations`.
- Meaningful EN/TR title, summary, what/why/how explanations, syntax and common mistakes.
- An introductory and a practical example, with bilingual explanations and accurate expected stdout for executable programming examples.
- The actual supported host (`pyodide` or `native-worker` here), executable eligibility and valid related topic IDs.
- Where useful, an optional bilingual practice prompt/hint, editable starter, one solution and expected stdout. It uses the existing challenge/editor/focus/Reset/output-feedback flow; there is no separate assessment engine. Solutions must execute correctly, and unsupported examples cannot publish runnable practices.

Run `npm run curriculum:generate` and `npm run test:curriculum`. The registered topic automatically joins Learn, its primary Explore category, search, navigation, completion totals, relationships, Home counts and the existing Example → Playground flow. There is no separate list to update in each UI. Python lessons resolve at `/lessons/{slug}`; JavaScript lessons resolve at `/javascript/lessons/{slug}`. Existing reference detail URLs remain untouched.

For a future new category, add its bilingual editorial taxonomy once in the generation adapter before publishing topics in that category. The model uses string category IDs and technology-specific taxonomy; it does not require expanding a method-only union. Authored detail lookup follows the canonical `contentSource` and stable ID, without requiring a `foundations` ID namespace. For another technology's lessons, add a scoped authored module and its detail-loader/generation registration using the same lesson shape and that runtime's actual capability contract. New detail route integration must retain the technology's existing route context.

Do not modify reference catalogs to impersonate concepts as methods. Do not claim DOM, network, native threading, host filesystem or script execution when the relevant sandbox does not support it.

Mark an unsupported example `executable: false` and explain its platform restrictions honestly. Such examples can be published as readable lesson content without fabricated stdout. Topic execution eligibility is derived from examples that are executable in the actual technology runtime. The lesson page shows a localized read-only limitation instead of runtime controls for an unsupported selected example, while eligible examples in the same lesson retain the existing execution flow.

## Structure authored reading without duplicating content

`CurriculumLesson.presentation` optionally describes the reading order of the existing bilingual `what`, `why` and `how` prose. Deliberately separate meaningful paragraphs with `\n\n`; EN/TR must have matching paragraph counts in each field. A `LessonTextRef` selects zero-based paragraph indices. Keep an introduction short, place any necessary capability note before the examples, and organize the remaining explanation under localized headings after the interactive example.

```ts
presentation: {
  introduction: { field: "what", paragraphs: [0] },
  after: [
    { id: "purpose", kind: "explanation", title: bi("Why this matters", "Neden önemlidir"), source: { field: "why", paragraphs: [0] } },
    { id: "walkthrough", kind: "steps", title: bi("Follow the example", "Örneği izleyin"), source: { field: "how", paragraphs: [0, 1] } },
  ],
}
```

Use `steps` only for an actual ordered process, `note` for a compact distinction or restriction, and `details` only for supplementary explanation. The introduction and `before` blocks must explain enough to understand the first example without opening documentation. The authored lesson renderer groups all `after` blocks and common mistakes behind one initially collapsed `LessonDisclosure`; supplementary blocks become ordinary sections inside it, rather than nested accordions. Practice hints and solutions keep their independent controls. All source paragraphs must appear exactly once across the introduction and `before`/`after` blocks; the example above assumes one `what` paragraph, one `why` paragraph and two procedural `how` paragraphs. IDs must be unique within the lesson, headings must be present in both languages, and references must be in range. `validateLessonPresentation` enforces these rules during curriculum validation. `node scripts/validate-lesson-presentation.cjs` additionally checks all published presentations, the legacy adapter and invalid editorial fixtures.

Disclosure state belongs only to the keyed lesson control, resets on lesson navigation and is never stored in preferences. It does not own or remount the editor, practice, progress or favorites. Hidden content remains a single rendered copy with native `hidden` semantics; expanded blocks use level-three headings below the disclosure's level-two heading. This behavior applies to authored lessons only, not legacy method reference pages.

Lessons without presentation metadata remain readable through `getLessonPresentation`'s compatibility adapter. It retains all old prose using localized default headings. The shared authored renderer uses `LessonReading` and `LessonParagraphs` with the existing example/runtime components, distinguishes reference output from execution output, and retains the current practice and persistence flows. Metadata is kept beside canonical detailed content, never in the generated summary index. This model is technology-neutral; adding future authored C++, C#, HTML or CSS lessons still requires the existing generation/detail-route registration and honest runtime eligibility, rather than a separate lesson design.

## Validation and compatibility

`npm run build` and `npm run dev` run generation and curriculum validation through lifecycle hooks. `node scripts/generate-curriculum.cjs --check` checks that committed generated indexes are current without writing them.

The generation adapter rejects duplicate source identities/routes and unregistered source categories before Map normalization or legacy timeline deduplication can hide them, and checks that every source topic is emitted. `validation.ts` checks duplicate identities/routes, primary-category and complete-timeline coverage, chapter placement and navigation order, prerequisites and cycles, localization, detail/example completeness, relationship/comparison resolution, Playground URLs, expected-output metadata and supported runtime claims. Validation runs in tooling, not on every browser render.

`legacy-compatibility.json` is an immutable identity/URL baseline for 412 already-published references. It contains no educational content. New references may be added; existing IDs and bookmarks cannot silently disappear or move. Do not regenerate this baseline to hide a validation failure. Any intentional future compatibility change needs an explicit preserved URL/identity strategy.

The standalone validator also proves 44 negative fixtures are rejected, compares 115 legacy search results/ranking cases in all five Python locales and all six catalogs, validates next/previous links, and executes all 93 eligible Python authored examples and 37 practice solutions with fresh globals in real asynchronous Pyodide, matching the Worker. It checks input examples' read-only metadata and uses Python AST inspection to reject unsupported stdin in eligible samples. All six JavaScript authored examples still run in the unchanged Worker evaluator. Existing catalogs have their own executable validations, including 207 Python snippets.

## Published curriculum and expansion roadmaps

`getCurriculumRoadmap(curriculum)` in `roadmaps.ts` produces a technology-specific sequence with bilingual chapters/competencies, prerequisites, published coverage IDs, implementation status and validation status. Roadmaps never publish planned topics. Every current topic is connected to its existing roadmap coverage. A reference catalog provides useful partial coverage; it does not imply a complete beginner-to-advanced course.

| Technology | Published topics | Learn chapters | Primary categories | Roadmap chapters | Covered competencies | Partial competencies | Planned competencies |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Python 3.12 | 135 | 20 | 18 | 15 | 20 | 15 | 2 |
| C++20 | 121 | 11 | 11 | 12 | 0 | 4 | 24 |
| JavaScript ES2024 | 43 | 11 | 9 | 12 | 3 | 9 | 17 |
| C# 14 / .NET 10 | 52 | 10 | 10 | 11 | 0 | 5 | 19 |
| HTML Living Standard | 54 | 10 | 8 | 10 | 0 | 10 | 10 |
| Modern CSS | 57 | 11 | 11 | 11 | 0 | 15 | 8 |

Covered means the named competency is taught by validated published lessons. Partial means relevant validated content exists but the broader competency still needs depth or capabilities. Planned means no published topic teaches that competency; its validation status is `not-published`.

Python now meaningfully teaches fundamentals, control flow, collections, functions/scope, selected standard-library tools, exceptions, virtual files, OOP, iteration and selected advanced concepts. It still needs fully interactive browser stdin, package/venv/dependency workflows, module main guards, frozenset, binary files, CSV/deeper validation, exception chaining, custom iterator implementations, deeper object protocols/hashing/frozen dataclasses, Callable/Protocol/TypedDict/narrowing, cancellation/TaskGroup/async contexts, native concurrency, full test fixtures/profiling, descriptors and metaclasses. These are unpublished or explicitly partial outcomes, not completed content. C++ still needs dedicated language foundations, control flow/functions, references/pointers/lifetime, RAII/ownership, classes, copy/move, templates/concepts, exceptions, modern C++20 and advanced concurrency/performance lessons. JavaScript still needs deeper coercion, control flow, functions/closures/this, object/prototype/classes, modules, iteration, errors, async flow and modern language features. Browser APIs are explicitly a separate, currently unsupported Worker platform.

C# still needs dedicated fundamentals, control flow/methods, value/reference semantics, classes/interfaces, generics, delegates/events, exceptions/resources, advanced async, patterns/records/nullable references and modern C# lessons. HTML still needs integrated parsing/nesting, content hierarchy, accessibility, complete form validation/submission explanations, resource boundaries, auditing and modern semantics. CSS still needs standalone cascade/specificity/inheritance, units, flow, advanced Flexbox/Grid, font loading, responsive strategy, architecture, motion accessibility and modern layout composition.

V7.2 can add coherent validated groups for the remaining outcomes through the same registration path. There is no need to rebuild Learn, Explore, search, storage or Home. Browser stdin and native concurrency need separately scoped runtime decisions; adding their titles does not grant execution capabilities.
