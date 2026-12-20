const RECENT_PALETTE_MAX = 6
let recentFormulaIdsMemory: Array<string> = []

export function getRecentFormulaIds(): ReadonlyArray<string> {
	return recentFormulaIdsMemory
}

export function recordRecentFormulaId(id: string): ReadonlyArray<string> {
	const trimmed = id.trim()
	if (trimmed.length === 0) {
		return recentFormulaIdsMemory
	}
	recentFormulaIdsMemory = [
		trimmed,
		...recentFormulaIdsMemory.filter((existing) => existing !== trimmed)
	].slice(0, RECENT_PALETTE_MAX)
	return recentFormulaIdsMemory
}

export function resetRecentFormulaIds(): void {
	recentFormulaIdsMemory = []
}
