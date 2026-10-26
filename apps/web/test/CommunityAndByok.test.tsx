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
