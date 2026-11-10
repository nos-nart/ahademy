# Study Studio Tools Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and integrate the five Study Studio tools (`FlashcardDeckViewer`, `RapidQuizViewer`, `MindMapTreeViewer`, `AnatomyStageViewer`, and `StemWhiteboard` with `perfect-freehand` + `roughjs`) across `@ahademy/domain`, `@ahademy/ui`, and `@ahademy/web`.

**Architecture:** `@ahademy/domain` defines Effect `Schema` types, `anatomy-3d` fence decoding, whiteboard persistence codecs, and pure deterministic derivations from `ConceptPack`. `@ahademy/ui` implements the five `resetKey`-controlled interactive viewers and wires `anatomy-3d` into `StemMarkdownRenderer`. `@ahademy/web` adds bilingual Paraglide messages and embeds the Study Studio into `ConceptReader.tsx` and the Scratchpad Whiteboard into `ExamSimulator.tsx`.

**Tech Stack:** TypeScript, Effect v4 (`Schema`), React (`@tanstack/redact`), `perfect-freehand`, `roughjs`, Paraglide i18n, Vitest.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports and import test APIs from `vite-plus/test`.
- Enforce `resetKey: string` on `FlashcardDeckViewerProps`, `RapidQuizViewerProps`, `MindMapTreeViewerProps`, `AnatomyStageViewerProps`, and `StemWhiteboardProps`.
- Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.
- Maintain 1:1 key parity between `messages/vi.json` and `messages/en.json` with full Vietnamese diacritics and zero inline `locale === "en" ? ...` ternaries in migrated web modules.

---

### Task 1: Domain Study Studio Schemas, Deterministic Derivations, and `anatomy-3d` Stem Block

**Files:**
- Create: `packages/domain/src/study-studio.ts`
- Modify: `packages/domain/src/stem-blocks.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/test/study-studio.test.ts`
- Test: `packages/domain/test/stem-blocks.test.ts`

**Interfaces:**
- Consumes: `ConceptPack`, `ExamQuestion` from `packages/domain/src/curriculum.ts`
- Produces: `StudyFlashcard`, `FlashcardDeck`, `RapidQuizItem`, `RapidQuizDeck`, `MindMapNode`, `MindMapLayout`, `layoutMindMapTree`, `AnatomyScene`, `AnatomyPart`, `AnatomyAssembly`, `AnatomyStep`, `validateAnatomyScene`, `WhiteboardElement`, `WhiteboardScene`, `emptyWhiteboardScene`, `decodeWhiteboardScene`, `encodeWhiteboardScene`, `deriveFlashcardDeckFromConceptPack`, `deriveRapidQuizFromConceptPack`, `deriveMindMapFromConceptPack`, `deriveAnatomySceneFromConceptPack`, `deriveStudyStudioFromConceptPack`, and `Anatomy3DBlockSpec` in `stem-blocks.ts`.

- [ ] **Step 1: Write failing tests in `packages/domain/test/study-studio.test.ts` and `packages/domain/test/stem-blocks.test.ts`**
- [ ] **Step 2: Run domain tests to verify failure**
- [ ] **Step 3: Implement `packages/domain/src/study-studio.ts` and update `packages/domain/src/stem-blocks.ts` and `packages/domain/src/index.ts`**
- [ ] **Step 4: Run `pnpm --filter @ahademy/domain test` and verify pass**

### Task 2: UI Study Studio Viewers (`FlashcardDeckViewer`, `RapidQuizViewer`, `MindMapTreeViewer`, `AnatomyStageViewer`, `StemWhiteboard`)

**Files:**
- Modify: `packages/ui/package.json`
- Create: `packages/ui/src/study-studio/FlashcardDeckViewer.tsx`
- Create: `packages/ui/src/study-studio/RapidQuizViewer.tsx`
- Create: `packages/ui/src/study-studio/MindMapTreeViewer.tsx`
- Create: `packages/ui/src/study-studio/AnatomyStageViewer.tsx`
- Create: `packages/ui/src/study-studio/StemWhiteboard.tsx`
- Create: `packages/ui/src/study-studio/index.ts`
- Modify: `packages/ui/src/stem/StemMarkdownRenderer.tsx`
- Modify: `packages/ui/src/index.ts`
- Test: `packages/ui/test/study-studio.test.tsx`

**Interfaces:**
- Consumes: `@ahademy/domain` study-studio types and helpers, `perfect-freehand`, `roughjs`
- Produces: `<FlashcardDeckViewer />`, `<RapidQuizViewer />`, `<MindMapTreeViewer />`, `<AnatomyStageViewer />`, `<StemWhiteboard />`, and `anatomy-3d` rendering inside `<StemMarkdownRenderer />`.

- [ ] **Step 1: Add `perfect-freehand` and `roughjs` to `packages/ui/package.json`**
- [ ] **Step 2: Write failing UI tests in `packages/ui/test/study-studio.test.tsx`**
- [ ] **Step 3: Implement the five viewers and wire `anatomy-3d` into `StemMarkdownRenderer.tsx` and `packages/ui/src/index.ts`**
- [ ] **Step 4: Run `pnpm --filter @ahademy/ui test` and verify pass**

### Task 3: Web Integration (`ConceptReader.tsx`, `ExamSimulator.tsx`, Paraglide i18n, and Integration Tests)

**Files:**
- Modify: `messages/vi.json`
- Modify: `messages/en.json`
- Modify: `apps/web/src/i18n.tsx`
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/src/ExamSimulator.tsx`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `<FlashcardDeckViewer />`, `<RapidQuizViewer />`, `<MindMapTreeViewer />`, `<AnatomyStageViewer />`, `<StemWhiteboard />`, `deriveStudyStudioFromConceptPack`
- Produces: `data-slot="concept-study-studio"` inside `ConceptReader.tsx` and `data-slot="exam-whiteboard-toggle"` / `data-slot="exam-whiteboard-panel"` inside `ExamSimulator.tsx`.

- [ ] **Step 1: Add bilingual keys to `messages/vi.json` and `messages/en.json`, compile Paraglide, and expose in `apps/web/src/i18n.tsx`**
- [ ] **Step 2: Integrate Study Studio in `apps/web/src/ConceptReader.tsx` and Scratchpad Whiteboard in `apps/web/src/ExamSimulator.tsx`**
- [ ] **Step 3: Add integration tests in `apps/web/test/AhademyAppShell.test.tsx`**
- [ ] **Step 4: Run `pnpm lint`, `pnpm typecheck`, and `pnpm test` across all packages**
