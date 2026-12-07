import * as NodeChildProcess from "node:child_process"
import * as NodeFS from "node:fs"
import * as NodePath from "node:path"
import * as NodeURL from "node:url"

const scriptDir = NodePath.dirname(NodeURL.fileURLToPath(import.meta.url))
const desktopDir = NodePath.resolve(scriptDir, "..")
const repoRoot = NodePath.resolve(desktopDir, "..", "..")

const targetArgs = process.argv.slice(2)
const buildMac = targetArgs.includes("--mac") || targetArgs.length === 0
const buildWin = targetArgs.includes("--win")

const runChecked = (command: string, args: ReadonlyArray<string>, cwd: string) => {
	const result = NodeChildProcess.spawnSync(command, [...args], {
		cwd,
		stdio: "inherit",
		env: process.env
	})
	if (result.status !== 0) {
		process.exit(result.status ?? 1)
	}
}

runChecked("pnpm", ["--filter", "@ahademy/web", "run", "i18n:compile"], repoRoot)
runChecked("pnpm", ["--filter", "@ahademy/web", "build"], repoRoot)
runChecked("pnpm", ["--filter", "@ahademy/local-daemon", "build"], repoRoot)
runChecked("pnpm", ["--filter", "@ahademy/desktop", "build"], repoRoot)

const buildResourcesDir = NodePath.join(desktopDir, "build-resources")
const stagedWebDir = NodePath.join(buildResourcesDir, "web")
const stagedDaemonDir = NodePath.join(buildResourcesDir, "daemon")

NodeFS.rmSync(buildResourcesDir, { recursive: true, force: true })
NodeFS.mkdirSync(stagedWebDir, { recursive: true })
NodeFS.mkdirSync(stagedDaemonDir, { recursive: true })

NodeFS.cpSync(NodePath.join(repoRoot, "apps", "web", "dist"), stagedWebDir, {
	recursive: true
})
NodeFS.copyFileSync(
	NodePath.join(repoRoot, "apps", "local-daemon", "dist", "bin.mjs"),
	NodePath.join(stagedDaemonDir, "bin.mjs")
)

const hasMacCert = Boolean(
	process.env.CSC_LINK && process.env.CSC_LINK.trim().length > 0
)
const notarize = Boolean(process.env.APPLE_ID && process.env.APPLE_TEAM_ID)
const hasWinCert = Boolean(
	process.env.AZURE_TENANT_ID || process.env.WIN_CSC_LINK
)

const builderConfig = {
	appId: "vn.edu.ahademy.desktop",
	productName: "Ahademy",
	directories: {
		output: "release"
	},
	files: ["dist-electron/**/*.cjs", "package.json"],
	extraResources: [
		{ from: "build-resources/web", to: "web" },
		{ from: "build-resources/daemon", to: "daemon" }
	],
	mac: {
		category: "public.app-category.education",
		hardenedRuntime: true,
		gatekeeperAssess: false,
		notarize,
		entitlements: "resources/entitlements.mac.plist",
		entitlementsInherit: "resources/entitlements.mac.plist",
		...(hasMacCert ? {} : { identity: null }),
		target: [
			{ target: "dmg", arch: ["arm64", "x64"] },
			{ target: "zip", arch: ["arm64", "x64"] }
		]
	},
	win: {
		verifyUpdateCodeSignature: hasWinCert,
		target: [{ target: "nsis", arch: ["x64"] }]
	},
	nsis: {
		oneClick: false,
		allowToChangeInstallationDirectory: true
	}
}

const configPath = NodePath.join(buildResourcesDir, "electron-builder.json")
NodeFS.writeFileSync(configPath, JSON.stringify(builderConfig, null, 2), "utf8")

const ebArgs = ["exec", "electron-builder", "--config", configPath, "--publish", "never"]
if (buildMac) {
	ebArgs.push("--mac")
}
if (buildWin) {
	ebArgs.push("--win")
}

runChecked("pnpm", ebArgs, desktopDir)
