import { matchLinkPreviewBlockAtLine } from "@ahademy/domain"

export type MarkdownBlockKind =
	| "paragraph"
	| "heading"
	| "bullet_list_item"
	| "numbered_list_item"
	| "todo_list_item"
	| "blockquote"
	| "fenced_code"
	| "display_math"
	| "comark_container"
	| "link_preview"
	| "divider"

export type MarkdownBlockTurnTarget =
	| "paragraph"
	| "heading1"
	| "heading2"
	| "heading3"
	| "bullet_list_item"
	| "numbered_list_item"
	| "todo_list_item"
	| "blockquote"
	| "fenced_code"
	| "display_math"
	| "trap_alert"

export interface MarkdownBlock {
	readonly index: number
	readonly kind: MarkdownBlockKind
	readonly headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
	readonly startLine: number
	readonly endLine: number
	readonly from: number
	readonly to: number
	readonly text: string
}

export interface MarkdownBlockEditResult {
	readonly nextDoc: string
	readonly selectionAnchor: number
	readonly selectionHead?: number | undefined
}

interface DocLine {
	readonly lineNumber: number
	readonly from: number
	readonly to: number
	readonly text: string
}

interface FenceOpenMatch {
	readonly char: "`" | "~"
	readonly length: number
}

interface BlockEntry {
	readonly kind: MarkdownBlockKind
	readonly text: string
}

interface JoinedBlocks {
	readonly doc: string
	readonly starts: ReadonlyArray<number>
}

const BLANK_LINE_RE = /^[ \t]*$/
const FENCE_OPEN_RE = /^[ \t]*(`{3,}|~{3,})(.*)$/
const SINGLE_LINE_DISPLAY_MATH_RE = /^[ \t]*\$\$.+\$\$[ \t]*$/
const DISPLAY_MATH_FENCE_RE = /^[ \t]*\$\$[ \t]*$/
const COMARK_OPEN_RE = /^[ \t]*(:{2,})([a-zA-Z][a-zA-Z0-9-]*)(.*)$/
const COMARK_CLOSE_RE = /^[ \t]*(:{2,})[ \t]*$/
const DIVIDER_RE = /^[ \t]*(?:---+|\*\*\*+|___+)[ \t]*$/
const HEADING_RE = /^(#{1,6})[ \t]+/
const TODO_LIST_ITEM_RE = /^[ \t]*[-*+][ \t]+\[[ xX]\][ \t]*/
const BULLET_LIST_ITEM_RE = /^[ \t]*[-*+][ \t]+/
const NUMBERED_LIST_ITEM_RE = /^[ \t]*\d+[.)][ \t]+/
const BLOCKQUOTE_RE = /^[ \t]*>/
const INDENTED_LINE_RE = /^[ \t]+/
const LINK_PREVIEW_URL_ATTR_RE = /\burl="([^"]*)"/
const DEFAULT_TRAP_ALERT_TITLE = "Note"

function splitDocumentLines(doc: string): ReadonlyArray<DocLine> {
	const lines: Array<DocLine> = []
	let pos = 0
	let lineNumber = 1

	while (true) {
		const nlIndex = doc.indexOf("\n", pos)
		if (nlIndex === -1) {
			lines.push({
				lineNumber,
				from: pos,
				to: doc.length,
				text: doc.slice(pos)
			})
			break
		}
		const to = nlIndex > pos && doc[nlIndex - 1] === "\r" ? nlIndex - 1 : nlIndex
		lines.push({
			lineNumber,
			from: pos,
			to,
			text: doc.slice(pos, to)
		})
		pos = nlIndex + 1
		lineNumber += 1
	}

	return lines
}

function matchFenceOpen(lineText: string): FenceOpenMatch | null {
	const match = lineText.match(FENCE_OPEN_RE)
	if (match === null) {
		return null
	}
	const marker = match[1]
	const infoString = match[2] ?? ""
	if (marker === undefined || marker.length < 3) {
		return null
	}
	const char = marker[0]
	if (char !== "`" && char !== "~") {
		return null
	}
	if (char === "`" && infoString.includes("`")) {
		return null
	}
	return { char, length: marker.length }
}

function isClosingFenceLine(lineText: string, fenceChar: "`" | "~", minLen: number): boolean {
	const trimmed = lineText.trim()
	if (trimmed.length < minLen) {
		return false
	}
	for (let i = 0; i < trimmed.length; i += 1) {
		if (trimmed[i] !== fenceChar) {
			return false
		}
	}
	return true
}

function toHeadingLevel(hashCount: number): 1 | 2 | 3 | 4 | 5 | 6 | undefined {
	switch (hashCount) {
		case 1:
			return 1
		case 2:
			return 2
		case 3:
			return 3
		case 4:
			return 4
		case 5:
			return 5
		case 6:
			return 6
		default:
			return undefined
	}
}

function startsNonParagraphBlock(lineText: string): boolean {
	return (
		matchFenceOpen(lineText) !== null ||
		SINGLE_LINE_DISPLAY_MATH_RE.test(lineText) ||
		DISPLAY_MATH_FENCE_RE.test(lineText) ||
		COMARK_OPEN_RE.test(lineText) ||
		DIVIDER_RE.test(lineText) ||
		HEADING_RE.test(lineText) ||
		TODO_LIST_ITEM_RE.test(lineText) ||
		BULLET_LIST_ITEM_RE.test(lineText) ||
		NUMBERED_LIST_ITEM_RE.test(lineText) ||
		BLOCKQUOTE_RE.test(lineText)
	)
}

function consumeListItemContinuations(lines: ReadonlyArray<DocLine>, startIdx: number): number {
	let endIdx = startIdx
	while (endIdx + 1 < lines.length) {
		const nextLine = lines[endIdx + 1]
		if (nextLine === undefined) {
			break
		}
		if (BLANK_LINE_RE.test(nextLine.text)) {
			break
		}
		if (!INDENTED_LINE_RE.test(nextLine.text)) {
			break
		}
		if (startsNonParagraphBlock(nextLine.text)) {
			break
		}
		endIdx += 1
	}
	return endIdx
}

function consumeComarkContainer(
	lineTexts: ReadonlyArray<string>,
	startIdx: number,
	initialColonCount: number
): number {
	const stack: Array<number> = [initialColonCount]
	let innerFence: FenceOpenMatch | null = null
	let endIdx = startIdx

	while (endIdx + 1 < lineTexts.length && stack.length > 0) {
		endIdx += 1
		const lineText = lineTexts[endIdx]
		if (lineText === undefined) {
			break
		}
		if (innerFence !== null) {
			if (isClosingFenceLine(lineText, innerFence.char, innerFence.length)) {
				innerFence = null
			}
			continue
		}
		const fenceOpen = matchFenceOpen(lineText)
		if (fenceOpen !== null) {
			innerFence = fenceOpen
			continue
		}
		const nestedLinkPreview = matchLinkPreviewBlockAtLine(lineTexts, endIdx)
		if (nestedLinkPreview !== null) {
			if (nestedLinkPreview.hasClosingFence) {
				endIdx = nestedLinkPreview.closeLineIndex
			}
			continue
		}
		const openMatch = lineText.match(COMARK_OPEN_RE)
		if (openMatch !== null) {
			const colons = openMatch[1]
			if (colons !== undefined) {
				stack.push(colons.length)
			}
			continue
		}
		const closeMatch = lineText.match(COMARK_CLOSE_RE)
		if (closeMatch !== null) {
			const colons = closeMatch[1]
			if (colons !== undefined) {
				let matchedIdx = -1
				for (let s = stack.length - 1; s >= 0; s -= 1) {
					if (stack[s] === colons.length) {
						matchedIdx = s
						break
					}
				}
				if (matchedIdx !== -1) {
					stack.length = matchedIdx
				} else {
					stack.pop()
				}
			}
		}
	}

	return endIdx
}

function buildBlock(
	doc: string,
	lines: ReadonlyArray<DocLine>,
	index: number,
	kind: MarkdownBlockKind,
	startIdx: number,
	endIdx: number,
	headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
): MarkdownBlock {
	const startLine = lines[startIdx]
	const endLine = lines[endIdx]
	const from = startLine?.from ?? 0
	const to = endLine?.to ?? from
	const block: MarkdownBlock =
		headingLevel !== undefined
			? {
					index,
					kind,
					headingLevel,
					startLine: startLine?.lineNumber ?? 1,
					endLine: endLine?.lineNumber ?? 1,
					from,
					to,
					text: doc.slice(from, to)
				}
			: {
					index,
					kind,
					startLine: startLine?.lineNumber ?? 1,
					endLine: endLine?.lineNumber ?? 1,
					from,
					to,
					text: doc.slice(from, to)
				}
	return block
}

export function parseMarkdownBlocks(doc: string): ReadonlyArray<MarkdownBlock> {
	const lines = splitDocumentLines(doc)
	const lineTexts = lines.map((entry) => entry.text)
	const blocks: Array<MarkdownBlock> = []
	let i = 0

	while (i < lines.length) {
		const line = lines[i]
		if (line === undefined) {
			break
		}
		if (BLANK_LINE_RE.test(line.text)) {
			i += 1
			continue
		}

		const fenceOpen = matchFenceOpen(line.text)
		if (fenceOpen !== null) {
			let endIdx = i
			while (endIdx + 1 < lines.length) {
				endIdx += 1
				const candidate = lines[endIdx]
				if (
					candidate !== undefined &&
					isClosingFenceLine(candidate.text, fenceOpen.char, fenceOpen.length)
				) {
					break
				}
			}
			blocks.push(buildBlock(doc, lines, blocks.length, "fenced_code", i, endIdx))
			i = endIdx + 1
			continue
		}

		if (SINGLE_LINE_DISPLAY_MATH_RE.test(line.text)) {
			blocks.push(buildBlock(doc, lines, blocks.length, "display_math", i, i))
			i += 1
			continue
		}

		if (DISPLAY_MATH_FENCE_RE.test(line.text)) {
			let endIdx = i
			while (endIdx + 1 < lines.length) {
				endIdx += 1
				const candidate = lines[endIdx]
				if (candidate !== undefined && DISPLAY_MATH_FENCE_RE.test(candidate.text)) {
					break
				}
			}
			blocks.push(buildBlock(doc, lines, blocks.length, "display_math", i, endIdx))
			i = endIdx + 1
			continue
		}

		const matchedLinkPreview = matchLinkPreviewBlockAtLine(lineTexts, i)
		if (matchedLinkPreview !== null) {
			const endIdx = matchedLinkPreview.closeLineIndex
			blocks.push(buildBlock(doc, lines, blocks.length, "link_preview", i, endIdx))
			i = endIdx + 1
			continue
		}

		const comarkMatch = line.text.match(COMARK_OPEN_RE)
		if (comarkMatch !== null && comarkMatch[1] !== undefined) {
			const endIdx = consumeComarkContainer(lineTexts, i, comarkMatch[1].length)
			blocks.push(buildBlock(doc, lines, blocks.length, "comark_container", i, endIdx))
			i = endIdx + 1
			continue
		}

		if (DIVIDER_RE.test(line.text)) {
			blocks.push(buildBlock(doc, lines, blocks.length, "divider", i, i))
			i += 1
			continue
		}

		const headingMatch = line.text.match(HEADING_RE)
		if (headingMatch !== null && headingMatch[1] !== undefined) {
			blocks.push(
				buildBlock(
					doc,
					lines,
					blocks.length,
					"heading",
					i,
					i,
					toHeadingLevel(headingMatch[1].length)
				)
			)
			i += 1
			continue
		}

		if (TODO_LIST_ITEM_RE.test(line.text)) {
			const endIdx = consumeListItemContinuations(lines, i)
			blocks.push(buildBlock(doc, lines, blocks.length, "todo_list_item", i, endIdx))
			i = endIdx + 1
			continue
		}

		if (BULLET_LIST_ITEM_RE.test(line.text)) {
			const endIdx = consumeListItemContinuations(lines, i)
			blocks.push(buildBlock(doc, lines, blocks.length, "bullet_list_item", i, endIdx))
			i = endIdx + 1
			continue
		}

		if (NUMBERED_LIST_ITEM_RE.test(line.text)) {
			const endIdx = consumeListItemContinuations(lines, i)
			blocks.push(buildBlock(doc, lines, blocks.length, "numbered_list_item", i, endIdx))
			i = endIdx + 1
			continue
		}

		if (BLOCKQUOTE_RE.test(line.text)) {
			let endIdx = i
			while (endIdx + 1 < lines.length) {
				const candidate = lines[endIdx + 1]
				if (candidate === undefined || !BLOCKQUOTE_RE.test(candidate.text)) {
					break
				}
				endIdx += 1
			}
			blocks.push(buildBlock(doc, lines, blocks.length, "blockquote", i, endIdx))
			i = endIdx + 1
			continue
		}

		let endIdx = i
		while (endIdx + 1 < lines.length) {
			const candidate = lines[endIdx + 1]
			if (
				candidate === undefined ||
				BLANK_LINE_RE.test(candidate.text) ||
				startsNonParagraphBlock(candidate.text)
			) {
				break
			}
			endIdx += 1
		}
		blocks.push(buildBlock(doc, lines, blocks.length, "paragraph", i, endIdx))
		i = endIdx + 1
	}

	if (blocks.length === 0) {
		return [
			{
				index: 0,
				kind: "paragraph",
				startLine: 1,
				endLine: 1,
				from: 0,
				to: 0,
				text: ""
			}
		]
	}

	return blocks
}

export function findBlockAtLine(
	blocks: ReadonlyArray<MarkdownBlock>,
	lineNumber: number
): MarkdownBlock | null {
	const first = blocks[0]
	const last = blocks[blocks.length - 1]
	if (first === undefined || last === undefined) {
		return null
	}
	if (lineNumber <= first.startLine) {
		return first
	}
	if (lineNumber >= last.endLine) {
		return last
	}

	let prev: MarkdownBlock = first
	for (let i = 0; i < blocks.length; i += 1) {
		const block = blocks[i]
		if (block === undefined) {
			continue
		}
		if (lineNumber >= block.startLine && lineNumber <= block.endLine) {
			return block
		}
		if (lineNumber < block.startLine) {
			const distPrev = lineNumber - prev.endLine
			const distNext = block.startLine - lineNumber
			return distPrev <= distNext ? prev : block
		}
		prev = block
	}

	return last
}

export function findBlockAtPos(
	blocks: ReadonlyArray<MarkdownBlock>,
	pos: number
): MarkdownBlock | null {
	const first = blocks[0]
	const last = blocks[blocks.length - 1]
	if (first === undefined || last === undefined) {
		return null
	}
	if (pos <= first.from) {
		return first
	}
	if (pos >= last.to) {
		return last
	}

	let prev: MarkdownBlock = first
	for (let i = 0; i < blocks.length; i += 1) {
		const block = blocks[i]
		if (block === undefined) {
			continue
		}
		if (pos >= block.from && pos <= block.to) {
			return block
		}
		if (pos < block.from) {
			const distPrev = pos - prev.to
			const distNext = block.from - pos
			return distPrev <= distNext ? prev : block
		}
		prev = block
	}

	return last
}

function isListItemKind(kind: MarkdownBlockKind): boolean {
	return kind === "bullet_list_item" || kind === "numbered_list_item" || kind === "todo_list_item"
}

function separatorBetweenBlocks(prevKind: MarkdownBlockKind, nextKind: MarkdownBlockKind): string {
	return isListItemKind(prevKind) && prevKind === nextKind ? "\n" : "\n\n"
}

function joinBlocksWithOffsets(entries: ReadonlyArray<BlockEntry>): JoinedBlocks {
	let doc = ""
	const starts: Array<number> = []
	for (let i = 0; i < entries.length; i += 1) {
		const entry = entries[i]
		if (entry === undefined) {
			continue
		}
		if (i > 0) {
			const prev = entries[i - 1]
			if (prev !== undefined) {
				doc += separatorBetweenBlocks(prev.kind, entry.kind)
			}
		}
		starts.push(doc.length)
		doc += entry.text
	}
	return { doc, starts }
}

export function moveMarkdownBlock(
	doc: string,
	fromIndex: number,
	targetGapIndex: number
): MarkdownBlockEditResult | null {
	const blocks = parseMarkdownBlocks(doc)
	if (
		!Number.isInteger(fromIndex) ||
		!Number.isInteger(targetGapIndex) ||
		fromIndex < 0 ||
		fromIndex >= blocks.length ||
		targetGapIndex < 0 ||
		targetGapIndex > blocks.length
	) {
		return null
	}
	if (targetGapIndex === fromIndex || targetGapIndex === fromIndex + 1) {
		return null
	}

	const moved = blocks[fromIndex]
	if (moved === undefined) {
		return null
	}

	const reordered: Array<BlockEntry> = []
	for (let i = 0; i < blocks.length; i += 1) {
		if (i === fromIndex) {
			continue
		}
		const block = blocks[i]
		if (block !== undefined) {
			reordered.push({ kind: block.kind, text: block.text })
		}
	}

	const insertAt = targetGapIndex > fromIndex ? targetGapIndex - 1 : targetGapIndex
	reordered.splice(insertAt, 0, { kind: moved.kind, text: moved.text })

	const joined = joinBlocksWithOffsets(reordered)
	return {
		nextDoc: joined.doc,
		selectionAnchor: joined.starts[insertAt] ?? 0
	}
}

export function duplicateMarkdownBlock(doc: string, index: number): MarkdownBlockEditResult | null {
	const blocks = parseMarkdownBlocks(doc)
	const target = blocks[index]
	if (target === undefined) {
		return null
	}

	const sep = isListItemKind(target.kind) ? "\n" : "\n\n"
	if (doc.trim().length === 0) {
		return {
			nextDoc: sep,
			selectionAnchor: sep.length
		}
	}

	const nextDoc = `${doc.slice(0, target.to)}${sep}${target.text}${doc.slice(target.to)}`
	return {
		nextDoc,
		selectionAnchor: target.to + sep.length
	}
}

export function deleteMarkdownBlock(doc: string, index: number): MarkdownBlockEditResult | null {
	const blocks = parseMarkdownBlocks(doc)
	if (!Number.isInteger(index) || index < 0 || index >= blocks.length) {
		return null
	}
	if (blocks.length === 1) {
		return {
			nextDoc: "",
			selectionAnchor: 0
		}
	}

	if (index === 0) {
		const next = blocks[1]
		if (next === undefined) {
			return { nextDoc: "", selectionAnchor: 0 }
		}
		return {
			nextDoc: doc.slice(next.from),
			selectionAnchor: 0
		}
	}

	if (index === blocks.length - 1) {
		const prev = blocks[index - 1]
		if (prev === undefined) {
			return { nextDoc: "", selectionAnchor: 0 }
		}
		return {
			nextDoc: doc.slice(0, prev.to),
			selectionAnchor: prev.to
		}
	}

	const prev = blocks[index - 1]
	const next = blocks[index + 1]
	if (prev === undefined || next === undefined) {
		return null
	}
	const sep = separatorBetweenBlocks(prev.kind, next.kind)
	const nextDoc = `${doc.slice(0, prev.to)}${sep}${doc.slice(next.from)}`
	return {
		nextDoc,
		selectionAnchor: prev.to + sep.length
	}
}

export function insertEmptyBlockBelow(
	doc: string,
	index: number,
	initialText = ""
): MarkdownBlockEditResult | null {
	const blocks = parseMarkdownBlocks(doc)
	const target = blocks[index]
	if (target === undefined) {
		return null
	}

	if (doc.trim().length === 0) {
		const nextDoc = `\n${initialText}`
		return {
			nextDoc,
			selectionAnchor: nextDoc.length
		}
	}

	const before = doc.slice(0, target.to)
	const nextBlock = blocks[index + 1]
	if (nextBlock === undefined) {
		const nextDoc = `${before}\n\n${initialText}`
		return {
			nextDoc,
			selectionAnchor: before.length + 2 + initialText.length
		}
	}

	const afterNext = doc.slice(nextBlock.from)
	const nextDoc = `${before}\n\n${initialText}\n\n${afterNext}`
	return {
		nextDoc,
		selectionAnchor: before.length + 2 + initialText.length
	}
}

function stripListItemPrefix(text: string, firstLineRe: RegExp): string {
	const rawLines = text.split(/\r?\n/)
	const firstLine = rawLines[0] ?? ""
	const strippedFirst = firstLine.replace(firstLineRe, "")
	if (rawLines.length === 1) {
		return strippedFirst
	}
	const rest = rawLines.slice(1).map((line) => line.replace(/^[ \t]+/, ""))
	return [strippedFirst, ...rest].join("\n")
}

function extractBlockInnerContent(block: MarkdownBlock): string {
	switch (block.kind) {
		case "heading":
			return block.text.replace(HEADING_RE, "")
		case "todo_list_item":
			return stripListItemPrefix(block.text, TODO_LIST_ITEM_RE)
		case "bullet_list_item":
			return stripListItemPrefix(block.text, BULLET_LIST_ITEM_RE)
		case "numbered_list_item":
			return stripListItemPrefix(block.text, NUMBERED_LIST_ITEM_RE)
		case "blockquote":
			return block.text
				.split(/\r?\n/)
				.map((line) => line.replace(/^[ \t]*>[ \t]?/, ""))
				.join("\n")
		case "display_math": {
			const singleMatch = block.text.match(/^[ \t]*\$\$(.*)\$\$[ \t]*$/)
			if (singleMatch !== null) {
				return (singleMatch[1] ?? "").trim()
			}
			const rawLines = block.text.split(/\r?\n/)
			const start = rawLines[0] !== undefined && DISPLAY_MATH_FENCE_RE.test(rawLines[0]) ? 1 : 0
			const lastLine = rawLines[rawLines.length - 1]
			const end =
				rawLines.length > start && lastLine !== undefined && DISPLAY_MATH_FENCE_RE.test(lastLine)
					? rawLines.length - 1
					: rawLines.length
			return rawLines.slice(start, end).join("\n")
		}
		case "fenced_code": {
			const rawLines = block.text.split(/\r?\n/)
			const firstLine = rawLines[0] ?? ""
			const fenceOpen = matchFenceOpen(firstLine)
			const start = fenceOpen !== null ? 1 : 0
			const lastLine = rawLines[rawLines.length - 1]
			const end =
				fenceOpen !== null &&
				rawLines.length > start &&
				lastLine !== undefined &&
				isClosingFenceLine(lastLine, fenceOpen.char, fenceOpen.length)
					? rawLines.length - 1
					: rawLines.length
			return rawLines.slice(start, end).join("\n")
		}
		case "comark_container": {
			const rawLines = block.text.split(/\r?\n/)
			const start = rawLines[0] !== undefined && COMARK_OPEN_RE.test(rawLines[0]) ? 1 : 0
			const lastLine = rawLines[rawLines.length - 1]
			const end =
				rawLines.length > start && lastLine !== undefined && COMARK_CLOSE_RE.test(lastLine)
					? rawLines.length - 1
					: rawLines.length
			return rawLines.slice(start, end).join("\n")
		}
		case "link_preview": {
			const urlMatch = block.text.match(LINK_PREVIEW_URL_ATTR_RE)
			if (urlMatch !== null && urlMatch[1] !== undefined && urlMatch[1].length > 0) {
				return urlMatch[1]
			}
			return block.text
		}
		case "divider":
			return ""
		case "paragraph":
			return block.text
	}
}

function formatListTarget(prefix: string, indent: string, inner: string): string {
	const rawLines = inner.split(/\r?\n/)
	const firstLine = rawLines[0] ?? ""
	if (rawLines.length === 1) {
		return `${prefix}${firstLine}`
	}
	const rest = rawLines.slice(1).map((line) => (line.length > 0 ? `${indent}${line}` : ""))
	return [`${prefix}${firstLine}`, ...rest].join("\n")
}

export function turnMarkdownBlockInto(
	doc: string,
	index: number,
	target: MarkdownBlockTurnTarget,
	trapTitle?: string
): MarkdownBlockEditResult | null {
	const blocks = parseMarkdownBlocks(doc)
	const block = blocks[index]
	if (block === undefined) {
		return null
	}

	const inner = extractBlockInnerContent(block)
	const singleLineInner = inner.replace(/\r?\n+/g, " ")
	let replacement: string
	let innerEndOffset: number

	switch (target) {
		case "paragraph":
			replacement = inner
			innerEndOffset = replacement.length
			break
		case "heading1":
			replacement = `# ${singleLineInner}`
			innerEndOffset = replacement.length
			break
		case "heading2":
			replacement = `## ${singleLineInner}`
			innerEndOffset = replacement.length
			break
		case "heading3":
			replacement = `### ${singleLineInner}`
			innerEndOffset = replacement.length
			break
		case "bullet_list_item":
			replacement = formatListTarget("- ", "  ", inner)
			innerEndOffset = replacement.length
			break
		case "numbered_list_item":
			replacement = formatListTarget("1. ", "   ", inner)
			innerEndOffset = replacement.length
			break
		case "todo_list_item":
			replacement = formatListTarget("- [ ] ", "  ", inner)
			innerEndOffset = replacement.length
			break
		case "blockquote":
			replacement =
				inner.length === 0
					? "> "
					: inner
							.split(/\r?\n/)
							.map((line) => (line.length > 0 ? `> ${line}` : ">"))
							.join("\n")
			innerEndOffset = replacement.length
			break
		case "fenced_code": {
			const prefix = "```\n"
			replacement = `${prefix}${inner}\n\`\`\``
			innerEndOffset = prefix.length + inner.length
			break
		}
		case "display_math": {
			const prefix = "$$\n"
			replacement = `${prefix}${inner}\n$$`
			innerEndOffset = prefix.length + inner.length
			break
		}
		case "trap_alert": {
			const cleanedTitle = (trapTitle ?? DEFAULT_TRAP_ALERT_TITLE).replace(/[\r\n"]+/g, " ").trim()
			const safeTitle = cleanedTitle.length > 0 ? cleanedTitle : DEFAULT_TRAP_ALERT_TITLE
			const prefix = `::trap-alert{title="${safeTitle}"}\n`
			replacement = `${prefix}${inner}\n::`
			innerEndOffset = prefix.length + inner.length
			break
		}
	}

	const nextDoc =
		doc.trim().length === 0
			? replacement
			: `${doc.slice(0, block.from)}${replacement}${doc.slice(block.to)}`
	const selectionAnchor = doc.trim().length === 0 ? innerEndOffset : block.from + innerEndOffset
	return {
		nextDoc,
		selectionAnchor
	}
}

export function extractStandaloneHttpsUrl(text: string): string | null {
	const trimmed = text.trim()
	if (trimmed.length === 0 || trimmed.includes("\n") || trimmed.includes("\r")) {
		return null
	}

	let candidate = trimmed
	if (trimmed.startsWith("<") && trimmed.endsWith(">")) {
		candidate = trimmed.slice(1, -1)
	} else if (trimmed.startsWith("[") && trimmed.endsWith(")")) {
		const sepIndex = trimmed.indexOf("](")
		if (sepIndex === -1) {
			return null
		}
		const label = trimmed.slice(1, sepIndex)
		const url = trimmed.slice(sepIndex + 2, -1)
		if (label !== url) {
			return null
		}
		candidate = url
	}

	if (!candidate.startsWith("https://") || /\s/.test(candidate)) {
		return null
	}
	if (!URL.canParse(candidate)) {
		return null
	}
	const parsed = new URL(candidate)
	if (parsed.protocol !== "https:" || parsed.hostname.length === 0) {
		return null
	}
	return candidate
}
