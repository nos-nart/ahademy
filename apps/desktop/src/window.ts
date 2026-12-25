import * as NodeFS from "node:fs"
import { isTrustedDesktopAppUrl } from "@ahademy/domain/desktop"
import { atomicWriteFileSync } from "@ahademy/local-runtime/fs"
import { BrowserWindow, nativeTheme, screen, shell } from "electron"
import { Effect, Schema } from "effect"
import { getDesktopEntryUrl } from "./protocol"

const WindowBoundsSchema = Schema.Struct({
	x: Schema.Int,
	y: Schema.Int,
	width: Schema.Int.check(Schema.isBetween({ minimum: 640, maximum: 7680 })),
	height: Schema.Int.check(Schema.isBetween({ minimum: 480, maximum: 4320 }))
})
type WindowBounds = typeof WindowBoundsSchema.Type
const WindowBoundsJsonSchema = Schema.fromJsonString(WindowBoundsSchema)

const DEFAULT_BOUNDS: WindowBounds = {
	x: 120,
	y: 80,
	width: 1280,
	height: 840
}

const readSavedBounds = (boundsFile: string): WindowBounds => {
	const readResult = Effect.runSync(
		Effect.result(Effect.try(() => NodeFS.readFileSync(boundsFile, "utf8")))
	)
	if (readResult._tag === "Failure") {
		return DEFAULT_BOUNDS
	}
	const parsed = Schema.decodeUnknownOption(WindowBoundsJsonSchema)(
		readResult.success
	)
	if (parsed._tag === "None") {
		return DEFAULT_BOUNDS
	}
	const candidate = parsed.value
	const visibleOnAnyDisplay = screen.getAllDisplays().some((display) => {
		const area = display.workArea
		return (
			candidate.x < area.x + area.width - 80 &&
			candidate.x + candidate.width > area.x + 80 &&
			candidate.y < area.y + area.height - 80 &&
			candidate.y + candidate.height > area.y + 80
		)
	})
	return visibleOnAnyDisplay ? candidate : DEFAULT_BOUNDS
}

const clampWindowBounds = (bounds: {
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
}): WindowBounds => ({
	x: Math.round(bounds.x),
	y: Math.round(bounds.y),
	width: Math.min(7680, Math.max(640, Math.round(bounds.width))),
	height: Math.min(4320, Math.max(480, Math.round(bounds.height)))
})

const writeSavedBounds = (boundsFile: string, bounds: WindowBounds): void => {
	const encoded = Schema.encodeOption(WindowBoundsJsonSchema)(
		clampWindowBounds(bounds)
	)
	if (encoded._tag === "None") {
		return
	}
	Effect.runSync(
		Effect.result(
			Effect.try(() => {
				atomicWriteFileSync(boundsFile, encoded.value, 0o644)
			})
		)
	)
}

export const flushWindowBounds = (
	win: BrowserWindow | null,
	boundsFile: string
): void => {
	if (
		win === null ||
		win.isDestroyed() ||
		win.isMinimized() ||
		win.isMaximized()
	) {
		return
	}
	writeSavedBounds(boundsFile, win.getBounds())
}

export const isAllowedExternalNavigationUrl = (rawUrl: string): boolean => {
	const parsed = URL.parse(rawUrl)
	return (
		parsed !== null &&
		(parsed.protocol === "https:" || parsed.protocol === "http:")
	)
}

export const createMainWindow = (input: {
	readonly isDev: boolean
	readonly appVersion: string
	readonly preloadPath: string
	readonly boundsFile: string
	readonly getTimestampMs: () => number
}): BrowserWindow => {
	const initialBounds = readSavedBounds(input.boundsFile)
	const win = new BrowserWindow({
		...initialBounds,
		minWidth: 960,
		minHeight: 640,
		show: false,
		title: "Ahademy",
		backgroundColor: nativeTheme.shouldUseDarkColors ? "#0a0a0c" : "#f9fafb",
		webPreferences: {
			preload: input.preloadPath,
			additionalArguments: [`--ahademy-app-version=${input.appVersion}`],
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true,
			webSecurity: true
		}
	})

	if (process.platform !== "darwin") {
		win.setMenuBarVisibility(false)
	}

	let saveTimer: NodeJS.Timeout | null = null
	const clearSaveTimer = () => {
		if (saveTimer !== null) {
			clearTimeout(saveTimer)
			saveTimer = null
		}
	}
	const scheduleSaveBounds = () => {
		clearSaveTimer()
		saveTimer = setTimeout(() => {
			flushWindowBounds(win, input.boundsFile)
		}, 500)
	}

	win.on("resize", scheduleSaveBounds)
	win.on("move", scheduleSaveBounds)
	let devRetryCount = 0
	let devRetryTimer: NodeJS.Timeout | null = null
	win.webContents.on("did-fail-load", (_event, _code, _desc, _url, isMainFrame) => {
		if (!input.isDev || !isMainFrame || devRetryCount >= 3) {
			return
		}
		devRetryCount += 1
		if (devRetryTimer !== null) {
			clearTimeout(devRetryTimer)
			devRetryTimer = null
		}
		devRetryTimer = setTimeout(() => {
			devRetryTimer = null
			if (!win.isDestroyed()) {
				void win.loadURL(getDesktopEntryUrl(true))
			}
		}, 400)
	})

	win.on("close", () => {
		clearSaveTimer()
		if (devRetryTimer !== null) {
			clearTimeout(devRetryTimer)
			devRetryTimer = null
		}
		flushWindowBounds(win, input.boundsFile)
	})

	win.once("ready-to-show", () => {
		win.show()
	})

	win.webContents.setWindowOpenHandler(({ url }) => {
		if (isAllowedExternalNavigationUrl(url)) {
			void shell.openExternal(url)
		}
		return { action: "deny" }
	})

	win.webContents.on("will-navigate", (event, targetUrl) => {
		if (isTrustedDesktopAppUrl(targetUrl, input.isDev)) {
			return
		}
		event.preventDefault()
		if (isAllowedExternalNavigationUrl(targetUrl)) {
			void shell.openExternal(targetUrl)
		}
	})

	const crashTimestamps: Array<number> = []
	win.webContents.on("render-process-gone", () => {
		const now = input.getTimestampMs()
		while (
			crashTimestamps[0] !== undefined &&
			now - crashTimestamps[0] > 60_000
		) {
			crashTimestamps.shift()
		}
		if (crashTimestamps.length < 3) {
			crashTimestamps.push(now)
			win.reload()
		}
	})

	void win.loadURL(getDesktopEntryUrl(input.isDev))
	return win
}
