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

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu từng thấy hình học phẳng ở cấp 2 khó vì phải nghĩ ra "đường phụ tài tình" mới giải được, thì Chương 7 chính là tin vui lớn dành cho em. Phương pháp tọa độ biến mọi hình vẽ (điểm, đường thẳng, đường tròn, elip, hypebol, parabol) thành **con số và phương trình**. Thay vì ngồi đoán xem nên nối thêm đường nào, em chỉ việc tính theo một quy trình rõ ràng là tự động ra đáp án.

Hãy hình dung mặt phẳng $Oxy$ như một tấm bản đồ GPS:
- **Đường thẳng có hai cách chỉ đường rất tự nhiên.** Cách thứ nhất là chỉ **hướng đi dọc theo con đường** (vectơ chỉ phương $\vec{u}$, cho ra phương trình tham số giống tọa độ chiếc tàu chạy theo thời gian $t$). Cách thứ hai là chỉ **hướng vuông góc với mặt đường** (vectơ pháp tuyến $\vec{n} = (a; b)$, cho ra phương trình tổng quát $ax + by + c = 0$). Hai hướng này vuông góc nhau nên em đổi qua lại trong một giây: từ $(a; b)$ đổi sang $(-b; a)$ là xong.
- **Bốn đường cong quen thuộc đều có quy tắc vẽ bằng sợi dây.** Đường tròn giữ **khoảng cách tới tâm $I$ không đổi**; Elip giữ **tổng khoảng cách tới hai cọc $F_1, F_2$ không đổi** ($MF_1 + MF_2 = 2a$); Hypebol giữ **hiệu khoảng cách không đổi** ($|MF_1 - MF_2| = 2a$); còn Parabol giữ **khoảng cách tới một điểm $F$ bằng khoảng cách tới một đường thẳng $\Delta$**. Không cần học thuộc lòng rời rạc: hiểu đúng hình ảnh sợi dây là nhớ trọn tính chất cả bốn đường.

Đi hết bốn tab bài tập bên dưới, em sẽ làm chủ toàn bộ công cụ đường thẳng, đường tròn, ba đường conic và tự tin bước thẳng sang Hình học không gian $Oxyz$ ở lớp 12 mà không thấy bỡ ngỡ.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều đưa đầy đủ cả 3 đường conic (Elip, Hypebol, Parabol) vào chương trình chuẩn chứ không giảm tải như chương trình cũ:

- **Kết nối tri thức (KNTT):** Đã dạy trước phần Tọa độ vectơ ở Tập 1 (Chương IV, Bài 10), nên Chương VII Tập 2 vào thẳng Đường thẳng (Bài 19 đến Bài 22).
- **Chân trời sáng tạo (CTST):** Tập 2, Chương IX (4 bài), bắt đầu từ Bài 1 Tọa độ vectơ rồi gộp phần Đường thẳng vào chung Bài 2.
- **Cánh diều (CD):** Tập 2, Chương VII (6 bài), tách kỹ Tọa độ và Biểu thức tọa độ ở hai bài đầu rồi sang Đường thẳng, Đường tròn và Ba đường conic.
- **Ranh giới chuẩn vs Chuyên đề:** SGK chuẩn chỉ học phương trình chính tắc và các yếu tố cơ bản ($a, b, c, p$, tiêu điểm, đỉnh, đường chuẩn parabol); các phần sâu hơn như tâm sai $e$ hay bán kính qua tiêu nằm ở Chuyên đề 3 (File 08).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi tab giải thích mạch tư duy tự nhiên trước, sau đó đi qua ba ví dụ từ cơ bản đến vận dụng cao gắn với bài toán thực tế.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Tọa độ vectơ và phương trình đường thẳng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố nhớ tách rời phương trình tổng quát và phương trình tham số như hai công thức xa lạ:
- Khi có **vectơ pháp tuyến $\vec{n} = (a; b)$** đi qua $M_0(x_0; y_0)$, mọi điểm $M(x; y)$ nằm trên đường thẳng tạo ra vectơ $\overrightarrow{M_0 M} = (x - x_0; y - y_0)$ vuông góc với $\vec{n}$, tức tích vô hướng bằng $0$: $a(x - x_0) + b(y - y_0) = 0$. Đó chính là nguồn gốc của phương trình tổng quát!
- Khi có **vectơ chỉ phương $\vec{u} = (u_1; u_2)$** đi qua $M_0(x_0; y_0)$, mỗi điểm $M$ trên đường được sinh ra bằng cách xuất phát từ $M_0$ rồi bước đi $t$ lần vectơ $\vec{u}$: $x = x_0 + u_1 t,\; y = y_0 + u_2 t$. Đặc biệt trong bài toán chuyển động đều (tàu, bão, máy bay), $t$ chính là thời gian và $\vec{u}$ là vectơ vận tốc!

Tương tự, công thức khoảng cách $d(M_0, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$ thực chất là độ dài hình chiếu vuông góc của $\overrightarrow{HM_0}$ lên phương pháp tuyến $\vec{n}$, còn công thức góc giữa hai đường thẳng luôn có **trị tuyệt đối $|\vec{n}_1 \cdot \vec{n}_2|$** ở tử số vì góc giữa hai đường thẳng luôn quy ước là góc nhọn hoặc vuông trong $[0^\circ; 90^\circ]$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hai điểm $A(1; 3)$ và $B(5; 1)$. Viết phương trình tổng quát đường trung trực $\Delta$ của đoạn thẳng $AB$.

:::step-walkthrough
::step{number="1" title="Tìm điểm đi qua và vectơ pháp tuyến của trung trực"}
Đường trung trực đi qua trung điểm $M$ của $AB$: $M\left(\frac{1+5}{2}; \frac{3+1}{2}\right) = (3; 2)$.
Vì $\Delta \perp AB$, đường thẳng $\Delta$ nhận chính $\overrightarrow{AB} = (5 - 1; 1 - 3) = (4; -2)$ làm vectơ pháp tuyến. Có thể rút gọn vectơ pháp tuyến cùng phương thành $\vec{n} = (2; -1)$ cho số nhỏ đẹp.
::
::step{number="2" title="Viết phương trình tổng quát"}
$$2(x - 3) - 1(y - 2) = 0 \Leftrightarrow 2x - y - 4 = 0.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính khoảng cách giữa hai đường thẳng song song $\Delta_1: x + 2y - 3 = 0$ và $\Delta_2: 2x + 4y + 5 = 0$, và viết phương trình các đường thẳng $\Delta$ song song với $\Delta_1$ sao cho $\Delta$ cách điểm $A(1; 2)$ một khoảng bằng $\sqrt{5}$.

:::step-walkthrough
::step{number="1" title="Đồng nhất hệ số (a; b) trước khi tính khoảng cách giữa hai đường song song"}
Đừng trừ trực tiếp $-3 - 5$ khi hệ số $(a; b)$ của $\Delta_1$ là $(1; 2)$ còn của $\Delta_2$ là $(2; 4)$! Nhân đôi phương trình $\Delta_1$ thành $2x + 4y - 6 = 0$. Bây giờ lấy khoảng cách từ một điểm bất kỳ trên $\Delta_1$ tới $\Delta_2$ chính là:
$$d(\Delta_1, \Delta_2) = \frac{|-6 - 5|}{\sqrt{2^2 + 4^2}} = \frac{11}{\sqrt{20}} = \frac{11\sqrt{5}}{10}.$$
::
::step{number="2" title="Tìm đường thẳng song song cách A một khoảng bằng căn 5"}
Vì $\Delta \parallel \Delta_1$, $\Delta$ có dạng $x + 2y + c = 0$ (với $c \neq -3$).
Theo điều kiện $d(A, \Delta) = \sqrt{5}$:
$$\frac{|1 + 2(2) + c|}{\sqrt{1^2 + 2^2}} = \sqrt{5} \Leftrightarrow |c + 5| = 5 \Leftrightarrow \left[\begin{matrix} c = 0 \\ c = -10 \end{matrix}\right.$$
Cả hai giá trị đều khác $-3$ nên có hai đường thẳng thỏa mãn: $x + 2y = 0$ và $x + 2y - 10 = 0$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử một điểm trên Delta_1 để xác nhận lại khoảng cách"}
Chọn điểm $P(3; 0) \in \Delta_1$ (vì $3 + 0 - 3 = 0$). Tính $d(P, \Delta_2) = \frac{|2(3) + 4(0) + 5|}{\sqrt{2^2 + 4^2}} = \frac{11}{\sqrt{20}} = \frac{11\sqrt{5}}{10}$. Khớp hoàn toàn!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên mặt phẳng tọa độ $Oxy$ (đơn vị trên mỗi trục là $1\text{ km}$), một trạm phát tín hiệu đặt tại đảo $I(2; 1)$ có tầm phủ sóng bán kính $R = 5\text{ km}$. Một con tàu xuất phát lúc $t = 0$ từ điểm $A(-4; -1)$ và chạy thẳng đều với vectơ vận tốc $\vec{v} = (3; 1)$ (đơn vị: $\text{km/giờ}$). Hỏi con tàu nằm trong vùng phủ sóng của trạm $I$ trong thời gian bao lâu (làm tròn đến hàng phần trăm giờ)?

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng phương trình tham số theo thời gian t"}
Tại thời điểm $t$ (giờ), vị trí con tàu là $M(-4 + 3t;\; -1 + t)$.
Tàu nằm trong vùng phủ sóng khi $IM \le 5 \Leftrightarrow IM^2 \le 25$:
$$(-4 + 3t - 2)^2 + (-1 + t - 1)^2 \le 25 \Leftrightarrow (3t - 6)^2 + (t - 2)^2 \le 25.$$
Nhận thấy $(3t - 6)^2 = 9(t - 2)^2$, nên bất phương trình gom cực gọn:
$$10(t - 2)^2 \le 25 \Leftrightarrow (t - 2)^2 \le 2{,}5 \Leftrightarrow 2 - \sqrt{2{,}5} \le t \le 2 + \sqrt{2{,}5}.$$
Thời gian tàu nằm trong vùng phủ sóng chính là độ dài khoảng thời gian từ lúc vào đến lúc ra:
$$\Delta t = (2 + \sqrt{2{,}5}) - (2 - \sqrt{2{,}5}) = 2\sqrt{2{,}5} = \sqrt{10} \approx 3{,}16\text{ giờ}.$$
::
::method-tab{title="Góc nhìn 2: Dùng độ dài dây cung đường tròn chia vận tốc"}
Quỹ đạo con tàu là đường thẳng $\Delta$ đi qua $A(-4; -1)$ có VTCP $\vec{v} = (3; 1)$, suy ra VTPT $\vec{n} = (1; -3)$:
$$\Delta: 1(x + 4) - 3(y + 1) = 0 \Leftrightarrow x - 3y + 1 = 0.$$
Khoảng cách từ tâm $I(2; 1)$ đến đường đi $\Delta$:
$$d(I, \Delta) = \frac{|2 - 3(1) + 1|}{\sqrt{1^2 + (-3)^2}} = 0.$$
Ồ! Tâm $I$ nằm ngay trên đường thẳng đi của tàu ($d = 0$), nên quãng đường tàu đi trong vùng tròn chính là đường kính $2R = 10\text{ km}$!
Tốc độ tàu là $|\vec{v}| = \sqrt{3^2 + 1^2} = \sqrt{10}\text{ km/giờ}$.
Vậy thời gian trong vùng phủ sóng là $\Delta t = \frac{10}{\sqrt{10}} = \sqrt{10} \approx 3{,}16\text{ giờ}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Đường tròn và tiếp tuyến đường tròn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đường tròn tâm $I(a; b)$ bán kính $R$ là tập hợp điểm có $IM^2 = R^2$, tức $(x - a)^2 + (y - b)^2 = R^2$. Khi khai triển ra dạng $x^2 + y^2 - 2ax - 2by + c = 0$, ta nhận ra ngay dạng đường tròn nhờ **hệ số của $x^2$ và $y^2$ bằng nhau** (chia hai vế cho hệ số đó trước khi đọc $a, b, c$), không có số hạng $xy$, và $R^2 = a^2 + b^2 - c$ bắt buộc phải **dương hẳn** ($a^2 + b^2 - c > 0$).

Khi viết **tiếp tuyến qua điểm $M(x_0; y_0)$ nằm ngoài đường tròn**, điều kiện hình học duy nhất là đường thẳng $\Delta$ cách tâm $I$ một khoảng đúng bằng bán kính: $d(I, \Delta) = R$. Hãy luôn viết $\Delta$ dưới dạng tổng quát $A(x - x_0) + B(y - y_0) = 0$ ($A^2 + B^2 > 0$) chứ đừng vội viết $y = k(x - x_0) + y_0$, vì nếu tiếp tuyến là đường thẳng đứng ($B = 0$), dạng hệ số góc $k$ sẽ làm mất trắng tiếp tuyến đó!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm tâm $I$ và bán kính $R$ của đường tròn $(C): 2x^2 + 2y^2 - 4x + 8y - 10 = 0$, và viết phương trình tiếp tuyến của $(C)$ tại điểm $M(0; 1)$.

:::step-walkthrough
::step{number="1" title="Chia hệ số chung về dạng chuẩn rồi đọc tâm và bán kính"}
Chia cả hai vế của $(C)$ cho $2$: $x^2 + y^2 - 2x + 4y - 5 = 0$.
Lấy hệ số của $x$ và $y$ chia cho $-2$: tâm $I(1; -2)$.
Bán kính $R = \sqrt{1^2 + (-2)^2 - (-5)} = \sqrt{1 + 4 + 5} = \sqrt{10}$.
::
::step{number="2" title="Viết tiếp tuyến tại điểm M(0; 1) thuộc đường tròn"}
Kiểm tra: $IM^2 = (0 - 1)^2 + (1 + 2)^2 = 1 + 9 = 10 = R^2$, nên $M \in (C)$.
Tiếp tuyến tại $M$ đi qua $M(0; 1)$ và vuông góc với bán kính $IM$, tức nhận $\overrightarrow{IM} = (-1; 3)$ làm vectơ pháp tuyến:
$$-1(x - 0) + 3(y - 1) = 0 \Leftrightarrow x - 3y + 3 = 0.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho đường tròn $(C): (x - 1)^2 + (y - 2)^2 = 9$ và điểm $M(4; 5)$. Viết phương trình tất cả các tiếp tuyến của $(C)$ đi qua $M$.

:::step-walkthrough
::step{number="1" title="Kiểm tra vị trí M và đặt phương trình tổng quát tránh mất đường đứng"}
Đường tròn có tâm $I(1; 2)$, bán kính $R = 3$. Có $IM = \sqrt{3^2 + 3^2} = 3\sqrt{2} > 3$, nên $M$ nằm ngoài $(C)$ (chắc chắn có đúng $2$ tiếp tuyến).
Gọi tiếp tuyến $\Delta$ đi qua $M(4; 5)$ dạng $A(x - 4) + B(y - 5) = 0 \Leftrightarrow Ax + By - 4A - 5B = 0$ (với $A^2 + B^2 > 0$).
::
::step{number="2" title="Giải điều kiện d(I, Delta) = R"}
$$\frac{|A(1) + B(2) - 4A - 5B|}{\sqrt{A^2 + B^2}} = 3 \Leftrightarrow |-3A - 3B| = 3\sqrt{A^2 + B^2} \Leftrightarrow |A + B| = \sqrt{A^2 + B^2}.$$
Bình phương hai vế: $A^2 + 2AB + B^2 = A^2 + B^2 \Leftrightarrow 2AB = 0 \Leftrightarrow A = 0$ hoặc $B = 0$.
- Với $A = 0$, chọn $B = 1$: tiếp tuyến ngang $y - 5 = 0 \Leftrightarrow y = 5$.
- Với $B = 0$, chọn $A = 1$: tiếp tuyến đứng $x - 4 = 0 \Leftrightarrow x = 4$. (Nếu dùng hệ số góc $k$ ngay từ đầu thì nghiệm $B = 0$ này đã bị rơi mất!).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nhìn hình học để thấy ngay hai tiếp tuyến ở Ví dụ 2"}
Tâm $I(1; 2)$, bán kính $R = 3$, nên đường tròn tiếp xúc với đường thẳng đứng $x = 1 + 3 = 4$ và đường thẳng ngang $y = 2 + 3 = 5$. Hai đường này giao nhau đúng tại $M(4; 5)$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Mức độ VD/VDC).** Trong mặt phẳng $Oxy$, cho đường tròn $(C): (x - 1)^2 + (y + 2)^2 = 10$ và đường thẳng $\Delta: x + y - 4 = 0$. Gọi $M$ là điểm thuộc đường thẳng $\Delta$. Từ $M$ kẻ hai tiếp tuyến $MA, MB$ đến $(C)$ ($A, B$ là các tiếp điểm). Tìm giá trị nhỏ nhất của độ dài đoạn $AB$ (làm tròn đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Hệ thức lượng tam giác vuông IAM"}
Tâm $I(1; -2)$, $R = \sqrt{10}$. Khoảng cách $d(I, \Delta) = \frac{|1 - 2 - 4|}{\sqrt{2}} = \frac{5}{\sqrt{2}}$. Vì $d^2 = 12{,}5 > R^2 = 10$, $\Delta$ nằm hẳn ngoài $(C)$.
Gọi $H$ là giao điểm $IM$ và $AB$, ta có $IM \perp AB$ tại trung điểm $H$ của $AB$.
Trong tam giác $IAM$ vuông tại $A$ có đường cao $AH$:
$$AH = \frac{IA \cdot MA}{IM} = \frac{R\sqrt{IM^2 - R^2}}{IM} = R\sqrt{1 - \frac{R^2}{IM^2}} \Rightarrow AB = 2R\sqrt{1 - \frac{R^2}{IM^2}}.$$
Vì $AB$ tăng khi $IM$ tăng, $AB$ nhỏ nhất khi $IM$ nhỏ nhất, tức $IM_{\min} = d(I, \Delta) = \frac{5}{\sqrt{2}}$ ($IM_{\min}^2 = \frac{25}{2}$). Thay số:
$$AB_{\min} = 2\sqrt{10}\sqrt{1 - \frac{10}{25/2}} = 2\sqrt{10}\cdot\frac{1}{\sqrt{5}} = 2\sqrt{2} \approx 2{,}83.$$
::
::method-tab{title="Góc nhìn 2: Phương trình dây tiếp điểm AB (đường đối cực)"}
Với $M(x_0; y_0)$ nằm ngoài $(C)$, đường thẳng đi qua hai tiếp điểm $A, B$ có phương trình phân đôi tọa độ:
$$(x_0 - 1)(x - 1) + (y_0 + 2)(y + 2) = 10.$$
Khoảng cách từ tâm $I(1; -2)$ đến đường thẳng $AB$ là:
$$d(I, AB) = \frac{|-10|}{\sqrt{(x_0 - 1)^2 + (y_0 + 2)^2}} = \frac{10}{IM}.$$
Áp dụng công thức độ dài dây cung:
$$AB = 2\sqrt{R^2 - d^2(I, AB)} = 2\sqrt{10 - \frac{100}{IM^2}}.$$
Với $IM_{\min}^2 = 12{,}5$, thu được ngay $AB_{\min} = 2\sqrt{10 - \frac{100}{12{,}5}} = 2\sqrt{2} \approx 2{,}83$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Ba đường conic (Elip, Hypebol, Parabol)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Để không bao giờ nhầm lẫn giữa Elip và Hypebol, chỉ cần nhớ một câu ngắn gọn về **ai là cạnh huyền lớn nhất**:
- Trong **Elip** ($\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ với $a > b > 0$): hình elip đóng kín trong hình chữ nhật $2a \times 2b$, hai tiêu điểm $F_1(-c; 0), F_2(c; 0)$ nằm hẳn **bên trong** hai đỉnh $(\pm a; 0)$, nên **$a$ lớn nhất**: $a^2 = b^2 + c^2$.
- Trong **Hypebol** ($\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$): hai nhánh hypebol mở ra ngoài hai đỉnh $(\pm a; 0)$ ôm lấy hai tiêu điểm $F_1(-c; 0), F_2(c; 0)$ nằm xa hơn nữa, nên **$c$ lớn nhất**: $c^2 = a^2 + b^2$.
- Trong **Parabol chính tắc** ($y^2 = 2px$, $p > 0$): đỉnh ở gốc $O(0; 0)$, trục đối xứng là tia $Ox$ dương, tiêu điểm ở $F\left(\frac{p}{2}; 0\right)$ và đường chuẩn thẳng đứng ở bên trái $\Delta: x = -\frac{p}{2}$ (khoảng cách từ $F$ tới $\Delta$ đúng bằng $p$). Chú ý nếu gặp hệ số trước $x$ là $8$, thì $2p = 8 \Rightarrow p = 4$ chứ không phải $p = 8$!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm tọa độ các tiêu điểm, tiêu cự và các yếu tố cơ bản của:
1. Elip $(E): \frac{x^2}{25} + \frac{y^2}{9} = 1$.
2. Hypebol $(H): \frac{x^2}{16} - \frac{y^2}{9} = 1$.
3. Parabol $(P): y^2 = 8x$.

:::step-walkthrough
::step{number="1" title="Đọc các yếu tố của Elip và Hypebol (phân biệt rõ ai là a, ai là c)"}
- Với $(E)$: $a^2 = 25 \Rightarrow a = 5$, $b^2 = 9 \Rightarrow b = 3$. Vì $a$ lớn nhất nên $c = \sqrt{25 - 9} = 4$. Độ dài trục lớn $2a = 10$, trục nhỏ $2b = 6$, tiêu cự $2c = 8$, hai tiêu điểm $F_1(-4; 0), F_2(4; 0)$.
- Với $(H)$: $a^2 = 16 \Rightarrow a = 4$, $b^2 = 9 \Rightarrow b = 3$. Vì $c$ lớn nhất nên $c = \sqrt{16 + 9} = 5$. Độ dài trục thực $2a = 8$, trục ảo $2b = 6$, tiêu cự $2c = 10$, hai tiêu điểm $F_1(-5; 0), F_2(5; 0)$.
::
::step{number="2" title="Đọc tham số tiêu p của Parabol"}
Với $(P): y^2 = 8x = 2px \Rightarrow 2p = 8 \Rightarrow p = 4$.
Tiêu điểm là $F\left(\frac{p}{2}; 0\right) = (2; 0)$ và đường chuẩn là $\Delta: x = -\frac{p}{2} = -2$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một hầm đường bộ có mặt cắt ngang hình **nửa elip** rộng $16\text{ m}$ ở mặt đường và cao $6\text{ m}$ tại tâm hầm. Một xe tải rộng $4\text{ m}$ chạy sát mép phải của làn đường bên phải (tức một mép xe nằm ngay vạch tim đường $x = 0$, mép kia ở $x = 4$). Hỏi xe tải có chiều cao tối đa bao nhiêu mét để đi qua hầm không chạm trần (làm tròn đến hàng phần trăm)?

:::step-walkthrough
::step{number="1" title="Đặt hệ trục Oxy và lập phương trình nửa elip"}
Đặt gốc $O$ tại trung điểm mặt đường (vạch tim đường), trục $Ox$ nằm dọc mặt đường, trục $Oy$ hướng thẳng đứng lên đỉnh hầm.
Vì cả bề rộng mặt đường là $2a = 16\text{ m}$ nên bán trục lớn $a = 8\text{ m}$ (rất hay nhầm thành $16$!).
Vì đỉnh hầm cao $6\text{ m}$ nên bán trục nhỏ $b = 6\text{ m}$.
Phương trình elip là $\frac{x^2}{64} + \frac{y^2}{36} = 1$ (lấy $y \ge 0$).
::
::step{number="2" title="Tính chiều cao trần hầm tại mép ngoài của xe tải (x = 4)"}
Vì xe chạy từ $x = 0$ đến $x = 4$, điểm thấp nhất của vòm phía trên nóc xe rơi vào mép ngoài $x = 4$. Thay $x = 4$ vào phương trình elip:
$$\frac{4^2}{64} + \frac{y^2}{36} = 1 \Leftrightarrow \frac{1}{4} + \frac{y^2}{36} = 1 \Leftrightarrow \frac{y^2}{36} = \frac{3}{4} \Leftrightarrow y^2 = 27 \Rightarrow y = 3\sqrt{3} \approx 5{,}20\text{ m}.$$
Vậy xe tải cần thấp hơn $5{,}20\text{ m}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề cho chảo thu sóng vệ tinh parabol rộng 2m, sâu 0,25m thì đặt đầu thu ở đâu?"}
Đặt đỉnh chảo ở $O(0; 0)$, trục đối xứng là $Ox$, mép vành chảo rộng $2\text{ m}$ tức $y = \pm 1$ khi $x = 0{,}25$. Thay vào $y^2 = 2px \Rightarrow 1^2 = 2p(0{,}25) \Rightarrow 2p = 4 \Rightarrow p = 2$. Đầu thu đặt tại tiêu điểm $F\left(\frac{p}{2}; 0\right) = (1; 0)$, tức cách đỉnh chảo $1\text{ m}$ trên trục đối xứng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên biển có hai trạm phát tín hiệu vô tuyến $F_1(-50; 0)$ và $F_2(50; 0)$ (đơn vị trên trục tọa độ là $\text{km}$). Một con tàu $M$ nhận tín hiệu từ $F_1$ sớm hơn từ $F_2$ là $0{,}0002\text{ giây}$. Biết vận tốc truyền sóng vô tuyến là $c_0 = 300\,000\text{ km/s}$.
a) Lập phương trình quỹ đạo chứa vị trí tàu $M$.
b) Nếu tàu $M$ đang đi trên đường thẳng $y = 40$ (nhưng ở nhánh gần $F_1$ hơn), hãy tìm tọa độ của tàu $M$ (làm tròn đến hàng phần chục).

:::method-compare
::method-tab{title="Góc nhìn 1: Đưa về định nghĩa Hypebol và chốt đúng nhánh gần F1"}
Chênh lệch khoảng cách từ tàu $M$ tới hai trạm là:
$$MF_2 - MF_1 = c_0 \cdot \Delta t = 300\,000 \cdot 0{,}0002 = 60\text{ km}.$$
Vì hiệu khoảng cách không đổi và $MF_2 > MF_1$, điểm $M$ nằm trên **nhánh trái** (gần $F_1$, tức $x < 0$) của hypebol có:
- $2a = 60 \Rightarrow a = 30$.
- $c = 50$ (từ tọa độ $F_1(-50; 0)$ và $F_2(50; 0)$).
- $b^2 = c^2 - a^2 = 50^2 - 30^2 = 1600 \Rightarrow b = 40$.
Vậy phương trình quỹ đạo chứa $M$ là nhánh $x < 0$ của hypebol $(H): \frac{x^2}{900} - \frac{y^2}{1600} = 1$.
::
::method-tab{title="Góc nhìn 2: Tìm tọa độ tàu M khi biết tung độ y = 40"}
Thay $y = 40$ vào phương trình hypebol $(H)$:
$$\frac{x^2}{900} - \frac{40^2}{1600} = 1 \Leftrightarrow \frac{x^2}{900} - 1 = 1 \Leftrightarrow \frac{x^2}{900} = 2 \Leftrightarrow x^2 = 1800.$$
Do tàu nhận tín hiệu từ $F_1$ sớm hơn nên tàu ở gần $F_1$ hơn ($x < 0$):
$$x = -30\sqrt{2} \approx -42{,}4\text{ km}.$$
Vậy tọa độ của tàu là $M(-42{,}4;\; 40)$. (Kiểm tra nhanh: $MF_1 = \sqrt{(-42{,}43 + 50)^2 + 40^2} \approx 40{,}71$, $MF_2 = \sqrt{(-42{,}43 - 50)^2 + 40^2} \approx 100{,}71$, hiệu đúng bằng $60\text{ km}$!).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 7 nhiều công thức tọa độ rất dễ bấm nhầm dấu hoặc nhầm tên tham số. Em hãy rà nhanh bốn điểm sau khi làm bài:

::trap-alert{title="Vướng 1: Quên chia hệ số chung của x^2, y^2 và quên kiểm tra điều kiện R^2 > 0"}
Thấy $2x^2 + 2y^2 - 4x + 8y - 10 = 0$, nhiều bạn vội lấy $-4$ và $8$ chia cho $-2$ ra tâm $I(2; -4)$ mà quên bước đầu tiên là **chia toàn bộ phương trình cho $2$** để hệ số của $x^2, y^2$ đúng bằng $1$. Tương tự, với bài tìm $m$ để phương trình là đường tròn, luôn kiểm tra $a^2 + b^2 - c > 0$ chặt (nếu $= 0$ thì phương trình chỉ còn một điểm duy nhất, không phải đường tròn).
::

::trap-alert{title="Vướng 2: Bỏ sót tiếp tuyến thẳng đứng khi gọi hệ số góc k"}
Nếu gọi đường thẳng qua $M(x_0; y_0)$ dạng $y = k(x - x_0) + y_0$ rồi giải phương trình theo $k$ mà chỉ ra đúng $1$ nghiệm $k$, rất nhiều bạn kết luận chỉ có $1$ tiếp tuyến. Thực ra tiếp tuyến thứ hai bị ẩn đi chính là đường thẳng đứng $x = x_0$ (không có hệ số góc $k$!). Cách tự gỡ: luôn dùng dạng tổng quát $A(x - x_0) + B(y - y_0) = 0$ ($A^2 + B^2 > 0$), giải ra đồng nhất bậc hai theo $A, B$ để không bao giờ rớt trường hợp $B = 0$.
::

::trap-alert{title="Vướng 3: Không đồng nhất (a; b) trước khi tính khoảng cách hai đường song song"}
Với $\Delta_1: x + 2y - 3 = 0$ và $\Delta_2: 2x + 4y + 5 = 0$, nếu lấy ngay $\frac{|-3 - 5|}{\sqrt{1^2 + 2^2}}$ là sai hoàn toàn. Cách tự gỡ: hoặc nhân hệ số của $\Delta_1$ lên cho giống hệt $\Delta_2$ trước khi lấy $|c_1 - c_2|$, hoặc an toàn nhất là lấy đại một điểm $P(3; 0) \in \Delta_1$ rồi tính $d(P, \Delta_2)$ bằng công thức điểm đến đường thẳng quen thuộc.
::

::trap-alert{title="Vướng 4: Nhầm đường kính 2a với bán trục a, nhầm p với 2p, và lẫn c^2 giữa Elip với Hypebol"}
Hầm rộng $16\text{ m}$ thì $a = 8$ (không phải $16$); Parabol $y^2 = 8x$ thì $2p = 8 \Rightarrow p = 4 \Rightarrow F(2; 0)$ (không phải $F(4; 0)$); Elip đóng kín nên $a$ lớn nhất ($a^2 = b^2 + c^2$), Hypebol mở ra ngoài nên $c$ lớn nhất ($c^2 = a^2 + b^2$). Cách tự gỡ: vẽ nháp nhanh hình elip/hypebol với hai chấm tiêu điểm $F_1, F_2$ là thấy ngay $F$ nằm trong hay nằm ngoài đỉnh $a$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `StemMarkdownRenderer` (`\vec{n}`, `\vec{u}`, `\overrightarrow{AB}`, `\frac{x^2}{a^2}`, `\begin{cases}`, `\Delta`, `\perp`, `\parallel`, `\widehat{AMB}`), `ComarkMarkdownRenderer`, và `math-2d` (tuy nhiên `math-2d` hiện chỉ vẽ được $y = f(x)$, không vẽ được đường đứng $x = x_0$, phương trình ẩn đường tròn, elip, hypebol, hay parabol ngang $y^2 = 2px$).
- **Khối mới ưu tiên cao (`analytic-2d` fence) và `ConicConstructionLab`:** Hỗ trợ vẽ nguyên gốc đường thẳng $ax + by + c = 0$, đường tròn `(center, radius)`, Elip/Hypebol `(center, a, b)` kèm tiêu điểm $F_1, F_2$ và tiệm cận, Parabol `(vertex, p, orientation)` kèm đường chuẩn, tiếp tuyến từ điểm ngoài và góc vuông tiếp điểm. Bắt buộc khóa `aspectRatio: 1:1` trên mọi màn hình để đường tròn không bị méo thành elip.
- **Vá parser `stem-math-tokens.ts`:** Thêm `\mathcal{P}, \mathcal{E}, \mathcal{H}, \mathcal{C}`, `\begin{aligned}` và ngoặc kéo giãn `\left| ... \right|`.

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

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần II Đúng/Sai hoặc Phần III Trả lời ngắn về ứng dụng thực tế đường tròn (vùng phủ sóng, đường đi tàu tránh bão), elip (đường hầm, mái vòm), hypebol (định vị LORAN, tháp làm mát), parabol (chảo vệ tinh). | TH đến VDC | Phiên bản 2D song hành hoàn chỉnh với Chương Tọa độ không gian $Oxyz$ Toán 12. |
| ĐGNL ĐHQG Hà Nội (HSA) | Lập phương trình đường thẳng, đường tròn, tiếp tuyến; tính góc, khoảng cách; bài toán thực tế ba đường conic. | NB đến VD | Chiếm tỷ trọng cao nhất trong mảng Hình học phẳng HSA. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán định vị tọa độ thực tế (khoảng cách trạm phát, gặp nhau trên bản đồ $Oxy$, elip và parabol ứng dụng). | TH đến VD | Gắn với năng lực đọc bản đồ tọa độ và mô hình hóa 2D. |
| ĐGTD ĐHBK Hà Nội (TSA) | Cực trị tọa độ đường tròn/đường thẳng (dây tiếp điểm $AB$, tiếp tuyến tạo góc), giao điểm đường thẳng với ba đường conic, bài toán quang học. | VD đến VDC | Nối thẳng sang Hình học giải tích và Cơ kỹ thuật đại học. |

- **Khung sinh đề biến thể:** (1) Tiếp tuyến từ $M \in \Delta$ đến $(C)$ xoay 4 mục tiêu tại cùng hình chiếu $M_0$ ($MA$ min, $AB$ min, $\widehat{AMB}$ max, diện tích $MAIB$ min); (2) Công trình thực tế Elip/Hypebol hỏi xuôi và hỏi ngược; (3) Tàu/bão chuyển động tham số $M(x_0 + v_x t; y_0 + v_y t)$ qua vùng tròn tâm $I$ bán kính $R$.

### Điểm mù kỹ thuật cần lưu ý

1. **Cầu nối liên kết dọc từ $Oxy$ (lớp 10) lên $Oxyz$ (lớp 12):** Gắn ánh xạ 2D sang 3D trong metadata chương để học sinh lớp 12 hổng $Oxyz$ quay lại ôn đúng vi kỹ năng ở Toán 10.
2. **Xung đột phương trình Parabol giữa Chương 3 ($y = ax^2 + bx + c$) và Chương 7 ($y^2 = 2px$):** Giải thích rõ hai hệ quy chiếu chỉ xoay nhau $90^\circ$ và cung cấp cặp công thức tiêu điểm tương ứng ($F(0; \frac{1}{4a})$ và $F(\frac{p}{2}; 0)$).
3. **Tỷ lệ khung hình 1:1 bắt buộc trên `analytic-2d` và `math-2d`:** Khóa `aspectRatio: 1:1` trên cả điện thoại 375px.
4. **Khai thác ý nghĩa thời gian $t$ của phương trình tham số đường thẳng:** Giúp giải nhanh bài toán chuyển động trong đề THPT 2025.
5. **Tách sạch ranh giới Chương 7 chuẩn và Chuyên đề 3 (File 08):** Không đưa tâm sai $e$ hay bán kính qua tiêu vào bài kiểm tra cuối kỳ 2 đại trà.
