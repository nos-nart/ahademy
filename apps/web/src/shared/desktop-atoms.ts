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

export const desktopUpdateSyncAtom = Atom.make((get) => {
	const bridge = getDesktopBridge()
	if (bridge === undefined) {
		return
	}
	let disposed = false
	const unsub = bridge.updates.onStatusChange((status) => {
		if (!disposed) {
			get.set(desktopUpdateDismissedKeyAtom, null)
			get.set(desktopUpdateStatusAtom, status)
		}
	})
	get.addFinalizer(() => {
		disposed = true
		unsub()
	})
	void bridge.updates.getStatus().then((status) => {
		if (!disposed && status._tag !== "Idle") {
			get.set(desktopUpdateStatusAtom, status)
		}
	})
})

export const desktopSnapshotsSyncAtom = Atom.make((get) => {
	if (getDesktopBridge() === undefined) {
		return
	}
	let disposed = false
	get.addFinalizer(() => {
		disposed = true
	})
	void runAppEffect(
		Effect.gen(function* () {
			const runtime = yield* ProviderRuntimeService
			return yield* runtime.listSnapshots()
		})
	).then((snapshots) => {
		if (!disposed) {
			get.set(desktopSnapshotsAtom, snapshots)
		}
	})
})

export async function refreshDesktopSnapshotsInRegistry(
	registry: AtomRegistry.AtomRegistry
): Promise<ReadonlyArray<RuntimeProviderSnapshot>> {
	if (getDesktopBridge() === undefined) {
		return []
	}
	const snapshots = await runAppEffect(
		Effect.gen(function* () {
			const runtime = yield* ProviderRuntimeService
			return yield* runtime.refreshAllSnapshots()
		})
	)
	registry.set(desktopSnapshotsAtom, snapshots)
	return snapshots
}
