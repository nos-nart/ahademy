import {
	formatSubjectLabel,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	type ThreadWithReplies,
	type UserId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Checkbox,
	createDataTableColumnHelper,
	DataTable,
	type DataTableColumnDef,
	Empty,
	Input,
	Select,
	Skeleton,
	StemMarkdownRenderer,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { Check, X } from "lucide-react"
import { useCallback, useId, useMemo } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import type { ModerationUserAccountEntry } from "../community/atoms"
import { AdminSectionHeader } from "./AdminSectionHeader"
import { buildAdminDataTableCopy } from "./admin-table-copy"

export type AdminModerationTab = "threads" | "users" | "teachers"

export interface AdminModerationViewProps {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly users: ReadonlyArray<ModerationUserAccountEntry>
	readonly teacherVerificationRequests?: ReadonlyArray<TeacherVerificationRequestRecord> | undefined
	readonly isLoading?: boolean | undefined
	readonly defaultTab?: AdminModerationTab | undefined
	readonly onToggleThreadHidden: (
		threadId: ThreadId,
		nextHidden: boolean
	) => void | Promise<boolean>
	readonly onBanUser: (input: {
		readonly userId: string
		readonly banReason: string
		readonly hideUserContributions: boolean
	}) => void | Promise<boolean>
	readonly onUnbanUser: (userId: string) => void | Promise<boolean>
	readonly onReviewTeacherVerification?:
		| ((input: {
				readonly targetUserId: UserId
				readonly decision: TeacherVerificationDecision
				readonly reviewNote?: string | undefined
		  }) => void | Promise<boolean>)
		| undefined
}

interface ModerationStatusBanner {
	readonly kind: "success" | "error"
	readonly message: string
}

interface BanUserFormState {
	readonly userId: string
	readonly reason: string
	readonly hideContributions: boolean
}

type ThreadStatusFilter = "all" | "hidden" | "visible"
type TeacherStatusFilter = "all" | "pending" | "verified" | "rejected"

const threadColumnHelper = createDataTableColumnHelper<ThreadWithReplies>()
const userColumnHelper = createDataTableColumnHelper<ModerationUserAccountEntry>()
const teacherColumnHelper = createDataTableColumnHelper<TeacherVerificationRequestRecord>()

function runModerationAction(
	actionResult: void | Promise<boolean>,
	successMessage: string,
	failureMessage: string,
	onStatusBanner: (banner: ModerationStatusBanner) => void,
	onSucceeded?: () => void
): void {
	void Promise.resolve(actionResult).then(
		(ok) => {
			if (ok === false) {
				onStatusBanner({ kind: "error", message: failureMessage })
				return
			}
			onSucceeded?.()
			onStatusBanner({ kind: "success", message: successMessage })
		},
		() => {
			onStatusBanner({ kind: "error", message: failureMessage })
		}
	)
}

function AdminModerationLoadingSkeleton({ ariaLabel }: { readonly ariaLabel: string }) {
	return (
		<section
			aria-label={ariaLabel}
			data-slot="admin-moderation-loading-skeleton"
			className="space-y-6"
		>
			<Skeleton className="h-8 w-80" />
			<Skeleton className="h-10 w-full" />
			<Skeleton className="h-56 w-full" />
		</section>
	)
}

function TeacherVerificationStatusBadge({
	status,
	adminCopy
}: {
	readonly status: TeacherVerificationRequestRecord["status"]
	readonly adminCopy: I18nMessages["admin"]
}) {
	if (status === "verified") {
		return (
			<Badge variant="success" data-slot="admin-teacher-status-badge" className="whitespace-nowrap">
				{adminCopy.moderationTeacherVerified}
			</Badge>
		)
	}
	if (status === "rejected") {
		return (
			<Badge
				variant="destructive"
				data-slot="admin-teacher-status-badge"
				className="whitespace-nowrap"
			>
				{adminCopy.moderationTeacherRejected}
			</Badge>
		)
	}
	return (
		<Badge variant="warning" data-slot="admin-teacher-status-badge" className="whitespace-nowrap">
			{adminCopy.moderationTeacherPending}
		</Badge>
	)
}

function AdminModerationThreadsPanel({
	threads,
	adminCopy,
	onToggleThreadHidden,
	onStatusBanner
}: {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly adminCopy: I18nMessages["admin"]
	readonly onToggleThreadHidden: AdminModerationViewProps["onToggleThreadHidden"]
	readonly onStatusBanner: (banner: ModerationStatusBanner) => void
}) {
	const statusFilterAtom = useMemo(() => Atom.make<ThreadStatusFilter>("all"), [])
	const [statusFilter, setStatusFilter] = useAtom(statusFilterAtom)

	const filteredThreads = useMemo(() => {
		if (statusFilter === "all") {
			return threads
		}
		return threads.filter(({ thread }) =>
			statusFilter === "hidden" ? thread.isHidden : !thread.isHidden
		)
	}, [statusFilter, threads])

	const tableCopy = useMemo(
		() => buildAdminDataTableCopy(adminCopy, adminCopy.moderationSearchThreads),
		[adminCopy]
	)

	const handleStatusFilterChange = useCallback(
		(nextValue: string | null) => {
			if (nextValue === "all" || nextValue === "hidden" || nextValue === "visible") {
				setStatusFilter(nextValue)
			}
		},
		[setStatusFilter]
	)

	const columns: ReadonlyArray<DataTableColumnDef<ThreadWithReplies>> = useMemo(
		() =>
			threadColumnHelper.columns([
				threadColumnHelper.accessor(
					({ thread }) => `${thread.title} ${thread.threadId} ${thread.bodyMarkdown}`,
					{
						id: "post",
						header: adminCopy.moderationColPost,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[300px]" },
						cell: ({ row }) => {
							const { thread } = row.original
							return (
								<div className="min-w-0 space-y-1">
									<div className="font-semibold text-foreground">{thread.title}</div>
									<div
										data-slot="moderation-thread-body-preview"
										className="line-clamp-2 text-xs text-muted-foreground"
									>
										<StemMarkdownRenderer markdown={thread.bodyMarkdown} />
									</div>
									<div className="font-mono text-xs text-muted-foreground">{thread.threadId}</div>
								</div>
							)
						}
					}
				),
				threadColumnHelper.accessor(({ thread }) => thread.authorId, {
					id: "author",
					header: adminCopy.moderationColAuthor,
					enableSorting: true,
					meta: { minWidthClass: "min-w-[150px]" },
					cell: ({ row }) => (
						<span className="font-mono text-xs font-medium whitespace-nowrap text-foreground">
							{row.original.thread.authorId}
						</span>
					)
				}),
				threadColumnHelper.accessor(
					({ thread }) =>
						thread.isHidden ? adminCopy.moderationThreadHidden : adminCopy.moderationThreadVisible,
					{
						id: "status",
						header: adminCopy.moderationColStatus,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[150px]" },
						cell: ({ row }) =>
							row.original.thread.isHidden ? (
								<Badge
									variant="warning"
									data-slot="thread-hidden-badge"
									className="whitespace-nowrap"
								>
									{adminCopy.moderationThreadHidden}
								</Badge>
							) : (
								<Badge variant="success" className="whitespace-nowrap">
									{adminCopy.moderationThreadVisible}
								</Badge>
							)
					}
				),
				threadColumnHelper.display({
					id: "actions",
					header: adminCopy.moderationColActions,
					meta: { align: "right", minWidthClass: "min-w-[190px]" },
					cell: ({ row }) => {
						const { thread } = row.original
						return (
							<div className="flex items-center justify-end whitespace-nowrap">
								<Button
									type="button"
									size="xs"
									variant={thread.isHidden ? "default" : "secondary"}
									data-slot="moderate-toggle-post"
									className="whitespace-nowrap"
									onClick={() => {
										const nextHidden = !thread.isHidden
										runModerationAction(
											onToggleThreadHidden(thread.threadId, nextHidden),
											nextHidden
												? adminCopy.moderationStatusThreadHiddenFormat(thread.threadId)
												: adminCopy.moderationStatusThreadApprovedFormat(thread.threadId),
											adminCopy.moderationStatusFailed,
											onStatusBanner
										)
									}}
								>
									{thread.isHidden
										? adminCopy.moderationThreadApproveBtn
										: adminCopy.moderationThreadHideBtn}
								</Button>
							</div>
						)
					}
				})
			]),
		[adminCopy, onStatusBanner, onToggleThreadHidden]
	)

	const statusFilterLabel =
		statusFilter === "hidden"
			? adminCopy.moderationThreadHidden
			: statusFilter === "visible"
				? adminCopy.moderationThreadVisible
				: adminCopy.lessonsFilterAllStatuses

	const toolbarFilters = (
		<Select.Root value={statusFilter} onValueChange={handleStatusFilterChange}>
			<Select.Trigger
				variant="outline"
				data-slot="moderation-thread-status-filter"
				aria-label={adminCopy.moderationColStatus}
				className="h-9 min-w-[175px] text-sm"
			>
				<Select.Value>{statusFilterLabel}</Select.Value>
				<Select.Icon />
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner>
					<Select.Popup className="elevate">
						<Select.List>
							<Select.Item value="all">
								<Select.ItemText>{adminCopy.lessonsFilterAllStatuses}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
							<Select.Item value="hidden">
								<Select.ItemText>{adminCopy.moderationThreadHidden}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
							<Select.Item value="visible">
								<Select.ItemText>{adminCopy.moderationThreadVisible}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	)

	const emptyState =
		threads.length === 0 ? (
			<Empty
				variant="plain"
				data-slot="admin-moderation-threads-empty"
				title={adminCopy.moderationThreadsEmptyTitle}
				description={adminCopy.moderationThreadsEmptyDesc}
			/>
		) : (
			<Empty
				variant="plain"
				title={adminCopy.tableNoResultsTitle}
				description={adminCopy.tableNoResultsDescription}
			/>
		)

	return (
		<DataTable
			data={filteredThreads}
			columns={columns}
			searchable
			toolbarFilters={toolbarFilters}
			minTableWidthClass="min-w-[820px]"
			rowDataSlot="moderation-thread-row"
			getRowId={(item) => item.thread.threadId}
			emptyState={emptyState}
			copy={tableCopy}
		/>
	)
}

function AdminModerationUsersPanel({
	users,
	adminCopy,
	banForm,
	onUpdateBanForm,
	onBanSubmit,
	onBanUser,
	onUnbanUser,
	onStatusBanner
}: {
	readonly users: ReadonlyArray<ModerationUserAccountEntry>
	readonly adminCopy: I18nMessages["admin"]
	readonly banForm: BanUserFormState
	readonly onUpdateBanForm: (updater: (prev: BanUserFormState) => BanUserFormState) => void
	readonly onBanSubmit: () => void
	readonly onBanUser: AdminModerationViewProps["onBanUser"]
	readonly onUnbanUser: AdminModerationViewProps["onUnbanUser"]
	readonly onStatusBanner: (banner: ModerationStatusBanner) => void
}) {
	const banUserIdInputId = useId()
	const banReasonInputId = useId()
	const hidePostsCheckboxId = useId()
	const hidePostsLabelId = useId()

	const tableCopy = useMemo(
		() => buildAdminDataTableCopy(adminCopy, adminCopy.moderationSearchUsers),
		[adminCopy]
	)

	const columns: ReadonlyArray<DataTableColumnDef<ModerationUserAccountEntry>> = useMemo(
		() =>
			userColumnHelper.columns([
				userColumnHelper.accessor((user) => `${user.displayName} ${user.userId}`, {
					id: "account",
					header: adminCopy.moderationColAccount,
					enableSorting: true,
					meta: { minWidthClass: "min-w-[200px]" },
					cell: ({ row }) => (
						<div className="min-w-0 space-y-0.5">
							<div className="font-semibold text-foreground">{row.original.displayName}</div>
							<div className="font-mono text-xs text-muted-foreground">{row.original.userId}</div>
						</div>
					)
				}),
				userColumnHelper.accessor("email", {
					id: "email",
					header: adminCopy.moderationColEmail,
					enableSorting: true,
					meta: { minWidthClass: "min-w-[180px]" },
					cell: ({ row }) => (
						<span className="text-xs text-muted-foreground">{row.original.email}</span>
					)
				}),
				userColumnHelper.accessor(
					(user) =>
						user.isBanned ? adminCopy.moderationUserBanned : adminCopy.moderationUserActive,
					{
						id: "status",
						header: adminCopy.moderationColStatus,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[130px]" },
						cell: ({ row }) =>
							row.original.isBanned ? (
								<Badge
									variant="destructive"
									data-slot="user-banned-badge"
									className="whitespace-nowrap"
								>
									{adminCopy.moderationUserBanned}
								</Badge>
							) : (
								<Badge variant="success" className="whitespace-nowrap">
									{adminCopy.moderationUserActive}
								</Badge>
							)
					}
				),
				userColumnHelper.accessor((user) => user.banReason ?? "", {
					id: "reason",
					header: adminCopy.moderationColReason,
					enableSorting: false,
					meta: { minWidthClass: "min-w-[200px]" },
					cell: ({ row }) => (
						<span className="text-xs text-muted-foreground">{row.original.banReason ?? "-"}</span>
					)
				}),
				userColumnHelper.display({
					id: "actions",
					header: adminCopy.moderationColActions,
					meta: { align: "right", minWidthClass: "min-w-[150px]" },
					cell: ({ row }) => {
						const user = row.original
						return (
							<div className="flex items-center justify-end whitespace-nowrap">
								{user.isBanned ? (
									<Button
										type="button"
										size="xs"
										variant="secondary"
										data-slot="unban-user-button"
										className="whitespace-nowrap"
										onClick={() => {
											runModerationAction(
												onUnbanUser(user.userId),
												adminCopy.moderationStatusUserUnbannedFormat(user.userId),
												adminCopy.moderationStatusFailed,
												onStatusBanner
											)
										}}
									>
										{adminCopy.moderationUnbanBtn}
									</Button>
								) : (
									<Button
										type="button"
										size="xs"
										variant="outline"
										data-slot="quick-ban-user-button"
										className="whitespace-nowrap"
										onClick={() => {
											runModerationAction(
												onBanUser({
													userId: user.userId,
													banReason: adminCopy.moderationDefaultBanReason,
													hideUserContributions: true
												}),
												adminCopy.moderationStatusUserBannedFormat(user.userId),
												adminCopy.moderationStatusFailed,
												onStatusBanner
											)
										}}
									>
										{adminCopy.moderationBanSubmitBtn}
									</Button>
								)}
							</div>
						)
					}
				})
			]),
		[adminCopy, onBanUser, onStatusBanner, onUnbanUser]
	)

	return (
		<div className="space-y-4">
			<div data-slot="moderation-ban-bar" className="rounded border border-border/80 bg-card p-4">
				<div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto] sm:items-end">
					<div className="space-y-1.5">
						<label
							htmlFor={banUserIdInputId}
							className="block text-xs font-semibold text-foreground"
						>
							{adminCopy.moderationBanUserIdLabel}
						</label>
						<Input
							id={banUserIdInputId}
							variant="outline"
							data-slot="ban-user-id-input"
							className="h-9"
							placeholder={adminCopy.moderationBanUserIdPlaceholder}
							value={banForm.userId}
							onChange={(event) =>
								onUpdateBanForm((prev) => ({
									...prev,
									userId: event.target.value
								}))
							}
						/>
					</div>
					<div className="space-y-1.5">
						<label
							htmlFor={banReasonInputId}
							className="block text-xs font-semibold text-foreground"
						>
							{adminCopy.moderationBanReasonLabel}
						</label>
						<Input
							id={banReasonInputId}
							variant="outline"
							data-slot="ban-reason-input"
							className="h-9"
							placeholder={adminCopy.moderationBanReasonPlaceholder}
							value={banForm.reason}
							onChange={(event) =>
								onUpdateBanForm((prev) => ({
									...prev,
									reason: event.target.value
								}))
							}
						/>
					</div>
					<div>
						<Button
							type="button"
							size="md"
							variant="default"
							data-slot="ban-user-submit-button"
							className="h-9 w-full whitespace-nowrap px-4 sm:w-auto"
							onClick={onBanSubmit}
						>
							{adminCopy.moderationBanSubmitBtn}
						</Button>
					</div>
				</div>

				<div className="mt-3 flex items-center gap-2">
					<Checkbox
						id={hidePostsCheckboxId}
						aria-labelledby={hidePostsLabelId}
						checked={banForm.hideContributions}
						onCheckedChange={(checked) =>
							onUpdateBanForm((prev) => ({
								...prev,
								hideContributions: checked === true
							}))
						}
					/>
					<label
						id={hidePostsLabelId}
						htmlFor={hidePostsCheckboxId}
						className="cursor-pointer select-none text-xs text-muted-foreground"
					>
						{adminCopy.moderationBanHidePostsLabel}
					</label>
				</div>
			</div>

			<DataTable
				data={users}
				columns={columns}
				searchable
				minTableWidthClass="min-w-[760px]"
				rowDataSlot="moderation-user-row"
				getRowId={(user) => user.userId}
				emptyState={
					<Empty
						variant="plain"
						data-slot="admin-moderation-users-empty"
						title={adminCopy.moderationUsersEmptyTitle}
						description={adminCopy.moderationUsersEmptyDesc}
					/>
				}
				copy={tableCopy}
			/>
		</div>
	)
}

function AdminModerationTeachersPanel({
	requests,
	locale,
	adminCopy,
	onReviewTeacherVerification,
	onStatusBanner
}: {
	readonly requests: ReadonlyArray<TeacherVerificationRequestRecord>
	readonly locale: AhademyLocale
	readonly adminCopy: I18nMessages["admin"]
	readonly onReviewTeacherVerification: AdminModerationViewProps["onReviewTeacherVerification"]
	readonly onStatusBanner: (banner: ModerationStatusBanner) => void
}) {
	const statusFilterAtom = useMemo(() => Atom.make<TeacherStatusFilter>("all"), [])
	const [statusFilter, setStatusFilter] = useAtom(statusFilterAtom)

	const filteredRequests = useMemo(() => {
		if (statusFilter === "all") {
			return requests
		}
		return requests.filter((req) => req.status === statusFilter)
	}, [requests, statusFilter])

	const tableCopy = useMemo(
		() => buildAdminDataTableCopy(adminCopy, adminCopy.moderationSearchTeachers),
		[adminCopy]
	)

	const handleStatusFilterChange = useCallback(
		(nextValue: string | null) => {
			if (
				nextValue === "all" ||
				nextValue === "pending" ||
				nextValue === "verified" ||
				nextValue === "rejected"
			) {
				setStatusFilter(nextValue)
			}
		},
		[setStatusFilter]
	)

	const columns: ReadonlyArray<DataTableColumnDef<TeacherVerificationRequestRecord>> = useMemo(
		() =>
			teacherColumnHelper.columns([
				teacherColumnHelper.accessor((req) => `${req.displayName} ${req.email}`, {
					id: "teacher",
					header: adminCopy.moderationColTeacher,
					enableSorting: true,
					meta: { minWidthClass: "min-w-[200px]" },
					cell: ({ row }) => (
						<div className="min-w-0 space-y-0.5">
							<div className="font-semibold text-foreground">{row.original.displayName}</div>
							<div className="text-xs text-muted-foreground">{row.original.email}</div>
						</div>
					)
				}),
				teacherColumnHelper.accessor(
					(req) =>
						`${req.schoolName} ${req.focusSubjects
							.map((subject) => formatSubjectLabel(subject, locale))
							.join(", ")}`,
					{
						id: "schoolSubject",
						header: adminCopy.moderationColSchoolSubject,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[200px]" },
						cell: ({ row }) => (
							<div className="min-w-0 space-y-0.5 text-xs">
								<div className="font-semibold text-foreground">{row.original.schoolName}</div>
								<div className="text-muted-foreground">
									{row.original.focusSubjects
										.map((subject) => formatSubjectLabel(subject, locale))
										.join(", ")}
								</div>
							</div>
						)
					}
				),
				teacherColumnHelper.accessor("credentialNote", {
					id: "evidence",
					header: adminCopy.moderationColEvidence,
					enableSorting: false,
					meta: { minWidthClass: "min-w-[180px]" },
					cell: ({ row }) => (
						<span className="text-xs text-muted-foreground">{row.original.credentialNote}</span>
					)
				}),
				teacherColumnHelper.accessor(
					(req) =>
						req.status === "verified"
							? adminCopy.moderationTeacherVerified
							: req.status === "rejected"
								? adminCopy.moderationTeacherRejected
								: adminCopy.moderationTeacherPending,
					{
						id: "status",
						header: adminCopy.moderationColStatus,
						enableSorting: true,
						meta: { minWidthClass: "min-w-[130px]" },
						cell: ({ row }) => (
							<TeacherVerificationStatusBadge status={row.original.status} adminCopy={adminCopy} />
						)
					}
				),
				teacherColumnHelper.display({
					id: "actions",
					header: adminCopy.moderationColActions,
					meta: { align: "right", minWidthClass: "min-w-[200px]" },
					cell: ({ row }) => {
						const req = row.original
						const isReviewDisabled = onReviewTeacherVerification === undefined
						return (
							<div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
								<Button
									type="button"
									size="xs"
									variant="default"
									data-slot="approve-teacher-verification-btn"
									className="whitespace-nowrap"
									disabled={isReviewDisabled}
									onClick={() => {
										if (onReviewTeacherVerification === undefined) {
											return
										}
										runModerationAction(
											onReviewTeacherVerification({
												targetUserId: req.userId,
												decision: "verified",
												reviewNote: adminCopy.moderationDefaultApproveNote
											}),
											adminCopy.moderationStatusTeacherApprovedFormat(req.displayName),
											adminCopy.moderationStatusFailed,
											onStatusBanner
										)
									}}
								>
									{adminCopy.moderationTeacherApproveBtn}
								</Button>
								<Button
									type="button"
									size="xs"
									variant="outline"
									data-slot="reject-teacher-verification-btn"
									className="whitespace-nowrap"
									disabled={isReviewDisabled}
									onClick={() => {
										if (onReviewTeacherVerification === undefined) {
											return
										}
										runModerationAction(
											onReviewTeacherVerification({
												targetUserId: req.userId,
												decision: "rejected",
												reviewNote: adminCopy.moderationDefaultRejectNote
											}),
											adminCopy.moderationStatusTeacherRejectedFormat(req.displayName),
											adminCopy.moderationStatusFailed,
											onStatusBanner
										)
									}}
								>
									{adminCopy.moderationTeacherRejectBtn}
								</Button>
							</div>
						)
					}
				})
			]),
		[adminCopy, locale, onReviewTeacherVerification, onStatusBanner]
	)

	const statusFilterLabel =
		statusFilter === "pending"
			? adminCopy.moderationTeacherPending
			: statusFilter === "verified"
				? adminCopy.moderationTeacherVerified
				: statusFilter === "rejected"
					? adminCopy.moderationTeacherRejected
					: adminCopy.lessonsFilterAllStatuses

	const toolbarFilters = (
		<Select.Root value={statusFilter} onValueChange={handleStatusFilterChange}>
			<Select.Trigger
				variant="outline"
				data-slot="moderation-teacher-status-filter"
				aria-label={adminCopy.moderationColStatus}
				className="h-9 min-w-[175px] text-sm"
			>
				<Select.Value>{statusFilterLabel}</Select.Value>
				<Select.Icon />
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner>
					<Select.Popup className="elevate">
						<Select.List>
							<Select.Item value="all">
								<Select.ItemText>{adminCopy.lessonsFilterAllStatuses}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
							<Select.Item value="pending">
								<Select.ItemText>{adminCopy.moderationTeacherPending}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
							<Select.Item value="verified">
								<Select.ItemText>{adminCopy.moderationTeacherVerified}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
							<Select.Item value="rejected">
								<Select.ItemText>{adminCopy.moderationTeacherRejected}</Select.ItemText>
								<Select.ItemIndicator>
									<Check aria-hidden="true" className="size-3.5" />
								</Select.ItemIndicator>
							</Select.Item>
						</Select.List>
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	)

	const emptyState =
		requests.length === 0 ? (
			<Empty
				variant="plain"
				data-slot="admin-moderation-teachers-empty"
				title={adminCopy.moderationTeachersEmptyTitle}
				description={adminCopy.moderationTeachersEmptyDesc}
			/>
		) : (
			<Empty
				variant="plain"
				title={adminCopy.tableNoResultsTitle}
				description={adminCopy.tableNoResultsDescription}
			/>
		)

	return (
		<div data-slot="admin-teacher-verification-card" className="min-w-0">
			<DataTable
				data={filteredRequests}
				columns={columns}
				searchable
				toolbarFilters={toolbarFilters}
				minTableWidthClass="min-w-[840px]"
				rowDataSlot="teacher-verification-row"
				getRowId={(req) => req.userId}
				emptyState={emptyState}
				copy={tableCopy}
			/>
		</div>
	)
}

export function AdminModerationView({
	threads,
	users,
	teacherVerificationRequests = [],
	isLoading = false,
	defaultTab = "threads",
	onToggleThreadHidden,
	onBanUser,
	onUnbanUser,
	onReviewTeacherVerification
}: AdminModerationViewProps) {
	const { locale, t } = useI18n()

	const activeTabAtom = useMemo(() => Atom.make<AdminModerationTab>(defaultTab), [])
	const banFormAtom = useMemo(
		() =>
			Atom.make<BanUserFormState>({
				userId: "",
				reason: "",
				hideContributions: true
			}),
		[]
	)
	const statusBannerAtom = useMemo(() => Atom.make<ModerationStatusBanner | null>(null), [])

	const [activeTab, setActiveTab] = useAtom(activeTabAtom)
	const [banForm, setBanForm] = useAtom(banFormAtom)
	const [statusBanner, setStatusBanner] = useAtom(statusBannerAtom)

	const handleTabChange = useCallback(
		(nextValue: string | number | null) => {
			if (nextValue === "threads" || nextValue === "users" || nextValue === "teachers") {
				setActiveTab(nextValue)
			}
		},
		[setActiveTab]
	)

	const handleBanSubmit = useCallback(() => {
		const trimmedUser = banForm.userId.trim()
		const trimmedReason = banForm.reason.trim() || t.admin.moderationDefaultBanReason
		if (trimmedUser.length === 0) {
			return
		}
		runModerationAction(
			onBanUser({
				userId: trimmedUser,
				banReason: trimmedReason,
				hideUserContributions: banForm.hideContributions
			}),
			t.admin.moderationStatusUserBannedFormat(trimmedUser),
			t.admin.moderationStatusFailed,
			setStatusBanner,
			() => {
				setBanForm((prev) => ({
					...prev,
					userId: "",
					reason: ""
				}))
			}
		)
	}, [banForm, onBanUser, setBanForm, setStatusBanner, t.admin])

	if (isLoading) {
		return <AdminModerationLoadingSkeleton ariaLabel={t.admin.moderationTitle} />
	}

	return (
		<section
			aria-label={t.admin.moderationTitle}
			data-slot="admin-moderation-view"
			className="min-w-0 space-y-6"
		>
			<AdminSectionHeader
				title={t.admin.moderationTitle}
				description={t.admin.moderationDescription}
			/>

			{statusBanner !== null ? (
				<div
					role={statusBanner.kind === "error" ? "alert" : "status"}
					data-slot="moderation-rpc-status"
					className={
						statusBanner.kind === "error"
							? "flex items-center justify-between gap-3 rounded border border-destructive/60 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive"
							: "flex items-center justify-between gap-3 rounded border border-primary-border/60 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground dark:bg-primary/15"
					}
				>
					<span>{statusBanner.message}</span>
					<button
						type="button"
						aria-label={t.byok.dialogCloseLabel}
						onClick={() => setStatusBanner(null)}
						className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-current/70 transition-colors duration-150 ease-out hover:bg-background/50 hover:text-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<X aria-hidden="true" className="size-3.5" />
					</button>
				</div>
			) : null}

			<Tabs value={activeTab} onValueChange={handleTabChange}>
				<TabsList>
					<TabsTrigger
						value="threads"
						data-slot="moderation-tab-threads"
						className="flex-none gap-2 px-4"
					>
						<span>{t.admin.moderationTabThreads}</span>
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{threads.length}
						</span>
					</TabsTrigger>
					<TabsTrigger
						value="users"
						data-slot="moderation-tab-users"
						className="flex-none gap-2 px-4"
					>
						<span>{t.admin.moderationTabUsers}</span>
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{users.length}
						</span>
					</TabsTrigger>
					<TabsTrigger
						value="teachers"
						data-slot="moderation-tab-teachers"
						className="flex-none gap-2 px-4"
					>
						<span>{t.admin.moderationTabTeachers}</span>
						<span className="text-xs font-medium text-muted-foreground tabular-nums">
							{teacherVerificationRequests.length}
						</span>
					</TabsTrigger>
				</TabsList>

				<TabsContent value="threads" keepMounted className="pt-5">
					<AdminModerationThreadsPanel
						threads={threads}
						adminCopy={t.admin}
						onToggleThreadHidden={onToggleThreadHidden}
						onStatusBanner={setStatusBanner}
					/>
				</TabsContent>

				<TabsContent value="users" keepMounted className="pt-5">
					<AdminModerationUsersPanel
						users={users}
						adminCopy={t.admin}
						banForm={banForm}
						onUpdateBanForm={setBanForm}
						onBanSubmit={handleBanSubmit}
						onBanUser={onBanUser}
						onUnbanUser={onUnbanUser}
						onStatusBanner={setStatusBanner}
					/>
				</TabsContent>

				<TabsContent value="teachers" keepMounted className="pt-5">
					<AdminModerationTeachersPanel
						requests={teacherVerificationRequests}
						locale={locale}
						adminCopy={t.admin}
						onReviewTeacherVerification={onReviewTeacherVerification}
						onStatusBanner={setStatusBanner}
					/>
				</TabsContent>
			</Tabs>
		</section>
	)
}
