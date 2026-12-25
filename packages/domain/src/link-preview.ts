import { Effect, Option, Schema } from "effect"
import { isPrivateOrMetadataHostname } from "./ai/byok-tutor"
import type { LinkPreviewUrlErrorReason } from "./errors"

export const MAX_LINK_PREVIEW_HTML_BYTES = 131_072

export const LinkPreviewMetadata = Schema.Struct({
	url: Schema.String,
	title: Schema.String,
	description: Schema.optional(Schema.String),
	siteName: Schema.optional(Schema.String),
	imageUrl: Schema.optional(Schema.String),
	faviconUrl: Schema.optional(Schema.String)
})
export type LinkPreviewMetadata = typeof LinkPreviewMetadata.Type

export type PublicLinkPreviewUrlValidationResult =
	| {
			readonly ok: true
			readonly url: string
			readonly hostname: string
	  }
	| {
			readonly ok: false
			readonly reason: LinkPreviewUrlErrorReason
	  }

const MAX_LINK_PREVIEW_URL_LENGTH = 2_048
const MAX_HTML_SCAN_CHARS = MAX_LINK_PREVIEW_HTML_BYTES
const MAX_TITLE_LENGTH = 160
const MAX_DESCRIPTION_LENGTH = 320
const MAX_SITE_NAME_LENGTH = 80

const BLOCKED_EXACT_HOSTNAMES = new Set(["localhost", "local", "internal", "arpa", "home.arpa"])

const BLOCKED_HOSTNAME_SUFFIXES = [
	".local",
	".internal",
	".localhost",
	".arpa",
	".home.arpa"
] as const

const INDEX_PAGE_SEGMENTS = new Set([
	"index",
	"index.html",
	"index.htm",
	"index.php",
	"index.aspx",
	"default.html",
	"default.htm"
])

const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
	mdash: "\u2014",
	ndash: "\u2013",
	rsquo: "\u2019",
	lsquo: "\u2018",
	rdquo: "\u201D",
	ldquo: "\u201C",
	hellip: "\u2026",
	copy: "\u00A9",
	times: "\u00D7",
	middot: "\u00B7",
	bull: "\u2022"
}

const stripAsciiControlChars = (value: string): string => {
	let result = ""
	for (let index = 0; index < value.length; index += 1) {
		const code = value.charCodeAt(index)
		if (code > 0x1f && code !== 0x7f) {
			result += value[index] ?? ""
		}
	}
	return result
}

const replaceWhitespaceAndStripControlChars = (value: string): string => {
	let result = ""
	for (let index = 0; index < value.length; index += 1) {
		const code = value.charCodeAt(index)
		if (code === 0x09 || code === 0x0a || code === 0x0d) {
			result += " "
		} else if (code > 0x1f && code !== 0x7f) {
			result += value[index] ?? ""
		}
	}
	return result
}

const normalizeMetadataText = (
	value: string | undefined,
	maxLength: number
): string | undefined => {
	if (value === undefined) {
		return undefined
	}
	const collapsed = replaceWhitespaceAndStripControlChars(value).replace(/\s+/g, " ").trim()
	if (collapsed.length === 0) {
		return undefined
	}
	if (collapsed.length <= maxLength) {
		return collapsed
	}
	return collapsed.slice(0, maxLength).trimEnd()
}

const parseUrlSafe = (raw: string, base?: string | undefined): URL | null => {
	if (base !== undefined) {
		if (!URL.canParse(raw, base)) {
			return null
		}
		return new URL(raw, base)
	}
	if (!URL.canParse(raw)) {
		return null
	}
	return new URL(raw)
}

const normalizeHostnameForCheck = (hostname: string): string =>
	hostname
		.trim()
		.toLowerCase()
		.replace(/^\[|\]$/g, "")
		.replace(/\.+$/, "")

const hasBlockedHostnameSuffix = (normalizedHostname: string): boolean =>
	BLOCKED_EXACT_HOSTNAMES.has(normalizedHostname) ||
	BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => normalizedHostname.endsWith(suffix))

const decodeUriComponentSafe = (segment: string): string => {
	const decodedOpt = Effect.runSync(
		Effect.try(() => decodeURIComponent(segment)).pipe(Effect.option)
	)
	return Option.isSome(decodedOpt) ? decodedOpt.value : segment
}

const deriveSiteNameFromHostname = (hostname: string): string => {
	const clean = hostname.trim().toLowerCase().replace(/\.+$/, "")
	const withoutWww = clean.startsWith("www.") ? clean.slice(4) : clean
	const candidate = withoutWww.length > 0 ? withoutWww : clean
	return normalizeMetadataText(candidate, MAX_SITE_NAME_LENGTH) ?? candidate
}

const deriveFallbackTitleFromUrl = (parsed: URL, siteName: string): string => {
	const segments = parsed.pathname
		.split("/")
		.map((part) => part.trim())
		.filter((part) => part.length > 0)

	let chosenSegment: string | undefined
	for (let index = segments.length - 1; index >= 0; index -= 1) {
		const rawSegment = segments[index]
		if (rawSegment === undefined) {
			continue
		}
		if (!INDEX_PAGE_SEGMENTS.has(rawSegment.toLowerCase())) {
			chosenSegment = rawSegment
			break
		}
	}

	if (chosenSegment !== undefined) {
		const decoded = decodeUriComponentSafe(chosenSegment)
		const withoutWebExt = decoded.replace(/\.(?:html?|php|aspx?)$/i, "")
		const readable = normalizeMetadataText(withoutWebExt.replace(/[-_+]+/g, " "), MAX_TITLE_LENGTH)
		if (readable !== undefined) {
			return readable
		}
	}

	return normalizeMetadataText(siteName, MAX_TITLE_LENGTH) ?? siteName
}

const decodeHtmlEntities = (value: string): string =>
	value.replace(
		/&(?:#x([0-9a-fA-F]{1,6})|#([0-9]{1,7})|([a-zA-Z]{2,8}));/g,
		(
			match: string,
			hexDigits: string | undefined,
			decDigits: string | undefined,
			named: string | undefined
		) => {
			if (hexDigits !== undefined) {
				const codePoint = Number.parseInt(hexDigits, 16)
				if (
					Number.isFinite(codePoint) &&
					codePoint > 0 &&
					codePoint <= 0x10ffff &&
					(codePoint < 0xd800 || codePoint > 0xdfff)
				) {
					return String.fromCodePoint(codePoint)
				}
				return match
			}
			if (decDigits !== undefined) {
				const codePoint = Number.parseInt(decDigits, 10)
				if (
					Number.isFinite(codePoint) &&
					codePoint > 0 &&
					codePoint <= 0x10ffff &&
					(codePoint < 0xd800 || codePoint > 0xdfff)
				) {
					return String.fromCodePoint(codePoint)
				}
				return match
			}
			if (named !== undefined) {
				const mapped = NAMED_HTML_ENTITIES[named.toLowerCase()]
				if (mapped !== undefined) {
					return mapped
				}
			}
			return match
		}
	)

const isAsciiWhitespace = (code: number): boolean =>
	code === 0x20 || code === 0x09 || code === 0x0a || code === 0x0d || code === 0x0c

const isTagNameChar = (code: number): boolean =>
	(code >= 0x61 && code <= 0x7a) ||
	(code >= 0x41 && code <= 0x5a) ||
	(code >= 0x30 && code <= 0x39) ||
	code === 0x2d

const isAttrNameChar = (code: number): boolean =>
	(code >= 0x61 && code <= 0x7a) ||
	(code >= 0x41 && code <= 0x5a) ||
	(code >= 0x30 && code <= 0x39) ||
	code === 0x2d ||
	code === 0x5f ||
	code === 0x3a

// Fold ASCII A-Z only so UTF-16 indices stay aligned 1:1 with the original slice
// even when input contains characters whose Unicode lowercasing expands (e.g. U+0130).
const asciiLowerCase = (source: string): string => {
	let out = ""
	let chunkStart = 0
	for (let i = 0; i < source.length; i += 1) {
		const code = source.charCodeAt(i)
		if (code >= 0x41 && code <= 0x5a) {
			if (i > chunkStart) {
				out += source.slice(chunkStart, i)
			}
			out += String.fromCharCode(code + 32)
			chunkStart = i + 1
		}
	}
	if (chunkStart === 0) {
		return source
	}
	return chunkStart < source.length ? out + source.slice(chunkStart) : out
}

const findTagCloseIndex = (source: string, startIndex: number): number => {
	let quoteChar = 0
	let expectingValue = false
	let inUnquotedValue = false
	for (let index = startIndex; index < source.length; index += 1) {
		const code = source.charCodeAt(index)
		if (quoteChar !== 0) {
			if (code === quoteChar) {
				quoteChar = 0
			}
			continue
		}
		if (code === 0x3e) {
			return index
		}
		if (isAsciiWhitespace(code)) {
			inUnquotedValue = false
			continue
		}
		if (expectingValue) {
			expectingValue = false
			if (code === 0x22 || code === 0x27) {
				quoteChar = code
			} else {
				inUnquotedValue = true
			}
			continue
		}
		if (inUnquotedValue) {
			continue
		}
		if (code === 0x3d) {
			expectingValue = true
		}
	}
	return -1
}

const parseHtmlTagAttributes = (attrSource: string): Map<string, string> => {
	const attrs = new Map<string, string>()
	let index = 0
	const len = attrSource.length

	while (index < len) {
		while (
			index < len &&
			(isAsciiWhitespace(attrSource.charCodeAt(index)) || attrSource.charCodeAt(index) === 0x2f)
		) {
			index += 1
		}
		if (index >= len) {
			break
		}

		const nameStart = index
		while (index < len && isAttrNameChar(attrSource.charCodeAt(index))) {
			index += 1
		}
		if (index === nameStart) {
			index += 1
			continue
		}
		const name = attrSource.slice(nameStart, index).toLowerCase()

		while (index < len && isAsciiWhitespace(attrSource.charCodeAt(index))) {
			index += 1
		}

		if (index >= len || attrSource.charCodeAt(index) !== 0x3d) {
			if (!attrs.has(name)) {
				attrs.set(name, "")
			}
			continue
		}

		index += 1
		while (index < len && isAsciiWhitespace(attrSource.charCodeAt(index))) {
			index += 1
		}
		if (index >= len) {
			break
		}

		const quoteCode = attrSource.charCodeAt(index)
		let rawValue = ""
		if (quoteCode === 0x22 || quoteCode === 0x27) {
			index += 1
			const valueStart = index
			while (index < len && attrSource.charCodeAt(index) !== quoteCode) {
				index += 1
			}
			rawValue = attrSource.slice(valueStart, index)
			if (index < len) {
				index += 1
			}
		} else {
			const valueStart = index
			while (
				index < len &&
				!isAsciiWhitespace(attrSource.charCodeAt(index)) &&
				attrSource.charCodeAt(index) !== 0x3e
			) {
				index += 1
			}
			rawValue = attrSource.slice(valueStart, index)
		}

		if (!attrs.has(name)) {
			attrs.set(name, decodeHtmlEntities(rawValue))
		}
	}

	return attrs
}

const findClosingTagStart = (lowerSource: string, tagName: string, fromIndex: number): number => {
	const needle = `</${tagName}`
	let cursor = fromIndex
	while (cursor < lowerSource.length) {
		const found = lowerSource.indexOf(needle, cursor)
		if (found === -1) {
			return -1
		}
		const afterIndex = found + needle.length
		if (afterIndex >= lowerSource.length) {
			return found
		}
		const nextCode = lowerSource.charCodeAt(afterIndex)
		if (isAsciiWhitespace(nextCode) || nextCode === 0x3e) {
			return found
		}
		cursor = afterIndex
	}
	return -1
}

const resolvePublicCandidateUrl = (rawCandidate: string, baseUrl: string): string | undefined => {
	const cleaned = stripAsciiControlChars(rawCandidate).trim()
	if (cleaned.length === 0) {
		return undefined
	}
	const resolved = parseUrlSafe(cleaned, baseUrl)
	if (resolved === null) {
		return undefined
	}
	const validated = validatePublicLinkPreviewUrl(resolved.href)
	return validated.ok ? validated.url : undefined
}

const pickFirstValidCandidateUrl = (
	candidates: ReadonlyArray<string>,
	baseUrl: string
): string | undefined => {
	for (const candidate of candidates) {
		const valid = resolvePublicCandidateUrl(candidate, baseUrl)
		if (valid !== undefined) {
			return valid
		}
	}
	return undefined
}

const buildMetadataRecord = (fields: {
	readonly url: string
	readonly title: string
	readonly description?: string | undefined
	readonly siteName?: string | undefined
	readonly imageUrl?: string | undefined
	readonly faviconUrl?: string | undefined
}): LinkPreviewMetadata => ({
	url: fields.url,
	title: fields.title,
	...(fields.description !== undefined ? { description: fields.description } : {}),
	...(fields.siteName !== undefined ? { siteName: fields.siteName } : {}),
	...(fields.imageUrl !== undefined ? { imageUrl: fields.imageUrl } : {}),
	...(fields.faviconUrl !== undefined ? { faviconUrl: fields.faviconUrl } : {})
})

export const validatePublicLinkPreviewUrl = (
	rawUrl: string
): PublicLinkPreviewUrlValidationResult => {
	const cleaned = stripAsciiControlChars(rawUrl).trim()
	if (cleaned.length === 0) {
		return { ok: false, reason: "empty_url" }
	}
	if (cleaned.length > MAX_LINK_PREVIEW_URL_LENGTH) {
		return { ok: false, reason: "url_too_long" }
	}
	const parsed = parseUrlSafe(cleaned)
	if (parsed === null) {
		return { ok: false, reason: "invalid_url" }
	}
	if (parsed.protocol !== "https:") {
		return { ok: false, reason: "https_required" }
	}
	if (parsed.username.length > 0 || parsed.password.length > 0) {
		return { ok: false, reason: "credentials_disallowed" }
	}
	if (parsed.port !== "" && parsed.port !== "443") {
		return { ok: false, reason: "non_default_port_disallowed" }
	}
	const normalizedHostname = normalizeHostnameForCheck(parsed.hostname)
	if (
		normalizedHostname.length === 0 ||
		isPrivateOrMetadataHostname(parsed.hostname) ||
		hasBlockedHostnameSuffix(normalizedHostname)
	) {
		return { ok: false, reason: "private_or_metadata_host" }
	}
	if (
		!normalizedHostname.includes(".") ||
		normalizedHostname.startsWith(".") ||
		normalizedHostname.includes("..")
	) {
		return { ok: false, reason: "invalid_public_hostname" }
	}
	return {
		ok: true,
		url: parsed.href,
		hostname: parsed.hostname
	}
}

export const buildFallbackLinkPreviewMetadata = (rawUrl: string): LinkPreviewMetadata | null => {
	const validated = validatePublicLinkPreviewUrl(rawUrl)
	if (!validated.ok) {
		return null
	}
	const parsed = parseUrlSafe(validated.url)
	if (parsed === null) {
		return null
	}
	const siteName = deriveSiteNameFromHostname(validated.hostname)
	const title = deriveFallbackTitleFromUrl(parsed, siteName)
	const faviconUrl = `https://${validated.hostname}/favicon.ico`
	return buildMetadataRecord({
		url: validated.url,
		title,
		siteName,
		faviconUrl
	})
}

export const parseOpenGraphHtml = (html: string, pageUrl: string): LinkPreviewMetadata => {
	const validatedPage = validatePublicLinkPreviewUrl(pageUrl)
	const fallback = validatedPage.ok ? buildFallbackLinkPreviewMetadata(validatedPage.url) : null

	const scanSlice = html.length > MAX_HTML_SCAN_CHARS ? html.slice(0, MAX_HTML_SCAN_CHARS) : html
	const lowerScanSlice = asciiLowerCase(scanSlice)
	let noMoreClosingTitle = false

	let ogTitle: string | undefined
	let twitterTitle: string | undefined
	let htmlTitle: string | undefined
	let ogDescription: string | undefined
	let twitterDescription: string | undefined
	let metaDescription: string | undefined
	let ogSiteName: string | undefined

	const ogImageCandidates: Array<string> = []
	const twitterImageCandidates: Array<string> = []
	const iconCandidates: Array<string> = []
	const appleTouchIconCandidates: Array<string> = []

	let cursor = 0
	const len = scanSlice.length

	while (cursor < len) {
		const openIndex = scanSlice.indexOf("<", cursor)
		if (openIndex === -1) {
			break
		}

		if (scanSlice.startsWith("<!--", openIndex)) {
			const commentEnd = scanSlice.indexOf("-->", openIndex + 4)
			if (commentEnd === -1) {
				break
			}
			cursor = commentEnd + 3
			continue
		}

		if (openIndex + 1 >= len) {
			break
		}

		const nextCharCode = scanSlice.charCodeAt(openIndex + 1)
		if (nextCharCode === 0x2f) {
			let closeNameEnd = openIndex + 2
			while (closeNameEnd < len && isTagNameChar(scanSlice.charCodeAt(closeNameEnd))) {
				closeNameEnd += 1
			}
			const closeTagName = lowerScanSlice.slice(openIndex + 2, closeNameEnd)
			if (closeTagName === "head") {
				break
			}
			const closeTagEnd = scanSlice.indexOf(">", closeNameEnd)
			if (closeTagEnd === -1) {
				break
			}
			cursor = closeTagEnd + 1
			continue
		}

		if (nextCharCode === 0x21 || nextCharCode === 0x3f) {
			const specialEnd = scanSlice.indexOf(">", openIndex + 2)
			if (specialEnd === -1) {
				break
			}
			cursor = specialEnd + 1
			continue
		}

		let nameEnd = openIndex + 1
		while (nameEnd < len && isTagNameChar(scanSlice.charCodeAt(nameEnd))) {
			nameEnd += 1
		}
		if (nameEnd === openIndex + 1) {
			cursor = openIndex + 1
			continue
		}

		const tagName = lowerScanSlice.slice(openIndex + 1, nameEnd)
		const tagClose = findTagCloseIndex(scanSlice, nameEnd)
		if (tagClose === -1) {
			break
		}

		if (tagName === "body") {
			break
		}

		if (tagName === "script" || tagName === "style") {
			const closeStart = findClosingTagStart(lowerScanSlice, tagName, tagClose + 1)
			if (closeStart === -1) {
				break
			}
			const closeEnd = scanSlice.indexOf(">", closeStart + tagName.length + 2)
			if (closeEnd === -1) {
				break
			}
			cursor = closeEnd + 1
			continue
		}

		if (tagName === "title") {
			if (noMoreClosingTitle) {
				cursor = tagClose + 1
				continue
			}
			const closeStart = findClosingTagStart(lowerScanSlice, "title", tagClose + 1)
			if (closeStart === -1) {
				noMoreClosingTitle = true
				cursor = tagClose + 1
				continue
			}
			if (htmlTitle === undefined) {
				const rawTitleText = decodeHtmlEntities(scanSlice.slice(tagClose + 1, closeStart))
				htmlTitle = normalizeMetadataText(rawTitleText, MAX_TITLE_LENGTH)
			}
			const closeEnd = scanSlice.indexOf(">", closeStart + 7)
			if (closeEnd === -1) {
				break
			}
			cursor = closeEnd + 1
			continue
		}

		if (tagName === "meta") {
			const attrs = parseHtmlTagAttributes(scanSlice.slice(nameEnd, tagClose))
			const rawContent = attrs.get("content")
			if (rawContent !== undefined) {
				const propertyKey = attrs.get("property")?.trim().toLowerCase() ?? ""
				const nameKey = attrs.get("name")?.trim().toLowerCase() ?? ""
				const keys = [propertyKey, nameKey].filter((key) => key.length > 0)

				for (const key of keys) {
					if (key === "og:title" && ogTitle === undefined) {
						ogTitle = normalizeMetadataText(rawContent, MAX_TITLE_LENGTH)
					} else if (key === "twitter:title" && twitterTitle === undefined) {
						twitterTitle = normalizeMetadataText(rawContent, MAX_TITLE_LENGTH)
					} else if (key === "og:description" && ogDescription === undefined) {
						ogDescription = normalizeMetadataText(rawContent, MAX_DESCRIPTION_LENGTH)
					} else if (key === "twitter:description" && twitterDescription === undefined) {
						twitterDescription = normalizeMetadataText(rawContent, MAX_DESCRIPTION_LENGTH)
					} else if (key === "description" && metaDescription === undefined) {
						metaDescription = normalizeMetadataText(rawContent, MAX_DESCRIPTION_LENGTH)
					} else if (key === "og:site_name" && ogSiteName === undefined) {
						ogSiteName = normalizeMetadataText(rawContent, MAX_SITE_NAME_LENGTH)
					} else if (
						key === "og:image:secure_url" ||
						key === "og:image" ||
						key === "og:image:url"
					) {
						ogImageCandidates.push(rawContent)
					} else if (key === "twitter:image" || key === "twitter:image:src") {
						twitterImageCandidates.push(rawContent)
					}
				}
			}
			cursor = tagClose + 1
			continue
		}

		if (tagName === "link") {
			const attrs = parseHtmlTagAttributes(scanSlice.slice(nameEnd, tagClose))
			const rawRel = attrs.get("rel")?.trim().toLowerCase() ?? ""
			const rawHref = attrs.get("href")
			if (rawRel.length > 0 && rawHref !== undefined && rawHref.trim().length > 0) {
				const relTokens = rawRel.split(/\s+/).filter((token) => token.length > 0)
				if (relTokens.includes("icon")) {
					iconCandidates.push(rawHref)
				} else if (
					relTokens.includes("apple-touch-icon") ||
					relTokens.includes("apple-touch-icon-precomposed")
				) {
					appleTouchIconCandidates.push(rawHref)
				}
			}
			cursor = tagClose + 1
			continue
		}

		cursor = tagClose + 1
	}

	const canonicalUrl = validatedPage.ok ? validatedPage.url : pageUrl.trim()
	const fallbackTitle = fallback?.title ?? canonicalUrl
	const title = ogTitle ?? twitterTitle ?? htmlTitle ?? fallbackTitle
	const description = ogDescription ?? twitterDescription ?? metaDescription
	const siteName = ogSiteName ?? fallback?.siteName

	const imageUrl = validatedPage.ok
		? (pickFirstValidCandidateUrl(ogImageCandidates, validatedPage.url) ??
			pickFirstValidCandidateUrl(twitterImageCandidates, validatedPage.url))
		: undefined

	const faviconUrl = validatedPage.ok
		? (pickFirstValidCandidateUrl(iconCandidates, validatedPage.url) ??
			pickFirstValidCandidateUrl(appleTouchIconCandidates, validatedPage.url) ??
			fallback?.faviconUrl)
		: undefined

	return buildMetadataRecord({
		url: canonicalUrl,
		title,
		description,
		siteName,
		imageUrl,
		faviconUrl
	})
}

const sanitizeComarkTextAttribute = (
	value: string | undefined,
	maxLength: number
): string | undefined => {
	if (value === undefined) {
		return undefined
	}
	const sanitized = value
		.replaceAll("\\", "")
		.replaceAll('"', "'")
		.replaceAll("{", "")
		.replaceAll("}", "")
	return normalizeMetadataText(sanitized, maxLength)
}

const sanitizeComarkUrlAttribute = (value: string | undefined): string | undefined => {
	if (value === undefined) {
		return undefined
	}
	const cleaned = stripAsciiControlChars(value)
		.trim()
		.replaceAll("\\", "%5C")
		.replaceAll('"', "%22")
		.replaceAll("{", "%7B")
		.replaceAll("}", "%7D")
	return cleaned.length > 0 ? cleaned : undefined
}

export const formatLinkPreviewComarkBlock = (meta: LinkPreviewMetadata): string => {
	const validatedUrl = validatePublicLinkPreviewUrl(meta.url)
	if (!validatedUrl.ok) {
		return ""
	}
	const safeUrl = sanitizeComarkUrlAttribute(validatedUrl.url)
	if (safeUrl === undefined) {
		return ""
	}
	const fallbackTitle = deriveSiteNameFromHostname(validatedUrl.hostname)
	const safeTitle =
		sanitizeComarkTextAttribute(meta.title, MAX_TITLE_LENGTH) ??
		sanitizeComarkTextAttribute(fallbackTitle, MAX_TITLE_LENGTH) ??
		safeUrl
	const safeDescription = sanitizeComarkTextAttribute(meta.description, MAX_DESCRIPTION_LENGTH)
	const safeSite = sanitizeComarkTextAttribute(meta.siteName, MAX_SITE_NAME_LENGTH)
	const validatedImage =
		meta.imageUrl !== undefined ? validatePublicLinkPreviewUrl(meta.imageUrl) : undefined
	const safeImage =
		validatedImage?.ok === true ? sanitizeComarkUrlAttribute(validatedImage.url) : undefined
	const validatedFavicon =
		meta.faviconUrl !== undefined ? validatePublicLinkPreviewUrl(meta.faviconUrl) : undefined
	const safeFavicon =
		validatedFavicon?.ok === true ? sanitizeComarkUrlAttribute(validatedFavicon.url) : undefined

	const attrs: Array<string> = [`url="${safeUrl}"`, `title="${safeTitle}"`]
	if (safeDescription !== undefined) {
		attrs.push(`description="${safeDescription}"`)
	}
	if (safeSite !== undefined) {
		attrs.push(`site="${safeSite}"`)
	}
	if (safeImage !== undefined) {
		attrs.push(`image="${safeImage}"`)
	}
	if (safeFavicon !== undefined) {
		attrs.push(`favicon="${safeFavicon}"`)
	}

	return `::link-preview{${attrs.join(" ")}}\n::`
}

const findComarkClosingBraceIndex = (source: string, startIndex: number): number => {
	let quoteChar = 0
	for (let index = startIndex; index < source.length; index += 1) {
		const code = source.charCodeAt(index)
		if (quoteChar !== 0) {
			if (code === 0x5c && index + 1 < source.length) {
				index += 1
				continue
			}
			if (code === quoteChar) {
				quoteChar = 0
			}
			continue
		}
		if (code === 0x22 || code === 0x27) {
			quoteChar = code
			continue
		}
		if (code === 0x7d) {
			return index
		}
		if (code === 0x0a || code === 0x0d) {
			return -1
		}
	}
	return -1
}

const parseComarkAttributes = (attrSource: string): Map<string, string> => {
	const attrs = new Map<string, string>()
	let index = 0
	const len = attrSource.length

	while (index < len) {
		while (index < len && isAsciiWhitespace(attrSource.charCodeAt(index))) {
			index += 1
		}
		if (index >= len) {
			break
		}

		const keyStart = index
		while (index < len && isAttrNameChar(attrSource.charCodeAt(index))) {
			index += 1
		}
		if (index === keyStart) {
			index += 1
			continue
		}
		const key = attrSource.slice(keyStart, index).toLowerCase()

		while (index < len && isAsciiWhitespace(attrSource.charCodeAt(index))) {
			index += 1
		}
		if (index >= len || attrSource.charCodeAt(index) !== 0x3d) {
			continue
		}

		index += 1
		while (index < len && isAsciiWhitespace(attrSource.charCodeAt(index))) {
			index += 1
		}
		if (index >= len) {
			break
		}

		const quoteCode = attrSource.charCodeAt(index)
		let value = ""
		if (quoteCode === 0x22 || quoteCode === 0x27) {
			index += 1
			while (index < len) {
				const ch = attrSource.charCodeAt(index)
				if (ch === 0x5c && index + 1 < len) {
					value += attrSource[index + 1] ?? ""
					index += 2
					continue
				}
				if (ch === quoteCode) {
					index += 1
					break
				}
				value += attrSource[index] ?? ""
				index += 1
			}
		} else {
			const valStart = index
			while (index < len && !isAsciiWhitespace(attrSource.charCodeAt(index))) {
				index += 1
			}
			value = attrSource.slice(valStart, index)
		}

		if (!attrs.has(key)) {
			attrs.set(key, value)
		}
	}

	return attrs
}

export interface MatchedLinkPreviewBlockLines {
	readonly openLineIndex: number
	readonly closeLineIndex: number
	readonly colonCount: number
	readonly hasClosingFence: boolean
}

const LINK_PREVIEW_OPEN_LINE_RE = /^(:{2,})link-preview\{.*\}$/
const LINK_PREVIEW_CLOSE_LINE_RE = /^:{2,}$/
const LINK_PREVIEW_BLANK_LINE_RE = /^[ \t]*$/

export const matchLinkPreviewBlockAtLine = (
	lines: ReadonlyArray<string>,
	startIndex: number
): MatchedLinkPreviewBlockLines | null => {
	const line = lines[startIndex]
	if (line === undefined) {
		return null
	}
	const trimmed = line.trim()
	const openMatch = trimmed.match(LINK_PREVIEW_OPEN_LINE_RE)
	if (openMatch === null) {
		return null
	}
	const colonCount = (openMatch[1] ?? "::").length
	let scanIdx = startIndex + 1
	while (scanIdx < lines.length && LINK_PREVIEW_BLANK_LINE_RE.test(lines[scanIdx] ?? "")) {
		scanIdx += 1
	}
	const closeCandidate = lines[scanIdx]
	const closeTrimmed = closeCandidate?.trim() ?? ""
	if (
		closeCandidate !== undefined &&
		LINK_PREVIEW_CLOSE_LINE_RE.test(closeTrimmed) &&
		closeTrimmed.length === colonCount
	) {
		return {
			openLineIndex: startIndex,
			closeLineIndex: scanIdx,
			colonCount,
			hasClosingFence: true
		}
	}
	return {
		openLineIndex: startIndex,
		closeLineIndex: startIndex,
		colonCount,
		hasClosingFence: false
	}
}

export const parseLinkPreviewComarkBlock = (blockText: string): LinkPreviewMetadata | null => {
	const trimmed = blockText.trim()
	if (trimmed.length === 0) {
		return null
	}

	let colonCount = 0
	while (colonCount < trimmed.length && trimmed.charCodeAt(colonCount) === 0x3a) {
		colonCount += 1
	}
	if (colonCount < 2) {
		return null
	}

	const directivePrefix = "link-preview{"
	if (!trimmed.startsWith(directivePrefix, colonCount)) {
		return null
	}

	const attrStart = colonCount + directivePrefix.length
	const closeBraceIndex = findComarkClosingBraceIndex(trimmed, attrStart)
	if (closeBraceIndex === -1) {
		return null
	}

	const remainder = trimmed.slice(closeBraceIndex + 1)
	if (remainder.length > 0) {
		const trimmedRemainder = remainder.trim()
		if (trimmedRemainder.length > 0) {
			const hasNewline = remainder.includes("\n") || remainder.includes("\r")
			if (!hasNewline) {
				return null
			}
			let closeColons = 0
			while (
				closeColons < trimmedRemainder.length &&
				trimmedRemainder.charCodeAt(closeColons) === 0x3a
			) {
				closeColons += 1
			}
			if (closeColons < colonCount || closeColons !== trimmedRemainder.length) {
				return null
			}
		}
	}

	const attrs = parseComarkAttributes(trimmed.slice(attrStart, closeBraceIndex))
	const rawUrl = attrs.get("url")
	if (rawUrl === undefined) {
		return null
	}
	const validatedUrl = validatePublicLinkPreviewUrl(rawUrl)
	if (!validatedUrl.ok) {
		return null
	}

	const fallback = buildFallbackLinkPreviewMetadata(validatedUrl.url)
	const title =
		normalizeMetadataText(attrs.get("title"), MAX_TITLE_LENGTH) ??
		fallback?.title ??
		deriveSiteNameFromHostname(validatedUrl.hostname)
	const description = normalizeMetadataText(attrs.get("description"), MAX_DESCRIPTION_LENGTH)
	const siteName = normalizeMetadataText(
		attrs.get("site") ?? attrs.get("sitename"),
		MAX_SITE_NAME_LENGTH
	)

	const rawImage = attrs.get("image") ?? attrs.get("imageurl")
	const validatedImage = rawImage !== undefined ? validatePublicLinkPreviewUrl(rawImage) : undefined
	const imageUrl = validatedImage?.ok === true ? validatedImage.url : undefined

	const rawFavicon = attrs.get("favicon") ?? attrs.get("faviconurl")
	const validatedFavicon =
		rawFavicon !== undefined ? validatePublicLinkPreviewUrl(rawFavicon) : undefined
	const faviconUrl = validatedFavicon?.ok === true ? validatedFavicon.url : undefined

	return buildMetadataRecord({
		url: validatedUrl.url,
		title,
		description,
		siteName,
		imageUrl,
		faviconUrl
	})
}
