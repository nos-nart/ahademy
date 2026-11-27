---
topicId: "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
subject: "math"
grade: 10
chapterNumber: 7
title: "Phương pháp tọa độ trong mặt phẳng Oxy"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 2, Chương VII: Phương pháp tọa độ trong mặt phẳng (Bài 19, 20, 21, 22; riêng Tọa độ vectơ đã học ở Bài 10 Chương IV Tập 1)"
  ctst: "Toán 10, Tập 2, Chương IX: Phương pháp tọa độ trong mặt phẳng (Bài 1, 2, 3, 4)"
  cd: "Toán 10, Tập 2, Chương VII: Phương pháp tọa độ trong mặt phẳng (Bài 1, 2, 3, 4, 5, 6)"
examWeight:
  thptNational: "1 đến 2 câu mức TH/VD/VDC dạng bài toán ứng dụng đường tròn, đường thẳng, ba đường conic (quỹ đạo, gương parabol, định vị LORAN hypebol, phòng thì thầm elip) trong Phần II và Phần III; là bước đệm trực tiếp cho Hình học không gian Oxyz lớp 12"
  dgnl: "2 đến 3 câu trọng tâm về khoảng cách, góc, phương trình đường tròn, tiếp tuyến và ba đường conic trong HSA, V-ACT, TSA"
  schoolTests: "40% đến 50% đề kiểm tra giữa kỳ 2 hoặc cuối kỳ 2 lớp 10"
estimatedStudyHours:
  core: 18
  mastery: 30
prerequisites:
  - "math-10-ch04-he-thuc-luong-trong-tam-giac-va-vecto"
  - "math-10-ch02-bat-phuong-trinh-he-bat-phuong-trinh-bac-nhat-hai-an"
  - "math-10-ch03-ham-so-bac-hai-va-do-thi"
unlocks:
  - "math-10-ch08-chuyen-de-ba-duong-conic"
  - "math-12-phuong-phap-toa-do-trong-khong-gian-oxyz"
  - "math-12-ung-dung-tich-phan-tinh-dien-tich-elip-parabol"
---

# Chương 7: Phương pháp tọa độ trong mặt phẳng Oxy

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Phương pháp tọa độ biến mọi đối tượng hình học phẳng (điểm, vectơ, đường thẳng, đường tròn, elip, hypebol, parabol) thành bộ số và phương trình đại số. Nhờ cầu nối này, bài toán chứng minh thẳng hàng, vuông góc, tìm giao điểm hay tính khoảng cách không còn phụ thuộc vào việc "kẻ thêm đường phụ tài tình", mà chuyển thành thao tác tính toán hệ thống có quy trình rõ ràng.

Ba đường conic được thống nhất qua một góc nhìn thực nghiệm: **Đường tròn** tập hợp các điểm cách đều một tâm; **Elip** tập hợp các điểm có tổng khoảng cách đến hai tiêu điểm $F_1, F_2$ không đổi ($MF_1 + MF_2 = 2a$); **Hypebol** tập hợp các điểm có trị tuyệt đối hiệu khoảng cách đến hai tiêu điểm không đổi ($|MF_1 - MF_2| = 2a$); **Parabol** tập hợp các điểm cách đều một tiêu điểm $F$ và một đường chuẩn $\Delta$.

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5): hãy tưởng tượng mặt phẳng là một bản đồ GPS có kinh độ $x$ và vĩ độ $y$. Đường thẳng giống như một con đường thẳng tắp có thể mô tả theo hai cách: biết **hướng đi dọc theo đường** (vectơ chỉ phương $\vec{u}$, cho ra phương trình tham số như tọa độ một chiếc xe chạy theo thời gian $t$) hoặc biết **hướng vuông góc với mặt đường** (vectơ pháp tuyến $\vec{n}$, cho ra phương trình tổng quát $ax + by + c = 0$). Còn muốn vẽ một hình Elip ngoài sân trường, chỉ cần đóng 2 chiếc cọc $F_1, F_2$, buộc sợi dây dài $2a$ lỏng hơn khoảng cách hai cọc rồi căng bút chì chạy vòng quanh.

### Điểm chạm thực tế (Real-world hook)

1. **Vật lí quang học và viễn thông:** Chảo thu sóng vệ tinh và đèn pha ô tô có mặt cắt parabol vì mọi tia sáng song song trục đối xứng đều hội tụ đúng tiêu điểm $F$; phòng thì thầm (Whispering Gallery) dạng elip truyền trọn âm thanh từ tiêu điểm $F_1$ sang $F_2$.
2. **Hàng hải và ra-đa (LORAN):** Tàu biển đo chênh lệch thời gian nhận tín hiệu vô tuyến từ hai trạm phát $F_1, F_2$, suy ra hiệu khoảng cách $|MF_1 - MF_2| = c\Delta t = 2a$, từ đó xác định vị trí tàu nằm trên một nhánh hypebol.
3. **Kiến trúc và an toàn giao thông:** Tháp làm mát nhà máy điện hạt nhân có mặt cắt hypebol chịu lực tốt và tiết kiệm vật liệu; vùng phủ sóng trạm phát Wi-Fi / trạm thu phát BTS và vùng ảnh hưởng của tâm bão được mô hình hóa trực tiếp bằng đường tròn $(x - a)^2 + (y - b)^2 \le R^2$.

### Mục tiêu học sinh cần đạt

- Thành thạo biểu thức tọa độ của phép cộng, trừ, nhân số, tích vô hướng, độ dài vectơ, khoảng cách hai điểm, trung điểm và trọng tâm tam giác.
- Viết thành thạo phương trình tổng quát, phương trình tham số và phương trình đoạn chắn của đường thẳng; chuyển đổi linh hoạt giữa vectơ pháp tuyến $\vec{n} = (a; b)$ và vectơ chỉ phương $\vec{u} = (-b; a)$ hoặc $(b; -a)$.
- Xét được vị trí tương đối giữa hai đường thẳng (cắt, song song, trùng, vuông góc), tính đúng góc giữa hai đường thẳng ($0^\circ \le \alpha \le 90^\circ$) và khoảng cách từ điểm đến đường thẳng $d(M, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$.
- Nhận dạng và viết phương trình đường tròn ở hai dạng: chính tắc $(x - a)^2 + (y - b)^2 = R^2$ và khai triển $x^2 + y^2 - 2ax - 2by + c = 0$ (điều kiện $a^2 + b^2 - c > 0$); viết phương trình tiếp tuyến tại điểm thuộc đường tròn và tiếp tuyến đi qua điểm ngoài đường tròn.
- Nhận dạng và viết phương trình chính tắc của cả ba đường conic: Elip $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$, Hypebol $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$, Parabol $y^2 = 2px$; xác định tiêu điểm, tiêu cự, đỉnh, đường chuẩn parabol và giải bài toán mô hình hóa thực tiễn.

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí phần Tọa độ vectơ | Đã dạy trước ở Tập 1 (Chương IV, Bài 10) nên Chương VII Tập 2 vào thẳng Đường thẳng (Bài 19). | Dạy ngay đầu Tập 2, Chương IX (Bài 1 Tọa độ của vectơ). | Dạy ngay đầu Tập 2, Chương VII (Bài 1 và Bài 2 tách riêng tọa độ và biểu thức tọa độ). |
| Tổ chức bài Đường thẳng | Tách 2 bài: Bài 19 Phương trình đường thẳng; Bài 20 Vị trí tương đối, góc và khoảng cách. | Gộp tất cả vào 1 bài lớn (Bài 2 Đường thẳng trong mặt phẳng tọa độ). | Tách 2 bài: Bài 3 Phương trình đường thẳng; Bài 4 Vị trí tương đối, góc và khoảng cách. |
| Phạm vi Ba đường conic (SGK chuẩn) | Dạy phương trình chính tắc của cả 3 đường Elip, Hypebol, Parabol (chỉ nêu yếu tố cơ bản: $a, b, c, p$, tiêu điểm, đỉnh, đường chuẩn parabol). | Tương tự KNTT: cả 3 đường conic ở dạng chính tắc kèm ứng dụng thực tế (hầm chui elip, tháp làm mát hypebol, gương parabol). | Tương tự KNTT; có nhiều ví dụ kỹ thuật gắn hệ trục tọa độ vào hình thực tế. |
| Điểm mới so với CT 2006 | Trước đây ban Cơ bản giảm tải Hypebol và Parabol (chỉ dạy Elip); GDPT 2018 đưa đầy đủ cả 3 đường conic vào chương trình chuẩn và chuyển sâu về tâm sai, bán kính qua tiêu sang Chuyên đề 3. | Tương tự. | Tương tự. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Tọa độ điểm và biểu thức tọa độ vectơ

1. **Dạng 1.1: Tính tọa độ vectơ, tổng/hiệu, tích vô hướng, độ dài, góc hai vectơ**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho tọa độ 2 đến 4 điểm $A, B, C, D$, tính độ dài $AB$, góc $\widehat{BAC}$, diện tích $\triangle ABC$, hoặc chứng minh tam giác vuông/cân.

2. **Dạng 1.2: Tìm điểm thỏa mãn điều kiện hình học trong tam giác và tứ giác**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Tìm đỉnh thứ tư hình bình hành $ABCD$, chân đường phân giác trong/ngoài, trực tâm $H$, tâm đường tròn ngoại tiếp $I$, hình chiếu vuông góc, điểm đối xứng, hoặc điểm $M \in Ox$ sao cho $MA + MB$ nhỏ nhất (dùng điểm đối xứng).

### Dạng 2: Đường thẳng trong mặt phẳng tọa độ

1. **Dạng 2.1: Lập phương trình tổng quát, tham số và đoạn chắn của đường thẳng**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Đi qua 2 điểm, qua 1 điểm song song hoặc vuông góc với đường thẳng cho trước, viết đường cao, trung tuyến, trung trực của tam giác.

2. **Dạng 2.2: Vị trí tương đối, góc giữa hai đường thẳng và khoảng cách từ điểm đến đường thẳng**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Tìm tham số $m$ để hai đường thẳng song song, cắt nhau, vuông góc hoặc tạo với nhau góc $45^\circ, 60^\circ$; tìm đường thẳng cách điểm $A$ một khoảng $d_0$; viết phương trình đường phân giác góc tạo bởi hai đường thẳng.
   - Kỹ năng cốt lõi: Nhớ công thức khoảng cách giữa hai đường thẳng song song $d(\Delta_1, \Delta_2) = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}}$ (đồng nhất hệ số $a, b$ trước khi trừ!) và điều kiện góc $\cos\alpha = \frac{|a_1 a_2 + b_1 b_2|}{\sqrt{a_1^2 + b_1^2}\sqrt{a_2^2 + b_2^2}}$.

3. **Dạng 2.3: Bài toán tìm điểm trên đường thẳng kết hợp cực trị khoảng cách/diện tích**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Tìm $M \in \Delta$ để tam giác $MAB$ có diện tích $S_0$, vuông tại $M$, hoặc để $MA + MB$, $|MA - MB|$, $MA^2 + MB^2$ đạt cực trị.

### Dạng 3: Đường tròn trong mặt phẳng tọa độ

1. **Dạng 3.1: Nhận dạng đường tròn, tìm tâm $I$, bán kính $R$ và điều kiện tham số $m$**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Phương trình $x^2 + y^2 - 2ax - 2by + c = 0$ (chú ý hệ số $x^2, y^2$ phải bằng nhau và không có số hạng $xy$); tìm $m$ để phương trình là đường tròn (kiểm tra $a^2 + b^2 - c > 0$).

2. **Dạng 3.2: Lập phương trình đường tròn**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Đường tròn có đường kính $AB$, ngoại tiếp tam giác $ABC$ (giải hệ 3 ẩn $a, b, c$), có tâm thuộc đường thẳng $\Delta$ và đi qua 2 điểm, hoặc tiếp xúc với đường thẳng $d$ ($R = d(I, d)$).

3. **Dạng 3.3: Vị trí tương đối đường thẳng và đường tròn, dây cung, tiếp tuyến và cực trị hình học**
   - Mức độ: TH đến VDC.
   - Dấu hiệu nhận biết: Viết tiếp tuyến tại $M_0 \in (C)$, tiếp tuyến đi qua $M$ ngoài $(C)$, tiếp tuyến song song/vuông góc với đường thẳng $d$, tính độ dài dây cung $AB = 2\sqrt{R^2 - d^2(I, \Delta)}$, hoặc tìm $M \in \Delta$ để độ dài dây nối hai tiếp điểm $AB$ nhỏ nhất / diện tích $\triangle MAB$ nhỏ nhất.

### Dạng 4: Ba đường conic (Elip, Hypebol, Parabol)

1. **Dạng 4.1: Xác định các yếu tố cơ bản từ phương trình chính tắc**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho phương trình $(E), (H), (P)$, tìm $a, b, c, p$, tiêu điểm, tiêu cự $2c$, độ dài trục lớn/trục nhỏ (Elip), trục thực/trục ảo (Hypebol), đường chuẩn $x = -\frac{p}{2}$ (Parabol).
   - Kỹ năng cốt lõi: Không bao giờ nhầm hệ thức liên hệ $c$ giữa Elip ($a^2 = b^2 + c^2$, nên $a > b, a > c$) và Hypebol ($c^2 = a^2 + b^2$, nên $c > a, c > b$).

2. **Dạng 4.2: Lập phương trình chính tắc của ba đường conic**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho tiêu điểm và một điểm đi qua, cho kích thước hình chữ nhật cơ sở, hoặc cho tam giác $MF_1 F_2$ có góc vuông/diện tích biết trước.

3. **Dạng 4.3: Mô hình hóa bài toán thực tế bằng ba đường conic**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Đường hầm/vòm cầu hình nửa elip (tính chiều cao trần tại mép làn xe), tháp làm mát hình hypebol (tính bán kính đáy và miệng tháp), định vị tàu biển bằng độ trễ tín hiệu vô tuyến (hypebol), chảo thu sóng / đèn pha parabol (tìm vị trí đặt bộ thu tại tiêu điểm $F(\frac{p}{2}; 0)$).

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC)

Trong mặt phẳng tọa độ $Oxy$, cho đường tròn $(C): (x - 1)^2 + (y + 2)^2 = 10$ và đường thẳng $\Delta: x + y - 4 = 0$. Gọi $M$ là điểm thuộc đường thẳng $\Delta$. Từ $M$ kẻ hai tiếp tuyến $MA, MB$ đến đường tròn $(C)$ với $A, B$ là các tiếp điểm. Tìm giá trị nhỏ nhất của độ dài đoạn thẳng $AB$ (làm tròn kết quả đến hàng phần trăm).

### Cách 1: Giải chuẩn tự luận (Hệ thức lượng tam giác vuông kết hợp khoảng cách hình chiếu)

**Bước 1.** Đường tròn $(C)$ có tâm $I(1; -2)$ và bán kính $R = \sqrt{10}$.
Tính khoảng cách từ tâm $I$ đến đường thẳng $\Delta$:
$$d(I, \Delta) = \frac{|1 + (-2) - 4|}{\sqrt{1^2 + 1^2}} = \frac{5}{\sqrt{2}}.$$
Vì $d^2(I, \Delta) = \frac{25}{2} = 12{,}5 > R^2 = 10$ nên đường thẳng $\Delta$ không cắt $(C)$; từ mọi điểm $M \in \Delta$ đều kẻ được hai tiếp tuyến đến $(C)$.

**Bước 2.** Gọi $H$ là giao điểm của $IM$ và $AB$. Do $MA = MB$ và $IA = IB = R$, đường thẳng $IM$ là trung trực của $AB$, nên $IM \perp AB$ tại trung điểm $H$ của $AB$.
Xét tam giác $IAM$ vuông tại $A$ có đường cao $AH$:
$$MA = \sqrt{IM^2 - R^2}, \qquad AH = \frac{IA \cdot MA}{IM} = \frac{R\sqrt{IM^2 - R^2}}{IM} = R\sqrt{1 - \frac{R^2}{IM^2}}.$$
Suy ra:
$$AB = 2AH = 2R\sqrt{1 - \frac{R^2}{IM^2}}.$$

**Bước 3.** Vì $IM > R > 0$, hàm theo $IM$ đồng biến nên $AB$ đạt giá trị nhỏ nhất khi và chỉ khi $IM$ đạt giá trị nhỏ nhất.
Khi $M$ chạy trên $\Delta$, $IM_{\min} = d(I, \Delta) = \frac{5}{\sqrt{2}}$ (đạt được khi $M$ là hình chiếu vuông góc của $I$ lên $\Delta$).
Thay $R^2 = 10$ và $IM_{\min}^2 = \frac{25}{2}$:
$$AB_{\min} = 2\sqrt{10}\sqrt{1 - \frac{10}{25/2}} = 2\sqrt{10}\sqrt{1 - \frac{4}{5}} = 2\sqrt{10}\cdot \frac{1}{\sqrt{5}} = 2\sqrt{2} \approx 2{,}83.$$

- **Khi nào dùng:** Khi làm bài tự luận hoặc các câu hỏi cực trị dây tiếp điểm, góc $\widehat{AMB}$ lớn nhất, diện tích $\triangle MAB$ nhỏ nhất.
- **Ưu điểm:** Không cần tìm tọa độ điểm $M, A, B$; biến đổi hình học sạch và giải quyết đồng thời nhiều câu hỏi phụ (ví dụ cùng một điểm $M_0$ làm $IM$ nhỏ nhất cũng làm $MA$ nhỏ nhất và góc $\widehat{AMB}$ lớn nhất).
- **Giới hạn dễ sai:** Học sinh dễ bị nhầm chiều đơn điệu giữa $IM$ và $AB$, hoặc không kiểm tra bước $d(I, \Delta) > R$ (nếu $\Delta$ cắt $(C)$ thì không tồn tại tiếp tuyến tại phần nằm trong đường tròn).

### Cách 2: Kỹ thuật nhanh dùng phương trình dây tiếp điểm (đường đối cực)

Với mọi điểm $M(x_0; y_0)$ nằm ngoài $(C): (x - 1)^2 + (y + 2)^2 = 10$, phương trình đường thẳng đi qua hai tiếp điểm $AB$ là:
$$(x_0 - 1)(x - 1) + (y_0 + 2)(y + 2) = 10.$$
Tính ngay khoảng cách từ tâm $I(1; -2)$ đến đường thẳng $AB$:
$$d(I, AB) = \frac{|(x_0 - 1)\cdot 0 + (y_0 + 2)\cdot 0 - 10|}{\sqrt{(x_0 - 1)^2 + (y_0 + 2)^2}} = \frac{10}{IM}.$$
Áp dụng công thức độ dài dây cung $AB = 2\sqrt{R^2 - d^2(I, AB)} = 2\sqrt{10 - \frac{100}{IM^2}}$.
Thay $IM_{\min}^2 = d^2(I, \Delta) = 12{,}5$:
$$AB_{\min} = 2\sqrt{10 - \frac{100}{12{,}5}} = 2\sqrt{10 - 8} = 2\sqrt{2} \approx 2{,}83.$$

- **Khi nào dùng:** Khi bài toán hỏi thêm phương trình đường thẳng $AB$, điểm cố định mà $AB$ luôn đi qua khi $M$ di động trên $\Delta$, hoặc khoảng cách từ gốc $O$ đến $AB$.
- **Ưu điểm:** Công thức phân đôi tọa độ $(x_0 - a)(x - a) + (y_0 - b)(y - b) = R^2$ xử lý cực nhanh các bài toán VDC về quỹ tích và chùm đường thẳng $AB$.
- **Giới hạn dễ sai:** Đường đối cực không được chứng minh sẵn trong SGK chuẩn nên trong bài tự luận trường học cần chứng minh ngắn (bằng giao của hai đường tròn $(C)$ và đường tròn đường kính $IM$) trước khi dùng.

### Cách 3: Tham số hóa điểm $M(t; 4 - t)$ và kiểm chứng bằng Casio fx-580VN X

1. Do $M \in \Delta: x + y - 4 = 0$, tham số hóa $M(t; 4 - t)$.
   Tính $IM^2 = (t - 1)^2 + (4 - t + 2)^2 = (t - 1)^2 + (6 - t)^2 = 2t^2 - 14t + 37$.
2. Bấm `MENU 9 -> 2 -> 2` nhập `2 = -14 = 37 =`, máy báo ngay cực tiểu tại $t = \frac{7}{2} = 3{,}5$ với giá trị nhỏ nhất $IM_{\min}^2 = \frac{25}{2} = 12{,}5$ (suy ra luôn tọa độ $M_0(3{,}5; 0{,}5)$ mà không cần viết đường thẳng vuông góc!).
3. Vào `MENU 8` (Table), nhập $f(X) = 2\sqrt{10 - 100 / (2X^2 - 14X + 37)}$ với `Start = 2`, `End = 5`, `Step = 0.5`. Bảng hiển thị cực tiểu đúng tại $X = 3{,}5$ với $f(3{,}5) = 2{,}828427\dots \approx 2{,}83$.

- **Khi nào dùng:** Khi cần tìm đồng thời tọa độ điểm $M_0$ hoặc kiểm tra nhanh đáp số thập phân Phần III Trả lời ngắn.
- **Ưu điểm:** Tránh hoàn toàn sai sót tính nhầm khoảng cách $d(I, \Delta)$ và tự động kiểm chứng lại biểu thức $AB$ theo $t$.
- **Giới hạn dễ sai:** Nếu nhầm dấu tọa độ tâm $I(1; 2)$ thay vì $I(1; -2)$ khi lập $IM^2$, máy tính vẫn chạy trơn tru nhưng cho ra sai hoàn toàn kết quả.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy nhầm góc giữa hai đường thẳng với góc giữa hai vectơ pháp tuyến/chỉ phương.** Nếu $\vec{n}_1\cdot\vec{n}_2 < 0$, góc giữa hai vectơ là góc tù (ví dụ $120^\circ$), nhưng góc giữa hai đường thẳng luôn nằm trong $[0^\circ; 90^\circ]$ nên phải lấy trị tuyệt đối $|\vec{n}_1\cdot\vec{n}_2|$ và kết luận góc là $60^\circ$.
2. **Bẫy không đồng nhất hệ số $(a; b)$ khi dùng công thức khoảng cách giữa hai đường thẳng song song.** Với $\Delta_1: x + 2y - 3 = 0$ và $\Delta_2: 2x + 4y + 5 = 0$, học sinh lấy ngay $\frac{|-3 - 5|}{\sqrt{1^2 + 2^2}}$ là **Sai**! Phải nhân đôi $\Delta_1$ thành $2x + 4y - 6 = 0$ rồi mới áp dụng $\frac{|-6 - 5|}{\sqrt{2^2 + 4^2}} = \frac{11}{2\sqrt{5}}$.
3. **Bẫy nhầm hệ số $a, b, c$ giữa Elip và Hypebol.** Học sinh hay lẫn $c^2 = a^2 - b^2$ (Elip) với $c^2 = a^2 + b^2$ (Hypebol), hoặc nhìn phương trình $\frac{x^2}{9} + \frac{y^2}{25} = 1$ (trục lớn nằm trên $Oy$, không phải dạng chính tắc tiêu điểm trên $Ox$) rồi máy móc lấy $a = 3, b = 5$.
4. **Bẫy bỏ sót đường thẳng đứng (không có hệ số góc $k$) khi viết tiếp tuyến đi qua điểm ngoài đường tròn.** Nếu gọi tiếp tuyến dạng $y = k(x - x_0) + y_0$ rồi giải $d(I, \Delta) = R$ chỉ ra **một** giá trị $k$, nhiều học sinh kết luận chỉ có 1 tiếp tuyến mà quên rằng tiếp tuyến thứ hai là đường thẳng đứng $x = x_0$ (ứng với $k$ không xác định). Cách chống bẫy tuyệt đối: luôn gọi dạng tổng quát $A(x - x_0) + B(y - y_0) = 0$ với $A^2 + B^2 > 0$.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy đổi dấu tâm đường tròn ở dạng khai triển $x^2 + y^2 - 2ax - 2by + c = 0$ và quên chia hệ số chung.** Với $2x^2 + 2y^2 - 4x + 8y - 10 = 0$, phải chia cả hai vế cho $2$ về $x^2 + y^2 - 2x + 4y - 5 = 0$ trước khi đọc tâm $I(1; -2)$ và bán kính $R = \sqrt{1^2 + (-2)^2 - (-5)} = \sqrt{10}$.
2. **Bẫy nhầm đường kính với bán kính và trục lớn $2a$ với bán trục lớn $a$ trong bài toán thực tế Conic.** Đề cho hầm chui hình nửa elip "rộng 16 m, cao 6 m" thì bán trục lớn là $a = 8$ (không phải $16$) và bán trục nhỏ là $b = 6$ (vì chỉ là nửa elip phía trên mặt đất!).
3. **Bẫy nhầm tham số tiêu $p$ với tiêu điểm $F(\frac{p}{2}; 0)$ và phương trình $y^2 = 2px$ của Parabol.** Cho $y^2 = 8x$, học sinh hay nhầm $p = 8$ thay vì $2p = 8 \Rightarrow p = 4 \Rightarrow F(2; 0)$ và đường chuẩn $x = -2$.
4. **Bẫy quên kiểm tra điều kiện $a^2 + b^2 - c > 0$ khi đếm số giá trị nguyên của $m$ để phương trình là đường tròn.** Đặc biệt hay mất điểm khi đề có dấu bằng $a^2 + b^2 - c = 0$ (suy biến thành một điểm duy nhất, không phải đường tròn).

---

## 5. Mẫu trình bày nội dung tối ưu

1. **Bảng đối chiếu 4 đường cong bậc hai trên một khung duy nhất (Conic Cheat Sheet).** Trình bày song song Đường tròn, Elip, Hypebol, Parabol theo 6 hàng: Định nghĩa hình học, Phương trình chính tắc, Hệ thức liên hệ $(a, b, c, p)$, Tọa độ tiêu điểm, Đỉnh / Đường chuẩn và Ứng dụng thực tế. Bảng này triệt tiêu hoàn toàn việc học sinh nhớ lẫn công thức $c^2$ của Elip và Hypebol.
2. **Hộp công thức chuyển đổi "2 chiều" cho Đường thẳng.** Đặt 2 nút chuyển nhanh giữa Phương trình tham số và Phương trình tổng quát, nhấn mạnh quy tắc hoán đổi có dấu $\vec{n} = (a; b) \leftrightarrow \vec{u} = (-b; a)$ và quy tắc loại bẫy "chọn dạng $A(x-x_0) + B(y-y_0) = 0$ thay vì hệ số góc $k$" cho bài tiếp tuyến.
3. **Quy trình 3 bước chuẩn cho mọi bài toán mô hình hóa Conic thực tế (`BackwardTree`).**
   - Bước 1: Gắn hệ trục $Oxy$ trùng trục đối xứng (đặt tâm tháp/hầm ở gốc $O$, hoặc đặt đỉnh chảo parabol ở gốc $O$ hướng trục $Ox$ dọc trục đối xứng).
   - Bước 2: Đọc bán kính, bán trục ($a, b$) và tọa độ điểm biên từ kích thước thực tế (chú ý phân biệt đường kính $2a$ với bán trục $a$).
   - Bước 3: Thay tọa độ điểm cần kiểm tra vào phương trình chính tắc để tìm chiều cao/bề rộng/tiêu điểm.
4. **Hộp cảnh báo bẫy hệ số góc đứng (`caution` callout).** Minh họa một ví dụ cụ thể từ điểm $M(4; 5)$ kẻ tiếp tuyến tới $(x - 1)^2 + (y - 2)^2 = 9$ có đúng một tiếp tuyến đứng $x = 4$ và một tiếp tuyến ngang $y = 5$ để học sinh nhớ suốt đời lý do phải kiểm tra trường hợp $B = 0$.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `StemMarkdownRenderer`: hỗ trợ tốt `\vec{n}`, `\vec{u}`, `\overrightarrow{AB}`, `\frac{x^2}{a^2}`, `\sqrt{...}`, `\begin{cases}` (dùng viết phương trình tham số đường thẳng), `\Delta`, `\perp`, `\parallel`, `\widehat{AMB}`.
- `ComarkMarkdownRenderer`: bảng GFM (bảng đối chiếu 3 đường conic), 5 hộp cảnh báo (`caution`/`warning`).
- `math-2d` (`packages/domain/src/stem-blocks.ts`): **rất hạn chế cho Chương 7** vì chỉ vẽ được hàm tường minh $y = f(x)$ và vectơ. Không thể vẽ trực tiếp đường thẳng đứng $x = x_0$, không vẽ được phương trình ẩn đường tròn $(x-a)^2+(y-b)^2=R^2$, Elip, Hypebol, Parabol nằm ngang $y^2 = 2px$ (hai nhánh $\pm\sqrt{2px}$ tách rời và đứt nét tại đỉnh!), không vẽ được tiêu điểm, đường chuẩn, đường tiệm cận nét đứt hay góc vuông tiếp tuyến.

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Khối mới hoặc mở rộng lớn cho `math-2d`: Đồ thị hình học giải tích và đường conic (`analytic-2d` fence)

Đây là khối bắt buộc cho cả Chương 7 và Chuyên đề 3 Toán 10, đồng thời tái sử dụng cho ứng dụng tích phân mặt cắt elip/parabol ở Toán 12. Cần hỗ trợ vẽ nguyên gốc các đối tượng hình học giải tích:
- Đường thẳng dạng tổng quát $ax + by + c = 0$ (vẽ chuẩn cả đường đứng $b = 0$).
- Đường tròn theo `(center, radius)`.
- Elip theo `(center, a, b)` kèm tự động hiển thị tiêu điểm $F_1, F_2$ và hình chữ nhật cơ sở nét đứt.
- Hypebol theo `(center, a, b)` kèm 2 nhánh chuẩn, tiêu điểm $F_1, F_2$ và 2 đường tiệm cận nét đứt $y = \pm \frac{b}{a}x$.
- Parabol theo `(vertex, p, orientation: "right" | "up")` kèm tiêu điểm $F$ và đường chuẩn $\Delta$ nét đứt.
- Đường tiếp tuyến, điểm tiếp xúc, ký hiệu vuông góc tại tiếp điểm và đoạn khoảng cách $d(I, \Delta)$.

Ví dụ cú pháp fence đề xuất:

````markdown
```analytic-2d
{
  "xDomain": [-4, 8],
  "yDomain": [-6, 4],
  "circles": [
    { "id": "C", "center": [1, -2], "radius": 3.1623, "labelLatex": "(C)" }
  ],
  "lines": [
    { "id": "delta", "a": 1, "b": 1, "c": -4, "labelLatex": "\\Delta: x + y - 4 = 0" }
  ],
  "points": [
    { "id": "I", "coords": [1, -2], "labelLatex": "I(1;-2)" },
    { "id": "M0", "coords": [3.5, 0.5], "labelLatex": "M_0(3.5; 0.5)", "highlight": true }
  ],
  "tangentsFromPoint": [
    { "circleId": "C", "pointId": "M0", "showChordAB": true, "showRightAngles": true }
  ]
}
```
````

#### 2. Vá parser LaTeX (`stem-math-tokens.ts`) cho ký hiệu hình học giải tích

- Thêm `\mathcal{P}`, `\mathcal{E}`, `\mathcal{H}`, `\mathcal{C}` (hoặc quy ước nhất quán dùng `(P), (E), (H), (C)` trong toàn bộ hệ thống).
- Hỗ trợ `\begin{aligned}` và ngoặc kéo giãn `\left| ... \right|` để viết công thức khoảng cách $d(I, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$ và hệ phương trình tương giao sắc nét.

#### 3. Khối Interactive Lab mới: `ConicConstructionLab`

Cho phép học sinh kéo 1 điểm $M$ chạy dọc theo Elip (thấy hai đoạn $MF_1, MF_2$ đổi dài liên tục nhưng đồng hồ tổng $MF_1 + MF_2 = 2a$ giữ nguyên), chạy dọc Hypebol (hiệu $|MF_1 - MF_2| = 2a$ giữ nguyên) hoặc kéo điểm $M$ dọc đường thẳng $\Delta$ bên ngoài đường tròn $(C)$ để nhìn trực tiếp dây tiếp điểm $AB$ co ngắn lại đạt cực tiểu đúng tại hình chiếu $M_0$.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần II Đúng/Sai hoặc Phần III Trả lời ngắn về ứng dụng thực tế đường tròn (vùng phủ sóng, đường đi tàu tránh bão), elip (đường hầm, mái vòm), hypebol (định vị LORAN, tháp làm mát), parabol (chảo vệ tinh). | TH đến VDC | Là phiên bản 2D song hành hoàn chỉnh với Chương Phương pháp tọa độ trong không gian $Oxyz$ Toán 12 (mọi công thức khoảng cách, góc, mặt cầu đều mở rộng trực tiếp từ Chương 7). |
| ĐGNL ĐHQG Hà Nội (HSA) | Lập phương trình đường thẳng, đường tròn, tiếp tuyến; tính góc, khoảng cách; bài toán thực tế về ba đường conic. | NB đến VD | Chiếm tỷ trọng cao nhất trong mảng Hình học phẳng của phần Tư duy định lượng HSA. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán định vị tọa độ thực tế (khoảng cách từ trạm phát, điểm gặp nhau trên bản đồ $Oxy$, elip và parabol ứng dụng). | TH đến VD | Gắn với năng lực đọc bản đồ tọa độ và mô hình hóa không gian 2D. |
| ĐGTD ĐHBK Hà Nội (TSA) | Bài toán cực trị tọa độ đường tròn/đường thẳng (như dây tiếp điểm $AB$, tiếp tuyến tạo góc), giao điểm đường thẳng với ba đường conic và bài toán kỹ thuật quang học. | VD đến VDC | Nối thẳng sang Hình học giải tích và Cơ kỹ thuật bậc đại học. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Tiếp tuyến từ điểm di động $M \in \Delta$ đến đường tròn $(C)$):** Giữ nguyên khung đường tròn $(C)$ không cắt $\Delta$, xoay 4 mục tiêu cực trị khác nhau tại cùng một điểm hình chiếu $M_0$: (i) $MA$ nhỏ nhất, (ii) $AB$ nhỏ nhất, (iii) $\widehat{AMB}$ lớn nhất, (iv) diện tích tứ giác $MAIB$ hoặc $\triangle MAB$ nhỏ nhất.
2. **Template B (Mô hình hóa công trình thực tế với Elip và Hypebol):** Xoay 3 công trình thực tế (hầm chui nửa elip, tháp làm mát hypebol, trạm định vị vô tuyến LORAN), đổi chiều hỏi xuôi (biết $a, b$ tìm kích thước tại độ cao $h$) và hỏi ngược (biết kích thước đáy và eo thắt, tìm bán kính đỉnh tháp).
3. **Template C (Vùng phủ sóng / Tâm bão hình tròn chuyển động trên đường thẳng):** Cho bão (hoặc tàu) chuyển động thẳng đều theo phương trình tham số $M(x_0 + v_x t;\; y_0 + v_y t)$ và vùng phủ sóng/đảo hình tròn tâm $I$ bán kính $R$, hỏi thời gian tàu nằm trong vùng phủ sóng (chính là độ dài dây cung chia vận tốc $v$!). Dạng này cực kỳ phổ biến trong đề THPT 2025 và V-ACT.

---

## 8. Những điểm có thể đang bỏ sót

1. **Thiếu cầu nối liên kết dọc giữa Chương 7 Toán 10 ($Oxy$) và Chương Tọa độ không gian Toán 12 ($Oxyz$).** Gần như toàn bộ công thức ở $Oxy$ (tích vô hướng, góc hai đường thẳng, khoảng cách từ điểm đến đường thẳng, phương trình đường tròn khai triển $x^2 + y^2 - 2ax - 2by + c = 0$) được nâng cấp lên 3 chiều ở lớp 12 (khoảng cách từ điểm đến mặt phẳng, mặt cầu $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$). Nếu Ahademy gắn ánh xạ 2D sang 3D ngay trong metadata chương, học sinh lớp 12 bị hổng $Oxyz$ có thể quay lại ôn đúng vi kỹ năng ở Toán 10.
2. **Xung đột phương trình Parabol giữa Chương 3 ($y = ax^2 + bx + c$) và Chương 7 ($y^2 = 2px$).** Học sinh rất dễ bị rối khi Chương 3 học parabol úp/ngửa dọc trục $Oy$ ($y = ax^2$) còn Chương 7 học parabol chính tắc nằm ngang dọc trục $Ox$ ($y^2 = 2px$). Cần một ghi chú đối chiếu rõ hai hệ quy chiếu này chỉ xoay nhau $90^\circ$, và khi giải bài toán chảo vệ tinh hay cổng vòm, học sinh được quyền chọn hệ trục phù hợp miễn viết đúng công thức tiêu điểm tương ứng ($F(0; \frac{1}{4a})$ cho $y = ax^2$ và $F(\frac{p}{2}; 0)$ cho $y^2 = 2px$).
3. **Tỷ lệ khung hình 1:1 bắt buộc trên đồ thị `analytic-2d` và `math-2d`.** Một lỗi hiển thị rất hay gặp trên web responsive là kéo giãn trục $Ox$ dài hơn trục $Oy$ làm **đường tròn bị méo thành hình elip** và **hai đường thẳng vuông góc nhìn thành góc nhọn**! Khối `analytic-2d` bắt buộc khóa tỉ lệ đẳng hướng (`aspectRatio: 1:1`, cùng đơn vị pixel cho 1 đơn vị $x$ và 1 đơn vị $y$) trên mọi kích thước màn hình kể cả điện thoại 375px.
4. **Phương trình tham số đường thẳng nối trực tiếp sang bài toán chuyển động đều (tàu biển, máy bay, tâm bão).** Nhiều sách luyện thi chỉ dạy phương trình tham số như công cụ phụ để tìm tọa độ giao điểm, bỏ qua ý nghĩa vật lí cực mạnh của tham số $t$ là thời gian. Khai thác ý nghĩa thời gian $t$ giúp học sinh giải vèo vèo các bài toán thực tế chuyển động trong đề THPT 2025.
5. **Ranh giới giữa SGK chuẩn Chương 7 và Chuyên đề 3 về Ba đường conic.** SGK chuẩn chưa dạy tâm sai $e = \frac{c}{a}$, đường chuẩn của Elip/Hypebol và công thức bán kính qua tiêu $MF_1 = a + ex$. Ahademy cần tách sạch ranh giới này giữa Chương 7 và Chuyên đề 3 (File 08) để bài kiểm tra cuối kỳ 2 đại trà không vô tình dùng công thức vượt chuẩn.
