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
import { describe, expect, it } from "vite-plus/test"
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
		expect(html).toContain("Prompt mẫu đã tích hợp sẵn")
		expect(html).toContain("Chuyển động ném ngang")
		expect(html).toContain("L — Tầm bay xa L tính bằng công thức nào?")
		expect(html).toContain("Chia sẻ với cộng đồng")
	})
})
