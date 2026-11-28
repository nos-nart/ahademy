const RECENT_PALETTE_MAX = 6
let recentFormulaIdsMemory: Array<string> = []

export function getRecentFormulaIds(): ReadonlyArray<string> {
	return recentFormulaIdsMemory
}

export function recordRecentFormulaId(id: string): ReadonlyArray<string> {
	recentFormulaIdsMemory = [
		id,
		...recentFormulaIdsMemory.filter((existing) => existing !== id)
	].slice(0, RECENT_PALETTE_MAX)
	return recentFormulaIdsMemory
}

export function resetRecentFormulaIds(): void {
	recentFormulaIdsMemory = []
}
