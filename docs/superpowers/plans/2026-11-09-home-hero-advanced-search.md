# Home Hero, TanStack Form Advanced Search, and User Profile Learning Preferences Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the cluttered home tag filter bar with a two-column Hero section (left search bar + `@tanstack/react-form` Advanced Search Dialog + compact quick filter bar; right bespoke STEM SVG illustration) and user profile learning preferences (`gradeOrTrack`, all 7 STEM `focusSubjects`, `focusedTopicSlugs`, and `preferredDifficulty`) configurable in `/settings` and saved to `UserAcademicProfile`.

**Architecture:** Encode search and profile preference matching in a pure `ConceptSearchCriteria` domain model (`filterAndRankConceptPacks`, `deriveConceptSearchCriteriaFromProfile`) in `@ahademy/domain`. Render the Home Hero and `@tanstack/react-form` Advanced Search Dialog in `apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx`, wire preference-aware lesson fetching in `AhademyAppShell.tsx` and `apps/web/src/domains/curriculum/atoms.ts`, and add a `@tanstack/react-form` Learning Preferences card in `UserSettingsScreen.tsx`.

**Tech Stack:** TypeScript, Effect v4 (`4.1.2`), `@tanstack/react-form`, `@ahademy/ui` (`Dialog`, `InputGroup`, `Select`, `Switch`, `Checkbox`, `Button`, `Badge`), `@inlang/paraglide-js`, Vitest.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution.
- Enforce all 22 `@ahademy/config/oxlint` (`automation/*`) rules (`pnpm lint`).
- Pass `undefined` explicitly or omit optional keys with conditional spreads (`exactOptionalPropertyTypes: true`).
- Maintain 1:1 key parity between `messages/vi.json` and `messages/en.json` without inline `locale === "en" ? ...` ternaries in `apps/web/src/i18n.tsx`.
- Never use native `<select>` elements in `apps/web/src`; use `Select` from `@ahademy/ui`.
- Preserve honest guest account cards (`isGuestAcademicProfile`) without fabricated school/email data on `/settings`.

---

### Task 1: Domain Learning Preferences & `filterAndRankConceptPacks`

**Files:**
- Modify: `packages/domain/src/domains/identity/academic-profile.ts`
- Modify: `packages/domain/src/curriculum.ts`
- Modify: `packages/domain/src/rpc/curriculum-rpcs.ts`
- Test: `packages/domain/test/learning-loop.test.ts`

**Interfaces:**
- Produces:
  - `ALL_STEM_SUBJECTS: ReadonlyArray<Subject>`
  - `ConceptSearchDifficultyFilter = "all" | PracticeDifficulty`
  - `ConceptSearchCriteria`
  - `ConceptSearchMatchTier = "exact" | "stage_fallback" | "catalog_fallback"`
  - `ConceptSearchResult`
  - `DEFAULT_CONCEPT_SEARCH_CRITERIA: ConceptSearchCriteria`
  - `hasSavedLearningPreferences(profile: UserAcademicProfile | undefined): boolean`
  - `deriveConceptSearchCriteriaFromProfile(profile: UserAcademicProfile): ConceptSearchCriteria`
  - `filterAndRankConceptPacks(packs: ReadonlyArray<ConceptPack>, criteria: ConceptSearchCriteria): ConceptSearchResult`

- [ ] **Step 1: Extend `UserAcademicProfile` in `packages/domain/src/domains/identity/academic-profile.ts` and add `filterAndRankConceptPacks` in `packages/domain/src/curriculum.ts`**
- [ ] **Step 2: Add unit tests in `packages/domain/test/learning-loop.test.ts` and verify with `pnpm --filter @ahademy/domain test`**

---

### Task 2: Bilingual i18n Keys & Curriculum/Identity Atoms

**Files:**
- Modify: `messages/vi.json`
- Modify: `messages/en.json`
- Modify: `apps/web/src/i18n.tsx`
- Modify: `apps/web/src/domains/curriculum/atoms.ts`
- Modify: `apps/web/src/domains/identity/atoms.ts`

**Interfaces:**
- Consumes: `ConceptSearchCriteria`, `ConceptSearchDifficultyFilter`, `UserAcademicProfile` from `@ahademy/domain`
- Produces:
  - `hydrateConceptCatalogFromRpc(registry, options, filterPayload)`
  - `saveLearningPreferencesInAtoms(registry, patch)`
  - `t.learnHero.*` in `apps/web/src/i18n.tsx`

- [ ] **Step 1: Add paired keys to `messages/vi.json` and `messages/en.json`, compile Paraglide or update `apps/web/src/i18n.tsx`**
- [ ] **Step 2: Update `apps/web/src/domains/curriculum/atoms.ts` and `apps/web/src/domains/identity/atoms.ts`**

---

### Task 3: Home Hero Section, TanStack Form Advanced Search Dialog, & Settings Preferences Form

**Files:**
- Create: `apps/web/src/domains/curriculum/LearnHeroAndSearch.tsx`
- Modify: `apps/web/src/domains/identity/UserSettingsScreen.tsx`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Modify: `apps/web/src/index.ts`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `filterAndRankConceptPacks`, `deriveConceptSearchCriteriaFromProfile`, `hasSavedLearningPreferences`, `saveLearningPreferencesInAtoms`, `hydrateConceptCatalogFromRpc`
- Produces: `LearnHeroAndSearch` component (`data-slot="learn-hero-section"`, `data-slot="learn-hero-search-input"`, `data-slot="learn-advanced-search-trigger"`, `data-slot="learn-advanced-search-dialog"`, `data-slot="learn-hero-illustration-svg"`) and `UserSettingsScreen` learning preferences `@tanstack/react-form` (`data-slot="learning-preferences-settings-card"`, `data-slot="learning-preferences-tanstack-form"`).

- [ ] **Step 1: Implement `LearnHeroAndSearch.tsx` and update `UserSettingsScreen.tsx` and `AhademyAppShell.tsx`**
- [ ] **Step 2: Add SSR and interaction tests in `apps/web/test/AhademyAppShell.test.tsx` and verify `pnpm typecheck`, `pnpm lint`, and `pnpm test`**
