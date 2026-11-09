# TanStack AI + Effect BYOK Homework Tutor & Exercise Intake Design

## 1. Goal & Problem Statement

Ahademy provides a Bring-Your-Own-Key (BYOK) Homework Tutor for K-12 Vietnamese STEM students. Previously, `packages/domain/src/ai/byok-tutor.ts` and `apps/web/src/ByokHomeworkSolverDrawer.tsx` supported only a single raw text prompt with a hardcoded Gemini `fetch` call, revealed the full solution immediately without progressive Socratic hints, and had no workflow for importing a multi-question `.pdf` or `.docx` file versus a single question.

This design upgrades the BYOK Homework Tutor to use `@tanstack/ai` (`1.2.0`) and `@tanstack/ai-effect` (`0.1.0`) over Effect (`4.1.2`), improves `STUDENT_TUTOR_BASE_SYSTEM_PROMPT` with Socratic scaffolding, supports multi-provider BYOK configuration (`gemini`, `openai`, `anthropic`, `openrouter`) with custom model slugs, and introduces a unified 4-way Exercise Intake and Session Question Queue across both the expandable `ByokHomeworkSolverDrawer` and a dedicated `/tutor` route.

## 2. Architecture & Domain Model (`packages/domain/src/ai/byok-tutor.ts`)

### 2.1 `@tanstack/ai` + `@tanstack/ai-effect` Integration
- **BYOK Providers (`@tanstack/ai/byok`)**:
  - Define provider descriptors using `defineByokProvider` from `@tanstack/ai/byok` for `"gemini"`, `"openai"`, `"anthropic"`, and `"openrouter"`.
  - Expose `BYOK_PROVIDER_CATALOG` with curated STEM model presets per provider and custom model slug normalization (`normalizeByokModelSlug`) for per-provider presets and custom models.
  - Use `keyedAdapter`, `keyedAdapters`, `maskKey`, and `scrubSecrets` from `@tanstack/ai/byok` so student API keys never leak into error messages or logs.
- **Text Adapter (`AhademyByokTextAdapter` extending `BaseTextAdapter` from `@tanstack/ai/adapters`)**:
  - Implements `chatStream(options)` (yielding `EventType.RUN_STARTED`, `EventType.TEXT_MESSAGE_START`, `EventType.TEXT_MESSAGE_CONTENT`, `EventType.TEXT_MESSAGE_END`, `EventType.RUN_FINISHED`) and `structuredOutput(options)` over browser-safe `fetch` (with injectable `fetchFn` for deterministic tests).
  - Supports multimodal image attachments (`ContentPart` with `type: "image"`) across Gemini (`inlineData`), OpenAI (`image_url`), Anthropic (`image` base64 source), and OpenRouter (`image_url`).
- **Effect Execution (`@tanstack/ai-effect`)**:
  - `ByokHomeworkBreakdownToolSchema = toolSchema(ByokHomeworkBreakdownSchema)` converts the Effect `Schema` into a closed `StandardJSONSchemaV1` (`additionalProperties: false`).
  - `generateByokHomeworkBreakdownWithTanStackAi` executes `chat({ adapter, systemPrompts: [STUDENT_TUTOR_BASE_SYSTEM_PROMPT], messages, outputSchema: ByokHomeworkBreakdownToolSchema, stream: false })` and decodes the response through `Schema.decodeUnknownEffect(ByokHomeworkBreakdownSchema)`.
  - `streamByokFollowUpWithTanStackAi` executes `chat({ adapter, systemPrompts: [STUDENT_TUTOR_BASE_SYSTEM_PROMPT], messages })` returning an Effect `Stream<StreamChunk, AIError>` with fiber-interruption `AbortSignal` propagation.
  - `askByokFollowUpWithTanStackAi` collects the text delta stream into a single coaching reply string.
  - All existing `effect/ai` exports (`generateByokHomeworkBreakdown`, `askByokFollowUpQuestion`, `makeGeminiByokLanguageModelLayer`) remain intact for backward compatibility.

### 2.2 Upgraded Socratic Base Prompt & Schema
- `STUDENT_TUTOR_BASE_SYSTEM_PROMPT` preserves all required Vietnamese headings (`1. Móc nối thực tế`, `2. Ẩn dụ đời thường`, `3. Suy luận ngược từ đích`, `4. Trình bày xuôi chuẩn thi`), KaTeX rules, and STEM fenced blocks (`math-2d`, `math-3d`, `chem-2d`, `bio-diagram`, `cs-graph`), while adding instructions for progressive Socratic hints (`socraticHints`), diagnosing student attempt text (`studentAttemptMarkdown`), and warning against common THPT traps (`commonTrapWarning`).
- `SocraticHintItemSchema` defines `{ stage: "orientation" | "bridge" | "verification", title: string, hintMarkdown: string, guidingQuestion: string }`.
- `ByokHomeworkBreakdownSchema` includes `socraticHints` with `Schema.withDecodingDefault` (defaulting to `[]`) so existing fixtures decode without breaking.

### 2.3 Four-Way Exercise Intake & Multi-Question Import Splitter
- **Path 1 (Fast Single Question)**: Raw text/LaTeX prompt, optional student attempt text, and optional screenshot image attachment (`ByokQuestionAttachment`).
- **Path 2 (Multi-Question File or Text Import)**:
  - `.pdf` files parse through `parsePdfExamArchive` (`packages/domain/src/pdf-exam-parser.ts`).
  - `.docx` files parse through `parseDocxMockExam` (`packages/domain/src/docx-exam-parser.ts`).
  - Multi-question pasted text parses through `splitMultiQuestionExerciseText(rawText)` which detects numbered Vietnamese/English question headers (`Câu 1`, `Bài 1`, `Question 1`), strips non-question document preambles before the first question marker, and returns `ReadonlyArray<ImportedExerciseCandidate>`.
  - Single-question imports load directly into the queue (appending if the queue already contains user work); multi-question imports open the **Import Question Picker** where the student can either click **"Chỉ giải câu này" (Solve just 1 question)** or select multiple checkboxes (**"Nhập N câu đã chọn" / "Nhập tất cả"**) into the Session Question Queue.
- **Path 3 (Structured Manual Exercise Builder)**: Form for creating a `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, or `ShortResponseQuestion` with optional reference solution.
- **Path 4 (Curriculum & Exam Handoff)**: `QuestionAiCoachingRequest` from Practice (`ConceptReader.tsx`) or Exam (`ExamSimulator.tsx`) enqueues or focuses the question in the Tutor workspace while preserving existing persisted threads.

## 3. UI Surface (`apps/web/src/ByokHomeworkSolverDrawer.tsx` & `/tutor` Route)

- **Shared Workspace (`ByokHomeworkSolverDrawer` + `/tutor`)**:
  - `ByokHomeworkSolverDrawer` supports `mode?: "drawer" | "page"` and an expandable drawer toggle (`isExpandedDrawer`) plus an "Open `/tutor` Studio" action when `onOpenFullPageTutor` is provided.
  - `apps/web/src/router.tsx` and `apps/web/src/AhademyAppShell.tsx` add `"tutor"` to `AhademyNavTab` and `/tutor` to the router tree.
- **Per-Question Scoped State & Persisted Thread Store (Thread & Draft Architecture)**:
  - Per-question thread and draft state architecture:
    - `BYOK_MODEL_SLUG_ALIASES_BY_PROVIDER`, `normalizeCustomByokModelSlug`, `validateCustomByokModelSlug`, `readCustomByokModelEntries` (bounded by `MAX_CUSTOM_BYOK_MODEL_COUNT = 32` and `MAX_CUSTOM_BYOK_MODEL_LENGTH = 256`), and `resolveSelectableByokModel` normalize model slugs, resolve aliases, reject built-in/duplicate custom slugs, support custom model removal with fallback to provider defaults, and handle `Enter`/`Escape` keyboard shortcuts.
    - Each item in the Session Question Queue (`TutorQueueQuestionItem`) owns its own isolated branded `TutorThreadId`, prompt, student attempt, `followUpDraft`, structured `ExamQuestion`, attachments, `ByokHomeworkBreakdown`, unlocked Socratic hint count (`unlockedHintCount`), solution reveal flag (`isSolutionRevealed`), follow-up chat transcript (`followUpMessages` formatted via `buildTutorFollowUpHistoryMessages`), and per-provider `modelSelectionByProvider` (`applyStickyModelSelectionToTutorThread`, `setTutorThreadModelSelection`).
    - Thread state and sticky model selections persist to `TUTOR_THREADS_STORAGE_KEY = "ahademy:tutor-threads:v1"` via `encodePersistedTutorThreadStore` and `decodePersistedTutorThreadStore` (validated by `PersistedTutorThreadStoreStorageSchema` with `TUTOR_THREADS_STORAGE_VERSION = 1`) using a 300ms debounced `localStorage` writer that flushes on both `beforeunload` and component unmount.
  - `<BackwardStepperDrill resetKey={...} tree={...} />` receives a deterministic `resetKey` scoped to the active queue item and breakdown.
