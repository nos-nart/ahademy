import { Machine } from "@typeonce/effect-machine"
import { Effect, Schema } from "effect"
import { Subject } from "../curriculum"
import type { ScheduleSyncError } from "../errors"
import {
	ConceptId,
	ExamId,
	ScheduleEntryId,
	ScheduleOverrideId,
	UserId
} from "../ids"
import { SchedulePersistenceService } from "../domains/schedule/persistence-service"
import {
	ALL_SCHEDULE_BLOCK_CATEGORIES,
	CancelledOccurrence,
	compactOptionalScheduleString,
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
	ScheduleOverride,
	ScheduleRecurringScopeChoice,
	ScheduleSyncStatus,
	ScheduleViewMode,
	ScheduleWeekSpan,
	StudentScheduleSnapshot,
	addDaysIsoDate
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
		userId: UserId,
		entry: ScheduleEntry
	}),
	Schema.Struct({
		_tag: Schema.Literal("DeleteEntry"),
		userId: UserId,
		entryId: ScheduleEntryId
	}),
	Schema.Struct({
		_tag: Schema.Literal("UpsertOverride"),
		userId: UserId,
		override: ScheduleOverride
	}),
	Schema.Struct({
		_tag: Schema.Literal("DeleteOverride"),
		userId: UserId,
		overrideId: ScheduleOverrideId
	}),
	Schema.Struct({
		_tag: Schema.Literal("SyncGuestSchedule"),
		userId: UserId
	}),
	Schema.Struct({
		_tag: Schema.Literal("ReplaceSchedule"),
		userId: UserId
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
		editorDialog: ScheduleEditorDialogState,
		pendingRecurringScope: Schema.NullOr(PendingRecurringScopeAction),
		undoStack: Schema.Array(StudentScheduleSnapshot),
		redoStack: Schema.Array(StudentScheduleSnapshot),
		activeUserId: Schema.NullOr(UserId),
		syncStatus: ScheduleSyncStatus,
		lastSyncError: Schema.NullOr(Schema.String),
		pendingWriteOps: Schema.Array(SchedulePersistenceOp),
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
		userId: UserId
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
	OpenCreateDialog: {
		date: IsoDateString,
		startMinute: ScheduleMinute,
		endMinute: ScheduleMinute,
		defaultCategory: Schema.optional(ScheduleBlockCategory)
	},
	OpenEditOccurrenceDialog: {
		sourceEntryId: ScheduleEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleOverrideId)
	},
	CloseEditorDialog: {},
	SubmitEditorDialog: {
		mode: Schema.Literals(["create", "edit"]),
		entryId: Schema.optional(ScheduleEntryId),
		occurrenceDate: Schema.optional(IsoDateString),
		sourceOverrideId: Schema.optional(ScheduleOverrideId),
		recurrenceKind: Schema.Literals(["RecurringWeeklyEntry", "OneOffEntry"]),
		title: Schema.NonEmptyString,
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
		updatedAtEpochMs: Schema.optional(Schema.Int)
	},
	MoveOccurrence: {
		sourceEntryId: ScheduleEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleOverrideId),
		targetDate: IsoDateString,
		targetStartMinute: ScheduleMinute,
		targetEndMinute: ScheduleMinute,
		updatedAtEpochMs: Schema.optional(Schema.Int)
	},
	ResizeOccurrence: {
		sourceEntryId: ScheduleEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleOverrideId),
		targetStartMinute: ScheduleMinute,
		targetEndMinute: ScheduleMinute,
		updatedAtEpochMs: Schema.optional(Schema.Int)
	},
	DeleteOccurrence: {
		sourceEntryId: ScheduleEntryId,
		occurrenceDate: IsoDateString,
		sourceOverrideId: Schema.optional(ScheduleOverrideId),
		updatedAtEpochMs: Schema.optional(Schema.Int)
	},
	ResolveRecurringScope: {
		choice: ScheduleRecurringScopeChoice,
		overrideId: Schema.optional(ScheduleOverrideId),
		updatedAtEpochMs: Schema.optional(Schema.Int)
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
	readonly editorDialog: ScheduleEditorDialogState
	readonly pendingRecurringScope: PendingRecurringScopeAction | null
	readonly undoStack: ReadonlyArray<StudentScheduleSnapshot>
	readonly redoStack: ReadonlyArray<StudentScheduleSnapshot>
	readonly activeUserId: UserId | null
	readonly syncStatus: ScheduleSyncStatus
	readonly lastSyncError: string | null
	readonly pendingWriteOps: ReadonlyArray<SchedulePersistenceOp>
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

const sortUniqueWeekdays = (
	days: ReadonlyArray<IsoWeekday>,
	fallback: IsoWeekday
): readonly [IsoWeekday, ...Array<IsoWeekday>] => {
	const unique = ALL_ISO_WEEKDAYS_ORDER.filter((day) => days.includes(day))
	const [first, ...rest] = unique
	return first !== undefined ? [first, ...rest] : [fallback]
}

const ALL_ISO_WEEKDAYS_ORDER: readonly [
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday,
	IsoWeekday
] = [1, 2, 3, 4, 5, 6, 7]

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
	const timestamp = event.updatedAtEpochMs ?? seq

	if (event.mode === "create") {
		const entryId =
			event.entryId ?? ScheduleEntryId.makeUnsafe(`sched-entry-${seq}`)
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
		const op: SchedulePersistenceOp =
			root.activeUserId !== null
				? { _tag: "UpsertEntry", userId: root.activeUserId, entry: newEntry }
				: { _tag: "SaveLocalOnly" }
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
			opsToQueue: [op]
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
			...(event.effectiveFrom !== undefined
				? { effectiveFrom: event.effectiveFrom }
				: {}),
			...(event.effectiveUntil !== undefined
				? { effectiveUntil: event.effectiveUntil }
				: {}),
			startMinute: event.startMinute,
			endMinute: event.endMinute,
			...(event.linkedConceptId !== undefined
				? { linkedConceptId: event.linkedConceptId }
				: {}),
			...(event.linkedExamId !== undefined
				? { linkedExamId: event.linkedExamId }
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
		linkedConceptId: event.linkedConceptId,
		linkedExamId: event.linkedExamId,
		updatedAtEpochMs: timestamp
	})
	const nextEntries = root.entries.map((item) =>
		item.entryId === existing.entryId ? updatedEntry : item
	)
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? {
					_tag: "UpsertEntry",
					userId: root.activeUserId,
					entry: updatedEntry
				}
			: { _tag: "SaveLocalOnly" }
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
		opsToQueue: [op]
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
		updatedAtEpochMs: event.updatedAtEpochMs ?? seq
	}
	const nextEntries = root.entries.map((item) =>
		item.entryId === existing.entryId ? updatedEntry : item
	)
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? {
					_tag: "UpsertEntry",
					userId: root.activeUserId,
					entry: updatedEntry
				}
			: { _tag: "SaveLocalOnly" }
	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: seq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue: [op]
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
		updatedAtEpochMs: event.updatedAtEpochMs ?? seq
	}
	const nextEntries = root.entries.map((item) =>
		item.entryId === existing.entryId ? updatedEntry : item
	)
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? {
					_tag: "UpsertEntry",
					userId: root.activeUserId,
					entry: updatedEntry
				}
			: { _tag: "SaveLocalOnly" }
	return {
		nextRoot: {
			...root,
			entries: nextEntries,
			undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
			redoStack: [],
			nextSeq: seq + 1,
			...makeSyncFields(root, true)
		},
		opsToQueue: [op]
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
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? {
					_tag: "DeleteEntry",
					userId: root.activeUserId,
					entryId: existing.entryId
				}
			: { _tag: "SaveLocalOnly" }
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
		opsToQueue: [op]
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
	if (parent === undefined) {
		return {
			nextRoot: { ...root, pendingRecurringScope: null },
			opsToQueue: []
		}
	}

	const seq = root.nextSeq
	const timestamp = event.updatedAtEpochMs ?? seq
	const existingOverride = findOverrideForOccurrence(
		root.overrides,
		pending.entryId,
		pending.occurrenceDate
	)

	if (event.choice === "only_this_date") {
		const resolvedOverrideId =
			existingOverride?.overrideId ??
			pending.sourceOverrideId ??
			event.overrideId ??
			ScheduleOverrideId.makeUnsafe(`sched-override-${seq}`)

		if (pending._tag === "DeleteOccurrence") {
			const cancelled: CancelledOccurrence = {
				_tag: "CancelledOccurrence",
				overrideId: resolvedOverrideId,
				entryId: pending.entryId,
				occurrenceDate: pending.occurrenceDate,
				updatedAtEpochMs: timestamp
			}
			const nextOverrides = upsertOverrideInList(root.overrides, cancelled)
			const op: SchedulePersistenceOp =
				root.activeUserId !== null
					? {
							_tag: "UpsertOverride",
							userId: root.activeUserId,
							override: cancelled
						}
					: { _tag: "SaveLocalOnly" }
			return {
				nextRoot: {
					...root,
					overrides: nextOverrides,
					pendingRecurringScope: null,
					undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
					redoStack: [],
					nextSeq: seq + 1,
					...makeSyncFields(root, true)
				},
				opsToQueue: [op]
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
					replacementDate: pending.date,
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
		const op: SchedulePersistenceOp =
			root.activeUserId !== null
				? {
						_tag: "UpsertOverride",
						userId: root.activeUserId,
						override: rescheduled
					}
				: { _tag: "SaveLocalOnly" }
		return {
			nextRoot: {
				...root,
				overrides: nextOverrides,
				pendingRecurringScope: null,
				undoStack: pushUndoSnapshot(root.undoStack, takeSnapshot(root)),
				redoStack: [],
				nextSeq: seq + 1,
				...makeSyncFields(root, true)
			},
			opsToQueue: [op]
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
		const op: SchedulePersistenceOp =
			root.activeUserId !== null
				? {
						_tag: "DeleteEntry",
						userId: root.activeUserId,
						entryId: parent.entryId
					}
				: { _tag: "SaveLocalOnly" }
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
			opsToQueue: [op]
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
			const previousDate =
				existingOverride?._tag === "RescheduledOccurrence"
					? existingOverride.replacementDate
					: pending.occurrenceDate
			const oldWeekday = getIsoWeekdayForDate(previousDate)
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
		case "EditOccurrence":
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
				effectiveFrom: pending.effectiveFrom,
				effectiveUntil: pending.effectiveUntil,
				startMinute: pending.startMinute,
				endMinute: pending.endMinute,
				linkedConceptId: pending.linkedConceptId,
				linkedExamId: pending.linkedExamId,
				updatedAtEpochMs: timestamp
			})
			break
	}

	const nextEntries = root.entries.map((item) =>
		item.entryId === parent.entryId ? nextEntry : item
	)
	const nextOverrides =
		nextEntry._tag === "OneOffEntry"
			? root.overrides.filter((item) => item.entryId !== parent.entryId)
			: existingOverride !== undefined
				? root.overrides.filter(
						(item) => item.overrideId !== existingOverride.overrideId
					)
				: root.overrides

	const opsToQueue: Array<SchedulePersistenceOp> = []
	if (root.activeUserId !== null) {
		if (nextEntry._tag === "RecurringWeeklyEntry" && existingOverride !== undefined) {
			opsToQueue.push({
				_tag: "DeleteOverride",
				userId: root.activeUserId,
				overrideId: existingOverride.overrideId
			})
		}
		opsToQueue.push({
			_tag: "UpsertEntry",
			userId: root.activeUserId,
			entry: nextEntry
		})
	} else {
		opsToQueue.push({ _tag: "SaveLocalOnly" })
	}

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
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? { _tag: "ReplaceSchedule", userId: root.activeUserId }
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
	const op: SchedulePersistenceOp =
		root.activeUserId !== null
			? { _tag: "ReplaceSchedule", userId: root.activeUserId }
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
			...makeSyncFields(root, true)
		},
		opsToQueue: [op]
	}
}

const queuePlanWhileActive = (
	root: StudentScheduleRootData,
	plan: MutationPlanResult
): StudentScheduleRootData =>
	plan.opsToQueue.length > 0
		? {
				...plan.nextRoot,
				pendingWriteOps: [...plan.nextRoot.pendingWriteOps, ...plan.opsToQueue]
			}
		: plan.nextRoot

interface ScheduleEffectResult {
	readonly snapshot: StudentScheduleSnapshot | null
	readonly preserveSyncError: boolean
}

const loadLocalSnapshotEffect: Effect.Effect<
	ScheduleEffectResult,
	never,
	SchedulePersistenceService
> = Effect.gen(function*() {
	const service = yield* SchedulePersistenceService
	const loaded = yield* service.loadLocalSnapshot()
	return { snapshot: loaded, preserveSyncError: false }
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
				return { snapshot: null, preserveSyncError: true }
			case "ClearLocal":
				yield* service.clearLocalSnapshot()
				return { snapshot: null, preserveSyncError: false }
			case "UpsertEntry":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.upsertEntry(input.op.userId, input.op.entry)
				return { snapshot: null, preserveSyncError: false }
			case "DeleteEntry":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.deleteEntry(input.op.userId, input.op.entryId)
				return { snapshot: null, preserveSyncError: false }
			case "UpsertOverride":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.upsertOverride(input.op.userId, input.op.override)
				return { snapshot: null, preserveSyncError: false }
			case "DeleteOverride":
				yield* service.saveLocalSnapshot(input.snapshot)
				yield* service.deleteOverride(input.op.userId, input.op.overrideId)
				return { snapshot: null, preserveSyncError: false }
			case "SyncGuestSchedule": {
				yield* service.saveLocalSnapshot(input.snapshot)
				const merged = yield* service.syncGuestSchedule(
					input.op.userId,
					input.snapshot
				)
				yield* service.saveLocalSnapshot(merged)
				return { snapshot: merged, preserveSyncError: false }
			}
			case "ReplaceSchedule": {
				yield* service.saveLocalSnapshot(input.snapshot)
				const replaced = yield* service.replaceSchedule(
					input.op.userId,
					input.snapshot
				)
				yield* service.saveLocalSnapshot(replaced)
				return { snapshot: replaced, preserveSyncError: false }
			}
		}
	})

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
		editorDialog: { _tag: "Closed" },
		pendingRecurringScope: null,
		undoStack: [],
		redoStack: [],
		activeUserId: null,
		syncStatus: "guest_local",
		lastSyncError: null,
		pendingWriteOps: [],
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
				const stepDays =
					root.viewMode === "week" ? event.direction * 7 : event.direction
				return {
					...root,
					anchorDate: addDaysIsoDate(root.anchorDate, stepDays)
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
				root.activeUserId !== event.userId ||
				(root.syncStatus !== "synced" && root.syncStatus !== "syncing"),
			update: "root",
			data: ({ event, root }) => ({
				...root,
				activeUserId: event.userId,
				syncStatus: "syncing",
				lastSyncError: null,
				pendingWriteOps: [
					...root.pendingWriteOps,
					{ _tag: "SyncGuestSchedule", userId: event.userId }
				]
			})
		},
		DetachSignedInUser: {
			guard: ({ root }) => root.activeUserId !== null,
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
				syncStatus: "guest_local",
				lastSyncError: null,
				pendingWriteOps: [{ _tag: "ClearLocal" }]
			})
		},
		SubmitEditorDialog: {
			guard: ({ event, root }) =>
				event.title.trim().length > 0 &&
				getScheduleTimeRangeError(event.startMinute, event.endMinute) === null &&
				(event.recurrenceKind !== "RecurringWeeklyEntry" ||
					(event.daysOfWeek !== undefined && event.daysOfWeek.length > 0)) &&
				(event.mode === "create" ||
					resolveEditTargetEntry(root, event.entryId) !== undefined),
			update: "root",
			data: ({ event, root }) =>
				queuePlanWhileActive(root, planSubmitEditorDialog(root, event))
		},
		MoveOccurrence: {
			guard: ({ event, root }) =>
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
				root.entries.some((item) => item.entryId === event.sourceEntryId),
			update: "root",
			data: ({ event, root }) =>
				queuePlanWhileActive(root, planDeleteOccurrence(root, event))
		},
		ResolveRecurringScope: {
			guard: ({ root }) => root.pendingRecurringScope !== null,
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
						const [firstOp, ...restOps] = root.pendingWriteOps
						if (firstOp !== undefined) {
							return select.syncNext({
								data: { currentOp: firstOp },
								update: {
									data: {
										...root,
										entries: hydrated.entries,
										overrides: hydrated.overrides,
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
						root.activeUserId !== event.userId ||
						root.syncStatus !== "synced",
					target: "Syncing",
					update: "root",
					data: ({ event, root }) => ({
						target: {
							currentOp: { _tag: "SyncGuestSchedule", userId: event.userId }
						},
						update: {
							...root,
							activeUserId: event.userId,
							syncStatus: "syncing",
							lastSyncError: null,
							pendingWriteOps: []
						}
					})
				},
				DetachSignedInUser: {
					guard: ({ root }) => root.activeUserId !== null,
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
								_tag: "ReplaceSchedule",
								userId: root.activeUserId ?? UserId.makeUnsafe("")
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
					guard: ({ event, root }) =>
						event.title.trim().length > 0 &&
						getScheduleTimeRangeError(event.startMinute, event.endMinute) ===
							null &&
						(event.recurrenceKind !== "RecurringWeeklyEntry" ||
							(event.daysOfWeek !== undefined &&
								event.daysOfWeek.length > 0)) &&
						(event.mode === "create" ||
							resolveEditTargetEntry(root, event.entryId) !== undefined),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) => {
						const plan = planSubmitEditorDialog(root, event)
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
				},
				MoveOccurrence: {
					guard: ({ event, root }) =>
						getScheduleTimeRangeError(
							event.targetStartMinute,
							event.targetEndMinute
						) === null &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) => {
						const plan = planMoveOccurrence(root, event)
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
				},
				ResizeOccurrence: {
					guard: ({ event, root }) =>
						getScheduleTimeRangeError(
							event.targetStartMinute,
							event.targetEndMinute
						) === null &&
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) => {
						const plan = planResizeOccurrence(root, event)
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
				},
				DeleteOccurrence: {
					guard: ({ event, root }) =>
						root.entries.some((item) => item.entryId === event.sourceEntryId),
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) => {
						const plan = planDeleteOccurrence(root, event)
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
				},
				ResolveRecurringScope: {
					guard: ({ root }) => root.pendingRecurringScope !== null,
					branches: "afterReadyMutation",
					resolve: ({ event, root, select }) => {
						const plan = planResolveRecurringScope(root, event)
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
				},
				Undo: {
					guard: ({ root }) => root.undoStack.length > 0,
					branches: "afterReadyMutation",
					resolve: ({ root, select }) => {
						const plan = planUndo(root)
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
				},
				Redo: {
					guard: ({ root }) => root.redoStack.length > 0,
					branches: "afterReadyMutation",
					resolve: ({ root, select }) => {
						const plan = planRedo(root)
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
				}
			}
		},
		Syncing: {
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
					resolve: ({ output, root, select }) => {
						const [nextOp, ...restOps] = root.pendingWriteOps
						const reconciled = output.snapshot
						const shouldApplyReconciled =
							reconciled !== null &&
							root.activeUserId !== null &&
							nextOp === undefined
						const nextEntries = shouldApplyReconciled
							? reconciled.entries
							: root.entries
						const nextOverrides = shouldApplyReconciled
							? reconciled.overrides
							: root.overrides

						if (nextOp !== undefined) {
							return select.syncNext({
								data: { currentOp: nextOp },
								update: {
									data: {
										...root,
										entries: nextEntries,
										overrides: nextOverrides,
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
					resolve: ({ error, root, select }) => {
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
