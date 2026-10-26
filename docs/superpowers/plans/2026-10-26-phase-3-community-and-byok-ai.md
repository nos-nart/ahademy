# Phase 3 Community Forum, Upvotes, Leaderboards, and `effect/ai` BYOK Homework Solver Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox `- [ ]` syntax for tracking.

**Goal:** Implement `CommunityRpcs` for unified concept and exam question discussions, community analogies, composite-key helpful votes, and the Top Explainer leaderboard, alongside the client-side Bring-Your-Own-Key homework solver built on Effect v4 `effect/ai` with a pre-built Vietnamese backward-reasoning student base prompt.

**Architecture:** `packages/domain` defines `ReplyId`, `CommunityAnalogyId`, community and BYOK domain errors, `CommunityRpcs` contracts, and `ai/byok-tutor.ts` powered by `"effect/ai"` (`LanguageModel`, `Chat`, `Prompt`, `Response`, `AiError`). `ai/byok-tutor.ts` constructs the student base prompt using `writing-great-skills` principles (leading words, positive target framing, and automatic `ConceptPack` or `ExamQuestion` context injection), validates generated `BackwardTree` graphs and STEM blocks at the boundary, and provides a browser-friendly Gemini `LanguageModel` layer that keeps student API keys in browser storage. `apps/server` implements `CommunityStore` and `CommunityRpcHandlersLive` enforcing duplicate-vote protection and banned-user checks. `apps/web` renders `<CommunityForum>` and `<ByokHomeworkSolverDrawer>` using `@ahademy/ui` `nos-ui` components and `<BackwardStepperDrill>`.

**Tech Stack:** TypeScript, Effect v4 `effect@4.0.5`, `"effect/ai"`, `"effect/rpc"`, `@typeonce/effect-machine`, `@typeonce/effect-machine-react`, React 19, `@ahademy/ui` `nos-ui`, and `@effect/vitest`.

## Global Constraints

- Effect version is `4.0.5` across all packages. Import AI primitives (`LanguageModel`, `Chat`, `Prompt`, `Response`, `AiError`) from `"effect/ai"` and RPC primitives from `"effect/rpc"`.
- Relative imports across all TypeScript files omit `.js` extensions to satisfy `oxlint` `import/extensions: ["error", "never"]`.
- Every `BackwardStepperMachine` UI instance in `@ahademy/web` renders through `<BackwardStepperDrill resetKey={...} tree={...} />` from `apps/web/src/BackwardStepperDrill.tsx`.
- Every `ExamQuestion` branch uses `matchExamQuestion(question, { MultipleChoiceQuestion, TrueFalseClusterQuestion, ShortResponseQuestion })` from `@ahademy/domain`.
- Student Gemini API keys stay strictly on the client (`localStorage` or in-memory state) and are never sent to `@ahademy/server`.
- Voting twice with the same composite key `(voterId, targetType, targetId)` fails with `DuplicateVoteError`.

---

### Task 1: `CommunityRpcs`, Branded IDs, and Domain Errors (`packages/domain`)

**Files:**
- Modify: `packages/domain/src/ids.ts`
- Modify: `packages/domain/src/errors.ts`
- Create: `packages/domain/src/rpc/community-rpcs.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/community-rpcs.test.ts`

**Interfaces:**
- Consumes: `ConceptId`, `QuestionId`, `ThreadId`, `UserId` from `packages/domain/src/ids.ts`; `InvalidStemBlockError`, `UnauthorizedError`, `UserBannedError` from `packages/domain/src/errors.ts`
- Produces:
  - `ReplyId`, `CommunityAnalogyId` in `packages/domain/src/ids.ts`
  - `DuplicateVoteError`, `ThreadNotFoundError`, `CommunityAnalogyNotFoundError`, `MissingByokApiKeyError` in `packages/domain/src/errors.ts`
  - `ThreadCategory`, `ForumThread`, `ThreadReply`, `ThreadWithReplies`, `CommunityAnalogyStatus`, `CommunityAnalogyRecord`, `HelpfulVoteTargetType`, `HelpfulVoteResult`, `TopExplainerEntry`, `ListThreadsRpc`, `CreateThreadRpc`, `ReplyToThreadRpc`, `ListCommunityAnalogiesRpc`, `SubmitCommunityAnalogyRpc`, `CastHelpfulVoteRpc`, `GetTopExplainersLeaderboardRpc`, `CommunityRpcs` in `packages/domain/src/rpc/community-rpcs.ts`

- [x] **Step 1: Write the failing test in `packages/domain/test/community-rpcs.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	CommunityAnalogyId,
	CommunityAnalogyRecord,
	CommunityRpcs,
	ConceptId,
	DuplicateVoteError,
	ForumThread,
	HelpfulVoteResult,
	MissingByokApiKeyError,
	QuestionId,
	ReplyId,
	ThreadId,
	ThreadReply,
	TopExplainerEntry,
	UserId
} from "../src/index"

describe("CommunityRpcs and Phase 3 domain schemas", () => {
	it("registers all 7 community RPC procedures in CommunityRpcs", () => {
		expect(CommunityRpcs.requests.has("ListThreads")).toBe(true)
		expect(CommunityRpcs.requests.has("CreateThread")).toBe(true)
		expect(CommunityRpcs.requests.has("ReplyToThread")).toBe(true)
		expect(CommunityRpcs.requests.has("ListCommunityAnalogies")).toBe(true)
		expect(CommunityRpcs.requests.has("SubmitCommunityAnalogy")).toBe(true)
		expect(CommunityRpcs.requests.has("CastHelpfulVote")).toBe(true)
		expect(CommunityRpcs.requests.has("GetTopExplainersLeaderboard")).toBe(true)
	})

	it.effect("decodes ForumThread, ThreadReply, CommunityAnalogyRecord, HelpfulVoteResult, and TopExplainerEntry", () =>
		Effect.gen(function*() {
			const thread = yield* Schema.decodeUnknownEffect(ForumThread)({
				threadId: ThreadId.makeUnsafe("th-1"),
				authorId: UserId.makeUnsafe("u-1"),
				category: "concept_question",
				conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
				title: "Tai sao gia toc roi tu do khong phu thuoc khoi luong?",
				bodyMarkdown: "Em thay vat nang roi nhanh hon to giay.",
				replyCount: 1,
				isHidden: false,
				createdAtEpochMs: 1_700_000_000_000
			})
			expect(thread.category).toBe("concept_question")

			const reply = yield* Schema.decodeUnknownEffect(ThreadReply)({
				replyId: ReplyId.makeUnsafe("rep-1"),
				threadId: ThreadId.makeUnsafe("th-1"),
				authorId: UserId.makeUnsafe("u-2"),
				analogyMarkdown: "Nhu hai vien bi cung tha trong ong hut chan khong.",
				backwardHintMarkdown: "Xet $F_{hd} = m \\cdot g \\Rightarrow a = F_{hd} / m = g$.",
				helpfulCount: 3,
				createdAtEpochMs: 1_700_000_010_000
			})
			expect(reply.helpfulCount).toBe(3)

			const analogy = yield* Schema.decodeUnknownEffect(CommunityAnalogyRecord)({
				analogyId: CommunityAnalogyId.makeUnsafe("ana-1"),
				conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
				authorId: UserId.makeUnsafe("u-2"),
				title: "Ong chan khong Newton",
				bodyMarkdown: "Khi hut het khong khi, long vu va vien bi cham day cung luc.",
				helpfulCount: 5,
				status: "approved",
				createdAtEpochMs: 1_700_000_020_000
			})
			expect(analogy.status).toBe("approved")

			const vote = yield* Schema.decodeUnknownEffect(HelpfulVoteResult)({
				voterId: UserId.makeUnsafe("u-1"),
				targetType: "thread_reply",
				targetId: "rep-1",
				updatedHelpfulCount: 4
			})
			expect(vote.updatedHelpfulCount).toBe(4)

			const explainer = yield* Schema.decodeUnknownEffect(TopExplainerEntry)({
				rank: 1,
				userId: UserId.makeUnsafe("u-2"),
				totalHelpfulVotes: 8,
				approvedAnalogyCount: 1,
				replyCount: 1
			})
			expect(explainer.rank).toBe(1)

			const dupErr = new DuplicateVoteError({
				voterId: UserId.makeUnsafe("u-1"),
				targetType: "thread_reply",
				targetId: "rep-1"
			})
			expect(dupErr._tag).toBe("DuplicateVoteError")

			const keyErr = new MissingByokApiKeyError({
				message: "Vui long nhap Gemini API key"
			})
			expect(keyErr._tag).toBe("MissingByokApiKeyError")

			const qId = QuestionId.makeUnsafe("q-1")
			expect(String(qId)).toBe("q-1")
		})
	)
})
```

- [x] **Step 2: Run the test to verify it fails**

Run: `pnpm --filter @ahademy/domain test test/community-rpcs.test.ts`
Expected: FAIL because `CommunityRpcs`, `ReplyId`, `CommunityAnalogyId`, `DuplicateVoteError`, and `MissingByokApiKeyError` are not exported yet.

- [x] **Step 3: Add `ReplyId` and `CommunityAnalogyId` to `packages/domain/src/ids.ts` and new errors to `packages/domain/src/errors.ts`**

Append to `packages/domain/src/ids.ts`:

```ts
export const ReplyId = Schema.String.pipe(Schema.brand("ReplyId"))
export type ReplyId = typeof ReplyId.Type

export const CommunityAnalogyId = Schema.String.pipe(
	Schema.brand("CommunityAnalogyId")
)
export type CommunityAnalogyId = typeof CommunityAnalogyId.Type
```

Update imports in `packages/domain/src/errors.ts` to include `CommunityAnalogyId`, `ThreadId` and append:

```ts
export class DuplicateVoteError extends Schema.TaggedError<DuplicateVoteError>()(
	"DuplicateVoteError",
	{
		voterId: UserId,
		targetType: Schema.Literals(["thread_reply", "community_analogy"]),
		targetId: Schema.String
	}
) {}

export class ThreadNotFoundError extends Schema.TaggedError<ThreadNotFoundError>()(
	"ThreadNotFoundError",
	{
		threadId: ThreadId
	}
) {}

export class CommunityAnalogyNotFoundError extends Schema.TaggedError<CommunityAnalogyNotFoundError>()(
	"CommunityAnalogyNotFoundError",
	{
		analogyId: CommunityAnalogyId
	}
) {}

export class MissingByokApiKeyError extends Schema.TaggedError<MissingByokApiKeyError>()(
	"MissingByokApiKeyError",
	{
		message: Schema.String
	}
) {}
```

- [x] **Step 4: Create `packages/domain/src/rpc/community-rpcs.ts` and export it in `packages/domain/src/index.ts` and `packages/domain/package.json`**

Create `packages/domain/src/rpc/community-rpcs.ts`:

```ts
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	CommunityAnalogyNotFoundError,
	DuplicateVoteError,
	InvalidStemBlockError,
	ThreadNotFoundError,
	UnauthorizedError,
	UserBannedError
} from "../errors"
import {
	CommunityAnalogyId,
	ConceptId,
	QuestionId,
	ReplyId,
	ThreadId,
	UserId
} from "../ids"

export const ThreadCategory = Schema.Literals([
	"concept_question",
	"exam_question",
	"general"
])
export type ThreadCategory = typeof ThreadCategory.Type

export const ForumThread = Schema.Struct({
	threadId: ThreadId,
	authorId: UserId,
	category: ThreadCategory,
	conceptId: Schema.optional(ConceptId),
	questionId: Schema.optional(QuestionId),
	title: Schema.NonEmptyString,
	bodyMarkdown: Schema.NonEmptyString,
	replyCount: Schema.Int,
	isHidden: Schema.Boolean,
	createdAtEpochMs: Schema.Int
})
export type ForumThread = typeof ForumThread.Type

export const ThreadReply = Schema.Struct({
	replyId: ReplyId,
	threadId: ThreadId,
	authorId: UserId,
	analogyMarkdown: Schema.NonEmptyString,
	backwardHintMarkdown: Schema.NonEmptyString,
	helpfulCount: Schema.Int,
	createdAtEpochMs: Schema.Int
})
export type ThreadReply = typeof ThreadReply.Type

export const ThreadWithReplies = Schema.Struct({
	thread: ForumThread,
	replies: Schema.Array(ThreadReply)
})
export type ThreadWithReplies = typeof ThreadWithReplies.Type

export const CommunityAnalogyStatus = Schema.Literals([
	"pending",
	"approved",
	"hidden"
])
export type CommunityAnalogyStatus = typeof CommunityAnalogyStatus.Type

export const CommunityAnalogyRecord = Schema.Struct({
	analogyId: CommunityAnalogyId,
	conceptId: ConceptId,
	authorId: UserId,
	title: Schema.NonEmptyString,
	bodyMarkdown: Schema.NonEmptyString,
	helpfulCount: Schema.Int,
	status: CommunityAnalogyStatus,
	createdAtEpochMs: Schema.Int
})
export type CommunityAnalogyRecord = typeof CommunityAnalogyRecord.Type

export const HelpfulVoteTargetType = Schema.Literals([
	"thread_reply",
	"community_analogy"
])
export type HelpfulVoteTargetType = typeof HelpfulVoteTargetType.Type

export const HelpfulVoteResult = Schema.Struct({
	voterId: UserId,
	targetType: HelpfulVoteTargetType,
	targetId: Schema.NonEmptyString,
	updatedHelpfulCount: Schema.Int
})
export type HelpfulVoteResult = typeof HelpfulVoteResult.Type

export const TopExplainerEntry = Schema.Struct({
	rank: Schema.Int,
	userId: UserId,
	totalHelpfulVotes: Schema.Int,
	approvedAnalogyCount: Schema.Int,
	replyCount: Schema.Int
})
export type TopExplainerEntry = typeof TopExplainerEntry.Type

export const ListThreadsRpc = Rpc.make("ListThreads", {
	payload: {
		category: Schema.optional(ThreadCategory),
		conceptId: Schema.optional(ConceptId),
		questionId: Schema.optional(QuestionId)
	},
	success: Schema.Array(ThreadWithReplies)
})

export const CreateThreadRpc = Rpc.make("CreateThread", {
	payload: {
		authorId: UserId,
		category: ThreadCategory,
		conceptId: Schema.optional(ConceptId),
		questionId: Schema.optional(QuestionId),
		title: Schema.NonEmptyString,
		bodyMarkdown: Schema.NonEmptyString,
		createdAtEpochMs: Schema.Int
	},
	success: ForumThread,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const ReplyToThreadRpc = Rpc.make("ReplyToThread", {
	payload: {
		threadId: ThreadId,
		authorId: UserId,
		analogyMarkdown: Schema.NonEmptyString,
		backwardHintMarkdown: Schema.NonEmptyString,
		createdAtEpochMs: Schema.Int
	},
	success: ThreadReply,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		ThreadNotFoundError,
		InvalidStemBlockError
	])
})

export const ListCommunityAnalogiesRpc = Rpc.make("ListCommunityAnalogies", {
	payload: {
		conceptId: ConceptId
	},
	success: Schema.Array(CommunityAnalogyRecord)
})

export const SubmitCommunityAnalogyRpc = Rpc.make("SubmitCommunityAnalogy", {
	payload: {
		conceptId: ConceptId,
		authorId: UserId,
		title: Schema.NonEmptyString,
		bodyMarkdown: Schema.NonEmptyString,
		createdAtEpochMs: Schema.Int
	},
	success: CommunityAnalogyRecord,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const CastHelpfulVoteRpc = Rpc.make("CastHelpfulVote", {
	payload: {
		voterId: UserId,
		targetType: HelpfulVoteTargetType,
		targetId: Schema.NonEmptyString
	},
	success: HelpfulVoteResult,
	error: Schema.Union([
		UnauthorizedError,
		UserBannedError,
		DuplicateVoteError,
		ThreadNotFoundError,
		CommunityAnalogyNotFoundError
	])
})

export const GetTopExplainersLeaderboardRpc = Rpc.make(
	"GetTopExplainersLeaderboard",
	{
		payload: {
			limit: Schema.optional(Schema.Int)
		},
		success: Schema.Array(TopExplainerEntry)
	}
)

export const CommunityRpcs = RpcGroup.make(
	ListThreadsRpc,
	CreateThreadRpc,
	ReplyToThreadRpc,
	ListCommunityAnalogiesRpc,
	SubmitCommunityAnalogyRpc,
	CastHelpfulVoteRpc,
	GetTopExplainersLeaderboardRpc
)
```

Export `./rpc/community-rpcs` in `packages/domain/src/index.ts` and `packages/domain/package.json`.

- [x] **Step 5: Run tests, typecheck, and lint, then commit**

Run: `pnpm --filter @ahademy/domain test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

```bash
git add packages/domain/src/ids.ts packages/domain/src/errors.ts packages/domain/src/rpc/community-rpcs.ts packages/domain/src/index.ts packages/domain/package.json packages/domain/test/community-rpcs.test.ts
git commit -m "Add CommunityRpcs contracts, branded IDs, and community domain errors"
```

---

### Task 2: `effect/ai` Student Base Prompt and BYOK Homework Tutor (`packages/domain/src/ai/byok-tutor.ts`)

**Files:**
- Create: `packages/domain/src/ai/byok-tutor.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/byok-tutor.test.ts`

**Interfaces:**
- Consumes: `LanguageModel`, `Chat`, `Prompt`, `Response`, `AiError` from `"effect/ai"`; `ConceptPack`, `RealWorldHook`, `AnalogyBlock`, `BackwardTree`, `ForwardExecution`, `validateBackwardTree` from `packages/domain/src/curriculum.ts`; `ExamQuestion`, `matchExamQuestion` from `packages/domain/src/exam-scoring.ts`; `validateMarkdownStemBlocks` from `packages/domain/src/stem-blocks.ts`; `InvalidBackwardGraphError`, `InvalidStemBlockError`, `MissingByokApiKeyError` from `packages/domain/src/errors.ts`
- Produces:
  - `StudentTutorContext`, `ByokHomeworkBreakdown`, `STUDENT_TUTOR_BASE_SYSTEM_PROMPT`, `formatCopyableStudentPrompt`, `makeStudentTutorPrompt`, `generateByokHomeworkBreakdown`, `askByokFollowUpQuestion`, `GeminiByokConfig`, `makeGeminiByokLanguageModelLayer` in `packages/domain/src/ai/byok-tutor.ts`

- [x] **Step 1: Write the failing test in `packages/domain/test/byok-tutor.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Stream } from "effect"
import { LanguageModel } from "effect/ai"
import {
	askByokFollowUpQuestion,
	BackwardNodeId,
	ConceptId,
	formatCopyableStudentPrompt,
	generateByokHomeworkBreakdown,
	makeGeminiByokLanguageModelLayer,
	makeStudentTutorPrompt,
	QuestionId,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT
} from "../src/index"

const sampleBreakdownJson = JSON.stringify({
	title: "Chuyen dong nem ngang",
	realWorldHook: {
		phenomenonQuestion: "Tai sao may bay cuu tro tha hang truoc khi bay qua diem dich?",
		explanationMarkdown: "Vat vua roi tu do theo phuong thang dung vua bay deu theo phuong ngang voi van toc $v_0$."
	},
	analogyBlock: {
		title: "Tha bong tren tau hoa dang chay",
		bodyMarkdown: "Nguoi tren tau thay bong roi thang dung, nguoi duoi dat thay quy dao parabol."
	},
	backwardTree: {
		goalNodeId: "n-goal-L",
		nodes: [
			{
				_tag: "GoalNode",
				nodeId: "n-goal-L",
				targetSymbol: "L",
				promptQuestion: "Tam bay xa L tinh bang cong thuc nao?",
				correctRuleNodeId: "n-rule-L",
				distractorRuleNodeIds: []
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: "n-rule-L",
				formulaLatex: "L = v_0 \\cdot \\sqrt{2h/g}",
				explanation: "Nhan van toc ngang voi thoi gian roi",
				requiredNodeIds: ["n-given-v0", "n-given-h"]
			},
			{
				_tag: "GivenFactNode",
				nodeId: "n-given-v0",
				factLabel: "Van toc ban dau",
				valueOrExpression: "v_0 = 20 m/s"
			},
			{
				_tag: "GivenFactNode",
				nodeId: "n-given-h",
				factLabel: "Do cao",
				valueOrExpression: "h = 45 m"
			}
		]
	},
	forwardExecution: {
		steps: [
			{
				stepNumber: 1,
				description: "Tinh thoi gian roi",
				latexExpression: "t = \\sqrt{2h/g} = 3\\text{ s}"
			},
			{
				stepNumber: 2,
				description: "Tinh tam bay xa",
				latexExpression: "L = v_0 \\cdot t = 60\\text{ m}"
			}
		],
		finalAnswerText: "60 m"
	}
})

describe("effect/ai Student Base Prompt and BYOK Homework Tutor", () => {
	it("builds a structured student prompt with leading words and active question context", () => {
		const copyable = formatCopyableStudentPrompt({
			studentQuestion: "May bay bay ngang o do cao 45m voi v0 = 20m/s, tinh tam xa L?",
			examQuestion: {
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe("q-nem-ngang"),
				promptMarkdown: "Tinh tam bay xa $L$ khi $h = 45\\text{ m}, v_0 = 20\\text{ m/s}$.",
				expectedNumericAnswer: 60,
				tolerance: 0.5,
				explanationMarkdown: "Ap dung $L = v_0 \\sqrt{2h/g}$."
			}
		})

		expect(copyable).toContain("Moc noi thuc te")
		expect(copyable).toContain("An du doi thuong")
		expect(copyable).toContain("Suy luan nguoc tu dich")
		expect(copyable).toContain("Trinh bay xuoi chuan thi")
		expect(copyable).toContain("q-nem-ngang")
		expect(STUDENT_TUTOR_BASE_SYSTEM_PROMPT).toContain("KaTeX")

		const prompt = makeStudentTutorPrompt({
			studentQuestion: "Giai thich vi sao t = sqrt(2h/g)?"
		})
		expect(prompt.content.length).toBe(2)
		expect(prompt.content[0]?.role).toBe("system")
		expect(prompt.content[1]?.role).toBe("user")
	})

	it.effect("generates and validates a ByokHomeworkBreakdown via effect/ai LanguageModel.generateObject", () =>
		Effect.gen(function*() {
			const FakeModelLayer = Layer.effect(
				LanguageModel.LanguageModel,
				LanguageModel.make({
					generateText: () =>
						Effect.succeed([
							{
								type: "text",
								text: sampleBreakdownJson
							}
						]),
					streamText: () => Stream.empty
				})
			)

			const breakdown = yield* generateByokHomeworkBreakdown({
				studentQuestion: "May bay bay ngang o do cao 45m voi v0 = 20m/s, tinh tam xa L?"
			}).pipe(Effect.provide(FakeModelLayer))

			expect(breakdown.title).toBe("Chuyen dong nem ngang")
			expect(breakdown.backwardTree.goalNodeId).toBe(
				BackwardNodeId.makeUnsafe("n-goal-L")
			)
			expect(breakdown.forwardExecution.finalAnswerText).toBe("60 m")

			const followUp = yield* askByokFollowUpQuestion({
				studentQuestion: "Neu tang gap doi v0 thi L thay doi the nao?",
				conceptId: ConceptId.makeUnsafe("phys-10-nem-ngang")
			}).pipe(
				Effect.provide(
					Layer.effect(
						LanguageModel.LanguageModel,
						LanguageModel.make({
							generateText: () =>
								Effect.succeed([
									{
										type: "text",
										text: "Khi $v_0$ tang gap doi va $h$ giu nguyen, tam bay xa $L = v_0 \\cdot t$ cung tang gap doi."
									}
								]),
							streamText: () => Stream.empty
						})
					)
				)
			)

			expect(followUp).toContain("tang gap doi")
		})
	)

	it.effect("executes makeGeminiByokLanguageModelLayer with custom fetch transport and rejects blank API keys", () =>
		Effect.gen(function*() {
			let capturedUrl = ""
			const customLayer = makeGeminiByokLanguageModelLayer({
				apiKey: "test-gemini-key-123",
				model: "gemini-2.5-flash",
				fetchFn: async (url) => {
					capturedUrl = String(url)
					return new Response(
						JSON.stringify({
							candidates: [
								{
									content: {
										parts: [{ text: sampleBreakdownJson }]
									}
								}
							]
						}),
						{ status: 200, headers: { "Content-Type": "application/json" } }
					)
				}
			})

			const breakdown = yield* generateByokHomeworkBreakdown({
				studentQuestion: "Tinh tam bay xa L"
			}).pipe(Effect.provide(customLayer))

			expect(capturedUrl).toContain("gemini-2.5-flash:generateContent")
			expect(capturedUrl).toContain("key=test-gemini-key-123")
			expect(breakdown.title).toBe("Chuyen dong nem ngang")
		})
	)
})
```

- [x] **Step 2: Run the test to verify it fails**

Run: `pnpm --filter @ahademy/domain test test/byok-tutor.test.ts`
Expected: FAIL because `packages/domain/src/ai/byok-tutor.ts` does not exist yet.

- [x] **Step 3: Create `packages/domain/src/ai/byok-tutor.ts` and export it in `packages/domain/src/index.ts` and `packages/domain/package.json`**

Create `packages/domain/src/ai/byok-tutor.ts`:

```ts
import { Effect, Layer, Schema, Stream } from "effect"
import { AiError, Chat, LanguageModel, Prompt } from "effect/ai"
import {
	AnalogyBlock,
	BackwardTree,
	type ConceptPack,
	ForwardExecution,
	RealWorldHook,
	validateBackwardTree
} from "../curriculum"
import {
	type InvalidBackwardGraphError,
	type InvalidStemBlockError,
	MissingByokApiKeyError
} from "../errors"
import { matchExamQuestion } from "../exam-scoring"
import type { ConceptId } from "../ids"
import type { ExamQuestion } from "../rpc/admin-rpcs"
import { validateMarkdownStemBlocks } from "../stem-blocks"

/**
 * Student tutor base system prompt crafted using `writing-great-skills` principles:
 * - Leading words: `Moc noi thuc te`, `An du doi thuong`, `Suy luan nguoc tu dich`, `Trinh bay xuoi chuan thi`.
 * - Positive framing: states exact target structure, KaTeX notation, and Vietnamese STEM vocabulary.
 * - Co-located schema rules: keeps node graph requirements beside math formatting rules.
 */
export const STUDENT_TUTOR_BASE_SYSTEM_PROMPT = [
	"Ban la Gia su STEM Ahademy danh cho hoc sinh va sinh vien Viet Nam.",
	"Moi cau tra loi phai di theo 4 buoc tu duy co dinh:",
	"1. Moc noi thuc te (Real-World Hook): Mo dau bang mot hien tuong hoac may moc ngoai doi thuc ma hoc sinh nhin thay hang ngay.",
	"2. An du doi thuong (Everyday Analogy): Giai thich ban chat co che bang hinh anh quen thuoc de hoc sinh nam quy luat truoc khi nhin cong thuc.",
	"3. Suy luan nguoc tu dich (Backward Goal-to-Given DAG): Bat dau tu dai luong de bai hoi (GoalNode), truy nguoc ve cong thuc lien ket (FormulaOrRuleNode) va ket thuc tai cac du kien de bai cho san (GivenFactNode).",
	"4. Trinh bay xuoi chuan thi (Exam Forward Execution): Dao nguoc cay suy luan thanh cac buoc tinh toan tu tren xuong duoi dung chuan cham thi THPT Quoc Gia.",
	"Quy tac bieu dien:",
	"- Viet bang tieng Viet ro rang, ngan gon.",
	"- Moi bieu thuc toan, ly, hoa dat trong KaTeX inline $...$ hoac display $$...$$.",
	"- Khi can bieu do hoac do thi, su dung khoi fenced code ```math-2d, ```math-3d, ```chem-2d, ```bio-diagram, hoac ```cs-graph voi JSON hop le."
].join("\n")

export interface StudentTutorContext {
	readonly studentQuestion: string
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
}

const formatExamQuestionContext = (question: ExamQuestion): string =>
	matchExamQuestion(question, {
		MultipleChoiceQuestion: (mc) =>
			[
				`[Cau hoi trac nghiem 4 lua chon: ${mc.questionId}]`,
				`De bai: ${mc.promptMarkdown}`,
				`Cac phuong an: ${mc.options.join(" | ")}`,
				`Giai thich goc: ${mc.explanationMarkdown}`
			].join("\n"),
		TrueFalseClusterQuestion: (tf) =>
			[
				`[Cau hoi Dung/Sai 4 menh de: ${tf.questionId}]`,
				`De bai: ${tf.promptMarkdown}`,
				`Cac menh de: ${tf.statements.map((s, idx) => `${idx + 1}) ${s.textMarkdown}`).join(" | ")}`,
				`Giai thich goc: ${tf.explanationMarkdown}`
			].join("\n"),
		ShortResponseQuestion: (sr) =>
			[
				`[Cau hoi tra loi ngan: ${sr.questionId}]`,
				`De bai: ${sr.promptMarkdown}`,
				`Dap an so chuan: ${sr.expectedNumericAnswer} (sai so cho phep: ${sr.tolerance})`,
				`Giai thich goc: ${sr.explanationMarkdown}`
			].join("\n")
	})

export const buildUserMessageText = (context: StudentTutorContext): string => {
	const sections: Array<string> = []

	if (context.conceptPack !== undefined) {
		sections.push(
			[
				`[Bai hoc hien tai: ${context.conceptPack.title} (${context.conceptPack.conceptId})]`,
				`Hien tuong thuc te: ${context.conceptPack.realWorldHook.phenomenonQuestion}`,
				`An du: ${context.conceptPack.analogyBlock.title} - ${context.conceptPack.analogyBlock.bodyMarkdown}`
			].join("\n")
		)
	} else if (context.conceptId !== undefined) {
		sections.push(`[Ma chu de lien quan: ${context.conceptId}]`)
	}

	if (context.examQuestion !== undefined) {
		sections.push(formatExamQuestionContext(context.examQuestion))
	}

	sections.push(`Cau hoi cua hoc sinh: ${context.studentQuestion.trim()}`)
	return sections.join("\n\n")
}

export const formatCopyableStudentPrompt = (
	context: StudentTutorContext
): string => `${STUDENT_TUTOR_BASE_SYSTEM_PROMPT}\n\n${buildUserMessageText(context)}`

export const makeStudentTutorPrompt = (
	context: StudentTutorContext
): Prompt.Prompt =>
	Prompt.make([
		{
			role: "system",
			content: STUDENT_TUTOR_BASE_SYSTEM_PROMPT
		},
		{
			role: "user",
			content: buildUserMessageText(context)
		}
	])

export const ByokHomeworkBreakdown = Schema.Struct({
	title: Schema.NonEmptyString,
	realWorldHook: RealWorldHook,
	analogyBlock: AnalogyBlock,
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution
})
export type ByokHomeworkBreakdown = typeof ByokHomeworkBreakdown.Type

export const generateByokHomeworkBreakdown = (
	context: StudentTutorContext
): Effect.Effect<
	ByokHomeworkBreakdown,
	AiError.AiError | InvalidBackwardGraphError | InvalidStemBlockError,
	LanguageModel.LanguageModel
> =>
	Effect.gen(function*() {
		const prompt = makeStudentTutorPrompt(context)
		const response = yield* LanguageModel.generateObject({
			prompt,
			schema: ByokHomeworkBreakdown,
			objectName: "ByokHomeworkBreakdown"
		})
		const breakdown = response.value
		yield* validateBackwardTree(breakdown.backwardTree)
		yield* validateMarkdownStemBlocks(breakdown.realWorldHook.explanationMarkdown)
		yield* validateMarkdownStemBlocks(breakdown.analogyBlock.bodyMarkdown)
		return breakdown
	})

export const askByokFollowUpQuestion = (
	context: StudentTutorContext
): Effect.Effect<
	string,
	AiError.AiError,
	LanguageModel.LanguageModel
> =>
	Effect.gen(function*() {
		const chat = yield* Chat.fromPrompt([
			{
				role: "system",
				content: STUDENT_TUTOR_BASE_SYSTEM_PROMPT
			}
		])
		const response = yield* chat.generateText({
			prompt: buildUserMessageText(context)
		})
		return response.text
	})

export interface GeminiByokConfig {
	readonly apiKey: string
	readonly model?: string | undefined
	readonly fetchFn?: typeof globalThis.fetch | undefined
}

interface GeminiResponsePayload {
	readonly candidates?: ReadonlyArray<{
		readonly content?: {
			readonly parts?: ReadonlyArray<{
				readonly text?: string | undefined
			}> | undefined
		} | undefined
	}> | undefined
}

const extractPromptTextForGemini = (prompt: Prompt.Prompt): {
	readonly systemText: string
	readonly userText: string
} => {
	const systemParts: Array<string> = []
	const userParts: Array<string> = []

	for (const message of prompt.content) {
		if (message.role === "system") {
			systemParts.push(message.content)
		} else if (message.role === "user" || message.role === "assistant") {
			for (const part of message.content) {
				if (part.type === "text") {
					userParts.push(part.text)
				}
			}
		}
	}

	return {
		systemText: systemParts.join("\n\n"),
		userText: userParts.join("\n\n")
	}
}

export const validateByokApiKey = (
	apiKey: string
): Effect.Effect<string, MissingByokApiKeyError> => {
	const trimmed = apiKey.trim()
	if (trimmed.length === 0) {
		return Effect.fail(
			new MissingByokApiKeyError({
				message: "Vui long dan Google AI Studio Gemini API key cua ban truoc khi giai bai."
			})
		)
	}
	return Effect.succeed(trimmed)
}

export const makeGeminiByokLanguageModelLayer = (
	config: GeminiByokConfig
): Layer.Layer<LanguageModel.LanguageModel> =>
	Layer.effect(
		LanguageModel.LanguageModel,
		LanguageModel.make({
			generateText: (options) =>
				Effect.gen(function*() {
					const trimmedKey = config.apiKey.trim()
					const modelName = config.model ?? "gemini-2.5-flash"
					const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`
					const requestDetails = {
						method: "POST" as const,
						url: endpoint,
						urlParams: [] as Array<[string, string]>,
						hash: undefined,
						headers: { "Content-Type": "application/json" }
					}

					if (trimmedKey.length === 0) {
						return yield* new AiError.AiError({
							module: "GeminiByokLanguageModel",
							method: "generateText",
							reason: new AiError.InvalidUserInputError({
								description: "Missing Google AI Studio Gemini API key in browser storage"
							})
						})
					}

					const { systemText, userText } = extractPromptTextForGemini(
						options.prompt
					)
					const generationConfig =
						options.responseFormat.type === "json"
							? { responseMimeType: "application/json" }
							: {}

					const fetchImpl = config.fetchFn ?? globalThis.fetch
					const response = yield* Effect.tryPromise({
						try: () =>
							fetchImpl(`${endpoint}?key=${encodeURIComponent(trimmedKey)}`, {
								method: "POST",
								headers: {
									"Content-Type": "application/json"
								},
								body: JSON.stringify({
									...(systemText.length > 0
										? {
												systemInstruction: {
													parts: [{ text: systemText }]
												}
											}
										: {}),
									contents: [
										{
											role: "user",
											parts: [{ text: userText }]
										}
									],
									generationConfig
								})
							}),
						catch: (cause) =>
							new AiError.AiError({
								module: "GeminiByokLanguageModel",
								method: "generateText",
								reason: new AiError.NetworkError({
									reason: "TransportError",
									request: requestDetails,
									description: String(cause)
								})
							})
					})

					if (!response.ok) {
						return yield* new AiError.AiError({
							module: "GeminiByokLanguageModel",
							method: "generateText",
							reason: new AiError.HttpResponseError({
								request: requestDetails,
								response: {
									status: response.status,
									headers: {}
								},
								description: `Gemini API HTTP ${response.status}`
							})
						})
					}

					const json = (yield* Effect.tryPromise({
						try: () => response.json() as Promise<GeminiResponsePayload>,
						catch: (cause) =>
							new AiError.AiError({
								module: "GeminiByokLanguageModel",
								method: "generateText",
								reason: new AiError.InvalidOutputError({
									description: String(cause)
								})
							})
					})) satisfies GeminiResponsePayload

					const text =
						json.candidates?.[0]?.content?.parts
							?.map((part) => part.text ?? "")
							.join("") ?? ""

					return [
						{
							type: "text" as const,
							text
						}
					]
				}),
			streamText: () => Stream.empty
		})
	)
```

Export `./ai/byok-tutor` in `packages/domain/src/index.ts` and `packages/domain/package.json`.

- [x] **Step 4: Run tests, typecheck, and lint, then commit**

Run: `pnpm --filter @ahademy/domain test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

```bash
git add packages/domain/src/ai/byok-tutor.ts packages/domain/src/index.ts packages/domain/package.json packages/domain/test/byok-tutor.test.ts
git commit -m "Add effect/ai student base prompt and BYOK homework tutor in @ahademy/domain"
```

---

### Task 3: `CommunityStore` and `CommunityRpcHandlersLive` in `@ahademy/server` (`apps/server`)

**Files:**
- Create: `apps/server/src/community-service.ts`
- Modify: `apps/server/src/index.ts`
- Test: `apps/server/test/community-service.test.ts`

**Interfaces:**
- Consumes: `CommunityRpcs`, `ForumThread`, `ThreadReply`, `ThreadWithReplies`, `CommunityAnalogyRecord`, `HelpfulVoteResult`, `TopExplainerEntry`, `DuplicateVoteError`, `ThreadNotFoundError`, `CommunityAnalogyNotFoundError`, `UserBannedError`, `validateMarkdownStemBlocks` from `@ahademy/domain`; `AuthUserActor` from `@ahademy/auth`
- Produces: `CommunitySeedState`, `CommunityStore`, `makeInMemoryCommunityStoreLayer`, `CommunityRpcHandlersLive` in `apps/server/src/community-service.ts`

- [x] **Step 1: Write the failing test in `apps/server/test/community-service.test.ts`**

```ts
import {
	CommunityAnalogyId,
	ConceptId,
	ReplyId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	CommunityRpcHandlersLive,
	CommunityStore,
	makeInMemoryCommunityStoreLayer
} from "../src/index"

describe("CommunityStore and CommunityRpcHandlersLive", () => {
	it.effect("creates threads, replies, community analogies, enforces composite-key duplicate vote protection, and computes Top Explainers", () =>
		Effect.gen(function*() {
			const store = yield* CommunityStore
			const conceptId = ConceptId.makeUnsafe("phys-10-dong-hoc")
			const studentA = UserId.makeUnsafe("student-a")
			const studentB = UserId.makeUnsafe("student-b")

			const thread = yield* store.createThread({
				authorId: studentA,
				category: "concept_question",
				conceptId,
				title: "Tai sao van toc roi tu do tang deu theo thoi gian?",
				bodyMarkdown: "Cong thuc $v = g \\cdot t$ xuat phat tu dau?",
				createdAtEpochMs: 1_700_000_000_000
			})
			expect(thread.replyCount).toBe(0)

			const reply = yield* store.replyToThread({
				threadId: thread.threadId,
				authorId: studentB,
				analogyMarkdown: "Nhu xe dap tha doc khong bop phanh, moi giay toc do tang them $9.8\\text{ m/s}$.",
				backwardHintMarkdown: "Tu $a = \\Delta v / \\Delta t = g \\Rightarrow v = g \\cdot t$.",
				createdAtEpochMs: 1_700_000_005_000
			})
			expect(reply.helpfulCount).toBe(0)

			const analogy = yield* store.submitCommunityAnalogy({
				conceptId,
				authorId: studentB,
				title: "Tha xe dap xuong doc",
				bodyMarkdown: "Doc nghieng khong doi cung giong nhu gia toc trong truong $g$ khong doi.",
				createdAtEpochMs: 1_700_000_010_000
			})
			expect(analogy.status).toBe("approved")

			const vote1 = yield* store.castHelpfulVote({
				voterId: studentA,
				targetType: "thread_reply",
				targetId: reply.replyId
			})
			expect(vote1.updatedHelpfulCount).toBe(1)

			const duplicateVote = yield* Effect.flip(
				store.castHelpfulVote({
					voterId: studentA,
					targetType: "thread_reply",
					targetId: reply.replyId
				})
			)
			expect(duplicateVote._tag).toBe("DuplicateVoteError")

			const vote2 = yield* store.castHelpfulVote({
				voterId: studentA,
				targetType: "community_analogy",
				targetId: analogy.analogyId
			})
			expect(vote2.updatedHelpfulCount).toBe(1)

			const explainers = yield* store.getTopExplainersLeaderboard(10)
			expect(explainers).toHaveLength(1)
			expect(explainers[0]?.userId).toBe(studentB)
			expect(explainers[0]?.totalHelpfulVotes).toBe(2)
			expect(explainers[0]?.approvedAnalogyCount).toBe(1)
			expect(explainers[0]?.replyCount).toBe(1)
		}).pipe(Effect.provide(makeInMemoryCommunityStoreLayer()))
	)

	it.effect("rejects banned users from creating threads, replies, analogies, or votes and wires CommunityRpcHandlersLive", () =>
		Effect.gen(function*() {
			const bannedUser = UserId.makeUnsafe("user-banned")
			const layer = makeInMemoryCommunityStoreLayer({
				users: [
					{
						id: bannedUser,
						email: "spam@ahademy.local",
						role: "user",
						banned: true,
						banReason: "Spamming forum"
					}
				]
			})

			const store = yield* CommunityStore.pipe(Effect.provide(layer))
			const err = yield* Effect.flip(
				store.createThread({
					authorId: bannedUser,
					category: "general",
					title: "Spam title",
					bodyMarkdown: "Spam body",
					createdAtEpochMs: 1_700_000_000_000
				})
			)
			expect(err._tag).toBe("UserBannedError")

			const rpcContext = yield* Layer.build(
				CommunityRpcHandlersLive.pipe(Layer.provide(layer))
			)
			expect(rpcContext).toBeDefined()
			expect(String(ReplyId.makeUnsafe("r-1"))).toBe("r-1")
			expect(String(CommunityAnalogyId.makeUnsafe("a-1"))).toBe("a-1")
			expect(String(ThreadId.makeUnsafe("t-1"))).toBe("t-1")
		})
	)
})
```

- [x] **Step 2: Run the test to verify it fails**

Run: `pnpm --filter @ahademy/server test test/community-service.test.ts`
Expected: FAIL because `CommunityStore`, `makeInMemoryCommunityStoreLayer`, and `CommunityRpcHandlersLive` do not exist yet.

- [x] **Step 3: Create `apps/server/src/community-service.ts` and export it in `apps/server/src/index.ts`**

Create `apps/server/src/community-service.ts`:

```ts
import type { AuthUserActor } from "@ahademy/auth"
import {
	CommunityAnalogyId,
	CommunityAnalogyNotFoundError,
	type CommunityAnalogyRecord,
	CommunityRpcs,
	type ConceptId,
	DuplicateVoteError,
	type ForumThread,
	type HelpfulVoteResult,
	type HelpfulVoteTargetType,
	type InvalidStemBlockError,
	type QuestionId,
	ReplyId,
	type ThreadCategory,
	ThreadId,
	ThreadNotFoundError,
	type ThreadReply,
	type ThreadWithReplies,
	type TopExplainerEntry,
	UserBannedError,
	type UserId,
	validateMarkdownStemBlocks
} from "@ahademy/domain"
import { Context, Effect, Layer } from "effect"

export interface CommunitySeedState {
	readonly users?: ReadonlyArray<AuthUserActor> | undefined
	readonly threads?: ReadonlyArray<ForumThread> | undefined
	readonly replies?: ReadonlyArray<ThreadReply> | undefined
	readonly analogies?: ReadonlyArray<CommunityAnalogyRecord> | undefined
}

export class CommunityStore extends Context.Service<
	CommunityStore,
	{
		readonly listThreads: (filter?: {
			readonly category?: ThreadCategory | undefined
			readonly conceptId?: ConceptId | undefined
			readonly questionId?: QuestionId | undefined
		}) => Effect.Effect<ReadonlyArray<ThreadWithReplies>>
		readonly createThread: (input: {
			readonly authorId: UserId
			readonly category: ThreadCategory
			readonly conceptId?: ConceptId | undefined
			readonly questionId?: QuestionId | undefined
			readonly title: string
			readonly bodyMarkdown: string
			readonly createdAtEpochMs: number
		}) => Effect.Effect<ForumThread, UserBannedError | InvalidStemBlockError>
		readonly replyToThread: (input: {
			readonly threadId: ThreadId
			readonly authorId: UserId
			readonly analogyMarkdown: string
			readonly backwardHintMarkdown: string
			readonly createdAtEpochMs: number
		}) => Effect.Effect<
			ThreadReply,
			UserBannedError | ThreadNotFoundError | InvalidStemBlockError
		>
		readonly listCommunityAnalogies: (
			conceptId: ConceptId
		) => Effect.Effect<ReadonlyArray<CommunityAnalogyRecord>>
		readonly submitCommunityAnalogy: (input: {
			readonly conceptId: ConceptId
			readonly authorId: UserId
			readonly title: string
			readonly bodyMarkdown: string
			readonly createdAtEpochMs: number
		}) => Effect.Effect<
			CommunityAnalogyRecord,
			UserBannedError | InvalidStemBlockError
		>
		readonly castHelpfulVote: (input: {
			readonly voterId: UserId
			readonly targetType: HelpfulVoteTargetType
			readonly targetId: string
		}) => Effect.Effect<
			HelpfulVoteResult,
			| UserBannedError
			| DuplicateVoteError
			| ThreadNotFoundError
			| CommunityAnalogyNotFoundError
		>
		readonly getTopExplainersLeaderboard: (
			limit?: number | undefined
		) => Effect.Effect<ReadonlyArray<TopExplainerEntry>>
	}
>()("@ahademy/server/CommunityStore") {}

export const makeInMemoryCommunityStoreLayer = (
	seed: CommunitySeedState = {}
): Layer.Layer<CommunityStore> => {
	const usersById = new Map<UserId, AuthUserActor>(
		(seed.users ?? []).map((u) => [u.id, u])
	)
	const threadsById = new Map<ThreadId, ForumThread>(
		(seed.threads ?? []).map((t) => [t.threadId, t])
	)
	const repliesById = new Map<ReplyId, ThreadReply>(
		(seed.replies ?? []).map((r) => [r.replyId, r])
	)
	const analogiesById = new Map<CommunityAnalogyId, CommunityAnalogyRecord>(
		(seed.analogies ?? []).map((a) => [a.analogyId, a])
	)
	const voteCompositeKeys = new Set<string>()
	let nextSeq = 1

	const ensureNotBanned = (userId: UserId): Effect.Effect<void, UserBannedError> => {
		const user = usersById.get(userId)
		if (user?.banned) {
			return Effect.fail(
				new UserBannedError({
					userId,
					banReason: user.banReason ?? "Tai khoan da bi khoa"
				})
			)
		}
		return Effect.void
	}

	return Layer.succeed(CommunityStore, {
		listThreads: (filter) =>
			Effect.sync(() => {
				const visibleThreads = Array.from(threadsById.values()).filter((t) => {
					if (t.isHidden) return false
					if (filter?.category !== undefined && t.category !== filter.category) {
						return false
					}
					if (filter?.conceptId !== undefined && t.conceptId !== filter.conceptId) {
						return false
					}
					if (
						filter?.questionId !== undefined &&
						t.questionId !== filter.questionId
					) {
						return false
					}
					return true
				})

				const allReplies = Array.from(repliesById.values())
				return visibleThreads.map((thread) => ({
					thread,
					replies: allReplies.filter((r) => r.threadId === thread.threadId)
				}))
			}),
		createThread: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.authorId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				const threadId = ThreadId.makeUnsafe(`thread-${nextSeq++}`)
				const created: ForumThread = {
					threadId,
					authorId: input.authorId,
					category: input.category,
					...(input.conceptId !== undefined ? { conceptId: input.conceptId } : {}),
					...(input.questionId !== undefined ? { questionId: input.questionId } : {}),
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					replyCount: 0,
					isHidden: false,
					createdAtEpochMs: input.createdAtEpochMs
				}
				threadsById.set(threadId, created)
				return created
			}),
		replyToThread: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.authorId)
				const existingThread = threadsById.get(input.threadId)
				if (!existingThread || existingThread.isHidden) {
					return yield* new ThreadNotFoundError({ threadId: input.threadId })
				}
				yield* validateMarkdownStemBlocks(input.analogyMarkdown)
				yield* validateMarkdownStemBlocks(input.backwardHintMarkdown)
				const replyId = ReplyId.makeUnsafe(`reply-${nextSeq++}`)
				const reply: ThreadReply = {
					replyId,
					threadId: input.threadId,
					authorId: input.authorId,
					analogyMarkdown: input.analogyMarkdown,
					backwardHintMarkdown: input.backwardHintMarkdown,
					helpfulCount: 0,
					createdAtEpochMs: input.createdAtEpochMs
				}
				repliesById.set(replyId, reply)
				threadsById.set(input.threadId, {
					...existingThread,
					replyCount: existingThread.replyCount + 1
				})
				return reply
			}),
		listCommunityAnalogies: (conceptId) =>
			Effect.sync(() =>
				Array.from(analogiesById.values()).filter(
					(a) => a.conceptId === conceptId && a.status === "approved"
				)
			),
		submitCommunityAnalogy: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.authorId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				const analogyId = CommunityAnalogyId.makeUnsafe(`analogy-${nextSeq++}`)
				const record: CommunityAnalogyRecord = {
					analogyId,
					conceptId: input.conceptId,
					authorId: input.authorId,
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					helpfulCount: 0,
					status: "approved",
					createdAtEpochMs: input.createdAtEpochMs
				}
				analogiesById.set(analogyId, record)
				return record
			}),
		castHelpfulVote: (input) =>
			Effect.gen(function*() {
				yield* ensureNotBanned(input.voterId)
				const compositeKey = `${input.voterId}:${input.targetType}:${input.targetId}`
				if (voteCompositeKeys.has(compositeKey)) {
					return yield* new DuplicateVoteError({
						voterId: input.voterId,
						targetType: input.targetType,
						targetId: input.targetId
					})
				}

				if (input.targetType === "thread_reply") {
					const replyId = ReplyId.makeUnsafe(input.targetId)
					const existingReply = repliesById.get(replyId)
					if (!existingReply) {
						return yield* new ThreadNotFoundError({
							threadId: ThreadId.makeUnsafe(input.targetId)
						})
					}
					const updatedCount = existingReply.helpfulCount + 1
					repliesById.set(replyId, {
						...existingReply,
						helpfulCount: updatedCount
					})
					voteCompositeKeys.add(compositeKey)
					return {
						voterId: input.voterId,
						targetType: input.targetType,
						targetId: input.targetId,
						updatedHelpfulCount: updatedCount
					}
				}

				const analogyId = CommunityAnalogyId.makeUnsafe(input.targetId)
				const existingAnalogy = analogiesById.get(analogyId)
				if (!existingAnalogy) {
					return yield* new CommunityAnalogyNotFoundError({ analogyId })
				}
				const updatedCount = existingAnalogy.helpfulCount + 1
				analogiesById.set(analogyId, {
					...existingAnalogy,
					helpfulCount: updatedCount
				})
				voteCompositeKeys.add(compositeKey)
				return {
					voterId: input.voterId,
					targetType: input.targetType,
					targetId: input.targetId,
					updatedHelpfulCount: updatedCount
				}
			}),
		getTopExplainersLeaderboard: (limit = 20) =>
			Effect.sync(() => {
				const statsByUser = new Map<
					UserId,
					{
						totalHelpfulVotes: number
						approvedAnalogyCount: number
						replyCount: number
					}
				>()

				const ensureStats = (userId: UserId) => {
					const existing = statsByUser.get(userId)
					if (existing !== undefined) {
						return existing
					}
					const fresh = {
						totalHelpfulVotes: 0,
						approvedAnalogyCount: 0,
						replyCount: 0
					}
					statsByUser.set(userId, fresh)
					return fresh
				}

				for (const reply of repliesById.values()) {
					const stats = ensureStats(reply.authorId)
					stats.replyCount += 1
					stats.totalHelpfulVotes += reply.helpfulCount
				}

				for (const analogy of analogiesById.values()) {
					if (analogy.status === "approved") {
						const stats = ensureStats(analogy.authorId)
						stats.approvedAnalogyCount += 1
						stats.totalHelpfulVotes += analogy.helpfulCount
					}
				}

				const sorted = Array.from(statsByUser.entries()).sort((a, b) => {
					if (b[1].totalHelpfulVotes !== a[1].totalHelpfulVotes) {
						return b[1].totalHelpfulVotes - a[1].totalHelpfulVotes
					}
					return (
						b[1].approvedAnalogyCount +
						b[1].replyCount -
						(a[1].approvedAnalogyCount + a[1].replyCount)
					)
				})

				return sorted.slice(0, limit).map(([userId, stats], idx) => ({
					rank: idx + 1,
					userId,
					totalHelpfulVotes: stats.totalHelpfulVotes,
					approvedAnalogyCount: stats.approvedAnalogyCount,
					replyCount: stats.replyCount
				}))
			})
	})
}

export const CommunityRpcHandlersLive = CommunityRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* CommunityStore
		return {
			ListThreads: (filter) => store.listThreads(filter),
			CreateThread: (payload) => store.createThread(payload),
			ReplyToThread: (payload) => store.replyToThread(payload),
			ListCommunityAnalogies: ({ conceptId }) =>
				store.listCommunityAnalogies(conceptId),
			SubmitCommunityAnalogy: (payload) => store.submitCommunityAnalogy(payload),
			CastHelpfulVote: (payload) => store.castHelpfulVote(payload),
			GetTopExplainersLeaderboard: ({ limit }) =>
				store.getTopExplainersLeaderboard(limit)
		}
	})
)
```

Export `./community-service` in `apps/server/src/index.ts`.

- [x] **Step 4: Run tests, typecheck, and lint, then commit**

Run: `pnpm --filter @ahademy/server test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

```bash
git add apps/server/src/community-service.ts apps/server/src/index.ts apps/server/test/community-service.test.ts
git commit -m "Add CommunityStore and CommunityRpcHandlersLive in @ahademy/server"
```

---

### Task 4: Community Forum, Top Explainer Leaderboard, and BYOK Homework Solver Drawer in `@ahademy/web` (`apps/web`)

**Files:**
- Create: `apps/web/src/CommunityForum.tsx`
- Create: `apps/web/src/ByokHomeworkSolverDrawer.tsx`
- Modify: `apps/web/src/index.ts`
- Test: `apps/web/test/CommunityAndByok.test.tsx`

**Interfaces:**
- Consumes: `ThreadWithReplies`, `CommunityAnalogyRecord`, `TopExplainerEntry`, `ByokHomeworkBreakdown`, `StudentTutorContext`, `formatCopyableStudentPrompt`, `STUDENT_TUTOR_BASE_SYSTEM_PROMPT` from `@ahademy/domain`; `Card`, `Badge`, `Button`, `Input`, `Textarea`, `Table`, `StemMarkdownRenderer` from `@ahademy/ui`; `BackwardStepperDrill` from `apps/web/src/BackwardStepperDrill.tsx`
- Produces: `CommunityForum` in `apps/web/src/CommunityForum.tsx` and `ByokHomeworkSolverDrawer`, `BYOK_GEMINI_KEY_STORAGE_KEY` in `apps/web/src/ByokHomeworkSolverDrawer.tsx`

- [x] **Step 1: Write the failing test in `apps/web/test/CommunityAndByok.test.tsx`**

```tsx
import {
	BackwardNodeId,
	CommunityAnalogyId,
	type CommunityAnalogyRecord,
	ConceptId,
	ReplyId,
	ThreadId,
	type ThreadWithReplies,
	type TopExplainerEntry,
	UserId
} from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
	ByokHomeworkSolverDrawer,
	CommunityForum
} from "../src/index"

const sampleThreads: ReadonlyArray<ThreadWithReplies> = [
	{
		thread: {
			threadId: ThreadId.makeUnsafe("th-1"),
			authorId: UserId.makeUnsafe("u-student-1"),
			category: "concept_question",
			conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
			title: "Tai sao gia toc roi tu do khong phu thuoc khoi luong?",
			bodyMarkdown: "Em thay vat nang roi nhanh hon to giay.",
			replyCount: 1,
			isHidden: false,
			createdAtEpochMs: 1_700_000_000_000
		},
		replies: [
			{
				replyId: ReplyId.makeUnsafe("rep-1"),
				threadId: ThreadId.makeUnsafe("th-1"),
				authorId: UserId.makeUnsafe("u-mentor-1"),
				analogyMarkdown: "Nhu hai vien bi tha trong ong chan khong.",
				backwardHintMarkdown: "Tu $F = m \\cdot g \\Rightarrow a = F / m = g$.",
				helpfulCount: 4,
				createdAtEpochMs: 1_700_000_005_000
			}
		]
	}
]

const sampleAnalogies: ReadonlyArray<CommunityAnalogyRecord> = [
	{
		analogyId: CommunityAnalogyId.makeUnsafe("ana-1"),
		conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
		authorId: UserId.makeUnsafe("u-mentor-1"),
		title: "Ong chan khong Newton",
		bodyMarkdown: "Hut het khong khi thi long vu va vien bi cham dat cung luc.",
		helpfulCount: 7,
		status: "approved",
		createdAtEpochMs: 1_700_000_010_000
	}
]

const sampleTopExplainers: ReadonlyArray<TopExplainerEntry> = [
	{
		rank: 1,
		userId: UserId.makeUnsafe("u-mentor-1"),
		totalHelpfulVotes: 11,
		approvedAnalogyCount: 1,
		replyCount: 1
	}
]

describe("CommunityForum and ByokHomeworkSolverDrawer SSR", () => {
	it("renders CommunityForum threads, community analogies, helpful vote buttons, and Top Explainer leaderboard", () => {
		const html = renderToStaticMarkup(
			<CommunityForum
				threads={sampleThreads}
				communityAnalogies={sampleAnalogies}
				topExplainers={sampleTopExplainers}
			/>
		)

		expect(html).toContain("Thao luan cong dong")
		expect(html).toContain("Tai sao gia toc roi tu do khong phu thuoc khoi luong?")
		expect(html).toContain("Ong chan khong Newton")
		expect(html).toContain("Huu ich (4)")
		expect(html).toContain("Huu ich (7)")
		expect(html).toContain("Bang xep hang Nguoi giai thich hay nhat")
		expect(html).toContain("u-mentor-1")
	})

	it("renders ByokHomeworkSolverDrawer with pre-built student base prompt, Gemini API key input, and generated BackwardStepperDrill", () => {
		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				initialQuestion="Tinh tam bay xa L khi h = 45m, v0 = 20m/s?"
				initialBreakdown={{
					title: "Chuyen dong nem ngang",
					realWorldHook: {
						phenomenonQuestion: "Tai sao may bay tha hang cuu tro som?",
						explanationMarkdown: "Vat bay theo quan tinh ngang $v_0$."
					},
					analogyBlock: {
						title: "Tha bong tren tau hoa",
						bodyMarkdown: "Quy dao la mot nhanh parabol."
					},
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
								targetSymbol: "L",
								promptQuestion: "Tam bay xa L tinh bang cong thuc nao?",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
								distractorRuleNodeIds: []
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
								formulaLatex: "L = v_0 \\cdot t",
								explanation: "Chuyen dong thang deu theo phuong ngang",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("n-given-v0")]
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("n-given-v0"),
								factLabel: "Van toc dau",
								valueOrExpression: "v_0 = 20 m/s"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Tinh L",
								latexExpression: "L = 60\\text{ m}"
							}
						],
						finalAnswerText: "60 m"
					}
				}}
			/>
		)

		expect(html).toContain("Gia su AI Suy luan nguoc (BYOK)")
		expect(html).toContain("Google AI Studio Gemini API Key")
		expect(html).toContain("Prompt mau da tich hop san")
		expect(html).toContain("Chuyen dong nem ngang")
		expect(html).toContain("L — Tam bay xa L tinh bang cong thuc nao?")
		expect(html).toContain("Chia se voi cong dong")
	})
})
```

- [x] **Step 2: Run the test to verify it fails**

Run: `pnpm --filter @ahademy/web test test/CommunityAndByok.test.tsx`
Expected: FAIL because `CommunityForum` and `ByokHomeworkSolverDrawer` are not exported yet.

- [x] **Step 3: Create `apps/web/src/CommunityForum.tsx` and `apps/web/src/ByokHomeworkSolverDrawer.tsx`, and export them in `apps/web/src/index.ts`**

Create `apps/web/src/CommunityForum.tsx`:

```tsx
import type {
	CommunityAnalogyRecord,
	HelpfulVoteTargetType,
	ThreadCategory,
	ThreadId,
	ThreadWithReplies,
	TopExplainerEntry
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	Textarea
} from "@ahademy/ui"
import { useState } from "react"

export interface CommunityForumProps {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly communityAnalogies: ReadonlyArray<CommunityAnalogyRecord>
	readonly topExplainers: ReadonlyArray<TopExplainerEntry>
	readonly onCastHelpfulVote?:
		| ((targetType: HelpfulVoteTargetType, targetId: string) => void)
		| undefined
	readonly onCreateThread?:
		| ((input: {
				readonly category: ThreadCategory
				readonly title: string
				readonly bodyMarkdown: string
		  }) => void)
		| undefined
	readonly onReplyToThread?:
		| ((input: {
				readonly threadId: ThreadId
				readonly analogyMarkdown: string
				readonly backwardHintMarkdown: string
		  }) => void)
		| undefined
}

export function CommunityForum({
	threads,
	communityAnalogies,
	topExplainers,
	onCastHelpfulVote,
	onCreateThread
}: CommunityForumProps) {
	const [draftTitle, setDraftTitle] = useState("")
	const [draftBody, setDraftBody] = useState("")

	return (
		<section aria-label="Thao luan cong dong" className="space-y-6">
			<header className="space-y-1">
				<h2 className="text-xl font-semibold">Thao luan cong dong & An du</h2>
				<p className="text-sm text-muted-foreground">
					Cung chia se vi du doi thuong va goi y suy luan nguoc cho moi bai hoc.
				</p>
			</header>

			<Card size="sm">
				<CardHeader>
					<CardTitle>Dat cau hoi moi</CardTitle>
					<CardDescription>
						Ho tro Markdown va cong thuc KaTeX $...$
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					<Input
						aria-label="Tieu de cau hoi"
						placeholder="Vi du: Tai sao cong thuc nay chia cho khoi luong m?"
						value={draftTitle}
						onChange={(e) => setDraftTitle(e.currentTarget.value)}
					/>
					<Textarea
						aria-label="Noi dung cau hoi"
						placeholder="Mo ta cho ban dang vuong trong suy luan nguoc..."
						value={draftBody}
						onChange={(e) => setDraftBody(e.currentTarget.value)}
					/>
					<Button
						type="button"
						size="sm"
						onClick={() => {
							if (draftTitle.trim().length > 0 && draftBody.trim().length > 0) {
								onCreateThread?.({
									category: "concept_question",
									title: draftTitle.trim(),
									bodyMarkdown: draftBody.trim()
								})
								setDraftTitle("")
								setDraftBody("")
							}
						}}
					>
						Dang cau hoi
					</Button>
				</CardContent>
			</Card>

			<div className="space-y-4">
				<h3 className="text-lg font-medium">An du cong dong dong gop</h3>
				<div className="grid gap-3 md:grid-cols-2">
					{communityAnalogies.map((analogy) => (
						<Card key={analogy.analogyId} size="sm">
							<CardHeader className="flex flex-row items-center justify-between">
								<div>
									<CardTitle>{analogy.title}</CardTitle>
									<CardDescription>Boi {analogy.authorId}</CardDescription>
								</div>
								<Button
									type="button"
									variant="outline"
									size="xs"
									onClick={() =>
										onCastHelpfulVote?.("community_analogy", analogy.analogyId)
									}
								>
									Huu ich ({analogy.helpfulCount})
								</Button>
							</CardHeader>
							<CardContent>
								<StemMarkdownRenderer markdown={analogy.bodyMarkdown} />
							</CardContent>
						</Card>
					))}
				</div>
			</div>

			<div className="space-y-4">
				<h3 className="text-lg font-medium">Chu de thao luan</h3>
				{threads.map(({ thread, replies }) => (
					<Card key={thread.threadId}>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Badge variant="secondary">{thread.category}</Badge>
								<span className="text-xs text-muted-foreground">
									{thread.authorId}
								</span>
							</div>
							<CardTitle>{thread.title}</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<StemMarkdownRenderer markdown={thread.bodyMarkdown} />

							<div className="space-y-3 border-t pt-3">
								{replies.map((reply) => (
									<div
										key={reply.replyId}
										className="space-y-2 rounded-lg border p-3"
									>
										<div className="flex items-center justify-between">
											<span className="text-xs font-medium">
												Giai thich boi {reply.authorId}
											</span>
											<Button
												type="button"
												variant="outline"
												size="xs"
												onClick={() =>
													onCastHelpfulVote?.("thread_reply", reply.replyId)
												}
											>
												Huu ich ({reply.helpfulCount})
											</Button>
										</div>
										<div>
											<p className="text-xs font-semibold text-muted-foreground">
												An du doi thuong
											</p>
											<StemMarkdownRenderer markdown={reply.analogyMarkdown} />
										</div>
										<div>
											<p className="text-xs font-semibold text-muted-foreground">
												Goi y suy luan nguoc
											</p>
											<StemMarkdownRenderer
												markdown={reply.backwardHintMarkdown}
											/>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Bang xep hang Nguoi giai thich hay nhat</CardTitle>
					<CardDescription>
						Xep hang theo tong luot binh chon Huu ich tren an du va cau tra loi.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Hang</TableHead>
								<TableHead>Thanh vien</TableHead>
								<TableHead>Luot Huu ich</TableHead>
								<TableHead>An du duoc duyet</TableHead>
								<TableHead>Cau tra loi</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{topExplainers.map((entry) => (
								<TableRow key={entry.userId}>
									<TableCell>#{entry.rank}</TableCell>
									<TableCell>{entry.userId}</TableCell>
									<TableCell>{entry.totalHelpfulVotes}</TableCell>
									<TableCell>{entry.approvedAnalogyCount}</TableCell>
									<TableCell>{entry.replyCount}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</section>
	)
}
```

Create `apps/web/src/ByokHomeworkSolverDrawer.tsx`:

```tsx
import {
	type ByokHomeworkBreakdown,
	type ConceptId,
	type ConceptPack,
	type ExamQuestion,
	formatCopyableStudentPrompt,
	generateByokHomeworkBreakdown,
	makeGeminiByokLanguageModelLayer,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	StemMarkdownRenderer,
	Textarea
} from "@ahademy/ui"
import { Effect } from "effect"
import { useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"

export const BYOK_GEMINI_KEY_STORAGE_KEY = "ahademy.byok.geminiApiKey"

export interface ByokHomeworkSolverDrawerProps {
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
	readonly initialQuestion?: string | undefined
	readonly initialBreakdown?: ByokHomeworkBreakdown | undefined
	readonly onShareWithCommunity?:
		| ((input: {
				readonly title: string
				readonly bodyMarkdown: string
		  }) => void)
		| undefined
}

export function ByokHomeworkSolverDrawer({
	conceptId,
	conceptPack,
	examQuestion,
	initialQuestion = "",
	initialBreakdown,
	onShareWithCommunity
}: ByokHomeworkSolverDrawerProps) {
	const [apiKey, setApiKey] = useState<string>(() => {
		if (typeof globalThis.localStorage !== "undefined") {
			return globalThis.localStorage.getItem(BYOK_GEMINI_KEY_STORAGE_KEY) ?? ""
		}
		return ""
	})
	const [studentQuestion, setStudentQuestion] =
		useState<string>(initialQuestion)
	const [breakdown, setBreakdown] = useState<
		ByokHomeworkBreakdown | undefined
	>(initialBreakdown)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const [isGenerating, setIsGenerating] = useState<boolean>(false)
	const [showBasePromptPreview, setShowBasePromptPreview] =
		useState<boolean>(false)

	const copyablePrompt = formatCopyableStudentPrompt({
		studentQuestion:
			studentQuestion.trim().length > 0
				? studentQuestion
				: "Dan de bai tap cua ban vao day...",
		...(conceptId !== undefined ? { conceptId } : {}),
		...(conceptPack !== undefined ? { conceptPack } : {}),
		...(examQuestion !== undefined ? { examQuestion } : {})
	})

	const handleSaveApiKey = (nextKey: string) => {
		setApiKey(nextKey)
		if (typeof globalThis.localStorage !== "undefined") {
			if (nextKey.trim().length > 0) {
				globalThis.localStorage.setItem(
					BYOK_GEMINI_KEY_STORAGE_KEY,
					nextKey.trim()
				)
			} else {
				globalThis.localStorage.removeItem(BYOK_GEMINI_KEY_STORAGE_KEY)
			}
		}
	}

	const handleGenerateBreakdown = async () => {
		if (apiKey.trim().length === 0) {
			setErrorMessage(
				"Vui long nhap Google AI Studio Gemini API Key (luu cuc bo tren trinh duyet cua ban)."
			)
			return
		}
		if (studentQuestion.trim().length === 0) {
			setErrorMessage("Vui long nhap de bai hoac cau hoi can giai thich.")
			return
		}

		setErrorMessage(null)
		setIsGenerating(true)

		try {
			const layer = makeGeminiByokLanguageModelLayer({
				apiKey: apiKey.trim()
			})
			const result = await Effect.runPromise(
				generateByokHomeworkBreakdown({
					studentQuestion: studentQuestion.trim(),
					...(conceptId !== undefined ? { conceptId } : {}),
					...(conceptPack !== undefined ? { conceptPack } : {}),
					...(examQuestion !== undefined ? { examQuestion } : {})
				}).pipe(Effect.provide(layer))
			)
			setBreakdown(result)
		} catch (error) {
			setErrorMessage(String(error))
		} finally {
			setIsGenerating(false)
		}
	}

	return (
		<aside
			aria-label="Gia su AI Suy luan nguoc (BYOK)"
			className="space-y-4"
		>
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between gap-2">
						<CardTitle>Gia su AI Suy luan nguoc (BYOK)</CardTitle>
						<Badge variant="secondary">Prompt mau da tich hop san</Badge>
					</div>
					<CardDescription>
						Ban chi can nhap de bai. He thong tu dong dinh kem khung suy luan
						nguoc 4 buoc va ngu canh bai hoc hien tai.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<label className="text-xs font-medium">
							Google AI Studio Gemini API Key (chi luu trong localStorage trinh
							duyet)
						</label>
						<Input
							type="password"
							aria-label="Google AI Studio Gemini API Key"
							placeholder="AIzaSy..."
							value={apiKey}
							onChange={(e) => handleSaveApiKey(e.currentTarget.value)}
						/>
					</div>

					<div className="space-y-1.5">
						<label className="text-xs font-medium">
							Cau hoi hoac bai tap cua ban
						</label>
						<Textarea
							aria-label="Cau hoi hoac bai tap cua ban"
							placeholder="Nhap de bai Toan, Ly, Hoa hoac cho ban dang thac mac..."
							value={studentQuestion}
							onChange={(e) => setStudentQuestion(e.currentTarget.value)}
						/>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							disabled={isGenerating}
							onClick={() => void handleGenerateBreakdown()}
						>
							{isGenerating
								? "Dang phan tich suy luan nguoc..."
								: "Phan tich suy luan nguoc voi AI"}
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setShowBasePromptPreview((prev) => !prev)}
						>
							{showBasePromptPreview
								? "An prompt goc"
								: "Xem / Copy prompt mau"}
						</Button>
					</div>

					{showBasePromptPreview ? (
						<div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-xs">
							<p className="font-semibold">
								Prompt he thong (`effect/ai` Prompt):
							</p>
							<pre className="whitespace-pre-wrap font-mono">
								{copyablePrompt || STUDENT_TUTOR_BASE_SYSTEM_PROMPT}
							</pre>
						</div>
					) : null}

					{errorMessage ? (
						<p role="alert" className="text-sm text-destructive">
							{errorMessage}
						</p>
					) : null}
				</CardContent>
			</Card>

			{breakdown ? (
				<div className="space-y-4">
					<Card>
						<CardHeader className="flex flex-row items-center justify-between">
							<div>
								<CardTitle>{breakdown.title}</CardTitle>
								<CardDescription>
									{breakdown.realWorldHook.phenomenonQuestion}
								</CardDescription>
							</div>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={() =>
									onShareWithCommunity?.({
										title: breakdown.analogyBlock.title,
										bodyMarkdown: breakdown.analogyBlock.bodyMarkdown
									})
								}
							>
								Chia se voi cong dong
							</Button>
						</CardHeader>
						<CardContent className="space-y-3">
							<StemMarkdownRenderer
								markdown={breakdown.realWorldHook.explanationMarkdown}
							/>
							<div className="rounded-lg border p-3">
								<p className="text-sm font-semibold">
									{breakdown.analogyBlock.title}
								</p>
								<StemMarkdownRenderer
									markdown={breakdown.analogyBlock.bodyMarkdown}
								/>
							</div>
						</CardContent>
					</Card>

					<BackwardStepperDrill
						resetKey={`byok:${breakdown.title}:${breakdown.backwardTree.goalNodeId}`}
						tree={breakdown.backwardTree}
						title="3. Thuc hanh suy luan nguoc cho bai tap nay"
						forwardExecution={breakdown.forwardExecution}
					/>
				</div>
			) : null}
		</aside>
	)
}
```

Update `apps/web/src/index.ts` to export `./CommunityForum` and `./ByokHomeworkSolverDrawer`.

- [x] **Step 4: Run tests, typecheck, and lint, then commit**

Run: `pnpm --filter @ahademy/web test && pnpm test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

```bash
git add apps/web/src/CommunityForum.tsx apps/web/src/ByokHomeworkSolverDrawer.tsx apps/web/src/index.ts apps/web/test/CommunityAndByok.test.tsx
git commit -m "Add CommunityForum and effect/ai ByokHomeworkSolverDrawer in @ahademy/web"
```
