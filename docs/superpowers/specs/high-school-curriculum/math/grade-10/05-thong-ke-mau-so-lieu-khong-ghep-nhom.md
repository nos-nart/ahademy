---
topicId: "math-10-ch05-thong-ke-mau-so-lieu-khong-ghep-nhom"
subject: "math"
grade: 10
chapterNumber: 5
title: "Thống kê: Số gần đúng, sai số và các số đặc trưng của mẫu số liệu không ghép nhóm"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương V: Các số đặc trưng của mẫu số liệu không ghép nhóm (Bài 12, Bài 13, Bài 14)"
  ctst: "Toán 10, Tập 1, Chương VI: Thống kê (Bài 1, Bài 2, Bài 3, Bài 4)"
  cd: "Toán 10, Tập 2, Chương VI: Một số yếu tố thống kê và xác suất (Bài 1, Bài 2, Bài 3)"
examWeight:
  thptNational: "Nền tảng trực tiếp cho 1 đến 2 câu Thống kê mẫu ghép nhóm ở Toán 11 và Toán 12 (khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn trong Phần I, II, III của đề THPT từ 2025)"
  dgnl: "1 đến 2 câu đọc bảng số liệu, tìm trung vị, tứ phân vị, phát hiện ngoại lệ và nhận xét độ ổn định mẫu số liệu trong HSA, V-ACT, TSA"
  schoolTests: "20% đến 30% đề kiểm tra cuối kỳ 1 (KNTT, CTST) hoặc giữa kỳ 2 (CD)"
estimatedStudyHours:
  core: 10
  mastery: 16
prerequisites:
  - "Thu thập, phân loại dữ liệu, bảng tần số, số trung bình cộng ở THCS"
  - "math-10-ch01-menh-de-va-tap-hop"
unlocks:
  - "math-11-cac-so-dac-trung-do-xu-the-trung-tam-mau-ghep-nhom"
  - "math-12-cac-so-dac-trung-do-muc-do-phan-tan-mau-ghep-nhom"
---

# Chương 5: Thống kê mẫu số liệu không ghép nhóm

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu em từng thấy ngợp khi đọc một loạt tên gọi như tứ phân vị $Q_1, Q_2, Q_3$, phương sai $s^2$ hay giá trị bất thường, hãy thử nhìn chương Thống kê theo đúng câu hỏi mà người xử lý dữ liệu muốn trả lời. Khi trước mặt là một bảng dài mấy chục con số lộn xộn, em chỉ cần ba thứ: **độ tin cậy khi làm tròn số**, **một con số đại diện cho cả nhóm**, và **mức độ chênh lệch đều hay lệch nhiều trong nhóm**.

Hai câu chuyện nhỏ dưới đây sẽ giúp em nhớ bản chất của gần như mọi công thức trong chương:

- **Trung bình vs Trung vị (Câu chuyện quán trà sữa).** Giả sử $10$ người trong quán có thu nhập trung bình $10$ triệu đồng/tháng. Đột nhiên một tỷ phú thu nhập $1$ tỷ đồng bước vào quán. Nếu lấy **số trung bình cộng** $\bar{x}$, con số lập tức nhảy vọt lên gần $100$ triệu và không còn phản ánh đúng túi tiền của đa số mọi người trong quán nữa! Nhưng nếu xếp $11$ người thành một hàng từ thấp đến cao rồi nhìn người đứng chính giữa (**trung vị $M_e$ hay $Q_2$**), con số đó hầu như không nhúc nhích. Đó là lý do khi dữ liệu có người đột biến (ngoại lệ), trung vị và khoảng tứ phân vị $\Delta_Q$ đáng tin cậy hơn trung bình rất nhiều.
- **Độ lệch chuẩn (Câu chuyện hai đội bắn cung).** Đội A và đội B đều có điểm trung bình là $8$ điểm. Nhưng đội A bắn toàn $7, 8, 9$, còn đội B lúc bắn $2$ lúc bắn $10$. Nhìn con số trung bình $8$ thì tưởng hai đội ngang nhau, nhưng **phương sai $s^2$ và độ lệch chuẩn $s$** đo khoảng cách trung bình tới tâm $8$, chỉ ra ngay đội A ổn định hơn hẳn.

Đi hết ba tab bài tập dưới đây, em sẽ tự tin làm tròn theo độ chính xác $d$, chia chính xác các tứ phân vị không nhầm trường hợp $n$ chẵn/lẻ, và dùng ngay máy tính Casio để kiểm tra toàn bộ kết quả trong vài giây.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều thống nhất toàn bộ công thức cốt lõi, chỉ khác thời điểm dạy và một vài ví dụ mở rộng:

- **Kết nối tri thức (KNTT):** Học ở cuối HK1 (Tập 1, Chương V, gồm 3 bài). Có chú thích thêm về phương sai hiệu chỉnh $\hat{s}^2$ chia $n - 1$ khi ước lượng tổng thể, còn công thức chuẩn tính cho mẫu số liệu chia cho $n$.
- **Chân trời sáng tạo (CTST):** Học ở cuối HK1 (Tập 1, Chương VI, gồm 4 bài), có riêng Bài 2 về đọc và phát hiện sai sót trên các loại biểu đồ cột, đường, quạt.
- **Cánh diều (CD):** Học ở **HK2** (Tập 2, Chương VI, ghép chung chương với Xác suất), tập trung trọn vẹn vào công thức phương sai chia $n$.
- **Quy ước chung tuyệt đối của cả 3 bộ:** Khi tìm tứ phân vị $Q_1, Q_3$ cho mẫu đã sắp xếp không giảm, nếu cỡ mẫu $n$ lẻ thì **bỏ qua số trung vị $Q_2$ ở chính giữa**, rồi lấy trung vị của nửa trái làm $Q_1$ và trung vị của nửa phải làm $Q_3$.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đọc mạch tư duy gốc ở đầu mỗi tab trước, rồi luyện dần qua ba ví dụ tăng độ khó. Nếu có máy tính cầm tay bên cạnh, em có thể bấm thử song song ngay ở Ví dụ 2 và Ví dụ 3.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Số gần đúng, làm tròn theo độ chính xác d và sai số" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Không có phép đo thực tế nào chính xác tuyệt đối; khi ta viết $\bar{a} = a \pm d$, điều đó có nghĩa là giá trị đúng $\bar{a}$ nằm cách số đo $a$ một khoảng không vượt quá **độ chính xác $d$** ($\Delta_a = |a - \bar{a}| \le d$). Vì phần sai số có thể làm lệch tới cỡ của $d$, việc giữ lại những chữ số nhỏ hơn hẳn mức biến động $d$ là vô nghĩa. Đó là nguồn gốc quy tắc làm tròn theo $d$:
1. Tìm **hàng** của chữ số khác $0$ đầu tiên tính từ trái sang của $d$ (ví dụ trong $d = 300$ là hàng trăm; trong $d = 0{,}002$ là hàng phần nghìn).
2. Làm tròn $a$ đến **hàng cao hơn một bậc** ngay bên trái hàng đó (hàng trăm nâng thành hàng nghìn; hàng phần nghìn nâng thành hàng phần trăm).

Còn để biết giữa hai phép đo hoàn toàn khác kích thước (như đo cây cầu dài hàng trăm mét với đo bề dày đồng xu vài milimét), phép đo nào khéo hơn, ta không thể so trực tiếp sai số tuyệt đối $d$, mà phải chia $d$ cho độ lớn của vật đang đo: đó chính là **sai số tương đối** $\delta_a \le \frac{d}{|a|}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hai số gần đúng với độ chính xác tương ứng:
1. $a = 123\,456$ với độ chính xác $d = 300$.
2. $b = 15{,}318$ với độ chính xác $d = 0{,}05$.
Hãy viết số quy tròn của $a$ và $b$.

:::step-walkthrough
::step{number="1" title="Làm tròn số nguyên a = 123 456 theo d = 300"}
Chữ số khác $0$ đầu tiên của $d = 300$ nằm ở **hàng trăm**. Nâng lên một bậc sang trái là **hàng nghìn**. Làm tròn $123\,456$ đến hàng nghìn (chữ số đứng sau là $4 < 5$) ta được $123\,000$.
::
::step{number="2" title="Làm tròn số thập phân b = 15,318 theo d = 0,05"}
Chữ số khác $0$ đầu tiên của $d = 0{,}05$ là số $5$ ở **hàng phần trăm**. Nâng lên một bậc sang trái là **hàng phần chục** (chứ không phải hàng phần trăm!). Làm tròn $15{,}318$ đến hàng phần chục ta được $15{,}3$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một nhóm học sinh đo chiều dài sân trường được $a_1 = 80 \pm 0{,}2\text{ m}$, và đo chiều dài bàn học được $a_2 = 1{,}2 \pm 0{,}01\text{ m}$. Theo sai số tương đối, phép đo nào chính xác hơn?

:::step-walkthrough
::step{number="1" title="Ước lượng cận trên sai số tương đối của từng phép đo"}
- Phép đo sân trường: $\delta_1 \le \frac{0{,}2}{80} = 0{,}0025 = 0{,}25\%$.
- Phép đo bàn học: $\delta_2 \le \frac{0{,}01}{1{,}2} \approx 0{,}00833 = 0{,}833\%$.
::
::step{number="2" title="So sánh để kết luận"}
Tuy sai số tuyệt đối $0{,}2\text{ m}$ lớn hơn nhiều so với $0{,}01\text{ m}$, nhưng tỉ lệ sai số tương đối $\delta_1 = 0{,}25\% < 0{,}833\%$, nên **phép đo chiều dài sân trường chính xác hơn**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi viết quy tròn số a = 3,14159 với d = 0,002 thì ra bao nhiêu?"}
Số $2$ trong $d = 0{,}002$ ở hàng phần nghìn $\to$ làm tròn đến hàng phần trăm $\to$ $3{,}14$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Số đúng $\bar{a}$ của một đại lượng nằm trong đoạn $[14{,}24; 14{,}38]$. Nếu dùng giá trị trung điểm $a$ của đoạn đó để ước lượng $\bar{a}$, hãy tìm độ chính xác $d$ nhỏ nhất có thể khẳng định được, viết số quy tròn của $a$ theo $d$ vừa tìm, và ước lượng sai số tương đối tối đa của phép quy tròn đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm tâm đoạn và bán kính sai số d"}
Với $\bar{a} \in [14{,}24; 14{,}38]$, giá trị gần đúng hợp lý nhất nằm đúng chính giữa đoạn:
$$a = \frac{14{,}24 + 14{,}38}{2} = 14{,}31.$$
Khoảng cách xa nhất từ tâm $14{,}31$ tới hai đầu mút là $d = \frac{14{,}38 - 14{,}24}{2} = 0{,}07$.
Chữ số khác $0$ đầu tiên của $d = 0{,}07$ nằm ở hàng phần trăm, nên làm tròn $a = 14{,}31$ đến hàng phần chục được số quy tròn $a' = 14{,}3$.
::
::method-tab{title="Góc nhìn 2: Đánh giá lại sai số sau khi làm tròn"}
Sau khi quy tròn về $a' = 14{,}3$, giá trị đúng $\bar{a}$ vẫn nằm trong $[14{,}24; 14{,}38]$, nên sai số tuyệt đối của số quy tròn $a'$ thỏa mãn:
$$\Delta_{a'} = |14{,}3 - \bar{a}| \le \max\{|14{,}3 - 14{,}24|;\; |14{,}3 - 14{,}38|\} = 0{,}08.$$
Do đó sai số tương đối của số quy tròn không vượt quá:
$$\delta_{a'} \le \frac{0{,}08}{14{,}3} \approx 0{,}56\%.$$
::
:::

::::

::::problem-type-tab{title="Dạng 2: Xu thế trung tâm (Trung bình, Trung vị, Tứ phân vị, Mốt)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trước khi chạm vào bất kỳ phép tính nào cho trung vị $M_e$ hay tứ phân vị $Q_1, Q_2, Q_3$, em luôn phải làm một việc bắt buộc: **sắp xếp dãy số liệu theo thứ tự không giảm**. Sau khi xếp thành hàng ngang:
- **Trung vị $Q_2 = M_e$** chẻ đôi hàng thành hai nửa bằng nhau: nếu $n$ lẻ thì $Q_2$ là người đứng đúng chính giữa; nếu $n$ chẵn thì $Q_2$ là trung bình cộng của hai người đứng giữa.
- **Tứ phân vị $Q_1, Q_3$** chẻ đôi tiếp mỗi nửa: theo đúng chuẩn cả 3 bộ sách GDPT 2018, nếu $n$ lẻ thì **bỏ $Q_2$ ở giữa đi**, lấy trung vị nửa trái làm $Q_1$ và trung vị nửa phải làm $Q_3$ (nếu $n$ chẵn thì lấy trung vị của nửa đầu $\frac{n}{2}$ số làm $Q_1$ và nửa sau $\frac{n}{2}$ số làm $Q_3$).
- **Mốt $M_o$** đơn giản là giá trị xuất hiện với tần số nhiều nhất (rất hữu ích cho dữ liệu rời rạc như cỡ giày, cỡ áo bán chạy).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Điểm kiểm tra Toán của $9$ bạn trong tổ là: $8; 6; 9; 7; 10; 7; 8; 5; 9$. Hãy tìm số trung bình $\bar{x}$, mốt $M_o$ và các tứ phân vị $Q_1, Q_2, Q_3$.

:::step-walkthrough
::step{number="1" title="Sắp xếp mẫu không giảm và tính số trung bình, mốt"}
Sắp xếp $9$ số liệu theo thứ tự không giảm:
$$5; \; 6; \; 7; \; 7; \; 8; \; 8; \; 9; \; 9; \; 10.$$
Số trung bình: $\bar{x} = \frac{5 + 6 + 7 + 7 + 8 + 8 + 9 + 9 + 10}{9} = \frac{69}{9} = \frac{23}{3} \approx 7{,}67$.
Các giá trị $7, 8, 9$ cùng xuất hiện nhiều nhất ($2$ lần), nên mẫu này có ba mốt: $M_o \in \{7; 8; 9\}$.
::
::step{number="2" title="Chẻ hàng 9 phần tử để đọc Q2, Q1, Q3"}
Vì $n = 9$ lẻ, số đứng chính giữa (vị trí thứ $5$) là $Q_2 = 8$.
Bỏ vị trí thứ $5$ đi, nửa trái gồm $4$ số $(5; 6; 7; 7)$ nên $Q_1 = \frac{6 + 7}{2} = 6{,}5$.
Nửa phải gồm $4$ số $(8; 9; 9; 10)$ nên $Q_3 = \frac{9 + 9}{2} = 9$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Thống kê số cuốn sách đọc trong tháng của $20$ học sinh theo bảng tần số sau:

| Số cuốn sách ($x_i$) | $1$ | $2$ | $3$ | $4$ | $5$ |
| --- | --- | --- | --- | --- | --- |
| Số học sinh ($n_i$) | $2$ | $5$ | $7$ | $4$ | $2$ |

Tìm số trung bình $\bar{x}$ và các tứ phân vị $Q_1, Q_2, Q_3$ của bảng số liệu trên.

:::step-walkthrough
::step{number="1" title="Tính tổng tần số và số trung bình có trọng số"}
Tổng số học sinh: $n = 2 + 5 + 7 + 4 + 2 = 20$.
$$\bar{x} = \frac{1\cdot 2 + 2\cdot 5 + 3\cdot 7 + 4\cdot 4 + 5\cdot 2}{20} = \frac{59}{20} = 2{,}95.$$
::
::step{number="2" title="Dùng tần số tích lũy để định vị Q2, Q1, Q3"}
Cộng dồn số học sinh từ trái sang: đến $x=1$ có $2$ bạn; đến $x=2$ có $2+5=7$ bạn; đến $x=3$ có $7+7=14$ bạn; đến $x=4$ có $18$ bạn; đến $x=5$ có $20$ bạn.
- Vì $n = 20$ chẵn, $Q_2 = \frac{x_{10} + x_{11}}{2}$. Cả vị trí $10$ và $11$ đều rơi vào nhóm $x = 3$ (từ thứ $8$ đến thứ $14$), nên $Q_2 = 3$.
- Nửa trái gồm $10$ số đầu ($x_1$ đến $x_{10}$): $Q_1 = \frac{x_5 + x_6}{2}$. Vị trí $5$ và $6$ nằm trong nhóm $x = 2$ (từ thứ $3$ đến thứ $7$), nên $Q_1 = 2$.
- Nửa phải gồm $10$ số cuối ($x_{11}$ đến $x_{20}$): $Q_3 = \frac{x_{15} + x_{16}}{2}$. Vị trí $15$ và $16$ nằm trong nhóm $x = 4$ (từ thứ $15$ đến thứ $18$), nên $Q_3 = 4$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao tổng tần số n = 20 không chia cho 5 (số cột bảng)?"}
Có $20$ học sinh chứ không phải $5$ học sinh! Sai lầm rất phổ biến là quên nhân tần số $n_i$ rồi chia cho số cột của bảng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho mẫu số liệu gồm $8$ số tự nhiên sắp xếp không giảm: $3; 5; 5; x; y; 10; 12; 15$ (với $5 \le x \le y \le 10$). Biết số trung bình cộng của mẫu là $8{,}125$, trung vị của mẫu là $7{,}5$ và mẫu có mốt duy nhất bằng $5$. Hãy tìm các cặp $(x; y)$ thỏa mãn và tính khoảng tứ phân vị $\Delta_Q$.

:::method-compare
::method-tab{title="Góc nhìn 1: Giải hệ hai điều kiện từ trung bình và trung vị"}
- Vì mẫu có $n = 8$ phần tử (chẵn), hai phần tử đứng giữa là vị trí thứ $4$ ($x$) và thứ $5$ ($y$).
  Do đó $M_e = \frac{x + y}{2} = 7{,}5 \Rightarrow x + y = 15$.
- Từ điều kiện số trung bình $\bar{x} = 8{,}125$:
  $$\frac{3 + 5 + 5 + x + y + 10 + 12 + 15}{8} = 8{,}125 \Leftrightarrow 50 + x + y = 65 \Leftrightarrow x + y = 15.$$
Hai phương trình hoàn toàn nhất quán! Kết hợp $5 \le x \le y \le 10$ và $x, y \in \mathbb{N}$ với $x + y = 15$, ta có ba cặp ứng viên: $(5; 10)$, $(6; 9)$ và $(7; 8)$.
::
::method-tab{title="Góc nhìn 2: Kiểm tra điều kiện mốt duy nhất và tính khoảng tứ phân vị"}
Kiểm tra điều kiện "mốt duy nhất là $5$":
- Nếu $(x; y) = (5; 10)$: số $5$ xuất hiện $3$ lần, số $10$ xuất hiện $2$ lần $\to$ mốt duy nhất là $5$ (nhận).
- Nếu $(x; y) = (6; 9)$ hoặc $(7; 8)$: số $5$ xuất hiện $2$ lần, các số khác xuất hiện $1$ lần $\to$ mốt duy nhất vẫn là $5$ (nhận cả hai).
Vậy có ba cặp $(x; y) \in \{(5; 10); (6; 9); (7; 8)\}$.
Đặc biệt, dù chọn cặp nào trong cả ba cặp trên:
- Nửa trái gồm $(3; 5; 5; x)$ có hai số giữa là $5$ và $5$, nên $Q_1 = \frac{5 + 5}{2} = 5$.
- Nửa phải gồm $(y; 10; 12; 15)$ có hai số giữa là $10$ và $12$, nên $Q_3 = \frac{10 + 12}{2} = 11$.
Do đó khoảng tứ phân vị luôn bất biến bằng $\Delta_Q = 11 - 5 = 6$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Độ phân tán, giá trị ngoại lệ và biến đổi mẫu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Độ phân tán cho biết các số liệu "tụm lại hay tản ra":
- **Khoảng biến thiên $R = x_{\max} - x_{\min}$** và **khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$** dễ tính nhất: $R$ đo toàn bộ bề rộng mẫu (nhưng rất nhạy với một số đột biến ở hai đầu), còn $\Delta_Q$ chỉ đo bề rộng của $50\%$ số liệu ở phần lõi giữa nên miễn nhiễm hoàn toàn với ngoại lệ! Từ $\Delta_Q$, ta có bộ lọc **giá trị bất thường (ngoại lệ)**: bất kỳ số $x$ nào rơi ra ngoài hai hàng rào $[Q_1 - 1{,}5\Delta_Q;\; Q_3 + 1{,}5\Delta_Q]$ (tức $x < Q_1 - 1{,}5\Delta_Q$ hoặc $x > Q_3 + 1{,}5\Delta_Q$) đều là ngoại lệ.
- **Phương sai $s^2 = \frac{1}{n}\sum (x_i - \bar{x})^2$** và **độ lệch chuẩn $s = \sqrt{s^2}$** dùng toàn bộ dữ liệu để đo mức dao động quanh $\bar{x}$.
- Khi cộng thêm cùng một số $b$ vào mọi số liệu ($y_i = x_i + b$, ví dụ tặng mỗi bạn $1$ điểm), cả hàng chỉ dịch chuyển sang phải $b$ đơn vị chứ **không hề giãn rộng thêm chút nào**, nên $R, \Delta_Q, s^2, s$ giữ nguyên $100\%$. Chỉ khi nhân cả mẫu với hệ số $a$ ($y_i = ax_i + b$), các thước đo độ rộng mới co giãn theo $|a|$ (riêng phương sai theo $a^2$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Số lỗi chính tả trong một bài viết của $6$ học sinh lần lượt là: $1; 2; 2; 3; 4; 6$. Tính khoảng biến thiên $R$, phương sai $s^2$ và độ lệch chuẩn $s$ (làm tròn đến hàng phần trăm).

:::step-walkthrough
::step{number="1" title="Tính khoảng biến thiên R và số trung bình"}
$R = x_{\max} - x_{\min} = 6 - 1 = 5$.
Số trung bình: $\bar{x} = \frac{1 + 2 + 2 + 3 + 4 + 6}{6} = \frac{18}{6} = 3$.
::
::step{number="2" title="Tính phương sai s^2 (chia cho n = 6) và độ lệch chuẩn s"}
$$s^2 = \frac{(1 - 3)^2 + 2(2 - 3)^2 + (3 - 3)^2 + (4 - 3)^2 + (6 - 3)^2}{6} = \frac{4 + 2 + 0 + 1 + 9}{6} = \frac{16}{6} = \frac{8}{3} \approx 2{,}67.$$
Độ lệch chuẩn: $s = \sqrt{\frac{8}{3}} \approx 1{,}63$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Nếu toàn bộ học sinh ở Ví dụ 1 đều được chuyển sang thang điểm mới theo công thức $y_i = 2x_i + 5$, hãy tìm ngay số trung bình $\bar{y}$, phương sai $s_y^2$ và độ lệch chuẩn $s_y$ của mẫu mới mà không cần tính lại từ đầu từng số liệu.

:::step-walkthrough
::step{number="1" title="Áp dụng quy luật dịch chuyển cho số trung bình"}
Cả cộng $+5$ lẫn nhân $2$ đều làm tâm dữ liệu đổi theo công thức tuyến tính:
$$\bar{y} = 2\bar{x} + 5 = 2(3) + 5 = 11.$$
::
::step{number="2" title="Áp dụng quy luật co giãn cho phương sai và độ lệch chuẩn (bỏ qua +5)"}
Phép cộng $+5$ không làm thay đổi độ phân tán; chỉ hệ số $a = 2$ mới nhân độ lệch chuẩn lên $2$ lần và phương sai lên $2^2 = 4$ lần:
$$s_y^2 = 2^2 \cdot s_x^2 = 4 \cdot \frac{8}{3} = \frac{32}{3}, \qquad s_y = |2|\cdot s_x = 2\sqrt{\frac{8}{3}} \approx 3{,}27.$$
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng mẫu số liệu bằng chế độ Statistics"}
1. Bật cột tần số: `[SHIFT] [MENU]` -> mũi tên xuống -> `[3] (Statistics)` -> `[1] (On)`.
2. Bấm `[MENU] [6] [1] (1-Variable)`. Nhập cột `x` và tần số `Freq` tương ứng.
3. Nhấn `[AC]`, bấm `[OPTN] [2]`: đọc `x̄` (trung bình), **`σx²`** và **`σx`** (chính là $s^2$ và $s$ chia $n$ theo SGK Toán 10; tuyệt đối không đọc nhầm dòng `sx`!). Cuộn xuống để đọc `Q1`, `Med`, `Q3`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Thống kê thu nhập hàng tháng (đơn vị: triệu đồng) của $11$ nhân viên trong một cửa hàng theo thứ tự tăng dần gồm: $7; 8; 8; 9; 10; 10; 11; 12; 12; 13; x$ với $x > 13$. Biết rằng $x$ là giá trị bất thường duy nhất của mẫu số liệu và nếu loại bỏ $x$ khỏi mẫu thì số trung bình của mẫu mới giảm đi đúng $2$ triệu đồng so với số trung bình của mẫu ban đầu.
a) Tìm giá trị $x$ và kiểm chứng điều kiện giá trị bất thường.
b) Tính độ giảm của độ lệch chuẩn $s$ (làm tròn đến hàng phần trăm) sau khi loại bỏ $x$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính trực tiếp từ tổng mẫu và định nghĩa phương sai"}
Tổng của $10$ số đầu là $S_{10} = 100 \Rightarrow \bar{x}_{10} = 10$.
Theo giả thiết $\bar{x}_{11} = \bar{x}_{10} + 2 = 12$, nên $\frac{100 + x}{11} = 12 \Leftrightarrow x = 32$.
Kiểm chứng ngoại lệ cho $n = 11$: $Q_2 = 10$, nửa trái $(7; 8; 8; 9; 10)$ có $Q_1 = 8$, nửa phải $(11; 12; 12; 13; 32)$ có $Q_3 = 12 \Rightarrow \Delta_Q = 4$. Ngưỡng trên $Q_3 + 1{,}5\Delta_Q = 18 < 32$ và $13 \le 18$, $7 \ge 2$, nên $x = 32$ đúng là ngoại lệ duy nhất.
Tính độ lệch chuẩn:
- $s_{10}^2 = \frac{(-3)^2 + 2(-2)^2 + (-1)^2 + 0 + 0 + 1^2 + 2(2)^2 + 3^2}{10} = \frac{36}{10} = 3{,}6 \Rightarrow s_{10} \approx 1{,}8974$.
- $s_{11}^2 = \frac{(-5)^2 + 2(-4)^2 + (-3)^2 + 2(-2)^2 + (-1)^2 + 0 + 0 + 1^2 + 20^2}{11} = \frac{476}{11} \Rightarrow s_{11} \approx 6{,}5782$.
Độ giảm độ lệch chuẩn: $s_{11} - s_{10} \approx 4{,}68$ triệu đồng.
::
::method-tab{title="Góc nhìn 2: Kỹ thuật dịch tâm trung bình tiết kiệm 60% phép tính"}
1. **Nhẩm $x$:** Muốn kéo trung bình của cả $11$ người tăng thêm $2$, phần vượt của $x$ so với $10$ phải chia đều được $2$ cho cả $11$ người: $x - 10 = 11 \cdot 2 = 22 \Rightarrow x = 32$.
2. **Dịch tổng bình phương độ lệch từ tâm $10$ sang tâm $12$:**
   Đã có $\sum_{i=1}^{10} (x_i - 10)^2 = 36$. Khi dịch tâm từ $10$ sang $12$, tổng bình phương của $10$ số đầu tăng thêm đúng $10(10 - 12)^2 = 40$, cộng thêm phần của $x = 32$ là $(32 - 12)^2 = 400$:
   $$\sum_{i=1}^{11} (x_i - 12)^2 = 36 + 40 + 400 = 476 \Rightarrow s_{11} = \sqrt{\frac{476}{11}}.$$
   Không cần bấm lại $10$ hiệu bình phương cũ vẫn ra chính xác $s_{11} - s_{10} \approx 4{,}68$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Thống kê có vẻ dễ tính nhẩm, nhưng chỉ cần đọc nhầm một ký hiệu trên máy tính hoặc quên sắp xếp dãy số là toàn bộ câu trắc nghiệm bị lệch ngay. Em hãy nhớ bốn điểm kiểm tra nhanh sau:

::trap-alert{title="Vướng 1: Đọc nhầm ký hiệu sx với sigma_x trên máy tính Casio"}
Trên máy tính Casio fx-580VN X và fx-880BTG có hai dòng ký hiệu rất giống nhau: **`σx`** (chia cho $n$) và **`sx`** (chia cho $n - 1$). Toàn bộ SGK Toán 10, 11, 12 GDPT 2018 định nghĩa độ lệch chuẩn $s$ theo công thức **chia cho $n$**, tức tương ứng với phím **`σx`** trên máy tính! Nhiều bạn bấm đúng hết bảng tần số rồi nhìn dòng `sx` ghi vào bài làm dẫn đến kết quả sai (trừ khi đề ghi rõ "độ lệch chuẩn hiệu chỉnh" $\hat{s}$). Cách tự gỡ: nhớ câu thần chú "SGK dùng $s$, Casio đọc **$\sigma_x$**".
::

::trap-alert{title="Vướng 2: Quên sắp xếp dãy số hoặc giữ lại Q2 khi n lẻ"}
Đề thi rất hay cho dãy số lộn xộn kiểu $12; 8; 15; 7; 10; 9; 14$ rồi hỏi trung vị có phải là số đứng giữa dãy ban đầu ($7$) không. Ngoài ra, khi $n$ lẻ, một số phần mềm như Excel vẫn tính gộp $Q_2$ vào hai nửa làm lệch $Q_1, Q_3$ so với chuẩn SGK. Cách tự gỡ: luôn đánh số thứ tự sau khi **viết lại dãy tăng dần** trên giấy nháp, và nếu $n$ lẻ thì gạch bỏ đúng số chính giữa $Q_2$ trước khi tìm $Q_1, Q_3$.
::

::trap-alert{title="Vướng 3: Làm tròn theo d bị lệch 1 hàng chữ số"}
Khi thấy $\bar{a} = 15{,}318 \pm 0{,}05$, rất nhiều bạn nhìn $0{,}05$ có 2 chữ số thập phân nên làm tròn $15{,}318$ thành $15{,}32$ (hàng phần trăm). Kết quả đúng phải là **$15{,}3$**, vì chữ số khác $0$ đầu tiên của $0{,}05$ nằm ở hàng phần trăm nên phải **lùi sang trái thêm một hàng** lên hàng phần chục. Cách tự gỡ: chỉ vào chữ số khác $0$ đầu tiên của $d$, đọc tên hàng của nó, rồi dịch tay sang trái đúng 1 cột trên số $a$.
::

::trap-alert{title="Vướng 4: Nhầm ảnh hưởng của phép cộng b lên độ phân tán và quên khai căn"}
Nếu đề nói "cộng thêm $1$ điểm khuyến khích cho mỗi bạn thì phương sai tăng thêm $1$", câu này **Sai** vì mọi giá trị cùng dịch lên $1$ nên khoảng cách giữa chúng không đổi ($R, \Delta_Q, s^2, s$ giữ nguyên). Ngoài ra, khi làm Phần III Trả lời ngắn, hãy đọc kỹ xem đề hỏi **phương sai $s^2$** hay **độ lệch chuẩn $s$** để tránh quên khai căn (hoặc khai căn nhầm).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `ComarkMarkdownRenderer` (bảng tần số GFM, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`, `::casio-steps`), `StemMarkdownRenderer` (`\overline{x}`, `\bar{x}`, `\sum_{i=1}^{n}`, `\sigma`, `\Delta`, `\approx`, `\pm`).
- **Khối mới đề xuất (`stat-chart` fence, `::quartile-strip` MDC, và `OutlierSensitivityLab`):** Hiện 5 STEM fence chưa vẽ được biểu đồ hộp (box plot), dot plot hay cột tần số. Cần `stat-chart` dùng thuật toán chuẩn `gdpt2018_exclusive` (Tukey exclusive hinges) và một lab kéo thả điểm ngoại lệ $x$ để thấy $\bar{x}, s$ nhảy theo còn $Q_2, \Delta_Q$ đứng im.

````markdown
```stat-chart
{
  "chartKind": "box_and_dot",
  "title": "Thu nhập nhân viên cửa hàng (triệu đồng)",
  "axisRange": [5, 35],
  "series": [
    {
      "id": "with_outlier",
      "label": "Mẫu ban đầu (n = 11)",
      "values": [7, 8, 8, 9, 10, 10, 11, 12, 12, 13, 32],
      "showMeanMarker": true,
      "showOutlierFences": true,
      "quartileMethod": "gdpt2018_exclusive"
    },
    {
      "id": "without_outlier",
      "label": "Mẫu sau khi bỏ ngoại lệ (n = 10)",
      "values": [7, 8, 8, 9, 10, 10, 11, 12, 12, 13],
      "showMeanMarker": true,
      "showOutlierFences": false,
      "quartileMethod": "gdpt2018_exclusive"
    }
  ]
}
```
````

````markdown
```markdown
::quartile-strip{values="7,8,8,9,10,10,11,12,12,13,32" method="gdpt2018_exclusive"}
::
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Nền trực tiếp cho câu Phần I, II, III về Thống kê mẫu ghép nhóm Toán 11 và Toán 12 (tính $R, \Delta_Q, s^2, s$ và so sánh độ ổn định). | NB đến VD | Kế thừa nguyên vẹn tư duy $\bar{x}, Q_1, Q_2, Q_3, s^2, s$ sang mẫu ghép nhóm lớp 11, 12. |
| ĐGNL ĐHQG Hà Nội (HSA) | Tính trung vị, tứ phân vị từ bảng tần số hoặc biểu đồ cột; đánh giá tác động khi thêm/bớt số liệu; nhận định biểu đồ sai lệch. | NB đến VD | Gắn với kỹ năng xử lý bảng biểu và đọc biểu đồ thực tế. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Cụm Phân tích số liệu: đọc bảng biểu, trung bình có trọng số, độ lệch và sai số tương đối phần trăm. | TH đến VD | Sai số tương đối nối thẳng sang bài toán tỉ lệ tăng trưởng phần trăm. |
| ĐGTD ĐHBK Hà Nội (TSA) | Biến đổi tuyến tính mẫu số liệu, tìm tham số để xuất hiện giá trị bất thường và phân tích độ phân tán hai tập dữ liệu thực nghiệm. | TH đến VDC | Liên kết với thống kê kỹ thuật và phân tích dữ liệu thực nghiệm đại học. |

- **Khung sinh đề biến thể:** (1) Mẫu 10 đến 15 số liệu có 1 ẩn $x$ kết hợp điều kiện ngoại lệ hoặc chênh lệch $\bar{x}, s^2$; (2) So sánh hai đội/hai dây chuyền cùng $\bar{x}$ trong câu Phần II Đúng/Sai; (3) Sinh ngẫu nhiên $(a; d)$ cả phần nguyên lẫn phần thập phân để luyện quy tắc quy tròn.

### Điểm mù kỹ thuật cần lưu ý

1. **Thuật toán tứ phân vị trong JS/Python mặc định khác SGK GDPT 2018:** Thư viện `numpy.percentile` hay `QUARTILE.INC` cho kết quả lệch (ví dụ dãy $1 \dots 7$ ra $Q_1 = 2{,}5$ thay vì $2$). Bắt buộc cài đặt `gdpt2018_exclusive` và viết unit test cho đủ 4 lớp đồng dư $n \bmod 4 \in \{0, 1, 2, 3\}$.
2. **Mặc định `ddof = 0` (chia $n$) cho phương sai và độ lệch chuẩn:** Không dùng `ddof = 1` trừ khi đề ghi rõ "phương sai hiệu chỉnh".
3. **Bổ sung dạng bài phát hiện lỗi biểu đồ đánh lừa thị giác (CTST Bài 2):** Trục tung không bắt đầu từ $0$, tổng phần trăm biểu đồ quạt khác $100\%$, chiều rộng cột không đều.
4. **Lệch học kỳ giữa CD (HK2) với KNTT/CTST (HK1):** Cần siêu dữ liệu học kỳ theo bộ sách.
5. **Liên kết liên môn với Vật lí 10:** Đồng bộ thuật ngữ sai số tuyệt đối, sai số tỉ đối $\delta A = \frac{\Delta A}{\bar{A}}\cdot 100\%$ với Chương I Vật lí 10.
