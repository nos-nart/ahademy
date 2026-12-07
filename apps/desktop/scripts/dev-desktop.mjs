import * as NodeChildProcess from "node:child_process"
import * as NodeFS from "node:fs"
import * as NodeNet from "node:net"
import * as NodePath from "node:path"
import * as NodeURL from "node:url"

const scriptDir = NodePath.dirname(NodeURL.fileURLToPath(import.meta.url))
const desktopDir = NodePath.resolve(scriptDir, "..")
const repoRoot = NodePath.resolve(desktopDir, "..", "..")

const webPort = Number(process.env.AHADEMY_DESKTOP_WEB_PORT ?? "3001")
const viteDevUrl = `http://127.0.0.1:${webPort}`

const waitForPort = (port, host, timeoutMs = 30_000) =>
	new Promise((resolve, reject) => {
		const deadline = Date.now() + timeoutMs
		const attempt = () => {
			const socket = NodeNet.connect(port, host)
			socket.once("connect", () => {
				socket.destroy()
				resolve()
			})
			socket.once("error", () => {
				socket.destroy()
				if (Date.now() >= deadline) {
					reject(new Error(`Timed out waiting for ${host}:${port}`))
					return
				}
				setTimeout(attempt, 200)
			})
		}
		attempt()
	})

const runSyncChecked = (command, args, cwd) => {
	const result = NodeChildProcess.spawnSync(command, args, {
		cwd,
		stdio: "inherit",
		env: process.env
	})
	if (result.status !== 0) {
		process.exit(result.status ?? 1)
	}
}

runSyncChecked(
	process.execPath,
	[NodePath.join(scriptDir, "ensure-electron-runtime.mjs")],
	desktopDir
)
runSyncChecked("pnpm", ["--filter", "@ahademy/local-daemon", "build"], repoRoot)
runSyncChecked("pnpm", ["--filter", "@ahademy/desktop", "build"], repoRoot)

const webProc = NodeChildProcess.spawn(
	"pnpm",
	["--filter", "@ahademy/web", "exec", "vp", "dev", "--port", String(webPort)],
	{
		cwd: repoRoot,
		stdio: "inherit",
		env: process.env
	}
)

let electronProc = null
const cleanup = () => {
	if (electronProc && !electronProc.killed) {
		electronProc.kill("SIGTERM")
	}
	if (!webProc.killed) {
		webProc.kill("SIGTERM")
	}
}

process.on("SIGINT", () => {
	cleanup()
	process.exit(0)
})
process.on("SIGTERM", () => {
	cleanup()
	process.exit(0)
})

await waitForPort(webPort, "127.0.0.1")

const electronBin = NodePath.join(
	desktopDir,
	"node_modules",
	".bin",
	process.platform === "win32" ? "electron.cmd" : "electron"
)
if (!NodeFS.existsSync(electronBin)) {
	throw new Error(`Electron binary not found at ${electronBin}`)
}

electronProc = NodeChildProcess.spawn(electronBin, ["."], {
	cwd: desktopDir,
	stdio: "inherit",
	env: {
		...process.env,
		VITE_DEV_SERVER_URL: viteDevUrl
	}
})

electronProc.once("exit", (code) => {
	cleanup()
	process.exit(code ?? 0)
})
