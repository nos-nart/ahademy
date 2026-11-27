---
topicId: math-12-ch05-phuong-phap-toa-do-oxyz
subject: math
grade: 12
chapterNumber: 5
title: Phương pháp tọa độ trong không gian Oxyz
gdpt2018Textbooks:
  kntt: "Chương V (Bài 14 đến Bài 17): Phương trình mặt phẳng, đường thẳng, mặt cầu"
  ctst: "Chương V (Bài 1 đến Bài 3): Phương trình mặt phẳng, đường thẳng, mặt cầu"
  cd: "Chương V (Bài 1 đến Bài 3): Phương trình mặt phẳng, đường thẳng, mặt cầu trong không gian"
examWeight:
  thptQuocGia: "20% đến 25% tổng điểm (thường 3 câu Phần I, 1 câu Phần II Đúng/Sai về radar hoặc quỹ đạo 3D, 1 đến 2 câu Phần III Trả lời ngắn về khoảng cách, góc hoặc cực trị Oxyz)"
  hsa: "16% đến 20% phần Tư duy định lượng"
  vact: "12% đến 15% phần Toán học"
  tsa: "16% đến 20% phần Tư duy Toán học"
estimatedStudyHours: 24
prerequisites:
  - math-10-ch07-phuong-phap-toa-do-oxy
  - math-11-ch07-quan-he-vuong-goc-khong-gian
  - math-12-ch02-vecto-he-toa-do-oxyz
unlocks:
  - university-linear-algebra-analytic-geometry
  - computer-graphics-3d-raycasting
---

# Chương 5: Phương pháp tọa độ trong không gian Oxyz

## 1. Bắt đầu nhẹ nhàng: Khi hình học không gian hóa thành những phép tính đại số gọn gàng

Ở lớp 11, chỉ cần đề bài hỏi khoảng cách giữa hai đường thẳng chéo nhau hay góc giữa mặt bên với mặt đáy, nhiều bạn đã phải loay hoay kẻ hàng loạt đường phụ vuông góc. Chương 5 lớp 12 giống như một chiếc kính vạn năng giúp em giải thoát khỏi nỗi sợ vẽ hình không gian: toàn bộ mặt phẳng, đường thẳng và mặt cầu được mã hóa thành phương trình với ba đối tượng rất dễ hình dung:

- **Mặt phẳng $(P): Ax + By + Cz + D = 0$:** hãy tưởng tượng một chiếc bàn phẳng. Để cố định độ nghiêng của mặt bàn, ta cắm thẳng góc vào mặt bàn một cây cột gọi là **vectơ pháp tuyến** $\vec{n} = (A; B; C)$. Bất kỳ mũi tên nào nằm trên mặt bàn đều vuông góc với cây cột đó.
- **Đường thẳng $d$:** giống như đường bay thẳng đều của một chiếc máy bay. Chỉ cần biết điểm xuất phát $M_0(x_0; y_0; z_0)$ và vectơ vận tốc (gọi là **vectơ chỉ phương** $\vec{u} = (a; b; c)$), tại thời điểm $t$ máy bay đứng đúng ở $(x_0 + at;\ y_0 + bt;\ z_0 + ct)$.
- **Mặt cầu $(S)$:** là ranh giới phủ sóng của một trạm radar đặt tại tâm $I(a; b; c)$ với bán kính phủ sóng $R$.

Khi đã có phương trình, hai công cụ tích vô hướng và **tích có hướng** $[\vec{u}, \vec{v}]$ (lần đầu xuất hiện ở Chương 5 theo chuẩn GDPT 2018) sẽ thay thế toàn bộ thao tác dựng đường phụ, biến những bài toán khoảng cách, góc và radar 3D thành vài phép nhân cộng chính xác tuyệt đối.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều đưa khái niệm **tích có hướng** $[\vec{u}, \vec{v}]$ vào bài Phương trình mặt phẳng ở Chương 5 (thay vì dạy từ Chương 2), và đẩy mạnh các bài toán gắn thực tế 3D (radar không lưu, đường bay, mái vòm, trạm phát sóng).

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 4 bài (Bài 14 Mặt phẳng; Bài 15 Đường thẳng; Bài 16 Công thức tính góc; Bài 17 Mặt cầu). | 3 bài (Bài 1 Mặt phẳng; Bài 2 Đường thẳng; Bài 3 Mặt cầu, gộp góc vào Bài 2). | 3 bài (Bài 1 Mặt phẳng; Bài 2 Đường thẳng và góc; Bài 3 Mặt cầu). |
| Giới thiệu tích có hướng | Gọi là "vectơ vuông góc với hai vectơ cho trước" ký hiệu $[\vec{u}, \vec{v}]$ trong Bài 14. | Trình bày công thức định thức cấp 2 cho $[\vec{u}, \vec{v}]$ ngay ở phần cặp VTCP mặt phẳng. | Nhấn mạnh quy tắc tính nhanh 3 định thức con và thử lại bằng tích vô hướng bằng $0$. |
| Bài toán thực tế | Vùng phủ sóng radar, tia sáng chiếu xuống mặt phẳng, độ dốc đường hầm. | Quỹ đạo tàu ngầm, định vị vệ tinh GPS, thiết kế mái vòm cầu. | Trạm BTS, đường bay cắt không phận, góc nghiêng tấm pin mặt trời. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ bên dưới đi từ việc làm chủ phương trình cơ bản (Dạng 1 đến 3), sang kỹ thuật tọa độ hóa hình không gian cổ điển (Dạng 4) và cực trị $Oxyz$ (Dạng 5).

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Mặt phẳng, đoạn chắn và khoảng cách" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Để viết phương trình một mặt phẳng $(P)$, em luôn cần đúng hai thứ: **một điểm đi qua** và **một vectơ pháp tuyến $\vec{n} = (A; B; C)$ vuông góc với $(P)$**. Nếu đề chưa cho sẵn $\vec{n}$ mà cho hai hướng nằm trong hoặc song song với mặt phẳng (cặp vectơ chỉ phương $\vec{u}, \vec{v}$), phép **tích có hướng $[\vec{u}, \vec{v}]$** tự động tạo ra một cây cột vuông góc với cả hai hướng đó để làm ngay vectơ pháp tuyến.

Khi mặt phẳng cắt ba trục tọa độ tại $A(a; 0; 0)$, $B(0; b; 0)$, $C(0; 0; c)$ ($a, b, c \neq 0$), dạng phương trình đoạn chắn $\frac{x}{a} + \frac{y}{b} + \frac{z}{c} = 1$ giúp đọc thẳng ba giao điểm và liên kết mượt mà với bài toán cực trị thể tích $V_{OABC} = \frac{1}{6}|abc|$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong không gian $Oxyz$, viết phương trình mặt phẳng $(P)$ đi qua $M(1; -2; 3)$ và nhận $\vec{n} = (2; -1; 4)$ làm vectơ pháp tuyến. Tính khoảng cách từ điểm $A(3; 0; 1)$ đến mặt phẳng $(P)$.

:::step-walkthrough
::step{number="1" title="Viết phương trình tổng quát mặt phẳng $(P)$"}
Áp dụng $A(x - x_0) + B(y - y_0) + C(z - z_0) = 0$:
$$2(x - 1) - 1(y + 2) + 4(z - 3) = 0 \Leftrightarrow 2x - y + 4z - 16 = 0.$$
::
::step{number="2" title="Tính khoảng cách từ $A$ đến $(P)$"}
$$d(A, (P)) = \frac{|2(3) - 0 + 4(1) - 16|}{\sqrt{2^2 + (-1)^2 + 4^2}} = \frac{|-6|}{\sqrt{21}} = \frac{6}{\sqrt{21}} = \frac{2\sqrt{21}}{7}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong không gian $Oxyz$, viết phương trình mặt phẳng $(P)$ đi qua điểm $M(1; 2; 3)$ và cắt ba tia $Ox, Oy, Oz$ lần lượt tại $A, B, C$ sao cho $M$ là trọng tâm của tam giác $ABC$.

:::step-walkthrough
::step{number="1" title="Đặt tọa độ ba điểm cắt trên ba tia dương"}
Gọi $A(a; 0; 0)$, $B(0; b; 0)$, $C(0; 0; c)$ với $a, b, c > 0$.
Phương trình $(P)$ theo đoạn chắn là $\frac{x}{a} + \frac{y}{b} + \frac{z}{c} = 1$.
::
::step{number="2" title="Tìm $a, b, c$ từ tọa độ trọng tâm và viết phương trình"}
Vì $M(1; 2; 3)$ là trọng tâm tam giác $ABC$:
$$x_M = \frac{a + 0 + 0}{3} = 1 \Rightarrow a = 3;\quad y_M = \frac{b}{3} = 2 \Rightarrow b = 6;\quad z_M = \frac{c}{3} = 3 \Rightarrow c = 9.$$
Thay vào phương trình đoạn chắn: $\frac{x}{3} + \frac{y}{6} + \frac{z}{9} = 1 \Leftrightarrow 6x + 3y + 2z - 18 = 0$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong không gian $Oxyz$, mặt phẳng $(P)$ đi qua điểm $M(1; 2; 3)$ và cắt ba tia $Ox, Oy, Oz$ tại ba điểm phân biệt $A, B, C$. Tìm giá trị nhỏ nhất của thể tích khối tứ diện $OABC$ và viết phương trình mặt phẳng $(P)$ tương ứng.

:::method-compare
::method-tab{title="Góc nhìn 1: Bất đẳng thức AM-GM trên phương trình đoạn chắn"}
Gọi $A(a; 0; 0)$, $B(0; b; 0)$, $C(0; 0; c)$ với $a, b, c > 0$. Do $M(1; 2; 3) \in (P)$ nên:
$$\frac{1}{a} + \frac{2}{b} + \frac{3}{c} = 1.$$
Áp dụng bất đẳng thức AM-GM cho ba số dương $\frac{1}{a}, \frac{2}{b}, \frac{3}{c}$:
$$1 = \frac{1}{a} + \frac{2}{b} + \frac{3}{c} \ge 3\sqrt[3]{\frac{6}{abc}} \Rightarrow \frac{6}{abc} \le \frac{1}{27} \Rightarrow abc \ge 162.$$
Vì $OA, OB, OC$ đôi một vuông góc tại $O$, thể tích khối tứ diện $OABC$ là:
$$V_{OABC} = \frac{1}{6}abc \ge \frac{162}{6} = 27.$$
Dấu bằng xảy ra khi $\frac{1}{a} = \frac{2}{b} = \frac{3}{c} = \frac{1}{3}$, tức $a = 3, b = 6, c = 9$. Khi đó $(P): 6x + 3y + 2z - 18 = 0$.
::
::method-tab{title="Góc nhìn 2: Điểm tựa trọng tâm trong trực giác hình học"}
Khi mặt phẳng $(P)$ bập bênh quanh điểm tựa cố định $M(1; 2; 3)$, một góc bị hạ xuống gần $O$ thì hai góc kia phải vươn xa ra. Trạng thái cân bằng để phần thể tích bị cắt $OABC$ đạt cực tiểu xảy ra đúng lúc **điểm tựa $M$ là trọng tâm của mặt cắt tam giác $ABC$**.
Từ trọng tâm suy ngay ra $a = 3x_M = 3$, $b = 3y_M = 6$, $c = 3z_M = 9$, cho thể tích $V_{\min} = \frac{1}{6}(3 \cdot 6 \cdot 9) = 27$ và phương trình $6x + 3y + 2z - 18 = 0$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Đường thẳng, hình chiếu và chùm mặt phẳng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mọi bài toán giao điểm hay hình chiếu lên đường thẳng $d$ đều trở nên rất gọn nhờ một kỹ thuật duy nhất: **tham số hóa tọa độ điểm cần tìm theo đúng một biến $t$**. Khi đã đặt $H(x_0 + at;\ y_0 + bt;\ z_0 + ct)$, điều kiện $H$ thuộc mặt phẳng $(P)$ hay điều kiện $\overrightarrow{MH} \perp \vec{u}_d$ lập tức trở thành một phương trình bậc nhất một ẩn $t$ giải trong 10 giây.

Còn bộ ba công thức **góc** trong không gian chỉ cần nhớ duy nhất một ngoại lệ:
- Đường với Đường, Mặt với Mặt: dùng $\cos$.
- **Đường với Mặt:** dùng **$\sin$** ($\sin(d, (P)) = \frac{|\vec{u}_d \cdot \vec{n}_P|}{|\vec{u}_d||\vec{n}_P|}$), vì góc giữa đường thẳng và mặt phẳng phụ với góc giữa đường thẳng và vectơ pháp tuyến!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong không gian $Oxyz$, cho đường thẳng $d: \frac{x - 1}{2} = \frac{y + 2}{-1} = \frac{z}{2}$ và mặt phẳng $(P): 2x + y - 2z + 5 = 0$. Tìm tọa độ giao điểm $I$ của $d$ và $(P)$, đồng thời tính $\sin$ góc giữa $d$ và $(P)$.

:::step-walkthrough
::step{number="1" title="Chuyển sang dạng tham số để tìm giao điểm $I$"}
Đặt $\frac{x - 1}{2} = \frac{y + 2}{-1} = \frac{z}{2} = t \Rightarrow I(1 + 2t;\ -2 - t;\ 2t)$.
Thay vào phương trình $(P)$:
$$2(1 + 2t) + (-2 - t) - 2(2t) + 5 = 0 \Leftrightarrow -t + 5 = 0 \Leftrightarrow t = 5.$$
Suy ra giao điểm $I(11; -7; 10)$.
::
::step{number="2" title="Tính $\sin$ góc giữa đường thẳng và mặt phẳng"}
Ta có $\vec{u}_d = (2; -1; 2)$ và $\vec{n}_P = (2; 1; -2)$. Áp dụng công thức góc với $\sin$:
$$\sin(d, (P)) = \frac{|2(2) + (-1)(1) + 2(-2)|}{\sqrt{2^2 + (-1)^2 + 2^2}\cdot\sqrt{2^2 + 1^2 + (-2)^2}} = \frac{|-1|}{3 \cdot 3} = \frac{1}{9}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong không gian $Oxyz$, tìm hình chiếu vuông góc $H$ của điểm $M(2; -1; 3)$ lên đường thẳng $d: \begin{cases} x = 1 + t \\ y = 2 - t \\ z = 2t \end{cases}$ và tính khoảng cách từ $M$ đến $d$.

:::step-walkthrough
::step{number="1" title="Tham số hóa $H \in d$ và giải điều kiện vuông góc"}
Vì $H \in d$, ta đặt $H(1 + t;\ 2 - t;\ 2t)$. Khi đó $\overrightarrow{MH} = (t - 1;\ 3 - t;\ 2t - 3)$.
Đường thẳng $d$ có vectơ chỉ phương $\vec{u}_d = (1; -1; 2)$. Vì $MH \perp d$:
$$\overrightarrow{MH} \cdot \vec{u}_d = 0 \Leftrightarrow 1(t - 1) - 1(3 - t) + 2(2t - 3) = 0 \Leftrightarrow 6t - 10 = 0 \Leftrightarrow t = \frac{5}{3}.$$
Thay vào tọa độ $H$: $H\left(\frac{8}{3};\ \frac{1}{3};\ \frac{10}{3}\right)$.
::
::step{number="2" title="Tính khoảng cách $MH$"}
$\overrightarrow{MH} = \left(\frac{2}{3};\ \frac{4}{3};\ \frac{1}{3}\right) \Rightarrow d(M, d) = MH = \frac{1}{3}\sqrt{2^2 + 4^2 + 1^2} = \frac{\sqrt{21}}{3}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh khoảng cách bằng tích có hướng"}
Chọn $M_0(1; 2; 0) \in d$, ta có $\overrightarrow{M_0 M} = (1; -3; 3)$ và $[\overrightarrow{M_0 M}, \vec{u}_d] = (-3; 1; 2)$.
Suy ra $d(M, d) = \frac{|[\overrightarrow{M_0 M}, \vec{u}_d]|}{|\vec{u}_d|} = \frac{\sqrt{14}}{\sqrt{6}} = \frac{\sqrt{21}}{3}$, khớp hoàn toàn!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong không gian $Oxyz$, cho điểm $A(1; 2; -1)$ và đường thẳng $d: \frac{x - 1}{2} = \frac{y}{1} = \frac{z + 2}{-1}$. Viết phương trình mặt phẳng $(P)$ chứa đường thẳng $d$ sao cho khoảng cách từ $A$ đến $(P)$ đạt giá trị lớn nhất.

:::method-compare
::method-tab{title="Góc nhìn 1: Hình chiếu vuông góc từ $A$ lên trục quay $d$"}
Hãy tưởng tượng mặt phẳng $(P)$ quay bản lề quanh đường thẳng $d$. Gọi $H$ là hình chiếu vuông góc của $A$ lên $d$ và $K$ là hình chiếu của $A$ lên $(P)$. Trong tam giác vuông $AKH$, cạnh góc vuông $AK = d(A, (P))$ luôn nhỏ hơn hoặc bằng cạnh huyền $AH$:
$$d(A, (P)) \le AH.$$
Dấu bằng xảy ra khi $K \equiv H$, tức là $AH \perp (P)$. Mặt phẳng $(P)$ cần tìm là mặt phẳng đi qua $H$ và nhận $\overrightarrow{AH}$ làm vectơ pháp tuyến!
Tìm $H(1 + 2t; t; -2 - t) \in d$: $\overrightarrow{AH} = (2t; t - 2; -1 - t)$.
Điều kiện $\overrightarrow{AH} \cdot \vec{u}_d = 0 \Leftrightarrow 2(2t) + (t - 2) - (-1 - t) = 0 \Leftrightarrow 6t - 1 = 0 \Leftrightarrow t = \frac{1}{6}$.
Suy ra $\overrightarrow{AH} = \left(\frac{1}{3}; -\frac{11}{6}; -\frac{7}{6}\right) = \frac{1}{6}(2; -11; -7)$.
Chọn $\vec{n}_P = (2; -11; -7)$ và lấy điểm đi qua $M_0(1; 0; -2) \in d$:
$$2(x - 1) - 11y - 7(z + 2) = 0 \Leftrightarrow 2x - 11y - 7z - 16 = 0.$$
::
::method-tab{title="Góc nhìn 2: Chùm mặt phẳng chứa giao tuyến $d$"}
Viết $d$ dưới dạng giao tuyến của hai mặt phẳng $(Q_1): x - 2y - 1 = 0$ và $(Q_2): y + z + 2 = 0$.
Mọi mặt phẳng $(P)$ chứa $d$ đều có dạng $m(x - 2y - 1) + n(y + z + 2) = 0$ (với $m^2 + n^2 > 0$).
Khai triển: $mx + (n - 2m)y + nz + (2n - m) = 0$.
Thay $A(1; 2; -1)$ vào tính $d(A, (P)) = \frac{|-4m + 3n|}{\sqrt{m^2 + (n - 2m)^2 + n^2}}$.
Xét $m = 1$ và khảo sát đạo hàm hàm số $f(n) = \frac{(3n - 4)^2}{2n^2 - 4n + 5}$ cũng tìm được điểm cực đại $n = -\frac{7}{2}$, cho đúng mặt phẳng $2x - 11y - 7z - 16 = 0$. So sánh hai góc nhìn, hình chiếu vuông góc nhanh hơn rất nhiều.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Mặt cầu và bài toán radar, đường bay thực tế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phương trình mặt cầu có hai bộ mặt quen thuộc:
- Dạng chính tắc $(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2$ đọc thẳng tâm $I(a; b; c)$ và bán kính $R$.
- Dạng khai triển $x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$: muốn tìm tâm thì lấy hệ số của $x, y, z$ **chia cho $-2$**, và phải kiểm tra điều kiện $a^2 + b^2 + c^2 - d > 0$ trước khi kết luận đó là mặt cầu.

Khi một mặt phẳng hoặc một đường thẳng cắt xuyên qua mặt cầu, toàn bộ bài toán bán kính đường tròn giao tuyến hay chiều dài đoạn đường máy bay nằm trong vùng phủ sóng radar đều quy về đúng **một tam giác vuông Pythagoras** ở tâm mặt cầu:
$$R^2 = d^2 + r^2 \quad (\text{với mặt phẳng}), \qquad R^2 = d^2 + \left(\frac{AB}{2}\right)^2 \quad (\text{với đường thẳng}).$$

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho phương trình $x^2 + y^2 + z^2 - 4x + 6y - 2z - 2 = 0$. Chứng minh đây là phương trình mặt cầu $(S)$, tìm tâm $I$, bán kính $R$ và cho biết điểm $M(1; 0; 2)$ nằm trong, trên hay ngoài mặt cầu $(S)$.

:::step-walkthrough
::step{number="1" title="Chia đôi đổi dấu hệ số $x, y, z$ và kiểm tra điều kiện tồn tại"}
$a = \frac{-4}{-2} = 2$, $b = \frac{6}{-2} = -3$, $c = \frac{-2}{-2} = 1$, $d = -2$.
Vì $a^2 + b^2 + c^2 - d = 2^2 + (-3)^2 + 1^2 - (-2) = 16 > 0$, đây đúng là mặt cầu tâm $I(2; -3; 1)$ và bán kính $R = \sqrt{16} = 4$.
::
::step{number="2" title="So sánh khoảng cách $IM$ với bán kính $R$"}
$IM = \sqrt{(1 - 2)^2 + (0 + 3)^2 + (2 - 1)^2} = \sqrt{1 + 9 + 1} = \sqrt{11} < 4$.
Vậy điểm $M$ nằm bên trong mặt cầu $(S)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong không gian $Oxyz$, cho mặt cầu $(S): (x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 25$ và mặt phẳng $(P): 2x - 2y + z - 1 = 0$. Chứng minh $(P)$ cắt $(S)$ theo một đường tròn $(C)$, tính bán kính $r$ và tìm tọa độ tâm $H$ của đường tròn $(C)$.

:::step-walkthrough
::step{number="1" title="So sánh $d(I, (P))$ với $R$ và dùng Pythagoras tìm $r$"}
Tâm $I(1; -2; 3)$, bán kính $R = 5$.
Khoảng cách từ $I$ đến $(P)$ là $d = \frac{|2(1) - 2(-2) + 3 - 1|}{\sqrt{4 + 4 + 1}} = \frac{8}{3} < 5$.
Do $d < R$, mặt phẳng $(P)$ cắt $(S)$ theo đường tròn $(C)$ có bán kính:
$$r = \sqrt{R^2 - d^2} = \sqrt{25 - \frac{64}{9}} = \frac{\sqrt{161}}{3}.$$
::
::step{number="2" title="Tìm tâm $H$ là hình chiếu vuông góc của $I$ lên $(P)$"}
Đường thẳng $IH$ qua $I(1; -2; 3)$ và nhận $\vec{n}_P = (2; -2; 1)$ làm vectơ chỉ phương có phương trình $x = 1 + 2t,\ y = -2 - 2t,\ z = 3 + t$.
Thế vào $(P)$: $2(1 + 2t) - 2(-2 - 2t) + (3 + t) - 1 = 0 \Leftrightarrow 9t + 8 = 0 \Leftrightarrow t = -\frac{8}{9}$.
Vậy tâm đường tròn giao tuyến là $H\left(-\frac{7}{9};\ -\frac{2}{9};\ \frac{19}{9}\right)$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một đài kiểm soát không lưu đặt tại gốc tọa độ $O(0; 0; 0)$ có phạm vi phủ sóng radar là mặt cầu bán kính $R = 500\text{ km}$. Một máy bay bay thẳng đều từ $A(600; 200; 10)$ đến $B(-400; 400; 10)$ với vận tốc không đổi $800\text{ km/h}$. Hỏi máy bay xuất hiện trên màn hình radar trong bao lâu (làm tròn đến hàng phần mười phút)?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính khoảng cách tâm đến đường thẳng rồi tính dây cung"}
Kiểm tra $OA = \sqrt{600^2 + 200^2 + 10^2} \approx 632{,}5 > 500$ và $OB \approx 565{,}8 > 500$, cả $A$ và $B$ đều nằm ngoài vùng phủ sóng.
Đường bay $AB$ có vectơ chỉ phương $\overrightarrow{AB} = (-1000; 200; 0)$, chọn $\vec{u} = (-5; 1; 0)$.
Tính tích có hướng $[\overrightarrow{OA}, \vec{u}]$ với $\overrightarrow{OA} = (600; 200; 10)$ được $(-10; -50; 1600)$.
Khoảng cách từ tâm $O$ đến đường bay $AB$:
$$d = \frac{|[\overrightarrow{OA}, \vec{u}]|}{|\vec{u}|} = \sqrt{\frac{10^2 + 50^2 + 1600^2}{26}} = \sqrt{\frac{2\,562\,600}{26}} \approx 313{,}95\text{ km} < 500\text{ km}.$$
Độ dài dây cung máy bay đi qua trong vùng phủ sóng:
$$L = 2\sqrt{R^2 - d^2} = 2\sqrt{500^2 - \frac{2\,562\,600}{26}} = 2\sqrt{\frac{3\,937\,400}{26}} \approx 778{,}30\text{ km}.$$
Thời gian máy bay hiện trên radar:
$$t = \frac{778{,}30}{800} \text{ giờ} \approx 0{,}9729\text{ giờ} \approx 58{,}4\text{ phút}.$$
::
::method-tab{title="Góc nhìn 2: Tham số hóa quỹ đạo thế thẳng vào bất phương trình mặt cầu"}
Viết tọa độ máy bay trên đoạn $AB$ theo $k \in [0; 200]$ (ứng với $M(k) = A + k\vec{u}$ với $\vec{u} = (-5; 1; 0)$):
$$M(k) = (600 - 5k;\ 200 + k;\ 10).$$
Máy bay nằm trong radar khi $OM^2 \le 500^2$:
$$(600 - 5k)^2 + (200 + k)^2 + 10^2 \le 250\,000 \Leftrightarrow 26k^2 - 5600k + 150\,100 \le 0.$$
Hiệu hai nghiệm là $k_2 - k_1 = \frac{\sqrt{5600^2 - 4 \cdot 26 \cdot 150\,100}}{26} = \frac{\sqrt{15\,749\,600}}{26}$.
Vì mỗi đơn vị $k$ dài bằng $|\vec{u}| = \sqrt{26}\text{ km}$, quãng đường trong radar là $(k_2 - k_1)\sqrt{26} = \sqrt{\frac{15\,749\,600}{26}} \approx 778{,}30\text{ km}$, chia cho $800\text{ km/h}$ nhân $60$ cũng ra $58{,}4$ phút!
::
:::

::::

::::problem-type-tab{title="Dạng 4: Tọa độ hóa hình không gian cổ điển" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi gặp một khối chóp hay hình lăng trụ có sẵn các góc vuông đẹp (cạnh bên vuông đáy, đáy vuông hoặc chữ nhật, tam giác đều, hình thoi), tọa độ hóa biến bài toán dựng đường vuông góc chung phức tạp thành phép tính cộng nhân có thể bấm máy trong 30 giây.

Bí quyết chọn hệ trục thông minh là **đặt gốc $O$ ngay tại chân đường cao vuông góc với đáy** (hoặc trung điểm cạnh đáy / giao hai đường chéo) sao cho có thật nhiều đỉnh nằm ngay trên các trục tọa độ, tạo ra nhiều số $0$ nhất có thể.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình lập phương $ABCD.A'B'C'D'$ có cạnh bằng $1$. Tính khoảng cách từ đỉnh $A$ đến mặt phẳng $(A'BD)$.

:::step-walkthrough
::step{number="1" title="Gắn hệ trục $Oxyz$ tại đỉnh $A$"}
Chọn $A(0; 0; 0)$, $Ox$ theo tia $AB$, $Oy$ theo tia $AD$, $Oz$ theo tia $AA'$.
Khi đó $B(1; 0; 0)$, $D(0; 1; 0)$, $A'(0; 0; 1)$.
::
::step{number="2" title="Viết phương trình đoạn chắn và tính khoảng cách"}
Mặt phẳng $(A'BD)$ đi qua ba điểm trên ba trục nên có phương trình:
$$\frac{x}{1} + \frac{y}{1} + \frac{z}{1} = 1 \Leftrightarrow x + y + z - 1 = 0.$$
Khoảng cách từ $A(0; 0; 0)$ đến $(A'BD)$ là $d = \frac{|-1|}{\sqrt{1^2 + 1^2 + 1^2}} = \frac{\sqrt{3}}{3}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $2$, $SA \perp (ABCD)$ và $SA = 2\sqrt{3}$. Gọi $M$ là trung điểm của cạnh $CD$. Tính khoảng cách giữa hai đường thẳng chéo nhau $SD$ và $BM$.

:::step-walkthrough
::step{number="1" title="Gắn hệ trục tại chân đường cao $A$"}
Đặt $A(0; 0; 0)$, $B(2; 0; 0)$, $C(2; 2; 0)$, $D(0; 2; 0)$, $S(0; 0; 2\sqrt{3})$ và trung điểm $M(1; 2; 0)$.
::
::step{number="2" title="Áp dụng công thức khoảng cách hai đường chéo nhau"}
- $SD$ đi qua $D(0; 2; 0)$, có $\overrightarrow{SD} = (0; 2; -2\sqrt{3})$, chọn $\vec{u}_1 = (0; 1; -\sqrt{3})$.
- $BM$ đi qua $B(2; 0; 0)$, có $\vec{u}_2 = \overrightarrow{BM} = (-1; 2; 0)$.

Tính tích có hướng $[\vec{u}_1, \vec{u}_2] = (2\sqrt{3};\ \sqrt{3};\ 1)$, độ dài $|[\vec{u}_1, \vec{u}_2]| = \sqrt{12 + 3 + 1} = 4$.
Lấy $\overrightarrow{DB} = (2; -2; 0)$, ta có:
$$d(SD, BM) = \frac{|[\vec{u}_1, \vec{u}_2] \cdot \overrightarrow{DB}|}{|[\vec{u}_1, \vec{u}_2]|} = \frac{|4\sqrt{3} - 2\sqrt{3} + 0|}{4} = \frac{\sqrt{3}}{2}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình lăng trụ đứng $ABC.A'B'C'$ có đáy $ABC$ là tam giác đều cạnh $2$, cạnh bên $AA' = 3$. Gọi $M$ là trung điểm của $BC$. Tính côsin của góc giữa hai đường thẳng $AM$ và $B'C$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tọa độ hóa với gốc $O$ tại trung điểm $M$"}
Trong tam giác đều $ABC$ cạnh $2$, đường trung tuyến $AM$ vuông góc với $BC$ và có độ dài $AM = \sqrt{3}$.
Đặt gốc tọa độ tại $M(0; 0; 0)$, tia $Ox$ dọc theo $MC$, tia $Oy$ dọc theo $MA$, tia $Oz$ song song hướng lên $AA'$.
Khi đó $C(1; 0; 0)$, $B(-1; 0; 0)$, $A(0; \sqrt{3}; 0)$ và $B'(-1; 0; 3)$.
Ta có hai vectơ chỉ phương $\vec{u}_1 = \overrightarrow{MA} = (0; \sqrt{3}; 0)$ và $\vec{u}_2 = \overrightarrow{B'C} = (2; 0; -3)$.
Tích vô hướng $\vec{u}_1 \cdot \vec{u}_2 = 0(2) + \sqrt{3}(0) + 0(-3) = 0$, nên $\cos(AM, B'C) = 0$ (hai đường thẳng vuông góc nhau).
::
::method-tab{title="Góc nhìn 2: Hình học thuần túy kiểm chứng chéo"}
Vì $ABC$ là tam giác đều có $M$ là trung điểm $BC$ nên $AM \perp BC$.
Vì lăng trụ đứng nên $BB' \perp (ABC) \Rightarrow BB' \perp AM$.
Do $AM$ vuông góc với hai đường cắt nhau $BC$ và $BB'$ trong mặt phẳng $(BCC'B')$, suy ra $AM \perp (BCC'B')$. Mà $B'C \subset (BCC'B')$ nên $AM \perp B'C$, tức $\cos(AM, B'C) = 0$.
::
:::

::::

::::problem-type-tab{title="Dạng 5: Cực trị Oxyz trên mặt phẳng và mặt cầu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đây là nhóm bài toán phân loại điểm 9 đến 10 của Chương 5. Bí quyết quan trọng nhất không nằm ở việc bung tọa độ $(x; y; z)$ ra biến đổi đại số dài dòng, mà là **quay lại tư duy hình học không gian trên mặt cầu và mặt phẳng**:
- **Cực trị biểu thức bậc nhất $Ax_M + By_M + Cz_M$ trên mặt cầu $(S)$:** bản chất là dùng bất đẳng thức Cauchy-Schwarz quanh tâm $I$, hoặc tưởng tượng mặt phẳng $Ax + By + Cz = k$ trượt song song cho đến khi chạm vừa khít mặt cầu.
- **Cực trị $MA + MB$ trên mặt phẳng $(P)$:** luôn kiểm tra trước xem $A$ và $B$ nằm **cùng phía** hay **khác phía** với $(P)$ bằng dấu của tích $f(A)\cdot f(B)$! Nếu khác phía, đường nối thẳng $AB$ cắt sẵn $(P)$ rồi, không được lấy đối xứng.
- **Cực trị $k MA + MB$ trên mặt cầu $(S)$:** dùng điểm giả lập $K$ trên tia $IA$ sao cho $IA \cdot IK = R^2$ để tạo hai tam giác đồng dạng biến $k MA$ thành $MK$, và **bắt buộc phải kiểm tra lại xem đoạn thẳng $KB$ có thực sự cắt mặt cầu $(S)$ hay không**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong không gian $Oxyz$, cho mặt cầu $(S): (x - 1)^2 + (y - 2)^2 + (z + 1)^2 = 9$ và điểm $M(x; y; z)$ thay đổi trên $(S)$. Tìm giá trị lớn nhất và giá trị nhỏ nhất của biểu thức $T = 2x - 2y + z + 10$.

:::step-walkthrough
::step{number="1" title="Viết lại $T$ theo hiệu tọa độ $(x - 1), (y - 2), (z + 1)$"}
Thay tâm $I(1; 2; -1)$ vào biểu thức: $2(1) - 2(2) + (-1) + 10 = 7$.
Do đó $T - 7 = 2(x - 1) - 2(y - 2) + 1(z + 1)$.
::
::step{number="2" title="Chặn bằng bất đẳng thức Cauchy-Schwarz"}
Vì $(x - 1)^2 + (y - 2)^2 + (z + 1)^2 = 9$:
$$|T - 7| \le \sqrt{2^2 + (-2)^2 + 1^2}\cdot\sqrt{(x - 1)^2 + (y - 2)^2 + (z + 1)^2} = 3 \cdot 3 = 9.$$
Suy ra $-9 \le T - 7 \le 9 \Leftrightarrow -2 \le T \le 16$. Vậy $\max T = 16$ và $\min T = -2$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong không gian $Oxyz$, cho hai điểm $A(1; 2; 3)$, $B(3; 4; 1)$ và mặt phẳng $(P): x + y - z - 1 = 0$. Tìm tọa độ điểm $M \in (P)$ sao cho $MA + MB$ nhỏ nhất và tính giá trị nhỏ nhất đó.

:::step-walkthrough
::step{number="1" title="Kiểm tra vị trí tương đối của $A$ và $B$ so với $(P)$"}
Thay tọa độ vào vế trái $f(x; y; z) = x + y - z - 1$:
- $f(A) = 1 + 2 - 3 - 1 = -1 < 0$.
- $f(B) = 3 + 4 - 1 - 1 = 5 > 0$.

Vì $f(A) \cdot f(B) < 0$, hai điểm $A$ và $B$ nằm **khác phía** so với $(P)$, nên đoạn $AB$ cắt $(P)$ và không cần lấy đối xứng!
::
::step{number="2" title="Tìm giao điểm $M = AB \cap (P)$"}
$MA + MB \ge AB = \sqrt{(3 - 1)^2 + (4 - 2)^2 + (1 - 3)^2} = 2\sqrt{3}$.
Đường thẳng $AB$ qua $A(1; 2; 3)$ có vectơ chỉ phương $\vec{u} = (1; 1; -1)$ nên $M(1 + t; 2 + t; 3 - t)$.
Thế vào $(P)$: $(1 + t) + (2 + t) - (3 - t) - 1 = 0 \Leftrightarrow 3t = 1 \Leftrightarrow t = \frac{1}{3}$.
Vậy $(MA + MB)_{\min} = 2\sqrt{3}$ đạt tại $M\left(\frac{4}{3};\ \frac{7}{3};\ \frac{8}{3}\right)$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong không gian $Oxyz$, cho mặt cầu $(S): x^2 + y^2 + z^2 = 4$ (tâm $O$, bán kính $R = 2$) và hai điểm $A(1; 0; 0)$, $B(-4; 3; 0)$. Điểm $M$ thay đổi trên mặt cầu $(S)$. Tìm giá trị nhỏ nhất của biểu thức $P = 2MA + MB$ (làm tròn đến hàng phần trăm), đồng thời chỉ ra điều gì xảy ra nếu đề bài thay $B(-4; 3; 0)$ bằng $B'(4; 3; 0)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Điểm giả lập tỷ lệ $K$ và bước kiểm tra đoạn cắt mặt cầu"}
Ta thấy $OA = 1 < R = 2$ ($A$ nằm trong $(S)$), $OB = 5 > 2$ ($B$ nằm ngoài $(S)$), và tỉ lệ $\frac{OA}{R} = \frac{1}{2}$ khớp đúng hệ số $2$ của $2MA$.
Chọn điểm $K$ trên tia $OA$ thỏa mãn $OA \cdot OK = R^2 = 4 \Rightarrow OK = 4 \Rightarrow K(4; 0; 0)$.
Hai tam giác $\triangle OMA$ và $\triangle OKM$ có chung góc $\widehat{MOA}$ và $\frac{OA}{OM} = \frac{1}{2} = \frac{OM}{OK}$, nên $\triangle OMA \sim \triangle OKM$ (c.g.c), suy ra $\frac{MA}{MK} = \frac{1}{2} \Leftrightarrow 2MA = MK$.
Từ đó $P = MK + MB \ge KB$.
- **Với $B(-4; 3; 0)$:** $KB = \sqrt{(4 + 4)^2 + 3^2} = \sqrt{73} \approx 8{,}54$. Kiểm tra đoạn $KB$: đường thẳng $KB$ (trong $z = 0$) có phương trình $3x + 8y - 12 = 0$, khoảng cách từ $O(0; 0; 0)$ tới $KB$ là $\frac{12}{\sqrt{73}} \approx 1{,}40 < 2$, nên đoạn $KB$ **cắt** $(S)$. Dấu bằng xảy ra! Vậy $P_{\min} = \sqrt{73} \approx 8{,}54$.
- **Cảnh báo nếu thay bằng $B'(4; 3; 0)$:** lúc này $KB' = 3$, nhưng đường thẳng $KB'$ là $x = 4, z = 0$ cách tâm $O$ tới $4 > 2$ nên đoạn $KB'$ **không cắt mặt cầu $(S)$**! Bất đẳng thức $MK + MB' \ge 3$ không đạt dấu bằng, giá trị nhỏ nhất thật phải là $\approx 5{,}24$ chứ không phải $3$.
::
::method-tab{title="Góc nhìn 2: Lượng giác hóa trên đường tròn lớn $(OAB)$"}
Vì ba điểm $O, A, B$ (hoặc $B'$) đều nằm trên mặt phẳng $z = 0$, bằng cách chiếu vuông góc lên $(Oxy)$ có thể chứng minh cực tiểu luôn đạt tại một điểm nằm trên đường tròn lớn $x^2 + y^2 = 4, z = 0$.
Đặt $M(2\cos t; 2\sin t; 0)$ với $t \in [-\pi; \pi]$:
- Với $B(-4; 3; 0)$: $P(t) = 2\sqrt{5 - 4\cos t} + \sqrt{29 + 16\cos t - 12\sin t}$. Bấm `TABLE` trên Casio (chế độ `R`, quét $t \in [0; \pi]$ với `Step = 0.05`) thấy cực tiểu đạt $\approx 8{,}544 \approx \sqrt{73}$ tại $t \approx 1{,}30\text{ rad}$.
- Với $B'(4; 3; 0)$: $P'(t) = 2\sqrt{5 - 4\cos t} + \sqrt{29 - 16\cos t - 12\sin t}$, quét `TABLE` thấy cực tiểu đạt $\approx 5{,}240$ tại $t \approx 0{,}28\text{ rad}$, chặn đứng ngay bẫy dấu bằng ảo!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 5 có nhiều công thức tương tự nhau nên chỉ cần lệch một dấu trừ hoặc một chữ $\sin / \cos$ là mất trọn điểm. Hãy rà qua bốn cái vướng sau trước khi nộp bài.

::trap-alert{title="Vướng 1: Dùng $\cos$ thay vì $\sin$ cho góc giữa đường thẳng và mặt phẳng"}
Góc giữa hai đường thẳng và góc giữa hai mặt phẳng đều dùng $\cos$, duy nhất góc giữa **đường thẳng và mặt phẳng** phải dùng **$\sin(d, (P)) = \frac{|\vec{u}_d \cdot \vec{n}_P|}{|\vec{u}_d||\vec{n}_P|}$**. Nếu đề hỏi số đo góc mà em bấm nhầm $\arccos$ thay vì $\arcsin$, kết quả sẽ bị biến thành góc phụ $90^\circ - \alpha$ rất đáng tiếc.
::

::trap-alert{title="Vướng 2: Quên đồng nhất hệ số $(A; B; C)$ khi tính khoảng cách hai mặt phẳng song song"}
Cho $(P): x - 2y + 2z - 3 = 0$ và $(Q): 2x - 4y + 4z + 5 = 0$. Nếu em vội lấy $\frac{|-3 - 5|}{\sqrt{1^2 + 2^2 + 2^2}} = \frac{8}{3}$ là sai nặng, vì bộ hệ số $(A; B; C)$ ở hai phương trình chưa giống nhau. Phải chia $(Q)$ cho $2$ thành $x - 2y + 2z + \frac{5}{2} = 0$ rồi mới lấy $\frac{|-3 - 2{,}5|}{3} = \frac{11}{6}$. Tương tự, với mặt cầu $2x^2 + 2y^2 + 2z^2 - 4x + \dots = 0$, phải chia cả phương trình cho $2$ trước khi tìm tâm và bán kính.
::

::trap-alert{title="Vướng 3: Đọc nhầm dấu vectơ chỉ phương khi ẩn $x, y, z$ bị đảo dấu"}
Trong phương trình chính tắc $\frac{1 - x}{2} = \frac{y + 3}{-1} = \frac{z}{4}$, tử số đầu tiên là $1 - x = -(x - 1)$, nên vectơ chỉ phương thật phải là $(-2; -1; 4)$ chứ không phải $(2; -1; 4)$. Hãy tập thói quen luôn kiểm tra hệ số đứng trước $x, y, z$ đều là $+1$ trước khi chép mẫu số xuống làm tọa độ vectơ chỉ phương.
::

::trap-alert{title="Vướng 4: Quên kiểm tra dấu bằng có xảy ra không trong bài cực trị"}
Khi tìm $\min(MA + MB)$ trên $(P)$, phải kiểm tra $f(A) \cdot f(B)$ trước để xem $A, B$ cùng phía hay khác phía; nếu cùng phía mới lấy đối xứng, khác phía thì nối thẳng. Còn khi tìm $\min(k MA + MB)$ trên mặt cầu $(S)$, sau khi tìm được điểm giả lập $K$, phải kiểm tra đoạn $KB$ có cắt $(S)$ không trước khi kết luận đáp số bằng $KB$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 5:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `StemMarkdownRenderer.tsx` (`\vec`, `\cdot`, `\perp`, `\parallel`, `\frac`, `\sqrt`, `\begin{cases}`); `math-3d` dạng khung dây và hệ trục $Oxyz$.
- **Nâng cấp parser LaTeX (P0):** Bổ sung `\overrightarrow{AB}` và `\begin{aligned}` trong `packages/ui/src/stem/stem-math-tokens.ts` (đã có `\begin{vmatrix}`).
- **Khối mới đề xuất (`math-3d` v2 với mặt phẳng bán trong suốt, mặt cầu và đường tròn giao tuyến; `OxyzGeometrySandboxLab`; `::casio-steps` cho `VctA × VctB`):**

````markdown
```math-3d
{
  "preset": "axes_oxyz",
  "cameraAzimuthDeg": 36,
  "cameraElevationDeg": 22,
  "interactiveOrbit": true,
  "spheres": [
    { "id": "S", "center": [0, 0, 0], "radius": 2.5, "opacity": 0.18, "labelLatex": "(S)" }
  ],
  "planes": [
    { "id": "P", "normal": [1, 1, 1], "d": -2.5, "size": 5, "opacity": 0.25, "labelLatex": "(P)" }
  ],
  "lines": [
    { "id": "d", "point": [-3, 1, 0.5], "direction": [2, -0.5, 0.2], "labelLatex": "d" }
  ],
  "intersections": [
    { "kind": "plane_sphere_circle", "planeId": "P", "sphereId": "S", "highlightCenter": true, "showRightTriangle": true }
  ]
}
```
````

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C5-D1` (Mặt phẳng và khoảng cách) | 12 bài (4 NB, 4 TH, 4 VD) | NB đến VD | Phần I, Phần II |
| `M12-C5-D2` (Đường thẳng, hình chiếu, đối xứng) | 12 bài (3 NB, 5 TH, 4 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C5-D3` (Ba công thức góc không gian) | 8 bài (3 NB, 3 TH, 2 VD) | NB đến VD | Phần I, Phần II |
| `M12-C5-D4` (Mặt cầu và tương giao thực tế radar/BTS) | 12 bài (3 NB, 4 TH, 5 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C5-D5` (Tọa độ hóa hình học không gian) | 10 bài (4 VD, 6 VDC) | VD đến VDC | Phần III |
| `M12-C5-D6` (Cực trị Oxyz mặt phẳng, đường thẳng, mặt cầu) | 12 bài (4 VD, 8 VDC) | VD đến VDC | Phần III, ĐGNL |

- **THPT từ 2025, HSA, V-ACT và TSA:** Chương 5 chiếm 20% đến 25% số điểm, thường có 1 câu Phần II hoặc Phần III mô hình hóa 3D thực tế (radar, tàu ngầm, mái kính) và 1 câu phân loại 9,5 đến 10 điểm ở cực trị mặt cầu hoặc tọa độ hóa.

### Điểm mù kỹ thuật cần lưu ý

1. **Tách biệt bài tọa độ hóa và bài cực trị Oxyz:** Bài hình học cổ điển giải bằng tọa độ hóa rất nhanh, nhưng bài cực trị Oxyz lại cần tư duy hình học không gian thuần túy để tránh sa lầy khai triển 3 biến $x, y, z$.
2. **Quy ước phương trình chính tắc có mẫu bằng $0$:** GDPT 2018 quy định $\frac{x-x_0}{a} = \frac{y-y_0}{b} = \frac{z-z_0}{c}$ chỉ viết khi $a, b, c \neq 0$; cần ghi chú rõ để học sinh không nhầm ở câu Phần II.
3. **Hiển thị hình 3D phức tạp trên mobile 375px:** Cung cấp nút bật/tắt từng lớp hiển thị (`layer toggles`) trên `math-3d` để tránh chồng nhãn chữ.
4. **Mini-drill kiểm tra "phản xạ dấu bằng":** Luyện 5 câu kiểm tra nhanh điều kiện điểm rơi tồn tại (đoạn thẳng cắt mặt phẳng hoặc cắt mặt cầu).
5. **Liên kết liên môn:** Nối sang Tin học 12 và Đồ họa máy tính (thuật toán Ray-Sphere Intersection trong Ray Tracing).
