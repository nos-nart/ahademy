---
topicId: "math-11-ch08-perpendicular-relations-in-space"
subject: "math"
grade: 11
chapterNumber: 8
title: "Quan hệ vuông góc trong không gian"
gdpt2018Textbooks:
  kntt: "Tập 2, Chương VII (Bài 22: Hai đường thẳng vuông góc; Bài 23: Đường thẳng vuông góc với mặt phẳng; Bài 24: Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng; Bài 25: Hai mặt phẳng vuông góc; Bài 26: Khoảng cách; Bài 27: Thể tích)"
  ctst: "Tập 2, Chương VIII (Bài 1: Hai đường thẳng vuông góc; Bài 2: Đường thẳng vuông góc với mặt phẳng; Bài 3: Hai mặt phẳng vuông góc; Bài 4: Khoảng cách trong không gian; Bài 5: Góc giữa đường thẳng và mặt phẳng. Góc nhị diện)"
  cd: "Tập 2, Chương VIII (Bài 1: Hai đường thẳng vuông góc; Bài 2: Đường thẳng vuông góc với mặt phẳng; Bài 3: Góc giữa đường thẳng và mặt phẳng. Góc nhị diện; Bài 4: Hai mặt phẳng vuông góc; Bài 5: Khoảng cách; Bài 6: Hình lăng trụ đứng. Hình chóp đều. Thể tích của một số hình khối)"
examWeight:
  thpt: "8% đến 14% (trọng tâm cực lớn của Hình học không gian trong đề THPT từ 2025: góc giữa đường thẳng và mặt phẳng, góc nhị diện, khoảng cách điểm đến mặt phẳng, khoảng cách hai đường thẳng chéo nhau, và thể tích chóp, lăng trụ, chóp cụt đều)"
  hsa: "10% đến 12%"
  vact: "8% đến 10%"
  tsa: "10% đến 14%"
estimatedStudyHours: 28
prerequisites:
  - "math-11-ch05-parallel-relations-in-space"
  - "math-10-ch04-triangle-trigonometry"
unlocks:
  - "math-12-ch02-vectors-and-oxyz"
  - "math-12-ch05-plane-line-sphere-oxyz"
---

# Chương 8. Quan hệ vuông góc trong không gian

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu vừa lật Chương 8 và thấy hàng loạt nét đứt, hình chóp, lăng trụ, khoảng cách chéo nhau rồi cả khái niệm mới tinh là "góc nhị diện", cảm giác hơi choáng là điều rất bình thường. Nhưng toàn bộ chương hình học lớn nhất lớp 11 này thực chất chỉ đứng trên **một ý tưởng xương sống duy nhất**: hễ em tìm được một **đường cao đứng thẳng vuông góc xuống mặt đáy**, mọi bài toán tính góc, khoảng cách hay thể tích đều tự động rút về các tam giác vuông phẳng quen thuộc từ lớp 9.

Để thấy khái niệm mới nhất của chương này gần gũi tới mức nào, em hãy nghĩ ngay tới **một cuốn sách bìa cứng đang mở hé đặt đứng trên mặt bàn**:
- Gáy sách thẳng đứng là một đường thẳng (gọi là cạnh nhị diện $d$).
- Hai nửa bìa sách là hai nửa mặt phẳng $P$ và $Q$.
- Độ mở của cuốn sách từ lúc khép kín ($0^\circ$) đến khi mở phẳng hẳn ra mặt bàn ($180^\circ$) chính là **góc nhị diện** $[P, d, Q]$.
- Muốn đo độ mở đó, em đặt chiếc ê-ke vuông góc vào đúng gáy sách sao cho hai cạnh ê-ke áp sát hai bìa sách: góc kẹp giữa hai cạnh ê-ke chính là **góc phẳng nhị diện**. Khác với "góc giữa hai mặt phẳng" luôn bị ép phải nhọn ($\le 90^\circ$), độ mở cuốn sách hoàn toàn có thể là góc tù (như $110^\circ$ hay $135^\circ$)!

Trong đời thực, kiến trúc sư dùng đúng các công thức của Chương 8 mỗi ngày: một mái nhà kiểu hình chóp cụt tứ giác đều cao $h = 6\text{ m}$, đáy dưới là hình vuông cạnh $a = 4\text{ m}$ ($B = 16\text{ m}^2$), mặt nóc trên cạnh $b = 2\text{ m}$ ($B' = 4\text{ m}^2$) có thể tích khoang mái là $V = \frac{1}{3}h(B + B' + \sqrt{BB'}) = \frac{1}{3}\cdot 6\cdot(16 + 4 + 8) = 56\text{ m}^3$, và độ dốc của mái nhà chính là góc phẳng nhị diện giữa mặt bên và mặt sàn.

Khi đi qua 5 thẻ bài tập dưới đây, em sẽ thấy hình 3D thực chất luôn mở khóa bằng đúng những nét vẽ 2D rất gọn.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
GDPT 2018 mang lại hai cải tổ rất lớn ở Chương 8:
1. **Chuyển toàn bộ mảng Thể tích khối đa diện (chóp, lăng trụ, chóp cụt đều) từ lớp 12 xuống Chương 8 Toán 11**, giúp lớp 12 tập trung trọn vẹn vào tọa độ $Oxyz$.
2. **Đưa khái niệm Góc nhị diện và Góc phẳng nhị diện ($0^\circ$ đến $180^\circ$)** vào chương trình chính thức thay cho cách tiếp cận cũ chỉ dùng góc giữa hai mặt phẳng ($0^\circ$ đến $90^\circ$). Ký hiệu $[P, d, Q]$ và $[M, d, N]$ xuất hiện trực tiếp trong đề thi THPT từ 2025.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 6 bài (Bài 22 đến Bài 27). Tách hẳn Bài 27 riêng cho Thể tích. | 5 bài (Bài 1 đến Bài 5). Dạy Khoảng cách (Bài 4) trước Góc (Bài 5); lồng Thể tích vào Bài 3. | 6 bài (Bài 1 đến Bài 6). Dạy Góc đường-mặt và Góc nhị diện (Bài 3) trước Hai mặt phẳng vuông góc (Bài 4); tách Bài 6 cho Thể tích. |
| Thứ tự Góc nhị diện | Dạy ngay trong Bài 25 (Hai mặt phẳng vuông góc), coi hai mặt vuông góc là có góc nhị diện $90^\circ$. | Tách thành Bài 5 cuối chương để tổng hợp cả hai loại góc. | Dạy Góc nhị diện ở Bài 3 trước rồi suy ra Hai mặt phẳng vuông góc ở Bài 4. |
| Chóp cụt đều | Chứng minh công thức bằng hiệu hai hình chóp đều đồng dạng ở Bài 27. | Trình bày công thức tổng quát gắn bài tập kiến trúc, bồn chứa. | Gắn với hình chóp đều ở Bài 6, nhấn mạnh phân biệt chiều cao $h$ với trung đoạn. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Đừng cố nhớ hàng chục mô hình hình chóp rời rạc. Trong mỗi dạng bài dưới đây, em hãy nhìn cách rút mặt phẳng 2D vuông góc ra khỏi hình 3D và thử tự nghĩ từng bước trước khi xem lời giải.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Chứng minh vuông góc và góc giữa hai đường thẳng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong không gian 3D, hai đường thẳng có thể vuông góc với nhau ngay cả khi chúng chéo nhau không cắt nhau. Để chứng minh hai đường thẳng $a$ và $b$ vuông góc, cách tự nhiên nhất là nhốt đường $b$ vào trong một mặt phẳng $(P)$, rồi chứng minh $a \perp (P)$ (bằng cách chỉ ra $a$ vuông góc với **hai đường thẳng cắt nhau** nằm trong $(P)$, không được lấy hai đường song song!). Khi $a$ đã vuông góc với cả mặt phẳng $(P)$, nó tự động vuông góc với mọi đường thẳng nằm trong $(P)$, trong đó có $b$.

Còn khi muốn đo góc giữa hai đường thẳng chéo nhau $a$ và $b$, vì góc hai đường thẳng luôn nằm trong $[0^\circ; 90^\circ]$, ta chỉ cần kéo trượt một đường theo phương song song cho đến khi chúng cắt nhau tại một điểm rồi dùng định lý côsin (nếu $\cos$ âm thì lấy trị tuyệt đối $|\cos|$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông và cạnh bên $SA \perp (ABCD)$. Chứng minh $BC \perp (SAB)$ và $BD \perp SC$.

:::step-walkthrough
::step{number="1" title="Chứng minh BC vuông góc với hai đường cắt nhau trong (SAB)"}
Ta có $BC \perp AB$ (do $ABCD$ là hình vuông) và $BC \perp SA$ (do $SA \perp (ABCD)$ mà $BC \subset (ABCD)$).
Vì $AB$ và $SA$ cắt nhau tại $A$ trong mặt phẳng $(SAB)$, suy ra $BC \perp (SAB)$.
::
::step{number="2" title="Nhốt SC vào mặt phẳng (SAC) để chứng minh BD vuông góc SC"}
Ta có $BD \perp AC$ (hai đường chéo hình vuông) và $BD \perp SA$ (vì $SA \perp (ABCD)$).
Vì $AC$ và $SA$ cắt nhau tại $A$ trong $(SAC)$, nên $BD \perp (SAC)$.
Mà $SC \subset (SAC)$, suy ra ngay $BD \perp SC$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình lập phương $ABCD.A'B'C'D'$ cạnh $a$. Tính góc giữa hai đường thẳng $A'B$ và $B'C$.

:::step-walkthrough
::step{number="1" title="Tịnh tiến một đường thẳng song song về cắt đường còn lại"}
Trong hình lập phương $ABCD.A'B'C'D'$, tứ giác $A'B'CD$ có $A'B' \parallel CD$ và $A'B' = CD$ nên là hình bình hành, suy ra $B'C \parallel A'D$.
Do đó góc giữa $A'B$ và $B'C$ bằng góc giữa hai đường cắt nhau $A'B$ và $A'D$.
::
::step{number="2" title="Tính góc trong tam giác tạo thành"}
Nối $B$ với $D$, ba đoạn $A'B, A'D, BD$ đều là đường chéo của các mặt hình vuông cạnh $a$, nên $A'B = A'D = BD = a\sqrt{2}$.
Tam giác $A'BD$ đều nên $\widehat{BA'D} = 60^\circ$. Vậy góc giữa $A'B$ và $B'C$ bằng $60^\circ$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Điều gì xảy ra nếu dùng định lý côsin ra cos = -1/2?"}
Vì góc giữa hai đường thẳng không có hướng luôn được quy ước từ $0^\circ$ đến $90^\circ$ (nếu hai đường cắt nhau tạo $120^\circ$ và $60^\circ$ thì ta lấy góc nhọn $60^\circ$), nên khi $\cos\widehat{BAC} = -\frac{1}{2}$ thì $\cos(AB, AC) = \left|-\frac{1}{2}\right| = \frac{1}{2}$, tức góc vẫn là $60^\circ$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho tứ diện $ABCD$ có $AB = CD = a$. Gọi $I, J$ lần lượt là trung điểm của $BC$ và $AD$, biết $IJ = \frac{a\sqrt{3}}{2}$. Tính góc giữa hai đường thẳng $AB$ và $CD$.

:::method-compare
::method-tab{title="Góc nhìn 1: Lấy thêm trung điểm tạo tam giác song song"}
Gọi $K$ là trung điểm của cạnh $AC$. Khi đó:
- $IK$ là đường trung bình của $\triangle ABC$ nên $IK \parallel AB$ và $IK = \frac{AB}{2} = \frac{a}{2}$.
- $KJ$ là đường trung bình của $\triangle ACD$ nên $KJ \parallel CD$ và $KJ = \frac{CD}{2} = \frac{a}{2}$.
Vì vậy góc giữa $AB$ và $CD$ bằng góc giữa $IK$ và $KJ$.
Áp dụng định lý côsin cho $\triangle IKJ$:
$$\cos\widehat{IKJ} = \frac{IK^2 + KJ^2 - IJ^2}{2\cdot IK \cdot KJ} = \frac{\frac{a^2}{4} + \frac{a^2}{4} - \frac{3a^2}{4}}{2\cdot \frac{a}{2}\cdot \frac{a}{2}} = -\frac{1}{2}.$$
Vậy $\cos(AB, CD) = |\cos\widehat{IKJ}| = \frac{1}{2}$, suy ra góc giữa $AB$ và $CD$ bằng $60^\circ$.
::
::method-tab{title="Góc nhìn 2: Dùng phép cộng vectơ trung điểm"}
Vì $I$ là trung điểm $BC$ và $J$ là trung điểm $AD$, ta cộng hai đường đi $\overrightarrow{IJ} = \overrightarrow{IB} + \overrightarrow{BA} + \overrightarrow{AJ}$ và $\overrightarrow{IJ} = \overrightarrow{IC} + \overrightarrow{CD} + \overrightarrow{DJ}$:
$$2\overrightarrow{IJ} = \overrightarrow{BA} + \overrightarrow{CD}.$$
Bình phương vô hướng hai vế:
$$4IJ^2 = BA^2 + CD^2 + 2\overrightarrow{BA}\cdot\overrightarrow{CD} \Leftrightarrow 4\cdot\frac{3a^2}{4} = a^2 + a^2 + 2a^2\cos\left(\overrightarrow{BA}, \overrightarrow{CD}\right).$$
Suy ra $\cos\left(\overrightarrow{BA}, \overrightarrow{CD}\right) = \frac{1}{2}$, góc giữa hai đường thẳng $AB$ và $CD$ là $60^\circ$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Góc giữa đường thẳng và mặt phẳng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hãy tưởng tượng mặt trời chiếu thẳng vuông góc xuống mặt sàn $(P)$: góc giữa một cái cột nghiêng $SA$ và mặt sàn $(P)$ chính là góc kẹp giữa cái cột $SA$ và **cái bóng vuông góc** $HA$ của nó trên mặt sàn. Vì thế, bước mấu chốt duy nhất của dạng toán này là tìm được hình chiếu vuông góc $H$ của một điểm $S$ trên đường thẳng xuống mặt phẳng $(P)$. Nếu đường thẳng đã cắt $(P)$ tại $A$, góc cần tìm là $\widehat{SAH}$ nằm gọn trong tam giác vuông $SHA$, với $\sin\varphi = \frac{SH}{SA} = \frac{d(S, (P))}{SA}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \perp (ABCD)$ và $SA = a\sqrt{6}$. Tính góc giữa đường thẳng $SC$ và mặt phẳng $(ABCD)$.

:::step-walkthrough
::step{number="1" title="Xác định hình chiếu vuông góc của SC lên (ABCD)"}
Đường thẳng $SC$ cắt $(ABCD)$ tại $C$. Vì $SA \perp (ABCD)$ nên $A$ là hình chiếu vuông góc của $S$ lên $(ABCD)$.
Do đó $AC$ là hình chiếu của $SC$ lên $(ABCD)$, và góc cần tìm là $\widehat{SCA}$ (do $\triangle SAC$ vuông tại $A$ nên $\widehat{SCA}$ luôn nhọn).
::
::step{number="2" title="Tính góc trong tam giác vuông SAC"}
Đáy hình vuông cạnh $a$ cho đường chéo $AC = a\sqrt{2}$. Trong $\triangle SAC$ vuông tại $A$:
$$\tan\widehat{SCA} = \frac{SA}{AC} = \frac{a\sqrt{6}}{a\sqrt{2}} = \sqrt{3} \implies \widehat{SCA} = 60^\circ.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \perp (ABCD)$ và $SA = a$. Tính $\tan$ của góc giữa đường thẳng $SC$ và mặt phẳng $(SAB)$.

:::step-walkthrough
::step{number="1" title="Tìm hình chiếu của C lên mặt bên (SAB)"}
Như đã chứng minh ở Dạng 1, ta có $BC \perp AB$ và $BC \perp SA$, nên $BC \perp (SAB)$.
Vậy $B$ là hình chiếu vuông góc của $C$ lên $(SAB)$, kéo theo $SB$ là hình chiếu của $SC$ lên $(SAB)$.
Góc giữa $SC$ và $(SAB)$ chính là góc $\widehat{CSB}$.
::
::step{number="2" title="Tính trong tam giác vuông SBC"}
Vì $BC \perp (SAB)$ nên $BC \perp SB$, tức $\triangle SBC$ vuông tại $B$.
Ta có $BC = a$ và $SB = \sqrt{SA^2 + AB^2} = a\sqrt{2}$, suy ra:
$$\tan\widehat{CSB} = \frac{BC}{SB} = \frac{a}{a\sqrt{2}} = \frac{\sqrt{2}}{2}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề hỏi góc giữa SA và mặt phẳng (SBC) thì dựng hình chiếu thế nào?"}
Đường thẳng $SA$ cắt $(SBC)$ tại $S$. Từ $A$, cần kẻ đường vuông góc vào $(SBC)$: vì $BC \perp (SAB)$, trong mặt phẳng $(SAB)$ chỉ cần kẻ $AH \perp SB$ ($H \in SB$) thì $AH \perp BC$ và $AH \perp SB$, suy ra $AH \perp (SBC)$. Góc cần tìm là $\widehat{ASH} = \widehat{ASB} = 45^\circ$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình lăng trụ đứng $ABC.A'B'C'$ có đáy $ABC$ là tam giác vuông cân tại $B$, $AB = BC = a$, cạnh bên $AA' = a\sqrt{2}$. Tính $\sin$ của góc giữa đường thẳng $AC'$ và mặt phẳng $(A'BC)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm giao điểm và dựng hình chiếu vuông góc"}
Gọi $I$ là giao điểm của $AC'$ và $A'C$ (vì $ACC'A'$ là hình chữ nhật nên $I$ là trung điểm của cả $AC'$ và $A'C$).
Ta có $BC \perp AB$ và $BC \perp BB'$ nên $BC \perp (ABB'A')$.
Trong mặt phẳng $(ABB'A')$, kẻ $AH \perp A'B$ ($H \in A'B$). Vì $BC \perp (ABB'A')$ nên $BC \perp AH$, suy ra $AH \perp (A'BC)$.
Vậy $IH$ là hình chiếu của $IA$ lên $(A'BC)$, góc cần tìm là $\widehat{AIH}$ với $\sin\widehat{AIH} = \frac{AH}{AI}$.
Tính từng đoạn:
- Trong $\triangle A'AB$ vuông tại $A$: $\frac{1}{AH^2} = \frac{1}{AA'^2} + \frac{1}{AB^2} = \frac{1}{2a^2} + \frac{1}{a^2} = \frac{3}{2a^2} \Rightarrow AH = \frac{a\sqrt{6}}{3}$.
- $AC' = \sqrt{AC^2 + CC'^2} = \sqrt{2a^2 + 2a^2} = 2a \Rightarrow AI = \frac{AC'}{2} = a$.
Suy ra $\sin\varphi = \frac{AH}{AI} = \frac{\sqrt{6}}{3}$.
::
::method-tab{title="Góc nhìn 2: Tách tỉ số khoảng cách (không cần dựng điểm I trước)"}
Vì $I$ là trung điểm $AC'$ nằm trên $(A'BC)$, ta có $AI = \frac{AC'}{2}$, nên công thức tính góc cho:
$$\sin\varphi = \frac{d(A, (A'BC))}{AI} = \frac{2\,d(A, (A'BC))}{AC'}.$$
Vì $\triangle A'AB$ vuông tại $A$ và $(A'BC)$ chứa cạnh $BC \perp (ABB'A')$, khoảng cách $d(A, (A'BC))$ chính là đường cao $AH = \frac{AA'\cdot AB}{\sqrt{AA'^2 + AB^2}} = \frac{a\sqrt{2}\cdot a}{a\sqrt{3}} = \frac{a\sqrt{6}}{3}$.
Còn $AC' = 2a$, thay vào ra ngay $\sin\varphi = \frac{2 \cdot \frac{a\sqrt{6}}{3}}{2a} = \frac{\sqrt{6}}{3}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Góc nhị diện và hai mặt phẳng vuông góc" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hai mặt phẳng cắt nhau chia không gian thành $4$ góc nhị diện (giống $4$ góc ở ngã tư đường). Ký hiệu **$[B, SC, D]$** chỉ chọn **đúng $1$ phần không gian** nằm kẹp giữa hai nửa mặt phẳng chứa $B$ và chứa $D$ dọc theo bản lề $SC$. Muốn dựng góc phẳng nhị diện tại một điểm $H$ trên bản lề $SC$, em bắt buộc phải kẻ từ $H$ hai tia cùng vuông góc với $SC$ (một tia nằm trong nửa mặt phẳng chứa $B$, một tia nằm trong nửa mặt phẳng chứa $D$).

Riêng trường hợp quen thuộc nhất là góc phẳng nhị diện giữa mặt bên $(SBC)$ và mặt đáy $(ABC)$ khi biết chân đường cao $H$ của hình chóp. Em chỉ cần thuộc đúng **quy tắc 3 nét kẻ**: (1) Từ $H$ kẻ $HM \perp BC$; (2) Nối đỉnh $S$ với $M$; (3) Góc phẳng nhị diện chính là $\widehat{SMH}$ (vì $BC \perp (SHM)$ nên cả $HM$ và $SM$ tự động cùng vuông góc với $BC$ tại $M$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình chóp tứ giác đều $S.ABCD$ có cạnh đáy bằng $a$ và chiều cao $SO = \frac{a\sqrt{3}}{2}$ (với $O$ là tâm hình vuông đáy). Tính số đo góc phẳng nhị diện $[S, BC, O]$.

:::step-walkthrough
::step{number="1" title="Dùng 3 nét kẻ từ chân đường cao O"}
Từ chân đường cao $O$, kẻ $OM \perp BC$ ($M$ là trung điểm $BC$), nối $SM$.
Vì $BC \perp OM$ và $BC \perp SO$, nên $BC \perp (SOM) \Rightarrow BC \perp SM$.
Do đó góc phẳng nhị diện $[S, BC, O]$ là góc $\widehat{SMO}$.
::
::step{number="2" title="Tính góc trong tam giác vuông SOM"}
Ta có $OM = \frac{AB}{2} = \frac{a}{2}$ và $SO = \frac{a\sqrt{3}}{2}$. Trong $\triangle SOM$ vuông tại $O$:
$$\tan\widehat{SMO} = \frac{SO}{OM} = \frac{\frac{a\sqrt{3}}{2}}{\frac{a}{2}} = \sqrt{3} \implies \widehat{SMO} = 60^\circ.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật với $AB = a, AD = a\sqrt{3}$. Mặt bên $(SAB)$ là tam giác đều và nằm trong mặt phẳng vuông góc với đáy $(ABCD)$. Tính $\tan$ của góc phẳng nhị diện $[S, CD, A]$.

:::step-walkthrough
::step{number="1" title="Xác định chân đường cao từ tính chất hai mặt phẳng vuông góc"}
Hai mặt phẳng $(SAB)$ và $(ABCD)$ vuông góc với nhau theo giao tuyến $AB$.
Trong $(SAB)$, gọi $H$ là trung điểm $AB$ thì $SH \perp AB$ (vì $\triangle SAB$ đều), suy ra $SH \perp (ABCD)$ và $SH = \frac{a\sqrt{3}}{2}$.
::
::step{number="2" title="Dựng góc phẳng nhị diện và tính tang"}
Từ $H$, kẻ $HM \perp CD$ ($M$ là trung điểm $CD$), nối $SM$.
Vì $CD \perp HM$ và $CD \perp SH$, nên $CD \perp SM$, góc phẳng nhị diện $[S, CD, A]$ là $\widehat{SMH}$.
Trong $\triangle SHM$ vuông tại $H$, $HM = AD = a\sqrt{3}$, nên:
$$\tan\widehat{SMH} = \frac{SH}{HM} = \frac{\frac{a\sqrt{3}}{2}}{a\sqrt{3}} = \frac{1}{2}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi nào hai mặt bên cùng vuông góc đáy?"}
Nếu cả hai mặt phẳng $(SAB)$ và $(SAD)$ cùng vuông góc với mặt đáy $(ABCD)$, giao tuyến của hai mặt bên đó (chính là cạnh $SA$) tự động vuông góc với mặt đáy $(ABCD)$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, cạnh bên $SA \perp (ABCD)$ và $SA = a\sqrt{2}$. Tính côsin của góc phẳng nhị diện $[B, SC, D]$ và số đo góc này (làm tròn đến hàng đơn vị của độ).

:::method-compare
::method-tab{title="Góc nhìn 1: Hình học tổng hợp dựng góc phẳng nhị diện"}
Ta có $BC \perp (SAB) \Rightarrow BC \perp SB$, nên $\triangle SBC$ vuông tại $B$ với $BC = a$, $SB = a\sqrt{3}$, cạnh huyền $SC = 2a$.
Tương tự $\triangle SDC$ vuông tại $D$ và bằng $\triangle SBC$.
Trong $\triangle SBC$, kẻ $BH \perp SC$ ($H \in SC$). Do hai tam giác vuông $\triangle SBC$ và $\triangle SDC$ bằng nhau, chân đường cao hạ từ $D$ xuống $SC$ rơi vào **đúng điểm $H$** trên $SC$!
Tính đường cao: $BH = DH = \frac{SB\cdot BC}{SC} = \frac{a\sqrt{3}\cdot a}{2a} = \frac{a\sqrt{3}}{2}$.
Vì $HB \perp SC$ và $HD \perp SC$, góc phẳng nhị diện $[B, SC, D]$ là $\widehat{BHD}$.
Xét $\triangle BHD$ có $BD = a\sqrt{2}$, áp dụng định lý côsin:
$$\cos\widehat{BHD} = \frac{BH^2 + DH^2 - BD^2}{2\cdot BH \cdot DH} = \frac{\frac{3a^2}{4} + \frac{3a^2}{4} - 2a^2}{2\cdot\frac{3a^2}{4}} = -\frac{1}{3}.$$
Vì $\cos < 0$, góc nhị diện là góc tù $\arccos\left(-\frac{1}{3}\right) \approx 109^\circ$.
::
::method-tab{title="Góc nhìn 2: Tọa độ hóa Oxyz (dành cho học sinh lớp 12 ôn thi)"}
Chọn $a = 1$, đặt $A(0;0;0)$, $B(1;0;0)$, $C(1;1;0)$, $D(0;1;0)$, $S(0;0;\sqrt{2})$.
Chọn hai vectơ pháp tuyến của $(SBC)$ và $(SCD)$ **cùng hướng ra ngoài khối chóp**:
- $\vec{n}_1 = [\overrightarrow{SB}, \overrightarrow{BC}] = (\sqrt{2}; 0; 1)$ (kiểm tra $\vec{n}_1 \cdot \overrightarrow{BA} = -\sqrt{2} < 0$, hướng ra ngoài).
- $\vec{n}_2 = [\overrightarrow{DC}, \overrightarrow{SD}] = (0; \sqrt{2}; 1)$ (kiểm tra $\vec{n}_2 \cdot \overrightarrow{DA} = -\sqrt{2} < 0$, hướng ra ngoài).
Khi hai pháp tuyến cùng hướng ra ngoài khối chóp, góc nhị diện bên trong khối chóp bù với góc giữa hai pháp tuyến:
$$\cos[B, SC, D] = -\frac{\vec{n}_1 \cdot \vec{n}_2}{|\vec{n}_1||\vec{n}_2|} = -\frac{1}{\sqrt{3}\cdot\sqrt{3}} = -\frac{1}{3}.$$
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nhanh góc nhị diện tù bằng Casio"}
1. Kiểm tra màn hình ở chế độ Độ `D` (`SHIFT MENU -> 2 -> 1`).
2. Bấm `SHIFT cos` nhập `-1/3`, máy hiện `109.4712...`, làm tròn đến hàng đơn vị ra $109^\circ$ (nếu hỏi phần thập phân hàng phần mười là $109{,}5^\circ$).
::

::::

::::problem-type-tab{title="Dạng 4: Khoảng cách từ điểm đến mặt phẳng và giữa hai đường chéo nhau" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đo khoảng cách từ một điểm $H$ đến mặt phẳng $(SBC)$ nghĩa là tìm độ dài đoạn thẳng ngắn nhất từ $H$ đâm thẳng vuông góc vào $(SBC)$. Quy trình tự nhiên nhất luôn là dùng lại **bộ 3 nét kẻ vàng** từ chân đường cao $H$:
- Nét 1: Kẻ $HM \perp BC$.
- Nét 2: Nối $SM$ (lúc này mặt phẳng $(SHM)$ vuông góc với $(SBC)$ theo giao tuyến $SM$).
- Nét 3: Kẻ $HK \perp SM$ thì $HK \perp (SBC)$, và $\frac{1}{HK^2} = \frac{1}{SH^2} + \frac{1}{HM^2}$.

Nếu điểm cần tính $A$ chưa phải chân đường cao $H$, hãy nối $AH$ xem nó song song với $(P)$ (khoảng cách giữ nguyên) hay cắt $(P)$ tại $I$ (dùng tỉ số $\frac{d(A, (P))}{d(H, (P))} = \frac{AI}{HI}$). Tương tự, khoảng cách giữa hai đường thẳng chéo nhau $a$ và $b$ sẽ quy về khoảng cách từ $a$ đến mặt phẳng $(P)$ chứa $b$ và song song $a$, hoặc dựng trực tiếp đoạn vuông góc chung khi $a \perp b$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình chóp $S.ABC$ có $SA \perp (ABC)$, $SA = a$, đáy $ABC$ vuông tại $B$ với $AB = a, BC = a\sqrt{3}$. Tính khoảng cách từ $A$ đến mặt phẳng $(SBC)$.

:::step-walkthrough
::step{number="1" title="Nhận diện nét kẻ vuông góc sẵn có ở đáy"}
Vì $\triangle ABC$ vuông tại $B$, $AB$ đã vuông góc sẵn với cạnh đáy $BC$ (nên điểm $M$ trùng vào $B$, không cần kẻ thêm nét phụ).
Mặt khác $BC \perp SA$, nên $BC \perp (SAB)$.
::
::step{number="2" title="Kẻ AK vuông góc SB và tính độ dài"}
Trong mặt phẳng $(SAB)$, kẻ $AK \perp SB$ ($K \in SB$). Vì $BC \perp (SAB)$ nên $BC \perp AK$, kéo theo $AK \perp (SBC)$.
Tam giác $SAB$ vuông cân tại $A$ ($SA = AB = a$) nên:
$$d(A, (SBC)) = AK = \frac{a}{\sqrt{2}} = \frac{a\sqrt{2}}{2}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \perp (ABCD)$ và $SA = a\sqrt{2}$. Gọi $M$ là trung điểm $SC$. Tính khoảng cách từ $M$ đến mặt phẳng $(SBD)$.

:::step-walkthrough
::step{number="1" title="Dời điểm từ M về chân đường cao A"}
Đường thẳng $MC$ cắt $(SBD)$ tại $S$ với $MS = \frac{1}{2}CS$, nên $d(M, (SBD)) = \frac{1}{2}d(C, (SBD))$.
Mặt khác $AC$ cắt $(SBD)$ tại tâm $O$ (trung điểm $AC$), nên $d(C, (SBD)) = d(A, (SBD))$.
Vậy $d(M, (SBD)) = \frac{1}{2}d(A, (SBD))$.
::
::step{number="2" title="Dùng 3 nét kẻ từ A lên mặt phẳng (SBD)"}
Từ $A$, đã có $AO \perp BD$ tại $O$. Nối $SO$, rồi kẻ $AK \perp SO$ ($K \in SO$).
Vì $BD \perp (SAC)$ nên $BD \perp AK$, suy ra $AK \perp (SBD)$ và $d(A, (SBD)) = AK$.
Trong $\triangle SAO$ vuông tại $A$ ($SA = a\sqrt{2}, AO = \frac{a\sqrt{2}}{2}$):
$$\frac{1}{AK^2} = \frac{1}{SA^2} + \frac{1}{AO^2} = \frac{1}{2a^2} + \frac{2}{a^2} = \frac{5}{2a^2} \implies AK = \frac{a\sqrt{10}}{5}.$$
Suy ra $d(M, (SBD)) = \frac{1}{2}AK = \frac{a\sqrt{10}}{10}$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \perp (ABCD)$ và $SA = a\sqrt{2}$. Tính khoảng cách giữa hai đường thẳng chéo nhau $BD$ và $SC$.

:::method-compare
::method-tab{title="Góc nhìn 1: Dựng trực tiếp đoạn vuông góc chung"}
Gọi $O = AC \cap BD$. Như đã biết, $BD \perp AC$ và $BD \perp SA$ nên $BD \perp (SAC)$.
Trong mặt phẳng $(SAC)$, kẻ $OK \perp SC$ ($K \in SC$).
Vì $OK \subset (SAC)$ mà $BD \perp (SAC)$ nên $OK \perp BD$. Lại có $OK \perp SC$, nên $OK$ chính là **đoạn vuông góc chung** của $BD$ và $SC$, tức là $d(BD, SC) = OK$.
Trong $\triangle SAC$ vuông tại $A$ có $SA = a\sqrt{2}$ và $AC = a\sqrt{2}$, nên $\triangle SAC$ vuông cân tại $A$, suy ra $\widehat{SCA} = 45^\circ$.
Xét $\triangle OKC$ vuông tại $K$ có $OC = \frac{AC}{2} = \frac{a\sqrt{2}}{2}$:
$$OK = OC \cdot \sin 45^\circ = \frac{a\sqrt{2}}{2} \cdot \frac{\sqrt{2}}{2} = \frac{a}{2}.$$
::
::method-tab{title="Góc nhìn 2: Tọa độ hóa Oxyz (hoặc mặt phẳng song song)"}
Nếu chưa thấy ngay $BD \perp (SAC)$ (hoặc dùng khi ôn thi lớp 12), ta đặt $a = 1$, gốc $A(0;0;0)$, $B(1;0;0)$, $C(1;1;0)$, $D(0;1;0)$, $S(0;0;\sqrt{2})$.
Ta có $\overrightarrow{BD} = (-1; 1; 0)$, $\overrightarrow{SC} = (1; 1; -\sqrt{2})$, $\overrightarrow{BS} = (-1; 0; \sqrt{2})$.
Tích có hướng $\left[\overrightarrow{BD}, \overrightarrow{SC}\right] = (-\sqrt{2}; -\sqrt{2}; -2)$ có độ dài $\sqrt{2 + 2 + 4} = 2\sqrt{2}$.
Áp dụng công thức khoảng cách hai đường chéo nhau:
$$d(BD, SC) = \frac{\left|\left[\overrightarrow{BD}, \overrightarrow{SC}\right]\cdot \overrightarrow{BS}\right|}{\left|\left[\overrightarrow{BD}, \overrightarrow{SC}\right]\right|} = \frac{|\sqrt{2} + 0 - 2\sqrt{2}|}{2\sqrt{2}} = \frac{\sqrt{2}}{2\sqrt{2}} = \frac{1}{2} \implies \frac{a}{2}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 5: Thể tích khối chóp, lăng trụ và chóp cụt đều" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Thể tích khối lăng trụ bằng diện tích đáy nhân chiều cao ($V = B \cdot h$) vì tiết diện ngang giữ nguyên kích thước từ đáy lên đỉnh. Khối chóp thuôn nhọn dần về một đỉnh nên thể tích thu lại còn đúng một phần ba ($V = \frac{1}{3}Bh$). Còn khối chóp cụt đều là phần còn lại sau khi cắt bỏ một khối chóp nhỏ đồng dạng ở trên đỉnh, nên trong công thức $V = \frac{1}{3}h(B + B' + \sqrt{BB'})$ xuất hiện thêm trung bình nhân $\sqrt{BB'}$ nằm giữa hai diện tích đáy $B$ và $B'$.

Bên cạnh đó, hãy nhớ thể tích còn là công cụ tính ngược khoảng cách cực kỳ mạnh khi biết đáy và chiều cao dễ tính: $d(A, (SBC)) = \frac{3 V_{S.ABC}}{S_{\triangle SBC}}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một bồn chứa nước bằng bê tông có dạng hình chóp cụt tứ giác đều với chiều cao $h = 6\text{ m}$, đáy lớn là hình vuông cạnh $a = 4\text{ m}$ và đáy nhỏ là hình vuông cạnh $b = 2\text{ m}$. Tính thể tích của bồn chứa đó.

:::step-walkthrough
::step{number="1" title="Tính diện tích hai đáy vuông"}
Diện tích đáy lớn: $B = a^2 = 4^2 = 16\text{ m}^2$.
Diện tích đáy nhỏ: $B' = b^2 = 2^2 = 4\text{ m}^2$.
::
::step{number="2" title="Thay vào công thức chóp cụt đều"}
$$V = \frac{1}{3}h\left(B + B' + \sqrt{BB'}\right) = \frac{1}{3}\cdot 6\cdot\left(16 + 4 + \sqrt{16\cdot 4}\right) = 2\cdot(20 + 8) = 56\text{ m}^3.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình lăng trụ đứng $ABC.A'B'C'$ có đáy $ABC$ là tam giác đều cạnh $a$. Đường thẳng $A'B$ tạo với mặt phẳng đáy $(ABC)$ một góc bằng $60^\circ$. Tính thể tích khối lăng trụ $ABC.A'B'C'$.

:::step-walkthrough
::step{number="1" title="Tính diện tích đáy và chiều cao từ giả thiết góc"}
Đáy $ABC$ là tam giác đều cạnh $a$ nên diện tích $B = S_{\triangle ABC} = \frac{a^2\sqrt{3}}{4}$.
Vì là lăng trụ đứng nên $AA' \perp (ABC)$, hình chiếu của $A'B$ lên đáy là $AB$.
Góc giữa $A'B$ và $(ABC)$ là $\widehat{A'BA} = 60^\circ$.
Trong $\triangle A'AB$ vuông tại $A$: chiều cao $h = AA' = AB\tan 60^\circ = a\sqrt{3}$.
::
::step{number="2" title="Tính thể tích lăng trụ"}
$$V = B \cdot h = \frac{a^2\sqrt{3}}{4} \cdot a\sqrt{3} = \frac{3a^3}{4}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông cân tại $B$, $AB = BC = a$, $SA \perp (ABC)$ và $SA = 2a$. Gọi $M, N$ lần lượt là trung điểm của $SB$ và $SC$. Tính thể tích khối chóp $S.AMN$ và phần khối đa diện còn lại $ABCMN$.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng tỉ số thể tích cho chóp tam giác"}
Trước hết tính thể tích khối chóp gốc $S.ABC$:
- $S_{\triangle ABC} = \frac{1}{2}AB\cdot BC = \frac{a^2}{2}$, chiều cao $SA = 2a$.
- $V_{S.ABC} = \frac{1}{3}\cdot\frac{a^2}{2}\cdot 2a = \frac{a^3}{3}$.
Áp dụng công thức tỉ số thể tích (chú ý chỉ dùng cho **chóp đáy tam giác**):
$$\frac{V_{S.AMN}}{V_{S.ABC}} = \frac{SA}{SA}\cdot\frac{SM}{SB}\cdot\frac{SN}{SC} = 1\cdot\frac{1}{2}\cdot\frac{1}{2} = \frac{1}{4}.$$
Suy ra $V_{S.AMN} = \frac{1}{4}\cdot\frac{a^3}{3} = \frac{a^3}{12}$, và phần còn lại $V_{ABCMN} = V_{S.ABC} - V_{S.AMN} = \frac{3}{4}V_{S.ABC} = \frac{a^3}{4}$.
::
::method-tab{title="Góc nhìn 2: Đổi đỉnh về A, tính trực tiếp diện tích đáy mới"}
Coi khối $S.AMN$ có đỉnh là $A$ và đáy là $\triangle SMN$ nằm trong mặt phẳng $(SBC)$.
Vì $M, N$ là trung điểm $SB, SC$ nên $S_{\triangle SMN} = \frac{1}{4}S_{\triangle SBC}$.
Còn chiều cao từ $A$ xuống $(SBC)$ vẫn chung nhau cho cả hai chóp $A.SMN$ và $A.SBC$:
$$d(A, (SBC)) = AH = \frac{SA\cdot AB}{\sqrt{SA^2 + AB^2}} = \frac{2a\cdot a}{a\sqrt{5}} = \frac{2a}{\sqrt{5}}.$$
Ta có $S_{\triangle SBC} = \frac{1}{2}SB\cdot BC = \frac{1}{2}a\sqrt{5}\cdot a$, nên $S_{\triangle SMN} = \frac{a^2\sqrt{5}}{8}$.
Do đó $V_{A.SMN} = \frac{1}{3}\cdot\frac{2a}{\sqrt{5}}\cdot\frac{a^2\sqrt{5}}{8} = \frac{a^3}{12}$, khớp hoàn toàn với cách tỉ số!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 8 có nhiều câu hỏi Đúng/Sai và Trả lời ngắn đánh thẳng vào sự nhầm lẫn giữa các khái niệm rất gần nhau. Em hãy kiểm tra kỹ bốn điểm dễ vướng sau:

::trap-alert{title="Vướng 1: Đánh đồng Góc nhị diện [P, d, Q] với Góc giữa hai mặt phẳng"}
Góc giữa hai mặt phẳng luôn bị giới hạn từ $0^\circ$ đến $90^\circ$ (nếu tính ra góc tù phải lấy $180^\circ$ trừ đi). Nhưng **góc nhị diện $[B, SC, D]$ có số đo từ $0^\circ$ đến $180^\circ$**! Trong Ví dụ 3 Dạng 3, $\cos\widehat{BHD} = -\frac{1}{3}$ nên góc nhị diện là góc tù $109{,}5^\circ$, tuyệt đối không được bỏ dấu trừ để ghi thành $70{,}5^\circ$. Luôn kiểm tra kỹ đề đang hỏi "góc phẳng nhị diện $[B, SC, D]$" hay "góc giữa hai mặt phẳng $(SBC)$ và $(SCD)$".
::

::trap-alert{title="Vướng 2: Tự ý nối B và D vào cùng một điểm H trên SC khi hai mặt bên không đối xứng"}
Ở Ví dụ 3 Dạng 3, hai chân đường cao từ $B$ và $D$ xuống $SC$ trùng vào một điểm $H$ chỉ vì đáy là **hình vuông** ($\triangle SBC = \triangle SDC$). Nếu đề đổi đáy thành hình chữ nhật $AB = a, AD = 2a$, hai chân đường cao hạ từ $B$ và $D$ xuống $SC$ nằm ở hai vị trí khác nhau trên $SC$! Trước khi nối $\widehat{BHD}$, hãy kiểm tra xem $\frac{BC^2}{SC}$ và $\frac{DC^2}{SC}$ (hoặc $SB$ và $SD$) có bằng nhau không.
::

::trap-alert{title="Vướng 3: Quên hệ số 1/3, quên căn BB' hoặc thay cạnh vào vị trí diện tích trong chóp cụt đều"}
Với hình chóp cụt đều, nhiều bạn nhầm sang công thức diện tích hình thang thành $\frac{1}{2}h(B + B')$ hoặc quên số hạng $\sqrt{BB'}$. Ngoài ra, khi đề cho cạnh đáy $a = 4, b = 2$, phải tính diện tích $B = 16, B' = 4$ trước rồi mới thay vào $\frac{1}{3}h(B + B' + \sqrt{BB'})$. Và với hình chóp đều có cạnh đáy $a$, cạnh bên $a$, chiều cao $SO$ không phải $a$ mà phải trừ bán kính đáy bằng Pytago!
::

::trap-alert{title="Vướng 4: Bỏ sót chữ 'cắt nhau' và nhầm tâm đường tròn ngoại tiếp với nội tiếp"}
Câu phát biểu "Nếu $d$ vuông góc với hai đường thẳng phân biệt nằm trong $(P)$ thì $d \perp (P)$" là **Sai** vì thiếu điều kiện hai đường đó phải **cắt nhau** (hai đường song song thì vô hiệu). Đồng thời nhớ phân biệt chân đường cao $H$ của hình chóp: nếu các **cạnh bên** bằng nhau ($SA = SB = SC$), $H$ là tâm đường tròn **ngoại tiếp** đáy; còn nếu các **mặt bên** tạo với đáy góc bằng nhau (hình chiếu nằm trong đáy), $H$ là tâm đường tròn **nội tiếp** đáy.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ kiến trúc sư phạm, đặc tả khối hiển thị 3D, ma trận kỳ thi và các điểm mù kỹ thuật phục vụ biên tập viên và kỹ sư Ahademy.

### Mẫu trình bày sư phạm cốt lõi cho Chương 8

1. **Bộ "5 mô hình gốc" (Canonical Archetypes) của chân đường cao:** Tổ chức toàn bộ Chương 8 quanh 5 mô hình chuẩn xuất hiện trong 95% đề thi: (1) 1 cạnh bên vuông góc đáy ($SA \perp$ đáy); (2) 1 mặt bên vuông góc đáy ($(SAB) \perp$ đáy); (3) 2 mặt bên cùng vuông góc đáy (giao tuyến là đường cao); (4) Hình chóp đều (chân cao tại tâm đáy $O$); (5) Lăng trụ đứng và lăng trụ xiên biết hình chiếu của đỉnh $A'$.
2. **Quy tắc "3 nét kẻ vàng" thống nhất cho Góc nhị diện mặt bên và Khoảng cách từ chân đường cao $H$:** Nét 1 kẻ $HM \perp BC$; Nét 2 nối $SM$ (tạo ngay góc nhị diện $\widehat{SMH}$); Nét 3 kẻ $HK \perp SM$ (tạo ngay $d(H, (SBC)) = HK$).
3. **Sơ đồ đối chiếu "Nhị diện vs Hai mặt phẳng":** Hiển thị hai mặt phẳng cắt nhau chia không gian thành $4$ góc nhị diện (2 góc nhọn $\varphi$, 2 góc tù $180^\circ - \varphi$) để làm rõ ký hiệu $[B, SC, D]$ chọn đúng 1 phần chứa $B$ và $D$.
4. **Cây `BackwardTree` 2 tầng cho Khoảng cách:** Tầng 1 kiểm tra điểm cần tính đã là chân đường cao $H$ chưa (chưa thì dời điểm theo song song hoặc tỉ số cắt mặt phẳng) $\to$ Tầng 2 dùng 3 nét kẻ vàng hoặc đổi sang công thức thể tích $d = \frac{3V}{S_{\text{đáy}}}$.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `math-3d` có sẵn khung dây `pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`, `axes_oxyz`; `StemMarkdownRenderer` hỗ trợ `\perp`, `\angle`, `\widehat{...}`, `\triangle`, `\vec`, `\sqrt`, `\frac`, `\arccos`, tích có hướng `[\vec{u}, \vec{v}]`.
  - Giới hạn thực tế: `math-3d` thiếu ký hiệu **góc vuông 3D**, **cung góc 3D tô màu** cho góc đường-mặt và góc nhị diện (kèm tô bán trong suốt hai nửa mặt phẳng), thiếu preset `frustum_regular_square` (chóp cụt tứ giác đều), `cube`, `cuboid`, `regular_pyramid_sabcd`, thiếu **đoạn khoảng cách nổi bật** kèm nút bật/tắt hệ trục $Oxyz$ chồng lên hình chóp, và thiếu xoay 3D tương tác (`pointerdrag`) kèm che khuất nét đứt tự động. Trong `stem-math-tokens.ts`, `\widehat{...}` chưa co giãn hợp lý với biểu thức dài như `\widehat{(SC, (ABCD))}`, và còn thiếu lệnh `\not\perp`.

- **Đặc tả nâng cấp `math-3d` cho Hình học vuông góc:**

````markdown
```math-3d
{
  "preset": "pyramid_sabcd",
  "interactiveOrbit": true,
  "showOxyzOverlayToggle": true,
  "vertices": [
    { "id": "A", "position": [0, 0, 0], "label": "A" },
    { "id": "B", "position": [2, 0, 0], "label": "B" },
    { "id": "C", "position": [2, 2, 0], "label": "C" },
    { "id": "D", "position": [0, 2, 0], "label": "D" },
    { "id": "S", "position": [0, 0, 2.828], "label": "S" },
    { "id": "H", "position": [1.5, 1.5, 0.707], "label": "H" },
    { "id": "O", "position": [1, 1, 0], "label": "O" },
    { "id": "K", "position": [1.5, 1.5, 0.707], "label": "K" }
  ],
  "faces": [
    { "id": "sbc", "vertices": ["S", "B", "C"], "fill": "accent", "opacity": 0.16, "step": 1 },
    { "id": "scd", "vertices": ["S", "C", "D"], "fill": "warning", "opacity": 0.16, "step": 1 }
  ],
  "rightAngles": [
    { "vertex": "A", "arm1": "S", "arm2": "B", "step": 0 },
    { "vertex": "B", "arm1": "S", "arm2": "C", "step": 1 },
    { "vertex": "H", "arm1": "B", "arm2": "S", "step": 2 },
    { "vertex": "H", "arm1": "D", "arm2": "S", "step": 2 }
  ],
  "angleArcs": [
    { "vertex": "H", "arm1": "B", "arm2": "D", "label": "109,5°", "kind": "dihedral", "step": 2 }
  ],
  "highlights": [
    { "from": "O", "to": "K", "kind": "distance", "label": "d(BD, SC) = a/2", "step": 3 }
  ]
}
```
````

- **Khối mới `InteractiveLabBlock`: `DihedralBookLab`:** Thanh trượt góc mở $\alpha \in [10^\circ; 170^\circ]$ của hai nửa mặt phẳng $(P), (Q)$, hiển thị song song **Góc nhị diện $[P, d, Q] = \alpha$** (đổi màu cảnh báo khi $\alpha > 90^\circ$) và **Góc giữa hai mặt phẳng $((P), (Q)) = \min(\alpha, 180^\circ - \alpha)$**.

### Liên kết đề thi chuẩn hóa và khung sinh bài tập tương tự

- **Các bộ sinh biến thể:**
  - Xoay vòng 5 mô hình chân đường cao trên cùng 3 câu hỏi đích: (a) góc đường-mặt, (b) góc phẳng nhị diện, (c) khoảng cách chéo nhau hoặc thể tích.
  - Chuỗi `whatIfTwist` kiểm tra góc nhị diện tù: đổi chiều cao $SA$ từ $a\sqrt{2}$ sang $a$, hoặc đổi câu hỏi từ $[B, SC, D]$ sang $[S, BC, A]$ (luôn nhọn).
  - Chuỗi `checkpointSteps` 3 bước: xác định chân cao $H$ $\to$ chọn đúng hình chiếu hoặc giao tuyến 3 nét kẻ $\to$ rút tam giác vuông 2D trước khi bấm máy.

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I có 1 đến 2 câu (góc đường-mặt, thể tích chóp/lăng trụ/chóp cụt đều, khoảng cách cơ bản); Phần III gần như chắc chắn có 1 đến 2 câu VD/VDC về **khoảng cách chéo nhau, góc nhị diện, thể tích thực tế** ($0{,}5$ đến $1{,}0$ điểm). | 8% đến 14% (chương phân hóa lớn nhất của Toán 11). |
| ĐGNL HSA | Khoảng cách điểm đến mặt, khoảng cách hai đường chéo nhau, góc nhị diện, thể tích chóp cụt/lăng trụ. | 10% đến 12% (TH đến VD). |
| ĐGNL V-ACT | Thể tích chóp, lăng trụ, hình hộp và góc trong không gian gắn vật thể thực tế (mái nhà, bể nước, hộp đựng). | 8% đến 10% (TH đến VD). |
| ĐGTD TSA | Cắt ghép khối đa diện, tối ưu thể tích thực tế, câu hỏi Đúng/Sai kiểm chứng sâu góc nhị diện và quan hệ vuông góc. | 10% đến 14% (TH đến VDC). |

### Điểm mù kỹ thuật, UX và liên môn cần lưu ý

1. **Lệch nhịp giữa Hình học tổng hợp (lớp 11) và Tọa độ hóa $Oxyz$ (lớp 12):** Cần công tắc ngữ cảnh trên bài giảng Chương 8: "Chế độ học lớp 11 (Tổng hợp thuần)" và "Chế độ ôn thi THPT 12 (Mở khóa đối chiếu $Oxyz$)", gắn sẵn `anchorCoordinates` trong metadata để học sinh 12 giải lại bài cũ bằng $Oxyz$.
2. **Tách hình phẳng 2D khỏi hình 3D:** Đặt hình phẳng 2D thu nhỏ của tam giác vuông ($\triangle SBC$, $\triangle BHD$) ngay cạnh hình 3D giúp học sinh không bị rối bởi góc méo phối cảnh.
3. **Độ tương phản trên Dark Mode:** Đặt token màu bán trong suốt riêng (`opacity: 0.14 - 0.18`) cho các mặt phẳng tô màu và làm nổi giao tuyến chính để không nuốt nhãn đỉnh.
4. **Giới hạn 4 ký tự Phần III THPT 2025:** Giá trị `109,5` có 5 ký tự (vượt giới hạn 4 ô phiếu tô). Với góc $\ge 100^\circ$, đề Phần III chuẩn phải hỏi làm tròn đến **hàng đơn vị** (`109`, 3 ký tự) hoặc hỏi $\cos\alpha$ làm tròn hàng phần chục (`-0,3`, 4 ký tự) hoặc $a + b$ của phân số tối giản. Bộ kiểm định đề cần kiểm tra `String(formattedAnswer).length <= 4` cho mọi câu `ShortResponseQuestion` gắn nhãn `thpt_2025`.
