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

# Chương 4: Giới hạn và hàm số liên tục

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Trước lớp 11, đại số chỉ cho phép em thay một con số cụ thể $x_0$ vào biểu thức và tính ngay kết quả. Nếu mẫu số tình cờ bằng $0$ (như $\frac{x^2 - 1}{x - 1}$ tại $x = 1$), máy tính báo lỗi ngay lập tức. Toàn bộ Chương 4 ra đời để giải quyết đúng một câu hỏi rất thú vị: *"Nếu ta không đứng dẫm lên điểm $x = 1$, mà chỉ đi thật sát vào $1$ (như $0{,}9999$ hoặc $1{,}0001$), thì giá trị biểu thức bị hút chặt về con số nào?"*. Con số đích đó chính là **giới hạn**.

Hãy tưởng tượng một cây cầu gỗ bắc qua sông:

- **Giới hạn trái và giới hạn phải** là độ cao mặt đường khi em đi bộ từ bờ trái sát tới mép hở và từ bờ phải sát tới mép hở. Nếu hai mép cầu cao bằng nhau, giới hạn tồn tại (dù ở chính giữa đang bị mất đúng một tấm ván!).
- **Hàm số liên tục** nghĩa là hai mép cầu cao bằng nhau **và** tấm ván ở giữa được lắp vừa khít, giúp em đi thẳng qua mà không phải nhảy bậc hay nhấc bút lên khỏi tờ giấy khi vẽ đồ thị.
- **Tổng cấp số nhân lùi vô hạn** cũng gần gũi không kém: nếu em đi quãng đường $2\text{ m}$ bằng cách bước đầu đi $1\text{ m}$, bước sau đi $\frac{1}{2}\text{ m}$, rồi $\frac{1}{4}\text{ m}$, $\frac{1}{8}\text{ m}$... dù cộng vô hạn bước dương nhưng tổng quãng đường không hề nổ tung ra vô cực mà chạm khít đúng $2\text{ m}$.

Nắm vững Chương 4 không chỉ giúp em làm trọn điểm phần Giới hạn lớp 11, mà còn mở thẳng cánh cửa sang Đạo hàm, Tích phân và Đường tiệm cận của Giải tích lớp 12.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
So với chương trình 2006, GDPT 2018 giảm tải hoàn toàn các bài chứng minh giới hạn bằng định nghĩa hình thức $\varepsilon$-$N$ và $\varepsilon$-$\delta$, chuyển sang tiếp cận trực quan qua bảng số hội tụ và đồ thị trước khi phát biểu định lý. Định lý giá trị trung gian về sự tồn tại nghiệm được trình bày gọn nhẹ qua nhận xét và bài tập vận dụng.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 1, Chương V (cuối Học kỳ 1, sau Thống kê và Hình học song song). | Tập 1, Chương III (ngay sau Dãy số, nối liền mạch từ Chương II). | Tập 1, Chương III (ngay sau Dãy số, giống CTST). |
| Tiếp cận giới hạn hàm số | Dùng bảng giá trị số cho $x \to x_0$ và minh họa đồ thị các hàm phân thức có lỗ thủng. | Định nghĩa qua dãy số $(x_n) \to x_0$ tương đối chặt chẽ, kèm bảng tính tốc độ hội tụ. | Chú trọng ví dụ thực tiễn (chi phí trung bình khi sản lượng tăng lớn, cước điện bậc thang). |
| Định lý giá trị trung gian | Đưa dưới dạng nhận xét và bài tập mở rộng cuối Bài 17. | Trình bày trực quan qua đồ thị cắt trục hoành trong phần ứng dụng của tính liên tục. | Lồng ghép trong bài tập chứng minh phương trình bậc ba có nghiệm. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dưới đây gom một nhóm kỹ năng cốt lõi của Chương 4. Em hãy đọc phần gốc vấn đề trước để hiểu lý do tự nhiên của phép biến đổi, rồi thử nhẩm theo 3 ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Giới hạn dãy số và cấp số nhân lùi vô hạn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi $n$ chạy ra vô cùng lớn ($n \to +\infty$), những đại lượng nhỏ kiểu $\frac{1}{n}$, $\frac{1}{n^2}$ hay $q^n$ (với $|q| < 1$) bị thu nhỏ dần về $0$. Vì vậy, muốn tìm giới hạn của một biểu thức cồng kềnh có cả phần tử lớn lẫn phần tử nhỏ, tư duy tự nhiên nhất là **chia cả tử và mẫu cho số hạng lớn nhất** (bậc $n^k$ cao nhất hoặc cơ số lũy thừa $|a|^n$ lớn nhất). Lúc đó số hạng đầu đàn giữ lại hệ số thật, còn toàn bộ đàn em theo sau đồng loạt biến thành $0$.

Riêng với hiệu hai căn $\sqrt{A} - \sqrt{B}$ tiến cùng về $+\infty$ (dạng $\infty - \infty$), hai cái vô cực trừ nhau chưa biết ai thắng ai, nên ta nhân lượng liên hợp để biến phép trừ thành phép cộng $\sqrt{A} + \sqrt{B}$ ở mẫu, đưa ngay về bài toán chia bậc cao nhất quen thuộc.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính các giới hạn sau:
1. $L_1 = \lim \frac{3n^2 - 2n + 1}{2n^2 + 5}$.
2. $L_2 = \lim \frac{3^n - 2\cdot 5^n}{5^n + 4^n}$.

:::step-walkthrough
::step{number="1" title="Chia tử và mẫu của L_1 cho lũy thừa cao nhất n^2"}
$$L_1 = \lim \frac{3 - \frac{2}{n} + \frac{1}{n^2}}{2 + \frac{5}{n^2}} = \frac{3 - 0 + 0}{2 + 0} = \frac{3}{2}.$$
::
::step{number="2" title="Chia tử và mẫu của L_2 cho cơ số lớn nhất 5^n"}
$$L_2 = \lim \frac{\left(\frac{3}{5}\right)^n - 2}{1 + \left(\frac{4}{5}\right)^n}.$$
Vì $\left|\frac{3}{5}\right| < 1$ và $\left|\frac{4}{5}\right| < 1$ nên $\lim\left(\frac{3}{5}\right)^n = 0$ và $\lim\left(\frac{4}{5}\right)^n = 0$. Do đó $L_2 = \frac{0 - 2}{1 + 0} = -2$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính giới hạn $L = \lim \left(\sqrt{n^2 + 4n} - n\right)$ và biểu diễn số thập phân vô hạn tuần hoàn $0,(36)$ dưới dạng phân số tối giản bằng tổng cấp số nhân lùi vô hạn.

:::step-walkthrough
::step{number="1" title="Nhân lượng liên hợp để phá dạng vô cực trừ vô cực"}
Vì $\sqrt{n^2 + 4n}$ và $n$ đều tiến ra $+\infty$, nhân và chia với biểu thức liên hợp $\sqrt{n^2 + 4n} + n$:
$$L = \lim \frac{(n^2 + 4n) - n^2}{\sqrt{n^2 + 4n} + n} = \lim \frac{4n}{\sqrt{n^2 + 4n} + n}.$$
Chia cả tử và mẫu cho $n > 0$ (với $\frac{\sqrt{n^2 + 4n}}{n} = \sqrt{1 + \frac{4}{n}}$):
$$L = \lim \frac{4}{\sqrt{1 + \frac{4}{n}} + 1} = \frac{4}{\sqrt{1 + 0} + 1} = 2.$$
::
::step{number="2" title="Đổi số thập phân vô hạn tuần hoàn bằng công thức S = u_1 / (1 - q)"}
Tách $0,(36) = 0{,}363636\dots = \frac{36}{100} + \frac{36}{100^2} + \frac{36}{100^3} + \dots$.
Đây là tổng của cấp số nhân lùi vô hạn có số hạng đầu $u_1 = \frac{36}{100}$ và công bội $q = \frac{1}{100}$ ($|q| < 1$):
$$0,(36) = \frac{u_1}{1 - q} = \frac{\frac{36}{100}}{1 - \frac{1}{100}} = \frac{36}{99} = \frac{4}{11}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tính giới hạn dãy chứa sin n trên tử: lim (sin n) / n"}
Với mọi $n \ge 1$, vì $-1 \le \sin n \le 1$ nên $-\frac{1}{n} \le \frac{\sin n}{n} \le \frac{1}{n}$. Do hai biên $\pm\frac{1}{n}$ đều tiến về $0$, phần bị kẹp ở giữa bắt buộc có $\lim \frac{\sin n}{n} = 0$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình vuông $H_1$ có cạnh bằng $4$. Nối trung điểm bốn cạnh của $H_1$ ta được hình vuông $H_2$; tiếp tục nối trung điểm bốn cạnh của $H_2$ ta được hình vuông $H_3$, và cứ lặp lại quá trình này vô hạn lần. Tính tổng diện tích $S = S_1 + S_2 + S_3 + \dots$ và tổng chu vi $C = C_1 + C_2 + C_3 + \dots$ của toàn bộ dãy hình vuông.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập số hạng đầu và công bội rồi áp dụng S = u_1 / (1 - q)"}
- Hình vuông $H_1$ cạnh $a_1 = 4$, nên $S_1 = 16$ và $C_1 = 16$.
- Nối trung điểm các cạnh $H_k$ tạo ra $H_{k+1}$ có cạnh $a_{k+1} = \sqrt{\left(\frac{a_k}{2}\right)^2 + \left(\frac{a_k}{2}\right)^2} = \frac{a_k}{\sqrt{2}}$.
Do đó:
- Diện tích giảm theo công bội $q_S = \left(\frac{1}{\sqrt{2}}\right)^2 = \frac{1}{2}$, nên:
  $$S = \frac{S_1}{1 - \frac{1}{2}} = \frac{16}{1/2} = 32.$$
- Chu vi giảm theo công bội $q_C = \frac{1}{\sqrt{2}}$ ($0 < \frac{1}{\sqrt{2}} < 1$), nên:
  $$C = \frac{C_1}{1 - \frac{1}{\sqrt{2}}} = \frac{16\sqrt{2}}{\sqrt{2} - 1} = 16\sqrt{2}(\sqrt{2} + 1) = 16(2 + \sqrt{2}).$$
::
::method-tab{title="Góc nhìn 2: Dùng tính tự đồng dạng để lập phương trình cho chính S và C"}
Nhận thấy dãy hình vuông từ $H_2$ trở đi ($H_2, H_3, H_4, \dots$) là một bản thu nhỏ chính xác của toàn bộ dãy ban đầu ($H_1, H_2, H_3, \dots$) theo tỷ lệ cạnh $k = \frac{1}{\sqrt{2}}$ (tỷ lệ diện tích $k^2 = \frac{1}{2}$).
- Vì thế tổng diện tích từ $H_2$ trở đi bằng đúng $\frac{1}{2}S$, suy ra:
  $$S = S_1 + \frac{1}{2}S \implies \frac{1}{2}S = 16 \implies S = 32.$$
- Tương tự, tổng chu vi từ $H_2$ trở đi bằng $\frac{1}{\sqrt{2}}C$, suy ra:
  $$C = C_1 + \frac{1}{\sqrt{2}}C \implies \left(1 - \frac{1}{\sqrt{2}}\right)C = 16 \implies C = 16(2 + \sqrt{2}).$$
Cách nhìn tự đồng dạng này cũng giúp em thấy ngay: nếu đề hỏi tổng từ $H_2$ trở đi thì chỉ lấy $S - S_1 = 16$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Giới hạn hàm số tại một điểm và khử dạng 0/0" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi thay $x = x_0$ vào phân thức $\frac{f(x)}{g(x)}$ và thấy cả tử lẫn mẫu đều bằng $0$, điều đó không có nghĩa là giới hạn bằng $0$ hay bằng $1$. Nó chỉ báo hiệu rằng **tử và mẫu đang cùng ẩn giấu chung một nhân tử $(x - x_0)$**. Việc của em là lôi nhân tử $(x - x_0)$ đó ra rồi gạch bỏ (khi $x$ tiến sát $x_0$ thì $x \neq x_0$, nên rút gọn hoàn toàn hợp lệ!).

- Nếu là **đa thức**: chia đa thức hoặc dùng lược đồ Horner tách $(x - x_0)$.
- Nếu có **căn thức**: nhân liên hợp theo $a^2 - b^2$ (căn bậc hai) hoặc $a^3 - b^3$ (căn bậc ba).
- Nếu có **cả hai căn khác bậc** như $\sqrt{u(x)} - \sqrt[3]{v(x)}$: tính xem tại $x_0$ mỗi căn bằng mấy (giả sử cùng bằng hằng số $c$), rồi **thêm và bớt đúng số $c$** ở tử số để tách thành hai bài toán liên hợp độc lập.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính giới hạn $L = \lim_{x \to 2} \frac{x^2 - 5x + 6}{x - 2}$.

:::step-walkthrough
::step{number="1" title="Kiểm tra dạng vô định tại x = 2"}
Thay $x = 2$ thấy tử $2^2 - 5\cdot 2 + 6 = 0$ và mẫu $2 - 2 = 0$, nên có dạng $\frac{0}{0}$.
::
::step{number="2" title="Phân tích nhân tử (x - 2) rồi rút gọn"}
$$L = \lim_{x \to 2} \frac{(x - 2)(x - 3)}{x - 2} = \lim_{x \to 2} (x - 3) = 2 - 3 = -1.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.**
1. Tính giới hạn $L = \lim_{x \to 1} \frac{\sqrt{3x + 1} - 2}{x - 1}$.
2. (Bài toán ngược) Tìm hai số thực $a, b$ biết $\lim_{x \to 1} \frac{x^2 + ax + b}{x - 1} = 5$.

:::step-walkthrough
::step{number="1" title="Nhân lượng liên hợp bậc hai cho ý 1"}
Tại $x = 1$, tử là $\sqrt{4} - 2 = 0$ và mẫu là $0$. Nhân tử và mẫu với $\sqrt{3x + 1} + 2$:
$$L = \lim_{x \to 1} \frac{(3x + 1) - 4}{(x - 1)(\sqrt{3x + 1} + 2)} = \lim_{x \to 1} \frac{3(x - 1)}{(x - 1)(\sqrt{3x + 1} + 2)} = \lim_{x \to 1} \frac{3}{\sqrt{3x + 1} + 2} = \frac{3}{2 + 2} = \frac{3}{4}.$$
::
::step{number="2" title="Suy ngược điều kiện tử bằng 0 tại x = 1 cho ý 2"}
Nếu tại $x = 1$ mà tử số $1 + a + b \neq 0$, phân thức có dạng $\frac{c}{0}$ sẽ nổ ra vô cực chứ không thể bằng $5$. Vậy bắt buộc tử bằng $0$ tại $x = 1$, tức là:
$$1 + a + b = 0 \implies b = -1 - a.$$
Thay $b = -1 - a$ vào tử để tách nhân tử $(x - 1)$:
$$x^2 + ax - 1 - a = (x^2 - 1) + a(x - 1) = (x - 1)(x + 1 + a).$$
Khi đó $\lim_{x \to 1} \frac{(x - 1)(x + 1 + a)}{x - 1} = \lim_{x \to 1}(x + 1 + a) = 2 + a$.
Cho bằng $5$ được $2 + a = 5 \implies a = 3$, suy ra $b = -1 - 3 = -4$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu ý 2 chỉ hỏi giá trị của tổng a + b thì mất mấy giây?"}
Vì điều kiện khử dạng $\frac{0}{0}$ ở bước đầu đã cho ngay $1 + a + b = 0$, nên tổng $a + b = -1$ suy ra chỉ trong 2 giây mà thậm chí không cần giải tìm từng số $a, b$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tính giới hạn sau:
$$L = \lim_{x \to 1} \frac{\sqrt{3x + 1} - \sqrt[3]{5x + 3}}{x - 1}.$$

:::method-compare
::method-tab{title="Góc nhìn 1: Thêm bớt hằng số chung rồi nhân liên hợp từng phần"}
Tại $x = 1$, ta có $\sqrt{3\cdot 1 + 1} = 2$ và $\sqrt[3]{5\cdot 1 + 3} = 2$, nên biểu thức có dạng $\frac{0}{0}$.
Thêm và bớt đúng giá trị chung $2$ trên tử để tách hai căn khác bậc:
$$L = \lim_{x \to 1} \frac{\sqrt{3x + 1} - 2}{x - 1} - \lim_{x \to 1} \frac{\sqrt[3]{5x + 3} - 2}{x - 1} = L_1 - L_2.$$
- Theo Ví dụ 2, $L_1 = \frac{3}{4}$.
- Với $L_2$, dùng hằng đẳng thức $a - b = \frac{a^3 - b^3}{a^2 + ab + b^2}$:
  $$L_2 = \lim_{x \to 1} \frac{(5x + 3) - 8}{(x - 1)\left(\sqrt[3]{(5x + 3)^2} + 2\sqrt[3]{5x + 3} + 4\right)}$$
  $$= \lim_{x \to 1} \frac{5}{\sqrt[3]{(5x + 3)^2} + 2\sqrt[3]{5x + 3} + 4} = \frac{5}{4 + 4 + 4} = \frac{5}{12}.$$
Vậy $L = L_1 - L_2 = \frac{3}{4} - \frac{5}{12} = \frac{4}{12} = \frac{1}{3}$.
::
::method-tab{title="Góc nhìn 2: Nhận diện định nghĩa đạo hàm tại điểm x = 1"}
*(Dành cho khi em đã học Chương 7 Đạo hàm hoặc ôn thi trắc nghiệm THPT và ĐGNL)*
Đặt $g(x) = \sqrt{3x + 1} - \sqrt[3]{5x + 3}$. Nhận thấy $g(1) = 2 - 2 = 0$, nên theo định nghĩa đạo hàm tại $x_0 = 1$:
$$L = \lim_{x \to 1} \frac{g(x) - g(1)}{x - 1} = g'(1).$$
Tính nhanh đạo hàm từng số hạng tại $x = 1$:
- Với $u(x) = \sqrt{3x + 1}$: $u'(1) = \frac{3}{2\sqrt{3\cdot 1 + 1}} = \frac{3}{4}$.
- Với $v(x) = (5x + 3)^{1/3}$: $v'(1) = \frac{5}{3\sqrt[3]{(5\cdot 1 + 3)^2}} = \frac{5}{12}$.
Suy ra tức thì $L = \frac{3}{4} - \frac{5}{12} = \frac{1}{3}$ trong vòng 15 giây! (Lưu ý: chỉ dùng trong trắc nghiệm; ở bài tự luận học kỳ 1 lớp 11 vẫn phải trình bày theo Góc nhìn 1).
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng số học bằng CALC và tránh lỗi mất chữ số"}
- Bước 1: Nhập biểu thức $\frac{\sqrt{3X + 1} - \sqrt[3]{5X + 3}}{X - 1}$ vào màn hình.
- Bước 2: Nhấn `CALC`, nhập `1 + 10^(-6)` rồi nhấn `=`, máy hiện `0.3333333...` ($\frac{1}{3}$). Nhập tiếp `1 - 10^(-6)` cũng ra `0.3333333...`.
- Lưu ý: không nhập độ lệch quá nhỏ như `1 + 10^(-12)` vì máy tính chỉ lưu khoảng 15 chữ số có nghĩa, phép trừ hai số rất gần $2$ sẽ bị triệt tiêu số học làm sai kết quả.
::

::::

::::problem-type-tab{title="Dạng 3: Giới hạn tại vô cực và giới hạn một phía" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Có hai tình huống rất hay làm học sinh mất điểm oan trong Dạng 3, nhưng hiểu gốc rồi thì dễ cực kỳ:

1. **Giới hạn tại $x \to -\infty$ có căn bậc chẵn:** Khi đưa $x^2$ ra khỏi dấu căn bậc hai, $\sqrt{x^2}$ luôn là số không âm, tức bằng $|x|$. Nếu $x \to +\infty$ thì $|x| = x$, nhưng nếu **$x \to -\infty$** (tức $x < 0$) thì $|x| = -x$. Một dấu trừ tự động nhảy ra trước căn!
2. **Giới hạn một phía dạng $\frac{c}{0}$ ($c \neq 0$):** Đây **không phải** dạng vô định. Tử khác $0$ chia cho mẫu tiến sát về $0$ thì độ lớn chắc chắn nổ ra vô cực ($\infty$). Câu hỏi duy nhất cần trả lời là nó mang dấu $+$ hay dấu $-$, và chỉ cần kiểm tra dấu của tử nhân dấu của mẫu ở phía $x > x_0$ hay $x < x_0$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính hai giới hạn một phía:
$$L_- = \lim_{x \to 2^-} \frac{x + 1}{x - 2} \quad \text{và} \quad L_+ = \lim_{x \to 2^+} \frac{x + 1}{x - 2}.$$

:::step-walkthrough
::step{number="1" title="Xét dấu tử và mẫu khi x tiến về 2 từ bên trái (x < 2)"}
- Tử số: $\lim_{x \to 2^-} (x + 1) = 3 > 0$.
- Mẫu số: $\lim_{x \to 2^-} (x - 2) = 0$, và vì $x < 2$ nên $x - 2 < 0$ (mẫu tiến về $0$ qua giá trị âm).
Dương chia âm bằng âm, nên $L_- = -\infty$.
::
::step{number="2" title="Xét dấu khi x tiến về 2 từ bên phải (x > 2)"}
Tử tiến về $3 > 0$, mẫu tiến về $0$ và $x - 2 > 0$, nên $L_+ = +\infty$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính giới hạn $L = \lim_{x \to -\infty} \frac{\sqrt{4x^2 + 1} + x}{2x - 1}$.

:::step-walkthrough
::step{number="1" title="Đặt x^2 ra ngoài căn với lưu ý x < 0"}
Vì $x \to -\infty$ nên $x < 0$, do đó $\sqrt{x^2} = |x| = -x$:
$$\sqrt{4x^2 + 1} = \sqrt{x^2\left(4 + \frac{1}{x^2}\right)} = |x|\sqrt{4 + \frac{1}{x^2}} = -x\sqrt{4 + \frac{1}{x^2}}.$$
::
::step{number="2" title="Rút gọn x ở cả tử và mẫu"}
$$L = \lim_{x \to -\infty} \frac{-x\sqrt{4 + \frac{1}{x^2}} + x}{x\left(2 - \frac{1}{x}\right)} = \lim_{x \to -\infty} \frac{-\sqrt{4 + \frac{1}{x^2}} + 1}{2 - \frac{1}{x}} = \frac{-2 + 1}{2} = -\frac{1}{2}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đổi đề sang x tiến tới +vô cực thì kết quả là bao nhiêu?"}
Khi $x \to +\infty$ thì $\sqrt{x^2} = x$, nên tử thành $+\sqrt{4 + \frac{1}{x^2}} + 1 \to 2 + 1 = 3$, kết quả đổi thành $\frac{3}{2}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tính giới hạn $L = \lim_{x \to -\infty} \left(\sqrt{x^2 + 4x + 5} + x\right)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Nhân liên hợp rồi chia cho x (nhớ |x| = -x)"}
Kiểm tra thấy khi $x \to -\infty$, $\sqrt{x^2 + 4x + 5} \to +\infty$ còn $x \to -\infty$, nên đây là dạng vô định $\infty - \infty$.
Nhân và chia với lượng liên hợp $\sqrt{x^2 + 4x + 5} - x$ (luôn dương khi $x < 0$):
$$L = \lim_{x \to -\infty} \frac{(x^2 + 4x + 5) - x^2}{\sqrt{x^2 + 4x + 5} - x} = \lim_{x \to -\infty} \frac{4x + 5}{-x\sqrt{1 + \frac{4}{x} + \frac{5}{x^2}} - x}.$$
Chia cả tử và mẫu cho $x$:
$$L = \lim_{x \to -\infty} \frac{4 + \frac{5}{x}}{-\sqrt{1 + \frac{4}{x} + \frac{5}{x^2}} - 1} = \frac{4}{-1 - 1} = -2.$$
::
::method-tab{title="Góc nhìn 2: Tách bình phương hoàn chỉnh bên trong căn"}
Viết lại biểu thức dưới căn thành hằng đẳng thức: $x^2 + 4x + 5 = (x + 2)^2 + 1$.
Khi $x \to -\infty$, đại lượng $x + 2$ mang dấu âm rất lớn và hằng số $+1$ trở nên không đáng kể so với $(x + 2)^2$.
Chính xác hơn, $\sqrt{(x + 2)^2 + 1} - |x + 2| = \frac{1}{\sqrt{(x + 2)^2 + 1} + |x + 2|} \to 0$.
Mà với $x < -2$ thì $|x + 2| = -(x + 2) = -x - 2$.
Do đó:
$$\sqrt{x^2 + 4x + 5} + x = \left(\sqrt{(x + 2)^2 + 1} - |x + 2|\right) + (-x - 2 + x) \to 0 - 2 = -2.$$
Cách này giải thích ngay vì sao đồ thị $y = \sqrt{x^2 + 4x + 5} + x$ tiệm cận ngang đường $y = -2$ ở phía âm vô cực!
::
:::

::::

::::problem-type-tab{title="Dạng 4: Hàm số liên tục và chứng minh có nghiệm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng thuộc máy móc $3$ dòng điều kiện liên tục; hãy kiểm tra đúng bản chất cây cầu: muốn hàm số $f(x)$ liên tục tại $x_0$, ba thứ phải cùng khớp tại một con số hữu hạn:
1. Nhánh bên trái đi sát về một độ cao $L_- = \lim_{x \to x_0^-} f(x)$.
2. Nhánh bên phải đi sát về đúng độ cao đó $L_+ = \lim_{x \to x_0^+} f(x)$.
3. Ngay tại điểm $x_0$, hàm xác định và chấm đúng vào vị trí $f(x_0) = L_- = L_+$.

Còn về ứng dụng chứng minh phương trình $f(x) = 0$ có nghiệm: nếu đồ thị là một đường **liền nét** trên đoạn $[a; b]$ (tức liên tục trên $[a; b]$), đầu bên trái nằm dưới mực nước ($f(a) < 0$) còn đầu bên phải nằm trên mặt nước ($f(b) > 0$), tức $f(a)\cdot f(b) < 0$, thì sợi dây liền nét bắt buộc phải cắt ngang mặt nước $y = 0$ ít nhất một lần trong khoảng $(a; b)$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xét tính liên tục tại điểm $x = 2$ của hàm số:
$$f(x) = \begin{cases} \dfrac{x^2 - 4}{x - 2} & \text{khi } x \neq 2 \\ 5 & \text{khi } x = 2 \end{cases}$$

:::step-walkthrough
::step{number="1" title="Tính giới hạn của f(x) khi x tiến tới 2"}
Khi $x \to 2$ (tức $x \neq 2$), dùng công thức nhánh trên:
$$\lim_{x \to 2} f(x) = \lim_{x \to 2} \frac{(x - 2)(x + 2)}{x - 2} = \lim_{x \to 2} (x + 2) = 4.$$
::
::step{number="2" title="So sánh với giá trị thực tế f(2)"}
Theo nhánh dưới, $f(2) = 5$. Vì $\lim_{x \to 2} f(x) = 4 \neq 5 = f(2)$, hàm số **gián đoạn** tại $x = 2$ (đồ thị có một lỗ thủng tại $(2; 4)$ và một điểm chấm rời ở $(2; 5)$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để hàm số sau liên tục trên tập xác định $\left[-\frac{1}{3}; +\infty\right)$:
$$f(x) = \begin{cases} \dfrac{\sqrt{3x + 1} - \sqrt[3]{5x + 3}}{x - 1} & \text{khi } x \neq 1 \\ m^2 - \dfrac{2}{3} & \text{khi } x = 1 \end{cases}$$

:::step-walkthrough
::step{number="1" title="Kiểm tra tính liên tục trên từng khoảng ngoài điểm ghép nhánh"}
Điều kiện xác định của căn thức $\sqrt{3x + 1}$ là $x \ge -\frac{1}{3}$. Tại mọi $x \in \left[-\frac{1}{3}; +\infty\right) \setminus \{1\}$, tử số và mẫu số đều là các hàm sơ cấp liên tục và mẫu $x - 1 \neq 0$, nên hàm số tự nhiên liên tục trên từng nhánh. Do đó, ta chỉ cần đảm bảo hàm liên tục tại điểm ghép nhánh $x = 1$.
::
::step{number="2" title="Ép giới hạn tại x = 1 bằng đúng f(1)"}
Theo kết quả Ví dụ 3 của Dạng 2, ta đã tính được:
$$\lim_{x \to 1} f(x) = \frac{1}{3}.$$
Để hàm số liên tục tại $x = 1$, cần $\lim_{x \to 1} f(x) = f(1)$:
$$m^2 - \frac{2}{3} = \frac{1}{3} \iff m^2 = 1 \iff m = \pm 1.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi đề cho 3 nhánh (x < 1, x = 1, x > 1) thì phải kiểm tra thêm gì?"}
Em phải tính riêng cả $\lim_{x \to 1^-} f(x)$ và $\lim_{x \to 1^+} f(x)$ chứ không được tính gộp, rồi cho cả hai giới hạn trái, phải bằng đúng $f(1)$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Chứng minh rằng phương trình
$$m(x + 1)(x - 1)(x - 2) + 2x^2 - 4x + 1 = 0$$
luôn có ít nhất $2$ nghiệm thực phân biệt với mọi giá trị của tham số $m$.

:::method-compare
::method-tab{title="Góc nhìn 1: Chọn điểm thử triệt tiêu tham số m"}
Đặt $f(x) = m(x + 1)(x - 1)(x - 2) + 2x^2 - 4x + 1$. Vì $f(x)$ là hàm đa thức nên liên tục trên toàn $\mathbb{R}$.
Để loại bỏ ảnh hưởng của $m$, thay lần lượt ba nghiệm của phần nhân $m$ là $x = -1$, $x = 1$, $x = 2$:
- $f(-1) = 0 + 2(-1)^2 - 4(-1) + 1 = 7 > 0$.
- $f(1) = 0 + 2(1)^2 - 4(1) + 1 = -1 < 0$.
- $f(2) = 0 + 2(2)^2 - 4(2) + 1 = 1 > 0$.
Ta thu được hai tích trái dấu:
- Trên $[-1; 1]$: $f(-1)\cdot f(1) = -7 < 0$, nên phương trình có ít nhất $1$ nghiệm $x_1 \in (-1; 1)$.
- Trên $[1; 2]$: $f(1)\cdot f(2) = -1 < 0$, nên phương trình có ít nhất $1$ nghiệm $x_2 \in (1; 2)$.
Vì hai khoảng $(-1; 1)$ và $(1; 2)$ hoàn toàn rời nhau, hai nghiệm $x_1, x_2$ chắc chắn phân biệt.
::
::method-tab{title="Góc nhìn 2: Phân tích đồ thị tổng và kiểm tra bậc phương trình"}
Về mặt hình học, nghiệm của phương trình chính là hoành độ giao điểm của parabol cố định $y = 2x^2 - 4x + 1$ với đường cong chứa tham số $y = -m(x + 1)(x - 1)(x - 2)$.
- Nếu $m = 0$: phương trình thành bậc hai $2x^2 - 4x + 1 = 0$ có $\Delta' = 4 - 2 = 2 > 0$, nên có $2$ nghiệm phân biệt ($x = 1 \pm \frac{\sqrt{2}}{2}$, một nghiệm trong $(-1; 1)$ và một nghiệm trong $(1; 2)$).
- Nếu $m \neq 0$: $f(x)$ là đa thức bậc $3$ và đã có $2$ nghiệm $x_1 \in (-1; 1)$, $x_2 \in (1; 2)$ như Góc nhìn 1 (thực tế còn có nghiệm thứ $3$ ngoài $[-1; 2]$ khi $m \neq 0$).
Vậy với mọi $m \in \mathbb{R}$, phương trình luôn có ít nhất $2$ nghiệm phân biệt.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 4 có nhiều chỗ chỉ lệch một dấu trừ hay một điều kiện biên là kết quả đảo ngược hoàn toàn. Em hãy nhớ kiểm tra bốn chốt chặn dưới đây.

::trap-alert{title="Vướng 1: Quên dấu trừ khi đưa x^2 ra khỏi căn lúc x tiến tới âm vô cực"}
Nhiều bạn viết máy móc $\sqrt{x^2 + 4x} = x\sqrt{1 + \frac{4}{x}}$ cả khi $x \to -\infty$, khiến kết quả $\lim_{x \to -\infty}\frac{\sqrt{4x^2 + 1}}{x - 1}$ bị sai thành $+2$ thay vì $-2$. Quy tắc không bao giờ quên: $\sqrt{x^2} = |x|$. Nếu $x \to -\infty$ thì $x$ đang âm, nên $|x| = -x$. Tự kiểm tra trong 3 giây: thay thử $x = -1000$ bằng mắt, tử $\sqrt{4x^2+1}$ luôn dương còn mẫu $x - 1$ âm, nên kết quả bắt buộc phải âm!
::

::trap-alert{title="Vướng 2: Ngộ nhận 'tồn tại giới hạn tại x_0 thì hàm số liên tục tại x_0'"}
Nếu $\lim_{x \to 2^-} f(x) = \lim_{x \to 2^+} f(x) = 4$, ta mới biết hai mép cầu cao bằng nhau ở độ cao $4$, chưa chắc cây cầu đã liền! Nếu $f(2)$ không xác định (lỗ thủng) hoặc $f(2) = 5 \neq 4$ (như Ví dụ 1 Dạng 4), hàm số vẫn gián đoạn tại $x = 2$. Luôn kiểm tra đủ ba yếu tố: giới hạn trái, giới hạn phải và giá trị $f(x_0)$.
::

::trap-alert{title="Vướng 3: Tách giới hạn khi các thành phần tiến ra vô cực (dạng vô cực trừ vô cực)"}
Đừng bao giờ viết $\lim (\sqrt{n^2 + 2n} - n) = \lim\sqrt{n^2 + 2n} - \lim n = (+\infty) - (+\infty) = 0$. Quy tắc $\lim(u_n - v_n) = \lim u_n - \lim v_n$ chỉ được phép dùng khi **cả hai giới hạn đều là số hữu hạn**. Ở đây kết quả đúng sau khi nhân liên hợp là $1$, không phải $0$.
::

::trap-alert{title="Vướng 4: Nhầm dấu công bội âm trong CSN lùi vô hạn và áp dụng sai định lý liên tục"}
Với tổng $S = 1 - \frac{1}{2} + \frac{1}{4} - \frac{1}{8} + \dots$, công bội là $q = -\frac{1}{2}$ chứ không phải $\frac{1}{2}$, nên $S = \frac{1}{1 - (-1/2)} = \frac{2}{3}$ (nếu thay $q = \frac{1}{2}$ sẽ ra $2$ là sai). Ngoài ra, khi dùng $f(a)\cdot f(b) < 0$ để chứng minh có nghiệm, bắt buộc phải kiểm tra hàm $f(x)$ liên tục trên **cả đoạn $[a; b]$** (ví dụ hàm $y = \frac{1}{x - 1}$ có $f(0)\cdot f(2) = -1 < 0$ nhưng không có nghiệm trên $[0; 2]$ vì bị đứt gãy tại $x = 1 \in [0; 2]$).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật, ma trận kỳ thi và điểm mù hiển thị để đội ngũ biên tập và kỹ sư Ahademy phát triển Chương 4:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `StemMarkdownRenderer` (`\lim_{x \to x_0}`, `\infty`, `\sqrt[3]{...}`, `\frac`, `\begin{cases}...\end{cases}`), `ComarkMarkdownRenderer` (bảng GFM cho bảng hội tụ, các thẻ tương tác chuẩn).
- **Giới hạn hiện tại trong mã nguồn:**
  - `math-2d` chưa hỗ trợ hàm phân nhánh (piecewise) với miền xác định từng nhánh, chưa vẽ được chấm tròn rỗng (hollow dot) cho lỗ thủng và chấm tròn đặc (filled dot) cho giá trị $f(x_0)$ tách rời, chưa vẽ tiệm cận đứng/ngang nét đứt.
  - `stem-math-tokens.ts` thiếu `\xrightarrow{x \to 1}`, `\cancel{...}` (rất hữu ích khi minh họa gạch bỏ nhân tử $(x - x_0)$), và chưa bỏ qua an toàn `\displaystyle`.
- **Khối mới đề xuất (nâng cấp `math-2d` và thêm khối `limit-zoom-table`):**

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

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Tỷ trọng và độ khó | Liên kết chương sau |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 0 đến 1 câu trực tiếp (giới hạn dãy hoặc CSN lùi vô hạn), là công cụ bắt buộc cho tiệm cận đứng, ngang, xiên ở Toán 12 | 2% đến 4% trực tiếp | Đạo hàm (Chương 7) và Tiệm cận (Toán 12 Chương 1) |
| ĐGNL HSA | Giới hạn dạng $\frac{0}{0}$ chứa căn, tìm tham số $m$ để hàm liên tục tại $x_0$, hình học lồng nhau dùng CSN lùi vô hạn | 6% đến 8% (TH đến VD) | Giải tích hàm số |
| ĐGNL V-ACT | Tính nhanh giới hạn dãy phân thức, tổng CSN lùi vô hạn, đọc tính liên tục từ đồ thị | 4% đến 6% (NB đến TH) | Đọc đồ thị hàm số |
| ĐGTD TSA | Đúng/Sai kiểm tra hiểu sâu định lý giới hạn, phản ví dụ liên tục, bài toán ngược tìm $a, b$ từ giới hạn hữu hạn | 6% đến 8% (TH đến VDC) | Bài toán tham số giải tích |

- **Khung sinh đề tương tự:**
  - Bộ 1 (chống quên dấu âm vô cực): đảo $x \to +\infty$ sang $x \to -\infty$ làm `whatIfTwist` trong $\lim \frac{\sqrt{ax^2+bx}+cx}{dx+e}$.
  - Bộ 2 (chống nhân liên hợp sai bậc): đổi cặp $(\sqrt{ax+b}, \sqrt[3]{cx+d})$ sao cho tại $x_0$ hai căn cùng bằng $k \in \{2; 3\}$.
  - Bộ 3 (chống quên xét hai phía): hàm chứa $|x - x_0|$ trên tử và $(x - x_0)$ dưới mẫu.
  - Chuỗi `checkpointSteps`: (1) Nhận dạng đúng dạng ($\frac{0}{0}$, $\frac{\infty}{\infty}$, hay $\frac{c}{0}$); (2) Chọn hằng số thêm bớt hoặc lũy thừa chia; (3) Rút gọn nhân tử gây $0$ và kết luận.

### Điểm mù kỹ thuật cần lưu ý

1. **Mất kết nối giữa Chương 4 Lớp 11 và Đường tiệm cận Lớp 12:** Nên gắn một khối preview trực quan ở cuối bài Giới hạn vô cực để học sinh thấy $\lim_{x \to +\infty} f(x) = 2$ nghĩa là đồ thị ôm sát đường ngang $y = 2$.
2. **Ngộ nhận dùng mẹo L'Hôpital cho mọi phân thức:** Cần đưa phản ví dụ rõ ràng như $\lim_{x \to 1}\frac{x + 2}{x + 1} = \frac{3}{2}$ (nếu đạo hàm bừa sẽ ra $1$) để nhấn mạnh điều kiện bắt buộc phải có dạng $\frac{0}{0}$ hoặc $\frac{\infty}{\infty}$.
3. **Hiển thị phân số liên hợp bậc ba trên điện thoại:** Cần quy ước mỗi bước biến đổi có mẫu liên hợp dài như $\sqrt[3]{(5x+3)^2} + 2\sqrt[3]{5x+3} + 4$ phải xuống dòng riêng, mỗi dòng tối đa một dấu `=`.
4. **Lỗi `NaN` của căn bậc ba trên miền âm trong `math-2d`:** `tokenizeMathExpression` trong `StemMarkdownRenderer.tsx` chưa có `cbrt`, còn `Math.pow(-8, 1/3)` trong JavaScript trả về `NaN`, làm mất nửa trái đồ thị $y = \sqrt[3]{x}$; cần bổ sung hàm `cbrt` gọi `Math.cbrt(arg)`.
5. **Cầu nối liên môn:** Giới hạn dãy số liên kết trực tiếp phân tích độ phức tạp tiệm cận thuật toán ($O(n), O(\log n)$) ở Tin học, còn $\lim_{\Delta t \to 0}\frac{\Delta s}{\Delta t}$ mở thẳng sang Đạo hàm (Chương 7) và Động học Vật lí.
