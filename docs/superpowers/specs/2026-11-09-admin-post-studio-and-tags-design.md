# Admin post studio, primary-to-university tags, worked examples, and post Q&A

## Goal

Enable admins to create and edit structured educational posts, problem-solving guides, and concept lessons in `/admin` across Primary, Middle School, High School, and University tracks, tagged for discovery from the Home (`/`) search and `@tanstack/react-form` Advanced Search Dialog, and rendered in `ConceptReader` with rich method guidance, step-by-step worked examples, graded practice exercises, reactions, link sharing, and live student Q&A below the exercises.

## Architecture

1. **Domain model (`packages/domain/src/curriculum.ts` and `packages/domain/src/domains/identity/academic-profile.ts`)**
   - Expand `ALL_STUDENT_GRADE_TRACKS` and `StudentGradeTrack` in `packages/domain/src/domains/identity/academic-profile.ts` with three University tracks alongside the existing 10 K-12 tracks:
     - `uni_year_1` (`Đại học • Năm 1 Đại cương` / `University • Year 1 Foundation`)
     - `uni_year_2` (`Đại học • Năm 2 Cơ sở ngành` / `University • Year 2 Core`)
     - `uni_advanced` (`Đại học • Chuyên sâu & Nghiên cứu` / `University • Advanced & Research`)
   - Update `resolveEducationStageForGradeTrack` and `resolveFallbackStageFromGradeKey` so `uni_year_1`, `uni_year_2`, and `uni_advanced` resolve to `"university"`, while `university_prep` continues resolving to `"high_school"`.
   - Define `ConceptPostKind` in `packages/domain/src/curriculum.ts`:
     - `Schema.Literals(["concept_lesson", "problem_solving_guide", "exam_strategy", "real_world_article"])`
     - `resolveConceptPostKind(pack)` defaults omitted `postKind` to `"concept_lesson"`.
   - Define tag normalization and preset STEM tag catalog in `packages/domain/src/curriculum.ts`:
     - `normalizeConceptTag(rawTag: string): string` normalizes diacritics and whitespace into lowercase kebab tokens such as `"can-bang-phuong-trinh"`, `"bao-toan-electron"`, `"dai-cuong-dai-hoc"`, and `"olympiad"`.
     - `PRESET_CONCEPT_TAGS` provides curated tags across Chemistry, Physics, Math, Biology, Informatics, Primary-to-High-School exams, and University foundation courses.
   - Define `WorkedExample` and `PostFaqItem` schemas in `packages/domain/src/curriculum.ts`:
     - `WorkedExample`:
       - `exampleId: Schema.NonEmptyString`
       - `title: Schema.NonEmptyString`
       - `problemMarkdown: Schema.NonEmptyString`
       - `patternHint: Schema.String`
       - `steps: Schema.Array(ForwardStep)`
       - `finalAnswerText: Schema.NonEmptyString`
     - `PostFaqItem`:
       - `faqId: Schema.NonEmptyString`
       - `question: Schema.NonEmptyString`
       - `answerMarkdown: Schema.NonEmptyString`
   - Extend `ConceptSummary` and `ConceptPack` with backwards-compatible optional fields so existing seed packs and stored JSON blobs decode without migration breaks:
     - `postKind: Schema.optional(ConceptPostKind)`
     - `tags: Schema.optional(Schema.Array(Schema.String))`
     - `guideMarkdown: Schema.optional(Schema.String)` (on `ConceptPack`)
     - `workedExamples: Schema.optional(Schema.Array(WorkedExample))` (on `ConceptPack`)
     - `faqItems: Schema.optional(Schema.Array(PostFaqItem))` (on `ConceptPack`)
   - Extend `ConceptSearchCriteria`, `DEFAULT_CONCEPT_SEARCH_CRITERIA`, `UserAcademicProfile` (`preferredTags`), `deriveConceptSearchCriteriaFromProfile`, `countActiveConceptSearchFilters`, `buildConceptSearchHaystack`, and `filterAndRankConceptPacks`:
     - Add `postKind: "all" | ConceptPostKind` and `tags: ReadonlyArray<string>` to `ConceptSearchCriteria`.
     - Index `postKind`, `tags`, `guideMarkdown`, `workedExamples`, and `faqItems` inside `buildConceptSearchHaystack`.
     - Boost and filter matching `postKind` and `tags` inside `filterAndRankConceptPacks`.

2. **Database index, RPCs, and server validation (`packages/database`, `packages/domain/src/rpc`, `apps/server`)**
   - Add defaulted columns on `conceptsIndex` (`concepts_index` in `packages/database/src/schema.ts`):
     - `postKind: text("post_kind").notNull().default("concept_lesson")`
     - `tagsJson: jsonb("tags_json").$type<ReadonlyArray<string>>().notNull().default([])`
     - `guideMarkdown: text("guide_markdown").notNull().default("")`
   - Extend `ListConceptsRpc` and `ListConceptPacksRpc` payloads in `packages/domain/src/rpc/curriculum-rpcs.ts` with optional `postKind: Schema.optional(ConceptPostKind)` and `tag: Schema.optional(Schema.String)`.
   - Update `CurriculumIndexRepository`, `InMemoryCurriculumStore`, and `BackedCurriculumStore` (`mergeDbMarkdownIntoPack`) to persist, filter, and hydrate `postKind`, `tags`, and `guideMarkdown` alongside the full `ConceptPack` JSON stored in R2 (`R2PackStorage`).
   - Enforce boundary validation inside `AdminService` (`apps/server/src/admin-service.ts`) on `UpsertConceptPack`:
     - Validate `validateBackwardTree(pack.backwardTree)`.
     - Validate `validateMarkdownStemBlocks` across `realWorldHook.explanationMarkdown`, `realWorldHook.articleMarkdown`, `analogyBlock.bodyMarkdown`, `guideMarkdown`, every `workedExamples[i].problemMarkdown`, every `faqItems[i].answerMarkdown`, and all practice exercise prompts and explanations.
     - Normalize and deduplicate `pack.tags` via `normalizeConceptTag` before persisting.

3. **Admin Post & Lesson Studio (`apps/web/src/AdminLessonBuilder.tsx`)**
   - Upgrade `AdminLessonBuilder` to use `@tanstack/react-form` (`useForm`) for the post metadata, classification, and authoring studio (`data-slot="admin-post-studio-form"`), preserving JSON import/export synchronization:
     - **Catalog filter header (`data-slot="admin-post-catalog-filters"`)**: Filter existing posts by `stage` (`all` / `primary` / `middle` / `high_school` / `university`), `postKind`, `subject`, and `tag`, plus a 1-click preset button to scaffold a new Problem-Solving Guide (such as balancing chemical equations by electron conservation).
     - **Classification and Tagging panel (`data-slot="admin-post-classification-panel"`)**:
       - `@ahademy/ui` `Select` controls for `stage` (all 4 stages including `university`), `gradeOrTrack` (all 13 K-12 and University tracks), `subject` (all 7 STEM subjects), and `postKind`.
       - Preset STEM tag pills (`data-slot="admin-preset-tag-pill"`) and custom tag input (`data-slot="admin-custom-tag-input"`) rendering removable tag chips (`data-slot="admin-post-tag-chip"`).
     - **Method and Problem-Solving Guidance editor (`data-slot="admin-post-guidance-editor"`)**:
       - Markdown `Textarea` for `guideMarkdown` with STEM block snippet buttons and live `<ComarkMarkdownRenderer />` preview (`toc`, `readingTimePlugin`, `stemDigitMathPlugin`, callouts, and 5-block STEM SVG fences).
     - **Worked Examples and Resolutions editor (`data-slot="admin-worked-examples-editor"`)**:
       - Add, edit, and remove `workedExamples` items, each with `title`, `problemMarkdown`, `patternHint`, step-by-step `steps` (`description` + `latexExpression`), and `finalAnswerText`.
     - **Graded Practice Exercises editor (`data-slot="admin-practice-exercises-editor"`)**:
       - Existing 3-tier (`basic`, `intermediate`, `advanced`) `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, and `ShortResponseQuestion` builder wired cleanly beneath the worked examples.
     - **Curated Post FAQ editor (`data-slot="admin-post-faq-editor"`)**:
       - Add, edit, and remove `faqItems` (`question` and `answerMarkdown`) saved with the post.

4. **Home discovery and complete student post page (`LearnHeroAndSearch.tsx` and `ConceptReader.tsx`)**
   - **Home Hero & Advanced Search (`apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx`)**:
     - Render all 4 stages (`primary`, `middle`, `high_school`, `university`) in the stage filter strip and Advanced Search Dialog, plus all 13 `StudentGradeTrack` options.
     - Add `postKind` `Select` (`data-slot="advanced-search-post-kind-select"`) and multi-tag toggle chips (`data-slot="learn-tag-filter-strip"`, `data-slot="learn-tag-pill"`, `data-slot="advanced-search-tag-pill"`) so students can filter or query posts by tag and post kind.
     - Show `postKind` and `tags` badges on matching topic pills and active lesson metadata.
   - **Student Post & Lesson View (`apps/web/src/ConceptReader.tsx`)**:
     - Header displays `stage`, formatted `gradeOrTrack`, `postKind` badge (`data-slot="concept-post-kind-badge"`), and tag badges (`data-slot="concept-post-tag-badge"`).
     - **Method & Guidance section (`data-slot="concept-guide-markdown-section"`)**: Renders `pack.guideMarkdown` through `<ComarkMarkdownRenderer />` when non-empty.
     - **Worked Examples & Step-by-Step Resolutions (`data-slot="concept-worked-examples-section"`)**: Renders each `WorkedExample` card (`data-slot="worked-example-card"`) with problem statement, pattern recognition hint, progressive step-by-step reveal button (`data-slot="worked-example-next-step-btn"`), reveal-all toggle (`data-slot="worked-example-reveal-all-btn"`), and final resolved answer badge; resets local reveal state via `ConceptReader` `resetKey`.
     - **Interactive Practice Exercises**: Renders the 3-tier graded exercises directly below the worked examples and method comparison sections.
     - **Engagement & Q&A Footer below exercises (`data-slot="concept-post-engagement-footer"`)**:
       1. **Like & Reactions bar (`data-slot="concept-post-reactions-bar"`)**: Toggleable `like`, `helpful`, and `insightful` reaction buttons (`data-slot="concept-reaction-btn"`) with deterministic baseline counts plus persisted user toggles keyed by `conceptId`.
       2. **Share button (`data-slot="concept-post-share-btn"`)**: Copies canonical deep link (`/?conceptId=<conceptId>`) to clipboard with a localized confirmation badge (`data-slot="concept-post-share-copied"`), and syncs `?conceptId=` on the `/` route so shared links open the exact post.
       3. **Post Q&A section (`data-slot="concept-post-qa-section"`)**:
          - Renders author-curated `faqItems` (`data-slot="concept-post-faq-list"`).
          - Lists live student Q&A threads filtered to `thread.conceptId === pack.conceptId` from community atoms / `ListThreadsRpc` (`data-slot="concept-post-qa-thread"`), with inline replies and helpful votes.
          - Provides an inline Ask Question form (`data-slot="concept-post-ask-form"`) that creates a `concept_question` thread tagged with `pack.conceptId` via community atoms / `CreateThreadRpc` for authenticated onboarded users, or shows a clear `/login` / `/onboarding` CTA button for guests without fabricating credentials.

5. **Bilingual parity and testing**
   - Add all new `adminPost`, `learnHero`, and `conceptReader` message keys with 1:1 parity across `messages/vi.json` and `messages/en.json` with full Vietnamese diacritics, compiled via `pnpm --filter @ahademy/web run i18n:compile`.
   - Seed at least one exemplar problem-solving guide pack (such as Chemistry equation balancing by electron conservation and a University foundation STEM guide) or test fixture verifying Primary-to-University stage/tag filtering, Admin `@tanstack/react-form` creation/editing, `AdminService` STEM fence validation, `ConceptReader` worked-example progressive resolution, reactions, share link, and live `conceptId`-scoped Q&A.
