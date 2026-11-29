import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "@effect/vitest";
import { Effect, Schema } from "effect";
import { formatSubjectPaperHeader } from "../src/curriculum";
import { MockExam } from "../src/rpc/admin-rpcs";
import {
	computeDeterministicExamId,
	convertOmmlToLatex,
	decodeMathTypeOleEquation,
	parseDocxMockExam,
	parseExpectedNumericAnswer,
} from "../src/docx-exam-parser";
import { scoreMockExam } from "../src/exam-scoring";

const FIXTURE_PATH = path.resolve(
	import.meta.dirname,
	"fixtures/de-vat-li-bac-ninh-0207.docx",
);

describe("parseDocxMockExam", () => {
	it.effect(
		"parses all 28 questions, 9 PNG figures, 145 MathType equations, answer keys, and teacher explanations from the Bac Ninh Physics 2026 .docx fixture",
		() =>
			Effect.gen(function* () {
				const bytes = new Uint8Array(fs.readFileSync(FIXTURE_PATH));
				const result = yield* parseDocxMockExam(bytes, {
					examId: "exam-vat-li-bac-ninh-0207",
					subject: "physics",
				});

		expect(result.images).toHaveLength(9);
		expect(result.equationCount).toBe(145);
		expect(result.exam.durationSeconds).toBe(3000);
		expect(result.exam.questions).toHaveLength(28);

		const mcqs = result.exam.questions.filter(
			(q) => q._tag === "MultipleChoiceQuestion",
		);
		const tfClusters = result.exam.questions.filter(
			(q) => q._tag === "TrueFalseClusterQuestion",
		);
		const shortResponses = result.exam.questions.filter(
			(q) => q._tag === "ShortResponseQuestion",
		);

		expect(mcqs).toHaveLength(18);
		expect(tfClusters).toHaveLength(4);
		expect(shortResponses).toHaveLength(6);

		// Check Phan I Cau 1 answer key (D -> index 3) and explanation
		const q1 = mcqs[0];
		expect(q1?.correctOptionIndex).toBe(3);
		expect(q1?.explanationMarkdown).toContain("Chọn D");

		// Check Phan I Cau 2 decoded MathType formula ({}_Z^AX) and answer key (A -> index 0)
		const q2 = mcqs[1];
		expect(q2?.promptMarkdown).toContain("{}_Z^AX");
		expect(q2?.correctOptionIndex).toBe(0);
		expect(q2?.options).toEqual([
			"Số neutron.",
			"Số proton.",
			"Hiệu của số neutron và số proton.",
			"Số nucleon.",
		]);

		// Check Phan I Cau 4 and Cau 5 options separated by <w:tab/>
		const q4 = mcqs[3];
		expect(q4?.options).toEqual([
			"điểm A, điểm C, điểm B.",
			"điểm C, điểm B, điểm A.",
			"điểm B, điểm C, điểm A.",
			"điểm A, điểm B, điểm C.",
		]);
		expect(q4?.correctOptionIndex).toBe(3);

		const q5 = mcqs[4];
		expect(q5?.options).toEqual(["52.", "56.", "112.", "26."]);
		expect(q5?.correctOptionIndex).toBe(0);

		// Every single MCQ must have all 4 real options parsed (never fallback placeholders)
		for (const mcq of mcqs) {
			for (const opt of mcq.options) {
				expect(opt).not.toMatch(/^Phương án [ABCD]$/);
			}
		}

		// Check Phan II Cau 1 true/false statements and embedded figure
		const tf1 = tfClusters[0];
		expect(tf1?.statements.map((s) => s.isTrue)).toEqual([
			true,
			true,
			true,
			false,
		]);
		expect(tf1?.promptMarkdown).toContain("![");

		// Check Phan III shared context passage & MTEF-decoded solution formulas
		const sr1 = shortResponses[0];
		expect(sr1?.promptMarkdown).toContain(
			"Dùng thông tin sau cho câu 1 và câu 2",
		);
		expect(sr1?.expectedNumericAnswer).toBe(242);

		const sr6 = shortResponses[5];
		expect(sr6?.promptMarkdown).toContain(
			"Dùng thông tin sau cho câu 5 và câu 6",
		);
		expect(sr6?.expectedNumericAnswer).toBeCloseTo(9.15, 2);
		expect(sr6?.explanationMarkdown).toContain("P_{min}=\\dfrac{24}{40}=0,6");
		expect(result.hasCompleteAnswerKey).toBe(true);
		expect(result.exam.title).toContain("Mã đề 0207");
			}),
	);

	it.effect(
		"generates a deterministic ExamId from exam content and supports applying admin answer keys for student grading",
		() =>
			Effect.gen(function* () {
				const bytes = new Uint8Array(fs.readFileSync(FIXTURE_PATH));
				const firstParse = yield* parseDocxMockExam(bytes);
				const secondParse = yield* parseDocxMockExam(bytes);

		expect(firstParse.exam.examId).toBe(secondParse.exam.examId);
		expect(firstParse.exam.examId).toMatch(/^exam-physics-[0-9a-f]{8}$/);
		expect(formatSubjectPaperHeader(firstParse.exam.subject)).toBe(
			"MÔN: VẬT LÍ",
		);
		expect(formatSubjectPaperHeader("math")).toBe("MÔN: TOÁN");

		// Deterministic ID ignores base64 image compression changes
		const recompressedQuestions = firstParse.exam.questions.map((q) => ({
			...q,
			promptMarkdown: q.promptMarkdown.replace(
				/data:image\/png;base64,[A-Za-z0-9+/=]+/g,
				"data:image/webp;base64,UklGRg==",
			),
		}));
		expect(
			computeDeterministicExamId({
				subject: firstParse.exam.subject,
				title: firstParse.exam.title,
				questions: recompressedQuestions,
			}),
		).toBe(firstParse.exam.examId);

		// Verify deterministic scoring on parsed questions
		const firstMcq = firstParse.exam.questions.find(
			(q) => q._tag === "MultipleChoiceQuestion",
		);
		expect(firstMcq?._tag).toBe("MultipleChoiceQuestion");
		if (firstMcq?._tag === "MultipleChoiceQuestion") {
			const scoreSummary = scoreMockExam(firstParse.exam, [
				{
					_tag: "MultipleChoiceAnswer",
					questionId: firstMcq.questionId,
					selectedOptionIndex: firstMcq.correctOptionIndex,
				},
			]);
			expect(scoreSummary.correctQuestionCount).toBe(1);
			expect(scoreSummary.totalScore).toBe(0.25);
		}
			}),
	);

	it("decodes MTEF v5 fence templates, superscripts, and Unicode minus signs as well as Word OMML <m:oMath> into f(x)=2x^{3}-18x^{2}+48x+3", () => {
		const mtefStream = new Uint8Array([
			0x0f,
			0x01,
			// f
			0x02,
			0x00,
			0x83,
			0x66,
			0x00,
			// tmPAREN (selector 0x00) containing x, followed by '(' and ')'
			0x03,
			0x00,
			0x00,
			0x00,
			0x00,
			0x01,
			0x00,
			0x02,
			0x00,
			0x83,
			0x78,
			0x00,
			0x00,
			0x02,
			0x00,
			0x82,
			0x28,
			0x00,
			0x02,
			0x00,
			0x82,
			0x29,
			0x00,
			0x00,
			// = 2x
			0x02,
			0x00,
			0x86,
			0x3d,
			0x00,
			0x02,
			0x00,
			0x88,
			0x32,
			0x00,
			0x02,
			0x00,
			0x83,
			0x78,
			0x00,
			// tmSUP (selector 0x1c) containing 3
			0x03,
			0x00,
			0x1c,
			0x00,
			0x00,
			0x0b,
			0x01,
			0x01,
			0x01,
			0x00,
			0x02,
			0x00,
			0x88,
			0x33,
			0x00,
			0x00,
			0x00,
			// Unicode minus 0x2212
			0x02,
			0x04,
			0x86,
			0x12,
			0x22,
			0x2d,
			// 18x^{2}
			0x02,
			0x00,
			0x88,
			0x31,
			0x00,
			0x02,
			0x00,
			0x88,
			0x38,
			0x00,
			0x02,
			0x00,
			0x83,
			0x78,
			0x00,
			0x03,
			0x00,
			0x1c,
			0x00,
			0x00,
			0x0b,
			0x01,
			0x01,
			0x01,
			0x00,
			0x02,
			0x00,
			0x88,
			0x32,
			0x00,
			0x00,
			0x00,
			// +48x+3
			0x02,
			0x00,
			0x86,
			0x2b,
			0x00,
			0x02,
			0x00,
			0x88,
			0x34,
			0x00,
			0x02,
			0x00,
			0x88,
			0x38,
			0x00,
			0x02,
			0x00,
			0x83,
			0x78,
			0x00,
			0x02,
			0x00,
			0x86,
			0x2b,
			0x00,
			0x02,
			0x00,
			0x88,
			0x33,
			0x00,
			0x00,
		]);
		expect(decodeMathTypeOleEquation(mtefStream)).toBe(
			"f(x)=2x^{3}-18x^{2}+48x+3",
		);

		const omml = `<m:oMath><m:r><m:t>f</m:t></m:r><m:d><m:e><m:r><m:t>x</m:t></m:r></m:e></m:d><m:r><m:t>=2</m:t></m:r><m:sSup><m:e><m:r><m:t>x</m:t></m:r></m:e><m:sup><m:r><m:t>3</m:t></m:r></m:sup></m:sSup><m:r><m:t>\u221218</m:t></m:r><m:sSup><m:e><m:r><m:t>x</m:t></m:r></m:e><m:sup><m:r><m:t>2</m:t></m:r></m:sup></m:sSup><m:r><m:t>+48x+3</m:t></m:r></m:oMath>`;
		expect(convertOmmlToLatex(omml)).toBe("f(x)=2x^{3}-18x^{2}+48x+3");

		const nestedOmml = `<m:oMath><m:f><m:num><m:rad><m:e><m:sSup><m:e><m:r><m:t>e</m:t></m:r></m:e><m:sup><m:sSup><m:e><m:r><m:t>x</m:t></m:r></m:e><m:sup><m:r><m:t>2</m:t></m:r></m:sup></m:sSup></m:sup></m:sSup></m:e></m:rad></m:num><m:den><m:sSub><m:e><m:r><m:t>y</m:t></m:r></m:e><m:sub><m:sSub><m:e><m:r><m:t>i</m:t></m:r></m:e><m:sub><m:r><m:t>1</m:t></m:r></m:sub></m:sSub></m:sub></m:sSub></m:den></m:f></m:oMath>`;
		expect(convertOmmlToLatex(nestedOmml)).toBe(
			"\\dfrac{\\sqrt{e^{x^{2}}}}{y_{i_{1}}}",
		);

		expect(parseExpectedNumericAnswer("\u22122,5")).toBe(-2.5);
		expect(parseExpectedNumericAnswer("30,2 V")).toBe(30.2);
		expect(parseExpectedNumericAnswer("0x10")).toBeNull();
	});

	it.effect(
		"omits fake answer explanations on keyless DOCX archives",
		() =>
			Effect.gen(function* () {
				const xml =
					'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
					'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
					"<w:p><w:r><w:t>PHẦN I</w:t></w:r></w:p>" +
					"<w:p><w:r><w:t>Câu 1. Một vật dao động điều hòa.</w:t></w:r></w:p>" +
					"<w:p><w:r><w:t>A. Đáp án A. B. Đáp án B. C. Đáp án C. D. Đáp án D.</w:t></w:r></w:p>" +
					"</w:body></w:document>";
				const nameBytes = new TextEncoder().encode("word/document.xml");
				const dataBytes = new TextEncoder().encode(xml);
				const localLen = 30 + nameBytes.length + dataBytes.length;
				const cdLen = 46 + nameBytes.length;
				const zip = new Uint8Array(localLen + cdLen + 22);
				const view = new DataView(zip.buffer);
				// Local file header
				view.setUint32(0, 0x04034b50, true);
				view.setUint16(4, 20, true);
				view.setUint32(18, dataBytes.length, true);
				view.setUint32(22, dataBytes.length, true);
				view.setUint16(26, nameBytes.length, true);
				zip.set(nameBytes, 30);
				zip.set(dataBytes, 30 + nameBytes.length);
				// Central directory header
				const cdOff = localLen;
				view.setUint32(cdOff, 0x02014b50, true);
				view.setUint16(cdOff + 4, 20, true);
				view.setUint16(cdOff + 6, 20, true);
				view.setUint32(cdOff + 20, dataBytes.length, true);
				view.setUint32(cdOff + 24, dataBytes.length, true);
				view.setUint16(cdOff + 28, nameBytes.length, true);
				zip.set(nameBytes, cdOff + 46);
				// EOCD
				const eocdOff = cdOff + cdLen;
				view.setUint32(eocdOff, 0x06054b50, true);
				view.setUint16(eocdOff + 8, 1, true);
				view.setUint16(eocdOff + 10, 1, true);
				view.setUint32(eocdOff + 12, cdLen, true);
				view.setUint32(eocdOff + 16, cdOff, true);

				const parsed = yield* parseDocxMockExam(zip, { subject: "physics" });
				expect(parsed.hasCompleteAnswerKey).toBe(false);
				expect(parsed.exam.hasOfficialAnswerKey).toBe(false);
				expect(parsed.exam.questions).toHaveLength(1);
				expect(parsed.exam.questions[0]?.explanationMarkdown).toBe("");
				const roundTripped = Schema.decodeUnknownSync(MockExam)(parsed.exam);
				expect(roundTripped.examId).toBe(parsed.exam.examId);
			}),
	);

	it.effect(
		"decodes XML numeric entities single-pass, strips w:rPr inside OMML, normalizes .rels targets, splits multi-space inline MCQs without C. Ronaldo false splits, and deduplicates duplicate questionIds",
		() =>
			Effect.gen(function* () {
				const xml =
					'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
					"<w:p><w:r><w:t>PHẦN I</w:t></w:r></w:p>" +
					"<w:p><w:r><w:t>Câu 1. Giá trị &amp;lt;x&amp;gt; ở 25&#176;C là 5&#x00B2; với </w:t></w:r>" +
					"<m:oMath><m:f><m:num><w:rPr><w:b/></w:rPr><m:t>a</m:t></m:num><m:den><m:t>b</m:t></m:den></m:f></m:oMath></w:p>" +
					"<w:p><w:r><w:t>A. Đúng  B. Sai C. Ronaldo nói sai  C. Hợp lý  D. Khác</w:t></w:r></w:p>" +
					"<w:p><w:r><w:t>Câu 1. Câu trùng số hiệu nhưng có hình:</w:t></w:r>" +
					'<w:r><w:drawing><pic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:blip r:embed="rId1"/></pic></w:drawing></w:r></w:p>' +
					"<w:p><w:r><w:t>A. 1\tB. 2\tC. 3\tD. 4</w:t></w:r></w:p>" +
					"</w:body></w:document>";
				const relsXml =
					'<?xml version="1.0" encoding="UTF-8"?>' +
					'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
					'<Relationship Id="rId1" Target="/word/media/fig1.png"/>' +
					"</Relationships>";

				const buildStoredZip = (
					entries: ReadonlyArray<readonly [string, Uint8Array]>,
				): Uint8Array => {
					const localChunks: Array<Uint8Array> = [];
					const cdChunks: Array<Uint8Array> = [];
					let offset = 0;
					for (const [name, data] of entries) {
						const nameBytes = new TextEncoder().encode(name);
						const local = new Uint8Array(30 + nameBytes.length + data.length);
						const lv = new DataView(local.buffer);
						lv.setUint32(0, 0x04034b50, true);
						lv.setUint16(4, 20, true);
						lv.setUint32(18, data.length, true);
						lv.setUint32(22, data.length, true);
						lv.setUint16(26, nameBytes.length, true);
						local.set(nameBytes, 30);
						local.set(data, 30 + nameBytes.length);
						localChunks.push(local);

						const cd = new Uint8Array(46 + nameBytes.length);
						const cv = new DataView(cd.buffer);
						cv.setUint32(0, 0x02014b50, true);
						cv.setUint16(4, 20, true);
						cv.setUint16(6, 20, true);
						cv.setUint32(20, data.length, true);
						cv.setUint32(24, data.length, true);
						cv.setUint16(28, nameBytes.length, true);
						cv.setUint32(42, offset, true);
						cd.set(nameBytes, 46);
						cdChunks.push(cd);
						offset += local.length;
					}
					const cdSize = cdChunks.reduce((s, c) => s + c.length, 0);
					const eocd = new Uint8Array(22);
					const ev = new DataView(eocd.buffer);
					ev.setUint32(0, 0x06054b50, true);
					ev.setUint16(8, entries.length, true);
					ev.setUint16(10, entries.length, true);
					ev.setUint32(12, cdSize, true);
					ev.setUint32(16, offset, true);

					const out = new Uint8Array(offset + cdSize + eocd.length);
					let cursor = 0;
					for (const c of [...localChunks, ...cdChunks, eocd]) {
						out.set(c, cursor);
						cursor += c.length;
					}
					return out;
				};

				const zip = buildStoredZip([
					["word/document.xml", new TextEncoder().encode(xml)],
					["word/_rels/document.xml.rels", new TextEncoder().encode(relsXml)],
					["word/media/fig1.png", new Uint8Array([137, 80, 78, 71])],
				]);

				const parsed = yield* parseDocxMockExam(zip, { subject: "math" });
				expect(parsed.exam.questions).toHaveLength(2);
				const q1 = parsed.exam.questions[0]!;
				expect(q1.questionId).toBe("p1-cau-1");
				expect(q1.promptMarkdown).toContain("&lt;x&gt;");
				expect(q1.promptMarkdown).toContain("25°C");
				expect(q1.promptMarkdown).toContain("5²");
				expect(q1.promptMarkdown).toContain("$\\dfrac{a}{b}$");
				expect(q1.promptMarkdown).not.toContain("<w:");
				if (q1._tag === "MultipleChoiceQuestion") {
					expect(q1.options[1]).toBe("Sai C. Ronaldo nói sai");
					expect(q1.options[2]).toBe("Hợp lý");
				}
				const q1Dup = parsed.exam.questions[1]!;
				expect(q1Dup.questionId).toBe("p1-cau-1-2");
				expect(q1Dup.promptMarkdown).toContain("data:image/png;base64,");
			}),
	);

	it.effect(
		"fails with typed ExamParseError for non-ZIP bytes and ZIP archives missing word/document.xml",
		() =>
			Effect.gen(function* () {
				const invalidBytes = new TextEncoder().encode("not a zip archive");
				const invalidError = yield* Effect.flip(
					parseDocxMockExam(invalidBytes),
				);
				expect(invalidError._tag).toBe("ExamParseError");
				expect(invalidError.format).toBe("docx");
				expect(invalidError.reason).toBe("INVALID_ARCHIVE");

				const emptyZipBytes = new Uint8Array(22);
				emptyZipBytes[0] = 0x50;
				emptyZipBytes[1] = 0x4b;
				emptyZipBytes[2] = 0x05;
				emptyZipBytes[3] = 0x06;
				const missingDocError = yield* Effect.flip(
					parseDocxMockExam(emptyZipBytes),
				);
				expect(missingDocError._tag).toBe("ExamParseError");
				expect(missingDocError.format).toBe("docx");
				expect(missingDocError.reason).toBe("MISSING_DOCUMENT_XML");
			}),
	);
});
