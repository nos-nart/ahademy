# Mind Map Docked Right Notes Panel and CodeMirror 6 Live Preview Implementation Plan

> **For agentic workers:** Execute task-by-task on branch `feat/mindmap-block-editing`, verifying `typecheck`, `lint`, and targeted tests after every task before committing.

**Goal:** Dock the Mind Map node inspector flush to the right edge at full height, replace the personal branch form with `<InputGroup>`, remove duplicate block actions from the panel, and embed a reusable CodeMirror 6 Live Preview Markdown and STEM math editor (`<StemMarkdownEditor />`).

**Architecture:** `MindMapViewerMachine` owns `inspectorViewMode` (`"write" | "preview"`) and batched `PatchNodeContent` transitions. `packages/ui/src/stem/` exposes a reusable CodeMirror 6 Live Preview editor (`StemMarkdownEditor`, `stem-live-preview`, `stem-editor-theme`) that hides Markdown syntax and renders `$...$` / `$$...$$` formulas inline on unfocused lines while revealing raw LaTeX on the active line. `MindMapTreeViewer` splits `surface="canvas"` into a `flex` row with a `flex-1` dot-grid canvas on the left and a flush full-height docked right panel, while `StudyStudioWorkspace` clears the top bar (`lg:pr-[24rem] xl:pr-[26rem]`) and `StudyStudioStage` switches the personal branch form to `@ahademy/ui` `<InputGroup>`.

**Tech Stack:** Effect v4 (`4.1.2`), `@typeonce/effect-machine`, CodeMirror 6 (`@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown`, `@lezer/highlight`, `@lezer/markdown`), `@ahademy/ui`, Tailwind CSS v4, Vitest (`vite-plus/test`).

## Global Constraints

- Zero new `useState` / `useReducer` / `useEffect` in `MindMapTreeViewer.tsx`, `StudyStudioStage.tsx`, or `StudyStudioWorkspace.tsx` (`automation/no-react-state-hooks`). `StemMarkdownEditor.tsx` lives under `packages/ui/src/stem/`.
- Zero React Context in `apps/web/src` (`automation/no-react-context`).
- Zero heavy radius tokens (`rounded-xl`, `rounded-2xl`, `rounded-3xl`) (`automation/require-approved-ui-primitives`).
- Zero inline `locale === "en" ? ...` ternaries (`automation/no-inline-locale-ternary`).
- Omit `.js` extensions on relative TS imports and import Vitest APIs from `vite-plus/test`.
- Strict TypeScript (`exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`).

---

### Task 1: Domain Machine Events (`PatchNodeContent` and `SetInspectorViewMode`)

**Files:**
- Modify: `packages/domain/src/machines/study-studio.ts`
- Test: `packages/domain/test/studio-canvas-ops.test.ts`

**Interfaces:**
- Produces: `MindMapInspectorViewModeSchema` (`"write" | "preview"`), `MindMapViewerRoot.inspectorViewMode`, `MindMapViewerEvents.SetInspectorViewMode`, `MindMapViewerEvents.PatchNodeContent`.

- [ ] **Step 1:** Add `MindMapInspectorViewModeSchema`, `inspectorViewMode` root field (default `"write"`), `SetInspectorViewMode`, and `PatchNodeContent` (no-op guarded so unchanged patches do not push history) in `packages/domain/src/machines/study-studio.ts`.
- [ ] **Step 2:** Add unit test in `packages/domain/test/studio-canvas-ops.test.ts` asserting `PatchNodeContent` updates label/detail/category cleanly, skips history on identical content, and `SetInspectorViewMode` toggles between `"write"` and `"preview"`.
- [ ] **Step 3:** Run `pnpm --filter @ahademy/domain typecheck && pnpm --filter @ahademy/domain test`.
- [ ] **Step 4:** Commit Task 1.

---

### Task 2: CodeMirror 6 Catalog Setup and Reusable `<StemMarkdownEditor />` (`packages/ui`)

**Files:**
- Modify: `pnpm-workspace.yaml`
- Modify: `packages/ui/package.json`
- Create: `packages/ui/src/stem/stem-editor-theme.ts`
- Create: `packages/ui/src/stem/stem-live-preview.ts`
- Create: `packages/ui/src/stem/StemMarkdownEditor.tsx`
- Modify: `packages/ui/src/index.ts`
- Test: `packages/ui/test/stem-markdown.test.tsx`

**Interfaces:**
- Produces: `StemMarkdownEditor`, `StemMarkdownEditorProps`, `STEM_MARKDOWN_SNIPPETS`, `formatStemMathFormulaToDomText` exported from `@ahademy/ui`.

- [ ] **Step 1:** Add `@codemirror/commands`, `@codemirror/lang-markdown`, `@codemirror/language`, `@codemirror/state`, `@codemirror/view`, `@lezer/highlight`, `@lezer/markdown` to `pnpm-workspace.yaml` catalog and `packages/ui/package.json` and run `pnpm install`.
- [ ] **Step 2:** Create `packages/ui/src/stem/stem-editor-theme.ts` mapping CodeMirror styles and syntax highlighting to Ahademy CSS variables (`--color-foreground`, `--color-primary`, `--color-muted`, `--color-border`).
- [ ] **Step 3:** Create `packages/ui/src/stem/stem-live-preview.ts` with Obsidian-style active-line Markdown mark hiding, `StemMathWidget` rendering `$...$` and `$$...$$` on unfocused lines with zero-CSS math formatting, checkboxes, bullets, keybindings (`Mod-b`, `Mod-i`, `Mod-m`, `Mod-Shift-m`, `Mod-l`), and `insertStemSnippet`.
- [ ] **Step 4:** Create `packages/ui/src/stem/StemMarkdownEditor.tsx` with math/STEM quick-insert bar, CodeMirror 6 browser mount + SSR fallback, doc switching on `docId`, external value sync (Undo/Redo/AI), and export from `packages/ui/src/index.ts`.
- [ ] **Step 5:** Add SSR and quick-insert toolbar assertions in `packages/ui/test/stem-markdown.test.tsx`.
- [ ] **Step 6:** Run `pnpm --filter @ahademy/ui typecheck && pnpm --filter @ahademy/ui test && pnpm lint`.
- [ ] **Step 7:** Commit Task 2.

---

### Task 3: Full-Height Docked Right Inspector, `<InputGroup>` Branch Form, Top-Bar Clearance, and Browser Verification

**Files:**
- Modify: `packages/ui/src/study-studio/MindMapTreeViewer.tsx`
- Modify: `apps/web/src/domains/curriculum/study-studio/StudyStudioStage.tsx`
- Modify: `apps/web/src/domains/curriculum/study-studio/StudyStudioWorkspace.tsx`
- Test: `packages/ui/test/study-studio.test.tsx`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `MindMapViewerEvents.PatchNodeContent`, `MindMapViewerEvents.SetInspectorViewMode`, `StemMarkdownEditor`, `InputGroup`.

- [ ] **Step 1:** Refactor `MindMapTreeViewer.tsx` `surface="canvas"` into a `flex h-full w-full overflow-hidden` row with `flex-1` canvas + centered bottom `<ButtonGroup>` on the left and flush full-height right panel (`border-l-2 border-border bg-card`) on the right. Remove duplicate `+ Khối con`, `Edit`, and `Delete` buttons from the inspector; wire always-live title `<Input>`, category pills, Write/Preview `<ButtonGroup>`, `<StemMarkdownEditor />` with 350ms debounced autosave + immediate flush on blur/node switch.
- [ ] **Step 2:** Update `StudyStudioStage.tsx` `studio-add-mindmap-branch-form` to use `@ahademy/ui` `<InputGroup>` (`InputGroup.Root` + `InputGroup.Input` + `InputGroup.Button`), and update `StudyStudioWorkspace.tsx` floating top bar to add `lg:pr-[24rem] xl:pr-[26rem]` when `activeTool === "mindmap"`.
- [ ] **Step 3:** Update tests in `packages/ui/test/study-studio.test.tsx` and `apps/web/test/AhademyAppShell.test.tsx`.
- [ ] **Step 4:** Run `pnpm typecheck && pnpm lint && pnpm test && pnpm --filter @ahademy/web build`.
- [ ] **Step 5:** Verify visually in the live browser at `http://localhost:4173/studio/mindmap` (`1440x900`): inspect docked full-height right panel, top-right island clearance, CodeMirror 6 Live Preview math rendering (`$n = \frac{m}{M}$`), quick-insert math buttons, Write/Preview switch, `<InputGroup>` personal branch add, reload persistence, and `0` console errors.
- [ ] **Step 6:** Commit Task 3.
