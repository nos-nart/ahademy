import {
	BackwardNodeId,
	ConceptId,
	ExamId,
	makeMath3DPreset,
	QuestionId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Clock, Effect } from "effect"
import {
	AdminStore,
	CurriculumStore,
	makeInMemoryAdminStoreLayer,
	makeSharedCurriculumAndAdminStoreLayers
} from "../src/index"

describe("AdminStore and moderation workflow", () => {
	const adminUserId = UserId.make("user-admin-1")
	const studentUserId = UserId.make("user-student-1")
	const threadId = ThreadId.make("thread-1")

	const makeTestLayer = () =>
		makeInMemoryAdminStoreLayer({
			users: [
				{
					id: adminUserId,
					email: "admin@ahademy.vn",
					name: "Ahademy Admin",
					role: "admin",
					banned: false
				},
				{
					id: studentUserId,
					email: "spammer@ahademy.vn",
					name: "Hoc sinh Spammer",
					role: "user",
					banned: false
				}
			],
			posts: [
				{
					threadId,
					authorId: studentUserId,
					title: "Cau hoi ve hinh chop",
					bodyMarkdown: "Lam sao tinh the tich khoi chop?",
					isHidden: false
				}
			]
		})

	it.effect("allows an admin to publish a university MockExam with a 3D pyramid block", () =>
		Effect.gen(function*() {
			const store = yield* AdminStore
			const pyramid = makeMath3DPreset("pyramid_sabcd")
			const summary = yield* store.upsertMockExam(adminUserId, {
				examId: ExamId.make("uni-math-2026"),
				title: "De thi thu Dai hoc Mon Toan 2026",
				stage: "high_school",
				gradeOrTrack: "12",
				subject: "math",
				durationSeconds: 5400,
				questions: [
					{
						_tag: "MultipleChoiceQuestion",
						questionId: QuestionId.make("q-3d-1"),
						promptMarkdown: [
							"Cho hinh chop $S.ABCD$:",
							"```math-3d",
							JSON.stringify(pyramid),
							"```"
						].join("\n"),
						options: ["$a^3$", "$2a^3$", "$3a^3$", "$4a^3$"],
						correctOptionIndex: 0,
						explanationMarkdown: "Ap dung cong thuc the tich khoi chop."
					}
				],
				version: 1
			})

			expect(summary.questionCount).toBe(1)
		}).pipe(Effect.provide(makeTestLayer()))
	)

	it.effect("bans a misbehaving user, preserves name, soft-hides posts, and unbans cleanly", () =>
		Effect.gen(function*() {
			const store = yield* AdminStore
			const banResult = yield* store.banUserAccount({
				actorUserId: adminUserId,
				targetUserId: studentUserId,
				banReason: "Dang bai spam quang cao",
				hideUserContributions: true
			})

			expect(banResult.banned).toBe(true)
			expect(banResult.hiddenPostCount).toBe(1)

			const userAfterBan = yield* store.getUser(studentUserId)
			expect(userAfterBan?.name).toBe("Hoc sinh Spammer")
			expect(userAfterBan?.banned).toBe(true)
			expect(userAfterBan?.banReason).toBe("Dang bai spam quang cao")

			const posts = yield* store.listCommunityPosts()
			expect(posts[0]?.isHidden).toBe(true)

			const unbanResult = yield* store.unbanUserAccount({
				actorUserId: adminUserId,
				targetUserId: studentUserId
			})
			expect(unbanResult.banned).toBe(false)

			const userAfterUnban = yield* store.getUser(studentUserId)
			expect(userAfterUnban?.name).toBe("Hoc sinh Spammer")
			expect(userAfterUnban?.banned).toBe(false)
			expect(userAfterUnban?.banReason).toBeUndefined()
		}).pipe(Effect.provide(makeTestLayer()))
	)

	it.effect(
		"fails with ForbiddenAdminError when a non-admin attempts to ban an account",
		() =>
			Effect.gen(function*() {
				const store = yield* AdminStore
				const error = yield* store
					.banUserAccount({
						actorUserId: studentUserId,
						targetUserId: studentUserId,
						banReason: "Attempted self-ban",
						hideUserContributions: false
					})
					.pipe(Effect.flip)

				expect(error._tag).toBe("ForbiddenAdminError")
			}).pipe(Effect.provide(makeTestLayer()))
	)

	it.effect(
		"validates stem blocks in TrueFalseClusterQuestion statements on upsertMockExam",
		() =>
			Effect.gen(function*() {
				const store = yield* AdminStore
				const error = yield* store
					.upsertMockExam(adminUserId, {
						examId: ExamId.make("uni-tf-2026"),
						title: "De thi Dung Sai",
						stage: "high_school",
						gradeOrTrack: "12",
						subject: "math",
						durationSeconds: 5400,
						questions: [
							{
								_tag: "TrueFalseClusterQuestion",
								questionId: QuestionId.make("q-tf-1"),
								promptMarkdown: "Xet tinh dung sai:",
								statements: [
									{
										textMarkdown: "```math-3d\n{invalid json}\n```",
										isTrue: true
									},
									{ textMarkdown: "b) Menh de b", isTrue: false },
									{ textMarkdown: "c) Menh de c", isTrue: true },
									{ textMarkdown: "d) Menh de d", isTrue: false }
								],
								explanationMarkdown: "Loi giai chi tiet."
							}
						],
						version: 1
					})
					.pipe(Effect.flip)

				expect(error._tag).toBe("InvalidStemBlockError")
			}).pipe(Effect.provide(makeTestLayer()))
	)

	it.effect(
		"syncs admin upserted ConceptPack with eli5Block and practiceExercises into CurriculumStore",
		() =>
			Effect.gen(function*() {
				const admin = yield* AdminStore
				const curriculum = yield* CurriculumStore
				const newConceptId = ConceptId.makeUnsafe("chem-11-new-admin-topic")

				yield* admin.upsertConceptPack(adminUserId, {
					conceptId: newConceptId,
					version: 1,
					stage: "high_school",
					gradeOrTrack: "grade_11",
					subject: "chemistry",
					topicSlug: "dien-li-ph",
					title: "Sự điện li và pH của dung dịch",
					eli5Block: {
						summaryQuestion: "Sự điện li hiểu đơn giản là gì?",
						bodyMarkdown: "Muối ăn khi thả vào nước tách thành các hạt mang điện tự do."
					},
					realWorldHook: {
						phenomenonQuestion: "Vì sao nước muối dẫn điện?",
						explanationMarkdown: "Do các ion $Na^+$ và $Cl^-$ di chuyển tự do.",
						articleMarkdown: [
							"### 1. Cơ chế Điện li trong Dung dịch",
							"- Phương trình phân li: $NaCl \\rightarrow Na^+ + Cl^-$",
							"",
							"> [!TIP]",
							"> **Điểm cốt lõi**: Nước tinh khiết hầu như không dẫn điện; chính các ion tự do tạo dòng điện."
						].join("\n")
					},
					analogyBlock: {
						title: "Ion giống như xe cứu thương có còi ưu tiên",
						bodyMarkdown: "Các ion mang điện tích dịch chuyển có hướng khi đặt vào điện trường."
					},
					backwardTree: {
						goalNodeId: BackwardNodeId.makeUnsafe("goal-ph"),
						nodes: [
							{
								_tag: "GoalNode",
								nodeId: BackwardNodeId.makeUnsafe("goal-ph"),
								targetSymbol: "pH",
								promptQuestion: "Công thức tính pH từ nồng độ H+ là gì?",
								correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-ph"),
								distractorRuleNodeIds: []
							},
							{
								_tag: "FormulaOrRuleNode",
								nodeId: BackwardNodeId.makeUnsafe("rule-ph"),
								formulaLatex: "pH = -\\log[H^+]",
								explanation: "Định nghĩa độ pH.",
								requiredNodeIds: [BackwardNodeId.makeUnsafe("given-h")]
							},
							{
								_tag: "GivenFactNode",
								nodeId: BackwardNodeId.makeUnsafe("given-h"),
								factLabel: "[H+] = 0.01 M",
								valueText: "pH = 2"
							}
						]
					},
					forwardExecution: {
						steps: [
							{
								stepNumber: 1,
								description: "Tính pH từ [H+].",
								latexExpression: "pH = -\\log(10^{-2}) = 2"
							}
						],
						finalAnswerText: "2"
					}
				})

				const fetched = yield* curriculum.getConceptPack(newConceptId)
				expect(fetched.title).toBe("Sự điện li và pH của dung dịch")
				expect(fetched.eli5Block?.summaryQuestion).toContain("Sự điện li")
				expect(fetched.realWorldHook.articleMarkdown).toContain(
					"### 1. Cơ chế Điện li trong Dung dịch"
				)

				const searchByArticle = yield* curriculum.searchConcepts("Nước tinh khiết")
				expect(searchByArticle.some((s) => s.conceptId === newConceptId)).toBe(true)

				const allPacks = yield* curriculum.listConceptPacks({})
				expect(allPacks.some((p) => p.conceptId === newConceptId)).toBe(true)

				const deleteRes = yield* admin.deleteConceptPack(
					adminUserId,
					newConceptId
				)
				expect(deleteRes.deleted).toBe(true)

				const packsAfterDelete = yield* curriculum.listConceptPacks({})
				expect(
					packsAfterDelete.some((p) => p.conceptId === newConceptId)
				).toBe(false)
			}).pipe(
				Effect.provide(
					makeSharedCurriculumAndAdminStoreLayers({
						users: [
							{
								id: adminUserId,
								email: "admin@ahademy.vn",
								name: "Ahademy Admin",
								role: "admin",
								banned: false
							}
						]
					})
				)
			)
	)

	it.effect(
		"queues teacher verification requests as pending, rejects non-admin reviews, and lets admins verify teachers",
		() =>
			Effect.gen(function*() {
				const store = yield* AdminStore
				const teacherUserId = UserId.make("teacher-physics-1")

				const pendingReq = yield* store.requestTeacherVerification({
					userId: teacherUserId,
					displayName: "Thầy Nguyễn Văn Hùng",
					email: "hung.nv@chuyen-hn.edu.vn",
					schoolName: "THPT Chuyên Hà Nội - Amsterdam",
					focusSubjects: ["physics"],
					credentialNote: "Tổ trưởng Vật lí • Mã GV: GV-1029",
					submittedAtEpochMs: 1_700_000_000_000
				})

				expect(pendingReq.status).toBe("pending")

				const nonAdminReviewErr = yield* store
					.reviewTeacherVerification({
						actorUserId: studentUserId,
						targetUserId: teacherUserId,
						decision: "verified",
						reviewedAtEpochMs: 1_700_000_050_000
					})
					.pipe(Effect.flip)
				expect(nonAdminReviewErr._tag).toBe("ForbiddenAdminError")

				const queued = yield* store.listTeacherVerificationRequests(adminUserId)
				expect(queued).toHaveLength(1)
				expect(queued[0]?.userId).toBe(teacherUserId)
				expect(queued[0]?.status).toBe("pending")

				const approved = yield* store.reviewTeacherVerification({
					actorUserId: adminUserId,
					targetUserId: teacherUserId,
					decision: "verified",
					reviewNote: "Đã đối chiếu email trường .edu.vn và danh sách tổ bộ môn.",
					reviewedAtEpochMs: 1_700_000_100_000
				})

				expect(approved.status).toBe("verified")
				expect(approved.reviewedByAdminId).toBe(adminUserId)
				expect(approved.reviewNote).toContain(".edu.vn")
			}).pipe(Effect.provide(makeTestLayer()))
	)

	it.effect(
		"strips expired banExpires when re-banning a user so subsequent actions remain blocked",
		() =>
			Effect.gen(function*() {
				const store = yield* AdminStore
				const targetId = UserId.make("user-expired-ban")
				yield* store.banUserAccount({
					actorUserId: adminUserId,
					targetUserId: targetId,
					banReason: "Repeated policy violation",
					hideUserContributions: false
				})
				const bannedErr = yield* store
					.requestTeacherVerification({
						userId: targetId,
						displayName: "Test User",
						email: "expired@ahademy.vn",
						schoolName: "THPT Test",
						focusSubjects: ["physics"],
						credentialNote: "Verification credential",
						submittedAtEpochMs: 1_700_000_200_000
					})
					.pipe(Effect.flip)
				expect(bannedErr._tag).toBe("UserBannedError")
			}).pipe(
				Effect.provide(
					makeInMemoryAdminStoreLayer({
						users: [
							{
								id: adminUserId,
								email: "admin@ahademy.vn",
								name: "Ahademy Admin",
								role: "admin",
								banned: false
							},
							{
								id: UserId.make("user-expired-ban"),
								email: "expired@ahademy.vn",
								name: "Expired Ban User",
								role: "user",
								banned: true,
								banExpires: new Date("2020-01-01T00:00:00.000Z")
							}
						]
					})
				)
			)
	)

	it.effect(
		"fails updateCommunityPost with ThreadNotFoundError for missing threadId and computes banExpires from banExpiresInSeconds",
		() =>
			Effect.gen(function*() {
				const store = yield* AdminStore
				const missingErr = yield* store
					.updateCommunityPost({
						actorUserId: adminUserId,
						threadId: ThreadId.make("thread-does-not-exist"),
						title: "Phantom",
						bodyMarkdown: "Should not fabricate",
						isHidden: false
					})
					.pipe(Effect.flip)
				expect(missingErr._tag).toBe("ThreadNotFoundError")
				expect(
					(yield* store.listCommunityPosts()).some(
						(p) => p.threadId === "thread-does-not-exist"
					)
				).toBe(false)

				const updatedExisting = yield* store.updateCommunityPost({
					actorUserId: adminUserId,
					threadId,
					title: "Updated existing title",
					bodyMarkdown: "Updated markdown",
					isHidden: true
				})
				expect(updatedExisting.authorId).toBe(studentUserId)
				expect(updatedExisting.isHidden).toBe(true)

				const beforeBanMs = yield* Clock.currentTimeMillis
				yield* store.banUserAccount({
					actorUserId: adminUserId,
					targetUserId: studentUserId,
					banReason: "Temporary 60s timeout",
					hideUserContributions: false,
					banExpiresInSeconds: 60
				})
				const afterBanMs = yield* Clock.currentTimeMillis
				const bannedUser = yield* store.getUser(studentUserId)
				expect(bannedUser?.banned).toBe(true)
				const expiresMs = bannedUser?.banExpires?.getTime() ?? 0
				expect(expiresMs).toBeGreaterThanOrEqual(beforeBanMs + 60_000)
				expect(expiresMs).toBeLessThanOrEqual(afterBanMs + 60_000)
			}).pipe(Effect.provide(makeTestLayer()))
	)
})
