---
topicId: math-12-ch02-vecto-he-toa-do-oxyz
subject: math
grade: 12
chapterNumber: 2
title: Vectơ và hệ trục tọa độ trong không gian Oxyz
gdpt2018Textbooks:
  kntt: "Chương II (Bài 6 đến Bài 8): Vectơ và hệ trục tọa độ trong không gian"
  ctst: "Chương II (Bài 1 đến Bài 3): Vectơ và hệ tọa độ trong không gian"
  cd: "Chương II (Bài 1 đến Bài 3): Tọa độ của vectơ trong không gian"
examWeight:
  thptQuocGia: "10% đến 15% tổng điểm trực tiếp (1 đến 2 câu Phần I, 1 câu Phần II hoặc Phần III mô hình hóa thực tế 3D), đồng thời là nền bắt buộc cho toàn bộ Chương 5"
  hsa: "8% đến 10% phần Tư duy định lượng"
  vact: "8% đến 10% phần Toán học"
  tsa: "10% đến 12% phần Tư duy Toán học"
estimatedStudyHours: 14
prerequisites:
  - math-10-ch04-vecto-trong-mat-phang
  - math-10-ch07-phuong-phap-toa-do-oxy
  - math-11-ch07-quan-he-vuong-goc-khong-gian
unlocks:
  - math-12-ch05-phuong-phap-toa-do-oxyz
  - physics-12-tu-truong-luc-tu
---

# Chương 2: Vectơ và hệ trục tọa độ trong không gian Oxyz

## 1. Bắt đầu nhẹ nhàng: Từ bản đồ phẳng thêm đúng một thước đo độ cao

Nếu lớp 10 em đã quen dùng hai con số $(x; y)$ để chấm vị trí một quán cà phê trên bản đồ phẳng, thì sang lớp 12 hãy tưởng tượng có một chiếc drone đang bay lơ lửng ngay phía trên quán cà phê đó. Để nói rõ chiếc drone đang ở đâu, ta chỉ cần gắn thêm đúng một thước đo thẳng đứng $Oz$ chỉ độ cao $z$. Hệ trục $Oxyz$ thực chất chỉ là ghép thêm một chiều cao vào hệ $Oxy$ quen thuộc, nên gần 90% công thức tọa độ ở lớp 10 vẫn giữ nguyên, chỉ nối thêm thành phần thứ ba!

Vectơ trong không gian đóng vai trò như một lệnh di chuyển 3 chiều. Khi viết $\overrightarrow{AB} = (3; -2; 5)$, điều đó có nghĩa để đi từ $A$ đến $B$, em tiến $3$ bước theo hướng $Ox$, lùi $2$ bước theo hướng $Oy$, rồi bay lên $5$ bước theo hướng $Oz$. Điều tuyệt vời nhất là nhờ bộ ba con số này, những câu hỏi khó nhìn bằng mắt thường trong không gian như "hai thanh giằng trong mái nhà có vuông góc nhau không?" hay "lực căng trên ba sợi dây treo đèn chùm là bao nhiêu?" lập tức biến thành các phép cộng nhân số học đơn giản.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Thay đổi lớn của GDPT 2018 là chuyển toàn bộ phần "Vectơ trong không gian" từ lớp 11 lên đầu lớp 12 để nối liền mạch với "Hệ trục tọa độ $Oxyz$". Lưu ý quan trọng: **tích có hướng của hai vectơ chưa học ở Chương 2** mà chuyển sang Chương 5 khi viết phương trình mặt phẳng.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 3 bài (Bài 6, 7, 8) đi từ vectơ không gian, hệ trục đến biểu thức tọa độ. | 3 bài (Bài 1, 2, 3) giữ cùng trình tự, tăng bài tập định vị và góc nhìn camera. | 3 bài (Bài 1, 2, 3) nhấn mạnh phân tích lực 3D và ứng dụng xây dựng, hàng không. |
| Quy ước trục $Oxyz$ | Dùng quy tắc bàn tay phải tiêu chuẩn ($Ox$ ra trước, $Oy$ sang phải, $Oz$ lên trên). | Dùng cùng hệ tọa độ thuận nhưng nhiều bài gán $Ox$ hướng Nam, $Oy$ hướng Đông, $Oz$ thẳng đứng. | Nhấn mạnh cách chọn gốc $O$ linh hoạt để nhiều đỉnh nằm trên các trục tọa độ nhất. |
| Trọng tâm thực tế | Tổng hợp lực kéo 3D, định vị máy bay qua radar. | Tọa độ hóa phòng học, mái nhà, cảm biến chuyển động. | Vận tốc máy bay kết hợp gió, cân bằng lực treo cáp. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đi từ những phép ghép mũi tên trực quan ở Dạng 1 sang gắn tọa độ ở Dạng 2, 3 và các bài toán cực trị làm bước đệm cho Chương 5 ở Dạng 4.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Phép toán vectơ thuần túy trong không gian" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi chưa gắn hệ trục tọa độ, mọi bài toán vectơ trong không gian đều dựa trên ba phép ghép hình tự nhiên:
- **Quy tắc ba điểm và quy tắc hình bình hành:** nối đuôi nhau ($\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$) hoặc ghép hai cạnh xuất phát cùng đỉnh thành đường chéo mặt phẳng.
- **Quy tắc hình hộp:** mở rộng quy tắc hình bình hành ra 3 chiều. Tại một đỉnh $A$ của hình hộp, ba cạnh xuất phát là $\overrightarrow{AB}, \overrightarrow{AD}, \overrightarrow{AA'}$ tạo thành ba bước đi dọc dài, rộng, cao; cộng cả ba lại sẽ đưa em đi xuyên tâm sang đúng đỉnh đối diện $C'$: $\overrightarrow{AB} + \overrightarrow{AD} + \overrightarrow{AA'} = \overrightarrow{AC'}$.
- **Tính góc và cân bằng lực:** góc giữa hai vectơ $(\vec{u}, \vec{v})$ bắt buộc phải đưa hai vectơ về **chung một điểm gốc** rồi mới đo. Với bài toán cân bằng lực 3D, tổng tất cả các vectơ lực tác dụng vào vật đứng yên bằng $\vec{0}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình hộp $ABCD.A'B'C'D'$. Hãy rút gọn biểu thức vectơ $\vec{u} = \overrightarrow{AB} + \overrightarrow{AD} + \overrightarrow{AA'} + \overrightarrow{C'A}$.

:::step-walkthrough
::step{number="1" title="Áp dụng quy tắc hình hộp từ đỉnh $A$"}
Ba vectơ $\overrightarrow{AB}, \overrightarrow{AD}, \overrightarrow{AA'}$ chung gốc $A$ nằm trên ba cạnh xuất phát từ $A$ của hình hộp, nên tổng của chúng chính là vectơ đường chéo $\overrightarrow{AC'}$.
::
::step{number="2" title="Cộng nối đuôi về vectơ không"}
Thay vào biểu thức: $\vec{u} = \overrightarrow{AC'} + \overrightarrow{C'A} = \overrightarrow{AA} = \vec{0}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho tứ diện đều $ABCD$ cạnh $a$. Gọi $M$ là trung điểm $AB$, $N$ là trung điểm $CD$. Tính góc giữa hai vectơ $\overrightarrow{AB}$ và $\overrightarrow{CD}$, từ đó tính độ dài đoạn $MN$.

:::step-walkthrough
::step{number="1" title="Phân tích về chung một gốc để tính tích vô hướng"}
Tách $\overrightarrow{CD} = \overrightarrow{AD} - \overrightarrow{AC}$ để xuất hiện gốc $A$ chung với $\overrightarrow{AB}$:
$$\overrightarrow{AB} \cdot \overrightarrow{CD} = \overrightarrow{AB} \cdot \overrightarrow{AD} - \overrightarrow{AB} \cdot \overrightarrow{AC} = a^2\cos 60^\circ - a^2\cos 60^\circ = 0.$$
Vì tích vô hướng bằng $0$, góc $(\overrightarrow{AB}, \overrightarrow{CD}) = 90^\circ$.
::
::step{number="2" title="Tính độ dài $MN$ nhờ trung tuyến tam giác đều"}
Tam giác $ACD$ và $BCD$ là hai tam giác đều cạnh $a$ có chung cạnh $CD$, nên $AN = BN = \frac{a\sqrt{3}}{2}$.
Tam giác $NAB$ cân tại $N$ có $NM$ là trung tuyến nên $NM \perp AB$. Áp dụng định lý Pythagoras trong tam giác vuông $NMA$:
$$MN = \sqrt{AN^2 - AM^2} = \sqrt{\frac{3a^2}{4} - \frac{a^2}{4}} = \frac{a\sqrt{2}}{2}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một chiếc đèn chùm nặng $30\text{ N}$ được treo cân bằng bởi ba sợi dây cáp $SA, SB, SC$ giống nhau có độ dài bằng nhau, tạo với phương thẳng đứng một góc $30^\circ$ và các hình chiếu xuống mặt phẳng ngang tạo với nhau các góc $120^\circ$. Tính lực căng trên mỗi sợi dây cáp (làm tròn đến hàng phần mười Newton).

:::method-compare
::method-tab{title="Góc nhìn 1: Chiếu cân bằng lực lên phương thẳng đứng"}
Gọi $T$ là độ lớn lực căng trên mỗi sợi dây ($|\vec{F}_1| = |\vec{F}_2| = |\vec{F}_3| = T$).
Do tính đối xứng quay $120^\circ$ quanh trục thẳng đứng, tổng các thành phần nằm ngang của ba lực tự triệt tiêu hoàn toàn.
Trên phương thẳng đứng hướng lên, mỗi sợi dây đóng góp thành phần $T\cos 30^\circ$. Để thắng trọn trọng lực $P = 30\text{ N}$ hướng xuống:
$$3 T \cos 30^\circ = 30 \Leftrightarrow T \cdot \frac{3\sqrt{3}}{2} = 30 \Leftrightarrow T = \frac{20}{\sqrt{3}} \approx 11{,}5\text{ N}.$$
::
::method-tab{title="Góc nhìn 2: Tọa độ hóa vectơ lực tại điểm treo $S$"}
Đặt hệ trục $Oxyz$ với gốc tại điểm treo, trục $Oz$ thẳng đứng hướng lên, khi đó trọng lực là $\vec{P} = (0; 0; -30)$.
Các vectơ đơn vị hướng dọc theo ba sợi dây hướng lên trên, nằm trên mặt nón góc $30^\circ$ so với $Oz$ (bán kính ngang $\sin 30^\circ = \frac{1}{2}$, cao độ $\cos 30^\circ = \frac{\sqrt{3}}{2}$) và cách đều nhau $120^\circ$:
$$\vec{e}_1 = \left(\frac{1}{2}; 0; \frac{\sqrt{3}}{2}\right),\quad \vec{e}_2 = \left(-\frac{1}{4}; \frac{\sqrt{3}}{4}; \frac{\sqrt{3}}{2}\right),\quad \vec{e}_3 = \left(-\frac{1}{4}; -\frac{\sqrt{3}}{4}; \frac{\sqrt{3}}{2}\right).$$
Điều kiện cân bằng $T(\vec{e}_1 + \vec{e}_2 + \vec{e}_3) + \vec{P} = \vec{0}$ cho:
$$\left(0;\ 0;\ \frac{3\sqrt{3}}{2}T - 30\right) = (0; 0; 0) \Rightarrow T = \frac{20}{\sqrt{3}} \approx 11{,}5\text{ N}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tọa độ điểm, hình chiếu, đối xứng và phép toán tọa độ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học thuộc lòng 13 công thức hình chiếu và đối xứng. Hãy nhớ đúng một quy tắc **"Giữ nguyên phần được nhắc tên"**:
- **Hình chiếu vuông góc** lên một trục hay mặt phẳng tọa độ: giữ nguyên các thành phần có mặt trong tên gọi, cho các thành phần vắng mặt bằng $0$. Ví dụ chiếu lên mặt $(Oxz)$ thì giữ $x, z$ và cho $y = 0$; chiếu lên trục $Oy$ thì giữ $y$ và cho $x = 0, z = 0$.
- **Điểm đối xứng** qua một trục hay mặt phẳng tọa độ: giữ nguyên các thành phần có mặt trong tên gọi, **đổi dấu** các thành phần vắng mặt (vì phần vắng mặt phải băng qua vạch số $0$ sang phía bên kia). Ví dụ đối xứng qua trục $Oy$ thì giữ $y$, đổi dấu $x$ và $z$.

Với phép tính vectơ tọa độ, mọi công thức đều giữ nguyên nhịp điệu từ mặt phẳng $Oxy$: trừ đầu cho đuôi $\overrightarrow{AB} = (x_B - x_A; y_B - y_A; z_B - z_A)$, cộng đều chia đôi cho trung điểm, chia ba cho trọng tâm tam giác, và nhân từng cặp tọa độ cộng lại cho tích vô hướng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong không gian $Oxyz$, cho vectơ $\vec{u} = 2\vec{i} - 5\vec{k}$ và hai điểm $A(1; -2; 3)$, $B(3; 4; -1)$. Tìm tọa độ của $\vec{u}$, $\overrightarrow{AB}$, trung điểm $I$ của $AB$ và hình chiếu vuông góc $H$ của $A$ lên mặt phẳng $(Oxz)$.

:::step-walkthrough
::step{number="1" title="Đọc tọa độ vectơ và điền số $0$ vào vị trí khuyết"}
$\vec{u} = 2\vec{i} + 0\vec{j} - 5\vec{k} \Rightarrow \vec{u} = (2; 0; -5)$.
$\overrightarrow{AB} = (3 - 1; 4 - (-2); -1 - 3) = (2; 6; -4)$.
::
::step{number="2" title="Tìm trung điểm và hình chiếu"}
Trung điểm $I = \left(\frac{1+3}{2}; \frac{-2+4}{2}; \frac{3-1}{2}\right) = (2; 1; 1)$.
Chiếu $A(1; -2; 3)$ lên $(Oxz)$: giữ $x, z$, cho $y = 0 \Rightarrow H(1; 0; 3)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong $Oxyz$, cho ba điểm $A(1; 2; -1)$, $B(2; -1; 3)$, $C(-4; 7; 5)$. Tìm tọa độ điểm $D$ để tứ giác $ABCD$ là hình bình hành và tìm điểm $M$ thuộc trục $Oy$ sao cho $MA = MB$.

:::step-walkthrough
::step{number="1" title="Dùng cặp vectơ đối song song cùng hướng cho hình bình hành $ABCD$"}
Đi theo vòng tên $A \to B \to C \to D$, cạnh đối cùng hướng với $\overrightarrow{AB}$ là $\overrightarrow{DC}$ (chú ý không viết $\overrightarrow{CD}$).
Ta có $\overrightarrow{AB} = (1; -3; 4)$ và $\overrightarrow{DC} = (-4 - x_D; 7 - y_D; 5 - z_D)$.
Cho hai vectơ bằng nhau: $-4 - x_D = 1 \Rightarrow x_D = -5$; $7 - y_D = -3 \Rightarrow y_D = 10$; $5 - z_D = 4 \Rightarrow z_D = 1$.
Vậy $D(-5; 10; 1)$.
::
::step{number="2" title="Tham số hóa điểm $M \in Oy$ và giải $MA^2 = MB^2$"}
Vì $M \in Oy$ nên $M(0; y; 0)$. Phương trình $MA^2 = MB^2$ là:
$$(0 - 1)^2 + (y - 2)^2 + (0 + 1)^2 = (0 - 2)^2 + (y + 1)^2 + (0 - 3)^2$$
$$\Leftrightarrow y^2 - 4y + 6 = y^2 + 2y + 14 \Leftrightarrow -6y = 8 \Leftrightarrow y = -\frac{4}{3}.$$
Vậy $M\left(0; -\frac{4}{3}; 0\right)$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong $Oxyz$, cho tam giác $ABC$ có $A(1; 2; 0)$, $B(-1; 0; 2)$, $C(2; 3; 1)$. Tính góc $\widehat{BAC}$ (làm tròn đến hàng phần mười độ) và diện tích tam giác $ABC$ bằng tích vô hướng (không dùng tích có hướng).

:::method-compare
::method-tab{title="Góc nhìn 1: Tính $\cos A$, đổi sang $\sin A$ rồi tính diện tích"}
Tính hai vectơ xuất phát từ đỉnh $A$:
$$\overrightarrow{AB} = (-2; -2; 2),\quad \overrightarrow{AC} = (1; 1; 1).$$
Độ dài hai cạnh: $AB = \sqrt{4 + 4 + 4} = 2\sqrt{3}$, $AC = \sqrt{1 + 1 + 1} = \sqrt{3}$.
Tích vô hướng: $\overrightarrow{AB} \cdot \overrightarrow{AC} = (-2)(1) + (-2)(1) + 2(1) = -2$.
Suy ra:
$$\cos\widehat{BAC} = \frac{\overrightarrow{AB}\cdot\overrightarrow{AC}}{AB \cdot AC} = \frac{-2}{2\sqrt{3}\cdot\sqrt{3}} = -\frac{1}{3} \Rightarrow \widehat{BAC} \approx 109{,}5^\circ.$$
Từ $\sin^2 A + \cos^2 A = 1$ (với $\sin A > 0$), ta có $\sin\widehat{BAC} = \sqrt{1 - \frac{1}{9}} = \frac{2\sqrt{2}}{3}$.
Diện tích tam giác $ABC$:
$$S_{\triangle ABC} = \frac{1}{2} AB \cdot AC \cdot \sin\widehat{BAC} = \frac{1}{2} \cdot 2\sqrt{3} \cdot \sqrt{3} \cdot \frac{2\sqrt{2}}{3} = 2\sqrt{2}.$$
::
::method-tab{title="Góc nhìn 2: Công thức diện tích trực tiếp theo tích vô hướng"}
Thay vì đi vòng qua $\sin A$, rút gọn trực tiếp $\frac{1}{2} AB \cdot AC \sqrt{1 - \cos^2 A}$ ta có công thức tính diện tích rất gọn cho Chương 2:
$$S_{\triangle ABC} = \frac{1}{2}\sqrt{|\overrightarrow{AB}|^2|\overrightarrow{AC}|^2 - (\overrightarrow{AB}\cdot\overrightarrow{AC})^2}.$$
Thay số: $|\overrightarrow{AB}|^2 = 12$, $|\overrightarrow{AC}|^2 = 3$, $\overrightarrow{AB}\cdot\overrightarrow{AC} = -2$:
$$S_{\triangle ABC} = \frac{1}{2}\sqrt{12 \cdot 3 - (-2)^2} = \frac{1}{2}\sqrt{32} = 2\sqrt{2}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Mô hình hóa bài toán thực tế bằng hệ trục Oxyz" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đề thi GDPT 2018 rất chuộng các bài toán định vị radar, camera phòng học, máy bay hay drone trong không gian 3D. Điểm mấu chốt không nằm ở phép tính khó, mà nằm ở bước **dựng bản đồ tọa độ sạch sẽ từ mô tả tiếng Việt**.

Em hãy đi qua đúng ba bước sau:
1. **Đọc kỹ quy ước gốc và hướng ba trục:** trục $Ox$ chỉ hướng nào (thường là Đông hoặc Nam), trục $Oy$ chỉ hướng nào, trục $Oz$ là độ cao, và toàn bộ số liệu đã đổi về cùng một đơn vị (mét hay kilômét) chưa.
2. **Ghi tọa độ các mốc cố định** và biểu diễn vị trí chuyển động thẳng đều theo thời gian $t$: $\vec{r}(t) = \vec{r}_0 + t\vec{v}$.
3. **Dùng công thức khoảng cách và tích vô hướng** để trả lời câu hỏi về độ dài, góc nâng hay khoảng cách ngắn nhất.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một căn phòng hình hộp chữ nhật dài $6\text{ m}$, rộng $4\text{ m}$, cao $3\text{ m}$. Chọn gốc $O(0; 0; 0)$ tại một góc sàn nhà, trục $Ox$ dọc theo chiều dài, $Oy$ dọc theo chiều rộng, $Oz$ hướng thẳng đứng lên trần. Một bóng đèn gắn ở tâm của trần nhà và một ổ cắm đặt trên tường ở góc đối diện trên sàn, cách mặt sàn $0{,}5\text{ m}$. Tìm tọa độ bóng đèn $L$, ổ cắm $P$ và độ dài đoạn dây thẳng nối từ $L$ đến $P$ (làm tròn đến hàng phần trăm mét).

:::step-walkthrough
::step{number="1" title="Xác định tọa độ hai điểm từ kích thước phòng"}
Tâm trần nhà nằm ở nửa chiều dài ($3$), nửa chiều rộng ($2$) và sát trần ($3$), nên $L(3; 2; 3)$.
Góc đối diện trên sàn có $(x; y) = (6; 4)$, cao hơn mặt sàn $0{,}5\text{ m}$ nên $P(6; 4; 0{,}5)$.
::
::step{number="2" title="Tính độ dài đoạn thẳng $LP$"}
$\overrightarrow{LP} = (3; 2; -2{,}5)$.
Độ dài dây nối: $LP = \sqrt{3^2 + 2^2 + (-2{,}5)^2} = \sqrt{9 + 4 + 6{,}25} = \sqrt{19{,}25} \approx 4{,}39\text{ m}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong không gian $Oxyz$ (đơn vị: km), mặt đất là $(Oxy)$, trục $Ox$ hướng Đông, $Oy$ hướng Bắc, $Oz$ thẳng đứng lên trời. Một máy bay cất cánh từ $O(0; 0; 0)$ bay thẳng đều; sau $1$ phút máy bay ở vị trí $A(6; 8; 1)$. Tính tốc độ bay của máy bay (km/h) và góc nâng của đường bay so với mặt đất (làm tròn đến hàng phần mười độ).

:::step-walkthrough
::step{number="1" title="Tính quãng đường trong 1 phút và đổi ra km/h"}
Quãng đường bay trong $1$ phút là $OA = \sqrt{6^2 + 8^2 + 1^2} = \sqrt{101}\text{ km}$.
Vì $1$ giờ bằng $60$ phút, tốc độ máy bay là $v = 60\sqrt{101} \approx 603{,}0\text{ km/h}$.
::
::step{number="2" title="Hạ hình chiếu xuống mặt đất để tìm góc nâng"}
Hình chiếu vuông góc của $A(6; 8; 1)$ xuống mặt đất $(Oxy)$ là $H(6; 8; 0)$.
Tam giác $OHA$ vuông tại $H$ có $OH = \sqrt{6^2 + 8^2} = 10\text{ km}$ và $HA = 1\text{ km}$.
Góc nâng $\alpha = \widehat{AOH}$ thỏa $\tan\alpha = \frac{HA}{OH} = \frac{1}{10} \Rightarrow \alpha \approx 5{,}7^\circ$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong hệ tọa độ $Oxyz$ (đơn vị mét), hai drone xuất phát cùng lúc tại $t = 0$ (giây). Drone 1 xuất phát từ $A(0; 0; 20)$ với vectơ vận tốc $\vec{v}_1 = (3; 4; 0)$ (m/s). Drone 2 xuất phát từ $B(50; 0; 20)$ với vectơ vận tốc $\vec{v}_2 = (-1; 2; 1)$ (m/s). Tìm thời điểm $t$ để hai drone ở gần nhau nhất và tính khoảng cách ngắn nhất đó (làm tròn đến hàng phần mười mét).

:::method-compare
::method-tab{title="Góc nhìn 1: Hàm khoảng cách theo thời gian $t$"}
Tại thời điểm $t \ge 0$, tọa độ hai drone là:
$$M_1(t) = (3t;\ 4t;\ 20),\qquad M_2(t) = (50 - t;\ 2t;\ 20 + t).$$
Vectơ nối hai drone: $\overrightarrow{M_1 M_2}(t) = (50 - 4t;\ -2t;\ t)$.
Bình phương khoảng cách giữa chúng là một tam thức bậc hai theo $t$:
$$d^2(t) = (50 - 4t)^2 + (-2t)^2 + t^2 = 21t^2 - 400t + 2500.$$
Tam thức bậc hai có $a = 21 > 0$ đạt giá trị nhỏ nhất tại đỉnh:
$$t = \frac{400}{2 \cdot 21} = \frac{200}{21} \approx 9{,}5\text{ s}.$$
Thay vào được $d_{\min}^2 = 2500 - \frac{400^2}{84} = \frac{12500}{21}$, suy ra $d_{\min} = \sqrt{\frac{12500}{21}} \approx 24{,}4\text{ m}$.
::
::method-tab{title="Góc nhìn 2: Hệ quy chiếu gắn với Drone 1"}
Đứng trên Drone 1 nhìn sang Drone 2, ta thấy vị trí tương đối ban đầu là $\vec{r}_0 = \overrightarrow{AB} = (50; 0; 0)$ và vận tốc tương đối là $\vec{v}_{\text{rel}} = \vec{v}_2 - \vec{v}_1 = (-4; -2; 1)$.
Drone 2 đi thẳng theo $\vec{r}(t) = \vec{r}_0 + t\vec{v}_{\text{rel}}$, nên khoảng cách tới gốc (Drone 1) ngắn nhất đúng lúc $\vec{r}(t) \perp \vec{v}_{\text{rel}}$:
$$(\vec{r}_0 + t\vec{v}_{\text{rel}}) \cdot \vec{v}_{\text{rel}} = 0 \Leftrightarrow t = -\frac{\vec{r}_0 \cdot \vec{v}_{\text{rel}}}{|\vec{v}_{\text{rel}}|^2} = -\frac{50(-4)}{16 + 4 + 1} = \frac{200}{21}\text{ s}.$$
Tại thời điểm đó, $\vec{r} = \frac{50}{21}(5; -8; 4) \Rightarrow d_{\min} = \frac{50}{21}\sqrt{25 + 64 + 16} = \frac{50\sqrt{105}}{21} \approx 24{,}4\text{ m}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Tâm tỉ cự và cực trị độ dài vectơ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi bài toán yêu cầu tìm điểm $M$ di động trên một trục hay mặt phẳng tọa độ để tổng các bình phương khoảng cách (như $MA^2 + MB^2$) hoặc độ dài tổng vectơ (như $|\overrightarrow{MA} + \overrightarrow{MB} + \overrightarrow{MC}|$) đạt giá trị nhỏ nhất, bí quyết nằm ở việc **gom tất cả các điểm cố định $A, B, C$ về một điểm cân bằng duy nhất** gọi là trọng tâm hoặc tâm tỉ cự $I$. Một khi biểu thức đã rút gọn chỉ còn dính tới đúng khoảng cách $MI$, bài toán quay về thao tác quen thuộc: **hạ hình chiếu vuông góc từ điểm cố định $I$ xuống trục hoặc mặt phẳng đang xét**.

Còn khi gặp tổng khoảng cách không có bình phương như $MA + MB$ với $M$ chạy trên một đường thẳng cố định, em có thể "trải phẳng" hai nửa mặt phẳng chứa $A$ và $B$ quanh đường thẳng đó để biến bài toán không gian 3D thành đường nối thẳng giữa hai điểm trên một mặt phẳng duy nhất!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho $A(1; 2; -3)$ và $B(5; -2; 1)$. Tìm tọa độ điểm $M$ thuộc mặt phẳng $(Oxy)$ sao cho $MA^2 + MB^2$ đạt giá trị nhỏ nhất.

:::step-walkthrough
::step{number="1" title="Chèn trung điểm $I$ của $AB$ để tách phần biến đổi"}
Gọi $I(3; 0; -1)$ là trung điểm $AB$. Với mọi điểm $M$, theo công thức trung tuyến (hoặc tách $\overrightarrow{MA} = \overrightarrow{MI} + \overrightarrow{IA}$):
$$MA^2 + MB^2 = 2MI^2 + \frac{AB^2}{2}.$$
::
::step{number="2" title="Hạ hình chiếu xuống $(Oxy)$"}
Vì $AB^2$ không đổi, $MA^2 + MB^2$ nhỏ nhất khi $MI$ nhỏ nhất. Với $M \in (Oxy)$, điểm gần $I(3; 0; -1)$ nhất là hình chiếu vuông góc của $I$ lên $(Oxy)$, tức $M(3; 0; 0)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho ba điểm $A(1; 2; 3)$, $B(-1; 0; 1)$, $C(3; 1; -1)$. Tìm tọa độ điểm $M$ thuộc mặt phẳng $(Oxy)$ sao cho $P = |\overrightarrow{MA} + \overrightarrow{MB} + \overrightarrow{MC}|$ đạt giá trị nhỏ nhất và tính giá trị nhỏ nhất đó.

:::step-walkthrough
::step{number="1" title="Gom ba vectơ về trọng tâm $G$ của tam giác $ABC$"}
Trọng tâm $G$ của tam giác $ABC$ có tọa độ:
$$G = \left(\frac{1 - 1 + 3}{3};\ \frac{2 + 0 + 1}{3};\ \frac{3 + 1 - 1}{3}\right) = (1; 1; 1).$$
Vì $\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} = \vec{0}$, nên $\overrightarrow{MA} + \overrightarrow{MB} + \overrightarrow{MC} = 3\overrightarrow{MG}$, suy ra $P = 3MG$.
::
::step{number="2" title="Chiếu trọng tâm $G$ lên $(Oxy)$"}
$MG$ nhỏ nhất khi $M$ là hình chiếu vuông góc của $G(1; 1; 1)$ xuống $(Oxy)$, tức $M(1; 1; 0)$. Khi đó $MG_{\min} = 1$, nên $P_{\min} = 3 \cdot 1 = 3$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên mặt đất phẳng gắn hệ trục tọa độ (mặt đất là mặt phẳng $z = 0$, đơn vị là mét), hai trạm phát tín hiệu đặt trên đỉnh hai cột tại $A(10; 20; 15)$ và $B(40; 60; 25)$. Một cảm biến $M$ chạy dọc theo rãnh thẳng trên trục $Ox$ sao cho tổng độ dài $MA + MB$ đạt giá trị nhỏ nhất. Tìm hoành độ của $M$ và giá trị nhỏ nhất của $MA + MB$ (làm tròn đến hàng phần mười).

:::method-compare
::method-tab{title="Góc nhìn 1: Đưa về 2D bằng bất đẳng thức vectơ Minkowski"}
Vì $M \in Ox$, gọi $M(x; 0; 0)$. Ta viết trực tiếp hai độ dài:
$$MA = \sqrt{(x - 10)^2 + 20^2 + 15^2} = \sqrt{(x - 10)^2 + 25^2},$$
$$MB = \sqrt{(x - 40)^2 + 60^2 + 25^2} = \sqrt{(40 - x)^2 + 65^2}.$$
Chọn hai vectơ phẳng $\vec{u} = (x - 10; 25)$ và $\vec{v} = (40 - x; 65)$ sao cho khi cộng lại triệt tiêu biến $x$:
$$MA + MB = |\vec{u}| + |\vec{v}| \ge |\vec{u} + \vec{v}| = \sqrt{30^2 + 90^2} = \sqrt{9000} = 30\sqrt{10} \approx 94{,}9\text{ m}.$$
Dấu bằng xảy ra khi $\vec{u}$ và $\vec{v}$ cùng hướng ($10 \le x \le 40$):
$$\frac{x - 10}{25} = \frac{40 - x}{65} \Leftrightarrow 65(x - 10) = 25(40 - x) \Leftrightarrow 90x = 1650 \Leftrightarrow x = \frac{55}{3} \approx 18{,}3\text{ m}.$$
::
::method-tab{title="Góc nhìn 2: Trải phẳng hai mặt phẳng quanh trục $Ox$"}
Khoảng cách từ $A$ đến trục $Ox$ là $d_1 = \sqrt{20^2 + 15^2} = 25$ (chân vuông góc $H_1(10; 0; 0)$).
Khoảng cách từ $B$ đến trục $Ox$ là $d_2 = \sqrt{60^2 + 25^2} = 65$ (chân vuông góc $H_2(40; 0; 0)$).
Quay mặt phẳng $(Ox, A)$ và $(Ox, B)$ quanh trục $Ox$ để mở phẳng hai bên về khác phía của $Ox$ thành $A'$ và $B'$. Độ dài $MA$ và $MB$ không đổi nên $MA' + MB'$ ngắn nhất khi $M$ là giao điểm của đoạn $A'B'$ với $Ox$.
Theo định lý Talet trong hai tam giác vuông đồng dạng $\triangle MH_1A' \sim \triangle MH_2B'$:
$$\frac{MH_1}{MH_2} = \frac{25}{65} = \frac{5}{13} \Rightarrow x_M = 10 + (40 - 10) \cdot \frac{5}{5 + 13} = \frac{55}{3} \approx 18{,}3\text{ m},$$
và $(MA + MB)_{\min} = \sqrt{30^2 + (25 + 65)^2} = 30\sqrt{10} \approx 94{,}9\text{ m}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học $Oxyz$ ít khi kẹt ở công thức khó, mà hay trượt ở dấu trừ, thứ tự đỉnh hoặc đơn vị đo. Em kiểm tra ba điểm này trước khi bấm máy nộp bài.

::trap-alert{title="Vướng 1: Ghi thiếu số $0$ khi vectơ khuyết một thành phần"}
Với $\vec{a} = 3\vec{i} - 2\vec{k}$, rất nhiều bạn đọc nhanh thành $(3; -2; 0)$ thay vì $(3; 0; -2)$. Tương tự, khi chiếu $M(1; -2; 3)$ lên mặt $(Oxz)$ hay đối xứng qua trục $Oy$, sự nhầm lẫn giữa giữ nguyên thành phần nào và đổi dấu thành phần nào xảy ra rất nhiều. Cách tự kiểm tra nhanh: luôn viết nháp ba chữ $x, y, z$ ra theo cột, thành phần nào không thấy mặt trong biểu thức thì điền $0$ (khi viết vectơ hoặc chiếu), hoặc đổi dấu (khi lấy đối xứng).
::

::trap-alert{title="Vướng 2: Đọc sai góc giữa hai vectơ chưa chập gốc và sai thứ tự đỉnh hình bình hành"}
Trong tam giác đều $ABC$, góc giữa hai vectơ $\overrightarrow{AB}$ và $\overrightarrow{BC}$ là $120^\circ$, không phải $60^\circ$, vì ngọn $B$ của vectơ đầu chạm vào gốc $B$ của vectơ sau. Tương tự, hình bình hành $ABCD$ phải viết $\overrightarrow{AB} = \overrightarrow{DC}$ chứ không phải $\overrightarrow{CD}$. Cách tự kiểm tra 2 giây: vẽ nhanh 4 đỉnh theo chiều kim đồng hồ để thấy hai mũi tên đi cùng chiều.
::

::trap-alert{title="Vướng 3: Quên đổi đơn vị km và m hoặc để máy tính ở chế độ Radian"}
Bài toán radar và máy bay hay cho độ cao theo mét ($10\,000\text{ m}$) nhưng tọa độ mặt đất theo kilômét ($5\text{ km}$). Ngoài ra, khi bấm $\arccos$ tìm góc bằng độ ở Phần III, nếu máy tính đang ở chữ `R` (Radian) sẽ ra `1,05` thay vì `60` độ. Luôn nhìn chữ `D` nhỏ trên mép màn hình Casio trước khi bấm góc.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 2:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `StemMarkdownRenderer.tsx` hỗ trợ `\vec{u}`, `\vec{i}`, `\vec{j}`, `\vec{k}`, `\cdot`, `\perp`, `\parallel`, `\sqrt`, `\frac`, `\angle`, `^\circ`; `math-3d` có các preset `axes_oxyz`, `pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`; `ComarkMarkdownRenderer.tsx` hỗ trợ bảng GFM so sánh $Oxy$ với $Oxyz$.
- **Nâng cấp parser LaTeX (P0):** Bổ sung `\overrightarrow{AB}` và `\widehat{(\vec{u}, \vec{v})}` trong `packages/ui/src/stem/stem-math-tokens.ts` (hiện chỉ chuẩn hóa `\vec{u}` 1 ký tự).
- **Khối mới đề xuất (`math-3d` v2, `OxyzCoordinateExplorerLab`, `::casio-steps`):**

````markdown
```math-3d
{
  "preset": "axes_oxyz",
  "cameraAzimuthDeg": 38,
  "cameraElevationDeg": 24,
  "interactiveOrbit": true,
  "points": [
    { "id": "M", "position": [2, 3, 2.5], "labelLatex": "M(2; 3; 2{,}5)", "dropProjectionTo": ["Oxy", "Ox", "Oy", "Oz"] }
  ],
  "vectors": [
    { "id": "u", "from": [0, 0, 0], "to": [2, 3, 2.5], "labelLatex": "\\overrightarrow{OM}", "colorToken": "primary" },
    { "id": "f1", "from": [0, 0, 3], "to": [1.5, 0, 0], "labelLatex": "\\vec{F}_1", "colorToken": "accent" }
  ],
  "angles": [
    { "vertex": "O", "rayA": "X", "rayB": "M", "labelLatex": "\\alpha" }
  ]
}
```
````

````markdown
::casio-steps{model="fx-580VN X" title="Tính tích vô hướng và góc bằng chế độ VECTOR"}
- Bấm `MENU` `5` chọn `1: Define Vector` -> `1: VctA` -> chọn kích thước `3`.
- Nhập tọa độ $\vec{u} = (2; -1; 3)$, lặp lại với `VctB`.
- Bấm `AC`, sau đó `OPTN` -> mũi tên xuống -> `2: Dot Product` tính `VctA · VctB` hoặc `3: Angle` tính góc giữa hai vectơ.
::
````

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C2-D1` (Vectơ thuần túy không gian) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Phần I, Phần II |
| `M12-C2-D2` (Tọa độ điểm, hình chiếu, đối xứng) | 10 bài (4 NB, 4 TH, 2 VD) | NB đến VD | Phần I, Phần II |
| `M12-C2-D3` (Biểu thức tọa độ và tích vô hướng) | 12 bài (3 NB, 4 TH, 5 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C2-D4` (Mô hình hóa 3D thực tế) | 10 bài (2 TH, 5 VD, 3 VDC) | TH đến VDC | Phần II, Phần III |
| `M12-C2-D5` (Cực trị tọa độ cơ bản) | 8 bài (4 VD, 4 VDC) | VD đến VDC | Phần III |

- **THPT 2025, HSA, V-ACT và TSA:** Các bài mô hình hóa 3D (radar không lưu, cáp treo, camera phòng học, tổng hợp lực 3D) xuất hiện trực tiếp ngay từ Chương 2 trong Phần II và Phần III, không cần đợi đến Chương 5.

### Điểm mù kỹ thuật cần lưu ý

1. **Ảo giác thị giác trên hình vẽ 3D phẳng tĩnh:** Cần cho phép xoay tương tác `interactiveOrbit` trên `math-3d` nhưng mặc định khóa cuộn (`Chạm để xoay 3D`) trên màn hình 375px để không kẹt thao tác vuốt đọc trang.
2. **Đứt gãy ký hiệu tích có hướng giữa Chương 2 và Chương 5:** Trong Chương 2 phải dạy diện tích tam giác bằng tích vô hướng làm chuẩn GDPT 2018, chỉ gắn thẻ gợi ý mở rộng sang tích có hướng khi ôn tổng hợp cuối năm.
3. **Chuẩn hóa đổi hướng la bàn địa lý:** Cung cấp bảng quy đổi góc phương vị $\alpha$ và góc nâng $\beta$ sang vectơ đơn vị $\vec{u} = (\cos\beta\cos\alpha; \cos\beta\sin\alpha; \sin\beta)$.
4. **Quy chuẩn dấu chấm phẩy `;`:** Tọa độ tiếng Việt luôn dùng dấu chấm phẩy $M(1{,}5; -2; 3{,}2)$ để tránh nhầm với dấu phẩy thập phân.
