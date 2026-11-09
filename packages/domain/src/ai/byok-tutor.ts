import {
	type ContentPart,
	EventType,
	type ModelMessage,
	type StreamChunk,
	type TextOptions
} from "@tanstack/ai"
import {
	type AnyTextAdapter,
	BaseTextAdapter,
	type StructuredOutputOptions,
	type StructuredOutputResult
} from "@tanstack/ai/adapters"
import {
	defineByokProvider,
	keyedAdapter,
	keyedAdapters,
	maskKey,
	scrubSecrets
} from "@tanstack/ai/byok"
import { AIError, chat, toolSchema } from "@tanstack/ai-effect"
import { Effect, Layer, Option, Schema, Stream } from "effect"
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
import { type ConceptId, QuestionId } from "../ids"
import {
	ExamQuestion,
	type MultipleChoiceQuestion,
	type ShortResponseQuestion,
	type TrueFalseClusterQuestion
} from "../rpc/admin-rpcs"
import { validateMarkdownStemBlocks } from "../stem-blocks"

/**
 * Student tutor base system prompt crafted using `writing-great-skills` principles:
 * - Leading words: `Móc nối thực tế`, `Ẩn dụ đời thường`, `Suy luận ngược từ đích`, `Trình bày xuôi chuẩn thi`.
 * - Positive framing: states exact target structure, KaTeX notation, Socratic hints, and Vietnamese STEM vocabulary.
 * - Co-located schema rules: keeps node graph requirements beside math formatting rules.
 */
export const STUDENT_TUTOR_BASE_SYSTEM_PROMPT = [
	"Bạn là Gia sư STEM Ahademy dành cho học sinh và sinh viên Việt Nam.",
	"Mỗi câu trả lời phải đi theo 4 bước tư duy cố định kèm hệ thống gợi ý Socratic mở đường:",
	"1. Móc nối thực tế (Real-World Hook): Mở đầu bằng một hiện tượng hoặc máy móc ngoài đời thực mà học sinh nhìn thấy hằng ngày.",
	"2. Ẩn dụ đời thường (Everyday Analogy): Giải thích bản chất cơ chế bằng hình ảnh quen thuộc để học sinh nắm quy luật trước khi nhìn công thức.",
	"3. Suy luận ngược từ đích (Backward Goal-to-Given DAG): Bắt đầu từ đại lượng đề bài hỏi (GoalNode), truy ngược về công thức liên kết (FormulaOrRuleNode) và kết thúc tại các dữ kiện đề bài cho sẵn (GivenFactNode).",
	"4. Trình bày xuôi chuẩn thi (Exam Forward Execution): Đảo ngược cây suy luận thành các bước tính toán từ trên xuống dưới đúng chuẩn chấm thi THPT Quốc gia.",
	"5. Gợi ý Socratic theo từng nấc (Progressive Socratic Hints): Cung cấp 2-3 gợi ý từng bước (orientation, bridge, verification) kèm câu hỏi dẫn dắt và cảnh báo bẫy sai lầm thường gặp (commonTrapWarning) để học sinh tự suy nghĩ trước khi mở lời giải chi tiết.",
	"6. Câu hỏi gợi mở tiếp theo (suggestedFollowUpQuestions): Đề xuất 2-3 câu hỏi Socratic ngắn gọn để học sinh hỏi tiếp nhằm kiểm tra trường hợp biên, đơn vị SI hoặc phương pháp giải thay thế.",
	"Nếu học sinh đính kèm phần nháp hoặc chia sẻ chỗ đang bị kẹt, hãy chẩn đoán chính xác bước đúng và bước nhầm lẫn (nhầm dấu, quên đổi đơn vị SI, hoặc thiếu điều kiện xác định).",
	"Quy tắc biểu diễn:",
	"- Viết bằng tiếng Việt rõ ràng, ngắn gọn.",
	"- Mọi biểu thức toán, lý, hóa đặt trong KaTeX inline $...$ hoặc display $$...$$.",
	"- Khi cần biểu đồ hoặc đồ thị, sử dụng khối fenced code ```math-2d, ```math-3d, ```chem-2d, ```bio-diagram, hoặc ```cs-graph với JSON hợp lệ theo mẫu:",
	'  + ```math-2d: {"_tag":"math-2d","xDomain":[-5,5],"yDomain":[-5,5],"functions":[{"id":"f1","expression":"x^2 - 2*x","labelLatex":"y=x^2-2x"}],"vectors":[{"id":"v1","tail":[0,0],"tip":[2,3],"labelLatex":"\\\\vec{v}"}]}',
	'  + ```math-3d: {"_tag":"math-3d","preset":"pyramid_sabcd"} (preset: "pyramid_sabcd", "tetrahedron_sabc", "prism_abca1b1c1", "axes_oxyz", hoặc "custom" kèm vertices/edges)',
	'  + ```chem-2d: {"_tag":"chem-2d","smiles":"CC(=O)O","caption":"Axit axetic"}',
	'  + ```bio-diagram: {"_tag":"bio-diagram","diagramKind":"pedigree","nodes":[{"id":"I-1","generation":1,"sex":"male","phenotype":"affected","label":"I.1"}]}',
	'  + ```cs-graph: {"_tag":"cs-graph","directed":true,"nodes":[{"id":"A","label":"A","x":60,"y":80},{"id":"B","label":"B","x":220,"y":80}],"edges":[{"from":"A","to":"B","weight":5}]}'
].join("\n")

export const TutorCoachingStyle = Schema.Literals([
	"eli5",
	"step_by_step_hint",
	"formula_deep_dive"
])
export type TutorCoachingStyle = typeof TutorCoachingStyle.Type

export const ByokCoachingStyle = TutorCoachingStyle
export type ByokCoachingStyle = TutorCoachingStyle

export const SocraticHintStage = Schema.Literals([
	"orientation",
	"bridge",
	"verification"
])
export type SocraticHintStage = typeof SocraticHintStage.Type

export const SocraticHintItemSchema = Schema.Struct({
	stage: SocraticHintStage,
	title: Schema.String,
	hintMarkdown: Schema.String,
	guidingQuestion: Schema.String
})
export type SocraticHintItem = typeof SocraticHintItemSchema.Type

export const ByokQuestionAttachmentSchema = Schema.Struct({
	attachmentId: Schema.String,
	fileName: Schema.String,
	mimeType: Schema.String,
	dataUrl: Schema.String
})
export type ByokQuestionAttachment = typeof ByokQuestionAttachmentSchema.Type

export const ByokProviderKind = Schema.Literals([
	"gemini",
	"openai",
	"anthropic",
	"openrouter",
	"ollama",
	"lmstudio"
])
export type ByokProviderKind = typeof ByokProviderKind.Type

export const BYOK_PROVIDER_IDS: ReadonlyArray<ByokProviderKind> = [
	"gemini",
	"openai",
	"anthropic",
	"openrouter",
	"ollama",
	"lmstudio"
]

export const isByokProviderKind = (
	value: unknown
): value is ByokProviderKind =>
	typeof value === "string" &&
	(BYOK_PROVIDER_IDS as ReadonlyArray<string>).includes(value)

export interface ByokProviderCatalogEntry {
	readonly id: ByokProviderKind
	readonly label: string
	readonly apiKeyLabelVi: string
	readonly apiKeyLabelEn: string
	readonly keyPlaceholder: string
	readonly defaultModel: string
	readonly defaultBaseUrl: string
	readonly requiresApiKey: boolean
	readonly isLocal: boolean
	readonly builtInModels: ReadonlyArray<{
		readonly slug: string
		readonly label: string
		readonly supportsVision: boolean
	}>
}

export const BYOK_PROVIDER_CATALOG: Readonly<
	Record<ByokProviderKind, ByokProviderCatalogEntry>
> = {
	gemini: {
		id: "gemini",
		label: "Google Gemini",
		apiKeyLabelVi: "Google AI Studio Gemini API Key (chỉ lưu trên trình duyệt)",
		apiKeyLabelEn: "Google AI Studio Gemini API Key (stored only in browser)",
		keyPlaceholder: "AIzaSy...",
		defaultModel: "gemini-2.5-flash",
		defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/models",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "gemini-2.5-flash",
				label: "Gemini 2.5 Flash (Nhanh & Đa phương thức)",
				supportsVision: true
			},
			{
				slug: "gemini-2.5-pro",
				label: "Gemini 2.5 Pro (Suy luận STEM sâu)",
				supportsVision: true
			},
			{
				slug: "gemini-3.1-pro-preview",
				label: "Gemini 3.1 Pro Preview (Lập luận học thuật thế hệ mới)",
				supportsVision: true
			},
			{
				slug: "gemini-3-flash-preview",
				label: "Gemini 3 Flash Preview (Tốc độ cao thế hệ mới)",
				supportsVision: true
			}
		]
	},
	openai: {
		id: "openai",
		label: "OpenAI",
		apiKeyLabelVi: "OpenAI API Key (chỉ lưu trên trình duyệt)",
		apiKeyLabelEn: "OpenAI API Key (stored only in browser)",
		keyPlaceholder: "sk-proj-...",
		defaultModel: "gpt-5-mini",
		defaultBaseUrl: "https://api.openai.com/v1",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "gpt-5-mini",
				label: "GPT-5 Mini (Tối ưu tốc độ & chi phí)",
				supportsVision: true
			},
			{
				slug: "gpt-5.4-mini",
				label: "GPT-5.4 Mini (Nhanh & Đa phương thức mới nhất)",
				supportsVision: true
			},
			{
				slug: "gpt-5.4",
				label: "GPT-5.4 (Lập luận STEM nâng cao mới nhất)",
				supportsVision: true
			},
			{
				slug: "gpt-5",
				label: "GPT-5 (Lập luận toán lý nâng cao)",
				supportsVision: true
			},
			{
				slug: "o4-mini",
				label: "OpenAI o4-mini (Chuyên sâu Toán & Thuật toán)",
				supportsVision: true
			}
		]
	},
	anthropic: {
		id: "anthropic",
		label: "Anthropic Claude",
		apiKeyLabelVi: "Anthropic Claude API Key (chỉ lưu trên trình duyệt)",
		apiKeyLabelEn: "Anthropic Claude API Key (stored only in browser)",
		keyPlaceholder: "sk-ant-...",
		defaultModel: "claude-sonnet-4-5",
		defaultBaseUrl: "https://api.anthropic.com/v1",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "claude-sonnet-4-5",
				label: "Claude Sonnet 4.5 (Giải thích Socratic mạch lạc)",
				supportsVision: true
			},
			{
				slug: "claude-sonnet-4-6",
				label: "Claude Sonnet 4.6 (Lập luận Socratic thế hệ mới)",
				supportsVision: true
			},
			{
				slug: "claude-opus-4-6",
				label: "Claude Opus 4.6 (Phân tích chuyên sâu)",
				supportsVision: true
			},
			{
				slug: "claude-haiku-4-5",
				label: "Claude Haiku 4.5 (Phản hồi tức thì)",
				supportsVision: true
			}
		]
	},
	openrouter: {
		id: "openrouter",
		label: "OpenRouter",
		apiKeyLabelVi: "OpenRouter API Key (chỉ lưu trên trình duyệt)",
		apiKeyLabelEn: "OpenRouter API Key (stored only in browser)",
		keyPlaceholder: "sk-or-v1-...",
		defaultModel: "google/gemini-2.5-flash",
		defaultBaseUrl: "https://openrouter.ai/api/v1",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "google/gemini-2.5-flash",
				label: "Google Gemini 2.5 Flash (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "openai/gpt-5.4-mini",
				label: "OpenAI GPT-5.4 Mini (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "deepseek/deepseek-r1",
				label: "DeepSeek R1 (Tư duy toán học)",
				supportsVision: false
			},
			{
				slug: "anthropic/claude-sonnet-4.6",
				label: "Claude Sonnet 4.6 (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "qwen/qwen3-235b-a22b",
				label: "Qwen 3 235B A22B (STEM & Toán học)",
				supportsVision: false
			}
		]
	},
	ollama: {
		id: "ollama",
		label: "Ollama (Local • Chạy miễn phí trên máy)",
		apiKeyLabelVi: "Token máy chủ Ollama (không bắt buộc, có thể để trống)",
		apiKeyLabelEn: "Ollama Server Token (optional, leave blank for local)",
		keyPlaceholder: "Không cần API Key khi chạy Ollama trên máy",
		defaultModel: "qwen2.5-math:7b",
		defaultBaseUrl: "http://localhost:11434/v1",
		requiresApiKey: false,
		isLocal: true,
		builtInModels: [
			{
				slug: "qwen2.5-math:7b",
				label: "Qwen 2.5 Math 7B (Chuyên giải Toán & Lý cục bộ)",
				supportsVision: false
			},
			{
				slug: "deepseek-r1:8b",
				label: "DeepSeek R1 8B (Suy luận từng bước cục bộ)",
				supportsVision: false
			},
			{
				slug: "gemma3:12b",
				label: "Google Gemma 3 12B (Đa phương thức & Ảnh đề bài)",
				supportsVision: true
			},
			{
				slug: "qwen2.5-coder:7b",
				label: "Qwen 2.5 Coder 7B (Tin học & Thuật toán)",
				supportsVision: false
			}
		]
	},
	lmstudio: {
		id: "lmstudio",
		label: "LM Studio (Local • OpenAI Server)",
		apiKeyLabelVi: "Token máy chủ LM Studio (không bắt buộc, có thể để trống)",
		apiKeyLabelEn: "LM Studio Server Token (optional, leave blank for local)",
		keyPlaceholder: "Không cần API Key khi chạy LM Studio trên máy",
		defaultModel: "qwen2.5-math-7b-instruct",
		defaultBaseUrl: "http://localhost:1234/v1",
		requiresApiKey: false,
		isLocal: true,
		builtInModels: [
			{
				slug: "qwen2.5-math-7b-instruct",
				label: "Qwen 2.5 Math 7B Instruct (GGUF / MLX)",
				supportsVision: false
			},
			{
				slug: "deepseek-r1-distill-qwen-7b",
				label: "DeepSeek R1 Distill Qwen 7B (GGUF / MLX)",
				supportsVision: false
			},
			{
				slug: "gemma-3-12b-it",
				label: "Gemma 3 12B Instruct Vision (GGUF / MLX)",
				supportsVision: true
			},
			{
				slug: "qwen2.5-coder-7b-instruct",
				label: "Qwen 2.5 Coder 7B Instruct (GGUF / MLX)",
				supportsVision: false
			}
		]
	}
}

export const doesByokProviderRequireApiKey = (
	provider: ByokProviderKind
): boolean => BYOK_PROVIDER_CATALOG[provider].requiresApiKey

export const isByokLocalProvider = (provider: ByokProviderKind): boolean =>
	BYOK_PROVIDER_CATALOG[provider].isLocal

export const resolveByokProviderBaseUrl = (
	provider: ByokProviderKind,
	customBaseUrl?: string | null | undefined
): string => {
	const fallback = BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl.replace(
		/\/+$/,
		""
	)
	if (typeof customBaseUrl !== "string") {
		return fallback
	}
	const trimmed = customBaseUrl.trim().replace(/\/+$/, "")
	if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
		return fallback
	}
	if (
		BYOK_PROVIDER_CATALOG[provider].isLocal &&
		/^https?:\/\/[^/]+$/i.test(trimmed)
	) {
		return `${trimmed}/v1`
	}
	return trimmed
}

export const ahademyGeminiByokProvider = defineByokProvider({
	id: "gemini",
	label: BYOK_PROVIDER_CATALOG.gemini.label,
	env: ["GEMINI_API_KEY", "GOOGLE_API_KEY"]
})

export const ahademyOpenaiByokProvider = defineByokProvider({
	id: "openai",
	label: BYOK_PROVIDER_CATALOG.openai.label,
	env: ["OPENAI_API_KEY"]
})

export const ahademyAnthropicByokProvider = defineByokProvider({
	id: "anthropic",
	label: BYOK_PROVIDER_CATALOG.anthropic.label,
	env: ["ANTHROPIC_API_KEY"]
})

export const ahademyOpenrouterByokProvider = defineByokProvider({
	id: "openrouter",
	label: BYOK_PROVIDER_CATALOG.openrouter.label,
	env: ["OPENROUTER_API_KEY"]
})

export const ahademyOllamaByokProvider = defineByokProvider({
	id: "ollama",
	label: BYOK_PROVIDER_CATALOG.ollama.label,
	env: ["OLLAMA_API_KEY"]
})

export const ahademyLmstudioByokProvider = defineByokProvider({
	id: "lmstudio",
	label: BYOK_PROVIDER_CATALOG.lmstudio.label,
	env: ["LMSTUDIO_API_KEY"]
})

export const MAX_CUSTOM_BYOK_MODEL_COUNT = 32
export const MAX_CUSTOM_BYOK_MODEL_LENGTH = 256

export const BYOK_MODEL_SLUG_ALIASES_BY_PROVIDER: Readonly<
	Record<ByokProviderKind, Readonly<Record<string, string>>>
> = {
	gemini: {
		flash: "gemini-2.5-flash",
		"gemini-flash": "gemini-2.5-flash",
		"2.5-flash": "gemini-2.5-flash",
		"gemini-1.5-flash": "gemini-2.5-flash",
		"gemini-2.0-flash": "gemini-2.5-flash",
		pro: "gemini-2.5-pro",
		"gemini-pro": "gemini-2.5-pro",
		"2.5-pro": "gemini-2.5-pro",
		"gemini-1.5-pro": "gemini-2.5-pro",
		"3.1-pro": "gemini-3.1-pro-preview",
		"3-flash": "gemini-3-flash-preview"
	},
	openai: {
		"5": "gpt-5",
		"5-mini": "gpt-5-mini",
		"5.4": "gpt-5.4",
		"5.4-mini": "gpt-5.4-mini",
		o4: "o4-mini",
		"4o": "gpt-5-mini",
		"gpt-4o": "gpt-5-mini",
		"gpt-4o-mini": "gpt-5-mini"
	},
	anthropic: {
		sonnet: "claude-sonnet-4-5",
		"sonnet-4.5": "claude-sonnet-4-5",
		"sonnet-4.6": "claude-sonnet-4-6",
		"claude-3-5-sonnet-latest": "claude-sonnet-4-6",
		"claude-3-7-sonnet-latest": "claude-sonnet-4-6",
		opus: "claude-opus-4-6",
		"claude-opus-4-1": "claude-opus-4-6",
		haiku: "claude-haiku-4-5",
		"haiku-4.5": "claude-haiku-4-5",
		"claude-3-5-haiku-latest": "claude-haiku-4-5"
	},
	openrouter: {
		"gemini-flash": "google/gemini-2.5-flash",
		"deepseek-r1": "deepseek/deepseek-r1",
		"sonnet-4.5": "anthropic/claude-sonnet-4.6",
		"sonnet-4.6": "anthropic/claude-sonnet-4.6",
		"anthropic/claude-sonnet-4-5": "anthropic/claude-sonnet-4.6"
	},
	ollama: {
		"qwen-math": "qwen2.5-math:7b",
		r1: "deepseek-r1:8b",
		"deepseek-r1": "deepseek-r1:8b",
		gemma3: "gemma3:12b"
	},
	lmstudio: {
		"qwen-math": "qwen2.5-math-7b-instruct",
		r1: "deepseek-r1-distill-qwen-7b",
		gemma3: "gemma-3-12b-it"
	}
}

export const normalizeByokModelSlug = (
	rawSlug: string,
	provider?: ByokProviderKind | undefined
): string => {
	const cleaned = rawSlug
		.trim()
		.replace(/\s+/g, "")
		.slice(0, MAX_CUSTOM_BYOK_MODEL_LENGTH)
	if (cleaned.length === 0 || provider === undefined) {
		return cleaned
	}
	const aliases = BYOK_MODEL_SLUG_ALIASES_BY_PROVIDER[provider]
	const aliased = Object.prototype.hasOwnProperty.call(aliases, cleaned)
		? aliases[cleaned]
		: undefined
	return typeof aliased === "string" ? aliased : cleaned
}

export const normalizeCustomByokModelSlug = (rawSlug: string): string => {
	const trimmed = rawSlug.trim()
	if (
		trimmed.length === 0 ||
		trimmed.length > MAX_CUSTOM_BYOK_MODEL_LENGTH ||
		/[\r\n]/u.test(trimmed)
	) {
		return ""
	}
	return trimmed.replace(/\s+/g, "")
}

export type CustomByokModelValidationResult =
	| {
			readonly ok: true
			readonly slug: string
	  }
	| {
			readonly ok: false
			readonly reason: "empty" | "too_long" | "builtin" | "duplicate"
	  }

export const validateCustomByokModelSlug = (
	provider: ByokProviderKind,
	rawSlug: string,
	existingCustomSlugs: ReadonlyArray<string> = []
): CustomByokModelValidationResult => {
	const trimmed = rawSlug.trim()
	if (trimmed.length === 0) {
		return { ok: false, reason: "empty" }
	}
	if (
		trimmed.replace(/\s+/g, "").length > MAX_CUSTOM_BYOK_MODEL_LENGTH ||
		/[\r\n]/u.test(trimmed)
	) {
		return { ok: false, reason: "too_long" }
	}
	const slug = normalizeCustomByokModelSlug(trimmed)
	if (slug.length === 0) {
		return { ok: false, reason: "empty" }
	}
	const expanded = normalizeByokModelSlug(trimmed, provider)
	const builtInSlugs = new Set(
		BYOK_PROVIDER_CATALOG[provider].builtInModels.map((entry) =>
			entry.slug.toLowerCase()
		)
	)
	if (
		builtInSlugs.has(slug.toLowerCase()) ||
		builtInSlugs.has(expanded.toLowerCase())
	) {
		return { ok: false, reason: "builtin" }
	}
	const normalizedExisting = new Set(
		existingCustomSlugs.map((item) => item.trim().toLowerCase())
	)
	if (normalizedExisting.has(slug.toLowerCase())) {
		return { ok: false, reason: "duplicate" }
	}
	return { ok: true, slug }
}

export interface CustomByokModelEntry {
	readonly slug: string
	readonly label: string
	readonly supportsVision: boolean
}

export const readCustomByokModelEntries = (
	value: unknown,
	provider?: ByokProviderKind | undefined
): ReadonlyArray<CustomByokModelEntry> => {
	if (!Array.isArray(value)) {
		return []
	}
	const builtInSet =
		provider !== undefined
			? new Set(
					BYOK_PROVIDER_CATALOG[provider].builtInModels.map((entry) =>
						entry.slug.toLowerCase()
					)
				)
			: null
	const entries: Array<CustomByokModelEntry> = []
	const seen = new Set<string>()
	for (const raw of value) {
		if (entries.length >= MAX_CUSTOM_BYOK_MODEL_COUNT) {
			break
		}
		const record =
			typeof raw === "string"
				? { slug: raw }
				: raw !== null && typeof raw === "object"
					? (raw as { slug?: unknown; label?: unknown })
					: null
		if (!record || typeof record.slug !== "string") {
			continue
		}
		const slug =
			provider !== undefined
				? normalizeByokModelSlug(record.slug, provider)
				: normalizeCustomByokModelSlug(record.slug)
		const lowerSlug = slug.toLowerCase()
		if (
			slug.length === 0 ||
			seen.has(lowerSlug) ||
			(builtInSet !== null && builtInSet.has(lowerSlug))
		) {
			continue
		}
		seen.add(lowerSlug)
		const label =
			typeof record.label === "string" && record.label.trim().length > 0
				? record.label.trim()
				: `${slug} (Custom)`
		entries.push({
			slug,
			label,
			supportsVision: true
		})
	}
	return entries
}

export const resolveSelectableByokModel = (
	provider: ByokProviderKind,
	rawValue: string | null | undefined,
	customSlugs: ReadonlyArray<string> = []
): string => {
	const catalog = BYOK_PROVIDER_CATALOG[provider]
	const customOptions = readCustomByokModelEntries(customSlugs, provider)
	const allOptions = [...catalog.builtInModels, ...customOptions]
	if (typeof rawValue !== "string") {
		return catalog.defaultModel
	}
	const trimmed = rawValue.trim()
	if (trimmed.length === 0) {
		return catalog.defaultModel
	}
	const normalized = normalizeByokModelSlug(trimmed, provider)
	if (normalized.length > 0) {
		const remappedMatch = allOptions.find(
			(opt) => opt.slug.toLowerCase() === normalized.toLowerCase()
		)
		if (remappedMatch !== undefined) {
			return remappedMatch.slug
		}
	}
	const direct = allOptions.find((opt) => opt.slug === trimmed)
	if (direct !== undefined) {
		return direct.slug
	}
	const byLabel = allOptions.find(
		(opt) => opt.label.toLowerCase() === trimmed.toLowerCase()
	)
	if (byLabel !== undefined) {
		return byLabel.slug
	}
	return catalog.defaultModel
}

export const TutorThreadId = Schema.String.pipe(Schema.brand("TutorThreadId"))
export type TutorThreadId = typeof TutorThreadId.Type

export const ByokModelSelectionSchema = Schema.Struct({
	provider: ByokProviderKind,
	model: Schema.String
})
export type ByokModelSelection = typeof ByokModelSelectionSchema.Type

export const createByokModelSelection = (
	provider: ByokProviderKind,
	model?: string | undefined
): ByokModelSelection => ({
	provider,
	model:
		model !== undefined && normalizeByokModelSlug(model, provider).length > 0
			? normalizeByokModelSlug(model, provider)
			: BYOK_PROVIDER_CATALOG[provider].defaultModel
})

export const maskByokApiKey = (apiKey: string): string => {
	const trimmed = apiKey.trim()
	if (trimmed.length === 0) {
		return ""
	}
	const tail = maskKey(trimmed)
	return tail.startsWith("...") ? tail : `...${tail}`
}

export const scrubByokSecrets = (
	text: string,
	secrets: ReadonlyArray<string>
): string => scrubSecrets(text, secrets)

export interface QuestionAiCoachingRequest {
	readonly question: ExamQuestion
	readonly referenceSolutionMarkdown: string
	readonly coachingStyle: TutorCoachingStyle
}

export interface StudentTutorContext {
	readonly studentQuestion: string
	readonly studentAttemptMarkdown?: string | undefined
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly coachingStyle?: TutorCoachingStyle | undefined
	readonly attachments?: ReadonlyArray<ByokQuestionAttachment> | undefined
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

	if (
		context.studentAttemptMarkdown !== undefined &&
		context.studentAttemptMarkdown.trim().length > 0
	) {
		sections.push(
			[
				"[PHẦN NHÁP / CÁCH LÀM HIỆN TẠI CỦA HỌC SINH]",
				context.studentAttemptMarkdown.trim()
			].join("\n")
		)
	}

	if (context.attachments !== undefined && context.attachments.length > 0) {
		sections.push(
			`[Đính kèm hình ảnh đề bài/nháp: ${context.attachments.map((att) => att.fileName).join(", ")}]`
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
	forwardExecution: ForwardExecution,
	socraticHints: Schema.Array(SocraticHintItemSchema).pipe(
		Schema.withDecodingDefault(Effect.succeed([]))
	),
	suggestedFollowUpQuestions: Schema.Array(Schema.String).pipe(
		Schema.withDecodingDefault(Effect.succeed([]))
	),
	commonTrapWarning: Schema.optional(Schema.String)
})
export type ByokHomeworkBreakdown = Omit<
	typeof ByokHomeworkBreakdown.Type,
	"socraticHints" | "suggestedFollowUpQuestions"
> & {
	readonly socraticHints?: ReadonlyArray<SocraticHintItem> | undefined
	readonly suggestedFollowUpQuestions?: ReadonlyArray<string> | undefined
}

export const ByokHomeworkBreakdownSchema = ByokHomeworkBreakdown

/**
 * Closed StandardJSONSchemaV1 produced by `@tanstack/ai-effect`'s `toolSchema`
 * for strict structured output generation across TanStack AI adapters.
 */
export const ByokHomeworkBreakdownToolSchema = toolSchema(
	ByokHomeworkBreakdownSchema
)

export const buildTanStackTutorUserMessage = (
	context: StudentTutorContext
): ModelMessage => {
	const promptText = buildUserMessageText(context)
	const attachments = context.attachments ?? []
	if (attachments.length === 0) {
		return {
			role: "user",
			content: promptText
		}
	}

	const parts: Array<ContentPart> = [
		{
			type: "text",
			content: promptText
		},
		...attachments.map(
			(attachment): ContentPart => ({
				type: "image",
				source: {
					type: "data",
					value: attachment.dataUrl,
					mimeType: attachment.mimeType
				}
			})
		)
	]

	return {
		role: "user",
		content: parts
	}
}

export interface ByokTanStackAdapterOptions {
	readonly provider: ByokProviderKind
	readonly apiKey?: string | undefined
	readonly model?: string | undefined
	readonly baseUrl?: string | undefined
	readonly fetchFn?: typeof globalThis.fetch | undefined
}

const extractTextFromModelMessage = (message: ModelMessage): string => {
	if (typeof message.content === "string") {
		return message.content
	}
	if (!Array.isArray(message.content)) {
		return ""
	}
	return message.content
		.map((part) => (part.type === "text" ? part.content : ""))
		.filter((segment) => segment.length > 0)
		.join("\n")
}

const extractImagePartsFromModelMessage = (
	message: ModelMessage
): ReadonlyArray<{
	readonly mimeType: string
	readonly base64Data: string
	readonly dataUrl: string
}> => {
	if (!Array.isArray(message.content)) {
		return []
	}
	const images: Array<{
		readonly mimeType: string
		readonly base64Data: string
		readonly dataUrl: string
	}> = []
	for (const part of message.content) {
		if (part.type === "image") {
			const rawValue = part.source.value
			const mimeType =
				"mimeType" in part.source && typeof part.source.mimeType === "string"
					? part.source.mimeType
					: "image/png"
			const commaIdx = rawValue.indexOf(",")
			const base64Data =
				rawValue.startsWith("data:") && commaIdx >= 0
					? rawValue.slice(commaIdx + 1)
					: rawValue
			const dataUrl = rawValue.startsWith("data:")
				? rawValue
				: `data:${mimeType};base64,${rawValue}`
			images.push({ mimeType, base64Data, dataUrl })
		}
	}
	return images
}

export const stripMarkdownJsonFence = (raw: string): string => {
	const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim()
	if (!withoutThink.startsWith("```")) {
		const fencedMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i)
		if (fencedMatch?.[1] !== undefined) {
			return fencedMatch[1].trim()
		}
		return withoutThink
	}
	return withoutThink
		.replace(/^```(?:json)?\s*/i, "")
		.replace(/\s*```$/, "")
		.trim()
}

const JSON_OUTPUT_INSTRUCTION_SUFFIX =
	"Hãy trả về duy nhất một đối tượng JSON hợp lệ (không bọc markdown) khớp với cấu trúc ByokHomeworkBreakdown (title, realWorldHook, analogyBlock, backwardTree, forwardExecution, socraticHints, suggestedFollowUpQuestions, commonTrapWarning)."

const appendJsonInstructionIfNeeded = (
	text: string,
	shouldAppend: boolean
): string =>
	shouldAppend
		? text.length > 0
			? `${text}\n\n${JSON_OUTPUT_INSTRUCTION_SUFFIX}`
			: JSON_OUTPUT_INSTRUCTION_SUFFIX
		: text

/**
 * Browser-safe TanStack AI `BaseTextAdapter` supporting Google Gemini, OpenAI,
 * Anthropic Claude, OpenRouter, and local Ollama / LM Studio servers over `fetch`.
 */
export class AhademyByokTextAdapter<
	TModel extends string = string
> extends BaseTextAdapter<
	TModel,
	Record<string, unknown>,
	readonly ["text", "image"],
	{
		text: unknown
		image: unknown
		audio: unknown
		video: unknown
		document: unknown
	}
> {
	readonly name: ByokProviderKind
	override readonly provider: ByokProviderKind
	override readonly inputModalities = ["text", "image"] as const
	private readonly apiKey: string
	private readonly baseUrl: string
	private readonly fetchFn: typeof globalThis.fetch

	constructor(options: ByokTanStackAdapterOptions, model: TModel) {
		const rawKey = options.apiKey ?? ""
		const resolvedBaseUrl = resolveByokProviderBaseUrl(
			options.provider,
			options.baseUrl
		)
		super(
			{
				apiKey: rawKey,
				baseUrl: resolvedBaseUrl
			},
			model
		)
		this.name = options.provider
		this.provider = options.provider
		this.apiKey = rawKey.trim()
		this.baseUrl = resolvedBaseUrl
		this.fetchFn = options.fetchFn ?? globalThis.fetch
	}

	private scrubErrorText(rawMessage: string): string {
		if (this.apiKey.length === 0) {
			return rawMessage
		}
		return scrubSecrets(rawMessage, [
			this.apiKey,
			encodeURIComponent(this.apiKey)
		])
	}

	private async postJsonWithSecretScrubbing<TPayload>(
		providerLabel: string,
		endpoint: string,
		headers: Record<string, string>,
		body: Record<string, unknown>,
		signal: AbortSignal | undefined
	): Promise<TPayload> {
		let response: Response
		try {
			response = await this.fetchFn(endpoint, {
				method: "POST",
				headers,
				...(signal !== undefined ? { signal } : {}),
				body: JSON.stringify(body)
			})
		} catch (cause) {
			const raw = cause instanceof Error ? cause.message : String(cause)
			throw new Error(
				this.scrubErrorText(`${providerLabel} network error: ${raw}`)
			)
		}

		if (!response.ok) {
			const errBody = await response.text()
			throw new Error(
				this.scrubErrorText(
					`${providerLabel} API returned HTTP ${response.status}: ${errBody}`
				)
			)
		}

		return (await response.json()) as TPayload
	}

	private async executeGeminiRequest(
		options: TextOptions<Record<string, unknown>>,
		systemText: string,
		expectJson: boolean,
		lastMessageIdx: number,
		signal: AbortSignal | undefined
	): Promise<string> {
		const endpoint = `${this.baseUrl}/${encodeURIComponent(this.model)}:generateContent`
		const geminiContents = options.messages.map((msg, idx) => {
			const parts: Array<Record<string, unknown>> = []
			const text = appendJsonInstructionIfNeeded(
				extractTextFromModelMessage(msg),
				expectJson && msg.role === "user" && idx === lastMessageIdx
			)
			if (text.length > 0) {
				parts.push({ text })
			}
			for (const img of extractImagePartsFromModelMessage(msg)) {
				parts.push({
					inlineData: {
						mimeType: img.mimeType,
						data: img.base64Data
					}
				})
			}
			return {
				role: msg.role === "assistant" ? "model" : "user",
				parts: parts.length > 0 ? parts : [{ text: "" }]
			}
		})

		const payload = await this.postJsonWithSecretScrubbing<{
			readonly candidates?: ReadonlyArray<{
				readonly content?: {
					readonly parts?: ReadonlyArray<{ readonly text?: string }>
				}
			}>
		}>(
			"Gemini",
			endpoint,
			{
				"Content-Type": "application/json",
				"x-goog-api-key": this.apiKey
			},
			{
				...(systemText.length > 0
					? {
							systemInstruction: {
								parts: [{ text: systemText }]
							}
						}
					: {}),
				contents: geminiContents,
				...(expectJson
					? {
							generationConfig: {
								responseMimeType: "application/json"
							}
						}
					: {})
			},
			signal
		)
		const text = payload.candidates?.[0]?.content?.parts?.[0]?.text
		if (typeof text !== "string" || text.trim().length === 0) {
			throw new Error("Gemini API returned an empty candidate response.")
		}
		return text
	}

	private async executeAnthropicRequest(
		options: TextOptions<Record<string, unknown>>,
		systemText: string,
		expectJson: boolean,
		lastMessageIdx: number,
		signal: AbortSignal | undefined
	): Promise<string> {
		const endpoint = `${this.baseUrl}/messages`
		const anthropicMessages = options.messages.map((msg, idx) => {
			const images = extractImagePartsFromModelMessage(msg)
			const finalText = appendJsonInstructionIfNeeded(
				extractTextFromModelMessage(msg),
				expectJson && msg.role === "user" && idx === lastMessageIdx
			)
			if (images.length === 0) {
				return {
					role: msg.role === "assistant" ? "assistant" : "user",
					content: finalText
				}
			}
			return {
				role: msg.role === "assistant" ? "assistant" : "user",
				content: [
					...images.map((img) => ({
						type: "image",
						source: {
							type: "base64",
							media_type: img.mimeType,
							data: img.base64Data
						}
					})),
					{ type: "text", text: finalText }
				]
			}
		})

		const payload = await this.postJsonWithSecretScrubbing<{
			readonly content?: ReadonlyArray<{
				readonly type?: string
				readonly text?: string
			}>
		}>(
			"Anthropic",
			endpoint,
			{
				"Content-Type": "application/json",
				"x-api-key": this.apiKey,
				"anthropic-version": "2023-06-01",
				"anthropic-dangerous-direct-browser-access": "true"
			},
			{
				model: this.model,
				max_tokens: 4096,
				...(systemText.length > 0 ? { system: systemText } : {}),
				messages: anthropicMessages
			},
			signal
		)
		const text = payload.content?.find(
			(block) => typeof block.text === "string"
		)?.text
		if (typeof text !== "string" || text.trim().length === 0) {
			throw new Error("Anthropic API returned an empty content block.")
		}
		return text
	}

	private async executeOpenAiCompatibleRequest(
		options: TextOptions<Record<string, unknown>>,
		systemText: string,
		expectJson: boolean,
		lastMessageIdx: number,
		signal: AbortSignal | undefined
	): Promise<string> {
		const endpoint = `${this.baseUrl}/chat/completions`
		const openAiMessages: Array<Record<string, unknown>> = []
		if (systemText.length > 0) {
			openAiMessages.push({
				role: "system",
				content: systemText
			})
		}
		for (const [idx, msg] of options.messages.entries()) {
			const images = extractImagePartsFromModelMessage(msg)
			const finalText = appendJsonInstructionIfNeeded(
				extractTextFromModelMessage(msg),
				expectJson && msg.role === "user" && idx === lastMessageIdx
			)
			if (images.length === 0) {
				openAiMessages.push({
					role: msg.role,
					content: finalText
				})
			} else {
				openAiMessages.push({
					role: msg.role,
					content: [
						{ type: "text", text: finalText },
						...images.map((img) => ({
							type: "image_url",
							image_url: { url: img.dataUrl }
						}))
					]
				})
			}
		}

		const headers: Record<string, string> = {
			"Content-Type": "application/json"
		}
		if (this.apiKey.length > 0) {
			headers.Authorization = `Bearer ${this.apiKey}`
		}
		if (this.provider === "openrouter") {
			headers["HTTP-Referer"] = "https://ahademy.edu.vn"
			headers["X-Title"] = "Ahademy STEM Tutor"
		}

		const payload = await this.postJsonWithSecretScrubbing<{
			readonly choices?: ReadonlyArray<{
				readonly message?: { readonly content?: string }
			}>
		}>(
			this.provider,
			endpoint,
			headers,
			{
				model: this.model,
				messages: openAiMessages,
				...(expectJson
					? {
							response_format: { type: "json_object" }
						}
					: {})
			},
			signal
		)
		const text = payload.choices?.[0]?.message?.content
		if (typeof text !== "string" || text.trim().length === 0) {
			throw new Error(
				`${this.provider} API returned an empty completion choice.`
			)
		}
		return text
	}

	private async executeProviderRequest(
		options: TextOptions<Record<string, unknown>>,
		expectJson: boolean
	): Promise<string> {
		if (
			doesByokProviderRequireApiKey(this.provider) &&
			this.apiKey.length === 0
		) {
			throw new Error(
				"Vui lòng dán API Key BYOK của bạn trước khi giải bài."
			)
		}

		const systemText = (options.systemPrompts ?? []).join("\n\n").trim()
		const signal = options.request?.signal ?? options.abortController?.signal
		const lastMessageIdx = Math.max(0, options.messages.length - 1)

		if (this.provider === "gemini") {
			return this.executeGeminiRequest(
				options,
				systemText,
				expectJson,
				lastMessageIdx,
				signal
			)
		}
		if (this.provider === "anthropic") {
			return this.executeAnthropicRequest(
				options,
				systemText,
				expectJson,
				lastMessageIdx,
				signal
			)
		}
		return this.executeOpenAiCompatibleRequest(
			options,
			systemText,
			expectJson,
			lastMessageIdx,
			signal
		)
	}

	async *chatStream(
		options: TextOptions<Record<string, unknown>>
	): AsyncIterable<StreamChunk> {
		const runId = options.runId ?? this.generateId()
		const threadId = options.threadId ?? runId
		const messageId = `${runId}-msg`
		const now = Date.now()
		yield {
			type: EventType.RUN_STARTED,
			runId,
			threadId,
			timestamp: now
		}

		try {
			const text = await this.executeProviderRequest(options, false)
			yield {
				type: EventType.TEXT_MESSAGE_START,
				messageId,
				role: "assistant",
				timestamp: Date.now()
			}
			yield {
				type: EventType.TEXT_MESSAGE_CONTENT,
				messageId,
				delta: text,
				timestamp: Date.now()
			}
			yield {
				type: EventType.TEXT_MESSAGE_END,
				messageId,
				timestamp: Date.now()
			}
			yield {
				type: EventType.RUN_FINISHED,
				runId,
				threadId,
				timestamp: Date.now(),
				finishReason: "stop"
			}
		} catch (cause) {
			const rawMessage = cause instanceof Error ? cause.message : String(cause)
			const message = this.scrubErrorText(rawMessage)
			yield {
				type: EventType.RUN_ERROR,
				timestamp: Date.now(),
				message,
				error: { message }
			}
		}
	}

	async structuredOutput(
		options: StructuredOutputOptions<Record<string, unknown>>
	): Promise<StructuredOutputResult<unknown>> {
		const rawText = await this.executeProviderRequest(
			options.chatOptions,
			true
		)
		const cleaned = stripMarkdownJsonFence(rawText)
		const parsed: unknown = JSON.parse(cleaned)
		return {
			data: parsed,
			rawText: cleaned
		}
	}
}

export const ahademyKeyedByokAdapters = keyedAdapters({
	gemini: keyedAdapter(
		ahademyGeminiByokProvider,
		(apiKey) =>
			new AhademyByokTextAdapter(
				{ provider: "gemini", apiKey },
				BYOK_PROVIDER_CATALOG.gemini.defaultModel
			)
	),
	openai: keyedAdapter(
		ahademyOpenaiByokProvider,
		(apiKey) =>
			new AhademyByokTextAdapter(
				{ provider: "openai", apiKey },
				BYOK_PROVIDER_CATALOG.openai.defaultModel
			)
	),
	anthropic: keyedAdapter(
		ahademyAnthropicByokProvider,
		(apiKey) =>
			new AhademyByokTextAdapter(
				{ provider: "anthropic", apiKey },
				BYOK_PROVIDER_CATALOG.anthropic.defaultModel
			)
	),
	openrouter: keyedAdapter(
		ahademyOpenrouterByokProvider,
		(apiKey) =>
			new AhademyByokTextAdapter(
				{ provider: "openrouter", apiKey },
				BYOK_PROVIDER_CATALOG.openrouter.defaultModel
			)
	),
	ollama: keyedAdapter(
		ahademyOllamaByokProvider,
		(apiKey) =>
			new AhademyByokTextAdapter(
				{ provider: "ollama", apiKey },
				BYOK_PROVIDER_CATALOG.ollama.defaultModel
			)
	),
	lmstudio: keyedAdapter(
		ahademyLmstudioByokProvider,
		(apiKey) =>
			new AhademyByokTextAdapter(
				{ provider: "lmstudio", apiKey },
				BYOK_PROVIDER_CATALOG.lmstudio.defaultModel
			)
	)
})

export const makeByokTanStackAdapter = <
	const TModel extends string = string
>(
	options: ByokTanStackAdapterOptions & { readonly model?: TModel | undefined }
): AhademyByokTextAdapter<TModel> => {
	const resolvedKey = options.apiKey ?? ""
	const hasCustomModel =
		options.model !== undefined && options.model.trim().length > 0
	if (
		!hasCustomModel &&
		options.baseUrl === undefined &&
		options.fetchFn === undefined
	) {
		return ahademyKeyedByokAdapters[options.provider].create(
			resolvedKey
		) as AhademyByokTextAdapter<TModel>
	}
	const fallbackModel = BYOK_PROVIDER_CATALOG[options.provider]
		.defaultModel as TModel
	const resolvedModel = hasCustomModel
		? (normalizeByokModelSlug(options.model, options.provider) as TModel)
		: fallbackModel
	return new AhademyByokTextAdapter(options, resolvedModel)
}

export interface TanStackTutorBreakdownRequest extends StudentTutorContext {
	readonly adapter: AnyTextAdapter
	readonly threadId?: string | undefined
}

export const resolveTutorThreadId = (
	request: StudentTutorContext & { readonly threadId?: string | undefined }
): TutorThreadId => {
	if (request.threadId !== undefined && request.threadId.trim().length > 0) {
		return TutorThreadId.makeUnsafe(request.threadId.trim())
	}
	if (request.examQuestion !== undefined) {
		return TutorThreadId.makeUnsafe(
			`ahademy-byok-question-${request.examQuestion.questionId}`
		)
	}
	if (request.conceptId !== undefined) {
		return TutorThreadId.makeUnsafe(
			`ahademy-byok-concept-${request.conceptId}`
		)
	}
	return TutorThreadId.makeUnsafe("ahademy-byok-tutor-session")
}

export const generateByokHomeworkBreakdownWithTanStackAi = Effect.fn(
	"ByokTutor.generateByokHomeworkBreakdownWithTanStackAi"
)(function*(request: TanStackTutorBreakdownRequest) {
	const rawResult = yield* chat({
		adapter: request.adapter,
		threadId: resolveTutorThreadId(request),
		systemPrompts: [STUDENT_TUTOR_BASE_SYSTEM_PROMPT],
		messages: [buildTanStackTutorUserMessage(request)],
		outputSchema: ByokHomeworkBreakdownToolSchema,
		stream: false
	})

	const breakdown = yield* Schema.decodeUnknownEffect(
		ByokHomeworkBreakdownSchema
	)(rawResult).pipe(
		Effect.mapError(
			(schemaError) =>
				new AIError({
					message: `Schema validation failed for ByokHomeworkBreakdown: ${schemaError.message}`,
					cause: schemaError
				})
		)
	)

	yield* validateBackwardTree(breakdown.backwardTree).pipe(
		Effect.mapError(
			(graphError) =>
				new AIError({
					message: graphError.message,
					cause: graphError
				})
		)
	)
	const validateBreakdownStemField = (markdown: string) =>
		validateMarkdownStemBlocks(markdown).pipe(
			Effect.mapError(
				(stemError) =>
					new AIError({
						message: stemError.message,
						cause: stemError
					})
			)
		)

	const stemMarkdownFields: ReadonlyArray<string> = [
		breakdown.realWorldHook.explanationMarkdown,
		breakdown.analogyBlock.bodyMarkdown,
		...(breakdown.socraticHints ?? []).map((hint) => hint.hintMarkdown),
		...(breakdown.commonTrapWarning !== undefined
			? [breakdown.commonTrapWarning]
			: [])
	]
	for (const markdownField of stemMarkdownFields) {
		yield* validateBreakdownStemField(markdownField)
	}

	return breakdown
})

export const formatBreakdownForFollowUpHistory = (
	breakdown: ByokHomeworkBreakdown
): string => {
	const parts: Array<string> = [
		`### ${breakdown.title}`,
		breakdown.realWorldHook.explanationMarkdown,
		`#### ${breakdown.analogyBlock.title}`,
		breakdown.analogyBlock.bodyMarkdown
	]
	if (
		breakdown.socraticHints !== undefined &&
		breakdown.socraticHints.length > 0
	) {
		parts.push(
			"#### Gợi ý Socratic:",
			...breakdown.socraticHints.map(
				(hint, idx) =>
					`${idx + 1}. (${hint.stage}) ${hint.title}: ${hint.hintMarkdown} — ${hint.guidingQuestion}`
			)
		)
	}
	if (
		breakdown.suggestedFollowUpQuestions !== undefined &&
		breakdown.suggestedFollowUpQuestions.length > 0
	) {
		parts.push(
			"#### Câu hỏi gợi mở tiếp theo:",
			...breakdown.suggestedFollowUpQuestions.map(
				(question, idx) => `${idx + 1}. ${question}`
			)
		)
	}
	parts.push(
		"#### Trình bày xuôi:",
		...breakdown.forwardExecution.steps.map(
			(step) =>
				`Bước ${step.stepNumber}: ${step.description} ($${step.latexExpression}$)`
		),
		`Đáp số: ${breakdown.forwardExecution.finalAnswerText}`
	)
	return parts.join("\n\n")
}

export const buildTutorFollowUpHistoryMessages = (
	input: StudentTutorContext & {
		readonly breakdown: ByokHomeworkBreakdown | null
		readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	}
): ReadonlyArray<{
	readonly role: "user" | "assistant"
	readonly content: string
}> => {
	if (input.breakdown === null && input.followUpMessages.length === 0) {
		return []
	}
	const history: Array<{
		readonly role: "user" | "assistant"
		readonly content: string
	}> = [
		{
			role: "user",
			content: buildUserMessageText(input)
		}
	]
	if (input.breakdown !== null) {
		history.push({
			role: "assistant",
			content: formatBreakdownForFollowUpHistory(input.breakdown)
		})
	}
	for (const turn of input.followUpMessages) {
		history.push({
			role: turn.role,
			content: turn.content
		})
	}
	return history
}

export interface TanStackTutorFollowUpRequest extends StudentTutorContext {
	readonly adapter: AnyTextAdapter
	readonly threadId?: string | undefined
	readonly priorMessages?:
		| ReadonlyArray<{
				readonly role: "user" | "assistant"
				readonly content: string
		  }>
		| undefined
}

export const streamByokFollowUpWithTanStackAi = (
	request: TanStackTutorFollowUpRequest
): Stream.Stream<StreamChunk, AIError> => {
	const historyMessages: Array<ModelMessage> = (
		request.priorMessages ?? []
	).map((msg) => ({
		role: msg.role,
		content: msg.content
	}))

	const latestUserMessage: ModelMessage =
		historyMessages.length > 0
			? {
					role: "user",
					content: request.studentQuestion.trim()
				}
			: buildTanStackTutorUserMessage(request)

	return chat({
		adapter: request.adapter,
		threadId: resolveTutorThreadId(request),
		systemPrompts: [STUDENT_TUTOR_BASE_SYSTEM_PROMPT],
		messages: [...historyMessages, latestUserMessage]
	})
}

export const askByokFollowUpWithTanStackAi = Effect.fn(
	"ByokTutor.askByokFollowUpWithTanStackAi"
)(function*(request: TanStackTutorFollowUpRequest) {
	const chunks = yield* Stream.runCollect(
		streamByokFollowUpWithTanStackAi(request)
	)
	const deltas: Array<string> = []
	for (const chunk of chunks) {
		if (
			chunk.type === EventType.TEXT_MESSAGE_CONTENT &&
			typeof chunk.delta === "string"
		) {
			deltas.push(chunk.delta)
		}
	}
	return deltas.join("").trim()
})

export interface ImportedExerciseCandidate {
	readonly candidateId: string
	readonly label: string
	readonly sectionLabel: string
	readonly questionType:
		| "multiple_choice"
		| "true_false_cluster"
		| "short_response"
		| "freeform"
	readonly promptMarkdown: string
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
}

const QUESTION_SPLIT_REGEX =
	/(?:^|\n)(?=(?:Câu|Bài|Question|Problem)\s+\d+\s*[.:)-])/giu

const QUESTION_HEADER_PREFIX_REGEX =
	/^((?:Câu|Bài|Question|Problem)\s+\d+)\s*[.:)-]?\s*/iu

export const splitMultiQuestionExerciseText = (
	rawText: string
): ReadonlyArray<ImportedExerciseCandidate> => {
	const normalized = rawText.replace(/\r\n/g, "\n").trim()
	if (normalized.length === 0) {
		return []
	}

	const rawSegments = normalized
		.split(QUESTION_SPLIT_REGEX)
		.map((segment) => segment.trim())
		.filter((segment) => segment.length > 0)

	const questionSegments =
		rawSegments.length > 1 &&
		rawSegments[0] !== undefined &&
		!QUESTION_HEADER_PREFIX_REGEX.test(rawSegments[0])
			? rawSegments.slice(1)
			: rawSegments

	if (questionSegments.length <= 1) {
		return [
			{
				candidateId: "import-text-1",
				label: "Câu 1",
				sectionLabel: "Tự nhập / Dán nhanh",
				questionType: "freeform",
				promptMarkdown: normalized
			}
		]
	}

	return questionSegments.map((segment, idx) => {
		const headerMatch = segment.match(QUESTION_HEADER_PREFIX_REGEX)
		const label = headerMatch?.[1]?.trim() ?? `Câu ${idx + 1}`
		const hasMcqOptions =
			/\bA\s*[.)]/u.test(segment) &&
			/\bB\s*[.)]/u.test(segment) &&
			/\bC\s*[.)]/u.test(segment)
		return {
			candidateId: `import-text-${idx + 1}`,
			label,
			sectionLabel: hasMcqOptions
				? "PHẦN I — Trắc nghiệm"
				: "Tự luận / Trả lời ngắn",
			questionType: hasMcqOptions ? "multiple_choice" : "freeform",
			promptMarkdown: segment
		}
	})
}

export const examQuestionsToImportCandidates = (
	questions: ReadonlyArray<ExamQuestion>
): ReadonlyArray<ImportedExerciseCandidate> =>
	questions.map((question, idx) =>
		matchExamQuestion<ImportedExerciseCandidate>(question, {
			MultipleChoiceQuestion: (mcq) => ({
				candidateId: `import-exam-${mcq.questionId}`,
				label: `Câu ${idx + 1} (${mcq.questionId})`,
				sectionLabel: "PHẦN I — Trắc nghiệm 4 lựa chọn",
				questionType: "multiple_choice",
				promptMarkdown: [
					mcq.promptMarkdown,
					...mcq.options.map(
						(choice, cIdx) => `${String.fromCharCode(65 + cIdx)}. ${choice}`
					)
				].join("\n"),
				examQuestion: mcq,
				referenceSolutionMarkdown: mcq.explanationMarkdown
			}),
			TrueFalseClusterQuestion: (tf) => ({
				candidateId: `import-exam-${tf.questionId}`,
				label: `Câu ${idx + 1} (${tf.questionId})`,
				sectionLabel: "PHẦN II — Đúng / Sai chùm 4 mệnh đề",
				questionType: "true_false_cluster",
				promptMarkdown: [
					tf.promptMarkdown,
					...tf.statements.map(
						(stmt, sIdx) =>
							`${String.fromCharCode(97 + sIdx)}) ${stmt.textMarkdown}`
					)
				].join("\n"),
				examQuestion: tf,
				referenceSolutionMarkdown: tf.explanationMarkdown
			}),
			ShortResponseQuestion: (sr) => ({
				candidateId: `import-exam-${sr.questionId}`,
				label: `Câu ${idx + 1} (${sr.questionId})`,
				sectionLabel: "PHẦN III — Trả lời ngắn",
				questionType: "short_response",
				promptMarkdown: sr.promptMarkdown,
				examQuestion: sr,
				referenceSolutionMarkdown: `Đáp số: ${sr.expectedNumericAnswer} (±${sr.tolerance}). ${sr.explanationMarkdown}`
			})
		})
	)

export type StructuredManualQuestionInput =
	| {
			readonly questionId?: string | undefined
			readonly questionType: "multiple_choice"
			readonly promptMarkdown: string
			readonly choices: readonly [string, string, string, string]
			readonly correctChoiceIndex: 0 | 1 | 2 | 3
			readonly explanationMarkdown?: string | undefined
	  }
	| {
			readonly questionId?: string | undefined
			readonly questionType: "true_false_cluster"
			readonly promptMarkdown: string
			readonly statements: readonly [
				{
					readonly promptMarkdown: string
					readonly isTrue: boolean
				},
				{
					readonly promptMarkdown: string
					readonly isTrue: boolean
				},
				{
					readonly promptMarkdown: string
					readonly isTrue: boolean
				},
				{
					readonly promptMarkdown: string
					readonly isTrue: boolean
				}
			]
			readonly explanationMarkdown?: string | undefined
	  }
	| {
			readonly questionId?: string | undefined
			readonly questionType: "short_response"
			readonly promptMarkdown: string
			readonly expectedNumericAnswer: number
			readonly tolerance?: number | undefined
			readonly explanationMarkdown?: string | undefined
	  }

export const buildStructuredManualExamQuestion = (
	input: StructuredManualQuestionInput
): ExamQuestion => {
	const rawId =
		input.questionId !== undefined && input.questionId.trim().length > 0
			? input.questionId.trim()
			: `q-manual-${Date.now()}`
	const questionId = QuestionId.makeUnsafe(rawId)

	switch (input.questionType) {
		case "multiple_choice": {
			const result: MultipleChoiceQuestion = {
				_tag: "MultipleChoiceQuestion",
				questionId,
				promptMarkdown: input.promptMarkdown.trim() || "Câu hỏi trắc nghiệm",
				options: [
					input.choices[0].trim() || "Phương án A",
					input.choices[1].trim() || "Phương án B",
					input.choices[2].trim() || "Phương án C",
					input.choices[3].trim() || "Phương án D"
				],
				correctOptionIndex: input.correctChoiceIndex,
				explanationMarkdown:
					input.explanationMarkdown?.trim() ||
					"Học sinh tự nhập câu hỏi trắc nghiệm."
			}
			return result
		}
		case "true_false_cluster": {
			const makeStmt = (
				stmt: {
					readonly promptMarkdown: string
					readonly isTrue: boolean
				},
				suffix: string
			) => ({
				textMarkdown: stmt.promptMarkdown.trim() || `Mệnh đề ${suffix}`,
				isTrue: stmt.isTrue
			})
			const result: TrueFalseClusterQuestion = {
				_tag: "TrueFalseClusterQuestion",
				questionId,
				promptMarkdown: input.promptMarkdown.trim() || "Câu hỏi Đúng/Sai chùm",
				statements: [
					makeStmt(input.statements[0], "a"),
					makeStmt(input.statements[1], "b"),
					makeStmt(input.statements[2], "c"),
					makeStmt(input.statements[3], "d")
				],
				explanationMarkdown:
					input.explanationMarkdown?.trim() ||
					"Học sinh tự nhập câu hỏi Đúng/Sai."
			}
			return result
		}
		case "short_response": {
			const result: ShortResponseQuestion = {
				_tag: "ShortResponseQuestion",
				questionId,
				promptMarkdown: input.promptMarkdown.trim() || "Câu hỏi trả lời ngắn",
				expectedNumericAnswer: Number.isFinite(input.expectedNumericAnswer)
					? input.expectedNumericAnswer
					: 0,
				tolerance:
					input.tolerance !== undefined && Number.isFinite(input.tolerance)
						? input.tolerance
						: 0.01,
				explanationMarkdown:
					input.explanationMarkdown?.trim() ||
					"Học sinh tự nhập câu hỏi trả lời ngắn."
			}
			return result
		}
	}
}

export const TUTOR_THREADS_STORAGE_KEY = "ahademy:tutor-threads:v1"
export const TUTOR_THREADS_STORAGE_VERSION = 1

export const TutorFollowUpTurnSchema = Schema.Struct({
	id: Schema.String,
	role: Schema.Literals(["user", "assistant"]),
	content: Schema.String
})
export type TutorFollowUpTurn = typeof TutorFollowUpTurnSchema.Type

export interface DeriveTutorSuggestedFollowUpsInput {
	readonly breakdown: ByokHomeworkBreakdown | null
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly fallbackQuestions?: ReadonlyArray<string> | undefined
}

export const extractQuestionsFromAssistantMarkdown = (
	markdown: string
): ReadonlyArray<string> => {
	const results: Array<string> = []
	const lines = markdown.split(/\r?\n/u)
	for (const rawLine of lines) {
		const strippedLine = rawLine
			.trim()
			.replace(/^(?:[#>*+-]+|\d+[.)])\s*/u, "")
			.trim()
		if (strippedLine.length === 0) {
			continue
		}
		const segments = strippedLine.split(
			/(?<=[.!?])\s+(?=[A-ZÀÁẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬĐÈÉẺẼẸÊẾỀỂỄỆÌÍỈĨỊÒÓỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÙÚỦŨỤƯỨỪỬỮỰỲÝỶỸỴ"“‘(])/u
		)
		for (const rawSegment of segments) {
			const cleaned = rawSegment
				.trim()
				.replace(/^(?:[#>*+-]+|\d+[.)])\s*/u, "")
				.replace(/^\*{1,2}|\*{1,2}$/gu, "")
				.trim()
			if (
				cleaned.endsWith("?") &&
				cleaned.length >= 12 &&
				cleaned.length <= 180
			) {
				results.push(cleaned)
			}
		}
	}
	return results
}

export const deriveTutorSuggestedFollowUps = (
	input: DeriveTutorSuggestedFollowUpsInput
): ReadonlyArray<string> => {
	const askedSet = new Set(
		input.followUpMessages
			.filter((msg) => msg.role === "user")
			.map((msg) => msg.content.trim().toLowerCase())
			.filter((text) => text.length > 0)
	)
	let latestAssistantMarkdown = ""
	for (let idx = input.followUpMessages.length - 1; idx >= 0; idx -= 1) {
		const turn = input.followUpMessages[idx]
		if (turn !== undefined && turn.role === "assistant") {
			latestAssistantMarkdown = turn.content
			break
		}
	}
	const assistantFollowUpCandidates =
		latestAssistantMarkdown.trim().length > 0
			? extractQuestionsFromAssistantMarkdown(latestAssistantMarkdown)
			: []
	const candidates: Array<string> = [
		...assistantFollowUpCandidates,
		...(input.breakdown?.suggestedFollowUpQuestions ?? []),
		...(input.breakdown?.socraticHints?.map((hint) => hint.guidingQuestion) ??
			[]),
		...(input.fallbackQuestions ?? [])
	]
	const result: Array<string> = []
	const seen = new Set<string>()
	for (const raw of candidates) {
		const trimmed = raw.trim()
		if (trimmed.length === 0) {
			continue
		}
		const normalized = trimmed.toLowerCase()
		if (askedSet.has(normalized) || seen.has(normalized)) {
			continue
		}
		seen.add(normalized)
		result.push(trimmed)
		if (result.length >= 3) {
			break
		}
	}
	return result
}

export interface TutorTimelineMinimapItem {
	readonly id: string
	readonly turnNumber: number
	readonly userMessageId: string
	readonly userText: string
	readonly assistantText: string
}

const compactMinimapPreviewText = (raw: string, maxChars = 140): string => {
	const collapsed = raw.replace(/\s+/g, " ").trim()
	if (collapsed.length <= maxChars) {
		return collapsed
	}
	return `${collapsed.slice(0, maxChars - 1).trimEnd()}…`
}

export const deriveTutorTimelineMinimapItems = (
	followUpMessages: ReadonlyArray<TutorFollowUpTurn>
): ReadonlyArray<TutorTimelineMinimapItem> => {
	const items: Array<TutorTimelineMinimapItem> = []
	for (let index = 0; index < followUpMessages.length; index += 1) {
		const turn = followUpMessages[index]
		if (turn === undefined || turn.role !== "user") {
			continue
		}
		const userText = compactMinimapPreviewText(turn.content)
		if (userText.length === 0) {
			continue
		}
		const assistantSegments: Array<string> = []
		for (
			let nextIdx = index + 1;
			nextIdx < followUpMessages.length;
			nextIdx += 1
		) {
			const nextTurn = followUpMessages[nextIdx]
			if (nextTurn === undefined) {
				continue
			}
			if (nextTurn.role === "user") {
				break
			}
			const compacted = compactMinimapPreviewText(nextTurn.content)
			if (compacted.length > 0) {
				assistantSegments.push(compacted)
			}
		}
		const turnNumber = items.length + 1
		items.push({
			id: `minimap-${turn.id}`,
			turnNumber,
			userMessageId: turn.id,
			userText,
			assistantText: compactMinimapPreviewText(assistantSegments.join(" "))
		})
	}
	return items
}

export interface RewindTutorFollowUpResult {
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly recalledDraft: string
	readonly displacedDraft: string | null
}

export const rewindTutorFollowUpToMessage = (input: {
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly targetUserMessageId: string
	readonly currentDraft?: string | undefined
}): RewindTutorFollowUpResult | null => {
	const targetIndex = input.followUpMessages.findIndex(
		(msg) => msg.role === "user" && msg.id === input.targetUserMessageId
	)
	if (targetIndex < 0) {
		return null
	}
	const targetTurn = input.followUpMessages[targetIndex]
	if (targetTurn === undefined) {
		return null
	}
	const recalledDraft = targetTurn.content.trim()
	const trimmedCurrent = (input.currentDraft ?? "").trim()
	const displacedDraft =
		trimmedCurrent.length > 0 && trimmedCurrent !== recalledDraft
			? trimmedCurrent
			: null
	return {
		followUpMessages: input.followUpMessages.slice(0, targetIndex),
		recalledDraft,
		displacedDraft
	}
}

export interface TutorPromptHistoryState {
	readonly cursorIndex: number | null
	readonly savedLiveDraft: string
}

export interface StepTutorPromptHistoryResult {
	readonly nextDraft: string
	readonly nextState: TutorPromptHistoryState
}

export const stepTutorPromptHistory = (input: {
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
	readonly currentDraft: string
	readonly state: TutorPromptHistoryState
	readonly direction: "up" | "down"
}): StepTutorPromptHistoryResult | null => {
	if (
		input.direction === "down" &&
		input.state.cursorIndex === null &&
		input.state.savedLiveDraft.trim().length > 0
	) {
		return {
			nextDraft: input.state.savedLiveDraft,
			nextState: {
				cursorIndex: null,
				savedLiveDraft: ""
			}
		}
	}
	const userPrompts: Array<string> = []
	for (const turn of input.followUpMessages) {
		if (turn.role !== "user") {
			continue
		}
		const trimmed = turn.content.trim()
		if (trimmed.length === 0) {
			continue
		}
		if (userPrompts[userPrompts.length - 1] !== trimmed) {
			userPrompts.push(trimmed)
		}
	}
	if (userPrompts.length === 0) {
		return null
	}
	if (input.direction === "up") {
		if (input.state.cursorIndex === null) {
			const nextCursor = userPrompts.length - 1
			const nextDraft = userPrompts[nextCursor]
			if (nextDraft === undefined) {
				return null
			}
			return {
				nextDraft,
				nextState: {
					cursorIndex: nextCursor,
					savedLiveDraft:
						input.state.savedLiveDraft.trim().length > 0
							? input.state.savedLiveDraft
							: input.currentDraft
				}
			}
		}
		const nextCursor = Math.max(0, input.state.cursorIndex - 1)
		const nextDraft = userPrompts[nextCursor]
		if (nextDraft === undefined) {
			return null
		}
		return {
			nextDraft,
			nextState: {
				cursorIndex: nextCursor,
				savedLiveDraft: input.state.savedLiveDraft
			}
		}
	}

	if (input.state.cursorIndex === null) {
		return null
	}
	const nextCursor = input.state.cursorIndex + 1
	if (nextCursor >= userPrompts.length) {
		return {
			nextDraft: input.state.savedLiveDraft,
			nextState: {
				cursorIndex: null,
				savedLiveDraft: ""
			}
		}
	}
	const nextDraft = userPrompts[nextCursor]
	if (nextDraft === undefined) {
		return null
	}
	return {
		nextDraft,
		nextState: {
			cursorIndex: nextCursor,
			savedLiveDraft: input.state.savedLiveDraft
		}
	}
}

export const PersistedTutorThreadDraftSchema = Schema.Struct({
	queueItemId: Schema.String,
	threadId: Schema.optional(TutorThreadId),
	label: Schema.String,
	sectionLabel: Schema.String,
	studentQuestion: Schema.String,
	studentAttemptMarkdown: Schema.String,
	followUpDraft: Schema.optional(Schema.String),
	examQuestion: Schema.optional(ExamQuestion),
	referenceSolutionMarkdown: Schema.optional(Schema.String),
	attachments: Schema.Array(ByokQuestionAttachmentSchema),
	breakdown: Schema.NullOr(ByokHomeworkBreakdown),
	unlockedHintCount: Schema.Number,
	isSolutionRevealed: Schema.Boolean,
	followUpMessages: Schema.Array(TutorFollowUpTurnSchema),
	modelSelectionByProvider: Schema.optional(
		Schema.Record(Schema.String, ByokModelSelectionSchema)
	),
	activeProvider: Schema.optional(ByokProviderKind),
	modelSelectionExplicit: Schema.optional(Schema.Boolean)
})
export type PersistedTutorThreadDraft = Omit<
	typeof PersistedTutorThreadDraftSchema.Type,
	"breakdown"
> & {
	readonly breakdown: ByokHomeworkBreakdown | null
}

export const PersistedTutorThreadStoreStateSchema = Schema.Struct({
	threads: Schema.Array(PersistedTutorThreadDraftSchema),
	activeQueueItemId: Schema.String,
	stickyModelSelectionByProvider: Schema.Record(
		Schema.String,
		ByokModelSelectionSchema
	),
	stickyActiveProvider: ByokProviderKind
})
export type PersistedTutorThreadStoreState = Omit<
	typeof PersistedTutorThreadStoreStateSchema.Type,
	"threads"
> & {
	readonly threads: ReadonlyArray<PersistedTutorThreadDraft>
}

export const PersistedTutorThreadStoreStorageSchema = Schema.Struct({
	version: Schema.Number,
	state: PersistedTutorThreadStoreStateSchema
})
export type PersistedTutorThreadStoreStorage =
	typeof PersistedTutorThreadStoreStorageSchema.Type

const decodeTutorThreadStorageOption = Schema.decodeUnknownOption(
	PersistedTutorThreadStoreStorageSchema
)

export const tutorThreadHasUserContent = (thread: {
	readonly studentQuestion: string
	readonly studentAttemptMarkdown: string
	readonly followUpDraft?: string | undefined
	readonly attachments: ReadonlyArray<ByokQuestionAttachment>
	readonly breakdown: ByokHomeworkBreakdown | null
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
}): boolean =>
	thread.studentQuestion.trim().length > 0 ||
	thread.studentAttemptMarkdown.trim().length > 0 ||
	(thread.followUpDraft?.trim().length ?? 0) > 0 ||
	thread.attachments.length > 0 ||
	thread.breakdown !== null ||
	thread.followUpMessages.length > 0

export const applyStickyModelSelectionToTutorThread = <
	T extends {
		readonly queueItemId: string
		readonly modelSelectionByProvider?:
			| Partial<Readonly<Record<ByokProviderKind, ByokModelSelection>>>
			| undefined
		readonly activeProvider?: ByokProviderKind | undefined
		readonly modelSelectionExplicit?: boolean | undefined
	}
>(
	thread: T,
	stickyMap: Partial<Readonly<Record<ByokProviderKind, ByokModelSelection>>>,
	stickyActiveProvider: ByokProviderKind
): T => {
	if (thread.modelSelectionExplicit === true) {
		return thread
	}
	return {
		...thread,
		modelSelectionByProvider: {
			...thread.modelSelectionByProvider,
			...stickyMap
		},
		activeProvider: stickyActiveProvider
	}
}

export const setTutorThreadModelSelection = <
	T extends {
		readonly queueItemId: string
		readonly modelSelectionByProvider?:
			| Partial<Readonly<Record<ByokProviderKind, ByokModelSelection>>>
			| undefined
		readonly activeProvider?: ByokProviderKind | undefined
		readonly modelSelectionExplicit?: boolean | undefined
	}
>(
	thread: T,
	selection: ByokModelSelection,
	options?: {
		readonly explicit?: boolean | undefined
	}
): T => {
	const normalized = createByokModelSelection(
		selection.provider,
		selection.model
	)
	const nextMap: Partial<Record<ByokProviderKind, ByokModelSelection>> = {
		...thread.modelSelectionByProvider,
		[normalized.provider]: normalized
	}
	return {
		...thread,
		modelSelectionByProvider: nextMap,
		activeProvider: normalized.provider,
		...(options?.explicit === true ? { modelSelectionExplicit: true } : {})
	}
}

const normalizePersistedModelSelectionMap = (
	rawMap: Readonly<Record<string, ByokModelSelection>> | undefined
): Record<string, ByokModelSelection> => {
	if (rawMap === undefined) {
		return {}
	}
	const next: Record<string, ByokModelSelection> = {}
	for (const [key, selection] of Object.entries(rawMap)) {
		next[key] = createByokModelSelection(selection.provider, selection.model)
	}
	return next
}

export const decodePersistedTutorThreadStore = (
	rawJson: string | null | undefined
): PersistedTutorThreadStoreState | null => {
	if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
		return null
	}
	try {
		const parsed: unknown = JSON.parse(rawJson)
		const decoded = decodeTutorThreadStorageOption(parsed)
		if (Option.isNone(decoded)) {
			return null
		}
		if (decoded.value.version !== TUTOR_THREADS_STORAGE_VERSION) {
			return null
		}
		const rawState = decoded.value.state
		return {
			...rawState,
			stickyModelSelectionByProvider: normalizePersistedModelSelectionMap(
				rawState.stickyModelSelectionByProvider
			),
			threads: rawState.threads.map((thread) => ({
				...thread,
				...(thread.modelSelectionByProvider !== undefined
					? {
							modelSelectionByProvider: normalizePersistedModelSelectionMap(
								thread.modelSelectionByProvider
							)
						}
					: {})
			}))
		}
	} catch {
		return null
	}
}

export const encodePersistedTutorThreadStore = (
	state: PersistedTutorThreadStoreState
): string =>
	JSON.stringify({
		version: TUTOR_THREADS_STORAGE_VERSION,
		state
	})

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
		yield* validateMarkdownStemBlocks(
			breakdown.realWorldHook.explanationMarkdown
		)
		yield* validateMarkdownStemBlocks(breakdown.analogyBlock.bodyMarkdown)
		return breakdown
	})

export const askByokFollowUpQuestion = (
	context: StudentTutorContext
): Effect.Effect<string, AiError.AiError, LanguageModel.LanguageModel> =>
	Effect.gen(function*() {
		const chatSession = yield* Chat.fromPrompt([
			{
				role: "system",
				content: STUDENT_TUTOR_BASE_SYSTEM_PROMPT
			}
		])
		const response = yield* chatSession.generateText({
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
	readonly candidates?:
		| ReadonlyArray<{
				readonly content?:
					| {
							readonly parts?:
								| ReadonlyArray<{
										readonly text?: string | undefined
								  }>
								| undefined
					  }
					| undefined
		  }>
		| undefined
}

const extractPromptTextForGemini = (
	prompt: Prompt.Prompt
): {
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
				message:
					"Vui lòng dán Google AI Studio Gemini API key của bạn trước khi giải bài."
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

					if (trimmedKey.length === 0) {
						return yield* new AiError.AiError({
							module: "GeminiByokLanguageModel",
							method: "generateText",
							reason: new AiError.InvalidUserInputError({
								description:
									"Missing Google AI Studio Gemini API key in browser storage"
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
							fetchImpl(endpoint, {
								method: "POST",
								headers: {
									"Content-Type": "application/json",
									"x-goog-api-key": trimmedKey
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
									method: "POST",
									url: endpoint,
									description: scrubSecrets(String(cause), [
										trimmedKey,
										encodeURIComponent(trimmedKey)
									])
								})
							})
					})

					if (!response.ok) {
						const errBody = yield* Effect.tryPromise({
							try: () => response.text(),
							catch: () => ""
						}).pipe(Effect.orElseSucceed(() => ""))
						const scrubbedBody = scrubSecrets(errBody, [
							trimmedKey,
							encodeURIComponent(trimmedKey)
						])
						return yield* new AiError.AiError({
							module: "GeminiByokLanguageModel",
							method: "generateText",
							reason: AiError.reasonFromHttpStatus({
								status: response.status,
								description: `Gemini API HTTP ${response.status}${scrubbedBody.length > 0 ? `: ${scrubbedBody}` : ""}`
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
