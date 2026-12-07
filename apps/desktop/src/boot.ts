import * as NodeModule from "node:module"
import * as NodeOS from "node:os"
import * as NodePath from "node:path"

try {
	if (!process.env.APPIMAGE) {
		const cacheRoot =
			process.platform === "linux"
				? process.env.XDG_CACHE_HOME || NodePath.join(NodeOS.homedir(), ".cache")
				: NodeOS.tmpdir()
		NodeModule.enableCompileCache(
			NodePath.join(cacheRoot, "ahademy", "compile-cache")
		)
	}
} catch {}

require(NodePath.join(__dirname, "main.cjs"))
