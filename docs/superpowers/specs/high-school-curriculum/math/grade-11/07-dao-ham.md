---
topicId: "math-11-ch07-derivatives"
subject: "math"
grade: 11
chapterNumber: 7
title: "Đạo hàm"
gdpt2018Textbooks:
  kntt: "Tập 2, Chương IX (Bài 31: Định nghĩa và ý nghĩa của đạo hàm; Bài 32: Các quy tắc tính đạo hàm; Bài 33: Đạo hàm cấp hai)"
  ctst: "Tập 2, Chương VII (Bài 1: Đạo hàm; Bài 2: Các quy tắc tính đạo hàm)"
  cd: "Tập 2, Chương VII (Bài 1: Định nghĩa đạo hàm. Ý nghĩa hình học của đạo hàm; Bài 2: Các quy tắc tính đạo hàm; Bài 3: Đạo hàm cấp hai)"
examWeight:
  thpt: "4% đến 6% trực tiếp (tính đạo hàm hàm hợp, tiếp tuyến, vận tốc và gia tốc tức thời), và là công cụ cốt lõi quyết định 25% đến 30% điểm Khảo sát hàm số và Tích phân Toán 12"
  hsa: "8% đến 10%"
  vact: "6% đến 8%"
  tsa: "8% đến 10%"
estimatedStudyHours: 16
prerequisites:
  - "math-11-ch04-limits-continuity"
  - "math-11-ch01-trigonometric-functions-equations"
  - "math-11-ch06-exponential-logarithmic-functions"
unlocks:
  - "math-12-ch01-monotonicity-extrema-optimization"
  - "math-12-ch04-antiderivatives-integrals"
  - "physics-11-ch01-velocity-acceleration"
  - "chemistry-11-reaction-rate"
---

# Chương 7. Đạo hàm

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu vừa đọc tới công thức giới hạn $\lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$ mà thấy hơi chùn tay, em hoàn toàn không đơn độc. Nhưng tin vui là em đã tiếp xúc với "máy đo đạo hàm" ngoài đời thực từ rất lâu rồi: đó chính là **đồng hồ tốc độ (công-tơ-mét)** trên xe máy hoặc ô tô.

Hãy hình dung em đi xe từ nhà đến trường dài $10\text{ km}$ hết $20$ phút. Tốc độ trung bình cả quãng đường là $30\text{ km/h}$, nhưng con số đó không hề cho biết ngay tại giây thứ $150$ em đang dừng đèn đỏ ($0\text{ km/h}$) hay đang chạy $45\text{ km/h}$. Muốn biết tốc độ ngay tại khoảnh khắc đó, kim đồng hồ phải đo quãng đường đi được trong một khoảng thời gian cực ngắn $\Delta t \to 0$. Con số giới hạn đó chính là **đạo hàm** $v(t) = s'(t)$. Và khi em tăng ga thấy người hơi ngả về sau, lực đẩy đó đo mức độ thay đổi của vận tốc theo thời gian, gọi là **đạo hàm cấp hai** (gia tốc tức thời $a(t) = v'(t) = s''(t)$).

Ví dụ rất thực tế: một ô tô thử nghiệm phanh chuyển động theo phương trình $s(t) = 20t - 2{,}5t^2$ (m), với $t$ tính bằng giây kể từ lúc đạp phanh. Chỉ cần một phép lấy đạo hàm, kỹ sư biết ngay vận tốc tức thời là $v(t) = s'(t) = 20 - 5t$ (m/s), gia tốc hãm là $a(t) = s''(t) = -5\text{ m/s}^2$, xe dừng hẳn khi $v(t) = 0 \Leftrightarrow t = 4$ giây và trượt thêm đúng $s(4) = 40\text{ m}$.

Trên hình vẽ, khi kéo điểm $M(x; f(x))$ trượt sát lại gần điểm $M_0(x_0; f(x_0))$, dây cát tuyến nối hai điểm quay dần và nằm khít vào đường **tiếp tuyến** tại $M_0$. Đó là lý do đạo hàm $f'(x_0)$ vừa đo tốc độ tức thời trong Vật lí, vừa là hệ số góc của tiếp tuyến trong Hình học. Nắm được hình ảnh trực quan này rồi, các quy tắc tính ở Phần 2 sẽ đi vào đầu rất tự nhiên.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
GDPT 2018 có hai điều chỉnh lớn ở Chương 7: (1) Đưa đầy đủ đạo hàm hàm mũ và hàm lôgarit $(e^x)', (a^x)', (\ln x)', (\log_a x)'$ xuống học ngay ở lớp 11; (2) Bỏ bài Vi phân ($dy = f'(x)dx$) khỏi phần bắt buộc.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 2, Chương IX (chương cuối lớp 11, học sau Quan hệ vuông góc và Xác suất). | Tập 2, Chương VII (ngay sau Mũ và Lôgarit, trước Quan hệ vuông góc). | Tập 2, Chương VII (ngay sau Mũ và Lôgarit, giống CTST). |
| Cấu trúc bài học | 3 bài (Bài 31, 32, 33). Tách riêng Bài 33 cho Đạo hàm cấp hai. | 2 bài (Bài 1, Bài 2). Gộp Đạo hàm cấp hai vào cuối Bài 2. | 3 bài (Bài 1, 2, 3). Tách riêng Bài 3 cho Đạo hàm cấp hai. |
| Cách tiếp cận | Dẫn từ 3 bài toán thực tế (vận tốc, dòng điện, tiếp tuyến) trước định nghĩa giới hạn. | Làm nổi bật trực quan cát tuyến quay thành tiếp tuyến và tăng trưởng quần thể. | Chú trọng quy trình tính đạo hàm hàm hợp nhiều tầng và ứng dụng hóa học, kinh tế. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Đừng học thuộc rời rạc từng dạng bài. Hãy đọc phần hiểu gốc vấn đề trong từng thẻ để nắm mạch suy luận chung, rồi đi từ Ví dụ 1 lên Ví dụ 3 để thấy cách tư duy mở rộng dần.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Định nghĩa đạo hàm, vận tốc và gia tốc tức thời" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định nghĩa $f'(x_0) = \lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$ thực chất chỉ là phép chia "độ thay đổi đầu ra" cho "độ thay đổi đầu vào" khi khoảng thay đổi co về $0$.
- Về ý nghĩa thực tế, nếu đầu ra là quãng đường $s(t)$, điện lượng $q(t)$ hay chi phí $C(x)$, đạo hàm cho biết tốc độ biến thiên tức thời (vận tốc $v(t) = s'(t)$, cường độ dòng điện $I(t) = q'(t)$, chi phí cận biên $C'(x)$), còn đạo hàm cấp hai $s''(t)$ cho biết gia tốc $a(t)$.
- Về sự tồn tại, muốn có đạo hàm tại $x_0$, đường đồ thị không những không được đứt gãy (tức là phải **liên tục** tại $x_0$) mà còn phải "mượt", tức độ dốc khi tiến vào $x_0$ từ bên trái ($f'(x_0^-)$) và từ bên phải ($f'(x_0^+)$) phải khớp nhau. Nếu đồ thị gập thành góc nhọn (như chữ V của $y = |x - 1|$), hàm liên tục nhưng không có đạo hàm tại đỉnh nhọn đó.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một vật chuyển động thẳng xác định bởi phương trình $s(t) = t^3 - 3t^2 + 9t$, trong đó $t$ tính bằng giây và $s$ tính bằng mét. Tính vận tốc và gia tốc tức thời của vật tại thời điểm $t = 2$ giây.

:::step-walkthrough
::step{number="1" title="Tính hàm vận tốc v(t) và gia tốc a(t)"}
Vận tốc tức thời là đạo hàm bậc nhất của quãng đường:
$$v(t) = s'(t) = 3t^2 - 6t + 9.$$
Gia tốc tức thời là đạo hàm của vận tốc:
$$a(t) = v'(t) = s''(t) = 6t - 6.$$
::
::step{number="2" title="Thay thời điểm t = 2 vào từng công thức"}
Tại $t = 2$:
- $v(2) = 3\cdot 2^2 - 6\cdot 2 + 9 = 9\text{ m/s}$.
- $a(2) = 6\cdot 2 - 6 = 6\text{ m/s}^2$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét xem hàm số $f(x) = \begin{cases} x^2 + 1 & \text{khi } x \ge 1 \\ 2x & \text{khi } x < 1 \end{cases}$ có đạo hàm tại $x_0 = 1$ hay không?

:::step-walkthrough
::step{number="1" title="Kiểm tra tính liên tục tại điểm nối x = 1"}
Ta có $f(1) = 1^2 + 1 = 2$, giới hạn phải $\lim_{x \to 1^+} f(x) = 2$ và giới hạn trái $\lim_{x \to 1^-} f(x) = 2\cdot 1 = 2$. Hai nhánh nối khớp nhau, nên hàm liên tục tại $x = 1$.
::
::step{number="2" title="So sánh đạo hàm phải và đạo hàm trái tại x = 1"}
- Khi $x \to 1^+$: $\lim_{x \to 1^+} \frac{(x^2 + 1) - 2}{x - 1} = \lim_{x \to 1^+} \frac{x^2 - 1}{x - 1} = \lim_{x \to 1^+}(x + 1) = 2$.
- Khi $x \to 1^-$: $\lim_{x \to 1^-} \frac{2x - 2}{x - 1} = 2$.
Hai độ dốc trái và phải bằng nhau và cùng bằng $2$, nên hàm số **có đạo hàm** tại $x_0 = 1$ và $f'(1) = 2$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Còn hàm số y = |x - 1| tại x = 1 thì sao?"}
Tại $x = 1$, $y(1) = 0$ và $\lim_{x \to 1}|x - 1| = 0$ nên hàm liên tục. Tuy nhiên đạo hàm phải là $\lim_{x \to 1^+}\frac{x - 1}{x - 1} = 1$, còn đạo hàm trái là $\lim_{x \to 1^-}\frac{-(x - 1)}{x - 1} = -1$. Vì $1 \neq -1$ nên đồ thị tạo góc nhọn và hàm **không có đạo hàm** tại $x = 1$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một chất điểm chuyển động theo quy luật $s(t) = -\frac{1}{3}t^3 + 3t^2 + 7t$ (m), với $t \ge 0$ tính bằng giây. Tính quãng đường chất điểm đi được kể từ lúc $t = 0$ đến thời điểm nó đạt vận tốc lớn nhất.

:::method-compare
::method-tab{title="Góc nhìn 1: Đọc đỉnh parabol của hàm vận tốc"}
Vận tốc tức thời là $v(t) = s'(t) = -t^2 + 6t + 7$.
Đồ thị $v(t)$ là một parabol bề lõm quay xuống dưới (vì hệ số $t^2$ là $-1 < 0$), nên vận tốc đạt cực đại tại đỉnh parabol:
$$t = -\frac{b}{2a} = -\frac{6}{2(-1)} = 3 \text{ giây}.$$
Quãng đường đi được từ $t = 0$ đến $t = 3$ là:
$$s(3) - s(0) = \left(-\frac{1}{3}\cdot 27 + 3\cdot 9 + 7\cdot 3\right) - 0 = -9 + 27 + 21 = 39\text{ m}.$$
::
::method-tab{title="Góc nhìn 2: Dùng đạo hàm cấp hai tìm lúc gia tốc đổi dấu"}
Khi $v(t)$ tăng tới đỉnh cực đại rồi bắt đầu giảm, tốc độ tăng của vận tốc (tức gia tốc $a(t) = v'(t)$) phải vừa chuyển từ dương sang âm, tức bằng $0$:
$$a(t) = s''(t) = -2t + 6 = 0 \Leftrightarrow t = 3 \text{ giây}.$$
Với $0 \le t < 3$, $a(t) > 0$ (xe tăng tốc); với $t > 3$, $a(t) < 0$ (xe giảm tốc). Vậy tại $t = 3$ vận tốc lớn nhất ($v(3) = 16\text{ m/s}$), cho quãng đường $s(3) = 39\text{ m}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Quy tắc tính đạo hàm và đạo hàm hàm hợp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đạo hàm hàm hợp $(f(u(x)))' = f'(u)\cdot u'(x)$ thực chất hoạt động giống hệt thao tác **bóc từng lớp vỏ hành từ ngoài vào trong**. Nếu $y$ phụ thuộc vào $u$ và $u$ phụ thuộc vào $x$, thì khi $x$ nhích lên một chút, $u$ thay đổi gấp $u'(x)$ lần, kéo theo $y$ thay đổi gấp $f'(u)$ lần sự thay đổi của $u$. Nhân các tỉ số khuếch đại từ lớp ngoài cùng vào tận biến $x$ bên trong, em không bao giờ bỏ sót $u'(x)$.

Bên cạnh đó, hãy tách rạch ròi hai công thức rất hay bị viết lẫn ở lớp 11:
- **Biến nằm ở cơ số** ($x^n$, số mũ $n$ đứng yên): $(x^n)' = n x^{n-1}$.
- **Biến nằm ở số mũ** ($a^x$, cơ số $a$ đứng yên): $(a^x)' = a^x \ln a$ (riêng với cơ số $e$ thì $\ln e = 1$ nên $(e^x)' = e^x$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính đạo hàm của hai hàm số: $y = \frac{2x - 1}{x + 3}$ (với $x \neq -3$) và $y = 3^x - \ln(2x + 1)$ (với $x > -\frac{1}{2}$).

:::step-walkthrough
::step{number="1" title="Tính đạo hàm phân thức bậc nhất trên bậc nhất"}
Áp dụng quy tắc $\left(\frac{ax+b}{cx+d}\right)' = \frac{ad - bc}{(cx+d)^2}$ (hoặc dùng quy tắc thương $(u/v)' = \frac{u'v - uv'}{v^2}$):
$$y' = \frac{2\cdot 3 - (-1)\cdot 1}{(x + 3)^2} = \frac{7}{(x + 3)^2}.$$
::
::step{number="2" title="Tính đạo hàm hàm mũ và hàm hợp lôgarit"}
Áp dụng $(3^x)' = 3^x \ln 3$ và $(\ln u)' = \frac{u'}{u}$ với $u = 2x + 1$ ($u' = 2$):
$$y' = 3^x \ln 3 - \frac{2}{2x + 1}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính đạo hàm và rút gọn thành dạng nhân tử (để sẵn sàng xét dấu ở lớp 12) cho hai hàm số:
1. $y = \sin^3(2x + 1)$.
2. $y = (x + 1)e^{-2x}$.

:::step-walkthrough
::step{number="1" title="Bóc 3 lớp vỏ của hàm y = sin^3(2x + 1)"}
Nhìn từ ngoài vào trong có 3 lớp: $u^3 \to \sin v \to (2x + 1)$. Nhân đạo hàm từng lớp:
$$y' = 3\sin^2(2x + 1) \cdot \cos(2x + 1) \cdot 2 = 6\sin^2(2x + 1)\cos(2x + 1).$$
::
::step{number="2" title="Dùng đạo hàm tích và đặt nhân tử chung e^(-2x)"}
Áp dụng $(uv)' = u'v + uv'$ với $u = x + 1$ và $v = e^{-2x}$ (chú ý $(e^{-2x})' = -2e^{-2x}$):
$$y' = 1\cdot e^{-2x} + (x + 1)\cdot (-2e^{-2x}) = e^{-2x}(1 - 2x - 2) = (-2x - 1)e^{-2x}.$$
Dạng nhân tử này giúp nhìn ngay nghiệm $y' = 0 \Leftrightarrow x = -\frac{1}{2}$ vì $e^{-2x} > 0$.
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm tra nhanh công thức đạo hàm vừa rút gọn"}
1. Chuyển máy sang chế độ Radian (`SHIFT MENU -> 2 -> 2`) nếu có hàm lượng giác.
2. Để kiểm tra đạo hàm $g(x) = (-2x - 1)e^{-2x}$ của $f(x) = (x + 1)e^{-2x}$, bấm `SHIFT ∫` nhập $\left.\frac{d}{dx}\left((X + 1)e^{-2X}\right)\right|_{X=1{,}7} - (-2\cdot 1{,}7 - 1)e^{-2\cdot 1{,}7}$.
3. Nếu kết quả xấp xỉ $0$ (cỡ $10^{-10}$), em chắc chắn 100% không thiếu $u'(x)$ hay nhầm dấu!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tính đạo hàm rút gọn của hàm số $y = \ln\left(x + \sqrt{x^2 + 1}\right)$ và giải phương trình $y' = \frac{1}{2}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Bóc lớp hàm hợp rồi rút gọn phân thức"}
Nhận xét $x + \sqrt{x^2 + 1} > x + |x| \ge 0$ với mọi $x \in \mathbb{R}$ nên hàm xác định trên toàn $\mathbb{R}$.
Đặt $u = x + \sqrt{x^2 + 1}$, áp dụng $(\ln u)' = \frac{u'}{u}$ và $(\sqrt{v})' = \frac{v'}{2\sqrt{v}}$:
$$u' = 1 + \frac{2x}{2\sqrt{x^2 + 1}} = 1 + \frac{x}{\sqrt{x^2 + 1}} = \frac{\sqrt{x^2 + 1} + x}{\sqrt{x^2 + 1}}.$$
Chia $u'$ cho $u = x + \sqrt{x^2 + 1}$, nhân tử chung ở tử và mẫu triệt tiêu gọn gàng:
$$y' = \frac{u'}{u} = \frac{1}{\sqrt{x^2 + 1}}.$$
Giải $y' = \frac{1}{2} \Leftrightarrow \sqrt{x^2 + 1} = 2 \Leftrightarrow x^2 = 3 \Leftrightarrow x = \pm\sqrt{3}$.
::
::method-tab{title="Góc nhìn 2: Mũ hóa kết hợp tính chẵn lẻ"}
Từ $y = \ln\left(x + \sqrt{x^2 + 1}\right)$ suy ra $e^y = x + \sqrt{x^2 + 1}$, và lấy nghịch đảo (trục căn thức):
$$e^{-y} = \frac{1}{\sqrt{x^2 + 1} + x} = \sqrt{x^2 + 1} - x.$$
Trừ hai đẳng thức $e^y - e^{-y} = 2x$, rồi đạo hàm hai vế theo $x$ (nhớ nhân $y'$ theo hàm hợp):
$$(e^y + e^{-y}) y' = 2.$$
Mặt khác cộng hai đẳng thức cho $e^y + e^{-y} = 2\sqrt{x^2 + 1}$, thay vào được ngay:
$$2\sqrt{x^2 + 1} \cdot y' = 2 \Leftrightarrow y' = \frac{1}{\sqrt{x^2 + 1}}.$$
Kết quả là hàm chẵn nên nghiệm $x = \pm\sqrt{3}$ xuất hiện theo cặp đối xứng!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đạo hàm cấp hai và quy luật đạo hàm cấp cao" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đạo hàm cấp hai $f''(x)$ đơn giản là lấy đạo hàm một lần nữa của $f'(x)$. Khi cần tính đạo hàm cấp rất cao (như $f^{(2025)}$), không ai tính tay $2025$ lần cả: ta tính $3$ hoặc $4$ bước đầu tiên để lộ ra **quy luật lặp chu kỳ** (như $\sin, \cos$ quay vòng sau mỗi $4$ bước) hoặc **quy luật giai thừa** (như $\frac{1}{ax+b}$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính đạo hàm cấp hai $y''$ của hàm số $y = x^4 - 2x^3 + 5x$ tại $x = 1$, và tính $y''$ của hàm số $y = e^{2x}$.

:::step-walkthrough
::step{number="1" title="Tính đạo hàm cấp một rồi cấp hai cho đa thức"}
Với $y = x^4 - 2x^3 + 5x$:
$$y' = 4x^3 - 6x^2 + 5 \implies y'' = 12x^2 - 12x.$$
Thay $x = 1$ vào $y''$ được $y''(1) = 12(1)^2 - 12(1) = 0$.
::
::step{number="2" title="Tính đạo hàm cấp hai cho hàm mũ"}
Với $y = e^{2x}$, mỗi lần đạo hàm nhân thêm hệ số $2$ ở trong mũ:
$$y' = 2e^{2x} \implies y'' = 4e^{2x}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong Vật lí 11, li độ dao động điều hòa có dạng $y = A\cos(\omega t + \varphi)$ (với $A, \omega, \varphi$ là hằng số). Chứng minh rằng $y'' + \omega^2 y = 0$ với mọi $t$.

:::step-walkthrough
::step{number="1" title="Tính đạo hàm cấp một (vận tốc) theo biến t"}
Đặt $u = \omega t + \varphi$, ta có $u' = \omega$ và $(\cos u)' = -\sin u \cdot u'$:
$$y' = -A\omega \sin(\omega t + \varphi).$$
::
::step{number="2" title="Tính đạo hàm cấp hai (gia tốc) và cộng kiểm tra"}
Tiếp tục đạo hàm một lần nữa với $(\sin u)' = \cos u \cdot u'$:
$$y'' = -A\omega^2 \cos(\omega t + \varphi) = -\omega^2 \cdot \left[A\cos(\omega t + \varphi)\right] = -\omega^2 y.$$
Chuyển vế ta thu được ngay $y'' + \omega^2 y = 0$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Cho y = (x + 1)e^x, kiểm tra xem y'' - 2y' + y bằng bao nhiêu"}
Ta có $y' = e^x + (x + 1)e^x = (x + 2)e^x$, và $y'' = e^x + (x + 2)e^x = (x + 3)e^x$.
Thay vào: $y'' - 2y' + y = [(x + 3) - 2(x + 2) + (x + 1)]e^x = 0 \cdot e^x = 0$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $f(x) = \sin\left(2x + \frac{\pi}{6}\right)$. Tính giá trị đạo hàm cấp $2025$ của $f$ tại điểm $x = 0$, tức là tính $f^{(2025)}(0)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính 4 bước đầu để bắt chu kỳ lặp"}
Tính lần lượt các đạo hàm đầu tiên của $f(x) = \sin\left(2x + \frac{\pi}{6}\right)$:
- $f'(x) = 2\cos\left(2x + \frac{\pi}{6}\right)$.
- $f''(x) = -2^2\sin\left(2x + \frac{\pi}{6}\right)$.
- $f'''(x) = -2^3\cos\left(2x + \frac{\pi}{6}\right)$.
- $f^{(4)}(x) = 2^4\sin\left(2x + \frac{\pi}{6}\right) = 2^4 f(x)$.
Sau đúng $4$ lần đạo hàm, hàm $\sin$ quay lại đúng dạng ban đầu, chỉ nhân thêm $2^4$.
Vì $2025 = 4 \cdot 506 + 1$, hàm $f^{(2025)}(x)$ có cùng dạng lượng giác với $f'(x)$:
$$f^{(2025)}(x) = 2^{2025}\cos\left(2x + \frac{\pi}{6}\right) \implies f^{(2025)}(0) = 2^{2025}\cos\frac{\pi}{6} = 2^{2024}\sqrt{3}.$$
::
::method-tab{title="Góc nhìn 2: Dùng phép cộng góc phần tư cho mỗi lần đạo hàm"}
Vì $\cos u = \sin\left(u + \frac{\pi}{2}\right)$, mỗi lần lấy đạo hàm hàm $\sin(2x + \alpha)$ cho $2\cos(2x + \alpha) = 2\sin\left(2x + \alpha + \frac{\pi}{2}\right)$.
Tức là mỗi lần đạo hàm thì góc cộng thêm $\frac{\pi}{2}$ và nhân thêm $2$. Sau $n$ lần:
$$f^{(n)}(x) = 2^n \sin\left(2x + \frac{\pi}{6} + n\frac{\pi}{2}\right).$$
Với $n = 2025$, thay $2025\frac{\pi}{2} = 1012\pi + \frac{\pi}{2}$ (bỏ số chẵn lần $\pi$):
$$f^{(2025)}(0) = 2^{2025}\sin\left(\frac{\pi}{6} + \frac{\pi}{2}\right) = 2^{2025}\sin\frac{2\pi}{3} = 2^{2025}\cdot\frac{\sqrt{3}}{2} = 2^{2024}\sqrt{3}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 4: Phương trình tiếp tuyến của đồ thị hàm số" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một đường thẳng tiếp xúc đồ thị $(C): y = f(x)$ tại tiếp điểm $N(x_0; f(x_0))$ có hệ số góc đúng bằng đạo hàm $k = f'(x_0)$, nên phương trình luôn có một khuôn duy nhất:
$$y = f'(x_0)(x - x_0) + f(x_0).$$
Toàn bộ các bài toán tiếp tuyến chỉ khác nhau ở dữ kiện cho sẵn để em đi tìm $x_0$:
- **"Tại điểm $M(x_0; y_0)$":** Em đã có sẵn $x_0$, chỉ việc thay thẳng vào công thức.
- **"Biết hệ số góc $k$" (hoặc song song, vuông góc với $d$):** Em giải $f'(x_0) = k$ để tìm $x_0$ (nhớ loại đường trùng nếu đề bảo song song).
- **"Đi qua điểm $A(x_A; y_A)$":** Chưa biết $x_0$ nằm đâu trên đường cong (kể cả khi $A$ nằm trên đồ thị, tiếp tuyến vẽ từ một chỗ khác vẫn có thể kéo dài đi qua $A$). Em phải thay tọa độ $(x_A; y_A)$ vào phương trình tiếp tuyến tổng quát rồi giải phương trình theo ẩn $x_0$: $y_A = f'(x_0)(x_A - x_0) + f(x_0)$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Viết phương trình tiếp tuyến của đồ thị hàm số $(C): y = x^3 - 3x + 1$ tại điểm có hoành độ $x_0 = 2$.

:::step-walkthrough
::step{number="1" title="Tìm tung độ tiếp điểm y_0 và hệ số góc k"}
Với $x_0 = 2$:
- $y_0 = 2^3 - 3\cdot 2 + 1 = 3$.
- $y' = 3x^2 - 3 \implies k = y'(2) = 3\cdot 2^2 - 3 = 9$.
::
::step{number="2" title="Lắp vào phương trình tiếp tuyến"}
$$y = 9(x - 2) + 3 \Leftrightarrow y = 9x - 15.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Viết phương trình tiếp tuyến của đồ thị $(C): y = \frac{2x + 1}{x - 1}$ biết tiếp tuyến song song với đường thẳng $d: y = -3x - 1$.

:::step-walkthrough
::step{number="1" title="Giải phương trình hệ số góc để tìm các ứng viên x_0"}
Đạo hàm $y' = \frac{2(-1) - 1\cdot 1}{(x - 1)^2} = \frac{-3}{(x - 1)^2}$ ($x \neq 1$).
Vì tiếp tuyến song song với $d: y = -3x - 1$, hệ số góc phải bằng $-3$:
$$\frac{-3}{(x_0 - 1)^2} = -3 \Leftrightarrow (x_0 - 1)^2 = 1 \Leftrightarrow x_0 = 2 \text{ hoặc } x_0 = 0.$$
::
::step{number="2" title="Viết tiếp tuyến và loại đường trùng với d"}
- Với $x_0 = 2$: $y_0 = \frac{5}{1} = 5$, tiếp tuyến là $y = -3(x - 2) + 5 \Leftrightarrow y = -3x + 11$ (nhận vì song song $d$).
- Với $x_0 = 0$: $y_0 = \frac{1}{-1} = -1$, tiếp tuyến là $y = -3(x - 0) - 1 \Leftrightarrow y = -3x - 1$ (**loại** vì trùng khít với đường thẳng $d$!).
Vậy chỉ có duy nhất một tiếp tuyến thỏa mãn là $y = -3x + 11$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho đồ thị $(C): y = x^3 - 3x^2 + 2$ và điểm $M(2; -2)$. Viết phương trình tất cả các tiếp tuyến của $(C)$ **đi qua** điểm $M$, từ đó tính tổng các hệ số góc của chúng.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập phương trình theo ẩn tiếp điểm x_0"}
Ta có $f'(x) = 3x^2 - 6x$. Gọi $N(x_0; x_0^3 - 3x_0^2 + 2)$ là tiếp điểm. Phương trình tiếp tuyến tại $N$ là:
$$y = (3x_0^2 - 6x_0)(x - x_0) + x_0^3 - 3x_0^2 + 2.$$
Vì tiếp tuyến **đi qua** $M(2; -2)$, thay $x = 2, y = -2$ vào phương trình:
$$-2 = (3x_0^2 - 6x_0)(2 - x_0) + x_0^3 - 3x_0^2 + 2 \Leftrightarrow 2x_0^3 - 9x_0^2 + 12x_0 - 4 = 0.$$
Thấy $x_0 = 2$ là nghiệm (do $M \in (C)$), chia đa thức cho $(x_0 - 2)$:
$$(x_0 - 2)(2x_0^2 - 5x_0 + 2) = 0 \Leftrightarrow (x_0 - 2)^2(2x_0 - 1) = 0 \Leftrightarrow x_0 = 2 \text{ hoặc } x_0 = \frac{1}{2}.$$
- Với $x_0 = 2$: $k_1 = f'(2) = 0$, được tiếp tuyến $d_1: y = -2$.
- Với $x_0 = \frac{1}{2}$: $y_0 = \frac{11}{8}$, $k_2 = f'\left(\frac{1}{2}\right) = -\frac{9}{4}$, được tiếp tuyến $d_2: y = -\frac{9}{4}x + \frac{5}{2}$.
Tổng hệ số góc là $k_1 + k_2 = -\frac{9}{4} = -2{,}25$.
::
::method-tab{title="Góc nhìn 2: Dùng điều kiện nghiệm kép theo hệ số góc k"}
Đường thẳng qua $M(2; -2)$ có hệ số góc $k$ mang dạng $d: y = k(x - 2) - 2$.
Xét phương trình hoành độ giao điểm với $(C)$:
$$x^3 - 3x^2 + 2 = k(x - 2) - 2 \Leftrightarrow x^3 - 3x^2 + 4 - k(x - 2) = 0.$$
Vì $x = 2$ là nghiệm của $x^3 - 3x^2 + 4$, tách nhân tử chung:
$$(x - 2)(x^2 - x - 2 - k) = 0.$$
Đồ thị bậc ba tiếp xúc với $d$ khi phương trình có **nghiệm kép**, xảy ra hai khả năng:
- $x = 2$ là nghiệm kép (tức $x = 2$ cũng thỏa $x^2 - x - 2 - k = 0$): $4 - 2 - 2 - k = 0 \Rightarrow k_1 = 0$.
- Tam thức $x^2 - x - 2 - k = 0$ tự có nghiệm kép: $\Delta = 1 - 4(-2 - k) = 9 + 4k = 0 \Rightarrow k_2 = -\frac{9}{4}$.
Tổng các hệ số góc ra ngay $-\frac{9}{4}$ mà không cần khai triển đa thức dài!
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nghiệm x_0 và hệ số góc bằng phím d/dx"}
1. Giải $2x_0^3 - 9x_0^2 + 12x_0 - 4 = 0$ bằng `MENU 9 -> 2 -> 3`, máy báo $x_1 = 2$ và $x_2 = 0{,}5$.
2. Bấm `SHIFT ∫` nhập $\left.\frac{d}{dx}(x^3 - 3x^2 + 2)\right|_{x=0{,}5}$, máy trả về `-2.25` (khớp $-\frac{9}{4}$). Với $x = 2$, máy trả về `0`.
3. Kiểm tra nhanh đường $y = -2{,}25x + 2{,}5$: thay $x = 2$ ra đúng $y = -2$ (qua $M$).
::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Ở Chương 7, chỉ cần thiếu một nhân tử nhỏ hoặc quên đổi đơn vị góc trên máy tính là cả bài toán dài phía sau sẽ lệch số. Em hãy rà lại bốn chỗ rất hay vướng dưới đây:

::trap-alert{title="Vướng 1: Quên nhân thêm u'(x) khi đạo hàm hàm hợp"}
Đây là lỗi phổ biến nhất ở lớp 11: viết $(\sin 2x)' = \cos 2x$ (thiếu số $2$), $(e^{x^2})' = e^{x^2}$ (thiếu $2x$), hay $(\ln(2x + 1))' = \frac{1}{2x + 1}$ (thiếu số $2$ trên tử). Cách tự gỡ trong 5 giây: sau khi đạo hàm xong, hãy tự hỏi "bên trong cái vỏ ngoài cùng là biểu thức gì?" và kiểm tra bằng phím $\frac{d}{dx}$ trên máy tính tại một điểm bất kỳ như $x = 1{,}7$.
::

::trap-alert{title="Vướng 2: Đánh đồng tiếp tuyến 'tại M' với tiếp tuyến 'đi qua M'"}
Trong Ví dụ 3 Dạng 4, dù điểm $M(2; -2)$ nằm ngay trên đồ thị $(C)$, câu hỏi "tiếp tuyến **tại** $M$" chỉ có đúng $1$ đường ($y = -2$), còn "tiếp tuyến **đi qua** $M$" có tới $2$ đường ($y = -2$ và $y = -\frac{9}{4}x + \frac{5}{2}$). Ngoài ra, với bài toán "song song với đường thẳng $d$", khi tìm được phương trình tiếp tuyến nhớ nhìn lại hệ số tự do để loại ngay trường hợp trùng khít với $d$.
::

::trap-alert{title="Vướng 3: Nhầm (a^x)' sang công thức (x^n)' và đặt sai vị trí ln a"}
Không ít bạn viết nhầm $(2^x)' = x\cdot 2^{x-1}$ vì lấy công thức lũy thừa áp sang hàm mũ. Hãy nhớ quy tắc phân biệt: biến nằm dưới chân là $n x^{n-1}$, biến nằm trên mũ là $a^x \ln a$. Đồng thời nhớ cặp vị trí của $\ln a$: $(a^x)' = a^x \cdot \ln a$ ($\ln a$ nằm ở **tử**), còn $(\log_a x)' = \frac{1}{x \cdot \ln a}$ ($\ln a$ nằm ở **mẫu**).
::

::trap-alert{title="Vướng 4: Để máy tính ở chế độ Độ (DEG) khi bấm đạo hàm lượng giác, hoặc nhầm liên tục với có đạo hàm"}
Công thức $(\sin x)' = \cos x$ chỉ đúng khi $x$ đo bằng **radian** (nếu dùng độ thì phải nhân thêm $\frac{\pi}{180}$). Luôn nhìn góc trên màn hình máy tính xem đã hiện chữ `R` chưa trước khi bấm $\frac{d}{dx}$. Ngoài ra, nhớ rằng có đạo hàm tại $x_0$ thì chắc chắn liên tục tại $x_0$, nhưng chiều ngược lại không đúng (ví dụ $y = |x - 1|$ liên tục tại $x = 1$ nhưng có góc nhọn nên không có đạo hàm).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ mẫu trình bày sư phạm, đặc tả khối tương tác, ma trận đề thi và các điểm mù kỹ thuật cho đội ngũ Ahademy.

### Mẫu trình bày nội dung tối ưu cho Chương 7

1. **Hoạt ảnh "Cát tuyến biến thành Tiếp tuyến":** Cho học sinh kéo điểm $M(x_0 + h; f(x_0 + h))$ trượt sát về $M_0(x_0; f(x_0))$ trên parabol $y = x^2$, hiển thị trực tiếp $\frac{(x_0+h)^2 - x_0^2}{h} = 2x_0 + h \to 2x_0$.
2. **Bảng 2 cột "Hàm cơ bản $x$" và "Hàm hợp $u(x)$" theo cơ chế bóc vỏ hành (`Chain Rule`):** Ví dụ $y = \sin^3(2x^2 + 1)$ tách rõ 3 lớp vỏ `Lũy thừa bậc 3` $\to$ `Hàm sin` $\to$ `Đa thức 2x^2 + 1`.
3. **Thẻ đối chiếu dứt khoát `(x^n)'` với `(a^x)'`:** Đặt cạnh nhau để khóa sự khác biệt giữa biến ở cơ số và biến ở số mũ.
4. **Cây quyết định 3 nhánh cho `BackwardTree` Tiếp tuyến:** Nhánh `Tại điểm M_0` (có sẵn $x_0$); Nhánh `Biết hệ số góc k` (giải $f'(x_0) = k$, loại đường trùng); Nhánh `Đi qua điểm A` (giải $y_A = f'(x_0)(x_A - x_0) + f(x_0)$ lấy mọi $x_0$).

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `ComarkMarkdownRenderer` hỗ trợ tốt bảng 2 cột và cảnh báo; `StemMarkdownRenderer` hỗ trợ $f'(x), f''(x), y^{(n)}, \ln, \log, \sin, \cos$; `math-2d` vẽ được đồ thị tĩnh kèm 2 tiếp tuyến qua $M(2; -2)$.
  - Giới hạn: `math-2d` chưa hỗ trợ kéo $x_0$ và $h$ trực tiếp để thấy cát tuyến xoay thành tiếp tuyến kèm tam giác độ dốc $\Delta y / \Delta x$, và chưa có hai khung đồ thị đồng bộ $y = f(x)$ với $y = f'(x)$ (`linkedDerivativePlot`). Bộ `stem-math-tokens.ts` thiếu ký hiệu gạch đứng thế cận `\Big|_{x=x_0}` co giãn theo chiều cao phân số $\frac{d}{dx}$.

- **Đặc tả khối mới `tangent-secant-lab`:**

````markdown
```tangent-secant-lab
{
  "expression": "x^3 - 3*x^2 + 2",
  "derivativeExpression": "3*x^2 - 6*x",
  "xDomain": [-1.5, 3.5],
  "yDomain": [-4, 4],
  "initialX0": 0.5,
  "initialH": 1.2,
  "showSecant": true,
  "showTangent": true,
  "showSlopeTriangle": true,
  "linkedDerivativePlot": true,
  "pinPoints": [
    { "x": 2, "y": -2, "label": "M(2; -2)" }
  ]
}
```
````

- **Đặc tả khối mới `::chain-rule-peel` (bóc từng lớp hàm hợp):**

```markdown
::chain-rule-peel{expression="y = \\sin^3(2x^2 + 1)"}
- Lớp ngoài (Lũy thừa bậc 3): `u^3 -> 3u^2` cho `3\\sin^2(2x^2 + 1)`
- Lớp giữa (Hàm sin): `\\sin(v) -> \\cos(v)` cho `\\cos(2x^2 + 1)`
- Lớp trong (Đa thức): `(2x^2 + 1)'` cho `4x`
- Kết quả nhân 3 lớp: `y' = 12x \\sin^2(2x^2 + 1)\\cos(2x^2 + 1)`
::
```

### Liên kết đề thi chuẩn hóa và khung sinh bài tập tương tự

- **Các bộ bài tập tương tự phân tầng:**
  - Bộ 1 (Phản xạ hàm hợp): cùng lõi $u(x) = x^2 - 3x + 1$ bọc ngoài lần lượt bởi $\sqrt{u}$, $\sin u$, $e^u$, $\ln u$, kèm bước kiểm tra Casio.
  - Bộ 2 (Đối xứng Tại điểm / Đi qua điểm): trên cùng một đồ thị $y = ax^3 + bx^2 + c$, sinh cặp câu hỏi tiếp tuyến **tại** $M(x_0; y_0)$ và biến thể `whatIfTwist` hỏi mọi tiếp tuyến **đi qua** $M(x_0; y_0)$.
  - Bộ 3 (Đạo hàm thực tế): xoay vòng chuyển động bậc ba ($v_{\max}$ tại $s''(t) = 0$), dao động điều hòa ($a_{\max} = \omega^2 A$), và nồng độ thuốc $C(t) = te^{-0{,}5t}$.

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I (đạo hàm mũ/lôgarit/lượng giác hoặc tiếp tuyến), lồng vào chuyển động Phần II/III ($v = s', a = v'$), và là nền tảng toàn bộ Khảo sát hàm số, Tối ưu thực tế lớp 12. | 4% đến 6% trực tiếp; đòn bẩy cho 25% đến 30% Giải tích 12. |
| ĐGNL HSA | Tiếp tuyến đi qua điểm ngoài đồ thị, đạo hàm hàm hợp mũ lôgarit, chuyển động kết hợp đạo hàm cấp hai. | 8% đến 10% (TH đến VD). |
| ĐGNL V-ACT | Đạo hàm tại điểm, bất phương trình $f'(x) \le 0$, tiếp tuyến biết hệ số góc, tốc độ biến thiên thực tế. | 6% đến 8% (NB đến VD). |
| ĐGTD TSA | Đạo hàm cấp cao $y^{(n)}$, đạo hàm hàm hợp trừu tượng $g(x) = f(x^2 - 2x)$ (cầu nối Toán 12), tiếp tuyến cắt trục tọa độ. | 8% đến 10% (TH đến VDC). |

### Điểm mù kỹ thuật, UX và liên môn cần lưu ý

1. **Lệch pha lịch học giữa Toán 11 KNTT và Vật lí 11 / Hóa học 11:** Trong bộ KNTT, Đạo hàm nằm ở tận Chương IX cuối học kỳ 2, trong khi Vật lí 11 dùng $v = x'$, $a = v'$ ngay từ Chương I tháng 9 và Hóa 11 dùng tốc độ phản ứng tức thời. Cần một mô-đun tăng tốc Đạo hàm 15 phút gắn sẵn từ đầu năm cho học sinh KNTT.
2. **Thiếu bước rút gọn $f'(x)$ thành dạng nhân tử:** Học sinh hay tính đúng $(u/v)'$ nhưng để tử số rời rạc không gom thừa số chung (như $e^x$). Mọi lời giải mẫu cần có dòng cuối "Dạng rút gọn chuẩn để xét dấu" làm bàn đạp lên Toán 12.
3. **Đồ thị kép $f(x)$ và $f'(x)$ trên điện thoại 375px:** Khi `linkedDerivativePlot: true`, trên mobile cần xếp dọc hai đồ thị với **chung một trục hoành $Ox$ thẳng hàng theo chiều dọc** và đường gióng dọc đồng bộ khi chạm ngón tay.
4. **Sinh phương án nhiễu có chủ đích (diagnostic distractors):** Ngoài đáp án đúng (A), thiết kế 3 nhiễu (B) quên nhân $u'(x)$, (C) sai dấu trừ ở $(\cos u)'$ hoặc $(1/u)'$, (D) nhầm vị trí $\ln a$ từ tử xuống mẫu để hệ thống bắt đúng lỗ hổng nhận thức.
5. **Cầu nối sang Toán 12 Chương I:** Cuối chương gắn bài đọc ngắn "Tại sao đỉnh đồi luôn có tiếp tuyến nằm ngang ($f'(x_0) = 0$)?" để chuyển sang tư duy cực trị và tối ưu hóa.
