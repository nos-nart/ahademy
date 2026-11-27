---
topicId: "math-11-ch03-grouped-data-central-tendency"
subject: "math"
grade: 11
chapterNumber: 3
title: "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương III (Bài 8: Mẫu số liệu ghép nhóm; Bài 9: Các số đặc trưng đo xu thế trung tâm)"
  ctst: "Tập 1, Chương V (Bài 1: Số trung bình và mốt của mẫu số liệu ghép nhóm; Bài 2: Trung vị và tứ phân vị của mẫu số liệu ghép nhóm)"
  cd: "Tập 2, Chương V (Bài 1: Các số đặc trưng đo xu thế trung tâm cho mẫu số liệu ghép nhóm)"
examWeight:
  thpt: "4% đến 6% (gần như chắc chắn có 1 câu Phần I NB/TH và thường ghép cùng số đo phân tán lớp 12 trong 1 câu Phần II Đúng/Sai)"
  hsa: "4% đến 6%"
  vact: "6% đến 8% (hay gắn vào nhóm câu phân tích số liệu)"
  tsa: "4% đến 6%"
estimatedStudyHours: 10
prerequisites:
  - "math-10-ch05-ungrouped-statistics"
unlocks:
  - "math-12-ch03-grouped-data-dispersion"
  - "geography-11-data-charts"
---

# Chương 3. Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Ở lớp 10, học sinh làm việc với mẫu số liệu rời rạc gồm 10 đến 20 con số riêng lẻ nên có thể cộng chính xác từng số để tìm trung bình và sắp xếp từng số để tìm trung vị. Trong thực tế, khi khảo sát chiều cao của $4000$ học sinh hay thời gian chạy của $500$ vận động viên, ta không thể in ra toàn bộ danh sách mà phải gom dữ liệu vào các khoảng nửa mở $[a_i; a_{i+1})$ gọi là **mẫu số liệu ghép nhóm**. Cái giá phải trả khi gom nhóm là ta mất thông tin vị trí chính xác của từng phần tử bên trong nhóm. Toàn bộ bốn công thức của chương này ($\bar{x}$, $M_e$, $Q_k$, $M_o$) thực chất là **phương pháp ước lượng bằng nội suy tuyến tính** dựa trên giả định các phần tử phân bố đều bên trong mỗi nhóm.

### Giải thích đơn giản (ELI5)

Hãy tưởng tượng 40 học sinh đứng xếp hàng theo chiều cao nhưng chỉ chia vào 5 phòng theo từng khúc $5\text{ cm}$ (ví dụ phòng $[160; 165)$ có $15$ bạn) và cửa phòng đóng lại. Bạn không nhìn thấy chính xác từng bạn trong phòng cao bao nhiêu. Để ước lượng trung bình, bạn tạm coi cả $15$ bạn trong phòng đó đều cao đúng bằng giá trị giữa phòng là $162,5\text{ cm}$. Để ước lượng bạn đứng chính giữa hàng (người thứ $20$), bạn đếm xem trước phòng $[160; 165)$ đã có $13$ bạn, vậy cần đi sâu thêm $7$ bạn nữa trong tổng số $15$ bạn của phòng đó, tức là tiến thêm $\frac{7}{15}$ chiều rộng căn phòng ($5\text{ cm}$) tính từ mốc $160\text{ cm}$.

### Tình huống thực tế (Real-World Hook)

Một trường THPT đo chiều cao (đơn vị: $\text{cm}$) của $40$ học sinh lớp 11A và gom thành 5 nhóm đều nhau độ rộng $5\text{ cm}$: $[150; 155)$ có $4$ bạn, $[155; 160)$ có $9$ bạn, $[160; 165)$ có $15$ bạn, $[165; 170)$ có $8$ bạn, $[170; 175)$ có $4$ bạn. Xưởng may đồng phục cần ba thông số: cỡ áo phổ biến nhất để nhập vải nhiều nhất (Mốt $M_o$), mức chiều cao chia đôi số học sinh (Trung vị $M_e$), và khoảng chiều cao của nhóm $25\%$ học sinh thấp nhất ($Q_1$) đến $25\%$ cao nhất ($Q_3$) để chia các size S, M, L, XL hợp lý.

### Yêu cầu cần đạt theo GDPT 2018

- Đọc, lập và hiệu chỉnh được bảng tần số ghép nhóm từ bảng số liệu rời rạc hoặc bảng tần số dạng khoảng nguyên (chuyển dạng $[10; 19]$ sang nửa khoảng liên tục $[9,5; 19,5)$).
- Tính đúng giá trị đại diện $c_i = \frac{a_i + a_{i+1}}{2}$ và số trung bình cộng của mẫu số liệu ghép nhóm:
  $$\bar{x} = \frac{n_1 c_1 + n_2 c_2 + \dots + n_k c_k}{n}.$$
- Xác định đúng nhóm chứa trung vị, nhóm chứa các tứ phân vị $Q_1, Q_2, Q_3$ (dựa trên tần số tích lũy) và tính bằng công thức nội suy tuyến tính:
  $$Q_k = u_m + \frac{\frac{kn}{4} - C}{n_m}(u_{m+1} - u_m), \quad k \in \{1; 2; 3\}, \quad M_e = Q_2.$$
- Xác định đúng nhóm chứa mốt (nhóm có tần số lớn nhất khi các nhóm cùng độ dài) và tính mốt:
  $$M_o = u_m + \frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m).$$
- Hiểu ý nghĩa thực tiễn và chọn đúng số đo đại diện cho mẫu số liệu (khi nào ưu tiên $M_e$ thay vì $\bar{x}$ khi có giá trị ngoại lệ, khi nào dùng $M_o$ để ra quyết định sản xuất và kinh doanh).

### Khác biệt giữa 3 bộ sách giáo khoa và ranh giới với lớp 12

Một điểm rất quan trọng về lộ trình: **Chương 3 Toán 11 chỉ dạy các số đo xu thế trung tâm** ($\bar{x}, M_e, Q_1, Q_2, Q_3, M_o$). Các số đo mức độ phân tán của mẫu số liệu ghép nhóm (khoảng biến thiên $R$, khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$, phương sai $s^2$, độ lệch chuẩn $s$) thuộc **Chương III Toán 12**. Tuy nhiên trong bài tập lớp 11, học sinh vẫn cần tính đủ $Q_1, Q_2, Q_3$ chính xác vì đây là đầu vào trực tiếp của khoảng tứ phân vị $\Delta_Q$ ở lớp 12.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 1, Chương III (ngay sau Dãy số). | Tập 1, Chương V (cuối Học kỳ 1, sau Quan hệ song song). | Tập 2, Chương V (gộp chung với Xác suất trong cùng một chương). |
| Hiệu chỉnh khoảng nguyên | Dạy rất kỹ quy tắc hiệu chỉnh $\pm 0,5$ ở Bài 8 (ví dụ `10-19` đổi thành `[9,5; 19,5)`). | Có hướng dẫn hiệu chỉnh khi số liệu rời rạc, tập trung sớm vào tính toán trên bảng đã chia sẵn $[a_i; a_{i+1})$. | Đặt trọng tâm vào quy trình lập bảng tần số ghép nhóm với độ dài các nhóm bằng nhau. |
| Ký hiệu trong công thức | Dùng $[a_i; a_{i+1})$ cho nhóm, $u_m$ và $u_{m+1}$ là hai đầu mút của nhóm chứa $Q_k$ hoặc $M_o$, $C$ là tần số tích lũy trước nhóm $m$. | Dùng $[u_m; u_{m+1})$, ghi rõ $c f_{m-1}$ hoặc $C$ cho tần số tích lũy các nhóm trước, tách riêng hai bài (Trung bình và Mốt, Trung vị và Tứ phân vị). | Ký hiệu tương đồng KNTT, nêu rõ quy ước $n_0 = 0$ khi nhóm mốt là nhóm đầu tiên và $n_{k+1} = 0$ khi nhóm mốt là nhóm cuối cùng. |
| Nhóm có độ dài không đều | Lưu ý không dùng công thức mốt thông thường khi các nhóm không cùng độ dài. | Có chú thích rõ khi nào một mẫu có thể có nhiều mốt hoặc không có mốt. | Nêu nhận xét về mối quan hệ giữa biểu đồ tần số dạng cột và hình ảnh nội suy của mốt. |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Ghép nhóm số liệu và hiệu chỉnh khoảng

1. **Dạng 1.1. Chuyển mẫu số liệu không ghép nhóm sang bảng tần số ghép nhóm.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: đề cho danh sách 20 đến 40 số thô và số nhóm $k$, yêu cầu chọn đầu mút, độ dài nhóm $h$ và đếm tần số từng nhóm.
2. **Dạng 1.2. Hiệu chỉnh bảng số liệu có khoảng rời (số nguyên) thành nửa khoảng liên tục.** Mức độ: `TH`. Dấu hiệu nhận biết: bảng cho các lớp dạng `[10; 19]`, `[20; 29]`, `[30; 39]` có khe hở $1$ đơn vị giữa hai nhóm liên tiếp. Phải hiệu chỉnh thành `[9,5; 19,5)`, `[19,5; 29,5)`, `[29,5; 39,5)` trước khi tính $M_e, Q_k, M_o$.
3. **Dạng 1.3. Đọc bảng tần số ghép nhóm từ biểu đồ cột (histogram) hoặc biểu đồ đoạn thẳng.** Mức độ: `TH`. Dấu hiệu nhận biết: đề không cho bảng mà cho biểu đồ tần số ghép nhóm hoặc tần suất (phần trăm) kèm cỡ mẫu $n$.

### Dạng 2. Tính số trung bình cộng ($\bar{x}$)

1. **Dạng 2.1. Tính $\bar{x}$ trực tiếp từ bảng tần số hoặc bảng tần suất ghép nhóm.** Mức độ: `NB`. Dấu hiệu nhận biết: tính $c_i = \frac{a_i + a_{i+1}}{2}$, rồi áp dụng $\bar{x} = \frac{1}{n}\sum n_i c_i$ hoặc $\bar{x} = \sum f_i c_i$ (nếu bảng cho tần suất tương đối $f_i$).
2. **Dạng 2.2. Bài toán ngược tìm tần số ẩn $x$ hoặc đầu mút ẩn khi biết $\bar{x}$.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: bảng khuyết 1 hoặc 2 tần số $a, b$, đề cho trước cỡ mẫu $n$ và giá trị trung bình $\bar{x}$, yêu cầu lập hệ phương trình tìm $a, b$.

### Dạng 3. Tính trung vị ($M_e$) và các tứ phân vị ($Q_1, Q_2, Q_3$)

1. **Dạng 3.1. Xác định nhóm chứa $Q_1, Q_2, Q_3$ từ bảng tần số tích lũy.** Mức độ: `NB`. Dấu hiệu nhận biết: tính $\frac{n}{4}, \frac{n}{2}, \frac{3n}{4}$ rồi tìm nhóm đầu tiên có tần số tích lũy lớn hơn hoặc bằng ngưỡng đó.
2. **Dạng 3.2. Tính chính xác $M_e, Q_1, Q_3$ bằng công thức nội suy tuyến tính.** Mức độ: `TH`. Dấu hiệu nhận biết: bảng ghép nhóm đầy đủ, yêu cầu tính $Q_1, M_e, Q_3$ (hoặc tính $Q_3 - Q_1$ làm bước đệm lớp 12), làm tròn đến hàng phần chục hoặc phần trăm.
3. **Dạng 3.3. Trường hợp đặc biệt $\frac{kn}{4}$ trùng đúng tần số tích lũy tại đầu mút nhóm.** Mức độ: `VD`. Dấu hiệu nhận biết: ví dụ $n = 40$, $\frac{n}{2} = 20$ và tổng tần số hai nhóm đầu đúng bằng $20$. Khi đó $M_e$ bằng chính đầu mút chung giữa nhóm 2 và nhóm 3.
4. **Dạng 3.4. Bài toán ngược tìm tần số ẩn từ giá trị $M_e$ hoặc $Q_1, Q_3$ cho trước.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: biết $Q_2 = 162,5$, cỡ mẫu $n$, thiếu hai tần số ở hai nhóm khác nhau; phải xác định trước nhóm chứa $162,5$ rồi giải phương trình ẩn $a, b$.

### Dạng 4. Tính mốt ($M_o$) và so sánh, lựa chọn số đặc trưng

1. **Dạng 4.1. Tính $M_o$ trong trường hợp nhóm mốt nằm giữa, nằm đầu ($n_0 = 0$), hoặc nằm cuối ($n_{k+1} = 0$).** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: tìm $\max n_i$, áp công thức và xử lý đúng trường hợp biên.
2. **Dạng 4.2. So sánh hai mẫu số liệu ghép nhóm và ra quyết định thực tiễn.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: so sánh thời gian chờ khám bệnh của hai bệnh viện, so sánh lương trung bình và trung vị của một công ty có giám đốc thu nhập đột biến, chọn ngưỡng khuyến mãi cho $25\%$ khách hàng chi tiêu cao nhất (dùng $Q_3$).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD, tích hợp 4 chỉ số và bài toán ngược).** Bảng số liệu đo chiều cao (cm) của $40$ học sinh lớp 11A cho như sau:

| Chiều cao (cm) | $[150; 155)$ | $[155; 160)$ | $[160; 165)$ | $[165; 170)$ | $[170; 175)$ |
| --- | --- | --- | --- | --- | --- |
| Số học sinh | $4$ | $9$ | $15$ | $8$ | $4$ |

1. Tính số trung bình $\bar{x}$, các tứ phân vị $Q_1, Q_2, Q_3$ và mốt $M_o$ của mẫu số liệu.
2. Nếu nhà trường muốn trao học bổng thể thao cho $25\%$ học sinh cao nhất lớp, cần chọn ngưỡng chiều cao tối thiểu xấp xỉ bao nhiêu cm?
3. (Mở rộng ngược) Giả sử mất số liệu ở nhóm $[155; 160)$ (gọi là $x$) và nhóm $[165; 170)$ (gọi là $y$), nhưng biết tổng $n = 40$ và $Q_2 = \frac{487}{3} \approx 162,33$. Hãy khôi phục $x$ và $y$.

### Cách 1. Chuẩn tự luận bằng lập bảng giá trị đại diện và tần số tích lũy

Bước 1. Bổ sung hai hàng: giá trị đại diện $c_i$ và tần số tích lũy $cf_i$:

| Nhóm | $[150; 155)$ | $[155; 160)$ | $[160; 165)$ | $[165; 170)$ | $[170; 175)$ |
| --- | --- | --- | --- | --- | --- |
| Giá trị đại diện $c_i$ | $152,5$ | $157,5$ | $162,5$ | $167,5$ | $172,5$ |
| Tần số $n_i$ | $4$ | $9$ | $15$ | $8$ | $4$ |
| Tần số tích lũy $cf_i$ | $4$ | $13$ | $28$ | $36$ | $40$ |

Bước 2. Tính số trung bình:
$$\bar{x} = \frac{4\cdot 152,5 + 9\cdot 157,5 + 15\cdot 162,5 + 8\cdot 167,5 + 4\cdot 172,5}{40} = \frac{6495}{40} = 162,375\text{ (cm)}.$$

Bước 3. Tính các tứ phân vị (với $n = 40$ và độ rộng nhóm $h = 5$):
- Tứ phân vị thứ nhất: $\frac{n}{4} = 10$. Vì $4 < 10 \le 13$ nên $Q_1 \in [155; 160)$ với $u_2 = 155$, $C = 4$, $n_2 = 9$:
  $$Q_1 = 155 + \frac{10 - 4}{9}\cdot 5 = 155 + \frac{10}{3} = \frac{475}{3} \approx 158,33\text{ (cm)}.$$
- Trung vị $Q_2$: $\frac{n}{2} = 20$. Vì $13 < 20 \le 28$ nên $Q_2 \in [160; 165)$ với $u_3 = 160$, $C = 13$, $n_3 = 15$:
  $$Q_2 = 160 + \frac{20 - 13}{15}\cdot 5 = 160 + \frac{7}{3} = \frac{487}{3} \approx 162,33\text{ (cm)}.$$
- Tứ phân vị thứ ba: $\frac{3n}{4} = 30$. Vì $28 < 30 \le 36$ nên $Q_3 \in [165; 170)$ với $u_4 = 165$, $C = 28$, $n_4 = 8$:
  $$Q_3 = 165 + \frac{30 - 28}{8}\cdot 5 = 165 + 1,25 = 166,25\text{ (cm)}.$$
- Vậy ngưỡng chọn $25\%$ học sinh cao nhất lớp là $Q_3 = 166,25\text{ cm}$.

Bước 4. Tính mốt $M_o$. Nhóm có tần số lớn nhất là $[160; 165)$ với $n_3 = 15$, $n_2 = 9$, $n_4 = 8$:
$$M_o = 160 + \frac{15 - 9}{(15 - 9) + (15 - 8)}\cdot 5 = 160 + \frac{6}{13}\cdot 5 = \frac{2110}{13} \approx 162,31\text{ (cm)}.$$

Bước 5. Giải bài toán ngược. Vì $Q_2 = \frac{487}{3} \in [160; 165)$ nên nhóm chứa trung vị là nhóm 3 ($n_3 = 15$, $C = 4 + x$). Áp dụng công thức:
$$160 + \frac{20 - (4 + x)}{15}\cdot 5 = \frac{487}{3} \iff \frac{16 - x}{3} = \frac{7}{3} \iff x = 9.$$
Từ tổng cỡ mẫu $4 + x + 15 + y + 4 = 40$, suy ra $y = 40 - 32 = 8$.

### Cách 2. Kỹ thuật trực quan bằng đường gấp khúc tần số tích lũy (Ogive) và quy tắc tam giác đồng dạng cho Mốt

- **Hình học hóa $Q_1, Q_2, Q_3$ bằng đồ thị Ogive.** Nối các điểm đầu mút phải với tần số tích lũy: $(150; 0) \to (155; 4) \to (160; 13) \to (165; 28) \to (170; 36) \to (175; 40)$. Từ các mức tung độ $10, 20, 30$ kẻ ngang sang đường gấp khúc rồi gióng xuống trục hoành, định lý Thales cho đúng công thức nội suy tuyến tính. Học sinh nhìn thấy ngay vì sao $C$ luôn là tung độ đầu mút trái của đoạn thẳng đó.
- **Hình học hóa $M_o$ bằng hai đường chéo đỉnh cột Histogram.** Trên đỉnh cột cao nhất $[160; 165)$ (cao $15$), nối góc trên trái cột 3 với góc trên phải cột 2 (độ chênh $d_1 = 15 - 9 = 6$), và nối góc trên phải cột 3 với góc trên trái cột 4 (độ chênh $d_2 = 15 - 8 = 7$). Hoành độ giao điểm của hai đoạn thẳng này chia đáy độ dài $5$ đúng theo tỷ lệ $d_1 : d_2 = 6 : 7$, tức $M_o = 160 + \frac{d_1}{d_1 + d_2}\cdot 5$. Nhớ hình này giúp học sinh không bao giờ quên mẫu thức $(n_m - n_{m-1}) + (n_m - n_{m+1})$.

### Cách 3. Kiểm chứng nhanh bằng chế độ Thống kê 1 biến trên Casio fx-580VN X

Bước 1. Bật cột tần số `Frequency`: nhấn `SHIFT MENU -> Xuống -> 3 (Statistics) -> 1 (On)`.

Bước 2. Vào `MENU 6 -> 1 (1-Variable)`. Nhập cột `x` là các giá trị đại diện $152,5; 157,5; 162,5; 167,5; 172,5$ và cột `Freq` là $4; 9; 15; 8; 4$.

Bước 3. Nhấn `OPTN -> 2 (1-Variable Calc)`. Đọc trực tiếp hai thông số kiểm chứng:
- `n = 40` (xác nhận không gõ sót tần số).
- `\bar{x} = 162.375` (khớp tuyệt đối kết quả tính tay).

**Lưu ý giới hạn tối quan trọng của Casio.** Trong màn hình kết quả `1-Variable Calc` của Casio có hiển thị `Q1`, `Med`, `Q3`, nhưng đó là tứ phân vị của **mẫu số liệu rời rạc gồm các giá trị đại diện $c_i$** (máy sẽ báo `Q1 = 157.5`, `Med = 162.5`, `Q3 = 167.5`), **KHÔNG PHẢI** kết quả nội suy ghép nhóm ($158,33$; $162,33$; $166,25$). Chỉ dùng Casio `1-Variable` để kiểm chứng `n`, `\bar{x}` (và sang lớp 12 kiểm chứng phương sai, độ lệch chuẩn), tuyệt đối không chép `Q1, Med, Q3` từ máy tính cho bài mẫu số liệu ghép nhóm!

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Bảng tần số tích lũy | Cách 2. Hình học Ogive và Histogram | Cách 3. Casio 1-Variable |
| --- | --- | --- | --- |
| Khi nào dùng | Mọi bài tính tay, bài toán ngược tìm ẩn $x, y$ từ $Q_k$ hoặc $M_o$. | Khi mới học bản chất công thức, khi đọc dữ liệu trực tiếp từ biểu đồ, hoặc để kiểm tra nhanh tính hợp lý của kết quả. | Tính và kiểm chứng nhanh cỡ mẫu $n$, số trung bình $\bar{x}$, và tổng $\sum n_i c_i$. |
| Ưu điểm | Đáp số phân số chính xác tuyệt đối, giải quyết được cả bài toán ngược có tham số. | Giải thích tận gốc vì sao có công thức nội suy; dễ ước lượng xem $M_o$ lệch về trái hay về phải so với trung điểm nhóm. | Tránh hoàn toàn lỗi nhân cộng sai khi bảng có 7 đến 10 nhóm số thập phân lẻ. |
| Giới hạn dễ sai | Dễ lấy nhầm $C$ là tần số tích lũy của chính nhóm $m$ thay vì nhóm $m - 1$. | Không cho ra số lẻ đến hàng phần trăm nếu chỉ nhìn hình bằng mắt. | Đọc nhầm `Q1, Med, Q3` của chế độ 1-Variable làm đáp án ghép nhóm là lỗi mất điểm nghiêm trọng nhất của học sinh lớp 11 và 12. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy quên hiệu chỉnh nhóm số nguyên trước khi tính $M_e, Q_k, M_o$.**
   Ví dụ bảng cho thời gian hoàn thành bài tập (phút, làm tròn đến số nguyên) theo các lớp `[10; 19]`, `[20; 29]`, `[30; 39]`. Học sinh tính độ dài nhóm $h = 19 - 10 = 9$ và dùng đầu mút $u_m = 20$ thay vì hiệu chỉnh thành `[9,5; 19,5)`, `[19,5; 29,5)` có $h = 10$ và $u_m = 19,5$. Mệnh đề Đúng/Sai rất hay đặt sẵn con số bẫy do không hiệu chỉnh.
   Lưu ý tinh tế: giá trị đại diện $c_i$ **không đổi** sau khi hiệu chỉnh ($\frac{10 + 19}{2} = \frac{9,5 + 19,5}{2} = 14,5$), nên $\bar{x}$ không bị sai, nhưng $Q_1, Q_2, Q_3, M_o$ bị sai hoàn toàn!

2. **Bẫy đọc `Med`, `Q1`, `Q3` trực tiếp từ Casio 1-Variable.**
   Mệnh đề hay gài đúng con số $162,5$ (giá trị đại diện của nhóm chứa trung vị do bấm Casio) thay vì $162,33$ (kết quả nội suy ghép nhóm).

3. **Bẫy so sánh ý nghĩa $\bar{x}$ và $M_e$ khi dữ liệu có giá trị ngoại lệ (outlier).**
   Mệnh đề hay gặp: "Khi mẫu số liệu ghép nhóm có một vài giá trị rất lớn lệch hẳn về phía phải, số trung bình cộng phản ánh xu thế trung tâm tốt hơn trung vị."
   Bản chất đúng: Sai. Số trung bình $\bar{x}$ bị kéo mạnh về phía ngoại lệ, còn trung vị $M_e$ bền vững hơn trước giá trị ngoại lệ.

4. **Bẫy nhóm mốt nằm ở đầu hoặc cuối bảng.**
   Khi nhóm đầu tiên $[a_1; a_2)$ có tần số lớn nhất, nhiều học sinh bối rối hoặc cho rằng không tồn tại mốt vì không có $n_0$. Theo quy ước SGK GDPT 2018, đặt $n_0 = 0$ (nếu là nhóm đầu) và $n_{k+1} = 0$ (nếu là nhóm cuối) rồi tính bình thường.

5. **Bẫy lẫn lộn bảng tần số và bảng tần suất (phần trăm).**
   Bảng cho cột tỷ lệ phần trăm ($10\%, 22,5\%, 37,5\%, 20\%, 10\%$) mà không cho $n$. Học sinh tưởng không tính được $Q_k$ và $M_o$. Thực chất công thức $Q_k$ và $M_o$ chỉ phụ thuộc tỷ lệ $\frac{f_m}{F}$ nên thay $n = 100$ (hoặc $n = 1$) cho kết quả giống hệt nhau!

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy lấy nhầm $C$ (tần số tích lũy của nhóm $m$ thay vì nhóm $m - 1$).**
   Hậu quả là tử số $\frac{kn}{4} - C$ bị âm, kéo giá trị $Q_k$ tụt ra ngoài đầu mút trái $u_m$. Mẹo tự kiểm tra tức thì: luôn đối chiếu $u_m \le Q_k \le u_{m+1}$ và $u_m \le M_o \le u_{m+1}$; nếu vượt ra ngoài khoảng nhóm vừa chọn thì chắc chắn đã bấm sai.
2. **Bẫy $\frac{kn}{4}$ trùng đúng $cf_{m-1}$ (rơi đúng ranh giới giữa hai nhóm).**
   Ví dụ $n = 40$, $cf_2 = 10$ (kết thúc tại mốc $160$). Khi tìm $Q_1$ ($\frac{n}{4} = 10$), dù chọn nhóm 2 (công thức cho $u_2 + \frac{10 - cf_1}{n_2}h = u_2 + h = 160$) hay nhóm 3 (công thức cho $160 + \frac{10 - 10}{n_3}h = 160$), kết quả đều là $160$. Học sinh hay chọn nhầm $C = 10$ nhưng lại ghép với $u_2$ của nhóm 2 nên ra sai.
3. **Bẫy quy đổi đơn vị trên tiêu đề bảng.**
   Tiêu đề bảng ghi "Thu nhập (triệu đồng)" nhưng câu hỏi Phần III hỏi theo "nghìn đồng" hoặc làm tròn đến hàng phần mười, khiến số chữ số không khớp ô trả lời 4 ký tự.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Quy trình 3 bước chuẩn cho mọi bài học Chương 3

1. **Khởi động bằng "Thí nghiệm mất dữ liệu".** Cho học sinh xem 20 điểm số gốc (tính được $\bar{x}_{\text{thật}}, M_{e\text{ thật}}$ theo kiến thức lớp 10), sau đó bấm nút "Gom nhóm" để biến 20 điểm thành 4 cột histogram. So sánh trực tiếp $\bar{x}_{\text{ghép nhóm}}$ với $\bar{x}_{\text{thật}}$ để học sinh thấm ngay bản chất: thống kê ghép nhóm là phép xấp xỉ có sai số chấp nhận được khi dữ liệu lớn.
2. **Trình bày công thức kèm giải phẫu từng thành phần bằng chú thích trực quan.** Không viết khô khan $Q_k = u_m + \frac{\frac{kn}{4} - C}{n_m}(u_{m+1} - u_m)$ rồi bắt học thuộc. Thay vào đó giải thích 4 khối ý nghĩa: `Điểm xuất phát (u_m)` + `Số phần tử còn thiếu (kn/4 - C)` / `Sức chứa của nhóm (n_m)` $\times$ `Chiều rộng nhóm (h)`.
3. **Đóng khung cảnh báo đỏ về Casio.** Đặt một hộp `> [!CAUTION]` cố định ngay cạnh công thức $Q_k$: "Cấm lấy `Q1, Med, Q3` trong chế độ `1-Variable` của Casio cho mẫu số liệu ghép nhóm".

### Bản thiết kế `BackwardTree` đặc thù

- **Đích $Q_k$** $\leftarrow$ Kiểm tra khoảng đã liên tục chưa (nếu chưa thì hiệu chỉnh $\pm 0,5$) $\leftarrow$ Lập dòng tần số tích lũy $cf_i$ $\leftarrow$ Xác định nhóm $m$ thỏa $cf_{m-1} < \frac{kn}{4} \le cf_m$ $\leftarrow$ Rút ra bộ bốn số $(u_m, C = cf_{m-1}, n_m, h = u_{m+1} - u_m)$ $\leftarrow$ Thay công thức và hậu kiểm $u_m \le Q_k \le u_{m+1}$.

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `ComarkMarkdownRenderer` hỗ trợ bảng GFM rất gọn để trình bày bảng tần số ghép nhóm và bảng tần số tích lũy, cùng 5 loại hộp callout để nhấn mạnh quy tắc hiệu chỉnh nhóm và cảnh báo bẫy Casio.
- `StemMarkdownRenderer` render tốt các công thức phân số lồng nhau như $\frac{\frac{3n}{4} - C}{n_m}$ và ký hiệu $\bar{x}$ (`\overline{x}` hoặc `\bar{x}`).

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- Ahademy **chưa có bất kỳ khối biểu đồ thống kê nào** (`histogram`, `ogive` đường tần số tích lũy, `boxplot` biểu đồ hộp hiển thị $Q_1, Q_2, Q_3$). `math-2d` chỉ vẽ hàm số $y = f(x)$ và vectơ, không thể vẽ cột tần số có đáy gắn nhãn khoảng $[150; 155)$, không thể vẽ hai đường chéo minh họa hình học cho Mốt $M_o$, và không thể vẽ đường gấp khúc Ogive kèm tia gióng ngang từ $\frac{n}{4}, \frac{n}{2}, \frac{3n}{4}$.
- `BarModelManipulative` chia đoạn theo số nguyên đơn vị, không cho phép hiển thị tần số tích lũy liên tục và nội suy tuyến tính bên trong một nhóm ghép.
- Chưa có cơ chế bảng tương tác tự tính tổng $n$, giá trị đại diện $c_i$ và tần số tích lũy $cf_i$ khi học sinh kiểm tra từng bước.

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Khối mới `stat-grouped-chart` (Biểu đồ Histogram, Ogive nội suy tứ phân vị, và trực quan hóa Mốt).**

````markdown
```stat-grouped-chart
{
  "mode": "histogram_with_mode_and_ogive",
  "unitLabel": "cm",
  "groups": [
    { "lower": 150, "upper": 155, "freq": 4 },
    { "lower": 155, "upper": 160, "freq": 9 },
    { "lower": 160, "upper": 165, "freq": 15 },
    { "lower": 165, "upper": 170, "freq": 8 },
    { "lower": 170, "upper": 175, "freq": 4 }
  ],
  "overlays": {
    "showMidpoints": true,
    "showMeanLine": true,
    "showModeDiagonals": true,
    "showQuartilesOnOgive": ["Q1", "Q2", "Q3"]
  },
  "interactive": {
    "allowToggleView": ["histogram", "ogive", "boxplot"]
  }
}
```
````

2. **Khối nâng cấp `::formula-anatomy` (Giải phẫu thành phần công thức).**
   Dùng cho các công thức dài như $Q_k$ và $M_o$ để học sinh di chuột hoặc chạm vào từng biến ($u_m$, $C$, $n_m$, $u_{m+1} - u_m$) là nổi sáng đúng ô tương ứng trên bảng tần số ngay phía trên.

```markdown
::formula-anatomy{formula="Q_k = u_m + \\frac{\\frac{kn}{4} - C}{n_m}(u_{m+1} - u_m)"}
- `u_m`: Đầu mút trái của nhóm chứa tứ phân vị thứ k.
- `C`: Tần số tích lũy của toàn bộ các nhóm đứng TRƯỚC nhóm m.
- `n_m`: Tần số của riêng nhóm m.
- `u_{m+1} - u_m`: Độ dài (độ rộng) của nhóm m.
::
```

3. **Khối mới `InteractiveLabBlock`: `GroupedInterpolationLab`.**
   Cho học sinh tự kéo đường ngưỡng phần trăm $p \in [0\%; 100\%]$ trên đồ thị Ogive (ví dụ kéo tới $25\%$, $50\%$, $75\%$ hoặc $90\%$ cho câu hỏi phân vị thực tế) và quan sát phân số nội suy thay đổi trực tiếp theo từng nhóm.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Sinh tự động bộ bảng dữ liệu thực tế đa ngành.** Giữ cấu trúc 5 đến 6 nhóm cùng độ dài, thay đổi bối cảnh (thời gian chờ giao hàng, chiều cao cây giống, điểm kiểm tra, tuổi thọ pin, lượng mưa tháng) và kiểm soát trước ba trường hợp biên:
  - Trường hợp chuẩn: $Q_1, Q_2, Q_3$ rơi gọn bên trong ba nhóm khác nhau, $M_o$ nằm ở nhóm giữa.
  - Trường hợp biên mốt: nhóm có tần số lớn nhất nằm ở nhóm đầu tiên hoặc cuối cùng.
  - Trường hợp cần hiệu chỉnh: bảng cho khoảng nguyên `[a; b]` buộc học sinh hiệu chỉnh $\pm 0,5$ ở Checkpoint 1 trước khi tính.
- **Tích hợp `checkpointSteps` chống lỗi lấy nhầm $C$.**
  - Checkpoint 1: Kiểm tra xem bảng đã ở dạng nửa khoảng liên tục hay cần hiệu chỉnh.
  - Checkpoint 2: Điền đúng cột tần số tích lũy và chọn nhóm chứa $Q_k$.
  - Checkpoint 3: Xác nhận giá trị $C$ (trước nhóm $m$) trước khi thay số và kiểm tra điều kiện chặn $u_m \le Q_k \le u_{m+1}$.

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Gần như chắc chắn xuất hiện 1 câu Phần I (NB/TH tính $\bar{x}$, $M_e$, $M_o$, $Q_1$, $Q_3$) và thường là 2 trong 4 mệnh đề của 1 câu Phần II Đúng/Sai kết hợp với độ lệch chuẩn và khoảng tứ phân vị lớp 12. | 4% đến 6% (mức điểm "phải lấy trọn" để đạt 8+ điểm). |
| HSA (ĐHQG Hà Nội) | Hỏi tính $M_e, Q_3, M_o$ làm tròn hàng phần chục từ biểu đồ cột tần số ghép nhóm hoặc bảng tần suất. | 4% đến 6% (mức NB đến TH). |
| V-ACT (ĐHQG TP.HCM) | Xuất hiện thường xuyên trong cụm 3 đến 4 câu Phân tích số liệu (đọc bảng/biểu đồ doanh thu, dân số, khảo sát y tế và ước lượng trung vị, trung bình). | 6% đến 8% (mức TH đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | Hay kiểm tra bài toán ngược (khôi phục tần số thiếu) hoặc nhận xét tính hợp lý của số đo khi gộp hai mẫu số liệu ghép nhóm lại với nhau. | 4% đến 6% (mức TH đến VD). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Đứt gãy khi gộp hai mẫu số liệu ghép nhóm.** Đề ĐGNL hay hỏi: lớp 11A có trung bình $\bar{x}_A$ (cỡ mẫu $n_A$) và lớp 11B có trung bình $\bar{x}_B$ (cỡ mẫu $n_B$), khi gộp hai lớp lại thì trung bình mới là $\frac{n_A\bar{x}_A + n_B\bar{x}_B}{n_A + n_B}$ (không phải $\frac{\bar{x}_A + \bar{x}_B}{2}$ nếu $n_A \neq n_B$), còn trung vị mới **không thể** tính bằng trung bình hai trung vị cũ mà phải cộng từng tần số tương ứng rồi nội suy lại.
- **Trường hợp hai nhóm liền kề hoặc cách nhau cùng đạt tần số lớn nhất.** Học sinh thường lúng túng khi bảng có hai nhóm bằng nhau và lớn nhất (mẫu đa mốt). Cần giải thích rõ cách xử lý theo SGK thay vì chỉ đưa bảng đơn mốt đẹp.

### UX và hiển thị di động

- **Bảng tần số 6 đến 8 cột ngang cực khó đọc trên điện thoại.** Ở SGK, bảng mẫu số liệu ghép nhóm thường nằm ngang để tiết kiệm diện tích trang giấy in. Trên màn hình điện thoại rộng 360px, bảng 7 cột bị cuộn ngang làm học sinh quên mất cột nào ứng với nhóm nào. Ahademy nên mặc định render bảng mẫu số liệu ghép nhóm **dạng dọc** (mỗi hàng là 1 nhóm gồm 4 cột: `Nhóm`, `Đại diện c_i`, `Tần số n_i`, `Tích lũy cf_i`) trên mobile, hoặc tự xoay dọc bằng CSS responsive.
- **Độ chính xác khi nhập số thập phân.** Bảng tính thống kê hay ra số tuần hoàn như $\frac{475}{3} \approx 158,333\dots$. Nếu bài tập không ghi nổi bật quy tắc làm tròn ("Làm tròn kết quả đến hàng phần trăm"), học sinh sẽ mất điểm oan vì nhập `158,3`.

### Kỹ thuật dữ liệu và chấm điểm

- **Cần tách rõ câu hỏi kiểm tra năng lực "làm tròn đúng" và "chấp nhận dấu phẩy Việt Nam".** Trong giao diện nhập liệu `ShortResponseQuestion`, cần chấp nhận cả `162,33` và `162.33`, đồng thời tự cảnh báo nếu người dùng nhập quá 4 ký tự theo chuẩn phiếu tô THPT 2025 (ví dụ `162,33` có 6 ký tự nên đề THPT 2025 thật sẽ chỉ yêu cầu làm tròn đến hàng đơn vị `162` hoặc chọn thang số liệu nhỏ hơn như `16,2` để vừa đúng 4 ô!). Đây là chi tiết thiết kế đề cực kỳ tinh tế mà nhiều ngân hàng câu hỏi hiện nay đang làm sai chuẩn Bộ GD&ĐT.

### Liên môn và cầu nối kiến thức

- **Cầu nối trực tiếp lên Toán 12 Chương III.** Toàn bộ dữ liệu bảng mẫu của Chương 3 Toán 11 nên được gắn mã định danh để tái sử dụng luôn ở Toán 12 khi học sinh tính khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$ và độ lệch chuẩn $s$ trên chính cùng một bảng dữ liệu quen thuộc.
- **Cầu nối sang Địa lí 11 và Sinh học 11.** Kỹ năng đọc biểu đồ cột nhóm tuổi (tháp dân số), phân bố thu nhập và phân bố kích thước quần thể sinh vật dùng chung bản chất với mẫu số liệu ghép nhóm.
