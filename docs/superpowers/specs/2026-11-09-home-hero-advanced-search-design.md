# Home hero, TanStack Form advanced search, and user profile learning preferences

## Goal

Replace the multi-row tag filter card on the Ahademy home screen (`/`, `learn` tab) with a two-column Hero section, a single search bar paired with a `@tanstack/react-form` Advanced Search Dialog, and user profile learning preferences (`gradeOrTrack`, all 7 STEM `focusSubjects`, `focusedTopicSlugs`, and `preferredDifficulty`) configurable in `/settings` and saved to `UserAcademicProfile`.

## Architecture

1. **Domain model (`@ahademy/domain`)**
   - Extend `UserAcademicProfile` in `packages/domain/src/domains/identity/academic-profile.ts` with optional learning preference fields:
     - `focusedTopicSlugs: Schema.optional(Schema.Array(Schema.String))`
     - `preferredDifficulty: Schema.optional(Schema.Literals(["all", "basic", "intermediate", "advanced"]))`
     - `preferProfileFilterOnHome: Schema.optional(Schema.Boolean)`
   - Add pure search, ranking, and preference derivation in `packages/domain/src/curriculum.ts`:
     - `ConceptSearchDifficultyFilter = "all" | PracticeDifficulty`
     - `ConceptSearchCriteria`:
       - `query: string`
       - `stage: "all" | EducationStage`
       - `gradeOrTrack: "all" | StudentGradeTrack`
       - `subjects: ReadonlyArray<Subject>`
       - `focusedTopicSlugs: ReadonlyArray<string>`
       - `difficulty: ConceptSearchDifficultyFilter`
       - `hasInteractiveLabOnly: boolean`
     - `ConceptSearchMatchTier = "exact" | "stage_fallback" | "catalog_fallback"`
     - `ConceptSearchResult`:
       - `packs: ReadonlyArray<ConceptPack>`
       - `matchTier: ConceptSearchMatchTier`
       - `exactMatchCount: number`
       - `activeFilterCount: number`
     - `DEFAULT_CONCEPT_SEARCH_CRITERIA`
     - `deriveConceptSearchCriteriaFromProfile(profile: UserAcademicProfile): ConceptSearchCriteria`
     - `hasSavedLearningPreferences(profile: UserAcademicProfile | undefined): boolean`
     - `filterAndRankConceptPacks(packs: ReadonlyArray<ConceptPack>, criteria: ConceptSearchCriteria): ConceptSearchResult`
   - Update `ListConceptPacksRpc` in `packages/domain/src/rpc/curriculum-rpcs.ts` and `hydrateConceptCatalogFromRpc` in `apps/web/src/domains/curriculum/atoms.ts` to accept optional filter criteria (`stage`, `gradeOrTrack`, `subject`, `query`) so the home screen fetches matching lessons from RPC while merging local/seed packs.

2. **Home Hero & Advanced Search (`apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx` & `apps/web/src/AhademyAppShell.tsx`)**
   - Render `LearnHeroAndSearch` at the top of the `learn` tab (`data-slot="learn-hero-section"`):
     - **Left column (`data-slot="learn-hero-search-panel"`)**:
       - Scope header with active preference badge (`data-slot="learn-scope-badge"`), 1-click toggle between `"All K-12"` and `"My Preferences"` (`data-slot="learn-preference-scope-toggle"`), and a link to `/settings` (`data-slot="learn-open-preferences-btn"`).
       - Serif hero title and subtitle.
       - Single keyword search input (`data-slot="learn-hero-search-input"`) inside an `InputGroup` with a clear button and an `"Advanced Search"` trigger button (`data-slot="learn-advanced-search-trigger"`) showing the active filter count badge.
       - Compact quick filter bar (`data-slot="learn-explorer-bar"`) below the search box:
         - Stage filter pills (`data-slot="learn-stage-filter"`, `data-slot="learn-stage-pill"`).
         - Subject `Select` (`data-slot="learn-subject-select"`), active advanced filter chips (`data-slot="learn-active-filter-chip"`), fallback tier notice badge (`data-slot="learn-fallback-tier-badge"` when `matchTier !== "exact"`), and Admin lesson builder button (`data-slot="open-admin-lesson-builder-btn"` when `isAdminActor` is true).
         - Clean horizontal topic selector (`data-slot="learn-topic-selector"`, `data-slot="learn-topic-pill"`) for choosing the active `ConceptPack`.
     - **Right column (`data-slot="learn-hero-illustration-panel"`)**:
       - Bespoke Backward-Chaining STEM SVG illustration (`data-slot="learn-hero-illustration-svg"`) depicting Goal -> Formula/Rule -> Given Facts and interactive lab nodes, accompanied by live summary badges for the active lesson and profile track.
   - **Advanced Search Dialog (`data-slot="learn-advanced-search-dialog"`)**:
     - Powered by `@tanstack/react-form` (`useForm`) inside `<Dialog>` from `@ahademy/ui`.
     - Fields:
       - `query` (`Input`, `data-slot="advanced-search-query-input"`)
       - `stage` (`Select`, `data-slot="advanced-search-stage-select"`)
       - `gradeOrTrack` (`Select`, `data-slot="advanced-search-grade-select"`)
       - `subjects` (multi-select toggle buttons for all 7 STEM subjects, `data-slot="advanced-search-subject-pill"`)
       - `focusedTopicSlugs` (multi-select toggle buttons for available curriculum topics, `data-slot="advanced-search-topic-pill"`)
       - `difficulty` (`Select` or `ButtonGroup`, `data-slot="advanced-search-difficulty-select"`)
       - `hasInteractiveLabOnly` (`Switch`, `data-slot="advanced-search-lab-switch"`)
       - `saveAsDefaultPreferences` (`Checkbox`, `data-slot="advanced-search-save-prefs-checkbox"`)
     - Submitting the form applies the `ConceptSearchCriteria`, fetches matching packs via `hydrateConceptCatalogFromRpc`, and when `saveAsDefaultPreferences` is checked, persists the preferences to `UserAcademicProfile` via `updateUserAcademicProfileInAtoms` / `saveLearningPreferencesInAtoms`.

3. **User Profile & Learning Preferences (`apps/web/src/domains/identity/UserSettingsScreen.tsx` & `apps/web/src/domains/identity/atoms.ts`)**
   - Add `saveLearningPreferencesInAtoms` and extend `updateUserAcademicProfileInAtoms` in `apps/web/src/domains/identity/atoms.ts` to persist `focusedTopicSlugs`, `preferredDifficulty`, and `preferProfileFilterOnHome` without fabricating school/email data for guest accounts (`isGuestAcademicProfile` remains `true` for guests).
   - Upgrade `UserSettingsScreen.tsx` to include a `@tanstack/react-form` (`useForm`) Learning & Home Feed Preferences card (`data-slot="learning-preferences-settings-card"`, `data-slot="learning-preferences-tanstack-form"`) available to both authenticated and guest users, alongside the existing authenticated `academic-profile-settings-card` (upgraded to support all 7 STEM subjects).

4. **Bilingual i18n (`messages/vi.json`, `messages/en.json`, `apps/web/src/i18n.tsx`)**
   - Maintain 1:1 key parity across `messages/vi.json` and `messages/en.json` with full Vietnamese diacritics.
