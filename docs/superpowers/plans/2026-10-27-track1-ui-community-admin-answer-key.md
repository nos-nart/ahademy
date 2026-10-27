# Track 1 UI, Community Pre-Moderation Modal, and Structured Admin Answer Key Dialog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align the `/settings` view container with the rest of the app, flatten redundant nested borders on `/progress` empty states, move the `/community` question form into a modal that enters an Admin review queue (`isHidden: true`), and replace the raw answer key textarea in `/admin` with a structured per-question answer key dialog.

**Architecture:** All four changes operate directly on existing domain models (`ForumThread.isHidden`, `ExamQuestion` variants via `matchExamQuestion`) and `@ahademy/ui` primitives (`Dialog`, `Select`, `ButtonGroup`, `Empty`). No extra parsing round-trips or parallel draft schemas are introduced.

**Tech Stack:** TypeScript, React 19, Effect v4 (`effect/reactivity`), `@ahademy/domain`, `@ahademy/ui`, Vitest.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution.
- Branch over `ExamQuestion` variants through `matchExamQuestion(question, { MultipleChoiceQuestion, TrueFalseClusterQuestion, ShortResponseQuestion })` from `@ahademy/domain`.
- Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.
- Author all Vietnamese copy with full Vietnamese diacritics (*Tiếng Việt có dấu*).
- Keep `data-slot="exam-paper-sheet"` free of pre-highlighted answer badges.

---

### Task 1: Align `UserSettingsScreen` Container and Flatten `StudentProgressDashboard` Empty Borders

**Files:**
- Modify: `apps/web/src/AhademyAppShell.tsx:972-980`
- Modify: `apps/web/src/StudentProgressDashboard.tsx:87-130`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `UserSettingsScreen` in `apps/web/src/AhademyAppShell.tsx`, `StudentProgressDashboard` in `apps/web/src/StudentProgressDashboard.tsx`
- Produces: Full-width `data-slot="user-settings-screen"` inside `SHELL_CONTAINER_CLASS` and borderless `Empty` inside `StudentProgressDashboard` cards.

- [ ] **Step 1: Write the failing test assertions in `apps/web/test/AhademyAppShell.test.tsx`**
- [ ] **Step 2: Run `pnpm --filter @ahademy/web test` to verify failure**
- [ ] **Step 3: Update `UserSettingsScreen` in `apps/web/src/AhademyAppShell.tsx` and `StudentProgressDashboard` in `apps/web/src/StudentProgressDashboard.tsx`**
- [ ] **Step 4: Run `pnpm --filter @ahademy/web test` to verify pass**

### Task 2: Move Community "Post a Question" into a `<Dialog>` Modal with Admin Pre-Moderation

**Files:**
- Modify: `apps/web/src/state/ahademy-atoms.ts:384-422`
- Modify: `apps/web/src/CommunityForum.tsx:1-145`
- Modify: `apps/web/src/AhademyAppShell.tsx:760-795`
- Test: `apps/web/test/CommunityAndByok.test.tsx` and `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `createCommunityThreadInAtoms`, `Dialog` from `@ahademy/ui`
- Produces: `data-slot="open-post-question-modal"` trigger button, `Dialog` modal for question submission, `isHidden: true` default on new student threads, and `Duyệt hiển thị` approval action in `AdminModerationView`.

- [ ] **Step 1: Write failing tests in `apps/web/test/CommunityAndByok.test.tsx` and `apps/web/test/AhademyAppShell.test.tsx`**
- [ ] **Step 2: Run `pnpm --filter @ahademy/web test` to verify failure**
- [ ] **Step 3: Implement `isHidden: true` in `createCommunityThreadInAtoms`, `<Dialog>` modal in `CommunityForum.tsx`, and moderation labels in `AhademyAppShell.tsx`**
- [ ] **Step 4: Run `pnpm --filter @ahademy/web test` to verify pass**

### Task 3: Replace Admin Answer Key Textarea with Structured Per-Question `<Dialog>`

**Files:**
- Modify: `apps/web/src/AdminExamBuilder.tsx:425-620, 835-1071`
- Test: `apps/web/test/AdminExamBuilder.test.tsx`

**Interfaces:**
- Consumes: `MockExam`, `ExamQuestion`, `matchExamQuestion` from `@ahademy/domain`, `Dialog`, `Button`, `ButtonGroup`, `Input` from `@ahademy/ui`
- Produces: `data-slot="open-answer-key-dialog"` button and `data-slot="answer-key-dialog"` modal rendering Part I (A/B/C/D selectors), Part II (`✓` Đúng / `✕` Sai per statement a-d), and Part III (numeric input per question), plus `defaultAnswerKeyDialogOpen` prop for deterministic SSR testing.

- [ ] **Step 1: Write failing test in `apps/web/test/AdminExamBuilder.test.tsx`**
- [ ] **Step 2: Run `pnpm --filter @ahademy/web test` to verify failure**
- [ ] **Step 3: Implement structured Answer Key `<Dialog>` in `apps/web/src/AdminExamBuilder.tsx` and remove the raw textarea**
- [ ] **Step 4: Run `pnpm --filter @ahademy/web test`, `pnpm typecheck`, and `pnpm lint` to verify pass**
