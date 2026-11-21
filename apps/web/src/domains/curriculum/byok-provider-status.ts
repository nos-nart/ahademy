import type {
	ByokProviderFailure,
	ByokProviderProbeResult
} from "@ahademy/domain"
import type { I18nMessages } from "../../i18n"

export const formatByokProviderFailureMessage = (
	failure: ByokProviderFailure,
	model: string,
	byokMessages: I18nMessages["byok"]
): string => {
	switch (failure.class) {
		case "missing_api_key":
			return byokMessages.missingKeyError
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

export const formatConnectionProbeBadge = (
	probe: ByokProviderProbeResult,
	selectedModel: string,
	byokMessages: I18nMessages["byok"]
): {
	readonly label: string
	readonly variant: "default" | "secondary" | "outline" | "destructive"
} => {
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
		if (existingProbe.discoveredModels.includes(selectedSlug)) {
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
		const isAvailable = existingProbe.discoveredModels.includes(selectedSlug)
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
