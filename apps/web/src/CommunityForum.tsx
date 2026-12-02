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
	Field,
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
import { useMemo, useState } from "react"
import { useI18n } from "./i18n"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"

const EMPTY_ENDORSED_REPLY_IDS: ReadonlyArray<string> = []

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
	endorsedReplyIds = EMPTY_ENDORSED_REPLY_IDS,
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
	const approvedAnalogies = useMemo(
		() => communityAnalogies.filter((analogy) => analogy.status === "approved"),
		[communityAnalogies]
	)
	const endorsedReplyIdSet = useMemo(
		() => new Set(endorsedReplyIds),
		[endorsedReplyIds]
	)
	const mentionItems = useMemo(
		() => [
			...topExplainers.map((entry) => ({
				id: `user-${entry.userId}`,
				label: entry.userId,
				insertText: `@${entry.userId}`,
				badge: `#${entry.rank}`,
				keywords: [entry.userId, `rank ${entry.rank}`]
			})),
			...approvedAnalogies.slice(0, 8).map((analogy) => ({
				id: `analogy-${analogy.analogyId}`,
				label: analogy.title,
				insertText: `**${analogy.title}**`,
				badge: analogy.conceptId,
				keywords: [analogy.conceptId, analogy.title]
			}))
		],
		[topExplainers, approvedAnalogies]
	)
	const activeProfile =
		currentUserProfile ??
		createDefaultUserAcademicProfile(UserId.makeUnsafe("guest"))
	const activeIdentityLabel = formatAcademicIdentityBadge(
		activeProfile,
		currentUserLevel,
		locale
	)
	const canEndorseAsVerifiedTeacher =
		!isGuest &&
		(activeProfile.accountRole === "admin" ||
			(activeProfile.accountRole === "teacher" &&
				activeProfile.teacherVerificationStatus === "verified"))

	const formatThreadCategory = (category: ThreadCategory): string => {
		switch (category) {
			case "concept_question":
				return t.community.categoryConcept
			case "exam_question":
				return t.community.categoryExam
			case "general":
				return t.community.categoryAnalogy
		}
	}

	const resolveAuthorIdentityLabel = (authorId: string): string => {
		if (!isGuest && authorId === activeProfile.userId) {
			return activeIdentityLabel
		}
		return t.community.memberDefaultBadge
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
			<header className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-5">
				<div className="space-y-1.5">
					<h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
						{t.community.heading}
					</h1>
					<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						{t.community.subheading}
					</p>
				</div>
				{isGuest && !defaultQuestionModalOpen ? (
					<div
						data-slot="community-guest-login-banner"
						className="flex flex-wrap items-center gap-2"
					>
						<Badge variant="outline">
							{locale === "en"
								? "Read-only Guest Mode"
								: "Chế độ Khách (Chỉ đọc)"}
						</Badge>
						{onRequireLogin !== undefined ? (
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
						) : null}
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
									{t.community.newQuestionDescription}
								</Dialog.Description>
							</Dialog.Header>
							<div className="space-y-3.5">
								<Field label={t.community.titleInputAria} required>
									<Input
										aria-label={t.community.titleInputAria}
										placeholder={t.community.titleInputPlaceholder}
										value={draftTitle}
										onChange={(e) => setDraftTitle(e.currentTarget.value)}
									/>
								</Field>
								<Field label={t.community.bodyInputAria} required>
									<LazyStemMarkdownEditor
										docId="community-new-question"
										variant="composer"
										locale={locale}
										mentionItems={mentionItems}
										ariaLabel={t.community.bodyInputAria}
										placeholder={t.community.bodyInputPlaceholder}
										value={draftBody}
										onChange={setDraftBody}
									/>
								</Field>
							</div>
							<Dialog.Footer>
								<Dialog.Close
									render={
										<Button type="button" size="sm" variant="secondary" />
									}
								>
									{t.community.cancelButton}
								</Dialog.Close>
								<Button
									type="button"
									size="sm"
									data-slot="submit-question-modal-button"
									disabled={
										draftTitle.trim().length === 0 ||
										draftBody.trim().length === 0
									}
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
					className="rounded border border-primary-border/60 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground dark:bg-primary/15"
				>
					{t.community.pendingReviewBannerFormat(pendingReviewTitle)}
				</div>
			) : null}

			<div className="space-y-4">
				<h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
					{t.community.analogiesHeading}
				</h2>
				{approvedAnalogies.length === 0 ? (
					<Empty
						data-slot="community-analogies-empty"
						title={t.community.analogiesEmptyTitle}
						description={t.community.analogiesEmptyDescription}
					/>
				) : (
					<div className="grid gap-3 md:grid-cols-2">
						{approvedAnalogies.map((analogy) => (
							<Card key={analogy.analogyId} size="sm">
								<CardHeader className="flex flex-row items-center justify-between gap-2">
									<div>
										<CardTitle>{analogy.title}</CardTitle>
										<CardDescription>
											{t.community.byAuthorPrefix} {analogy.authorId}
										</CardDescription>
									</div>
									{isGuest ? (
										<Badge variant="outline" className="tabular-nums">
											{t.community.helpfulButtonFormat(analogy.helpfulCount)}
										</Badge>
									) : (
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
									)}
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
				<h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
					{t.community.threadsHeading}
				</h2>
				{threads.length === 0 ? (
					<Empty
						data-slot="community-threads-empty"
						title={t.community.emptyThreadsTitle}
						description={t.community.emptyThreadsDescription}
					/>
				) : (
					threads.map(({ thread, replies }) => {
						const currentReplyDraft = replyDrafts[thread.threadId]
						const isReplyEmpty =
							currentReplyDraft === undefined ||
							currentReplyDraft.analogyMarkdown.trim().length === 0 ||
							currentReplyDraft.backwardHintMarkdown.trim().length === 0
						return (
							<Card key={thread.threadId}>
								<CardHeader>
									<div className="flex flex-wrap items-center gap-2">
										<Badge variant="secondary">
											{formatThreadCategory(thread.category)}
										</Badge>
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
											const isEndorsed = endorsedReplyIdSet.has(
												reply.replyId
											)
											return (
												<div
													key={reply.replyId}
													data-slot="community-reply-item"
													className={`space-y-2 rounded border p-3.5 ${
														isEndorsed
															? "border-2 border-primary-border/80 bg-primary/8 dark:bg-primary/15"
															: "border-border/80 bg-background/70 dark:bg-background/45"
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
															{isGuest ? (
																<Badge
																	variant="outline"
																	className="tabular-nums"
																>
																	{t.community.helpfulButtonFormat(
																		reply.helpfulCount
																	)}
																</Badge>
															) : (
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
															)}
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

									{isGuest ? (
										onRequireLogin !== undefined ? (
											<div
												data-slot="community-guest-reply-gate"
												className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs"
											>
												<span className="text-muted-foreground">
													{t.community.guestReplyCta}
												</span>
												<Button
													type="button"
													size="xs"
													variant="secondary"
													onClick={onRequireLogin}
												>
													{locale === "en"
														? "Sign in"
														: "Đăng nhập"}
												</Button>
											</div>
										) : null
									) : onReplyToThread !== undefined ? (
										<details
											data-slot="community-reply-disclosure"
											className="border-t border-border/80 pt-3"
										>
											<summary className="cursor-pointer rounded-sm text-xs font-semibold text-accent-ink select-none hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
												{t.community.replyToggleSummary}
											</summary>
											<div
												data-slot="community-reply-composer"
												className="mt-3 space-y-3 rounded border border-border/80 bg-muted/25 p-3.5 dark:bg-muted/20"
											>
												<div className="flex flex-wrap items-center justify-between gap-2">
													<p className="text-xs font-semibold text-foreground">
														{t.community.replyFormHeading}
													</p>
													<Badge
														variant="subtle"
														data-slot="community-xp-scoring-note"
													>
														{locale === "en"
															? "Backward Hint +15 XP • Helpful Vote +20 XP • Teacher Endorsement +50 XP"
															: "Gợi ý ngược +15 XP • Bình chọn Hữu ích +20 XP • Giáo viên khuyên dùng +50 XP"}
													</Badge>
												</div>
												<Field label={t.community.everydayAnalogyLabel} required>
													<LazyStemMarkdownEditor
														docId={`community-reply-analogy-${thread.threadId}`}
														variant="composer"
														deferUntilFocus
														locale={locale}
														mentionItems={mentionItems}
														ariaLabel={`${t.community.replyAnalogyAriaPrefix} ${thread.threadId}`}
														placeholder={t.community.replyAnalogyPlaceholder}
														value={
															replyDrafts[thread.threadId]?.analogyMarkdown ?? ""
														}
														onChange={(value) => {
															setReplyDrafts((prev) => ({
																...prev,
																[thread.threadId]: {
																	analogyMarkdown: value,
																	backwardHintMarkdown:
																		prev[thread.threadId]
																			?.backwardHintMarkdown ?? ""
																}
															}))
														}}
													/>
												</Field>
												<Field label={t.community.backwardHintLabel} required>
													<LazyStemMarkdownEditor
														docId={`community-reply-hint-${thread.threadId}`}
														variant="composer"
														deferUntilFocus
														locale={locale}
														mentionItems={mentionItems}
														ariaLabel={`${t.community.replyHintAriaPrefix} ${thread.threadId}`}
														placeholder={t.community.replyHintPlaceholder}
														value={
															replyDrafts[thread.threadId]
																?.backwardHintMarkdown ?? ""
														}
														onChange={(value) => {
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
												</Field>
												<div className="flex justify-end">
													<Button
														type="button"
														size="sm"
														variant="default"
														disabled={isReplyEmpty}
														onClick={() => {
															const current = replyDrafts[thread.threadId]
															if (
																current !== undefined &&
																current.analogyMarkdown.trim().length > 0 &&
																current.backwardHintMarkdown.trim().length > 0
															) {
																onReplyToThread({
																	threadId: thread.threadId,
																	analogyMarkdown:
																		current.analogyMarkdown.trim(),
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
											</div>
										</details>
									) : null}
								</CardContent>
							</Card>
						)
					})
				)}
			</div>

			<div className="space-y-3">
				<div className="space-y-1">
					<h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
						{t.community.topExplainersTitle}
					</h2>
					<p className="text-sm text-muted-foreground">
						{t.community.topExplainersDescription}
					</p>
				</div>
				{topExplainers.length === 0 ? (
					<Empty
						data-slot="community-explainers-empty"
						title={t.community.emptyExplainersTitle}
						description={t.community.emptyExplainersDescription}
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
											<TableCell className="tabular-nums">
												#{entry.rank}
											</TableCell>
											<TableCell>{entry.userId}</TableCell>
											<TableCell className="tabular-nums">
												{entry.totalHelpfulVotes}
											</TableCell>
											<TableCell className="tabular-nums">
												{entry.approvedAnalogyCount}
											</TableCell>
											<TableCell className="tabular-nums">
												{entry.replyCount}
											</TableCell>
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
