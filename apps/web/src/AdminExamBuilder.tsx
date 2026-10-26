import {
	makeMath3DPreset,
	type MockExam,
	type QuestionId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useEffect, useRef, useState } from "react"

export function AdminExamBuilder({
	exam,
	initialActiveQuestionId,
	onSaveQuestionMarkdown
}: {
	readonly exam: MockExam
	readonly initialActiveQuestionId?: QuestionId | undefined
	readonly onSaveQuestionMarkdown?:
		| ((questionId: QuestionId, promptMarkdown: string) => void)
		| undefined
}) {
	const [activeQuestionId, setActiveQuestionId] = useState<QuestionId | undefined>(
		initialActiveQuestionId ?? exam.questions[0]?.questionId
	)
	const [draftPrompts, setDraftPrompts] = useState<Record<string, string>>({})
	const activeTextareaRef = useRef<HTMLTextAreaElement | null>(null)
	const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		return () => {
			if (debounceTimerRef.current !== null) {
				clearTimeout(debounceTimerRef.current)
			}
		}
	}, [])

	const appendStemFenceToActive = (
		questionId: QuestionId,
		currentMarkdown: string,
		language: string,
		payload: unknown
	) => {
		if (debounceTimerRef.current !== null) {
			clearTimeout(debounceTimerRef.current)
			debounceTimerRef.current = null
		}
		const fenceBlock = `\n\`\`\`${language}\n${JSON.stringify(payload, null, 2)}\n\`\`\``
		const currentDraft =
			activeTextareaRef.current?.value ??
			draftPrompts[questionId] ??
			currentMarkdown
		const updated = `${currentDraft}${fenceBlock}`
		if (activeTextareaRef.current) {
			activeTextareaRef.current.value = updated
		}
		setDraftPrompts((prev) => ({ ...prev, [questionId]: updated }))
		onSaveQuestionMarkdown?.(questionId, updated)
	}

	return (
		<section aria-label="Trinh soan thao de thi Admin" className="space-y-4">
			<header className="flex items-center justify-between">
				<div>
					<Badge variant="secondary">{exam.subject}</Badge>
					<h1 className="text-xl font-semibold">{exam.title}</h1>
				</div>
				<Badge variant="outline">{exam.questions.length} cau hoi</Badge>
			</header>

			<div className="space-y-3">
				{exam.questions.map((question, index) => {
					const isActive = question.questionId === activeQuestionId
					const currentPrompt =
						draftPrompts[question.questionId] ?? question.promptMarkdown

					if (!isActive) {
						return (
							<Card
								key={question.questionId}
								data-slot="readonly-question-card"
								size="sm"
							>
								<CardHeader className="flex flex-row items-center justify-between">
									<CardTitle>Cau {index + 1}</CardTitle>
									<Button
										type="button"
										size="xs"
										variant="outline"
										onClick={() => {
											if (debounceTimerRef.current !== null) {
												clearTimeout(debounceTimerRef.current)
												debounceTimerRef.current = null
											}
											setActiveQuestionId(question.questionId)
										}}
									>
										Chinh sua cau nay
									</Button>
								</CardHeader>
								<CardContent>
									<StemMarkdownRenderer markdown={currentPrompt} />
								</CardContent>
							</Card>
						)
					}

					return (
						<Card
							key={question.questionId}
							data-slot="active-question-editor"
						>
							<CardHeader>
								<div className="flex flex-wrap items-center justify-between gap-2">
									<CardTitle>Dang soan thao Cau {index + 1}</CardTitle>
									<div className="flex flex-wrap gap-1.5">
										<Button
											type="button"
											size="xs"
											variant="secondary"
											onClick={() =>
												appendStemFenceToActive(
													question.questionId,
													currentPrompt,
													"math-3d",
													makeMath3DPreset("pyramid_sabcd")
												)
											}
										>
											Chen khoi chop S.ABCD
										</Button>
										<Button
											type="button"
											size="xs"
											variant="secondary"
											onClick={() =>
												appendStemFenceToActive(
													question.questionId,
													currentPrompt,
													"bio-diagram",
													{
														_tag: "bio-diagram",
														diagramKind: "pedigree",
														nodes: [
															{
																id: "I-1",
																generation: 1,
																sex: "male",
																phenotype: "affected",
																label: "I.1"
															},
															{
																id: "I-2",
																generation: 1,
																sex: "female",
																phenotype: "unaffected",
																label: "I.2"
															}
														]
													}
												)
											}
										>
											Chen so do pha he Sinh hoc
										</Button>
									</div>
								</div>
							</CardHeader>
							<CardContent className="grid gap-4 md:grid-cols-2">
								<div>
									<textarea
										ref={activeTextareaRef}
										defaultValue={currentPrompt}
										aria-label={`Noi dung Markdown Cau ${index + 1}`}
										className="min-h-40 w-full rounded-lg border bg-background p-3 font-mono text-sm"
										onChange={(event) => {
											const nextMarkdown = event.currentTarget.value
											if (debounceTimerRef.current !== null) {
												clearTimeout(debounceTimerRef.current)
											}
											debounceTimerRef.current = setTimeout(() => {
												setDraftPrompts((prev) => ({
													...prev,
													[question.questionId]: nextMarkdown
												}))
											}, 250)
										}}
										onBlur={(event) => {
											if (debounceTimerRef.current !== null) {
												clearTimeout(debounceTimerRef.current)
												debounceTimerRef.current = null
											}
											const nextMarkdown = event.currentTarget.value
											setDraftPrompts((prev) => ({
												...prev,
												[question.questionId]: nextMarkdown
											}))
											onSaveQuestionMarkdown?.(
												question.questionId,
												nextMarkdown
											)
										}}
									/>
								</div>
								<div>
									<StemMarkdownRenderer markdown={currentPrompt} />
								</div>
							</CardContent>
						</Card>
					)
				})}
			</div>
		</section>
	)
}
