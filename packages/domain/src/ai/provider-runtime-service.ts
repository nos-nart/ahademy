import type { AnyTextAdapter } from "@tanstack/ai/adapters"
import { Context, Effect, Layer } from "effect"
import {
	isByokRuntimeProvider,
	type RuntimeProviderId,
	type RuntimeProviderSnapshot
} from "../desktop/contracts"
import { ProviderRuntimeError } from "../errors"
import {
	ByokProviderService,
	type ByokServiceProbeInput
} from "./byok-provider-service"
import type { ByokProviderProbeResult } from "./byok-tutor"

export interface ProviderRuntimeAdapterInput {
	readonly provider: RuntimeProviderId
	readonly model: string
	readonly apiKey?: string | undefined
	readonly baseUrl?: string | undefined
}

export class ProviderRuntimeService extends Context.Service<
	ProviderRuntimeService,
	{
		readonly isDesktopRuntime: boolean
		readonly listSnapshots: () => Effect.Effect<
			ReadonlyArray<RuntimeProviderSnapshot>
		>
		readonly refreshAllSnapshots: () => Effect.Effect<
			ReadonlyArray<RuntimeProviderSnapshot>
		>
		readonly probeProvider: (
			input: ByokServiceProbeInput
		) => Effect.Effect<ByokProviderProbeResult>
		readonly createTextAdapter: (
			input: ProviderRuntimeAdapterInput
		) => Effect.Effect<AnyTextAdapter, ProviderRuntimeError>
	}
>()("@ahademy/domain/ProviderRuntimeService") {}

const EMPTY_SNAPSHOTS: ReadonlyArray<RuntimeProviderSnapshot> = []

export const BrowserProviderRuntimeLive: Layer.Layer<
	ProviderRuntimeService,
	never,
	ByokProviderService
> = Layer.effect(
	ProviderRuntimeService,
	Effect.gen(function* () {
		const byokService = yield* ByokProviderService

		return ProviderRuntimeService.of({
			isDesktopRuntime: false,
			listSnapshots: () => Effect.succeed(EMPTY_SNAPSHOTS),
			refreshAllSnapshots: () => Effect.succeed(EMPTY_SNAPSHOTS),
			probeProvider: (input) => byokService.probeProvider(input),
			createTextAdapter: (input) => {
				if (!isByokRuntimeProvider(input.provider)) {
					return Effect.fail(
						new ProviderRuntimeError({
							provider: input.provider,
							reason: "desktop_required",
							message: "Local CLI providers require the Ahademy desktop app."
						})
					)
				}
				return Effect.succeed(
					byokService.createAdapter({
						provider: input.provider,
						model: input.model,
						...(input.apiKey !== undefined ? { apiKey: input.apiKey } : {}),
						...(input.baseUrl !== undefined ? { baseUrl: input.baseUrl } : {})
					})
				)
			}
		})
	})
)
