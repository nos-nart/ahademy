import type { ConceptId, ExamId } from "./ids"

export const r2KeyForConceptPack = (
	conceptId: ConceptId,
	version: number
): string => `concepts/${conceptId}/v${version}.json`

export const r2KeyForExamPack = (examId: ExamId, version: number): string =>
	`exams/${examId}/v${version}.json`

export const r2KeyForAsset = (hash: string, extension: string): string =>
	`assets/${hash}.${extension.replace(/^\./, "")}`
