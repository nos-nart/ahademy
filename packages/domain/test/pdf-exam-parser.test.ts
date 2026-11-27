import * as fs from "node:fs"
import * as path from "node:path"
import { describe, expect, it } from "vite-plus/test"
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
	it("extracts 4 JPEG page streams, decodes ToUnicode solution streams, and parses 22 questions (12 MCQ + 4 TF + 6 ShortResponse) with figure crop boxes from the Bac Ninh Math 1002 PDF fixture", async () => {
		const bytes = new Uint8Array(fs.readFileSync(PDF_FIXTURE_PATH))

		const images = extractPdfEmbeddedImages(bytes)
		expect(images).toHaveLength(4)
		expect(images[0]?.width).toBe(1644)
		expect(images[0]?.height).toBe(2336)
		expect(images[0]?.dataUrl.startsWith("data:image/jpeg;base64,")).toBe(true)

		const decodedText = await extractPdfDecodedText(bytes)
		expect(decodedText).toContain("ĐÁP ÁN VÀ LỜI GIẢI THAM KHẢO")
		expect(decodedText).toContain("PHẦN I.")
		expect(decodedText).toContain("PHẦN II.")
		expect(decodedText).toContain("PHẦN III.")
		expect(decodedText).toContain("1943")
		expect(decodedText).toContain("3773")

		const exam = await parsePdfExamArchive(bytes)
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
		expect(mcqs[1]?.promptMarkdown).toContain("{{PDF_CROP:0:0.225:0.305:0.545:0.145}}")
		expect(mcqs[6]?.promptMarkdown).toContain("{{PDF_CROP:1:0.715:0:0.215:0.142}}")
		expect(mcqs[7]?.promptMarkdown).toContain("{{PDF_CROP:1:0.665:0.143:0.27:0.18}}")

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

	it("supports PDFs without an answer key (hasOfficialAnswerKey: false) and dynamic section resizing", async () => {
		const minimalPdfBytes = new TextEncoder().encode("%PDF-1.7\n%%EOF")
		const exam = await parsePdfExamArchive(minimalPdfBytes, {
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
		expect(resized.questions).toHaveLength(22)
	})

	it("rejects non-PDF bytes and random PDF documents that lack THPT exam structure when sectionCounts is not provided", async () => {
		const randomGarbageBytes = new TextEncoder().encode(
			"not a pdf file at all, just plain text"
		)
		await expect(parsePdfExamArchive(randomGarbageBytes)).rejects.toThrow(
			/không phải định dạng PDF hợp lệ/i
		)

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
		await expect(parsePdfExamArchive(randomNonExamPdfBytes)).rejects.toThrow(
			/không đúng định dạng đề thi THPT/i
		)
	})

	it("parses Chọn and Đáp án markers without false-matching words like góc nhọn A", async () => {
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
		const zlib = await import("node:zlib")
		const cmapCompressed = zlib.deflateSync(Buffer.from(cmapStream, "latin1"))
		const contentText = [
			"BT /F1 12 Tf",
			"<0001> Tj ( I. ) Tj",
			"<0002> Tj ( 1. Xet ) Tj <0003> Tj ( ) Tj <0004> Tj ( A trong tam giac. ) Tj <0005> Tj ( D. ) Tj",
			"<0002> Tj ( 2. Ta co ket qua. ) Tj <0006> Tj ( ) Tj <0007> Tj (: C.) Tj",
			"ET"
		].join("\n")
		const contentCompressed = zlib.deflateSync(Buffer.from(contentText, "latin1"))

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
			Buffer.concat([header, contentCompressed, mid, cmapCompressed, footer])
		)

		const exam = await parsePdfExamArchive(pdfBytes, {
			sectionCounts: { part1Count: 2, part2Count: 0, part3Count: 0 }
		})
		const mcqs = exam.questions.filter(
			(q) => q._tag === "MultipleChoiceQuestion"
		)
		expect(mcqs.map((q) => q.correctOptionIndex)).toEqual([3, 2])
	})
})
