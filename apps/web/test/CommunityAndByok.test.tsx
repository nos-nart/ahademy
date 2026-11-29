import {
	BackwardNodeId,
	type ByokProviderProbeResult,
	CommunityAnalogyId,
	type CommunityAnalogyRecord,
	ConceptId,
	deriveTutorSuggestedFollowUps,
	deriveTutorTimelineMinimapItems,
	ProviderConfigService,
	ReplyId,
	rewindTutorFollowUpToMessage,
	stepTutorPromptHistory,
	StorageService,
	TUTOR_THREADS_STORAGE_KEY,
	ThreadId,
	type ThreadWithReplies,
	type TopExplainerEntry,
	type TutorFollowUpTurn,
	UserId
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import { AtomRegistry } from "effect/reactivity"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vite-plus/test"
import { reconcileProbeAfterModelSelection } from "../src/domains/curriculum/byok-provider-status"
import {
	ByokFollowUpChatCard,
	ByokHomeworkSolverDrawer,
	CommunityForum,
	MESSAGES,
	signOutUserInAtoms
} from "../src/index"
import {
	BYOK_ENABLED_PROVIDERS_STORAGE_KEY,
	BYOK_GEMINI_KEY_STORAGE_KEY,
	BYOK_REMEMBER_KEY_STORAGE_KEY,
	subscribeByokStorageCleared
} from "../src/shared/byok-storage"
import { ProviderConfigServiceLive } from "../src/shared/provider-config-service-live"

const sampleThreads: ReadonlyArray<ThreadWithReplies> = [
	{
		thread: {
			threadId: ThreadId.makeUnsafe("th-1"),
			authorId: UserId.makeUnsafe("u-student-1"),
			category: "concept_question",
			conceptId: ConceptId.makeUnsafe("phys-10-dong-hoc"),
			title: "Tại sao gia tốc rơi tự do không phụ thuộc khối lượng?",
			bodyMarkdown: "Em thấy vật nặng rơi nhanh hơn tờ giấy.",
			replyCount: 1,
			isHidden: false,
			createdAtEpochMs: 1_700_000_000_000
		},
		replies: [
			{
				replyId: ReplyId.makeUnsafe("rep-1"),
				threadId: ThreadId.makeUnsafe("th-1"),
				authorId: UserId.makeUnsafe("u-mentor-1"),
				analogyMarkdown: "Như hai viên bi thả trong ống chân không.",
				backwardHintMarkdown: "Từ $F = m \\cdot g \\Rightarrow a = F / m = g$.",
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
		title: "Ống chân không Newton",
		bodyMarkdown: "Hút hết không khí thì lông vũ và viên bi chạm đất cùng lúc.",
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
	it("renders CommunityForum threads, community analogies, helpful vote buttons, Top Explainer leaderboard, and question modal trigger", () => {
		const html = renderToStaticMarkup(
			<CommunityForum
				threads={sampleThreads}
				communityAnalogies={sampleAnalogies}
				topExplainers={sampleTopExplainers}
			/>
		)

		expect(html).toContain("Thảo luận cộng đồng")
		expect(html).toContain('data-slot="open-post-question-modal"')
		expect(html).not.toContain('placeholder="Mô tả chỗ bạn đang vướng trong suy luận ngược..."')
		expect(html).toContain("Tại sao gia tốc rơi tự do không phụ thuộc khối lượng?")
		expect(html).toContain("Ống chân không Newton")
		expect(html).toContain("Hữu ích (4)")
		expect(html).toContain("Hữu ích (7)")
		expect(html).toContain("Bảng xếp hạng Người giải thích hay nhất")
		expect(html).toContain("u-mentor-1")

		const modalHtml = renderToStaticMarkup(
			<CommunityForum
				threads={sampleThreads}
				communityAnalogies={sampleAnalogies}
				topExplainers={sampleTopExplainers}
				defaultQuestionModalOpen
			/>
		)
		expect(modalHtml).toContain('data-slot="post-question-dialog"')
		expect(modalHtml).toContain('data-slot="submit-question-modal-button"')
	})

	it("renders ByokHomeworkSolverDrawer with pre-built student base prompt, Gemini API key input, and generated BackwardStepperDrill", () => {
		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				defaultProviderSettingsOpen
				initialQuestion="Tính tầm bay xa L khi h = 45m, v0 = 20m/s?"
				initialBreakdown={{
					title: "Chuyển động ném ngang",
					realWorldHook: {
						phenomenonQuestion: "Tại sao máy bay thả hàng cứu trợ sớm?",
						explanationMarkdown: "Vật bay theo quán tính ngang $v_0$."
					},
					analogyBlock: {
						title: "Thả bóng trên tàu hỏa",
						bodyMarkdown: "Quỹ đạo là một nhánh parabol."
					},
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
								targetSymbol: "L",
								promptQuestion: "Tầm bay xa L tính bằng công thức nào?",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
								distractorRuleNodeIds: []
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
								formulaLatex: "L = v_0 \\cdot t",
								explanation: "Chuyển động thẳng đều theo phương ngang",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("n-given-v0")]
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("n-given-v0"),
								factLabel: "Vận tốc đầu",
								valueOrExpression: "v_0 = 20 m/s"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Tính L",
								latexExpression: "L = 60\\text{ m}"
							}
						],
						finalAnswerText: "60 m"
					}
				}}
			/>
		)

		expect(html).toContain("Gia sư AI Suy luận ngược (BYOK)")
		expect(html).toContain("Google AI Studio Gemini API Key")
		expect(html).toContain('data-slot="tutor-provider-settings-dialog"')
		expect(html).toContain("Chuyển động ném ngang")
		expect(html).toContain("L — Tầm bay xa L tính bằng công thức nào?")
		expect(html).toContain("Chia sẻ với cộng đồng")
	})

	it("renders multi-provider TanStack AI x Effect controls, 4-way exercise intake, multi-question import picker, Socratic hints, and follow-up chat", () => {
		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				defaultProviderSettingsOpen
				initialProvider="openai"
				initialIntakeMode="manual_structured"
				initialCustomModels={{ openai: ["gpt-5-pro"] }}
				initialQuestion="Tính tầm bay xa L khi h = 45m, v0 = 20m/s?"
				initialImportCandidates={[
					{
						candidateId: "cand-1",
						label: "Câu 1 (q-1)",
						sectionLabel: "PHẦN I — Trắc nghiệm 4 lựa chọn",
						questionType: "multiple_choice",
						promptMarkdown: "Đơn vị của tần số là gì?\nA. Hz\nB. s\nC. m/s\nD. N"
					},
					{
						candidateId: "cand-2",
						label: "Câu 2 (q-2)",
						sectionLabel: "PHẦN III — Trả lời ngắn",
						questionType: "short_response",
						promptMarkdown: "Tính tầm bay xa L (m) khi h = 45m, v0 = 20m/s."
					}
				]}
				initialBreakdown={{
					title: "Chuyển động ném ngang",
					realWorldHook: {
						phenomenonQuestion: "Tại sao máy bay thả hàng cứu trợ sớm?",
						explanationMarkdown: "Vật bay theo quán tính ngang $v_0$."
					},
					analogyBlock: {
						title: "Thả bóng trên tàu hỏa",
						bodyMarkdown: "Quỹ đạo là một nhánh parabol."
					},
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
								targetSymbol: "L",
								promptQuestion: "Tầm bay xa L tính bằng công thức nào?",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
								distractorRuleNodeIds: []
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
								formulaLatex: "L = v_0 \\cdot t",
								explanation: "Chuyển động thẳng đều theo phương ngang",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("n-given-v0")]
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("n-given-v0"),
								factLabel: "Vận tốc đầu",
								valueOrExpression: "v_0 = 20 m/s"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Tính L",
								latexExpression: "L = 60\\text{ m}"
							}
						],
						finalAnswerText: "60 m"
					},
					socraticHints: [
						{
							stage: "orientation",
							title: "Bước 1: Xác định đại lượng cần tìm",
							hintMarkdown: "Đề bài hỏi tầm bay xa $L$ theo phương ngang.",
							guidingQuestion: "Chuyển động theo phương ngang có gia tốc bằng bao nhiêu?"
						},
						{
							stage: "bridge",
							title: "Bước 2: Tìm thời gian bay",
							hintMarkdown: "Thời gian bay bằng thời gian rơi tự do từ độ cao $h$.",
							guidingQuestion: "Công thức tính thời gian rơi tự do $t$ là gì?"
						}
					],
					commonTrapWarning: "Cẩn thận không nhầm vận tốc ngang $v_0$ với vận tốc chạm đất."
				}}
			/>
		)

		expect(html).toContain('data-slot="tutor-provider-settings-dialog"')
		expect(html).toContain('data-slot="provider-dialog-master-list"')
		expect(html).toContain('data-slot="provider-dialog-enable-switch"')
		expect(html).toContain('data-slot="provider-dialog-refresh-all"')
		expect(html).toContain('data-slot="provider-dialog-detail"')
		expect(html).toContain('data-slot="provider-dialog-models-section"')
		expect(html).toContain('data-slot="byok-custom-model-input"')
		expect(html).toContain('data-slot="byok-custom-model-chip"')
		expect(html).toContain('data-slot="byok-remove-custom-model-btn"')
		expect(html).toContain('data-slot="sensitive-input-container"')
		expect(html).toContain('data-slot="sensitive-input-toggle"')
		expect(html).toContain('data-slot="byok-intake-mode-switcher"')
		expect(html).toContain('data-slot="byok-manual-question-builder"')
		expect(html).toContain('data-slot="byok-manual-correct-choice-select"')
		expect(html).toContain('data-slot="byok-import-picker"')
		expect(html).toContain('data-slot="byok-import-single-question"')
		expect(html).toContain('data-slot="byok-import-selected-questions"')
		expect(html).toContain('data-slot="byok-import-all-questions"')
		expect(html).toContain('data-slot="byok-question-queue"')
		expect(html).toContain('data-tree-item-id="subject:math"')
		expect(html).toContain('data-tree-item-id="subject:physics"')
		expect(html).toContain('data-tree-item-id="subject:chemistry"')
		expect(html).toContain('data-tree-item-id="subject:biology"')
		expect(html).toContain('data-tree-item-id="subject:informatics"')
		expect(html).toContain('data-tree-item-id="subject:general"')
		expect(html).not.toContain('data-subject="natural_science"')
		expect(html).not.toContain('data-subject="technology"')
		expect(html).toContain('data-slot="byok-delete-thread-button"')
		expect(html).toContain('data-slot="byok-socratic-hints"')
		expect(html).toContain('data-slot="byok-common-trap-warning"')
		expect(html).toContain('data-slot="byok-followup-chat"')
		expect(html).toContain('data-slot="byok-followup-suggestions"')
		expect(html).toContain('data-slot="byok-followup-suggestion-chip"')
		expect(html).toContain('data-slot="byok-followup-suggestion-insert"')
		expect(html).toContain('data-slot="byok-followup-history-hint"')
		expect(html).not.toContain("rounded-lg")
		expect(html).not.toContain("rounded-md")
		expect(html).not.toContain("shadow-lg")
		expect(html).not.toContain("shadow-xs")

		const openRouterDialogHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				defaultProviderSettingsOpen
				initialProvider="openrouter"
			/>
		)
		expect(openRouterDialogHtml).toContain("openrouter/free")
		expect(openRouterDialogHtml).toContain(
			"nvidia/nemotron-3-ultra-550b-a55b:free"
		)
		expect(openRouterDialogHtml).toContain("nvidia/nemotron-3.5-super-vl:free")
		expect(openRouterDialogHtml).toContain("google/gemma-4-31b-it:free")
		expect(openRouterDialogHtml).toContain("inclusionai/ling-3.2-flash:free")
		expect(openRouterDialogHtml).toContain("particle-ai/particle-1:free")
		expect(openRouterDialogHtml).toContain('data-slot="byok-openrouter-free-guide"')
		expect(openRouterDialogHtml).not.toContain("rounded-lg")
		expect(openRouterDialogHtml).not.toContain("rounded-md")
		expect(openRouterDialogHtml).not.toContain("shadow-lg")
		expect(openRouterDialogHtml).not.toContain("shadow-xs")
	})

	it("renders post-answer follow-up suggestions, left-edge dot anchor minimap rail, Edit-from-here turn rewind buttons, and prompt history state transitions", () => {
		const initialFollowUps: ReadonlyArray<TutorFollowUpTurn> = [
			{
				id: "turn-u-1",
				role: "user",
				content: "Chuyển động theo phương ngang có gia tốc bằng bao nhiêu?"
			},
			{
				id: "turn-a-1",
				role: "assistant",
				content:
					"Theo phương ngang bỏ qua sức cản không khí nên gia tốc $a_x = 0$."
			},
			{
				id: "turn-u-2",
				role: "user",
				content: "Nếu đổi đơn vị vận tốc sang km/h thì cần đổi thế nào?"
			},
			{
				id: "turn-a-2",
				role: "assistant",
				content: "Em chia giá trị km/h cho $3,6$ để đổi sang đơn vị chuẩn m/s."
			}
		]

		const breakdown = {
			title: "Chuyển động ném ngang",
			realWorldHook: {
				phenomenonQuestion: "Tại sao máy bay thả hàng cứu trợ sớm?",
				explanationMarkdown: "Vật bay theo quán tính ngang $v_0$."
			},
			analogyBlock: {
				title: "Thả bóng trên tàu hỏa",
				bodyMarkdown: "Quỹ đạo là một nhánh parabol."
			},
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-goal-L"),
						targetSymbol: "L",
						promptQuestion: "Tầm bay xa L tính bằng công thức nào?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-rule-L"),
						formulaLatex: "L = v_0 \\cdot t",
						explanation: "Chuyển động thẳng đều theo phương ngang",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("n-given-v0")]
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-given-v0"),
						factLabel: "Vận tốc đầu",
						valueOrExpression: "v_0 = 20 m/s"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Tính L",
						latexExpression: "L = 60\\text{ m}"
					}
				],
				finalAnswerText: "60 m"
			},
			socraticHints: [
				{
					stage: "orientation" as const,
					title: "Bước 1: Xác định đại lượng cần tìm",
					hintMarkdown: "Đề bài hỏi tầm bay xa $L$ theo phương ngang.",
					guidingQuestion:
						"Chuyển động theo phương ngang có gia tốc bằng bao nhiêu?"
				},
				{
					stage: "bridge" as const,
					title: "Bước 2: Tìm thời gian bay",
					hintMarkdown: "Thời gian bay bằng thời gian rơi tự do từ độ cao $h$.",
					guidingQuestion: "Công thức tính thời gian rơi tự do $t$ là gì?"
				}
			],
			suggestedFollowUpQuestions: [
				"Chuyển động theo phương ngang có gia tốc bằng bao nhiêu?",
				"Nếu tăng độ cao h gấp 4 lần thì tầm xa L tăng mấy lần?"
			]
		}

		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				initialQuestion="Tính tầm bay xa L khi h = 45m, v0 = 20m/s?"
				initialBreakdown={breakdown}
				initialFollowUpMessages={initialFollowUps}
			/>
		)

		expect(html).toContain('data-slot="byok-followup-minimap"')
		expect(html).toContain('data-slot="byok-followup-minimap-prev"')
		expect(html).toContain('data-slot="byok-followup-minimap-next"')
		expect(
			html.match(/data-slot="byok-followup-minimap-dot"/g) ?? []
		).toHaveLength(2)
		expect(html).toContain('data-turn-id="turn-u-1" data-active="false"')
		expect(html).toContain('data-turn-id="turn-u-2" data-active="true"')
		expect(html).toContain('data-slot="byok-followup-minimap-preview"')
		expect(html).toContain("Lượt hỏi #2")
		expect(html).toContain('data-slot="byok-followup-timeline"')
		expect(html).toContain('data-followup-turn-id="turn-u-1"')
		expect(html).toContain('data-followup-turn-id="turn-u-2"')
		expect(
			html.match(/data-slot="byok-followup-rewind-button"/g) ?? []
		).toHaveLength(2)
		expect(html).toContain("Sửa từ đây")
		expect(html).toContain('data-slot="byok-followup-suggestions"')
		expect(html).toContain("Câu hỏi gợi mở tiếp theo")
		expect(html).toContain(
			"Nếu tăng độ cao h gấp 4 lần thì tầm xa L tăng mấy lần?"
		)
		expect(html).toContain("Công thức tính thời gian rơi tự do $t$ là gì?")
		expect(html).toContain("Chèn vào ô nhập")
		expect(html).toContain('data-slot="byok-followup-history-hint"')
		expect(html).toContain(
			"Nhấn Enter để gửi · ↑/↓ để gọi lại câu hỏi trước"
		)

		const minimapItems = deriveTutorTimelineMinimapItems(initialFollowUps)
		expect(minimapItems).toHaveLength(2)
		expect(minimapItems[0]?.turnNumber).toBe(1)
		expect(minimapItems[1]?.turnNumber).toBe(2)

		const rewound = rewindTutorFollowUpToMessage({
			followUpMessages: initialFollowUps,
			targetUserMessageId: "turn-u-2",
			currentDraft: "Nháp chưa gửi"
		})
		expect(rewound?.followUpMessages).toHaveLength(2)
		expect(rewound?.recalledDraft).toBe(
			"Nếu đổi đơn vị vận tốc sang km/h thì cần đổi thế nào?"
		)
		expect(rewound?.displacedDraft).toBe("Nháp chưa gửi")

		const suggestionsAfterRewind = deriveTutorSuggestedFollowUps({
			breakdown,
			followUpMessages: rewound!.followUpMessages
		})
		expect(suggestionsAfterRewind).toEqual([
			"Nếu tăng độ cao h gấp 4 lần thì tầm xa L tăng mấy lần?",
			"Công thức tính thời gian rơi tự do $t$ là gì?"
		])

		const historyUp = stepTutorPromptHistory({
			followUpMessages: initialFollowUps,
			currentDraft: "Đang gõ câu hỏi mới",
			state: { cursorIndex: null, savedLiveDraft: "" },
			direction: "up"
		})
		expect(historyUp?.nextDraft).toBe(
			"Nếu đổi đơn vị vận tốc sang km/h thì cần đổi thế nào?"
		)
		const historyDown = stepTutorPromptHistory({
			followUpMessages: initialFollowUps,
			currentDraft: historyUp!.nextDraft,
			state: historyUp!.nextState,
			direction: "down"
		})
		expect(historyDown?.nextDraft).toBe("Đang gõ câu hỏi mới")
		expect(historyDown?.nextState.cursorIndex).toBeNull()

		const directRestoreAfterRewind = stepTutorPromptHistory({
			followUpMessages: rewound!.followUpMessages,
			currentDraft: rewound!.recalledDraft,
			state: {
				cursorIndex: null,
				savedLiveDraft: rewound!.displacedDraft ?? ""
			},
			direction: "down"
		})
		expect(directRestoreAfterRewind?.nextDraft).toBe("Nháp chưa gửi")

		const inFlightCardHtml = renderToStaticMarkup(
			<ByokFollowUpChatCard
				resetKey="q-item-in-flight"
				followUpMessages={initialFollowUps}
				followUpDraft=""
				suggestedFollowUps={suggestionsAfterRewind}
				isSendingFollowUp
				byokMessages={MESSAGES.vi.byok}
				onFollowUpDraftChange={() => {}}
				onRewindFollowUpTurn={() => {}}
				onSendFollowUp={() => {}}
			/>
		)
		expect(inFlightCardHtml).toContain('data-slot="byok-followup-chat"')
		expect(inFlightCardHtml).not.toContain(
			'data-slot="byok-followup-suggestions"'
		)
		expect(inFlightCardHtml).toContain("Đang gửi...")
	})

	it("renders local Ollama & LM Studio keyless server controls and renders all 5 STEM fenced code blocks inside tutor chat turns", () => {
		const followUpsWithStemBlocks: ReadonlyArray<TutorFollowUpTurn> = [
			{
				id: "turn-stem-u-1",
				role: "user",
				content: "Vẽ giúp em đồ thị quỹ đạo, cấu trúc phân tử và đồ thị thuật toán!"
			},
			{
				id: "turn-stem-a-1",
				role: "assistant",
				content: [
					"Dưới đây là minh họa trực quan cho cả 5 khối STEM:",
					"```math-2d",
					'{"functions":[{"id":"traj","expression":"-0.05*x^2 + 4"}],"vectors":[{"id":"v0","tail":[0,4],"tip":[3,4],"labelLatex":"v_0"}]}',
					"```",
					"```math-3d",
					'{"preset":"pyramid_sabcd"}',
					"```",
					"```chem-2d",
					'{"smiles":"CCO","caption":"Etanol"}',
					"```",
					"```bio-diagram",
					'{"diagramKind":"pedigree","nodes":[{"id":"I-1","generation":1,"sex":"male","phenotype":"affected","label":"I.1"}]}',
					"```",
					"```cs-graph",
					'{"directed":true,"nodes":[{"id":"A","label":"A","x":50,"y":70},{"id":"B","label":"B","x":200,"y":70}],"edges":[{"from":"A","to":"B","weight":7}]}',
					"```"
				].join("\n")
			}
		]

		const breakdown = {
			title: "Minh họa trực quan 5 khối STEM",
			realWorldHook: {
				phenomenonQuestion: "Làm sao quan sát quỹ đạo và phân tử?",
				explanationMarkdown: "Biểu diễn bằng đồ thị và cấu trúc trực quan."
			},
			analogyBlock: {
				title: "Bản đồ trực quan",
				bodyMarkdown: "Mỗi khối vẽ tương ứng một góc nhìn STEM."
			},
			backwardTree: {
				goalNodeId: BackwardNodeId.makeUnsafe("n-goal-stem"),
				nodes: [
					{
						_tag: "GoalNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-goal-stem"),
						targetSymbol: "y(x)",
						promptQuestion: "Biểu diễn hàm số bằng đồ thị nào?",
						correctRuleNodeId: BackwardNodeId.makeUnsafe("n-rule-stem"),
						distractorRuleNodeIds: []
					},
					{
						_tag: "FormulaOrRuleNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-rule-stem"),
						formulaLatex: "y = -0.05x^2 + 4",
						explanation: "Phương trình quỹ đạo parabol",
						requiredNodeIds: [BackwardNodeId.makeUnsafe("n-given-stem")]
					},
					{
						_tag: "GivenFactNode" as const,
						nodeId: BackwardNodeId.makeUnsafe("n-given-stem"),
						factLabel: "Độ cao ban đầu",
						valueOrExpression: "y_0 = 4 m"
					}
				]
			},
			forwardExecution: {
				steps: [
					{
						stepNumber: 1,
						description: "Vẽ parabol",
						latexExpression: "y(0) = 4"
					}
				],
				finalAnswerText: "4 m"
			},
			socraticHints: [],
			suggestedFollowUpQuestions: []
		}

		const html = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				defaultProviderSettingsOpen
				initialProvider="ollama"
				initialQuestion="Minh họa trực quan 5 khối STEM"
				initialBreakdown={breakdown}
				initialFollowUpMessages={followUpsWithStemBlocks}
			/>
		)

		const lmStudioHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				defaultProviderSettingsOpen
				initialProvider="lmstudio"
				initialQuestion="Minh họa LM Studio"
			/>
		)
		expect(lmStudioHtml).toContain("LM Studio (Local")
		expect(lmStudioHtml).toContain("http://localhost:1234/v1")

		expect(html).toContain("Ollama (Local")
		expect(html).toContain('data-slot="byok-local-server-panel"')
		expect(html).toContain('data-slot="byok-local-keyless-badge"')
		expect(html).toContain('data-slot="byok-local-base-url-input"')
		expect(html).toContain('data-slot="byok-ollama-cors-hint"')
		expect(html).toContain("http://localhost:11434/v1")
		expect(html).toContain('data-stem-block="math-2d"')
		expect(html).toContain('data-math2d-curve="traj"')
		expect(html).toContain('data-stem-block="math-3d"')
		expect(html).toContain('data-stem-block="chem-2d"')
		expect(html).toContain('data-slot="chem-2d-svg"')
		expect(html).toContain('data-stem-block="bio-diagram"')
		expect(html).toContain('data-stem-block="cs-graph"')
		expect(html).toContain('data-cs-edge="A-&gt;B"')
	})

	it("renders connection probe controls, session-only key defaults without copy button, and live streaming stop/fence indicators", () => {
		const cloudHtml = renderToStaticMarkup(
			<ByokHomeworkSolverDrawer
				mode="page"
				defaultProviderSettingsOpen
				initialProvider="gemini"
				initialQuestion="Tính gia tốc a?"
			/>
		)
		expect(cloudHtml).toContain('data-slot="byok-test-connection-button"')
		expect(cloudHtml).toContain('data-slot="byok-remember-key-checkbox"')
		expect(cloudHtml).toContain('data-slot="byok-session-only-badge"')
		expect(cloudHtml).not.toContain('data-slot="sensitive-input-copy"')

		const streamingCardHtml = renderToStaticMarkup(
			<ByokFollowUpChatCard
				resetKey="q-item-streaming"
				followUpMessages={[
					{
						id: "turn-u-live",
						role: "user",
						content: "Vẽ đồ thị vận tốc giúp em"
					},
					{
						id: "turn-a-live",
						role: "assistant",
						content: 'Đang vẽ đồ thị:\n```math-2d\n{"functions":[{"id":"v"'
					}
				]}
				followUpDraft=""
				suggestedFollowUps={[]}
				isSendingFollowUp
				streamingTurnId="turn-a-live"
				byokMessages={MESSAGES.vi.byok}
				onFollowUpDraftChange={() => {}}
				onRewindFollowUpTurn={() => {}}
				onSendFollowUp={() => {}}
				onStopStreaming={() => {}}
			/>
		)
		expect(streamingCardHtml).toContain('data-slot="byok-streaming-indicator"')
		expect(streamingCardHtml).toContain('data-slot="byok-stop-turn-button"')
		expect(streamingCardHtml).toContain(
			'data-slot="stem-streaming-fence-preview"'
		)
		expect(streamingCardHtml).not.toContain('data-slot="stem-block-error"')
	})

	it("stores BYOK API keys in sessionStorage by default, opts into localStorage only when requested, and wipes secrets and threads on sign-out", async () => {
		const makeMemoryStorage = (): Storage => {
			const map = new Map<string, string>()
			return {
				get length() {
					return map.size
				},
				clear() {
					map.clear()
				},
				getItem(key: string) {
					return map.get(key) ?? null
				},
				key(index: number) {
					return Array.from(map.keys())[index] ?? null
				},
				removeItem(key: string) {
					map.delete(key)
				},
				setItem(key: string, value: string) {
					map.set(key, value)
				}
			}
		}

		const localStore = makeMemoryStorage()
		const sessionStore = makeMemoryStorage()
		const originalWindowDescriptor = Object.getOwnPropertyDescriptor(
			globalThis,
			"window"
		)
		Object.defineProperty(globalThis, "window", {
			configurable: true,
			writable: true,
			value: {
				localStorage: localStore,
				sessionStorage: sessionStore
			}
		})

		const testStorageLayer = Layer.succeed(
			StorageService,
			StorageService.of({
				getItem: (key) => Effect.sync(() => localStore.getItem(key)),
				setItem: (key, value) => Effect.sync(() => localStore.setItem(key, value)),
				removeItem: (key) => Effect.sync(() => localStore.removeItem(key))
			})
		)
		const configLayer = ProviderConfigServiceLive.pipe(
			Layer.provide(testStorageLayer)
		)
		function runConfig<A>(
			fn: (
				service: typeof ProviderConfigService.Service
			) => Effect.Effect<A>
		): Promise<A> {
			return Effect.runPromise(
				Effect.gen(function* () {
					const service = yield* ProviderConfigService
					return yield* fn(service)
				}).pipe(Effect.provide(configLayer))
			)
		}

		try {
			expect(
				await runConfig((s) => s.getRememberKeyOnDevice("gemini"))
			).toBe(false)

			await runConfig((s) =>
				s.setApiKey("gemini", "AIzaSySessionOnlySecret123", false)
			)
			expect(sessionStore.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBe(
				"AIzaSySessionOnlySecret123"
			)
			expect(localStore.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeNull()
			expect(await runConfig((s) => s.getApiKey("gemini"))).toBe(
				"AIzaSySessionOnlySecret123"
			)

			await runConfig((s) => s.setRememberKeyOnDevice(true))
			expect(localStore.getItem(BYOK_REMEMBER_KEY_STORAGE_KEY)).toBe("1")
			expect(localStore.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBe(
				"AIzaSySessionOnlySecret123"
			)
			expect(
				await runConfig((s) => s.getRememberKeyOnDevice("gemini"))
			).toBe(true)

			await runConfig((s) => s.setRememberKeyOnDevice(false))
			expect(localStore.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBeNull()
			expect(sessionStore.getItem(BYOK_GEMINI_KEY_STORAGE_KEY)).toBe(
				"AIzaSySessionOnlySecret123"
			)

			await runConfig((s) => s.clearApiKey("gemini"))
			expect(await runConfig((s) => s.getApiKey("gemini"))).toBe("")

			await runConfig((s) =>
				s.setApiKey("openai", "sk-proj-persisted-secret-999", true)
			)
			await runConfig((s) =>
				s.setEnabledProviders({
					gemini: true,
					openai: true,
					anthropic: false,
					openrouter: true,
					ollama: true,
					lmstudio: false
				})
			)
			const enabledAfterWrite = await runConfig((s) =>
				s.getEnabledProviders()
			)
			expect(enabledAfterWrite.anthropic).toBe(false)
			expect(enabledAfterWrite.lmstudio).toBe(false)
			expect(enabledAfterWrite.openrouter).toBe(true)
			localStore.setItem(TUTOR_THREADS_STORAGE_KEY, '{"version":1,"threads":[]}')
			let clearNotificationCount = 0
			const unsubscribe = subscribeByokStorageCleared(() => {
				clearNotificationCount += 1
			})
			const authRegistry = AtomRegistry.make()
			signOutUserInAtoms(authRegistry)
			unsubscribe()

			expect(clearNotificationCount).toBe(1)
			expect(await runConfig((s) => s.getApiKey("openai"))).toBe("")
			expect(localStore.getItem(TUTOR_THREADS_STORAGE_KEY)).toBeNull()
			expect(localStore.getItem(BYOK_REMEMBER_KEY_STORAGE_KEY)).toBeNull()
			expect(localStore.getItem(BYOK_ENABLED_PROVIDERS_STORAGE_KEY)).toBeNull()
			expect(
				(await runConfig((s) => s.getEnabledProviders())).anthropic
			).toBe(true)

			const streamingCardHtml = renderToStaticMarkup(
				<ByokFollowUpChatCard
					resetKey="rewind-enabled-stream"
					followUpMessages={[
						{
							id: "u-stream-1",
							role: "user",
							content: "Giải thích thêm"
						},
						{
							id: "a-stream-1",
							role: "assistant",
							content: "Đang suy luận..."
						}
					]}
					followUpDraft=""
					suggestedFollowUps={[]}
					isSendingFollowUp
					streamingTurnId="a-stream-1"
					onFollowUpDraftChange={() => {}}
					onSendFollowUp={async () => {}}
					onRewindFollowUpTurn={() => {}}
					onStopStreaming={() => {}}
					byokMessages={MESSAGES.vi.byok}
				/>
			)
			expect(streamingCardHtml).toContain('data-slot="byok-stop-turn-button"')
			expect(streamingCardHtml).toContain('role="combobox"')
			expect(streamingCardHtml).toContain('aria-autocomplete="list"')
			const rewindButtonTag = streamingCardHtml.match(
				/<button[^>]*data-slot="byok-followup-rewind-button"[^>]*>/
			)?.[0]
			expect(rewindButtonTag).toBeDefined()
			expect(rewindButtonTag).not.toContain('disabled=""')
			expect(rewindButtonTag).not.toContain('data-disabled=""')
		} finally {
			if (originalWindowDescriptor !== undefined) {
				Object.defineProperty(globalThis, "window", originalWindowDescriptor)
			} else {
				Reflect.deleteProperty(globalThis, "window")
			}
		}
	})

	it("never fakes ready health status when switching models on unauthenticated or unreachable providers", () => {
		const unauthenticatedProbe: ByokProviderProbeResult = {
			provider: "openai",
			status: "unauthenticated",
			authStatus: "unauthenticated",
			endpoint: "https://api.openai.com/v1/models",
			discoveredModels: [],
			selectedModelAvailable: null,
			latencyMs: 90,
			failure: {
				class: "invalid_api_key",
				statusCode: 401,
				message: "Unauthorized",
				retryable: false
			}
		}
		expect(
			reconcileProbeAfterModelSelection(unauthenticatedProbe, "gpt-5-mini")
		).toEqual(unauthenticatedProbe)

		const unreachableProbe: ByokProviderProbeResult = {
			provider: "ollama",
			status: "unreachable",
			authStatus: "unknown",
			endpoint: "http://127.0.0.1:11434/v1/models",
			discoveredModels: [],
			selectedModelAvailable: null,
			latencyMs: 120,
			failure: {
				class: "local_unreachable_or_cors",
				statusCode: null,
				message: "Connection refused",
				retryable: true
			}
		}
		expect(
			reconcileProbeAfterModelSelection(unreachableProbe, "qwen2.5-math:7b")
		).toEqual(unreachableProbe)

		const modelMissingProbe: ByokProviderProbeResult = {
			provider: "openrouter",
			status: "model_missing",
			authStatus: "authenticated",
			endpoint: "https://openrouter.ai/api/v1/models",
			discoveredModels: ["google/gemma-3-27b-it:free", "qwen/qwen3-coder:free"],
			selectedModelAvailable: false,
			latencyMs: 140,
			failure: {
				class: "model_not_found",
				statusCode: 404,
				message: "Not found",
				retryable: false
			}
		}
		const upgraded = reconcileProbeAfterModelSelection(
			modelMissingProbe,
			"google/gemma-3-27b-it:free"
		)
		expect(upgraded.status).toBe("ready")
		expect(upgraded.selectedModelAvailable).toBe(true)
		expect(upgraded.failure).toBeNull()

		const stillMissing = reconcileProbeAfterModelSelection(
			modelMissingProbe,
			"unknown/model:free"
		)
		expect(stillMissing.status).toBe("model_missing")
		expect(stillMissing.selectedModelAvailable).toBe(false)

		const downgraded = reconcileProbeAfterModelSelection(
			upgraded,
			"unknown/model:free"
		)
		expect(downgraded.status).toBe("model_missing")
		expect(downgraded.selectedModelAvailable).toBe(false)
	})

	it("hides Studio skills in @skill popup on standalone /tutor while exposing canvas skills when Studio is attached", () => {
		const standaloneSkillMenuHtml = renderToStaticMarkup(
			<ByokFollowUpChatCard
				resetKey="tutor-standalone-skills"
				followUpMessages={[]}
				followUpDraft="@"
				suggestedFollowUps={[]}
				isSendingFollowUp={false}
				includeStudioSkills={false}
				onFollowUpDraftChange={() => {}}
				onSendFollowUp={() => {}}
				onRewindFollowUpTurn={() => {}}
				byokMessages={MESSAGES.vi.byok}
			/>
		)
		expect(standaloneSkillMenuHtml).toContain('data-slot="composer-skill-menu"')
		expect(standaloneSkillMenuHtml).toContain('data-skill-id="eli5"')
		expect(standaloneSkillMenuHtml).toContain('data-skill-id="step-hint"')
		expect(standaloneSkillMenuHtml).toContain('data-skill-id="socratic-tutor"')
		expect(standaloneSkillMenuHtml).toContain('data-skill-id="formula"')
		expect(standaloneSkillMenuHtml).not.toContain('data-skill-id="flashcards"')
		expect(standaloneSkillMenuHtml).not.toContain('data-skill-id="quiz"')
		expect(standaloneSkillMenuHtml).not.toContain('data-skill-id="mindmap"')
		expect(standaloneSkillMenuHtml).not.toContain('data-skill-id="whiteboard"')

		const studioSkillMenuHtml = renderToStaticMarkup(
			<ByokFollowUpChatCard
				resetKey="tutor-studio-skills"
				followUpMessages={[]}
				followUpDraft="@"
				suggestedFollowUps={[]}
				isSendingFollowUp={false}
				includeStudioSkills={true}
				studioSkillTools={["mindmap", "whiteboard"]}
				onFollowUpDraftChange={() => {}}
				onSendFollowUp={() => {}}
				onRewindFollowUpTurn={() => {}}
				byokMessages={MESSAGES.vi.byok}
			/>
		)
		expect(studioSkillMenuHtml).toContain('data-skill-id="eli5"')
		expect(studioSkillMenuHtml).toContain('data-skill-id="socratic-tutor"')
		expect(studioSkillMenuHtml).toContain('data-skill-id="mindmap"')
		expect(studioSkillMenuHtml).toContain('data-skill-id="whiteboard"')
		expect(studioSkillMenuHtml).not.toContain('data-skill-id="flashcards"')
		expect(studioSkillMenuHtml).not.toContain('data-skill-id="quiz"')
	})
})
