import { Effect, Schema } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	addDaysIsoDate,
	AhademyRpcs,
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	compareIsoDateStrings,
	computeCategoryWeeklyMinutes,
	decodeStudentScheduleSnapshotJson,
	EMPTY_STUDENT_SCHEDULE_SNAPSHOT,
	encodeStudentScheduleSnapshotJson,
	ExamId,
	formatScheduleMinute,
	getIsoWeekdayForDate,
	getMondayOfWeekIsoDate,
	getScheduleTimeRangeError,
	IsoDateString,
	projectScheduleRange,
	RecurringWeeklyEntry,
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
	selectUpcomingOccurrences,
	UpsertScheduleEntryRpc,
	UserId,
	validateScheduleTimeRange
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
