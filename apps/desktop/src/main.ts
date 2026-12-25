import * as NodePath from "node:path"
import { DESKTOP_IPC_CHANNELS, DESKTOP_SCHEMES } from "@ahademy/domain/desktop"
import { app, type BrowserWindow, safeStorage, session } from "electron"
import { Clock, Effect } from "effect"
import { makeDesktopDaemonManager } from "./daemon-manager"
import {
	isTrustedDesktopFrameUrl,
	registerDesktopIpcHandlers
} from "./ipc"
import { installDesktopApplicationMenu } from "./menu"
import {
	installDesktopProtocolHandler,
	registerDesktopSchemes
} from "./protocol"
import { makeDesktopSecretVault } from "./secret-vault"
import { makeDesktopUpdaterController } from "./updater"
import { createMainWindow, flushWindowBounds } from "./window"

const isDev = !app.isPackaged && Boolean(process.env.VITE_DEV_SERVER_URL)

registerDesktopSchemes()

const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) {
	app.quit()
} else {
	let mainWindow: BrowserWindow | null = null
	let openMainWindowFn: (() => BrowserWindow) | null = null
	let isQuitting = false
	let stopFinished = false
	const pendingDeepLinks: Array<string> = []

	const extractDeepLink = (argv: ReadonlyArray<string>): string | null =>
		argv.find((arg) => arg.startsWith(`${DESKTOP_SCHEMES.prod}://`)) ?? null

	const flushPendingDeepLinks = () => {
		if (
			mainWindow === null ||
			mainWindow.isDestroyed() ||
			mainWindow.webContents.isLoadingMainFrame()
		) {
			return
		}
		while (pendingDeepLinks.length > 0) {
			const nextUrl = pendingDeepLinks.shift()
			if (nextUrl !== undefined) {
				mainWindow.webContents.send(DESKTOP_IPC_CHANNELS.deepLink, nextUrl)
			}
		}
	}

	const deliverOrQueueDeepLink = (url: string) => {
		if (
			mainWindow !== null &&
			!mainWindow.isDestroyed() &&
			!mainWindow.webContents.isLoadingMainFrame()
		) {
			mainWindow.webContents.send(DESKTOP_IPC_CHANNELS.deepLink, url)
			return
		}
		pendingDeepLinks.push(url)
		if (
			app.isReady() &&
			!isQuitting &&
			(mainWindow === null || mainWindow.isDestroyed()) &&
			openMainWindowFn !== null
		) {
			mainWindow = openMainWindowFn()
		}
	}

	const initialDeepLink = extractDeepLink(process.argv)
	if (initialDeepLink !== null) {
		pendingDeepLinks.push(initialDeepLink)
	}

	app.setAsDefaultProtocolClient(DESKTOP_SCHEMES.prod)

	app.on("second-instance", (_event, commandLine) => {
		if (mainWindow !== null && !mainWindow.isDestroyed()) {
			if (mainWindow.isMinimized()) {
				mainWindow.restore()
			}
			mainWindow.focus()
		}
		const deepLink = extractDeepLink(commandLine)
		if (deepLink !== null) {
			deliverOrQueueDeepLink(deepLink)
		}
	})

	app.on("open-url", (event, url) => {
		event.preventDefault()
		deliverOrQueueDeepLink(url)
	})

	void app.whenReady().then(() => {
		const userDataDir = app.getPath("userData")
		const boundsFile = NodePath.join(userDataDir, "window-bounds.json")
		const preloadPath = NodePath.join(__dirname, "preload.cjs")
		const appVersion = app.getVersion()
		const resourcesRoot = app.isPackaged
			? process.resourcesPath
			: NodePath.resolve(__dirname, "..", "..")

		const daemonEntryPath = app.isPackaged
			? NodePath.join(resourcesRoot, "daemon", "bin.mjs")
			: NodePath.join(resourcesRoot, "local-daemon", "dist", "bin.mjs")

		const webDistDir = app.isPackaged
			? NodePath.join(resourcesRoot, "web")
			: NodePath.join(resourcesRoot, "web", "dist")

		const devServerUrl = isDev ? process.env.VITE_DEV_SERVER_URL : undefined
		const parsedDevServerUrl =
			devServerUrl !== undefined && devServerUrl.length > 0
				? URL.parse(devServerUrl)
				: null
		const extraAllowedOrigins =
			parsedDevServerUrl !== null &&
			(parsedDevServerUrl.protocol === "http:" ||
				parsedDevServerUrl.protocol === "https:")
				? [parsedDevServerUrl.origin]
				: []

		const daemonManager = makeDesktopDaemonManager({
			daemonEntryPath,
			stateDir: NodePath.join(userDataDir, "daemon-state"),
			extraAllowedOrigins
		})

		const secretVault = makeDesktopSecretVault({
			filePath: NodePath.join(userDataDir, "secrets.bin"),
			cipher: safeStorage
		})

		const updater = makeDesktopUpdaterController({
			isDev,
			getMainWindow: () => mainWindow,
			daemonManager
		})

		registerDesktopIpcHandlers({
			getMainWindow: () => mainWindow,
			daemonManager,
			secretVault,
			updater
		})

		installDesktopProtocolHandler({
			isDev,
			webDistDir,
			devServerUrl,
			apiOrigin: process.env.VITE_SERVER_URL
		})

		const isAllowedPermission = (
			permission: string,
			frameUrl: string
		): boolean =>
			isTrustedDesktopFrameUrl(frameUrl) &&
			(permission === "clipboard-read" ||
				permission === "clipboard-sanitized-write")

		session.defaultSession.setPermissionRequestHandler(
			(webContents, permission, callback, details) => {
				callback(
					isAllowedPermission(
						permission,
						details.requestingUrl || webContents.getURL()
					)
				)
			}
		)
		session.defaultSession.setPermissionCheckHandler(
			(_webContents, permission, requestingOrigin) =>
				isAllowedPermission(permission, requestingOrigin)
		)

		installDesktopApplicationMenu({
			onCheckForUpdates: () => {
				void Effect.runPromise(updater.checkForUpdates())
			}
		})

		void Effect.runPromise(Effect.result(daemonManager.start()))

		const openMainWindow = () => {
			const win = createMainWindow({
				isDev,
				appVersion,
				preloadPath,
				boundsFile,
				getTimestampMs: () => Effect.runSync(Clock.currentTimeMillis)
			})
			win.webContents.on("did-finish-load", () => {
				flushPendingDeepLinks()
			})
			win.on("closed", () => {
				if (mainWindow === win) {
					mainWindow = null
				}
			})
			return win
		}
		openMainWindowFn = openMainWindow

		mainWindow = openMainWindow()

		updater.startSchedule()

		app.on("activate", () => {
			if (isQuitting) {
				return
			}
			if (mainWindow === null || mainWindow.isDestroyed()) {
				mainWindow = openMainWindow()
			}
		})

		app.on("before-quit", (event) => {
			if (stopFinished) {
				return
			}
			if (isQuitting) {
				event.preventDefault()
				return
			}
			event.preventDefault()
			isQuitting = true
			flushWindowBounds(mainWindow, boundsFile)
			updater.stopSchedule()
			const forceExitTimer = setTimeout(() => {
				app.exit(0)
			}, 7_000)
			void Effect.runPromise(Effect.result(daemonManager.stop())).finally(
				() => {
					clearTimeout(forceExitTimer)
					stopFinished = true
					app.quit()
				}
			)
		})

		app.on("window-all-closed", () => {
			if (process.platform !== "darwin") {
				app.quit()
			}
		})
	})
}
