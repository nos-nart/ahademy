export type CodeHighlightTokenKind =
	| "kw"
	| "str"
	| "num"
	| "cmt"
	| "fn"
	| "op"
	| "plain"

export interface CodeHighlightToken {
	readonly text: string
	readonly kind: CodeHighlightTokenKind
}

const KEYWORD_SETS: Readonly<Record<string, ReadonlySet<string>>> = {
	python: new Set([
		"def",
		"return",
		"if",
		"elif",
		"else",
		"for",
		"while",
		"in",
		"not",
		"and",
		"or",
		"True",
		"False",
		"None",
		"import",
		"from",
		"as",
		"class",
		"try",
		"except",
		"with",
		"break",
		"continue",
		"pass",
		"yield",
		"range",
		"len",
		"print"
	]),
	sql: new Set([
		"SELECT",
		"FROM",
		"WHERE",
		"JOIN",
		"INNER",
		"LEFT",
		"RIGHT",
		"ON",
		"GROUP",
		"BY",
		"HAVING",
		"ORDER",
		"ASC",
		"DESC",
		"INSERT",
		"INTO",
		"VALUES",
		"UPDATE",
		"SET",
		"DELETE",
		"CREATE",
		"TABLE",
		"PRIMARY",
		"KEY",
		"FOREIGN",
		"REFERENCES",
		"AND",
		"OR",
		"NOT",
		"NULL",
		"AS",
		"COUNT",
		"SUM",
		"AVG"
	]),
	c: new Set([
		"int",
		"long",
		"double",
		"float",
		"char",
		"void",
		"bool",
		"return",
		"if",
		"else",
		"for",
		"while",
		"do",
		"switch",
		"case",
		"break",
		"continue",
		"struct",
		"const",
		"sizeof",
		"include",
		"using",
		"namespace",
		"vector",
		"cout",
		"cin"
	]),
	js: new Set([
		"const",
		"let",
		"var",
		"function",
		"return",
		"if",
		"else",
		"for",
		"while",
		"of",
		"in",
		"import",
		"export",
		"from",
		"async",
		"await",
		"type",
		"interface",
		"true",
		"false",
		"null",
		"undefined"
	]),
	html: new Set(["html", "head", "body", "div", "span", "p", "a", "img", "form", "input", "table", "tr", "td", "th"]),
	css: new Set(["display", "flex", "grid", "color", "background", "margin", "padding", "border", "font", "width", "height"]),
	pseudocode: new Set(["Thuật", "toán", "Nếu", "Thì", "Ngược", "lại", "Lặp", "Cho", "Trả", "về", "Đọc", "Ghi", "AND", "OR", "NOT"])
}

function resolveLanguageFamily(language: string): string {
	const lower = language.trim().toLowerCase()
	if (lower === "py" || lower === "python") {
		return "python"
	}
	if (lower === "sql" || lower === "sqlite" || lower === "postgres") {
		return "sql"
	}
	if (lower === "c" || lower === "cpp" || lower === "c++") {
		return "c"
	}
	if (lower === "js" || lower === "ts" || lower === "tsx" || lower === "jsx" || lower === "javascript" || lower === "typescript") {
		return "js"
	}
	if (lower === "html" || lower === "xml") {
		return "html"
	}
	if (lower === "css" || lower === "scss") {
		return "css"
	}
	return "pseudocode"
}

const COMMON_TOKEN_BODY =
	'"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|(?<![\\p{L}\\p{N}_])\\d+(?:\\.\\d+)?(?![\\p{L}\\p{N}_])|(?<![\\p{L}\\p{N}_])[\\p{L}_][\\p{L}\\p{N}_]*(?![\\p{L}\\p{N}_])|[=<>!+\\-*/%&|^~]+|\\s+'

const TOKEN_PATTERN_BY_FAMILY: Readonly<Record<string, RegExp>> = {
	python: new RegExp(`(#[^\\n]*|${COMMON_TOKEN_BODY})`, "gu"),
	sql: new RegExp(`(--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|${COMMON_TOKEN_BODY})`, "gu"),
	c: new RegExp(`(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|${COMMON_TOKEN_BODY})`, "gu"),
	js: new RegExp(`(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|${COMMON_TOKEN_BODY})`, "gu"),
	css: new RegExp(`(\\/\\*[\\s\\S]*?\\*\\/|${COMMON_TOKEN_BODY})`, "gu"),
	html: new RegExp(`(<!--[\\s\\S]*?-->|${COMMON_TOKEN_BODY})`, "gu"),
	pseudocode: new RegExp(`(\\/\\/[^\\n]*|#[^\\n]*|${COMMON_TOKEN_BODY})`, "gu")
}

function isCommentTokenForFamily(family: string, chunk: string): boolean {
	switch (family) {
		case "python":
			return chunk.startsWith("#")
		case "c":
		case "js":
			return chunk.startsWith("//") || chunk.startsWith("/*")
		case "sql":
			return chunk.startsWith("--") || chunk.startsWith("/*")
		case "css":
			return chunk.startsWith("/*")
		case "html":
			return chunk.startsWith("<!--")
		default:
			return chunk.startsWith("//") || chunk.startsWith("#")
	}
}

export function highlightCodeTokens(
	language: string,
	code: string
): ReadonlyArray<CodeHighlightToken> {
	if (code.length === 0) {
		return []
	}
	const family = resolveLanguageFamily(language)
	const keywords = KEYWORD_SETS[family] ?? KEYWORD_SETS["python"]!
	const tokenPattern =
		TOKEN_PATTERN_BY_FAMILY[family] ?? TOKEN_PATTERN_BY_FAMILY["pseudocode"]!
	const tokens: Array<CodeHighlightToken> = []
	let lastIndex = 0

	for (const match of code.matchAll(tokenPattern)) {
		const idx = match.index ?? 0
		if (idx > lastIndex) {
			tokens.push({ text: code.slice(lastIndex, idx), kind: "plain" })
		}
		const chunk = match[0] ?? ""
		let kind: CodeHighlightTokenKind = "plain"
		if (isCommentTokenForFamily(family, chunk)) {
			kind = "cmt"
		} else if (chunk.startsWith('"') || chunk.startsWith("'")) {
			kind = "str"
		} else if (/^\d/.test(chunk)) {
			kind = "num"
		} else if (keywords.has(chunk) || (family === "sql" && keywords.has(chunk.toUpperCase()))) {
			kind = "kw"
		} else if (/^[=<>!+\-*/%&|^~]+$/.test(chunk)) {
			kind = "op"
		} else if (/^[\p{L}_]/u.test(chunk) && code[idx + chunk.length] === "(") {
			kind = "fn"
		}
		tokens.push({ text: chunk, kind })
		lastIndex = idx + chunk.length
	}
	if (lastIndex < code.length) {
		tokens.push({ text: code.slice(lastIndex), kind: "plain" })
	}
	return tokens
}
