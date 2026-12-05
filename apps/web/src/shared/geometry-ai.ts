import { type AnyTextAdapter, chat } from "@tanstack/ai"
import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokProviderKind,
	ByokProviderService,
	doesByokProviderRequireApiKey,
	extractGeometrySpecFromAiResponse,
	formatGeometrySpecToDsl,
	GEOMETRY_AI_SYSTEM_PROMPT,
	generateLocalGeometryFromPrompt,
	GeometryBlockSpec,
	isByokLocalProvider,
	ProviderConfigService,
	resolveSelectableByokModel,
	StorageService
} from "@ahademy/domain"
import { Duration, Effect, type Layer, Result } from "effect"
import { runAppEffect } from "./atom-runtime"
import { getProviderBaseUrlStorageKey } from "./byok-storage"

const DEFAULT_GEOMETRY_AI_TIMEOUT_MS = 20_000
const GEOMETRY_AI_THREAD_ID = "ahademy-geometry-builder"

export interface GenerateGeometryFromPromptOptions {
	readonly adapter?: AnyTextAdapter | undefined
	readonly runtimeLayer?:
		| Layer.Layer<ByokProviderService | ProviderConfigService | StorageService>
		| undefined
	readonly timeoutMs?: number | undefined
	readonly signal?: AbortSignal | undefined
}

interface ResolvedByokGeometryTarget {
	readonly provider: ByokProviderKind
	readonly apiKey: string
	readonly model: string
	readonly baseUrl?: string | undefined
}

const resolveGeometryMode = (spec: GeometryBlockSpec): "math-geometry" | "math-3d" =>
	GeometryBlockSpec.match(spec, {
		"math-geometry": () => "math-geometry" as const,
		"math-3d": () => "math-3d" as const
	})

const buildGeometryUserPrompt = (
	trimmedPrompt: string,
	currentSpec: GeometryBlockSpec,
	mode: "math-geometry" | "math-3d"
): string => {
	const currentDsl = formatGeometrySpecToDsl(currentSpec).trim()
	if (currentDsl.length === 0) {
		return trimmedPrompt
	}
	return [
		`Current figure (${mode} DSL):`,
		`\`\`\`${mode}`,
		currentDsl,
		"```",
		"",
		`Request: ${trimmedPrompt}`
	].join("\n")
}

const resolveActiveByokGeometryTarget = Effect.gen(function* () {
	const configService = yield* ProviderConfigService
	const storage = yield* StorageService
	const enabledProviders = yield* configService.getEnabledProviders()

	for (const provider of BYOK_PROVIDER_IDS) {
		if (!enabledProviders[provider]) {
			continue
		}
		const apiKey = (yield* configService.getApiKey(provider)).trim()
		if (doesByokProviderRequireApiKey(provider)) {
			if (apiKey.length === 0) {
				continue
			}
			const customModels = yield* configService.getCustomModels(provider)
			return {
				provider,
				apiKey,
				model: resolveSelectableByokModel(provider, undefined, customModels)
			} satisfies ResolvedByokGeometryTarget
		}

		if (isByokLocalProvider(provider)) {
			const storedBaseUrl = (
				(yield* storage.getItem(getProviderBaseUrlStorageKey(provider))) ?? ""
			).trim()
			const resolvedBaseUrl = (yield* configService.getBaseUrl(provider)).trim()
			const hasConfiguredLocalEndpoint =
				apiKey.length > 0 ||
				storedBaseUrl.length > 0 ||
				(resolvedBaseUrl.length > 0 &&
					resolvedBaseUrl !== BYOK_PROVIDER_CATALOG[provider].defaultBaseUrl)
			if (!hasConfiguredLocalEndpoint) {
				continue
			}
			const customModels = yield* configService.getCustomModels(provider)
			return {
				provider,
				apiKey,
				model: resolveSelectableByokModel(provider, undefined, customModels),
				...(resolvedBaseUrl.length > 0 ? { baseUrl: resolvedBaseUrl } : {})
			} satisfies ResolvedByokGeometryTarget
		}
	}

	return null
})

const fallbackLocalGeometry = (
	trimmedPrompt: string,
	currentSpec: GeometryBlockSpec
): GeometryBlockSpec => generateLocalGeometryFromPrompt(trimmedPrompt, currentSpec) ?? currentSpec

export async function generateGeometryFromPrompt(
	prompt: string,
	currentSpec: GeometryBlockSpec,
	options?: GenerateGeometryFromPromptOptions
): Promise<GeometryBlockSpec> {
	const trimmed = prompt.trim()
	if (trimmed.length === 0) {
		return currentSpec
	}
	if (options?.signal?.aborted) {
		return fallbackLocalGeometry(trimmed, currentSpec)
	}

	const fallbackMode = resolveGeometryMode(currentSpec)
	const timeoutMs = options?.timeoutMs ?? DEFAULT_GEOMETRY_AI_TIMEOUT_MS

	const program = Effect.gen(function* () {
		let adapter = options?.adapter
		if (adapter === undefined) {
			const target = yield* resolveActiveByokGeometryTarget
			if (target === null) {
				return fallbackLocalGeometry(trimmed, currentSpec)
			}
			const byokService = yield* ByokProviderService
			adapter = byokService.createAdapter({
				provider: target.provider,
				apiKey: target.apiKey,
				model: target.model,
				...(target.baseUrl !== undefined ? { baseUrl: target.baseUrl } : {})
			})
		}

		const userMessage = buildGeometryUserPrompt(trimmed, currentSpec, fallbackMode)
		const chatResult = yield* Effect.tryPromise({
			try: (effectSignal) => {
				const abortController = new AbortController()
				const abortFromEffect = () => {
					abortController.abort(effectSignal.reason)
				}
				const abortFromCaller = () => {
					abortController.abort(options?.signal?.reason)
				}
				if (effectSignal.aborted) {
					abortFromEffect()
				} else {
					effectSignal.addEventListener("abort", abortFromEffect, { once: true })
				}
				if (options?.signal !== undefined) {
					if (options.signal.aborted) {
						abortFromCaller()
					} else {
						options.signal.addEventListener("abort", abortFromCaller, { once: true })
					}
				}
				return chat({
					adapter,
					stream: false,
					threadId: GEOMETRY_AI_THREAD_ID,
					abortController,
					systemPrompts: [GEOMETRY_AI_SYSTEM_PROMPT],
					messages: [
						{
							role: "user",
							content: userMessage
						}
					]
				}).finally(() => {
					effectSignal.removeEventListener("abort", abortFromEffect)
					options?.signal?.removeEventListener("abort", abortFromCaller)
				})
			},
			catch: (cause) => cause
		}).pipe(Effect.timeout(Duration.millis(timeoutMs)), Effect.result)

		if (Result.isFailure(chatResult)) {
			return fallbackLocalGeometry(trimmed, currentSpec)
		}

		const extracted = extractGeometrySpecFromAiResponse(chatResult.success.text, fallbackMode)
		if (extracted !== null) {
			return extracted
		}

		return fallbackLocalGeometry(trimmed, currentSpec)
	})

	if (options?.runtimeLayer !== undefined) {
		return Effect.runPromise(program.pipe(Effect.provide(options.runtimeLayer)))
	}
	return runAppEffect(program)
}
