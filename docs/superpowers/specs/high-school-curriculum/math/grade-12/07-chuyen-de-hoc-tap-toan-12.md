---
topicId: math-12-ch07-chuyen-de-hoc-tap
subject: math
grade: 12
chapterNumber: 7
title: Chuyên đề học tập Toán 12 (Biến ngẫu nhiên rời rạc, Tài chính và Quy hoạch tuyến tính)
gdpt2018Textbooks:
  kntt: "Sách Chuyên đề học tập Toán 12 (CĐ1 Biến ngẫu nhiên rời rạc; CĐ2 Quy hoạch tuyến tính; CĐ3 Toán học trong tài chính)"
  ctst: "Sách Chuyên đề học tập Toán 12 (CĐ1 Biến ngẫu nhiên rời rạc; CĐ2 Toán học trong tài chính; CĐ3 Quy hoạch tuyến tính)"
  cd: "Sách Chuyên đề học tập Toán 12 (CĐ1 Biến ngẫu nhiên rời rạc; CĐ2 Toán học trong tài chính; CĐ3 Bài toán tối ưu quy hoạch tuyến tính)"
examWeight:
  thptQuocGia: "5% đến 10% gián tiếp qua các bài toán thực tế Phần II và Phần III (lãi kép trả góp gắn với hàm mũ lớp 11, quy hoạch tuyến tính gắn với hệ bất phương trình lớp 10, phân bố nhị thức gắn với tổ hợp xác suất)"
  hsa: "8% đến 12% phần Tư duy định lượng (thường ra lãi kép trả góp, kỳ vọng và bài toán tối ưu sản xuất)"
  vact: "10% đến 14% phần Toán học và Tư duy logic thực tiễn"
  tsa: "8% đến 12% phần Tư duy Toán học"
estimatedStudyHours: 20
prerequisites:
  - math-10-ch02-he-bat-phuong-trinh-bac-nhat-hai-an
  - math-11-ch06-ham-so-mu-va-logarit
  - math-12-ch03-do-muc-do-phan-tan-mau-so-lieu-ghep-nhom
  - math-12-ch06-xac-suat-co-dieu-kien-va-bayes
unlocks:
  - university-probability-statistics
  - university-financial-mathematics-operations-research
---

# Chương 7: Chuyên đề học tập Toán 12

## 1. Bắt đầu nhẹ nhàng: Ba bài toán thực tế gắn thẳng với đời sống và đề thi 2025

Nhiều bạn nghe tên "Chuyên đề học tập" liền nghĩ phần này chỉ học thêm cho vui, không thi đại học. Thực tế hoàn toàn ngược lại: cả ba chuyên đề lớp 12 chính là **cội nguồn của các câu hỏi thực tế trong Phần II và Phần III** của đề THPT từ 2025 cũng như đề ĐGNL HSA, V-ACT và ĐGTD TSA, bởi chúng kết nối trực tiếp từ hàm mũ lớp 11, hệ bất phương trình lớp 10 và xác suất lớp 11, 12.

Hãy nhìn ba chuyên đề này bằng ba câu chuyện rất gần gũi:

- **Biến ngẫu nhiên rời rạc và phân bố nhị thức:** thay vì chỉ hỏi xác suất một lần thắng, ta gắn số tiền thắng thua cho từng kết quả rồi tính **kỳ vọng $E(X)$** (mức lãi trung bình nếu chơi rất nhiều lần) và **độ lệch chuẩn $\sigma(X)$** (mức độ trồi sụt rủi ro). Khi lặp lại độc lập một phép thử hai kết cục (trúng/trượt, lỗi/đạt) $n$ lần, số lần thành công tuân theo phân bố nhị thức $B(n, p)$ với công thức tính cực gọn $E(X) = np$ và $V(X) = np(1 - p)$.
- **Toán học trong tài chính:** $100$ triệu đồng hôm nay đáng giá hơn $100$ triệu đồng sau 5 năm vì tiền có khả năng sinh lãi và chịu lạm phát. Mọi công thức gửi góp tiết kiệm hay vay mua nhà trả góp dư nợ giảm dần thực chất chỉ là **gom tất cả các khoản tiền ở các mốc thời gian khác nhau về cùng một thời điểm** bằng tổng cấp số nhân với hệ số $(1 + r)^k$.
- **Quy hoạch tuyến tính:** một xưởng sản xuất có giới hạn giờ máy, nguyên liệu và muốn chọn số sản phẩm $x, y$ để thu lợi nhuận cao nhất. Các ràng buộc vẽ thành một **miền đa giác lồi** trên mặt phẳng, và điểm tối ưu luôn nằm ngay ở **một trong các đỉnh góc** (hoặc các điểm lưới nguyên sát đỉnh nếu bài toán yêu cầu số sản phẩm nguyên).

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Lưu ý cực quan trọng khi tra cứu: **thứ tự Chuyên đề 2 và Chuyên đề 3 của bộ Kết nối tri thức bị đảo ngược so với Chân trời sáng tạo và Cánh diều**.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Thứ tự 3 chuyên đề | CĐ1 Biến ngẫu nhiên rời rạc; **CĐ2 Quy hoạch tuyến tính**; **CĐ3 Tài chính**. | CĐ1 Biến ngẫu nhiên rời rạc; **CĐ2 Tài chính**; **CĐ3 Quy hoạch tuyến tính**. | CĐ1 Biến ngẫu nhiên rời rạc; **CĐ2 Tài chính**; **CĐ3 Quy hoạch tuyến tính**. |
| Biến ngẫu nhiên | Dẫn từ rút thăm, kiểm định sản phẩm với $E(X), V(X), \sigma(X)$. | Nhấn mạnh bảo hiểm nhân thọ và đánh giá rủi ro. | Bổ sung tìm giá trị có xác suất lớn nhất (mode) của $B(n, p)$. |
| Toán tài chính | Trình bày kỹ lạm phát, lãi suất thực, tiết kiệm, thẻ tín dụng, vay mua nhà. | Tập trung dòng tiền đều (gửi góp, trả góp) bằng bảng tính. | Phân biệt vay trả góp niên kim cố định với vay gốc đều. |
| Quy hoạch tuyến tính | Bài toán tối ưu kinh tế, vận tải đơn giản và miền không bị chặn. | Nhấn mạnh phương pháp đường mức $ax + by = k$ và kiểm tra biên. | Tập trung chế biến thực phẩm, sản xuất nhiều ràng buộc chặt. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dưới đây tương ứng với một chuyên đề trọn vẹn, đi từ công thức nền nhẹ nhàng tới các bài toán thực tế có độ xoắn cao.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Biến ngẫu nhiên rời rạc và phân bố nhị thức" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Bảng phân bố xác suất liệt kê toàn bộ các giá trị $x_i$ có thể xảy ra kèm xác suất $p_i$ tương ứng, luôn thỏa bất biến $\sum p_i = 1$.
- **Kỳ vọng $E(X) = \sum x_i p_i$** giống như số trung bình có trọng số của các kịch bản trong tương lai.
- **Phương sai $V(X) = \sum x_i^2 p_i - [E(X)]^2$** đo độ phân tán quanh kỳ vọng (giống hệt công thức Chương 3, chỉ thay tần số tương đối $\frac{m_i}{n}$ bằng xác suất $p_i$).
- Khi $X \sim B(n, p)$ (đếm số lần thành công trong $n$ phép thử Bernoulli **độc lập**, xác suất thành công mỗi lần là $p$ không đổi), ta có $P(X = k) = C_n^k p^k (1 - p)^{n - k}$, $E(X) = np$ và $V(X) = np(1 - p)$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho biến ngẫu nhiên rời rạc $X$ có bảng phân bố xác suất sau:

| $X$ | $0$ | $1$ | $2$ | $3$ |
| --- | --- | --- | --- | --- |
| $P$ | $0{,}1$ | $0{,}4$ | $a$ | $0{,}2$ |

Tìm $a$, tính kỳ vọng $E(X)$, phương sai $V(X)$ và độ lệch chuẩn $\sigma(X)$ (làm tròn đến hàng phần trăm).

:::step-walkthrough
::step{number="1" title="Tìm $a$ từ tổng xác suất bằng $1$"}
$0{,}1 + 0{,}4 + a + 0{,}2 = 1 \Leftrightarrow a = 0{,}3$.
::
::step{number="2" title="Tính $E(X)$, $V(X)$ và $\sigma(X)$"}
- $E(X) = 0(0{,}1) + 1(0{,}4) + 2(0{,}3) + 3(0{,}2) = 0{,}4 + 0{,}6 + 0{,}6 = 1{,}6$.
- $V(X) = 0^2(0{,}1) + 1^2(0{,}4) + 2^2(0{,}3) + 3^2(0{,}2) - 1{,}6^2 = 3{,}4 - 2{,}56 = 0{,}84$.
- $\sigma(X) = \sqrt{0{,}84} \approx 0{,}92$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một xạ thủ bắn độc lập $10$ viên đạn vào bia với xác suất trúng mỗi viên là $0{,}8$. Gọi $X$ là số viên trúng bia. Tính xác suất xạ thủ bắn trúng đúng $8$ viên (làm tròn đến hàng phần trăm). Biết mỗi viên trúng được thưởng $50$ nghìn đồng, mỗi viên trượt bị trừ $10$ nghìn đồng, tính số tiền thưởng kỳ vọng của xạ thủ.

:::step-walkthrough
::step{number="1" title="Tính xác suất theo phân bố nhị thức $B(10; 0{,}8)$"}
$$P(X = 8) = C_{10}^8 (0{,}8)^8 (0{,}2)^2 = 45 \cdot 0{,}8^8 \cdot 0{,}04 \approx 0{,}30.$$
::
::step{number="2" title="Dùng tính tuyến tính của kỳ vọng cho tiền thưởng"}
Số viên trượt là $10 - X$, nên tiền thưởng (nghìn đồng) là $Y = 50X - 10(10 - X) = 60X - 100$.
Với $E(X) = np = 10 \times 0{,}8 = 8$ viên, ta có:
$$E(Y) = 60E(X) - 100 = 60(8) - 100 = 380\text{ nghìn đồng}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một dây chuyền sản xuất bóng đèn có tỷ lệ bóng lỗi là $5\%$. Người ta kiểm tra độc lập từng bóng một.
a) Cần kiểm tra ít nhất bao nhiêu bóng để xác suất phát hiện được ít nhất $1$ bóng lỗi lớn hơn $90\%$?
b) Nếu kiểm tra đúng $25$ bóng, số bóng lỗi $k$ nào có xác suất xuất hiện lớn nhất?

:::method-compare
::method-tab{title="Góc nhìn 1: Giải bất phương trình logarit và tỷ số $P(X=k)$"}
a) Xác suất cả $n$ bóng đều đạt chuẩn (không có bóng lỗi nào) là $(1 - 0{,}05)^n = 0{,}95^n$.
Xác suất phát hiện ít nhất $1$ bóng lỗi lớn hơn $90\%$ khi:
$$1 - 0{,}95^n > 0{,}90 \Leftrightarrow 0{,}95^n < 0{,}10 \Leftrightarrow n > \log_{0{,}95}(0{,}10) \approx 44{,}89.$$
Vì $n$ nguyên, cần kiểm tra ít nhất $45$ bóng (không làm tròn xuống $44$).
b) Với $X \sim B(25; 0{,}05)$, số $k$ có xác suất lớn nhất thỏa mãn đồng thời $P(X = k) \ge P(X = k - 1)$ và $P(X = k) \ge P(X = k + 1)$, rút gọn thành điều kiện chuẩn:
$$(n + 1)p - 1 \le k \le (n + 1)p.$$
Thay $n = 25, p = 0{,}05$: $(26 \cdot 0{,}05) - 1 \le k \le 26 \cdot 0{,}05 \Leftrightarrow 0{,}3 \le k \le 1{,}3$.
Số nguyên duy nhất thỏa mãn là $k = 1$ bóng lỗi.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng trực tiếp bằng hàm Binomial trên Casio"}
Trên Casio fx-580VN X / fx-880BTG, vào `MENU` `7` (`Distribution`) chọn `4: Binomial PD` nhập `List` các giá trị $k = 0, 1, 2, 3$ với `N = 25`, `p = 0.05`:
- $P(X = 0) \approx 0{,}2774$
- $P(X = 1) \approx 0{,}3650$ (lớn nhất!)
- $P(X = 2) \approx 0{,}2305$
Còn với câu a), dùng `Binomial PD` với $k = 0$ hoặc thử trực tiếp $1 - 0{,}95^{44} \approx 0{,}8953 < 0{,}90$ và $1 - 0{,}95^{45} \approx 0{,}9006 > 0{,}90$, xác nhận chắc chắn $n_{\min} = 45$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Toán học trong tài chính (Gửi góp, Lạm phát, Trả góp)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học thuộc lòng 6 công thức tài chính một cách rời rạc. Hãy vẽ một trục thời gian nằm ngang đánh dấu các mốc $0, 1, 2, \dots, n$:
- Mỗi khoản tiền đi qua $k$ kỳ lãi sẽ tự nhân với $(1 + r)^k$.
- **Gửi tiết kiệm đều $m$ mỗi kỳ:**
  - Nếu gửi vào **đầu kỳ** và rút ở **cuối kỳ thứ $n$**: khoản cuối cùng vẫn kịp hưởng $1$ kỳ lãi nên có nhân tử $(1 + r)$ bên ngoài: $S_n = \frac{m(1 + r)}{r}\left[(1 + r)^n - 1\right]$.
  - Nếu gửi vào **cuối kỳ** (hoặc rút ngay sau khi vừa nộp khoản thứ $n$): khoản cuối chưa kịp sinh lãi nên không có $(1 + r)$: $S_n = \frac{m}{r}\left[(1 + r)^n - 1\right]$.
- **Vay trả góp $A$ đồng với số tiền trả cố định $m$ cuối mỗi kỳ:** giá trị hiện tại của toàn bộ $n$ khoản trả $m$ quy về thời điểm vay phải bằng đúng số tiền vay $A$, dẫn tới công thức niên kim $m = \frac{A r(1 + r)^n}{(1 + r)^n - 1}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một người gửi tiết kiệm $100$ triệu đồng với lãi suất danh nghĩa $8\%$/năm, ghép lãi theo quý. Hỏi sau $3$ năm người đó nhận được tổng cộng bao nhiêu triệu đồng (làm tròn đến hàng phần trăm)? Ngoài ra, nếu một khoản gửi có lãi suất năm $8\%$ và lạm phát năm là $4\%$, hãy tính lãi suất thực tế theo công thức Fisher.

:::step-walkthrough
::step{number="1" title="Đồng bộ lãi suất $r$ và số kỳ $n$ theo quý"}
Một năm có $4$ quý, nên lãi suất mỗi quý là $r = \frac{8\%}{4} = 2\% = 0{,}02$.
Số kỳ ghép lãi trong $3$ năm là $n = 3 \times 4 = 12$ quý.
Tổng số tiền sau $3$ năm: $S = 100(1 + 0{,}02)^{12} \approx 126{,}82$ triệu đồng.
::
::step{number="2" title="Tính lãi suất thực theo công thức Fisher"}
$$1 + r_{\text{thực}} = \frac{1 + r_{\text{danh nghĩa}}}{1 + i} = \frac{1{,}08}{1{,}04} \Rightarrow r_{\text{thực}} = \frac{1{,}08}{1{,}04} - 1 \approx 0{,}0385 = 3{,}85\%.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Vào đầu mỗi tháng, chị Lan gửi đều đặn $5$ triệu đồng vào tài khoản tiết kiệm với lãi suất $0{,}6\%$/tháng. Tính tổng số tiền chị Lan nhận được vào **cuối tháng thứ 24** (làm tròn đến hàng phần trăm triệu đồng).

:::step-walkthrough
::step{number="1" title="Kiểm tra thời điểm gửi và thời điểm rút"}
Tiền được gửi vào **đầu mỗi tháng** và rút ở **cuối tháng thứ 24**, nghĩa là cả khoản tiền gửi ở đầu tháng thứ 24 cũng được hưởng đủ $1$ tháng lãi.
::
::step{number="2" title="Áp dụng công thức gửi đều đầu kỳ"}
Với $m = 5$, $r = 0{,}006$, $n = 24$:
$$S_{24} = \frac{5(1 + 0{,}006)}{0{,}006}\left[(1 + 0{,}006)^{24} - 1\right] \approx 838{,}3333 \times 0{,}154387 \approx 129{,}43\text{ triệu đồng}.$$
::
:::

::spoiler{title="Nếu đề hỏi 'ngay sau khi gửi khoản thứ 24' thì kết quả thay đổi thế nào?"}
Ngay sau khi vừa nộp khoản thứ 24, khoản này chưa kịp sinh lãi (tức nhận $0$ tháng lãi), nên ta bỏ hệ số $(1 + 0{,}006)$ ở ngoài: $\frac{5}{0{,}006}[1{,}006^{24} - 1] \approx 128{,}66$ triệu đồng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một cặp vợ chồng vay ngân hàng $1{,}2$ tỷ đồng ($1200$ triệu đồng) mua căn hộ với lãi suất cố định $0{,}7\%$/tháng, kỳ hạn $15$ năm ($180$ tháng), trả góp một số tiền cố định $m$ vào cuối mỗi tháng.
a) Tính số tiền $m$ phải trả hằng tháng (làm tròn đến hàng phần trăm triệu đồng).
b) Sau khi trả đều đặn $60$ tháng ($5$ năm), nếu họ muốn rút ngắn thời gian để tất toán hết số nợ còn lại trong đúng $60$ tháng tiếp theo với cùng lãi suất $0{,}7\%$/tháng thì mỗi tháng mới phải trả bao nhiêu triệu đồng?

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng công thức niên kim và dư nợ sau $k$ kỳ"}
a) Áp dụng công thức trả góp cố định với $A = 1200$, $r = 0{,}007$, $n = 180$:
$$m = \frac{1200 \times 0{,}007 \times 1{,}007^{180}}{1{,}007^{180} - 1} \approx \frac{8{,}4 \times 3{,}51003}{2{,}51003} \approx 11{,}75\text{ triệu đồng/tháng}.$$
b) Dư nợ còn lại sau $60$ tháng là:
$$A_{60} = 1200(1{,}007)^{60} - 11{,}75 \cdot \frac{1{,}007^{60} - 1}{0{,}007} \approx 1823{,}68 - 872{,}40 = 951{,}28\text{ triệu đồng}.$$
Dùng chính công thức niên kim cho khoản vay mới $951{,}28$ triệu trong $60$ tháng:
$$m_{\text{mới}} = \frac{951{,}28 \times 0{,}007 \times 1{,}007^{60}}{1{,}007^{60} - 1} \approx 19{,}47\text{ triệu đồng/tháng}.$$
::
::method-tab{title="Góc nhìn 2: Chiết khấu dòng tiền tương lai về mốc tháng 60"}
Bản chất của dư nợ tại bất kỳ tháng thứ $60$ nào chính là **giá trị hiện tại của $120$ kỳ trả góp còn lại** (từ tháng 61 đến 180):
$$A_{60} = m \cdot \frac{1 - (1 + r)^{-120}}{r} = 11{,}75 \cdot \frac{1 - 1{,}007^{-120}}{0{,}007} \approx 951{,}28\text{ triệu đồng}.$$
Rồi chia đều giá trị hiện tại đó cho $60$ kỳ mới:
$$m_{\text{mới}} = A_{60} \cdot \frac{r}{1 - (1 + r)^{-60}} \approx 951{,}28 \cdot \frac{0{,}007}{1 - 1{,}007^{-60}} \approx 19{,}47\text{ triệu đồng/tháng}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Quy hoạch tuyến tính liên tục và nghiệm nguyên" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi các ràng buộc sản xuất tạo thành một miền đa giác lồi bị chặn, hình ảnh đường mức $ax + by = k$ trượt song song từ dưới lên giải thích ngay định lý nền tảng: khi đường thẳng tiến ra biên xa nhất của đa giác, điểm chạm cuối cùng bắt buộc phải là **một trong các đỉnh góc của đa giác** (nếu không chạm đỉnh, ta vẫn có thể trượt thêm một chút nữa để $k$ lớn hơn).

Tuy nhiên, trong thực tế sản xuất bàn ghế hay phân bổ máy móc, $x$ và $y$ thường phải là **số nguyên không âm**. Nếu đỉnh tối ưu rơi vào số thập phân như $(5{,}8; 6{,}8)$, em tuyệt đối không được làm tròn cơ học kiểu $5{,}8 \to 6$ hay $6{,}8 \to 7$ kẻo vượt quá ràng buộc hoặc mất điểm tối ưu thật, mà phải rà lại các điểm lưới nguyên lân cận nằm trong miền nghiệm.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm giá trị lớn nhất của biểu thức $F(x, y) = 4x + 3y$ với $(x; y)$ thỏa mãn hệ bất phương trình $\begin{cases} x + y \le 6 \\ 2x + y \le 8 \\ x \ge 0,\ y \ge 0 \end{cases}$.

:::step-walkthrough
::step{number="1" title="Tìm tọa độ các đỉnh của tứ giác miền nghiệm"}
Miền nghiệm là tứ giác $OABC$ với:
- $O(0; 0)$, $A(0; 6)$ (cắt $Oy$), $C(4; 0)$ (cắt $Ox$).
- $B$ là giao điểm của $x + y = 6$ và $2x + y = 8$, giải ra $x = 2, y = 4$, tức $B(2; 4)$.
::
::step{number="2" title="Tính giá trị $F(x, y)$ tại bốn đỉnh"}
$F(0; 0) = 0$; $F(0; 6) = 18$; $F(4; 0) = 16$; $F(2; 4) = 4(2) + 3(4) = 20$.
Vậy $F_{\max} = 20$ đạt tại $(2; 4)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trang trại cần trộn hai loại thức ăn A và B. Mỗi kg loại A chứa $2$ đơn vị đạm, $3$ đơn vị chất xơ và có giá $20$ nghìn đồng; mỗi kg loại B chứa $4$ đơn vị đạm, $1$ đơn vị chất xơ và có giá $25$ nghìn đồng. Mỗi ngày đàn vật nuôi cần tối thiểu $16$ đơn vị đạm và $9$ đơn vị chất xơ. Hỏi cần mua bao nhiêu kg mỗi loại để chi phí thấp nhất?

:::step-walkthrough
::step{number="1" title="Thiết lập hệ ràng buộc và nhận diện miền không bị chặn"}
Gọi $x, y \ge 0$ là số kg loại A và B. Ta cần tìm GTNN của $C(x, y) = 20x + 25y$ thỏa:
$$\begin{cases} 2x + 4y \ge 16 \Leftrightarrow x + 2y \ge 8 \\ 3x + y \ge 9 \\ x \ge 0,\ y \ge 0 \end{cases}$$
Miền nghiệm nằm phía trên các đường biên (không bị chặn về phía trên bên phải), có 3 đỉnh góc ở biên dưới là $A(0; 9)$, $C(8; 0)$ và giao điểm $B(2; 3)$ của $x + 2y = 8$ với $3x + y = 9$.
::
::step{number="2" title="Kiểm tra chiều đường mức và so sánh tại các đỉnh"}
Vì hai hệ số của $C = 20x + 25y$ đều dương, khi đẩy đường thẳng $20x + 25y = k$ từ $0$ đi lên thì $k$ tăng dần, nên $C$ đạt GTNN tại đỉnh chạm đầu tiên.
Tính tại ba đỉnh: $C(0; 9) = 225$; $C(8; 0) = 160$; $C(2; 3) = 20(2) + 25(3) = 115$.
Vậy mua $2\text{ kg}$ loại A và $3\text{ kg}$ loại B cho chi phí thấp nhất là $115$ nghìn đồng.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một xưởng mộc sản xuất bàn ($x$ chiếc) và ghế ($y$ chiếc) mỗi tuần. Để làm $1$ chiếc bàn cần $3$ giờ thợ và $4\text{ kg}$ gỗ; làm $1$ chiếc ghế cần $2$ giờ thợ và $1\text{ kg}$ gỗ. Xưởng có tối đa $31$ giờ thợ và $30\text{ kg}$ gỗ mỗi tuần. Lợi nhuận bán mỗi chiếc bàn là $500$ nghìn đồng và mỗi chiếc ghế là $300$ nghìn đồng. Hỏi xưởng nên sản xuất bao nhiêu bàn và ghế (số nguyên không âm) để tổng lợi nhuận lớn nhất và lợi nhuận tối đa là bao nhiêu nghìn đồng?

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm đỉnh liên tục rồi quét lưới nguyên lân cận"}
Hệ ràng buộc cho $x, y \in \mathbb{N}$ và hàm lợi nhuận $F(x, y) = 500x + 300y$:
$$\begin{cases} 3x + 2y \le 31 \\ 4x + y \le 30 \\ x \ge 0,\ y \ge 0 \end{cases}$$
Bốn đỉnh miền nghiệm liên tục là $O(0; 0) \to F = 0$; $A(0; 15{,}5) \to F = 4650$; $C(7{,}5; 0) \to F = 3750$; và giao điểm $B$ của $3x + 2y = 31$ với $4x + y = 30$ là $B(5{,}8; 6{,}8) \to F = 4940$.
Với $x, y \in \mathbb{N}$, với mỗi giá trị nguyên $x \in [0; 7]$, số ghế nguyên lớn nhất được phép làm là $y_{\max}(x) = \min\left(\left\lfloor\frac{31 - 3x}{2}\right\rfloor,\ 30 - 4x\right)$. Quét quanh $x = 5{,}8$:
- $x = 4 \Rightarrow y_{\max} = \min(9, 14) = 9 \Rightarrow F(4; 9) = 4700$.
- $x = 5 \Rightarrow y_{\max} = \min(8, 10) = 8 \Rightarrow F(5; 8) = 500(5) + 300(8) = 4900$.
- $x = 6 \Rightarrow y_{\max} = \min(6, 6) = 6 \Rightarrow F(6; 6) = 4800$.
- $x = 7 \Rightarrow y_{\max} = \min(5, 2) = 2 \Rightarrow F(7; 2) = 4100$.

Vì $F = 100(5x + 3y) \le 4940$ là bội của $100$, mức $4900$ đạt tại $(5; 8)$ chắc chắn là tối đa!
::
::method-tab{title="Góc nhìn 2: Trượt đường mức $5x + 3y = k$ tìm nghiệm nguyên"}
Từ cận trên liên tục $F = 4940$, chia cho $100$ suy ra $5x + 3y \le 49$.
Thử trực tiếp đường mức cao nhất $k = 49$, giải phương trình nguyên $5x + 3y = 49$: thử $x = 5 \Rightarrow 3y = 24 \Rightarrow y = 8$.
Kiểm tra hai ràng buộc: $3(5) + 2(8) = 31 \le 31$ (thỏa mãn!) và $4(5) + 8 = 28 \le 30$ (thỏa mãn!).
Vậy chốt ngay đáp án tối đa $4900$ nghìn đồng tại $5$ bàn, $8$ ghế mà không cần duyệt nhiều điểm!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Cả ba chuyên đề đều có những cái vướng rất đời thường về đơn vị, làm tròn và điều kiện nguyên. Em rà nhanh bốn điểm sau khi làm bài.

::trap-alert{title="Vướng 1: Làm tròn sai chiều trong bài toán tìm số phép thử $n$ hoặc số tháng trả nợ"}
Khi giải ra số lần thử $n > 44{,}89$ (phân bố nhị thức) hay số tháng trả hết nợ $n = 35{,}2$ tháng, rất nhiều bạn quen tay làm tròn xuống thành `35` hoặc làm tròn thông thường. Thực chất sau 35 tháng vẫn còn một khoản nợ lẻ chưa trả hết nên bắt buộc phải bước sang tháng thứ **36** mới tất toán xong; tương tự phải thử **45** lần mới vượt ngưỡng $90\%$.
::

::trap-alert{title="Vướng 2: Quên đổi đồng bộ lãi suất theo tháng/quý và nhầm công thức lạm phát"}
Nếu đề cho "lãi suất $9\%$/năm, trả góp hằng tháng", em phải chia $9\%$ cho $12$ thành $0{,}75\%$/tháng trước khi nhập công thức, đồng thời đổi $5$ năm thành $60$ tháng. Với lạm phát, không được lấy phép trừ $r - i$ mà phải dùng tỷ số Fisher $\frac{1 + r}{1 + i} - 1$ để tránh lệch chữ số thập phân ở Phần III.
::

::trap-alert{title="Vướng 3: Nhầm phân bố nhị thức $B(n, p)$ với bài toán rút không hoàn lại"}
Rút đồng thời 5 bi từ hộp có 10 bi (4 đỏ, 6 xanh) thì số bi đỏ **không** tuân theo phân bố nhị thức $B(5; 0{,}4)$ vì xác suất bị thay đổi sau mỗi viên rút ra. Chỉ khi rút **có hoàn lại** hoặc chọn từ quần thể rất lớn mới dùng được $B(n, p)$.
::

::trap-alert{title="Vướng 4: Làm tròn cơ học đỉnh thập phân $(5{,}8; 6{,}8)$ trong Quy hoạch tuyến tính nguyên"}
Đỉnh $(5{,}8; 6{,}8)$ nếu làm tròn gần nhất thành $(6; 7)$ sẽ vi phạm ràng buộc $3(6) + 2(7) = 32 > 31$, còn nếu làm tròn xuống thành $(5; 6)$ thì lợi nhuận tụt còn $4300$, kém xa phương án hợp lệ $(5; 8)$ cho tới $4900$. Luôn giữ một biến nguyên $x$ cố định rồi tìm $y_{\max}$ nguyên từ tất cả các bất phương trình.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 7:

### Khối Markdown và tương tác cần hỗ trợ

- **Tổ chức giao diện 3 module độc lập có liên kết chéo:** Biểu đồ thanh $P(X = k)$ cho Module 1; trục thời gian dòng tiền (Cash-Flow Timeline) giúp thấy mọi công thức tài chính đều là tổng cấp số nhân ở Module 2; đồ thị đa giác lồi kèm lưới điểm nguyên ở Module 3; và hộp cảnh báo thứ tự CĐ2/CĐ3 khác nhau giữa KNTT với CTST/CD.
- **Đã có sẵn:** `ComarkMarkdownRenderer.tsx` (bảng phân bố xác suất, lịch trả nợ, callout) và `StemMarkdownRenderer.tsx` (`\sum`, `\begin{cases}`, `\frac`, `\sqrt`, `\log`, $C_n^k$).
- **Khối mới đề xuất (`math-2d` v2 với `inequalities`, `feasiblePolygon`, `integerLattice`, `objectiveLine`; `cashflow-timeline`; `stats-chart` chế độ `discrete_binomial`; `FinanceAndLpSandboxLab`):**

````markdown
```math-2d
{
  "xDomain": [-1, 10],
  "yDomain": [-1, 17],
  "inequalities": [
    { "id": "c1", "expr": "3*x + 2*y <= 31", "labelLatex": "3x + 2y = 31" },
    { "id": "c2", "expr": "4*x + y <= 30", "labelLatex": "4x + y = 30" },
    { "id": "c3", "expr": "x >= 0" },
    { "id": "c4", "expr": "y >= 0" }
  ],
  "feasiblePolygon": {
    "vertices": [[0, 0], [0, 15.5], [5.8, 6.8], [7.5, 0]],
    "highlightVertex": [5.8, 6.8],
    "showIntegerLattice": true,
    "highlightIntegerOptimal": [5, 8]
  },
  "objectiveLine": {
    "a": 500,
    "b": 300,
    "initialK": 4900,
    "minK": 0,
    "maxK": 5200,
    "stepK": 100
  }
}
```
````

````markdown
```cashflow-timeline
{
  "mode": "amortization",
  "principal": 1200,
  "unit": "triệu đồng",
  "ratePerPeriod": 0.007,
  "periods": 180,
  "periodLabel": "tháng",
  "paymentTiming": "end_of_period",
  "monthlyPayment": 11.75,
  "milestones": [0, 1, 2, 60, 120, 180]
}
```
````

````markdown
```stats-chart
{
  "chartType": "discrete_binomial",
  "n": 12,
  "p": 0.35,
  "highlightRange": [5, 12],
  "showExpectation": true,
  "showStdDev": true
}
```
````

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C7-D1` (Biến ngẫu nhiên rời rạc, $E(X), V(X)$, Phân bố nhị thức) | 12 bài (3 NB, 4 TH, 3 VD, 2 VDC) | NB đến VDC | Phần I, Phần II, Phần III |
| `M12-C7-D2` (Lãi kép, lạm phát, gửi góp, vay trả góp, NPV) | 12 bài (2 NB, 4 TH, 4 VD, 2 VDC) | NB đến VDC | Phần II, Phần III, ĐGNL |
| `M12-C7-D3` (Quy hoạch tuyến tính liên tục và nghiệm nguyên) | 10 bài (2 TH, 5 VD, 3 VDC) | TH đến VDC | Phần II, Phần III, ĐGNL |

- **THPT từ 2025, HSA, V-ACT và TSA:** Các bài toán lãi kép trả góp, tối ưu lợi nhuận sản xuất và phép thử Bernoulli lặp xuất hiện thường xuyên dưới dạng bài toán tích hợp liên lớp trong Phần II, Phần III và các kỳ thi ĐGNL/ĐGTD.

### Điểm mù kỹ thuật cần lưu ý

1. **Gắn nhãn liên kết với đề thi thật:** Khắc phục tâm lý bỏ qua sách Chuyên đề bằng cách nối thẳng từng module tới các câu hỏi thực tế Phần III THPT 2025, HSA, V-ACT và TSA.
2. **Dạy dựng dòng tiền trên trục thời gian thay vì học vẹt công thức:** Giúp học sinh tự xử lý biến thể hợp đồng (ân hạn gốc 6 tháng đầu, tăng tiền gửi 10% mỗi năm).
3. **Khai thác chế độ `Distribution` (`MENU 7`) trên Casio fx-580VN X / fx-880BTG:** Tính nhanh `Binomial PD` và `Binomial CD` trong 5 giây.
4. **Tránh trùng lặp với Quy hoạch tuyến tính lớp 10:** Chương 7 tập trung vào đa ràng buộc thực tế, miền nghiệm không bị chặn và bài toán nghiệm nguyên gần đỉnh thập phân.
5. **Hiển thị bảng lịch trả nợ trên mobile 375px:** Rút gọn hiển thị các kỳ `1, 2, 3, ..., k, ..., n` kèm ô nhảy nhanh tới kỳ bất kỳ.
