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
