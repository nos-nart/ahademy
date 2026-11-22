import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import {
	ScheduleEntry,
	ScheduleOverride,
	StudentScheduleSnapshot
} from "../domains/schedule/schema"
import {
	InvalidScheduleTimeRangeError,
	ScheduleEntryNotFoundError
} from "../errors"
import { ScheduleEntryId, ScheduleOverrideId, UserId } from "../ids"

export const GetStudentScheduleRpc = Rpc.make("GetStudentSchedule", {
	payload: {
		userId: UserId
	},
	success: StudentScheduleSnapshot
})

export const UpsertScheduleEntryRpc = Rpc.make("UpsertScheduleEntry", {
	payload: {
		userId: UserId,
		entry: ScheduleEntry
	},
	success: ScheduleEntry,
	error: InvalidScheduleTimeRangeError
})

export const DeleteScheduleEntryRpc = Rpc.make("DeleteScheduleEntry", {
	payload: {
		userId: UserId,
		entryId: ScheduleEntryId
	},
	success: Schema.Struct({
		deleted: Schema.Boolean
	})
})

export const UpsertScheduleOverrideRpc = Rpc.make("UpsertScheduleOverride", {
	payload: {
		userId: UserId,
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
		userId: UserId,
		overrideId: ScheduleOverrideId
	},
	success: Schema.Struct({
		deleted: Schema.Boolean
	})
})

export const SyncGuestScheduleRpc = Rpc.make("SyncGuestSchedule", {
	payload: {
		userId: UserId,
		entries: Schema.Array(ScheduleEntry),
		overrides: Schema.Array(ScheduleOverride)
	},
	success: StudentScheduleSnapshot,
	error: InvalidScheduleTimeRangeError
})

export const ReplaceStudentScheduleRpc = Rpc.make("ReplaceStudentSchedule", {
	payload: {
		userId: UserId,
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
