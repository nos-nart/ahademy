import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	AdminRpcs,
	ExamId,
	MockExam,
	QuestionId
} from "../src/index.js"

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
					}
				],
				version: 1
			}

			const decoded = yield* Schema.decodeUnknownEffect(MockExam)(examInput)
			expect(decoded.questions).toHaveLength(1)
			expect(AdminRpcs.requests.has("UpsertConceptPack")).toBe(true)
			expect(AdminRpcs.requests.has("UpsertMockExam")).toBe(true)
			expect(AdminRpcs.requests.has("UpdateCommunityPost")).toBe(true)
			expect(AdminRpcs.requests.has("BanUserAccount")).toBe(true)
			expect(AdminRpcs.requests.has("UnbanUserAccount")).toBe(true)
		})
	)
})
