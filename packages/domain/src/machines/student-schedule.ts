import { Machine } from "@typeonce/effect-machine"
import { Clock, Effect, Random, Schema } from "effect"
import { Subject } from "../curriculum"
import type { ScheduleSyncError } from "../errors"
import {
	ConceptId,
	ExamId,
	ScheduleEntryId,
	ScheduleOverrideId,
	type UserId
} from "../ids"
import { SchedulePersistenceService } from "../domains/schedule/persistence-service"
import {
	ALL_ISO_WEEKDAYS,
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	CancelledOccurrence,
	compactOptionalScheduleString,
	compareIsoDateStrings,
	EMPTY_STUDENT_SCHEDULE_SNAPSHOT,
	getIsoWeekdayForDate,
	getScheduleTimeRangeError,
	IsoDateString,
	IsoWeekday,
	OneOffEntry,
	PendingRecurringScopeAction,
	RescheduledOccurrence,
	ScheduleBlockCategory,
	ScheduleEditorDialogState,
	ScheduleEntry,
	ScheduleMinute,
	ScheduleNonEmptyEntryId,
	ScheduleNonEmptyOverrideId,
	ScheduleNonEmptyTrimmedString,
	ScheduleNonEmptyUserId,
	ScheduleOverride,
	ScheduleRecurringScopeChoice,
	ScheduleSyncStatus,
	ScheduleTimestampEpochMs,
	ScheduleViewMode,
	ScheduleWeekSpan,
	StudentScheduleSnapshot,
	addDaysIsoDate,
	shiftIsoDateByMonths
} from "../domains/schedule/schema"

export const MAX_SCHEDULE_UNDO_HISTORY = 50
export const DEFAULT_SCHEDULE_ANCHOR_DATE: IsoDateString = "2026-11-23"

export const SchedulePersistenceOp = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("SaveLocalOnly")
	}),
	Schema.Struct({
		_tag: Schema.Literal("ClearLocal")
	}),
	Schema.Struct({
		_tag: Schema.Literal("UpsertEntry"),
		userId: ScheduleNonEmptyUserId,
		entry: ScheduleEntry
	}),
	Schema.Struct({
		_tag: Schema.Literal("DeleteEntry"),
		userId: ScheduleNonEmptyUserId,
		entryId: ScheduleNonEmptyEntryId
	}),
	Schema.Struct({
		_tag: Schema.Literal("UpsertOverride"),
		userId: ScheduleNonEmptyUserId,
		override: ScheduleOverride
	}),
	Schema.Struct({
		_tag: Schema.Literal("DeleteOverride"),
		userId: ScheduleNonEmptyUserId,
		overrideId: ScheduleNonEmptyOverrideId
	}),
	Schema.Struct({
		_tag: Schema.Literal("SyncGuestSchedule"),
		userId: ScheduleNonEmptyUserId
	}),
	Schema.Struct({
		_tag: Schema.Literal("ReplaceSchedule"),
		userId: ScheduleNonEmptyUserId
	})
])
export type SchedulePersistenceOp = typeof SchedulePersistenceOp.Type

export const StudentScheduleRoot = Machine.state({
	fields: {
		entries: Schema.Array(ScheduleEntry),
		overrides: Schema.Array(ScheduleOverride),
		viewMode: ScheduleViewMode,
		weekSpan: ScheduleWeekSpan,
		anchorDate: IsoDateString,
		visibleCategories: Schema.Array(ScheduleBlockCategory),
		showVietnamHolidays: Schema.Boolean,
		showBirthdays: Schema.Boolean,
		editorDialog: ScheduleEditorDialogState,
		pendingRecurringScope: Schema.NullOr(PendingRecurringScopeAction),
		undoStack: Schema.Array(StudentScheduleSnapshot),
		redoStack: Schema.Array(StudentScheduleSnapshot),
		activeUserId: Schema.NullOr(ScheduleNonEmptyUserId),
		hasCompletedInitialCloudSync: Schema.Boolean,
		syncStatus: ScheduleSyncStatus,
		lastSyncError: Schema.NullOr(Schema.String),
		pendingWriteOps: Schema.Array(SchedulePersistenceOp),
		clientInstanceId: ScheduleNonEmptyTrimmedString,
		nextSeq: Schema.Int
	},
	states: {
		Hydrating: {},
		Ready: {},
		Syncing: {
			fields: {
				currentOp: SchedulePersistenceOp
			}
		}
	}
})

export const StudentScheduleEvents = Machine.events({
	AttachSignedInUser: {
		userId: ScheduleNonEmptyUserId
	},
	DetachSignedInUser: {},
	RetrySync: {},
	SetViewMode: {
		viewMode: ScheduleViewMode
	},
	SetWeekSpan: {
		weekSpan: ScheduleWeekSpan
	},
	SetAnchorDate: {
		anchorDate: IsoDateString
	},
	StepAnchorDate: {
		direction: Schema.Literals([-1, 1])
	},
	ToggleCategoryVisibility: {
		category: ScheduleBlockCategory
	},
	ToggleVietnamHolidays: {},
	ToggleBirthdays: {},
	OpenCreateDialog: {
		date: IsoDateString,
		startMinute: ScheduleMinute,
		endMinute: ScheduleMinute,
		defaultCategory: Schema.optional(ScheduleBlockCategory)
	},
	OpenEditOccurrenceDialog: {
		sourceEntryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId)
	},
	CloseEditorDialog: {},
	SubmitEditorDialog: {
		mode: Schema.Literals(["create", "edit"]),
		entryId: Schema.optional(ScheduleNonEmptyEntryId),
		occurrenceDate: Schema.optional(IsoDateString),
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		recurrenceKind: Schema.Literals(["RecurringWeeklyEntry", "OneOffEntry"]),
		title: ScheduleNonEmptyTrimmedString,
		category: ScheduleBlockCategory,
		subject: Schema.optional(Subject),
		teacherOrHost: Schema.optional(Schema.String),
		locationOrLink: Schema.optional(Schema.String),
		notes: Schema.optional(Schema.String),
		date: IsoDateString,
		daysOfWeek: Schema.optional(Schema.NonEmptyArray(IsoWeekday)),
		effectiveFrom: Schema.optional(IsoDateString),
		effectiveUntil: Schema.optional(IsoDateString),
		startMinute: ScheduleMinute,
		endMinute: ScheduleMinute,
		linkedConceptId: Schema.optional(ConceptId),
		linkedExamId: Schema.optional(ExamId),
		updatedAtEpochMs: Schema.optional(ScheduleTimestampEpochMs)
	},
	MoveOccurrence: {
		sourceEntryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		targetDate: IsoDateString,
		targetStartMinute: ScheduleMinute,
		targetEndMinute: ScheduleMinute,
		updatedAtEpochMs: Schema.optional(ScheduleTimestampEpochMs)
	},
	ResizeOccurrence: {
		sourceEntryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		targetStartMinute: ScheduleMinute,
		targetEndMinute: ScheduleMinute,
		updatedAtEpochMs: Schema.optional(ScheduleTimestampEpochMs)
	},
	DeleteOccurrence: {
		sourceEntryId: ScheduleNonEmptyEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		updatedAtEpochMs: Schema.optional(ScheduleTimestampEpochMs)
	},
	ResolveRecurringScope: {
		choice: ScheduleRecurringScopeChoice,
		overrideId: Schema.optional(ScheduleNonEmptyOverrideId),
		updatedAtEpochMs: Schema.optional(ScheduleTimestampEpochMs)
	},
	Undo: {},
	Redo: {}
})

interface StudentScheduleRootData {
	readonly entries: ReadonlyArray<ScheduleEntry>
	readonly overrides: ReadonlyArray<ScheduleOverride>
	readonly viewMode: ScheduleViewMode
	readonly weekSpan: ScheduleWeekSpan
	readonly anchorDate: IsoDateString
	readonly visibleCategories: ReadonlyArray<ScheduleBlockCategory>
	readonly showVietnamHolidays: boolean
	readonly showBirthdays: boolean
	readonly editorDialog: ScheduleEditorDialogState
	readonly pendingRecurringScope: PendingRecurringScopeAction | null
	readonly undoStack: ReadonlyArray<StudentScheduleSnapshot>
	readonly redoStack: ReadonlyArray<StudentScheduleSnapshot>
	readonly activeUserId: UserId | null
	readonly hasCompletedInitialCloudSync: boolean
	readonly syncStatus: ScheduleSyncStatus
	readonly lastSyncError: string | null
	readonly pendingWriteOps: ReadonlyArray<SchedulePersistenceOp>
	readonly clientInstanceId: ScheduleNonEmptyTrimmedString
	readonly nextSeq: number
}

const takeSnapshot = (
	root: StudentScheduleRootData
): StudentScheduleSnapshot => ({
	entries: [...root.entries],
	overrides: [...root.overrides]
})

const pushUndoSnapshot = (
	undoStack: ReadonlyArray<StudentScheduleSnapshot>,
	snapshot: StudentScheduleSnapshot
): ReadonlyArray<StudentScheduleSnapshot> =>
	[...undoStack, snapshot].slice(-MAX_SCHEDULE_UNDO_HISTORY)

const toggleCategoryList = (
	visibleCategories: ReadonlyArray<ScheduleBlockCategory>,
	category: ScheduleBlockCategory
): ReadonlyArray<ScheduleBlockCategory> => {
	const hasCategory = visibleCategories.includes(category)
	if (hasCategory) {
		return visibleCategories.filter((item) => item !== category)
	}
	return ALL_SCHEDULE_BLOCK_CATEGORIES.filter(
		(item) => item === category || visibleCategories.includes(item)
	)
}

const findOverrideForOccurrence = (
	overrides: ReadonlyArray<ScheduleOverride>,
	entryId: ScheduleEntryId,
	occurrenceDate: IsoDateString
): ScheduleOverride | undefined =>
	overrides.find(
		(item) => item.entryId === entryId && item.occurrenceDate === occurrenceDate
	)

const upsertOverrideInList = (
	overrides: ReadonlyArray<ScheduleOverride>,
	nextOverride: ScheduleOverride
): ReadonlyArray<ScheduleOverride> => {
	const filtered = overrides.filter(
		(item) =>
			!(
				item.entryId === nextOverride.entryId &&
				item.occurrenceDate === nextOverride.occurrenceDate
			) && item.overrideId !== nextOverride.overrideId
	)
	return [...filtered, nextOverride]
}

const allocateNextEntryId = (
	entries: ReadonlyArray<ScheduleEntry>,
	clientInstanceId: string,
	startSeq: number
): { readonly entryId: ScheduleEntryId; readonly nextSeq: number } => {
	const existingIds = new Set(entries.map((item) => item.entryId))
	let seq = startSeq
	let candidate = ScheduleEntryId.makeUnsafe(
		`sched-entry-${clientInstanceId}-${seq}`
	)
	while (existingIds.has(candidate)) {
		seq += 1
		candidate = ScheduleEntryId.makeUnsafe(
			`sched-entry-${clientInstanceId}-${seq}`
		)
	}
	return { entryId: candidate, nextSeq: seq + 1 }
}

const allocateNextOverrideId = (
	overrides: ReadonlyArray<ScheduleOverride>,
	clientInstanceId: string,
	startSeq: number
): { readonly overrideId: ScheduleOverrideId; readonly nextSeq: number } => {
	const existingIds = new Set(overrides.map((item) => item.overrideId))
	let seq = startSeq
	let candidate = ScheduleOverrideId.makeUnsafe(
		`sched-override-${clientInstanceId}-${seq}`
	)
	while (existingIds.has(candidate)) {
		seq += 1
		candidate = ScheduleOverrideId.makeUnsafe(
			`sched-override-${clientInstanceId}-${seq}`
		)
	}
	return { overrideId: candidate, nextSeq: seq + 1 }
}

const sortUniqueWeekdays = (
	days: ReadonlyArray<IsoWeekday>,
	fallback: IsoWeekday
): readonly [IsoWeekday, ...Array<IsoWeekday>] => {
	const unique = ALL_ISO_WEEKDAYS.filter((day) => days.includes(day))
	const [first, ...rest] = unique
	return first !== undefined ? [first, ...rest] : [fallback]
}

const resolveEditTargetEntry = (
	root: StudentScheduleRootData,
	eventEntryId: ScheduleEntryId | undefined
): ScheduleEntry | undefined => {
	const targetId =
		eventEntryId ??
		(root.editorDialog._tag === "EditingOccurrence"
			? root.editorDialog.sourceEntryId
			: undefined)
	if (targetId === undefined) {
		return undefined
	}
	return root.entries.find((item) => item.entryId === targetId)
}

const buildOptionalEntryMetadata = (fields: {
	readonly subject: Subject | undefined
	readonly teacherOrHost: string | undefined
	readonly locationOrLink: string | undefined
	readonly notes: string | undefined
	readonly linkedConceptId: ConceptId | undefined
	readonly linkedExamId: ExamId | undefined
}) => {
	const teacherOrHost = compactOptionalScheduleString(fields.teacherOrHost)
	const locationOrLink = compactOptionalScheduleString(fields.locationOrLink)
	const notes = compactOptionalScheduleString(fields.notes)
	return {
		...(fields.subject !== undefined ? { subject: fields.subject } : {}),
		...(teacherOrHost !== undefined ? { teacherOrHost } : {}),
		...(locationOrLink !== undefined ? { locationOrLink } : {}),
		...(notes !== undefined ? { notes } : {}),
		...(fields.linkedConceptId !== undefined
			? { linkedConceptId: fields.linkedConceptId }
			: {}),
		...(fields.linkedExamId !== undefined
			? { linkedExamId: fields.linkedExamId }
			: {})
	}
}

const buildScheduleEntryFromSubmission = (args: {
	readonly entryId: ScheduleEntryId
	readonly recurrenceKind: "RecurringWeeklyEntry" | "OneOffEntry"
	readonly title: string
	readonly category: ScheduleBlockCategory
	readonly subject: Subject | undefined
	readonly teacherOrHost: string | undefined
	readonly locationOrLink: string | undefined
	readonly notes: string | undefined
	readonly date: IsoDateString
	readonly daysOfWeek: readonly [IsoWeekday, ...Array<IsoWeekday>] | undefined
	readonly effectiveFrom: IsoDateString | undefined
	readonly effectiveUntil: IsoDateString | undefined
	readonly startMinute: ScheduleMinute
	readonly endMinute: ScheduleMinute
	readonly linkedConceptId: ConceptId | undefined
	readonly linkedExamId: ExamId | undefined
	readonly updatedAtEpochMs: number
}): ScheduleEntry => {
	const base = {
		entryId: args.entryId,
		title: args.title.trim(),
		category: args.category,
		startMinute: args.startMinute,
		endMinute: args.endMinute,
		updatedAtEpochMs: args.updatedAtEpochMs,
		...buildOptionalEntryMetadata({
			subject: args.subject,
			teacherOrHost: args.teacherOrHost,
			locationOrLink: args.locationOrLink,
			notes: args.notes,
			linkedConceptId: args.linkedConceptId,
			linkedExamId: args.linkedExamId
		})
	}
	if (args.recurrenceKind === "RecurringWeeklyEntry") {
		const fallbackDay = getIsoWeekdayForDate(args.date)
		const days = sortUniqueWeekdays(
			args.daysOfWeek ?? [fallbackDay],
			fallbackDay
		)
		return {
			_tag: "RecurringWeeklyEntry",
			...base,
			daysOfWeek: days,
			...(args.effectiveFrom !== undefined
				? { effectiveFrom: args.effectiveFrom }
				: {}),
			...(args.effectiveUntil !== undefined
				? { effectiveUntil: args.effectiveUntil }
				: {})
		}
	}
	return {
		_tag: "OneOffEntry",
		...base,
		date: args.date
	}
}

interface MutationPlanResult {
	readonly nextRoot: StudentScheduleRootData
	readonly opsToQueue: ReadonlyArray<SchedulePersistenceOp>
}

const makeSyncFields = (
	root: StudentScheduleRootData,
	hasNewPersistenceOp: boolean
): {
	readonly syncStatus: ScheduleSyncStatus
	readonly lastSyncError: string | null
} => {
	if (root.activeUserId === null) {
		return { syncStatus: "guest_local", lastSyncError: null }
	}
	if (hasNewPersistenceOp) {
		return { syncStatus: "syncing", lastSyncError: null }
	}
	return {
		syncStatus: root.syncStatus,
		lastSyncError: root.lastSyncError
	}
}

const finalizeSignedInOps = (
	root: StudentScheduleRootData,
	ops: ReadonlyArray<SchedulePersistenceOp>
): ReadonlyArray<SchedulePersistenceOp> => {
	if (root.activeUserId === null || ops.length === 0) {
		return ops
	}
	if (root.syncStatus === "sync_error") {
		return [
			{
				_tag: root.hasCompletedInitialCloudSync
					? "ReplaceSchedule"
					: "SyncGuestSchedule",
				userId: root.activeUserId
			}
		]
	}
	return ops
}

const isNonEmptyTrimmedId = (value: string | undefined): boolean =>
	value === undefined || value.trim().length > 0

const isValidSubmitEditorDialog = (
	root: StudentScheduleRootData,
	event: {
		readonly mode: "create" | "edit"
		readonly entryId?: ScheduleEntryId | undefined
		readonly sourceOverrideId?: ScheduleOverrideId | undefined
		readonly recurrenceKind: "RecurringWeeklyEntry" | "OneOffEntry"
		readonly title: string
		readonly daysOfWeek?: readonly [IsoWeekday, ...Array<IsoWeekday>] | undefined
		readonly effectiveFrom?: IsoDateString | undefined
		readonly effectiveUntil?: IsoDateString | undefined
		readonly startMinute: ScheduleMinute
		readonly endMinute: ScheduleMinute
	}
): boolean => {
	if (
		event.title.trim().length === 0 ||
		!isNonEmptyTrimmedId(event.entryId) ||
		!isNonEmptyTrimmedId(event.sourceOverrideId) ||
		getScheduleTimeRangeError(event.startMinute, event.endMinute) !== null
	) {
		return false
	}
	if (
		event.mode === "create" &&
		event.entryId !== undefined &&
		root.entries.some((entry) => entry.entryId === event.entryId)
	) {
		return false
	}
	const existing =
		event.mode === "edit" ? resolveEditTargetEntry(root, event.entryId) : undefined
	if (event.mode === "edit" && existing === undefined) {
		return false
	}
	if (event.recurrenceKind !== "RecurringWeeklyEntry") {
		return true
	}
	if (event.daysOfWeek === undefined || event.daysOfWeek.length === 0) {
		return false
	}
	const resolvedEffectiveFrom =
		event.effectiveFrom ??
		(existing?._tag === "RecurringWeeklyEntry"
			? existing.effectiveFrom
			: undefined)
	const resolvedEffectiveUntil =
		event.effectiveUntil ??
		(existing?._tag === "RecurringWeeklyEntry"
			? existing.effectiveUntil
			: undefined)
	return (
		resolvedEffectiveFrom === undefined ||
		resolvedEffectiveUntil === undefined ||
		compareIsoDateStrings(resolvedEffectiveFrom, resolvedEffectiveUntil) <= 0
	)
}

const resolveMonotonicTimestamp = (
	root: StudentScheduleRootData,
	explicitTimestamp: number | undefined
): number => {
	let floor = root.nextSeq
	for (const entry of root.entries) {
		if (entry.updatedAtEpochMs >= floor) {
			floor = entry.updatedAtEpochMs + 1
		}
	}
	for (const override of root.overrides) {
		if (override.updatedAtEpochMs >= floor) {
			floor = override.updatedAtEpochMs + 1
		}
	}
	return explicitTimestamp !== undefined
		? Math.max(explicitTimestamp, floor)
		: floor
}

const planSubmitEditorDialog = (
	root: StudentScheduleRootData,
	event: {
		readonly mode: "create" | "edit"
		readonly entryId?: ScheduleEntryId | undefined
		readonly occurrenceDate?: IsoDateString | undefined
		readonly sourceOverrideId?: ScheduleOverrideId | undefined
		readonly recurrenceKind: "RecurringWeeklyEntry" | "OneOffEntry"
		readonly title: string
		readonly category: ScheduleBlockCategory
		readonly subject?: Subject | undefined
		readonly teacherOrHost?: string | undefined
		readonly locationOrLink?: string | undefined
		readonly notes?: string | undefined
		readonly date: IsoDateString
		readonly daysOfWeek?:
			| readonly [IsoWeekday, ...Array<IsoWeekday>]
			| undefined
		readonly effectiveFrom?: IsoDateString | undefined
		readonly effectiveUntil?: IsoDateString | undefined
		readonly startMinute: ScheduleMinute
		readonly endMinute: ScheduleMinute
		readonly linkedConceptId?: ConceptId | undefined
		readonly linkedExamId?: ExamId | undefined
		readonly updatedAtEpochMs?: number | undefined
	}
): MutationPlanResult => {
	const seq = root.nextSeq
	const timestamp = resolveMonotonicTimestamp(root, event.updatedAtEpochMs)

	if (event.mode === "create") {
		const allocated =
			event.entryId !== undefined
				? { entryId: event.entryId, nextSeq: seq + 1 }
				: allocateNextEntryId(root.entries, root.clientInstanceId, seq)
		const entryId = allocated.entryId
		const newEntry = buildScheduleEntryFromSubmission({
			entryId,
			recurrenceKind: event.recurrenceKind,
			title: event.title,
			category: event.category,
			subject: event.subject,
			teacherOrHost: event.teacherOrHost,
			locationOrLink: event.locationOrLink,
			notes: event.notes,
			date: event.date,
			daysOfWeek: event.daysOfWeek,
			effectiveFrom: event.effectiveFrom,
			effectiveUntil: event.effectiveUntil,
			startMinute: event.startMinute,
			endMinute: event.endMinute,
			linkedConceptId: event.linkedConceptId,
			linkedExamId: event.linkedExamId,
			updatedAtEpochMs: timestamp
		})
		const nextEntries = [...root.entries, newEntry]
		const opsToQueue =
			root.activeUserId !== null
				? finalizeSignedInOps(root, [
						{ _tag: "UpsertEntry", userId: root.activeUserId, entry: newEntry }
					])
				: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
		return {
			nextRoot: {
				...root,
				entries: nextEntries,
				editorDialog: { _tag: "Closed" },
				pendingRecurringScope: null,
				undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
				redoStack: [],
				nextSeq: allocated.nextSeq,
				...makeSyncFields(root, true)
			},
			opsToQueue
		}
	}

	const existing = resolveEditTargetEntry(root, event.entryId)
	if (existing === undefined) {
		return {
			nextRoot: { ...root, editorDialog: { _tag: "Closed" } },
			opsToQueue: []
		}
	}

	if (existing._tag === "RecurringWeeklyEntry") {
		const occurrenceDate =
			event.occurrenceDate ??
			(root.editorDialog._tag === "EditingOccurrence"
				? root.editorDialog.occurrenceDate
				: event.date)
		const sourceOverrideId =
			event.sourceOverrideId ??
			(root.editorDialog._tag === "EditingOccurrence"
				? root.editorDialog.sourceOverrideId
				: undefined)
		const trimmedTitle = event.title.trim()
		const preservedEffectiveFrom =
			event.effectiveFrom ?? existing.effectiveFrom
		const preservedEffectiveUntil =
			event.effectiveUntil ?? existing.effectiveUntil
		const preservedLinkedConceptId =
			event.linkedConceptId ?? existing.linkedConceptId
		const preservedLinkedExamId = event.linkedExamId ?? existing.linkedExamId
		const nextPending: PendingRecurringScopeAction = {
			_tag: "EditOccurrence",
			entryId: existing.entryId,
			occurrenceDate,
			...(sourceOverrideId !== undefined ? { sourceOverrideId } : {}),
			recurrenceKind: event.recurrenceKind,
			title: trimmedTitle.length > 0 ? trimmedTitle : existing.title,
			category: event.category,
			...(event.subject !== undefined ? { subject: event.subject } : {}),
			...(event.teacherOrHost !== undefined
				? { teacherOrHost: event.teacherOrHost }
				: {}),
			...(event.locationOrLink !== undefined
				? { locationOrLink: event.locationOrLink }
				: {}),
			...(event.notes !== undefined ? { notes: event.notes } : {}),
			date: event.date,
			...(event.daysOfWeek !== undefined
				? { daysOfWeek: event.daysOfWeek }
				: {}),
			...(event.recurrenceKind === "RecurringWeeklyEntry" &&
			preservedEffectiveFrom !== undefined
				? { effectiveFrom: preservedEffectiveFrom }
				: {}),
			...(event.recurrenceKind === "RecurringWeeklyEntry" &&
			preservedEffectiveUntil !== undefined
				? { effectiveUntil: preservedEffectiveUntil }
				: {}),
			startMinute: event.startMinute,
			endMinute: event.endMinute,
			...(preservedLinkedConceptId !== undefined
				? { linkedConceptId: preservedLinkedConceptId }
				: {}),
			...(preservedLinkedExamId !== undefined
				? { linkedExamId: preservedLinkedExamId }
				: {})
		}
		return {
			nextRoot: {
				...root,
				editorDialog: { _tag: "Closed" },
				pendingRecurringScope: nextPending
			},
			opsToQueue: []
		}
	}

	const updatedEntry = buildScheduleEntryFromSubmission({
		entryId: existing.entryId,
		recurrenceKind: event.recurrenceKind,
		title: event.title,
		category: event.category,
		subject: event.subject,
		teacherOrHost: event.teacherOrHost,
		locationOrLink: event.locationOrLink,
		notes: event.notes,
		date: event.date,
		daysOfWeek: event.daysOfWeek,
		effectiveFrom: event.effectiveFrom,
		effectiveUntil: event.effectiveUntil,
		startMinute: event.startMinute,
		endMinute: event.endMinute,
		linkedConceptId: event.linkedConceptId ?? existing.linkedConceptId,
		linkedExamId: event.linkedExamId ?? existing.linkedExamId,
		updatedAtEpochMs: timestamp
	})
	const nextEntries = root.entries.map((item) =>
		item.entryId === existing.entryId ? updatedEntry : item
	)
	const opsToQueue =
		root.activeUserId !== null
			? finalizeSignedInOps(root, [
					{
						_tag: "UpsertEntry",
						userId: root.activeUserId,
						entry: updatedEntry
					}
				])
			: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			editorDialog: { _tag: "Closed" },
			pendingRecurringScope: null,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: seq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue
	}
}

const planMoveOccurrence = (
	root: StudentScheduleRootData,
	event: {
		readonly sourceEntryId: ScheduleEntryId
		readonly occurrenceDate: IsoDateString
		readonly sourceOverrideId?: ScheduleOverrideId | undefined
		readonly targetDate: IsoDateString
		readonly targetStartMinute: ScheduleMinute
		readonly targetEndMinute: ScheduleMinute
		readonly updatedAtEpochMs?: number | undefined
	}
): MutationPlanResult => {
	const existing = root.entries.find(
		(item) => item.entryId === event.sourceEntryId
	)
	if (existing === undefined) {
		return { nextRoot: root, opsToQueue: [] }
	}
	if (existing._tag === "RecurringWeeklyEntry") {
		const pending: PendingRecurringScopeAction = {
			_tag: "MoveOccurrence",
			entryId: existing.entryId,
			occurrenceDate: event.occurrenceDate,
			...(event.sourceOverrideId !== undefined
				? { sourceOverrideId: event.sourceOverrideId }
				: {}),
			targetDate: event.targetDate,
			targetStartMinute: event.targetStartMinute,
			targetEndMinute: event.targetEndMinute
		}
		return {
			nextRoot: { ...root, pendingRecurringScope: pending },
			opsToQueue: []
		}
	}

	const seq = root.nextSeq
	const updatedEntry: OneOffEntry = {
		...existing,
		date: event.targetDate,
		startMinute: event.targetStartMinute,
		endMinute: event.targetEndMinute,
		updatedAtEpochMs: resolveMonotonicTimestamp(root, event.updatedAtEpochMs)
	}
	const nextEntries = root.entries.map((item) =>
		item.entryId === existing.entryId ? updatedEntry : item
	)
	const opsToQueue =
		root.activeUserId !== null
			? finalizeSignedInOps(root, [
					{
						_tag: "UpsertEntry",
						userId: root.activeUserId,
						entry: updatedEntry
					}
				])
			: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: seq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue
	}
}

const planResizeOccurrence = (
	root: StudentScheduleRootData,
	event: {
		readonly sourceEntryId: ScheduleEntryId
		readonly occurrenceDate: IsoDateString
		readonly sourceOverrideId?: ScheduleOverrideId | undefined
		readonly targetStartMinute: ScheduleMinute
		readonly targetEndMinute: ScheduleMinute
		readonly updatedAtEpochMs?: number | undefined
	}
): MutationPlanResult => {
	const existing = root.entries.find(
		(item) => item.entryId === event.sourceEntryId
	)
	if (existing === undefined) {
		return { nextRoot: root, opsToQueue: [] }
	}
	if (existing._tag === "RecurringWeeklyEntry") {
		const pending: PendingRecurringScopeAction = {
			_tag: "ResizeOccurrence",
			entryId: existing.entryId,
			occurrenceDate: event.occurrenceDate,
			...(event.sourceOverrideId !== undefined
				? { sourceOverrideId: event.sourceOverrideId }
				: {}),
			targetStartMinute: event.targetStartMinute,
			targetEndMinute: event.targetEndMinute
		}
		return {
			nextRoot: { ...root, pendingRecurringScope: pending },
			opsToQueue: []
		}
	}

	const seq = root.nextSeq
	const updatedEntry: OneOffEntry = {
		...existing,
		startMinute: event.targetStartMinute,
		endMinute: event.targetEndMinute,
		updatedAtEpochMs: resolveMonotonicTimestamp(root, event.updatedAtEpochMs)
	}
	const nextEntries = root.entries.map((item) =>
		item.entryId === existing.entryId ? updatedEntry : item
	)
	const opsToQueue =
		root.activeUserId !== null
			? finalizeSignedInOps(root, [
					{
						_tag: "UpsertEntry",
						userId: root.activeUserId,
						entry: updatedEntry
					}
				])
			: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: seq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue
	}
}

const planDeleteOccurrence = (
	root: StudentScheduleRootData,
	event: {
		readonly sourceEntryId: ScheduleEntryId
		readonly occurrenceDate: IsoDateString
		readonly sourceOverrideId?: ScheduleOverrideId | undefined
	}
): MutationPlanResult => {
	const existing = root.entries.find(
		(item) => item.entryId === event.sourceEntryId
	)
	if (existing === undefined) {
		return { nextRoot: root, opsToQueue: [] }
	}
	const nextEditorDialog: ScheduleEditorDialogState =
		root.editorDialog._tag === "EditingOccurrence" &&
		root.editorDialog.sourceEntryId === existing.entryId
			? { _tag: "Closed" }
			: root.editorDialog

	if (existing._tag === "RecurringWeeklyEntry") {
		const pending: PendingRecurringScopeAction = {
			_tag: "DeleteOccurrence",
			entryId: existing.entryId,
			occurrenceDate: event.occurrenceDate,
			...(event.sourceOverrideId !== undefined
				? { sourceOverrideId: event.sourceOverrideId }
				: {})
		}
		return {
			nextRoot: {
				...root,
				editorDialog: nextEditorDialog,
				pendingRecurringScope: pending
			},
			opsToQueue: []
		}
	}

	const nextEntries = root.entries.filter(
		(item) => item.entryId !== existing.entryId
	)
	const nextOverrides = root.overrides.filter(
		(item) => item.entryId !== existing.entryId
	)
	const opsToQueue =
		root.activeUserId !== null
			? finalizeSignedInOps(root, [
					{
						_tag: "DeleteEntry",
						userId: root.activeUserId,
						entryId: existing.entryId
					}
				])
			: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			overrides: nextOverrides,
			editorDialog: nextEditorDialog,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: root.nextSeq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue
	}
}

const planResolveRecurringScope = (
	root: StudentScheduleRootData,
	event: {
		readonly choice: ScheduleRecurringScopeChoice
		readonly overrideId?: ScheduleOverrideId | undefined
		readonly updatedAtEpochMs?: number | undefined
	}
): MutationPlanResult => {
	const pending = root.pendingRecurringScope
	if (pending === null || event.choice === "cancel") {
		return {
			nextRoot: { ...root, pendingRecurringScope: null },
			opsToQueue: []
		}
	}

	const parent = root.entries.find((item) => item.entryId === pending.entryId)
	if (parent === undefined || parent._tag !== "RecurringWeeklyEntry") {
		return {
			nextRoot: { ...root, pendingRecurringScope: null },
			opsToQueue: []
		}
	}

	const seq = root.nextSeq
	const timestamp = resolveMonotonicTimestamp(root, event.updatedAtEpochMs)
	const existingOverride = findOverrideForOccurrence(
		root.overrides,
		pending.entryId,
		pending.occurrenceDate
	)

	if (event.choice === "only_this_date") {
		const requestedOverrideId =
			existingOverride?.overrideId ??
			pending.sourceOverrideId ??
			event.overrideId
		if (
			existingOverride === undefined &&
			requestedOverrideId !== undefined &&
			root.overrides.some(
				(item) =>
					item.overrideId === requestedOverrideId &&
					(item.entryId !== pending.entryId ||
						item.occurrenceDate !== pending.occurrenceDate)
			)
		) {
			return {
				nextRoot: root,
				opsToQueue: []
			}
		}
		const explicitOverrideId = requestedOverrideId
		const allocatedOverride =
			explicitOverrideId !== undefined
				? { overrideId: explicitOverrideId, nextSeq: seq + 1 }
				: allocateNextOverrideId(root.overrides, root.clientInstanceId, seq)
		const resolvedOverrideId = allocatedOverride.overrideId

		if (pending._tag === "DeleteOccurrence") {
			const cancelled: CancelledOccurrence = {
				_tag: "CancelledOccurrence",
				overrideId: resolvedOverrideId,
				entryId: pending.entryId,
				occurrenceDate: pending.occurrenceDate,
				updatedAtEpochMs: timestamp
			}
			const nextOverrides = upsertOverrideInList(root.overrides, cancelled)
			const opsToQueue =
				root.activeUserId !== null
					? finalizeSignedInOps(root, [
							{
								_tag: "UpsertOverride",
								userId: root.activeUserId,
								override: cancelled
							}
						])
					: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
			return {
				nextRoot: {
					...root,
					overrides: nextOverrides,
					pendingRecurringScope: null,
					undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
					redoStack: [],
					nextSeq: allocatedOverride.nextSeq,
					...makeSyncFields(root, true)
				},
				opsToQueue
			}
		}

		const hasEntryOnlyFieldEdit =
			pending._tag === "EditOccurrence" &&
			parent._tag === "RecurringWeeklyEntry" &&
			(pending.category !== parent.category ||
				pending.subject !== parent.subject ||
				compactOptionalScheduleString(pending.teacherOrHost) !==
					compactOptionalScheduleString(parent.teacherOrHost) ||
				(pending.linkedConceptId ?? parent.linkedConceptId) !==
					parent.linkedConceptId ||
				(pending.linkedExamId ?? parent.linkedExamId) !== parent.linkedExamId)

		const resolveOnlyThisDateTarget = (): {
			readonly targetDate: IsoDateString
			readonly extraDays: ReadonlyArray<IsoDateString>
		} => {
			if (pending._tag !== "EditOccurrence") {
				return { targetDate: pending.occurrenceDate, extraDays: [] }
			}
			if (
				pending.date !== pending.occurrenceDate ||
				pending.recurrenceKind !== "RecurringWeeklyEntry" ||
				pending.daysOfWeek === undefined ||
				parent._tag !== "RecurringWeeklyEntry"
			) {
				return { targetDate: pending.date, extraDays: [] }
			}
			const origWeekday = getIsoWeekdayForDate(pending.occurrenceDate)
			const targetWeekday = pending.daysOfWeek.includes(origWeekday)
				? origWeekday
				: (pending.daysOfWeek.find((day) => !parent.daysOfWeek.includes(day)) ??
					pending.daysOfWeek[0])
			const targetDate =
				targetWeekday === origWeekday
					? pending.date
					: addDaysIsoDate(pending.occurrenceDate, targetWeekday - origWeekday)
			const resolvedTargetWeekday = getIsoWeekdayForDate(targetDate)
			const extraDays = pending.daysOfWeek
				.filter(
					(day) =>
						day !== resolvedTargetWeekday && !parent.daysOfWeek.includes(day)
				)
				.map((day) => addDaysIsoDate(pending.occurrenceDate, day - origWeekday))
			return { targetDate, extraDays }
		}

		const resolvedSingleEdit = resolveOnlyThisDateTarget()

		const allocateExtraDayEntries = (
			startSeq: number
		): {
			readonly extraEntries: ReadonlyArray<ScheduleEntry>
			readonly nextSeq: number
		} => {
			if (
				pending._tag !== "EditOccurrence" ||
				resolvedSingleEdit.extraDays.length === 0
			) {
				return { extraEntries: [], nextSeq: startSeq }
			}
			const extraEntries: Array<ScheduleEntry> = []
			let cursorSeq = startSeq
			for (const extraDate of resolvedSingleEdit.extraDays) {
				const alloc = allocateNextEntryId(
					[...root.entries, ...extraEntries],
					root.clientInstanceId,
					cursorSeq
				)
				cursorSeq = alloc.nextSeq
				extraEntries.push(
					buildScheduleEntryFromSubmission({
						entryId: alloc.entryId,
						recurrenceKind: "OneOffEntry",
						title: pending.title,
						category: pending.category,
						subject: pending.subject,
						teacherOrHost: pending.teacherOrHost,
						locationOrLink: pending.locationOrLink,
						notes: pending.notes,
						date: extraDate,
						daysOfWeek: undefined,
						effectiveFrom: undefined,
						effectiveUntil: undefined,
						startMinute: pending.startMinute,
						endMinute: pending.endMinute,
						linkedConceptId: pending.linkedConceptId ?? parent.linkedConceptId,
						linkedExamId: pending.linkedExamId ?? parent.linkedExamId,
						updatedAtEpochMs: timestamp
					})
				)
			}
			return { extraEntries, nextSeq: cursorSeq }
		}

		if (
			pending._tag === "EditOccurrence" &&
			(pending.recurrenceKind === "OneOffEntry" || hasEntryOnlyFieldEdit)
		) {
			const cancelled: CancelledOccurrence = {
				_tag: "CancelledOccurrence",
				overrideId: resolvedOverrideId,
				entryId: pending.entryId,
				occurrenceDate: pending.occurrenceDate,
				updatedAtEpochMs: timestamp
			}
			const nextOverrides = upsertOverrideInList(root.overrides, cancelled)
			const allocatedEntry = allocateNextEntryId(
				root.entries,
				root.clientInstanceId,
				allocatedOverride.nextSeq
			)
			const oneOffEntry = buildScheduleEntryFromSubmission({
				entryId: allocatedEntry.entryId,
				recurrenceKind: "OneOffEntry",
				title: pending.title,
				category: pending.category,
				subject: pending.subject,
				teacherOrHost: pending.teacherOrHost,
				locationOrLink: pending.locationOrLink,
				notes: pending.notes,
				date: resolvedSingleEdit.targetDate,
				daysOfWeek: pending.daysOfWeek,
				effectiveFrom: pending.effectiveFrom,
				effectiveUntil: pending.effectiveUntil,
				startMinute: pending.startMinute,
				endMinute: pending.endMinute,
				linkedConceptId: pending.linkedConceptId ?? parent.linkedConceptId,
				linkedExamId: pending.linkedExamId ?? parent.linkedExamId,
				updatedAtEpochMs: timestamp
			})
			const extraAllocated = allocateExtraDayEntries(allocatedEntry.nextSeq)
			const addedEntries = [oneOffEntry, ...extraAllocated.extraEntries]
			const nextEntries = [...root.entries, ...addedEntries]
			const opsToQueue =
				root.activeUserId !== null
					? finalizeSignedInOps(root, [
							{
								_tag: "UpsertOverride",
								userId: root.activeUserId,
								override: cancelled
							},
							...addedEntries.map((entry) => ({
								_tag: "UpsertEntry" as const,
								userId: root.activeUserId!,
								entry
							}))
						])
					: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
			return {
				nextRoot: {
					...root,
					entries: nextEntries,
					overrides: nextOverrides,
					pendingRecurringScope: null,
					undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
					redoStack: [],
					nextSeq: extraAllocated.nextSeq,
					...makeSyncFields(root, true)
				},
				opsToQueue
			}
		}

		const existingPatchedTitle =
			existingOverride?._tag === "RescheduledOccurrence"
				? existingOverride.patchedTitle
				: undefined
		const existingPatchedLocation =
			existingOverride?._tag === "RescheduledOccurrence"
				? existingOverride.patchedLocationOrLink
				: undefined
		const existingPatchedNotes =
			existingOverride?._tag === "RescheduledOccurrence"
				? existingOverride.patchedNotes
				: undefined

		let rescheduled: RescheduledOccurrence
		switch (pending._tag) {
			case "MoveOccurrence":
				rescheduled = {
					_tag: "RescheduledOccurrence",
					overrideId: resolvedOverrideId,
					entryId: pending.entryId,
					occurrenceDate: pending.occurrenceDate,
					replacementDate: pending.targetDate,
					replacementStartMinute: pending.targetStartMinute,
					replacementEndMinute: pending.targetEndMinute,
					...(existingPatchedTitle !== undefined
						? { patchedTitle: existingPatchedTitle }
						: {}),
					...(existingPatchedLocation !== undefined
						? { patchedLocationOrLink: existingPatchedLocation }
						: {}),
					...(existingPatchedNotes !== undefined
						? { patchedNotes: existingPatchedNotes }
						: {}),
					updatedAtEpochMs: timestamp
				}
				break
			case "ResizeOccurrence":
				rescheduled = {
					_tag: "RescheduledOccurrence",
					overrideId: resolvedOverrideId,
					entryId: pending.entryId,
					occurrenceDate: pending.occurrenceDate,
					replacementDate:
						existingOverride?._tag === "RescheduledOccurrence"
							? existingOverride.replacementDate
							: pending.occurrenceDate,
					replacementStartMinute: pending.targetStartMinute,
					replacementEndMinute: pending.targetEndMinute,
					...(existingPatchedTitle !== undefined
						? { patchedTitle: existingPatchedTitle }
						: {}),
					...(existingPatchedLocation !== undefined
						? { patchedLocationOrLink: existingPatchedLocation }
						: {}),
					...(existingPatchedNotes !== undefined
						? { patchedNotes: existingPatchedNotes }
						: {}),
					updatedAtEpochMs: timestamp
				}
				break
			case "EditOccurrence": {
				const patchedLocation =
					pending.locationOrLink !== undefined
						? pending.locationOrLink.trim()
						: existingPatchedLocation
				const patchedNotes =
					pending.notes !== undefined
						? pending.notes.trim()
						: existingPatchedNotes
				rescheduled = {
					_tag: "RescheduledOccurrence",
					overrideId: resolvedOverrideId,
					entryId: pending.entryId,
					occurrenceDate: pending.occurrenceDate,
					replacementDate: resolvedSingleEdit.targetDate,
					replacementStartMinute: pending.startMinute,
					replacementEndMinute: pending.endMinute,
					patchedTitle: pending.title,
					...(patchedLocation !== undefined &&
					(patchedLocation.length > 0 || parent.locationOrLink !== undefined)
						? { patchedLocationOrLink: patchedLocation }
						: {}),
					...(patchedNotes !== undefined &&
					(patchedNotes.length > 0 || parent.notes !== undefined)
						? { patchedNotes }
						: {}),
					updatedAtEpochMs: timestamp
				}
				break
			}
		}

		const nextOverrides = upsertOverrideInList(root.overrides, rescheduled)
		const extraAllocated = allocateExtraDayEntries(allocatedOverride.nextSeq)
		const nextEntries =
			extraAllocated.extraEntries.length > 0
				? [...root.entries, ...extraAllocated.extraEntries]
				: root.entries
		const opsToQueue =
			root.activeUserId !== null
				? finalizeSignedInOps(root, [
						{
							_tag: "UpsertOverride",
							userId: root.activeUserId,
							override: rescheduled
						},
						...extraAllocated.extraEntries.map((entry) => ({
							_tag: "UpsertEntry" as const,
							userId: root.activeUserId!,
							entry
						}))
					])
				: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
		return {
			nextRoot: {
				...root,
				entries: nextEntries,
				overrides: nextOverrides,
				pendingRecurringScope: null,
				undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
				redoStack: [],
				nextSeq: extraAllocated.nextSeq,
				...makeSyncFields(root, true)
			},
			opsToQueue
		}
	}

	// event.choice === "every_week"
	if (pending._tag === "DeleteOccurrence") {
		const nextEntries = root.entries.filter(
			(item) => item.entryId !== parent.entryId
		)
		const nextOverrides = root.overrides.filter(
			(item) => item.entryId !== parent.entryId
		)
		const opsToQueue =
			root.activeUserId !== null
				? finalizeSignedInOps(root, [
						{
							_tag: "DeleteEntry",
							userId: root.activeUserId,
							entryId: parent.entryId
						}
					])
				: [{ _tag: "SaveLocalOnly" } satisfies SchedulePersistenceOp]
		return {
			nextRoot: {
				...root,
				entries: nextEntries,
				overrides: nextOverrides,
				pendingRecurringScope: null,
				undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
				redoStack: [],
				nextSeq: seq + 1,
				...makeSyncFields(root, true)
			},
			opsToQueue
		}
	}

	if (parent._tag !== "RecurringWeeklyEntry") {
		return {
			nextRoot: { ...root, pendingRecurringScope: null },
			opsToQueue: []
		}
	}

	let nextEntry: ScheduleEntry
	switch (pending._tag) {
		case "MoveOccurrence": {
			const oldWeekday = getIsoWeekdayForDate(pending.occurrenceDate)
			const newWeekday = getIsoWeekdayForDate(pending.targetDate)
			const mappedDays = parent.daysOfWeek.includes(oldWeekday)
				? parent.daysOfWeek.map((day) => (day === oldWeekday ? newWeekday : day))
				: [...parent.daysOfWeek, newWeekday]
			nextEntry = {
				...parent,
				daysOfWeek: sortUniqueWeekdays(mappedDays, newWeekday),
				startMinute: pending.targetStartMinute,
				endMinute: pending.targetEndMinute,
				updatedAtEpochMs: timestamp
			}
			break
		}
		case "ResizeOccurrence":
			nextEntry = {
				...parent,
				startMinute: pending.targetStartMinute,
				endMinute: pending.targetEndMinute,
				updatedAtEpochMs: timestamp
			}
			break
		case "EditOccurrence": {
			const nextEffectiveFrom = pending.effectiveFrom ?? parent.effectiveFrom
			const nextEffectiveUntil = pending.effectiveUntil ?? parent.effectiveUntil
			if (
				pending.recurrenceKind === "RecurringWeeklyEntry" &&
				nextEffectiveFrom !== undefined &&
				nextEffectiveUntil !== undefined &&
				compareIsoDateStrings(nextEffectiveFrom, nextEffectiveUntil) > 0
			) {
				return {
					nextRoot: { ...root, pendingRecurringScope: null },
					opsToQueue: []
				}
			}
			nextEntry = buildScheduleEntryFromSubmission({
				entryId: parent.entryId,
				recurrenceKind: pending.recurrenceKind,
				title: pending.title,
				category: pending.category,
				subject: pending.subject,
				teacherOrHost: pending.teacherOrHost,
				locationOrLink: pending.locationOrLink,
				notes: pending.notes,
				date: pending.date,
				daysOfWeek: pending.daysOfWeek ?? parent.daysOfWeek,
				effectiveFrom: nextEffectiveFrom,
				effectiveUntil: nextEffectiveUntil,
				startMinute: pending.startMinute,
				endMinute: pending.endMinute,
				linkedConceptId: pending.linkedConceptId ?? parent.linkedConceptId,
				linkedExamId: pending.linkedExamId ?? parent.linkedExamId,
				updatedAtEpochMs: timestamp
			})
			break
		}
	}

	const nextEntries = root.entries.map((item) =>
		item.entryId === parent.entryId ? nextEntry : item
	)
	const isOverrideOrphaned = (item: ScheduleOverride): boolean => {
		if (item.entryId !== parent.entryId) {
			return false
		}
		if (nextEntry._tag === "OneOffEntry") {
			return true
		}
		if (
			existingOverride !== undefined &&
			item.overrideId === existingOverride.overrideId
		) {
			return true
		}
		if (
			!nextEntry.daysOfWeek.includes(getIsoWeekdayForDate(item.occurrenceDate))
		) {
			return true
		}
		if (
			nextEntry.effectiveFrom !== undefined &&
			compareIsoDateStrings(item.occurrenceDate, nextEntry.effectiveFrom) < 0
		) {
			return true
		}
		if (
			nextEntry.effectiveUntil !== undefined &&
			compareIsoDateStrings(item.occurrenceDate, nextEntry.effectiveUntil) > 0
		) {
			return true
		}
		return false
	}
	const seenRemovedIds = new Set<ScheduleOverrideId>()
	const removedOverrides: Array<ScheduleOverride> = []
	for (const item of root.overrides) {
		if (isOverrideOrphaned(item) && !seenRemovedIds.has(item.overrideId)) {
			seenRemovedIds.add(item.overrideId)
			removedOverrides.push(item)
		}
	}
	const removedOverrideIds = seenRemovedIds
	const nextOverrides =
		removedOverrideIds.size > 0
			? root.overrides.filter(
					(item) => !removedOverrideIds.has(item.overrideId)
				)
			: root.overrides

	const rawOps: Array<SchedulePersistenceOp> = []
	if (root.activeUserId !== null) {
		for (const removed of removedOverrides) {
			rawOps.push({
				_tag: "DeleteOverride",
				userId: root.activeUserId,
				overrideId: removed.overrideId
			})
		}
		rawOps.push({
			_tag: "UpsertEntry",
			userId: root.activeUserId,
			entry: nextEntry
		})
	} else {
		rawOps.push({ _tag: "SaveLocalOnly" })
	}
	const opsToQueue = finalizeSignedInOps(root, rawOps)

	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			overrides: nextOverrides,
			pendingRecurringScope: null,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: seq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue
	}
}

const stripPreSyncIncrementalOps = (
	pendingWriteOps: ReadonlyArray<SchedulePersistenceOp>,
	userId: UserId
): ReadonlyArray<SchedulePersistenceOp> =>
	pendingWriteOps.filter((op) => {
		switch (op._tag) {
			case "UpsertEntry":
			case "DeleteEntry":
			case "UpsertOverride":
			case "DeleteOverride":
			case "SyncGuestSchedule":
				return op.userId !== userId
			case "SaveLocalOnly":
			case "ClearLocal":
			case "ReplaceSchedule":
				return true
		}
	})

const planUndo = (root: StudentScheduleRootData): MutationPlanResult => {
	const previous = root.undoStack[root.undoStack.length - 1]
	if (previous === undefined) {
		return { nextRoot: root, opsToQueue: [] }
	}
	const current = takeSnapshot(root)
	const nextUndoStack = root.undoStack.slice(0, -1)
	const nextRedoStack = [...root.redoStack, current].slice(
		-MAX_SCHEDULE_UNDO_HISTORY
	)
	const nextPendingWriteOps =
		root.activeUserId !== null && !root.hasCompletedInitialCloudSync
			? stripPreSyncIncrementalOps(root.pendingWriteOps, root.activeUserId)
			: root.pendingWriteOps
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? {
					_tag: root.hasCompletedInitialCloudSync
						? "ReplaceSchedule"
						: "SyncGuestSchedule",
					userId: root.activeUserId
				}
			: { _tag: "SaveLocalOnly" }
	return {
		nextRoot: {
			...root,
			entries: previous.entries,
			overrides: previous.overrides,
			editorDialog: { _tag: "Closed" },
			pendingRecurringScope: null,
			undoStack: nextUndoStack,
			redoStack: nextRedoStack,
			pendingWriteOps: nextPendingWriteOps,
			...makeSyncFields(root, true)
		},
		opsToQueue: [op]
	}
}

const planRedo = (root: StudentScheduleRootData): MutationPlanResult => {
	const next = root.redoStack[root.redoStack.length - 1]
	if (next === undefined) {
		return { nextRoot: root, opsToQueue: [] }
	}
	const current = takeSnapshot(root)
	const nextRedoStack = root.redoStack.slice(0, -1)
	const nextUndoStack = pushUndoSnapshot(root.undoStack, current)
	const nextPendingWriteOps =
		root.activeUserId !== null && !root.hasCompletedInitialCloudSync
			? stripPreSyncIncrementalOps(root.pendingWriteOps, root.activeUserId)
			: root.pendingWriteOps
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? {
					_tag: root.hasCompletedInitialCloudSync
						? "ReplaceSchedule"
						: "SyncGuestSchedule",
					userId: root.activeUserId
				}
			: { _tag: "SaveLocalOnly" }
	return {
		nextRoot: {
			...root,
			entries: next.entries,
			overrides: next.overrides,
			editorDialog: { _tag: "Closed" },
			pendingRecurringScope: null,
			undoStack: nextUndoStack,
			redoStack: nextRedoStack,
			pendingWriteOps: nextPendingWriteOps,
			...makeSyncFields(root, true)
		},
		opsToQueue: [op]
	}
}

const queuePlanWhileActive = (
	root: StudentScheduleRootData,
	plan: MutationPlanResult
): StudentScheduleRootData => {
	if (plan.opsToQueue.length === 0) {
		return plan.nextRoot
	}
	const existing = plan.nextRoot.pendingWriteOps
	const lastExisting = existing[existing.length - 1]
	const firstNext = plan.opsToQueue[0]
	const isRedundantSaveLocal =
		lastExisting?._tag === "SaveLocalOnly" &&
		plan.opsToQueue.length === 1 &&
		firstNext?._tag === "SaveLocalOnly"
	const isRedundantReplace =
		lastExisting?._tag === "ReplaceSchedule" &&
		plan.opsToQueue.length === 1 &&
		firstNext?._tag === "ReplaceSchedule" &&
		lastExisting.userId === firstNext.userId
	const opsToAppend =
		isRedundantSaveLocal || isRedundantReplace ? [] : plan.opsToQueue
	return opsToAppend.length > 0
		? {
				...plan.nextRoot,
				pendingWriteOps: [...existing, ...opsToAppend]
			}
		: plan.nextRoot
}

const upgradeAndCoalesceQueuedGuestSyncOps = (
	pendingWriteOps: ReadonlyArray<SchedulePersistenceOp>,
	activeUserId: UserId
): ReadonlyArray<SchedulePersistenceOp> => {
	const result: Array<SchedulePersistenceOp> = []
	for (const op of pendingWriteOps) {
		const upgraded: SchedulePersistenceOp =
			op._tag === "SyncGuestSchedule" && op.userId === activeUserId
				? { _tag: "ReplaceSchedule", userId: op.userId }
				: op
		const prev = result[result.length - 1]
		if (
			prev?._tag === "ReplaceSchedule" &&
			upgraded._tag === "ReplaceSchedule" &&
			prev.userId === upgraded.userId
		) {
			continue
		}
		result.push(upgraded)
	}
	return result
}

interface ScheduleEffectResult {
	readonly snapshot: StudentScheduleSnapshot | null
	readonly baseSnapshot: StudentScheduleSnapshot | null
	readonly clientInstanceId: ScheduleNonEmptyTrimmedString | null
	readonly preserveSyncError: boolean
}

const loadLocalSnapshotEffect: Effect.Effect<
	ScheduleEffectResult,
	never,
	SchedulePersistenceService
> = Effect.gen(function*() {
	const service = yield* SchedulePersistenceService
	const loaded = yield* service.loadLocalSnapshot()
	const nowMs = yield* Clock.currentTimeMillis
	const randA = yield* Random.nextIntBetween(0, 2_147_483_647)
	const randB = yield* Random.nextIntBetween(0, 2_147_483_647)
	const clientInstanceId = ScheduleNonEmptyTrimmedString.makeUnsafe(
		`${nowMs.toString(36)}-${randA.toString(36).padStart(6, "0")}${randB.toString(36).padStart(6, "0")}`
	)
	return {
		snapshot: loaded,
		baseSnapshot: null,
		clientInstanceId,
		preserveSyncError: false
	}
})

const persistOpEffect = (input: {
	readonly op: SchedulePersistenceOp
	readonly snapshot: StudentScheduleSnapshot
}): Effect.Effect<
	ScheduleEffectResult,
	ScheduleSyncError,
	SchedulePersistenceService
> =>
	Effect.gen(function*() {
		const service = yield* SchedulePersistenceService
		switch (input.op._tag) {
			case "SaveLocalOnly":
				yield* service.saveLocalSnapshot(input.snapshot)
				return {
					snapshot: null,
					baseSnapshot: null,
					clientInstanceId: null,
					preserveSyncError: true
				}
			case "ClearLocal":
				yield* service.clearLocalSnapshot()
				return {
					snapshot: null,
					baseSnapshot: null,
					clientInstanceId: null,
					preserveSyncError: false
				}
			case "UpsertEntry":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.upsertEntry(input.op.userId, input.op.entry)
				return {
					snapshot: null,
					baseSnapshot: null,
					clientInstanceId: null,
					preserveSyncError: false
				}
			case "DeleteEntry":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.deleteEntry(input.op.userId, input.op.entryId)
				return {
					snapshot: null,
					baseSnapshot: null,
					clientInstanceId: null,
					preserveSyncError: false
				}
			case "UpsertOverride":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.upsertOverride(input.op.userId, input.op.override)
				return {
					snapshot: null,
					baseSnapshot: null,
					clientInstanceId: null,
					preserveSyncError: false
				}
			case "DeleteOverride":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.deleteOverride(input.op.userId, input.op.overrideId)
				return {
					snapshot: null,
					baseSnapshot: null,
					clientInstanceId: null,
					preserveSyncError: false
				}
			case "SyncGuestSchedule": {
				yield* service.saveLocalSnapshot(input.snapshot)
				const merged = yield* service.syncGuestSchedule(
					input.op.userId,
					input.snapshot
				)
				yield* service.saveLocalSnapshot(merged)
				return {
					snapshot: merged,
					baseSnapshot: input.snapshot,
					clientInstanceId: null,
					preserveSyncError: false
				}
			}
			case "ReplaceSchedule": {
				yield* service.saveLocalSnapshot(input.snapshot)
				const replaced = yield* service.replaceSchedule(
					input.op.userId,
					input.snapshot
				)
				yield* service.saveLocalSnapshot(replaced)
				return {
					snapshot: replaced,
					baseSnapshot: input.snapshot,
					clientInstanceId: null,
					preserveSyncError: false
				}
			}
		}
	})

const reconcileInFlightGuestSyncSnapshot = (args: {
	readonly currentEntries: ReadonlyArray<ScheduleEntry>
	readonly currentOverrides: ReadonlyArray<ScheduleOverride>
	readonly pendingWriteOps: ReadonlyArray<SchedulePersistenceOp>
	readonly sentSnapshot: StudentScheduleSnapshot | null
	readonly mergedSnapshot: StudentScheduleSnapshot
}): StudentScheduleSnapshot => {
	const deletedEntryIds = new Set<ScheduleEntryId>()
	const dirtyEntryIds = new Set<ScheduleEntryId>()
	const deletedOverrideIds = new Set<ScheduleOverrideId>()
	const dirtyOverrideIds = new Set<ScheduleOverrideId>()
	const dirtyOverrideCompositeKeys = new Set<string>()

	for (const op of args.pendingWriteOps) {
		switch (op._tag) {
			case "UpsertEntry":
				dirtyEntryIds.add(op.entry.entryId)
				deletedEntryIds.delete(op.entry.entryId)
				break
			case "DeleteEntry":
				deletedEntryIds.add(op.entryId)
				dirtyEntryIds.delete(op.entryId)
				break
			case "UpsertOverride":
				dirtyOverrideIds.add(op.override.overrideId)
				dirtyOverrideCompositeKeys.add(
					`${op.override.entryId}::${op.override.occurrenceDate}`
				)
				deletedOverrideIds.delete(op.override.overrideId)
				break
			case "DeleteOverride":
				deletedOverrideIds.add(op.overrideId)
				break
			case "SaveLocalOnly":
			case "ClearLocal":
			case "SyncGuestSchedule":
			case "ReplaceSchedule":
				break
		}
	}

	const sentEntriesById = new Map<ScheduleEntryId, ScheduleEntry>()
	for (const entry of args.sentSnapshot?.entries ?? []) {
		sentEntriesById.set(entry.entryId, entry)
	}

	const mergedEntriesById = new Map<ScheduleEntryId, ScheduleEntry>()
	for (const entry of args.mergedSnapshot.entries) {
		mergedEntriesById.set(entry.entryId, entry)
	}

	const nextEntries: Array<ScheduleEntry> = []
	const seenEntryIds = new Set<ScheduleEntryId>()

	for (const currentEntry of args.currentEntries) {
		seenEntryIds.add(currentEntry.entryId)
		const sentEntry = sentEntriesById.get(currentEntry.entryId)
		const mergedEntry = mergedEntriesById.get(currentEntry.entryId)
		const wasMutatedAfterSyncStarted =
			dirtyEntryIds.has(currentEntry.entryId) ||
			sentEntry === undefined ||
			sentEntry !== currentEntry
		if (wasMutatedAfterSyncStarted || mergedEntry === undefined) {
			nextEntries.push(currentEntry)
		} else {
			nextEntries.push(mergedEntry)
		}
	}

	for (const mergedEntry of args.mergedSnapshot.entries) {
		if (seenEntryIds.has(mergedEntry.entryId)) {
			continue
		}
		if (
			deletedEntryIds.has(mergedEntry.entryId) ||
			sentEntriesById.has(mergedEntry.entryId)
		) {
			continue
		}
		nextEntries.push(mergedEntry)
	}

	const nextEntryById = new Map<ScheduleEntryId, ScheduleEntry>()
	for (const entry of nextEntries) {
		nextEntryById.set(entry.entryId, entry)
	}

	const sentOverridesById = new Map<ScheduleOverrideId, ScheduleOverride>()
	const sentOverridesByComposite = new Map<string, ScheduleOverride>()
	for (const ov of args.sentSnapshot?.overrides ?? []) {
		sentOverridesById.set(ov.overrideId, ov)
		sentOverridesByComposite.set(`${ov.entryId}::${ov.occurrenceDate}`, ov)
	}

	const mergedOverridesById = new Map<ScheduleOverrideId, ScheduleOverride>()
	const mergedOverridesByComposite = new Map<string, ScheduleOverride>()
	for (const ov of args.mergedSnapshot.overrides) {
		mergedOverridesById.set(ov.overrideId, ov)
		mergedOverridesByComposite.set(`${ov.entryId}::${ov.occurrenceDate}`, ov)
	}

	const nextOverrides: Array<ScheduleOverride> = []
	const seenOverrideIds = new Set<ScheduleOverrideId>()
	const seenOverrideComposites = new Set<string>()

	for (const currentOv of args.currentOverrides) {
		const parent = nextEntryById.get(currentOv.entryId)
		if (parent === undefined || parent._tag !== "RecurringWeeklyEntry") {
			continue
		}
		const compositeKey = `${currentOv.entryId}::${currentOv.occurrenceDate}`
		const sentOv =
			sentOverridesById.get(currentOv.overrideId) ??
			sentOverridesByComposite.get(compositeKey)
		const mergedOv =
			mergedOverridesByComposite.get(compositeKey) ??
			mergedOverridesById.get(currentOv.overrideId)
		const wasMutatedAfterSyncStarted =
			dirtyOverrideIds.has(currentOv.overrideId) ||
			dirtyOverrideCompositeKeys.has(compositeKey) ||
			sentOv === undefined ||
			sentOv !== currentOv

		const chosen =
			wasMutatedAfterSyncStarted || mergedOv === undefined
				? currentOv
				: mergedOv
		nextOverrides.push(chosen)
		seenOverrideIds.add(currentOv.overrideId)
		seenOverrideIds.add(chosen.overrideId)
		seenOverrideComposites.add(compositeKey)
	}

	for (const mergedOv of args.mergedSnapshot.overrides) {
		const parent = nextEntryById.get(mergedOv.entryId)
		if (parent === undefined || parent._tag !== "RecurringWeeklyEntry") {
			continue
		}
		const compositeKey = `${mergedOv.entryId}::${mergedOv.occurrenceDate}`
		if (
			seenOverrideIds.has(mergedOv.overrideId) ||
			seenOverrideComposites.has(compositeKey)
		) {
			continue
		}
		if (
			deletedOverrideIds.has(mergedOv.overrideId) ||
			sentOverridesById.has(mergedOv.overrideId) ||
			sentOverridesByComposite.has(compositeKey)
		) {
			continue
		}
		nextOverrides.push(mergedOv)
		seenOverrideIds.add(mergedOv.overrideId)
		seenOverrideComposites.add(compositeKey)
	}

	return {
		entries: nextEntries,
		overrides: nextOverrides
	}
}

type MachineRuntimeService = Effect.Services<
	ReturnType<typeof Machine.stopChild<never>>
>

type StudentScheduleStateSchemas = {
	readonly "": typeof StudentScheduleRoot extends Machine.State<infer Node>
		? Node
		: never
}

export type StudentScheduleMachineType = Machine.Machine<
	StudentScheduleStateSchemas,
	Machine.Machine.EventProtocolSchemas<typeof StudentScheduleEvents>,
	typeof Schema.Void,
	never,
	never,
	SchedulePersistenceService | MachineRuntimeService
>

function resolveReadyMutationPlan<
	TRoot extends { readonly pendingWriteOps: ReadonlyArray<SchedulePersistenceOp> },
	TReadyResult,
	TSyncResult
>(
	plan: {
		readonly nextRoot: TRoot
		readonly opsToQueue: ReadonlyArray<SchedulePersistenceOp>
	},
	select: {
		readonly ready: (args: { readonly update: { readonly data: TRoot } }) => TReadyResult
		readonly syncNext: (args: {
			readonly data: { readonly currentOp: SchedulePersistenceOp }
			readonly update: { readonly data: TRoot }
		}) => TSyncResult
	}
): TReadyResult | TSyncResult {
	const [firstOp, ...restOps] = plan.opsToQueue
	return firstOp !== undefined
		? select.syncNext({
				data: { currentOp: firstOp },
				update: {
					data: {
						...plan.nextRoot,
						pendingWriteOps: restOps
					}
				}
			})
		: select.ready({
				update: { data: plan.nextRoot }
			})
}

export const StudentScheduleMachine: StudentScheduleMachineType = Machine.make({
	root: StudentScheduleRoot,
	events: StudentScheduleEvents,
	effects: {
		loadLocal: loadLocalSnapshotEffect,
		persistOp: persistOpEffect
	},
	branches: {
		afterLoad: {
			ready: { target: "Ready", update: "root" },
			syncNext: { target: "Syncing", update: "root" }
		},
		afterReadyMutation: {
			ready: { target: "Ready", update: "root" },
			syncNext: { target: "Syncing", update: "root" }
		},
		afterPersist: {
			ready: { target: "Ready", update: "root" },
			syncNext: { target: "Syncing", update: "root" }
		}
	}
}).handle({
	root: () => ({
		entries: [],
		overrides: [],
		viewMode: "week",
		weekSpan: 6,
		anchorDate: DEFAULT_SCHEDULE_ANCHOR_DATE,
		visibleCategories: [...ALL_SCHEDULE_BLOCK_CATEGORIES],
		showVietnamHolidays: true,
		showBirthdays: true,
		editorDialog: { _tag: "Closed" },
		pendingRecurringScope: null,
		undoStack: [],
		redoStack: [],
		activeUserId: null,
		hasCompletedInitialCloudSync: false,
		syncStatus: "guest_local",
		lastSyncError: null,
		pendingWriteOps: [],
		clientInstanceId: ScheduleNonEmptyTrimmedString.makeUnsafe("pending"),
		nextSeq: 1
	}),
	initial: {
		target: "Hydrating"
	},
	on: {
		SetViewMode: {
			update: "root",
			data: ({ event, root }) => ({
				...root,
				viewMode: event.viewMode
			})
		},
		SetWeekSpan: {
			update: "root",
			data: ({ event, root }) => ({
				...root,
				weekSpan: event.weekSpan
			})
		},
		SetAnchorDate: {
			update: "root",
			data: ({ event, root }) => ({
				...root,
				anchorDate: event.anchorDate
			})
		},
		StepAnchorDate: {
			update: "root",
			data: ({ event, root }) => {
				const nextAnchorDate =
					root.viewMode === "month"
						? shiftIsoDateByMonths(root.anchorDate, event.direction)
						: addDaysIsoDate(
								root.anchorDate,
								root.viewMode === "week"
									? event.direction * 7
									: event.direction
							)
				return {
					...root,
					anchorDate: nextAnchorDate
				}
			}
		},
		ToggleCategoryVisibility: {
			update: "root",
			data: ({ event, root }) => ({
				...root,
				visibleCategories: toggleCategoryList(
					root.visibleCategories,
					event.category
				)
			})
		},
		ToggleVietnamHolidays: {
			update: "root",
			data: ({ root }) => ({
				...root,
				showVietnamHolidays: !root.showVietnamHolidays
			})
		},
		ToggleBirthdays: {
			update: "root",
			data: ({ root }) => ({
				...root,
				showBirthdays: !root.showBirthdays
			})
		},
		OpenCreateDialog: {
			guard: ({ event }) =>
				getScheduleTimeRangeError(event.startMinute, event.endMinute) === null,
			update: "root",
			data: ({ event, root }) => ({
				...root,
				editorDialog: {
					_tag: "Creating",
					date: event.date,
					startMinute: event.startMinute,
					endMinute: event.endMinute,
					defaultCategory: event.defaultCategory ?? "study_block"
				}
			})
		},
		OpenEditOccurrenceDialog: {
			guard: ({ event, root }) =>
				isNonEmptyTrimmedId(event.sourceOverrideId) &&
				root.entries.some((item) => item.entryId === event.sourceEntryId),
			update: "root",
			data: ({ event, root }) => {
				const entry = root.entries.find(
					(item) => item.entryId === event.sourceEntryId
				)
				const override = findOverrideForOccurrence(
					root.overrides,
					event.sourceEntryId,
					event.occurrenceDate
				)
				const resolvedOverrideId = event.sourceOverrideId ?? override?.overrideId
				return {
					...root,
					editorDialog: {
						_tag: "EditingOccurrence",
						sourceEntryId: event.sourceEntryId,
						occurrenceDate: event.occurrenceDate,
						...(resolvedOverrideId !== undefined
							? { sourceOverrideId: resolvedOverrideId }
							: {}),
						isRecurring: entry?._tag === "RecurringWeeklyEntry"
					}
				}
			}
		},
		CloseEditorDialog: {
			update: "root",
			data: ({ root }) => ({
				...root,
				editorDialog: { _tag: "Closed" }
			})
		},
		AttachSignedInUser: {
			guard: ({ event, root }) =>
				event.userId.trim().length > 0 &&
				(root.activeUserId !== event.userId ||
					(root.syncStatus !== "synced" && root.syncStatus !== "syncing")),
			update: "root",
			data: ({ event, root }) => {
				const isCrossUserSwitch =
					root.activeUserId !== null && root.activeUserId !== event.userId
				if (isCrossUserSwitch) {
					return {
						...root,
						entries: [],
						overrides: [],
						editorDialog: { _tag: "Closed" },
						pendingRecurringScope: null,
						undoStack: [],
						redoStack: [],
						activeUserId: event.userId,
						hasCompletedInitialCloudSync: false,
						syncStatus: "syncing",
						lastSyncError: null,
						pendingWriteOps: [
							{ _tag: "ClearLocal" },
							{ _tag: "SyncGuestSchedule", userId: event.userId }
						]
					}
				}
				const isSameUserPostInitialSync =
					root.activeUserId === event.userId &&
					root.hasCompletedInitialCloudSync
				return {
					...root,
					activeUserId: event.userId,
					hasCompletedInitialCloudSync:
						root.activeUserId !== event.userId
							? false
							: root.hasCompletedInitialCloudSync,
					syncStatus: "syncing",
					lastSyncError: null,
					pendingWriteOps: [
						...root.pendingWriteOps,
						{
							_tag: isSameUserPostInitialSync
								? "ReplaceSchedule"
								: "SyncGuestSchedule",
							userId: event.userId
						}
					]
				}
			}
		},
		DetachSignedInUser: {
			update: "root",
			data: ({ root }) => ({
				...root,
				entries: [],
				overrides: [],
				editorDialog: { _tag: "Closed" },
				pendingRecurringScope: null,
				undoStack: [],
				redoStack: [],
				activeUserId: null,
				hasCompletedInitialCloudSync: false,
				syncStatus: "guest_local",
				lastSyncError: null,
				pendingWriteOps: [{ _tag: "ClearLocal" }]
			})
		}
	},
	states: {
		Hydrating: {
			invoke: {
				src: "loadLocal",
				onDone: {
					branches: "afterLoad",
					resolve: ({ output, root, select }) => {
						const wasCleared = root.pendingWriteOps.some(
							(op) => op._tag === "ClearLocal"
						)
						const hydrated = wasCleared
							? EMPTY_STUDENT_SCHEDULE_SNAPSHOT
							: (output.snapshot ?? EMPTY_STUDENT_SCHEDULE_SNAPSHOT)
						const clientInstanceId =
							output.clientInstanceId ?? root.clientInstanceId
						const [firstOp, ...restOps] = root.pendingWriteOps
						if (firstOp !== undefined) {
							return select.syncNext({
								data: { currentOp: firstOp },
								update: {
									data: {
										...root,
										entries: hydrated.entries,
										overrides: hydrated.overrides,
										clientInstanceId,
										pendingWriteOps: restOps
									}
								}
							})
						}
						return select.ready({
							update: {
								data: {
									...root,
									entries: hydrated.entries,
									overrides: hydrated.overrides,
									clientInstanceId,
									syncStatus:
										root.activeUserId !== null ? "synced" : "guest_local",
									pendingWriteOps: []
								}
							}
						})
					}
				}
			}
		},
		Ready: {
			on: {
				AttachSignedInUser: {
					guard: ({ event, root }) =>
						event.userId.trim().length > 0 &&
						(root.activeUserId !== event.userId ||
							root.syncStatus !== "synced"),
					target: "Syncing",
					update: "root",
					data: ({ event, root }) => {
						const isCrossUserSwitch =
							root.activeUserId !== null && root.activeUserId !== event.userId
						if (isCrossUserSwitch) {
							return {
								target: {
									currentOp: { _tag: "ClearLocal" }
								},
								update: {
									...root,
									entries: [],
									overrides: [],
									editorDialog: { _tag: "Closed" },
									pendingRecurringScope: null,
									undoStack: [],
									redoStack: [],
									activeUserId: event.userId,
									hasCompletedInitialCloudSync: false,
									syncStatus: "syncing",
									lastSyncError: null,
									pendingWriteOps: [
										{ _tag: "SyncGuestSchedule", userId: event.userId }
									]
								}
							}
						}
						const isSameUserPostInitialSync =
							root.activeUserId === event.userId &&
							root.hasCompletedInitialCloudSync
						return {
							target: {
								currentOp: {
									_tag: isSameUserPostInitialSync
										? "ReplaceSchedule"
										: "SyncGuestSchedule",
									userId: event.userId
								}
							},
							update: {
								...root,
								activeUserId: event.userId,
								hasCompletedInitialCloudSync:
									root.activeUserId !== event.userId
										? false
										: root.hasCompletedInitialCloudSync,
								syncStatus: "syncing",
								lastSyncError: null,
								pendingWriteOps: []
							}
						}
					}
				},
				DetachSignedInUser: {
					target: "Syncing",
					update: "root",
					data: ({ root }) => ({
						target: { currentOp: { _tag: "ClearLocal" } },
						update: {
							...root,
							entries: [],
							overrides: [],
							editorDialog: { _tag: "Closed" },
							pendingRecurringScope: null,
							undoStack: [],
							redoStack: [],
							activeUserId: null,
							hasCompletedInitialCloudSync: false,
							syncStatus: "guest_local",
							lastSyncError: null,
							pendingWriteOps: []
						}
					})
				},
				RetrySync: {
					guard: ({ root }) =>
						root.activeUserId !== null && root.syncStatus === "sync_error",
					target: "Syncing",
					update: "root",
					data: ({ root }) => ({
						target: {
							currentOp: {
								_tag: root.hasCompletedInitialCloudSync
									? "ReplaceSchedule"
									: "SyncGuestSchedule",
								userId:
									root.activeUserId ??
									ScheduleNonEmptyUserId.makeUnsafe("unreachable")
							}
						},
						update: {
							...root,
							syncStatus: "syncing",
							lastSyncError: null,
							pendingWriteOps: []
						}
					})
				},
				SubmitEditorDialog: {
					guard: ({ event, root }) => isValidSubmitEditorDialog(root, event),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) =>
						resolveReadyMutationPlan(planSubmitEditorDialog(root, event), select)
				},
				MoveOccurrence: {
					guard: ({ event, root }) =>
						isNonEmptyTrimmedId(event.sourceOverrideId) &&
						getScheduleTimeRangeError(
							event.targetStartMinute,
							event.targetEndMinute
						) === null &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) =>
						resolveReadyMutationPlan(planMoveOccurrence(root, event), select)
				},
				ResizeOccurrence: {
					guard: ({ event, root }) =>
						isNonEmptyTrimmedId(event.sourceOverrideId) &&
						getScheduleTimeRangeError(
							event.targetStartMinute,
							event.targetEndMinute
						) === null &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) =>
						resolveReadyMutationPlan(planResizeOccurrence(root, event), select)
				},
				DeleteOccurrence: {
					guard: ({ event, root }) =>
						isNonEmptyTrimmedId(event.sourceOverrideId) &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) =>
						resolveReadyMutationPlan(planDeleteOccurrence(root, event), select)
				},
				ResolveRecurringScope: {
					guard: ({ event, root }) => {
						if (
							root.pendingRecurringScope === null ||
							!isNonEmptyTrimmedId(event.overrideId)
						) {
							return false
						}
						if (event.choice !== "only_this_date") {
							return true
						}
						const pending = root.pendingRecurringScope
						const existingOverride = findOverrideForOccurrence(
							root.overrides,
							pending.entryId,
							pending.occurrenceDate
						)
						const requestedOverrideId =
							existingOverride?.overrideId ??
							pending.sourceOverrideId ??
							event.overrideId
						return (
							existingOverride !== undefined ||
							requestedOverrideId === undefined ||
							!root.overrides.some(
								(item) =>
									item.overrideId === requestedOverrideId &&
									(item.entryId !== pending.entryId ||
										item.occurrenceDate !== pending.occurrenceDate)
							)
						)
					},
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) =>
						resolveReadyMutationPlan(
							planResolveRecurringScope(root, event),
							select
						)
				},
				Undo: {
					guard: ({ root }) => root.undoStack.length > 0,
					branches: "afterReadyMutation",
					resolve: ({ root, select }) =>
						resolveReadyMutationPlan(planUndo(root), select)
				},
				Redo: {
					guard: ({ root }) => root.redoStack.length > 0,
					branches: "afterReadyMutation",
					resolve: ({ root, select }) =>
						resolveReadyMutationPlan(planRedo(root), select)
				}
			}
		},
		Syncing: {
			on: {
				SubmitEditorDialog: {
					guard: ({ event, root }) => isValidSubmitEditorDialog(root, event),
					update: "root",
					data: ({ event, root }) =>
						queuePlanWhileActive(root, planSubmitEditorDialog(root, event))
				},
				MoveOccurrence: {
					guard: ({ event, root }) =>
						isNonEmptyTrimmedId(event.sourceOverrideId) &&
						getScheduleTimeRangeError(
							event.targetStartMinute,
							event.targetEndMinute
						) === null &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					update: "root",
					data: ({ event, root }) =>
						queuePlanWhileActive(root, planMoveOccurrence(root, event))
				},
				ResizeOccurrence: {
					guard: ({ event, root }) =>
						isNonEmptyTrimmedId(event.sourceOverrideId) &&
						getScheduleTimeRangeError(
							event.targetStartMinute,
							event.targetEndMinute
						) === null &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					update: "root",
					data: ({ event, root }) =>
						queuePlanWhileActive(root, planResizeOccurrence(root, event))
				},
				DeleteOccurrence: {
					guard: ({ event, root }) =>
						isNonEmptyTrimmedId(event.sourceOverrideId) &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					update: "root",
					data: ({ event, root }) =>
						queuePlanWhileActive(root, planDeleteOccurrence(root, event))
				},
				ResolveRecurringScope: {
					guard: ({ event, root }) => {
						if (
							root.pendingRecurringScope === null ||
							!isNonEmptyTrimmedId(event.overrideId)
						) {
							return false
						}
						if (event.choice !== "only_this_date") {
							return true
						}
						const pending = root.pendingRecurringScope
						const existingOverride = findOverrideForOccurrence(
							root.overrides,
							pending.entryId,
							pending.occurrenceDate
						)
						const requestedOverrideId =
							existingOverride?.overrideId ??
							pending.sourceOverrideId ??
							event.overrideId
						return (
							existingOverride !== undefined ||
							requestedOverrideId === undefined ||
							!root.overrides.some(
								(item) =>
									item.overrideId === requestedOverrideId &&
									(item.entryId !== pending.entryId ||
										item.occurrenceDate !== pending.occurrenceDate)
							)
						)
					},
					update: "root",
					data: ({ event, root }) =>
						queuePlanWhileActive(root, planResolveRecurringScope(root, event))
				},
				Undo: {
					guard: ({ root }) => root.undoStack.length > 0,
					update: "root",
					data: ({ root }) => queuePlanWhileActive(root, planUndo(root))
				},
				Redo: {
					guard: ({ root }) => root.redoStack.length > 0,
					update: "root",
					data: ({ root }) => queuePlanWhileActive(root, planRedo(root))
				}
			},
			invoke: {
				src: "persistOp",
				input: ({ root, state }) => ({
					op: state.currentOp,
					snapshot: {
						entries: root.entries,
						overrides: root.overrides
					}
				}),
				onDone: {
					branches: "afterPersist",
					reenter: true,
					resolve: ({ output, root, select, state }) => {
						const reconciled = output.snapshot
						const hasPendingClear = root.pendingWriteOps.some(
							(op) => op._tag === "ClearLocal"
						)
						const isMatchingSyncOp =
							root.activeUserId !== null &&
							!hasPendingClear &&
							(state.currentOp._tag === "SyncGuestSchedule" ||
								state.currentOp._tag === "ReplaceSchedule") &&
							state.currentOp.userId === root.activeUserId
						const nextHasCompletedInitialCloudSync =
							root.hasCompletedInitialCloudSync || isMatchingSyncOp
						const normalizedPendingWriteOps =
							root.activeUserId !== null &&
							!hasPendingClear &&
							nextHasCompletedInitialCloudSync
								? upgradeAndCoalesceQueuedGuestSyncOps(
										root.pendingWriteOps,
										root.activeUserId
									)
								: root.pendingWriteOps
						const [nextOp, ...restOps] = normalizedPendingWriteOps

						const reconciledSnapshot =
							reconciled !== null && isMatchingSyncOp
								? nextOp === undefined
									? reconciled
									: state.currentOp._tag === "SyncGuestSchedule"
										? reconcileInFlightGuestSyncSnapshot({
												currentEntries: root.entries,
												currentOverrides: root.overrides,
												pendingWriteOps: normalizedPendingWriteOps,
												sentSnapshot: output.baseSnapshot,
												mergedSnapshot: reconciled
											})
										: null
								: null

						const nextEntries =
							reconciledSnapshot !== null
								? reconciledSnapshot.entries
								: root.entries
						const nextOverrides =
							reconciledSnapshot !== null
								? reconciledSnapshot.overrides
								: root.overrides
						const nextPendingRecurringScope =
							reconciledSnapshot !== null ? null : root.pendingRecurringScope
						const didCompleteInitialCloudSync =
							!root.hasCompletedInitialCloudSync &&
							nextHasCompletedInitialCloudSync
						const nextUndoStack = didCompleteInitialCloudSync
							? []
							: root.undoStack
						const nextRedoStack = didCompleteInitialCloudSync
							? []
							: root.redoStack

						if (nextOp !== undefined) {
							return select.syncNext({
								data: { currentOp: nextOp },
								update: {
									data: {
										...root,
										entries: nextEntries,
										overrides: nextOverrides,
										pendingRecurringScope: nextPendingRecurringScope,
										undoStack: nextUndoStack,
										redoStack: nextRedoStack,
										hasCompletedInitialCloudSync:
											nextHasCompletedInitialCloudSync,
										pendingWriteOps: restOps
									}
								}
							})
						}

						const nextSyncStatus: ScheduleSyncStatus =
							root.activeUserId === null
								? "guest_local"
								: output.preserveSyncError && root.syncStatus === "sync_error"
									? "sync_error"
									: "synced"
						const nextLastSyncError =
							nextSyncStatus === "sync_error" ? root.lastSyncError : null

						return select.ready({
							update: {
								data: {
									...root,
									entries: nextEntries,
									overrides: nextOverrides,
									pendingRecurringScope: nextPendingRecurringScope,
									undoStack: nextUndoStack,
									redoStack: nextRedoStack,
									hasCompletedInitialCloudSync:
										nextHasCompletedInitialCloudSync,
									syncStatus: nextSyncStatus,
									lastSyncError: nextLastSyncError,
									pendingWriteOps: []
								}
							}
						})
					}
				},
				onFailure: {
					branches: "afterPersist",
					reenter: true,
					resolve: ({ error, root, select, state }) => {
						if (root.activeUserId === null) {
							const [nextOp, ...restOps] = root.pendingWriteOps
							return nextOp !== undefined
								? select.syncNext({
										data: { currentOp: nextOp },
										update: {
											data: {
												...root,
												syncStatus: "guest_local",
												lastSyncError: null,
												pendingWriteOps: restOps
											}
										}
									})
								: select.ready({
										update: {
											data: {
												...root,
												syncStatus: "guest_local",
												lastSyncError: null,
												pendingWriteOps: []
											}
										}
									})
						}

						const hasPendingClear = root.pendingWriteOps.some(
							(op) => op._tag === "ClearLocal"
						)
						const isStaleSessionOp =
							hasPendingClear ||
							("userId" in state.currentOp &&
								state.currentOp.userId !== root.activeUserId)
						if (isStaleSessionOp) {
							const [nextOp, ...restOps] = root.pendingWriteOps
							return nextOp !== undefined
								? select.syncNext({
										data: { currentOp: nextOp },
										update: {
											data: {
												...root,
												syncStatus: "syncing",
												lastSyncError: null,
												pendingWriteOps: restOps
											}
										}
									})
								: select.ready({
										update: {
											data: {
												...root,
												syncStatus: "synced",
												lastSyncError: null,
												pendingWriteOps: []
											}
										}
									})
						}

						if (root.pendingWriteOps.length > 0) {
							return select.syncNext({
								data: { currentOp: { _tag: "SaveLocalOnly" } },
								update: {
									data: {
										...root,
										syncStatus: "sync_error",
										lastSyncError: error.message,
										pendingWriteOps: []
									}
								}
							})
						}

						return select.ready({
							update: {
								data: {
									...root,
									syncStatus: "sync_error",
									lastSyncError: error.message,
									pendingWriteOps: []
								}
							}
						})
					}
				}
			}
		}
	}
})
