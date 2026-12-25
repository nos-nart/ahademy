import { Schema } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	buildFallbackLinkPreviewMetadata,
	formatLinkPreviewComarkBlock,
	LinkPreviewMetadata,
	matchLinkPreviewBlockAtLine,
	MAX_LINK_PREVIEW_HTML_BYTES,
	parseLinkPreviewComarkBlock,
	parseOpenGraphHtml,
	validatePublicLinkPreviewUrl
} from "../src/index"

describe("validatePublicLinkPreviewUrl", () => {
	it("accepts valid public HTTPS URLs and strips surrounding whitespace and ASCII control chars", () => {
		const valid = validatePublicLinkPreviewUrl(
			"  \thttps://www.khanacademy.org:443/math/calculus-1?unit=2#intro\r\n "
		)
		expect(valid).toEqual({
			ok: true,
			url: "https://www.khanacademy.org/math/calculus-1?unit=2#intro",
			hostname: "www.khanacademy.org"
		})
	})

	it("rejects empty, malformed, and overly long URLs", () => {
		expect(validatePublicLinkPreviewUrl("").ok).toBe(false)
		expect(validatePublicLinkPreviewUrl("   \t\n\u0000 ").ok).toBe(false)
		expect(validatePublicLinkPreviewUrl("not a url").ok).toBe(false)

		const tooLong = `https://example.com/${"a".repeat(2_050)}`
		const longResult = validatePublicLinkPreviewUrl(tooLong)
		expect(longResult.ok).toBe(false)
		if (!longResult.ok) {
			expect(longResult.reason).toBe("url_too_long")
		}
	})

	it("rejects non-HTTPS schemes, embedded credentials, and non-default ports", () => {
		for (const candidate of [
			"http://example.com/article",
			"javascript:alert(1)",
			"data:text/html,<h1>Hi</h1>",
			"file:///etc/passwd",
			"ftp://example.com/file.txt"
		]) {
			const res = validatePublicLinkPreviewUrl(candidate)
			expect(res.ok, candidate).toBe(false)
			if (!res.ok) {
				expect(res.reason).toBe("https_required")
			}
		}

		for (const credUrl of [
			"https://user:pass@example.com/secret",
			"https://user@example.com/secret"
		]) {
			const res = validatePublicLinkPreviewUrl(credUrl)
			expect(res.ok, credUrl).toBe(false)
			if (!res.ok) {
				expect(res.reason).toBe("credentials_disallowed")
			}
		}

		for (const portUrl of [
			"https://example.com:8443/article",
			"https://example.com:80/article",
			"https://example.com:3000/article"
		]) {
			const res = validatePublicLinkPreviewUrl(portUrl)
			expect(res.ok, portUrl).toBe(false)
			if (!res.ok) {
				expect(res.reason).toBe("non_default_port_disallowed")
			}
		}
	})

	it("rejects loopback, RFC1918 private, CGNAT, link-local, metadata, IPv6 private, single-label, and internal hosts", () => {
		const blockedUrls = [
			"https://localhost/admin",
			"https://sub.localhost/admin",
			"https://localhost./admin",
			"https://127.0.0.1/",
			"https://127.0.0.2/secret",
			"https://0x7f000001/",
			"https://2130706433/",
			"https://[::1]/",
			"https://[::ffff:127.0.0.1]/",
			"https://10.0.0.1/internal",
			"https://172.16.0.1/internal",
			"https://172.31.255.254/internal",
			"https://192.168.1.10/router",
			"https://100.64.0.1/cgnat",
			"https://169.254.169.254/latest/meta-data/",
			"https://[::ffff:169.254.169.254]/latest/meta-data/",
			"https://0.0.0.0/",
			"https://224.0.0.1/",
			"https://[fc00::1]/",
			"https://[fd12:3456::1]/",
			"https://[fe80::1]/",
			"https://[::]/",
			"https://metadata.google.internal/computeMetadata/v1/",
			"https://service.internal/status",
			"https://printer.local/panel",
			"https://router.home.arpa/login",
			"https://1.0.0.127.in-addr.arpa/",
			"https://intranet/dashboard",
			"https://intranet./dashboard"
		]

		for (const blocked of blockedUrls) {
			const result = validatePublicLinkPreviewUrl(blocked)
			expect(result.ok, blocked).toBe(false)
		}
	})
})

describe("buildFallbackLinkPreviewMetadata", () => {
	it("returns null for invalid or blocked URLs", () => {
		expect(buildFallbackLinkPreviewMetadata("http://example.com")).toBeNull()
		expect(buildFallbackLinkPreviewMetadata("https://169.254.169.254/meta")).toBeNull()
	})

	it("derives readable title, siteName without www, and origin faviconUrl", () => {
		expect(
			buildFallbackLinkPreviewMetadata(
				"https://www.khanacademy.org/science/physics/newton-laws-of-motion.html"
			)
		).toEqual({
			url: "https://www.khanacademy.org/science/physics/newton-laws-of-motion.html",
			title: "newton laws of motion",
			siteName: "khanacademy.org",
			faviconUrl: "https://www.khanacademy.org/favicon.ico"
		})

		expect(buildFallbackLinkPreviewMetadata("https://docs.effect.website/")).toEqual({
			url: "https://docs.effect.website/",
			title: "docs.effect.website",
			siteName: "docs.effect.website",
			faviconUrl: "https://docs.effect.website/favicon.ico"
		})

		expect(
			buildFallbackLinkPreviewMetadata("https://example.org/notes/Ch%C6%B0%C6%A1ng_1/index.html")
		).toEqual({
			url: "https://example.org/notes/Ch%C6%B0%C6%A1ng_1/index.html",
			title: "Chương 1",
			siteName: "example.org",
			faviconUrl: "https://example.org/favicon.ico"
		})
	})
})

describe("parseOpenGraphHtml", () => {
	it("extracts OpenGraph metadata, resolves relative image/icon URLs, and decodes HTML entities", () => {
		const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <!-- <meta property="og:title" content="Ignored Comment Title" /> -->
    <title>Fallback HTML &amp; Title</title>
    <meta content="Newton&#39;s Laws &amp; Kinematics &gt; Basics" property="og:title" />
    <meta property="og:description" content="Explore force, mass, &quot;acceleration&quot; &#x27;F = ma&#x27;&nbsp;and momentum." />
    <meta property="og:site_name" content="Ahademy Physics &amp;amp; Lab" />
    <meta property="og:image" content="/assets/og/newton.png" />
    <link rel="shortcut icon" href="/static/icon-32.png" />
  </head>
  <body>
    <svg><title>Body SVG Title Should Be Ignored</title></svg>
  </body>
</html>`

		const parsed = parseOpenGraphHtml(html, "https://www.physics.example.edu/lessons/newton")
		expect(parsed).toEqual({
			url: "https://www.physics.example.edu/lessons/newton",
			title: "Newton's Laws & Kinematics > Basics",
			description: "Explore force, mass, \"acceleration\" 'F = ma' and momentum.",
			siteName: "Ahademy Physics &amp; Lab",
			imageUrl: "https://www.physics.example.edu/assets/og/newton.png",
			faviconUrl: "https://www.physics.example.edu/static/icon-32.png"
		})
	})

	it("follows fallback precedence for title, description, siteName, image, and favicon", () => {
		const twitterHtml = `<html><head>
			<title>HTML Title</title>
			<meta name="twitter:title" content="Twitter Title" />
			<meta name="twitter:description" content="Twitter Description" />
			<meta name="description" content="Meta Description" />
			<meta name="twitter:image" content="//cdn.example.edu/card.webp" />
			<link rel="apple-touch-icon" href="/apple-icon.png" />
		</head><body></body></html>`

		expect(parseOpenGraphHtml(twitterHtml, "https://www.example.edu/course/1")).toEqual({
			url: "https://www.example.edu/course/1",
			title: "Twitter Title",
			description: "Twitter Description",
			siteName: "example.edu",
			imageUrl: "https://cdn.example.edu/card.webp",
			faviconUrl: "https://www.example.edu/apple-icon.png"
		})

		const plainHtml = `<html><head>
			<script>const x = "<title>Fake Script Title</title>"</script>
			<title>  Plain\n\tPage   Title </title>
			<meta name="description" content="Meta fallback description" />
		</head><body><svg><title>SVG Icon</title></svg></body></html>`

		expect(parseOpenGraphHtml(plainHtml, "https://learn.example.org/topic")).toEqual({
			url: "https://learn.example.org/topic",
			title: "Plain Page Title",
			description: "Meta fallback description",
			siteName: "learn.example.org",
			faviconUrl: "https://learn.example.org/favicon.ico"
		})
	})

	it("drops private, metadata, and non-HTTPS og:image and favicon URLs", () => {
		const html = `<html><head>
			<meta property="og:title" content="Safe Page" />
			<meta property="og:image" content="http://cdn.example.com/insecure.png" />
			<meta name="twitter:image" content="https://169.254.169.254/latest/meta-data" />
			<link rel="icon" href="https://127.0.0.1/internal.ico" />
			<link rel="apple-touch-icon" href="javascript:alert(1)" />
		</head></html>`

		const parsed = parseOpenGraphHtml(html, "https://example.com/safe")
		expect(parsed.imageUrl).toBeUndefined()
		expect(parsed.faviconUrl).toBe("https://example.com/favicon.ico")
	})

	it("enforces length caps and collapses whitespace/newlines without hanging on adversarial HTML", () => {
		const longTitle = `${"A".repeat(220)}\n\nExtra`
		const longDesc = `${"B".repeat(400)}\tExtra`
		const longSite = `${"C".repeat(120)}`
		const adversarial = `<meta ${"x=".repeat(5_000)} property="og:title" content="${longTitle}"><meta property="og:description" content="${longDesc}"><meta property="og:site_name" content="${longSite}">`

		const parsed = parseOpenGraphHtml(adversarial, "https://example.com/perf")
		expect(parsed.title.length).toBeLessThanOrEqual(160)
		expect(parsed.description?.length ?? 0).toBeLessThanOrEqual(320)
		expect(parsed.siteName?.length ?? 0).toBeLessThanOrEqual(80)
		expect(parsed.title).not.toContain("\n")
		expect(parsed.description).not.toContain("\t")
	})

	it("scans OpenGraph tags past 65,536 chars up to MAX_LINK_PREVIEW_HTML_BYTES and decodes extended entities", () => {
		const padding = "x".repeat(75_000)
		const html = `<html><head><!-- ${padding} --><meta property="og:title" content="Newton&rsquo;s Laws &mdash; Motion&hellip;" /><meta property="og:description" content="a &times; b &copy; 2026" /></head><body></body></html>`

		expect(MAX_LINK_PREVIEW_HTML_BYTES).toBe(131_072)
		const parsed = parseOpenGraphHtml(html, "https://example.com/long-head")
		expect(parsed.title).toBe("Newton’s Laws — Motion…")
		expect(parsed.description).toBe("a × b © 2026")
	})
})

describe("Comark ::link-preview codec and Schema", () => {
	it("formats and parses full LinkPreviewMetadata cleanly in round-trip", () => {
		const meta: LinkPreviewMetadata = {
			url: "https://en.wikipedia.org/wiki/Derivative",
			title: "Derivative",
			description: "Rate of change of a function with respect to a variable.",
			siteName: "Wikipedia",
			imageUrl: "https://upload.wikimedia.org/derivative.png",
			faviconUrl: "https://en.wikipedia.org/favicon.ico"
		}

		const encoded = Schema.encodeSync(LinkPreviewMetadata)(meta)
		expect(Schema.decodeUnknownSync(LinkPreviewMetadata)(encoded)).toEqual(meta)

		const block = formatLinkPreviewComarkBlock(meta)
		expect(block).toBe(
			'::link-preview{url="https://en.wikipedia.org/wiki/Derivative" title="Derivative" description="Rate of change of a function with respect to a variable." site="Wikipedia" image="https://upload.wikimedia.org/derivative.png" favicon="https://en.wikipedia.org/favicon.ico"}\n::'
		)
		expect(parseLinkPreviewComarkBlock(block)).toEqual(meta)
	})

	it("escapes quotes, collapses newlines, strips braces, and omits undefined optional attributes", () => {
		const block = formatLinkPreviewComarkBlock({
			url: "https://example.com/math/{algebra}",
			title: 'What is "Calculus"?\n{Intro}',
			description: 'Line 1\nLine 2 with "quotes" and {braces}',
			siteName: undefined,
			imageUrl: "http://insecure.example.com/pic.png",
			faviconUrl: "https://127.0.0.1/icon.ico"
		})

		expect(block).toContain('url="https://example.com/math/%7Balgebra%7D"')
		expect(block).toContain("title=\"What is 'Calculus'? Intro\"")
		expect(block).toContain("description=\"Line 1 Line 2 with 'quotes' and braces\"")
		expect(block).not.toContain("site=")
		expect(block).not.toContain("image=")
		expect(block).not.toContain("favicon=")

		const parsed = parseLinkPreviewComarkBlock(block)
		expect(parsed).toEqual({
			url: "https://example.com/math/%7Balgebra%7D",
			title: "What is 'Calculus'? Intro",
			description: "Line 1 Line 2 with 'quotes' and braces"
		})
	})

	it("parses single-line blocks and strips unsafe image/favicon attributes while rejecting unsafe url", () => {
		const singleLine =
			'::link-preview{url="https://example.com/guide" title="Study Guide" image="https://169.254.169.254/img.png" favicon="http://example.com/favicon.ico"}'
		expect(parseLinkPreviewComarkBlock(singleLine)).toEqual({
			url: "https://example.com/guide",
			title: "Study Guide"
		})

		expect(
			parseLinkPreviewComarkBlock('::link-preview{url="http://127.0.0.1/secret" title="Local"}\n::')
		).toBeNull()
		expect(
			parseLinkPreviewComarkBlock('::link-preview{url="javascript:alert(1)" title="XSS"}\n::')
		).toBeNull()
		expect(parseLinkPreviewComarkBlock('::spoiler{title="Not a preview"}\n::')).toBeNull()
	})

	it("strips backslashes in text, percent-encodes backslashes in URLs, and fails closed on unsafe url", () => {
		const block = formatLinkPreviewComarkBlock({
			url: "https://example.com/search?q=a\\",
			title: "Trailing backslash\\",
			description: "Path C:\\notes\\math\\"
		})
		expect(block).toContain('url="https://example.com/search?q=a%5C"')
		const parsed = parseLinkPreviewComarkBlock(block)
		expect(parsed).toEqual({
			url: "https://example.com/search?q=a%5C",
			title: "Trailing backslash",
			description: "Path C:notesmath"
		})

		expect(
			formatLinkPreviewComarkBlock({
				url: "http://127.0.0.1/internal",
				title: "Local"
			})
		).toBe("")
		expect(
			formatLinkPreviewComarkBlock({
				url: "javascript:alert(1)",
				title: "XSS"
			})
		).toBe("")
	})

	it("matches :: and ::: link-preview blocks across blank lines via matchLinkPreviewBlockAtLine", () => {
		const lines = [
			"Paragraph",
			':::link-preview{url="https://example.com" title="Doc"}',
			"",
			":::",
			'::link-preview{url="https://example.org" title="Single"}'
		]
		expect(matchLinkPreviewBlockAtLine(lines, 0)).toBeNull()
		expect(matchLinkPreviewBlockAtLine(lines, 1)).toEqual({
			openLineIndex: 1,
			closeLineIndex: 3,
			colonCount: 3,
			hasClosingFence: true
		})
		expect(matchLinkPreviewBlockAtLine(lines, 4)).toEqual({
			openLineIndex: 4,
			closeLineIndex: 4,
			colonCount: 2,
			hasClosingFence: false
		})
	})

	it("preserves indices across Turkish U+0130, unquoted apostrophes, unclosed title tags, and nested ::link-preview directives", () => {
		const dottedI = parseOpenGraphHtml(
			'<html><head><!-- İstanbul --><title>Real Title</title><meta property="og:title" content="OG Title"></head></html>',
			"https://example.com/page"
		)
		expect(dottedI.title).toBe("OG Title")

		const unquotedApos = parseOpenGraphHtml(
			'<head><meta name=author content=O\'Reilly><meta property="og:title" content="After Apostrophe"></head>',
			"https://example.com/page"
		)
		expect(unquotedApos.title).toBe("After Apostrophe")

		const t0 = Date.now()
		parseOpenGraphHtml(
			"<title>".repeat(9000) + "</titlex".repeat(8500),
			"https://example.com/page"
		)
		expect(Date.now() - t0).toBeLessThan(500)

		const nested = [
			':::trap-alert{title="Watch"}',
			'::link-preview{url="https://example.com"}',
			":::"
		]
		expect(matchLinkPreviewBlockAtLine(nested, 1)).toEqual({
			openLineIndex: 1,
			closeLineIndex: 1,
			colonCount: 2,
			hasClosingFence: false
		})
	})
})
