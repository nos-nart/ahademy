import type { DesktopUpdateStatus } from "@ahademy/domain"
import { Badge, Button } from "@ahademy/ui"
import { useAtomMount, useAtomSet, useAtomValue } from "@effect/atom-react"
import { Download, RefreshCw, RotateCw, X } from "lucide-react"
import { useI18n } from "../i18n"
import {
	desktopUpdateDismissedKeyAtom,
	desktopUpdateStatusAtom,
	desktopUpdateSyncAtom
} from "./desktop-atoms"
import { getDesktopBridge } from "./desktop-bridge"

const resolveUpdateStatusKey = (status: DesktopUpdateStatus): string => {
	if (status._tag === "Available") {
		return `Available:${status.version}`
	}
	if (status._tag === "Error") {
		return `Error:${status.message}`
	}
	return status._tag
}

export function DesktopUpdateBanner() {
	const bridge = getDesktopBridge()
	const { t } = useI18n()
	useAtomMount(desktopUpdateSyncAtom)
	const status = useAtomValue(desktopUpdateStatusAtom)
	const dismissedKey = useAtomValue(desktopUpdateDismissedKeyAtom)
	const setDismissedKey = useAtomSet(desktopUpdateDismissedKeyAtom)

	if (bridge === undefined) {
		return null
	}

	const isVisibleStatus =
		status._tag === "Available" ||
		status._tag === "Downloading" ||
		status._tag === "Ready" ||
		status._tag === "Error"
	const currentKey = resolveUpdateStatusKey(status)
	const isDismissed =
		(status._tag === "Available" || status._tag === "Error") &&
		dismissedKey === currentKey

	if (!isVisibleStatus || isDismissed) {
		return (
			<div
				role="status"
				aria-live="polite"
				aria-atomic="true"
				className="sr-only"
			/>
		)
	}

	const label =
		status._tag === "Available"
			? t.desktop.updateAvailableTitleFormat(status.version)
			: status._tag === "Downloading"
				? t.desktop.updateDownloadingTitleFormat(status.version, status.percent)
				: status._tag === "Ready"
					? t.desktop.updateReadyTitleFormat(status.version)
					: t.desktop.updateErrorTitleFormat(status.message)

	const clampedPercent =
		status._tag === "Downloading"
			? Math.min(100, Math.max(0, Math.round(status.percent)))
			: 0

	return (
		<div
			role="status"
			aria-live="polite"
			aria-atomic="true"
			data-slot="desktop-update-banner"
			data-update-state={status._tag}
			className={
				status._tag === "Error"
					? "border-b border-destructive/35 bg-destructive/8 px-4 py-2 text-xs text-foreground"
					: "border-b border-border bg-muted/45 px-4 py-2 text-xs text-foreground"
			}
		>
			<div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2">
				<div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
					<Badge
						variant={status._tag === "Error" ? "destructive" : "info"}
						className="shrink-0"
					>
						{t.desktop.badgeLabel}
					</Badge>
					<span className="font-medium leading-snug">{label}</span>
					{status._tag === "Downloading" && (
						<div
							role="progressbar"
							aria-label={label}
							aria-valuemin={0}
							aria-valuemax={100}
							aria-valuenow={clampedPercent}
							className="h-1.5 w-28 overflow-hidden rounded-full bg-border/80"
						>
							<div
								className="h-full bg-primary transition-[width] duration-200"
								style={{ width: `${clampedPercent}%` }}
							/>
						</div>
					)}
				</div>
				<div className="flex shrink-0 items-center gap-2">
					{status._tag === "Available" && (
						<>
							<Button
								size="xs"
								variant="secondary"
								onClick={() => {
									void bridge.updates.downloadAndInstall()
								}}
							>
								<Download className="size-3.5" aria-hidden="true" />
								<span>{t.desktop.updateDownloadAction}</span>
							</Button>
							<Button
								size="xs"
								variant="ghost"
								aria-label={t.desktop.updateDismissAction}
								onClick={() => {
									setDismissedKey(currentKey)
								}}
							>
								<X className="size-3.5" aria-hidden="true" />
								<span className="sr-only">
									{t.desktop.updateDismissAction}
								</span>
							</Button>
						</>
					)}
					{status._tag === "Ready" && (
						<Button
							size="xs"
							variant="default"
							onClick={() => {
								void bridge.updates.downloadAndInstall()
							}}
						>
							<RefreshCw className="size-3.5" aria-hidden="true" />
							<span>{t.desktop.updateRestartAction}</span>
						</Button>
					)}
					{status._tag === "Error" && (
						<>
							<Button
								size="xs"
								variant="secondary"
								onClick={() => {
									void bridge.updates.checkForUpdates()
								}}
							>
								<RotateCw className="size-3.5" aria-hidden="true" />
								<span>{t.desktop.updateRetryAction}</span>
							</Button>
							<Button
								size="xs"
								variant="ghost"
								aria-label={t.desktop.updateDismissAction}
								onClick={() => {
									setDismissedKey(currentKey)
								}}
							>
								<X className="size-3.5" aria-hidden="true" />
								<span className="sr-only">
									{t.desktop.updateDismissAction}
								</span>
							</Button>
						</>
					)}
				</div>
			</div>
		</div>
	)
}
