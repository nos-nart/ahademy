import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Stream } from "effect"
import { LanguageModel } from "effect/ai"
import {
	askByokFollowUpQuestion,
	BackwardNodeId,
	ConceptId,
	formatCopyableStudentPrompt,
	generateByokHomeworkBreakdown,
	makeGeminiByokLanguageModelLayer,
	makeStudentTutorPrompt,
	QuestionId,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT,
	validateByokApiKey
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

describe("effect/ai Student Base Prompt and BYOK Homework Tutor", () => {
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

		const prompt = makeStudentTutorPrompt({
			studentQuestion: "Giải thích vì sao t = sqrt(2h/g)?"
		})
		expect(prompt.content.length).toBe(2)
		expect(prompt.content[0]?.role).toBe("system")
		expect(prompt.content[1]?.role).toBe("user")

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

	it.effect("generates and validates a ByokHomeworkBreakdown via effect/ai LanguageModel.generateObject", () =>
		Effect.gen(function*() {
			const FakeModelLayer = Layer.effect(
				LanguageModel.LanguageModel,
				LanguageModel.make({
					generateText: () =>
						Effect.succeed([
							{
								type: "text",
								text: sampleBreakdownJson
							}
						]),
					streamText: () => Stream.empty
				})
			)

			const breakdown = yield* generateByokHomeworkBreakdown({
				studentQuestion: "May bay bay ngang o do cao 45m voi v0 = 20m/s, tinh tam xa L?"
			}).pipe(Effect.provide(FakeModelLayer))

			expect(breakdown.title).toBe("Chuyen dong nem ngang")
			expect(breakdown.backwardTree.goalNodeId).toBe(
				BackwardNodeId.makeUnsafe("n-goal-L")
			)
			expect(breakdown.forwardExecution.finalAnswerText).toBe("60 m")

			const followUp = yield* askByokFollowUpQuestion({
				studentQuestion: "Neu tang gap doi v0 thi L thay doi the nao?",
				conceptId: ConceptId.makeUnsafe("phys-10-nem-ngang")
			}).pipe(
				Effect.provide(
					Layer.effect(
						LanguageModel.LanguageModel,
						LanguageModel.make({
							generateText: () =>
								Effect.succeed([
									{
										type: "text",
										text: "Khi $v_0$ tang gap doi va $h$ giu nguyen, tam bay xa $L = v_0 \\cdot t$ cung tang gap doi."
									}
								]),
							streamText: () => Stream.empty
						})
					)
				)
			)

			expect(followUp).toContain("tang gap doi")
		})
	)

	it.effect("executes makeGeminiByokLanguageModelLayer with custom fetch transport and rejects blank API keys", () =>
		Effect.gen(function*() {
			let capturedUrl = ""
			const customLayer = makeGeminiByokLanguageModelLayer({
				apiKey: "test-gemini-key-123",
				model: "gemini-2.5-flash",
				fetchFn: async (url) => {
					capturedUrl = String(url)
					return new Response(
						JSON.stringify({
							candidates: [
								{
									content: {
										parts: [{ text: sampleBreakdownJson }]
									}
								}
							]
						}),
						{ status: 200, headers: { "Content-Type": "application/json" } }
					)
				}
			})

			const breakdown = yield* generateByokHomeworkBreakdown({
				studentQuestion: "Tinh tam bay xa L"
			}).pipe(Effect.provide(customLayer))

			expect(capturedUrl).toContain("gemini-2.5-flash:generateContent")
			expect(capturedUrl).toContain("key=test-gemini-key-123")
			expect(breakdown.title).toBe("Chuyen dong nem ngang")

			const blankKeyResult = yield* Effect.exit(validateByokApiKey("   "))
			expect(blankKeyResult._tag).toBe("Failure")

			const validKeyResult = yield* validateByokApiKey("  my-key  ")
			expect(validKeyResult).toBe("my-key")

			const blankModelLayer = makeGeminiByokLanguageModelLayer({
				apiKey: "   "
			})
			const blankCallResult = yield* Effect.exit(
				generateByokHomeworkBreakdown({
					studentQuestion: "Tinh tam bay xa L"
				}).pipe(Effect.provide(blankModelLayer))
			)
			expect(blankCallResult._tag).toBe("Failure")

			const errorStatusLayer = makeGeminiByokLanguageModelLayer({
				apiKey: "test-key",
				fetchFn: async () => new Response("Unauthorized", { status: 401 })
			})
			const errorCallResult = yield* Effect.exit(
				generateByokHomeworkBreakdown({
					studentQuestion: "Tinh tam bay xa L"
				}).pipe(Effect.provide(errorStatusLayer))
			)
			expect(errorCallResult._tag).toBe("Failure")
		})
	)
})
