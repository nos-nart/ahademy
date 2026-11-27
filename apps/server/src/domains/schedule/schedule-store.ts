import {
	type InvalidScheduleTimeRangeError,
	type ScheduleEntry,
	type ScheduleEntryId,
	type ScheduleEntryNotFoundError,
	ScheduleNonEmptyUserId,
	type ScheduleOverride,
	type ScheduleOverrideId,
	ScheduleRpcs,
	type StudentScheduleSnapshot,
	type UserId
} from "@ahademy/domain"
import { Context, Effect } from "effect"
import {
	requireVerifiedRpcUserActor,
	RpcSessionAuth
} from "../admin/current-auth-actor"

export class ScheduleStore extends Context.Service<
	ScheduleStore,
	{
		readonly getStudentSchedule: (
			userId: UserId
		) => Effect.Effect<StudentScheduleSnapshot>
		readonly upsertScheduleEntry: (input: {
			readonly userId: UserId
			readonly entry: ScheduleEntry
		}) => Effect.Effect<ScheduleEntry, InvalidScheduleTimeRangeError>
		readonly deleteScheduleEntry: (input: {
			readonly userId: UserId
			readonly entryId: ScheduleEntryId
		}) => Effect.Effect<{ readonly deleted: boolean }>
		readonly upsertScheduleOverride: (input: {
			readonly userId: UserId
			readonly override: ScheduleOverride
		}) => Effect.Effect<
			ScheduleOverride,
			ScheduleEntryNotFoundError | InvalidScheduleTimeRangeError
		>
		readonly deleteScheduleOverride: (input: {
			readonly userId: UserId
			readonly overrideId: ScheduleOverrideId
		}) => Effect.Effect<{ readonly deleted: boolean }>
		readonly syncGuestSchedule: (input: {
			readonly userId: UserId
			readonly entries: ReadonlyArray<ScheduleEntry>
			readonly overrides: ReadonlyArray<ScheduleOverride>
		}) => Effect.Effect<StudentScheduleSnapshot, InvalidScheduleTimeRangeError>
		readonly replaceStudentSchedule: (input: {
			readonly userId: UserId
			readonly entries: ReadonlyArray<ScheduleEntry>
			readonly overrides: ReadonlyArray<ScheduleOverride>
		}) => Effect.Effect<StudentScheduleSnapshot, InvalidScheduleTimeRangeError>
	}
>()("@ahademy/server/ScheduleStore") {}

export const ScheduleRpcHandlersLive = ScheduleRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* ScheduleStore
		const sessionAuth = yield* RpcSessionAuth
		return {
			GetStudentSchedule: (_payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.getStudentSchedule(
						ScheduleNonEmptyUserId.makeUnsafe(actor.id)
					)
				}),
			UpsertScheduleEntry: ({ entry }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.upsertScheduleEntry({
						userId: ScheduleNonEmptyUserId.makeUnsafe(actor.id),
						entry
					})
				}),
			DeleteScheduleEntry: ({ entryId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.deleteScheduleEntry({
						userId: ScheduleNonEmptyUserId.makeUnsafe(actor.id),
						entryId
					})
				}),
			UpsertScheduleOverride: ({ override }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.upsertScheduleOverride({
						userId: ScheduleNonEmptyUserId.makeUnsafe(actor.id),
						override
					})
				}),
			DeleteScheduleOverride: ({ overrideId }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.deleteScheduleOverride({
						userId: ScheduleNonEmptyUserId.makeUnsafe(actor.id),
						overrideId
					})
				}),
			SyncGuestSchedule: ({ entries, overrides }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.syncGuestSchedule({
						userId: ScheduleNonEmptyUserId.makeUnsafe(actor.id),
						entries,
						overrides
					})
				}),
			ReplaceStudentSchedule: ({ entries, overrides }, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.replaceStudentSchedule({
						userId: ScheduleNonEmptyUserId.makeUnsafe(actor.id),
						entries,
						overrides
					})
				})
		}
	})
)

export const ScheduleRpcLive = ScheduleRpcHandlersLive
