import { isChemfigCode } from "./chemfig-parser"
import { isCircuitikzCode } from "./circuitikz-parser"
import { isTikz3DPlotCode } from "./tikz-3dplot-parser"
import { isTikzGeometryCode } from "./tikz-lexer"
import type { ComarkTikzKind } from "./types"

export interface StandaloneTexPromotionFences {
	readonly circuitikz?: string | undefined
	readonly chemfig?: string | undefined
	readonly tikz3dplot?: string | undefined
	readonly tikz?: string | undefined
}

const stripUnescapedTexComment = (line: string): string => {
	let escaped = false
	for (let i = 0; i < line.length; i += 1) {
		const ch = line[i]
		if (ch === "\\" && !escaped) {
			escaped = true
			continue
		}
		if (ch === "%" && !escaped) {
			return line.slice(0, i)
		}
		escaped = false
	}
	return line
}

const pushPromotedOrRaw = (
	lang: string,
	buf: ReadonlyArray<string>,
	out: Array<string>
): void => {
	const hasFenceDelimiter = buf.some((line) => /^\s*(?:`{3,}|~{3,})/.test(line))
	if (hasFenceDelimiter) {
		out.push(...buf)
		return
	}
	out.push(`\`\`\`${lang}`, ...buf, "```")
}

const MAX_STANDALONE_TEX_INPUT_CHARS = 512_000

const collectTexEnvironmentBlock = (
	lines: ReadonlyArray<string>,
	startIdx: number,
	endToken: string,
	absentEndTokens: Set<string>
): { readonly buf: ReadonlyArray<string>; readonly nextIdx: number } | null => {
	if (absentEndTokens.has(endToken)) {
		return null
	}
	const buf: Array<string> = []
	for (let j = startIdx; j < lines.length; j += 1) {
		const line = lines[j]!
		if (/^ {0,3}(?:`{3,}|~{3,})/.test(line)) {
			return null
		}
		buf.push(line)
		if (stripUnescapedTexComment(line).includes(endToken)) {
			return { buf, nextIdx: j + 1 }
		}
	}
	absentEndTokens.add(endToken)
	return null
}

const collectBalancedChemfigBlock = (
	lines: ReadonlyArray<string>,
	startIdx: number,
	targetIdx: number
): { readonly buf: ReadonlyArray<string>; readonly nextIdx: number } | null => {
	const targetTrimmed = lines[targetIdx]!.trim()
	const requiredGroups = /^\\chemname\b/.test(targetTrimmed) ? 2 : 1
	const buf: Array<string> = lines.slice(startIdx, targetIdx)
	let braceDepth = 0
	let bracketDepth = 0
	let completedGroups = 0
	const maxIdx = Math.min(lines.length, targetIdx + 24)

	for (let j = targetIdx; j < maxIdx; j += 1) {
		const rawLine = lines[j]!
		buf.push(rawLine)
		const scanLine = stripUnescapedTexComment(rawLine)
		let escaped = false
		for (let k = 0; k < scanLine.length; k += 1) {
			const ch = scanLine[k]!
			if (ch === "\\" && !escaped) {
				escaped = true
				continue
			}
			if (!escaped) {
				if (braceDepth === 0 && ch === "[") {
					bracketDepth += 1
				} else if (braceDepth === 0 && ch === "]" && bracketDepth > 0) {
					bracketDepth -= 1
				} else if (ch === "{") {
					braceDepth += 1
				} else if (ch === "}" && braceDepth > 0) {
					braceDepth -= 1
					if (braceDepth === 0 && bracketDepth === 0) {
						completedGroups += 1
						if (completedGroups >= requiredGroups) {
							const trailing = scanLine.slice(k + 1).trim()
							if (trailing.length > 0 && !/^[.;,]$/.test(trailing)) {
								return null
							}
							return { buf, nextIdx: j + 1 }
						}
					}
				}
			}
			escaped = false
		}
	}
	return null
}

const isTexEnvStart = (
	trimmed: string
): "circuitikz" | "tikzpicture" | "schemestart" | "chemfig" | null => {
	if (/^\\begin\{circuitikz\}/.test(trimmed)) return "circuitikz"
	if (/^\\begin\{tikzpicture\}/.test(trimmed)) return "tikzpicture"
	if (/^\\schemestart\b/.test(trimmed)) return "schemestart"
	if (/^\\(?:chemname|chemfig)\b/.test(trimmed)) return "chemfig"
	return null
}

/** Resolves which `comark-tikz` dialect handles a fenced code block language and body. */
export function detectTikzFenceKind(language: string, code: string): ComarkTikzKind | null {
	const lang = language.trim().toLowerCase()
	if (lang === "circuitikz") return "circuitikz"
	if (lang === "chemfig") return "chemfig"
	if (lang === "tikz-3dplot") return "tikz-3dplot"
	if (lang === "tikz" || lang === "tikzpicture") {
		if (isCircuitikzCode(code)) return "circuitikz"
		if (isChemfigCode(code)) return "chemfig"
		if (isTikz3DPlotCode(code)) return "tikz-3dplot"
		if (isTikzGeometryCode(code) || code.includes("\\begin{tikzpicture}")) return "tikz"
		return "tikz"
	}
	return null
}

/**
 * Promotes standalone TeX `\begin{circuitikz}`, `\tdplotsetmaincoords` + `\begin{tikzpicture}`,
 * `\schemestart...\schemestop`, and `\chemfig{...}` / `\chemname{...}{...}` outside code fences
 * into fenced diagram blocks using the configured fence language names.
 */
export function promoteStandaloneTexBlocks(
	markdown: string,
	fences: StandaloneTexPromotionFences = {
		circuitikz: "circuitikz",
		chemfig: "chemfig",
		tikz3dplot: "tikz-3dplot",
		tikz: "tikz"
	}
): string {
	if (
		markdown.length > MAX_STANDALONE_TEX_INPUT_CHARS ||
		(!markdown.includes("\\begin{circuitikz}") &&
			!markdown.includes("\\begin{tikzpicture}") &&
			!markdown.includes("\\tdplotsetmaincoords") &&
			!markdown.includes("\\chemfig") &&
			!markdown.includes("\\chemname") &&
			!markdown.includes("\\schemestart"))
	) {
		return markdown
	}

	const lines = markdown.split(/\r?\n/)
	const out: Array<string> = []
	const absentEndTokens = new Set<string>()
	let activeFence: { readonly char: "`" | "~"; readonly len: number } | null = null
	let i = 0

	while (i < lines.length) {
		const line = lines[i]!
		const trimmed = line.trim()

		const fenceMatch = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
		if (fenceMatch !== null) {
			const markerRun = fenceMatch[1]!
			const char = markerRun[0] as "`" | "~"
			const rest = (fenceMatch[2] ?? "").trim()
			if (activeFence === null) {
				// CommonMark §4.5: backtick code fence info strings cannot contain backticks.
				if (char === "~" || !rest.includes("`")) {
					activeFence = { char, len: markerRun.length }
					out.push(line)
					i += 1
					continue
				}
			} else if (
				activeFence.char === char &&
				markerRun.length >= activeFence.len &&
				rest.length === 0
			) {
				activeFence = null
				out.push(line)
				i += 1
				continue
			}
		}

		if (activeFence !== null) {
			out.push(line)
			i += 1
			continue
		}

		// Optional preamble (\usepackage, \ctikzset, \tikzset, \tdplotsetmaincoords) directly preceding circuitikz/tikzpicture
		if (
			(/^\\usepackage(?:\[[^\]]*\])?\{(?:circuitikz|tikz|tikz-3dplot)\}/.test(trimmed) ||
				/^\\(?:ctikzset|tikzset|tdplotsetmaincoords)\b/.test(trimmed)) &&
			i + 1 < lines.length
		) {
			let look = i + 1
			while (look < lines.length) {
				const lookTrim = lines[look]!.trim()
				if (
					lookTrim.length === 0 ||
					lookTrim.startsWith("%") ||
					/^\\usepackage(?:\[[^\]]*\])?\{(?:circuitikz|tikz|tikz-3dplot)\}/.test(lookTrim) ||
					/^\\(?:ctikzset|tikzset|tdplotsetmaincoords)\b/.test(lookTrim)
				) {
					look += 1
					continue
				}
				break
			}
			if (look < lines.length) {
				const nextTrim = lines[look]!.trim()
				if (/^\\begin\{circuitikz\}/.test(nextTrim) && fences.circuitikz !== undefined) {
					const collected = collectTexEnvironmentBlock(
						lines,
						i,
						"\\end{circuitikz}",
						absentEndTokens
					)
					if (collected !== null) {
						pushPromotedOrRaw(fences.circuitikz, collected.buf, out)
						i = collected.nextIdx
						continue
					}
				}
				if (/^\\begin\{tikzpicture\}/.test(nextTrim)) {
					const collected = collectTexEnvironmentBlock(
						lines,
						i,
						"\\end{tikzpicture}",
						absentEndTokens
					)
					if (collected !== null) {
						const body = collected.buf.join("\n")
						const targetFence = isTikz3DPlotCode(body) ? fences.tikz3dplot : fences.tikz
						if (targetFence !== undefined) {
							pushPromotedOrRaw(targetFence, collected.buf, out)
							i = collected.nextIdx
							continue
						}
					}
				}
			}
			for (let k = i; k < look; k += 1) {
				out.push(lines[k]!)
			}
			i = look
			continue
		}

		// Optional chemfig preamble (\definesubmol / \setchemfig) directly preceding \chemfig / \chemname / \schemestart
		if (
			fences.chemfig !== undefined &&
			/^\\(?:definesubmol|setchemfig)\b/.test(trimmed) &&
			i + 1 < lines.length
		) {
			let look = i + 1
			while (look < lines.length) {
				const lookTrim = lines[look]!.trim()
				if (
					lookTrim.length === 0 ||
					lookTrim.startsWith("%") ||
					/^\\(?:definesubmol|setchemfig)\b/.test(lookTrim)
				) {
					look += 1
					continue
				}
				break
			}
			if (look < lines.length) {
				const nextKind = isTexEnvStart(lines[look]!.trim())
				if (nextKind === "schemestart") {
					const collected = collectTexEnvironmentBlock(
						lines,
						i,
						"\\schemestop",
						absentEndTokens
					)
					if (collected !== null) {
						pushPromotedOrRaw(fences.chemfig, collected.buf, out)
						i = collected.nextIdx
						continue
					}
				} else if (nextKind === "chemfig") {
					const collected = collectBalancedChemfigBlock(lines, i, look)
					if (collected !== null) {
						pushPromotedOrRaw(fences.chemfig, collected.buf, out)
						i = collected.nextIdx
						continue
					}
				}
			}
			for (let k = i; k < look; k += 1) {
				out.push(lines[k]!)
			}
			i = look
			continue
		}

		const kind = isTexEnvStart(trimmed)
		if (kind === "circuitikz" && fences.circuitikz !== undefined) {
			const collected = collectTexEnvironmentBlock(
				lines,
				i,
				"\\end{circuitikz}",
				absentEndTokens
			)
			if (collected !== null) {
				pushPromotedOrRaw(fences.circuitikz, collected.buf, out)
				i = collected.nextIdx
				continue
			}
		} else if (kind === "tikzpicture") {
			const collected = collectTexEnvironmentBlock(
				lines,
				i,
				"\\end{tikzpicture}",
				absentEndTokens
			)
			if (collected !== null) {
				const body = collected.buf.join("\n")
				const targetFence = isTikz3DPlotCode(body) ? fences.tikz3dplot : fences.tikz
				if (targetFence !== undefined) {
					pushPromotedOrRaw(targetFence, collected.buf, out)
					i = collected.nextIdx
					continue
				}
			}
		} else if (kind === "schemestart" && fences.chemfig !== undefined) {
			const collected = collectTexEnvironmentBlock(
				lines,
				i,
				"\\schemestop",
				absentEndTokens
			)
			if (collected !== null) {
				pushPromotedOrRaw(fences.chemfig, collected.buf, out)
				i = collected.nextIdx
				continue
			}
		} else if (kind === "chemfig" && fences.chemfig !== undefined) {
			const collected = collectBalancedChemfigBlock(lines, i, i)
			if (collected !== null) {
				pushPromotedOrRaw(fences.chemfig, collected.buf, out)
				i = collected.nextIdx
				continue
			}
		} else if (/^\\begin\{tabular\}/.test(trimmed) && fences.chemfig !== undefined) {
			const collected = collectTexEnvironmentBlock(
				lines,
				i,
				"\\end{tabular}",
				absentEndTokens
			)
			if (collected !== null && isChemfigCode(collected.buf.join("\n"))) {
				pushPromotedOrRaw(fences.chemfig, collected.buf, out)
				i = collected.nextIdx
				continue
			}
		}

		out.push(line)
		i += 1
	}

	return out.join("\n")
}
