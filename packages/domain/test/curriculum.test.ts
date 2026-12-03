import { describe, expect, it } from "@effect/vitest"
import { Effect, Exit } from "effect"
import {
	BackwardNode,
	BackwardNodeId,
	collectConceptPackMarkdownFields,
	ConceptId,
	ConceptPack,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	filterAndRankConceptPacks,
	inferEducationStageFromGradeLabel,
	QuestionId,
	resolveExerciseCounterfactualTwist,
	validateBackwardTree,
	validateConceptPackDeep
} from "../src/index"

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

	it.effect("rejects a BackwardTree when a FormulaOrRuleNode points directly to another FormulaOrRuleNode", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-1"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-1"),
						formulaLatex: "x = y",
						explanation: "Direct rule-to-rule edge",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("rule-2")],
						distractorHint: undefined
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-2"),
						formulaLatex: "y = z",
						explanation: "Nested rule",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-z")],
						distractorHint: undefined
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-z"),
						factLabel: "z = 1",
						valueText: "1"
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it.effect("rejects a BackwardTree when GoalNode.correctRuleNodeId points to a GivenFactNode", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("given-x"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-x"),
						factLabel: "x = 5",
						valueText: "5"
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it.effect("rejects a BackwardTree when GoalNode.distractorRuleNodeIds contains correctRuleNodeId", () =>
		Effect.gen(function*() {
			const brokenTree = {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("goal-1"),
						targetSymbol: "x",
						promptQuestion: "Find x",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-1"),
						distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-1")]
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("rule-1"),
						formulaLatex: "x = 2y",
						explanation: "Valid formula",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-y")],
						distractorHint: undefined
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("given-y"),
						factLabel: "y = 3",
						valueText: "3"
					}
				]
			}

			const exit = yield* Effect.exit(validateBackwardTree(brokenTree))
			expect(Exit.isFailure(exit)).toBe(true)
		})
	)

	it("infers education stage accurately from grade_6, grade_6_clc_prep, and Lop 8 labels, and keeps twist permutation locale-invariant", () => {
		expect(inferEducationStageFromGradeLabel("grade_6")).toBe("middle")
		expect(inferEducationStageFromGradeLabel("grade_6_clc_prep")).toBe("primary")
		expect(inferEducationStageFromGradeLabel("Lớp 8")).toBe("middle")
		expect(inferEducationStageFromGradeLabel("Grade 8")).toBe("middle")
		expect(inferEducationStageFromGradeLabel("grade_11")).toBe("high_school")

		const ex = {
			exerciseId: "ex-twist-parity",
			title: "Balance force",
			difficulty: "basic" as const,
			question: {
				_tag: "MultipleChoiceQuestion" as const,
				questionId: QuestionId.makeUnsafe("q-twist-parity"),
				promptMarkdown: "Test question",
				options: ["A", "B", "C", "D"] as const,
				correctOptionIndex: 0 as const,
				explanationMarkdown: "Explanation"
			},
			solutionMethods: [
				{
					methodId: "m1",
					label: "Method 1",
					whenToUse: "Direct",
					comparisonNote: "Fast",
					steps: []
				},
				{
					methodId: "m2",
					label: "Method 2",
					whenToUse: "Shifted",
					comparisonNote: "Alternative",
					steps: []
				}
			]
		}
		const twistVi = resolveExerciseCounterfactualTwist(ex, undefined, "vi")
		const twistEn = resolveExerciseCounterfactualTwist(ex, undefined, "en")
		expect(twistVi.correctOptionIndex).toBe(twistEn.correctOptionIndex)
	})

	it.effect("collects recognitionSignals markdown and validates InteractiveLabBlock invariants in validateConceptPackDeep", () =>
		Effect.gen(function*() {
			const basePack = ConceptPack.makeUnsafe({
				conceptId: ConceptId.makeUnsafe("phys-10-lab-check"),
				version: 1,
				stage: "high_school",
				gradeOrTrack: "grade_10",
				subject: "physics",
				topicSlug: "dong-luc-hoc",
				title: "Kiểm tra lab tương tác",
				realWorldHook: {
					phenomenonQuestion: "Vì sao?",
					explanationMarkdown: "Giải thích."
				},
				analogyBlock: {
					title: "Ví dụ",
					bodyMarkdown: "Nội dung."
				},
				backwardTree: {
					goalNodeId: BackwardNodeId.makeUnsafe("goal-1"),
					nodes: [
						{
							_tag: "GoalNode",
							nodeId: BackwardNodeId.makeUnsafe("goal-1"),
							targetSymbol: "F",
							promptQuestion: "Find F?",
							correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-1"),
							distractorRuleNodeIds: []
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("rule-1"),
							formulaLatex: "F = m a",
							explanation: "Newton 2",
							requiredNodeIds: [BackwardNodeId.makeUnsafe("given-1")],
							distractorHint: undefined
						},
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("given-1"),
							factLabel: "m = 2 kg",
							valueText: "2 kg"
						}
					]
				},
				forwardExecution: {
					steps: [{ stepNumber: 1, description: "Step 1", latexExpression: "F=2a" }],
					finalAnswerText: "2a"
				},
				problemTypes: [
					{
						typeId: "pt-1",
						title: "Dạng 1",
						recognitionSignals: "SIGNAL_TOKEN_CHECK",
						problemStatementMarkdown: "Tính F.",
						methods: []
					}
				],
				interactiveLab: {
					_tag: "BalanceScaleManipulative",
					title: "Broken step",
					instructionMarkdown: "Add",
					prediction: {
						questionMarkdown: "How much?",
						options: ["1", "2", "3"],
						correctOptionIndex: 0,
						explanationMarkdown: "1"
					},
					leftPanLabel: "Left",
					rightPanLabel: "Right",
					initialRightWeight: 0,
					targetRightWeight: 1,
					stepWeight: 0,
					unitLabel: "kg",
					deductionTakeawayMarkdown: "Done"
				}
			})

			expect(collectConceptPackMarkdownFields(basePack)).toContain("SIGNAL_TOKEN_CHECK")
			const brokenExit = yield* Effect.exit(validateConceptPackDeep(basePack))
			expect(Exit.isFailure(brokenExit)).toBe(true)

			const validExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: {
						_tag: "LogicTileSorterManipulative",
						title: "Valid Sorter",
						instructionMarkdown: "Sort",
						prediction: {
							questionMarkdown: "Where?",
							options: ["A", "B", "C"],
							correctOptionIndex: 0,
							explanationMarkdown: "A"
						},
						buckets: [{ bucketId: "b1", label: "Bucket 1" }],
						tiles: [{ tileId: "t1", label: "Tile 1", correctBucketId: "b1" }],
						deductionTakeawayMarkdown: "Sorted"
					}
				})
			)
			expect(Exit.isSuccess(validExit)).toBe(true)

			const nanSandboxExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: {
						_tag: "ParameterSandboxManipulative",
						title: "NaN Sandbox",
						instructionMarkdown: "Adjust",
						prediction: {
							questionMarkdown: "What happens?",
							options: ["A", "B", "C"],
							correctOptionIndex: 0,
							explanationMarkdown: "A"
						},
						parameterSymbol: "x",
						parameterLabel: "x",
						parameterUnit: "m",
						minValue: Number.NaN,
						maxValue: 10,
						stepValue: 1,
						initialValue: 0,
						targetValue: 5,
						outputLabel: "y",
						outputUnit: "m",
						multiplier: 2,
						deductionTakeawayMarkdown: "Done"
					}
				})
			)
			expect(Exit.isFailure(nanSandboxExit)).toBe(true)

			const negativeInitialScaleExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: {
						_tag: "BalanceScaleManipulative",
						title: "Negative Initial Balance",
						instructionMarkdown: "Add",
						prediction: {
							questionMarkdown: "How much?",
							options: ["1", "2", "3"],
							correctOptionIndex: 0,
							explanationMarkdown: "1"
						},
						leftPanLabel: "Left",
						rightPanLabel: "Right",
						initialRightWeight: -1,
						targetRightWeight: 1,
						stepWeight: 0.5,
						unitLabel: "kg",
						deductionTakeawayMarkdown: "Done"
					}
				})
			)
			expect(Exit.isFailure(negativeInitialScaleExit)).toBe(true)

			const dupBarSegmentExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: {
						_tag: "BarModelManipulative",
						title: "Dup Bar",
						instructionMarkdown: "Adjust",
						prediction: {
							questionMarkdown: "What?",
							options: ["A", "B", "C"],
							correctOptionIndex: 0,
							explanationMarkdown: "A"
						},
						totalLabel: "Total",
						totalValue: 10,
						unitNoun: "items",
						segments: [
							{
								segmentId: "seg-1",
								label: "One",
								initialPartsCount: 1,
								targetPartsCount: 2
							},
							{
								segmentId: "seg-1",
								label: "Two",
								initialPartsCount: 1,
								targetPartsCount: 3
							}
						],
						deductionTakeawayMarkdown: "Done"
					}
				})
			)
			expect(Exit.isFailure(dupBarSegmentExit)).toBe(true)

			const badVersionExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					version: 0,
					interactiveLab: undefined
				})
			)
			expect(Exit.isFailure(badVersionExit)).toBe(true)

			const nodeTags = basePack.backwardTree.nodes.map((node) =>
				BackwardNode.match(node, {
					GoalNode: (g) => g.targetSymbol,
					FormulaOrRuleNode: (r) => r.formulaLatex,
					GivenFactNode: (f) => f.factLabel
				})
			)
			expect(nodeTags).toEqual(["F", "F = m a", "m = 2 kg"])

			const orphanNodeExit = yield* Effect.exit(
				validateBackwardTree({
					...basePack.backwardTree,
					nodes: [
						...basePack.backwardTree.nodes,
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("orphan-fact"),
							factLabel: "Unused",
							valueText: "0"
						}
					]
				})
			)
			expect(Exit.isFailure(orphanNodeExit)).toBe(true)

			const unreachableScaleExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: {
						_tag: "BalanceScaleManipulative",
						title: "Unreachable Scale",
						instructionMarkdown: "Add",
						prediction: {
							questionMarkdown: "How much?",
							options: ["1", "2", "3"],
							correctOptionIndex: 0,
							explanationMarkdown: "1"
						},
						leftPanLabel: "Left",
						rightPanLabel: "Right",
						initialRightWeight: 0,
						targetRightWeight: 5,
						stepWeight: 2,
						unitLabel: "kg",
						deductionTakeawayMarkdown: "Done"
					}
				})
			)
			expect(Exit.isFailure(unreachableScaleExit)).toBe(true)

			const duplicateTypeIdExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: undefined,
					problemTypes: [
						basePack.problemTypes![0]!,
						basePack.problemTypes![0]!
					]
				})
			)
			expect(Exit.isFailure(duplicateTypeIdExit)).toBe(true)

			const duplicateMethodIdExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: undefined,
					problemTypes: [
						{
							...basePack.problemTypes![0]!,
							methods: [
								{
									methodId: "m-dup",
									label: "Method 1",
									whenToUse: "Now",
									comparisonNote: "Fast",
									backwardTree: basePack.backwardTree,
									forwardExecution: basePack.forwardExecution
								},
								{
									methodId: "m-dup",
									label: "Method 2",
									whenToUse: "Later",
									comparisonNote: "Slow",
									backwardTree: basePack.backwardTree,
									forwardExecution: basePack.forwardExecution
								}
							]
						}
					]
				})
			)
			expect(Exit.isFailure(duplicateMethodIdExit)).toBe(true)

			const sampleExercise = (
				exerciseId: string,
				stepIds: ReadonlyArray<string> = ["step-1"]
			) => ({
				exerciseId,
				difficulty: "basic" as const,
				title: "Exercise",
				question: {
					_tag: "MultipleChoiceQuestion" as const,
					questionId: QuestionId.makeUnsafe(`q-${exerciseId}`),
					promptMarkdown: "Prompt",
					options: ["A", "B", "C", "D"] as const,
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Exp"
				},
				checkpointSteps: stepIds.map((stepId) => ({
					stepId,
					promptMarkdown: "Step",
					options: ["1", "2", "3", "4"] as const,
					correctOptionIndex: 0 as const,
					explanationMarkdown: "Exp"
				})),
				solutionMethods: []
			})

			const duplicateExerciseIdExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: undefined,
					problemTypes: [
						{
							...basePack.problemTypes![0]!,
							practiceExercises: [
								sampleExercise("ex-dup", ["s1"]),
								sampleExercise("ex-dup", ["s2"])
							]
						}
					]
				})
			)
			expect(Exit.isFailure(duplicateExerciseIdExit)).toBe(true)

			const duplicateStepIdExit = yield* Effect.exit(
				validateConceptPackDeep({
					...basePack,
					interactiveLab: undefined,
					problemTypes: [
						{
							...basePack.problemTypes![0]!,
							practiceExercises: [
								sampleExercise("ex-1", ["step-dup", "step-dup"])
							]
						}
					]
				})
			)
			expect(Exit.isFailure(duplicateStepIdExit)).toBe(true)
		})
	)

	it("does not fall back to unrelated catalog packs when explicit subjects or focusedTopicSlugs have zero matches", () => {
		const physicsPack = ConceptPack.makeUnsafe({
			conceptId: ConceptId.makeUnsafe("phys-10-motion"),
			version: 1,
			stage: "high_school",
			gradeOrTrack: "grade_10",
			subject: "physics",
			topicSlug: "kinematics",
			title: "Kinematics",
			realWorldHook: {
				phenomenonQuestion: "Why?",
				explanationMarkdown: "Because."
			},
			analogyBlock: {
				title: "Analogy",
				bodyMarkdown: "Body."
			},
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("goal-v"),
				nodes: [
					{
						_tag: "GoalNode",
						nodeId: BackwardNodeId.makeUnsafe("goal-v"),
						targetSymbol: "v",
						promptQuestion: "Find v?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-v"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode",
						nodeId: BackwardNodeId.makeUnsafe("rule-v"),
						formulaLatex: "v = s / t",
						explanation: "Speed",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("given-s")],
						distractorHint: undefined
					},
					{
						_tag: "GivenFactNode",
						nodeId: BackwardNodeId.makeUnsafe("given-s"),
						factLabel: "s = 10 m",
						valueText: "10 m"
					}
				]
			},
			forwardExecution: {
				steps: [{ stepNumber: 1, description: "Step 1", latexExpression: "v=10/t" }],
				finalAnswerText: "5 m/s"
			}
		})

		const noSubjectMatch = filterAndRankConceptPacks([physicsPack], {
			...DEFAULT_CONCEPT_SEARCH_CRITERIA,
			stage: "high_school",
			subjects: ["chemistry"]
		})
		expect(noSubjectMatch.packs).toEqual([])
		expect(noSubjectMatch.matchTier).toBe("exact")

		const noTopicMatch = filterAndRankConceptPacks([physicsPack], {
			...DEFAULT_CONCEPT_SEARCH_CRITERIA,
			stage: "high_school",
			focusedTopicSlugs: ["non-existent-topic"]
		})
		expect(noTopicMatch.packs).toEqual([])
		expect(noTopicMatch.matchTier).toBe("exact")
	})
})
