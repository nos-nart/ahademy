import { Schema } from "effect"

const isValidInternalRedirectString = (value: string): boolean => {
	if (
		value.length === 0 ||
		!/^\/(?!\/)/.test(value) ||
		value.includes("\\")
	) {
		return false
	}
	for (let idx = 0; idx < value.length; idx += 1) {
		const code = value.charCodeAt(idx)
		if (code <= 31 || code === 127) {
			return false
		}
	}
	return true
}

export const InternalRedirectPath = Schema.String.check(
	Schema.makeFilter(
		(value) =>
			isValidInternalRedirectString(value) ||
			"InternalRedirectPath must be a single-slash internal path without backslashes or control characters."
	)
).pipe(Schema.brand("InternalRedirectPath"))
export type InternalRedirectPath = typeof InternalRedirectPath.Type

const ROOT_INTERNAL_REDIRECT_PATH: InternalRedirectPath =
	InternalRedirectPath.make("/")

const INTERNAL_URL_BASE = "https://ahademy.invalid"

const decodePathnameSafely = (pathname: string): string => {
	try {
		return decodeURIComponent(pathname)
	} catch {
		return pathname
	}
}

export function sanitizeInternalRedirectPath(raw: unknown): InternalRedirectPath {
	if (typeof raw !== "string") {
		return ROOT_INTERNAL_REDIRECT_PATH
	}
	const trimmed = raw.trim()
	if (!isValidInternalRedirectString(trimmed)) {
		return ROOT_INTERNAL_REDIRECT_PATH
	}
	const resolved = URL.parse(trimmed, INTERNAL_URL_BASE)
	if (
		resolved === null ||
		resolved.origin !== INTERNAL_URL_BASE ||
		resolved.pathname.startsWith("//")
	) {
		return ROOT_INTERNAL_REDIRECT_PATH
	}
	const collapsedPathname = resolved.pathname.replace(/\/{2,}/g, "/")
	const canonical = `${collapsedPathname}${resolved.search}${resolved.hash}`
	if (!isValidInternalRedirectString(canonical)) {
		return ROOT_INTERNAL_REDIRECT_PATH
	}
	return InternalRedirectPath.make(canonical)
}

const stripLocaleAndTrailingSlash = (pathname: string): string => {
	const decoded = decodePathnameSafely(pathname).replace(/\/{2,}/g, "/")
	const withoutLocale = decoded.replace(/^(?:\/(?:en|vi))+(?=\/|$)/i, "")
	const normalized = withoutLocale.length === 0 ? "/" : withoutLocale
	return normalized.length > 1 ? normalized.replace(/\/+$/, "") : normalized
}

const stripAuthShellPrefix = (
	path: InternalRedirectPath,
	depth = 0
): InternalRedirectPath => {
	if (depth > 5) {
		return ROOT_INTERNAL_REDIRECT_PATH
	}
	const hashStart = path.indexOf("#")
	const pathWithoutHash = hashStart === -1 ? path : path.slice(0, hashStart)
	const queryStart = pathWithoutHash.indexOf("?")
	const rawPathname =
		queryStart === -1 ? pathWithoutHash : pathWithoutHash.slice(0, queryStart)
	const pathnameOnly = stripLocaleAndTrailingSlash(rawPathname).toLowerCase()
	if (
		pathnameOnly === "/login" ||
		pathnameOnly === "/onboarding" ||
		pathnameOnly === "/api/auth" ||
		pathnameOnly.startsWith("/api/auth/")
	) {
		if (pathnameOnly === "/onboarding" && queryStart !== -1) {
			const params = new URLSearchParams(
				pathWithoutHash.slice(queryStart + 1)
			)
			const nested = params.get("redirect")
			if (nested !== null) {
				const cleanNested = sanitizeInternalRedirectPath(nested)
				if (cleanNested !== path) {
					return stripAuthShellPrefix(cleanNested, depth + 1)
				}
			}
		}
		return ROOT_INTERNAL_REDIRECT_PATH
	}
	return path
}

export function sanitizePostAuthRedirectPath(raw: unknown): InternalRedirectPath {
	return stripAuthShellPrefix(sanitizeInternalRedirectPath(raw))
}

export function buildOnboardingRedirectPath(
	redirectTarget?: string | undefined
): InternalRedirectPath {
	const cleanTarget = sanitizePostAuthRedirectPath(redirectTarget)
	return cleanTarget !== ROOT_INTERNAL_REDIRECT_PATH
		? InternalRedirectPath.make(
				`/onboarding?redirect=${encodeURIComponent(cleanTarget)}`
			)
		: InternalRedirectPath.make("/onboarding")
}
