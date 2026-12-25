const OPENING_FENCE_PATTERN = /^\s*(`{3,}|~{3,})/

/**
 * Returns true when `cursorOffset` is inside (or on an opening/closing line of)
 * a fenced STEM/code block or a display-math (`$$`) block so pressing `Enter`
 * inserts a newline instead of prematurely submitting a single-line composer.
 */
export function isCursorInsideMultilineStemBlock(text: string, cursorOffset: number): boolean {
	if (text.length === 0) {
		return false
	}
	const clampedCursor = Math.max(0, Math.min(text.length, cursorOffset))
	const lines = text.split("\n")

	let cursorLineIndex = lines.length - 1
	let lineStart = 0
	for (let index = 0; index < lines.length; index += 1) {
		const lineText = lines[index] ?? ""
		const lineEnd = lineStart + lineText.length
		if (clampedCursor <= lineEnd) {
			cursorLineIndex = index
			break
		}
		lineStart = lineEnd + 1
	}

	let activeFenceChar: "`" | "~" | null = null
	let activeFenceLen = 0
	let inDisplayMathBlock = false
	let currentOffset = 0

	for (let index = 0; index <= cursorLineIndex; index += 1) {
		const lineText = lines[index] ?? ""
		const isCursorLine = index === cursorLineIndex
		const trimmed = lineText.trim()

		if (activeFenceChar !== null) {
			const escapedLen = String(activeFenceLen)
			const closingPattern = new RegExp(`^\\s*${activeFenceChar}{${escapedLen},}\\s*$`)
			const closesFence = closingPattern.test(lineText)
			if (isCursorLine) {
				return true
			}
			if (closesFence) {
				activeFenceChar = null
				activeFenceLen = 0
			}
			currentOffset += lineText.length + 1
			continue
		}

		if (!inDisplayMathBlock) {
			const fenceMatch = OPENING_FENCE_PATTERN.exec(lineText)
			if (fenceMatch !== null) {
				const marker = fenceMatch[1] ?? "```"
				const infoString = lineText.slice(fenceMatch[0].length)
				const isInlineBacktickSpan = marker[0] === "`" && infoString.includes("`")
				if (!isInlineBacktickSpan) {
					activeFenceChar = marker[0] === "~" ? "~" : "`"
					activeFenceLen = marker.length
					if (isCursorLine) {
						return true
					}
					currentOffset += lineText.length + 1
					continue
				}
			}
		}

		if (trimmed === "$$") {
			if (isCursorLine) {
				return true
			}
			inDisplayMathBlock = !inDisplayMathBlock
			currentOffset += lineText.length + 1
			continue
		}

		if (isCursorLine) {
			const localCursor = Math.max(0, clampedCursor - currentOffset)
			const prefixBeforeCursor = lineText.slice(0, localCursor)
			const prefixMatches = prefixBeforeCursor.match(/\$\$/g)
			const prefixParity = prefixMatches !== null ? prefixMatches.length % 2 : 0
			return ((inDisplayMathBlock ? 1 : 0) + prefixParity) % 2 === 1
		}

		const lineMatches = lineText.match(/\$\$/g)
		if (lineMatches !== null && lineMatches.length % 2 === 1) {
			inDisplayMathBlock = !inDisplayMathBlock
		}

		currentOffset += lineText.length + 1
	}

	return false
}
