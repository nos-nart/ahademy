import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	BackwardNodeId,
	CommunityAnalogyId,
	type CommunityAnalogyRecord,
	ConceptId,
	type ConceptMasteryRecord,
	ExamId,
	type LeaderboardEntry,
	type MockExam,
	QuestionId,
	ReplyId,
	type StudentProgressSummary,
	ThreadId,
	type ThreadWithReplies,
	type TopExplainerEntry,
	UserId
} from "@ahademy/domain"
import { Badge, Button } from "@ahademy/ui"
import { useState } from "react"
import { AdminExamBuilder } from "./AdminExamBuilder"
import { ByokHomeworkSolverDrawer } from "./ByokHomeworkSolverDrawer"
import { CommunityForum } from "./CommunityForum"
import { ConceptReader } from "./ConceptReader"
import { ExamSimulator } from "./ExamSimulator"
import { StudentProgressDashboard } from "./StudentProgressDashboard"

export type AhademyNavTab =
	| "learn"
	| "exam"
	| "progress"
	| "community"
	| "admin"

export interface AhademyAppShellProps {
	readonly initialTab?: AhademyNavTab | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
}

const DEFAULT_SAMPLE_EXAM: MockExam = {
	examId: ExamId.makeUnsafe("exam-chem-10-thpt-sample"),
	version: 1,
	stage: "high_school",
	gradeOrTrack: "grade_10",
	subject: "chemistry",
	title: "De thi thu Hoa hoc 10 THPT Quoc Gia",
	durationSeconds: 900,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-mc-mol-1"),
			promptMarkdown:
				"Cho $n_{Fe_2O_3} = 0.25\\text{ mol}$ va $M = 160\\text{ g/mol}$. Khoi luong $Fe_2O_3$ la bao nhieu?",
			options: [
				"$20\\text{ g}$",
				"$40\\text{ g}$",
				"$80\\text{ g}$",
				"$160\\text{ g}$"
			],
			correctOptionIndex: 1,
			explanationMarkdown:
				"Ap dung $m = n \\times M = 0.25 \\times 160 = 40\\text{ g}$.",
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
			backwardTree: HIGH_SCHOOL_SEED_PACKS[0]!.backwardTree
		}
	]
}

const DEFAULT_PROGRESS_SUMMARY: StudentProgressSummary = {
	userId: UserId.makeUnsafe("student-demo"),
	completedExamCount: 1,
	averageScore: 8.5,
	masteredConceptCount: 1,
	needsReviewConceptIds: [ConceptId.makeUnsafe("chem-10-mol-mass")]
}

const DEFAULT_CONCEPT_MASTERY: ReadonlyArray<ConceptMasteryRecord> = [
	{
		userId: UserId.makeUnsafe("student-demo"),
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		attemptsCount: 2,
		correctCount: 1,
		lastFailedNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
		updatedAtEpochMs: 1_700_000_000_000
	}
]

const DEFAULT_LEADERBOARD: ReadonlyArray<LeaderboardEntry> = [
	{
		rank: 1,
		userId: UserId.makeUnsafe("student-demo"),
		examId: DEFAULT_SAMPLE_EXAM.examId,
		bestScore: 8.5,
		durationSecondsUsed: 600
	}
]

const DEFAULT_COMMUNITY_THREADS: ReadonlyArray<ThreadWithReplies> = [
	{
		thread: {
			threadId: ThreadId.makeUnsafe("thread-demo-1"),
			authorId: UserId.makeUnsafe("student-minh"),
			category: "concept_question",
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
			title: "Vi sao phai nhan so mol voi M?",
			bodyMarkdown:
				"Khi tim khoi luong $m = n \\times M$, lam sao nho khong nham voi chia cho $M$?",
			replyCount: 1,
			isHidden: false,
			createdAtEpochMs: 1_700_000_000_000
		},
		replies: [
			{
				replyId: ReplyId.makeUnsafe("reply-demo-1"),
				threadId: ThreadId.makeUnsafe("thread-demo-1"),
				authorId: UserId.makeUnsafe("student-lan"),
				analogyMarkdown:
					"Moi thung nang $M$ kg, co $n$ thung thi tong khoi luong phai nhan $n \\times M$.",
				backwardHintMarkdown:
					"Kiem tra thu nguyen: $\\text{mol} \\times \\text{g/mol} = \\text{g}$.",
				helpfulCount: 3,
				createdAtEpochMs: 1_700_000_005_000
			}
		]
	}
]

const DEFAULT_COMMUNITY_ANALOGIES: ReadonlyArray<CommunityAnalogyRecord> = [
	{
		analogyId: CommunityAnalogyId.makeUnsafe("analogy-demo-1"),
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		authorId: UserId.makeUnsafe("student-lan"),
		title: "So mol nhu vi trung 10 qua",
		bodyMarkdown:
			"Dem theo vi giup tinh tong khoi luong nhanh hon dem tung qua trung.",
		helpfulCount: 5,
		status: "approved",
		createdAtEpochMs: 1_700_000_010_000
	}
]

const DEFAULT_TOP_EXPLAINERS: ReadonlyArray<TopExplainerEntry> = [
	{
		rank: 1,
		userId: UserId.makeUnsafe("student-lan"),
		totalHelpfulVotes: 8,
		approvedAnalogyCount: 1,
		replyCount: 1
	}
]

export function AhademyAppShell({
	initialTab = "learn",
	onNavigateTab
}: AhademyAppShellProps) {
	const [activeTab, setActiveTab] = useState<AhademyNavTab>(initialTab)
	const [selectedConceptIndex, setSelectedConceptIndex] = useState(0)
	const [isByokDrawerOpen, setIsByokDrawerOpen] = useState(false)

	const activeConcept =
		HIGH_SCHOOL_SEED_PACKS[selectedConceptIndex] ?? HIGH_SCHOOL_SEED_PACKS[0]!

	const selectTab = (tab: AhademyNavTab) => {
		setActiveTab(tab)
		onNavigateTab?.(tab)
	}

	return (
		<div className="min-h-screen bg-background text-foreground">
			<header className="border-b bg-card px-6 py-4">
				<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
					<div className="flex items-center gap-3">
						<h1 className="font-serif text-2xl font-bold tracking-tight">
							Ahademy
						</h1>
						<Badge variant="secondary">Tu duy nguoc STEM</Badge>
					</div>

					<nav aria-label="Dieu huong chinh" className="flex flex-wrap gap-2">
						<Button
							type="button"
							size="sm"
							variant={activeTab === "learn" ? "default" : "outline"}
							onClick={() => selectTab("learn")}
						>
							Bai hoc
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "exam" ? "default" : "outline"}
							onClick={() => selectTab("exam")}
						>
							Thi thu THPT
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "progress" ? "default" : "outline"}
							onClick={() => selectTab("progress")}
						>
							Tien do
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "community" ? "default" : "outline"}
							onClick={() => selectTab("community")}
						>
							Cong dong
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "admin" ? "default" : "outline"}
							onClick={() => selectTab("admin")}
						>
							Quan tri de thi
						</Button>
						<Button
							type="button"
							size="sm"
							variant={isByokDrawerOpen ? "default" : "secondary"}
							onClick={() => setIsByokDrawerOpen((open) => !open)}
						>
							Tro ly AI (BYOK)
						</Button>
					</nav>
				</div>
			</header>

			<div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
				{isByokDrawerOpen && (
					<ByokHomeworkSolverDrawer
						conceptId={activeConcept.conceptId}
						conceptPack={activeConcept}
					/>
				)}

				{activeTab === "learn" && (
					<div className="space-y-6">
						<div className="flex flex-wrap gap-2">
							{HIGH_SCHOOL_SEED_PACKS.map((pack, index) => (
								<Button
									key={pack.conceptId}
									type="button"
									size="xs"
									variant={
										index === selectedConceptIndex ? "default" : "outline"
									}
									onClick={() => setSelectedConceptIndex(index)}
								>
									{pack.title}
								</Button>
							))}
						</div>
						<ConceptReader pack={activeConcept} />
					</div>
				)}

				{activeTab === "exam" && <ExamSimulator exam={DEFAULT_SAMPLE_EXAM} />}

				{activeTab === "progress" && (
					<StudentProgressDashboard
						summary={DEFAULT_PROGRESS_SUMMARY}
						mastery={DEFAULT_CONCEPT_MASTERY}
						leaderboard={DEFAULT_LEADERBOARD}
					/>
				)}

				{activeTab === "community" && (
					<CommunityForum
						threads={DEFAULT_COMMUNITY_THREADS}
						communityAnalogies={DEFAULT_COMMUNITY_ANALOGIES}
						topExplainers={DEFAULT_TOP_EXPLAINERS}
					/>
				)}

				{activeTab === "admin" && (
					<AdminExamBuilder exam={DEFAULT_SAMPLE_EXAM} />
				)}
			</div>
		</div>
	)
}
