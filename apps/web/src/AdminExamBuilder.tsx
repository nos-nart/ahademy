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
import { useCallback, useId, useMemo, useRef, useState } from "react"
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
const STATEMENT_KEYS = ["a", "b", "c", "d"] as const
const ALL_SUBJECTS: ReadonlyArray<Subject> = SELECTABLE_STEM_SUBJECTS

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
	const [isAnswerKeyDialogOpen, setIsAnswerKeyDialogOpen] = useState(
		defaultAnswerKeyDialogOpen
	)
	const [answerKeySavedMessage, setAnswerKeySavedMessage] = useState<
		string | null
	>(null)
	const [isPublished, setIsPublished] = useState(initialIsPublished)
	const [docxError, setDocxError] = useState<string | null>(initialImportError)
	const [fileUploadResetKey, setFileUploadResetKey] = useState(0)
	const [showPdfPagesPreview, setShowPdfPagesPreview] = useState(false)
	const [uploadedFiles, setUploadedFiles] = useState<
		ReadonlyArray<FileWithPreview>
	>([])
	const answerKeyDialogDraftAtom = useMemo(
		() =>
			Atom.make<{
				readonly examId: string
				readonly questions: ReadonlyArray<ExamQuestion>
				readonly shortTextById: Record<string, string>
				readonly validationError?: string | null | undefined
			} | null>(null),
		[]
	)
	const [answerKeyDialogDraft, setAnswerKeyDialogDraft] = useAtom(
		answerKeyDialogDraftAtom
	)
	const sectionCountDraftsAtom = useMemo(
		() =>
			Atom.make<{
				readonly examId: string
				readonly p1: string
				readonly p2: string
				readonly p3: string
			} | null>(null),
		[]
	)
	const [sectionCountDrafts, setSectionCountDrafts] = useAtom(
		sectionCountDraftsAtom
	)

	const mountId = useId()
	const shortExpectedId = useId()
	const shortToleranceId = useId()
	const importAbortRef = useRef<AbortController | null>(null)
	const abortImportOnUnmountRef = useCallback(
		(_node: HTMLElement | null) => () => {
			importAbortRef.current?.abort()
		},
		[]
	)
	const activeExam: MockExam | null =
		editedExamOverride ?? importedState?.parsed.exam ?? exam ?? null
	const activeExamId = activeExam?.examId ?? null
	const scopedInlineEdit =
		inlineEditState !== null &&
		activeExamId !== null &&
		inlineEditState.mountId === mountId &&
		inlineEditState.examId === activeExamId
			? inlineEditState
			: null
	const editingQuestionId = scopedInlineEdit?.question.questionId ?? null
	const questionDraft = scopedInlineEdit?.question ?? null
	const shortNumericDraft = scopedInlineEdit?.shortNumeric ?? ""
	const shortToleranceDraft = scopedInlineEdit?.shortTolerance ?? "0.05"
	const inlineShortValidationError = scopedInlineEdit?.validationError ?? null
	const setQuestionDraft = (
		nextOrUpdater:
			| ExamQuestion
			| null
			| ((prev: ExamQuestion | null) => ExamQuestion | null)
	) => {
		setInlineEditState((prev) => {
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
			return {
				...prev,
				question: nextQuestion,
				validationError: null
			}
		})
	}
	const setShortNumericDraft = (nextValue: string) => {
		setInlineEditState((prev) =>
			prev === null || prev.mountId !== mountId
				? null
				: { ...prev, shortNumeric: nextValue, validationError: null }
		)
	}
	const setShortToleranceDraft = (nextValue: string) => {
		setInlineEditState((prev) =>
			prev === null || prev.mountId !== mountId
				? null
				: { ...prev, shortTolerance: nextValue, validationError: null }
		)
	}
	const knownCatalog = catalogEntries ?? loadPublishedExamCatalogFromStorage()
	const duplicateCatalogEntry =
		activeExam !== null
			? knownCatalog.find((entry) => entry.exam.examId === activeExam.examId)
			: undefined

	const handleFilesSelected = (files: ReadonlyArray<FileWithPreview>) => {
		if (files.length === 0) {
			return
		}
		importAbortRef.current?.abort()
		setUploadedFiles(files)
		const docxItem = files.find((item) =>
			item.file.name.toLowerCase().endsWith(".docx")
		)
		const pdfItem = files.find((item) =>
			item.file.name.toLowerCase().endsWith(".pdf")
		)

		if (docxItem === undefined && pdfItem === undefined) {
			setIsImportingDocx(false)
			setUploadedFiles([])
			setImportedState(null)
			setFileUploadResetKey((prev) => prev + 1)
			setDocxError(t.examParse.unsupportedFormat)
			return
		}

		const targetFile =
			docxItem !== undefined && docxItem.file instanceof File
				? ({ kind: "docx", file: docxItem.file } as const)
				: pdfItem !== undefined && pdfItem.file instanceof File
					? ({ kind: "pdf", file: pdfItem.file } as const)
					: null

		if (targetFile === null) {
			setIsImportingDocx(false)
			return
		}

		const controller = new AbortController()
		importAbortRef.current = controller
		setDocxError(null)
		setAnswerKeySavedMessage(null)
		setIsImportingDocx(true)

		const importProgram = Effect.gen(function* () {
			const bytes = yield* readFileBytesEffect(targetFile.file)
			const commonOptions = {
				stage: exam?.stage ?? "high_school",
				gradeOrTrack: exam?.gradeOrTrack ?? "12"
			} as const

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

		const resetImportWithError = (errorMessage: string) => {
			setIsImportingDocx(false)
			setUploadedFiles([])
			setImportedState(null)
			setFileUploadResetKey((prev) => prev + 1)
			setDocxError(errorMessage)
		}

		runAbortableImportEffect(importProgram, controller.signal, {
			onSuccess: (compressed) => {
				setImportedState(compressed)
				setEditedExamOverride(null)
				setInlineEditState(null)
				setIsAnswerKeyDialogOpen(!compressed.parsed.hasCompleteAnswerKey)
				setIsPublished(false)
				setIsDropzoneExpanded(false)
				setIsImportingDocx(false)
				onImportDocxExam?.(compressed.parsed.exam)
			},
			onFailure: (error) => {
				resetImportWithError(
					error._tag === "ExamParseError"
						? t.examParse.formatError(error)
						: t.examParse.readFailed
				)
			},
			onDefect: () => {
				resetImportWithError(t.examParse.readFailed)
			}
		})
	}

	const handleToggleOfficialAnswerKeyMode = () => {
		if (activeExam === null) {
			return
		}
		const currentHasKey = activeExam.hasOfficialAnswerKey !== false
		const nextExam: MockExam = {
			...activeExam,
			hasOfficialAnswerKey: !currentHasKey
		}
		setEditedExamOverride(nextExam)
		setIsPublished(false)
		onImportDocxExam?.(nextExam)
	}

	const handleResizeSectionCounts = (
		part1Count: number,
		part2Count: number,
		part3Count: number
	) => {
		if (activeExam === null) {
			return
		}
		const boundedP1 = Math.max(0, Math.min(50, part1Count))
		const boundedP2 = Math.max(0, Math.min(20, part2Count))
		const boundedP3 = Math.max(0, Math.min(20, part3Count))
		const clampedCounts =
			boundedP1 + boundedP2 + boundedP3 < 1
				? { part1Count: 1, part2Count: 0, part3Count: 0 }
				: {
						part1Count: boundedP1,
						part2Count: boundedP2,
						part3Count: boundedP3
					}
		const resized = resizeExamQuestionSections(activeExam, clampedCounts)
		setEditedExamOverride(resized)
		setInlineEditState(null)
		setIsPublished(false)
		onImportDocxExam?.(resized)
	}

	const handleTitleOrSubjectChange = (
		nextTitle: string,
		nextSubject: Subject
	) => {
		if (activeExam === null) {
			return
		}
		const nextExam: MockExam = {
			...activeExam,
			title: nextTitle,
			subject: nextSubject
		}
		setEditedExamOverride(nextExam)
		setIsPublished(false)
		onImportDocxExam?.(nextExam)
	}

	const handleUpdateQuestionInExam = (
		questionId: string,
		updater: (question: ExamQuestion) => ExamQuestion
	) => {
		if (activeExam === null) {
			return
		}
		const nextQuestions = activeExam.questions.map((q) =>
			q.questionId === questionId ? updater(q) : q
		)
		const nextExam: MockExam = {
			...activeExam,
			questions: nextQuestions
		}
		setEditedExamOverride(nextExam)
		setIsPublished(false)
		onImportDocxExam?.(nextExam)
	}

	const startInlineEditQuestion = (question: ExamQuestion) => {
		if (activeExam === null) {
			return
		}
		const shortFields = ExamQuestion.match(question, {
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
		setInlineEditState({
			mountId,
			examId: activeExam.examId,
			question,
			shortNumeric: shortFields.shortNumeric,
			shortTolerance: shortFields.shortTolerance
		})
	}

	const cancelInlineEditQuestion = () => {
		setInlineEditState(null)
	}

	const saveInlineEditQuestion = () => {
		if (questionDraft === null) {
			return
		}
		const inlineError = ExamQuestion.match(questionDraft, {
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
		if (inlineError !== null) {
			setInlineEditState((prev) =>
				prev === null || prev.mountId !== mountId
					? prev
					: { ...prev, validationError: inlineError }
			)
			return
		}
		const finalized: ExamQuestion = syncPlaceholderAnswerExplanation(
			ExamQuestion.match(questionDraft, {
				MultipleChoiceQuestion: (mc): ExamQuestion => mc,
				TrueFalseClusterQuestion: (tf): ExamQuestion => tf,
				ShortResponseQuestion: (sr): ExamQuestion => {
					const parsedExpected = normalizeShortResponseNumber(
						shortNumericDraft.trim()
					)!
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
		handleUpdateQuestionInExam(finalized.questionId, () => finalized)
		setAnswerKeySavedMessage(t.editor.examQuestionSavedBanner)
		setInlineEditState(null)
	}

	const buildInitialAnswerKeyDraft = (examToDraft: MockExam) => {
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

	const handleAnswerKeyDialogOpenChange = (nextOpen: boolean) => {
		setIsAnswerKeyDialogOpen(nextOpen)
		if (nextOpen && activeExam !== null) {
			setAnswerKeyDialogDraft(buildInitialAnswerKeyDraft(activeExam))
		} else if (!nextOpen) {
			setAnswerKeyDialogDraft(null)
		}
	}

	const updateAnswerKeyDraftQuestion = (
		questionId: string,
		updater: (question: ExamQuestion) => ExamQuestion
	) => {
		if (activeExam === null) {
			return
		}
		setAnswerKeyDialogDraft((prev) => {
			const base =
				prev !== null && prev.examId === activeExam.examId
					? prev
					: buildInitialAnswerKeyDraft(activeExam)
			return {
				...base,
				questions: base.questions.map((q) =>
					q.questionId === questionId ? updater(q) : q
				)
			}
		})
	}

	const handleSaveAnswerKeyDialog = () => {
		if (activeExam === null) {
			return
		}
		const staged =
			answerKeyDialogDraft !== null &&
			answerKeyDialogDraft.examId === activeExam.examId
				? answerKeyDialogDraft
				: null
		const draftQuestions = staged?.questions ?? activeExam.questions
		let part3Index = 0
		let dialogValidationError: string | null = null
		for (const q of draftQuestions) {
			const err = ExamQuestion.match(q, {
				MultipleChoiceQuestion: (): string | null => null,
				TrueFalseClusterQuestion: (): string | null => null,
				ShortResponseQuestion: (sr): string | null => {
					part3Index += 1
					const rawText = staged?.shortTextById[sr.questionId]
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
				dialogValidationError = err
				break
			}
		}
		if (dialogValidationError !== null) {
			setAnswerKeyDialogDraft((prev) => {
				const base =
					prev !== null && prev.examId === activeExam.examId
						? prev
						: buildInitialAnswerKeyDraft(activeExam)
				return {
					...base,
					validationError: dialogValidationError
				}
			})
			return
		}
		const committedQuestions = draftQuestions.map(
			(q) =>
				syncPlaceholderAnswerExplanation(
					ExamQuestion.match(q, {
						MultipleChoiceQuestion: (mc): ExamQuestion => mc,
						TrueFalseClusterQuestion: (tf): ExamQuestion => tf,
						ShortResponseQuestion: (sr): ExamQuestion => {
							const rawText = staged?.shortTextById[sr.questionId]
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
		const updatedExam: MockExam = {
			...activeExam,
			questions: committedQuestions,
			hasOfficialAnswerKey: true
		}
		setEditedExamOverride(updatedExam)
		setAnswerKeySavedMessage(
			"Đã cập nhật bảng đáp án chuẩn để chấm điểm khi học sinh nộp bài."
		)
		setAnswerKeyDialogDraft(null)
		setIsAnswerKeyDialogOpen(false)
		setIsPublished(false)
		onImportDocxExam?.(updatedExam)
	}

	const handlePublish = () => {
		if (activeExam === null) {
			return
		}
		const nextVersion =
			duplicateCatalogEntry !== undefined
				? duplicateCatalogEntry.exam.version + 1
				: activeExam.version
		const publishedExam: MockExam = {
			...activeExam,
			title: normalizePublishedExamTitle(activeExam.title),
			version: nextVersion
		}
		const imageBytes = importedState?.compressedImageBytes ?? 0
		if (onPublishExam !== undefined) {
			onPublishExam(publishedExam, imageBytes)
		} else {
			savePublishedExamToStorage(publishedExam, imageBytes, {
				syncRemote: true
			})
		}
		setEditedExamOverride(publishedExam)
		setIsPublished(true)
		onImportDocxExam?.(publishedExam)
	}

	return (
		<section
			ref={abortImportOnUnmountRef}
			aria-label={t.admin.sectionAria}
			className="min-w-0 max-w-full w-full space-y-6"
		>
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
							onClick={handlePublish}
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

			{importedState !== null &&
			activeExam !== null &&
			duplicateCatalogEntry !== undefined &&
			!isPublished ? (
				<div
					role="status"
					data-slot="duplicate-exam-warning"
					className="flex flex-wrap items-center justify-between gap-2 rounded border border-warning-border/70 bg-warning/12 px-4 py-3 text-xs font-medium text-foreground dark:bg-warning/18"
				>
					<div className="space-y-0.5">
						<p className="font-bold">
							Phát hiện đề thi đã tồn tại trong CSDL / R2 (
							{activeExam.examId})
						</p>
						<p className="text-muted-foreground">
							Đề thi &ldquo;{duplicateCatalogEntry.exam.title}&rdquo; đã được lưu
							tại{" "}
							<code className="font-mono">{duplicateCatalogEntry.r2Key}</code>{" "}
							(phiên bản v{duplicateCatalogEntry.exam.version}). Nhấn &ldquo;Xuất
							bản đề thi&rdquo; sẽ cập nhật lên phiên bản v
							{duplicateCatalogEntry.exam.version + 1}.
						</p>
					</div>
					<Badge variant="warning">Trùng mã định danh</Badge>
				</div>
			) : null}

			<Card
				size="sm"
				data-slot="admin-pack-upload-card"
			>
				<CardHeader className="flex flex-wrap items-center justify-between gap-2">
					<div className="space-y-1">
						<CardTitle>
							Nhập đề thi chuẩn Bộ GD&ĐT từ tệp Word (.docx) hoặc PDF (.pdf)
						</CardTitle>
						<CardDescription>
							Tự động bóc tách Phần I, Phần II, Phần III, giải mã công thức
							MathType/OMML/PDF, cắt và nén hình vẽ sang WebP, tạo mã định danh
							duy nhất cho đề thi.
						</CardDescription>
					</div>
					{importedState !== null && !isDropzoneExpanded ? (
						<Button
							type="button"
							size="xs"
							variant="secondary"
							onClick={() => setIsDropzoneExpanded(true)}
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
									{activeExam.questions.length} câu hỏi •{" "}
									{activeExam.pageImages !== undefined
										? `${String(activeExam.pageImages.length)} trang PDF`
										: `${String(importedState.parsed.images.length)} hình minh họa`}{" "}
									({Math.round(importedState.compressedImageBytes / 1024)} KB) •{" "}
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
							onFilesChange={handleFilesSelected}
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
					<Card
						size="sm"
						data-slot="admin-answer-key-panel"
					>
						<CardHeader className="flex flex-wrap items-center justify-between gap-2">
							<div className="space-y-1">
								<div className="flex flex-wrap items-center gap-2">
									<CardTitle>Thông tin đề thi & Bảng đáp án chuẩn</CardTitle>
									<Badge
										data-slot="answer-key-mode-badge"
										variant={
											activeExam.hasOfficialAnswerKey !== false
												? "default"
												: "secondary"
										}
									>
										{activeExam.hasOfficialAnswerKey !== false
											? "Có đáp án chuẩn"
											: "Chưa có đáp án (Học sinh đóng góp & bình chọn)"}
									</Badge>
								</div>
								<CardDescription>
									Đáp án chuẩn được lưu ngầm cùng đề thi để hệ thống tự động chấm
									điểm khi học sinh nộp bài, hoặc bật chế độ Cộng đồng để học sinh
									đóng góp và bình chọn đáp án.
								</CardDescription>
							</div>
							<div className="flex flex-wrap items-center gap-2">
								<Button
									type="button"
									size="xs"
									variant={
										activeExam.hasOfficialAnswerKey === false
											? "default"
											: "secondary"
									}
									data-slot="toggle-official-answer-key-btn"
									onClick={handleToggleOfficialAnswerKeyMode}
								>
									{activeExam.hasOfficialAnswerKey === false
										? "Đang bật: Học sinh đóng góp & bình chọn đáp án"
										: "Chuyển sang: Chưa có đáp án (Học sinh bình chọn)"}
								</Button>
								<Dialog
									open={isAnswerKeyDialogOpen}
									onOpenChange={handleAnswerKeyDialogOpenChange}
								>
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
												Chọn đáp án đúng trực tiếp cho từng câu hỏi theo cấu trúc
												Phần I (A, B, C, D), Phần II (✓ Đúng / ✕ Sai) và Phần III
												(Trả lời ngắn).
											</Dialog.Description>
										</Dialog.Header>

										{(() => {
											const dialogDraft =
												answerKeyDialogDraft !== null &&
												answerKeyDialogDraft.examId === activeExam.examId
													? answerKeyDialogDraft
													: null
											const dialogQuestions =
												dialogDraft?.questions ?? activeExam.questions
											const {
												part1: dialogPart1,
												part2: dialogPart2,
												part3: dialogPart3
											} = partitionExamQuestionsByPart(dialogQuestions)

											return (
												<div className="space-y-5">
													{dialogPart1.length > 0 ? (
														<div className="space-y-2.5">
															<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
																PHẦN I. Trắc nghiệm nhiều lựa chọn (A, B, C, D)
															</h4>
															<div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
																{dialogPart1.map((mc, mcIdx) => (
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
																			{OPTION_LETTERS.map((letter, optIdx) => {
																				const typedIdx = optIdx as 0 | 1 | 2 | 3
																				const isSelected =
																					mc.correctOptionIndex === typedIdx
																				return (
																					<Button
																						key={letter}
																						type="button"
																						size="xs"
																						variant={
																							isSelected
																								? "default"
																								: "secondary"
																						}
																						onClick={() =>
																							updateAnswerKeyDraftQuestion(
																								mc.questionId,
																								(q) =>
																									ExamQuestion.match(q, {
																										MultipleChoiceQuestion: (currentMc) => ({
																											...currentMc,
																											correctOptionIndex: typedIdx
																										}),
																										TrueFalseClusterQuestion: (currentTf) =>
																											currentTf,
																										ShortResponseQuestion: (currentSr) =>
																											currentSr
																									})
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
													) : null}

													{dialogPart2.length > 0 ? (
														<div className="space-y-2.5">
															<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
																PHẦN II. Trắc nghiệm Đúng (✓) / Sai (✕)
															</h4>
															<div className="space-y-2">
																{dialogPart2.map((tf, tfIdx) => (
																	<div
																		key={tf.questionId}
																		data-slot="answer-key-tf-row"
																		className="flex flex-wrap items-center justify-between gap-3 rounded border border-border bg-muted/20 px-3 py-2 text-xs"
																	>
																		<span className="font-semibold text-foreground">
																			Câu {tfIdx + 1}
																		</span>
																		<div className="flex flex-wrap items-center gap-3">
																			{STATEMENT_KEYS.map((stmtKey, stmtIdx) => {
																				const currentStmt =
																					tf.statements[stmtIdx] ??
																					tf.statements[0]
																				const isTrue = currentStmt.isTrue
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
																								variant={
																									isTrue
																										? "default"
																										: "secondary"
																								}
																								onClick={() =>
																									updateAnswerKeyDraftQuestion(
																										tf.questionId,
																										(q) =>
																											ExamQuestion.match(q, {
																												TrueFalseClusterQuestion:
																													(currentTf) => ({
																														...currentTf,
																														statements:
																															replaceTupleItem4(
																																currentTf.statements,
																																stmtIdx,
																																(item) => ({
																																	...item,
																																	isTrue: true
																																})
																															)
																													}),
																												MultipleChoiceQuestion: (
																													currentMc
																												) => currentMc,
																												ShortResponseQuestion: (
																													currentSr
																												) => currentSr
																											})
																									)
																								}
																							>
																								✓
																							</Button>
																							<Button
																								type="button"
																								size="xs"
																								variant={
																									!isTrue
																										? "default"
																										: "secondary"
																								}
																								onClick={() =>
																									updateAnswerKeyDraftQuestion(
																										tf.questionId,
																										(q) =>
																											ExamQuestion.match(q, {
																												TrueFalseClusterQuestion:
																													(currentTf) => ({
																														...currentTf,
																														statements:
																															replaceTupleItem4(
																																currentTf.statements,
																																stmtIdx,
																																(item) => ({
																																	...item,
																																	isTrue: false
																																})
																															)
																													}),
																												MultipleChoiceQuestion: (
																													currentMc
																												) => currentMc,
																												ShortResponseQuestion: (
																													currentSr
																												) => currentSr
																											})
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
													) : null}

													{dialogPart3.length > 0 ? (
														<div className="space-y-2.5">
															<h4 className="text-xs font-bold uppercase tracking-wide text-foreground">
																PHẦN III. Trắc nghiệm trả lời ngắn
															</h4>
															<div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
																{dialogPart3.map((sr, srIdx) => (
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
																				dialogDraft?.shortTextById[
																					sr.questionId
																				] ?? String(sr.expectedNumericAnswer)
																			}
																			onChange={(e) => {
																				const rawText = e.target.value
																				setAnswerKeyDialogDraft((prev) => {
																					const base =
																						prev !== null &&
																						prev.examId === activeExam.examId
																							? prev
																							: buildInitialAnswerKeyDraft(
																									activeExam
																								)
																					return {
																						...base,
																						validationError: null,
																						shortTextById: {
																							...base.shortTextById,
																							[sr.questionId]: rawText
																						}
																					}
																				})
																			}}
																		/>
																	</div>
																))}
															</div>
														</div>
													) : null}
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
											)
										})()}

										<Dialog.Footer>
											<Dialog.Close
												render={
													<Button type="button" size="xs" variant="secondary" />
												}
											>
												Đóng
											</Dialog.Close>
											<Button
												type="button"
												size="xs"
												variant="default"
												data-slot="save-answer-key-dialog-button"
												onClick={handleSaveAnswerKeyDialog}
											>
												Lưu bảng đáp án chuẩn
											</Button>
										</Dialog.Footer>
									</Dialog.Content>
								</Dialog>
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
											handleTitleOrSubjectChange(
												e.target.value,
												activeExam.subject
											)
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
												handleTitleOrSubjectChange(
													activeExam.title,
													nextSubject
												)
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

							<div
								data-slot="admin-section-counts"
								className="flex flex-wrap items-center justify-between gap-3 rounded border border-border/80 bg-muted/20 px-3 py-2 text-xs dark:bg-muted/15"
							>
								<span className="font-semibold text-foreground">
									Cấu trúc số câu hỏi theo phần (tổng{" "}
									{activeExam.questions.length} câu):
								</span>
								{(() => {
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
									const p1Value = activeDraft?.p1 ?? String(activeP1.length)
									const p2Value = activeDraft?.p2 ?? String(activeP2.length)
									const p3Value = activeDraft?.p3 ?? String(activeP3.length)
									const commitSectionDrafts = (nextDraft?: {
										readonly p1: string
										readonly p2: string
										readonly p3: string
									}) => {
										const src = nextDraft ?? {
											p1: p1Value,
											p2: p2Value,
											p3: p3Value
										}
										const parseCount = (
											raw: string,
											fallback: number,
											max: number
										) => {
											const trimmed = raw.trim()
											if (trimmed.length === 0) {
												return fallback
											}
											const parsed = Number.parseInt(trimmed, 10)
											return Number.isFinite(parsed)
												? Math.max(0, Math.min(max, parsed))
												: fallback
										}
										const nextP1 = parseCount(src.p1, activeP1.length, 50)
										const nextP2 = parseCount(src.p2, activeP2.length, 20)
										const nextP3 = parseCount(src.p3, activeP3.length, 20)
										if (
											nextP1 === activeP1.length &&
											nextP2 === activeP2.length &&
											nextP3 === activeP3.length
										) {
											setSectionCountDrafts(null)
											return
										}
										handleResizeSectionCounts(nextP1, nextP2, nextP3)
										setSectionCountDrafts(null)
									}
									return (
										<div className="flex flex-wrap items-center gap-3">
											<label className="flex items-center gap-1.5">
												<span className="text-muted-foreground">
													Phần I (ABCD):
												</span>
												<Input
													type="number"
													min={0}
													max={50}
													className="h-7 w-16 px-2 text-xs"
													value={p1Value}
													onChange={(e) =>
														setSectionCountDrafts({
															examId: activeExam.examId,
															p1: e.target.value,
															p2: p2Value,
															p3: p3Value
														})
													}
													onBlur={() => commitSectionDrafts()}
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault()
															commitSectionDrafts()
														}
													}}
												/>
											</label>
											<label className="flex items-center gap-1.5">
												<span className="text-muted-foreground">
													Phần II (Đúng/Sai):
												</span>
												<Input
													type="number"
													min={0}
													max={20}
													className="h-7 w-16 px-2 text-xs"
													value={p2Value}
													onChange={(e) =>
														setSectionCountDrafts({
															examId: activeExam.examId,
															p1: p1Value,
															p2: e.target.value,
															p3: p3Value
														})
													}
													onBlur={() => commitSectionDrafts()}
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault()
															commitSectionDrafts()
														}
													}}
												/>
											</label>
											<label className="flex items-center gap-1.5">
												<span className="text-muted-foreground">
													Phần III (Trả lời ngắn):
												</span>
												<Input
													type="number"
													min={0}
													max={20}
													className="h-7 w-16 px-2 text-xs"
													value={p3Value}
													onChange={(e) =>
														setSectionCountDrafts({
															examId: activeExam.examId,
															p1: p1Value,
															p2: p2Value,
															p3: e.target.value
														})
													}
													onBlur={() => commitSectionDrafts()}
													onKeyDown={(e) => {
														if (e.key === "Enter") {
															e.preventDefault()
															commitSectionDrafts()
														}
													}}
												/>
											</label>
										</div>
									)
								})()}
							</div>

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
								Thời gian làm bài: {Math.round(activeExam.durationSeconds / 60)}{" "}
								phút, không kể thời gian phát đề
							</p>
							{activeExam.pageImages !== undefined &&
							activeExam.pageImages.length > 0 ? (
								<div className="mt-3 flex justify-center">
									<Button
										type="button"
										size="xs"
										variant="outline"
										data-slot="toggle-pdf-pages-preview"
										onClick={() => setShowPdfPagesPreview((prev) => !prev)}
									>
										{showPdfPagesPreview
											? "Ẩn trang đề gốc PDF"
											: `Xem trang đề gốc PDF (${String(activeExam.pageImages.length)} trang)`}
									</Button>
								</div>
							) : null}
						</div>

						{activeExam.pageImages !== undefined &&
						activeExam.pageImages.length > 0 &&
						showPdfPagesPreview ? (
							<div
								data-slot="pdf-exam-pages"
								className="mb-6 space-y-4 border-b-2 border-border pb-6"
							>
								{activeExam.pageImages.map((pageUrl, pageIdx) => {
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
																editingQuestionId === question.questionId &&
																questionDraft !== null
																	? questionDraft.promptMarkdown
																	: question.promptMarkdown
															}
														/>
													</div>
												</div>
												{editingQuestionId !== question.questionId ? (
													<Button
														type="button"
														size="xs"
														variant="secondary"
														data-slot="exam-edit-question-btn"
														onClick={() => startInlineEditQuestion(question)}
													>
														{t.editor.examEditQuestionBtn}
													</Button>
												) : null}
											</div>

											{editingQuestionId === question.questionId &&
											questionDraft !== null ? (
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
																	prev === null
																		? null
																		: { ...prev, promptMarkdown: nextPrompt }
																)
															}
														/>
													</div>

													{ExamQuestion.match(questionDraft, {
														MultipleChoiceQuestion: (mc) => (
															<div className="grid gap-2.5 sm:grid-cols-2">
																{mc.options.map((optText, optIdx) => {
																	const letter = OPTION_LETTERS[optIdx] ?? "A"
																	const isCorrect =
																		mc.correctOptionIndex === optIdx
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
																					variant={
																						isCorrect ? "default" : "outline"
																					}
																					onClick={() =>
																						setQuestionDraft((prev) =>
																							prev !== null
																								? ExamQuestion.match(prev, {
																										MultipleChoiceQuestion: (
																											curMc
																										): ExamQuestion => ({
																											...curMc,
																											correctOptionIndex:
																												optIdx as 0 | 1 | 2 | 3
																										}),
																										TrueFalseClusterQuestion: (
																											curTf
																										): ExamQuestion => curTf,
																										ShortResponseQuestion: (
																											curSr
																										): ExamQuestion => curSr
																									})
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
																				ariaLabel={t.editor.examOptionLabelFormat(
																					letter
																				)}
																				value={optText}
																				onChange={(nextOpt) => {
																					setQuestionDraft((prev) =>
																						prev !== null
																							? ExamQuestion.match(prev, {
																									MultipleChoiceQuestion: (
																										curMc
																									): ExamQuestion => ({
																										...curMc,
																										options: replaceTupleItem4(
																											curMc.options,
																											optIdx,
																											() => nextOpt
																										)
																									}),
																									TrueFalseClusterQuestion: (
																										curTf
																									): ExamQuestion => curTf,
																									ShortResponseQuestion: (
																										curSr
																									): ExamQuestion => curSr
																								})
																							: prev
																					)
																				}}
																			/>
																		</div>
																	)
																})}
															</div>
														),
														TrueFalseClusterQuestion: (tf) => (
															<div className="space-y-2">
																{tf.statements.map((stmt, stmtIdx) => {
																	const key = STATEMENT_KEYS[stmtIdx] ?? "a"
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
																					variant={
																						stmt.isTrue ? "default" : "secondary"
																					}
																					onClick={() => {
																						setQuestionDraft((prev) =>
																							prev !== null
																								? ExamQuestion.match(prev, {
																										MultipleChoiceQuestion: (
																											curMc
																										): ExamQuestion => curMc,
																										TrueFalseClusterQuestion: (
																											curTf
																										): ExamQuestion => ({
																											...curTf,
																											statements:
																												replaceTupleItem4(
																													curTf.statements,
																													stmtIdx,
																													(item) => ({
																														...item,
																														isTrue: !item.isTrue
																													})
																												)
																										}),
																										ShortResponseQuestion: (
																											curSr
																										): ExamQuestion => curSr
																									})
																								: prev
																						)
																					}}
																				>
																					{stmt.isTrue
																						? t.exam.trueButton
																						: t.exam.falseButton}
																				</Button>
																			</div>
																			<LazyStemMarkdownEditor
																				docId={`exam-q-stmt-${tf.questionId}-${stmtIdx}`}
																				dataSlot={`exam-inline-tf-stmt-${key}`}
																				variant="inline"
																				locale={locale}
																				ariaLabel={t.editor.examStatementLabelFormat(
																					key
																				)}
																				value={stmt.textMarkdown}
																				onChange={(nextText) => {
																					setQuestionDraft((prev) =>
																						prev !== null
																							? ExamQuestion.match(prev, {
																									MultipleChoiceQuestion: (
																										curMc
																									): ExamQuestion => curMc,
																									TrueFalseClusterQuestion: (
																										curTf
																									): ExamQuestion => ({
																										...curTf,
																										statements: replaceTupleItem4(
																											curTf.statements,
																											stmtIdx,
																											(item) => ({
																												...item,
																												textMarkdown: nextText
																											})
																										)
																									}),
																									ShortResponseQuestion: (
																										curSr
																									): ExamQuestion => curSr
																								})
																							: prev
																					)
																				}}
																			/>
																		</div>
																	)
																})}
															</div>
														),
														ShortResponseQuestion: () => (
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
																		onChange={(e) =>
																			setShortNumericDraft(e.currentTarget.value)
																		}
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
																		onChange={(e) =>
																			setShortToleranceDraft(
																				e.currentTarget.value
																			)
																		}
																	/>
																</div>
															</div>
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
																		: {
																				...prev,
																				explanationMarkdown: nextExplanation
																			}
																)
															}
														/>
													</div>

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
																		const isCorrect =
																			mc.correctOptionIndex === optIdx
																		return (
																			<div
																				key={`preview-${mc.questionId}-${optIdx}`}
																				className={
																					isCorrect
																						? "flex items-baseline gap-1.5 rounded-sm border border-primary-border bg-primary/10 px-2 py-1"
																						: "flex items-baseline gap-1.5 rounded-sm border border-border/60 px-2 py-1"
																				}
																			>
																				<span className="shrink-0 font-bold">
																					{letter}.
																				</span>
																				<div className="min-w-0 flex-1">
																					<StemMarkdownRenderer
																						markdown={optText}
																					/>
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
																					<span className="shrink-0 font-bold">
																						{key})
																					</span>
																					<div className="min-w-0 flex-1">
																						<StemMarkdownRenderer
																							markdown={stmt.textMarkdown}
																						/>
																					</div>
																				</div>
																				<span className="shrink-0 font-mono text-[10px] font-semibold text-muted-foreground">
																					{stmt.isTrue
																						? t.exam.trueButton
																						: t.exam.falseButton}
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
														{questionDraft.explanationMarkdown.trim().length >
														0 ? (
															<div className="border-t border-border/60 pt-2">
																<StemMarkdownRenderer
																	markdown={questionDraft.explanationMarkdown}
																/>
															</div>
														) : null}
													</div>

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
															onClick={cancelInlineEditQuestion}
														>
															{t.editor.examCancelEditBtn}
														</Button>
														<Button
															type="button"
															size="xs"
															variant="default"
															data-slot="exam-save-question-btn"
															onClick={saveInlineEditQuestion}
														>
															{t.editor.examSaveQuestionBtn}
														</Button>
													</div>
												</div>
											) : (
												ExamQuestion.match(question, {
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
																			<StemMarkdownRenderer
																				markdown={optText}
																			/>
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
																		<span className="shrink-0 font-bold text-foreground">
																			{key})
																		</span>
																		<div className="min-w-0 flex-1">
																			<StemMarkdownRenderer
																				markdown={stmt.textMarkdown}
																			/>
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
											)}
										</div>
									</div>
								)
							})}
						</div>
					</article>
				</>
			)}
		</section>
	)
}
