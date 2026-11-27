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

# Chương 7. Chuyên đề học tập Toán 12

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Trong chương trình GDPT 2018, ngoài 6 chương cốt lõi, học sinh theo định hướng Khoa học tự nhiên và Kinh tế kỹ thuật học thêm 35 tiết gồm **3 chuyên đề ứng dụng trực tiếp ngoài đời sống**:

1. **Biến ngẫu nhiên rời rạc và phân bố nhị thức (Chuyên đề 1).** Thay vì chỉ tính xác suất của từng biến cố lẻ, ta gán cho mỗi kết quả ngẫu nhiên một con số (ví dụ số tiền lời lỗ khi chơi trò chơi, hay số sản phẩm lỗi trong lô 20 sản phẩm). **Kỳ vọng $E(X)$** cho biết mức lãi trung bình nếu bạn lặp lại trò chơi đó hàng nghìn lần; **phương sai $V(X)$** đo độ trồi sụt rủi ro của số tiền đó. Khi bạn lặp lại đúng một phép thử hai kết cục (thành công xác suất $p$, thất bại xác suất $1 - p$) độc lập $n$ lần, số lần thành công tuân theo **phân bố nhị thức $B(n, p)$** với trung bình cực gọn $E(X) = np$ và phương sai $V(X) = np(1 - p)$.
2. **Toán học trong tài chính (Chuyên đề 2 hoặc 3 tùy bộ sách).** Tiền có **giá trị theo thời gian**: $100$ triệu đồng hôm nay đáng giá hơn $100$ triệu đồng sau 5 năm vì bạn có thể đem gửi sinh lãi và lạm phát làm giảm sức mua. Toàn bộ bài toán gửi góp tiết kiệm, vay mua nhà trả góp dư nợ giảm dần, hay so sánh dự án đầu tư đều xoay quanh một nguyên tắc duy nhất là **quy tất cả dòng tiền ở các mốc thời gian khác nhau về cùng một thời điểm** bằng hệ số $(1 + r)^k$.
3. **Quy hoạch tuyến tính (Chuyên đề 3 hoặc 2 tùy bộ sách).** Một xưởng sản xuất có nguồn lực hữu hạn (giờ máy, nguyên liệu, nhân công) và muốn chọn số lượng sản phẩm $x, y$ để lợi nhuận $F(x, y) = ax + by$ cao nhất hoặc chi phí thấp nhất. Các ràng buộc tạo thành một **miền đa giác lồi** trên mặt phẳng. Định lý nền tảng của quy hoạch tuyến tính khẳng định điểm tối ưu chắc chắn nằm ngay tại **một trong các đỉnh góc của đa giác** (nếu miền nghiệm bị chặn), nên bạn không cần thử vô hạn phương án bên trong.

### Câu chuyện mở đầu thực tế

Một cặp vợ chồng trẻ vay ngân hàng $1{,}2$ tỷ đồng mua căn hộ với lãi suất cố định $0{,}7\%$/tháng, kỳ hạn $15$ năm ($180$ tháng) theo hình thức trả góp một số tiền cố định $m$ vào cuối mỗi tháng. Ngân hàng báo mức trả $11{,}75$ triệu đồng mỗi tháng. Làm thế nào tự kiểm chứng con số này đúng hay bị tính sai, và nếu họ muốn trả sớm hơn trong $10$ năm thì mỗi tháng phải tăng thêm bao nhiêu tiền? Công thức trả góp $m = \frac{A r(1+r)^n}{(1+r)^n - 1}$ trả lời chính xác đến từng nghìn đồng chỉ trong 20 giây.

### Mục tiêu năng lực học sinh cần đạt

1. Lập được bảng phân bố xác suất của biến ngẫu nhiên rời rạc $X$, tính chính xác $E(X)$, $V(X)$, $\sigma(X)$, nhận diện mô hình phép thử Bernoulli và áp dụng đúng phân bố nhị thức $B(n, p)$.
2. Thiết lập và giải thành thạo các mô hình tài chính cá nhân gồm lãi đơn, lãi kép định kỳ và liên tục, lãi suất thực sau lạm phát, gửi tiết kiệm góp đều (đầu kỳ và cuối kỳ), vay trả góp cố định (niên kim), và đánh giá rủi ro đầu tư qua kỳ vọng cùng độ lệch chuẩn.
3. Mô hình hóa trọn vẹn bài toán tối ưu sản xuất, dinh dưỡng, vận tải thành hệ bất phương trình bậc nhất hai ẩn, vẽ miền đa giác nghiệm, tính tọa độ các đỉnh, xác định giá trị tối ưu và xử lý được trường hợp nghiệm nguyên gần đỉnh.

### So sánh ba bộ sách giáo khoa GDPT 2018

Lưu ý quan trọng khi xây dựng lộ trình chọn SGK trên Ahademy: **thứ tự Chuyên đề 2 và Chuyên đề 3 của bộ Kết nối tri thức bị đảo ngược so với Chân trời sáng tạo và Cánh diều**.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Thứ tự 3 chuyên đề | CĐ1 Biến ngẫu nhiên rời rạc; **CĐ2 Quy hoạch tuyến tính**; **CĐ3 Tài chính**. | CĐ1 Biến ngẫu nhiên rời rạc; **CĐ2 Tài chính**; **CĐ3 Quy hoạch tuyến tính**. | CĐ1 Biến ngẫu nhiên rời rạc; **CĐ2 Tài chính**; **CĐ3 Quy hoạch tuyến tính**. |
| Chuyên đề Biến ngẫu nhiên | Dẫn từ trò chơi rút thăm và kiểm định sản phẩm, ký hiệu $E(X), V(X), \sigma(X)$. | Nhấn mạnh ứng dụng trong bảo hiểm nhân thọ và đánh giá rủi ro kinh doanh. | Đưa thêm bài tập tìm giá trị có xác suất lớn nhất (mode) của phân bố nhị thức. |
| Chuyên đề Tài chính | Trình bày kỹ lạm phát, lãi suất thực, kế hoạch tiết kiệm dài hạn, thẻ tín dụng và vay mua nhà. | Tập trung công thức dòng tiền đều (gửi góp, trả góp) và tính toán lãi kép bằng bảng tính. | Nhấn mạnh phân biệt vay trả góp niên kim cố định với vay gốc đều dư nợ giảm dần. |
| Chuyên đề Quy hoạch tuyến tính | Giới thiệu bài toán tối ưu kinh tế, bài toán vận tải đơn giản và xử lý miền không bị chặn. | Nhấn mạnh phương pháp đường mức (tịnh tiến đường thẳng $ax + by = k$) và kiểm tra biên. | Tập trung bài toán chế biến thực phẩm, lập kế hoạch sản xuất 2 đến 3 ràng buộc chặt. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Biến ngẫu nhiên rời rạc và phân bố nhị thức (Chuyên đề 1)

- **Dạng 1.1. Lập bảng phân bố xác suất và tính $E(X), V(X), \sigma(X)$** (Mức độ NB và TH). Dấu hiệu nhận biết là cho bảng phân bố có một ô khuyết $p_k$ (dùng tổng $\sum p_i = 1$ để tìm) hoặc yêu cầu lập bảng từ bài toán rút bi, gieo xúc xắc, lấy sản phẩm không hoàn lại.
- **Dạng 1.2. Bài toán kỳ vọng lợi nhuận, phí bảo hiểm công bằng và quyết định trò chơi** (Mức độ TH và VD). Dấu hiệu nhận biết là tính mức phí bảo hiểm tối thiểu $M$ để công ty có lãi kỳ vọng dương, hoặc chọn phương án kinh doanh có $E(X)$ cao và $\sigma(X)$ thấp.
- **Dạng 1.3. Nhận diện và tính toán phân bố nhị thức $X \sim B(n, p)$** (Mức độ NB, TH và VD).
  - Tính $P(X = k) = C_n^k p^k (1 - p)^{n-k}$, xác suất ít nhất $1$ lần thành công $1 - (1 - p)^n$, kỳ vọng $E(X) = np$, độ lệch chuẩn $\sigma(X) = \sqrt{np(1 - p)}$.
  - Tìm số lần thử tối thiểu $n$ để xác suất thành công ít nhất một lần vượt ngưỡng cho trước (dùng logarit $1 - (1 - p)^n \ge \alpha$).
  - Tìm giá trị $k$ có xác suất lớn nhất (số có khả năng xảy ra cao nhất): giải bất phương trình $P(X = k) \ge P(X = k - 1)$ và $P(X = k) \ge P(X = k + 1)$, dẫn đến $(n + 1)p - 1 \le k \le (n + 1)p$.
- **Dạng 1.4. Biến đổi tuyến tính $Y = aX + b$ của biến ngẫu nhiên rời rạc** (Mức độ VD). Dùng $E(aX + b) = aE(X) + b$ và $V(aX + b) = a^2 V(X)$ để tính nhanh doanh thu hoặc tiền thưởng phụ thuộc vào số sản phẩm bán được $X$.

### Dạng 2. Toán học trong tài chính (Chuyên đề Tài chính)

- **Dạng 2.1. Lãi đơn, lãi kép theo kỳ (năm, quý, tháng) và lãi kép liên tục** (Mức độ NB và TH). Chú ý đổi đồng bộ lãi suất $r$ theo đúng kỳ ghép lãi (lãi suất năm $8\%$ ghép lãi theo quý thì mỗi quý là $r = 2\%$ với $4t$ kỳ).
- **Dạng 2.2. Lãi suất thực tế có tính lạm phát và thuế/phí** (Mức độ TH và VD). Công thức Fisher chính xác:
  $$1 + r_{\text{thực}} = \frac{1 + r_{\text{danh nghĩa}}}{1 + i}$$
  (lưu ý bẫy hay dùng nhầm công thức xấp xỉ $r_{\text{thực}} \approx r - i$ làm lệch chữ số thập phân ở Phần III).
- **Dạng 2.3. Gửi tiết kiệm định kỳ (góp đều hằng tháng/năm)** (Mức độ TH và VD). Phân biệt rạch ròi hai thời điểm nộp tiền:
  - Gửi $m$ vào **đầu** mỗi kỳ (tiền gửi kỳ cuối vẫn hưởng 1 kỳ lãi): $S_n = \frac{m(1+r)}{r}\left[(1+r)^n - 1\right]$.
  - Gửi $m$ vào **cuối** mỗi kỳ (tiền gửi kỳ cuối không hưởng lãi): $S_n = \frac{m}{r}\left[(1+r)^n - 1\right]$.
- **Dạng 2.4. Vay trả góp ngân hàng và lập lịch dư nợ** (Mức độ VD và VDC).
  - Trả góp số tiền cố định $m$ cuối mỗi kỳ: dư nợ sau kỳ $n$ bằng $A_n = A(1+r)^n - m\frac{(1+r)^n - 1}{r}$. Cho $A_n = 0$ suy ra $m = \frac{A r(1+r)^n}{(1+r)^n - 1}$, hoặc tìm số kỳ trả hết nợ $n = \log_{1+r}\left(\frac{m}{m - Ar}\right)$ (điều kiện bắt buộc $m > Ar$ để nợ không phình vô hạn!).
  - Bài toán lãi suất thay đổi giữa chừng (ưu đãi 12 tháng đầu $r_1$, các tháng sau thả nổi $r_2$) hoặc trả trước một khoản gốc lớn vào tháng thứ $k$: tách thành 2 chặng bằng công thức dư nợ còn lại $A_k$.
- **Dạng 2.5. So sánh phương án đầu tư theo NPV và cân bằng Lợi nhuận kỳ vọng với Rủi ro** (Mức độ VD). Quy dòng tiền các năm về hiện tại $PV = \sum_{t=1}^n \frac{CF_t}{(1+r)^t}$ để đánh giá phương án có lời hay không.

### Dạng 3. Quy hoạch tuyến tính (Chuyên đề Quy hoạch tuyến tính)

- **Dạng 3.1. Tìm GTLN và GTNN của hàm mục tiêu $F(x, y) = ax + by$ trên miền đa giác nghiệm cho sẵn hệ bất phương trình** (Mức độ NB và TH).
- **Dạng 3.2. Mô hình hóa bài toán sản xuất, pha chế dinh dưỡng, phân bổ tài nguyên** (Mức độ TH và VD). Chuyển toàn bộ bảng định mức thành hệ ràng buộc (nhớ điều kiện $x \ge 0, y \ge 0$ và ràng buộc tỉ lệ như $x \le 2y$), tìm tất cả giao điểm tạo thành đỉnh miền nghiệm rồi so sánh $F(x_i, y_i)$.
- **Dạng 3.3. Quy hoạch tuyến tính với miền nghiệm không bị chặn** (Mức độ VD). Thường gặp trong bài toán tìm chi phí tối thiểu (dạng $\ge$ cho hàm lượng dinh dưỡng). Phải kiểm tra dấu hệ số $a, b$ của hàm mục tiêu $F = ax + by$ bằng phương pháp dịch chuyển đường mức để chắc chắn tồn tại GTNN (không có GTLN) tại đỉnh biên.
- **Dạng 3.4. Quy hoạch tuyến tính yêu cầu nghiệm nguyên (Integer LP)** (Mức độ VD và VDC). Dấu hiệu nhận biết là đỉnh tối ưu của miền nghiệm liên tục có tọa độ không nguyên (ví dụ $(4{,}4; 3{,}2)$) trong khi đề bài yêu cầu số lượng máy móc, sản phẩm nguyên. Không được làm tròn cơ học mà phải quét các điểm lưới nguyên $(x, y) \in \mathbb{Z}^2$ nằm trong miền nghiệm lân cận đỉnh tối ưu và thỏa mãn toàn bộ hệ bất phương trình!

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu mức VD và VDC (Quy hoạch tuyến tính có điều kiện nghiệm nguyên kết hợp tài chính)

**Đề bài.** Một xưởng mộc sản xuất hai loại sản phẩm là bàn ($x$ chiếc) và ghế ($y$ chiếc) mỗi tuần. Để làm $1$ chiếc bàn cần $3\text{ giờ}$ thợ và $4\text{ kg}$ gỗ; để làm $1$ chiếc ghế cần $2\text{ giờ}$ thợ và $1\text{ kg}$ gỗ. Xưởng có tối đa $31\text{ giờ}$ thợ và $30\text{ kg}$ gỗ mỗi tuần. Lợi nhuận bán mỗi chiếc bàn là $500$ nghìn đồng và mỗi chiếc ghế là $300$ nghìn đồng. Hỏi xưởng nên sản xuất bao nhiêu chiếc bàn và bao nhiêu chiếc ghế mỗi tuần (số nguyên không âm) để tổng lợi nhuận lớn nhất, và lợi nhuận tối đa đó là bao nhiêu nghìn đồng?

### Cách 1. Phương pháp chuẩn tự luận (Miền đa giác nghiệm liên tục rồi quét lưới nguyên lân cận)

1. Lập mô hình bài toán quy hoạch tuyến tính nguyên: tìm $x, y \in \mathbb{N}$ sao cho $F(x, y) = 500x + 300y$ đạt GTLN với hệ ràng buộc:
   $$\begin{cases} 3x + 2y \le 31 \\ 4x + y \le 30 \\ x \ge 0,\ y \ge 0 \end{cases}$$
2. Xác định các đỉnh của miền tứ giác nghiệm liên tục $OABC$:
   - $O(0; 0) \Rightarrow F = 0$.
   - $A(0; 15{,}5)$ (giao $x = 0$ và $3x + 2y = 31$) $\Rightarrow F = 4650$.
   - $C(7{,}5; 0)$ (giao $y = 0$ và $4x + y = 30$) $\Rightarrow F = 3750$.
   - $B$ là giao điểm của $3x + 2y = 31$ và $4x + y = 30$. Giải hệ: nhân phương trình 2 với $2$ được $8x + 2y = 60$, trừ phương trình 1 được $5x = 29 \Rightarrow x = 5{,}8$, suy ra $y = 30 - 4(5{,}8) = 6{,}8$.
   - Tại đỉnh liên tục $B(5{,}8; 6{,}8)$, cận trên lý thuyết là $F_{\text{liên tục}} = 500(5{,}8) + 300(6{,}8) = 2900 + 2040 = 4940$ nghìn đồng.
3. **Xử lý điều kiện nghiệm nguyên $x, y \in \mathbb{N}$ (bước phân loại học sinh giỏi):**
   - Vì $F(x, y) = 500x + 300y$ là bội số của $100$ và $F \le 4940$, nên $F_{\max}$ tối đa chỉ có thể là $4900$ nghìn đồng.
   - Xét giá trị nguyên $x$ quanh $5{,}8$ (từ $x = 0$ đến $x = 7$): với mỗi $x$, giá trị $y$ nguyên lớn nhất thỏa mãn hai ràng buộc là $y_{\max}(x) = \min\left(\left\lfloor \frac{31 - 3x}{2} \right\rfloor,\ 30 - 4x\right)$:
     - $x = 5 \Rightarrow y_{\max} = \min(8, 10) = 8 \Rightarrow F(5; 8) = 500(5) + 300(8) = 4900$.
     - $x = 6 \Rightarrow y_{\max} = \min(6, 6) = 6 \Rightarrow F(6; 6) = 500(6) + 300(6) = 4800$.
     - $x = 7 \Rightarrow y_{\max} = \min(5, 2) = 2 \Rightarrow F(7; 2) = 500(7) + 300(2) = 4100$.
     - $x = 4 \Rightarrow y_{\max} = \min(9, 14) = 9 \Rightarrow F(4; 9) = 500(4) + 300(9) = 4700$.
   - Kiểm tra ngay $F(5; 8) = 4900$ đạt đúng cận trên bội $100$ lớn nhất nhỏ hơn $4940$! Không thể có cặp $(x, y) \in \mathbb{N}^2$ nào vượt qua $4900$.
4. Kết luận: sản xuất $5$ chiếc bàn và $8$ chiếc ghế cho lợi nhuận lớn nhất là $4900$ nghìn đồng (tức $4{,}9$ triệu đồng).

- **Khi nào dùng.** Dùng cho mọi bài toán quy hoạch tuyến tính 2 biến, đặc biệt khi tọa độ đỉnh giao nhau là số thập phân.
- **Ưu điểm.** Chặt chẽ 100%, phát hiện ngay bẫy "làm tròn xuống $B(5{,}8; 6{,}8) \to (5; 6)$" (cặp $(5; 6)$ chỉ cho lợi nhuận $4300$, kém xa đáp án thật $4900$ tận $600$ nghìn đồng!).
- **Giới hạn dễ sai.** Quên xét điểm nguyên trên biên $x = 5, y = 8$ vì chỉ thử làm tròn gần $(6; 7)$ hoặc $(5; 7)$ (trong đó $(6; 7)$ vi phạm $3(6)+2(7) = 32 > 31$ và $4(6)+7 = 31 > 30$).

### Cách 2. Phương pháp đường mức (Iso-profit Line) trượt xuống từ đỉnh liên tục

1. Biết cận trên liên tục tại $B(5{,}8; 6{,}8)$ là $F = 4940$. Vì $F = 100(5x + 3y)$ chia hết cho $100$, ta thử trượt đường thẳng song song $5x + 3y = k$ từ $k = 49$ xuống dưới.
2. Kiểm tra trực tiếp phương trình Diophantine $5x + 3y = 49$ kết hợp $3x + 2y \le 31$ và $4x + y \le 30$:
   - Từ $5x + 3y = 49$, thử $x = 5 \Rightarrow 3y = 24 \Rightarrow y = 8$.
   - Kiểm tra hai ràng buộc: $3(5) + 2(8) = 31 \le 31$ (thỏa mãn!) và $4(5) + 8 = 28 \le 30$ (thỏa mãn!).
3. Chốt ngay đáp án $F_{\max} = 4900$ tại $(5; 8)$ mà không cần lập bảng quét hết mọi giá trị $x$ từ $0$ đến $7$!

- **Khi nào dùng.** Cực nhanh trong phòng thi trắc nghiệm khi miền nghiệm rộng (ví dụ $x \in [0; 100]$ không thể duyệt tay hết từng giá trị $x$).
- **Ưu điểm.** Chứng minh tối ưu tức thời ngay khi tìm thấy một nghiệm nguyên thỏa mãn ở mức $k = \lfloor F_{\text{liên tục}} / \gcd(a, b) \rfloor$.
- **Giới hạn dễ sai.** Nếu ở mức $k = 49$ không có nghiệm nguyên nào nằm trong miền nghiệm, phải kiên nhẫn giảm tiếp xuống $k = 48, 47, \dots$ cho tới khi gặp điểm đầu tiên hợp lệ.

### Cách 3. Kiểm chứng nhanh bằng Casio (`TABLE` quét trực tiếp hàm $y_{\max}(x)$)

1. Vì $x$ nguyên từ $0$ đến $\lfloor 30 / 4 \rfloor = 7$, ta nhập vào chế độ `TABLE` (`MENU 8`) hàm hai cột:
   - $f(X) = \frac{31 - 3X}{2}$ (giới hạn giờ thợ)
   - $g(X) = 30 - 4X$ (giới hạn gỗ)
   với `Start = 0`, `End = 7`, `Step = 1`.
2. Đọc nhanh từng dòng, lấy phần nguyên nhỏ hơn của $f(X)$ và $g(X)$ làm $y$, rồi nhẩm $500X + 300y$:
   - $X = 5$: $f = 8$, $g = 10 \Rightarrow y = 8 \Rightarrow 4900$.
   - $X = 6$: $f = 6{,}5$, $g = 6 \Rightarrow y = 6 \Rightarrow 4800$.
3. Xác nhận tuyệt đối đáp số `4900` trong 20 giây.

- **Khi nào dùng.** Tuyệt đối an toàn khi một trong hai biến $x$ hoặc $y$ có miền giá trị nguyên nhỏ (dưới 30 giá trị).
- **Ưu điểm.** Miễn nhiễm 100% với sai sót vẽ hình hoặc giải sai giao điểm đỉnh.
- **Giới hạn dễ sai.** Chú ý luôn lấy phần nguyên dưới $\lfloor \cdot \rfloor$ (làm tròn xuống), tuyệt đối không làm tròn lên $6{,}5 \to 7$ kẻo vượt định mức ràng buộc.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Đúng/Sai)

1. **Bẫy nhầm thời điểm gửi góp đầu kỳ với cuối kỳ trong Chuyên đề Tài chính.** Đề ghi "đầu mỗi tháng anh A gửi $5$ triệu đồng vào ngân hàng, hỏi ngay sau khi gửi kỳ thứ $12$ (hoặc cuối tháng thứ $12$) anh có bao nhiêu tiền?". Nếu hỏi **ngay sau khi gửi kỳ thứ 12** (tiền mới gửi chưa kịp sinh lãi) thì số tiền là $\frac{m}{r}[(1+r)^{12}-1]$; nếu hỏi **cuối tháng thứ 12** (đủ 12 tháng sinh lãi) thì phải nhân thêm $(1 + r)$ thành $\frac{m(1+r)}{r}[(1+r)^{12}-1]$. Chênh lệch đúng một kỳ lãi suất và hay bị dùng làm bẫy Phần II.
2. **Bẫy dùng công thức xấp xỉ lạm phát $r_{\text{thực}} = r - i$.** Với lãi suất gửi tiết kiệm $8\%$/năm và lạm phát $4\%$/năm, lãi suất thực chính xác là $\frac{1{,}08}{1{,}04} - 1 \approx 3{,}85\%$, không phải $4\%$.
3. **Bẫy nhầm phân bố nhị thức với rút không hoàn lại (phân bố siêu bội).** Rút đồng thời 5 bi từ hộp có 10 bi (4 đỏ, 6 xanh) thì số bi đỏ **KHÔNG** tuân theo phân bố nhị thức $B(5; 0{,}4)$ vì các lần rút không độc lập (xác suất thay đổi sau mỗi bi). Chỉ có rút **có hoàn lại** hoặc chọn từ quần thể rất lớn mới dùng $B(n, p)$.
4. **Bẫy phương sai của biến ngẫu nhiên rời rạc quên trừ $[E(X)]^2$.** Công thức đúng là $V(X) = \sum x_i^2 p_i - [E(X)]^2$, nhiều học sinh chỉ tính $\sum x_i^2 p_i$ hoặc quên bình phương $E(X)$.
5. **Bẫy làm tròn tọa độ đỉnh thập phân trong bài toán Quy hoạch tuyến tính nguyên.** Như đã chứng minh ở Phần 3, làm tròn $B(5{,}8; 6{,}8)$ thành $(6; 7)$ vi phạm ràng buộc, còn làm tròn xuống thành $(5; 6)$ cho giá trị $4300$ thấp hơn nhiều so với phương án nguyên tối ưu $(5; 8)$ cho $4900$.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy sai lệch kỳ hạn lãi suất khi vay trả góp.** Đề cho "lãi suất $9\%$/năm, trả góp hàng tháng", học sinh quên chia $9\%$ cho $12$ thành $0{,}75\%$/tháng, hoặc nhập số kỳ là $n = 5$ (năm) thay vì $n = 60$ (tháng).
2. **Bẫy điều kiện $m > A \cdot r$ trong bài toán tìm số tháng trả hết nợ.** Học sinh giải ra $n = 35{,}2$ tháng và điền `35` thay vì làm tròn lên `36` tháng (vì sau 35 tháng vẫn còn dư nợ chưa trả hết, phải sang tháng thứ 36 mới tất toán xong!).
3. **Bẫy câu hỏi "cần ít nhất bao nhiêu phép thử $n$" trong phân bố nhị thức.** Giải bất phương trình ra $n \ge 14{,}2$, bắt buộc lấy số nguyên nhỏ nhất là `15`, không được làm tròn thông thường về `14`.
4. **Bẫy điền đơn vị triệu đồng so với nghìn đồng trong bài toán tối ưu sản xuất và tài chính.** Phiếu Phần III chỉ có 4 ký tự, đề thường ghi rõ "(đơn vị: triệu đồng, làm tròn đến hàng phần mười)", học sinh không đọc kỹ đơn vị sẽ điền `4900` thay vì `4,9`.

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

Vì Chương 7 ghép 3 chuyên đề độc lập nhưng bổ trợ lẫn nhau cực chặt (từ Xác suất sang Tài chính và Tối ưu hóa), bài học trên Ahademy cần tổ chức thành 3 module độc lập có liên kết chéo:

1. **Module 1 (Biến ngẫu nhiên và Phân bố nhị thức): Bảng phân bố kèm biểu đồ cột xác suất.** Luôn vẽ biểu đồ thanh của $P(X = k)$ cho $B(n, p)$ kèm vạch dọc đánh dấu $E(X) = np$ và dải $\pm \sigma(X)$ để học sinh thấy hình dáng chuông lệch hay đối xứng tùy theo $p$.
2. **Module 2 (Toán tài chính): Sơ đồ trục thời gian dòng tiền (Cash-Flow Timeline).** Thay vì bắt học sinh học thuộc lòng 6 công thức gửi góp và trả góp rời rạc, vẽ một trục ngang các mốc $t = 0, 1, 2, \dots, n$ kèm mũi tên tiền vào (màu xanh) và tiền ra (màu đỏ). Học sinh thấy rõ mọi công thức tài chính đều chỉ là **tổng cấp số nhân** đã học ở lớp 11!
3. **Module 3 (Quy hoạch tuyến tính): Đồ thị miền đa giác lồi kèm lưới điểm nguyên.** Vẽ rõ nửa mặt phẳng gạch bỏ, tô đậm miền đa giác nghiệm, gắn nhãn tọa độ tất cả các đỉnh, và cho phép bật lớp **lưới điểm nguyên $(x, y) \in \mathbb{Z}^2$** cùng thanh trượt đường mức $ax + by = k$ chạy song song.
4. **Hộp "Cảnh báo chọn đúng bộ SGK".** Đặt ngay đầu Chương 7 để học sinh học KNTT biết Chuyên đề 2 của mình là Quy hoạch tuyến tính còn CTST và Cánh Diều là Tài chính, tránh tìm nhầm bài khi tra cứu.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer.tsx`: bảng GFM vẽ tốt bảng phân bố xác suất biến ngẫu nhiên rời rạc và bảng lịch trả nợ từng kỳ; các callout `warning` và `tip` phục vụ tốt các bẫy tài chính và nghiệm nguyên.
- `StemMarkdownRenderer.tsx`: hỗ trợ `\sum`, `\begin{cases}`, `\frac`, `\sqrt`, `\log`, chỉ số trên dưới cho tổ hợp $C_n^k$.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Nâng cấp `math-2d` v2 hỗ trợ `inequalities`, `feasiblePolygon`, `integerLattice` và `isoProfitSlider` [Ưu tiên P0, nâng cấp]

`math-2d` hiện tại chỉ vẽ hàm số $y = f(x)$, chưa thể tô miền nghiệm của hệ bất phương trình $ax + by \le c$, chưa tô đậm đa giác lồi, chưa hiện lưới điểm nguyên $(x, y) \in \mathbb{Z}^2$, và chưa có đường mức di động $ax + by = k$. Đây là khối dùng chung cho cả Chương 2 Toán 10 và Chuyên đề 3 Toán 12.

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

#### 2. Khối `cashflow-timeline` (Trục thời gian dòng tiền tài chính và Lịch trả góp) [Ưu tiên P1, xây mới]

Minh họa trục thời gian $t = 0, 1, \dots, n$, mũi tên khoản vay ban đầu $A$, các khoản gửi/trả định kỳ $m$, và biểu đồ tách tỷ lệ **tiền gốc** so với **tiền lãi** trong mỗi kỳ trả góp (giúp học sinh thấy rõ những năm đầu phần lớn tiền trả góp là trả lãi, còn những năm cuối mới là trả gốc).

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

#### 3. Khối `binomial-dist-chart` (Biểu đồ phân bố xác suất nhị thức $B(n, p)$) [Ưu tiên P1, xây mới]

Vẽ biểu đồ cột xác suất $P(X = k)$ cho $k = 0 \dots n$, đánh dấu rõ cột cao nhất (mode), đường kỳ vọng $E(X) = np$, và tô màu vùng xác suất tích lũy $P(X \ge k_0)$. (Có thể thiết kế làm một mode con của khối `stats-chart` đã đề xuất ở Chương 3 để tránh phân mảnh số lượng fence block!)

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

#### 4. Khối Interactive Lab `FinanceAndLpSandboxLab` [Ưu tiên P2, xây mới]

Gồm hai chế độ tương tác:
- Mô phỏng vay mua nhà / gửi tiết kiệm: kéo lãi suất $r$, thời hạn $n$ và công tắc "gửi đầu kỳ / cuối kỳ" để thấy sức mạnh lãi kép và tổng tiền lãi phải trả ngân hàng thay đổi ngay lập tức.
- Mô phỏng đường mức Quy hoạch tuyến tính: kéo thanh trượt lợi nhuận $k$ thấy đường thẳng $ax + by = k$ tịnh tiến đến chạm đỉnh cuối cùng của đa giác nghiệm và tự động chuyển đổi giữa nghiệm liên tục với nghiệm nguyên.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C7-D1` (Biến ngẫu nhiên rời rạc, $E(X), V(X)$, Phân bố nhị thức) | 12 bài (3 NB, 4 TH, 3 VD, 2 VDC) | NB đến VDC | Phần I, Phần II, Phần III |
| `M12-C7-D2` (Lãi kép, lạm phát, gửi góp, vay trả góp, NPV) | 12 bài (2 NB, 4 TH, 4 VD, 2 VDC) | NB đến VDC | Phần II, Phần III, ĐGNL |
| `M12-C7-D3` (Quy hoạch tuyến tính liên tục và nghiệm nguyên) | 10 bài (2 TH, 5 VD, 3 VDC) | TH đến VDC | Phần II, Phần III, ĐGNL |

### Liên kết đề thi THPT, Đại học và ĐGNL

- **Đề THPT Quốc gia (từ 2025).** Dù nằm trong sách Chuyên đề học tập tự chọn, các bài toán **lãi kép / trả góp ngân hàng** (giải bằng hàm số mũ và logarit lớp 11), **tối ưu lợi nhuận sản xuất** (giải bằng hệ bất phương trình bậc nhất hai ẩn lớp 10), và **phép thử lặp Bernoulli** (giải bằng quy tắc nhân xác suất lớp 11) xuất hiện thường xuyên trong Phần II Đúng/Sai và Phần III Trả lời ngắn như những bài toán tích hợp liên lớp!
- **ĐGNL ĐHQG Hà Nội (HSA) và ĐHQG TP.HCM (V-ACT).** Rất chuộng bài toán tài chính thực tế (tính tiền trả góp hằng tháng, so sánh hai gói gửi tiết kiệm, ảnh hưởng lạm phát) và bài toán lập kế hoạch sản xuất tối ưu lợi nhuận.
- **Đánh giá tư duy ĐHBK Hà Nội (TSA).** Khai thác mạnh bài toán kỳ vọng trò chơi, phân bố nhị thức tìm $k$ có xác suất lớn nhất, và quy hoạch tuyến tính có điều kiện ràng buộc nguyên.

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Tâm lý bỏ qua hoàn toàn sách Chuyên đề học tập khi ôn thi THPT.** Rất nhiều học sinh và cả giáo viên nghĩ Chuyên đề 12 "không thi đại học" nên lướt qua. Trên thực tế, kỹ năng thiết lập dòng tiền tài chính, kỳ vọng xác suất và quy hoạch tuyến tính nguyên chính là "vũ khí bí mật" giúp giải nhanh hàng loạt câu Phần III thực tế trong đề THPT 2025, HSA, V-ACT và TSA. Cần gắn nhãn rõ trên Ahademy rằng mỗi module chuyên đề nối thẳng với các dạng câu hỏi thực tế trong đề thi thật.
2. **Học sinh học thuộc công thức tài chính như vẹt mà không hiểu gốc cấp số nhân.** Chỉ cần đề biến tấu một chút (ví dụ 6 tháng đầu không trả gốc mà chỉ trả lãi, hoặc cứ mỗi năm số tiền gửi tăng thêm $10\%$), mọi công thức học thuộc lòng đều vô dụng. Nếu bài học dạy dựng dòng tiền qua tổng cấp số nhân trên trục thời gian, học sinh sẽ tự viết được công thức cho mọi biến thể hợp đồng ngân hàng thực tế.
3. **Bẫy dùng hàm `Binomial PD` và `Binomial CD` trên Casio fx-580VN X / fx-880BTG.** Máy tính Casio đời mới tích hợp sẵn chế độ `Distribution` (`MENU 7`) tính trực tiếp $P(X = k)$ (`4: Binomial PD`) và tổng tích lũy $P(X \le k)$ (`Binomial CD`) trong 5 giây mà không cần bấm tổ hợp `nCr` dài dòng. Hầu hết tài liệu hiện nay chưa khai thác tính năng sẵn có này cho học sinh 12.
4. **Lỗi đồng bộ giữa bài toán Quy hoạch tuyến tính lớp 10 và Chuyên đề 12.** Cần tránh trùng lặp nội dung đơn điệu với Chương 2 Toán 10. Bài học Chuyên đề 12 trên Ahademy nên đặt trọng tâm vào 3 phần nâng tầm mà lớp 10 chưa xử lý sâu là: mô hình hóa bài toán nhiều ràng buộc thực tế (vận tải, pha trộn, tài chính), miền nghiệm không bị chặn, và kỹ thuật tìm nghiệm nguyên tối ưu gần đỉnh thập phân.
5. **Khả năng đọc lịch trả góp và lưới quy hoạch tuyến tính trên điện thoại.** Bảng lịch trả nợ 12 đến 60 kỳ không nên đổ toàn bộ ra trang bài học gây cuộn vô tận; cần dùng dạng rút gọn hiển thị kỳ `1, 2, 3, ..., k, ..., n` kèm thanh tìm nhanh một kỳ bất kỳ, giúp gọn gàng trên màn hình 375px.
