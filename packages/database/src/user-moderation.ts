import { eq } from "drizzle-orm"
import { Effect } from "effect"
import type { AhademyDrizzleDatabase } from "./client"
import { sessions, users } from "./schema"

export const persistUserBanInDb = (
	db: AhademyDrizzleDatabase,
	input: {
		readonly userId: string
		readonly banReason: string
		readonly banExpires: Date | null
		readonly updatedAt: Date
	}
): Effect.Effect<void> =>
	db
		.transaction((tx) =>
			Effect.gen(function*() {
				yield* tx
					.update(users)
					.set({
						banned: true,
						banReason: input.banReason,
						banExpires: input.banExpires,
						updatedAt: input.updatedAt
					})
					.where(eq(users.id, input.userId))
				yield* tx.delete(sessions).where(eq(sessions.userId, input.userId))
			})
		)
		.pipe(Effect.orDie)

export const persistUserUnbanInDb = (
	db: AhademyDrizzleDatabase,
	input: {
		readonly userId: string
		readonly updatedAt: Date
	}
): Effect.Effect<void> =>
	Effect.gen(function*() {
		yield* db
			.update(users)
			.set({
				banned: false,
				banReason: null,
				banExpires: null,
				updatedAt: input.updatedAt
			})
			.where(eq(users.id, input.userId))
			.pipe(Effect.orDie)
	})

export const persistTeacherVerificationRequestInDb = (
	db: AhademyDrizzleDatabase,
	input: {
		readonly userId: string
		readonly credentialNote: string
		readonly updatedAt: Date
	}
): Effect.Effect<void> =>
	Effect.gen(function*() {
		yield* db
			.update(users)
			.set({
				teacherVerificationStatus: "pending",
				verificationCredentialNote: input.credentialNote,
				updatedAt: input.updatedAt
			})
			.where(eq(users.id, input.userId))
			.pipe(Effect.orDie)
	})

export const persistTeacherVerificationReviewInDb = (
	db: AhademyDrizzleDatabase,
	input: {
		readonly userId: string
		readonly decision: string
		readonly reviewedByAdminId: string
		readonly reviewedAt: Date
	}
): Effect.Effect<void> =>
	Effect.gen(function*() {
		yield* db
			.update(users)
			.set({
				teacherVerificationStatus: input.decision,
				verifiedByAdminId: input.reviewedByAdminId,
				verifiedAt: input.reviewedAt,
				updatedAt: input.reviewedAt
			})
			.where(eq(users.id, input.userId))
			.pipe(Effect.orDie)
	})
