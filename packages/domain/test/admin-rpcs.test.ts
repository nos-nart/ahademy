import { describe, expect, it } from "@effect/vitest"
import { Effect, Exit, Schema } from "effect"
import {
	AdminRpcs,
	BanUserAccountRpc,
	ExamId,
	MockExam,
	QuestionId,
	UserId
} from "../src/index"

describe("AdminRpcs and MockExam schemas", () => {
	it.effect("validates a three-part THPT Quoc Gia MockExam and exposes AdminRpcs", () =>
		Effect.gen(function*() {
			const examInput = {
				examId: ExamId.make("exam-thpt-math-2026-01"),
				title: "De thi thu THPT Quoc Gia 2026 Mon Toan",
				stage: "high_school" as const,
				gradeOrTrack: "12",
				subject: "math" as const,
				durationSeconds: 5400,
				questions: [
					{
						_tag: "MultipleChoiceQuestion" as const,
						questionId: QuestionId.make("q-1"),
						promptMarkdown: "Tim nguyen ham cua $\\sin(x)$.",
						options: ["$-\\cos(x) + C$", "$\\cos(x) + C$", "$\\sin(x) + C$", "$-\\sin(x) + C$"] as const,
						correctOptionIndex: 0 as const,
						explanationMarkdown: "Vi $(\\cos(x))' = -\\sin(x)$."
					},
					{
						_tag: "TrueFalseClusterQuestion" as const,
						questionId: QuestionId.make("q-2"),
						promptMarkdown: "Xet tinh dung sai cua cac menh de sau ve ham so $y = f(x)$:",
						statements: [
							{ textMarkdown: "a) Ham so dong bien tren $\\mathbb{R}$", isTrue: true },
							{ textMarkdown: "b) Ham so co 2 diem cuc tri", isTrue: false },
							{ textMarkdown: "c) Gia tri lon nhat cua ham so la $5$", isTrue: true },
							{ textMarkdown: "d) Do thi di qua goc toa do", isTrue: false }
						] as const,
						explanationMarkdown: "Khao sat bang bien thien cua ham so."
					},
					{
						_tag: "ShortResponseQuestion" as const,
						questionId: QuestionId.make("q-3"),
						promptMarkdown: "Tinh the tich khoi chop $S.ABCD$ biet day la hinh vuong canh $a$ va chieu cao $h = 3a$.",
						expectedNumericAnswer: 1,
						tolerance: 0.001,
						explanationMarkdown: "The tich $V = \\frac{1}{3} S_{ABCD} \\cdot h = \\frac{1}{3} a^2 (3a) = a^3$."
					}
				],
				version: 1
			}

			const decoded = yield* Schema.decodeUnknownEffect(MockExam)(examInput)
			expect(decoded.questions).toHaveLength(3)
			expect(AdminRpcs.requests.has("UpsertConceptPack")).toBe(true)
			expect(AdminRpcs.requests.has("UpsertMockExam")).toBe(true)
			expect(AdminRpcs.requests.has("UpdateCommunityPost")).toBe(true)
			expect(AdminRpcs.requests.has("BanUserAccount")).toBe(true)
			expect(AdminRpcs.requests.has("UnbanUserAccount")).toBe(true)
		})
	)

	it.effect("validates BanUserAccountRpc banExpiresInSeconds and non-empty UserId", () =>
		Effect.gen(function*() {
			const decodePayload = Schema.decodeUnknownEffect(
				BanUserAccountRpc.payloadSchema
			)

			const validWithoutExpiry = yield* decodePayload({
				actorUserId: UserId.makeUnsafe("admin-1"),
				targetUserId: UserId.makeUnsafe("student-1"),
				banReason: "Spam",
				hideUserContributions: true
			})
			expect(validWithoutExpiry.banExpiresInSeconds).toBeUndefined()

			const validWithExpiry = yield* decodePayload({
				actorUserId: UserId.makeUnsafe("admin-1"),
				targetUserId: UserId.makeUnsafe("student-1"),
				banReason: "Temporary suspension",
				hideUserContributions: false,
				banExpiresInSeconds: 3600
			})
			expect(validWithExpiry.banExpiresInSeconds).toBe(3600)

			for (const badExpiry of [0, -60, Number.NaN, Number.POSITIVE_INFINITY]) {
				const exit = yield* Effect.exit(
					decodePayload({
						actorUserId: UserId.makeUnsafe("admin-1"),
						targetUserId: UserId.makeUnsafe("student-1"),
						banReason: "Bad expiry",
						hideUserContributions: false,
						banExpiresInSeconds: badExpiry
					})
				)
				expect(Exit.isFailure(exit)).toBe(true)
			}

			const emptyUserExit = yield* Effect.exit(
				decodePayload({
					actorUserId: "",
					targetUserId: "student-1",
					banReason: "Spam",
					hideUserContributions: false
				})
			)
			expect(Exit.isFailure(emptyUserExit)).toBe(true)
		})
	)
})
