import * as NodeEvents from "node:events"
import * as NodeFSP from "node:fs/promises"
import * as NodeTimers from "node:timers"
import * as NodeURL from "node:url"
import * as NodeVM from "node:vm"
import { parse } from "acorn"

const expectedBridgeMethods = [
	"getDaemonBootstrap",
	"getDaemonAuthToken",
	"onDeepLink"
]

const isSyntaxNode = (value) =>
	typeof value === "object" &&
	value !== null &&
	"type" in value &&
	typeof value.type === "string"

const inspectBundle = (source) => {
	const runtimeImports = []
	const visit = (node) => {
		if (node.type === "ImportExpression") {
			throw new Error("Desktop preload bundle contains a dynamic import() call")
		}
		if (node.type === "CallExpression" && node.callee.type === "Identifier") {
			if (node.callee.name === "require") {
				const [argument] = node.arguments
				if (
					node.arguments.length !== 1 ||
					argument?.type !== "Literal" ||
					typeof argument.value !== "string"
				) {
					throw new Error("Desktop preload bundle contains a dynamic require() call")
				}
				runtimeImports.push(argument.value)
			}
		}
		for (const child of Object.values(node)) {
			if (Array.isArray(child)) {
				for (const item of child) {
					if (isSyntaxNode(item)) visit(item)
				}
			} else if (isSyntaxNode(child)) {
				visit(child)
			}
		}
	}
	visit(parse(source, { ecmaVersion: "latest", sourceType: "script" }))
	return runtimeImports
}

const createSandboxModules = (exposedGlobals) => {
	const ipcRenderer = {
		invoke: () => Promise.resolve(undefined),
		on: () => undefined,
		removeListener: () => undefined,
		sendSync: () => {
			throw new Error("Preload must not use blocking ipcRenderer.sendSync")
		}
	}
	const electron = {
		contextBridge: {
			exposeInMainWorld: (name, api) => exposedGlobals.set(name, api)
		},
		ipcRenderer
	}
	return new Map([
		["electron", electron],
		["electron/common", electron],
		["electron/renderer", electron],
		["events", NodeEvents.default],
		["node:events", NodeEvents.default],
		["timers", NodeTimers.default],
		["node:timers", NodeTimers.default],
		["url", NodeURL.default],
		["node:url", NodeURL.default]
	])
}

export const verifyPreloadBundle = (source) => {
	const runtimeImports = inspectBundle(source)
	const exposedGlobals = new Map()
	const sandboxModules = createSandboxModules(exposedGlobals)
	const unsupportedImports = [...new Set(runtimeImports)]
		.filter((name) => !sandboxModules.has(name))
		.toSorted()

	if (unsupportedImports.length > 0) {
		throw new Error(
			`Desktop preload bundle contains unsupported sandbox imports: ${unsupportedImports.join(", ")}`
		)
	}

	NodeVM.runInNewContext(
		source,
		{
			process: {
				argv: ["--ahademy-app-version=0.1.0"],
				contextIsolated: true,
				platform: process.platform,
				versions: { electron: "45.6.1" }
			},
			require: (name) => {
				if (!sandboxModules.has(name)) {
					throw new Error(`Unsupported sandbox module requested: ${name}`)
				}
				return sandboxModules.get(name)
			}
		},
		{ filename: "desktop-preload.cjs", timeout: 1000 }
	)

	const bridge = exposedGlobals.get("ahademyDesktop")
	if (!bridge || typeof bridge !== "object") {
		throw new Error("Desktop preload bundle did not expose window.ahademyDesktop")
	}
	if (bridge.appVersion !== "0.1.0") {
		throw new Error(
			`Desktop preload bundle resolved unexpected appVersion: ${String(bridge.appVersion)}`
		)
	}
	for (const method of expectedBridgeMethods) {
		if (typeof bridge[method] !== "function") {
			throw new Error(`Desktop preload bundle missing bridge.${method}()`)
		}
	}
	if (
		typeof bridge.secrets?.get !== "function" ||
		typeof bridge.secrets?.set !== "function" ||
		typeof bridge.secrets?.delete !== "function" ||
		typeof bridge.secrets?.clearAll !== "function"
	) {
		throw new Error("Desktop preload bundle missing bridge.secrets methods")
	}
	if (typeof bridge.shell?.openExternal !== "function") {
		throw new Error("Desktop preload bundle missing bridge.shell.openExternal()")
	}
	if (
		typeof bridge.updates?.getStatus !== "function" ||
		typeof bridge.updates?.checkForUpdates !== "function" ||
		typeof bridge.updates?.downloadAndInstall !== "function" ||
		typeof bridge.updates?.onStatusChange !== "function"
	) {
		throw new Error("Desktop preload bundle missing bridge.updates methods")
	}
}

if (
	process.argv[1] &&
	NodeURL.pathToFileURL(process.argv[1]).href === import.meta.url
) {
	const preloadUrl = new URL("../dist-electron/preload.cjs", import.meta.url)
	const source = await NodeFSP.readFile(preloadUrl, "utf8")
	verifyPreloadBundle(source)
}
