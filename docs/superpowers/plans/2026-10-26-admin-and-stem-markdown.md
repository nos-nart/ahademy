# Admin platform and multi-subject STEM Markdown implementation plan

> **For agentic workers:** Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task by task. Steps use `- [ ]` checkbox syntax for tracking.

**Goal:** Expand Ahademy to all seven Vietnamese STEM and IT subjects, build the five declarative STEM Markdown block schemas and fast SVG renderers with an LRU cache, add `better-auth` admin role and user ban enforcement, and build the single-active-editor Admin Exam Builder.

**Architecture:** `packages/domain` owns the seven-subject `Subject` union, the five-variant `StemBlockSpec` discriminated union for `math-2d`, `math-3d`, `chem-2d`, `bio-diagram`, and `cs-graph`, `MockExam` schemas, and `AdminRpcs`. `packages/auth` adds the `better-auth` admin plugin and `requireAdminActor` guard. `packages/ui` provides a content-addressed LRU cache, a deterministic 3D-to-2D axonometric projector with dashed hidden lines for `net dut`, and `<StemMarkdownRenderer>`. `apps/web` provides `<AdminExamBuilder>`, which mounts only one active editor instance at a time and uses uncontrolled ref-backed typing so keystrokes trigger zero parent React re-renders.

**Tech Stack:** TypeScript, Effect v4 `effect@4.0.5` and `effect/rpc`, `better-auth` with `better-auth/plugins/admin`, `better-auth-harmony`, React 19, `@base-ui/react`, and `@effect/vitest`.

## Global constraints

- Effect v4 `effect@4.0.5` tagged errors use `Schema.TaggedError<Self>()("Tag", { ... })`.
- Effect v4 RPC modules import from `"effect/rpc"`.
- TypeScript `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true` are active across all packages.
- All prose and comments must follow `unslop` with no em dashes, no en dashes, no hyphen-as-dash, no slashes in prose, no parentheses in prose, no mid-sentence colons, and no phase-narrating test comments.

---

### Task 1: Multi-Subject Taxonomy, STEM Fenced Block Schemas, and Admin Domain Errors

**Files:**
- Modify: `packages/domain/src/curriculum.ts`
- Modify: `packages/domain/src/errors.ts`
- Create: `packages/domain/src/stem-blocks.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/stem-blocks.test.ts`

**Interfaces:**
- Consumes: `ConceptId`, `UserId` from `packages/domain/src/ids.ts`
- Produces:
  - Updated `Subject` schema with `"math" | "physics" | "chemistry" | "biology" | "natural_science" | "informatics" | "technology"`
  - `ForbiddenAdminError`, `UserBannedError`, `InvalidStemBlockError` in `packages/domain/src/errors.ts`
  - `Math2DBlockSpec`, `Math3DBlockSpec`, `Chem2DBlockSpec`, `BioDiagramBlockSpec`, `CsGraphBlockSpec`, `StemBlockSpec`, `STEM_FENCE_LANGUAGES`, `decodeStemBlockFence`, `validateMarkdownStemBlocks`, `makeMath3DPreset` in `packages/domain/src/stem-blocks.ts`

- [ ] **Step 1: Write the failing test in `packages/domain/test/stem-blocks.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	decodeStemBlockFence,
	makeMath3DPreset,
	Subject,
	validateMarkdownStemBlocks
} from "../src/index.js"

describe("Multi-subject taxonomy and STEM block schemas", () => {
	it.effect("accepts all seven Vietnamese STEM and IT subjects", () =>
		Effect.gen(function*() {
			const subjects = [
				"math",
				"physics",
				"chemistry",
				"biology",
				"natural_science",
				"informatics",
				"technology"
			] as const
			for (const candidate of subjects) {
				const decoded = yield* Schema.decodeUnknownEffect(Subject)(candidate)
				expect(decoded).toBe(candidate)
			}
		})
	)

	it.effect("decodes all five STEM fenced block variants and presets", () =>
		Effect.gen(function*() {
			const pyramid = makeMath3DPreset("pyramid_sabcd")
			const decoded3D = yield* decodeStemBlockFence(
				"math-3d",
				JSON.stringify(pyramid)
			)
			expect(decoded3D._tag).toBe("math-3d")

			const bioJson = JSON.stringify({
				_tag: "bio-diagram",
				diagramKind: "pedigree",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "male",
						phenotype: "affected",
						label: "I.1"
					}
				]
			})
			const decodedBio = yield* decodeStemBlockFence("bio-diagram", bioJson)
			expect(decodedBio._tag).toBe("bio-diagram")
		})
	)

	it.effect("fails with InvalidStemBlockError when a markdown STEM fence has invalid JSON", () =>
		Effect.gen(function*() {
			const badMarkdown = [
				"# Bai thi THPT Quoc Gia",
				"```math-3d",
				'{"_tag":"math-3d","preset":"invalid"}',
				"```"
			].join("\n")

			const error = yield* Effect.flip(validateMarkdownStemBlocks(badMarkdown))
			expect(error._tag).toBe("InvalidStemBlockError")
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test`
Expected: FAIL with missing exports `decodeStemBlockFence`, `makeMath3DPreset`, `validateMarkdownStemBlocks`.

- [ ] **Step 3: Implement `Subject` expansion, errors, and `packages/domain/src/stem-blocks.ts`**

Update `packages/domain/src/curriculum.ts` lines 13-14:

```ts
export const Subject = Schema.Literals([
	"math",
	"physics",
	"chemistry",
	"biology",
	"natural_science",
	"informatics",
	"technology"
])
export type Subject = typeof Subject.Type
```

Update `packages/domain/src/errors.ts`:

```ts
import { Schema } from "effect"
import { ConceptId, UserId } from "./ids.js"

export class ConceptNotFoundError extends Schema.TaggedError<ConceptNotFoundError>()(
	"ConceptNotFoundError",
	{
		conceptId: ConceptId
	}
) {}

export class InvalidBackwardGraphError extends Schema.TaggedError<InvalidBackwardGraphError>()(
	"InvalidBackwardGraphError",
	{
		reason: Schema.String
	}
) {}

export class UnauthorizedError extends Schema.TaggedError<UnauthorizedError>()(
	"UnauthorizedError",
	{
		message: Schema.String
	}
) {}

export class ForbiddenAdminError extends Schema.TaggedError<ForbiddenAdminError>()(
	"ForbiddenAdminError",
	{
		userId: Schema.UndefinedOr(UserId),
		message: Schema.String
	}
) {}

export class UserBannedError extends Schema.TaggedError<UserBannedError>()(
	"UserBannedError",
	{
		userId: UserId,
		banReason: Schema.String
	}
) {}

export class InvalidStemBlockError extends Schema.TaggedError<InvalidStemBlockError>()(
	"InvalidStemBlockError",
	{
		language: Schema.String,
		reason: Schema.String
	}
) {}
```

Create `packages/domain/src/stem-blocks.ts`:

```ts
import { Effect, Schema } from "effect"
import { InvalidStemBlockError } from "./errors.js"

export const STEM_FENCE_LANGUAGES = [
	"math-2d",
	"math-3d",
	"chem-2d",
	"bio-diagram",
	"cs-graph"
] as const

export type StemFenceLanguage = (typeof STEM_FENCE_LANGUAGES)[number]

export const Math2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-2d"),
	xDomain: Schema.Tuple([Schema.Number, Schema.Number]),
	yDomain: Schema.Tuple([Schema.Number, Schema.Number]),
	functions: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			expression: Schema.NonEmptyString,
			labelLatex: Schema.UndefinedOr(Schema.String)
		})
	),
	vectors: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			tail: Schema.Tuple([Schema.Number, Schema.Number]),
			tip: Schema.Tuple([Schema.Number, Schema.Number]),
			labelLatex: Schema.UndefinedOr(Schema.String)
		})
	)
})
export type Math2DBlockSpec = typeof Math2DBlockSpec.Type

export const Math3DVertex = Schema.Struct({
	id: Schema.NonEmptyString,
	position: Schema.Tuple([Schema.Number, Schema.Number, Schema.Number]),
	labelLatex: Schema.NonEmptyString
})
export type Math3DVertex = typeof Math3DVertex.Type

export const Math3DEdge = Schema.Struct({
	from: Schema.NonEmptyString,
	to: Schema.NonEmptyString,
	style: Schema.Literals(["solid", "dashed", "auto"])
})
export type Math3DEdge = typeof Math3DEdge.Type

export const Math3DPresetKind = Schema.Literals([
	"pyramid_sabcd",
	"tetrahedron_sabc",
	"prism_abca1b1c1",
	"axes_oxyz",
	"custom"
])
export type Math3DPresetKind = typeof Math3DPresetKind.Type

export const Math3DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("math-3d"),
	preset: Math3DPresetKind,
	vertices: Schema.Array(Math3DVertex),
	edges: Schema.Array(Math3DEdge),
	cameraAzimuthDeg: Schema.Number,
	cameraElevationDeg: Schema.Number
})
export type Math3DBlockSpec = typeof Math3DBlockSpec.Type

export const Chem2DBlockSpec = Schema.Struct({
	_tag: Schema.Literal("chem-2d"),
	smiles: Schema.NonEmptyString,
	caption: Schema.UndefinedOr(Schema.String)
})
export type Chem2DBlockSpec = typeof Chem2DBlockSpec.Type

export const BioDiagramBlockSpec = Schema.Struct({
	_tag: Schema.Literal("bio-diagram"),
	diagramKind: Schema.Literals(["pedigree", "dna_strand", "punnett_square"]),
	nodes: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			generation: Schema.Int,
			sex: Schema.Literals(["male", "female"]),
			phenotype: Schema.Literals(["unaffected", "affected", "carrier"]),
			label: Schema.String
		})
	),
	sequenceTemplate: Schema.UndefinedOr(Schema.String)
})
export type BioDiagramBlockSpec = typeof BioDiagramBlockSpec.Type

export const CsGraphBlockSpec = Schema.Struct({
	_tag: Schema.Literal("cs-graph"),
	directed: Schema.Boolean,
	nodes: Schema.Array(
		Schema.Struct({
			id: Schema.NonEmptyString,
			label: Schema.NonEmptyString,
			x: Schema.Number,
			y: Schema.Number
		})
	),
	edges: Schema.Array(
		Schema.Struct({
			from: Schema.NonEmptyString,
			to: Schema.NonEmptyString,
			weight: Schema.UndefinedOr(Schema.Number)
		})
	)
})
export type CsGraphBlockSpec = typeof CsGraphBlockSpec.Type

export const StemBlockSpec = Schema.Union([
	Math2DBlockSpec,
	Math3DBlockSpec,
	Chem2DBlockSpec,
	BioDiagramBlockSpec,
	CsGraphBlockSpec
])
export type StemBlockSpec = typeof StemBlockSpec.Type

export const makeMath3DPreset = (
	preset: Exclude<Math3DPresetKind, "custom">
): Math3DBlockSpec => {
	switch (preset) {
		case "pyramid_sabcd":
			return {
				_tag: "math-3d",
				preset: "pyramid_sabcd",
				vertices: [
					{ id: "S", position: [0, 0, 3], labelLatex: "S" },
					{ id: "A", position: [-1.5, -1.2, 0], labelLatex: "A" },
					{ id: "B", position: [1.5, -1.2, 0], labelLatex: "B" },
					{ id: "C", position: [1.2, 1.2, 0], labelLatex: "C" },
					{ id: "D", position: [-1.8, 1.2, 0], labelLatex: "D" }
				],
				edges: [
					{ from: "S", to: "A", style: "dashed" },
					{ from: "S", to: "B", style: "solid" },
					{ from: "S", to: "C", style: "solid" },
					{ from: "S", to: "D", style: "solid" },
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "D", style: "solid" },
					{ from: "D", to: "A", style: "dashed" }
				],
				cameraAzimuthDeg: 35,
				cameraElevationDeg: 25
			}
		case "tetrahedron_sabc":
			return {
				_tag: "math-3d",
				preset: "tetrahedron_sabc",
				vertices: [
					{ id: "S", position: [0, 0, 2.8], labelLatex: "S" },
					{ id: "A", position: [-1.6, -1, 0], labelLatex: "A" },
					{ id: "B", position: [1.6, -0.8, 0], labelLatex: "B" },
					{ id: "C", position: [0.1, 1.5, 0], labelLatex: "C" }
				],
				edges: [
					{ from: "S", to: "A", style: "solid" },
					{ from: "S", to: "B", style: "solid" },
					{ from: "S", to: "C", style: "solid" },
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "A", style: "solid" }
				],
				cameraAzimuthDeg: 30,
				cameraElevationDeg: 22
			}
		case "prism_abca1b1c1":
			return {
				_tag: "math-3d",
				preset: "prism_abca1b1c1",
				vertices: [
					{ id: "A", position: [-1.4, -0.9, 0], labelLatex: "A" },
					{ id: "B", position: [1.4, -0.9, 0], labelLatex: "B" },
					{ id: "C", position: [0.2, 1.3, 0], labelLatex: "C" },
					{ id: "A1", position: [-1.4, -0.9, 2.6], labelLatex: "A'" },
					{ id: "B1", position: [1.4, -0.9, 2.6], labelLatex: "B'" },
					{ id: "C1", position: [0.2, 1.3, 2.6], labelLatex: "C'" }
				],
				edges: [
					{ from: "A", to: "B", style: "dashed" },
					{ from: "B", to: "C", style: "solid" },
					{ from: "C", to: "A", style: "solid" },
					{ from: "A1", to: "B1", style: "solid" },
					{ from: "B1", to: "C1", style: "solid" },
					{ from: "C1", to: "A1", style: "solid" },
					{ from: "A", to: "A1", style: "solid" },
					{ from: "B", to: "B1", style: "solid" },
					{ from: "C", to: "C1", style: "solid" }
				],
				cameraAzimuthDeg: 32,
				cameraElevationDeg: 24
			}
		case "axes_oxyz":
			return {
				_tag: "math-3d",
				preset: "axes_oxyz",
				vertices: [
					{ id: "O", position: [0, 0, 0], labelLatex: "O" },
					{ id: "X", position: [2.5, 0, 0], labelLatex: "x" },
					{ id: "Y", position: [0, 2.5, 0], labelLatex: "y" },
					{ id: "Z", position: [0, 0, 2.5], labelLatex: "z" }
				],
				edges: [
					{ from: "O", to: "X", style: "solid" },
					{ from: "O", to: "Y", style: "solid" },
					{ from: "O", to: "Z", style: "solid" }
				],
				cameraAzimuthDeg: 40,
				cameraElevationDeg: 25
			}
	}
}

export const decodeStemBlockFence = (
	language: string,
	rawJson: string
): Effect.Effect<StemBlockSpec, InvalidStemBlockError> =>
	Effect.gen(function*() {
		let parsed: unknown
		try {
			parsed = JSON.parse(rawJson)
		} catch (error) {
			return yield* new InvalidStemBlockError({
				language,
				reason: `Invalid JSON in ${language} fence, ${String(error)}`
			})
		}

		const decoded = yield* Schema.decodeUnknownEffect(StemBlockSpec)(
			parsed
		).pipe(
			Effect.mapError(
				(error) =>
					new InvalidStemBlockError({
						language,
						reason: String(error)
					})
			)
		)

		if (decoded._tag !== language) {
			return yield* new InvalidStemBlockError({
				language,
				reason: `Fence language ${language} does not match payload _tag ${decoded._tag}`
			})
		}

		return decoded
	})

const FENCE_REGEX = /```(math-2d|math-3d|chem-2d|bio-diagram|cs-graph)\s*\n([\s\S]*?)```/g

export const extractStemFencesFromMarkdown = (
	markdown: string
): ReadonlyArray<{
	readonly language: StemFenceLanguage
	readonly code: string
}> => {
	const matches: Array<{
		readonly language: StemFenceLanguage
		readonly code: string
	}> = []
	for (const match of markdown.matchAll(FENCE_REGEX)) {
		const language = match[1] as StemFenceLanguage | undefined
		const code = match[2]
		if (language !== undefined && code !== undefined) {
			matches.push({ language, code: code.trim() })
		}
	}
	return matches
}

export const validateMarkdownStemBlocks = (
	markdown: string
): Effect.Effect<ReadonlyArray<StemBlockSpec>, InvalidStemBlockError> =>
	Effect.gen(function*() {
		const fences = extractStemFencesFromMarkdown(markdown)
		const results: Array<StemBlockSpec> = []
		for (const fence of fences) {
			const spec = yield* decodeStemBlockFence(fence.language, fence.code)
			results.push(spec)
		}
		return results
	})
```

Export `./stem-blocks.js` from `packages/domain/src/index.ts` and add `"./stem-blocks"` to `packages/domain/package.json`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "Expand Subject union to seven STEM disciplines and add StemBlockSpec schemas"
```

---

### Task 2: MockExam Schemas and AdminRpcs Contract in `@ahademy/domain`

**Files:**
- Create: `packages/domain/src/rpc/admin-rpcs.ts`
- Modify: `packages/domain/src/index.ts`
- Modify: `packages/domain/package.json`
- Test: `packages/domain/test/admin-rpcs.test.ts`

**Interfaces:**
- Consumes: `ConceptPack`, `ConceptSummary`, `EducationStage`, `Subject` from `packages/domain/src/curriculum.ts`; `ExamId`, `QuestionId`, `ThreadId`, `UserId` from `packages/domain/src/ids.ts`; `ForbiddenAdminError`, `InvalidBackwardGraphError`, `InvalidStemBlockError`, `UserBannedError` from `packages/domain/src/errors.ts`
- Produces: `ExamQuestion`, `MockExam`, `MockExamSummary`, `CommunityPostEditPayload`, `BanUserPayload`, `BanUserResult`, `AdminRpcs` in `packages/domain/src/rpc/admin-rpcs.ts`

- [ ] **Step 1: Write the failing test in `packages/domain/test/admin-rpcs.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	AdminRpcs,
	ExamId,
	MockExam,
	QuestionId
} from "../src/index.js"

describe("AdminRpcs and MockExam schemas", () => {
	it.effect("validates a three-part THPT Quoc Gia MockExam and exposes AdminRpcs", () =>
		Effect.gen(function*() {
			const examInput = {
				examId: ExamId.make("exam-thpt-math-2026-01"),
				title: "De thi thu THPT Quoc Gia 2026 Mon Toan",
				stage: "high_school" as const,
				gradeOrTrack: "12",
				subject: "math" as const,
				durationSeconds: 5400,
				questions: [
					{
						_tag: "MultipleChoiceQuestion" as const,
						questionId: QuestionId.make("q-1"),
						promptMarkdown: "Tim nguyen ham cua $\\sin(x)$.",
						options: ["$-\\cos(x) + C$", "$\\cos(x) + C$", "$\\sin(x) + C$", "$-\\sin(x) + C$"] as const,
						correctOptionIndex: 0 as const,
						explanationMarkdown: "Vi $(\\cos(x))' = -\\sin(x)$."
					}
				],
				version: 1
			}

			const decoded = yield* Schema.decodeUnknownEffect(MockExam)(examInput)
			expect(decoded.questions).toHaveLength(1)
			expect(AdminRpcs.requests.has("UpsertConceptPack")).toBe(true)
			expect(AdminRpcs.requests.has("UpsertMockExam")).toBe(true)
			expect(AdminRpcs.requests.has("UpdateCommunityPost")).toBe(true)
			expect(AdminRpcs.requests.has("BanUserAccount")).toBe(true)
			expect(AdminRpcs.requests.has("UnbanUserAccount")).toBe(true)
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test`
Expected: FAIL with missing `AdminRpcs` and `MockExam`.

- [ ] **Step 3: Implement `packages/domain/src/rpc/admin-rpcs.ts`**

```ts
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	ConceptPack,
	ConceptSummary,
	EducationStage,
	Subject
} from "../curriculum.js"
import {
	ForbiddenAdminError,
	InvalidBackwardGraphError,
	InvalidStemBlockError,
	UserBannedError
} from "../errors.js"
import { ExamId, QuestionId, ThreadId, UserId } from "../ids.js"

export const MultipleChoiceQuestion = Schema.Struct({
	_tag: Schema.Literal("MultipleChoiceQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	options: Schema.Tuple([
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString,
		Schema.NonEmptyString
	]),
	correctOptionIndex: Schema.Literals([0, 1, 2, 3]),
	explanationMarkdown: Schema.NonEmptyString
})

export const TrueFalseClusterQuestion = Schema.Struct({
	_tag: Schema.Literal("TrueFalseClusterQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	statements: Schema.Tuple([
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean }),
		Schema.Struct({ textMarkdown: Schema.NonEmptyString, isTrue: Schema.Boolean })
	]),
	explanationMarkdown: Schema.NonEmptyString
})

export const ShortResponseQuestion = Schema.Struct({
	_tag: Schema.Literal("ShortResponseQuestion"),
	questionId: QuestionId,
	promptMarkdown: Schema.NonEmptyString,
	expectedNumericAnswer: Schema.Number,
	tolerance: Schema.Number,
	explanationMarkdown: Schema.NonEmptyString
})

export const ExamQuestion = Schema.Union([
	MultipleChoiceQuestion,
	TrueFalseClusterQuestion,
	ShortResponseQuestion
])
export type ExamQuestion = typeof ExamQuestion.Type

export const MockExam = Schema.Struct({
	examId: ExamId,
	title: Schema.NonEmptyString,
	stage: EducationStage,
	gradeOrTrack: Schema.NonEmptyString,
	subject: Subject,
	durationSeconds: Schema.Int,
	questions: Schema.Array(ExamQuestion),
	version: Schema.Int
})
export type MockExam = typeof MockExam.Type

export const MockExamSummary = Schema.Struct({
	examId: ExamId,
	title: Schema.NonEmptyString,
	stage: EducationStage,
	gradeOrTrack: Schema.NonEmptyString,
	subject: Subject,
	durationSeconds: Schema.Int,
	questionCount: Schema.Int,
	version: Schema.Int
})
export type MockExamSummary = typeof MockExamSummary.Type

export const CommunityPostRecord = Schema.Struct({
	threadId: ThreadId,
	authorId: UserId,
	title: Schema.NonEmptyString,
	bodyMarkdown: Schema.NonEmptyString,
	isHidden: Schema.Boolean
})
export type CommunityPostRecord = typeof CommunityPostRecord.Type

export const BanUserResult = Schema.Struct({
	userId: UserId,
	banned: Schema.Boolean,
	banReason: Schema.String,
	hiddenPostCount: Schema.Int
})
export type BanUserResult = typeof BanUserResult.Type

export const AdminAuthError = Schema.Union([
	ForbiddenAdminError,
	UserBannedError
])

export const UpsertConceptPackRpc = Rpc.make("UpsertConceptPack", {
	payload: {
		actorUserId: UserId,
		pack: ConceptPack
	},
	success: ConceptSummary,
	error: Schema.Union([
		ForbiddenAdminError,
		UserBannedError,
		InvalidBackwardGraphError,
		InvalidStemBlockError
	])
})

export const UpsertMockExamRpc = Rpc.make("UpsertMockExam", {
	payload: {
		actorUserId: UserId,
		exam: MockExam
	},
	success: MockExamSummary,
	error: Schema.Union([
		ForbiddenAdminError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const UpdateCommunityPostRpc = Rpc.make("UpdateCommunityPost", {
	payload: {
		actorUserId: UserId,
		threadId: ThreadId,
		title: Schema.NonEmptyString,
		bodyMarkdown: Schema.NonEmptyString,
		isHidden: Schema.Boolean
	},
	success: CommunityPostRecord,
	error: Schema.Union([
		ForbiddenAdminError,
		UserBannedError,
		InvalidStemBlockError
	])
})

export const BanUserAccountRpc = Rpc.make("BanUserAccount", {
	payload: {
		actorUserId: UserId,
		targetUserId: UserId,
		banReason: Schema.NonEmptyString,
		hideUserContributions: Schema.Boolean
	},
	success: BanUserResult,
	error: AdminAuthError
})

export const UnbanUserAccountRpc = Rpc.make("UnbanUserAccount", {
	payload: {
		actorUserId: UserId,
		targetUserId: UserId
	},
	success: BanUserResult,
	error: AdminAuthError
})

export const AdminRpcs = RpcGroup.make(
	UpsertConceptPackRpc,
	UpsertMockExamRpc,
	UpdateCommunityPostRpc,
	BanUserAccountRpc,
	UnbanUserAccountRpc
)
export type AdminRpcs = typeof AdminRpcs
```

Export `./rpc/admin-rpcs.js` from `packages/domain/src/index.ts` and add `"./rpc/admin-rpcs"` to `packages/domain/package.json`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/domain
git commit -m "Add MockExam schemas and AdminRpcs contract in @ahademy/domain"
```

---

### Task 3: `better-auth` Admin Plugin in `@ahademy/auth` and `AdminService` in `@ahademy/server`

**Files:**
- Modify: `packages/auth/package.json`
- Modify: `packages/auth/src/config.ts`
- Modify: `packages/auth/test/auth.test.ts`
- Create: `apps/server/src/admin-service.ts`
- Modify: `apps/server/src/auth-config.ts`
- Modify: `apps/server/src/index.ts`
- Test: `apps/server/test/admin-service.test.ts`

**Interfaces:**
- Consumes: `AdminRpcs`, `ForbiddenAdminError`, `UserBannedError`, `validateBackwardTree`, `validateMarkdownStemBlocks` from `@ahademy/domain`
- Produces:
  - `requireAdminActor` and updated `createAhademyAuthPlugins` (with `admin()` and `emailHarmony()`) in `@ahademy/auth`
  - `AdminStore`, `makeInMemoryAdminStoreLayer`, `AdminRpcHandlersLive` in `apps/server/src/admin-service.ts`

- [ ] **Step 1: Write the failing tests in `packages/auth/test/auth.test.ts` and `apps/server/test/admin-service.test.ts`**

Add to `packages/auth/test/auth.test.ts`:

```ts
import { UserId } from "@ahademy/domain"
import { requireAdminActor } from "../src/index.js"

	it.effect("enforces admin role and rejects banned actors in requireAdminActor", () =>
		Effect.gen(function*() {
			const forbidden = yield* Effect.flip(
				requireAdminActor({
					id: UserId.make("u-student"),
					email: "student@ahademy.vn",
					role: "user",
					banned: false
				})
			)
			expect(forbidden._tag).toBe("ForbiddenAdminError")

			const banned = yield* Effect.flip(
				requireAdminActor({
					id: UserId.make("u-banned-admin"),
					email: "banned@ahademy.vn",
					role: "admin",
					banned: true,
					banReason: "Account compromised"
				})
			)
			expect(banned._tag).toBe("UserBannedError")
		})
	)
```

Create `apps/server/test/admin-service.test.ts`:

```ts
import {
	ConceptId,
	ExamId,
	makeMath3DPreset,
	QuestionId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	AdminStore,
	makeInMemoryAdminStoreLayer
} from "../src/index.js"

describe("AdminStore and moderation workflow", () => {
	const adminUserId = UserId.make("user-admin-1")
	const studentUserId = UserId.make("user-student-1")
	const threadId = ThreadId.make("thread-1")

	const makeTestLayer = () =>
		makeInMemoryAdminStoreLayer({
			users: [
				{
					id: adminUserId,
					email: "admin@ahademy.vn",
					role: "admin",
					banned: false
				},
				{
					id: studentUserId,
					email: "spammer@ahademy.vn",
					role: "user",
					banned: false
				}
			],
			posts: [
				{
					threadId,
					authorId: studentUserId,
					title: "Cau hoi ve hinh chop",
					bodyMarkdown: "Lam sao tinh the tich khoi chop?",
					isHidden: false
				}
			]
		})

	it.effect("allows an admin to publish a university MockExam with a 3D pyramid block", () =>
		Effect.gen(function*() {
			const store = yield* AdminStore
			const pyramid = makeMath3DPreset("pyramid_sabcd")
			const summary = yield* store.upsertMockExam(adminUserId, {
				examId: ExamId.make("uni-math-2026"),
				title: "De thi thu Dai hoc Mon Toan 2026",
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "math",
				durationSeconds: 5400,
				questions: [
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.make("q-3d-1"),
						promptMarkdown: [
							"Cho hinh chop $S.ABCD$:",
							"```math-3d",
							JSON.stringify(pyramid),
							"```"
						].join("\n"),
						options: ["$a^3$", "$2a^3$", "$3a^3$", "$4a^3$"],
						correctOptionIndex: 0,
						explanationMarkdown: "Ap dung cong thuc the tich khoi chop."
					}
				],
				version: 1
			})

			expect(summary.questionCount).toBe(1)
		}).pipe(Effect.provide(makeTestLayer()))
	)

	it.effect("bans a misbehaving user and soft-hides their posts when requested", () =>
		Effect.gen(function*() {
			const store = yield* AdminStore
			const banResult = yield* store.banUserAccount({
				actorUserId: adminUserId,
				targetUserId: studentUserId,
				banReason: "Dang bai spam quang cao",
				hideUserContributions: true
			})

			expect(banResult.banned).toBe(true)
			expect(banResult.hiddenPostCount).toBe(1)

			const posts = yield* store.listCommunityPosts()
			expect(posts[0]?.isHidden).toBe(true)
		}).pipe(Effect.provide(makeTestLayer()))
	)
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @ahademy/auth test`
Expected: FAIL with missing `requireAdminActor`.

- [ ] **Step 3: Implement `admin()` plugin and `requireAdminActor` in `packages/auth` and `AdminStore` in `apps/server`**

Add `"@ahademy/domain": "workspace:*"` to `packages/auth/package.json` dependencies.

Update `packages/auth/src/config.ts`:

```ts
import {
	ForbiddenAdminError,
	UserBannedError,
	type UserId
} from "@ahademy/domain"
import { ServerEnv } from "@ahademy/env/server"
import { betterAuth, type BetterAuthOptions } from "better-auth"
import { admin } from "better-auth/plugins/admin"
import { emailHarmony } from "better-auth-harmony"
import { Context, Effect, Layer } from "effect"

export interface AuthConfig {
	readonly BETTER_AUTH_URL: string
	readonly BETTER_AUTH_SECRET: string
	readonly CORS_ORIGIN: string
	readonly NODE_ENV: "development" | "production" | "test"
}

export interface AuthUserActor {
	readonly id: UserId
	readonly email: string
	readonly name?: string | null | undefined
	readonly image?: string | null | undefined
	readonly role?: "admin" | "user" | null | undefined
	readonly banned?: boolean | null | undefined
	readonly banReason?: string | null | undefined
	readonly banExpires?: Date | null | undefined
}

export interface AuthSessionRecord {
	readonly session: {
		readonly id: string
		readonly userId: string
		readonly expiresAt: Date
	}
	readonly user: AuthUserActor
}

export interface Auth {
	readonly handler: (request: Request) => Promise<Response>
	readonly options: BetterAuthOptions
}

export const createAhademyAuthPlugins = () => [
	admin(),
	emailHarmony({
		allowNormalizedSignin: true
	})
]

export const requireAdminActor = (
	actor: AuthUserActor | undefined
): Effect.Effect<AuthUserActor, ForbiddenAdminError | UserBannedError> =>
	Effect.gen(function*() {
		if (!actor) {
			return yield* new ForbiddenAdminError({
				userId: undefined,
				message: "Authentication required for admin operation"
			})
		}
		if (actor.banned === true) {
			return yield* new UserBannedError({
				userId: actor.id,
				banReason: actor.banReason ?? "Account is banned"
			})
		}
		if (actor.role !== "admin") {
			return yield* new ForbiddenAdminError({
				userId: actor.id,
				message: "Admin role required"
			})
		}
		return actor
	})

export const parseTrustedOrigins = (corsOrigin: string): ReadonlyArray<string> =>
	corsOrigin
		.split(",")
		.map((origin) => origin.trim())
		.filter((origin) => origin.length > 0)

export const makeAuthOptions = (config: AuthConfig): BetterAuthOptions => ({
	appName: "Ahademy",
	baseURL: config.BETTER_AUTH_URL,
	secret: config.BETTER_AUTH_SECRET,
	trustedOrigins: [...parseTrustedOrigins(config.CORS_ORIGIN)],
	advanced: {
		useSecureCookies: config.NODE_ENV === "production"
	},
	plugins: createAhademyAuthPlugins()
})

export const makeAuth = (config: AuthConfig): Auth =>
	betterAuth(makeAuthOptions(config)) as unknown as Auth

export class AuthService extends Context.Service<AuthService, Auth>()(
	"@ahademy/auth/AuthService"
) {}

export const AuthServiceLive: Layer.Layer<AuthService, never, ServerEnv> =
	Layer.effect(
		AuthService,
		Effect.gen(function*() {
			const env = yield* ServerEnv
			return makeAuth({
				BETTER_AUTH_URL: env.BETTER_AUTH_URL,
				BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
				CORS_ORIGIN: env.CORS_ORIGIN,
				NODE_ENV: env.NODE_ENV
			})
		})
	)
```

Create `apps/server/src/admin-service.ts`:

```ts
import {
	type AuthUserActor,
	requireAdminActor
} from "@ahademy/auth"
import {
	AdminRpcs,
	type BanUserResult,
	type CommunityPostRecord,
	type ConceptId,
	type ConceptPack,
	type ConceptSummary,
	type ExamId,
	type ForbiddenAdminError,
	type InvalidBackwardGraphError,
	type InvalidStemBlockError,
	type MockExam,
	type MockExamSummary,
	type ThreadId,
	type UserBannedError,
	type UserId,
	validateBackwardTree,
	validateMarkdownStemBlocks
} from "@ahademy/domain"
import { Context, Effect, Layer } from "effect"

export interface AdminSeedState {
	readonly users?: ReadonlyArray<AuthUserActor> | undefined
	readonly packs?: ReadonlyArray<ConceptPack> | undefined
	readonly exams?: ReadonlyArray<MockExam> | undefined
	readonly posts?: ReadonlyArray<CommunityPostRecord> | undefined
}

export class AdminStore extends Context.Service<
	AdminStore,
	{
		readonly upsertConceptPack: (
			actorUserId: UserId,
			pack: ConceptPack
		) => Effect.Effect<
			ConceptSummary,
			| ForbiddenAdminError
			| UserBannedError
			| InvalidBackwardGraphError
			| InvalidStemBlockError
		>
		readonly upsertMockExam: (
			actorUserId: UserId,
			exam: MockExam
		) => Effect.Effect<
			MockExamSummary,
			ForbiddenAdminError | UserBannedError | InvalidStemBlockError
		>
		readonly updateCommunityPost: (input: {
			readonly actorUserId: UserId
			readonly threadId: ThreadId
			readonly title: string
			readonly bodyMarkdown: string
			readonly isHidden: boolean
		}) => Effect.Effect<
			CommunityPostRecord,
			ForbiddenAdminError | UserBannedError | InvalidStemBlockError
		>
		readonly banUserAccount: (input: {
			readonly actorUserId: UserId
			readonly targetUserId: UserId
			readonly banReason: string
			readonly hideUserContributions: boolean
		}) => Effect.Effect<BanUserResult, ForbiddenAdminError | UserBannedError>
		readonly unbanUserAccount: (input: {
			readonly actorUserId: UserId
			readonly targetUserId: UserId
		}) => Effect.Effect<BanUserResult, ForbiddenAdminError | UserBannedError>
		readonly listCommunityPosts: () => Effect.Effect<
			ReadonlyArray<CommunityPostRecord>
		>
	}
>()("@ahademy/server/AdminStore") {}

export const makeInMemoryAdminStoreLayer = (
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore> => {
	const usersById = new Map<UserId, AuthUserActor>(
		(seed.users ?? []).map((user) => [user.id, user])
	)
	const packsById = new Map<ConceptId, ConceptPack>(
		(seed.packs ?? []).map((pack) => [pack.conceptId, pack])
	)
	const examsById = new Map<ExamId, MockExam>(
		(seed.exams ?? []).map((exam) => [exam.examId, exam])
	)
	const postsById = new Map<ThreadId, CommunityPostRecord>(
		(seed.posts ?? []).map((post) => [post.threadId, post])
	)

	const verifyAdmin = (actorUserId: UserId) =>
		requireAdminActor(usersById.get(actorUserId))

	return Layer.succeed(AdminStore, {
		upsertConceptPack: (actorUserId, pack) =>
			Effect.gen(function*() {
				yield* verifyAdmin(actorUserId)
				yield* validateBackwardTree(pack.backwardTree)
				yield* validateMarkdownStemBlocks(pack.realWorldHook.explanationMarkdown)
				yield* validateMarkdownStemBlocks(pack.analogyBlock.bodyMarkdown)
				packsById.set(pack.conceptId, pack)
				return {
					conceptId: pack.conceptId,
					stage: pack.stage,
					gradeOrTrack: pack.gradeOrTrack,
					subject: pack.subject,
					topicSlug: pack.topicSlug,
					title: pack.title,
					version: pack.version
				}
			}),
		upsertMockExam: (actorUserId, exam) =>
			Effect.gen(function*() {
				yield* verifyAdmin(actorUserId)
				for (const question of exam.questions) {
					yield* validateMarkdownStemBlocks(question.promptMarkdown)
					yield* validateMarkdownStemBlocks(question.explanationMarkdown)
				}
				examsById.set(exam.examId, exam)
				return {
					examId: exam.examId,
					title: exam.title,
					stage: exam.stage,
					gradeOrTrack: exam.gradeOrTrack,
					subject: exam.subject,
					durationSeconds: exam.durationSeconds,
					questionCount: exam.questions.length,
					version: exam.version
				}
			}),
		updateCommunityPost: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				const existing = postsById.get(input.threadId)
				const updated: CommunityPostRecord = {
					threadId: input.threadId,
					authorId: existing?.authorId ?? input.actorUserId,
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					isHidden: input.isHidden
				}
				postsById.set(input.threadId, updated)
				return updated
			}),
		banUserAccount: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				const target = usersById.get(input.targetUserId)
				usersById.set(input.targetUserId, {
					id: input.targetUserId,
					email: target?.email ?? `${input.targetUserId}@ahademy.local`,
					role: target?.role ?? "user",
					banned: true,
					banReason: input.banReason
				})
				let hiddenPostCount = 0
				if (input.hideUserContributions) {
					for (const [id, post] of postsById.entries()) {
						if (post.authorId === input.targetUserId && !post.isHidden) {
							postsById.set(id, { ...post, isHidden: true })
							hiddenPostCount += 1
						}
					}
				}
				return {
					userId: input.targetUserId,
					banned: true,
					banReason: input.banReason,
					hiddenPostCount
				}
			}),
		unbanUserAccount: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				const target = usersById.get(input.targetUserId)
				usersById.set(input.targetUserId, {
					id: input.targetUserId,
					email: target?.email ?? `${input.targetUserId}@ahademy.local`,
					role: target?.role ?? "user",
					banned: false,
					banReason: null
				})
				return {
					userId: input.targetUserId,
					banned: false,
					banReason: "",
					hiddenPostCount: 0
				}
			}),
		listCommunityPosts: () =>
			Effect.sync(() => Array.from(postsById.values()))
	})
}

export const AdminRpcHandlersLive = AdminRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* AdminStore
		return {
			UpsertConceptPack: ({ actorUserId, pack }) =>
				store.upsertConceptPack(actorUserId, pack),
			UpsertMockExam: ({ actorUserId, exam }) =>
				store.upsertMockExam(actorUserId, exam),
			UpdateCommunityPost: (payload) => store.updateCommunityPost(payload),
			BanUserAccount: (payload) => store.banUserAccount(payload),
			UnbanUserAccount: (payload) => store.unbanUserAccount(payload)
		}
	})
)
```

Export `requireAdminActor` and `AuthUserActor` from `apps/server/src/auth-config.ts`, and export `./admin-service.js` from `apps/server/src/index.ts`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @ahademy/auth test && pnpm --filter @ahademy/server test && pnpm typecheck`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/auth apps/server pnpm-lock.yaml
git commit -m "Add better-auth admin plugin, requireAdminActor guard, and AdminStore service"
```

---

### Task 4: 3D-to-2D Axonometric Projector, LRU Cache, and `<StemMarkdownRenderer>` in `@ahademy/ui`

**Files:**
- Modify: `packages/ui/package.json`
- Create: `packages/ui/src/stem/stem-lru-cache.ts`
- Create: `packages/ui/src/stem/math-3d-projector.ts`
- Create: `packages/ui/src/stem/StemMarkdownRenderer.tsx`
- Modify: `packages/ui/src/index.ts`
- Test: `packages/ui/test/stem-markdown.test.tsx`

**Interfaces:**
- Consumes: `StemBlockSpec`, `Math3DBlockSpec`, `decodeStemBlockFence`, `makeMath3DPreset` from `@ahademy/domain`
- Produces: `StemRenderCache`, `projectMath3DToSvg`, `StemMarkdownRenderer` in `@ahademy/ui`

- [ ] **Step 1: Write the failing test in `packages/ui/test/stem-markdown.test.tsx`**

```tsx
import { makeMath3DPreset } from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
	projectMath3DToSvg,
	StemMarkdownRenderer,
	StemRenderCache
} from "../src/index.js"

describe("3D-to-2D axonometric projector, LRU cache, and StemMarkdownRenderer", () => {
	it("projects pyramid_sabcd to 2D SVG with dashed hidden edges in under 5ms", () => {
		const spec = makeMath3DPreset("pyramid_sabcd")
		const start = performance.now()
		const projection = projectMath3DToSvg(spec)
		const elapsedMs = performance.now() - start

		expect(elapsedMs).toBeLessThan(5)
		expect(projection.vertices2D).toHaveLength(5)
		const dashedEdges = projection.edges2D.filter(
			(edge) => edge.strokeDasharray !== undefined
		)
		expect(dashedEdges.length).toBeGreaterThanOrEqual(3)
	})

	it("renders math-3d, bio-diagram, and cs-graph fenced blocks and caches results", () => {
		const cache = new StemRenderCache(64)
		const pyramid = makeMath3DPreset("pyramid_sabcd")
		const markdown = [
			"Cho khoi chop $S.ABCD$:",
			"```math-3d",
			JSON.stringify(pyramid),
			"```",
			"So do pha he di truyen:",
			"```bio-diagram",
			JSON.stringify({
				_tag: "bio-diagram",
				diagramKind: "pedigree",
				nodes: [
					{
						id: "I-1",
						generation: 1,
						sex: "male",
						phenotype: "affected",
						label: "I.1"
					},
					{
						id: "I-2",
						generation: 1,
						sex: "female",
						phenotype: "carrier",
						label: "I.2"
					}
				]
			}),
			"```"
		].join("\n")

		const html = renderToStaticMarkup(
			<StemMarkdownRenderer markdown={markdown} cache={cache} />
		)

		expect(html).toContain('data-stem-block="math-3d"')
		expect(html).toContain('stroke-dasharray="5,5"')
		expect(html).toContain("Xoay 3D")
		expect(html).toContain('data-stem-block="bio-diagram"')
		expect(cache.size()).toBeGreaterThan(0)
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/ui test`
Expected: FAIL with missing `projectMath3DToSvg`, `StemMarkdownRenderer`, `StemRenderCache`.

- [ ] **Step 3: Implement `stem-lru-cache.ts`, `math-3d-projector.ts`, and `StemMarkdownRenderer.tsx`**

Add `"@ahademy/domain": "workspace:*"` and `"effect": "catalog:"` to `packages/ui/package.json` dependencies.

Create `packages/ui/src/stem/stem-lru-cache.ts`:

```ts
export class StemRenderCache<T = unknown> {
	readonly #maxEntries: number
	readonly #store = new Map<string, T>()

	constructor(maxEntries = 256) {
		this.#maxEntries = maxEntries
	}

	getOrCompute(key: string, compute: () => T): T {
		const existing = this.#store.get(key)
		if (existing !== undefined) {
			this.#store.delete(key)
			this.#store.set(key, existing)
			return existing
		}
		const computed = compute()
		if (this.#store.size >= this.#maxEntries) {
			const oldestKey = this.#store.keys().next().value
			if (oldestKey !== undefined) {
				this.#store.delete(oldestKey)
			}
		}
		this.#store.set(key, computed)
		return computed
	}

	size(): number {
		return this.#store.size
	}
}

export const defaultStemRenderCache = new StemRenderCache(256)
```

Create `packages/ui/src/stem/math-3d-projector.ts`:

```ts
import type { Math3DBlockSpec } from "@ahademy/domain"

export interface Projected2DVertex {
	readonly id: string
	readonly x: number
	readonly y: number
	readonly depth: number
	readonly labelLatex: string
}

export interface Projected2DEdge {
	readonly id: string
	readonly x1: number
	readonly y1: number
	readonly x2: number
	readonly y2: number
	readonly strokeDasharray: string | undefined
}

export interface Math3DProjectionResult {
	readonly viewBox: string
	readonly vertices2D: ReadonlyArray<Projected2DVertex>
	readonly edges2D: ReadonlyArray<Projected2DEdge>
}

export const projectMath3DToSvg = (
	spec: Math3DBlockSpec
): Math3DProjectionResult => {
	const azimuthRad = (spec.cameraAzimuthDeg * Math.PI) / 180
	const elevationRad = (spec.cameraElevationDeg * Math.PI) / 180
	const cosA = Math.cos(azimuthRad)
	const sinA = Math.sin(azimuthRad)
	const cosE = Math.cos(elevationRad)
	const sinE = Math.sin(elevationRad)
	const scale = 42
	const centerX = 160
	const centerY = 140

	const verticesById = new Map<string, Projected2DVertex>()
	const vertices2D: Array<Projected2DVertex> = []

	for (const vertex of spec.vertices) {
		const [vx, vy, vz] = vertex.position
		const rx = vx * cosA - vy * sinA
		const ry = vx * sinA + vy * cosA
		const screenX = Number((centerX + rx * scale).toFixed(2))
		const screenY = Number(
			(centerY - (vz * cosE - ry * sinE) * scale).toFixed(2)
		)
		const depth = Number((ry * cosE + vz * sinE).toFixed(3))
		const projected: Projected2DVertex = {
			id: vertex.id,
			x: screenX,
			y: screenY,
			depth,
			labelLatex: vertex.labelLatex
		}
		verticesById.set(vertex.id, projected)
		vertices2D.push(projected)
	}

	const edges2D: Array<Projected2DEdge> = []
	for (const edge of spec.edges) {
		const from = verticesById.get(edge.from)
		const to = verticesById.get(edge.to)
		if (!from || !to) {
			continue
		}
		const isDashed =
			edge.style === "dashed" ||
			(edge.style === "auto" && (from.depth < -0.5 || to.depth < -0.5))
		edges2D.push({
			id: `${edge.from}-${edge.to}`,
			x1: from.x,
			y1: from.y,
			x2: to.x,
			y2: to.y,
			strokeDasharray: isDashed ? "5,5" : undefined
		})
	}

	return {
		viewBox: "0 0 320 240",
		vertices2D,
		edges2D
	}
}
```

Create `packages/ui/src/stem/StemMarkdownRenderer.tsx`:

```tsx
import {
	decodeStemBlockFence,
	type StemBlockSpec
} from "@ahademy/domain"
import { Effect } from "effect"
import { memo, useState } from "react"
import { Badge } from "../ui/badge.js"
import { Button } from "../ui/button.js"
import {
	type Math3DProjectionResult,
	projectMath3DToSvg
} from "./math-3d-projector.js"
import {
	defaultStemRenderCache,
	type StemRenderCache
} from "./stem-lru-cache.js"

const FENCE_SPLIT_REGEX =
	/```(math-2d|math-3d|chem-2d|bio-diagram|cs-graph)\s*\n([\s\S]*?)```/g

export const MemoizedStemFenceBlock = memo(
	function StemFenceBlock({
		language,
		code,
		cache
	}: {
		readonly language: string
		readonly code: string
		readonly cache: StemRenderCache
	}) {
		const [interactive3D, setInteractive3D] = useState(false)
		const cacheKey = `${language}:${code}`

		const decodedOrError = cache.getOrCompute(cacheKey, () =>
			Effect.runSync(Effect.either(decodeStemBlockFence(language, code)))
		) as ReturnType<typeof Effect.runSync<Effect.Effect<any, any>>>

		if (decodedOrError._tag === "Left") {
			return (
				<div
					role="alert"
					data-stem-block="invalid"
					className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
				>
					Loi cu phap khoi hinh {language}: {String(decodedOrError.left.reason)}
				</div>
			)
		}

		const spec = decodedOrError.right as StemBlockSpec

		if (spec._tag === "math-3d") {
			const projection = cache.getOrCompute(
				`proj-3d:${code}`,
				() => projectMath3DToSvg(spec)
			) as Math3DProjectionResult

			return (
				<figure
					data-stem-block="math-3d"
					data-mode={interactive3D ? "interactive-3d" : "axonometric-svg"}
					className="my-3 rounded-xl border bg-card p-3"
				>
					<div className="mb-2 flex items-center justify-between">
						<Badge variant="outline">Hinh khong gian 3D ({spec.preset})</Badge>
						<Button
							type="button"
							size="xs"
							variant="secondary"
							onClick={() => setInteractive3D((prev) => !prev)}
						>
							{interactive3D ? "Hinh bieu dien 2D" : "Xoay 3D"}
						</Button>
					</div>
					<svg
						viewBox={projection.viewBox}
						className="h-56 w-full"
						aria-label={`Hinh khong gian ${spec.preset}`}
					>
						{projection.edges2D.map((edge) => (
							<line
								key={edge.id}
								x1={edge.x1}
								y1={edge.y1}
								x2={edge.x2}
								y2={edge.y2}
								stroke="currentColor"
								strokeWidth={1.75}
								strokeDasharray={edge.strokeDasharray}
							/>
						))}
						{projection.vertices2D.map((vertex) => (
							<g key={vertex.id}>
								<circle cx={vertex.x} cy={vertex.y} r={3} fill="currentColor" />
								<text
									x={vertex.x + 6}
									y={vertex.y - 6}
									fontSize={12}
									fill="currentColor"
								>
									{vertex.labelLatex}
								</text>
							</g>
						))}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "math-2d") {
			return (
				<figure
					data-stem-block="math-2d"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Do thi va vec-to 2D</Badge>
					<svg viewBox="0 0 280 180" className="mt-2 h-44 w-full">
						<line x1={20} y1={90} x2={260} y2={90} stroke="currentColor" />
						<line x1={140} y1={15} x2={140} y2={165} stroke="currentColor" />
						{spec.functions.map((fn) => (
							<text key={fn.id} x={150} y={35} fontSize={12} fill="currentColor">
								{fn.expression}
							</text>
						))}
					</svg>
				</figure>
			)
		}

		if (spec._tag === "chem-2d") {
			return (
				<figure
					data-stem-block="chem-2d"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Cau truc phan tu Hoa hoc</Badge>
					<p className="mt-2 font-mono text-xs">{spec.smiles}</p>
					{spec.caption ? (
						<figcaption className="mt-1 text-xs text-muted-foreground">
							{spec.caption}
						</figcaption>
					) : null}
				</figure>
			)
		}

		if (spec._tag === "bio-diagram") {
			return (
				<figure
					data-stem-block="bio-diagram"
					className="my-3 rounded-xl border bg-card p-3"
				>
					<Badge variant="outline">Sinh hoc ({spec.diagramKind})</Badge>
					<svg viewBox="0 0 320 120" className="mt-2 h-28 w-full">
						{spec.nodes.map((node, index) => {
							const cx = 50 + index * 70
							const cy = 30 + (node.generation - 1) * 45
							const fill =
								node.phenotype === "affected" ? "currentColor" : "none"
							return (
								<g key={node.id}>
									{node.sex === "male" ? (
										<rect
											x={cx - 12}
											y={cy - 12}
											width={24}
											height={24}
											stroke="currentColor"
											fill={fill}
										/>
									) : (
										<circle
											cx={cx}
											cy={cy}
											r={12}
											stroke="currentColor"
											fill={fill}
										/>
									)}
									<text x={cx - 10} y={cy + 26} fontSize={11} fill="currentColor">
										{node.label}
									</text>
								</g>
							)
						})}
					</svg>
				</figure>
			)
		}

		return (
			<figure
				data-stem-block="cs-graph"
				className="my-3 rounded-xl border bg-card p-3"
			>
				<Badge variant="outline">Tin hoc (Do thi va Cay)</Badge>
				<svg viewBox="0 0 320 160" className="mt-2 h-36 w-full">
					{spec.nodes.map((node) => (
						<g key={node.id}>
							<circle
								cx={node.x}
								cy={node.y}
								r={14}
								stroke="currentColor"
								fill="none"
							/>
							<text
								x={node.x - 5}
								y={node.y + 4}
								fontSize={11}
								fill="currentColor"
							>
								{node.label}
							</text>
						</g>
					))}
				</svg>
			</figure>
		)
	},
	(prev, next) =>
		prev.language === next.language &&
		prev.code === next.code &&
		prev.cache === next.cache
)

export const StemMarkdownRenderer = memo(function StemMarkdownRenderer({
	markdown,
	cache = defaultStemRenderCache
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
}) {
	const segments: Array<
		| { readonly kind: "prose"; readonly text: string }
		| { readonly kind: "fence"; readonly language: string; readonly code: string }
	> = []

	let lastIndex = 0
	for (const match of markdown.matchAll(FENCE_SPLIT_REGEX)) {
		const matchIndex = match.index ?? 0
		if (matchIndex > lastIndex) {
			segments.push({
				kind: "prose",
				text: markdown.slice(lastIndex, matchIndex).trim()
			})
		}
		const language = match[1]
		const code = match[2]
		if (language !== undefined && code !== undefined) {
			segments.push({
				kind: "fence",
				language,
				code: code.trim()
			})
		}
		lastIndex = matchIndex + match[0].length
	}
	if (lastIndex < markdown.length) {
		const trailing = markdown.slice(lastIndex).trim()
		if (trailing.length > 0) {
			segments.push({ kind: "prose", text: trailing })
		}
	}

	return (
		<div className="space-y-2" data-slot="stem-markdown">
			{segments.map((segment, idx) =>
				segment.kind === "prose" ? (
					<p key={`prose-${idx}`}>{segment.text}</p>
				) : (
					<MemoizedStemFenceBlock
						key={`fence-${idx}-${segment.language}`}
						language={segment.language}
						code={segment.code}
						cache={cache}
					/>
				)
			)}
		</div>
	)
})
```

Export `./stem/stem-lru-cache.js`, `./stem/math-3d-projector.js`, and `./stem/StemMarkdownRenderer.js` from `packages/ui/src/index.ts`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/ui test && pnpm --filter @ahademy/ui typecheck`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/ui pnpm-lock.yaml
git commit -m "Add 3D-to-2D axonometric SVG projector, LRU cache, and StemMarkdownRenderer in @ahademy/ui"
```

---

### Task 5: Zero-Lag `<AdminExamBuilder>` and `<ConceptReader>` Upgrade in `@ahademy/web`

**Files:**
- Create: `apps/web/src/AdminExamBuilder.tsx`
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/src/index.ts`
- Test: `apps/web/test/AdminExamBuilder.test.tsx`

**Interfaces:**
- Consumes: `MockExam`, `makeMath3DPreset` from `@ahademy/domain`; `StemMarkdownRenderer`, `Button`, `Card`, `Badge` from `@ahademy/ui`
- Produces: `AdminExamBuilder` in `apps/web/src/AdminExamBuilder.tsx`

- [ ] **Step 1: Write the failing test in `apps/web/test/AdminExamBuilder.test.tsx`**

```tsx
import { ExamId, QuestionId } from "@ahademy/domain"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AdminExamBuilder } from "../src/index.js"

describe("AdminExamBuilder single-active-editor performance boundary", () => {
	it("mounts only one active question editor while rendering all other questions as read-only preview cards", () => {
		const exam = {
			examId: ExamId.make("exam-uni-2026"),
			title: "De thi thu THPT Quoc Gia 2026",
			stage: "high_school" as const,
			gradeOrTrack: "12",
			subject: "math" as const,
			durationSeconds: 5400,
			questions: [
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-1"),
					promptMarkdown: "Cau 1: Tinh the tich khoi chop $S.ABCD$.",
					options: ["$a^3$", "$2a^3$", "$3a^3$", "$4a^3$"] as const,
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Loi giai cau 1."
				},
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-2"),
					promptMarkdown: "Cau 2: Tim cuc tri ham so.",
					options: ["1", "2", "3", "4"] as const,
					correctOptionIndex: 1 as const,
					explanationMarkdown: "Loi giai cau 2."
				},
				{
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.make("q-3"),
					promptMarkdown: "Cau 3: Tich phan xac dinh.",
					options: ["0", "1", "2", "3"] as const,
					correctOptionIndex: 2 as const,
					explanationMarkdown: "Loi giai cau 3."
				}
			],
			version: 1
		}

		const html = renderToStaticMarkup(
			<AdminExamBuilder exam={exam} initialActiveQuestionId={QuestionId.make("q-2")} />
		)

		const activeEditors = html.match(/data-slot="active-question-editor"/g) ?? []
		const readOnlyCards = html.match(/data-slot="readonly-question-card"/g) ?? []

		expect(activeEditors).toHaveLength(1)
		expect(readOnlyCards).toHaveLength(2)
		expect(html).toContain("Chen khoi chop S.ABCD")
		expect(html).toContain("Chen so do pha he Sinh hoc")
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test`
Expected: FAIL with missing `AdminExamBuilder`.

- [ ] **Step 3: Implement `apps/web/src/AdminExamBuilder.tsx` and update `ConceptReader.tsx`**

Create `apps/web/src/AdminExamBuilder.tsx`:

```tsx
import {
	makeMath3DPreset,
	type MockExam,
	type QuestionId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useRef, useState } from "react"

export function AdminExamBuilder({
	exam,
	initialActiveQuestionId,
	onSaveQuestionMarkdown
}: {
	readonly exam: MockExam
	readonly initialActiveQuestionId?: QuestionId | undefined
	readonly onSaveQuestionMarkdown?:
		| ((questionId: QuestionId, promptMarkdown: string) => void)
		| undefined
}) {
	const [activeQuestionId, setActiveQuestionId] = useState<QuestionId | undefined>(
		initialActiveQuestionId ?? exam.questions[0]?.questionId
	)
	const [draftPrompts, setDraftPrompts] = useState<Record<string, string>>({})
	const unassignedRef = useRef<HTMLTextAreaElement | null>(null)

	const appendStemFenceToActive = (
		questionId: QuestionId,
		currentMarkdown: string,
		language: string,
		payload: unknown
	) => {
		const fenceBlock = `\n\`\`\`${language}\n${JSON.stringify(payload, null, 2)}\n\`\`\``
		const currentDraft =
			unassignedRef.current?.value ??
			draftPrompts[questionId] ??
			currentMarkdown
		const updated = `${currentDraft}${fenceBlock}`
		if (unassignedRef.current) {
			unassignedRef.current.value = updated
		}
		setDraftPrompts((prev) => ({ ...prev, [questionId]: updated }))
	}

	return (
		<section aria-label="Trinh soan thao de thi Admin" className="space-y-4">
			<header className="flex items-center justify-between">
				<div>
					<Badge variant="secondary">{exam.subject}</Badge>
					<h1 className="text-xl font-semibold">{exam.title}</h1>
				</div>
				<Badge variant="outline">{exam.questions.length} cau hoi</Badge>
			</header>

			<div className="space-y-3">
				{exam.questions.map((question, index) => {
					const isActive = question.questionId === activeQuestionId
					const currentPrompt =
						draftPrompts[question.questionId] ?? question.promptMarkdown

					if (!isActive) {
						return (
							<Card
								key={question.questionId}
								data-slot="readonly-question-card"
								size="sm"
							>
								<CardHeader className="flex flex-row items-center justify-between">
									<CardTitle>Cau {index + 1}</CardTitle>
									<Button
										type="button"
										size="xs"
										variant="outline"
										onClick={() => setActiveQuestionId(question.questionId)}
									>
										Chinh sua cau nay
									</Button>
								</CardHeader>
								<CardContent>
									<StemMarkdownRenderer markdown={currentPrompt} />
								</CardContent>
							</Card>
						)
					}

					return (
						<Card
							key={question.questionId}
							data-slot="active-question-editor"
						>
							<CardHeader>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<CardTitle>Dang soan thao Cau {index + 1}</CardTitle>
									<div className="flex flex-wrap gap-1.5">
										<Button
											type="button"
											size="xs"
											variant="secondary"
											onClick={() =>
												appendStemFenceToActive(
													question.questionId,
													currentPrompt,
													"math-3d",
													makeMath3DPreset("pyramid_sabcd")
												)
											}
										>
											Chen khoi chop S.ABCD
										</Button>
										<Button
											type="button"
											size="xs"
											variant="secondary"
											onClick={() =>
												appendStemFenceToActive(
													question.questionId,
													currentPrompt,
													"bio-diagram",
													{
														_tag: "bio-diagram",
														diagramKind: "pedigree",
														nodes: [
															{
																id: "I-1",
																generation: 1,
																sex: "male",
																phenotype: "affected",
																label: "I.1"
															},
															{
																id: "I-2",
																generation: 1,
																sex: "female",
																phenotype: "unaffected",
																label: "I.2"
															}
														]
													}
												)
											}
										>
											Chen so do pha he Sinh hoc
										</Button>
									</div>
								</div>
							</CardHeader>
							<CardContent className="grid gap-4 md:grid-cols-2">
								<div>
									<textarea
										ref={unassignedRef}
										defaultValue={currentPrompt}
										aria-label={`Noi dung Markdown Cau ${index + 1}`}
										className="min-h-40 w-full rounded-lg border bg-background p-3 font-mono text-sm"
										onBlur={(event) => {
											const nextMarkdown = event.currentTarget.value
											setDraftPrompts((prev) => ({
												...prev,
												[question.questionId]: nextMarkdown
											}))
											onSaveQuestionMarkdown?.(
												question.questionId,
												nextMarkdown
											)
										}}
									/>
								</div>
								<div>
									<StemMarkdownRenderer markdown={currentPrompt} />
								</div>
							</CardContent>
						</Card>
					)
				})}
			</div>
		</section>
	)
}
```

Update `apps/web/src/ConceptReader.tsx` to render `pack.realWorldHook.explanationMarkdown` and `pack.analogyBlock.bodyMarkdown` through `<StemMarkdownRenderer>` from `@ahademy/ui`, and export `AdminExamBuilder` from `apps/web/src/index.ts`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/web test && pnpm typecheck && pnpm lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web
git commit -m "Add zero-lag single-active-editor AdminExamBuilder and wire StemMarkdownRenderer in ConceptReader"
```
