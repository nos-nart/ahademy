---
topicId: "math-10-ch06-dai-so-to-hop-va-xac-suat-co-dien"
subject: "math"
grade: 10
chapterNumber: 6
title: "Đại số tổ hợp và xác suất cổ điển"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 2, Chương VIII: Đại số tổ hợp (Bài 23, 24, 25) và Chương IX: Tính xác suất theo định nghĩa cổ điển (Bài 26, 27)"
  ctst: "Toán 10, Tập 2, Chương VIII: Đại số tổ hợp (Bài 1, 2, 3) và Chương X: Xác suất (Bài 1, 2)"
  cd: "Toán 10, Tập 2, Chương V: Đại số tổ hợp (Bài 1, 2, 3, 4) và Chương VI: Một số yếu tố thống kê và xác suất (Bài 4, 5)"
examWeight:
  thptNational: "1 đến 2 câu mức TH/VD/VDC về bài toán đếm tổ hợp và xác suất cổ điển (đặc biệt ở Phần III Trả lời ngắn và làm nền bắt buộc để tính xác suất có điều kiện ở Toán 12)"
  dgnl: "2 đến 3 câu trọng tâm trong HSA, V-ACT, TSA (đếm số tự nhiên, xếp chỗ, chọn đồ vật, xác suất trò chơi và hình học tổ hợp)"
  schoolTests: "35% đến 45% đề kiểm tra cuối kỳ 2 lớp 10"
estimatedStudyHours:
  core: 16
  mastery: 28
prerequisites:
  - "math-10-ch01-menh-de-va-tap-hop"
  - "Khái niệm biến cố và xác suất thực nghiệm ở Toán 8 và Toán 9"
unlocks:
  - "math-10-ch08-chuyen-de-nhi-thuc-newton"
  - "math-11-cac-quy-tac-tinh-xac-suat"
  - "math-12-xac-suat-co-dieu-kien-va-bayes"
---

# Chương 6: Đại số tổ hợp và xác suất cổ điển

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Đại số tổ hợp là nghệ thuật đếm chính xác số phương án của một công việc mà không cần liệt kê thủ công từng trường hợp. Mọi bài toán đếm phức tạp đều xây dựng từ hai viên gạch gốc: **Quy tắc cộng** (chia công việc thành các phương án rời nhau, chọn một trong các nhánh) và **Quy tắc nhân** (chia công việc thành các công đoạn nối tiếp nhau, phải làm đủ mọi bước). Ba công cụ $P_n, A_n^k, C_n^k$ chỉ là lối tắt của quy tắc nhân khi chọn $k$ phần tử từ $n$ phần tử phân biệt: phân biệt ở hai câu hỏi duy nhất là "có chọn hết không" và "đổi thứ tự có tạo kết quả mới không".

Xác suất cổ điển đo mức độ chắc chắn của một biến cố $A$ khi mọi kết quả trong không gian mẫu $\Omega$ đều có khả năng xảy ra như nhau: $P(A) = \frac{n(A)}{n(\Omega)}$. Bản chất bài toán xác suất lớp 10 là giải hai bài toán đếm: đếm mẫu số $n(\Omega)$ (tổng số kịch bản) và đếm tử số $n(A)$ (số kịch bản thuận lợi, hoặc dùng biến cố đối $n(A) = n(\Omega) - n(\overline{A})$ khi đếm trực tiếp quá nhiều trường hợp).

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5): chọn 3 bạn trong lớp đi trực nhật là **tổ hợp** ($C_n^3$) vì bạn An, Bình, Chi đi trực thì thứ tự gọi tên không làm đổi đội hình. Nhưng chọn 3 bạn đó làm 3 chức vụ Lớp trưởng, Lớp phó, Thủ quỹ là **chỉnh hợp** ($A_n^3$) vì An làm Lớp trưởng khác hoàn toàn với Bình làm Lớp trưởng. Còn xếp tất cả các bạn trong đội vào một hàng dọc chụp ảnh là **hoán vị** ($P_n$).

### Điểm chạm thực tế (Real-world hook)

1. **An toàn mật khẩu và mã hóa:** Tính tổng số mã PIN 6 chữ số hoặc mật khẩu gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt để đánh giá thời gian máy tính dò mật khẩu bằng quy tắc nhân.
2. **Xác suất trong đời sống và trò chơi:** Đánh giá xác suất trúng thưởng xổ số Vietlott (tổ hợp $C_{45}^6$), xác suất kiểm định lô hàng chọn ngẫu nhiên có phế phẩm, và xếp lịch thi đấu thể thao vòng tròn ($C_n^2$ trận đấu).

### Mục tiêu học sinh cần đạt

- Phân biệt rạch ròi và vận dụng kết hợp Quy tắc cộng, Quy tắc nhân và Sơ đồ hình cây trong các bài toán đếm nhiều công đoạn và nhiều trường hợp.
- Nhận diện chính xác khi nào dùng Hoán vị $P_n = n!$, Chỉnh hợp $A_n^k = \frac{n!}{(n-k)!}$, Tổ hợp $C_n^k = \frac{n!}{k!(n-k)!}$ để tránh lỗi đếm lặp (chia thiếu hoặc nhân thừa $k!$).
- Khai triển thành thạo Nhị thức Newton $(a + b)^n$ với $n = 4$ và $n = 5$ theo đúng chương trình chuẩn (và biết mở rộng lên $n$ bất kỳ từ Chuyên đề 2 khi luyện thi ĐGNL/THPT).
- Mô tả được không gian mẫu $\Omega$, biến cố $A$, biến cố đối $\overline{A}$, và tính đúng xác suất cổ điển $P(A) = \frac{n(A)}{n(\Omega)}$, $P(\overline{A}) = 1 - P(A)$.
- Vận dụng kỹ thuật phần bù, kỹ thuật cột dính (xếp kề nhau) và kỹ thuật vách ngăn/khe trống (xếp không kề nhau) để giải bài toán đếm và xác suất vận dụng cao.

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Phân bố chương | Tập 2: Chương VIII (Đại số tổ hợp, 3 bài) và Chương IX (Xác suất cổ điển, 2 bài). | Tập 2: Chương VIII (Đại số tổ hợp, 3 bài) và Chương X (Xác suất, 2 bài) cách nhau bởi Chương IX Tọa độ $Oxy$. | Tập 2: Chương V (Đại số tổ hợp, 4 bài) và phần Xác suất nằm chung Chương VI (Bài 4, 5) với Thống kê. |
| Cách tách bài Tổ hợp | Gộp Hoán vị, Chỉnh hợp và Tổ hợp trong cùng Bài 24 để học sinh đối chiếu trực tiếp. | Gộp Hoán vị, Chỉnh hợp và Tổ hợp trong cùng Bài 2. | **Tách riêng** Bài 2 (Hoán vị. Chỉnh hợp) và Bài 3 (Tổ hợp) để học sinh nắm chắc thứ tự trước khi sang không thứ tự. |
| Vai trò Sơ đồ hình cây | Giới thiệu sơ đồ hình cây trong Bài 23 Quy tắc đếm và dùng lại để mô tả không gian mẫu xác suất. | Nhấn mạnh sơ đồ hình cây ở cả đếm và xác suất trò chơi (tung đồng xu, rút thẻ). | Đưa thẳng cụm từ "Sơ đồ hình cây" vào tên Bài 1 (Quy tắc cộng. Quy tắc nhân. Sơ đồ hình cây). |
| Giới hạn Nhị thức Newton chuẩn | **Chỉ dạy khai triển $(a+b)^4$ và $(a+b)^5$** trong SGK chuẩn; công thức tổng quát với $n$ tùy ý nằm ở Chuyên đề 2. | Tương tự KNTT: tập trung $n = 4, 5$ và liên hệ tam giác Pascal. | Tương tự KNTT: chuẩn chỉ xét $n = 4, 5$; công thức tổng quát $\sum C_n^k a^{n-k}b^k$ nằm ở Chuyên đề 2. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Quy tắc đếm và bài toán lập số tự nhiên

1. **Dạng 1.1: Bài toán chọn phương án thực tế dùng Quy tắc cộng, Quy tắc nhân và Sơ đồ hình cây**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Chọn thực đơn, chọn đường đi qua nhiều trạm, tạo biển số xe, tạo mật khẩu.

2. **Dạng 1.2: Đếm số tự nhiên thỏa mãn điều kiện chữ số và chia hết**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Lập số có $k$ chữ số (phân biệt hoặc tùy ý) từ tập chữ số có hoặc không có số $0$; thêm điều kiện số chẵn/lẻ, chia hết cho $2, 3, 5, 9$, lớn hơn/nhỏ hơn một mốc $M$, hoặc chữ số tăng/giảm dần.
   - Kỹ năng cốt lõi: Chọn chữ số có nhiều ràng buộc nhất trước (chữ số hàng đơn vị cho chia hết cho $2, 5$, chữ số đứng đầu khác $0$); khi ràng buộc đầu và cuối va chạm ở số $0$, bắt buộc tách 2 trường hợp (chữ số cuối $= 0$ và $\neq 0$).

### Dạng 2: Hoán vị, Chỉnh hợp, Tổ hợp và kỹ thuật đếm nâng cao

1. **Dạng 2.1: Phân biệt $P_n, A_n^k, C_n^k$ và bài toán chọn nhóm có điều kiện ("ít nhất", "nhiều nhất", "đủ cả 3 loại")**
   - Mức độ: NB đến VD.
   - Dấu hiệu nhận biết: Chọn ban đại diện, chọn bi từ hộp 3 màu, chọn học sinh từ 3 khối 10, 11, 12.
   - Kỹ năng cốt lõi: Dùng phần bù khi gặp từ khóa "ít nhất 1", "không đủ cả 3 màu" để rút gọn số trường hợp.

2. **Dạng 2.2: Bài toán xếp chỗ hàng ngang và bàn tròn (kề nhau, không kề nhau, xen kẽ)**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Xếp $m$ nam và $n$ nữ sao cho các bạn nữ ngồi cạnh nhau (kỹ thuật cột dính khối) hoặc không có hai bạn nữ nào ngồi cạnh nhau (kỹ thuật vách ngăn / xếp vào khe trống).
   - Kỹ năng cốt lõi: Cột dính tạo khối cần nhớ nhân thêm hoán vị nội bộ trong khối; xếp bàn tròn cố định 1 người đầu tiên nên có $(n - 1)!$ cách.

3. **Dạng 2.3: Bài toán hình học tổ hợp**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho $n$ điểm (hoặc đa giác đều $n$ đỉnh), đếm số đoạn thẳng, vectơ khác $\vec{0}$, tam giác, tứ giác, hình chữ nhật, hình thang, tam giác vuông/cân/tù, số đường chéo hoặc số giao điểm tối đa.
   - Kỹ năng cốt lõi: Đếm hình chữ nhật trong đa giác đều $2n$ đỉnh bằng cách chọn 2 đường chéo đi qua tâm ($C_n^2$); đếm tam giác tù bằng chọn 1 đỉnh làm góc tù và 2 đỉnh còn lại nằm cùng một nửa đường tròn.

4. **Dạng 2.4: Nhị thức Newton (chuẩn $n = 4, 5$ và mở rộng tìm hệ số)**
   - Mức độ: NB đến TH (chuẩn) và VD (mở rộng).
   - Dấu hiệu nhận biết: Khai triển $(2x - 3)^4$, $(x + \frac{1}{x})^5$, tìm hệ số $x^3$, hoặc tính tổng hệ số khai triển bằng cách thay $x = 1$.

### Dạng 3: Xác suất cổ điển

1. **Dạng 3.1: Xác suất với phép thử đơn giản (đồng xu, xúc xắc, bộ bài, rút thẻ)**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Gieo 2 đến 3 con xúc xắc, tung 3 đồng xu, rút 2 đến 4 lá bài/thẻ số.

2. **Dạng 3.2: Xác suất kết hợp đếm tổ hợp và biến cố đối**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Chọn ngẫu nhiên $k$ học sinh/sản phẩm/đỉnh đa giác, tính xác suất để có "ít nhất một...", "tích là số chẵn", "tổng chia hết cho 3", "tạo thành tam giác vuông/tù".

3. **Dạng 3.3: Xác suất cổ điển vận dụng cao (ghép cặp, chia nhóm, không liên tiếp, sắp xếp đối xứng)**
   - Mức độ: VDC.
   - Dấu hiệu nhận biết: Chọn $k$ số từ $\{1; \dots; n\}$ sao cho không có 2 số liên tiếp, chia đội vào các bảng đấu sao cho 2 đội mạnh ở 2 bảng khác nhau, xếp ngẫu nhiên vị trí ngồi có ràng buộc kép.
   - Kỹ năng cốt lõi: Kết hợp biến cố đối, ánh xạ nén khoảng cách, chọn không gian mẫu đồng khả năng (đồng nhất cách đếm có thứ tự hay không thứ tự cho cả tử số $n(A)$ và mẫu số $n(\Omega)$).

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC)

Một hộp chứa 15 tấm thẻ giống nhau được đánh số nguyên từ $1$ đến $15$. Rút ngẫu nhiên đồng thời 4 tấm thẻ từ hộp. Tính xác suất để 4 tấm thẻ rút ra **không có hai tấm thẻ nào ghi hai số nguyên liên tiếp** (làm tròn kết quả đến hàng phần trăm).

### Cách 1: Giải chuẩn tự luận theo hướng biến cố đối và phân hoạch cấu trúc dính liền

Không gian mẫu: rút đồng thời 4 thẻ trong 15 thẻ, nên $n(\Omega) = C_{15}^4 = 1365$.

Gọi $A$ là biến cố 4 thẻ rút ra không có hai số liên tiếp. Khi đó biến cố đối $\overline{A}$ là "trong 4 thẻ rút ra có ít nhất một cặp số nguyên liên tiếp".
Khi xếp 11 thẻ không được chọn thành một hàng ngang, chúng tạo ra $12$ khe trống (10 khe giữa và 2 khe ở hai đầu). Các thẻ được chọn dính liền nhau sẽ gom thành các khối nằm vào những khe trống khác nhau của 11 thẻ không chọn. Chia $\overline{A}$ thành 4 cấu trúc rời nhau hoàn toàn:

1. **Cấu trúc $(4)$** (4 thẻ tạo 1 khối liên tiếp duy nhất): chọn 1 trong 12 khe đặt khối 4 thẻ, có $C_{12}^1 = 12$ cách.
2. **Cấu trúc $(3 + 1)$** (1 khối 3 thẻ liên tiếp và 1 thẻ rời): chọn 1 khe đặt khối 3 (12 cách) và 1 khe còn lại đặt thẻ lẻ (11 cách), có $A_{12}^2 = 12 \cdot 11 = 132$ cách.
3. **Cấu trúc $(2 + 2)$** (2 khối 2 thẻ liên tiếp tách rời): chọn 2 trong 12 khe đặt 2 khối giống nhau, có $C_{12}^2 = 66$ cách.
4. **Cấu trúc $(2 + 1 + 1)$** (1 khối 2 thẻ liên tiếp và 2 thẻ rời nhau): chọn 1 khe đặt khối 2 (12 cách) và 2 khe trong 11 khe còn lại đặt 2 thẻ lẻ ($C_{11}^2 = 55$ cách), có $12 \cdot 55 = 660$ cách.

Tổng số kết quả thuận lợi của $\overline{A}$:
$$n(\overline{A}) = 12 + 132 + 66 + 660 = 870.$$
Suy ra $n(A) = 1365 - 870 = 495$, và xác suất cần tìm là:
$$P(A) = \frac{495}{1365} = \frac{33}{91} \approx 0{,}36.$$

- **Khi nào dùng:** Khi học sinh muốn nhìn trực diện tất cả các kịch bản vi phạm để tránh bỏ sót, hoặc khi đề biến thể yêu cầu đếm riêng trường hợp "có đúng một cặp liên tiếp" (chính là nhánh $(2 + 1 + 1)$ bằng $660$).
- **Ưu điểm:** Rèn tư duy phân hoạch không trùng lặp cho các bài toán đếm phức tạp.
- **Giới hạn dễ sai:** Rất nhiều học sinh thử đếm biến cố đối bằng công thức sai "$14 \cdot C_{13}^2$" (chọn 1 cặp liên tiếp trong 14 cặp, rồi chọn bừa 2 thẻ trong 13 thẻ còn lại), bị **đếm lặp cực nặng** ở các cấu trúc $(2 + 2)$, $(3 + 1)$ và $(4)$!

### Cách 2: Kỹ thuật nhanh vách ngăn (khe trống) hoặc ánh xạ nén khoảng cách

- **Góc nhìn hình học (Vách ngăn):** Đặt 11 thẻ không được chọn thành một hàng ngang tạo ra $11 + 1 = 12$ khe trống. Chọn $4$ khe trong $12$ khe trống đó để đặt 4 thẻ được chọn, sau đó đánh số thứ tự từ $1$ đến $15$ từ trái sang phải. Vì giữa hai thẻ được chọn luôn có ít nhất 1 thẻ không được chọn làm vách ngăn, 4 số thu được chắc chắn không có cặp nào liên tiếp. Vậy $n(A) = C_{12}^4 = 495$.
- **Góc nhìn đại số (Ánh xạ nén):** Gọi 4 số được chọn tăng dần là $1 \le a_1 < a_2 < a_3 < a_4 \le 15$ với $a_{i+1} - a_i \ge 2$. Đặt $b_1 = a_1$, $b_2 = a_2 - 1$, $b_3 = a_3 - 2$, $b_4 = a_4 - 3$. Khi đó $1 \le b_1 < b_2 < b_3 < b_4 \le 12$ là một bộ 4 số nguyên phân biệt bất kỳ trong $\{1; 2; \dots; 12\}$. Số bộ chính là $C_{12}^4 = 495$.

Suy ra ngay trong 2 dòng:
$$P(A) = \frac{C_{12}^4}{C_{15}^4} = \frac{495}{1365} = \frac{33}{91} \approx 0{,}36.$$

- **Khi nào dùng:** Phòng thi trắc nghiệm THPT, HSA, TSA; tổng quát hóa được ngay cho bài toán chọn $k$ số từ $n$ số sao cho khoảng cách giữa hai số bất kỳ tối thiểu là $d$ (kết quả $C_{n - (d-1)(k-1)}^k$).
- **Ưu điểm:** Ngắn gọn tuyệt đối, không chia trường hợp, miễn nhiễm hoàn toàn với lỗi đếm lặp.
- **Giới hạn dễ sai:** Học sinh nhớ vẹt công thức $C_{n-k+1}^k$ dễ bị nhầm dấu $+1$ thành $C_{n-k}^k$ hoặc nhầm sang $C_{n-k-1}^k$ khi bị áp lực thời gian.

### Cách 3: Kiểm chứng chỉ số công thức bằng bài toán thu nhỏ kết hợp Casio fx-580VN X

1. **Kiểm tra công thức $C_{n - k + 1}^k$ trên mẫu nhỏ $n = 6, k = 3$:** Liệt kê nhanh bằng tay các bộ 3 số không liên tiếp trong $\{1; 2; 3; 4; 5; 6\}$ gồm đúng 4 bộ: $\{1;3;5\}$, $\{1;3;6\}$, $\{1;4;6\}$, $\{2;4;6\}$. Thay vào $C_{6 - 3 + 1}^3 = C_4^3 = 4$ (khớp 100%, khẳng định chắc chắn dấu $+1$, không phải $C_3^3 = 1$).
2. **Bấm Casio fx-580VN X:** Nhập `(12 SHIFT ÷ 4) ÷ (15 SHIFT ÷ 4) =` (ký hiệu hiển thị `12C4 ÷ 15C4`), máy trả về phân số tối giản `33/91`, bấm `S<=>D` thu được `0.362637...`, làm tròn hàng phần trăm ra `0.36`.

- **Khi nào dùng:** Mọi bài toán tổ hợp chứa công thức tổng quát hoặc chỉ số dịch chuyển ($n - k + 1$, $n - 1$, $2n - 1$).
- **Ưu điểm:** Tự kiểm chứng được tính đúng đắn của công thức trong 20 giây ngay trong phòng thi mà không cần tra đáp án.
- **Giới hạn dễ sai:** Cần kiểm tra ít nhất một bộ $(n, k)$ với $k \ge 3$ để tránh tình huống trùng hợp ngẫu nhiên ở $k = 2$.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy đếm lặp "chọn 1 rồi chọn phần còn lại".** Đây là bẫy kinh điển nhất toàn bộ Chương 6: đề bài chọn 5 học sinh trong 6 nam và 5 nữ sao cho có "ít nhất 1 nữ". Học sinh giải sai bằng $C_5^1 \cdot C_{10}^4$ (chọn 1 nữ làm "cọc", rồi chọn 4 người tùy ý trong 10 người còn lại). Cách này đếm trùng mọi đội có 2 nữ tới 2 lần, có 3 nữ tới 3 lần! Đáp án đúng phải dùng phần bù $C_{11}^5 - C_6^5$ hoặc chia trường hợp rời theo đúng số nữ.
2. **Bẫy không đồng nhất "có thứ tự" và "không thứ tự" giữa tử số $n(A)$ và mẫu số $n(\Omega)$.** Ví dụ rút 2 thẻ: mẫu số tính theo tổ hợp $C_{10}^2$ (không thứ tự), nhưng tử số lại tính theo quy tắc nhân "chọn thẻ chẵn 5 cách, chọn thẻ lẻ 5 cách" rồi nhân thêm $2!$ (có thứ tự) hoặc ngược lại.
3. **Bẫy nhầm không gian mẫu không đồng khả năng.** Ví dụ tung 2 đồng xu đồng chất, liệt kê $\Omega = \{\text{2 ngửa}, \text{2 sấp}, \text{1 ngửa 1 sấp}\}$ gồm 3 phần tử rồi kết luận xác suất ra 1 ngửa 1 sấp là $\frac{1}{3}$. Sai hoàn toàn vì kết quả "1 ngửa 1 sấp" gồm 2 trường hợp phân biệt $(N, S)$ và $(S, N)$, xác suất đúng là $\frac{2}{4} = \frac{1}{2}$.
4. **Bẫy hệ số vs số hạng trong Nhị thức Newton.** Đề hỏi "hệ số của $x^3$ trong khai triển $(2x - 1)^5$": học sinh hay quên dấu trừ (ra $80$ thay vì $C_5^2 \cdot 2^3 \cdot (-1)^2 = 80$, hoặc với $x^2$ ra $40$ thay vì $-40$) hoặc viết lẫn cả $x^3$ vào hệ số.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy số $0$ đứng đầu khi lập số tự nhiên chia hết cho $2$ hoặc $5$.** Khi đếm số chẵn có 4 chữ số khác nhau từ $\{0; 1; 2; 3; 4; 5\}$, học sinh làm gộp một trường hợp (chọn cuối có 3 cách, chọn đầu có 4 cách) bị sai vì số cách chọn chữ số đầu phụ thuộc vào việc chữ số cuối có phải là $0$ hay không.
2. **Bẫy quên chia cho $2!$ (hoặc $k!$) khi chia tập thành các nhóm bình đẳng (không gắn tên nhóm).** Chia 8 học sinh thành 2 đội bóng (mỗi đội 4 người) để đá giao hữu có $\frac{C_8^4}{2} = 35$ cách, khác với chia vào "Đội A" và "Đội B" (có $C_8^4 = 70$ cách).
3. **Bẫy làm tròn xác suất và quy đổi phần trăm.** Đề Phần III yêu cầu làm tròn đến hàng phần trăm (ví dụ `0,36`) nhưng học sinh viết `36` (theo phần trăm) hoặc làm tròn sai ở chữ số thứ hai sau dấu phẩy.
4. **Bẫy quên điều kiện đồng phẳng hoặc 3 điểm thẳng hàng trong hình học tổ hợp.** Cho 10 điểm trong đó có 4 điểm thẳng hàng, số tam giác tạo thành là $C_{10}^3 - C_4^3$, còn số đường thẳng tạo thành là $C_{10}^2 - C_4^2 + 1$ (rất dễ quên cộng lại **$+1$** chính đường thẳng chứa 4 điểm đó!).

---

## 5. Mẫu trình bày nội dung tối ưu

1. **Lưu đồ 2 câu hỏi phân biệt $P_n, A_n^k, C_n^k$ (Decision Flowchart).** Đặt ngay đầu bài Tổ hợp một sơ đồ 2 nhánh cực ngắn: "Thứ tự có quan trọng không?" $\to$ Không: Tổ hợp $C_n^k$; Có $\to$ "Có dùng hết tất cả $n$ phần tử không?" $\to$ Có: Hoán vị $P_n$; Không: Chỉnh hợp $A_n^k$.
2. **Hộp "Chẩn đoán lỗi đếm lặp" (Double-Counting Autopsy).** Với mỗi sai lầm kinh điển (như $C_5^1 \cdot C_{10}^4$), chỉ ra cụ thể **hai phương án tưởng khác nhau nhưng thực ra là một đội hình giống hệt nhau** (ví dụ bước 1 chọn Lan + bước 2 chọn Mai ra cùng tập với bước 1 chọn Mai + bước 2 chọn Lan). Học sinh chỉ cần thấy một cặp trùng cụ thể sẽ bỏ hẳn thói quen đếm lặp.
3. **Bảng 2 chiều không gian mẫu và Sơ đồ hình cây tự tính nhánh.** Với phép thử 2 bước (xúc xắc, rút 2 thẻ, bảng chọn), hiển thị lưới $6 \times 6$ tô sáng các ô thuận lợi cho biến cố $A$ (rất trực quan để đếm tổng chia hết, tích chẵn, hiệu bằng $k$).
4. **Minh họa trực quan 2 kỹ thuật đếm chủ lực: "Bó buộc (Cột dính)" và "Đặt vách ngăn (Khe trống)".** Vẽ các ô thẻ màu (ví dụ 11 ô xám và 12 mũi tên khe trống ở giữa) để học sinh thấy tận mắt tại sao số khe trống là $m + 1$ chứ không phải $m - 1$.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `StemMarkdownRenderer` (`packages/ui/src/stem/StemMarkdownRenderer.tsx`): **đã hỗ trợ** `\binom{n}{k}`, chỉ số trên dưới đồng thời như `C_n^k`, `A_n^k`, `P_n`, `\overline{A}`, `\Omega`, `\sum_{k=0}^{n}`, `\frac{...}{...}`, `!` (giai thừa).
- `ComarkMarkdownRenderer`: bảng GFM (hiển thị bảng không gian mẫu $6 \times 6$ đơn giản hoặc tam giác Pascal dạng bảng), 5 hộp cảnh báo (`caution`/`warning` cho bẫy đếm lặp và bẫy không đồng khả năng).
- `cs-graph` (`packages/domain/src/stem-blocks.ts`): có thể vẽ đồ thị tĩnh có hướng, nhưng **không tự bố cục được sơ đồ hình cây phân tầng** (phải tự tính tọa độ `x, y` thủ công từng đỉnh, không hiển thị nhãn xác suất/số cách trên nhánh hay tổng kết cuối lá).

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Khối mới: Sơ đồ hình cây đếm và xác suất (`counting-tree` fence)

Sơ đồ hình cây là yêu cầu bắt buộc của cả 3 bộ SGK Toán 10 GDPT 2018 (đặc biệt sách Cánh diều), đồng thời dùng xuyên suốt sang Xác suất có điều kiện và Công thức Bayes ở Toán 12. Cần một khối tự động trải nhánh từ trái sang phải, hiển thị nhãn công đoạn, trọng số nhánh (số cách hoặc xác suất nhánh), tự tô sáng các đường dẫn thuộc biến cố $A$ và hiển thị tích trọng số ở cuối mỗi lá.

Ví dụ cú pháp fence đề xuất:

````markdown
```counting-tree
{
  "mode": "counting",
  "title": "Lập số chẵn có 2 chữ số khác nhau từ {0, 1, 2, 3}",
  "rootLabel": "Bắt đầu",
  "branches": [
    {
      "label": "TH1: b = 0",
      "count": 1,
      "children": [
        { "label": "a thuộc {1, 2, 3}", "count": 3, "leafNote": "1 x 3 = 3 số", "highlight": true }
      ]
    },
    {
      "label": "TH2: b = 2",
      "count": 1,
      "children": [
        { "label": "a thuộc {1, 3}", "count": 2, "leafNote": "1 x 2 = 2 số", "highlight": true }
      ]
    }
  ],
  "totalSummaryLatex": "3 + 2 = 5"
}
```
````

#### 2. Khối mới: Minh họa khe trống vách ngăn và cột dính (`slot-combinatorics` fence)

Giúp học sinh nhìn trực tiếp kỹ thuật "ô chữ số có điều kiện", "cột dính khối" và "đặt 4 thẻ vào 12 khe trống" thay vì tưởng tượng trừu tượng.

Ví dụ cú pháp fence đề xuất:

````markdown
```slot-combinatorics
{
  "kind": "gap_insertion",
  "fixedItems": { "count": 11, "label": "Thẻ không chọn" },
  "gaps": { "count": 12, "selectedIndices": [1, 4, 7, 11], "selectedLabel": "Thẻ chọn" },
  "caption": "11 thẻ không chọn tạo ra 12 khe trống; chọn 4 khe bất kỳ thu được C_{12}^4 = 495 cách."
}
```
````

#### 3. Khối mới: Lưới không gian mẫu 2 chiều tương tác (`::sample-space-grid` MDC)

Dùng cho bài toán gieo 2 xúc xắc, rút 2 thẻ, hoặc chọn cặp điểm. Học sinh bấm lọc theo điều kiện biến cố (ví dụ "tổng $\ge 9$", "tích chẵn") để thấy ngay các ô sáng lên và đếm trực quan tỷ số $\frac{n(A)}{n(\Omega)}$.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần III Trả lời ngắn mức VD/VDC về xác suất cổ điển (xếp chỗ, chọn thẻ, chọn đỉnh đa giác, chia bảng đấu, đường đi trên lưới ô vuông); làm cơ sở tính xác suất không gian mẫu cho bài toán xác suất có điều kiện lớp 12. | TH đến VDC | Là chương Toán 10 có tần suất xuất hiện trực tiếp ở mức điểm 8+ đến 9+ cao nhất trong đề THPT 2025. |
| ĐGNL ĐHQG Hà Nội (HSA) | Đếm số tự nhiên chia hết cho 3, 5, 9; xếp người ngồi hàng ngang/bàn tròn; xác suất rút thẻ/bóng có biến cố đối; bài toán tìm hệ số trong khai triển nhị thức. | TH đến VD | Kết hợp tư duy phân hoạch trường hợp nhanh dưới áp lực 90 giây/câu. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán tổ hợp thực tế (chọn lịch, lập mã số, chia nhóm) và tính xác suất đồng khả năng. | NB đến VD | Gắn với phần Tư duy định lượng và Giải quyết vấn đề. |
| ĐGTD ĐHBK Hà Nội (TSA) | Bài toán đếm nâng cao (vách ngăn, hình học tổ hợp đa giác đều, chia kẹo Euler sơ cấp, đếm đường đi ngắn nhất trên lưới) và xác suất biến cố phức hợp. | VD đến VDC | Nối thẳng sang Toán rời rạc và Xác suất thống kê bậc đại học khối kỹ thuật. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Chọn $k$ phần tử không liên tiếp / khoảng cách tối thiểu $d$):** Giữ kỹ thuật khe trống $C_{n - (d-1)(k-1)}^k$, thay vỏ bọc bài toán: chọn thẻ đánh số từ $1$ đến $n$, xếp lịch nghỉ phép sao cho không nghỉ hai ngày liền nhau, tắt $k$ bóng đèn trên hàng $n$ bóng sao cho không có hai bóng tắt kề nhau.
2. **Template B (Đếm số tự nhiên có chữ số $0$ và điều kiện chia hết):** Biến thể tập chữ số đầu vào (có $0$ vs không có $0$) kết hợp điều kiện chia hết cho $2, 5, 3, 9$ (riêng chia hết cho 3 cần phân lớp tập chữ số theo số dư khi chia 3: dư $0$, dư $1$, dư $2$).
3. **Template C (Hình học tổ hợp trên đa giác đều $2n$ đỉnh):** Giữ đa giác đều $2n$ đỉnh nội tiếp đường tròn, xoay 4 biến thể xác suất: chọn 3 đỉnh tạo thành (i) tam giác vuông, (ii) tam giác tù, (iii) tam giác nhọn, (iv) tam giác cân; hoặc chọn 4 đỉnh tạo thành hình chữ nhật.

---

## 8. Những điểm có thể đang bỏ sót

1. **Độ vênh lớn giữa Nhị thức Newton trong SGK chuẩn ($n = 4, 5$) và đề thi thực tế THPT / ĐGNL ($n$ tổng quát).** Chương trình chuẩn Toán 10 cắt Nhị thức Newton xuống chỉ còn $n = 4, 5$, nhưng học sinh thi ĐGNL (HSA, TSA) và kiểm tra lớp chọn vẫn gặp bài tìm hệ số $x^k$ trong $(x^2 - \frac{2}{x})^{12}$ hoặc tính tổng $\sum C_n^k$ thuộc Chuyên đề 2. Ahademy cần gắn nhãn rõ ràng "Chuẩn SGK ($n = 4, 5$)" và "Mở rộng Chuyên đề 2 / Luyện thi ĐGNL" để học sinh lớp 10 cơ bản không bị ngợp, còn học sinh thi đại học không bị hổng.
2. **Thiếu ranh giới rõ giữa Xác suất lớp 10, lớp 11 và lớp 12.** Học sinh lớp 10 rất hay áp dụng bừa quy tắc nhân xác suất $P(AB) = P(A)P(B)$ dù hai biến cố không độc lập (ví dụ rút **không hoàn lại** 2 viên bi cùng lúc!). Bài học Xác suất lớp 10 cần nêu rõ nguyên tắc: luôn ưu tiên tính $P(A) = \frac{n(A)}{n(\Omega)}$ bằng công thức tổ hợp cho bài toán rút không hoàn lại, và chỉ tách sang nhân xác suất độc lập khi đã học quy tắc Toán 11.
3. **Cần công cụ phát hiện lỗi sai cho học sinh khi luyện tập (Diagnostic Distractors).** Trong các câu trắc nghiệm và checkpoint của Chương 6, các phương án nhiễu không nên đặt số ngẫu nhiên mà phải thiết kế đúng theo 3 lỗi thực tế: (i) kết quả bị đếm lặp $C_5^1 C_{10}^4$, (ii) kết quả nhầm $A_n^k$ thành $C_n^k$ (chênh nhau thừa số $k!$), (iii) kết quả quên loại số $0$ đứng đầu. Khi học sinh chọn trúng phương án nhiễu nào, Ahademy lập tức phản hồi đúng tên lỗi tư duy đó.
4. **Cầu nối sang Tin học 10 và thuật toán quay lui / tổ hợp.** Học sinh học Python ở Tin học 10 có thể viết 5 dòng code kiểm chứng lại đáp số các bài toán đếm nhỏ ($n \le 15$) bằng `itertools.combinations` hoặc vòng lặp. Gắn một hộp mở rộng tùy chọn "Kiểm chứng bằng 5 dòng Python" cho bài toán cỡ nhỏ là điểm cộng lớn cho nhóm học sinh khối A01/Tin học.
5. **Đọc biểu thức xác suất trong Phần III Trả lời ngắn.** Một số đề hỏi "biết xác suất là phân số tối giản $\frac{a}{b}$, tính $a + b$", một số đề lại hỏi trực tiếp số thập phân làm tròn hàng phần trăm (như `0,36`). Hệ thống luyện tập cần đa dạng hóa cả hai kiểu trích đáp số để học sinh không lúng túng khi đọc yêu cầu cuối câu.
