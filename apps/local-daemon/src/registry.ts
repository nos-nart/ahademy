import type {
	DaemonChatChunk,
	DaemonChatStreamRequest,
	RuntimeProviderId,
	RuntimeProviderSnapshot
} from "@ahademy/domain/desktop"
import { ProviderRuntimeError } from "@ahademy/domain/errors"
import { Context, Effect, Ref, Semaphore, type Stream } from "effect"
import * as StreamNs from "effect/Stream"
import type { LocalProviderDriver } from "./drivers/types"

export class ProviderRegistryService extends Context.Service<
	ProviderRegistryService,
	{
		readonly getSnapshots: (
			providerFilter?: RuntimeProviderId | undefined
		) => Effect.Effect<ReadonlyArray<RuntimeProviderSnapshot>>
		readonly refreshSnapshots: (
			providerFilter?: RuntimeProviderId | undefined
		) => Effect.Effect<ReadonlyArray<RuntimeProviderSnapshot>>
		readonly streamChat: (
			request: DaemonChatStreamRequest
		) => Stream.Stream<DaemonChatChunk, ProviderRuntimeError>
	}
>()("@ahademy/local-daemon/ProviderRegistryService") {}

export const makeProviderRegistryService = (
	drivers: ReadonlyArray<LocalProviderDriver>
) =>
	Effect.gen(function* () {
		const refreshLock = yield* Semaphore.make(1)
		const snapshotMapRef = yield* Ref.make<
			Map<RuntimeProviderId, RuntimeProviderSnapshot>
		>(new Map())
		const driverMap = new Map<RuntimeProviderId, LocalProviderDriver>(
			drivers.map((driver) => [driver.id, driver])
		)

		const readOrderedSnapshots = (
			map: ReadonlyMap<RuntimeProviderId, RuntimeProviderSnapshot>,
			providerFilter?: RuntimeProviderId | undefined
		): ReadonlyArray<RuntimeProviderSnapshot> => {
			if (providerFilter !== undefined) {
				const single = map.get(providerFilter)
				return single !== undefined ? [single] : []
			}
			const ordered: Array<RuntimeProviderSnapshot> = []
			for (const driver of drivers) {
				const snap = map.get(driver.id)
				if (snap !== undefined) {
					ordered.push(snap)
				}
			}
			return ordered
		}

		const refreshSnapshots = Effect.fn(
			"ProviderRegistryService.refreshSnapshots"
		)(function* (
			providerFilter?: RuntimeProviderId | undefined
		): Effect.fn.Return<ReadonlyArray<RuntimeProviderSnapshot>> {
			return yield* refreshLock.withPermit(
				Effect.gen(function* () {
					const targetDrivers =
						providerFilter !== undefined
							? drivers.filter((d) => d.id === providerFilter)
							: drivers
					const probed = yield* Effect.forEach(
						targetDrivers,
						(driver) => driver.probe(),
						{ concurrency: "unbounded" }
					)
					const nextMap = new Map(yield* Ref.get(snapshotMapRef))
					for (const snap of probed) {
						nextMap.set(snap.id, snap)
					}
					yield* Ref.set(snapshotMapRef, nextMap)
					return readOrderedSnapshots(nextMap, providerFilter)
				})
			)
		})

		const getSnapshots = Effect.fn(
			"ProviderRegistryService.getSnapshots"
		)(function* (
			providerFilter?: RuntimeProviderId | undefined
		): Effect.fn.Return<ReadonlyArray<RuntimeProviderSnapshot>> {
			const current = yield* Ref.get(snapshotMapRef)
			if (providerFilter !== undefined) {
				const cached = current.get(providerFilter)
				return cached !== undefined
					? [cached]
					: yield* refreshSnapshots(providerFilter)
			}
			if (current.size < drivers.length) {
				return yield* refreshSnapshots()
			}
			return readOrderedSnapshots(current)
		})

		const streamChat = (
			request: DaemonChatStreamRequest
		): Stream.Stream<DaemonChatChunk, ProviderRuntimeError> => {
			const driver = driverMap.get(request.provider)
			if (driver === undefined) {
				return StreamNs.fail(
					new ProviderRuntimeError({
						provider: request.provider,
						reason: "unsupported_provider",
						message: `Local daemon does not host provider "${request.provider}".`
					})
				)
			}
			return driver.streamChat(request)
		}

		return ProviderRegistryService.of({
			getSnapshots,
			refreshSnapshots,
			streamChat
		})
	})
