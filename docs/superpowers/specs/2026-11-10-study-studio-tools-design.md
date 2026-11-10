# Study Studio Tools (Whiteboard, Flashcards, Rapid Quiz, Mind Map, Anatomy 2.5D) Design Spec

## Goal

Integrate five interactive study tools (`Flashcards`, `Rapid Quiz`, `Mind Map`, `Isometric 2.5D Anatomy`, and `STEM Scratchpad Whiteboard` powered by `perfect-freehand` and `roughjs`) directly into Ahademy's `ConceptReader`, `ExamSimulator`, and `StemMarkdownRenderer` with zero API key required for baseline curriculum usage and one-click handoff to the BYOK AI Tutor.

## Architecture

1. **Domain Layer (`@ahademy/domain`)**:
   - `packages/domain/src/study-studio.ts` defines Effect `Schema` models and deterministic derivation functions from any `ConceptPack` (`deriveFlashcardDeckFromConceptPack`, `deriveRapidQuizFromConceptPack`, `deriveMindMapFromConceptPack`, `deriveAnatomySceneFromConceptPack`, and `deriveStudyStudioFromConceptPack`), plus the `WhiteboardSceneSchema` (`BoardData`, `BoardElement`), pure undo/redo history helpers, and safe JSON persistence codecs (`decodeWhiteboardScene`, `encodeWhiteboardScene`).
   - `packages/domain/src/stem-blocks.ts` extends `STEM_FENCE_LANGUAGES` and `StemBlockSpec` with `"anatomy-3d"` (`Anatomy3DBlockSpec`) and `validateAnatomyScene` so markdown fences in lessons and BYOK AI Tutor responses can render interactive 2.5D exploded-view mechanisms.
2. **UI Component Layer (`@ahademy/ui`)**:
   - `packages/ui/src/study-studio/FlashcardDeckViewer.tsx`: 3D CSS flip card deck (`perspective: 1600px`, `rotate-y-180`, `backface-hidden`), keyboard navigation (`Space`, `ArrowLeft`, `ArrowRight`), `Knew` vs `Missed` tallies, shuffle, and a `"Practice missed cards"` loop. Requires `resetKey: string`.
   - `packages/ui/src/study-studio/RapidQuizViewer.tsx`: single-question rapid check with collapsible hint (`data-slot="rapid-quiz-hint-trigger"`), immediate option verification, explanation reveal, `"Ask AI Tutor"` callback, and retry loop. Requires `resetKey: string`.
   - `packages/ui/src/study-studio/MindMapTreeViewer.tsx`: NotebookLM-style horizontal collapsible tree with pan/zoom, depth-tinted nodes, cubic Bezier SVG connectors, Expand All / Collapse All / Fit controls, and node click to ask the AI Tutor. Requires `resetKey: string`.
   - `packages/ui/src/study-studio/AnatomyStageViewer.tsx`: isometric 2.5D SVG stage supporting 7 geometric primitives (`box`, `cylinder`, `rod`, `spring`, `ball`, `needle`, `cable`) and 8 surface details (`groove`, `screws`, `ruler`, `knurl`, `label`, `vents`, `seam`, `grid`), Explode/Assemble toggle (`E`), animated step tour (`offset`, `turn`, `stretch`, live `readout`), and synchronized Steps/Parts side panel. Requires `resetKey: string`.
   - `packages/ui/src/study-studio/StemWhiteboard.tsx`: pure SVG canvas backed by `perfect-freehand` (`freedraw` pressure-sensitive strokes) and `roughjs` (`rectangle`, `diamond`, `ellipse`, `line`, `arrow`), plus `text`, `eraser`, `select`, `hand` (pan/zoom), semantic palette colors (`ink`, `grey`, `red`, `green`, `blue`, `amber`, `violet`), dot/grid/none backgrounds, undo/redo history, `localStorage` persistence by `storageKey`, and SVG export. Requires `resetKey: string`.
3. **Web Integration (`@ahademy/web`)**:
   - `apps/web/src/ConceptReader.tsx`: renders the **Study Studio** panel (`data-slot="concept-study-studio"`) with tabs for `flashcards`, `quiz`, `mindmap`, `anatomy`, and `whiteboard`, wiring AI callbacks to `onAskAiAboutExercise`.
   - `apps/web/src/ExamSimulator.tsx`: renders a toggleable **Scratchpad Whiteboard** (`data-slot="exam-whiteboard-toggle"` / `data-slot="exam-whiteboard-panel"`) keyed per exam and question.
   - `messages/vi.json` and `messages/en.json`: full 1:1 bilingual key parity compiled via Paraglide without inline locale ternaries in migrated web modules.

## Verification

- `packages/domain/test/study-studio.test.ts` and `packages/domain/test/stem-blocks.test.ts` verify all schemas, deterministic derivations, `anatomy-3d` fence decoding, geometry validation, and whiteboard persistence codecs.
- `packages/ui/test/study-studio.test.tsx` verifies all five UI viewers, `resetKey` resets, keyboard/button interactions, and `StemMarkdownRenderer` `anatomy-3d` rendering.
- `apps/web/test/AhademyAppShell.test.tsx` verifies the Study Studio inside `ConceptReader` and the Scratchpad Whiteboard inside `ExamSimulator`.
