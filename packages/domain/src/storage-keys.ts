import type { ConceptId, ExamId } from "./ids"

const assertValidPackVersion = (version: number): void => {
	if (!Number.isSafeInteger(version) || version < 1) {
		throw new RangeError(
			`Invalid pack version ${String(version)}: expected a positive safe integer >= 1`
		)
	}
}

export const r2KeyForConceptPack = (
	conceptId: ConceptId,
	version: number
): string => {
	assertValidPackVersion(version)
	return `concepts/${conceptId}/v${version}.json`
}

export const r2KeyForExamPack = (examId: ExamId, version: number): string => {
	assertValidPackVersion(version)
	return `exams/${examId}/v${version}.json`
}

const ASSET_HASH_PATTERN = /^[A-Za-z0-9_-]{1,128}$/
const ASSET_EXTENSION_PATTERN = /^[A-Za-z0-9]{1,16}$/

export const r2KeyForAsset = (hash: string, extension: string): string => {
	if (!ASSET_HASH_PATTERN.test(hash)) {
		throw new RangeError(
			`Invalid asset hash ${JSON.stringify(hash)}: expected 1-128 characters matching [A-Za-z0-9_-]`
		)
	}
	const normalizedExtension = extension.startsWith(".")
		? extension.slice(1)
		: extension
	if (!ASSET_EXTENSION_PATTERN.test(normalizedExtension)) {
		throw new RangeError(
			`Invalid asset extension ${JSON.stringify(extension)}: expected 1-16 alphanumeric characters with at most one leading dot`
		)
	}
	return `assets/${hash}.${normalizedExtension}`
}
