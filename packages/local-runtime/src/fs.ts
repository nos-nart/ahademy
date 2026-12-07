import * as NodeFS from "node:fs"
import * as NodePath from "node:path"

let tempFileSeq = 0

export const atomicWriteFileSync = (
	filePath: string,
	data: Buffer | string,
	mode = 0o600
): void => {
	const dir = NodePath.dirname(filePath)
	NodeFS.mkdirSync(dir, { recursive: true, mode: 0o700 })
	const tempPath = `${filePath}.tmp-${process.pid}-${++tempFileSeq}`
	NodeFS.writeFileSync(tempPath, data, { mode })
	NodeFS.renameSync(tempPath, filePath)
}
