import redact, {
	type RedactFeatures,
	type RedactOptions
} from "@tanstack/redact/vite"

export type AhademyRedactFeatureMatrix = Readonly<Required<RedactFeatures>>

export const AHADEMY_REDACT_FEATURE_MATRIX = {
	activity: false,
	fragmentRefs: false,
	viewTransitions: false,
	portal: true,
	context: true,
	suspense: true,
	memo: true,
	forwardRef: true,
	lazy: true,
	classComponents: true,
	hydration: false
} as const satisfies AhademyRedactFeatureMatrix

export const AHADEMY_REDACT_OPTIONS = {
	preset: "full",
	features: AHADEMY_REDACT_FEATURE_MATRIX,
	environments: ["client", "ssr"]
} as const satisfies RedactOptions

// Vitest externalizes node_modules packages in the node environment unless inlined,
// which would cause externalized React consumers to load native react@19.3.1
// alongside @tanstack/redact/server during renderToStaticMarkup runs.
// Matching `/_react@/` covers every pnpm virtual-store package with a react peer dependency.
export const AHADEMY_REDACT_VITEST_INLINE_DEPS: ReadonlyArray<RegExp> = [
	/_react@/,
	/(@base-ui|@comark\/react|@effect\/atom-react|@floating-ui|@hookform|@radix-ui|@tanstack\/react-|@testing-library\/react|@typeonce\/effect-machine-react|cmdk|embla-carousel-react|lucide-react|react-day-picker|react-hook-form|react-remove-scroll|react-resizable-panels|react-style-singleton|use-callback-ref|use-sidecar|use-sync-external-store)/
]

const REDACT_SHARED_INTERNALS_SYMBOL = Symbol.for(
	"@tanstack/redact.ReactSharedInternals"
)

interface RedactNamespaceCandidate {
	readonly useState?: unknown
	readonly ReactSharedInternals?: unknown
}

interface RedactGlobalHost extends Pick<typeof globalThis, "Object"> {
	readonly [REDACT_SHARED_INTERNALS_SYMBOL]?: unknown
}

export function isRedactRuntimeActive(
	reactNamespace: RedactNamespaceCandidate
): boolean {
	const globalHost: RedactGlobalHost = globalThis
	const globalInternals = globalHost[REDACT_SHARED_INTERNALS_SYMBOL]
	const moduleInternals = reactNamespace.ReactSharedInternals
	return (
		typeof globalInternals === "object" &&
		globalInternals !== null &&
		moduleInternals === globalInternals
	)
}

export function resolveAhademyRedactOptions(
	overrides?: RedactOptions
): RedactOptions {
	if (!overrides) {
		return AHADEMY_REDACT_OPTIONS
	}
	const usesNanoPreset = overrides.preset === "nano"
	const mergedFeatures = usesNanoPreset
		? overrides.features
		: {
				...AHADEMY_REDACT_FEATURE_MATRIX,
				...overrides.features
			}
	return {
		...AHADEMY_REDACT_OPTIONS,
		...overrides,
		...(mergedFeatures !== undefined ? { features: mergedFeatures } : {})
	}
}

export function transformRedactServerEscapeSource(
	code: string,
	id: string
): string | null {
	const cleanId = id.split("?")[0]?.replaceAll("\\", "/") ?? ""
	if (
		!cleanId.includes("/@tanstack/redact/") ||
		!cleanId.endsWith("/server/escape.js")
	) {
		return null
	}
	const patched = code
		.replace(
			'char === "&" ? "&amp;" : char === "<" ? "&lt;" : char === ">" ? "&gt;" : "&quot;"',
			'char === "&" ? "&amp;" : char === "<" ? "&lt;" : char === ">" ? "&gt;" : char === "\\x27" ? "&#x27;" : "&quot;"'
		)
		.replaceAll('/[&"<>]/', '/[&"<>\\x27]/')
		.replaceAll("/[&<>]/", "/[&<>\\x27]/")
	if (!patched.includes("&#x27;")) {
		throw new Error(
			`Failed to patch @tanstack/redact server escape module (${id}) for &#x27; entity parity.`
		)
	}
	return patched
}

export function transformRedactSvgAttributesSource(
	code: string,
	id: string
): string | null {
	const cleanId = id.split("?")[0]?.replaceAll("\\", "/") ?? ""
	if (
		!cleanId.includes("/@tanstack/redact/") ||
		!cleanId.endsWith("/core/attributes.js")
	) {
		return null
	}
	const patched = code.replace(
		"/^(clip|fill|stroke)/",
		"/^(clip(?!PathUnits\\b)|fill|stroke|stop|font|text(?!Length\\b)|dominant|alignment|baseline|letter|word|marker(?:Start|Mid|End)\\b|paint|shape|vector|pointer|color|flood|lighting|image|unicode|writing|overline|underline|strikethrough|glyph(?!Ref\\b)|horiz|vert|rendering|units|cap|xHeight)/"
	)
	if (!patched.includes("stop|font|text")) {
		throw new Error(
			`Failed to patch @tanstack/redact SVG attribute module (${id}) for SVG presentation attribute parity.`
		)
	}
	return patched
}

function redactVitestAndSsrParityPlugin() {
	return {
		// Suffix -v4 busts stale .vitest-cache entries and forces lucide-react ESM resolution ahead of vitest-resolver.
		name: "ahademy:redact-vitest-and-ssr-parity-v4",
		config(userConfig: { readonly test?: unknown }) {
			const ssrMainFields = ["module", "jsnext:main", "jsnext", "main"]
			return {
				resolve: {
					alias: [
						{
							find: /^lucide-react(\/icons)?$/,
							replacement: "lucide-react/dist/esm/lucide-react.mjs"
						}
					]
				},
				...(userConfig.test !== undefined
					? {
							environments: {
								client: {
									resolve: {
										mainFields: [
											"browser",
											"module",
											"jsnext:main",
											"jsnext",
											"main"
										]
									}
								},
								ssr: {
									resolve: {
										mainFields: ssrMainFields
									}
								}
							}
						}
					: {}),
				ssr: {
					noExternal: [...AHADEMY_REDACT_VITEST_INLINE_DEPS],
					resolve: {
						mainFields: ssrMainFields
					}
				}
			}
		},
		transform(code: string, id: string) {
			return (
				transformRedactServerEscapeSource(code, id) ??
				transformRedactSvgAttributesSource(code, id)
			)
		}
	}
}

export function ahademyRedactPlugins(overrides?: RedactOptions) {
	return [
		...redact(resolveAhademyRedactOptions(overrides)),
		redactVitestAndSsrParityPlugin()
	]
}
