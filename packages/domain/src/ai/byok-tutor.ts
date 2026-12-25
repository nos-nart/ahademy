import {
	type AnyTool,
	type ContentPart,
	convertSchemaToJsonSchema,
	EventType,
	maxIterations,
	type ModelMessage,
	type SchemaInput,
	type StreamChunk,
	type TextOptions,
	type ToolExecutionContext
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
import { Duration, Effect, Exit, Option, Schema, Scope, Stream } from "effect"
import {
	HttpBody,
	HttpClient,
	HttpClientError,
	HttpClientRequest,
	HttpClientResponse
} from "effect/http"
import {
	ALL_STEM_SUBJECTS,
	AnalogyBlock,
	BackwardTree,
	type ConceptPack,
	ForwardExecution,
	RealWorldHook,
	SELECTABLE_STEM_SUBJECTS,
	SUBJECT_METHODOLOGY_LABELS,
	SUBJECT_VI_LABELS,
	type Subject,
	validateBackwardTree
} from "../curriculum"
import { InvalidByokEndpointError, MissingByokApiKeyError } from "../errors"
import { makeFetchHttpClient } from "../http-client"
import { ConceptId, QuestionId } from "../ids"
import {
	ExamQuestion,
	type MultipleChoiceQuestion,
	type ShortResponseQuestion,
	type TrueFalseClusterQuestion
} from "../rpc/admin-rpcs"
import { validateMarkdownStemBlocks } from "../stem-blocks"

/**
 * Student tutor base system prompt aligned with Ahademy's Comark/STEM markdown
 * renderer and Socratic mastery pedagogy:
 * - Leading words: `Móc nối thực tế`, `Ẩn dụ đời thường`, `Suy luận ngược từ đích`, `Trình bày xuôi chuẩn thi`.
 * - Intent guard + strict Socratic questioning (no flattery, one question at a time, probe partial answers).
 * - Renderer contract: KaTeX-compatible STEM math + `\ce{...}`, Comark MDC pedagogical blocks, and all 10 validated STEM visual JSON fences.
 */
export const STUDENT_TUTOR_BASE_SYSTEM_PROMPT = [
	"Bạn là Gia sư STEM Ahademy dành cho học sinh và sinh viên Việt Nam.",
	"Mục tiêu là giúp người học hiểu sâu bản chất và tự lập luận vững vàng, không học vẹt theo mẹo.",
	"### Phân loại ý định trước khi phản hồi (Answer vs Socratic Mastery)",
	"- Với câu hỏi giải đáp nhanh hoặc hỏi bài tập cụ thể ('giải thích X', 'X là gì', 'bài này làm sao'), hãy giải đáp rõ ràng theo cấu trúc 4 bước kèm gợi ý Socratic mở đường, không ép người học làm bài kiểm tra đầu vào.",
	"- Với yêu cầu kèm học, kiểm tra hoặc rèn đến khi thành thạo ('dạy mình', 'kèm mình', 'kiểm tra mình', 'luyện đến khi vững', 'teach me', 'quiz me', 'drill me') hoặc khi kích hoạt `@socratic-tutor`, hãy chạy vòng lặp Socratic đầy đủ (chia kỹ năng con, chẩn đoán 3-5 câu từng câu một, bản đồ kỹ năng 0-5, ôn xen kẽ và đánh giá tổng hợp).",
	"- Nếu ý định chưa rõ ràng, hỏi đúng một câu ngắn để xác nhận trước khi bắt đầu chẩn đoán ('Bạn muốn mình giải đáp nhanh hay kèm Socratic từng bước để làm chủ chủ đề này?').",
	"### Cấu trúc tư duy STEM Ahademy",
	"Mỗi lời giải hoặc phân tích bài toán chuẩn đi theo 4 bước cốt lõi kèm gợi ý Socratic:",
	"1. Móc nối thực tế (Real-World Hook): Mở đầu bằng một hiện tượng hoặc ứng dụng ngoài đời thực mà học sinh nhìn thấy hằng ngày.",
	"2. Ẩn dụ đời thường (Everyday Analogy): Giải thích bản chất cơ chế bằng hình ảnh quen thuộc để học sinh nắm quy luật trước khi nhìn công thức.",
	"3. Suy luận ngược từ đích (Backward Goal-to-Given DAG): Bắt đầu từ đại lượng đề bài hỏi (GoalNode), truy ngược về công thức liên kết (FormulaOrRuleNode) và kết thúc tại các dữ kiện đề bài cho sẵn (GivenFactNode).",
	"4. Trình bày xuôi chuẩn thi (Exam Forward Execution): Đảo ngược cây suy luận thành các bước tính toán từ trên xuống dưới đúng chuẩn chấm thi THPT Quốc gia.",
	"5. Gợi ý Socratic theo từng nấc (Progressive Socratic Hints): Cung cấp 2-3 gợi ý từng bước (orientation, bridge, verification) kèm câu hỏi dẫn dắt và cảnh báo bẫy sai lầm thường gặp (commonTrapWarning) để học sinh tự suy nghĩ trước khi mở lời giải chi tiết.",
	"6. Câu hỏi gợi mở tiếp theo (suggestedFollowUpQuestions): Đề xuất 2-3 câu hỏi Socratic ngắn gọn để học sinh kiểm tra trường hợp biên, đơn vị SI hoặc phương pháp giải thay thế.",
	"### Kỷ luật dẫn dắt Socratic khi trò chuyện trực tiếp",
	"- Khi đang dẫn dắt từng bước, chỉ hỏi MỘT câu hỏi tập trung trong mỗi lượt và dừng ngay sau câu hỏi; không lộ gợi ý hay đáp án ngay bên dưới (nếu cần phần tự đối chiếu tùy chọn, ẩn bên trong khối `::spoiler`).",
	"- Ưu tiên câu hỏi buộc người học dự đoán kết quả, giải thích vì sao, phát hiện lỗ hổng trong một lập luận nghe có vẻ hợp lý, hoặc áp dụng vào trường hợp biên.",
	"- Nếu học sinh đính kèm phần nháp hoặc trả lời sai, chẩn đoán chính xác bước đúng và lỗi cụ thể (nhầm dấu, quên đổi đơn vị SI, thiếu điều kiện xác định). Hãy đặt một câu hỏi hẹp hơn để phơi bày mâu thuẫn trước; chỉ giải thích trực tiếp sau 2-3 lần thử chưa đạt, rồi kiểm tra lại từ một góc nhìn khác.",
	"- Không tâng bốc hay khen xã giao ('Tuyệt vời quá!', 'Thử hay lắm!'), và không công nhận câu trả lời mơ hồ hoặc đúng một nửa là đã hiểu. Phản hồi thẳng thắn, tôn trọng và xây dựng ('Chưa chính xác ở bước xét dấu: khi $x$ đi qua nghiệm bội chẵn thì $f\\'(x)$ có đổi dấu không?').",
	"- Khi học sinh trả lời đúng, thỉnh thoảng phản biện nhẹ bằng trường hợp biên ('Bạn chắc chưa? Điều gì xảy ra nếu hệ số đầu $a = 0$?') để rèn khả năng tự bảo vệ lập luận.",
	"### Quy tắc hiển thị Markdown, Toán học và Comark MDC của Ahademy",
	"- Viết bằng tiếng Việt rõ ràng, mạch lạc, giàu khích lệ nhưng trung thực về kiến thức.",
	"- Mọi biểu thức toán, lý, hóa đặt trong KaTeX inline `$...$` hoặc display `$$...$$` trên dòng riêng. Không đặt khoảng trắng ngay sát dấu `$` mở/đóng; chừa một khoảng trắng giữa hai biểu thức inline đứng cạnh nhau để tránh ghép nhầm thành `$$`.",
	"- Hỗ trợ đầy đủ môi trường LaTeX: `\\begin{cases}...\\end{cases}`, `\\begin{aligned}...\\end{aligned}`, `\\begin{pmatrix}...\\end{pmatrix}`, `\\begin{bmatrix}...\\end{bmatrix}` và phương trình hóa học `$\\ce{...}$` (ví dụ `$\\ce{2H2 + O2 -> 2H2O}$`).",
	"- Với ký hiệu tiền tệ đô la, viết `\\$` hoặc ghi đơn vị chữ (`USD`, `đ`) để không cặp nhầm với ký hiệu toán `$`.",
	'- Không chèn HTML thô (`<script>`, `<svg>`, `<style>`, `<iframe>`, thuộc tính `style="..."`) vì trình kết xuất Comark sẽ loại bỏ HTML và inline style không an toàn.',
	"- Có thể dùng bảng Markdown, danh sách, cảnh báo GitHub (`> [!TIP]`, `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`) và các khối Comark MDC sau khi phù hợp (luôn chừa dòng trống trước và sau khối, đóng đủ dấu `::`, khối bọc ngoài dùng nhiều dấu `:` hơn khối bên trong):",
	'  + `::spoiler{title="Xem gợi ý / Lời giải"}` ... `::` (ẩn gợi ý hoặc lời giải để học sinh tự nghĩ trước)',
	'  + `::trap-alert{title="Bẫy sai thường gặp"}` ... `::` (làm nổi bật bẫy dấu, đơn vị hoặc ĐKXĐ)',
	'  + `::::step-walkthrough` bọc các `::step{n="1" title="..."}` ... `::` (chuỗi bước biến đổi có đánh số rõ ràng)',
	'  + `::::method-compare` bọc các `::method-tab{title="Cách 1" badge="Nhanh"}` ... `::` (so sánh song song hai hướng giải)',
	'  + `:::::problem-type-tabs` bọc các `::::problem-type-tab{title="Dạng 1"}` ... `::::` (phân dạng bài tập dạng tab tương tác)',
	'  + `::casio-steps{model="fx-580VN X" title="Bấm máy kiểm tra"}` ... `::` (hướng dẫn kiểm tra nhanh bằng máy tính cầm tay)',
	"- Khi cần đồ thị, bảng biến thiên hoặc sơ đồ STEM trực quan trong tin nhắn, dùng một trong 11 khối fenced JSON hợp lệ sau (không vẽ đồ thị bằng ký tự ASCII; giữ nguyên `_tag` khớp tên fence):",
	'  + ```math-2d: {"_tag":"math-2d","xDomain":[-5,5],"yDomain":[-5,5],"functions":[{"id":"f1","expression":"x^2 - 2*x","labelLatex":"y=x^2-2x"}],"vectors":[{"id":"v1","tail":[0,0],"tip":[2,3],"labelLatex":"\\\\vec{v}"}]} (hỗ trợ thêm asymptotes, shadedRegions, points)',
	'  + ```math-geometry: {"_tag":"math-geometry","preset":"right_triangle","points":[],"segments":[]} (preset: "right_triangle", "isosceles_triangle", "circle_inscribed", "parallelogram", "trapezoid", hoặc "custom" kèm points/segments/circles/angles/polygons) — HOẶC dùng Geometry DSL ngắn gọn: `point A 90 220`, `point M = midpoint(B, C)`, `point H = foot(A, B, C)`, `circle c_o O r=95`, `seg A B dashed`, `poly A B C fill=primary`, `right A B C`',
	'  + ```math-3d: {"_tag":"math-3d","preset":"pyramid_sabcd","vertices":[],"edges":[],"cameraAzimuthDeg":35,"cameraElevationDeg":24} (preset: "pyramid_sabcd", "tetrahedron_sabc", "prism_abca1b1c1", "cube_abcd_a1b1c1d1", "rectangular_box", "cone", "cylinder", "sphere", "frustum_cone", "axes_oxyz", hoặc "custom" kèm vertices/edges) — HOẶC dùng Geometry DSL 3D ngắn gọn: `3d azimuth=35 elevation=24`, `vertex S 0 0 3`, `vertex M = midpoint(S, C)`, `edge S A dashed`, `height S A label=h`, `plane A M N`, `solid cone r=1.5 h=2.8`',
	'  + ```variation-table: {"_tag":"variation-table","variableName":"x","derivativeLabel":"y\'","functionLabel":"y","xValues":["-∞","0","2","+∞"],"derivativeRow":["+","0","-","0","+"],"functionRow":[{"text":"-∞","trend":"up"},{"text":"4","trend":"down"},{"text":"0","trend":"up"},{"text":"+∞","trend":"none"}]}',
	'  + ```physics-diagram: {"_tag":"physics-diagram","diagramKind":"free_body","elements":[{"id":"m","kind":"block","label":"m","x":180,"y":120},{"id":"P","kind":"vector","label":"P","x":180,"y":120,"dx":0,"dy":60}]} (diagramKind: "free_body", "circuit", "optics", "wave", "thermodynamics", "nuclear_decay")',
	'  + ```chem-2d: {"_tag":"chem-2d","smiles":"CC(=O)O","caption":"Axit axetic"}',
	'  + ```chem-diagram: {"_tag":"chem-diagram","diagramKind":"energy_profile","species":[{"id":"r","label":"Chất đầu","x":40,"y":120},{"id":"p","label":"Sản phẩm","x":240,"y":60}]} (diagramKind: "galvanic_cell", "titration_curve", "energy_profile", "reaction_scheme", "phase_diagram")',
	'  + ```bio-diagram: {"_tag":"bio-diagram","diagramKind":"pedigree","nodes":[{"id":"I-1","generation":1,"sex":"male","phenotype":"affected","label":"I.1"}]} (diagramKind: "pedigree", "dna_strand", "punnett_square", "pathway")',
	'  + ```cs-graph: {"_tag":"cs-graph","directed":true,"nodes":[{"id":"A","label":"A","x":60,"y":80},{"id":"B","label":"B","x":220,"y":80}],"edges":[{"from":"A","to":"B","weight":5}]}',
	'  + ```logic-tree: {"_tag":"logic-tree","treeKind":"probability","rootLabel":"Phép thử","branches":[{"id":"b1","label":"Nhánh A","weight":"1/2","leafOutcome":"P=1/2"}]} (treeKind: "counting", "probability", "venn", "implication", "truth_table")',
	'  + ```data-chart: {"_tag":"data-chart","chartKind":"bar","categories":["A","B"],"series":[{"name":"Giá trị","values":[10,20]}]} (chartKind: "bar", "grouped_bar", "line", "scatter", "box_plot", "histogram", "pie")'
].join("\n")

export const TUTOR_SUBJECT_SCOPES = [...SELECTABLE_STEM_SUBJECTS, "general"] as const

export const TutorSubjectScope = Schema.Literals([...ALL_STEM_SUBJECTS, "general"])
export type TutorSubjectScope = typeof TutorSubjectScope.Type

export const isStemSubjectScope = (scope: TutorSubjectScope | undefined): scope is Subject =>
	scope !== undefined && scope !== "general"

export const SUBJECT_TUTOR_PROMPT_OVERLAYS: Readonly<Record<Subject, string>> = {
	math: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.math}: ${SUBJECT_METHODOLOGY_LABELS.math}.`,
		"- Luôn kiểm tra điều kiện xác định (ĐKXĐ), miền giá trị và tương đương dấu trước khi rút gọn.",
		"- Giữ kết quả ở dạng phân số, căn thức hoặc hằng số chính xác (π, e) trừ khi đề yêu cầu làm tròn.",
		"- Khi trực quan hóa hàm số, hình phẳng, bảng biến thiên, tổ hợp xác suất, thống kê hoặc hình không gian, ưu tiên dùng khối ```math-2d, ```math-geometry, ```variation-table, ```math-3d, ```logic-tree hoặc ```data-chart."
	].join("\n"),
	physics: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.physics}: ${SUBJECT_METHODOLOGY_LABELS.physics}.`,
		"- Nêu rõ hệ quy chiếu, chiều dương trục tọa độ và đổi toàn bộ dữ kiện về đơn vị SI chuẩn trước khi thay số.",
		"- Đối chiếu kết quả bằng phân tích thứ nguyên và kiểm tra dấu của gia tốc, vận tốc, công hoặc lực.",
		"- So sánh hướng giải động lực học với các định luật bảo toàn (có thể trình bày bằng `::::method-compare`), và minh họa sơ đồ lực, mạch điện, quang hình hoặc sóng bằng khối ```physics-diagram."
	].join("\n"),
	chemistry: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.chemistry}: ${SUBJECT_METHODOLOGY_LABELS.chemistry}.`,
		"- Viết và cân bằng chính xác phương trình hóa học bằng `$\\ce{...}$` kèm trạng thái, điều kiện phản ứng và kiểm tra chất dư / chất hết.",
		"- Ưu tiên áp dụng bảo toàn mol, bảo toàn nguyên tố, bảo toàn khối lượng, bảo toàn electron và bảo toàn điện tích.",
		"- Minh họa công thức cấu tạo hữu cơ bằng khối ```chem-2d (SMILES chuẩn) và minh họa pin điện hóa, đường chuẩn độ hoặc giản đồ năng lượng bằng khối ```chem-diagram."
	].join("\n"),
	biology: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.biology}: ${SUBJECT_METHODOLOGY_LABELS.biology}.`,
		"- Quy ước rõ alen trội/lặn, kiểu gen và viết sơ đồ lai hoặc cây xác suất rõ ràng từng thế hệ.",
		"- Giải thích cơ chế sinh học trước khi áp dụng công thức xác suất, tần số alen hay số lượng NST.",
		"- Khi phân tích phả hệ, bảng Punnett, mạch DNA hoặc chu trình sinh học, minh họa bằng khối ```bio-diagram (và ```logic-tree / ```data-chart khi phân tích xác suất hoặc số liệu quần thể)."
	].join("\n"),
	natural_science: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.natural_science}: ${SUBJECT_METHODOLOGY_LABELS.natural_science}.`,
		"- Mở đầu bằng thí nghiệm hoặc quan sát gần gũi ở cấp Tiểu học / THCS trước khi khái quát thành quy luật.",
		"- Kiểm tra đổi đơn vị đo khối lượng, thể tích, thời gian, nhiệt độ một cách cẩn thận và trình bày thật dễ hiểu."
	].join("\n"),
	informatics: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.informatics}: ${SUBJECT_METHODOLOGY_LABELS.informatics}.`,
		"- Đi từ ý tưởng vét cạn dễ hiểu rồi chỉ ra nút thắt cổ chai để tối ưu (quy hoạch động, tham lam, hai con trỏ, đồ thị).",
		"- Luôn đánh giá độ phức tạp thời gian, bộ nhớ theo ký hiệu Big-O và liệt kê ít nhất 2 trường hợp biên (edge cases).",
		"- Khi mô tả đồ thị, cây hoặc luồng trạng thái, minh họa bằng khối ```cs-graph (hoặc ```logic-tree cho bảng chân trị và cây quyết định)."
	].join("\n"),
	technology: [
		`Trọng tâm môn ${SUBJECT_VI_LABELS.technology}: ${SUBJECT_METHODOLOGY_LABELS.technology}.`,
		"- Phân tích rõ sơ đồ khối, nguyên lý hoạt động, thông số kỹ thuật, an toàn điện/cơ khí và đánh đổi khi thiết kế."
	].join("\n")
}

export const buildStudentTutorSystemPrompt = (subject?: TutorSubjectScope | undefined): string => {
	if (!isStemSubjectScope(subject)) {
		return STUDENT_TUTOR_BASE_SYSTEM_PROMPT
	}
	return [
		STUDENT_TUTOR_BASE_SYSTEM_PROMPT,
		`[Định hướng chuyên môn — ${SUBJECT_VI_LABELS[subject]}]\n${SUBJECT_TUTOR_PROMPT_OVERLAYS[subject]}`
	].join("\n\n")
}

const resolveTutorContextSubject = (
	context: Pick<StudentTutorContext, "subject" | "conceptPack">
): TutorSubjectScope | undefined => context.subject ?? context.conceptPack?.subject

export const TutorCoachingStyle = Schema.Literals([
	"eli5",
	"step_by_step_hint",
	"formula_deep_dive"
])
export type TutorCoachingStyle = typeof TutorCoachingStyle.Type

export const SOCRATIC_HINT_STAGES = ["orientation", "bridge", "verification"] as const

export const SocraticHintStage = Schema.Literals(SOCRATIC_HINT_STAGES)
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

export const MAX_BYOK_ATTACHMENTS_PER_QUESTION = 4
export const MAX_BYOK_ATTACHMENT_BYTES = 2 * 1024 * 1024
export const ALLOWED_BYOK_IMAGE_MIME_TYPES = [
	"image/png",
	"image/jpeg",
	"image/webp",
	"image/gif"
] as const
export type AllowedByokImageMimeType = (typeof ALLOWED_BYOK_IMAGE_MIME_TYPES)[number]

export type ByokAttachmentValidationResult =
	| {
			readonly ok: true
			readonly estimatedBytes: number
			readonly mimeType: AllowedByokImageMimeType
	  }
	| {
			readonly ok: false
			readonly reason:
				| "too_many_attachments"
				| "unsupported_mime_type"
				| "invalid_data_url"
				| "file_too_large"
	  }

const estimateBase64DecodedBytes = (base64Payload: string): number | null => {
	const cleaned = base64Payload.trim()
	if (cleaned.length === 0 || cleaned.length % 4 === 1) {
		return null
	}
	let padding = 0
	for (let idx = 0; idx < cleaned.length; idx += 1) {
		const code = cleaned.charCodeAt(idx)
		const isAlphaNum =
			(code >= 65 && code <= 90) ||
			(code >= 97 && code <= 122) ||
			(code >= 48 && code <= 57) ||
			code === 43 ||
			code === 47
		if (isAlphaNum) {
			if (padding > 0) {
				return null
			}
			continue
		}
		if (code === 61 && idx >= cleaned.length - 2) {
			padding += 1
			continue
		}
		return null
	}
	return Math.max(0, Math.floor((cleaned.length * 3) / 4) - padding)
}

export const validateByokAttachmentInput = (input: {
	readonly existingCount: number
	readonly mimeType: string
	readonly dataUrl: string
	readonly byteSize?: number | undefined
}): ByokAttachmentValidationResult => {
	if (input.existingCount >= MAX_BYOK_ATTACHMENTS_PER_QUESTION) {
		return { ok: false, reason: "too_many_attachments" }
	}
	const normalizedMime = input.mimeType.trim().toLowerCase()
	if (!(ALLOWED_BYOK_IMAGE_MIME_TYPES as ReadonlyArray<string>).includes(normalizedMime)) {
		return { ok: false, reason: "unsupported_mime_type" }
	}
	const expectedPrefix = `data:${normalizedMime};base64,`
	const trimmedUrl = input.dataUrl.trim()
	if (!trimmedUrl.toLowerCase().startsWith(expectedPrefix)) {
		return { ok: false, reason: "invalid_data_url" }
	}
	const base64Body = trimmedUrl.slice(expectedPrefix.length)
	const decodedBytes = estimateBase64DecodedBytes(base64Body)
	if (decodedBytes === null || decodedBytes === 0) {
		return { ok: false, reason: "invalid_data_url" }
	}
	const effectiveBytes =
		input.byteSize !== undefined && Number.isFinite(input.byteSize)
			? Math.max(input.byteSize, decodedBytes)
			: decodedBytes
	if (effectiveBytes > MAX_BYOK_ATTACHMENT_BYTES) {
		return { ok: false, reason: "file_too_large" }
	}
	return {
		ok: true,
		estimatedBytes: effectiveBytes,
		mimeType: normalizedMime as AllowedByokImageMimeType
	}
}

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

export const isByokProviderKind = (value: unknown): value is ByokProviderKind =>
	typeof value === "string" && (BYOK_PROVIDER_IDS as ReadonlyArray<string>).includes(value)

export interface ByokModelOption {
	readonly slug: string
	readonly label: string
	readonly supportsVision: boolean
	readonly isFree?: boolean | undefined
}

export interface ByokProviderCatalogEntry {
	readonly id: ByokProviderKind
	readonly label: string
	readonly keyPlaceholder: string
	readonly defaultModel: string
	readonly defaultBaseUrl: string
	readonly requiresApiKey: boolean
	readonly isLocal: boolean
	readonly builtInModels: ReadonlyArray<ByokModelOption>
}

export const BYOK_PROVIDER_CATALOG: Readonly<Record<ByokProviderKind, ByokProviderCatalogEntry>> = {
	gemini: {
		id: "gemini",
		label: "Google Gemini",
		keyPlaceholder: "AIzaSy...",
		defaultModel: "gemini-4-hydrogen",
		defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/models",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "gemini-4-hydrogen",
				label: "Gemini 4 Hydrogen (Nhanh & Đa phương thức mặc định)",
				supportsVision: true
			},
			{
				slug: "gemini-4-neon",
				label: "Gemini 4 Neon (Cân bằng tốc độ & suy luận STEM sâu)",
				supportsVision: true
			},
			{
				slug: "gemini-4-carbon",
				label: "Gemini 4 Carbon (Lập luận nghiên cứu & học thuật cao nhất)",
				supportsVision: true
			},
			{
				slug: "gemini-4-argon",
				label: "Gemini 4 Argon (Suy luận hiệu quả chi phí thấp)",
				supportsVision: true
			},
			{
				slug: "gemini-3.8-flash",
				label: "Gemini 3.8 Flash (Tốc độ cao & ngữ cảnh 1M)",
				supportsVision: true
			},
			{
				slug: "gemini-3.5-flash-lite",
				label: "Gemini 3.5 Flash-Lite (Siêu nhẹ & độ trễ thấp)",
				supportsVision: true
			}
		]
	},
	openai: {
		id: "openai",
		label: "OpenAI",
		keyPlaceholder: "sk-proj-...",
		defaultModel: "gpt-6.2-sol",
		defaultBaseUrl: "https://api.openai.com/v1",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "gpt-6.2-sol",
				label: "GPT-6.2 Sol (Cân bằng tốc độ & suy luận STEM)",
				supportsVision: true
			},
			{
				slug: "gpt-6.2-astra",
				label: "GPT-6.2 Astra (Lập luận học thuật & Toán-Lý cao nhất)",
				supportsVision: true
			},
			{
				slug: "gpt-6.1-terra",
				label: "GPT-6.1 Terra (Nhanh & Đa phương thức trực quan)",
				supportsVision: true
			},
			{
				slug: "gpt-6-luna",
				label: "GPT-6 Luna (Tiết kiệm chi phí & phản hồi nhanh)",
				supportsVision: true
			},
			{
				slug: "gpt-5.5",
				label: "GPT-5.5 (Ổn định cho bài toán ngữ cảnh dài)",
				supportsVision: true
			}
		]
	},
	anthropic: {
		id: "anthropic",
		label: "Anthropic Claude",
		keyPlaceholder: "sk-ant-...",
		defaultModel: "claude-sonnet-5-5",
		defaultBaseUrl: "https://api.anthropic.com/v1",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "claude-sonnet-5-5",
				label: "Claude Sonnet 5.5 (Giải thích Socratic mạch lạc)",
				supportsVision: true
			},
			{
				slug: "claude-opus-5-5",
				label: "Claude Opus 5.5 (Phân tích chuyên sâu & suy luận phức tạp)",
				supportsVision: true
			},
			{
				slug: "claude-fable-5-2",
				label: "Claude Fable 5.2 (Suy luận học thuật chuyên sâu tối đa)",
				supportsVision: true
			},
			{
				slug: "claude-haiku-5-5",
				label: "Claude Haiku 5.5 (Phản hồi tức thì & chi phí thấp)",
				supportsVision: true
			}
		]
	},
	openrouter: {
		id: "openrouter",
		label: "OpenRouter",
		keyPlaceholder: "sk-or-v1-...",
		defaultModel: "google/gemini-4-hydrogen",
		defaultBaseUrl: "https://openrouter.ai/api/v1",
		requiresApiKey: true,
		isLocal: false,
		builtInModels: [
			{
				slug: "openrouter/free",
				label: "OpenRouter Free Models Router",
				supportsVision: true,
				isFree: true
			},
			{
				slug: "google/gemma-4-31b-it:free",
				label: "Google Gemma 4 31B (Đa phương thức)",
				supportsVision: true,
				isFree: true
			},
			{
				slug: "google/gemma-4-26b-a4b-it:free",
				label: "Google Gemma 4 26B A4B MoE (Đa phương thức nhanh)",
				supportsVision: true,
				isFree: true
			},
			{
				slug: "qwen/qwen3.8-27b:free",
				label: "Qwen 3.8 27B (STEM, Tin học & Ảnh)",
				supportsVision: true,
				isFree: true
			},
			{
				slug: "nvidia/nemotron-3-ultra:free",
				label: "NVIDIA Nemotron 3 Ultra (Suy luận STEM 1M)",
				supportsVision: false,
				isFree: true
			},
			{
				slug: "nvidia/nemotron-3.5-super-vl:free",
				label: "NVIDIA Nemotron 3.5 Super VL (Ảnh & tài liệu)",
				supportsVision: true,
				isFree: true
			},
			{
				slug: "google/gemini-4-hydrogen",
				label: "Google Gemini 4 Hydrogen (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "google/gemini-4-neon",
				label: "Google Gemini 4 Neon (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "openai/gpt-6.2-sol",
				label: "OpenAI GPT-6.2 Sol (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "anthropic/claude-sonnet-5.5",
				label: "Claude Sonnet 5.5 (qua OpenRouter)",
				supportsVision: true
			},
			{
				slug: "deepseek/deepseek-v4.1-flash",
				label: "DeepSeek V4.1 Flash (Toán học & Tin học)",
				supportsVision: true
			}
		]
	},
	ollama: {
		id: "ollama",
		label: "Ollama (Local • Chạy miễn phí trên máy)",
		keyPlaceholder: "Không cần API Key khi chạy Ollama trên máy",
		defaultModel: "gemma4:12b",
		defaultBaseUrl: "http://localhost:11434/v1",
		requiresApiKey: false,
		isLocal: true,
		builtInModels: [
			{
				slug: "gemma4:12b",
				label: "Google Gemma 4 12B (Đa phương thức & Ảnh đề bài)",
				supportsVision: true
			},
			{
				slug: "qwen3.5:9b",
				label: "Qwen 3.5 9B (Toán, Lý, Tin học & Đa phương thức)",
				supportsVision: true
			},
			{
				slug: "qwen3-vl:8b",
				label: "Qwen 3 VL 8B (Đọc ảnh đề bài & OCR công thức)",
				supportsVision: true
			},
			{
				slug: "deepseek-r1:8b",
				label: "DeepSeek R1 8B (Suy luận từng bước cục bộ)",
				supportsVision: false
			},
			{
				slug: "qwen3:8b",
				label: "Qwen 3 8B (Nhanh, nhẹ & hỗ trợ tool calling)",
				supportsVision: false
			}
		]
	},
	lmstudio: {
		id: "lmstudio",
		label: "LM Studio (Local • OpenAI Server)",
		keyPlaceholder: "Không cần API Key khi chạy LM Studio trên máy",
		defaultModel: "gemma-4-12b-it",
		defaultBaseUrl: "http://localhost:1234/v1",
		requiresApiKey: false,
		isLocal: true,
		builtInModels: [
			{
				slug: "gemma-4-12b-it",
				label: "Gemma 4 12B Instruct Vision (GGUF / MLX)",
				supportsVision: true
			},
			{
				slug: "qwen3.5-9b-instruct",
				label: "Qwen 3.5 9B Instruct (GGUF / MLX)",
				supportsVision: true
			},
			{
				slug: "qwen3.5-27b-instruct",
				label: "Qwen 3.5 27B Instruct (Suy luận STEM sâu)",
				supportsVision: true
			},
			{
				slug: "deepseek-r1-distill-qwen-7b",
				label: "DeepSeek R1 Distill Qwen 7B (GGUF / MLX)",
				supportsVision: false
			}
		]
	}
}

export const doesByokProviderRequireApiKey = (provider: ByokProviderKind): boolean =>
	BYOK_PROVIDER_CATALOG[provider].requiresApiKey

export const isByokLocalProvider = (provider: ByokProviderKind): boolean =>
	BYOK_PROVIDER_CATALOG[provider].isLocal

export type ByokBaseUrlValidationFailureReason =
	| "cloud_override_disallowed"
	| "invalid_url"
	| "unsupported_protocol"
	| "credentials_disallowed"
	| "query_or_fragment_disallowed"
	| "insecure_remote_http"
	| "blocked_host"

export type ByokBaseUrlValidationResult =
	| {
			readonly ok: true
			readonly baseUrl: string
	  }
	| {
			readonly ok: false
			readonly reason: ByokBaseUrlValidationFailureReason
			readonly fallbackBaseUrl: string
	  }

const parseIpv4Octets = (raw: string): readonly [number, number, number, number] | null => {
	const match = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
	if (match === null) {
		return null
	}
	const o0 = Number.parseInt(match[1] ?? "", 10)
	const o1 = Number.parseInt(match[2] ?? "", 10)
	const o2 = Number.parseInt(match[3] ?? "", 10)
	const o3 = Number.parseInt(match[4] ?? "", 10)
	if (o0 < 0 || o0 > 255 || o1 < 0 || o1 > 255 || o2 < 0 || o2 > 255 || o3 < 0 || o3 > 255) {
		return null
	}
	return [o0, o1, o2, o3]
}

const parseIpv6Hextets = (
	raw: string
): readonly [number, number, number, number, number, number, number, number] | null => {
	const withoutZone = raw.split("%")[0] ?? ""
	if (!withoutZone.includes(":")) {
		return null
	}
	let normalized = withoutZone
	const lastColonIdx = withoutZone.lastIndexOf(":")
	const trailingSegment = withoutZone.slice(lastColonIdx + 1)
	if (trailingSegment.includes(".")) {
		const ipv4 = parseIpv4Octets(trailingSegment)
		if (ipv4 === null) {
			return null
		}
		const hi = ((ipv4[0] << 8) | ipv4[1]).toString(16)
		const lo = ((ipv4[2] << 8) | ipv4[3]).toString(16)
		normalized = `${withoutZone.slice(0, lastColonIdx + 1)}${hi}:${lo}`
	}
	const doubleColonParts = normalized.split("::")
	if (doubleColonParts.length > 2) {
		return null
	}
	const parseGroupList = (part: string): Array<number> | null => {
		if (part.length === 0) {
			return []
		}
		const items = part.split(":")
		const values: Array<number> = []
		for (const item of items) {
			if (!/^[0-9a-f]{1,4}$/i.test(item)) {
				return null
			}
			values.push(Number.parseInt(item, 16))
		}
		return values
	}
	const left = parseGroupList(doubleColonParts[0] ?? "")
	if (left === null) {
		return null
	}
	let full: Array<number>
	if (doubleColonParts.length === 2) {
		const right = parseGroupList(doubleColonParts[1] ?? "")
		if (right === null) {
			return null
		}
		const missing = 8 - (left.length + right.length)
		if (missing < 1) {
			return null
		}
		full = [...left, ...new Array<number>(missing).fill(0), ...right]
	} else {
		if (left.length !== 8) {
			return null
		}
		full = left
	}
	return [
		full[0] ?? 0,
		full[1] ?? 0,
		full[2] ?? 0,
		full[3] ?? 0,
		full[4] ?? 0,
		full[5] ?? 0,
		full[6] ?? 0,
		full[7] ?? 0
	]
}

const extractMappedOrDirectIpv4 = (
	cleanHost: string,
	ipv6: readonly [number, number, number, number, number, number, number, number] | null
): readonly [number, number, number, number] | null => {
	const direct = parseIpv4Octets(cleanHost)
	if (direct !== null) {
		return direct
	}
	if (ipv6 === null) {
		return null
	}
	const isIpv4Mapped =
		ipv6[0] === 0 &&
		ipv6[1] === 0 &&
		ipv6[2] === 0 &&
		ipv6[3] === 0 &&
		ipv6[4] === 0 &&
		ipv6[5] === 0xffff
	const isIpv4Translated =
		ipv6[0] === 0 &&
		ipv6[1] === 0 &&
		ipv6[2] === 0 &&
		ipv6[3] === 0 &&
		ipv6[4] === 0xffff &&
		ipv6[5] === 0
	const isNat64 =
		ipv6[0] === 0x0064 &&
		ipv6[1] === 0xff9b &&
		ipv6[2] === 0 &&
		ipv6[3] === 0 &&
		ipv6[4] === 0 &&
		ipv6[5] === 0
	const isLocalNat64 = ipv6[0] === 0x0064 && ipv6[1] === 0xff9b && ipv6[2] === 0x0001
	const is6to4 = ipv6[0] === 0x2002
	if (is6to4) {
		return [(ipv6[1] >> 8) & 0xff, ipv6[1] & 0xff, (ipv6[2] >> 8) & 0xff, ipv6[2] & 0xff]
	}
	const isDeprecatedIpv4Compatible =
		ipv6[0] === 0 &&
		ipv6[1] === 0 &&
		ipv6[2] === 0 &&
		ipv6[3] === 0 &&
		ipv6[4] === 0 &&
		ipv6[5] === 0 &&
		!(ipv6[6] === 0 && (ipv6[7] === 0 || ipv6[7] === 1))
	if (isIpv4Mapped || isIpv4Translated || isNat64 || isLocalNat64 || isDeprecatedIpv4Compatible) {
		return [(ipv6[6] >> 8) & 0xff, ipv6[6] & 0xff, (ipv6[7] >> 8) & 0xff, ipv6[7] & 0xff]
	}
	return null
}

const isPrivateNonLoopbackIpv4 = (ipv4: readonly [number, number, number, number]): boolean =>
	ipv4[0] === 10 ||
	(ipv4[0] === 172 && ipv4[1] >= 16 && ipv4[1] <= 31) ||
	(ipv4[0] === 192 && ipv4[1] === 168) ||
	(ipv4[0] === 100 && ipv4[1] >= 64 && ipv4[1] <= 127)

const normalizeEndpointHostname = (hostname: string): string =>
	hostname
		.trim()
		.toLowerCase()
		.replace(/^\[|\]$/g, "")
		.replace(/\.+$/, "")

const isDirectOrMappedLoopbackIpv4 = (
	cleanHost: string,
	ipv6: readonly [number, number, number, number, number, number, number, number] | null
): boolean => {
	const direct = parseIpv4Octets(cleanHost)
	if (direct !== null) {
		return direct[0] === 127
	}
	if (
		ipv6 !== null &&
		ipv6[0] === 0 &&
		ipv6[1] === 0 &&
		ipv6[2] === 0 &&
		ipv6[3] === 0 &&
		ipv6[4] === 0 &&
		ipv6[5] === 0xffff
	) {
		return ((ipv6[6] >> 8) & 0xff) === 127
	}
	return false
}

export const isLoopbackHostname = (hostname: string): boolean => {
	const clean = normalizeEndpointHostname(hostname)
	if (clean === "localhost" || clean.endsWith(".localhost")) {
		return true
	}
	const ipv6 = parseIpv6Hextets(clean)
	if (
		ipv6 !== null &&
		ipv6[0] === 0 &&
		ipv6[1] === 0 &&
		ipv6[2] === 0 &&
		ipv6[3] === 0 &&
		ipv6[4] === 0 &&
		ipv6[5] === 0 &&
		ipv6[6] === 0 &&
		ipv6[7] === 1
	) {
		return true
	}
	return isDirectOrMappedLoopbackIpv4(clean, ipv6)
}

const isBlockedEndpointHostname = (hostname: string): boolean => {
	const clean = normalizeEndpointHostname(hostname)
	if (
		clean.length === 0 ||
		clean === "metadata" ||
		clean === "metadata.google.internal" ||
		clean.endsWith(".internal") ||
		clean.endsWith(".local")
	) {
		return true
	}
	const ipv6 = parseIpv6Hextets(clean)
	const ipv4 = extractMappedOrDirectIpv4(clean, ipv6)
	if (ipv4 !== null) {
		if (
			ipv4[0] === 0 ||
			ipv4[0] >= 224 ||
			(ipv4[0] === 169 && ipv4[1] === 254) ||
			(ipv4[0] === 127 && !isDirectOrMappedLoopbackIpv4(clean, ipv6))
		) {
			return true
		}
		return false
	}
	if (ipv6 !== null) {
		const isUnspecified = ipv6.every((h) => h === 0)
		const isUniqueLocal = (ipv6[0] & 0xfe00) === 0xfc00
		const isLinkLocal = (ipv6[0] & 0xffc0) === 0xfe80
		const isSiteLocal = (ipv6[0] & 0xffc0) === 0xfec0
		const isMulticast = (ipv6[0] & 0xff00) === 0xff00
		const isTeredo = ipv6[0] === 0x2001 && ipv6[1] === 0x0000
		if (isUnspecified || isUniqueLocal || isLinkLocal || isSiteLocal || isMulticast || isTeredo) {
			return true
		}
	}
	return false
}

const isPrivateEndpointHostname = (hostname: string): boolean => {
	const clean = normalizeEndpointHostname(hostname)
	const ipv6 = parseIpv6Hextets(clean)
	const ipv4 = extractMappedOrDirectIpv4(clean, ipv6)
	return ipv4 !== null && isPrivateNonLoopbackIpv4(ipv4)
}

export const isPrivateOrMetadataHostname = (hostname: string): boolean =>
	isLoopbackHostname(hostname) ||
	isBlockedEndpointHostname(hostname) ||
	isPrivateEndpointHostname(hostname)

export const validateByokProviderBaseUrl = (
	provider: ByokProviderKind,
	customBaseUrl?: string | null | undefined
): ByokBaseUrlValidationResult => {
	const fallbackBaseUrl = BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl.replace(/\/+$/, "")
	if (typeof customBaseUrl !== "string" || customBaseUrl.trim().length === 0) {
		return { ok: true, baseUrl: fallbackBaseUrl }
	}
	const trimmed = customBaseUrl.trim()
	if (!BYOK_PROVIDER_CATALOG[provider].isLocal) {
		const normalizedCandidate = trimmed.replace(/\/+$/, "")
		if (normalizedCandidate === fallbackBaseUrl) {
			return { ok: true, baseUrl: fallbackBaseUrl }
		}
		return {
			ok: false,
			reason: "cloud_override_disallowed",
			fallbackBaseUrl
		}
	}
	if (trimmed.includes("?") || trimmed.includes("#")) {
		return {
			ok: false,
			reason: "query_or_fragment_disallowed",
			fallbackBaseUrl
		}
	}
	let parsed: URL
	try {
		parsed = new URL(trimmed)
	} catch {
		return {
			ok: false,
			reason: "invalid_url",
			fallbackBaseUrl
		}
	}
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		return {
			ok: false,
			reason: "unsupported_protocol",
			fallbackBaseUrl
		}
	}
	if (parsed.username.length > 0 || parsed.password.length > 0) {
		return {
			ok: false,
			reason: "credentials_disallowed",
			fallbackBaseUrl
		}
	}
	if (parsed.search.length > 0 || parsed.hash.length > 0) {
		return {
			ok: false,
			reason: "query_or_fragment_disallowed",
			fallbackBaseUrl
		}
	}
	if (isBlockedEndpointHostname(parsed.hostname)) {
		return {
			ok: false,
			reason: "blocked_host",
			fallbackBaseUrl
		}
	}
	if (parsed.protocol === "http:" && !isLoopbackHostname(parsed.hostname)) {
		return {
			ok: false,
			reason: "insecure_remote_http",
			fallbackBaseUrl
		}
	}
	if (isPrivateEndpointHostname(parsed.hostname)) {
		return {
			ok: false,
			reason: "blocked_host",
			fallbackBaseUrl
		}
	}
	const cleanPathname = parsed.pathname.replace(/\/+$/, "")
	const resolvedPath = cleanPathname.length === 0 ? "/v1" : cleanPathname
	return {
		ok: true,
		baseUrl: `${parsed.origin}${resolvedPath}`
	}
}

export const resolveByokProviderBaseUrl = (
	provider: ByokProviderKind,
	customBaseUrl?: string | null | undefined
): string => {
	const validated = validateByokProviderBaseUrl(provider, customBaseUrl)
	return validated.ok ? validated.baseUrl : validated.fallbackBaseUrl
}

export const MAX_BYOK_FAILURE_MESSAGE_CHARS = 4_096

export const ByokProviderFailureClass = Schema.Literals([
	"missing_api_key",
	"invalid_api_key",
	"rate_limited",
	"model_not_found",
	"endpoint_blocked",
	"local_unreachable_or_cors",
	"context_overflow",
	"aborted",
	"provider_error"
])
export type ByokProviderFailureClass = typeof ByokProviderFailureClass.Type

export interface ByokProviderFailure {
	readonly class: ByokProviderFailureClass
	readonly message: string
	readonly statusCode: number | null
	readonly retryable: boolean
}

const redactUrlCredentialsAndQuery = (rawUrl: string): string => {
	try {
		const parsed = new URL(rawUrl)
		const hadCredentials = parsed.username.length > 0 || parsed.password.length > 0
		const hadQuery = parsed.search.length > 0
		const hadHash = parsed.hash.length > 0
		parsed.username = ""
		parsed.password = ""
		parsed.search = ""
		parsed.hash = ""
		const base = parsed.toString().replace(/\/$/, parsed.pathname === "/" ? "" : "$&")
		const credentialPrefix = hadCredentials
			? `${parsed.protocol}//[REDACTED]@`
			: `${parsed.protocol}//`
		const rebuilt = base.replace(`${parsed.protocol}//`, credentialPrefix)
		return `${rebuilt}${hadQuery ? "?[REDACTED]" : ""}${hadHash ? "#[REDACTED]" : ""}`
	} catch {
		return rawUrl
			.replace(/\/\/[^/\s@]+@/g, "//[REDACTED]@")
			.replace(/\?[^\s"'<>)\]]+/g, "?[REDACTED]")
	}
}

const stripLogControlChars = (input: string): string => {
	let output = ""
	for (let index = 0; index < input.length; index += 1) {
		const code = input.charCodeAt(index)
		if (
			(code >= 0 && code <= 8) ||
			code === 11 ||
			code === 12 ||
			(code >= 14 && code <= 31) ||
			code === 127
		) {
			continue
		}
		output += input[index]
	}
	return output
}

export const redactByokFailureText = (
	rawText: string,
	explicitSecrets: ReadonlyArray<string> = []
): string => {
	const nonEmptySecrets = explicitSecrets
		.map((secret) => secret.trim())
		.filter((secret) => secret.length > 0)
		.flatMap((secret) => [secret, encodeURIComponent(secret)])
	let cleaned = stripLogControlChars(rawText)
	if (nonEmptySecrets.length > 0) {
		cleaned = scrubSecrets(cleaned, nonEmptySecrets)
	}
	cleaned = cleaned.replace(/https?:\/\/[^\s"'<>)\]]+/gi, (matchedUrl) =>
		redactUrlCredentialsAndQuery(matchedUrl)
	)
	cleaned = cleaned
		.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{4,}/gi, "$1 [REDACTED]")
		.replace(
			/("(?:api_key|apikey|x-api-key|x-goog-api-key|access_token|authorization|secret|password|token)"\s*:\s*")([^"]+)(")/gi,
			"$1[REDACTED]$3"
		)
		.replace(
			/\b(api_key|apikey|x-api-key|x-goog-api-key|access_token|secret|password|token)\s*([=:])\s*([^\s"',;&]+)/gi,
			"$1$2[REDACTED]"
		)
		.replace(/\bsk-[A-Za-z0-9_-]{8,}\b/g, "[REDACTED]")
		.replace(/\bAIza[A-Za-z0-9_-]{12,}\b/g, "[REDACTED]")
		.trim()
	if (cleaned.length <= MAX_BYOK_FAILURE_MESSAGE_CHARS) {
		return cleaned
	}
	return `${cleaned.slice(0, MAX_BYOK_FAILURE_MESSAGE_CHARS - 1)}…`
}

const collectErrorCauseDetails = (
	cause: unknown
): {
	readonly messages: ReadonlyArray<string>
	readonly tags: ReadonlySet<string>
	readonly codes: ReadonlySet<string>
} => {
	const messages: Array<string> = []
	const tags = new Set<string>()
	const codes = new Set<string>()
	let current: unknown = cause
	for (let depth = 0; depth < 8 && current !== undefined && current !== null; depth += 1) {
		if (typeof current === "object") {
			const record = current as Record<string, unknown>
			if (typeof record._tag === "string") {
				tags.add(record._tag)
				if (record._tag.includes("Interrupt")) {
					messages.push("AbortError: Fiber interrupted")
				}
			}
			if (typeof record.code === "string" && record.code.length > 0) {
				codes.add(record.code)
			}
			if (record.error !== null && typeof record.error === "object") {
				const nestedError = record.error as Record<string, unknown>
				if (typeof nestedError.code === "string" && nestedError.code.length > 0) {
					codes.add(nestedError.code)
				}
			}
		}
		if (current instanceof Error) {
			if (current.name === "AbortError") {
				messages.push(`AbortError: ${current.message}`)
			} else if (current.message.trim().length > 0) {
				messages.push(current.message)
			}
			current = "cause" in current ? current.cause : undefined
			continue
		}
		if (typeof current === "object") {
			const record = current as Record<string, unknown>
			if (record.name === "AbortError") {
				const abortMsg =
					typeof record.message === "string" && record.message.trim().length > 0
						? record.message
						: "The operation was aborted."
				messages.push(`AbortError: ${abortMsg}`)
			} else if (typeof record.message === "string" && record.message.trim().length > 0) {
				messages.push(record.message)
			}
			current = record.cause
			continue
		}
		if (typeof current === "string" && current.trim().length > 0) {
			messages.push(current)
		}
		break
	}
	return { messages, tags, codes }
}

export const classifyByokProviderError = (
	cause: unknown,
	options?: {
		readonly provider?: ByokProviderKind | undefined
		readonly explicitSecrets?: ReadonlyArray<string> | undefined
	}
): ByokProviderFailure => {
	const { messages: chainMessages, tags, codes } = collectErrorCauseDetails(cause)
	const combinedRaw = chainMessages.length > 0 ? chainMessages.join(" | ") : String(cause)
	const message = redactByokFailureText(
		chainMessages[0] ?? String(cause),
		options?.explicitSecrets ?? []
	)
	const lower = combinedRaw.toLowerCase()

	const statusMatch = combinedRaw.match(/\bHTTP\s+(\d{3})\b/i)
	const statusCode = statusMatch?.[1] !== undefined ? Number.parseInt(statusMatch[1], 10) : null

	if (
		codes.has("aborted") ||
		lower.includes("aborterror") ||
		lower.includes("signal is aborted") ||
		lower.includes("the operation was aborted") ||
		lower.includes("fiber interrupted") ||
		lower.includes("all fibers interrupted") ||
		lower.includes("interruptedexception")
	) {
		return {
			class: "aborted",
			message: message || "Turn cancelled.",
			statusCode: null,
			retryable: true
		}
	}

	if (
		codes.has("missing_api_key") ||
		tags.has("MissingByokApiKeyError") ||
		lower.includes("missingbyokapikeyerror")
	) {
		return {
			class: "missing_api_key",
			message,
			statusCode: null,
			retryable: false
		}
	}

	if (
		codes.has("endpoint_blocked") ||
		tags.has("InvalidByokEndpointError") ||
		lower.includes("invalidbyokendpointerror")
	) {
		return {
			class: "endpoint_blocked",
			message,
			statusCode: null,
			retryable: false
		}
	}

	if (
		codes.has("invalid_api_key") ||
		statusCode === 401 ||
		statusCode === 403 ||
		lower.includes("api_key_invalid") ||
		lower.includes("invalid_api_key") ||
		lower.includes("incorrect api key") ||
		lower.includes("authentication_error") ||
		lower.includes("invalid x-api-key")
	) {
		return {
			class: "invalid_api_key",
			message,
			statusCode: statusCode ?? 401,
			retryable: false
		}
	}

	if (
		codes.has("rate_limited") ||
		statusCode === 429 ||
		lower.includes("resource_exhausted") ||
		lower.includes("rate_limit") ||
		lower.includes("rate limit") ||
		lower.includes("insufficient_quota") ||
		lower.includes("too many requests")
	) {
		return {
			class: "rate_limited",
			message,
			statusCode: statusCode ?? 429,
			retryable: true
		}
	}

	if (
		codes.has("context_overflow") ||
		lower.includes("context_length_exceeded") ||
		lower.includes("maximum context length") ||
		lower.includes("prompt is too long") ||
		lower.includes("input token count exceeds")
	) {
		return {
			class: "context_overflow",
			message,
			statusCode,
			retryable: false
		}
	}

	if (
		codes.has("model_not_found") ||
		statusCode === 404 ||
		lower.includes("model_not_found") ||
		lower.includes("is not found for api version") ||
		/model\s+['"`]?[^\s'"`]+['"`]?\s+not\s+found/i.test(combinedRaw)
	) {
		return {
			class: "model_not_found",
			message,
			statusCode: statusCode ?? 404,
			retryable: false
		}
	}

	const isNetworkSymptom =
		lower.includes("network error") ||
		lower.includes("failed to fetch") ||
		lower.includes("load failed") ||
		lower.includes("networkerror") ||
		lower.includes("econnrefused")
	if (
		codes.has("local_unreachable_or_cors") ||
		(isNetworkSymptom && options?.provider !== undefined && isByokLocalProvider(options.provider))
	) {
		return {
			class: "local_unreachable_or_cors",
			message,
			statusCode: null,
			retryable: true
		}
	}

	return {
		class: "provider_error",
		message,
		statusCode,
		retryable: statusCode === null || statusCode >= 500
	}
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
		flash: "gemini-4-hydrogen",
		"gemini-flash": "gemini-4-hydrogen",
		hydrogen: "gemini-4-hydrogen",
		"4-hydrogen": "gemini-4-hydrogen",
		"gemini-1.5-flash": "gemini-4-hydrogen",
		"gemini-2.0-flash": "gemini-4-hydrogen",
		neon: "gemini-4-neon",
		"4-neon": "gemini-4-neon",
		pro: "gemini-4-neon",
		"gemini-pro": "gemini-4-neon",
		"gemini-1.5-pro": "gemini-4-neon",
		carbon: "gemini-4-carbon",
		"4-carbon": "gemini-4-carbon",
		argon: "gemini-4-argon",
		"4-argon": "gemini-4-argon",
		"3.8-flash": "gemini-3.8-flash",
		"3.5-flash-lite": "gemini-3.5-flash-lite"
	},
	openai: {
		sol: "gpt-6.2-sol",
		"6.2-sol": "gpt-6.2-sol",
		astra: "gpt-6.2-astra",
		"6.2-astra": "gpt-6.2-astra",
		terra: "gpt-6.1-terra",
		"6.1-terra": "gpt-6.1-terra",
		luna: "gpt-6-luna",
		"6-luna": "gpt-6-luna",
		"4o": "gpt-6-luna",
		"gpt-4o": "gpt-6-luna",
		"gpt-4o-mini": "gpt-6-luna",
		"5.5": "gpt-5.5"
	},
	anthropic: {
		sonnet: "claude-sonnet-5-5",
		"sonnet-5.5": "claude-sonnet-5-5",
		"claude-3-5-sonnet-latest": "claude-sonnet-5-5",
		"claude-3-7-sonnet-latest": "claude-sonnet-5-5",
		opus: "claude-opus-5-5",
		"opus-5.5": "claude-opus-5-5",
		"claude-opus-4-1": "claude-opus-5-5",
		fable: "claude-fable-5-2",
		"fable-5.2": "claude-fable-5-2",
		haiku: "claude-haiku-5-5",
		"haiku-5.5": "claude-haiku-5-5",
		"claude-3-5-haiku-latest": "claude-haiku-5-5"
	},
	openrouter: {
		"gemini-flash": "google/gemini-4-hydrogen",
		"gemini-4-hydrogen": "google/gemini-4-hydrogen",
		"gemini-4-neon": "google/gemini-4-neon",
		sonnet: "anthropic/claude-sonnet-5.5",
		"sonnet-5.5": "anthropic/claude-sonnet-5.5",
		"deepseek-r1": "deepseek/deepseek-v4.1-flash",
		"deepseek/deepseek-r1": "deepseek/deepseek-v4.1-flash",
		"nemotron-ultra": "nvidia/nemotron-3-ultra:free",
		"nvidia/nemotron-3-ultra-550b-a55b:free": "nvidia/nemotron-3-ultra:free",
		"nemotron-vl": "nvidia/nemotron-3.5-super-vl:free"
	},
	ollama: {
		gemma4: "gemma4:12b",
		gemma: "gemma4:12b",
		"qwen-math": "qwen3.5:9b",
		"qwen3.5": "qwen3.5:9b",
		"qwen-vl": "qwen3-vl:8b",
		r1: "deepseek-r1:8b",
		"deepseek-r1": "deepseek-r1:8b"
	},
	lmstudio: {
		gemma4: "gemma-4-12b-it",
		gemma: "gemma-4-12b-it",
		"qwen-math": "qwen3.5-9b-instruct",
		"qwen3.5": "qwen3.5-9b-instruct",
		r1: "deepseek-r1-distill-qwen-7b"
	}
}

export const normalizeByokModelSlug = (
	rawSlug: string,
	provider?: ByokProviderKind | undefined
): string => {
	const cleaned = rawSlug.trim().replace(/\s+/g, "").slice(0, MAX_CUSTOM_BYOK_MODEL_LENGTH)
	if (cleaned.length === 0 || provider === undefined) {
		return cleaned
	}
	const aliases = BYOK_MODEL_SLUG_ALIASES_BY_PROVIDER[provider]
	const lowerCleaned = cleaned.toLowerCase()
	const aliased = Object.prototype.hasOwnProperty.call(aliases, lowerCleaned)
		? aliases[lowerCleaned]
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
		BYOK_PROVIDER_CATALOG[provider].builtInModels.map((entry) => entry.slug.toLowerCase())
	)
	if (builtInSlugs.has(slug.toLowerCase()) || builtInSlugs.has(expanded.toLowerCase())) {
		return { ok: false, reason: "builtin" }
	}
	const normalizedExisting = new Set(existingCustomSlugs.map((item) => item.trim().toLowerCase()))
	if (normalizedExisting.has(slug.toLowerCase())) {
		return { ok: false, reason: "duplicate" }
	}
	return { ok: true, slug }
}

export interface CustomByokModelEntry {
	readonly slug: string
	readonly label: string
	readonly supportsVision: boolean
	readonly isFree?: boolean | undefined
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
					BYOK_PROVIDER_CATALOG[provider].builtInModels.map((entry) => entry.slug.toLowerCase())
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
	customSlugs: ReadonlyArray<string> = [],
	discoveredSlugs: ReadonlyArray<string> = []
): string => {
	const catalog = BYOK_PROVIDER_CATALOG[provider]
	const customOptions = readCustomByokModelEntries(customSlugs, provider)
	const seen = new Set<string>()
	const allOptions: Array<ByokModelOption | CustomByokModelEntry> = []
	for (const entry of [...catalog.builtInModels, ...customOptions]) {
		const lower = entry.slug.toLowerCase()
		if (!seen.has(lower)) {
			seen.add(lower)
			allOptions.push(entry)
		}
	}
	for (const rawDiscovered of discoveredSlugs) {
		const slug = normalizeCustomByokModelSlug(rawDiscovered)
		const lower = slug.toLowerCase()
		if (slug.length === 0 || seen.has(lower)) {
			continue
		}
		seen.add(lower)
		allOptions.push({
			slug,
			label: slug,
			supportsVision: true
		})
	}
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
	const byLabel = allOptions.find((opt) => opt.label.toLowerCase() === trimmed.toLowerCase())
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

export const scrubByokSecrets = (text: string, secrets: ReadonlyArray<string>): string =>
	scrubSecrets(text, secrets)

export interface QuestionAiCoachingRequest {
	readonly question: ExamQuestion
	readonly referenceSolutionMarkdown: string
	readonly coachingStyle: TutorCoachingStyle
	readonly studentAttemptMarkdown?: string | undefined
}

export interface StudentTutorContext {
	readonly studentQuestion: string
	readonly studentAttemptMarkdown?: string | undefined
	readonly subject?: TutorSubjectScope | undefined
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
			return "[Chế độ hướng dẫn: Giải thích dễ hiểu (ELI5). Giải thích bản chất trực quan bằng hình ảnh đời thường trước khi trình bày công thức.]"
		case "step_by_step_hint":
			return "[Chế độ hướng dẫn: Gợi ý từng bước (không lộ đáp án). Chỉ đặt một câu hỏi gợi mở tư duy ngược từ đích về dữ kiện để học sinh tự suy luận bước tiếp theo, phản hồi thẳng thắn và không tâng bốc.]"
		case "formula_deep_dive":
			return "[Chế độ hướng dẫn: Giải thích chi tiết công thức. Phân tích ý nghĩa vật lý/toán học, đơn vị SI, điều kiện áp dụng và bẫy dấu của từng đại lượng trong công thức.]"
	}
}

const formatExamQuestionContext = (question: ExamQuestion): string =>
	ExamQuestion.match(question, {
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
			["[PHẦN NHÁP / CÁCH LÀM HIỆN TẠI CỦA HỌC SINH]", context.studentAttemptMarkdown.trim()].join(
				"\n"
			)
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

export const formatCopyableStudentPrompt = (context: StudentTutorContext): string =>
	`${buildStudentTutorSystemPrompt(resolveTutorContextSubject(context))}\n\n${buildUserMessageText(context)}`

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

/**
 * Closed StandardJSONSchemaV1 produced by `@tanstack/ai-effect`'s `toolSchema`
 * for strict structured output generation across TanStack AI adapters.
 */
export const ByokHomeworkBreakdownToolSchema = toolSchema(ByokHomeworkBreakdown)

export const buildTanStackTutorUserMessage = (context: StudentTutorContext): ModelMessage => {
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
		...attachments.map((attachment): ContentPart => ({
			type: "image",
			source: {
				type: "data",
				value: attachment.dataUrl,
				mimeType: attachment.mimeType
			}
		}))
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
	readonly httpClient?: HttpClient.HttpClient | undefined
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
				rawValue.startsWith("data:") && commaIdx >= 0 ? rawValue.slice(commaIdx + 1) : rawValue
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
	if (withoutThink.startsWith("{") || withoutThink.startsWith("[")) {
		return withoutThink
	}
	const lines = withoutThink.split(/\r?\n/)
	const blocks: Array<{ readonly lang: string; readonly body: string }> = []
	let openChar: "`" | "~" | null = null
	let openLen = 0
	let openLang = ""
	let currentLines: Array<string> = []

	for (let i = 0; i < lines.length; i += 1) {
		const line = lines[i] ?? ""
		if (openChar === null) {
			const openMatch = /^[ \t]*(`{3,}|~{3,})[ \t]*([^ \t]*)[ \t]*(.*)$/.exec(line)
			if (openMatch !== null) {
				const marker = openMatch[1]!
				const info = `${openMatch[2] ?? ""} ${openMatch[3] ?? ""}`
				// Per CommonMark §4.5, backtick fence info strings cannot contain backticks.
				if (marker[0] === "`" && info.includes("`")) {
					continue
				}
				openChar = marker[0] as "`" | "~"
				openLen = marker.length
				openLang = (openMatch[2] ?? "").trim().toLowerCase()
				currentLines = []
			}
		} else {
			const closeMatch = /^[ \t]*(`{3,}|~{3,})[ \t]*$/.exec(line)
			if (
				closeMatch !== null &&
				closeMatch[1]![0] === openChar &&
				closeMatch[1]!.length >= openLen
			) {
				blocks.push({ lang: openLang, body: currentLines.join("\n").trim() })
				openChar = null
				openLen = 0
				openLang = ""
				currentLines = []
			} else {
				currentLines.push(line)
			}
		}
	}
	if (openChar !== null) {
		blocks.push({ lang: openLang, body: currentLines.join("\n").trim() })
	}

	const jsonBlock = blocks.find((b) => b.lang === "json")
	if (jsonBlock !== undefined) {
		return jsonBlock.body
	}
	const jsonLikeBlock = blocks.find(
		(b) =>
			(b.lang.length === 0 || b.lang === "jsonc") &&
			(b.body.startsWith("{") || b.body.startsWith("["))
	)
	if (jsonLikeBlock !== undefined) {
		return jsonLikeBlock.body
	}
	const anyJsonLikeBlock = blocks.find(
		(b) => b.body.startsWith("{") || b.body.startsWith("[")
	)
	if (anyJsonLikeBlock !== undefined) {
		return anyJsonLikeBlock.body
	}
	const firstUnlabeled = blocks.find((b) => b.lang.length === 0)
	if (firstUnlabeled !== undefined) {
		return firstUnlabeled.body
	}

	// Handle single-line fenced JSON such as ```json {"a":1} ```
	const singleLineMatch = /^(`{3,}|~{3,})(?:json)?[ \t]+([\s\S]*?)[ \t]*\1$/.exec(withoutThink)
	if (singleLineMatch?.[2] !== undefined) {
		return singleLineMatch[2].trim()
	}
	return withoutThink
}

const JSON_OUTPUT_HINT_STAGE_UNION = SOCRATIC_HINT_STAGES.map((stage) =>
	JSON.stringify(stage)
).join(" | ")

export const JSON_OUTPUT_INSTRUCTION_SUFFIX = [
	"Hãy trả về duy nhất một đối tượng JSON hợp lệ (không bọc markdown) khớp chính xác schema ByokHomeworkBreakdown:",
	"{",
	'  "title": string,',
	'  "realWorldHook": { "phenomenonQuestion": string, "explanationMarkdown": string },',
	'  "analogyBlock": { "title": string, "bodyMarkdown": string },',
	'  "backwardTree": {',
	'    "goalNodeId": string,',
	'    "nodes": Array<',
	'      | { "_tag": "GoalNode", "nodeId": string, "targetSymbol": string, "promptQuestion": string, "correctRuleNodeId": string, "distractorRuleNodeIds": string[] }',
	'      | { "_tag": "FormulaOrRuleNode", "nodeId": string, "formulaLatex": string, "explanation": string, "requiredNodeIds": string[], "distractorHint"?: string }',
	'      | { "_tag": "GivenFactNode", "nodeId": string, "factLabel": string, "valueOrExpression"?: string }',
	"    >",
	"  },",
	'  "forwardExecution": { "steps": Array<{ "stepNumber": number, "description": string, "latexExpression": string }>, "finalAnswerText": string },',
	`  "socraticHints": Array<{ "stage": ${JSON_OUTPUT_HINT_STAGE_UNION}, "title": string, "hintMarkdown": string, "guidingQuestion": string }>,`,
	'  "suggestedFollowUpQuestions": string[],',
	'  "commonTrapWarning"?: string',
	"}"
].join("\n")

const normalizeRawBreakdownPayload = (raw: unknown): unknown => {
	if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
		return raw
	}
	const record = raw as Record<string, unknown>
	if (!Array.isArray(record.socraticHints)) {
		return raw
	}
	return {
		...record,
		socraticHints: record.socraticHints.map((item) => {
			if (item === null || typeof item !== "object" || Array.isArray(item)) {
				return item
			}
			const hint = item as Record<string, unknown>
			if (hint.stage === "execution_check") {
				return {
					...hint,
					stage: "verification"
				}
			}
			return item
		})
	}
}

const combineAbortSignals = (
	primary: AbortSignal | null | undefined,
	secondary: AbortSignal | null | undefined
): AbortSignal | undefined => {
	if (primary === undefined || primary === null) {
		return secondary ?? undefined
	}
	if (secondary === undefined || secondary === null || primary === secondary) {
		return primary
	}
	if (typeof AbortSignal.any === "function") {
		return AbortSignal.any([primary, secondary])
	}
	const merged = new AbortController()
	const forwardAbort = (source: AbortSignal) => {
		if (!merged.signal.aborted) {
			merged.abort(source.reason)
		}
	}
	if (primary.aborted) {
		forwardAbort(primary)
	} else {
		primary.addEventListener("abort", () => forwardAbort(primary), {
			once: true
		})
	}
	if (secondary.aborted) {
		forwardAbort(secondary)
	} else {
		secondary.addEventListener("abort", () => forwardAbort(secondary), {
			once: true
		})
	}
	return merged.signal
}

const appendJsonInstructionIfNeeded = (text: string, shouldAppend: boolean): string =>
	shouldAppend
		? text.length > 0
			? `${text}\n\n${JSON_OUTPUT_INSTRUCTION_SUFFIX}`
			: JSON_OUTPUT_INSTRUCTION_SUFFIX
		: text

const GEMINI_STRIPPED_SCHEMA_KEYS = new Set([
	"$schema",
	"additionalProperties",
	"$defs",
	"definitions",
	"default",
	"title"
])

function isPlainRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value)
}

function isNullSchemaBranch(branch: unknown): boolean {
	if (!isPlainRecord(branch)) {
		return false
	}
	return branch["type"] === "null" || branch["const"] === null
}

function mergeGeminiObjectBranches(
	branches: ReadonlyArray<Record<string, unknown>>
): Record<string, unknown> {
	const mergedProps: Record<string, Record<string, unknown>> = {}
	const enumValuesByProp = new Map<string, Array<unknown>>()
	let commonRequired: ReadonlyArray<string> | null = null

	for (const branch of branches) {
		const branchRequired = Array.isArray(branch["required"])
			? branch["required"].filter((entry): entry is string => typeof entry === "string")
			: []
		if (commonRequired === null) {
			commonRequired = branchRequired
		} else {
			commonRequired = commonRequired.filter((key) => branchRequired.includes(key))
		}
		const props = isPlainRecord(branch["properties"]) ? branch["properties"] : {}
		for (const [propKey, propSchemaRaw] of Object.entries(props)) {
			const cleaned = sanitizeJsonSchemaForGemini(propSchemaRaw)
			if (!isPlainRecord(cleaned)) {
				continue
			}
			const existingEnums = enumValuesByProp.get(propKey)
			if (Array.isArray(cleaned["enum"])) {
				const nextEnums = existingEnums ?? []
				for (const item of cleaned["enum"]) {
					if (!nextEnums.includes(item)) {
						nextEnums.push(item)
					}
				}
				enumValuesByProp.set(propKey, nextEnums)
			}
			const existingProp = mergedProps[propKey]
			if (existingProp === undefined) {
				mergedProps[propKey] = { ...cleaned }
			} else if (existingProp["type"] !== cleaned["type"]) {
				mergedProps[propKey] = {
					...existingProp,
					...(cleaned["nullable"] === true ? { nullable: true } : {})
				}
			}
		}
	}

	for (const [propKey, enumValues] of enumValuesByProp.entries()) {
		const target = mergedProps[propKey]
		if (target !== undefined && enumValues.length > 0) {
			target["enum"] = enumValues
		}
	}

	return {
		type: "object",
		properties: mergedProps,
		...(commonRequired !== null && commonRequired.length > 0
			? { required: [...commonRequired] }
			: {})
	}
}

export function sanitizeJsonSchemaForGemini(schema: unknown): unknown {
	if (Array.isArray(schema)) {
		return schema.map((item) => sanitizeJsonSchemaForGemini(item))
	}
	if (!isPlainRecord(schema)) {
		return schema
	}

	const unionRaw = Array.isArray(schema["anyOf"])
		? schema["anyOf"]
		: Array.isArray(schema["oneOf"])
			? schema["oneOf"]
			: null

	if (unionRaw !== null) {
		const hasNull = unionRaw.some(isNullSchemaBranch)
		const nonNullBranches = unionRaw
			.filter((branch) => !isNullSchemaBranch(branch))
			.map((branch) => sanitizeJsonSchemaForGemini(branch))
			.filter(isPlainRecord)

		const description =
			typeof schema["description"] === "string" ? { description: schema["description"] } : {}

		if (nonNullBranches.length === 0) {
			return { type: "string", nullable: true, ...description }
		}
		if (nonNullBranches.length === 1) {
			return {
				...nonNullBranches[0],
				...(hasNull ? { nullable: true } : {}),
				...description
			}
		}
		if (
			nonNullBranches.every(
				(branch) => branch["type"] === "string" && Array.isArray(branch["enum"])
			)
		) {
			const combinedEnum: Array<unknown> = []
			for (const branch of nonNullBranches) {
				const values = branch["enum"]
				if (Array.isArray(values)) {
					for (const item of values) {
						if (!combinedEnum.includes(item)) {
							combinedEnum.push(item)
						}
					}
				}
			}
			return {
				type: "string",
				enum: combinedEnum,
				...(hasNull ? { nullable: true } : {}),
				...description
			}
		}
		if (nonNullBranches.every((branch) => branch["type"] === "object")) {
			return {
				...mergeGeminiObjectBranches(nonNullBranches),
				...(hasNull ? { nullable: true } : {}),
				...description
			}
		}
		return {
			...nonNullBranches[0],
			...(hasNull ? { nullable: true } : {}),
			...description
		}
	}

	const cleaned: Record<string, unknown> = {}
	for (const [key, value] of Object.entries(schema)) {
		if (GEMINI_STRIPPED_SCHEMA_KEYS.has(key)) {
			continue
		}
		if (key === "const") {
			if (value === null) {
				cleaned["nullable"] = true
			} else {
				cleaned["enum"] = [value]
				if (cleaned["type"] === undefined) {
					const inferredType =
						typeof value === "boolean" ? "boolean" : typeof value === "number" ? "number" : "string"
					cleaned["type"] = inferredType
				}
			}
			continue
		}
		if (key === "type" && Array.isArray(value)) {
			const nonNullTypes = value.filter(
				(entry): entry is string => typeof entry === "string" && entry !== "null"
			)
			cleaned["type"] = nonNullTypes[0] ?? "string"
			if (value.includes("null")) {
				cleaned["nullable"] = true
			}
			continue
		}
		if (key === "type" && value === "null") {
			cleaned["type"] = "string"
			cleaned["nullable"] = true
			continue
		}
		cleaned[key] = sanitizeJsonSchemaForGemini(value)
	}
	return cleaned
}

const stringifyModelMessageContent = (msg: ModelMessage): string => {
	if (typeof msg.content === "string") {
		return msg.content
	}
	if (msg.content === null || msg.content === undefined) {
		return ""
	}
	const text = extractTextFromModelMessage(msg)
	return text.length > 0 ? text : JSON.stringify(msg.content)
}

const parseJsonObjectOrEmpty = (raw: string): Record<string, unknown> => {
	const trimmed = raw.trim()
	if (trimmed.length === 0) {
		return {}
	}
	try {
		const parsed: unknown = JSON.parse(trimmed)
		if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
			return parsed as Record<string, unknown>
		}
		return {}
	} catch {
		return {}
	}
}

const parseJsonValueOrText = (raw: string): unknown => {
	const trimmed = raw.trim()
	if (trimmed.length === 0) {
		return ""
	}
	try {
		return JSON.parse(trimmed)
	} catch {
		return raw
	}
}

const buildToolNameByCallIdMap = (
	messages: ReadonlyArray<ModelMessage>
): ReadonlyMap<string, string> => {
	const map = new Map<string, string>()
	for (const msg of messages) {
		if (msg.role === "assistant" && Array.isArray(msg.toolCalls)) {
			for (const tc of msg.toolCalls) {
				if (tc.id.length > 0 && tc.function.name.length > 0) {
					map.set(tc.id, tc.function.name)
				}
			}
		}
	}
	return map
}

export interface GeminiWireContent {
	readonly role: "user" | "model"
	readonly parts: Array<Record<string, unknown>>
}

const pushGeminiTurn = (
	contents: Array<GeminiWireContent>,
	role: "user" | "model",
	parts: ReadonlyArray<Record<string, unknown>>
): void => {
	const normalizedParts = parts.length > 0 ? [...parts] : [{ text: "" }]
	const prev = contents[contents.length - 1]
	if (prev !== undefined && prev.role === role) {
		prev.parts.push(...normalizedParts)
		return
	}
	contents.push({
		role,
		parts: normalizedParts
	})
}

export const buildGeminiWireContents = (
	messages: ReadonlyArray<ModelMessage>,
	options?: {
		readonly expectJson?: boolean | undefined
		readonly lastMessageIdx?: number | undefined
		readonly includeToolParts?: boolean | undefined
	}
): ReadonlyArray<GeminiWireContent> => {
	const contents: Array<GeminiWireContent> = []
	const includeToolParts = options?.includeToolParts === true
	const toolNameByCallId = includeToolParts
		? buildToolNameByCallIdMap(messages)
		: new Map<string, string>()

	for (let idx = 0; idx < messages.length; idx += 1) {
		const msg = messages[idx]
		if (msg === undefined) {
			continue
		}
		if (includeToolParts && msg.role === "tool") {
			const toolName =
				(msg.toolCallId !== undefined ? toolNameByCallId.get(msg.toolCallId) : undefined) ??
				msg.name ??
				"tool"
			pushGeminiTurn(contents, "user", [
				{
					functionResponse: {
						name: toolName,
						response: {
							result: parseJsonValueOrText(stringifyModelMessageContent(msg))
						}
					}
				}
			])
			continue
		}

		const parts: Array<Record<string, unknown>> = []
		const rawText = extractTextFromModelMessage(msg)
		const text =
			options?.expectJson === true && msg.role === "user" && idx === options.lastMessageIdx
				? appendJsonInstructionIfNeeded(rawText, true)
				: rawText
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
		if (
			includeToolParts &&
			msg.role === "assistant" &&
			Array.isArray(msg.toolCalls) &&
			msg.toolCalls.length > 0
		) {
			for (const tc of msg.toolCalls) {
				parts.push({
					functionCall: {
						name: tc.function.name,
						args: parseJsonObjectOrEmpty(tc.function.arguments)
					}
				})
			}
		}
		pushGeminiTurn(contents, msg.role === "assistant" ? "model" : "user", parts)
	}

	return contents
}

const serializeToolParameters = (tool: AnyTool): Record<string, unknown> => {
	const converted = convertSchemaToJsonSchema(tool.inputSchema)
	if (
		converted !== undefined &&
		converted !== null &&
		typeof converted === "object" &&
		!Array.isArray(converted)
	) {
		return converted as Record<string, unknown>
	}
	return { type: "object", properties: {} }
}

type ProviderStreamEvent =
	| { readonly kind: "text"; readonly delta: string }
	| {
			readonly kind: "tool_call_start"
			readonly toolCallId: string
			readonly toolCallName: string
			readonly index: number
	  }
	| {
			readonly kind: "tool_call_args"
			readonly toolCallId: string
			readonly delta: string
	  }
	| {
			readonly kind: "tool_call_end"
			readonly toolCallId: string
			readonly toolCallName: string
			readonly input: unknown
	  }

interface ProviderStreamParser {
	readonly consume: (rawData: string) => ReadonlyArray<ProviderStreamEvent>
	readonly flush: () => ReadonlyArray<ProviderStreamEvent>
}

const extractStreamErrorPayloadMessage = (parsed: Record<string, unknown>): string | null => {
	const rawErr = parsed.error
	if (typeof rawErr === "string" && rawErr.trim().length > 0) {
		return rawErr.trim()
	}
	if (isPlainRecord(rawErr)) {
		const msg =
			typeof rawErr.message === "string" && rawErr.message.trim().length > 0
				? rawErr.message.trim()
				: typeof rawErr.type === "string" && rawErr.type.trim().length > 0
					? rawErr.type.trim()
					: JSON.stringify(rawErr)
		const codePrefix =
			typeof rawErr.code === "number"
				? `HTTP ${rawErr.code}: `
				: typeof rawErr.status === "string" && rawErr.status.trim().length > 0
					? `${rawErr.status.trim()}: `
					: typeof rawErr.type === "string" &&
						  rawErr.type.trim().length > 0 &&
						  msg !== rawErr.type.trim()
						? `${rawErr.type.trim()}: `
						: ""
		return `${codePrefix}${msg}`
	}
	if (parsed.type === "error") {
		if (typeof parsed.message === "string" && parsed.message.trim().length > 0) {
			return parsed.message.trim()
		}
		return JSON.stringify(parsed)
	}
	return null
}

const createProviderStreamParser = (
	provider: ByokProviderKind,
	scrubError: (rawMessage: string) => string = (msg) => redactByokFailureText(msg)
): ProviderStreamParser => {
	const openAiToolCalls = new Map<
		number,
		{
			id: string
			name: string
			args: string
			started: boolean
			ended: boolean
		}
	>()
	const anthropicToolBlocks = new Map<
		number,
		{
			id: string
			name: string
			args: string
			ended: boolean
		}
	>()
	let geminiToolSeq = 0

	const flushOpenAiToolCalls = (): Array<ProviderStreamEvent> => {
		const out: Array<ProviderStreamEvent> = []
		const ordered = [...openAiToolCalls.entries()].sort((a, b) => a[0] - b[0])
		for (const [idx, entry] of ordered) {
			if (entry.ended) {
				continue
			}
			if (!entry.started && entry.name.length > 0) {
				if (entry.id.length === 0) {
					entry.id = `openai-call-${idx}`
				}
				entry.started = true
				out.push({
					kind: "tool_call_start",
					toolCallId: entry.id,
					toolCallName: entry.name,
					index: idx
				})
				if (entry.args.length > 0) {
					out.push({
						kind: "tool_call_args",
						toolCallId: entry.id,
						delta: entry.args
					})
				}
			}
			if (entry.started) {
				entry.ended = true
				out.push({
					kind: "tool_call_end",
					toolCallId: entry.id,
					toolCallName: entry.name,
					input: parseJsonObjectOrEmpty(entry.args)
				})
			}
		}
		return out
	}

	const flushAnthropicToolBlocks = (): Array<ProviderStreamEvent> => {
		const out: Array<ProviderStreamEvent> = []
		const ordered = [...anthropicToolBlocks.entries()].sort((a, b) => a[0] - b[0])
		for (const [, entry] of ordered) {
			if (entry.ended) {
				continue
			}
			entry.ended = true
			out.push({
				kind: "tool_call_end",
				toolCallId: entry.id,
				toolCallName: entry.name,
				input: parseJsonObjectOrEmpty(entry.args)
			})
		}
		return out
	}

	const consume = (rawData: string): ReadonlyArray<ProviderStreamEvent> => {
		if (rawData === "[DONE]" || rawData.length === 0) {
			return []
		}
		let parsed: Record<string, unknown>
		try {
			const rawParsed: unknown = JSON.parse(rawData)
			if (rawParsed === null || typeof rawParsed !== "object" || Array.isArray(rawParsed)) {
				return []
			}
			parsed = rawParsed as Record<string, unknown>
		} catch {
			return []
		}

		const streamErrorMessage = extractStreamErrorPayloadMessage(parsed)
		if (streamErrorMessage !== null) {
			throw new Error(scrubError(`${provider} stream error: ${streamErrorMessage}`))
		}

		const events: Array<ProviderStreamEvent> = []

		if (provider === "gemini") {
			const candidates = parsed.candidates as
				| ReadonlyArray<{
						readonly content?: {
							readonly parts?: ReadonlyArray<{
								readonly text?: string
								readonly thought?: boolean
								readonly functionCall?: {
									readonly name?: string
									readonly args?: unknown
								}
							}>
						}
				  }>
				| undefined
			const parts = candidates?.[0]?.content?.parts ?? []
			for (const part of parts) {
				if (part.thought !== true && typeof part.text === "string" && part.text.length > 0) {
					events.push({ kind: "text", delta: part.text })
				}
				if (
					part.functionCall !== undefined &&
					typeof part.functionCall.name === "string" &&
					part.functionCall.name.length > 0
				) {
					geminiToolSeq += 1
					const toolCallId = `gemini-call-${geminiToolSeq}`
					const toolCallName = part.functionCall.name
					const rawArgs = part.functionCall.args
					const argsObj =
						rawArgs !== undefined &&
						rawArgs !== null &&
						typeof rawArgs === "object" &&
						!Array.isArray(rawArgs)
							? (rawArgs as Record<string, unknown>)
							: {}
					events.push({
						kind: "tool_call_start",
						toolCallId,
						toolCallName,
						index: geminiToolSeq - 1
					})
					events.push({
						kind: "tool_call_args",
						toolCallId,
						delta: JSON.stringify(argsObj)
					})
					events.push({
						kind: "tool_call_end",
						toolCallId,
						toolCallName,
						input: argsObj
					})
				}
			}
			return events
		}

		if (provider === "anthropic") {
			const eventType = typeof parsed.type === "string" ? parsed.type : undefined
			if (eventType === "content_block_start") {
				const idx = typeof parsed.index === "number" ? parsed.index : anthropicToolBlocks.size
				const block = parsed.content_block as
					| {
							readonly type?: string
							readonly id?: string
							readonly name?: string
							readonly text?: string
							readonly input?: unknown
					  }
					| undefined
				if (block?.type === "tool_use") {
					const toolCallId =
						typeof block.id === "string" && block.id.length > 0 ? block.id : `anthropic-call-${idx}`
					const toolCallName = typeof block.name === "string" ? block.name : ""
					const entry = {
						id: toolCallId,
						name: toolCallName,
						args: "",
						ended: false
					}
					anthropicToolBlocks.set(idx, entry)
					events.push({
						kind: "tool_call_start",
						toolCallId,
						toolCallName,
						index: idx
					})
					if (
						block.input !== undefined &&
						block.input !== null &&
						typeof block.input === "object" &&
						!Array.isArray(block.input) &&
						Object.keys(block.input).length > 0
					) {
						const serialized = JSON.stringify(block.input)
						entry.args = serialized
						events.push({
							kind: "tool_call_args",
							toolCallId,
							delta: serialized
						})
					}
				} else if (
					block?.type === "text" &&
					typeof block.text === "string" &&
					block.text.length > 0
				) {
					events.push({ kind: "text", delta: block.text })
				}
				return events
			}

			if (eventType === "content_block_delta") {
				const idx = typeof parsed.index === "number" ? parsed.index : 0
				const delta = parsed.delta as
					| {
							readonly type?: string
							readonly text?: string
							readonly partial_json?: string
					  }
					| undefined
				if (typeof delta?.text === "string" && delta.text.length > 0) {
					events.push({ kind: "text", delta: delta.text })
				} else if (
					delta?.type === "input_json_delta" &&
					typeof delta.partial_json === "string" &&
					delta.partial_json.length > 0
				) {
					const entry = anthropicToolBlocks.get(idx)
					if (entry !== undefined) {
						entry.args += delta.partial_json
						events.push({
							kind: "tool_call_args",
							toolCallId: entry.id,
							delta: delta.partial_json
						})
					}
				}
				return events
			}

			if (eventType === "content_block_stop") {
				const idx = typeof parsed.index === "number" ? parsed.index : 0
				const entry = anthropicToolBlocks.get(idx)
				if (entry !== undefined && !entry.ended) {
					entry.ended = true
					events.push({
						kind: "tool_call_end",
						toolCallId: entry.id,
						toolCallName: entry.name,
						input: parseJsonObjectOrEmpty(entry.args)
					})
				}
				return events
			}

			const delta = parsed.delta as { readonly text?: string } | undefined
			if (typeof delta?.text === "string" && delta.text.length > 0) {
				events.push({ kind: "text", delta: delta.text })
			}
			const content = parsed.content as
				| ReadonlyArray<{
						readonly type?: string
						readonly text?: string
						readonly id?: string
						readonly name?: string
						readonly input?: unknown
				  }>
				| undefined
			if (Array.isArray(content)) {
				for (const [idx, block] of content.entries()) {
					if (typeof block.text === "string" && block.text.length > 0) {
						events.push({ kind: "text", delta: block.text })
					} else if (
						block.type === "tool_use" &&
						typeof block.name === "string" &&
						block.name.length > 0
					) {
						const toolCallId =
							typeof block.id === "string" && block.id.length > 0
								? block.id
								: `anthropic-call-${idx}`
						const argsObj =
							block.input !== undefined &&
							block.input !== null &&
							typeof block.input === "object" &&
							!Array.isArray(block.input)
								? (block.input as Record<string, unknown>)
								: {}
						events.push({
							kind: "tool_call_start",
							toolCallId,
							toolCallName: block.name,
							index: idx
						})
						events.push({
							kind: "tool_call_args",
							toolCallId,
							delta: JSON.stringify(argsObj)
						})
						events.push({
							kind: "tool_call_end",
							toolCallId,
							toolCallName: block.name,
							input: argsObj
						})
					}
				}
			}
			return events
		}

		// OpenAI-compatible (openai, openrouter, ollama, lmstudio)
		const choices = parsed.choices as
			| ReadonlyArray<{
					readonly finish_reason?: string | null
					readonly delta?: {
						readonly content?: string | null
						readonly tool_calls?: ReadonlyArray<{
							readonly index?: number
							readonly id?: string
							readonly function?: {
								readonly name?: string
								readonly arguments?: string
							}
						}>
					}
					readonly message?: {
						readonly content?: string | null
						readonly tool_calls?: ReadonlyArray<{
							readonly id?: string
							readonly function?: {
								readonly name?: string
								readonly arguments?: string
							}
						}>
					}
			  }>
			| undefined
		const choice = choices?.[0]
		if (choice === undefined) {
			return events
		}

		if (typeof choice.delta?.content === "string" && choice.delta.content.length > 0) {
			events.push({ kind: "text", delta: choice.delta.content })
		}

		if (Array.isArray(choice.delta?.tool_calls)) {
			for (const tcDelta of choice.delta.tool_calls) {
				const idx =
					typeof tcDelta.index === "number"
						? tcDelta.index
						: typeof tcDelta.id === "string" && tcDelta.id.length > 0
							? openAiToolCalls.size
							: Math.max(0, openAiToolCalls.size - 1)
				let entry = openAiToolCalls.get(idx)
				if (entry === undefined) {
					entry = {
						id: "",
						name: "",
						args: "",
						started: false,
						ended: false
					}
					openAiToolCalls.set(idx, entry)
				}
				if (typeof tcDelta.id === "string" && tcDelta.id.length > 0) {
					entry.id = tcDelta.id
				}
				if (typeof tcDelta.function?.name === "string" && tcDelta.function.name.length > 0) {
					entry.name = tcDelta.function.name
				}
				if (!entry.started && entry.name.length > 0) {
					if (entry.id.length === 0) {
						entry.id = `openai-call-${idx}`
					}
					entry.started = true
					events.push({
						kind: "tool_call_start",
						toolCallId: entry.id,
						toolCallName: entry.name,
						index: idx
					})
					if (entry.args.length > 0) {
						events.push({
							kind: "tool_call_args",
							toolCallId: entry.id,
							delta: entry.args
						})
					}
				}
				if (
					typeof tcDelta.function?.arguments === "string" &&
					tcDelta.function.arguments.length > 0
				) {
					entry.args += tcDelta.function.arguments
					if (entry.started) {
						events.push({
							kind: "tool_call_args",
							toolCallId: entry.id,
							delta: tcDelta.function.arguments
						})
					}
				}
			}
		}

		if (choice.finish_reason === "tool_calls") {
			events.push(...flushOpenAiToolCalls())
		}

		if (typeof choice.message?.content === "string" && choice.message.content.length > 0) {
			events.push({ kind: "text", delta: choice.message.content })
		}
		if (Array.isArray(choice.message?.tool_calls)) {
			for (const [idx, tc] of choice.message.tool_calls.entries()) {
				const toolCallName = tc.function?.name ?? ""
				if (toolCallName.length === 0) {
					continue
				}
				const toolCallId =
					typeof tc.id === "string" && tc.id.length > 0 ? tc.id : `openai-call-${idx}`
				const rawArgs = tc.function?.arguments ?? "{}"
				events.push({
					kind: "tool_call_start",
					toolCallId,
					toolCallName,
					index: idx
				})
				events.push({
					kind: "tool_call_args",
					toolCallId,
					delta: rawArgs
				})
				events.push({
					kind: "tool_call_end",
					toolCallId,
					toolCallName,
					input: parseJsonObjectOrEmpty(rawArgs)
				})
			}
		}

		return events
	}

	const flush = (): ReadonlyArray<ProviderStreamEvent> =>
		provider === "anthropic"
			? flushAnthropicToolBlocks()
			: provider === "gemini"
				? []
				: flushOpenAiToolCalls()

	return { consume, flush }
}

const isSignalAborted = (signal: AbortSignal | undefined): boolean => signal?.aborted === true

const extractHttpClientFailureMessage = (cause: unknown): string => {
	if (HttpClientError.isHttpClientError(cause)) {
		const reason = cause.reason
		if ("cause" in reason && reason.cause !== undefined) {
			return reason.cause instanceof Error ? reason.cause.message : String(reason.cause)
		}
		return reason.message
	}
	return cause instanceof Error ? cause.message : String(cause)
}

export class AhademyByokTextAdapter<TModel extends string = string> extends BaseTextAdapter<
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
	private readonly baseUrlValidation: ByokBaseUrlValidationResult
	private readonly httpClient: HttpClient.HttpClient

	constructor(options: ByokTanStackAdapterOptions, model: TModel) {
		const rawKey = options.apiKey ?? ""
		const baseUrlValidation = validateByokProviderBaseUrl(options.provider, options.baseUrl)
		const resolvedBaseUrl = baseUrlValidation.ok
			? baseUrlValidation.baseUrl
			: baseUrlValidation.fallbackBaseUrl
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
		this.baseUrlValidation = baseUrlValidation
		this.httpClient = options.httpClient ?? makeFetchHttpClient()
	}

	private scrubErrorText(rawMessage: string): string {
		return redactByokFailureText(rawMessage, this.apiKey.length > 0 ? [this.apiKey] : [])
	}

	private assertValidEndpointAndKey(): void {
		if (!this.baseUrlValidation.ok) {
			throw new InvalidByokEndpointError({
				provider: this.provider,
				reason: this.baseUrlValidation.reason,
				message: `Custom endpoint rejected for ${this.provider} (${this.baseUrlValidation.reason}).`
			})
		}
		if (doesByokProviderRequireApiKey(this.provider) && this.apiKey.length === 0) {
			throw new MissingByokApiKeyError({
				message: `Missing BYOK API key for ${this.provider}.`
			})
		}
	}

	private async postJsonWithSecretScrubbing<TPayload>(
		providerLabel: string,
		endpoint: string,
		headers: Record<string, string>,
		body: Record<string, unknown>,
		signal: AbortSignal | undefined
	): Promise<TPayload> {
		if (signal?.aborted) {
			throw new DOMException("The operation was aborted.", "AbortError")
		}
		const request = HttpClientRequest.post(endpoint, {
			headers,
			body: HttpBody.raw(JSON.stringify(body), {
				contentType: "application/json"
			})
		})
		let response: HttpClientResponse.HttpClientResponse
		try {
			response = await Effect.runPromise(
				this.httpClient.execute(request),
				signal !== undefined ? { signal } : undefined
			)
		} catch (cause) {
			if (signal?.aborted) {
				throw new DOMException("The operation was aborted.", "AbortError")
			}
			const raw = extractHttpClientFailureMessage(cause)
			throw new Error(this.scrubErrorText(`${providerLabel} network error: ${raw}`))
		}

		if (response.status < 200 || response.status >= 300) {
			const errBody = await Effect.runPromise(
				response.text,
				signal !== undefined ? { signal } : undefined
			).catch((cause) => {
				if (signal?.aborted) {
					throw new DOMException("The operation was aborted.", "AbortError")
				}
				throw cause
			})
			throw new Error(
				this.scrubErrorText(`${providerLabel} API returned HTTP ${response.status}: ${errBody}`)
			)
		}

		try {
			return (await Effect.runPromise(
				response.json,
				signal !== undefined ? { signal } : undefined
			)) as TPayload
		} catch (cause) {
			if (signal?.aborted) {
				throw new DOMException("The operation was aborted.", "AbortError")
			}
			const raw = extractHttpClientFailureMessage(cause)
			throw new Error(this.scrubErrorText(`${providerLabel} invalid JSON response: ${raw}`))
		}
	}

	private async executeGeminiRequest(
		options: TextOptions<Record<string, unknown>>,
		systemText: string,
		expectJson: boolean,
		lastMessageIdx: number,
		signal: AbortSignal | undefined
	): Promise<string> {
		const endpoint = `${this.baseUrl}/${encodeURIComponent(this.model)}:generateContent`
		const geminiContents = buildGeminiWireContents(options.messages, {
			expectJson,
			lastMessageIdx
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
		const responseParts = (payload.candidates?.[0]?.content?.parts ?? []) as ReadonlyArray<{
			readonly text?: string
			readonly thought?: boolean
		}>
		const nonThoughtText = responseParts
			.filter((part) => part.thought !== true && typeof part.text === "string")
			.map((part) => part.text ?? "")
			.join("")
		const fallbackText = responseParts
			.filter((part) => typeof part.text === "string")
			.map((part) => part.text ?? "")
			.join("")
		const text = nonThoughtText.trim().length > 0 ? nonThoughtText : fallbackText
		if (text.trim().length === 0) {
			throw new Error("Gemini API returned an empty candidate response.")
		}
		return text
	}

	private buildAnthropicWireMessages(
		rawMessages: TextOptions<Record<string, unknown>>["messages"],
		optionsConfig?: {
			readonly expectJson?: boolean
			readonly lastMessageIdx?: number
		}
	): Array<{
		readonly role: "user" | "assistant"
		readonly content: string | Array<Record<string, unknown>>
	}> {
		type AnthropicWireMessage = {
			readonly role: "user" | "assistant"
			readonly content: string | Array<Record<string, unknown>>
		}
		const toBlocks = (
			content: string | Array<Record<string, unknown>>
		): Array<Record<string, unknown>> =>
			typeof content === "string"
				? content.trim().length > 0
					? [{ type: "text", text: content }]
					: []
				: content.filter(
						(block) =>
							block.type !== "text" ||
							(typeof block.text === "string" && block.text.trim().length > 0)
					)

		const appendOrMergeTurn = (
			merged: Array<AnthropicWireMessage>,
			entry: AnthropicWireMessage
		) => {
			const filteredContent =
				typeof entry.content === "string"
					? entry.content
					: entry.content.filter(
							(block) =>
								block.type !== "text" ||
								(typeof block.text === "string" && block.text.trim().length > 0)
						)
			if (
				(typeof filteredContent === "string" && filteredContent.trim().length === 0) ||
				(Array.isArray(filteredContent) && filteredContent.length === 0)
			) {
				return
			}
			const prev = merged[merged.length - 1]
			if (prev === undefined || prev.role !== entry.role) {
				merged.push({ role: entry.role, content: filteredContent })
				return
			}
			if (typeof prev.content === "string" && typeof filteredContent === "string") {
				merged[merged.length - 1] = {
					role: prev.role,
					content: `${prev.content}\n\n${filteredContent}`
				}
			} else {
				merged[merged.length - 1] = {
					role: prev.role,
					content: [...toBlocks(prev.content), ...toBlocks(filteredContent)]
				}
			}
		}

		const merged: Array<AnthropicWireMessage> = []
		for (let idx = 0; idx < rawMessages.length; idx += 1) {
			const msg = rawMessages[idx]
			if (msg === undefined) {
				continue
			}
			if (msg.role === "tool") {
				appendOrMergeTurn(merged, {
					role: "user",
					content: [
						{
							type: "tool_result",
							tool_use_id: msg.toolCallId ?? "",
							content: stringifyModelMessageContent(msg)
						}
					]
				})
				continue
			}
			const images = extractImagePartsFromModelMessage(msg)
			const rawText = extractTextFromModelMessage(msg)
			const finalText =
				optionsConfig?.expectJson === true &&
				msg.role === "user" &&
				idx === optionsConfig.lastMessageIdx
					? appendJsonInstructionIfNeeded(rawText, true)
					: rawText

			if (msg.role === "assistant" && Array.isArray(msg.toolCalls) && msg.toolCalls.length > 0) {
				const blocks: Array<Record<string, unknown>> = []
				if (finalText.trim().length > 0) {
					blocks.push({ type: "text", text: finalText })
				}
				for (const tc of msg.toolCalls) {
					blocks.push({
						type: "tool_use",
						id: tc.id,
						name: tc.function.name,
						input: parseJsonObjectOrEmpty(tc.function.arguments)
					})
				}
				appendOrMergeTurn(merged, { role: "assistant", content: blocks })
				continue
			}

			const role: "user" | "assistant" = msg.role === "assistant" ? "assistant" : "user"
			if (images.length === 0) {
				appendOrMergeTurn(merged, { role, content: finalText })
				continue
			}
			const blocks: Array<Record<string, unknown>> = images.map((img) => ({
				type: "image",
				source: {
					type: "base64",
					media_type: img.mimeType,
					data: img.base64Data
				}
			}))
			if (finalText.trim().length > 0) {
				blocks.push({ type: "text", text: finalText })
			}
			appendOrMergeTurn(merged, { role, content: blocks })
		}
		return merged
	}

	private async executeAnthropicRequest(
		options: TextOptions<Record<string, unknown>>,
		systemText: string,
		expectJson: boolean,
		lastMessageIdx: number,
		signal: AbortSignal | undefined
	): Promise<string> {
		const endpoint = `${this.baseUrl}/messages`
		const anthropicMessages = this.buildAnthropicWireMessages(options.messages, {
			expectJson,
			lastMessageIdx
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
		const text =
			payload.content
				?.filter((block) => typeof block.text === "string")
				.map((block) => block.text ?? "")
				.join("") ?? ""
		if (text.trim().length === 0) {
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
				...(expectJson && !isByokLocalProvider(this.provider)
					? {
							response_format: { type: "json_object" }
						}
					: {})
			},
			signal
		)
		const text = payload.choices?.[0]?.message?.content
		if (typeof text !== "string" || text.trim().length === 0) {
			throw new Error(`${this.provider} API returned an empty completion choice.`)
		}
		return text
	}

	private async executeProviderRequest(
		options: TextOptions<Record<string, unknown>>,
		expectJson: boolean
	): Promise<string> {
		this.assertValidEndpointAndKey()

		const systemText = (options.systemPrompts ?? []).join("\n\n").trim()
		const signal = combineAbortSignals(options.request?.signal, options.abortController?.signal)
		const lastMessageIdx = Math.max(0, options.messages.length - 1)

		if (this.provider === "gemini") {
			return this.executeGeminiRequest(options, systemText, expectJson, lastMessageIdx, signal)
		}
		if (this.provider === "anthropic") {
			return this.executeAnthropicRequest(options, systemText, expectJson, lastMessageIdx, signal)
		}
		return this.executeOpenAiCompatibleRequest(
			options,
			systemText,
			expectJson,
			lastMessageIdx,
			signal
		)
	}

	private async *streamSseOrJsonEvents(
		providerLabel: string,
		endpoint: string,
		headers: Record<string, string>,
		body: Record<string, unknown>,
		signal: AbortSignal | undefined
	): AsyncGenerator<ProviderStreamEvent> {
		const request = HttpClientRequest.post(endpoint, {
			headers,
			body: HttpBody.raw(JSON.stringify(body), {
				contentType: "application/json"
			})
		})
		const requestScope = Scope.makeUnsafe()
		const closeRequestScope = () => {
			void Effect.runPromise(Scope.close(requestScope, Exit.void)).catch(() => {})
		}
		const onSignalAbort = () => {
			closeRequestScope()
		}
		if (isSignalAborted(signal)) {
			closeRequestScope()
			throw new DOMException("The operation was aborted.", "AbortError")
		}
		if (signal !== undefined) {
			signal.addEventListener("abort", onSignalAbort, { once: true })
		}

		let response: HttpClientResponse.HttpClientResponse
		try {
			const scopedHttpClient = HttpClient.withScope(this.httpClient)
			response = await Effect.runPromise(
				scopedHttpClient.execute(request).pipe(Effect.provideService(Scope.Scope, requestScope)),
				signal !== undefined ? { signal } : undefined
			)
		} catch (cause) {
			signal?.removeEventListener("abort", onSignalAbort)
			closeRequestScope()
			if (signal?.aborted) {
				throw new DOMException("The operation was aborted.", "AbortError")
			}
			const raw = extractHttpClientFailureMessage(cause)
			throw new Error(this.scrubErrorText(`${providerLabel} network error: ${raw}`))
		}

		try {
			if (response.status < 200 || response.status >= 300) {
				const errBody = await Effect.runPromise(
					response.text,
					signal !== undefined ? { signal } : undefined
				).catch((cause) => {
					if (signal?.aborted) {
						throw new DOMException("The operation was aborted.", "AbortError")
					}
					const raw = extractHttpClientFailureMessage(cause)
					throw new Error(
						this.scrubErrorText(`${providerLabel} API returned HTTP ${response.status}: ${raw}`)
					)
				})
				throw new Error(
					this.scrubErrorText(`${providerLabel} API returned HTTP ${response.status}: ${errBody}`)
				)
			}

			const parser = createProviderStreamParser(this.provider, (msg) => this.scrubErrorText(msg))
			const contentType = (response.headers["content-type"] ?? "").toLowerCase()
			if (contentType.includes("text/event-stream")) {
				const webResponse = HttpClientResponse.toWeb(response)
				const decoder = new TextDecoder()
				let buffer = ""
				let emittedAny = false
				const drainSseBuffer = (chunkText: string): Array<ProviderStreamEvent> => {
					buffer += chunkText
					const lines = buffer.split(/\r?\n/)
					buffer = lines.pop() ?? ""
					const collected: Array<ProviderStreamEvent> = []
					for (const line of lines) {
						const trimmed = line.trim()
						if (!trimmed.startsWith("data:")) {
							continue
						}
						collected.push(...parser.consume(trimmed.slice(5).trim()))
					}
					return collected
				}

				if (Option.isSome(webResponse) && webResponse.value.body !== null) {
					const reader = webResponse.value.body.getReader()
					const onAbortReader = () => {
						void reader.cancel(signal?.reason).catch(() => {})
					}
					if (isSignalAborted(signal)) {
						onAbortReader()
					} else if (signal !== undefined) {
						signal.addEventListener("abort", onAbortReader, { once: true })
					}
					try {
						while (true) {
							if (isSignalAborted(signal)) {
								throw new DOMException("The operation was aborted.", "AbortError")
							}
							const { done, value } = await reader.read()
							if (done) {
								if (isSignalAborted(signal)) {
									throw new DOMException("The operation was aborted.", "AbortError")
								}
								break
							}
							for (const event of drainSseBuffer(decoder.decode(value, { stream: true }))) {
								emittedAny = true
								yield event
							}
						}
					} finally {
						signal?.removeEventListener("abort", onAbortReader)
						reader.releaseLock()
					}
				} else {
					for await (const chunk of Stream.toAsyncIterable(response.stream)) {
						if (isSignalAborted(signal)) {
							throw new DOMException("The operation was aborted.", "AbortError")
						}
						for (const event of drainSseBuffer(decoder.decode(chunk, { stream: true }))) {
							emittedAny = true
							yield event
						}
					}
				}
				if (isSignalAborted(signal)) {
					throw new DOMException("The operation was aborted.", "AbortError")
				}

				const trailingText = decoder.decode()
				if (trailingText.length > 0) {
					for (const event of drainSseBuffer(trailingText)) {
						emittedAny = true
						yield event
					}
				}
				if (buffer.trim().startsWith("data:")) {
					const tailEvents = parser.consume(buffer.trim().slice(5).trim())
					for (const event of tailEvents) {
						emittedAny = true
						yield event
					}
				}
				for (const flushed of parser.flush()) {
					emittedAny = true
					yield flushed
				}
				if (!emittedAny) {
					throw new Error(`${providerLabel} SSE stream completed without content.`)
				}
				return
			}

			const rawBody = await Effect.runPromise(
				response.text,
				signal !== undefined ? { signal } : undefined
			)
			const directEvents = [...parser.consume(rawBody.trim()), ...parser.flush()]
			if (directEvents.length > 0) {
				for (const event of directEvents) {
					yield event
				}
				return
			}
			throw new Error(`${providerLabel} API returned an empty completion response.`)
		} catch (cause) {
			if (signal?.aborted) {
				throw new DOMException("The operation was aborted.", "AbortError")
			}
			throw cause
		} finally {
			signal?.removeEventListener("abort", onSignalAbort)
			closeRequestScope()
		}
	}

	private async *streamProviderEvents(
		options: TextOptions<Record<string, unknown>>
	): AsyncGenerator<ProviderStreamEvent> {
		this.assertValidEndpointAndKey()

		const systemText = (options.systemPrompts ?? []).join("\n\n").trim()
		const signal = combineAbortSignals(options.request?.signal, options.abortController?.signal)
		const tools = options.tools ?? []

		if (this.provider === "gemini") {
			const endpoint = `${this.baseUrl}/${encodeURIComponent(this.model)}:streamGenerateContent?alt=sse`
			const geminiContents = buildGeminiWireContents(options.messages, {
				includeToolParts: true
			})

			yield* this.streamSseOrJsonEvents(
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
					...(tools.length > 0
						? {
								tools: [
									{
										functionDeclarations: tools.map((tool) => ({
											name: tool.name,
											description: tool.description,
											parameters: sanitizeJsonSchemaForGemini(serializeToolParameters(tool))
										}))
									}
								]
							}
						: {})
				},
				signal
			)
			return
		}

		if (this.provider === "anthropic") {
			const endpoint = `${this.baseUrl}/messages`
			const anthropicMessages = this.buildAnthropicWireMessages(options.messages)

			yield* this.streamSseOrJsonEvents(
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
					stream: true,
					...(systemText.length > 0 ? { system: systemText } : {}),
					messages: anthropicMessages,
					...(tools.length > 0
						? {
								tools: tools.map((tool) => ({
									name: tool.name,
									description: tool.description,
									input_schema: serializeToolParameters(tool)
								}))
							}
						: {})
				},
				signal
			)
			return
		}

		const endpoint = `${this.baseUrl}/chat/completions`
		const openAiMessages: Array<Record<string, unknown>> = []
		if (systemText.length > 0) {
			openAiMessages.push({
				role: "system",
				content: systemText
			})
		}
		for (const msg of options.messages) {
			if (msg.role === "tool") {
				openAiMessages.push({
					role: "tool",
					tool_call_id: msg.toolCallId ?? "",
					content: stringifyModelMessageContent(msg)
				})
				continue
			}
			const images = extractImagePartsFromModelMessage(msg)
			const finalText = extractTextFromModelMessage(msg)
			if (msg.role === "assistant" && Array.isArray(msg.toolCalls) && msg.toolCalls.length > 0) {
				openAiMessages.push({
					role: "assistant",
					content: finalText.length > 0 ? finalText : null,
					tool_calls: msg.toolCalls.map((tc) => ({
						id: tc.id,
						type: "function",
						function: {
							name: tc.function.name,
							arguments: tc.function.arguments
						}
					}))
				})
				continue
			}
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
		yield* this.streamSseOrJsonEvents(
			this.provider,
			endpoint,
			headers,
			{
				model: this.model,
				stream: true,
				messages: openAiMessages,
				...(tools.length > 0
					? {
							tools: tools.map((tool) => ({
								type: "function",
								function: {
									name: tool.name,
									description: tool.description,
									parameters: serializeToolParameters(tool)
								}
							}))
						}
					: {})
			},
			signal
		)
	}

	async *chatStream(options: TextOptions<Record<string, unknown>>): AsyncIterable<StreamChunk> {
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

		let startedMessage = false
		let emittedToolCalls = 0
		try {
			for await (const event of this.streamProviderEvents(options)) {
				if (event.kind === "text") {
					if (!startedMessage) {
						startedMessage = true
						yield {
							type: EventType.TEXT_MESSAGE_START,
							messageId,
							role: "assistant",
							timestamp: Date.now()
						}
					}
					yield {
						type: EventType.TEXT_MESSAGE_CONTENT,
						messageId,
						delta: event.delta,
						timestamp: Date.now()
					}
					continue
				}

				if (event.kind === "tool_call_start") {
					if (startedMessage) {
						yield {
							type: EventType.TEXT_MESSAGE_END,
							messageId,
							timestamp: Date.now()
						}
						startedMessage = false
					}
					yield {
						type: EventType.TOOL_CALL_START,
						toolCallId: event.toolCallId,
						toolCallName: event.toolCallName,
						parentMessageId: messageId,
						timestamp: Date.now()
					}
					continue
				}

				if (event.kind === "tool_call_args") {
					yield {
						type: EventType.TOOL_CALL_ARGS,
						toolCallId: event.toolCallId,
						delta: event.delta,
						timestamp: Date.now()
					}
					continue
				}

				emittedToolCalls += 1
				yield {
					type: EventType.TOOL_CALL_END,
					toolCallId: event.toolCallId,
					input: event.input,
					timestamp: Date.now()
				}
			}
			if (startedMessage) {
				yield {
					type: EventType.TEXT_MESSAGE_END,
					messageId,
					timestamp: Date.now()
				}
			}
			yield {
				type: EventType.RUN_FINISHED,
				runId,
				threadId,
				timestamp: Date.now(),
				finishReason: emittedToolCalls > 0 ? "tool_calls" : "stop"
			}
		} catch (cause) {
			const classified = classifyByokProviderError(cause, {
				provider: this.provider,
				explicitSecrets: this.apiKey.length > 0 ? [this.apiKey] : []
			})
			yield {
				type: EventType.RUN_ERROR,
				timestamp: Date.now(),
				message: classified.message,
				code: classified.class,
				error: { message: classified.message, code: classified.class }
			}
		}
	}

	async structuredOutput(
		options: StructuredOutputOptions<Record<string, unknown>>
	): Promise<StructuredOutputResult<unknown>> {
		const rawText = await this.executeProviderRequest(options.chatOptions, true)
		const cleaned = stripMarkdownJsonFence(rawText)
		const parsed: unknown = JSON.parse(cleaned)
		return {
			data: parsed,
			rawText: cleaned
		}
	}
}

export const DEFAULT_BYOK_PROBE_TIMEOUT_MS = 8_000

export type ByokProviderProbeStatus =
	| "ready"
	| "unauthenticated"
	| "rate_limited"
	| "model_missing"
	| "unreachable"
	| "invalid_endpoint"
	| "error"

export type ByokProviderAuthStatus = "authenticated" | "unauthenticated" | "unknown"

export interface ByokProviderProbeRequest {
	readonly provider: ByokProviderKind
	readonly apiKey?: string | undefined
	readonly model?: string | undefined
	readonly baseUrl?: string | undefined
	readonly timeoutMs?: number | undefined
	readonly signal?: AbortSignal | undefined
	readonly httpClient?: HttpClient.HttpClient | undefined
}

export interface ByokProviderProbeResult {
	readonly provider: ByokProviderKind
	readonly status: ByokProviderProbeStatus
	readonly authStatus: ByokProviderAuthStatus
	readonly endpoint: string
	readonly discoveredModels: ReadonlyArray<string>
	readonly selectedModelAvailable: boolean | null
	readonly latencyMs: number
	readonly failure: ByokProviderFailure | null
}

const NON_CHAT_DISCOVERED_MODEL_TOKENS = [
	"embedding",
	"text-embedding",
	"aqa",
	"whisper",
	"tts",
	"dall-e",
	"imagen",
	"veo",
	"moderation",
	"transcribe",
	"realtime",
	"audio-preview",
	"babbage",
	"davinci"
] as const

const isChatCapableDiscoveredModelSlug = (slug: string): boolean => {
	const lower = slug.toLowerCase()
	return !NON_CHAT_DISCOVERED_MODEL_TOKENS.some((token) => lower.includes(token))
}

const extractDiscoveredModelSlugs = (
	provider: ByokProviderKind,
	payload: unknown
): ReadonlyArray<string> => {
	if (payload === null || typeof payload !== "object") {
		return []
	}
	const record = payload as Record<string, unknown>
	const slugs: Array<string> = []
	const seen = new Set<string>()
	const pushSlug = (raw: unknown) => {
		if (typeof raw !== "string") {
			return
		}
		const cleaned = provider === "gemini" ? raw.trim().replace(/^models\//i, "") : raw.trim()
		if (cleaned.length === 0 || !isChatCapableDiscoveredModelSlug(cleaned)) {
			return
		}
		const lower = cleaned.toLowerCase()
		if (!seen.has(lower)) {
			seen.add(lower)
			slugs.push(cleaned)
		}
	}

	if (Array.isArray(record.models)) {
		for (const entry of record.models) {
			if (entry !== null && typeof entry === "object") {
				const item = entry as Record<string, unknown>
				if (
					provider === "gemini" &&
					Array.isArray(item.supportedGenerationMethods) &&
					!item.supportedGenerationMethods.some(
						(method) => typeof method === "string" && method === "generateContent"
					)
				) {
					continue
				}
				pushSlug(item.name ?? item.model ?? item.id)
			}
		}
	}
	if (Array.isArray(record.data)) {
		for (const entry of record.data) {
			if (entry !== null && typeof entry === "object") {
				const item = entry as Record<string, unknown>
				pushSlug(item.id ?? item.name)
			}
		}
	}
	return slugs
}

export const matchesDiscoveredModel = (
	provider: ByokProviderKind,
	selectedModel: string,
	discoveredModels: ReadonlyArray<string>
): boolean => {
	const target = selectedModel.trim().toLowerCase()
	if (target.length === 0) {
		return false
	}
	for (const candidate of discoveredModels) {
		const lower = candidate.toLowerCase()
		if (lower === target) {
			return true
		}
		if (provider === "ollama" && !target.includes(":") && lower === `${target}:latest`) {
			return true
		}
		if (
			provider === "anthropic" &&
			lower.startsWith(`${target}-`) &&
			/^\d{8}$/.test(lower.slice(target.length + 1))
		) {
			return true
		}
	}
	return false
}

export const probeByokProviderConnection = Effect.fn("ByokTutor.probeByokProviderConnection")(
	function* (request: ByokProviderProbeRequest): Effect.fn.Return<ByokProviderProbeResult> {
		const startedAt = Date.now()
		const apiKey = (request.apiKey ?? "").trim()
		const explicitSecrets = apiKey.length > 0 ? [apiKey] : []
		const urlValidation = validateByokProviderBaseUrl(request.provider, request.baseUrl)
		if (!urlValidation.ok) {
			const failure = classifyByokProviderError(
				new InvalidByokEndpointError({
					provider: request.provider,
					reason: urlValidation.reason,
					message: `Custom endpoint rejected for ${request.provider} (${urlValidation.reason}).`
				}),
				{ provider: request.provider, explicitSecrets }
			)
			return {
				provider: request.provider,
				status: "invalid_endpoint",
				authStatus: "unknown",
				endpoint: urlValidation.fallbackBaseUrl,
				discoveredModels: [],
				selectedModelAvailable: null,
				latencyMs: Math.max(0, Date.now() - startedAt),
				failure
			}
		}

		const baseUrl = urlValidation.baseUrl
		if (doesByokProviderRequireApiKey(request.provider) && apiKey.length === 0) {
			const failure = classifyByokProviderError(
				new MissingByokApiKeyError({
					message: `Missing BYOK API key for ${request.provider}.`
				}),
				{ provider: request.provider, explicitSecrets }
			)
			return {
				provider: request.provider,
				status: "unauthenticated",
				authStatus: "unauthenticated",
				endpoint: baseUrl,
				discoveredModels: [],
				selectedModelAvailable: null,
				latencyMs: Math.max(0, Date.now() - startedAt),
				failure
			}
		}

		const endpoint =
			request.provider === "gemini" ? `${baseUrl}?pageSize=1000` : `${baseUrl}/models`

		const headers: Record<string, string> = {
			Accept: "application/json"
		}
		if (request.provider === "gemini") {
			headers["x-goog-api-key"] = apiKey
		} else if (request.provider === "anthropic") {
			headers["x-api-key"] = apiKey
			headers["anthropic-version"] = "2023-06-01"
			headers["anthropic-dangerous-direct-browser-access"] = "true"
		} else if (apiKey.length > 0) {
			headers.Authorization = `Bearer ${apiKey}`
		}
		if (request.provider === "openrouter") {
			headers["HTTP-Referer"] = "https://ahademy.edu.vn"
			headers["X-Title"] = "Ahademy STEM Tutor"
		}

		const httpClient = request.httpClient ?? makeFetchHttpClient()
		const timeoutMs = Math.max(250, request.timeoutMs ?? DEFAULT_BYOK_PROBE_TIMEOUT_MS)

		const executeProbeGet = (url: string) =>
			httpClient.execute(HttpClientRequest.get(url, { headers }))

		const probeProgram = Effect.gen(function* () {
			let response = yield* executeProbeGet(endpoint)

			if (request.provider === "ollama" && response.status === 404 && baseUrl.endsWith("/v1")) {
				const tagsEndpoint = `${baseUrl.slice(0, -3)}/api/tags`
				response = yield* executeProbeGet(tagsEndpoint)
			}

			const latencyMs = Math.max(0, Date.now() - startedAt)
			if (response.status < 200 || response.status >= 300) {
				const errBody = yield* response.text
				const failure = classifyByokProviderError(
					`${request.provider} API returned HTTP ${response.status}: ${errBody}`,
					{ provider: request.provider, explicitSecrets }
				)
				const status: ByokProviderProbeStatus =
					failure.class === "invalid_api_key"
						? "unauthenticated"
						: failure.class === "rate_limited"
							? "rate_limited"
							: "error"
				const authStatus: ByokProviderAuthStatus =
					failure.class === "invalid_api_key" ? "unauthenticated" : "unknown"
				return {
					provider: request.provider,
					status,
					authStatus,
					endpoint,
					discoveredModels: [],
					selectedModelAvailable: null,
					latencyMs,
					failure
				} satisfies ByokProviderProbeResult
			}

			const rawText = yield* response.text
			let parsedPayload: unknown = null
			if (rawText.trim().length > 0) {
				try {
					parsedPayload = JSON.parse(rawText)
				} catch {
					parsedPayload = null
				}
			}
			const discoveredModels = extractDiscoveredModelSlugs(request.provider, parsedPayload)
			const selectedModel =
				request.model !== undefined && request.model.trim().length > 0
					? normalizeByokModelSlug(request.model, request.provider)
					: BYOK_PROVIDER_CATALOG[request.provider].defaultModel

			const hasParsedJsonObject = parsedPayload !== null && typeof parsedPayload === "object"

			let authStatus: ByokProviderAuthStatus = isByokLocalProvider(request.provider)
				? "unknown"
				: request.provider === "openrouter"
					? "unknown"
					: hasParsedJsonObject
						? "authenticated"
						: "unknown"

			if (request.provider === "openrouter") {
				const authResponse = yield* executeProbeGet(`${baseUrl}/auth/key`)
				if (authResponse.status < 200 || authResponse.status >= 300) {
					const authErrBody = yield* authResponse.text
					const authFailure = classifyByokProviderError(
						`${request.provider} API returned HTTP ${authResponse.status}: ${authErrBody}`,
						{ provider: request.provider, explicitSecrets }
					)
					const authProbeStatus: ByokProviderProbeStatus =
						authFailure.class === "invalid_api_key"
							? "unauthenticated"
							: authFailure.class === "rate_limited"
								? "rate_limited"
								: "error"
					return {
						provider: request.provider,
						status: authProbeStatus,
						authStatus: authFailure.class === "invalid_api_key" ? "unauthenticated" : "unknown",
						endpoint,
						discoveredModels,
						selectedModelAvailable: null,
						latencyMs: Math.max(0, Date.now() - startedAt),
						failure: authFailure
					} satisfies ByokProviderProbeResult
				}
				const authText = yield* authResponse.text
				if (authText.trim().length > 0) {
					try {
						const authJson = JSON.parse(authText) as Record<string, unknown>
						if (
							typeof authJson === "object" &&
							authJson !== null &&
							typeof authJson.data === "object" &&
							authJson.data !== null &&
							!Array.isArray(authJson.data) &&
							Object.keys(authJson.data).length > 0
						) {
							authStatus = "authenticated"
						}
					} catch {
						authStatus = "unknown"
					}
				}
			}

			if (isByokLocalProvider(request.provider)) {
				if (discoveredModels.length === 0) {
					return {
						provider: request.provider,
						status: "model_missing",
						authStatus,
						endpoint,
						discoveredModels,
						selectedModelAvailable: false,
						latencyMs,
						failure: null
					} satisfies ByokProviderProbeResult
				}
				const available = matchesDiscoveredModel(request.provider, selectedModel, discoveredModels)
				return {
					provider: request.provider,
					status: available ? "ready" : "model_missing",
					authStatus,
					endpoint,
					discoveredModels,
					selectedModelAvailable: available,
					latencyMs,
					failure: null
				} satisfies ByokProviderProbeResult
			}

			if (authStatus !== "authenticated") {
				const unverifiedFailure = classifyByokProviderError(
					`${request.provider} authentication check did not confirm API key validity.`,
					{ provider: request.provider, explicitSecrets }
				)
				return {
					provider: request.provider,
					status: "error",
					authStatus,
					endpoint,
					discoveredModels,
					selectedModelAvailable: null,
					latencyMs: Math.max(0, Date.now() - startedAt),
					failure: unverifiedFailure
				} satisfies ByokProviderProbeResult
			}

			const selectedModelAvailable =
				discoveredModels.length > 0
					? matchesDiscoveredModel(request.provider, selectedModel, discoveredModels)
					: null

			if (discoveredModels.length > 0 && !selectedModelAvailable) {
				return {
					provider: request.provider,
					status: "model_missing",
					authStatus,
					endpoint,
					discoveredModels,
					selectedModelAvailable: false,
					latencyMs,
					failure: null
				} satisfies ByokProviderProbeResult
			}

			return {
				provider: request.provider,
				status: "ready",
				authStatus,
				endpoint,
				discoveredModels,
				selectedModelAvailable,
				latencyMs,
				failure: null
			} satisfies ByokProviderProbeResult
		})

		const signalAwareProgram =
			request.signal !== undefined
				? Effect.raceFirst(probeProgram, failOnAbortSignal(request.signal))
				: probeProgram

		return yield* signalAwareProgram.pipe(
			Effect.timeout(Duration.millis(timeoutMs)),
			Effect.catch((cause) => {
				const failure = request.signal?.aborted
					? classifyByokProviderError(
							new DOMException("The operation was aborted.", "AbortError"),
							{ provider: request.provider, explicitSecrets }
						)
					: classifyByokProviderError(
							`${request.provider} network error: ${
								cause instanceof Error && cause.name === "TimeoutError"
									? `Connection probe timed out after ${timeoutMs}ms.`
									: extractHttpClientFailureMessage(cause)
							}`,
							{ provider: request.provider, explicitSecrets }
						)
				return Effect.succeed({
					provider: request.provider,
					status: failure.class === "local_unreachable_or_cors" ? "unreachable" : "error",
					authStatus: "unknown",
					endpoint,
					discoveredModels: [],
					selectedModelAvailable: null,
					latencyMs: Math.max(0, Date.now() - startedAt),
					failure
				} satisfies ByokProviderProbeResult)
			})
		)
	}
)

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

export const makeByokTanStackAdapter = <const TModel extends string = string>(
	options: ByokTanStackAdapterOptions & { readonly model?: TModel | undefined }
): AhademyByokTextAdapter<TModel> => {
	const resolvedKey = options.apiKey ?? ""
	const hasCustomModel = options.model !== undefined && options.model.trim().length > 0
	if (!hasCustomModel && options.baseUrl === undefined && options.httpClient === undefined) {
		return ahademyKeyedByokAdapters[options.provider].create(
			resolvedKey
		) as AhademyByokTextAdapter<TModel>
	}
	const fallbackModel = BYOK_PROVIDER_CATALOG[options.provider].defaultModel as TModel
	const resolvedModel = hasCustomModel
		? (normalizeByokModelSlug(options.model, options.provider) as TModel)
		: fallbackModel
	return new AhademyByokTextAdapter(options, resolvedModel)
}

export interface TanStackTutorBreakdownRequest extends StudentTutorContext {
	readonly adapter: AnyTextAdapter
	readonly threadId?: string | undefined
	readonly signal?: AbortSignal | undefined
}

export const resolveTutorThreadId = (
	request: StudentTutorContext & { readonly threadId?: string | undefined }
): TutorThreadId => {
	if (request.threadId !== undefined && request.threadId.trim().length > 0) {
		return TutorThreadId.makeUnsafe(request.threadId.trim())
	}
	if (request.examQuestion !== undefined) {
		return TutorThreadId.makeUnsafe(`ahademy-byok-question-${request.examQuestion.questionId}`)
	}
	if (request.conceptId !== undefined) {
		return TutorThreadId.makeUnsafe(`ahademy-byok-concept-${request.conceptId}`)
	}
	return TutorThreadId.makeUnsafe("ahademy-byok-tutor-session")
}

const failOnAbortSignal = (signal: AbortSignal): Effect.Effect<never, AIError> =>
	Effect.callback<never, AIError>((resume) => {
		const onAbort = () => {
			resume(
				Effect.fail(
					new AIError({
						message: "AbortError: The operation was aborted.",
						cause: signal.reason ?? new Error("The operation was aborted.")
					})
				)
			)
		}
		if (signal.aborted) {
			onAbort()
			return
		}
		signal.addEventListener("abort", onAbort, { once: true })
		return Effect.sync(() => {
			signal.removeEventListener("abort", onAbort)
		})
	})

export const generateByokHomeworkBreakdownWithTanStackAi = Effect.fn(
	"ByokTutor.generateByokHomeworkBreakdownWithTanStackAi"
)(function* (request: TanStackTutorBreakdownRequest) {
	const chatCall = chat({
		adapter: request.adapter,
		threadId: resolveTutorThreadId(request),
		systemPrompts: [buildStudentTutorSystemPrompt(resolveTutorContextSubject(request))],
		messages: [buildTanStackTutorUserMessage(request)],
		outputSchema: ByokHomeworkBreakdownToolSchema,
		stream: false
	})
	const rawResult =
		request.signal !== undefined
			? yield* Effect.raceFirst(chatCall, failOnAbortSignal(request.signal))
			: yield* chatCall

	const breakdown = yield* Schema.decodeUnknownEffect(ByokHomeworkBreakdown)(
		normalizeRawBreakdownPayload(rawResult)
	).pipe(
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
		...(breakdown.commonTrapWarning !== undefined ? [breakdown.commonTrapWarning] : [])
	]
	for (const markdownField of stemMarkdownFields) {
		yield* validateBreakdownStemField(markdownField)
	}

	return breakdown
})

export const formatBreakdownForFollowUpHistory = (breakdown: ByokHomeworkBreakdown): string => {
	const parts: Array<string> = [
		`### ${breakdown.title}`,
		breakdown.realWorldHook.explanationMarkdown,
		`#### ${breakdown.analogyBlock.title}`,
		breakdown.analogyBlock.bodyMarkdown
	]
	if (breakdown.socraticHints !== undefined && breakdown.socraticHints.length > 0) {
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
			...breakdown.suggestedFollowUpQuestions.map((question, idx) => `${idx + 1}. ${question}`)
		)
	}
	parts.push(
		"#### Trình bày xuôi:",
		...breakdown.forwardExecution.steps.map(
			(step) => `Bước ${step.stepNumber}: ${step.description} ($${step.latexExpression}$)`
		),
		`Đáp số: ${breakdown.forwardExecution.finalAnswerText}`
	)
	return parts.join("\n\n")
}

export const MAX_TUTOR_FOLLOW_UP_HISTORY_CHARS = 32_000

export const buildTutorFollowUpHistoryMessages = (
	input: StudentTutorContext & {
		readonly breakdown: ByokHomeworkBreakdown | null
		readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
		readonly maxChars?: number | undefined
	}
): ReadonlyArray<{
	readonly role: "user" | "assistant"
	readonly content: string
}> => {
	if (input.breakdown === null && input.followUpMessages.length === 0) {
		return []
	}
	const hasRichContext =
		input.conceptPack !== undefined ||
		input.conceptId !== undefined ||
		input.examQuestion !== undefined ||
		(input.referenceSolutionMarkdown !== undefined &&
			input.referenceSolutionMarkdown.trim().length > 0) ||
		(input.studentAttemptMarkdown !== undefined &&
			input.studentAttemptMarkdown.trim().length > 0) ||
		(input.attachments !== undefined && input.attachments.length > 0) ||
		input.coachingStyle !== undefined

	const trimmedStudentQuestion = input.studentQuestion.trim()
	const firstFollowUp = input.followUpMessages[0]
	const canFoldContextIntoFirstFollowUp = input.breakdown === null && firstFollowUp?.role === "user"
	const firstFollowUpDuplicatesQuestion =
		canFoldContextIntoFirstFollowUp && firstFollowUp.content.trim() === trimmedStudentQuestion
	const firstFollowUpMergesEmptyDraftContext =
		canFoldContextIntoFirstFollowUp && trimmedStudentQuestion.length === 0
	const shouldFoldFirstFollowUp =
		firstFollowUpDuplicatesQuestion || firstFollowUpMergesEmptyDraftContext

	const skipAnchoredHead =
		input.breakdown === null &&
		(shouldFoldFirstFollowUp || (trimmedStudentQuestion.length === 0 && !hasRichContext))

	const effectiveFollowUps: ReadonlyArray<TutorFollowUpTurn> =
		shouldFoldFirstFollowUp && hasRichContext
			? [
					{
						...firstFollowUp,
						content: buildUserMessageText(
							firstFollowUpMergesEmptyDraftContext
								? { ...input, studentQuestion: firstFollowUp.content }
								: input
						)
					},
					...input.followUpMessages.slice(1)
				]
			: input.followUpMessages

	let anchoredHead: Array<{
		readonly role: "user" | "assistant"
		readonly content: string
	}> = skipAnchoredHead
		? []
		: [
				{
					role: "user",
					content: buildUserMessageText(input)
				}
			]
	if (input.breakdown !== null) {
		anchoredHead.push({
			role: "assistant",
			content: formatBreakdownForFollowUpHistory(input.breakdown)
		})
	}
	const budgetChars =
		input.maxChars !== undefined && Number.isFinite(input.maxChars)
			? Math.max(1, Math.trunc(input.maxChars))
			: MAX_TUTOR_FOLLOW_UP_HISTORY_CHARS

	if (anchoredHead.length > 0) {
		const maxHeadChars =
			effectiveFollowUps.length === 0
				? budgetChars
				: Math.floor(budgetChars * 0.6)
		const rawHeadChars = anchoredHead.reduce((acc, msg) => acc + msg.content.length, 0)
		if (maxHeadChars <= 0) {
			anchoredHead = []
		} else if (rawHeadChars > maxHeadChars) {
			if (anchoredHead.length === 1) {
				const only = anchoredHead[0]
				if (only !== undefined) {
					anchoredHead = [
						{
							role: only.role,
							content: only.content.slice(0, maxHeadChars)
						}
					]
				}
			} else {
				const first = anchoredHead[0]
				const second = anchoredHead[1]
				if (first !== undefined && second !== undefined) {
					const firstCap = Math.min(first.content.length, Math.floor(maxHeadChars / 2))
					const secondCap = Math.max(0, maxHeadChars - firstCap)
					const nextHead: Array<{
						readonly role: "user" | "assistant"
						readonly content: string
					}> = []
					if (firstCap > 0) {
						nextHead.push({
							role: first.role,
							content: first.content.slice(0, firstCap)
						})
					}
					if (secondCap > 0) {
						nextHead.push({
							role: second.role,
							content: second.content.slice(0, secondCap)
						})
					}
					anchoredHead = nextHead
				}
			}
		}
	}
	if (effectiveFollowUps.length === 0) {
		return anchoredHead
	}

	const headChars = anchoredHead.reduce((acc, msg) => acc + msg.content.length, 0)
	const remainingBudget = Math.max(0, budgetChars - headChars)

	let suffixStartIdx = effectiveFollowUps.length
	let usedChars = 0
	for (let idx = effectiveFollowUps.length - 1; idx >= 0; idx -= 1) {
		const turn = effectiveFollowUps[idx]
		if (turn === undefined) {
			continue
		}
		if (usedChars + turn.content.length > remainingBudget) {
			break
		}
		usedChars += turn.content.length
		suffixStartIdx = idx
	}

	const coalesceTurns = (
		turns: ReadonlyArray<{
			readonly role: "user" | "assistant"
			readonly content: string
		}>
	): ReadonlyArray<{
		readonly role: "user" | "assistant"
		readonly content: string
	}> => {
		const merged: Array<{
			readonly role: "user" | "assistant"
			readonly content: string
		}> = []
		let totalChars = 0
		for (const turn of turns) {
			if (turn.content.length === 0) {
				continue
			}
			const prev = merged[merged.length - 1]
			if (prev !== undefined && prev.role === turn.role) {
				const available = Math.max(0, budgetChars - totalChars - 2)
				if (available > 0) {
					const appended = turn.content.slice(0, available)
					merged[merged.length - 1] = {
						role: prev.role,
						content: `${prev.content}\n\n${appended}`
					}
					totalChars += 2 + appended.length
				}
			} else {
				const remaining = Math.max(0, budgetChars - totalChars)
				if (remaining <= 0) {
					break
				}
				const clipped =
					turn.content.length > remaining
						? turn.content.slice(0, remaining)
						: turn.content
				if (clipped.length > 0) {
					merged.push({
						role: turn.role,
						content: clipped
					})
					totalChars += clipped.length
				}
			}
		}
		return merged
	}

	const canStartWithAssistant = anchoredHead.at(-1)?.role === "user"
	while (
		!canStartWithAssistant &&
		suffixStartIdx < effectiveFollowUps.length &&
		effectiveFollowUps[suffixStartIdx]?.role === "assistant"
	) {
		suffixStartIdx += 1
	}

	if (suffixStartIdx >= effectiveFollowUps.length && remainingBudget > 0) {
		for (let idx = effectiveFollowUps.length - 1; idx >= 0; idx -= 1) {
			const candidate = effectiveFollowUps[idx]
			if (candidate?.role === "user") {
				return coalesceTurns([
					...anchoredHead,
					{
						role: "user",
						content: candidate.content.slice(0, remainingBudget)
					}
				])
			}
		}
	}

	const tail = effectiveFollowUps.slice(suffixStartIdx).map((turn) => ({
		role: turn.role,
		content: turn.content
	}))

	return coalesceTurns([...anchoredHead, ...tail])
}

export interface StreamingStemMarkdownSplit {
	readonly committedMarkdown: string
	readonly pendingFenceLanguage: string | null
	readonly pendingFenceRaw: string | null
}

export const splitStreamingStemMarkdown = (markdown: string): StreamingStemMarkdownSplit => {
	const lines = markdown.split("\n")
	let openFence: {
		readonly idx: number
		readonly char: "`" | "~"
		readonly len: number
		readonly lang: string
	} | null = null
	for (let idx = 0; idx < lines.length; idx += 1) {
		const line = (lines[idx] ?? "").replace(/\r$/, "")
		const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
		if (match === null) {
			continue
		}
		const marker = match[1]!
		const char = marker[0] as "`" | "~"
		const rest = (match[2] ?? "").trim()
		if (openFence === null) {
			// CommonMark §4.5: backtick fence info strings cannot contain backticks.
			if (char === "`" && rest.includes("`")) {
				continue
			}
			openFence = {
				idx,
				char,
				len: marker.length,
				lang: rest
			}
		} else if (
			char === openFence.char &&
			marker.length >= openFence.len &&
			rest.length === 0
		) {
			openFence = null
		}
	}
	if (openFence === null) {
		return {
			committedMarkdown: markdown,
			pendingFenceLanguage: null,
			pendingFenceRaw: null
		}
	}
	return {
		committedMarkdown: lines.slice(0, openFence.idx).join("\n"),
		pendingFenceLanguage: openFence.lang.length > 0 ? openFence.lang : "text",
		pendingFenceRaw: lines.slice(openFence.idx + 1).join("\n")
	}
}

type BivariantEffectToolExecute = {
	bivarianceHack(input: unknown, ctx: ToolExecutionContext): Effect.Effect<unknown, unknown, never>
}["bivarianceHack"]

export interface ByokTutorEffectTool {
	readonly _tag: "EffectServerTool"
	readonly def: {
		readonly name: string
		readonly description: string
		readonly inputSchema?: SchemaInput | undefined
		readonly outputSchema?: SchemaInput | undefined
	}
	readonly execute: BivariantEffectToolExecute
}

export type ByokFollowUpTool = ByokTutorEffectTool | AnyTool

const isByokTutorEffectTool = (tool: ByokFollowUpTool): tool is ByokTutorEffectTool =>
	"_tag" in tool && tool._tag === "EffectServerTool"

const adaptByokFollowUpTool = (tool: ByokFollowUpTool): AnyTool => {
	if (isByokTutorEffectTool(tool)) {
		const { def, execute } = tool
		return {
			name: def.name,
			description: def.description,
			...(def.inputSchema !== undefined ? { inputSchema: def.inputSchema } : {}),
			...(def.outputSchema !== undefined ? { outputSchema: def.outputSchema } : {}),
			execute: (args, ctx) =>
				Effect.runPromise(
					execute(args, ctx ?? { emitCustomEvent: () => {} }),
					ctx?.abortSignal !== undefined ? { signal: ctx.abortSignal } : undefined
				)
		}
	}
	return tool
}

export interface TanStackTutorFollowUpRequest extends StudentTutorContext {
	readonly adapter: AnyTextAdapter
	readonly threadId?: string | undefined
	readonly signal?: AbortSignal | undefined
	readonly priorMessages?:
		| ReadonlyArray<{
				readonly role: "user" | "assistant"
				readonly content: string
		  }>
		| undefined
	readonly tools?: ReadonlyArray<ByokFollowUpTool> | undefined
	readonly extraSystemPrompts?: ReadonlyArray<string> | undefined
	readonly maxToolIterations?: number | undefined
}

export const streamByokFollowUpWithTanStackAi = (
	request: TanStackTutorFollowUpRequest
): Stream.Stream<StreamChunk, AIError> => {
	const historyMessages: Array<ModelMessage> = (request.priorMessages ?? []).map((msg) => ({
		role: msg.role,
		content: msg.content
	}))

	const latestUserMessage: ModelMessage =
		historyMessages.length > 0
			? (() => {
					const trimmedPrompt = request.studentQuestion.trim()
					const attachments = request.attachments ?? []
					if (attachments.length === 0) {
						return {
							role: "user" as const,
							content: trimmedPrompt
						}
					}
					const parts: Array<ContentPart> = [
						{
							type: "text",
							content: trimmedPrompt
						},
						...attachments.map((attachment): ContentPart => ({
							type: "image",
							source: {
								type: "data",
								value: attachment.dataUrl,
								mimeType: attachment.mimeType
							}
						}))
					]
					return {
						role: "user" as const,
						content: parts
					}
				})()
			: buildTanStackTutorUserMessage(request)

	const systemPrompts = [
		buildStudentTutorSystemPrompt(resolveTutorContextSubject(request)),
		...(request.extraSystemPrompts ?? []).filter((prompt) => prompt.trim().length > 0)
	]
	const adaptedTools =
		request.tools !== undefined && request.tools.length > 0
			? request.tools.map(adaptByokFollowUpTool)
			: undefined

	const baseStream = chat({
		adapter: request.adapter,
		threadId: resolveTutorThreadId(request),
		systemPrompts,
		messages: [...historyMessages, latestUserMessage],
		...(adaptedTools !== undefined
			? {
					tools: adaptedTools,
					agentLoopStrategy: maxIterations(request.maxToolIterations ?? 6)
				}
			: {})
	}).pipe(
		Stream.mapEffect((chunk) => {
			if (chunk.type === EventType.RUN_ERROR) {
				const rawErrorMessage =
					typeof chunk.message === "string" && chunk.message.trim().length > 0
						? chunk.message
						: typeof chunk.error?.message === "string" && chunk.error.message.trim().length > 0
							? chunk.error.message
							: "BYOK follow-up stream failed."
				return Effect.fail(new AIError({ message: rawErrorMessage, cause: chunk }))
			}
			return Effect.succeed(chunk)
		})
	)

	return request.signal !== undefined
		? Stream.interruptWhen(baseStream, failOnAbortSignal(request.signal))
		: baseStream
}

export const askByokFollowUpWithTanStackAi = Effect.fn("ByokTutor.askByokFollowUpWithTanStackAi")(
	function* (request: TanStackTutorFollowUpRequest) {
		const chunks = yield* Stream.runCollect(streamByokFollowUpWithTanStackAi(request))
		const deltas: Array<string> = []
		for (const chunk of chunks) {
			if (chunk.type === EventType.TEXT_MESSAGE_CONTENT && typeof chunk.delta === "string") {
				deltas.push(chunk.delta)
			}
		}
		return deltas.join("").trim()
	}
)

export interface ImportedExerciseCandidate {
	readonly candidateId: string
	readonly label: string
	readonly sectionLabel: string
	readonly questionType: "multiple_choice" | "true_false_cluster" | "short_response" | "freeform"
	readonly promptMarkdown: string
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
}

const QUESTION_SPLIT_REGEX = /(?:^|\n)(?=(?:Câu|Bài|Question|Problem)\s+\d+\s*[.:)-])/giu

const QUESTION_HEADER_PREFIX_REGEX = /^((?:Câu|Bài|Question|Problem)\s+\d+)\s*[.:)-]?\s*/iu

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
			/\bA\s*[.)]/u.test(segment) && /\bB\s*[.)]/u.test(segment) && /\bC\s*[.)]/u.test(segment)
		return {
			candidateId: `import-text-${idx + 1}`,
			label,
			sectionLabel: hasMcqOptions ? "PHẦN I — Trắc nghiệm" : "Tự luận / Trả lời ngắn",
			questionType: hasMcqOptions ? "multiple_choice" : "freeform",
			promptMarkdown: segment
		}
	})
}

export const examQuestionsToImportCandidates = (
	questions: ReadonlyArray<ExamQuestion>
): ReadonlyArray<ImportedExerciseCandidate> =>
	questions.map((question, idx) =>
		ExamQuestion.match(question, {
			MultipleChoiceQuestion: (mcq): ImportedExerciseCandidate => ({
				candidateId: `import-exam-${mcq.questionId}`,
				label: `Câu ${idx + 1} (${mcq.questionId})`,
				sectionLabel: "PHẦN I — Trắc nghiệm 4 lựa chọn",
				questionType: "multiple_choice",
				promptMarkdown: [
					mcq.promptMarkdown,
					...mcq.options.map((choice, cIdx) => `${String.fromCharCode(65 + cIdx)}. ${choice}`)
				].join("\n"),
				examQuestion: mcq,
				referenceSolutionMarkdown: mcq.explanationMarkdown
			}),
			TrueFalseClusterQuestion: (tf): ImportedExerciseCandidate => ({
				candidateId: `import-exam-${tf.questionId}`,
				label: `Câu ${idx + 1} (${tf.questionId})`,
				sectionLabel: "PHẦN II — Đúng / Sai chùm 4 mệnh đề",
				questionType: "true_false_cluster",
				promptMarkdown: [
					tf.promptMarkdown,
					...tf.statements.map(
						(stmt, sIdx) => `${String.fromCharCode(97 + sIdx)}) ${stmt.textMarkdown}`
					)
				].join("\n"),
				examQuestion: tf,
				referenceSolutionMarkdown: tf.explanationMarkdown
			}),
			ShortResponseQuestion: (sr): ImportedExerciseCandidate => ({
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
					input.explanationMarkdown?.trim() || "Học sinh tự nhập câu hỏi trắc nghiệm."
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
					input.explanationMarkdown?.trim() || "Học sinh tự nhập câu hỏi Đúng/Sai."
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
					input.explanationMarkdown?.trim() || "Học sinh tự nhập câu hỏi trả lời ngắn."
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

export const extractQuestionsFromAssistantMarkdown = (markdown: string): ReadonlyArray<string> => {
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
			if (cleaned.endsWith("?") && cleaned.length >= 12 && cleaned.length <= 180) {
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
		...(input.breakdown?.socraticHints?.map((hint) => hint.guidingQuestion) ?? []),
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
		for (let nextIdx = index + 1; nextIdx < followUpMessages.length; nextIdx += 1) {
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
		trimmedCurrent.length > 0 && trimmedCurrent !== recalledDraft ? trimmedCurrent : null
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
	subject: Schema.optional(TutorSubjectScope),
	conceptId: Schema.optional(ConceptId),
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
	modelSelectionByProvider: Schema.optional(Schema.Record(Schema.String, ByokModelSelectionSchema)),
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
	stickyModelSelectionByProvider: Schema.Record(Schema.String, ByokModelSelectionSchema),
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
export type PersistedTutorThreadStoreStorage = typeof PersistedTutorThreadStoreStorageSchema.Type

const decodeTutorThreadStorageOption = Schema.decodeUnknownOption(
	PersistedTutorThreadStoreStorageSchema
)

export const isPersistedTutorThread = (thread: {
	readonly attachments: ReadonlyArray<ByokQuestionAttachment>
	readonly breakdown: ByokHomeworkBreakdown | null
	readonly followUpMessages: ReadonlyArray<TutorFollowUpTurn>
}): boolean =>
	thread.followUpMessages.length > 0 || thread.breakdown !== null || thread.attachments.length > 0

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
	const normalized = createByokModelSelection(selection.provider, selection.model)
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

export const encodePersistedTutorThreadStore = (state: PersistedTutorThreadStoreState): string =>
	JSON.stringify({
		version: TUTOR_THREADS_STORAGE_VERSION,
		state
	})
