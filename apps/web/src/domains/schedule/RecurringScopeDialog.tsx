import type {
	PendingRecurringScopeAction,
	ScheduleRecurringScopeChoice
} from "@ahademy/domain"
import { Button, Dialog } from "@ahademy/ui"
import { useI18n } from "../../i18n"

export interface RecurringScopeDialogProps {
	readonly pendingAction: PendingRecurringScopeAction | null
	readonly onResolve: (choice: ScheduleRecurringScopeChoice) => void
}

function getScopeDescription(
	pendingAction: PendingRecurringScopeAction,
	scheduleCopy: ReturnType<typeof useI18n>["t"]["schedule"]
): string {
	switch (pendingAction._tag) {
		case "MoveOccurrence":
			return scheduleCopy.scopeMoveDescriptionFormat(
				pendingAction.occurrenceDate
			)
		case "ResizeOccurrence":
			return scheduleCopy.scopeResizeDescriptionFormat(
				pendingAction.occurrenceDate
			)
		case "EditOccurrence":
			return scheduleCopy.scopeEditDescriptionFormat(
				pendingAction.occurrenceDate
			)
		case "DeleteOccurrence":
			return scheduleCopy.scopeDeleteDescriptionFormat(
				pendingAction.occurrenceDate
			)
	}
}

export function RecurringScopeDialog({
	pendingAction,
	onResolve
}: RecurringScopeDialogProps) {
	const { t } = useI18n()
	const isOpen = pendingAction !== null

	return (
		<Dialog.Root
			role="alertdialog"
			open={isOpen}
			onOpenChange={(open) => {
				if (!open) {
					onResolve("cancel")
				}
			}}
		>
			<Dialog.Content
				data-slot="schedule-recurring-scope-dialog"
				showCloseButton={false}
				className="max-w-md"
			>
				<Dialog.Header>
					<Dialog.Title>{t.schedule.scopeDialogTitle}</Dialog.Title>
					{pendingAction !== null ? (
						<Dialog.Description>
							{getScopeDescription(pendingAction, t.schedule)}
						</Dialog.Description>
					) : null}
				</Dialog.Header>

				<div className="mt-5 flex flex-col gap-2">
					<Button
						type="button"
						variant="default"
						data-slot="schedule-scope-only-this-date"
						onClick={() => onResolve("only_this_date")}
					>
						{t.schedule.scopeOnlyThisDate}
					</Button>
					<Button
						type="button"
						variant={
							pendingAction?._tag === "DeleteOccurrence"
								? "destructive"
								: "secondary"
						}
						data-slot="schedule-scope-every-week"
						onClick={() => onResolve("every_week")}
					>
						{t.schedule.scopeEveryWeek}
					</Button>
				</div>

				<Dialog.Footer className="mt-4">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						data-slot="schedule-scope-cancel"
						onClick={() => onResolve("cancel")}
					>
						{t.schedule.scopeCancel}
					</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	)
}
