---
topicId: math-12-ch01-ung-dung-dao-ham
subject: math
grade: 12
chapterNumber: 1
title: Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số
gdpt2018Textbooks:
  kntt: "Chương I (Bài 1 đến Bài 5): Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số"
  ctst: "Chương I (Bài 1 đến Bài 4): Ứng dụng đạo hàm để khảo sát hàm số"
  cd: "Chương I (Bài 1 đến Bài 4): Ứng dụng đạo hàm để khảo sát và vẽ đồ thị của hàm số"
examWeight:
  thptQuocGia: "25% đến 30% tổng điểm (thường 3 đến 4 câu Phần I, 1 đến 2 câu Phần II Đúng/Sai, 1 đến 2 câu Phần III Trả lời ngắn về tối ưu thực tế hoặc tham số)"
  hsa: "18% đến 22% phần Tư duy định lượng"
  vact: "15% đến 20% phần Toán học"
  tsa: "20% đến 25% phần Tư duy Toán học"
estimatedStudyHours: 24
prerequisites:
  - math-10-ch03-ham-so-bac-hai
  - math-11-ch05-gioi-han-ham-so-lien-tuc
  - math-11-ch09-dao-ham
unlocks:
  - math-12-ch04-nguyen-ham-tich-phan
  - math-12-ch05-phuong-phap-toa-do-oxyz
  - physics-12-dao-dong-song-dien-xoay-chieu
---

# Chương 1: Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số

## 1. Bắt đầu nhẹ nhàng: Đạo hàm thực ra chỉ là chiếc đồng hồ đo độ dốc

Ở lớp 11, khi mới gặp công thức giới hạn của đạo hàm $f'(x_0)$, nhiều bạn cảm thấy khá trừu tượng. Sang đầu lớp 12, mọi thứ trở nên rõ ràng hơn rất nhiều: đạo hàm không còn là phép tính rời rạc nữa, mà biến thành **chiếc đồng hồ đo độ dốc** giúp em nhìn thấu dáng đi của một đồ thị từ trái sang phải.

Hãy hình dung em đang đạp xe trên một cung đường đồi núi vẽ theo đường cong $y = f(x)$:

- Khi đồng hồ báo **$f'(x) > 0$**, em đang **leo dốc** (đồ thị đi lên, hàm số đồng biến).
- Khi đồng hồ báo **$f'(x) < 0$**, em đang **đổ dốc** (đồ thị đi xuống, hàm số nghịch biến).
- Khi em chạm tới đỉnh đồi hoặc đáy thung lũng trơn mượt, ghi đông xe nằm ngang trong tích tắc nên độ dốc bằng $0$ ($f'(x_0) = 0$) và dấu độ dốc đổi chiều ngay khi vượt qua điểm đó. Tuy nhiên, nếu gặp một chóp nhọn như đồ thị $y = |x|$, bánh xe vẫn đổi chiều từ xuống dốc sang lên dốc dù đạo hàm không xác định tại đỉnh nhọn.
- Còn nếu con đường chạy dài ra vô tận và càng lúc càng bám sát một hàng rào thẳng tắp (thẳng đứng, nằm ngang hoặc nghiêng chéo), hàng rào đó chính là **đường tiệm cận**.

Nhờ chiếc đồng hồ độ dốc này, những bài toán rất thực tế như "chọn kích thước chiếc hộp để tốn ít bìa carton nhất" hay "đặt giá vé bao nhiêu để doanh thu cao nhất" đều giải quyết được gọn ghẽ chỉ bằng một phương trình $f'(x) = 0$ thay vì phải cắt thử hàng trăm mẫu.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
So với chương trình 2006 cũ, GDPT 2018 có hai thay đổi lớn: đưa **tiệm cận xiên** và **hàm phân thức bậc hai trên bậc nhất** quay lại trọng tâm, đồng thời bỏ mục khảo sát riêng hàm trùng phương $y = ax^4 + bx^2 + c$ (dù hàm bậc bốn vẫn có thể gặp trong bài tập đơn điệu, cực trị và hàm hợp).

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 5 bài. Tách riêng Bài 5 cho Ứng dụng đạo hàm giải quyết vấn đề thực tiễn. | 4 bài. Lồng bài toán thực tiễn vào từng bài và hoạt động GeoGebra. | 4 bài. Nhấn mạnh quy trình lập bảng biến thiên và đọc đồ thị. |
| Cách dạy cực trị | Gộp chung Bài 1 với Tính đơn điệu, dùng bảng biến thiên làm dấu hiệu thống nhất. | Gộp chung Bài 1, bổ sung nhận xét điểm không có đạo hàm vẫn đạt cực trị. | Tách rõ dấu hiệu đổi dấu $f'(x)$ qua $x_0$, hạn chế lạm dụng đạo hàm cấp 2. |
| Định nghĩa tiệm cận xiên | Tính $a = \lim_{x \to \pm\infty} \frac{f(x)}{x}$ và $b = \lim_{x \to \pm\infty} [f(x) - ax]$, kết hợp chia đa thức. | Ưu tiên tách phần nguyên $f(x) = ax + b + \frac{r}{px+q}$ trước công thức giới hạn. | Định nghĩa $\lim_{x \to \pm\infty} [f(x) - (ax+b)] = 0$, sau đó hướng dẫn chia đa thức nhanh. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ dạng bài bên dưới, em hãy đọc phần **Hiểu gốc vấn đề** để nắm mạch suy luận tự nhiên trước khi xem lời giải của ba ví dụ từ khởi động đến thử thách. Hiểu được gốc rễ rồi, gặp đề biến tấu thế nào em cũng tự lần ra được hướng đi.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Tính đơn điệu của hàm số" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn biết một hàm số đang đi lên hay đi xuống trên một khoảng, ta chỉ cần nhìn dấu của đạo hàm $f'(x)$ trên khoảng đó. Điều quan trọng nhất em cần giữ chắc là **khoảng đồng biến hay nghịch biến phải là khoảng liên tục nằm trong tập xác định**. Với hàm phân thức như $y = \frac{2x-1}{x-1}$, điểm $x = 1$ giống như một vách ngăn đứt gãy: đồ thị bên trái và bên phải vách ngăn có thể cùng đi xuống, nhưng giá trị bên phải có thể cao vọt hẳn lên so với bên trái, nên ta viết từng khoảng riêng biệt nối với nhau bằng chữ **"và"**, tuyệt đối không dùng dấu hợp $\cup$.

Khi gặp bài toán chứa tham số $m$ trên toàn bộ tập xác định hoặc trên một khoảng $(a; b)$:
- Với hàm bậc ba $y = ax^3 + bx^2 + cx + d$, nếu hệ số $a$ chứa $m$, em hãy kiểm tra riêng $a = 0$ trước xem hàm suy biến có thỏa mãn không, rồi mới dùng điều kiện tam thức bậc hai $y' \ge 0$ (hoặc $\le 0$) với $\Delta \le 0$.
- Với hàm nhất biến $y = \frac{ax+b}{cx+d}$, đạo hàm $y' = \frac{ad - bc}{(cx+d)^2}$ luôn cùng dấu với $ad - bc$. Ở đây tử số không được bằng $0$ (khác với hàm đa thức), vì nếu $ad - bc = 0$ thì cả hàm số co lại thành một đường nằm ngang (hàm hằng), không còn tăng hay giảm nữa.
- Với hàm hợp $g(x) = f(u(x))$, độ dốc của $g$ là tích $g'(x) = u'(x) \cdot f'(u(x))$ (hoặc dùng sơ đồ ghép trục để đọc thẳng chiều tăng giảm).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm các khoảng đồng biến và nghịch biến của hàm số $y = x^3 - 3x^2 + 2$.

**Cùng nghĩ trước khi làm.** Tính đạo hàm $y'$ để biết những điểm nào có độ dốc bằng $0$, rồi xét dấu giữa các điểm đó.

:::step-walkthrough
::step{number="1" title="Tính đạo hàm và tìm nghiệm"}
Tập xác định là $\mathbb{R}$. Ta có $y' = 3x^2 - 6x = 3x(x - 2)$.
Cho $y' = 0 \Leftrightarrow x = 0$ hoặc $x = 2$.
::
::step{number="2" title="Xét dấu đạo hàm và kết luận"}
Tam thức bậc hai $3x^2 - 6x$ có hệ số $a = 3 > 0$ nên mang dấu dương ngoài khoảng hai nghiệm và âm trong khoảng hai nghiệm:
- $y' > 0$ trên $(-\infty; 0)$ và $(2; +\infty)$: hàm số đồng biến trên các khoảng $(-\infty; 0)$ và $(2; +\infty)$.
- $y' < 0$ trên $(0; 2)$: hàm số nghịch biến trên khoảng $(0; 2)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để hàm số $y = \frac{mx - 4}{x - m}$ đồng biến trên từng khoảng xác định.

:::step-walkthrough
::step{number="1" title="Xác định tập xác định và tính đạo hàm"}
Tập xác định $D = \mathbb{R} \setminus \{m\}$.
Đạo hàm: $y' = \frac{m(-m) - (-4)\cdot 1}{(x - m)^2} = \frac{-m^2 + 4}{(x - m)^2}$.
::
::step{number="2" title="Đặt điều kiện đồng biến nghiêm ngặt"}
Hàm số đồng biến trên từng khoảng xác định $(-\infty; m)$ và $(m; +\infty)$ khi và chỉ khi $y' > 0$ với mọi $x \neq m$, tức là:
$$-m^2 + 4 > 0 \Leftrightarrow m^2 < 4 \Leftrightarrow -2 < m < 2.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Chuyện gì xảy ra nếu lấy dấu bằng $m = 2$?"}
Thay $m = 2$ vào hàm ban đầu, ta được $y = \frac{2x - 4}{x - 2} = \frac{2(x - 2)}{x - 2} = 2$ với mọi $x \neq 2$. Đây là hàm hằng nằm ngang, hoàn toàn không đồng biến, nên bắt buộc phải bỏ hai đầu mút $\pm 2$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $y = f(x)$ có đạo hàm $f'(x) = (x - 1)(x^2 - 4)$ với mọi $x \in \mathbb{R}$. Tìm tất cả các khoảng đồng biến của hàm số $g(x) = f(x^2 - 3)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Giải bất phương trình đạo hàm hợp"}
Lấy đạo hàm theo quy tắc hàm hợp:
$$g'(x) = (x^2 - 3)' \cdot f'(x^2 - 3) = 2x \cdot (x^2 - 3 - 1)\left((x^2 - 3)^2 - 4\right)$$
$$g'(x) = 2x(x^2 - 4)\left((x^2 - 3) - 2\right)\left((x^2 - 3) + 2\right) = 2x(x - 2)(x + 2)(x^2 - 5)(x^2 - 1).$$
Phương trình $g'(x) = 0$ có $7$ nghiệm đơn xếp theo thứ tự tăng dần là:
$$-\sqrt{5} < -2 < -1 < 0 < 1 < 2 < \sqrt{5}.$$
Vì hệ số bậc cao nhất của $g'(x)$ là $2 > 0$, nên trên khoảng ngoài cùng bên phải $(\sqrt{5}; +\infty)$ ta có $g'(x) > 0$, sau đó đan dấu liên tiếp qua từng nghiệm đơn. Do đó $g'(x) > 0$ trên bốn khoảng:
$$(-\sqrt{5}; -2),\quad (-1; 0),\quad (1; 2),\quad (\sqrt{5}; +\infty).$$
::
::method-tab{title="Góc nhìn 2: Ghép trục theo biến trung gian $u = x^2 - 3$"}
Từ $f'(u) = (u - 1)(u - 2)(u + 2)$, hàm $f(u)$ giảm trên $(-\infty; -2)$ và $(1; 2)$, tăng trên $(-2; 1)$ và $(2; +\infty)$.
Xét lõi $u(x) = x^2 - 3$:
- Khi $x$ chạy từ $-\infty$ đến $0$: $u$ giảm từ $+\infty$ xuống $-3$, lần lượt đi qua $2, 1, -2$ tại $x = -\sqrt{5}, -2, -1$. Vì $u$ đang **đi ngược chiều**, chiều tăng giảm của $g(x) = f(u)$ đảo ngược so với $f(u)$: $g$ tăng trên $(-\sqrt{5}; -2)$ và $(-1; 0)$.
- Khi $x$ chạy từ $0$ đến $+\infty$: $u$ tăng từ $-3$ lên $+\infty$, lần lượt đi qua $-2, 1, 2$ tại $x = 1, 2, \sqrt{5}$. Vì $u$ **đi xuôi chiều**, chiều tăng giảm giữ nguyên như $f(u)$: $g$ tăng trên $(1; 2)$ và $(\sqrt{5}; +\infty)$.
Cả hai cách đều cho bốn khoảng đồng biến khớp nhau hoàn toàn.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Cực trị của hàm số" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Cực trị của hàm số là những điểm chuyển giao giữa leo dốc và đổ dốc. Vì vậy điều kiện cốt lõi để $x_0$ là điểm cực trị không phải là $f'(x_0) = 0$, mà là **$f(x)$ liên tục tại $x_0$ và $f'(x)$ đổi dấu khi đi qua $x_0$**.

Từ nguyên lý đổi dấu này, mọi quy tắc khác đều suy ra tự nhiên:
- Nếu $x_0$ là nghiệm bội chẵn của $f'(x) = 0$ (ví dụ nhân tử $(x - 1)^2$), đạo hàm chạm $0$ rồi giữ nguyên dấu cũ nên không tạo ra cực trị.
- Tại điểm nhọn như $x = 0$ của hàm $y = |x|$, $f'(0)$ không tồn tại nhưng $f(x)$ liên tục tại $0$ và độ dốc đổi từ $-1$ sang $+1$, nên $x = 0$ vẫn là điểm cực tiểu.
- Với hàm trị tuyệt đối $|f(x)|$, phần đồ thị nằm dưới trục $Ox$ bị lật ngược lên trên, nên mỗi lần $f(x)$ cắt ngang qua trục $Ox$ (nghiệm bội lẻ của $f(x) = 0$) sẽ tạo ra một góc nhọn mới làm điểm cực tiểu!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm các điểm cực trị và giá trị cực trị của hàm số $y = x^3 - 3x + 1$.

:::step-walkthrough
::step{number="1" title="Tìm nghiệm của đạo hàm"}
$y' = 3x^2 - 3 = 3(x - 1)(x + 1)$.
Cho $y' = 0 \Leftrightarrow x = -1$ hoặc $x = 1$.
::
::step{number="2" title="Kiểm tra sự đổi dấu và tính giá trị cực trị"}
- Qua $x = -1$, $y'$ đổi dấu từ $+$ sang $-$, nên hàm số đạt cực đại tại $x_{CĐ} = -1$ với giá trị cực đại $y_{CĐ} = (-1)^3 - 3(-1) + 1 = 3$.
- Qua $x = 1$, $y'$ đổi dấu từ $-$ sang $+$, nên hàm số đạt cực tiểu tại $x_{CT} = 1$ với giá trị cực tiểu $y_{CT} = 1^3 - 3(1) + 1 = -1$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hàm số $y = \frac{x^2 + 3x + 3}{x + 1}$. Tìm giá trị cực đại, giá trị cực tiểu và phương trình đường thẳng đi qua hai điểm cực trị của đồ thị hàm số.

:::step-walkthrough
::step{number="1" title="Tách phần nguyên và tính đạo hàm"}
Tập xác định $D = \mathbb{R} \setminus \{-1\}$. Thực hiện phép chia đa thức:
$$y = x + 2 + \frac{1}{x + 1}.$$
Đạo hàm: $y' = 1 - \frac{1}{(x + 1)^2} = \frac{x^2 + 2x}{(x + 1)^2}$.
Cho $y' = 0 \Leftrightarrow x = 0$ hoặc $x = -2$.
::
::step{number="2" title="Xét dấu qua các nghiệm và điểm gián đoạn"}
Mẫu $(x + 1)^2 > 0$ trên $D$, nên dấu $y'$ là dấu của $x^2 + 2x$: dương trên $(-\infty; -2)$ và $(0; +\infty)$, âm trên $(-2; -1)$ và $(-1; 0)$.
- $x = -2$ là điểm cực đại ($y'$ đổi từ $+$ sang $-$), giá trị cực đại $y(-2) = -1$.
- $x = 0$ là điểm cực tiểu ($y'$ đổi từ $-$ sang $+$), giá trị cực tiểu $y(0) = 3$.
::
::step{number="3" title="Viết đường thẳng đi qua hai điểm cực trị"}
Hai điểm cực trị của đồ thị là $A(-2; -1)$ và $B(0; 3)$. Hệ số góc đường thẳng $AB$ là $\frac{3 - (-1)}{0 - (-2)} = 2$, đi qua $B(0; 3)$ nên có phương trình $y = 2x + 3$.
::
:::

::spoiler{title="Vì sao giá trị cực đại ($-1$) lại nhỏ hơn giá trị cực tiểu ($3$)?"}
Khái niệm cực đại hay cực tiểu chỉ có tính **cục bộ** (cao nhất hoặc thấp nhất trong vùng lân cận quanh điểm đó). Ở đây đường tiệm cận đứng $x = -1$ chia đồ thị thành hai nhánh rời nhau, nhánh trái đạt đỉnh tại $y = -1$ rồi lao xuống $-\infty$, còn nhánh phải từ $+\infty$ lao xuống đáy $y = 3$ rồi đi lên.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số bậc ba $y = f(x)$ đạt cực đại tại $x = -1$ với $f(-1) = 4$ và đạt cực tiểu tại $x = 3$ với $f(3) = 0$. Hỏi có bao nhiêu giá trị nguyên của tham số $m \in [-10; 10]$ để hàm số $g(x) = f(|x^2 - 4x + m|)$ có đúng $5$ điểm cực trị?

:::method-compare
::method-tab{title="Góc nhìn 1: Đạo hàm kết hợp biện luận nghiệm bội lẻ"}
Đặt $h(x) = x^2 - 4x + m$. Xét hàm $f(u)$ trên $[0; +\infty)$: vì hàm bậc ba $f(x)$ đạt cực đại tại $x = -1$ và cực tiểu tại $x = 3$, trên $[0; +\infty)$ hàm $f(u)$ chỉ có đúng $1$ điểm cực trị dương là $u = 3$ (cực tiểu) và $f'(0^+) < 0$.
Với $h(x) \neq 0$, ta có:
$$g'(x) = \frac{h'(x) \cdot h(x)}{|h(x)|} \cdot f'(|h(x)|).$$
Các điểm cực trị của $g(x)$ sinh ra từ các nghiệm bội lẻ của:
1. $h'(x) = 2x - 4 = 0 \Rightarrow x = 2$ (luôn là $1$ cực trị với $h(2) = m - 4$).
2. $h(x) = 0$ (nếu có $2$ nghiệm phân biệt thì $g$ đổi dấu qua $2$ đỉnh nhọn).
3. $|h(x)| = 3 \Leftrightarrow h(x) = 3$ hoặc $h(x) = -3$.

Biện luận theo đỉnh parabol $y_{\min} = m - 4$:
- Nếu $m - 4 \ge 3$: $h(x) = 0$ và $h(x) = -3$ vô nghiệm, $h(x) = 3$ có tối đa $1$ nghiệm kép $\Rightarrow$ có $1$ cực trị (loại).
- Nếu $0 \le m - 4 < 3$: $h(x) = 3$ có $2$ nghiệm phân biệt, $h(x) = 0$ có tối đa $1$ nghiệm kép $\Rightarrow$ có $1 + 2 = 3$ cực trị (loại).
- Nếu $-3 \le m - 4 < 0$: $h(x) = 3$ có $2$ nghiệm phân biệt, $h(x) = 0$ có $2$ nghiệm phân biệt, còn $h(x) = -3$ vô nghiệm hoặc có $1$ nghiệm kép tại $x = 2$ (trùng cực trị có sẵn) $\Rightarrow$ tổng cộng $1 + 2 + 2 = 5$ cực trị (nhận!).
- Nếu $m - 4 < -3$: cả ba phương trình đều cho $2$ nghiệm phân biệt $\Rightarrow$ $1 + 2 + 2 + 2 = 7$ cực trị (loại).

Vậy $-3 \le m - 4 < 0 \Leftrightarrow 1 \le m < 4$, có $3$ giá trị nguyên là $m \in \{1; 2; 3\}$.
::
::method-tab{title="Góc nhìn 2: Gom trị tuyệt đối vào hàm ngoài rồi ghép trục"}
Đặt $v = x^2 - 4x + m$ và viết $g(x) = F(v)$ với $F(v) = f(|v|)$.
Đồ thị $F(v)$ tạo bằng cách giữ nguyên nhánh phải $v \ge 0$ của $f(v)$ (có $1$ cực tiểu tại $v = 3$) rồi lấy đối xứng sang trái qua trục tung. Do đó $F(v)$ có đúng $3$ điểm cực trị lần lượt là $v = -3$, $v = 0$, $v = 3$.
Bây giờ $v(x) = x^2 - 4x + m$ giảm từ $+\infty$ xuống đáy $t = m - 4$ (tại $x = 2$) rồi tăng lên $+\infty$.
Để $g(x) = F(v(x))$ có đúng $5$ cực trị, trên mỗi nhánh $(t; +\infty)$ phải chứa đúng $2$ cực trị của $F(v)$ (tạo ra $2 \times 2 = 4$ cực trị đối xứng hai bên cộng thêm $1$ cực trị tại đáy $x = 2$).
Hai cực trị lớn nhất của $F(v)$ là $v = 3$ và $v = 0$, cực trị tiếp theo là $v = -3$. Do đó đáy $t$ phải thỏa:
$$-3 \le t < 0 \Leftrightarrow -3 \le m - 4 < 0 \Leftrightarrow 1 \le m < 4.$$
Tại $m = 1$ ($t = -3$), điểm $v = -3$ trùng đúng đáy $x = 2$ nên không sinh thêm cực trị mới, vẫn giữ đúng $5$ cực trị!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Giá trị lớn nhất và giá trị nhỏ nhất" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hãy phân biệt giữa **cực trị** (đỉnh đồi cục bộ) và **GTLN/GTNN** (nơi cao nhất và thấp nhất trên toàn bộ đoạn đường đang xét). Trên một đoạn đóng $[a; b]$ với hàm số liên tục, điểm cao nhất hoặc thấp nhất chỉ có thể rơi vào một trong hai nơi: hoặc là tại **đỉnh/đáy bên trong** (nơi $f'(x) = 0$ hoặc không có đạo hàm), hoặc là tại **hai đầu mút $a, b$** nơi đoạn đường bị cắt ngang.

Còn khi xét trên một **khoảng mở $(a; b)$ hoặc nửa khoảng**, hai đầu mút không thuộc miền đang xét nữa. Lúc đó, em bắt buộc phải lập bảng biến thiên và tính giới hạn ở hai đầu mút, vì rất có thể đồ thị đi sát tới một mức trần nhưng không bao giờ chạm tới, dẫn đến không tồn tại GTLN hay GTNN.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = x^3 - 3x^2 - 9x + 5$ trên đoạn $[-2; 4]$.

:::step-walkthrough
::step{number="1" title="Tìm các điểm nghi ngờ bên trong khoảng $(-2; 4)$"}
$y' = 3x^2 - 6x - 9 = 0 \Leftrightarrow x = -1$ hoặc $x = 3$. Cả hai giá trị đều nằm trong $(-2; 4)$.
::
::step{number="2" title="Tính giá trị tại các điểm nghi ngờ và hai đầu mút"}
- $y(-2) = (-2)^3 - 3(-2)^2 - 9(-2) + 5 = -8 - 12 + 18 + 5 = 3$.
- $y(-1) = -1 - 3 + 9 + 5 = 10$.
- $y(3) = 27 - 27 - 27 + 5 = -22$.
- $y(4) = 64 - 48 - 36 + 5 = -15$.

Vậy $\max_{[-2; 4]} y = 10$ (đạt tại $x = -1$) và $\min_{[-2; 4]} y = -22$ (đạt tại $x = 3$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm giá trị nhỏ nhất của hàm số $y = x + \frac{4}{x - 1}$ trên khoảng $(1; +\infty)$.

:::step-walkthrough
::step{number="1" title="Tính đạo hàm trên miền mở $(1; +\infty)$"}
$y' = 1 - \frac{4}{(x - 1)^2}$. Cho $y' = 0 \Leftrightarrow (x - 1)^2 = 4 \Leftrightarrow x = 3$ (loại $x = -1$ vì không thuộc $(1; +\infty)$).
::
::step{number="2" title="Lập bảng biến thiên và kiểm tra hai biên"}
Trên $(1; 3)$, $(x - 1)^2 < 4$ nên $y' < 0$ (hàm giảm). Trên $(3; +\infty)$, $(x - 1)^2 > 4$ nên $y' > 0$ (hàm tăng).
Ngoài ra $\lim_{x \to 1^+} y = +\infty$ và $\lim_{x \to +\infty} y = +\infty$.
Do đó trên $(1; +\infty)$, hàm số đạt giá trị nhỏ nhất tại $x = 3$ với $\min_{(1; +\infty)} y = 3 + \frac{4}{3 - 1} = 5$.
::
:::

::spoiler{title="Tự kiểm tra nhanh bằng bất đẳng thức Cauchy (AM-GM)"}
Vì $x > 1$ nên $x - 1 > 0$. Viết lại $y = (x - 1) + \frac{4}{x - 1} + 1 \ge 2\sqrt{(x - 1) \cdot \frac{4}{x - 1}} + 1 = 4 + 1 = 5$. Dấu bằng xảy ra khi $x - 1 = 2 \Leftrightarrow x = 3$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $f(x) = x^3 - 3x + m$. Tìm giá trị thực của tham số $m$ sao cho $P(m) = \max_{x \in [0; 3]} |f(x)|$ đạt giá trị nhỏ nhất, và tìm giá trị nhỏ nhất đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm miền giá trị rồi dùng bất đẳng thức trị tuyệt đối"}
Đặt $g(x) = x^3 - 3x$ trên $[0; 3]$. Ta có $g'(x) = 3x^2 - 3 = 0 \Leftrightarrow x = 1 \in (0; 3)$.
Tính các giá trị: $g(0) = 0$, $g(1) = -2$, $g(3) = 18$.
Do đó trên đoạn $[0; 3]$, giá trị lớn nhất của $g(x)$ là $M = 18$ và giá trị nhỏ nhất là $m_0 = -2$.
Khi cộng thêm $m$, hàm số $f(x) = g(x) + m$ chạy liên tục từ $-2 + m$ đến $18 + m$, nên:
$$P(m) = \max_{x \in [0; 3]} |g(x) + m| = \max\left(|18 + m|,\ |-2 + m|\right).$$
Áp dụng bất đẳng thức $\max(|a|, |b|) \ge \frac{|a| + |b|}{2} \ge \frac{|a - b|}{2}$:
$$P(m) \ge \frac{|18 + m| + |m - 2|}{2} = \frac{|18 + m| + |2 - m|}{2} \ge \frac{|(18 + m) + (2 - m)|}{2} = 10.$$
Dấu bằng xảy ra khi $|18 + m| = |2 - m|$ và $m \in [-18; 2]$, suy ra $18 + m = 2 - m \Leftrightarrow m = -8$. Vậy $\min P(m) = 10$ đạt tại $m = -8$.
::
::method-tab{title="Góc nhìn 2: Hình dung dịch chuyển đoạn giá trị quanh gốc $0$"}
Hàm $g(x) = x^3 - 3x$ trên $[0; 3]$ quét toàn bộ đoạn $[-2; 18]$ có độ dài $18 - (-2) = 20$ đơn vị.
Việc cộng thêm tham số $m$ chính là cầm nguyên thanh $[-2; 18]$ trượt dọc theo trục số một khoảng $m$ đơn vị để tạo thành thanh $[-2 + m; 18 + m]$.
Đại lượng $\max |f(x)|$ chính là khoảng cách từ gốc $0$ tới đầu mút xa hơn của thanh. Muốn đầu mút xa nhất gần gốc $0$ nhất có thể, ta phải trượt sao cho **trung điểm của thanh rơi đúng vào gốc $0$**, tức đoạn mới trở thành $[-10; 10]$!
Trung điểm ban đầu là $\frac{-2 + 18}{2} = 8$, muốn kéo về $0$ ta dịch sang trái $8$ đơn vị, nghĩa là $m = -8$, và nửa độ dài thanh là $10$ chính là giá trị nhỏ nhất cần tìm.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Đường tiệm cận, đồ thị và tương giao" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đường tiệm cận là đường thẳng mà đồ thị tiến sát lại gần vô hạn khi đi ra xa vô cực (tiệm cận ngang và tiệm cận xiên) hoặc khi vọt lên vô cực quanh một điểm gián đoạn (tiệm cận đứng).

- **Tiệm cận ngang ($y = y_0$):** kiểm tra $\lim_{x \to +\infty} f(x)$ và $\lim_{x \to -\infty} f(x)$. Trước khi tính, luôn nhìn tập xác định để xem biến $x$ có thực sự tiến ra được $+\infty$ hay $-\infty$ không.
- **Tiệm cận xiên ($y = ax + b$, với $a \neq 0$):** với hàm phân thức bậc hai trên bậc nhất, chỉ cần thực hiện một phép chia đa thức $f(x) = ax + b + \frac{r}{px + q}$ là lộ ngay đường tiệm cận xiên $y = ax + b$ (khi $r \neq 0$).
- **Tiệm cận đứng ($x = x_0$):** ứng viên là nghiệm của mẫu, nhưng chưa chắc mọi nghiệm của mẫu đều thành tiệm cận đứng. Nếu nghiệm đó cũng làm tử số bằng $0$ và triệt tiêu được nhân tử chung làm giới hạn hữu hạn, thì tại đó đồ thị chỉ bị "lủng một lỗ" nhỏ chứ không tạo thành vách đứng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm các đường tiệm cận của đồ thị hàm số:
a) $y = \frac{2x - 1}{x + 1}$
b) $y = \frac{x^2 + 3}{x - 1}$

:::step-walkthrough
::step{number="1" title="Xử lý hàm phân thức bậc nhất trên bậc nhất ở câu a)"}
Tập xác định $D = \mathbb{R} \setminus \{-1\}$.
$\lim_{x \to \pm\infty} \frac{2x - 1}{x + 1} = 2 \Rightarrow$ tiệm cận ngang là $y = 2$.
Khi $x \to -1^+$, tử tiến về $-3$ còn mẫu tiến về $0^+$ nên giới hạn là $-\infty \Rightarrow$ tiệm cận đứng là $x = -1$.
::
::step{number="2" title="Chia đa thức tìm tiệm cận xiên ở câu b)"}
Tập xác định $D = \mathbb{R} \setminus \{1\}$. Chia tử cho mẫu:
$$y = \frac{(x^2 - 1) + 4}{x - 1} = x + 1 + \frac{4}{x - 1}.$$
Vì $\lim_{x \to \pm\infty} [y - (x + 1)] = \lim_{x \to \pm\infty} \frac{4}{x - 1} = 0$, đồ thị có tiệm cận xiên là $y = x + 1$.
Tại $x = 1$, tử khác $0$ nên $x = 1$ là tiệm cận đứng.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tổng số đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y = \frac{\sqrt{x + 3} - 2}{x^2 - 1}$.

:::step-walkthrough
::step{number="1" title="Kiểm tra tập xác định và tiệm cận ngang"}
Điều kiện xác định: $x + 3 \ge 0$ và $x^2 - 1 \neq 0 \Leftrightarrow x \in [-3; +\infty) \setminus \{-1; 1\}$.
Vì hàm chỉ xác định tới $+\infty$ (không tới $-\infty$), ta chỉ tính $\lim_{x \to +\infty} y = 0$ (bậc tử là $\frac{1}{2}$, bậc mẫu là $2$). Do đó có $1$ tiệm cận ngang là $y = 0$.
::
::step{number="2" title="Lọc kỹ hai nghiệm của mẫu $x = 1$ và $x = -1$"}
- Tại $x = 1$: tử bằng $\sqrt{1 + 3} - 2 = 0$. Nhân lượng liên hợp để khử nhân tử chung:
  $$\lim_{x \to 1} \frac{\sqrt{x + 3} - 2}{(x - 1)(x + 1)} = \lim_{x \to 1} \frac{x - 1}{(x - 1)(x + 1)(\sqrt{x + 3} + 2)} = \lim_{x \to 1} \frac{1}{(x + 1)(\sqrt{x + 3} + 2)} = \frac{1}{8}.$$
  Giới hạn hữu hạn nên $x = 1$ không phải tiệm cận đứng.
- Tại $x = -1$: tử bằng $\sqrt{2} - 2 \neq 0$, mẫu tiến về $0$, nên $\lim_{x \to -1^+} |y| = +\infty$. Suy ra $x = -1$ là tiệm cận đứng.

Kết luận: đồ thị có tất cả $2$ đường tiệm cận ($y = 0$ và $x = -1$).
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hàm số $y = \frac{x^2 + mx + 4}{x - 1}$ có đồ thị $(C)$. Tìm tất cả các giá trị thực của tham số $m$ để đồ thị $(C)$ có tiệm cận xiên và khoảng cách từ điểm $A(0; 2)$ đến đường tiệm cận xiên đó bằng $\sqrt{2}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Chia đa thức và dùng công thức khoảng cách"}
Trước hết, hàm số có tiệm cận xiên khi và chỉ khi tử không chia hết cho mẫu $(x - 1)$, tức giá trị của tử tại $x = 1$ phải khác $0$:
$$1^2 + m(1) + 4 \neq 0 \Leftrightarrow m \neq -5.$$
Thực hiện phép chia đa thức:
$$x^2 + mx + 4 = (x - 1)(x + m + 1) + (m + 5) \Rightarrow y = x + m + 1 + \frac{m + 5}{x - 1}.$$
Đường tiệm cận xiên là $(\Delta): y = x + m + 1 \Leftrightarrow x - y + m + 1 = 0$.
Khoảng cách từ $A(0; 2)$ đến $(\Delta)$ bằng $\sqrt{2}$ nên:
$$d(A, \Delta) = \frac{|0 - 2 + m + 1|}{\sqrt{1^2 + (-1)^2}} = \frac{|m - 1|}{\sqrt{2}} = \sqrt{2} \Leftrightarrow |m - 1| = 2 \Leftrightarrow m = 3 \text{ hoặc } m = -1.$$
Cả hai giá trị đều thỏa mãn $m \neq -5$. Vậy $m \in \{-1; 3\}$.
::
::method-tab{title="Góc nhìn 2: Tam giác vuông cân trên trục $Oy$"}
Khi $m \neq -5$, đường tiệm cận xiên $(\Delta): y = x + (m + 1)$ luôn có hệ số góc $a = 1$, nghĩa là tạo với trục hoành và trục tung một góc đúng $45^\circ$.
Điểm $A(0; 2)$ nằm ngay trên trục $Oy$, còn giao điểm của $(\Delta)$ với trục $Oy$ là $B(0; m + 1)$.
Nếu hạ $AH \perp \Delta$, tam giác $AHB$ là tam giác vuông cân tại $H$ với cạnh huyền $AB = |(m + 1) - 2| = |m - 1|$.
Do đó $AH = \frac{AB}{\sqrt{2}} = \frac{|m - 1|}{\sqrt{2}} = \sqrt{2} \Leftrightarrow |m - 1| = 2 \Rightarrow m = 3$ hoặc $m = -1$.
::
:::

::::

::::problem-type-tab{title="Dạng 5: Bài toán tối ưu thực tế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Bài toán tối ưu thực tế luôn đi qua một nhịp cầu ba bước: **(1) Đặt biến phù hợp kèm điều kiện thực tế chặt chẽ** (độ dài dương, số sản phẩm nguyên, lượng giảm giá không làm số khách âm), **(2) Viết hàm mục tiêu quy về đúng một biến**, và **(3) Tìm cực trị/GTLN/GTNN trên miền vừa xác định rồi đổi lại đúng đơn vị đề hỏi**.

Lý do nhiều bạn thấy bài thực tế khó không nằm ở bước lấy đạo hàm (thường rất dễ), mà nằm ở bước chuyển đổi lời văn thành công thức một biến. Mẹo hữu ích là hãy viết riêng hai dòng nháp: "Đại lượng cần tối ưu là gì?" và "Giả thiết nào giúp khử biến thứ hai?" trước khi bắt tay tính toán.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một xưởng sản xuất cần đóng các thùng carton không nắp dạng hình hộp chữ nhật có thể tích đúng $32\text{ dm}^3$ với đáy là hình vuông cạnh $x$ (dm). Hỏi phải chọn cạnh đáy $x$ bằng bao nhiêu để diện tích bìa carton cần dùng là nhỏ nhất?

:::step-walkthrough
::step{number="1" title="Khử chiều cao $h$ theo cạnh đáy $x$"}
Gọi chiều cao thùng là $h$ (dm, $h > 0$, $x > 0$). Từ thể tích $V = x^2 h = 32$, ta rút ra $h = \frac{32}{x^2}$.
Thùng không nắp gồm $1$ đáy vuông và $4$ mặt bên giống nhau, nên diện tích bìa là:
$$S(x) = x^2 + 4xh = x^2 + \frac{128}{x}, \quad x > 0.$$
::
::step{number="2" title="Tìm giá trị nhỏ nhất bằng đạo hàm"}
$S'(x) = 2x - \frac{128}{x^2} = 0 \Leftrightarrow x^3 = 64 \Leftrightarrow x = 4$.
Trên $(0; 4)$, $S'(x) < 0$; trên $(4; +\infty)$, $S'(x) > 0$. Vậy diện tích bìa nhỏ nhất đạt được khi $x = 4\text{ dm}$ (khi đó $h = 2\text{ dm}$ và $S_{\min} = 48\text{ dm}^2$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một khách sạn có $50$ phòng. Nếu giá thuê mỗi phòng là $400$ nghìn đồng một đêm thì cả $50$ phòng đều có khách thuê. Khảo sát cho thấy cứ tăng giá thuê thêm $20$ nghìn đồng mỗi phòng thì có thêm $2$ phòng bị bỏ trống. Khách sạn nên niêm yết giá thuê bao nhiêu nghìn đồng mỗi phòng một đêm để doanh thu đạt mức cao nhất?

:::step-walkthrough
::step{number="1" title="Chọn biến đếm số bước tăng giá và đặt miền giá trị"}
Gọi $x$ là số lần tăng giá thêm $20$ nghìn đồng ($0 \le x \le 25$ để số phòng không âm).
- Giá mới của mỗi phòng: $400 + 20x$ (nghìn đồng).
- Số phòng có khách thuê: $50 - 2x$ (phòng, nguyên không âm).
::
::step{number="2" title="Tối ưu hàm doanh thu và kiểm tra tính nguyên của số phòng"}
Doanh thu mỗi đêm (nghìn đồng):
$$R(x) = (400 + 20x)(50 - 2x) = 40(20 + x)(25 - x) = 40(-x^2 + 5x + 500).$$
Đạo hàm $R'(x) = 40(-2x + 5) = 0 \Leftrightarrow x = 2{,}5$.
Kiểm tra tại $x = 2{,}5$: giá thuê là $400 + 20(2{,}5) = 450$ nghìn đồng/phòng, số phòng cho thuê là $50 - 2(2{,}5) = 45$ phòng (là số nguyên hoàn toàn hợp lệ!). Doanh thu tối đa đạt $450 \times 45 = 20\,250$ nghìn đồng.
::
:::

::spoiler{title="Nếu quy định chỉ được tăng giá theo đúng bội số chẵn của $20$ nghìn đồng thì sao?"}
Nếu $x$ bắt buộc phải là số nguyên ($x \in \mathbb{N}$), vì parabol đối xứng qua trục $x = 2{,}5$, ta kiểm tra hai số nguyên gần nhất là $x = 2$ (giá $440$ nghìn, $46$ phòng) và $x = 3$ (giá $460$ nghìn, $44$ phòng), cả hai đều cho doanh thu $20\,240$ nghìn đồng. Việc kiểm tra điều kiện rời rạc như thế này rất quan trọng ở Phần III Trả lời ngắn!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một trạm phát điện $A$ nằm bên bờ một con sông thẳng rộng $3\text{ km}$. Nhà máy $B$ nằm bên bờ đối diện, cách điểm $H$ (hình chiếu vuông góc của $A$ xuống bờ bên kia) một đoạn $HB = 8\text{ km}$ dọc theo bờ sông. Chi phí kéo dây điện ngầm dưới nước là $500$ triệu đồng/km, chi phí kéo dây trên bờ là $300$ triệu đồng/km. Người ta kéo dây thẳng từ $A$ đến điểm $M$ nằm trên đoạn $HB$ rồi kéo thẳng từ $M$ đến $B$. Tính chi phí kéo dây tối thiểu (đơn vị triệu đồng).

:::method-compare
::method-tab{title="Góc nhìn 1: Lập hàm chi phí theo khoảng cách $HM = x$"}
Đặt $HM = x$ (km) với $0 \le x \le 8$. Khi đó:
- Đoạn dây dưới nước: $AM = \sqrt{AH^2 + HM^2} = \sqrt{9 + x^2}$.
- Đoạn dây trên bờ: $MB = 8 - x$.

Tổng chi phí $C(x)$ (triệu đồng) trên đoạn $[0; 8]$ là:
$$C(x) = 500\sqrt{9 + x^2} + 300(8 - x) = 500\sqrt{9 + x^2} - 300x + 2400.$$
Tính đạo hàm:
$$C'(x) = \frac{500x}{\sqrt{9 + x^2}} - 300 = 0 \Leftrightarrow 5x = 3\sqrt{9 + x^2} \Leftrightarrow 25x^2 = 81 + 9x^2 \Leftrightarrow 16x^2 = 81 \Leftrightarrow x = \frac{9}{4} = 2{,}25\text{ km}.$$
So sánh giá trị tại ba điểm trên đoạn $[0; 8]$:
- $C(0) = 500 \cdot 3 + 2400 = 3900$.
- $C(2{,}25) = 500\sqrt{9 + \frac{81}{16}} + 300\left(8 - \frac{9}{4}\right) = 500 \cdot \frac{15}{4} + 300 \cdot \frac{23}{4} = 1875 + 1725 = 3600$.
- $C(8) = 500\sqrt{73} \approx 4272$.

Vậy chi phí tối thiểu là $3600$ triệu đồng.
::
::method-tab{title="Góc nhìn 2: Tỉ lệ góc cân bằng (quy luật Snell)"}
Gọi $\alpha = \widehat{AMH}$ là góc giữa đường dây dưới nước và bờ sông. Khi nhích điểm $M$ sang phải một đoạn rất nhỏ $\Delta x$, đoạn dây trên bờ bớt đi $\Delta x$ (giảm $300\Delta x$ chi phí) còn đoạn dưới nước dài thêm xấp xỉ $\Delta x \cos\alpha$ (tăng $500\cos\alpha \cdot \Delta x$ chi phí).
Điểm cân bằng tối ưu đạt được khi hai lượng thay đổi triệt tiêu nhau:
$$500\cos\alpha = 300 \Leftrightarrow \cos\alpha = \frac{3}{5}.$$
Tam giác vuông $AHM$ có $\cos\alpha = \frac{3}{5}$ nên là tam giác tỉ lệ $3 : 4 : 5$ với cạnh đối $AH = 3\text{ km}$, suy ra ngay $HM = \frac{3}{4} \cdot 3 = 2{,}25\text{ km}$ và $AM = \frac{5}{4} \cdot 3 = 3{,}75\text{ km}$. Chi phí bằng $500(3{,}75) + 300(5{,}75) = 3600$ triệu đồng.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Phần lớn điểm rơi rớt ở Chương 1 đến từ vài chi tiết rất nhỏ về ký hiệu hoặc miền xác định. Em kiểm tra bốn điểm sau mỗi khi làm xong bài để khóa chặt điểm số của mình.

::trap-alert{title="Vướng 1: Dùng dấu hợp $\cup$ khi kết luận khoảng đơn điệu"}
Nhiều bạn viết "hàm số $y = \frac{2x - 1}{x - 1}$ nghịch biến trên $(-\infty; 1) \cup (1; +\infty)$" rồi mất nửa số điểm câu Đúng/Sai. Dấu hợp $\cup$ gộp hai bên thành một tập chung, nhưng ở hai bên đường tiệm cận $x = 1$ ta có $f(0) = 1 < f(2) = 3$, rõ ràng không hề nghịch biến khi nhảy qua $x = 1$. Cách tự kiểm tra trong 2 giây: hễ thấy có tiệm cận đứng hoặc điểm gián đoạn cắt ngang, luôn thay dấu $\cup$ bằng chữ **"và"** hoặc **"trên từng khoảng"**.
::

::trap-alert{title="Vướng 2: Trộn lẫn đồ thị $y = f(x)$ với đồ thị $y = f'(x)$"}
Khi đề cho đồ thị $y = f'(x)$ nhưng lại hỏi cực đại, cực tiểu của $f(x)$, phản xạ tự nhiên của mắt là nhìn đỉnh nhô cao trên hình vẽ. Thực ra trên hình của $f'(x)$, đỉnh nhô cao chỉ là điểm cực trị của đạo hàm, còn điểm cực trị của $f(x)$ phải nằm tại nơi đường cong $f'(x)$ **cắt ngang trục hoành** (đổi dấu từ trên xuống dưới hoặc từ dưới lên trên). Cách tự kiểm tra nhanh: khoanh tròn mọi giao điểm cắt ngang qua trục $Ox$ trước khi đọc đề hỏi gì.
::

::trap-alert{title="Vướng 3: Tin nguyên xi vào nghiệm mẫu làm tiệm cận đứng"}
Giải mẫu bằng $0$ mới chỉ cho ra "ứng viên" tiệm cận đứng. Nếu giá trị đó cũng làm tử bằng $0$ và rút gọn hết nhân tử ở mẫu (như tại $x = 1$ của $\frac{\sqrt{x+3} - 2}{x^2 - 1}$), giới hạn trở thành hữu hạn nên không có tiệm cận đứng. Ngược lại, một nghiệm nằm ngay mép tập xác định (như $x = -2$ của $\frac{\sqrt{x+2} - 2}{x^2 - 4}$) vẫn tạo tiệm cận đứng bình thường nếu giới hạn một phía tiến ra vô cực.
::

::trap-alert{title="Vướng 4: Quên miền xác định thực tế và đơn vị ở bài toán tối ưu"}
Khi giải ra nghiệm đạo hàm $x = 12{,}4$ cho số lượng sản phẩm nguyên hoặc ra chi phí bằng nghìn đồng trong khi đề hỏi triệu đồng, nếu điền thẳng $12{,}4$ vào ô Trả lời ngắn 4 ký tự là mất trọn $0{,}5$ điểm. Trước khi tô đáp án, hãy đọc lại đúng 10 chữ cuối của đề bài: "đơn vị là gì?", "làm tròn đến hàng nào?", và "biến có cần nguyên không?".
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 1:

### Mẫu trình bày và khối Markdown cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (`packages/ui/src/stem/ComarkMarkdownRenderer.tsx`) hỗ trợ tiêu đề, bảng GFM, 5 callout (`tip`, `note`, `important`, `warning`, `caution`), `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`; `StemMarkdownRenderer.tsx` hỗ trợ `\frac`, `\sqrt`, `\lim_{x \to +\infty}`, `\begin{cases}`; fence `math-2d` vẽ được đường cong cơ bản.
- **Đề xuất thiết kế trải nghiệm học:** Hook trực quan kéo điểm $x$ xem hệ số góc tiếp tuyến $f'(x)$ đổi màu; bản đồ song ánh Công thức, Bảng biến thiên và Đồ thị; cây quyết định chọn cách giải; luyện tập thích ứng 3 tầng gắn ô Trả lời ngắn 4 ký tự.
- **Khối mới đề xuất (`variation-table`, `math-2d` v2, `::casio-steps`, `FunctionTransformLab`):**

````markdown
```variation-table
{
  "mode": "composite",
  "xRow": ["-\\infty", "-1", "0", "1", "+\\infty"],
  "rows": [
    {
      "label": "u(x) = x^2 - 2x",
      "kind": "variation",
      "values": ["+\\infty", "3", "0", "-1", "+\\infty"],
      "criticalInsertions": [
        { "between": [0, 1], "value": "3" },
        { "between": [3, 4], "value": "3" }
      ]
    },
    {
      "label": "f'(u)",
      "kind": "sign",
      "marks": ["+", "0", "-", "||", "+", "0", "-"]
    },
    {
      "label": "f(u(x))",
      "kind": "variation",
      "nodes": [
        { "value": "+\\infty", "position": "top" },
        { "value": "0", "position": "bottom", "extrema": "min" },
        { "value": "4", "position": "top", "extrema": "max" },
        { "value": "0", "position": "bottom", "extrema": "min" },
        { "value": "+\\infty", "position": "top" }
      ]
    }
  ]
}
```
````

````markdown
```math-2d
{
  "xDomain": [-5, 5],
  "yDomain": [-6, 6],
  "functions": [
    { "id": "f1", "expression": "(x^2 - 2*x + 2)/(x - 1)", "labelLatex": "y = \\frac{x^2-2x+2}{x-1}", "discontinuities": [1] }
  ],
  "asymptotes": [
    { "kind": "vertical", "x": 1, "style": "dashed", "labelLatex": "x = 1" },
    { "kind": "oblique", "expression": "x - 1", "style": "dashed", "labelLatex": "y = x - 1" }
  ],
  "points": [
    { "x": 0, "y": -2, "kind": "local_max", "label": "CĐ (0;-2)" },
    { "x": 2, "y": 2, "kind": "local_min", "label": "CT (2;2)" },
    { "x": 1, "y": 0, "kind": "symmetry_center", "label": "I(1;0)" }
  ],
  "sliders": [
    { "symbol": "m", "min": -5, "max": 5, "step": 0.5, "initial": 1, "lineExpression": "m" }
  ]
}
```
````

````markdown
::casio-steps{model="fx-580VN X" title="Kiểm chứng cực trị hàm hợp bằng TABLE"}
- Nhấn `MENU` `8` để mở chế độ Table.
- Nhập `f(x) = 1/8*X^3 - 3/8*X^2 - 9/8*X + 27/8` với `X` thay bằng `Abs(X^2 - 4X + 1)`.
- Đặt `Start = -2`, `End = 6`, `Step = 0.25` rồi đếm số lần đổi chiều.
::
````

- **Mở rộng parser LaTeX:** Bổ sung `\begin{aligned}`, `\boxed{}`, `\xrightarrow`, `\cancel{}` trong `packages/ui/src/stem/StemMarkdownRenderer.tsx`.

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C1-D1` (Đơn điệu) | 12 bài (4 NB, 4 TH, 2 VD, 2 VDC) | NB đến VDC | Phần I, Phần II |
| `M12-C1-D2` (Cực trị và ghép trục) | 16 bài (3 NB, 4 TH, 5 VD, 4 VDC) | NB đến VDC | Phần I, Phần II, Phần III |
| `M12-C1-D3` (GTLN và GTNN) | 10 bài (3 NB, 3 TH, 2 VD, 2 VDC) | NB đến VDC | Phần I, Phần III |
| `M12-C1-D4` (Tiệm cận đứng, ngang, xiên) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Phần I, Phần II |
| `M12-C1-D5` (Nhận dạng đồ thị và tương giao) | 12 bài (4 NB, 4 TH, 4 VD) | NB đến VD | Phần I, Phần II |
| `M12-C1-D6` (Tối ưu thực tế) | 12 bài (2 TH, 6 VD, 4 VDC) | TH đến VDC | Phần II, Phần III |

- **Kỳ thi THPT từ 2025 (QĐ 764/QĐ-BGDĐT):** Chương 1 chiếm tỷ trọng cao nhất đề thi; Phần II luôn có ít nhất 1 câu 4 ý liên hoàn từ khảo sát hàm số (hàm bậc hai trên bậc nhất hoặc hàm thực tế nồng độ, vận tốc, doanh thu); Phần III gần như chắc chắn có 1 câu tối ưu thực tế.
- **ĐGNL HSA, V-ACT và ĐGTD TSA:** HSA gài mạnh đồ thị $f'(x)$ và tham số $m$ hàm hợp; V-ACT chuộng bài toán mô hình hóa văn bản dài; TSA chú trọng bản chất tiệm cận, điều kiện đủ của cực trị và ghép trục nhiều tầng.
- **Khung sinh đề tương tự (Isomorphic Generator):** Gắn metadata cho từng sub-type (ví dụ `M12-C1-D2-ghep-truc`) với 3 mức biến thể: đồng dạng đổi số liệu, đảo giả thiết (bảng biến thiên thay cho đồ thị), và trích đề thật mở trực tiếp vào `ExamSimulator`.

### Điểm mù kỹ thuật cần lưu ý

1. **Hiển thị bảng biến thiên và bảng ghép trục trên màn hình 375px:** Bảng ghép trục có 7 đến 11 cột rất dễ chồng chữ; cần container cuộn ngang ghim cố định cột tiêu đề trái (`position: sticky; left: 0`) kèm chế độ xoay ngang toàn màn hình.
2. **Độ trễ chuyển đổi giữa hàm trùng phương cũ và hàm bậc hai trên bậc nhất mới:** Cần kiểm duyệt ngân hàng đề để bảo đảm tỷ lệ tiệm cận xiên và hàm bậc hai trên bậc nhất đúng chuẩn GDPT 2018.
3. **Cầu nối kiến thức nền (`::prerequisite-chip`):** Hơn 60% lỗi sai đến từ việc quên xét dấu tam thức bậc hai (Toán 10) và giới hạn vô định $\frac{\infty}{\infty}, \frac{0}{0}$ (Toán 11).
4. **Ngưỡng thử Casio `CALC` với hàm mũ:** Thử $x = 10^9$ cho $e^x$ gây tràn số `Math ERROR`, cần hướng dẫn ngưỡng an toàn $x = 50$ cho hàm mũ.
5. **Liên kết liên môn và Dark mode:** Kết nối sang Vật lí 12 (cực đại vận tốc, gia tốc, công suất) và Hóa học 12 (tốc độ phản ứng); tách biệt nét liền, nét đứt, nét chấm gạch thay vì chỉ dựa vào màu sắc.
