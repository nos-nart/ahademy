---
topicId: "math-11-ch04-limits-continuity"
subject: "math"
grade: 11
chapterNumber: 4
title: "Giới hạn và hàm số liên tục"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương V (Bài 15: Giới hạn của dãy số; Bài 16: Giới hạn của hàm số; Bài 17: Hàm số liên tục)"
  ctst: "Tập 1, Chương III (Bài 1: Giới hạn của dãy số; Bài 2: Giới hạn của hàm số; Bài 3: Hàm số liên tục)"
  cd: "Tập 1, Chương III (Bài 1: Giới hạn của dãy số; Bài 2: Giới hạn của hàm số; Bài 3: Hàm số liên tục)"
examWeight:
  thpt: "2% đến 4% trực tiếp, nền tảng bắt buộc cho tiệm cận, đạo hàm và tích phân lớp 12 (15% đến 20%)"
  hsa: "6% đến 8%"
  vact: "4% đến 6%"
  tsa: "6% đến 8%"
estimatedStudyHours: 16
prerequisites:
  - "math-11-ch02-sequences-arithmetic-geometric-progressions"
  - "math-10-ch03-functions-and-quadratics"
unlocks:
  - "math-11-ch07-derivatives"
  - "math-12-ch01-asymptotes-curve-sketching"
  - "math-12-ch04-integrals"
---

# Chương 4. Giới hạn và hàm số liên tục

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Toàn bộ Giải tích (Đạo hàm, Tích phân, Tiệm cận) được xây dựng trên một viên gạch duy nhất: **giới hạn**. Trước lớp 11, đại số chỉ biết tính giá trị của biểu thức **tại đúng** một điểm $x = x_0$, nên hoàn toàn bất lực khi gặp phép chia cho $0$ (như $\frac{x^2 - 1}{x - 1}$ tại $x = 1$) hoặc hành vi ở vô cực ($n \to +\infty$). Giới hạn mở ra tư duy mới: thay vì hỏi "tại đúng $x_0$ hàm bằng bao nhiêu", ta hỏi "khi $x$ tiến sát về $x_0$ (nhưng chưa chạm $x_0$), giá trị $f(x)$ bị hút chặt về con số nào?". Hàm số liên tục tại $x_0$ nghĩa là đích đến mà hai nhánh trái phải cùng hướng về ($\lim_{x \to x_0^-} f(x) = \lim_{x \to x_0^+} f(x)$) khớp chính xác với điểm chấm thực tế $f(x_0)$, không có lỗ thủng hay bậc nhảy.

### Giải thích đơn giản (ELI5)

Hãy hình dung một cây cầu băng qua sông có thể bị thiếu đúng một tấm ván ở giữa (lỗ thủng tại $x_0$) hoặc hai đầu cầu xây lệch độ cao nhau (bước nhảy tại $x_0$).
- **Giới hạn trái và phải** là vị trí mặt đường khi bạn đi bộ thật sát mép cầu từ bờ trái và từ bờ phải. Nếu hai mép cầu bằng cao độ nhau thì giới hạn tồn tại, bất kể tấm ván ở giữa có bị mất hay không.
- **Tính liên tục** nghĩa là hai mép cầu bằng nhau và tấm ván ở giữa được lắp vừa khít, giúp bạn đi thẳng qua mà không phải nhảy bước hay nhấc bút lên khỏi tờ giấy khi vẽ đồ thị.

### Tình huống thực tế (Real-World Hook)

Nghịch lý Zeno (Achilles và con rùa) và bài toán phân hình bông tuyết: một người đi từ $A$ đến $B$ cách nhau $2\text{ m}$ bằng cách bước thứ nhất đi $1\text{ m}$, bước thứ hai đi $\frac{1}{2}\text{ m}$, bước thứ ba đi $\frac{1}{4}\text{ m}$, cứ thế đi tiếp vô hạn bước. Tổng vô hạn số hạng dương $1 + \frac{1}{2} + \frac{1}{4} + \dots$ không tăng ra vô cực mà hội tụ chặt về đúng $2\text{ m}$ nhờ công thức tổng cấp số nhân lùi vô hạn $S = \frac{u_1}{1 - q}$. Tương tự, biểu cước điện bậc thang (hoặc cước taxi) là một hàm số chia nhiều nhánh (piecewise): mỗi bậc giá thay đổi tạo thành điểm gãy hoặc điểm gián đoạn trên đồ thị chi phí, liên hệ trực tiếp bài Hàm số liên tục.

### Yêu cầu cần đạt theo GDPT 2018

- Nhận biết khái niệm giới hạn hữu hạn của dãy số, vận dụng các phép toán giới hạn ($\lim c = c$, $\lim \frac{1}{n^k} = 0$, $\lim q^n = 0$ khi $|q| < 1$) để tính giới hạn dãy phân thức, căn thức, lũy thừa.
- Tính được tổng của cấp số nhân lùi vô hạn $S = \frac{u_1}{1 - q}$ với $|q| < 1$ và ứng dụng đổi số thập phân vô hạn tuần hoàn sang phân số, tính tổng diện tích hình lồng nhau vô hạn.
- Nhận biết giới hạn vô cực của dãy số ($\lim u_n = +\infty, -\infty$) và quy tắc tính giới hạn tích, thương liên quan đến vô cực.
- Tính được giới hạn hữu hạn và giới hạn vô cực của hàm số tại một điểm ($x \to x_0$), giới hạn một phía ($x \to x_0^+, x \to x_0^-$) và giới hạn tại vô cực ($x \to +\infty, x \to -\infty$), xử lý thành thạo bốn dạng vô định cơ bản: $\frac{0}{0}$, $\frac{\infty}{\infty}$, $\infty - \infty$, $0 \cdot \infty$.
- Nhận biết hàm số liên tục tại một điểm, liên tục trên một khoảng hoặc một đoạn; xét tính liên tục của hàm số cho bởi nhiều công thức (tìm tham số $m$ để hàm liên tục tại điểm ghép nhánh); vận dụng tính liên tục trên đoạn $[a; b]$ với $f(a)\cdot f(b) < 0$ để giải thích sự tồn tại nghiệm của phương trình.

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

GDPT 2018 giảm tải hoàn toàn chứng minh giới hạn bằng định nghĩa hình thức $\varepsilon$-$N$ và $\varepsilon$-$\delta$, chuyển sang tiếp cận trực quan qua bảng số và đồ thị trước khi phát biểu định lý. Định lý về sự tồn tại nghiệm (giá trị trung gian) không còn là một mục định lý lớn bắt buộc chứng minh nhiều dạng khó như chương trình 2006 mà được đưa về phần nhận xét hoặc bài tập vận dụng.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 1, Chương V (cuối Học kỳ 1, sau Thống kê và Hình học song song). | Tập 1, Chương III (ngay sau Dãy số, nối liền mạch từ Chương II). | Tập 1, Chương III (ngay sau Dãy số, giống CTST). |
| Tiếp cận giới hạn hàm số | Dùng bảng giá trị số cho $x \to x_0$ và minh họa đồ thị các hàm phân thức có lỗ thủng. | Định nghĩa qua dãy số $(x_n) \to x_0$ tương đối chặt chẽ, kèm bảng tính tốc độ hội tụ. | Chú trọng ví dụ thực tiễn (chi phí sản xuất trung bình khi số lượng tăng lớn, cước điện thoại bậc thang). |
| Định lý giá trị trung gian | Đưa dưới dạng nhận xét và bài tập mở rộng cuối Bài 17. | Trình bày trực quan qua đồ thị cắt trục hoành trong phần ứng dụng của tính liên tục. | Lồng ghép trong bài tập chứng minh phương trình bậc ba có nghiệm. |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Giới hạn của dãy số

1. **Dạng 1.1. Giới hạn dãy phân thức hữu tỷ dạng $\frac{\infty}{\infty}$.** Mức độ: `NB`. Dấu hiệu nhận biết: $\lim \frac{P(n)}{Q(n)}$, chia cả tử và mẫu cho lũy thừa $n^k$ bậc cao nhất của mẫu (so sánh bậc tử và bậc mẫu).
2. **Dạng 1.2. Giới hạn dãy chứa căn thức dạng $\frac{\infty}{\infty}$ và $\infty - \infty$.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: $\lim (\sqrt{an^2 + bn + c} - \sqrt{an^2 + dn + e})$ hoặc $\lim (\sqrt[3]{n^3 + bn^2} - n)$, xử lý bằng nhân lượng liên hợp bậc hai hoặc bậc ba.
3. **Dạng 1.3. Giới hạn dãy chứa lũy thừa dạng $\frac{a^n + b^n}{c^n + d^n}$.** Mức độ: `TH`. Dấu hiệu nhận biết: chia cả tử và mẫu cho cơ số lớn nhất (tính theo trị tuyệt đối).
4. **Dạng 1.4. Tổng cấp số nhân lùi vô hạn và ứng dụng thực tiễn hoặc hình học.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: tính tổng $S = u_1 + u_1 q + u_1 q^2 + \dots$ với $|q| < 1$, viết số thập phân vô hạn tuần hoàn như $0,(36) = \frac{36}{99} = \frac{4}{11}$ thành phân số, hoặc tổng chu vi, diện tích dãy hình vuông và tam giác lồng nhau vô hạn.
5. **Dạng 1.5. Giới hạn dãy cho bằng tổng $S_n$ (khử liên tiếp) hoặc dãy truy hồi, định lý kẹp.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: $\lim \left(\frac{1}{1\cdot 2} + \frac{1}{2\cdot 3} + \dots + \frac{1}{n(n+1)}\right)$ hoặc chứa $\sin n, \cos n$ trên tử cần dùng kẹp $-\frac{1}{n} \le \frac{\sin n}{n} \le \frac{1}{n}$.

### Dạng 2. Giới hạn của hàm số

1. **Dạng 2.1. Tính giới hạn bằng thay trực tiếp và khử dạng $\frac{0}{0}$ của hàm phân thức.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: thay $x_0$ vào tử và mẫu đều bằng $0$, phân tích nhân tử chứa $(x - x_0)$ bằng lược đồ Horner rồi rút gọn.
2. **Dạng 2.2. Khử dạng $\frac{0}{0}$ chứa căn bậc hai, căn bậc ba hoặc hỗn hợp căn.** Mức độ: `TH`, `VD`, `VDC`. Dấu hiệu nhận biết: $\lim_{x \to x_0} \frac{\sqrt{u(x)} - \sqrt[3]{v(x)}}{x - x_0}$, cần thêm bớt hằng số $c = \sqrt{u(x_0)} = \sqrt[3]{v(x_0)}$ rồi tách thành hai giới hạn nhân liên hợp riêng.
3. **Dạng 2.3. Giới hạn tại vô cực ($x \to +\infty$ và $x \to -\infty$) chứa căn bậc chẵn và trị tuyệt đối.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: $\lim_{x \to -\infty} \frac{\sqrt{ax^2 + bx + c}}{dx + e}$ hoặc $\lim_{x \to -\infty} (\sqrt{x^2 + 4x} + x)$, buộc phải rút $\sqrt{x^2} = |x| = -x$ khi $x \to -\infty$.
4. **Dạng 2.4. Giới hạn một phía ($x \to x_0^+, x \to x_0^-$) và giới hạn vô cực dạng $\frac{c}{0}$.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: mẫu tiến về $0$ còn tử tiến về hằng số $c \neq 0$, hoặc hàm chứa $|x - x_0|$ cần xét dấu khi $x > x_0$ và $x < x_0$.
5. **Dạng 2.5. Bài toán ngược tìm tham số $a, b$ để giới hạn hữu hạn tồn tại và bằng $L$.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: biết $\lim_{x \to 1} \frac{\sqrt{ax + b} - 2}{x - 1} = \frac{3}{4}$, suy ngược điều kiện cần tử bằng $0$ tại $x = 1$ để khử $\frac{0}{0}$, rồi giải tìm $a, b$.

### Dạng 3. Hàm số liên tục

1. **Dạng 3.1. Xét tính liên tục của hàm số phân nhánh tại một điểm $x_0$.** Mức độ: `TH`. Dấu hiệu nhận biết: hàm cho bởi 2 hoặc 3 nhánh ($x > x_0, x < x_0, x = x_0$), kiểm tra đủ ba giá trị $\lim_{x \to x_0^+} f(x)$, $\lim_{x \to x_0^-} f(x)$ và $f(x_0)$.
2. **Dạng 3.2. Tìm tham số $m$ (hoặc $a, b$) để hàm số liên tục tại $x_0$ hoặc trên $\mathbb{R}$.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: cho hàm phân nhánh chứa tham số, giải phương trình $\lim_{x \to x_0^+} f(x) = \lim_{x \to x_0^-} f(x) = f(x_0)$.
3. **Dạng 3.3. Chứng minh phương trình có nghiệm (hoặc ít nhất $k$ nghiệm) trên khoảng $(a; b)$.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: đa thức bậc cao hoặc phương trình chứa tham số $m$, chia đoạn $[a; b]$ thành các khoảng con và chọn điểm thử để triệt tiêu tham số $m$ tạo tích $f(x_i)\cdot f(x_{i+1}) < 0$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD/VDC).** Tính giới hạn sau và xác định điều kiện của $m$ để hàm số $f(x)$ liên tục tại $x = 1$:
$$f(x) = \begin{cases} \dfrac{\sqrt{3x + 1} - \sqrt[3]{5x + 3}}{x - 1} & \text{khi } x \neq 1 \\ m^2 - \dfrac{2}{3} & \text{khi } x = 1 \end{cases}$$

### Cách 1. Chuẩn tự luận bằng kỹ thuật thêm bớt hằng số và nhân liên hợp

Bước 1. Kiểm tra dạng vô định. Tại $x = 1$, ta có $\sqrt{3\cdot 1 + 1} = 2$ và $\sqrt[3]{5\cdot 1 + 3} = 2$, nên giới hạn khi $x \to 1$ có dạng $\frac{0}{0}$.

Bước 2. Thêm và bớt đúng giá trị chung $2$ trên tử để tách riêng hai loại căn khác bậc:
$$L = \lim_{x \to 1} \frac{(\sqrt{3x + 1} - 2) - (\sqrt[3]{5x + 3} - 2)}{x - 1} = \lim_{x \to 1}\frac{\sqrt{3x + 1} - 2}{x - 1} - \lim_{x \to 1}\frac{\sqrt[3]{5x + 3} - 2}{x - 1}.$$

Bước 3. Nhân liên hợp từng giới hạn con:
- Giới hạn thứ nhất (dùng $a - b = \frac{a^2 - b^2}{a + b}$):
  $$L_1 = \lim_{x \to 1}\frac{(3x + 1) - 4}{(x - 1)(\sqrt{3x + 1} + 2)} = \lim_{x \to 1}\frac{3}{\sqrt{3x + 1} + 2} = \frac{3}{2 + 2} = \frac{3}{4}.$$
- Giới hạn thứ hai (dùng $a - b = \frac{a^3 - b^3}{a^2 + ab + b^2}$):
  $$L_2 = \lim_{x \to 1}\frac{(5x + 3) - 8}{(x - 1)\left(\sqrt[3]{(5x + 3)^2} + 2\sqrt[3]{5x + 3} + 4\right)} = \lim_{x \to 1}\frac{5}{\sqrt[3]{(5x + 3)^2} + 2\sqrt[3]{5x + 3} + 4} = \frac{5}{4 + 4 + 4} = \frac{5}{12}.$$

Bước 4. Kết luận giới hạn và tính liên tục:
$$L = L_1 - L_2 = \frac{3}{4} - \frac{5}{12} = \frac{4}{12} = \frac{1}{3}.$$
Hàm số $f(x)$ liên tục tại $x = 1 \iff \lim_{x \to 1} f(x) = f(1) \iff m^2 - \frac{2}{3} = \frac{1}{3} \iff m^2 = 1 \iff m = \pm 1$.

### Cách 2. Kỹ thuật nhanh bằng định nghĩa đạo hàm tại điểm $x_0 = 1$ (sau khi học Chương 7 hoặc ôn thi THPT và ĐGNL)

Đặt $g(x) = \sqrt{3x + 1} - \sqrt[3]{5x + 3}$. Nhận thấy $g(1) = 2 - 2 = 0$, nên theo đúng bản chất giới hạn:
$$L = \lim_{x \to 1} \frac{g(x) - g(1)}{x - 1} = g'(1).$$

Tính nhanh đạo hàm của từng thành phần tại $x = 1$:
- Với $u(x) = \sqrt{3x + 1}$: $u'(x) = \frac{3}{2\sqrt{3x + 1}} \implies u'(1) = \frac{3}{4}$.
- Với $v(x) = (5x + 3)^{1/3}$: $v'(x) = \frac{5}{3\sqrt[3]{(5x + 3)^2}} \implies v'(1) = \frac{5}{12}$.

Suy ra tức thì $L = u'(1) - v'(1) = \frac{3}{4} - \frac{5}{12} = \frac{1}{3}$ trong $15$ giây mà không cần triển khai biểu thức liên hợp bậc ba cồng kềnh.

### Cách 3. Kiểm chứng số học bằng Casio fx-580VN X

Bước 1. Nhập biểu thức $\frac{\sqrt{3X + 1} - \sqrt[3]{5X + 3}}{X - 1}$ vào màn hình tính toán.

Bước 2. Kiểm tra giới hạn phải: nhấn `CALC`, nhập `1 + 10^(-6)`, nhấn `=`. Máy hiển thị `0.3333333...` (tức $\frac{1}{3}$).

Bước 3. Kiểm tra giới hạn trái: nhấn `CALC`, nhập `1 - 10^(-6)`, nhấn `=`. Máy cũng hiển thị `0.3333333...`, xác nhận giới hạn hai bên tồn tại và bằng nhau.

**Cảnh báo kỹ thuật Casio.** Tuyệt đối không nhập độ lệch quá nhỏ như `1 + 10^(-12)`. Do máy tính chỉ lưu khoảng 15 chữ số có nghĩa, phép trừ hai số rất gần $2$ sẽ bị mất chữ số có nghĩa (triệt tiêu số học) và cho kết quả sai lệch hoàn toàn. Mức an toàn cho dạng $\frac{0}{0}$ là $x_0 \pm 10^{-6}$ (và $10^{6}$ đến $10^{7}$ cho giới hạn vô cực).

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Thêm bớt và nhân liên hợp | Cách 2. Đạo hàm tại điểm (L'Hôpital) | Cách 3. Casio phím `CALC` |
| --- | --- | --- | --- |
| Khi nào dùng | Bắt buộc ở Học kỳ 1 lớp 11 (chưa học đạo hàm) và mọi bài tự luận chứng minh, bài có tham số $a, b$ trong căn. | Thi trắc nghiệm THPT và ĐGNL cần tốc độ cao cho giới hạn dạng $\frac{0}{0}$ có căn bậc ba, lượng giác, mũ hoặc lôgarit. | Kiểm chứng đáp số, kiểm tra dấu $+\infty$ hay $-\infty$ của giới hạn một phía dạng $\frac{c}{0}$. |
| Ưu điểm | Hợp chuẩn 100% chương trình Học kỳ 1 lớp 11, không cần công cụ ngoài SGK. | Siêu nhanh, xử lý gọn căn bậc cao và hàm hỗn hợp. | Xác minh ngay kết quả phân số, phát hiện tức thì sai dấu ở giới hạn $x \to -\infty$. |
| Giới hạn dễ sai | Chọn sai hằng số thêm bớt (khi căn bậc hai và bậc ba có giá trị khác $0$ cần trừ đúng giá trị tại $x_0$, nếu cả hai căn còn dính nhân tử $x$ thì phải thêm bớt hàm bậc nhất $ax + b$). | Không được dùng trong bài tự luận lớp 11 Học kỳ 1; dùng sai khi biểu thức không phải dạng $\frac{0}{0}$ hoặc $\frac{\infty}{\infty}$ sẽ ra đáp số sai hoàn toàn. | Sai số triệt tiêu khi chọn `10^(-12)` hoặc tràn số (`Math ERROR`) khi có lũy thừa lớn như $3^{1000}$. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy rút $x$ ra khỏi căn bậc chẵn khi $x \to -\infty$.**
   Ví dụ kinh điển: tính $\lim_{x \to -\infty} (\sqrt{x^2 + 4x} + x)$ hoặc $\lim_{x \to -\infty} \frac{\sqrt{4x^2 + 1}}{x - 1}$.
   Sai lầm phổ biến: viết $\sqrt{x^2 + 4x} = x\sqrt{1 + \frac{4}{x}}$ làm kết quả ra $+\infty$ hoặc $+2$.
   Bản chất đúng: với $x < 0$, $\sqrt{x^2} = |x| = -x$. Do đó $\lim_{x \to -\infty} \frac{\sqrt{4x^2 + 1}}{x - 1} = \lim_{x \to -\infty} \frac{-x\sqrt{4 + 1/x^2}}{x(1 - 1/x)} = -2$, và $\lim_{x \to -\infty} (\sqrt{x^2 + 4x} + x) = \lim_{x \to -\infty} \frac{4x}{-x\sqrt{1 + 4/x} - x} = -2$.

2. **Bẫy ngộ nhận "tồn tại giới hạn tại $x_0$ thì hàm số liên tục tại $x_0$".**
   Mệnh đề hay gặp: "Nếu $\lim_{x \to 2^-} f(x) = \lim_{x \to 2^+} f(x) = 5$ thì hàm số $f(x)$ liên tục tại $x = 2$."
   Bản chất đúng: Sai! Phải kiểm tra thêm hai điều kiện: $f(x)$ có xác định tại $x = 2$ hay không, và $f(2)$ có đúng bằng $5$ hay không (trường hợp gián đoạn bỏ được, đồ thị có lỗ thủng).

3. **Bẫy gộp tổng giới hạn khi các thành phần chưa hữu hạn (dạng $\infty - \infty$).**
   Mệnh đề hay gặp: tách $\lim (\sqrt{n^2 + 2n} - n) = \lim \sqrt{n^2 + 2n} - \lim n = (+\infty) - (+\infty) = 0$.
   Bản chất đúng: Sai hoàn toàn. Phép toán $\lim (u_n - v_n) = \lim u_n - \lim v_n$ chỉ đúng khi cả hai giới hạn đều **hữu hạn**. Kết quả đúng sau khi nhân liên hợp là $\lim \frac{2n}{\sqrt{n^2 + 2n} + n} = 1$.

4. **Bẫy công thức tổng cấp số nhân lùi vô hạn khi $|q| \ge 1$ hoặc nhầm số hạng đầu $u_1$.**
   Ví dụ: tính $S = 1 - \frac{1}{2} + \frac{1}{4} - \frac{1}{8} + \dots$. Nhiều học sinh thay $q = \frac{1}{2}$ thay vì $q = -\frac{1}{2}$, ra $S = 2$ thay vì $S = \frac{1}{1 - (-1/2)} = \frac{2}{3}$.

5. **Bẫy đọc đồ thị hàm liên tục trên đoạn $[a; b]$ so với khoảng $(a; b)$.**
   Mệnh đề hay gặp: cho đồ thị hàm $y = \frac{1}{x - 1}$, nói "Hàm số liên tục trên $\mathbb{R} \setminus \{1\}$ nên hàm số liên tục trên tập xác định, suy ra trên đoạn $[0; 2]$ phương trình $\frac{1}{x - 1} = 0$ có nghiệm vì $f(0)\cdot f(2) = (-1)\cdot 1 < 0$."
   Bản chất đúng: Sai vì $x = 1 \in [0; 2]$ là điểm gián đoạn, hàm số không liên tục trên đoạn $[0; 2]$ nên định lý giá trị trung gian không áp dụng được.

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy bỏ sót dấu âm ở giới hạn một phía dạng $\frac{c}{0}$.**
   Ví dụ $\lim_{x \to 2^-} \frac{x + 1}{x - 2}$: tử tiến về $3 > 0$, mẫu tiến về $0$ nhưng với $x < 2$ thì $x - 2 < 0$, nên kết quả là $-\infty$ chứ không phải $+\infty$.
2. **Bẫy bài toán ngược $\lim_{x \to 1} \frac{x^2 + ax + b}{x - 1} = 5$, hỏi $a + b$.**
   Học sinh lập phương trình $1 + a + b = 0$ (để tử bằng $0$) rồi quên lấy giá trị giới hạn sau rút gọn $\lim_{x \to 1} (x + 1 + a) = 2 + a = 5 \implies a = 3, b = -4$. Chú ý đề hỏi $a + b$ (ra ngay $-1$ chỉ từ bước 1!) hay hỏi $a - b$ (ra $7$) hay $a^2 + b^2$ (ra $25$).
3. **Bẫy tính tổng chuỗi dãy phân hình thiếu hoặc thừa số hạng đầu tiên.**
   Ví dụ bài toán hình vuông lồng nhau: hình vuông đầu tiên có cạnh $a$ (diện tích $S_1 = a^2$), hình vuông thứ hai nối trung điểm cạnh có diện tích $S_2 = \frac{1}{2}S_1$. Nếu đề hỏi tổng diện tích từ hình vuông thứ hai trở đi mà học sinh thay $u_1 = S_1$ sẽ sai gấp đôi đáp số.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Nguyên tắc "Phóng to vi mô trước ký hiệu $\lim$"

1. **Mở bài bằng bảng số co hẹp hai phía.** Trước khi viết ký hiệu $\lim_{x \to 1}$, trình bày bảng 6 giá trị $x = 0,9; 0,99; 0,999$ (từ trái) và $1,001; 1,01; 1,1$ (từ phải) tiến sát về $1$ để học sinh tận mắt thấy $f(x)$ hội tụ về $L$ dù tại $x = 1$ máy tính báo `ERROR`.
2. **Phân loại trực quan 3 kiểu gián đoạn.** Đặt 3 đồ thị nhỏ cạnh nhau ngay bài Hàm số liên tục:
   - Hình A: Gián đoạn lỗ thủng (removable, $\lim_{x \to x_0^-} = \lim_{x \to x_0^+} \neq f(x_0)$ hoặc $f(x_0)$ không tồn tại).
   - Hình B: Gián đoạn bước nhảy (jump, $\lim_{x \to x_0^-} \neq \lim_{x \to x_0^+}$).
   - Hình C: Gián đoạn vô cực (infinite, tiệm cận đứng $\lim_{x \to x_0} = \pm\infty$).
3. **Sơ đồ nhận diện và xử lý dạng vô định (Decision Card).**

| Dạng vô định | Dấu hiệu kiểm tra nhanh | Công cụ xử lý chuẩn lớp 11 |
| --- | --- | --- |
| $\frac{0}{0}$ (đa thức) | Thay $x_0$ ra $0/0$ | Chia đa thức / lược đồ Horner tách $(x - x_0)$ |
| $\frac{0}{0}$ (chứa căn) | Thay $x_0$ ra $0/0$, có $\sqrt{\cdot}$ hoặc $\sqrt[3]{\cdot}$ | Thêm bớt hằng số (hoặc bậc nhất) rồi nhân liên hợp |
| $\frac{\infty}{\infty}$ | $n \to +\infty$ hoặc $x \to \pm\infty$ | Chia tử mẫu cho bậc cao nhất (nhớ $\sqrt{x^2} = |x|$) |
| $\infty - \infty$ | Hiệu hai căn cùng bậc chính | Nhân liên hợp đưa về $\frac{\infty}{\infty}$ |
| $\frac{c}{0}$ ($c \neq 0$) | Tử khác $0$, mẫu tiến về $0$ | Không phải dạng vô định; xét dấu tử và dấu mẫu một phía ra $\pm\infty$ |

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `StemMarkdownRenderer` đã hỗ trợ tốt `\lim_{x \to x_0}`, `\infty`, `\sqrt[3]{...}`, phân số `\frac` và môi trường `\begin{cases}...\end{cases}` cho hàm số phân nhánh liên tục.
- `ComarkMarkdownRenderer` hỗ trợ bảng GFM (phù hợp cho bảng số hội tụ hai phía) và callout cảnh báo bẫy $\sqrt{x^2} = |x|$.

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- `math-2d` chỉ vẽ hàm liên tục từng nét một trên toàn miền `xDomain`, **không hỗ trợ hàm phân nhánh (piecewise functions)** với miền xác định riêng cho mỗi nhánh ($x < 1$, $x = 1$, $x > 1$).
- `math-2d` **không thể vẽ chấm tròn rỗng (hollow dot)** biểu diễn điểm không thuộc đồ thị / lỗ thủng và **chấm tròn đặc (filled dot)** biểu diễn giá trị $f(x_0)$ tách rời. Thiếu ký hiệu chấm rỗng và chấm đặc thì không thể dạy trực quan Hàm số liên tục!
- `math-2d` chưa hỗ trợ vẽ đường tiệm cận đứng và tiệm cận ngang nét đứt, cũng chưa có dải hội tụ $(L - \varepsilon; L + \varepsilon)$ cho giới hạn dãy số.
- Bộ LaTeX parser (`stem-math-tokens.ts`) thiếu `\xrightarrow{x \to 1}` (mũi tên có điều kiện trên/dưới), thiếu `\cancel{...}` (gạch chéo rút gọn nhân tử $(x - 1)$ trên tử và dưới mẫu cực kỳ trực quan khi giảng khử dạng $\frac{0}{0}$), và chưa xử lý mượt `\displaystyle` (hiện in nguyên chữ `displaystyle` nếu tác giả lỡ gõ).

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Nâng cấp `math-2d` hỗ trợ hàm phân nhánh, chấm đặc/chấm rỗng và tiệm cận nét đứt.**

````markdown
```math-2d
{
  "xDomain": [-3, 5],
  "yDomain": [-2, 6],
  "piecewise": [
    { "id": "left", "expression": "x + 1", "domain": [-3, 1], "rightEndpoint": "open" },
    { "id": "right", "expression": "x^2 + 2", "domain": [1, 5], "leftEndpoint": "open" }
  ],
  "points": [
    { "x": 1, "y": 2, "style": "open", "label": "lim trái = 2" },
    { "x": 1, "y": 3, "style": "open", "label": "lim phải = 3" },
    { "x": 1, "y": 2.5, "style": "filled", "label": "f(1) = 2,5" }
  ],
  "asymptotes": [
    { "axis": "x", "value": 1, "style": "dashed" }
  ],
  "vectors": []
}
```
````

2. **Khối mới `limit-zoom-table` (Bảng hội tụ tương tác hai phía).**
   Cho học sinh bấm nút "Tiến sát hơn 10 lần" ($h = 10^{-1} \to 10^{-2} \to 10^{-3} \to 10^{-4}$) để tự quan sát giá trị hai cột trái phải cùng tiến về $L = \frac{1}{3}$ và thấy tận mắt hiện tượng lỗi số học nếu phóng tới $10^{-12}$.

````markdown
```limit-zoom-table
{
  "expression": "(sqrt(3*x + 1) - cbrt(5*x + 3)) / (x - 1)",
  "targetX": 1,
  "deltas": [0.1, 0.01, 0.001, 0.0001],
  "sides": "both",
  "exactLimitLatex": "\\frac{1}{3}"
}
```
````

3. **Bổ sung lệnh LaTeX mới vào `StemMarkdownRenderer.tsx`.**
   Hỗ trợ `\cancel{...}` (vẽ nét gạch chéo màu nhạt để thể hiện bước triệt tiêu $(x - x_0)$), `\xrightarrow{...}`, và bỏ qua an toàn token `\displaystyle` thay vì in chữ thô.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Biến thể kiểm tra từng lỗ hổng kỹ thuật:**
  - Bộ 1 (Chống quên dấu âm vô cực): thay đổi bậc và dấu hệ số trong $\lim_{x \to -\infty} \frac{\sqrt{ax^2 + bx} + cx}{dx + e}$ (đổi $x \to +\infty$ sang $x \to -\infty$ làm `whatIfTwist`).
  - Bộ 2 (Chống nhân liên hợp sai bậc): đổi cặp căn $(\sqrt{ax+b}, \sqrt[3]{cx+d})$ sao cho tại $x_0$ cả hai căn nhận cùng giá trị nguyên đẹp $k \in \{2; 3\}$.
  - Bộ 3 (Chống quên kiểm tra hai phía): tạo hàm phân nhánh chứa $|x - x_0|$ trên tử và $(x - x_0)$ dưới mẫu để học sinh thấy $\lim^+$ và $\lim^-$ trái dấu nhau.
- **Chuỗi `checkpointSteps` chuẩn cho bài giới hạn $\frac{0}{0}$:**
  - Checkpoint 1: Nhận dạng đúng dạng vô định ($\frac{0}{0}$, $\frac{\infty}{\infty}$, hay $\frac{c}{0}$).
  - Checkpoint 2: Chọn hằng số thêm bớt $c$ (hoặc thừa số $n^k$ chia tử mẫu).
  - Checkpoint 3: Rút gọn nhân tử gây $0$ và thay $x_0$ để kết luận.

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Trực tiếp chỉ khoảng 0 đến 1 câu (giới hạn dãy hoặc cấp số nhân lùi vô hạn), nhưng là **điều kiện sống còn** để tìm đường tiệm cận đứng, ngang, xiên ở Toán 12 (chiếm 1 đến 2 câu Phần I và 1 ý Phần II). | 2% đến 4% trực tiếp; quyết định 10% đến 15% điểm giải tích lớp 12. |
| HSA (ĐHQG Hà Nội) | Rất hay hỏi tính giới hạn dạng $\frac{0}{0}$ chứa căn, tìm tham số $m$ để hàm liên tục tại $x_0$, và bài toán hình học lồng nhau dùng tổng cấp số nhân lùi vô hạn. | 6% đến 8% (mức TH đến VD). |
| V-ACT (ĐHQG TP.HCM) | Xuất hiện ở dạng câu tính nhanh giới hạn dãy phân thức, tổng CSN lùi vô hạn, hoặc đọc tính liên tục từ đồ thị. | 4% đến 6% (mức NB đến TH). |
| TSA (ĐH Bách khoa Hà Nội) | Hay ra câu hỏi Đúng/Sai kiểm tra hiểu sâu bản chất định lý giới hạn, phản ví dụ cho tính liên tục, và bài toán tìm tham số $a, b$ từ giới hạn hữu hạn. | 6% đến 8% (mức TH đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Mất kết nối giữa Chương 4 Lớp 11 và bài Đường tiệm cận Lớp 12.** Học sinh lớp 11 học $\lim_{x \to \pm\infty} f(x) = y_0$ và $\lim_{x \to x_0^\pm} f(x) = \pm\infty$ như bài tập tính số thuần túy, để rồi sang lớp 12 phải học lại từ đầu ý nghĩa hình học của chúng. Nên gắn một khối preview trực quan ngay cuối bài Giới hạn vô cực: "Khi $\lim_{x \to +\infty} f(x) = 2$, đồ thị ôm sát đường ngang $y = 2$ (tiệm cận ngang)".
- **Ngộ nhận "cứ thấy phân số là áp dụng L'Hôpital".** Nhiều học sinh tự học trước mẹo L'Hôpital trên mạng và đem đạo hàm cả những giới hạn không có dạng vô định (như $\lim_{x \to 1} \frac{x + 2}{x + 1} = \frac{3}{2}$, nếu đạo hàm bừa sẽ ra $1$). Cần một bài phản ví dụ cảnh báo rõ điều kiện bắt buộc $\frac{0}{0}$ hoặc $\frac{\infty}{\infty}$.

### UX và hiển thị di động

- **Biểu thức liên hợp bậc ba quá dài, tràn khung màn hình điện thoại.** Phân số dạng $\frac{5}{\sqrt[3]{(5x+3)^2} + 2\sqrt[3]{5x+3} + 4}$ có chiều rộng lớn, nếu đặt trong thẻ `inline-flex` hoặc một dòng dài nối nhiều dấu `=` liên tiếp sẽ buộc người dùng kéo ngang rất khó đọc. Nên quy ước trong Content Style của Ahademy: **mỗi bước biến đổi giới hạn có mẫu liên hợp bắt buộc xuống dòng riêng** và chỉ dùng một dấu `=` mỗi dòng.

### Kỹ thuật dữ liệu và chấm điểm

- **Hỗ trợ nhập `cbrt` (căn bậc ba) trong bộ tính biểu thức `math-2d`.** Hiện `tokenizeMathExpression` trong `StemMarkdownRenderer.tsx` chỉ có `sqrt`, chưa có `cbrt` và xử lý lũy thừa phân số của số âm `(-8)^(1/3)` trong JavaScript sẽ trả về `NaN` (`Math.pow(-8, 1/3)` là `NaN`!). Khi vẽ hàm căn bậc ba $y = \sqrt[3]{x}$ trên miền âm, trình vẽ đồ thị sẽ bị mất trắng nửa bên trái nếu không có hàm `cbrt` dùng `Math.cbrt(arg)`. Đây là lỗi kỹ thuật ẩn rất dễ bỏ sót.

### Liên môn và cầu nối kiến thức

- **Cầu nối sang Tin học và Vật lí.** Giới hạn dãy số là cơ sở phân tích độ phức tạp tiệm cận thuật toán ($O(n), O(\log n)$ khi $n \to +\infty$) trong Tin học, và giới hạn vận tốc trung bình $\lim_{\Delta t \to 0} \frac{\Delta s}{\Delta t}$ mở thẳng sang Chương 7 (Đạo hàm) và Động học Vật lí.
