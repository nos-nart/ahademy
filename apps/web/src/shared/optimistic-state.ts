import type { AtomRegistry } from "effect/reactivity"
import { registerUserSessionResetHook } from "./storage-service-live"

interface RegistrySequenceGuard {
	readonly bump: (registry: AtomRegistry.AtomRegistry) => number
	readonly current: (registry: AtomRegistry.AtomRegistry) => number
	readonly isCurrent: (
		registry: AtomRegistry.AtomRegistry,
		seq: number
	) => boolean
}

/**
 * Monotonic per-registry sequence guard that automatically invalidates in-flight
 * async hydrations whenever the user signs out or switches accounts.
 */
export function createRegistrySequenceGuard(): RegistrySequenceGuard {
	const seqByRegistry = new WeakMap<AtomRegistry.AtomRegistry, number>()

	const bump = (registry: AtomRegistry.AtomRegistry): number => {
		const next = (seqByRegistry.get(registry) ?? 0) + 1
		seqByRegistry.set(registry, next)
		return next
	}

	const current = (registry: AtomRegistry.AtomRegistry): number =>
		seqByRegistry.get(registry) ?? 0

	const isCurrent = (
		registry: AtomRegistry.AtomRegistry,
		seq: number
	): boolean => current(registry) === seq

	registerUserSessionResetHook((registry) => {
		bump(registry)
	})

	return { bump, current, isCurrent }
}

interface TrackedEntityEntry<TConfirmed> {
	confirmed: TConfirmed
	latestSeq: number
	lastCommittedSeq: number
	readonly activeSeqs: Set<number>
}

interface OptimisticEntityTicket<TConfirmed> {
	readonly seq: number
	readonly epoch: number
	readonly confirmed: TConfirmed
}

interface ConfirmedEntityTracker<TConfirmed> {
	readonly begin: (
		registry: AtomRegistry.AtomRegistry,
		entityKey: string,
		readCurrentConfirmed: () => TConfirmed
	) => OptimisticEntityTicket<TConfirmed>
	readonly commit: (
		registry: AtomRegistry.AtomRegistry,
		entityKey: string,
		ticket: OptimisticEntityTicket<TConfirmed>,
		nextConfirmed: TConfirmed
	) => boolean
	readonly reject: (
		registry: AtomRegistry.AtomRegistry,
		entityKey: string,
		ticket: OptimisticEntityTicket<TConfirmed>
	) =>
		| { readonly shouldRestore: true; readonly confirmed: TConfirmed }
		| { readonly shouldRestore: false }
	readonly reset: (registry: AtomRegistry.AtomRegistry) => void
}

/**
 * Tracks a server-confirmed baseline per (registry, entityKey) across overlapping
 * optimistic mutations. A newer mutation reuses the confirmed baseline instead of
 * capturing an unconfirmed optimistic state, and a stale rejection never rolls back
 * a newer in-flight or committed mutation. If a newer mutation rejects while an older
 * one is still in flight, latestSeq recedes so the older commit still updates UI.
 */
export function createConfirmedEntityTracker<
	TConfirmed
>(): ConfirmedEntityTracker<TConfirmed> {
	const entriesByRegistry = new WeakMap<
		AtomRegistry.AtomRegistry,
		Map<string, TrackedEntityEntry<TConfirmed>>
	>()
	const epochByRegistry = new WeakMap<AtomRegistry.AtomRegistry, number>()

	const getEpoch = (registry: AtomRegistry.AtomRegistry): number =>
		epochByRegistry.get(registry) ?? 0

	const getRegistryMap = (
		registry: AtomRegistry.AtomRegistry
	): Map<string, TrackedEntityEntry<TConfirmed>> => {
		let map = entriesByRegistry.get(registry)
		if (map === undefined) {
			map = new Map<string, TrackedEntityEntry<TConfirmed>>()
			entriesByRegistry.set(registry, map)
		}
		return map
	}

	const resetRegistry = (registry: AtomRegistry.AtomRegistry): void => {
		epochByRegistry.set(registry, getEpoch(registry) + 1)
		entriesByRegistry.delete(registry)
	}

	registerUserSessionResetHook(resetRegistry)

	return {
		reset: resetRegistry,
		begin: (registry, entityKey, readCurrentConfirmed) => {
			const epoch = getEpoch(registry)
			const map = getRegistryMap(registry)
			const existing = map.get(entityKey)
			if (existing !== undefined && existing.activeSeqs.size > 0) {
				existing.latestSeq += 1
				existing.activeSeqs.add(existing.latestSeq)
				return {
					seq: existing.latestSeq,
					epoch,
					confirmed: existing.confirmed
				}
			}
			const confirmed = readCurrentConfirmed()
			const nextSeq = (existing?.latestSeq ?? 0) + 1
			map.set(entityKey, {
				confirmed,
				latestSeq: nextSeq,
				lastCommittedSeq: existing?.lastCommittedSeq ?? 0,
				activeSeqs: new Set([nextSeq])
			})
			return {
				seq: nextSeq,
				epoch,
				confirmed
			}
		},
		commit: (registry, entityKey, ticket, nextConfirmed) => {
			if (getEpoch(registry) !== ticket.epoch) {
				return false
			}
			const map = entriesByRegistry.get(registry)
			const entry = map?.get(entityKey)
			if (entry === undefined) {
				return false
			}
			entry.activeSeqs.delete(ticket.seq)
			const isFresherThanCommitted = ticket.seq >= entry.lastCommittedSeq
			if (isFresherThanCommitted) {
				entry.lastCommittedSeq = ticket.seq
				entry.confirmed = nextConfirmed
			}
			const shouldApply = ticket.seq >= entry.latestSeq
			if (entry.activeSeqs.size === 0) {
				map?.delete(entityKey)
			}
			return shouldApply
		},
		reject: (registry, entityKey, ticket) => {
			if (getEpoch(registry) !== ticket.epoch) {
				return { shouldRestore: false }
			}
			const map = entriesByRegistry.get(registry)
			const entry = map?.get(entityKey)
			if (entry === undefined) {
				return { shouldRestore: false }
			}
			entry.activeSeqs.delete(ticket.seq)
			const confirmed = entry.confirmed
			const isLatest = ticket.seq === entry.latestSeq
			if (isLatest) {
				let nextLatest = entry.lastCommittedSeq
				for (const activeSeq of entry.activeSeqs) {
					if (activeSeq > nextLatest) {
						nextLatest = activeSeq
					}
				}
				entry.latestSeq = nextLatest
			}
			if (entry.activeSeqs.size === 0) {
				map?.delete(entityKey)
			}
			if (!isLatest) {
				return { shouldRestore: false }
			}
			return {
				shouldRestore: true,
				confirmed
			}
		}
	}
}
