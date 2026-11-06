# Ahademy Agent Rules

## Enforcement Table

| Rule | Enforced by |
| --- | --- |
| Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution and import Vite/Vitest APIs through `vite-plus` / `vite-plus/test` | `pnpm lint` (`vp lint`) via `import/extensions: ["error", "never"]` and `vite-plus/prefer-vite-plus-imports: "error"` in `vite.config.ts` |
| Keep `@typeonce/effect-machine` planning callbacks pure, synchronous, and inline `.handle(...)` on single-use `Machine.make(...)` definitions | `pnpm lint` (`vp lint`) via `@typeonce/oxlint-plugin-effect-machine` rules in `vite.config.ts` |
| Collocate server domain stores under `apps/server/src/domains/{admin,community,curriculum,exam,progress,storage}/`, allocate layer state inside `Layer.sync` / `Layer.effect` / `Layer.unwrap` returning `Service.of({ ... })`, and wrap public service operations in `Effect.fn("Service.operation")` | `pnpm typecheck` and `pnpm test` via `apps/server/test/*.test.ts` |
| Render `BackwardStepperMachine` drills through `<BackwardStepperDrill resetKey={...} tree={...} />` in `apps/web/src/BackwardStepperDrill.tsx` and `<ConceptReader resetKey={...} pack={...} />` in `apps/web/src/ConceptReader.tsx` so every instance resets local selection state on key changes | `pnpm typecheck` via required `resetKey: string` on `BackwardStepperDrillProps` and `ConceptReaderProps` |
| Branch over `ExamQuestion` variants through `matchExamQuestion(question, { MultipleChoiceQuestion, TrueFalseClusterQuestion, ShortResponseQuestion })` and share `QuestionAiCoachingRequest` from `@ahademy/domain` across exam and practice AI coaching triggers | `pnpm typecheck` via `ExamQuestionMatcher<R>` in `packages/domain/src/exam-scoring.ts` and `QuestionAiCoachingRequest` in `packages/domain/src/ai/byok-tutor.ts` |
| Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy strict optional property types | `pnpm typecheck` via `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true` in `packages/config/tsconfig.base.json` |
| Author all Vietnamese copy in `messages/vi.json` (compiled by `@inlang/paraglide-js` from `project.inlang/settings.json` into `src/paraglide/`), `STUDENT_TUTOR_BASE_SYSTEM_PROMPT` (`packages/domain/src/ai/byok-tutor.ts`), and `HIGH_SCHOOL_SEED_PACKS` (`packages/content-cli/src/seed-packs.ts`) with full Vietnamese diacritics (*Tiếng Việt có dấu*) paired with `messages/en.json` / `HIGH_SCHOOL_SEED_PACKS_EN`, and maintain 1:1 structural parity (`eli5Block`, `problemTypes`, `methods`, and 3-tier `practiceExercises` across `basic` / `intermediate` / `advanced`) | `pnpm test` via `apps/web/test/AhademyAppShell.test.tsx`, `packages/domain/test/byok-tutor.test.ts`, and `validateBilingualSeedPacks` in `packages/content-cli/test/validate-packs.test.ts` |
| Reset default Tailwind CSS v4 `border-color` to `var(--color-border)` inside `@layer base` in `packages/tailwind/src/theme.css` so `border` / `border-b` / `border-t` utilities never render as `currentColor` (black) | `pnpm test` via `packages/ui/test/theme.test.ts` |
| Format exam paper subject headers through `formatSubjectPaperHeader(subject)` / `SUBJECT_VI_LABELS[subject]` from `@ahademy/domain`, derive deterministic content-addressed `ExamId`s via `computeDeterministicExamId`, and keep `data-slot="exam-paper-sheet"` free of pre-highlighted answer badges | `pnpm test` via `packages/domain/test/docx-exam-parser.test.ts` and `apps/web/test/AhademyAppShell.test.tsx` |
| Enforce route-level authorization in `apps/web/src/router.tsx` via `createRootRouteWithContext<AhademyRouterContext>()`, `beforeLoad: enforceAdminRouteBeforeLoad` + `throw redirect({ to: "/", search: { adminDenied, redirect } })` on `adminRoute`, and register `AhademyRouter` in `declare module "@tanstack/react-router"` rather than relying solely on component-render checks | `pnpm typecheck` and `pnpm test` via `apps/web/test/AhademyAppShell.test.tsx` |

## Effect v4 Conventions

- Effect is pinned to `4.1.2`.
- Import RPC primitives from `"effect/rpc"`, reactivity atoms from `"effect/reactivity"`, and AI primitives (`LanguageModel`, `Chat`, `Prompt`, `Response`, `AiError`) from `"effect/ai"`.
- Define domain errors with `Schema.TaggedError<Self>()("Tag", { ... })` in `packages/domain/src/errors.ts`.
