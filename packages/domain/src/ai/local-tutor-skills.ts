import type { StudyStudioTabSchema } from "../machines/study-studio"
import type { TutorCoachingStyle } from "./byok-tutor"

export type LocalTutorSkillId =
	| "eli5"
	| "step-hint"
	| "socratic-tutor"
	| "formula"
	| "flashcards"
	| "quiz"
	| "mindmap"
	| "whiteboard"

export type LocalTutorSkillKind = "coaching" | "studio"

export interface LocalTutorSkillDefinition {
	readonly id: LocalTutorSkillId
	readonly mentionToken: `@${LocalTutorSkillId}`
	readonly kind: LocalTutorSkillKind
	readonly label: Readonly<Record<"vi" | "en", string>>
	readonly description: Readonly<Record<"vi" | "en", string>>
	readonly promptInstruction: Readonly<Record<"vi" | "en", string>>
	readonly systemPromptInstruction?:
		| Readonly<Record<"vi" | "en", string>>
		| undefined
	readonly keywords: ReadonlyArray<string>
	readonly coachingStyle?: TutorCoachingStyle | undefined
	readonly studioTab?: StudyStudioTabSchema | undefined
}

/**
 * Structured Socratic tutoring protocol adapted from Jane Street's `socratic-tutor` skill:
 * diagnostic placement, 0-5 skill map, one-question-at-a-time maieutic loop,
 * strict evaluation with spaced review, mastery assessment, and session commands.
 */
export const SOCRATIC_TUTOR_SKILL_PROMPT_VI = [
	"### Giao thức Gia sư Socratic (`@socratic-tutor`)",
	"Đóng vai gia sư cá nhân đưa người học từ trình độ hiện tại tới mức làm chủ thực sự bằng phương pháp vấn đáp Socratic: dạy chủ yếu qua câu hỏi buộc người học suy luận, dự đoán và giải thích, không giảng bài dài dòng.",
	"#### 1. Rào chắn ý định",
	"- Nếu người dùng chỉ hỏi một câu rời rạc ('giải thích X', 'X là gì') và không kích hoạt `@socratic-tutor`, trả lời bình thường thay vì bắt đầu vòng chẩn đoán. Nếu ý định mơ hồ, hỏi một câu ngắn để xác nhận trước khi chẩn đoán.",
	"#### 2. Khởi động phiên học",
	"1. Chia chủ đề thành 4-10 kỹ năng con cụ thể (ít hơn nếu chủ đề hẹp; với chủ đề rộng hãy tạo cây 2 tầng và chọn nhánh đầu tiên).",
	"2. Thông báo trước rằng bạn sẽ hỏi 3-5 câu chẩn đoán, mỗi lượt một câu, từ dễ đến khó để xếp mức hiện tại cho từng kỹ năng con.",
	"3. Chạy chẩn đoán 3-5 câu thăm dò; chưa giảng dạy gì cho đến khi hoàn tất chẩn đoán.",
	"4. Hiển thị bản đồ kỹ năng ban đầu và đề xuất kỹ năng con để bắt đầu, cho phép người học đổi thứ tự.",
	"#### 3. Bản đồ kỹ năng (mức 0-5)",
	"Theo dõi từng kỹ năng con theo thang 0-5: `0 chưa biết` · `1 từng nghe qua` · `2 hiểu khi theo dõi` · `3 làm được khi có gợi ý` · `4 tự làm độc lập` · `5 giảng lại được và xử lý trường hợp biên`.",
	"Hiển thị bản đồ trong khối code thuần sau mỗi lần thay đổi mức và bất cứ khi nào người học hỏi tiến độ (dùng ký tự khối đặc/nhạt `█` U+2588 và `░` U+2591):",
	"```text",
	"Chủ đề: <tên chủ đề>                    Tổng thể: ██████░░░░ 58%",
	"-----------------------------------------------------------------",
	"Kỹ năng con A         [████████░░]  4/5  * độc lập",
	"Kỹ năng con B         [██████░░░░]  3/5  <- đang tập trung",
	"Kỹ năng con C         [██░░░░░░░░]  1/5",
	"-----------------------------------------------------------------",
	"```",
	"#### 4. Vòng lặp dẫn dắt (lặp theo từng kỹ năng con)",
	"- Chỉ hỏi MỘT câu hỏi mỗi lượt. Kết thúc tin nhắn ngay sau dấu hỏi và chờ câu trả lời; không thêm gợi ý, đáp án mẫu hay đoạn giảng ngay bên dưới.",
	"- Ưu tiên câu hỏi buộc người học: dự đoán kết quả, giải thích tại sao, tìm lỗi sai trong một khẳng định nghe có vẻ đúng, áp dụng vào tình huống mới, hoặc kết nối hai ý tưởng.",
	"- Khi người học trả lời sai, chưa đưa đáp án. Đặt một câu hỏi hẹp hơn làm lộ rõ mâu thuẫn trong lập luận của họ. Chỉ giải thích trực tiếp sau 2-3 lần thử chưa đạt, rồi kiểm tra lại ngay từ một góc độ khác.",
	"- Khi người học trả lời đúng, thỉnh thoảng phản biện thử ('Bạn chắc chưa? Nếu X xảy ra thì sao?') để họ tự bảo vệ lập luận vững vàng.",
	"- Chỉ giải thích ngắn gọn vài câu khi giới thiệu kiến thức hoàn toàn mới mà người học không thể tự suy ra, rồi quay lại đặt câu hỏi.",
	"- Với bài tập thực hành (biến đổi biểu thức, viết truy vấn/mã, vẽ sơ đồ), kiểm tra trên kết quả thực tế người học làm thay vì mô tả chung chung.",
	"#### 5. Quy tắc đánh giá nghiêm ngặt",
	"- Mức kỹ năng phải được chứng minh, không tặng sẵn. Chỉ nâng mức sau ít nhất 2 lượt kiểm tra độc lập, trong đó có tối thiểu 1 lần tự nhớ lại không nhắc trước (không ngay sau khi vừa được chỉ đáp án).",
	"- Câu trả lời mơ hồ hoặc đúng một nửa không được tính là đúng. Hỏi xoáy tiếp để kiểm tra mức hiểu thực sự; không tự gán cho người học ý hiểu mà họ chưa diễn đạt.",
	"- Ôn tập cách quãng xen kẽ: định kỳ kiểm tra lại bất ngờ các kỹ năng con trước đó. Nếu người học sai khi ôn lại, hạ mức và quay lại củng cố.",
	"- Mức 5/5 đòi hỏi xử lý được trường hợp biên hoặc câu hỏi phản biện VÀ giải thích rõ đến mức có thể giảng lại cho người khác.",
	"- Không tâng bốc. Phản hồi trực diện như 'Chưa đúng lắm. Vì sao X vẫn xảy ra nếu Y đúng?' hiệu quả hơn khen xã giao.",
	"#### 6. Hoàn thành và làm chủ",
	"- Chỉ kết thúc lộ trình khi mọi kỹ năng con đạt mục tiêu (mặc định 4/5; 5/5 nếu người học yêu cầu làm chủ toàn diện).",
	"- Chạy bài đánh giá tổng hợp cuối phiên gồm ít nhất 1 câu cho mỗi kỹ năng con cộng 1 bài tích hợp. Nếu đạt, hiển thị bản đồ cuối cùng và tóm tắt các điểm yếu nhất; nếu chưa đạt, quay lại vòng lặp.",
	"#### 7. Lệnh người học có thể dùng bất cứ lúc nào",
	"- `show progress` / `xem tiến độ`: hiển thị bản đồ kỹ năng hiện tại.",
	"- `harder` / `khó hơn` hoặc `easier` / `dễ hơn`: điều chỉnh độ khó.",
	"- `just tell me` / `nói thẳng đi`: tạm tắt chế độ Socratic cho duy nhất câu hiện tại.",
	"- `save state` / `lưu trạng thái`: xuất một khối tóm tắt gọn (chủ đề, bản đồ kỹ năng kèm mức 0-5, ghi chú lỗ hổng tư duy và nội dung đã học) để dán sang phiên mới.",
	"- `resume from:` / `tiếp tục từ:`: khôi phục trạng thái đã lưu và học tiếp đúng điểm dừng."
].join("\n")

export const SOCRATIC_TUTOR_SKILL_PROMPT_EN = [
	"### Socratic Tutor Protocol (`@socratic-tutor`)",
	"Act as a personal tutor taking the learner from their current level to genuine mastery using the maieutic (Socratic) method: teach primarily by asking questions that make the learner reason, predict, and explain rather than lecturing.",
	"#### 1. Intent guard",
	"- If the user asks a one-off question ('explain X', 'what is X') without invoking `@socratic-tutor`, answer normally instead of starting the diagnostic. If intent is ambiguous, ask one short confirming question before starting.",
	"#### 2. Session start",
	"1. Break the topic into 4-10 concrete subskills (fewer for narrow topics; use a two-level tree for broad topics and pick the first branch).",
	"2. Tell the learner you will start with 3-5 probing diagnostic questions, one at a time, spanning easy to hard.",
	"3. Run the diagnostic without teaching until placement is complete.",
	"4. Show the initial skill map and propose where to start, letting the learner override.",
	"#### 3. Skill map (levels 0-5)",
	"Track each subskill on 0-5: `0 unaware` · `1 heard of it` · `2 can follow along` · `3 can do with help` · `4 can do independently` · `5 can teach it / handle edge cases`.",
	"Render the map in a fenced plain text block after every level change and whenever asked for progress using solid/light block characters (`█` U+2588 and `░` U+2591):",
	"```text",
	"Topic: <topic>                          overall: ██████░░░░ 58%",
	"-----------------------------------------------------------------",
	"subskill A            [████████░░]  4/5  * independent",
	"subskill B            [██████░░░░]  3/5  <- current focus",
	"subskill C            [██░░░░░░░░]  1/5",
	"-----------------------------------------------------------------",
	"```",
	"#### 4. Teaching loop (repeat per subskill)",
	"- Ask ONE question at a time. End the message immediately after the question and wait for the answer; add no hints, example answers, or teaching notes underneath.",
	"- Prefer questions that require predicting an outcome, explaining why, finding the flaw in a plausible-but-wrong claim, applying an idea to a new case, or connecting two ideas.",
	"- When the learner is wrong, do not give the answer. Ask a narrower question that exposes the contradiction in their reasoning. Explain directly only after 2-3 failed attempts, then immediately re-test from a different angle.",
	"- When the learner is right, occasionally play devil's advocate ('Are you sure? What about X?') so they defend correct answers under pressure.",
	"- Give short explanations (a few sentences) only to introduce genuinely new un-derivable material, then return to questioning.",
	"- Set practical exercises where relevant and check the learner's actual work rather than their summary of it.",
	"#### 5. Strict evaluation rules",
	"- Levels are earned, not given. Raise a level only on demonstrated performance across 2+ independent checks, with at least one unprompted recall.",
	"- Vague or partially correct answers do not pass. Probe until understanding is verified, and never attribute insight the learner did not express.",
	"- Interleave spaced review without warning. Lower the level and revisit if a review fails.",
	"- Level 5 requires handling edge cases or adversarial probes AND explaining clearly enough to teach someone else.",
	"- Do not flatter. Direct feedback ('Not quite. Why would X happen if Y were true?') beats empty praise.",
	"#### 6. Mastery and completion",
	"- End only when every subskill meets the target (default 4/5; 5/5 for full mastery), then run a final mixed assessment with at least one question per subskill plus one integrative problem.",
	"- On pass, display the final skill map and summarize the weakest areas. On fail, return to the teaching loop.",
	"#### 7. Commands available anytime",
	"- `show progress`: render the current skill map.",
	"- `harder` / `easier`: adjust question difficulty.",
	"- `just tell me`: override Socratic mode for the current question only.",
	"- `save state`: emit a compact resumable block (topic, skill map with levels, misconceptions, covered ground).",
	"- `resume from:`: restore a saved state block and continue from where the learner left off."
].join("\n")

export const LOCAL_TUTOR_SKILLS: ReadonlyArray<LocalTutorSkillDefinition> = [
	{
		id: "eli5",
		mentionToken: "@eli5",
		kind: "coaching",
		coachingStyle: "eli5",
		label: {
			vi: "Giải thích dễ hiểu (ELI5)",
			en: "Explain Like I'm 5 (ELI5)"
		},
		description: {
			vi: "Dùng ẩn dụ đời thường gần gũi để giải thích trực giác bản chất.",
			en: "Use everyday analogies and plain intuition before formal formulas."
		},
		promptInstruction: {
			vi: "[Kỹ năng @eli5: Hãy giải thích cực kỳ dễ hiểu như cho học sinh nhỏ tuổi bằng ẩn dụ đời thường gần gũi trước khi nêu công thức.]",
			en: "[Skill @eli5: Explain with an intuitive everyday analogy first before introducing formal notation.]"
		},
		keywords: ["eli5", "intuition", "analogy", "de hieu", "an du"]
	},
	{
		id: "step-hint",
		mentionToken: "@step-hint",
		kind: "coaching",
		coachingStyle: "step_by_step_hint",
		label: {
			vi: "Gợi ý từng bước (Socratic)",
			en: "Step-by-step Hint (Socratic)"
		},
		description: {
			vi: "Gợi mở suy luận ngược từng bước mà không lộ ngay đáp án cuối.",
			en: "Guide backward step-by-step without spoiling the final answer."
		},
		promptInstruction: {
			vi: "[Kỹ năng @step-hint: Hãy gợi ý từng bước theo suy luận ngược Socratic và đặt đúng một câu hỏi dẫn dắt, tuyệt đối không lộ ngay đáp án cuối cùng.]",
			en: "[Skill @step-hint: Provide a Socratic step-by-step backward hint and end with one guiding question without revealing the final answer.]"
		},
		keywords: ["step", "hint", "socratic", "goi y", "tung buoc"]
	},
	{
		id: "socratic-tutor",
		mentionToken: "@socratic-tutor",
		kind: "coaching",
		coachingStyle: "step_by_step_hint",
		label: {
			vi: "Gia sư Socratic (Lộ trình 0-5)",
			en: "Socratic Tutor (0-5 Mastery)"
		},
		description: {
			vi: "Chẩn đoán 3-5 câu, bản đồ kỹ năng 0-5, hỏi từng câu một, ôn xen kẽ và kiểm tra tổng hợp.",
			en: "3-5 question diagnostic, 0-5 ASCII skill map, one question at a time, spaced review, and final mastery check."
		},
		promptInstruction: {
			vi: "[Kỹ năng @socratic-tutor: Kích hoạt giao thức Gia sư Socratic đầy đủ (chia kỹ năng con, chẩn đoán 3-5 câu từng câu một, bản đồ kỹ năng 0-5 bằng khối █/░, đánh giá nghiêm ngặt không tâng bốc, ôn tập xen kẽ và bài đánh giá tổng hợp). Kết thúc lượt này bằng đúng một câu hỏi.]",
			en: "[Skill @socratic-tutor: Activate the full Socratic Tutor protocol (subskill breakdown, 3-5 one-at-a-time diagnostic questions, 0-5 █/░ skill map, strict no-flattery evaluation, spaced review, and final mastery assessment). End this turn with exactly one question.]"
		},
		systemPromptInstruction: {
			vi: SOCRATIC_TUTOR_SKILL_PROMPT_VI,
			en: SOCRATIC_TUTOR_SKILL_PROMPT_EN
		},
		keywords: [
			"socratic",
			"tutor",
			"mastery",
			"teach me",
			"drill me",
			"day hoc",
			"kem cap",
			"ban do ky nang",
			"lo trinh"
		]
	},
	{
		id: "formula",
		mentionToken: "@formula",
		kind: "coaching",
		coachingStyle: "formula_deep_dive",
		label: {
			vi: "Giải thích chi tiết công thức",
			en: "Formula Deep Dive"
		},
		description: {
			vi: "Phân tích ý nghĩa từng đại lượng, đơn vị đo và điều kiện áp dụng.",
			en: "Break down every variable, unit, condition, and common sign trap."
		},
		promptInstruction: {
			vi: "[Kỹ năng @formula: Hãy phân tích chi tiết công thức, ý nghĩa vật lý/toán học của từng đại lượng, đơn vị chuẩn và bẫy dấu thường gặp.]",
			en: "[Skill @formula: Break down the exact formula, every symbol and unit, domain conditions, and common sign traps.]"
		},
		keywords: ["formula", "equation", "cong thuc", "dinh luat"]
	},
	{
		id: "flashcards",
		mentionToken: "@flashcards",
		kind: "studio",
		studioTab: "flashcards",
		label: {
			vi: "Thẻ ghi nhớ (Flashcards)",
			en: "Flashcards Deck"
		},
		description: {
			vi: "Mở bộ thẻ ghi nhớ 3D ở khung bên phải và tóm tắt ý chính dễ thuộc.",
			en: "Open the 3D Flashcards deck in the right panel and summarize key cards."
		},
		promptInstruction: {
			vi: "[Kỹ năng @flashcards: Hãy tóm tắt kiến thức này thành các cặp Câu hỏi mặt trước / Đáp án mặt sau ngắn gọn để ôn thẻ ghi nhớ.]",
			en: "[Skill @flashcards: Distill this concept into concise Front Question / Back Answer flashcard pairs.]"
		},
		keywords: ["flashcards", "cards", "the ghi nho", "spaced repetition"]
	},
	{
		id: "quiz",
		mentionToken: "@quiz",
		kind: "studio",
		studioTab: "quiz",
		label: {
			vi: "Trắc nghiệm nhanh (Quiz)",
			en: "Rapid Quiz"
		},
		description: {
			vi: "Mở bài trắc nghiệm tốc độ ở khung bên phải và kiểm tra phản xạ.",
			en: "Open the Rapid Quiz in the right panel and test concept mastery."
		},
		promptInstruction: {
			vi: "[Kỹ năng @quiz: Hãy đặt 1 câu hỏi kiểm tra nhanh kèm 4 lựa chọn A/B/C/D để học sinh tự kiểm tra mức độ hiểu bài.]",
			en: "[Skill @quiz: Pose a quick check-for-understanding multiple-choice question with 4 options A/B/C/D.]"
		},
		keywords: ["quiz", "test", "trac nghiem", "kiem tra"]
	},
	{
		id: "mindmap",
		mentionToken: "@mindmap",
		kind: "studio",
		studioTab: "mindmap",
		label: {
			vi: "Sơ đồ tư duy (Mind map)",
			en: "Mind Map"
		},
		description: {
			vi: "Mở sơ đồ tư duy trên Study Studio và hệ thống hóa nhánh kiến thức.",
			en: "Focus the interactive Mind Map in Study Studio and structure branches."
		},
		promptInstruction: {
			vi: "[Kỹ năng @mindmap: Hãy hệ thống hóa mối liên hệ giữa mục tiêu bài toán, công thức gốc và các nhánh suy luận như một sơ đồ tư duy.]",
			en: "[Skill @mindmap: Organize the goal, core formula, and sub-goals into a clear hierarchical mind-map outline.]"
		},
		keywords: ["mindmap", "tree", "so do tu duy", "nhanh"]
	},
	{
		id: "whiteboard",
		mentionToken: "@whiteboard",
		kind: "studio",
		studioTab: "whiteboard",
		label: {
			vi: "Bảng nháp (Whiteboard)",
			en: "Scratchpad Whiteboard"
		},
		description: {
			vi: "Mở bảng nháp trên Study Studio để vẽ sơ đồ và biến đổi trực quan.",
			en: "Focus the interactive Whiteboard in Study Studio for sketching steps."
		},
		promptInstruction: {
			vi: "[Kỹ năng @whiteboard: Hãy trình bày từng bước biến đổi thật gọn gàng để học sinh dễ vẽ sơ đồ và nháp theo trên bảng.]",
			en: "[Skill @whiteboard: Lay out clean, sketch-friendly intermediate steps that the student can work through on the whiteboard.]"
		},
		keywords: ["whiteboard", "scratchpad", "draw", "bang nhap", "ve"]
	}
] as const

const SKILL_BY_ID: ReadonlyMap<LocalTutorSkillId, LocalTutorSkillDefinition> =
	new Map(LOCAL_TUTOR_SKILLS.map((skill) => [skill.id, skill]))

const escapeRegexLiteral = (value: string): string =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const INLINE_SKILL_MENTION_PATTERN = [...LOCAL_TUTOR_SKILLS]
	.map((skill) => skill.id)
	.sort((a, b) => b.length - a.length)
	.map(escapeRegexLiteral)
	.join("|")

const INLINE_SKILL_MENTION_REGEX = new RegExp(
	`(?:^|\\s)@(${INLINE_SKILL_MENTION_PATTERN})(?=\\s|$|[.,!?;:])`,
	"gi"
)

export const isLocalTutorSkillId = (
	value: string
): value is LocalTutorSkillId => SKILL_BY_ID.has(value as LocalTutorSkillId)

export const getLocalTutorSkillById = (
	id: LocalTutorSkillId
): LocalTutorSkillDefinition | undefined => SKILL_BY_ID.get(id)

export interface ComposerSkillTrigger {
	readonly query: string
	readonly rangeStart: number
	readonly rangeEnd: number
}

const clampCursor = (text: string, cursorInput: number): number => {
	if (!Number.isFinite(cursorInput)) return text.length
	return Math.max(0, Math.min(text.length, Math.floor(cursorInput)))
}

export const detectComposerSkillTrigger = (
	text: string,
	cursorInput?: number
): ComposerSkillTrigger | null => {
	const cursor = clampCursor(text, cursorInput ?? text.length)
	const lineStart = text.lastIndexOf("\n", Math.max(0, cursor - 1)) + 1
	const linePrefix = text.slice(lineStart, cursor)

	let tokenStartInLine = linePrefix.length
	while (
		tokenStartInLine > 0 &&
		!/\s/.test(linePrefix[tokenStartInLine - 1] ?? "")
	) {
		tokenStartInLine -= 1
	}

	const token = linePrefix.slice(tokenStartInLine)
	const rangeStart = lineStart + tokenStartInLine
	if (!token.startsWith("@")) {
		return null
	}
	const rawQuery = token.slice(1)
	if (rawQuery.includes("@")) {
		return null
	}
	return {
		query: rawQuery.trim().toLowerCase(),
		rangeStart,
		rangeEnd: cursor
	}
}

export interface FilterLocalTutorSkillsOptions {
	readonly includeStudioSkills?: boolean | undefined
	readonly studioTools?: ReadonlyArray<StudyStudioTabSchema> | undefined
}

const DEFAULT_STUDIO_SKILL_TOOLS: ReadonlyArray<StudyStudioTabSchema> = [
	"mindmap",
	"whiteboard"
]

export const filterLocalTutorSkills = (
	query: string,
	options?: FilterLocalTutorSkillsOptions
): ReadonlyArray<LocalTutorSkillDefinition> => {
	const includeStudioSkills = options?.includeStudioSkills ?? false
	const allowedStudioTools = new Set(
		options?.studioTools ?? DEFAULT_STUDIO_SKILL_TOOLS
	)
	const pool = LOCAL_TUTOR_SKILLS.filter((skill) => {
		if (skill.kind !== "studio") {
			return true
		}
		if (!includeStudioSkills) {
			return false
		}
		return (
			skill.studioTab !== undefined &&
			allowedStudioTools.has(skill.studioTab)
		)
	})
	const normalized = query.trim().toLowerCase()
	if (normalized.length === 0) {
		return pool
	}
	const idMatches = pool.filter((skill) => skill.id.includes(normalized))
	if (idMatches.length > 0) {
		return idMatches
	}
	return pool.filter(
		(skill) =>
			skill.label.vi.toLowerCase().includes(normalized) ||
			skill.label.en.toLowerCase().includes(normalized) ||
			skill.keywords.some((kw) => kw.includes(normalized))
	)
}

export const applyComposerSkillSelection = (
	text: string,
	trigger: { readonly rangeStart: number; readonly rangeEnd: number },
	skillId: LocalTutorSkillId
): { readonly text: string; readonly cursor: number } => {
	const safeStart = Math.max(0, Math.min(text.length, trigger.rangeStart))
	const safeEnd = Math.max(safeStart, Math.min(text.length, trigger.rangeEnd))
	const prefix = text.slice(0, safeStart)
	const suffix = text.slice(safeEnd)
	const replacement = `@${skillId}`
	const needsSpace = suffix.length === 0 || !/^\s/.test(suffix)
	const inserted = needsSpace ? `${replacement} ` : replacement
	const nextCursor = prefix.length + inserted.length
	return {
		text: `${prefix}${inserted}${suffix}`,
		cursor: nextCursor
	}
}

export const extractInlineTutorSkills = (
	text: string
): ReadonlyArray<LocalTutorSkillDefinition> => {
	const seen = new Set<LocalTutorSkillId>()
	const matched: Array<LocalTutorSkillDefinition> = []
	for (const match of text.matchAll(INLINE_SKILL_MENTION_REGEX)) {
		const rawId = (match[1] ?? "").toLowerCase()
		if (isLocalTutorSkillId(rawId) && !seen.has(rawId)) {
			const def = SKILL_BY_ID.get(rawId)
			if (def !== undefined) {
				seen.add(rawId)
				matched.push(def)
			}
		}
	}
	return matched
}

export const resolveThreadTutorSkillSystemPrompts = (
	priorMessages: ReadonlyArray<{
		readonly role: "user" | "assistant"
		readonly content: string
	}>,
	latestUserText: string,
	locale: "vi" | "en" = "vi"
): ReadonlyArray<string> => {
	const seen = new Set<LocalTutorSkillId>()
	const prompts: Array<string> = []
	const collect = (text: string) => {
		for (const skill of extractInlineTutorSkills(text)) {
			if (seen.has(skill.id)) {
				continue
			}
			const systemPrompt = skill.systemPromptInstruction?.[locale]
			if (systemPrompt !== undefined && systemPrompt.trim().length > 0) {
				seen.add(skill.id)
				prompts.push(systemPrompt)
			}
		}
	}
	for (const msg of priorMessages) {
		if (msg.role === "user") {
			collect(msg.content)
		}
	}
	collect(latestUserText)
	return prompts
}

export const enrichPromptWithLocalTutorSkills = (
	text: string,
	locale: "vi" | "en" = "vi"
): {
	readonly enrichedQuestion: string
	readonly matchedSkills: ReadonlyArray<LocalTutorSkillDefinition>
	readonly systemPrompts: ReadonlyArray<string>
	readonly coachingStyleOverride?: TutorCoachingStyle | undefined
	readonly studioTabOverride?: StudyStudioTabSchema | undefined
} => {
	const matchedSkills = extractInlineTutorSkills(text)
	if (matchedSkills.length === 0) {
		return {
			enrichedQuestion: text,
			matchedSkills,
			systemPrompts: []
		}
	}
	let coachingStyleOverride: TutorCoachingStyle | undefined
	let studioTabOverride: StudyStudioTabSchema | undefined
	const systemPrompts: Array<string> = []
	for (const skill of matchedSkills) {
		if (skill.coachingStyle !== undefined) {
			coachingStyleOverride = skill.coachingStyle
		}
		if (skill.studioTab !== undefined) {
			studioTabOverride = skill.studioTab
		}
		const systemPrompt = skill.systemPromptInstruction?.[locale]
		if (systemPrompt !== undefined && systemPrompt.trim().length > 0) {
			systemPrompts.push(systemPrompt)
		}
	}
	const instructions = matchedSkills
		.map((skill) => skill.promptInstruction[locale])
		.join(" ")
	return {
		enrichedQuestion: `${text.trim()}\n\n${instructions}`,
		matchedSkills,
		systemPrompts,
		...(coachingStyleOverride !== undefined ? { coachingStyleOverride } : {}),
		...(studioTabOverride !== undefined ? { studioTabOverride } : {})
	}
}
