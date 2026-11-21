# MindMap spatial canvas on `@ui-sdk/core`

## 1. Goal

Upgrade Ahademy's Study Studio MindMap from a fixed left-to-right tree into an interactive spatial canvas modeled on `https://ui-sdk.dev/sink?uses=createConnect`. Students can drag any block freely on an `8px` grid, hold `Shift` to drag an entire branch subtree, wire custom cross-links between any two blocks with pointer dragging or keyboard `C` connect mode, and click **Tidy Layout** to snap blocks back into a clean tree without losing their cross-links, notes, or AI Tutor canvas integration.

## 2. Scope boundaries

In scope for Sub-project 1:

- Backward-compatible optional `position` on `MindMapNode` and optional `crossLinks` on the root `MindMapNode`.
- Hybrid layout merge in `layoutMindMapTree` that respects manual coordinates, anchors newly added or unpositioned children beside manually moved parents, routes tree edges and visible cross-links with smooth cubic Bezier curves, and computes full canvas bounds including negative coordinates.
- Reusable `NodeFlowCanvas` component in `packages/ui/src/components/node-flow-canvas.tsx` built on `@ui-sdk/core` `createViewport`, `createMove`, `createConnect`, `createChange`, and `connectMessage`.
- Split of the `1,896`-line `packages/ui/src/study-studio/MindMapTreeViewer.tsx` into `NodeFlowCanvas`, `MindMapInspector`, and a thin `MindMapTreeViewer` orchestrator.
- Machine events and AI canvas operations for moving nodes, tidying layout, connecting cross-links, labeling cross-links, and removing cross-links, all wired into Undo, Redo, local persistence, and v1 JSON export and import.

Deferred to Sub-project 2 and later phases:

- Flashcard deck and Rapid Quiz visual and shortcut revamp with keyboard-first navigation.
- Additional workspace tools such as Canvas, Report, or Data Table.
- Four-side card port auto-selection or freehand card resizing.

## 3. Architecture overview

| Layer | Location | Responsibility |
| --- | --- | --- |
| Domain schemas and layout | `packages/domain/src/study-studio.ts` | Optional `position`, `MindMapCrossLink`, `snapMindMapPosition`, `validateMindMapCrossLink`, and hybrid `layoutMindMapTree` |
| State machine | `packages/domain/src/machines/study-studio.ts` | `MoveNodes`, `TidyLayout`, `AddCrossLink`, `UpdateCrossLinkLabel`, `DeleteCrossLink`, and `SelectCrossLink` on `MindMapViewerMachine` |
| AI canvas operations | `packages/domain/src/ai/studio-canvas-ops.ts`, `packages/domain/src/ai/studio-canvas-prompt.ts` | `connect_nodes`, `disconnect_nodes`, `move_node`, and `tidy_layout` compiled atomically through `compileMindMapOps` |
| Reusable flow canvas | `packages/ui/src/components/node-flow-canvas.tsx`, `packages/ui/src/index.ts` | Isolated `@ui-sdk/core` wrapper for viewport pan and zoom, `8px` snapped dragging, `Shift` subtree dragging, `Alt+Arrow` nudging, and `createConnect` port wiring |
| Docked inspector | `packages/ui/src/study-studio/MindMapInspector.tsx` | Full-height right panel for CodeMirror 6 node notes and selected cross-link label or delete controls |
| MindMap orchestrator | `packages/ui/src/study-studio/MindMapTreeViewer.tsx` | Thin Studio component connecting `MindMapViewerMachine`, flat `ButtonGroup` action bar, `ResizablePanelGroup`, `NodeFlowCanvas`, and `MindMapInspector` |

This layout preserves every repo lint boundary. `packages/domain/src/` imports only `effect` and `@typeonce/effect-machine`. `@ui-sdk/core` lives solely inside `packages/ui/package.json` and `packages/ui/src/components/node-flow-canvas.tsx`. `packages/ui/src/study-studio/` uses only approved `@ahademy/ui` radius and elevation tokens.

## 4. Domain model, hybrid layout, and operations

### 4.1 Backward-compatible `MindMapNode` extensions

Extend `packages/domain/src/study-studio.ts`:

- `MIND_MAP_GRID_STEP = 8` and `snapMindMapPosition(x, y)` rounding both coordinates to multiples of `8`.
- `MindMapNodePositionSchema = Schema.Struct({ x: Schema.Finite, y: Schema.Finite })`.
- `MindMapCrossLinkSchema = Schema.Struct({ id: Schema.NonEmptyString, fromNodeId: Schema.NonEmptyString, toNodeId: Schema.NonEmptyString, label: Schema.optional(Schema.String) })`.
- Add deterministic link identifier helper `makeMindMapCrossLinkId(fromNodeId, toNodeId)` returning `cross-link:${fromNodeId}->${toNodeId}` so link creation stays deterministic and idempotent with zero ambient randomness.
- Add optional `position: Schema.optional(MindMapNodePositionSchema)` to `MindMapNode` and `MindMapNodeSchema`.
- Add optional `crossLinks: Schema.optional(Schema.Array(MindMapCrossLinkSchema))` to `MindMapNode` and `MindMapNodeSchema`, stored on the root node and ignored on non-root nodes.
- Extend `MindMapEdge` with `kind: "tree" | "cross_link"`, optional `linkId: string`, and optional `label: string`.
- Extend `MindMapLayout` with `minX: number` and `minY: number` alongside `width` and `height`.

### 4.2 Hybrid layout merge and Bezier routing

Update `layoutMindMapTree(root, expandedIds)` in `packages/domain/src/study-studio.ts`:

- Compute canonical automatic tree coordinates first for all visible nodes.
- When a node carries `node.position`, place it at `node.position.x` and `node.position.y`.
- When a node has no `node.position` but sits beneath a parent that has a manual `position`, anchor the child relative to the parent's resolved right edge using `parent.x + parent.width + MIND_MAP_TOGGLE_SIZE + MIND_MAP_H_GAP` and stagger sibling `y` offsets cleanly around the parent's vertical center. Adding a new child or expanding collapsed children beneath a dragged parent keeps those children beside the parent instead of snapping them across the board.
- Route every tree edge from the parent's right `out` port to the child's left `in` port with a cubic Bezier curve. When a target sits left of its source, scale the horizontal control offset from the Euclidean distance between endpoints so curves arc smoothly without sharp kinks.
- Route every `crossLink` on `root.crossLinks` whose `fromNodeId` and `toNodeId` are both currently visible in `placedNodes`, emitting edges with `kind: "cross_link"`, `linkId: link.id`, and optional `label: link.label`. Cross-links touching a collapsed descendant stay hidden until both endpoints expand.
- Compute `minX`, `minY`, `width`, and `height` across all placed nodes with `MIND_MAP_PAD` margin so Fit to Screen frames blocks dragged into negative coordinates.

### 4.3 Cross-link validation and pruning invariants

Add pure guards in `packages/domain/src/study-studio.ts`:

- `validateMindMapCrossLink(root, fromNodeId, toNodeId)` rejects self-links where `fromNodeId === toNodeId`, missing source or target nodes, duplicates matching an existing entry in `root.crossLinks`, and direct parent-to-child pairs that already have a tree edge.
- `pruneOrphanMindMapCrossLinks(root)` strips any cross-link referencing a node ID no longer present in `root`. Every delete operation and `decodeMindMapImportPayload` runs this helper so dangling links never reach the UI.

### 4.4 State machine events and AI canvas ops

Extend `MindMapViewerEvents` and `MindMapViewerMachine` in `packages/domain/src/machines/study-studio.ts`:

- **`MoveNodes`.** Accepts `moves: ReadonlyArray<{ readonly nodeId: string; readonly x: number; readonly y: number }>`, snaps every coordinate with `snapMindMapPosition`, applies all moves in one tree update, and pushes one entry onto `undoStack`.
- **`TidyLayout`.** Clears `position` on every node in `rootNode`, preserves `rootNode.crossLinks`, and pushes one entry onto `undoStack` so a tidy reset is undoable.
- **`AddCrossLink`.** Accepts `fromNodeId`, `toNodeId`, and optional `label`. Validates through `validateMindMapCrossLink`, appends the deterministic `MindMapCrossLink`, selects the new link, and pushes onto `undoStack`.
- **`UpdateCrossLinkLabel`.** Accepts `linkId` and `label`, updates or removes the trimmed label on the matching link, and pushes onto `undoStack`.
- **`DeleteCrossLink`.** Accepts `linkId`, removes the matching link, clears `selectedCrossLinkId` if it matched, and pushes onto `undoStack`.
- **`SelectCrossLink`.** Adds `selectedCrossLinkId: Schema.NullOr(Schema.String)` to `MindMapViewerRoot` state. Selecting a node clears `selectedCrossLinkId`, selecting a cross-link focuses the link controls in `MindMapInspector`, and `DeleteSelectedBlock`, `UndoTree`, and `RedoTree` clear `selectedCrossLinkId` whenever the referenced link no longer exists after pruning or history restore. `DeleteSelectedBlock` runs `pruneOrphanMindMapCrossLinks` on the updated tree.

Extend `MindMapOpSchema` and `compileMindMapOps` in `packages/domain/src/ai/studio-canvas-ops.ts` and document the new ops in `packages/domain/src/ai/studio-canvas-prompt.ts`:

- **`connect_nodes`.** Takes `fromNodeId`, `toNodeId`, and optional `label`. Validates through `validateMindMapCrossLink` and appends the cross-link.
- **`disconnect_nodes`.** Takes `fromNodeId` and `toNodeId` and removes the matching `cross-link:${fromNodeId}->${toNodeId}` entry.
- **`move_node`.** Takes `nodeId`, `x`, and `y` and stores the snapped `position` on the target node.
- **`tidy_layout`.** Clears `position` on every node while preserving `crossLinks`.

## 5. `NodeFlowCanvas`, `MindMapInspector`, and spatial interactions

### 5.1 Reusable `NodeFlowCanvas` component

Implement `packages/ui/src/components/node-flow-canvas.tsx` and export `NodeFlowCanvas` from `packages/ui/src/index.ts`. Import `createViewport`, `createMove`, `createConnect`, `createChange`, and `connectMessage` from `@ui-sdk/core`.

Canvas behavior and controls:

- **Viewport pan, zoom, and fit.** `createViewport` handles background drag-to-pan, cursor-anchored wheel zoom, and Fit to Screen framed on `minX`, `minY`, `width`, and `height`. A floating bottom-right toolbar, `data-slot="mind-map-viewport-controls"`, renders Zoom Out, live zoom percentage readout `data-slot="mind-map-zoom-percent"`, Zoom In, Fit to Screen, and **Tidy Layout** `data-slot="mind-map-tidy-layout-btn"`, disabled when no node has a manual `position`.
- **Shortcut hint.** A subtle monospace bottom-left caption displays the localized hint covering port dragging, `Shift` subtree dragging, and `C` keyboard connect mode.
- **Draggable blocks with `createMove`.** Each visible block renders with `role="button"`, `aria-roledescription`, `aria-label` including its title and connection count, and `aria-keyshortcuts="Alt+ArrowRight C F2"`. Dragging moves the block smoothly in world coordinates and commits `onMoveNodes` snapped to `8px` on release. Holding `Shift` while dragging shifts the dragged block, all visible descendants, and any collapsed descendants that already store a `position` by the exact same snapped delta in one `MoveNodes` call. A `4px` drag threshold prevents clicks from triggering unintended moves. Pressing `Alt+Arrow` nudges the focused block by `8px`, and `Shift+Alt+Arrow` nudges the subtree.
- **Inline edit isolation.** Double-clicking a block or pressing `F2` opens `data-slot="mind-map-inline-edit-input"`. Pointer events stop on the inline input and on branch collapse toggles so editing or folding never starts a drag.
- **Port-to-port wiring with `createConnect`.** Every block renders circular left `in` ports marked `data-port="in"` and right `out` ports marked `data-port="out"` at its vertical midpoint. Pressing down on an `out` port highlights the source node and port, draws a live dashed cubic Bezier draft wire to the pointer, highlights valid target `in` ports checked by `canConnect` against `validateMindMapCrossLink`, and commits `onAddCrossLink` on drop.
- **Keyboard connect mode.** Pressing `C` on a focused block arms connect mode, highlights valid target `in` ports, commits on `Enter` or `Space`, cancels on `Escape`, and writes status announcements from `connectMessage` into an ARIA live region.
- **Edge rendering and selection.** Tree edges render with `data-edge-kind="tree"` as solid `1.75px` muted Bezier paths. Cross-links render with `data-edge-kind="cross_link"` as `2px` dashed accent Bezier paths with an arrowhead, a transparent `14px` click hit-area path, and an optional compact midpoint label pill. Clicking a cross-link triggers `onSelectCrossLink`. Pressing `Delete` or `Backspace` while a cross-link is selected deletes only that cross-link.
- **Editorial token alignment.** Use `bg-background` with a subtle blueprint dot grid, `rounded-sm`, `rounded-full` strictly on circular ports and collapse dots, `border-border`, `elevate`, and soft semantic category tints with high-contrast label ink. Zero banned `rounded-md` through `rounded-3xl` or blurred `shadow-*` tokens appear.

### 5.2 `MindMapInspector` and `MindMapTreeViewer` split

- **`packages/ui/src/study-studio/MindMapInspector.tsx`.** Owns the full-height right panel inside `ResizablePanel`. When a cross-link is selected, it shows source and target node titles, an optional cross-link label input bound to `UpdateCrossLinkLabel`, and a Delete Link button bound to `DeleteCrossLink`. When a node is selected, it renders the existing breadcrumb, label input, category chips, CodeMirror 6 `<StemMarkdownEditor />`, preview toggle, and Ask AI footer unchanged.
- **`packages/ui/src/study-studio/MindMapTreeViewer.tsx`.** Connects `MindMapViewerMachine`, the top flat `ButtonGroup` action bar, `ResizablePanelGroup`, `NodeFlowCanvas`, and `MindMapInspector`, preserving every existing `data-slot` attribute and prop contract in `MindMapTreeViewerProps`.

## 6. Persistence, JSON compatibility, and bilingual copy

- **Concept persistence.** Existing `saveStoredMindMapForConcept` and `loadStoredMindMapForConcept` flows in `apps/web/src/domains/curriculum/study-studio/StudyStudioStage.tsx` store and restore `position` and `crossLinks` automatically through `MindMapNodeSchema` with no storage key change.
- **JSON export and import.** `encodeMindMapExportPayload` and `decodeMindMapImportPayload` stay on `"ahademy.mindmap.v1"`. Legacy JSON payloads without `position` or `crossLinks` decode cleanly, and `decodeMindMapImportPayload` calls `pruneOrphanMindMapCrossLinks` and `validateMindMapCrossLink` so hand-edited imports cannot introduce self-links, duplicates, or dangling targets.
- **Bilingual UI copy.** Extend the `COPY` table shared by `MindMapTreeViewer` and `MindMapInspector` with full Vietnamese diacritics and matching English strings for Tidy Layout, Fit to Screen, the bottom-left shortcut hint, cross-link inspector labels and placeholders, Delete Link, connect-mode live announcements, and singular or plural connection counts. Zero inline locale ternaries appear.

## 7. Verification plan

- **Domain and AI ops tests in `packages/domain/test/study-studio.test.ts` and `packages/domain/test/studio-canvas-ops.test.ts`.** Verify `snapMindMapPosition`, hybrid `layoutMindMapTree` with manual coordinates, anchored unpositioned children under moved parents, negative bounding boxes, cross-link validation rejecting self-links and duplicates, orphan pruning on node deletion, single-node and subtree `MoveNodes` undo and redo, `TidyLayout` undo and redo, `connect_nodes`, `disconnect_nodes`, `move_node`, and `tidy_layout` AI ops, and legacy plus spatial v1 JSON round trips.
- **Canvas component tests in `packages/ui/test/node-flow-canvas.test.tsx` and `packages/ui/test/study-studio.test.tsx`.** Verify `8px` snapped drag, `Shift` subtree drag, `Alt+Arrow` nudging, pointer port wiring drawing a dashed draft wire and committing a cross-link, `C` keyboard connect mode with `Escape` cancel and live region announcements, cross-link selection, labeling, and deletion, and Tidy Layout preserving cross-links.
- **Web integration tests in `apps/web/test/StudioCanvasAgentOps.test.tsx`.** Verify AI Tutor `connect_nodes` and `move_node` tool calls on `/studio/mindmap` and verify dragged layouts survive concept reload.
- **Repo gates and live browser check.** Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm --filter @ahademy/web build`, then verify real pointer drag, `Shift` subtree drag, port wiring, `C` keyboard connect, cross-link labeling and deletion, and Tidy Layout in a live browser on `/studio/mindmap`.
