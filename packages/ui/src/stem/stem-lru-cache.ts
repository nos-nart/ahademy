export class StemRenderCache<T = unknown> {
	readonly #maxEntries: number
	readonly #store = new Map<string, T>()

	constructor(maxEntries = 256) {
		this.#maxEntries = maxEntries
	}

	getOrCompute<V extends T = T>(key: string, compute: () => V): V {
		const existing = this.#store.get(key)
		if (existing !== undefined) {
			this.#store.delete(key)
			this.#store.set(key, existing)
			return existing as V
		}
		const computed = compute()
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
