import * as Alchemy from "alchemy"
import * as Cloudflare from "alchemy/Cloudflare"
import * as Planetscale from "alchemy/Planetscale"
import * as Secrets from "alchemy/Secrets"
import * as Effect from "effect/Effect"
import * as Layer from "effect/Layer"
import * as AhademyDb from "./src/db"
import * as AhademyStorage from "./src/storage"
import * as AhademyWorker from "./src/worker"

export default Alchemy.Stack(
	"Ahademy",
	{
		providers: Layer.mergeAll(Cloudflare.providers(), Planetscale.providers()),
		state: Cloudflare.state(),
		secrets: [Secrets.DotEnv(), Secrets.ProcessEnv()]
	},
	Effect.gen(function* () {
		const db = yield* AhademyDb.AhademyPostgresDatabase
		const hyperdrive = yield* AhademyDb.AhademyHyperdrive
		const bucket = yield* AhademyStorage.ContentPacksBucket
		const worker = yield* AhademyWorker.AhademyWorker

		return {
			url: worker.url,
			workerName: worker.workerName,
			bucketName: bucket.bucketName,
			databaseName: db.database.name,
			databaseBranchName: db.branch?.name ?? "main",
			hyperdriveName: hyperdrive.name
		}
	}).pipe(Effect.provide(AhademyWorker.layer))
)
