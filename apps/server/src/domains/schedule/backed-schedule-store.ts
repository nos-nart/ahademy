import {
	ScheduleRepository,
	type ScheduleRepositoryService
} from "@ahademy/database"
import {
	ALL_ISO_WEEKDAYS,
	compareIsoDateStrings,
	isValidIsoDateString,
	SCHEDULE_MAX_UPDATED_AT_EPOCH_MS,
	SCHEDULE_MIN_UPDATED_AT_EPOCH_MS,
	type ScheduleEntry,
	type ScheduleOverride,
	validateScheduleTimeRange
} from "@ahademy/domain"
import { Effect, Layer } from "effect"
import { ScheduleStore } from "./schedule-store"

const assertNonEmptyTrimmedString = Effect.fnUntraced(function*(
	value: string,
	label: string
) {
	if (value.trim().length === 0) {
		return yield* Effect.die(
			new RangeError(`${label} must not be empty or whitespace-only.`)
		)
	}
})

const assertScheduleTimestampEpochMs = Effect.fnUntraced(function*(
	updatedAtEpochMs: number,
	label: string
) {
	if (
		!Number.isInteger(updatedAtEpochMs) ||
		updatedAtEpochMs < SCHEDULE_MIN_UPDATED_AT_EPOCH_MS ||
		updatedAtEpochMs > SCHEDULE_MAX_UPDATED_AT_EPOCH_MS
	) {
		return yield* Effect.die(
			new RangeError(
				`${label} updatedAtEpochMs (${String(updatedAtEpochMs)}) must be an integer between ${SCHEDULE_MIN_UPDATED_AT_EPOCH_MS} and ${SCHEDULE_MAX_UPDATED_AT_EPOCH_MS}.`
			)
		)
	}
})

const assertIsoDateString = Effect.fnUntraced(function*(
	value: string,
	label: string
) {
	if (!isValidIsoDateString(value)) {
		return yield* Effect.die(
			new RangeError(`${label} (${value}) must be a valid YYYY-MM-DD calendar date.`)
		)
	}
})

const assertScheduleEntryDirectBoundary = Effect.fnUntraced(function*(
	entry: ScheduleEntry
) {
	yield* validateScheduleTimeRange(entry.startMinute, entry.endMinute)
	yield* assertNonEmptyTrimmedString(entry.entryId, "ScheduleEntry.entryId")
	yield* assertNonEmptyTrimmedString(
		entry.title,
		`ScheduleEntry(${entry.entryId}).title`
	)
	if (entry._tag === "OneOffEntry") {
		yield* assertIsoDateString(entry.date, `ScheduleEntry(${entry.entryId}).date`)
	} else {
		if (
			entry.daysOfWeek.length === 0 ||
			entry.daysOfWeek.some((day) => !ALL_ISO_WEEKDAYS.includes(day))
		) {
			return yield* Effect.die(
				new RangeError(
					`ScheduleEntry(${entry.entryId}).daysOfWeek must contain at least one valid ISO weekday (1..7).`
				)
			)
		}
		if (entry.effectiveFrom !== undefined) {
			yield* assertIsoDateString(
				entry.effectiveFrom,
				`ScheduleEntry(${entry.entryId}).effectiveFrom`
			)
		}
		if (entry.effectiveUntil !== undefined) {
			yield* assertIsoDateString(
				entry.effectiveUntil,
				`ScheduleEntry(${entry.entryId}).effectiveUntil`
			)
		}
		if (
			entry.effectiveFrom !== undefined &&
			entry.effectiveUntil !== undefined &&
			compareIsoDateStrings(entry.effectiveFrom, entry.effectiveUntil) > 0
		) {
			return yield* Effect.die(
				new RangeError(
					`ScheduleEntry(${entry.entryId}) effectiveFrom (${entry.effectiveFrom}) must be on or before effectiveUntil (${entry.effectiveUntil}).`
				)
			)
		}
	}
	yield* assertScheduleTimestampEpochMs(
		entry.updatedAtEpochMs,
		`ScheduleEntry(${entry.entryId})`
	)
})

const assertScheduleOverrideDirectBoundary = Effect.fnUntraced(function*(
	override: ScheduleOverride
) {
	if (override._tag === "RescheduledOccurrence") {
		yield* validateScheduleTimeRange(
			override.replacementStartMinute,
			override.replacementEndMinute
		)
	}
	yield* assertNonEmptyTrimmedString(
		override.overrideId,
		"ScheduleOverride.overrideId"
	)
	yield* assertNonEmptyTrimmedString(
		override.entryId,
		`ScheduleOverride(${override.overrideId}).entryId`
	)
	yield* assertIsoDateString(
		override.occurrenceDate,
		`ScheduleOverride(${override.overrideId}).occurrenceDate`
	)
	if (override._tag === "RescheduledOccurrence") {
		yield* assertIsoDateString(
			override.replacementDate,
			`ScheduleOverride(${override.overrideId}).replacementDate`
		)
		if (override.patchedTitle !== undefined) {
			yield* assertNonEmptyTrimmedString(
				override.patchedTitle,
				`ScheduleOverride(${override.overrideId}).patchedTitle`
			)
		}
	}
	yield* assertScheduleTimestampEpochMs(
		override.updatedAtEpochMs,
		`ScheduleOverride(${override.overrideId})`
	)
})

const validateSchedulePayload = Effect.fnUntraced(function*(
	entries: ReadonlyArray<ScheduleEntry>,
	overrides: ReadonlyArray<ScheduleOverride>
) {
	for (const entry of entries) {
		yield* assertScheduleEntryDirectBoundary(entry)
	}
	for (const override of overrides) {
		yield* assertScheduleOverrideDirectBoundary(override)
	}
})

export const makeBackedScheduleStoreService = (
	repo: ScheduleRepositoryService
): ScheduleStore["Service"] =>
	ScheduleStore.of({
		getStudentSchedule: Effect.fn("ScheduleStore.getStudentSchedule")(function*(
			userId
		) {
			yield* assertNonEmptyTrimmedString(userId, "userId")
			return yield* repo.getStudentSchedule(userId)
		}),
		upsertScheduleEntry: Effect.fn("ScheduleStore.upsertScheduleEntry")(
			function*(input) {
				yield* assertNonEmptyTrimmedString(input.userId, "userId")
				yield* assertScheduleEntryDirectBoundary(input.entry)
				return yield* repo.upsertScheduleEntry(input.userId, input.entry)
			}
		),
		deleteScheduleEntry: Effect.fn("ScheduleStore.deleteScheduleEntry")(
			function*(input) {
				yield* assertNonEmptyTrimmedString(input.userId, "userId")
				yield* assertNonEmptyTrimmedString(input.entryId, "entryId")
				const deleted = yield* repo.deleteScheduleEntry(
					input.userId,
					input.entryId
				)
				return { deleted }
			}
		),
		upsertScheduleOverride: Effect.fn("ScheduleStore.upsertScheduleOverride")(
			function*(input) {
				yield* assertNonEmptyTrimmedString(input.userId, "userId")
				yield* assertScheduleOverrideDirectBoundary(input.override)
				return yield* repo.upsertScheduleOverride(input.userId, input.override)
			}
		),
		deleteScheduleOverride: Effect.fn("ScheduleStore.deleteScheduleOverride")(
			function*(input) {
				yield* assertNonEmptyTrimmedString(input.userId, "userId")
				yield* assertNonEmptyTrimmedString(input.overrideId, "overrideId")
				const deleted = yield* repo.deleteScheduleOverride(
					input.userId,
					input.overrideId
				)
				return { deleted }
			}
		),
		syncGuestSchedule: Effect.fn("ScheduleStore.syncGuestSchedule")(function*(
			input
		) {
			yield* assertNonEmptyTrimmedString(input.userId, "userId")
			yield* validateSchedulePayload(input.entries, input.overrides)
			return yield* repo.syncGuestSchedule(input.userId, {
				entries: input.entries,
				overrides: input.overrides
			})
		}),
		replaceStudentSchedule: Effect.fn("ScheduleStore.replaceStudentSchedule")(
			function*(input) {
				yield* assertNonEmptyTrimmedString(input.userId, "userId")
				yield* validateSchedulePayload(input.entries, input.overrides)
				return yield* repo.replaceStudentSchedule(input.userId, {
					entries: input.entries,
					overrides: input.overrides
				})
			}
		)
	})

export const BackedScheduleStoreLive: Layer.Layer<
	ScheduleStore,
	never,
	ScheduleRepository
> = Layer.effect(
	ScheduleStore,
	Effect.gen(function*() {
		const repo = yield* ScheduleRepository
		return makeBackedScheduleStoreService(repo)
	})
)

export const makeBackedScheduleStoreLayer = (
	repo: ScheduleRepositoryService
): Layer.Layer<ScheduleStore> =>
	Layer.sync(ScheduleStore, () => makeBackedScheduleStoreService(repo))
