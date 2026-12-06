import { defineComarkPlugin } from "comark"
import { detectTikzFenceKind, promoteStandaloneTexBlocks } from "./standalone-tex"
import type { ComarkTikzKind } from "./types"

export interface ComarkTikzPluginConfig {
	/** Custom AST element tag emitted for matching fences (default: `"tikz-diagram"`). */
	readonly tagName?: string | undefined
	/** Fence language identifiers handled by the plugin. */
	readonly languages?: ReadonlyArray<string> | undefined
	/** Automatically wrap standalone `\begin{circuitikz}`, `\chemfig`, and `tikz-3dplot` TeX blocks (default: `true`). */
	readonly promoteStandalone?: boolean | undefined
}

const DEFAULT_FENCE_LANGUAGES: ReadonlyArray<string> = [
	"tikz",
	"tikzpicture",
	"tikz-3dplot",
	"circuitikz",
	"chemfig"
]

const extractCaptionFromInfo = (infoRest: string): string | undefined => {
	const match = /\bcaption\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(infoRest)
	if (match === null) return undefined
	return match[1] ?? match[2] ?? match[3]
}

const resolveTokenKind = (
	language: string,
	content: string,
	allowedSet: ReadonlySet<string>
): ComarkTikzKind | null => {
	if (!allowedSet.has(language)) return null
	return detectTikzFenceKind(language, content)
}

/**
 * Comark plugin that turns `tikz`, `tikz-3dplot`, `circuitikz`, and `chemfig` fences
 * (and optionally standalone TeX blocks) into `<tikz-diagram kind="..." content="..." />` AST nodes.
 */
interface MarkdownItCoreToken {
	type: string
	tag: string
	info: string
	content: string
	attrSet: (name: string, value: string) => void
}

interface MarkdownItCoreState {
	readonly tokens: ReadonlyArray<MarkdownItCoreToken>
}

interface MarkdownItCoreInstance {
	readonly core: {
		readonly ruler: {
			readonly after: (
				afterName: string,
				ruleName: string,
				fn: (state: MarkdownItCoreState) => void
			) => void
		}
	}
}

export const comarkTikz = defineComarkPlugin<ComarkTikzPluginConfig | undefined>(
	(config = {}) => {
		const tagName = config.tagName ?? "tikz-diagram"
		const allowedSet = new Set(
			(config.languages ?? DEFAULT_FENCE_LANGUAGES).map((l) => l.trim().toLowerCase())
		)
		const promoteStandalone = config.promoteStandalone !== false

		return {
			name: "comark-tikz",
			...(promoteStandalone
				? {
						pre(state) {
							state.markdown = promoteStandaloneTexBlocks(state.markdown)
						}
					}
				: {}),
			markdownItPlugins: [
				(md: MarkdownItCoreInstance) => {
					md.core.ruler.after("block", "comark-tikz", (state: MarkdownItCoreState) => {
						for (const token of state.tokens) {
							if (token.type !== "fence") continue
							const rawInfo = token.info.trim()
							if (rawInfo.length === 0) continue
							const firstSpace = rawInfo.search(/\s/)
							const lang = (firstSpace === -1 ? rawInfo : rawInfo.slice(0, firstSpace)).toLowerCase()
							const infoRest = firstSpace === -1 ? "" : rawInfo.slice(firstSpace + 1).trim()
							const resolvedKind = resolveTokenKind(lang, token.content, allowedSet)
							if (resolvedKind === null) continue

							token.type = tagName
							token.tag = tagName
							token.attrSet("kind", resolvedKind)
							token.attrSet("content", token.content.trim())
							const caption = extractCaptionFromInfo(infoRest)
							if (caption !== undefined && caption.length > 0) {
								token.attrSet("caption", caption)
							}
						}
					})
				}
			]
		}
	}
)
