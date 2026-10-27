# `.docx` Exam Ingestion, MDXEditor Removal, and Practice Mode AI Companion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Parse Vietnamese THPT `.docx` exams (including MathType OLE equations, OMML math, embedded PNG figures, answer key tables, and reference solutions) directly into `MockExam`, replace `@mdxeditor/editor` in `AdminExamBuilder` with a `.docx` importer + lightweight Markdown/KaTeX inspector, and add Practice vs Challenge mode with grounded per-question AI coaching in `ExamSimulator`.

**Architecture:** A zero-dependency Web `DecompressionStream("deflate-raw")` ZIP + XML/OLE parser in `@ahademy/domain` extracts `word/document.xml`, `word/embeddings/oleObject*.bin` (`TeX Input Language` + MTEF v5 records), and `word/media/image*.png` into `MockExam`. `AdminExamBuilder` uses `parseDocxMockExam` for one-click `.docx` ingestion and lightweight `<Textarea>` + `<StemMarkdownRenderer>` tabs. `ExamSimulator` separates `"practice"` mode (per-question AI chips visible during attempt) from `"challenge"` mode (AI hidden until submission) and grounds `ByokHomeworkSolverDrawer` with the teacher's `LỜI GIẢI THAM KHẢO` (`referenceSolutionMarkdown`).

**Tech Stack:** TypeScript, Effect v4 (`4.0.5`), React 19, `@ahademy/domain`, `@ahademy/ui`, Vitest.

## Global Constraints

- Omit `.js` extensions on relative TypeScript imports under `Bundler` module resolution (`oxlint` rule `import/extensions: ["error", "never"]`).
- Pass `undefined` explicitly or omit optional keys with conditional spreads to satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.
- Author all Vietnamese copy with full Vietnamese diacritics (*Tiếng Việt có dấu*).
- Branch over `ExamQuestion` variants through `matchExamQuestion(question, { MultipleChoiceQuestion, TrueFalseClusterQuestion, ShortResponseQuestion })`.

---

### Task 1: Deterministic `.docx` Exam Parser (`@ahademy/domain`)

**Files:**
- Create: `packages/domain/src/docx-exam-parser.ts`
- Create: `packages/domain/test/fixtures/de-vat-li-bac-ninh-0207.docx`
- Create: `packages/domain/test/docx-exam-parser.test.ts`
- Modify: `packages/domain/package.json`
- Modify: `packages/domain/src/index.ts`

**Interfaces:**
- Consumes: `MockExam`, `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, `ShortResponseQuestion`, `ExamId`, `QuestionId`, `SubjectPackId` from `packages/domain/src/exam.ts` and `packages/domain/src/ids.ts`.
- Produces:
  - `DocxExtractedImage`: `{ readonly path: string; readonly fileName: string; readonly mimeType: string; readonly bytes: Uint8Array; readonly dataUrl: string }`
  - `DocxParsedExamResult`: `{ readonly exam: MockExam; readonly images: ReadonlyArray<DocxExtractedImage>; readonly equationCount: number }`
  - `parseDocxMockExam(bytes: Uint8Array, options?: { readonly examId?: string; readonly subjectPackId?: string; readonly defaultSubjectTitle?: string }): Promise<DocxParsedExamResult>`
  - `decodeMathTypeOleEquation(bytes: Uint8Array): string`

- [x] **Step 1: Copy `.docx` fixture and write the failing test in `packages/domain/test/docx-exam-parser.test.ts`**

```typescript
import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import { parseDocxMockExam } from "../src/docx-exam-parser";

const FIXTURE_PATH = path.resolve(
	import.meta.dirname,
	"fixtures/de-vat-li-bac-ninh-0207.docx",
);

describe("parseDocxMockExam", () => {
	it("parses all 28 questions, 9 PNG figures, 145 MathType equations, answer keys, and teacher explanations from the Bac Ninh Physics 2026 .docx fixture", async () => {
		const bytes = new Uint8Array(fs.readFileSync(FIXTURE_PATH));
		const result = await parseDocxMockExam(bytes, {
			examId: "exam-vat-li-bac-ninh-0207",
			subjectPackId: "pack-vat-li-12",
		});

		expect(result.images).toHaveLength(9);
		expect(result.equationCount).toBe(145);
		expect(result.exam.durationMinutes).toBe(50);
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

		// Check Phan I Cau 1 answer key and explanation
		const q1 = mcqs[0];
		expect(q1?.correctOptionId).toBe("D");
		expect(q1?.explanationMarkdown).toContain("Chọn D");

		// Check Phan I Cau 3 decoded MathType formula ({}_Z^AX)
		const q3 = mcqs[2];
		expect(q3?.promptMarkdown).toContain("{}_Z^AX");
		expect(q3?.correctOptionId).toBe("A");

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
		expect(sr1?.acceptedAnswers).toContain("242");

		const sr6 = shortResponses[5];
		expect(sr6?.promptMarkdown).toContain(
			"Dùng thông tin sau cho câu 5 và câu 6",
		);
		expect(sr6?.acceptedAnswers).toContain("9,15");
		expect(sr6?.explanationMarkdown).toContain("P_{min}=\\dfrac{24}{40}=0,6");
	});
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test`
Expected: FAIL with `Cannot find module '../src/docx-exam-parser'`

- [x] **Step 3: Implement `packages/domain/src/docx-exam-parser.ts` and export from `packages/domain`**

Implement ZIP unpacking via `DecompressionStream("deflate-raw")`, `decodeMathTypeOleEquation` (`TeX Input Language\0` + MTEF v5 fallback), `<m:oMath>` conversion, and 3-part THPT `.docx` question/table/solution parsing in `packages/domain/src/docx-exam-parser.ts`.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck`
Expected: PASS

---

### Task 2: Grounded Per-Question AI Tutor Coaching Styles (`@ahademy/domain`)

**Files:**
- Modify: `packages/domain/src/ai/byok-tutor.ts`
- Modify: `packages/domain/test/byok-tutor.test.ts`

**Interfaces:**
- Produces:
  - `TutorCoachingStyleSchema = Schema.Literals(["eli5", "step_by_step_hint", "formula_deep_dive"])`
  - `ByokTutorRequest` with optional `referenceSolutionMarkdown?: string` and `coachingStyle?: TutorCoachingStyle`

- [x] **Step 1: Write the failing test in `packages/domain/test/byok-tutor.test.ts`**

```typescript
it("grounds buildStudentTutorSystemPrompt with referenceSolutionMarkdown and coachingStyle instructions", () => {
	const prompt = buildStudentTutorSystemPrompt({
		provider: "google",
		model: "gemini-2.5-flash",
		apiKey: "test-key",
		problemStatement: "Tính hiệu điện thế hiệu dụng ở cuộn thứ cấp.",
		referenceSolutionMarkdown:
			"Áp dụng công thức $\\dfrac{U_2}{U_1}=\\dfrac{N_2}{N_1} \\Rightarrow U_2 \\approx 30,2\\text{ V}$.",
		coachingStyle: "eli5",
	});

	expect(prompt).toContain("LỜI GIẢI THAM KHẢO CHUẨN CỦA GIÁO VIÊN");
	expect(prompt).toContain("30,2\\text{ V}");
	expect(prompt).toContain("Giải thích dễ hiểu (ELI5)");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain test`
Expected: FAIL

- [x] **Step 3: Update `packages/domain/src/ai/byok-tutor.ts`**

Add `TutorCoachingStyleSchema`, `referenceSolutionMarkdown`, and `coachingStyle` to `ByokTutorRequest` and `buildStudentTutorSystemPrompt`.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/domain typecheck`
Expected: PASS

---

### Task 3: Admin Exam Builder `.docx` Dropzone & `@mdxeditor/editor` Removal (`@ahademy/web`)

**Files:**
- Modify: `apps/web/package.json`
- Modify: `apps/web/src/AdminExamBuilder.tsx`
- Modify: `apps/web/test/AdminExamBuilder.test.tsx`

**Interfaces:**
- Consumes: `parseDocxMockExam` from `@ahademy/domain`.
- Produces: `AdminExamBuilder` with `data-slot="docx-exam-dropzone"`, zero `@mdxeditor/editor` imports, and `Soạn thảo` | `Xem trước` `<Tabs>` using `<Textarea>` + `<StemMarkdownRenderer>`.

- [x] **Step 1: Write failing test in `apps/web/test/AdminExamBuilder.test.tsx`**

Test that `AdminExamBuilder` renders `data-slot="docx-exam-dropzone"`, imports a `.docx` file into the active exam draft via `parseDocxMockExam`, and renders `Soạn thảo` and `Xem trước` tabs without `@mdxeditor/editor`.

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test`
Expected: FAIL

- [x] **Step 3: Remove `@mdxeditor/editor` and update `apps/web/src/AdminExamBuilder.tsx`**

Remove `@mdxeditor/editor` from `apps/web/package.json` and `apps/web/src/AdminExamBuilder.tsx`, add the `.docx` file importer (`data-slot="docx-exam-dropzone"`), and use `<Textarea>` + STEM quick-insert controls in `Soạn thảo` paired with `<StemMarkdownRenderer>` in `Xem trước`.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @ahademy/web test && pnpm --filter @ahademy/web typecheck`
Expected: PASS

---

### Task 4: Student Exam Simulator Practice vs Challenge Mode & Grounded Per-Question AI (`@ahademy/web`)

**Files:**
- Modify: `apps/web/src/ExamSimulator.tsx`
- Modify: `apps/web/src/ByokHomeworkSolverDrawer.tsx`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Modify: `apps/web/test/ExamSimulator.test.tsx`

**Interfaces:**
- Consumes: `TutorCoachingStyle` from `@ahademy/domain/ai/byok-tutor`.
- Produces:
  - `ExamQuestionAiContext` with `referenceSolutionMarkdown?: string` and `coachingStyle?: TutorCoachingStyle`.
  - `ExamSimulator` mode switcher (`data-slot="exam-mode-switcher"` with `"practice"` and `"challenge"` modes) and per-question AI coaching bar (`data-slot="question-ai-actions"`).

- [x] **Step 1: Write failing tests in `apps/web/test/ExamSimulator.test.tsx`**

Test that:
1. In `"practice"` mode (default), per-question AI coaching buttons (`Giải thích dễ hiểu (ELI5)`, `Gợi ý từng bước`, `Giải thích chi tiết công thức`) are rendered before submission and invoke `onAskAiAboutQuestion` with `referenceSolutionMarkdown` and `coachingStyle`.
2. In `"challenge"` mode, all per-question AI coaching buttons are hidden while the exam is in progress (`submittedResult === null`) and appear only after submission.

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test`
Expected: FAIL

- [x] **Step 3: Update `ExamSimulator.tsx`, `ByokHomeworkSolverDrawer.tsx`, and `AhademyAppShell.tsx`**

Implement Practice vs Challenge mode switching, per-question AI coaching chips, and grounded `referenceSolutionMarkdown` + `coachingStyle` forwarding to `ByokHomeworkSolverDrawer`.

- [x] **Step 4: Run full monorepo verification**

Run: `pnpm lint && pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/ui test && pnpm --filter @ahademy/web typecheck && pnpm --filter @ahademy/web test`
Expected: PASS (exit code 0)
