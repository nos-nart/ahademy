import * as NodeChildProcess from "node:child_process"
import * as NodeFS from "node:fs"
import * as NodeModule from "node:module"
import * as NodePath from "node:path"

const require = NodeModule.createRequire(import.meta.url)

const resolvePlatformBinaryRelativePath = () => {
	switch (process.platform) {
		case "darwin":
			return "Electron.app/Contents/MacOS/Electron"
		case "win32":
			return "electron.exe"
		case "linux":
		case "freebsd":
		case "openbsd":
			return "electron"
		default:
			throw new Error(
				`Electron runtime binary is not supported on platform: ${process.platform}`
			)
	}
}

export const ensureElectronRuntime = () => {
	const electronPackageJson = require.resolve("electron/package.json")
	const electronDir = NodePath.dirname(electronPackageJson)
	const binaryRelativePath = resolvePlatformBinaryRelativePath()
	const binaryPath = NodePath.join(electronDir, "dist", binaryRelativePath)

	if (NodeFS.existsSync(binaryPath)) {
		return binaryPath
	}

	const installResult = NodeChildProcess.spawnSync(
		process.execPath,
		[NodePath.join(electronDir, "install.js")],
		{
			stdio: ["ignore", "inherit", "inherit"],
			env: process.env
		}
	)
	if (installResult.status !== 0) {
		throw new Error(
			`Electron runtime install failed with exit code ${installResult.status ?? "unknown"}`
		)
	}
	if (!NodeFS.existsSync(binaryPath)) {
		throw new Error(
			`Electron runtime binary missing after install at ${binaryPath}`
		)
	}
	return binaryPath
}

if (
	process.argv[1] &&
	NodePath.resolve(process.argv[1]) ===
		NodePath.resolve(import.meta.filename)
) {
	ensureElectronRuntime()
}
