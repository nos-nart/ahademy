---
topicId: "math-10-ch05-thong-ke-mau-so-lieu-khong-ghep-nhom"
subject: "math"
grade: 10
chapterNumber: 5
title: "Thống kê: Số gần đúng, sai số và các số đặc trưng của mẫu số liệu không ghép nhóm"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương V: Các số đặc trưng của mẫu số liệu không ghép nhóm (Bài 12, Bài 13, Bài 14)"
  ctst: "Toán 10, Tập 1, Chương VI: Thống kê (Bài 1, Bài 2, Bài 3, Bài 4)"
  cd: "Toán 10, Tập 2, Chương VI: Một số yếu tố thống kê và xác suất (Bài 1, Bài 2, Bài 3)"
examWeight:
  thptNational: "Nền tảng trực tiếp cho 1 đến 2 câu Thống kê mẫu ghép nhóm ở Toán 11 và Toán 12 (khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn trong Phần I, II, III của đề THPT từ 2025)"
  dgnl: "1 đến 2 câu đọc bảng số liệu, tìm trung vị, tứ phân vị, phát hiện ngoại lệ và nhận xét độ ổn định mẫu số liệu trong HSA, V-ACT, TSA"
  schoolTests: "20% đến 30% đề kiểm tra cuối kỳ 1 (KNTT, CTST) hoặc giữa kỳ 2 (CD)"
estimatedStudyHours:
  core: 10
  mastery: 16
prerequisites:
  - "Thu thập, phân loại dữ liệu, bảng tần số, số trung bình cộng ở THCS"
  - "math-10-ch01-menh-de-va-tap-hop"
unlocks:
  - "math-11-cac-so-dac-trung-do-xu-the-trung-tam-mau-ghep-nhom"
  - "math-12-cac-so-dac-trung-do-muc-do-phan-tan-mau-ghep-nhom"
---

# Chương 5: Thống kê mẫu số liệu không ghép nhóm

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Thống kê mô tả giải quyết bài toán tóm gọn một tập dữ liệu rời rạc thành vài con số đại diện để ra quyết định. Chương này gồm ba trụ cột: (i) **Số gần đúng và sai số** giúp biết một phép đo thực tế chính xác đến mức nào và làm tròn đến hàng nào là hợp lý; (ii) **Các số đặc trưng đo xu thế trung tâm** ($\bar{x}, M_e, Q_1, Q_2, Q_3, M_o$) trả lời câu hỏi "mẫu số liệu tập trung quanh giá trị nào"; (iii) **Các số đặc trưng đo độ phân tán** ($R, \Delta_Q, s^2, s$) trả lời câu hỏi "các số liệu phân tán rộng hay tập trung ổn định quanh tâm".

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5): giả sử 10 bạn trong quán trà sữa có thu nhập trung bình 10 triệu đồng/tháng. Nếu một tỷ phú thu nhập 1 tỷ đồng bước vào quán, **số trung bình** lập tức nhảy vọt lên gần 100 triệu (bị nhiễu nặng bởi một người ngoại lệ), nhưng **trung vị** (người đứng chính giữa hàng khi xếp từ thấp đến cao) hầu như không nhúc nhích. Hai đội bắn cung có điểm trung bình bằng nhau là 8 điểm, nhưng đội A toàn bắn trúng 7, 8, 9 còn đội B bắn lúc 2 lúc 10 thì **độ lệch chuẩn** sẽ chỉ ra ngay đội A ổn định hơn nhiều.

### Điểm chạm thực tế (Real-world hook)

1. **Phân tích lương và bất động sản:** Các báo cáo thị trường lao động dùng trung vị ($Q_2$) và khoảng tứ phân vị ($\Delta_Q = Q_3 - Q_1$) thay vì trung bình cộng để tránh bị méo bởi nhóm siêu giàu ở đầu trên.
2. **Kiểm soát chất lượng (QC) và thể thao:** Nhà máy đóng gói dùng độ lệch chuẩn $s$ để kiểm tra xem trọng lượng các gói cà phê có đồng đều không; huấn luyện viên bóng rổ chọn cầu thủ ném ổn định (độ lệch chuẩn thấp) cho trận chung kết.
3. **Phát hiện gian lận và cảm biến lỗi:** Quy tắc giá trị bất thường (outlier) $x > Q_3 + 1{,}5\Delta_Q$ hoặc $x < Q_1 - 1{,}5\Delta_Q$ là bộ lọc thống kê cơ sở để nhận diện giao dịch bất thường hoặc số đo cảm biến bị nhiễu.

### Mục tiêu học sinh cần đạt

- Phân biệt được sai số tuyệt đối $\Delta_a = |a - \bar{a}| \le d$ và sai số tương đối $\delta_a = \frac{\Delta_a}{|a|} \le \frac{d}{|a|}$; biết đánh giá phép đo nào chính xác hơn dựa trên sai số tương đối.
- Làm tròn được số gần đúng theo độ chính xác $d$ cho trước (quy tắc làm tròn đến hàng cao hơn một bậc so với hàng của chữ số khác $0$ đầu tiên từ trái sang của $d$).
- Tính thành thạo số trung bình $\bar{x}$, trung vị $M_e$, các tứ phân vị $Q_1, Q_2, Q_3$ và mốt $M_o$ của mẫu số liệu không ghép nhóm (dạng liệt kê và dạng bảng tần số).
- Tính thành thạo khoảng biến thiên $R = x_{\max} - x_{\min}$, khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$, phương sai $s^2$ và độ lệch chuẩn $s$; phát hiện được giá trị bất thường (ngoại lệ).
- Biết giải thích ý nghĩa thực tế của từng số đặc trưng để so sánh hai mẫu số liệu và chọn đại diện hợp lý khi mẫu có ngoại lệ.

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Thời điểm giảng dạy | Tập 1, Chương V (cuối HK1). | Tập 1, Chương VI (cuối HK1). | **Tập 2, Chương VI (HK2)**, ghép chung chương với Xác suất. |
| Số bài học và biểu đồ | 3 bài: Số gần đúng và sai số; Xu thế trung tâm; Độ phân tán. | 4 bài: có riêng **Bài 2 Mô tả và biểu diễn dữ liệu trên các bảng và biểu đồ** (cột, đường, quạt, phát hiện sai sót biểu đồ). | 3 bài Thống kê (Bài 1, 2, 3) trước khi nối sang 2 bài Xác suất (Bài 4, 5). |
| Phương sai $s^2$ và phương sai hiệu chỉnh $\hat{s}^2$ | Định nghĩa chính $s^2 = \frac{1}{n}\sum (x_i - \bar{x})^2$, giới thiệu thêm chú thích $\hat{s}^2 = \frac{1}{n-1}\sum (x_i - \bar{x})^2$ khi ước lượng tổng thể. | Định nghĩa $s^2$ chia cho $n$, có ghi chú về phương sai hiệu chỉnh chia $n - 1$ trong thực tế thống kê. | Tập trung hoàn toàn vào công thức chuẩn $s^2 = \frac{1}{n}\sum (x_i - \bar{x})^2$ và $s = \sqrt{s^2}$. |
| Quy ước tính $Q_1, Q_3$ | Sắp mẫu không giảm; nếu $n$ lẻ thì **bỏ $Q_2$** rồi lấy trung vị của nửa trái ($Q_1$) và nửa phải ($Q_3$). | Thống nhất cùng quy ước bỏ $Q_2$ khi $n$ lẻ (Tukey exclusive hinges). | Thống nhất cùng quy ước bỏ $Q_2$ khi $n$ lẻ. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Số gần đúng và sai số

1. **Dạng 1.1: Làm tròn số gần đúng theo độ chính xác $d$ và xác định số quy tròn**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho $\bar{a} = a \pm d$ (ví dụ $\bar{a} = 123456 \pm 300$ hoặc $\bar{a} = 3{,}14159 \pm 0{,}002$), yêu cầu viết số quy tròn của $a$.
   - Kỹ năng cốt lõi: Tìm hàng của chữ số khác 0 đầu tiên bên trái của $d$ (ví dụ $300$ là hàng trăm, $0{,}002$ là hàng phần nghìn) rồi làm tròn $a$ đến hàng lớn hơn liền kề (hàng nghìn, hàng phần trăm).

2. **Dạng 1.2: Đánh giá sai số tuyệt đối, sai số tương đối và so sánh độ chính xác hai phép đo**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho hai phép đo có độ lớn và độ chính xác khác nhau (ví dụ đo chiều dài cây cầu vs đo đường kính đồng xu), hỏi phép đo nào chính xác hơn.
   - Kỹ năng cốt lõi: Tính chặn trên sai số tương đối $\delta_a \le \frac{d}{|a|}$; phép đo có sai số tương đối nhỏ hơn thì chính xác hơn.

### Dạng 2: Các số đặc trưng đo xu thế trung tâm ($\bar{x}, M_e, Q_1, Q_2, Q_3, M_o$)

1. **Dạng 2.1: Tính $\bar{x}, M_e, Q_1, Q_2, Q_3, M_o$ cho mẫu liệt kê và bảng tần số**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho dãy 8 đến 20 số liệu chưa sắp xếp, hoặc bảng tần số $(x_i; n_i)$, yêu cầu tính các số đặc trưng.
   - Kỹ năng cốt lõi: **Luôn sắp xếp dãy không giảm trước khi tìm $M_e, Q_1, Q_3$**; kiểm tra tổng tần số $n$ chẵn hay lẻ; xác định tần số tích lũy khi đọc từ bảng tần số.

2. **Dạng 2.2: Tìm tham số ẩn $x$ hoặc tần số ẩn $k$ khi biết số trung bình, trung vị hoặc tứ phân vị**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Mẫu số liệu có một giá trị ẩn $x$ (hoặc thiếu một tần số), biết $\bar{x} = m$ hoặc $M_e = m$, yêu cầu tìm $x$.

3. **Dạng 2.3: Lựa chọn số đặc trưng đại diện phù hợp cho bài toán thực tế**
   - Mức độ: TH.
   - Dấu hiệu nhận biết: Hỏi nên chọn số trung bình, trung vị hay mốt để đại diện cho kích cỡ áo bán chạy nhất ($M_o$), mức lương có giám đốc hưởng lương đột biến ($M_e$), hay điểm kiểm tra phân bố đều ($\bar{x}$).

### Dạng 3: Các số đặc trưng đo độ phân tán ($R, \Delta_Q, s^2, s$) và giá trị bất thường

1. **Dạng 3.1: Tính khoảng biến thiên $R$, khoảng tứ phân vị $\Delta_Q$, phương sai $s^2$, độ lệch chuẩn $s$**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho mẫu số liệu hoặc bảng tần số, yêu cầu tính $R, \Delta_Q, s^2, s$ hoặc so sánh độ ổn định của hai nhóm đối tượng.

2. **Dạng 3.2: Phát hiện và đếm số giá trị bất thường (ngoại lệ)**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Yêu cầu tìm các giá trị bất thường trong mẫu, hoặc tìm điều kiện tham số $x$ để $x$ là giá trị bất thường.
   - Kỹ năng cốt lõi: Tính đúng $Q_1, Q_3$, lập hai ngưỡng $L = Q_1 - 1{,}5\Delta_Q$ và $U = Q_3 + 1{,}5\Delta_Q$, lọc các giá trị $x < L$ hoặc $x > U$.

3. **Dạng 3.3: Sự biến đổi các số đặc trưng khi biến đổi tuyến tính mẫu ($y_i = ax_i + b$) hoặc thêm/bớt phần tử**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Cộng thêm $b$ hoặc nhân hệ số $a$ cho toàn bộ mẫu (đổi đơn vị độ C sang độ F, tăng lương đồng loạt 10%), hoặc thêm/loại bỏ một phần tử ngoại lệ, hỏi $\bar{x}, Q_2, \Delta_Q, s^2, s$ thay đổi ra sao.
   - Kỹ năng cốt lõi: Nhớ quy luật $\bar{y} = a\bar{x} + b$, $s_y^2 = a^2 s_x^2$, $s_y = |a| s_x$, $R_y = |a| R_x$, $\Delta_{Q_y} = |a| \Delta_{Q_x}$ (cộng hằng số $b$ không làm đổi bất kỳ số đo phân tán nào!).

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC)

Thống kê thu nhập hàng tháng (đơn vị: triệu đồng) của 11 nhân viên trong một cửa hàng theo thứ tự tăng dần gồm: $7; 8; 8; 9; 10; 10; 11; 12; 12; 13; x$ với $x > 13$. Biết rằng $x$ là giá trị bất thường duy nhất của mẫu số liệu và nếu loại bỏ $x$ khỏi mẫu thì số trung bình của mẫu mới giảm đi đúng $2$ triệu đồng so với số trung bình của mẫu ban đầu.
a) Tìm giá trị $x$ và kiểm chứng điều kiện giá trị bất thường.
b) Tính độ giảm của độ lệch chuẩn $s$ (làm tròn đến hàng phần trăm) sau khi loại bỏ $x$.

### Cách 1: Giải chuẩn tự luận (Tính trực tiếp theo định nghĩa)

**Bước 1.** Tính số trung bình của mẫu 10 giá trị đầu:
$$S_{10} = 7 + 8 + 8 + 9 + 10 + 10 + 11 + 12 + 12 + 13 = 100 \Rightarrow \bar{x}_{10} = \frac{100}{10} = 10.$$
Số trung bình của mẫu ban đầu là $\bar{x}_{11} = \frac{100 + x}{11}$.
Theo giả thiết $\bar{x}_{11} - \bar{x}_{10} = 2$:
$$\frac{100 + x}{11} - 10 = 2 \Leftrightarrow 100 + x = 132 \Leftrightarrow x = 32.$$

**Bước 2.** Kiểm chứng $x = 32$ là giá trị bất thường duy nhất của mẫu 11 phần tử ($7; 8; 8; 9; 10; 10; 11; 12; 12; 13; 32$):
- Cỡ mẫu $n = 11$ lẻ nên $Q_2 = x_6 = 10$.
- Nửa dưới gồm 5 phần tử $(7; 8; 8; 9; 10) \Rightarrow Q_1 = 8$.
- Nửa trên gồm 5 phần tử $(11; 12; 12; 13; 32) \Rightarrow Q_3 = 12$.
- Khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1 = 4$.
- Ngưỡng bất thường: $Q_1 - 1{,}5\Delta_Q = 2$ và $Q_3 + 1{,}5\Delta_Q = 18$.
Vì $7 \ge 2$, $13 \le 18$ và $32 > 18$, nên $x = 32$ đúng là giá trị bất thường duy nhất.

**Bước 3.** Tính độ lệch chuẩn trước và sau khi loại $x = 32$:
- Mẫu 10 phần tử ($\bar{x}_{10} = 10$):
  $$s_{10}^2 = \frac{(-3)^2 + 2(-2)^2 + (-1)^2 + 0^2 + 0^2 + 1^2 + 2(2)^2 + 3^2}{10} = \frac{36}{10} = 3{,}6 \Rightarrow s_{10} = \sqrt{3{,}6} \approx 1{,}8974.$$
- Mẫu 11 phần tử ($\bar{x}_{11} = 12$):
  $$s_{11}^2 = \frac{(-5)^2 + 2(-4)^2 + (-3)^2 + 2(-2)^2 + (-1)^2 + 2(0)^2 + 1^2 + 20^2}{11} = \frac{476}{11} \Rightarrow s_{11} = \sqrt{\frac{476}{11}} \approx 6{,}5782.$$
Độ giảm của độ lệch chuẩn: $\Delta s = s_{11} - s_{10} \approx 6{,}5782 - 1{,}8974 = 4{,}6808 \approx 4{,}68$ (triệu đồng).

- **Khi nào dùng:** Khi làm tự luận hoặc cần trình bày từng bước công thức định nghĩa rõ ràng.
- **Ưu điểm:** Trực tiếp, dễ kiểm soát từng hiệu $(x_i - \bar{x})^2$ khi $\bar{x}$ là số nguyên đẹp.
- **Giới hạn dễ sai:** Khi $\bar{x}$ là số thập phân vô hạn tuần hoàn (ví dụ $\bar{x} = \frac{103}{11}$), tính từng bình phương $(x_i - \bar{x})^2$ bằng tay rất chậm và dễ sai số làm tròn.

### Cách 2: Kỹ thuật nhanh chuyển tâm trung bình (Định lí phân rã phương sai)

1. **Nhẩm nhanh $x$:** Phần dư của $x$ so với trung bình nhóm 10 người ($\bar{x}_{10} = 10$) khi chia đều cho cả 11 người làm trung bình tăng thêm $2$, nên $x - 10 = 11 \times 2 = 22 \Rightarrow x = 32$ (không cần lập phương trình).
2. **Chuyển nhanh tổng bình phương độ lệch từ mẫu 10 sang mẫu 11:**
   Đã có $\sum_{i=1}^{10} (x_i - 10)^2 = 36$. Khi dịch tâm từ $10$ sang $12$, tổng bình phương độ lệch của 10 phần tử đầu tăng thêm đúng $10(10 - 12)^2 = 40$ (vì $\sum_{i=1}^{10}(x_i - 10) = 0$). Cộng thêm phần đóng góp của $x = 32$ là $(32 - 12)^2 = 400$:
   $$\sum_{i=1}^{11} (x_i - 12)^2 = 36 + 40 + 400 = 476 \Rightarrow s_{11} = \sqrt{\frac{476}{11}}.$$
   Toàn bộ phép tính mất chưa đến 15 giây mà không phải tính lại 10 hiệu $(x_i - 12)^2$.

- **Khi nào dùng:** Câu trắc nghiệm Phần II, Phần III yêu cầu thêm hoặc bớt 1 phần tử (hoặc gộp 2 nhóm mẫu đã biết $\bar{x}_1, s_1$ và $\bar{x}_2, s_2$).
- **Ưu điểm:** Tiết kiệm hơn 60% số phép tính bình phương và hoạt động chính xác ngay cả khi đề không liệt kê từng số $x_i$ mà chỉ cho sẵn $\bar{x}_{10}$ và $s_{10}$.
- **Giới hạn dễ sai:** Học sinh cần nhớ chính xác hệ thức gộp $\sum (x_i - \bar{x}_{\text{mới}})^2 = n s_{\text{cũ}}^2 + n(\bar{x}_{\text{cũ}} - \bar{x}_{\text{mới}})^2$, tránh quên số hạng $n(\bar{x}_{\text{cũ}} - \bar{x}_{\text{mới}})^2$.

### Cách 3: Kiểm chứng nhanh bằng Casio fx-580VN X (Chế độ Statistics 1-Variable)

1. Bật cột tần số: `SHIFT MENU -> xuống -> 3 (Statistics) -> 1 (On)`.
2. Vào `MENU 6 -> 1 (1-Variable)`. Nhập bảng giá trị `x` gồm `7, 8, 9, 10, 11, 12, 13, 32` và cột tần số `Freq` tương ứng `1, 2, 1, 2, 1, 2, 1, 1`.
3. Nhấn `AC`, rồi bấm `OPTN -> 2 (1-Variable Calc)`. Đọc trực tiếp trên màn hình:
   - $\bar{x} = 12$
   - $\sigma_x^2 = 43{,}2727\dots$, $\sigma_x = 6{,}5782\dots$ (đây chính là phương sai $s^2$ và độ lệch chuẩn $s$ chia cho $n$ theo SGK Toán 10!)
   - Cuộn xuống đọc `Q1 = 8`, `Med = 10`, `Q3 = 12`.
4. Quay lại `OPTN -> 3 (Data)` xóa dòng `32`, bấm lại `OPTN -> 2` đọc $\sigma_x = 1{,}89736\dots$, lấy hiệu $6{,}5782 - 1{,}8974 \approx 4{,}68$.

- **Khi nào dùng:** Mọi bài toán có dãy số liệu cụ thể từ 7 phần tử trở lên trong phòng thi trắc nghiệm.
- **Ưu điểm:** Tốc độ cực nhanh, gần như miễn nhiễm với sai sót cộng trừ, cho ra đồng thời cả $\bar{x}, \sum x^2, Q_1, Q_2, Q_3, \sigma_x$.
- **Giới hạn dễ sai:** Bẫy lớn nhất trên Casio fx-580VN X là **đọc nhầm dòng $s_x$ (chia cho $n - 1$, ra $6{,}8993$)** thay vì **dòng $\sigma_x$ (chia cho $n$, ra $6{,}5782$)**!

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy không sắp xếp mẫu số liệu trước khi tìm trung vị và tứ phân vị.** Đề cố tình cho dãy số lộn xộn kiểu $12; 8; 15; 7; 10; 9; 14$ rồi đưa mệnh đề "Trung vị của mẫu là $7$" (lấy luôn số đứng giữa dãy chưa sắp xếp).
2. **Bẫy quy ước tính $Q_1, Q_3$ khi $n$ lẻ.** Một số học sinh dùng công thức nội suy Excel hoặc giữ lại $Q_2$ vào cả hai nửa khi $n$ lẻ, dẫn đến ra kết quả $Q_1, Q_3$ lệch hẳn so với đáp án chuẩn GDPT 2018 (bỏ $Q_2$ khi $n$ lẻ).
3. **Bẫy nhầm ký hiệu $s_x$ với $\sigma_x$ trên máy tính Casio.** Ký hiệu $s$ trong SGK Toán 10 GDPT 2018 (chia cho $n$) lại tương ứng với phím **$\sigma_x$** trên Casio fx-580VN X và fx-880BTG, còn ký hiệu **$s_x$** trên máy tính lại là độ lệch chuẩn hiệu chỉnh chia cho $n - 1$. Đề Phần II thường gài đúng giá trị chia $n - 1$ vào một mệnh đề sai.
4. **Bẫy nhận định ảnh hưởng của phép tịnh tiến $y_i = x_i + b$ lên độ phân tán.** Ví dụ "Nếu mỗi học sinh được cộng thêm 1 điểm khuyến khích thì phương sai tăng thêm 1". Mệnh đề này **Sai**: cộng hằng số vào mọi giá trị chỉ làm tăng $\bar{x}, Q_1, Q_2, Q_3$ thêm 1, còn $R, \Delta_Q, s^2, s$ giữ nguyên tuyệt đối.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy làm tròn số theo độ chính xác $d$.** Đề cho $\bar{a} = 15{,}318 \pm 0{,}05$. Học sinh thấy $0{,}05$ có 2 chữ số thập phân nên làm tròn $15{,}318$ thành $15{,}32$ (hàng phần trăm), đây là kết quả **Sai**. Chữ số khác $0$ đầu tiên của $0{,}05$ ở hàng phần trăm, nên phải làm tròn đến hàng lớn hơn một bậc là hàng phần chục, thu được **$15{,}3$**.
2. **Bẫy quên dấu hiệu nhân tần số $n_i$ khi tính bằng bảng tần số.** Học sinh đếm nhầm số dòng bảng tần số làm cỡ mẫu $n$ thay vì tổng tần số $N = \sum n_i$, hoặc quên nhập cột `Freq` trên Casio.
3. **Bẫy ngưỡng bất thường dùng dấu `>` và `<` chặt vs có dấu bằng.** Giá trị bất thường theo SGK là $x > Q_3 + 1{,}5\Delta_Q$ hoặc $x < Q_1 - 1{,}5\Delta_Q$ (chặt). Nếu một số đúng bằng $Q_3 + 1{,}5\Delta_Q$ thì không bị coi là ngoại lệ.
4. **Bẫy quên căn bậc hai giữa phương sai $s^2$ và độ lệch chuẩn $s$.** Đề hỏi độ lệch chuẩn nhưng học sinh bấm ra phương sai $\sigma_x^2$ rồi điền luôn kết quả chưa khai căn (hoặc ngược lại).

---

## 5. Mẫu trình bày nội dung tối ưu

1. **Thẻ cảnh báo đối chiếu ký hiệu SGK và màn hình Casio (`warning` callout đặt ngay cạnh công thức $s^2, s$).** Hiển thị bảng đối chiếu 2 hàng bắt buộc: `SGK Toán 10: s^2, s (chia n)` tương ứng `Casio: sigma_x^2, sigma_x`; `Phương sai hiệu chỉnh s_hat^2 (chia n-1)` tương ứng `Casio: s_x^2, s_x`.
2. **Sơ đồ phân chia tứ phân vị cho cả 4 trường hợp $n \equiv 0, 1, 2, 3 \pmod 4$.** Thay vì diễn đạt bằng chữ dài dòng, vẽ trực quan 4 thanh dãy ô số cho $n = 8, 9, 10, 11$ chỉ rõ ô nào bị gạch bỏ ở giữa ($Q_2$) và vị trí mũi tên chỉ $Q_1, Q_2, Q_3$.
3. **Biểu đồ hộp (Box plot) kèm trục ngưỡng ngoại lệ.** Dù SGK không bắt buộc học sinh tự vẽ box plot, hình vẽ biểu đồ hộp với hộp $[Q_1; Q_3]$, vạch $Q_2$, hai râu giới hạn $[Q_1 - 1{,}5\Delta_Q; Q_3 + 1{,}5\Delta_Q]$ và chấm đỏ ngoại lệ $x = 32$ nằm tách biệt giúp học sinh nhớ công thức $1{,}5\Delta_Q$ ngay lập tức mà không bao giờ nhầm hệ số.
4. **Bảng tóm tắt phép biến đổi mẫu $y_i = ax_i + b$.** Một bảng gọn 2 cột so sánh nhóm "Bị tịnh tiến theo $+b$" ($\bar{x}, Q_1, Q_2, Q_3, M_o$) và nhóm "Bất biến theo $+b$, co giãn theo $|a|$ hoặc $a^2$" ($R, \Delta_Q, s, s^2$).

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `ComarkMarkdownRenderer`: bảng GFM (hiển thị bảng tần số, bảng so sánh 2 mẫu số liệu, bảng quy tắc làm tròn theo $d$), 5 hộp cảnh báo (`warning`/`caution` cho bẫy phím Casio $\sigma_x$ vs $s_x$ và bẫy làm tròn $d$).
- `StemMarkdownRenderer`: hỗ trợ `\overline{x}`, `\bar{x}`, `\sum_{i=1}^{n}`, `\sigma`, `\Delta`, `\approx`, `\pm`, `\sqrt{...}`, `\frac{...}{...}`.

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Khối mới: Biểu đồ thống kê mẫu rời rạc (`stat-chart` fence)

Cả 5 STEM fence hiện tại (`math-2d`, `math-3d`, `chem-2d`, `bio-diagram`, `cs-graph`) đều **không vẽ được bất kỳ loại biểu đồ thống kê nào**: không có biểu đồ hộp (box plot), biểu đồ chấm (dot plot), biểu đồ cột tần số hay biểu đồ so sánh 2 phân phối. Khối `stat-chart` này không chỉ phục vụ Toán 10 mà còn dùng trực tiếp cho Toán 11, Toán 12 (mẫu ghép nhóm histogram) và Địa lí.

Ví dụ cú pháp fence đề xuất:

````markdown
```stat-chart
{
  "chartKind": "box_and_dot",
  "title": "Thu nhập nhân viên cửa hàng (triệu đồng)",
  "axisRange": [5, 35],
  "series": [
    {
      "id": "with_outlier",
      "label": "Mẫu ban đầu (n = 11)",
      "values": [7, 8, 8, 9, 10, 10, 11, 12, 12, 13, 32],
      "showMeanMarker": true,
      "showOutlierFences": true,
      "quartileMethod": "gdpt2018_exclusive"
    },
    {
      "id": "without_outlier",
      "label": "Mẫu sau khi bỏ ngoại lệ (n = 10)",
      "values": [7, 8, 8, 9, 10, 10, 11, 12, 12, 13],
      "showMeanMarker": true,
      "showOutlierFences": false,
      "quartileMethod": "gdpt2018_exclusive"
    }
  ]
}
```
````

#### 2. Khối Interactive Lab mới: `OutlierSensitivityLab` (phòng thí nghiệm kéo điểm ngoại lệ)

4 lab hiện có trong `packages/domain/src/interactive-lab.ts` không mô phỏng được mẫu số liệu thống kê. Một lab cho học sinh kéo thả chấm tròn thứ 11 ($x$) dọc theo trục số từ $13$ lên $35$ và nhìn đồng hồ số của $\bar{x}$, $Q_2$, $\Delta_Q$ và $s$ nhảy trực tiếp sẽ khắc sâu bản chất thống kê hơn mọi đoạn văn giải thích: $\bar{x}$ và $s$ chạy vọt theo $x$, còn $Q_2$ và $\Delta_Q$ đứng im hoàn toàn!

#### 3. Khối MDC mới: Dãy chia tứ phân vị minh họa trực quan (`::quartile-strip`)

Hiển thị một dãy số đã sắp xếp dưới dạng các ô vuông liên tiếp, tự động tô đậm ô $Q_2$ (hoặc vạch giữa 2 ô khi $n$ chẵn), làm mờ ô trung vị bị loại khi $n$ lẻ và gắn nhãn mũi tên $Q_1, Q_3$ tương ứng cho nửa trái và nửa phải.

```markdown
::quartile-strip{values="7,8,8,9,10,10,11,12,12,13,32" method="gdpt2018_exclusive"}
::
```

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Chương 5 Toán 10 là nền trực tiếp cho câu Phần I, Phần II và Phần III về Thống kê mẫu ghép nhóm Toán 11 và Toán 12 (tính $R, \Delta_Q, s^2, s$ và so sánh độ ổn định hai bảng số liệu thực tế). | NB đến VD | Toàn bộ tư duy định nghĩa $\bar{x}, Q_1, Q_2, Q_3, s^2, s$ ở lớp 10 được kế thừa nguyên vẹn khi chuyển sang mẫu ghép nhóm ở lớp 11, 12. |
| ĐGNL ĐHQG Hà Nội (HSA) | Tính trung vị, tứ phân vị từ bảng tần số hoặc biểu đồ cột; đánh giá tác động khi thêm/bớt số liệu; nhận định biểu đồ sai lệch. | NB đến VD | Gắn với kỹ năng xử lý bảng biểu và đọc biểu đồ thực tế. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Cụm câu hỏi Phân tích số liệu (6 đến 10 câu): đọc bảng biểu, tính số trung bình có trọng số, độ lệch và sai số tương đối phần trăm. | TH đến VD | Sai số tương đối ở Chương 5 nối thẳng sang bài toán tính tỉ lệ tăng trưởng phần trăm trong V-ACT. |
| ĐGTD ĐHBK Hà Nội (TSA) | Bài toán biến đổi tuyến tính mẫu số liệu, tìm tham số để xuất hiện giá trị bất thường và phân tích độ phân tán hai tập dữ liệu thực nghiệm. | TH đến VDC | Liên kết với thống kê kỹ thuật và phân tích dữ liệu thực nghiệm ở đại học. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Ảnh hưởng ngoại lệ và tìm ẩn số):** Giữ cấu trúc mẫu 10 đến 15 số liệu có 1 giá trị ẩn $x$, xoay 3 biến thể: (i) biết độ chênh $\bar{x}$, tìm $x$ và kiểm chứng ngoại lệ; (ii) tìm giá trị nhỏ nhất nguyên của $x$ để $x$ trở thành giá trị bất thường; (iii) biết thêm 1 giá trị làm phương sai đổi thành $s_{\text{mới}}^2$, tìm giá trị mới.
2. **Template B (So sánh hai nhóm mẫu song song):** Cho bảng điểm/thời gian/năng suất của hai đội hoặc hai dây chuyền máy có cùng $\bar{x}$, yêu cầu so sánh $R, \Delta_Q, s$ qua 4 mệnh đề Đúng/Sai Phần II.
3. **Template C (Làm tròn theo độ chính xác $d$):** Sinh ngẫu nhiên các cặp $(a; d)$ bao phủ cả phần nguyên ($d = 20, 300, 5000$) và phần thập phân ($d = 0{,}05; 0{,}002; 0{,}0004$) để luyện phản xạ dịch đúng một hàng sang trái.

---

## 8. Những điểm có thể đang bỏ sót

1. **Sai khác thuật toán tứ phân vị giữa chuẩn SGK Việt Nam và các thư viện tính toán phổ biến.** Nếu đội kỹ thuật Ahademy xây khối `stat-chart` hoặc trình sinh đề tự động bằng thư viện JS/Python mặc định (`numpy.percentile` hoặc Excel `QUARTILE.INC`), kết quả $Q_1, Q_3$ sẽ **SAI lệch so với SGK GDPT 2018** ở nhiều cỡ mẫu $n$ (ví dụ với dãy 7 số `1, 2, 3, 4, 5, 6, 7`: SGK GDPT 2018 ra $Q_1 = 2, Q_3 = 6$, còn `QUARTILE.INC` ra $Q_1 = 2{,}5, Q_3 = 5{,}5$!). Bắt buộc cài đặt hàm chuẩn `gdpt2018_exclusive` (Tukey exclusive median) làm mặc định cho toàn bộ hệ thống và viết unit test chốt cứng 4 lớp đồng dư $n \bmod 4 \in \{0, 1, 2, 3\}$.
2. **Tương tự với công thức phương sai: mẫu chia $n$ vs mẫu chia $n - 1$.** Các thư viện thống kê thường đặt mặc định `ddof = 1` (chia $n - 1$). Hệ thống sinh đáp án của Ahademy phải mặc định `ddof = 0` (chia $n$) theo đúng SGK Toán 10, 12 GDPT 2018 và chỉ dùng `ddof = 1` khi đề ghi rõ "phương sai hiệu chỉnh".
3. **Chưa khai thác mục "Phát hiện lỗi sai trên biểu đồ" (Đặc sản của sách CTST và đề ĐGNL).** Sách CTST có hẳn Bài 2 dạy học sinh phát hiện biểu đồ đánh lừa thị giác (trục tung không bắt đầu từ $0$, tổng phần trăm biểu đồ quạt khác 100%, chiều rộng cột không đều). Đây là dạng câu hỏi cực hay cho Phần II Đúng/Sai và V-ACT nhưng nhiều nền tảng ôn thi bỏ qua.
4. **Lệch học kỳ giữa CD (HK2) với KNTT và CTST (HK1).** Tương tự Chương 3, lộ trình ôn thi trên Ahademy cần gắn siêu dữ liệu học kỳ theo từng bộ sách.
5. **Kết nối liên môn với Vật lí 10 (Sai số phép đo thực hành).** Bài "Số gần đúng và sai số" trong Toán 10 trùng khớp nội dung với bài "Thực hành tính sai số trong phép đo" ở ngay Chương I Vật lí 10 (sai số tuyệt đối, sai số tỉ đối $\delta A = \frac{\Delta A}{\bar{A}}\cdot 100\%$). Đồng bộ thuật ngữ và liên kết chéo giúp học sinh không bị nhầm lẫn ký hiệu giữa hai môn.
