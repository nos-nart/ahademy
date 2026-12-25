import { pathToFileURL } from "node:url"
import { Effect, Schema } from "effect"
import { Pool } from "pg"

export const DEFAULT_LOCAL_DATABASE_URL =
	"postgresql://postgres:postgres@localhost:5432/ahademy"

export const UserRoleTarget = Schema.Literals(["admin", "user"])
export type UserRoleTarget = typeof UserRoleTarget.Type

export const PromotedUserRowSchema = Schema.Struct({
	id: Schema.String,
	email: Schema.String,
	name: Schema.NullOr(Schema.String),
	role: Schema.NullOr(Schema.String)
})
export type PromotedUserRow = typeof PromotedUserRowSchema.Type

export class PromoteAdminError extends Schema.TaggedError<PromoteAdminError>()(
	"PromoteAdminError",
	{
		reason: Schema.Literals([
			"MISSING_EMAIL",
			"INVALID_ARGUMENT",
			"USER_NOT_FOUND",
			"AMBIGUOUS_EMAIL",
			"DATABASE_ERROR"
		]),
		message: Schema.String
	}
) {}

export interface PromoteAdminCommand {
	readonly email: string
	readonly targetRole: UserRoleTarget
}

export const parsePromoteAdminArgs = (
	argv: ReadonlyArray<string>
): Effect.Effect<PromoteAdminCommand, PromoteAdminError> => {
	let targetRole: UserRoleTarget = "admin"
	let emailArg: string | undefined

	for (const rawArg of argv) {
		const trimmed = rawArg.trim()
		if (trimmed.length === 0 || trimmed === "--") {
			continue
		}
		if (trimmed === "--revoke" || trimmed === "--user") {
			targetRole = "user"
			continue
		}
		if (trimmed.startsWith("-")) {
			return Effect.fail(
				new PromoteAdminError({
					reason: "INVALID_ARGUMENT",
					message: `Unknown flag "${trimmed}". Supported flags: --revoke, --user.`
				})
			)
		}
		if (emailArg !== undefined) {
			return Effect.fail(
				new PromoteAdminError({
					reason: "INVALID_ARGUMENT",
					message: `Unexpected extra argument "${trimmed}". Pass exactly one user email.`
				})
			)
		}
		emailArg = trimmed.toLowerCase()
	}

	if (emailArg === undefined || !emailArg.includes("@")) {
		return Effect.fail(
			new PromoteAdminError({
				reason: "MISSING_EMAIL",
				message:
					"Provide a valid user email, for example: pnpm db:promote-admin student@ahademy.vn"
			})
		)
	}

	return Effect.succeed({
		email: emailArg,
		targetRole
	})
}

export const PROMOTE_USER_ROLE_SQL =
	"WITH matched AS (SELECT id FROM users WHERE LOWER(email) = LOWER($2) OR (normalized_email IS NOT NULL AND LOWER(normalized_email) = LOWER($2))) UPDATE users SET role = $1, updated_at = NOW() WHERE id IN (SELECT id FROM matched) AND (SELECT COUNT(*) FROM matched) = 1 RETURNING id, email, name, role"

export interface SqlRoleUpdateExecutor {
	readonly query: (
		sqlText: string,
		values: ReadonlyArray<string>
	) => Promise<{ readonly rows: ReadonlyArray<unknown> }>
}

export const setUserRoleByEmail = Effect.fn(
	"Database.setUserRoleByEmail"
)(function*(
	databaseUrl: string,
	email: string,
	targetRole: UserRoleTarget,
	executor?: SqlRoleUpdateExecutor | undefined
) {
	const normalizedEmail = email.trim().toLowerCase()
	if (normalizedEmail.length === 0 || !normalizedEmail.includes("@")) {
		return yield* new PromoteAdminError({
			reason: "MISSING_EMAIL",
			message:
				"Provide a valid user email, for example: pnpm db:promote-admin student@ahademy.vn"
		})
	}
	return yield* Effect.scoped(
		Effect.gen(function*() {
			const activeExecutor: SqlRoleUpdateExecutor =
				executor !== undefined
					? executor
					: yield* Effect.acquireRelease(
							Effect.sync(
								() => new Pool({ connectionString: databaseUrl, max: 1 })
							),
							(activePool) =>
								Effect.tryPromise({
									try: () => activePool.end(),
									catch: () => undefined
								}).pipe(Effect.ignore)
						)

			const queryResult = yield* Effect.tryPromise({
				try: () =>
					activeExecutor.query(PROMOTE_USER_ROLE_SQL, [
						targetRole,
						normalizedEmail
					]),
				catch: (cause) =>
					new PromoteAdminError({
						reason: "DATABASE_ERROR",
						message: `Failed to update user role in PostgreSQL: ${String(cause)}`
					})
			})

			if (queryResult.rows.length > 1) {
				return yield* new PromoteAdminError({
					reason: "AMBIGUOUS_EMAIL",
					message: `Multiple accounts matched email "${email}" (${queryResult.rows.length} rows). Resolve duplicate email/normalized_email records before changing roles.`
				})
			}

			const firstRow = queryResult.rows[0]
			if (firstRow === undefined) {
				return yield* new PromoteAdminError({
					reason: "USER_NOT_FOUND",
					message: `No account found with email "${email}". Sign up on /login first, then re-run this command.`
				})
			}

			return yield* Schema.decodeUnknownEffect(PromotedUserRowSchema)(
				firstRow
			).pipe(
				Effect.mapError(
					(cause) =>
						new PromoteAdminError({
							reason: "DATABASE_ERROR",
							message: `Unexpected user row returned from PostgreSQL: ${String(cause)}`
						})
				)
			)
		})
	)
})

const runCliFromProcess = async (): Promise<void> => {
	const program = Effect.gen(function*() {
		const command = yield* parsePromoteAdminArgs(process.argv.slice(2))
		const rawDbUrl = process.env.DATABASE_URL?.trim()
		const databaseUrl =
			rawDbUrl !== undefined && rawDbUrl.length > 0
				? rawDbUrl
				: DEFAULT_LOCAL_DATABASE_URL
		const updated = yield* setUserRoleByEmail(
			databaseUrl,
			command.email,
			command.targetRole
		)
		console.log(
			`[Ahademy DB] Updated ${updated.email} (${updated.name ?? "Unnamed"}) -> role="${updated.role ?? command.targetRole}"`
		)
	})

	const exit = await Effect.runPromiseExit(program)
	if (exit._tag === "Failure") {
		const failureReason = exit.cause.reasons.find(
			(reason) => reason._tag === "Fail"
		)
		const message =
			failureReason !== undefined && failureReason._tag === "Fail"
				? failureReason.error.message
				: String(exit.cause)
		console.error(`[Ahademy DB] ${message}`)
		process.exit(1)
	}
}

const entryArg = process.argv[1]
if (entryArg !== undefined && import.meta.url === pathToFileURL(entryArg).href) {
	void runCliFromProcess()
}
