import { DAEMON_EXIT_CODE_LOCKED } from "@ahademy/domain/desktop"
import { readBootstrapPayloadFromFd } from "@ahademy/local-runtime/bootstrap-fd"
import {
	acquireDaemonOwnership,
	awaitLauncherLoss,
	DaemonLockBusyError
} from "@ahademy/local-runtime/ownership"
import { NodeRuntime } from "@effect/platform-node"
import { Effect } from "effect"
import { FetchHttpClient, HttpClient } from "effect/http"
import { makeLocalOpenAiDriver } from "./drivers/local-openai-driver"
import { makeOpenCodeDriver } from "./drivers/opencode/driver"
import { reapOrphanOpenCodeServers } from "./drivers/opencode/server-ledger"
import { startDaemonHttpServer } from "./http-server"
import { makeProviderRegistryService } from "./registry"

const DAEMON_VERSION = "0.1.0"

const parseBootstrapFdArg = (argv: ReadonlyArray<string>): number => {
	const flagIndex = argv.indexOf("--bootstrap-fd")
	if (flagIndex === -1) {
		return 3
	}
	const raw = argv[flagIndex + 1]
	const parsed = raw !== undefined ? Number(raw) : Number.NaN
	return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 3
}

const program = Effect.scoped(
	Effect.gen(function* () {
		const fd = parseBootstrapFdArg(process.argv.slice(2))
		const bootstrap = yield* readBootstrapPayloadFromFd(fd)
		yield* acquireDaemonOwnership(bootstrap.stateDir)
		yield* reapOrphanOpenCodeServers(bootstrap.stateDir)

		const httpClient = yield* HttpClient.HttpClient
		const openCode = yield* makeOpenCodeDriver({
			stateDir: bootstrap.stateDir,
			httpClient
		})
		yield* Effect.addFinalizer(() => openCode.shutdown())

		const ollama = makeLocalOpenAiDriver({
			id: "ollama",
			label: "Ollama",
			defaultBaseUrl: "http://127.0.0.1:11434",
			httpClient
		})
		const lmstudio = makeLocalOpenAiDriver({
			id: "lmstudio",
			label: "LM Studio",
			defaultBaseUrl: "http://127.0.0.1:1234",
			httpClient
		})

		const registry = yield* makeProviderRegistryService([
			openCode.driver,
			ollama,
			lmstudio
		])

		yield* startDaemonHttpServer({
			port: bootstrap.port,
			secretHex: bootstrap.secretHex,
			allowedOrigins: bootstrap.allowedOrigins,
			daemonVersion: DAEMON_VERSION,
			registry
		})

		yield* awaitLauncherLoss(bootstrap.launcherPid)
	})
).pipe(
	Effect.provide(FetchHttpClient.layer),
	Effect.catch((error) =>
		Effect.sync(() => {
			if (error instanceof DaemonLockBusyError) {
				process.exitCode = DAEMON_EXIT_CODE_LOCKED
				return
			}
			process.exitCode = 1
			process.stderr.write(`ahademy-local-daemon error: ${String(error)}\n`)
		})
	)
)

NodeRuntime.runMain(program)
