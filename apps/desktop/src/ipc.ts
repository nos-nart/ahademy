import {
	DESKTOP_IPC_CHANNELS,
	type DesktopUpdateStatus,
	isDesktopCustomSchemeProtocol
} from "@ahademy/domain/desktop"
import {
	type BrowserWindow,
	type IpcMainInvokeEvent,
	ipcMain,
	shell
} from "electron"
import { Effect, Schema } from "effect"
import type { DesktopDaemonManager } from "./daemon-manager"
import type { DesktopSecretVault } from "./secret-vault"
import { isAllowedExternalNavigationUrl } from "./window"

export const SecretKeySchema = Schema.String.check(
	Schema.isMinLength(1),
	Schema.isMaxLength(200)
)
export const SecretSetInputSchema = Schema.Struct({
	key: SecretKeySchema,
	value: Schema.String
})
export const ExternalUrlSchema = Schema.String.check(
	Schema.makeFilter((value) => isAllowedExternalNavigationUrl(value))
)

export const isTrustedDesktopFrameUrl = (rawUrl: string): boolean => {
	const parsed = URL.parse(rawUrl)
	return (
		parsed !== null &&
		isDesktopCustomSchemeProtocol(parsed.protocol) &&
		parsed.host === "app"
	)
}

export interface DesktopUpdaterBridgeController {
	readonly getStatus: () => Effect.Effect<DesktopUpdateStatus>
	readonly checkForUpdates: () => Effect.Effect<DesktopUpdateStatus>
	readonly downloadAndInstall: () => Effect.Effect<void>
}

export const registerDesktopIpcHandlers = (input: {
	readonly getMainWindow: () => BrowserWindow | null
	readonly daemonManager: DesktopDaemonManager
	readonly secretVault: DesktopSecretVault
	readonly updater: DesktopUpdaterBridgeController
}): void => {
	const isAuthorizedSender = (event: IpcMainInvokeEvent): boolean => {
		const mainWindow = input.getMainWindow()
		const frameUrl = event.senderFrame?.url ?? ""
		return (
			mainWindow !== null &&
			!mainWindow.isDestroyed() &&
			event.sender.id === mainWindow.webContents.id &&
			event.senderFrame !== null &&
			isTrustedDesktopFrameUrl(frameUrl)
		)
	}

	const handleAuthorized = <A, E>(
		channel: string,
		handler: (args: ReadonlyArray<unknown>) => Effect.Effect<A, E>
	): void => {
		ipcMain.handle(channel, (event, ...args: Array<unknown>) => {
			if (!isAuthorizedSender(event)) {
				return Promise.reject(new Error("Unauthorized IPC sender"))
			}
			return Effect.runPromise(handler(args))
		})
	}

	handleAuthorized(DESKTOP_IPC_CHANNELS.daemonBootstrap, () =>
		input.daemonManager.getBootstrap()
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.daemonToken, () =>
		input.daemonManager.getAuthToken()
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.secretsGet, ([rawKey]) =>
		Schema.decodeUnknownEffect(SecretKeySchema)(rawKey).pipe(
			Effect.flatMap((key) => input.secretVault.get(key))
		)
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.secretsSet, ([rawKey, rawValue]) =>
		Schema.decodeUnknownEffect(SecretSetInputSchema)({
			key: rawKey,
			value: rawValue
		}).pipe(
			Effect.flatMap((decoded) =>
				input.secretVault.set(decoded.key, decoded.value)
			)
		)
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.secretsDelete, ([rawKey]) =>
		Schema.decodeUnknownEffect(SecretKeySchema)(rawKey).pipe(
			Effect.flatMap((key) => input.secretVault.delete(key))
		)
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.secretsClearAll, () =>
		input.secretVault.clearAll()
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.shellOpenExternal, ([rawUrl]) =>
		Schema.decodeUnknownEffect(ExternalUrlSchema)(rawUrl).pipe(
			Effect.flatMap((url) => Effect.tryPromise(() => shell.openExternal(url)))
		)
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.updatesStatus, () =>
		input.updater.getStatus()
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.updatesCheck, () =>
		input.updater.checkForUpdates()
	)
	handleAuthorized(DESKTOP_IPC_CHANNELS.updatesInstall, () =>
		input.updater.downloadAndInstall()
	)
}
