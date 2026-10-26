import type {
	CommunityAnalogyRecord,
	HelpfulVoteTargetType,
	ThreadCategory,
	ThreadId,
	ThreadWithReplies,
	TopExplainerEntry
} from "@ahademy/domain"
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Input,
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

export interface CommunityForumProps {
	readonly threads: ReadonlyArray<ThreadWithReplies>
	readonly communityAnalogies: ReadonlyArray<CommunityAnalogyRecord>
	readonly topExplainers: ReadonlyArray<TopExplainerEntry>
	readonly onCastHelpfulVote?:
		| ((targetType: HelpfulVoteTargetType, targetId: string) => void)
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
	onCastHelpfulVote,
	onCreateThread,
	onReplyToThread
}: CommunityForumProps) {
	const [draftTitle, setDraftTitle] = useState("")
	const [draftBody, setDraftBody] = useState("")
	const [replyDrafts, setReplyDrafts] = useState<
		Record<string, { analogyMarkdown: string; backwardHintMarkdown: string }>
	>({})

	return (
		<section aria-label="Thao luan cong dong" className="space-y-6">
			<header className="space-y-1">
				<h2 className="text-xl font-semibold">Thao luan cong dong & An du</h2>
				<p className="text-sm text-muted-foreground">
					Cung chia se vi du doi thuong va goi y suy luan nguoc cho moi bai hoc.
				</p>
			</header>

			<Card size="sm">
				<CardHeader>
					<CardTitle>Dat cau hoi moi</CardTitle>
					<CardDescription>
						Ho tro Markdown va cong thuc KaTeX $...$
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					<Input
						aria-label="Tieu de cau hoi"
						placeholder="Vi du: Tai sao cong thuc nay chia cho khoi luong m?"
						value={draftTitle}
						onChange={(e) => setDraftTitle(e.currentTarget.value)}
					/>
					<Textarea
						aria-label="Noi dung cau hoi"
						placeholder="Mo ta cho ban dang vuong trong suy luan nguoc..."
						value={draftBody}
						onChange={(e) => setDraftBody(e.currentTarget.value)}
					/>
					<Button
						type="button"
						size="sm"
						onClick={() => {
							if (
								onCreateThread !== undefined &&
								draftTitle.trim().length > 0 &&
								draftBody.trim().length > 0
							) {
								onCreateThread({
									category: "concept_question",
									title: draftTitle.trim(),
									bodyMarkdown: draftBody.trim()
								})
								setDraftTitle("")
								setDraftBody("")
							}
						}}
					>
						Dang cau hoi
					</Button>
				</CardContent>
			</Card>

			<div className="space-y-4">
				<h3 className="text-lg font-medium">An du cong dong dong gop</h3>
				<div className="grid gap-3 md:grid-cols-2">
					{communityAnalogies.map((analogy) => (
						<Card key={analogy.analogyId} size="sm">
							<CardHeader className="flex flex-row items-center justify-between">
								<div>
									<CardTitle>{analogy.title}</CardTitle>
									<CardDescription>Boi {analogy.authorId}</CardDescription>
								</div>
								<Button
									type="button"
									variant="outline"
									size="xs"
									onClick={() =>
										onCastHelpfulVote?.("community_analogy", analogy.analogyId)
									}
								>
									Huu ich ({analogy.helpfulCount})
								</Button>
							</CardHeader>
							<CardContent>
								<StemMarkdownRenderer markdown={analogy.bodyMarkdown} />
							</CardContent>
						</Card>
					))}
				</div>
			</div>

			<div className="space-y-4">
				<h3 className="text-lg font-medium">Chu de thao luan</h3>
				{threads.map(({ thread, replies }) => (
					<Card key={thread.threadId}>
						<CardHeader>
							<div className="flex items-center gap-2">
								<Badge variant="secondary">{thread.category}</Badge>
								<span className="text-xs text-muted-foreground">
									{thread.authorId}
								</span>
							</div>
							<CardTitle>{thread.title}</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<StemMarkdownRenderer markdown={thread.bodyMarkdown} />

							<div className="space-y-3 border-t pt-3">
								{replies.map((reply) => (
									<div
										key={reply.replyId}
										className="space-y-2 rounded-lg border p-3"
									>
										<div className="flex items-center justify-between">
											<span className="text-xs font-medium">
												Giai thich boi {reply.authorId}
											</span>
											<Button
												type="button"
												variant="outline"
												size="xs"
												onClick={() =>
													onCastHelpfulVote?.("thread_reply", reply.replyId)
												}
											>
												Huu ich ({reply.helpfulCount})
											</Button>
										</div>
										<div>
											<p className="text-xs font-semibold text-muted-foreground">
												An du doi thuong
											</p>
											<StemMarkdownRenderer markdown={reply.analogyMarkdown} />
										</div>
										<div>
											<p className="text-xs font-semibold text-muted-foreground">
												Goi y suy luan nguoc
											</p>
											<StemMarkdownRenderer
												markdown={reply.backwardHintMarkdown}
											/>
										</div>
									</div>
								))}
							</div>

							{onReplyToThread !== undefined && (
								<div className="space-y-2 border-t pt-3">
									<p className="text-xs font-medium">
										Gui giai thich (An du + Goi y suy luan nguoc)
									</p>
									<Textarea
										aria-label={`An du cho ${thread.threadId}`}
										placeholder="An du doi thuong..."
										value={replyDrafts[thread.threadId]?.analogyMarkdown ?? ""}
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
										aria-label={`Goi y suy luan nguoc cho ${thread.threadId}`}
										placeholder="Goi y suy luan nguoc..."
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
										Gui giai thich
									</Button>
								</div>
							)}
						</CardContent>
					</Card>
				))}
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Bang xep hang Nguoi giai thich hay nhat</CardTitle>
					<CardDescription>
						Xep hang theo tong luot binh chon Huu ich tren an du va cau tra loi.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Hang</TableHead>
								<TableHead>Thanh vien</TableHead>
								<TableHead>Luot Huu ich</TableHead>
								<TableHead>An du duoc duyet</TableHead>
								<TableHead>Cau tra loi</TableHead>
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
		</section>
	)
}
