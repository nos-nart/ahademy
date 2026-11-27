---
docId: master-markdown-blocks-and-gaps
title: Bản tổng hợp kiến trúc khối Markdown, nâng cấp bộ render và các lỗ hổng hệ thống THPT
status: brainstorming-synthesis
sources:
  - 93 topic specs across Grades 10, 11, 12 (Math, Physics, Chemistry, Biology, Informatics, and 6 extended THPT subjects)
  - _audit/01-markdown-renderer-and-latex-audit.md
  - _audit/02-missing-pedagogy-cms-and-ecosystem-gaps.md
---

# Bản tổng hợp khối Markdown cần hỗ trợ và các lỗ hổng hệ thống (THPT 10, 11, 12)

Tài liệu này gom gọn và khử trùng lặp toàn bộ phát hiện từ 10 worker (93 đặc tả chủ đề trên 11 môn THPT và 2 báo cáo kiểm toán mã nguồn). Thay vì xây hàng chục khối hiển thị rời rạc theo từng chương, kiến trúc dưới đây quy chuẩn lại thành 4 lớp dùng chung tối giản nhưng phủ đủ 100% nhu cầu sư phạm từ lớp 10 đến lớp 12.

---

## 1. Bức tranh gốc của bộ render hiện tại (Đã xác minh trong mã nguồn)

Kiểm toán trực tiếp tại `packages/ui/src/stem/` và `packages/domain/src/` cho thấy 4 nút thắt nền tảng cần xử lý trước khi viết hàng loạt bài học THPT:

1. **Phân mảnh hai bộ render Markdown (P0).** `ConceptReader`, `ExamSimulator`, `InteractiveLabDrill` và `AdminLessonBuilder` đang dùng `StemMarkdownRenderer.tsx` (chỉ hỗ trợ in đậm, in nghiêng, code nội dòng, ảnh, công thức và 5 khối STEM fence; không hỗ trợ heading, list, bảng GFM, blockquote, callout hay khối mã lập trình). Trong khi đó `ComarkMarkdownRenderer.tsx` đầy đủ tính năng lại mới được dùng duy nhất ở `RealWorldApplicationsView.tsx`.
2. **Parser LaTeX tự viết hỏng trên ký hiệu THPT thực tế (P0).** `stem-math-tokens.ts` và `StemMarkdownRenderer.tsx` không dùng KaTeX/MathJax. Parser tự viết hỏng với `\begin{aligned}`, `\begin{array}`, ngoặc vuông "hoặc", `\xrightarrow[đk]{xt}`, `\ce{...}`, `\cancel`, `\boxed`, `\underbrace`, `\Big|`, `\emptyset`, `\uparrow`/`\downarrow`, biến `\circ` của phép hợp hàm thành ký hiệu độ `°`, ép `\text`/`\mathrm` thành chữ đậm, và căn phải sai chỉ số ion/tổ hợp.
3. **Lỗi hiện hữu trong 5 khối STEM fence và 4 InteractiveLab (P0).**
   - `math-2d` gắn `touch-none` gây kẹt cuộn trang trên điện thoại 375px, in thô chuỗi `labelLatex` trong SVG, và hàm `base ** exponent` làm `x^(1/3)` trả `NaN` với $x < 0$.
   - `math-3d` có nút `"Xoay 3D"` chỉ đổi thuộc tính `data-mode`, hoàn toàn chưa có handler kéo xoay góc camera.
   - `chem-2d` (`chem-2d-layout.ts`) dùng tên chất cũ trước GDPT 2018 ("Axit axetic", "Glixerol", "Anilin") và `TWO_LETTER_ELEMENTS` thiếu các kim loại chuyển tiếp `Sc, Ti, Co, Ni, Pt` (tách sai `Co` thành `C` và `o`).
   - `bio-diagram` chưa có mã render cho `dna_strand` và `punnett_square` (rơi nhầm về nhánh pedigree), còn `pedigree` thiếu toàn bộ cạnh nối hôn nhân/con cái và cắt tràn ở `viewBox 320x120` từ nút thứ 5.
   - `ParameterSandboxManipulative` khóa cứng công thức tuyến tính `output = value * multiplier`, không mô phỏng được hàm bậc hai, dao động điều hòa, đường cong động học enzyme, khí lí tưởng hay phóng xạ.
4. **Quy tắc bảo mật bắt buộc phải giữ khi mở rộng.** `ComarkMarkdownRenderer.tsx:356-362` xóa toàn bộ thuộc tính bắt đầu bằng `:` hoặc `v-bind:` và chặn 27 thẻ HTML nguy hiểm (`iframe`, `style`, `script`, `svg`, `audio`, `form`...). Do đó mọi khối MDC mới tuyệt đối dùng thuộc tính chuỗi phẳng hoặc thẻ con lồng nhau, không dùng cú pháp `:prop`, và mọi sandbox HTML/CSS của Tin học 12 phải chạy qua component React bọc `iframe srcdoc` với `sandbox=""` (không có `allow-same-origin`).

---

## 2. Kiến trúc 4 lớp khối Markdown chuẩn hóa (Đã khử trùng lặp)

### Lớp A. Hợp nhất nhân Markdown, Toán học và Mã nguồn (P0)

| Hạng mục | Việc cần làm | Phủ môn học |
| --- | --- | --- |
| Hợp nhất `ComarkMarkdownRenderer` | Thay thế `StemMarkdownRenderer` trên `ConceptReader`, `ExamSimulator`, `AdminLessonBuilder` bằng hai biến thể `variant="article"` và `variant="compact"`. Giữ `splitStreamingStemMarkdown` cho chat AI streaming. | Toàn bộ 11 môn |
| Chuyển LaTeX sang `katex` + `mhchem` | Bọc an toàn với `trust: false`, `throwOnError: false`, `maxExpand: 200`, giữ tô màu token qua CSS và sửa số thập phân dấu phẩy Việt Nam (`12,5`). Giải quyết dứt điểm `aligned`, `array`, `\ce{...}`, `\xrightarrow`, `\rightleftharpoons`, đồng vị `^{A}_{Z}\text{X}`, `\cancel`, `\boxed`, `\emptyset`, vạch thế cận tích phân. | Toán, Lý, Hóa, Sinh, Tin, Công nghệ |
| Tô màu cú pháp khối mã nguồn | Nâng cấp `<pre>` trong `ComarkMarkdownRenderer` bằng `shiki/core` lazy chunk hoặc `@lezer/highlight` (đã có trong workspace) cho `python`, `cpp`, `sql`, `html`, `css`, `json`, kèm tên tệp, số dòng, đánh dấu dòng `{4,7-9}`, diff và nút sao chép. | Tin học 10-12, Công nghệ |
| Ảnh `<figure>` + Lightbox | Bổ sung component `img` tùy biến trong `ComarkMarkdownRenderer` có `loading="lazy"`, `referrerPolicy="no-referrer"`, chú thích `<figcaption>`, phóng to toàn màn hình và lọc màu dịu khi Dark Mode. | Toàn bộ 11 môn |

### Lớp B. 10 khối MDC sư phạm dùng chung (`::component`, không dùng `:prop`)

Các khối này dùng cho mọi môn học, xây bằng các primitive chuẩn trong `packages/ui/src/components/` (như `Tabs` bọc `@base-ui/react/tabs` và các thành phần `@ui-sdk`) rồi đăng ký qua allowlist cố định trong `ComarkMarkdownRenderer`:

| Khối MDC | Mức độ | Công dụng cốt lõi |
| --- | --- | --- |
| `:::::problem-type-tabs` + `::::problem-type-tab` | P0 (Đã có trong `ComarkMarkdownRenderer`) | Gom từng dạng bài của chuyên đề vào một tab tương tác (`Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`), bên trong đi từ giải thích bản chất vấn đề đến 3 ví dụ cụ thể tăng dần độ khó (Cơ bản -> Vận dụng -> Thử thách). |
| `::spoiler` | P0 | Ẩn hiện gợi ý theo tầng (`hint-1`, `hint-2`, `full`) để học sinh tự nghĩ trước khi xem lời giải, hoặc thu gọn bảng đối chiếu 3 bộ SGK. |
| `::method-compare` + `::method-tab` | P0 | Đặt 2 đến 3 góc nhìn giải bài cạnh nhau (`Góc nhìn 1`, `Góc nhìn 2`) để học sinh thấy nhiều cách tiếp cận tự nhiên cùng một vấn đề thay vì học thuộc khuôn mẫu. |
| `::step-walkthrough` + `::step` | P0 | Bật từng bước suy luận mẫu (progressive disclosure), giải thích vì sao bước đó tự nhiên dẫn tới bước tiếp theo. |
| `::trap-alert` | P0 | Hộp hướng dẫn gỡ lỗi mang tính nâng đỡ (*Những chỗ dễ vướng và cách tự gỡ*), chuẩn hóa lỗi thường gặp, giải thích lý do và cách tự kiểm chứng nhanh. |
| `::exam-question-ref` | P0 | Nhúng câu hỏi thật từ ngân hàng đề thi THPT/HSA/V-ACT/TSA kèm nút làm ngay hoặc mở full đề trong `ExamSimulator`. |
| `::casio-steps` | P1 | Thẻ phím bấm `<kbd>` chuẩn hóa có công tắc đổi dòng máy `fx-580VN X` và `fx-880BTG`, kèm cảnh báo "Đề chống Casio" và bẫy ký hiệu ($\sigma_x$ vs $s_x$). |
| `::prerequisite-chip` | P1 | Thẻ cầu nối kiến thức nền hoặc cầu nối liên môn (ví dụ: hộp logarit 2 phút trước bài pH Hóa 11, hộp đạo hàm $\cos$ trước bài Dao động Vật lí 11) mở `Popover` xem nhanh tại chỗ. |
| `::experiment-card` | P1 | Khung thí nghiệm thực hành (Dụng cụ, Biến độc lập/phụ thuộc/đối chứng, Bảng số liệu, Chiều sai số hệ thống, An toàn phòng lab) cho 7 bài thí nghiệm Vật lí, Hóa thực nghiệm và Sinh thực hành. |
| `::track-switcher` + `::sgk-note` | P1 | Bộ chuyển đổi ngữ cảnh cho 3 bộ SGK (`KNTT` / `CTST` / `CD`), tách nhãn `[Chuẩn GDPT 2018]` với `[Mở rộng VD-VDC]`, và tách nhánh Tin học `Chung / CS / ICT`. |

### Lớp C. Nâng cấp 5 khối STEM fence hiện có + 7 họ khối fence chuyên môn hợp nhất

Thay vì tạo hơn 50 tên khối rời rạc, toàn bộ yêu cầu từ 93 file đặc tả quy gọn thành **5 nâng cấp khối cũ** và **7 họ khối mới** (mỗi họ có thuộc tính `kind` hoặc `mode` kiểm tra bằng Effect `Schema`):

#### 1. Nâng cấp 5 khối STEM hiện có (`packages/domain/src/stem-blocks.ts`)
- **`math-2d` v2 (P0):** Thêm đường cong ẩn (đường tròn, elip, hypebol, parabol ngang `y^2 = 2px`), đường thẳng đứng `x = c`, tô miền bất phương trình (hỗ trợ cả gạch bỏ KNTT/CTST và tô màu CD) + lưới điểm nguyên, tô diện tích tích phân giữa hai đường, tiệm cận nét đứt, hàm phân mảnh có chấm đặc/rỗng, đồ thị gấp khúc nhiều đoạn (điện phân Hóa 12, chuyển thể Vật lí 12), trục bội số $\pi$, hàm `cot`/`cbrt`/`log_a`, khóa tỷ lệ `1:1`, thanh trượt tham số `m`, sửa lỗi in thô `labelLatex` và đổi `touch-none` thành chế độ mở khóa tương tác chống kẹt cuộn 375px.
- **`math-3d` v2 (P0):** Gắn sự kiện kéo xoay camera 3D thực sự (có nút mở khóa trên di động), tô mặt phẳng và thiết diện bán trong suốt theo bước dựng hình (`constructionSteps`), tự tính nét liền/đứt theo chiều sâu, thêm ký hiệu góc vuông 3D, cung góc nhị diện (phân biệt góc tù $> 90^\circ$), mặt cầu/nón/trụ/khối tròn xoay quanh `Ox` kèm lát cắt vành khăn, vectơ `Oxyz` và hệ trục $\vec{E}, \vec{B}, \vec{v}$ cho Vật lí 12.
- **`chem-2d` v2 (P0):** Chuẩn hóa toàn bộ bảng `KNOWN_CHEM_FORMULAS` sang danh pháp IUPAC GDPT 2018, bổ sung kim loại chuyển tiếp `Sc, Ti, Co, Ni, Pt` vào `TWO_LETTER_ELEMENTS`, hỗ trợ đa vòng/vòng Haworth carbohydrate, đồng phân hình học `cis`/`trans`, chế độ bật tắt `skeletal | condensed | explicit_h`, đánh số mạch IUPAC, cặp electron Lewis và hình học phức chất.
- **`bio-diagram` v2 (P0):** Xây đủ mã render cho `pedigree` (có cạnh nối hôn nhân/con cái, phả hệ 2 bệnh dùng họa tiết không phụ thuộc màu đỏ/xanh, dấu `?` thai nhi), `punnett_square` (tô màu tương tác gene), `dna_alignment` (căn cột bộ ba codon `3'-5'`/`5'-3'` không vỡ hàng trên 375px), `pathway` v2 (phân ngăn 2 tế bào, chu trình vòng, nhánh ức chế âm/dương cho C4/Krebs/miễn dịch/nội tiết), và các chế độ `operon`, `gel`, `chromosome`, `cladogram`, `food_web`, `ecological_pyramid`.
- **`cs-graph` v2 (P1):** Hỗ trợ đa cạnh cong (multigraph), tự bố cục cây và DAG, trạng thái đỉnh/cạnh theo từng bước (`frames`) cho BFS, DFS, Dijkstra, Euler.

#### 2. 7 họ khối fence mới (đã hợp nhất đa môn)

| Họ khối fence | Ưu tiên | Các `kind` / biến thể gộp bên trong | Phủ môn học |
| --- | --- | --- | --- |
| `variation-table` | P0 | `sign_table` (bảng xét dấu), `variation` (bảng biến thiên có `\|\|` và mũi tên chéo), `composite_axis` (sơ đồ ghép trục 3 tầng `x -> u(x) -> f(u)`), `tabular_di` (sơ đồ múa cột tích phân từng phần), `number_line` (trục số khoảng/đoạn tham số `m`). Tự ghim cột tiêu đề trái trên 375px. | Toán 10, 11, 12 |
| `logic-tree` | P0 | `prob_tree` (sơ đồ hình cây xác suất/Bayes tự tính tích nhánh lá và kiểm tổng bằng 1), `venn` (biểu đồ Ven 2-3 tập hợp), `natural_freq_2x2` (bảng tần số tự nhiên Bayes). | Toán 10, 11, 12; Sinh 12; Tin 12 |
| `data-chart` | P0 | Một nhân biểu đồ khoa học đa năng hỗ trợ: `histogram_ogive` (Toán 11-12 mẫu ghép nhóm), `boxplot_outlier` (Toán 10, 12 biên $1,5\Delta_Q$), `multi_axis_curve` (Sinh 11 huyết áp/vận tốc/tiết diện, chu kì 28 ngày 4 đường, log10 Auxin/vi sinh vật, Bohr; Vật lí 10-12 đồ thị $d-t/v-t/a-t$, $p-V$, phóng xạ), `chem_spectrum` (phổ MS base peak 100%, phổ IR trục ngược $4000 \to 500\text{ cm}^{-1}$, đường cong chuẩn độ pH, giản đồ enthalpy $E_a$), `geo_chart` (6 loại biểu đồ Địa lí kể cả cột + đường 2 trục tung). | Toán, Lý, Hóa, Sinh, Địa lí |
| `physics-diagram` | P0 | `fbd` (phân tích lực 2D có toggle $P_x, P_y$), `phasor` (vòng tròn lượng giác pha đồng bộ đồ thị dao động), `wave` (sóng truyền 2 thời điểm, giao thoa, sóng dừng), `circuit` (mạch điện chuẩn TCVN/IEC có tô nút đồng thế và cổng logic số), `field_2d` (đường sức điện/từ $\odot/\otimes$). | Vật lí 10-12, Công nghệ Công nghiệp |
| `chem-diagram` | P0 | `reaction` (sơ đồ phản ứng hữu cơ nhiều phân tử có điều kiện trên/dưới mũi tên, rẽ nhánh thế/tách), `orbital_box` (ô lượng tử Pauli/Hund), `redox_bridge` (cầu nối thăng bằng electron), `electrochem_cell` (Pin Galvani và bình điện phân, cầu muối, thước $E^\circ$ quy tắc alpha), `apparatus` (dụng cụ thí nghiệm có hotspot soi lỗi lắp đặt và bảng màu ống nghiệm). | Hóa học 10-12 |
| `cs-interactive` | P0 | `code_trace` (bảng vết chạy tay từng biến + heap aliasing + stdout), `algo_stepper` (mảng, con trỏ, ngăn xếp, bảng QHĐ 2D), `er_diagram` (lược đồ CSDL quan hệ PK/FK), `bit_grid` (nhị phân bù 2, mặt nạ mạng IPv4), `network_topology`, cùng 3 sandbox chạy trong trình duyệt (P1): `py-sandbox` (Pyodide Web Worker timeout 3s), `sql-sandbox` (SQLite WASM bật `PRAGMA foreign_keys=ON`), `web-sandbox` (`iframe srcdoc sandbox=""` nền sáng tách biệt Dark Mode). | Tin học 10-12 |
| `humanities-media` | P2 (khi mở rộng ngoài 5 môn STEM) | `literary-excerpt` (giữ ngắt dòng thơ, đánh số dòng, tô chú giải biện pháp tu từ), `passage-annotated` (khe chèn `[I]..[IV]`, nối đại từ quy chiếu Tiếng Anh), `history-timeline` + `source-document`, `geo-map` (bản đồ chuẩn chủ quyền Việt Nam luyện "Atlat trí nhớ"), `case-study-matrix` + `::law-citation`, `audio-ipa` (vượt giới hạn thẻ `<audio>` bị chặn qua domain allowlist), `cad-orthographic` (hình chiếu vuông góc TCVN). | Anh, Văn, Sử, Địa, GDKT&PL, Công nghệ |

### Lớp D. Nâng cấp Interactive Labs phi tuyến (`packages/domain/src/interactive-lab.ts`)

- Thay `ParameterSandboxManipulative` tuyến tính cứng `k * x` bằng `NonlinearSandboxManipulative` hỗ trợ 1 đến 3 thanh trượt tham số và công thức an toàn đã kiểm duyệt (ví dụ: đồ thị $a x^2 + bx + c$, con lắc $T = 2\pi\sqrt{m/k}$, khí lí tưởng $pV = nRT$, phóng xạ $N_0 2^{-t/T}$, động học enzyme Michaelis-Menten, tần số hoán vị gene $f$, điện di amino acid theo pH, phân cụm $k$-NN/$k$-Means).
- Bổ sung `ExperimentDataLabManipulative` để học sinh khớp đường thẳng thực nghiệm từ bảng đo (tính hệ số góc đo $g, k, \mathcal{E}, r, c, \lambda, L, B$).
- Sửa `LogicTileSorterManipulative` hỗ trợ chạm chọn hai bước (tap-to-place) vì HTML5 Drag-and-Drop không hoạt động trên Safari iOS.

---

## 3. Top 12 lỗ hổng và điểm mù nghiêm trọng nhất toàn hệ thống (Cần chốt trong Brainstorm)

Tổng hợp các phát hiện có bằng chứng trực tiếp trong mã nguồn và đặc thù chương trình GDPT 2018 / THPT 2025:

| STT | Mức độ | Lỗ hổng / Điểm mù phát hiện | Bằng chứng / Hậu quả nếu bỏ sót |
| --- | --- | --- | --- |
| 1 | P0 (Bug) | `packages/domain/src/exam-scoring.ts:179` gán cứng `maxPoints = 0.5` cho mọi `ShortResponseQuestion`. | Đề Vật lí, Hóa học, Sinh học, Địa lí THPT 2025 (Phần III 0,25 đ/câu) bị chấm tổng thành `11,5/10` thay vì `10,0/10`. |
| 2 | P0 (Bug) | `apps/server/src/domains/admin/in-memory-admin-store.ts:75-85` chỉ kiểm tra 4 trường Markdown đầu bài. | Admin có thể xuất bản bài học chứa `BackwardTree` lỗi chu trình hoặc khối STEM sai JSON nằm trong `problemTypes` và `practiceExercises`. |
| 3 | P0 (CMS) | Thiếu vòng đời `draft -> in_review -> published -> archived`, khóa lạc quan `expectedVersion` và lịch sử phiên bản R2 bất biến; client gọi `UpsertConceptPack` kiểu fire-and-forget. | Hai biên tập viên có thể ghi đè mất bài của nhau; không thể chỉnh sửa nháp song song bài đang chạy hay hoàn tác khi xuất bản nhầm. |
| 4 | P0 (i18n) | `AhademyAppShell.tsx:628-634` và `concepts_index` (`schema.ts:104-129`) không có cột `locale`. | Khi đổi giao diện sang tiếng Anh, toàn bộ bài THPT Admin tạo trên server biến mất vì app chỉ đọc seed tĩnh `HIGH_SCHOOL_SEED_PACKS_EN`. |
| 5 | P0 (Exam) | Thiếu bảng `exam_questions_index` và siêu dữ liệu nguồn đề (`year`, `examCode`, `examTrack`, `cognitiveLevel` NB/TH/VD/VDC, `problemTypeId`, `subTypeId`), thiếu giải thích riêng từng ý a/b/c/d Phần II, và thiếu phiếu tô 4 ô ký tự Phần III (giới hạn 4 ký tự gồm `-` và `,`). | Không thể hiển thị mục "Bài trong đề thi Đại học/THPT/ĐGNL" ở chân bài học mà không quét toàn bộ R2; học sinh mất điểm oan phòng thi thật vì điền vượt 4 ô hoặc sai dấu phẩy/làm tròn. |
| 6 | P0 (Curriculum) | `ConceptPack` là danh sách phẳng: thiếu cây 4 tầng (Chương -> Bài -> Dạng lớn -> Dạng con), thiếu ánh xạ 3 bộ SGK (KNTT/CTST/CD) trên cùng `conceptId` lõi, thiếu cờ tách `core` vs `elective_topic` (Chuyên đề 35 tiết) và nhánh Tin học `cs` vs `ict`. | Học sinh khó tra đúng chương sách trên lớp, dễ học nhầm phần ngoài phạm vi thi THPT, hoặc luyện sai đề Tin học 2025 (24 câu Phần I + 2 câu chung + 2 câu riêng CS hoặc ICT). |
| 7 | P0 (Footer) | `ConceptReader` thiếu hoàn toàn chân bài học (Helpful 2 bước có mã lý do đổ vào hàng đợi chất lượng Admin, Đóng góp 4 loại có 1-click Merge vào Draft, Bài tập tương tự, Câu đề thi thật, Hỏi đáp gắn `conceptId`). Hiện nút đóng góp ở header thậm chí bỏ quên truyền `conceptId` (`AhademyAppShell.tsx:1519-1525`). | Đứt hoàn toàn vòng lặp phản hồi cải tiến chất lượng bài học từ học sinh thật. |
| 8 | P0 (Pedagogy) | Nguy cơ lẫn đề cũ 2006 và sai lệch thuật toán/hằng số GDPT 2018: Toán 12 (bỏ Số phức, Tích phân cần gắn nhãn `[Chuẩn GDPT 2018]` vs `[Mở rộng VD-VDC]`, bẫy Casio `s^2` vs `\sigma_x^2` và Tukey exclusive quartile `Q1/Q3`), Vật lí 12 (lọc sạch bài cực trị RLC cũ, bổ sung 7 thí nghiệm thực hành), Hóa 10-12 ($V_m = 24,79\text{ L/mol}$, $F = 96500$ vs $96485$, danh pháp IUPAC và an toàn phòng lab). | Nếu nhập đề cũ không có cổng kiểm duyệt chuẩn GDPT 2018, hệ thống sẽ dạy sai chuẩn đề thi 2025 trở đi. |
| 9 | P0 (Editor) | `AdminLessonBuilder.tsx` chưa gắn `StemMarkdownEditor.tsx` sẵn có trong `@ahademy/ui`, thiếu ô chỉnh sửa trực tiếp `SolutionMethod` và 4 phương án trắc nghiệm/Đúng-Sai, không có chia đôi màn hình xem trước trực tiếp. | Biên tập viên phải sửa JSON tay rất dễ lỗi khi sản xuất 90+ chuyên đề THPT. |
| 10 | P1 (Cross-subject) | Lệch pha tiến độ liên môn giữa 3 bộ SGK: Hóa 11 dùng `pH = -lg[H+]` trước Toán 11 học Logarit 1 học kỳ; Vật lí 10-11 dùng vectơ/đạo hàm $\cos$ trước Toán 10-11; Sinh 10 dùng trục $\log_{10}$ trước Toán 11; Sinh 12 phả hệ nhiều con và Tin 12 Confusion Matrix nối thẳng sang Bayes Toán 12. | Cần đồ thị `prerequisites` / `unlocks` và thẻ cầu nối 2 phút `::prerequisite-chip` thay vì bắt học sinh đọc lại cả chương lớp khác. |
| 11 | P1 (Mobile/SEO) | Mobile 375px bị bẫy cuộn ở `Math2DChartCard` (`touch-none`), vỡ bảng biến thiên/ghép trục/DNA codon dài và thiếu halo nhãn SVG Dark Mode; đồng thời SPA tĩnh `index.html` chưa có deep link `?type=&method=` và OpenGraph động cho Zalo/Facebook. | Giảm mạnh trải nghiệm tự học trên điện thoại và không tạo được thẻ xem trước rõ ràng khi học sinh gửi bài vào nhóm lớp Zalo. |
| 12 | P1 (Extended & Ops) | Nếu mở rộng sang 6 môn ngoài STEM (Anh, Văn, Sử, Địa, GDKT&PL, Công nghệ): cần loại câu hỏi mới (`GroupedPassageQuestion`, `EssayQuestion` + Rubric, `SentenceOrderQuestion`), tách `technology_industrial` và `technology_agricultural`, chính sách bản quyền ngữ liệu ngoài SGK, cờ `statutoryDependencies` cho luật mới GDKT&PL, bản đồ chuẩn chủ quyền Địa/Sử, cùng bảng Content Ops Heatmap (độ phủ chương trình và bảng xếp hạng bài có tỷ lệ "Chưa rõ" cao nhất). | Giúp kiến trúc dữ liệu sẵn sàng mở rộng mà không ép cứng `BackwardTree` toán học vào môn Ngữ văn hay Tiếng Anh. |
