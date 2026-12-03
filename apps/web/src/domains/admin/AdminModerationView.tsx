import {
	SUBJECT_VI_LABELS,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	type ThreadWithReplies,
	type UserId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Checkbox,
	Empty,
	Input,
	Skeleton,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableRow
} from "@ahademy/ui"
import { useState } from "react"
import type { ModerationUserAccountEntry } from "../community/atoms"
import { AdminSectionHeader } from "./AdminSectionHeader"
import { AdminTableHeader } from "./AdminTableHeader"

interface ModerationStatusBanner {
	readonly kind: "success" | "error"
	readonly message: string
}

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

function AdminModerationLoadingSkeleton() {
	return (
		<section
			aria-label="Kiểm duyệt & Cấm tài khoản"
			data-slot="admin-moderation-loading-skeleton"
			className="space-y-6"
		>
			<Skeleton className="h-8 w-80" />
			<Skeleton className="h-44 w-full" />
			<Skeleton className="h-52 w-full" />
		</section>
	)
}

function AdminModerationThreadsCard({
	threads,
	onToggleThreadHidden,
	onStatusBanner
}: {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly onToggleThreadHidden: (
		threadId: ThreadId,
		nextHidden: boolean
	) => void | Promise<boolean>
	readonly onStatusBanner: (banner: ModerationStatusBanner) => void
}) {
	return (
		<Card size="sm">
			<CardHeader>
				<CardTitle>
					Kiểm duyệt chủ đề thảo luận cộng đồng ({threads.length} chủ đề)
				</CardTitle>
				<CardDescription>
					Ẩn hoặc khôi phục hiển thị các câu hỏi trên diễn đàn học sinh thông qua{" "}
					<code className="font-mono">UpdateCommunityPostRpc</code>.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{threads.length === 0 ? (
					<Empty
						data-slot="admin-moderation-threads-empty"
						title="Chưa có chủ đề thảo luận nào cần kiểm duyệt"
						description="Các câu hỏi và bình luận mới từ học sinh trên trang Cộng đồng sẽ xuất hiện tại đây."
					/>
				) : (
					<Table>
						<AdminTableHeader
							columns={[
								"Mã bài viết",
								"Tác giả",
								"Tiêu đề & Nội dung",
								"Trạng thái hiển thị",
								"Hành động kiểm duyệt"
							]}
						/>
						<TableBody>
							{threads.map(({ thread }) => (
								<TableRow
									key={thread.threadId}
									data-slot="moderation-thread-row"
								>
									<TableCell className="font-mono text-xs">
										{thread.threadId}
									</TableCell>
									<TableCell className="font-mono text-xs font-semibold">
										{thread.authorId}
									</TableCell>
									<TableCell>
										<div className="space-y-0.5">
											<p className="font-semibold text-foreground">
												{thread.title}
											</p>
											<div
												data-slot="moderation-thread-body-preview"
												className="line-clamp-2 text-xs text-muted-foreground"
											>
												<StemMarkdownRenderer markdown={thread.bodyMarkdown} />
											</div>
										</div>
									</TableCell>
									<TableCell>
										{thread.isHidden ? (
											<Badge
												variant="warning"
												data-slot="thread-hidden-badge"
											>
												Chờ duyệt / Đã ẩn (Kiểm duyệt)
											</Badge>
										) : (
											<Badge variant="success">Hiển thị công khai</Badge>
										)}
									</TableCell>
									<TableCell>
										<Button
											type="button"
											size="xs"
											variant={thread.isHidden ? "default" : "secondary"}
											data-slot="moderate-toggle-post"
											onClick={() => {
												const nextHidden = !thread.isHidden
												runModerationAction(
													onToggleThreadHidden(thread.threadId, nextHidden),
													nextHidden
														? `Đã ẩn bài viết "${thread.title}" khỏi trang Cộng đồng.`
														: `Đã duyệt hiển thị công khai bài viết "${thread.title}".`,
													`RPC UpdateCommunityPost failed or was rejected for "${thread.threadId}".`,
													onStatusBanner
												)
											}}
										>
											{thread.isHidden
												? "Duyệt hiển thị công khai"
												: "Ẩn bài viết (Kiểm duyệt)"}
										</Button>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</CardContent>
		</Card>
	)
}

function AdminModerationUsersCard({
	users,
	targetUserId,
	banReason,
	hideContributions,
	onTargetUserIdChange,
	onBanReasonChange,
	onHideContributionsChange,
	onBanSubmit,
	onBanUser,
	onUnbanUser,
	onStatusBanner
}: {
	readonly users: ReadonlyArray<ModerationUserAccountEntry>
	readonly targetUserId: string
	readonly banReason: string
	readonly hideContributions: boolean
	readonly onTargetUserIdChange: (value: string) => void
	readonly onBanReasonChange: (value: string) => void
	readonly onHideContributionsChange: (checked: boolean) => void
	readonly onBanSubmit: () => void
	readonly onBanUser: (input: {
		readonly userId: string
		readonly banReason: string
		readonly hideUserContributions: boolean
	}) => void | Promise<boolean>
	readonly onUnbanUser: (userId: string) => void | Promise<boolean>
	readonly onStatusBanner: (banner: ModerationStatusBanner) => void
}) {
	return (
		<Card size="sm">
			<CardHeader>
				<CardTitle>Cấm hoặc mở khóa tài khoản người dùng</CardTitle>
				<CardDescription>
					Thực thi <code className="font-mono">BanUserAccountRpc</code> kèm lý do
					khóa và tùy chọn ẩn toàn bộ bài đăng của tài khoản vi phạm.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="grid gap-3 rounded border border-border/80 bg-muted/25 p-3.5 dark:bg-muted/20 sm:grid-cols-3">
					<div className="space-y-1">
						<label
							htmlFor="moderation-ban-user-id"
							className="text-xs font-semibold text-foreground"
						>
							Mã tài khoản (UserId)
						</label>
						<Input
							id="moderation-ban-user-id"
							data-slot="ban-user-id-input"
							placeholder="Ví dụ: student-minh"
							value={targetUserId}
							onChange={(e) => onTargetUserIdChange(e.target.value)}
						/>
					</div>
					<div className="space-y-1 sm:col-span-2">
						<label
							htmlFor="moderation-ban-reason"
							className="text-xs font-semibold text-foreground"
						>
							Lý do cấm tài khoản
						</label>
						<div className="flex flex-wrap items-center gap-2">
							<Input
								id="moderation-ban-reason"
								data-slot="ban-reason-input"
								className="flex-1"
								placeholder="Nhập lý do vi phạm (spam, quảng cáo, ngôn từ không phù hợp...)"
								value={banReason}
								onChange={(e) => onBanReasonChange(e.target.value)}
							/>
							<Button
								type="button"
								size="sm"
								variant="default"
								data-slot="ban-user-submit-button"
								onClick={onBanSubmit}
							>
								Cấm tài khoản
							</Button>
						</div>
						<label className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">
							<Checkbox
								checked={hideContributions}
								onCheckedChange={(checked) =>
									onHideContributionsChange(checked === true)
								}
							/>
							<span>
								Đồng thời ẩn toàn bộ câu hỏi và bình luận của tài khoản này
							</span>
						</label>
					</div>
				</div>

				{users.length === 0 ? (
					<Empty
						data-slot="admin-moderation-users-empty"
						title="Chưa có tài khoản nào trong danh sách khóa"
						description="Nhập mã tài khoản ở biểu mẫu phía trên để thực thi lệnh cấm khi phát hiện vi phạm."
					/>
				) : (
					<Table>
						<AdminTableHeader
							columns={[
								"Tài khoản",
								"Email",
								"Trạng thái",
								"Lý do / Ghi chú",
								"Thao tác"
							]}
						/>
						<TableBody>
							{users.map((user) => (
								<TableRow key={user.userId} data-slot="moderation-user-row">
									<TableCell>
										<div className="font-semibold text-foreground">
											{user.displayName}
										</div>
										<div className="font-mono text-xs text-muted-foreground">
											{user.userId}
										</div>
									</TableCell>
									<TableCell className="text-xs text-muted-foreground">
										{user.email}
									</TableCell>
									<TableCell>
										{user.isBanned ? (
											<Badge variant="destructive" data-slot="user-banned-badge">
												Đã khóa tài khoản
											</Badge>
										) : (
											<Badge variant="success">Đang hoạt động</Badge>
										)}
									</TableCell>
									<TableCell className="text-xs text-muted-foreground">
										{user.banReason ?? "Không có vi phạm"}
									</TableCell>
									<TableCell>
										{user.isBanned ? (
											<Button
												type="button"
												size="xs"
												variant="secondary"
												data-slot="unban-user-button"
												onClick={() => {
													runModerationAction(
														onUnbanUser(user.userId),
														`Đã thực thi RPC UnbanUserAccount để mở khóa "${user.userId}".`,
														`RPC UnbanUserAccount failed or was rejected for "${user.userId}".`,
														onStatusBanner
													)
												}}
											>
												Mở khóa tài khoản
											</Button>
										) : (
											<Button
												type="button"
												size="xs"
												variant="outline"
												data-slot="quick-ban-user-button"
												onClick={() => {
													runModerationAction(
														onBanUser({
															userId: user.userId,
															banReason: "Vi phạm nội quy thảo luận cộng đồng",
															hideUserContributions: true
														}),
														`Đã thực thi RPC BanUserAccount cho tài khoản "${user.userId}".`,
														`RPC BanUserAccount failed or was rejected for "${user.userId}".`,
														onStatusBanner
													)
												}}
											>
												Cấm tài khoản
											</Button>
										)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</CardContent>
		</Card>
	)
}

function TeacherVerificationStatusBadge({
	status
}: {
	readonly status: TeacherVerificationRequestRecord["status"]
}) {
	if (status === "verified") {
		return (
			<Badge variant="success" data-slot="admin-teacher-status-badge">
				Đã cấp tích xanh Giáo viên ✓
			</Badge>
		)
	}
	if (status === "rejected") {
		return (
			<Badge variant="destructive" data-slot="admin-teacher-status-badge">
				Đã từ chối
			</Badge>
		)
	}
	return (
		<Badge variant="warning" data-slot="admin-teacher-status-badge">
			Chờ Admin duyệt
		</Badge>
	)
}

function AdminTeacherVerificationCard({
	requests,
	onReviewTeacherVerification,
	onStatusBanner
}: {
	readonly requests: ReadonlyArray<TeacherVerificationRequestRecord>
	readonly onReviewTeacherVerification?:
		| ((input: {
				readonly targetUserId: UserId
				readonly decision: TeacherVerificationDecision
				readonly reviewNote?: string | undefined
		  }) => void | Promise<boolean>)
		| undefined
	readonly onStatusBanner: (banner: ModerationStatusBanner) => void
}) {
	return (
		<Card size="sm" data-slot="admin-teacher-verification-card">
			<CardHeader>
				<CardTitle>
					Duyệt Xác thực Tài khoản Giáo viên ({requests.length} hồ sơ)
				</CardTitle>
				<CardDescription>
					Xác minh hồ sơ trường THPT, môn giảng dạy và email công vụ qua{" "}
					<code className="font-mono">ReviewTeacherVerificationRpc</code> trước
					khi cấp huy hiệu <strong>Giáo viên Xác thực ✓</strong> và quyền vinh
					danh lời giải trên Cộng đồng.
				</CardDescription>
			</CardHeader>
			<CardContent>
				{requests.length === 0 ? (
					<Empty
						data-slot="admin-teacher-verification-empty"
						title="Chưa có yêu cầu xác thực Giáo viên nào đang chờ duyệt"
						description="Khi giáo viên gửi hồ sơ xác thực tại trang Cài đặt (/settings), yêu cầu sẽ xuất hiện tại đây để Quản trị viên kiểm tra."
					/>
				) : (
					<Table>
						<AdminTableHeader
							columns={[
								"Giáo viên & Email",
								"Trường THPT & Bộ môn",
								"Minh chứng công tác",
								"Trạng thái xác thực",
								"Thao tác của Admin"
							]}
						/>
						<TableBody>
							{requests.map((req) => (
								<TableRow
									key={req.userId}
									data-slot="teacher-verification-row"
								>
									<TableCell>
										<div className="font-semibold text-foreground">
											{req.displayName}
										</div>
										<div className="text-xs text-muted-foreground">
											{req.email}
										</div>
									</TableCell>
									<TableCell className="text-xs">
										<div className="font-semibold text-foreground">
											{req.schoolName}
										</div>
										<div className="text-muted-foreground">
											{req.focusSubjects
												.map((s) => SUBJECT_VI_LABELS[s])
												.join(", ")}
										</div>
									</TableCell>
									<TableCell className="text-xs text-muted-foreground">
										{req.credentialNote}
									</TableCell>
									<TableCell>
										<TeacherVerificationStatusBadge status={req.status} />
									</TableCell>
									<TableCell>
										<div className="flex flex-wrap items-center gap-1.5">
											<Button
												type="button"
												size="xs"
												variant="default"
												data-slot="approve-teacher-verification-btn"
												onClick={() => {
													runModerationAction(
														onReviewTeacherVerification?.({
															targetUserId: req.userId,
															decision: "verified",
															reviewNote:
																"Đã đối chiếu hồ sơ trường THPT và email công vụ."
														}),
														`Đã duyệt cấp huy hiệu Giáo viên Xác thực ✓ cho "${req.displayName}".`,
														`RPC ReviewTeacherVerification failed or was rejected for "${req.userId}".`,
														onStatusBanner
													)
												}}
											>
												Duyệt cấp tích xanh ✓
											</Button>
											<Button
												type="button"
												size="xs"
												variant="outline"
												data-slot="reject-teacher-verification-btn"
												onClick={() => {
													runModerationAction(
														onReviewTeacherVerification?.({
															targetUserId: req.userId,
															decision: "rejected",
															reviewNote:
																"Chưa đủ thông tin xác minh đơn vị công tác."
														}),
														`Đã từ chối yêu cầu xác thực Giáo viên của "${req.displayName}".`,
														`RPC ReviewTeacherVerification failed or was rejected for "${req.userId}".`,
														onStatusBanner
													)
												}}
											>
												Từ chối
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				)}
			</CardContent>
		</Card>
	)
}

export function AdminModerationView({
	threads,
	users,
	teacherVerificationRequests = [],
	isLoading = false,
	onToggleThreadHidden,
	onBanUser,
	onUnbanUser,
	onReviewTeacherVerification
}: {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly users: ReadonlyArray<ModerationUserAccountEntry>
	readonly teacherVerificationRequests?:
		| ReadonlyArray<TeacherVerificationRequestRecord>
		| undefined
	readonly isLoading?: boolean | undefined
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
}) {
	const [targetUserId, setTargetUserId] = useState("")
	const [banReason, setBanReason] = useState("")
	const [hideContributions, setHideContributions] = useState(true)
	const [rpcStatusBanner, setRpcStatusBanner] =
		useState<ModerationStatusBanner | null>(null)

	const handleBanSubmit = () => {
		const trimmedUser = targetUserId.trim()
		const trimmedReason =
			banReason.trim() || "Vi phạm quy tắc thảo luận cộng đồng"
		if (trimmedUser.length === 0) {
			return
		}
		runModerationAction(
			onBanUser({
				userId: trimmedUser,
				banReason: trimmedReason,
				hideUserContributions: hideContributions
			}),
			`Đã thực thi RPC BanUserAccount cho tài khoản "${trimmedUser}".`,
			`RPC BanUserAccount failed or was rejected for "${trimmedUser}".`,
			setRpcStatusBanner,
			() => {
				setTargetUserId("")
				setBanReason("")
			}
		)
	}

	if (isLoading) {
		return <AdminModerationLoadingSkeleton />
	}

	return (
		<section
			aria-label="Kiểm duyệt & Cấm tài khoản"
			data-slot="admin-moderation-view"
			className="space-y-6"
		>
			<AdminSectionHeader
				badges={[
					{ label: "RPC: UpdateCommunityPost", variant: "secondary" },
					{
						label: "RPC: BanUserAccount / UnbanUserAccount",
						variant: "outline"
					}
				]}
				title="Kiểm duyệt nội dung & Quản lý khóa tài khoản"
				description={
					<>
						Ẩn bài viết vi phạm hoặc khóa tài khoản spam. Mọi thao tác được đồng
						bộ trực tiếp qua tuyến <code className="font-mono">/rpc</code> và
						cập nhật tức thì trên trang Cộng đồng (/community).
					</>
				}
			/>

			{rpcStatusBanner !== null ? (
				<div
					role={rpcStatusBanner.kind === "error" ? "alert" : "status"}
					data-slot="moderation-rpc-status"
					className={
						rpcStatusBanner.kind === "error"
							? "rounded border border-destructive/60 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive"
							: "rounded border border-primary-border/60 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground dark:bg-primary/15"
					}
				>
					{rpcStatusBanner.message}
				</div>
			) : null}

			<AdminModerationThreadsCard
				threads={threads}
				onToggleThreadHidden={onToggleThreadHidden}
				onStatusBanner={setRpcStatusBanner}
			/>

			<AdminModerationUsersCard
				users={users}
				targetUserId={targetUserId}
				banReason={banReason}
				hideContributions={hideContributions}
				onTargetUserIdChange={setTargetUserId}
				onBanReasonChange={setBanReason}
				onHideContributionsChange={setHideContributions}
				onBanSubmit={handleBanSubmit}
				onBanUser={onBanUser}
				onUnbanUser={onUnbanUser}
				onStatusBanner={setRpcStatusBanner}
			/>

			<AdminTeacherVerificationCard
				requests={teacherVerificationRequests}
				onReviewTeacherVerification={onReviewTeacherVerification}
				onStatusBanner={setRpcStatusBanner}
			/>
		</section>
	)
}
