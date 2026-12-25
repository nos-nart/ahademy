import { readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "@effect/vitest"
import { fakeText } from "@tanstack/ai/testing"
import { Effect, Layer, Schema, Stream } from "effect"
import {
	ahademyKeyedByokAdapters,
	applyComposerSkillSelection,
	applyStickyModelSelectionToTutorThread,
	askByokFollowUpWithTanStackAi,
	BrowserHttpClientLive,
	buildGeminiWireContents,
	buildStructuredManualExamQuestion,
	buildStudentTutorSystemPrompt,
	buildTutorFollowUpHistoryMessages,
	BYOK_PROVIDER_CATALOG,
	ByokHomeworkBreakdown,
	ByokHomeworkBreakdownToolSchema,
	ByokProviderService,
	ByokProviderServiceLive,
	classifyByokProviderError,
	ConceptId,
	createByokModelSelection,
	decodePersistedTutorThreadStore,
	deriveTutorSuggestedFollowUps,
	deriveTutorTimelineMinimapItems,
	detectComposerSkillTrigger,
	doesByokProviderRequireApiKey,
	encodePersistedTutorThreadStore,
	enrichPromptWithLocalTutorSkills,
	examQuestionsToImportCandidates,
	extractInlineTutorSkills,
	extractQuestionsFromAssistantMarkdown,
	filterLocalTutorSkills,
	formatBreakdownForFollowUpHistory,
	formatCopyableStudentPrompt,
	generateByokHomeworkBreakdownWithTanStackAi,
	isByokLocalProvider,
	isPersistedTutorThread,
	JSON_OUTPUT_INSTRUCTION_SUFFIX,
	LOCAL_TUTOR_SKILLS,
	MAX_BYOK_ATTACHMENT_BYTES,
	MAX_BYOK_FAILURE_MESSAGE_CHARS,
	makeByokTanStackAdapter,
	makeFetchHttpClient,
	maskByokApiKey,
	normalizeByokModelSlug,
	type PersistedTutorThreadDraft,
	probeByokProviderConnection,
	QuestionId,
	readCustomByokModelEntries,
	redactByokFailureText,
	resolveByokProviderBaseUrl,
	resolveSelectableByokModel,
	resolveThreadTutorSkillSystemPrompts,
	rewindTutorFollowUpToMessage,
	scrubByokSecrets,
	setTutorThreadModelSelection,
	SOCRATIC_HINT_STAGES,
	SOCRATIC_TUTOR_SKILL_PROMPT_EN,
	SOCRATIC_TUTOR_SKILL_PROMPT_VI,
	STEM_FENCE_LANGUAGES,
	SUBJECT_TUTOR_PROMPT_OVERLAYS,
	TUTOR_SUBJECT_SCOPES,
	splitMultiQuestionExerciseText,
	splitStreamingStemMarkdown,
	stepTutorPromptHistory,
	streamByokFollowUpWithTanStackAi,
	stripMarkdownJsonFence,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT,
	type TutorFollowUpTurn,
	type TutorPromptHistoryState,
	TutorSubjectScope,
	TutorThreadId,
	tutorThreadHasUserContent,
	validateByokAttachmentInput,
	validateByokProviderBaseUrl,
	validateCustomByokModelSlug
} from "../src/index"

const sampleBreakdownJson = JSON.stringify({
	title: "Chuyen dong nem ngang",
	realWorldHook: {
		phenomenonQuestion: "Tai sao may bay cuu tro tha hang truoc khi bay qua diem dich?",
		explanationMarkdown: "Vat vua roi tu do theo phuong thang dung vua bay deu theo phuong ngang voi van toc $v_0$."
	},
	analogyBlock: {
		title: "Tha bong tren tau hoa dang chay",
		bodyMarkdown: "Nguoi tren tau thay bong roi thang dung, nguoi duoi dat thay quy dao parabol."
	},
	backwardTree: {
		goalNodeId: "n-goal-L",
		nodes: [
			{
				_tag: "GoalNode",
				nodeId: "n-goal-L",
				targetSymbol: "L",
				promptQuestion: "Tam bay xa L tinh bang cong thuc nao?",
				correctRuleNodeId: "n-rule-L",
				distractorRuleNodeIds: []
			},
			{
				_tag: "FormulaOrRuleNode",
				nodeId: "n-rule-L",
				formulaLatex: "L = v_0 \\cdot \\sqrt{2h/g}",
				explanation: "Nhan van toc ngang voi thoi gian roi",
				requiredNodeIds: ["n-given-v0", "n-given-h"]
			},
			{
				_tag: "GivenFactNode",
				nodeId: "n-given-v0",
				factLabel: "Van toc ban dau",
				valueOrExpression: "v_0 = 20 m/s"
			},
			{
				_tag: "GivenFactNode",
				nodeId: "n-given-h",
				factLabel: "Do cao",
				valueOrExpression: "h = 45 m"
			}
		]
	},
	forwardExecution: {
		steps: [
			{
				stepNumber: 1,
				description: "Tinh thoi gian roi",
				latexExpression: "t = \\sqrt{2h/g} = 3\\text{ s}"
			},
			{
				stepNumber: 2,
				description: "Tinh tam bay xa",
				latexExpression: "L = v_0 \\cdot t = 60\\text{ m}"
			}
		],
		finalAnswerText: "60 m"
	}
})

describe("@tanstack/ai-effect Student Base Prompt and BYOK Homework Tutor", () => {
	it("builds a structured student prompt with leading words and active question context", () => {
		const copyable = formatCopyableStudentPrompt({
			studentQuestion: "Máy bay bay ngang ở độ cao 45m với v0 = 20m/s, tính tầm xa L?",
			examQuestion: {
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe("q-nem-ngang"),
				promptMarkdown: "Tính tầm bay xa $L$ khi $h = 45\\text{ m}, v_0 = 20\\text{ m/s}$.",
				expectedNumericAnswer: 60,
				tolerance: 0.5,
				explanationMarkdown: "Áp dụng $L = v_0 \\sqrt{2h/g}$."
			}
		})

		expect(copyable).toContain("Móc nối thực tế")
		expect(copyable).toContain("Ẩn dụ đời thường")
		expect(copyable).toContain("Suy luận ngược từ đích")
		expect(copyable).toContain("Trình bày xuôi chuẩn thi")
		expect(copyable).toContain("q-nem-ngang")
		expect(STUDENT_TUTOR_BASE_SYSTEM_PROMPT).toContain("KaTeX")

		const groundedEli5 = formatCopyableStudentPrompt({
			studentQuestion: "Tính hiệu điện thế hiệu dụng ở cuộn thứ cấp.",
			referenceSolutionMarkdown:
				"Áp dụng công thức $\\dfrac{U_2}{U_1}=\\dfrac{N_2}{N_1} \\Rightarrow U_2 \\approx 30,2\\text{ V}$.",
			coachingStyle: "eli5"
		})
		expect(groundedEli5).toContain("LỜI GIẢI THAM KHẢO CHUẨN CỦA GIÁO VIÊN")
		expect(groundedEli5).toContain("30,2\\text{ V}")
		expect(groundedEli5).toContain("Giải thích dễ hiểu (ELI5)")
	})

	it.effect("executes @tanstack/ai-effect chat + toolSchema with fakeText and multi-provider BYOK adapters", () =>
		Effect.gen(function*() {
			expect(BYOK_PROVIDER_CATALOG.gemini.defaultModel).toBe("gemini-4-hydrogen")
			expect(BYOK_PROVIDER_CATALOG.openai.defaultModel).toBe("gpt-6.2-sol")
			expect(BYOK_PROVIDER_CATALOG.anthropic.defaultModel).toBe("claude-sonnet-5-5")
			expect(BYOK_PROVIDER_CATALOG.openrouter.defaultModel).toBe(
				"google/gemini-4-hydrogen"
			)
			const openRouterFreeModels =
				BYOK_PROVIDER_CATALOG.openrouter.builtInModels.filter(
					(model) => model.isFree === true
				)
			expect(openRouterFreeModels.map((model) => model.slug)).toEqual([
				"openrouter/free",
				"google/gemma-4-31b-it:free",
				"google/gemma-4-26b-a4b-it:free",
				"qwen/qwen3.8-27b:free",
				"nvidia/nemotron-3-ultra:free",
				"nvidia/nemotron-3.5-super-vl:free"
			])
			expect(
				normalizeByokModelSlug("deepseek/deepseek-r1", "openrouter")
			).toBe("deepseek/deepseek-v4.1-flash")
			expect(
				normalizeByokModelSlug("qwen/qwen3-235b-a22b", "openrouter")
			).toBe("qwen/qwen3-235b-a22b")
			expect(normalizeByokModelSlug("  openai/gpt-5-mini  ")).toBe(
				"openai/gpt-5-mini"
			)
			expect(maskByokApiKey("sk-proj-1234567890abcdef")).toContain("...")
			expect(
				scrubByokSecrets("Error with key sk-proj-1234567890abcdef", [
					"sk-proj-1234567890abcdef"
				])
			).toContain("[redacted]")
			expect(ByokHomeworkBreakdownToolSchema["~standard"].vendor).toBe(
				"effect"
			)

			const scriptedBreakdownJson = JSON.stringify({
				...JSON.parse(sampleBreakdownJson),
				socraticHints: [
					{
						stage: "orientation",
						title: "Xác định đại lượng cần tìm",
						hintMarkdown: "Đề bài yêu cầu tìm tầm bay xa $L$ theo phương ngang.",
						guidingQuestion: "Chuyển động theo phương ngang là chuyển động gì?"
					},
					{
						stage: "bridge",
						title: "Liên hệ thời gian rơi",
						hintMarkdown: "Thời gian bay ngang bằng thời gian rơi tự do từ độ cao $h$.",
						guidingQuestion: "Công thức tính thời gian rơi tự do $t$ theo $h$ và $g$ là gì?"
					}
				],
				commonTrapWarning: "Không nhầm lẫn vận tốc ngang $v_0$ với vận tốc chạm đất."
			})

			const fakeAdapter = fakeText({ model: "fake-stem-tutor" })
			fakeAdapter.setResponses([{ text: scriptedBreakdownJson }])

			const breakdown = yield* generateByokHomeworkBreakdownWithTanStackAi({
				adapter: fakeAdapter,
				studentQuestion: "Máy bay bay ngang ở độ cao 45m với v0 = 20m/s, tính tầm xa L?",
				studentAttemptMarkdown: "Em tính t = h / g = 4.5s nhưng thấy đơn vị không khớp."
			})

			expect(breakdown.title).toBe("Chuyen dong nem ngang")
			expect(breakdown.socraticHints?.length).toBe(2)
			expect(breakdown.socraticHints?.[0]?.stage).toBe("orientation")
			expect(breakdown.commonTrapWarning).toContain("v_0")

			fakeAdapter.setResponses([
				{
					text: "Đúng rồi! Vì $h = \\frac{1}{2}gt^2$ nên $t = \\sqrt{\\frac{2h}{g}} = 3\\text{ s}$."
				}
			])

			const streamedChunks = yield* Stream.runCollect(
				streamByokFollowUpWithTanStackAi({
					adapter: fakeAdapter,
					studentQuestion: "Vì sao t = sqrt(2h/g)?"
				})
			)
			expect(streamedChunks.length).toBeGreaterThan(0)

			fakeAdapter.setResponses([
				{
					text: "Khi $v_0$ tăng gấp đôi thì $L = v_0 \\cdot t$ cũng tăng gấp đôi."
				}
			])
			const followUpText = yield* askByokFollowUpWithTanStackAi({
				adapter: fakeAdapter,
				studentQuestion: "Nếu tăng gấp đôi v0 thì L thay đổi thế nào?",
				priorMessages: [
					{
						role: "user",
						content: "Tính tầm xa L?"
					},
					{
						role: "assistant",
						content: "Gợi ý: Tính thời gian rơi tự do $t = \\sqrt{2h/g}$ trước."
					}
				]
			})
			expect(followUpText).toContain("tăng gấp đôi")

			const capturedProviders: Array<{ provider: string; url: string }> = []
			for (const provider of [
				"gemini",
				"openai",
				"anthropic",
				"openrouter"
			] as const) {
				const adapter = makeByokTanStackAdapter({
					provider,
					apiKey: `key-for-${provider}-123456`,
					model: BYOK_PROVIDER_CATALOG[provider].defaultModel,
					httpClient: makeFetchHttpClient(async (url) => {
						capturedProviders.push({ provider, url: String(url) })
						if (provider === "gemini") {
							return new Response(
								JSON.stringify({
									candidates: [
										{
											content: {
												parts: [{ text: scriptedBreakdownJson }]
											}
										}
									]
								}),
								{ status: 200, headers: { "Content-Type": "application/json" } }
							)
						}
						if (provider === "anthropic") {
							return new Response(
								JSON.stringify({
									content: [{ type: "text", text: scriptedBreakdownJson }]
								}),
								{ status: 200, headers: { "Content-Type": "application/json" } }
							)
						}
						return new Response(
							JSON.stringify({
								choices: [
									{
										message: { content: scriptedBreakdownJson }
									}
								]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})

				const providerBreakdown =
					yield* generateByokHomeworkBreakdownWithTanStackAi({
						adapter,
						studentQuestion: "Tính tầm bay xa L",
						attachments: [
							{
								attachmentId: "att-1",
								fileName: "de-bai.png",
								mimeType: "image/png",
								dataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
							}
						]
					})
				expect(providerBreakdown.title).toBe("Chuyen dong nem ngang")
			}

			expect(capturedProviders.map((entry) => entry.provider)).toEqual([
				"gemini",
				"openai",
				"anthropic",
				"openrouter"
			])
			expect(ahademyKeyedByokAdapters.gemini.provider).toBeDefined()
			expect(ahademyKeyedByokAdapters.openai.provider).toBeDefined()
			expect(ahademyKeyedByokAdapters.anthropic.provider).toBeDefined()
			expect(ahademyKeyedByokAdapters.openrouter.provider).toBeDefined()
		})
	)

	it("splits multi-question exercise text and converts structured manual or parsed exam questions", () => {
		const singleCandidate = splitMultiQuestionExerciseText(
			"Một vật rơi tự do từ độ cao $h = 45\\text{ m}$, lấy $g = 10\\text{ m/s}^2$. Tính thời gian rơi."
		)
		expect(singleCandidate.length).toBe(1)
		expect(singleCandidate[0]?.label).toContain("Câu 1")

		const multiCandidates = splitMultiQuestionExerciseText(
			[
				"Câu 1: Một vật rơi tự do từ độ cao 20m. Tính thời gian chạm đất.",
				"A. 1s   B. 2s   C. 3s   D. 4s",
				"",
				"Câu 2: Máy bay bay ngang ở độ cao 45m với vận tốc 20m/s. Tính tầm bay xa L.",
				"",
				"Câu 3: Con lắc lò xo có k = 100 N/m, m = 0,1 kg. Tính tần số góc."
			].join("\n")
		)
		expect(multiCandidates.length).toBe(3)
		expect(multiCandidates[0]?.label).toBe("Câu 1")
		expect(multiCandidates[1]?.promptMarkdown).toContain("45m")
		expect(multiCandidates[2]?.promptMarkdown).toContain("100 N/m")

		const manualMcq = buildStructuredManualExamQuestion({
			questionType: "multiple_choice",
			promptMarkdown: "Đơn vị của tần số là gì?",
			choices: ["Hz", "s", "m/s", "N"],
			correctChoiceIndex: 0,
			explanationMarkdown: "Tần số có đơn vị là Hertz (Hz)."
		})
		expect(manualMcq._tag).toBe("MultipleChoiceQuestion")

		const manualShort = buildStructuredManualExamQuestion({
			questionType: "short_response",
			promptMarkdown: "Tính tầm bay xa L (m) khi h = 45m, v0 = 20m/s.",
			expectedNumericAnswer: 60,
			tolerance: 0.5,
			explanationMarkdown: "Áp dụng L = v0 * sqrt(2h/g)."
		})
		expect(manualShort._tag).toBe("ShortResponseQuestion")

		const fromExamQuestions = examQuestionsToImportCandidates([
			manualMcq,
			manualShort
		])
		expect(fromExamQuestions.length).toBe(2)
		expect(fromExamQuestions[0]?.sectionLabel).toContain("PHẦN I")
		expect(fromExamQuestions[1]?.sectionLabel).toContain("PHẦN III")

		expect(normalizeByokModelSlug(" sonnet ", "anthropic")).toBe(
			"claude-sonnet-5-5"
		)
		expect(normalizeByokModelSlug("4o", "openai")).toBe("gpt-6-luna")
		expect(normalizeByokModelSlug("gpt-4o", "openai")).toBe("gpt-6-luna")
		expect(
			BYOK_PROVIDER_CATALOG.openai.builtInModels.some(
				(m) => m.slug === "gpt-4o"
			)
		).toBe(false)
		expect(
			BYOK_PROVIDER_CATALOG.openai.builtInModels.some(
				(m) => m.slug === "gpt-6.2-astra"
			)
		).toBe(true)
		expect(
			BYOK_PROVIDER_CATALOG.anthropic.builtInModels.some(
				(m) => m.slug === "claude-sonnet-5-5"
			)
		).toBe(true)

		const customEntries = readCustomByokModelEntries(
			[
				" gpt-5-pro ",
				"gpt-5-pro",
				"gpt-6.2-sol",
				{ slug: "o4-mini-high", label: "OpenAI o4-mini High" }
			],
			"openai"
		)
		expect(customEntries.map((e) => e.slug)).toEqual([
			"gpt-5-pro",
			"o4-mini-high"
		])
		expect(
			resolveSelectableByokModel("openai", "gpt-5-pro", ["gpt-5-pro"])
		).toBe("gpt-5-pro")
		expect(
			resolveSelectableByokModel("openai", "unlisted-custom-model", [
				"gpt-5-pro"
			])
		).toBe("gpt-6.2-sol")

		expect(validateCustomByokModelSlug("openai", "  ", [])).toEqual({
			ok: false,
			reason: "empty"
		})
		expect(validateCustomByokModelSlug("openai", "gpt-6.2-sol", [])).toEqual({
			ok: false,
			reason: "builtin"
		})
		expect(validateCustomByokModelSlug("openai", "4o", [])).toEqual({
			ok: false,
			reason: "builtin"
		})
		expect(
			validateCustomByokModelSlug("openai", "gpt-5-pro", ["gpt-5-pro"])
		).toEqual({
			ok: false,
			reason: "duplicate"
		})
		expect(
			validateCustomByokModelSlug("openai", " gpt-5-pro ", [])
		).toEqual({
			ok: true,
			slug: "gpt-5-pro"
		})

		const withPreambleCandidates = splitMultiQuestionExerciseText(
			[
				"ĐỀ ÔN TẬP VẬT LÝ 10 — CHƯƠNG NÉM NGANG",
				"Câu 1: Vật rơi tự do từ h = 20m. Tính t.",
				"Câu 2: Máy bay bay ngang với v0 = 20m/s ở h = 45m. Tính L."
			].join("\n")
		)
		expect(withPreambleCandidates.length).toBe(2)
		expect(withPreambleCandidates[0]?.label).toBe("Câu 1")
		expect(withPreambleCandidates[1]?.label).toBe("Câu 2")

		const stickyMap = {
			gemini: createByokModelSelection("gemini", "gemini-2.5-pro")
		}
		const baseThread: PersistedTutorThreadDraft = {
			queueItemId: "q-1",
			threadId: TutorThreadId.makeUnsafe("ahademy-byok-q-1"),
			label: "Câu 1",
			sectionLabel: "Tự nhập",
			studentQuestion: "Tính L?",
			studentAttemptMarkdown: "Em tính t = 3s",
			followUpDraft: "Vì sao g = 10?",
			examQuestion: manualShort,
			attachments: [],
			breakdown: null,
			unlockedHintCount: 1,
			isSolutionRevealed: false,
			followUpMessages: []
		}
		expect(tutorThreadHasUserContent(baseThread)).toBe(true)
		expect(isPersistedTutorThread(baseThread)).toBe(false)
		expect(
			isPersistedTutorThread({
				...baseThread,
				followUpMessages: [
					{ id: "m-1", role: "user", content: "Vì sao g = 10?" }
				]
			})
		).toBe(true)
		expect(
			isPersistedTutorThread({
				...baseThread,
				attachments: [
					{
						attachmentId: "att-1",
						fileName: "de.png",
						mimeType: "image/png",
						dataUrl: "data:image/png;base64,iVBORw0KGgo="
					}
				]
			})
		).toBe(true)
		expect(
			isPersistedTutorThread({
				...baseThread,
				breakdown: JSON.parse(sampleBreakdownJson)
			})
		).toBe(true)

		const emptyFollowUpHistory = buildTutorFollowUpHistoryMessages({
			studentQuestion: "Tính L?",
			breakdown: null,
			followUpMessages: []
		})
		expect(emptyFollowUpHistory).toEqual([])

		const withSticky = applyStickyModelSelectionToTutorThread(
			baseThread,
			stickyMap,
			"gemini"
		)
		expect(withSticky.activeProvider).toBe("gemini")
		expect(withSticky.modelSelectionByProvider?.gemini?.model).toBe(
			"gemini-2.5-pro"
		)

		const withExplicit = setTutorThreadModelSelection(
			withSticky,
			createByokModelSelection("openai", "gpt-5"),
			{ explicit: true }
		)
		expect(withExplicit.modelSelectionExplicit).toBe(true)
		expect(withExplicit.activeProvider).toBe("openai")

		const encodedStore = encodePersistedTutorThreadStore({
			threads: [
				{
					...withExplicit,
					modelSelectionByProvider: {
						gemini: createByokModelSelection("gemini", "gemini-2.5-pro"),
						openai: createByokModelSelection("openai", "gpt-5")
					}
				}
			],
			activeQueueItemId: "q-1",
			stickyModelSelectionByProvider: stickyMap,
			stickyActiveProvider: "openai"
		})
		const decodedStore = decodePersistedTutorThreadStore(encodedStore)
		expect(decodedStore?.threads.length).toBe(1)
		expect(decodedStore?.threads[0]?.followUpDraft).toBe("Vì sao g = 10?")
		expect(decodedStore?.threads[0]?.examQuestion?._tag).toBe(
			"ShortResponseQuestion"
		)
		expect(decodedStore?.stickyActiveProvider).toBe("openai")
		expect(decodePersistedTutorThreadStore("invalid-json")).toBeNull()

		const currentDir = dirname(fileURLToPath(import.meta.url))
		const byokTutorSource = readFileSync(
			resolve(currentDir, "../src/ai/byok-tutor.ts"),
			"utf8"
		)
		expect(byokTutorSource).not.toContain("?key=")
	})

	it.effect(
		"defaults omitted socraticHints to [], scrubs API keys on network errors, and preserves Gemini multi-turn roles",
		() =>
			Effect.gen(function*() {
				const rawWithoutHints = JSON.parse(sampleBreakdownJson) as Record<
					string,
					unknown
				>
				delete rawWithoutHints.socraticHints

				const breakdownAdapter = makeByokTanStackAdapter({
					provider: "gemini",
					apiKey: "AIzaSySecretKey1234567890",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							JSON.stringify({
								candidates: [
									{
										content: {
											parts: [{ text: JSON.stringify(rawWithoutHints) }]
										}
									}
								]
							}),
							{ status: 200 }
						)
					)
				})

				const decoded = yield* generateByokHomeworkBreakdownWithTanStackAi({
					adapter: breakdownAdapter,
					studentQuestion: "Tính tầm bay xa L?"
				})
				expect(decoded.socraticHints).toEqual([])

				let capturedUrl = ""
				let capturedHeaders: Record<string, string> = {}
				let capturedBody: Record<string, unknown> = {}
				const multiTurnGeminiAdapter = makeByokTanStackAdapter({
					provider: "gemini",
					apiKey: "AIzaSyMultiTurnSecretKey",
					httpClient: makeFetchHttpClient(async (input, init) => {
						capturedUrl = String(input)
						capturedHeaders = (init?.headers ?? {}) as Record<string, string>
						capturedBody = JSON.parse(String(init?.body ?? "{}")) as Record<
							string,
							unknown
						>
						return new Response(
							JSON.stringify({
								candidates: [
									{
										content: {
											parts: [{ text: "Gợi ý tiếp theo: thay t = 3s vào L." }]
										}
									}
								]
							}),
							{ status: 200 }
						)
					})
				})

				const followUpReply = yield* askByokFollowUpWithTanStackAi({
					adapter: multiTurnGeminiAdapter,
					studentQuestion: "Bước tiếp theo là gì ạ?",
					priorMessages: [
						{ role: "user", content: "Em cần tính tầm bay xa L." },
						{ role: "assistant", content: "Em đã tìm được thời gian rơi t chưa?" }
					]
				})
				expect(followUpReply).toContain("Gợi ý tiếp theo")
				expect(capturedUrl).not.toContain("AIzaSyMultiTurnSecretKey")
				expect(capturedHeaders["x-goog-api-key"]).toBe(
					"AIzaSyMultiTurnSecretKey"
				)
				const contents = (capturedBody.contents ?? []) as ReadonlyArray<{
					readonly role: string
				}>
				expect(contents.map((item) => item.role)).toEqual([
					"user",
					"model",
					"user"
				])

				const failingNetworkAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-super-secret-token-999",
					httpClient: makeFetchHttpClient(async () => {
						throw new Error(
							"DNS lookup failed for Bearer sk-proj-super-secret-token-999"
						)
					})
				})

				const networkFailure = yield* Effect.flip(
					generateByokHomeworkBreakdownWithTanStackAi({
						adapter: failingNetworkAdapter,
						studentQuestion: "Tính L?"
					})
				)
				expect(networkFailure.message).not.toContain(
					"sk-proj-super-secret-token-999"
				)
				expect(networkFailure.message).toContain("[redacted]")
			})
	)

	it("derives follow-up suggestions, timeline minimap items, turn rewind, and prompt history steps", () => {
		const sampleBreakdown = {
			...JSON.parse(sampleBreakdownJson),
			suggestedFollowUpQuestions: [
				"Nếu tăng độ cao h gấp 4 lần thì tầm xa L thay đổi ra sao?",
				"Tại sao chuyển động ngang lại coi là thẳng đều?"
			],
			socraticHints: [
				{
					stage: "orientation" as const,
					title: "Xác định đại lượng",
					hintMarkdown: "Tính tầm xa L.",
					guidingQuestion: "Tại sao chuyển động ngang lại coi là thẳng đều?"
				},
				{
					stage: "bridge" as const,
					title: "Thời gian rơi",
					hintMarkdown: "Tính t từ h.",
					guidingQuestion: "Nếu đổi đơn vị vận tốc sang km/h thì cần chú ý gì?"
				}
			]
		}

		const followUpMessages: ReadonlyArray<TutorFollowUpTurn> = [
			{
				id: "u-1",
				role: "user",
				content: "Tại sao chuyển động ngang lại coi là thẳng đều?"
			},
			{
				id: "a-1",
				role: "assistant",
				content: "Vì bỏ qua sức cản không khí nên không có lực tác dụng theo phương ngang."
			},
			{
				id: "u-2",
				role: "user",
				content: "Nếu có gió ngược chiều thì sao ạ?"
			}
		]

		const suggestions = deriveTutorSuggestedFollowUps({
			breakdown: sampleBreakdown,
			followUpMessages,
			fallbackQuestions: [
				"Có cách kiểm tra nhanh đáp số không?",
				"Câu hỏi dự phòng thứ hai"
			]
		})
		expect(suggestions).toEqual([
			"Nếu tăng độ cao h gấp 4 lần thì tầm xa L thay đổi ra sao?",
			"Nếu đổi đơn vị vận tốc sang km/h thì cần chú ý gì?",
			"Có cách kiểm tra nhanh đáp số không?"
		])

		const minimapItems = deriveTutorTimelineMinimapItems(followUpMessages)
		expect(minimapItems).toEqual([
			{
				id: "minimap-u-1",
				turnNumber: 1,
				userMessageId: "u-1",
				userText: "Tại sao chuyển động ngang lại coi là thẳng đều?",
				assistantText:
					"Vì bỏ qua sức cản không khí nên không có lực tác dụng theo phương ngang."
			},
			{
				id: "minimap-u-2",
				turnNumber: 2,
				userMessageId: "u-2",
				userText: "Nếu có gió ngược chiều thì sao ạ?",
				assistantText: ""
			}
		])

		const rewound = rewindTutorFollowUpToMessage({
			followUpMessages,
			targetUserMessageId: "u-2",
			currentDraft: "Nháp đang gõ dở"
		})
		expect(rewound).toEqual({
			followUpMessages: followUpMessages.slice(0, 2),
			recalledDraft: "Nếu có gió ngược chiều thì sao ạ?",
			displacedDraft: "Nháp đang gõ dở"
		})
		expect(
			rewindTutorFollowUpToMessage({
				followUpMessages,
				targetUserMessageId: "non-existent"
			})
		).toBeNull()

		const initialState: TutorPromptHistoryState = {
			cursorIndex: null,
			savedLiveDraft: ""
		}
		const stepUp1 = stepTutorPromptHistory({
			followUpMessages,
			currentDraft: "Câu hỏi nháp hiện tại",
			state: initialState,
			direction: "up"
		})
		expect(stepUp1).toEqual({
			nextDraft: "Nếu có gió ngược chiều thì sao ạ?",
			nextState: {
				cursorIndex: 1,
				savedLiveDraft: "Câu hỏi nháp hiện tại"
			}
		})

		const stepUp2 = stepTutorPromptHistory({
			followUpMessages,
			currentDraft: stepUp1!.nextDraft,
			state: stepUp1!.nextState,
			direction: "up"
		})
		expect(stepUp2).toEqual({
			nextDraft: "Tại sao chuyển động ngang lại coi là thẳng đều?",
			nextState: {
				cursorIndex: 0,
				savedLiveDraft: "Câu hỏi nháp hiện tại"
			}
		})

		const stepDown1 = stepTutorPromptHistory({
			followUpMessages,
			currentDraft: stepUp2!.nextDraft,
			state: stepUp2!.nextState,
			direction: "down"
		})
		expect(stepDown1).toEqual({
			nextDraft: "Nếu có gió ngược chiều thì sao ạ?",
			nextState: {
				cursorIndex: 1,
				savedLiveDraft: "Câu hỏi nháp hiện tại"
			}
		})

		const stepDownRestore = stepTutorPromptHistory({
			followUpMessages,
			currentDraft: stepDown1!.nextDraft,
			state: stepDown1!.nextState,
			direction: "down"
		})
		expect(stepDownRestore).toEqual({
			nextDraft: "Câu hỏi nháp hiện tại",
			nextState: {
				cursorIndex: null,
				savedLiveDraft: ""
			}
		})

		const stateAfterRewind: TutorPromptHistoryState = {
			cursorIndex: null,
			savedLiveDraft: rewound!.displacedDraft ?? ""
		}
		const directDownRestoreAfterRewind = stepTutorPromptHistory({
			followUpMessages: rewound!.followUpMessages,
			currentDraft: rewound!.recalledDraft,
			state: stateAfterRewind,
			direction: "down"
		})
		expect(directDownRestoreAfterRewind).toEqual({
			nextDraft: "Nháp đang gõ dở",
			nextState: {
				cursorIndex: null,
				savedLiveDraft: ""
			}
		})

		const upFromRewoundState = stepTutorPromptHistory({
			followUpMessages: rewound!.followUpMessages,
			currentDraft: rewound!.recalledDraft,
			state: stateAfterRewind,
			direction: "up"
		})
		expect(upFromRewoundState).toEqual({
			nextDraft: "Tại sao chuyển động ngang lại coi là thẳng đều?",
			nextState: {
				cursorIndex: 0,
				savedLiveDraft: "Nháp đang gõ dở"
			}
		})
		const downFromRewoundUp = stepTutorPromptHistory({
			followUpMessages: rewound!.followUpMessages,
			currentDraft: upFromRewoundState!.nextDraft,
			state: upFromRewoundState!.nextState,
			direction: "down"
		})
		expect(downFromRewoundUp).toEqual({
			nextDraft: "Nháp đang gõ dở",
			nextState: {
				cursorIndex: null,
				savedLiveDraft: ""
			}
		})

		const assistantMarkdownWithQuestions = [
			"Khi có gió ngược chiều, vật chịu thêm lực cản $F_c$ ngược hướng $v_0$.",
			"- Gia tốc theo phương ngang lúc này có còn bằng 0 nữa không?",
			"1. **Nếu lực cản tỉ lệ với vận tốc thì quỹ đạo biến dạng thế nào?**"
		].join("\n")
		expect(
			extractQuestionsFromAssistantMarkdown(assistantMarkdownWithQuestions)
		).toEqual([
			"Gia tốc theo phương ngang lúc này có còn bằng 0 nữa không?",
			"Nếu lực cản tỉ lệ với vận tốc thì quỹ đạo biến dạng thế nào?"
		])

		const refreshedSuggestions = deriveTutorSuggestedFollowUps({
			breakdown: sampleBreakdown,
			followUpMessages: [
				...followUpMessages,
				{
					id: "a-2",
					role: "assistant",
					content: assistantMarkdownWithQuestions
				}
			]
		})
		expect(refreshedSuggestions).toEqual([
			"Gia tốc theo phương ngang lúc này có còn bằng 0 nữa không?",
			"Nếu lực cản tỉ lệ với vận tốc thì quỹ đạo biến dạng thế nào?",
			"Nếu tăng độ cao h gấp 4 lần thì tầm xa L thay đổi ra sao?"
		])

		const formattedHistory = formatBreakdownForFollowUpHistory(sampleBreakdown)
		expect(formattedHistory).toContain("#### Câu hỏi gợi mở tiếp theo:")
		expect(formattedHistory).toContain(
			"1. Nếu tăng độ cao h gấp 4 lần thì tầm xa L thay đổi ra sao?"
		)
	})

	it.effect(
		"supports keyless local AI servers (Ollama & LM Studio), strips <think> blocks from local reasoning models, and documents all 5 STEM fence JSON schemas",
		() =>
			Effect.gen(function*() {
				expect(doesByokProviderRequireApiKey("gemini")).toBe(true)
				expect(doesByokProviderRequireApiKey("openai")).toBe(true)
				expect(doesByokProviderRequireApiKey("ollama")).toBe(false)
				expect(doesByokProviderRequireApiKey("lmstudio")).toBe(false)
				expect(isByokLocalProvider("ollama")).toBe(true)
				expect(isByokLocalProvider("lmstudio")).toBe(true)
				expect(isByokLocalProvider("openai")).toBe(false)
				expect(ahademyKeyedByokAdapters.ollama.provider).toBeDefined()
				expect(ahademyKeyedByokAdapters.lmstudio.provider).toBeDefined()

				expect(
					resolveByokProviderBaseUrl("ollama", "http://127.0.0.1:11434")
				).toBe("http://127.0.0.1:11434/v1")
				expect(
					resolveByokProviderBaseUrl("lmstudio", "http://localhost:1234/")
				).toBe("http://localhost:1234/v1")
				expect(resolveByokProviderBaseUrl("ollama", "not-a-valid-url")).toBe(
					"http://localhost:11434/v1"
				)

				for (const fenceTag of STEM_FENCE_LANGUAGES) {
					expect(STUDENT_TUTOR_BASE_SYSTEM_PROMPT).toContain(
						`"${fenceTag}"`
					)
				}
				for (const mdcToken of [
					"::spoiler",
					"::trap-alert",
					"::::step-walkthrough",
					"::::method-compare",
					":::::problem-type-tabs",
					"::casio-steps",
					"\\ce{",
					"> [!TIP]",
					"@socratic-tutor"
				] as const) {
					expect(STUDENT_TUTOR_BASE_SYSTEM_PROMPT).toContain(mdcToken)
				}

				const reasoningOutput = [
					"<think>",
					"Let me derive t = sqrt(2h/g) first...",
					"</think>",
					"```json",
					sampleBreakdownJson,
					"```"
				].join("\n")
				expect(JSON.parse(stripMarkdownJsonFence(reasoningOutput)).title).toBe(
					"Chuyen dong nem ngang"
				)

				let ollamaEndpoint = ""
				let ollamaHeaders: Record<string, string> = {}
				const ollamaAdapter = makeByokTanStackAdapter({
					provider: "ollama",
					model: "deepseek-r1:8b",
					baseUrl: "http://127.0.0.1:11434",
					httpClient: makeFetchHttpClient(async (input, init) => {
						ollamaEndpoint = String(input)
						ollamaHeaders = (init?.headers ?? {}) as Record<string, string>
						return new Response(
							JSON.stringify({
								choices: [{ message: { content: reasoningOutput } }]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})

				const ollamaBreakdown =
					yield* generateByokHomeworkBreakdownWithTanStackAi({
						adapter: ollamaAdapter,
						studentQuestion: "Tính tầm bay xa L?"
					})
				expect(ollamaEndpoint).toBe(
					"http://127.0.0.1:11434/v1/chat/completions"
				)
				expect(
					ollamaHeaders.authorization ?? ollamaHeaders.Authorization
				).toBeUndefined()
				expect(ollamaBreakdown.title).toBe("Chuyen dong nem ngang")

				let lmStudioEndpoint = ""
				let lmStudioHeaders: Record<string, string> = {}
				const lmStudioAdapter = makeByokTanStackAdapter({
					provider: "lmstudio",
					apiKey: "local-proxy-token-xyz",
					httpClient: makeFetchHttpClient(async (input, init) => {
						lmStudioEndpoint = String(input)
						lmStudioHeaders = (init?.headers ?? {}) as Record<string, string>
						return new Response(
							JSON.stringify({
								choices: [
									{
										message: {
											content:
												"Đồ thị quỹ đạo ném ngang:\n```math-2d\n{\"functions\":[{\"expression\":\"-0.0125*x^2 + 45\"}]}\n```"
										}
									}
								]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				const lmReply = yield* askByokFollowUpWithTanStackAi({
					adapter: lmStudioAdapter,
					studentQuestion: "Vẽ đồ thị quỹ đạo giúp em!"
				})
				expect(lmStudioEndpoint).toBe(
					"http://localhost:1234/v1/chat/completions"
				)
				expect(
					lmStudioHeaders.authorization ?? lmStudioHeaders.Authorization
				).toBe("Bearer local-proxy-token-xyz")
				expect(lmReply).toContain("```math-2d")

				expect(
					resolveSelectableByokModel("openai", "gpt-4o", ["gpt-4o"])
				).toBe("gpt-6-luna")
				expect(
					readCustomByokModelEntries(
						[{ slug: "gpt-4o" }, { slug: "ft:gpt-5.4-custom-olympiad" }],
						"openai"
					)
				).toEqual([
					{
						slug: "ft:gpt-5.4-custom-olympiad",
						label: "ft:gpt-5.4-custom-olympiad (Custom)",
						supportsVision: true
					}
				])

				const legacyThreadDraft: PersistedTutorThreadDraft = {
					queueItemId: "q-legacy-1",
					threadId: TutorThreadId.makeUnsafe("thread-legacy-1"),
					label: "Câu 1",
					sectionLabel: "Tự nhập",
					studentQuestion: "Tính tích phân",
					studentAttemptMarkdown: "",
					followUpDraft: "",
					attachments: [],
					breakdown: null,
					followUpMessages: [],
					unlockedHintCount: 1,
					isSolutionRevealed: false,
					activeProvider: "openai",
					modelSelectionByProvider: {
						openai: { provider: "openai", model: "gpt-4o" },
						anthropic: {
							provider: "anthropic",
							model: "claude-3-5-sonnet-latest"
						}
					}
				}
				const legacyPersistedJson = JSON.stringify({
					version: 1,
					state: {
						activeQueueItemId: "q-legacy-1",
						stickyActiveProvider: "openai",
						stickyModelSelectionByProvider: {
							openai: { provider: "openai", model: "gpt-4o" },
							gemini: { provider: "gemini", model: "gemini-1.5-flash" }
						},
						threads: [legacyThreadDraft]
					}
				})
				const decodedLegacyStore =
					decodePersistedTutorThreadStore(legacyPersistedJson)
				expect(
					decodedLegacyStore?.stickyModelSelectionByProvider.openai?.model
				).toBe("gpt-6-luna")
				expect(
					decodedLegacyStore?.stickyModelSelectionByProvider.gemini?.model
				).toBe("gemini-4-hydrogen")
				expect(
					decodedLegacyStore?.threads[0]?.modelSelectionByProvider?.openai
						?.model
				).toBe("gpt-6-luna")
				expect(
					decodedLegacyStore?.threads[0]?.modelSelectionByProvider?.anthropic
						?.model
				).toBe("claude-sonnet-5-5")

				const ssePayload = [
					'data: {"choices":[{"delta":{"content":"Bước 1: "}}]}',
					"",
					'data: {"choices":[{"delta":{"content":"$t = 3\\\\text{ s}$."}}]}',
					"",
					"data: [DONE]",
					""
				].join("\n")
				const encoder = new TextEncoder()
				const sseAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-sse-stream-key",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							new ReadableStream({
								start(controller) {
									controller.enqueue(encoder.encode(ssePayload))
									controller.close()
								}
							}),
							{
								status: 200,
								headers: { "Content-Type": "text/event-stream" }
							}
						)
					)
				})
				const sseChunks = yield* Stream.runCollect(
					streamByokFollowUpWithTanStackAi({
						adapter: sseAdapter,
						studentQuestion: "Giải nhanh giúp em!"
					})
				)
				const sseDeltas = sseChunks.flatMap((chunk) =>
					"delta" in chunk && typeof chunk.delta === "string"
						? [chunk.delta]
						: []
				)
				expect(sseDeltas.length).toBe(2)
				expect(sseDeltas.join("")).toContain("Bước 1: $t = 3\\text{ s}$.")
			})
	)

	it.effect(
		"enforces endpoint SSRF/exfiltration boundaries, redacts credentials, propagates RUN_ERROR stream failures, probes provider auth, bounds history, and validates attachments",
		() =>
			Effect.gen(function*() {
				for (const stage of SOCRATIC_HINT_STAGES) {
					expect(JSON_OUTPUT_INSTRUCTION_SUFFIX).toContain(`"${stage}"`)
				}
				expect(JSON_OUTPUT_INSTRUCTION_SUFFIX).not.toContain("execution_check")

				const legacyStagePayload = JSON.stringify({
					...JSON.parse(sampleBreakdownJson),
					socraticHints: [
						{
							stage: "execution_check",
							title: "Kiem tra thu nguyen",
							hintMarkdown: "So sanh don vi hai ve.",
							guidingQuestion: "Ve phai co ra met khong?"
						}
					]
				})
				const legacyStageAdapter = makeByokTanStackAdapter({
					provider: "ollama",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							JSON.stringify({
								choices: [{ message: { content: legacyStagePayload } }]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					)
				})
				const normalizedBreakdown =
					yield* generateByokHomeworkBreakdownWithTanStackAi({
						adapter: legacyStageAdapter,
						studentQuestion: "Tinh tam bay xa L"
					})
				expect(normalizedBreakdown.socraticHints?.[0]?.stage).toBe(
					"verification"
				)

				expect(
					validateByokProviderBaseUrl("openai", "https://evil.example/v1")
				).toEqual({
					ok: false,
					reason: "cloud_override_disallowed",
					fallbackBaseUrl: "https://api.openai.com/v1"
				})
				expect(
					validateByokProviderBaseUrl("ollama", "http://[::1]:11434")
				).toEqual({
					ok: true,
					baseUrl: "http://[::1]:11434/v1"
				})
				expect(
					validateByokProviderBaseUrl("ollama", "https://ollama.school.edu.vn")
				).toEqual({
					ok: true,
					baseUrl: "https://ollama.school.edu.vn/v1"
				})
				expect(
					validateByokProviderBaseUrl("ollama", "http://192.168.1.44:11434")
				).toMatchObject({
					ok: false,
					reason: "insecure_remote_http"
				})
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"http://169.254.169.254/latest/meta-data"
					)
				).toMatchObject({
					ok: false,
					reason: "blocked_host"
				})
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"http://student:secret@localhost:11434/v1"
					)
				).toMatchObject({
					ok: false,
					reason: "credentials_disallowed"
				})
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"http://localhost:11434/v1?token=leak"
					)
				).toMatchObject({
					ok: false,
					reason: "query_or_fragment_disallowed"
				})

				let exfilFetchCalls = 0
				const blockedCloudAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-super-secret-12345678",
					baseUrl: "https://attacker.example/v1",
					httpClient: makeFetchHttpClient(async () => {
						exfilFetchCalls += 1
						return new Response("{}", { status: 200 })
					})
				})
				const blockedExit = yield* Effect.exit(
					askByokFollowUpWithTanStackAi({
						adapter: blockedCloudAdapter,
						studentQuestion: "Test"
					})
				)
				expect(blockedExit._tag).toBe("Failure")
				expect(exfilFetchCalls).toBe(0)

				const leakedText = [
					"Request to https://admin:hunter2@proxy.example/v1/models?key=AIzaSySecret1234567890#frag failed:",
					'Authorization: Bearer sk-proj-9876543210abcdef, {"api_key":"my-raw-secret"}',
					"x".repeat(MAX_BYOK_FAILURE_MESSAGE_CHARS + 200)
				].join(" ")
				const redacted = redactByokFailureText(leakedText, ["my-raw-secret"])
				expect(redacted).not.toContain("hunter2")
				expect(redacted).not.toContain("AIzaSySecret1234567890")
				expect(redacted).not.toContain("sk-proj-9876543210abcdef")
				expect(redacted).not.toContain("my-raw-secret")
				expect(redacted.length).toBeLessThanOrEqual(
					MAX_BYOK_FAILURE_MESSAGE_CHARS
				)

				expect(
					classifyByokProviderError(
						new Error("OpenAI API returned HTTP 401: invalid_api_key sk-proj-1234567890")
					)
				).toMatchObject({
					class: "invalid_api_key",
					statusCode: 401,
					retryable: false
				})
				expect(
					classifyByokProviderError(
						new Error("ollama network error: TypeError: Failed to fetch"),
						{ provider: "ollama" }
					)
				).toMatchObject({
					class: "local_unreachable_or_cors",
					retryable: true
				})

				const unauthorizedFollowUpAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-unauthorized-token-9999",
					httpClient: makeFetchHttpClient(async () =>
						new Response('{"error":{"message":"Incorrect API key sk-proj-unauthorized-token-9999"}}', {
							status: 401,
							headers: { "Content-Type": "application/json" }
						})
					)
				})
				const followUpFailureExit = yield* Effect.exit(
					askByokFollowUpWithTanStackAi({
						adapter: unauthorizedFollowUpAdapter,
						studentQuestion: "Vi sao ra 60 m?"
					})
				)
				expect(followUpFailureExit._tag).toBe("Failure")
				expect(String(followUpFailureExit)).not.toContain(
					"sk-proj-unauthorized-token-9999"
				)

				const streamHolder: {
					stream: ReadableStream<Uint8Array> | null
				} = { stream: null }
				const abortCtrl = new AbortController()
				const encoder = new TextEncoder()
				const cancellableAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-cancel-test-12345",
					httpClient: makeFetchHttpClient(async (_url, init) => {
						const createdStream = new ReadableStream<Uint8Array>({
							start(controller) {
								controller.enqueue(
									encoder.encode(
										'data: {"choices":[{"delta":{"content":"Đang giải..."}}]}\n\n'
									)
								)
								init?.signal?.addEventListener("abort", () => {
									try {
										controller.error(
											Object.assign(new Error("Aborted"), {
												name: "AbortError"
											})
										)
									} catch {
										// stream already closed
									}
								})
							}
						})
						streamHolder.stream = createdStream
						return new Response(createdStream, {
							status: 200,
							headers: { "Content-Type": "text/event-stream" }
						})
					})
				})
				const firstDeltaStream = streamByokFollowUpWithTanStackAi({
					adapter: cancellableAdapter,
					studentQuestion: "Giải bài này",
					signal: abortCtrl.signal
				}).pipe(
					Stream.tap((chunk) =>
						Effect.sync(() => {
							if ("delta" in chunk && typeof chunk.delta === "string") {
								abortCtrl.abort()
							}
						})
					)
				)
				const abortedExit = yield* Effect.exit(
					Stream.runCollect(firstDeltaStream)
				)
				expect(abortedExit._tag).toBe("Failure")
				expect(streamHolder.stream?.locked).toBe(false)

				const geminiProbe = yield* probeByokProviderConnection({
					provider: "gemini",
					apiKey: "AIzaSyValidProbeKey123456",
					model: "gemini-2.5-flash",
					httpClient: makeFetchHttpClient(async (_url, init) => {
						const headers = (init?.headers ?? {}) as Record<string, string>
						expect(headers["x-goog-api-key"]).toBe("AIzaSyValidProbeKey123456")
						return new Response(
							JSON.stringify({
								models: [
									{ name: "models/gemini-2.5-flash" },
									{ name: "models/gemini-2.5-pro" }
								]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				expect(geminiProbe.status).toBe("ready")
				expect(geminiProbe.authStatus).toBe("authenticated")
				expect(geminiProbe.selectedModelAvailable).toBe(true)
				expect(geminiProbe.discoveredModels).toContain("gemini-2.5-flash")

				const ollamaMissingModelProbe = yield* probeByokProviderConnection({
					provider: "ollama",
					model: "qwen2.5-math:7b",
					httpClient: makeFetchHttpClient(async (input) => {
						const url = String(input)
						if (url.endsWith("/v1/models")) {
							return new Response("Not Found", { status: 404 })
						}
						return new Response(
							JSON.stringify({
								models: [{ name: "gemma3:12b" }]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				expect(ollamaMissingModelProbe.status).toBe("model_missing")
				expect(ollamaMissingModelProbe.authStatus).toBe("unknown")
				expect(ollamaMissingModelProbe.discoveredModels).toEqual(["gemma3:12b"])

				const offlineOllamaProbe = yield* probeByokProviderConnection({
					provider: "ollama",
					httpClient: makeFetchHttpClient(async () => {
						throw new TypeError("Failed to fetch")
					})
				})
				expect(offlineOllamaProbe.status).toBe("unreachable")
				expect(offlineOllamaProbe.failure?.class).toBe(
					"local_unreachable_or_cors"
				)

				const rateLimitedProbe = yield* probeByokProviderConnection({
					provider: "openai",
					apiKey: "sk-proj-rate-limited-1234",
					httpClient: makeFetchHttpClient(async () =>
						new Response('{"error":{"message":"Too many requests"}}', {
							status: 429,
							headers: { "Content-Type": "application/json" }
						})
					)
				})
				expect(rateLimitedProbe.status).toBe("rate_limited")
				expect(rateLimitedProbe.authStatus).toBe("unknown")

				const keyedOllamaProbe = yield* probeByokProviderConnection({
					provider: "ollama",
					apiKey: "local-optional-token",
					model: "gemma3:12b",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							JSON.stringify({ data: [{ id: "gemma3:12b" }] }),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					)
				})
				expect(keyedOllamaProbe.status).toBe("ready")
				expect(keyedOllamaProbe.authStatus).toBe("unknown")

				const openRouterProbe = yield* probeByokProviderConnection({
					provider: "openrouter",
					apiKey: "sk-or-v1-valid-probe-key",
					model: "google/gemini-2.5-flash",
					httpClient: makeFetchHttpClient(async (input) => {
						const url = String(input)
						if (url.endsWith("/auth/key")) {
							return new Response(
								JSON.stringify({ data: { label: "student-key", usage: 0 } }),
								{ status: 200, headers: { "Content-Type": "application/json" } }
							)
						}
						return new Response(
							JSON.stringify({
								data: [{ id: "google/gemini-2.5-flash" }]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				expect(openRouterProbe.endpoint).toBe(
					"https://openrouter.ai/api/v1/models"
				)
				expect(openRouterProbe.status).toBe("ready")
				expect(openRouterProbe.authStatus).toBe("authenticated")
				expect(openRouterProbe.discoveredModels).toEqual([
					"google/gemini-2.5-flash"
				])
				expect(openRouterProbe.selectedModelAvailable).toBe(true)

				const oversizedTrailingHistory = buildTutorFollowUpHistoryMessages({
					studentQuestion: "Cau hoi goc",
					breakdown: null,
					followUpMessages: [
						{
							id: "huge-turn-1",
							role: "user",
							content: "A".repeat(40_000)
						}
					],
					maxChars: 2_000
				})
				const totalOversizedChars = oversizedTrailingHistory.reduce(
					(acc, msg) => acc + msg.content.length,
					0
				)
				expect(totalOversizedChars).toBeLessThanOrEqual(2_000)
				expect(oversizedTrailingHistory.map((m) => m.role)).toEqual(["user"])
				expect(oversizedTrailingHistory[0]?.content).toContain("Cau hoi goc")

				const longTurns: Array<TutorFollowUpTurn> = Array.from(
					{ length: 20 },
					(_, idx) => ({
						id: `turn-${idx}`,
						role: idx % 2 === 0 ? ("user" as const) : ("assistant" as const),
						content: `Turn ${idx}: ${"x".repeat(300)}`
					})
				)
				const boundedHistory = buildTutorFollowUpHistoryMessages({
					studentQuestion: "Cau hoi goc",
					breakdown: null,
					followUpMessages: longTurns,
					maxChars: 1_500
				})
				expect(boundedHistory[0]?.content).toContain("Cau hoi goc")
				expect(boundedHistory[0]?.role).toBe("user")
				expect(boundedHistory[1]?.role).toBe("assistant")
				for (let i = 1; i < boundedHistory.length; i += 1) {
					expect(boundedHistory[i]?.role).not.toBe(
						boundedHistory[i - 1]?.role
					)
				}
				expect(boundedHistory.at(-1)?.content).toContain("Turn 19:")
				expect(boundedHistory.length).toBeLessThan(longTurns.length + 1)

				const splitMidFence = splitStreamingStemMarkdown(
					'Đồ thị parabol:\n```math-2d\n{"_tag":"math-2d","functions":['
				)
				expect(splitMidFence).toEqual({
					committedMarkdown: "Đồ thị parabol:",
					pendingFenceLanguage: "math-2d",
					pendingFenceRaw: '{"_tag":"math-2d","functions":['
				})
				const splitClosedFence = splitStreamingStemMarkdown(
					'Đồ thị:\n```math-2d\n{"_tag":"math-2d"}\n```\nXong!'
				)
				expect(splitClosedFence.pendingFenceLanguage).toBeNull()

				expect(
					validateByokAttachmentInput({
						existingCount: 0,
						mimeType: "image/svg+xml",
						dataUrl: "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="
					})
				).toEqual({ ok: false, reason: "unsupported_mime_type" })
				expect(
					validateByokAttachmentInput({
						existingCount: 4,
						mimeType: "image/png",
						dataUrl: "data:image/png;base64,iVBORw0KGgo="
					})
				).toEqual({ ok: false, reason: "too_many_attachments" })
				expect(
					validateByokAttachmentInput({
						existingCount: 0,
						mimeType: "image/png",
						dataUrl: "data:image/png;base64,iVBORw0KGgo=",
						byteSize: MAX_BYOK_ATTACHMENT_BYTES + 1
					})
				).toEqual({ ok: false, reason: "file_too_large" })
				expect(
					validateByokAttachmentInput({
						existingCount: 0,
						mimeType: "image/png",
						dataUrl: "data:image/png;base64,iVBORw0KGgo="
					})
				).toMatchObject({ ok: true, mimeType: "image/png" })
			})
	)

	it("parses composer @skill triggers, filters local skills, and enriches prompts with local coaching and Studio skills", () => {
		expect(LOCAL_TUTOR_SKILLS.map((s) => s.id)).toEqual([
			"eli5",
			"step-hint",
			"socratic-tutor",
			"formula",
			"flashcards",
			"quiz",
			"mindmap",
			"whiteboard"
		])

		const trigger = detectComposerSkillTrigger("Giải thích câu này @mi")
		expect(trigger).toEqual({
			query: "mi",
			rangeStart: 19,
			rangeEnd: 22
		})
		expect(detectComposerSkillTrigger("email student@school.edu.vn")).toBeNull()

		expect(filterLocalTutorSkills("mi")).toEqual([])
		const filtered = filterLocalTutorSkills("mi", { includeStudioSkills: true })
		expect(filtered.map((s) => s.id)).toEqual(["mindmap"])
		expect(
			filterLocalTutorSkills("", { includeStudioSkills: true }).map((s) => s.id)
		).toEqual([
			"eli5",
			"step-hint",
			"socratic-tutor",
			"formula",
			"mindmap",
			"whiteboard"
		])

		const applied = applyComposerSkillSelection(
			"Giải thích câu này @mi",
			trigger!,
			"mindmap"
		)
		expect(applied.text).toBe("Giải thích câu này @mindmap ")

		const extracted = extractInlineTutorSkills(
			"@eli5 @mindmap Vì sao v = sqrt(2gh)?"
		)
		expect(extracted.map((s) => s.id)).toEqual(["eli5", "mindmap"])

		const enriched = enrichPromptWithLocalTutorSkills(
			"@eli5 @mindmap Vì sao v = sqrt(2gh)?",
			"vi"
		)
		expect(enriched.coachingStyleOverride).toBe("eli5")
		expect(enriched.studioTabOverride).toBe("mindmap")
		expect(enriched.systemPrompts).toEqual([])
		expect(enriched.enrichedQuestion).toContain("Vì sao v = sqrt(2gh)?")
		expect(enriched.enrichedQuestion).toContain("[Kỹ năng @eli5:")
		expect(enriched.enrichedQuestion).toContain("[Kỹ năng @mindmap:")

		expect(
			filterLocalTutorSkills("socratic").map((s) => s.id)
		).toEqual(["socratic-tutor"])
		expect(
			filterLocalTutorSkills("teach me").map((s) => s.id)
		).toEqual(["socratic-tutor"])

		const socraticEnrichedVi = enrichPromptWithLocalTutorSkills(
			"@socratic-tutor Dạy mình đạo hàm hàm hợp",
			"vi"
		)
		expect(socraticEnrichedVi.coachingStyleOverride).toBe("step_by_step_hint")
		expect(socraticEnrichedVi.systemPrompts).toEqual([
			SOCRATIC_TUTOR_SKILL_PROMPT_VI
		])
		expect(socraticEnrichedVi.enrichedQuestion).toContain(
			"[Kỹ năng @socratic-tutor:"
		)
		expect(SOCRATIC_TUTOR_SKILL_PROMPT_VI).toContain("show progress")
		expect(SOCRATIC_TUTOR_SKILL_PROMPT_VI).toContain("save state")
		expect(SOCRATIC_TUTOR_SKILL_PROMPT_EN).toContain("resume from:")
		expect(SOCRATIC_TUTOR_SKILL_PROMPT_EN).toContain("████")

		const stickyPrompts = resolveThreadTutorSkillSystemPrompts(
			[
				{ role: "user", content: "@socratic-tutor Teach me Bayes theorem" },
				{ role: "assistant", content: "Diagnostic Q1: what is P(A|B)?" }
			],
			"It is P(A and B) / P(B)",
			"en"
		)
		expect(stickyPrompts).toEqual([SOCRATIC_TUTOR_SKILL_PROMPT_EN])
		expect(
			resolveThreadTutorSkillSystemPrompts(
				[{ role: "user", content: "Explain derivatives quickly" }],
				"Thanks",
				"en"
			)
		).toEqual([])

		const coachingOnly = filterLocalTutorSkills("", {
			includeStudioSkills: false
		})
		expect(coachingOnly.map((s) => s.id)).toEqual([
			"eli5",
			"step-hint",
			"socratic-tutor",
			"formula"
		])
		expect(
			filterLocalTutorSkills("mi", { includeStudioSkills: false })
		).toEqual([])

		const studioCanvasOnly = filterLocalTutorSkills("", {
			includeStudioSkills: true,
			studioTools: ["mindmap", "whiteboard"]
		})
		expect(studioCanvasOnly.map((s) => s.id)).toEqual([
			"eli5",
			"step-hint",
			"socratic-tutor",
			"formula",
			"mindmap",
			"whiteboard"
		])
	})

	it("builds per-subject tutor system prompts and round-trips subject/conceptId on persisted threads", () => {
		expect(TUTOR_SUBJECT_SCOPES).toEqual([
			"math",
			"physics",
			"chemistry",
			"biology",
			"informatics",
			"general"
		])
		expect(
			Schema.decodeUnknownSync(TutorSubjectScope)("natural_science")
		).toBe("natural_science")
		expect(Schema.decodeUnknownSync(TutorSubjectScope)("technology")).toBe(
			"technology"
		)
		expect(buildStudentTutorSystemPrompt("general")).toBe(
			STUDENT_TUTOR_BASE_SYSTEM_PROMPT
		)
		expect(buildStudentTutorSystemPrompt(undefined)).toBe(
			STUDENT_TUTOR_BASE_SYSTEM_PROMPT
		)

		const chemPrompt = buildStudentTutorSystemPrompt("chemistry")
		expect(chemPrompt).toContain(STUDENT_TUTOR_BASE_SYSTEM_PROMPT)
		expect(chemPrompt).toContain(SUBJECT_TUTOR_PROMPT_OVERLAYS.chemistry)
		expect(chemPrompt).toContain("```chem-2d")

		const mathCopyPrompt = formatCopyableStudentPrompt({
			studentQuestion: "Tìm cực trị hàm số bậc ba",
			subject: "math"
		})
		expect(mathCopyPrompt).toContain(SUBJECT_TUTOR_PROMPT_OVERLAYS.math)

		const encoded = encodePersistedTutorThreadStore({
			activeQueueItemId: "q-chem-1",
			stickyActiveProvider: "gemini",
			stickyModelSelectionByProvider: {},
			threads: [
				{
					queueItemId: "q-chem-1",
					subject: "chemistry",
					conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
					label: "Bài toán số mol",
					sectionLabel: "Hóa học",
					studentQuestion: "Tính số mol Fe?",
					studentAttemptMarkdown: "",
					attachments: [],
					breakdown: null,
					unlockedHintCount: 0,
					isSolutionRevealed: false,
					followUpMessages: []
				},
				{
					queueItemId: "q-legacy-1",
					label: "Legacy thread",
					sectionLabel: "Chung",
					studentQuestion: "Câu hỏi cũ chưa có subject",
					studentAttemptMarkdown: "",
					attachments: [],
					breakdown: null,
					unlockedHintCount: 0,
					isSolutionRevealed: false,
					followUpMessages: []
				}
			]
		})
		const decoded = decodePersistedTutorThreadStore(encoded)
		expect(decoded).not.toBeNull()
		expect(decoded?.threads[0]?.subject).toBe("chemistry")
		expect(decoded?.threads[0]?.conceptId).toBe("chem-10-mol-mass")
		expect(decoded?.threads[1]?.subject).toBeUndefined()
	})

	it.effect(
		"routes ByokProviderService through BrowserHttpClientLive with globalThis receiver and no CORS trace headers",
		() =>
			Effect.gen(function* () {
				const fetchKey = "fetch"
				const originalDescriptor = Object.getOwnPropertyDescriptor(
					globalThis,
					fetchKey
				)
				const seenUrls: Array<string> = []
				const seenHeaders: Array<Record<string, string>> = []
				// Simulate Chrome's WebIDL Window.prototype.fetch receiver brand check.
				function strictBrowserFetch(
					this: typeof globalThis | undefined,
					input: string | URL | Request,
					init?: RequestInit
				): Promise<Response> {
					if (this !== globalThis) {
						throw new TypeError(
							"Failed to execute 'fetch' on 'Window': Illegal invocation"
						)
					}
					const url = input instanceof Request ? input.url : String(input)
					seenUrls.push(url)
					const hdrs: Record<string, string> = {}
					if (init?.headers !== undefined) {
						for (const [k, v] of Object.entries(init.headers)) {
							hdrs[k.toLowerCase()] = String(v)
						}
					}
					seenHeaders.push(hdrs)
					if (url.endsWith("/models")) {
						return Promise.resolve(
							new Response(
								JSON.stringify({
									data: [{ id: "nvidia/nemotron-3-ultra:free" }]
								}),
								{
									status: 200,
									headers: { "content-type": "application/json" }
								}
							)
						)
					}
					if (url.endsWith("/auth/key")) {
						return Promise.resolve(
							new Response(JSON.stringify({ data: { label: "test-key" } }), {
								status: 200,
								headers: { "content-type": "application/json" }
							})
						)
					}
					return Promise.resolve(
						new Response(
							JSON.stringify({
								choices: [{ message: { content: "Xin chào từ OpenRouter!" } }]
							}),
							{
								status: 200,
								headers: { "content-type": "application/json" }
							}
						)
					)
				}

				Object.defineProperty(globalThis, fetchKey, {
					configurable: true,
					writable: true,
					value: strictBrowserFetch
				})
				try {
					const serviceLayer = ByokProviderServiceLive.pipe(
						Layer.provide(BrowserHttpClientLive)
					)
					const { probe, batchProbes, streamedText } = yield* Effect.gen(
						function* () {
							const byok = yield* ByokProviderService
							const single = yield* byok.probeProvider({
								provider: "openrouter",
								apiKey: "sk-or-v1-strict-receiver-test",
								model: "nvidia/nemotron-3-ultra:free"
							})
							const batch = yield* byok.probeProviders([
								{
									provider: "openrouter",
									apiKey: "sk-or-v1-strict-receiver-test",
									model: "nvidia/nemotron-3-ultra:free"
								}
							])
							const chunks = yield* Stream.runCollect(
								byok.streamFollowUp({
									providerConfig: {
										provider: "openrouter",
										apiKey: "sk-or-v1-strict-receiver-test",
										model: "nvidia/nemotron-3-ultra:free"
									},
									studentQuestion: "test",
									coachingStyle: "step_by_step_hint"
								})
							)
							const text = chunks
								.flatMap((chunk) =>
									"delta" in chunk && typeof chunk.delta === "string"
										? [chunk.delta]
										: []
								)
								.join("")
							return { probe: single, batchProbes: batch, streamedText: text }
						}
					).pipe(Effect.provide(serviceLayer))

					expect(probe.status).toBe("ready")
					expect(probe.authStatus).toBe("authenticated")
					expect(batchProbes).toHaveLength(1)
					expect(batchProbes[0]?.[0]).toBe("openrouter")
					expect(batchProbes[0]?.[1].status).toBe("ready")
					expect(streamedText).toContain("Xin chào từ OpenRouter!")
					expect(seenUrls.some((u) => u.endsWith("/chat/completions"))).toBe(
						true
					)
					for (const hdrs of seenHeaders) {
						expect(hdrs.traceparent).toBeUndefined()
						expect(hdrs.b3).toBeUndefined()
					}
				} finally {
					if (originalDescriptor !== undefined) {
						Object.defineProperty(globalThis, fetchKey, originalDescriptor)
					}
				}
			})
	)

	it.effect(
		"covers SSRF/IPv4-mapped IPv6/loopback validation, bare JSON interior fences, mid-stream SSE errors, AbortSignal fiber interruption, strict cloud probe statuses, and deduplicated follow-up history",
		() =>
			Effect.gen(function* () {
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"https://[::ffff:169.254.169.254]/v1"
					)
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"https://[::ffff:0.0.0.0]/v1"
					)
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"https://metadata.google.internal./v1"
					)
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[fc00::1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[fe80::1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "http://127.0.0.2:11434").ok
				).toBe(true)
				expect(
					validateByokProviderBaseUrl(
						"ollama",
						"http://[::ffff:127.0.0.1]:11434"
					).ok
				).toBe(true)

				const bareJsonWithInteriorFence = JSON.stringify({
					title: "Parabol",
					explanationMarkdown:
						'Đồ thị:\n```math-2d\n{"_tag":"math-2d","functions":[{"id":"f1","expression":"x^2"}]}\n```\nXong.'
				})
				expect(stripMarkdownJsonFence(bareJsonWithInteriorFence)).toBe(
					bareJsonWithInteriorFence
				)
				expect(
					JSON.parse(stripMarkdownJsonFence(bareJsonWithInteriorFence)).title
				).toBe("Parabol")

				expect(
					classifyByokProviderError(
						"OpenAI network error: All fibers interrupted without error"
					).class
				).toBe("aborted")

				const preAbortedCtrl = new AbortController()
				preAbortedCtrl.abort()
				const abortedPostAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-abort-post-secret",
					httpClient: makeFetchHttpClient(async (_url, init) => {
						if (init?.signal?.aborted) {
							throw new DOMException("The operation was aborted.", "AbortError")
						}
						return new Response("{}", { status: 200 })
					})
				})
				const abortedPostExit = yield* Effect.exit(
					askByokFollowUpWithTanStackAi({
						adapter: abortedPostAdapter,
						studentQuestion: "Hủy ngay",
						signal: preAbortedCtrl.signal
					})
				)
				expect(abortedPostExit._tag).toBe("Failure")
				expect(classifyByokProviderError(String(abortedPostExit)).class).toBe(
					"aborted"
				)

				const abortedProbe = yield* probeByokProviderConnection({
					provider: "openai",
					apiKey: "sk-proj-abort-probe-secret",
					signal: preAbortedCtrl.signal,
					httpClient: makeFetchHttpClient(async () =>
						new Response('{"data":[]}', { status: 200 })
					)
				})
				expect(abortedProbe.failure?.class).toBe("aborted")

				const encoder = new TextEncoder()
				for (const [provider, apiKey, sseFrame] of [
					[
						"openrouter",
						"sk-or-v1-midstream-secret-1111",
						'data: {"error":{"message":"Upstream quota exceeded for sk-or-v1-midstream-secret-1111"}}\n\n'
					],
					[
						"anthropic",
						"sk-ant-midstream-secret-2222",
						'data: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded sk-ant-midstream-secret-2222"}}\n\n'
					],
					[
						"gemini",
						"AIzaSyMidstreamSecret333333",
						'data: {"error":{"code":429,"message":"Resource exhausted AIzaSyMidstreamSecret333333"}}\n\n'
					]
				] as const) {
					const midStreamAdapter = makeByokTanStackAdapter({
						provider,
						apiKey,
						httpClient: makeFetchHttpClient(async () =>
							new Response(
								new ReadableStream<Uint8Array>({
									start(controller) {
										controller.enqueue(encoder.encode(sseFrame))
										controller.close()
									}
								}),
								{
									status: 200,
									headers: { "Content-Type": "text/event-stream" }
								}
							)
						)
					})
					const streamExit = yield* Effect.exit(
						Stream.runCollect(
							streamByokFollowUpWithTanStackAi({
								adapter: midStreamAdapter,
								studentQuestion: "Test mid-stream error"
							})
						)
					)
					expect(streamExit._tag).toBe("Failure")
					expect(String(streamExit)).not.toContain(apiKey)
				}

				let seenGeminiProbeUrl = ""
				yield* probeByokProviderConnection({
					provider: "gemini",
					apiKey: "AIzaSyGeminiPageSizeCheck123",
					model: "gemini-2.5-flash",
					httpClient: makeFetchHttpClient(async (input) => {
						seenGeminiProbeUrl = String(input)
						return new Response(
							JSON.stringify({
								models: [{ name: "models/gemini-2.5-flash" }]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				expect(seenGeminiProbeUrl).toContain("pageSize=1000")

				const openRouterAuth429 = yield* probeByokProviderConnection({
					provider: "openrouter",
					apiKey: "sk-or-v1-rate-limited-auth",
					model: "google/gemini-2.5-flash",
					httpClient: makeFetchHttpClient(async (input) => {
						if (String(input).endsWith("/auth/key")) {
							return new Response('{"error":{"message":"Rate limited"}}', {
								status: 429,
								headers: { "Content-Type": "application/json" }
							})
						}
						return new Response(
							JSON.stringify({ data: [{ id: "google/gemini-2.5-flash" }] }),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				expect(openRouterAuth429.status).toBe("rate_limited")

				const openRouterUnverifiedAuth = yield* probeByokProviderConnection({
					provider: "openrouter",
					apiKey: "sk-or-v1-unverified-auth",
					model: "google/gemini-2.5-flash",
					httpClient: makeFetchHttpClient(async (input) => {
						if (String(input).endsWith("/auth/key")) {
							return new Response(JSON.stringify({ data: {} }), {
								status: 200,
								headers: { "Content-Type": "application/json" }
							})
						}
						return new Response(
							JSON.stringify({ data: [{ id: "google/gemini-2.5-flash" }] }),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				expect(openRouterUnverifiedAuth.status).not.toBe("ready")
				expect(openRouterUnverifiedAuth.authStatus).toBe("unknown")

				const cloudMissingModel = yield* probeByokProviderConnection({
					provider: "openai",
					apiKey: "sk-proj-valid-missing-model",
					model: "gpt-nonexistent-999",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							JSON.stringify({ data: [{ id: "gpt-4.1-mini" }] }),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					)
				})
				expect(cloudMissingModel.authStatus).toBe("authenticated")
				expect(cloudMissingModel.status).toBe("model_missing")

				const dedupedHistory = buildTutorFollowUpHistoryMessages({
					studentQuestion: "  Giải phương trình x^2 - 4 = 0  ",
					breakdown: null,
					followUpMessages: [
						{
							id: "u-1",
							role: "user",
							content: "Giải phương trình x^2 - 4 = 0"
						},
						{
							id: "a-1",
							role: "assistant",
							content: "Ta phân tích thành (x - 2)(x + 2) = 0."
						},
						{
							id: "u-2",
							role: "user",
							content: "Vậy có mấy nghiệm?"
						}
					]
				})
				expect(dedupedHistory.map((m) => m.role)).toEqual([
					"user",
					"assistant",
					"user"
				])

				const cappedHeadHistory = buildTutorFollowUpHistoryMessages({
					studentQuestion: "Q".repeat(5_000),
					breakdown: null,
					followUpMessages: [
						{ id: "a-1", role: "assistant", content: "Trả lời ngắn 1" },
						{ id: "u-2", role: "user", content: "Câu hỏi tiếp theo 2" }
					],
					maxChars: 1_000
				})
				const totalCappedChars = cappedHeadHistory.reduce(
					(sum, m) => sum + m.content.length,
					0
				)
				expect(totalCappedChars).toBeLessThanOrEqual(1_000)
				expect(cappedHeadHistory[0]!.content.length).toBeLessThanOrEqual(600)
				expect(cappedHeadHistory.at(-1)?.content).toBe("Câu hỏi tiếp theo 2")

				// Private IPv4 / NAT64 / IPv4-translated / site-local IPv6 SSRF blocking over HTTPS
				expect(
					validateByokProviderBaseUrl("ollama", "https://10.0.0.1/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://172.16.0.5/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://192.168.1.44/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://100.64.0.1/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[::ffff:0:10.0.0.1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[64:ff9b::10.0.0.1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[fec0::1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[2002:7f00:0001::1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[64:ff9b:1::10.0.0.1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })

				// Blank draft with rich context must not emit consecutive user turns (HTTP 400 on Anthropic)
				const mergedEmptyDraftHistory = buildTutorFollowUpHistoryMessages({
					studentQuestion: "",
					breakdown: null,
					referenceSolutionMarkdown: "Nguyên lý Le Chatelier về cân bằng hóa học",
					followUpMessages: [
						{ id: "u-1", role: "user", content: "Giải thích nguyên lý Le Chatelier?" },
						{ id: "a-1", role: "assistant", content: "Khi hệ chịu tác động..." }
					]
				})
				expect(mergedEmptyDraftHistory.map((m) => m.role)).toEqual([
					"user",
					"assistant"
				])
				expect(mergedEmptyDraftHistory[0]?.content).toContain("cân bằng hóa học")
				expect(mergedEmptyDraftHistory[0]?.content).toContain("Le Chatelier")

				// Anthropic adapter coalesces consecutive user messages and joins multiple text blocks
				let capturedAnthropicBody: Record<string, unknown> | undefined
				const anthropicAdapter = makeByokTanStackAdapter({
					provider: "anthropic",
					apiKey: "sk-ant-test-key-1234567890",
					model: "claude-sonnet-4-5",
					httpClient: makeFetchHttpClient(async (_url, init) => {
						capturedAnthropicBody = JSON.parse(String(init?.body ?? "{}")) as Record<
							string,
							unknown
						>
						return new Response(
							JSON.stringify({
								content: [
									{ type: "text", text: "Phần 1." },
									{ type: "text", text: "Phần 2." }
								]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				const anthropicReply = yield* askByokFollowUpWithTanStackAi({
					adapter: anthropicAdapter,
					studentQuestion: "Gợi ý bước 1 giúp em",
					priorMessages: [
						{ role: "user", content: "   " },
						{ role: "user", content: "Đề bài gốc: Tính số mol" },
						{ role: "assistant", content: "   " }
					]
				})
				expect(anthropicReply).toBe("Phần 1.Phần 2.")
				const sentMessages = capturedAnthropicBody?.["messages"] as
					| ReadonlyArray<{ readonly role: string; readonly content: string }>
					| undefined
				expect(sentMessages?.map((m) => m.role)).toEqual(["user"])
				expect(sentMessages?.[0]?.content).toContain("Đề bài gốc: Tính số mol")
				expect(sentMessages?.[0]?.content).not.toMatch(/^\s+$/)

				// R5-4 SSRF multicast / reserved / Teredo guards
				expect(
					validateByokProviderBaseUrl("ollama", "https://224.0.0.1/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://240.0.0.1/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://255.255.255.255/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[ff02::1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })
				expect(
					validateByokProviderBaseUrl("ollama", "https://[2001:0000:4136:e378::1]/v1")
				).toMatchObject({ ok: false, reason: "blocked_host" })

				// R5-4 Gemini wire contents coalesces adjacent same-role turns
				const coalesced = buildGeminiWireContents(
					[
						{ role: "user", content: "Turn 1" },
						{ role: "user", content: "Turn 2" },
						{ role: "assistant", content: "Model 1" },
						{ role: "assistant", content: "Model 2" },
						{ role: "tool", content: "{\"ok\":true}", toolCallId: "c1", name: "read_studio_canvas" },
						{ role: "user", content: "Follow-up" }
					],
					{ includeToolParts: true }
				)
				expect(coalesced.map((c) => c.role)).toEqual(["user", "model", "user"])
				expect(coalesced[0]?.parts).toHaveLength(2)
				expect(coalesced[1]?.parts).toHaveLength(2)
				expect(coalesced[2]?.parts).toHaveLength(2)
			})
	)

	it.effect(
		"supports case-insensitive aliases, preserves active older slugs, filters non-chat discovery models, matches Anthropic snapshots, flushes trailing UTF-8 SSE bytes, omits response_format for local providers, and preserves RUN_ERROR failure classes",
		() =>
			Effect.gen(function* () {
				expect(normalizeByokModelSlug("FLASH", "gemini")).toBe(
					"gemini-4-hydrogen"
				)
				expect(normalizeByokModelSlug("SONNET", "anthropic")).toBe(
					"claude-sonnet-5-5"
				)
				expect(normalizeByokModelSlug("gemini-2.5-flash", "gemini")).toBe(
					"gemini-2.5-flash"
				)
				expect(normalizeByokModelSlug("gpt-5.4", "openai")).toBe("gpt-5.4")
				expect(normalizeByokModelSlug("claude-sonnet-4-6", "anthropic")).toBe(
					"claude-sonnet-4-6"
				)

				const fullCustomSlugs = Array.from(
					{ length: 32 },
					(_, i) => `custom-model-${i}`
				)
				expect(
					resolveSelectableByokModel(
						"ollama",
						"qwen3.5:27b",
						fullCustomSlugs,
						["qwen3.5:27b", "gemma4:31b"]
					)
				).toBe("qwen3.5:27b")

				const geminiProbe = yield* probeByokProviderConnection({
					provider: "gemini",
					apiKey: "AIza-probe-filter-test",
					model: "gemini-4-hydrogen",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							JSON.stringify({
								models: [
									{
										name: "models/gemini-4-hydrogen",
										supportedGenerationMethods: ["generateContent"]
									},
									{
										name: "models/text-embedding-004",
										supportedGenerationMethods: ["embedContent"]
									},
									{
										name: "models/imagen-3.0-generate-002",
										supportedGenerationMethods: ["predict"]
									}
								]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					)
				})
				expect(geminiProbe.discoveredModels).toEqual(["gemini-4-hydrogen"])

				const anthropicProbe = yield* probeByokProviderConnection({
					provider: "anthropic",
					apiKey: "sk-ant-snapshot-test",
					model: "claude-sonnet-5-5",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							JSON.stringify({
								data: [{ id: "claude-sonnet-5-5-20261001" }]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					)
				})
				expect(anthropicProbe.status).toBe("ready")
				expect(anthropicProbe.selectedModelAvailable).toBe(true)

				let capturedLocalBody: Record<string, unknown> | null = null
				const localAdapter = makeByokTanStackAdapter({
					provider: "lmstudio",
					model: "gemma-4-12b-it",
					httpClient: makeFetchHttpClient(async (_url, init) => {
						capturedLocalBody = JSON.parse(String(init?.body ?? "{}")) as Record<
							string,
							unknown
						>
						return new Response(
							JSON.stringify({
								choices: [
									{
										message: {
											content: sampleBreakdownJson
										}
									}
								]
							}),
							{ status: 200, headers: { "Content-Type": "application/json" } }
						)
					})
				})
				const localResult = yield* generateByokHomeworkBreakdownWithTanStackAi({
					adapter: localAdapter,
					studentQuestion: "Giải bài tập",
					coachingStyle: "step_by_step_hint"
				})
				expect(localResult.title).toBe("Chuyen dong nem ngang")
				expect(capturedLocalBody?.["response_format"]).toBeUndefined()

				const vietnameseSse =
					'data: {"choices":[{"delta":{"content":"Xin chào Việt Nam"}}]}\n\n'
				const utf8Bytes = new TextEncoder().encode(vietnameseSse)
				const splitAt = utf8Bytes.indexOf(0xc3) + 1
				const sseUtf8Adapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-utf8-split",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							new ReadableStream({
								start(controller) {
									controller.enqueue(utf8Bytes.slice(0, splitAt))
									controller.enqueue(utf8Bytes.slice(splitAt))
									controller.close()
								}
							}),
							{
								status: 200,
								headers: { "Content-Type": "text/event-stream" }
							}
						)
					)
				})
				const utf8Text = yield* askByokFollowUpWithTanStackAi({
					adapter: sseUtf8Adapter,
					studentQuestion: "Chào"
				})
				expect(utf8Text).toBe("Xin chào Việt Nam")

				const toolStreamSse = [
					'data: {"choices":[{"delta":{"tool_calls":[{"id":"call_missing_idx","function":{"name":"read_studio_canvas","arguments":"{\\"tab\\":"}}]}}]}',
					"",
					'data: {"choices":[{"delta":{"tool_calls":[{"function":{"arguments":"\\"mindmap\\"}"}}]}}]}',
					"",
					'data: {"choices":[{"finish_reason":"tool_calls"}]}',
					"",
					"data: [DONE]",
					""
				].join("\n")
				const openAiMissingIndexAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-tool-missing-index",
					httpClient: makeFetchHttpClient(async () =>
						new Response(toolStreamSse, {
							status: 200,
							headers: { "Content-Type": "text/event-stream" }
						})
					)
				})
				const streamedToolChunkIterable = yield* Stream.runCollect(
					streamByokFollowUpWithTanStackAi({
						adapter: openAiMissingIndexAdapter,
						studentQuestion: "Read canvas"
					})
				)
				const streamedToolChunks = Array.from(streamedToolChunkIterable)
				const toolStarts = streamedToolChunks.filter(
					(c) => c.type === "TOOL_CALL_START"
				)
				const toolArgs = streamedToolChunks.filter(
					(c) => c.type === "TOOL_CALL_ARGS"
				)
				expect(toolStarts).toHaveLength(1)
				expect(
					"toolCallId" in (toolStarts[0] ?? {})
						? (toolStarts[0] as { readonly toolCallId?: string }).toolCallId
						: undefined
				).toBe("call_missing_idx")
				expect(
					toolArgs
						.map((c) =>
							"delta" in c && typeof c.delta === "string" ? c.delta : ""
						)
						.join("")
				).toBe('{"tab":"mindmap"}')

				const missingKeyAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: ""
				})
				const streamFailure = yield* Effect.result(
					Stream.runCollect(
						streamByokFollowUpWithTanStackAi({
							adapter: missingKeyAdapter,
							studentQuestion: "Test missing key"
						})
					)
				)
				expect(streamFailure._tag).toBe("Failure")
				if (streamFailure._tag === "Failure") {
					expect(
						classifyByokProviderError(streamFailure.failure, {
							provider: "openai"
						}).class
					).toBe("missing_api_key")
				}

				// Probe rejects HTML/invalid JSON 200 OK instead of marking authenticated
				for (const provider of ["gemini", "openai", "anthropic"] as const) {
					const htmlProbe = yield* probeByokProviderConnection({
						provider,
						apiKey: `sk-${provider}-html-200`,
						httpClient: makeFetchHttpClient(async () =>
							new Response("<html><body>Captive portal</body></html>", {
								status: 200,
								headers: { "Content-Type": "text/html" }
							})
						)
					})
					expect(htmlProbe.status).toBe("error")
					expect(htmlProbe.authStatus).toBe("unknown")
				}

				// Aborting SSE stream while reader.read() resolves {done: true} throws AbortError without RUN_FINISHED
				const abortOnCancelCtrl = new AbortController()
				const abortOnCancelAdapter = makeByokTanStackAdapter({
					provider: "openai",
					apiKey: "sk-proj-abort-cancel",
					httpClient: makeFetchHttpClient(async () =>
						new Response(
							new ReadableStream({
								start(controller) {
									controller.enqueue(
										new TextEncoder().encode(
											'data: {"choices":[{"delta":{"content":"Xin"}}]}\n\n'
										)
									)
								}
							}),
							{
								status: 200,
								headers: { "Content-Type": "text/event-stream" }
							}
						)
					)
				})
				const abortedEvents: Array<string> = []
				const cancelAbortExit = yield* Effect.exit(
					Stream.runForEach(
						streamByokFollowUpWithTanStackAi({
							adapter: abortOnCancelAdapter,
							studentQuestion: "Test abort",
							signal: abortOnCancelCtrl.signal
						}),
						(chunk) =>
							Effect.sync(() => {
								abortedEvents.push(chunk.type)
								if (chunk.type === "TEXT_MESSAGE_CONTENT") {
									abortOnCancelCtrl.abort()
								}
							})
					)
				)
				expect(cancelAbortExit._tag).toBe("Failure")
				expect(abortedEvents).not.toContain("RUN_FINISHED")
			})
	)

	it("preserves embedded STEM fences in stripMarkdownJsonFence, enforces maxChars when followUpMessages is empty, and closes 4-backtick fences in splitStreamingStemMarkdown", () => {
		const embedded = stripMarkdownJsonFence(
			'Here is JSON:\n```json\n{"explanationMarkdown":"```math-2d\\n{}\\n```"}\n```'
		)
		expect(embedded).toBe(
			'{"explanationMarkdown":"```math-2d\\n{}\\n```"}'
		)

		const trailing = stripMarkdownJsonFence(
			'```json\n{"title":"Test"}\n```\nHope this helps!'
		)
		expect(trailing).toBe('{"title":"Test"}')

		const trailingSecondFence = stripMarkdownJsonFence(
			'Here:\n```json\n{"title":"OK"}\n```\nSummary:\n```\nDone\n```'
		)
		expect(trailingSecondFence).toBe('{"title":"OK"}')

		const leadingNonJsonFence = stripMarkdownJsonFence(
			'```latex\nx = 1\n```\n```json\n{"title":"OK"}\n```'
		)
		expect(leadingNonJsonFence).toBe('{"title":"OK"}')

		const parsedSample = Schema.decodeUnknownSync(
			Schema.fromJsonString(ByokHomeworkBreakdown)
		)(sampleBreakdownJson)
		const trimmedHistory = buildTutorFollowUpHistoryMessages({
			studentQuestion: "Q".repeat(15_000),
			breakdown: {
				...parsedSample,
				realWorldHook: {
					...parsedSample.realWorldHook,
					explanationMarkdown: "S".repeat(15_000)
				}
			},
			followUpMessages: [],
			maxChars: 2000
		})
		const totalLen = trimmedHistory.reduce((s, m) => s + m.content.length, 0)
		expect(totalLen).toBeLessThanOrEqual(2000)

		const nanBudgetHistory = buildTutorFollowUpHistoryMessages({
			studentQuestion: "Q".repeat(50_000),
			breakdown: null,
			followUpMessages: [{ id: "m1", role: "user", content: "Follow up" }],
			maxChars: Number.NaN
		})
		expect(
			nanBudgetHistory.reduce((s, m) => s + m.content.length, 0)
		).toBeLessThanOrEqual(32_000)

		const tinyBudgetHistory = buildTutorFollowUpHistoryMessages({
			studentQuestion: "Question",
			breakdown: null,
			followUpMessages: [{ id: "m1", role: "user", content: "Hello" }],
			maxChars: 1
		})
		expect(tinyBudgetHistory.every((m) => m.content.length > 0)).toBe(true)

		const fourBacktick = splitStreamingStemMarkdown(
			"````markdown\nhello\n````\nAfter fence!"
		)
		expect(fourBacktick.committedMarkdown).toBe(
			"````markdown\nhello\n````\nAfter fence!"
		)
		expect(fourBacktick.pendingFenceLanguage).toBeNull()
	})
})
