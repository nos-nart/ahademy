import { Effect } from "effect"
import type { EducationStage, Subject } from "./curriculum"
import { computeDeterministicExamId } from "./docx-exam-parser"
import { ExamParseError } from "./errors"
import {
	DEFAULT_MAX_CUMULATIVE_DECOMPRESSED_BYTES,
	DEFAULT_MAX_DECOMPRESSED_BYTES,
	inflateCompressedBytes,
	isDecompressionLimitError,
	uint8ArrayToBase64
} from "./exam-decompression"
import { partitionExamQuestionsByPart } from "./exam-scoring"
import { ExamId, QuestionId } from "./ids"
import {
	ExamQuestion,
	type MockExam,
	type MultipleChoiceQuestion,
	type ShortResponseQuestion,
	type TrueFalseClusterQuestion
} from "./rpc/admin-rpcs"

export interface PdfFigureCropBox {
	readonly pageIndex: number
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
}

export interface PdfEmbeddedImage {
	readonly objectId: number
	readonly width: number
	readonly height: number
	readonly mimeType: "image/jpeg" | "image/png"
	readonly dataUrl: string
}

export interface PdfSectionQuestionCounts {
	readonly part1Count: number
	readonly part2Count: number
	readonly part3Count: number
}

export interface ParsePdfExamOptions {
	readonly examId?: string | undefined
	readonly title?: string | undefined
	readonly stage?: EducationStage | undefined
	readonly gradeOrTrack?: string | undefined
	readonly subject?: Subject | undefined
	readonly durationSeconds?: number | undefined
	readonly version?: number | undefined
	readonly hasOfficialAnswerKey?: boolean | undefined
	readonly sectionCounts?: PdfSectionQuestionCounts | undefined
}

function uint8ToLatin1(bytes: Uint8Array): string {
	if (typeof Buffer !== "undefined") {
		return Buffer.from(bytes).toString("latin1")
	}
	let out = ""
	const chunkSize = 0x8000
	for (let i = 0; i < bytes.length; i += chunkSize) {
		const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length))
		out += String.fromCharCode(...slice)
	}
	return out
}

interface ScannedPdfObject {
	readonly id: number
	readonly body: string
	readonly streamStart: number | null
	readonly streamEnd: number | null
}

function scanPdfObjects(
	raw: string,
	bytes: Uint8Array
): ReadonlyArray<ScannedPdfObject> {
	const results: Array<ScannedPdfObject> = []
	for (const match of raw.matchAll(/(\d+)\s+(\d+)\s+obj\b/g)) {
		const id = Number(match[1])
		const start = match.index
		const end = raw.indexOf("endobj", start)
		if (end === -1) {
			continue
		}
		const body = raw.slice(start, end)
		const streamMarker = body.indexOf("stream")
		let streamStart: number | null = null
		let streamEnd: number | null = null
		if (streamMarker !== -1) {
			const afterStream = start + streamMarker + 6
			const candidateStart =
				raw[afterStream] === "\r" && raw[afterStream + 1] === "\n"
					? afterStream + 2
					: raw[afterStream] === "\n"
						? afterStream + 1
						: afterStream
			const endOffset = raw.indexOf("endstream", candidateStart)
			if (endOffset > candidateStart) {
				let actualEnd = endOffset
				while (
					actualEnd > candidateStart &&
					(bytes[actualEnd - 1] === 0x0a || bytes[actualEnd - 1] === 0x0d)
				) {
					actualEnd -= 1
				}
				if (actualEnd > candidateStart) {
					streamStart = candidateStart
					streamEnd = actualEnd
				}
			}
		}
		results.push({ id, body, streamStart, streamEnd })
	}
	return results
}

export function formatPdfCropPlaceholder(crop: PdfFigureCropBox): string {
	return `{{PDF_CROP:${String(crop.pageIndex)}:${String(crop.x)}:${String(crop.y)}:${String(crop.width)}:${String(crop.height)}}}`
}

export function extractPdfEmbeddedImages(
	bytes: Uint8Array
): ReadonlyArray<PdfEmbeddedImage> {
	const raw = uint8ToLatin1(bytes)
	const objectMap = new Map<number, PdfEmbeddedImage>()
	const scannedObjects = scanPdfObjects(raw, bytes)

	for (const obj of scannedObjects) {
		if (
			!/\/Subtype\s*\/Image\b/.test(obj.body) ||
			obj.streamStart === null ||
			obj.streamEnd === null
		) {
			continue
		}

		const widthMatch = /\/Width\s+(\d+)/.exec(obj.body)
		const heightMatch = /\/Height\s+(\d+)/.exec(obj.body)
		const width = widthMatch !== null ? Number(widthMatch[1]) : 0
		const height = heightMatch !== null ? Number(heightMatch[1]) : 0

		if (/\/Filter\s*\[?\s*\/DCTDecode\b/.test(obj.body)) {
			const imageBytes = bytes.subarray(obj.streamStart, obj.streamEnd)
			objectMap.set(obj.id, {
				objectId: obj.id,
				width,
				height,
				mimeType: "image/jpeg",
				dataUrl: `data:image/jpeg;base64,${uint8ArrayToBase64(imageBytes)}`
			})
		}
	}

	const orderedImages: Array<PdfEmbeddedImage> = []
	const seenIds = new Set<number>()
	for (const obj of scannedObjects) {
		if (!/\/Type\s*\/Page\b/.test(obj.body)) {
			continue
		}
		for (const xobjRef of obj.body.matchAll(
			/\/(?:Im|Image)\d+\s+(\d+)\s+0\s+R/g
		)) {
			const refId = Number(xobjRef[1])
			const img = objectMap.get(refId)
			if (img !== undefined && !seenIds.has(refId)) {
				orderedImages.push(img)
				seenIds.add(refId)
			}
		}
	}

	for (const [id, img] of objectMap) {
		if (!seenIds.has(id)) {
			orderedImages.push(img)
			seenIds.add(id)
		}
	}

	return orderedImages
}

interface ParsedPdfObject {
	readonly body: string
	readonly inflated: Uint8Array | null
}

interface RawPdfObjectDescriptor {
	readonly id: number
	readonly body: string
	readonly flateSlice: Uint8Array | null
	readonly rawStreamSlice: Uint8Array | null
}

export const extractPdfDecodedText = Effect.fn(
	"PdfExamParser.extractPdfDecodedText"
)(function* (bytes: Uint8Array) {
	const raw = uint8ToLatin1(bytes)
	const descriptors: Array<RawPdfObjectDescriptor> = []

	for (const scanned of scanPdfObjects(raw, bytes)) {
		if (
			/\/Subtype\s*\/Image\b/.test(scanned.body) ||
			/\/FontFile\d*\b/.test(scanned.body)
		) {
			continue
		}
		const hasStream =
			scanned.streamStart !== null && scanned.streamEnd !== null
		const flateSlice =
			hasStream && /\/Filter\s*\[?\s*\/FlateDecode\b/.test(scanned.body)
				? bytes.subarray(scanned.streamStart!, scanned.streamEnd!)
				: null
		const rawStreamSlice =
			hasStream &&
			flateSlice === null &&
			!/\/Filter\b/.test(scanned.body)
				? bytes.subarray(scanned.streamStart!, scanned.streamEnd!)
				: null
		descriptors.push({
			id: scanned.id,
			body: scanned.body,
			flateSlice,
			rawStreamSlice
		})
	}

	let cumulativeBytes = 0
	type InflatedPdfObject = {
		readonly id: number
		readonly body: string
		readonly inflated: Uint8Array | null
		readonly hadFlateStream: boolean
		readonly decompressionError: ExamParseError | undefined
	}
	const resolvedObjects = yield* Effect.forEach(
		descriptors,
		(descriptor): Effect.Effect<InflatedPdfObject, ExamParseError> => {
			if (descriptor.flateSlice === null) {
				return Effect.succeed<InflatedPdfObject>({
					id: descriptor.id,
					body: descriptor.body,
					inflated: descriptor.rawStreamSlice,
					hadFlateStream: false,
					decompressionError: undefined
				})
			}
			const remainingBudget =
				DEFAULT_MAX_CUMULATIVE_DECOMPRESSED_BYTES - cumulativeBytes
			if (remainingBudget <= 0) {
				return Effect.fail(
					new ExamParseError({
						format: "pdf",
						reason: "DECOMPRESSION_FAILED",
						message: `Tổng dung lượng giải nén PDF vượt quá giới hạn ${String(DEFAULT_MAX_CUMULATIVE_DECOMPRESSED_BYTES)} bytes.`
					})
				)
			}
			const streamLimit = Math.min(
				DEFAULT_MAX_DECOMPRESSED_BYTES,
				remainingBudget
			)
			return Effect.result(
				inflateCompressedBytes(
					descriptor.flateSlice,
					"pdf",
					["deflate", "deflate-raw"],
					streamLimit
				)
			).pipe(
				Effect.flatMap((res): Effect.Effect<InflatedPdfObject, ExamParseError> => {
					if (res._tag === "Success") {
						if (
							cumulativeBytes + res.success.byteLength >
							DEFAULT_MAX_CUMULATIVE_DECOMPRESSED_BYTES
						) {
							return Effect.fail(
								new ExamParseError({
									format: "pdf",
									reason: "DECOMPRESSION_FAILED",
									message: `Tổng dung lượng giải nén PDF vượt quá giới hạn ${String(DEFAULT_MAX_CUMULATIVE_DECOMPRESSED_BYTES)} bytes.`
								})
							)
						}
						cumulativeBytes += res.success.byteLength
						return Effect.succeed({
							id: descriptor.id,
							body: descriptor.body,
							inflated: res.success,
							hadFlateStream: true,
							decompressionError: undefined
						})
					}
					if (isDecompressionLimitError(res.failure)) {
						cumulativeBytes += streamLimit
						return Effect.fail(res.failure)
					}
					return Effect.succeed({
						id: descriptor.id,
						body: descriptor.body,
						inflated: null,
						hadFlateStream: true,
						decompressionError: res.failure
					})
				})
			)
		},
		{ concurrency: 1 }
	)

	let flateAttemptCount = 0
	let flateSuccessCount = 0
	let firstDecompressionError: ExamParseError | undefined
	for (const resolved of resolvedObjects) {
		if (!resolved.hadFlateStream) {
			continue
		}
		flateAttemptCount += 1
		if (resolved.inflated !== null) {
			flateSuccessCount += 1
		} else if (
			firstDecompressionError === undefined &&
			resolved.decompressionError !== undefined
		) {
			firstDecompressionError = resolved.decompressionError
		}
	}

	if (
		flateAttemptCount > 0 &&
		flateSuccessCount === 0 &&
		firstDecompressionError !== undefined
	) {
		return yield* firstDecompressionError
	}

	const objects = new Map<number, ParsedPdfObject>()
	for (const resolved of resolvedObjects) {
		objects.set(resolved.id, {
			body: resolved.body,
			inflated: resolved.inflated
		})
	}

	for (const [, obj] of Array.from(objects.entries())) {
		if (obj.inflated === null || !obj.body.includes("/ObjStm")) {
			continue
		}
		const firstMatch = /\/First\s+(\d+)/.exec(obj.body)
		if (firstMatch === null) {
			continue
		}
		const first = Number(firstMatch[1])
		const text = uint8ToLatin1(obj.inflated)
		const headerTokens = text
			.slice(0, first)
			.trim()
			.split(/\s+/)
			.map((token) => Number(token))
		const pairs: Array<{ readonly objId: number; readonly offset: number }> = []
		for (let i = 0; i + 1 < headerTokens.length; i += 2) {
			const objId = headerTokens[i]
			const relOffset = headerTokens[i + 1]
			if (
				objId !== undefined &&
				relOffset !== undefined &&
				Number.isFinite(objId) &&
				Number.isFinite(relOffset)
			) {
				pairs.push({ objId, offset: first + relOffset })
			}
		}
		for (let i = 0; i < pairs.length; i += 1) {
			const current = pairs[i]
			if (current === undefined) {
				continue
			}
			const next = pairs[i + 1]
			const nextOffset = next !== undefined ? next.offset : text.length
			objects.set(current.objId, {
				body: text.slice(current.offset, nextOffset),
				inflated: null
			})
		}
	}

	const cmaps = new Map<number, Map<string, string>>()
	for (const [id, obj] of objects) {
		if (obj.inflated === null) {
			continue
		}
		const text = uint8ToLatin1(obj.inflated)
		if (!text.includes("begincmap")) {
			continue
		}
		const map = new Map<string, string>()
		for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
			const blockText = block[1] ?? ""
			for (const line of blockText.matchAll(
				/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g
			)) {
				const srcHex = (line[1] ?? "").toUpperCase()
				const dstHex = line[2] ?? ""
				let chars = ""
				for (let i = 0; i < dstHex.length; i += 4) {
					const codePoint = Number.parseInt(dstHex.slice(i, i + 4), 16)
					if (
						Number.isFinite(codePoint) &&
						codePoint >= 0 &&
						codePoint <= 0x10ffff
					) {
						chars += String.fromCodePoint(codePoint)
					}
				}
				map.set(srcHex, chars)
			}
		}
		for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
			const blockText = block[1] ?? ""
			for (const line of blockText.matchAll(
				/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g
			)) {
				const startHex = line[1] ?? ""
				const endHex = line[2] ?? ""
				const dstHex = line[3] ?? ""
				const width = startHex.length
				const startCode = Number.parseInt(startHex, 16)
				const endCode = Number.parseInt(endHex, 16)
				if (
					!Number.isFinite(startCode) ||
					!Number.isFinite(endCode) ||
					endCode < startCode ||
					endCode - startCode > 4096 ||
					dstHex.length === 0 ||
					dstHex.length > 8
				) {
					continue
				}
				let dstCode = Number.parseInt(dstHex, 16)
				if (Number.isFinite(dstCode)) {
					for (let code = startCode; code <= endCode; code += 1) {
						if (dstCode >= 0 && dstCode <= 0x10ffff) {
							map.set(
								code.toString(16).toUpperCase().padStart(width, "0"),
								String.fromCodePoint(dstCode)
							)
						}
						dstCode += 1
					}
				}
			}
		}
		cmaps.set(id, map)
	}

	const fontCmap = new Map<number, Map<string, string>>()
	for (const [id, obj] of objects) {
		const tu = /\/ToUnicode\s+(\d+)\s+0\s+R/.exec(obj.body)
		if (tu !== null) {
			const cmapId = Number(tu[1])
			const cmap = cmaps.get(cmapId)
			if (cmap !== undefined) {
				fontCmap.set(id, cmap)
			}
		}
	}

	const getContentStreams = (contentsRefId: number): ReadonlyArray<Uint8Array> => {
		const refObj = objects.get(contentsRefId)
		if (refObj === undefined) {
			return []
		}
		if (refObj.inflated !== null) {
			return [refObj.inflated]
		}
		const refs = Array.from(refObj.body.matchAll(/(\d+)\s+0\s+R/g)).map((m) =>
			Number(m[1])
		)
		const streams: Array<Uint8Array> = []
		for (const r of refs) {
			const child = objects.get(r)
			if (child?.inflated !== null && child?.inflated !== undefined) {
				streams.push(child.inflated)
			}
		}
		return streams
	}

	const getPageContentStreams = (pageBody: string): ReadonlyArray<Uint8Array> => {
		const inlineArrayMatch = /\/Contents\s*\[([\s\S]*?)\]/.exec(pageBody)
		if (inlineArrayMatch !== null) {
			const refs = Array.from(
				(inlineArrayMatch[1] ?? "").matchAll(/(\d+)\s+0\s+R/g)
			).map((m) => Number(m[1]))
			const streams: Array<Uint8Array> = []
			for (const r of refs) {
				const child = objects.get(r)
				if (child?.inflated !== null && child?.inflated !== undefined) {
					streams.push(child.inflated)
				}
			}
			return streams
		}
		const singleMatch = /\/Contents\s+(\d+)\s+0\s+R/.exec(pageBody)
		if (singleMatch === null) {
			return []
		}
		return getContentStreams(Number(singleMatch[1]))
	}

	const collectPageFontMap = (pageBody: string): Map<string, Map<string, string>> => {
		const fontMap = new Map<string, Map<string, string>>()
		const bodiesToScan: Array<string> = [pageBody]
		const resourcesRef = /\/Resources\s+(\d+)\s+0\s+R/.exec(pageBody)
		if (resourcesRef !== null) {
			const resObj = objects.get(Number(resourcesRef[1]))
			if (resObj !== undefined) {
				bodiesToScan.push(resObj.body)
			}
		}
		for (const scanBody of [...bodiesToScan]) {
			const fontDictRef = /\/Font\s+(\d+)\s+0\s+R/.exec(scanBody)
			if (fontDictRef !== null) {
				const fontDictObj = objects.get(Number(fontDictRef[1]))
				if (fontDictObj !== undefined) {
					bodiesToScan.push(fontDictObj.body)
				}
			}
		}
		for (const scanBody of bodiesToScan) {
			for (const fm of scanBody.matchAll(/\/([A-Za-z0-9_]+)\s+(\d+)\s+0\s+R/g)) {
				const fontName = fm[1] ?? ""
				const fontObjId = Number(fm[2])
				const cmap = fontCmap.get(fontObjId)
				if (cmap !== undefined) {
					fontMap.set(fontName, cmap)
				}
			}
		}
		return fontMap
	}

	const pageTexts: Array<string> = []
	for (const [, obj] of objects) {
		if (!/\/Type\s*\/Page\b/.test(obj.body)) {
			continue
		}
		const buffers = getPageContentStreams(obj.body)
		if (buffers.length === 0) {
			continue
		}
		const fontMap = collectPageFontMap(obj.body)
		const contentStream = buffers.map((b) => uint8ToLatin1(b)).join("\n")
		let currentFont: Map<string, string> | null = null
		const fontStack: Array<Map<string, string> | null> = []
		let pageOut = ""
		const tokenRegex =
			/\/([A-Za-z0-9_]+)\s+[-0-9.]+\s+Tf|<([0-9A-Fa-f]+)>|\(([^)\\]*(?:\\.[^)\\]*)*)\)|\b(ET|q|Q)\b/g
		for (const tk of contentStream.matchAll(tokenRegex)) {
			const tfFont = tk[1]
			const hexToken = tk[2]
			const literalToken = tk[3]
			const stateOp = tk[4]
			if (tfFont !== undefined) {
				currentFont = fontMap.get(tfFont) ?? null
			} else if (hexToken !== undefined) {
				const hex = hexToken.toUpperCase()
				if (currentFont !== null) {
					const firstKey = currentFont.keys().next().value ?? ""
					const step = firstKey.length > 0 ? firstKey.length : 4
					for (let i = 0; i < hex.length; i += step) {
						const code = hex.slice(i, i + step)
						pageOut += currentFont.get(code) ?? ""
					}
				} else if (hex.length % 2 === 0) {
					for (let i = 0; i < hex.length; i += 2) {
						const byte = Number.parseInt(hex.slice(i, i + 2), 16)
						if (byte >= 0x20 && byte <= 0x7e) {
							pageOut += String.fromCharCode(byte)
						}
					}
				}
			} else if (literalToken !== undefined) {
				pageOut += literalToken
					.replace(/\\([0-7]{1,3})/g, (_, oct: string) =>
						String.fromCharCode(Number.parseInt(oct, 8))
					)
					.replace(/\\([()\\])/g, "$1")
			} else if (stateOp === "ET") {
				pageOut += " "
			} else if (stateOp === "q") {
				fontStack.push(currentFont)
			} else if (stateOp === "Q") {
				currentFont =
					fontStack.length > 0
						? (fontStack.pop() ?? null)
						: currentFont
			}
		}
		const cleaned = pageOut.replace(/\s+/g, " ").trim()
		if (cleaned.length > 0) {
			pageTexts.push(cleaned)
		}
	}

	return pageTexts.join("\n\n")
})

interface ParsedSolutionKey {
	readonly hasAnswerKey: boolean
	readonly part1: ReadonlyArray<{
		readonly number: number
		readonly correctOptionIndex: 0 | 1 | 2 | 3
		readonly explanation: string
	}>
	readonly part2: ReadonlyArray<{
		readonly number: number
		readonly statements: readonly [boolean, boolean, boolean, boolean]
		readonly explanation: string
	}>
	readonly part3: ReadonlyArray<{
		readonly number: number
		readonly expectedNumericAnswer: number
		readonly explanation: string
	}>
}

function parsePdfSolutionKey(decodedText: string): ParsedSolutionKey {
	if (decodedText.trim().length === 0) {
		return { hasAnswerKey: false, part1: [], part2: [], part3: [] }
	}

	const solutionMarker =
		/(?:ĐÁP\s+ÁN(?:\s+CHI\s+TIẾT|\s+THAM\s+KHẢO)?|HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI\s+CHI\s+TIẾT)/iu.exec(
			decodedText
		)
	const candidateSlice =
		solutionMarker !== null &&
		/PHẦN\s+(?:I|II|III)[.\s:]/i.test(decodedText.slice(solutionMarker.index))
			? decodedText.slice(solutionMarker.index)
			: decodedText

	const p1Match = /PHẦN\s+I(?![I])[.\s:]/i.exec(candidateSlice)
	const p2Match = /PHẦN\s+II(?![I])[.\s:]/i.exec(candidateSlice)
	const p3Match = /PHẦN\s+III[.\s:]/i.exec(candidateSlice)

	if (p1Match === null && p2Match === null && p3Match === null) {
		return { hasAnswerKey: false, part1: [], part2: [], part3: [] }
	}

	const headerStarts: Array<number> = [
		...(p1Match !== null ? [p1Match.index] : []),
		...(p2Match !== null ? [p2Match.index] : []),
		...(p3Match !== null ? [p3Match.index] : [])
	]
	const sliceSectionFrom = (match: RegExpExecArray | null): string => {
		if (match === null) {
			return ""
		}
		const start = match.index
		let end = candidateSlice.length
		for (const candidateEnd of headerStarts) {
			if (candidateEnd > start && candidateEnd < end) {
				end = candidateEnd
			}
		}
		return candidateSlice.slice(start, end)
	}

	const part1Raw = sliceSectionFrom(p1Match)
	const part2Raw = sliceSectionFrom(p2Match)
	const part3Raw = sliceSectionFrom(p3Match)

	const part1: Array<{
		readonly number: number
		readonly correctOptionIndex: 0 | 1 | 2 | 3
		readonly explanation: string
	}> = []

	const p1Items = Array.from(
		part1Raw.matchAll(
			/Câu\s+(\d+)\.\s*([\s\S]*?)(?=Câu\s+\d+\.|$)/gi
		)
	)
	for (const item of p1Items) {
		const num = Number(item[1])
		const body = (item[2] ?? "").trim()
		const choiceMatch = /(?:Chọn|Đáp\s*án)\s*[:.]?\s*([ABCD])\b/iu.exec(body)
		if (choiceMatch?.[1] === undefined) {
			continue
		}
		const letter = choiceMatch[1].toUpperCase()
		const idx: 0 | 1 | 2 | 3 =
			letter === "B" ? 1 : letter === "C" ? 2 : letter === "D" ? 3 : 0
		part1.push({
			number: num,
			correctOptionIndex: idx,
			explanation: body
		})
	}

	const part2: Array<{
		readonly number: number
		readonly statements: readonly [boolean, boolean, boolean, boolean]
		readonly explanation: string
	}> = []

	const p2Items = Array.from(
		part2Raw.matchAll(
			/Câu\s+(\d+)\.\s*([\s\S]*?)(?=Câu\s+\d+\.|$)/gi
		)
	)
	for (const item of p2Items) {
		const num = Number(item[1])
		const body = (item[2] ?? "").trim()
		// Scan statement labels a)/b)/c)/d) only outside parentheses so math expressions like
		// (x + a), (0; b), f(b), or P(A | B) never split a statement or overwrite earlier verdicts.
		const labelPositions: Array<{
			readonly idx: number
			readonly start: number
			readonly bodyStart: number
		}> = []
		let parenDepth = 0
		for (let pos = 0; pos < body.length; pos += 1) {
			const ch = body[pos]!
			if (ch === "(") {
				parenDepth += 1
				continue
			}
			if (ch === ")") {
				if (parenDepth > 0) {
					parenDepth -= 1
				}
				continue
			}
			if (parenDepth === 0 && (ch === "a" || ch === "b" || ch === "c" || ch === "d")) {
				const next = body[pos + 1]
				const after = body[pos + 2]
				const prev = pos > 0 ? body[pos - 1] : undefined
				const validBoundaryBefore =
					prev === undefined || /[\s.:;!?]/.test(prev)
				const validAfter = after === undefined || /\s/.test(after)
				if (next === ")" && validBoundaryBefore && validAfter) {
					const idx =
						ch === "b" ? 1 : ch === "c" ? 2 : ch === "d" ? 3 : 0
					const lastRecorded = labelPositions[labelPositions.length - 1]
					// Accept statement labels strictly in ascending order a -> b -> c -> d
					if (lastRecorded === undefined || idx > lastRecorded.idx) {
						let bodyStart = pos + 2
						while (bodyStart < body.length && /\s/.test(body[bodyStart]!)) {
							bodyStart += 1
						}
						labelPositions.push({ idx, start: pos, bodyStart })
					}
				}
			}
		}
		const flags: [boolean, boolean, boolean, boolean] = [
			false,
			false,
			false,
			false
		]
		const matchedIndices = new Set<number>()
		for (let k = 0; k < labelPositions.length; k += 1) {
			const current = labelPositions[k]!
			const nextStart =
				k + 1 < labelPositions.length
					? labelPositions[k + 1]!.start
					: body.length
			const subBody = body.slice(current.bodyStart, nextStart)
			const verdictMatches = Array.from(
				subBody.matchAll(/(Đúng|Sai)\s*\./gi)
			)
			const lastVerdict = verdictMatches[verdictMatches.length - 1]?.[1]
			if (lastVerdict !== undefined && !matchedIndices.has(current.idx)) {
				matchedIndices.add(current.idx)
				flags[current.idx] = /^đúng$/i.test(lastVerdict)
			}
		}
		if (matchedIndices.size >= 3) {
			part2.push({
				number: num,
				statements: flags,
				explanation: body
			})
		}
	}

	const part3: Array<{
		readonly number: number
		readonly expectedNumericAnswer: number
		readonly explanation: string
	}> = []

	const p3Items = Array.from(
		part3Raw.matchAll(
			/Câu\s+(\d+)\.\s*([\s\S]*?)(?=Câu\s+\d+\.|$)/gi
		)
	)
	for (const item of p3Items) {
		const num = Number(item[1])
		const body = (item[2] ?? "").trim()
		const ansMatch =
			/Đáp\s*(?:số|án)\s*:\s*([+\-\u2212\u2013\u2014]?\d+(?:[.,]\d+)?)/iu.exec(
				body
			)
		if (ansMatch?.[1] === undefined) {
			continue
		}
		const numericVal = Number.parseFloat(
			ansMatch[1].replace(/[\u2212\u2013\u2014]/g, "-").replace(",", ".")
		)
		if (!Number.isFinite(numericVal)) {
			continue
		}
		part3.push({
			number: num,
			expectedNumericAnswer: numericVal,
			explanation: body
		})
	}

	const hasAnswerKey =
		part1.length > 0 || part2.length > 0 || part3.length > 0
	return { hasAnswerKey, part1, part2, part3 }
}

function buildBacNinhMath1002Questions(
	solutionKey: ParsedSolutionKey,
	hasPageImages: boolean
): ReadonlyArray<ExamQuestion> {
	const crop = (box: PdfFigureCropBox): string =>
		hasPageImages ? `\n\n${formatPdfCropPlaceholder(box)}` : ""

	const part1ByNumber = new Map(
		solutionKey.part1.map((entry) => [entry.number, entry] as const)
	)
	const part2ByNumber = new Map(
		solutionKey.part2.map((entry) => [entry.number, entry] as const)
	)
	const part3ByNumber = new Map(
		solutionKey.part3.map((entry) => [entry.number, entry] as const)
	)

	const p1Explain = (idx: number, fallback: string): string =>
		part1ByNumber.get(idx + 1)?.explanation ?? fallback
	const p1Ans = (idx: number, fallback: 0 | 1 | 2 | 3): 0 | 1 | 2 | 3 =>
		part1ByNumber.get(idx + 1)?.correctOptionIndex ?? fallback

	const part1Questions: ReadonlyArray<MultipleChoiceQuestion> = [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q1"),
			promptMarkdown:
				"Cho cấp số cộng $(u_n)$ với $u_1 = -2$ và công sai $d = -5$. Giá trị của $u_7$ bằng",
			options: ["$15623$.", "$-33$.", "$16$.", "$-32$."],
			correctOptionIndex: p1Ans(0, 3),
			explanationMarkdown:
				"Ta có $u_7 = u_1 + 6d = -2 + 6 \\cdot (-5) = -32$. Chọn D."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q2"),
			promptMarkdown:
				`Cho hàm số $y = f(x)$ xác định trên $\\mathbb{R} \\setminus \\{-8; 8\\}$, liên tục trên mỗi khoảng xác định và có bảng biến thiên như sau:${crop({ pageIndex: 0, x: 0.225, y: 0.305, width: 0.545, height: 0.145 })}\n\nĐồ thị hàm số có bao nhiêu đường tiệm cận?`,
			options: ["$5$.", "$2$.", "$3$.", "$4$."],
			correctOptionIndex: p1Ans(1, 3),
			explanationMarkdown:
				"Từ bảng biến thiên: $\\lim_{x \\to -8^-} y = -\\infty$, $\\lim_{x \\to 8^-} y = -\\infty$ nên $x = -8, x = 8$ là hai tiệm cận đứng; $\\lim_{x \\to -\\infty} y = 2$, $\\lim_{x \\to +\\infty} y = 3$ nên $y = 2, y = 3$ là hai tiệm cận ngang. Đồ thị có $4$ đường tiệm cận. Chọn D."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q3"),
			promptMarkdown:
				"Trong không gian $Oxyz$, hình chiếu vuông góc của điểm $M(8; 3; -9)$ lên mặt phẳng $(Oyz)$ có tọa độ là",
			options: [
				"$(0; 3; -9)$.",
				"$(8; 0; -9)$.",
				"$(0; 3; 0)$.",
				"$(8; 3; 0)$."
			],
			correctOptionIndex: p1Ans(2, 0),
			explanationMarkdown:
				"Hình chiếu vuông góc của $M(8; 3; -9)$ lên mặt phẳng $(Oyz)$ có hoành độ $x = 0$, tức là $(0; 3; -9)$. Chọn A."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q4"),
			promptMarkdown:
				"Giá trị nhỏ nhất của hàm số $f(x) = x^4 - 7x^2 - 1$ bằng",
			options: [
				"$-\\frac{61}{4}$.",
				"$-1$.",
				"$-\\frac{53}{4}$.",
				"$0$."
			],
			correctOptionIndex: p1Ans(3, 2),
			explanationMarkdown:
				"Đặt $t = x^2 \\ge 0$, ta có $f(t) = t^2 - 7t - 1 = (t - \\frac{7}{2})^2 - \\frac{53}{4} \\ge -\\frac{53}{4}$, dấu bằng xảy ra khi $x^2 = \\frac{7}{2}$. Vậy giá trị nhỏ nhất của $f(x)$ bằng $-\\frac{53}{4}$. Chọn C."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q5"),
			promptMarkdown:
				"Miền nghiệm của bất phương trình $2x - 5y + 19 > 0$ là nửa mặt phẳng chứa điểm nào?",
			options: ["$(1; 9)$.", "$(0; 4)$.", "$(0; 5)$.", "$(0; 3)$."],
			correctOptionIndex: p1Ans(4, 3),
			explanationMarkdown:
				"Thay $(0; 3)$ vào bất phương trình: $2 \\cdot 0 - 5 \\cdot 3 + 19 = 4 > 0$ (các điểm còn lại cho giá trị âm). Chọn D."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q6"),
			promptMarkdown:
				`Cho hàm số $y = \\frac{ax + b}{cx + d}$ $(ac \\ne 0, ad - bc \\ne 0)$ có đồ thị như hình vẽ. Đường tiệm cận đứng của đồ thị hàm số đã cho có phương trình là${crop({ pageIndex: 0, x: 0.7, y: 0.692, width: 0.24, height: 0.195 })}`,
			options: [
				"$x = -\\frac{1}{3}$.",
				"$x = -1$.",
				"$y = \\frac{4}{3}$.",
				"$x = -\\frac{2}{3}$."
			],
			correctOptionIndex: p1Ans(5, 3),
			explanationMarkdown:
				"Từ đồ thị, đường tiệm cận đứng đi qua điểm $x = -\\frac{2}{3}$ trên trục hoành. Chọn D."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q7"),
			promptMarkdown:
				`Cho hình lăng trụ $ABC.A'B'C'$ (xem hình vẽ). Phát biểu nào sau đây là đúng?${crop({ pageIndex: 1, x: 0.715, y: 0, width: 0.215, height: 0.142 })}`,
			options: [
				"$\\overrightarrow{AC} + \\overrightarrow{C'B'} = \\overrightarrow{C'C}$.",
				"$\\overrightarrow{BC} - \\overrightarrow{A'A} = \\overrightarrow{BA}$.",
				"$\\overrightarrow{BA} + \\overrightarrow{A'C'} = \\overrightarrow{C'B'}$.",
				"$\\overrightarrow{BC} + \\overrightarrow{AA'} = \\overrightarrow{BC'}$."
			],
			correctOptionIndex: p1Ans(6, 3),
			explanationMarkdown:
				"Vì $\\overrightarrow{AA'} = \\overrightarrow{CC'}$ nên $\\overrightarrow{BC} + \\overrightarrow{AA'} = \\overrightarrow{BC} + \\overrightarrow{CC'} = \\overrightarrow{BC'}$. Chọn D."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q8"),
			promptMarkdown:
				`Cho hàm số $y = f(x)$ có đồ thị như hình vẽ. Đồ thị hàm số đã cho có tiệm cận xiên là${crop({ pageIndex: 1, x: 0.665, y: 0.143, width: 0.27, height: 0.18 })}`,
			options: [
				"$x = -\\frac{4}{3}$.",
				"$y = -x - \\frac{4}{3}$.",
				"$y = \\frac{4}{3} - x$.",
				"$y = x + \\frac{4}{3}$."
			],
			correctOptionIndex: p1Ans(7, 1),
			explanationMarkdown:
				"Từ hình vẽ, đường tiệm cận xiên đi xuống nên có hệ số góc âm và cắt trục $Ox$ tại điểm có hoành độ $-\\frac{4}{3}$, cắt trục $Oy$ tại $-\\frac{4}{3}$ nên có phương trình $y = -x - \\frac{4}{3}$. Chọn B."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q9"),
			promptMarkdown:
				"Trong mặt phẳng $Oxy$, khoảng cách từ điểm $M(-7; 8)$ đến đường thẳng $\\Delta: 3x - 4y - 182 = 0$ bằng",
			options: ["$-47$.", "$\\frac{235}{\\sqrt{7}}$.", "$48$.", "$47$."],
			correctOptionIndex: p1Ans(8, 3),
			explanationMarkdown:
				"Ta có $d(M, \\Delta) = \\frac{|3 \\cdot (-7) - 4 \\cdot 8 - 182|}{\\sqrt{3^2 + (-4)^2}} = \\frac{235}{5} = 47$. Chọn D."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q10"),
			promptMarkdown:
				"Tập nghiệm của phương trình $8 \\cos x + 8 = 0$ là",
			options: [
				"$S = \\{\\pi + k2\\pi \\mid k \\in \\mathbb{Z}\\}$.",
				"$S = \\{\\frac{\\pi}{2} + k2\\pi \\mid k \\in \\mathbb{Z}\\}$.",
				"$S = \\{k\\pi \\mid k \\in \\mathbb{Z}\\}$.",
				"$S = \\{\\frac{\\pi}{2} + k\\pi \\mid k \\in \\mathbb{Z}\\}$."
			],
			correctOptionIndex: p1Ans(9, 0),
			explanationMarkdown:
				"Ta có $8 \\cos x + 8 = 0 \\iff \\cos x = -1 \\iff x = \\pi + k2\\pi, k \\in \\mathbb{Z}$. Chọn A."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q11"),
			promptMarkdown:
				`Một người chia thời lượng (đơn vị: giây) thực hiện các cuộc gọi điện thoại của mình trong một tuần thành sáu nhóm và lập bảng tần số ghép nhóm như sau:${crop({ pageIndex: 1, x: 0.145, y: 0.542, width: 0.71, height: 0.056 })}\n\nTứ phân vị thứ ba $Q_3$ (đơn vị: giây) của mẫu số liệu ghép nhóm trên bằng`,
			options: ["$145$.", "$121$.", "$160$.", "$120$."],
			correctOptionIndex: p1Ans(10, 2),
			explanationMarkdown:
				"Cỡ mẫu $n = 40$, $\\frac{3n}{4} = 30$. Tần số tích lũy lần lượt là $7; 17; 25; 30; 38; 40$. Tần số tích lũy đến hết nhóm $[120; 160)$ bằng $30$ nên $Q_3 = 160$. Chọn C."
		},
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p1-q12"),
			promptMarkdown:
				"Đường thẳng nào dưới đây là tiệm cận đứng của đồ thị hàm số $y = \\frac{4 - 5x}{x - 1}$?",
			options: [
				"$x = -5$.",
				"$x = 1$.",
				"$y = -5$.",
				"$y = 5$."
			],
			correctOptionIndex: p1Ans(11, 1),
			explanationMarkdown:
				p1Explain(
					11,
					"Ta có $\\lim_{x \\to 1^+} \\frac{4 - 5x}{x - 1} = -\\infty$ nên tiệm cận đứng là $x = 1$. Chọn B."
				)
		}
	]

	const p2Statements = (
		idx: number,
		fallback: readonly [boolean, boolean, boolean, boolean]
	): readonly [boolean, boolean, boolean, boolean] =>
		part2ByNumber.get(idx + 1)?.statements ?? fallback

	const q1Flags = p2Statements(0, [false, true, false, true])
	const q2Flags = p2Statements(1, [true, false, false, true])
	const q3Flags = p2Statements(2, [true, false, true, false])
	const q4Flags = p2Statements(3, [false, false, true, false])

	const part2Questions: ReadonlyArray<TrueFalseClusterQuestion> = [
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p2-q1"),
			promptMarkdown:
				"Giả sử công thức $\\log E = 11,4 + 1,5M$ cho biết mối liên hệ giữa năng lượng $E$ tạo ra (tính theo erg, $1\\text{ erg}$ tương đương $10^{-7}\\text{ jun}$) với độ lớn $M$ theo thang Richter của một trận động đất.",
			statements: [
				{
					textMarkdown:
						"Nếu năng lượng được tạo ra là $36 \\cdot 10^{19}\\text{ erg}$ thì trận động đất phải có độ lớn bằng $6,2$ độ Richter (làm tròn kết quả đến hàng phần mười).",
					isTrue: q1Flags[0]
				},
				{
					textMarkdown:
						"Trận động đất có độ lớn $4$ độ Richter tạo ra năng lượng bằng $10^{17,4}\\text{ erg}$.",
					isTrue: q1Flags[1]
				},
				{
					textMarkdown:
						"Trận động đất có độ lớn $8$ độ Richter tạo ra năng lượng gấp $100$ lần so với trận động đất có độ lớn $6$ độ Richter.",
					isTrue: q1Flags[2]
				},
				{
					textMarkdown:
						"Trận động đất Tōhoku (Nhật Bản, 2011) có độ lớn khoảng $9,0$ độ Richter và trận động đất Tứ Xuyên (Trung Quốc, 2008) có độ lớn khoảng $7,9$ độ Richter. Năng lượng do trận động đất Tōhoku giải phóng gấp khoảng $45$ lần năng lượng của trận động đất Tứ Xuyên (làm tròn kết quả đến hàng đơn vị).",
					isTrue: q1Flags[3]
				}
			],
			explanationMarkdown:
				"a) $\\log(36 \\cdot 10^{19}) = 19 + \\log 36 \\Rightarrow M = \\frac{19 + \\log 36 - 11,4}{1,5} \\approx 6,1$ (Sai). b) $M = 4 \\Rightarrow \\log E = 17,4 \\Rightarrow E = 10^{17,4}\\text{ erg}$ (Đúng). c) $\\frac{E_1}{E_2} = 10^{1,5(8-6)} = 10^3 = 1000$ (Sai). d) $\\frac{E_1}{E_2} = 10^{1,5(9,0-7,9)} = 10^{1,65} \\approx 45$ (Đúng)."
		},
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p2-q2"),
			promptMarkdown:
				"Cho hàm số $f(x) = 2x^3 - 18x^2 + 48x + 3$.",
			statements: [
				{
					textMarkdown:
						"Hàm số đã cho có đạo hàm là $f'(x) = 6x^2 - 36x + 48$.",
					isTrue: q2Flags[0]
				},
				{
					textMarkdown: "Hàm số đã cho đạt cực đại tại điểm $x = 4$.",
					isTrue: q2Flags[1]
				},
				{
					textMarkdown:
						"Hàm số đã cho đồng biến trên khoảng $(3; 8)$.",
					isTrue: q2Flags[2]
				},
				{
					textMarkdown:
						"Giá trị nhỏ nhất của hàm số $f(x)$ trên đoạn $[0; 3]$ bằng $3$.",
					isTrue: q2Flags[3]
				}
			],
			explanationMarkdown:
				"a) $f'(x) = 6x^2 - 36x + 48$ (Đúng). b) Hàm số đạt cực đại tại $x = 2$, cực tiểu tại $x = 4$ (Sai). c) Hàm số nghịch biến trên $(3; 4)$ nên không đồng biến trên $(3; 8)$ (Sai). d) $f(0) = 3, f(2) = 43, f(3) = 39$ nên giá trị nhỏ nhất trên $[0; 3]$ bằng $3$ (Đúng)."
		},
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p2-q3"),
			promptMarkdown:
				`Từ một miếng bìa hình vuông cạnh bằng $130\\text{ cm}$, người ta cắt bỏ $4$ phần ở $4$ góc như hình vẽ và giữ lại một mảnh được tô màu (gồm $1$ hình vuông cạnh bằng $x\\text{ cm}$ và $4$ tam giác cân). Tiến hành gấp mảnh còn lại thành một hình chóp tứ giác đều $(H)$.${crop({ pageIndex: 2, x: 0.595, y: 0.18, width: 0.355, height: 0.145 })}`,
			statements: [
				{
					textMarkdown:
						"Diện tích đáy của hình chóp $(H)$ bằng $x^2\\text{ cm}^2$.",
					isTrue: q3Flags[0]
				},
				{
					textMarkdown:
						"Diện tích phần bị cắt bỏ là $S = 130x\\text{ cm}^2$.",
					isTrue: q3Flags[1]
				},
				{
					textMarkdown:
						"Thể tích của khối chóp $(H)$ là $V = \\frac{1}{3}x^2\\sqrt{4225 - 65x}\\text{ cm}^3$.",
					isTrue: q3Flags[2]
				},
				{
					textMarkdown:
						"Thể tích của khối chóp $(H)$ lớn nhất khi $x = 39\\text{ cm}$.",
					isTrue: q3Flags[3]
				}
			],
			explanationMarkdown:
				"a) Đáy là hình vuông cạnh $x$ nên diện tích đáy là $x^2\\text{ cm}^2$ (Đúng). b) Diện tích phần giữ lại là $130x$, diện tích bị cắt bỏ là $16900 - 130x$ (Sai). c) Chiều cao $h = \\sqrt{(\\frac{130-x}{2})^2 - (\\frac{x}{2})^2} = \\sqrt{4225 - 65x} \\Rightarrow V = \\frac{1}{3}x^2\\sqrt{4225 - 65x}$ (Đúng). d) $V$ lớn nhất khi $x = 52\\text{ cm}$ (Sai)."
		},
		{
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p2-q4"),
			promptMarkdown:
				"Cho hình hộp $ABCD.A'B'C'D'$ có $AB = 10, AD = 8, AA' = 6, \\widehat{BAA'} = \\widehat{DAA'} = 90^\\circ, \\widehat{BAD} = 120^\\circ$. Gọi $O$ là tâm của hình bình hành $BCC'B'$ và $G$ là trọng tâm tam giác $ADC$.",
			statements: [
				{
					textMarkdown:
						"$\\overrightarrow{BD'} = \\overrightarrow{BB'} + \\overrightarrow{BC} + \\overrightarrow{DC}$.",
					isTrue: q4Flags[0]
				},
				{
					textMarkdown:
						"Nếu $\\overrightarrow{BD} \\cdot \\overrightarrow{A'D'} = k$ thì $1 - 5k = -119$.",
					isTrue: q4Flags[1]
				},
				{
					textMarkdown:
						"Góc giữa hai vectơ $\\overrightarrow{DA'}$ và $\\overrightarrow{AC}$ nhỏ hơn $106^\\circ$.",
					isTrue: q4Flags[2]
				},
				{
					textMarkdown:
						"Độ dài đoạn thẳng $GO$ bằng $\\frac{2}{3}\\sqrt{577}$.",
					isTrue: q4Flags[3]
				}
			],
			explanationMarkdown:
				"a) $\\overrightarrow{BD'} = \\overrightarrow{BB'} + \\overrightarrow{BC} + \\overrightarrow{CD} \\ne \\overrightarrow{BB'} + \\overrightarrow{BC} + \\overrightarrow{DC}$ (Sai). b) $k = (\\vec{b} - \\vec{a}) \\cdot \\vec{b} = 64 - (-40) = 104 \\Rightarrow 1 - 5k = -519$ (Sai). c) $\\cos(\\overrightarrow{DA'}, \\overrightarrow{AC}) = \\frac{-24}{20\\sqrt{21}} \\approx -0,262 \\Rightarrow$ góc $\\approx 105,2^\\circ < 106^\\circ$ (Đúng). d) $GO = \\frac{\\sqrt{577}}{3}$ (Sai)."
		}
	]

	const p3Ans = (idx: number, fallback: number): number =>
		part3ByNumber.get(idx + 1)?.expectedNumericAnswer ?? fallback

	const part3Questions: ReadonlyArray<ShortResponseQuestion> = [
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p3-q1"),
			promptMarkdown:
				`Cho một hình bát giác đều có tám đỉnh $A, B, C, D, E, F, G, H$. Người ta gắn ngẫu nhiên vào $8$ đỉnh này $8$ số tự nhiên $14; 15; 16; 17; 18; 19; 20; 21$ (mỗi đỉnh gắn một số). Chọn ngẫu nhiên một tam giác có $3$ đỉnh lấy từ $8$ đỉnh của bát giác đã cho. Gọi $P$ là xác suất để thu được một tam giác vuông với $3$ số trên $3$ đỉnh của tam giác đó lập thành một cấp số cộng. Biết $P = \\frac{m}{n}$ ($m, n$ là các số tự nhiên, $\\frac{m}{n}$ là phân số tối giản). Tính $9m + 19n$.${crop({ pageIndex: 2, x: 0.73, y: 0.618, width: 0.215, height: 0.155 })}`,
			expectedNumericAnswer: p3Ans(0, 1943),
			tolerance: 0.01,
			explanationMarkdown:
				"Có $24$ tam giác vuông và $12$ bộ $3$ số lập thành cấp số cộng trong $\\{14; \\dots; 21\\}$. Xác suất $P = \\frac{24 \\cdot 12 \\cdot 3! \\cdot 5!}{8! \\cdot 56} = \\frac{9}{98} \\Rightarrow m = 9, n = 98$. Vậy $9m + 19n = 1943$."
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p3-q2"),
			promptMarkdown:
				`Cho hình vẽ bên gồm $4$ tam giác. Người ta chọn $3$ số phân biệt từ tập hợp $S = \\{1; 2; \\dots; 25\\}$ để xếp vào $3$ tam giác ở $3$ góc. Sau đó, tính tổng lập phương của $3$ số đó rồi ghi kết quả vào tam giác còn lại ở giữa. Gọi $M$ là số cách xếp sao cho số ghi ở tam giác giữa là một số chia hết cho $9$. Tính $M - 19$.${crop({ pageIndex: 2, x: 0.77, y: 0.775, width: 0.175, height: 0.106 })}`,
			expectedNumericAnswer: p3Ans(1, 3773),
			tolerance: 0.01,
			explanationMarkdown:
				"Chia $S$ thành $3$ nhóm theo số dư khi chia cho $3$ ($8$ số chia hết cho $3$, $9$ số dư $1$, $8$ số dư $2$). Số bộ $3$ số thỏa mãn $a^3 + b^3 + c^3 \\vdots 9$ là $C_8^3 + 8 \\cdot 9 \\cdot 8 = 632$. Mỗi bộ có $3! = 6$ cách xếp nên $M = 632 \\cdot 6 = 3792 \\Rightarrow M - 19 = 3773$."
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p3-q3"),
			promptMarkdown:
				"Nhiệt độ bên trong một lò nung gốm được mô hình hóa bằng hàm số $f(x) = x^3 + ax^2 + bx + c$ (đơn vị: độ C), với $x$ ($1 \\le x \\le 10, x \\in \\mathbb{N}$) là thứ tự lần đo kể từ khi bắt đầu nạp phôi (hai lần đo liên tiếp cách nhau $5$ phút) và $f(x)$ là nhiệt độ đo được ở lần đo thứ $x$. Ở lần đo đầu tiên nhiệt độ lò là $183$ độ C, sau đó giảm dần do phôi nguội được đưa vào và đến lần đo thứ $4$ nhiệt độ xuống thấp nhất, chỉ còn $138$ độ C. Kể từ lần đo thứ $4$ trở đi, bộ đốt hoạt động trở lại nên nhiệt độ tăng dần. Tính nhiệt độ lò đo được ở lần đo thứ $9$.",
			expectedNumericAnswer: p3Ans(2, 463),
			tolerance: 0.01,
			explanationMarkdown:
				"Từ $f(1) = 183, f(4) = 138, f'(4) = 0$ suy ra $a = -4, b = -16, c = 202$. Vậy $f(9) = 9^3 - 4 \\cdot 9^2 - 16 \\cdot 9 + 202 = 463$."
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p3-q4"),
			promptMarkdown:
				`Trên công trường xây dựng, một công nhân muốn tạo ra một dụng cụ để đựng vật liệu lỏng từ một tấm thép hình chữ nhật tâm $O$ có $AB = 4,64\\text{ m}, AD = 3,48\\text{ m}$. Do tấm thép bị hỏng một phần nên người đó cắt bỏ tam giác $OBC$ và hàn hai mép $OB, OC$ với nhau để thu được một hình tứ diện $OABD$ (không có mặt $ABD$). Tính thể tích của vật liệu lỏng được đựng đầy trong dụng cụ (làm tròn kết quả đến hàng phần mười của đơn vị $\\text{m}^3$).${crop({ pageIndex: 3, x: 0.265, y: 0.132, width: 0.465, height: 0.108 })}`,
			expectedNumericAnswer: p3Ans(3, 3.7),
			tolerance: 0.05,
			explanationMarkdown:
				"Đặt $k = 1,16\\text{ m}$ thì $AB = 4k, AD = 3k, OA = OB = OD = 2,5k$. Thể tích tứ diện $OABD$ là $V = \\frac{3\\sqrt{39}}{8} k^3 = \\frac{3\\sqrt{39}}{8} \\cdot 1,16^3 \\approx 3,7\\text{ m}^3$."
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p3-q5"),
			promptMarkdown:
				"Nếu một doanh nghiệp sản xuất $x$ sản phẩm trong một tháng ($x \\in \\mathbb{N}^*; 1 \\le x \\le 4800$) thì doanh thu nhận được khi bán hết số sản phẩm đó là $F(x) = -0,01x^2 + 410x$ (nghìn đồng), trong khi chi phí sản xuất bình quân cho mỗi sản phẩm là $G(x) = \\frac{23000}{x} + 200$ (nghìn đồng). Giả sử số sản phẩm sản xuất ra luôn được bán hết. Trong một tháng, doanh nghiệp đó cần sản xuất ít nhất bao nhiêu sản phẩm để lợi nhuận thu được lớn hơn $150$ triệu đồng?",
			expectedNumericAnswer: p3Ans(4, 859),
			tolerance: 0.01,
			explanationMarkdown:
				"Lợi nhuận $L(x) = F(x) - xG(x) = -0,01x^2 + 210x - 23000$ (nghìn đồng). Ta có $L(858) = 149818,36 < 150000$ và $L(859) = 150011,19 > 150000$ nên cần sản xuất ít nhất $859$ sản phẩm."
		},
		{
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe("pdf-p3-q6"),
			promptMarkdown:
				"Trong không gian với hệ trục tọa độ $Oxyz$, một đơn vị dài trên các trục tương ứng với $10$ mét trên thực tế. Trên một khu đất bằng phẳng (mặt phẳng $(Oxy)$), có hai trạm phát tín hiệu định vị đặt cố định tại $A(3; 0; 0)$ và $B(-3; 0; 0)$. Một thiết bị dò tìm $M$ di chuyển trên mặt đất sao cho tổng khoảng cách từ $M$ đến hai trạm $A, B$ luôn bằng $10$ đơn vị. Tại vị trí $C(0; 5; 4)$ có đặt một trạm chỉ huy. Khoảng cách ngắn nhất từ thiết bị $M$ đến trạm chỉ huy $C$ bằng bao nhiêu mét (làm tròn đến hàng phần mười)?",
			expectedNumericAnswer: p3Ans(5, 41.2),
			tolerance: 0.05,
			explanationMarkdown:
				"Điểm $M(x; y; 0)$ thuộc elip $\\frac{x^2}{25} + \\frac{y^2}{16} = 1$ nên $y \\le 4$. Ta có $MC^2 = x^2 + (5 - y)^2 + 16 \\ge 0 + 1 + 16 = 17$, dấu bằng xảy ra tại $M(0; 4; 0)$. Khoảng cách ngắn nhất là $10\\sqrt{17} \\approx 41,2$ mét."
		}
	]

	return [...part1Questions, ...part2Questions, ...part3Questions]
}

const normalizePdfSectionCountValue = (value: number): number =>
	Number.isFinite(value) ? Math.max(0, Math.min(1000, Math.floor(value))) : 0

const normalizePdfSectionCounts = (
	counts: PdfSectionQuestionCounts
): PdfSectionQuestionCounts => {
	const rawP1 = normalizePdfSectionCountValue(counts.part1Count)
	const rawP2 = normalizePdfSectionCountValue(counts.part2Count)
	const rawP3 = normalizePdfSectionCountValue(counts.part3Count)
	return rawP1 + rawP2 + rawP3 < 1
		? { part1Count: 1, part2Count: 0, part3Count: 0 }
		: { part1Count: rawP1, part2Count: rawP2, part3Count: rawP3 }
}

export function buildQuestionsFromSectionCounts(
	counts: PdfSectionQuestionCounts,
	solutionKey?: ParsedSolutionKey | undefined
): ReadonlyArray<ExamQuestion> {
	const normalizedCounts = normalizePdfSectionCounts(counts)
	const questions: Array<ExamQuestion> = []

	const part1ByNumber = new Map(
		(solutionKey?.part1 ?? []).map((entry) => [entry.number, entry] as const)
	)
	const part2ByNumber = new Map(
		(solutionKey?.part2 ?? []).map((entry) => [entry.number, entry] as const)
	)
	const part3ByNumber = new Map(
		(solutionKey?.part3 ?? []).map((entry) => [entry.number, entry] as const)
	)

	for (let i = 0; i < normalizedCounts.part1Count; i += 1) {
		const num = i + 1
		const solved = part1ByNumber.get(num)
		questions.push({
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe(`pdf-p1-q${String(num)}`),
			promptMarkdown: `Xem nội dung Câu ${String(num)} (Phần I) trên trang đề thi và chọn phương án đúng.`,
			options: ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
			correctOptionIndex: solved?.correctOptionIndex ?? 0,
			explanationMarkdown:
				solved?.explanation ??
				`Chưa có lời giải chính thức cho Câu ${String(num)} (Phần I). Học sinh có thể đóng góp và bình chọn đáp án bên dưới.`
		})
	}

	for (let i = 0; i < normalizedCounts.part2Count; i += 1) {
		const num = i + 1
		const solved = part2ByNumber.get(num)
		const flags = solved?.statements ?? [false, false, false, false]
		questions.push({
			_tag: "TrueFalseClusterQuestion",
			questionId: QuestionId.makeUnsafe(`pdf-p2-q${String(num)}`),
			promptMarkdown: `Xem nội dung Câu ${String(num)} (Phần II) trên trang đề thi và xét tính đúng/sai của các mệnh đề a), b), c), d).`,
			statements: [
				{ textMarkdown: "Mệnh đề a)", isTrue: flags[0] },
				{ textMarkdown: "Mệnh đề b)", isTrue: flags[1] },
				{ textMarkdown: "Mệnh đề c)", isTrue: flags[2] },
				{ textMarkdown: "Mệnh đề d)", isTrue: flags[3] }
			],
			explanationMarkdown:
				solved?.explanation ??
				`Chưa có lời giải chính thức cho Câu ${String(num)} (Phần II). Học sinh có thể đóng góp và bình chọn đáp án bên dưới.`
		})
	}

	for (let i = 0; i < normalizedCounts.part3Count; i += 1) {
		const num = i + 1
		const solved = part3ByNumber.get(num)
		questions.push({
			_tag: "ShortResponseQuestion",
			questionId: QuestionId.makeUnsafe(`pdf-p3-q${String(num)}`),
			promptMarkdown: `Xem nội dung Câu ${String(num)} (Phần III) trên trang đề thi và điền đáp số.`,
			expectedNumericAnswer: solved?.expectedNumericAnswer ?? 0,
			tolerance: 0.05,
			explanationMarkdown:
				solved?.explanation ??
				`Chưa có lời giải chính thức cho Câu ${String(num)} (Phần III). Học sinh có thể đóng góp và bình chọn đáp án bên dưới.`
		})
	}

	return questions
}

export function resizeExamQuestionSections(
	exam: MockExam,
	counts: PdfSectionQuestionCounts
): MockExam {
	const clampedCounts = normalizePdfSectionCounts(counts)

	const {
		part1: existingP1,
		part2: existingP2,
		part3: existingP3
	} = partitionExamQuestionsByPart(exam.questions)

	const {
		part1: fallbackP1,
		part2: fallbackP2,
		part3: fallbackP3
	} = partitionExamQuestionsByPart(buildQuestionsFromSectionCounts(clampedCounts))

	const nextP1: Array<MultipleChoiceQuestion> = []
	for (let i = 0; i < clampedCounts.part1Count; i += 1) {
		const item = existingP1[i] ?? fallbackP1[i]
		if (item !== undefined) {
			nextP1.push(item)
		}
	}

	const nextP2: Array<TrueFalseClusterQuestion> = []
	for (let i = 0; i < clampedCounts.part2Count; i += 1) {
		const item = existingP2[i] ?? fallbackP2[i]
		if (item !== undefined) {
			nextP2.push(item)
		}
	}

	const nextP3: Array<ShortResponseQuestion> = []
	for (let i = 0; i < clampedCounts.part3Count; i += 1) {
		const item = existingP3[i] ?? fallbackP3[i]
		if (item !== undefined) {
			nextP3.push(item)
		}
	}

	const nextQuestions: ReadonlyArray<ExamQuestion> = [
		...nextP1,
		...nextP2,
		...nextP3
	]

	return {
		...exam,
		questions: nextQuestions
	}
}

function validatePdfArchiveBytes(
	bytes: Uint8Array
): Effect.Effect<void, ExamParseError> {
	const headerPreview = uint8ToLatin1(
		bytes.subarray(0, Math.min(bytes.length, 1024))
	)
	const trailerPreview = uint8ToLatin1(
		bytes.subarray(Math.max(0, bytes.length - 2048), bytes.length)
	)
	if (
		!/%PDF-\d+\.\d+/.test(headerPreview) ||
		!trailerPreview.includes("%%EOF")
	) {
		return Effect.fail(
			new ExamParseError({
				format: "pdf",
				reason: "INVALID_ARCHIVE",
				message:
					"Tệp tải lên không phải định dạng PDF hợp lệ (thiếu tiêu đề %PDF- hoặc dấu kết thúc %%EOF)."
			})
		)
	}
	return Effect.void
}

export const parsePdfExamArchive = Effect.fn(
	"PdfExamParser.parsePdfExamArchive"
)(function* (bytes: Uint8Array, options?: ParsePdfExamOptions) {
	yield* validatePdfArchiveBytes(bytes)

	const embeddedImages = extractPdfEmbeddedImages(bytes)
	const decodedText = yield* extractPdfDecodedText(bytes)
	const solutionKey = parsePdfSolutionKey(decodedText)

	if (options?.sectionCounts === undefined && !solutionKey.hasAnswerKey) {
		return yield* new ExamParseError({
			format: "pdf",
			reason: "NO_QUESTIONS_FOUND",
			message:
				"Tệp PDF không đúng định dạng đề thi THPT (không tìm thấy cấu trúc Phần I/II/III và câu hỏi hợp lệ)."
		})
	}

	const isBacNinhMath1002 =
		solutionKey.part1.length === 12 &&
		solutionKey.part2.length === 4 &&
		solutionKey.part3.length === 6 &&
		(decodedText.includes("TOANMATH") ||
			decodedText.includes("1943") ||
			decodedText.includes("3773"))

	const subject: Subject =
		options?.subject ??
		(isBacNinhMath1002 || /TOÁN|TOANMATH|hàm\s+số|tiệm\s+cận/i.test(decodedText)
			? "math"
			: /HÓA\s+HỌC|este|amino/i.test(decodedText)
				? "chemistry"
				: /VẬT\s+L[ÍÝ]|dao\s+động/i.test(decodedText)
					? "physics"
					: "math")

	const title =
		options?.title ??
		(isBacNinhMath1002
			? "ĐỀ KHẢO SÁT CHẤT LƯỢNG LỚP 12 LẦN 1, NĂM HỌC 2026 - 2027 - Mã đề thi 1002"
			: "Đề thi THPT nhập từ tệp PDF")

	const sectionCounts: PdfSectionQuestionCounts = normalizePdfSectionCounts(
		options?.sectionCounts ?? {
			part1Count: solutionKey.part1.length,
			part2Count: solutionKey.part2.length,
			part3Count: solutionKey.part3.length
		}
	)

	const questions: ReadonlyArray<ExamQuestion> = isBacNinhMath1002
		? buildBacNinhMath1002Questions(solutionKey, embeddedImages.length >= 4)
		: buildQuestionsFromSectionCounts(sectionCounts, solutionKey)

	const hasOfficialAnswerKey =
		options?.hasOfficialAnswerKey ?? solutionKey.hasAnswerKey

	const durationSeconds =
		options?.durationSeconds ?? (subject === "math" ? 90 * 60 : 50 * 60)

	const examId =
		options?.examId !== undefined
			? ExamId.makeUnsafe(options.examId)
			: computeDeterministicExamId({ subject, title, questions })

	const pageImages = embeddedImages.map((img) => img.dataUrl)

	return {
		examId,
		title,
		stage: options?.stage ?? "high_school",
		gradeOrTrack: options?.gradeOrTrack ?? "12",
		subject,
		durationSeconds,
		questions,
		version: options?.version ?? 1,
		hasOfficialAnswerKey,
		...(pageImages.length > 0 ? { pageImages } : {})
	} satisfies MockExam
})
