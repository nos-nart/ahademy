import {
	formatSubjectLabel,
	type MockExam,
	SELECTABLE_STEM_SUBJECTS,
	type Subject
} from "@ahademy/domain"
import {
	Badge,
	Button,
	createDataTableColumnHelper,
	DataTable,
	type DataTableColumnDef,
	Empty,
	Select,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { Check, FilePlus2 } from "lucide-react"
import { useCallback, useMemo } from "react"
import { AdminExamBuilder } from "../../AdminExamBuilder"
import { useI18n } from "../../i18n"
import type { StoredExamCatalogEntry } from "../exam/atoms"
import { buildAdminDataTableCopy } from "./admin-table-copy"

export interface AdminExamsWorkspaceViewProps {
	readonly activeView: "library" | "editor"
	readonly onChangeView: (view: "library" | "editor") => void
	readonly catalogEntries: ReadonlyArray<StoredExamCatalogEntry>
	readonly activeExamId: string | null
	readonly isCatalogLoading?: boolean | undefined
	readonly exam: MockExam | null
	readonly isExamLoading?: boolean | undefined
	readonly isPublished?: boolean | undefined
	readonly onImportDocxExam: (exam: MockExam) => void
	readonly onPublishExam: (exam: MockExam, imageBytes?: number) => Promise<boolean> | void
	readonly onOpenPublicExam: () => void
	readonly onActivateExam: (exam: MockExam) => void
	readonly onEditExamInBuilder: (exam: MockExam) => void
	readonly onDeleteExam: (examId: string) => void
}

const examCatalogColumnHelper = createDataTableColumnHelper<StoredExamCatalogEntry>()

const SUBJECT_FILTER_ALL = "all" as const
type SubjectFilterValue = typeof SUBJECT_FILTER_ALL | Subject

function isSelectableSubject(value: string): value is Subject {
	return SELECTABLE_STEM_SUBJECTS.some((subject) => subject === value)
}

export function AdminExamsWorkspaceView({
	activeView,
	onChangeView,
	catalogEntries,
	activeExamId,
	isCatalogLoading = false,
	exam,
	isExamLoading = false,
	isPublished = false,
	onImportDocxExam,
	onPublishExam,
	onOpenPublicExam,
	onActivateExam,
	onEditExamInBuilder,
	onDeleteExam
}: AdminExamsWorkspaceViewProps) {
	const { locale, t } = useI18n()
	const subjectFilterAtom = useMemo(() => Atom.make<SubjectFilterValue>(SUBJECT_FILTER_ALL), [])
	const [subjectFilter, setSubjectFilter] = useAtom(subjectFilterAtom)

	const filteredEntries = useMemo(() => {
		if (subjectFilter === SUBJECT_FILTER_ALL) {
			return catalogEntries
		}
		return catalogEntries.filter((entry) => entry.exam.subject === subjectFilter)
	}, [catalogEntries, subjectFilter])

	const tableCopy = useMemo(
		() => buildAdminDataTableCopy(t.admin, t.admin.examsSearchPlaceholder),
		[t.admin]
	)

	const handleSubjectFilterChange = useCallback(
		(nextValue: string | null) => {
			if (nextValue === null || nextValue === SUBJECT_FILTER_ALL) {
				setSubjectFilter(SUBJECT_FILTER_ALL)
				return
			}
			if (isSelectableSubject(nextValue)) {
				setSubjectFilter(nextValue)
			}
		},
		[setSubjectFilter]
	)

	const handleTabChange = useCallback(
		(nextValue: string | number | null) => {
			if (nextValue === "library" || nextValue === "editor") {
				onChangeView(nextValue)
			}
		},
		[onChangeView]
	)

	const handlePublishExam = useCallback(
		(publishedExam: MockExam, compressedImageBytes: number) => {
			void onPublishExam(publishedExam, compressedImageBytes)
		},
		[onPublishExam]
	)

	const columns: ReadonlyArray<DataTableColumnDef<StoredExamCatalogEntry>> = useMemo(
		() =>
			examCatalogColumnHelper.columns([
				examCatalogColumnHelper.accessor((entry) => `${entry.exam.title} ${entry.exam.examId}`, {
					id: "exam",
					header: t.admin.examsColExam,
					enableSorting: true,
					meta: { minWidthClass: "min-w-[260px]" },
					cell: ({ row }) => (
						<div className="min-w-0 space-y-0.5">
							<div className="font-semibold text-foreground">{row.original.exam.title}</div>
							<div className="font-mono text-xs text-muted-foreground">
								{row.original.exam.examId}
							</div>
						</div>
					)
				}),
				examCatalogColumnHelper.accessor(
					(entry) => formatSubjectLabel(entry.exam.subject, locale),
					{
						id: "subject",
						header: t.admin.examsColSubject,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[120px]" },
						cell: ({ row }) => (
							<Badge variant="secondary" className="whitespace-nowrap">
								{formatSubjectLabel(row.original.exam.subject, locale)}
							</Badge>
						)
					}
				),
				examCatalogColumnHelper.accessor((entry) => entry.exam.questions.length, {
					id: "structure",
					header: t.admin.examsColStructure,
					enableSorting: true,
					meta: { minWidthClass: "min-w-[130px]" },
					cell: ({ row }) => (
						<span className="whitespace-nowrap text-sm text-muted-foreground tabular-nums">
							{t.admin.examsStructureSummaryFormat(
								row.original.exam.questions.length,
								row.original.exam.version
							)}
						</span>
					)
				}),
				examCatalogColumnHelper.accessor(
					(entry) =>
						entry.exam.examId === activeExamId
							? t.admin.examsStatusPublic
							: t.admin.examsStatusSaved,
					{
						id: "status",
						header: t.admin.examsColStatus,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[155px]" },
						cell: ({ row }) => {
							const isCurrentPublic = row.original.exam.examId === activeExamId
							return isCurrentPublic ? (
								<Badge variant="success" className="whitespace-nowrap">
									{t.admin.examsStatusPublic}
								</Badge>
							) : (
								<Badge variant="subtle" className="whitespace-nowrap">
									{t.admin.examsStatusSaved}
								</Badge>
							)
						}
					}
				),
				examCatalogColumnHelper.display({
					id: "actions",
					header: t.admin.examsColActions,
					meta: { align: "right", minWidthClass: "min-w-[260px]" },
					cell: ({ row }) => {
						const entry = row.original
						const isCurrentPublic = entry.exam.examId === activeExamId
						return (
							<div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
								<Button
									type="button"
									size="xs"
									variant={isCurrentPublic ? "secondary" : "default"}
									data-slot="storage-activate-exam"
									className="whitespace-nowrap"
									onClick={() => onActivateExam(entry.exam)}
								>
									{isCurrentPublic ? t.admin.examsActionOpenPublic : t.admin.examsActionActivate}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="storage-edit-exam"
									className="whitespace-nowrap"
									onClick={() => onEditExamInBuilder(entry.exam)}
								>
									{t.admin.examsActionEdit}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="storage-delete-exam"
									className="whitespace-nowrap"
									onClick={() => onDeleteExam(entry.exam.examId)}
								>
									{t.admin.examsActionDelete}
								</Button>
							</div>
						)
					}
				})
			]),
		[activeExamId, locale, onActivateExam, onDeleteExam, onEditExamInBuilder, t.admin]
	)

	const subjectFilterLabel =
		subjectFilter === SUBJECT_FILTER_ALL
			? t.admin.lessonsFilterAllSubjects
			: formatSubjectLabel(subjectFilter, locale)

	const toolbarFilters = (
		<Select.Root value={subjectFilter} onValueChange={handleSubjectFilterChange}>
			<Select.Trigger
				variant="outline"
				data-slot="exams-subject-filter"
				aria-label={t.admin.examsColSubject}
				className="h-9 min-w-[160px] text-sm"
			>
				<Select.Value>{subjectFilterLabel}</Select.Value>
				<Select.Icon />
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner>
					<Select.Popup className="elevate">
						<Select.List>
							<Select.Item value={SUBJECT_FILTER_ALL}>
								<Select.ItemText>{t.admin.lessonsFilterAllSubjects}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
							{SELECTABLE_STEM_SUBJECTS.map((subject) => (
								<Select.Item key={subject} value={subject}>
									<Select.ItemText>{formatSubjectLabel(subject, locale)}</Select.ItemText>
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
	)

	const emptyState =
		catalogEntries.length === 0 ? (
			<Empty
				variant="plain"
				data-slot="admin-storage-empty"
				title={t.admin.examsEmptyTitle}
				description={t.admin.examsEmptyDescription}
				actions={
					<Button type="button" size="sm" onClick={() => onChangeView("editor")}>
						{t.admin.examsEmptyCta}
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
			aria-label={t.admin.examsTitle}
			data-slot="admin-exams-workspace"
			className="min-w-0 space-y-6"
		>
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="min-w-0 space-y-1">
					<h1 className="text-2xl font-bold tracking-tight text-foreground">
						{t.admin.examsTitle}
					</h1>
					<p className="text-sm text-muted-foreground">{t.admin.examsDescription}</p>
				</div>
				{activeView === "library" ? (
					<Button
						type="button"
						size="sm"
						data-slot="exams-new-button"
						className="shrink-0 gap-1.5"
						onClick={() => onChangeView("editor")}
					>
						<FilePlus2 aria-hidden="true" className="size-4" />
						<span>{t.admin.examsNewBtn}</span>
					</Button>
				) : null}
			</header>

			<Tabs value={activeView} onValueChange={handleTabChange}>
				<TabsList>
					<TabsTrigger
						value="library"
						data-slot="admin-exams-tab-library"
						className="flex-none gap-2 px-4"
					>
						<span>{t.admin.examsTabLibrary}</span>
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{catalogEntries.length}
						</span>
					</TabsTrigger>
					<TabsTrigger value="editor" data-slot="admin-exams-tab-editor" className="flex-none px-4">
						{t.admin.examsTabEditor}
					</TabsTrigger>
				</TabsList>

				<TabsContent value="library" className="pt-5">
					<div data-slot="admin-storage-view" className="min-w-0">
						<DataTable
							data={filteredEntries}
							columns={columns}
							searchable
							toolbarFilters={toolbarFilters}
							minTableWidthClass="min-w-[780px]"
							isLoading={isCatalogLoading}
							loadingDataSlot="admin-storage-loading-skeleton"
							rowDataSlot="storage-catalog-row"
							getRowId={(entry) => entry.exam.examId}
							emptyState={emptyState}
							copy={tableCopy}
						/>
					</div>
				</TabsContent>

				<TabsContent value="editor" className="pt-5">
					<AdminExamBuilder
						embedded
						exam={exam}
						catalogEntries={catalogEntries}
						isLoading={isExamLoading}
						isPublished={isPublished}
						onImportDocxExam={onImportDocxExam}
						onPublishExam={handlePublishExam}
						onOpenPublicExam={onOpenPublicExam}
					/>
				</TabsContent>
			</Tabs>
		</section>
	)
}
