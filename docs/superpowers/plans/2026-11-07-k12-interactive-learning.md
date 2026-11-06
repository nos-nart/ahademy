# K-12 Primary & Secondary Stage-Adaptive Interactive Learning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand Ahademy across Primary (`primary`, Grades 4-5) and Secondary (`middle`, Grades 8-9) with a Brilliant-style "Predict -> Manipulate -> Deduce" `InteractiveLabMachine`, Concrete-Pictorial-Abstract (CPA) `BackwardTree` nodes, bilingual K-12 flagship seed packs, and a stage-adaptive web learning experience.

**Architecture:** We model four reusable interactive STEM manipulatives (`BarModelManipulative`, `BalanceScaleManipulative`, `ParameterSandboxManipulative`, `LogicTileSorterManipulative`) as an Effect Schema discriminated union (`InteractiveLabBlock`) with an exhaustive `matchInteractiveLab` matcher and a pure `@typeonce/effect-machine` state machine (`InteractiveLabMachine`) in `@ahademy/domain`. We author bilingual Primary and Secondary seed packs in `@ahademy/content-cli` verified by `validateBilingualSeedPacks`, and render the interactive labs, CPA badges, Primary 15-minute parent/student quest summary, and stage filter in `apps/web`.

**Tech Stack:** Effect `4.1.2`, `@typeonce/effect-machine@0.46.0`, `@typeonce/effect-machine-react@0.46.0`, React `19.3.1`, Vite+ (`vite-plus@1.5.0`), Vitest `5.1.0`.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution and import Vite/Vitest APIs through `vite-plus` / `vite-plus/test`.
- Keep `@typeonce/effect-machine` planning callbacks pure, synchronous, and inline `.handle(...)` on single-use `Machine.make(...)` definitions.
- Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.
- Author all Vietnamese copy with full Vietnamese diacritics (*Tiếng Việt có dấu*) paired with 1:1 English structural parity.
- Require `resetKey: string` on stateful drill components (`InteractiveLabDrillProps`, `BackwardStepperDrillProps`, `ConceptReaderProps`) so selection state resets on key changes.

---

### Task 1: Domain Interactive Lab Schema, CPA Node Metadata, and State Machine (`@ahademy/domain`)

**Files:**
- Create: `packages/domain/src/interactive-lab.ts`
- Modify: `packages/domain/src/curriculum.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/test/interactive-lab.test.ts`

**Interfaces:**
- Produces: `InteractiveLabBlock`, `BarModelManipulative`, `BalanceScaleManipulative`, `ParameterSandboxManipulative`, `LogicTileSorterManipulative`, `matchInteractiveLab`, `InteractiveLabMachine`, `InteractiveLabEvents`, ` interactiveLab` on `ConceptPack`, `NodeRepresentationMode`, `STAGE_VI_LABELS`, `STAGE_EN_LABELS`.

- [x] **Step 1: Write the failing test in `packages/domain/test/interactive-lab.test.ts`**
- [x] **Step 2: Implement `packages/domain/src/interactive-lab.ts` and update `packages/domain/src/curriculum.ts` and `packages/domain/src/index.ts`**
- [x] **Step 3: Run `vp test run` in `packages/domain` to verify tests pass**

---

### Task 2: Bilingual Primary & Secondary Flagship Seed Packs + Parity Validation (`@ahademy/content-cli`)

**Files:**
- Create: `packages/content-cli/src/k12-stage-seed-packs.ts`
- Create: `packages/content-cli/src/k12-stage-seed-packs-en.ts`
- Modify: `packages/content-cli/src/seed-packs.ts`
- Modify: `packages/content-cli/src/seed-packs-en.ts`
- Modify: `packages/content-cli/src/validate-packs.ts`
- Test: `packages/content-cli/test/validate-packs.test.ts`

**Interfaces:**
- Consumes: `InteractiveLabBlock`, `ConceptPack`, `NodeRepresentationMode` from `@ahademy/domain`.
- Produces: `PRIMARY_AND_MIDDLE_SEED_PACKS`, `PRIMARY_AND_MIDDLE_SEED_PACKS_EN`, updated `HIGH_SCHOOL_SEED_PACKS` and `HIGH_SCHOOL_SEED_PACKS_EN` with `interactiveLab` parity checks in `validateBilingualSeedPacks`.

- [x] **Step 1: Add bilingual Primary (`grade_5` Math & Science) and Secondary (`grade_8` KHTN & `grade_9` Math) seed packs**
- [x] **Step 2: Extend `validateBilingualSeedPacks` in `packages/content-cli/src/validate-packs.ts` to validate `interactiveLab` parity**
- [x] **Step 3: Run `vp test run` in `packages/content-cli` to verify bilingual parity**

---

### Task 3: Web Interactive Lab Drill, CPA Stepper Badges, Stage Switcher, and i18n (`apps/web`)

**Files:**
- Create: `apps/web/src/InteractiveLabDrill.tsx`
- Modify: `apps/web/src/BackwardStepperDrill.tsx`
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Modify: `apps/web/src/i18n.tsx`
- Modify: `messages/vi.json`
- Modify: `messages/en.json`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `InteractiveLabBlock`, `InteractiveLabMachine`, `InteractiveLabEvents`, `matchInteractiveLab`, `STAGE_VI_LABELS`, `STAGE_EN_LABELS` from `@ahademy/domain`.
- Produces: `<InteractiveLabDrill resetKey={...} lab={...} />`, stage filter in `AhademyAppShell`, Primary 15-minute quest banner in `ConceptReader`, and CPA representation badges in `BackwardStepperDrill`.

- [x] **Step 1: Add `InteractiveLabDrill.tsx` and update `BackwardStepperDrill.tsx`, `ConceptReader.tsx`, `AhademyAppShell.tsx`, `i18n.tsx`, `messages/vi.json`, and `messages/en.json`**
- [x] **Step 2: Add integration tests in `apps/web/test/AhademyAppShell.test.tsx` covering stage switching (`primary`, `middle`, `high_school`) and the Predict -> Manipulate -> Deduce interactive lab flow**
- [x] **Step 3: Run `pnpm typecheck && pnpm lint && pnpm test && pnpm build` across the workspace**
