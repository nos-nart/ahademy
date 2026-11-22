import {
	type InvalidScheduleTimeRangeError,
	type ScheduleEntry,
	type ScheduleEntryId,
	type ScheduleEntryNotFoundError,
	type ScheduleOverride,
	type ScheduleOverrideId,
	ScheduleRpcs,
	type StudentScheduleSnapshot,
	type UserId
} from "@ahademy/domain"
import { Context, Effect } from "effect"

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
		return {
			GetStudentSchedule: ({ userId }) => store.getStudentSchedule(userId),
			UpsertScheduleEntry: (payload) => store.upsertScheduleEntry(payload),
			DeleteScheduleEntry: (payload) => store.deleteScheduleEntry(payload),
			UpsertScheduleOverride: (payload) =>
				store.upsertScheduleOverride(payload),
			DeleteScheduleOverride: (payload) =>
				store.deleteScheduleOverride(payload),
			SyncGuestSchedule: (payload) => store.syncGuestSchedule(payload),
			ReplaceStudentSchedule: (payload) => store.replaceStudentSchedule(payload)
		}
	})
)

export const ScheduleRpcLive = ScheduleRpcHandlersLive
