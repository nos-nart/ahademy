import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	ScheduleEntry,
	ScheduleNonEmptyEntryId,
	ScheduleNonEmptyOverrideId,
	ScheduleNonEmptyUserId,
	ScheduleOverride,
	StudentScheduleSnapshot
} from "../domains/schedule/schema"
import {
	InvalidScheduleTimeRangeError,
	ScheduleEntryNotFoundError
} from "../errors"

export const GetStudentScheduleRpc = Rpc.make("GetStudentSchedule", {
	payload: {
		userId: ScheduleNonEmptyUserId
	},
	success: StudentScheduleSnapshot
})

export const UpsertScheduleEntryRpc = Rpc.make("UpsertScheduleEntry", {
	payload: {
		userId: ScheduleNonEmptyUserId,
		entry: ScheduleEntry
	},
	success: ScheduleEntry,
	error: InvalidScheduleTimeRangeError
})

export const DeleteScheduleEntryRpc = Rpc.make("DeleteScheduleEntry", {
	payload: {
		userId: ScheduleNonEmptyUserId,
		entryId: ScheduleNonEmptyEntryId
	},
	success: Schema.Struct({
		deleted: Schema.Boolean
	})
})

export const UpsertScheduleOverrideRpc = Rpc.make("UpsertScheduleOverride", {
	payload: {
		userId: ScheduleNonEmptyUserId,
		override: ScheduleOverride
	},
	success: ScheduleOverride,
	error: Schema.Union([
		ScheduleEntryNotFoundError,
		InvalidScheduleTimeRangeError
	])
})

export const DeleteScheduleOverrideRpc = Rpc.make("DeleteScheduleOverride", {
	payload: {
		userId: ScheduleNonEmptyUserId,
		overrideId: ScheduleNonEmptyOverrideId
	},
	success: Schema.Struct({
		deleted: Schema.Boolean
	})
})

export const SyncGuestScheduleRpc = Rpc.make("SyncGuestSchedule", {
	payload: {
		userId: ScheduleNonEmptyUserId,
		entries: Schema.Array(ScheduleEntry),
		overrides: Schema.Array(ScheduleOverride)
	},
	success: StudentScheduleSnapshot,
	error: InvalidScheduleTimeRangeError
})

export const ReplaceStudentScheduleRpc = Rpc.make("ReplaceStudentSchedule", {
	payload: {
		userId: ScheduleNonEmptyUserId,
		entries: Schema.Array(ScheduleEntry),
		overrides: Schema.Array(ScheduleOverride)
	},
	success: StudentScheduleSnapshot,
	error: InvalidScheduleTimeRangeError
})

export const ScheduleRpcs = RpcGroup.make(
	GetStudentScheduleRpc,
	UpsertScheduleEntryRpc,
	DeleteScheduleEntryRpc,
	UpsertScheduleOverrideRpc,
	DeleteScheduleOverrideRpc,
	SyncGuestScheduleRpc,
	ReplaceStudentScheduleRpc
)
export type ScheduleRpcs = typeof ScheduleRpcs
