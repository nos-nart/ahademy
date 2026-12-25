import * as NodeFS from "node:fs"
import * as NodePath from "node:path"
import { Effect } from "effect"

let tempFileSeq = 0

export const atomicWriteFileSync = (
	filePath: string,
	data: Buffer | string,
	mode = 0o600
): void => {
	const dir = NodePath.dirname(filePath)
	NodeFS.mkdirSync(dir, { recursive: true, mode: 0o700 })
	const tempPath = `${filePath}.tmp-${process.pid}-${++tempFileSeq}`
	const writeOutcome = Effect.runSync(
		Effect.result(
			Effect.try({
				try: () => {
					NodeFS.writeFileSync(tempPath, data, { mode, flag: "wx" })
					NodeFS.renameSync(tempPath, filePath)
				},
				catch: (cause) => cause
			}).pipe(
				Effect.tapError(() =>
					Effect.result(
						Effect.try(() => {
							NodeFS.rmSync(tempPath, { force: true })
						})
					)
				)
			)
		)
	)
	if (writeOutcome._tag === "Failure") {
		throw writeOutcome.failure
	}
}
