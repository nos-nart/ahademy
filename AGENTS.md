# Ahademy Agent Rules

## Enforcement Table

| Rule | Enforced by |
| --- | --- |
| Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution | `pnpm lint` via `oxlint` rule `import/extensions: ["error", "never"]` in `.oxlintrc.json` |
| Keep `@typeonce/effect-machine` planning callbacks pure, synchronous, and inline `.handle(...)` on single-use `Machine.make(...)` definitions | `pnpm lint` via `@typeonce/oxlint-plugin-effect-machine` rules in `.oxlintrc.json` |
| Render `BackwardStepperMachine` drills through `<BackwardStepperDrill resetKey={...} tree={...} />` in `apps/web/src/BackwardStepperDrill.tsx` so every instance resets on key changes and resolves `GoalNode` labels | `pnpm typecheck` via required `resetKey: string` on `BackwardStepperDrillProps` |
| Branch over `ExamQuestion` variants through `matchExamQuestion(question, { MultipleChoiceQuestion, TrueFalseClusterQuestion, ShortResponseQuestion })` from `@ahademy/domain` | `pnpm typecheck` via `ExamQuestionMatcher<R>` in `packages/domain/src/exam-scoring.ts` |
| Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy strict optional property types | `pnpm typecheck` via `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true` in `packages/config/tsconfig.base.json` |

## Effect v4 Conventions

- Effect is pinned to `4.0.5`.
- Import RPC primitives from `"effect/rpc"`, reactivity atoms from `"effect/reactivity"`, and AI primitives (`LanguageModel`, `Chat`, `Prompt`, `Response`, `AiError`) from `"effect/ai"`.
- Define domain errors with `Schema.TaggedError<Self>()("Tag", { ... })` in `packages/domain/src/errors.ts`.
