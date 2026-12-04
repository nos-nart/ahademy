import type { ConceptPack, Subject } from "@ahademy/domain"
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
	Button,
	Empty,
	Skeleton
} from "@ahademy/ui"
import { useAtomMount, useAtomValue } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { ArrowLeft, FileWarning } from "lucide-react"
import { useMemo } from "react"
import {
	AdminLessonEditorSurface,
	makeDefaultNewConceptPack
} from "../../AdminLessonBuilder"
import { useI18n } from "../../i18n"
import { fetchConceptPackByIdFromRpc } from "../curriculum/atoms"

export interface AdminLessonEditorViewProps {
	readonly mode: "create" | "edit"
	readonly conceptId?: string | undefined
	readonly defaultSubject?: Subject | undefined
	readonly packs: ReadonlyArray<ConceptPack>
	readonly isLoading?: boolean | undefined
	readonly onSaveConceptPack: (pack: ConceptPack) => Promise<boolean> | void
	readonly onCreatedConceptPack?: ((conceptId: string) => void) | undefined
	readonly onBackToCatalog: () => void
	readonly onOpenStudentLesson: (conceptId: string) => void
}

type DeepLinkFetchOutcome =
	| { readonly status: "idle"; readonly conceptId: undefined }
	| {
			readonly status: "found"
			readonly conceptId: string
			readonly pack: ConceptPack
	  }
	| { readonly status: "not_found"; readonly conceptId: string }

function AdminLessonEditorLoadingSkeleton({
	label
}: {
	readonly label: string
}) {
	return (
		<div
			data-slot="admin-lessons-loading-skeleton"
			aria-busy="true"
			aria-label={label}
			className="space-y-5"
		>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="space-y-2">
					<Skeleton className="h-7 w-72" />
					<Skeleton className="h-4 w-52" />
				</div>
				<div className="flex items-center gap-2">
					<Skeleton className="h-8 w-28" />
					<Skeleton className="h-8 w-36" />
				</div>
			</div>
			<div className="space-y-4 rounded border border-border/80 bg-card p-6">
				<Skeleton className="h-9 w-full" />
				<div className="grid gap-4 sm:grid-cols-3">
					<Skeleton className="h-9 w-full" />
					<Skeleton className="h-9 w-full" />
					<Skeleton className="h-9 w-full" />
				</div>
				<Skeleton className="h-48 w-full" />
			</div>
		</div>
	)
}

export function AdminLessonEditorView({
	mode,
	conceptId,
	defaultSubject,
	packs,
	isLoading = false,
	onSaveConceptPack,
	onCreatedConceptPack,
	onBackToCatalog,
	onOpenStudentLesson
}: AdminLessonEditorViewProps) {
	const { t } = useI18n()
	const normalizedConceptId = conceptId?.trim() ?? ""

	const createInitialPack = useMemo(
		() => makeDefaultNewConceptPack(defaultSubject ?? "chemistry"),
		[defaultSubject]
	)

	const localPack =
		mode === "edit" && normalizedConceptId.length > 0
			? packs.find((pack) => pack.conceptId === normalizedConceptId)
			: undefined

	const shouldFetchDeepLink =
		mode === "edit" &&
		!isLoading &&
		localPack === undefined &&
		normalizedConceptId.length > 0

	const deepLinkOutcomeAtom = useMemo(
		() =>
			Atom.make<DeepLinkFetchOutcome>({
				status: "idle",
				conceptId: undefined
			}),
		[]
	)

	const deepLinkFetchAtom = useMemo(
		() =>
			Atom.make((get) => {
				if (!shouldFetchDeepLink || globalThis.window === undefined) {
					return
				}
				let disposed = false
				get.addFinalizer(() => {
					disposed = true
				})
				void fetchConceptPackByIdFromRpc(
					normalizedConceptId,
					undefined,
					undefined,
					true
				).then(
					(resolved) => {
						if (disposed) {
							return
						}
						if (resolved !== undefined) {
							get.set(deepLinkOutcomeAtom, {
								status: "found",
								conceptId: normalizedConceptId,
								pack: resolved
							})
						} else {
							get.set(deepLinkOutcomeAtom, {
								status: "not_found",
								conceptId: normalizedConceptId
							})
						}
					},
					() => {
						if (!disposed) {
							get.set(deepLinkOutcomeAtom, {
								status: "not_found",
								conceptId: normalizedConceptId
							})
						}
					}
				)
			}),
		[shouldFetchDeepLink, normalizedConceptId, deepLinkOutcomeAtom]
	)

	useAtomMount(deepLinkFetchAtom)
	const deepLinkOutcome = useAtomValue(deepLinkOutcomeAtom)

	const targetEditPack =
		localPack ??
		(deepLinkOutcome.status === "found" &&
		deepLinkOutcome.conceptId === normalizedConceptId
			? deepLinkOutcome.pack
			: undefined)

	const isAwaitingDeepLink =
		shouldFetchDeepLink &&
		globalThis.window !== undefined &&
		deepLinkOutcome.conceptId !== normalizedConceptId

	const handleSaveConceptPack = (savedPack: ConceptPack) => {
		const result = onSaveConceptPack(savedPack)
		if (mode !== "create" || onCreatedConceptPack === undefined) {
			return result
		}
		if (result instanceof Promise) {
			return result.then((ok) => {
				if (ok !== false) {
					onCreatedConceptPack(savedPack.conceptId)
				}
				return ok
			})
		}
		onCreatedConceptPack(savedPack.conceptId)
		return result
	}

	const breadcrumbCurrentLabel =
		mode === "create"
			? t.admin.lessonsBreadcrumbCreate
			: (targetEditPack?.title ??
				(normalizedConceptId.length > 0
					? normalizedConceptId
					: t.admin.lessonsBreadcrumbEdit))

	const editorExistingPacks = useMemo(() => {
		if (targetEditPack === undefined) {
			return packs
		}
		return packs.some((pack) => pack.conceptId === targetEditPack.conceptId)
			? packs
			: [targetEditPack, ...packs]
	}, [packs, targetEditPack])

	return (
		<section
			aria-label={
				mode === "create"
					? t.admin.lessonsBreadcrumbCreate
					: t.admin.lessonsBreadcrumbEdit
			}
			data-slot="admin-lesson-editor-view"
			className="space-y-6"
		>
			<div
				data-slot="admin-lesson-editor-nav"
				className="flex flex-wrap items-center justify-between gap-3"
			>
				<Breadcrumb>
					<BreadcrumbList>
						<BreadcrumbItem>
							<button
								type="button"
								data-slot="admin-lesson-breadcrumb-root"
								onClick={onBackToCatalog}
								className="cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								{t.admin.sidebarNavLessons}
							</button>
						</BreadcrumbItem>
						<BreadcrumbSeparator />
						<BreadcrumbItem>
							<BreadcrumbPage className="font-medium text-foreground">
								{breadcrumbCurrentLabel}
							</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>

				<Button
					type="button"
					size="xs"
					variant="outline"
					data-slot="admin-lesson-back-btn"
					onClick={onBackToCatalog}
				>
					<ArrowLeft className="size-3.5" aria-hidden="true" />
					<span>{t.admin.lessonsBackToList}</span>
				</Button>
			</div>

			{mode === "create" ? (
				<AdminLessonEditorSurface
					key={`create:${defaultSubject ?? "chemistry"}`}
					mode="create"
					initialPack={createInitialPack}
					existingPacks={packs}
					onSaveConceptPack={handleSaveConceptPack}
					onOpenStudentLesson={onOpenStudentLesson}
				/>
			) : targetEditPack !== undefined ? (
				<AdminLessonEditorSurface
					key={`edit:${targetEditPack.conceptId}`}
					mode="edit"
					initialPack={targetEditPack}
					existingPacks={editorExistingPacks}
					onSaveConceptPack={handleSaveConceptPack}
					onOpenStudentLesson={onOpenStudentLesson}
				/>
			) : isLoading || isAwaitingDeepLink ? (
				<AdminLessonEditorLoadingSkeleton label={t.admin.lessonsLoadingEditor} />
			) : (
				<div className="rounded border border-border/80 bg-card">
					<Empty
						variant="plain"
						data-slot="admin-lesson-not-found"
						icon={<FileWarning aria-hidden="true" />}
						title={t.admin.lessonsNotFoundTitle}
						description={t.admin.lessonsNotFoundDescriptionFormat(
							normalizedConceptId
						)}
						actions={
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={onBackToCatalog}
							>
								<ArrowLeft className="size-4" aria-hidden="true" />
								<span>{t.admin.lessonsBackToList}</span>
							</Button>
						}
					/>
				</div>
			)}
		</section>
	)
}
