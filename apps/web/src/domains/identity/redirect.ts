export function sanitizeInternalRedirectPath(raw: unknown): string {
	if (typeof raw !== "string") {
		return "/"
	}
	const trimmed = raw.trim()
	if (
		trimmed.length === 0 ||
		!/^\/(?!\/)/.test(trimmed) ||
		trimmed.includes("\\")
	) {
		return "/"
	}
	for (let idx = 0; idx < trimmed.length; idx += 1) {
		const code = trimmed.charCodeAt(idx)
		if (code <= 31 || code === 127) {
			return "/"
		}
	}
	return trimmed
}

const stripLocaleAndTrailingSlash = (pathname: string): string => {
	const withoutLocale = pathname.replace(/^\/(?:en|vi)(?=\/|$)/, "")
	const normalized = withoutLocale.length === 0 ? "/" : withoutLocale
	return normalized.length > 1 ? normalized.replace(/\/+$/, "") : normalized
}

const stripAuthShellPrefix = (path: string, depth = 0): string => {
	if (depth > 5) {
		return "/"
	}
	const rawPathname = path.split("?")[0]?.split("#")[0] ?? path
	const pathnameOnly = stripLocaleAndTrailingSlash(rawPathname)
	if (
		pathnameOnly === "/login" ||
		pathnameOnly === "/onboarding" ||
		pathnameOnly === "/api/auth" ||
		pathnameOnly.startsWith("/api/auth/")
	) {
		const queryStart = path.indexOf("?")
		if (pathnameOnly === "/onboarding" && queryStart !== -1) {
			const params = new URLSearchParams(path.slice(queryStart + 1))
			const nested = params.get("redirect")
			if (nested !== null) {
				const cleanNested = sanitizeInternalRedirectPath(nested)
				if (cleanNested !== path) {
					return stripAuthShellPrefix(cleanNested, depth + 1)
				}
			}
		}
		return "/"
	}
	return path
}

export function sanitizePostAuthRedirectPath(raw: unknown): string {
	return stripAuthShellPrefix(sanitizeInternalRedirectPath(raw))
}

export function buildOnboardingRedirectPath(
	redirectTarget?: string | undefined
): string {
	const cleanTarget = sanitizePostAuthRedirectPath(redirectTarget)
	return cleanTarget !== "/"
		? `/onboarding?redirect=${encodeURIComponent(cleanTarget)}`
		: "/onboarding"
}
