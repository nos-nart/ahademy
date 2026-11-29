import {
	BYOK_PROVIDER_CATALOG,
	type ByokProviderFailure,
	type ByokProviderKind,
	type ByokProviderProbeResult,
	doesByokProviderRequireApiKey,
	isByokLocalProvider,
	matchesDiscoveredModel,
	resolveByokProviderBaseUrl,
	type TutorFollowUpTurn
} from "@ahademy/domain"
import type { I18nMessages } from "../../i18n"

export const formatByokMissingKeyError = (
	provider: ByokProviderKind,
	byokMessages: I18nMessages["byok"]
): string =>
	byokMessages.missingKeyErrorFormat(BYOK_PROVIDER_CATALOG[provider].label)

export const formatByokProviderFailureMessage = (
	failure: ByokProviderFailure,
	provider: ByokProviderKind,
	model: string,
	byokMessages: I18nMessages["byok"]
): string => {
	switch (failure.class) {
		case "missing_api_key":
			return formatByokMissingKeyError(provider, byokMessages)
		case "invalid_api_key":
			return byokMessages.errorInvalidApiKey
		case "rate_limited":
			return byokMessages.errorRateLimited
		case "model_not_found":
			return byokMessages.errorModelNotFoundFormat(model)
		case "endpoint_blocked":
			return byokMessages.errorEndpointBlocked
		case "local_unreachable_or_cors":
			return byokMessages.errorLocalUnreachable
		case "context_overflow":
			return byokMessages.errorContextOverflow
		case "aborted":
			return ""
		case "provider_error":
			return failure.message
	}
}

export interface ConnectionProbeBadge {
	readonly label: string
	readonly variant: "default" | "secondary" | "outline" | "destructive"
}

export const formatConnectionProbeBadge = (
	probe: ByokProviderProbeResult,
	selectedModel: string,
	byokMessages: I18nMessages["byok"]
): ConnectionProbeBadge => {
	switch (probe.status) {
		case "ready":
			return {
				label: byokMessages.connectionReadyBadgeFormat(probe.latencyMs),
				variant: "secondary"
			}
		case "unauthenticated":
			return {
				label: byokMessages.connectionUnauthenticatedBadge,
				variant: "destructive"
			}
		case "rate_limited":
			return {
				label: byokMessages.connectionRateLimitedBadge,
				variant: "outline"
			}
		case "model_missing":
			return {
				label: byokMessages.connectionModelMissingBadgeFormat(selectedModel),
				variant: "outline"
			}
		case "unreachable":
			return {
				label: byokMessages.connectionUnreachableBadge,
				variant: "destructive"
			}
		case "invalid_endpoint":
			return {
				label: byokMessages.connectionInvalidEndpointBadge,
				variant: "destructive"
			}
		case "error":
			return {
				label: byokMessages.connectionErrorBadge,
				variant: "destructive"
			}
	}
}

/**
 * Reconciles a cached provider probe result after the user switches the selected model.
 * Never fabricates "ready" for unauthenticated, unreachable, rate-limited, invalid-endpoint, or errored providers.
 */
export const reconcileProbeAfterModelSelection = (
	existingProbe: ByokProviderProbeResult,
	selectedSlug: string
): ByokProviderProbeResult => {
	if (existingProbe.status === "model_missing") {
		if (
			matchesDiscoveredModel(
				existingProbe.provider,
				selectedSlug,
				existingProbe.discoveredModels
			)
		) {
			return {
				...existingProbe,
				status: "ready",
				selectedModelAvailable: true,
				failure: null
			}
		}
		return {
			...existingProbe,
			selectedModelAvailable: false
		}
	}
	if (existingProbe.status === "ready") {
		if (existingProbe.discoveredModels.length === 0) {
			return existingProbe
		}
		const isAvailable = matchesDiscoveredModel(
			existingProbe.provider,
			selectedSlug,
			existingProbe.discoveredModels
		)
		return isAvailable
			? {
					...existingProbe,
					selectedModelAvailable: true
				}
			: {
					...existingProbe,
					status: "model_missing",
					selectedModelAvailable: false
				}
	}
	return existingProbe
}

export type ActiveProviderSetupPromptKind =
	| "missing_api_key"
	| "local_not_connected"
	| "connection_failed"

export interface ActiveProviderQuickGuide {
	readonly slot: "tutor-free-gemini-guide" | "tutor-openrouter-free-guide"
	readonly title: string
	readonly steps: string
	readonly keyPortalUrl: string
	readonly keyPortalLabel: string
}

export interface ActiveProviderSetupPrompt {
	readonly kind: ActiveProviderSetupPromptKind
	readonly tone: "warning" | "error"
	readonly title: string
	readonly description: string
	readonly canTestInline: boolean
	readonly quickGuide?: ActiveProviderQuickGuide | undefined
}

const resolveProviderMissingKeyQuickGuide = (
	provider: ByokProviderKind,
	workspaceCopy: I18nMessages["tutorWorkspace"]
): ActiveProviderQuickGuide | undefined => {
	switch (provider) {
		case "gemini":
			return {
				slot: "tutor-free-gemini-guide",
				title: workspaceCopy.freeGeminiTitle,
				steps: workspaceCopy.freeGeminiSteps,
				keyPortalUrl: "https://aistudio.google.com/apikey",
				keyPortalLabel: "aistudio.google.com/apikey"
			}
		case "openrouter":
			return {
				slot: "tutor-openrouter-free-guide",
				title: workspaceCopy.freeOpenRouterTitle,
				steps: workspaceCopy.freeOpenRouterSteps,
				keyPortalUrl: "https://openrouter.ai/keys",
				keyPortalLabel: "openrouter.ai/keys"
			}
		case "openai":
		case "anthropic":
		case "ollama":
		case "lmstudio":
			return undefined
	}
}

export const resolveActiveProviderSetupPrompt = (input: {
	readonly provider: ByokProviderKind
	readonly selectedModel: string
	readonly hasKey: boolean
	readonly localBaseUrl?: string | undefined
	readonly probe: ByokProviderProbeResult | undefined
	readonly byokMessages: I18nMessages["byok"]
	readonly workspaceCopy: I18nMessages["tutorWorkspace"]
}): ActiveProviderSetupPrompt | null => {
	const catalog = BYOK_PROVIDER_CATALOG[input.provider]
	if (input.probe !== undefined && input.probe.status !== "ready") {
		const failureDescription =
			input.probe.failure !== null
				? formatByokProviderFailureMessage(
						input.probe.failure,
						input.provider,
						input.selectedModel,
						input.byokMessages
					)
				: formatConnectionProbeBadge(
						input.probe,
						input.selectedModel,
						input.byokMessages
					).label
		return {
			kind: "connection_failed",
			tone: "error",
			title: input.workspaceCopy.setupPromptFailedTitle,
			description:
				failureDescription.trim().length > 0
					? failureDescription
					: formatConnectionProbeBadge(
							input.probe,
							input.selectedModel,
							input.byokMessages
						).label,
			canTestInline: true
		}
	}
	if (doesByokProviderRequireApiKey(input.provider) && !input.hasKey) {
		const quickGuide = resolveProviderMissingKeyQuickGuide(
			input.provider,
			input.workspaceCopy
		)
		return {
			kind: "missing_api_key",
			tone: "warning",
			title: input.workspaceCopy.setupPromptMissingKeyTitle,
			description: input.workspaceCopy.setupPromptMissingKeyBodyFormat(
				catalog.label,
				input.selectedModel
			),
			canTestInline: false,
			quickGuide
		}
	}
	if (isByokLocalProvider(input.provider) && input.probe === undefined) {
		const endpoint = resolveByokProviderBaseUrl(
			input.provider,
			input.localBaseUrl
		)
		return {
			kind: "local_not_connected",
			tone: "warning",
			title: input.workspaceCopy.setupPromptLocalUnverifiedTitle,
			description: input.workspaceCopy.setupPromptLocalUnverifiedBodyFormat(
				catalog.label,
				input.selectedModel,
				endpoint
			),
			canTestInline: true
		}
	}
	return null
}

/**
 * Strips orphaned empty assistant streaming stubs (and their immediately preceding
 * unanswered user prompt) so interrupted or failed requests never leave frozen
 * "awaiting response" rows in hydrated or persisted threads.
 */
export const sanitizePersistedFollowUpMessages = (
	messages: ReadonlyArray<TutorFollowUpTurn>
): ReadonlyArray<TutorFollowUpTurn> => {
	if (messages.length === 0) {
		return messages
	}
	const sanitized: Array<TutorFollowUpTurn> = []
	for (const msg of messages) {
		if (msg.role === "assistant" && msg.content.trim().length === 0) {
			const previous = sanitized[sanitized.length - 1]
			if (previous !== undefined && previous.role === "user") {
				sanitized.pop()
			}
			continue
		}
		sanitized.push(msg)
	}
	return sanitized
}

/**
 * Selects the initial active thread for `/tutor` (`mode === "page"`) or the slide-over
 * drawer (`mode === "drawer"`). In drawer mode without an explicit question handoff,
 * always starts on a fresh blank draft instead of resurrecting an unrelated persisted thread.
 */
export const resolveInitialActiveQueueItemId = (
	queue: ReadonlyArray<{ readonly queueItemId: string }>,
	persistedActiveId: string | undefined,
	preferredId: string | null,
	mode: "drawer" | "page" = "page"
): string | null => {
	if (
		preferredId !== null &&
		queue.some((item) => item.queueItemId === preferredId)
	) {
		return preferredId
	}
	if (
		mode === "page" &&
		persistedActiveId !== undefined &&
		queue.some((item) => item.queueItemId === persistedActiveId)
	) {
		return persistedActiveId
	}
	return null
}
