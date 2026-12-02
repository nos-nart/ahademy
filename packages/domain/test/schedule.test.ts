import { Effect, Schema } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	addDaysIsoDate,
	AhademyRpcs,
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	compareIsoDateStrings,
	computeCategoryWeeklyMinutes,
	createDefaultUserAcademicProfile,
	decodeStudentScheduleSnapshotJson,
	EMPTY_STUDENT_SCHEDULE_SNAPSHOT,
	encodeStudentScheduleSnapshotJson,
	ExamId,
	formatScheduleMinute,
	getIsoWeekdayForDate,
	getMondayOfWeekIsoDate,
	getMonthGridRange,
	getScheduleTimeRangeError,
	groupSpecialDaysByDate,
	IsoDateString,
	PendingRecurringScopeAction,
	projectScheduleRange,
	RecurringWeeklyEntry,
	resolveSpecialDaysInRange,
	SCHEDULE_CATEGORY_STYLE_TABLE,
	SCHEDULE_MAX_UPDATED_AT_EPOCH_MS,
	SCHEDULE_MIN_UPDATED_AT_EPOCH_MS,
	ScheduleEntry,
	ScheduleEntryId,
	ScheduleEntryNotFoundError,
	ScheduleMinute,
	ScheduleNonEmptyEntryId,
	ScheduleNonEmptyOverrideId,
	ScheduleNonEmptyTrimmedString,
	ScheduleNonEmptyUserId,
	ScheduleOverride,
	ScheduleOverrideId,
	ScheduleRpcs,
	ScheduleSyncError,
	ScheduleTimestampEpochMs,
	ScheduleViewMode,
	selectUpcomingOccurrences,
	shiftIsoDateByMonths,
	UpsertScheduleEntryRpc,
	UserAcademicProfile,
	UserId,
	validateScheduleTimeRange,
	VIETNAM_LUNAR_SPECIAL_DAYS,
	VIETNAM_SOLAR_SPECIAL_DAYS
} from "../src/index"

const makeEntryId = (raw: string) => ScheduleEntryId.makeUnsafe(raw)
const makeOverrideId = (raw: string) => ScheduleOverrideId.makeUnsafe(raw)

describe("Schedule domain schemas and date/time helpers", () => {
	it("validates IsoDateString against real calendar dates including leap years", () => {
		const decode = Schema.decodeUnknownSync(IsoDateString)

		expect(decode("2024-02-29")).toBe("2024-02-29")
		expect(decode("2026-11-23")).toBe("2026-11-23")
		expect(decode("2026-01-31")).toBe("2026-01-31")
		expect(decode("2026-12-31")).toBe("2026-12-31")

		expect(() => decode("2026-02-29")).toThrow()
		expect(() => decode("2026-04-31")).toThrow()
		expect(() => decode("2026-13-01")).toThrow()
		expect(() => decode("2026-00-10")).toThrow()
		expect(() => decode("2026-11-00")).toThrow()
		expect(() => decode("2026/11/23")).toThrow()
		expect(() => decode("not-a-date")).toThrow()
	})

	it("performs deterministic UTC date arithmetic and weekday calculation", () => {
		expect(addDaysIsoDate("2024-02-28", 1)).toBe("2024-02-29")
		expect(addDaysIsoDate("2024-02-29", 1)).toBe("2024-03-01")
		expect(addDaysIsoDate("2026-12-31", 1)).toBe("2027-01-01")
		expect(addDaysIsoDate("2026-01-01", -1)).toBe("2025-12-31")

		// 2026-11-23 is Monday (1), 2026-11-29 is Sunday (7)
		expect(getIsoWeekdayForDate("2026-11-23")).toBe(1)
		expect(getIsoWeekdayForDate("2026-11-28")).toBe(6)
		expect(getIsoWeekdayForDate("2026-11-29")).toBe(7)

		expect(getMondayOfWeekIsoDate("2026-11-23")).toBe("2026-11-23")
		expect(getMondayOfWeekIsoDate("2026-11-26")).toBe("2026-11-23")
		expect(getMondayOfWeekIsoDate("2026-11-29")).toBe("2026-11-23")

		expect(compareIsoDateStrings("2026-11-23", "2026-11-24")).toBe(-1)
		expect(compareIsoDateStrings("2026-11-23", "2026-11-23")).toBe(0)
		expect(compareIsoDateStrings("2026-11-25", "2026-11-24")).toBe(1)
	})

	it("validates ScheduleMinute and rejects invalid time ranges", async () => {
		const decodeMinute = Schema.decodeUnknownSync(ScheduleMinute)
		expect(decodeMinute(0)).toBe(0)
		expect(decodeMinute(450)).toBe(450)
		expect(decodeMinute(1440)).toBe(1440)
		expect(() => decodeMinute(455)).toThrow()
		expect(() => decodeMinute(-15)).toThrow()
		expect(() => decodeMinute(1455)).toThrow()

		expect(formatScheduleMinute(0)).toBe("00:00")
		expect(formatScheduleMinute(450)).toBe("07:30")
		expect(formatScheduleMinute(1440)).toBe("24:00")

		expect(getScheduleTimeRangeError(450, 540)).toBeNull()
		expect(getScheduleTimeRangeError(450, 450)?._tag).toBe(
			"InvalidScheduleTimeRangeError"
		)
		expect(getScheduleTimeRangeError(540, 450)?._tag).toBe(
			"InvalidScheduleTimeRangeError"
		)
		expect(getScheduleTimeRangeError(455, 540)?._tag).toBe(
			"InvalidScheduleTimeRangeError"
		)
		expect(getScheduleTimeRangeError(-15, 60)?._tag).toBe(
			"InvalidScheduleTimeRangeError"
		)
		expect(getScheduleTimeRangeError(1425, 1455)?._tag).toBe(
			"InvalidScheduleTimeRangeError"
		)

		const ok = await Effect.runPromise(validateScheduleTimeRange(450, 540))
		expect(ok).toEqual({ startMinute: 450, endMinute: 540 })

		const err = await Effect.runPromise(
			Effect.flip(validateScheduleTimeRange(540, 450))
		)
		expect(err._tag).toBe("InvalidScheduleTimeRangeError")
	})

	it("provides semantic category styles without banned radius or shadow tokens", () => {
		for (const category of ALL_SCHEDULE_BLOCK_CATEGORIES) {
			const spec = SCHEDULE_CATEGORY_STYLE_TABLE[category]
			expect(spec.category).toBe(category)
			const allClasses = [
				spec.accentBorderClass,
				spec.tintSurfaceClass,
				spec.dotClass,
				spec.badgeClass,
				spec.inkClass
			].join(" ")
			expect(allClasses).not.toMatch(/rounded-(md|lg|xl|2xl|3xl)/)
			expect(allClasses).not.toMatch(/shadow-(xs|sm|md|lg)/)
		}
	})

	it("encodes and decodes snapshots and safely recovers corrupt local JSON", () => {
		const snapshot = {
			entries: [
				{
					_tag: "RecurringWeeklyEntry" as const,
					entryId: makeEntryId("entry-math"),
					title: "Toán 12",
					category: "school_class" as const,
					subject: "math" as const,
					startMinute: 450,
					endMinute: 540,
					daysOfWeek: [1, 3, 5] as const,
					updatedAtEpochMs: 1000
				}
			],
			overrides: [
				{
					_tag: "CancelledOccurrence" as const,
					overrideId: makeOverrideId("ov-1"),
					entryId: makeEntryId("entry-math"),
					occurrenceDate: "2026-11-25",
					updatedAtEpochMs: 1005
				}
			]
		}

		const encoded = encodeStudentScheduleSnapshotJson(snapshot)
		expect(decodeStudentScheduleSnapshotJson(encoded)).toEqual(snapshot)
		expect(decodeStudentScheduleSnapshotJson(null)).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)
		expect(decodeStudentScheduleSnapshotJson(undefined)).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)
		expect(decodeStudentScheduleSnapshotJson("   ")).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)
		expect(decodeStudentScheduleSnapshotJson("{corrupt json")).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)
		expect(
			decodeStudentScheduleSnapshotJson('{"entries":[{"bad":true}]}')
		).toEqual(EMPTY_STUDENT_SCHEDULE_SNAPSHOT)

		const invertedOneOffJson = JSON.stringify({
			entries: [
				{
					_tag: "OneOffEntry",
					entryId: "entry-inverted",
					title: "Inverted block",
					category: "study_block",
					date: "2026-11-24",
					startMinute: 600,
					endMinute: 540,
					updatedAtEpochMs: 100
				}
			],
			overrides: []
		})
		expect(decodeStudentScheduleSnapshotJson(invertedOneOffJson)).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)

		const zeroLengthRecurringJson = JSON.stringify({
			entries: [
				{
					_tag: "RecurringWeeklyEntry",
					entryId: "entry-zero",
					title: "Zero block",
					category: "school_class",
					daysOfWeek: [1],
					startMinute: 480,
					endMinute: 480,
					updatedAtEpochMs: 100
				}
			],
			overrides: []
		})
		expect(decodeStudentScheduleSnapshotJson(zeroLengthRecurringJson)).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)

		const invertedRescheduleJson = JSON.stringify({
			entries: [],
			overrides: [
				{
					_tag: "RescheduledOccurrence",
					overrideId: "ov-inverted",
					entryId: "entry-math",
					occurrenceDate: "2026-11-25",
					replacementDate: "2026-11-26",
					replacementStartMinute: 720,
					replacementEndMinute: 660,
					updatedAtEpochMs: 100
				}
			]
		})
		expect(decodeStudentScheduleSnapshotJson(invertedRescheduleJson)).toEqual(
			EMPTY_STUDENT_SCHEDULE_SNAPSHOT
		)
	})
})

describe("projectScheduleRange, category totals, and Next Up selection", () => {
	const entries: ReadonlyArray<ScheduleEntry> = [
		{
			_tag: "RecurringWeeklyEntry",
			entryId: makeEntryId("rec-math"),
			title: "Toán nâng cao",
			category: "school_class",
			subject: "math",
			teacherOrHost: "Thầy Minh",
			locationOrLink: "Phòng 302",
			startMinute: 450,
			endMinute: 540,
			daysOfWeek: [1, 3, 5, 7],
			effectiveFrom: "2026-11-23",
			effectiveUntil: "2026-12-06",
			updatedAtEpochMs: 100
		},
		{
			_tag: "OneOffEntry",
			entryId: makeEntryId("one-exam"),
			title: "Thi thử Vật lí",
			category: "exam_deadline",
			subject: "physics",
			linkedExamId: ExamId.makeUnsafe("exam-phys-1"),
			startMinute: 840,
			endMinute: 930,
			date: "2026-11-26",
			updatedAtEpochMs: 101
		}
	]

	it("projects 6-day (Mon-Sat) vs 7-day (Mon-Sun) windows and respects effective date bounds", () => {
		const sixDays = projectScheduleRange(entries, [], "2026-11-23", 6)
		expect(sixDays.map((item) => item.date)).toEqual([
			"2026-11-23",
			"2026-11-25",
			"2026-11-26",
			"2026-11-27"
		])

		const sevenDays = projectScheduleRange(entries, [], "2026-11-23", 7)
		expect(sevenDays.map((item) => item.date)).toEqual([
			"2026-11-23",
			"2026-11-25",
			"2026-11-26",
			"2026-11-27",
			"2026-11-29"
		])

		// Before effectiveFrom (week of 2026-11-16) and after effectiveUntil (week of 2026-12-07)
		expect(projectScheduleRange(entries, [], "2026-11-16", 7)).toEqual([])
		expect(projectScheduleRange(entries, [], "2026-12-07", 7)).toEqual([])
		expect(projectScheduleRange(entries, [], "2026-11-23", 0)).toEqual([])
	})

	it("applies CancelledOccurrence and intra-week plus cross-week RescheduledOccurrence overrides", () => {
		const overrides: ReadonlyArray<ScheduleOverride> = [
			{
				_tag: "CancelledOccurrence",
				overrideId: makeOverrideId("ov-cancel"),
				entryId: makeEntryId("rec-math"),
				occurrenceDate: "2026-11-25",
				updatedAtEpochMs: 200
			},
			{
				_tag: "RescheduledOccurrence",
				overrideId: makeOverrideId("ov-intra"),
				entryId: makeEntryId("rec-math"),
				occurrenceDate: "2026-11-27",
				replacementDate: "2026-11-28",
				replacementStartMinute: 600,
				replacementEndMinute: 720,
				patchedTitle: "Toán bù thứ Bảy",
				patchedLocationOrLink: "Zoom 888",
				updatedAtEpochMs: 201
			},
			{
				// Moves Sunday 2026-11-29 into next week's Monday 2026-11-30
				_tag: "RescheduledOccurrence",
				overrideId: makeOverrideId("ov-cross-next"),
				entryId: makeEntryId("rec-math"),
				occurrenceDate: "2026-11-29",
				replacementDate: "2026-11-30",
				replacementStartMinute: 1080,
				replacementEndMinute: 1170,
				updatedAtEpochMs: 202
			},
			{
				// Moves next week's Friday 2026-12-04 backward into current week's Tuesday 2026-11-24
				_tag: "RescheduledOccurrence",
				overrideId: makeOverrideId("ov-cross-prev"),
				entryId: makeEntryId("rec-math"),
				occurrenceDate: "2026-12-04",
				replacementDate: "2026-11-24",
				replacementStartMinute: 540,
				replacementEndMinute: 630,
				updatedAtEpochMs: 203
			}
		]

		const week1 = projectScheduleRange(entries, overrides, "2026-11-23", 7)
		expect(
			week1.map((item) => ({
				date: item.date,
				occurrenceDate: item.occurrenceDate,
				title: item.title,
				isOverride: item.isOverride,
				sourceOverrideId: item.sourceOverrideId,
				start: item.startMinute,
				end: item.endMinute
			}))
		).toEqual([
			{
				date: "2026-11-23",
				occurrenceDate: "2026-11-23",
				title: "Toán nâng cao",
				isOverride: false,
				sourceOverrideId: undefined,
				start: 450,
				end: 540
			},
			{
				date: "2026-11-24",
				occurrenceDate: "2026-12-04",
				title: "Toán nâng cao",
				isOverride: true,
				sourceOverrideId: makeOverrideId("ov-cross-prev"),
				start: 540,
				end: 630
			},
			{
				date: "2026-11-26",
				occurrenceDate: "2026-11-26",
				title: "Thi thử Vật lí",
				isOverride: false,
				sourceOverrideId: undefined,
				start: 840,
				end: 930
			},
			{
				date: "2026-11-28",
				occurrenceDate: "2026-11-27",
				title: "Toán bù thứ Bảy",
				isOverride: true,
				sourceOverrideId: makeOverrideId("ov-intra"),
				start: 600,
				end: 720
			}
		])

		const saturdayOverride = week1.find((item) => item.date === "2026-11-28")
		expect(saturdayOverride?.locationOrLink).toBe("Zoom 888")
		expect(saturdayOverride?.teacherOrHost).toBe("Thầy Minh")

		// Week 2 should show 2026-11-30 (moved from week 1 Sunday) and omit 2026-12-04 (moved to week 1 Tuesday)
		const week2 = projectScheduleRange(entries, overrides, "2026-11-30", 7)
		expect(week2.map((item) => [item.date, item.occurrenceDate])).toEqual([
			["2026-11-30", "2026-11-30"],
			["2026-11-30", "2026-11-29"],
			["2026-12-02", "2026-12-02"],
			["2026-12-06", "2026-12-06"]
		])
	})

	it("computes weekly minutes by category and selects upcoming blocks accurately", () => {
		const projected = projectScheduleRange(entries, [], "2026-11-23", 7)
		const totals = computeCategoryWeeklyMinutes(projected)
		expect(totals).toEqual({
			school_class: 360,
			extra_class: 0,
			meeting: 0,
			study_block: 0,
			exam_deadline: 90
		})

		// On 2026-11-26 at 14:30 (minute 870), "Thi thử Vật lí" (840..930) is still active so it counts as upcoming
		const upcomingActive = selectUpcomingOccurrences(
			projected,
			"2026-11-26",
			870,
			3
		)
		expect(upcomingActive.map((item) => item.date)).toEqual([
			"2026-11-26",
			"2026-11-27",
			"2026-11-29"
		])

		// On 2026-11-26 at 15:30 (minute 930), "Thi thử Vật lí" has ended so only future days remain
		const upcomingAfter = selectUpcomingOccurrences(
			projected,
			"2026-11-26",
			930,
			2
		)
		expect(upcomingAfter.map((item) => item.date)).toEqual([
			"2026-11-27",
			"2026-11-29"
		])
	})

	it("registers all 7 ScheduleRpcs endpoints in ScheduleRpcs and AhademyRpcs", async () => {
		const expectedNames = [
			"GetStudentSchedule",
			"UpsertScheduleEntry",
			"DeleteScheduleEntry",
			"UpsertScheduleOverride",
			"DeleteScheduleOverride",
			"SyncGuestSchedule",
			"ReplaceStudentSchedule"
		] as const

		for (const name of expectedNames) {
			expect(ScheduleRpcs.requests.has(name)).toBe(true)
			expect(AhademyRpcs.requests.has(name)).toBe(true)
		}

		const decodedPayload = await Effect.runPromise(
			Schema.decodeUnknownEffect(UpsertScheduleEntryRpc.payloadSchema)({
				userId: UserId.makeUnsafe("user-rpc-1"),
				entry: {
					_tag: "OneOffEntry",
					entryId: makeEntryId("rpc-entry-1"),
					title: "Ôn thi Toán",
					category: "study_block",
					date: "2026-11-24",
					startMinute: 480,
					endMinute: 540,
					updatedAtEpochMs: 123
				}
			})
		)
		expect(decodedPayload.entry.entryId).toBe(makeEntryId("rpc-entry-1"))
		expect(
			new ScheduleEntryNotFoundError({ entryId: makeEntryId("missing") })._tag
		).toBe("ScheduleEntryNotFoundError")
		expect(
			new ScheduleSyncError({ operation: "upsertEntry", message: "offline" })
				._tag
		).toBe("ScheduleSyncError")
	})

	it("validates updatedAtEpochMs bounds, non-whitespace titles/IDs, and effectiveFrom <= effectiveUntil", () => {
		const decodeEpoch = Schema.decodeUnknownSync(ScheduleTimestampEpochMs)
		const decodeTrimmed = Schema.decodeUnknownSync(ScheduleNonEmptyTrimmedString)
		const decodeUserId = Schema.decodeUnknownSync(ScheduleNonEmptyUserId)
		const decodeEntryId = Schema.decodeUnknownSync(ScheduleNonEmptyEntryId)
		const decodeOverrideId = Schema.decodeUnknownSync(
			ScheduleNonEmptyOverrideId
		)
		const decodeEntry = Schema.decodeUnknownSync(ScheduleEntry)
		const decodeOverride = Schema.decodeUnknownSync(ScheduleOverride)
		const decodeRecurring = Schema.decodeUnknownSync(RecurringWeeklyEntry)

		expect(decodeEpoch(0)).toBe(SCHEDULE_MIN_UPDATED_AT_EPOCH_MS)
		expect(decodeEpoch(253_402_300_799_999)).toBe(
			SCHEDULE_MAX_UPDATED_AT_EPOCH_MS
		)
		expect(() => decodeEpoch(-1)).toThrow()
		expect(() => decodeEpoch(8_640_000_000_000_000)).toThrow()
		expect(() => decodeEpoch(9_000_000_000_000_000)).toThrow()
		expect(() => decodeEpoch(1.5)).toThrow()

		expect(decodeTrimmed("Toán 12")).toBe("Toán 12")
		expect(() => decodeTrimmed("")).toThrow()
		expect(() => decodeTrimmed("   ")).toThrow()
		expect(() => decodeTrimmed("\t\n")).toThrow()

		expect(decodeUserId("user-1")).toBe("user-1")
		expect(() => decodeUserId("")).toThrow()
		expect(() => decodeUserId("   ")).toThrow()

		expect(decodeEntryId("entry-1")).toBe("entry-1")
		expect(() => decodeEntryId("")).toThrow()
		expect(() => decodeEntryId("   ")).toThrow()

		expect(decodeOverrideId("ovr-1")).toBe("ovr-1")
		expect(() => decodeOverrideId("")).toThrow()
		expect(() => decodeOverrideId("   ")).toThrow()

		expect(() =>
			decodeEntry({
				_tag: "OneOffEntry",
				entryId: "e-ws-title",
				title: "   ",
				category: "study_block",
				date: "2026-11-24",
				startMinute: 480,
				endMinute: 540,
				updatedAtEpochMs: 100
			})
		).toThrow()

		expect(() =>
			decodeOverride({
				_tag: "RescheduledOccurrence",
				overrideId: "ovr-ws-title",
				entryId: "e-1",
				occurrenceDate: "2026-11-24",
				replacementDate: "2026-11-25",
				replacementStartMinute: 480,
				replacementEndMinute: 540,
				patchedTitle: "   ",
				updatedAtEpochMs: 100
			})
		).toThrow()

		expect(() =>
			decodeRecurring({
				_tag: "RecurringWeeklyEntry",
				entryId: "rec-bad-dates",
				title: "Hóa 12",
				category: "school_class",
				daysOfWeek: [1, 3],
				effectiveFrom: "2026-12-31",
				effectiveUntil: "2026-01-01",
				startMinute: 450,
				endMinute: 540,
				updatedAtEpochMs: 100
			})
		).toThrow()

		const sameDayBounds = decodeRecurring({
			_tag: "RecurringWeeklyEntry",
			entryId: "rec-same-day",
			title: "Hóa 12",
			category: "school_class",
			daysOfWeek: [1],
			effectiveFrom: "2026-11-23",
			effectiveUntil: "2026-11-23",
			startMinute: 450,
			endMinute: 540,
			updatedAtEpochMs: 0
		})
		expect(sameDayBounds.effectiveFrom).toBe("2026-11-23")
		expect(sameDayBounds.effectiveUntil).toBe("2026-11-23")
		expect(sameDayBounds.updatedAtEpochMs).toBe(0)
	})

	it("keeps one-off occurrenceKey stable across day moves and skips orphaned reschedules outside series bounds or weekdays", () => {
		const oneOffMon: ScheduleEntry = {
			_tag: "OneOffEntry",
			entryId: ScheduleEntryId.make("oneoff-stable-1"),
			title: "Ôn Toán",
			category: "study_block",
			date: "2026-11-23",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: 100
		}
		const oneOffTue: ScheduleEntry = { ...oneOffMon, date: "2026-11-24" }
		const monProjected = projectScheduleRange([oneOffMon], [], "2026-11-23", 6)
		const tueProjected = projectScheduleRange([oneOffTue], [], "2026-11-23", 6)
		expect(monProjected[0]?.occurrenceKey).toBe("oneoff:oneoff-stable-1")
		expect(tueProjected[0]?.occurrenceKey).toBe(monProjected[0]?.occurrenceKey)

		const wedOnlySeries: ScheduleEntry = {
			_tag: "RecurringWeeklyEntry",
			entryId: ScheduleEntryId.make("rec-wed-only"),
			title: "Lý thuyết Hóa",
			category: "school_class",
			daysOfWeek: [3],
			effectiveFrom: "2026-11-24",
			effectiveUntil: "2026-11-28",
			startMinute: 480,
			endMinute: 540,
			updatedAtEpochMs: 200
		}
		const orphanedOverrides: ReadonlyArray<ScheduleOverride> = [
			{
				_tag: "RescheduledOccurrence",
				overrideId: ScheduleOverrideId.make("ovr-orphan-weekday"),
				entryId: wedOnlySeries.entryId,
				occurrenceDate: "2026-11-23",
				replacementDate: "2026-11-26",
				replacementStartMinute: 600,
				replacementEndMinute: 660,
				updatedAtEpochMs: 150
			},
			{
				_tag: "RescheduledOccurrence",
				overrideId: ScheduleOverrideId.make("ovr-orphan-until"),
				entryId: wedOnlySeries.entryId,
				occurrenceDate: "2026-12-02",
				replacementDate: "2026-11-27",
				replacementStartMinute: 600,
				replacementEndMinute: 660,
				updatedAtEpochMs: 151
			},
			{
				_tag: "RescheduledOccurrence",
				overrideId: ScheduleOverrideId.make("ovr-valid-wed"),
				entryId: wedOnlySeries.entryId,
				occurrenceDate: "2026-11-25",
				replacementDate: "2026-11-26",
				replacementStartMinute: 720,
				replacementEndMinute: 780,
				updatedAtEpochMs: 152
			}
		]

		const projected = projectScheduleRange(
			[wedOnlySeries],
			orphanedOverrides,
			"2026-11-23",
			7
		)
		expect(projected).toHaveLength(1)
		expect(projected[0]?.sourceOverrideId).toBe("ovr-valid-wed")
		expect(projected[0]?.date).toBe("2026-11-26")
	})
})

describe("Month grid helpers, UserAcademicProfile.birthDate, and Vietnamese special days", () => {
	it("supports day, week, and month in ScheduleViewMode and optional birthDate on UserAcademicProfile", () => {
		const decodeViewMode = Schema.decodeUnknownSync(ScheduleViewMode)
		expect(decodeViewMode("day")).toBe("day")
		expect(decodeViewMode("week")).toBe("week")
		expect(decodeViewMode("month")).toBe("month")
		expect(() => decodeViewMode("year")).toThrow()

		const decodeProfile = Schema.decodeUnknownSync(UserAcademicProfile)
		const baseProfile = createDefaultUserAcademicProfile(
			UserId.makeUnsafe("user-bday-1")
		)
		const withoutBirthDate = decodeProfile(baseProfile)
		expect(withoutBirthDate.birthDate).toBeUndefined()

		const withBirthDate = decodeProfile({
			...baseProfile,
			birthDate: "2008-02-29"
		})
		expect(withBirthDate.birthDate).toBe("2008-02-29")

		expect(() =>
			decodeProfile({
				...baseProfile,
				birthDate: "2026-02-29"
			})
		).toThrow()
		expect(() =>
			decodeProfile({
				...baseProfile,
				birthDate: "29/02/2008"
			})
		).toThrow()
	})

	it("shifts ISO dates by months with clean month-end clamping and year rollover", () => {
		expect(shiftIsoDateByMonths("2026-01-31", 1)).toBe("2026-02-28")
		expect(shiftIsoDateByMonths("2024-01-31", 1)).toBe("2024-02-29")
		expect(shiftIsoDateByMonths("2026-03-31", -1)).toBe("2026-02-28")
		expect(shiftIsoDateByMonths("2024-03-31", -1)).toBe("2024-02-29")
		expect(shiftIsoDateByMonths("2026-05-31", -1)).toBe("2026-04-30")
		expect(shiftIsoDateByMonths("2026-12-31", 1)).toBe("2027-01-31")
		expect(shiftIsoDateByMonths("2026-01-15", -1)).toBe("2025-12-15")
		expect(shiftIsoDateByMonths("2026-01-31", 13)).toBe("2027-02-28")
		expect(shiftIsoDateByMonths("2026-01-31", -13)).toBe("2024-12-31")
		expect(shiftIsoDateByMonths("2024-02-29", 12)).toBe("2025-02-28")
		expect(shiftIsoDateByMonths("2024-02-29", 48)).toBe("2028-02-29")
		expect(shiftIsoDateByMonths("2026-11-23", 0)).toBe("2026-11-23")
	})

	it("computes Monday-aligned MonthGridRange for fixed 6-week and exact-coverage modes", () => {
		// November 2026 starts on Sunday (2026-11-01) -> 6 leading days + 30 days = 36 -> 6 weeks (42 days)
		const novFixed = getMonthGridRange("2026-11-23")
		expect(novFixed.monthYear).toBe(2026)
		expect(novFixed.monthIndex).toBe(10)
		expect(novFixed.startDate).toBe("2026-10-26")
		expect(novFixed.dayCount).toBe(42)
		expect(novFixed.dates).toHaveLength(42)
		expect(getIsoWeekdayForDate(novFixed.startDate)).toBe(1)
		expect(novFixed.dates[0]).toBe("2026-10-26")
		expect(novFixed.dates[41]).toBe("2026-12-06")
		expect(getIsoWeekdayForDate(novFixed.dates[41]!)).toBe(7)
		expect(getMonthGridRange("2026-11-23", false)).toEqual(novFixed)

		// October 2026 starts on Thursday (2026-10-01) -> 3 leading days + 31 days = 34 -> 5 weeks (35 days)
		const octDynamic = getMonthGridRange("2026-10-15", false)
		expect(octDynamic.monthYear).toBe(2026)
		expect(octDynamic.monthIndex).toBe(9)
		expect(octDynamic.startDate).toBe("2026-09-28")
		expect(octDynamic.dayCount).toBe(35)
		expect(octDynamic.dates).toHaveLength(35)
		expect(getIsoWeekdayForDate(octDynamic.startDate)).toBe(1)
		expect(octDynamic.dates[34]).toBe("2026-11-01")
		expect(getIsoWeekdayForDate(octDynamic.dates[34]!)).toBe(7)

		const octFixed = getMonthGridRange("2026-10-15", true)
		expect(octFixed.dayCount).toBe(42)
		expect(octFixed.dates).toHaveLength(42)
		expect(octFixed.dates[41]).toBe("2026-11-08")

		// February 2027 starts on Monday (2027-02-01) and has 28 days -> exact 4 weeks (28 days) when dynamic
		const feb2027Dynamic = getMonthGridRange("2027-02-14", false)
		expect(feb2027Dynamic.monthYear).toBe(2027)
		expect(feb2027Dynamic.monthIndex).toBe(1)
		expect(feb2027Dynamic.startDate).toBe("2027-02-01")
		expect(feb2027Dynamic.dayCount).toBe(28)
		expect(feb2027Dynamic.dates[27]).toBe("2027-02-28")

		const feb2027Fixed = getMonthGridRange("2027-02-14", true)
		expect(feb2027Fixed.dayCount).toBe(42)
		expect(feb2027Fixed.dates[41]).toBe("2027-03-14")
	})

	it("resolves solar & lunar Vietnamese special days across 2025-2032 and honors toggle flags", () => {
		expect(VIETNAM_SOLAR_SPECIAL_DAYS).toHaveLength(12)
		expect(VIETNAM_LUNAR_SPECIAL_DAYS).toHaveLength(24)

		const fullYear2026 = resolveSpecialDaysInRange({
			startDate: "2026-01-01",
			dayCount: 365,
			showVietnamHolidays: true,
			showBirthdays: false
		})

		const byDate2026 = groupSpecialDaysByDate(fullYear2026)

		expect(byDate2026.get("2026-01-01")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Tết Dương lịch",
			isPublicHoliday: true
		})
		expect(byDate2026.get("2026-02-17")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Tết Nguyên Đán (Mùng 1 Tết)",
			isPublicHoliday: true
		})
		expect(byDate2026.get("2026-03-08")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Ngày Quốc tế Phụ nữ (8/3)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-03-26")?.[0]).toMatchObject({
			kind: "student_milestone",
			labelVi: "Ngày thành lập Đoàn TNCS HCM (26/3)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-04-26")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Giỗ Tổ Hùng Vương (10/3 ÂL)",
			isPublicHoliday: true
		})
		expect(byDate2026.get("2026-04-30")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Ngày Giải phóng miền Nam (30/4)",
			isPublicHoliday: true
		})
		expect(byDate2026.get("2026-05-01")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Ngày Quốc tế Lao động (1/5)",
			isPublicHoliday: true
		})
		expect(byDate2026.get("2026-06-01")?.[0]).toMatchObject({
			kind: "student_milestone",
			labelVi: "Ngày Quốc tế Thiếu nhi (1/6)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-09-02")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Ngày Quốc khánh (2/9)",
			isPublicHoliday: true
		})
		expect(byDate2026.get("2026-09-05")?.[0]).toMatchObject({
			kind: "student_milestone",
			labelVi: "Ngày Khai giảng năm học mới (5/9)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-09-25")?.[0]).toMatchObject({
			kind: "student_milestone",
			labelVi: "Tết Trung Thu (15/8 ÂL)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-10-20")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Ngày Phụ nữ Việt Nam (20/10)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-11-20")?.[0]).toMatchObject({
			kind: "student_milestone",
			labelVi: "Ngày Nhà giáo Việt Nam (20/11)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-12-22")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Ngày thành lập QĐND Việt Nam (22/12)",
			isPublicHoliday: false
		})
		expect(byDate2026.get("2026-12-25")?.[0]).toMatchObject({
			kind: "vietnam_holiday",
			labelVi: "Lễ Giáng sinh (25/12)",
			isPublicHoliday: false
		})

		// Verify 2025 and 2032 boundary lunar dates
		const lunar2025 = resolveSpecialDaysInRange({
			startDate: "2025-01-29",
			dayCount: 1,
			showVietnamHolidays: true,
			showBirthdays: false
		})
		expect(lunar2025).toHaveLength(1)
		expect(lunar2025[0]?.labelVi).toBe("Tết Nguyên Đán (Mùng 1 Tết)")

		const lunar2032 = resolveSpecialDaysInRange({
			startDate: "2032-09-19",
			dayCount: 1,
			showVietnamHolidays: true,
			showBirthdays: false
		})
		expect(lunar2032).toHaveLength(1)
		expect(lunar2032[0]?.labelVi).toBe("Tết Trung Thu (15/8 ÂL)")

		// Year-boundary range includes Dec 25 and Jan 1 in chronological order
		const crossYear = resolveSpecialDaysInRange({
			startDate: "2026-12-24",
			dayCount: 10,
			showVietnamHolidays: true,
			showBirthdays: false
		})
		expect(crossYear.map((item) => item.date)).toEqual([
			"2026-12-25",
			"2027-01-01"
		])

		// Disabling Vietnam holidays returns empty when birthdays are also disabled
		expect(
			resolveSpecialDaysInRange({
				startDate: "2026-01-01",
				dayCount: 365,
				showVietnamHolidays: false,
				showBirthdays: false
			})
		).toEqual([])
		expect(
			resolveSpecialDaysInRange({
				startDate: "2026-11-20",
				dayCount: 0,
				showVietnamHolidays: true,
				showBirthdays: true,
				userBirthDate: "2009-11-20"
			})
		).toEqual([])
	})

	it("resolves user birthdays including Feb 29 non-leap fallback and sorts birthday before holidays on shared dates", () => {
		// Leap-day birthday (2008-02-29) falls on Feb 28 in non-leap 2026 and Feb 29 in leap 2028
		const nonLeapFeb = resolveSpecialDaysInRange({
			startDate: "2026-02-01",
			dayCount: 28,
			showVietnamHolidays: false,
			showBirthdays: true,
			userBirthDate: "2008-02-29",
			userDisplayName: "Minh Anh"
		})
		expect(nonLeapFeb).toHaveLength(1)
		expect(nonLeapFeb[0]).toMatchObject({
			date: "2026-02-28",
			kind: "birthday",
			labelVi: "Sinh nhật của Minh Anh",
			labelEn: "Minh Anh's Birthday",
			isPublicHoliday: false
		})

		const leapFeb = resolveSpecialDaysInRange({
			startDate: "2028-02-01",
			dayCount: 29,
			showVietnamHolidays: false,
			showBirthdays: true,
			userBirthDate: "2008-02-29"
		})
		expect(leapFeb).toHaveLength(1)
		expect(leapFeb[0]).toMatchObject({
			date: "2028-02-29",
			kind: "birthday",
			labelVi: "Sinh nhật của bạn",
			labelEn: "Your Birthday",
			isPublicHoliday: false
		})

		// Same day as 20/11 Teachers' Day: birthday sorts first, then student_milestone
		const sharedNov20 = resolveSpecialDaysInRange({
			startDate: "2026-11-20",
			dayCount: 1,
			showVietnamHolidays: true,
			showBirthdays: true,
			userBirthDate: "2009-11-20",
			userDisplayName: "An"
		})
		expect(sharedNov20.map((item) => item.kind)).toEqual([
			"birthday",
			"student_milestone"
		])
		const groupedNov20 = groupSpecialDaysByDate(sharedNov20)
		expect(groupedNov20.get("2026-11-20")?.map((item) => item.kind)).toEqual([
			"birthday",
			"student_milestone"
		])

		// Same day as 2/9 National Day: birthday sorts before vietnam_holiday
		const sharedSep2 = resolveSpecialDaysInRange({
			startDate: "2026-09-02",
			dayCount: 1,
			showVietnamHolidays: true,
			showBirthdays: true,
			userBirthDate: "2009-09-02"
		})
		expect(sharedSep2.map((item) => item.kind)).toEqual([
			"birthday",
			"vietnam_holiday"
		])

		// Disabling birthdays hides birthday even when userBirthDate is provided
		const holidaysOnly = resolveSpecialDaysInRange({
			startDate: "2026-11-20",
			dayCount: 1,
			showVietnamHolidays: true,
			showBirthdays: false,
			userBirthDate: "2009-11-20",
			userDisplayName: "An"
		})
		expect(holidaysOnly.map((item) => item.kind)).toEqual(["student_milestone"])
	})

	it("guards non-finite date arithmetic, range limits, and PendingRecurringScopeAction time ranges", () => {
		expect(addDaysIsoDate("2026-11-23", Number.NaN)).toBe("2026-11-23")
		expect(addDaysIsoDate("2026-11-23", Number.POSITIVE_INFINITY)).toBe(
			"2026-11-23"
		)
		expect(formatScheduleMinute(Number.NaN)).toBe("00:00")

		expect(projectScheduleRange([], [], "2026-11-23", Number.POSITIVE_INFINITY)).toEqual([])
		expect(selectUpcomingOccurrences([], "2026-11-23", 480, Number.POSITIVE_INFINITY)).toEqual([])
		expect(
			resolveSpecialDaysInRange({
				startDate: "2026-11-23",
				dayCount: Number.POSITIVE_INFINITY,
				showVietnamHolidays: true,
				showBirthdays: false
			})
		).toEqual([])

		const decodePending = Schema.decodeUnknownSync(PendingRecurringScopeAction)
		expect(() =>
			decodePending({
				_tag: "MoveOccurrence",
				entryId: "e-1",
				occurrenceDate: "2026-11-23",
				targetDate: "2026-11-24",
				targetStartMinute: 600,
				targetEndMinute: 540
			})
		).toThrow()
		expect(() =>
			decodePending({
				_tag: "ResizeOccurrence",
				entryId: "e-1",
				occurrenceDate: "2026-11-23",
				targetStartMinute: 600,
				targetEndMinute: 600
			})
		).toThrow()
		expect(() =>
			decodePending({
				_tag: "EditOccurrence",
				entryId: "e-1",
				occurrenceDate: "2026-11-23",
				recurrenceKind: "OneOffEntry",
				title: "Bad Edit",
				category: "study_block",
				date: "2026-11-23",
				startMinute: 720,
				endMinute: 600
			})
		).toThrow()
	})
})
