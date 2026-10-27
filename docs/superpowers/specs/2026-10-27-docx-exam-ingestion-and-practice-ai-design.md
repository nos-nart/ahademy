# `.docx` Exam Ingestion, MDXEditor Removal, and Practice Mode AI Companion Design

Date: 2026-10-27

## 1. Context & Problem Statement

Vietnamese high school teachers author 99% of THPT mock exams in Microsoft Word (`.docx`) using **MathType** (`Equation.DSMT4` OLE objects in `word/embeddings/oleObject*.bin`), embedded PNG figures (`word/media/image*.png`), standard 3-part Ministry of Education (`Bộ GD&ĐT`) headers (`PHẦN I`, `PHẦN II`, `PHẦN III`), answer key tables (`ĐÁP ÁN THAM KHẢO`), and step-by-step teacher solutions (`LỜI GIẢI THAM KHẢO`).

Manually re-authoring 28 questions with custom JSON code blocks inside `<MDXEditor>` is slow, brittle, and cannot reproduce complex experimental apparatus diagrams (`image9.png`, `image47.png`, `image60.png`). Meanwhile, students solving practice exams want supportive, per-question AI guidance (**Giải thích dễ hiểu ELI5**, **Gợi ý từng bước**, **Giải thích chi tiết công thức**) grounded in the teacher's reference solution, while students taking a timed challenge want a distraction-free exam environment without AI hints during the attempt.

### Why `.docx` Only (No PDF Input Required Now)
- Every Vietnamese THPT exam PDF originates from a `.docx` master file.
- A `.docx` file is a lossless ZIP archive containing exact XML paragraphs (`word/document.xml`), raw LaTeX inside `word/embeddings/oleObject*.bin` (`TeX Input Language\0` + MTEF v5 records), Office MathML (`<m:oMath>`), discrete figure files (`word/media/image*.png`), and `<w:tbl>` answer tables.
- Exporting to PDF flattens formulas and figures into unindexed vector paths, requiring paid Vision OCR and risking math transcription errors.
- Focusing on `.docx` gives 100% deterministic, zero-cost, instant ingestion into [`MockExam`](./packages/domain/src/exam.ts#L88-L99). If PDF support is ever needed later, a Vision-to-`MockExam` adapter can target the exact same domain schema without changing the student UI or AI tutor.

---

## 2. Architecture & Domain Changes (`principle-model-the-domain`)

### 2.1 Deterministic `.docx` Exam Parser (`@ahademy/domain` / `@ahademy/content-cli`)
Add a pure `.docx` archive parser (`parseDocxMockExam`) in [`packages/domain/src/docx-exam-parser.ts`](./packages/domain/src/docx-exam-parser.ts):

1. **Archive Unpacking (`fflate` / ZIP reader)**:
   - Reads `word/document.xml` and `word/_rels/document.xml.rels`.
   - Extracts `word/media/image*.{png,jpg,jpeg}` figures (ignoring tiny `.wmf` equation previews paired with `<w:object>`) as binary assets with deterministic filenames and URLs (data URLs for instant browser preview, uploaded to R2/RustFS via `/api/assets/upload` on save).
2. **Equation Decoding (`oleObject*.bin` + `<m:oMath>`)**:
   - **MathType OLE (`word/embeddings/oleObject*.bin`)**:
     - First checks for the `TeX Input Language\0` marker inside the OLE binary stream (covers 142/145 equations in the Bắc Ninh Physics `.docx` directly as raw LaTeX).
     - Falls back to an MTEF v5 record decoder (`CHAR`, `TMPL` fractions/radicals/subscripts/superscripts, `PILE`, `MATRIX`) for equations without the `TeX Input Language\0` tag (covers the remaining 3/145 equations).
   - **Office MathML (`<m:oMath>`)**:
     - Converts `<m:f>` (`\dfrac`), `<m:rad>` (`\sqrt`), `<m:sSub>` / `<m:sSup>` / `<m:sSubSup>`, `<m:nary>`, and `<m:t>` runs into inline KaTeX `$...$`.
3. **Section, Answer Table, and Solution Splitting**:
   - Splits `word/document.xml` into 5 logical zones:
     1. **Header & Constants**: Extracts exam title, duration (`50 phút`), exam code (`Mã đề 0207`), and `Cho biết:` physical constants.
     2. **`PHẦN I` (`Câu 1..18`)**: Parses prompt text, inline figures, and options `A.`, `B.`, `C.`, `D.` into [`MultipleChoiceQuestion`](./packages/domain/src/exam.ts#L31-L40).
     3. **`PHẦN II` (`Câu 1..4`)**: Parses stem prompt, inline figures, and statements `a)`, `b)`, `c)`, `d)` into [`TrueFalseClusterQuestion`](./packages/domain/src/exam.ts#L50-L57).
     4. **`PHẦN III` (`Câu 1..6`)**: Parses shared context passages (`Dùng thông tin sau cho câu 1 và câu 2: ...`) and attaches them to the corresponding [`ShortResponseQuestion`](./packages/domain/src/exam.ts#L59-L67) prompts.
     5. **`ĐÁP ÁN THAM KHẢO` & `LỜI GIẢI THAM KHẢO`**:
        - Reads the 3 `<w:tbl>` answer tables:
          - Phần I (`1..18` -> `A|B|C|D`) -> `correctOptionId`.
          - Phần II (`1..4` x `a|b|c|d` -> `Đ|S`) -> `isTrue`.
          - Phần III (`1..6` -> e.g. `"30,2 V"`) -> normalizes both the raw string (`"30,2 V"`) and the numeric token (`"30,2"`, `"30.2"`) into `acceptedAnswers` so numeric grading in [`scoreShortResponse`](./packages/domain/src/exam-scoring.ts#L56-L77) succeeds whether or not the student types units.
        - Matches `LỜI GIẢI THAM KHẢO` blocks (`Phần I` `Câu 1..18`, `Phần II` `Câu 1..4`, `Phần III` `Câu 1..6`) and populates `explanationMarkdown` (including decoded LaTeX equations and solution figures) on each [`ExamQuestion`](./packages/domain/src/exam.ts#L69-L73).

---

## 3. Admin Exam Importer & Publisher: Drop Manual Drafting, Compress Images, Seamless Paper Sheet

In [`apps/web/src/AdminExamBuilder.tsx`](./apps/web/src/AdminExamBuilder.tsx):

1. **Remove `@mdxeditor/editor` and Manual Question Drafting**:
   - Delete `<MDXEditor>` from `pnpm-workspace.yaml` and remove the manual question drafting editor (`active-question-editor`, `+math-2d` toolbars, and teacher explanation `<details>` blocks) from `/admin`.
   - Keep `explanationMarkdown` inside the parsed [`MockExam`](./packages/domain/src/rpc/admin-rpcs.ts#L70-L80) model solely to ground the student Practice Mode AI Tutor.
2. **Client-Side WebP Image Compression & Explicit Publish Button (`data-slot="publish-exam-button"`)**:
   - When a `.docx` file is imported, compress extracted PNG data URLs to WebP (`image/webp`, quality `0.78`, max dimension `1200px`) via offscreen `<canvas>` (with automatic fallback in non-canvas test environments).
   - Provide an explicit **"Xuất bản đề thi"** button in `/admin` that publishes the compressed [`MockExam`](./packages/domain/src/rpc/admin-rpcs.ts#L70-L80) to the public student exam screen (`/exam`) and persists it in `localStorage` (`ahademy:published-exam:v1`) and `AdminStore`.
3. **Seamless Exam Paper Layout & Bold Space Grotesk Formula Typography**:
   - Render all exam questions inside a single continuous paper sheet (`data-slot="exam-paper-sheet"`) with hairline section/question dividers instead of separate boxed `<Card>` elements per question, in both `/admin` and `/exam`.
   - Render inline and display formulas (`$...$` and `$$...$$`) in [`StemMarkdownRenderer.tsx`](./packages/ui/src/stem/StemMarkdownRenderer.tsx) using bold Space Grotesk (`font-sans font-bold not-italic`).

---

## 4. Student Experience: Practice Mode vs Challenge Mode & Grounded Per-Question AI

### 4.1 Explicit Exam Attempt Modes (`"practice"` vs `"challenge"`)
In [`apps/web/src/ExamSimulator.tsx`](./apps/web/src/ExamSimulator.tsx):

- Add a mode switcher (`data-slot="exam-mode-switcher"`) in the exam header using `ButtonGroup`:
  - **Luyện tập có AI (`practice` — Default for self-study)**:
    - Supportive study mode.
    - Every question card displays a clickable AI companion bar (`data-slot="question-ai-actions"`) with 3 quick-action chips:
      1. **Giải thích dễ hiểu (ELI5)**
      2. **Gợi ý từng bước (không lộ đáp án)**
      3. **Giải thích chi tiết công thức**
    - Also allows toggling **"Xem lời giải tham khảo"** per question if the student gets stuck.
  - **Thi thử bấm giờ (`challenge` — Strict self-challenge)**:
    - Strict countdown timer.
    - Hides all **"Hỏi AI"** buttons and reference solutions while the exam is in progress (`submittedResult === null`).
    - Once the student submits the exam (`submittedResult !== null`), Post-Exam Review unlocks both `explanationMarkdown` and the per-question **"Hỏi AI"** chips so the student can review their mistakes.

### 4.2 Grounded Per-Question AI Context (`ByokTutorRequest` & `ByokHomeworkSolverDrawer`)
In [`packages/domain/src/ai/byok-tutor.ts`](./packages/domain/src/ai/byok-tutor.ts) and [`apps/web/src/ByokHomeworkSolverDrawer.tsx`](./apps/web/src/ByokHomeworkSolverDrawer.tsx):

- Extend [`ByokTutorRequest`](./packages/domain/src/ai/byok-tutor.ts#L31-L40) with optional `referenceSolutionMarkdown?: string` and `coachingStyle?: "eli5" | "step_by_step_hint" | "formula_deep_dive"`.
- Update [`buildStudentTutorSystemPrompt`](./packages/domain/src/ai/byok-tutor.ts#L65-L94) so that when `referenceSolutionMarkdown` is present:
  - The teacher's `LỜI GIẢI THAM KHẢO` is injected as authoritative ground truth so the model never invents wrong formulas or arithmetic.
  - When `coachingStyle === "eli5"`, the tutor explains the physical/mathematical intuition in everyday Vietnamese before showing formulas.
  - When `coachingStyle === "step_by_step_hint"`, the tutor guides the student Socratically without revealing the final letter/number right away.
  - When `coachingStyle === "formula_deep_dive"`, the tutor breaks down every symbol, SI unit, and transformation step in the formula.

---

## 5. Verification Plan (`principle-prove-it-works`)

1. **Real `.docx` Fixture Test (`packages/domain/test/docx-exam-parser.test.ts`)**:
   - Parse the real Bắc Ninh Physics `.docx` fixture (`De-Vat-Li-Bac-Ninh-0207.docx`) and assert:
     - All 18 Phần I questions, 4 Phần II true/false cluster questions, and 6 Phần III short-response questions are extracted.
     - Shared context passages (`Dùng thông tin sau cho câu 1 và câu 2`, `câu 5 và câu 6`) are attached to Phần III Câu 1, 2, 5, 6.
     - All 9 PNG figures (`image9.png` .. `image60.png`) are extracted and linked into the corresponding question markdown.
     - All 145 MathType OLE equations (`oleObject1..145.bin`, including both `TeX Input Language` and MTEF-only records) decode into valid KaTeX `$...$` strings.
     - Answer tables (`ĐÁP ÁN THAM KHẢO`) and teacher explanations (`LỜI GIẢI THAM KHẢO`) populate `correctOptionId`, `isTrue`, `acceptedAnswers`, and `explanationMarkdown`.
2. **Admin `.docx` Import & MDXEditor Removal Test (`apps/web/test/AdminExamBuilder.test.tsx`)**:
   - Verify `.docx` upload populates [`AdminExamBuilder`](./apps/web/src/AdminExamBuilder.tsx), renders `<Textarea>` + [`StemMarkdownRenderer`](./packages/ui/src/stem/StemMarkdownRenderer.tsx) tabs, and has zero `@mdxeditor/editor` imports.
3. **Practice vs Challenge Mode & Grounded AI Test (`apps/web/test/ExamSimulator.test.tsx` & `packages/domain/test/byok-tutor.test.ts`)**:
   - Verify `practice` mode renders per-question AI chips (**Giải thích dễ hiểu (ELI5)**, **Gợi ý từng bước**, **Giải thích chi tiết công thức**).
   - Verify `challenge` mode hides all AI actions until the exam is submitted.
   - Verify [`buildStudentTutorSystemPrompt`](./packages/domain/src/ai/byok-tutor.ts#L65-L94) embeds `referenceSolutionMarkdown` and coaching instructions with full Vietnamese diacritics.
