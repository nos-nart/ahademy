import * as PgClient from "@effect/sql-pg/PgClient"
import { describe, expect, it } from "@effect/vitest"
import * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Effect, Stream } from "effect"
import { Reactivity } from "effect/reactivity"
import { SqlClient } from "effect/sql"
import {
	persistTeacherVerificationRequestInDb,
	persistTeacherVerificationReviewInDb,
	persistUserBanInDb,
	persistUserUnbanInDb
} from "../src/index"

describe("user moderation PostgreSQL persistence helpers", () => {
	it.effect(
		"persists bans (and revokes sessions), unbans, and teacher verification request/review updates",
		() =>
			Effect.gen(function*() {
				const queries: Array<{
					readonly sql: string
					readonly params: ReadonlyArray<unknown>
				}> = []

				const connection = {
					execute: (sqlText: string, params: ReadonlyArray<unknown>) =>
						Effect.sync(() => {
							queries.push({ sql: sqlText, params })
							return []
						}),
					executeRaw: (sqlText: string, params: ReadonlyArray<unknown>) =>
						Effect.sync(() => {
							queries.push({ sql: sqlText, params })
							return []
						}),
					executeStream: () => Stream.empty,
					executeValues: (sqlText: string, params: ReadonlyArray<unknown>) =>
						Effect.sync(() => {
							queries.push({ sql: sqlText, params })
							return []
						}),
					executeValuesUnprepared: (
						sqlText: string,
						params: ReadonlyArray<unknown>
					) =>
						Effect.sync(() => {
							queries.push({ sql: sqlText, params })
							return []
						}),
					executeUnprepared: (sqlText: string, params: ReadonlyArray<unknown>) =>
						Effect.sync(() => {
							queries.push({ sql: sqlText, params })
							return []
						})
				}

				const sqlClient = yield* SqlClient.make({
					acquirer: Effect.succeed(connection),
					compiler: PgClient.makeCompiler(),
					driver: "mock-pg",
					spanAttributes: [],
					beginTransaction: "BEGIN",
					commit: "COMMIT",
					rollback: "ROLLBACK",
					savepoint: (name) => `SAVEPOINT ${name}`,
					releaseSavepoint: (name) => `RELEASE SAVEPOINT ${name}`,
					rollbackSavepoint: (name) => `ROLLBACK TO SAVEPOINT ${name}`
				}).pipe(Effect.provide(Reactivity.layer))

				let pgClientRef!: PgClient.PgClient
				const pgClient: PgClient.PgClient = Object.assign(
					<A extends object = Record<string, unknown>>(
						strings: TemplateStringsArray,
						...args: ReadonlyArray<unknown>
					) => sqlClient<A>(strings, ...args),
					sqlClient,
					{
						[PgClient.TypeId]: PgClient.TypeId,
						config: {},
						json: (value: unknown) => sqlClient`${String(value)}`,
						listen: () => Effect.die(new Error("not used")),
						notify: () => Effect.void,
						poolStats: Effect.succeed({
							idle: 0,
							used: 1,
							acquiring: 0,
							pending: 0,
							min: 1,
							max: 1
						}),
						queryTextValues: () => Effect.die(new Error("not used")),
						get safe(): PgClient.PgClient {
							return pgClientRef
						},
						withoutTransforms(): PgClient.PgClient {
							return pgClientRef
						}
					}
				)
				pgClientRef = pgClient
				Object.defineProperty(pgClient, "safe", {
					get: () => pgClientRef,
					configurable: true
				})

				const db = yield* PgDrizzle.makeWithDefaults().pipe(
					Effect.provideService(PgClient.PgClient, pgClient)
				)

				const updatedAt = new Date("2026-12-07T00:00:00.000Z")
				const banExpires = new Date("2026-12-14T00:00:00.000Z")

				yield* persistUserBanInDb(db, {
					userId: "user-banned-1",
					banReason: "Spam",
					banExpires,
					updatedAt
				})
				expect(queries).toHaveLength(4)
				expect(queries[0]?.sql).toBe("BEGIN")
				expect(queries[1]?.sql).toContain('update "users" set')
				expect(queries[1]?.params).toContain(true)
				expect(queries[1]?.params).toContain("Spam")
				expect(queries[1]?.params).toContain("user-banned-1")
				expect(queries[2]?.sql).toContain('delete from "sessions"')
				expect(queries[2]?.params).toEqual(["user-banned-1"])
				expect(queries[3]?.sql).toBe("COMMIT")

				yield* persistUserUnbanInDb(db, {
					userId: "user-banned-1",
					updatedAt
				})
				expect(queries).toHaveLength(5)
				expect(queries[4]?.sql).toContain('update "users" set')
				expect(queries[4]?.params).toContain(false)

				yield* persistTeacherVerificationRequestInDb(db, {
					userId: "teacher-1",
					credentialNote: "BSc Physics",
					updatedAt
				})
				expect(queries).toHaveLength(6)
				expect(queries[5]?.sql).toContain("teacher_verification_status")
				expect(queries[5]?.params).toContain("pending")
				expect(queries[5]?.params).toContain("BSc Physics")

				yield* persistTeacherVerificationReviewInDb(db, {
					userId: "teacher-1",
					decision: "verified",
					reviewedByAdminId: "admin-1",
					reviewedAt: updatedAt
				})
				expect(queries).toHaveLength(7)
				expect(queries[6]?.sql).toContain("verified_by_admin_id")
				expect(queries[6]?.params).toContain("verified")
				expect(queries[6]?.params).toContain("admin-1")
			})
	)
})
