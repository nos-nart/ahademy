import { Effect, Schema } from "effect"
import { Machine } from "@typeonce/effect-machine"
import { describe, expect, it } from "vite-plus/test"
import {
	addDaysIsoDate,
	ALL_STEM_SUBJECTS,
	ALL_STUDENT_GRADE_TRACKS,
	BackwardNodeId,
	buildWeaknessRepairBrief,
	computeStudentGamificationState,
	ConceptId,
	type ConceptPack,
	countActiveConceptSearchFilters,
	createDefaultUserAcademicProfile,
	createEmptyLearningLoopState,
	createInitialHomeSearchProfileSyncState,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	deriveConceptSearchCriteriaFromProfile,
	deriveMethodRecognitionAndTrapCheck,
	deriveMistakeTransferCheck,
	diffIsoDatesInDays,
	evaluateAdminRouteGuard,
	ExamId,
	filterAndRankConceptPacks,
	formatAcademicIdentityBadge,
	hasSavedLearningPreferences,
	IsoDateString,
	isGuestAcademicProfile,
	isSelectableStemSubject,
	listDueSpacedReviewCards,
	markMistakeRepaired,
	MindMapViewerEvents,
	MindMapViewerMachine,
	type MockExam,
	MultipleChoiceAnswer,
	normalizeAvatarFrameId,
	normalizeOptionalAvatarUrl,
	normalizeOptionalSchoolName,
	QuestionId,
	reconcileHomeSearchCriteriaWithProfile,
	recordCommunityXpActivity,
	recordConceptAttemptOutcome,
	recordFlashcardReviewOutcome,
	recordMockExamAttemptOutcome,
	recordWhatIfTwistOutcome,
	reopenRepairedMistake,
	resolveEducationStageForGradeTrack,
	resolveExerciseCounterfactualTwist,
	resolveTargetSchoolPickerMode,
	SELECTABLE_STEM_SUBJECTS,
	StudentLearningLoopState,
	UserAcademicProfile,
	UserId
} from "../src/index"

const SAMPLE_PACK: ConceptPack = {
	conceptId: ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc"),
	version: 1,
	stage: "high_school",
	gradeOrTrack: "Lớp 11",
	subject: "chemistry",
	topicSlug: "can-bang-hoa-hoc",
	title: "Cân bằng hóa học & Nguyên lý Le Chatelier",
	eli5Block: {
		summaryQuestion: "Cân bằng hóa học là gì?",
		bodyMarkdown: "Là khi tốc độ phản ứng thuận bằng tốc độ phản ứng nghịch."
	},
	realWorldHook: {
		phenomenonQuestion: "Tại sao tổng hợp NH3 cần áp suất cao?",
		explanationMarkdown: "Để dịch chuyển cân bằng theo chiều giảm số mol khí."
	},
	analogyBlock: {
		title: "Cầu thang cuốn ngược chiều",
		bodyMarkdown: "Đi bộ lên với tốc độ bằng thang cuốn đi xuống."
	},
	backwardTree: {
		goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
		nodes: [
			{
				_tag: "GoalNode",
				nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
				targetSymbol: "K_c",
				promptQuestion: "Tính hằng số cân bằng K_c của hệ khí",
				correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
				distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-kc-trap")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
				formulaLatex: "K_c = \\frac{[C]^c}{[A]^a[B]^b}",
				explanation: "Biểu thức hằng số cân bằng chỉ tính chất khí và chất tan",
				requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-eq-conc")]
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
				formulaLatex: "K_c = \\frac{[C]^c}{[A]_{ban\\ dau}^a}",
				explanation: "Thay nhầm nồng độ ban đầu hoặc đưa chất rắn vào K_c",
				requiredNodeIds: [],
				distractorHint:
					"Sai lầm phổ biến: Không được thay nồng độ ban đầu hoặc chất rắn nguyên chất vào biểu thức K_c."
			},
			{
				_tag: "GivenFactNode",
				nodeId: BackwardNodeId.makeUnsafe("fact-eq-conc"),
				factLabel: "Nồng độ cân bằng của các chất khí",
				valueText: "[A], [B], [C] tại trạng thái cân bằng"
			}
		]
	},
	forwardExecution: {
		steps: [
			{
				stepNumber: 1,
				description: "Lập bảng ICE (Ban đầu - Phản ứng - Cân bằng)",
				latexExpression: "[A]_{cb} = [A]_0 - x"
			}
		],
		finalAnswerText: "K_c = 4,0"
	},
	problemTypes: [
		{
			typeId: "type-kc-ice",
			title: "Dạng 1: Tính K_c và hiệu suất phản ứng thuận nghịch",
			recognitionSignals:
				"Đề cho nồng độ hoặc số mol ban đầu và một dữ kiện ở trạng thái cân bằng.",
			problemStatementMarkdown:
				"Cho 1 mol $N_2$ và 3 mol $H_2$ vào bình 1 L. Khi cân bằng thu được 0,4 mol $NH_3$. Tính $K_c$.",
			methods: [
				{
					methodId: "method-ice-table",
					label: "Cách 1: Bảng 3 dòng (Ban đầu - Phản ứng - Cân bằng)",
					whenToUse:
						"Dùng khi đề bài cho nồng độ ban đầu và yêu cầu tìm nồng độ cân bằng của từng chất.",
					comparisonNote: "Trực quan, tránh nhầm hệ số tỉ lượng.",
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
								targetSymbol: "K_c",
								promptQuestion: "Tính hằng số cân bằng K_c của hệ khí",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								distractorRuleNodeIds: [
									BackwardNodeId.makeUnsafe("rule-kc-trap")
								]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]^a[B]^b}",
								explanation:
									"Biểu thức hằng số cân bằng chỉ tính chất khí và chất tan",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-eq-conc")]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]_{ban\\ dau}^a}",
								explanation:
									"Thay nhầm nồng độ ban đầu hoặc đưa chất rắn vào K_c",
								requiredNodeIds: [],
								distractorHint:
									"Sai lầm phổ biến: Không được thay nồng độ ban đầu hoặc chất rắn nguyên chất vào biểu thức K_c."
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("fact-eq-conc"),
								factLabel: "Nồng độ cân bằng của các chất khí",
								valueText: "[A], [B], [C] tại trạng thái cân bằng"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Lập bảng ICE",
								latexExpression: "[NH_3] = 0,4M"
							}
						],
						finalAnswerText: "K_c = 0,296"
					}
				},
				{
					methodId: "method-pressure-mole",
					label: "Cách 2: Bảo toàn nguyên tố / Tỉ lệ áp suất trước - sau",
					whenToUse:
						"Dùng khi đề bài cho tỉ khối hỗn hợp khí hoặc tỉ lệ áp suất $P_1/P_2$ mà không cho số mol từng chất.",
					comparisonNote: "Giải nhanh trắc nghiệm trong 20 giây.",
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-kc"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("goal-kc"),
								targetSymbol: "K_c",
								promptQuestion: "Tính hằng số cân bằng K_c của hệ khí",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								distractorRuleNodeIds: [
									BackwardNodeId.makeUnsafe("rule-kc-trap")
								]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-correct"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]^a[B]^b}",
								explanation:
									"Biểu thức hằng số cân bằng chỉ tính chất khí và chất tan",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("fact-eq-conc")]
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
								formulaLatex: "K_c = \\frac{[C]^c}{[A]_{ban\\ dau}^a}",
								explanation: "Thay nhầm nồng độ ban đầu",
								requiredNodeIds: [],
								distractorHint: "Phải dùng nồng độ lúc cân bằng."
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("fact-eq-conc"),
								factLabel: "Nồng độ cân bằng",
								valueText: "[A], [B], [C]"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Áp dụng độ giảm số mol khí",
								latexExpression: "\\Delta n = n_{dau} - n_{sau}"
							}
						],
						finalAnswerText: "K_c = 0,296"
					}
				}
			],
			practiceExercises: [
				{
					exerciseId: "ex-chem-1",
					difficulty: "basic",
					title: "Bài 1: Nhận diện chất trong biểu thức K_c",
					question: {
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("q-chem-1"),
						promptMarkdown:
							"Cho cân bằng $C(s) + CO_2(g) \\rightleftharpoons 2CO(g)$. Biểu thức $K_c$ là:",
						options: [
							"$K_c = \\frac{[CO]^2}{[CO_2]}$",
							"$K_c = \\frac{[CO]^2}{[C][CO_2]}$",
							"$K_c = \\frac{[CO]}{[CO_2]}$",
							"$K_c = \\frac{[CO_2]}{[CO]^2}$"
						],
						correctOptionIndex: 0,
						explanationMarkdown:
							"Chất rắn $C(s)$ không xuất hiện trong biểu thức $K_c$."
					},
					solutionMethods: [
						{
							methodId: "sol-1",
							label: "Cách 1: Loại trừ pha rắn nguyên chất",
							whenToUse: "Khi phản ứng dị thể có chất rắn (s) hoặc lỏng nguyên chất (l).",
							comparisonNote: "Nhìn nhanh trong 5 giây.",
							steps: [
								{
									stepNumber: 1,
									description: "Bỏ C(s) khỏi biểu thức",
									latexExpression: "K_c = \\frac{[CO]^2}{[CO_2]}"
								}
							]
						},
						{
							methodId: "sol-2",
							label: "Cách 2: Kiểm tra thứ nguyên nồng độ",
							whenToUse: "Khi cần kiểm tra bậc số mũ cân bằng.",
							comparisonNote: "Chặt chẽ về mặt bản chất nhiệt động.",
							steps: [
								{
									stepNumber: 1,
									description: "Thay hoạt độ chất rắn bằng 1",
									latexExpression: "a_{C(s)} = 1"
								}
							]
						}
					]
				}
			]
		}
	]
}

describe("Learning Loop Domain Model", () => {
	it("derives active method-recognition and misconception-trap checks from a ConceptPack", () => {
		const check = deriveMethodRecognitionAndTrapCheck(
			SAMPLE_PACK,
			SAMPLE_PACK.problemTypes?.[0],
			0
		)

		expect(check.methodRecognition).toBeDefined()
		expect(check.methodRecognition?.options).toHaveLength(2)
		expect(check.methodRecognition?.correctMethodId).toBe("method-ice-table")
		expect(check.methodRecognition?.scenarioSignal).toContain(
			"nồng độ ban đầu"
		)

		expect(check.misconceptionTrap).toBeDefined()
		expect(check.misconceptionTrap?.correctRule.nodeId).toBe("rule-kc-correct")
		expect(check.misconceptionTrap?.trapRule.nodeId).toBe("rule-kc-trap")
		expect(check.misconceptionTrap?.trapRule.distractorHint).toContain(
			"Sai lầm phổ biến"
		)
	})

	it("resolves a counterfactual What-If Twist for any PracticeExercise", () => {
		const exercise = SAMPLE_PACK.problemTypes![0]!.practiceExercises![0]!
		const twistVi = resolveExerciseCounterfactualTwist(
			exercise,
			SAMPLE_PACK.problemTypes?.[0],
			"vi"
		)

		expect(twistVi.promptMarkdown.length).toBeGreaterThan(10)
		expect(twistVi.options).toHaveLength(3)
		expect(twistVi.correctOptionIndex).toBeGreaterThanOrEqual(0)
		expect(twistVi.correctOptionIndex).toBeLessThanOrEqual(2)
		expect(twistVi.explanationMarkdown).toContain("Cách 2")
	})

	it("records failed attempts into mistakeQueue, updates mastery, and marks repaired when solved", () => {
		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-1"))

		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			problemTypeTitle: "Dạng 1: Tính K_c",
			exerciseId: "ex-chem-1",
			failedNodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài 1: Nhận diện chất trong biểu thức K_c",
			repairHintMarkdown: "Chất rắn C(s) không có mặt trong biểu thức K_c.",
			timestampEpochMs: 1_700_000_000_000
		})

		expect(state.summary.needsReviewConceptIds).toContain(SAMPLE_PACK.conceptId)
		expect(state.summary.masteredConceptCount).toBe(0)
		expect(state.mistakeQueue).toHaveLength(1)
		expect(state.mistakeQueue[0]?.status).toBe("needs_repair")
		expect(state.mistakeQueue[0]?.failureCount).toBe(1)

		const briefBefore = buildWeaknessRepairBrief(state)
		expect(briefBefore.pendingRepairCount).toBe(1)
		expect(briefBefore.recommendedNextAction?.conceptId).toBe(
			SAMPLE_PACK.conceptId
		)

		// Now the student solves the exercise correctly
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			problemTypeTitle: "Dạng 1: Tính K_c",
			exerciseId: "ex-chem-1",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài 1: Nhận diện chất trong biểu thức K_c",
			repairHintMarkdown: "Chất rắn C(s) không có mặt trong biểu thức K_c.",
			timestampEpochMs: 1_700_000_060_000
		})

		expect(state.mistakeQueue[0]?.status).toBe("repaired")
		expect(state.summary.needsReviewConceptIds).toHaveLength(0)
		expect(state.summary.masteredConceptCount).toBe(0)

		const briefAfter = buildWeaknessRepairBrief(state)
		expect(briefAfter.pendingRepairCount).toBe(0)
		expect(briefAfter.repairedCount).toBe(1)

		// Reach >= 70% accuracy (3 correct out of 4 attempts) -> concept counts as mastered
		for (let i = 0; i < 2; i++) {
			state = recordConceptAttemptOutcome(state, {
				conceptId: SAMPLE_PACK.conceptId,
				conceptTitle: SAMPLE_PACK.title,
				subject: SAMPLE_PACK.subject,
				exerciseId: `ex-chem-master-${i + 2}`,
				source: "practice_exercise",
				isCorrect: true,
				promptSummary: "Luyện tập củng cố",
				repairHintMarkdown: "Gợi ý",
				timestampEpochMs: 1_700_000_120_000 + i * 20_000
			})
		}
		expect(state.summary.masteredConceptCount).toBe(1)
	})

	it("records mock exam wrong answers into mistakeQueue and allows explicit repair", () => {
		const exam: MockExam = {
			examId: ExamId.makeUnsafe("exam-chem-1"),
			version: 1,
			title: "Đề thi thử Hóa 11",
			stage: "high_school",
			gradeOrTrack: "Lớp 11",
			subject: "chemistry",
			durationSeconds: 900,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-exam-1"),
					promptMarkdown: "Câu hỏi cân bằng hóa học",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 0,
					explanationMarkdown: "Giải thích chi tiết cân bằng hóa học.",
					conceptId: SAMPLE_PACK.conceptId
				}
			]
		}

		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-1"))
		state = recordMockExamAttemptOutcome(
			state,
			exam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-exam-1"),
					selectedOptionIndex: 2
				})
			],
			[SAMPLE_PACK],
			1_700_000_100_000
		)

		expect(state.summary.completedExamCount).toBe(1)
		expect(state.mistakeQueue).toHaveLength(1)
		expect(state.mistakeQueue[0]?.source).toBe("mock_exam")
		expect(state.mistakeQueue[0]?.conceptTitle).toBe(SAMPLE_PACK.title)

		const mistakeId = state.mistakeQueue[0]!.mistakeId
		state = markMistakeRepaired(state, mistakeId, 1_700_000_200_000)
		expect(state.mistakeQueue[0]?.status).toBe("repaired")
		expect(state.summary.needsReviewConceptIds).toHaveLength(0)
	})

	it("computes two-stage anti-farming XP, STEM levels, and 7 achievement badges without double-counting duplicates", () => {
		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-minh"))

		// 1. Default profile & Lv.1 rookie state
		const initialGamification = computeStudentGamificationState(state, "vi")
		expect(initialGamification.totalXp).toBe(0)
		expect(initialGamification.level).toBe(1)
		expect(initialGamification.levelTitle).toContain("Tân binh STEM")
		expect(initialGamification.unlockedBadgeCount).toBe(0)

		// 2. Solve basic (+15), intermediate (+25), and advanced (+40) exercises; repeating basic does not farm XP
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-basic-1",
			exerciseDifficulty: "basic",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài cơ bản 1",
			repairHintMarkdown: "Gợi ý"
		})
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-basic-1",
			exerciseDifficulty: "basic",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài cơ bản 1 (lặp lại)",
			repairHintMarkdown: "Gợi ý"
		})
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-inter-1",
			exerciseDifficulty: "intermediate",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài thông hiểu 1",
			repairHintMarkdown: "Gợi ý"
		})
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-adv-1",
			exerciseDifficulty: "advanced",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài vận dụng cao 1",
			repairHintMarkdown: "Gợi ý"
		})
		// Complete backward tree (+15)
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			source: "backward_stepper",
			isCorrect: true,
			promptSummary: "Hoàn thành cây suy luận ngược",
			repairHintMarkdown: "Gợi ý"
		})

		const afterSelfStudy = computeStudentGamificationState(state, "vi")
		// 15 + 25 + 40 + 15 = 95 XP
		expect(afterSelfStudy.selfStudyXp).toBe(95)
		expect(
			afterSelfStudy.badges.find((b) => b.badgeId === "backward-chain-initiate")
				?.unlocked
		).toBe(true)

		// 3. Pass 3 Counterfactual What-If Twists (3 * 20 = +60 XP) -> unlocks counterfactual-thinker
		state = recordWhatIfTwistOutcome(state, "ex-basic-1", true)
		state = recordWhatIfTwistOutcome(state, "ex-inter-1", true)
		state = recordWhatIfTwistOutcome(state, "ex-adv-1", true)
		// Duplicate twist on same exercise should not farm XP
		state = recordWhatIfTwistOutcome(state, "ex-adv-1", true)

		const afterTwists = computeStudentGamificationState(state, "vi")
		expect(afterTwists.selfStudyXp).toBe(155)
		expect(afterTwists.level).toBe(2)
		expect(afterTwists.levelTitle).toContain("Thợ săn Công thức")
		expect(
			afterTwists.badges.find((b) => b.badgeId === "counterfactual-thinker")
				?.unlocked
		).toBe(true)

		// 4. Blank exam submission (<50% answered) awards 0 exam XP; full submission awards +40 base + accuracy bonus
		const twoQuestionExam: MockExam = {
			examId: ExamId.makeUnsafe("exam-chem-2q"),
			version: 1,
			title: "Đề Hóa 2 câu",
			stage: "high_school",
			gradeOrTrack: "Lớp 11",
			subject: "chemistry",
			durationSeconds: 900,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-1"),
					promptMarkdown: "Câu 1",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 0,
					explanationMarkdown: "Giải thích 1",
					conceptId: SAMPLE_PACK.conceptId
				},
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-2"),
					promptMarkdown: "Câu 2",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 1,
					explanationMarkdown: "Giải thích 2",
					conceptId: SAMPLE_PACK.conceptId
				}
			]
		}

		// Blank submission (0 answers out of 2) -> 0 exam XP
		const afterBlankExam = recordMockExamAttemptOutcome(
			state,
			twoQuestionExam,
			[],
			[SAMPLE_PACK]
		)
		expect(computeStudentGamificationState(afterBlankExam, "vi").examXp).toBe(0)

		// Full submission with both answers correct -> repairs the 2 mistakes from blank exam (+60 repair XP) and scores 10/10 on exam (+40 base + 60 accuracy = +100 exam XP)
		state = recordMockExamAttemptOutcome(
			afterBlankExam,
			twoQuestionExam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-1"),
					selectedOptionIndex: 0
				}),
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-2"),
					selectedOptionIndex: 1
				})
			],
			[SAMPLE_PACK]
		)

		const afterFullExam = computeStudentGamificationState(state, "vi")
		expect(afterFullExam.examXp).toBeGreaterThanOrEqual(40)
		expect(
			afterFullExam.badges.find((b) => b.badgeId === "mock-exam-finisher")
				?.unlocked
		).toBe(true)
		expect(
			afterFullExam.badges.find((b) => b.badgeId === "mistake-repair-champion")
				?.unlocked
		).toBe(true)

		// 5. Community two-stage XP: backward hint reply (+5 first reply + 15 backward hint), helpful vote (+20), teacher endorsement (+50)
		state = recordCommunityXpActivity(state, {
			kind: "reply_posted",
			threadId: "thread-1",
			isBackwardChainHint: true
		})
		// Second reply in the same thread does not farm base reply XP
		state = recordCommunityXpActivity(state, {
			kind: "reply_posted",
			threadId: "thread-1",
			isBackwardChainHint: false
		})
		state = recordCommunityXpActivity(state, {
			kind: "helpful_vote_received",
			count: 1
		})
		state = recordCommunityXpActivity(state, {
			kind: "teacher_endorsement_received",
			count: 1
		})

		const afterCommunity = computeStudentGamificationState(state, "vi")
		expect(afterCommunity.communityXp).toBe(5 + 15 + 20 + 50)
		expect(
			afterCommunity.badges.find((b) => b.badgeId === "backward-hint-mentor")
				?.unlocked
		).toBe(true)
		expect(
			afterCommunity.badges.find((b) => b.badgeId === "approved-analogy-author")
				?.unlocked
		).toBe(true)
		expect(
			afterCommunity.badges.find((b) => b.badgeId === "approved-analogy-author")
				?.progressPercent
		).toBe(100)
		expect(afterCommunity.avatarFrames).toHaveLength(8)
		expect(afterCommunity.avatarFrames.map((f) => f.frameId)).toEqual([
			"rank-iron",
			"rank-bronze",
			"rank-silver",
			"rank-gold",
			"rank-platinum",
			"rank-diamond",
			"rank-master",
			"verified-educator-seal"
		])
		expect(afterCommunity.avatarFrames.map((f) => f.rankTier)).toEqual([
			"I",
			"II",
			"III",
			"IV",
			"V",
			"VI",
			"VII",
			"educator"
		])
		expect(normalizeAvatarFrameId("blueprint-starter")).toBe("rank-iron")
		expect(normalizeAvatarFrameId("copper-circuit")).toBe("rank-bronze")
		expect(normalizeAvatarFrameId("emerald-prism")).toBe("rank-silver")
		expect(normalizeAvatarFrameId("solar-laurel")).toBe("rank-gold")
		expect(normalizeAvatarFrameId("celestial-scholar")).toBe("rank-master")
		expect(afterCommunity.avatarAccessories).toHaveLength(6)
		expect(afterCommunity.activeFrameId).toBeDefined()
		expect(afterCommunity.activeAccessoryId).toBeDefined()
		expect(afterCommunity.activePinnedBadgeId).toBe("backward-chain-initiate")
	})

	it("discriminates guest vs student vs pending teacher vs admin-verified teacher profiles and K-12 grade tracks", () => {
		const guestProfile = createDefaultUserAcademicProfile(
			UserId.makeUnsafe("guest")
		)
		expect(isGuestAcademicProfile(guestProfile)).toBe(true)
		expect(guestProfile.authStatus).toBe("guest")
		expect(guestProfile.onboardingCompleted).toBe(false)
		expect(guestProfile.schoolName).toBe("")
		expect(guestProfile.email).toBe("")
		expect(formatAcademicIdentityBadge(guestProfile, 1, "vi")).toBe(
			"Tài khoản Khách (Chưa đăng nhập)"
		)
		expect(formatAcademicIdentityBadge(guestProfile, 1, "en")).toBe(
			"Guest Account (Not signed in)"
		)
		expect(ALL_STUDENT_GRADE_TRACKS).toHaveLength(10)
		expect(resolveEducationStageForGradeTrack("grade_4")).toBe("primary")
		expect(resolveEducationStageForGradeTrack("grade_6_clc_prep")).toBe(
			"primary"
		)
		expect(resolveEducationStageForGradeTrack("grade_8")).toBe("middle")
		expect(resolveEducationStageForGradeTrack("grade_10_entrance_prep")).toBe(
			"middle"
		)
		expect(resolveEducationStageForGradeTrack("grade_12")).toBe("high_school")
		expect(resolveEducationStageForGradeTrack("university_prep")).toBe(
			"high_school"
		)

		const studentProfile = createDefaultUserAcademicProfile(
			UserId.makeUnsafe("student-lan")
		)
		expect(isGuestAcademicProfile(studentProfile)).toBe(false)
		expect(studentProfile.accountRole).toBe("student")
		expect(formatAcademicIdentityBadge(studentProfile, 3, "vi")).toContain(
			"Lớp 12"
		)

		const pendingTeacherProfile = {
			...studentProfile,
			userId: UserId.makeUnsafe("teacher-hung"),
			displayName: "Thầy Hùng Vật Lí",
			accountRole: "teacher" as const,
			schoolName: "THPT Chuyên Khoa học Tự nhiên",
			focusSubjects: ["physics" as const],
			teacherVerificationStatus: "pending" as const,
			verificationCredentialNote: "hung.vl@hus.edu.vn"
		}
		let teacherState = createEmptyLearningLoopState(
			pendingTeacherProfile.userId
		)
		teacherState = {
			...teacherState,
			profile: pendingTeacherProfile
		}

		// Pending teacher MUST NOT unlock verified-teacher badge or show verified checkmark
		const pendingGamification = computeStudentGamificationState(
			teacherState,
			"vi"
		)
		expect(
			pendingGamification.badges.find((b) => b.badgeId === "verified-teacher")
				?.unlocked
		).toBe(false)
		expect(
			formatAcademicIdentityBadge(pendingTeacherProfile, 2, "vi")
		).toContain("Chờ xác thực")

		// Once Admin approves verification -> unlocks verified-teacher badge and displays Giáo viên xác thực ✓
		const verifiedTeacherProfile = {
			...pendingTeacherProfile,
			teacherVerificationStatus: "verified" as const,
			verifiedByAdminId: UserId.makeUnsafe("user-admin-1"),
			verifiedAtEpochMs: 1_700_000_500_000
		}
		teacherState = {
			...teacherState,
			profile: verifiedTeacherProfile
		}
		const verifiedGamification = computeStudentGamificationState(
			teacherState,
			"vi"
		)
		expect(
			verifiedGamification.badges.find((b) => b.badgeId === "verified-teacher")
				?.unlocked
		).toBe(true)
		expect(
			formatAcademicIdentityBadge(verifiedTeacherProfile, 4, "vi")
		).toContain("Giáo viên")
		expect(
			formatAcademicIdentityBadge(verifiedTeacherProfile, 4, "vi")
		).toContain("✓")
	})

	it("evaluates the admin route guard across unauthenticated, admin, student, teacher, and banned actors", () => {
		const guestDecision = evaluateAdminRouteGuard(undefined, "vi")
		expect(guestDecision.allowed).toBe(false)
		if (!guestDecision.allowed) {
			expect(guestDecision.reason).toBe("unauthenticated")
			expect(guestDecision.message).toContain("đăng nhập")
		}
		const guestDecisionEn = evaluateAdminRouteGuard(undefined, "en")
		expect(guestDecisionEn.allowed).toBe(false)
		if (!guestDecisionEn.allowed) {
			expect(guestDecisionEn.reason).toBe("unauthenticated")
			expect(guestDecisionEn.message).toContain("sign in")
		}
		expect(evaluateAdminRouteGuard({ role: "admin" }, "vi")).toEqual({
			allowed: true
		})

		const studentDecision = evaluateAdminRouteGuard({ role: "student" }, "vi")
		expect(studentDecision.allowed).toBe(false)
		if (!studentDecision.allowed) {
			expect(studentDecision.reason).toBe("forbidden_role")
			expect(studentDecision.message).toContain("Quản trị viên")
		}

		const teacherDecision = evaluateAdminRouteGuard({ role: "teacher" }, "en")
		expect(teacherDecision.allowed).toBe(false)
		if (!teacherDecision.allowed) {
			expect(teacherDecision.reason).toBe("forbidden_role")
			expect(teacherDecision.message).toContain("Ahademy Studio")
		}

		const bannedAdminDecision = evaluateAdminRouteGuard(
			{ role: "admin", banned: true },
			"vi"
		)
		expect(bannedAdminDecision.allowed).toBe(false)
		if (!bannedAdminDecision.allowed) {
			expect(bannedAdminDecision.reason).toBe("banned")
		}
	})

	it("derives ConceptSearchCriteria from UserAcademicProfile and filters/ranks ConceptPacks with stage fallback", () => {
		expect(ALL_STEM_SUBJECTS).toHaveLength(7)
		expect(SELECTABLE_STEM_SUBJECTS).toEqual([
			"math",
			"physics",
			"chemistry",
			"biology",
			"informatics"
		])
		expect(isSelectableStemSubject("math")).toBe(true)
		expect(isSelectableStemSubject("natural_science")).toBe(false)
		expect(isSelectableStemSubject("technology")).toBe(false)

		const guestProfile = createDefaultUserAcademicProfile(
			UserId.makeUnsafe("guest")
		)
		expect(hasSavedLearningPreferences(guestProfile)).toBe(false)

		const guestWithSavedPrefs = {
			...guestProfile,
			gradeOrTrack: "grade_11" as const,
			focusSubjects: ["chemistry" as const, "physics" as const],
			focusedTopicSlugs: ["can-bang-hoa-hoc"],
			preferredDifficulty: "basic" as const,
			preferProfileFilterOnHome: true
		}
		expect(isGuestAcademicProfile(guestWithSavedPrefs)).toBe(true)
		expect(hasSavedLearningPreferences(guestWithSavedPrefs)).toBe(true)

		const derivedCriteria =
			deriveConceptSearchCriteriaFromProfile(guestWithSavedPrefs)
		expect(derivedCriteria.stage).toBe("high_school")
		expect(derivedCriteria.gradeOrTrack).toBe("grade_11")
		expect(derivedCriteria.subjects).toEqual(["chemistry", "physics"])
		expect(derivedCriteria.focusedTopicSlugs).toEqual(["can-bang-hoa-hoc"])
		expect(derivedCriteria.difficulty).toBe("basic")
		expect(countActiveConceptSearchFilters(derivedCriteria)).toBe(5)

		const primaryMathPack: ConceptPack = {
			...SAMPLE_PACK,
			conceptId: ConceptId.makeUnsafe("math-5-bar-model"),
			stage: "primary",
			gradeOrTrack: "grade_5",
			subject: "math",
			topicSlug: "so-do-doan-thang",
			title: "Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng"
		}
		const highSchoolPhysicsPack: ConceptPack = {
			...SAMPLE_PACK,
			conceptId: ConceptId.makeUnsafe("phys-10-projectile"),
			stage: "high_school",
			gradeOrTrack: "grade_10",
			subject: "physics",
			topicSlug: "nem-xien",
			title: "Chuyển động ném xiên và Tầm xa cực đại"
		}
		const catalog = [primaryMathPack, highSchoolPhysicsPack, SAMPLE_PACK]

		const exactResult = filterAndRankConceptPacks(catalog, derivedCriteria)
		expect(exactResult.matchTier).toBe("exact")
		expect(exactResult.exactMatchCount).toBe(1)
		expect(exactResult.packs.map((p) => p.conceptId)).toEqual([
			SAMPLE_PACK.conceptId
		])

		const grade12PhysicsCriteria = {
			...DEFAULT_CONCEPT_SEARCH_CRITERIA,
			stage: "high_school" as const,
			gradeOrTrack: "grade_12" as const,
			subjects: ["physics" as const]
		}
		const fallbackResult = filterAndRankConceptPacks(
			catalog,
			grade12PhysicsCriteria
		)
		expect(fallbackResult.matchTier).toBe("stage_fallback")
		expect(fallbackResult.exactMatchCount).toBe(0)
		expect(fallbackResult.packs[0]?.conceptId).toBe(
			highSchoolPhysicsPack.conceptId
		)

		const keywordResult = filterAndRankConceptPacks(catalog, {
			...DEFAULT_CONCEPT_SEARCH_CRITERIA,
			query: "le chatelier"
		})
		expect(keywordResult.matchTier).toBe("exact")
		expect(keywordResult.packs.map((p) => p.conceptId)).toEqual([
			SAMPLE_PACK.conceptId
		])

		const emptyQueryResult = filterAndRankConceptPacks(catalog, {
			...DEFAULT_CONCEPT_SEARCH_CRITERIA,
			query: "khong-co-bai-hoc-nay-xyz"
		})
		expect(emptyQueryResult.matchTier).toBe("exact")
		expect(emptyQueryResult.packs).toHaveLength(0)

		const initialSync = createInitialHomeSearchProfileSyncState(
			createDefaultUserAcademicProfile(UserId.makeUnsafe("user-sync-1"))
		)
		const savedProfileFromDialog = {
			...initialSync.syncedProfile,
			gradeOrTrack: "grade_11" as const,
			focusSubjects: ["chemistry" as const],
			focusedTopicSlugs: ["can-bang-hoa-hoc"],
			preferredDifficulty: "intermediate" as const,
			preferProfileFilterOnHome: true
		}
		const submittedAdvancedState = {
			criteria: {
				query: "le chatelier",
				stage: "all" as const,
				gradeOrTrack: "all" as const,
				subjects: [],
				focusedTopicSlugs: ["can-bang-hoa-hoc"],
				difficulty: "intermediate" as const,
				hasInteractiveLabOnly: true
			},
			isUsingPreferences: true,
			syncedProfile: savedProfileFromDialog
		}
		const afterDialogRender = reconcileHomeSearchCriteriaWithProfile(
			submittedAdvancedState,
			savedProfileFromDialog,
			false
		)
		expect(afterDialogRender.criteria.query).toBe("le chatelier")
		expect(afterDialogRender.criteria.hasInteractiveLabOnly).toBe(true)
		expect(afterDialogRender.criteria.gradeOrTrack).toBe("all")
		expect(afterDialogRender.criteria.subjects).toEqual([])

		const updatedSettingsProfile = {
			...savedProfileFromDialog,
			gradeOrTrack: "grade_8" as const,
			focusSubjects: ["natural_science" as const]
		}
		const afterSettingsSave = reconcileHomeSearchCriteriaWithProfile(
			afterDialogRender,
			updatedSettingsProfile,
			false
		)
		expect(afterSettingsSave.criteria.gradeOrTrack).toBe("grade_8")
		expect(afterSettingsSave.criteria.subjects).toEqual(["natural_science"])
		expect(afterSettingsSave.criteria.query).toBe("")
		expect(afterSettingsSave.isUsingPreferences).toBe(true)
	})

	it("schedules spaced review flashcards, guards practice repair XP against instant button-mashing, preserves honest mastery accuracy, and builds transfer checks", () => {
		const t0 = 1_700_000_000_000
		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-srs"))

		state = recordFlashcardReviewOutcome(state, {
			cardId: "card-kc-1",
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			knewIt: true,
			reviewedAtEpochMs: t0
		})
		expect(state.spacedReviews).toHaveLength(1)
		expect(state.spacedReviews?.[0]?.intervalDays).toBe(1)
		expect(listDueSpacedReviewCards(state, t0 + 3_600_000)).toHaveLength(0)
		expect(
			listDueSpacedReviewCards(state, t0 + 24 * 3_600_000)
		).toHaveLength(1)

		state = recordFlashcardReviewOutcome(state, {
			cardId: "card-kc-1",
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			knewIt: true,
			reviewedAtEpochMs: t0 + 24 * 3_600_000
		})
		expect(state.spacedReviews?.[0]?.intervalDays).toBe(3)

		state = recordFlashcardReviewOutcome(state, {
			cardId: "card-kc-1",
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			knewIt: false,
			reviewedAtEpochMs: t0 + 2 * 24 * 3_600_000
		})
		expect(state.spacedReviews?.[0]?.lapses).toBe(1)
		expect(state.spacedReviews?.[0]?.repetitions).toBe(0)
		expect(
			listDueSpacedReviewCards(
				state,
				t0 + 2 * 24 * 3_600_000 + 11 * 60_000
			)
		).toHaveLength(1)

		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-mash-1",
			exerciseDifficulty: "basic",
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài thử bẫy nhấn liên tiếp",
			repairHintMarkdown: "Kiểm tra pha rắn/khí trước khi lập Kc.",
			timestampEpochMs: t0
		})
		const mistake = state.mistakeQueue[0]!
		const transfer = deriveMistakeTransferCheck(mistake, SAMPLE_PACK, "vi")
		expect([0, 1, 2]).toContain(transfer.correctOptionIndex)
		expect(transfer.options[transfer.correctOptionIndex]).toContain(
			"trạng thái cân bằng"
		)

		const afterInstantRetry = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-mash-1",
			exerciseDifficulty: "basic",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài thử bẫy nhấn liên tiếp",
			repairHintMarkdown: "Kiểm tra pha rắn/khí trước khi lập Kc.",
			timestampEpochMs: t0 + 2_000
		})
		expect(afterInstantRetry.mistakeQueue[0]?.status).toBe("repaired")
		expect(afterInstantRetry.xpCounters?.repairedMistakeIds).toHaveLength(0)

		let multiFailState = createEmptyLearningLoopState(
			UserId.makeUnsafe("student-honest")
		)
		for (let i = 0; i < 3; i++) {
			multiFailState = recordConceptAttemptOutcome(multiFailState, {
				conceptId: SAMPLE_PACK.conceptId,
				conceptTitle: SAMPLE_PACK.title,
				subject: SAMPLE_PACK.subject,
				exerciseId: "ex-honest-1",
				source: "practice_exercise",
				isCorrect: false,
				promptSummary: "Bài sai 3 lần",
				repairHintMarkdown: "Gợi ý sửa lỗi",
				timestampEpochMs: t0 + i * 1_000
			})
		}
		multiFailState = markMistakeRepaired(
			multiFailState,
			multiFailState.mistakeQueue[0]!.mistakeId,
			t0 + 60_000
		)
		const masteryRec = multiFailState.mastery[0]!
		expect(masteryRec.correctCount).toBe(1)
		expect(masteryRec.attemptsCount).toBe(4)
		expect(multiFailState.summary.masteredConceptCount).toBe(0)
	})

	it("resolves target school picker modes across K-12 tracks, normalizes optional school names, and decodes UserAcademicProfile with or without targetSchoolName", () => {
		expect(resolveTargetSchoolPickerMode("grade_4")).toEqual({
			kind: "k12_catalog",
			targetStage: "middle"
		})
		expect(resolveTargetSchoolPickerMode("grade_5")).toEqual({
			kind: "k12_catalog",
			targetStage: "middle"
		})
		expect(resolveTargetSchoolPickerMode("grade_6_clc_prep")).toEqual({
			kind: "k12_catalog",
			targetStage: "middle"
		})
		expect(resolveTargetSchoolPickerMode("grade_8")).toEqual({
			kind: "k12_catalog",
			targetStage: "high_school"
		})
		expect(resolveTargetSchoolPickerMode("grade_9")).toEqual({
			kind: "k12_catalog",
			targetStage: "high_school"
		})
		expect(resolveTargetSchoolPickerMode("grade_10_entrance_prep")).toEqual({
			kind: "k12_catalog",
			targetStage: "high_school"
		})
		expect(resolveTargetSchoolPickerMode("grade_10")).toEqual({
			kind: "university_free_text"
		})
		expect(resolveTargetSchoolPickerMode("grade_11")).toEqual({
			kind: "university_free_text"
		})
		expect(resolveTargetSchoolPickerMode("grade_12")).toEqual({
			kind: "university_free_text"
		})
		expect(resolveTargetSchoolPickerMode("university_prep")).toEqual({
			kind: "university_free_text"
		})

		expect(normalizeOptionalSchoolName(undefined)).toBeUndefined()
		expect(normalizeOptionalSchoolName(null)).toBeUndefined()
		expect(normalizeOptionalSchoolName("")).toBeUndefined()
		expect(normalizeOptionalSchoolName("   \t  ")).toBeUndefined()
		expect(
			normalizeOptionalSchoolName("  THPT Chuyên Hà Nội - Amsterdam  ")
		).toBe("THPT Chuyên Hà Nội - Amsterdam")

		const decodeProfile = Schema.decodeUnknownSync(UserAcademicProfile)
		const baseRaw = {
			userId: "student-dream-1",
			displayName: "Lê Minh Quân",
			email: "quan@ahademy.vn",
			accountRole: "student",
			gradeOrTrack: "grade_9",
			schoolName: "THCS Cầu Giấy",
			focusSubjects: ["math", "physics"],
			teacherVerificationStatus: "none"
		}
		const withoutTarget = decodeProfile(baseRaw)
		expect(withoutTarget.targetSchoolName).toBeUndefined()

		const withTarget = decodeProfile({
			...baseRaw,
			targetSchoolName: "THPT Chuyên Khoa học Tự nhiên"
		})
		expect(withTarget.targetSchoolName).toBe("THPT Chuyên Khoa học Tự nhiên")
	})

	it("normalizes mock exam averageScore out of 10, upgrades retake score for mock-exam-finisher, preserves mastery.correctCount when reopening backward_stepper mistakes, and guards spaced-repetition conceptId + early review", () => {
		const singleMcqExam: MockExam = {
			examId: ExamId.makeUnsafe("exam-retake-10"),
			version: 1,
			title: "Đề thử thách 1 câu",
			stage: "high_school",
			gradeOrTrack: "Lớp 12",
			subject: "chemistry",
			durationSeconds: 600,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-retake-1"),
					promptMarkdown: "Chọn đáp án A",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 0,
					explanationMarkdown: "Đáp án A.",
					conceptId: SAMPLE_PACK.conceptId
				}
			]
		}

		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-retake"))
		state = recordMockExamAttemptOutcome(
			state,
			singleMcqExam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-retake-1"),
					selectedOptionIndex: 1
				})
			],
			[SAMPLE_PACK],
			1_700_000_000_000
		)
		expect(state.summary.averageScore).toBe(0)
		expect(
			computeStudentGamificationState(state, "vi").badges.find(
				(b) => b.badgeId === "mock-exam-finisher"
			)?.unlocked
		).toBe(false)

		state = recordMockExamAttemptOutcome(
			state,
			singleMcqExam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-retake-1"),
					selectedOptionIndex: 0
				})
			],
			[SAMPLE_PACK],
			1_700_000_100_000
		)
		expect(state.summary.completedExamCount).toBe(1)
		expect(state.summary.averageScore).toBe(10)
		expect(
			state.xpCounters?.completedMockExamScores.find(
				(e) => e.examId === singleMcqExam.examId
			)?.scoreOutOf10
		).toBe(10)
		expect(
			computeStudentGamificationState(state, "vi").badges.find(
				(b) => b.badgeId === "mock-exam-finisher"
			)?.unlocked
		).toBe(true)

		// Retaking the same examId again at 10/10 does not inflate completedExamCount or double-award examXp
		const examXpBeforeSecondRetake = computeStudentGamificationState(
			state,
			"vi"
		).examXp
		state = recordMockExamAttemptOutcome(
			state,
			singleMcqExam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-retake-1"),
					selectedOptionIndex: 0
				})
			],
			[SAMPLE_PACK],
			1_700_000_200_000
		)
		expect(state.summary.completedExamCount).toBe(1)
		expect(state.summary.averageScore).toBe(10)
		expect(computeStudentGamificationState(state, "vi").examXp).toBe(
			examXpBeforeSecondRetake
		)

		let stepperState = createEmptyLearningLoopState(
			UserId.makeUnsafe("student-stepper")
		)
		stepperState = recordConceptAttemptOutcome(stepperState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-1",
			source: "practice_exercise",
			isCorrect: true,
			promptSummary: "Bài thực hành đúng",
			repairHintMarkdown: "Gợi ý",
			timestampEpochMs: 1_700_000_000_000
		})
		expect(stepperState.mastery[0]?.correctCount).toBe(1)

		stepperState = recordConceptAttemptOutcome(stepperState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			failedNodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
			source: "backward_stepper",
			isCorrect: false,
			promptSummary: "Bước suy luận ngược bị bẫy",
			repairHintMarkdown: "Gợi ý bẫy",
			timestampEpochMs: 1_700_000_010_000
		})
		expect(stepperState.mastery[0]?.lastFailedNodeId).toBe(
			BackwardNodeId.makeUnsafe("rule-kc-trap")
		)
		expect(stepperState.mastery[0]?.attemptsCount).toBe(2)

		stepperState = recordConceptAttemptOutcome(stepperState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			source: "backward_stepper",
			isCorrect: true,
			promptSummary: "Sửa xong suy luận ngược",
			repairHintMarkdown: "Gợi ý bẫy",
			timestampEpochMs: 1_700_000_050_000
		})
		expect(stepperState.mastery[0]?.attemptsCount).toBe(2)
		expect(stepperState.mastery[0]?.correctCount).toBe(1)
		expect(stepperState.mastery[0]?.lastFailedNodeId).toBeUndefined()
		const stepperMistakeId = stepperState.mistakeQueue[0]!.mistakeId
		stepperState = reopenRepairedMistake(stepperState, stepperMistakeId)
		expect(stepperState.mistakeQueue[0]?.status).toBe("needs_repair")
		expect(stepperState.mastery[0]?.correctCount).toBe(1)

		const tBase = 1_700_000_000_000
		const otherConceptId = ConceptId.makeUnsafe("phys-12-pendulum")
		let srState = createEmptyLearningLoopState(UserId.makeUnsafe("student-sr"))
		srState = recordFlashcardReviewOutcome(srState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			cardId: "card-eli5",
			knewIt: true,
			reviewedAtEpochMs: tBase
		})
		srState = recordFlashcardReviewOutcome(srState, {
			conceptId: otherConceptId,
			conceptTitle: "Con lắc đơn",
			subject: "physics",
			cardId: "card-eli5",
			knewIt: false,
			reviewedAtEpochMs: tBase + 1_000
		})
		expect(srState.spacedReviews).toHaveLength(2)
		const firstConceptRec = srState.spacedReviews?.find(
			(r) => r.conceptId === SAMPLE_PACK.conceptId
		)
		const secondConceptRec = srState.spacedReviews?.find(
			(r) => r.conceptId === otherConceptId
		)
		expect(firstConceptRec?.repetitions).toBe(1)
		expect(firstConceptRec?.intervalDays).toBe(1)
		expect(secondConceptRec?.repetitions).toBe(0)
		expect(secondConceptRec?.intervalDays).toBe(0)

		srState = recordFlashcardReviewOutcome(srState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			cardId: "card-eli5",
			knewIt: true,
			reviewedAtEpochMs: tBase + 5_000
		})
		const afterEarlyReview = srState.spacedReviews?.find(
			(r) => r.conceptId === SAMPLE_PACK.conceptId
		)
		expect(afterEarlyReview?.repetitions).toBe(1)
		expect(afterEarlyReview?.intervalDays).toBe(1)

		// Explicit badge unpin sentinel ("none") leaves activePinnedBadgeId undefined
		const unlockedState = {
			...stepperState,
			profile: {
				...createDefaultUserAcademicProfile(stepperState.summary.userId),
				pinnedBadgeId: "none"
			}
		}
		const unpinnedGamification = computeStudentGamificationState(
			unlockedState,
			"en"
		)
		expect(unpinnedGamification.activePinnedBadgeId).toBeUndefined()

		// Manual markMistakeRepaired + reopenRepairedMistake on backward_stepper is symmetric
		const beforeManualRepair = stepperState.mastery[0]!
		const manualRepaired = markMistakeRepaired(
			stepperState,
			stepperMistakeId,
			1_700_000_060_000
		)
		expect(manualRepaired.mastery[0]?.attemptsCount).toBe(
			beforeManualRepair.attemptsCount
		)
		expect(manualRepaired.mastery[0]?.correctCount).toBe(
			beforeManualRepair.correctCount
		)
		const reopenedManual = reopenRepairedMistake(
			manualRepaired,
			stepperMistakeId
		)
		expect(reopenedManual.mastery[0]?.attemptsCount).toBe(
			beforeManualRepair.attemptsCount
		)
		expect(reopenedManual.mastery[0]?.correctCount).toBe(
			beforeManualRepair.correctCount
		)
	})

	it("skips unkeyed exams in recordMockExamAttemptOutcome and enforces practice repair cooldown in markMistakeRepaired", () => {
		const initial = createEmptyLearningLoopState(UserId.makeUnsafe("student-r5-6"))
		const unkeyedExam: MockExam = {
			examId: ExamId.makeUnsafe("exam-unkeyed-1"),
			version: 1,
			title: "Đề tự luyện chưa có đáp án",
			stage: "high_school",
			gradeOrTrack: "Lớp 11",
			subject: "chemistry",
			durationSeconds: 900,
			hasOfficialAnswerKey: false,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-u-1"),
					promptMarkdown: "Câu hỏi chưa chốt đáp án",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 0,
					explanationMarkdown: "Chưa có đáp án",
					conceptId: SAMPLE_PACK.conceptId
				}
			]
		}
		const afterUnkeyed = recordMockExamAttemptOutcome(
			initial,
			unkeyedExam,
			[
				MultipleChoiceAnswer.makeUnsafe({
					_tag: "MultipleChoiceAnswer",
					questionId: QuestionId.makeUnsafe("q-u-1"),
					selectedOptionIndex: 2
				})
			],
			[SAMPLE_PACK],
			1_700_000_000_000
		)
		expect(afterUnkeyed).toBe(initial)

		const failedAt = 1_700_000_000_000
		const withMistake = recordConceptAttemptOutcome(initial, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-cool-1",
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài cần cooldown",
			repairHintMarkdown: "Gợi ý",
			timestampEpochMs: failedAt
		})
		const mistakeId = withMistake.mistakeQueue[0]!.mistakeId

		const repairedTooFast = markMistakeRepaired(
			withMistake,
			mistakeId,
			failedAt + 3_000
		)
		expect(repairedTooFast.mistakeQueue[0]?.status).toBe("repaired")
		expect(repairedTooFast.xpCounters?.repairedMistakeIds).toHaveLength(0)

		const repairedAfterCooldown = markMistakeRepaired(
			withMistake,
			mistakeId,
			failedAt + 20_000
		)
		expect(repairedAfterCooldown.mistakeQueue[0]?.status).toBe("repaired")
		expect(repairedAfterCooldown.xpCounters?.repairedMistakeIds).toEqual([
			mistakeId
		])
	})

	it("sanitizes negative/NaN/float XP counts and non-integer timestamps and bounds gamification progress", () => {
		const initial = createEmptyLearningLoopState(UserId.makeUnsafe("student-xp-bounds"))

		// 1. Negative, NaN, and fractional counts in recordCommunityXpActivity must clamp to non-negative integers
		let state = recordCommunityXpActivity(initial, {
			kind: "helpful_vote_received",
			count: -5
		})
		state = recordCommunityXpActivity(state, {
			kind: "teacher_endorsement_received",
			count: Number.NaN
		})
		state = recordCommunityXpActivity(state, {
			kind: "analogy_approved",
			count: 2.9
		})
		expect(state.xpCounters?.helpfulVotesReceived).toBe(0)
		expect(state.xpCounters?.teacherEndorsementsReceived).toBe(0)
		expect(state.xpCounters?.approvedAnalogyCount).toBe(2)

		// 2. Float / NaN timestamps must be truncated/sanitized so StudentLearningLoopState passes Schema.Int
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-float-ts",
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Float timestamp check",
			repairHintMarkdown: "Hint",
			timestampEpochMs: 1_700_000_000_000.75
		})
		state = markMistakeRepaired(
			state,
			state.mistakeQueue[0]!.mistakeId,
			1_700_000_030_000.5
		)
		state = recordFlashcardReviewOutcome(state, {
			cardId: "card-float-ts",
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			knewIt: true,
			reviewedAtEpochMs: 1_700_000_040_000.9
		})
		expect(() =>
			Schema.encodeUnknownSync(StudentLearningLoopState)(state)
		).not.toThrow()

		// 3. computeStudentGamificationState protects against negative counters and NaN exam scores
		const corruptedCountersState: StudentLearningLoopState = {
			...initial,
			xpCounters: {
				...initial.xpCounters!,
				helpfulVotesReceived: -10,
				completedMockExamScores: [
					{ examId: ExamId.makeUnsafe("exam-nan"), scoreOutOf10: Number.NaN }
				]
			}
		}
		const gamification = computeStudentGamificationState(corruptedCountersState, "vi")
		expect(gamification.totalXp).toBe(40)
		expect(gamification.xpProgressPercent).toBeGreaterThanOrEqual(0)
		expect(gamification.xpProgressPercent).toBeLessThanOrEqual(100)
	})

	it("awards passedMethodRecognitionConceptIds only on first-try pass, not after a prior failed attempt", () => {
		let retryState = createEmptyLearningLoopState(
			UserId.makeUnsafe("student-method-retry")
		)
		retryState = recordConceptAttemptOutcome(retryState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			source: "checkpoint_step",
			isCorrect: false,
			isMethodRecognitionPass: false,
			promptSummary: "Nhận diện dạng Kc",
			repairHintMarkdown: "Xem lại hằng số cân bằng"
		})
		retryState = recordConceptAttemptOutcome(retryState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			source: "checkpoint_step",
			isCorrect: true,
			isMethodRecognitionPass: true,
			promptSummary: "Nhận diện dạng Kc",
			repairHintMarkdown: "Xem lại hằng số cân bằng"
		})
		expect(retryState.xpCounters?.passedMethodRecognitionConceptIds).toEqual([])

		let firstTryState = createEmptyLearningLoopState(
			UserId.makeUnsafe("student-method-first")
		)
		firstTryState = recordConceptAttemptOutcome(firstTryState, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			problemTypeId: "type-kc-ice",
			source: "checkpoint_step",
			isCorrect: true,
			isMethodRecognitionPass: true,
			promptSummary: "Nhận diện dạng Kc",
			repairHintMarkdown: "Xem lại hằng số cân bằng"
		})
		expect(firstTryState.xpCounters?.passedMethodRecognitionConceptIds).toEqual([
			`${SAMPLE_PACK.conceptId}:type-kc-ice`
		])
	})

	it("validates and normalizes optional avatar URLs on UserAcademicProfile while blocking unsafe schemes and path traversal", () => {
		expect(
			normalizeOptionalAvatarUrl("/api/avatars/user-123/a1b2c3d4.webp")
		).toBe("/api/avatars/user-123/a1b2c3d4.webp")
		expect(
			normalizeOptionalAvatarUrl("  /api/avatars/user_A9/1234abcd.png  ")
		).toBe("/api/avatars/user_A9/1234abcd.png")
		expect(
			normalizeOptionalAvatarUrl("/api/avatars/user1/deadbeef99.jpg")
		).toBe("/api/avatars/user1/deadbeef99.jpg")
		expect(
			normalizeOptionalAvatarUrl("https://lh3.googleusercontent.com/a/photo=s96-c")
		).toBe("https://lh3.googleusercontent.com/a/photo=s96-c")
		expect(
			normalizeOptionalAvatarUrl("http://localhost:3000/api/avatars/u1/abcd1234.webp")
		).toBe("http://localhost:3000/api/avatars/u1/abcd1234.webp")
		expect(
			normalizeOptionalAvatarUrl("http://127.0.0.1:3000/api/avatars/u1/abcd1234.png")
		).toBe("http://127.0.0.1:3000/api/avatars/u1/abcd1234.png")

		expect(normalizeOptionalAvatarUrl(undefined)).toBeUndefined()
		expect(normalizeOptionalAvatarUrl(null)).toBeUndefined()
		expect(normalizeOptionalAvatarUrl("   ")).toBeUndefined()
		expect(normalizeOptionalAvatarUrl("javascript:alert(1)")).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("data:image/png;base64,iVBORw0KGgo=")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("blob:https://ahademy.vn/1234-5678")
		).toBeUndefined()
		expect(normalizeOptionalAvatarUrl("//evil.example/avatar.png")).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("http://evil.example/avatar.png")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("https://user:pass@cdn.example.com/a.png")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("/api/avatars/u1/../u2/abcd1234.png")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("/api/avatars/u1\\u2/abcd1234.png")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("/api/avatars/u1/abcd1234.svg")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("/api/avatars/u1/short.png")
		).toBeUndefined()
		expect(
			normalizeOptionalAvatarUrl("https://cdn.example.com/a.png\nX-Evil: 1")
		).toBeUndefined()

		const decodedProfile = Schema.decodeUnknownSync(UserAcademicProfile)({
			...createDefaultUserAcademicProfile(UserId.makeUnsafe("user-avatar-1")),
			avatarUrl: "/api/avatars/user-avatar-1/a1b2c3d4.webp"
		})
		expect(decodedProfile.avatarUrl).toBe(
			"/api/avatars/user-avatar-1/a1b2c3d4.webp"
		)
	})

	it("prevents checkpoint passes from repairing practice_exercise mistakes and keeps mock-exam-finisher below 100% until unlocked", () => {
		let state = createEmptyLearningLoopState(UserId.makeUnsafe("student-tla-2"))
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-shared-1",
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài luyện tập 1",
			repairHintMarkdown: "Ôn lại công thức",
			timestampEpochMs: 1_700_000_000_000
		})
		state = recordConceptAttemptOutcome(state, {
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			exerciseId: "ex-shared-1",
			source: "checkpoint_step",
			isCorrect: true,
			promptSummary: "Bước trung gian 1",
			repairHintMarkdown: "Ôn lại công thức",
			timestampEpochMs: 1_700_000_030_000
		})
		const practiceMistake = state.mistakeQueue.find(
			(item) => item.source === "practice_exercise"
		)
		expect(practiceMistake?.status).toBe("needs_repair")
		expect(state.mastery[0]?.attemptsCount).toBe(1)
		expect(state.mastery[0]?.correctCount).toBe(0)

		const nearThresholdState = {
			...state,
			xpCounters: {
				...state.xpCounters!,
				completedMockExamScores: [
					{
						examId: ExamId.makeUnsafe("exam-near-7"),
						scoreOutOf10: 6.98
					}
				]
			}
		}
		const gamification = computeStudentGamificationState(nearThresholdState, "en")
		const examBadge = gamification.badges.find(
			(b) => b.badgeId === "mock-exam-finisher"
		)
		expect(examBadge?.unlocked).toBe(false)
		expect(examBadge?.progressPercent).toBeLessThan(100)
		expect(examBadge?.currentValue).toBeLessThan(7)
		expect(examBadge?.progressLabel).toBe("6.9/7.0 pts")
	})

	it("deduplicates matching flashcard records during review outcome updates", () => {
		const userId = UserId.makeUnsafe("student-dedup-1")
		const sharedCardId = "custom-card-1"
		const baseState = createEmptyLearningLoopState(userId)
		const stateWithDupes: typeof baseState = {
			...baseState,
			spacedReviews: [
				{
					cardId: sharedCardId,
					conceptId: SAMPLE_PACK.conceptId,
					conceptTitle: SAMPLE_PACK.title,
					subject: SAMPLE_PACK.subject,
					intervalDays: 3,
					easeFactor: 2.4,
					repetitions: 2,
					lapses: 0,
					dueAtEpochMs: 1_700_000_000_000,
					lastReviewedAtEpochMs: 1_699_950_000_000
				},
				{
					cardId: sharedCardId,
					conceptId: SAMPLE_PACK.conceptId,
					conceptTitle: SAMPLE_PACK.title,
					subject: SAMPLE_PACK.subject,
					intervalDays: 1,
					easeFactor: 2.3,
					repetitions: 1,
					lapses: 0,
					dueAtEpochMs: 1_700_000_000_000,
					lastReviewedAtEpochMs: 1_699_900_000_000
				}
			]
		}
		const updated = recordFlashcardReviewOutcome(stateWithDupes, {
			cardId: sharedCardId,
			conceptId: SAMPLE_PACK.conceptId,
			conceptTitle: SAMPLE_PACK.title,
			subject: SAMPLE_PACK.subject,
			knewIt: true,
			reviewedAtEpochMs: 1_700_100_000_000
		})
		expect(updated.spacedReviews).toHaveLength(1)
		expect(updated.spacedReviews?.[0]?.conceptId).toBe(SAMPLE_PACK.conceptId)
		expect(updated.spacedReviews?.[0]?.repetitions).toBe(3)
	})

	it("keeps mock exam averageScore bounded at 10.0 across retakes, keeps MindMap root expanded on UndoTree, and diffs 2-digit ISO years accurately", async () => {
		const make40QExam = (id: string): MockExam => ({
			examId: ExamId.makeUnsafe(id),
			title: id,
			stage: "high_school",
			gradeOrTrack: "12",
			subject: "math",
			durationSeconds: 3600,
			version: 1,
			hasOfficialAnswerKey: true,
			questions: Array.from({ length: 40 }, (_, i) => ({
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe(`${id}-q-${i}`),
				promptMarkdown: `Q${i}`,
				options: ["A", "B", "C", "D"],
				correctOptionIndex: 0,
				explanationMarkdown: "ok"
			}))
		})
		const e1 = make40QExam("e-retake-1")
		const e2 = make40QExam("e-retake-2")
		const allCorrect = (id: string) =>
			Array.from({ length: 40 }, (_, i) => ({
				_tag: "MultipleChoiceAnswer" as const,
				questionId: QuestionId.makeUnsafe(`${id}-q-${i}`),
				selectedOptionIndex: 0 as const
			}))
		const thirtyNineCorrect = (id: string) =>
			Array.from({ length: 40 }, (_, i) => ({
				_tag: "MultipleChoiceAnswer" as const,
				questionId: QuestionId.makeUnsafe(`${id}-q-${i}`),
				selectedOptionIndex: (i === 0 ? 1 : 0) as 0 | 1
			}))
		let loop = createEmptyLearningLoopState(UserId.makeUnsafe("u-retake"))
		loop = recordMockExamAttemptOutcome(loop, e1, allCorrect("e-retake-1"), [])
		loop = recordMockExamAttemptOutcome(loop, e2, thirtyNineCorrect("e-retake-2"), [])
		loop = recordMockExamAttemptOutcome(loop, e2, allCorrect("e-retake-2"), [])
		expect(loop.summary.averageScore).toBe(10)

		const expandedAfterUndo = await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function* () {
					const ref = yield* Machine.start(MindMapViewerMachine, {
						id: "map-a",
						label: "A",
						category: "root",
						children: [{ id: "map-a.0", label: "A0", category: "eli5", children: [] }]
					})
					yield* ref.send(
						MindMapViewerEvents.ReplaceRootNode({
							rootNode: {
								id: "map-b",
								label: "B",
								category: "root",
								children: [{ id: "map-b.0", label: "B0", category: "eli5", children: [] }]
							}
						})
					)
					yield* ref.send(MindMapViewerEvents.UndoTree())
					const snap = yield* ref.snapshot
					return snap.status === "active" ? snap.state.value.expandedIds : []
				})
			)
		)
		expect(expandedAfterUndo).toContain("map-a")

		const year99End = IsoDateString.makeUnsafe("0099-12-31")
		const year100Start = addDaysIsoDate(year99End, 1)
		expect(diffIsoDatesInDays(year99End, year100Start)).toBe(1)
	})
})
