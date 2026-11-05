# Learn Topic Explorer, Multi-Method Practice Ladder & Admin Lesson Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a hierarchical Subject -> Topic -> Problem Type learning explorer with top-first intuition (ELI5, Analogy, Real-World Hook), multi-method comparison, a 3-tier practice ladder (`basic`, `intermediate`, `advanced`) with deterministic and step-by-step answer checking, and an `AdminLessonBuilder` for adding and editing lessons dynamically without editing seed code.

**Architecture:** We extend `@ahademy/domain` (`curriculum.ts`) with `Eli5Block` and `PracticeExercise` (reusing the discriminated union `ExamQuestion` and `scoreExamQuestion` from `exam-scoring.ts`). We add the flagship topic `chem-11-chemical-equilibrium` (Cân bằng hóa học) in `@ahademy/content-cli`, add reactive localStorage + RPC persistence via `conceptCatalogAtom` in `apps/web/src/state/ahademy-atoms.ts`, upgrade `ConceptReader.tsx` with ELI5 and the 3-tier practice workspace, and add `AdminLessonBuilder.tsx` wired into `AhademyAppShell.tsx`.

**Tech Stack:** TypeScript, Effect v4 (`4.0.5`), `@effect/atom-react`, React 19, Tailwind CSS v4, Vitest, Oxlint.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution (`oxlint` rule `import/extensions: ["error", "never"]`).
- Branch over `ExamQuestion` variants through `matchExamQuestion(question, { MultipleChoiceQuestion, TrueFalseClusterQuestion, ShortResponseQuestion })` from `@ahademy/domain`.
- Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.
- Author all Vietnamese copy with full Vietnamese diacritics (*Tiếng Việt có dấu*) paired with English translations in `HIGH_SCHOOL_SEED_PACKS_EN`.
- Effect is pinned to `4.0.5`. Import RPC primitives from `"effect/rpc"` and reactivity atoms from `"effect/reactivity"`.

---

### Task 1: Domain Schemas for ELI5 and Tiered Multi-Method Practice (`@ahademy/domain`)

**Files:**
- Modify: `packages/domain/src/curriculum.ts`
- Modify: `packages/domain/src/rpc/admin-rpcs.ts`
- Create: `packages/domain/test/curriculum-practice.test.ts`

**Interfaces:**
- Consumes: `QuestionId`, `ConceptId`, `BackwardNodeId` from `packages/domain/src/ids.ts`; `scoreExamQuestion` from `packages/domain/src/exam-scoring.ts`.
- Produces: `Eli5Block`, `PracticeDifficulty`, `PracticeCheckpointStep`, `PracticeSolutionMethod`, `PracticeExercise`, `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, `ShortResponseQuestion`, `ExamQuestion`, and updated `ProblemType` and `ConceptPack` in `@ahademy/domain`.

- [ ] **Step 1: Write the failing test**

Create `packages/domain/test/curriculum-practice.test.ts`:

```ts
import { describe, expect, it } from "@effect/vitest"
import { Schema } from "effect"
import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	MultipleChoiceAnswer,
	QuestionId,
	ShortResponseAnswer,
	scoreExamQuestion
} from "../src/index"

describe("ConceptPack ELI5 and PracticeExercise schemas", () => {
	it("decodes a ConceptPack with eli5Block and 3-tier practiceExercises and grades answers via scoreExamQuestion", () => {
		const rawPack = {
			conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
			version: 1,
			stage: "high_school" as const,
			gradeOrTrack: "grade_11",
			subject: "chemistry" as const,
			topicSlug: "can-bang-hoa-hoc",
			title: "Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier",
			eli5Block: {
				summaryQuestion: "Cân bằng hóa học hiểu đơn giản như cho trẻ lên 5 là gì?",
				bodyMarkdown:
					"Hãy tưởng tượng hai đội học sinh ném bóng qua lại giữa hai sân với tốc độ bằng hệt nhau."
			},
			realWorldHook: {
				phenomenonQuestion: "Vì sao nhà máy phân đạm phải nén áp suất cao?",
				explanationMarkdown: "Tăng áp suất giúp cân bằng chuyển dịch theo chiều giảm số mol khí."
			},
			analogyBlock: {
				title: "Đi bộ ngược chiều trên thang cuốn",
				bodyMarkdown: "Bạn bước lên với vận tốc bằng đúng vận tốc thang cuốn trôi xuống."
			},
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
						targetSymbol: "K_c",
						promptQuestion: "Công thức tính hằng số cân bằng Kc là gì?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-kc"),
						formulaLatex: "K_c = \\frac{[HI]^2}{[H_2][I_2]}",
						explanation: "Tích nồng độ sản phẩm chia tích nồng độ chất tham gia.",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-conc")]
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-conc"),
						factLabel: "[H2] = [I2] = 0.1 M, [HI] = 0.8 M",
						valueText: "Kc = 64"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Thay nồng độ cân bằng vào biểu thức Kc.",
						latexExpression: "K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64"
					}
				],
				finalAnswerText: "64"
			},
			problemTypes: [
				{
					typeId: "chem-eq-type-kc",
					title: "Dạng 1: Tính hằng số cân bằng Kc",
					recognitionSignals: "Đề bài cho nồng độ hoặc số mol lúc cân bằng.",
					problemStatementMarkdown: "Tính $K_c$ khi biết nồng độ cân bằng.",
					methods: [],
					practiceExercises: [
						{
							exerciseId: "ex-kc-basic-1",
							difficulty: "basic" as const,
							title: "Bài 1 (Cơ bản): Tính Kc trực tiếp từ nồng độ cân bằng",
							question: {
								_tag: "ShortResponseQuestion" as const,
								questionId: QuestionId.makeUnsafe("q-kc-basic-1"),
								promptMarkdown:
									"Ở $430^\\circ\\text{C}$, cân bằng $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$ có $[\\text{H}_2] = [\\text{I}_2] = 0.1\\text{ M}$ và $[\\text{HI}] = 0.8\\text{ M}$. Tính $K_c$.",
								expectedNumericAnswer: 64,
								tolerance: 0.01,
								explanationMarkdown: "$K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64$."
							},
							checkpointSteps: [
								{
									stepId: "step-1-expr",
									promptMarkdown: "Biểu thức tính hằng số cân bằng $K_c$ của phản ứng trên là gì?",
									options: [
										"$K_c = \\frac{[\\text{HI}]^2}{[\\text{H}_2][\\text{I}_2]}$",
										"$K_c = \\frac{[\\text{HI}]}{[\\text{H}_2][\\text{I}_2]}$",
										"$K_c = \\frac{[\\text{H}_2][\\text{I}_2]}{[\\text{HI}]^2}$",
										"$K_c = 2[\\text{HI}] - [\\text{H}_2]$"
									] as const,
									correctOptionIndex: 0 as const,
									explanationMarkdown: "Hệ số cân bằng của HI là 2 nên nồng độ HI được lũy thừa bậc 2."
								}
							],
							solutionMethods: [
								{
									methodId: "m1-direct-kc",
									label: "Cách 1: Thay trực tiếp vào biểu thức định nghĩa Kc",
									whenToUse: "Khi đề bài đã cho sẵn nồng độ mol/L ở trạng thái cân bằng.",
									comparisonNote: "Nhanh nhất, chỉ 1 phép tính.",
									steps: [
										{
											stepNumber: 1,
											description: "Áp dụng công thức Kc tại trạng thái cân bằng.",
											latexExpression: "K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64"
										}
									]
								}
							]
						}
					]
				}
			]
		}

		const decoded = Schema.decodeUnknownSync(ConceptPack)(rawPack)
		expect(decoded.eli5Block?.summaryQuestion).toContain("trẻ lên 5")
		const exercise = decoded.problemTypes?.[0]?.practiceExercises?.[0]
		expect(exercise?.difficulty).toBe("basic")
		expect(exercise?.checkpointSteps).toHaveLength(1)
		expect(exercise?.solutionMethods).toHaveLength(1)

		if (exercise === undefined) {
			throw new Error("Expected exercise to be defined")
		}

		const correctScore = scoreExamQuestion(
			exercise.question,
			ShortResponseAnswer.makeUnsafe({
				_tag: "ShortResponseAnswer",
				questionId: QuestionId.makeUnsafe("q-kc-basic-1"),
				rawText: "64,0"
			})
		)
		expect(correctScore.isFullyCorrect).toBe(true)

		const wrongScore = scoreExamQuestion(
			exercise.question,
			MultipleChoiceAnswer.makeUnsafe({
				_tag: "MultipleChoiceAnswer",
				questionId: QuestionId.makeUnsafe("q-kc-basic-1"),
				selectedOptionIndex: 0
			})
		)
		expect(wrongScore.isFullyCorrect).toBe(false)
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test`
Expected: FAIL because `eli5Block` and `practiceExercises` are not yet in `ConceptPack` / `ProblemType`.

- [ ] **Step 3: Write minimal implementation**

In `packages/domain/src/curriculum.ts`, define `Eli5Block`, move `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, `ShortResponseQuestion`, and `ExamQuestion` into `curriculum.ts` (and re-export them from `packages/domain/src/rpc/admin-rpcs.ts`), and define `PracticeDifficulty`, `PracticeCheckpointStep`, `PracticeSolutionMethod`, and `PracticeExercise` on `ProblemType` and `ConceptPack`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/domain test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/domain/src/curriculum.ts packages/domain/src/rpc/admin-rpcs.ts packages/domain/test/curriculum-practice.test.ts
git commit -m "feat(domain): add Eli5Block and tiered PracticeExercise schemas"
```

---

### Task 2: Chemical Equilibrium Seed Pack & Server Upsert Sync (`@ahademy/content-cli` & `@ahademy/server`)

**Files:**
- Modify: `packages/content-cli/src/seed-packs.ts`
- Modify: `packages/content-cli/test/validate-packs.test.ts`
- Modify: `apps/server/src/admin-service.ts`
- Modify: `apps/server/src/curriculum-service.ts`
- Modify: `apps/server/src/worker.ts`
- Modify: `apps/server/test/admin-service.test.ts`

**Interfaces:**
- Consumes: `ConceptPack`, `Eli5Block`, `PracticeExercise` from `@ahademy/domain`.
- Produces: `chem-11-chemical-equilibrium` in `HIGH_SCHOOL_SEED_PACKS` and `HIGH_SCHOOL_SEED_PACKS_EN`, plus shared pack state between `AdminStore` and `CurriculumStore` on `@ahademy/server`.

- [ ] **Step 1: Write the failing tests**

Update `packages/content-cli/test/validate-packs.test.ts` to assert that `HIGH_SCHOOL_SEED_PACKS` and `HIGH_SCHOOL_SEED_PACKS_EN` include `"chem-11-chemical-equilibrium"` with `eli5Block`, multiple `problemTypes`, multiple `methods`, and `practiceExercises` spanning `"basic"`, `"intermediate"`, and `"advanced"`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @ahademy/content-cli test`
Expected: FAIL because `chem-11-chemical-equilibrium` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

Add `chem-11-chemical-equilibrium` (both VI with full diacritics and EN) and enrich the seed packs with `eli5Block` and `practiceExercises` in `packages/content-cli/src/seed-packs.ts`. Update `apps/server/src/admin-service.ts` to validate `eli5Block?.bodyMarkdown` if present and share the `Map<ConceptId, ConceptPack>` with `CurriculumStore` in `apps/server/src/curriculum-service.ts` and `apps/server/src/worker.ts`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm --filter @ahademy/content-cli test && pnpm --filter @ahademy/server test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/content-cli/src/seed-packs.ts packages/content-cli/test/validate-packs.test.ts apps/server/src/admin-service.ts apps/server/src/curriculum-service.ts apps/server/src/worker.ts
git commit -m "feat(content): add chemical equilibrium topic pack with multi-method tiered exercises"
```

---

### Task 3: Reactive Concept Catalog Atom & Upgraded `ConceptReader` with ELI5 and 3-Tier Practice Verification (`@ahademy/web`)

**Files:**
- Modify: `apps/web/src/state/ahademy-atoms.ts`
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `ConceptPack`, `PracticeExercise`, `matchExamQuestion`, `scoreExamQuestion` from `@ahademy/domain`.
- Produces: `PUBLISHED_CONCEPTS_STORAGE_KEY`, `conceptCatalogAtom`, `useConceptCatalogResult`, `upsertConceptPackInAtoms`, `deleteConceptPackFromAtoms` in `apps/web/src/state/ahademy-atoms.ts`, and upgraded `ConceptReader` in `apps/web/src/ConceptReader.tsx`.

- [ ] **Step 1: Write the failing test**

Add tests in `apps/web/test/AhademyAppShell.test.tsx` verifying that `ConceptReader` renders `[data-slot="concept-intuition-section"]` (`[data-slot="concept-eli5-card"]`, `[data-slot="concept-analogy-card"]`, `[data-slot="concept-real-world-card"]`) at the top, renders `[data-slot="practice-ladder-section"]` with `Cơ bản`, `Vận dụng`, `Nâng cao` tabs, checks intermediate `checkpointSteps`, grades exercises deterministically via `[data-slot="check-practice-answer-btn"]`, and reveals multi-method solutions (`Cách 1`, `Cách 2`).

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test`
Expected: FAIL because `concept-intuition-section` and `practice-ladder-section` do not exist yet.

- [ ] **Step 3: Write minimal implementation**

Update `apps/web/src/state/ahademy-atoms.ts` with `conceptCatalogAtom` and storage helpers, and update `apps/web/src/ConceptReader.tsx` with the top intuition section and the 3-tier interactive practice ladder.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/web test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/state/ahademy-atoms.ts apps/web/src/ConceptReader.tsx apps/web/test/AhademyAppShell.test.tsx
git commit -m "feat(web): add ELI5 intuition header and 3-tier multi-method practice verifier in ConceptReader"
```

---

### Task 4: Subject Dropdown Topic Explorer on Home & `AdminLessonBuilder` (`@ahademy/web`)

**Files:**
- Create: `apps/web/src/AdminLessonBuilder.tsx`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Modify: `apps/web/test/AhademyAppShell.test.tsx`

**Interfaces:**
- Consumes: `conceptCatalogAtom`, `useConceptCatalogResult`, `upsertConceptPackInAtoms`, `deleteConceptPackFromAtoms` from `apps/web/src/state/ahademy-atoms.ts`.
- Produces: `AdminLessonBuilder` component, updated `AdminWorkspaceSection` (`"lessons" | "exams" | "storage" | "moderation"`), and Subject Dropdown + Topic Selector on the Home (`learn`) tab.

- [ ] **Step 1: Write the failing test**

Add integration tests in `apps/web/test/AhademyAppShell.test.tsx` asserting:
1. Selecting `"chemistry"` in `[data-slot="learn-subject-select"]` filters the topic cards in `[data-slot="learn-topic-selector"]` to Chemistry topics (`Cân bằng hóa học...` and `Tính khối lượng chất...`), and selecting `Cân bằng hóa học` renders its ELI5, problem types, methods, and 3-tier exercises.
2. Navigating to Admin -> `Soạn & Quản lý Bài học` (`[data-slot="admin-nav-lessons"]`) opens `AdminLessonBuilder`, where creating or editing a `ConceptPack` (adding a topic, problem type, method, or exercise) and clicking `[data-slot="admin-save-lesson-btn"]` immediately updates the student `learn` tab catalog.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test`
Expected: FAIL because `learn-subject-select` and `AdminLessonBuilder` do not exist yet.

- [ ] **Step 3: Write minimal implementation**

Create `apps/web/src/AdminLessonBuilder.tsx` and update `apps/web/src/AhademyAppShell.tsx` to connect `useConceptCatalogResult()`, the Subject dropdown (`[data-slot="learn-subject-select"]`), the Topic selector (`[data-slot="learn-topic-selector"]`), the AI BYOK callback from practice exercises, and the Admin `"lessons"` section.

- [ ] **Step 4: Run full verification suite**

Run: `pnpm test && pnpm typecheck && pnpm lint && pnpm build`
Expected: PASS with 0 errors and 0 warnings.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/AdminLessonBuilder.tsx apps/web/src/AhademyAppShell.tsx apps/web/test/AhademyAppShell.test.tsx
git commit -m "feat(web): add subject-topic explorer and AdminLessonBuilder CMS"
```
