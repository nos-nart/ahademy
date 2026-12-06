export function toSvgSafeId(prefix: string, rawId: string): string {
	const cleaned = rawId.replace(/[^A-Za-z0-9_-]/g, "_")
	return `${prefix}-${cleaned}`
}

export function makeKeyTracker(): (base: string) => string {
	const counts = new Map<string, number>()
	return (base: string): string => {
		const next = (counts.get(base) ?? 0) + 1
		counts.set(base, next)
		return next === 1 ? base : `${base}#${next}`
	}
}
