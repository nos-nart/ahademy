# Thiết kế Giai đoạn 1: Khung điều hướng Môn học - Topic - Dạng bài, Bài tập phân tầng đa phương pháp và Trình quản trị Bài học (Admin Lesson Builder)

## 1. Mục tiêu và Bài toán cần giải quyết

### Mục tiêu của người dùng
Xây dựng lại trang chủ Học tập (`learn` tab) và bổ sung trình quản trị bài học (`AdminLessonBuilder`) trong ứng dụng Ahademy để:
1. Học sinh chọn **Môn học** qua Dropdown, duyệt danh sách các **Chuyên đề (Topic)** thuộc môn đó (ví dụ tiêu biểu: chuyên đề **Cân bằng hóa học** của môn Hóa học), và chọn từng **Dạng bài (`ProblemType`)**.
2. Ở mỗi chuyên đề và dạng bài, học sinh tiếp cận kiến thức theo thứ tự trực quan: **Giải thích ELI5** (giải thích đơn giản như cho người mới bắt đầu), **Ẩn dụ đời thường (`AnalogyBlock`)**, **Hiện tượng thực tế (`RealWorldHook`)**, và **Đa hướng tiếp cận (`SolutionMethod`)** kèm bài toán mẫu và cây suy luận ngược (`BackwardStepperDrill`).
3. Ngay dưới phần phương pháp của mỗi dạng bài là **Thang bài tập thực hành từ đơn giản đến nâng cao** mở sẵn ở 3 mức độ: **Cơ bản (`basic`)**, **Vận dụng (`intermediate`)**, và **Nâng cao (`advanced`)**.
4. Hệ thống kiểm tra câu trả lời của học sinh theo 3 lớp: kiểm tra từng bước suy luận trung gian (`PracticeCheckpointStep`), chấm đáp án tất định tức thì qua `scoreExamQuestion` (Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 mệnh đề, Trả lời ngắn điền số kèm sai số `tolerance`), hiển thị thẻ đối chiếu **Nhiều cách giải (Cách 1, Cách 2...)** cho chính bài tập vừa làm, và nút nhờ Gia sư AI (BYOK) nhận xét lời giải tự luận.
5. Quản trị viên (Admin) có thể trực tiếp **Thêm mới, Chỉnh sửa, Nhập/Xuất JSON và Xóa/Khôi phục các Bài học (`ConceptPack`), Dạng bài (`ProblemType`), Phương pháp giải (`SolutionMethod`) và Bài tập (`PracticeExercise`)** ngay trên giao diện Admin mà không cần sửa mã nguồn `seed-packs.ts`.

### Vấn đề của hệ thống hiện tại
- `apps/web/src/AhademyAppShell.tsx` đang hiển thị một hàng nút phẳng gồm các gói dữ liệu tĩnh từ `HIGH_SCHOOL_SEED_PACKS` mà không có bộ lọc Dropdown theo Môn học và Chuyên đề.
- `apps/web/src/ConceptReader.tsx` đặt phần hiện tượng thực tế và ẩn dụ ở cuối trang, thiếu mục giải thích ELI5 ở đầu bài, và mỗi dạng bài mới chỉ có 1 ví dụ mẫu duy nhất mà chưa có danh sách bài tập tự luyện từ cơ bản đến nâng cao.
- Dù `packages/domain/src/rpc/admin-rpcs.ts` và `apps/server/src/admin-service.ts` đã định nghĩa `UpsertConceptPackRpc`, phía giao diện web chưa có `conceptCatalogAtom` để lưu trữ động và chưa có màn hình `AdminLessonBuilder` cho phép Admin thêm hoặc sửa chuyên đề, dạng bài, cách giải và bài tập.

---

## 2. Kiến trúc Mô hình Dữ liệu Miền (`@ahademy/domain`)

Toàn bộ mở rộng được định nghĩa trong `packages/domain/src/curriculum.ts` bằng `Effect Schema` và tuân thủ `exactOptionalPropertyTypes: true`.

### 2.1. Khối giải thích ELI5 (`Eli5Block`)
```ts
export const Eli5Block = Schema.Struct({
	summaryQuestion: Schema.String,
	bodyMarkdown: Schema.String
})
export type Eli5Block = typeof Eli5Block.Type
```

### 2.2. Mô hình Bài tập phân tầng và Đa cách giải (`PracticeExercise`)
Để tái sử dụng hoàn toàn bộ máy chấm điểm tất định `matchExamQuestion` và `scoreExamQuestion` trong `packages/domain/src/exam-scoring.ts`, chúng ta định nghĩa các câu hỏi tự luyện thông qua cùng kiểu hợp phân biệt `ExamQuestion` (`MultipleChoiceQuestion | TrueFalseClusterQuestion | ShortResponseQuestion`):

```ts
export const PracticeDifficulty = Schema.Literals([
	"basic",
	"intermediate",
	"advanced"
])
export type PracticeDifficulty = typeof PracticeDifficulty.Type

export const PracticeCheckpointStep = Schema.Struct({
	stepId: Schema.String,
	promptMarkdown: Schema.String,
	options: Schema.Tuple([
		Schema.String,
		Schema.String,
		Schema.String,
		Schema.String
	]),
	correctOptionIndex: Schema.Literals([0, 1, 2, 3]),
	explanationMarkdown: Schema.String
})
export type PracticeCheckpointStep = typeof PracticeCheckpointStep.Type

export const PracticeSolutionMethod = Schema.Struct({
	methodId: Schema.String,
	label: Schema.String,
	whenToUse: Schema.String,
	comparisonNote: Schema.String,
	steps: Schema.Array(ForwardStep)
})
export type PracticeSolutionMethod = typeof PracticeSolutionMethod.Type

export const PracticeExercise = Schema.Struct({
	exerciseId: Schema.String,
	difficulty: PracticeDifficulty,
	title: Schema.String,
	question: ExamQuestion,
	checkpointSteps: Schema.optional(Schema.Array(PracticeCheckpointStep)),
	solutionMethods: Schema.Array(PracticeSolutionMethod)
})
export type PracticeExercise = typeof PracticeExercise.Type
```

> **Lưu ý tổ chức module trong `@ahademy/domain`:** Để tránh vòng lặp phụ thuộc giữa `curriculum.ts` và `rpc/admin-rpcs.ts`, các schema câu hỏi `MultipleChoiceQuestion`, `TrueFalseClusterQuestion`, `ShortResponseQuestion`, và `ExamQuestion` được đặt tại `packages/domain/src/curriculum.ts` (hoặc tái xuất từ `curriculum.ts` sang `rpc/admin-rpcs.ts` và `exam-scoring.ts`), giữ nguyên mọi tên export công khai của `@ahademy/domain`.

### 2.3. Mở rộng `ProblemType` và `ConceptPack`
- `ProblemType` bổ sung trường tùy chọn:
  - `practiceExercises: Schema.optional(Schema.Array(PracticeExercise))`
- `ConceptPack` bổ sung trường tùy chọn:
  - `eli5Block: Schema.optional(Eli5Block)`

---

## 3. Nội dung Chuyên đề mẫu "Cân bằng hóa học" (`@ahademy/content-cli`)

Trong `packages/content-cli/src/seed-packs.ts`, chúng ta bổ sung gói chuyên đề mẫu `chem-11-chemical-equilibrium` vào cả `HIGH_SCHOOL_SEED_PACKS` (tiếng Việt có dấu đầy đủ) và `HIGH_SCHOOL_SEED_PACKS_EN` (tiếng Anh đối xứng), đồng thời bổ sung `eli5Block` và `practiceExercises` cho các chuyên đề hiện có:

- **Thông tin định danh:**
  - `conceptId`: `"chem-11-chemical-equilibrium"`
  - `subject`: `"chemistry"`, `gradeOrTrack`: `"grade_11"`, `topicSlug`: `"can-bang-hoa-hoc"`
  - `title`: `"Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier"`
- **Trực giác đầu bài (`eli5Block`, `analogyBlock`, `realWorldHook`):**
  - `eli5Block`: Giải thích trạng thái cân bằng động giống như hai nhóm học sinh chuyền bóng qua lại giữa hai sân với tốc độ bằng nhau nên số bóng ở mỗi sân không đổi dù bóng vẫn bay liên tục.
  - `analogyBlock`: Liên tưởng bước đi bộ ngược chiều trên thang cuốn đang chạy với cùng vận tốc.
  - `realWorldHook`: Giải thích vì sao nhà máy sản xuất phân đạm $\text{NH}_3$ theo quy trình Haber-Bosch phải nén áp suất cao khoảng $200\text{ atm}$ và làm lạnh tách $\text{NH}_3$ liên tục.
- **Các Dạng bài (`problemTypes`) và Đa hướng tiếp cận (`methods`):**
  - **Dạng 1 (`chem-eq-type-1-le-chatelier`):** Dự đoán chiều chuyển dịch cân bằng khi thay đổi nhiệt độ, áp suất, nồng độ.
    - *Cách 1:* Suy luận theo khẩu quyết nguyên lý Le Chatelier (Tăng giảm, Giảm tăng; Tăng nhiệt thu, Giảm nhiệt tỏa).
    - *Cách 2:* So sánh thương số phản ứng $Q_c$ với hằng số cân bằng $K_c$ khi thay đổi nồng độ hoặc thể tích bình.
    - *Bài tập 3 cấp độ (`practiceExercises`):*
      - Cơ bản: Trắc nghiệm xác định chiều chuyển dịch của hệ $\text{N}_2(g) + 3\text{H}_2(g) \rightleftharpoons 2\text{NH}_3(g)$ ($\Delta_r H^\circ_{298} < 0$) khi tăng áp suất.
      - Vận dụng: Câu hỏi Đúng/Sai 4 mệnh đề phân tích tác động đồng thời của nhiệt độ, áp suất, chất xúc tác và nồng độ lên cân bằng tổng hợp $\text{SO}_3$.
      - Nâng cao: Bài toán trả lời ngắn xác định số hệ phản ứng trong 5 hệ cho trước bị chuyển dịch theo chiều thuận khi giảm thể tích bình xuống một nửa.
  - **Dạng 2 (`chem-eq-type-2-kc-yield`):** Tính hằng số cân bằng $K_c$ và hiệu suất phản ứng thuận nghịch.
    - *Cách 1:* Lập bảng 3 dòng chuẩn tự luận (Ban đầu - Phản ứng - Cân bằng) theo nồng độ mol/L.
    - *Cách 2:* Phương pháp giải nhanh bằng độ biến thiên số mol khí $\Delta n_{\text{khí}}$ và bảo toàn nguyên tố.
    - *Bài tập 3 cấp độ (`practiceExercises`):*
      - Cơ bản: Tính $K_c$ của phản ứng $\text{H}_2 + \text{I}_2 \rightleftharpoons 2\text{HI}$ khi biết nồng độ lúc cân bằng (kèm bước kiểm tra trung gian `checkpointSteps` chọn biểu thức $K_c$ đúng).
      - Vận dụng: Bài toán điền đáp số ngắn tính nồng độ cân bằng và $K_c$ khi cho số mol ban đầu và hiệu suất $H\%$, có 2 cách giải đối chiếu.
      - Nâng cao: Bài toán điền đáp số ngắn tính $K_c$ từ tỉ khối hỗn hợp khí trước và sau khi đạt cân bằng, đối chiếu Cách 1 (Bảng 3 dòng) và Cách 2 (Bảo toàn khối lượng khí $M_{\text{trước}} / M_{\text{sau}} = n_{\text{sau}} / n_{\text{trước}}$).

---

## 4. Giao diện Trang chủ Học tập và Kiểm tra Đáp án (`apps/web`)

### 4.1. Bộ điều hướng Môn học và Chuyên đề trong `AhademyAppShell.tsx`
- Ở đầu tab `learn`, hiển thị thanh chọn gồm:
  1. **Dropdown Môn học (`data-slot="learn-subject-select"`):** Cho phép chọn `"all"` (Tất cả môn học) hoặc một môn cụ thể (`chemistry`, `math`, `physics`, `biology`, `informatics`, `natural_science`, `technology`) hiển thị tên tiếng Việt chuẩn từ `SUBJECT_VI_LABELS`.
  2. **Danh sách Chuyên đề / Topic (`data-slot="learn-topic-selector"`):** Hiển thị các thẻ chuyên đề thuộc môn đã chọn, lấy từ `useConceptCatalogResult()` trong `ahademy-atoms.ts`. Khi đổi môn học, nếu chuyên đề đang chọn không thuộc môn mới, hệ thống tự động chọn chuyên đề đầu tiên của môn đó.
  3. **Nút tắt sang Trình quản lý Bài học (`data-slot="open-admin-lesson-builder-btn"`):** Cho phép chuyển nhanh sang khu vực Admin để thêm hoặc sửa chuyên đề.

### 4.2. Bố cục 3 Khu vực trong `ConceptReader.tsx`
1. **Khu vực 1 - Bản chất trực quan (`data-slot="concept-intuition-section"`):**
   - Đưa lên ngay đầu bài học để học sinh hiểu bản chất trước khi nhìn công thức.
   - Hiển thị 3 thẻ: **Giải thích ELI5 (`data-slot="concept-eli5-card"`)**, **Ẩn dụ đời thường (`data-slot="concept-analogy-card"`)**, và **Hiện tượng thực tế (`data-slot="concept-real-world-card"`)**.
2. **Khu vực 2 - Dạng bài & Đa hướng tiếp cận (`data-slot="problem-solving-workspace"`):**
   - Thanh chọn Dạng bài (`data-slot="problem-type-selector"`).
   - Hiển thị dấu hiệu nhận biết, đề bài ví dụ tiêu biểu, các nút chuyển đổi giữa các phương pháp giải (`data-slot="solution-method-tabs"`), bảng so sánh Khi nào nên dùng & Độ phức tạp, cùng khung thực hành suy luận ngược `<BackwardStepperDrill resetKey={activeResetKey} tree={activeTree} forwardExecution={activeForwardExecution} />`.
3. **Khu vực 3 - Thang bài tập thực hành từ Đơn giản đến Nâng cao (`data-slot="practice-ladder-section"`):**
   - **Bộ lọc cấp độ mở sẵn (`data-slot="practice-difficulty-tabs"`):** Gồm `Tất cả`, `Cơ bản`, `Vận dụng`, `Nâng cao` kèm số câu đã hoàn thành đúng trên tổng số câu. Học sinh có thể làm tuần tự từ Cơ bản lên Nâng cao hoặc chọn bất kỳ mức độ nào.
   - **Khung làm bài và kiểm tra từng bước (`data-slot="practice-exercise-card"`):**
     - Nếu bài tập có `checkpointSteps`, học sinh có thể bấm **Kiểm tra từng bước suy luận** (`data-slot="toggle-checkpoint-steps-btn"`) để trả lời từng câu hỏi gợi ý công thức/đại lượng trung gian và nhận phản hồi đúng/sai ngay tại bước đó.
     - Khung nhập đáp án chính hiển thị đúng giao diện theo `matchExamQuestion(exercise.question, ...)`:
       - `MultipleChoiceQuestion`: 4 nút lựa chọn A, B, C, D.
       - `TrueFalseClusterQuestion`: 4 mệnh đề a, b, c, d với nút chọn Đúng / Sai cho từng ý.
       - `ShortResponseQuestion`: Ô nhập đáp số ngắn (`Input`) hỗ trợ cả dấu chấm và dấu phẩy thập phân, kèm nút **Kiểm tra đáp án** (`data-slot="check-practice-answer-btn"`).
   - **Phản hồi chấm điểm và Đa cách giải (`data-slot="practice-verification-feedback"`):**
     - Khi bấm **Kiểm tra đáp án**, hệ thống gọi `scoreExamQuestion(exercise.question, currentAnswer)` để hiển thị trạng thái **Chính xác** hoặc **Chưa chính xác (Thử lại hoặc Xem gợi ý)**.
     - Khi học sinh trả lời đúng hoặc bấm **Xem lời giải đa phương pháp** (`data-slot="reveal-practice-methods-btn"`), hệ thống hiển thị các tab **Cách 1**, **Cách 2**... từ `exercise.solutionMethods` kèm ghi chú so sánh ưu/nhược điểm và các bước biến đổi KaTeX chi tiết.
     - Hiển thị nút **Nhờ Gia sư AI (BYOK) nhận xét cách giải của em** (`data-slot="practice-ask-ai-btn"`) để mở `ByokHomeworkSolverDrawer` với ngữ cảnh câu hỏi đang làm.

---

## 5. Trình Soạn thảo Bài học cho Admin (`AdminLessonBuilder`) và Đồng bộ Trạng thái

### 5.1. Quản lý trạng thái Bài học trong `apps/web/src/state/ahademy-atoms.ts`
- Bổ sung khóa lưu trữ `PUBLISHED_CONCEPTS_STORAGE_KEY = "ahademy:published-concepts:v1"`.
- Tạo `conceptCatalogAtom` giữ danh sách `ReadonlyArray<ConceptPack>` đang hoạt động.
- Hàm `loadConceptCatalogFromStorage(seedPacks)` đọc mảng `ConceptPack` do Admin lưu từ `localStorage`, giải mã an toàn qua `Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Array(ConceptPack)))`, và hợp nhất với `seedPacks`:
  - Các gói do Admin chỉnh sửa trùng `conceptId` với gói seed sẽ thay thế gói seed tương ứng.
  - Các gói có `conceptId` mới do Admin tạo sẽ được thêm vào danh mục.
- Hàm `upsertConceptPackInAtoms(registry, pack)`:
  - Lưu gói `pack` vào `localStorage` và cập nhật `conceptCatalogAtom` ngay lập tức.
  - Gửi yêu cầu đồng bộ `dispatchAhademyRpc("UpsertConceptPack", { actorUserId: "admin-1", pack })` tới backend.
- Hàm `deleteConceptPackFromAtoms(registry, conceptId)`:
  - Xóa bản ghi tùy chỉnh khỏi `localStorage` (nếu là bài học tự tạo thì xóa hẳn; nếu là bản ghi đè của seed thì khôi phục về bản seed gốc) và cập nhật `conceptCatalogAtom`.

### 5.2. Đồng bộ `AdminStore` và `CurriculumStore` trên Server (`apps/server`)
- Trong `apps/server/src/admin-service.ts`, khi thực thi `upsertConceptPack`:
  - Kiểm tra `validateBackwardTree(pack.backwardTree)`.
  - Kiểm tra `validateMarkdownStemBlocks` cho `realWorldHook.explanationMarkdown`, `analogyBlock.bodyMarkdown`, và `eli5Block.bodyMarkdown` (nếu có).
- Trong `apps/server/src/curriculum-service.ts` và `apps/server/src/worker.ts`, cho phép chia sẻ Map dữ liệu bài học hoặc cập nhật trực tiếp để các lệnh gọi `ListConcepts` và `GetConceptPack` qua RPC luôn trả về gói bài học mới nhất mà Admin đã `UpsertConceptPack`.

### 5.3. Giao diện `apps/web/src/AdminLessonBuilder.tsx`
- Mở rộng `AdminWorkspaceSection` trong `apps/web/src/AhademyAppShell.tsx` thành `"lessons" | "exams" | "storage" | "moderation"` và thêm mục điều hướng **Soạn & Quản lý Bài học** (`data-slot="admin-nav-lessons"`) vào `AdminSidebar`.
- Trong `AdminLessonBuilder.tsx`, Admin có các chức năng:
  1. **Danh sách Chuyên đề hiện có (`data-slot="admin-lesson-catalog-list"`):** Lọc theo môn học, bấm **Tạo Chuyên đề mới** (`data-slot="admin-create-lesson-btn"`), bấm **Chỉnh sửa** (`data-slot="admin-edit-lesson-btn"`) trên bất kỳ chuyên đề nào, hoặc bấm **Xóa / Khôi phục gốc** (`data-slot="admin-delete-lesson-btn"`).
  2. **Biểu mẫu Chuyên đề và Trực giác:** Chỉnh sửa `conceptId`, `subject`, `gradeOrTrack`, `topicSlug`, `title`, cùng nội dung `eli5Block`, `analogyBlock`, và `realWorldHook`.
  3. **Trình biên tập Dạng bài, Đa phương pháp và Bài tập 3 cấp độ:**
     - Thêm, sửa, xóa `ProblemType` (mã dạng, tiêu đề, dấu hiệu nhận biết, đề bài mẫu).
     - Trong mỗi dạng bài: thêm, sửa, xóa `SolutionMethod` (tên cách giải, khi nào dùng, so sánh độ phức tạp, các bước giải).
     - Trong mỗi dạng bài: thêm, sửa, xóa `PracticeExercise` (chọn mức độ `Cơ bản` / `Vận dụng` / `Nâng cao`, chọn loại câu hỏi `Trắc nghiệm` / `Đúng-Sai` / `Trả lời ngắn`, nhập đề bài, đáp án đúng, và các cách giải cho bài tập đó).
  4. **Nhập / Xuất JSON nhanh (`data-slot="admin-lesson-json-panel"`):** Cho phép xuất chuyên đề hiện tại ra JSON hoặc dán JSON `ConceptPack` để nhập nhanh hàng loạt dạng bài và bài tập, có kiểm tra hợp lệ qua `ConceptPack` Schema và `validateBackwardTree` trước khi lưu.
  5. **Nút Lưu & Xuất bản Bài học (`data-slot="admin-save-lesson-btn"`):** Kiểm tra dữ liệu biên, hiển thị thông báo trạng thái thành công hoặc lỗi tiếng Việt rõ ràng, và cung cấp nút **Mở xem trên Trang Học tập** để kiểm tra ngay.

---

## 6. Kế hoạch Kiểm thử

1. **`packages/domain/test/`:**
   - Kiểm thử giải mã `ConceptPack` có `eli5Block` và `ProblemType` có `practiceExercises` ở cả 3 mức độ `basic`, `intermediate`, `advanced`.
   - Kiểm thử chấm điểm tất định cho bài tập tự luyện qua `scoreExamQuestion`.
2. **`packages/content-cli/test/validate-packs.test.ts`:**
   - Xác nhận gói `chem-11-chemical-equilibrium` (Cân bằng hóa học) có mặt trong cả `HIGH_SCHOOL_SEED_PACKS` và `HIGH_SCHOOL_SEED_PACKS_EN`, hợp lệ về `BackwardTree`, đầy đủ dấu tiếng Việt và có các bài tập phân tầng đa cách giải.
3. **`apps/web/test/AhademyAppShell.test.tsx`:**
   - Kiểm thử luồng Học sinh: Chọn môn **Hóa học** từ Dropdown -> chọn chuyên đề **Cân bằng hóa học** -> xem **ELI5** & **Analogy** -> chọn Dạng bài & chuyển đổi giữa **Cách 1** và **Cách 2** -> làm bài tập ở thang **Cơ bản / Vận dụng / Nâng cao**, kiểm tra từng bước trung gian, bấm **Kiểm tra đáp án** nhận kết quả đúng/sai tức thì và mở xem nhiều cách giải cho bài tập đó.
   - Kiểm thử luồng Admin: Mở tab Admin -> chọn **Soạn & Quản lý Bài học** -> tạo mới hoặc chỉnh sửa một chuyên đề cùng dạng bài và bài tập -> bấm **Lưu & Xuất bản Bài học** -> quay lại trang Học tập và xác nhận chuyên đề mới hiển thị ngay trong Dropdown môn học tương ứng.
