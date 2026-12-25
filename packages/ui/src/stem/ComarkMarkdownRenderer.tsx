import { comarkTikz } from "@ahademy/comark-tikz/plugin"
import { TikzDiagram } from "@ahademy/comark-tikz/react"
import {
	buildFallbackLinkPreviewMetadata,
	type LinkPreviewMetadata,
	STEM_FENCE_LANGUAGES as DOMAIN_STEM_FENCE_LANGUAGES,
	validatePublicLinkPreviewUrl
} from "@ahademy/domain"
import { MarkdownDocument } from "@comark/react"
import {
	createMarkdownParser,
	defineComarkPlugin,
	type MarkdownDocument as ComarkDocument
} from "comark"
import { parseFrontmatter } from "comark/plugins/frontmatter"
import alert from "comark/plugins/alert"
import attributes from "comark/plugins/attributes"
import components from "comark/plugins/components"
import html from "comark/plugins/html"
import linkify from "comark/plugins/linkify"
import math from "@comark/plugin-katex"
import taskList from "comark/plugins/task-list"
import toc, { type Toc, type TocLink } from "comark/plugins/toc"
import { Clock } from "lucide-react"
import {
	Children,
	type ComponentPropsWithoutRef,
	createContext,
	isValidElement,
	memo,
	type ReactNode,
	useContext,
	useMemo
} from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs"
import { cn } from "../lib/utils"
import { highlightCodeTokens } from "./code-highlight"
import { LinkPreviewCard } from "./LinkPreviewCard"
import { makeKeyTracker } from "./StemExtendedBlockRenderers"
import {
	MemoizedStemFenceBlock,
	renderFormattedLatexNodes,
	sanitizeStemMarkdownUrl
} from "./StemMarkdownRenderer"
import { defaultStemRenderCache, type StemRenderCache } from "./stem-lru-cache"
import { promoteStandaloneTexStemBlocks } from "./stem-math-tokens"

export type { Toc as ComarkToc, TocLink as ComarkTocLink }

export interface ComarkReadingTime {
	readonly words: number
	readonly minutes: number
	readonly mathCount: number
}

export interface ComarkArticleMeta {
	readonly doc: ComarkDocument
	readonly toc: Toc
	readonly readingTime: ComarkReadingTime
}

const STEM_FENCE_LANGUAGES: ReadonlySet<string> = new Set(DOMAIN_STEM_FENCE_LANGUAGES)

const comarkDocCache = new Map<string, ComarkDocument>()
const alertPlugin = alert()
const tocPlugin = toc({ depth: 3, searchDepth: 3 })

function countAstWordsAndMath(node: unknown): {
	words: number
	mathCount: number
} {
	if (typeof node === "string") {
		const trimmed = node.trim()
		if (trimmed.length === 0) {
			return { words: 0, mathCount: 0 }
		}
		return {
			words: trimmed.split(/\s+/).length,
			mathCount: 0
		}
	}
	if (!Array.isArray(node) || node.length === 0) {
		return { words: 0, mathCount: 0 }
	}
	const tag = node[0]
	if (tag === "math") {
		return { words: 2, mathCount: 1 }
	}
	const children =
		node.length >= 2 && typeof node[1] === "object" && node[1] !== null && !Array.isArray(node[1])
			? node.slice(2)
			: node.slice(1)
	let words = 0
	let mathCount = 0
	for (const child of children) {
		const childStats = countAstWordsAndMath(child)
		words += childStats.words
		mathCount += childStats.mathCount
	}
	return { words, mathCount }
}

export const readingTimePlugin = defineComarkPlugin(() => ({
	name: "ahademy-reading-time",
	post(state) {
		if (state.tree === null) {
			return
		}
		let totalWords = 0
		let totalMath = 0
		for (const node of state.tree.nodes) {
			const stats = countAstWordsAndMath(node)
			totalWords += stats.words
			totalMath += stats.mathCount
		}
		const normalizedWords = Math.max(1, totalWords)
		const minutes = Math.max(1, Math.ceil((normalizedWords + totalMath * 4) / 160))
		const readingTime: ComarkReadingTime = {
			words: normalizedWords,
			minutes,
			mathCount: totalMath
		}
		;(state.tree.meta as Record<string, unknown>)["readingTime"] = readingTime
	}
}))

const readingTimePluginInstance = readingTimePlugin()

interface MarkdownItInlineState {
	readonly src: string
	pos: number
	readonly posMax: number
	push: (
		type: string,
		tag: string,
		nesting: number
	) => {
		content: string
		markup: string
		meta?: Record<string, unknown>
	}
}

function isEscapedAt(text: string, index: number): boolean {
	let backslashes = 0
	for (let i = index - 1; i >= 0 && text.charCodeAt(i) === 0x5c; i -= 1) {
		backslashes += 1
	}
	return backslashes % 2 === 1
}

function stemDigitMathInlineRule(state: MarkdownItInlineState, silent: boolean): boolean {
	const start = state.pos
	const max = state.posMax
	if (state.src.charCodeAt(start) !== 0x24) {
		return false
	}
	if (start + 1 < max && state.src.charCodeAt(start + 1) === 0x24) {
		return false
	}
	let pos = start + 1
	let foundClose = false
	while (pos < max) {
		const char = state.src.charCodeAt(pos)
		if (char === 0x0a) {
			return false
		}
		if (char === 0x24) {
			const hasContent = pos > start + 1
			const notEscaped = pos === start + 1 || !isEscapedAt(state.src, pos)
			const notPrecededByDollar = pos === start + 1 || state.src.charCodeAt(pos - 1) !== 0x24
			const notFollowedByDollar = pos + 1 >= max || state.src.charCodeAt(pos + 1) !== 0x24
			if (hasContent && notEscaped && notPrecededByDollar && notFollowedByDollar) {
				foundClose = true
				break
			}
		}
		pos++
	}
	if (!foundClose) {
		return false
	}
	const content = state.src.slice(start + 1, pos)
	if (!/^\d/.test(content)) {
		return false
	}
	if (content.startsWith(" ") || content.endsWith(" ")) {
		return false
	}
	if (!silent) {
		const token = state.push("math_inline", "math", 0)
		token.content = content
		token.markup = "$"
	}
	state.pos = pos + 1
	return true
}

export const stemDigitMathPlugin = defineComarkPlugin(() => ({
	name: "ahademy-stem-digit-math",
	markdownItPlugins: [
		(md: {
			readonly inline: {
				readonly ruler: {
					readonly before: (
						beforeName: string,
						ruleName: string,
						fn: (state: MarkdownItInlineState, silent: boolean) => boolean
					) => void
				}
			}
		}) => {
			md.inline.ruler.before("escape", "ahademy_stem_digit_math", stemDigitMathInlineRule)
		}
	]
}))

const ALLOWED_COMARK_TAGS: ReadonlySet<string> = new Set([
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"p",
	"div",
	"span",
	"br",
	"hr",
	"strong",
	"b",
	"em",
	"i",
	"u",
	"s",
	"del",
	"ins",
	"mark",
	"small",
	"sub",
	"sup",
	"abbr",
	"kbd",
	"q",
	"cite",
	"code",
	"pre",
	"blockquote",
	"ul",
	"ol",
	"li",
	"dl",
	"dt",
	"dd",
	"table",
	"thead",
	"tbody",
	"tfoot",
	"tr",
	"th",
	"td",
	"caption",
	"colgroup",
	"col",
	"a",
	"img",
	"figure",
	"figcaption",
	"details",
	"summary",
	"section",
	"article",
	"aside",
	"header",
	"footer",
	"nav",
	"input",
	"math",
	"tip",
	"note",
	"important",
	"warning",
	"caution",
	"problem-type-tabs",
	"problem-type-tab",
	"spoiler",
	"method-compare",
	"method-tab",
	"step-walkthrough",
	"step",
	"trap-alert",
	"casio-steps",
	"prerequisite-chip",
	"exam-question-ref",
	"link-preview",
	"tikz-diagram"
])

const ALLOWED_COMARK_GLOBAL_PROPS: ReadonlySet<string> = new Set([
	"id",
	"class",
	"classname",
	"title",
	"dir",
	"lang"
])

const ALLOWED_COMARK_PROPS_BY_TAG: Readonly<Record<string, ReadonlySet<string>>> = {
	a: new Set(["href"]),
	img: new Set(["src", "alt", "width", "height"]),
	blockquote: new Set(["as", "cite"]),
	q: new Set(["cite"]),
	input: new Set(["type", "checked", "disabled"]),
	ol: new Set(["start", "reversed"]),
	li: new Set(["value"]),
	td: new Set(["colspan", "rowspan", "align", "scope"]),
	th: new Set(["colspan", "rowspan", "align", "scope"]),
	col: new Set(["span"]),
	colgroup: new Set(["span"]),
	details: new Set(["open"]),
	pre: new Set(["language", "filename", "highlights", "meta", "code"]),
	code: new Set(["language", "filename", "highlights", "meta", "code"]),
	math: new Set(["content", "display", "inline"]),
	"problem-type-tab": new Set(["title", "label", "badge"]),
	"method-tab": new Set(["title", "label", "badge"]),
	spoiler: new Set(["title", "label", "summary"]),
	step: new Set(["number", "n", "title", "label"]),
	"trap-alert": new Set(["title", "when", "label"]),
	"casio-steps": new Set(["model", "title", "label"]),
	"prerequisite-chip": new Set(["title", "label", "grade", "conceptid"]),
	"exam-question-ref": new Set(["source", "label", "year", "question"]),
	"tikz-diagram": new Set(["kind", "content", "caption"]),
	"link-preview": new Set([
		"url",
		"title",
		"description",
		"site",
		"siteName",
		"sitename",
		"image",
		"imageUrl",
		"imageurl",
		"favicon",
		"faviconUrl",
		"faviconurl"
	])
}

const VIEWPORT_HIJACK_CLASS_TOKEN_REGEX =
	/^(?:.*:)?!?(?:fixed|sticky|absolute|\[position:_*(?:fixed|sticky|absolute)_*\]|-?inset-(?:\[[^\]]+\]|[^\s]+)|z-(?:50|\[[^\]]+\])|\[z-index:[^\]]+\])!?$/i

function sanitizeComarkClassValue(rawValue: unknown): string | null {
	const rawTokens =
		typeof rawValue === "string"
			? rawValue.split(/\s+/)
			: Array.isArray(rawValue)
				? rawValue.flatMap((entry) => (typeof entry === "string" ? entry.split(/\s+/) : []))
				: []
	const safeTokens = rawTokens.filter(
		(token) => token.length > 0 && !VIEWPORT_HIJACK_CLASS_TOKEN_REGEX.test(token)
	)
	return safeTokens.length > 0 ? safeTokens.join(" ") : null
}

const ALLOWED_COMARK_ALERT_AS_TYPES = new Set(["tip", "note", "important", "warning", "caution"])

const DOM_CLOBBERING_IDS = new Set([
	"__proto__",
	"constructor",
	"prototype",
	"location",
	"document",
	"window",
	"top",
	"parent",
	"frames",
	"cookie"
])

function normalizeComarkAttributeName(rawName: string): string {
	return rawName
		.toLowerCase()
		.replace(/^(?:v-bind:|[:.^])+/, "")
		.replace(/^(?:@|v-on:)/, "on")
		.replace(/[:_-]/g, "")
}

function sanitizeComarkAstNode(node: unknown): unknown | null {
	if (typeof node === "string") {
		return node
	}
	if (!Array.isArray(node) || node.length === 0) {
		return null
	}
	const rawTag = node[0]
	if (typeof rawTag !== "string") {
		return null
	}
	const lowerTag = rawTag.trim().toLowerCase()
	if (lowerTag.length === 0 || !ALLOWED_COMARK_TAGS.has(lowerTag)) {
		return null
	}
	if (lowerTag === "input") {
		const candidateProps =
			node.length >= 2 && typeof node[1] === "object" && node[1] !== null && !Array.isArray(node[1])
				? (node[1] as Record<string, unknown>)
				: null
		if (candidateProps === null) {
			return null
		}
		const typeEntries = Object.entries(candidateProps).filter(
			([k]) => normalizeComarkAttributeName(k) === "type"
		)
		if (
			typeEntries.length === 0 ||
			typeEntries.some(([, v]) => typeof v !== "string" || v.trim().toLowerCase() !== "checkbox")
		) {
			return null
		}
	}

	const hasPropsObject =
		node.length >= 2 && typeof node[1] === "object" && node[1] !== null && !Array.isArray(node[1])
	const rawProps = hasPropsObject ? (node[1] as Record<string, unknown>) : {}
	const rawChildren = hasPropsObject ? node.slice(2) : node.slice(1)
	const allowedTagProps = ALLOWED_COMARK_PROPS_BY_TAG[lowerTag]

	const safeProps: Record<string, unknown> = {}
	for (const [propKey, propValue] of Object.entries(rawProps)) {
		const trimmedPropKey = propKey.trim()
		const lowerTrimmedPropKey = trimmedPropKey.toLowerCase()
		if (
			propKey === "$" ||
			trimmedPropKey.length === 0 ||
			trimmedPropKey.startsWith(":") ||
			trimmedPropKey.startsWith(".") ||
			trimmedPropKey.startsWith("^") ||
			trimmedPropKey.startsWith("@") ||
			lowerTrimmedPropKey.startsWith("v-bind:") ||
			lowerTrimmedPropKey.startsWith("v-on:")
		) {
			continue
		}
		const normalized = normalizeComarkAttributeName(propKey)
		if (
			normalized === "children" ||
			normalized === "ping" ||
			normalized.startsWith("on") ||
			normalized.endsWith("html") ||
			(!ALLOWED_COMARK_GLOBAL_PROPS.has(normalized) && !allowedTagProps?.has(normalized))
		) {
			continue
		}
		if (normalized === "class" || normalized === "classname") {
			const cleanedClass = sanitizeComarkClassValue(propValue)
			if (cleanedClass !== null) {
				safeProps[propKey] = cleanedClass
			}
			continue
		}
		if (normalized === "as") {
			if (
				lowerTag === "blockquote" &&
				typeof propValue === "string" &&
				ALLOWED_COMARK_ALERT_AS_TYPES.has(propValue)
			) {
				safeProps[propKey] = propValue
			}
			continue
		}
		if (normalized === "id") {
			if (
				typeof propValue === "string" &&
				propValue.trim().length > 0 &&
				!DOM_CLOBBERING_IDS.has(propValue.trim().toLowerCase())
			) {
				safeProps[propKey] = propValue.trim()
			}
			continue
		}
		if (normalized === "href" || normalized === "cite") {
			if (typeof propValue !== "string") {
				continue
			}
			const safeHref = sanitizeStemMarkdownUrl(propValue, "link")
			if (safeHref !== null) {
				safeProps[normalized] = safeHref
			}
			continue
		}
		if (normalized === "src") {
			if (typeof propValue !== "string") {
				continue
			}
			const safeSrc = sanitizeStemMarkdownUrl(propValue, "image")
			if (safeSrc !== null) {
				safeProps[normalized] = safeSrc
			}
			continue
		}
		if (lowerTag === "link-preview") {
			if (normalized === "url") {
				if (typeof propValue === "string") {
					const check = validatePublicLinkPreviewUrl(propValue)
					if (check.ok) {
						safeProps["url"] = check.url
					}
				}
				continue
			}
			if (
				normalized === "image" ||
				normalized === "imageurl" ||
				normalized === "favicon" ||
				normalized === "faviconurl"
			) {
				if (typeof propValue === "string") {
					const check = validatePublicLinkPreviewUrl(propValue)
					if (check.ok) {
						const targetKey = normalized.startsWith("image") ? "image" : "favicon"
						if (safeProps[targetKey] === undefined) {
							safeProps[targetKey] = check.url
						}
					}
				}
				continue
			}
		}
		if (normalized === "type" && lowerTag === "input") {
			continue
		}
		safeProps[propKey] = propValue
	}

	if (lowerTag === "link-preview" && typeof safeProps["url"] !== "string") {
		return null
	}
	if (lowerTag === "img" && typeof safeProps["src"] !== "string") {
		return null
	}
	if (lowerTag === "a") {
		safeProps["rel"] = "noopener noreferrer"
		if (typeof safeProps["href"] === "string" && safeProps["href"].startsWith("https://")) {
			safeProps["target"] = "_blank"
		}
	}
	if (lowerTag === "input") {
		safeProps["type"] = "checkbox"
		safeProps["disabled"] = true
	}

	const safeChildren: Array<unknown> = []
	for (const child of rawChildren) {
		const sanitizedChild = sanitizeComarkAstNode(child)
		if (sanitizedChild !== null) {
			safeChildren.push(sanitizedChild)
		}
	}

	return [lowerTag, safeProps, ...safeChildren]
}

export function sanitizeComarkDocumentSync(doc: ComarkDocument): ComarkDocument {
	const sanitizedNodes: ComarkDocument["nodes"] = []
	for (const node of doc.nodes) {
		const cleaned = sanitizeComarkAstNode(node)
		if (cleaned !== null) {
			sanitizedNodes.push(cleaned as ComarkDocument["nodes"][number])
		}
	}
	doc.nodes = sanitizedNodes
	return doc
}

const linkifyPluginInstance = linkify()
const htmlPluginInstance = html()
const taskListPluginInstance = taskList()
const componentsPluginInstance = components()
const attributesPluginInstance = attributes()
const stemDigitMathPluginInstance = stemDigitMathPlugin()
const mathPluginInstance = math({ brackets: true })
const comarkTikzPluginInstance = comarkTikz({ promoteStandalone: false })

export function parseComarkMarkdownSync(
	markdown: string,
	options?: { readonly skipTexPromotion?: boolean | undefined }
): ComarkDocument {
	const cacheKey = `${options?.skipTexPromotion ? "1" : "0"}:${markdown}`
	const cached = comarkDocCache.get(cacheKey)
	if (cached !== undefined) {
		comarkDocCache.delete(cacheKey)
		comarkDocCache.set(cacheKey, cached)
		return cached
	}

	let content = markdown
	let data: Record<string, unknown> = {}
	try {
		const parsed = parseFrontmatter(markdown)
		content = typeof parsed.content === "string" ? parsed.content : markdown
		data =
			parsed.data !== null && typeof parsed.data === "object" && !Array.isArray(parsed.data)
				? (parsed.data as Record<string, unknown>)
				: {}
	} catch {
		content = markdown
		data = {}
	}
	if (options?.skipTexPromotion !== true) {
		content = promoteStandaloneTexStemBlocks(content)
	}
	let captured: ComarkDocument = {
		nodes: [],
		frontmatter: data,
		meta: {}
	}

	let didCapture = false

	const syncCapturePlugin = defineComarkPlugin<undefined, { toc: Toc }>(() => ({
		name: "ahademy-sync-capture",
		post(state) {
			if (state.tree !== null) {
				sanitizeComarkDocumentSync(state.tree)
			}
			alertPlugin.post?.(state)
			tocPlugin.post?.(state)
			readingTimePluginInstance.post?.(state)
			if (state.tree !== null) {
				sanitizeComarkDocumentSync(state.tree)
				state.tree.frontmatter = data ?? {}
				captured = state.tree
				didCapture = true
			}
		}
	}))

	const parser = createMarkdownParser({
		registerDefaultPlugins: false,
		autoClose: false,
		plugins: [
			linkifyPluginInstance,
			htmlPluginInstance,
			taskListPluginInstance,
			componentsPluginInstance,
			attributesPluginInstance,
			stemDigitMathPluginInstance,
			mathPluginInstance,
			comarkTikzPluginInstance,
			syncCapturePlugin()
		]
	})

	void Promise.resolve(parser(content)).catch(() => undefined)
	if (didCapture) {
		if (comarkDocCache.size >= 256) {
			const oldestKey = comarkDocCache.keys().next().value
			if (oldestKey !== undefined) {
				comarkDocCache.delete(oldestKey)
			}
		}
		comarkDocCache.set(cacheKey, captured)
	}
	return captured
}

export function extractComarkArticleMeta(
	markdown: string,
	options?: { readonly skipTexPromotion?: boolean | undefined }
): ComarkArticleMeta {
	const doc = parseComarkMarkdownSync(markdown, options)
	const metaRecord = (doc.meta ?? {}) as Record<string, unknown>
	const rawToc = metaRecord["toc"] as Toc | undefined
	const rawReadingTime = metaRecord["readingTime"] as ComarkReadingTime | undefined
	return {
		doc,
		toc: rawToc ?? {
			title: "",
			depth: 3,
			searchDepth: 3,
			links: []
		},
		readingTime: rawReadingTime ?? {
			words: 1,
			minutes: 1,
			mathCount: 0
		}
	}
}

function ComarkMathComponent(props: {
	readonly className?: string | undefined
	readonly content?: string | undefined
	readonly children?: ReactNode | undefined
}) {
	const formula = (
		typeof props.content === "string" && props.content.length > 0
			? props.content
			: extractCodeText(props.children)
	).trim()
	const isBlock = (props.className ?? "").includes("block")

	if (isBlock) {
		return (
			<div
				className="my-5 overflow-x-auto rounded border border-border/65 bg-paper-warm px-5 py-4 text-center font-sans text-lg font-semibold not-italic tabular-nums text-foreground"
				data-comark-math="block"
				data-math-display={formula}
			>
				{renderFormattedLatexNodes(formula, `comark-disp-${formula}`)}
			</div>
		)
	}

	return (
		<span
			className="font-sans font-semibold not-italic tabular-nums text-foreground"
			data-comark-math="inline"
			data-math-inline={formula}
		>
			{renderFormattedLatexNodes(formula, `comark-inl-${formula}`)}
		</span>
	)
}

function extractCodeText(children: ReactNode): string {
	if (typeof children === "string") {
		return children
	}
	if (typeof children === "number") {
		return String(children)
	}
	if (Array.isArray(children)) {
		return children.map(extractCodeText).join("")
	}
	if (
		children !== null &&
		typeof children === "object" &&
		"props" in children &&
		children.props !== null &&
		typeof children.props === "object" &&
		"children" in children.props
	) {
		return extractCodeText((children.props as { readonly children?: ReactNode }).children)
	}
	return ""
}

const CODE_TOKEN_CLASS_BY_KIND: Readonly<Record<string, string>> = {
	kw: "font-semibold text-math-command",
	str: "text-emerald-600 dark:text-emerald-400",
	num: "text-math-num",
	cmt: "italic text-muted-foreground",
	fn: "text-math-fn",
	op: "text-math-op",
	plain: ""
}

const ComarkLocaleContext = createContext<"vi" | "en">("vi")

function makeComarkPreComponent(cache: StemRenderCache) {
	return function ComarkPreComponent(
		props: ComponentPropsWithoutRef<"pre"> & {
			readonly language?: string | undefined
		}
	) {
		const locale = useContext(ComarkLocaleContext)
		const language = (props.language ?? "").trim()
		const rawCode = extractCodeText(props.children)
		if (STEM_FENCE_LANGUAGES.has(language)) {
			return (
				<MemoizedStemFenceBlock
					language={language}
					code={rawCode.trim()}
					cache={cache}
					locale={locale}
				/>
			)
		}

		const tokens = language.length > 0 ? highlightCodeTokens(language, rawCode) : null

		return (
			<pre
				data-slot="comark-code-block"
				data-language={language.length > 0 ? language : undefined}
				className="my-2.5 overflow-x-auto rounded border border-border bg-muted/30 p-3.5 font-mono text-sm text-foreground"
			>
				{tokens !== null ? (
					<code>
						{tokens.map((tok, idx) =>
							tok.kind === "plain" ? (
								tok.text
							) : (
								<span key={`tok-${idx}`} className={CODE_TOKEN_CLASS_BY_KIND[tok.kind]}>
									{tok.text}
								</span>
							)
						)}
					</code>
				) : (
					props.children
				)}
			</pre>
		)
	}
}

function makeComarkAlertBox(
	alertKey: string,
	variantLabel: string,
	borderClass: string,
	labelClass: string
): (props: { readonly children?: ReactNode }) => ReactNode {
	return function ComarkAlertBox({ children }) {
		return (
			<aside
				data-slot="comark-callout"
				data-comark-alert={alertKey}
				className={`my-7 rounded-none border-l-2 ${borderClass} pl-5 py-0.5 text-[0.985rem] leading-[1.8] text-foreground/90`}
			>
				<p className={`mb-1.5 text-xs font-semibold tracking-tight ${labelClass}`}>
					{variantLabel}
				</p>
				<div className="space-y-2 text-foreground/90">{children}</div>
			</aside>
		)
	}
}

const COMARK_LOCALE_COPY: Readonly<
	Record<
		"vi" | "en",
		{
			readonly formatReadingTime: (readingTime: ComarkReadingTime) => string
			readonly tocAriaLabel: string
			readonly tocHeading: string
		}
	>
> = {
	vi: {
		formatReadingTime: (rt) => `${rt.minutes} phút đọc · ${rt.words} từ`,
		tocAriaLabel: "Mục lục bài viết",
		tocHeading: "Mục lục"
	},
	en: {
		formatReadingTime: (rt) => `${rt.minutes} min read · ${rt.words} words`,
		tocAriaLabel: "Table of Contents",
		tocHeading: "On this page"
	}
}

export function ComarkReadingTimeBadge({
	readingTime,
	locale = "vi"
}: {
	readonly readingTime: ComarkReadingTime
	readonly locale?: "vi" | "en" | undefined
}) {
	const copy = COMARK_LOCALE_COPY[locale]
	return (
		<span
			data-slot="comark-reading-time"
			className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-muted-foreground"
		>
			<Clock className="size-3.5 text-accent-ink" aria-hidden="true" />
			<span>{copy.formatReadingTime(readingTime)}</span>
		</span>
	)
}

function renderTocLinksList(links: ReadonlyArray<TocLink>): ReactNode {
	if (links.length === 0) {
		return null
	}
	const nextKey = makeKeyTracker()
	return (
		<ol className="space-y-2.5 text-[0.84rem]">
			{links.map((link) => (
				<li key={nextKey(link.id || link.text || "sec")} className="leading-snug">
					<a
						href={link.id.length > 0 ? `#${link.id}` : "#"}
						data-slot="comark-toc-link"
						className="block font-medium text-muted-foreground transition-colors hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						{link.text}
					</a>
					{link.children !== undefined && link.children.length > 0 && (
						<div className="mt-2 border-l border-border/60 pl-3">
							{renderTocLinksList(link.children)}
						</div>
					)}
				</li>
			))}
		</ol>
	)
}

export function ComarkTableOfContents({
	toc: tocData,
	locale = "vi"
}: {
	readonly toc: Toc
	readonly locale?: "vi" | "en" | undefined
}) {
	if (tocData.links.length === 0) {
		return null
	}
	const copy = COMARK_LOCALE_COPY[locale]
	return (
		<nav
			aria-label={copy.tocAriaLabel}
			data-slot="comark-toc"
			className="space-y-3 border-l border-border/75 py-0.5 pl-4 text-sm"
		>
			<p className="text-xs font-semibold text-foreground/75">{copy.tocHeading}</p>
			{renderTocLinksList(tocData.links)}
		</nav>
	)
}

const COMARK_ALERT_COMPONENTS_BY_LOCALE = {
	vi: {
		tip: makeComarkAlertBox("tip", "Mẹo ghi nhớ", "border-accent-ink/75", "text-accent-ink"),
		note: makeComarkAlertBox("note", "Ghi chú", "border-accent-ink/60", "text-accent-ink"),
		important: makeComarkAlertBox(
			"important",
			"Điểm cần nhớ",
			"border-accent-ink",
			"text-accent-ink"
		),
		warning: makeComarkAlertBox("warning", "Lưu ý", "border-destructive/75", "text-destructive"),
		caution: makeComarkAlertBox("caution", "Cảnh báo", "border-destructive", "text-destructive")
	},
	en: {
		tip: makeComarkAlertBox("tip", "Key takeaway", "border-accent-ink/75", "text-accent-ink"),
		note: makeComarkAlertBox("note", "Note", "border-accent-ink/60", "text-accent-ink"),
		important: makeComarkAlertBox("important", "Important", "border-accent-ink", "text-accent-ink"),
		warning: makeComarkAlertBox("warning", "Warning", "border-destructive/75", "text-destructive"),
		caution: makeComarkAlertBox("caution", "Caution", "border-destructive", "text-destructive")
	}
} as const

const SHARED_COMARK_BASE_COMPONENTS = {
	math: ComarkMathComponent,
	"tikz-diagram": TikzDiagram,
	h1: (props: ComponentPropsWithoutRef<"h1">) => (
		<h2
			className="mt-11 mb-3.5 scroll-mt-24 border-t border-border/55 pt-6 font-serif text-[1.4rem] font-bold leading-[1.3] tracking-[-0.012em] text-foreground first:mt-0 first:border-t-0 first:pt-0 sm:text-[1.55rem]"
			{...props}
		/>
	),
	h2: (props: ComponentPropsWithoutRef<"h2">) => (
		<h2
			className="mt-11 mb-3.5 scroll-mt-24 border-t border-border/55 pt-6 font-serif text-[1.4rem] font-bold leading-[1.3] tracking-[-0.012em] text-foreground first:mt-0 first:border-t-0 first:pt-0 sm:text-[1.55rem]"
			{...props}
		/>
	),
	h3: (props: ComponentPropsWithoutRef<"h3">) => (
		<h3
			className="mt-7 mb-2 scroll-mt-24 text-[1.0625rem] font-semibold leading-snug tracking-[-0.01em] text-accent-ink sm:text-[1.125rem]"
			{...props}
		/>
	),
	h4: (props: ComponentPropsWithoutRef<"h4">) => (
		<h4 className="mt-5 mb-1.5 scroll-mt-24 text-base font-semibold text-foreground" {...props} />
	),
	p: (props: ComponentPropsWithoutRef<"p">) => (
		<p className="leading-[1.82] text-foreground/90 [text-wrap:pretty]" {...props} />
	),
	strong: (props: ComponentPropsWithoutRef<"strong">) => (
		<strong className="font-semibold text-foreground" {...props} />
	),
	a: (props: ComponentPropsWithoutRef<"a">) => (
		<a
			className="font-medium text-accent-ink underline decoration-accent-ink/35 underline-offset-[3px] transition-colors hover:decoration-accent-ink"
			{...props}
		/>
	),
	hr: (props: ComponentPropsWithoutRef<"hr">) => (
		<hr className="my-8 border-border/70" {...props} />
	),
	ul: (props: ComponentPropsWithoutRef<"ul">) => (
		<ul
			className="my-4 list-disc space-y-2.5 pl-6 text-foreground/90 marker:text-accent-ink/70"
			{...props}
		/>
	),
	ol: (props: ComponentPropsWithoutRef<"ol">) => (
		<ol
			className="my-4 list-decimal space-y-2.5 pl-6 text-foreground/90 marker:font-medium marker:text-accent-ink/80"
			{...props}
		/>
	),
	li: (props: ComponentPropsWithoutRef<"li">) => <li className="pl-1 leading-[1.82]" {...props} />,
	blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
		<blockquote
			className="my-6 rounded-none border-l-2 border-accent-ink/55 pl-5 py-0.5 italic leading-[1.82] text-foreground/80"
			{...props}
		/>
	),
	table: (props: ComponentPropsWithoutRef<"table">) => (
		<div className="my-6 overflow-x-auto">
			<table
				className="w-full border-collapse border-y border-border/80 text-sm tabular-nums"
				{...props}
			/>
		</div>
	),
	thead: (props: ComponentPropsWithoutRef<"thead">) => (
		<thead className="border-b border-border/80 bg-paper-warm/70" {...props} />
	),
	tbody: (props: ComponentPropsWithoutRef<"tbody">) => (
		<tbody className="divide-y divide-border/55" {...props} />
	),
	th: (props: ComponentPropsWithoutRef<"th">) => (
		<th className="px-3.5 py-2.5 text-left text-xs font-semibold text-foreground" {...props} />
	),
	td: (props: ComponentPropsWithoutRef<"td">) => (
		<td className="px-3.5 py-2.5 text-foreground/90" {...props} />
	),
	code: ({ className, ...props }: ComponentPropsWithoutRef<"code">) => (
		<code
			className={cn(
				"rounded-sm border border-border/70 bg-muted/60 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-foreground [pre_&]:rounded-none [pre_&]:border-0 [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-[inherit] [pre_&]:font-normal",
				className
			)}
			{...props}
		/>
	),
	img: (props: ComponentPropsWithoutRef<"img">) => (
		<img
			{...props}
			loading="lazy"
			decoding="async"
			referrerPolicy="no-referrer"
			alt={props.alt ?? ""}
			className="my-4 max-h-[420px] max-w-full rounded border border-border object-contain"
		/>
	)
} as const

const COMARK_MDC_COPY_BY_LOCALE: Readonly<
	Record<
		"vi" | "en",
		{
			readonly spoilerFallbackTitle: string
			readonly problemTypeTabFallbackPrefix: string
			readonly stepPrefix: string
			readonly trapFallbackTitle: string
			readonly casioFallbackTitle: string
			readonly examFallbackSource: string
		}
	>
> = {
	vi: {
		spoilerFallbackTitle: "Xem lời giải / Gợi ý",
		problemTypeTabFallbackPrefix: "Dạng",
		stepPrefix: "Bước",
		trapFallbackTitle: "Bẫy sai thường gặp",
		casioFallbackTitle: "Bấm máy tính bỏ túi",
		examFallbackSource: "Đề thi THPT"
	},
	en: {
		spoilerFallbackTitle: "Show Solution / Hint",
		problemTypeTabFallbackPrefix: "Type",
		stepPrefix: "Step",
		trapFallbackTitle: "Common Pitfall",
		casioFallbackTitle: "Calculator Keystrokes",
		examFallbackSource: "National Exam"
	}
}

interface ComarkProblemTypeTabProps {
	readonly title?: string | undefined
	readonly label?: string | undefined
	readonly badge?: string | undefined
	readonly children?: ReactNode | undefined
}

const MDC_INLINE_TOKEN_RE = /`([^`]+)`|\$([^$\n]+)\$/g

const renderMdcInlineText = (text: string, keyPrefix: string): ReactNode => {
	if (!text.includes("$") && !text.includes("`")) {
		return text
	}
	const nodes: Array<ReactNode> = []
	let lastIndex = 0
	let tokenIdx = 0
	MDC_INLINE_TOKEN_RE.lastIndex = 0
	let match = MDC_INLINE_TOKEN_RE.exec(text)
	while (match !== null) {
		if (match.index > lastIndex) {
			nodes.push(text.slice(lastIndex, match.index))
		}
		const codeText = match[1]
		const mathText = match[2]
		if (codeText !== undefined) {
			nodes.push(
				<code
					key={`${keyPrefix}-c-${tokenIdx}`}
					className="rounded bg-muted/60 px-1 py-0.5 font-mono text-[0.85em] font-semibold text-foreground"
				>
					{codeText}
				</code>
			)
		} else if (mathText !== undefined) {
			const trimmedFormula = mathText.trim()
			nodes.push(
				<span
					key={`${keyPrefix}-m-${tokenIdx}`}
					className="font-sans font-semibold not-italic tabular-nums text-foreground"
					data-comark-math="inline"
					data-math-inline={trimmedFormula}
				>
					{renderFormattedLatexNodes(trimmedFormula, `${keyPrefix}-m-${tokenIdx}`)}
				</span>
			)
		}
		tokenIdx += 1
		lastIndex = match.index + match[0].length
		match = MDC_INLINE_TOKEN_RE.exec(text)
	}
	if (lastIndex < text.length) {
		nodes.push(text.slice(lastIndex))
	}
	return nodes
}

function MdcBadge({
	text,
	className = "rounded bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-accent-ink",
	keyPrefix
}: {
	readonly text: string
	readonly className?: string | undefined
	readonly keyPrefix: string
}) {
	return <span className={className}>{renderMdcInlineText(text, keyPrefix)}</span>
}

function MdcTabSectionHeader({
	headerTitle,
	badgeText,
	headerClassName,
	keyPrefix
}: {
	readonly headerTitle: string | undefined
	readonly badgeText: string | undefined
	readonly headerClassName: string
	readonly keyPrefix: string
}) {
	if (headerTitle === undefined && badgeText === undefined) {
		return null
	}
	return (
		<header className={headerClassName}>
			<span className="text-sm font-semibold text-foreground">
				{headerTitle !== undefined ? renderMdcInlineText(headerTitle, `${keyPrefix}-title`) : ""}
			</span>
			{badgeText !== undefined && <MdcBadge text={badgeText} keyPrefix={`${keyPrefix}-badge`} />}
		</header>
	)
}

const resolveMdcPropText = (
	...candidates: ReadonlyArray<string | undefined>
): string | undefined => {
	for (const candidate of candidates) {
		if (typeof candidate === "string" && candidate.trim().length > 0) {
			return candidate.trim()
		}
	}
	return undefined
}

const makeComarkMdcComponents = (locale: "vi" | "en") => {
	const copy = COMARK_MDC_COPY_BY_LOCALE[locale]
	const ProblemTypeTab = (props: ComarkProblemTypeTabProps) => {
		const headerTitle = resolveMdcPropText(props.title, props.label)
		const badgeText = resolveMdcPropText(props.badge)
		return (
			<section
				data-comark-mdc="problem-type-tab"
				className="my-3 space-y-4 rounded border border-border bg-card p-4"
			>
				<MdcTabSectionHeader
					headerTitle={headerTitle}
					badgeText={badgeText}
					headerClassName="flex items-center justify-between gap-2 border-b border-border/60 pb-2"
					keyPrefix={`ptt-${headerTitle ?? "tab"}`}
				/>
				<div className="space-y-4">{props.children}</div>
			</section>
		)
	}
	return {
		"problem-type-tab": ProblemTypeTab,
		"problem-type-tabs": (props: { readonly children?: ReactNode | undefined }) => {
			const items: Array<{
				readonly value: string
				readonly title: string
				readonly badge: string | undefined
				readonly content: ReactNode
			}> = []
			const strayChildren: Array<ReactNode> = []
			for (const child of Children.toArray(props.children)) {
				if (isValidElement<ComarkProblemTypeTabProps>(child) && child.type === ProblemTypeTab) {
					const idx = items.length
					items.push({
						value: `problem-type-${idx}`,
						title:
							resolveMdcPropText(child.props.title, child.props.label) ??
							`${copy.problemTypeTabFallbackPrefix} ${idx + 1}`,
						badge: resolveMdcPropText(child.props.badge),
						content: child.props.children
					})
					continue
				}
				if (typeof child === "string" && child.trim().length === 0) {
					continue
				}
				strayChildren.push(child)
			}
			const firstItem = items[0]
			if (firstItem === undefined) {
				return <div data-comark-mdc="problem-type-tabs">{props.children}</div>
			}
			const tabsResetKey = `${items.length}:${items.map((item) => item.title).join("\u001f")}`
			return (
				<div data-comark-mdc="problem-type-tabs" className="my-5 space-y-3">
					<Tabs
						key={tabsResetKey}
						defaultValue={firstItem.value}
						className="rounded border border-border bg-card"
					>
						<TabsList className="flex flex-wrap items-stretch gap-1 border-b border-border/80 bg-paper-warm/50 px-2 pt-1.5">
							{items.map((item, idx) => (
								<TabsTrigger
									key={item.value}
									value={item.value}
									className="flex-none whitespace-normal px-3 py-2 text-left text-xs sm:text-sm"
								>
									<span>{renderMdcInlineText(item.title, `pt-trig-${idx}`)}</span>
									{item.badge !== undefined && (
										<MdcBadge
											text={item.badge}
											keyPrefix={`pt-trig-badge-${idx}`}
											className="ml-1.5 rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-accent-ink"
										/>
									)}
								</TabsTrigger>
							))}
						</TabsList>
						{items.map((item) => (
							<TabsContent
								key={item.value}
								value={item.value}
								data-comark-mdc="problem-type-tab"
								className="space-y-4 p-4 sm:p-5"
							>
								{item.content}
							</TabsContent>
						))}
					</Tabs>
					{strayChildren.length > 0 && (
						<div data-comark-mdc="problem-type-tabs-extra" className="space-y-2">
							{strayChildren}
						</div>
					)}
				</div>
			)
		},
		spoiler: (props: {
			readonly title?: string | undefined
			readonly label?: string | undefined
			readonly summary?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const summaryText =
				resolveMdcPropText(props.title, props.label, props.summary) ?? copy.spoilerFallbackTitle
			return (
				<details
					data-comark-mdc="spoiler"
					className="my-3 rounded border border-border bg-muted/20 px-4 py-2.5"
				>
					<summary className="cursor-pointer text-sm font-semibold text-foreground select-none">
						{renderMdcInlineText(summaryText, `spoiler-${summaryText}`)}
					</summary>
					<div className="mt-2.5 space-y-2 text-sm text-foreground/90">{props.children}</div>
				</details>
			)
		},
		"method-compare": (props: { readonly children?: ReactNode | undefined }) => (
			<div data-comark-mdc="method-compare" className="my-4 grid gap-3 sm:grid-cols-2">
				{props.children}
			</div>
		),
		"method-tab": (props: {
			readonly title?: string | undefined
			readonly label?: string | undefined
			readonly badge?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const headerTitle = resolveMdcPropText(props.title, props.label)
			const badgeText = resolveMdcPropText(props.badge)
			return (
				<section
					data-comark-mdc="method-tab"
					className="rounded border border-border bg-card p-3.5"
				>
					<MdcTabSectionHeader
						headerTitle={headerTitle}
						badgeText={badgeText}
						headerClassName="mb-2 flex items-center justify-between gap-2 border-b border-border/60 pb-1.5"
						keyPrefix={`method-${headerTitle ?? "tab"}`}
					/>
					<div className="space-y-2 text-sm">{props.children}</div>
				</section>
			)
		},
		"step-walkthrough": (props: { readonly children?: ReactNode | undefined }) => (
			<div
				data-comark-mdc="step-walkthrough"
				className="my-4 space-y-2.5 border-l-2 border-accent-ink/40 pl-4"
			>
				{props.children}
			</div>
		),
		step: (props: {
			readonly number?: string | undefined
			readonly n?: string | undefined
			readonly title?: string | undefined
			readonly label?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const stepNum = resolveMdcPropText(props.number, props.n)
			const stepTitle = resolveMdcPropText(props.title, props.label)
			return (
				<div data-comark-mdc="step" className="space-y-1">
					{(stepNum !== undefined || stepTitle !== undefined) && (
						<div className="text-xs font-bold uppercase tracking-wide text-accent-ink">
							{stepNum !== undefined ? `${copy.stepPrefix} ${stepNum}` : ""}
							{stepNum !== undefined && stepTitle !== undefined ? " · " : ""}
							{stepTitle !== undefined
								? renderMdcInlineText(stepTitle, `step-${stepNum ?? ""}-${stepTitle}`)
								: null}
						</div>
					)}
					<div className="text-sm text-foreground/90">{props.children}</div>
				</div>
			)
		},
		"trap-alert": (props: {
			readonly title?: string | undefined
			readonly when?: string | undefined
			readonly label?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const trapTitle =
				resolveMdcPropText(props.title, props.when, props.label) ?? copy.trapFallbackTitle
			return (
				<aside
					data-comark-mdc="trap-alert"
					className="my-3 rounded border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm"
				>
					<div className="mb-1 text-xs font-bold uppercase tracking-wide text-destructive">
						{renderMdcInlineText(trapTitle, `trap-${trapTitle}`)}
					</div>
					<div className="text-foreground/90">{props.children}</div>
				</aside>
			)
		},
		"casio-steps": (props: {
			readonly model?: string | undefined
			readonly title?: string | undefined
			readonly label?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const casioTitle = resolveMdcPropText(props.title, props.label) ?? copy.casioFallbackTitle
			return (
				<aside
					data-comark-mdc="casio-steps"
					className="my-3 rounded border border-border bg-paper-warm px-4 py-3 text-sm"
				>
					<div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold text-foreground">
						<span>{renderMdcInlineText(casioTitle, `casio-${casioTitle}`)}</span>
						<span className="font-mono text-[11px] text-muted-foreground">
							{resolveMdcPropText(props.model) ?? "fx-580VN X"}
						</span>
					</div>
					<div className="font-mono text-xs text-foreground/90">{props.children}</div>
				</aside>
			)
		},
		"prerequisite-chip": (props: {
			readonly title?: string | undefined
			readonly label?: string | undefined
			readonly grade?: string | undefined
			readonly conceptId?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const chipTitle = resolveMdcPropText(props.title, props.label, props.conceptId)
			return (
				<span
					data-comark-mdc="prerequisite-chip"
					data-concept-id={props.conceptId}
					className="my-1 mr-2 inline-flex items-center gap-1.5 rounded border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
				>
					{typeof props.grade === "string" && (
						<span className="font-mono text-[11px] text-muted-foreground">[{props.grade}]</span>
					)}
					<span>
						{chipTitle !== undefined
							? renderMdcInlineText(chipTitle, `prereq-${chipTitle}`)
							: props.children}
					</span>
				</span>
			)
		},
		"exam-question-ref": (props: {
			readonly source?: string | undefined
			readonly label?: string | undefined
			readonly year?: string | undefined
			readonly question?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			const sourceLabel = resolveMdcPropText(props.source, props.label) ?? copy.examFallbackSource
			return (
				<aside
					data-comark-mdc="exam-question-ref"
					className="my-3 rounded border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
				>
					<div className="mb-1 text-xs font-semibold text-accent-ink">
						{renderMdcInlineText(sourceLabel, `exam-${sourceLabel}`)}
						{typeof props.year === "string" ? ` (${props.year})` : ""}
						{typeof props.question === "string" ? ` · ${props.question}` : ""}
					</div>
					<div className="text-foreground/90">{props.children}</div>
				</aside>
			)
		},
		"link-preview": (props: {
			readonly url?: string | undefined
			readonly title?: string | undefined
			readonly description?: string | undefined
			readonly site?: string | undefined
			readonly siteName?: string | undefined
			readonly sitename?: string | undefined
			readonly image?: string | undefined
			readonly imageUrl?: string | undefined
			readonly imageurl?: string | undefined
			readonly favicon?: string | undefined
			readonly faviconUrl?: string | undefined
			readonly faviconurl?: string | undefined
			readonly children?: ReactNode | undefined
		}) => {
			if (typeof props.url !== "string" || props.url.trim().length === 0) {
				return null
			}
			const fallback = buildFallbackLinkPreviewMetadata(props.url)
			if (fallback === null) {
				return null
			}
			const title = resolveMdcPropText(props.title) ?? fallback.title
			const description = resolveMdcPropText(props.description)
			const siteName =
				resolveMdcPropText(props.site) ??
				resolveMdcPropText(props.siteName) ??
				resolveMdcPropText(props.sitename) ??
				fallback.siteName
			const imageUrl =
				resolveMdcPropText(props.image) ??
				resolveMdcPropText(props.imageUrl) ??
				resolveMdcPropText(props.imageurl)
			const faviconUrl =
				resolveMdcPropText(props.favicon) ??
				resolveMdcPropText(props.faviconUrl) ??
				resolveMdcPropText(props.faviconurl)
			const metadata: LinkPreviewMetadata = {
				url: fallback.url,
				title,
				...(description !== undefined ? { description } : {}),
				...(siteName !== undefined ? { siteName } : {}),
				...(imageUrl !== undefined ? { imageUrl } : {}),
				...(faviconUrl !== undefined ? { faviconUrl } : {})
			}
			if (props.children !== undefined && Children.count(props.children) > 0) {
				return (
					<>
						<LinkPreviewCard metadata={metadata} />
						{props.children}
					</>
				)
			}
			return <LinkPreviewCard metadata={metadata} />
		}
	} as const
}

const COMARK_MDC_COMPONENTS_BY_LOCALE = {
	vi: makeComarkMdcComponents("vi"),
	en: makeComarkMdcComponents("en")
} as const

const COMARK_ROOT_CLASS_BY_VARIANT: Readonly<Record<"article" | "compact", string>> = {
	article:
		"min-w-0 max-w-full space-y-4 break-words text-[1.03125rem] leading-[1.82] text-foreground/90",
	compact: "min-w-0 max-w-full space-y-2 break-words text-sm leading-relaxed text-foreground/90"
}

export const ComarkMarkdownRenderer = memo(function ComarkMarkdownRenderer({
	markdown,
	cache = defaultStemRenderCache,
	className,
	showReadingTime = false,
	showToc = false,
	locale = "vi",
	variant = "article",
	skipTexPromotion = false
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
	readonly className?: string | undefined
	readonly showReadingTime?: boolean | undefined
	readonly showToc?: boolean | undefined
	readonly locale?: "vi" | "en" | undefined
	readonly variant?: "article" | "compact" | undefined
	readonly skipTexPromotion?: boolean | undefined
}) {
	const { doc, toc: tocData, readingTime } = extractComarkArticleMeta(markdown, {
		skipTexPromotion
	})
	const PreComponent = useMemo(() => makeComarkPreComponent(cache), [cache])
	const localizedAlerts = COMARK_ALERT_COMPONENTS_BY_LOCALE[locale]
	const localizedMdcComponents = COMARK_MDC_COMPONENTS_BY_LOCALE[locale]
	const documentComponents = useMemo(
		() => ({
			...SHARED_COMARK_BASE_COMPONENTS,
			...localizedMdcComponents,
			...localizedAlerts,
			pre: PreComponent
		}),
		[localizedMdcComponents, localizedAlerts, PreComponent]
	)

	return (
		<ComarkLocaleContext.Provider value={locale}>
			<div
				data-slot="comark-markdown"
				data-comark-variant={variant}
				className={className ?? COMARK_ROOT_CLASS_BY_VARIANT[variant]}
			>
				{showReadingTime && (
					<div className="mb-2 flex items-center gap-2">
						<ComarkReadingTimeBadge readingTime={readingTime} locale={locale} />
					</div>
				)}
				{showToc && tocData.links.length > 0 && (
					<ComarkTableOfContents toc={tocData} locale={locale} />
				)}
				<MarkdownDocument value={doc} components={documentComponents} />
			</div>
		</ComarkLocaleContext.Provider>
	)
})
