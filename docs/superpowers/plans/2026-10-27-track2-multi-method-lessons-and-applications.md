# Track 2 Multi-Method Lessons, Real-World Applications Route, and Lesson Contribution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a dedicated `/applications` route for real-world STEM hooks and analogies, upgrade `/learn` (`ConceptReader`) to teach problem-solving thinking with multiple problem types (`ProblemType`) and multiple solution methods (`SolutionMethod`) across Toán, Vật lí, Hóa học, Sinh học, Tin học, and add a modal for contributing new problem types/solution methods with Admin moderation.

**Architecture:** Extend `ConceptPack` in `@ahademy/domain` with `ProblemType` and `SolutionMethod`, enrich `HIGH_SCHOOL_SEED_PACKS` / `HIGH_SCHOOL_SEED_PACKS_EN` across all 5 STEM subjects, add the `/applications` route to `router.tsx` and `AhademyAppShell.tsx`, and upgrade `ConceptReader.tsx` with interactive problem-type and solution-method switchers plus a contribution `<Dialog>`.

**Tech Stack:** TypeScript, Effect v4 (`Schema`, `Atom`), React 19, `@tanstack/react-router`, `@ahademy/domain`, `@ahademy/content-cli`, `@ahademy/ui`, Vitest.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution.
- Render `BackwardStepperMachine` drills through `<BackwardStepperDrill resetKey={...} tree={...} />` so every method/type switch resets the drill cleanly.
- Author all Vietnamese copy with full Vietnamese diacritics (*Tiếng Việt có dấu*) paired with English translations.

---

### Task 1: Add `ProblemType` and `SolutionMethod` to `@ahademy/domain` and Enrich Seed Packs in `@ahademy/content-cli`

**Files:**
- Modify: `packages/domain/src/curriculum.ts`
- Modify: `packages/content-cli/src/index.ts`
- Modify: `packages/content-cli/src/seed-packs.ts`
- Test: `packages/content-cli/test/validate-packs.test.ts`

- [ ] **Step 1: Update `packages/domain/src/curriculum.ts` with `SolutionMethod`, `ProblemType`, and `SUBJECT_METHODOLOGY_LABELS`**
- [ ] **Step 2: Enrich `packages/content-cli/src/seed-packs.ts` with multi-method `problemTypes` across Chemistry, Physics, Math, Biology, and Informatics**
- [ ] **Step 3: Run `pnpm --filter @ahademy/content-cli test` to verify seed pack validation**

### Task 2: Upgrade `ConceptReader` with Multi-Type, Multi-Method Problem Solving and Contribution Modal

**Files:**
- Modify: `apps/web/src/ConceptReader.tsx`
- Test: `apps/web/test/ConceptReader.test.tsx`

- [ ] **Step 1: Add failing assertions in `apps/web/test/ConceptReader.test.tsx` for `problem-type-selector`, `solution-method-tabs`, `subject-methodology-banner`, and `open-contribute-lesson-modal`**
- [ ] **Step 2: Implement multi-type, multi-method problem solving and contribution `<Dialog>` in `apps/web/src/ConceptReader.tsx`**
- [ ] **Step 3: Run `pnpm --filter @ahademy/web test test/ConceptReader.test.tsx` to verify pass**

### Task 3: Add `/applications` Route, Navigation Tab, and Admin Lesson Contribution Moderation

**Files:**
- Modify: `apps/web/src/i18n.tsx`
- Modify: `apps/web/src/router.tsx`
- Modify: `apps/web/src/state/ahademy-atoms.ts`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

- [ ] **Step 1: Add failing assertions in `apps/web/test/AhademyAppShell.test.tsx` for `/applications` route and `RealWorldApplicationsView`**
- [ ] **Step 2: Implement `RealWorldApplicationsView`, `/applications` route, and Admin lesson contribution moderation**
- [ ] **Step 3: Run `pnpm test`, `pnpm typecheck`, and `pnpm lint` across the entire monorepo**
