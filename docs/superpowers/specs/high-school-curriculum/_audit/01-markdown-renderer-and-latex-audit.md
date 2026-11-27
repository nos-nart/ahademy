---
docId: audit-01-markdown-renderer-and-latex
title: Kiểm toán bộ render Markdown, LaTeX, khối STEM và trình soạn thảo cho hệ thống bài học THPT
scope:
  - packages/ui/src/stem/StemMarkdownRenderer.tsx
  - packages/ui/src/stem/ComarkMarkdownRenderer.tsx
  - packages/ui/src/stem/stem-math-tokens.ts
  - packages/ui/src/stem/StemMarkdownEditor.tsx
  - packages/ui/src/stem/stem-math-catalog.ts
  - packages/ui/src/stem/stem-live-preview.ts
  - packages/ui/src/stem/chem-2d-layout.ts
  - packages/ui/src/stem/math-3d-projector.ts
  - packages/domain/src/stem-blocks.ts
  - packages/domain/src/interactive-lab.ts
  - apps/web/src/ConceptReader.tsx
  - apps/web/src/AdminLessonBuilder.tsx
status: audit-spec
---

# Kiểm toán bộ render Markdown, LaTeX, khối STEM và trình soạn thảo

Tài liệu này kiểm toán toàn diện năng lực hiển thị và soạn thảo hiện tại trong kho mã nguồn Ahademy đối chiếu với yêu cầu thực tế của chương trình THPT lớp 10, 11 và 12 (GDPT 2018). Mọi nhận định về mã nguồn đều gắn đường dẫn tệp và số dòng đã đọc trực tiếp. Các đề xuất nâng cấp được phân mức ưu tiên `P0` (chặn triển khai bài học THPT chuẩn), `P1` (tăng tốc học tập và biên soạn chuyên sâu) và `P2` (mở rộng liên môn).

## 1. Phân mảnh hai bộ render trong giao diện hiện tại (Phát hiện P0)

Kho mã nguồn hiện duy trì song song hai bộ render Markdown có năng lực chênh lệch lớn:

- `ComarkMarkdownRenderer` (`packages/ui/src/stem/ComarkMarkdownRenderer.tsx:932-978`) sử dụng thư viện `comark` (`^0.9.0` trong `pnpm-workspace.yaml:48`) với đầy đủ tiêu đề `h1` đến `h4`, danh sách, bảng GFM, task list, blockquote, 5 hộp cảnh báo (`tip`, `note`, `important`, `warning`, `caution`), mục lục tự động (`toc`), ước lượng thời gian đọc (`readingTime`) và sanitizer AST. Tuy nhiên thành phần này hiện chỉ được dùng duy nhất trong `apps/web/src/domains/curriculum/RealWorldApplicationsView.tsx` (dòng 1225, 1387, 1399, 1415, 1653).
- `StemMarkdownRenderer` (`packages/ui/src/stem/StemMarkdownRenderer.tsx:2886-2973`) được dùng ở toàn bộ màn hình học chính `apps/web/src/ConceptReader.tsx` (20 vị trí gọi từ dòng 654 đến dòng 1937), `apps/web/src/ExamSimulator.tsx` (dòng 175, 666, 718, 767), `apps/web/src/InteractiveLabDrill.tsx` (dòng 748, 765) và `apps/web/src/AdminLessonBuilder.tsx` (dòng 1445).

Hệ quả trực tiếp nằm ở hàm `renderProseWithMathAndImages` và `renderInlineMarkdownText` (`packages/ui/src/stem/StemMarkdownRenderer.tsx:955-1088`). `StemMarkdownRenderer` chỉ nhận diện 7 mẫu: `**đậm**`, `*nghiêng*`, `` `code nội dòng` ``, ảnh `![alt](url)`, công thức `$$...$$`, công thức `$...$` và 5 khối fence STEM. Bộ này không phân tích được tiêu đề `#`, danh sách `-` hoặc `1.`, bảng GFM `|...|`, trích dẫn `>`, hộp alert `> [!TIP]`, liên kết `[nhãn](url)`, khối mã lập trình `` ```python `` hay khối MDC `::...`. Khi tác giả viết bài giảng THPT có bảng so sánh phương pháp hoặc đoạn mã Python/C++ trong `ConceptReader`, ký tự Markdown thô sẽ bị in nguyên văn ra màn hình học sinh.

**Khuyến nghị P0.** Hợp nhất toàn bộ luồng hiển thị nội dung bài học, đề bài và lời giải về một nhân `ComarkMarkdownRenderer` duy nhất với hai biến thể: `variant="article"` (đầy đủ khoảng cách dọc, mục lục, thời gian đọc) và `variant="compact"` (dùng cho thẻ bài tập, đáp án A/B/C/D, mệnh đề Đúng/Sai và chat AI streaming). Giữ lại bộ tách streaming `splitStreamingStemMarkdown` làm lớp tiền xử lý cho chế độ streaming.

## 2. Kiểm toán bộ phân tích LaTeX tự viết đối chiếu ký hiệu THPT Việt Nam

Ahademy không cài `katex` hay `mathjax` (kiểm tra từ `packages/ui/package.json:33-64` và `pnpm-workspace.yaml`). Toàn bộ công thức toán học, vật lí và hóa học được chuyển đổi bằng hai tệp:

- `packages/ui/src/stem/stem-math-tokens.ts` (646 dòng): bảng thay thế regex `STEM_LATEX_SYMBOL_MAP` (dòng 1-95), ký tự toán tử lớn `STEM_BIG_OP_GLYPHS` (dòng 97-108), tập hàm chữ đứng `STEM_UPRIGHT_FUNCTIONS` (dòng 110-133), hàm tìm môi trường ma trận `parseMatrixEnvAt` (dòng 302-327) và hàm chuẩn hóa `normalizeStemLatexCommands` (dòng 329-342).
- `packages/ui/src/stem/StemMarkdownRenderer.tsx` (`renderFormattedLatexNodes`, dòng 142-752): bộ đệ quy tối đa 24 tầng (`MAX_LATEX_RECURSION_DEPTH`, dòng 140) xuất ra cây phần tử HTML flex/grid và SVG nội tuyến.

### 2.1. Những gì bộ phân tích LaTeX hiện đã làm được

- Phân số `\frac`, `\dfrac` (`StemMarkdownRenderer.tsx:439-475`), tổ hợp `\binom` (dòng 477-519), căn bậc hai `\sqrt{...}` và căn bậc `n` `\sqrt[n]{...}` (dòng 521-578).
- Toán tử lớn có cận trên dưới xếp dọc `\int`, `\iint`, `\iiint`, `\oint`, `\sum`, `\prod`, `\lim` (dòng 206-253).
- Mũ và chỉ số đơn hoặc xếp chồng dọc `_{sub}^{sup}` và `^{sup}_{sub}` (dòng 598-713).
- 6 môi trường lưới: `pmatrix`, `bmatrix`, `Bmatrix`, `vmatrix`, `cases`, `matrix` kèm dấu ngoặc SVG co giãn (`stem-math-tokens.ts:135-192`).
- Dấu mũi tên vectơ `\vec{...}`, `\overrightarrow{...}` (`StemMarkdownRenderer.tsx:344-381`), dấu mũ góc `\hat{...}`, `\widehat{...}` (dòng 384-421), gạch ngang trên `\overline{...}`, `\bar{...}` (dòng 322-341).
- Bảng ký hiệu Hy Lạp, tập số `\mathbb{R,Z,N,Q,C}`, toán tử so sánh, tập hợp cơ bản (`\in, \notin, \subset, \subseteq, \cup, \cap, \setminus`), mũi tên tĩnh (`\rightarrow, \to, \Rightarrow, \Leftrightarrow, \iff, \rightleftharpoons, \leftrightharpoons`), lượng giác và logarit cơ bản (`stem-math-tokens.ts:1-133`).
- Tô màu ngữ nghĩa theo token (`--color-math-command`, `--color-math-fn`, `--color-math-var`, `--color-math-num`, `--color-math-op`, `--color-math-delim`) đã hỗ trợ cả light mode và dark mode (`packages/tailwind/src/theme.css:194-254`).

### 2.2. Danh sách giới hạn và lỗi hỏng hiển thị trên ký hiệu THPT thực tế

Mọi lệnh không nằm trong các nhánh tường minh ở `StemMarkdownRenderer.tsx:159-713` đều rơi vào nhánh dự phòng dòng 726-739: parser cắt dấu `\` và in tên lệnh như văn bản thường có màu `text-math-command`. Bảng dưới đây tổng hợp các lỗ hổng thực tế theo từng nhóm ký hiệu THPT.

| Nhóm ký hiệu THPT | Ví dụ LaTeX thực tế | Hành vi hiện tại trong mã nguồn | Mức độ |
| --- | --- | --- | --- |
| Căn thẳng hàng nhiều dòng | `\begin{aligned} y' &= 3x^2 - 3 \\ &= 3(x^2-1) \end{aligned}` | `parseMatrixEnvAt` (`stem-math-tokens.ts:308`) chỉ nhận 6 môi trường ma trận/cases. Chuỗi bị hỏng thành chữ `begin`, `aligned`, in nguyên `&` và `\\`. | P0 |
| Môi trường lồng nhau cùng tên | `\begin{cases}...\begin{cases}...\end{cases}...\end{cases}` | `parseMatrixEnvAt` (`stem-math-tokens.ts:318`) dùng `indexOf(endTag)` không đếm độ sâu, cắt cụt ngay ở thẻ `\end` bên trong. | P0 |
| Ngoặc vuông "hoặc" cho tập nghiệm | `\left[\begin{array}{l} x = 1 \\ x = -2 \end{array}\right.` | `normalizeStemLatexCommands` (`stem-math-tokens.ts:331-335`) rút `\left[` thành `[` cao 1 dòng, xóa `\right.`, còn `array` bị in hỏng như văn bản thường. | P0 |
| Mũi tên phản ứng có điều kiện | `\xrightarrow[t^\circ, \text{xt}]{H_2SO_4\text{ đặc}}`, `\overset{t^\circ}{\longrightarrow}`, `\uparrow`, `\downarrow` | Không có bộ phân tích tham số `[...]` và `{...}` cho mũi tên; thiếu `\longrightarrow`, `\Longrightarrow`, `\uparrow` (khí), `\downarrow` (kết tủa). In nguyên chữ `xrightarrow`, `uparrow`, `downarrow`. | P0 |
| Công thức hóa học `mhchem` | `\ce{Fe2O3 + 3CO ->[t^\circ] 2Fe + 3CO2}`, `\ce{SO4^{2-}}` | Không hỗ trợ `\ce{...}`. In chữ `ce` dính với nguyên tố và giữ nguyên số `2`, `3`, `4` ngang hàng thay vì chỉ số dưới. | P0 |
| Căn lề đồng vị vs ion và tổ hợp | `^{238}_{92}\text{U}` vs `\text{SO}_4^{2-}`, `C_n^k`, `A_n^k` | `StemMarkdownRenderer.tsx:630,678` đặt cứng `items-end` (căn phải). Hợp cho tiền tố đồng vị bên trái, nhưng sai hướng cho ion và tổ hợp bên phải (cần căn trái `items-start`). Ngoài ra `\text{...}` và `\mathrm{...}` (dòng 278-297) ép `font-bold`, khiến toàn bộ tên nguyên tố hóa học và đơn vị đo bị in đậm sai chuẩn trình bày. | P0 |
| Khoảng trắng giữa `_` và `^` | `_{92} ^{238}\text{U}` hoặc `C_{n} ^{k}` | Dòng 622 và 670 kiểm tra trực tiếp `cleaned[afterSubIdx] === "^"`, không bỏ qua khoảng trắng nên tách thành `sub` và `sup` lệch nhau. | P1 |
| Gạch bỏ rút gọn và đóng khung | `\cancel{x-1}`, `\bcancel{2}`, `\boxed{S = 12}` | Không có nhánh xử lý trong `renderFormattedLatexNodes`. Rơi vào fallback in chữ `cancel` và `boxed`. Rất cần khi giảng giới hạn dạng $\frac{0}{0}$, rút gọn đơn vị Vật lí/Hóa học và chốt đáp án. | P0 |
| Chú thích trên/dưới biểu thức | `\underbrace{a + \dots + a}_{n\text{ số hạng}}`, `\overbrace{...}^{...}` | Không hỗ trợ. Rơi vào fallback in chữ `underbrace` và `overbrace`. Cần cho Quy nạp, Nhị thức Newton và Bất đẳng thức. | P1 |
| Cận tích phân gạch sổ và dấu ngoặc cỡ lớn | `\left. \frac{x^3}{3} \right|_0^2`, `\Big|_a^b`, `\bigg(` | `normalizeStemLatexCommands` xóa `\left.` và hạ `\right|` thành `|` 1 dòng. Các lệnh `\big`, `\Big`, `\bigg`, `\Bigg` rơi vào fallback in thành chữ `Big`. | P0 |
| Ký hiệu tập rỗng, phủ định, hợp hàm, đạo hàm chấm | `\emptyset`, `\varnothing`, `\not\in`, `\nexists`, `(f \circ g)(x)`, `\ddot{x}`, `\tilde{x}` | Thiếu `\emptyset`, `\varnothing`, `\nexists`, `\not`, `\ddot`, `\dot`, `\tilde`, `\widetilde`, `\Vert`, `\|`, `\langle`, `\rangle`, `\mathcal`, `\mathbb{P,E}`. Đặc biệt `stem-math-tokens.ts:6` đổi mọi `\circ` thành `°`, làm phép hợp hàm $(f \circ g)(x)$ bị hỏng thành $(f°g)(x)$. | P0 |
| Toán tử không ngoặc nhọn 1 ký tự | `\bar x`, `\hat A`, `\sqrt 2`, `\overline z` | `normalizeStemLatexCommands` (dòng 336) chỉ chuẩn hóa `\vec a` thành `\vec{a}`. Các lệnh `\bar`, `\hat`, `\overline`, `\sqrt` đều yêu cầu bắt buộc `{` ngay sau lệnh (`StemMarkdownRenderer.tsx:322,384,556`). | P1 |
| Hàm đứng bổ sung và số học đồng dư | `\bmod`, `\pmod{m}`, `\gcd`, `\lcm`, `\operatorname`, `\deg`, `\arg`, `\sgn` | `STEM_UPRIGHT_FUNCTIONS` (`stem-math-tokens.ts:110-133`) thiếu `gcd`, `lcm`, `deg`, `arg`, `sgn`, `arccot`, `Re`, `Im`. Không có `\bmod`, `\pmod`. | P1 |
| Số thập phân dấu phẩy Việt Nam | `12,5`, `0,25`, `(-1; 3)` | `tokenizePlainMathRun` (`stem-math-tokens.ts:608`) chỉ ghép số theo `\d+(?:\.\d+)?`. Số `12,5` bị tách thành `num(12)`, `delim(,)`, `num(5)`, sai màu và sai khoảng cách chữ số. | P1 |
| Xung đột `$` tiền tệ và số | `"Giá từ $5 đến $10"` trong một đoạn | `stemDigitMathInlineRule` (`ComarkMarkdownRenderer.tsx:142-198`) cho phép `$` theo sau bởi chữ số để nhận `$10\text{ m/s}$`. Hai giá trị USD trên cùng một dòng sẽ bị gom thành một công thức toán học. Trong `StemMarkdownRenderer.tsx:47`, `PROSE_TOKEN_REGEX` không kiểm tra ký tự thoát `\$`. | P1 |
| Bảng biến thiên và bảng tích phân từng phần | Bảng biến thiên hàm bậc ba, phân thức; bảng DI method | Không thể biểu diễn sạch bằng parser LaTeX inline hiện tại vì cần mũi tên chéo, hai gạch dọc không xác định và căn tọa độ 2 chiều. Bắt buộc tách thành khối fence chuyên dụng (`variation-table`). | P0 |

### 2.3. Quyết định kiến trúc cho bộ render LaTeX (Nâng cấp tự viết vs KaTeX)

Có hai hướng xử lý cho bài toán độ phủ LaTeX THPT:

1. **Hướng A: Tiếp tục mở rộng parser tự viết (`stem-math-tokens.ts` + `StemMarkdownRenderer.tsx`).** Giữ được kích thước gói nhỏ, không dùng `dangerouslySetInnerHTML`, giữ tô màu token `--color-math-*`. Nhược điểm lớn là phải tự tái tạo hàng chục quy tắc bố cục TeX (dấu ngoặc tự giãn theo chiều cao phân số, căn dài qua phân số, `aligned`, `array` có đường kẻ dọc/ngang, `mhchem`, khoảng cách toán tử nhị phân vs một ngôi) và liên tục phát sinh lỗi biên khi giáo viên dán LaTeX từ đề thi thật hoặc tài liệu Overleaf/Word-MathType.
2. **Hướng B (Khuyến nghị): Chuyển sang `katex` + `katex/contrib/mhchem` qua lớp bao an toàn, kết hợp CSS token hóa màu sắc và fallback kiểm soát.**
   - **Cơ chế an toàn.** Chạy `katex.renderToString(formula, { throwOnError: false, strict: "ignore", trust: false, maxExpand: 200, maxSize: 10, output: "htmlAndMathml" })`. Cờ `trust: false` chặn tuyệt đối `\href`, `\url`, `\htmlClass`, `\htmlStyle`, `\htmlData`, `\htmlId`, `\includegraphics` (không mở bề mặt XSS mới). Để tuân thủ chặt nguyên tắc không truyền HTML chưa kiểm duyệt, tạo một hàm chuyển đổi hoặc bọc cô lập duy nhất trong `packages/ui/src/stem/KaTeXMathNode.tsx` kèm kiểm tra đầu vào bằng regex giới hạn độ dài và không chứa thẻ thô, hoặc dùng parser MathML thuần của KaTeX kết xuất React node trực tiếp.
   - **Lợi ích ngay lập tức.** Giải quyết dứt điểm 100% các mục `P0` ở bảng 2.2 trong một bước: `aligned`, `array`, `rcases`, `\left[...\right.`, `\xrightarrow[đk]{xt}`, `\ce{...}` (bao gồm đồng vị, ion, kết tủa, khí, số oxi hóa), `\cancel`, `\boxed`, `\underbrace`, `\Big|`, `\emptyset`, `\ddot{x}`, dấu ngoặc tự giãn và căn bậc `n` bọc phân số cao.
   - **Tác động tới người dùng và bảo trì.** Giáo viên có thể dán thẳng công thức từ đề THPT, Word/MathType hoặc AI mà không bị vỡ chữ. Kỹ sư không phải bảo trì một trình biên dịch TeX thủ công gần 1.400 dòng.
   - **Nếu dự án muốn trì hoãn cài `katex` trong đợt 1.** Có thể áp dụng bản vá khẩn cấp `P0` cho parser tự viết (thêm `aligned`/`array`/`lcases`, `\xrightarrow`, `\cancel`, `\boxed`, `\emptyset`, `\uparrow`/`\downarrow`, sửa lỗi `\circ` và lỗi `font-bold` của `\mathrm`/`\text`, tách căn trái/phải cho `_{sub}^{sup}`), nhưng cần xác định rõ đây chỉ là biện pháp tạm thời trước khi sang KaTeX + `mhchem`.

## 3. Kiểm toán `ComarkMarkdownRenderer.tsx`: Plugin, Bảo mật XSS, Code Highlighting và Khối MDC

### 3.1. Đối chiếu plugin đã nạp và component đã đăng ký

Trong `packages/ui/src/stem/ComarkMarkdownRenderer.tsx:507-520`, parser Comark đã nạp 8 plugin:

1. `linkify` (dòng 469): tự nhận diện URL thành thẻ `<a>`.
2. `html` (dòng 470): phân tích thẻ HTML nhúng trong Markdown (sau đó lọc qua `sanitizeComarkDocumentSync`).
3. `taskList` (dòng 471): danh sách checkbox `- [x]`.
4. `components` (dòng 472): hỗ trợ cú pháp MDC `::ten-block{...} ... ::`.
5. `attributes` (dòng 473): gắn thuộc tính `{.class #id}` vào phần tử Markdown.
6. `stemDigitMathPlugin` (dòng 474): xử lý công thức bắt đầu bằng chữ số `$10...$`.
7. `math({ brackets: true })` (dòng 475): phân tích `$...$`, `$$...$$`, `\(...\)`, `\[...\]`.
8. `syncCapturePlugin` (dòng 490-505): chạy `sanitizeComarkDocumentSync`, `alertPlugin`, `tocPlugin` (`depth: 3, searchDepth: 3`), `readingTimePlugin`, rồi chạy lại `sanitizeComarkDocumentSync` lần hai.

Đối chiếu với `SHARED_COMARK_COMPONENTS` (`ComarkMarkdownRenderer.tsx:833-925`) và `documentComponents` (dòng 950-957), tồn tại 5 khoảng trống cụ thể:

- **Plugin `components` đã chạy nhưng chưa đăng ký MDC component nào.** Mọi khối `::spoiler`, `::method-compare`, `::trap-alert` nếu viết vào Markdown hiện sẽ bị render thành thẻ HTML tùy biến rỗng không có giao diện và không có tương tác.
- **Thiếu component tùy biến cho thẻ `img`.** Trong `SHARED_COMARK_COMPONENTS`, không có khóa `img`. Ảnh render qua `ComarkMarkdownRenderer` thiếu `loading="lazy"`, thiếu `referrerPolicy="no-referrer"`, thiếu bọc `<figure>` + `<figcaption>` và thiếu chức năng phóng to toàn màn hình (trong khi `StemMarkdownRenderer.tsx:1038-1049` lại có `loading="lazy"` và `referrerPolicy="no-referrer"`).
- **Lỗi đếm `mathCount` trong `readingTimePlugin`.** Tại `ComarkMarkdownRenderer.tsx:89`, dòng `let mathCount = typeof props["content"] === "string" ? 1 : 0` đếm nhầm mọi node có thuộc tính `content`, đồng thời không phân biệt thời gian đọc văn xuôi với thời gian đọc khối mã nguồn hay sơ đồ STEM.
- **Bộ nhớ đệm `comarkDocCache` (dòng 49, 523-529).** Cache FIFO 256 mục ở mức module dùng nguyên chuỗi `markdown` làm khóa. Khi bài học THPT dài có nhiều bài và nhiều phiên bản sửa đổi liên tục trong Admin Preview, bộ đệm nên đổi sang dùng chung `StemRenderCache` (LRU) như `StemMarkdownRenderer`.
- **Khối mã nguồn `<pre>` thiếu hoàn toàn syntax highlighting.** Tại `makeComarkPreComponent` (`ComarkMarkdownRenderer.tsx:615-638`), mọi ngôn ngữ không thuộc 5 ngôn ngữ STEM đều rơi về thẻ `<pre>` đơn sắc. Không có tô màu cú pháp cho Python, C++, SQL, HTML, CSS, JavaScript (cốt lõi của Tin học 10, 11, 12). Không có thanh tiêu đề ngôn ngữ, không có đánh số dòng, không có đánh dấu dòng trọng tâm và không có nút sao chép mã.

### 3.2. Các quy tắc bảo mật XSS/SSRF bắt buộc bảo toàn khi mở rộng

Theo `AGENTS.md` và mã nguồn tại `ComarkMarkdownRenderer.tsx:223-467` cùng `StemMarkdownRenderer.tsx:754-953`, mọi nâng cấp renderer và khối MDC mới bắt buộc giữ nguyên các lớp phòng thủ sau:

1. **Chặn thẻ nguy hiểm (`BLOCKED_COMARK_HTML_TAGS`, dòng 223-251).** Giữ nguyên danh sách chặn 27 thẻ (`script`, `iframe`, `object`, `embed`, `form`, `button`, `select`, `textarea`, `style`, `svg`, `mathml`, `dialog`, v.v.) và quy tắc chỉ cho phép `<input type="checkbox" disabled>` (dòng 330-341, 442-444).
2. **Chặn dynamic `:prop` và `v-bind:` (dòng 356-362).** Sanitizer xóa bỏ mọi thuộc tính bắt đầu bằng `:`, `v-bind:` hoặc có khóa `$`. **Hệ quả thiết kế quan trọng:** mọi khối MDC mới tuyệt đối không được dùng cú pháp `:items="[...]"` hay `:steps="..."`. Thay vào đó, dữ liệu phẳng dùng thuộc tính chuỗi thường (`title="..."`, `model="fx-580VN X"`), còn dữ liệu lồng nhau dùng cấu trúc thẻ con MDC (`::method-compare` bọc các thẻ con `::method-tab`) hoặc khối fence JSON có kiểm tra bằng Effect `Schema`.
3. **Chặn sự kiện và thuộc tính tiêm mã (dòng 253-266, 363-372).** Giữ nguyên cơ chế chặn `on*`, `@*`, `v-on:*`, `*html`, `ping`, `style`, `srcdoc`, `formaction`, `action`, `xlinkhref`, `children`, `srcset`.
4. **Chặn chiếm quyền viewport và DOM clobbering (dòng 268-305).** Giữ nguyên bộ lọc class `fixed`/`sticky` (`VIEWPORT_HIJACK_CLASS_TOKEN_REGEX`) và danh sách `DOM_CLOBBERING_IDS` (`__proto__`, `constructor`, `location`, `document`, `window`, `cookie`, v.v.).
5. **Kiểm soát URL chống XSS và SSRF (`sanitizeStemMarkdownUrl`, `StemMarkdownRenderer.tsx:754-953`).** Giữ nguyên giải mã entity 6 vòng, xóa ký tự điều khiển ASCII, chặn `javascript:`, `vbscript:`, `file:`, `blob:`, giới hạn `data:image/(png|jpeg|jpg|webp|gif);base64,...` chỉ cho ảnh, ép `https:` hoặc đường dẫn nội bộ `/...` (cấm `//` và `/\`), chặn thông tin đăng nhập trong URL và chặn toàn bộ dải IPv4/IPv6 loopback, private, link-local, metadata (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`, `::1`, `fe80::/10`, `fc00::/7`, IPv4-mapped IPv6).
6. **Allowlist cho thẻ MDC tùy biến (Bổ sung bắt buộc P0).** Khi đăng ký các thẻ MDC sư phạm vào `SHARED_COMARK_COMPONENTS`, phải duy trì một tập `ALLOWED_MDC_COMPONENT_TAGS` cố định và một bộ chuẩn hóa thuộc tính (Schema Effect) cho từng loại khối. Không truyền `{...rawProps}` trực tiếp xuống thẻ DOM bên trong component MDC.

### 3.3. Nâng cấp Syntax Highlighting cho Tin học 10-12 (P0)

Chương trình Tin học THPT (GDPT 2018) yêu cầu hiển thị rõ ràng mã nguồn `python` (lớp 10, 11, 12 CS), `cpp` (ôn HSG và định hướng CS nâng cao), `sql` (lớp 11-12 ICT), `html` và `css` (lớp 12 ICT), `javascript`/`json` và mã giả `pseudocode`.

- **Giải pháp đề xuất (P0).** Nâng cấp `makeComarkPreComponent` (`ComarkMarkdownRenderer.tsx:615-638`) dùng `shiki/core` với bộ ngôn ngữ chọn lọc (`python`, `cpp`, `sql`, `html`, `css`, `json`, `bash`) và cơ chế tải lười (lazy chunk) chỉ nạp khi bài học chứa khối mã, hoặc tận dụng `@lezer/highlight` (đã có trong `pnpm-workspace.yaml:22`) cho bộ tô màu nhẹ không cần WebAssembly.
- **Tính năng đi kèm khối mã:**
  - Thanh tiêu đề hiển thị nhãn ngôn ngữ (`Python 3`, `C++17`, `SQL`), tên tệp tùy chọn (qua meta fence `` ```python title="dijkstra.py" {4,7-9} ``) và nút sao chép mã có phản hồi `aria-live`.
  - Số dòng bên trái (không bị dính khi bôi đen copy mã) và tô sáng các dòng quan trọng `{4,7-9}` để giáo viên chỉ rõ dòng điều kiện dừng hay công thức quy hoạch động.
  - Tự động đổi bảng màu theo theme sáng/tối dựa trên biến CSS trong `packages/tailwind/src/theme.css`.

### 3.4. Đề xuất bộ khối MDC sư phạm cần đăng ký trong `ComarkMarkdownRenderer`

Mọi ví dụ cú pháp dưới đây đều tránh hoàn toàn tiền tố `:` trên thuộc tính để tương thích 100% với bộ lọc bảo mật tại `ComarkMarkdownRenderer.tsx:356-362`.

#### 1. `::spoiler` (Khối ẩn hiện gợi ý và lời giải phân tầng, Ưu tiên P0)

Dùng để học sinh tự suy nghĩ trước khi mở từng mức gợi ý thay vì nhìn thấy ngay đáp án. Tích hợp vào sự kiện telemetry để biết học sinh cần mở bao nhiêu gợi ý.

```markdown
::spoiler{title="Gợi ý bước 1: Đưa về bất phương trình tích" tier="hint-1"}
Chuyển vế và đặt nhân tử chung $x - 1$:
$$(x - 1)(x^2 - 4x + 3) \le 0$$
::
```

#### 2. `::method-compare` và `::method-tab` (So sánh đa phương pháp cho bài khó, Ưu tiên P0)

Chuyển hóa mô hình "Đa phương pháp" của Ahademy thành khối trình bày trực tiếp trong bài giảng Markdown (dùng `UiTabs` của `@ahademy/ui` để hỗ trợ điều hướng phím mũi tên).

```markdown
::method-compare{title="Tìm m để hàm bậc ba có 2 cực trị trái dấu"}
  ::method-tab{label="Cách 1: Chuẩn tự luận" badge="Tối ưu trình bày" when="Đề hỏi chứng minh hoặc câu Đúng/Sai nhiều ý"}
  Tính $y' = 3x^2 - 6mx + 3(m^2 - 1) = 0$. Điều kiện có 2 cực trị trái dấu là $a \cdot c < 0 \Leftrightarrow m^2 - 1 < 0$.
  ::
  ::method-tab{label="Cách 2: Ghép trục / Sơ đồ V" badge="Giải nhanh 30s" when="Đề hỏi số cực trị của hàm hợp f(u(x))"}
  Lập bảng biến thiên của $u(x)$, sau đó chèn các điểm cực trị của $f(t)$ vào từng khoảng đơn điệu của $u$.
  ::
  ::method-tab{label="Cách 3: Kiểm chứng Casio" badge="Kiểm tra ngược" when="Trắc nghiệm 4 phương án có giá trị m cụ thể"}
  Thử giá trị biên $m = 0,5$ và $m = 1,5$ vào chức năng giải phương trình bậc hai của $y' = 0$.
  ::
::
```

#### 3. `::step-walkthrough` và `::step` (Lộ trình giải từng bước có kiểm soát nhịp độ, Ưu tiên P0)

Tránh hiện cả trang biến đổi dài gây ngợp. Học sinh nhấn "Hiện bước tiếp theo" hoặc chuyển chế độ "Xem toàn bộ".

```markdown
::step-walkthrough{title="Khảo sát sự biến thiên của y = (2x - 1)/(x + 1)" mode="progressive"}
  ::step{n="1" label="Tìm tập xác định và tiệm cận"}
  Tập xác định $D = \mathbb{R} \setminus \{-1\}$. Tiệm cận đứng $x = -1$, tiệm cận ngang $y = 2$.
  ::
  ::step{n="2" label="Tính đạo hàm và xét dấu"}
  $$y' = \frac{3}{(x + 1)^2} > 0, \quad \forall x \in D$$
  Hàm số đồng biến trên từng khoảng $(-\infty; -1)$ và $(-1; +\infty)$.
  ::
::
```

#### 4. `::trap-alert` (Cảnh báo bẫy đề thi chuyên biệt, Ưu tiên P0)

Khác với `> [!WARNING]` chung chung, `::trap-alert` gắn siêu dữ liệu phần thi THPT (`part1_mcq`, `part2_tf`, `part3_short`) và cấu trúc 3 phần rõ ràng: Lỗi hay mắc, Nguyên nhân bản chất, Cách tránh bẫy.

```markdown
::trap-alert{examPart="part2_tf" severity="high" title="Tuyệt đối không dùng dấu hợp U cho khoảng đồng biến"}
**Lỗi hay mắc:** Kết luận hàm $y = \frac{2x-1}{x+1}$ đồng biến trên $(-\infty; -1) \cup (-1; +\infty)$.

**Vì sao sai:** Lấy $x_1 = -2 < x_2 = 0$ nhưng $y(-2) = 5 > y(0) = -1$, vi phạm định nghĩa hàm đồng biến.

**Cách viết đúng:** Đồng biến trên từng khoảng $(-\infty; -1)$ và $(-1; +\infty)$, hoặc dùng chữ "và".
::
```

#### 5. `::exam-question-ref` (Nhúng câu hỏi đề thi THPT / ĐGNL thật, Ưu tiên P0)

Cho phép nhúng câu hỏi chuẩn từ ngân hàng đề thi vào ngay sau phần lý thuyết của dạng con. Học sinh có thể làm thử trực tiếp tại chỗ hoặc mở toàn bộ đề trong `ExamSimulator`.

```markdown
::exam-question-ref{questionId="thpt-2025-math-101-q19" source="Đề chính thức THPT 2025" code="Mã 101" part="part3_short" bloom="VD" label="Luyện ngay câu đề thật tương ứng"}
::
```

#### 6. `::casio-steps` (Hướng dẫn thao tác máy tính Casio fx-580VN X và fx-880BTG, Ưu tiên P1)

Tự động render các thẻ phím bấm `<kbd>` chuẩn hóa (ví dụ `[MENU]`, `[8]`, `[SHIFT]`, `[CALC]`), hỗ trợ chuyển đổi tab giữa 2 dòng máy phổ biến nhất của học sinh Việt Nam là `fx-580VN X` và `fx-880BTG`, kèm cảnh báo chống Casio.

```markdown
::casio-steps{model="fx-580VN X" altModel="fx-880BTG" purpose="Tìm GTLN và GTNN của hàm số trên đoạn [0; 3]"}
- **fx-580VN X:** `MENU` -> `8` (Table) -> nhập `f(x)` -> `Start = 0`, `End = 3`, `Step = 3/29`.
- **fx-880BTG:** `HOME` -> `Table` -> `TOOLS` -> `Table Range` -> `Start = 0`, `End = 3`, `Step = 0.1`.
- **Giới hạn cần nhớ:** Nếu cực trị nằm tại số vô tỉ như $\sqrt{2}$, bước nhảy bảng chỉ cho giá trị gần đúng, cần kiểm tra lại bằng đạo hàm.
::
```

#### 7. `::prerequisite-chip` (Thẻ cầu nối kiến thức nền, Ưu tiên P1)

Hiển thị dạng chip nội dòng hoặc thanh đầu mục. Khi bấm vào sẽ mở `Popover` (tuân thủ `border-2 border-border bg-popover text-popover-foreground elevate` trong `AGENTS.md`) tóm tắt công thức nền và có liên kết mở bài học gốc.

```markdown
::prerequisite-chip{conceptId="math-10-quadratic-sign" label="Cần nhớ: Định lí dấu tam thức bậc hai (Toán 10)" summary="Khi Δ > 0, tam thức ax² + bx + c trái dấu với a trong khoảng hai nghiệm và cùng dấu với a ngoài khoảng hai nghiệm."}
::
```

#### 8. Khối MDC bổ trợ cho Tin học và đa bộ SGK (Ưu tiên P1-P2)

- `::code-compare{title="Cài đặt thuật toán Dijkstra"}` chứa các thẻ con `::code-tab{lang="python"}` và `::code-tab{lang="cpp"}` (P1, phục vụ Tin học 11-12).
- `::sgk-note{kntt="Bài 1, Chương I" ctst="Bài 2, Chương I" cd="Bài 1, Chương I"}` ghi chú khác biệt ký hiệu hoặc thuật ngữ giữa 3 bộ SGK (P2).

## 4. Kiểm toán 5 khối STEM Fence và 4 InteractiveLabBlock hiện có

### 4.1. Kiểm toán 5 khối STEM Fence (`packages/domain/src/stem-blocks.ts` và `StemMarkdownRenderer.tsx`)

1. **`math-2d` (`stem-blocks.ts:32-52`, `StemMarkdownRenderer.tsx:1870-2371`).**
   - *Hiện có:* Vẽ hàm hiện $y = f(x)$ với 8 hàm cơ bản (`sin`, `cos`, `tan`, `sqrt`, `abs`, `ln`, `log`, `exp`, dòng 1122-1132), tự cắt đoạn tại tiệm cận đứng (`isDiscontinuous`, dòng 1825), vẽ vectơ 2D (`tail`, `tip`), kéo pan bằng chuột/tay, phóng to/thu nhỏ/tự căn viewport.
   - *Thiếu và lỗi:*
     - Không hỗ trợ đường cong ẩn (đường tròn, elip, hypebol, parabol nằm ngang của Toán 10), đường thẳng đứng $x = c$, đường cong tham số $(x(t), y(t))$.
     - Không tô được miền nghiệm hệ bất phương trình bậc nhất hai ẩn (Toán 10) và diện tích hình phẳng tích phân $\int_a^b |f(x)-g(x)|\,dx$ (Toán 12).
     - Không hỗ trợ đường tiệm cận nét đứt (`asymptotes`), hàm phân mảnh có chấm tròn đặc/rỗng (`points`), đường tiếp tuyến hay thanh trượt tham số $m$ tương tác ngay trên đồ thị.
     - Lỗi hiển thị nhãn: dòng 1995 và 2351 in nguyên chuỗi `fn.labelLatex` và `vec.labelLatex` ra văn bản thô không qua bộ render LaTeX (ví dụ `\vec{u}` bị hiển thị đúng 6 ký tự `\vec{u}` trong SVG).
     - Lỗi toán học tại dòng 1321 (`base ** exponent`): hàm căn bậc lẻ như `x^(1/3)` với $x < 0$ trả về `NaN` trong JavaScript, mất toàn bộ nhánh âm của đồ thị. Thiếu `cot`, `arcsin`, `arccos`, `arctan`, `cbrt`, `log_a`.
   - *Đường nâng cấp (P0):* Mở rộng `Math2DBlockSpec` v2 thêm `implicitCurves`, `inequalities` (tô miền nửa mặt phẳng), `shadedRegions` (giữa hai hàm trên `[a, b]`), `asymptotes` (đứng/ngang/xiên nét đứt), `points` (`filled` hoặc `hollow`), `parameters` (slider thay đổi `m` trực tiếp) và render nhãn bằng bộ toán học thật (qua `<foreignObject>` an toàn hoặc chuyển sang tầng chú thích HTML).

2. **`math-3d` (`stem-blocks.ts:54-86`, `math-3d-projector.ts:26-87`, `StemMarkdownRenderer.tsx:2411-2496`).**
   - *Hiện có:* 4 preset (`pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`, `axes_oxyz`), chiếu trục đo ra SVG cố định, vẽ lưới wireframe bề mặt $z = f(x, y)$ trên miền cứng $[-1.8, 1.8]^2$ (dòng 1414-1416).
   - *Lỗi nghiêm trọng phát hiện trong mã nguồn:* Tại `StemMarkdownRenderer.tsx:2383` và `2443-2450`, nút `"Xoay 3D"` chỉ đảo state `interactive3D` và đổi thuộc tính `data-mode`, nhưng không hề gắn sự kiện kéo chuột/cảm ứng thay đổi `cameraAzimuthDeg`/`cameraElevationDeg`, còn phép chiếu `projectMath3DToSvg(spec)` bị cache tĩnh theo chuỗi `code` (dòng 2412-2415). Người dùng nhấn `"Xoay 3D"` nhưng khối hình không thể xoay.
   - *Thiếu:* Không tô mặt phẳng hoặc thiết diện bán trong suốt (`faces`), không có ký hiệu góc vuông trong không gian, không có góc nhị diện, không vẽ được mặt cầu/hình nón/hình trụ (Toán 11-12), không có mũi tên vectơ 3D cho tọa độ Oxyz, và `vertex.labelLatex` (dòng 2489) in chuỗi thô.
   - *Đường nâng cấp (P0):* Gắn state góc quay `(azimuth, elevation)` và sự kiện kéo trực tiếp khi bật chế độ tương tác, thêm trường `faces` (đa giác thiết diện có độ mờ), `rightAngles` (3 đỉnh tạo góc vuông), `vectors3D`, `solids` (`sphere`, `cylinder`, `cone`) và chế độ tự động cập nhật nét liền/nét đứt (`auto`) theo chiều sâu khi xoay.

3. **`chem-2d` (`stem-blocks.ts:88-93`, `chem-2d-layout.ts:1-1284`, `StemMarkdownRenderer.tsx:2502-2661`).**
   - *Hiện có:* Tra cứu ~60 công thức phổ thông (`KNOWN_CHEM_FORMULAS`, dòng 69-210), nhận diện dãy đồng đẳng đơn giản (dòng 297-373), chuyển đổi công thức thu gọn cơ bản (dòng 375-469), phân tích SMILES vòng đơn và tô màu nguyên tố.
   - *Lỗi học thuật và giới hạn kỹ thuật:*
     - **Danh pháp lỗi thời trước GDPT 2018:** `KNOWN_CHEM_FORMULAS` (`chem-2d-layout.ts:72-208`) vẫn dùng tên tiếng Việt cũ (`Axit axetic`, `Etilen`, `Benzen`, `Anilin`, `Glixerol`, `Hiđro`, `Oxi`, `Nitơ`, `Clo`). Theo GDPT 2018, toàn bộ 3 bộ SGK Hóa 10-12 đã chuyển sang danh pháp IUPAC tiếng Anh (`Acetic acid` / `Ethanoic acid`, `Ethene`, `Benzene`, `Aniline`, `Glycerol`, `Hydrogen`, `Oxygen`, `Nitrogen`, `Chlorine`).
     - **Mất đồng phân hình học và lập thể:** Bộ parse SMILES bỏ qua `/` và `\` (`cis`/`trans`, dòng 764-766) và xóa bỏ `@`/`@@` (dòng 612). Không vẽ được liên kết nêm (wedge/dash) cho cấu trúc hình học phân tử Hóa 10 và cấu tạo vòng Haworth của glucozơ/fructozơ/saccarozơ Hóa 12.
     - **Chỉ bố trí được 1 vòng chính:** `findPrimaryRingCycle` (dòng 809-868) chỉ đặt tọa độ cho duy nhất 1 vòng; các phân tử đa vòng (naphthalen, đisaccarit, polisaccarit) bị chồng đè nguyên tử.
     - Không hiển thị cặp electron tự do (công thức Lewis Hóa 10) và chỉ vẽ được 1 phân tử đơn lẻ.
   - *Đường nâng cấp (P1):* Chuẩn hóa toàn bộ bảng `KNOWN_CHEM_FORMULAS` sang danh pháp IUPAC GDPT 2018, hỗ trợ đa vòng/vòng ngưng tụ và hình chiếu Haworth, bổ sung `cis`/`trans`, chấm cặp electron Lewis (`showLonePairs`) và tùy chọn đánh số mạch chính carbon (`atomNumbers`) để dạy gọi tên IUPAC.

4. **`bio-diagram` (`stem-blocks.ts:95-114`, `StemMarkdownRenderer.tsx:2663-2782`).**
   - **Hiện có.** Schema khai báo 4 `diagramKind`: `pedigree`, `dna_strand`, `punnett_square`, `pathway`.
   - **Lỗi nghiêm trọng phát hiện trong mã nguồn.**
     - Tại `StemMarkdownRenderer.tsx:2673-2770`, chỉ có nhánh `pathway` và nhánh `else` (vẽ hình vuông/tròn của `pedigree`). Cả `dna_strand` và `punnett_square` đều rơi vào nhánh vẽ ô vuông/tròn phả hệ; `sequenceTemplate` chỉ được in thành 1 thẻ `<p>` chữ thường bên dưới (dòng 2771-2779).
     - Ngay cả `pedigree` cũng **thiếu toàn bộ đường nối hôn nhân và đường nối thế hệ bố mẹ đến con cái** (dòng 2731-2769 chỉ vẽ các ô vuông/tròn nằm rời rạc theo `cx = 50 + index * 70`). Khung `viewBox="0 0 320 120"` (dòng 2672) cố định cũng làm cắt tràn hình khi vượt quá 4 nút phả hệ hoặc quá 4 bước chuyển hóa tuyến tính.
   - **Đường nâng cấp (P0).** Bổ sung mảng `relationships` (`marriages`, `parentChild`, `twins`) cho `pedigree` và tự tính `viewBox` động theo số nút; xây renderer thật cho `punnett_square` (lưới 2x2 và 4x4 hiển thị giao tử, kiểu gen, kiểu hình và tỷ lệ rút gọn); xây renderer thật cho `dna_strand` (hai mạch 5'-3' và 3'-5' nối liên kết hiđrô A=T/A=U, G≡C, đánh dấu codon mRNA và amino acid); mở rộng `pathway` hỗ trợ vòng chu trình (Krebs, Calvin) và rẽ nhánh có chú thích enzyme/ATP.

5. **`cs-graph` (`stem-blocks.ts:116-135`, `StemMarkdownRenderer.tsx:2784-2878`).**
   - *Hiện có:* Đồ thị tĩnh có hướng/vô hướng, trọng số cạnh, tự xếp vòng tròn nếu thiếu tọa độ (`stem-blocks.ts:628-632`).
   - *Thiếu:* Không có trạng thái tô màu đỉnh/cạnh theo bước chạy thuật toán (`BFS`, `DFS`, `Dijkstra`, `Prim`, `Kruskal`), cạnh ngược chiều $u \to v$ và $v \to u$ vẽ đè lên cùng 1 đường thẳng, không hỗ trợ khuyên tự nối, không có layout cây nhị phân tự động (`layout: "tree" | "dag" | "circle" | "manual"`), và nhãn đỉnh lệch tâm khi dài hơn 1 ký tự (`x={node.x - 5}`, dòng 2867).
   - *Đường nâng cấp (P1):* Thêm `layout`, `nodeStates` (`default`, `active`, `visited`, `source`, `target`), `edgeStates` (`default`, `relaxing`, `inPath`), vẽ cạnh cong khi có cặp cạnh đối chiều và hỗ trợ nhiều khung bước (`steps`) để học sinh bấm tua từng bước duyệt đồ thị.

### 4.2. Kiểm toán 4 `InteractiveLabBlock` (`packages/domain/src/interactive-lab.ts` và `apps/web/src/InteractiveLabDrill.tsx`)

| Loại Lab hiện có | Năng lực hiện tại | Đánh giá cho chương trình THPT | Hướng xử lý |
| --- | --- | --- | --- |
| `BarModelManipulative` | Chia tổng thành các đoạn thẳng bằng nhau (`InteractiveLabDrill.tsx:55-151`). | Phù hợp Tiểu học (Toán tổng tỉ/hiệu tỉ). Ít ứng dụng ở THPT. | Giữ nguyên cho Tiểu học/THCS. |
| `BalanceScaleManipulative` | Cân hai đĩa tuyến tính với 1 bước nhảy cố định (`InteractiveLabDrill.tsx:153-386`). | Phù hợp Tiểu học/THCS (phương trình bậc nhất, cân bằng đơn giản). | Giữ nguyên cho Tiểu học/THCS. |
| `ParameterSandboxManipulative` | 1 thanh trượt duy nhất tính tuyến tính cứng `paramValue * lab.multiplier` và vẽ 1 thanh bar 1D (`InteractiveLabDrill.tsx:401-477`). | Quá hạn chế cho THPT. Không mô phỏng được công thức phi tuyến ($T = 2\pi\sqrt{l/g}$, $pV = nRT$, $y = ax^3 + bx + c$, dịch chuyển cân bằng $K_c$) hay hệ nhiều tham số. | **P0:** Thay/mở rộng bằng `MultiParamFunctionLab` hỗ trợ 1-3 thanh trượt, biểu thức tổng quát dùng chung parser toán của `math-2d` và đầu ra dạng đồ thị 2D hoặc đồng hồ đo vật lí. |
| `LogicTileSorterManipulative` | Phân loại thẻ vào nhóm bằng drag-and-drop hoặc nút bấm (`InteractiveLabDrill.tsx:522-631`). | Dùng tốt cho THPT (phân loại nhóm chức hữu cơ, loại đột biến, độ phức tạp thuật toán, dấu hiệu chọn phương pháp giải). Nhưng drag HTML5 không hoạt động trên cảm ứng iOS và thiếu giải thích riêng từng thẻ khi sai. | **P1:** Thêm phản hồi giải thích cấp từng thẻ (`wrongHintMarkdown`), hỗ trợ chế độ sắp xếp thứ tự các bước giải (`StepOrderingLab`) và ghép cặp 1-1. |

### 4.3. Danh sách khối STEM Fence mới cần xây dựng cho THPT (Phân mức P0 / P1 / P2)

#### Nhóm P0 (Bắt buộc cho các môn lõi THPT Toán, Vật lí, Hóa học, Sinh học, Tin học)

1. **`variation-table` (Bảng biến thiên và Bảng xét dấu Toán 10-12).** Khối quan trọng bậc nhất của Toán THPT Việt Nam. Hỗ trợ nhiều hàng (`x`, `y'`, `y`, hoặc `x`, `f(x)`), ký hiệu không xác định hai vạch dọc `||`, cực trị, mũi tên tăng/giảm chéo, đường cắt tương giao $y = m$ và cuộn ngang mượt có cột nhãn cố định trên màn hình điện thoại.

````markdown
```variation-table
{
  "_tag": "variation-table",
  "columns": ["-\\infty", "-1", "1", "+\\infty"],
  "rows": [
    { "label": "y'", "kind": "sign", "cells": ["+", "0", "-", "0", "+"] },
    {
      "label": "y",
      "kind": "variation",
      "nodes": [
        { "col": 0, "pos": "bottom", "latex": "-\\infty" },
        { "col": 1, "pos": "top", "latex": "3", "tag": "CĐ" },
        { "col": 2, "pos": "bottom", "latex": "-1", "tag": "CT" },
        { "col": 3, "pos": "top", "latex": "+\\infty" }
      ]
    }
  ],
  "horizontalCut": { "latex": "y = m", "level": 0.45 }
}
```
````

2. **`physics-diagram` (Sơ đồ Vật lí 10-12).** Hỗ trợ 5 chế độ `kind`: `fbd` (giản đồ lực trên mặt phẳng nghiêng/ròng rọc), `circuit` (mạch điện DC/AC với điện trở, tụ điện, cuộn cảm, nguồn điện, ampe kế, vôn kế theo ký hiệu chuẩn IEC), `optics` (thấu kính hội tụ/phân kì, đường truyền tia sáng), `phasor` (giản đồ vectơ Fresnel cho dao động điều hòa và dòng xoay chiều) và `thermo_cycle` (đồ thị chu trình đẳng nhiệt/đẳng áp/đẳng tích trong hệ tọa độ $p-V$, $V-T$, $p-T$ của chương trình Vật lí 12 mới).

````markdown
```physics-diagram
{
  "_tag": "physics-diagram",
  "kind": "fbd",
  "inclineDeg": 30,
  "bodyLabel": "m",
  "forces": [
    { "id": "P", "labelLatex": "\\vec{P}", "angleDeg": -90, "length": 1.0 },
    { "id": "N", "labelLatex": "\\vec{N}", "angleDeg": 60, "length": 0.86 },
    { "id": "fms", "labelLatex": "\\vec{F}_{ms}", "angleDeg": 30, "length": 0.4 }
  ]
}
```
````

3. **`chem-reaction` (Phương trình, Bảng ICE cân bằng, Giản đồ Enthalpy và Pin điện hóa Hóa 10-12).** Hỗ trợ 4 chế độ `kind`: `equation` (có điều kiện trên/dưới mũi tên, gắn số oxi hóa và cung trao đổi electron cho phản ứng oxi hóa - khử), `ice_table` (bảng Ban đầu / Phản ứng / Cân bằng cho Hóa 11), `energy_profile` (giản đồ biến thiên enthalpy $\Delta_r H^\circ_{298}$ tỏa nhiệt/thu nhiệt và năng lượng hoạt hóa $E_a$ cho Hóa 10) và `electro_cell` (sơ đồ pin Galvani có cầu muối, cực âm/dương, chiều dòng electron cho Hóa 12).

````markdown
```chem-reaction
{
  "_tag": "chem-reaction",
  "kind": "ice_table",
  "equation": "\\ce{N2(g) + 3H2(g) <=> 2NH3(g)}",
  "species": ["\\ce{N2}", "\\ce{H2}", "\\ce{NH3}"],
  "initial": ["1,0", "3,0", "0"],
  "change": ["-x", "-3x", "+2x"],
  "equilibrium": ["1,0 - x", "3,0 - 3x", "2x"],
  "unit": "mol/L"
}
```
````

4. **`stat-chart` (Biểu đồ thống kê và Cây xác suất Toán 10-12).** Chương trình GDPT 2018 tăng mạnh tỷ trọng Thống kê mẫu số liệu ghép nhóm và Xác suất có điều kiện (công thức Bayes Toán 12). Hỗ trợ 3 chế độ: `histogram` (tần số/tần suất ghép nhóm kèm đường đánh dấu $Q_1, M_e, Q_3$), `boxplot` (biểu đồ hộp phát hiện giá trị ngoại lệ) và `prob_tree` (sơ đồ cây xác suất nhiều tầng tự tính tích nhánh $P(A \cap B)$).

````markdown
```stat-chart
{
  "_tag": "stat-chart",
  "kind": "prob_tree",
  "rootLabel": "Mẫu thử",
  "branches": [
    {
      "label": "Máy I",
      "probLatex": "0,6",
      "children": [
        { "label": "Đạt", "probLatex": "0,95", "leafResult": "0,57" },
        { "label": "Lỗi", "probLatex": "0,05", "leafResult": "0,03" }
      ]
    },
    {
      "label": "Máy II",
      "probLatex": "0,4",
      "children": [
        { "label": "Đạt", "probLatex": "0,90", "leafResult": "0,36" },
        { "label": "Lỗi", "probLatex": "0,10", "leafResult": "0,04" }
      ]
    }
  ]
}
```
````

5. **`algo-trace` và `er-diagram` (Tin học 10-12 nhánh CS và ICT).** `algo-trace` mô phỏng từng bước chạy của mảng, bảng quy hoạch động 2 chiều, ngăn xếp/hàng đợi và vị trí con trỏ `l`, `r`, `mid` (học sinh bấm Bước trước / Bước sau). `er-diagram` vẽ lược đồ quan hệ CSDL (bảng, khóa chính `PK`, khóa ngoại `FK`, quan hệ 1-n) cho nhánh Tin học ứng dụng ICT lớp 11-12.

````markdown
```algo-trace
{
  "_tag": "algo-trace",
  "kind": "array_1d",
  "title": "Tìm kiếm nhị phân x = 14",
  "values": [2, 5, 8, 12, 14, 19, 25],
  "steps": [
    { "pointers": { "l": 0, "mid": 3, "r": 6 }, "highlight": [3], "note": "a[3] = 12 < 14, dịch l = mid + 1 = 4." },
    { "pointers": { "l": 4, "mid": 5, "r": 6 }, "highlight": [5], "note": "a[5] = 19 > 14, dịch r = mid - 1 = 4." },
    { "pointers": { "l": 4, "mid": 4, "r": 4 }, "highlight": [4], "note": "Tìm thấy a[4] = 14 tại chỉ số 4." }
  ]
}
```
````

#### Nhóm P1 (Chuyên sâu cho độ rõ trực quan từng chuyên đề)

6. **`number-line` (Trục số xét dấu và phép toán tập hợp Toán 10-11).** Vẽ trục số thực, đánh dấu chấm tròn đặc `[` / rỗng `(`, gạch chéo phần loại bỏ, hiển thị song song 2 trục giao/hợp/hiệu khoảng đoạn.
7. **`trig-circle` (Đường tròn lượng giác Toán 11 và Vòng tròn pha dao động Vật lí 11).** Hiển thị cung góc đặc biệt, điểm ngọn trên đường tròn đơn vị, hình chiếu lên trục $\sin$/$\cos$ hoặc trục li độ $Ox$ kèm chiều quay ngược chiều kim đồng hồ.
8. **`chem-orbital` (Ô lượng tử và cấu hình electron Hóa 10).** Vẽ dãy ô vuông theo phân lớp `1s`, `2s`, `2p`, `3d`, mũi tên spin lên/xuống theo quy tắc Hund và nguyên lí Pauli.
9. **`truth-table` (Bảng chân trị mệnh đề Toán 10 và cổng logic Tin học 10).** Bảng tự định dạng màu giá trị `Đ`/`S` hoặc `1`/`0`, kèm sơ đồ cổng logic `AND`/`OR`/`NOT`/`XOR` khi cần.

#### Nhóm P2 (Mở rộng cho các môn THPT khác và trực quan nâng cao)

10. **`timeline`.** Dòng thời gian cho Lịch sử, tiến hóa Sinh học 12 và lịch sử các phát minh khoa học.
11. **`geo-chart`.** Biểu đồ cột chồng, miền, tròn, kết hợp cột và đường cho Địa lí và Giáo dục Kinh tế - Pháp luật.
12. **`wave-sim`.** Mô phỏng tĩnh/tương tác giao thoa sóng cơ, sóng dừng trên dây và vân giao thoa khe Young (Vật lí 11).

## 5. Kiểm toán trải nghiệm soạn thảo của `StemMarkdownEditor.tsx` và khoảng trống tại `AdminLessonBuilder.tsx`

### 5.1. Nguyên nhân `AdminLessonBuilder.tsx` chưa sử dụng `StemMarkdownEditor.tsx`

Qua đối chiếu toàn bộ kho mã nguồn, `StemMarkdownEditor` (`packages/ui/src/stem/StemMarkdownEditor.tsx:705-1599`) hiện chỉ được gắn tại duy nhất một nơi: `packages/ui/src/study-studio/MindMapInspector.tsx:495`. Trong khi đó, cả `apps/web/src/AdminLessonBuilder.tsx` lẫn trình sửa bài ứng dụng `apps/web/src/domains/curriculum/RealWorldApplicationsView.tsx:1203` đều dùng thẻ `<Textarea>` và `<Input>` thuần. Có 4 nguyên nhân kỹ thuật trực tiếp:

1. **Thiết kế ban đầu hướng về ghi chú cá nhân cho học sinh, không hướng về biên soạn bài học dài.** Placeholder mặc định (`StemMarkdownEditor.tsx:106`) ghi `"Viết ghi chú Markdown..."`, thanh công cụ chỉ có 7 nút chèn toán sơ bản (`stem-live-preview.ts:1494-1674`) và không có bất kỳ nút chèn cấu trúc bài viết nào (tiêu đề, bảng, callout, khối MDC, khối hình ảnh).
2. **Chi phí khởi tạo nặng khi gắn nhiều ô trên cùng một form.** `AdminLessonBuilder.tsx` hiển thị đồng thời 7 vùng nhập Markdown/LaTeX (dòng 894, 931, 967, 987, 1094, 1303, 1350/1374). Mỗi `StemMarkdownEditor` khởi tạo một phiên bản CodeMirror 6 với đầy đủ bộ parser GFM, live-preview decoration và keymap (`StemMarkdownEditor.tsx:911-997`), đồng thời hủy và tạo mới toàn bộ `EditorView` mỗi khi `docId` đổi (dòng 999-1023). Gắn đồng loạt nhiều editor sẽ làm nặng DOM và rối quản lý focus.
3. **Form `AdminLessonBuilder.tsx` mới dừng ở mức dựng khung CRUD cơ bản.**
   - Khi nhấn `"+ Thêm Cách giải"` (`AdminLessonBuilder.tsx:341-363`), hệ thống sao chép cứng `draftPack.backwardTree` và `draftPack.forwardExecution` và không có ô giao diện để sửa `whenToUse`, `comparisonNote`, các bước `forwardExecution.steps` hay `backwardTree` của từng cách giải.
   - Khi tạo bài tập loại `multiple_choice` hoặc `true_false_cluster` (`AdminLessonBuilder.tsx:419-458`), hàm tự sinh 4 đáp án giả (`validNumeric + 1, +2, +3`) và 4 mệnh đề mẫu cố định mà không có ô để Admin nhập nội dung thật cho 4 lựa chọn hoặc 4 mệnh đề.
   - Do thiếu giao diện sửa sâu, Admin buộc phải sửa trực tiếp ô JSON thô ở mục 3 (`AdminLessonBuilder.tsx:1427-1432`), nơi `StemMarkdownEditor` không giúp ích được.
4. **Danh mục khối hình trong `stem-math-catalog.ts` chưa đầy đủ ngay cả với 5 khối cũ.** Ở `packages/ui/src/stem/stem-math-catalog.ts:972-1011`, nhóm `visual_blocks` chỉ có 3 khối (`math-2d`, `math-3d`, `chem-2d`), bỏ sót cả `bio-diagram` và `cs-graph` dù hai khối này đã có trong `packages/domain/src/stem-blocks.ts`.

### 5.2. Các nâng cấp bắt buộc cho `StemMarkdownEditor` trong quy trình biên soạn Admin

1. **Slash command `/` chèn nhanh khối sư phạm và khối STEM (P0).** Giữ trigger `\` cho lệnh LaTeX trong công thức, bổ sung trigger `/` ở đầu dòng văn xuôi để mở menu tìm kiếm và chèn toàn bộ khối MDC (`::spoiler`, `::method-compare`, `::step-walkthrough`, `::trap-alert`, `::casio-steps`, `::exam-question-ref`, `::prerequisite-chip`) cùng toàn bộ khối STEM fence (5 khối cũ + 5 khối `P0` mới). Bổ sung từ khóa tìm kiếm tiếng Việt không dấu (`bangbienthien`, `dothi`, `baydethi`, `casio`, `phanung`, `machdien`).
2. **Xem trước chia đôi đồng bộ dùng `ComarkMarkdownRenderer` (P0).** Tận dụng gói `react-resizable-panels` đã cài sẵn trong `packages/ui/package.json:61` để dựng khung soạn thảo chia đôi (Trái: `StemMarkdownEditor` một phiên bản duy nhất cho mục đang chọn; Phải: `ComarkMarkdownRenderer` kèm nút chuyển nhanh kích thước `Desktop` / `Mobile 375px` và `Sáng` / `Tối`). Thay thế khung xem trước hiện chỉ hiển thị mỗi `eli5Block` tại `AdminLessonBuilder.tsx:1433-1450`.
3. **Chẩn đoán lỗi nội tuyến thời gian thực (Live Diagnostics, P0).** Tích hợp `@codemirror/lint` chạy hàm kiểm tra ngay khi Admin gõ:
   - Chạy `decodeStemBlockFence` cho từng khối STEM fence và báo chính xác dòng/trường JSON sai.
   - Kiểm tra dấu `$` hoặc `$$` chưa đóng, khối `::...` mở nhưng thiếu thẻ đóng `::`.
   - Quét URL ảnh/liên kết qua `sanitizeStemMarkdownUrl` để cảnh báo ngay nếu link bị bộ lọc xóa bỏ (ví dụ `http://` không phải `https://`, hoặc link ảnh từ miền bị chặn).
   - Quét lệnh LaTeX không hợp lệ (khi chuyển sang KaTeX, gọi parser ở chế độ kiểm tra cú pháp để gạch chân đỏ ngay công thức gõ sai).
4. **Thanh chỉnh sửa trực quan theo ngữ cảnh cho khối STEM (Visual Block Inspector, P1).** Mở rộng mẫu `stem-matrix-controls` đang làm rất tốt tại `StemMarkdownEditor.tsx:1340-1462`. Khi con trỏ nằm trong một khối `variation-table`, `math-2d`, `math-3d`, `physics-diagram` hoặc `bio-diagram`, hiện thanh nút `"Mở trình dựng trực quan"` để chỉnh bảng/tham số bằng form rồi tự ghi ngược JSON chuẩn vào vị trí khối trong CodeMirror.
5. **Dán ảnh và kéo thả tải ảnh trực tiếp lên R2 (P1).** Tái sử dụng hàm nén ảnh `compressDataUrlToWebp` đã có tại `apps/web/src/AdminExamBuilder.tsx:69-120`, tải tệp WebP lên R2 qua RPC upload có xác thực Admin rồi tự chèn `![Mô tả ảnh](https://cdn.../...)` tại vị trí con trỏ, tránh lưu chuỗi base64 dài làm phình dữ liệu `ConceptPack`.
6. **Chuyển đổi sạch giữa chế độ "Soạn từng trường cấu trúc" và "Soạn nguyên bài Markdown + Frontmatter" (P1).** Cho phép giáo viên giỏi Markdown viết hoặc dán cả chương/bài theo khuôn chuẩn, hệ thống tự tách thành cấu trúc `ConceptPack` (hoặc ngược lại xuất `ConceptPack` ra tệp `.md` để rà soát bằng Git/PR).

## 6. Bảng tổng hợp ưu tiên triển khai (Roadmap P0 / P1 / P2)

| Mức độ | Hạng mục kỹ thuật | Tệp đích chính | Tác động trực tiếp |
| --- | --- | --- | --- |
| P0 | Hợp nhất render bài học từ `StemMarkdownRenderer` sang `ComarkMarkdownRenderer` (`article` và `compact`), bổ sung component `img` an toàn | `ComarkMarkdownRenderer.tsx`, `ConceptReader.tsx`, `ExamSimulator.tsx` | Mở khóa tiêu đề, bảng, danh sách, callout, code block và MDC ngay trong màn hình học chính. |
| P0 | Chuyển bộ render toán sang `katex` (`trust: false`) + `mhchem` hoặc hoàn thiện vá toàn bộ lệnh THPT (`aligned`, `array`, `\xrightarrow`, `\cancel`, `\boxed`, `\emptyset`, `\Big\|`) | `StemMarkdownRenderer.tsx`, `stem-math-tokens.ts` | Không còn vỡ công thức Toán, Vật lí, Hóa học THPT khi dán từ đề thi và tài liệu chuẩn. |
| P0 | Đăng ký 5 khối MDC sư phạm cốt lõi (`::spoiler`, `::method-compare`, `::step-walkthrough`, `::trap-alert`, `::exam-question-ref`) kèm allowlist và Schema validate | `ComarkMarkdownRenderer.tsx`, `packages/domain/src/` | Cho phép trình bày bài học THPT có chiều sâu sư phạm mà vẫn giữ chặt bảo mật XSS. |
| P0 | Nâng cấp `math-2d` v2, sửa lỗi không xoay được của `math-3d`, sửa renderer thiếu của `bio-diagram` (`pedigree` có cạnh, `punnett_square`, `dna_strand`) | `stem-blocks.ts`, `StemMarkdownRenderer.tsx`, `math-3d-projector.ts` | Loại bỏ lỗi hỏng chức năng sẵn có và đáp ứng hình học/đồ thị/di truyền THPT. |
| P0 | Xây 5 khối fence mới: `variation-table`, `physics-diagram`, `chem-reaction`, `stat-chart`, `algo-trace` (kèm `er-diagram`) + syntax highlighting Python/C++/SQL/HTML/CSS | `stem-blocks.ts`, `ComarkMarkdownRenderer.tsx`, `packages/ui/src/stem/` | Phủ kín 5 môn STEM cốt lõi lớp 10-12 theo GDPT 2018. |
| P0 | Nâng cấp `ParameterSandboxManipulative` thành `MultiParamFunctionLab` đa tham số phi tuyến | `interactive-lab.ts`, `InteractiveLabDrill.tsx` | Đưa phòng thí nghiệm tương tác lên chuẩn THPT thay vì giới hạn hàm tuyến tính `k*x`. |
| P0 | Tích hợp `StemMarkdownEditor` vào `AdminLessonBuilder` dạng split-pane + slash command `/` + live diagnostics | `StemMarkdownEditor.tsx`, `AdminLessonBuilder.tsx`, `stem-math-catalog.ts` | Loại bỏ cảnh Admin phải sửa tay JSON thô và bắt lỗi cú pháp trước khi xuất bản. |
| P1 | Khối MDC `::casio-steps`, `::prerequisite-chip`, `::code-compare`; khối fence `number-line`, `trig-circle`, `chem-orbital`, `truth-table`; nâng cấp `chem-2d` theo danh pháp IUPAC GDPT 2018 và `cs-graph` v2 | `chem-2d-layout.ts`, `stem-blocks.ts`, `ComarkMarkdownRenderer.tsx` | Chuẩn hóa học thuật GDPT 2018 và tăng độ trực quan cho từng chuyên đề khó. |
| P1 | Trình dựng trực quan (Visual Block Inspector) cho fence JSON và dán/tải ảnh WebP lên R2 | `StemMarkdownEditor.tsx`, `AdminLessonBuilder.tsx` | Tăng tốc biên soạn bài học cho giáo viên không rành JSON. |
| P2 | Khối MDC `::sgk-note`; khối fence `timeline`, `geo-chart`, `wave-sim`; chế độ kéo thả sắp xếp bước `StepOrderingLab` | `stem-blocks.ts`, `interactive-lab.ts`, `ComarkMarkdownRenderer.tsx` | Mở rộng sang các môn THPT ngoài STEM và mô phỏng nâng cao. |
