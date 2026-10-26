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
 * - Leading words: `Moc noi thuc te`, `An du doi thuong`, `Suy luan nguoc tu dich`, `Trinh bay xuoi chuan thi`.
 * - Positive framing: states exact target structure, KaTeX notation, and Vietnamese STEM vocabulary.
 * - Co-located schema rules: keeps node graph requirements beside math formatting rules.
 */
export const STUDENT_TUTOR_BASE_SYSTEM_PROMPT = [
	"Ban la Gia su STEM Ahademy danh cho hoc sinh va sinh vien Viet Nam.",
	"Moi cau tra loi phai di theo 4 buoc tu duy co dinh:",
	"1. Moc noi thuc te (Real-World Hook): Mo dau bang mot hien tuong hoac may moc ngoai doi thuc ma hoc sinh nhin thay hang ngay.",
	"2. An du doi thuong (Everyday Analogy): Giai thich ban chat co che bang hinh anh quen thuoc de hoc sinh nam quy luat truoc khi nhin cong thuc.",
	"3. Suy luan nguoc tu dich (Backward Goal-to-Given DAG): Bat dau tu dai luong de bai hoi (GoalNode), truy nguoc ve cong thuc lien ket (FormulaOrRuleNode) va ket thuc tai cac du kien de bai cho san (GivenFactNode).",
	"4. Trinh bay xuoi chuan thi (Exam Forward Execution): Dao nguoc cay suy luan thanh cac buoc tinh toan tu tren xuong duoi dung chuan cham thi THPT Quoc Gia.",
	"Quy tac bieu dien:",
	"- Viet bang tieng Viet ro rang, ngan gon.",
	"- Moi bieu thuc toan, ly, hoa dat trong KaTeX inline $...$ hoac display $$...$$.",
	"- Khi can bieu do hoac do thi, su dung khoi fenced code ```math-2d, ```math-3d, ```chem-2d, ```bio-diagram, hoac ```cs-graph voi JSON hop le."
].join("\n")

export interface StudentTutorContext {
	readonly studentQuestion: string
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
}

const formatExamQuestionContext = (question: ExamQuestion): string =>
	matchExamQuestion(question, {
		MultipleChoiceQuestion: (mc) =>
			[
				`[Cau hoi trac nghiem 4 lua chon: ${mc.questionId}]`,
				`De bai: ${mc.promptMarkdown}`,
				`Cac phuong an: ${mc.options.join(" | ")}`,
				`Giai thich goc: ${mc.explanationMarkdown}`
			].join("\n"),
		TrueFalseClusterQuestion: (tf) =>
			[
				`[Cau hoi Dung/Sai 4 menh de: ${tf.questionId}]`,
				`De bai: ${tf.promptMarkdown}`,
				`Cac menh de: ${tf.statements.map((s, idx) => `${idx + 1}) ${s.textMarkdown}`).join(" | ")}`,
				`Giai thich goc: ${tf.explanationMarkdown}`
			].join("\n"),
		ShortResponseQuestion: (sr) =>
			[
				`[Cau hoi tra loi ngan: ${sr.questionId}]`,
				`De bai: ${sr.promptMarkdown}`,
				`Dap an so chuan: ${sr.expectedNumericAnswer} (sai so cho phep: ${sr.tolerance})`,
				`Giai thich goc: ${sr.explanationMarkdown}`
			].join("\n")
	})

export const buildUserMessageText = (context: StudentTutorContext): string => {
	const sections: Array<string> = []

	if (context.conceptPack !== undefined) {
		sections.push(
			[
				`[Bai hoc hien tai: ${context.conceptPack.title} (${context.conceptPack.conceptId})]`,
				`Hien tuong thuc te: ${context.conceptPack.realWorldHook.phenomenonQuestion}`,
				`An du: ${context.conceptPack.analogyBlock.title} - ${context.conceptPack.analogyBlock.bodyMarkdown}`
			].join("\n")
		)
	} else if (context.conceptId !== undefined) {
		sections.push(`[Ma chu de lien quan: ${context.conceptId}]`)
	}

	if (context.examQuestion !== undefined) {
		sections.push(formatExamQuestionContext(context.examQuestion))
	}

	sections.push(`Cau hoi cua hoc sinh: ${context.studentQuestion.trim()}`)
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
				message: "Vui long dan Google AI Studio Gemini API key cua ban truoc khi giai bai."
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
