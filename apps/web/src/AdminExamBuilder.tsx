import {
	type DocxParsedExamResult,
	ExamQuestion,
	formatSubjectPaperHeader,
	getExamPaperSectionHeading,
	getExamQuestionPartKind,
	getExamQuestionSectionNumber,
	type MockExam,
	normalizeShortResponseNumber,
	parseDocxMockExam,
	parsePdfExamArchive,
	partitionExamQuestionsByPart,
	resizeExamQuestionSections,
	SELECTABLE_STEM_SUBJECTS,
	type Subject,
	SUBJECT_VI_LABELS,
	syncPlaceholderAnswerExplanation
} from "@ahademy/domain"
import {
	Badge,
	Button,
	ButtonGroup,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Dialog,
	Empty,
	FileUpload,
	FileUploadDropzone,
	FileUploadErrors,
	FileUploadList,
	type FileWithPreview,
	Input,
	sanitizeStemMarkdownUrl,
	Select,
	Skeleton,
	StemMarkdownRenderer
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Effect } from "effect"
import { Atom } from "effect/reactivity"
import { useCallback, useEffect, useId, useRef, useState } from "react"
import { useI18n } from "./i18n"
import {
	readFileBytesEffect,
	runAbortableImportEffect
} from "./shared/file-import"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"
import { registerUserSessionResetHook } from "./shared/storage-service-live"
import {
	deletePublishedExamFromCatalog,
	loadPublishedExamCatalogFromStorage,
	loadPublishedExamFromStorage,
	normalizePublishedExamTitle,
	PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
	PUBLISHED_EXAM_STORAGE_KEY,
	savePublishedExamToStorage,
	type StoredExamCatalogEntry
} from "./state/ahademy-atoms"

interface InlineQuestionEditState {
	readonly mountId: string
	readonly examId: string
	readonly question: ExamQuestion
	readonly shortNumeric: string
	readonly shortTolerance: string
	readonly validationError?: string | null | undefined
}

const inlineExamQuestionEditAtom = Atom.make<InlineQuestionEditState | null>(
	null
)

registerUserSessionResetHook((registry) => {
	registry.set(inlineExamQuestionEditAtom, null)
})

function replaceTupleItem4<T>(
	tuple: readonly [T, T, T, T],
	index: number,
	updater: (item: T) => T
): readonly [T, T, T, T] {
	return [
		index === 0 ? updater(tuple[0]) : tuple[0],
		index === 1 ? updater(tuple[1]) : tuple[1],
		index === 2 ? updater(tuple[2]) : tuple[2],
		index === 3 ? updater(tuple[3]) : tuple[3]
	]
}

export {
	deletePublishedExamFromCatalog,
	loadPublishedExamCatalogFromStorage,
	loadPublishedExamFromStorage,
	PUBLISHED_EXAM_CATALOG_STORAGE_KEY,
	PUBLISHED_EXAM_STORAGE_KEY,
	savePublishedExamToStorage,
	type StoredExamCatalogEntry
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const
const OPTION_SLOTS = [0, 1, 2, 3] as const
const STATEMENT_KEYS = ["a", "b", "c", "d"] as const
const STATEMENT_SLOTS = [0, 1, 2, 3] as const
const ALL_SUBJECTS: ReadonlyArray<Subject> = SELECTABLE_STEM_SUBJECTS

type ExamBuilderMessages = ReturnType<typeof useI18n>["t"]
type ExamBuilderLocale = ReturnType<typeof useI18n>["locale"]

interface AnswerKeyDialogDraft {
	readonly examId: string
	readonly questions: ReadonlyArray<ExamQuestion>
	readonly shortTextById: Record<string, string>
	readonly validationError?: string | null | undefined
}

interface SectionCountDrafts {
	readonly examId: string
	readonly p1: string
	readonly p2: string
	readonly p3: string
}

interface AdminExamBuilderDialogState {
	readonly isAnswerKeyDialogOpen: boolean
	readonly answerKeySavedMessage: string | null
	readonly answerKeyDialogDraft: AnswerKeyDialogDraft | null
	readonly sectionCountDrafts: SectionCountDrafts | null
}

function createInitialDialogState(
	isAnswerKeyDialogOpen: boolean
): AdminExamBuilderDialogState {
	return {
		isAnswerKeyDialogOpen,
		answerKeySavedMessage: null,
		answerKeyDialogDraft: null,
		sectionCountDrafts: null
	}
}

type QuestionDraftUpdater = (
	nextOrUpdater:
		| ExamQuestion
		| null
		| ((prev: ExamQuestion | null) => ExamQuestion | null)
) => void

function estimateBase64Bytes(dataUrl: string): number {
	const commaIdx = dataUrl.indexOf(",")
	const base64Part = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl
	return Math.floor((base64Part.length * 3) / 4)
}

function transformImageDataUrlWithCanvas(
	sourceDataUrl: string,
	fallbackDataUrl: string,
	renderToDataUrl: (
		img: HTMLImageElement,
		width: number,
		height: number
	) => string
): Effect.Effect<string> {
	if (
		typeof document === "undefined" ||
		typeof Image === "undefined" ||
		!sourceDataUrl.startsWith("data:image/")
	) {
		return Effect.succeed(fallbackDataUrl)
	}

	return Effect.callback<string>((resume) => {
		const img = new Image()
		img.onload = () => {
			try {
				const width = img.naturalWidth || img.width
				const height = img.naturalHeight || img.height
				if (width <= 0 || height <= 0) {
					resume(Effect.succeed(sourceDataUrl))
					return
				}
				resume(Effect.succeed(renderToDataUrl(img, width, height)))
			} catch {
				resume(Effect.succeed(sourceDataUrl))
			}
		}
		img.onerror = () => resume(Effect.succeed(sourceDataUrl))
		img.src = sourceDataUrl
		return Effect.sync(() => {
			img.onload = null
			img.onerror = null
			img.src = ""
		})
	})
}

function compressDataUrlToWebp(
	dataUrl: string,
	maxDimension = 1200,
	quality = 0.78
): Effect.Effect<string> {
	return transformImageDataUrlWithCanvas(
		dataUrl,
		dataUrl,
		(img, width, height) => {
			const scale = Math.min(1, maxDimension / Math.max(width, height))
			const targetW = Math.max(1, Math.round(width * scale))
			const targetH = Math.max(1, Math.round(height * scale))
			const canvas = document.createElement("canvas")
			canvas.width = targetW
			canvas.height = targetH
			const ctx = canvas.getContext("2d")
			if (ctx === null) {
				return dataUrl
			}
			ctx.fillStyle = "#ffffff"
			ctx.fillRect(0, 0, targetW, targetH)
			ctx.drawImage(img, 0, 0, targetW, targetH)
			const webpUrl = canvas.toDataURL("image/webp", quality)
			return webpUrl.startsWith("data:image/webp") &&
				webpUrl.length < dataUrl.length
				? webpUrl
				: dataUrl
		}
	)
}

export interface CompressedDocxImportResult {
	readonly parsed: DocxParsedExamResult
	readonly originalImageBytes: number
	readonly compressedImageBytes: number
}

function cropDataUrlRegionToWebp(
	pageDataUrl: string,
	normX: number,
	normY: number,
	normW: number,
	normH: number,
	maxDimension = 960,
	quality = 0.82
): Effect.Effect<string> {
	const fallback = pageDataUrl.startsWith("data:image/") ? pageDataUrl : ""
	return transformImageDataUrlWithCanvas(
		pageDataUrl,
		fallback,
		(img, fullW, fullH) => {
			const sx = Math.max(0, Math.round(normX * fullW))
			const sy = Math.max(0, Math.round(normY * fullH))
			const sw = Math.max(1, Math.min(fullW - sx, Math.round(normW * fullW)))
			const sh = Math.max(1, Math.min(fullH - sy, Math.round(normH * fullH)))
			const scale = Math.min(1, maxDimension / Math.max(sw, sh))
			const targetW = Math.max(1, Math.round(sw * scale))
			const targetH = Math.max(1, Math.round(sh * scale))
			const canvas = document.createElement("canvas")
			canvas.width = targetW
			canvas.height = targetH
			const ctx = canvas.getContext("2d")
			if (ctx === null) {
				return pageDataUrl
			}
			ctx.fillStyle = "#ffffff"
			ctx.fillRect(0, 0, targetW, targetH)
			ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH)
			const webpUrl = canvas.toDataURL("image/webp", quality)
			return webpUrl.startsWith("data:image/webp")
				? webpUrl
				: canvas.toDataURL("image/jpeg", quality)
		}
	)
}

export const resolvePdfCropPlaceholdersInExam = Effect.fn(
	"AdminExamBuilder.resolvePdfCropPlaceholdersInExam"
)(function* (pdfExam: MockExam) {
	const rawPages = pdfExam.pageImages ?? []
	const compressedPages = yield* Effect.forEach(
		rawPages,
		(pageUrl) => compressDataUrlToWebp(pageUrl, 1300, 0.8),
		{ concurrency: 4 }
	)
	const pageBytesTotal = compressedPages.reduce(
		(sum, page) => sum + estimateBase64Bytes(page),
		0
	)

	const cropRegex =
		/\{\{PDF_CROP:(\d+):([0-9.]+):([0-9.]+):([0-9.]+):([0-9.]+)\}\}/g

	const resolveMarkdown = (
		markdown: string
	): Effect.Effect<{
		readonly markdown: string
		readonly croppedCount: number
		readonly croppedBytes: number
	}> =>
		Effect.gen(function* () {
			const matches = Array.from(markdown.matchAll(cropRegex))
			if (matches.length === 0) {
				return { markdown, croppedCount: 0, croppedBytes: 0 }
			}
			const replacements = yield* Effect.forEach(
				matches,
				(match) => {
					const fullToken = match[0]
					const pageIdx = Number(match[1])
					const normX = Number(match[2])
					const normY = Number(match[3])
					const normW = Number(match[4])
					const normH = Number(match[5])
					const pageUrl = rawPages[pageIdx] ?? compressedPages[pageIdx]
					if (pageUrl === undefined) {
						return Effect.succeed({
							fullToken,
							replacement: "",
							croppedCount: 0,
							croppedBytes: 0
						})
					}
					return cropDataUrlRegionToWebp(
						pageUrl,
						normX,
						normY,
						normW,
						normH
					).pipe(
						Effect.map((croppedDataUrl) => ({
							fullToken,
							replacement: `![Hình minh họa câu hỏi](${croppedDataUrl})`,
							croppedCount: 1,
							croppedBytes: estimateBase64Bytes(croppedDataUrl)
						}))
					)
				},
				{ concurrency: 2 }
			)
			let updated = markdown
			let croppedCount = 0
			let croppedBytes = 0
			for (const entry of replacements) {
				updated = updated.split(entry.fullToken).join(entry.replacement)
				croppedCount += entry.croppedCount
				croppedBytes += entry.croppedBytes
			}
			return { markdown: updated, croppedCount, croppedBytes }
		})

	const resolvedQuestionResults = yield* Effect.forEach(
		pdfExam.questions,
		(q) =>
			resolveMarkdown(q.promptMarkdown).pipe(
				Effect.map((resolved) => ({
					question: ExamQuestion.match(q, {
						MultipleChoiceQuestion: (mc) => ({
							...mc,
							promptMarkdown: resolved.markdown
						}),
						TrueFalseClusterQuestion: (tf) => ({
							...tf,
							promptMarkdown: resolved.markdown
						}),
						ShortResponseQuestion: (sr) => ({
							...sr,
							promptMarkdown: resolved.markdown
						})
					}),
					croppedCount: resolved.croppedCount,
					croppedBytes: resolved.croppedBytes
				}))
			),
		{ concurrency: 2 }
	)

	let croppedFigureCount = 0
	let croppedBytesTotal = 0
	const resolvedQuestions: Array<ExamQuestion> = []
	for (const entry of resolvedQuestionResults) {
		resolvedQuestions.push(entry.question)
		croppedFigureCount += entry.croppedCount
		croppedBytesTotal += entry.croppedBytes
	}

	return {
		exam: {
			...pdfExam,
			questions: resolvedQuestions,
			...(compressedPages.length > 0 ? { pageImages: compressedPages } : {})
		},
		croppedFigureCount,
		compressedImageBytes: pageBytesTotal + croppedBytesTotal
	}
})

export const compressDocxExamImages = Effect.fn(
	"AdminExamBuilder.compressDocxExamImages"
)(function* (parsed: DocxParsedExamResult) {
	const processed = yield* Effect.forEach(
		parsed.images,
		(img) => {
			const origBytes =
				img.bytes.byteLength || estimateBase64Bytes(img.dataUrl)
			return compressDataUrlToWebp(img.dataUrl).pipe(
				Effect.map((compressedUrl) => ({
					origBytes,
					compBytes: estimateBase64Bytes(compressedUrl),
					originalUrl: img.dataUrl,
					compressedUrl
				}))
			)
		},
		{ concurrency: 4 }
	)

	let originalImageBytes = 0
	let compressedImageBytes = 0
	const replacementMap = new Map<string, string>()

	for (const entry of processed) {
		originalImageBytes += entry.origBytes
		compressedImageBytes += entry.compBytes
		if (entry.compressedUrl !== entry.originalUrl) {
			replacementMap.set(entry.originalUrl, entry.compressedUrl)
		}
	}

	if (replacementMap.size === 0) {
		return {
			parsed,
			originalImageBytes,
			compressedImageBytes
		} satisfies CompressedDocxImportResult
	}

	const replaceUrls = (markdown: string): string => {
		let out = markdown
		for (const [oldUrl, newUrl] of replacementMap.entries()) {
			out = out.split(oldUrl).join(newUrl)
		}
		return out
	}

	const updatedQuestions: Array<ExamQuestion> = parsed.exam.questions.map(
		(q) =>
			ExamQuestion.match(q, {
				MultipleChoiceQuestion: (mc) => ({
					...mc,
					promptMarkdown: replaceUrls(mc.promptMarkdown),
					explanationMarkdown: replaceUrls(mc.explanationMarkdown)
				}),
				TrueFalseClusterQuestion: (tf) => ({
					...tf,
					promptMarkdown: replaceUrls(tf.promptMarkdown),
					explanationMarkdown: replaceUrls(tf.explanationMarkdown)
				}),
				ShortResponseQuestion: (sr) => ({
					...sr,
					promptMarkdown: replaceUrls(sr.promptMarkdown),
					explanationMarkdown: replaceUrls(sr.explanationMarkdown)
				})
			})
	)

	return {
		parsed: {
			...parsed,
			exam: {
				...parsed.exam,
				questions: updatedQuestions
			}
		},
		originalImageBytes,
		compressedImageBytes
	} satisfies CompressedDocxImportResult
})

export function AdminExamPaperSkeleton() {
	return (
		<div
			data-slot="admin-exam-loading-skeleton"
			className="space-y-4 rounded border border-border/80 bg-card p-6 sm:p-10"
		>
			<div className="mx-auto flex max-w-md flex-col items-center gap-2 border-b border-border pb-4">
				<Skeleton className="h-4 w-48" />
				<Skeleton className="h-6 w-72" />
				<Skeleton className="h-3 w-56" />
			</div>
			<div className="space-y-6 pt-2">
				<Skeleton className="h-8 w-full" />
				<div className="space-y-2">
					<Skeleton className="h-5 w-3/4" />
					<div className="grid gap-3 sm:grid-cols-2">
						<Skeleton className="h-6 w-full" />
						<Skeleton className="h-6 w-full" />
						<Skeleton className="h-6 w-full" />
						<Skeleton className="h-6 w-full" />
					</div>
				</div>
				<div className="space-y-2">
					<Skeleton className="h-5 w-2/3" />
					<div className="grid gap-3 sm:grid-cols-2">
						<Skeleton className="h-6 w-full" />
						<Skeleton className="h-6 w-full" />
						<Skeleton className="h-6 w-full" />
						<Skeleton className="h-6 w-full" />
					</div>
				</div>
			</div>
		</div>
	)
}

type SelectedExamFile =
	| { readonly kind: "docx" | "pdf"; readonly file: File }
	| "unsupported"
	| "invalid"

function resolveSelectedExamFile(
	files: ReadonlyArray<FileWithPreview>
): SelectedExamFile {
	const docxItem = files.find((item) =>
		item.file.name.toLowerCase().endsWith(".docx")
	)
	const pdfItem = files.find((item) =>
		item.file.name.toLowerCase().endsWith(".pdf")
	)
	if (docxItem === undefined && pdfItem === undefined) {
		return "unsupported"
	}
	if (docxItem !== undefined && docxItem.file instanceof File) {
		return { kind: "docx", file: docxItem.file }
	}
	if (pdfItem !== undefined && pdfItem.file instanceof File) {
		return { kind: "pdf", file: pdfItem.file }
	}
	return "invalid"
}

function buildExamImportProgram(
	targetFile: { readonly kind: "docx" | "pdf"; readonly file: File },
	stage: MockExam["stage"],
	gradeOrTrack: MockExam["gradeOrTrack"]
) {
	return Effect.gen(function* () {
		const bytes = yield* readFileBytesEffect(targetFile.file)
		const commonOptions = { stage, gradeOrTrack } as const

		if (targetFile.kind === "docx") {
			const parsed = yield* parseDocxMockExam(bytes, commonOptions)
			return yield* compressDocxExamImages(parsed)
		}

		const pdfExam = yield* parsePdfExamArchive(bytes, commonOptions)
		const resolved = yield* resolvePdfCropPlaceholdersInExam(pdfExam)
		const hasCompleteKey = resolved.exam.hasOfficialAnswerKey !== false
		return {
			parsed: {
				exam: resolved.exam,
				images: [],
				equationCount: resolved.exam.questions.length * 3,
				hasCompleteAnswerKey: hasCompleteKey
			},
			originalImageBytes: resolved.compressedImageBytes,
			compressedImageBytes: resolved.compressedImageBytes
		} satisfies CompressedDocxImportResult
	})
}

function buildShortFieldsForQuestion(question: ExamQuestion): {
	readonly shortNumeric: string
	readonly shortTolerance: string
} {
	return ExamQuestion.match(question, {
		ShortResponseQuestion: (sr) => ({
			shortNumeric: String(sr.expectedNumericAnswer),
			shortTolerance: String(sr.tolerance)
		}),
		MultipleChoiceQuestion: () => ({
			shortNumeric: "",
			shortTolerance: "0.05"
		}),
		TrueFalseClusterQuestion: () => ({
			shortNumeric: "",
			shortTolerance: "0.05"
		})
	})
}

function validateInlineQuestionDraft(
	questionDraft: ExamQuestion,
	shortNumericDraft: string,
	shortToleranceDraft: string,
	t: ExamBuilderMessages
): string | null {
	return ExamQuestion.match(questionDraft, {
		MultipleChoiceQuestion: (): string | null => null,
		TrueFalseClusterQuestion: (): string | null => null,
		ShortResponseQuestion: (): string | null => {
			const trimmedExpected = shortNumericDraft.trim()
			const trimmedTol = shortToleranceDraft.trim()
			if (normalizeShortResponseNumber(trimmedExpected) === null) {
				return t.editor.examShortNumericInvalid
			}
			const parsedTol =
				trimmedTol.length > 0
					? Number(trimmedTol.replaceAll(",", "."))
					: Number.NaN
			if (!Number.isFinite(parsedTol) || parsedTol < 0) {
				return t.editor.examShortToleranceInvalid
			}
			return null
		}
	})
}

function finalizeInlineQuestionDraft(
	questionDraft: ExamQuestion,
	shortNumericDraft: string,
	shortToleranceDraft: string
): ExamQuestion {
	return syncPlaceholderAnswerExplanation(
		ExamQuestion.match(questionDraft, {
			MultipleChoiceQuestion: (mc): ExamQuestion => mc,
			TrueFalseClusterQuestion: (tf): ExamQuestion => tf,
			ShortResponseQuestion: (sr): ExamQuestion => {
				const parsedExpected =
					normalizeShortResponseNumber(shortNumericDraft.trim()) ??
					sr.expectedNumericAnswer
				const parsedTol = Number(
					shortToleranceDraft.trim().replaceAll(",", ".")
				)
				return {
					...sr,
					expectedNumericAnswer: parsedExpected,
					tolerance: parsedTol
				}
			}
		})
	)
}

function buildInitialAnswerKeyDraft(
	examToDraft: MockExam
): AnswerKeyDialogDraft {
	const shortTextById: Record<string, string> = {}
	for (const q of examToDraft.questions) {
		ExamQuestion.match(q, {
			ShortResponseQuestion: (sr) => {
				shortTextById[sr.questionId] = String(sr.expectedNumericAnswer)
			},
			MultipleChoiceQuestion: () => undefined,
			TrueFalseClusterQuestion: () => undefined
		})
	}
	return {
		examId: examToDraft.examId,
		questions: examToDraft.questions,
		shortTextById
	}
}

function validateAnswerKeyDraftQuestions(
	draftQuestions: ReadonlyArray<ExamQuestion>,
	shortTextById: Record<string, string> | undefined,
	t: ExamBuilderMessages
): string | null {
	let part3Index = 0
	for (const q of draftQuestions) {
		const err = ExamQuestion.match(q, {
			MultipleChoiceQuestion: (): string | null => null,
			TrueFalseClusterQuestion: (): string | null => null,
			ShortResponseQuestion: (sr): string | null => {
				part3Index += 1
				const rawText = shortTextById?.[sr.questionId]
				if (
					rawText !== undefined &&
					normalizeShortResponseNumber(rawText) === null
				) {
					return t.editor.examAnswerKeyShortInvalidFormat(part3Index)
				}
				return null
			}
		})
		if (err !== null) {
			return err
		}
	}
	return null
}

function commitAnswerKeyDraftQuestions(
	draftQuestions: ReadonlyArray<ExamQuestion>,
	shortTextById: Record<string, string> | undefined
): Array<ExamQuestion> {
	return draftQuestions.map((q) =>
		syncPlaceholderAnswerExplanation(
			ExamQuestion.match(q, {
				MultipleChoiceQuestion: (mc): ExamQuestion => mc,
				TrueFalseClusterQuestion: (tf): ExamQuestion => tf,
				ShortResponseQuestion: (sr): ExamQuestion => {
					const rawText = shortTextById?.[sr.questionId]
					if (rawText === undefined) {
						return sr
					}
					const parsed = normalizeShortResponseNumber(rawText)
					return parsed !== null
						? { ...sr, expectedNumericAnswer: parsed }
						: sr
				}
			})
		)
	)
}

function updateMcqQuestionOptionIndex(
	q: ExamQuestion,
	correctOptionIndex: 0 | 1 | 2 | 3
): ExamQuestion {
	return ExamQuestion.match(q, {
		MultipleChoiceQuestion: (curMc): ExamQuestion => ({
			...curMc,
			correctOptionIndex
		}),
		TrueFalseClusterQuestion: (curTf): ExamQuestion => curTf,
		ShortResponseQuestion: (curSr): ExamQuestion => curSr
	})
}

function updateMcqQuestionOptionText(
	q: ExamQuestion,
	optIdx: number,
	nextOpt: string
): ExamQuestion {
	return ExamQuestion.match(q, {
		MultipleChoiceQuestion: (curMc): ExamQuestion => ({
			...curMc,
			options: replaceTupleItem4(curMc.options, optIdx, () => nextOpt)
		}),
		TrueFalseClusterQuestion: (curTf): ExamQuestion => curTf,
		ShortResponseQuestion: (curSr): ExamQuestion => curSr
	})
}

function updateTfStatementIsTrue(
	q: ExamQuestion,
	stmtIdx: number,
	resolveNext: (currentIsTrue: boolean) => boolean
): ExamQuestion {
	return ExamQuestion.match(q, {
		MultipleChoiceQuestion: (curMc): ExamQuestion => curMc,
		TrueFalseClusterQuestion: (curTf): ExamQuestion => ({
			...curTf,
			statements: replaceTupleItem4(curTf.statements, stmtIdx, (item) => ({
				...item,
				isTrue: resolveNext(item.isTrue)
			}))
		}),
		ShortResponseQuestion: (curSr): ExamQuestion => curSr
	})
}

function updateTfStatementText(
	q: ExamQuestion,
	stmtIdx: number,
	nextText: string
): ExamQuestion {
	return ExamQuestion.match(q, {
		MultipleChoiceQuestion: (curMc): ExamQuestion => curMc,
		TrueFalseClusterQuestion: (curTf): ExamQuestion => ({
			...curTf,
			statements: replaceTupleItem4(curTf.statements, stmtIdx, (item) => ({
				...item,
				textMarkdown: nextText
			}))
		}),
		ShortResponseQuestion: (curSr): ExamQuestion => curSr
	})
}

function parseSectionCountInput(
	raw: string,
	fallback: number,
	max: number
): number {
	const trimmed = raw.trim()
	if (trimmed.length === 0) {
		return fallback
	}
	const parsed = Number.parseInt(trimmed, 10)
	return Number.isFinite(parsed) ? Math.max(0, Math.min(max, parsed)) : fallback
}

function AdminExamHeader({
	activeExam,
	isPublished,
	t,
	onPublish,
	onOpenPublicExam
}: {
	readonly activeExam: MockExam | null
	readonly isPublished: boolean
	readonly t: ExamBuilderMessages
	readonly onPublish: () => void
	readonly onOpenPublicExam?: (() => void) | undefined
}) {
	return (
		<header className="flex flex-wrap items-center justify-between gap-3">
			<div className="min-w-0 space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					{activeExam !== null ? (
						<>
							<Badge variant="secondary">
								{SUBJECT_VI_LABELS[activeExam.subject]}
							</Badge>
							<Badge variant="outline" data-slot="deterministic-exam-id">
								ID: {activeExam.examId}
							</Badge>
						</>
					) : null}
					<Badge variant="outline">{t.admin.routeBadge}</Badge>
					{isPublished && activeExam !== null ? (
						<Badge variant="default" data-slot="published-status-badge">
							Đã xuất bản công khai (v{activeExam.version})
						</Badge>
					) : null}
				</div>
				<h1 className="text-2xl font-bold tracking-tight break-words">
					{activeExam !== null
						? activeExam.title
						: "Nhập & Xuất bản đề thi THPT (.docx)"}
				</h1>
			</div>
			{activeExam !== null ? (
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="outline">
						{activeExam.questions.length} {t.admin.questionCountSuffix}
					</Badge>
					<Button
						type="button"
						size="sm"
						variant="default"
						data-slot="publish-exam-button"
						onClick={onPublish}
					>
						{isPublished ? "Cập nhật bản xuất bản" : "Xuất bản đề thi"}
					</Button>
					{isPublished && onOpenPublicExam !== undefined ? (
						<Button
							type="button"
							size="sm"
							variant="secondary"
							data-slot="open-public-exam-button"
							onClick={onOpenPublicExam}
						>
							Xem trên màn hình học sinh
						</Button>
					) : null}
				</div>
			) : null}
		</header>
	)
}

function AdminExamDuplicateWarning({
	activeExam,
	duplicateCatalogEntry
}: {
	readonly activeExam: MockExam
	readonly duplicateCatalogEntry: StoredExamCatalogEntry
}) {
	return (
		<div
			role="status"
			data-slot="duplicate-exam-warning"
			className="flex flex-wrap items-center justify-between gap-2 rounded border border-warning-border/70 bg-warning/12 px-4 py-3 text-xs font-medium text-foreground dark:bg-warning/18"
		>
			<div className="space-y-0.5">
				<p className="font-bold">
					Phát hiện đề thi đã tồn tại trong CSDL / R2 ({activeExam.examId})
				</p>
				<p className="text-muted-foreground">
					Đề thi &ldquo;{duplicateCatalogEntry.exam.title}&rdquo; đã được lưu tại{" "}
					<code className="font-mono">{duplicateCatalogEntry.r2Key}</code> (phiên
					bản v{duplicateCatalogEntry.exam.version}). Nhấn &ldquo;Xuất bản đề
					thi&rdquo; sẽ cập nhật lên phiên bản v
					{duplicateCatalogEntry.exam.version + 1}.
				</p>
			</div>
			<Badge variant="warning">Trùng mã định danh</Badge>
		</div>
	)
}

function AdminExamUploadCard({
	importedState,
	activeExam,
	isDropzoneExpanded,
	fileUploadResetKey,
	uploadedFiles,
	docxError,
	onExpandDropzone,
	onFilesSelected
}: {
	readonly importedState: CompressedDocxImportResult | null
	readonly activeExam: MockExam | null
	readonly isDropzoneExpanded: boolean
	readonly fileUploadResetKey: number
	readonly uploadedFiles: ReadonlyArray<FileWithPreview>
	readonly docxError: string | null
	readonly onExpandDropzone: () => void
	readonly onFilesSelected: (files: ReadonlyArray<FileWithPreview>) => void
}) {
	const mediaSummaryText =
		activeExam?.pageImages !== undefined
			? `${String(activeExam.pageImages.length)} trang PDF`
			: importedState !== null
				? `${String(importedState.parsed.images.length)} hình minh họa`
				: ""

	return (
		<Card size="sm" data-slot="admin-pack-upload-card">
			<CardHeader className="flex flex-wrap items-center justify-between gap-2">
				<div className="space-y-1">
					<CardTitle>
						Nhập đề thi chuẩn Bộ GD&ĐT từ tệp Word (.docx) hoặc PDF (.pdf)
					</CardTitle>
					<CardDescription>
						Tự động bóc tách Phần I, Phần II, Phần III, giải mã công thức
						MathType/OMML/PDF, cắt và nén hình vẽ sang WebP, tạo mã định danh duy
						nhất cho đề thi.
					</CardDescription>
				</div>
				{importedState !== null && !isDropzoneExpanded ? (
					<Button
						type="button"
						size="xs"
						variant="secondary"
						onClick={onExpandDropzone}
					>
						Đổi tệp đề thi khác
					</Button>
				) : null}
			</CardHeader>
			<CardContent data-slot="docx-exam-dropzone" className="space-y-3">
				{importedState !== null && activeExam !== null ? (
					<div
						data-slot="docx-import-summary"
						className="flex flex-wrap items-center justify-between gap-2 rounded border border-primary-border/60 bg-primary/10 px-3 py-2 text-xs font-medium text-foreground dark:bg-primary/15"
					>
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="default">Đã đọc tệp đề thi thành công</Badge>
							<span>
								{activeExam.questions.length} câu hỏi • {mediaSummaryText} (
								{Math.round(importedState.compressedImageBytes / 1024)} KB) •{" "}
								{importedState.parsed.equationCount} công thức
							</span>
						</div>
						{uploadedFiles[0] !== undefined ? (
							<span className="text-muted-foreground">
								{uploadedFiles[0].file.name}
							</span>
						) : null}
					</div>
				) : null}

				{isDropzoneExpanded ? (
					<FileUpload
						key={fileUploadResetKey}
						multiple
						maxFiles={5}
						maxSize={15 * 1024 * 1024}
						accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
						onFilesChange={onFilesSelected}
					>
						<FileUploadDropzone
							title="Kéo thả đề thi .docx (Word + MathType) hoặc .pdf vào đây"
							description="Hỗ trợ tệp .docx và .pdf đề thi THPT 2026 (tối đa 15MB), tự động cắt & nén ảnh WebP và bóc tách câu hỏi"
						/>
						<FileUploadErrors />
						<FileUploadList />
					</FileUpload>
				) : null}

				{docxError !== null ? (
					<div
						role="alert"
						data-slot="exam-import-error"
						className="rounded border border-destructive-border/70 bg-destructive/12 px-3 py-2 text-xs font-semibold text-destructive-border dark:bg-destructive/18"
					>
						{docxError}
					</div>
				) : null}
			</CardContent>
		</Card>
	)
}

function AnswerKeyMcqSection({
	part1,
	onUpdateQuestion
}: {
	readonly part1: ReadonlyArray<
		ReturnType<typeof partitionExamQuestionsByPart>["part1"][number]
	>
	readonly onUpdateQuestion: (
		questionId: string,
		updater: (q: ExamQuestion) => ExamQuestion
	) => void
}) {
	if (part1.length === 0) {
		return null
	}
	return (
		<div className="space-y-2.5">
			<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
				PHẦN I. Trắc nghiệm nhiều lựa chọn (A, B, C, D)
			</h4>
			<div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
				{part1.map((mc, mcIdx) => (
					<div
						key={mc.questionId}
						data-slot="answer-key-mcq-row"
						className="flex items-center justify-between gap-2 rounded border border-border bg-muted/20 px-2.5 py-1.5 text-xs"
					>
						<span className="font-semibold text-foreground">
							Câu {mcIdx + 1}
						</span>
						<ButtonGroup
							aria-label={`Đáp án Phần I Câu ${String(mcIdx + 1)}`}
						>
							{OPTION_SLOTS.map((optIdx) => {
								const letter = OPTION_LETTERS[optIdx]
								const isSelected = mc.correctOptionIndex === optIdx
								return (
									<Button
										key={letter}
										type="button"
										size="xs"
										variant={isSelected ? "default" : "secondary"}
										onClick={() =>
											onUpdateQuestion(mc.questionId, (q) =>
												updateMcqQuestionOptionIndex(q, optIdx)
											)
										}
									>
										{letter}
									</Button>
								)
							})}
						</ButtonGroup>
					</div>
				))}
			</div>
		</div>
	)
}

function AnswerKeyTfSection({
	part2,
	onUpdateQuestion
}: {
	readonly part2: ReadonlyArray<
		ReturnType<typeof partitionExamQuestionsByPart>["part2"][number]
	>
	readonly onUpdateQuestion: (
		questionId: string,
		updater: (q: ExamQuestion) => ExamQuestion
	) => void
}) {
	if (part2.length === 0) {
		return null
	}
	return (
		<div className="space-y-2.5">
			<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
				PHẦN II. Trắc nghiệm Đúng (✓) / Sai (✕)
			</h4>
			<div className="space-y-2">
				{part2.map((tf, tfIdx) => (
					<div
						key={tf.questionId}
						data-slot="answer-key-tf-row"
						className="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-muted/20 px-3 py-2 text-xs"
					>
						<span className="font-semibold text-foreground">
							Câu {tfIdx + 1}
						</span>
						<div className="flex flex-wrap items-center gap-3">
							{STATEMENT_SLOTS.map((stmtIdx) => {
								const stmtKey = STATEMENT_KEYS[stmtIdx]
								const isTrue = tf.statements[stmtIdx].isTrue
								return (
									<div
										key={`${tf.questionId}-${stmtKey}`}
										className="flex items-center gap-1"
									>
										<span className="font-semibold text-muted-foreground">
											{stmtKey})
										</span>
										<ButtonGroup
											aria-label={`Phần II Câu ${String(tfIdx + 1)} ý ${stmtKey}`}
										>
											<Button
												type="button"
												size="xs"
												variant={isTrue ? "default" : "secondary"}
												onClick={() =>
													onUpdateQuestion(tf.questionId, (q) =>
														updateTfStatementIsTrue(q, stmtIdx, () => true)
													)
												}
											>
												✓
											</Button>
											<Button
												type="button"
												size="xs"
												variant={!isTrue ? "default" : "secondary"}
												onClick={() =>
													onUpdateQuestion(tf.questionId, (q) =>
														updateTfStatementIsTrue(q, stmtIdx, () => false)
													)
												}
											>
												✕
											</Button>
										</ButtonGroup>
									</div>
								)
							})}
						</div>
					</div>
				))}
			</div>
		</div>
	)
}

function AnswerKeyShortSection({
	part3,
	shortTextById,
	onChangeShortText
}: {
	readonly part3: ReadonlyArray<
		ReturnType<typeof partitionExamQuestionsByPart>["part3"][number]
	>
	readonly shortTextById: Record<string, string> | undefined
	readonly onChangeShortText: (questionId: string, rawText: string) => void
}) {
	if (part3.length === 0) {
		return null
	}
	return (
		<div className="space-y-2.5">
			<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
				PHẦN III. Trắc nghiệm trả lời ngắn
			</h4>
			<div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
				{part3.map((sr, srIdx) => (
					<div
						key={sr.questionId}
						data-slot="answer-key-short-row"
						className="flex items-center justify-between gap-2 rounded border border-border bg-muted/20 px-2.5 py-1.5 text-xs"
					>
						<span className="shrink-0 font-semibold text-foreground">
							Câu {srIdx + 1}
						</span>
						<Input
							type="text"
							inputMode="decimal"
							data-slot="answer-key-short-input"
							aria-label={`Đáp số Phần III Câu ${String(srIdx + 1)}`}
							className="h-7 w-24 px-2 text-xs font-mono"
							value={
								shortTextById?.[sr.questionId] ??
								String(sr.expectedNumericAnswer)
							}
							onChange={(e) =>
								onChangeShortText(sr.questionId, e.target.value)
							}
						/>
					</div>
				))}
			</div>
		</div>
	)
}

function AdminExamAnswerKeyDialog({
	activeExam,
	isOpen,
	answerKeyDialogDraft,
	onOpenChange,
	onUpdateDraftQuestion,
	onChangeShortText,
	onSave
}: {
	readonly activeExam: MockExam
	readonly isOpen: boolean
	readonly answerKeyDialogDraft: AnswerKeyDialogDraft | null
	readonly onOpenChange: (nextOpen: boolean) => void
	readonly onUpdateDraftQuestion: (
		questionId: string,
		updater: (q: ExamQuestion) => ExamQuestion
	) => void
	readonly onChangeShortText: (questionId: string, rawText: string) => void
	readonly onSave: () => void
}) {
	const dialogDraft =
		answerKeyDialogDraft !== null &&
		answerKeyDialogDraft.examId === activeExam.examId
			? answerKeyDialogDraft
			: null
	const dialogQuestions = dialogDraft?.questions ?? activeExam.questions
	const {
		part1: dialogPart1,
		part2: dialogPart2,
		part3: dialogPart3
	} = partitionExamQuestionsByPart(dialogQuestions)

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<Dialog.Trigger
				render={
					<Button
						type="button"
						size="xs"
						variant="outline"
						data-slot="open-answer-key-dialog"
					/>
				}
			>
				Điền / Chỉnh sửa bảng đáp án chuẩn
			</Dialog.Trigger>
			<Dialog.Content
				data-slot="answer-key-dialog"
				className="max-h-[85vh] max-w-3xl space-y-5 overflow-y-auto"
			>
				<Dialog.Header>
					<Dialog.Title>
						Bảng đáp án chuẩn ({activeExam.questions.length} câu)
					</Dialog.Title>
					<Dialog.Description>
						Chọn đáp án đúng trực tiếp cho từng câu hỏi theo cấu trúc Phần I (A,
						B, C, D), Phần II (✓ Đúng / ✕ Sai) và Phần III (Trả lời ngắn).
					</Dialog.Description>
				</Dialog.Header>

				<div className="space-y-5">
					<AnswerKeyMcqSection
						part1={dialogPart1}
						onUpdateQuestion={onUpdateDraftQuestion}
					/>
					<AnswerKeyTfSection
						part2={dialogPart2}
						onUpdateQuestion={onUpdateDraftQuestion}
					/>
					<AnswerKeyShortSection
						part3={dialogPart3}
						shortTextById={dialogDraft?.shortTextById}
						onChangeShortText={onChangeShortText}
					/>
					{dialogDraft?.validationError !== undefined &&
					dialogDraft.validationError !== null ? (
						<p
							data-slot="answer-key-dialog-error"
							role="alert"
							className="text-xs font-medium text-destructive"
						>
							{dialogDraft.validationError}
						</p>
					) : null}
				</div>

				<Dialog.Footer>
					<Dialog.Close
						render={<Button type="button" size="xs" variant="secondary" />}
					>
						Đóng
					</Dialog.Close>
					<Button
						type="button"
						size="xs"
						variant="default"
						data-slot="save-answer-key-dialog-button"
						onClick={onSave}
					>
						Lưu bảng đáp án chuẩn
					</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog>
	)
}

const SECTION_COUNT_FIELDS = [
	{ key: "p1", label: "Phần I (ABCD):", max: 50 },
	{ key: "p2", label: "Phần II (Đúng/Sai):", max: 20 },
	{ key: "p3", label: "Phần III (Trả lời ngắn):", max: 20 }
] as const

function AdminExamSectionCountsBar({
	activeExam,
	sectionCountDrafts,
	setSectionCountDrafts,
	onResizeSectionCounts
}: {
	readonly activeExam: MockExam
	readonly sectionCountDrafts: SectionCountDrafts | null
	readonly setSectionCountDrafts: (next: SectionCountDrafts | null) => void
	readonly onResizeSectionCounts: (
		part1Count: number,
		part2Count: number,
		part3Count: number
	) => void
}) {
	const {
		part1: activeP1,
		part2: activeP2,
		part3: activeP3
	} = partitionExamQuestionsByPart(activeExam.questions)
	const activeDraft =
		sectionCountDrafts !== null &&
		sectionCountDrafts.examId === activeExam.examId
			? sectionCountDrafts
			: null
	const currentValues = {
		p1: activeDraft?.p1 ?? String(activeP1.length),
		p2: activeDraft?.p2 ?? String(activeP2.length),
		p3: activeDraft?.p3 ?? String(activeP3.length)
	}

	const commitSectionDrafts = () => {
		const nextP1 = parseSectionCountInput(currentValues.p1, activeP1.length, 50)
		const nextP2 = parseSectionCountInput(currentValues.p2, activeP2.length, 20)
		const nextP3 = parseSectionCountInput(currentValues.p3, activeP3.length, 20)
		if (
			nextP1 === activeP1.length &&
			nextP2 === activeP2.length &&
			nextP3 === activeP3.length
		) {
			setSectionCountDrafts(null)
			return
		}
		onResizeSectionCounts(nextP1, nextP2, nextP3)
		setSectionCountDrafts(null)
	}

	return (
		<div
			data-slot="admin-section-counts"
			className="flex flex-wrap items-center justify-between gap-3 rounded border border-border/80 bg-muted/20 px-3 py-2 text-xs dark:bg-muted/15"
		>
			<span className="font-semibold text-foreground">
				Cấu trúc số câu hỏi theo phần (tổng {activeExam.questions.length} câu):
			</span>
			<div className="flex flex-wrap items-center gap-3">
				{SECTION_COUNT_FIELDS.map((field) => (
					<label key={field.key} className="flex items-center gap-1.5">
						<span className="text-muted-foreground">{field.label}</span>
						<Input
							type="number"
							min={0}
							max={field.max}
							className="h-7 w-16 px-2 text-xs"
							value={currentValues[field.key]}
							onChange={(e) =>
								setSectionCountDrafts({
									examId: activeExam.examId,
									...currentValues,
									[field.key]: e.target.value
								})
							}
							onBlur={commitSectionDrafts}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault()
									commitSectionDrafts()
								}
							}}
						/>
					</label>
				))}
			</div>
		</div>
	)
}

function AdminExamMetadataCard({
	activeExam,
	isAnswerKeyDialogOpen,
	answerKeyDialogDraft,
	sectionCountDrafts,
	answerKeySavedMessage,
	onToggleOfficialAnswerKeyMode,
	onAnswerKeyDialogOpenChange,
	onUpdateAnswerKeyDraftQuestion,
	onChangeAnswerKeyShortText,
	onSaveAnswerKeyDialog,
	onTitleOrSubjectChange,
	setSectionCountDrafts,
	onResizeSectionCounts
}: {
	readonly activeExam: MockExam
	readonly isAnswerKeyDialogOpen: boolean
	readonly answerKeyDialogDraft: AnswerKeyDialogDraft | null
	readonly sectionCountDrafts: SectionCountDrafts | null
	readonly answerKeySavedMessage: string | null
	readonly onToggleOfficialAnswerKeyMode: () => void
	readonly onAnswerKeyDialogOpenChange: (nextOpen: boolean) => void
	readonly onUpdateAnswerKeyDraftQuestion: (
		questionId: string,
		updater: (q: ExamQuestion) => ExamQuestion
	) => void
	readonly onChangeAnswerKeyShortText: (
		questionId: string,
		rawText: string
	) => void
	readonly onSaveAnswerKeyDialog: () => void
	readonly onTitleOrSubjectChange: (
		nextTitle: string,
		nextSubject: Subject
	) => void
	readonly setSectionCountDrafts: (next: SectionCountDrafts | null) => void
	readonly onResizeSectionCounts: (
		part1Count: number,
		part2Count: number,
		part3Count: number
	) => void
}) {
	const hasOfficialKey = activeExam.hasOfficialAnswerKey !== false

	return (
		<Card size="sm" data-slot="admin-answer-key-panel">
			<CardHeader className="flex flex-wrap items-center justify-between gap-2">
				<div className="space-y-1">
					<div className="flex flex-wrap items-center gap-2">
						<CardTitle>Thông tin đề thi & Bảng đáp án chuẩn</CardTitle>
						<Badge
							data-slot="answer-key-mode-badge"
							variant={hasOfficialKey ? "default" : "secondary"}
						>
							{hasOfficialKey
								? "Có đáp án chuẩn"
								: "Chưa có đáp án (Học sinh đóng góp & bình chọn)"}
						</Badge>
					</div>
					<CardDescription>
						Đáp án chuẩn được lưu ngầm cùng đề thi để hệ thống tự động chấm điểm
						khi học sinh nộp bài, hoặc bật chế độ Cộng đồng để học sinh đóng góp
						và bình chọn đáp án.
					</CardDescription>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						size="xs"
						variant={hasOfficialKey ? "secondary" : "default"}
						data-slot="toggle-official-answer-key-btn"
						onClick={onToggleOfficialAnswerKeyMode}
					>
						{hasOfficialKey
							? "Chuyển sang: Chưa có đáp án (Học sinh bình chọn)"
							: "Đang bật: Học sinh đóng góp & bình chọn đáp án"}
					</Button>
					<AdminExamAnswerKeyDialog
						activeExam={activeExam}
						isOpen={isAnswerKeyDialogOpen}
						answerKeyDialogDraft={answerKeyDialogDraft}
						onOpenChange={onAnswerKeyDialogOpenChange}
						onUpdateDraftQuestion={onUpdateAnswerKeyDraftQuestion}
						onChangeShortText={onChangeAnswerKeyShortText}
						onSave={onSaveAnswerKeyDialog}
					/>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="grid gap-3 sm:grid-cols-3">
					<div className="space-y-1 sm:col-span-2">
						<label
							htmlFor="admin-exam-title-input"
							className="text-xs font-semibold text-muted-foreground"
						>
							Tiêu đề đề thi hiển thị ở đầu trang
						</label>
						<Input
							id="admin-exam-title-input"
							data-slot="exam-title-input"
							value={activeExam.title}
							onChange={(e) =>
								onTitleOrSubjectChange(e.target.value, activeExam.subject)
							}
						/>
					</div>
					<div className="space-y-1">
						<label
							htmlFor="admin-exam-subject-select"
							className="text-xs font-semibold text-muted-foreground"
						>
							Môn thi
						</label>
						<Select.Root
							value={activeExam.subject}
							onValueChange={(nextSubject) => {
								if (nextSubject !== null) {
									onTitleOrSubjectChange(activeExam.title, nextSubject)
								}
							}}
						>
							<Select.Trigger
								id="admin-exam-subject-select"
								data-slot="exam-subject-select"
								aria-label="Chọn môn thi"
								className="w-full"
							>
								<Select.Value>
									{SUBJECT_VI_LABELS[activeExam.subject]}
								</Select.Value>
								<Select.Icon />
							</Select.Trigger>
							<Select.Portal>
								<Select.Positioner>
									<Select.Popup>
										<Select.List>
											{ALL_SUBJECTS.map((subj) => (
												<Select.Item key={subj} value={subj}>
													<Select.ItemText>
														{SUBJECT_VI_LABELS[subj]}
													</Select.ItemText>
													<Select.ItemIndicator>✓</Select.ItemIndicator>
												</Select.Item>
											))}
										</Select.List>
									</Select.Popup>
								</Select.Positioner>
							</Select.Portal>
						</Select.Root>
					</div>
				</div>

				<AdminExamSectionCountsBar
					activeExam={activeExam}
					sectionCountDrafts={sectionCountDrafts}
					setSectionCountDrafts={setSectionCountDrafts}
					onResizeSectionCounts={onResizeSectionCounts}
				/>

				{answerKeySavedMessage !== null ? (
					<p
						data-slot="answer-key-saved-message"
						className="text-xs font-semibold text-accent-ink"
					>
						{answerKeySavedMessage}
					</p>
				) : null}
			</CardContent>
		</Card>
	)
}

function InlineMcqEditor({
	mc,
	locale,
	t,
	setQuestionDraft
}: {
	readonly mc: Extract<ExamQuestion, { readonly _tag: "MultipleChoiceQuestion" }>
	readonly locale: ExamBuilderLocale
	readonly t: ExamBuilderMessages
	readonly setQuestionDraft: QuestionDraftUpdater
}) {
	return (
		<div className="grid gap-2.5 sm:grid-cols-2">
			{OPTION_SLOTS.map((optIdx) => {
				const letter = OPTION_LETTERS[optIdx]
				const optText = mc.options[optIdx]
				const isCorrect = mc.correctOptionIndex === optIdx
				return (
					<div
						key={`${mc.questionId}-edit-opt-${optIdx}`}
						className="space-y-1"
					>
						<div className="flex items-center justify-between gap-1">
							<span className="text-xs font-semibold text-foreground">
								{t.editor.examOptionLabelFormat(letter)}
							</span>
							<Button
								type="button"
								size="xs"
								variant={isCorrect ? "default" : "outline"}
								onClick={() =>
									setQuestionDraft((prev) =>
										prev !== null
											? updateMcqQuestionOptionIndex(prev, optIdx)
											: prev
									)
								}
							>
								{letter}
							</Button>
						</div>
						<LazyStemMarkdownEditor
							docId={`exam-q-opt-${mc.questionId}-${optIdx}`}
							dataSlot={`exam-inline-mcq-opt-${letter}`}
							variant="inline"
							locale={locale}
							ariaLabel={t.editor.examOptionLabelFormat(letter)}
							value={optText}
							onChange={(nextOpt) =>
								setQuestionDraft((prev) =>
									prev !== null
										? updateMcqQuestionOptionText(prev, optIdx, nextOpt)
										: prev
								)
							}
						/>
					</div>
				)
			})}
		</div>
	)
}

function InlineTfEditor({
	tf,
	locale,
	t,
	setQuestionDraft
}: {
	readonly tf: Extract<ExamQuestion, { readonly _tag: "TrueFalseClusterQuestion" }>
	readonly locale: ExamBuilderLocale
	readonly t: ExamBuilderMessages
	readonly setQuestionDraft: QuestionDraftUpdater
}) {
	return (
		<div className="space-y-2">
			{STATEMENT_SLOTS.map((stmtIdx) => {
				const key = STATEMENT_KEYS[stmtIdx]
				const stmt = tf.statements[stmtIdx]
				return (
					<div
						key={`${tf.questionId}-edit-stmt-${stmtIdx}`}
						className="space-y-1"
					>
						<div className="flex items-center justify-between gap-2">
							<span className="text-xs font-semibold text-foreground">
								{t.editor.examStatementLabelFormat(key)}
							</span>
							<Button
								type="button"
								size="xs"
								variant={stmt.isTrue ? "default" : "secondary"}
								onClick={() =>
									setQuestionDraft((prev) =>
										prev !== null
											? updateTfStatementIsTrue(
													prev,
													stmtIdx,
													(cur) => !cur
												)
											: prev
									)
								}
							>
								{stmt.isTrue ? t.exam.trueButton : t.exam.falseButton}
							</Button>
						</div>
						<LazyStemMarkdownEditor
							docId={`exam-q-stmt-${tf.questionId}-${stmtIdx}`}
							dataSlot={`exam-inline-tf-stmt-${key}`}
							variant="inline"
							locale={locale}
							ariaLabel={t.editor.examStatementLabelFormat(key)}
							value={stmt.textMarkdown}
							onChange={(nextText) =>
								setQuestionDraft((prev) =>
									prev !== null
										? updateTfStatementText(prev, stmtIdx, nextText)
										: prev
								)
							}
						/>
					</div>
				)
			})}
		</div>
	)
}

function InlineShortResponseEditor({
	shortExpectedId,
	shortToleranceId,
	shortNumericDraft,
	shortToleranceDraft,
	t,
	setShortNumericDraft,
	setShortToleranceDraft
}: {
	readonly shortExpectedId: string
	readonly shortToleranceId: string
	readonly shortNumericDraft: string
	readonly shortToleranceDraft: string
	readonly t: ExamBuilderMessages
	readonly setShortNumericDraft: (value: string) => void
	readonly setShortToleranceDraft: (value: string) => void
}) {
	return (
		<div className="grid gap-2.5 sm:grid-cols-2">
			<div className="space-y-1">
				<label
					htmlFor={shortExpectedId}
					className="text-xs font-semibold text-foreground"
				>
					{t.editor.examExpectedNumericLabel}
				</label>
				<Input
					id={shortExpectedId}
					data-slot="exam-inline-short-expected"
					inputMode="decimal"
					value={shortNumericDraft}
					onChange={(e) => setShortNumericDraft(e.currentTarget.value)}
				/>
			</div>
			<div className="space-y-1">
				<label
					htmlFor={shortToleranceId}
					className="text-xs font-semibold text-foreground"
				>
					{t.editor.examToleranceLabel}
				</label>
				<Input
					id={shortToleranceId}
					data-slot="exam-inline-short-tolerance"
					inputMode="decimal"
					value={shortToleranceDraft}
					onChange={(e) => setShortToleranceDraft(e.currentTarget.value)}
				/>
			</div>
		</div>
	)
}

function InlineQuestionLivePreview({
	questionDraft,
	shortNumericDraft,
	shortToleranceDraft,
	t
}: {
	readonly questionDraft: ExamQuestion
	readonly shortNumericDraft: string
	readonly shortToleranceDraft: string
	readonly t: ExamBuilderMessages
}) {
	return (
		<div
			data-slot="exam-inline-live-preview"
			className="space-y-2 rounded border border-border bg-background p-3 text-xs"
		>
			<p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
				{t.admin.livePreviewLabel}
			</p>
			{ExamQuestion.match(questionDraft, {
				MultipleChoiceQuestion: (mc) => (
					<div className="grid gap-1.5 sm:grid-cols-2">
						{mc.options.map((optText, optIdx) => {
							const letter = OPTION_LETTERS[optIdx] ?? "A"
							const isCorrect = mc.correctOptionIndex === optIdx
							return (
								<div
									key={`preview-${mc.questionId}-${optIdx}`}
									className={
										isCorrect
											? "flex items-baseline gap-1.5 rounded-sm border border-primary-border bg-primary/10 px-2 py-1"
											: "flex items-baseline gap-1.5 rounded-sm border border-border/60 px-2 py-1"
									}
								>
									<span className="shrink-0 font-bold">{letter}.</span>
									<div className="min-w-0 flex-1">
										<StemMarkdownRenderer markdown={optText} />
									</div>
								</div>
							)
						})}
					</div>
				),
				TrueFalseClusterQuestion: (tf) => (
					<div className="space-y-1">
						{tf.statements.map((stmt, stmtIdx) => {
							const key = STATEMENT_KEYS[stmtIdx] ?? "a"
							return (
								<div
									key={`preview-${tf.questionId}-${stmtIdx}`}
									className="flex items-baseline justify-between gap-2 rounded-sm border border-border/60 px-2 py-1"
								>
									<div className="flex min-w-0 flex-1 items-baseline gap-1.5">
										<span className="shrink-0 font-bold">{key})</span>
										<div className="min-w-0 flex-1">
											<StemMarkdownRenderer markdown={stmt.textMarkdown} />
										</div>
									</div>
									<span className="shrink-0 font-mono text-[10px] font-semibold text-muted-foreground">
										{stmt.isTrue ? t.exam.trueButton : t.exam.falseButton}
									</span>
								</div>
							)
						})}
					</div>
				),
				ShortResponseQuestion: () => (
					<p className="font-mono text-xs text-foreground">
						{shortNumericDraft} (±{shortToleranceDraft})
					</p>
				)
			})}
			{questionDraft.explanationMarkdown.trim().length > 0 ? (
				<div className="border-t border-border/60 pt-2">
					<StemMarkdownRenderer markdown={questionDraft.explanationMarkdown} />
				</div>
			) : null}
		</div>
	)
}

function AdminExamInlineQuestionEditor({
	questionDraft,
	shortExpectedId,
	shortToleranceId,
	shortNumericDraft,
	shortToleranceDraft,
	inlineShortValidationError,
	locale,
	t,
	setQuestionDraft,
	setShortNumericDraft,
	setShortToleranceDraft,
	onCancel,
	onSave
}: {
	readonly questionDraft: ExamQuestion
	readonly shortExpectedId: string
	readonly shortToleranceId: string
	readonly shortNumericDraft: string
	readonly shortToleranceDraft: string
	readonly inlineShortValidationError: string | null
	readonly locale: ExamBuilderLocale
	readonly t: ExamBuilderMessages
	readonly setQuestionDraft: QuestionDraftUpdater
	readonly setShortNumericDraft: (value: string) => void
	readonly setShortToleranceDraft: (value: string) => void
	readonly onCancel: () => void
	readonly onSave: () => void
}) {
	return (
		<div
			data-slot="exam-inline-question-editor"
			className="space-y-3 rounded border-2 border-primary-border/60 bg-muted/20 p-3.5"
		>
			<div className="space-y-1">
				<p className="text-xs font-semibold text-foreground">
					{t.editor.examQuestionPromptLabel}
				</p>
				<LazyStemMarkdownEditor
					docId={`exam-q-prompt-${questionDraft.questionId}`}
					dataSlot="exam-inline-prompt-editor"
					variant="composer"
					locale={locale}
					ariaLabel={t.editor.examQuestionPromptLabel}
					value={questionDraft.promptMarkdown}
					onChange={(nextPrompt) =>
						setQuestionDraft((prev) =>
							prev === null ? null : { ...prev, promptMarkdown: nextPrompt }
						)
					}
				/>
			</div>

			{ExamQuestion.match(questionDraft, {
				MultipleChoiceQuestion: (mc) => (
					<InlineMcqEditor
						mc={mc}
						locale={locale}
						t={t}
						setQuestionDraft={setQuestionDraft}
					/>
				),
				TrueFalseClusterQuestion: (tf) => (
					<InlineTfEditor
						tf={tf}
						locale={locale}
						t={t}
						setQuestionDraft={setQuestionDraft}
					/>
				),
				ShortResponseQuestion: () => (
					<InlineShortResponseEditor
						shortExpectedId={shortExpectedId}
						shortToleranceId={shortToleranceId}
						shortNumericDraft={shortNumericDraft}
						shortToleranceDraft={shortToleranceDraft}
						t={t}
						setShortNumericDraft={setShortNumericDraft}
						setShortToleranceDraft={setShortToleranceDraft}
					/>
				)
			})}

			<div className="space-y-1">
				<p className="text-xs font-semibold text-foreground">
					{t.editor.examQuestionExplanationLabel}
				</p>
				<LazyStemMarkdownEditor
					docId={`exam-q-expl-${questionDraft.questionId}`}
					dataSlot="exam-inline-explanation-editor"
					variant="composer"
					locale={locale}
					ariaLabel={t.editor.examQuestionExplanationLabel}
					value={questionDraft.explanationMarkdown}
					onChange={(nextExplanation) =>
						setQuestionDraft((prev) =>
							prev === null
								? null
								: { ...prev, explanationMarkdown: nextExplanation }
						)
					}
				/>
			</div>

			<InlineQuestionLivePreview
				questionDraft={questionDraft}
				shortNumericDraft={shortNumericDraft}
				shortToleranceDraft={shortToleranceDraft}
				t={t}
			/>

			{inlineShortValidationError !== null ? (
				<p
					data-slot="exam-inline-short-error"
					role="alert"
					className="text-xs font-medium text-destructive"
				>
					{inlineShortValidationError}
				</p>
			) : null}

			<div className="flex flex-wrap justify-end gap-2 pt-1">
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="exam-cancel-question-btn"
					onClick={onCancel}
				>
					{t.editor.examCancelEditBtn}
				</Button>
				<Button
					type="button"
					size="xs"
					variant="default"
					data-slot="exam-save-question-btn"
					onClick={onSave}
				>
					{t.editor.examSaveQuestionBtn}
				</Button>
			</div>
		</div>
	)
}

function AdminExamQuestionReadonlyBody({
	question
}: {
	readonly question: ExamQuestion
}) {
	return ExamQuestion.match(question, {
		MultipleChoiceQuestion: (mc) => (
			<div className="grid gap-x-6 gap-y-2 pt-1 sm:grid-cols-2">
				{mc.options.map((optText, optIdx) => {
					const letter = OPTION_LETTERS[optIdx] ?? "A"
					return (
						<div
							key={`${mc.questionId}-opt-${optIdx}`}
							data-slot="paper-mcq-option"
							className="flex items-baseline gap-2 py-1 text-sm"
						>
							<span className="shrink-0 font-bold text-foreground">
								{letter}.
							</span>
							<div className="min-w-0 flex-1">
								<StemMarkdownRenderer markdown={optText} />
							</div>
						</div>
					)
				})}
			</div>
		),
		TrueFalseClusterQuestion: (tf) => (
			<div className="space-y-1.5 pl-2 pt-1">
				{tf.statements.map((stmt, stmtIdx) => {
					const key = STATEMENT_KEYS[stmtIdx] ?? "a"
					return (
						<div
							key={`${tf.questionId}-stmt-${stmtIdx}`}
							className="flex min-w-0 items-baseline gap-2 py-1 text-sm"
						>
							<span className="shrink-0 font-bold text-foreground">{key})</span>
							<div className="min-w-0 flex-1">
								<StemMarkdownRenderer markdown={stmt.textMarkdown} />
							</div>
						</div>
					)
				})}
			</div>
		),
		ShortResponseQuestion: () => (
			<div className="inline-flex items-center gap-2 rounded border border-dashed border-border bg-muted/20 px-3 py-1.5 text-xs font-medium text-muted-foreground">
				<span>Điền đáp số:</span>
				<span className="inline-block w-20 border-b border-border" />
			</div>
		)
	})
}

function AdminExamPaperSheet({
	activeExam,
	showPdfPagesPreview,
	editingQuestionId,
	questionDraft,
	shortExpectedId,
	shortToleranceId,
	shortNumericDraft,
	shortToleranceDraft,
	inlineShortValidationError,
	locale,
	t,
	onTogglePdfPagesPreview,
	onStartInlineEdit,
	setQuestionDraft,
	setShortNumericDraft,
	setShortToleranceDraft,
	onCancelInlineEdit,
	onSaveInlineEdit
}: {
	readonly activeExam: MockExam
	readonly showPdfPagesPreview: boolean
	readonly editingQuestionId: string | null
	readonly questionDraft: ExamQuestion | null
	readonly shortExpectedId: string
	readonly shortToleranceId: string
	readonly shortNumericDraft: string
	readonly shortToleranceDraft: string
	readonly inlineShortValidationError: string | null
	readonly locale: ExamBuilderLocale
	readonly t: ExamBuilderMessages
	readonly onTogglePdfPagesPreview: () => void
	readonly onStartInlineEdit: (question: ExamQuestion) => void
	readonly setQuestionDraft: QuestionDraftUpdater
	readonly setShortNumericDraft: (value: string) => void
	readonly setShortToleranceDraft: (value: string) => void
	readonly onCancelInlineEdit: () => void
	readonly onSaveInlineEdit: () => void
}) {
	const hasPageImages =
		activeExam.pageImages !== undefined && activeExam.pageImages.length > 0

	return (
		<article
			data-slot="exam-paper-sheet"
			className="min-w-0 max-w-full rounded border border-border/80 bg-card p-6 sm:p-10"
		>
			<div className="mb-6 border-b-2 border-border pb-4 text-center">
				<p
					data-slot="paper-subject-header"
					className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
				>
					ĐỀ THI THỬ TỐT NGHIỆP THPT •{" "}
					{formatSubjectPaperHeader(activeExam.subject)}
				</p>
				<h2
					data-slot="paper-exam-title"
					className="mt-1 text-xl font-bold tracking-tight text-foreground"
				>
					{activeExam.title}
				</h2>
				<p className="mt-1 text-xs text-muted-foreground">
					Thời gian làm bài: {Math.round(activeExam.durationSeconds / 60)} phút,
					không kể thời gian phát đề
				</p>
				{hasPageImages ? (
					<div className="mt-3 flex justify-center">
						<Button
							type="button"
							size="xs"
							variant="outline"
							data-slot="toggle-pdf-pages-preview"
							onClick={onTogglePdfPagesPreview}
						>
							{showPdfPagesPreview
								? "Ẩn trang đề gốc PDF"
								: `Xem trang đề gốc PDF (${String(activeExam.pageImages?.length ?? 0)} trang)`}
						</Button>
					</div>
				) : null}
			</div>

			{hasPageImages && showPdfPagesPreview ? (
				<div
					data-slot="pdf-exam-pages"
					className="mb-6 space-y-4 border-b-2 border-border pb-6"
				>
					{activeExam.pageImages?.map((pageUrl, pageIdx) => {
						const safePageUrl = sanitizeStemMarkdownUrl(pageUrl, "image")
						if (safePageUrl === null) {
							return null
						}
						return (
							<img
								key={`pdf-page-${String(pageIdx + 1)}`}
								src={safePageUrl}
								alt={`Trang đề thi PDF ${String(pageIdx + 1)}`}
								className="mx-auto max-w-full rounded border border-border"
							/>
						)
					})}
				</div>
			) : null}

			<div className="divide-y divide-border/60">
				{activeExam.questions.map((question, index) => {
					const prevQuestion =
						index > 0 ? activeExam.questions[index - 1] : undefined
					const showSectionHeader =
						prevQuestion === undefined ||
						getExamQuestionPartKind(prevQuestion) !==
							getExamQuestionPartKind(question)
					const sectionNumber = getExamQuestionSectionNumber(
						activeExam.questions,
						index
					)
					const isEditing =
						editingQuestionId === question.questionId && questionDraft !== null

					return (
						<div
							key={question.questionId}
							data-slot="paper-question-item"
							className="min-w-0 py-5 first:pt-0 last:pb-0"
						>
							{showSectionHeader ? (
								<div
									data-slot="paper-section-header"
									className="mb-4 rounded bg-muted/40 px-3 py-2 text-xs font-bold uppercase tracking-wide text-foreground"
								>
									{getExamPaperSectionHeading(question)}
								</div>
							) : null}

							<div className="space-y-3">
								<div className="flex flex-wrap items-start justify-between gap-2">
									<div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-2">
										<span className="font-bold text-foreground">
											{t.admin.questionPrefix} {sectionNumber}.
										</span>
										<div className="min-w-0 flex-1">
											<StemMarkdownRenderer
												markdown={
													isEditing
														? questionDraft.promptMarkdown
														: question.promptMarkdown
												}
											/>
										</div>
									</div>
									{!isEditing ? (
										<Button
											type="button"
											size="xs"
											variant="secondary"
											data-slot="exam-edit-question-btn"
											onClick={() => onStartInlineEdit(question)}
										>
											{t.editor.examEditQuestionBtn}
										</Button>
									) : null}
								</div>

								{isEditing ? (
									<AdminExamInlineQuestionEditor
										questionDraft={questionDraft}
										shortExpectedId={shortExpectedId}
										shortToleranceId={shortToleranceId}
										shortNumericDraft={shortNumericDraft}
										shortToleranceDraft={shortToleranceDraft}
										inlineShortValidationError={inlineShortValidationError}
										locale={locale}
										t={t}
										setQuestionDraft={setQuestionDraft}
										setShortNumericDraft={setShortNumericDraft}
										setShortToleranceDraft={setShortToleranceDraft}
										onCancel={onCancelInlineEdit}
										onSave={onSaveInlineEdit}
									/>
								) : (
									<AdminExamQuestionReadonlyBody question={question} />
								)}
							</div>
						</div>
					)
				})}
			</div>
		</article>
	)
}

function clampExamSectionCounts(
	part1Count: number,
	part2Count: number,
	part3Count: number
) {
	const boundedP1 = Math.max(0, Math.min(50, part1Count))
	const boundedP2 = Math.max(0, Math.min(20, part2Count))
	const boundedP3 = Math.max(0, Math.min(20, part3Count))
	if (boundedP1 + boundedP2 + boundedP3 < 1) {
		return { part1Count: 1, part2Count: 0, part3Count: 0 }
	}
	return {
		part1Count: boundedP1,
		part2Count: boundedP2,
		part3Count: boundedP3
	}
}

function resolveScopedInlineEdit(
	inlineEditState: InlineQuestionEditState | null,
	mountId: string,
	activeExamId: string | null
): InlineQuestionEditState | null {
	if (
		inlineEditState !== null &&
		activeExamId !== null &&
		inlineEditState.mountId === mountId &&
		inlineEditState.examId === activeExamId
	) {
		return inlineEditState
	}
	return null
}

function updateScopedInlineQuestion(
	prev: InlineQuestionEditState | null,
	mountId: string,
	nextOrUpdater:
		| ExamQuestion
		| null
		| ((prev: ExamQuestion | null) => ExamQuestion | null)
): InlineQuestionEditState | null {
	if (prev === null || prev.mountId !== mountId) {
		return null
	}
	const nextQuestion =
		typeof nextOrUpdater === "function"
			? nextOrUpdater(prev.question)
			: nextOrUpdater
	if (nextQuestion === null) {
		return null
	}
	return { ...prev, question: nextQuestion, validationError: null }
}

function updateScopedInlineShortField(
	prev: InlineQuestionEditState | null,
	mountId: string,
	field: "shortNumeric" | "shortTolerance",
	nextValue: string
): InlineQuestionEditState | null {
	if (prev === null || prev.mountId !== mountId) {
		return null
	}
	return { ...prev, [field]: nextValue, validationError: null }
}

function startExamFileImport(params: {
	readonly files: ReadonlyArray<FileWithPreview>
	readonly stage: MockExam["stage"]
	readonly gradeOrTrack: MockExam["gradeOrTrack"]
	readonly importAbortRef: { current: AbortController | null }
	readonly t: ExamBuilderMessages
	readonly onUnsupportedOrError: (errorMessage: string | null) => void
	readonly onInvalidFile: () => void
	readonly onBegin: (files: ReadonlyArray<FileWithPreview>) => void
	readonly onSuccess: (compressed: CompressedDocxImportResult) => void
}) {
	if (params.files.length === 0) {
		return
	}
	params.importAbortRef.current?.abort()
	const targetFile = resolveSelectedExamFile(params.files)
	if (targetFile === "unsupported") {
		params.onUnsupportedOrError(params.t.examParse.unsupportedFormat)
		return
	}
	if (targetFile === "invalid") {
		params.onInvalidFile()
		return
	}

	const controller = new AbortController()
	params.importAbortRef.current = controller
	params.onBegin(params.files)

	const importProgram = buildExamImportProgram(
		targetFile,
		params.stage,
		params.gradeOrTrack
	)
	runAbortableImportEffect(importProgram, controller.signal, {
		onSuccess: params.onSuccess,
		onFailure: (error) => {
			params.onUnsupportedOrError(
				error._tag === "ExamParseError"
					? params.t.examParse.formatError(error)
					: params.t.examParse.readFailed
			)
		},
		onDefect: () => {
			params.onUnsupportedOrError(params.t.examParse.readFailed)
		}
	})
}

function buildPublishedExamRecord(
	activeExam: MockExam,
	duplicateCatalogEntry: StoredExamCatalogEntry | undefined
): MockExam {
	const nextVersion =
		duplicateCatalogEntry !== undefined
			? duplicateCatalogEntry.exam.version + 1
			: activeExam.version
	return {
		...activeExam,
		title: normalizePublishedExamTitle(activeExam.title),
		version: nextVersion
	}
}

function AdminExamBuilderBody({
	abortImportOnUnmountRef,
	activeExam,
	duplicateCatalogEntry,
	importedState,
	isPublished,
	isDropzoneExpanded,
	fileUploadResetKey,
	uploadedFiles,
	docxError,
	isLoading,
	isImportingDocx,
	isAnswerKeyDialogOpen,
	answerKeyDialogDraft,
	sectionCountDrafts,
	answerKeySavedMessage,
	showPdfPagesPreview,
	editingQuestionId,
	questionDraft,
	shortExpectedId,
	shortToleranceId,
	shortNumericDraft,
	shortToleranceDraft,
	inlineShortValidationError,
	locale,
	t,
	onPublish,
	onOpenPublicExam,
	onExpandDropzone,
	onFilesSelected,
	onCommitExamUpdate,
	onAnswerKeyDialogOpenChange,
	onUpdateAnswerKeyDraft,
	onSaveAnswerKeyDialog,
	setSectionCountDrafts,
	onResizeSectionCounts,
	onTogglePdfPagesPreview,
	onStartInlineEdit,
	setQuestionDraft,
	setShortNumericDraft,
	setShortToleranceDraft,
	onCancelInlineEdit,
	onSaveInlineEdit
}: {
	readonly abortImportOnUnmountRef: (node: HTMLElement | null) => () => void
	readonly activeExam: MockExam | null
	readonly duplicateCatalogEntry: StoredExamCatalogEntry | undefined
	readonly importedState: CompressedDocxImportResult | null
	readonly isPublished: boolean
	readonly isDropzoneExpanded: boolean
	readonly fileUploadResetKey: number
	readonly uploadedFiles: ReadonlyArray<FileWithPreview>
	readonly docxError: string | null
	readonly isLoading: boolean
	readonly isImportingDocx: boolean
	readonly isAnswerKeyDialogOpen: boolean
	readonly answerKeyDialogDraft: AnswerKeyDialogDraft | null
	readonly sectionCountDrafts: SectionCountDrafts | null
	readonly answerKeySavedMessage: string | null
	readonly showPdfPagesPreview: boolean
	readonly editingQuestionId: string | null
	readonly questionDraft: ExamQuestion | null
	readonly shortExpectedId: string
	readonly shortToleranceId: string
	readonly shortNumericDraft: string
	readonly shortToleranceDraft: string
	readonly inlineShortValidationError: string | null
	readonly locale: ExamBuilderLocale
	readonly t: ExamBuilderMessages
	readonly onPublish: () => void
	readonly onOpenPublicExam?: (() => void) | undefined
	readonly onExpandDropzone: () => void
	readonly onFilesSelected: (files: ReadonlyArray<FileWithPreview>) => void
	readonly onCommitExamUpdate: (nextExam: MockExam) => void
	readonly onAnswerKeyDialogOpenChange: (nextOpen: boolean) => void
	readonly onUpdateAnswerKeyDraft: (
		updater: (base: AnswerKeyDialogDraft) => AnswerKeyDialogDraft
	) => void
	readonly onSaveAnswerKeyDialog: () => void
	readonly setSectionCountDrafts: (next: SectionCountDrafts | null) => void
	readonly onResizeSectionCounts: (
		part1Count: number,
		part2Count: number,
		part3Count: number
	) => void
	readonly onTogglePdfPagesPreview: () => void
	readonly onStartInlineEdit: (question: ExamQuestion) => void
	readonly setQuestionDraft: QuestionDraftUpdater
	readonly setShortNumericDraft: (value: string) => void
	readonly setShortToleranceDraft: (value: string) => void
	readonly onCancelInlineEdit: () => void
	readonly onSaveInlineEdit: () => void
}) {
	const showDuplicateWarning =
		importedState !== null &&
		activeExam !== null &&
		duplicateCatalogEntry !== undefined &&
		!isPublished

	return (
		<section
			ref={abortImportOnUnmountRef}
			aria-label={t.admin.sectionAria}
			className="min-w-0 max-w-full w-full space-y-6"
		>
			<AdminExamHeader
				activeExam={activeExam}
				isPublished={isPublished}
				t={t}
				onPublish={onPublish}
				onOpenPublicExam={onOpenPublicExam}
			/>

			{showDuplicateWarning ? (
				<AdminExamDuplicateWarning
					activeExam={activeExam}
					duplicateCatalogEntry={duplicateCatalogEntry}
				/>
			) : null}

			<AdminExamUploadCard
				importedState={importedState}
				activeExam={activeExam}
				isDropzoneExpanded={isDropzoneExpanded}
				fileUploadResetKey={fileUploadResetKey}
				uploadedFiles={uploadedFiles}
				docxError={docxError}
				onExpandDropzone={onExpandDropzone}
				onFilesSelected={onFilesSelected}
			/>

			{isLoading || isImportingDocx ? (
				<AdminExamPaperSkeleton />
			) : activeExam === null ? (
				<Empty
					data-slot="admin-exam-empty"
					title="Chưa có đề thi nào được nạp"
					description="Kéo thả tệp đề thi Word (.docx) hoặc PDF (.pdf) chuẩn cấu trúc THPT 2026 vào khung phía trên để hệ thống tự động bóc tách câu hỏi, giải mã công thức và nén hình vẽ sang WebP."
				/>
			) : (
				<>
					<AdminExamMetadataCard
						activeExam={activeExam}
						isAnswerKeyDialogOpen={isAnswerKeyDialogOpen}
						answerKeyDialogDraft={answerKeyDialogDraft}
						sectionCountDrafts={sectionCountDrafts}
						answerKeySavedMessage={answerKeySavedMessage}
						onToggleOfficialAnswerKeyMode={() =>
							onCommitExamUpdate({
								...activeExam,
								hasOfficialAnswerKey: activeExam.hasOfficialAnswerKey === false
							})
						}
						onAnswerKeyDialogOpenChange={onAnswerKeyDialogOpenChange}
						onUpdateAnswerKeyDraftQuestion={(questionId, updater) =>
							onUpdateAnswerKeyDraft((base) => ({
								...base,
								questions: base.questions.map((q) =>
									q.questionId === questionId ? updater(q) : q
								)
							}))
						}
						onChangeAnswerKeyShortText={(questionId, rawText) =>
							onUpdateAnswerKeyDraft((base) => ({
								...base,
								validationError: null,
								shortTextById: {
									...base.shortTextById,
									[questionId]: rawText
								}
							}))
						}
						onSaveAnswerKeyDialog={onSaveAnswerKeyDialog}
						onTitleOrSubjectChange={(nextTitle, nextSubject) =>
							onCommitExamUpdate({
								...activeExam,
								title: nextTitle,
								subject: nextSubject
							})
						}
						setSectionCountDrafts={setSectionCountDrafts}
						onResizeSectionCounts={onResizeSectionCounts}
					/>
					<AdminExamPaperSheet
						activeExam={activeExam}
						showPdfPagesPreview={showPdfPagesPreview}
						editingQuestionId={editingQuestionId}
						questionDraft={questionDraft}
						shortExpectedId={shortExpectedId}
						shortToleranceId={shortToleranceId}
						shortNumericDraft={shortNumericDraft}
						shortToleranceDraft={shortToleranceDraft}
						inlineShortValidationError={inlineShortValidationError}
						locale={locale}
						t={t}
						onTogglePdfPagesPreview={onTogglePdfPagesPreview}
						onStartInlineEdit={onStartInlineEdit}
						setQuestionDraft={setQuestionDraft}
						setShortNumericDraft={setShortNumericDraft}
						setShortToleranceDraft={setShortToleranceDraft}
						onCancelInlineEdit={onCancelInlineEdit}
						onSaveInlineEdit={onSaveInlineEdit}
					/>
				</>
			)}
		</section>
	)
}

function createExamBuilderHandlers(ctx: {
	readonly activeExam: MockExam | null
	readonly importedState: CompressedDocxImportResult | null
	readonly duplicateCatalogEntry: StoredExamCatalogEntry | undefined
	readonly scopedInlineEdit: InlineQuestionEditState | null
	readonly shortNumericDraft: string
	readonly shortToleranceDraft: string
	readonly answerKeyDialogDraft: AnswerKeyDialogDraft | null
	readonly mountId: string
	readonly importAbortRef: { current: AbortController | null }
	readonly selfEmittedExamIdRef: { current: string | null }
	readonly t: ExamBuilderMessages
	readonly setImportedState: (next: CompressedDocxImportResult | null) => void
	readonly setEditedExamOverride: (next: MockExam | null) => void
	readonly setInlineEditState: (
		updater:
			| InlineQuestionEditState
			| null
			| ((
					prev: InlineQuestionEditState | null
			  ) => InlineQuestionEditState | null)
	) => void
	readonly setIsImportingDocx: (next: boolean) => void
	readonly setIsDropzoneExpanded: (next: boolean) => void
	readonly setIsPublished: (next: boolean) => void
	readonly setDocxError: (next: string | null) => void
	readonly setFileUploadResetKey: (updater: (prev: number) => number) => void
	readonly setUploadedFiles: (files: ReadonlyArray<FileWithPreview>) => void
	readonly setDialogState: (
		updater: (prev: AdminExamBuilderDialogState) => AdminExamBuilderDialogState
	) => void
	readonly onImportDocxExam?: ((importedExam: MockExam) => void) | undefined
	readonly onPublishExam?:
		| ((publishedExam: MockExam, compressedImageBytes: number) => void)
		| undefined
}) {
	const resetImportWithError = (errorMessage: string | null) => {
		ctx.setIsImportingDocx(false)
		ctx.setUploadedFiles([])
		ctx.setImportedState(null)
		ctx.setFileUploadResetKey((prev) => prev + 1)
		ctx.setDocxError(errorMessage)
	}

	const commitExamUpdate = (nextExam: MockExam) => {
		ctx.setEditedExamOverride(nextExam)
		ctx.setIsPublished(false)
		ctx.selfEmittedExamIdRef.current = nextExam.examId
		ctx.onImportDocxExam?.(nextExam)
	}

	const updateAnswerKeyDraft = (
		updater: (base: AnswerKeyDialogDraft) => AnswerKeyDialogDraft
	) => {
		const activeExam = ctx.activeExam
		if (activeExam === null) {
			return
		}
		ctx.setDialogState((prev) => {
			const base =
				prev.answerKeyDialogDraft !== null &&
				prev.answerKeyDialogDraft.examId === activeExam.examId
					? prev.answerKeyDialogDraft
					: buildInitialAnswerKeyDraft(activeExam)
			return {
				...prev,
				answerKeyDialogDraft: updater(base)
			}
		})
	}

	return {
		commitExamUpdate,
		updateAnswerKeyDraft,
		handleFilesSelected: (files: ReadonlyArray<FileWithPreview>) => {
			startExamFileImport({
				files,
				stage: ctx.activeExam?.stage ?? "high_school",
				gradeOrTrack: ctx.activeExam?.gradeOrTrack ?? "12",
				importAbortRef: ctx.importAbortRef,
				t: ctx.t,
				onUnsupportedOrError: resetImportWithError,
				onInvalidFile: () => {
					ctx.setUploadedFiles(files)
					ctx.setIsImportingDocx(false)
				},
				onBegin: (selectedFiles) => {
					ctx.setUploadedFiles(selectedFiles)
					ctx.setDocxError(null)
					ctx.setDialogState((prev) => ({
						...prev,
						answerKeySavedMessage: null
					}))
					ctx.setIsImportingDocx(true)
				},
				onSuccess: (compressed) => {
					ctx.setImportedState(compressed)
					ctx.setEditedExamOverride(null)
					ctx.setInlineEditState(null)
					ctx.setDialogState((prev) => ({
						...prev,
						isAnswerKeyDialogOpen: !compressed.parsed.hasCompleteAnswerKey
					}))
					ctx.setIsPublished(false)
					ctx.setIsDropzoneExpanded(false)
					ctx.setIsImportingDocx(false)
					ctx.selfEmittedExamIdRef.current = compressed.parsed.exam.examId
					ctx.onImportDocxExam?.(compressed.parsed.exam)
				}
			})
		},
		handleResizeSectionCounts: (
			part1Count: number,
			part2Count: number,
			part3Count: number
		) => {
			if (ctx.activeExam === null) {
				return
			}
			const clampedCounts = clampExamSectionCounts(
				part1Count,
				part2Count,
				part3Count
			)
			ctx.setInlineEditState(null)
			commitExamUpdate(
				resizeExamQuestionSections(ctx.activeExam, clampedCounts)
			)
		},
		startInlineEditQuestion: (question: ExamQuestion) => {
			if (ctx.activeExam === null) {
				return
			}
			ctx.setInlineEditState({
				mountId: ctx.mountId,
				examId: ctx.activeExam.examId,
				question,
				...buildShortFieldsForQuestion(question)
			})
		},
		saveInlineEditQuestion: () => {
			const questionDraft = ctx.scopedInlineEdit?.question ?? null
			if (questionDraft === null || ctx.activeExam === null) {
				return
			}
			const inlineError = validateInlineQuestionDraft(
				questionDraft,
				ctx.shortNumericDraft,
				ctx.shortToleranceDraft,
				ctx.t
			)
			if (inlineError !== null) {
				ctx.setInlineEditState((prev) =>
					prev === null || prev.mountId !== ctx.mountId
						? prev
						: { ...prev, validationError: inlineError }
				)
				return
			}
			const finalized = finalizeInlineQuestionDraft(
				questionDraft,
				ctx.shortNumericDraft,
				ctx.shortToleranceDraft
			)
			commitExamUpdate({
				...ctx.activeExam,
				questions: ctx.activeExam.questions.map((q) =>
					q.questionId === finalized.questionId ? finalized : q
				)
			})
			ctx.setDialogState((prev) => ({
				...prev,
				answerKeySavedMessage: ctx.t.editor.examQuestionSavedBanner
			}))
			ctx.setInlineEditState(null)
		},
		handleAnswerKeyDialogOpenChange: (nextOpen: boolean) => {
			const activeExam = ctx.activeExam
			ctx.setDialogState((prev) => ({
				...prev,
				isAnswerKeyDialogOpen: nextOpen,
				answerKeyDialogDraft:
					nextOpen && activeExam !== null
						? buildInitialAnswerKeyDraft(activeExam)
						: null
			}))
		},
		handleSaveAnswerKeyDialog: () => {
			if (ctx.activeExam === null) {
				return
			}
			const staged =
				ctx.answerKeyDialogDraft !== null &&
				ctx.answerKeyDialogDraft.examId === ctx.activeExam.examId
					? ctx.answerKeyDialogDraft
					: null
			const draftQuestions = staged?.questions ?? ctx.activeExam.questions
			const dialogValidationError = validateAnswerKeyDraftQuestions(
				draftQuestions,
				staged?.shortTextById,
				ctx.t
			)
			if (dialogValidationError !== null) {
				updateAnswerKeyDraft((base) => ({
					...base,
					validationError: dialogValidationError
				}))
				return
			}
			commitExamUpdate({
				...ctx.activeExam,
				questions: commitAnswerKeyDraftQuestions(
					draftQuestions,
					staged?.shortTextById
				),
				hasOfficialAnswerKey: true
			})
			ctx.setDialogState((prev) => ({
				...prev,
				answerKeySavedMessage:
					"Đã cập nhật bảng đáp án chuẩn để chấm điểm khi học sinh nộp bài.",
				answerKeyDialogDraft: null,
				isAnswerKeyDialogOpen: false
			}))
		},
		handlePublish: () => {
			if (ctx.activeExam === null) {
				return
			}
			const publishedExam = buildPublishedExamRecord(
				ctx.activeExam,
				ctx.duplicateCatalogEntry
			)
			const imageBytes = ctx.importedState?.compressedImageBytes ?? 0
			if (ctx.onPublishExam !== undefined) {
				ctx.onPublishExam(publishedExam, imageBytes)
			} else {
				savePublishedExamToStorage(publishedExam, imageBytes, {
					syncRemote: true
				})
			}
			ctx.setEditedExamOverride(publishedExam)
			ctx.setIsPublished(true)
			ctx.selfEmittedExamIdRef.current = publishedExam.examId
			ctx.onImportDocxExam?.(publishedExam)
		}
	}
}

export function AdminExamBuilder({
	exam = null,
	catalogEntries,
	isLoading = false,
	isPublished: initialIsPublished = false,
	defaultAnswerKeyDialogOpen = false,
	initialImportError = null,
	onImportDocxExam,
	onPublishExam,
	onOpenPublicExam
}: {
	readonly exam?: MockExam | null | undefined
	readonly catalogEntries?: ReadonlyArray<StoredExamCatalogEntry> | undefined
	readonly isLoading?: boolean | undefined
	readonly isPublished?: boolean | undefined
	readonly defaultAnswerKeyDialogOpen?: boolean | undefined
	readonly initialImportError?: string | null | undefined
	readonly onImportDocxExam?: ((importedExam: MockExam) => void) | undefined
	readonly onPublishExam?:
		| ((publishedExam: MockExam, compressedImageBytes: number) => void)
		| undefined
	readonly onOpenPublicExam?: (() => void) | undefined
}) {
	const { locale, t } = useI18n()
	const [importedState, setImportedState] =
		useState<CompressedDocxImportResult | null>(null)
	const [editedExamOverride, setEditedExamOverride] = useState<MockExam | null>(
		null
	)
	const [inlineEditState, setInlineEditState] = useAtom(
		inlineExamQuestionEditAtom
	)
	const [isImportingDocx, setIsImportingDocx] = useState(false)
	const [isDropzoneExpanded, setIsDropzoneExpanded] = useState(true)
	const [isPublished, setIsPublished] = useState(initialIsPublished)
	const [docxError, setDocxError] = useState<string | null>(initialImportError)
	const [fileUploadResetKey, setFileUploadResetKey] = useState(0)
	const [showPdfPagesPreview, setShowPdfPagesPreview] = useState(false)
	const [uploadedFiles, setUploadedFiles] = useState<
		ReadonlyArray<FileWithPreview>
	>([])
	const [dialogState, setDialogState] = useState<AdminExamBuilderDialogState>(
		() => createInitialDialogState(defaultAnswerKeyDialogOpen)
	)

	const mountId = useId()
	const shortExpectedId = useId()
	const shortToleranceId = useId()
	const importAbortRef = useRef<AbortController | null>(null)
	const prevPropExamIdRef = useRef<string | null>(exam?.examId ?? null)
	const selfEmittedExamIdRef = useRef<string | null>(null)
	const abortImportOnUnmountRef = useCallback(
		(_node: HTMLElement | null) => () => {
			importAbortRef.current?.abort()
		},
		[]
	)

	useEffect(() => {
		const nextPropExamId = exam?.examId ?? null
		if (nextPropExamId === prevPropExamIdRef.current) {
			return
		}
		prevPropExamIdRef.current = nextPropExamId
		if (
			nextPropExamId !== null &&
			selfEmittedExamIdRef.current === nextPropExamId
		) {
			selfEmittedExamIdRef.current = null
			return
		}
		selfEmittedExamIdRef.current = null
		importAbortRef.current?.abort()
		setImportedState(null)
		setEditedExamOverride(null)
		setIsImportingDocx(false)
		setIsDropzoneExpanded(true)
		setIsPublished(initialIsPublished)
		setDocxError(initialImportError)
		setFileUploadResetKey((prev) => prev + 1)
		setShowPdfPagesPreview(false)
		setUploadedFiles([])
		setDialogState(createInitialDialogState(defaultAnswerKeyDialogOpen))
		setInlineEditState((prev) =>
			prev !== null && prev.mountId === mountId ? null : prev
		)
	}, [
		exam?.examId,
		initialIsPublished,
		defaultAnswerKeyDialogOpen,
		initialImportError,
		mountId,
		setInlineEditState
	])

	const activeExam: MockExam | null =
		editedExamOverride ?? importedState?.parsed.exam ?? exam ?? null
	const scopedInlineEdit = resolveScopedInlineEdit(
		inlineEditState,
		mountId,
		activeExam?.examId ?? null
	)
	const shortNumericDraft = scopedInlineEdit?.shortNumeric ?? ""
	const shortToleranceDraft = scopedInlineEdit?.shortTolerance ?? "0.05"
	const knownCatalog = catalogEntries ?? loadPublishedExamCatalogFromStorage()
	const duplicateCatalogEntry =
		activeExam !== null
			? knownCatalog.find((entry) => entry.exam.examId === activeExam.examId)
			: undefined

	const handlers = createExamBuilderHandlers({
		activeExam,
		importedState,
		duplicateCatalogEntry,
		scopedInlineEdit,
		shortNumericDraft,
		shortToleranceDraft,
		answerKeyDialogDraft: dialogState.answerKeyDialogDraft,
		mountId,
		importAbortRef,
		selfEmittedExamIdRef,
		t,
		setImportedState,
		setEditedExamOverride,
		setInlineEditState,
		setIsImportingDocx,
		setIsDropzoneExpanded,
		setIsPublished,
		setDocxError,
		setFileUploadResetKey,
		setUploadedFiles,
		setDialogState,
		onImportDocxExam,
		onPublishExam
	})

	return (
		<AdminExamBuilderBody
			abortImportOnUnmountRef={abortImportOnUnmountRef}
			activeExam={activeExam}
			duplicateCatalogEntry={duplicateCatalogEntry}
			importedState={importedState}
			isPublished={isPublished}
			isDropzoneExpanded={isDropzoneExpanded}
			fileUploadResetKey={fileUploadResetKey}
			uploadedFiles={uploadedFiles}
			docxError={docxError}
			isLoading={isLoading}
			isImportingDocx={isImportingDocx}
			isAnswerKeyDialogOpen={dialogState.isAnswerKeyDialogOpen}
			answerKeyDialogDraft={dialogState.answerKeyDialogDraft}
			sectionCountDrafts={dialogState.sectionCountDrafts}
			answerKeySavedMessage={dialogState.answerKeySavedMessage}
			showPdfPagesPreview={showPdfPagesPreview}
			editingQuestionId={scopedInlineEdit?.question.questionId ?? null}
			questionDraft={scopedInlineEdit?.question ?? null}
			shortExpectedId={shortExpectedId}
			shortToleranceId={shortToleranceId}
			shortNumericDraft={shortNumericDraft}
			shortToleranceDraft={shortToleranceDraft}
			inlineShortValidationError={scopedInlineEdit?.validationError ?? null}
			locale={locale}
			t={t}
			onPublish={handlers.handlePublish}
			onOpenPublicExam={onOpenPublicExam}
			onExpandDropzone={() => setIsDropzoneExpanded(true)}
			onFilesSelected={handlers.handleFilesSelected}
			onCommitExamUpdate={handlers.commitExamUpdate}
			onAnswerKeyDialogOpenChange={handlers.handleAnswerKeyDialogOpenChange}
			onUpdateAnswerKeyDraft={handlers.updateAnswerKeyDraft}
			onSaveAnswerKeyDialog={handlers.handleSaveAnswerKeyDialog}
			setSectionCountDrafts={(next) =>
				setDialogState((prev) => ({ ...prev, sectionCountDrafts: next }))
			}
			onResizeSectionCounts={handlers.handleResizeSectionCounts}
			onTogglePdfPagesPreview={() => setShowPdfPagesPreview((prev) => !prev)}
			onStartInlineEdit={handlers.startInlineEditQuestion}
			setQuestionDraft={(nextOrUpdater) =>
				setInlineEditState((prev) =>
					updateScopedInlineQuestion(prev, mountId, nextOrUpdater)
				)
			}
			setShortNumericDraft={(nextValue) =>
				setInlineEditState((prev) =>
					updateScopedInlineShortField(prev, mountId, "shortNumeric", nextValue)
				)
			}
			setShortToleranceDraft={(nextValue) =>
				setInlineEditState((prev) =>
					updateScopedInlineShortField(
						prev,
						mountId,
						"shortTolerance",
						nextValue
					)
				)
			}
			onCancelInlineEdit={() => setInlineEditState(null)}
			onSaveInlineEdit={handlers.saveInlineEditQuestion}
		/>
	)
}
