// @vitest-environment jsdom
import { ConceptId, ExamId, type MockExam, QuestionId, UserId } from "@ahademy/domain"
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { StrictMode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vite-plus/test"
import {
	AhademyAppShell,
	AhademyAtomRegistryProvider,
	AhademyI18nProvider,
	createAhademyMemoryRouter,
	EMPTY_PROGRESS_VIEW_DATA,
	EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY,
	examAnswerProposalsAtom,
	examCatalogAtom,
	ExamContributeWorkspace,
	ExamSimulator,
	MESSAGES,
	publishExamToAtoms,
	savePublishedExamToStorage,
	selectActiveExamInAtoms,
	selectedSimulatorExamIdAtom,
	signInUserInAtoms,
	StudentProgressDashboard,
	studentProgressAtom,
	submitCommunityAnswerProposalInAtoms,
	upvoteCommunityAnswerProposalInAtoms,
	wipeUserScopedSessionState
} from "../src/index"
import * as rpcClient from "../src/shared/rpc-client"

const sampleExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-2026"),
	title: "Đề thi thử THPT Quốc gia Môn Vật Lý",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Công thức tính chu kỳ con lắc đơn:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Chu kỳ con lắc đơn phụ thuộc chiều dài l và gia tốc g.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

const multiQuestionExam: MockExam = {
	examId: ExamId.makeUnsafe("exam-thpt-multi"),
	title: "Đề thi thử THPT Quốc gia Tổng Hợp",
	stage: "high_school",
	gradeOrTrack: "12",
	subject: "physics",
	durationSeconds: 3000,
	version: 1,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-1"),
			promptMarkdown: "Câu 1: Công thức chu kỳ con lắc đơn:",
			options: [
				"$T = 2\\pi\\sqrt{l/g}$",
				"$T = 2\\pi\\sqrt{g/l}$",
				"$T = \\sqrt{l/g}$",
				"$T = 2\\pi l/g$"
			],
			correctOptionIndex: 0,
			explanationMarkdown: "Lời giải câu 1.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		},
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("q-2"),
			promptMarkdown: "Câu 2: Xét con lắc lò xo dao động điều hòa:",
			statements: [
				{
					textMarkdown: "Động năng biến thiên tuần hoàn với chu kỳ $T/2$.",
					isTrue: true
				},
				{
					textMarkdown: "Thế năng biến thiên với chu kỳ $2T$.",
					isTrue: false
				},
				{
					textMarkdown: "Cơ năng được bảo toàn.",
					isTrue: true
				},
				{
					textMarkdown: "Vận tốc cực đại tại vị trí cân bằng.",
					isTrue: true
				}
			],
			explanationMarkdown: "Lời giải câu 2.",
			conceptId: ConceptId.makeUnsafe("phys-12-spring")
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("q-3"),
			promptMarkdown: "Câu 3: Tính chu kỳ con lắc khi $l = 1m$, lấy $g = \\pi^2$.",
			expectedNumericAnswer: 2,
			tolerance: 0.01,
			explanationMarkdown: "Lời giải câu 3.",
			conceptId: ConceptId.makeUnsafe("phys-12-pendulum")
		}
	]
}

describe("ExamSimulator and StudentProgressDashboard SSR", () => {
	it("renders ExamSimulator Lobby state with nos-ui Card, Badge, and Button slots", () => {
		const html = renderToStaticMarkup(<ExamSimulator exam={sampleExam} />)

		expect(html).toContain(sampleExam.title)
		expect(html).toContain("Bắt đầu làm bài")
		expect(html).toContain('data-slot="card"')
		expect(html).toContain('data-slot="button"')
	})

	it("renders StudentProgressDashboard summary, concept mastery, and leaderboard table", () => {
		const html = renderToStaticMarkup(
			<StudentProgressDashboard
				summary={{
					userId: UserId.makeUnsafe("u-1"),
					completedExamCount: 3,
					averageScore: 8.5,
					masteredConceptCount: 5,
					needsReviewConceptIds: [ConceptId.makeUnsafe("phys-12-wave")]
				}}
				mastery={[
					{
						userId: UserId.makeUnsafe("u-1"),
						conceptId: ConceptId.makeUnsafe("phys-12-wave"),
						attemptsCount: 2,
						correctCount: 1,
						lastFailedNodeId: undefined,
						updatedAtEpochMs: 1_700_000_000_000
					}
				]}
				leaderboard={[
					{
						rank: 1,
						userId: UserId.makeUnsafe("u-1"),
						examId: sampleExam.examId,
						bestScore: 9.25,
						durationSecondsUsed: 2400
					}
				]}
			/>
		)

		expect(html).toContain("8.5")
		expect(html).toContain("phys-12-wave")
		expect(html).toContain("9.25")
		expect(html).toContain('data-slot="table"')
	})

	it("renders ExamSimulator InProgress state with question palette and TrueFalseClusterQuestion statements", () => {
		const html = renderToStaticMarkup(
			<ExamSimulator
				exam={multiQuestionExam}
				initialState="InProgress"
				initialActiveQuestionId={QuestionId.makeUnsafe("q-2")}
			/>
		)

		expect(html).toContain("Bảng câu hỏi")
		expect(html).toContain("Câu 1")
		expect(html).toContain("Câu 2")
		expect(html).toContain("Câu 3")

		expect(html).toContain('data-slot="exam-paper-sheet"')
		expect(html.match(/data-slot="paper-question-item"/g) ?? []).toHaveLength(3)
		expect(html).not.toContain("Câu q-2")
		expect(html).toContain("Câu 2: Xét con lắc lò xo dao động điều hòa:")
		expect(html).toContain("Động năng biến thiên tuần hoàn với chu kỳ")
		expect(html).toContain("Thế năng biến thiên với chu kỳ")
		expect(html).toContain("Cơ năng được bảo toàn.")
		expect(html).toContain("Vận tốc cực đại tại vị trí cân bằng.")
		expect(html).toContain('data-slot="stem-markdown"')
		expect(html).toContain('data-math-inline="T/2"')

		expect(html).toContain("Đúng")
		expect(html).toContain("Sai")

		expect(html).toContain("Đánh dấu xem lại")
		expect(html).toContain("Nộp bài")
	})

	it("shows clickable per-question AI coaching actions (ELI5, step-by-step hint, formula deep dive) in practice mode and hides them in challenge mode", () => {
		const practiceHtml = renderToStaticMarkup(
			<ExamSimulator
				exam={multiQuestionExam}
				initialState="InProgress"
				initialMode="practice"
				initialActiveQuestionId={QuestionId.makeUnsafe("q-1")}
			/>
		)

		expect(practiceHtml).toContain('data-slot="exam-mode-switcher"')
		expect(practiceHtml).toContain('data-slot="button-group"')
		expect(practiceHtml).toContain('data-slot="question-ai-actions"')
		expect(practiceHtml).toContain('data-slot="ask-ai-eli5"')
		expect(practiceHtml).toContain('data-slot="ask-ai-step-hint"')
		expect(practiceHtml).toContain('data-slot="ask-ai-formula"')
		expect(practiceHtml).toContain("Giải thích dễ hiểu (ELI5)")
		expect(practiceHtml).toContain("Gợi ý từng bước (không lộ đáp án)")
		expect(practiceHtml).toContain("Giải thích chi tiết công thức")

		const challengeHtml = renderToStaticMarkup(
			<ExamSimulator
				exam={multiQuestionExam}
				initialState="InProgress"
				initialMode="challenge"
				initialActiveQuestionId={QuestionId.makeUnsafe("q-1")}
			/>
		)

		expect(challengeHtml).toContain('data-slot="exam-mode-switcher"')
		expect(challengeHtml).toContain('data-slot="challenge-mode-notice"')
		expect(challengeHtml).not.toContain('data-slot="question-ai-actions"')
		expect(challengeHtml).not.toContain('data-slot="ask-ai-eli5"')
		expect(challengeHtml).not.toContain("Giải thích dễ hiểu (ELI5)")
	})

	it("keeps active exam questions free of community voting clutter while providing the Accordion navigator, research-backed strategy rail, and dedicated /exam/contribute workspace", async () => {
		const registry = AtomRegistry.make()
		const noKeyExam: MockExam = {
			...multiQuestionExam,
			hasOfficialAnswerKey: false
		}

		submitCommunityAnswerProposalInAtoms(registry, {
			examId: noKeyExam.examId,
			questionId: QuestionId.makeUnsafe("q-1"),
			answerLabel: "A",
			explanationMarkdown: "Áp dụng công thức T = 2π√(l/g)",
			authorDisplayName: "Nguyễn Minh Khôi"
		})
		const proposalsBefore = AsyncResult.getOrElse(registry.get(examAnswerProposalsAtom), () => [])
		const firstId = proposalsBefore[0]?.proposalId ?? ""
		upvoteCommunityAnswerProposalInAtoms(registry, firstId)
		upvoteCommunityAnswerProposalInAtoms(registry, firstId)

		const lobbyHtml = renderToStaticMarkup(
			<AhademyAtomRegistryProvider registry={registry}>
				<ExamSimulator exam={noKeyExam} onOpenContribute={() => {}} />
			</AhademyAtomRegistryProvider>
		)
		expect(lobbyHtml).toContain('data-slot="no-official-answer-key-badge"')
		expect(lobbyHtml).toContain('data-slot="open-exam-contribute-btn"')

		const inProgressHtml = renderToStaticMarkup(
			<AhademyAtomRegistryProvider registry={registry}>
				<ExamSimulator
					exam={noKeyExam}
					initialState="InProgress"
					initialActiveQuestionId={QuestionId.makeUnsafe("q-1")}
					onOpenContribute={() => {}}
				/>
			</AhademyAtomRegistryProvider>
		)

		expect(inProgressHtml).toContain('data-slot="no-official-answer-key-badge"')
		expect(inProgressHtml).toContain('data-slot="exam-sticky-bar"')
		expect(inProgressHtml).toContain('data-slot="exam-question-palette-accordion"')
		expect(inProgressHtml).toContain('data-slot="exam-strategy-guide-accordion"')
		expect(inProgressHtml).toContain('data-slot="exam-strategy-phase-spotlight"')
		expect(inProgressHtml).toContain('data-slot="exam-strategy-list"')
		expect(inProgressHtml).toContain('data-slot="toggle-strategy-sources-btn"')
		expect(inProgressHtml).not.toContain('data-slot="question-community-votes"')
		expect(inProgressHtml).not.toContain('data-slot="submit-answer-proposal-form"')

		const contributeHtml = renderToStaticMarkup(
			<AhademyAtomRegistryProvider registry={registry}>
				<ExamContributeWorkspace exam={noKeyExam} onBackToExam={() => {}} />
			</AhademyAtomRegistryProvider>
		)

		expect(contributeHtml).toContain('data-slot="exam-contribute-workspace"')
		expect(contributeHtml).toContain('data-slot="exam-contribute-back-btn"')
		expect(contributeHtml).toContain('data-slot="question-community-votes"')
		expect(contributeHtml).toContain('data-slot="community-leading-answer"')
		expect(contributeHtml).toContain("Dẫn đầu: A (100%)")
		expect(contributeHtml).toContain('data-slot="answer-proposal-row"')
		expect(contributeHtml).toContain("Áp dụng công thức T = 2π√(l/g)")
		expect(contributeHtml).toContain('data-slot="vote-answer-proposal-btn"')
		expect(contributeHtml).toContain('data-slot="submit-answer-proposal-form"')
		expect(contributeHtml).toContain('data-slot="submit-answer-proposal-btn"')

		const contributeRouter = createAhademyMemoryRouter("/exam/contribute", "vi")
		await contributeRouter.load()
		expect(contributeRouter.state.location.pathname).toBe("/exam/contribute")
	})

	it("keeps exam countdown running via wall-clock Date.now() delta across background throttling and Submitting dialog, and sanitizes exam.pageImages", async () => {
		const timedExam: MockExam = {
			...sampleExam,
			examId: ExamId.makeUnsafe("exam-wallclock-submit-guard"),
			durationSeconds: 120,
			pageImages: [
				"javascript:alert(1)",
				"https://127.0.0.1/internal-page.png",
				"https://[::ffff:7f00:1]/mapped-loopback.png",
				"data:image/png;base64,iVBORw0KGgo="
			]
		}

		const t0 = new Date("2026-11-26T09:00:00.000Z").getTime()
		vi.useFakeTimers()
		vi.setSystemTime(t0)

		try {
			const registry = AtomRegistry.make()
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<ExamSimulator exam={timedExam} isGuest={false} />
				</AhademyAtomRegistryProvider>
			)

			await act(async () => {
				await vi.advanceTimersByTimeAsync(10)
			})

			const startBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="start-exam-button"]'
			)
			expect(startBtn).not.toBeNull()
			await act(async () => {
				fireEvent.click(startBtn!)
				await vi.advanceTimersByTimeAsync(10)
			})

			const getCountdownText = () =>
				view.container.querySelector('[data-slot="exam-countdown-badge"]')?.textContent ?? ""

			expect(getCountdownText()).toContain("2:00")

			const togglePdfBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="toggle-pdf-pages-preview"]'
			)
			expect(togglePdfBtn).not.toBeNull()
			expect(togglePdfBtn?.textContent).toContain("(1 trang)")
			fireEvent.click(togglePdfBtn!)

			const pageImgs = view.container.querySelectorAll('[data-slot="pdf-exam-pages"] img')
			expect(pageImgs).toHaveLength(1)
			expect(pageImgs[0]?.getAttribute("src")).toBe("data:image/png;base64,iVBORw0KGgo=")

			vi.setSystemTime(t0 + 14_100)
			await act(async () => {
				await vi.advanceTimersByTimeAsync(1000)
			})
			expect(getCountdownText()).toContain("1:45")

			const submitTrigger = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="exam-submit-trigger"]'
			)
			expect(submitTrigger).not.toBeNull()
			await act(async () => {
				fireEvent.click(submitTrigger!)
				await vi.advanceTimersByTimeAsync(10)
			})

			const confirmDialog = document.querySelector(
				'[data-confirm-slot="exam-submit-confirm-dialog"]'
			)
			expect(confirmDialog).not.toBeNull()

			await act(async () => {
				await vi.advanceTimersByTimeAsync(10_000)
			})
			expect(getCountdownText()).toContain("1:35")

			const dialogButtons = Array.from(
				confirmDialog?.querySelectorAll<HTMLButtonElement>("button") ?? []
			)
			const cancelBtn = dialogButtons[0]
			expect(cancelBtn).toBeDefined()
			await act(async () => {
				fireEvent.click(cancelBtn!)
				await vi.advanceTimersByTimeAsync(10)
			})

			expect(document.querySelector('[data-confirm-slot="exam-submit-confirm-dialog"]')).toBeNull()
			expect(getCountdownText()).toContain("1:35")

			view.unmount()
			registry.dispose()
		} finally {
			vi.useRealTimers()
			cleanup()
		}
	})

	it("shows live THPT 2025 4-char grid validation hint on ShortResponseQuestion inputs", async () => {
		const registry = AtomRegistry.make()
		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<ExamSimulator exam={multiQuestionExam} isGuest={false} />
			</AhademyAtomRegistryProvider>
		)

		const startBtn = await waitFor(() => {
			const btn = view.container.querySelector<HTMLButtonElement>('[data-slot="start-exam-button"]')
			expect(btn).not.toBeNull()
			return btn!
		})

		await act(async () => {
			fireEvent.click(startBtn)
		})

		const shortInput = await waitFor(() => {
			const el = view.container.querySelector<HTMLInputElement>(
				'input[data-slot="exam-short-answer-input"]'
			)
			expect(el).not.toBeNull()
			return el!
		})

		await act(async () => {
			fireEvent.change(shortInput, { target: { value: "-12,34" } })
		})

		await waitFor(() => {
			const hint = view.container.querySelector('[data-slot="part3-grid-hint"]')
			expect(hint?.textContent).toContain("4")
		})

		view.unmount()
		registry.dispose()
		cleanup()
	})

	it("hides official answer keys and TF answer badges when reviewing a keyless exam", async () => {
		const keylessExam: MockExam = {
			...multiQuestionExam,
			hasOfficialAnswerKey: false
		}
		const registry = AtomRegistry.make()
		const view = render(
			<AhademyAtomRegistryProvider registry={registry}>
				<ExamSimulator exam={keylessExam} isGuest={false} />
			</AhademyAtomRegistryProvider>
		)

		const startBtn = await waitFor(() => {
			const btn = view.container.querySelector<HTMLButtonElement>('[data-slot="start-exam-button"]')
			expect(btn).not.toBeNull()
			return btn!
		})
		await act(async () => {
			fireEvent.click(startBtn)
		})

		const submitTrigger = await waitFor(() => {
			const btn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="exam-submit-trigger"]'
			)
			expect(btn).not.toBeNull()
			return btn!
		})
		await act(async () => {
			fireEvent.click(submitTrigger)
		})
		const confirmBtn = await waitFor(() => {
			const btns = Array.from(
				document.querySelectorAll<HTMLButtonElement>(
					'[data-confirm-slot="exam-submit-confirm-dialog"] button'
				)
			)
			const confirm = btns.at(-1)
			expect(confirm).toBeDefined()
			return confirm!
		})
		await act(async () => {
			fireEvent.click(confirmBtn)
		})

		const inspectButtons = await waitFor(() => {
			const btns = Array.from(view.container.querySelectorAll<HTMLButtonElement>("button")).filter(
				(btn) => btn.textContent?.includes("Câu 2")
			)
			expect(btns.length).toBeGreaterThan(0)
			return btns
		})
		await act(async () => {
			fireEvent.click(inspectButtons[0]!)
		})

		await waitFor(() => {
			const reviewCard = view.container.querySelector('[data-slot="exam-answer-comparison"]')
			expect(reviewCard).not.toBeNull()
			expect(view.container.textContent).not.toContain("Đáp án đúng:")
			expect(
				view.container.querySelector('[data-slot="exam-tf-statement-explanations"]')
			).toBeNull()
		})

		view.unmount()
		registry.dispose()
		cleanup()
	})

	it("transitions ExamSimulatorMachine cleanly into InProgress when initialState='InProgress' so answering, flagging, timer ticks, and submission work interactively", async () => {
		const registry = AtomRegistry.make()
		const timedExam: MockExam = {
			...multiQuestionExam,
			examId: ExamId.makeUnsafe("exam-initial-in-progress-interactive"),
			durationSeconds: 180
		}

		const t0 = new Date("2026-11-26T10:00:00.000Z").getTime()
		vi.useFakeTimers()
		vi.setSystemTime(t0)

		try {
			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<ExamSimulator
						exam={timedExam}
						initialState="InProgress"
						initialActiveQuestionId={QuestionId.makeUnsafe("q-2")}
					/>
				</AhademyAtomRegistryProvider>
			)

			await act(async () => {
				await vi.advanceTimersByTimeAsync(20)
			})

			// Timer tick must decrement remainingSeconds inside the active machine
			vi.setSystemTime(t0 + 5_100)
			await act(async () => {
				await vi.advanceTimersByTimeAsync(1000)
			})
			expect(
				view.container.querySelector('[data-slot="exam-countdown-badge"]')?.textContent ?? ""
			).toContain("2:54")

			// Answering Q1 and flagging must be recorded in the live machine
			const answerBtn = Array.from(
				view.container.querySelectorAll<HTMLButtonElement>("button")
			).find((btn) => btn.textContent?.startsWith("A."))
			expect(answerBtn).toBeDefined()
			await act(async () => {
				fireEvent.click(answerBtn!)
				await vi.advanceTimersByTimeAsync(10)
			})

			const flagBtn = Array.from(view.container.querySelectorAll<HTMLButtonElement>("button")).find(
				(btn) => btn.textContent?.includes("Đánh dấu xem lại")
			)
			expect(flagBtn).toBeDefined()
			await act(async () => {
				fireEvent.click(flagBtn!)
				await vi.advanceTimersByTimeAsync(10)
			})
			expect(view.container.textContent).toContain("Bỏ đánh dấu")

			// Submitting must transition InProgress -> Submitting -> Completed
			const submitTrigger = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="exam-submit-trigger"]'
			)
			expect(submitTrigger).not.toBeNull()
			await act(async () => {
				fireEvent.click(submitTrigger!)
				await vi.advanceTimersByTimeAsync(10)
			})

			const confirmDialog = document.querySelector(
				'[data-confirm-slot="exam-submit-confirm-dialog"]'
			)
			expect(confirmDialog).not.toBeNull()
			const confirmBtn = Array.from(
				confirmDialog?.querySelectorAll<HTMLButtonElement>("button") ?? []
			).at(-1)
			expect(confirmBtn).toBeDefined()
			await act(async () => {
				fireEvent.click(confirmBtn!)
				await vi.advanceTimersByTimeAsync(10)
			})

			expect(view.container.textContent).toContain("Số câu đúng hoàn toàn:")

			view.unmount()
		} finally {
			vi.useRealTimers()
			registry.dispose()
			cleanup()
		}
	})

	it("preserves compressedImageBytes in selectActiveExamInAtoms, preserves existing proposal explanations, and never spoofs user-admin-1", () => {
		const registry = AtomRegistry.make()
		const callSpy = vi.spyOn(rpcClient, "callAhademyRpc").mockResolvedValue(null)
		try {
			registry.set(examAnswerProposalsAtom, AsyncResult.success([]))

			// Guest/missing actor must not dispatch UpsertMockExam with hardcoded user-admin-1
			savePublishedExamToStorage(sampleExam, 4096, { syncRemote: true })
			expect(callSpy).not.toHaveBeenCalled()

			// selectActiveExamInAtoms must preserve compressedImageBytes
			publishExamToAtoms(registry, sampleExam, 12_345)
			selectActiveExamInAtoms(registry, sampleExam)
			const catalog = AsyncResult.getOrElse(registry.get(examCatalogAtom), () => [])
			const entry = catalog.find((item) => item.exam.examId === sampleExam.examId)
			expect(entry?.compressedImageBytes).toBe(12_345)

			// Matching answerLabel must not silently overwrite existing explanationMarkdown
			submitCommunityAnswerProposalInAtoms(registry, {
				examId: sampleExam.examId,
				questionId: sampleExam.questions[0]!.questionId,
				answerLabel: "A",
				explanationMarkdown: "Lời giải gốc của học sinh 1."
			})
			submitCommunityAnswerProposalInAtoms(registry, {
				examId: sampleExam.examId,
				questionId: sampleExam.questions[0]!.questionId,
				answerLabel: "a",
				explanationMarkdown: "Lời giải mới cố tình ghi đè."
			})
			const proposals = AsyncResult.getOrElse(registry.get(examAnswerProposalsAtom), () => [])
			expect(proposals).toHaveLength(1)
			expect(proposals[0]?.explanationMarkdown).toBe("Lời giải gốc của học sinh 1.")
			expect(proposals[0]?.voteCount).toBe(1)
		} finally {
			callSpy.mockRestore()
			registry.dispose()
		}
	})

	it("gates guest vote and submit mutations in ExamContributeWorkspace via onRequireLogin and localizes subject labels in English", () => {
		const registry = AtomRegistry.make()
		const onRequireLogin = vi.fn()
		try {
			registry.set(studentProgressAtom, AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA))
			registry.set(examAnswerProposalsAtom, AsyncResult.success([]))
			submitCommunityAnswerProposalInAtoms(registry, {
				examId: sampleExam.examId,
				questionId: sampleExam.questions[0]!.questionId,
				answerLabel: "A",
				explanationMarkdown: "Seed explanation.",
				authorDisplayName: "Student A"
			})
			const initialProposals = AsyncResult.getOrElse(
				registry.get(examAnswerProposalsAtom),
				() => []
			)
			expect(initialProposals).toHaveLength(1)
			const initialVoteCount = initialProposals[0]!.voteCount
			const initialHasVoted = initialProposals[0]!.hasVoted
			const initialProgress = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)

			const { container } = render(
				<AhademyI18nProvider initialLocale="en">
					<AhademyAtomRegistryProvider registry={registry}>
						<ExamContributeWorkspace exam={sampleExam} isGuest onRequireLogin={onRequireLogin} />
					</AhademyAtomRegistryProvider>
				</AhademyI18nProvider>
			)

			const voteBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="vote-answer-proposal-btn"]'
			)
			expect(voteBtn).not.toBeNull()
			fireEvent.click(voteBtn!)

			const submitBtn = container.querySelector<HTMLButtonElement>(
				'[data-slot="submit-answer-proposal-btn"]'
			)
			expect(submitBtn).not.toBeNull()
			fireEvent.click(submitBtn!)

			expect(onRequireLogin).toHaveBeenCalledTimes(2)
			const afterProposals = AsyncResult.getOrElse(registry.get(examAnswerProposalsAtom), () => [])
			expect(afterProposals).toHaveLength(1)
			expect(afterProposals[0]?.voteCount).toBe(initialVoteCount)
			expect(afterProposals[0]?.hasVoted).toBe(initialHasVoted)
			const afterProgress = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			expect(afterProgress.xpCounters).toEqual(initialProgress.xpCounters)

			const englishLobbyHtml = renderToStaticMarkup(
				<AhademyI18nProvider initialLocale="en">
					<ExamSimulator exam={sampleExam} />
				</AhademyI18nProvider>
			)
			expect(englishLobbyHtml).toContain("Physics")
			expect(englishLobbyHtml).not.toContain("Vật lí")
		} finally {
			cleanup()
			registry.dispose()
		}
	})

	it("shows all published exams with search/subject/status filters on /exam, stores last try score, shows encouraging/improvement feedback, and resets on sign-out", async () => {
		const user = userEvent.setup()
		const registry = AtomRegistry.make()
		const callSpy = vi.spyOn(rpcClient, "callAhademyRpc").mockResolvedValue(null)
		try {
			registry.set(studentProgressAtom, AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA))
			registry.set(examCatalogAtom, AsyncResult.success([]))
			signInUserInAtoms(registry, {
				email: "student-exam@ahademy.vn",
				displayName: "Học sinh Luyện đề"
			})

			const customExamA: MockExam = {
				...sampleExam,
				examId: ExamId.makeUnsafe("exam-custom-bacninh-math"),
				title: "Sở GD&ĐT Bắc Ninh — Liên trường THPT Toán",
				subject: "math",
				gradeOrTrack: "grade_12",
				questions: [
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("bn-q1"),
						promptMarkdown: "Câu 1: $1+1=$?",
						options: ["1", "2", "3", "4"],
						correctOptionIndex: 1,
						explanationMarkdown: "1+1=2."
					},
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.makeUnsafe("bn-q2"),
						promptMarkdown: "Câu 2: $2+2=$?",
						options: ["2", "3", "4", "5"],
						correctOptionIndex: 2,
						explanationMarkdown: "2+2=4."
					}
				]
			}
			const customExamB: MockExam = {
				...sampleExam,
				examId: ExamId.makeUnsafe("exam-custom-chem-11"),
				title: "Đề kiểm tra Hóa 11 — Cân bằng",
				subject: "chemistry",
				gradeOrTrack: "grade_11"
			}
			publishExamToAtoms(registry, customExamA)
			publishExamToAtoms(registry, customExamB)
			// Even when publishedExamAtom points to customExamB, /exam must list ALL published exams (both custom + seed exams)
			registry.set(selectedSimulatorExamIdAtom, null)

			const view = render(
				<AhademyAtomRegistryProvider registry={registry}>
					<AhademyAppShell initialTab="exam" atomRegistry={registry} />
				</AhademyAtomRegistryProvider>
			)

			// 2 custom exams + 3 SEED_THPT_MOCK_EXAMS = 5 rows visible simultaneously
			const allRows = view.container.querySelectorAll('[data-slot="exam-library-row"]')
			expect(allRows.length).toBe(5)
			expect(view.container.textContent).toContain(customExamA.title)
			expect(view.container.textContent).toContain(customExamB.title)
			expect(view.container.textContent).toContain(
				"Đề chuẩn cấu trúc THPT 2025 — Toán 12 (Khảo sát hàm số & Cực trị)"
			)

			// Diacritic-insensitive search filters down to Bắc Ninh exam
			const searchInput = view.container.querySelector<HTMLInputElement>(
				'[data-slot="exam-library-search"]'
			)
			expect(searchInput).not.toBeNull()
			fireEvent.change(searchInput!, { target: { value: "bac ninh" } })
			await waitFor(() => {
				expect(view.container.querySelectorAll('[data-slot="exam-library-row"]')).toHaveLength(1)
			})

			// Reset filters restores all 5 rows
			const resetBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="exam-library-reset-filters"]'
			)
			expect(resetBtn).not.toBeNull()
			fireEvent.click(resetBtn!)
			await waitFor(() => {
				expect(view.container.querySelectorAll('[data-slot="exam-library-row"]')).toHaveLength(5)
			})

			// Subject filter narrows to Chemistry
			const subjectTrigger = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="exam-library-subject-filter"]'
			)
			expect(subjectTrigger).not.toBeNull()
			await user.click(subjectTrigger!)
			const chemOption = await waitFor(() => {
				const opt = Array.from(document.querySelectorAll('[role="option"]')).find((el) =>
					el.textContent?.includes("Hóa học")
				)
				expect(opt).toBeDefined()
				return opt as HTMLElement
			})
			await user.click(chemOption)
			await waitFor(() => {
				expect(view.container.querySelectorAll('[data-slot="exam-library-row"]')).toHaveLength(2)
			})

			// Reset filters again and open customExamA to take Try 1 (0/2 = 0/10 low score)
			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>('[data-slot="exam-library-reset-filters"]')!
			)
			await waitFor(() => {
				expect(view.container.querySelectorAll('[data-slot="exam-library-row"]')).toHaveLength(5)
			})
			const takeCustomABtn = view.container.querySelector<HTMLButtonElement>(
				`[data-slot="load-starter-exam-btn"][data-exam-id="${customExamA.examId}"]`
			)
			expect(takeCustomABtn).not.toBeNull()
			fireEvent.click(takeCustomABtn!)

			// Lobby -> Start Exam -> Submit blank for 0/10 low score
			const startBtn = await waitFor(() => {
				const btn = view.container.querySelector<HTMLButtonElement>('[data-slot="start-exam-button"]')
				expect(btn).not.toBeNull()
				return btn!
			})
			fireEvent.click(startBtn)

			const submitBtn1 = await waitFor(() => {
				const btn = view.container.querySelector<HTMLButtonElement>('[data-slot="exam-submit-trigger"]')
				expect(btn).not.toBeNull()
				return btn!
			})
			fireEvent.click(submitBtn1)

			const confirmBtn1 = await waitFor(() => {
				const btns = Array.from(
					document.querySelectorAll<HTMLButtonElement>(
						'[data-confirm-slot="exam-submit-confirm-dialog"] button'
					)
				)
				expect(btns.length).toBeGreaterThan(0)
				return btns.at(-1)!
			})
			fireEvent.click(confirmBtn1)

			await waitFor(() => {
				const feedbackBox = view.container.querySelector('[data-slot="exam-submission-feedback"]')
				expect(feedbackBox).not.toBeNull()
				expect(feedbackBox?.getAttribute("data-feedback-kind")).toBe("low_score_encourage")
				expect(feedbackBox?.textContent).toContain(MESSAGES.vi.exam.feedbackLowScoreTitle)
			})

			// Last try score stored in progress atom & local storage
			const progressAfterTry1 = AsyncResult.getOrElse(
				registry.get(studentProgressAtom),
				() => EMPTY_PROGRESS_VIEW_DATA
			)
			const summaryAfterTry1 = progressAfterTry1.examAttemptSummaries?.find(
				(s) => s.examId === customExamA.examId
			)
			expect(summaryAfterTry1?.lastScoreOutOf10).toBe(0)
			expect(summaryAfterTry1?.attemptCount).toBe(1)
			expect(globalThis.window.localStorage.getItem(EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY)).toContain(
				customExamA.examId
			)

			// Go back to exam library: row shows last score 0/10 and Attempted filter works
			const backToLibraryBtn = view.container.querySelector<HTMLButtonElement>(
				'[data-slot="back-to-exam-library-btn"]'
			)
			expect(backToLibraryBtn).not.toBeNull()
			fireEvent.click(backToLibraryBtn!)

			await waitFor(() => {
				const rowA = view.container.querySelector(
					`[data-slot="exam-library-row"][data-exam-id="${customExamA.examId}"]`
				)
				expect(rowA).not.toBeNull()
				expect(rowA?.textContent).toContain("0/10")
				expect(rowA?.textContent).toContain("Làm lại")
			})

			const progressRail = view.container.querySelector<HTMLElement>(
				'[data-slot="exam-library-progress-rail"]'
			)
			expect(progressRail?.children).toHaveLength(3)
			expect(progressRail?.textContent).not.toContain("8,0 điểm")

			// Filter by "Đã làm" via ButtonGroup shows only the 1 attempted exam
			const statusFilterGroup = view.container.querySelector<HTMLElement>(
				'[data-slot="button-group"][data-control-id="exam-library-status-filter"]'
			)
			expect(statusFilterGroup).not.toBeNull()
			const needsImprovementBtn = statusFilterGroup?.querySelector<HTMLButtonElement>(
				'[data-slot="exam-library-status-needs-improvement"]'
			)
			expect(needsImprovementBtn?.textContent).toContain("Cần ôn thêm")
			const allStatusBtn = statusFilterGroup?.querySelector<HTMLButtonElement>(
				'[data-slot="exam-library-status-all"]'
			)
			const attemptedBtn = statusFilterGroup?.querySelector<HTMLButtonElement>(
				'[data-slot="exam-library-status-attempted"]'
			)
			expect(allStatusBtn?.getAttribute("aria-pressed")).toBe("true")
			expect(attemptedBtn).not.toBeNull()
			expect(attemptedBtn?.getAttribute("aria-pressed")).toBe("false")
			fireEvent.click(attemptedBtn!)
			await waitFor(() => {
				expect(attemptedBtn?.getAttribute("aria-pressed")).toBe("true")
				expect(view.container.querySelectorAll('[data-slot="exam-library-row"]')).toHaveLength(1)
			})

			// Retake customExamA and answer both questions right (10/10 -> improved_new_best!)
			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>(
					`[data-slot="load-starter-exam-btn"][data-exam-id="${customExamA.examId}"]`
				)!
			)
			await waitFor(() => {
				expect(
					view.container.querySelector('[data-slot="exam-lobby-previous-attempt"]')?.textContent
				).toContain("0/10")
				expect(
					view.container.querySelector('[data-slot="exam-starter-switcher"]')
				).toBeNull()
			})
			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>('[data-slot="start-exam-button"]')!
			)

			await waitFor(() => {
				expect(
					view.container.querySelectorAll('[data-slot="paper-question-item"]')
				).toHaveLength(2)
			})
			const paperItems = view.container.querySelectorAll('[data-slot="paper-question-item"]')
			const q1OptionB = Array.from(paperItems[0]!.querySelectorAll<HTMLButtonElement>("button")).find(
				(b) => b.textContent?.startsWith("B.")
			)
			const q2OptionC = Array.from(paperItems[1]!.querySelectorAll<HTMLButtonElement>("button")).find(
				(b) => b.textContent?.startsWith("C.")
			)
			expect(q1OptionB).toBeDefined()
			expect(q2OptionC).toBeDefined()
			fireEvent.click(q1OptionB!)
			fireEvent.click(q2OptionC!)

			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>('[data-slot="exam-submit-trigger"]')!
			)
			const confirmBtn2 = await waitFor(() => {
				const btns = Array.from(
					document.querySelectorAll<HTMLButtonElement>(
						'[data-confirm-slot="exam-submit-confirm-dialog"] button'
					)
				)
				expect(btns.length).toBeGreaterThan(0)
				return btns.at(-1)!
			})
			fireEvent.click(confirmBtn2)

			await waitFor(() => {
				const feedbackBox = view.container.querySelector('[data-slot="exam-submission-feedback"]')
				expect(feedbackBox).not.toBeNull()
				expect(feedbackBox?.getAttribute("data-feedback-kind")).toBe("improved_new_best")
				expect(feedbackBox?.textContent).toContain("+10")
			})

			// Return to library and confirm delta badge + updated 10/10 score
			fireEvent.click(
				view.container.querySelector<HTMLButtonElement>('[data-slot="back-to-exam-library-btn"]')!
			)
			await waitFor(() => {
				const rowA = view.container.querySelector(
					`[data-slot="exam-library-row"][data-exam-id="${customExamA.examId}"]`
				)
				expect(rowA?.textContent).toContain("10/10")
				expect(rowA?.querySelector('[data-slot="exam-library-delta-badge"]')?.textContent).toContain(
					"+10"
				)
			})

			// Session reset wipes attempt summaries storage & selectedSimulatorExamIdAtom
			wipeUserScopedSessionState(registry)
			expect(globalThis.window.localStorage.getItem(EXAM_ATTEMPT_SUMMARIES_STORAGE_KEY)).toBeNull()
			expect(registry.get(selectedSimulatorExamIdAtom)).toBeNull()

			view.unmount()
		} finally {
			callSpy.mockRestore()
			cleanup()
			registry.dispose()
		}
	})

	it("auto-starts initialState='InProgress' cleanly under React StrictMode without sticking in Lobby", async () => {
		const registry = AtomRegistry.make()
		const timedExam: MockExam = {
			...multiQuestionExam,
			examId: ExamId.makeUnsafe("exam-strict-mode-auto-start"),
			durationSeconds: 180
		}

		try {
			const view = render(
				<StrictMode>
					<AhademyAtomRegistryProvider registry={registry}>
						<ExamSimulator
							exam={timedExam}
							initialState="InProgress"
							initialActiveQuestionId={QuestionId.makeUnsafe("q-2")}
						/>
					</AhademyAtomRegistryProvider>
				</StrictMode>
			)

			const answerBtn = await waitFor(() => {
				const btn = Array.from(
					view.container.querySelectorAll<HTMLButtonElement>("button")
				).find((candidate) => candidate.textContent?.startsWith("A."))
				expect(btn).toBeDefined()
				return btn!
			})
			await act(async () => {
				fireEvent.click(answerBtn)
			})

			const flagBtn = await waitFor(() => {
				const btn = Array.from(
					view.container.querySelectorAll<HTMLButtonElement>("button")
				).find((candidate) => candidate.textContent?.includes("Đánh dấu xem lại"))
				expect(btn).toBeDefined()
				return btn!
			})
			await act(async () => {
				fireEvent.click(flagBtn)
			})
			await waitFor(() => {
				expect(view.container.textContent).toContain("Bỏ đánh dấu")
			})

			view.unmount()
		} finally {
			registry.dispose()
			cleanup()
		}
	})
})
