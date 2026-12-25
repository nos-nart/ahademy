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
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { useMemo, useRef, useState } from "react"
import { type I18nMessages, useI18n } from "./i18n"
import { LazyStemMarkdownEditor } from "./shared/LazyStemMarkdownEditor"

const EMPTY_ENDORSED_REPLY_IDS: ReadonlyArray<string> = []

interface CommunitySubmissionStatus {
	readonly kind: "pending_review" | "error"
	readonly titleOrMessage: string
}

interface ReplyDraft {
	readonly analogyMarkdown: string
	readonly backwardHintMarkdown: string
}

function formatThreadCategory(
	category: ThreadCategory,
	communityCopy: I18nMessages["community"]
): string {
	switch (category) {
		case "concept_question":
			return communityCopy.categoryConcept
		case "exam_question":
			return communityCopy.categoryExam
		case "general":
			return communityCopy.categoryAnalogy
	}
}

function buildCommunityMentionItems(
	topExplainers: ReadonlyArray<TopExplainerEntry>,
	approvedAnalogies: ReadonlyArray<CommunityAnalogyRecord>
) {
	return [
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
	]
}

function CommunityLoadingSkeleton({
	sectionAria
}: {
	readonly sectionAria: string
}) {
	return (
		<section
			aria-label={sectionAria}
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

function PostQuestionDialog({
	open,
	onOpenChange,
	locale,
	communityCopy,
	mentionItems,
	draftTitle,
	draftBody,
	isSubmittingQuestion,
	onChangeTitle,
	onChangeBody,
	onSubmitQuestion
}: {
	readonly open: boolean
	readonly onOpenChange: (open: boolean) => void
	readonly locale: "vi" | "en"
	readonly communityCopy: I18nMessages["community"]
	readonly mentionItems: ReturnType<typeof buildCommunityMentionItems>
	readonly draftTitle: string
	readonly draftBody: string
	readonly isSubmittingQuestion: boolean
	readonly onChangeTitle: (value: string) => void
	readonly onChangeBody: (value: string) => void
	readonly onSubmitQuestion: () => void
}) {
	const isSubmitDisabled =
		isSubmittingQuestion ||
		draftTitle.trim().length === 0 ||
		draftBody.trim().length === 0

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<Dialog.Trigger
				render={
					<Button
						type="button"
						size="sm"
						data-slot="open-post-question-modal"
					/>
				}
			>
				{communityCopy.postQuestionButton}
			</Dialog.Trigger>
			<Dialog.Content
				data-slot="post-question-dialog"
				className="max-w-lg space-y-4"
			>
				<Dialog.Header>
					<Dialog.Title>{communityCopy.newQuestionTitle}</Dialog.Title>
					<Dialog.Description>
						{communityCopy.newQuestionDescription}
					</Dialog.Description>
				</Dialog.Header>
				<div className="space-y-3.5">
					<Field label={communityCopy.titleInputAria} required>
						<Input
							aria-label={communityCopy.titleInputAria}
							placeholder={communityCopy.titleInputPlaceholder}
							value={draftTitle}
							onChange={(e) => onChangeTitle(e.currentTarget.value)}
						/>
					</Field>
					<Field label={communityCopy.bodyInputAria} required>
						<LazyStemMarkdownEditor
							docId="community-new-question"
							variant="composer"
							locale={locale}
							mentionItems={mentionItems}
							ariaLabel={communityCopy.bodyInputAria}
							placeholder={communityCopy.bodyInputPlaceholder}
							value={draftBody}
							onChange={onChangeBody}
						/>
					</Field>
				</div>
				<Dialog.Footer>
					<Dialog.Close
						render={<Button type="button" size="sm" variant="secondary" />}
					>
						{communityCopy.cancelButton}
					</Dialog.Close>
					<Button
						type="button"
						size="sm"
						data-slot="submit-question-modal-button"
						disabled={isSubmitDisabled}
						onClick={onSubmitQuestion}
					>
						{communityCopy.postQuestionButton}
					</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog>
	)
}

function CommunityForumHeader({
	isGuest,
	defaultQuestionModalOpen,
	isQuestionModalOpen,
	onQuestionModalOpenChange,
	locale,
	communityCopy,
	mentionItems,
	draftTitle,
	draftBody,
	isSubmittingQuestion,
	onChangeTitle,
	onChangeBody,
	onSubmitQuestion,
	onRequireLogin
}: {
	readonly isGuest: boolean
	readonly defaultQuestionModalOpen: boolean
	readonly isQuestionModalOpen: boolean
	readonly onQuestionModalOpenChange: (open: boolean) => void
	readonly locale: "vi" | "en"
	readonly communityCopy: I18nMessages["community"]
	readonly mentionItems: ReturnType<typeof buildCommunityMentionItems>
	readonly draftTitle: string
	readonly draftBody: string
	readonly isSubmittingQuestion: boolean
	readonly onChangeTitle: (value: string) => void
	readonly onChangeBody: (value: string) => void
	readonly onSubmitQuestion: () => void
	readonly onRequireLogin?: (() => void) | undefined
}) {
	return (
		<header className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-5">
			<div className="space-y-1.5">
				<h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
					{communityCopy.heading}
				</h1>
				<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
					{communityCopy.subheading}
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
				<PostQuestionDialog
					open={isQuestionModalOpen}
					onOpenChange={onQuestionModalOpenChange}
					locale={locale}
					communityCopy={communityCopy}
					mentionItems={mentionItems}
					draftTitle={draftTitle}
					draftBody={draftBody}
					isSubmittingQuestion={isSubmittingQuestion}
					onChangeTitle={onChangeTitle}
					onChangeBody={onChangeBody}
					onSubmitQuestion={onSubmitQuestion}
				/>
			)}
		</header>
	)
}

function ApprovedAnalogiesSection({
	approvedAnalogies,
	isGuest,
	communityCopy,
	onCastHelpfulVote
}: {
	readonly approvedAnalogies: ReadonlyArray<CommunityAnalogyRecord>
	readonly isGuest: boolean
	readonly communityCopy: I18nMessages["community"]
	readonly onCastHelpfulVote?:
		| ((targetType: HelpfulVoteTargetType, targetId: string) => void)
		| undefined
}) {
	return (
		<div className="space-y-4">
			<h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
				{communityCopy.analogiesHeading}
			</h2>
			{approvedAnalogies.length === 0 ? (
				<Empty
					data-slot="community-analogies-empty"
					title={communityCopy.analogiesEmptyTitle}
					description={communityCopy.analogiesEmptyDescription}
				/>
			) : (
				<div className="grid gap-3 md:grid-cols-2">
					{approvedAnalogies.map((analogy) => (
						<Card key={analogy.analogyId} size="sm">
							<CardHeader className="flex flex-row items-center justify-between gap-2">
								<div>
									<CardTitle>{analogy.title}</CardTitle>
									<CardDescription>
										{communityCopy.byAuthorPrefix} {analogy.authorId}
									</CardDescription>
								</div>
								{isGuest ? (
									<Badge variant="outline" className="tabular-nums">
										{communityCopy.helpfulButtonFormat(analogy.helpfulCount)}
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
										{communityCopy.helpfulButtonFormat(analogy.helpfulCount)}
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
	)
}

function ThreadReplyCard({
	reply,
	isEndorsed,
	isGuest,
	canEndorseAsVerifiedTeacher,
	authorIdentityLabel,
	locale,
	communityCopy,
	onEndorseReplyAsTeacher,
	onCastHelpfulVote
}: {
	readonly reply: ThreadWithReplies["replies"][number]
	readonly isEndorsed: boolean
	readonly isGuest: boolean
	readonly canEndorseAsVerifiedTeacher: boolean
	readonly authorIdentityLabel: string
	readonly locale: "vi" | "en"
	readonly communityCopy: I18nMessages["community"]
	readonly onEndorseReplyAsTeacher?: ((replyId: string) => void) | undefined
	readonly onCastHelpfulVote?:
		| ((targetType: HelpfulVoteTargetType, targetId: string) => void)
		| undefined
}) {
	const showEndorseButton =
		canEndorseAsVerifiedTeacher &&
		onEndorseReplyAsTeacher !== undefined &&
		!isEndorsed

	return (
		<div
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
						{communityCopy.explainedByPrefix} {reply.authorId}
					</span>
					<Badge variant="outline" data-slot="author-identity-badge">
						{authorIdentityLabel}
					</Badge>
					{isEndorsed ? (
						<Badge variant="default" data-slot="teacher-endorsed-reply-badge">
							{locale === "en"
								? "✓ Endorsed by Verified Teacher (+50 XP)"
								: "✓ Giáo viên Xác thực khuyên dùng (+50 XP)"}
						</Badge>
					) : null}
				</div>
				<div className="flex flex-wrap items-center gap-1.5">
					{showEndorseButton ? (
						<Button
							type="button"
							variant="secondary"
							size="xs"
							data-slot="endorse-reply-teacher-btn"
							onClick={() => onEndorseReplyAsTeacher(reply.replyId)}
						>
							{locale === "en"
								? "✓ Endorse (+50 XP)"
								: "✓ Vinh danh lời giải (+50 XP)"}
						</Button>
					) : null}
					{isGuest ? (
						<Badge variant="outline" className="tabular-nums">
							{communityCopy.helpfulButtonFormat(reply.helpfulCount)}
						</Badge>
					) : (
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={() =>
								onCastHelpfulVote?.("thread_reply", reply.replyId)
							}
						>
							{communityCopy.helpfulButtonFormat(reply.helpfulCount)}
						</Button>
					)}
				</div>
			</div>
			<div>
				<p className="text-xs font-semibold text-muted-foreground">
					{communityCopy.everydayAnalogyLabel}
				</p>
				<StemMarkdownRenderer markdown={reply.analogyMarkdown} />
			</div>
			<div>
				<p className="text-xs font-semibold text-muted-foreground">
					{communityCopy.backwardHintLabel}
				</p>
				<StemMarkdownRenderer markdown={reply.backwardHintMarkdown} />
			</div>
		</div>
	)
}

function ThreadReplyComposer({
	threadId,
	locale,
	communityCopy,
	mentionItems,
	draft,
	isSubmittingReply,
	onChangeAnalogy,
	onChangeHint,
	onSubmitReply
}: {
	readonly threadId: ThreadId
	readonly locale: "vi" | "en"
	readonly communityCopy: I18nMessages["community"]
	readonly mentionItems: ReturnType<typeof buildCommunityMentionItems>
	readonly draft: ReplyDraft | undefined
	readonly isSubmittingReply: boolean
	readonly onChangeAnalogy: (value: string) => void
	readonly onChangeHint: (value: string) => void
	readonly onSubmitReply: () => void
}) {
	const isReplyEmpty =
		isSubmittingReply ||
		draft === undefined ||
		draft.analogyMarkdown.trim().length === 0 ||
		draft.backwardHintMarkdown.trim().length === 0

	return (
		<details
			data-slot="community-reply-disclosure"
			className="border-t border-border/80 pt-3"
		>
			<summary className="cursor-pointer rounded-sm text-xs font-semibold text-accent-ink select-none hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
				{communityCopy.replyToggleSummary}
			</summary>
			<div
				data-slot="community-reply-composer"
				className="mt-3 space-y-3 rounded border border-border/80 bg-muted/25 p-3.5 dark:bg-muted/20"
			>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<p className="text-xs font-semibold text-foreground">
						{communityCopy.replyFormHeading}
					</p>
					<Badge variant="subtle" data-slot="community-xp-scoring-note">
						{locale === "en"
							? "Backward Hint +15 XP • Helpful Vote +20 XP • Teacher Endorsement +50 XP"
							: "Gợi ý ngược +15 XP • Bình chọn Hữu ích +20 XP • Giáo viên khuyên dùng +50 XP"}
					</Badge>
				</div>
				<Field label={communityCopy.everydayAnalogyLabel} required>
					<LazyStemMarkdownEditor
						docId={`community-reply-analogy-${threadId}`}
						variant="composer"
						deferUntilFocus
						locale={locale}
						mentionItems={mentionItems}
						ariaLabel={`${communityCopy.replyAnalogyAriaPrefix} ${threadId}`}
						placeholder={communityCopy.replyAnalogyPlaceholder}
						value={draft?.analogyMarkdown ?? ""}
						onChange={onChangeAnalogy}
					/>
				</Field>
				<Field label={communityCopy.backwardHintLabel} required>
					<LazyStemMarkdownEditor
						docId={`community-reply-hint-${threadId}`}
						variant="composer"
						deferUntilFocus
						locale={locale}
						mentionItems={mentionItems}
						ariaLabel={`${communityCopy.replyHintAriaPrefix} ${threadId}`}
						placeholder={communityCopy.replyHintPlaceholder}
						value={draft?.backwardHintMarkdown ?? ""}
						onChange={onChangeHint}
					/>
				</Field>
				<div className="flex justify-end">
					<Button
						type="button"
						size="sm"
						variant="default"
						disabled={isReplyEmpty}
						onClick={onSubmitReply}
					>
						{communityCopy.sendExplanationButton}
					</Button>
				</div>
			</div>
		</details>
	)
}

function ThreadCard({
	entry,
	endorsedReplyIdSet,
	isGuest,
	canEndorseAsVerifiedTeacher,
	resolveAuthorIdentityLabel,
	locale,
	communityCopy,
	mentionItems,
	draft,
	isSubmittingReply,
	onRequireLogin,
	onCastHelpfulVote,
	onEndorseReplyAsTeacher,
	onChangeAnalogy,
	onChangeHint,
	onSubmitReply
}: {
	readonly entry: ThreadWithReplies
	readonly endorsedReplyIdSet: ReadonlySet<string>
	readonly isGuest: boolean
	readonly canEndorseAsVerifiedTeacher: boolean
	readonly resolveAuthorIdentityLabel: (authorId: string) => string
	readonly locale: "vi" | "en"
	readonly communityCopy: I18nMessages["community"]
	readonly mentionItems: ReturnType<typeof buildCommunityMentionItems>
	readonly draft: ReplyDraft | undefined
	readonly isSubmittingReply: boolean
	readonly onRequireLogin?: (() => void) | undefined
	readonly onCastHelpfulVote?:
		| ((
				targetType: HelpfulVoteTargetType,
				targetId: string
		  ) => void | Promise<boolean>)
		| undefined
	readonly onEndorseReplyAsTeacher?: ((replyId: string) => void) | undefined
	readonly onChangeAnalogy: (value: string) => void
	readonly onChangeHint: (value: string) => void
	readonly onSubmitReply?: (() => void) | undefined
}) {
	const { thread, replies } = entry
	return (
		<Card>
			<CardHeader>
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">
						{formatThreadCategory(thread.category, communityCopy)}
					</Badge>
					<span className="text-xs font-semibold text-foreground">
						{thread.authorId}
					</span>
					<Badge variant="outline" data-slot="author-identity-badge">
						{resolveAuthorIdentityLabel(thread.authorId)}
					</Badge>
				</div>
				<CardTitle>{thread.title}</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				<StemMarkdownRenderer markdown={thread.bodyMarkdown} />

				<div className="space-y-3 border-t border-border pt-3">
					{replies.map((reply) => (
						<ThreadReplyCard
							key={reply.replyId}
							reply={reply}
							isEndorsed={endorsedReplyIdSet.has(reply.replyId)}
							isGuest={isGuest}
							canEndorseAsVerifiedTeacher={canEndorseAsVerifiedTeacher}
							authorIdentityLabel={resolveAuthorIdentityLabel(reply.authorId)}
							locale={locale}
							communityCopy={communityCopy}
							onEndorseReplyAsTeacher={onEndorseReplyAsTeacher}
							onCastHelpfulVote={onCastHelpfulVote}
						/>
					))}
				</div>

				{isGuest ? (
					onRequireLogin !== undefined ? (
						<div
							data-slot="community-guest-reply-gate"
							className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs"
						>
							<span className="text-muted-foreground">
								{communityCopy.guestReplyCta}
							</span>
							<Button
								type="button"
								size="xs"
								variant="secondary"
								onClick={onRequireLogin}
							>
								{locale === "en" ? "Sign in" : "Đăng nhập"}
							</Button>
						</div>
					) : null
				) : onSubmitReply !== undefined ? (
					<ThreadReplyComposer
						threadId={thread.threadId}
						locale={locale}
						communityCopy={communityCopy}
						mentionItems={mentionItems}
						draft={draft}
						isSubmittingReply={isSubmittingReply}
						onChangeAnalogy={onChangeAnalogy}
						onChangeHint={onChangeHint}
						onSubmitReply={onSubmitReply}
					/>
				) : null}
			</CardContent>
		</Card>
	)
}

function TopExplainersSection({
	topExplainers,
	communityCopy,
	rankColumnLabel
}: {
	readonly topExplainers: ReadonlyArray<TopExplainerEntry>
	readonly communityCopy: I18nMessages["community"]
	readonly rankColumnLabel: string
}) {
	return (
		<div className="space-y-3">
			<div className="space-y-1">
				<h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
					{communityCopy.topExplainersTitle}
				</h2>
				<p className="text-sm text-muted-foreground">
					{communityCopy.topExplainersDescription}
				</p>
			</div>
			{topExplainers.length === 0 ? (
				<Empty
					data-slot="community-explainers-empty"
					title={communityCopy.emptyExplainersTitle}
					description={communityCopy.emptyExplainersDescription}
				/>
			) : (
				<Card>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>{rankColumnLabel}</TableHead>
									<TableHead>{communityCopy.colMember}</TableHead>
									<TableHead>{communityCopy.colHelpfulVotes}</TableHead>
									<TableHead>{communityCopy.colApprovedAnalogies}</TableHead>
									<TableHead>{communityCopy.colReplies}</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{topExplainers.map((entry) => (
									<TableRow key={entry.userId}>
										<TableCell className="tabular-nums">#{entry.rank}</TableCell>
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
	)
}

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
		| ((
				targetType: HelpfulVoteTargetType,
				targetId: string
		  ) => void | Promise<boolean>)
		| undefined
	readonly onEndorseReplyAsTeacher?:
		| ((replyId: string) => void)
		| undefined
	readonly onCreateThread?:
		| ((input: {
				readonly category: ThreadCategory
				readonly title: string
				readonly bodyMarkdown: string
		  }) => void | Promise<boolean>)
		| undefined
	readonly onReplyToThread?:
		| ((input: {
				readonly threadId: ThreadId
				readonly analogyMarkdown: string
				readonly backwardHintMarkdown: string
		  }) => void | Promise<boolean>)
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
		() => buildCommunityMentionItems(topExplainers, approvedAnalogies),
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
	const [submissionStatus, setSubmissionStatus] =
		useState<CommunitySubmissionStatus | null>(null)
	const [replyDrafts, setReplyDrafts] = useState<Record<string, ReplyDraft>>(
		{}
	)
	const isSubmittingQuestionAtom = useMemo(() => Atom.make(false), [])
	const isSubmittingQuestion = useAtomValue(isSubmittingQuestionAtom)
	const setIsSubmittingQuestion = useAtomSet(isSubmittingQuestionAtom)
	const submittingReplyThreadIdsAtom = useMemo(
		() => Atom.make<ReadonlySet<string>>(new Set<string>()),
		[]
	)
	const submittingReplyThreadIds = useAtomValue(submittingReplyThreadIdsAtom)
	const setSubmittingReplyThreadIds = useAtomSet(submittingReplyThreadIdsAtom)

	const isSubmittingQuestionRef = useRef(false)
	const submittingReplyThreadIdsRef = useRef(new Set<string>())
	const draftTitleRef = useRef(draftTitle)
	draftTitleRef.current = draftTitle
	const draftBodyRef = useRef(draftBody)
	draftBodyRef.current = draftBody
	const replyDraftsRef = useRef(replyDrafts)
	replyDraftsRef.current = replyDrafts

	if (isLoading) {
		return <CommunityLoadingSkeleton sectionAria={t.community.sectionAria} />
	}

	const handleSubmitQuestion = () => {
		if (isSubmittingQuestionRef.current) {
			return
		}
		const submittedRawTitle = draftTitle
		const submittedRawBody = draftBody
		const trimmedTitle = submittedRawTitle.trim()
		const trimmedBody = submittedRawBody.trim()
		if (trimmedTitle.length > 0 && trimmedBody.length > 0) {
			isSubmittingQuestionRef.current = true
			setIsSubmittingQuestion(true)
			const result = onCreateThread?.({
				category: "concept_question",
				title: trimmedTitle,
				bodyMarkdown: trimmedBody
			})
			void Promise.resolve(result)
				.then(
					(ok) => {
						if (ok === false) {
							setSubmissionStatus({
								kind: "error",
								titleOrMessage:
									"CreateThread RPC failed or was rejected by server."
							})
							return
						}
						setSubmissionStatus({
							kind: "pending_review",
							titleOrMessage: trimmedTitle
						})
						if (draftTitleRef.current === submittedRawTitle) {
							setDraftTitle("")
						}
						if (draftBodyRef.current === submittedRawBody) {
							setDraftBody("")
						}
						if (
							draftTitleRef.current === submittedRawTitle &&
							draftBodyRef.current === submittedRawBody
						) {
							setIsQuestionModalOpen(false)
						}
					},
					() => {
						setSubmissionStatus({
							kind: "error",
							titleOrMessage:
								"CreateThread RPC failed or was rejected by server."
						})
					}
				)
				.finally(() => {
					isSubmittingQuestionRef.current = false
					setIsSubmittingQuestion(false)
				})
		}
	}

	const handleSubmitReplyForThread = (threadId: ThreadId) => {
		if (
			onReplyToThread === undefined ||
			submittingReplyThreadIdsRef.current.has(threadId)
		) {
			return
		}
		const currentDraft = replyDraftsRef.current[threadId]
		if (currentDraft === undefined) {
			return
		}
		const submittedRawAnalogy = currentDraft.analogyMarkdown
		const submittedRawHint = currentDraft.backwardHintMarkdown
		const trimmedAnalogy = submittedRawAnalogy.trim()
		const trimmedHint = submittedRawHint.trim()
		if (trimmedAnalogy.length === 0 || trimmedHint.length === 0) {
			return
		}
		submittingReplyThreadIdsRef.current.add(threadId)
		setSubmittingReplyThreadIds(new Set(submittingReplyThreadIdsRef.current))
		const result = onReplyToThread({
			threadId,
			analogyMarkdown: trimmedAnalogy,
			backwardHintMarkdown: trimmedHint
		})
		void Promise.resolve(result)
			.then((ok) => {
				if (ok !== false) {
					setReplyDrafts((prev) => {
						const latest = prev[threadId]
						if (latest === undefined) {
							return prev
						}
						return {
							...prev,
							[threadId]: {
								analogyMarkdown:
									latest.analogyMarkdown === submittedRawAnalogy
										? ""
										: latest.analogyMarkdown,
								backwardHintMarkdown:
									latest.backwardHintMarkdown === submittedRawHint
										? ""
										: latest.backwardHintMarkdown
							}
						}
					})
				}
			})
			.finally(() => {
				submittingReplyThreadIdsRef.current.delete(threadId)
				setSubmittingReplyThreadIds(
					new Set(submittingReplyThreadIdsRef.current)
				)
			})
	}

	const updateReplyDraftField = (
		threadId: ThreadId,
		field: "analogyMarkdown" | "backwardHintMarkdown",
		value: string
	) => {
		setReplyDrafts((prev) => ({
			...prev,
			[threadId]: {
				analogyMarkdown:
					field === "analogyMarkdown"
						? value
						: (prev[threadId]?.analogyMarkdown ?? ""),
				backwardHintMarkdown:
					field === "backwardHintMarkdown"
						? value
						: (prev[threadId]?.backwardHintMarkdown ?? "")
			}
		}))
	}

	return (
		<section aria-label={t.community.sectionAria} className="space-y-6">
			<CommunityForumHeader
				isGuest={isGuest}
				defaultQuestionModalOpen={defaultQuestionModalOpen}
				isQuestionModalOpen={isQuestionModalOpen}
				onQuestionModalOpenChange={setIsQuestionModalOpen}
				locale={locale}
				communityCopy={t.community}
				mentionItems={mentionItems}
				draftTitle={draftTitle}
				draftBody={draftBody}
				isSubmittingQuestion={isSubmittingQuestion}
				onChangeTitle={setDraftTitle}
				onChangeBody={setDraftBody}
				onSubmitQuestion={handleSubmitQuestion}
				onRequireLogin={onRequireLogin}
			/>

			{submissionStatus !== null ? (
				<div
					role={submissionStatus.kind === "error" ? "alert" : "status"}
					data-slot={
						submissionStatus.kind === "error"
							? "community-submission-error"
							: "community-pending-review-banner"
					}
					className={
						submissionStatus.kind === "error"
							? "rounded border border-destructive/60 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive"
							: "rounded border border-primary-border/60 bg-primary/10 px-4 py-3 text-xs font-semibold text-foreground dark:bg-primary/15"
					}
				>
					{submissionStatus.kind === "error"
						? submissionStatus.titleOrMessage
						: t.community.pendingReviewBannerFormat(
								submissionStatus.titleOrMessage
							)}
				</div>
			) : null}

			<ApprovedAnalogiesSection
				approvedAnalogies={approvedAnalogies}
				isGuest={isGuest}
				communityCopy={t.community}
				onCastHelpfulVote={onCastHelpfulVote}
			/>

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
					threads.map((entry) => (
						<ThreadCard
							key={entry.thread.threadId}
							entry={entry}
							endorsedReplyIdSet={endorsedReplyIdSet}
							isGuest={isGuest}
							canEndorseAsVerifiedTeacher={canEndorseAsVerifiedTeacher}
							resolveAuthorIdentityLabel={resolveAuthorIdentityLabel}
							locale={locale}
							communityCopy={t.community}
							mentionItems={mentionItems}
							draft={replyDrafts[entry.thread.threadId]}
							isSubmittingReply={submittingReplyThreadIds.has(
								entry.thread.threadId
							)}
							onRequireLogin={onRequireLogin}
							onCastHelpfulVote={onCastHelpfulVote}
							onEndorseReplyAsTeacher={onEndorseReplyAsTeacher}
							onChangeAnalogy={(value) =>
								updateReplyDraftField(
									entry.thread.threadId,
									"analogyMarkdown",
									value
								)
							}
							onChangeHint={(value) =>
								updateReplyDraftField(
									entry.thread.threadId,
									"backwardHintMarkdown",
									value
								)
							}
							onSubmitReply={
								onReplyToThread !== undefined
									? () => handleSubmitReplyForThread(entry.thread.threadId)
									: undefined
							}
						/>
					))
				)}
			</div>

			<TopExplainersSection
				topExplainers={topExplainers}
				communityCopy={t.community}
				rankColumnLabel={t.progress.colRank}
			/>
		</section>
	)
}
