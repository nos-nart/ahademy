import type { StreamChunk } from "@tanstack/ai"
import type { AIError } from "@tanstack/ai-effect"
import * as Context from "effect/Context"
import * as Effect from "effect/Effect"
import { HttpClient } from "effect/http"
import * as Layer from "effect/Layer"
import type * as Stream from "effect/Stream"
import type {
	InvalidBackwardGraphError,
	InvalidStemBlockError
} from "../errors"
import {
	type AhademyByokTextAdapter,
	type ByokHomeworkBreakdown,
	type ByokProviderKind,
	type ByokProviderProbeRequest,
	type ByokProviderProbeResult,
	type ByokTanStackAdapterOptions,
	generateByokHomeworkBreakdownWithTanStackAi,
	makeByokTanStackAdapter,
	probeByokProviderConnection,
	streamByokFollowUpWithTanStackAi,
	type TanStackTutorBreakdownRequest,
	type TanStackTutorFollowUpRequest
} from "./byok-tutor"

export type ByokServiceAdapterInput<TModel extends string = string> = Omit<
	ByokTanStackAdapterOptions,
	"httpClient"
> & {
	readonly model?: TModel | undefined
}

export type ByokServiceProbeInput = Omit<ByokProviderProbeRequest, "httpClient">

export type ByokServiceBreakdownInput = Omit<
	TanStackTutorBreakdownRequest,
	"adapter"
> & {
	readonly providerConfig: ByokServiceAdapterInput
}

export type ByokServiceFollowUpInput = Omit<
	TanStackTutorFollowUpRequest,
	"adapter"
> & {
	readonly providerConfig: ByokServiceAdapterInput
}

export class ByokProviderService extends Context.Service<
	ByokProviderService,
	{
		readonly probeProvider: (
			input: ByokServiceProbeInput
		) => Effect.Effect<ByokProviderProbeResult>
		readonly probeProviders: (
			inputs: ReadonlyArray<ByokServiceProbeInput>
		) => Effect.Effect<
			ReadonlyArray<readonly [ByokProviderKind, ByokProviderProbeResult]>
		>
		readonly createAdapter: <const TModel extends string = string>(
			options: ByokServiceAdapterInput<TModel>
		) => AhademyByokTextAdapter<TModel>
		readonly generateBreakdown: (
			input: ByokServiceBreakdownInput
		) => Effect.Effect<
			ByokHomeworkBreakdown,
			AIError | InvalidBackwardGraphError | InvalidStemBlockError
		>
		readonly streamFollowUp: (
			input: ByokServiceFollowUpInput
		) => Stream.Stream<StreamChunk, AIError>
	}
>()("@ahademy/domain/ByokProviderService") {}

const make = Effect.gen(function* () {
	const httpClient = yield* HttpClient.HttpClient

	const probeProvider = Effect.fn("ByokProviderService.probeProvider")(
		function* (input: ByokServiceProbeInput) {
			return yield* probeByokProviderConnection({
				...input,
				httpClient
			})
		}
	)

	const probeProviders = Effect.fn("ByokProviderService.probeProviders")(
		function* (inputs: ReadonlyArray<ByokServiceProbeInput>) {
			return yield* Effect.forEach(
				inputs,
				(input) =>
					probeProvider(input).pipe(
						Effect.map((result) => [input.provider, result] as const)
					),
				{ concurrency: "unbounded" }
			)
		}
	)

	const createAdapter = <const TModel extends string = string>(
		options: ByokServiceAdapterInput<TModel>
	): AhademyByokTextAdapter<TModel> =>
		makeByokTanStackAdapter({
			...options,
			httpClient
		})

	const generateBreakdown = Effect.fn("ByokProviderService.generateBreakdown")(
		function* (input: ByokServiceBreakdownInput) {
			const { providerConfig, ...request } = input
			const adapter = createAdapter(providerConfig)
			return yield* generateByokHomeworkBreakdownWithTanStackAi({
				...request,
				adapter
			})
		}
	)

	const streamFollowUp = (
		input: ByokServiceFollowUpInput
	): Stream.Stream<StreamChunk, AIError> => {
		const { providerConfig, ...request } = input
		const adapter = createAdapter(providerConfig)
		return streamByokFollowUpWithTanStackAi({
			...request,
			adapter
		})
	}

	return ByokProviderService.of({
		probeProvider,
		probeProviders,
		createAdapter,
		generateBreakdown,
		streamFollowUp
	})
})

export const ByokProviderServiceLive = Layer.effect(ByokProviderService, make)
