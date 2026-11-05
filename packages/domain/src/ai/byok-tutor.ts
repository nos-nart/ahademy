import { Effect, Layer, Schema, Stream } from "effect"
import { AiError, Chat, LanguageModel, Prompt } from "effect/ai"
import {
	AnalogyBlock,
	BackwardTree,
	type ConceptPack,
	ForwardExecution,
	RealWorldHook,
	validateBackwardTree
} from "../curriculum"
import {
	type InvalidBackwardGraphError,
	type InvalidStemBlockError,
	MissingByokApiKeyError
} from "../errors"
import { matchExamQuestion } from "../exam-scoring"
import type { ConceptId } from "../ids"
import type { ExamQuestion } from "../rpc/admin-rpcs"
import { validateMarkdownStemBlocks } from "../stem-blocks"

/**
 * Student tutor base system prompt crafted using `writing-great-skills` principles:
 * - Leading words: `Móc nối thực tế`, `Ẩn dụ đời thường`, `Suy luận ngược từ đích`, `Trình bày xuôi chuẩn thi`.
 * - Positive framing: states exact target structure, KaTeX notation, and Vietnamese STEM vocabulary.
 * - Co-located schema rules: keeps node graph requirements beside math formatting rules.
 */
export const STUDENT_TUTOR_BASE_SYSTEM_PROMPT = [
	"Bạn là Gia sư STEM Ahademy dành cho học sinh và sinh viên Việt Nam.",
	"Mỗi câu trả lời phải đi theo 4 bước tư duy cố định:",
	"1. Móc nối thực tế (Real-World Hook): Mở đầu bằng một hiện tượng hoặc máy móc ngoài đời thực mà học sinh nhìn thấy hằng ngày.",
	"2. Ẩn dụ đời thường (Everyday Analogy): Giải thích bản chất cơ chế bằng hình ảnh quen thuộc để học sinh nắm quy luật trước khi nhìn công thức.",
	"3. Suy luận ngược từ đích (Backward Goal-to-Given DAG): Bắt đầu từ đại lượng đề bài hỏi (GoalNode), truy ngược về công thức liên kết (FormulaOrRuleNode) và kết thúc tại các dữ kiện đề bài cho sẵn (GivenFactNode).",
	"4. Trình bày xuôi chuẩn thi (Exam Forward Execution): Đảo ngược cây suy luận thành các bước tính toán từ trên xuống dưới đúng chuẩn chấm thi THPT Quốc gia.",
	"Quy tắc biểu diễn:",
	"- Viết bằng tiếng Việt rõ ràng, ngắn gọn.",
	"- Mọi biểu thức toán, lý, hóa đặt trong KaTeX inline $...$ hoặc display $$...$$.",
	"- Khi cần biểu đồ hoặc đồ thị, sử dụng khối fenced code ```math-2d, ```math-3d, ```chem-2d, ```bio-diagram, hoặc ```cs-graph với JSON hợp lệ."
].join("\n")

export const TutorCoachingStyle = Schema.Literals([
	"eli5",
	"step_by_step_hint",
	"formula_deep_dive"
])
export type TutorCoachingStyle = typeof TutorCoachingStyle.Type

export interface QuestionAiCoachingRequest {
	readonly question: ExamQuestion
	readonly referenceSolutionMarkdown: string
	readonly coachingStyle: TutorCoachingStyle
}

export interface StudentTutorContext {
	readonly studentQuestion: string
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly coachingStyle?: TutorCoachingStyle | undefined
}

const formatCoachingStyleInstruction = (style: TutorCoachingStyle): string => {
	switch (style) {
		case "eli5":
			return "[Chế độ hướng dẫn: Giải thích dễ hiểu (ELI5) — Giải thích bản chất trực quan bằng hình ảnh đời thường trước khi trình bày công thức]"
		case "step_by_step_hint":
			return "[Chế độ hướng dẫn: Gợi ý từng bước (không lộ đáp án) — Đặt câu hỏi gợi mở tư duy ngược từ đích về dữ kiện để học sinh tự tìm ra bước tiếp theo]"
		case "formula_deep_dive":
			return "[Chế độ hướng dẫn: Giải thích chi tiết công thức — Phân tích ý nghĩa vật lý/toán học, đơn vị SI và quy tắc biến đổi từng đại lượng trong công thức]"
	}
}

const formatExamQuestionContext = (question: ExamQuestion): string =>
	matchExamQuestion(question, {
		MultipleChoiceQuestion: (mc) =>
			[
				`[Câu hỏi trắc nghiệm 4 lựa chọn: ${mc.questionId}]`,
				`Đề bài: ${mc.promptMarkdown}`,
				`Các phương án: ${mc.options.join(" | ")}`,
				`Giải thích gốc: ${mc.explanationMarkdown}`
			].join("\n"),
		TrueFalseClusterQuestion: (tf) =>
			[
				`[Câu hỏi Đúng/Sai 4 mệnh đề: ${tf.questionId}]`,
				`Đề bài: ${tf.promptMarkdown}`,
				`Các mệnh đề: ${tf.statements.map((s, idx) => `${idx + 1}) ${s.textMarkdown}`).join(" | ")}`,
				`Giải thích gốc: ${tf.explanationMarkdown}`
			].join("\n"),
		ShortResponseQuestion: (sr) =>
			[
				`[Câu hỏi trả lời ngắn: ${sr.questionId}]`,
				`Đề bài: ${sr.promptMarkdown}`,
				`Đáp án số chuẩn: ${sr.expectedNumericAnswer} (sai số cho phép: ${sr.tolerance})`,
				`Giải thích gốc: ${sr.explanationMarkdown}`
			].join("\n")
	})

export const buildUserMessageText = (context: StudentTutorContext): string => {
	const sections: Array<string> = []

	if (context.conceptPack !== undefined) {
		sections.push(
			[
				`[Bài học hiện tại: ${context.conceptPack.title} (${context.conceptPack.conceptId})]`,
				`Hiện tượng thực tế: ${context.conceptPack.realWorldHook.phenomenonQuestion}`,
				`Ẩn dụ: ${context.conceptPack.analogyBlock.title} - ${context.conceptPack.analogyBlock.bodyMarkdown}`
			].join("\n")
		)
	} else if (context.conceptId !== undefined) {
		sections.push(`[Mã chủ đề liên quan: ${context.conceptId}]`)
	}

	if (context.examQuestion !== undefined) {
		sections.push(formatExamQuestionContext(context.examQuestion))
	}

	const referenceSolution =
		context.referenceSolutionMarkdown ?? context.examQuestion?.explanationMarkdown
	if (referenceSolution !== undefined && referenceSolution.trim().length > 0) {
		sections.push(
			[
				"[LỜI GIẢI THAM KHẢO CHUẨN CỦA GIÁO VIÊN (Dùng làm căn cứ chính xác tuyệt đối, không tự bịa số liệu)]",
				referenceSolution.trim()
			].join("\n")
		)
	}

	if (context.coachingStyle !== undefined) {
		sections.push(formatCoachingStyleInstruction(context.coachingStyle))
	}

	sections.push(`Câu hỏi của học sinh: ${context.studentQuestion.trim()}`)
	return sections.join("\n\n")
}

export const formatCopyableStudentPrompt = (
	context: StudentTutorContext
): string => `${STUDENT_TUTOR_BASE_SYSTEM_PROMPT}\n\n${buildUserMessageText(context)}`

export const makeStudentTutorPrompt = (
	context: StudentTutorContext
): Prompt.Prompt =>
	Prompt.make([
		{
			role: "system",
			content: STUDENT_TUTOR_BASE_SYSTEM_PROMPT
		},
		{
			role: "user",
			content: buildUserMessageText(context)
		}
	])

export const ByokHomeworkBreakdown = Schema.Struct({
	title: Schema.NonEmptyString,
	realWorldHook: RealWorldHook,
	analogyBlock: AnalogyBlock,
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution
})
export type ByokHomeworkBreakdown = typeof ByokHomeworkBreakdown.Type

export const generateByokHomeworkBreakdown = (
	context: StudentTutorContext
): Effect.Effect<
	ByokHomeworkBreakdown,
	AiError.AiError | InvalidBackwardGraphError | InvalidStemBlockError,
	LanguageModel.LanguageModel
> =>
	Effect.gen(function*() {
		const prompt = makeStudentTutorPrompt(context)
		const response = yield* LanguageModel.generateObject({
			prompt,
			schema: ByokHomeworkBreakdown,
			objectName: "ByokHomeworkBreakdown"
		})
		const breakdown = response.value
		yield* validateBackwardTree(breakdown.backwardTree)
		yield* validateMarkdownStemBlocks(breakdown.realWorldHook.explanationMarkdown)
		yield* validateMarkdownStemBlocks(breakdown.analogyBlock.bodyMarkdown)
		return breakdown
	})

export const askByokFollowUpQuestion = (
	context: StudentTutorContext
): Effect.Effect<
	string,
	AiError.AiError,
	LanguageModel.LanguageModel
> =>
	Effect.gen(function*() {
		const chat = yield* Chat.fromPrompt([
			{
				role: "system",
				content: STUDENT_TUTOR_BASE_SYSTEM_PROMPT
			}
		])
		const response = yield* chat.generateText({
			prompt: buildUserMessageText(context)
		})
		return response.text
	})

export interface GeminiByokConfig {
	readonly apiKey: string
	readonly model?: string | undefined
	readonly fetchFn?: typeof globalThis.fetch | undefined
}

interface GeminiResponsePayload {
	readonly candidates?: ReadonlyArray<{
		readonly content?: {
			readonly parts?: ReadonlyArray<{
				readonly text?: string | undefined
			}> | undefined
		} | undefined
	}> | undefined
}

const extractPromptTextForGemini = (prompt: Prompt.Prompt): {
	readonly systemText: string
	readonly userText: string
} => {
	const systemParts: Array<string> = []
	const userParts: Array<string> = []

	for (const message of prompt.content) {
		if (message.role === "system") {
			systemParts.push(message.content)
		} else if (message.role === "user" || message.role === "assistant") {
			for (const part of message.content) {
				if (part.type === "text") {
					userParts.push(part.text)
				}
			}
		}
	}

	return {
		systemText: systemParts.join("\n\n"),
		userText: userParts.join("\n\n")
	}
}

export const validateByokApiKey = (
	apiKey: string
): Effect.Effect<string, MissingByokApiKeyError> => {
	const trimmed = apiKey.trim()
	if (trimmed.length === 0) {
		return Effect.fail(
			new MissingByokApiKeyError({
				message: "Vui lòng dán Google AI Studio Gemini API key của bạn trước khi giải bài."
			})
		)
	}
	return Effect.succeed(trimmed)
}

export const makeGeminiByokLanguageModelLayer = (
	config: GeminiByokConfig
): Layer.Layer<LanguageModel.LanguageModel> =>
	Layer.effect(
		LanguageModel.LanguageModel,
		LanguageModel.make({
			generateText: (options) =>
				Effect.gen(function*() {
					const trimmedKey = config.apiKey.trim()
					const modelName = config.model ?? "gemini-2.5-flash"
					const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`
					const requestDetails = {
						method: "POST" as const,
						url: endpoint,
						urlParams: [] as Array<[string, string]>,
						hash: undefined,
						headers: { "Content-Type": "application/json" }
					}

					if (trimmedKey.length === 0) {
						return yield* new AiError.AiError({
							module: "GeminiByokLanguageModel",
							method: "generateText",
							reason: new AiError.InvalidUserInputError({
								description: "Missing Google AI Studio Gemini API key in browser storage"
							})
						})
					}

					const { systemText, userText } = extractPromptTextForGemini(
						options.prompt
					)
					const generationConfig =
						options.responseFormat.type === "json"
							? { responseMimeType: "application/json" }
							: {}

					const fetchImpl = config.fetchFn ?? globalThis.fetch
					const response = yield* Effect.tryPromise({
						try: () =>
							fetchImpl(`${endpoint}?key=${encodeURIComponent(trimmedKey)}`, {
								method: "POST",
								headers: {
									"Content-Type": "application/json"
								},
								body: JSON.stringify({
									...(systemText.length > 0
										? {
												systemInstruction: {
													parts: [{ text: systemText }]
												}
											}
										: {}),
									contents: [
										{
											role: "user",
											parts: [{ text: userText }]
										}
									],
									generationConfig
								})
							}),
						catch: (cause) =>
							new AiError.AiError({
								module: "GeminiByokLanguageModel",
								method: "generateText",
								reason: new AiError.NetworkError({
									reason: "TransportError",
									request: requestDetails,
									description: String(cause)
								})
							})
					})

					if (!response.ok) {
						return yield* new AiError.AiError({
							module: "GeminiByokLanguageModel",
							method: "generateText",
							reason: AiError.reasonFromHttpStatus({
								status: response.status,
								description: `Gemini API HTTP ${response.status}`
							})
						})
					}

					const json = (yield* Effect.tryPromise({
						try: () => response.json() as Promise<GeminiResponsePayload>,
						catch: (cause) =>
							new AiError.AiError({
								module: "GeminiByokLanguageModel",
								method: "generateText",
								reason: new AiError.InvalidOutputError({
									description: String(cause)
								})
							})
					})) satisfies GeminiResponsePayload

					const text =
						json.candidates?.[0]?.content?.parts
							?.map((part) => part.text ?? "")
							.join("") ?? ""

					return [
						{
							type: "text" as const,
							text
						}
					]
				}),
			streamText: () => Stream.empty
		})
	)
