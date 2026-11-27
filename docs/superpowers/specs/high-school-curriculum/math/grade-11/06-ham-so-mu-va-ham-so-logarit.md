---
topicId: "math-11-ch06-exponential-logarithmic-functions"
subject: "math"
grade: 11
chapterNumber: 6
title: "Hàm số mũ và hàm số lôgarit"
gdpt2018Textbooks:
  kntt: "Tập 2, Chương VI (Bài 18: Lũy thừa với số mũ thực; Bài 19: Lôgarit; Bài 20: Hàm số mũ và hàm số lôgarit; Bài 21: Phương trình, bất phương trình mũ và lôgarit)"
  ctst: "Tập 2, Chương VI (Bài 1: Phép tính lũy thừa; Bài 2: Phép tính lôgarit; Bài 3: Hàm số mũ. Hàm số lôgarit; Bài 4: Phương trình, bất phương trình mũ và lôgarit)"
  cd: "Tập 2, Chương VI (Bài 1: Phép tính lũy thừa với số mũ thực; Bài 2: Phép tính lôgarit; Bài 3: Hàm số mũ. Hàm số lôgarit; Bài 4: Phương trình, bất phương trình mũ và lôgarit)"
examWeight:
  thpt: "8% đến 12% (chủ đề trọng tâm bậc nhất của Toán 11 trong đề THPT từ 2025: thường có 1 đến 2 câu Phần I, và rất thường xuất hiện trong Phần II Đúng/Sai hoặc Phần III Trả lời ngắn về lãi kép, phóng xạ, pH, decibel, bất phương trình mũ lôgarit)"
  hsa: "10% đến 12%"
  vact: "8% đến 10%"
  tsa: "10% đến 12%"
estimatedStudyHours: 20
prerequisites:
  - "math-11-ch02-sequences-arithmetic-geometric-progressions"
  - "math-10-ch03-functions-and-quadratics"
unlocks:
  - "math-11-ch07-derivatives"
  - "math-12-ch01-function-investigation"
  - "math-12-ch04-antiderivatives-integrals"
  - "chemistry-11-ph-equilibrium"
  - "physics-12-radioactive-decay"
---

# Chương 6. Hàm số mũ và hàm số lôgarit

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Hàm số mũ $y = a^x$ ($a > 0, a \neq 1$) là phiên bản liên tục của cấp số nhân: khi đầu vào $x$ cộng thêm $1$ đơn vị, đầu ra $y$ nhân lên $a$ lần. Hàm số lôgarit $y = \log_a x$ là **phép toán ngược hoàn hảo** của hàm số mũ: nếu lũy thừa trả lời câu hỏi "lấy $a$ nâng lên mũ $x$ thì được số nào?", thì lôgarit trả lời câu hỏi ngược lại "phải lấy $a$ nâng lên mũ mấy để được số $x$?". Vì là hai phép toán ngược nhau, đồ thị của $y = a^x$ và $y = \log_a x$ luôn đối xứng gương qua đường phân giác $y = x$, và lôgarit có siêu năng lực biến phép nhân thành phép cộng, biến phép chia thành phép trừ, biến lũy thừa thành phép nhân.

### Giải thích đơn giản (ELI5)

Hãy tưởng tượng một loài vi khuẩn cứ mỗi giờ lại tự nhân đôi số lượng.
- **Hàm số mũ $2^t$** trả lời: "Sau $t$ giờ, từ $1$ con ban đầu sẽ nở ra bao nhiêu con?" (biết thời gian $\to$ tìm số lượng).
- **Hàm số lôgarit $\log_2 N$** trả lời: "Cần chờ bao nhiêu giờ để từ $1$ con ban đầu nở ra đúng $N$ con?" (biết số lượng $\to$ tìm thời gian).
Đó là lý do vì sao bất cứ hiện tượng nào tăng trưởng hay suy giảm theo phần trăm đều dùng hàm mũ để dự báo tương lai và dùng lôgarit để tính thời gian đạt mục tiêu hoặc nén các đại lượng chênh lệch hàng tỷ lần (như độ mạnh động đất, độ to âm thanh, nồng độ axit pH) về một thước đo gọn từ $0$ đến $14$.

### Tình huống thực tế (Real-World Hook)

Một mẫu cổ vật gỗ hóa thạch được tìm thấy trong hang động có lượng đồng vị phóng xạ Carbon-14 ($^{14}\text{C}$) chỉ còn lại $35\%$ so với cây sống cùng loài. Biết chu kỳ bán rã của $^{14}\text{C}$ là $T = 5730$ năm, khối lượng còn lại tuân theo quy luật $m(t) = m_0 \cdot 2^{-t/T}$. Để xác định niên đại mẫu cổ vật, nhà khảo cổ giải phương trình mũ $2^{-t/5730} = 0,35 \iff t = -5730\log_2(0,35) \approx 8678,5$ năm. Một phép tính lôgarit biến đồng hồ nguyên tử thành thước đo lịch sử hàng chục nghìn năm.

### Yêu cầu cần đạt theo GDPT 2018

- Hiểu và vận dụng tính chất phép tính lũy thừa với số mũ nguyên, số mũ hữu tỷ và số mũ thực ($a^\alpha$ với $a > 0$), nắm chắc điều kiện cơ số $a$ tương ứng từng loại số mũ.
- Hiểu định nghĩa và vận dụng thành thạo các quy tắc tính lôgarit (lôgarit của tích, thương, lũy thừa, công thức đổi cơ số), lôgarit thập phân ($\log x = \log_{10} x$) và lôgarit tự nhiên ($\ln x = \log_e x$).
- Nhận biết tập xác định, tập giá trị, tính đơn điệu (đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$), đường tiệm cận và đồ thị của $y = a^x$ và $y = \log_a x$; so sánh các cơ số dựa trên đồ thị.
- Giải được phương trình và bất phương trình mũ, lôgarit cơ bản và quy về cơ bản (đưa về cùng cơ số, đặt ẩn phụ, lôgarit hóa, mũ hóa, đánh giá đơn điệu).
- Mô hình hóa và giải quyết bài toán thực tiễn: lãi kép định kỳ và lãi kép liên tục ($A = Pe^{rt}$), phân rã phóng xạ, tăng trưởng vi khuẩn và dân số, thang độ pH ($\text{pH} = -\log[\text{H}^+]$), cường độ động đất Richter ($M = \log\frac{A}{A_0}$), mức cường độ âm decibel ($L = 10\log\frac{I}{I_0}$), định luật làm nguội Newton.

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

Đây là một trong những điều chỉnh chương trình lớn nhất của GDPT 2018: **toàn bộ chương Hàm số mũ và hàm số lôgarit được chuyển từ lớp 12 xuống Học kỳ 2 lớp 11**. Đồng thời, bài **Hàm số lũy thừa ($y = x^\alpha$)** bị lược bỏ khỏi nội dung khảo sát bắt buộc, và ký hiệu lôgarit thập phân được thống nhất toàn quốc là **$\log x$** (thay cho ký hiệu $\lg x$ của chương trình 2006). Đạo hàm của hàm mũ và lôgarit được dạy sau ở Chương 7 (Đạo hàm), không dạy trong Chương 6.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 4 bài (Bài 18 đến Bài 21). Nhấn mạnh rất mạnh các thang đo thực tế pH, Richter, decibel ngay trong Bài 19 và Bài 21. | 4 bài (Bài 1 đến Bài 4). Dẫn dắt lũy thừa số mũ thực bằng giới hạn dãy số hữu tỷ rất trực quan. | 4 bài (Bài 1 đến Bài 4). Chú trọng kỹ năng nhận dạng đồ thị $y = a^x, y = \log_a x$ và tính đối xứng qua $y = x$. |
| Ký hiệu lôgarit cơ số 10 | Ghi $\log x$ (có chú thích thêm một số tài liệu dùng $\lg x$). | Ghi thống nhất $\log x$. | Ghi thống nhất $\log x$ và $\ln x$, nhấn mạnh phím bấm trên máy tính cầm tay. |
| Mức độ phương trình, bất phương trình | Tập trung 4 phương pháp cốt lõi: cơ bản, cùng cơ số, lôgarit hóa và đặt ẩn phụ bậc hai. | Có thêm các bài tập thực tế tìm thời gian $t$ từ mô hình lãi kép và độ phóng xạ ngay trong bài Bất phương trình. | Khai thác mạnh bất phương trình mũ lôgarit có cơ số $0 < a < 1$ để rèn thói quen đổi chiều. |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Biến đổi, rút gọn biểu thức lũy thừa và lôgarit

1. **Dạng 1.1. Rút gọn biểu thức chứa lũy thừa số mũ hữu tỷ và số mũ thực.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: tích và thương các căn lồng nhau $\sqrt{a\sqrt[3]{a\sqrt{a}}}$, hoặc biểu thức hằng đẳng thức $(a^{1/2} - b^{1/2})(a^{1/2} + b^{1/2})$.
2. **Dạng 1.2. Tính và biến đổi giá trị lôgarit theo các quy tắc cộng, trừ, đưa mũ ra ngoài, đổi cơ số.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: tính $\log_a(a^3\sqrt{b})$ khi biết $\log_a b$, hoặc biểu diễn $\log_{30} 135$ theo $a = \log_2 3, b = \log_3 5$.
3. **Dạng 1.3. Biến đổi đẳng thức mũ lôgarit nâng cao (nhiều ẩn $a, b, c$ thỏa điều kiện).** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: cho $a^2 + 4b^2 = 12ab$, tính $\log_2(a + 2b)$ theo $\log_2 a$ và $\log_2 b$, hoặc cho $2^x = 3^y = 6^z$ chứng minh $\frac{1}{x} + \frac{1}{y} = \frac{1}{z}$.

### Dạng 2. Hàm số mũ và hàm số lôgarit

1. **Dạng 2.1. Tìm tập xác định của hàm số mũ và hàm số lôgarit.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: điều kiện $\log_a u(x)$ cần $u(x) > 0$; trường hợp cơ số chứa biến $\log_{v(x)} u(x)$ cần $u(x) > 0, v(x) > 0, v(x) \neq 1$.
2. **Dạng 2.2. Nhận diện đồ thị và so sánh các cơ số $a, b, c$.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: cho 3 đường cong $y = a^x, y = b^x, y = c^x$ (hoặc $\log_a x, \log_b x, \log_c x$) trên cùng hệ trục, yêu cầu sắp thứ tự $a, b, c$ (kẻ đường thẳng đứng $x = 1$ cho hàm mũ, kẻ đường ngang $y = 1$ cho hàm lôgarit).
3. **Dạng 2.3. So sánh hai lũy thừa hoặc hai lôgarit không dùng máy tính.** Mức độ: `TH`. Dấu hiệu nhận biết: so sánh $a^m$ với $a^n$ dựa trên $a > 1$ hay $0 < a < 1$, hoặc dùng giá trị trung gian $0, 1$.

### Dạng 3. Phương trình mũ và phương trình lôgarit

1. **Dạng 3.1. Phương trình cơ bản và đưa về cùng cơ số.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: $a^{f(x)} = a^{g(x)}$, $\log_a f(x) = \log_a g(x)$ (bắt buộc giữ ĐKXĐ của biểu thức dưới dấu $\log$).
2. **Dạng 3.2. Phương pháp đặt ẩn phụ.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: $a^{2x} + m a^x + n = 0$; dạng đẳng cấp $A\cdot p^x + B\cdot r^x + C\cdot q^x = 0$ với $r^2 = pq$ (chia hai vế cho $q^x$); dạng tích hai cơ số nghịch đảo $(2 + \sqrt{3})^x + (2 - \sqrt{3})^x = m$; dạng bậc hai theo $\log_a x$.
3. **Dạng 3.3. Phương pháp lôgarit hóa, mũ hóa và tính đơn điệu (hàm đặc trưng).** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: $2^{x^2 - 1} = 3^{x - 1}$ (lôgarit hóa hai vế); $3^x + 4^x = 5^x$ (chia $5^x$ rồi dùng vế trái nghịch biến); hoặc phương trình chứa cả $x$ và $\log_2 x$ quy về $f(u) = f(v)$ với $f$ đơn điệu.

### Dạng 4. Bất phương trình mũ và bất phương trình lôgarit

1. **Dạng 4.1. Bất phương trình cơ bản, cùng cơ số và đặt ẩn phụ.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: chú ý đổi chiều bất đẳng thức khi $0 < a < 1$ và kết hợp ĐKXĐ của lôgarit.
2. **Dạng 4.2. Bất phương trình tích, bất phương trình chứa căn và đếm số nghiệm nguyên.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: $(a^x - b)(c - \log_d x) \le 0$ hoặc $(4^x - 5\cdot 2^{x+1} + 16)\sqrt{2 - \log_3 x} \le 0$, yêu cầu đếm số nghiệm nguyên $x$ hoặc tìm tham số nguyên $m$ để có đúng $k$ nghiệm nguyên.

### Dạng 5. Bài toán mô hình hóa thực tiễn

1. **Dạng 5.1. Lãi kép định kỳ, lãi kép liên tục, tăng trưởng dân số và vi khuẩn.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: $P(t) = P_0(1+r)^t$ hoặc $P(t) = P_0 e^{rt}$, hỏi thời gian tối thiểu để gấp đôi, gấp ba (giải bất phương trình mũ bằng lôgarit).
2. **Dạng 5.2. Thang đo khoa học tự nhiên (pH, Richter, decibel, phóng xạ, làm nguội Newton).** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: cho công thức vật lí hoặc hóa học chứa $\log$ hoặc $e^{-kt}$, tính tỷ số cường độ khi tăng $2$ bậc Richter (biên độ tăng $10^2 = 100$ lần) hoặc tìm thời điểm nhiệt độ vật nguội xuống mức $T_1$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD/VDC, dạng đếm nghiệm nguyên bất phương trình tích kinh điển THPT).** Có bao nhiêu giá trị nguyên của $x$ thỏa mãn bất phương trình:
$$\left(4^x - 5\cdot 2^{x+1} + 16\right)\sqrt{2 - \log_3 x} \le 0.$$

### Cách 1. Chuẩn tự luận bằng đặt điều kiện và tách hai trường hợp nghiêm ngặt

Bước 1. Tìm điều kiện xác định của bất phương trình:
$$\begin{cases} x > 0 \\ 2 - \log_3 x \ge 0 \end{cases} \iff \begin{cases} x > 0 \\ \log_3 x \le 2 \end{cases} \iff 0 < x \le 9.$$

Bước 2. Biến đổi thừa số thứ nhất bằng ẩn phụ $t = 2^x$ ($t > 0$):
$$4^x - 5\cdot 2^{x+1} + 16 = (2^x)^2 - 10\cdot 2^x + 16 = t^2 - 10t + 16 = (t - 2)(t - 8).$$

Bước 3. Vì $\sqrt{2 - \log_3 x} \ge 0$ với mọi $x \in (0; 9]$, bất phương trình $A(x)\cdot\sqrt{B(x)} \le 0$ tương đương với hai trường hợp (dấu "hoặc"):
- **Trường hợp 1.** $\sqrt{2 - \log_3 x} = 0 \iff \log_3 x = 2 \iff x = 9$. Thử vào bất phương trình thấy vế trái bằng $0 \le 0$ (thỏa mãn!). Vậy nhận nghiệm đơn lẻ $x = 9$.
- **Trường hợp 2.** $\sqrt{2 - \log_3 x} > 0$ (tức $0 < x < 9$) và $4^x - 5\cdot 2^{x+1} + 16 \le 0$.
  Giải $(t - 2)(t - 8) \le 0 \iff 2 \le t \le 8 \iff 2^1 \le 2^x \le 2^3 \iff 1 \le x \le 3$ (vì cơ số $2 > 1$).
  Kết hợp điều kiện $0 < x < 9$ ta nhận đoạn $[1; 3]$.

Bước 4. Hợp hai trường hợp, tập nghiệm của bất phương trình là $S = [1; 3] \cup \{9\}$.
Các giá trị nguyên $x$ thỏa mãn là $x \in \{1; 2; 3; 9\}$. Vậy có đúng **$4$** giá trị nguyên.

### Cách 2. Kỹ thuật nhanh bằng trục xét dấu tích trên miền xác định

Bước 1. Khóa chặt miền xác định $D = (0; 9]$ lên trục số, gạch bỏ toàn bộ $(-\infty; 0]$ và $(9; +\infty)$.

Bước 2. Liệt kê tất cả các nghiệm của từng thừa số nằm trong $D$:
- $4^x - 10\cdot 2^x + 16 = 0 \iff 2^x \in \{2; 8\} \iff x \in \{1; 3\}$.
- $\sqrt{2 - \log_3 x} = 0 \iff x = 9$.

Bước 3. Xét dấu biểu thức $P(x)$ trên các khoảng chia $(0; 1)$, $(1; 3)$, $(3; 9)$ và đánh dấu chấm đặc tại $1, 3, 9$ (vì bất phương trình có dấu bằng $\le 0$):
- Trên $(3; 9)$: chọn $x = 4$, $A(4) > 0$ và căn $> 0 \implies P(x) > 0$.
- Qua $x = 3$ (nghiệm đơn): đổi dấu sang âm trên $(1; 3)$.
- Qua $x = 1$ (nghiệm đơn): đổi dấu sang dương trên $(0; 1)$.
- Tại điểm biên $x = 9$: $P(9) = 0$ nên dấu chấm đặc tại $9$ được giữ nguyên trong tập nghiệm $S = [1; 3] \cup \{9\}$. Đếm nhanh có $4$ số nguyên.

### Cách 3. Kiểm chứng trực tiếp bằng bảng giá trị `TABLE` trên Casio fx-580VN X

Vì ĐKXĐ là $0 < x \le 9$ (rất nhỏ và chỉ cần đếm số nguyên), đây là trường hợp lý tưởng để kiểm chứng tuyệt đối bằng Casio:

Bước 1. Nhấn `MENU 8` (`TABLE`), nhập $f(x) = (4^X - 5\cdot 2^{X+1} + 16)\sqrt{2 - \log_3(X)}$.

Bước 2. Đặt `Start = 1`, `End = 11`, `Step = 1`.

Bước 3. Đọc trực tiếp từng dòng kết quả trên màn hình:
- $x = 1 \implies f(1) = 0$ (Nhận).
- $x = 2 \implies f(2) = -8\sqrt{2 - \log_3 2} < 0$ (Nhận).
- $x = 3 \implies f(3) = 0$ (Nhận).
- $x = 4, 5, 6, 7, 8 \implies f(x) > 0$ (Loại).
- $x = 9 \implies f(9) = 0$ (Nhận ngay nghiệm biên mà giải tay hay bỏ sót!).
- $x = 10, 11 \implies \text{ERROR}$ (Xác nhận đúng ĐKXĐ dừng tại $9$).

Tổng số giá trị nguyên là $4$. Thời gian thao tác dưới 25 giây.

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Tách hai trường hợp chuẩn | Cách 2. Trục xét dấu trên miền $D$ | Cách 3. Casio `TABLE` quét nguyên |
| --- | --- | --- | --- |
| Khi nào dùng | Học nắm bản chất, giải tự luận, hoặc khi số nghiệm nguyên rất lớn (ví dụ hàng nghìn số không thể bấm bảng từng số). | Giải nhanh đề THPT và ĐGNL cho mọi bất phương trình tích có chứa căn hoặc lôgarit. | Đếm số nghiệm nguyên trên miền nhỏ (dưới 45 giá trị nguyên) hoặc kiểm chứng biên nghiệm đơn lẻ. |
| Ưu điểm | Tường minh tuyệt đối, áp dụng tốt cho bài chứa tham số $m$. | Hạn chế quên điểm biên $x = 9$ nhờ quy tắc chấm đặc tại mọi nghiệm của vế trái khi có dấu $\le$ hoặc $\ge$. | Chính xác 100% với bài không có tham số trên miền nhỏ, bắt sống lỗi quên nghiệm $x = 9$ và lỗi quên đổi chiều cơ số $0 < a < 1$. |
| Giới hạn dễ sai | Rất nhiều học sinh lược bỏ ngay $\sqrt{2 - \log_3 x}$ vì nghĩ "căn luôn dương" nên đánh mất nghiệm $x = 9$. | Quên gạch bỏ miền ngoài ĐKXĐ $(9; +\infty)$ hoặc xét sai dấu ở khoảng ngoài cùng. | Nếu miền nghiệm rộng (ví dụ $0 < x \le 2025$) hoặc có chứa tham số $m$, `TABLE` không quét hết từng số nguyên mà chỉ kiểm tra được vùng biên. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy quên đổi chiều bất đẳng thức khi cơ số $0 < a < 1$.**
   Ví dụ: giải $\log_{0,5}(2x - 1) > -2$. Học sinh giải thành $2x - 1 > (0,5)^{-2} = 4 \iff x > \frac{5}{2}$ (sai hoàn toàn). Đúng phải đổi chiều VÀ giữ ĐKXĐ: $0 < 2x - 1 < 4 \iff \frac{1}{2} < x < \frac{5}{2}$.

2. **Bẫy mất điều kiện dương khi hạ mũ chẵn trong lôgarit.**
   Mệnh đề hay gặp: "Với mọi $x \neq 0$, ta luôn có $\log_2(x^2) = 2\log_2 x$."
   Bản chất đúng: Sai! Với $x < 0$, vế trái xác định nhưng vế phải vô nghĩa. Công thức đúng là $\log_2(x^2) = 2\log_2 |x|$ với $x \neq 0$. Tương tự, $\log_2(xy) = \log_2 x + \log_2 y$ chỉ đúng khi $x > 0$ và $y > 0$, sai khi cả $x$ và $y$ cùng âm!

3. **Bẫy rút gọn nghiệm biên căn thức như bài toán mẫu ở Mục 3.**
   Với $A(x)\sqrt{B(x)} \le 0$, nếu chỉ giải $A(x) \le 0$ và $B(x) \ge 0$ thì đánh mất toàn bộ nghiệm của $B(x) = 0$ tại những điểm mà $A(x) > 0$.

4. **Bẫy tập xác định của lũy thừa số mũ không nguyên so với số mũ nguyên âm.**
   Mệnh đề hay gặp: so sánh tập xác định của $y = (x - 1)^{-2}$ ($D = \mathbb{R} \setminus \{1\}$), $y = (x - 1)^{0}$ ($D = \mathbb{R} \setminus \{1\}$) và $y = (x - 1)^{\frac{1}{3}}$ hay $(x - 1)^{\pi}$ ($D = (1; +\infty)$ theo quy ước SGK lũy thừa số mũ không nguyên chỉ định nghĩa cho cơ số dương $a > 0$, lưu ý $(x - 1)^{\frac{1}{3}}$ khác tập xác định với $\sqrt[3]{x - 1}$!).

5. **Bẫy so sánh cơ số trên đồ thị $y = \log_a x$ khi $0 < a < 1$.**
   Học sinh nhớ vẹt "đường nào nằm trên thì cơ số lớn hơn" rồi áp dụng bừa cho cả hàm mũ lẫn hàm lôgarit. Thực tế, với $y = \log_a x$ trên miền $x > 1$, đường cong nằm cao hơn ứng với cơ số **nhỏ hơn** (vì $\log_2 4 = 2 > \log_4 4 = 1$). Quy tắc bất bại duy nhất: kẻ đường ngang $y = 1$ cắt $y = \log_a x$ tại đúng hoành độ $x = a$, đọc thẳng thứ tự trên trục $Ox$ không bao giờ nhầm.

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy đề hỏi "tổng các nghiệm" hay "tích các nghiệm" của phương trình mũ bậc hai.**
   Cho $4^x - 6\cdot 2^x + 8 = 0$ (ẩn $t = 2^x$ có $t_1 t_2 = 8$). Học sinh dùng Vi-ét ra $t_1 + t_2 = 6$ rồi ghi tổng hai nghiệm $x_1 + x_2 = 6$! Bản chất đúng: $t_1 t_2 = 2^{x_1}\cdot 2^{x_2} = 2^{x_1 + x_2} = 8 \implies x_1 + x_2 = \log_2 8 = 3$. **Tích của $t$ mới tạo ra Tổng của $x$!**
2. **Bẫy thang logarit pH và decibel: nhầm hiệu mức sang phép trừ nồng độ.**
   Dung dịch A có $\text{pH} = 3$, dung dịch B có $\text{pH} = 5$. Hỏi nồng độ $[\text{H}^+]$ của A gấp bao nhiêu lần B? Học sinh hay lấy $\frac{5}{3}$ hoặc $5 - 3 = 2$, trong khi đáp án đúng là $10^{5 - 3} = 100$ lần.
3. **Bẫy làm tròn lên số nguyên trong bài toán "ít nhất bao nhiêu năm/tháng".**
   Giải ra $t \ge 7,12$ năm để tiền vượt $500$ triệu đồng. Nếu kỳ hạn tính lãi theo từng năm nguyên, số năm ít nhất phải làm tròn **lên** là $8$ năm (không phải làm tròn gần nhất thành $7$ năm!).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Bốn mẫu nội dung cốt lõi cho Chương 6

1. **Bảng đối ngẫu Lũy thừa và Lôgarit.** Đặt song song hai cột quy tắc để học sinh không phải nhớ 20 công thức rời rạc:
   - $a^x \cdot a^y = a^{x+y} \longleftrightarrow \log_a(MN) = \log_a M + \log_a N$.
   - $\frac{a^x}{a^y} = a^{x-y} \longleftrightarrow \log_a\frac{M}{N} = \log_a M - \log_a N$.
   - $(a^x)^k = a^{kx} \longleftrightarrow \log_a(M^k) = k\log_a M$.
2. **Trực quan hóa "Phép đối xứng gương $y = x$" cho đồ thị.** Hiển thị đồng thời $y = a^x$, $y = \log_a x$ và đường phân giác nét đứt $y = x$ trên cùng một khung đồ thị có thanh trượt cơ số $a \in (0,1; 4)$ (nhảy qua $a = 1$). Học sinh kéo $a$ từ $2$ xuống $0,5$ sẽ tự khám phá ra ngay tại sao chiều bất đẳng thức đảo ngược và tại sao đường tiệm cận ngang $y = 0$ biến thành tiệm cận đứng $x = 0$.
3. **Sơ đồ 3 bước chống sai dấu bất phương trình lôgarit.**
   - Bước 1 (Bắt buộc trước mọi biến đổi): Khóa ĐKXĐ của tất cả biểu thức trong $\log$.
   - Bước 2 (Kiểm tra cơ số $a$): Tô xanh nếu $a > 1$ (giữ chiều), tô đỏ nếu $0 < a < 1$ (đảo chiều).
   - Bước 3 (Hợp và giao): Giữ nghiệm biên nếu là bất phương trình tích có dấu bằng, sau đó giao với ĐKXĐ.
4. **Thẻ mô hình thực tế liên môn.** Gom 5 công thức thực tế kinh điển (Lãi kép $P(1+r)^n$, Lãi kép liên tục $Pe^{rt}$, Phóng xạ $m_0 2^{-t/T}$, pH $= -\log[\text{H}^+]$, Richter $M = \log\frac{A}{A_0}$, Decibel $L = 10\log\frac{I}{I_0}$) thành một bảng tra cứu thống nhất nêu rõ đơn vị của từng biến.

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `StemMarkdownRenderer` hỗ trợ `\log`, `\ln`, `\exp`, chỉ số dưới cơ số `\log_{a}{x}`, số mũ phân số `a^{\frac{m}{n}}`, và dấu ngoặc nhọn hệ điều kiện `\begin{cases}`.
- `math-2d` đã hỗ trợ vẽ `exp(x)`, `ln(x)`, `log(x)` (cơ số 10) và `2^x`.

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại (`StemMarkdownRenderer.tsx`):**
- Hàm `tokenizeMathExpression` chỉ nhận `log(x)` là cơ số $10$ (`Math.log10`) và `ln(x)` là cơ số $e$ (`Math.log`). Nó **không hỗ trợ lôgarit cơ số tùy ý** `log_a(x)` trực tiếp (tác giả phải viết lách `ln(x)/ln(a)`), và chưa vẽ được đường tiệm cận đứng $x = 0$ hay đường đối xứng nét đứt $y = x$ kèm điểm cắt $(0; 1)$ và $(1; 0)$.
- `ParameterSandboxManipulative` chỉ cho phép mô phỏng hàm tuyến tính $y = k \cdot x$, hoàn toàn **không thể làm phòng thí nghiệm kéo thanh trượt cơ số $a$** để thấy đồ thị $y = a^x$ và $y = \log_a x$ lật từ đồng biến ($a > 1$) sang nghịch biến ($0 < a < 1$).
- Chưa có khối **trục xét dấu 1D (Sign Chart)** để minh họa bước xét dấu bất phương trình tích và đánh dấu chấm đặc tại nghiệm biên $x = 9$ như trong Cách 2 của Mục 3.

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Nâng cấp `math-2d` thêm thanh trượt cơ số $a$, đường tham chiếu nét đứt (`y = x`, `x = 1`, `y = 1`) và điểm giao đặc biệt.**

````markdown
```math-2d
{
  "xDomain": [-4, 6],
  "yDomain": [-4, 6],
  "params": [
    { "name": "a", "min": 0.2, "max": 4, "step": 0.1, "initial": 2, "exclude": [1] }
  ],
  "functions": [
    { "id": "exp_fn", "expression": "a^x", "labelLatex": "y = a^x" },
    { "id": "log_fn", "expression": "ln(x)/ln(a)", "labelLatex": "y = \\log_a x" }
  ],
  "referenceLines": [
    { "expression": "x", "style": "dashed", "label": "y = x" },
    { "axis": "y", "value": 1, "style": "dotted", "label": "y = 1 (đọc cơ số a)" }
  ],
  "points": [
    { "x": 0, "y": 1, "style": "filled", "label": "(0; 1)" },
    { "x": 1, "y": 0, "style": "filled", "label": "(1; 0)" }
  ],
  "vectors": []
}
```
````

2. **Khối mới `sign-chart` (Trục xét dấu bất phương trình và bảng xét dấu).**
   Dùng chung cho bất phương trình mũ lôgarit (Chương 6), xét dấu đạo hàm (Chương 7) và khảo sát hàm số lớp 12.

````markdown
```sign-chart
{
  "variable": "x",
  "domain": { "min": 0, "minOpen": true, "max": 9, "maxOpen": false },
  "criticalPoints": [
    { "value": 0, "label": "0", "status": "excluded" },
    { "value": 1, "label": "1", "status": "zero" },
    { "value": 3, "label": "3", "status": "zero" },
    { "value": 9, "label": "9", "status": "zero_boundary" }
  ],
  "intervals": [
    { "from": 0, "to": 1, "sign": "+" },
    { "from": 1, "to": 3, "sign": "-" },
    { "from": 3, "to": 9, "sign": "+" }
  ],
  "highlightCondition": "<= 0",
  "solutionLatex": "S = [1; 3] \\cup \\{9\\}"
}
```
````

3. **Khối mới `InteractiveLabBlock`: `ExpLogInverseLab`.**
   Cho phép học sinh nhập hoặc kéo tham số cơ số $a$, chọn thang đo tuyến tính hoặc logarit (decibel, pH, Richter) để thấy mỗi khi đại lượng thực tế nhân lên $10$ lần thì giá trị $\log_{10}$ chỉ tăng đúng $1$ đơn vị.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Các bộ biến thể trọng tâm cho Chương 6:**
  - Biến thể bẫy cơ số $0 < a < 1$: tạo cặp bài giống hệt nhau, chỉ đổi $\log_2 \to \log_{\frac{1}{2}}$ và $2^x \to \left(\frac{1}{2}\right)^x$ để học sinh tự đối chiếu chiều bất đẳng thức.
  - Biến thể bẫy nghiệm biên: từ $(4^x - 5\cdot 2^{x+1} + 16)\sqrt{2 - \log_3 x} \le 0$, tạo biến thể đổi dấu $\le 0$ thành $< 0$ (`whatIfTwist`, khi đó nghiệm $x = 9$ và $x = 1, 3$ đều bị loại, chỉ còn duy nhất $x = 2$!).
  - Biến thể đa lĩnh vực trên cùng cấu trúc mũ: một mẫu công thức $y(t) = y_0 \cdot k^{t/T}$ sinh ra 4 bối cảnh khác nhau (Carbon-14 khảo cổ, thuốc đào thải trong máu, lãi suất ngân hàng, suy giảm cường độ ánh sáng qua lớp nước).

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I gần như luôn có 1 đến 2 câu (tập nghiệm bất phương trình mũ/lôgarit, rút gọn biểu thức, đồ thị); Phần II và Phần III cực kỳ chuộng bài toán thực tiễn (phóng xạ, lãi kép, mức cường độ âm, làm nguội Newton) và đếm nghiệm nguyên. | 8% đến 12% (một trong những chương có tỷ suất điểm cao nhất toàn bậc THPT). |
| HSA (ĐHQG Hà Nội) | Hỏi nhiều câu điền đáp án số nghiệm nguyên của bất phương trình mũ lôgarit, tính tổng nghiệm phương trình mũ bậc hai, và giải mô hình tăng trưởng vi khuẩn. | 10% đến 12% (mức TH đến VDC). |
| V-ACT (ĐHQG TP.HCM) | Xuất hiện đều đặn cả dạng biến đổi đại số lôgarit lẫn bài toán thực tế pH, động đất Richter và lãi suất ngân hàng. | 8% đến 10% (mức NB đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | Hay kiểm tra bài toán suy luận từ đồ thị $y = a^x, y = \log_b x$, bất phương trình tích chứa tham số $m$, và mô hình hóa kỹ thuật (mạch nạp tụ $u(t) = U_0(1 - e^{-t/\tau})$). | 10% đến 12% (mức TH đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Học sinh thuộc công thức nhưng "mù ước lượng" giá trị lôgarit.** Nhiều học sinh không ước lượng nhanh được $\log_2 10 \approx 3,32$ hay $\ln 10 \approx 2,3$, dẫn đến bất lực khi cần kiểm tra xem nghiệm có nằm trong miền $(0; 9]$ hay không. Nên chèn một bài luyện phản xạ nhanh 2 phút: "Kẹp $\log_2 15$ giữa hai số nguyên liên tiếp ($3 < \log_2 15 < 4$ vì $8 < 15 < 16$)".
- **Nhầm lẫn giữa $\log_a(x + y)$ và $\log_a x + \log_a y$.** Giống lỗi $\sin(a + b)$ ở Chương 1, học sinh hay tách tổng bên trong dấu lôgarit thành tổng hai lôgarit. Cần đặt phản ví dụ ngay đầu Bài 19 ($\log_2(2 + 2) = 2$, còn $\log_2 2 + \log_2 2 = 2$ là trường hợp trùng hợp duy nhất! Phải lấy $\log_2(4 + 4) = 3 \neq \log_2 4 + \log_2 4 = 4$ để phá bỏ ảo giác).

### UX và hiển thị di động

- **Hiển thị chỉ số cơ số phân số của lôgarit trên màn hình nhỏ.** Khi viết $\log_{\frac{1}{2}}(x^2 - 3x + 2)$ bằng `StemMarkdownRenderer`, phân số nằm trong `<sub>` (`text-[0.72em]`) lồng thêm `\frac` (`text-[0.88em]`) khiến số $1$ và $2$ co lại còn khoảng $0,63\text{em}$, rất khó đọc trên màn hình điện thoại. Cần quy định `min-font-size` hoặc viết dạng $\log_{1/2}$ hoặc $\log_{0,5}$ trong inline math cho mobile dễ đọc.

### Kỹ thuật dữ liệu và chấm điểm

- **Chuẩn hóa cách viết "lôgarit" và "logarit" trong tìm kiếm.** `normalizeConceptSearchToken` trong `packages/domain/src/curriculum.ts` đã bỏ dấu tiếng Việt tốt (`lôgarit` $\to$ `logarit`), nên tìm kiếm khớp cả hai cách gõ. Tuy nhiên trong toàn bộ nội dung bài học chính khóa, cần thống nhất một cách viết chuẩn SGK GDPT 2018 là **lôgarit** (không lẫn lộn giữa "logarit", "lôgarit" và "lô-ga-rit" trong cùng một trang).
- **Bài toán thực tế làm tròn lên hay làm tròn gần nhất.** Ở các câu Phần III về lãi kép và phóng xạ, đề phải ghi rõ một trong hai chỉ dẫn: "làm tròn đến hàng phần chục" hoặc "sau ít nhất bao nhiêu năm nguyên". Hệ thống chấm `ShortResponseQuestion` cần gắn cờ phân biệt kiểu làm tròn để phần giải thích chỉ ra đúng lỗi sai khi học sinh làm tròn xuống $7$ thay vì làm tròn lên $8$.

### Liên môn và cầu nối kiến thức

- **Liên kết 3 môn Toán 11, Hóa 11 và Vật lí 12.** Thang đo $\text{pH} = -\log[\text{H}^+]$ được học ngay ở Chương 1 Hóa học 11 (Cân bằng trong dung dịch nước), **trước** cả khi học sinh học Bài Lôgarit ở Học kỳ 2 Toán 11! Ahademy có cơ hội tạo điểm nhấn vượt trội bằng cách gắn thẻ "Góc giải cứu Hóa 11: Hiểu nhanh phép tính $-\log[\text{H}^+]$ trong 3 phút" kết nối ngược sang Hóa học 11, và kết nối xuôi sang Vật lí 12 (Phóng xạ hạt nhân).
