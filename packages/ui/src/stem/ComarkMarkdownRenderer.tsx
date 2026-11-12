import {
	defineMarkdownDocumentComponent,
	MarkdownDocument
} from "@comark/react"
import {
	createMarkdownParser,
	defineComarkPlugin,
	type MarkdownDocument as ComarkDocument,
	parseFrontmatter
} from "comark"
import alert from "comark/plugins/alert"
import attributes from "comark/plugins/attributes"
import components from "comark/plugins/components"
import html from "comark/plugins/html"
import linkify from "comark/plugins/linkify"
import math from "comark/plugins/math"
import taskList from "comark/plugins/task-list"
import toc, { type Toc, type TocLink } from "comark/plugins/toc"
import { type ComponentPropsWithoutRef, memo, type ReactNode } from "react"
import {
	MemoizedStemFenceBlock,
	renderFormattedLatexNodes,
	sanitizeStemMarkdownUrl
} from "./StemMarkdownRenderer"
import { defaultStemRenderCache, type StemRenderCache } from "./stem-lru-cache"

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

const STEM_FENCE_LANGUAGES = new Set([
	"math-2d",
	"math-3d",
	"chem-2d",
	"bio-diagram",
	"cs-graph",
	"anatomy-3d"
])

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
	const props =
		node.length >= 2 &&
		typeof node[1] === "object" &&
		node[1] !== null &&
		!Array.isArray(node[1])
			? (node[1] as Record<string, unknown>)
			: {}
	if (tag === "math") {
		return { words: 2, mathCount: 1 }
	}
	const children =
		node.length >= 2 &&
		typeof node[1] === "object" &&
		node[1] !== null &&
		!Array.isArray(node[1])
			? node.slice(2)
			: node.slice(1)
	let words = 0
	let mathCount = typeof props["content"] === "string" ? 1 : 0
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
		const minutes = Math.max(
			1,
			Math.ceil((normalizedWords + totalMath * 4) / 160)
		)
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

function stemDigitMathInlineRule(
	state: MarkdownItInlineState,
	silent: boolean
): boolean {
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
			const notEscaped =
				pos === start + 1 || state.src.charCodeAt(pos - 1) !== 0x5c
			const notPrecededByDollar =
				pos === start + 1 || state.src.charCodeAt(pos - 1) !== 0x24
			const notFollowedByDollar =
				pos + 1 >= max || state.src.charCodeAt(pos + 1) !== 0x24
			if (
				hasContent &&
				notEscaped &&
				notPrecededByDollar &&
				notFollowedByDollar
			) {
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
			md.inline.ruler.before(
				"escape",
				"ahademy_stem_digit_math",
				stemDigitMathInlineRule
			)
		}
	]
}))

const BLOCKED_COMARK_HTML_TAGS = new Set([
	"script",
	"iframe",
	"object",
	"embed",
	"applet",
	"form",
	"button",
	"select",
	"textarea",
	"style",
	"link",
	"meta",
	"base",
	"frame",
	"frameset",
	"svg",
	"foreignobject",
	"mathml",
	"template",
	"noscript",
	"audio",
	"video",
	"source"
])

const BLOCKED_COMARK_PROP_NAMES = new Set([
	"srcdoc",
	"formaction",
	"action",
	"xlinkhref",
	"innerhtml",
	"dangerouslysetinnerhtml",
	"textcontent",
	"style",
	"name",
	"is"
])

const ALLOWED_COMARK_ALERT_AS_TYPES = new Set([
	"tip",
	"note",
	"important",
	"warning",
	"caution"
])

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
	if (lowerTag.length === 0 || BLOCKED_COMARK_HTML_TAGS.has(lowerTag)) {
		return null
	}
	if (lowerTag === "input") {
		const candidateProps =
			node.length >= 2 &&
			typeof node[1] === "object" &&
			node[1] !== null &&
			!Array.isArray(node[1])
				? (node[1] as Record<string, unknown>)
				: null
		if (candidateProps?.["type"] !== "checkbox") {
			return null
		}
	}

	const hasPropsObject =
		node.length >= 2 &&
		typeof node[1] === "object" &&
		node[1] !== null &&
		!Array.isArray(node[1])
	const rawProps = hasPropsObject
		? (node[1] as Record<string, unknown>)
		: {}
	const rawChildren = hasPropsObject ? node.slice(2) : node.slice(1)

	const safeProps: Record<string, unknown> = {}
	for (const [propKey, propValue] of Object.entries(rawProps)) {
		if (propKey === "$") {
			continue
		}
		const normalized = normalizeComarkAttributeName(propKey)
		if (
			normalized.startsWith("on") ||
			normalized.endsWith("html") ||
			BLOCKED_COMARK_PROP_NAMES.has(normalized)
		) {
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
		if (
			normalized === "href" ||
			normalized === "to" ||
			normalized === "cite"
		) {
			if (typeof propValue !== "string") {
				continue
			}
			const safeHref = sanitizeStemMarkdownUrl(propValue, "link")
			if (safeHref !== null) {
				safeProps[propKey] = safeHref
			}
			continue
		}
		if (normalized === "src" || normalized === "poster") {
			if (typeof propValue !== "string") {
				continue
			}
			const safeSrc = sanitizeStemMarkdownUrl(propValue, "image")
			if (safeSrc !== null) {
				safeProps[propKey] = safeSrc
			}
			continue
		}
		if (normalized === "srcset") {
			continue
		}
		safeProps[propKey] = propValue
	}

	if (lowerTag === "img" && typeof safeProps["src"] !== "string") {
		return null
	}
	if (lowerTag === "a") {
		safeProps["rel"] = "noopener noreferrer"
		if (
			typeof safeProps["href"] === "string" &&
			safeProps["href"].startsWith("https://")
		) {
			safeProps["target"] = "_blank"
		}
	}
	if (lowerTag === "input") {
		safeProps["disabled"] = true
	}

	const safeChildren: Array<unknown> = []
	for (const child of rawChildren) {
		const sanitizedChild = sanitizeComarkAstNode(child)
		if (sanitizedChild !== null) {
			safeChildren.push(sanitizedChild)
		}
	}

	return [rawTag, safeProps, ...safeChildren]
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

export function parseComarkMarkdownSync(markdown: string): ComarkDocument {
	const cached = comarkDocCache.get(markdown)
	if (cached !== undefined) {
		return cached
	}

	const { content, data } = parseFrontmatter(markdown)
	let captured: ComarkDocument = {
		nodes: [],
		frontmatter: data ?? {},
		meta: {}
	}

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
			}
		}
	}))

	const parser = createMarkdownParser({
		registerDefaultPlugins: false,
		autoClose: false,
		plugins: [
			linkify(),
			html(),
			taskList(),
			components(),
			attributes(),
			stemDigitMathPlugin(),
			math({ brackets: true }),
			syncCapturePlugin()
		]
	})

	void parser(content)
	if (comarkDocCache.size >= 256) {
		const oldestKey = comarkDocCache.keys().next().value
		if (oldestKey !== undefined) {
			comarkDocCache.delete(oldestKey)
		}
	}
	comarkDocCache.set(markdown, captured)
	return captured
}

export function extractComarkArticleMeta(markdown: string): ComarkArticleMeta {
	const doc = parseComarkMarkdownSync(markdown)
	const metaRecord = (doc.meta ?? {}) as Record<string, unknown>
	const rawToc = metaRecord["toc"] as Toc | undefined
	const rawReadingTime = metaRecord["readingTime"] as
		| ComarkReadingTime
		| undefined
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
		typeof props.content === "string"
			? props.content
			: typeof props.children === "string"
				? props.children
				: ""
	).trim()
	const isBlock = (props.className ?? "").includes("block")

	if (isBlock) {
		return (
			<div
				className="my-2 overflow-x-auto rounded border border-border/60 bg-muted/25 px-3 py-2 font-sans font-bold not-italic text-foreground"
				data-comark-math="block"
				data-math-display={formula}
			>
				{renderFormattedLatexNodes(formula, `comark-disp-${formula}`)}
			</div>
		)
	}

	return (
		<span
			className="font-sans font-bold not-italic text-foreground"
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
		return extractCodeText(
			(children.props as { readonly children?: ReactNode }).children
		)
	}
	return ""
}

function makeComarkPreComponent(cache: StemRenderCache) {
	return function ComarkPreComponent(
		props: ComponentPropsWithoutRef<"pre"> & {
			readonly language?: string | undefined
		}
	) {
		const language = (props.language ?? "").trim()
		if (STEM_FENCE_LANGUAGES.has(language)) {
			const code = extractCodeText(props.children).trim()
			return (
				<MemoizedStemFenceBlock language={language} code={code} cache={cache} />
			)
		}

		return (
			<pre
				data-slot="comark-code-block"
				className="my-2.5 overflow-x-auto rounded-md border border-border bg-muted/30 p-3.5 font-mono text-sm text-foreground"
			>
				{props.children}
			</pre>
		)
	}
}

function makeComarkAlertBox(
	alertKey: string,
	variantLabel: string,
	borderClass: string
): (props: { readonly children?: ReactNode }) => ReactNode {
	return function ComarkAlertBox({ children }) {
		return (
			<aside
				data-slot="comark-callout"
				data-comark-alert={alertKey}
				className={`my-4 rounded-none border-l-4 ${borderClass} bg-muted/25 px-4 py-3 text-sm leading-relaxed text-foreground sm:text-base`}
			>
				<p className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">
					{variantLabel}
				</p>
				<div className="space-y-1.5 text-foreground/90">{children}</div>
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
		formatReadingTime: (rt) => `${rt.minutes} phút đọc • ${rt.words} từ`,
		tocAriaLabel: "Mục lục bài viết",
		tocHeading: "Mục lục"
	},
	en: {
		formatReadingTime: (rt) => `${rt.minutes} min read • ${rt.words} words`,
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
			className="inline-flex items-center gap-1.5 border border-border bg-muted/30 px-2.5 py-1 text-xs font-semibold tabular-nums text-muted-foreground"
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="size-3.5 text-primary"
				aria-hidden="true"
			>
				<circle cx="12" cy="12" r="10" />
				<polyline points="12 6 12 12 16 14" />
			</svg>
			<span>{copy.formatReadingTime(readingTime)}</span>
		</span>
	)
}

function renderTocLinksList(links: ReadonlyArray<TocLink>): ReactNode {
	if (links.length === 0) {
		return null
	}
	return (
		<ol className="space-y-2 text-sm">
			{links.map((link, index) => (
				<li key={`${link.id || "sec"}-${index}`} className="leading-snug">
					<a
						href={link.id.length > 0 ? `#${link.id}` : "#"}
						data-slot="comark-toc-link"
						className="inline-flex items-baseline gap-1.5 font-medium text-muted-foreground transition-colors hover:text-primary"
					>
						<span className="text-xs font-bold tabular-nums text-primary/80">
							§
						</span>
						<span>{link.text}</span>
					</a>
					{link.children !== undefined && link.children.length > 0 && (
						<div className="mt-1.5 border-l border-border pl-3">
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
			className="space-y-2.5 border-l-4 border-primary/60 bg-muted/20 p-4 text-sm"
		>
			<p className="text-xs font-bold uppercase tracking-wider text-foreground">
				{copy.tocHeading}
			</p>
			{renderTocLinksList(tocData.links)}
		</nav>
	)
}

export const BaseComarkDocumentRenderer = defineMarkdownDocumentComponent({
	name: "AhademyComarkDocument",
	components: {
		math: ComarkMathComponent,
		h1: (props: ComponentPropsWithoutRef<"h1">) => (
			<h2
				className="mt-5 mb-2 text-xl font-bold tracking-tight text-foreground"
				{...props}
			/>
		),
		h2: (props: ComponentPropsWithoutRef<"h2">) => (
			<h2
				className="mt-5 mb-2 text-lg font-bold tracking-tight text-foreground"
				{...props}
			/>
		),
		h3: (props: ComponentPropsWithoutRef<"h3">) => (
			<h3
				className="mt-4 mb-1.5 text-sm font-bold uppercase tracking-wide text-primary sm:text-base"
				{...props}
			/>
		),
		h4: (props: ComponentPropsWithoutRef<"h4">) => (
			<h4 className="mt-3 mb-1 text-base font-semibold text-foreground" {...props} />
		),
		p: (props: ComponentPropsWithoutRef<"p">) => (
			<p className="leading-relaxed" {...props} />
		),
		ul: (props: ComponentPropsWithoutRef<"ul">) => (
			<ul className="my-2 list-disc space-y-1.5 pl-5" {...props} />
		),
		ol: (props: ComponentPropsWithoutRef<"ol">) => (
			<ol className="my-2 list-decimal space-y-1.5 pl-5" {...props} />
		),
		li: (props: ComponentPropsWithoutRef<"li">) => (
			<li className="leading-relaxed" {...props} />
		),
		blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
			<blockquote
				className="my-3 rounded-none border-l-2 border-primary/50 bg-muted/20 px-3.5 py-2 italic text-muted-foreground"
				{...props}
			/>
		),
		table: (props: ComponentPropsWithoutRef<"table">) => (
			<div className="my-3 overflow-x-auto">
				<table
					className="w-full border-collapse border border-border text-sm"
					{...props}
				/>
			</div>
		),
		th: (props: ComponentPropsWithoutRef<"th">) => (
			<th
				className="border border-border bg-muted/40 px-3 py-2 text-left font-bold text-foreground"
				{...props}
			/>
		),
		td: (props: ComponentPropsWithoutRef<"td">) => (
			<td className="border border-border px-3 py-2" {...props} />
		),
		code: (props: ComponentPropsWithoutRef<"code">) => (
			<code
				className="rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[13px] font-semibold text-foreground"
				{...props}
			/>
		),
		tip: makeComarkAlertBox("tip", "Mẹo ghi nhớ", "border-primary"),
		note: makeComarkAlertBox("note", "Ghi chú", "border-primary/70"),
		important: makeComarkAlertBox(
			"important",
			"Điểm cần nhớ",
			"border-primary"
		),
		warning: makeComarkAlertBox("warning", "Lưu ý", "border-destructive/70"),
		caution: makeComarkAlertBox("caution", "Cảnh báo", "border-destructive")
	}
})

export const ComarkMarkdownRenderer = memo(function ComarkMarkdownRenderer({
	markdown,
	cache = defaultStemRenderCache,
	className,
	showReadingTime = false,
	showToc = false,
	locale = "vi"
}: {
	readonly markdown: string
	readonly cache?: StemRenderCache | undefined
	readonly className?: string | undefined
	readonly showReadingTime?: boolean | undefined
	readonly showToc?: boolean | undefined
	readonly locale?: "vi" | "en" | undefined
}) {
	const { doc, toc: tocData, readingTime } = extractComarkArticleMeta(markdown)
	const PreComponent = makeComarkPreComponent(cache)

	return (
		<div
			data-slot="comark-markdown"
			className={
				className ?? "min-w-0 max-w-full space-y-3 break-words leading-relaxed"
			}
		>
			{showReadingTime && (
				<div className="mb-2 flex items-center gap-2">
					<ComarkReadingTimeBadge readingTime={readingTime} locale={locale} />
				</div>
			)}
			{showToc && tocData.links.length > 0 && (
				<ComarkTableOfContents toc={tocData} locale={locale} />
			)}
			<MarkdownDocument
				value={doc}
				components={{
					math: ComarkMathComponent,
					pre: PreComponent,
					h1: (props: ComponentPropsWithoutRef<"h1">) => (
						<h2
							className="mt-5 mb-2 text-xl font-bold tracking-tight text-foreground"
							{...props}
						/>
					),
					h2: (props: ComponentPropsWithoutRef<"h2">) => (
						<h2
							className="mt-5 mb-2 text-lg font-bold tracking-tight text-foreground"
							{...props}
						/>
					),
					h3: (props: ComponentPropsWithoutRef<"h3">) => (
						<h3
							className="mt-4 mb-1.5 text-sm font-bold uppercase tracking-wide text-primary sm:text-base"
							{...props}
						/>
					),
					h4: (props: ComponentPropsWithoutRef<"h4">) => (
						<h4
							className="mt-3 mb-1 text-base font-semibold text-foreground"
							{...props}
						/>
					),
					p: (props: ComponentPropsWithoutRef<"p">) => (
						<p className="leading-relaxed" {...props} />
					),
					ul: (props: ComponentPropsWithoutRef<"ul">) => (
						<ul className="my-2 list-disc space-y-1.5 pl-5" {...props} />
					),
					ol: (props: ComponentPropsWithoutRef<"ol">) => (
						<ol className="my-2 list-decimal space-y-1.5 pl-5" {...props} />
					),
					li: (props: ComponentPropsWithoutRef<"li">) => (
						<li className="leading-relaxed" {...props} />
					),
					blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
						<blockquote
							className="my-3 rounded-none border-l-2 border-primary/50 bg-muted/20 px-3.5 py-2 italic text-muted-foreground"
							{...props}
						/>
					),
					table: (props: ComponentPropsWithoutRef<"table">) => (
						<div className="my-3 overflow-x-auto">
							<table
								className="w-full border-collapse border border-border text-sm"
								{...props}
							/>
						</div>
					),
					th: (props: ComponentPropsWithoutRef<"th">) => (
						<th
							className="border border-border bg-muted/40 px-3 py-2 text-left font-bold text-foreground"
							{...props}
						/>
					),
					td: (props: ComponentPropsWithoutRef<"td">) => (
						<td className="border border-border px-3 py-2" {...props} />
					),
					code: (props: ComponentPropsWithoutRef<"code">) => (
						<code
							className="rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[13px] font-semibold text-foreground"
							{...props}
						/>
					),
					tip: makeComarkAlertBox("tip", "Mẹo ghi nhớ", "border-primary"),
					note: makeComarkAlertBox(
						"note",
						"Ghi chú",
						"border-primary/70"
					),
					important: makeComarkAlertBox(
						"important",
						"Điểm cần nhớ",
						"border-primary"
					),
					warning: makeComarkAlertBox(
						"warning",
						"Lưu ý",
						"border-destructive/70"
					),
					caution: makeComarkAlertBox(
						"caution",
						"Cảnh báo",
						"border-destructive"
					)
				}}
			/>
		</div>
	)
})
