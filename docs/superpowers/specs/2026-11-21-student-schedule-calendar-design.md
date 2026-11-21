# Student schedule and calendar workspace

## 1. Goal

Add a built-in `/schedule` workspace to Ahademy so students can organize recurring school classes, extra classes, group meetings, study sessions, and exam dates in one direct-manipulation timetable. Students edit blocks by drawing, moving, and stretching on a weekly or daily time grid modeled on `https://ui-sdk.dev/sink?uses=stackSpans`. Guests can build and keep a schedule immediately in browser storage, and signed-in accounts sync automatically to Postgres through Effect RPC.

## 2. Scope boundaries

Version 1 delivers the core timetable experience and establishes clean extension hooks for later phases.

In scope for version 1:

- Fullscreen `/schedule` workspace with a docked left sidebar, a full-height scrollable week or day grid, and a compact Home button.
- Direct manipulation on the grid through `@ui-sdk/core` `createSpans`, `stackSpans`, and `createChange`. Users draw to create, drag across days to move, stretch start or end edges to resize, and split overlapping blocks side by side.
- Two-layer schedule model separating recurring weekly series and one-off events from dated single-occurrence cancellations and reschedules.
- Dual persistence. Guests get immediate local storage through `StorageService`, and signed-in students sync idempotently to Postgres through Effect RPC.
- Full bilingual Vietnamese and English copy through Paraglide with zero inline locale ternaries.

Deferred to later phases:

- Curriculum deep-link pickers connecting schedule blocks to lessons, Study Studio tools, exams, or AI Tutor threads. The optional `linkedConceptId` and `linkedExamId` fields sit on `ScheduleEntry` now so v2 adds UI pickers without a database migration.
- Exam countdown banners and automatic free-gap review suggestions driven by `conceptMastery`.
- BYOK AI photo or text timetable import and `createAgent` schedule editing from the AI Tutor.
- One-click `.ics` calendar export.

## 3. Architecture overview

| Layer | Location | Responsibility |
| --- | --- | --- |
| Domain schemas and projection | `packages/domain/src/domains/schedule/` | Branded IDs, wall-clock schemas, category table, pure range projection, and weekly totals |
| Client state machine | `packages/domain/src/machines/student-schedule.ts` | `StudentScheduleMachine` owning view controls, dialogs, recurring scope prompts, 50-step undo and redo, and sync state |
| RPC contract | `packages/domain/src/rpc/schedule-rpcs.ts` | Seven Effect RPC endpoints merged into `AhademyRpcs` |
| Database schema and repo | `packages/database/src/schema.ts`, `packages/database/src/schedule-repository.ts`, `packages/database/src/index.ts` | Drizzle tables `schedule_entries` and `schedule_overrides` plus idempotent queries |
| Server domain store | `apps/server/src/domains/schedule/`, `apps/server/src/worker.ts`, `apps/server/src/index.ts` | `ScheduleStore`, `in-memory-schedule-store.ts`, `backed-schedule-store.ts`, and RPC handler registration |
| UI grid component | `packages/ui/src/components/schedule-grid.tsx` | Isolated `@ui-sdk/core` span track wrapper styled with `@ahademy/ui` tokens |
| Web workspace and route | `apps/web/src/domains/schedule/`, `apps/web/src/router.tsx`, `apps/web/src/AhademyAppShell.tsx` | Fullscreen `/schedule` route, sidebar, toolbar, editor dialogs, and `SchedulePersistenceServiceLive` |

This split enforces every repo lint boundary. `packages/domain/src/` imports only `effect` and `@typeonce/effect-machine`. `@ui-sdk/core` lives solely inside `packages/ui`. `apps/web/src/domains/schedule/` uses zero `useState` or `useReducer` hooks and zero direct browser storage calls.

## 4. Domain model and recurrence rules

### 4.1 Branded identifiers and errors

Add two branded identifiers in `packages/domain/src/ids.ts`:

- `ScheduleEntryId = Schema.String.pipe(Schema.brand("ScheduleEntryId"))`
- `ScheduleOverrideId = Schema.String.pipe(Schema.brand("ScheduleOverrideId"))`

Add two tagged errors in `packages/domain/src/errors.ts`:

- `ScheduleEntryNotFoundError` with `entryId: ScheduleEntryId`
- `InvalidScheduleTimeRangeError` with `startMinute: Schema.Int`, `endMinute: Schema.Int`, and `reason: Schema.String`

### 4.2 Wall-clock types and categories

Define the core schemas in `packages/domain/src/domains/schedule/schema.ts`:

- `IsoDateString` validates `YYYY-MM-DD` strings against real calendar dates so month rollovers and leap years reject invalid dates at the boundary.
- `IsoWeekday` uses `Schema.Literals([1, 2, 3, 4, 5, 6, 7])`, where `1` is Monday and `7` is Sunday.
- `ScheduleMinute` validates integers from `0` through `1440` that are multiples of `15`. Storing local wall-clock minutes keeps a Monday `07:30` class at `07:30` without timezone drift.
- `ScheduleBlockCategory` uses `Schema.Literals(["school_class", "extra_class", "meeting", "study_block", "exam_deadline"])`.
- `SCHEDULE_CATEGORY_STYLE_TABLE` maps each category in one readonly table to its semantic hue token, accent border token, and tint surface class so styling rules never branch in JSX.

Shared entry metadata fields:

- `entryId: ScheduleEntryId`
- `title: Schema.NonEmptyString`
- `category: ScheduleBlockCategory`
- `subject: Schema.optional(Subject)` from `ALL_STEM_SUBJECTS`, left omitted for non-STEM classes such as Literature or English
- `teacherOrHost: Schema.optional(Schema.String)`
- `locationOrLink: Schema.optional(Schema.String)`
- `notes: Schema.optional(Schema.String)`
- `startMinute: ScheduleMinute`
- `endMinute: ScheduleMinute`
- `linkedConceptId: Schema.optional(ConceptId)`
- `linkedExamId: Schema.optional(ExamId)`
- `updatedAtEpochMs: Schema.Int`

As a boundary invariant, `validateScheduleTimeRange` enforces `startMinute < endMinute`, a minimum duration of `15` minutes, and both bounds inside `0` through `1440`.

### 4.3 Two-layer recurrence and overrides

Layer 1 defines `ScheduleEntry` as a discriminated union:

- `RecurringWeeklyEntry` carries `_tag: "RecurringWeeklyEntry"`, `daysOfWeek: Schema.NonEmptyArray(IsoWeekday)`, optional `effectiveFrom: IsoDateString`, and optional `effectiveUntil: IsoDateString`.
- `OneOffEntry` carries `_tag: "OneOffEntry"` and `date: IsoDateString`.

Layer 2 defines `ScheduleOverride` as a discriminated union attached to a recurring entry by `entryId: ScheduleEntryId` and `occurrenceDate: IsoDateString`:

- `CancelledOccurrence` carries `_tag: "CancelledOccurrence"` and hides the matching occurrence on `occurrenceDate`.
- `RescheduledOccurrence` carries `_tag: "RescheduledOccurrence"`, `replacementDate: IsoDateString`, `replacementStartMinute: ScheduleMinute`, `replacementEndMinute: ScheduleMinute`, and optional patched `title`, `locationOrLink`, and `notes`.

### 4.4 Pure range projection

Implement pure functions in `packages/domain/src/domains/schedule/projection.ts`:

- `projectScheduleRange(entries, overrides, startDate, dayCount)` expands every recurring entry across the requested date window, filters by `effectiveFrom` and `effectiveUntil`, applies matching `CancelledOccurrence` removals, moves or patches matching `RescheduledOccurrence` items even when `replacementDate` shifts from an adjacent week into the requested window, adds matching `OneOffEntry` blocks, and returns sorted `ProjectedScheduleOccurrence` records.
- Each `ProjectedScheduleOccurrence` exposes `occurrenceKey`, `sourceEntryId`, optional `sourceOverrideId`, `isRecurring`, `isOverride`, `date`, `dayOfWeek`, `startMinute`, `endMinute`, `category`, `title`, and resolved optional metadata fields.
- `computeCategoryWeeklyMinutes(occurrences)` sums total minutes per `ScheduleBlockCategory` for the sidebar legend.
- `selectUpcomingOccurrences(occurrences, todayIsoDate, currentMinute, limit)` returns the next upcoming blocks sorted by date and `startMinute` for the sidebar Next Up list.

## 5. Workspace layout and `ScheduleGrid`

### 5.1 Fullscreen two-pane workspace

Add `data-layout="schedule-fullscreen"` in `apps/web/src/AhademyAppShell.tsx` and `packages/tailwind/src/theme.css` matching `studio-fullscreen` and `tutor-fullscreen`. The outer shell fills `100dvh` and `w-screen` with `overflow-hidden` and omits the global header and footer.

Mount `StudentScheduleWorkspace` inside `ResizablePanelGroup` with `orientation="horizontal"`, `data-slot="schedule-two-pane-layout"`, and a `2px` `ResizableHandle`:

- **Left docked sidebar, `data-slot="schedule-left-sidebar"`.** Uses `defaultSize="280px"`, `minSize="240px"`, and `maxSize="340px"`.
  - Top `48px` header with `border-b-2 border-border`, workspace title, and an icon `+` quick-add button, `data-slot="schedule-new-block-btn"`.
  - Mini month grid using existing `Calendar` from `packages/ui/src/components/calendar.tsx` to jump `anchorDate`, highlighting dates that contain projected blocks.
  - Category visibility toggles using `Checkbox` from `@ahademy/ui` with colored status dots and formatted weekly hours per category.
  - Compact Next Up section showing up to three upcoming blocks with time, title, and category accent.
  - Bottom `border-t-2 border-border` footer, `data-slot="schedule-sidebar-footer"`, holding an icon-only Home button, `data-slot="schedule-back-home-button"`, paired with a sync status indicator and a Retry action when `syncStatus === "sync_error"`.
- **Right main canvas, `data-slot="schedule-main-canvas"`.**
  - Top `48px` toolbar with `border-b-2 border-border`. The left group holds a **Today** button, previous and next step buttons, and a `Playfair Display` heading showing the active week range or day date. The right group holds a `ButtonGroup` for **Week** and **Day** view, a `ButtonGroup` for **6 days** and **7 days** defaulting to Monday through Saturday, and Undo and Redo icon buttons bound to `Meta+Z` or `Ctrl+Z` and `Meta+Shift+Z` or `Ctrl+Shift+Z`.
  - Scrollable grid area mounting `<ScheduleGrid />`.

### 5.2 `ScheduleGrid` on `@ui-sdk/core`

Pin `@ui-sdk/core` in `pnpm-workspace.yaml` catalog and add it only to `packages/ui/package.json`. Implement `packages/ui/src/components/schedule-grid.tsx` and export `ScheduleGrid` from `packages/ui/src/index.ts`.

`ScheduleGrid` behavior:

- Imports `createSpans`, `stackSpans`, and `createChange` from `@ui-sdk/core`.
- Renders a `52px` left monospace hour gutter with `tabular-nums` alongside `6` or `7` equal day tracks in Week view or `1` wide track in Day view.
- Displays `06:00` through `22:00` by default in `15`-minute snap increments and expands automatically to include the earliest `startMinute` or latest `endMinute` when an occurrence falls outside that window.
- Draws a subtle horizontal current-time hairline across today's column.
- Calls `stackSpans` per day track so overlapping occurrences split column width evenly via `inset-inline-start` and `width`.
- Sets `data-short=""` on blocks of `45` minutes or shorter and on narrow overlap lanes so dense blocks show title and time cleanly while wider blocks show teacher and location or link.
- Exposes `data-span-edge="start"` and `data-span-edge="end"` resize handles on each occurrence and emits normalized callbacks for `onCreateRange`, `onMoveOccurrence`, `onResizeOccurrence`, and `onSelectOccurrence`.
- Preserves accessible semantics on every block using `role="button"`, `aria-roledescription`, a descriptive `aria-label` containing title, day, and time range, and keyboard focus and movement through `createSpans`.
- Styles every surface strictly with `@ahademy/ui` tokens including `rounded-sm`, `border-border`, soft category tints, a thick left accent bar, and high-contrast ink. Zero banned `rounded-md` through `rounded-3xl` or blurred `shadow-*` tokens appear.

### 5.3 Editor dialog and recurring scope prompt

- **`ScheduleEntryDialog`.** Built with existing `@ahademy/ui` `Dialog`, `Input`, `Textarea`, `Select`, `ButtonGroup`, and `ToggleGroup`. Switches cleanly between recurring weekly entries with `M` through `S` weekday chips and one-off dated entries. Start and end times use structured `15`-minute `Select` pickers validated against `validateScheduleTimeRange`.
- **Direct commits versus recurring scope.** Dragging, resizing, editing, or deleting a `OneOffEntry` commits immediately and records an undo snapshot. Performing any of those actions on an occurrence of a `RecurringWeeklyEntry` opens `RecurringScopeDialog` with two choices. **Only this date** writes a `ScheduleOverride` keyed by the original `entryId` and `occurrenceDate`, while **Every week** mutates or deletes the underlying `RecurringWeeklyEntry`. Updating an occurrence that is already a `RescheduledOccurrence` updates that override in place under its original `occurrenceDate`, and deleting it with **Only this date** replaces that override with a `CancelledOccurrence`.

## 6. State machine, dual persistence, database schema, and RPCs

### 6.1 `StudentScheduleMachine`

Define `StudentScheduleMachine` in `packages/domain/src/machines/student-schedule.ts` using `@typeonce/effect-machine` with pure synchronous planning callbacks and inline `.handle(...)` blocks. Bind the machine through `AtomMachine.bind(Atom.runtime(AppLayer))` in `apps/web/src/shared/atom-runtime.ts`.

Machine context:

- `entries: ReadonlyArray<ScheduleEntry>`
- `overrides: ReadonlyArray<ScheduleOverride>`
- `viewMode: "week" | "day"`
- `weekSpan: 6 | 7`
- `anchorDate: IsoDateString`
- `visibleCategories: ReadonlyArray<ScheduleBlockCategory>`
- `editorDialog: ScheduleEditorDialogState`
- `pendingRecurringScope: PendingRecurringScopeAction | null`
- `undoStack: ReadonlyArray<StudentScheduleSnapshot>` capped at `50` entries
- `redoStack: ReadonlyArray<StudentScheduleSnapshot>` capped at `50` entries
- `activeUserId: UserId | null`
- `syncStatus: "guest_local" | "syncing" | "synced" | "sync_error"`
- `lastSyncError: string | null`

Undo and redo restore `entries` and `overrides` without resetting `viewMode`, `weekSpan`, `anchorDate`, or `visibleCategories`, then persist the restored snapshot through `SchedulePersistenceService`.

### 6.2 `SchedulePersistenceService` and sync lifecycle

Define `SchedulePersistenceService` in `packages/domain/src/domains/schedule/persistence-service.ts`, implemented in `apps/web/src/domains/schedule/schedule-persistence-live.ts` on top of `StorageServiceLive` and `callAhademyRpc`:

- **Local write-through.** Every mutation encodes `StudentScheduleSnapshot` with Effect Schema JSON codec and writes immediately under `ahademy.student-schedule.v1` through `StorageService`. Corrupt stored JSON decodes safely to an empty snapshot.
- **Guest mode.** While `activeUserId` is `null`, `syncStatus` stays `"guest_local"` and no RPC calls fire.
- **Idempotent sign-in merge.** When `AttachSignedInUser` fires with a `userId`, the machine transitions `syncStatus` to `"syncing"` and calls `SyncGuestSchedule` with local `entries` and `overrides`. The server merges entries keyed by `entryId` and overrides keyed by `userId`, `entryId`, and `occurrenceDate`, returning the canonical snapshot.
- **Incremental signed-in mutations, undo, and retry.** Signed-in single-item mutations write locally first and dispatch the corresponding entry or override RPC. Undo, Redo, and clicking Retry after a `"sync_error"` write locally first and dispatch `ReplaceStudentSchedule` so the server converges atomically to the exact signed-in snapshot, including any deletions. If an RPC fails or returns `null`, the optimistic local state remains intact in `StorageService` and `syncStatus` becomes `"sync_error"`.
- **Sign-out isolation.** `DetachSignedInUser` clears signed-in schedule records from machine memory and calls `StorageService.removeItem("ahademy.student-schedule.v1")` so a shared browser does not expose the previous account's timetable.

### 6.3 Postgres tables and repository

Add two Drizzle tables to `packages/database/src/schema.ts` and register both in `ahademySchema`:

- **`schedule_entries`, exported as `scheduleEntries`.** Columns are `entry_id` primary key, `user_id` foreign key referencing `users.id` with `onDelete: "cascade"`, `recurrence_kind`, `title`, `category`, `subject`, `teacher_or_host`, `location_or_link`, `notes`, `days_of_week_json`, `one_off_date`, `effective_from`, `effective_until`, `start_minute`, `end_minute`, `linked_concept_id`, `linked_exam_id`, `created_at`, and `updated_at`. Indexed on `user_id` and on `user_id` plus `recurrence_kind`.
- **`schedule_overrides`, exported as `scheduleOverrides`.** Columns are `override_id` primary key, `user_id` foreign key referencing `users.id` with `onDelete: "cascade"`, `entry_id` foreign key referencing `schedule_entries.entry_id` with `onDelete: "cascade"`, `occurrence_date`, `override_kind`, `replacement_date`, `replacement_start_minute`, `replacement_end_minute`, `patched_title`, `patched_location_or_link`, `patched_notes`, and `updated_at`. Unique index on `user_id`, `entry_id`, and `occurrence_date`.

Add `packages/database/src/schedule-repository.ts`, re-exported from `packages/database/src/index.ts`, implementing idempotent `ON CONFLICT` upserts, transactional full-snapshot replacement for `ReplaceStudentSchedule`, and user-scoped reads and deletes.

### 6.4 Effect RPC group and server store

Add `packages/domain/src/rpc/schedule-rpcs.ts`, merge `ScheduleRpcs` into `packages/domain/src/rpc/ahademy-rpcs.ts`, and add all seven tags to `AhademyRpcTag` in `apps/web/src/shared/rpc-client.ts`:

- **`GetStudentSchedule`.** Takes `userId` and returns `StudentScheduleSnapshot`.
- **`UpsertScheduleEntry`.** Takes `userId` and `entry`, returns `ScheduleEntry`, and fails with `InvalidScheduleTimeRangeError`.
- **`DeleteScheduleEntry`.** Takes `userId` and `entryId` and returns `{ deleted: boolean }`.
- **`UpsertScheduleOverride`.** Takes `userId` and `override`, returns `ScheduleOverride`, and fails with `ScheduleEntryNotFoundError | InvalidScheduleTimeRangeError`.
- **`DeleteScheduleOverride`.** Takes `userId` and `overrideId` and returns `{ deleted: boolean }`.
- **`SyncGuestSchedule`.** Takes `userId`, `entries`, and `overrides`, returns `StudentScheduleSnapshot`, and fails with `InvalidScheduleTimeRangeError`. Merges non-destructively into existing cloud data on sign-in.
- **`ReplaceStudentSchedule`.** Takes `userId`, `entries`, and `overrides`, returns `StudentScheduleSnapshot`, and fails with `InvalidScheduleTimeRangeError`. Replaces the user's cloud snapshot atomically for Undo, Redo, and offline Retry.

Add `apps/server/src/domains/schedule/` with `schedule-store.ts`, `in-memory-schedule-store.ts`, and `backed-schedule-store.ts`, wired into `apps/server/src/worker.ts` and `apps/server/src/index.ts`. Allocate store state inside `Layer.sync` or `Layer.effect` returning `ScheduleStore.of({ ... })` and wrap every public method in `Effect.fn("ScheduleStore.<operation>")`.

## 7. Routing, Paraglide i18n, and verification

### 7.1 Routing and i18n

- Add `"schedule"` to `AhademyNavTab`, `PrimaryNavTab`, and `NAV_TABS` in `apps/web/src/AhademyAppShell.tsx`.
- Register `scheduleRoute` at `/schedule` in `apps/web/src/router.tsx` without an auth gate.
- Add `nav_schedule` as `"Lịch học"` in `messages/vi.json` and `"Schedule"` in `messages/en.json`, plus matching `schedule_*` keys for weekdays, categories, toolbar actions, dialog inputs, recurring scope prompts, sync status badges, and empty states with full Vietnamese diacritics and 1:1 key parity.
- Recompile Paraglide modules via `pnpm --filter @ahademy/web run i18n:compile`.

### 7.2 Verification plan

- **Domain tests in `packages/domain/test/schedule.test.ts`.** Verify recurring projection across Monday through Saturday and Monday through Sunday windows, canceled dates, rescheduled dates moving within and across weeks, invalid time-range rejection, weekly category minute totals, and Next Up sorting.
- **Machine tests in `packages/domain/test/student-schedule-machine.test.ts`.** Verify create, move, resize, recurring scope resolution, 50-step undo and redo preserving view controls, guest storage hydration, corrupt local JSON recovery, offline `sync_error` retry, idempotent guest merge on sign-in, and storage cleanup on sign-out.
- **Server store and RPC tests in `apps/server/test/schedule-service.test.ts`.** Verify entry and override CRUD, cascading override deletion when deleting a parent entry, user isolation, repeated `SyncGuestSchedule` convergence, and atomic `ReplaceStudentSchedule` replacement including deletions.
- **UI component tests in `packages/ui/test/schedule-grid.test.tsx`.** Verify side-by-side overlap placement from `stackSpans`, `data-short=""` compact rendering, drag-to-create, drag-to-move, edge resize, keyboard navigation, and accessible event labels.
- **Web integration tests in `apps/web/test/StudentScheduleWorkspace.test.tsx` and `apps/web/test/AhademyAppShell.test.tsx`.** Verify `/schedule` fullscreen rendering, recurring scope prompt for Only this date versus Every week, guest persistence, and signed-in RPC hydration.
- **Repo gates and live browser check.** Run `pnpm --filter @ahademy/web run i18n:compile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm --filter @ahademy/web build`, then verify real draw, move, resize, overlap layout, and persistence on `/schedule` in a live browser.
