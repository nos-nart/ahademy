import {
	type CommunityAnalogyRecord,
	createDefaultUserAcademicProfile,
	formatAcademicIdentityBadge,
	type HelpfulVoteTargetType,
	type ThreadCategory,
	type ThreadId,
	type ThreadWithReplies,
	type TopExplainerEntry,
	type UserAcademicProfile,
	UserId
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Dialog,
	Empty,
	Input,
	Skeleton,
	StemMarkdownRenderer,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
	Textarea
} from "@ahademy/ui"
import { useState } from "react"
import { useI18n } from "./i18n"

export interface CommunityForumProps {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly communityAnalogies: ReadonlyArray<CommunityAnalogyRecord>
	readonly topExplainers: ReadonlyArray<TopExplainerEntry>
	readonly currentUserProfile?: UserAcademicProfile | undefined
	readonly currentUserLevel?: number | undefined
	readonly endorsedReplyIds?: ReadonlyArray<string> | undefined
	readonly isLoading?: boolean | undefined
	readonly isGuest?: boolean | undefined
	readonly defaultQuestionModalOpen?: boolean | undefined
	readonly onRequireLogin?: (() => void) | undefined
	readonly onCastHelpfulVote?:
		| ((targetType: HelpfulVoteTargetType, targetId: string) => void)
		| undefined
	readonly onEndorseReplyAsTeacher?:
		| ((replyId: string) => void)
		| undefined
	readonly onCreateThread?:
		| ((input: {
				readonly category: ThreadCategory
				readonly title: string
				readonly bodyMarkdown: string
		  }) => void)
		| undefined
	readonly onReplyToThread?:
		| ((input: {
				readonly threadId: ThreadId
				readonly analogyMarkdown: string
				readonly backwardHintMarkdown: string
		  }) => void)
		| undefined
}

export function CommunityForum({
	threads,
	communityAnalogies,
	topExplainers,
	currentUserProfile,
	currentUserLevel = 1,
	endorsedReplyIds = [],
	isLoading = false,
	isGuest = false,
	defaultQuestionModalOpen = false,
	onRequireLogin,
	onCastHelpfulVote,
	onEndorseReplyAsTeacher,
	onCreateThread,
	onReplyToThread
}: CommunityForumProps) {
	const { locale, t } = useI18n()
	const activeProfile =
		currentUserProfile ??
		createDefaultUserAcademicProfile(UserId.makeUnsafe("guest"))
	const activeIdentityLabel = formatAcademicIdentityBadge(
		activeProfile,
		currentUserLevel,
		locale
	)
	const canEndorseAsVerifiedTeacher =
		activeProfile.accountRole === "admin" ||
		(activeProfile.accountRole === "teacher" &&
			activeProfile.teacherVerificationStatus === "verified")

	const resolveAuthorIdentityLabel = (authorId: string): string => {
		if (
			authorId === activeProfile.userId ||
			authorId === "guest" ||
			authorId === "guest-student"
		) {
			return activeIdentityLabel
		}
		if (authorId.includes("teacher")) {
			return locale === "en"
				? "✓ Verified STEM Teacher • Lv.4"
				: "✓ Giáo viên STEM Xác thực • Lv.4"
		}
		return locale === "en"
			? "Grade 12 • STEM Student • Lv.2"
			: "Lớp 12 • Học sinh THPT • Lv.2"
	}
	const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(
		defaultQuestionModalOpen
	)
	const [draftTitle, setDraftTitle] = useState("")
	const [draftBody, setDraftBody] = useState("")
	const [pendingReviewTitle, setPendingReviewTitle] = useState<string | null>(
		null
	)
	const [replyDrafts, setReplyDrafts] = useState<
		Record<string, { analogyMarkdown: string; backwardHintMarkdown: string }>
	>({})

	if (isLoading) {
		return (
			<section
				aria-label={t.community.sectionAria}
				data-slot="community-loading-skeleton"
				className="space-y-6"
			>
				<div className="space-y-2">
					<Skeleton className="h-7 w-64" />
					<Skeleton className="h-4 w-96" />
				</div>
				<Skeleton className="h-44 w-full" />
				<Skeleton className="h-40 w-full" />
				<Skeleton className="h-48 w-full" />
			</section>
		)
	}

	return (
		<section aria-label={t.community.sectionAria} className="space-y-6">
			<header className="flex flex-wrap items-center justify-between gap-3">
				<div className="space-y-1">
					<h2 className="text-xl font-semibold">{t.community.heading}</h2>
					<p className="text-sm text-muted-foreground">
						{t.community.subheading}
					</p>
				</div>
				{isGuest && !defaultQuestionModalOpen && onRequireLogin !== undefined ? (
					<div
						data-slot="community-guest-login-banner"
						className="flex flex-wrap items-center gap-2"
					>
						<Badge variant="outline">
							{locale === "en"
								? "Read-only Guest Mode"
								: "Chế độ Khách (Chỉ đọc)"}
						</Badge>
						<Button
							type="button"
							size="sm"
							data-slot="open-post-question-modal"
							onClick={onRequireLogin}
						>
							{locale === "en"
								? "Sign in to Ask Question"
								: "Đăng nhập để đặt câu hỏi"}
						</Button>
					</div>
				) : (
					<Dialog
						open={isQuestionModalOpen}
						onOpenChange={setIsQuestionModalOpen}
					>
						<Dialog.Trigger
							render={
								<Button
									type="button"
									size="sm"
									data-slot="open-post-question-modal"
								/>
							}
						>
							{t.community.postQuestionButton}
						</Dialog.Trigger>
						<Dialog.Content
							data-slot="post-question-dialog"
							className="max-w-lg space-y-4"
						>
						<Dialog.Header>
							<Dialog.Title>{t.community.newQuestionTitle}</Dialog.Title>
							<Dialog.Description>
								{t.community.newQuestionDescription} • Câu hỏi mới sẽ được Quản
								trị viên duyệt trước khi hiển thị công khai.
							</Dialog.Description>
						</Dialog.Header>
						<div className="space-y-3">
							<Input
								aria-label={t.community.titleInputAria}
								placeholder={t.community.titleInputPlaceholder}
								value={draftTitle}
								onChange={(e) => setDraftTitle(e.currentTarget.value)}
							/>
							<Textarea
								aria-label={t.community.bodyInputAria}
								placeholder={t.community.bodyInputPlaceholder}
								value={draftBody}
								onChange={(e) => setDraftBody(e.currentTarget.value)}
							/>
						</div>
						<Dialog.Footer>
							<Dialog.Close
								render={
									<Button type="button" size="sm" variant="secondary" />
								}
							>
								Hủy
							</Dialog.Close>
							<Button
								type="button"
								size="sm"
								data-slot="submit-question-modal-button"
								onClick={() => {
									const trimmedTitle = draftTitle.trim()
									const trimmedBody = draftBody.trim()
									if (trimmedTitle.length > 0 && trimmedBody.length > 0) {
										onCreateThread?.({
											category: "concept_question",
											title: trimmedTitle,
											bodyMarkdown: trimmedBody
										})
										setPendingReviewTitle(trimmedTitle)
										setDraftTitle("")
										setDraftBody("")
										setIsQuestionModalOpen(false)
									}
								}}
							>
								{t.community.postQuestionButton}
							</Button>
						</Dialog.Footer>
					</Dialog.Content>
				</Dialog>
				)}
			</header>

			{pendingReviewTitle !== null ? (
				<div
					role="status"
					data-slot="community-pending-review-banner"
					className="rounded-md border-2 border-primary/40 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground"
				>
					Câu hỏi &ldquo;{pendingReviewTitle}&rdquo; đã được gửi và đang chờ
					Quản trị viên duyệt trước khi hiển thị công khai trên trang Cộng đồng.
				</div>
			) : null}

			<div className="space-y-4">
				<h3 className="text-lg font-medium">{t.community.analogiesHeading}</h3>
				{communityAnalogies.length === 0 ? (
					<Empty
						data-slot="community-analogies-empty"
						title="Chưa có ẩn dụ cộng đồng nào"
						description="Hãy chia sẻ ẩn dụ đời thường từ bài học hoặc từ Gia sư AI (BYOK) để giúp các bạn học sinh khác dễ nhớ công thức hơn."
					/>
				) : (
					<div className="grid gap-3 md:grid-cols-2">
						{communityAnalogies.map((analogy) => (
							<Card key={analogy.analogyId} size="sm">
								<CardHeader className="flex flex-row items-center justify-between">
									<div>
										<CardTitle>{analogy.title}</CardTitle>
										<CardDescription>
											{t.community.byAuthorPrefix} {analogy.authorId}
										</CardDescription>
									</div>
									<Button
										type="button"
										variant="outline"
										size="xs"
										onClick={() =>
											onCastHelpfulVote?.(
												"community_analogy",
												analogy.analogyId
											)
										}
									>
										{t.community.helpfulButtonFormat(analogy.helpfulCount)}
									</Button>
								</CardHeader>
								<CardContent>
									<StemMarkdownRenderer markdown={analogy.bodyMarkdown} />
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>

			<div className="space-y-4">
				<h3 className="text-lg font-medium">{t.community.threadsHeading}</h3>
				{threads.length === 0 ? (
					<Empty
						data-slot="community-threads-empty"
						title="Chưa có chủ đề thảo luận nào"
						description="Hãy đặt câu hỏi đầu tiên ở khung phía trên để cùng thảo luận cách suy luận ngược."
					/>
				) : (
					threads.map(({ thread, replies }) => (
						<Card key={thread.threadId}>
							<CardHeader>
								<div className="flex flex-wrap items-center gap-2">
									<Badge variant="secondary">{thread.category}</Badge>
									<span className="text-xs font-semibold text-foreground">
										{thread.authorId}
									</span>
									<Badge
										variant="outline"
										data-slot="author-identity-badge"
									>
										{resolveAuthorIdentityLabel(thread.authorId)}
									</Badge>
								</div>
								<CardTitle>{thread.title}</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<StemMarkdownRenderer markdown={thread.bodyMarkdown} />

								<div className="space-y-3 border-t border-border pt-3">
									{replies.map((reply) => {
										const isEndorsed = endorsedReplyIds.includes(reply.replyId)
										return (
											<div
												key={reply.replyId}
												data-slot="community-reply-item"
												className={`space-y-2 rounded-lg border p-3 ${
													isEndorsed
														? "border-2 border-primary bg-primary/5"
														: "border-border"
												}`}
											>
												<div className="flex flex-wrap items-center justify-between gap-2">
													<div className="flex flex-wrap items-center gap-2">
														<span className="text-xs font-medium">
															{t.community.explainedByPrefix} {reply.authorId}
														</span>
														<Badge
															variant="outline"
															data-slot="author-identity-badge"
														>
															{resolveAuthorIdentityLabel(reply.authorId)}
														</Badge>
														{isEndorsed ? (
															<Badge
																variant="default"
																data-slot="teacher-endorsed-reply-badge"
															>
																{locale === "en"
																	? "✓ Endorsed by Verified Teacher (+50 XP)"
																	: "✓ Giáo viên Xác thực khuyên dùng (+50 XP)"}
															</Badge>
														) : null}
													</div>
													<div className="flex flex-wrap items-center gap-1.5">
														{canEndorseAsVerifiedTeacher &&
														onEndorseReplyAsTeacher !== undefined &&
														!isEndorsed ? (
															<Button
																type="button"
																variant="secondary"
																size="xs"
																data-slot="endorse-reply-teacher-btn"
																onClick={() =>
																	onEndorseReplyAsTeacher(reply.replyId)
																}
															>
																{locale === "en"
																	? "✓ Endorse (+50 XP)"
																	: "✓ Vinh danh lời giải (+50 XP)"}
															</Button>
														) : null}
														<Button
															type="button"
															variant="outline"
															size="xs"
															onClick={() =>
																onCastHelpfulVote?.(
																	"thread_reply",
																	reply.replyId
																)
															}
														>
															{t.community.helpfulButtonFormat(
																reply.helpfulCount
															)}
														</Button>
													</div>
												</div>
												<div>
													<p className="text-xs font-semibold text-muted-foreground">
														{t.community.everydayAnalogyLabel}
													</p>
													<StemMarkdownRenderer
														markdown={reply.analogyMarkdown}
													/>
												</div>
												<div>
													<p className="text-xs font-semibold text-muted-foreground">
														{t.community.backwardHintLabel}
													</p>
													<StemMarkdownRenderer
														markdown={reply.backwardHintMarkdown}
													/>
												</div>
											</div>
										)
									})}
								</div>

								{onReplyToThread !== undefined && (
									<div className="space-y-2 border-t border-border pt-3">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<p className="text-xs font-medium">
												{t.community.replyFormHeading}
											</p>
											<Badge
												variant="secondary"
												data-slot="community-xp-scoring-note"
											>
												{locale === "en"
													? "Backward Hint +15 XP • Helpful Vote +20 XP • Teacher Endorsement +50 XP"
													: "Gợi ý ngược +15 XP • Bình chọn Hữu ích +20 XP • Giáo viên khuyên dùng +50 XP"}
											</Badge>
										</div>
										<Textarea
											aria-label={`${t.community.replyAnalogyAriaPrefix} ${thread.threadId}`}
											placeholder={t.community.replyAnalogyPlaceholder}
											value={
												replyDrafts[thread.threadId]?.analogyMarkdown ?? ""
											}
											onChange={(e) => {
												const value = e.currentTarget.value
												setReplyDrafts((prev) => ({
													...prev,
													[thread.threadId]: {
														analogyMarkdown: value,
														backwardHintMarkdown:
															prev[thread.threadId]?.backwardHintMarkdown ?? ""
													}
												}))
											}}
										/>
										<Textarea
											aria-label={`${t.community.replyHintAriaPrefix} ${thread.threadId}`}
											placeholder={t.community.replyHintPlaceholder}
											value={
												replyDrafts[thread.threadId]?.backwardHintMarkdown ?? ""
											}
											onChange={(e) => {
												const value = e.currentTarget.value
												setReplyDrafts((prev) => ({
													...prev,
													[thread.threadId]: {
														analogyMarkdown:
															prev[thread.threadId]?.analogyMarkdown ?? "",
														backwardHintMarkdown: value
													}
												}))
											}}
										/>
										<Button
											type="button"
											size="xs"
											variant="secondary"
											onClick={() => {
												const current = replyDrafts[thread.threadId]
												if (
													current !== undefined &&
													current.analogyMarkdown.trim().length > 0 &&
													current.backwardHintMarkdown.trim().length > 0
												) {
													onReplyToThread({
														threadId: thread.threadId,
														analogyMarkdown: current.analogyMarkdown.trim(),
														backwardHintMarkdown:
															current.backwardHintMarkdown.trim()
													})
													setReplyDrafts((prev) => ({
														...prev,
														[thread.threadId]: {
															analogyMarkdown: "",
															backwardHintMarkdown: ""
														}
													}))
												}
											}}
										>
											{t.community.sendExplanationButton}
										</Button>
									</div>
								)}
							</CardContent>
						</Card>
					))
				)}
			</div>

			<div className="space-y-3">
				<div className="space-y-1">
					<h3 className="text-lg font-medium">
						{t.community.topExplainersTitle}
					</h3>
					<p className="text-sm text-muted-foreground">
						{t.community.topExplainersDescription}
					</p>
				</div>
				{topExplainers.length === 0 ? (
					<Empty
						data-slot="community-explainers-empty"
						title="Chưa có dữ liệu xếp hạng"
						description="Các thành viên có câu trả lời được bình chọn Hữu ích sẽ xuất hiện tại đây."
					/>
				) : (
					<Card>
						<CardContent>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>{t.progress.colRank}</TableHead>
										<TableHead>{t.community.colMember}</TableHead>
										<TableHead>{t.community.colHelpfulVotes}</TableHead>
										<TableHead>{t.community.colApprovedAnalogies}</TableHead>
										<TableHead>{t.community.colReplies}</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{topExplainers.map((entry) => (
										<TableRow key={entry.userId}>
											<TableCell>#{entry.rank}</TableCell>
											<TableCell>{entry.userId}</TableCell>
											<TableCell>{entry.totalHelpfulVotes}</TableCell>
											<TableCell>{entry.approvedAnalogyCount}</TableCell>
											<TableCell>{entry.replyCount}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				)}
			</div>
		</section>
	)
}
