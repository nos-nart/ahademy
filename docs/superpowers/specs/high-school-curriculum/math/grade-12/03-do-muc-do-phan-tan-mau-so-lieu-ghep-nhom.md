---
topicId: math-12-ch03-do-muc-do-phan-tan-mau-so-lieu-ghep-nhom
subject: math
grade: 12
chapterNumber: 3
title: Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm
gdpt2018Textbooks:
  kntt: "Chương III (Bài 9 và Bài 10): Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm"
  ctst: "Chương III (Bài 1 và Bài 2): Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm"
  cd: "Chương III (Bài 1 và Bài 2): Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm"
examWeight:
  thptQuocGia: "8% đến 12% tổng điểm (thường 1 đến 2 câu Phần I, 1 câu Phần II Đúng/Sai hoặc 1 câu Phần III Trả lời ngắn yêu cầu tính độ lệch chuẩn hoặc khoảng tứ phân vị làm tròn)"
  hsa: "6% đến 10% phần Tư duy định lượng"
  vact: "8% đến 12% phần Toán học và Phân tích số liệu"
  tsa: "6% đến 8% phần Tư duy Toán học"
estimatedStudyHours: 10
prerequisites:
  - math-10-ch05-thong-ke-khong-ghep-nhom
  - math-11-ch03-so-dac-trung-xu-the-trung-tam-ghep-nhom
unlocks:
  - math-12-ch07-chuyen-de-bien-ngau-nhien-tai-chinh
---

# Chương 3: Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm

## 1. Bắt đầu nhẹ nhàng: Vì sao cùng mức trung bình nhưng độ rủi ro lại khác nhau một trời một vực?

Giả sử có hai cây cầu bắc qua hai khúc sông đều có độ sâu **trung bình** là $1{,}2\text{ m}$. Khúc sông thứ nhất sâu đều tăm tắp từ $1{,}1\text{ m}$ đến $1{,}3\text{ m}$. Khúc sông thứ hai có chỗ cạn $0{,}2\text{ m}$ nhưng cũng có hố xoáy sâu tới $3{,}5\text{ m}$. Nếu chỉ nhìn con số trung bình $1{,}2\text{ m}$ của lớp 11, người đi bộ rất dễ tưởng hai khúc sông an toàn như nhau.

Chương 3 lớp 12 là một chương hoàn toàn mới nhưng cực kỳ dễ nắm, vì nó chỉ trả lời đúng một câu hỏi đời thường: **"Dữ liệu có trải đều quanh mức trung bình không, hay bị giật cục lên xuống thất thường?"**. Ba thước đo chính của chương giống như ba góc nhìn rất tự nhiên:

- **Khoảng biến thiên ($R$):** đo sải cánh rộng nhất từ mép trái nhóm đầu tới mép phải nhóm cuối có dữ liệu. Nhanh gọn, nhưng chỉ cần một người có mức thu nhập đột biến đứng ở đầu mút là $R$ phình to ngay.
- **Khoảng tứ phân vị ($\Delta_Q = Q_3 - Q_1$):** cắt bỏ $25\%$ số liệu thấp nhất và $25\%$ số liệu cao nhất để đo độ rộng của **$50\%$ phần lõi ở giữa**. Nhờ bỏ hai đầu mút, $\Delta_Q$ miễn nhiễm với các giá trị ngoại lệ bất thường.
- **Phương sai ($s^2$) và độ lệch chuẩn ($s = \sqrt{s^2}$):** đo khoảng cách trung bình từ mọi điểm dữ liệu đến mức trung bình $\bar{x}$. Độ lệch chuẩn $s$ giữ nguyên đơn vị đo của dữ liệu gốc, nên $s$ càng nhỏ thì dữ liệu càng đồng đều và ít rủi ro.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Đây là chương hoàn toàn mới của GDPT 2018. Cả ba bộ sách đều thống nhất dùng công thức phương sai mẫu không hiệu chỉnh **chia cho cỡ mẫu $n$** (không chia $n - 1$), nhưng ký hiệu tần số và giá trị đại diện khác nhau đôi chút:

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 2 bài (Bài 9: $R$ và $\Delta_Q$; Bài 10: $s^2$ và $s$). | 2 bài (Bài 1: $R$ và $\Delta_Q$; Bài 2: $s^2$ và $s$). | 2 bài (Bài 1: $R$ và $\Delta_Q$; Bài 2: $s^2$ và $s$). |
| Ký hiệu tần số và đại diện | Tần số $m_1, \dots, m_k$; đại diện $x_i$ (hoặc $c_i$). | Tần số $n_1, \dots, n_k$; đại diện $c_1, \dots, c_k$. | Tần số $n_1, \dots, n_k$; đại diện $x_1, \dots, x_k$. |
| Hiệu chỉnh nhóm rời rạc | Nhắc quy tắc mở rộng hai đầu $0{,}5$ đơn vị cho đoạn nguyên $[a; b]$. | Nhấn mạnh đọc trực tiếp từ biểu đồ cột liền kề (histogram). | Trình bày chi tiết cách hiệu chỉnh $[a - 0{,}5; b + 0{,}5)$ trước khi tính $Q_1, Q_3$. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Công thức thống kê trông dài dòng nhưng thực chất chỉ có hai nhóm thao tác: đếm tần số tích lũy để chia tư dữ liệu ở Dạng 1, và tính trung bình bình phương ở Dạng 2, Dạng 3.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Khoảng biến thiên, tứ phân vị và ngoại lệ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Khoảng biến thiên $R$:** chỉ tính trên các nhóm thực sự có người/vật xuất hiện (tần số khác $0$). Nếu cột đầu hoặc cột cuối của bảng bị bỏ trống với tần số $0$, phải bỏ qua cột đó trước khi lấy mép phải trừ mép trái.
2. **Tứ phân vị $Q_1$ và $Q_3$:** hãy tưởng tượng em xếp toàn bộ $n$ học sinh thành một hàng dài từ thấp tới cao. Điểm đứng ở vị trí $\frac{n}{4}$ chia một phần tư đầu tiên ra là $Q_1$; điểm đứng ở vị trí $\frac{3n}{4}$ chia ba phần tư đầu tiên ra là $Q_3$. Trong bảng ghép nhóm, ta tìm nhóm đầu tiên mà tổng số người tích lũy vượt qua mốc $\frac{rn}{4}$, rồi nội suy tỷ lệ bên trong đúng bề rộng $(u_{m+1} - u_m)$ của nhóm đó:
   $$Q_r = u_m + \frac{\frac{rn}{4} - C}{n_m}(u_{m+1} - u_m).$$
3. **Giá trị ngoại lệ (outlier):** bất kỳ giá trị nào rơi ra ngoài dải an toàn $[Q_1 - 1{,}5\Delta_Q;\ Q_3 + 1{,}5\Delta_Q]$ đều bị coi là ngoại lệ bất thường.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Thống kê thời gian tự học mỗi ngày (phút) của $40$ học sinh cho trong bảng sau:

| Thời gian (phút) | $[30; 45)$ | $[45; 60)$ | $[60; 75)$ | $[75; 90)$ |
| --- | --- | --- | --- | --- |
| Số học sinh | $6$ | $14$ | $12$ | $8$ |

Tính khoảng biến thiên $R$, các tứ phân vị $Q_1, Q_3$ và khoảng tứ phân vị $\Delta_Q$ (làm tròn đến hàng phần trăm).

:::step-walkthrough
::step{number="1" title="Tính khoảng biến thiên và lập cột tần số tích lũy"}
Tất cả bốn nhóm đều có tần số dương, nên $R = 90 - 30 = 60$ phút.
Tần số tích lũy lần lượt qua các nhóm là: $6$, $20$, $32$, $40$.
::
::step{number="2" title="Nội suy tuyến tính tìm $Q_1$, $Q_3$ và $\Delta_Q$"}
- Vị trí $Q_1$: $\frac{n}{4} = 10$. Nhóm đầu tiên có tần số tích lũy $\ge 10$ là $[45; 60)$ (tích lũy trước $C = 6$, tần số nhóm $n_2 = 14$, độ dài $15$):
  $$Q_1 = 45 + \frac{10 - 6}{14} \cdot 15 = 45 + \frac{30}{7} = \frac{345}{7} \approx 49{,}29.$$
- Vị trí $Q_3$: $\frac{3n}{4} = 30$. Nhóm đầu tiên có tần số tích lũy $\ge 30$ là $[60; 75)$ ($C = 20$, $n_3 = 12$, độ dài $15$):
  $$Q_3 = 60 + \frac{30 - 20}{12} \cdot 15 = 60 + 12{,}5 = 72{,}5.$$
- Khoảng tứ phân vị: $\Delta_Q = Q_3 - Q_1 = 72{,}5 - \frac{345}{7} = \frac{325}{14} \approx 23{,}21$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Khảo sát số cuốn sách đã đọc trong năm của $32$ học sinh thu được bảng dữ liệu rời rạc sau:

| Số cuốn sách | $[1; 4]$ | $[5; 8]$ | $[9; 12]$ | $[13; 16]$ |
| --- | --- | --- | --- | --- |
| Số học sinh | $5$ | $11$ | $12$ | $4$ |

Tính khoảng biến thiên $R$, khoảng tứ phân vị $\Delta_Q$ và kiểm tra xem một học sinh đọc $22$ cuốn sách có phải là giá trị ngoại lệ hay không.

:::step-walkthrough
::step{number="1" title="Hiệu chỉnh biên liên tục cho các nhóm số nguyên"}
Giữa $4$ và $5$ có một khe hở $1$ đơn vị, nên ta mở rộng mỗi đầu mút ra $0{,}5$ đơn vị để khép kín thành các nửa khoảng liên tục có cùng độ dài $h = 4$:
$[0{,}5; 4{,}5)$, $[4{,}5; 8{,}5)$, $[8{,}5; 12{,}5)$, $[12{,}5; 16{,}5)$.
Khoảng biến thiên đúng là $R = 16{,}5 - 0{,}5 = 16$ (không phải $16 - 1 = 15$!).
::
::step{number="2" title="Tính $Q_1, Q_3$ và kiểm tra ngưỡng ngoại lệ"}
Tần số tích lũy: $5, 16, 28, 32$.
- $\frac{n}{4} = 8$ rơi vào $[4{,}5; 8{,}5)$: $Q_1 = 4{,}5 + \frac{8 - 5}{11} \cdot 4 = \frac{123}{22} \approx 5{,}59$.
- $\frac{3n}{4} = 24$ rơi vào $[8{,}5; 12{,}5)$: $Q_3 = 8{,}5 + \frac{24 - 16}{12} \cdot 4 = \frac{67}{6} \approx 11{,}17$.
- $\Delta_Q = \frac{67}{6} - \frac{123}{22} = \frac{184}{33} \approx 5{,}58$.
Ngưỡng trên ngoại lệ là $Q_3 + 1{,}5\Delta_Q \approx 11{,}17 + 1{,}5(5{,}58) = 19{,}54$. Vì $22 > 19{,}54$, giá trị $22$ cuốn là giá trị ngoại lệ.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Bảng thống kê số năm kinh nghiệm của $50$ nhân viên tại một công ty công nghệ có các nhóm với độ rộng không đều như sau:

| Số năm kinh nghiệm | $[0; 2)$ | $[2; 5)$ | $[5; 10)$ | $[10; 20)$ |
| --- | --- | --- | --- | --- |
| Số nhân viên | $8$ | $17$ | $15$ | $10$ |

Tính khoảng tứ phân vị $\Delta_Q$ (làm tròn đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Nội suy theo độ rộng riêng của từng nhóm"}
Tần số tích lũy lần lượt là $8$, $25$, $40$, $50$.
- $\frac{n}{4} = 12{,}5$: nhóm chứa $Q_1$ là $[2; 5)$ có độ dài riêng $h_2 = 5 - 2 = 3$, tích lũy trước $C = 8$, tần số $n_2 = 17$:
  $$Q_1 = 2 + \frac{12{,}5 - 8}{17} \cdot 3 = 2 + \frac{13{,}5}{17} \approx 2{,}79.$$
- $\frac{3n}{4} = 37{,}5$: nhóm chứa $Q_3$ là $[5; 10)$ có độ dài riêng $h_3 = 10 - 5 = 5$, tích lũy trước $C = 25$, tần số $n_3 = 15$:
  $$Q_3 = 5 + \frac{37{,}5 - 25}{15} \cdot 5 = 5 + \frac{12{,}5}{3} = \frac{55}{6} \approx 9{,}17.$$
Vậy $\Delta_Q = \frac{55}{6} - \left(2 + \frac{27}{34}\right) \approx 9{,}17 - 2{,}79 = 6{,}38$ (tính chính xác trước khi làm tròn được $6{,}37$).
::
::method-tab{title="Góc nhìn 2: Tỷ lệ đoạn thẳng trên đường tích lũy"}
Trên đường gấp khúc tần số tích lũy, đoạn thứ hai nối $(2; 8)$ tới $(5; 25)$ có độ rộng ngang $3$, nên để tần số tăng thêm $12{,}5 - 8 = 4{,}5$ trong tổng $17$ người của đoạn này, hoành độ phải tiến thêm đúng tỉ lệ $\frac{4{,}5}{17}$ của độ rộng $3$.
Đoạn thứ ba nối $(5; 25)$ tới $(10; 40)$ có độ rộng ngang $5$, nên để tần số tăng thêm $12{,}5$ trong tổng $15$ người, hoành độ tiến thêm $\frac{12{,}5}{15} = \frac{5}{6}$ của độ rộng $5$, tức $5 + \frac{25}{6} = \frac{55}{6}$. Cách nhìn tỉ lệ giúp em không bao giờ lấy nhầm độ rộng của nhóm khác thay vào công thức!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Phương sai và độ lệch chuẩn của mẫu ghép nhóm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong mẫu ghép nhóm, ta không biết chính xác từng con số gốc mà chỉ biết nó nằm trong đoạn $[a_i; a_{i+1})$, nên ta chọn trung điểm $c_i = \frac{a_i + a_{i+1}}{2}$ làm **giá trị đại diện** cho cả nhóm đó. Phương sai $s^2$ đo trung bình bình phương độ lệch so với $\bar{x}$, và có hai công thức hoàn toàn tương đương:
$$s^2 = \frac{1}{n}\sum_{i=1}^{k} m_i (c_i - \bar{x})^2 = \frac{1}{n}\left(\sum_{i=1}^{k} m_i c_i^2\right) - \bar{x}^2, \qquad s = \sqrt{s^2}.$$
Công thức vế phải (**trung bình của bình phương trừ bình phương của trung bình**) giúp tính nhanh hơn rất nhiều khi $\bar{x}$ là số lẻ, đồng thời cũng chính là công thức nền để giải các bài toán ngược tìm tần số ẩn. Nếu đề cho **tần số tương đối** $f_i = \frac{m_i}{n}$, chỉ cần thay $\frac{m_i}{n}$ bằng $f_i$ mà không cần biết cỡ mẫu $n$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Điểm kiểm tra môn Toán của $20$ học sinh được ghép nhóm như sau: $[4; 6)$ có $4$ bạn, $[6; 8)$ có $10$ bạn, $[8; 10)$ có $6$ bạn. Tính số trung bình $\bar{x}$, phương sai $s^2$ và độ lệch chuẩn $s$.

:::step-walkthrough
::step{number="1" title="Tính giá trị đại diện và số trung bình $\bar{x}$"}
Giá trị đại diện của ba nhóm lần lượt là $c_1 = 5$, $c_2 = 7$, $c_3 = 9$.
$$\bar{x} = \frac{4 \cdot 5 + 10 \cdot 7 + 6 \cdot 9}{20} = \frac{20 + 70 + 54}{20} = \frac{144}{20} = 7{,}2.$$
::
::step{number="2" title="Tính phương sai và độ lệch chuẩn"}
$$s^2 = \frac{4 \cdot 5^2 + 10 \cdot 7^2 + 6 \cdot 9^2}{20} - 7{,}2^2 = \frac{100 + 490 + 486}{20} - 51{,}84 = 53{,}8 - 51{,}84 = 1{,}96.$$
Suy ra độ lệch chuẩn $s = \sqrt{1{,}96} = 1{,}4$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Bảng thống kê tỷ trọng lợi suất hằng năm (%) của hai quỹ đầu tư A và B qua nhiều năm cho ở bảng tần số tương đối sau:

| Lợi suất (%) | $[-5; 5)$ | $[5; 15)$ | $[15; 25)$ |
| --- | --- | --- | --- |
| Quỹ A | $20\%$ | $60\%$ | $20\%$ |
| Quỹ B | $40\%$ | $20\%$ | $40\%$ |

Tính lợi suất trung bình và độ lệch chuẩn của hai quỹ, rồi cho biết quỹ nào ổn định, ít rủi ro hơn.

:::step-walkthrough
::step{number="1" title="Tính trung bình và độ lệch chuẩn bằng tần số tương đối"}
Giá trị đại diện của ba nhóm là $0;\ 10;\ 20$.
- **Quỹ A:** $\bar{x}_A = 0{,}2(0) + 0{,}6(10) + 0{,}2(20) = 10\%$.
  $s_A^2 = 0{,}2(0^2) + 0{,}6(10^2) + 0{,}2(20^2) - 10^2 = 140 - 100 = 40 \Rightarrow s_A = \sqrt{40} \approx 6{,}32\%$.
- **Quỹ B:** $\bar{x}_B = 0{,}4(0) + 0{,}2(10) + 0{,}4(20) = 10\%$.
  $s_B^2 = 0{,}4(0^2) + 0{,}2(10^2) + 0{,}4(20^2) - 10^2 = 180 - 100 = 80 \Rightarrow s_B = \sqrt{80} \approx 8{,}94\%$.
::
::step{number="2" title="So sánh mức độ ổn định"}
Cả hai quỹ có mức lợi suất trung bình như nhau ($10\%$), nhưng $s_A < s_B$ nên Quỹ A có mức lợi suất tập trung hơn, ổn định và ít rủi ro hơn Quỹ B.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Thống kê thời gian (phút) hoàn thành bài kiểm tra online của $n = 40$ học sinh cho bởi bảng sau:

| Thời gian (phút) | $[10; 15)$ | $[15; 20)$ | $[20; 25)$ | $[25; 30)$ | $[30; 35)$ |
| --- | --- | --- | --- | --- | --- |
| Số học sinh | $4$ | $a$ | $14$ | $b$ | $4$ |

Biết số trung bình là $\bar{x} = 22{,}25$ phút. Tính độ lệch chuẩn $s$ (làm tròn đến hàng phần trăm) và kiểm tra xem $34{,}5$ phút có phải giá trị ngoại lệ hay không.

:::method-compare
::method-tab{title="Góc nhìn 1: Giải hệ tìm $a, b$ rồi dùng công thức thu gọn"}
Các giá trị đại diện là $12{,}5;\ 17{,}5;\ 22{,}5;\ 27{,}5;\ 32{,}5$.
Từ tổng tần số $n = 40$ ta có $4 + a + 14 + b + 4 = 40 \Leftrightarrow a + b = 18$.
Từ $\bar{x} = 22{,}25$, tổng $\sum m_i c_i = 40 \times 22{,}25 = 890$:
$$4(12{,}5) + 17{,}5a + 14(22{,}5) + 27{,}5b + 4(32{,}5) = 890 \Leftrightarrow 17{,}5a + 27{,}5b = 395.$$
Giải hệ $a + b = 18$ và $17{,}5a + 27{,}5b = 395$ ra $a = 10$, $b = 8$.
Tính phương sai:
$$\sum m_i c_i^2 = 4(12{,}5)^2 + 10(17{,}5)^2 + 14(22{,}5)^2 + 8(27{,}5)^2 + 4(32{,}5)^2 = 21\,050,$$
$$s^2 = \frac{21\,050}{40} - 22{,}25^2 = 526{,}25 - 495{,}0625 = 31{,}1875 \Rightarrow s = \sqrt{31{,}1875} \approx 5{,}58\text{ phút}.$$
Tìm ngoại lệ: $\frac{n}{4} = 10 \Rightarrow Q_1 = 15 + \frac{10 - 4}{10}\cdot 5 = 18$; $\frac{3n}{4} = 30 \Rightarrow Q_3 = 25 + \frac{30 - 28}{8}\cdot 5 = 26{,}25$.
Suy ra $\Delta_Q = 8{,}25$ và ngưỡng trên là $26{,}25 + 1{,}5(8{,}25) = 38{,}625 > 34{,}5$, nên $34{,}5$ phút không phải ngoại lệ.
::
::method-tab{title="Góc nhìn 2: Kỹ thuật dời gốc và đổi tỉ lệ (tính nhẩm số nguyên)"}
Các nhóm có độ rộng đều $h = 5$ và giá trị giữa là $c_0 = 22{,}5$. Đặt biến mã hóa $u_i = \frac{c_i - 22{,}5}{5}$, bảng 5 giá trị $u_i$ trở thành các số nguyên rất nhỏ: $-2;\ -1;\ 0;\ 1;\ 2$.
Trung bình của $u$ là $\bar{u} = \frac{22{,}25 - 22{,}5}{5} = -0{,}05 \Rightarrow \sum m_i u_i = 40(-0{,}05) = -2$.
Nhờ đối xứng hai đầu $4(-2) + 4(2) = 0$, ta có ngay $-a + b = -2$. Kết hợp $a + b = 18$, nhẩm ra tức thì $a = 10, b = 8$!
Tiếp tục tính nhẩm phương sai của $u$:
$$\sum m_i u_i^2 = 4(4) + 10(1) + 14(0) + 8(1) + 4(4) = 50 \Rightarrow s_u^2 = \frac{50}{40} - (-0{,}05)^2 = 1{,}2475.$$
Nhân lại với $h^2 = 25$: $s^2 = 25 \times 1{,}2475 = 31{,}1875 \Rightarrow s = 5\sqrt{1{,}2475} \approx 5{,}58$ phút!
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nhanh phương sai và độ lệch chuẩn trên Casio"}
- Bật cột tần số (làm một lần): `SHIFT` `MENU` -> mũi tên xuống -> `3: Statistics` -> `1: On`.
- Vào `MENU` `6` -> `1: 1-Variable`, nhập cột `x` là `12.5, 17.5, 22.5, 27.5, 32.5` và cột `Freq` là `4, 10, 14, 8, 4`.
- Bấm `OPTN` -> `2: 1-Variable Calc`: đọc dòng $\sigma_x^2 = 31{,}1875$ và $\sigma_x \approx 5{,}5846$ (tuyệt đối không đọc $s_x$ hay $Q_1, Q_3$ trên màn hình này).
::

::::

::::problem-type-tab{title="Dạng 3: Biến đổi tuyến tính và gộp mẫu số liệu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hãy hình dung toàn bộ điểm dữ liệu giống như một đàn chim đang bay:
- Nếu mỗi con chim cùng bay dịch sang phải $b$ mét (biến đổi cộng thêm $Y = X + b$, như thưởng thêm đồng loạt một khoản tiền cố định), vị trí trung bình dịch thêm $b$, nhưng **khoảng cách giữa các con chim không đổi chút nào**, nên $R$, $\Delta_Q$, $s^2$ và $s$ đều giữ nguyên.
- Nếu cả đàn chim giãn khoảng cách ra gấp $a$ lần (biến đổi nhân $Y = aX$), mọi khoảng cách bậc nhất ($R$, $\Delta_Q$, $s$) đều nhân lên $|a|$ lần, còn phương sai $s^2$ (đo bằng bình phương khoảng cách) nhân lên $a^2$ lần.

Còn khi **gộp hai mẫu số liệu** độc lập mà không có bảng chi tiết, ta chỉ cần nhớ rằng tổng bình phương $\sum x^2$ của một mẫu bất kỳ luôn khôi phục được từ $\sum x^2 = n(s^2 + \bar{x}^2)$. Cộng hai tổng $\sum x^2$ đó lại và chia cho tổng cỡ mẫu $n_1 + n_2$ rồi trừ đi $\bar{x}_{\text{gộp}}^2$ là ra ngay phương sai gộp.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Mẫu số liệu tiền lương tháng (triệu đồng) của một xưởng có $R = 12$, $\Delta_Q = 4{,}5$ và $s = 2{,}4$. Công ty quyết định thưởng thêm đồng loạt $1{,}5$ triệu đồng cho mỗi người, sau đó tăng $10\%$ toàn bộ mức thu nhập mới (tức $Y = 1{,}1(X + 1{,}5)$). Tìm $R_Y$, $\Delta_{Q, Y}$ và $s_Y$.

:::step-walkthrough
::step{number="1" title="Phân tích tác động của phép cộng và phép nhân"}
Phép cộng thêm $1{,}5$ triệu đồng chỉ tịnh tiến toàn bộ dữ liệu nên không làm thay đổi độ phân tán.
Phép nhân hệ số $a = 1{,}1$ kéo giãn mọi thước đo độ dài bậc nhất lên $1{,}1$ lần.
::
::step{number="2" title="Tính các số đo mới"}
$R_Y = 1{,}1 \times 12 = 13{,}2$; $\Delta_{Q, Y} = 1{,}1 \times 4{,}5 = 4{,}95$; $s_Y = 1{,}1 \times 2{,}4 = 2{,}64$ (triệu đồng).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một mẫu số liệu đo nhiệt độ bằng độ C có số trung bình $\bar{x}_C = 25^\circ\text{C}$ và phương sai $s_C^2 = 4$. Khi quy đổi toàn bộ sang độ F theo công thức $F = 1{,}8C + 32$, tính số trung bình, phương sai và độ lệch chuẩn của mẫu theo đơn vị độ F.

:::step-walkthrough
::step{number="1" title="Tính trung bình theo độ F"}
$\bar{x}_F = 1{,}8 \bar{x}_C + 32 = 1{,}8(25) + 32 = 77^\circ\text{F}$.
::
::step{number="2" title="Tính độ lệch chuẩn và phương sai theo độ F"}
Phép cộng $+32$ bị triệt tiêu khi đo độ lệch; hệ số $a = 1{,}8$ nhân độ lệch chuẩn lên $1{,}8$ lần và nhân phương sai lên $1{,}8^2$ lần:
- $s_C = \sqrt{4} = 2 \Rightarrow s_F = 1{,}8 \times 2 = 3{,}6^\circ\text{F}$.
- $s_F^2 = (1{,}8)^2 \cdot s_C^2 = 3{,}24 \times 4 = 12{,}96$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Lớp 12A có $30$ học sinh đạt điểm trung bình $7{,}5$ với độ lệch chuẩn $1{,}2$. Lớp 12B có $20$ học sinh đạt điểm trung bình $8{,}0$ với độ lệch chuẩn $0{,}8$. Khi gộp cả $50$ học sinh thành một mẫu chung, hãy tính điểm trung bình và độ lệch chuẩn của mẫu gộp (làm tròn đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Khôi phục tổng bình phương $\sum x^2$"}
Số trung bình chung của $50$ học sinh:
$$\bar{x} = \frac{30 \cdot 7{,}5 + 20 \cdot 8{,}0}{50} = \frac{225 + 160}{50} = \frac{385}{50} = 7{,}7.$$
Dùng hệ thức $\sum x^2 = n(s^2 + \bar{x}^2)$ cho từng lớp:
- Lớp 12A: $\sum x_A^2 = 30(1{,}2^2 + 7{,}5^2) = 30(1{,}44 + 56{,}25) = 1730{,}7$.
- Lớp 12B: $\sum x_B^2 = 20(0{,}8^2 + 8{,}0^2) = 20(0{,}64 + 64) = 1292{,}8$.

Tổng bình phương chung bằng $1730{,}7 + 1292{,}8 = 3023{,}5$. Suy ra:
$$s^2 = \frac{3023{,}5}{50} - 7{,}7^2 = 60{,}47 - 59{,}29 = 1{,}18 \Rightarrow s = \sqrt{1{,}18} \approx 1{,}09.$$
::
::method-tab{title="Góc nhìn 2: Tách phương sai nội bộ và chênh lệch giữa hai lớp"}
Phương sai tổng khi gộp nhóm luôn bằng **trung bình phương sai trong từng lớp** cộng thêm **phương sai của các mức trung bình lớp quanh trung bình chung**:
- Phần biến động bên trong mỗi lớp: $\frac{30(1{,}2^2) + 20(0{,}8^2)}{50} = \frac{43{,}2 + 12{,}8}{50} = 1{,}12$.
- Phần chênh lệch giữa hai lớp ($7{,}5$ và $8{,}0$ so với $7{,}7$): $\frac{30(7{,}5 - 7{,}7)^2 + 20(8{,}0 - 7{,}7)^2}{50} = \frac{1{,}2 + 1{,}8}{50} = 0{,}06$.

Cộng hai phần: $s^2 = 1{,}12 + 0{,}06 = 1{,}18 \Rightarrow s = \sqrt{1{,}18} \approx 1{,}09$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Bài toán Chương 3 rất dễ ăn trọn điểm nếu em tránh được bốn cái vướng kinh điển về máy tính và làm tròn số dưới đây.

::trap-alert{title="Vướng 1: Nhìn nhầm $\sigma_x$ và $s_x$, hoặc lấy luôn $Q_1, Q_3$ từ màn hình Casio"}
Trên màn hình `1-Variable Calc` của Casio fx-580VN X và fx-880BTG có hai cặp rất dễ lẫn: $\sigma_x^2, \sigma_x$ (chia cho $n$) và $s_x^2, s_x$ (chia cho $n - 1$). Chương trình Toán 12 GDPT 2018 chọn $\sigma_x^2$ và $\sigma_x$, còn $s_x$ chỉ dùng ở bậc đại học. Đặc biệt, máy tính Casio hoàn toàn **không** tính đúng $Q_1, Q_3$ của mẫu ghép nhóm (máy chỉ tính theo giá trị đại diện rời rạc), nên tứ phân vị bắt buộc phải tính tay theo công thức nội suy tuyến tính.
::

::trap-alert{title="Vướng 2: Quên hiệu chỉnh biên $0{,}5$ cho bảng số liệu nguyên rời rạc"}
Nếu đề ghi các nhóm $[1; 5], [6; 10], [11; 15]$, giữa $5$ và $6$ bị hở mất $1$ đơn vị. Nếu em vội lấy độ dài nhóm $h = 5 - 1 = 4$ thay vì hiệu chỉnh sang $[0{,}5; 5{,}5), [5{,}5; 10{,}5), [10{,}5; 15{,}5)$ có $h = 5$, toàn bộ kết quả $R, Q_1, Q_3$ và $\Delta_Q$ sẽ bị lệch ngay.
::

::trap-alert{title="Vướng 3: Dùng số trung bình $\bar{x}$ đã làm tròn để tính tiếp phương sai"}
Giả sử $\bar{x} = \frac{100}{3} \approx 33{,}3$. Nếu em lấy $33{,}3^2$ đem trừ trong công thức $s^2 = \frac{1}{n}\sum m_i c_i^2 - \bar{x}^2$, sai số bình phương sẽ phình lên hơn $2{,}2$ đơn vị! Hãy luôn giữ nguyên phân số $\left(\frac{100}{3}\right)^2$ hoặc lưu vào biến nhớ `A` của máy tính và chỉ làm tròn ở bước kết luận cuối cùng.
::

::trap-alert{title="Vướng 4: Nhầm giữa nhóm có tần số $0$ và so sánh độ phân tán ngược chiều"}
Khi tính khoảng biến thiên $R$, phải bỏ các nhóm trống (tần số bằng $0$) ở hai đầu bảng. Khi so sánh hai mẫu dữ liệu, độ lệch chuẩn $s$ càng **nhỏ** thì mẫu càng **đồng đều, ổn định** (không phải càng lớn càng tốt).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 3:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer.tsx` (bảng GFM cho bảng tần số, callout `warning` và `caution`); `StemMarkdownRenderer.tsx` hỗ trợ `\sum_{i=1}^k`, `\frac`, `\sqrt`, `\Delta_Q`, `\overline{x}`.
- **Nâng cấp parser LaTeX (P1):** Bổ sung quy tắc map `\bar{x}` tương đương `\overline{x}` trong `packages/ui/src/stem/stem-math-tokens.ts`.
- **Khối mới đề xuất (`stats-chart`, `GroupedDataOutlierLab`, `::casio-stats-mapping`):**

````markdown
```stats-chart
{
  "chartType": "histogram_with_boxplot",
  "xLabel": "Thời gian làm bài (phút)",
  "yLabel": "Số học sinh",
  "bins": [
    { "from": 10, "to": 15, "freq": 4 },
    { "from": 15, "to": 20, "freq": 10 },
    { "from": 20, "to": 25, "freq": 14 },
    { "from": 25, "to": 30, "freq": 8 },
    { "from": 30, "to": 35, "freq": 4 }
  ],
  "overlays": {
    "mean": 22.25,
    "stdDevBand": [16.67, 27.83],
    "quartiles": [18, 22.14, 26.25],
    "outlierFences": [5.625, 38.625]
  }
}
```
````

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C3-D1` (Khoảng biến thiên, tứ phân vị, ngoại lệ) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C3-D2` (Phương sai, độ lệch chuẩn, đọc histogram) | 12 bài (3 NB, 5 TH, 4 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C3-D3` (Bài toán ngược, dời gốc, gộp mẫu, đổi đơn vị) | 8 bài (4 VD, 4 VDC) | VD đến VDC | Phần II, Phần III |

- **THPT từ 2025, V-ACT, HSA và TSA:** Thường ra 1 câu Phần I mức NB/TH và 1 câu Phần II Đúng/Sai so sánh hai mẫu số liệu ghép nhóm (độ bền sản phẩm, điểm thi hai lớp) hoặc đọc từ biểu đồ cột ghép nhóm.

### Điểm mù kỹ thuật cần lưu ý

1. **Độ dài nhóm không đều:** Cần chèn ít nhất 2 ví dụ có độ rộng nhóm thay đổi (ví dụ $[0; 15), [15; 30), [30; 60)$) để học sinh không mặc định $h$ là hằng số.
2. **Khác biệt quy ước với Excel/Python:** Cần hộp `note` giải thích công thức SGK dùng `VAR.P` / `ddof=0` (chia $n$) thay vì `VAR.S` / `ddof=1` (chia $n - 1$).
3. **Trường hợp $\frac{rn}{4}$ rơi đúng mốc tần số tích lũy:** Cần minh họa rõ cả hai cách chọn nhóm liền kề đều cho cùng điểm biên $u_3$.
4. **Hiển thị bảng nhiều cột trên màn hình 375px:** Cung cấp chế độ xoay bảng thành dạng dọc trên di động.
5. **Liên kết liên môn:** Nối sang Chuyên đề tài chính Toán 12 (rủi ro danh mục) và Tin học 12 (chuẩn hóa Z-score trong Học máy).
