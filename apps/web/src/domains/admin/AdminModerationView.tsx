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
	TableHead,
	TableHeader,
	TableRow
} from "@ahademy/ui"
import { useState } from "react"
import type { ModerationUserAccountEntry } from "../community/atoms"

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
	) => void
	readonly onBanUser: (input: {
		readonly userId: string
		readonly banReason: string
		readonly hideUserContributions: boolean
	}) => void
	readonly onUnbanUser: (userId: string) => void
	readonly onReviewTeacherVerification?:
		| ((input: {
				readonly targetUserId: UserId
				readonly decision: TeacherVerificationDecision
				readonly reviewNote?: string | undefined
		  }) => void)
		| undefined
}) {
	const [targetUserId, setTargetUserId] = useState("")
	const [banReason, setBanReason] = useState("")
	const [hideContributions, setHideContributions] = useState(true)
	const [rpcStatusBanner, setRpcStatusBanner] = useState<string | null>(null)

	const handleBanSubmit = () => {
		const trimmedUser = targetUserId.trim()
		const trimmedReason =
			banReason.trim() || "Vi phạm quy tắc thảo luận cộng đồng"
		if (trimmedUser.length === 0) {
			return
		}
		onBanUser({
			userId: trimmedUser,
			banReason: trimmedReason,
			hideUserContributions: hideContributions
		})
		setRpcStatusBanner(
			`Đã thực thi RPC BanUserAccount cho tài khoản "${trimmedUser}".`
		)
		setTargetUserId("")
		setBanReason("")
	}

	if (isLoading) {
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

	return (
		<section
			aria-label="Kiểm duyệt & Cấm tài khoản"
			data-slot="admin-moderation-view"
			className="space-y-6"
		>
			<header className="space-y-1">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">RPC: UpdateCommunityPost</Badge>
					<Badge variant="outline">
						RPC: BanUserAccount / UnbanUserAccount
					</Badge>
				</div>
				<h1 className="text-2xl font-bold tracking-tight">
					Kiểm duyệt nội dung & Quản lý khóa tài khoản
				</h1>
				<p className="text-sm text-muted-foreground">
					Ẩn bài viết vi phạm hoặc khóa tài khoản spam. Mọi thao tác được đồng
					bộ trực tiếp qua tuyến <code className="font-mono">/rpc</code> và cập
					nhật tức thì trên trang Cộng đồng (/community).
				</p>
			</header>

			{rpcStatusBanner !== null ? (
				<div
					role="status"
					data-slot="moderation-rpc-status"
					className="rounded border border-primary-border/60 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground dark:bg-primary/15"
				>
					{rpcStatusBanner}
				</div>
			) : null}

			<Card size="sm">
				<CardHeader>
					<CardTitle>
						Kiểm duyệt chủ đề thảo luận cộng đồng ({threads.length} chủ đề)
					</CardTitle>
					<CardDescription>
						Ẩn hoặc khôi phục hiển thị các câu hỏi trên diễn đàn học sinh thông
						qua <code className="font-mono">UpdateCommunityPostRpc</code>.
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
							<TableHeader>
								<TableRow>
									<TableHead>Mã bài viết</TableHead>
									<TableHead>Tác giả</TableHead>
									<TableHead>Tiêu đề & Nội dung</TableHead>
									<TableHead>Trạng thái hiển thị</TableHead>
									<TableHead>Hành động kiểm duyệt</TableHead>
								</TableRow>
							</TableHeader>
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
													onToggleThreadHidden(thread.threadId, nextHidden)
													setRpcStatusBanner(
														nextHidden
															? `Đã ẩn bài viết "${thread.title}" khỏi trang Cộng đồng.`
															: `Đã duyệt hiển thị công khai bài viết "${thread.title}".`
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

			<Card size="sm">
				<CardHeader>
					<CardTitle>Cấm hoặc mở khóa tài khoản người dùng</CardTitle>
					<CardDescription>
						Thực thi <code className="font-mono">BanUserAccountRpc</code> kèm lý
						do khóa và tùy chọn ẩn toàn bộ bài đăng của tài khoản vi phạm.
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
								onChange={(e) => setTargetUserId(e.target.value)}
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
									onChange={(e) => setBanReason(e.target.value)}
								/>
								<Button
									type="button"
									size="sm"
									variant="default"
									data-slot="ban-user-submit-button"
									onClick={handleBanSubmit}
								>
									Cấm tài khoản
								</Button>
							</div>
							<label className="mt-1 inline-flex items-center gap-2 text-xs text-muted-foreground">
								<Checkbox
									checked={hideContributions}
									onCheckedChange={(checked) =>
										setHideContributions(checked === true)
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
							<TableHeader>
								<TableRow>
									<TableHead>Tài khoản</TableHead>
									<TableHead>Email</TableHead>
									<TableHead>Trạng thái</TableHead>
									<TableHead>Lý do / Ghi chú</TableHead>
									<TableHead>Thao tác</TableHead>
								</TableRow>
							</TableHeader>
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
														onUnbanUser(user.userId)
														setRpcStatusBanner(
															`Đã thực thi RPC UnbanUserAccount để mở khóa "${user.userId}".`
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
														onBanUser({
															userId: user.userId,
															banReason: "Vi phạm nội quy thảo luận cộng đồng",
															hideUserContributions: true
														})
														setRpcStatusBanner(
															`Đã thực thi RPC BanUserAccount cho tài khoản "${user.userId}".`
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

			<Card
				size="sm"
				data-slot="admin-teacher-verification-card"
			>
				<CardHeader>
					<CardTitle>
						Duyệt Xác thực Tài khoản Giáo viên (
						{teacherVerificationRequests.length} hồ sơ)
					</CardTitle>
					<CardDescription>
						Xác minh hồ sơ trường THPT, môn giảng dạy và email công vụ qua{" "}
						<code className="font-mono">ReviewTeacherVerificationRpc</code>{" "}
						trước khi cấp huy hiệu <strong>Giáo viên Xác thực ✓</strong> và
						quyền vinh danh lời giải trên Cộng đồng.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{teacherVerificationRequests.length === 0 ? (
						<Empty
							data-slot="admin-teacher-verification-empty"
							title="Chưa có yêu cầu xác thực Giáo viên nào đang chờ duyệt"
							description="Khi giáo viên gửi hồ sơ xác thực tại trang Cài đặt (/settings), yêu cầu sẽ xuất hiện tại đây để Quản trị viên kiểm tra."
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Giáo viên & Email</TableHead>
									<TableHead>Trường THPT & Bộ môn</TableHead>
									<TableHead>Minh chứng công tác</TableHead>
									<TableHead>Trạng thái xác thực</TableHead>
									<TableHead>Thao tác của Admin</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{teacherVerificationRequests.map((req) => (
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
											{req.status === "verified" ? (
												<Badge
													variant="success"
													data-slot="admin-teacher-status-badge"
												>
													Đã cấp tích xanh Giáo viên ✓
												</Badge>
											) : req.status === "rejected" ? (
												<Badge
													variant="destructive"
													data-slot="admin-teacher-status-badge"
												>
													Đã từ chối
												</Badge>
											) : (
												<Badge
													variant="warning"
													data-slot="admin-teacher-status-badge"
												>
													Chờ Admin duyệt
												</Badge>
											)}
										</TableCell>
										<TableCell>
											<div className="flex flex-wrap items-center gap-1.5">
												<Button
													type="button"
													size="xs"
													variant="default"
													data-slot="approve-teacher-verification-btn"
													onClick={() => {
														onReviewTeacherVerification?.({
															targetUserId: req.userId,
															decision: "verified",
															reviewNote:
																"Đã đối chiếu hồ sơ trường THPT và email công vụ."
														})
														setRpcStatusBanner(
															`Đã duyệt cấp huy hiệu Giáo viên Xác thực ✓ cho "${req.displayName}".`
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
														onReviewTeacherVerification?.({
															targetUserId: req.userId,
															decision: "rejected",
															reviewNote:
																"Chưa đủ thông tin xác minh đơn vị công tác."
														})
														setRpcStatusBanner(
															`Đã từ chối yêu cầu xác thực Giáo viên của "${req.displayName}".`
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
		</section>
	)
}
