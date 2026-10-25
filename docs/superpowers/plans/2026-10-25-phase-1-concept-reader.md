# Phase 1 Concept Reader and Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Tracebook monorepo foundation, domain schemas, `BackwardStepperMachine` statechart, `CurriculumRpcs` over Cloudflare Workers with R2 and PlanetScale Hyperdrive, `better-auth` with `better-auth-harmony`, the offline `content-cli` validator, and the four-stage Concept Reader web UI.

**Architecture:** `packages/domain` defines shared Effect v4 schemas, branded IDs, `RpcGroup` contracts, and `@typeonce/effect-machine` statecharts with zero framework dependencies. `apps/server` runs on Cloudflare Workers, authenticating users via `better-auth` plus `better-auth-harmony`, serving `CurriculumRpcs` backed by PlanetScale index queries over Hyperdrive and immutable `ConceptPack` JSON files from Cloudflare R2. `apps/web` renders the four-stage learning flow using React 19, TanStack Router, `@effect/atom-react`, and `@typeonce/effect-machine-react`.

**Tech Stack:** Effect v4 (`effect@4.0.5`), `@typeonce/effect-machine`, `@typeonce/effect-machine-react`, `@effect/atom-react`, `@effect/vitest`, TanStack Router, React 19, Tailwind CSS v4, `@base-ui/react`, Cloudflare Workers, Cloudflare R2, Cloudflare Hyperdrive, PlanetScale, `better-auth`, `better-auth-harmony`, `vite-plus`, `@effect/tsgo`, `oxlint`, `oxfmt`.

## Global Constraints

- Effect version is pinned to `4.0.5` across all workspace packages through the `pnpm-workspace.yaml` catalog.
- Zero paid server-side AI calls at runtime. All `ConceptPack` payloads are generated and validated offline via `packages/content-cli`.
- Every entity identifier uses a branded Effect Schema type from `packages/domain/src/ids.ts`.
- All domain terms follow `CONTEXT.md`: `EducationStage`, `GradeOrTrack`, `Subject`, `Topic`, `Concept`, `ConceptPack`, `RealWorldHook`, `AnalogyBlock`, `BackwardTree`, `GoalNode`, `FormulaOrRuleNode`, `GivenFactNode`, and `ForwardExecution`.
- Every expected domain error extends `Schema.TaggedErrorClass` in `packages/domain/src/errors.ts`.

---

### Task 1: Workspace Configuration and Domain Schemas (`packages/domain`)

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/ids.ts`
- Create: `packages/domain/src/errors.ts`
- Create: `packages/domain/src/curriculum.ts`
- Create: `packages/domain/src/index.ts`
- Test: `packages/domain/test/curriculum.test.ts`

**Interfaces:**
- Consumes: `effect` (`Schema`, `Effect`)
- Produces:
	- `ConceptId`, `QuestionId`, `ExamId`, `ExamAttemptId`, `ThreadId`, `UserId`, `BackwardNodeId` in `packages/domain/src/ids.ts`
	- `ConceptNotFoundError`, `InvalidBackwardGraphError`, `UnauthorizedError` in `packages/domain/src/errors.ts`
	- `EducationStage`, `Subject`, `RealWorldHook`, `AnalogyBlock`, `GoalNode`, `FormulaOrRuleNode`, `GivenFactNode`, `BackwardNode`, `BackwardTree`, `ForwardStep`, `ForwardExecution`, `ConceptSummary`, `ConceptPack`, `validateBackwardTree` in `packages/domain/src/curriculum.ts`

- [ ] **Step 1: Create root workspace configuration and `packages/domain` manifest**

Create `pnpm-workspace.yaml`:

```yaml
packages:
  - apps/*
  - packages/*

catalog:
  "@base-ui/react": ^1.2.0
  "@effect/atom-react": 4.0.5
  "@effect/platform-node": 4.0.5
  "@effect/sql-pg": 4.0.5
  "@effect/tsgo": ^0.16.3
  "@effect/vitest": 4.0.5
  "@tailwindcss/vite": 4.3.3
  "@tanstack/react-router": ^1.114.0
  "@typeonce/effect-machine": ^0.29.0
  "@typeonce/effect-machine-react": ^0.29.0
  "@typeonce/oxlint-plugin-effect-machine": ^0.29.0
  "@types/node": 24.12.4
  "@types/react": ~19.3.0
  "@types/react-dom": ~19.3.0
  better-auth: ^1.2.7
  better-auth-harmony: ^1.0.4
  effect: 4.0.5
  oxlint: ^1.42.0
  react: 19.3.0
  react-dom: 19.3.0
  tailwindcss: 4.3.3
  typescript: ^5.8.2
  vite: ^7.2.7
  vitest: ^4.1.10
  wrangler: ^4.14.0
```

Create `package.json`:

```json
{
	"name": "@tracebook/monorepo",
	"private": true,
	"type": "module",
	"packageManager": "pnpm@10.17.1",
	"scripts": {
		"build": "pnpm --recursive run build",
		"typecheck": "pnpm --recursive run typecheck",
		"lint": "oxlint",
		"test": "vitest run"
	},
	"devDependencies": {
		"@effect/tsgo": "catalog:",
		"@effect/vitest": "catalog:",
		"@typeonce/oxlint-plugin-effect-machine": "catalog:",
		"@types/node": "catalog:",
		"effect": "catalog:",
		"oxlint": "catalog:",
		"typescript": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `tsconfig.base.json`:

```json
{
	"compilerOptions": {
		"target": "ES2023",
		"module": "NodeNext",
		"moduleResolution": "NodeNext",
		"strict": true,
		"exactOptionalPropertyTypes": true,
		"noUncheckedIndexedAccess": true,
		"skipLibCheck": true,
		"declaration": true,
		"sourceMap": true
	}
}
```

Create `packages/domain/package.json`:

```json
{
	"name": "@tracebook/domain",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"exports": {
		".": "./src/index.ts"
	},
	"scripts": {
		"typecheck": "tsc --noEmit",
		"test": "vitest run"
	},
	"dependencies": {
		"@typeonce/effect-machine": "catalog:",
		"effect": "catalog:"
	},
	"devDependencies": {
		"@effect/vitest": "catalog:",
		"typescript": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `packages/domain/tsconfig.json`:

```json
{
	"extends": "../../tsconfig.base.json",
	"compilerOptions": {
		"rootDir": ".",
		"noEmit": true
	},
	"include": ["src/**/*", "test/**/*"]
}
```

- [ ] **Step 2: Write the failing test in `packages/domain/test/curriculum.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect, Exit } from "effect"
import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	validateBackwardTree
} from "../src/index.js"

describe("Curriculum domain schemas and BackwardTree validation", () => {
	it.effect("accepts a valid BackwardTree where all leaves are GivenFactNodes", () =>
		Effect.gen(function*() {
			const pack = ConceptPack.makeUnsafe({
				conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
				version: 1,
				stage: "high_school",
				gradeOrTrack: "grade_10",
				subject: "chemistry",
				topicSlug: "luong-chat",
				title: "Tinh khoi luong chat tu so mol",
				realWorldHook: {
					phenomenonQuestion: "Lam sao nha may duoc pham pha dung lieu luong thuoc trong moi vien nen?",
					explanationMarkdown: "Nha hoa hoc dem phan tu theo bo goi la mol de can chinh xac khoi luong."
				},
				analogyBlock: {
					title: "Mol giong nhu mot ta trung ngoai cho",
					bodyMarkdown: "Thay vi dem tung qua trung, ta dem theo chuc hoac ta. Moi loai trung nang khac nhau."
				},
				backwardTree: {
					goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					nodes: [
						{
							_tag: "GoalNode",
							nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
							targetSymbol: "m",
							promptQuestion: "De tinh khoi luong m cua Fe2O3, ta can cong thuc nao?",
							correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
							distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-wrong-volume")]
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
							formulaLatex: "m = n \\times M",
							explanation: "Khoi luong bang so mol nhan voi khoi luong mol.",
							requiredNodeIds: [
								BackwardNodeId.makeUnsafe("given-mol"),
								BackwardNodeId.makeUnsafe("given-molar-mass")
							],
							distractorHint: undefined
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("rule-wrong-volume"),
							formulaLatex: "n = \\frac{V}{24.79}",
							explanation: "Cong thuc the tich khi o dkc.",
							requiredNodeIds: [],
							distractorHint: "De bai khong cho chat khi hay the tich V. Ta dang can tinh khoi luong m."
						},
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("given-mol"),
							factLabel: "n = 0.2 mol",
							valueText: "0.2 mol"
						},
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
							factLabel: "M(Fe2O3) = 160 g/mol",
							valueText: "160 g/mol"
						}
					]
				},
				forwardExecution: {
					steps: [
						{
							stepNumber: 1,
							description: "Lay so mol n = 0.2 mol va M = 160 g/mol tu de bai.",
							latexExpression: "n = 0.2, \\quad M = 160"
						},
						{
							stepNumber: 2,
							description: "Ap dung cong thuc tinh khoi luong.",
							latexExpression: "m = 0.2 \\times 160 = 32\\text{ (g)}"
						}
					],
					finalAnswerText: "32 g"
				}
			})

			const validated = yield* validateBackwardTree(pack.backwardTree)
			expect(validated.goalNodeId).toBe(BackwardNodeId.makeUnsafe("goal-mass"))
		})
	)

	it.effect("rejects a BackwardTree when a FormulaOrRuleNode has no required inputs", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-empty"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-empty"),
						formulaLatex: "x = y",
						explanation: "Missing leaf nodes",
						requiredNodeIds: [],
						distractorHint: undefined
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm install && pnpm --filter @tracebook/domain test`
Expected: FAIL with `Cannot find module '../src/index.js'`

- [ ] **Step 4: Implement `ids.ts`, `errors.ts`, `curriculum.ts`, and `index.ts`**

Create `packages/domain/src/ids.ts`:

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

export const BackwardNodeId = Schema.String.pipe(Schema.brand("BackwardNodeId"))
export type BackwardNodeId = typeof BackwardNodeId.Type
```

Create `packages/domain/src/errors.ts`:

```ts
import { Schema } from "effect"
import { ConceptId } from "./ids.js"

export class ConceptNotFoundError extends Schema.TaggedErrorClass<ConceptNotFoundError>()(
	"ConceptNotFoundError",
	{
		conceptId: ConceptId
	}
) {}

export class InvalidBackwardGraphError extends Schema.TaggedErrorClass<InvalidBackwardGraphError>()(
	"InvalidBackwardGraphError",
	{
		reason: Schema.String
	}
) {}

export class UnauthorizedError extends Schema.TaggedErrorClass<UnauthorizedError>()(
	"UnauthorizedError",
	{
		message: Schema.String
	}
) {}
```

Create `packages/domain/src/curriculum.ts`:

```ts
import { Effect, Schema } from "effect"
import { InvalidBackwardGraphError } from "./errors.js"
import { BackwardNodeId, ConceptId } from "./ids.js"

export const EducationStage = Schema.Literals([
	"primary",
	"middle",
	"high_school",
	"university"
])
export type EducationStage = typeof EducationStage.Type

export const Subject = Schema.Literals(["math", "physics", "chemistry"])
export type Subject = typeof Subject.Type

export const RealWorldHook = Schema.Struct({
	phenomenonQuestion: Schema.String,
	explanationMarkdown: Schema.String
})
export type RealWorldHook = typeof RealWorldHook.Type

export const AnalogyBlock = Schema.Struct({
	title: Schema.String,
	bodyMarkdown: Schema.String
})
export type AnalogyBlock = typeof AnalogyBlock.Type

export const GoalNode = Schema.Struct({
	_tag: Schema.Literal("GoalNode"),
	nodeId: BackwardNodeId,
	targetSymbol: Schema.String,
	promptQuestion: Schema.String,
	correctRuleNodeId: BackwardNodeId,
	distractorRuleNodeIds: Schema.Array(BackwardNodeId)
})
export type GoalNode = typeof GoalNode.Type

export const FormulaOrRuleNode = Schema.Struct({
	_tag: Schema.Literal("FormulaOrRuleNode"),
	nodeId: BackwardNodeId,
	formulaLatex: Schema.String,
	explanation: Schema.String,
	requiredNodeIds: Schema.Array(BackwardNodeId),
	distractorHint: Schema.UndefinedOr(Schema.String)
})
export type FormulaOrRuleNode = typeof FormulaOrRuleNode.Type

export const GivenFactNode = Schema.Struct({
	_tag: Schema.Literal("GivenFactNode"),
	nodeId: BackwardNodeId,
	factLabel: Schema.String,
	valueText: Schema.String
})
export type GivenFactNode = typeof GivenFactNode.Type

export const BackwardNode = Schema.Union([
	GoalNode,
	FormulaOrRuleNode,
	GivenFactNode
])
export type BackwardNode = typeof BackwardNode.Type

export const BackwardTree = Schema.Struct({
	goalNodeId: BackwardNodeId,
	nodes: Schema.Array(BackwardNode)
})
export type BackwardTree = typeof BackwardTree.Type

export const ForwardStep = Schema.Struct({
	stepNumber: Schema.Number,
	description: Schema.String,
	latexExpression: Schema.String
})
export type ForwardStep = typeof ForwardStep.Type

export const ForwardExecution = Schema.Struct({
	steps: Schema.Array(ForwardStep),
	finalAnswerText: Schema.String
})
export type ForwardExecution = typeof ForwardExecution.Type

export const ConceptSummary = Schema.Struct({
	conceptId: ConceptId,
	stage: EducationStage,
	gradeOrTrack: Schema.String,
	subject: Subject,
	topicSlug: Schema.String,
	title: Schema.String,
	version: Schema.Number
})
export type ConceptSummary = typeof ConceptSummary.Type

export const ConceptPack = Schema.Struct({
	conceptId: ConceptId,
	version: Schema.Number,
	stage: EducationStage,
	gradeOrTrack: Schema.String,
	subject: Subject,
	topicSlug: Schema.String,
	title: Schema.String,
	realWorldHook: RealWorldHook,
	analogyBlock: AnalogyBlock,
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution
})
export type ConceptPack = typeof ConceptPack.Type

export const validateBackwardTree = (
	tree: BackwardTree
): Effect.Effect<BackwardTree, InvalidBackwardGraphError> =>
	Effect.gen(function*() {
		const byId = new Map<BackwardNodeId, BackwardNode>()
		for (const node of tree.nodes) {
			if (byId.has(node.nodeId)) {
				return yield* new InvalidBackwardGraphError({
					reason: `Duplicate nodeId ${node.nodeId}`
				})
			}
			byId.set(node.nodeId, node)
		}

		const goal = byId.get(tree.goalNodeId)
		if (!goal || goal._tag !== "GoalNode") {
			return yield* new InvalidBackwardGraphError({
				reason: `Missing GoalNode for goalNodeId ${tree.goalNodeId}`
			})
		}

		const visiting = new Set<BackwardNodeId>()
		const visited = new Set<BackwardNodeId>()

		const walkActiveChain = (
			nodeId: BackwardNodeId
		): Effect.Effect<void, InvalidBackwardGraphError> =>
			Effect.gen(function*() {
				if (visiting.has(nodeId)) {
					return yield* new InvalidBackwardGraphError({
						reason: `Cycle detected at ${nodeId}`
					})
				}
				if (visited.has(nodeId)) {
					return
				}
				const node = byId.get(nodeId)
				if (!node) {
					return yield* new InvalidBackwardGraphError({
						reason: `Referenced node ${nodeId} does not exist`
					})
				}

				visiting.add(nodeId)
				if (node._tag === "GoalNode") {
					for (const distractorId of node.distractorRuleNodeIds) {
						const distractor = byId.get(distractorId)
						if (!distractor || distractor._tag !== "FormulaOrRuleNode") {
							return yield* new InvalidBackwardGraphError({
								reason: `Invalid distractor node ${distractorId}`
							})
						}
					}
					yield* walkActiveChain(node.correctRuleNodeId)
				} else if (node._tag === "FormulaOrRuleNode") {
					if (node.requiredNodeIds.length === 0) {
						return yield* new InvalidBackwardGraphError({
							reason: `Active FormulaOrRuleNode ${node.nodeId} must require at least one child node`
						})
					}
					for (const childId of node.requiredNodeIds) {
						yield* walkActiveChain(childId)
					}
				}
				visiting.delete(nodeId)
				visited.add(nodeId)
			})

		yield* walkActiveChain(tree.goalNodeId)
		return tree
	})
```

Create `packages/domain/src/index.ts`:

```ts
export * from "./ids.js"
export * from "./errors.js"
export * from "./curriculum.js"
```

- [ ] **Step 5: Run test to verify it passes and commit**

Run: `pnpm --filter @tracebook/domain test && pnpm --filter @tracebook/domain typecheck`
Expected: PASS (2 tests passing, 0 type errors)

```bash
git add package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json packages/domain
git commit -m "Add workspace catalog and curriculum domain schemas"
```

---

### Task 2: Backward Stepper Statechart (`packages/domain/src/machines/backward-stepper.ts`)

**Files:**
- Create: `packages/domain/src/machines/backward-stepper.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/test/backward-stepper.test.ts`

**Interfaces:**
- Consumes: `BackwardNodeId`, `BackwardTree` from `packages/domain/src/curriculum.ts`; `Machine` from `@typeonce/effect-machine`
- Produces: `BackwardStepperRoot`, `BackwardStepperEvents`, `BackwardStepperMachine` in `packages/domain/src/machines/backward-stepper.ts`

- [ ] **Step 1: Write the failing statechart test in `packages/domain/test/backward-stepper.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { MachineTest } from "@typeonce/effect-machine/testing"
import { Effect } from "effect"
import {
	BackwardNodeId,
	BackwardStepperMachine,
	type BackwardTree
} from "../src/index.js"

const sampleTree: BackwardTree = {
	goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
	nodes: [
		{
			_tag: "GoalNode",
			nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			targetSymbol: "m",
			promptQuestion: "De tinh khoi luong m cua Fe2O3, ta can cong thuc nao?",
			correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
			distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-wrong-volume")]
		},
		{
			_tag: "FormulaOrRuleNode",
			nodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
			formulaLatex: "m = n \\times M",
			explanation: "Khoi luong bang so mol nhan voi khoi luong mol.",
			requiredNodeIds: [
				BackwardNodeId.makeUnsafe("given-mol"),
				BackwardNodeId.makeUnsafe("given-molar-mass")
			],
			distractorHint: undefined
		},
		{
			_tag: "FormulaOrRuleNode",
			nodeId: BackwardNodeId.makeUnsafe("rule-wrong-volume"),
			formulaLatex: "n = \\frac{V}{24.79}",
			explanation: "Cong thuc the tich khi.",
			requiredNodeIds: [],
			distractorHint: "De bai khong cho the tich khi V."
		},
		{
			_tag: "GivenFactNode",
			nodeId: BackwardNodeId.makeUnsafe("given-mol"),
			factLabel: "n = 0.2 mol",
			valueText: "0.2 mol"
		},
		{
			_tag: "GivenFactNode",
			nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
			factLabel: "M = 160 g/mol",
			valueText: "160 g/mol"
		}
	]
}

describe("BackwardStepperMachine", () => {
	it.effect("transitions through wrong hint, correct rule selection, backward completion, and forward calculation", () =>
		Effect.gen(function*() {
			const trace = yield* MachineTest.run(BackwardStepperMachine, {
				input: sampleTree,
				events: [
					{ _tag: "StartStepping" },
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-wrong-volume")
					},
					{ _tag: "DismissHint" },
					{
						_tag: "SelectCandidateRule",
						ruleNodeId: BackwardNodeId.makeUnsafe("rule-mass-from-mol")
					},
					{ _tag: "FlipToForward" }
				]
			})

			yield* MachineTest.verify(BackwardStepperMachine, trace)
			const finalStep = trace.steps[trace.steps.length - 1]
			expect(finalStep?.snapshot.configuration).toContain("ForwardCalculation")
			expect(finalStep?.snapshot.root.resolvedNodeIds).toEqual([
				BackwardNodeId.makeUnsafe("goal-mass"),
				BackwardNodeId.makeUnsafe("rule-mass-from-mol"),
				BackwardNodeId.makeUnsafe("given-mol"),
				BackwardNodeId.makeUnsafe("given-molar-mass")
			])
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @tracebook/domain test`
Expected: FAIL with `BackwardStepperMachine is not exported`

- [ ] **Step 3: Implement `packages/domain/src/machines/backward-stepper.ts` and export it**

Create `packages/domain/src/machines/backward-stepper.ts`:

```ts
import { Machine } from "@typeonce/effect-machine"
import { Schema } from "effect"
import { BackwardTree } from "../curriculum.js"
import { BackwardNodeId } from "../ids.js"

export const BackwardStepperRoot = Machine.state({
	fields: {
		tree: BackwardTree,
		resolvedNodeIds: Schema.Array(BackwardNodeId),
		pendingTargetIds: Schema.Array(BackwardNodeId)
	},
	states: {
		ViewingGoal: {},
		SelectingPrerequisite: {
			fields: {
				activeTargetId: BackwardNodeId
			}
		},
		RevealingHint: {
			fields: {
				activeTargetId: BackwardNodeId,
				hintMessage: Schema.String
			}
		},
		BackwardComplete: {},
		ForwardCalculation: {}
	}
})

export const BackwardStepperEvents = Machine.events({
	StartStepping: {},
	SelectCandidateRule: {
		ruleNodeId: BackwardNodeId
	},
	DismissHint: {},
	FlipToForward: {},
	ResetTree: {}
})

const stepRuleSelection = (
	tree: BackwardTree,
	resolvedNodeIds: ReadonlyArray<BackwardNodeId>,
	pendingTargetIds: ReadonlyArray<BackwardNodeId>,
	activeTargetId: BackwardNodeId,
	ruleNodeId: BackwardNodeId
) => {
	const byId = new Map(tree.nodes.map((node) => [node.nodeId, node]))
	const targetNode = byId.get(activeTargetId)
	const selectedRule = byId.get(ruleNodeId)

	if (
		!targetNode ||
		targetNode._tag !== "GoalNode" ||
		!selectedRule ||
		selectedRule._tag !== "FormulaOrRuleNode" ||
		targetNode.correctRuleNodeId !== ruleNodeId
	) {
		const hintMessage =
			selectedRule && selectedRule._tag === "FormulaOrRuleNode" && selectedRule.distractorHint
				? selectedRule.distractorHint
				: "Cong thuc nay khong dan truc tiep toi dai luong can tim."
		return {
			kind: "wrong" as const,
			hintMessage
		}
	}

	const nextResolved = new Set<BackwardNodeId>(resolvedNodeIds)
	nextResolved.add(activeTargetId)
	nextResolved.add(ruleNodeId)

	const nextPending = pendingTargetIds.filter((id) => id !== activeTargetId)
	for (const reqId of selectedRule.requiredNodeIds) {
		const reqNode = byId.get(reqId)
		if (reqNode?._tag === "GivenFactNode") {
			nextResolved.add(reqId)
		} else if (reqNode) {
			nextPending.push(reqId)
		}
	}

	return {
		kind: "correct" as const,
		resolvedNodeIds: Array.from(nextResolved),
		pendingTargetIds: nextPending
	}
}

export const BackwardStepperMachine = Machine.make({
	root: BackwardStepperRoot,
	input: BackwardTree,
	events: BackwardStepperEvents,
	branches: {
		evaluateRule: {
			wrong: {
				target: "RevealingHint",
				title: "Distractor formula selected"
			},
			nextTarget: {
				target: "SelectingPrerequisite",
				update: "root",
				title: "Advance to next unresolved prerequisite"
			},
			complete: {
				target: "BackwardComplete",
				update: "root",
				title: "All branches connected to GivenFactNodes"
			}
		}
	}
}).handle({
	root: ({ input }) => ({
		tree: input,
		resolvedNodeIds: [],
		pendingTargetIds: [input.goalNodeId]
	}),
	initial: {
		target: "ViewingGoal"
	},
	on: {
		ResetTree: {
			target: "ViewingGoal",
			update: "root",
			data: ({ root }) => ({
				target: {},
				update: {
					tree: root.tree,
					resolvedNodeIds: [],
					pendingTargetIds: [root.tree.goalNodeId]
				}
			})
		}
	},
	states: {
		ViewingGoal: {
			on: {
				StartStepping: {
					target: "SelectingPrerequisite",
					data: ({ root }) => ({
						activeTargetId: root.tree.goalNodeId
					})
				}
			}
		},
		SelectingPrerequisite: {
			on: {
				SelectCandidateRule: {
					branches: "evaluateRule",
					resolve: ({ event, root, select, state }) => {
						const outcome = stepRuleSelection(
							root.tree,
							root.resolvedNodeIds,
							root.pendingTargetIds,
							state.activeTargetId,
							event.ruleNodeId
						)
						if (outcome.kind === "wrong") {
							return select.wrong({
								data: {
									activeTargetId: state.activeTargetId,
									hintMessage: outcome.hintMessage
								}
							})
						}
						const nextTargetId = outcome.pendingTargetIds[0]
						if (nextTargetId !== undefined) {
							return select.nextTarget({
								data: {
									activeTargetId: nextTargetId
								},
								update: {
									data: {
										tree: root.tree,
										resolvedNodeIds: outcome.resolvedNodeIds,
										pendingTargetIds: outcome.pendingTargetIds
									}
								}
							})
						}
						return select.complete({
							update: {
								data: {
									tree: root.tree,
									resolvedNodeIds: outcome.resolvedNodeIds,
									pendingTargetIds: []
								}
							}
						})
					}
				}
			}
		},
		RevealingHint: {
			on: {
				DismissHint: {
					target: "SelectingPrerequisite",
					data: ({ state }) => ({
						activeTargetId: state.activeTargetId
					})
				}
			}
		},
		BackwardComplete: {
			on: {
				FlipToForward: {
					target: "ForwardCalculation"
				}
			}
		},
		ForwardCalculation: {}
	}
})
```

Update `packages/domain/src/index.ts`:

```ts
export * from "./ids.js"
export * from "./errors.js"
export * from "./curriculum.js"
export * from "./machines/backward-stepper.js"
```

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `pnpm --filter @tracebook/domain test && pnpm --filter @tracebook/domain typecheck`
Expected: PASS (3 tests passing, 0 type errors)

```bash
git add packages/domain/src/index.ts packages/domain/src/machines/backward-stepper.ts packages/domain/test/backward-stepper.test.ts
git commit -m "Add BackwardStepperMachine statechart and planner verification test"
```

---

### Task 3: Curriculum RPC Contract (`packages/domain/src/rpc/curriculum-rpcs.ts`)

**Files:**
- Create: `packages/domain/src/rpc/curriculum-rpcs.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/test/curriculum-rpcs.test.ts`

**Interfaces:**
- Consumes: `ConceptId`, `ConceptPack`, `ConceptSummary`, `EducationStage`, `Subject`, `ConceptNotFoundError` from `packages/domain`; `Rpc`, `RpcGroup` from `effect/unstable/rpc`
- Produces: `ListConceptsRpc`, `GetConceptPackRpc`, `SearchConceptsRpc`, `CurriculumRpcs` in `packages/domain/src/rpc/curriculum-rpcs.ts`

- [ ] **Step 1: Write the failing RPC contract test in `packages/domain/test/curriculum-rpcs.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	ConceptId,
	ConceptNotFoundError,
	CurriculumRpcs
} from "../src/index.js"

describe("CurriculumRpcs group definition", () => {
	it.effect("registers ListConcepts, GetConceptPack, and SearchConcepts procedures with typed schemas", () =>
		Effect.gen(function*() {
			expect(CurriculumRpcs.requests.has("ListConcepts")).toBe(true)
			expect(CurriculumRpcs.requests.has("GetConceptPack")).toBe(true)
			expect(CurriculumRpcs.requests.has("SearchConcepts")).toBe(true)

			const notFound = new ConceptNotFoundError({
				conceptId: ConceptId.makeUnsafe("missing-id")
			})
			expect(notFound._tag).toBe("ConceptNotFoundError")
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @tracebook/domain test`
Expected: FAIL with `CurriculumRpcs is not exported`

- [ ] **Step 3: Implement `packages/domain/src/rpc/curriculum-rpcs.ts` and export it**

Create `packages/domain/src/rpc/curriculum-rpcs.ts`:

```ts
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/unstable/rpc"
import {
	ConceptPack,
	ConceptSummary,
	EducationStage,
	Subject
} from "../curriculum.js"
import { ConceptNotFoundError } from "../errors.js"
import { ConceptId } from "../ids.js"

export const ListConceptsRpc = Rpc.make("ListConcepts", {
	payload: {
		stage: Schema.UndefinedOr(EducationStage),
		gradeOrTrack: Schema.UndefinedOr(Schema.String),
		subject: Schema.UndefinedOr(Subject)
	},
	success: Schema.Array(ConceptSummary)
})

export const GetConceptPackRpc = Rpc.make("GetConceptPack", {
	payload: {
		conceptId: ConceptId
	},
	success: ConceptPack,
	error: ConceptNotFoundError
})

export const SearchConceptsRpc = Rpc.make("SearchConcepts", {
	payload: {
		query: Schema.String
	},
	success: Schema.Array(ConceptSummary)
})

export const CurriculumRpcs = RpcGroup.make(
	ListConceptsRpc,
	GetConceptPackRpc,
	SearchConceptsRpc
)
export type CurriculumRpcs = typeof CurriculumRpcs
```

Update `packages/domain/src/index.ts`:

```ts
export * from "./ids.js"
export * from "./errors.js"
export * from "./curriculum.js"
export * from "./machines/backward-stepper.js"
export * from "./rpc/curriculum-rpcs.js"
```

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `pnpm --filter @tracebook/domain test && pnpm --filter @tracebook/domain typecheck`
Expected: PASS (4 tests passing, 0 type errors)

```bash
git add packages/domain/src/index.ts packages/domain/src/rpc/curriculum-rpcs.ts packages/domain/test/curriculum-rpcs.test.ts
git commit -m "Add CurriculumRpcs Effect v4 RPC group contract"
```

---

### Task 4: Offline Content Generator and Seed Library (`packages/content-cli`)

**Files:**
- Create: `packages/content-cli/package.json`
- Create: `packages/content-cli/tsconfig.json`
- Create: `packages/content-cli/src/seed-packs.ts`
- Create: `packages/content-cli/src/validate-packs.ts`
- Create: `packages/content-cli/src/index.ts`
- Test: `packages/content-cli/test/validate-packs.test.ts`

**Interfaces:**
- Consumes: `ConceptPack`, `validateBackwardTree`, `InvalidBackwardGraphError` from `@tracebook/domain`
- Produces: `HIGH_SCHOOL_SEED_PACKS`, `validateAllConceptPacks` in `@tracebook/content-cli`

- [ ] **Step 1: Create `packages/content-cli` manifest and tsconfig**

Create `packages/content-cli/package.json`:

```json
{
	"name": "@tracebook/content-cli",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"exports": {
		".": "./src/index.ts"
	},
	"scripts": {
		"typecheck": "tsc --noEmit",
		"test": "vitest run"
	},
	"dependencies": {
		"@tracebook/domain": "workspace:*",
		"effect": "catalog:"
	},
	"devDependencies": {
		"@effect/vitest": "catalog:",
		"typescript": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `packages/content-cli/tsconfig.json`:

```json
{
	"extends": "../../tsconfig.base.json",
	"compilerOptions": {
		"rootDir": ".",
		"noEmit": true
	},
	"include": ["src/**/*", "test/**/*"]
}
```

- [ ] **Step 2: Write the failing test in `packages/content-cli/test/validate-packs.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	HIGH_SCHOOL_SEED_PACKS,
	validateAllConceptPacks
} from "../src/index.js"

describe("Offline content-cli seed pack validator", () => {
	it.effect("validates all High School Chemistry, Physics, and Math seed ConceptPacks", () =>
		Effect.gen(function*() {
			const validated = yield* validateAllConceptPacks(HIGH_SCHOOL_SEED_PACKS)
			expect(validated.length).toBe(2)
			expect(validated.map((p) => p.subject)).toEqual(["chemistry", "physics"])
		})
	)
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm install && pnpm --filter @tracebook/content-cli test`
Expected: FAIL with `Cannot find module '../src/index.js'`

- [ ] **Step 4: Implement `seed-packs.ts`, `validate-packs.ts`, and `index.ts`**

Create `packages/content-cli/src/seed-packs.ts`:

```ts
import {
	BackwardNodeId,
	ConceptId,
	ConceptPack
} from "@tracebook/domain"

export const HIGH_SCHOOL_SEED_PACKS: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "chemistry",
		topicSlug: "luong-chat",
		title: "Tinh khoi luong chat tu so mol va phan ung",
		realWorldHook: {
			phenomenonQuestion: "Vi sao tui khi o to phai chua dung mot luong gram NaN3 chinh xac den tung miligram?",
			explanationMarkdown: "Khi va cham, NaN3 phan huy tao khi N2 lam phong tui khi trong 0.03 giay. Neu it hon, tui khi xep; neu nhieu hon, tui khi no qua cang gay chan thuong. Ky su dung so mol de quy doi tu the tich khi can thiet ve khoi luong bot hoa chat."
		},
		analogyBlock: {
			title: "So mol giong nhu thung nuoc ngot dong san 24 lon",
			bodyMarkdown: "Nha may khong dem tung lon ma dem theo thung. Moi thung luon co dung 24 lon, nhung thung sua nang hon thung nuoc khoang. Trong hoa hoc, 1 mol luon chua 6.022 x 10^23 hat, con khoi luong mol M chinh la can nang cua 1 thung do."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					targetSymbol: "m(Fe2O3)",
					promptQuestion: "Muc tieu cuoi cung la tim khoi luong m cua Fe2O3. Cong thuc nao truc tiep tao ra m?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-gas-volume")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					formulaLatex: "m = n \\times M",
					explanation: "Muon co khoi luong m, ta nhan so mol n voi khoi luong mol M.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-mol"),
						BackwardNodeId.makeUnsafe("given-molar-mass")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-gas-volume"),
					formulaLatex: "V = n \\times 24.79",
					explanation: "Cong thuc tinh the tich khi o dieu kien chuan.",
					requiredNodeIds: [],
					distractorHint: "Fe2O3 la chat ran va de bai hoi khoi luong m chu khong hoi the tich khi V."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-mol"),
					factLabel: "De bai cho n(Fe2O3) = 0.25 mol",
					valueText: "0.25 mol"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
					factLabel: "Bang tuan hoan: Fe = 56, O = 16 nen M(Fe2O3) = 160 g/mol",
					valueText: "160 g/mol"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Tinh khoi luong mol phan tu cua Fe2O3.",
					latexExpression: "M_{Fe_2O_3} = 2 \\times 56 + 3 \\times 16 = 160\\text{ (g/mol)}"
				},
				{
					stepNumber: 2,
					description: "Tinh khoi luong Fe2O3 tu so mol da cho.",
					latexExpression: "m = n \\times M = 0.25 \\times 160 = 40\\text{ (g)}"
				}
			],
			finalAnswerText: "40 g"
		}
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("phys-10-free-fall"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "physics",
		topicSlug: "dong-hoc",
		title: "Su roi tu do va cach do do sau gieng bang dong ho bam giay",
		realWorldHook: {
			phenomenonQuestion: "Lam sao do do sau cua mot hang dong hay gieng sau khi ban chi co mot vien da va dien thoai bam gio?",
			explanationMarkdown: "Khi tha vien da roi tu do, gia toc trong truong g tang van toc cua vien da deu dan theo thoi gian. Chi can dem so giay tu luc tha den khi vien da cham day, cong thuc roi tu do cho biet chinh xac do sau."
		},
		analogyBlock: {
			title: "Gia toc g giong nhu xe tay ga tang toc deu moi giay them 9.8 m/s",
			bodyMarkdown: "Giay dau tien vien da di cham. Moi giay troi qua, Trai Dat keo vien da nhanh them 9.8 m/s. Vi van toc tang dan nen quang duong roi tang theo binh phuong thoi gian t^2."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-depth"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-depth"),
					targetSymbol: "h",
					promptQuestion: "De tim do sau h cua gieng khi biet thoi gian roi t, ta dung he thuc nao?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-uniform-motion")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					formulaLatex: "h = \\frac{1}{2} g t^2",
					explanation: "Quang duong roi tu do khong van toc dau phu thuoc vao gia toc g va binh phuong thoi gian t.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-g"),
						BackwardNodeId.makeUnsafe("given-time")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-uniform-motion"),
					formulaLatex: "s = v \\times t",
					explanation: "Quang duong chuyen dong thang deu.",
					requiredNodeIds: [],
					distractorHint: "Vien da roi nhanh dan deu duoi tac dung cua trong luc chu khong di voi van toc khong doi."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-g"),
					factLabel: "Gia toc roi tu do g = 9.8 m/s^2",
					valueText: "9.8 m/s^2"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-time"),
					factLabel: "Thoi gian vien da cham day t = 3 s",
					valueText: "3 s"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Xac dinh cac dai luong da cho trong bai toan roi tu do.",
					latexExpression: "g = 9.8\\text{ m/s}^2, \\quad t = 3\\text{ s}"
				},
				{
					stepNumber: 2,
					description: "Thay so vao cong thuc quang duong roi tu do.",
					latexExpression: "h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ (m)}"
				}
			],
			finalAnswerText: "44.1 m"
		}
	})
]
```

Create `packages/content-cli/src/validate-packs.ts`:

```ts
import {
	ConceptPack,
	InvalidBackwardGraphError,
	validateBackwardTree
} from "@tracebook/domain"
import { Effect, Schema } from "effect"

export const validateAllConceptPacks = (
	packs: ReadonlyArray<unknown>
): Effect.Effect<ReadonlyArray<ConceptPack>, InvalidBackwardGraphError> =>
	Effect.gen(function*() {
		const decodePack = Schema.decodeUnknownEffect(ConceptPack)
		const results: Array<ConceptPack> = []

		for (const raw of packs) {
			const decoded = yield* decodePack(raw).pipe(
				Effect.mapError(
					(err) =>
						new InvalidBackwardGraphError({
							reason: String(err)
						})
				)
			)
			yield* validateBackwardTree(decoded.backwardTree)
			results.push(decoded)
		}

		return results
	})
```

Create `packages/content-cli/src/index.ts`:

```ts
export * from "./seed-packs.js"
export * from "./validate-packs.js"
```

- [ ] **Step 5: Run test to verify it passes and commit**

Run: `pnpm --filter @tracebook/content-cli test && pnpm --filter @tracebook/content-cli typecheck`
Expected: PASS (1 test passing, 0 type errors)

```bash
git add packages/content-cli pnpm-lock.yaml
git commit -m "Add offline content-cli seed library and DAG validator"
```

---

### Task 5: Server RPC Layer, Auth Configuration, and R2/Database Adapters (`apps/server`)

**Files:**
- Create: `apps/server/package.json`
- Create: `apps/server/tsconfig.json`
- Create: `apps/server/src/curriculum-service.ts`
- Create: `apps/server/src/auth-config.ts`
- Create: `apps/server/src/index.ts`
- Test: `apps/server/test/curriculum-service.test.ts`

**Interfaces:**
- Consumes: `CurriculumRpcs`, `ConceptId`, `ConceptPack`, `ConceptSummary`, `ConceptNotFoundError` from `@tracebook/domain`; `HIGH_SCHOOL_SEED_PACKS` from `@tracebook/content-cli`; `better-auth` and `better-auth-harmony`
- Produces: `CurriculumStore`, `makeInMemoryCurriculumStoreLayer`, `CurriculumRpcHandlersLive`, `authPlugins` in `apps/server`

- [ ] **Step 1: Create `apps/server` manifest and tsconfig**

Create `apps/server/package.json`:

```json
{
	"name": "@tracebook/server",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"exports": {
		".": "./src/index.ts"
	},
	"scripts": {
		"typecheck": "tsc --noEmit",
		"test": "vitest run"
	},
	"dependencies": {
		"@tracebook/content-cli": "workspace:*",
		"@tracebook/domain": "workspace:*",
		"better-auth": "catalog:",
		"better-auth-harmony": "catalog:",
		"effect": "catalog:"
	},
	"devDependencies": {
		"@effect/vitest": "catalog:",
		"typescript": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `apps/server/tsconfig.json`:

```json
{
	"extends": "../../tsconfig.base.json",
	"compilerOptions": {
		"rootDir": ".",
		"noEmit": true
	},
	"include": ["src/**/*", "test/**/*"]
}
```

- [ ] **Step 2: Write the failing server test in `apps/server/test/curriculum-service.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import {
	ConceptId,
	ConceptNotFoundError
} from "@tracebook/domain"
import { Effect, Exit } from "effect"
import {
	CurriculumStore,
	makeSeedCurriculumStoreLayer
} from "../src/index.js"

describe("CurriculumStore service and RPC backing store", () => {
	it.effect("lists concepts by subject, fetches a ConceptPack, and returns ConceptNotFoundError for unknown IDs", () =>
		Effect.gen(function*() {
			const store = yield* CurriculumStore
			const chemistryList = yield* store.listConcepts({
				stage: "high_school",
				gradeOrTrack: "grade_10",
				subject: "chemistry"
			})
			expect(chemistryList.length).toBe(1)
			expect(chemistryList[0]?.conceptId).toBe(ConceptId.makeUnsafe("chem-10-mol-mass"))

			const pack = yield* store.getConceptPack(ConceptId.makeUnsafe("chem-10-mol-mass"))
			expect(pack.analogyBlock.title).toContain("So mol")

			const missingExit = yield* Effect.exit(
				store.getConceptPack(ConceptId.makeUnsafe("unknown-id"))
			)
			expect(Exit.isFailure(missingExit)).toBe(true)
			if (Exit.isFailure(missingExit)) {
				const err = missingExit.cause
				expect(String(err)).toContain("ConceptNotFoundError")
			}
		}).pipe(Effect.provide(makeSeedCurriculumStoreLayer()))
	)
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm install && pnpm --filter @tracebook/server test`
Expected: FAIL with `Cannot find module '../src/index.js'`

- [ ] **Step 4: Implement `curriculum-service.ts`, `auth-config.ts`, and `index.ts`**

Create `apps/server/src/curriculum-service.ts`:

```ts
import { HIGH_SCHOOL_SEED_PACKS } from "@tracebook/content-cli"
import {
	type ConceptId,
	ConceptNotFoundError,
	type ConceptPack,
	type ConceptSummary,
	CurriculumRpcs,
	type EducationStage,
	type Subject
} from "@tracebook/domain"
import { Context, Effect, Layer } from "effect"

export interface CurriculumFilter {
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
}

export class CurriculumStore extends Context.Service<
	CurriculumStore,
	{
		readonly listConcepts: (
			filter: CurriculumFilter
		) => Effect.Effect<ReadonlyArray<ConceptSummary>>
		readonly getConceptPack: (
			conceptId: ConceptId
		) => Effect.Effect<ConceptPack, ConceptNotFoundError>
		readonly searchConcepts: (
			query: string
		) => Effect.Effect<ReadonlyArray<ConceptSummary>>
	}
>()("@tracebook/server/CurriculumStore") {}

const toSummary = (pack: ConceptPack): ConceptSummary => ({
	conceptId: pack.conceptId,
	stage: pack.stage,
	gradeOrTrack: pack.gradeOrTrack,
	subject: pack.subject,
	topicSlug: pack.topicSlug,
	title: pack.title,
	version: pack.version
})

export const makeInMemoryCurriculumStoreLayer = (
	packs: ReadonlyArray<ConceptPack>
): Layer.Layer<CurriculumStore> => {
	const byId = new Map<ConceptId, ConceptPack>(
		packs.map((pack) => [pack.conceptId, pack])
	)

	return Layer.succeed(CurriculumStore, {
		listConcepts: (filter) =>
			Effect.sync(() =>
				packs
					.filter((pack) => {
						if (filter.stage !== undefined && pack.stage !== filter.stage) {
							return false
						}
						if (
							filter.gradeOrTrack !== undefined &&
							pack.gradeOrTrack !== filter.gradeOrTrack
						) {
							return false
						}
						if (filter.subject !== undefined && pack.subject !== filter.subject) {
							return false
						}
						return true
					})
					.map(toSummary)
			),
		getConceptPack: (conceptId) =>
			Effect.gen(function*() {
				const found = byId.get(conceptId)
				if (!found) {
					return yield* new ConceptNotFoundError({ conceptId })
				}
				return found
			}),
		searchConcepts: (query) =>
			Effect.sync(() => {
				const normalized = query.trim().toLowerCase()
				if (normalized.length === 0) {
					return packs.map(toSummary)
				}
				return packs
					.filter(
						(pack) =>
							pack.title.toLowerCase().includes(normalized) ||
							pack.realWorldHook.phenomenonQuestion.toLowerCase().includes(normalized)
					)
					.map(toSummary)
			})
	})
}

export const makeSeedCurriculumStoreLayer = (): Layer.Layer<CurriculumStore> =>
	makeInMemoryCurriculumStoreLayer(HIGH_SCHOOL_SEED_PACKS)

export const CurriculumRpcHandlersLive = CurriculumRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* CurriculumStore
		return {
			ListConcepts: (payload) => store.listConcepts(payload),
			GetConceptPack: ({ conceptId }) => store.getConceptPack(conceptId),
			SearchConcepts: ({ query }) => store.searchConcepts(query)
		}
	})
)
```

Create `apps/server/src/auth-config.ts`:

```ts
import { emailHarmony } from "better-auth-harmony"

export const createTracebookAuthPlugins = () => [
	emailHarmony({
		allowNormalizedSignin: true
	})
]
```

Create `apps/server/src/index.ts`:

```ts
export * from "./curriculum-service.js"
export * from "./auth-config.js"
```

- [ ] **Step 5: Run test to verify it passes and commit**

Run: `pnpm --filter @tracebook/server test && pnpm --filter @tracebook/server typecheck`
Expected: PASS (1 test passing, 0 type errors)

```bash
git add apps/server pnpm-lock.yaml
git commit -m "Add CurriculumStore service, RPC handler layer, and Better Auth Harmony plugin setup"
```

---

### Task 6: Four-Stage Concept Reader UI with `@typeonce/effect-machine-react` (`apps/web`)

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/src/ConceptReader.tsx`
- Create: `apps/web/src/index.ts`
- Test: `apps/web/test/ConceptReader.test.tsx`

**Interfaces:**
- Consumes: `ConceptPack`, `BackwardStepperMachine`, `BackwardStepperEvents`, `BackwardNodeId` from `@tracebook/domain`; `createMachineContext`, `MachineState` from `@typeonce/effect-machine-react`; `AtomMachine` from `@typeonce/effect-machine/reactivity`
- Produces: `ConceptReader` React component in `apps/web/src/ConceptReader.tsx`

- [ ] **Step 1: Create `apps/web` manifest and tsconfig**

Create `apps/web/package.json`:

```json
{
	"name": "@tracebook/web",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"exports": {
		".": "./src/index.ts"
	},
	"scripts": {
		"typecheck": "tsc --noEmit",
		"test": "vitest run"
	},
	"dependencies": {
		"@effect/atom-react": "catalog:",
		"@tracebook/content-cli": "workspace:*",
		"@tracebook/domain": "workspace:*",
		"@typeonce/effect-machine": "catalog:",
		"@typeonce/effect-machine-react": "catalog:",
		"effect": "catalog:",
		"react": "catalog:",
		"react-dom": "catalog:"
	},
	"devDependencies": {
		"@effect/vitest": "catalog:",
		"@types/react": "catalog:",
		"@types/react-dom": "catalog:",
		"typescript": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `apps/web/tsconfig.json`:

```json
{
	"extends": "../../tsconfig.base.json",
	"compilerOptions": {
		"jsx": "react-jsx",
		"rootDir": ".",
		"noEmit": true
	},
	"include": ["src/**/*", "test/**/*"]
}
```

- [ ] **Step 2: Write the failing UI test in `apps/web/test/ConceptReader.test.tsx`**

```tsx
import { describe, expect, it } from "@effect/vitest"
import { HIGH_SCHOOL_SEED_PACKS } from "@tracebook/content-cli"
import { renderToString } from "react-dom/server"
import { ConceptReader } from "../src/index.js"

describe("ConceptReader SSR and initial statechart rendering", () => {
	it("renders all four stages including RealWorldHook, AnalogyBlock, and BackwardStepperMachine initial state", () => {
		const pack = HIGH_SCHOOL_SEED_PACKS[0]!
		const html = renderToString(<ConceptReader pack={pack} />)

		expect(html).toContain(pack.title)
		expect(html).toContain(pack.realWorldHook.phenomenonQuestion)
		expect(html).toContain(pack.analogyBlock.title)
		expect(html).toContain("Bat dau suy luan nguoc")
	})
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm install && pnpm --filter @tracebook/web test`
Expected: FAIL with `Cannot find module '../src/index.js'`

- [ ] **Step 4: Implement `apps/web/src/ConceptReader.tsx` and `apps/web/src/index.ts`**

Create `apps/web/src/ConceptReader.tsx`:

```tsx
import { useAtomSet } from "@effect/atom-react"
import {
	BackwardStepperEvents,
	BackwardStepperMachine,
	type BackwardTree,
	type ConceptPack,
	type FormulaOrRuleNode
} from "@tracebook/domain"
import {
	createMachineContext,
	MachineState
} from "@typeonce/effect-machine-react"
import { AtomMachine } from "@typeonce/effect-machine/reactivity"

const StepperContext = createMachineContext(
	({ input }: { readonly input: BackwardTree }) =>
		AtomMachine.make(BackwardStepperMachine, input)
)

function BackwardStepperInteractive({
	pack
}: {
	readonly pack: ConceptPack
}) {
	const machine = StepperContext.useMachine()
	const send = useAtomSet(machine.send)
	const ruleNodes = pack.backwardTree.nodes.filter(
		(node): node is FormulaOrRuleNode => node._tag === "FormulaOrRuleNode"
	)

	return (
		<section aria-label="Suy luan nguoc">
			<h2>3. Suy luan nguoc tu ket qua ve gia thiet</h2>
			<MachineState machine={machine} path="ViewingGoal" inactive={null}>
				{() => (
					<div>
						<p>Muc tieu can tim: {pack.backwardTree.goalNodeId}</p>
						<button
							type="button"
							onClick={() => send(BackwardStepperEvents.StartStepping())}
						>
							Bat dau suy luan nguoc
						</button>
					</div>
				)}
			</MachineState>

			<MachineState
				machine={machine}
				path="SelectingPrerequisite"
				inactive={null}
			>
				{({ value }) => (
					<div>
						<p>Dang tim cong thuc cho: {value.activeTargetId}</p>
						<ul>
							{ruleNodes.map((rule) => (
								<li key={rule.nodeId}>
									<button
										type="button"
										onClick={() =>
											send(
												BackwardStepperEvents.SelectCandidateRule({
													ruleNodeId: rule.nodeId
												})
											)
										}
									>
										{rule.formulaLatex} ({rule.explanation})
									</button>
								</li>
							))}
						</ul>
					</div>
				)}
			</MachineState>

			<MachineState machine={machine} path="RevealingHint" inactive={null}>
				{({ value }) => (
					<div role="alert">
						<p>{value.hintMessage}</p>
						<button
							type="button"
							onClick={() => send(BackwardStepperEvents.DismissHint())}
						>
							Thu chon lai cong thuc khac
						</button>
					</div>
				)}
			</MachineState>

			<MachineState machine={machine} path="BackwardComplete" inactive={null}>
				{() => (
					<div>
						<p>Da ket noi tat ca nhanh ve du kien de bai cho!</p>
						<button
							type="button"
							onClick={() => send(BackwardStepperEvents.FlipToForward())}
						>
							Xem cach trinh bay bai giai xuoi
						</button>
					</div>
				)}
			</MachineState>

			<MachineState
				machine={machine}
				path="ForwardCalculation"
				inactive={null}
			>
				{() => (
					<div>
						<h3>4. Trinh bay bai giai tren giay thi</h3>
						<ol>
							{pack.forwardExecution.steps.map((step) => (
								<li key={step.stepNumber}>
									<p>{step.description}</p>
									<code>{step.latexExpression}</code>
								</li>
							))}
						</ol>
						<p>Dap so: {pack.forwardExecution.finalAnswerText}</p>
					</div>
				)}
			</MachineState>
		</section>
	)
}

export function ConceptReader({
	pack
}: {
	readonly pack: ConceptPack
}) {
	return (
		<article>
			<header>
				<h1>{pack.title}</h1>
			</header>

			<section aria-label="Ung dung thuc te">
				<h2>1. Hoc cai nay de lam gi?</h2>
				<h3>{pack.realWorldHook.phenomenonQuestion}</h3>
				<p>{pack.realWorldHook.explanationMarkdown}</p>
			</section>

			<section aria-label="Vi du doi thuong">
				<h2>2. Hieu don gian qua hinh anh quen thuoc</h2>
				<h3>{pack.analogyBlock.title}</h3>
				<p>{pack.analogyBlock.bodyMarkdown}</p>
			</section>

			<StepperContext.Provider input={pack.backwardTree}>
				<BackwardStepperInteractive pack={pack} />
			</StepperContext.Provider>
		</article>
	)
}
```

Create `apps/web/src/index.ts`:

```ts
export * from "./ConceptReader.js"
```

- [ ] **Step 5: Run test to verify it passes and commit**

Run: `pnpm --filter @tracebook/web test && pnpm --filter @tracebook/web typecheck && pnpm test && pnpm typecheck`
Expected: PASS (All workspace tests passing, 0 type errors)

```bash
git add apps/web pnpm-lock.yaml
git commit -m "Add ConceptReader React component wired to BackwardStepperMachine"
```
