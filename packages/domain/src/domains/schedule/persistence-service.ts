import { Context, type Effect } from "effect"
import type { ScheduleSyncError } from "../../errors"
import type {
	ScheduleEntryId,
	ScheduleOverrideId,
	UserId
} from "../../ids"
import type {
	ScheduleEntry,
	ScheduleOverride,
	StudentScheduleSnapshot
} from "./schema"

export const STUDENT_SCHEDULE_STORAGE_KEY = "ahademy.student-schedule.v1"

export interface SchedulePersistenceService {
	readonly loadLocalSnapshot: () => Effect.Effect<StudentScheduleSnapshot>
	readonly saveLocalSnapshot: (
		snapshot: StudentScheduleSnapshot
	) => Effect.Effect<void>
	readonly clearLocalSnapshot: () => Effect.Effect<void>
	readonly syncGuestSchedule: (
		userId: UserId,
		snapshot: StudentScheduleSnapshot
	) => Effect.Effect<StudentScheduleSnapshot, ScheduleSyncError>
	readonly upsertEntry: (
		userId: UserId,
		entry: ScheduleEntry
	) => Effect.Effect<ScheduleEntry, ScheduleSyncError>
	readonly deleteEntry: (
		userId: UserId,
		entryId: ScheduleEntryId
	) => Effect.Effect<void, ScheduleSyncError>
	readonly upsertOverride: (
		userId: UserId,
		override: ScheduleOverride
	) => Effect.Effect<ScheduleOverride, ScheduleSyncError>
	readonly deleteOverride: (
		userId: UserId,
		overrideId: ScheduleOverrideId
	) => Effect.Effect<void, ScheduleSyncError>
	readonly replaceSchedule: (
		userId: UserId,
		snapshot: StudentScheduleSnapshot
	) => Effect.Effect<StudentScheduleSnapshot, ScheduleSyncError>
}

export const SchedulePersistenceService =
	Context.Service<SchedulePersistenceService>(
		"@ahademy/domain/SchedulePersistenceService"
	)
