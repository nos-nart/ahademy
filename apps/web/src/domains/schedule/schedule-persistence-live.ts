import {
	decodeStudentScheduleSnapshotJson,
	encodeStudentScheduleSnapshotJson,
	ScheduleEntry,
	type ScheduleEntryId,
	ScheduleOverride,
	type ScheduleOverrideId,
	SchedulePersistenceService,
	ScheduleSyncError,
	StorageService,
	STUDENT_SCHEDULE_STORAGE_KEY,
	StudentScheduleSnapshot,
	type UserId
} from "@ahademy/domain"
import { Effect, Layer, Option, Schema } from "effect"
import {
	type AhademyRpcCallOptions,
	callAhademyRpc
} from "../../shared/rpc-client"

const DeleteScheduleAckSchema = Schema.Struct({
	deleted: Schema.Boolean
})

const decodeSnapshot = Schema.decodeUnknownOption(StudentScheduleSnapshot)
const decodeEntry = Schema.decodeUnknownOption(ScheduleEntry)
const decodeOverride = Schema.decodeUnknownOption(ScheduleOverride)
const decodeDeleteAck = Schema.decodeUnknownOption(DeleteScheduleAckSchema)

const encodeEntry = Schema.encodeSync(ScheduleEntry)
const encodeOverride = Schema.encodeSync(ScheduleOverride)
const encodeSnapshot = Schema.encodeSync(StudentScheduleSnapshot)

function failSync(operation: string, message: string): ScheduleSyncError {
	return new ScheduleSyncError({ operation, message })
}

export function createSchedulePersistenceServiceLive(
	options?: AhademyRpcCallOptions | undefined
): Layer.Layer<SchedulePersistenceService, never, StorageService> {
	return Layer.effect(
		SchedulePersistenceService,
		Effect.gen(function*() {
			const storage = yield* StorageService

			return SchedulePersistenceService.of({
				loadLocalSnapshot: () =>
					Effect.gen(function*() {
						const raw = yield* storage.getItem(STUDENT_SCHEDULE_STORAGE_KEY)
						return decodeStudentScheduleSnapshotJson(raw)
					}),

				saveLocalSnapshot: (snapshot: StudentScheduleSnapshot) =>
					storage.setItem(
						STUDENT_SCHEDULE_STORAGE_KEY,
						encodeStudentScheduleSnapshotJson(snapshot)
					),

				clearLocalSnapshot: () =>
					storage.removeItem(STUDENT_SCHEDULE_STORAGE_KEY),

				syncGuestSchedule: (
					userId: UserId,
					snapshot: StudentScheduleSnapshot
				) =>
					Effect.gen(function*() {
						const encoded = encodeSnapshot(snapshot)
						const raw = yield* Effect.promise(() =>
							callAhademyRpc(
								"SyncGuestSchedule",
								{
									userId,
									entries: encoded.entries,
									overrides: encoded.overrides
								},
								options
							)
						)
						if (raw === null) {
							return yield* failSync(
								"syncGuestSchedule",
								"Schedule sync request failed or returned no data."
							)
						}
						const decoded = decodeSnapshot(raw)
						if (Option.isNone(decoded)) {
							return yield* failSync(
								"syncGuestSchedule",
								"Invalid schedule snapshot payload from server."
							)
						}
						return decoded.value
					}),

				upsertEntry: (userId: UserId, entry: ScheduleEntry) =>
					Effect.gen(function*() {
						const raw = yield* Effect.promise(() =>
							callAhademyRpc(
								"UpsertScheduleEntry",
								{
									userId,
									entry: encodeEntry(entry)
								},
								options
							)
						)
						if (raw === null) {
							return yield* failSync(
								"upsertEntry",
								"Could not save schedule entry to server."
							)
						}
						const decoded = decodeEntry(raw)
						if (Option.isNone(decoded)) {
							return yield* failSync(
								"upsertEntry",
								"Invalid schedule entry payload from server."
							)
						}
						return decoded.value
					}),

				deleteEntry: (userId: UserId, entryId: ScheduleEntryId) =>
					Effect.gen(function*() {
						const raw = yield* Effect.promise(() =>
							callAhademyRpc(
								"DeleteScheduleEntry",
								{
									userId,
									entryId
								},
								options
							)
						)
						if (raw === null || Option.isNone(decodeDeleteAck(raw))) {
							return yield* failSync(
								"deleteEntry",
								"Could not delete schedule entry on server."
							)
						}
					}),

				upsertOverride: (userId: UserId, override: ScheduleOverride) =>
					Effect.gen(function*() {
						const raw = yield* Effect.promise(() =>
							callAhademyRpc(
								"UpsertScheduleOverride",
								{
									userId,
									override: encodeOverride(override)
								},
								options
							)
						)
						if (raw === null) {
							return yield* failSync(
								"upsertOverride",
								"Could not save schedule override to server."
							)
						}
						const decoded = decodeOverride(raw)
						if (Option.isNone(decoded)) {
							return yield* failSync(
								"upsertOverride",
								"Invalid schedule override payload from server."
							)
						}
						return decoded.value
					}),

				deleteOverride: (userId: UserId, overrideId: ScheduleOverrideId) =>
					Effect.gen(function*() {
						const raw = yield* Effect.promise(() =>
							callAhademyRpc(
								"DeleteScheduleOverride",
								{
									userId,
									overrideId
								},
								options
							)
						)
						if (raw === null || Option.isNone(decodeDeleteAck(raw))) {
							return yield* failSync(
								"deleteOverride",
								"Could not delete schedule override on server."
							)
						}
					}),

				replaceSchedule: (
					userId: UserId,
					snapshot: StudentScheduleSnapshot
				) =>
					Effect.gen(function*() {
						const encoded = encodeSnapshot(snapshot)
						const raw = yield* Effect.promise(() =>
							callAhademyRpc(
								"ReplaceStudentSchedule",
								{
									userId,
									entries: encoded.entries,
									overrides: encoded.overrides
								},
								options
							)
						)
						if (raw === null) {
							return yield* failSync(
								"replaceSchedule",
								"Could not replace schedule snapshot on server."
							)
						}
						const decoded = decodeSnapshot(raw)
						if (Option.isNone(decoded)) {
							return yield* failSync(
								"replaceSchedule",
								"Invalid replaced schedule snapshot from server."
							)
						}
						return decoded.value
					})
			})
		})
	)
}

export const SchedulePersistenceServiceLive: Layer.Layer<
	SchedulePersistenceService,
	never,
	StorageService
> = createSchedulePersistenceServiceLive()
