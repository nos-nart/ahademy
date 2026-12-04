import {
	type ConceptPack,
	type ConceptPublicationStatus,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	SELECTABLE_STEM_SUBJECTS,
	type Subject
} from "@ahademy/domain"
import {
	Badge,
	type BadgeProps,
	Button,
	createDataTableColumnHelper,
	DataTable,
	type DataTableColumnDef,
	Empty,
	Select
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { BookOpen, Check, ExternalLink, Plus, Trash2 } from "lucide-react"
import { useMemo } from "react"
import { type I18nMessages, useI18n } from "../../i18n"
import { buildAdminDataTableCopy } from "./admin-table-copy"

export interface AdminLessonsCatalogViewProps {
	readonly packs: ReadonlyArray<ConceptPack>
	readonly isLoading?: boolean | undefined
	readonly onOpenCreateLesson: (defaultSubject?: Subject) => void
	readonly onOpenEditLesson: (conceptId: string) => void
	readonly onOpenStudentLesson: (conceptId: string) => void
	readonly onDeleteConceptPack: (conceptId: string) => Promise<boolean> | void
}

type SubjectFilterValue = "all" | Subject
type StatusFilterValue = "all" | ConceptPublicationStatus

const STATUS_OPTIONS: ReadonlyArray<ConceptPublicationStatus> = [
	"published",
	"draft",
	"archived"
]

const STATUS_BADGE_VARIANTS: Readonly<
	Record<ConceptPublicationStatus, NonNullable<BadgeProps["variant"]>>
> = {
	published: "success",
	draft: "warning",
	archived: "subtle"
}

const lessonColumnHelper = createDataTableColumnHelper<ConceptPack>()

function resolvePackStatus(pack: ConceptPack): ConceptPublicationStatus {
	return pack.status ?? "published"
}

function countPackExercises(pack: ConceptPack): number {
	return (pack.problemTypes ?? []).reduce(
		(acc, problemType) => acc + (problemType.practiceExercises?.length ?? 0),
		0
	)
}

function formatStatusLabel(
	status: ConceptPublicationStatus,
	adminCopy: I18nMessages["admin"]
): string {
	switch (status) {
		case "published":
			return adminCopy.lessonsStatusPublished
		case "draft":
			return adminCopy.lessonsStatusDraft
		case "archived":
			return adminCopy.lessonsStatusArchived
	}
}

export function AdminLessonsCatalogView({
	packs,
	isLoading = false,
	onOpenCreateLesson,
	onOpenEditLesson,
	onOpenStudentLesson,
	onDeleteConceptPack
}: AdminLessonsCatalogViewProps) {
	const { locale, t } = useI18n()
	const subjectFilterAtom = useMemo(
		() => Atom.make<SubjectFilterValue>("all"),
		[]
	)
	const statusFilterAtom = useMemo(
		() => Atom.make<StatusFilterValue>("all"),
		[]
	)
	const [subjectFilter, setSubjectFilter] = useAtom(subjectFilterAtom)
	const [statusFilter, setStatusFilter] = useAtom(statusFilterAtom)

	const filteredPacks = useMemo(
		() =>
			packs.filter((pack) => {
				if (subjectFilter !== "all" && pack.subject !== subjectFilter) {
					return false
				}
				if (
					statusFilter !== "all" &&
					resolvePackStatus(pack) !== statusFilter
				) {
					return false
				}
				return true
			}),
		[packs, subjectFilter, statusFilter]
	)

	const tableCopy = useMemo(
		() => buildAdminDataTableCopy(t.admin, t.admin.lessonsSearchPlaceholder),
		[t.admin]
	)

	const columns = useMemo<ReadonlyArray<DataTableColumnDef<ConceptPack>>>(
		() =>
			lessonColumnHelper.columns([
				lessonColumnHelper.accessor(
					(pack) => `${pack.title} ${pack.conceptId} ${pack.topicSlug}`,
					{
						id: "lesson",
						header: t.admin.lessonsColLesson,
						sortFn: (rowA, rowB) =>
							rowA.original.title.localeCompare(rowB.original.title),
						meta: {
							minWidthClass: "min-w-[215px]"
						},
						cell: ({ row }) => {
							const pack = row.original
							return (
								<div className="min-w-0 space-y-0.5">
									<div className="font-semibold text-foreground">
										{pack.title}
									</div>
									<div className="font-mono text-xs text-muted-foreground">
										{pack.conceptId}
									</div>
								</div>
							)
						}
					}
				),
				lessonColumnHelper.accessor(
					(pack) =>
						`${formatSubjectLabel(pack.subject, locale)} ${formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}`,
					{
						id: "subjectGrade",
						header: t.admin.lessonsColSubjectGrade,
						meta: {
							minWidthClass: "min-w-[135px]"
						},
						cell: ({ row }) => {
							const pack = row.original
							return (
								<div className="flex items-center gap-2 whitespace-nowrap">
									<Badge variant="secondary" className="whitespace-nowrap">
										{formatSubjectLabel(pack.subject, locale)}
									</Badge>
									<span className="text-xs text-muted-foreground">
										{formatGradeOrTrackLabel(pack.gradeOrTrack, locale)}
									</span>
								</div>
							)
						}
					}
				),
				lessonColumnHelper.accessor(
					(pack) => formatStatusLabel(resolvePackStatus(pack), t.admin),
					{
						id: "status",
						header: t.admin.lessonsColStatus,
						meta: {
							minWidthClass: "min-w-[110px]"
						},
						cell: ({ row }) => {
							const status = resolvePackStatus(row.original)
							return (
								<Badge
									variant={STATUS_BADGE_VARIANTS[status]}
									className="whitespace-nowrap"
								>
									{formatStatusLabel(status, t.admin)}
								</Badge>
							)
						}
					}
				),
				lessonColumnHelper.accessor((pack) => countPackExercises(pack), {
					id: "content",
					header: t.admin.lessonsColContent,
					enableGlobalFilter: false,
					meta: {
						minWidthClass: "min-w-[130px]",
						cellClassName:
							"tabular-nums whitespace-nowrap text-xs text-muted-foreground"
					},
					cell: ({ row }) => {
						const pack = row.original
						return t.admin.lessonsContentSummaryFormat(
							pack.problemTypes?.length ?? 0,
							countPackExercises(pack)
						)
					}
				}),
				lessonColumnHelper.accessor("version", {
					header: t.admin.lessonsColVersion,
					enableGlobalFilter: false,
					meta: {
						minWidthClass: "min-w-[72px]",
						cellClassName:
							"tabular-nums whitespace-nowrap text-xs font-medium text-muted-foreground"
					},
					cell: ({ row }) => `v${String(row.original.version)}`
				}),
				lessonColumnHelper.display({
					id: "actions",
					header: t.admin.lessonsColActions,
					meta: {
						align: "right",
						minWidthClass: "min-w-[155px]"
					},
					cell: ({ row }) => {
						const pack = row.original
						return (
							<div className="flex items-center justify-end gap-1 whitespace-nowrap">
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="admin-edit-lesson-btn"
									onClick={() => onOpenEditLesson(pack.conceptId)}
								>
									{t.admin.lessonsActionEdit}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="ghost"
									data-slot="admin-preview-lesson-btn"
									aria-label={t.admin.lessonsActionPreview}
									title={t.admin.lessonsActionPreview}
									className="px-1.5"
									onClick={() => onOpenStudentLesson(pack.conceptId)}
								>
									<ExternalLink className="size-3.5" aria-hidden="true" />
								</Button>
								<Button
									type="button"
									size="xs"
									variant="ghost"
									data-slot="admin-delete-lesson-btn"
									aria-label={t.admin.lessonsActionDelete}
									title={t.admin.lessonsActionDelete}
									className="px-1.5 text-muted-foreground hover:text-destructive-border"
									onClick={() => void onDeleteConceptPack(pack.conceptId)}
								>
									<Trash2 className="size-3.5" aria-hidden="true" />
								</Button>
							</div>
						)
					}
				})
			]),
		[
			locale,
			t.admin,
			onOpenEditLesson,
			onOpenStudentLesson,
			onDeleteConceptPack
		]
	)

	const handleOpenCreate = () => {
		onOpenCreateLesson(subjectFilter === "all" ? undefined : subjectFilter)
	}

	const toolbarFilters = (
		<>
			<Select.Root
				value={subjectFilter}
				onValueChange={(nextValue) => {
					if (nextValue !== null) {
						setSubjectFilter(nextValue)
					}
				}}
			>
				<Select.Trigger
					variant="outline"
					data-slot="admin-lessons-subject-filter"
					aria-label={t.admin.lessonsFilterAllSubjects}
					className="h-9 min-w-[148px] text-xs font-medium"
				>
					<Select.Value>
						{subjectFilter === "all"
							? t.admin.lessonsFilterAllSubjects
							: formatSubjectLabel(subjectFilter, locale)}
					</Select.Value>
					<Select.Icon className="size-3.5" />
				</Select.Trigger>
				<Select.Portal>
					<Select.Positioner>
						<Select.Popup>
							<Select.List>
								<Select.Item value="all">
									<Select.ItemText>
										{t.admin.lessonsFilterAllSubjects}
									</Select.ItemText>
									<Select.ItemIndicator>
										<Check aria-hidden="true" className="size-3.5" />
									</Select.ItemIndicator>
								</Select.Item>
								{SELECTABLE_STEM_SUBJECTS.map((subj) => (
									<Select.Item key={subj} value={subj}>
										<Select.ItemText>
											{formatSubjectLabel(subj, locale)}
										</Select.ItemText>
										<Select.ItemIndicator>
											<Check aria-hidden="true" className="size-3.5" />
										</Select.ItemIndicator>
									</Select.Item>
								))}
							</Select.List>
						</Select.Popup>
					</Select.Positioner>
				</Select.Portal>
			</Select.Root>

			<Select.Root
				value={statusFilter}
				onValueChange={(nextValue) => {
					if (nextValue !== null) {
						setStatusFilter(nextValue)
					}
				}}
			>
				<Select.Trigger
					variant="outline"
					data-slot="admin-lessons-status-filter"
					aria-label={t.admin.lessonsFilterAllStatuses}
					className="h-9 min-w-[152px] text-xs font-medium"
				>
					<Select.Value>
						{statusFilter === "all"
							? t.admin.lessonsFilterAllStatuses
							: formatStatusLabel(statusFilter, t.admin)}
					</Select.Value>
					<Select.Icon className="size-3.5" />
				</Select.Trigger>
				<Select.Portal>
					<Select.Positioner>
						<Select.Popup>
							<Select.List>
								<Select.Item value="all">
									<Select.ItemText>
										{t.admin.lessonsFilterAllStatuses}
									</Select.ItemText>
									<Select.ItemIndicator>
										<Check aria-hidden="true" className="size-3.5" />
									</Select.ItemIndicator>
								</Select.Item>
								{STATUS_OPTIONS.map((status) => (
									<Select.Item key={status} value={status}>
										<Select.ItemText>
											{formatStatusLabel(status, t.admin)}
										</Select.ItemText>
										<Select.ItemIndicator>
											<Check aria-hidden="true" className="size-3.5" />
										</Select.ItemIndicator>
									</Select.Item>
								))}
							</Select.List>
						</Select.Popup>
					</Select.Positioner>
				</Select.Portal>
			</Select.Root>
		</>
	)

	const emptyState =
		packs.length === 0 ? (
			<Empty
				variant="plain"
				icon={<BookOpen aria-hidden="true" />}
				title={t.admin.lessonsEmptyTitle}
				description={t.admin.lessonsEmptyDescription}
				actions={
					<Button
						type="button"
						size="sm"
						variant="default"
						onClick={handleOpenCreate}
					>
						<Plus className="size-4" aria-hidden="true" />
						<span>{t.admin.lessonsCreateBtn}</span>
					</Button>
				}
			/>
		) : (
			<Empty
				variant="plain"
				title={t.admin.tableNoResultsTitle}
				description={t.admin.tableNoResultsDescription}
			/>
		)

	return (
		<section
			aria-label={t.admin.lessonsTitle}
			data-slot="admin-lessons-catalog-view"
			className="space-y-6"
		>
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="space-y-1">
					<h1 className="text-2xl font-bold tracking-tight">
						{t.admin.lessonsTitle}
					</h1>
					<p className="text-sm text-muted-foreground">
						{t.admin.lessonsDescription}
					</p>
				</div>

				<Button
					type="button"
					size="sm"
					variant="default"
					data-slot="admin-create-lesson-btn"
					onClick={handleOpenCreate}
				>
					<Plus className="size-4" aria-hidden="true" />
					<span>{t.admin.lessonsCreateBtn}</span>
				</Button>
			</header>

			<DataTable
				data={filteredPacks}
				columns={columns}
				searchable
				toolbarFilters={toolbarFilters}
				minTableWidthClass="min-w-[820px]"
				isLoading={isLoading}
				loadingDataSlot="admin-lessons-loading-skeleton"
				dataSlot="admin-lesson-catalog-list"
				rowDataSlot="admin-lesson-catalog-row"
				getRowId={(pack) => pack.conceptId}
				emptyState={emptyState}
				copy={tableCopy}
			/>
		</section>
	)
}
