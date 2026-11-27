---
topicId: math-12-ch04-nguyen-ham-tich-phan-va-ung-dung
subject: math
grade: 12
chapterNumber: 4
title: Nguyên hàm, tích phân và ứng dụng
gdpt2018Textbooks:
  kntt: "Chương IV (Bài 11 đến Bài 13): Nguyên hàm và tích phân"
  ctst: "Chương IV (Bài 1 đến Bài 3): Nguyên hàm. Tích phân"
  cd: "Chương IV (Bài 1 đến Bài 4): Nguyên hàm. Tích phân"
examWeight:
  thptQuocGia: "22% đến 28% tổng điểm (thường 3 câu Phần I, 1 đến 2 câu Phần II Đúng/Sai về chuyển động hoặc ứng dụng hình học, 1 đến 2 câu Phần III Trả lời ngắn về diện tích, thể tích thực tế hoặc tích phân nâng cao)"
  hsa: "16% đến 20% phần Tư duy định lượng"
  vact: "14% đến 18% phần Toán học"
  tsa: "18% đến 22% phần Tư duy Toán học"
estimatedStudyHours: 28
prerequisites:
  - math-11-ch06-ham-so-mu-va-logarit
  - math-11-ch09-dao-ham
  - math-12-ch01-ung-dung-dao-ham
unlocks:
  - physics-12-nhiet-dong-luc-hoc-cong-co-hoc
  - university-calculus-1-differential-equations
---

# Chương 4: Nguyên hàm, tích phân và ứng dụng

## 1. Bắt đầu nhẹ nhàng: Tua ngược cuộn phim để cộng dồn các khoảnh khắc

Nếu đạo hàm ở Chương 1 giống như việc em bấm tạm dừng một đoạn phim và phóng to đúng một khoảnh khắc để xem chiếc xe đang chạy nhanh cỡ nào ($v(t) = s'(t)$), thì nguyên hàm và tích phân là phép **tua ngược cuộn phim để cộng dồn toàn bộ các khoảnh khắc đó lại**: biết vận tốc $v(t)$ ở từng giây, tính xem chiếc xe đã đi được tổng cộng bao nhiêu mét.

Chỉ cần giữ đúng ba hình ảnh sau là em đã nắm trọn mạch kiến thức của cả Chương 4:

- **Nguyên hàm ($F(x) + C$):** trả lời câu hỏi "Hàm nào có đạo hàm bằng $f(x)$?". Vì đạo hàm của mọi hằng số $C$ đều bằng $0$, họ nguyên hàm $F(x) + C$ giống như cả một chồng đường cong giống hệt nhau trượt lên xuống theo chiều dọc. Chỉ cần biết thêm một điểm đi qua (ví dụ $F(1) = 3$), em chốt ngay được đúng một đường cong duy nhất.
- **Tích phân xác định ($\int_a^b f(x)\,dx$):** có ý nghĩa hình học là **diện tích có dấu** kẹp giữa đường cong $y = f(x)$ và trục hoành từ $a$ đến $b$ (phần nằm trên $Ox$ tính cộng, phần nằm dưới $Ox$ tính trừ). Ta hình dung việc cắt miền cong đó thành thật nhiều hình chữ nhật mỏng dính rồi cộng lại.
- **Công thức Newton-Leibniz ($\int_a^b f(x)\,dx = F(b) - F(a)$):** cây cầu thần kỳ giúp em không phải cộng vô hạn hình chữ nhật mỏng, mà chỉ cần tìm một nguyên hàm $F(x)$ rồi trừ giá trị tại hai đầu mút.

Trong GDPT 2018, phần kiến thức **Chuẩn bắt buộc** tập trung rất gọn vào bảng nguyên hàm cơ bản, biến đổi đại số và lượng giác sơ cấp, cùng các ứng dụng tính diện tích, thể tích và bài toán chuyển động thực tế. Riêng hai kỹ thuật Đổi biến, Từng phần (Múa cột) và hàm ẩn được tách riêng thành phần **Mở rộng nâng cao** cho mục tiêu điểm 8,5 đến 10 và các kỳ thi đánh giá năng lực.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
GDPT 2018 đã **tinh giản hai bài học riêng về Phương pháp đổi biến số và Phương pháp tích phân từng phần** khỏi mục lục chính khóa, tập trung mạnh vào bản chất tích phân qua tổng Riemann và mô hình hóa hình học, chuyển động thực tế.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 3 bài (Bài 11 Nguyên hàm; Bài 12 Tích phân; Bài 13 Ứng dụng hình học). | 3 bài (Bài 1 Nguyên hàm; Bài 2 Tích phân; Bài 3 Ứng dụng hình học). | 4 bài (tách Khái niệm nguyên hàm và Nguyên hàm hàm sơ cấp). |
| Cách dẫn nhập tích phân | Dẫn trực tiếp từ diện tích hình thang cong và tổng Riemann đều. | Dẫn từ bài toán vật lý tính quãng đường từ vận tốc $v(t)$ trước. | Dẫn từ diện tích hình thang cong với ví dụ $y = x^2$ trên $[0; 1]$. |
| Nguyên hàm $\int \frac{1}{x}\,dx$ | Ghi rõ $\ln|x| + C$ trên từng khoảng $(-\infty; 0)$ và $(0; +\infty)$. | Nhấn mạnh điều kiện miền $K$ không chứa $0$ để tránh ghép hằng số $C$. | Tách ví dụ trên $(0; +\infty)$ trước khi tổng quát thành $\ln|x| + C$. |
| Ứng dụng nổi bật | Lưu lượng nước, lợi nhuận biên, cổng parabol, chỏm cầu. | Phanh xe, gia tốc tên lửa, thể tích lều trại, bồn nước. | Vận tốc hai giai đoạn, mật độ dân cư, mái vòm kiến trúc. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Các thẻ bên dưới được sắp xếp rõ ràng: Dạng 1, 2, 4, 5 thuộc **Chuẩn GDPT 2018** dành cho mọi học sinh, còn Dạng 3 gom gọn các kỹ thuật **Mở rộng VD-VDC** cho mục tiêu điểm cao.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Nguyên hàm sơ cấp và điều kiện đầu [Chuẩn]" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tìm nguyên hàm thực chất là **đi ngược bảng đạo hàm**. Với các lũy thừa chứa căn thức như $\sqrt[3]{x^2}$, em cứ viết lại thành $x^{\frac{2}{3}}$ rồi dùng đúng một công thức $\int x^\alpha\,dx = \frac{x^{\alpha+1}}{\alpha+1} + C$. Với hàm hợp tuyến tính dạng $f(ax + b)$, vì đạo hàm của $F(ax + b)$ luôn bị nhân thêm hệ số $a$, nên khi đi ngược lại tìm nguyên hàm ta phải **chia bớt cho $a$**: $\int f(ax + b)\,dx = \frac{1}{a}F(ax + b) + C$.

Một chi tiết cực kỳ hay bị quên là **miền xác định không liên thông**: nếu hàm số bị ngắt đôi bởi một điểm gián đoạn (như $\frac{1}{x - 1}$ bị ngắt tại $x = 1$), hai nhánh bên trái và bên phải hoàn toàn có thể trượt lên xuống độc lập nhau, nên phải gắn hai hằng số $C_1$ và $C_2$ riêng rẽ chứ không dùng chung một chữ $C$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm nguyên hàm $F(x)$ của hàm số $f(x) = 3x^2 - \frac{2}{x} + e^{2x}$ trên khoảng $(0; +\infty)$, biết rằng $F(1) = e^2$.

:::step-walkthrough
::step{number="1" title="Tìm họ nguyên hàm trên khoảng $(0; +\infty)$"}
Vì $x > 0$ nên $|x| = x$. Áp dụng bảng nguyên hàm cơ bản và chia hệ số $2$ cho $e^{2x}$:
$$F(x) = x^3 - 2\ln x + \frac{1}{2}e^{2x} + C.$$
::
::step{number="2" title="Dùng điều kiện đầu $F(1) = e^2$ để chốt hằng số $C$"}
Thay $x = 1$: $1^3 - 2\ln 1 + \frac{1}{2}e^2 + C = e^2 \Leftrightarrow 1 + \frac{1}{2}e^2 + C = e^2 \Rightarrow C = \frac{1}{2}e^2 - 1$.
Vậy $F(x) = x^3 - 2\ln x + \frac{1}{2}e^{2x} + \frac{1}{2}e^2 - 1$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm họ nguyên hàm $\int \left(\frac{2x + 1}{x^2 - 3x + 2} + \tan^2 x\right)\,dx$ trên từng khoảng xác định.

:::step-walkthrough
::step{number="1" title="Tách phân thức hữu tỉ bằng cách che nghiệm"}
Mẫu số có hai nghiệm đơn là $x = 1$ và $x = 2$, nên viết:
$$\frac{2x + 1}{(x - 1)(x - 2)} = \frac{A}{x - 1} + \frac{B}{x - 2}.$$
Che $(x - 1)$ rồi thay $x = 1$: $A = \frac{2(1) + 1}{1 - 2} = -3$.
Che $(x - 2)$ rồi thay $x = 2$: $B = \frac{2(2) + 1}{2 - 1} = 5$.
::
::step{number="2" title="Biến đổi $\tan^2 x$ và lấy nguyên hàm từng số hạng"}
Nhớ hằng đẳng thức lượng giác $1 + \tan^2 x = \frac{1}{\cos^2 x} \Rightarrow \tan^2 x = \frac{1}{\cos^2 x} - 1$.
Lấy nguyên hàm toàn bộ:
$$\int \left(-\frac{3}{x - 1} + \frac{5}{x - 2} + \frac{1}{\cos^2 x} - 1\right)\,dx = -3\ln|x - 1| + 5\ln|x - 2| + \tan x - x + C.$$
::
:::

::spoiler{title="Cách kiểm tra câu trắc nghiệm nguyên hàm trên Casio trong 15 giây"}
Chọn một giá trị cụ thể thuộc tập xác định (ví dụ $x = 2{,}5$), bấm phím đạo hàm $\frac{d}{dx}[F(x)]\big|_{x=2{,}5}$ trừ đi $f(2{,}5)$ xem kết quả có xấp xỉ $0$ không.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $f(x) = \begin{cases} \frac{1}{x - 1} & \text{khi } x > 1 \\ 2x + 1 & \text{khi } x < 1 \end{cases}$ và $F(x)$ là một nguyên hàm của $f(x)$ trên $\mathbb{R} \setminus \{1\}$ thỏa mãn $F(2) = 3$ và $F(0) = 1$. Tính giá trị $F(e + 1) + F(-1)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đặt hai hằng số độc lập $C_1, C_2$ trên hai miền"}
Điểm $x = 1$ chia tập xác định thành hai khoảng độc lập $(1; +\infty)$ và $(-\infty; 1)$:
- Trên $(1; +\infty)$: $F(x) = \ln(x - 1) + C_1$. Từ $F(2) = \ln 1 + C_1 = 3 \Rightarrow C_1 = 3$.
  Suy ra $F(e + 1) = \ln e + 3 = 1 + 3 = 4$.
- Trên $(-\infty; 1)$: $F(x) = x^2 + x + C_2$. Từ $F(0) = 0 + C_2 = 1 \Rightarrow C_2 = 1$.
  Suy ra $F(-1) = (-1)^2 + (-1) + 1 = 1$.

Vậy $F(e + 1) + F(-1) = 4 + 1 = 5$.
::
::method-tab{title="Góc nhìn 2: Dùng tích phân nối từ điểm đã biết trong cùng miền"}
Không cần viết $C_1, C_2$, chỉ cần nối hai điểm cùng nằm về một phía của $x = 1$:
- Vì $2$ và $e + 1$ cùng lớn hơn $1$:
  $$F(e + 1) = F(2) + \int_2^{e+1} \frac{1}{x - 1}\,dx = 3 + \left.\ln(x - 1)\right|_2^{e+1} = 3 + 1 = 4.$$
- Vì $-1$ và $0$ cùng nhỏ hơn $1$:
  $$F(-1) = F(0) - \int_{-1}^0 (2x + 1)\,dx = 1 - \left.(x^2 + x)\right|_{-1}^0 = 1 - 0 = 1.$$
Cộng lại được ngay $4 + 1 = 5$, hoàn toàn tránh được bẫy ghép nhầm một hằng số $C$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tích phân xác định và trị tuyệt đối [Chuẩn]" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tích phân xác định có hai tính chất cực mạnh giúp em giải nhanh:
1. **Tính chất tách cận ($\int_a^b = \int_a^c + \int_c^b$):** mọi hàm có trị tuyệt đối $|f(x)|$ hay hàm ghép nhiều công thức đều xử lý gọn bằng cách tìm các điểm giao chuyển dấu (hoặc điểm đổi công thức) nằm bên trong khoảng $(a; b)$ rồi tách tích phân ra tại đúng các điểm đó.
2. **Mối liên hệ với diện tích dưới đồ thị $f'(x)$:** hiệu $f(b) - f(a) = \int_a^b f'(x)\,dx$ cho biết tổng mức tăng hoặc giảm của hàm số $f$ từ $a$ tới $b$. Nhìn vào hình vẽ của $f'(x)$, phần diện tích nằm trên trục $Ox$ làm $f(x)$ tăng thêm bấy nhiêu, còn phần nằm dưới $Ox$ làm $f(x)$ giảm đi bấy nhiêu!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính tích phân $I = \int_0^2 |x^2 - 1|\,dx$.

:::step-walkthrough
::step{number="1" title="Tìm điểm đổi dấu trên $(0; 2)$ để phá trị tuyệt đối"}
$x^2 - 1 = 0 \Leftrightarrow x = 1$ hoặc $x = -1$. Trên $(0; 2)$ chỉ có điểm $x = 1$.
- Trên $(0; 1)$: $x^2 - 1 < 0 \Rightarrow |x^2 - 1| = 1 - x^2$.
- Trên $(1; 2)$: $x^2 - 1 > 0 \Rightarrow |x^2 - 1| = x^2 - 1$.
::
::step{number="2" title="Tách cận và tính từng tích phân"}
$$I = \int_0^1 (1 - x^2)\,dx + \int_1^2 (x^2 - 1)\,dx = \left.\left(x - \frac{x^3}{3}\right)\right|_0^1 + \left.\left(\frac{x^3}{3} - x\right)\right|_1^2 = \frac{2}{3} + \left[\left(\frac{8}{3} - 2\right) - \left(\frac{1}{3} - 1\right)\right] = \frac{2}{3} + \frac{4}{3} = 2.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hàm số $y = f(x)$ có đạo hàm $f'(x)$ liên tục trên $[0; 5]$. Trên đồ thị $y = f'(x)$, phần hình phẳng giới hạn bởi đường cong và trục hoành trên $[0; 2]$ nằm hoàn toàn phía trên trục $Ox$ và có diện tích $S_1 = 7$; phần trên $[2; 5]$ nằm hoàn toàn phía dưới trục $Ox$ và có diện tích $S_2 = 3$. Biết $f(0) = 1$, tính $f(2)$ và $f(5)$.

:::step-walkthrough
::step{number="1" title="Tính $f(2)$ từ phần diện tích phía trên trục hoành"}
Vì $f'(x) \ge 0$ trên $[0; 2]$, tích phân $\int_0^2 f'(x)\,dx$ bằng đúng diện tích $+S_1 = 7$:
$$f(2) - f(0) = 7 \Rightarrow f(2) = 1 + 7 = 8.$$
::
::step{number="2" title="Tính $f(5)$ từ phần diện tích phía dưới trục hoành"}
Vì $f'(x) \le 0$ trên $[2; 5]$, tích phân $\int_2^5 f'(x)\,dx$ mang dấu âm bằng $-S_2 = -3$:
$$f(5) - f(2) = -3 \Rightarrow f(5) = 8 - 3 = 5.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $f(x) = \begin{cases} 2x + 1 & \text{khi } x \ge 1 \\ 3x^2 & \text{khi } x < 1 \end{cases}$. Tính tích phân $I = \int_0^3 f(2x - 1)\,dx$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đổi biến $t = 2x - 1$ trước rồi tách cận tại $t = 1$"}
Đặt $t = 2x - 1 \Rightarrow dt = 2\,dx \Rightarrow dx = \frac{1}{2}\,dt$.
Đổi cận: $x = 0 \Rightarrow t = -1$; $x = 3 \Rightarrow t = 5$.
Tách đoạn $[-1; 5]$ tại ngưỡng đổi công thức $t = 1$:
$$I = \frac{1}{2}\int_{-1}^5 f(t)\,dt = \frac{1}{2}\left(\int_{-1}^1 3t^2\,dt + \int_1^5 (2t + 1)\,dt\right)$$
$$I = \frac{1}{2}\left(\left.t^3\right|_{-1}^1 + \left.(t^2 + t)\right|_1^5\right) = \frac{1}{2}\big((1 - (-1)) + (30 - 2)\big) = \frac{1}{2}(2 + 28) = 15.$$
::
::method-tab{title="Góc nhìn 2: Tìm ngưỡng chuyển trực tiếp trên biến $x$"}
Xem bên trong $f(2x - 1)$ vượt ngưỡng $1$ tại đâu: $2x - 1 = 1 \Leftrightarrow x = 1$.
- Trên $[0; 1)$: $2x - 1 < 1$, nên $f(2x - 1) = 3(2x - 1)^2$.
- Trên $[1; 3]$: $2x - 1 \ge 1$, nên $f(2x - 1) = 2(2x - 1) + 1 = 4x - 1$.

Tính thẳng hai tích phân:
$$I = \int_0^1 3(2x - 1)^2\,dx + \int_1^3 (4x - 1)\,dx = \left.\frac{(2x - 1)^3}{2}\right|_0^1 + \left.(2x^2 - x)\right|_1^3 = \left(\frac{1}{2} + \frac{1}{2}\right) + (15 - 1) = 15.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đổi biến, Múa cột và hàm ẩn [Mở rộng VD-VDC]" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phần này dành cho mục tiêu 8,5 đến 10 điểm THPT và các kỳ thi HSA, TSA, V-ACT:
- **Đổi biến số:** khi trong biểu thức tích phân xuất hiện cụm hàm hợp $g(u(x))$ đi kèm đúng phần đạo hàm $u'(x)\,dx$, đặt $t = u(x)$ sẽ thu gọn toàn bộ cụm cồng kềnh lại (và nhớ **đổi luôn cả hai cận** theo $t$). Đặc biệt, phép đổi biến đối xứng $t = a + b - x$ giúp biến những tích phân lượng giác tưởng như không có nguyên hàm sơ cấp cộng lại triệt tiêu rất đẹp.
- **Tích phân từng phần bằng Múa cột (DI Method):** thay vì viết đi viết lại ba lần công thức $uv - \int v\,du$, ta xếp hai cột song song: cột $u$ (lấy đạo hàm liên tiếp, ưu tiên theo thứ tự **Nhất lô, nhì đa, tam lượng, tứ mũ**) và cột $dv$ (lấy nguyên hàm liên tiếp), rồi nhân chéo đan dấu $+, -, +, -$.
- **Hàm ẩn, PTVP cấp 1 và Bất đẳng thức tích phân:** thường ẩn dưới dạng đạo hàm của tích $[u(x)f(x)]'$ hoặc bình phương không âm $\int_a^b [f'(x) - k g(x)]^2\,dx = 0$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính tích phân $I = \int_0^1 (2x + 1)e^x\,dx$ bằng kỹ thuật Múa cột.

:::step-walkthrough
::step{number="1" title="Chọn cột $u$ (đa thức) và $dv$ (mũ) rồi lập bảng"}
Đạo hàm đa thức $2x + 1$ tới khi về $0$, đồng thời lấy nguyên hàm $e^x$:
- Hàng 1 ($+$): $u = 2x + 1$, $dv = e^x$.
- Hàng 2 ($-$): $u' = 2$, $v = e^x$.
- Hàng 3 ($+$): $u'' = 0$, $v_2 = e^x$.
::
::step{number="2" title="Nhân chéo đan dấu và thế cận"}
Nhân chéo từ $2x + 1$ xuống $e^x$ (mang dấu $+$) và từ $2$ xuống $e^x$ (mang dấu $-$):
$$I = \left.\big[(2x + 1)e^x - 2e^x\big]\right|_0^1 = \left.(2x - 1)e^x\right|_0^1 = (1 \cdot e) - (-1 \cdot 1) = e + 1.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính tích phân $I = \int_0^{\pi/2} \frac{\sin^3 x}{\sin^3 x + \cos^3 x}\,dx$.

:::step-walkthrough
::step{number="1" title="Dùng phép đổi biến đối xứng tổng hai cận $t = \frac{\pi}{2} - x$"}
Đặt $t = \frac{\pi}{2} - x \Rightarrow dx = -dt$. Khi $x = 0 \to t = \frac{\pi}{2}$; khi $x = \frac{\pi}{2} \to t = 0$.
Đảo cận để mất dấu trừ và dùng $\sin\left(\frac{\pi}{2} - t\right) = \cos t$:
$$I = \int_0^{\pi/2} \frac{\cos^3 t}{\cos^3 t + \sin^3 t}\,dt = \int_0^{\pi/2} \frac{\cos^3 x}{\sin^3 x + \cos^3 x}\,dx.$$
::
::step{number="2" title="Cộng hai biểu thức của $I$"}
$$2I = \int_0^{\pi/2} \frac{\sin^3 x + \cos^3 x}{\sin^3 x + \cos^3 x}\,dx = \int_0^{\pi/2} 1\,dx = \frac{\pi}{2} \Rightarrow I = \frac{\pi}{4}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $f(x)$ có đạo hàm liên tục trên $[0; 1]$ thỏa mãn $f(1) = 0$, $\int_0^1 [f'(x)]^2\,dx = 7$ và $\int_0^1 x^2 f(x)\,dx = \frac{1}{3}$. Tính tích phân $I = \int_0^1 f(x)\,dx$.

:::method-compare
::method-tab{title="Góc nhìn 1: Từng phần quy về $f'(x)$ kết hợp ghép bình phương"}
Dùng tích phân từng phần cho giả thiết thứ hai với $u = f(x)$, $dv = x^2\,dx \Rightarrow v = \frac{x^3}{3}$ (nếu đề cho $f(0) = 0$ thì chọn $v = \frac{x^3 - 1}{3}$ để triệt tiêu $f(1)$):
$$\frac{1}{3} = \left.\frac{x^3}{3}f(x)\right|_0^1 - \int_0^1 \frac{x^3}{3}f'(x)\,dx = 0 - \frac{1}{3}\int_0^1 x^3 f'(x)\,dx \Rightarrow \int_0^1 x^3 f'(x)\,dx = -1.$$
Lại có $\int_0^1 (x^3)^2\,dx = \int_0^1 x^6\,dx = \frac{1}{7}$. Ta chọn $k = \frac{-1}{1/7} = -7$ để ghép bình phương:
$$\int_0^1 [f'(x) + 7x^3]^2\,dx = \int_0^1 [f'(x)]^2\,dx + 14\int_0^1 x^3 f'(x)\,dx + 49\int_0^1 x^6\,dx = 7 - 14 + 7 = 0.$$
Vì $[f'(x) + 7x^3]^2 \ge 0$ và liên tục trên $[0; 1]$, bắt buộc $f'(x) = -7x^3$.
Nguyên hàm ra $f(x) = -\frac{7}{4}x^4 + C$, thay $f(1) = 0 \Rightarrow C = \frac{7}{4}$, tức $f(x) = \frac{7}{4}(1 - x^4)$.
Vậy $I = \int_0^1 \frac{7}{4}(1 - x^4)\,dx = \frac{7}{4}\left(1 - \frac{1}{5}\right) = \frac{7}{5} = 1{,}4$.
::
::method-tab{title="Góc nhìn 2: Nhận diện dấu bằng Cauchy-Schwarz trong 45 giây"}
Trong các bài cho đồng thời $\int [f'(x)]^2\,dx$ và $\int g'(x) f(x)\,dx$, nghiệm hàm gần như chắc chắn xảy ra tại dấu bằng Cauchy-Schwarz: $f'(x) = k x^3$.
Từ $\int_0^1 (kx^3)^2\,dx = \frac{k^2}{7} = 7 \Rightarrow k = \pm 7$.
Thử $k = -7$ kết hợp $f(1) = 0$ cho $f(x) = \frac{7}{4}(1 - x^4)$.
Kiểm tra nhanh $\int_0^1 x^2 \cdot \frac{7}{4}(1 - x^4)\,dx = \frac{7}{4}\left(\frac{1}{3} - \frac{1}{7}\right) = \frac{1}{3}$ (khớp 100% giả thiết!).
Suy ra ngay $I = \frac{7}{5} = 1{,}4$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Ứng dụng hình học (Diện tích và Thể tích) [Chuẩn]" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn không bao giờ nhầm giữa ba công thức hình học, em chỉ cần nhớ ta đang **cộng cái gì**:
- **Diện tích hình phẳng:** cộng vô số dải đứng có chiều cao $|f(x) - g(x)|$: $S = \int_a^b |f(x) - g(x)|\,dx$. Phải có dấu giá trị tuyệt đối để diện tích không bị âm.
- **Thể tích vật thể theo thiết diện $S(x)$:** cộng vô số lát cắt có diện tích sẵn là $S(x)$: $V = \int_a^b S(x)\,dx$. **Tuyệt đối không nhân thêm $\pi$** (vì công thức $S(x)$ đã chứa sẵn diện tích thật của hình vuông, tam giác hay hình tròn rồi).
- **Thể tích khối tròn xoay quanh $Ox$:** từng lát cắt bây giờ là hình tròn bán kính $|f(x)|$ nên diện tích lát cắt là $\pi [f(x)]^2$. Nếu khoét rỗng ở giữa (hình vành khăn tạo bởi hai đường cùng phía $Ox$), diện tích lát cắt là hình tròn ngoài trừ hình tròn trong: $\pi\left|[f(x)]^2 - [g(x)]^2\right|$, chứ **không phải** $\pi[f(x) - g(x)]^2$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính diện tích hình phẳng $(H)$ giới hạn bởi đồ thị $y = x^2 - 2x$ và trục hoành $Ox$, đồng thời tính thể tích khối tròn xoay khi quay $(H)$ quanh trục $Ox$.

:::step-walkthrough
::step{number="1" title="Tìm giao điểm với trục hoành và tính diện tích"}
$x^2 - 2x = 0 \Leftrightarrow x = 0$ hoặc $x = 2$. Trên $[0; 2]$, $x^2 - 2x \le 0$.
$$S = \int_0^2 |x^2 - 2x|\,dx = \int_0^2 (2x - x^2)\,dx = \left.\left(x^2 - \frac{x^3}{3}\right)\right|_0^2 = 4 - \frac{8}{3} = \frac{4}{3}.$$
::
::step{number="2" title="Tính thể tích tròn xoay quanh $Ox$"}
$$V = \pi \int_0^2 (x^2 - 2x)^2\,dx = \pi \int_0^2 (x^4 - 4x^3 + 4x^2)\,dx = \pi \left.\left(\frac{x^5}{5} - x^4 + \frac{4x^3}{3}\right)\right|_0^2 = \frac{16\pi}{15}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một vật thể nằm giữa hai mặt phẳng $x = 0$ và $x = 3$. Cắt vật thể bởi mặt phẳng vuông góc với trục $Ox$ tại điểm có hoành độ $x$ ($0 \le x \le 3$) ta được thiết diện là một tam giác đều cạnh $\sqrt{4 - x}$. Tính thể tích vật thể đó.

:::step-walkthrough
::step{number="1" title="Viết công thức diện tích thiết diện $S(x)$"}
Diện tích tam giác đều cạnh $c$ là $\frac{c^2\sqrt{3}}{4}$, nên với $c = \sqrt{4 - x}$:
$$S(x) = \frac{(\sqrt{4 - x})^2 \sqrt{3}}{4} = \frac{\sqrt{3}}{4}(4 - x).$$
::
::step{number="2" title="Tích phân $S(x)$ trên $[0; 3]$ (không nhân thêm $\pi$)"}
$$V = \int_0^3 \frac{\sqrt{3}}{4}(4 - x)\,dx = \frac{\sqrt{3}}{4}\left.\left(4x - \frac{x^2}{2}\right)\right|_0^3 = \frac{\sqrt{3}}{4}\left(12 - \frac{9}{2}\right) = \frac{15\sqrt{3}}{8}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một cổng chào hình parabol có bề rộng chân cổng trên mặt đất là $8\text{ m}$ và chiều cao đỉnh cổng là $4\text{ m}$. Người ta lắp một tấm kính hình chữ nhật nội tiếp ở giữa cổng có chiều rộng $4\text{ m}$ (cạnh đáy nằm trên mặt đất, hai đỉnh trên chạm vào vòm parabol). Phần diện tích còn lại xung quanh tấm kính được ốp gạch trang trí. Tính diện tích phần ốp gạch đó (làm tròn đến hàng phần mười $\text{m}^2$).

:::method-compare
::method-tab{title="Góc nhìn 1: Đặt hệ trục tọa độ đối xứng và tính tích phân"}
Đặt gốc $O$ tại trung điểm chân cổng, trục $Ox$ là mặt đất, trục $Oy$ thẳng đứng đi qua đỉnh cổng $(0; 4)$.
Khi đó hai chân cổng là $(-4; 0)$ và $(4; 0)$. Phương trình parabol đi qua đỉnh $(0; 4)$ là $y = 4 - ax^2$. Thay $x = 4, y = 0$ được $16a = 4 \Rightarrow a = \frac{1}{4}$, suy ra $y = 4 - \frac{x^2}{4}$.
Diện tích toàn bộ vòm cổng là:
$$S_{\text{cổng}} = \int_{-4}^4 \left(4 - \frac{x^2}{4}\right)\,dx = 2\left.\left(4x - \frac{x^3}{12}\right)\right|_0^4 = 2\left(16 - \frac{16}{3}\right) = \frac{64}{3}\text{ m}^2.$$
Tấm kính rộng $4\text{ m}$ đối xứng qua $Oy$ nằm từ $x = -2$ đến $x = 2$, nên chiều cao tấm kính là $y(2) = 4 - \frac{2^2}{4} = 3\text{ m}$.
Diện tích kính là $S_{\text{kính}} = 4 \times 3 = 12\text{ m}^2$.
Diện tích phần ốp gạch là $S_{\text{gạch}} = \frac{64}{3} - 12 = \frac{28}{3} \approx 9{,}3\text{ m}^2$.
::
::method-tab{title="Góc nhìn 2: Công thức nhanh hình parabol $\frac{2}{3} \times \text{đáy} \times \text{cao}$"}
Mọi vòm parabol có đáy $w$ và chiều cao $h$ luôn chiếm đúng $\frac{2}{3}$ diện tích hình chữ nhật bao quanh nó:
$$S_{\text{cổng}} = \frac{2}{3} \times 8 \times 4 = \frac{64}{3}\text{ m}^2.$$
Tại vị trí cách tâm $x = 2$ (bằng một nửa bán kính đáy $4$), chiều cao bị hạ xuống một lượng $\left(\frac{1}{2}\right)^2 \cdot 4 = 1\text{ m}$, nên chiều cao tấm kính còn $4 - 1 = 3\text{ m}$.
Trừ đi hình chữ nhật $4 \times 3 = 12\text{ m}^2$, ra ngay $\frac{28}{3} \approx 9{,}3\text{ m}^2$ trong 10 giây.
::
:::

::::

::::problem-type-tab{title="Dạng 5: Chuyển động thực tế và bài toán tích lũy [Chuẩn]" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đây là dạng bài xuất hiện dày đặc trong Phần II và Phần III của đề THPT từ 2025. Khi gặp hàm vận tốc $v(t)$, hãy phân biệt thật rõ hai câu hỏi:
- **Độ dịch chuyển ($\Delta x = \int_{t_1}^{t_2} v(t)\,dt$):** đi tới thì cộng, quay đầu đi lùi thì trừ.
- **Tổng quãng đường ($S = \int_{t_1}^{t_2} |v(t)|\,dt$):** dù đi tiến hay đi lùi, công-tơ-mét đều cộng dồn không có dấu âm! Và trong bài toán **hãm phanh**, một khi vận tốc đã tụt về $0$, xe đứng yên hoàn toàn chứ không tự động lùi ngược lại, nên cận trên chỉ tính tối đa tới lúc $v(t_{\text{dừng}}) = 0$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một ô tô đang chạy với vận tốc $20\text{ m/s}$ thì người lái đạp phanh. Từ thời điểm đó, xe chuyển động chậm dần đều với vận tốc $v(t) = 20 - 4t$ ($\text{m/s}$), với $t$ tính bằng giây kể từ lúc đạp phanh. Tính quãng đường ô tô đi được trong $8$ giây kể từ lúc đạp phanh.

:::step-walkthrough
::step{number="1" title="Tìm thời điểm xe dừng hẳn"}
Xe dừng lại khi $v(t) = 0 \Leftrightarrow 20 - 4t = 0 \Leftrightarrow t = 5\text{ s}$.
Từ giây thứ $5$ đến giây thứ $8$, xe đứng yên nên không đi thêm mét nào.
::
::step{number="2" title="Tích phân từ $0$ đến thời điểm dừng $t = 5$"}
$$S = \int_0^5 (20 - 4t)\,dt = \left.(20t - 2t^2)\right|_0^5 = 100 - 50 = 50\text{ m}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một chất điểm chuyển động trên đường thẳng với vận tốc $v(t) = 6 - 2t$ ($\text{m/s}$). Tính độ dịch chuyển và tổng quãng đường chất điểm đi được trong $5$ giây đầu tiên ($t \in [0; 5]$).

:::step-walkthrough
::step{number="1" title="Tính độ dịch chuyển"}
$\Delta x = \int_0^5 (6 - 2t)\,dt = \left.(6t - t^2)\right|_0^5 = 30 - 25 = 5\text{ m}$.
::
::step{number="2" title="Tìm lúc đổi chiều để tính tổng quãng đường"}
$v(t) = 0 \Leftrightarrow t = 3\text{ s}$. Trước giây thứ $3$ vật đi tới, sau giây thứ $3$ vật đổi chiều đi lùi:
$$S = \int_0^5 |6 - 2t|\,dt = \int_0^3 (6 - 2t)\,dt + \int_3^5 (2t - 6)\,dt = 9 + 4 = 13\text{ m}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một xe đua bắt đầu tăng tốc từ trạng thái nghỉ ($v = 0$) trên đường thẳng trong $20$ giây: trong $6$ giây đầu, vận tốc tăng theo quy luật parabol $v(t) = a t^2$ đạt $36\text{ m/s}$ tại $t = 6$; từ giây thứ $6$ đến giây thứ $14$, xe giữ đều tốc độ $36\text{ m/s}$; từ giây thứ $14$ đến giây thứ $20$, xe hãm phanh giảm tốc đều về $0\text{ m/s}$. Tính tổng quãng đường xe đi được và vận tốc trung bình trong $20$ giây đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Viết hàm $v(t)$ từng giai đoạn và tích phân"}
- Giai đoạn 1 ($[0; 6]$): $v(6) = 36a = 36 \Rightarrow a = 1$, nên $v(t) = t^2$.
  Quãng đường $S_1 = \int_0^6 t^2\,dt = \left.\frac{t^3}{3}\right|_0^6 = 72\text{ m}$.
- Giai đoạn 2 ($[6; 14]$): $S_2 = \int_6^{14} 36\,dt = 8 \times 36 = 288\text{ m}$.
- Giai đoạn 3 ($[14; 20]$): đường thẳng qua $(14; 36)$ và $(20; 0)$ có phương trình $v(t) = 36 - 6(t - 14)$.
  Quãng đường $S_3 = \int_{14}^{20} [36 - 6(t - 14)]\,dt = 108\text{ m}$.

Tổng quãng đường $S = 72 + 288 + 108 = 468\text{ m}$, vận tốc trung bình $v_{TB} = \frac{468}{20} = 23{,}4\text{ m/s}$.
::
::method-tab{title="Góc nhìn 2: Cộng trực tiếp diện tích dưới đồ thị $v(t)$"}
Vì $v(t) \ge 0$, tổng quãng đường chính là tổng diện tích ba mảnh hình học ghép lại:
- Mảnh dưới cung parabol $v = t^2$ đáy $6$, cao $36$: diện tích luôn bằng đúng $\frac{1}{3}$ hình chữ nhật bao ngoài, tức $S_1 = \frac{1}{3} \times 6 \times 36 = 72\text{ m}$.
- Mảnh hình chữ nhật ở giữa: $S_2 = 8 \times 36 = 288\text{ m}$.
- Mảnh tam giác vuông khi hãm phanh: $S_3 = \frac{1}{2} \times 6 \times 36 = 108\text{ m}$.

Cộng ba mảnh: $S = 72 + 288 + 108 = 468\text{ m}$, $v_{TB} = \frac{468}{20} = 23{,}4\text{ m/s}$, không cần lập phương trình đường thẳng đoạn cuối.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Khi bấm tích phân và ứng dụng hình học, em rất dễ mất điểm ở bốn chi tiết nhỏ dưới đây. Hãy tập thói quen rà lại 5 giây sau khi tính xong.

::trap-alert{title="Vướng 1: Nhầm công thức thể tích vành khăn thành $\pi\int_a^b [f(x) - g(x)]^2\,dx$"}
Khi quay hình phẳng giữa hai đường $y = f(x)$ và $y = g(x)$ (cùng phía $Ox$) quanh trục $Ox$, mặt cắt là một chiếc đĩa có lỗ rỗng ở giữa. Diện tích chiếc đĩa đó phải bằng **hình tròn lớn trừ hình tròn nhỏ**, tức $\pi\left|[f(x)]^2 - [g(x)]^2\right|$, hoàn toàn không phải $\pi[f(x) - g(x)]^2$. Ngoài ra, nếu tính thể tích vật thể bằng thiết diện $S(x)$, nhớ là **không có chữ $\pi$** ở phía trước dấu tích phân.
::

::trap-alert{title="Vướng 2: Máy tính Casio đang ở chế độ Độ (`D`) khi bấm tích phân lượng giác"}
Nếu màn hình máy tính hiện chữ `D` nhỏ thay vì `R`, phép tính $\int_0^{\pi/2} \sin x\,dx$ sẽ trả về `0,0215...` thay vì `1`, khiến toàn bộ câu Phần III bị sai sạch mà máy không báo lỗi. Luôn bấm `SHIFT` `MENU` chuyển sang Radian (`R`) trước khi động tới bất kỳ tích phân $\sin, \cos, \tan$ nào.
::

::trap-alert{title="Vướng 3: Dùng chung một hằng số $C$ qua điểm gián đoạn hoặc quên dừng xe khi $v(t) = 0$"}
Với hàm có mẫu số (như $\frac{1}{x - 2}$) hoặc hàm từng khúc, nếu lấy $F(3) = 1$ rồi dùng chính hằng số $C$ đó để tính $F(0)$ là sai vì $x = 2$ chia tập xác định thành hai khoảng độc lập. Tương tự, trong bài toán hãm phanh xe chạy chậm dần đều, nếu xe dừng hẳn lúc $t = 5\text{ s}$ mà đề hỏi quãng đường sau $8\text{ s}$, em chỉ được tích phân tới $t = 5\text{ s}$.
::

::trap-alert{title="Vướng 4: Thay $\pi \approx 3{,}14$ quá sớm khi làm tròn"}
Khi đề Phần III hỏi thể tích khối tròn xoay bằng lít hoặc $\text{cm}^3$ và yêu cầu làm tròn đến hàng phần mười, việc thay $\pi \approx 3{,}14$ thay vì bấm phím `SHIFT π` ở bước cuối có thể làm kết quả lệch $0{,}1$ hoặc $0{,}2$ đơn vị và mất trọn điểm.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 4:

### Mẫu trình bày và khối Markdown cần hỗ trợ

- **Phân tầng giao diện học:** Tách rõ nhãn `Chuẩn GDPT 2018 (Mục tiêu 7 đến 8)` và `Chuyên sâu VD-VDC (Mục tiêu 9+ / ĐGNL)` qua `::difficulty-track`, kèm trình chiếu Tổng Riemann và cặp đồ họa 2D mặt cắt song song khối tròn xoay 3D.
- **Đã có sẵn:** `StemMarkdownRenderer.tsx` (`\int_a^b`, `\sum`, `\frac`, `\sqrt`, `\ln`, `\sin`, `\cos`, `\tan`, `\pi`, `\begin{cases}`); `ComarkMarkdownRenderer.tsx`; fence `math-2d` và `math-3d` cơ bản.
- **Nâng cấp parser LaTeX (P0):** Bổ sung vạch thế cận `\left. ... \right|_a^b` (hiện `stem-math-tokens.ts` xóa `\left.` làm chỉ số lệch), `\underbrace`, `\boxed`, `\begin{aligned}`.
- **Khối mới đề xuất (`tabular-integration`, `math-2d` v2 `shadedRegions`, `math-3d` v2 `revolutionSolid`, `RiemannAndWasherLab`, `::decision-tree`):**

````markdown
```tabular-integration
{
  "integrandLatex": "\\int 4x^3 e^{2x}\\,dx",
  "mode": "terminate_zero",
  "rows": [
    { "sign": "+", "uLatex": "4x^3", "dvLatex": "e^{2x}" },
    { "sign": "-", "uLatex": "12x^2", "dvLatex": "\\frac{1}{2}e^{2x}" },
    { "sign": "+", "uLatex": "24x", "dvLatex": "\\frac{1}{4}e^{2x}" },
    { "sign": "-", "uLatex": "24", "dvLatex": "\\frac{1}{8}e^{2x}" },
    { "sign": "+", "uLatex": "0", "dvLatex": "\\frac{1}{16}e^{2x}" }
  ],
  "resultLatex": "e^{2x}\\left(2x^3 - 3x^2 + 3x - \\frac{3}{2}\\right) + C"
}
```
````

````markdown
```math-2d
{
  "xDomain": [-1, 3.5],
  "yDomain": [-1, 4],
  "functions": [
    { "id": "f1", "expression": "x^2", "labelLatex": "y = x^2" },
    { "id": "f2", "expression": "2 - x", "labelLatex": "y = 2 - x" }
  ],
  "shadedRegions": [
    { "from": 0, "to": 1, "upper": "f1", "lower": "0", "labelLatex": "S_1", "colorToken": "area-positive" },
    { "from": 1, "to": 2, "upper": "f2", "lower": "0", "labelLatex": "S_2", "colorToken": "area-secondary" }
  ],
  "points": [
    { "x": 1, "y": 1, "kind": "intersection", "label": "I(1;1)" }
  ]
}
```
````

````markdown
```math-3d
{
  "preset": "custom",
  "cameraAzimuthDeg": 35,
  "cameraElevationDeg": 20,
  "revolutionSolid": {
    "axis": "Ox",
    "xRange": [0, 2],
    "outerProfile": "sqrt(x)",
    "innerProfile": "x^2 / 4",
    "highlightSliceAtX": 1.2,
    "showWasherAnnotation": true
  }
}
```
````

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Phân loại chương trình | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- | --- |
| `M12-C4-D1` (Nguyên hàm sơ cấp và miền rời nhau) | 12 bài (4 NB, 4 TH, 4 VD) | NB đến VD | Chuẩn GDPT 2018 | Phần I, Phần II |
| `M12-C4-D2A` (Tích phân cơ bản, trị tuyệt đối, từng khúc) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Chuẩn GDPT 2018 | Phần I, Phần II |
| `M12-C4-D2B` (Đổi biến loại 1, loại 2, Múa cột) | 14 bài (4 TH, 6 VD, 4 VDC) | TH đến VDC | Mở rộng VD-VDC | Phần I, Phần II, Phần III |
| `M12-C4-D3` (Hàm ẩn, PTVP cấp 1, chọn hàm, BĐT tích phân) | 16 bài (6 VD, 10 VDC) | VD đến VDC | Mở rộng VD-VDC | Phần II, Phần III, ĐGNL |
| `M12-C4-D4` (Diện tích hình phẳng, thể tích thiết diện và tròn xoay) | 16 bài (4 NB, 4 TH, 5 VD, 3 VDC) | NB đến VDC | Chuẩn GDPT 2018 | Phần I, Phần II, Phần III |
| `M12-C4-D5` (Chuyển động thực tế và bài toán tích lũy) | 12 bài (2 TH, 6 VD, 4 VDC) | TH đến VDC | Chuẩn GDPT 2018 | Phần II, Phần III |

- **THPT từ 2025, HSA, V-ACT và TSA:** Phần II thường ra 1 câu chuyển động nhiều giai đoạn từ đồ thị $v(t)$ hoặc $a(t)$; Phần III rất hay ra diện tích/thể tích kiến trúc thực tế (cổng parabol, bồn dầu, trống gỗ); TSA khai thác mạnh PTVP cấp 1, múa cột hàm ẩn và bất đẳng thức tích phân.

### Điểm mù kỹ thuật cần lưu ý

1. **Tách biệt Chuẩn GDPT 2018 và Mở rộng VD-VDC:** Tránh làm học sinh trung bình ngợp vì PTVP/bất đẳng thức ngay từ đầu, đồng thời vẫn đủ chiều sâu cho mục tiêu 9+ và ĐGNL.
2. **Kỹ năng dựng hàm số từ mô hình hình học thực tế:** Cần có bài rèn riêng cách đặt hệ trục cho cổng parabol, elip, đường tròn từ kích thước thực tế (ví dụ parabol đỉnh $(0; h)$ qua $(\pm w/2; 0)$ có phương trình $y = h - \frac{4h}{w^2}x^2$).
3. **Cảnh báo lạm dụng kỹ thuật chọn hàm đặc biệt:** Chỉ dùng khi tập hàm thỏa giả thiết có vô số phần tử và phải thử lại toàn bộ giả thiết bằng Casio.
4. **Hiển thị `tabular-integration` trên mobile 375px:** Khóa chiều cao đồng bộ hai cột trên từng hàng bằng CSS Grid để mũi tên chéo không lệch hàng.
5. **Liên kết liên môn:** Nối sang Vật lí 12 (công chất khí $A = \int_{V_1}^{V_2} p(V)\,dV$ trong Nhiệt học) và Kinh tế vi mô (lợi nhuận tích lũy, thặng dư tiêu dùng).
