---
topicId: inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
subject: informatics
grade: 12
chapterNumber: 4
title: Định hướng chuyên sâu CS (Mô phỏng, Khoa học dữ liệu, Học máy), ICT (Dự án trang web, Bảo trì hệ thống) và Hướng nghiệp Tin học
gdpt2018Textbooks:
  - "Kết nối tri thức với cuộc sống (Chủ đề 5: Hướng nghiệp với Tin học; Nhánh CS Chủ đề 6: Máy tính và Khoa học dữ liệu; Nhánh ICT Chủ đề 6: Thực hành tạo trang web và quản trị dự án số)"
  - "Chân trời sáng tạo (Chủ đề G: Hướng nghiệp với Tin học; Nhánh CS Chủ đề FCS: Mô phỏng, Khoa học dữ liệu và Học máy; Nhánh ICT Chủ đề FICT: Thực hành thiết kế trang web hoàn chỉnh)"
  - "Cánh diều (Chủ đề G: Hướng nghiệp với Tin học; Nhánh CS Chủ đề FCS: Mô phỏng kỹ thuật, Phân tích dữ liệu và Học máy; Nhánh ICT Chủ đề FICT: Bảo trì máy tính, Cài đặt mạng và Dự án làm web)"
examWeight: "THPT Tin học: 18-24% (Chủ đề G Hướng nghiệp chiếm 2-3 câu Phần I; Nhánh CS hoặc ICT chiếm trọng tâm trong 2 câu Phần II riêng = 2,0 điểm cùng kiến thức lớp 11)"
estimatedStudyHours: 24
prerequisites:
  - inf-10-04-lap-trinh-python-co-ban
  - inf-11-02-co-so-du-lieu-quan-he-va-sql
  - inf-11-03-cs-cau-truc-du-lieu-va-thuat-toan
  - inf-11-04-ict-thuc-hanh-he-quan-tri-csdl
  - inf-12-01-tri-tue-nhan-tao-va-ung-dung
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
  - inf-12-03-tao-trang-web-html-va-css
unlocks:
  - university-cs-ai-data-science
  - university-it-web-systems
---

# Định hướng chuyên sâu CS (Mô phỏng, Khoa học dữ liệu, Học máy), ICT (Dự án trang web, Bảo trì hệ thống) và Hướng nghiệp Tin học

## 1. Bắt đầu nhẹ nhàng: Mảnh ghép cuối cùng nối THPT với nghề nghiệp thực tế

Đây là chương khép lại toàn bộ hành trình Tin học phổ thông và nối thẳng kiến thức của em ra thế giới nghề nghiệp thật. Vì trong tên chương xuất hiện rất nhiều thuật ngữ hiện đại như "Mô phỏng Monte Carlo", "Khoa học dữ liệu", "Học máy", "Ma trận nhầm lẫn", rồi lại có cả "Dự án trang web" và "Bảo trì máy tính", nhiều bạn sẽ thấy hơi ngợp nếu tưởng mình phải học hết tất cả mọi thứ cùng lúc.

Thật ra, chương này được thiết kế cực kỳ gọn gàng theo đúng nhánh thi em đã chọn:
- **Phần chung cho tất cả mọi người (Chủ đề G: Hướng nghiệp với Tin học):** Giúp em nhìn rõ bản đồ các nghề Tin học được chia thành hai nhóm chính là **Nhóm nghề Dịch vụ** (như sửa chữa, bảo trì máy tính) và **Nhóm nghề Quản trị, Phát triển phần mềm và Dữ liệu** (như quản trị mạng, bảo mật, phát triển phần mềm, phân tích dữ liệu, kỹ sư AI).
- **Nếu em theo nhánh Khoa học máy tính (CS):** Em sẽ bước sang cách lập trình mới rất thú vị: thay vì viết luật cứng cho máy làm theo từng bước, em cho máy **mô phỏng thế giới thật** bằng số ngẫu nhiên (như tung hàng nghìn hạt ngẫu nhiên để ước lượng số $\pi$) hoặc **tự rút ra quy luật từ dữ liệu** (Học máy: phân loại bằng k-NN, phân cụm k-Means, đánh giá mô hình bằng tập Train/Test và Ma trận nhầm lẫn giống hệt cách ôn thi rồi mới bước vào phòng thi thật).
- **Nếu em theo nhánh Tin học ứng dụng (ICT):** Em không chỉ biết viết lẻ từng thẻ HTML nữa mà sẽ đóng vai người kiến trúc sư quy hoạch **một trang web dự án hoàn chỉnh** (đủ 5 vùng chuẩn, menu nhất quán, tối ưu ảnh, xem đẹp trên điện thoại), đồng thời nắm quy trình **bảo trì hệ thống** an toàn để máy tính và mạng văn phòng chạy bền bỉ.

Em có thể tập trung sâu vào phần Hướng nghiệp chung cùng các tab thuộc đúng nhánh mình đăng ký thi THPT (2 câu Phần II riêng = 2,0 điểm), hoặc xem thêm nhánh còn lại để mở rộng góc nhìn ngành nghề.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều tách rành mạch phần chung Chủ đề G với hai nhánh phân hóa CS và ICT:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách thành 2 sách Tin học 12 CS và Tin học 12 ICT. Sách CS dạy sâu mô phỏng số (ước lượng $\pi$ bằng Monte Carlo, mô phỏng giao thông/sinh học), Khoa học dữ liệu (dữ liệu lớn 3V/5V) và Học máy (Hồi quy, Phân lớp, Phân cụm k-Means, đánh giá mô hình). Sách ICT dạy thiết kế trang web dự án bằng **Mobirise** kết hợp HTML/CSS và quản trị, bảo trì thiết bị.
- **Chân trời sáng tạo (CTST):** Sách CS tích hợp thực hành nhập môn Python (`pandas`, `matplotlib`, `scikit-learn`) để trực quan hóa dữ liệu và chạy phân lớp/hồi quy mẫu. Sách ICT dùng **Google Sites** (hoặc công cụ kéo thả trực tuyến) gắn với dự án truyền thông trường học.
- **Cánh diều (CD):** Sách CS nhấn mạnh phần mềm mô phỏng tương tác (như PhET, Crocodile Physics) đi kèm Học máy và dữ liệu bảng. Sách ICT dành dung lượng lớn cho thực hành sửa chữa, bảo trì máy tính, cài đặt phần mềm, kết nối mạng văn phòng và hoàn thiện dự án trang web.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Bốn thẻ bài tập bên dưới được sắp xếp rõ ràng theo lộ trình ôn thi THPT: Dạng 1 là phần **Chung (Chủ đề G)**, Dạng 2 và Dạng 3 dành cho **Nhánh CS**, còn Dạng 4 dành cho **Nhánh ICT**. Mỗi thẻ đều có phần gốc vấn đề và 3 ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Hướng nghiệp với Tin học (Chung CS và ICT)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Thay vì học thuộc lòng danh sách hàng chục tên nghề rời rạc, em chỉ cần phân biệt bản chất công việc hằng ngày của hai nhóm nghề trụ cột theo chuẩn GDPT 2018:
- **Nhóm nghề Dịch vụ (hỗ trợ kỹ thuật và bảo trì phần cứng/phần mềm tại chỗ):** Công việc gắn trực tiếp với thiết bị vật lý và hỗ trợ người dùng sử dụng trơn tru hằng ngày, tiêu biểu là **Kỹ thuật viên sửa chữa và bảo trì máy tính** (lắp ráp linh kiện, nâng cấp RAM/SSD, cài đặt hệ điều hành và trình điều khiển, vệ sinh tản nhiệt, khắc phục lỗi khởi động).
- **Nhóm nghề Quản trị, Phát triển phần mềm và Dữ liệu:** Công việc gắn với vận hành hạ tầng mạng, bảo mật hệ thống hoặc thiết kế, lập trình, kiểm thử và khai thác phần mềm, dữ liệu (như Quản trị mạng, Chuyên viên an toàn thông tin, Lập trình viên, Kiểm thử viên phần mềm, Chuyên viên phân tích dữ liệu, Kỹ sư AI).

Bên cạnh đó, Tin học ngày nay thấm vào mọi lĩnh vực khác tạo ra các ngành giao thoa như Tin sinh học, Y tế số, Nông nghiệp thông minh hay Công nghệ tài chính (Fintech).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ghép đúng 3 mô tả công việc sau vào hai nhóm nghề chính (**Dịch vụ** hay **Quản trị và Phát triển CNTT**):
1. Kiểm tra máy tính văn phòng không lên màn hình, thay thanh RAM bị lỗi, vệ sinh keo tản nhiệt CPU và cài đặt lại Windows cho nhân viên mới.
2. Phân tích yêu cầu khách hàng, thiết kế lược đồ cơ sở dữ liệu, viết mã giao diện web và kiểm thử tự động trước khi đưa phần mềm lên mạng.
3. Giám sát lưu lượng mạng công ty, cấu hình tường lửa chống xâm nhập trái phép và phân quyền truy cập máy chủ dữ liệu.

**Cùng nghĩ trước khi làm.** Việc nào là sửa chữa, bảo trì thiết bị phần cứng/phần mềm cho người dùng cuối (nhóm Dịch vụ), còn việc nào là xây dựng phần mềm hoặc quản trị hạ tầng mạng/bảo mật?

:::step-walkthrough
::step{number="1" title="Nhận diện công việc sửa chữa, bảo trì thiết bị"}
Công việc (1) thao tác trực tiếp sửa lỗi phần cứng và cài đặt máy cá nhân cho người dùng -> thuộc **Nhóm nghề Dịch vụ** (Kỹ thuật viên sửa chữa và bảo trì máy tính).
::
::step{number="2" title="Nhận diện công việc xây dựng phần mềm và quản trị hạ tầng"}
Công việc (2) phát triển phần mềm và công việc (3) quản trị mạng, bảo mật hệ thống đều đòi hỏi kiến thức thiết kế hệ thống chuyên sâu -> thuộc **Nhóm nghề Quản trị và Phát triển CNTT**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trang trại trồng dưa lưới công nghệ cao gắn các cảm biến đo độ ẩm đất, ánh sáng và nhiệt độ kết nối qua Internet về máy chủ trung tâm; hệ thống phân tích dữ liệu thời tiết để tự động pha phân bón và tưới nhỏ giọt theo từng giai đoạn sinh trưởng của cây. Đây là ví dụ của xu hướng ứng dụng liên ngành nào, và đòi hỏi sự phối hợp chuyên môn giữa những nhóm nhân lực nào?

:::step-walkthrough
::step{number="1" title="Gọi tên lĩnh vực liên ngành"}
Đây là mô hình **Nông nghiệp thông minh (Smart Agriculture)** kết hợp giữa Nông nghiệp, Internet vạn vật (IoT) và phân tích dữ liệu.
::
::step{number="2" title="Chỉ ra sự phối hợp đa ngành"}
Kỹ sư phần mềm/dữ liệu không thể tự biết cây dưa lưới cần độ ẩm bao nhiêu ở tuần thứ 3, và kỹ sư nông nghiệp cũng khó tự lập trình mạch cảm biến. Dự án cần sự hợp tác giữa **kỹ sư nông học** (cung cấp tri thức sinh trưởng cây trồng) và **kỹ sư CNTT / IoT / dữ liệu** (xây dựng hệ thống cảm biến, đường truyền và phần mềm tự động hóa).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nghề Kiểm thử phần mềm (Tester) có phải là nghề không cần biết gì về công nghệ thông tin không?"}
Sai. Kiểm thử viên không chỉ bấm thử như người dùng bình thường mà phải đọc hiểu đặc tả hệ thống, viết kịch bản kiểm thử biên (edge cases), đọc log lỗi và thậm chí viết mã kiểm thử tự động (Automation Test), nên vẫn cần nền tảng Tin học vững chắc và tư duy logic sắc bén.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT).** An học rất tốt cả môn Tin học lẫn môn Sinh học và đang tìm hiểu cơ hội nghề nghiệp trong kỷ nguyên số. Xét tính đúng sai của 4 nhận định sau:
- a) Với nền tảng Tin học và Sinh học, An có thể hướng tới các ngành liên ngành như Tin sinh học (Bioinformatics), phân tích dữ liệu giải trình tự gen hoặc ứng dụng AI hỗ trợ chẩn đoán hình ảnh y tế.
- b) Chuyên viên quản trị mạng và An toàn thông tin chỉ làm việc độc lập với dây cáp, không cần kỹ năng giao tiếp hay tuân thủ quy định pháp luật về bảo vệ dữ liệu.
- c) Kỹ thuật viên sửa chữa và bảo trì máy tính thuộc nhóm nghề Dịch vụ trong ngành Tin học, đòi hỏi hiểu cấu tạo phần cứng, hệ điều hành và quy trình an toàn điện khi thao tác.
- d) Sự phát triển của AI tạo sinh khiến toàn bộ các nghề phát triển phần mềm và quản trị hệ thống biến mất hoàn toàn trong vài năm tới.

:::method-compare
::method-tab{title="Góc nhìn 1: Đối chiếu từng nhận định với chuẩn Chủ đề G"}
- **Ý a) Đúng:** Tin sinh học và Y tế số là cầu nối tiêu biểu giữa Tin học, Toán xác suất và Sinh học/Y học.
- **Ý b) Sai:** Người làm quản trị mạng và an toàn thông tin phải làm việc nhóm với nhiều phòng ban khi xử lý sự cố và bắt buộc tuân thủ chặt chẽ đạo đức nghề nghiệp, Luật An ninh mạng và bảo vệ dữ liệu cá nhân.
- **Ý c) Đúng:** Đúng mô tả chuẩn của vị trí Sửa chữa và bảo trì máy tính trong nhóm nghề Dịch vụ.
- **Ý d) Sai:** AI chỉ tự động hóa các đoạn mã lặp lại và tăng năng suất lập trình, đồng thời tạo ra nhu cầu lớn hơn về kiến trúc hệ thống, kiểm định chất lượng, bảo mật và kỹ sư dữ liệu/AI.
::
::method-tab{title="Góc nhìn 2: Khung tự đánh giá chọn ngành 3 vòng tròn"}
Khi định hướng nghề nghiệp sau lớp 12, em hãy đặt mình vào giao điểm 3 vòng tròn:
1. **Sở thích và thế mạnh môn học** (Thích gỡ rối phần cứng -> Dịch vụ/Mạng; thích toán và dữ liệu -> CS/AI/Data; thích thẩm mỹ và sản phẩm truyền thông -> Thiết kế web/UI-UX).
2. **Năng lực tự học suốt đời** (Công nghệ thay đổi từng năm, học vững nền tảng Toán, thuật toán, mạng, CSDL là gốc rễ bền nhất).
3. **Kỹ năng mềm và đạo đức số** (Giao tiếp, làm việc nhóm và trách nhiệm bảo mật dữ liệu người dùng).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Mô phỏng và Khoa học dữ liệu (Nhánh CS)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao các nhà khoa học phải dùng **Mô phỏng số (Simulation)** thay vì làm thí nghiệm thật? Vì thí nghiệm thật đôi khi quá đắt đỏ, quá nguy hiểm (như cho máy bay bay vào bão), hoặc quá chậm/quá nhanh (tiến hóa hàng nghìn năm hay phản ứng trong một phần triệu giây). Tuy nhiên, mô phỏng luôn phụ thuộc vào **độ chính xác của mô hình toán học giả định** đằng sau nó.

Một kỹ thuật mô phỏng cực kỳ hay gặp trong đề thi là **Monte Carlo**: thả thật nhiều điểm ngẫu nhiên rơi đều vào một hình vuông đơn vị $[0, 1] \times [0, 1]$ rồi đếm tỷ lệ điểm rơi vào phần tư hình tròn nằm bên trong ($x^2 + y^2 \le 1$) để ước lượng hằng số $\pi$. Số điểm thử $N$ càng lớn, ước lượng càng tiệm cận $\pi$.

Song song với mô phỏng, **Khoa học dữ liệu (Data Science)** dạy ta quy trình biến dữ liệu thô bừa bộn thành tri thức: Thu thập -> **Làm sạch dữ liệu** (xử lý giá trị thiếu `NaN`, sửa giá trị vô lý như tuổi bằng `180` hoặc `-5`, xóa dòng trùng lặp, đồng nhất đơn vị đo) -> Khám phá & Trực quan hóa -> Mô hình hóa.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một bảng dữ liệu khảo sát chiều cao và tuổi của học sinh THPT trước khi đưa vào phân tích có 4 dòng sau:
- Dòng 1: `An | Tuổi: 17 | Chiều cao: 168 cm`
- Dòng 2: `Bình | Tuổi: -17 | Chiều cao: 172 cm`
- Dòng 3: `Chi | Tuổi: 17 | Chiều cao: 1.62 m`
- Dòng 4: `Dũng | Tuổi: NaN | Chiều cao: 170 cm`

Hãy chỉ ra 3 lỗi dữ liệu bẩn (Data Dirtiness) có trong 4 dòng trên và nêu cách xử lý tương ứng ở bước Làm sạch dữ liệu.

**Cùng nghĩ trước khi làm.** Hãy rà từng cột xem giá trị nào vô lý về mặt thực tế, giá trị nào bị trống, và giá trị nào lệch đơn vị đo.

:::step-walkthrough
::step{number="1" title="Phát hiện giá trị ngoại lai vô lý và giá trị thiếu"}
- Dòng 2 có `Tuổi: -17` là giá trị âm vô lý (lỗi nhập dấu trừ) -> cần xác minh sửa lại hoặc loại bỏ.
- Dòng 4 có `Tuổi: NaN` (bị thiếu dữ liệu) -> có thể hỏi bổ sung, điền giá trị trung bình/trung vị hợp lý (nếu phù hợp) hoặc bỏ dòng thiếu nếu tỷ lệ ít.
::
::step{number="2" title="Phát hiện lỗi không đồng nhất đơn vị đo"}
Dòng 3 ghi `Chiều cao: 1.62 m` trong khi các dòng khác dùng `cm`. Nếu không quy đổi về `162 cm` trước khi tính trung bình cộng, máy tính sẽ hiểu bạn Chi chỉ cao `1.62 cm`!
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét đoạn mã Python mô phỏng Monte Carlo ước lượng số $\pi$:
```python
import random

def uoc_luong_pi(N):
    dem = 0
    for _ in range(N):
        x = random.random()  # sinh số thực ngẫu nhiên trong [0, 1)
        y = random.random()
        if x * x + y * y <= 1:
            dem += 1
    return 4 * dem / N
```
1. Tại sao công thức trả về lại nhân `4` với tỷ lệ `dem / N`?
2. Nếu chạy `uoc_luong_pi(10000)` thu được `dem = 7845`, kết quả ước lượng $\pi$ bằng bao nhiêu?

:::step-walkthrough
::step{number="1" title="Giải thích ý nghĩa hình học của hệ số 4"}
Cặp `(x, y)` rơi ngẫu nhiên đều trong hình vuông cạnh $1$ có diện tích $S_{\text{vuông}} = 1 \cdot 1 = 1$.
Phần tư hình tròn bán kính $R = 1$ tâm $(0, 0)$ nằm trong góc phần tư thứ nhất có diện tích là $S_{\text{quạt}} = \frac{1}{4}\pi R^2 = \frac{\pi}{4}$.
Theo xác suất hình học, tỷ lệ điểm rơi vào phần tư hình tròn xấp xỉ tỷ lệ diện tích:
$$\frac{\text{dem}}{N} \approx \frac{\pi / 4}{1} \implies \pi \approx 4 \cdot \frac{\text{dem}}{N}.$$
::
::step{number="2" title="Tính kết quả với N = 10000"}
Thay số vào công thức: $4 \cdot \frac{7845}{10000} = 3{,}138$. Khi tăng $N$ lên $10^6$, giá trị càng tiến sát $3{,}14159...$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao bước làm sạch và chuẩn hóa (tính trung bình, min/max) KHÔNG ĐƯỢC thực hiện trên toàn bộ tập dữ liệu trước khi chia Train / Test?"}
Nếu em dùng cả tập Test để tính giá trị trung bình hay min/max chuẩn hóa rồi mới chia Train/Test, thông tin phân bố của tập Test đã bị "lộ" sang quá trình huấn luyện (hiện tượng **Rò rỉ dữ liệu / Data Leakage**), khiến điểm đánh giá bị cao ảo giả tạo. Luôn phải **tách Train / Test trước**, rồi chỉ học tham số chuẩn hóa trên tập Train và áp dụng lại cho tập Test!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một học sinh viết mô phỏng tung 2 con xúc xắc cân đối (mỗi con từ 1 đến 6) lặp lại $N$ lần để ước lượng xác suất "tổng số chấm bằng 7". Xét hai cách đặt điều kiện trong vòng lặp và cách đánh giá độ tin cậy của mô phỏng:
- Học sinh A viết `tong = random.randint(2, 12)` rồi đếm số lần `tong == 7`.
- Học sinh B viết `tong = random.randint(1, 6) + random.randint(1, 6)` rồi đếm số lần `tong == 7`.

Hãy so sánh hai cách làm trên và cho biết cách nào mô phỏng đúng thực tế xác suất, cách nào bị sai bản chất?

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra giả định phân bố xác suất (Mô hình toán)"}
- **Học sinh A làm Sai:** Lệnh `random.randint(2, 12)` chọn **đều** mỗi số từ 2 đến 12 với xác suất như nhau là $\frac{1}{11} \approx 9{,}1\%$. Điều đó ngầm giả định ra tổng `2` và ra tổng `7` dễ ngang nhau!
- **Học sinh B làm Đúng:** Tung từng con xúc xắc độc lập từ 1 đến 6 rồi cộng lại mới tái hiện đúng $6 \times 6 = 36$ cặp kết quả đồng khả năng. Tổng `7` xuất hiện ở 6 cặp `(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)` nên xác suất đúng là $\frac{6}{36} = \frac{1}{6} \approx 16{,}7\%$ (trong khi tổng `2` chỉ có đúng 1 cặp `(1,1)` với xác suất $\frac{1}{36}$).
::
::method-tab{title="Góc nhìn 2: Bài học cốt lõi của Mô phỏng số"}
Ví dụ này minh họa giới hạn quan trọng nhất của Mô phỏng: **máy tính chỉ chạy chính xác theo mô hình toán do con người viết ra**. Nếu giả định phân bố đầu vào bị sai (như lỗi của học sinh A), dù em có chạy mô phỏng tới $N = 10$ triệu lần thì kết quả vẫn hội tụ về con số sai lệch $\frac{1}{11}$!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Học máy (Machine Learning) và Đánh giá mô hình (Nhánh CS)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Học máy chia làm hai nhánh lớn rất dễ phân biệt bằng câu hỏi *"Dữ liệu học có sẵn đáp án (nhãn) hay chưa?"*:
- **Học có giám sát (Supervised Learning):** Dữ liệu đã gắn nhãn sẵn. Nếu nhãn là **số thực liên tục** (dự đoán giá nhà, nhiệt độ ngày mai) -> bài toán **Hồi quy (Regression)**. Nếu nhãn là **nhóm rời rạc** (email rác/thường, mắc bệnh/khỏe mạnh) -> bài toán **Phân lớp (Classification)**.
- **Học không giám sát (Unsupervised Learning):** Dữ liệu chưa hề có nhãn, máy tự gom các đối tượng giống nhau vào từng cụm (Phân cụm **k-Means** để chia nhóm khách hàng).

Để đánh giá một mô hình phân lớp nhị phân công bằng trên **tập Kiểm thử (Test)** mới hoàn toàn, ta lập bảng **Ma trận nhầm lẫn $2 \times 2$** gồm 4 ô: `TP` (đoán đúng Dương tính), `TN` (đoán đúng Âm tính), `FP` (báo nhầm Dương tính), `FN` (bỏ sót ca Dương tính). Từ đó suy ra hai thước đo không bao giờ nhầm mẫu số:
- **Precision** nhìn theo **cột Dự đoán Dương**: trong số các ca máy hô "Có", bao nhiêu phần trăm đúng thật? $\text{Precision} = \frac{TP}{TP + FP}$.
- **Recall (Độ nhạy)** nhìn theo **hàng Thực tế Dương**: trong số các ca thực sự bị, máy bắt được bao nhiêu phần trăm? $\text{Recall} = \frac{TP}{TP + FN}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xác định mỗi bài toán sau thuộc loại **Hồi quy (Regression)**, **Phân lớp (Classification)** hay **Phân cụm (Clustering)**:
1. Dự đoán điểm thi tốt nghiệp môn Tin học (thang điểm từ $0$ đến $10$) dựa trên thời gian tự học và điểm kiểm tra giữa kỳ.
2. Từ kho giao dịch thẻ ngân hàng đã được chuyên gia gán nhãn "Bình thường" hoặc "Gian lận", xây dựng mô hình tự động gắn nhãn cho giao dịch mới.
3. Một siêu thị có lịch sử mua hàng của 50 nghìn khách hàng chưa phân loại sẵn, muốn máy tự chia thành 4 nhóm khách có hành vi mua sắm tương đồng để chăm sóc riêng.

**Cùng nghĩ trước khi làm.** Dữ liệu đầu vào có sẵn nhãn đáp án mẫu không? Nếu có, đầu ra là con số liên tục hay tên nhóm rời rạc?

:::step-walkthrough
::step{number="1" title="Phân loại hai bài toán Học có giám sát"}
- (1) Có dữ liệu mẫu kèm điểm số thật, đầu ra cần dự đoán là con số liên tục trong $[0; 10]$ -> **Hồi quy (Regression)**.
- (2) Có nhãn mẫu sẵn ("Bình thường" / "Gian lận"), đầu ra là một trong hai nhãn rời rạc -> **Phân lớp (Classification)**.
::
::step{number="2" title="Nhận diện bài toán Học không giám sát"}
- (3) Chưa có nhãn định nghĩa trước, máy tự tìm cấu trúc nhóm tự nhiên dựa trên độ gần của dữ liệu -> **Phân cụm (Clustering)**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho 5 điểm dữ liệu đã biết nhãn kết quả thi (`Đạt` hoặc `Chưa đạt`) theo hai chỉ số $(x, y)$ đã chuẩn hóa cùng thang đo:
- $A(1; 2)$: `Đạt`
- $B(2; 3)$: `Đạt`
- $C(3; 1)$: `Chưa đạt`
- $D(1; 4)$: `Chưa đạt`
- $E(3; 3)$: `Đạt`

Dùng thuật toán **k-NN ($k$ láng giềng gần nhất)** với khoảng cách Euclidean $d = \sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2}$ và chọn $k = 3$ để dự đoán nhãn cho điểm mới $P(2; 2)$. (Gợi ý: tại sao nên chọn $k = 3$ là số lẻ thay vì $k = 2$ hoặc $k = 4$?).

:::step-walkthrough
::step{number="1" title="Tính khoảng cách Euclidean từ P(2; 2) tới 5 điểm mẫu"}
Ta có thể so sánh bình phương khoảng cách $d^2$ để tính nhẩm thật nhanh và chính xác:
- $d^2(P, A) = (2 - 1)^2 + (2 - 2)^2 = 1 + 0 = 1 \implies d = 1{,}0$ (`Đạt`)
- $d^2(P, B) = (2 - 2)^2 + (2 - 3)^2 = 0 + 1 = 1 \implies d = 1{,}0$ (`Đạt`)
- $d^2(P, C) = (2 - 3)^2 + (2 - 1)^2 = 1 + 1 = 2 \implies d = \sqrt{2} \approx 1{,}41$ (`Chưa đạt`)
- $d^2(P, E) = (2 - 3)^2 + (2 - 3)^2 = 1 + 1 = 2 \implies d = \sqrt{2} \approx 1{,}41$ (`Đạt`)
- $d^2(P, D) = (2 - 1)^2 + (2 - 4)^2 = 1 + 4 = 5 \implies d = \sqrt{5} \approx 2{,}24$ (`Chưa đạt`)
::
::step{number="2" title="Bầu chọn đa số trong k = 3 láng giềng gần nhất"}
Hai điểm gần nhất chắc chắn là $A$ (`Đạt`) và $B$ (`Đạt`) với $d = 1$. Điểm thứ ba cùng $d = \sqrt{2}$ là $C$ (`Chưa đạt`) hoặc $E$ (`Đạt`). Dù chọn $C$ hay $E$ làm điểm thứ ba, nhóm 3 láng giềng gần nhất luôn có ít nhất **2 phiếu `Đạt`** (2 `Đạt` vs 1 `Chưa đạt`, hoặc 3 `Đạt`). Do đó mô hình dự đoán $P(2; 2)$ có nhãn **`Đạt`**.
(Chọn $k$ lẻ trong bài phân lớp 2 nhãn giúp tránh thế hòa phiếu `1-1` hoặc `2-2`; cũng tránh chọn $k = 1$ vì quá nhạy với điểm nhiễu gây Overfitting).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu giữ nguyên thu nhập tính bằng đồng (10.000.000 đến 50.000.000) và số năm kinh nghiệm (1 đến 10) rồi tính thẳng khoảng cách Euclidean cho k-NN thì chuyện gì xảy ra?"}
Hiệu số tiền lương lên tới hàng chục triệu bình phương lên áp đảo hoàn toàn hiệu số năm kinh nghiệm chỉ từ 1 đến 10, làm mô hình gần như bỏ qua thông tin năm kinh nghiệm! Vì thế trước khi chạy k-NN hay k-Means, bắt buộc phải **chuẩn hóa thang đo (Feature Scaling)** các cột về cùng một khoảng như $[0; 1]$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Nghịch lý Độ chính xác chuẩn Phần II THPT nhánh CS).** Một mô hình AI sàng lọc một căn bệnh hiếm (chỉ có 2% dân số mắc bệnh) được kiểm thử trên 1000 người (20 người thực sự mắc bệnh, 980 người khỏe mạnh):
- **Mô hình A:** Dự đoán tất cả 1000 người đều `"Khỏe mạnh"`.
- **Mô hình B:** Dự đoán đúng 18/20 người bị bệnh (`TP = 18`, `FN = 2`), nhưng chẩn đoán nhầm 40 người khỏe mạnh thành bị bệnh (`FP = 40`, `TN = 940`).

Hãy tính Accuracy, Precision, Recall của hai mô hình và cho biết mô hình nào tốt hơn cho mục đích sàng lọc ban đầu.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính định lượng từ Ma trận nhầm lẫn"}
1. **Mô hình A** (`TP = 0, FP = 0, TN = 980, FN = 20`):
   - $\text{Accuracy}_A = \frac{0 + 980}{1000} = 98\%$.
   - $\text{Recall}_A = \frac{0}{0 + 20} = 0\%$ (bỏ sót toàn bộ 100% bệnh nhân!).
2. **Mô hình B** (`TP = 18, FP = 40, TN = 940, FN = 2`):
   - $\text{Accuracy}_B = \frac{18 + 940}{1000} = 95{,}8\%$ (thấp hơn Mô hình A!).
   - $\text{Recall}_B = \frac{18}{18 + 2} = 90\%$ (phát hiện được 90% ca bệnh thực sự).
   - $\text{Precision}_B = \frac{18}{18 + 40} \approx 31\%$ (những ca bị cảnh báo sẽ đi làm xét nghiệm chuyên sâu để xác nhận lại).
**Kết luận:** Dù Accuracy thấp hơn, **Mô hình B vượt trội hoàn toàn** vì mô hình A thực chất vô dụng (`Recall = 0%`).
::
::method-tab{title="Góc nhìn 2: Phân tích chi phí sai lầm theo ngữ cảnh (Error Cost)"}
Không cần nhớ máy móc công thức khi chọn thước đo:
- Bài toán sợ **bỏ sót (`FN`)** như sàng lọc bệnh hiếm, phát hiện cháy nổ, phát hiện gian lận thẻ -> ưu tiên tối đa hóa **Recall**.
- Bài toán sợ **bắt nhầm (`FP`)** như lọc email quan trọng vào hòm thư rác hoặc khóa nhầm tài khoản khách tốt -> ưu tiên tối đa hóa **Precision**.
- Khi cả hai lỗi đều đáng ngại ngang nhau -> dùng trung bình điều hòa $F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Dự án trang web và Bảo trì hệ thống (Nhánh ICT)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi làm một trang web thực tế cho trường học hay câu lạc bộ (bằng công cụ trực quan như Google Sites, Mobirise hoặc tự viết HTML/CSS), điểm ăn tiền không nằm ở việc nhồi thật nhiều hiệu ứng nhấp nháy mà nằm ở **kiến trúc thông tin rõ ràng** và **trải nghiệm người dùng tốt**:
- **Bố cục 5 vùng chuẩn:** Header (logo, tên trang), Navigation bar (thanh điều hướng nhất quán giữa mọi trang), Banner/Hero (thông điệp chính), Main Content (nội dung chính chia cột gọn gàng), Footer (thông tin liên hệ, bản quyền).
- **Tối ưu và kiểm thử xuất bản:** Nén dung lượng ảnh để tải nhanh trên mạng 4G, giữ độ tương phản chữ và nền cao để dễ đọc, thêm thẻ `alt` cho ảnh, kiểm tra toàn bộ liên kết không bị gãy (broken links) và kiểm tra hiển thị tốt trên màn hình điện thoại hẹp (Responsive).

Song song với dự án số, phần **Bảo trì máy tính và kết nối thiết bị (ICT)** tuân theo nguyên tắc: chẩn đoán từ ngoài vào trong (nguồn điện -> cáp kết nối -> phần mềm/driver -> cài đặt mạng), cập nhật bản vá bảo mật định kỳ và luôn sao lưu trước khi cài đặt lớn.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong một dự án trang web giới thiệu Câu lạc bộ Sách của trường gồm 4 trang (`Trang chủ`, `Giới thiệu`, `Sách hay`, `Liên hệ`), em hãy sắp xếp đúng các thành phần sau vào 5 vùng chuẩn của trang web (**Header**, **Navigation**, **Banner**, **Main Content**, **Footer**):
1. Dãy nút bấm chuyển nhanh giữa 4 trang được giữ cố định vị trí giống nhau trên mọi trang.
2. Thông tin email ban chủ nhiệm, địa chỉ phòng sinh hoạt và dòng ghi nhận bản quyền ở cuối trang.
3. Ảnh khổ rộng nổi bật kèm khẩu hiệu *"Đọc một trang sách, mở một chân trời"* ngay dưới phần đầu.
4. Logo nhỏ và tên chính thức của câu lạc bộ ở mép trên cùng.
5. Danh sách các bài cảm nhận sách kèm ảnh bìa minh họa nằm ở thân trang.

**Cùng nghĩ trước khi làm.** Thành phần nào nằm trên cùng để nhận diện thương hiệu, thành phần nào dẫn đường, thành phần nào gây ấn tượng đầu tiên, phần nào chứa bài viết chính, và phần nào khóa đuôi trang?

:::step-walkthrough
::step{number="1" title="Xếp nhóm đầu trang và điều hướng"}
- (4) Logo và tên câu lạc bộ -> **Header**.
- (1) Dãy menu chuyển giữa 4 trang -> **Navigation bar**.
- (3) Ảnh nổi bật kèm khẩu hiệu -> **Banner / Hero**.
::
::step{number="2" title="Xếp nhóm thân trang và chân trang"}
- (5) Các bài cảm nhận sách -> **Main Content**.
- (2) Thông tin liên hệ và bản quyền -> **Footer**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một máy tính để bàn trong phòng thực hành đang dùng bình thường thì bỗng nhiên chạy rất chậm, quạt tản nhiệt kêu to bất thường và tự tắt nguồn sau khoảng 15 phút bật máy, nhưng đợi 30 phút sau lại bật lên được. Hãy xác định nguyên nhân có khả năng cao nhất và nêu quy trình xử lý an toàn.

:::step-walkthrough
::step{number="1" title="Khoanh vùng nguyên nhân quá nhiệt phần cứng"}
Triệu chứng quạt kêu to hết công suất rồi tự sập nguồn sau một khoảng thời gian chạy và bật lại được khi nguội là dấu hiệu điển hình của **quá nhiệt CPU (Overheating)** (cơ chế tự ngắt bảo vệ chip khi vượt ngưỡng nhiệt độ an toàn, thường do khe tản nhiệt bám đầy bụi, quạt quay kẹt hoặc keo tản nhiệt đã khô cứng).
::
::step{number="2" title="Quy trình kiểm tra và bảo trì an toàn"}
1. Ngắt hoàn toàn dây nguồn khỏi ổ điện trước khi mở vỏ thùng máy (an toàn điện).
2. Kiểm tra xem quạt CPU và quạt nguồn có quay trơn tru không, dùng chổi mềm hoặc bình khí nén thổi sạch bụi trên lá tản nhiệt.
3. Thay lớp keo tản nhiệt mới cho CPU (nếu cần), lắp lại chắc chắn rồi mở theo dõi nhiệt độ trong phần mềm hệ thống.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Trước khi đăng 10 bức ảnh chụp từ máy ảnh kỹ thuật số (mỗi ảnh nặng 12 MB) lên trang web trường, em nên xử lý gì?"}
Phải thu nhỏ kích thước ảnh phù hợp với khung hiển thị web (ví dụ bề rộng `1200 px` thay vì `6000 px`) và nén sang định dạng web tối ưu (`.jpg` nén vừa hoặc `.webp`) để mỗi ảnh chỉ còn vài trăm KB, đồng thời bổ sung thuộc tính `alt` mô tả ảnh. Nếu giữ nguyên 10 ảnh gốc = 120 MB, người dùng mở bằng 4G trên điện thoại sẽ phải chờ rất lâu và tốn dung lượng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai chuẩn THPT nhánh ICT).** Nhóm học sinh lớp 12A hoàn thành dự án trang web báo tường kỷ niệm 20/11 bằng công cụ thiết kế web trực quan kết hợp chỉnh sửa thêm CSS. Trước khi nộp và xuất bản lên mạng, nhóm tiến hành kiểm thử sản phẩm. Xét tính đúng sai của 4 phát biểu sau:
- a) Nhóm nên dùng công cụ kéo thả không mã (như Google Sites hoặc Mobirise) nếu muốn hoàn thành nhanh trang truyền thông có khả năng tự co giãn trên màn hình di động mà các thành viên chưa thạo viết CSS phức tạp.
- b) Đặt chữ màu vàng nhạt lên trên một bức ảnh nền bãi nắng sáng rực rỡ giúp trang web nổi bật và đạt chuẩn dễ đọc cho mọi người dùng.
- c) Nếu nhóm nhúng một biểu mẫu Google Forms vào trang Liên hệ, cần kiểm tra xem khi mở bằng điện thoại `375px` biểu mẫu đó có bị tràn khung gây thanh cuộn ngang khó thao tác hay không.
- d) Khi xuất bản trang web lên mạng, việc kiểm tra nguồn gốc và xin phép/ghi trích dẫn ảnh minh họa lấy từ tác giả khác chỉ cần làm nếu trang web đó thu tiền bán hàng.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm duyệt theo chuẩn chất lượng Web QA Checklist"}
- **Ý a) Đúng:** Công cụ thiết kế web trực quan sinh sẵn bố cục thích ứng (Responsive) rất hiệu quả cho sản phẩm truyền thông của nhóm đa kỹ năng trong thời gian ngắn.
- **Ý b) Sai:** Chữ vàng nhạt trên nền sáng có **độ tương phản màu rất thấp**, vi phạm nguyên tắc trợ năng (WCAG) khiến người đọc (nhất là người mắt kém hoặc xem ngoài trời) không đọc được chữ.
- **Ý c) Đúng:** Các khối nhúng `<iframe>` (bản đồ, biểu mẫu) rất hay đặt chiều rộng cứng như `width="800"` làm vỡ giao diện trên điện thoại `375px`, cần kiểm thử đổi sang `width: 100%; max-width: ...`.
- **Ý d) Sai:** Quyền tác giả và liêm chính số áp dụng cho **mọi** sản phẩm công bố công khai trên mạng (kể cả web trường học phi lợi nhuận); cần dùng ảnh miễn phí bản quyền (như Creative Commons CC0) hoặc ghi rõ nguồn trích dẫn hợp lệ.
::
::method-tab{title="Góc nhìn 2: So sánh hướng công cụ kéo thả vs HTML/CSS thuần"}
| Tiêu chí | Kéo thả (Google Sites / Mobirise) | Tự viết HTML/CSS thuần (GitHub/Cloudflare Pages) |
| --- | --- | --- |
| Tốc độ ra sản phẩm | Rất nhanh, ít lỗi cú pháp | Chậm hơn, cần tự viết và kiểm thử kỹ |
| Tự động Responsive | Có sẵn theo mẫu | Phải tự thiết kế Flexbox/Grid và Media Query |
| Độ tùy biến chi tiết | Giới hạn theo khuôn mẫu công cụ | Toàn quyền kiểm soát 100% mã nguồn và tốc độ tải |
Chọn công cụ nào phụ thuộc vào **mục tiêu, thời gian và trình độ kỹ thuật của nhóm** trong tình huống đề bài.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Vì Chương 4 tổng hợp kiến thức của cả hai nhánh CS và ICT cùng phần Hướng nghiệp chung, em hãy chú ý 4 điểm dễ trượt điểm dưới đây:

::trap-alert{title="Vướng 1: Bị đánh lừa bởi 'Nghịch lý Độ chính xác' (Accuracy Paradox) ở nhánh CS"}
Thấy mô hình đạt `Accuracy = 98%`, nhiều bạn vội kết luận ngay đó là mô hình tuyệt vời! Hãy liếc ngay xem tập dữ liệu có bị **mất cân bằng** không (ví dụ 98% mẫu khỏe mạnh, 2% mẫu mắc bệnh). Nếu chỉ đoán bừa tất cả đều khỏe, `Accuracy` vẫn là `98%` nhưng `Recall = 0%` (bỏ sót sạch người bệnh). Luôn kiểm tra cả Precision và Recall thay vì nhìn mỗi Accuracy.
::

::trap-alert{title="Vướng 2: Đánh giá trên tập Train và Rò rỉ dữ liệu (Data Leakage) ở nhánh CS"}
Đừng bao giờ đánh giá chất lượng mô hình Học máy trên chính tập dữ liệu nó vừa học (`Train`), vì một mô hình học vẹt (`Overfitting`, như `k = 1` trong k-NN) có thể đạt 100% trên tập Train nhưng sụp đổ hoàn toàn trên tập `Test`. Ngoài ra, luôn phải tách Train/Test **trước** khi tính trung bình hoặc chuẩn hóa thang đo (`Feature Scaling`), nếu không sẽ gây rò rỉ dữ liệu từ tập Test vào quá trình học.
::

::trap-alert{title="Vướng 3: Thiết kế dự án web chỉ nhìn trên màn hình máy tính mà quên di động và tương phản (ICT)"}
Chèn ảnh gốc nặng vài MB hoặc đặt chữ sáng màu trực tiếp lên nền ảnh sáng sẽ làm rớt điểm ngay ở các ý Đúng/Sai về tối ưu và trải nghiệm người dùng. Hãy rà nhanh 3 câu: Ảnh đã nén và có `alt` chưa? Độ tương phản chữ-nền có rõ không? Mở ở chiều rộng `375px` có bị thanh cuộn ngang không?
::

::trap-alert{title="Vướng 4: Lẫn lộn cấu trúc chọn nhánh khi làm bài thi THPT Tin học"}
Trong đề thi Tốt nghiệp THPT môn Tin học từ năm 2025, thí sinh làm **24 câu Phần I chung**, **2 câu Phần II chung**, và **chỉ chọn 1 trong 2 nhánh** (2 câu Phần II riêng nhánh CS **HOẶC** 2 câu Phần II riêng nhánh ICT). Tuyệt đối không tô cả hai nhánh khiến mất thời gian hoặc phạm quy chế theo hướng dẫn chấm thi.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng công cụ chuyển nhánh học tập CS/ICT, phòng thí nghiệm Học máy nhẹ trên trình duyệt và ngân hàng đề chuẩn cấu trúc THPT 2025:

### Mẫu trình bày nội dung tối ưu

1. **Tách thẻ định hướng rõ ràng ngay đầu bài (`[Chung - Chủ đề G]` / `[Nhánh CS]` / `[Nhánh ICT]`).** Giúp học sinh đi đúng lộ trình môn thi đã đăng ký mà vẫn thấy bức tranh toàn ngành Tin học.
2. **Sơ đồ đường ống Khoa học dữ liệu 5 bước có cổng chặn Data Leakage (CS).** Vẽ rõ vạch ngăn "Tách Train / Test trước khi học và chuẩn hóa".
3. **Bảng Ma trận nhầm lẫn $2 \times 2$ tô màu theo hàng (Recall) và theo cột (Precision) (CS).** Precision nhìn theo **cột Dự đoán Dương**, Recall nhìn theo **hàng Thực tế Dương** để học sinh không bao giờ nhầm mẫu số.
4. **Khung kiểm duyệt dự án trang web (Web QA Checklist) 6 tiêu chí (ICT).** Task List kiểm tra: Cấu trúc 5 vùng rõ ràng, Menu nhất quán mọi trang, Ảnh đã nén và có `alt`, Liên kết hoạt động 100%, Hiển thị tốt ở `375px`, Ghi rõ bản quyền và nguồn trích dẫn.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** GFM Table, Task List, Alert Callouts (`ComarkMarkdownRenderer`), `BarModelManipulative` (minh họa chia 70% Train / 15% Validation / 15% Test), `LogicTileSorterManipulative` (phân loại bài toán Hồi quy / Phân lớp / Phân cụm hoặc phân loại vị trí công việc Chủ đề G), và `math-2d` (hiện mới vẽ được hàm giải tích liên tục, chưa vẽ được scatter plot phân màu nhãn và vùng quyết định).
- **Khối mới đề xuất (`ml-sandbox` - P1):** Biểu đồ 2D cho phép chạm/click chấm điểm truy vấn mới, kéo thanh chọn $k \in \{1, 3, 5, 7\}$ cho k-NN hoặc chạy bước lặp k-Means và Monte Carlo, tô vùng quyết định để thấy trực tiếp Overfitting ($k = 1$) vs Underfitting ($k$ lớn).
- **Khối mới đề xuất (`confusion-matrix-lab` - P1):** Cho phép chỉnh 4 ô `TP`, `FP`, `TN`, `FN` (hoặc thanh ngưỡng quyết định từ `0.1` đến `0.9`) và quan sát tức thời đường đánh đổi giữa `Precision` và `Recall` cùng cảnh báo Accuracy Paradox.
- **Khối mới đề xuất (`wireframe-layout-builder` - P2 và `::track-switcher` - P0):** Kéo thả/kiểm thử bố cục 5 vùng trang web Desktop/Mobile và bộ chuyển nhánh `[Chung | CS | ICT]` đồng bộ hồ sơ học tập.

````markdown
```ml-sandbox
{
  "algorithm": "knn",
  "title": "Khám phá ảnh hưởng của tham số k trong k-NN",
  "kDefault": 3,
  "kOptions": [1, 3, 5, 7],
  "metric": "euclidean",
  "points": [
    { "x": 1.2, "y": 2.0, "label": "Đạt" },
    { "x": 2.0, "y": 2.8, "label": "Đạt" },
    { "x": 2.5, "y": 1.5, "label": "Chưa đạt" },
    { "x": 4.2, "y": 4.5, "label": "Đạt" },
    { "x": 1.0, "y": 4.2, "label": "Chưa đạt" },
    { "x": 3.0, "y": 3.1, "label": "Chưa đạt" }
  ],
  "queryPoint": { "x": 2.2, "y": 2.6 },
  "allowClickAddQuery": true,
  "showDistanceLines": true
}
```
````

````markdown
```confusion-matrix-lab
{
  "title": "Đánh giá mô hình sàng lọc bệnh hiếm (1000 mẫu)",
  "positiveLabel": "Mắc bệnh",
  "negativeLabel": "Khỏe mạnh",
  "initial": { "tp": 18, "fp": 40, "tn": 940, "fn": 2 },
  "showFormulas": true,
  "presets": [
    { "name": "Mô hình A (Đoán toàn khỏe)", "tp": 0, "fp": 0, "tn": 980, "fn": 20 },
    { "name": "Mô hình B (Sàng lọc tốt)", "tp": 18, "fp": 40, "tn": 940, "fn": 2 }
  ]
}
```
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương khác |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | Phần I (24 câu chung): Chủ đề G chiếm 2 đến 3 câu (0,5 đến 0,75 điểm). Phần II: Chọn 2 trong 4 câu riêng (2 câu CS HOẶC 2 câu ICT = 2,0 điểm) | NB đến VDC | Kết nối trực tiếp Chương 3-4 lớp 11 (CSDL/SQL cho ICT; Cấu trúc dữ liệu & Thuật toán cho CS) |
| ĐGNL (HSA, V-ACT, TSA) | Đọc biểu đồ phân tán, ma trận nhầm lẫn và mô phỏng xác suất Monte Carlo | TH đến VDC | Liên kết Toán 12 (Thống kê, Xác suất có điều kiện và Công thức Bayes) |

- **Tỷ lệ ngân hàng bài tập tương tự:** Phần Chung Chủ đề G (25%, nhận diện nhóm nghề, nhiệm vụ vị trí và liên ngành); Phần Riêng CS (40%, Hồi quy/Phân lớp/Phân cụm, truy vết mã Monte Carlo, tính tay k-NN/k-Means, Ma trận nhầm lẫn và Phần II Đúng/Sai); Phần Riêng ICT (35%, thiết kế web nhiều trang, chẩn đoán lỗi bố cục/liên kết/Responsive, bảo trì máy tính và khắc phục sự cố mạng theo chuẩn Phần II).

### Điểm mù kỹ thuật cần lưu ý

1. **Thiếu công tắc chọn nhánh CS / ICT ở cấp hồ sơ người dùng trên Ahademy.** Cần lưu `informaticsTrack: "cs" | "ict" | "both"` để cá nhân hóa lộ trình lớp 11-12 và cấu hình chính xác đề thi thử trong `ExamSimulator` (24 câu Phần I + 2 câu Phần II chung + 2 câu Phần II đúng nhánh đã chọn).
2. **Cầu nối liên môn giữa Tin học 12 CS (Ma trận nhầm lẫn) và Toán 12 (Xác suất có điều kiện, Công thức Bayes).** `Precision` chính là $P(\text{Bệnh} \mid \text{Dương tính})$ còn `Recall` chính là $P(\text{Dương tính} \mid \text{Bệnh})$; gắn liên kết chéo hai chiều giúp học sinh hiểu sâu vượt trội cả hai môn.
3. **Đầu tư cân xứng cho nhánh ICT.** Bên cạnh nhánh CS, một tỷ lệ rất lớn thí sinh cả nước chọn nhánh ICT; hệ thống `sql-sandbox`, `web-sandbox` và kịch bản bảo trì/dự án số tạo lợi thế khác biệt rõ rệt cho Ahademy.
4. **Kiểm soát độ nặng tài nguyên khi mô phỏng Học máy trên di động.** Cài đặt `ml-sandbox` và `confusion-matrix-lab` bằng TypeScript thuần nhẹ vài kilobyte thay vì nạp nặng `scikit-learn`/`numpy` qua Pyodide; chỉ nạp `py-sandbox` khi học sinh viết mã Python mô phỏng Monte Carlo.
5. **Bổ sung Rubric 10 điểm có thể tích chọn trực tiếp cho sản phẩm dự án web ICT.** Đánh giá 5 tiêu chí: Cấu trúc thông tin, Thẩm mỹ và Tương phản, Responsive di động, Tối ưu tài nguyên, Nội dung và Bản quyền.
