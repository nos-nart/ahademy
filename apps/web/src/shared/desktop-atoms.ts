import {
	type DesktopUpdateStatus,
	ProviderRuntimeService,
	type RuntimeProviderSnapshot
} from "@ahademy/domain"
import { Effect } from "effect"
import { Atom, type AtomRegistry } from "effect/reactivity"
import { runAppEffect } from "./atom-runtime"
import { getDesktopBridge } from "./desktop-bridge"

export const desktopSnapshotsAtom = Atom.make<
	ReadonlyArray<RuntimeProviderSnapshot>
>([])

export const desktopUpdateStatusAtom = Atom.make<DesktopUpdateStatus>({
	_tag: "Idle"
})

export const desktopUpdateDismissedKeyAtom = Atom.make<string | null>(null)

let latestDesktopSnapshotsSeq = 0

export const desktopUpdateSyncAtom = Atom.make((get) => {
	const bridge = getDesktopBridge()
	if (bridge === undefined) {
		return
	}
	let disposed = false
	let receivedLiveEvent = false
	const unsub = bridge.updates.onStatusChange((status) => {
		if (!disposed) {
			receivedLiveEvent = true
			get.set(desktopUpdateDismissedKeyAtom, null)
			get.set(desktopUpdateStatusAtom, status)
		}
	})
	get.addFinalizer(() => {
		disposed = true
		unsub()
	})
	void bridge.updates
		.getStatus()
		.then((status) => {
			if (!disposed && !receivedLiveEvent && status._tag !== "Idle") {
				get.set(desktopUpdateStatusAtom, status)
			}
		})
		.catch(() => undefined)
})

export const desktopSnapshotsSyncAtom = Atom.make((get) => {
	if (getDesktopBridge() === undefined) {
		return
	}
	let disposed = false
	const requestSeq = ++latestDesktopSnapshotsSeq
	get.addFinalizer(() => {
		disposed = true
	})
	void runAppEffect(
		Effect.gen(function* () {
			const runtime = yield* ProviderRuntimeService
			return yield* runtime.listSnapshots()
		})
	)
		.then((snapshots) => {
			if (!disposed && requestSeq === latestDesktopSnapshotsSeq) {
				get.set(desktopSnapshotsAtom, snapshots)
			}
		})
		.catch(() => undefined)
})

export async function refreshDesktopSnapshotsInRegistry(
	registry: AtomRegistry.AtomRegistry
): Promise<ReadonlyArray<RuntimeProviderSnapshot>> {
	if (getDesktopBridge() === undefined) {
		return []
	}
	const requestSeq = ++latestDesktopSnapshotsSeq
	const snapshots = await runAppEffect(
		Effect.gen(function* () {
			const runtime = yield* ProviderRuntimeService
			return yield* runtime.refreshAllSnapshots()
		})
	)
	if (requestSeq === latestDesktopSnapshotsSeq) {
		registry.set(desktopSnapshotsAtom, snapshots)
		return snapshots
	}
	return registry.get(desktopSnapshotsAtom)
}
