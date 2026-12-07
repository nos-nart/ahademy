import type {
	DesktopBridge,
	DesktopDaemonBootstrap,
	DesktopPlatform,
	DesktopUpdateStatus
} from "@ahademy/domain/desktop"
import { DESKTOP_IPC_CHANNELS } from "@ahademy/domain/desktop/channels"
import { contextBridge, ipcRenderer } from "electron"

const isPlatform = (value: string): value is DesktopPlatform =>
	value === "darwin" || value === "win32" || value === "linux"

const resolvePlatform = (): DesktopPlatform =>
	isPlatform(process.platform) ? process.platform : "darwin"

const resolveAppVersion = (): string => {
	const prefix = "--ahademy-app-version="
	const matched = process.argv.find((arg) => arg.startsWith(prefix))
	const version = matched !== undefined ? matched.slice(prefix.length) : ""
	return version.length > 0 ? version : "0.1.0"
}

const bridge: DesktopBridge = {
	appVersion: resolveAppVersion(),
	platform: resolvePlatform(),
	getDaemonBootstrap: (): Promise<DesktopDaemonBootstrap> =>
		ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.daemonBootstrap),
	getDaemonAuthToken: (): Promise<string> =>
		ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.daemonToken),
	secrets: {
		get: (key: string): Promise<string | null> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.secretsGet, key),
		set: (key: string, value: string): Promise<void> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.secretsSet, key, value),
		delete: (key: string): Promise<void> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.secretsDelete, key),
		clearAll: (): Promise<void> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.secretsClearAll)
	},
	shell: {
		openExternal: (url: string): Promise<void> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.shellOpenExternal, url)
	},
	updates: {
		getStatus: (): Promise<DesktopUpdateStatus> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.updatesStatus),
		checkForUpdates: (): Promise<DesktopUpdateStatus> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.updatesCheck),
		downloadAndInstall: (): Promise<void> =>
			ipcRenderer.invoke(DESKTOP_IPC_CHANNELS.updatesInstall),
		onStatusChange: (
			handler: (status: DesktopUpdateStatus) => void
		): (() => void) => {
			const listener = (
				_event: Electron.IpcRendererEvent,
				status: DesktopUpdateStatus
			): void => {
				handler(status)
			}
			ipcRenderer.on(DESKTOP_IPC_CHANNELS.updatesChanged, listener)
			return () => {
				ipcRenderer.removeListener(
					DESKTOP_IPC_CHANNELS.updatesChanged,
					listener
				)
			}
		}
	},
	onDeepLink: (handler: (url: string) => void): (() => void) => {
		const listener = (
			_event: Electron.IpcRendererEvent,
			url: string
		): void => {
			handler(url)
		}
		ipcRenderer.on(DESKTOP_IPC_CHANNELS.deepLink, listener)
		return () => {
			ipcRenderer.removeListener(DESKTOP_IPC_CHANNELS.deepLink, listener)
		}
	}
}

contextBridge.exposeInMainWorld("ahademyDesktop", bridge)
