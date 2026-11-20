import type { StudyStudioTabSchema } from "../machines/study-studio"
import type { ByokCoachingStyle } from "./byok-tutor"

export interface TutorWorkspaceCopy {
	readonly backToHomeLabel: string
	readonly openStudioLabel: string
	readonly conversationTreeHeading: string
	readonly activeThreadsHeading: string
	readonly settledThreadsHeading: string
	readonly otherLessonsHeading: string
	readonly sourceLessonLabel: string
	readonly providerSetupToggleLabel: string
	readonly rightTabProblemLabel: string
	readonly rightTabStudioLabel: string
	readonly rightTabSolutionLabel: string
	readonly drawerTabChatLabel: string
	readonly drawerTabSettingsLabel: string
	readonly composerSkillHint: string
	readonly emptyChatHeading: string
	readonly emptyChatHint: string
	readonly modelSearchPlaceholder: string
	readonly modelSearchEmpty: string
	readonly configReadyLocalUnchecked: string
	readonly configReadyCloudKeyPresent: string
	readonly configMissingCloudKey: string
	readonly configOpenSetupAction: string
	readonly skillMenuTitle: string
	readonly skillKindCoachingBadge: string
	readonly skillKindStudioBadge: string
	readonly noBreakdownYetTitle: string
	readonly noBreakdownYetDescription: string
	readonly emptyThreadsHeading: string
	readonly emptyThreadsHint: string
	readonly newChatAction: string
	readonly deleteThreadAria: string
	readonly providerDialogTitle: string
	readonly providerDialogDescription: string
	readonly refreshAllProvidersAction: string
	readonly refreshingProvidersLabel: string
	readonly checkedJustNowLabel: string
	readonly providerStatusDisabled: string
	readonly providerStatusReady: string
	readonly providerStatusKeySaved: string
	readonly providerStatusMissingKey: string
	readonly providerStatusLocal: string
	readonly providerStatusError: string
	readonly providerFreeBadge: string
	readonly providerLocalBadge: string
	readonly providerConnectionSectionHeading: string
	readonly providerModelsHeading: string
	readonly providerSearchModelsPlaceholder: string
	readonly providerEnabledToggleAria: string
	readonly providerOpenRouterFreeGuideTitle: string
	readonly providerOpenRouterFreeGuideBody: string
	readonly attachMenuAria: string
	readonly attachMenuTitle: string
	readonly attachImageAction: string
	readonly importFileAction: string
	readonly manualBuilderAction: string
	readonly analyzeBreakdownAction: string
	readonly closeExerciseToolsAction: string
}

export const TUTOR_WORKSPACE_COPY: Readonly<
	Record<"vi" | "en", TutorWorkspaceCopy>
> = {
	vi: {
		backToHomeLabel: "← Ahademy",
		openStudioLabel: "Studio",
		conversationTreeHeading: "Cây hội thoại & Bài học",
		activeThreadsHeading: "Đang trao đổi",
		settledThreadsHeading: "Đã giải xong",
		otherLessonsHeading: "Thư mục bài học",
		sourceLessonLabel: "Bài học nguồn",
		providerSetupToggleLabel: "Cấu hình Nhà cung cấp & API Key",
		rightTabProblemLabel: "Đề bài & Bài tập",
		rightTabStudioLabel: "Study Studio (4 công cụ)",
		rightTabSolutionLabel: "Lời giải 4 bước",
		drawerTabChatLabel: "Trò chuyện",
		drawerTabSettingsLabel: "Cài đặt AI",
		composerSkillHint: "Gõ @ để chọn kỹ năng",
		emptyChatHeading: "Bạn muốn hỏi gì về bài học này?",
		emptyChatHint:
			"Nhập câu hỏi bên dưới, đính kèm ảnh/PDF/DOCX hoặc gõ @ để chọn kỹ năng.",
		modelSearchPlaceholder: "Tìm mô hình...",
		modelSearchEmpty: "Không tìm thấy mô hình phù hợp.",
		configReadyLocalUnchecked:
			"Máy chủ cục bộ chưa được kiểm tra kết nối. Bấm Kiểm tra kết nối để xác nhận.",
		configReadyCloudKeyPresent:
			"Đã nhập API Key. Bấm Kiểm tra kết nối để xác nhận sẵn sàng.",
		configMissingCloudKey:
			"Chưa nhập API Key cho nhà cung cấp này. Dán khóa bên dưới để bắt đầu.",
		configOpenSetupAction: "Cài đặt kết nối & API Key",
		skillMenuTitle: "Chọn kỹ năng cục bộ (@skill)",
		skillKindCoachingBadge: "Gợi mở Chat",
		skillKindStudioBadge: "Mở Studio",
		noBreakdownYetTitle: "Chưa tạo khung lời giải 4 bước",
		noBreakdownYetDescription:
			"Nhập đề bài ở tab Đề bài & Bài tập rồi bấm Giải bài toán, hoặc trao đổi trực tiếp ở khung Chat giữa.",
		emptyThreadsHeading: "Chưa có cuộc trò chuyện nào",
		emptyThreadsHint:
			"Nhập câu hỏi ở khung chat để bắt đầu cuộc trò chuyện mới.",
		newChatAction: "Cuộc trò chuyện mới",
		deleteThreadAria: "Xóa cuộc trò chuyện",
		providerDialogTitle: "Nhà cung cấp AI",
		providerDialogDescription:
			"Kết nối BYOK trực tiếp từ trình duyệt. Hỗ trợ miễn phí qua Gemini, OpenRouter (:free), Ollama và LM Studio.",
		refreshAllProvidersAction: "Kiểm tra tất cả",
		refreshingProvidersLabel: "Đang kiểm tra...",
		checkedJustNowLabel: "Vừa kiểm tra",
		providerStatusDisabled: "Đã tắt",
		providerStatusReady: "Sẵn sàng",
		providerStatusKeySaved: "Đã lưu Key",
		providerStatusMissingKey: "Chưa nhập Key",
		providerStatusLocal: "Cục bộ · Không cần Key",
		providerStatusError: "Cần kiểm tra lại",
		providerFreeBadge: "Miễn phí",
		providerLocalBadge: "Cục bộ",
		providerConnectionSectionHeading: "Kết nối & Xác thực",
		providerModelsHeading: "Mô hình",
		providerSearchModelsPlaceholder: "Lọc mô hình...",
		providerEnabledToggleAria: "Bật hoặc tắt nhà cung cấp",
		providerOpenRouterFreeGuideTitle:
			"Mẹo dùng mô hình miễn phí (:free) trên OpenRouter",
		providerOpenRouterFreeGuideBody:
			"Tạo khóa miễn phí tại openrouter.ai/keys (không cần nạp thẻ) và chọn openrouter/free hoặc các mô hình gắn nhãn Miễn phí bên dưới.",
		attachMenuAria: "Đính kèm bài tập hoặc nhập file",
		attachMenuTitle: "Bài tập & Tệp đính kèm",
		attachImageAction: "Đính kèm ảnh chụp đề",
		importFileAction: "Nhập đề từ .PDF / .DOCX",
		manualBuilderAction: "Tự nhập câu hỏi có cấu trúc",
		analyzeBreakdownAction: "Phân tích suy luận ngược 4 bước",
		closeExerciseToolsAction: "Thu gọn công cụ bài tập"
	},
	en: {
		backToHomeLabel: "← Ahademy",
		openStudioLabel: "Studio",
		conversationTreeHeading: "Conversation Tree",
		activeThreadsHeading: "Active",
		settledThreadsHeading: "Settled",
		otherLessonsHeading: "Lesson Folders",
		sourceLessonLabel: "Source Lesson",
		providerSetupToggleLabel: "Provider & API Key Setup",
		rightTabProblemLabel: "Exercise / Problem",
		rightTabStudioLabel: "Study Studio (4 tools)",
		rightTabSolutionLabel: "4-Step Solution",
		drawerTabChatLabel: "Chat",
		drawerTabSettingsLabel: "AI Settings",
		composerSkillHint: "Type @ for skills",
		emptyChatHeading: "What would you like to ask?",
		emptyChatHint:
			"Ask a question below, attach an image/PDF/DOCX, or type @ for skills.",
		modelSearchPlaceholder: "Search models...",
		modelSearchEmpty: "No matching models found.",
		configReadyLocalUnchecked:
			"Local server has not been verified yet. Click Test connection to confirm.",
		configReadyCloudKeyPresent:
			"API key entered. Click Test connection to verify readiness.",
		configMissingCloudKey:
			"No API key configured for this provider. Paste a key below to start.",
		configOpenSetupAction: "Connection & API Key settings",
		skillMenuTitle: "Select a local skill (@skill)",
		skillKindCoachingBadge: "Chat Coaching",
		skillKindStudioBadge: "Open Studio",
		noBreakdownYetTitle: "No 4-step solution generated yet",
		noBreakdownYetDescription:
			"Enter a problem in the Exercise tab and click Generate breakdown, or ask directly in the center Chat canvas.",
		emptyThreadsHeading: "No conversations yet",
		emptyThreadsHint:
			"Type a question in the chat composer to start a new conversation.",
		newChatAction: "New chat",
		deleteThreadAria: "Delete conversation",
		providerDialogTitle: "AI Providers",
		providerDialogDescription:
			"Direct browser BYOK connections. Free options via Gemini, OpenRouter (:free), Ollama, and LM Studio.",
		refreshAllProvidersAction: "Check all",
		refreshingProvidersLabel: "Checking...",
		checkedJustNowLabel: "Checked just now",
		providerStatusDisabled: "Disabled",
		providerStatusReady: "Ready",
		providerStatusKeySaved: "Key configured",
		providerStatusMissingKey: "API key required",
		providerStatusLocal: "Local · No key needed",
		providerStatusError: "Needs attention",
		providerFreeBadge: "Free",
		providerLocalBadge: "Local",
		providerConnectionSectionHeading: "Connection & Auth",
		providerModelsHeading: "Models",
		providerSearchModelsPlaceholder: "Filter models...",
		providerEnabledToggleAria: "Enable or disable provider",
		providerOpenRouterFreeGuideTitle:
			"How to use free (:free) models on OpenRouter",
		providerOpenRouterFreeGuideBody:
			"Create a free key at openrouter.ai/keys (no credit card needed) and pick openrouter/free or any Free-tagged model below.",
		attachMenuAria: "Attach exercise or import file",
		attachMenuTitle: "Exercise & Attachments",
		attachImageAction: "Attach problem image",
		importFileAction: "Import from .PDF / .DOCX",
		manualBuilderAction: "Structured question builder",
		analyzeBreakdownAction: "Generate 4-step breakdown",
		closeExerciseToolsAction: "Close exercise tools"
	}
}

export type LocalTutorSkillId =
	| "eli5"
	| "step-hint"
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
	readonly keywords: ReadonlyArray<string>
	readonly coachingStyle?: ByokCoachingStyle | undefined
	readonly studioTab?: StudyStudioTabSchema | undefined
}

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
			vi: "[Kỹ năng @step-hint: Hãy gợi ý từng bước theo suy luận ngược Socratic và đặt câu hỏi dẫn dắt, tuyệt đối không lộ ngay đáp án cuối cùng.]",
			en: "[Skill @step-hint: Provide a Socratic step-by-step backward hint and a guiding question without revealing the final answer.]"
		},
		keywords: ["step", "hint", "socratic", "goi y", "tung buoc"]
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
			vi: "Mở sơ đồ tư duy ở khung bên phải và hệ thống hóa nhánh kiến thức.",
			en: "Open the interactive Mind Map in the right panel and structure branches."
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
			vi: "Mở bảng nháp vẽ tay ở khung bên phải để phác thảo hình vẽ và biến đổi.",
			en: "Open the interactive Whiteboard in the right panel for sketching steps."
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

export const filterLocalTutorSkills = (
	query: string
): ReadonlyArray<LocalTutorSkillDefinition> => {
	const normalized = query.trim().toLowerCase()
	if (normalized.length === 0) {
		return LOCAL_TUTOR_SKILLS
	}
	const idMatches = LOCAL_TUTOR_SKILLS.filter((skill) =>
		skill.id.includes(normalized)
	)
	if (idMatches.length > 0) {
		return idMatches
	}
	return LOCAL_TUTOR_SKILLS.filter(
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

const INLINE_SKILL_MENTION_REGEX =
	/(?:^|\s)@(eli5|step-hint|formula|flashcards|quiz|mindmap|whiteboard)(?=\s|$|[.,!?;:])/gi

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

export const enrichPromptWithLocalTutorSkills = (
	text: string,
	locale: "vi" | "en" = "vi"
): {
	readonly enrichedQuestion: string
	readonly matchedSkills: ReadonlyArray<LocalTutorSkillDefinition>
	readonly coachingStyleOverride?: ByokCoachingStyle | undefined
	readonly studioTabOverride?: StudyStudioTabSchema | undefined
} => {
	const matchedSkills = extractInlineTutorSkills(text)
	if (matchedSkills.length === 0) {
		return {
			enrichedQuestion: text,
			matchedSkills
		}
	}
	let coachingStyleOverride: ByokCoachingStyle | undefined
	let studioTabOverride: StudyStudioTabSchema | undefined
	for (const skill of matchedSkills) {
		if (skill.coachingStyle !== undefined) {
			coachingStyleOverride = skill.coachingStyle
		}
		if (skill.studioTab !== undefined) {
			studioTabOverride = skill.studioTab
		}
	}
	const instructions = matchedSkills
		.map((skill) => skill.promptInstruction[locale])
		.join(" ")
	return {
		enrichedQuestion: `${text.trim()}\n\n${instructions}`,
		matchedSkills,
		...(coachingStyleOverride !== undefined ? { coachingStyleOverride } : {}),
		...(studioTabOverride !== undefined ? { studioTabOverride } : {})
	}
}
