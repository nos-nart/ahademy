# Mind Map Docked Right Notes Panel and CodeMirror 6 Live Preview Editor Design

## Goal

Replace the floating bottom-right Mind Map inspector card on `/studio/mindmap` with a flush, full-height docked right panel mirroring the left Studio sidebar, remove duplicate block action buttons from that panel, convert the personal branch input and button into `@ahademy/ui`'s `<InputGroup>`, and embed a spacious, reusable CodeMirror 6 Live Preview Markdown and STEM math editor (`<StemMarkdownEditor />`).

## Layout Architecture

### Full-Height Canvas Split

- In `packages/ui/src/study-studio/MindMapTreeViewer.tsx`, `surface="canvas"` renders a horizontal flex row (`flex h-full w-full overflow-hidden`).
- The left/center pane (`relative min-w-0 flex-1 h-full overflow-hidden`) holds the dot-grid pan/zoom tree viewport and the centered bottom `<ButtonGroup>` toolbar (`data-slot="mind-map-canvas-controls"`). Because the right panel is a sibling flex column rather than a floating overlay, the toolbar centers naturally over the canvas with zero hardcoded right-padding offsets.
- The right pane (`data-slot="mind-map-selected-inspector"`) docks flush to the right edge at full height on desktop (`h-full w-full lg:w-[24rem] xl:w-[26rem] shrink-0 border-t-2 lg:border-t-0 lg:border-l-2 border-border bg-card flex flex-col`).
- In `apps/web/src/domains/curriculum/study-studio/StudyStudioWorkspace.tsx`, when `activeTool === "mindmap"`, the floating top bar adds `lg:pr-[24rem] xl:pr-[26rem]` so the `Gia sư AI | Mở /tutor` button group stays inside the canvas region directly left of the docked right panel.

### Right Panel Anatomy

1. **Header (`shrink-0 border-b-2 border-border px-4 py-3 space-y-2.5`).**
   - Breadcrumb `<Badge variant="outline">` displaying the path from root to the selected block.
   - Always-live block title `<Input data-slot="mind-map-edit-label-input" />` bound to the active node (debounced commit + immediate flush on Enter, blur, or node switch).
   - Compact category selector pills (`Trực giác`, `Công thức`, `Dạng bài`, `Phương pháp`, `Bước giải`), hidden when root `"0"` is selected.
   - Duplicate block actions (`+ Khối con`, `Edit`, `Delete`) are removed from this panel; they live exclusively on the floating selected-node action bar and the bottom `<ButtonGroup>` toolbar.

2. **Spacious Markdown and Math Editor (`min-h-0 flex-1 flex flex-col`).**
   - Compact toolbar row (`border-b border-border px-3 py-2 flex flex-wrap items-center justify-between gap-1.5`):
     - Quick-insert STEM/math chips (`$x$`, `$$`, `\frac{a}{b}`, `\sqrt{x}`, `x^2`, `H_2O`, `→`, `math-2d`, `chem-2d`) that insert templates directly at the CodeMirror 6 cursor.
     - Compact `Soạn thảo | Xem trước` (`Write | Preview`) `<ButtonGroup>` toggle driven by `MindMapViewerMachine`'s `inspectorViewMode` field (`"write" | "preview"`).
   - Full-height body (`min-h-0 flex-1 overflow-hidden`):
     - `"write"` mode mounts `<StemMarkdownEditor />` (`h-full w-full`), filling all remaining vertical space.
     - `"preview"` mode renders `<StemMarkdownRenderer markdown={liveDetailMarkdown} />` inside an `overflow-y-auto px-4 py-3` scroll surface for inspecting 5-block STEM SVG charts and chemical diagrams.

3. **Footer (`shrink-0 border-t-2 border-border px-4 py-3 space-y-2.5`).**
   - `Hỏi AI về nhánh này` button (`data-slot="mind-map-ask-ai"`).
   - Personal branch form (`data-slot="studio-add-mindmap-branch-form"`) in `apps/web/src/domains/curriculum/study-studio/StudyStudioStage.tsx` using `@ahademy/ui`'s `<InputGroup>`:
     - `<InputGroup.Root>` containing `<InputGroup.Input data-slot="studio-mindmap-branch-label-input" />` and `<InputGroup.Button data-slot="studio-add-mindmap-branch-btn" />`.
   - `Khôi phục sơ đồ gốc` button (`data-slot="mindmap-reset-default-btn"`).

## Reusable CodeMirror 6 Live Preview Editor (`packages/ui/src/stem/`)

### Dependencies

Add core CodeMirror 6 libraries to root `pnpm-workspace.yaml` catalog and `packages/ui/package.json`:

- `@codemirror/state`
- `@codemirror/view`
- `@codemirror/commands`
- `@codemirror/language`
- `@codemirror/lang-markdown`
- `@lezer/highlight`
- `@lezer/markdown`

### Modules

1. `packages/ui/src/stem/stem-live-preview.ts`
   - Live-preview decorations and math keymap integration.
   - On lines not containing a cursor or selection, hides Markdown syntax marks (`**`, `*`, `~~`, `#`, `` ` ``, `- `), replaces task markers with clickable checkboxes, and replaces `$...$` inline math and `$$...$$` display math with a `StemMathWidget` built via Ahademy's zero-CSS LaTeX formatter (fractions, square roots, Greek symbols, superscripts, and chemical subscripts).
   - On any line holding the cursor or selection, reveals raw Markdown and LaTeX source with syntax highlighting so editing is seamless and predictable with Vietnamese Telex/VNI IME.
   - Provides keybindings (`Mod-b` bold, `Mod-i` italic, `Mod-m` inline `$...$`, `Mod-Shift-m` display `$$...$$`, `Mod-l` task checkbox) and pure snippet insertion helper (`insertStemSnippet(view, snippet)`).

2. `packages/ui/src/stem/stem-editor-theme.ts`
   - CodeMirror `EditorView.theme` and `HighlightStyle` using Ahademy's Tailwind v4 CSS tokens (`--color-foreground`, `--color-muted-foreground`, `--color-primary`, `--color-border`, `--color-muted`, `--color-background`) so light and dark themes match automatically.

3. `packages/ui/src/stem/StemMarkdownEditor.tsx`
   - Exported from `packages/ui/src/index.ts` and `packages/ui/src/stem/StemMarkdownEditor.tsx`.
   - Props: `docId: string`, `value: string`, `placeholder?: string`, `ariaLabel?: string`, `locale?: "vi" | "en"`, `onChange: (nextValue: string) => void`, `onBlur?: () => void`, `className?: string`.
   - Re-initializes `EditorState` when `docId` changes (switching selected mind map nodes) without re-mounting the outer DOM container; syncs external `value` changes (such as Undo/Redo or AI `mindmap_apply_ops`) when `view.state.doc.toString() !== value`.
   - Includes the compact math and STEM quick-insert bar above the editor surface.
   - SSR-safe: renders a clean container with fallback text during `renderToStaticMarkup` and mounts `EditorView` only in the browser DOM.

## Machine State, Autosave, and Undo/Redo

- Extend `MindMapViewerRoot` in `packages/domain/src/machines/study-studio.ts` with:
  - `inspectorViewMode: Schema.Literals(["write", "preview"])` (default `"write"`).
- Add `SetInspectorViewMode: { mode: Schema.Literals(["write", "preview"]) }` and `PatchNodeContent: { nodeId: Schema.String, label: Schema.optional(Schema.String), detailMarkdown: Schema.optional(Schema.String), category: Schema.optional(MindMapNodeCategory) }` events to `MindMapViewerEvents`.
- `PatchNodeContent` applies a pure `update_node` via `compileMindMapOps`, skipping history pushes when nothing changed, so debounced autosave (350ms idle) plus immediate flush on blur, node switch, or Undo/Redo produces one clean undo snapshot per editing burst.
- Canvas inline double-click editing (`StartEditingNode`, `UpdateEditingDraft`, `CommitEditingDraft`, `CancelEditingDraft`) continues to work identically for quick on-canvas renames.
- Every committed change invokes `onRootChange(nextRoot)` which persists to `StorageService` via `saveStoredMindMapForConcept`.

## Constraints and Compliance

- Zero new `useState` / `useReducer` / `useEffect` in `MindMapTreeViewer.tsx`, `StudyStudioStage.tsx`, or `StudyStudioWorkspace.tsx` (`automation/no-react-state-hooks`). `StemMarkdownEditor.tsx` lives under `packages/ui/src/stem/` (already allowlisted for DOM-backed primitives alongside `StemMarkdownRenderer.tsx`).
- Zero React Context in `apps/web/src` (`automation/no-react-context`).
- Zero heavy radius tokens (`rounded-xl`, `rounded-2xl`, `rounded-3xl`) (`automation/require-approved-ui-primitives`).
- Zero inline `locale === "en" ? ...` ternaries (`automation/no-inline-locale-ternary`).
- Full Vietnamese diacritics (*Tiếng Việt có dấu*) paired with English copy.

## Verification

1. Domain machine tests in `packages/domain/test/studio-canvas-ops.test.ts` covering `PatchNodeContent`, no-op history guard, and `SetInspectorViewMode`.
2. UI tests in `packages/ui/test/study-studio.test.tsx` verifying the flush full-height right panel, removal of duplicate inspector block actions, `<StemMarkdownEditor />` SSR + math toolbar rendering, and `Write | Preview` toggle.
3. Web tests in `apps/web/test/AhademyAppShell.test.tsx` verifying `<InputGroup>` inside `studio-add-mindmap-branch-form` and top-bar clearance on `mindmap`.
4. Live browser verification on `http://localhost:4173/studio/mindmap` (`1440x900`) inspecting screenshots of the docked full-height right panel, typing Markdown and `$n = \frac{m}{M}$` formulas in CodeMirror 6 Live Preview, clicking quick-insert buttons, adding a branch via `<InputGroup>`, reloading to confirm persistence, and verifying `0` console errors.
