import {
	type ByokHomeworkBreakdown,
	type ConceptId,
	type ConceptPack,
	type ExamQuestion,
	formatCopyableStudentPrompt,
	generateByokHomeworkBreakdown,
	makeGeminiByokLanguageModelLayer,
	STUDENT_TUTOR_BASE_SYSTEM_PROMPT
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
import { useState } from "react"
import { BackwardStepperDrill } from "./BackwardStepperDrill"

export const BYOK_GEMINI_KEY_STORAGE_KEY = "ahademy.byok.geminiApiKey"

export interface ByokHomeworkSolverDrawerProps {
	readonly conceptId?: ConceptId | undefined
	readonly conceptPack?: ConceptPack | undefined
	readonly examQuestion?: ExamQuestion | undefined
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
	initialQuestion = "",
	initialBreakdown,
	onShareWithCommunity
}: ByokHomeworkSolverDrawerProps) {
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

	const copyablePrompt = formatCopyableStudentPrompt({
		studentQuestion:
			studentQuestion.trim().length > 0
				? studentQuestion
				: "Dan de bai tap cua ban vao day...",
		...(conceptId !== undefined ? { conceptId } : {}),
		...(conceptPack !== undefined ? { conceptPack } : {}),
		...(examQuestion !== undefined ? { examQuestion } : {})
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
			setErrorMessage(
				"Vui long nhap Google AI Studio Gemini API Key (luu cuc bo tren trinh duyet cua ban)."
			)
			return
		}
		if (studentQuestion.trim().length === 0) {
			setErrorMessage("Vui long nhap de bai hoac cau hoi can giai thich.")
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
					...(examQuestion !== undefined ? { examQuestion } : {})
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
		<aside
			aria-label="Gia su AI Suy luan nguoc (BYOK)"
			className="space-y-4"
		>
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between gap-2">
						<CardTitle>Gia su AI Suy luan nguoc (BYOK)</CardTitle>
						<Badge variant="secondary">Prompt mau da tich hop san</Badge>
					</div>
					<CardDescription>
						Ban chi can nhap de bai. He thong tu dong dinh kem khung suy luan
						nguoc 4 buoc va ngu canh bai hoc hien tai.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<label className="text-xs font-medium">
							Google AI Studio Gemini API Key (chi luu trong localStorage trinh
							duyet)
						</label>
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
							Cau hoi hoac bai tap cua ban
						</label>
						<Textarea
							aria-label="Cau hoi hoac bai tap cua ban"
							placeholder="Nhap de bai Toan, Ly, Hoa hoac cho ban dang thac mac..."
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
							{isGenerating
								? "Dang phan tich suy luan nguoc..."
								: "Phan tich suy luan nguoc voi AI"}
						</Button>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => setShowBasePromptPreview((prev) => !prev)}
						>
							{showBasePromptPreview
								? "An prompt goc"
								: "Xem / Copy prompt mau"}
						</Button>
					</div>

					{showBasePromptPreview ? (
						<div className="space-y-2 rounded-lg border bg-muted/40 p-3 text-xs">
							<p className="font-semibold">
								Prompt he thong (`effect/ai` Prompt):
							</p>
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
								Chia se voi cong dong
							</Button>
						</CardHeader>
						<CardContent className="space-y-3">
							<StemMarkdownRenderer
								markdown={breakdown.realWorldHook.explanationMarkdown}
							/>
							<div className="rounded-lg border p-3">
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
						title="3. Thuc hanh suy luan nguoc cho bai tap nay"
						forwardExecution={breakdown.forwardExecution}
					/>
				</div>
			) : null}
		</aside>
	)
}
