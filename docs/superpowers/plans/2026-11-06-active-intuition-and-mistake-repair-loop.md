# Active Intuition, Counterfactual Twists, and Mistake-Repair Loop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build active method-recognition and misconception-trap micro-drills, post-solution "What-If Twist" counterfactual checks, and a unified mistake-to-mastery repair loop connecting `/learn`, `/exam`, and `/progress`.

**Architecture:** Add pure domain schemas and state transition functions in `@ahademy/domain` (`packages/domain/src/learning-loop.ts` and `packages/domain/src/curriculum.ts`), wire persistent reactive state in `apps/web/src/state/ahademy-atoms.ts`, and render interactive drills and repair briefs in `ConceptReader.tsx`, `ExamSimulator.tsx`, `StudentProgressDashboard.tsx`, and `AhademyAppShell.tsx`.

**Tech Stack:** TypeScript, Effect v4 (`4.0.5`), `@effect/atom-react`, React 19, Vitest, Testing Library.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution.
- Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.
- Author all Vietnamese copy with full Vietnamese diacritics (*Tiếng Việt có dấu*) paired with English translations.

---

### Task 1: Domain Learning Loop Model (`@ahademy/domain`)

**Files:**
- Modify: `packages/domain/src/curriculum.ts`
- Create: `packages/domain/src/learning-loop.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/test/learning-loop.test.ts`

**Interfaces:**
- Consumes: `ConceptPack`, `ProblemType`, `PracticeExercise`, `BackwardTree`, `MockExam`, `ExamQuestionAnswer`, `StudentProgressSummary`, `ConceptMasteryRecord`, `LeaderboardEntry` from `@ahademy/domain`
- Produces:
  - `CounterfactualTwist` schema and optional `whatIfTwist` field on `PracticeExercise`
  - `StudentMistakeSource`, `StudentMistakeItem`, `StudentLearningLoopState`, `WeaknessRepairBrief`
  - `deriveMethodRecognitionAndTrapCheck(pack, problemType, methodIndex)`
  - `resolveExerciseCounterfactualTwist(exercise, problemType, locale)`
  - `recordConceptAttemptOutcome(state, event)`
  - `recordMockExamAttemptOutcome(state, exam, answers, catalog, submittedAtEpochMs)`
  - `markMistakeRepaired(state, mistakeId, repairedAtEpochMs)`
  - `buildWeaknessRepairBrief(state)`

- [ ] **Step 1: Write the failing test in `packages/domain/test/learning-loop.test.ts`**
- [ ] **Step 2: Run `pnpm --filter @ahademy/domain test` to verify it fails (RED)**
- [ ] **Step 3: Implement `CounterfactualTwist` in `packages/domain/src/curriculum.ts` and `packages/domain/src/learning-loop.ts`**
- [ ] **Step 4: Run `pnpm --filter @ahademy/domain test` to verify it passes (GREEN)**

---

### Task 2: Reactive Mistake & Mastery State (`apps/web/src/state/ahademy-atoms.ts`)

**Files:**
- Modify: `apps/web/src/state/ahademy-atoms.ts`
- Test: `apps/web/test/learning-loop-atoms.test.ts`

**Interfaces:**
- Consumes: `StudentMistakeItem`, `StudentLearningLoopState`, `recordConceptAttemptOutcome`, `recordMockExamAttemptOutcome`, `markMistakeRepaired`, `buildWeaknessRepairBrief` from `@ahademy/domain`
- Produces:
  - `STUDENT_PROGRESS_STORAGE_KEY`
  - Extended `StudentProgressViewData` with `readonly mistakeQueue: ReadonlyArray<StudentMistakeItem>`
  - `recordLearningAttemptInAtoms(registry, event)`
  - `recordSubmittedExamInProgressAtoms(registry, exam, answers)`
  - `markMistakeRepairedInAtoms(registry, mistakeId)`

- [ ] **Step 1: Write the failing test in `apps/web/test/learning-loop-atoms.test.ts`**
- [ ] **Step 2: Run `pnpm --filter @ahademy/web exec vitest run test/learning-loop-atoms.test.ts` to verify it fails (RED)**
- [ ] **Step 3: Implement persistent progress and mistake queue helpers in `apps/web/src/state/ahademy-atoms.ts`**
- [ ] **Step 4: Run `pnpm --filter @ahademy/web exec vitest run test/learning-loop-atoms.test.ts` to verify it passes (GREEN)**

---

### Task 3: Active Intuition Checks, What-If Twist, and Mistake Repair Brief UI (`apps/web`)

**Files:**
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/src/StudentProgressDashboard.tsx`
- Modify: `apps/web/src/ExamSimulator.tsx`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Test: `apps/web/test/ConceptReader.test.tsx`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `deriveMethodRecognitionAndTrapCheck`, `resolveExerciseCounterfactualTwist`, `buildWeaknessRepairBrief` from `@ahademy/domain`; `recordLearningAttemptInAtoms`, `recordSubmittedExamInProgressAtoms`, `markMistakeRepairedInAtoms` from `./state/ahademy-atoms`
- Produces:
  - `data-slot="active-intuition-check-card"` (`data-slot="method-recognition-drill"`, `data-slot="misconception-trap-drill"`) in `ConceptReader.tsx`
  - `data-slot="practice-what-if-twist-card"` after solving an exercise in `ConceptReader.tsx`
  - `data-slot="topic-mistake-repair-banner"` in `ConceptReader.tsx`
  - `data-slot="mistake-repair-brief-card"` in `StudentProgressDashboard.tsx` with `onOpenConceptRepair` navigation wired in `AhademyAppShell.tsx`

- [ ] **Step 1: Write the failing UI tests in `apps/web/test/ConceptReader.test.tsx` and `apps/web/test/AhademyAppShell.test.tsx`**
- [ ] **Step 2: Run Vitest on those test files to verify they fail (RED)**
- [ ] **Step 3: Implement UI updates in `ConceptReader.tsx`, `StudentProgressDashboard.tsx`, `ExamSimulator.tsx`, and `AhademyAppShell.tsx`**
- [ ] **Step 4: Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` to verify all checks pass (GREEN)**
