import * as NodeFS from "node:fs"
import * as NodePath from "node:path"
import {
	DESKTOP_IPC_CHANNELS,
	type DesktopUpdateStatus
} from "@ahademy/domain/desktop"
import { app, type BrowserWindow, powerMonitor } from "electron"
import { Effect } from "effect"
import type { AppUpdater } from "electron-updater"
import type { DesktopDaemonManager } from "./daemon-manager"
import type { DesktopUpdaterBridgeController } from "./ipc"

const INITIAL_CHECK_DELAY_MS = 15_000
const PERIODIC_CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000

const sanitizeUpdateError = (err: Error): string => {
	const cleaned = err.message
		.replace(/https?:\/\/[^@\s]+@/gi, "https://***@")
		.slice(0, 240)
	if (
		/(ERR_INTERNET_DISCONNECTED|ENOTFOUND|ETIMEDOUT|ECONNREFUSED|ERR_NETWORK)/i.test(
			cleaned
		)
	) {
		return "Could not reach the update server. Check your internet connection and try again."
	}
	return cleaned
}

export const makeDesktopUpdaterController = (input: {
	readonly isDev: boolean
	readonly getMainWindow: () => BrowserWindow | null
	readonly daemonManager: DesktopDaemonManager
}): DesktopUpdaterBridgeController & {
	readonly startSchedule: () => void
	readonly stopSchedule: () => void
} => {
	const disabled =
		input.isDev ||
		!app.isPackaged ||
		process.env.AHADEMY_DISABLE_AUTO_UPDATE === "1" ||
		!NodeFS.existsSync(NodePath.join(process.resourcesPath, "app-update.yml"))
	let currentStatus: DesktopUpdateStatus = disabled
		? { _tag: "Disabled" }
		: { _tag: "Idle" }
	let initialTimer: NodeJS.Timeout | null = null
	let intervalTimer: NodeJS.Timeout | null = null
	let resumeAttached = false
	let pendingVersion: string | null = null
	let updaterPromise: Promise<AppUpdater> | null = null
	let inFlightOp: "none" | "checking" | "downloading" | "installing" = "none"

	const publishStatus = (next: DesktopUpdateStatus): void => {
		currentStatus = next
		const win = input.getMainWindow()
		if (win !== null && !win.isDestroyed()) {
			win.webContents.send(DESKTOP_IPC_CHANNELS.updatesChanged, next)
		}
	}

	const getAutoUpdater = async (): Promise<AppUpdater> => {
		if (updaterPromise !== null) {
			return updaterPromise
		}
		const pending = import("electron-updater").then(({ autoUpdater }) => {
			autoUpdater.autoDownload = false
			autoUpdater.autoInstallOnAppQuit = true
			autoUpdater.on("checking-for-update", () => {
				publishStatus({ _tag: "Checking" })
			})
			autoUpdater.on("update-available", (info) => {
				pendingVersion = info.version
				publishStatus({ _tag: "Available", version: info.version })
			})
			autoUpdater.on("update-not-available", () => {
				pendingVersion = null
				publishStatus({ _tag: "Idle" })
			})
			autoUpdater.on("download-progress", (progress) => {
				const version =
					currentStatus._tag === "Available" ||
					currentStatus._tag === "Downloading"
						? currentStatus.version
						: (pendingVersion ?? app.getVersion())
				publishStatus({
					_tag: "Downloading",
					version,
					percent: Math.round(progress.percent)
				})
			})
			autoUpdater.on("update-downloaded", (info) => {
				pendingVersion = info.version
				publishStatus({ _tag: "Ready", version: info.version })
			})
			autoUpdater.on("error", (err) => {
				publishStatus({
					_tag: "Error",
					message: sanitizeUpdateError(err)
				})
			})
			return autoUpdater
		})
		updaterPromise = pending
		void pending.then(
			() => undefined,
			() => {
				if (updaterPromise === pending) {
					updaterPromise = null
				}
			}
		)
		return pending
	}

	const checkForUpdates = (): Effect.Effect<DesktopUpdateStatus> =>
		Effect.suspend(() => {
			if (disabled) {
				return Effect.succeed({
					_tag: "Disabled"
				} satisfies DesktopUpdateStatus)
			}
			if (
				inFlightOp !== "none" ||
				currentStatus._tag === "Checking" ||
				currentStatus._tag === "Available" ||
				currentStatus._tag === "Downloading" ||
				currentStatus._tag === "Ready"
			) {
				return Effect.sync(() => currentStatus)
			}
			inFlightOp = "checking"
			publishStatus({ _tag: "Checking" })
			return Effect.tryPromise({
				try: async () => {
					const updater = await getAutoUpdater()
					await updater.checkForUpdates()
					if (currentStatus._tag === "Checking") {
						publishStatus({ _tag: "Idle" })
					}
					return currentStatus
				},
				catch: (cause) =>
					cause instanceof Error ? cause : new Error(String(cause))
			}).pipe(
				Effect.catch((err) => {
					const errStatus: DesktopUpdateStatus = {
						_tag: "Error",
						message: sanitizeUpdateError(err)
					}
					publishStatus(errStatus)
					return Effect.succeed(errStatus)
				}),
				Effect.ensuring(
					Effect.sync(() => {
						if (inFlightOp === "checking") {
							inFlightOp = "none"
						}
						if (currentStatus._tag === "Checking") {
							publishStatus({ _tag: "Idle" })
						}
					})
				)
			)
		})

	const downloadAndInstall = (): Effect.Effect<void> =>
		Effect.suspend(() => {
			if (disabled || inFlightOp !== "none") {
				return Effect.void
			}
			if (currentStatus._tag === "Available") {
				const targetVersion = currentStatus.version
				inFlightOp = "downloading"
				publishStatus({
					_tag: "Downloading",
					version: targetVersion,
					percent: 0
				})
				return Effect.tryPromise({
					try: async () => {
						const updater = await getAutoUpdater()
						await updater.downloadUpdate()
					},
					catch: (cause) =>
						cause instanceof Error ? cause : new Error(String(cause))
				}).pipe(
					Effect.catch((err) =>
						Effect.sync(() => {
							publishStatus({
								_tag: "Error",
								message: sanitizeUpdateError(err)
							})
						})
					),
					Effect.ensuring(
						Effect.sync(() => {
							if (inFlightOp === "downloading") {
								inFlightOp = "none"
							}
							if (currentStatus._tag === "Downloading") {
								publishStatus({
									_tag: "Available",
									version: targetVersion
								})
							}
						})
					)
				)
			}
			if (currentStatus._tag === "Ready") {
				inFlightOp = "installing"
				return Effect.gen(function* () {
					yield* input.daemonManager.stop()
					const quitResult = yield* Effect.result(
						Effect.tryPromise({
							try: async () => {
								const updater = await getAutoUpdater()
								updater.quitAndInstall(true, true)
							},
							catch: (cause) =>
								cause instanceof Error ? cause : new Error(String(cause))
						})
					)
					if (quitResult._tag === "Failure") {
						publishStatus({
							_tag: "Error",
							message: sanitizeUpdateError(quitResult.failure)
						})
						yield* Effect.result(input.daemonManager.start())
					}
				}).pipe(
					Effect.ensuring(
						Effect.sync(() => {
							if (inFlightOp === "installing") {
								inFlightOp = "none"
							}
						})
					)
				)
			}
			return Effect.void
		})

	const onResume = (): void => {
		void Effect.runPromise(checkForUpdates())
	}

	const startSchedule = (): void => {
		if (disabled) {
			return
		}
		stopSchedule()
		initialTimer = setTimeout(() => {
			void Effect.runPromise(checkForUpdates())
		}, INITIAL_CHECK_DELAY_MS)
		intervalTimer = setInterval(() => {
			void Effect.runPromise(checkForUpdates())
		}, PERIODIC_CHECK_INTERVAL_MS)
		if (!resumeAttached) {
			powerMonitor.on("resume", onResume)
			resumeAttached = true
		}
	}

	const stopSchedule = (): void => {
		if (initialTimer !== null) {
			clearTimeout(initialTimer)
			initialTimer = null
		}
		if (intervalTimer !== null) {
			clearInterval(intervalTimer)
			intervalTimer = null
		}
		if (resumeAttached) {
			powerMonitor.removeListener("resume", onResume)
			resumeAttached = false
		}
	}

	return {
		getStatus: () => Effect.sync(() => currentStatus),
		checkForUpdates,
		downloadAndInstall,
		startSchedule,
		stopSchedule
	}
}
