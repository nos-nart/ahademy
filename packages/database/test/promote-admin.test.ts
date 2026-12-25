import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import {
	parsePromoteAdminArgs,
	PROMOTE_USER_ROLE_SQL,
	setUserRoleByEmail
} from "../src/promote-admin"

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

			const typoFlag = yield* Effect.flip(
				parsePromoteAdminArgs(["--revoek", "boss@ahademy.vn"])
			)
			expect(typoFlag.reason).toBe("INVALID_ARGUMENT")

			const extraArg = yield* Effect.flip(
				parsePromoteAdminArgs(["boss@ahademy.vn", "second@ahademy.vn"])
			)
			expect(extraArg.reason).toBe("INVALID_ARGUMENT")
		})
	)

	it.effect(
		"matches both email and normalized_email in SQL when promoting or revoking admin role",
		() =>
			Effect.gen(function*() {
				expect(PROMOTE_USER_ROLE_SQL).toContain(
					"WHERE LOWER(email) = LOWER($2) OR (normalized_email IS NOT NULL AND LOWER(normalized_email) = LOWER($2))"
				)

				let calledForBlankEmail = false
				const blankEmailError = yield* Effect.flip(
					setUserRoleByEmail("postgresql://unused/ahademy", "   ", "admin", {
						query: async () => {
							calledForBlankEmail = true
							return { rows: [] }
						}
					})
				)
				expect(blankEmailError.reason).toBe("MISSING_EMAIL")
				expect(calledForBlankEmail).toBe(false)

				const capturedCalls: Array<{
					readonly sql: string
					readonly values: ReadonlyArray<string>
				}> = []

				const promoted = yield* setUserRoleByEmail(
					"postgresql://unused/ahademy",
					"  BossName@gmail.com ",
					"admin",
					{
						query: async (sqlText, values) => {
							capturedCalls.push({ sql: sqlText, values })
							return {
								rows: [
									{
										id: "u-harmony-1",
										email: "boss.name@gmail.com",
										name: "Boss Admin",
										role: "admin"
									}
								]
							}
						}
					}
				)

				expect(capturedCalls).toEqual([
					{
						sql: PROMOTE_USER_ROLE_SQL,
						values: ["admin", "bossname@gmail.com"]
					}
				])
				expect(promoted).toEqual({
					id: "u-harmony-1",
					email: "boss.name@gmail.com",
					name: "Boss Admin",
					role: "admin"
				})

				const notFound = yield* Effect.flip(
					setUserRoleByEmail(
						"postgresql://unused/ahademy",
						"nobody@ahademy.vn",
						"admin",
						{
							query: async () => ({ rows: [] })
						}
					)
				)
				expect(notFound.reason).toBe("USER_NOT_FOUND")

				expect(PROMOTE_USER_ROLE_SQL).toContain("COUNT(*) FROM matched) = 1")
				const ambiguous = yield* Effect.flip(
					setUserRoleByEmail(
						"postgresql://unused/ahademy",
						"dup@ahademy.vn",
						"admin",
						{
							query: async () => ({
								rows: [
									{ id: "u-1", email: "dup@ahademy.vn", name: "A", role: "admin" },
									{ id: "u-2", email: "d.u.p@ahademy.vn", name: "B", role: "admin" }
								]
							})
						}
					)
				)
				expect(ambiguous.reason).toBe("AMBIGUOUS_EMAIL")
			})
	)
})
