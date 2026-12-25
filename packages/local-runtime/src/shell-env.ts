import * as NodeOS from "node:os"
import * as NodePath from "node:path"
import { Effect } from "effect"
import { runCaptureCommand } from "./process-group"

const ENV_START_MARKER = "__AHADEMY_ENV_START__"
const ENV_END_MARKER = "__AHADEMY_ENV_END__"

const ENV_KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

const parseMarkedEnv = (raw: string): Map<string, string> => {
	const result = new Map<string, string>()
	const startMarker = `${ENV_START_MARKER}\0`
	const endMarker = `\0${ENV_END_MARKER}`
	const startIndex = raw.indexOf(startMarker)
	if (startIndex !== -1) {
		const bodyStart = startIndex + startMarker.length
		const endIndex = raw.lastIndexOf(endMarker)
		if (endIndex === -1 || endIndex < bodyStart) {
			return result
		}
		const body = raw.slice(bodyStart, endIndex)
		for (const entry of body.split("\0")) {
			const eqIdx = entry.indexOf("=")
			if (eqIdx <= 0) {
				continue
			}
			const key = entry.slice(0, eqIdx).trim()
			const value = entry.slice(eqIdx + 1)
			if (ENV_KEY_PATTERN.test(key)) {
				result.set(key, value)
			}
		}
		return result
	}
	const fallbackStart = raw.indexOf(ENV_START_MARKER)
	if (fallbackStart === -1) {
		return result
	}
	const bodyStart = fallbackStart + ENV_START_MARKER.length
	const endIndex = raw.lastIndexOf(ENV_END_MARKER)
	if (endIndex === -1 || endIndex < bodyStart) {
		return result
	}
	const body = raw.slice(bodyStart, endIndex)
	for (const line of body.split(/\r?\n/)) {
		const eqIdx = line.indexOf("=")
		if (eqIdx <= 0) {
			continue
		}
		const key = line.slice(0, eqIdx).trim()
		const value = line.slice(eqIdx + 1)
		if (ENV_KEY_PATTERN.test(key)) {
			result.set(key, value)
		}
	}
	return result
}

export const mergeUniquePathEntries = (
	entries: ReadonlyArray<string>,
	delimiter: string = NodePath.delimiter
): string => {
	const seen = new Set<string>()
	const unique: Array<string> = []
	for (const entry of entries) {
		for (const part of entry.split(delimiter)) {
			const trimmed = part.trim()
			if (trimmed.length === 0 || seen.has(trimmed)) {
				continue
			}
			seen.add(trimmed)
			unique.push(trimmed)
		}
	}
	return unique.join(delimiter)
}

export const hydrateLoginShellEnv = Effect.fn(
	"localRuntime.hydrateLoginShellEnv"
)(function* (): Effect.fn.Return<Map<string, string>> {
	const merged = new Map<string, string>()
	for (const [key, value] of Object.entries(process.env)) {
		if (value !== undefined) {
			merged.set(key, value)
		}
	}
	const homeDir = NodeOS.homedir()
	const pathCandidates: Array<string> = []

	if (process.platform === "win32") {
		const existingPath = merged.get("PATH") ?? merged.get("Path") ?? ""
		if (existingPath.length > 0) {
			pathCandidates.push(existingPath)
		}
		const appData = merged.get("APPDATA")
		const localAppData = merged.get("LOCALAPPDATA")
		if (appData !== undefined && appData.length > 0) {
			pathCandidates.push(NodePath.join(appData, "npm"))
		}
		if (localAppData !== undefined && localAppData.length > 0) {
			pathCandidates.push(NodePath.join(localAppData, "pnpm"))
		}
		pathCandidates.push(
			NodePath.join(homeDir, ".opencode", "bin"),
			NodePath.join(homeDir, ".local", "bin"),
			NodePath.join(homeDir, ".bun", "bin")
		)
		for (const key of [...merged.keys()]) {
			if (key.toLowerCase() === "path" && key !== "PATH") {
				merged.delete(key)
			}
		}
		merged.set("PATH", mergeUniquePathEntries(pathCandidates, ";"))
		return merged
	}

	const rawShell = merged.get("SHELL")?.trim()
	const loginShell =
		rawShell !== undefined && rawShell.length > 0
			? rawShell
			: process.platform === "darwin"
				? "/bin/zsh"
				: "/bin/bash"

	const [shellOutput, launchctlPath] = yield* Effect.all(
		[
			runCaptureCommand({
				command: loginShell,
				args: [
					"-lc",
					`printf '%s\\0' '${ENV_START_MARKER}'; env -0; printf '\\0%s\\0' '${ENV_END_MARKER}'`
				],
				timeoutMs: 2000
			}),
			process.platform === "darwin"
				? runCaptureCommand({
						command: "/bin/launchctl",
						args: ["getenv", "PATH"],
						timeoutMs: 1500
					})
				: Effect.succeed(null)
		],
		{ concurrency: "unbounded" }
	)

	if (shellOutput !== null) {
		const captured = parseMarkedEnv(shellOutput)
		for (const [key, value] of captured) {
			if (key === "PATH") {
				pathCandidates.push(value)
			} else {
				merged.set(key, value)
			}
		}
	}

	if (process.platform === "darwin") {
		if (launchctlPath !== null && launchctlPath.trim().length > 0) {
			pathCandidates.push(launchctlPath.trim())
		}
		pathCandidates.push("/opt/homebrew/bin", "/usr/local/bin")
	}

	pathCandidates.push(
		NodePath.join(homeDir, ".opencode", "bin"),
		NodePath.join(homeDir, ".bun", "bin"),
		NodePath.join(homeDir, ".local", "bin"),
		merged.get("PATH") ?? ""
	)
	merged.set("PATH", mergeUniquePathEntries(pathCandidates, ":"))
	if (!merged.has("LC_CTYPE") && !merged.has("LANG")) {
		merged.set("LC_CTYPE", "UTF-8")
	}
	return merged
})
