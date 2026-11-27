---
topicId: "math-11-ch02-sequences-arithmetic-geometric-progressions"
subject: "math"
grade: 11
chapterNumber: 2
title: "Dãy số, cấp số cộng và cấp số nhân"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương II (Bài 5: Dãy số; Bài 6: Cấp số cộng; Bài 7: Cấp số nhân)"
  ctst: "Tập 1, Chương II (Bài 1: Dãy số; Bài 2: Cấp số cộng; Bài 3: Cấp số nhân)"
  cd: "Tập 1, Chương II (Bài 1: Dãy số; Bài 2: Cấp số cộng; Bài 3: Cấp số nhân)"
examWeight:
  thpt: "4% đến 6% (thường gồm 1 câu Phần I NB/TH và 1 câu bài toán thực tế lãi kép hoặc tăng trưởng ở Phần II hoặc Phần III)"
  hsa: "6% đến 8%"
  vact: "6% đến 8%"
  tsa: "8% đến 10%"
estimatedStudyHours: 14
prerequisites:
  - "math-10-ch03-functions-and-quadratics"
  - "math-10-ch01-logic-and-sets"
unlocks:
  - "math-11-ch04-limits-continuity"
  - "math-11-ch06-exponential-logarithmic-functions"
  - "informatics-11-recursion-dynamic-programming"
---

# Chương 2: Dãy số, cấp số cộng và cấp số nhân

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu em từng thấy dãy ký hiệu $u_1, u_2, \dots, u_n$ kèm các công thức tổng $S_n$ hơi khô khan, hãy thử nhìn Chương 2 như câu chuyện về **những bước nhảy theo thời gian**. Khác với hàm số thông thường chạy liền nét trên toàn trục số, dãy số chỉ ghi lại trạng thái tại các mốc rời rạc $n = 1, 2, 3, \dots$ (như số tiền trong tài khoản cuối mỗi tháng, hay số vi khuẩn sau mỗi giờ).

Trong thế giới các bước nhảy đó, có hai quy luật quen thuộc nhất:

- **Cấp số cộng giống như bước lên một cầu thang đều bậc:** Mỗi bước lên, độ cao cộng thêm đúng một khoảng cố định $d$ (ví dụ mỗi tháng bỏ ống heo đúng $5$ triệu đồng). Tổng độ cao hay tổng tiền sau nhiều bước tăng đều đặn theo đường thẳng.
- **Cấp số nhân giống như gấp đôi một tờ giấy nhiều lần:** Mỗi lần gấp, độ dày nhân lên gấp $q$ lần (hoặc mỗi tháng tiền gửi ngân hàng được nhân thêm $1 + r$ nhờ lãi kép). Ban đầu cầu thang tăng có vẻ nhanh hơn, nhưng chỉ sau vài chục bước, phép nhân của cấp số nhân sẽ bứt tốc vượt xa phép cộng hàng triệu lần.

Chẳng hạn, nếu hai bạn cùng tiết kiệm $5$ triệu đồng mỗi tháng: bạn A cất tiền mặt không lãi suất sau $20$ năm có $1{,}2$ tỷ đồng, còn bạn B gửi tiết kiệm đều đầu mỗi tháng với lãi suất kép $0{,}6\%$/tháng sẽ vượt mức $2{,}68$ tỷ đồng. Toàn bộ công thức của Chương 2 chỉ là cách viết gọn hai quy luật cộng đều và nhân đều đó, nên chỉ cần hiểu đúng nhịp bước nhảy, em sẽ tự suy ra được mọi công thức.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Thay đổi lớn nhất của GDPT 2018 là **đưa bài Phương pháp quy nạp toán học ra khỏi Toán 11 bắt buộc** (chuyển sang Chuyên đề học tập Toán 10). Vì vậy, ở Chương 2 lớp 11, học sinh không bắt buộc chứng minh công thức $u_n$ bằng quy nạp mà ưu tiên dự đoán quy luật, biến đổi dãy phụ tuyến tính, xét hiệu $u_{n+1} - u_n$ hoặc xét thương $\frac{u_{n+1}}{u_n}$ (khi $u_n > 0$), đồng thời tăng mạnh bài toán tài chính và sinh học.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 3 bài (Bài 5, 6, 7). Đưa ví dụ dãy Fibonacci và mô hình gửi tiết kiệm trực tiếp trong bài. | 3 bài (Bài 1, 2, 3). Trình bày rõ định nghĩa dãy số là ánh xạ từ $\mathbb{N}^*$ vào $\mathbb{R}$, có minh họa chấm rời rạc. | 3 bài (Bài 1, 2, 3). Kết nối chặt tổng $S_n$ của CSN với bài toán bàn cờ vua và khấu hao máy móc. |
| Xét tính tăng giảm | Chủ yếu dùng xét hiệu $u_{n+1} - u_n$ và xét thương $\frac{u_{n+1}}{u_n}$ khi $u_n > 0$. | Nhấn mạnh thêm nhận xét dãy đan dấu không tăng không giảm (ví dụ $u_n = (-1)^n$). | Kết hợp kiểm tra vài số hạng đầu để dự đoán rồi mới biến đổi hiệu hoặc thương tổng quát. |
| Quy ước $S_n$ khi $q = 1$ | Nêu tách bạch $q \neq 1$ và $q = 1$ ngay trong khung định lý. | Tương tự KNTT, nhấn mạnh lỗi chia cho $0$ nếu quên xét $q = 1$. | Lồng ví dụ tính tổng dãy hằng $u_n = c$ vừa là CSC ($d = 0$) vừa là CSN ($q = 1$). |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dưới đây gom một mạch kiến thức cốt lõi. Em hãy đi từ phần giải thích gốc vấn đề rồi tự thử nháp trước khi mở lời giải ở ba ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Dãy số, tính đơn điệu và tính bị chặn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đứng trước một dãy số $(u_n)$, có ba câu hỏi tự nhiên nhất em luôn muốn biết:

1. **Dãy đang đi lên (tăng) hay đi xuống (giảm)?** Chỉ cần đứng tại bước thứ $n$ và nhìn sang bước ngay kế tiếp $n + 1$: nếu $u_{n+1} - u_n > 0$ với mọi $n \ge 1$ thì mỗi bước đều cao hơn bước trước (dãy tăng); ngược lại nếu $u_{n+1} - u_n < 0$ là dãy giảm. Khi biểu thức toàn phép nhân hoặc lũy thừa dương ($u_n > 0$), so sánh tỷ số $\frac{u_{n+1}}{u_n}$ với $1$ sẽ gọn hơn phép trừ.
2. **Dãy có bị nhốt trong một khoảng trần và sàn nào không (bị chặn)?** Nếu tìm được một cái trần $M$ sao cho $u_n \le M$ với mọi $n$ (bị chặn trên) và một cái sàn $m$ sao cho $u_n \ge m$ với mọi $n$ (bị chặn dưới), dãy đó gọi là bị chặn. Cách tìm tự nhiên nhất với phân thức là tách phần nguyên để cô lập $n$ vào một chỗ duy nhất.
3. **Với dãy truy hồi $u_{n+1} = a u_n + b$, làm sao tìm $u_n$ ngay mà không phải tính từng bước?** Ý tưởng là dịch chuyển dãy đi một hằng số cân bằng $c$ ($v_n = u_n - c$) sao cho phần cộng dư $+b$ biến mất, biến $(v_n)$ thành cấp số nhân thuần túy.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho dãy số $(u_n)$ với $u_n = \frac{2n - 1}{n + 1}$ ($n \in \mathbb{N}^*$). Viết $3$ số hạng đầu tiên và xét tính tăng, giảm của dãy số.

:::step-walkthrough
::step{number="1" title="Tính 3 số hạng đầu bằng cách thay n = 1, 2, 3"}
- $u_1 = \frac{2\cdot 1 - 1}{1 + 1} = \frac{1}{2}$.
- $u_2 = \frac{2\cdot 2 - 1}{2 + 1} = 1$.
- $u_3 = \frac{2\cdot 3 - 1}{3 + 1} = \frac{5}{4}$.
Quan sát thấy $\frac{1}{2} < 1 < \frac{5}{4}$, ta dự đoán dãy tăng.
::
::step{number="2" title="Chứng minh tổng quát bằng hiệu u_{n+1} - u_n"}
Xét hiệu với mọi $n \ge 1$:
$$u_{n+1} - u_n = \frac{2(n + 1) - 1}{(n + 1) + 1} - \frac{2n - 1}{n + 1} = \frac{2n + 1}{n + 2} - \frac{2n - 1}{n + 1}$$
$$= \frac{(2n + 1)(n + 1) - (2n - 1)(n + 2)}{(n + 2)(n + 1)} = \frac{(2n^2 + 3n + 1) - (2n^2 + 3n - 2)}{(n + 2)(n + 1)} = \frac{3}{(n + 2)(n + 1)} > 0.$$
Vậy $(u_n)$ là dãy số tăng.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Chứng minh dãy số $(u_n)$ ở Ví dụ 1 ($u_n = \frac{2n - 1}{n + 1}$) là dãy bị chặn, và xét tính đơn điệu của dãy $(v_n)$ với $v_n = \frac{n}{2^n}$.

:::step-walkthrough
::step{number="1" title="Tách phần nguyên để nhìn rõ trần và sàn của u_n"}
Viết lại tử thức theo mẫu $(n + 1)$:
$$u_n = \frac{2(n + 1) - 3}{n + 1} = 2 - \frac{3}{n + 1}.$$
Vì $n \ge 1$ nên $n + 1 \ge 2$, suy ra $0 < \frac{3}{n + 1} \le \frac{3}{2}$.
Từ đó $-\frac{3}{2} \le -\frac{3}{n + 1} < 0$, cộng thêm $2$ được:
$$\frac{1}{2} \le u_n < 2 \quad (\forall n \ge 1).$$
Dãy $(u_n)$ vừa bị chặn dưới bởi $\frac{1}{2}$ vừa bị chặn trên bởi $2$, nên là dãy bị chặn.
::
::step{number="2" title="Dùng tỷ số cho dãy lũy thừa v_n"}
Vì $v_n = \frac{n}{2^n} > 0$ với mọi $n \ge 1$, lập tỷ số hai số hạng liên tiếp:
$$\frac{v_{n+1}}{v_n} = \frac{n + 1}{2^{n+1}} \cdot \frac{2^n}{n} = \frac{n + 1}{2n}.$$
Vì $n \ge 1$, ta có $n + 1 \le 2n$, dấu bằng chỉ xảy ra tại $n = 1$ (tức $v_1 = v_2 = \frac{1}{2}$), còn từ $n \ge 2$ trở đi thì $\frac{n+1}{2n} < 1$ nên $v_{n+1} < v_n$. Vậy $(v_n)$ là dãy không tăng (giảm kể từ $n = 2$: $\frac{1}{2}, \frac{1}{2}, \frac{3}{8}, \frac{4}{16}, \dots$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Dãy số w_n = (-1)^n + 2 có tăng, giảm hoặc bị chặn không?"}
Dãy viết ra là $1, 3, 1, 3, \dots$ nên **không tăng, không giảm** (vì lúc lên lúc xuống), nhưng vẫn **bị chặn** vì $1 \le w_n \le 3$ với mọi $n \ge 1$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho dãy số $(u_n)$ xác định bởi $u_1 = 5$ và $u_{n+1} = 3u_n - 4$ với mọi $n \ge 1$. Tìm công thức số hạng tổng quát $u_n$ và tính $u_{10}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm hằng số cân bằng tạo cấp số nhân phụ"}
Ta muốn chọn hằng số $c$ để $u_{n+1} - c = 3(u_n - c)$, tức là $u_{n+1} = 3u_n - 2c$. So sánh với $u_{n+1} = 3u_n - 4$, suy ra $-2c = -4 \iff c = 2$.
Đặt $v_n = u_n - 2$. Khi đó:
- $v_1 = u_1 - 2 = 5 - 2 = 3$.
- $v_{n+1} = u_{n+1} - 2 = (3u_n - 4) - 2 = 3(u_n - 2) = 3v_n$.
Vậy $(v_n)$ là cấp số nhân với $v_1 = 3$ và công bội $q = 3$, nên $v_n = 3 \cdot 3^{n-1} = 3^n$.
Suy ra $u_n = v_n + 2 = 3^n + 2$ với mọi $n \ge 1$. Thay $n = 10$ được:
$$u_{10} = 3^{10} + 2 = 59049 + 2 = 59051.$$
::
::method-tab{title="Góc nhìn 2: Khử phần bù bằng hiệu hai bước liên tiếp"}
Viết hai đẳng thức liên tiếp rồi trừ vế theo vế để làm biến mất số $-4$:
- $u_{n+1} = 3u_n - 4$
- $u_n = 3u_{n-1} - 4$ (với $n \ge 2$).
Trừ đi ta được $u_{n+1} - u_n = 3(u_n - u_{n-1})$.
Đặt hiệu bước nhảy $\Delta_n = u_{n+1} - u_n$. Ta có $\Delta_1 = u_2 - u_1 = (3\cdot 5 - 4) - 5 = 6$, và $\Delta_n = 3\Delta_{n-1}$, nên $(\Delta_n)$ là cấp số nhân có $\Delta_k = 6 \cdot 3^{k-1} = 2 \cdot 3^k$.
Cộng dồn các bước nhảy từ $u_1$ đến $u_n$:
$$u_n = u_1 + (\Delta_1 + \Delta_2 + \dots + \Delta_{n-1}) = 5 + 2(3^1 + 3^2 + \dots + 3^{n-1}) = 5 + 2 \cdot \frac{3(3^{n-1} - 1)}{3 - 1} = 3^n + 2.$$
Thay $n = 10$ cũng ra $u_{10} = 59051$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Cấp số cộng và ứng dụng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong một cấp số cộng $(u_n)$ có công sai $d$, từ $u_1$ đi tới $u_n$ em thực hiện đúng $n - 1$ bước cộng $d$, nên:
$$u_n = u_1 + (n - 1)d.$$
Còn công thức tổng $S_n = u_1 + u_2 + \dots + u_n$ xuất phát từ mẹo ghép cặp đối xứng nổi tiếng của Gauss: viết tổng xuôi cộng với chính tổng đó viết ngược lại, mỗi cặp đứng thẳng cột đều có tổng bằng đúng $u_1 + u_n$ (vì bên trái tăng thêm $d$ thì bên phải giảm đi $d$). Có $n$ cột như vậy nên $2S_n = n(u_1 + u_n)$, suy ra:
$$S_n = \frac{n(u_1 + u_n)}{2} = \frac{n\left[2u_1 + (n - 1)d\right]}{2}.$$
Và vì số đứng giữa hai số cách đều nhau là trung bình cộng của chúng, ta luôn có $u_k = \frac{u_{k-1} + u_{k+1}}{2}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho cấp số cộng $(u_n)$ có số hạng đầu $u_1 = -2$ và công sai $d = 3$. Tính số hạng thứ $12$ và tổng $12$ số hạng đầu tiên.

:::step-walkthrough
::step{number="1" title="Tính số hạng thứ 12"}
Từ $u_1$ đến $u_{12}$ đi $11$ bước:
$$u_{12} = u_1 + 11d = -2 + 11 \cdot 3 = 31.$$
::
::step{number="2" title="Tính tổng S_12 theo cặp đầu cuối"}
$$S_{12} = \frac{12(u_1 + u_{12})}{2} = 6 \cdot (-2 + 31) = 6 \cdot 29 = 174.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm số hạng đầu $u_1$ và công sai $d > 0$ của một cấp số cộng $(u_n)$ thỏa mãn:
$$\begin{cases} u_3 + u_7 = 24 \\ u_2 \cdot u_5 = 72 \end{cases}$$

:::step-walkthrough
::step{number="1" title="Rút gọn phương trình đầu nhờ tính đối xứng trung bình"}
Biểu diễn theo $u_1, d$: $u_3 + u_7 = (u_1 + 2d) + (u_1 + 6d) = 2u_1 + 8d = 24$, suy ra $u_1 + 4d = 12$.
Nhận ra ngay $u_1 + 4d$ chính là $u_5$! Vậy $u_5 = 12$.
::
::step{number="2" title="Tìm u_2 rồi suy ra d và u_1"}
Thay $u_5 = 12$ vào phương trình thứ hai: $u_2 \cdot 12 = 72 \implies u_2 = 6$.
Từ $u_2 = 6$ lên $u_5 = 12$ cách nhau $3$ bước công sai, nên $3d = u_5 - u_2 = 12 - 6 = 6 \implies d = 2$ (thỏa mãn $d > 0$).
Cuối cùng $u_1 = u_2 - d = 6 - 2 = 4$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử lại 7 số hạng đầu của dãy vừa tìm"}
Dãy là $4, 6, 8, 10, 12, 14, 16$. Kiểm tra: $u_3 + u_7 = 8 + 16 = 24$ (đúng), $u_2 \cdot u_5 = 6 \cdot 12 = 72$ (đúng).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một khán phòng rạp hát có $20$ hàng ghế. Hàng thứ nhất có $18$ ghế, mỗi hàng sau nhiều hơn hàng ngay trước đó $2$ ghế. Vé ở $10$ hàng đầu tiên bán giá $150$ nghìn đồng/ghế, vé ở $10$ hàng cuối (từ hàng $11$ đến hàng $20$) bán giá $250$ nghìn đồng/ghế. Tính tổng doanh thu (đơn vị triệu đồng) nếu rạp bán hết toàn bộ số vé.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính tổng số ghế 10 hàng đầu và 10 hàng sau"}
Số ghế mỗi hàng lập thành CSC với $u_1 = 18$, $d = 2$.
- Tổng số ghế ở $10$ hàng đầu:
  $$S_{10} = \frac{10\left[2\cdot 18 + 9\cdot 2\right]}{2} = 5 \cdot 54 = 270\text{ (ghế)}.$$
- Tổng số ghế cả $20$ hàng:
  $$S_{20} = \frac{20\left[2\cdot 18 + 19\cdot 2\right]}{2} = 10 \cdot 74 = 740\text{ (ghế)}.$$
- Suy ra $10$ hàng sau có $740 - 270 = 470$ ghế.
Tổng doanh thu là:
$$270 \cdot 0{,}15 + 470 \cdot 0{,}25 = 40{,}5 + 117{,}5 = 158\text{ (triệu đồng)}.$$
::
::method-tab{title="Góc nhìn 2: Tách phần nền và phần tăng thêm đều mỗi hàng"}
Quan sát thấy mỗi hàng ở nhóm sau (hàng $k + 10$) luôn có nhiều hơn hàng tương ứng ở nhóm đầu (hàng $k$) đúng $10d = 10\cdot 2 = 20$ ghế.
- Nhóm $10$ hàng đầu có $S_{10} = 5(18 + 36) = 270$ ghế (do $u_{10} = 18 + 9\cdot 2 = 36$).
- Nhóm $10$ hàng sau ngoài $270$ ghế nền giống nhóm đầu còn có thêm $10 \cdot 20 = 200$ ghế tăng thêm, tức là $270 + 200 = 470$ ghế.
Hoặc tính nhanh doanh thu: coi toàn bộ $740$ ghế có giá nền $0{,}15$ triệu đồng, cộng thêm phụ thu $0{,}10$ triệu đồng cho riêng $470$ ghế sau:
$$740 \cdot 0{,}15 + 470 \cdot 0{,}10 = 111 + 47 = 158\text{ (triệu đồng)}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Cấp số nhân và kết hợp CSC với CSN" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong một cấp số nhân $(u_n)$ với công bội $q$, từ $u_1$ đến $u_n$ trải qua $n - 1$ phép nhân với $q$, nên $u_n = u_1 q^{n-1}$, và ba số hạng liên tiếp thỏa mãn $u_k^2 = u_{k-1} \cdot u_{k+1}$.

Khi tính tổng $S_n = u_1 + u_1 q + u_1 q^2 + \dots + u_1 q^{n-1}$, thay vì cộng tay từng lũy thừa, hãy nhân cả hai vế với $q$ để dịch toàn bộ các số hạng sang phải một bậc, rồi trừ hai dòng cho nhau. Toàn bộ phần giữa giống hệt nhau bị triệt tiêu sạch, chỉ còn lại hai đầu mút:
$$(1 - q)S_n = u_1(1 - q^n).$$
Từ đây nhớ tách hai trường hợp rõ ràng: khi $q \neq 1$ thì $S_n = u_1\frac{1 - q^n}{1 - q}$, còn khi $q = 1$ (dãy hằng) không được chia cho $0$ mà $S_n = n u_1$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho cấp số nhân $(u_n)$ có $u_1 = 3$ và công bội $q = -2$. Tính $u_6$ và tổng $S_6$.

:::step-walkthrough
::step{number="1" title="Tính số hạng thứ 6"}
$$u_6 = u_1 \cdot q^5 = 3 \cdot (-2)^5 = 3 \cdot (-32) = -96.$$
::
::step{number="2" title="Tính tổng 6 số hạng đầu"}
Vì $q = -2 \neq 1$:
$$S_6 = 3 \cdot \frac{1 - (-2)^6}{1 - (-2)} = 3 \cdot \frac{1 - 64}{3} = -63.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Ba số thực lập thành một cấp số cộng có tổng bằng $15$. Nếu cộng thêm $1$ vào số thứ nhất, $4$ vào số thứ hai và $19$ vào số thứ ba thì được ba số mới lập thành một cấp số nhân. Tìm ba số ban đầu.

:::step-walkthrough
::step{number="1" title="Đặt ẩn đối xứng để xác định ngay số ở giữa"}
Gọi ba số ban đầu là $a - d$, $a$, $a + d$. Theo giả thiết tổng bằng $15$:
$$(a - d) + a + (a + d) = 15 \implies 3a = 15 \implies a = 5.$$
Vậy ba số ban đầu có dạng $5 - d$, $5$, $5 + d$.
::
::step{number="2" title="Lập phương trình cấp số nhân cho ba số mới"}
Ba số mới là $6 - d$, $9$, $24 + d$. Theo tính chất cấp số nhân:
$$(6 - d)(24 + d) = 9^2 = 81 \iff 144 - 18d - d^2 = 81 \iff d^2 + 18d - 63 = 0.$$
Giải phương trình bậc hai được $d = 3$ hoặc $d = -21$.
- Với $d = 3$: ba số ban đầu là $2, 5, 8$ (ba số mới là $3, 9, 27$, công bội $3$).
- Với $d = -21$: ba số ban đầu là $26, 5, -16$ (ba số mới là $27, 9, 3$, công bội $\frac{1}{3}$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tính tổng S = 9 + 99 + 999 + ... + 999999 (6 chữ số 9)"}
Viết lại mỗi số thành hiệu với lũy thừa $10$: $S = (10 - 1) + (10^2 - 1) + \dots + (10^6 - 1) = (10 + 10^2 + \dots + 10^6) - 6 = 10\cdot\frac{10^6 - 1}{9} - 6 = 1111104$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tính giá trị đúng của tổng:
$$T = 1 + 2\cdot 3 + 3\cdot 3^2 + 4\cdot 3^3 + \dots + 10\cdot 3^9.$$

:::method-compare
::method-tab{title="Góc nhìn 1: Nhân thêm công bội 3 rồi trừ vế theo vế"}
Nhân hai vế với công bội $3$ để làm lệch bậc lũy thừa đi $1$ đơn vị:
$$3T = 1\cdot 3 + 2\cdot 3^2 + 3\cdot 3^3 + \dots + 9\cdot 3^9 + 10\cdot 3^{10}.$$
Lấy phương trình dưới trừ phương trình trên:
$$3T - T = 2T = 10\cdot 3^{10} - (1 + 3 + 3^2 + \dots + 3^9).$$
Phần trong ngoặc là tổng của cấp số nhân gồm $10$ số hạng ($u_1 = 1, q = 3$), có giá trị bằng $\frac{3^{10} - 1}{3 - 1} = \frac{3^{10} - 1}{2}$.
Do đó:
$$2T = 10\cdot 3^{10} - \frac{3^{10} - 1}{2} = \frac{19\cdot 3^{10} + 1}{2} \implies T = \frac{19\cdot 3^{10} + 1}{4}.$$
Thay $3^{10} = 59049$: $T = \frac{19 \cdot 59049 + 1}{4} = \frac{1121932}{4} = 280483$.
::
::method-tab{title="Góc nhìn 2: Tách tổng thành 10 hàng cấp số nhân xếp tầng"}
Vì số hạng $k\cdot 3^{k-1}$ nghĩa là $3^{k-1}$ xuất hiện $k$ lần, ta trải tổng $T$ thành $10$ hàng cộng dồn:
- Hàng 1: $1 + 3 + 3^2 + \dots + 3^9 = \frac{3^{10} - 1}{2}$
- Hàng 2: $3 + 3^2 + \dots + 3^9 = \frac{3^{10} - 3}{2}$
- ...
- Hàng 10: $3^9 = \frac{3^{10} - 3^9}{2}$.
Cộng cả $10$ hàng lại:
$$T = \frac{10\cdot 3^{10} - (1 + 3 + \dots + 3^9)}{2} = \frac{10\cdot 3^{10} - \frac{3^{10} - 1}{2}}{2} = \frac{19\cdot 3^{10} + 1}{4} = 280483.$$
::
:::

::::

::::problem-type-tab{title="Dạng 4: Mô hình hóa tài chính, tăng trưởng và phân dạng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi giải bài toán gửi tiết kiệm, vay trả góp hay tăng trưởng sinh học, đừng vội lao vào thuộc công thức $A\frac{(1+r)^n-1}{r}$. Chỉ cần vẽ nhanh một **trục thời gian** với các mốc $t = 0, 1, 2, \dots, n$:

- Khoản tiền nằm trong ngân hàng qua mỗi mốc thời gian lại nhân thêm đúng hệ số $(1 + r)$.
- Sự khác biệt duy nhất giữa **gửi đầu kỳ** (tại mốc $t = 0, 1, \dots, n-1$) và **gửi cuối kỳ** (tại mốc $t = 1, 2, \dots, n$) là khoản tiền cuối cùng có được tính lãi thêm $1$ tháng nữa hay không.
- Nếu bài toán vừa gửi thêm vừa rút ra (như vay trả góp), viết ngay hệ thức truy hồi một bước $T_{n+1} = (1+r)T_n \pm A$ là tự khắc kiểm soát được mọi tình huống mà không bao giờ sợ nhầm mốc.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một người gửi một lần duy nhất $100$ triệu đồng vào ngân hàng với lãi suất kép $0{,}5\%$/tháng. Hỏi sau $12$ tháng, tổng số tiền cả gốc và lãi người đó nhận được là bao nhiêu triệu đồng (làm tròn đến hàng phần chục)?

:::step-walkthrough
::step{number="1" title="Xác định hệ số tăng trưởng mỗi tháng"}
Sau mỗi tháng, số tiền cũ nhân với $q = 1 + 0{,}005 = 1{,}005$.
::
::step{number="2" title="Tính giá trị sau 12 kỳ ghép lãi"}
$$T_{12} = 100 \cdot (1{,}005)^{12} \approx 106{,}1678 \approx 106{,}2\text{ (triệu đồng)}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một quần thể vi khuẩn ban đầu có $1000$ cá thể, cứ sau mỗi $30$ phút số lượng cá thể lại tăng thêm $20\%$ so với $30$ phút trước đó. Hỏi sau đúng $3$ giờ có khoảng bao nhiêu cá thể (làm tròn đến hàng đơn vị), và sau ít nhất bao nhiêu giờ thì số lượng vượt quá $5000$ cá thể?

:::step-walkthrough
::step{number="1" title="Đổi tổng thời gian ra số chu kỳ nhân đôi"}
$3$ giờ bằng $180$ phút, tương ứng $n = \frac{180}{30} = 6$ chu kỳ tăng trưởng.
Mỗi chu kỳ số lượng nhân thêm $q = 1 + 0{,}2 = 1{,}2$, nên sau $3$ giờ có:
$$u_6 = 1000 \cdot (1{,}2)^6 = 2985{,}984 \approx 2986\text{ (cá thể)}.$$
::
::step{number="2" title="Tìm ngưỡng vượt 5000 cá thể bằng dò bảng hoặc thử lũy thừa"}
Cần tìm số chu kỳ nguyên nhỏ nhất $k$ sao cho $1000 \cdot 1{,}2^k > 5000 \iff 1{,}2^k > 5$.
Thử nhanh bằng máy tính: $1{,}2^8 \approx 4{,}30 < 5$ và $1{,}2^9 \approx 5{,}16 > 5$.
Vậy cần ít nhất $9$ chu kỳ, tức $9 \times 30 = 270$ phút $= 4{,}5$ giờ.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao ở đây lấy mũ 6 thay vì mũ 5?"}
Vì ban đầu tại mốc $t = 0$ (giờ thứ $0$) đã có $1000$ cá thể ($u_0 = 1000$), nên sau $6$ chu kỳ (tại mốc $t = 6$) số lần nhân với $1{,}2$ là đúng $6$ lần!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một kỹ sư gửi tiết kiệm vào ngân hàng đầu mỗi tháng số tiền $A = 5$ triệu đồng với lãi suất $r = 0{,}6\%$/tháng theo thể thức lãi kép. Hỏi sau đúng $36$ tháng (ngay trước khi gửi khoản thứ $37$), tổng số tiền cả gốc và lãi người đó nhận được là bao nhiêu triệu đồng (làm tròn đến hàng phần chục)?

:::method-compare
::method-tab{title="Góc nhìn 1: Tách từng khoản tiền thành tổng cấp số nhân"}
Theo dõi hành trình sinh lãi của từng khoản gửi $A = 5$ triệu đồng:
- Khoản gửi đầu tháng $1$ nằm trong ngân hàng trọn $36$ tháng, thành $A(1 + r)^{36}$.
- Khoản gửi đầu tháng $2$ nằm trọn $35$ tháng, thành $A(1 + r)^{35}$.
- Khoản gửi đầu tháng $36$ nằm trọn $1$ tháng, thành $A(1 + r)^1$.
Tổng tiền sau $36$ tháng là tổng $36$ số hạng của một CSN với $u_1 = A(1 + r)$ và $q = 1 + r$:
$$T_{36} = A(1 + r) + A(1 + r)^2 + \dots + A(1 + r)^{36} = A(1 + r)\cdot\frac{(1 + r)^{36} - 1}{r}.$$
Thay $A = 5$, $r = 0{,}006$:
$$T_{36} = 5 \cdot 1{,}006 \cdot \frac{1{,}006^{36} - 1}{0{,}006} \approx 201{,}452846 \approx 201{,}5\text{ (triệu đồng)}.$$
::
::method-tab{title="Góc nhìn 2: Lập dãy truy hồi tuyến tính cho dòng tiền"}
Đặt $T_n$ là tổng số tiền ở cuối tháng thứ $n$ (với $T_0 = 0$). Đầu tháng thứ $n + 1$, gửi thêm $A$ nên gốc thành $T_n + A$, cuối tháng sinh lãi thành:
$$T_{n+1} = (1 + r)(T_n + A) = (1 + r)T_n + A(1 + r).$$
Tìm hằng số cân bằng $c$ sao cho $T_{n+1} + c = (1 + r)(T_n + c)$, giải ra $c = \frac{A(1 + r)}{r}$.
Đặt $v_n = T_n + c$, ta có $(v_n)$ là CSN với $v_0 = c$, $q = 1 + r \implies v_n = c(1 + r)^n$.
Từ đó thu ngay công thức tổng quát dùng được cho cả gửi tiền và vay trả góp:
$$T_n = \frac{A(1 + r)}{r}\left[(1 + r)^n - 1\right] \implies T_{36} \approx 201{,}5\text{ (triệu đồng)}.$$
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nhanh bằng phím tổng Sigma và vòng lặp Ans"}
- Bước 1: Dùng phím tổng Sigma (`SHIFT` `x`) nhập $\sum_{x=1}^{36} \left(5 \cdot 1{,}006^x\right)$ rồi nhấn `=`, máy trả thẳng `201.4528461`.
- Bước 2: Đối chiếu $3$ tháng đầu bằng vòng lặp `Ans` để chắc chắn không nhầm đầu kỳ với cuối kỳ: nhấn `0` `=`, sau đó nhập `(Ans + 5) * 1.006` rồi nhấn `=` $3$ lần để thấy $T_1 = 5{,}03$, $T_2 = 10{,}09018$, $T_3 = 15{,}18072$ khớp công thức.
::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học sinh làm bài Chương 2 thường mất điểm ở khâu đọc đề hoặc chi tiết biên nhỏ hơn là phần đại số. Bốn lưu ý dưới đây giúp em tự rà lỗi rất nhanh.

::trap-alert{title="Vướng 1: Nhầm mốc gửi đầu kỳ và gửi cuối kỳ"}
Công thức $A\frac{(1 + r)^n - 1}{r}$ chỉ đúng khi gửi **cuối** mỗi tháng (khoản cuối nằm $0$ tháng nên không có lãi). Nếu đề ghi gửi **đầu** mỗi tháng thì phải nhân thêm thừa số $(1 + r)$. Với ví dụ $5$ triệu/tháng trong $36$ tháng ở trên, thiếu $(1 + r)$ ra $200{,}3$ triệu thay vì $201{,}5$ triệu. Cách tự gỡ: kiểm tra ngay tháng đầu tiên $T_1$: gửi đầu tháng thì cuối tháng $1$ đã phải có lãi $A(1 + r)$, còn gửi cuối tháng thì cuối tháng $1$ mới chỉ có đúng $A$.
::

::trap-alert{title="Vướng 2: Quên trường hợp q = 1, q = 0 hoặc suy ngược sai từ ba số liên tiếp"}
Công thức $S_n = u_1\frac{1 - q^n}{1 - q}$ bị chia cho $0$ nếu $q = 1$; khi $q = 1$, tổng bằng $n u_1$. Tương tự, một dãy $u_k^2 = u_{k-1}u_{k+1}$ với mọi $k \ge 2$ chưa chắc là cấp số nhân (chẳng hạn dãy $1, 0, 0, 5, 0, 0, \dots$ có $u_2^2 = u_1 u_3 = 0$ nhưng không có công bội chung); chỉ kết luận ngược được khi mọi $u_n \neq 0$.
::

::trap-alert{title="Vướng 3: Ngộ nhận dãy cấp số nhân có |q| > 1 là dãy tăng"}
Nếu $u_1 = 1$ và $q = -2$, dãy $1, -2, 4, -8, 16, \dots$ nhảy lên xuống trái dấu liên tục nên không tăng cũng không giảm. Cấp số nhân chỉ tăng khi ($u_1 > 0$ và $q > 1$) hoặc ($u_1 < 0$ và $0 < q < 1$). Gặp câu hỏi về tính đơn điệu của CSN, em cứ viết ra $3$ số hạng đầu tiên là phát hiện ngay dãy có đan dấu hay không.
::

::trap-alert{title="Vướng 4: Đếm thiếu 1 số hạng và làm tròn trung gian ở bài lãi kép"}
Khi tính tổng $u_5 + u_6 + \dots + u_{20}$, số các số hạng là $20 - 5 + 1 = 16$ chứ không phải $20 - 5 = 15$. Ngoài ra, khi bấm lãi kép như $1{,}006^{36}$, tuyệt đối không làm tròn giữa chừng thành $1{,}24$ rồi mới nhân tiếp, vì sai số sẽ bị khuếch đại lên hàng triệu đồng. Hãy lưu kết quả trung gian bằng phím `STO` hoặc bấm gộp một biểu thức duy nhất và chỉ làm tròn ở bước cuối cùng. Nếu đề cho lãi suất năm ghép lãi theo tháng (ví dụ $7{,}2\%$/năm), nhớ chia $12$ để ra $r = 0{,}6\%$/tháng trước khi bấm máy.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật và khung đề thi để đội ngũ biên tập và kỹ sư Ahademy xây dựng bài giảng tương tác cho Chương 2:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM song song CSC với CSN, các thẻ tương tác chuẩn), `StemMarkdownRenderer` (`\sum_{k=1}^{n}`), và `BarModelManipulative` (phù hợp minh họa CSC hữu hạn).
- **Giới hạn hiện tại trong mã nguồn:**
  - `math-2d` chỉ vẽ đường gấp khúc liên tục `polyline`, chưa hỗ trợ biểu diễn dãy chấm rời rạc $(n, u_n)$ với $n \in \mathbb{N}^*$ và đường ngang biểu diễn cận trên, cận dưới.
  - `ParameterSandboxManipulative` chưa hỗ trợ kéo thanh trượt công bội $q$ ($q < 0$, $0 < q < 1$, $q > 1$) để quan sát 4 dáng điệu phân kỳ tăng, hội tụ về $0$, đan dấu phóng đại và đan dấu tắt dần.
  - Chưa có khối dựng dòng tiền tài chính để phân biệt trực quan gửi đầu kỳ và gửi cuối kỳ.
  - `stem-math-tokens.ts` thiếu `\underbrace{...}_{...}` và `\overbrace{...}^{...}`.
- **Khối mới đề xuất (`math-sequence`, `finance-timeline`, nâng cấp `InteractiveLabBlock` kiểu `SequenceGrowthLab`):**

````markdown
```math-sequence
{
  "nRange": [1, 12],
  "series": [
    { "id": "csc", "kind": "formula", "expression": "2 + (n - 1) * 3", "labelLatex": "u_n = 2 + 3(n-1)", "plotStyle": "stem" },
    { "id": "csn", "kind": "formula", "expression": "2 * (1.4)^(n - 1)", "labelLatex": "v_n = 2 \\cdot 1,4^{n-1}", "plotStyle": "dot" }
  ],
  "bounds": [
    { "value": 40, "label": "Ngưỡng M = 40", "style": "dashed" }
  ],
  "showTable": true
}
```
````

````markdown
```finance-timeline
{
  "periods": 36,
  "displayTicks": [0, 1, 2, 3, "...", 35, 36],
  "ratePerPeriod": "0,6%",
  "timing": "beginning_of_period",
  "cashflows": [
    { "atTick": 0, "amountLabel": "+5 tr", "compoundsToTick": 36, "factorLatex": "(1+r)^{36}" },
    { "atTick": 1, "amountLabel": "+5 tr", "compoundsToTick": 36, "factorLatex": "(1+r)^{35}" },
    { "atTick": 35, "amountLabel": "+5 tr", "compoundsToTick": 36, "factorLatex": "(1+r)^{1}" }
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Tỷ trọng và độ khó | Liên kết chương sau |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I nhận biết $u_n, d, q, S_n$; rất hay ra 1 câu Phần III Trả lời ngắn về lãi kép, tăng trưởng dân số, khấu hao hoặc xếp hình theo quy luật CSC/CSN | 4% đến 6% | Giới hạn dãy số (Chương 4) và Hàm số mũ, lôgarit (Chương 6) |
| ĐGNL HSA | Tìm $u_k$ từ hệ thức truy hồi, tính tổng dãy có quy luật, bài toán diện tích các hình nối tiếp lập thành CSN | 6% đến 8% (TH đến VD) | Tổng cấp số nhân lùi vô hạn |
| ĐGNL V-ACT | Chùm 2 đến 3 câu đọc hiểu số liệu tăng trưởng doanh thu, sản lượng theo CSC hoặc CSN | 6% đến 8% (TH đến VD) | Phân tích số liệu thực tế |
| ĐGTD TSA | Dãy truy hồi kết hợp tư duy thuật toán (chữ số tận cùng, chu kỳ dãy dư, tổng phân hình fractal) và tối ưu tài chính | 8% đến 10% (VD đến VDC) | Tin học 11 (Đệ quy và Quy hoạch động) |

- **Khung sinh đề tương tự:**
  - Biến thể đa cấu trúc trên cùng ngữ cảnh tài chính $5$ triệu/tháng: (1) Gửi 1 lần duy nhất; (2) Gửi đều đầu mỗi tháng; (3) Gửi đều cuối mỗi tháng; (4) Vay $P$ đồng trả góp đều $M$ đồng cuối mỗi tháng.
  - Khai thác `whatIfTwist`: đổi lãi suất từ ghép theo tháng sang ghép theo quý, hoặc đổi lãi suất sau năm đầu tiên để học sinh luyện tách hai đoạn truy hồi nối tiếp.

### Điểm mù kỹ thuật cần lưu ý

1. **Tách sạch di sản Quy nạp toán học:** Tài liệu cũ hay trộn quy nạp vào giữa bài Dãy số lớp 11; cần giữ bài giảng chính khóa dùng biến đổi trực tiếp và dãy phụ, phần mở rộng mới dẫn về Chuyên đề Toán 10.
2. **Kỹ năng dịch câu văn sang công thức truy hồi ẩn:** Nhiều học sinh bối rối khi chuyển câu "mỗi năm sản lượng tăng $8\%$ so với năm liền trước" thành $u_{n+1} = 1{,}08 u_n$; cần bài luyện ghép thẻ riêng với `LogicTileSorterManipulative`.
3. **Hiển thị bảng nhiều số hạng trên màn hình nhỏ:** Chế độ bảng dọc 3 cột (`n`, `u_n`, `S_n`) và tùy chọn thang đo logarit trên `math-sequence` giúp tránh tràn cột trên mobile và tránh các điểm đầu của CSN dính bệt xuống trục hoành.
4. **Kiểm định sai số `ShortResponseQuestion`:** Với đáp án làm tròn hàng phần chục như `201,5`, `tolerance` cần đặt chặt (`0` hoặc `0.01`, không để `0.5`) để không chấm đúng nhầm kết quả sai mốc đầu kỳ/cuối kỳ (`200,3`) hay làm tròn ẩu.
5. **Cầu nối liên môn:** Liên hệ trực tiếp sang Quy hoạch động (Dynamic Programming) ở Tin học 11 và ghi chú sớm rằng bài toán tìm $n$ sao cho $T_n > 500$ ở Chương 2 giải bằng thử `TABLE`, còn sang Chương 6 sẽ giải chính xác bằng $\log_{1+r}$.
