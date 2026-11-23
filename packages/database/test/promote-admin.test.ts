import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { parsePromoteAdminArgs } from "../src/promote-admin"

describe("parsePromoteAdminArgs", () => {
	it.effect("parses email for admin promotion and normalizes case", () =>
		Effect.gen(function*() {
			const parsed = yield* parsePromoteAdminArgs(["  Boss@Ahademy.VN  "])
			expect(parsed).toEqual({
				email: "boss@ahademy.vn",
				targetRole: "admin"
			})
		})
	)

	it.effect("supports --revoke flag and -- separator to demote back to user", () =>
		Effect.gen(function*() {
			const parsed = yield* parsePromoteAdminArgs([
				"--",
				"--revoke",
				"boss@ahademy.vn"
			])
			expect(parsed).toEqual({
				email: "boss@ahademy.vn",
				targetRole: "user"
			})
		})
	)

	it.effect("fails with MISSING_EMAIL when email argument is missing or invalid", () =>
		Effect.gen(function*() {
			const missing = yield* Effect.flip(parsePromoteAdminArgs([]))
			expect(missing.reason).toBe("MISSING_EMAIL")

			const invalid = yield* Effect.flip(parsePromoteAdminArgs(["not-an-email"]))
			expect(invalid.reason).toBe("MISSING_EMAIL")
		})
	)
})
