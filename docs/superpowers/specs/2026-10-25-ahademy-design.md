# About the Ahademy architecture and product design

Ahademy is a free web platform for Vietnamese students from primary school to university, launching first with High School Math, Physics, and Chemistry content. The platform solves three problems in Vietnamese STEM education: students memorize formulas without knowing their real-world purpose, classroom explanations lack everyday analogies, and teachers write forward calculations on the board without showing the backward reasoning that discovered those steps.

To keep server operating costs at zero for a solo maintainer, Ahademy never runs paid server-side AI inference on user requests. All core lessons, analogies, real-world phenomena, and backward decision trees are generated offline through a developer CLI, validated with Effect v4 Schemas, and served from Cloudflare R2 edge cache. Dynamic relational state such as user accounts, exam attempts, concept mastery history, leaderboards, and forum threads lives in PlanetScale accessed through Cloudflare Hyperdrive.

## Workspace layout and toolchain

The monorepo uses `pnpm` workspaces and `vite-plus` task orchestration across nine packages:

* `packages/domain`: Pure Effect v4 schemas, branded identifiers, `RpcGroup` contracts, Vietnamese exam scoring functions, and `@typeonce/effect-machine` statecharts.
* `packages/env`: Shared environment schemas and Effect `Context.Service` layers backed by Varlock `.env.schema` files and `@varlock/vite-integration`.
* `packages/auth`: Reusable authentication module wrapping `better-auth` and `better-auth-harmony` for email normalization and disposable email blocking.
* `packages/tailwind`: Shared Tailwind CSS v4 theme tokens, OKLCH light and dark variables, and `shadcn` stylesheet imports.
* `packages/ui`: Shared `@base-ui/react` and `shadcn` UI primitives (`Button`, `Card`, `Badge`) consumed by `apps/web`.
* `packages/database`: PlanetScale SQL schema, migrations, and Effect SQL repositories connected through Cloudflare Hyperdrive.
* `packages/content-cli`: Local developer CLI that generates, validates, and publishes `ConceptPack` and `MockExam` JSON files to R2 and indexes their metadata in PlanetScale.
* `apps/server`: Cloudflare Worker hosting `@ahademy/auth`, `@ahademy/env`, the Effect v4 `RpcServer` endpoint, and R2 content pack readers.
* `apps/web`: TanStack Router and React 19 single-page application consuming `@ahademy/ui`, `@ahademy/tailwind`, `@ahademy/env`, `@effect/atom-react`, and `@typeonce/effect-machine-react`.

All packages share one compiler and linter configuration:

* Typechecking runs `@effect/tsgo` for native Go-based TypeScript verification with Effect language service diagnostics.
* Linting runs `vp lint` powered by `oxlint` and `@typeonce/oxlint-plugin-effect-machine`.
* Formatting runs `vp fmt` powered by `oxfmt`.
* Testing runs `vp test` powered by `@effect/vitest`.

## Domain model and branded schemas

`packages/domain` owns every shared data structure. Every entity identifier uses a branded Effect Schema primitive so the compiler rejects mismatched identifiers at build time:

```ts
import { Schema } from "effect"

export const ConceptId = Schema.String.pipe(Schema.brand("ConceptId"))
export type ConceptId = typeof ConceptId.Type

export const QuestionId = Schema.String.pipe(Schema.brand("QuestionId"))
export type QuestionId = typeof QuestionId.Type

export const ExamId = Schema.String.pipe(Schema.brand("ExamId"))
export type ExamId = typeof ExamId.Type

export const ExamAttemptId = Schema.String.pipe(Schema.brand("ExamAttemptId"))
export type ExamAttemptId = typeof ExamAttemptId.Type

export const ThreadId = Schema.String.pipe(Schema.brand("ThreadId"))
export type ThreadId = typeof ThreadId.Type

export const UserId = Schema.String.pipe(Schema.brand("UserId"))
export type UserId = typeof UserId.Type
```

The curriculum hierarchy supports all four Vietnamese education stages from day one:

* `EducationStage`: `"primary" | "middle" | "high_school" | "university"`.
* `GradeOrTrack`: Grade 1 through Grade 12, or a university subject track.
* `Subject`: `"math" | "physics" | "chemistry"` with room for expansion.
* `Topic`: A curriculum chapter within a `Subject`.
* `Concept`: An atomic lesson within a `Topic`.

Each `ConceptPack` stored in Cloudflare R2 contains four structured sections rendered on a single scrollable page:

1. `RealWorldHook`: Explains a real machine or phenomenon, such as how GPS satellites correct clock drift or how microwaves heat water molecules, before showing any equation.
2. `AnalogyBlock`: Explains the core mechanism in plain Vietnamese using an everyday mental model.
3. `BackwardTree`: A directed acyclic graph of `GoalNode`, `FormulaOrRuleNode`, and `GivenFactNode` items.
4. `ForwardExecution`: An ordered array of calculation steps that inverts the completed `BackwardTree` into the top-to-bottom format required on Vietnamese school exams.

## Statecharts with `@typeonce/effect-machine`

Two core workflows run as deterministic statecharts using `@typeonce/effect-machine` and render in React via `@typeonce/effect-machine-react`.

### Backward stepper machine

`BackwardStepperMachine` guides the student from the problem's final goal back to the given facts:

```ts
import { Machine } from "@typeonce/effect-machine"

export const StepperState = Machine.state({
	states: {
		ViewingGoal: {},
		SelectingPrerequisite: {},
		RevealingHint: {},
		BackwardComplete: {},
		ForwardCalculation: {}
	}
})

export const StepperEvents = Machine.events({
	StartStepping: {},
	SelectCandidateRule: {},
	DismissHint: {},
	FlipToForward: {},
	ResetTree: {}
})
```

When the student enters `SelectingPrerequisite`, the UI presents the active target variable and asks which formula or condition produces that variable. Selecting a distractor rule transitions to `RevealingHint`, which explains why that rule does not apply. Selecting the valid `FormulaOrRuleNode` expands its required inputs. When all open branches resolve to `GivenFactNode` leaves, the machine transitions to `BackwardComplete` and unlocks `ForwardCalculation`.

### Timed mock exam machine

`ExamSimulatorMachine` manages timed examination runs and post-exam review:

* States: `Lobby`, `InProgress`, `SyncingCheckpoint`, `Submitting`, `Completed`, and `ReviewingWrongAnswers`.
* Events: `StartExam`, `AnswerQuestion`, `FlagQuestion`, `TickTimer`, `CheckpointSynced`, `SubmitExam`, and `InspectQuestion`.

`packages/domain` models all three official THPT Quoc Gia question types as a discriminated union:

1. `MultipleChoiceQuestion`: Four options where choosing the single correct key awards full question points.
2. `TrueFalseClusterQuestion`: One stem with four statements `a`, `b`, `c`, and `d`. A pure function scores each cluster. One correct statement awards 0.1 points, two correct statements award 0.25 points, three correct statements award 0.5 points, and four correct statements award 1.0 point.
3. `ShortResponseQuestion`: Numerical string input normalized by trimming whitespace, unifying comma and period decimal separators, and comparing within tolerance.

When a student selects a missed item inside `ReviewingWrongAnswers`, the UI mounts a child `BackwardStepperMachine` for that question's `BackwardTree` and records the missed `ConceptId` in `ConceptMastery`.

## Reactive RPC contract with Effect v4 `AtomRpc`

`packages/domain` defines four `RpcGroup` modules using `effect/unstable/rpc`:

* `CurriculumRpcs`: `ListStages`, `ListTopicsByGrade`, `GetConceptPack`, and `SearchConcepts`.
* `ExamRpcs`: `ListMockExams`, `StartExamAttempt`, `SaveExamCheckpoint`, `SubmitExamAttempt`, and `GetExamAttemptReview`.
* `ProgressRpcs`: `GetStudentProgressSummary`, `ListConceptMastery`, and `GetLeaderboard`.
* `CommunityRpcs`: `ListThreads`, `CreateThread`, `ReplyToThread`, `SubmitCommunityAnalogy`, and `CastHelpfulVote`.

`apps/web` connects these RPC groups to reactive atoms using `AtomRpc.Service` from `effect/unstable/reactivity/AtomRpc`:

* Query atoms fetch curriculum lists, exam reviews, leaderboards, and forum threads with declarative `reactivityKeys` and `timeToLive` settings.
* Mutation atoms submit exam attempts, analogies, and upvotes, automatically invalidating keys such as `["leaderboard", examId]`, `["progress", userId]`, and `["threads", conceptId]`.

## Storage split across Cloudflare R2 and PlanetScale

### Cloudflare R2 content packs

Immutable content lives in R2 under deterministic keys:

* `concepts/{conceptId}/v{version}.json` stores the validated `ConceptPack`.
* `exams/{examId}/v{version}.json` stores the validated `MockExam` question payload.
* `assets/{hash}.{ext}` stores SVG and WebP diagrams referenced by concepts and exams.

The Cloudflare Worker reads R2 objects through the Worker Cache API with immutable cache headers so repeat views across students cost zero database reads.

### PlanetScale relational tables via Hyperdrive

`packages/database` manages nine relational tables accessed through Cloudflare Hyperdrive:

1. `users`, `sessions`, `accounts`, and `verifications`: Managed by `better-auth`.
2. `concepts_index`: Stores `concept_id`, `stage`, `grade_or_track`, `subject`, `topic_slug`, `title`, `r2_key`, and `version`.
3. `exams_index`: Stores `exam_id`, `stage`, `grade_or_track`, `subject`, `exam_category`, `duration_seconds`, `r2_key`, and `version`.
4. `exam_attempts`: Stores `attempt_id`, `user_id`, `exam_id`, `started_at`, `submitted_at`, `score_total`, and `answers_json`.
5. `concept_mastery`: Stores `user_id`, `concept_id`, `attempts_count`, `correct_count`, `last_failed_node_id`, and `updated_at`.
6. `threads`: Unified discussion table with `thread_id`, `author_id`, `category`, nullable `concept_id`, nullable `question_id`, `title`, `body_markdown`, and `created_at`.
7. `thread_replies`: Stores `reply_id`, `thread_id`, `author_id`, `analogy_markdown`, `backward_hint_markdown`, `helpful_count`, and `created_at`.
8. `community_analogies`: Stores `analogy_id`, `concept_id`, `author_id`, `body_markdown`, `helpful_count`, `status`, and `created_at`.
9. `helpful_votes`: Stores composite key `voter_id`, `target_type`, and `target_id` to prevent duplicate votes and compute the Top Explainer leaderboard.

## Authentication with Better Auth and Harmony

`apps/server` configures `better-auth` with the `better-auth-harmony` plugin:

* Email normalization canonicalizes Gmail dots, plus-address tags, and casing before account creation or sign-in.
* Disposable email blocking rejects throwaway mail providers at registration so leaderboard rankings and helpful-vote counts resist spam accounts.
* Session validation runs as an Effect RPC middleware layer that provides `CurrentUser` to protected mutations while keeping concept reading, exam browsing, and thread reading public.

## Zero-cost AI boundaries

### Offline developer CLI in `packages/content-cli`

To seed High School Math, Physics, and Chemistry content without runtime AI costs, `packages/content-cli` provides three commands:

1. `vp run content:generate --subject chemistry --grade 10 --topic "oxi-hoa-khu"`: Prompts a local model or developer API key to draft a `ConceptPack` with Vietnamese `RealWorldHook`, `AnalogyBlock`, `BackwardTree`, and `ForwardExecution`.
2. `vp run content:validate`: Parses every local JSON pack against the `packages/domain` Effect Schemas and verifies that every `BackwardTree` forms a valid directed acyclic graph whose leaves are all `GivenFactNode` items.
3. `vp run content:publish`: Uploads changed JSON packs to Cloudflare R2 and upserts index rows in PlanetScale.

### Optional client-side Bring-Your-Own-Key solver

When a student wants a backward breakdown for a custom homework question that is not in the library, the browser offers an optional Bring-Your-Own-Key drawer:

1. The student pastes their own free Google AI Studio Gemini API key, which stays in browser `localStorage` and is never sent to the Ahademy Worker.
2. The browser sends the homework prompt directly to the Gemini API with a structured JSON schema prompt requesting a `RealWorldHook`, an `AnalogyBlock`, and a `BackwardTree`.
3. The browser parses the response using `Schema.decodeUnknownEffect(ConceptPack)` at the client boundary and mounts `BackwardStepperMachine` directly in memory.
4. If the student clicks **Share with community**, the validated explanation is submitted through `SubmitCommunityAnalogy` RPC so future students can read it for free.

## Error handling and testing contract

All expected domain failures extend `Schema.TaggedErrorClass` in `packages/domain`:

* `ConceptNotFoundError`: Returned when a `ConceptId` does not exist in `concepts_index` or R2.
* `InvalidBackwardGraphError`: Returned by `packages/content-cli` or client BYOK validation when a `BackwardTree` contains cycles, orphan nodes, or missing `GivenFactNode` leaves.
* `ExamTimeExpiredError`: Returned when a submission arrives past `started_at + duration_seconds` plus a 30-second network grace window.
* `DuplicateVoteError`: Returned when a student votes twice on the same `CommunityAnalogy` or `Thread` reply.
* `UnauthorizedError`: Returned by the RPC auth middleware when a guest invokes a protected mutation.

Every phase ships with automated tests run by `vp test`:

* Pure domain tests verify THPT Quoc Gia three-part exam scoring and `BackwardTree` graph validation.
* Statechart tests drive `BackwardStepperMachine` and `ExamSimulatorMachine` through valid and invalid event sequences and assert state snapshots.
* RPC contract tests execute `CurriculumRpcs`, `ExamRpcs`, `ProgressRpcs`, and `CommunityRpcs` against an in-memory SQL and R2 test layer.

## Phased delivery roadmap

1. **Phase 1, Foundation, Auth, Curriculum Schema, and Backward-Thinking Concept Reader**:
   * Set up the monorepo with `vite-plus`, `@effect/tsgo`, `oxlint`, `oxfmt`, and the five workspace packages.
   * Implement `packages/domain` schemas, `BackwardStepperMachine`, and `CurriculumRpcs`.
   * Set up `better-auth` with `better-auth-harmony` and the PlanetScale plus R2 bindings in `apps/server`.
   * Build the four-stage Concept Reader UI in `apps/web` and the offline generator in `packages/content-cli`.
2. **Phase 2, Timed Mock Exam Engine and Progress History**:
   * Implement `ExamSimulatorMachine`, THPT Quoc Gia three-part question schemas, and pure scoring functions.
   * Build `ExamRpcs` and `ProgressRpcs` backed by `exam_attempts` and `concept_mastery` tables.
   * Build the Timed Exam UI, post-exam Backward Review integration, and student progress dashboard.
3. **Phase 3, Community Forum, Upvotes, Leaderboards, and BYOK Solver**:
   * Implement `CommunityRpcs`, unified `threads`, `community_analogies`, and `helpful_votes` tables.
   * Build inline concept and question discussions, the general forum board, Exam Score and Top Explainer leaderboards, and the browser-only BYOK solver drawer.
