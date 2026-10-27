import {
	type ByokHomeworkBreakdown,
	type ConceptId,
	type ConceptPack,
	type ExamQuestion,
	formatCopyableStudentPrompt,
	generateByokHomeworkBreakdown,
	makeGeminiByokLanguageModelLayer,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT,
	type TutorCoachingStyle
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
	StemMarkdownRenderer,
	Textarea
} from "@ahademy/ui"
import { Effect } from "effect"
import { useEffect, useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"
import { useI18n } from "./i18n"

export const BYOK_GEMINI_KEY_STORAGE_KEY = "ahademy.byok.geminiApiKey"

export interface ByokHomeworkSolverDrawerProps {
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
	readonly referenceSolutionMarkdown?: string | undefined
	readonly coachingStyle?: TutorCoachingStyle | undefined
	readonly initialQuestion?: string | undefined
	readonly initialBreakdown?: ByokHomeworkBreakdown | undefined
	readonly onShareWithCommunity?:
		| ((input: {
				readonly title: string
				readonly bodyMarkdown: string
		  }) => void)
		| undefined
}

export function ByokHomeworkSolverDrawer({
	conceptId,
	conceptPack,
	examQuestion,
	referenceSolutionMarkdown,
	coachingStyle,
	initialQuestion = "",
	initialBreakdown,
	onShareWithCommunity
}: ByokHomeworkSolverDrawerProps) {
	const { t } = useI18n()
	const [apiKey, setApiKey] = useState<string>(() => {
		if (
			typeof window !== "undefined" &&
			typeof window.localStorage !== "undefined"
		) {
			try {
				return window.localStorage.getItem(BYOK_GEMINI_KEY_STORAGE_KEY) ?? ""
			} catch {
				return ""
			}
		}
		return ""
	})
	const [studentQuestion, setStudentQuestion] =
		useState<string>(initialQuestion)
	const [breakdown, setBreakdown] = useState<
		ByokHomeworkBreakdown | undefined
	>(initialBreakdown)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const [isGenerating, setIsGenerating] = useState<boolean>(false)
	const [showBasePromptPreview, setShowBasePromptPreview] =
		useState<boolean>(false)

	useEffect(() => {
		if (initialQuestion.trim().length > 0) {
			setStudentQuestion(initialQuestion)
		}
	}, [initialQuestion])

	const copyablePrompt = formatCopyableStudentPrompt({
		studentQuestion:
			studentQuestion.trim().length > 0
				? studentQuestion
				: t.byok.defaultPromptPlaceholder,
		...(conceptId !== undefined ? { conceptId } : {}),
		...(conceptPack !== undefined ? { conceptPack } : {}),
		...(examQuestion !== undefined ? { examQuestion } : {}),
		...(referenceSolutionMarkdown !== undefined
			? { referenceSolutionMarkdown }
			: {}),
		...(coachingStyle !== undefined ? { coachingStyle } : {})
	})

	const handleSaveApiKey = (nextKey: string) => {
		setApiKey(nextKey)
		if (
			typeof window !== "undefined" &&
			typeof window.localStorage !== "undefined"
		) {
			try {
				if (nextKey.trim().length > 0) {
					window.localStorage.setItem(
						BYOK_GEMINI_KEY_STORAGE_KEY,
						nextKey.trim()
					)
				} else {
					window.localStorage.removeItem(BYOK_GEMINI_KEY_STORAGE_KEY)
				}
			} catch {
				// Ignore storage access errors in restricted environments
			}
		}
	}

	const handleGenerateBreakdown = async () => {
		if (apiKey.trim().length === 0) {
			setErrorMessage(t.byok.missingKeyError)
			return
		}
		if (studentQuestion.trim().length === 0) {
			setErrorMessage(t.byok.missingQuestionError)
			return
		}

		setErrorMessage(null)
		setIsGenerating(true)

		try {
			const layer = makeGeminiByokLanguageModelLayer({
				apiKey: apiKey.trim()
			})
			const result = await Effect.runPromise(
				generateByokHomeworkBreakdown({
					studentQuestion: studentQuestion.trim(),
					...(conceptId !== undefined ? { conceptId } : {}),
					...(conceptPack !== undefined ? { conceptPack } : {}),
					...(examQuestion !== undefined ? { examQuestion } : {}),
					...(referenceSolutionMarkdown !== undefined
						? { referenceSolutionMarkdown }
						: {}),
					...(coachingStyle !== undefined ? { coachingStyle } : {})
				}).pipe(Effect.provide(layer))
			)
			setBreakdown(result)
		} catch (error) {
			setErrorMessage(String(error))
		} finally {
			setIsGenerating(false)
		}
	}

	return (
		<aside aria-label={t.byok.asideAria} className="space-y-4">
			<Card>
				<CardHeader>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<CardTitle>{t.byok.title}</CardTitle>
						<div className="flex flex-wrap items-center gap-1.5">
							{examQuestion !== undefined ? (
								<Badge variant="outline" data-slot="byok-grounded-question-badge">
									Câu {examQuestion.questionId} • Đã nạp lời giải chuẩn
								</Badge>
							) : null}
							<Badge variant="secondary">{t.byok.badge}</Badge>
						</div>
					</div>
					<CardDescription>{t.byok.description}</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<label className="text-xs font-medium">{t.byok.apiKeyLabel}</label>
						<Input
							type="password"
							aria-label="Google AI Studio Gemini API Key"
							placeholder="AIzaSy..."
							value={apiKey}
							onChange={(e) => handleSaveApiKey(e.currentTarget.value)}
						/>
					</div>

					<div className="space-y-1.5">
						<label className="text-xs font-medium">
							{t.byok.questionLabel}
						</label>
						<Textarea
							aria-label={t.byok.questionLabel}
							placeholder={t.byok.questionPlaceholder}
							value={studentQuestion}
							onChange={(e) => setStudentQuestion(e.currentTarget.value)}
						/>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							disabled={isGenerating}
							onClick={() => void handleGenerateBreakdown()}
						>
							{isGenerating ? t.byok.generatingButton : t.byok.generateButton}
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setShowBasePromptPreview((prev) => !prev)}
						>
							{showBasePromptPreview
								? t.byok.hidePromptButton
								: t.byok.showPromptButton}
						</Button>
					</div>

					{showBasePromptPreview ? (
						<div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-xs">
							<p className="font-semibold">{t.byok.systemPromptHeading}</p>
							<pre className="whitespace-pre-wrap font-mono">
								{copyablePrompt || STUDENT_TUTOR_BASE_SYSTEM_PROMPT}
							</pre>
						</div>
					) : null}

					{errorMessage ? (
						<p role="alert" className="text-sm text-destructive">
							{errorMessage}
						</p>
					) : null}
				</CardContent>
			</Card>

			{breakdown ? (
				<div className="space-y-4">
					<Card>
						<CardHeader className="flex flex-row items-center justify-between">
							<div>
								<CardTitle>{breakdown.title}</CardTitle>
								<CardDescription>
									{breakdown.realWorldHook.phenomenonQuestion}
								</CardDescription>
							</div>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								onClick={() =>
									onShareWithCommunity?.({
										title: breakdown.analogyBlock.title,
										bodyMarkdown: breakdown.analogyBlock.bodyMarkdown
									})
								}
							>
								{t.byok.shareWithCommunityButton}
							</Button>
						</CardHeader>
						<CardContent className="space-y-3">
							<StemMarkdownRenderer
								markdown={breakdown.realWorldHook.explanationMarkdown}
							/>
							<div className="rounded-lg border border-border p-3">
								<p className="text-sm font-semibold">
									{breakdown.analogyBlock.title}
								</p>
								<StemMarkdownRenderer
									markdown={breakdown.analogyBlock.bodyMarkdown}
								/>
							</div>
						</CardContent>
					</Card>

					<BackwardStepperDrill
						resetKey={`byok:${breakdown.title}:${breakdown.backwardTree.goalNodeId}`}
						tree={breakdown.backwardTree}
						title={t.byok.practiceStepperTitle}
						forwardExecution={breakdown.forwardExecution}
					/>
				</div>
			) : null}
		</aside>
	)
}
