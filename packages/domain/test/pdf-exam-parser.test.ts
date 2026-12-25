import * as fs from "node:fs"
import * as path from "node:path"
import * as zlib from "node:zlib"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { DEFAULT_MAX_DECOMPRESSED_BYTES } from "../src/exam-decompression"
import {
	extractPdfDecodedText,
	extractPdfEmbeddedImages,
	parsePdfExamArchive,
	resizeExamQuestionSections
} from "../src/pdf-exam-parser"

const PDF_FIXTURE_PATH = path.resolve(
	import.meta.dirname,
	"fixtures/de-toan-bac-ninh-1002.pdf"
)

describe("parsePdfExamArchive", () => {
	it.effect(
		"extracts 4 JPEG page streams, decodes ToUnicode solution streams, and parses 22 questions (12 MCQ + 4 TF + 6 ShortResponse) with figure crop boxes from the Bac Ninh Math 1002 PDF fixture",
		() =>
			Effect.gen(function* () {
				const bytes = new Uint8Array(fs.readFileSync(PDF_FIXTURE_PATH))

				const images = extractPdfEmbeddedImages(bytes)
				expect(images).toHaveLength(4)
				expect(images[0]?.width).toBe(1644)
				expect(images[0]?.height).toBe(2336)
				expect(images[0]?.dataUrl.startsWith("data:image/jpeg;base64,")).toBe(true)

				const decodedText = yield* extractPdfDecodedText(bytes)
				expect(decodedText).toContain("ĐÁP ÁN VÀ LỜI GIẢI THAM KHẢO")
				expect(decodedText).toContain("PHẦN I.")
				expect(decodedText).toContain("PHẦN II.")
				expect(decodedText).toContain("PHẦN III.")
				expect(decodedText).toContain("1943")
				expect(decodedText).toContain("3773")

				const exam = yield* parsePdfExamArchive(bytes)
				expect(exam.subject).toBe("math")
				expect(exam.durationSeconds).toBe(5400)
				expect(exam.hasOfficialAnswerKey).toBe(true)
				expect(exam.pageImages).toHaveLength(4)
				expect(exam.questions).toHaveLength(22)

				const mcqs = exam.questions.filter(
					(q) => q._tag === "MultipleChoiceQuestion"
				)
				const tfClusters = exam.questions.filter(
					(q) => q._tag === "TrueFalseClusterQuestion"
				)
				const shortResponses = exam.questions.filter(
					(q) => q._tag === "ShortResponseQuestion"
				)

				expect(mcqs).toHaveLength(12)
				expect(tfClusters).toHaveLength(4)
				expect(shortResponses).toHaveLength(6)

				expect(mcqs.map((q) => q.correctOptionIndex)).toEqual([
					3, 3, 0, 2, 3, 3, 3, 1, 3, 0, 2, 1
				])
				expect(mcqs[0]?.promptMarkdown).toContain("u_1 = -2")
				expect(mcqs[1]?.promptMarkdown).toContain(
					"{{PDF_CROP:0:0.225:0.305:0.545:0.145}}"
				)
				expect(mcqs[6]?.promptMarkdown).toContain(
					"{{PDF_CROP:1:0.715:0:0.215:0.142}}"
				)
				expect(mcqs[7]?.promptMarkdown).toContain(
					"{{PDF_CROP:1:0.665:0.143:0.27:0.18}}"
				)

				expect(tfClusters[0]?.statements.map((s) => s.isTrue)).toEqual([
					false,
					true,
					false,
					true
				])
				expect(tfClusters[2]?.promptMarkdown).toContain(
					"{{PDF_CROP:2:0.595:0.18:0.355:0.145}}"
				)

				expect(shortResponses.map((q) => q.expectedNumericAnswer)).toEqual([
					1943, 3773, 463, 3.7, 859, 41.2
				])
			})
	)

	it.effect(
		"supports PDFs without an answer key (hasOfficialAnswerKey: false) and dynamic section resizing",
		() =>
			Effect.gen(function* () {
				const minimalPdfBytes = new TextEncoder().encode("%PDF-1.7\n%%EOF")
				const exam = yield* parsePdfExamArchive(minimalPdfBytes, {
					title: "Đề khảo sát chưa có đáp án",
					subject: "math",
					sectionCounts: { part1Count: 10, part2Count: 2, part3Count: 4 }
				})

				expect(exam.hasOfficialAnswerKey).toBe(false)
				expect(exam.questions).toHaveLength(16)

				const resized = resizeExamQuestionSections(exam, {
					part1Count: 12,
					part2Count: 4,
					part3Count: 6
				})
				expect(resized.examId).toBe(exam.examId)
				expect(resized.questions).toHaveLength(22)

				const clampedMin = resizeExamQuestionSections(resized, {
					part1Count: 0,
					part2Count: 0,
					part3Count: 0
				})
				expect(clampedMin.examId).toBe(exam.examId)
				expect(clampedMin.questions.length).toBeGreaterThanOrEqual(1)
			})
	)

	it.effect(
		"fails with typed ExamParseError for non-PDF bytes, corrupt FlateDecode streams, and non-exam PDF documents",
		() =>
			Effect.gen(function* () {
				const randomGarbageBytes = new TextEncoder().encode(
					"not a pdf file at all, just plain text"
				)
				const invalidError = yield* Effect.flip(
					parsePdfExamArchive(randomGarbageBytes)
				)
				expect(invalidError._tag).toBe("ExamParseError")
				expect(invalidError.format).toBe("pdf")
				expect(invalidError.reason).toBe("INVALID_ARCHIVE")

				const randomNonExamPdfBytes = new TextEncoder().encode(
					[
						"%PDF-1.4",
						"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
						"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
						"3 0 obj << /Type /Page /Parent 2 0 R /Contents 4 0 R >> endobj",
						"4 0 obj << /Length 44 >> stream",
						"BT /F1 12 Tf (Hoa don thanh toan tien dien thang 10) Tj ET",
						"endstream endobj",
						"%%EOF"
					].join("\n")
				)
				const nonExamError = yield* Effect.flip(
					parsePdfExamArchive(randomNonExamPdfBytes)
				)
				expect(nonExamError._tag).toBe("ExamParseError")
				expect(nonExamError.format).toBe("pdf")
				expect(nonExamError.reason).toBe("NO_QUESTIONS_FOUND")

				const corruptFlatePdfBytes = new TextEncoder().encode(
					[
						"%PDF-1.4",
						"1 0 obj << /Filter /FlateDecode /Length 12 >>",
						"stream",
						"corruptbytes",
						"endstream",
						"endobj",
						"%%EOF"
					].join("\n")
				)
				const decompressionError = yield* Effect.flip(
					extractPdfDecodedText(corruptFlatePdfBytes)
				)
				expect(decompressionError._tag).toBe("ExamParseError")
				expect(decompressionError.format).toBe("pdf")
				expect(decompressionError.reason).toBe("DECOMPRESSION_FAILED")
			})
	)

	it.effect(
		"parses Chọn and Đáp án markers without false-matching words like góc nhọn A",
		() =>
			Effect.gen(function* () {
				const cmapStream = [
					"/CIDInit /ProcSet findresource begin",
					"12 dict begin",
					"begincmap",
					"8 beginbfchar",
					"<0001> <005000481EA6004E>",
					"<0002> <004300E20075>",
					"<0003> <006700F30063>",
					"<0004> <006E00681ECD006E>",
					"<0005> <004300681ECD006E>",
					"<0006> <011000E10070>",
					"<0007> <00E1006E>",
					"<0008> <0020>",
					"endbfchar",
					"endcmap"
				].join("\n")
				const cmapCompressed = zlib.deflateSync(
					Buffer.from(cmapStream, "latin1")
				)
				const contentText = [
					"BT /F1 12 Tf",
					"<0001> Tj ( I. ) Tj",
					"<0002> Tj ( 1. Xet ) Tj <0003> Tj ( ) Tj <0004> Tj ( A trong tam giac. ) Tj <0005> Tj ( D. ) Tj",
					"<0002> Tj ( 2. Ta co ket qua. ) Tj <0006> Tj ( ) Tj <0007> Tj (: C.) Tj",
					"ET"
				].join("\n")
				const contentCompressed = zlib.deflateSync(
					Buffer.from(contentText, "latin1")
				)

				const header = Buffer.from(
					[
						"%PDF-1.4",
						"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
						"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
						"3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 5 0 R >> >> /Contents 6 0 R >> endobj",
						"5 0 obj << /Type /Font /Subtype /Type0 /ToUnicode 7 0 R >> endobj",
						`6 0 obj << /Filter /FlateDecode /Length ${contentCompressed.length} >>\nstream\n`
					].join("\n"),
					"latin1"
				)
				const mid = Buffer.from(
					`\nendstream\nendobj\n7 0 obj << /Filter /FlateDecode /Length ${cmapCompressed.length} >>\nstream\n`,
					"latin1"
				)
				const footer = Buffer.from("\nendstream\nendobj\n%%EOF", "latin1")
				const pdfBytes = new Uint8Array(
					Buffer.concat([
						header,
						contentCompressed,
						mid,
						cmapCompressed,
						footer
					])
				)

				const exam = yield* parsePdfExamArchive(pdfBytes, {
					sectionCounts: { part1Count: 2, part2Count: 0, part3Count: 0 }
				})
				const mcqs = exam.questions.filter(
					(q) => q._tag === "MultipleChoiceQuestion"
				)
				expect(mcqs.map((q) => q.correctOptionIndex)).toEqual([3, 2])
				expect(exam.hasOfficialAnswerKey).toBe(true)

				const keylessContent = zlib.deflateSync(
					Buffer.from(
						"BT /F1 12 Tf (PHAN I. Cau 1. Tinh gia tri A + B.) Tj (Cau 2. Tinh gia tri C + D.) Tj ET",
						"latin1"
					)
				)
				const keylessHeader = Buffer.from(
					[
						"%PDF-1.4",
						"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
						"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
						"3 0 obj << /Type /Page /Parent 2 0 R /Contents 4 0 R >> endobj",
						`4 0 obj << /Filter /FlateDecode /Length ${keylessContent.length} >>\nstream\n`
					].join("\n"),
					"latin1"
				)
				const keylessFooter = Buffer.from("\nendstream\nendobj\n%%EOF", "latin1")
				const keylessPdf = new Uint8Array(
					Buffer.concat([keylessHeader, keylessContent, keylessFooter])
				)
				const keylessExam = yield* parsePdfExamArchive(keylessPdf, {
					sectionCounts: { part1Count: 2, part2Count: 0, part3Count: 0 }
				})
				expect(keylessExam.hasOfficialAnswerKey).toBe(false)
			})
	)

	it.effect(
		"decodes uncompressed streams, /Contents arrays, indirect /Resources and /Font dicts, /Filter [/DCTDecode], and negative short-response answers",
		() =>
			Effect.gen(function* () {
				const cmapText = [
					"begincmap",
					"7 beginbfchar",
					"<0001> <0050>", // P
					"<0002> <0048>", // H
					"<0003> <1EA6>", // Ầ
					"<0004> <0110>", // Đ
					"<0005> <00E1>", // á
					"<0006> <1ED1>", // ố
					"<0007> <00E2>", // â
					"endbfchar",
					"endcmap"
				].join("\n")
				const stream1 =
					"BT /F1 12 Tf <00010002> Tj (AN I. Cau 1. Chuyen dong. ) Tj ET"
				const stream2 =
					"BT /F1 12 Tf (PH) Tj <0003> Tj (N III. C) Tj <0007> Tj (u 1. ) Tj <00040005> Tj (p s) Tj <0006> Tj (: -12,5.) Tj ET"
				const jpegStub = Buffer.from([0xff, 0xd8, 0xff, 0xd9])
				const rawPdf = Buffer.concat([
					Buffer.from(
						[
							"%PDF-1.4",
							"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
							"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
							"3 0 obj << /Type /Page /Parent 2 0 R /Resources 4 0 R /Contents [7 0 R 8 0 R] >> endobj",
							"4 0 obj << /Font 5 0 R >> endobj",
							"5 0 obj << /F1 6 0 R >> endobj",
							"6 0 obj << /Type /Font /Subtype /Type0 /ToUnicode 9 0 R >> endobj",
							`7 0 obj << /Length ${stream1.length} >>\nstream\n${stream1}\nendstream\nendobj`,
							`8 0 obj << /Length ${Buffer.byteLength(stream2, "latin1")} >>\nstream\n`,
						].join("\n"),
						"latin1"
					),
					Buffer.from(stream2, "latin1"),
					Buffer.from(
						`\nendstream\nendobj\n9 0 obj << /Length ${cmapText.length} >>\nstream\n${cmapText}\nendstream\nendobj\n10 0 obj << /Subtype /Image /Width 10 /Height 10 /Filter [/DCTDecode] /Length ${jpegStub.length} >>\nstream\n`,
						"latin1"
					),
					jpegStub,
					Buffer.from("\nendstream\nendobj\n%%EOF", "latin1")
				])
				const images = extractPdfEmbeddedImages(new Uint8Array(rawPdf))
				expect(images).toHaveLength(1)
				const text = yield* extractPdfDecodedText(new Uint8Array(rawPdf))
				expect(text).toContain("PHAN I.")
				const exam = yield* parsePdfExamArchive(new Uint8Array(rawPdf), {
					sectionCounts: { part1Count: 0, part2Count: 0, part3Count: 1 }
				})
				const shortQ = exam.questions[0]
				expect(shortQ?._tag).toBe("ShortResponseQuestion")
				if (shortQ?._tag === "ShortResponseQuestion") {
					expect(shortQ.expectedNumericAnswer).toBe(-12.5)
				}
			})
	)

	it.effect(
		"enforces cumulative PDF decompression budget before opening extra streams and handles NaN section counts safely",
		() =>
			Effect.gen(function* () {
				const minimalPdf = yield* parsePdfExamArchive(
					new TextEncoder().encode("%PDF-1.7\n%%EOF"),
					{
						sectionCounts: { part1Count: 2, part2Count: 0, part3Count: 0 }
					}
				)
				const nanResized = resizeExamQuestionSections(minimalPdf, {
					part1Count: Number.NaN,
					part2Count: Number.POSITIVE_INFINITY,
					part3Count: 0
				})
				expect(nanResized.questions.length).toBeGreaterThanOrEqual(1)

				const maxStreamRaw = Buffer.alloc(DEFAULT_MAX_DECOMPRESSED_BYTES, 0x20)
				const maxCompressed = zlib.deflateSync(maxStreamRaw, { level: 1 })
				const extraCompressed = zlib.deflateSync(
					Buffer.from("BT /F1 12 Tf (PHAN I) Tj ET", "latin1")
				)
				const bombPdf = Buffer.concat([
					Buffer.from(
						`%PDF-1.4\n1 0 obj << /Filter /FlateDecode /Length ${maxCompressed.length} >>\nstream\n`,
						"latin1"
					),
					maxCompressed,
					Buffer.from(
						`\nendstream\nendobj\n2 0 obj << /Filter /FlateDecode /Length ${maxCompressed.length} >>\nstream\n`,
						"latin1"
					),
					maxCompressed,
					Buffer.from(
						`\nendstream\nendobj\n3 0 obj << /Filter /FlateDecode /Length ${extraCompressed.length} >>\nstream\n`,
						"latin1"
					),
					extraCompressed,
					Buffer.from("\nendstream\nendobj\n%%EOF", "latin1")
				])

				let streamOpenedCount = 0
				const bombErr = yield* Effect.acquireUseRelease(
					Effect.sync(() => {
						const original = globalThis.DecompressionStream
						class CountingDecompressionStream extends original {
							constructor(format: CompressionFormat) {
								super(format)
								streamOpenedCount += 1
							}
						}
						globalThis.DecompressionStream = CountingDecompressionStream
						return original
					}),
					() => Effect.flip(extractPdfDecodedText(new Uint8Array(bombPdf))),
					(original) =>
						Effect.sync(() => {
							globalThis.DecompressionStream = original
						})
				)
				expect(bombErr._tag).toBe("ExamParseError")
				expect(bombErr.reason).toBe("DECOMPRESSION_FAILED")
				expect(streamOpenedCount).toBe(2)
			}),
		{ timeout: 15_000 }
	)

	it.effect(
		"fails closed on decompression bombs even after an earlier valid FlateDecode stream succeeds and normalizes sectionCounts",
		() =>
			Effect.gen(function* () {
				const validStream = zlib.deflateSync(
					Buffer.from("BT /F1 12 Tf (Cau 1. Test) Tj ET", "latin1"),
					{ level: 1 }
				)
				const bombStream = zlib.deflateSync(
					Buffer.alloc(33 * 1024 * 1024, 0x41),
					{ level: 1 }
				)
				const mixedBombPdf = Buffer.concat([
					Buffer.from(
						`%PDF-1.4\n1 0 obj << /Filter /FlateDecode /Length ${validStream.length} >>\nstream\n`,
						"latin1"
					),
					validStream,
					Buffer.from(
						`\nendstream\nendobj\n2 0 obj << /Filter /FlateDecode /Length ${bombStream.length} >>\nstream\n`,
						"latin1"
					),
					bombStream,
					Buffer.from("\nendstream\nendobj\n%%EOF", "latin1")
				])
				const err = yield* Effect.flip(
					extractPdfDecodedText(new Uint8Array(mixedBombPdf))
				)
				expect(err._tag).toBe("ExamParseError")
				expect(err.reason).toBe("DECOMPRESSION_FAILED")

				const zeroExam = yield* parsePdfExamArchive(
					new TextEncoder().encode("%PDF-1.4\nBT (De thi) Tj ET\n%%EOF\n"),
					{ sectionCounts: { part1Count: 0, part2Count: 0, part3Count: 0 } }
				)
				expect(zeroExam.questions.length).toBeGreaterThanOrEqual(1)
			})
	)

	it.effect(
		"ignores parenthesized math expressions like (x + a) > 0 when extracting Part II True/False verdicts",
		() =>
			Effect.gen(function* () {
				const cmapText = [
					"/CIDInit /ProcSet findresource begin",
					"12 dict begin",
					"begincmap",
					"4 beginbfchar",
					"<0001> <005000481EA6004E>",
					"<0002> <004300E20075>",
					"<0003> <011000FA006E0067>",
					"<0004> <005300610069>",
					"endbfchar",
					"endcmap"
				].join("\n")
				const pageStream = [
					"BT /F1 12 Tf",
					"<0001> Tj ( II. ) Tj <0002> Tj ( 1. Xet ham so. ) Tj",
					"(a\\) Gia tri \\(x + a\\) > 0 la ) Tj <0004> Tj (. ) Tj",
					"(b\\) Xet diem \\(0; b\\) co P\\(A | B\\) = 1 la ) Tj <0004> Tj (. ) Tj",
					"(c\\) Neu \\(c\\) = 0 thi ) Tj <0004> Tj (. ) Tj",
					"(d\\) Vi \\(x + a\\) > 0 nen menh de cuoi la ) Tj <0003> Tj (.) Tj",
					"ET"
				].join("\n")
				const rawPdf = Buffer.from(
					[
						"%PDF-1.4",
						"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
						"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
						"3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >> endobj",
						`4 0 obj << /Length ${pageStream.length} >>\nstream\n${pageStream}\nendstream\nendobj`,
						"5 0 obj << /Type /Font /Subtype /Type0 /ToUnicode 6 0 R >> endobj",
						`6 0 obj << /Length ${cmapText.length} >>\nstream\n${cmapText}\nendstream\nendobj`,
						"%%EOF"
					].join("\n"),
					"latin1"
				)
				const exam = yield* parsePdfExamArchive(new Uint8Array(rawPdf), {
					sectionCounts: { part1Count: 0, part2Count: 1, part3Count: 0 }
				})
				const tfq = exam.questions[0]
				expect(tfq?._tag).toBe("TrueFalseClusterQuestion")
				if (tfq?._tag === "TrueFalseClusterQuestion") {
					expect(tfq.statements.map((s) => s.isTrue)).toEqual([
						false,
						false,
						false,
						true
					])
				}
			})
	)
})
