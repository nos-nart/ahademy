export class StemRenderCache<T = unknown> {
	readonly #maxEntries: number
	readonly #store = new Map<string, T>()

	constructor(maxEntries = 256) {
		this.#maxEntries = Number.isFinite(maxEntries)
			? Math.max(0, Math.floor(maxEntries))
			: 0
	}

	getOrCompute<V extends T = T>(key: string, compute: () => V): V {
		if (this.#store.has(key)) {
			const existing = this.#store.get(key) as V
			this.#store.delete(key)
			this.#store.set(key, existing)
			return existing
		}
		const computed = compute()
		if (this.#maxEntries === 0) {
			return computed
		}
		if (this.#store.size >= this.#maxEntries) {
			const oldestKey = this.#store.keys().next().value
			if (oldestKey !== undefined) {
				this.#store.delete(oldestKey)
			}
		}
		this.#store.set(key, computed)
		return computed
	}

	size(): number {
		return this.#store.size
	}
}

export const defaultStemRenderCache = new StemRenderCache(256)
