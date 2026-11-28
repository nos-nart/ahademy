import { fuzzyScore } from "@ui-sdk/core/text-match"

export function fuzzyMatchEditorText(text: string, query: string): number {
	const trimmed = query.trim()
	if (trimmed.length === 0) {
		return 1
	}
	return fuzzyScore(text, trimmed)
}

export interface EditorSearchCandidate {
	readonly label: string
	readonly keywords?: ReadonlyArray<string> | undefined
}

export function scoreEditorSearchCandidate(
	candidate: EditorSearchCandidate,
	query: string
): number {
	const trimmed = query.trim()
	if (trimmed.length === 0) {
		return 1
	}
	let best = fuzzyScore(candidate.label, trimmed)
	if (candidate.keywords) {
		for (const keyword of candidate.keywords) {
			const keywordScore = fuzzyScore(keyword, trimmed) * 0.92
			if (keywordScore > best) {
				best = keywordScore
			}
		}
	}
	return best
}
