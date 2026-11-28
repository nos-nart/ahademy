import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { formatSubjectPaperHeader } from "../src/curriculum";
import {
	applyAnswerKeyToExam,
	computeDeterministicExamId,
	convertOmmlToLatex,
	decodeMathTypeOleEquation,
	formatExamAnswerKeyText,
	parseAnswerKeyText,
	parseDocxMockExam,
	parseExpectedNumericAnswer,
} from "../src/docx-exam-parser";
import { QuestionId } from "../src/ids";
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

		// Format, edit, and re-apply official answer key
		const exportedKey = formatExamAnswerKeyText(firstParse.exam);
		expect(exportedKey).toContain("1.D 2.A");
		expect(exportedKey).toContain("Câu 1: Đ Đ Đ S");
		expect(exportedKey).toContain("Câu 1: 242");

		const customKeyText = [
			"PHẦN I",
			"1.B 2.C",
			"PHẦN II",
			"Câu 1: S Đ S Đ",
			"PHẦN III",
			"Câu 1: 314",
		].join("\n");
		const parsedKey = parseAnswerKeyText(customKeyText);
		expect(parsedKey.part1.get(1)).toBe("B");
		expect(parsedKey.part2.get(1)).toEqual({
			a: false,
			b: true,
			c: false,
			d: true,
		});
		expect(parsedKey.part3.get(1)).toBe(314);

		const updatedExam = applyAnswerKeyToExam(firstParse.exam, customKeyText);
		const updatedQ1 = updatedExam.questions[0];
		expect(
			updatedQ1?._tag === "MultipleChoiceQuestion"
				? updatedQ1.correctOptionIndex
				: -1,
		).toBe(1);

		const scoreSummary = scoreMockExam(updatedExam, [
			{
				_tag: "MultipleChoiceAnswer",
				questionId:
					updatedExam.questions[0]?.questionId ??
					QuestionId.makeUnsafe("p1-cau-1"),
				selectedOptionIndex: 1,
			},
		]);
		expect(scoreSummary.correctQuestionCount).toBe(1);
		expect(scoreSummary.totalScore).toBe(0.25);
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

		const keyWithUnitsAndHex = parseAnswerKeyText(
			[
				"PHẦN III",
				"Câu 1: \u22122,5; Câu 2: 30,2 V; Câu 3: 0x10",
			].join("\n"),
		);
		expect(keyWithUnitsAndHex.part3.get(1)).toBe(-2.5);
		expect(keyWithUnitsAndHex.part3.get(2)).toBe(30.2);
		expect(keyWithUnitsAndHex.part3.has(3)).toBe(false);
	});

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
