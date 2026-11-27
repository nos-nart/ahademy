---
docId: audit-02-missing-pedagogy-cms-and-ecosystem-gaps
title: Kiểm toán lỗ hổng sư phạm, Admin CMS, chân bài học và hệ sinh thái THPT
scope:
  - packages/domain/src/curriculum.ts
  - packages/domain/src/exam-scoring.ts
  - packages/domain/src/study-studio.ts
  - packages/domain/src/rpc/admin-rpcs.ts
  - packages/domain/src/rpc/community-rpcs.ts
  - packages/domain/src/rpc/curriculum-rpcs.ts
  - packages/domain/src/rpc/progress-rpcs.ts
  - packages/database/src/schema.ts
  - packages/content-cli/src/validate-packs.ts
  - packages/content-cli/src/seed-packs.ts
  - packages/content-cli/src/seed-exams.ts
  - apps/server/src/domains/admin/in-memory-admin-store.ts
  - apps/server/src/domains/curriculum/backed-curriculum-store.ts
  - apps/web/src/ConceptReader.tsx
  - apps/web/src/AdminLessonBuilder.tsx
  - apps/web/src/ExamSimulator.tsx
  - apps/web/src/AhademyAppShell.tsx
  - apps/web/src/router.tsx
  - apps/web/index.html
status: audit-spec
---

# Kiểm toán lỗ hổng sư phạm, Admin CMS, chân bài học và hệ sinh thái THPT

Tài liệu này rà soát toàn bộ những điểm hệ thống bài học THPT của Ahademy có nguy cơ bỏ sót trên 8 trục: cấu trúc chương trình GDPT 2018, sư phạm chuyên sâu, đặc thù đề thi Việt Nam, hệ sinh thái chân bài học, quy trình Admin CMS, trải nghiệm di động/khả năng tiếp cận, SEO/chia sẻ mạng xã hội và vận hành nội dung. Mọi phát hiện đều đối chiếu trực tiếp với tệp và dòng mã nguồn hiện có.

## (a) Phân loại chương trình học và đối chiếu 3 bộ SGK GDPT 2018

### Hiện trạng mã nguồn

- `packages/domain/src/curriculum.ts:46-66` định nghĩa 7 môn (`math`, `physics`, `chemistry`, `biology`, `natural_science`, `informatics`, `technology`), nhưng `SELECTABLE_STEM_SUBJECTS` (dòng 56-62) chỉ chọn 5 môn lõi.
- `ConceptPack` (`packages/domain/src/curriculum.ts:452-467`) và bảng `concepts_index` (`packages/database/src/schema.ts:104-129`) chỉ lưu khóa phẳng gồm `stage`, `gradeOrTrack`, `subject`, `topicSlug`, `title`.
- Hồ sơ học sinh trong bảng `users` (`packages/database/src/schema.ts:15-39`) có `gradeOrTrack` và `focusSubjectsJson`, nhưng không lưu bộ sách giáo khoa học sinh đang học ở trường và không lưu nhánh Tin học lựa chọn.
- Kho dữ liệu mẫu `packages/content-cli/src/seed-packs.ts` mới có đúng 6 bài THPT (1 bài Toán 12, 1 bài Vật lí 10, 1 bài Hóa 10, 1 bài Hóa 11, 1 bài Sinh 12, 1 bài Tin 11). Toàn bộ Toán 10, Toán 11, Vật lí 11, Vật lí 12, Hóa 12, Sinh 10, Sinh 11, Tin 10 và Tin 12 chưa có bài nào.

### Khoảng trống cần xử lý

1. **Thiếu cây phân cấp 4 tầng (Chương, Bài, Dạng lớn, Dạng con) (P0).** `ConceptPack` chưa có `chapterId`, `chapterOrder`, `lessonOrder` và `ProblemType` (`curriculum.ts:431-439`) chỉ có 1 cấp phẳng, không tách được Dạng lớn và Dạng con (ví dụ: Dạng 1 Đơn điệu gồm Dạng 1.1 Hàm tường minh, Dạng 1.2 Chứa tham số $m$, Dạng 1.3 Hàm hợp $f(u(x))$). Khi mỗi khối có 35 đến 50 chuyên đề, danh sách phẳng sẽ gây rối và không tạo được thanh điều hướng "Bài trước / Bài tiếp theo" trong chương.
2. **Thiếu lớp ánh xạ 3 bộ SGK (Kết nối tri thức, Chân trời sáng tạo, Cánh diều) trên cùng một bài học lõi (P0).** Nếu nhân bản 3 bài học riêng cho 3 bộ sách, chi phí bảo trì sẽ tăng gấp ba và dữ liệu tiến độ học tập bị phân mảnh. Kiến trúc đúng là giữ một `conceptId` lõi duy nhất (chuẩn hóa theo Yêu cầu cần đạt của Bộ GD&ĐT), đồng thời thêm bảng ánh xạ `syllabus_nodes` và trường `textbookMappings` (gồm `series: "kntt" | "ctst" | "cd"`, `chapterNumber`, `chapterTitle`, `lessonNumber`, `lessonTitle`, `notationDifferences`). Thêm cột `preferredTextbookSeries` vào `users` để tự động sắp xếp mục lục đúng thứ tự sách học sinh cầm trên tay.
3. **Thiếu phân tách Chương trình chuẩn và Chuyên đề học tập 35 tiết (P0).** GDPT 2018 tách rõ phần lõi (`curriculumStream: "core"`) và Chuyên đề học tập lựa chọn (`curriculumStream: "elective_topic"`), ví dụ Quy hoạch tuyến tính và Toán tài chính (Chuyên đề Toán 12), Lí thuyết đồ thị (Chuyên đề Toán 11), Hóa học trong việc phòng chống cháy nổ (Chuyên đề Hóa 10). Cần gắn nhãn rõ trên thẻ bài học và bộ lọc để học sinh ôn thi Tốt nghiệp THPT không học nhầm phạm vi thi, trong khi học sinh ôn ĐGNL/HSG vẫn tra cứu được.
4. **Thiếu phân nhánh Tin học 11-12: Khoa học máy tính (CS) và Tin học ứng dụng (ICT) (P0).** Đề thi Tốt nghiệp THPT 2025 môn Tin học chia thành Phần chung + Phần riêng (thí sinh chỉ chọn 1 trong 2 định hướng `cs` hoặc `ict`). Cần thêm trường `subjectTrack: "common" | "cs" | "ict"` trên `ConceptPack`, `MockExam` và `users` (tương tự cho Công nghệ Công nghiệp / Nông nghiệp nếu mở rộng ở giai đoạn sau).

## (b) Khoảng trống sư phạm chuyên sâu

### Hiện trạng mã nguồn

- `ConceptPack` đã có khung sư phạm rất tốt gồm ELI5, Real-World Hook, Analogy, Interactive Lab, Backward Tree, Multi-Method và 3 cấp độ bài tập có `checkpointSteps` và `whatIfTwist` (`curriculum.ts:389-467`).
- `packages/domain/src/study-studio.ts:49-175` tự động sinh bộ flashcard (`concept`, `formula`, `method`, `trap`) từ `ConceptPack`.
- `ConceptReader.tsx:121-123` và `613-733` hiển thị hàng đợi sửa lỗi (`pendingTopicMistakes`) lọc theo `conceptId`.

### Khoảng trống cần xử lý

1. **Không có đồ thị kiến thức tiên quyết (`prerequisites` và `unlocks`) (P0).** `ConceptPack` chưa khai báo danh sách `prerequisites: Array<{ conceptId, subSkillSummary, isHardBlocker }>` và `unlocks: Array<ConceptId>`. Học sinh lớp 12 học Tích phân nhưng quên công thức lượng giác lớp 11 không có thẻ xem nhanh kiến thức nền tại chỗ (`::prerequisite-chip`) và không có bài kiểm tra chẩn đoán đầu bài 60 giây (Diagnostic Gate) để vá lỗ hổng trước khi vào bài mới.
2. **Thiếu cây quyết định chọn phương pháp giải (Method-Selection Decision Tree) (P1).** Bài tập phản xạ nhanh hiện tại ở `ConceptReader.tsx:1062-1127` chỉ hỏi chọn phương pháp trong phạm vi 1 dạng bài đang mở. Ở đề thi thật, đề không ghi sẵn "Đây là Dạng 2". Cần thêm cấu trúc `methodDecisionTree` ở cấp chuyên đề (câu hỏi phân nhánh Có/Không dẫn đến đúng `problemTypeId` và `methodId`) để rèn kỹ năng đọc đề 10 giây định vị hướng đi.
3. **Liên kết Spaced Repetition (SRS) và sửa lỗi còn đứt đoạn giữa client và server (P0).**
   - Bảng `concept_mastery` (`packages/database/src/schema.ts:176-194`) đặt khóa chính `(userId, conceptId)` và chỉ lưu duy nhất 1 cột `lastFailedNodeId`. Học sinh làm sai ở 3 dạng con khác nhau trong cùng chuyên đề sẽ bị ghi đè mất lịch sử lỗi cũ.
   - Khi học sinh làm sai ở `ConceptReader.tsx:241-267`, lỗi chỉ ghi vào atom client (`recordLearningAttemptInAtoms`) chứ chưa tự động sinh thẻ ôn tập gắn `problemTypeId`/`subTypeId` đẩy vào bảng `studio_flashcard_reviews` (`schema.ts:293-314`, vốn đã có sẵn `boxLevel`, `easeFactor`, `nextDueAt`).
   - Lỗi sai trong `ExamSimulator` cũng chưa đẩy trực tiếp xuống đúng dạng con của bài học khi học sinh bấm "Ôn lại chuyên đề" (`AhademyAppShell.tsx:1588-1590` chỉ nhảy về đầu bài học).
4. **Thiếu lớp kiểm chứng Casio fx-580VN X và fx-880BTG có cấu trúc (P1).** Hiện không có trường dữ liệu riêng cho quy trình bấm máy và cảnh báo "Đề chống Casio" (các câu hỏi hỏi tổng tử cộng mẫu $a + b$ của phân số tối giản, hoặc yêu cầu suy luận tham số nguyên $m$). Nên đưa vào `SolutionMethod` một nhánh tùy chọn `casioGuide` (hỗ trợ cả hai dòng máy phổ biến nhất tại Việt Nam) song song với khối MDC `::casio-steps`.
5. **Thiếu chế độ xuất Tờ tóm tắt ôn thi 1 trang A4 (Print / PDF Cheat Sheet) (P2).** Chưa có stylesheet `@media print` tối ưu và nút "Xuất phiếu tóm tắt kiến thức" gom công thức cốt lõi, cây phân dạng, bảng bẫy kinh điển và tổ hợp phím Casio của chuyên đề thành bản in sạch đẹp.

## (c) Đánh giá năng lực và đặc thù đề thi THPT 2025+, ĐGNL (HSA, V-ACT, TSA)

### Hiện trạng mã nguồn

- `packages/domain/src/exam-scoring.ts:85-111` đã cài đúng quy tắc chấm phi tuyến Phần II Đúng/Sai của Bộ GD&ĐT (đúng 0 ý đạt `0`, 1 ý đạt `0.1`, 2 ý đạt `0.25`, 3 ý đạt `0.5`, 4 ý đạt `1.0`).
- `exam-scoring.ts:113-135` (`normalizeShortResponseNumber`) đã hỗ trợ nhập cả dấu phẩy `,` lẫn dấu chấm `.` và tự cắt đơn vị đo phía sau.
- `ExamQuestion` (`packages/domain/src/curriculum.ts:318-380`) gồm 3 biến thể: `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, `ShortResponseQuestion`.

### Khoảng trống và lỗi tính điểm nghiêm trọng

1. **Lỗi sai điểm Phần III cho các môn Vật lí, Hóa học, Sinh học (P0 - Bug logic hiện hữu!).** Trong `packages/domain/src/exam-scoring.ts:178-179`, mọi `ShortResponseQuestion` đều bị gán cứng `const maxPoints = 0.5`. Theo cấu trúc đề thi Tốt nghiệp THPT từ năm 2025 của Bộ GD&ĐT:
   - **Môn Toán:** Phần I gồm 12 câu (0,25 đ/câu = 3,0 đ), Phần II gồm 4 câu (1,0 đ/câu = 4,0 đ), Phần III gồm 6 câu (**0,5 đ/câu** = 3,0 đ). Tổng 10,0 điểm.
   - **Môn Vật lí, Hóa học, Sinh học:** Phần I gồm 18 câu (0,25 đ/câu = 4,5 đ), Phần II gồm 4 câu (1,0 đ/câu = 4,0 đ), Phần III gồm 6 câu (**0,25 đ/câu** = 1,5 đ). Tổng 10,0 điểm.
   - **Môn Tin học:** Phần I gồm 24 câu (0,25 đ/câu = 6,0 đ), Phần II gồm 4 câu (2 câu chung + 2 câu riêng theo nhánh CS/ICT, 1,0 đ/câu = 4,0 đ), không có Phần III. Tổng 10,0 điểm.
   - Với mã hiện tại, một đề chuẩn Vật lí/Hóa/Sinh đủ 28 câu sẽ bị tính tổng điểm tối đa là `11,5` thay vì `10,0`. Phải thêm trường `maxPoints` tùy chọn trên từng `ExamQuestion` hoặc truyền `subject` vào bảng cấu hình trọng số đề thi `resolveExamScoringProfile(subject, examTrack)`.
2. **Thiếu giả lập Phiếu tô 4 ô ký tự cho Phần III THPT 2025 (P0).** Cả `ExamSimulator.tsx:815-828` và `ConceptReader.tsx:1613-1646` chỉ dùng `<Input>` tự do. Trên phiếu trả lời trắc nghiệm THPT 2025 thật, thí sinh chỉ có đúng **4 ô ký tự** (bao gồm cả dấu âm `-` và dấu phẩy `,`). Ví dụ `-1,5`, `12,5`, `0,25`, `1943` đều vừa 4 ô, còn `-12,5` (5 ký tự) là không hợp lệ; thí sinh cũng không được nhập dấu chấm `.` trên phiếu giấy. Ngoài ra `AdminLessonBuilder.tsx:464` đặt `tolerance: 0.05` mặc định có thể chấm đúng nhầm cho đáp án làm tròn sai hàng phần trăm. Cần:
   - Thành phần `ShortResponseGridInput` gồm 4 ô trực quan (tự nhận gõ bàn phím, cảnh báo nếu vượt 4 ký tự hoặc nhập dấu chấm, tự quy đổi hiển thị sang dấu phẩy `,` chuẩn Việt Nam).
   - Bổ sung trên `ShortResponseQuestion` các trường `answerFormat: "grid_4char_exact" | "numeric_tolerance"`, `canonicalGridText` (ví dụ `"-1,5"`), `roundingRule` (`"nearest_tenth" | "nearest_hundredth" | "integer"`), và `unitLabel` (hiển thị cố định bên ngoài ô nhập để học sinh biết đơn vị cần quy đổi).
3. **Thiếu giải thích chi tiết từng mệnh đề a, b, c, d trong Phần II Đúng/Sai (P0).** `TrueFalseClusterQuestion` (`curriculum.ts:335-360`) chỉ có một `explanationMarkdown` chung và `ConceptReader.tsx:1750-1788` không tô màu xanh/đỏ riêng từng ý a/b/c/d sau khi chấm. Khi học sinh đúng 3/4 ý (mất ngay 0,5 điểm theo cơ chế phi tuyến), giao diện cần chỉ rõ chính xác ý nào bị sập bẫy và gắn `statementExplanationMarkdown` riêng cho từng mệnh đề.
4. **Thiếu siêu dữ liệu nguồn gốc đề thi, mức độ nhận thức và gắn thẻ ĐGNL (P0).** `ExamQuestion` và `MockExam` (`admin-rpcs.ts:29-41`) chưa có:
   - `examTrack`: `"thpt_2025" | "hsa_vnu" | "v_act_hcm" | "tsa_hust" | "hsg_province" | "school_exam"`.
   - `provenance`: `{ year: number, examCode?: string, institution: string, province?: string, questionNumber: number, isOfficial: boolean }`.
   - `cognitiveLevel`: `"NB" | "TH" | "VD" | "VDC"` (khớp khung ma trận đề 4 mức của Bộ GD&ĐT, thay vì chỉ có 3 mức `basic | intermediate | advanced` tại `curriculum.ts:382-387`).
   - `problemTypeId` và `subTypeId`: hiện câu hỏi chỉ gắn `conceptId` (mức bài lớn), chưa gắn tới dạng bài con để truy vấn câu đề thật chính xác theo từng dạng.
5. **Thiếu định dạng câu hỏi đặc thù của ĐGNL HSA, V-ACT và TSA (P2).** Hiện `ExamQuestion` chưa hỗ trợ `PassageClusterQuestion` (1 ngữ liệu khoa học thực nghiệm đi kèm 3-5 câu hỏi con, chiếm tỷ trọng lớn trong V-ACT ĐHQG TP.HCM và TSA ĐHBK Hà Nội) và `DragMatchQuestion` (kéo thả điền khuyết của TSA).

## (d) Hệ sinh thái chân bài học (End-of-Lesson Footer Ecosystem)

### Hiện trạng mã nguồn

- `apps/web/src/ConceptReader.tsx:1966-1975` kết thúc ngay sau `<ConceptStudyStudioSection />`. Hoàn toàn không có khu vực chân bài học.
- Nút đóng góp nằm ở header trên cùng (`ConceptReader.tsx:467-598`), chỉ có 1 biểu mẫu duy nhất cho dạng bài/cách giải, dùng `<Textarea>` thô không có xem trước công thức. Khi gửi tại `AhademyAppShell.tsx:1519-1525`, hệ thống chỉ gọi `createCommunityThreadInAtoms` tạo một bài forum thông thường có tiêu đề nối chuỗi và **thậm chí không truyền `conceptId` vào payload** (dù `CreateThreadRpc` ở `community-rpcs.ts:109-118` đã có sẵn trường `conceptId`!).
- Thanh đánh giá cảm xúc ở `RealWorldApplicationsView.tsx:153-220` và `1422-1485` chỉ lưu vào `localStorage` (`ahademy:application-reactions:v2`), không đồng bộ server và không có cơ chế hỏi nguyên nhân khi nội dung chưa hữu ích.
- Bảng `helpful_votes` (`packages/database/src/schema.ts:254-267`) và `HelpfulVoteTargetType` (`community-rpcs.ts:77-80`) chỉ hỗ trợ `thread_reply` và `community_analogy`, chưa hỗ trợ đánh giá bài học (`concept_lesson`, `problem_type`).

### Kiến trúc chân bài học 5 mô-đun đề xuất

Chân bài học đặt ngay cuối `ConceptReader` với 5 khối liên kết thành vòng phản hồi khép kín giữa Học sinh, Kho đề và Admin:

1. **Thanh đánh giá hữu ích 2 bước nối thẳng vào hàng đợi chất lượng Admin (P0).**
   - *Bước 1:* Hỏi `"Bài học này có giúp em hiểu rõ và làm được bài không?"` với 2 nút chính: `"Hữu ích"` và `"Chưa rõ lắm"`. Hiển thị tỷ lệ hữu ích tổng hợp từ server (chống bình chọn trùng theo `(userId, conceptId, lessonVersion)`).
   - *Bước 2 (mở khi bấm "Chưa rõ lắm"):* Danh sách chọn nhiều lý do có cấu trúc: `missing_steps` (nhảy bước giải), `latex_or_diagram_broken` (lỗi hiển thị công thức/hình vẽ), `too_hard_need_simpler_example` (ví dụ quá khó), `missing_fast_or_casio_method` (thiếu cách giải nhanh/Casio), `wrong_answer_or_typo` (sai đáp án hoặc lỗi chính tả), `differs_from_my_sgk` (khác ký hiệu SGK đang học). Kèm ô mô tả tùy chọn. Hệ thống tự đính kèm `conceptId`, `lessonVersion`, `activeProblemTypeId`, `activeMethodId`, `viewportWidth` và tạo bản ghi trong bảng mới `lesson_feedback`. Nếu lý do là `wrong_answer_or_typo` hoặc `latex_or_diagram_broken`, tự gắn mức ưu tiên cao trong hàng đợi của Admin.
2. **Luồng đóng góp 4 loại kèm xem trước và Admin gộp 1 chạm (P0).**
   - Mở hộp thoại hoặc ngăn kéo chọn 1 trong 4 loại đóng góp:
     1. `errata` (Báo lỗi sai đáp án, công thức, chính tả).
     2. `alternative_method` (Đóng góp cách giải khác hoặc mẹo Casio nhanh).
     3. `analogy_or_visual` (Đóng góp ẩn dụ đời thường hoặc ví dụ trực quan, thay thế và nâng cấp bảng `community_analogies` tại `schema.ts:235-252`).
     4. `exercise_or_exam_question` (Đóng góp bài tập tương tự hoặc câu đề thi thật kèm trường/năm/mã đề).
   - *Biên soạn và chống spam:* Dùng `StemMarkdownEditor` có xem trước công thức trực tiếp; yêu cầu đăng nhập (chặn tài khoản `banned`); giới hạn tần suất (tối đa 5 đóng góp/giờ/tài khoản); chạy `validateMarkdownStemBlocks` ngay ở phía client và server; lọc liên kết ngoài bằng `sanitizeStemMarkdownUrl`.
   - **Quy trình Admin duyệt và gộp.** Lưu vào bảng `lesson_contributions` với chuỗi trạng thái tuần tự `pending`, `in_review`, `merged` hoặc `rejected`. Trong màn hình Admin, hiện chế độ so sánh Diff trước/sau và nút **"Gộp vào bản nháp bài học"** (1-click Merge into Draft) tự động nối `SolutionMethod` / `PracticeExercise` / `AnalogyBlock` mới vào `ConceptPack` nháp, ghi danh tác giả (`contributors[]`) ở chân bài và thưởng điểm vào `GetTopExplainersLeaderboardRpc`.
3. **Bộ máy Bài tập tương tự theo dạng con và độ khó (P0).**
   - Đặt sau phần thực hành mẫu: cho phép học sinh lọc bài tập tương tự cùng `(conceptId, problemTypeId, subTypeId)` theo 4 mức `NB / TH / VD / VDC` và theo định dạng `Phần I / Phần II / Phần III`.
   - Nút **"Luyện nhanh 5 câu cùng dạng con"** tự ưu tiên lấy các bài học sinh chưa làm hoặc từng làm sai, chấm điểm trực tiếp và tự nạp lỗi sai vào hàng đợi SRS.
4. **Kho câu hỏi đề thi THPT / Đại học / ĐGNL thật ngay chân bài (P0).**
   - *Lỗ hổng DB hiện tại:* Bảng `exams_index` (`schema.ts:131-152`) chỉ lưu metadata cấp cả đề thi, còn toàn bộ câu hỏi nằm trong tệp JSON trên R2. Do đó server hiện không thể truy vấn nhanh "Lấy 10 câu đề thi THPT thật thuộc chuyên đề `math-12-cubic-extrema` và `problemTypeId = dang-2`" mà không phải tải và giải mã toàn bộ mọi đề thi từ R2!
   - *Giải pháp:* Bổ sung bảng chỉ mục `exam_questions_index` trong Postgres (các cột `questionId`, `examId`, `conceptId`, `problemTypeId`, `subTypeId`, `questionType`, `examTrack`, `year`, `examCode`, `institution`, `cognitiveLevel`, `promptPreview`, `questionJson`) được tự động đồng bộ mỗi khi Admin gọi `UpsertMockExam`.
   - *Trải nghiệm chân bài:* Hiển thị danh sách câu đề thật có thẻ lọc (`Tất cả`, `THPT Quốc gia`, `HSA`, `V-ACT`, `TSA`, `Chuyên/Sở`), cho phép **làm thử và chấm ngay tại chỗ** HOẶC bấm **"Mở trọn đề thi này"** điều hướng thẳng tới `/exam/$examId?question=$questionId` trong `ExamSimulator`.
5. **Hỏi đáp gắn ngữ cảnh chuyên đề và chuyển tiếp Gia sư AI BYOK (P1).**
   - Nhúng thẳng danh sách câu hỏi cộng đồng đã lọc theo `ListThreadsRpc({ conceptId })` (`community-rpcs.ts:100-107`, có sẵn lọc `conceptId` nhưng `ConceptReader` chưa dùng!) kèm lọc theo `problemTypeId` và nút "Đặt câu hỏi cho dạng bài này".
   - Nút **"Hỏi Gia sư AI về dạng bài đang xem"** mở `ByokHomeworkSolverDrawer` và truyền tự động ngữ cảnh đầy đủ: đề bài mẫu, bước suy luận ngược hiện tại, các bẫy thường gặp của dạng bài và lỗi sai gần nhất của học sinh.

## (e) Quy trình Admin CMS và vòng đời xuất bản

### Hiện trạng mã nguồn

- `AdminLessonBuilder.tsx:288-292` và `apps/web/src/domains/curriculum/atoms.ts:164-198`: nút `"Lưu & Xuất bản Bài học"` vừa lưu vào `localStorage` của trình duyệt Admin, vừa gọi `dispatchAhademyRpc("UpsertConceptPack", ...)` dạng fire-and-forget không chờ xác nhận thành công hay báo lỗi mạng/quyền từ server.
- `packages/database/src/schema.ts:104-129` (`concepts_index`): không có trạng thái bản nháp/xuất bản, không có lịch sử phiên bản, không có khóa đồng thời, không có cột ngôn ngữ `locale`.
- `apps/server/src/domains/admin/in-memory-admin-store.ts:70-124`:
  - Luôn ghi đè cùng `pack.version` (mặc định là `1` do `AdminLessonBuilder` không tăng version), ghi đè tệp R2 cũ làm mất khả năng khôi phục.
  - **Lỗ hổng kiểm tra dữ liệu nghiêm trọng:** Hàm `upsertConceptPack` (dòng 75-85) chỉ kiểm tra `pack.backwardTree` gốc và 4 trường Markdown đầu bài (`explanationMarkdown`, `articleMarkdown`, `analogyBlock.bodyMarkdown`, `eli5Block.bodyMarkdown`). Hàm bỏ qua hoàn toàn việc kiểm tra `method.backwardTree`, `problemStatementMarkdown`, `practiceExercises[].question.*`, `checkpointSteps`, `whatIfTwist` và `interactiveLab` (khác hẳn với `packages/content-cli/src/validate-packs.ts:10-109`). Admin có thể xuất bản một bài học chứa khối STEM hỏng JSON hoặc cây suy luận ngược có chu trình bên trong `problemTypes`!
- **Xung đột nghiêm trọng về song ngữ `vi` / `en`:** Tại `apps/web/src/AhademyAppShell.tsx:628-634`, khi chuyển sang tiếng Anh (`locale === "en"`), ứng dụng bỏ qua `viCatalogPacks` lấy từ server mà hợp nhất `loadStoredCustomConceptPacks()` với hằng số tĩnh `HIGH_SCHOOL_SEED_PACKS_EN`. Bất kỳ bài học THPT nào Admin xuất bản trên server đều biến mất hoặc sai ngôn ngữ khi học sinh đổi sang giao diện tiếng Anh.

### Kiến trúc Admin CMS đề xuất cho quy mô hàng trăm bài học THPT

1. **Vòng đời trạng thái rõ ràng và hẹn giờ xuất bản (P0).**
   - Trạng thái trên `concepts_index` đi qua 4 mức: `draft`, `in_review`, `published` và `archived` (kèm `scheduledPublishAt`).
   - Học sinh chỉ thấy phiên bản `publishedVersion` mới nhất; Admin có thể chỉnh sửa bản `draftVersion` song song mà không ảnh hưởng đến học sinh đang học bài đã xuất bản.
   - Đổi `upsertConceptPackInAtoms` sang quy trình async có chờ phản hồi RPC thực tế (`await callAhademyRpc`), loại bỏ việc coi `localStorage` của trình duyệt Admin là nguồn chân lý xuất bản.
2. **Khóa lạc quan chống ghi đè và Lịch sử phiên bản có Diff/Rollback (P0).**
   - Thêm `expectedVersion` (hoặc `etag`) vào payload của `UpsertConceptPackRpc`. Nếu phiên bản trên DB đã đổi do một Admin/Giáo viên khác vừa lưu trước đó, server trả lỗi có kiểu `ConceptVersionConflictError` kèm bản mới nhất để đối chiếu thay vì âm thầm ghi đè mất bài.
   - Thêm bảng `concept_revisions (revisionId, conceptId, locale, version, status, r2Key, authorId, changeSummary, createdAt)` trong Postgres. Mỗi lần xuất bản luôn ghi vào khóa R2 bất biến `concepts/{conceptId}/{locale}/v{version}.json` và giữ lại các bản trước để khôi phục 1 chạm (`RollbackConceptRevisionRpc`) kèm xem Diff Markdown/JSON giữa hai phiên bản.
3. **Cổng kiểm duyệt tự động trước khi xuất bản (Pre-Publish Validation Gate, P0).**
   - Đưa hàm kiểm tra đầy đủ từ `packages/content-cli/src/validate-packs.ts:10-109` (tái sử dụng chung trong `@ahademy/domain`) vào `AdminStore.upsertConceptPack` và chạy trước trên giao diện Admin.
   - Chặn xuất bản (`Publish`) nếu vi phạm: cây `BackwardTree` ở gốc hoặc bất kỳ `SolutionMethod` nào không hợp lệ; khối STEM fence lỗi Schema; công thức LaTeX lỗi cú pháp; ảnh dùng URL không vượt qua `sanitizeStemMarkdownUrl`; câu Phần III chuẩn 4 ô nhưng đáp án vượt 4 ký tự; bài thiếu ít nhất 1 `ProblemType` có bài tập; hoặc thiếu siêu dữ liệu Khối/Môn/Chương SGK.
4. **Giải quyết triệt để bài toán song ngữ `vi` / `en` (P0).**
   - Mở rộng `concepts_index` (hoặc tách bảng `concept_localizations`) có khóa `(conceptId, locale)` và trường `translationStatus: "synced" | "outdated" | "missing"`.
   - Khi Admin xuất bản bản `vi`, hệ thống đánh dấu bản `en` là `outdated` hoặc `missing`. Học sinh dùng giao diện tiếng Anh vẫn truy cập được bài học THPT mới qua cơ chế rơi về bản `vi` có gắn nhãn rõ ràng `"Bài học này hiện hiển thị bằng Tiếng Việt"` thay vì bị mất bài như `AhademyAppShell.tsx:628-634`. Đồng thời cung cấp công cụ dịch nháp hỗ trợ AI (BYOK) ngay trong Admin CMS để biên tập bản `en` nhanh hơn.
5. **Nhập liệu hàng loạt từ Markdown, JSON và DOCX/PDF (P1).**
   - Tận dụng 2 bộ phân tích đã có sẵn trong repo (`packages/domain/src/docx-exam-parser.ts` và `packages/domain/src/pdf-exam-parser.ts`, hiện mới dùng trong `AdminExamBuilder.tsx:8-9`) để Admin trích xuất nhanh câu hỏi từ file Word/PDF đề cương giáo viên rồi đẩy thẳng vào danh sách `practiceExercises` của một `ProblemType`.
   - Hỗ trợ nhập hàng loạt thư mục tệp Markdown + YAML frontmatter (khớp khuôn mẫu đặc tả chương trình THPT) vào trạng thái `draft` trong CMS kèm báo cáo lỗi từng tệp.
6. **Phân quyền biên tập viên / giáo viên xác thực (P1).**
   - Bảng `users` (`schema.ts:28-33`) và `admin-rpcs.ts:186-227` đã có sẵn quy trình xác thực giáo viên (`teacherVerificationStatus: "verified"`). Hiện giáo viên đã xác thực chưa có quyền tạo bản nháp bài học (`draft`) và gửi duyệt (`in_review`) cho Admin xuất bản. Bổ sung vai trò `content_reviewer` và quyền gửi duyệt cho `verified_teacher` giúp mở rộng quy mô sản xuất bài học cho đủ 3 khối 10, 11, 12.

## (f) Trải nghiệm học sinh, Mobile/Touch và Khả năng tiếp cận (Accessibility)

### Hiện trạng và các lỗi UX cụ thể phát hiện trong mã nguồn

1. **Bẫy cuộn trang (Scroll Trap) trên điện thoại với đồ thị `math-2d` (P0).** Tại `packages/ui/src/stem/StemMarkdownRenderer.tsx:2062`, thẻ `<svg>` của `Math2DChartCard` gắn cứng lớp `touch-none` trên toàn bộ chiều rộng `h-56 w-full`. Khi học sinh dùng điện thoại 375px vuốt dọc để đọc tiếp bài học mà ngón tay chạm vào đồ thị, trình duyệt bị chặn cuộn trang hoàn toàn. *Cách sửa:* mặc định trên thiết bị cảm ứng dùng `touch-pan-y` và chỉ bật `touch-none` khi học sinh nhấn nút `"Tương tác đồ thị"` hoặc thao tác 2 ngón.
2. **Vỡ dòng công thức nội dòng trên màn hình 375px (P0).** Tại `StemMarkdownRenderer.tsx:1068`, công thức `$...$` nội dòng dùng `inline-flex max-w-full overflow-x-auto align-middle`, khiến công thức dài bị đẩy xuống dòng riêng tạo khoảng trống xấu và sinh thanh cuộn ngang giữa câu. Sau khi hợp nhất về `ComarkMarkdownRenderer.tsx:570-590`, cần giữ inline math ở dạng `inline` tự nhiên, còn display math (`$$...$$`), bảng GFM và `variation-table` cần bọc hộp cuộn ngang có bóng mờ gợi ý cuộn (scroll fade indicator) và nút phóng to toàn màn hình.
3. **Độ tương phản Dark Mode cho ảnh đề thi và hình SVG (P1).**
   - `AdminExamBuilder.tsx:103` điền nền trắng cứng `#ffffff` khi nén trang đề thi sang WebP (`ctx.fillStyle = "#ffffff"`). Trong chế độ tối (`dark`), ảnh scan chữ đen nền trắng gây chói mắt. Cần cho phép học sinh bật tùy chọn lọc màu dịu cho trang đề scan (`dark:brightness-90` hoặc chế độ đảo màu thông minh cho tài liệu đen trắng).
   - Các khối SVG `bio-diagram`, `math-3d`, `cs-graph` (`StemMarkdownRenderer.tsx:2452-2876`) dùng `currentColor` nhưng một số phần tử tô đặc (`phenotype === "affected"`, dòng 2735) và nhãn đè lên nét vẽ không có viền nền `paintOrder: "stroke fill"` (chỉ có `math-2d` dòng 2218 dùng kỹ thuật này). Cần áp dụng thống nhất halo chữ `stroke="var(--color-card)"` và `paintOrder: "stroke fill"` cho toàn bộ nhãn SVG của mọi khối STEM.
4. **Thiếu phóng to toàn màn hình (Lightbox / Pinch-to-Zoom) cho sơ đồ phức tạp (P1).** Bảng biến thiên 5 cột, sơ đồ mạch điện nhiều nhánh, cấu trúc phân tử đa vòng và hình không gian 3D rất khó đọc trên màn hình rộng 375px. Mọi khối `<figure data-stem-block="...">` và bảng lớn cần có nút mở modal toàn màn hình hỗ trợ phóng to bằng cử chỉ 2 ngón hoặc nút `+/-`.
5. **Điều hướng bàn phím và WAI-ARIA trong `ConceptReader` (P1).** Các thanh chuyển đổi Dạng bài (`ConceptReader.tsx:939-962`), Phương pháp giải (dòng 990-1011), Cấp độ bài tập (dòng 1255-1299) và thanh bước học (dòng 735-800) đang là danh sách `<Button>` thường, chưa dùng `UiTabs` hoặc `UiSegmentedControl` từ `@ahademy/ui` (bao bọc `@ui-sdk/core`), nên chưa có `role="tablist"`, `aria-selected` và điều hướng phím mũi tên Trái/Phải. Ngoài ra `LogicTileSorterEditor` (`InteractiveLabDrill.tsx:546-601`) dùng HTML5 Drag-and-Drop không kéo được trên Safari iOS.
6. **Thiếu đánh dấu bài học, ghi chú cá nhân gắn theo mục và học ngoại tuyến PWA (P1-P2).**
   - `apps/web/index.html:9` đã có `<link rel="manifest" href="/site.webmanifest" />` và `apps/web/package.json:33` đã có `idb-keyval`, nhưng chưa có nút **"Lưu bài học để đọc ngoại tuyến"** (lưu `ConceptPack` + tài nguyên liên quan vào IndexedDB để ôn thi khi không có mạng).
   - Chưa có **Bookmark chuyên đề/dạng bài** và **Ghi chú nhanh theo từng dạng bài** (tận dụng chính `StemMarkdownEditor` sẵn có để học sinh ghi lại lỗi sai cá nhân ngay cạnh bài giảng).

## (g) SEO, liên kết sâu chia sẻ được và OpenGraph cho Zalo/Facebook

### Hiện trạng mã nguồn

- `apps/web/index.html:1-28` là vỏ SPA tĩnh duy nhất với thẻ `<title>Ahademy - Tư duy ngược STEM</title>`. Không có `meta description`, không có OpenGraph (`og:title`, `og:description`, `og:image`, `og:url`), không có `twitter:card`, không có `canonical`/`hreflang` và không có dữ liệu có cấu trúc JSON-LD.
- `apps/web/src/router.tsx:267-305` chỉ có route `/learn/$conceptId` và `/exam` (chưa có `/exam/$examId`, chưa có tham số tìm kiếm cho dạng bài, phương pháp hay câu hỏi cụ thể).

### Khoảng trống thị trường Việt Nam và đề xuất

Học sinh và giáo viên THPT Việt Nam chia sẻ bài học, công thức và câu hỏi khó chủ yếu qua **Zalo, Messenger và các nhóm Facebook ôn thi THPT**. Bot thu thập thẻ xem trước của Zalo và Facebook không chạy JavaScript của SPA, nên hiện tại mọi đường link chia sẻ đều chỉ hiện tiêu đề chung chung và không có ảnh minh họa.

1. **Deep link giữ trọn ngữ cảnh học tập (P0).**
   - Hỗ trợ query param đồng bộ URL tại `/learn/$conceptId?type={problemTypeId}&method={methodId}&section={intuition|methods|practice}&ex={exerciseId}` và thêm route `/exam/$examId?q={questionId}`.
   - Thêm nút **"Sao chép liên kết dạng bài này"** ngay đầu mỗi `ProblemType` và mỗi câu đề thi thật để học sinh gửi thẳng đúng dạng bài đang hỏi vào nhóm Zalo lớp.
2. **Chèn thẻ OpenGraph và SEO động tại biên (Edge HTML Rewriter / SSR Head, P1).**
   - Ở lớp Worker/Server phục vụ `index.html`, với các đường dẫn `/learn/:conceptId`, `/applications/:articleId`, `/exam/:examId`, truy vấn nhanh `concepts_index` / `exams_index` (có cache ngắn) để bơm trực tiếp vào `<head>`:
     - `<title>` và `og:title`: ví dụ `"Toán 12: Cực trị hàm bậc ba | 3 dạng bài, đa hướng giải và đề THPT 2025 | Ahademy"`.
     - `og:description`: tóm tắt câu hỏi thực tế, số dạng bài và số câu đề thật đi kèm.
     - `og:image`: trỏ tới endpoint sinh ảnh thẻ chia sẻ động `/og/lesson/{conceptId}.png` hiển thị môn học, khối lớp, tên chuyên đề và thẻ SGK.
     - Thẻ `canonical`, `hreflang="vi"` / `hreflang="en"` và JSON-LD (`LearningResource`, `BreadcrumbList`, `FAQPage` cho các câu hỏi ELI5/bẫy thường gặp).
3. **Sitemap động cho bài đã xuất bản (P1).** Xuất `/sitemap.xml` trực tiếp từ các bản ghi `status = 'published'` trong `concepts_index` và `exams_index` để Google lập chỉ mục toàn bộ hàng trăm chuyên đề lớp 10-12.

## (h) Phân tích dữ liệu và vận hành nội dung (Analytics và Content Operations)

### Hiện trạng mã nguồn

- `packages/database/src/schema.ts` chỉ lưu tiến độ cá nhân học sinh (`concept_mastery`, `exam_attempts`, `studio_quiz_attempts`). Không có bảng tổng hợp phản hồi bài học hay sự kiện hành vi học tập theo từng dạng con.
- `apps/server/src/domains/progress/progress-store.ts` và `packages/domain/src/rpc/progress-rpcs.ts` chỉ phục vụ truy vấn cho từng học sinh đang đăng nhập, không có RPC thống kê tổng hợp cho Admin.
- `apps/web/src/router.tsx:168-176` chỉ có 4 mục quản trị (`lessons`, `exams`, `storage`, `moderation`), hoàn toàn thiếu mục `analytics` / `content-ops`.

### Bảng điều khiển Content Operations cần xây dựng

1. **Bản đồ nhiệt độ phủ chương trình THPT lớp 10-12 (Syllabus Coverage Heatmap, P0).**
   - Hiển thị ma trận `(Khối 10 / 11 / 12) x (Môn học & Định hướng CS/ICT) x (Chương SGK)`.
   - Phân màu rõ 5 trạng thái: `Chưa có bài`, `Đang soạn nháp`, `Thiếu bài tập đủ 4 mức NB-TH-VD-VDC`, `Thiếu câu đề thi thật`, `Đạt chuẩn xuất bản`. Giúp đội biên soạn điều phối nguồn lực đúng các chương có trọng số thi cao nhất trước các mốc giữa kỳ, cuối kỳ và kỳ thi Tốt nghiệp THPT.
2. **Bảng xếp hạng điểm nghẽn sư phạm theo từng Dạng con (Sub-type Friction Leaderboard, P0).**
   - **Tỷ lệ bấm "Chưa rõ lắm" cao nhất:** Xếp hạng theo `(conceptId, problemTypeId, lessonVersion)` kèm phân bổ lý do (nhảy bước giải, lỗi LaTeX, thiếu Casio, quá khó).
   - **Tỷ lệ sai cao nhất theo bước tư duy ngược và bài tập:** Tổng hợp `failedNodeId` và `exerciseId` trên toàn bộ học sinh để chỉ đích danh bước suy luận nào hoặc bẫy nào khiến hơn 60% học sinh sập bẫy.
   - **Tỷ lệ mở Gia sư AI bất thường:** Nếu một bước giải mẫu hoặc 1 câu bài tập có tỷ lệ bấm `"Hỏi Gia sư AI"` cao đột biến so với trung bình cùng chuyên đề, đó là dấu hiệu rõ nhất cho thấy lời giải viết bị tắt bước và cần biên tập lại.
   - **Phễu hoàn thành bài học (Lesson Funnel).** Theo dõi tỷ lệ chuyển đổi tuần tự qua 6 mốc: vào bài, xem ELI5 và Lab, đọc Đa phương pháp, làm ít nhất 1 bài tập, hoàn thành đủ 3 cấp độ và mở Studio.
3. **Hàng đợi xử lý chất lượng và đóng góp cộng đồng theo SLA (Quality & Contribution Triage Queue, P1).**
   - Tự động phân luồng hàng đợi Admin theo mức độ khẩn: `P0` báo sai đáp án / hỏng hiển thị công thức (mục tiêu xử lý dưới 24 giờ), `P1` bài có tỷ lệ `"Chưa rõ lắm" > 25%`, `P2` đóng góp cách giải mới / ẩn dụ mới / câu đề thi mới từ cộng đồng.
   - Theo dõi số đóng góp được gộp mỗi tuần, thời gian duyệt trung bình và điểm cải thiện tỷ lệ `"Hữu ích"` sau khi xuất bản phiên bản `v(n+1)` của bài học.

## Tổng hợp các điểm mù nguy hiểm nhất cần xử lý sớm (Top P0)

| STT | Điểm mù phát hiện | Hậu quả nếu bỏ sót | Tệp cần nâng cấp |
| --- | --- | --- | --- |
| 1 | `exam-scoring.ts:179` gán cứng `0.5` điểm cho mọi câu Phần III | Tính sai tổng điểm toàn bộ đề Vật lí, Hóa học, Sinh học thành 11,5/10 điểm thay vì 10,0/10. | `packages/domain/src/exam-scoring.ts` |
| 2 | `in-memory-admin-store.ts:75-85` chỉ validate 4 trường Markdown đầu bài | Admin có thể xuất bản bài học có `BackwardTree` chu trình hoặc khối STEM lỗi JSON bên trong `problemTypes` và `practiceExercises`. | `apps/server/src/domains/admin/in-memory-admin-store.ts`, `packages/domain/src/curriculum.ts` |
| 3 | `AhademyAppShell.tsx:628-634` và `schema.ts:104-129` không có chiến lược song ngữ cho CMS | Bài học THPT Admin tạo trên server bị mất hoặc lệch khi người dùng chuyển sang giao diện tiếng Anh. | `packages/database/src/schema.ts`, `apps/web/src/AhademyAppShell.tsx` |
| 4 | `concepts_index` không có trạng thái Draft/Published, không có Revision và không có Optimistic Locking | Hai biên tập viên ghi đè mất bài của nhau; sửa lỗi trực tiếp lên bài đang học không thể hoàn tác. | `packages/database/src/schema.ts`, `packages/domain/src/rpc/admin-rpcs.ts` |
| 5 | Không có bảng `exam_questions_index` và thiếu siêu dữ liệu nguồn đề / mức độ NB-TH-VD-VDC / `problemTypeId` | Không thể hiện mục "Câu đề thi THPT/ĐGNL thật tương ứng" ở chân bài học nếu không đọc toàn bộ R2. | `packages/database/src/schema.ts`, `packages/domain/src/curriculum.ts` |
| 6 | Không có cấu trúc ánh xạ 3 bộ SGK (KNTT/CTST/CD), Chuyên đề 35 tiết và nhánh Tin học CS/ICT | Học sinh không tìm thấy đúng chương sách đang học hoặc ôn nhầm phạm vi thi Tốt nghiệp THPT 2025. | `packages/domain/src/curriculum.ts`, `packages/database/src/schema.ts` |
| 7 | Không có giả lập 4 ô tô Phần III và thiếu giải thích riêng từng mệnh đề a/b/c/d Phần II | Học sinh mất điểm oan trong phòng thi thật vì điền quá 4 ký tự, sai dấu phẩy/chấm hoặc không hiểu rõ từng ý sai trong câu Đúng/Sai. | `apps/web/src/ExamSimulator.tsx`, `apps/web/src/ConceptReader.tsx`, `packages/domain/src/curriculum.ts` |
| 8 | `ConceptReader` thiếu hoàn toàn chân bài học (Helpful 2 bước, Đóng góp 4 loại có Merge 1 chạm, Bài tương tự, Đề thật) và `Math2DChartCard` gắn `touch-none` chặn cuộn trên điện thoại | Mất vòng lặp cải tiến chất lượng nội dung từ học sinh thật và gây khó chịu nghiêm trọng trên màn hình 375px. | `apps/web/src/ConceptReader.tsx`, `packages/ui/src/stem/StemMarkdownRenderer.tsx`, `packages/domain/src/rpc/community-rpcs.ts` |
