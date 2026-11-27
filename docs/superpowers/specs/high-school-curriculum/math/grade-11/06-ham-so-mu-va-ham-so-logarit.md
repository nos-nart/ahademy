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

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu mới mở chương này và thấy dày đặc chữ $\log_a b$, số $e$ rồi hàng loạt phương trình có ẩn nằm trên số mũ, cảm giác hơi ngợp lúc đầu là chuyện rất tự nhiên. Tin vui là toàn bộ Chương 6 thực chất chỉ xoay quanh **một cặp phép toán ngược nhau** giống hệt như phép cộng và phép trừ mà em đã quá quen thuộc.

Hãy tưởng tượng một loài vi khuẩn cứ sau mỗi giờ lại tự nhân đôi số lượng:

- **Hàm số mũ $2^t$** trả lời câu hỏi xuôi: "Sau $t$ giờ, từ $1$ con ban đầu sẽ nở ra bao nhiêu con?" (biết thời gian, tìm số lượng).
- **Hàm số lôgarit $\log_2 N$** trả lời câu hỏi ngược: "Cần chờ bao nhiêu giờ để từ $1$ con ban đầu nở ra đúng $N$ con?" (biết số lượng, tìm thời gian).

Bởi vì là phép toán ngược hoàn toàn của phép nâng lên lũy thừa, lôgarit có một khả năng rất gọn: biến phép nhân thành phép cộng, biến phép chia thành phép trừ và đưa số mũ xuống thành phép nhân. Nhờ vậy, các nhà khảo cổ học chỉ cần đo lượng đồng vị phóng xạ Carbon-14 ($^{14}\text{C}$, chu kỳ bán rã $T = 5730$ năm) còn lại $35\%$ trong một mẫu gỗ hóa thạch theo quy luật $m(t) = m_0 \cdot 2^{-t/T}$, rồi giải ngay $2^{-t/5730} = 0{,}35 \Leftrightarrow t = -5730\log_2(0{,}35) \approx 8678{,}5$ năm. Một phép tính lôgarit đã biến đồng hồ nguyên tử thành thước đo lịch sử hàng nghìn năm.

Đi hết 5 thẻ dạng bài dưới đây, em sẽ thấy các công thức biến đổi, đồ thị hay bất phương trình mũ và lôgarit đều nối với nhau bằng một logic duy nhất rất dễ tự suy ra.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Đây là một trong những thay đổi lớn nhất của chương trình GDPT 2018: **toàn bộ chương Hàm số mũ và hàm số lôgarit được chuyển từ lớp 12 xuống Học kỳ 2 lớp 11**. Bài khảo sát Hàm số lũy thừa ($y = x^\alpha$) được lược bỏ khỏi nội dung bắt buộc, và ký hiệu lôgarit thập phân được thống nhất trên cả nước là **$\log x$** (thay cho $\lg x$ trước đây). Đạo hàm của hàm mũ và lôgarit sẽ học ở Chương 7 ngay sau đây.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 4 bài (Bài 18 đến Bài 21). Nhấn mạnh rất kỹ các thang đo pH, Richter, decibel ngay trong Bài 19 và Bài 21. | 4 bài (Bài 1 đến Bài 4). Dẫn dắt lũy thừa số mũ thực bằng giới hạn dãy số hữu tỷ rất trực quan. | 4 bài (Bài 1 đến Bài 4). Chú trọng nhận dạng đồ thị $y = a^x, y = \log_a x$ và tính đối xứng qua đường $y = x$. |
| Ký hiệu lôgarit cơ số 10 | Ghi $\log x$ (có chú thích thêm một số tài liệu cũ dùng $\lg x$). | Ghi thống nhất $\log x$. | Ghi thống nhất $\log x$ và $\ln x$, gắn chặt với phím bấm máy tính cầm tay. |
| Trọng tâm giải bài | Tập trung 4 hướng: cơ bản, cùng cơ số, lôgarit hóa và đặt ẩn phụ bậc hai. | Lồng bài toán tìm thời gian $t$ từ lãi kép và phóng xạ ngay trong bài Bất phương trình. | Khai thác mạnh bất phương trình có cơ số $0 < a < 1$ để rèn thói quen đổi chiều. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng bài dưới đây, em hãy đọc phần gốc vấn đề để thấy vì sao công thức lại xuất hiện như vậy, rồi thử tự nhẩm trước khi mở phần hướng dẫn ở từng ví dụ.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Biến đổi lũy thừa và lôgarit" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học thuộc 15 công thức rời rạc. Hãy nhớ đúng bản chất: **$\log_a M$ là số mũ mà em phải đội lên đầu cơ số $a$ để thu được $M$** (tức là $a^{\log_a M} = M$ với $a > 0, a \neq 1, M > 0$).

Khi $M = a^x$ và $N = a^y$, phép nhân $MN = a^{x+y}$ cho thấy số mũ của tích chính là tổng hai số mũ:
$$\log_a(MN) = \log_a M + \log_a N.$$
Tương tự, chia hai số ứng với trừ số mũ ($\log_a \frac{M}{N} = \log_a M - \log_a N$), nâng lũy thừa $M^k = a^{kx}$ ứng với nhân số mũ ($\log_a(M^k) = k\log_a M$), và công thức đổi cơ số $\log_b M = \frac{\log_a M}{\log_a b}$ thực chất chỉ là phép quy đổi "đơn vị đo số mũ" từ cơ số $b$ sang cơ số $a$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Với $a > 0$, hãy viết biểu thức $P = \sqrt{a\sqrt[3]{a}}$ dưới dạng lũy thừa với số mũ hữu tỷ và tính giá trị $Q = \log_2(8\sqrt{2})$.

**Cùng nghĩ trước khi làm.** Em hãy bóc các lớp căn từ trong ra ngoài bằng quy tắc $\sqrt[n]{a^m} = a^{\frac{m}{n}}$.

:::step-walkthrough
::step{number="1" title="Chuyển từng lớp căn thành lũy thừa số mũ hữu tỷ"}
Trong biểu thức $P$, căn trong cùng là $\sqrt[3]{a} = a^{\frac{1}{3}}$. Nhân với $a = a^1$ ở phía trước, ta có:
$$a\sqrt[3]{a} = a^1 \cdot a^{\frac{1}{3}} = a^{1 + \frac{1}{3}} = a^{\frac{4}{3}}.$$
::
::step{number="2" title="Lấy căn bậc hai lớp ngoài cùng và tính Q"}
Lấy căn bậc hai lớp ngoài: $P = \left(a^{\frac{4}{3}}\right)^{\frac{1}{2}} = a^{\frac{4}{3} \cdot \frac{1}{2}} = a^{\frac{2}{3}}$.
Với $Q$, đưa $8\sqrt{2}$ về cùng cơ số $2$: $8\sqrt{2} = 2^3 \cdot 2^{\frac{1}{2}} = 2^{\frac{7}{2}}$. Suy ra $Q = \log_2\left(2^{\frac{7}{2}}\right) = \frac{7}{2}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Đặt $a = \log_2 3$ và $b = \log_3 5$. Hãy biểu diễn $\log_{30} 135$ theo $a$ và $b$.

:::step-walkthrough
::step{number="1" title="Chọn một cơ số chung để quy đổi"}
Trong hai giả thiết đều có mặt số $3$ (hoặc chuyển cả về cơ số $2$). Chọn cơ số $2$ làm cầu nối:
- $\log_2 3 = a$.
- $\log_2 5 = \log_2 3 \cdot \log_3 5 = ab$.
::
::step{number="2" title="Phân tích 30 và 135 ra thừa số nguyên tố rồi tách tổng"}
Ta có $135 = 27 \cdot 5 = 3^3 \cdot 5$ và $30 = 2 \cdot 3 \cdot 5$. Đổi $\log_{30} 135$ sang cơ số $2$:
$$\log_{30} 135 = \frac{\log_2(3^3 \cdot 5)}{\log_2(2 \cdot 3 \cdot 5)} = \frac{3\log_2 3 + \log_2 5}{\log_2 2 + \log_2 3 + \log_2 5} = \frac{3a + ab}{1 + a + ab}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao log_2(x^2) không phải lúc nào cũng bằng 2 log_2 x?"}
Với $x = -4$, vế trái $\log_2((-4)^2) = \log_2 16 = 4$ hoàn toàn có nghĩa, nhưng vế phải $2\log_2(-4)$ lại vô nghĩa vì số $-4$ âm không thể nhận được từ lũy thừa của $2$. Công thức đúng với mọi $x \neq 0$ là $\log_2(x^2) = 2\log_2 |x|$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hai số thực dương $a, b$ thỏa mãn $a^2 + 4b^2 = 12ab$. Tính giá trị biểu thức:
$$T = \log_2(a + 2b) - \frac{1}{2}(\log_2 a + \log_2 b).$$

:::method-compare
::method-tab{title="Góc nhìn 1: Tạo bình phương đúng để đưa về tích"}
Mục tiêu là làm xuất hiện $a + 2b$ từ giả thiết $a^2 + 4b^2 = 12ab$. Cộng thêm $4ab$ vào hai vế để bên trái thành hằng đẳng thức:
$$a^2 + 4ab + 4b^2 = 16ab \Leftrightarrow (a + 2b)^2 = 16ab.$$
Vì $a, b > 0$, lấy lôgarit cơ số $2$ cả hai vế:
$$\log_2(a + 2b)^2 = \log_2(16ab) \Leftrightarrow 2\log_2(a + 2b) = \log_2 16 + \log_2 a + \log_2 b.$$
Chia hai vế cho $2$:
$$\log_2(a + 2b) = 2 + \frac{1}{2}(\log_2 a + \log_2 b) \implies T = 2.$$
::
::method-tab{title="Góc nhìn 2: Thử bất biến theo tỉ lệ (kiểm tra cực nhanh)"}
Nhận xét nhanh: biểu thức $a^2 + 4b^2 = 12ab$ là đẳng thức đồng bậc, nghĩa là nếu nhân cả $a$ và $b$ lên $k$ lần thì đẳng thức vẫn đúng, và $T$ không đổi.
Chia hai vế giả thiết cho $b^2$ và đặt $t = \frac{a}{b} > 0$:
$$t^2 - 12t + 4 = 0 \implies t = 6 + 4\sqrt{2}.$$
Hoặc viết $T = \log_2\frac{a + 2b}{\sqrt{ab}} = \log_2\sqrt{\frac{(a+2b)^2}{ab}} = \log_2\sqrt{\frac{a^2 + 4b^2 + 4ab}{ab}} = \log_2\sqrt{12 + 4} = \log_2 4 = 2$.
Gộp thành một lôgarit duy nhất giúp thấy ngay đáp số $2$ chỉ trong hai dòng!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tập xác định và đồ thị hàm mũ, lôgarit" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vì $y = a^x$ và $y = \log_a x$ là hai phép toán ngược nhau, mọi tính chất của hàm này đều lật gương qua đường $y = x$ để thành tính chất của hàm kia:
- Hàm mũ $y = a^x$ nhận mọi số thực $x \in \mathbb{R}$ làm đầu vào, nhưng đầu ra luôn dương ($y > 0$) và bám sát tiệm cận ngang $y = 0$.
- Hàm lôgarit $y = \log_a x$ chỉ nhận đầu vào dương ($x > 0$), nên có tiệm cận đứng $x = 0$, nhưng đầu ra phủ hết $\mathbb{R}$.
- Khi so sánh cơ số trên đồ thị, đừng đoán theo cảm giác "nằm trên là lớn hơn". Với hàm mũ $y = a^x$, kẻ đường thẳng đứng **$x = 1$**, tung độ giao điểm chính là $a^1 = a$. Với hàm lôgarit $y = \log_a x$, kẻ đường nằm ngang **$y = 1$**, hoành độ giao điểm chính là $x = a$ (vì $\log_a a = 1$). Đọc trực tiếp thứ tự giao điểm là không bao giờ nhầm.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm tập xác định của hàm số $y = \log_3(x^2 - 4x + 3)$.

:::step-walkthrough
::step{number="1" title="Đặt điều kiện biểu thức dưới dấu lôgarit phải dương"}
Cơ số $3$ đã thỏa mãn $3 > 0, 3 \neq 1$. Hàm số xác định khi và chỉ khi:
$$x^2 - 4x + 3 > 0.$$
::
::step{number="2" title="Giải bất phương trình bậc hai và kết luận"}
Tam thức $x^2 - 4x + 3$ có hai nghiệm $x = 1$ và $x = 3$, hệ số $a = 1 > 0$ nên dương ở ngoài khoảng hai nghiệm: $x < 1$ hoặc $x > 3$.
Vậy tập xác định là $D = (-\infty; 1) \cup (3; +\infty)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tập xác định của hàm số $y = (x - 1)^{\frac{1}{3}} + \log_x(5 - x)$.

:::step-walkthrough
::step{number="1" title="Nhận diện đủ hai quy tắc điều kiện"}
Theo quy ước SGK GDPT 2018, lũy thừa với số mũ không nguyên $\alpha = \frac{1}{3}$ đòi hỏi cơ số phải dương hẳn: $x - 1 > 0$.
Đồng thời biểu thức $\log_x(5 - x)$ có biến nằm ở cả cơ số lẫn biểu thức bên trong, nên cần $5 - x > 0$, $x > 0$ và $x \neq 1$.
::
::step{number="2" title="Giao các điều kiện trên trục số"}
Từ $x - 1 > 0 \Leftrightarrow x > 1$ (đã tự động đảm bảo $x > 0$ và $x \neq 1$), kết hợp với $5 - x > 0 \Leftrightarrow x < 5$.
Ta thu được tập xác định $D = (1; 5)$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phân biệt tập xác định của (x - 1)^(-2) và (x - 1)^(1/3)"}
Số mũ $-2$ là số nguyên âm nên chỉ cần cơ số khác $0$, tức $D = \mathbb{R} \setminus \{1\}$. Số mũ $\frac{1}{3}$ (hay $\pi, \sqrt{2}$) không phải số nguyên nên theo quy ước lũy thừa số mũ thực, cơ số phải lớn hơn $0$, tức $D = (1; +\infty)$ (chú ý $(x - 1)^{\frac{1}{3}}$ khác tập xác định với căn bậc ba $\sqrt[3]{x - 1}$ vốn xác định trên toàn $\mathbb{R}$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để hàm số $y = \ln(x^2 - 2mx + 4)$ xác định với mọi $x \in \mathbb{R}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng dấu tam thức bậc hai"}
Hàm số xác định trên $\mathbb{R}$ khi và chỉ khi $f(x) = x^2 - 2mx + 4 > 0$ với mọi $x \in \mathbb{R}$.
Vì hệ số $a = 1 > 0$, tam thức luôn dương trên $\mathbb{R}$ khi nó vô nghiệm, tức là:
$$\Delta' = (-m)^2 - 1\cdot 4 < 0 \Leftrightarrow m^2 - 4 < 0 \Leftrightarrow -2 < m < 2.$$
::
::method-tab{title="Góc nhìn 2: Hình dung đỉnh parabol dịch chuyển"}
Viết $x^2 - 2mx + 4 = (x - m)^2 + (4 - m^2)$.
Đỉnh parabol hướng bề lõm lên trên nằm ở tung độ nhỏ nhất là $y_{\min} = 4 - m^2$.
Để cả parabol nằm lơ lửng phía trên trục hoành không chạm $y = 0$, chỉ cần điểm thấp nhất của nó dương:
$$4 - m^2 > 0 \Leftrightarrow -2 < m < 2.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Phương trình mũ và phương trình lôgarit" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mọi phương trình mũ hay lôgarit đều nhằm mục tiêu gỡ bỏ "lớp vỏ mũ hoặc lôgarit" để đưa về phương trình đại số. Em chỉ cần đi theo 3 nhịp tư duy tự nhiên:
1. Nếu đưa được về **cùng một cơ số** ($a^{f(x)} = a^{g(x)}$ hoặc $\log_a f(x) = \log_a g(x)$), tính đơn điệu cho phép cân bằng ngay hai vế (nhưng với lôgarit phải giữ chặt điều kiện dương).
2. Nếu thấy một cụm $a^x$ hay $\log_a x$ **lặp lại theo bậc hai**, đặt ẩn phụ $t = a^x > 0$ (hoặc $t = \log_a x \in \mathbb{R}$).
3. Nếu **khác cơ số hoàn toàn** hoặc trộn lẫn đa thức với lôgarit, hãy thử lấy lôgarit hai vế hoặc ghép về một hàm số đơn điệu $f(u) = f(v)$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giải hai phương trình sau:
1. $\log_2(2x - 1) = 3$.
2. $3^{x^2 - 3x} = 9$.

:::step-walkthrough
::step{number="1" title="Giải phương trình lôgarit bằng định nghĩa"}
Điều kiện: $2x - 1 > 0 \Leftrightarrow x > \frac{1}{2}$.
Theo định nghĩa lôgarit: $2x - 1 = 2^3 = 8 \Leftrightarrow 2x = 9 \Leftrightarrow x = \frac{9}{2}$ (thỏa mãn điều kiện).
::
::step{number="2" title="Giải phương trình mũ bằng cách đưa về cùng cơ số"}
Viết $9 = 3^2$, phương trình trở thành $3^{x^2 - 3x} = 3^2 \Leftrightarrow x^2 - 3x = 2 \Leftrightarrow x^2 - 3x - 2 = 0$.
Giải phương trình bậc hai được hai nghiệm $x = \frac{3 \pm \sqrt{17}}{2}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tổng các nghiệm thực của phương trình $4^x - 6\cdot 2^x + 8 = 0$.

:::step-walkthrough
::step{number="1" title="Đặt ẩn phụ đưa về phương trình bậc hai"}
Đặt $t = 2^x$ ($t > 0$). Khi đó $4^x = (2^2)^x = (2^x)^2 = t^2$, phương trình thành:
$$t^2 - 6t + 8 = 0 \Leftrightarrow (t - 2)(t - 4) = 0 \Leftrightarrow t = 2 \text{ hoặc } t = 4 \text{ (đều thỏa mãn } t > 0\text{)}.$$
::
::step{number="2" title="Trả lại biến x và tính tổng các nghiệm"}
- Với $2^x = 2 \Rightarrow x_1 = 1$.
- Với $2^x = 4 \Rightarrow x_2 = 2$.
Tổng các nghiệm là $x_1 + x_2 = 3$. Chú ý một liên hệ rất đẹp: theo Vi-ét thì $t_1 t_2 = 8$, mà $t_1 t_2 = 2^{x_1} \cdot 2^{x_2} = 2^{x_1 + x_2}$, nên chỉ cần lấy $\log_2(t_1 t_2) = \log_2 8 = 3$ là ra ngay $x_1 + x_2$ mà không cần tìm lẻ từng nghiệm!
::
:::

::spoiler{title="Tự kiểm tra nhanh: Gặp phương trình (2 + sqrt(3))^x + (2 - sqrt(3))^x = 4 thì đặt ẩn thế nào?"}
Nhận thấy $(2 + \sqrt{3})(2 - \sqrt{3}) = 4 - 3 = 1$, nên hai cơ số là nghịch đảo của nhau. Đặt $t = (2 + \sqrt{3})^x > 0$ thì $(2 - \sqrt{3})^x = \frac{1}{t}$, phương trình thành $t + \frac{1}{t} = 4 \Leftrightarrow t^2 - 4t + 1 = 0$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Giải phương trình $\log_3(x + 2) - \log_3(2x + 1) = x - 1$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đưa về hàm đặc trưng cùng dáng f(u) = f(v)"}
Điều kiện xác định: $x + 2 > 0$ và $2x + 1 > 0$, tức là $x > -\frac{1}{2}$.
Viết lại phương trình bằng cách gom các biểu thức chứa $(x + 2)$ sang trái và $(2x + 1)$ sang phải:
$$\log_3(x + 2) - \log_3(2x + 1) = (2x + 1) - (x + 2)$$
$$\Leftrightarrow \log_3(x + 2) + (x + 2) = \log_3(2x + 1) + (2x + 1).$$
Xét hàm số $f(t) = \log_3 t + t$ trên $(0; +\infty)$. Khi $t$ tăng, cả $\log_3 t$ và $t$ đều tăng nên $f(t)$ đồng biến ngặt trên $(0; +\infty)$.
Do đó $f(x + 2) = f(2x + 1) \Leftrightarrow x + 2 = 2x + 1 \Leftrightarrow x = 1$ (thỏa mãn $x > -\frac{1}{2}$).
::
::method-tab{title="Góc nhìn 2: Đánh giá tính đơn điệu ngược chiều hai vế"}
Trên miền $x > -\frac{1}{2}$, gộp vế trái thành $\log_3\left(\frac{x + 2}{2x + 1}\right)$ với $g(x) = \frac{x + 2}{2x + 1} = \frac{1}{2} + \frac{3}{2(2x + 1)}$.
Khi $x$ tăng trên $\left(-\frac{1}{2}; +\infty\right)$, $2x + 1$ tăng nên $g(x)$ giảm dần, kéo theo vế trái $\log_3 g(x)$ **nghịch biến**.
Trong khi đó, vế phải $x - 1$ là hàm bậc nhất **đồng biến**. Một hàm đi xuống và một hàm đi lên chỉ có thể cắt nhau tại nhiều nhất $1$ điểm. Kiểm tra nhanh $x = 1$ thấy $\log_3 3 - \log_3 3 = 0 = 1 - 1$, khẳng định $x = 1$ là nghiệm duy nhất.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Bất phương trình mũ, lôgarit và đếm nghiệm nguyên" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi giải bất phương trình mũ hay lôgarit, bước quyết định toàn bộ kết quả nằm ở câu hỏi: **Cơ số $a$ đang lớn hơn $1$ hay nằm trong $(0; 1)$?**
- Nếu $a > 1$, hàm số đi lên (đồng biến): bỏ mũ hay bỏ $\log$ thì **giữ nguyên chiều** bất đẳng thức.
- Nếu $0 < a < 1$, hàm số đi xuống (nghịch biến): bỏ mũ hay bỏ $\log$ thì **đảo ngược chiều** bất đẳng thức.
Và riêng với bất phương trình lôgarit, đừng bao giờ quên **chặn dương biểu thức bên trong $\log$**, nếu không miền nghiệm sẽ tràn sang vùng vô nghĩa.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giải bất phương trình $\log_{0{,}5}(2x - 1) > -2$.

:::step-walkthrough
::step{number="1" title="Khóa điều kiện xác định và kiểm tra cơ số"}
Điều kiện xác định: $2x - 1 > 0 \Leftrightarrow x > \frac{1}{2}$.
Vì cơ số $a = 0{,}5$ thỏa mãn $0 < 0{,}5 < 1$, khi bỏ $\log_{0{,}5}$ ta **phải đảo chiều** từ $>$ thành $<$.
::
::step{number="2" title="Biến đổi và giao với điều kiện"}
$$\log_{0{,}5}(2x - 1) > -2 \Leftrightarrow 2x - 1 < (0{,}5)^{-2} = 4 \Leftrightarrow 2x < 5 \Leftrightarrow x < \frac{5}{2}.$$
Kết hợp với $x > \frac{1}{2}$, tập nghiệm của bất phương trình là $S = \left(\frac{1}{2}; \frac{5}{2}\right)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Có bao nhiêu giá trị nguyên của $x$ thỏa mãn bất phương trình $\log_2(x^2 - 3x) \le 2$?

:::step-walkthrough
::step{number="1" title="Viết đủ điều kiện xác định và giữ chiều vì cơ số 2 > 1"}
Bất phương trình tương đương với hệ hai điều kiện:
$$\begin{cases} x^2 - 3x > 0 \\ x^2 - 3x \le 2^2 = 4 \end{cases} \Leftrightarrow \begin{cases} x < 0 \text{ hoặc } x > 3 \\ x^2 - 3x - 4 \le 0 \end{cases}$$
::
::step{number="2" title="Giải từng bất phương trình bậc hai và đếm số nguyên"}
Từ $x^2 - 3x - 4 \le 0$ ta có $-1 \le x \le 4$.
Giao với $x < 0$ hoặc $x > 3$, tập nghiệm là $S = [-1; 0) \cup (3; 4]$.
Các số nguyên nằm trong $S$ là $x \in \{-1; 4\}$. Vậy có $2$ giá trị nguyên thỏa mãn.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Có bao nhiêu giá trị nguyên của $x$ thỏa mãn bất phương trình:
$$\left(4^x - 5\cdot 2^{x+1} + 16\right)\sqrt{2 - \log_3 x} \le 0?$$

:::method-compare
::method-tab{title="Góc nhìn 1: Tách riêng nghiệm biên của căn thức"}
Điều kiện xác định:
$$\begin{cases} x > 0 \\ 2 - \log_3 x \ge 0 \end{cases} \Leftrightarrow 0 < x \le 9.$$
Đặt $t = 2^x > 0$, thừa số đầu thành $t^2 - 10t + 16 = (t - 2)(t - 8)$.
Vì $\sqrt{2 - \log_3 x} \ge 0$ trên $(0; 9]$, bất phương trình xảy ra trong hai trường hợp:
- **Trường hợp 1:** $\sqrt{2 - \log_3 x} = 0 \Leftrightarrow x = 9$. Thay vào bất phương trình được $0 \le 0$ (nhận $x = 9$).
- **Trường hợp 2:** $0 < x < 9$ và $(t - 2)(t - 8) \le 0 \Leftrightarrow 2 \le 2^x \le 8 \Leftrightarrow 1 \le x \le 3$ (thỏa mãn $0 < x < 9$).
Hợp hai trường hợp được $S = [1; 3] \cup \{9\}$. Các giá trị nguyên là $\{1; 2; 3; 9\}$, có $4$ số nguyên.
::
::method-tab{title="Góc nhìn 2: Trục xét dấu trên miền xác định"}
Khóa miền xác định $D = (0; 9]$ lên trục số.
Liệt kê toàn bộ nghiệm của từng thừa số nằm trong $D$:
- $4^x - 10\cdot 2^x + 16 = 0 \Leftrightarrow x \in \{1; 3\}$.
- $\sqrt{2 - \log_3 x} = 0 \Leftrightarrow x = 9$.
Xét dấu vế trái trên các khoảng $(0; 1)$, $(1; 3)$, $(3; 9)$:
- Trên $(3; 9)$ (thử $x = 4$): thừa số mũ dương, căn dương $\Rightarrow$ tích dương ($+$).
- Qua $x = 3$ và $x = 1$ (nghiệm đơn): đổi dấu lần lượt thành ($-$) trên $(1; 3)$ và ($+$) trên $(0; 1)$.
- Vì có dấu bằng $\le 0$, giữ lại cả $3$ điểm $1, 3, 9$ (đặc biệt $x = 9$ là điểm biên làm tích bằng $0$).
Vậy $S = [1; 3] \cup \{9\}$, đếm được $4$ số nguyên.
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng 4 nghiệm nguyên bằng bảng TABLE trong 25 giây"}
1. Nhấn `MENU 8` (`TABLE`), nhập `f(X) = (4^X - 5*2^(X+1) + 16)*sqrt(2 - log_3(X))`.
2. Chọn `Start = 1`, `End = 11`, `Step = 1`.
3. Đọc bảng: tại $X = 1, 2, 3$ cho kết quả $\le 0$ (nhận); $X = 4$ đến $8$ cho kết quả dương (loại); $X = 9$ cho $f(9) = 0$ (nhận ngay nghiệm biên dễ bỏ sót); $X = 10, 11$ báo `ERROR` (xác nhận ĐKXĐ dừng tại $9$).
::

::::

::::problem-type-tab{title="Dạng 5: Mô hình lãi kép, pH, phóng xạ và thực tế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi một đại lượng tăng hoặc giảm theo **tỉ lệ phần trăm cố định** sau mỗi bước thời gian, phép nhân lặp đi lặp lại tự nhiên tạo ra hàm mũ $P(t) = P_0(1+r)^t$ (nếu cộng dồn theo kỳ) hoặc $P(t) = P_0 e^{rt}$ (nếu biến đổi liên tục). Muốn tìm thời gian $t$ đang nằm trên số mũ, em chỉ việc cô lập lũy thừa rồi lấy lôgarit hai vế.

Ngược lại, với các thang đo như độ axit $\text{pH} = -\log[\text{H}^+]$, độ mạnh động đất Richter $M = \log\frac{A}{A_0}$ hay độ to âm thanh $L = 10\log\frac{I}{I_0}$, lôgarit đóng vai trò "nén" những đại lượng chênh lệch hàng triệu lần về một dãy số đẹp từ $0$ đến $14$ hoặc $0$ đến $120$. Mỗi khi giá trị $\log_{10}$ chênh nhau $\Delta$ đơn vị, đại lượng thực tế gấp nhau $10^\Delta$ lần.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Biết công thức tính độ axit là $\text{pH} = -\log[\text{H}^+]$. Dung dịch A có $\text{pH} = 3$ và dung dịch B có $\text{pH} = 5$. Hỏi nồng độ ion $[\text{H}^+]$ của dung dịch A gấp bao nhiêu lần dung dịch B?

:::step-walkthrough
::step{number="1" title="Giải ngược nồng độ từ công thức lôgarit"}
- Dung dịch A: $-\log[\text{H}^+]_A = 3 \Leftrightarrow \log[\text{H}^+]_A = -3 \Leftrightarrow [\text{H}^+]_A = 10^{-3}$.
- Dung dịch B: $-\log[\text{H}^+]_B = 5 \Leftrightarrow \log[\text{H}^+]_B = -5 \Leftrightarrow [\text{H}^+]_B = 10^{-5}$.
::
::step{number="2" title="Lập tỉ số hai lũy thừa cùng cơ số 10"}
$$\frac{[\text{H}^+]_A}{[\text{H}^+]_B} = \frac{10^{-3}}{10^{-5}} = 10^{-3 - (-5)} = 10^2 = 100 \text{ (lần)}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một người gửi tiết kiệm $100$ triệu đồng vào ngân hàng theo thể thức lãi kép định kỳ hằng năm với lãi suất $6{,}5\%/\text{năm}$ và không rút lãi ra. Hỏi sau ít nhất bao nhiêu năm nguyên, tổng số tiền nhận được vượt quá $150$ triệu đồng?

:::step-walkthrough
::step{number="1" title="Lập bất phương trình từ công thức lãi kép"}
Sau $n$ năm nguyên ($n \in \mathbb{N}^*$), số tiền cả gốc lẫn lãi là $A(n) = 100(1 + 0{,}065)^n = 100 \cdot 1{,}065^n$ (triệu đồng).
Đề bài yêu cầu:
$$100 \cdot 1{,}065^n > 150 \Leftrightarrow 1{,}065^n > 1{,}5.$$
::
::step{number="2" title="Lấy lôgarit hai vế và chú ý quy tắc làm tròn lên"}
Vì cơ số $1{,}065 > 1$, lấy lôgarit cơ số $1{,}065$ giữ nguyên chiều:
$$n > \log_{1{,}065}(1{,}5) \approx 6{,}44.$$
Vì lãi chỉ nhập gốc vào cuối mỗi năm nguyên, nên hết năm thứ $6$ số tiền vẫn chưa đủ $150$ triệu đồng. Phải đợi ít nhất **$7$ năm** số tiền mới vượt quá $150$ triệu đồng.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Theo định luật làm nguội Newton, nhiệt độ $T(t)$ (đơn vị $^\circ\text{C}$) của một vật đặt trong môi trường có nhiệt độ không đổi $T_m$ tuân theo công thức $T(t) = T_m + (T_0 - T_m)e^{-kt}$ ($k > 0$ là hằng số, $t$ tính bằng phút). Một cốc cà phê nóng ở nhiệt độ $90^\circ\text{C}$ được đặt trong phòng điều hòa $25^\circ\text{C}$. Sau $5$ phút, nhiệt độ cốc cà phê giảm xuống còn $70^\circ\text{C}$. Hỏi sau bao nhiêu phút kể từ lúc đặt vào phòng thì nhiệt độ cốc cà phê giảm xuống còn $50^\circ\text{C}$ (làm tròn kết quả đến hàng phần mười)?

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm hằng số tốc độ k trước rồi tính t"}
Thay $T_0 = 90$ và $T_m = 25$ vào công thức:
$$T(t) = 25 + 65e^{-kt}.$$
Tại $t = 5$, $T(5) = 70$:
$$25 + 65e^{-5k} = 70 \Leftrightarrow e^{-5k} = \frac{45}{65} = \frac{9}{13} \Leftrightarrow -5k = \ln\frac{9}{13} \Leftrightarrow k = -\frac{1}{5}\ln\frac{9}{13}.$$
Tại thời điểm cần tìm $T(t) = 50$:
$$25 + 65e^{-kt} = 50 \Leftrightarrow e^{-kt} = \frac{25}{65} = \frac{5}{13} \Leftrightarrow -kt = \ln\frac{5}{13}.$$
Thay $k$ vào ta được:
$$t = \frac{\ln\frac{5}{13}}{-k} = 5 \cdot \frac{\ln\frac{5}{13}}{\ln\frac{9}{13}} \approx 13{,}0 \text{ phút}.$$
::
::method-tab{title="Góc nhìn 2: Dùng tỉ lệ lũy thừa trực tiếp theo mốc 5 phút"}
Đặt đại lượng đo độ chênh nhiệt độ với phòng là $\Delta T(t) = T(t) - 25 = 65e^{-kt}$.
Mỗi chu kỳ $5$ phút, độ chênh nhiệt độ lại nhân với cùng một hệ số suy giảm $q = e^{-5k} = \frac{70 - 25}{90 - 25} = \frac{45}{65} = \frac{9}{13}$.
Vì vậy sau $t$ phút (tức $\frac{t}{5}$ chu kỳ 5 phút), độ chênh nhiệt độ là:
$$\Delta T(t) = 65 \cdot \left(\frac{9}{13}\right)^{\frac{t}{5}}.$$
Để nhiệt độ đạt $50^\circ\text{C}$, độ chênh cần bằng $50 - 25 = 25^\circ\text{C}$, tức là:
$$\left(\frac{9}{13}\right)^{\frac{t}{5}} = \frac{25}{65} = \frac{5}{13} \Leftrightarrow \frac{t}{5} = \log_{\frac{9}{13}}\left(\frac{5}{13}\right) \Leftrightarrow t = 5\log_{\frac{9}{13}}\left(\frac{5}{13}\right) \approx 13{,}0 \text{ phút}.$$
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Hầu hết lỗi mất điểm ở Chương 6 không đến từ việc tính toán quá dài, mà đến từ bốn phản xạ vội vàng dưới đây. Em chỉ cần dừng lại 3 giây kiểm tra trước khi chốt đáp án là tránh được hết.

::trap-alert{title="Vướng 1: Quên đảo chiều bất đẳng thức khi cơ số nhỏ hơn 1"}
Khi giải $\log_{0{,}5}(2x - 1) > -2$, nhiều bạn quen tay giữ nguyên dấu lớn thành $2x - 1 > (0{,}5)^{-2} = 4$ rồi ra hẳn miền ngược lại. Hãy tập thói quen nhìn ngay con số nằm dưới chân chữ $\log$ (hoặc dưới chân số mũ): nếu nó nhỏ hơn $1$ (như $\frac{1}{2}, 0{,}3, \frac{2}{3}$), hãy khoanh tròn một cái để nhắc mình phải **lật ngược dấu bất đẳng thức** ngay ở dòng tiếp theo, và luôn chặn thêm $2x - 1 > 0$.
::

::trap-alert{title="Vướng 2: Hạ mũ chẵn trong lôgarit mà quên giá trị tuyệt đối"}
Phát biểu "Với mọi $x \neq 0$, ta luôn có $\log_2(x^2) = 2\log_2 x$" là **Sai**. Với $x < 0$, vế trái vẫn dương và tính được, còn vế phải vô nghĩa. Công thức an toàn tuyệt đối khi tách hoặc hạ mũ chẵn là $\log_2(x^2) = 2\log_2|x|$. Tương tự, chỉ được tách $\log_2(xy) = \log_2 x + \log_2 y$ khi biết chắc cả $x > 0$ và $y > 0$ (nếu cả $x$ và $y$ cùng âm thì tích $xy$ vẫn dương nhưng hai lôgarit tách ra đều hỏng!).
::

::trap-alert{title="Vướng 3: Lược bỏ căn thức trong bất phương trình tích và mất nghiệm biên"}
Trong bài $(4^x - 5\cdot 2^{x+1} + 16)\sqrt{2 - \log_3 x} \le 0$, rất nhiều bạn thấy "căn thức không âm" nên bỏ luôn căn, chỉ giải $4^x - 5\cdot 2^{x+1} + 16 \le 0$ cùng điều kiện $x \le 9$. Làm vậy sẽ mất ngay nghiệm đơn lẻ $x = 9$ (nơi căn thức bằng $0$ làm cả tích bằng $0 \le 0$). Cách kiểm tra trong 3 giây: hễ bất phương trình có dấu bằng ($\le$ hoặc $\ge$), hãy thay thử điểm làm căn thức bằng $0$ vào vế trái xem có thỏa mãn không.
::

::trap-alert{title="Vướng 4: Nhầm tích của ẩn phụ t với tổng các nghiệm x, và làm tròn xuống ở bài lãi kép"}
Với phương trình $4^x - 6\cdot 2^x + 8 = 0$ (ẩn $t = 2^x$), nhiều bạn bấm Vi-ét ra $t_1 + t_2 = 6$ rồi ghi vội tổng hai nghiệm $x_1 + x_2 = 6$. Thực chất $2^{x_1 + x_2} = 2^{x_1} \cdot 2^{x_2} = t_1 t_2 = 8$, nên tổng nghiệm $x$ đến từ **tích** của $t$ ($x_1 + x_2 = \log_2 8 = 3$). Còn trong bài toán thực tế hỏi "sau ít nhất bao nhiêu năm nguyên để vượt mốc", nếu giải ra $n > 6{,}44$ thì bắt buộc phải làm tròn **lên** thành $7$ năm chứ không làm tròn gần nhất thành $6$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ cấu trúc trình bày, đặc tả tương tác, ma trận đề thi và các điểm mù kỹ thuật phục vụ đội ngũ biên tập và kỹ sư Ahademy cho Chương 6.

### Mẫu trình bày sư phạm đề xuất cho bài học

1. **Bảng đối ngẫu Lũy thừa và Lôgarit:** Đặt song song hai cột để học sinh thấy phép biến đổi chỉ là một quy luật nhìn từ hai chiều:
   - $a^x \cdot a^y = a^{x+y} \longleftrightarrow \log_a(MN) = \log_a M + \log_a N$.
   - $\frac{a^x}{a^y} = a^{x-y} \longleftrightarrow \log_a\frac{M}{N} = \log_a M - \log_a N$.
   - $(a^x)^k = a^{kx} \longleftrightarrow \log_a(M^k) = k\log_a M$.
2. **Trực quan hóa đối xứng gương qua $y = x$:** Hiển thị đồng thời $y = a^x$, $y = \log_a x$ và đường phân giác nét đứt $y = x$ trên cùng khung đồ thị có thanh trượt cơ số $a \in (0{,}1; 4)$ (bỏ qua $a = 1$). Khi học sinh kéo $a$ từ $2$ xuống $0{,}5$, chiều đơn điệu lật ngược và tiệm cận ngang $y = 0$ đổi vai sang tiệm cận đứng $x = 0$.
3. **Sơ đồ 3 bước giải bất phương trình lôgarit:** Khóa ĐKXĐ biểu thức trong $\log$ $\to$ Phân màu cơ số $a > 1$ (giữ chiều) hoặc $0 < a < 1$ (đảo chiều) $\to$ Giữ nghiệm biên nếu có dấu bằng rồi giao với ĐKXĐ.
4. **Thẻ tra cứu mô hình thực tế liên môn:** Gom 6 công thức kinh điển ($P(1+r)^n$, $Pe^{rt}$, $m_0 2^{-t/T}$, $\text{pH} = -\log[\text{H}^+]$, Richter $M = \log\frac{A}{A_0}$, Decibel $L = 10\log\frac{I}{I_0}$) vào cùng một bảng ghi rõ đơn vị từng đại lượng.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế trong mã nguồn (`StemMarkdownRenderer.tsx`):**
  - Đã hỗ trợ `\log`, `\ln`, `\exp`, `\log_{a}{x}`, `a^{\frac{m}{n}}`, `\begin{cases}`, cùng `math-2d` vẽ tĩnh `exp(x)`, `ln(x)`, `log(x)`, `2^x`.
  - Giới hạn: `tokenizeMathExpression` chỉ nhận `log(x)` cơ số $10$ và `ln(x)` cơ số $e$, chưa hỗ trợ trực tiếp `log_a(x)` (phải viết `ln(x)/ln(a)`), chưa vẽ tiệm cận đứng $x = 0$ hay đường đối xứng nét đứt $y = x$. `ParameterSandboxManipulative` hiện chỉ mô phỏng hàm tuyến tính $y = kx$, chưa làm phòng thí nghiệm kéo thanh trượt cơ số $a$. Ngoài ra còn thiếu khối trục xét dấu 1D (`sign-chart`).

- **Đặc tả nâng cấp `math-2d` (thêm thanh trượt cơ số $a$, đường tham chiếu nét đứt, điểm giao đặc biệt):**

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

- **Đặc tả khối mới `sign-chart` (dùng chung cho Chương 6, Chương 7 và Toán 12):**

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

- **Khối mới `InteractiveLabBlock`: `ExpLogInverseLab`:** Cho phép kéo cơ số $a$, chuyển đổi thang đo tuyến tính với thang logarit (pH, decibel, Richter) để thấy mỗi khi đại lượng thực tế nhân $10$ lần thì giá trị $\log_{10}$ tăng đúng $1$ đơn vị.

### Liên kết đề thi chuẩn hóa và khung sinh bài tập tương tự

- **Các bộ biến thể trọng tâm:**
  - Bộ biến thể cơ số $0 < a < 1$: tạo cặp bài giống nhau chỉ đổi $\log_2 \to \log_{1/2}$ và $2^x \to (1/2)^x$ để học sinh tự đối chiếu chiều.
  - Bộ biến thể nghiệm biên (`whatIfTwist`): đổi dấu $\le 0$ thành $< 0$ trong bất phương trình Ví dụ 3 Dạng 4 (lúc đó $x = 1, 3, 9$ đều bị loại, chỉ còn duy nhất $x = 2$).
  - Bộ biến thể đa lĩnh vực trên cùng mẫu $y(t) = y_0 \cdot k^{t/T}$: sinh 4 bối cảnh Carbon-14, đào thải thuốc trong máu, lãi suất ngân hàng, suy giảm cường độ ánh sáng qua lớp nước.

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I gần như luôn có 1 đến 2 câu (tập nghiệm bất phương trình, rút gọn biểu thức, đồ thị); Phần II và Phần III cực kỳ chuộng bài toán thực tế (phóng xạ, lãi kép, decibel, làm nguội Newton) và đếm nghiệm nguyên. | 8% đến 12% (chương có tỷ suất điểm cao nhất bậc THPT). |
| ĐGNL HSA | Hỏi nhiều câu điền đáp án số nghiệm nguyên bất phương trình mũ lôgarit, tổng nghiệm phương trình mũ bậc hai, mô hình tăng trưởng vi khuẩn. | 10% đến 12% (TH đến VDC). |
| ĐGNL V-ACT | Xuất hiện đều đặn cả biến đổi đại số lôgarit lẫn bài toán thực tế pH, Richter và lãi suất ngân hàng. | 8% đến 10% (NB đến VD). |
| ĐGTD TSA | Kiểm tra suy luận từ đồ thị $y = a^x, y = \log_b x$, bất phương trình tích chứa tham số $m$, và mô hình kỹ thuật (mạch nạp tụ $u(t) = U_0(1 - e^{-t/\tau})$). | 10% đến 12% (TH đến VDC). |

### Điểm mù kỹ thuật, UX và liên môn cần lưu ý

1. **Ước lượng giá trị lôgarit:** Học sinh hay thuộc công thức nhưng không ước lượng nhanh được $\log_2 15 \in (3; 4)$ hay $\ln 10 \approx 2{,}3$, dẫn đến lúng túng khi chặn nghiệm trên miền $(0; 9]$. Cần bài tập khởi động 2 phút kẹp lôgarit giữa hai số nguyên liên tiếp.
2. **Phản ví dụ chống tách $\log_a(x + y)$:** Không dùng $\log_2(2 + 2)$ làm phản ví dụ vì $2 + 2 = 2 \cdot 2$ dễ gây hiểu nhầm; dùng $\log_2(4 + 4) = 3 \neq \log_2 4 + \log_2 4 = 4$.
3. **Cơ số phân số trên mobile 375px:** `<sub>` (`0.72em`) lồng `\frac` (`0.88em`) làm chữ bị co còn khoảng `0.63em`; cần quy định `min-font-size` hoặc ưu tiên viết $\log_{1/2}$ hay $\log_{0,5}$ trong inline math.
4. **Chuẩn hóa từ vựng và làm tròn chấm điểm:** Nội dung chính khóa thống nhất viết **lôgarit** (trình tìm kiếm đã hỗ trợ cả `logarit`). Các câu `ShortResponseQuestion` về lãi kép và phóng xạ cần gắn cờ phân biệt kiểu làm tròn gần nhất hay làm tròn lên số kỳ nguyên.
5. **Cầu nối ngược sang Hóa học 11:** Công thức $\text{pH} = -\log[\text{H}^+]$ được học ở Chương 1 Hóa 11 *trước* khi học sinh học Bài Lôgarit ở Học kỳ 2 Toán 11, nên cần thẻ hỗ trợ liên môn sớm cho Hóa 11 và cầu nối xuôi sang Vật lí 12 (Phóng xạ).
