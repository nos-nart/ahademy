import {
	ExamId,
	makeMath3DPreset,
	QuestionId,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	AdminStore,
	makeInMemoryAdminStoreLayer
} from "../src/index.js"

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
					role: "admin",
					banned: false
				},
				{
					id: studentUserId,
					email: "spammer@ahademy.vn",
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

	it.effect("bans a misbehaving user and soft-hides their posts when requested", () =>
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

			const posts = yield* store.listCommunityPosts()
			expect(posts[0]?.isHidden).toBe(true)
		}).pipe(Effect.provide(makeTestLayer()))
	)
})
