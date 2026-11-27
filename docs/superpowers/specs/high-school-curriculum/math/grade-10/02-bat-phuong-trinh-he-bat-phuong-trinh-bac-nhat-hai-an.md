---
topicId: "math-10-ch02-bat-phuong-trinh-he-bat-phuong-trinh-bac-nhat-hai-an"
subject: "math"
grade: 10
chapterNumber: 2
title: "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn (Bài 3, Bài 4)"
  ctst: "Toán 10, Tập 1, Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn (Bài 1, Bài 2)"
  cd: "Toán 10, Tập 1, Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn (Bài 1, Bài 2)"
examWeight:
  thptNational: "1 câu mức VD/VDC dạng bài toán tối ưu thực tiễn (Phần II Đúng/Sai hoặc Phần III Trả lời ngắn), là một trong các nguồn bài toán thực tế chủ lực của đề THPT từ 2025"
  dgnl: "1 câu tối ưu hóa kinh tế, sản xuất hoặc đọc miền nghiệm trong HSA, V-ACT, TSA"
  schoolTests: "25% đến 30% đề kiểm tra giữa kỳ 1 lớp 10"
estimatedStudyHours:
  core: 9
  mastery: 15
prerequisites:
  - "math-10-ch01-menh-de-va-tap-hop"
  - "Vẽ đường thẳng y = ax + b trên mặt phẳng tọa độ Oxy và giải hệ hai phương trình bậc nhất hai ẩn (Toán 9)"
unlocks:
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
  - "math-12-bai-toan-toi-uu-thuc-te"
  - "math-10-ch08-chuyen-de-he-phuong-trinh-bac-nhat-ba-an"
---

# Chương 2: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu em thấy cụm từ "miền nghiệm trên mặt phẳng tọa độ" nghe có vẻ trừu tượng, hãy yên tâm rằng đây thực ra là một trong những chương trực quan và gần gũi với đời sống nhất của Toán 10. Ở lớp 9, em đã quen vẽ đường thẳng $ax + by = c$. Sang chương này, em chỉ việc làm thêm một bước rất tự nhiên: nhìn xem mình đang giữ phần sân nằm ở phía nào của đường thẳng đó.

Hãy tưởng tượng hai hình ảnh quen thuộc sau:

- **Bất phương trình giống như một hàng rào chia đôi mảnh sân.** Đường thẳng $ax + by = c$ là hàng rào chắn ngang mặt phẳng $Oxy$. Hễ đề viết $ax + by \le c$, em chỉ giữ lại một bên hàng rào (tính cả hàng rào nếu có dấu bằng, không tính hàng rào nếu dấu chặt $<$ hoặc $>$). Khi ghép nhiều bất phương trình thành một hệ, mỗi điều kiện dựng thêm một hàng rào, và phần sân chung còn lại ở giữa thường là một hình đa giác gọn gàng.
- **Tìm lợi nhuận lớn nhất giống như tìm góc cao nhất của một mặt bàn nghiêng.** Giả sử mảnh sân đa giác là một tấm gỗ phẳng nghiêng đều về một hướng (tượng trưng cho biểu thức lợi nhuận $F(x, y) = px + qy$). Vì tấm gỗ không bị uốn cong, điểm cao nhất và điểm thấp nhất luôn nằm ngay tại một trong các góc (đỉnh) của đa giác chứ không bao giờ lọt thỏm ở giữa sân. Đó chính là lý do em chỉ cần kiểm tra các đỉnh để tìm giá trị lớn nhất hoặc nhỏ nhất.

Khi đi qua bốn dạng bài dưới đây, em sẽ biết cách thử một điểm để xác định đúng nửa mặt phẳng trong vài giây, đọc ngược bất phương trình từ hình vẽ, và tự tin biến một đề bài sản xuất dài dòng thành hệ ràng buộc gọn đẹp.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều đặt chương này ngay Chương II Tập 1 (Học kỳ 1) và bám sát ứng dụng tối ưu thực tiễn, chỉ khác nhẹ ở quy ước tô hình:

- **Kết nối tri thức (KNTT):** Gồm Bài 3 và Bài 4; thống nhất quy ước gạch bỏ phần không thuộc miền nghiệm, phần trắng còn lại là miền nghiệm.
- **Chân trời sáng tạo (CTST):** Gồm Bài 1 và Bài 2; dùng quy ước gạch bỏ phần không là miền nghiệm, đồng thời nhấn mạnh phân biệt miền đa giác bị chặn và miền nghiệm không bị chặn (chỉ có GTNN hoặc chỉ có GTLN).
- **Cánh diều (CD):** Gồm Bài 1 và Bài 2; có hình dùng tô màu trực tiếp miền nghiệm ở bài đơn và gạch bỏ ở hệ, nên khi làm bài em nhớ đọc kỹ chú thích hình vẽ.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng dưới đây, em hãy đọc phần giải thích gốc vấn đề trước để hiểu vì sao các bước lại tự nhiên như vậy, rồi tự nhẩm thử hướng đi trước khi mở lời giải chi tiết ở ba ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Nhận diện và biểu diễn miền nghiệm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một biểu thức $ax + by$ gọi là **bậc nhất hai ẩn** khi cả $x$ và $y$ chỉ mang số mũ $1$, đứng tách riêng (không có $x^2$, $xy$, $\frac{1}{x}$ hay $\sqrt{y}$), và hai hệ số $a, b$ không đồng thời bằng $0$.

Tại sao chỉ cần thử đúng **một điểm** (thường là gốc $O(0; 0)$) là biết ngay nửa mặt phẳng nào là miền nghiệm của $ax + by \le c$? Vì biểu thức $h(x, y) = ax + by - c$ thay đổi liên tục khi em di chuyển trên mặt phẳng: nó chỉ đổi dấu từ âm sang dương đúng lúc em bước qua đường rào $ax + by = c$. Vì vậy, tất cả các điểm nằm cùng một phía của hàng rào luôn cho cùng một dấu. Chỉ cần chọn một điểm không nằm trên hàng rào để thử: nếu điểm đó thỏa mãn bất phương trình thì toàn bộ nửa mặt phẳng chứa nó đều thỏa mãn; nếu không thỏa mãn thì gạch bỏ chính nửa mặt phẳng đó.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong hai bất phương trình sau, bất phương trình nào là bất phương trình bậc nhất hai ẩn? Với bất phương trình đó, hãy kiểm tra xem điểm $M(1; 2)$ có thuộc miền nghiệm không và mô tả cách biểu diễn miền nghiệm trên $Oxy$:
1. $2x - y + 1 > 0$
2. $x^2 + y \le 4$

**Cùng nghĩ trước khi làm.** Quan sát số mũ của $x$ và $y$ ở từng biểu thức, sau đó thay $x = 1, y = 2$ vào để kiểm chứng.

:::step-walkthrough
::step{number="1" title="Nhận diện dạng bậc nhất hai ẩn"}
Biểu thức (2) chứa $x^2$ (bậc hai), nên không phải bất phương trình bậc nhất hai ẩn. Biểu thức (1) có dạng $2x - y + 1 > 0$ với $a = 2, b = -1$ không đồng thời bằng $0$, nên là bất phương trình bậc nhất hai ẩn.
::
::step{number="2" title="Kiểm tra điểm M(1; 2) và xác định nửa mặt phẳng nghiệm"}
Thay $M(1; 2)$ vào (1): $2(1) - 2 + 1 = 1 > 0$ (đúng), nên $M(1; 2)$ thuộc miền nghiệm.
Để biểu diễn miền nghiệm: vẽ đường thẳng $d: 2x - y + 1 = 0$ bằng **nét đứt** (vì dấu $>$ không lấy bờ). Thử gốc $O(0; 0)$: $2(0) - 0 + 1 = 1 > 0$ (đúng). Vậy miền nghiệm là nửa mặt phẳng bờ $d$ chứa gốc tọa độ $O$, không kể đường thẳng $d$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Biểu diễn miền nghiệm của hệ bất phương trình sau trên mặt phẳng $Oxy$ và tính diện tích của miền nghiệm đó:
$$\begin{cases} x \ge 0 \\ y \ge 0 \\ x + 2y \le 6 \\ 2x + y \le 6 \end{cases}$$

:::step-walkthrough
::step{number="1" title="Xác định góc phần tư và vẽ các đường bờ"}
Hai điều kiện $x \ge 0, y \ge 0$ giới hạn miền nghiệm nằm trọn trong góc phần tư thứ nhất (tính cả hai trục $Ox, Oy$).
- Đường $d_1: x + 2y = 6$ đi qua $(6; 0)$ và $(0; 3)$.
- Đường $d_2: 2x + y = 6$ đi qua $(3; 0)$ và $(0; 6)$.
Thử $O(0; 0)$ vào hai bất phương trình còn lại đều đúng ($0 \le 6$), nên ta giữ lại phía chứa $O$ cho cả hai đường (vẽ nét liền).
::
::step{number="2" title="Tìm tọa độ các đỉnh và tính diện tích"}
Tứ giác miền nghiệm $OABC$ có các đỉnh: $O(0; 0)$, $A(3; 0)$ (nằm trên $d_2 \cap Ox$), $C(0; 3)$ (nằm trên $d_1 \cap Oy$), và giao điểm $B = d_1 \cap d_2$ giải từ hệ:
$$\begin{cases} x + 2y = 6 \\ 2x + y = 6 \end{cases} \Leftrightarrow \begin{cases} x = 2 \\ y = 2 \end{cases} \Rightarrow B(2; 2).$$
Nối $OB$ chia tứ giác $OABC$ thành hai tam giác $OAB$ và $OBC$:
$$S_{OABC} = S_{OAB} + S_{OBC} = \frac{1}{2}\cdot OA \cdot y_B + \frac{1}{2}\cdot OC \cdot x_B = \frac{1}{2}\cdot 3 \cdot 2 + \frac{1}{2}\cdot 3 \cdot 2 = 6.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Điểm N(2,5; 1,5) có nằm trong miền nghiệm không?"}
Thử vào $d_1$: $2{,}5 + 2(1{,}5) = 5{,}5 \le 6$ (đúng). Thử vào $d_2$: $2(2{,}5) + 1{,}5 = 6{,}5 > 6$ (sai). Vậy $N$ nằm ngoài miền nghiệm.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hệ bất phương trình $\begin{cases} x \ge 0 \\ y \ge 0 \\ x + y \le 4 \\ x - y \le m \end{cases}$ (với $m$ là tham số thực). Tìm tất cả giá trị của $m$ để miền nghiệm của hệ là một miền tứ giác có diện tích bằng $6$.

:::method-compare
::method-tab{title="Góc nhìn 1: Quan sát hình học đường bờ dịch chuyển"}
Ba bất phương trình đầu tạo thành tam giác $OAB$ vuông cân tại $O$ với $O(0; 0)$, $A(4; 0)$, $B(0; 4)$ có diện tích $S_{OAB} = \frac{1}{2}\cdot 4 \cdot 4 = 8$.
Đường bờ thứ tư là $d_m: x - y = m$ có dạng $y = x - m$ (song song đường phân giác $y = x$). Miền nghiệm là phần tam giác $OAB$ nằm về phía $x - y \le m$ (tức $y \ge x - m$, phía trên đường thẳng $d_m$).
- Nếu $m \ge 4$: toàn bộ $OAB$ thỏa mãn $x - y \le m$, miền nghiệm vẫn là tam giác có diện tích $8$ (loại).
- Nếu $m \le 0$: phần bị giữ lại hoặc là tam giác nhỏ ở góc trên bên trái (khi $-4 < m \le 0$, diện tích $\le \frac{1}{2}\cdot 4 \cdot 2 = 4 < 6$, loại), hoặc rỗng ($m \le -4$).
- Khi $0 < m < 4$: đường thẳng $d_m$ cắt cạnh $OA$ tại $C(m; 0)$ và cắt cạnh $AB$ tại $D\left(\frac{4+m}{2}; \frac{4-m}{2}\right)$, cắt góc tam giác $CDA$ đi khỏi $OAB$ để phần còn lại $OCDB$ là một tứ giác.
::
::method-tab{title="Góc nhìn 2: Tính nhanh theo phần tam giác bị cắt bỏ"}
Vì miền tứ giác $OCDB$ có diện tích bằng $6$, phần tam giác vuông $CDA$ bị cắt bỏ khỏi tam giác $OAB$ (diện tích $8$) phải có diện tích:
$$S_{CDA} = 8 - 6 = 2.$$
Tam giác $CDA$ có đáy $CA = 4 - m$ (nằm trên $Ox$) và đường cao hạ từ $D$ là $y_D = \frac{4 - m}{2}$.
Do đó:
$$S_{CDA} = \frac{1}{2}\cdot (4 - m)\cdot \frac{4 - m}{2} = \frac{(4 - m)^2}{4} = 2 \Leftrightarrow (4 - m)^2 = 8.$$
Vì $0 < m < 4$ nên $4 - m = 2\sqrt{2} \Leftrightarrow m = 4 - 2\sqrt{2} \approx 1{,}17$. Kiểm tra thấy $0 < 4 - 2\sqrt{2} < 4$ (thỏa mãn miền nghiệm đúng là tứ giác).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Đọc ngược bất phương trình từ hình vẽ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi nhìn một hình vẽ sẵn trên mặt phẳng $Oxy$, em không cần đoán mò các đáp án trắc nghiệm. Mạch suy luận ngược luôn đi qua 3 câu hỏi rất rõ:
1. Đường thẳng bờ đi qua hai điểm đẹp nào (thường là giao điểm với $Ox$ tại $(a; 0)$ và $Oy$ tại $(0; b)$)? Dùng phương trình đoạn chắn $\frac{x}{a} + \frac{y}{b} = 1$ giúp viết ra ngay phương trình đường thẳng mà không cần giải hệ.
2. Đường bờ là **nét liền** (dấu $\le$ hoặc $\ge$) hay **nét đứt** (dấu $<$ hoặc $>$)?
3. Phần được giữ lại (theo đúng quy ước đề ghi: không bị gạch, hoặc phần tô đậm) chứa điểm dễ thử nào, chẳng hạn $O(0; 0)$? Thay tọa độ điểm đó vào biểu thức $ax + by - c$ để chốt đúng chiều bất đẳng thức.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên mặt phẳng tọa độ $Oxy$, đường thẳng $d$ vẽ bằng **nét đứt** đi qua hai điểm $A(3; 0)$ và $B(0; 2)$. Phần không bị gạch là nửa mặt phẳng bờ $d$ **không chứa** gốc tọa độ $O(0; 0)$. Hãy viết bất phương trình tương ứng với phần không bị gạch đó.

:::step-walkthrough
::step{number="1" title="Viết phương trình đường bờ bằng đoạn chắn"}
Vì $d$ cắt $Ox$ tại $(3; 0)$ và $Oy$ tại $(0; 2)$, phương trình của $d$ là:
$$\frac{x}{3} + \frac{y}{2} = 1 \Leftrightarrow 2x + 3y = 6 \Leftrightarrow 2x + 3y - 6 = 0.$$
::
::step{number="2" title="Chốt dấu bất đẳng thức theo nét vẽ và điểm thử O(0; 0)"}
Tại $O(0; 0)$, giá trị $2(0) + 3(0) - 6 = -6 < 0$. Vì phần không bị gạch **không chứa** $O(0; 0)$, miền cần tìm phải mang dấu ngược lại (dương). Kết hợp bờ là nét đứt (không lấy dấu bằng), bất phương trình cần tìm là:
$$2x + 3y - 6 > 0 \quad (\text{hay } 2x + 3y > 6).$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một hình vẽ trên $Oxy$ mô tả phần không bị gạch là miền tam giác $OAB$ (kể cả các cạnh) với $O(0; 0)$, $A(4; 0)$ và $B(2; 3)$. Hãy viết hệ bất phương trình bậc nhất hai ẩn biểu diễn miền tam giác $OAB$ đó.

:::step-walkthrough
::step{number="1" title="Viết phương trình ba đường thẳng tạo nên ba cạnh tam giác"}
- Cạnh $OA$ nằm trên trục $Ox$: phương trình $y = 0$.
- Cạnh $OB$ đi qua $O(0; 0)$ và $B(2; 3)$: phương trình $3x - 2y = 0$.
- Cạnh $AB$ đi qua $A(4; 0)$ và $B(2; 3)$: vectơ chỉ phương $\overrightarrow{AB} = (-2; 3)$, suy ra vectơ pháp tuyến $\vec{n} = (3; 2)$. Phương trình $AB$: $3(x - 4) + 2(y - 0) = 0 \Leftrightarrow 3x + 2y - 12 = 0$.
::
::step{number="2" title="Chọn một điểm nằm hẳn bên trong tam giác để chốt chiều"}
Chọn điểm trọng tâm hoặc điểm $M(2; 1)$ nằm gọn trong lòng tam giác $OAB$. Thay $M(2; 1)$ vào từng vế trái:
- Với $y$: $y_M = 1 > 0 \Rightarrow y \ge 0$.
- Với $3x - 2y$: $3(2) - 2(1) = 4 > 0 \Rightarrow 3x - 2y \ge 0$.
- Với $3x + 2y - 12$: $3(2) + 2(1) - 12 = -4 < 0 \Rightarrow 3x + 2y \le 12$.
Vậy hệ bất phương trình là $\begin{cases} y \ge 0 \\ 3x - 2y \ge 0 \\ 3x + 2y \le 12 \end{cases}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử lại cả 3 đỉnh O, A, B vào hệ vừa lập"}
Tại $O(0;0)$: $0 \ge 0, 0 \ge 0, 0 \le 12$ (đúng). Tại $A(4;0)$: $0 \ge 0, 12 \ge 0, 12 \le 12$ (đúng). Tại $B(2;3)$: $3 \ge 0, 0 \ge 0, 12 \le 12$ (đúng). Cả 3 đỉnh đều nằm đúng trên giao các đường bờ.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Miền không bị gạch trên mặt phẳng $Oxy$ là một hình bình hành $ABCD$ (kể cả biên) có các đỉnh $A(1; 1)$, $B(4; 1)$, $C(5; 3)$ và $D(2; 3)$. Một đường thẳng $d$ không đi qua $O$ chia đôi diện tích hình bình hành này. Hãy viết hệ bất phương trình biểu diễn miền hình bình hành $ABCD$ và tìm số cặp số nguyên $(x; y)$ nằm bên trong hoặc trên biên của miền nghiệm đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập hệ bất phương trình từ hai cặp cạnh song song"}
- Cạnh $AB$ nằm ngang qua $y = 1$, cạnh $CD$ nằm ngang qua $y = 3$, nên miền nằm giữa hai đường ngang cho ngay $1 \le y \le 3$.
- Cạnh $AD$ đi qua $A(1; 1)$ và $D(2; 3)$ có phương trình $2(x - 1) - (y - 1) = 0 \Leftrightarrow 2x - y = 1$.
- Cạnh $BC$ song song với $AD$ và đi qua $B(4; 1)$ nên có dạng $2x - y = 2(4) - 1 = 7$.
Thử tâm hình bình hành $I(3; 2)$ (trung điểm $AC$): $2(3) - 2 = 4$ nằm giữa $1$ và $7$.
Vậy hệ bất phương trình biểu diễn hình bình hành $ABCD$ là:
$$\begin{cases} 1 \le y \le 3 \\ 1 \le 2x - y \le 7 \end{cases}$$
::
::method-tab{title="Góc nhìn 2: Đếm điểm lưới nguyên theo từng lát cắt ngang y"}
Vì $y \in \mathbb{Z}$ và $1 \le y \le 3$, chỉ có 3 hàng ngang nguyên $y \in \{1; 2; 3\}$:
- Với $y = 1$: $1 \le 2x - 1 \le 7 \Leftrightarrow 1 \le x \le 4 \Rightarrow x \in \{1; 2; 3; 4\}$ (4 điểm).
- Với $y = 2$: $1 \le 2x - 2 \le 7 \Leftrightarrow 1{,}5 \le x \le 4{,}5 \Rightarrow x \in \{2; 3; 4\}$ (3 điểm).
- Với $y = 3$: $1 \le 2x - 3 \le 7 \Leftrightarrow 2 \le x \le 5 \Rightarrow x \in \{2; 3; 4; 5\}$ (4 điểm).
Tổng cộng có $4 + 3 + 4 = 11$ điểm có tọa độ nguyên thuộc miền nghiệm. (Bất kỳ đường thẳng nào đi qua tâm đối xứng $I(3; 2)$ đều chia đôi diện tích hình bình hành).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Tìm GTLN, GTNN của F(x, y) = px + qy" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi cho đường thẳng $px + qy = k$ trượt song song trên mặt phẳng (bằng cách thay đổi giá trị $k$), biểu thức $F(x, y) = px + qy$ sẽ tăng đều theo một chiều vuông góc với đường thẳng đó. Nếu miền nghiệm là một đa giác lồi khép kín, đường thẳng trượt sẽ chạm vào đa giác lần đầu tiên và rời khỏi đa giác lần cuối cùng đều tại một **đỉnh** của đa giác (hoặc dọc theo cả một cạnh nếu đường trượt song song với cạnh đó).

Nếu miền nghiệm **không bị chặn** (ví dụ mở rộng vô hạn ra góc phần tư thứ nhất $x \ge 0, y \ge 0$), khi em đẩy $x, y$ càng ngày càng lớn thì $px + qy$ (với $p, q > 0$) tăng lên $+\infty$ nên không có giá trị lớn nhất, nhưng ở phía ngược lại bị các hàng rào chặn dưới nên vẫn tồn tại giá trị nhỏ nhất tại một trong các đỉnh góc dưới.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm giá trị lớn nhất và giá trị nhỏ nhất của $F(x, y) = 3x + 2y$ trên miền tứ giác $OABC$ ở Dạng 1 Ví dụ 2 (có các đỉnh $O(0; 0)$, $A(3; 0)$, $B(2; 2)$, $C(0; 3)$).

:::step-walkthrough
::step{number="1" title="Tính giá trị biểu thức F tại từng đỉnh của tứ giác"}
- $F(O) = 3(0) + 2(0) = 0$.
- $F(A) = 3(3) + 2(0) = 9$.
- $F(B) = 3(2) + 2(2) = 10$.
- $F(C) = 3(0) + 2(3) = 6$.
::
::step{number="2" title="So sánh để kết luận cực trị"}
Trong bốn giá trị trên, lớn nhất là $10$ và nhỏ nhất là $0$. Vậy $\max F = 10$ đạt tại $(2; 2)$ và $\min F = 0$ đạt tại $(0; 0)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm giá trị nhỏ nhất của $F(x, y) = 5x + 3y$ trên miền nghiệm không bị chặn của hệ bất phương trình:
$$\begin{cases} x \ge 0 \\ y \ge 0 \\ x + y \ge 6 \\ x + 2y \ge 8 \end{cases}$$

:::step-walkthrough
::step{number="1" title="Xác định các đỉnh góc của miền không bị chặn"}
Vẽ hai đường $d_1: x + y = 6$ (qua $(6; 0), (0; 6)$) và $d_2: x + 2y = 8$ (qua $(8; 0), (0; 4)$) trong góc phần tư thứ nhất $x \ge 0, y \ge 0$. Phần thỏa mãn $\ge$ nằm phía trên cả hai đường, mở ra vô hạn lên trên và sang phải.
Các đỉnh rìa dưới của miền nghiệm gồm:
- Giao của $d_2$ và $Ox$: $A(8; 0)$ (kiểm tra $d_1: 8 + 0 = 8 \ge 6$, nhận).
- Giao của $d_1$ và $d_2$: giải $\begin{cases} x + y = 6 \\ x + 2y = 8 \end{cases} \Rightarrow B(4; 2)$.
- Giao của $d_1$ và $Oy$: $C(0; 6)$ (kiểm tra $d_2: 0 + 12 = 12 \ge 8$, nhận).
::
::step{number="2" title="Tính F tại các đỉnh và kiểm chứng xu hướng ra vô cực"}
- $F(A) = 5(8) + 3(0) = 40$.
- $F(B) = 5(4) + 3(2) = 26$.
- $F(C) = 5(0) + 3(6) = 18$.
Vì $x, y$ có thể tăng tùy ý theo miền mở nên $F = 5x + 3y$ không có giá trị lớn nhất, và đạt giá trị nhỏ nhất $\min F = 18$ tại $C(0; 6)$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao F đạt min ở C(0; 6) mà không phải B(4; 2)?"}
Nhìn hàm $F = 5x + 3y$: hệ số của $x$ là $5$ lớn hơn hệ số của $y$ là $3$, tức $x$ "đắt" hơn $y$. Để $F$ nhỏ nhất mà vẫn giữ $x + y \ge 6$, ta muốn đẩy $x$ về nhỏ nhất có thể ($x = 0$) và dồn sang $y = 6$, vừa thỏa $x + 2y = 12 \ge 8$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên miền tứ giác $OABC$ với $O(0; 0)$, $A(3; 0)$, $B(2; 2)$, $C(0; 3)$, xét biểu thức $F(x, y) = mx + y$ (với $m \in \mathbb{R}$). Tìm tất cả giá trị của tham số $m$ sao cho $F(x, y)$ đạt giá trị lớn nhất duy nhất tại đỉnh $B(2; 2)$.

:::method-compare
::method-tab{title="Góc nhìn 1: So sánh giá trị F tại các đỉnh lân cận"}
Vì miền $OABC$ là đa giác lồi, $F(x, y)$ đạt giá trị lớn nhất **duy nhất** tại đỉnh $B(2; 2)$ khi và chỉ khi giá trị tại $B$ lớn hơn hẳn giá trị tại tất cả các đỉnh còn lại:
$$\begin{cases} F(B) > F(O) \\ F(B) > F(A) \\ F(B) > F(C) \end{cases} \Leftrightarrow \begin{cases} 2m + 2 > 0 \\ 2m + 2 > 3m \\ 2m + 2 > 3 \end{cases}$$
Giải từng bất phương trình:
- $2m + 2 > 0 \Leftrightarrow m > -1$.
- $2m + 2 > 3m \Leftrightarrow m < 2$.
- $2m + 2 > 3 \Leftrightarrow m > \frac{1}{2}$.
Giao cả ba điều kiện ta thu được $\frac{1}{2} < m < 2$.
::
::method-tab{title="Góc nhìn 2: Kẹp độ dốc đường mức giữa hai cạnh kề đỉnh B"}
Đường mức $mx + y = k \Leftrightarrow y = -mx + k$ có hệ số góc là $-m$. Để đường thẳng nâng lên cao nhất ($k$ lớn nhất) chỉ chạm đúng đỉnh $B$, độ dốc của nó phải nằm kẹp giữa độ dốc hai cạnh kề $BC$ và $BA$:
- Cạnh $BC$ đi qua $C(0; 3)$ và $B(2; 2)$ có hệ số góc $k_{BC} = \frac{2 - 3}{2 - 0} = -\frac{1}{2}$.
- Cạnh $BA$ đi qua $B(2; 2)$ và $A(3; 0)$ có hệ số góc $k_{BA} = \frac{0 - 2}{3 - 2} = -2$.
Kẹp chặt độ dốc đường mức: $-2 < -m < -\frac{1}{2} \Leftrightarrow \frac{1}{2} < m < 2$. (Nếu $m = \frac{1}{2}$ thì $F$ đạt max trên cả cạnh $BC$; nếu $m = 2$ thì $F$ đạt max trên cả cạnh $BA$).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Mô hình hóa bài toán tối ưu thực tiễn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Các bài toán sản xuất, pha chế hay thuê xe nhìn có vẻ dài chữ nhưng luôn lắp theo đúng 4 mảnh ghép cố định:
1. **Hai đại lượng cần quyết định ($x, y$):** chính là hai đối tượng mà đề hỏi "cần sản xuất bao nhiêu..." hoặc "thuê mấy xe loại A, loại B". Luôn ghi kèm điều kiện tự nhiên $x \ge 0, y \ge 0$ (và $x, y \in \mathbb{N}$ nếu là đồ vật nguyên chiếc).
2. **Các nguồn lực giới hạn (tài nguyên):** mỗi nguồn lực (giờ máy, số vốn, khối lượng nguyên liệu, định mức tối thiểu) tạo thành đúng một bất phương trình bậc nhất hai ẩn. Chú ý dịch chuẩn ngôn ngữ: "tối đa / không quá" là $\le$, còn "ít nhất / tối thiểu / không ít hơn" là $\ge$.
3. **Hàm mục tiêu $F(x, y)$:** đại lượng cần tối đa hóa (lợi nhuận, doanh thu) hoặc tối thiểu hóa (chi phí).
4. **Kiểm tra tính nguyên:** nếu đỉnh tối ưu có tọa độ lẻ (như $3{,}5$) trong bài toán đếm chiếc xe hay cái bàn, ta không được làm tròn bừa vì điểm làm tròn có thể văng ra ngoài miền hàng rào, mà phải kiểm tra các điểm nguyên nằm trong miền nghiệm gần đỉnh đó nhất.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một tiệm bánh làm hai loại bánh A và B. Mỗi hộp bánh A cần $200\text{ g}$ bột, $100\text{ g}$ đường và lãi $30$ nghìn đồng. Mỗi hộp bánh B cần $100\text{ g}$ bột, $200\text{ g}$ đường và lãi $40$ nghìn đồng. Tiệm hiện có $1000\text{ g}$ bột và $1200\text{ g}$ đường. Hỏi tiệm cần làm bao nhiêu hộp mỗi loại để tiền lãi cao nhất?

:::step-walkthrough
::step{number="1" title="Đặt ẩn và viết hệ ràng buộc cùng đơn vị gam"}
Gọi $x, y$ là số hộp bánh loại A và loại B ($x, y \in \mathbb{N}$).
- Lượng bột: $200x + 100y \le 1000 \Leftrightarrow 2x + y \le 10$.
- Lượng đường: $100x + 200y \le 1200 \Leftrightarrow x + 2y \le 12$.
- Điều kiện tự nhiên: $x \ge 0, y \ge 0$.
Hàm lợi nhuận (nghìn đồng): $F(x, y) = 30x + 40y$.
::
::step{number="2" title="Tìm các đỉnh của tứ giác miền nghiệm và so sánh lợi nhuận"}
Tứ giác miền nghiệm có 4 đỉnh: $O(0; 0)$, $A(5; 0)$ (cắt $Ox$ của $2x + y = 10$), $C(0; 6)$ (cắt $Oy$ của $x + 2y = 12$), và giao điểm $B$ của $\begin{cases} 2x + y = 10 \\ x + 2y = 12 \end{cases} \Rightarrow x = \frac{8}{3} \approx 2{,}67,\; y = \frac{14}{3} \approx 4{,}67$.
Vì $B\left(\frac{8}{3}; \frac{14}{3}\right)$ không nguyên, ta kiểm tra nhanh các điểm nguyên sát cạnh $B$ nằm trong miền nghiệm:
- $(2; 5)$: $2(2) + 5 = 9 \le 10$ và $2 + 2(5) = 12 \le 12$ (thỏa mãn), $F(2; 5) = 60 + 200 = 260$.
- $(3; 4)$: $2(3) + 4 = 10 \le 10$ và $3 + 8 = 11 \le 12$ (thỏa mãn), $F(3; 4) = 90 + 160 = 250$.
- $(1; 5)$ cho $230$, $C(0; 6)$ cho $240$, $A(5; 0)$ cho $150$.
Vậy tiệm nên làm $2$ hộp bánh A và $5$ hộp bánh B để thu lãi lớn nhất là $260$ nghìn đồng.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trang trại cần mua hai loại thức ăn tổng hợp $X$ và $Y$ để trộn khẩu phần ngày cho đàn bò. Mỗi kg loại $X$ giá $15$ nghìn đồng, chứa $2$ đơn vị đạm và $3$ đơn vị chất xơ. Mỗi kg loại $Y$ giá $20$ nghìn đồng, chứa $4$ đơn vị đạm và $2$ đơn vị chất xơ. Mỗi ngày đàn bò cần **ít nhất** $24$ đơn vị đạm và **ít nhất** $20$ đơn vị chất xơ. Cần mua bao nhiêu kg mỗi loại để chi phí thấp nhất?

:::step-walkthrough
::step{number="1" title="Chuyển hóa điều kiện 'ít nhất' thành miền không bị chặn"}
Gọi $x, y$ là số kg thức ăn loại $X, Y$ ($x \ge 0, y \ge 0$).
Chi phí (nghìn đồng): $C(x, y) = 15x + 20y$.
Hệ ràng buộc:
$$\begin{cases} x \ge 0,\; y \ge 0 \\ 2x + 4y \ge 24 \Leftrightarrow x + 2y \ge 12 \quad (d_1) \\ 3x + 2y \ge 20 \quad (d_2) \end{cases}$$
::
::step{number="2" title="Tìm các đỉnh góc dưới và tính chi phí"}
- Giao $d_2$ với $Ox$: $3x = 20 \Rightarrow A\left(\frac{20}{3}; 0\right)$ (kiểm tra $d_1$: $\frac{20}{3} < 12$, loại vì không đủ đạm). Giao với $Ox$ thực sự thuộc miền là từ $d_1$: $A'(12; 0)$.
- Giao $d_1$ và $d_2$: giải $\begin{cases} x + 2y = 12 \\ 3x + 2y = 20 \end{cases} \Rightarrow B(4; 4)$.
- Giao $d_2$ với $Oy$: $C(0; 10)$ (kiểm tra $d_1$: $0 + 20 = 20 \ge 12$, nhận).
Tính chi phí tại 3 đỉnh rìa dưới:
- $C(A') = 15(12) + 0 = 180$.
- $C(B) = 15(4) + 20(4) = 140$.
- $C(C) = 0 + 20(10) = 200$.
Vậy mua $4\text{ kg}$ loại $X$ và $4\text{ kg}$ loại $Y$ cho chi phí thấp nhất là $140$ nghìn đồng.
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nhanh giao điểm d1, d2 và tính C(x, y)"}
1. Vào hệ 2 ẩn: `[MENU] [9] [1] [2]`, nhập `1 = 2 = 12 = 3 = 2 = 20 =`, nhấn `[=]` ra ngay `x = 4`, `y = 4`.
2. Chuyển `[MENU] [1]`, nhập `15X + 20Y`, bấm `[CALC]` rồi nhập `4 = 4 =` kiểm tra đúng `140`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Mức độ VD/VDC đề THPT).** Một xưởng mộc sản xuất hai loại bàn học $X$ và $Y$. Để hoàn thiện một bàn loại $X$ cần $2$ giờ cắt gỗ và $3$ giờ lắp ráp, mang lại lợi nhuận $400$ nghìn đồng. Để hoàn thiện một bàn loại $Y$ cần $4$ giờ cắt gỗ và $2$ giờ lắp ráp, mang lại lợi nhuận $500$ nghìn đồng. Trong một tuần, xưởng có tối đa $40$ giờ cắt gỗ và $36$ giờ lắp ráp. Theo hợp đồng sẵn có, mỗi tuần xưởng phải làm ít nhất $2$ bàn loại $X$ và tổng số bàn cả hai loại không vượt quá $13$ chiếc. Tìm lợi nhuận lớn nhất (đơn vị: triệu đồng) mà xưởng có thể thu được trong một tuần.

:::method-compare
::method-tab{title="Góc nhìn 1: Vẽ ngũ giác lồi và lọc giao điểm bẫy"}
Gọi $x, y$ là số bàn loại $X$ và $Y$ ($x, y \in \mathbb{N}$). Hàm lợi nhuận (triệu đồng): $F(x, y) = 0{,}4x + 0{,}5y$.
Hệ bất phương trình:
$$\begin{cases} 2x + 4y \le 40 \Leftrightarrow x + 2y \le 20 \quad (d_1) \\ 3x + 2y \le 36 \quad (d_2) \\ x + y \le 13 \quad (d_3) \\ x \ge 2 \quad (d_4) \\ y \ge 0 \quad (d_5) \end{cases}$$
Chú ý giao điểm $d_1 \cap d_2 = (8; 6)$ thoạt nhìn cho $F = 6{,}2$, nhưng vi phạm ràng buộc $d_3$ ($8 + 6 = 14 > 13$) nên **bị loại**!
Lần lượt kiểm tra 5 đỉnh thực sự của ngũ giác miền nghiệm $ABCDE$:
- $A(2; 0) \Rightarrow F(A) = 0{,}8$.
- $B(12; 0) \Rightarrow F(B) = 4{,}8$.
- $C(10; 3) = d_2 \cap d_3$ (thỏa $d_1: 16 \le 20$) $\Rightarrow F(C) = 5{,}5$.
- $D(6; 7) = d_3 \cap d_1$ (thỏa $d_2: 32 \le 36$) $\Rightarrow F(D) = 5{,}9$.
- $E(2; 9) = d_1 \cap d_4$ (thỏa $d_2: 24 \le 36$, $d_3: 11 \le 13$) $\Rightarrow F(E) = 5{,}3$.
Vì $(6; 7)$ là số tự nhiên, lợi nhuận lớn nhất là $5{,}9$ triệu đồng.
::
::method-tab{title="Góc nhìn 2: Tổ hợp tuyến tính theo độ dốc không cần vẽ hình"}
So sánh tỉ số hệ số của $x$ trên hệ số của $y$ ở hàm mục tiêu và ba đường chặn trên:
- $F$: $\frac{0{,}4}{0{,}5} = 0{,}8$.
- $d_1$: $\frac{1}{2} = 0{,}5$; $d_3$: $\frac{1}{1} = 1$; $d_2$: $\frac{3}{2} = 1{,}5$.
Vì $0{,}8$ kẹp giữa $0{,}5$ (của $d_1$) và $1$ (của $d_3$), ta tách:
$$0{,}4x + 0{,}5y = \alpha(x + 2y) + \beta(x + y) \Rightarrow \begin{cases} \alpha + \beta = 0{,}4 \\ 2\alpha + \beta = 0{,}5 \end{cases} \Rightarrow \alpha = 0{,}1,\; \beta = 0{,}3.$$
Cả $\alpha, \beta > 0$ nên:
$$F(x, y) = 0{,}1(x + 2y) + 0{,}3(x + y) \le 0{,}1(20) + 0{,}3(13) = 5{,}9.$$
Dấu bằng xảy ra tại giao của $d_1$ và $d_3$ là $(6; 7)$, kiểm tra nhanh thỏa $3(6)+2(7) = 32 \le 36$, $6 \ge 2, 7 \ge 0$, nguyên. Chốt ngay $5{,}9$ triệu đồng.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 2 ít công thức nhớ vẹt, nhưng rất nhiều bạn bị mất điểm oan vì đọc lướt một chi tiết nhỏ trên hình hoặc trong câu chữ. Em hãy dùng bốn điểm kiểm tra nhanh dưới đây để tự rà lại bài làm trước khi nộp.

::trap-alert{title="Vướng 1: Đọc ngược hình vẽ vì thói quen gạch bỏ hay tô màu"}
Nhiều bạn quen thấy "phần trắng là miền nghiệm", nên gặp hình vẽ ghi chú "phần tô đậm là miền nghiệm" vẫn chọn phần trắng làm cho toàn bộ dấu bất đẳng thức bị lật ngược. Tương tự, nhiều bạn hay thử điểm $O(0; 0)$ ngay cả khi đường thẳng $2x - 3y = 0$ đi qua đúng gốc tọa độ $O$. Cách tự gỡ trong 3 giây: (1) Đọc kỹ chú thích hình xem phần nào được giữ lại; (2) Nếu đường thẳng đi qua $O(0; 0)$, đổi sang thử điểm $(1; 0)$ hoặc $(0; 1)$; (3) Chú ý nét đứt ($<, >$) không nhận điểm nằm ngay trên đường bờ.
::

::trap-alert{title="Vướng 2: Nhận nhầm giao điểm 'ma' nằm ngoài miền nghiệm"}
Khi vẽ nháp vội trên giấy không kẻ ô vuông, hai đường thẳng $d_1$ và $d_2$ cắt nhau tại một điểm trông rất đẹp (như $(8; 6)$ ở Ví dụ 3 Dạng 4) khiến nhiều bạn thay thẳng vào $F$ mà quên kiểm tra xem điểm đó có bị đường $d_3$ chặt mất hay không. Cách tự gỡ cực đơn giản: bất kỳ giao điểm nào vừa giải được từ hai đường, em hãy **thay thử ngay vào tất cả các bất phương trình còn lại trong hệ**. Chỉ cần sai 1 điều kiện là gạch bỏ giao điểm đó ngay lập tức.
::

::trap-alert{title="Vướng 3: Làm tròn bừa tọa độ lẻ trong bài toán đếm số nguyên"}
Ở bài toán tìm số chiếc xe, số hộp bánh ($x, y \in \mathbb{N}$), nếu giao điểm đỉnh tối ưu ra số lẻ như $(2{,}67; 4{,}67)$, rất nhiều bạn làm tròn thành $(3; 5)$ mà không biết điểm $(3; 5)$ đã bước ra ngoài hàng rào ràng buộc! Cách tự gỡ: viết thử tọa độ làm tròn vào lại tất cả các bất phương trình; nếu vi phạm thì lùi từng đơn vị sang các điểm nguyên lân cận nằm bên trong miền nghiệm (như $(2; 5), (3; 4), (2; 4)$) rồi tính trực tiếp $F$ để so sánh.
::

::trap-alert{title="Vướng 4: Nhầm đơn vị đo và chiều bất đẳng thức 'ít nhất' với 'tối đa'"}
Đề thi rất hay cho lợi nhuận từng sản phẩm bằng "nghìn đồng" nhưng câu trả lời cuối cùng lại yêu cầu "triệu đồng", hoặc cho giới hạn giờ máy là "giờ" nhưng thời gian làm một sản phẩm tính bằng "phút". Cách tự gỡ: trước khi lập hệ, khoanh tròn toàn bộ đơn vị ở hai vế và quy về cùng một đơn vị (chẳng hạn cùng đổi ra giờ, cùng đổi ra gam, cùng đổi ra triệu đồng), rồi đọc to một lượt các cụm từ "tối đa ($\le$)", "không quá ($\le$)", "ít nhất ($\ge$)", "không ít hơn ($\ge$)".
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp thiết kế giao diện tương tác, khối Markdown, ma trận kỳ thi và các lưu ý kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `ComarkMarkdownRenderer` (bảng GFM cho bảng phân bổ nguồn lực và bảng giá trị tại đỉnh, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`), `StemMarkdownRenderer` (hỗ trợ `\begin{cases}`, `\le`, `\ge`, `<`, `>`).
- **Hạn chế của `math-2d` hiện tại (`packages/domain/src/stem-blocks.ts`):** Chỉ vẽ được hàm tường minh $y = f(x)$, không vẽ được đường thẳng đứng $x = x_0$, không tô nửa mặt phẳng, không đánh dấu đa giác miền nghiệm và đường mức mục tiêu.
- **Khối mới ưu tiên cao nhất (`linear-programming-2d` fence) và `::casio-steps`:** Hỗ trợ vẽ trực tiếp $ax + by \le c$ (kể cả $x = 2$, $y = 0$), kiểu nét `solid`/`dashed`, chế độ `shadeMode: "exclude_hatch" | "include_fill"` tương thích cả KNTT, CTST và Cánh diều, kèm thanh trượt đường mức $px + qy = k$ và lưới điểm nguyên.

````markdown
```linear-programming-2d
{
  "xDomain": [-1, 15],
  "yDomain": [-1, 12],
  "shadeMode": "exclude_hatch",
  "constraints": [
    { "id": "d1", "a": 1, "b": 2, "op": "<=", "c": 20, "label": "x + 2y <= 20" },
    { "id": "d2", "a": 3, "b": 2, "op": "<=", "c": 36, "label": "3x + 2y <= 36" },
    { "id": "d3", "a": 1, "b": 1, "op": "<=", "c": 13, "label": "x + y <= 13" },
    { "id": "d4", "a": 1, "b": 0, "op": ">=", "c": 2, "label": "x >= 2" },
    { "id": "d5", "a": 0, "b": 1, "op": ">=", "c": 0, "label": "y >= 0" }
  ],
  "vertices": [
    { "label": "A", "coords": [2, 0] },
    { "label": "B", "coords": [12, 0] },
    { "label": "C", "coords": [10, 3] },
    { "label": "D", "coords": [6, 7], "optimal": true },
    { "label": "E", "coords": [2, 9] }
  ],
  "objective": {
    "p": 0.4,
    "q": 0.5,
    "kInitial": 4.0,
    "kOptimal": 5.9,
    "interactiveSlider": true
  },
  "showIntegerGrid": true
}
```
````

````markdown
```markdown
::casio-steps{model="fx-580VN X" title="Tìm giao điểm d1 và d3 rồi tính F(x, y)"}
1. Chọn chế độ hệ 2 ẩn: `[MENU] [9] [1] [2]`
2. Nhập hệ số d1 và d3: `1 = 2 = 20 = 1 = 1 = 13 =` -> Nhấn `[=]` thu được `x = 6`, `y = 7`.
3. Chuyển về chế độ tính thường `[MENU] [1]`, nhập `0.4X + 0.5Y`, bấm `[CALC]` nhập `6 = 7 =` thu được `5.9`.
::
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần III Trả lời ngắn mức VD về bài toán tối ưu lợi nhuận, chi phí vận tải, sản xuất, pha chế; đôi khi kết hợp điều kiện nguyên. | VD đến VDC | Song hành với bài toán cực trị đạo hàm lớp 12 trong nhóm tối ưu thực tế. |
| ĐGNL ĐHQG Hà Nội (HSA) | Phân bổ nguồn lực 2 sản phẩm hoặc đọc miền nghiệm đa giác lồi tính diện tích và cực trị. | TH đến VD | Kết hợp lập hệ phương trình và tính diện tích đa giác tọa độ. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán kinh tế ứng dụng yêu cầu mô hình hóa bảng dữ liệu thành hệ ràng buộc để tối ưu doanh thu. | TH đến VD | Liên kết với nhóm câu hỏi xử lý bảng số liệu thực tế. |
| ĐGTD ĐHBK Hà Nội (TSA) | Quy hoạch tuyến tính có điều kiện nguyên hoặc thêm tham số $m$ thay đổi độ dốc hàm lợi nhuận. | VD đến VDC | Nối thẳng sang tư duy tối ưu hóa rời rạc ở bậc đại học. |

- **Khung sinh đề biến thể:** (1) Sản xuất 2 sản phẩm có ràng buộc phụ để tạo giao điểm "ma" bị loại; (2) Pha chế / dinh dưỡng tối thiểu hóa chi phí trên miền không bị chặn ở góc phần tư thứ nhất; (3) Quy hoạch nguyên trên lưới nhỏ có đỉnh tối ưu bán nguyên như $(2{,}5; 4{,}5)$.

### Điểm mù kỹ thuật cần lưu ý

1. **Xung đột quy ước gạch bỏ (KNTT, CTST) và tô màu (Cánh diều):** Khối `linear-programming-2d` cần nút chuyển đổi `shadeMode` ngay trên giao diện học sinh để không bị đọc ngược hình.
2. **Tối ưu liên tục với tối ưu nguyên:** Cần tách bài luyện tập có kiểm tra điểm lưới nguyên lân cận khi đỉnh tối ưu ra phân số.
3. **Liên kết hai chiều với Chương 7 ($Oxy$):** Công thức tính diện tích đa giác miền nghiệm và kiểm tra hai điểm cùng phía hay khác phía với đường thẳng là cầu nối trực tiếp sang Chương 7.
4. **Hiển thị mobile 375px:** Không nhồi cả 5 nhãn phương trình trực tiếp lên mặt phẳng tọa độ; cho phép chạm từng hàng chú giải để làm nổi bật đúng 1 đường bờ và miền gạch của nó.
5. **Nhập dấu `,` và `.` trong `ShortResponseQuestion`:** Hỗ trợ học sinh Việt Nam nhập cả `5,9` lẫn `5.9` mà không bị chấm sai định dạng.
