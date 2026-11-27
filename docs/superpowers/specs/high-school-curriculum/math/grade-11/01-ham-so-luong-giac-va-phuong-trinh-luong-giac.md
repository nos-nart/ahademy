---
topicId: "math-11-ch01-trigonometric-functions-equations"
subject: "math"
grade: 11
chapterNumber: 1
title: "Hàm số lượng giác và phương trình lượng giác"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương I (Bài 1: Giá trị lượng giác của góc lượng giác; Bài 2: Công thức lượng giác; Bài 3: Hàm số lượng giác; Bài 4: Phương trình lượng giác cơ bản)"
  ctst: "Tập 1, Chương I (Bài 1: Góc lượng giác; Bài 2: Giá trị lượng giác của một góc lượng giác; Bài 3: Các công thức lượng giác; Bài 4: Hàm số lượng giác và đồ thị; Bài 5: Phương trình lượng giác cơ bản)"
  cd: "Tập 1, Chương I (Bài 1: Góc lượng giác. Giá trị lượng giác của góc lượng giác; Bài 2: Các phép biến đổi lượng giác; Bài 3: Hàm số lượng giác và đồ thị; Bài 4: Phương trình lượng giác cơ bản)"
examWeight:
  thpt: "4% đến 6% trực tiếp (1 câu nhiều lựa chọn, thường xuất hiện trong 1 ý thực tế Phần II hoặc Phần III), nền tảng cho 15% đến 20% câu giải tích lớp 12"
  hsa: "8% đến 10%"
  vact: "6% đến 8%"
  tsa: "8% đến 10%"
estimatedStudyHours: 18
prerequisites:
  - "math-10-ch04-triangle-trigonometry"
  - "math-10-ch03-functions-and-quadratics"
unlocks:
  - "math-11-ch04-limits-continuity"
  - "math-11-ch07-derivatives"
  - "math-12-ch04-antiderivatives-integrals"
  - "physics-11-ch01-harmonic-oscillation"
---

# Chương 1: Hàm số lượng giác và phương trình lượng giác

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu vừa mở đầu lớp 11 mà em thấy hàng loạt góc có số đo theo $\pi$, góc âm như $-\frac{5\pi}{4}$, rồi bảng công thức lượng giác xuất hiện dồn dập, cảm giác hơi ngợp lúc đầu là chuyện rất bình thường. Tin vui là em không hề phải học thuộc vẹt hàng chục công thức rời rạc. Toàn bộ Chương 1 thực chất chỉ xoay quanh **một chuyển động quay rất quen thuộc** mà em có thể nhìn thấy ngay trong đời sống.

Ở lớp 10, góc chỉ đứng yên trong tam giác từ $0^\circ$ đến $180^\circ$. Sang lớp 11, hãy tưởng tượng em đang ngồi trong một cabin trên **vòng đu quay khổng lồ**:

- **Góc lượng giác** chỉ đơn giản là hành trình quay của cabin tính từ điểm xuất phát, có chiều dương (ngược chiều kim đồng hồ) và chiều âm (cùng chiều kim đồng hồ), và có thể quay nhiều vòng liên tiếp.
- **$\sin x$ và $\cos x$** giống như tọa độ theo dõi vị trí cabin trên vòng tròn bán kính $1$: $\sin x$ đo **độ cao lên xuống** so với tâm vòng quay, còn $\cos x$ đo **độ lệch trái phải** so với tâm.
- **Giải phương trình lượng giác**, chẳng hạn $\sin x = \frac{1}{2}$, thực chất chỉ là trả lời câu hỏi: *"Ở những vị trí nào trên vòng quay thì cabin đạt đúng nửa độ cao tối đa?"*.

Chính vì mô tả chuyển động quay lặp đi lặp lại, hàm lượng giác là ngôn ngữ tự nhiên để tính toán các hiện tượng tuần hoàn như thủy triều, sóng âm, dao động điều hòa ở Vật lí 11 hay dòng điện xoay chiều. Khi hiểu hình ảnh vòng tròn này, em sẽ thấy các công thức và nghiệm phương trình tự động nối với nhau rất mạch lạc.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
So với chương trình 2006, GDPT 2018 chuyển phần "Góc lượng giác và công thức lượng giác" từ cuối lớp 10 lên đầu lớp 11 để nối liền với hàm số và phương trình lượng giác, đồng thời bỏ yêu cầu giải các lớp phương trình nhân tạo nặng mẹo (như phương trình bậc nhất $a\sin x + b\cos x = c$ hay đẳng cấp tổng quát) để tập trung vào bản chất đồ thị sóng và bài toán thực tiễn.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 4 bài. Gộp góc lượng giác và giá trị lượng giác vào Bài 1. | 5 bài. Tách riêng Bài 1 (Góc lượng giác) và Bài 2 (Giá trị lượng giác). | 4 bài. Gộp giống KNTT, đổi tên Bài 2 thành "Các phép biến đổi lượng giác". |
| Ký hiệu góc lượng giác | Dùng $(Ou, Ov)$ và số đo $\text{sđ}(Ou, Ov) = \alpha + k360^\circ$. | Nhấn mạnh hệ thức Chasles rõ ràng với ký hiệu tia gốc và tia cuối. | Trình bày ngắn gọn, chuyển nhanh sang biểu diễn điểm $M$ trên đường tròn lượng giác. |
| Trọng tâm ứng dụng | Gắn sớm với sóng âm, thủy triều, vòng đu quay và dao động con lắc. | Làm nổi bật đồ thị biến đổi $y = A\sin(\omega x + \varphi) + B$ phục vụ Vật lí 11. | Nhấn mạnh đối xứng chẵn lẻ và biến đổi tịnh tiến đồ thị từ $\sin x$ sang $\cos x$. |
| Cách viết công thức nghiệm | Dùng đồng thời độ và radian tùy theo dữ kiện đầu bài, tách rõ trường hợp đặc biệt $m = 0, \pm 1$. | Nhấn mạnh dùng $\arcsin m, \arccos m, \arctan m, \text{arccot } m$ khi không phải góc đặc biệt. | Đưa ví dụ thực tế ngay sau mỗi phương trình cơ bản để luyện lọc nghiệm theo miền thời gian $t$. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ bên dưới, em hãy đọc phần gốc vấn đề trước để nắm mạch suy luận tự nhiên, rồi tự thử làm trước khi mở lời giải từng bước. Khi đã quen nhịp từ Ví dụ 1 lên Ví dụ 3, em sẽ thấy bài khó thực chất chỉ là ghép hai bước đơn giản lại với nhau.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Góc lượng giác, radian và đường tròn đơn vị" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vì sao toán học lại đẻ ra đơn vị **radian** bên cạnh đơn vị độ quen thuộc? Hãy lấy một sợi dây dài đúng bằng bán kính $R$ của đường tròn rồi uốn cong áp lên mép đường tròn: góc ở tâm chắn cung đó chính là **$1$ radian**. Nhờ cách đo bằng chính bán kính như vậy:

1. Một nửa vòng tròn có độ dài cung là $\pi R$, nên tương ứng đúng $\pi\text{ rad} = 180^\circ$. Từ tỷ lệ vàng $\frac{a^\circ}{180^\circ} = \frac{\alpha\text{ rad}}{\pi}$, em đổi qua lại hai đơn vị chỉ bằng một phép nhân tam suất.
2. Độ dài cung tròn bán kính $R$ chắn góc $\alpha$ (tính bằng radian) bằng đúng $l = R\alpha$, cực kỳ gọn mà không cần hệ số rườm rà.
3. Trên đường tròn đơn vị, quay thêm hoặc bớt đúng một vòng ($2\pi$ hoặc $360^\circ$) sẽ đưa em trở lại đúng điểm cũ. Vì vậy, mọi góc có dạng $\alpha + k2\pi$ ($k \in \mathbb{Z}$) đều biểu diễn chung một điểm, còn họ $\alpha + \frac{k2\pi}{n}$ sẽ chia vòng tròn thành $n$ điểm cách đều nhau.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Đổi góc $150^\circ$ sang radian, đổi góc $-\frac{5\pi}{4}\text{ rad}$ sang độ, và tính độ dài cung tròn có bán kính $R = 12\text{ cm}$ chắn góc ở tâm $\frac{\pi}{3}\text{ rad}$.

**Cùng nghĩ trước khi làm.** Hãy bám vào mốc chung $\pi\text{ rad} \leftrightarrow 180^\circ$ để lập tỷ lệ thay vì nhớ máy móc nên nhân hay chia cho $\pi$.

:::step-walkthrough
::step{number="1" title="Đổi giữa độ và radian qua mốc 180 độ"}
- Với $150^\circ$: $\alpha = 150 \cdot \frac{\pi}{180} = \frac{5\pi}{6}\text{ rad}$.
- Với $-\frac{5\pi}{4}\text{ rad}$: $a^\circ = -\frac{5\pi}{4} \cdot \frac{180^\circ}{\pi} = -225^\circ$.
::
::step{number="2" title="Tính độ dài cung tròn theo đơn vị radian"}
Áp dụng $l = R\alpha$ với $R = 12\text{ cm}$ và $\alpha = \frac{\pi}{3}$:
$$l = 12 \cdot \frac{\pi}{3} = 4\pi \approx 12{,}57\text{ (cm)}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trên đường tròn lượng giác, xác định các điểm biểu diễn họ góc $x = -\frac{\pi}{6} + \frac{k2\pi}{3}$ ($k \in \mathbb{Z}$). Các điểm này tạo thành đa giác gì và có diện tích bằng bao nhiêu?

:::step-walkthrough
::step{number="1" title="Thử các giá trị k liên tiếp đến khi quay lại điểm ban đầu"}
Bước nhảy giữa hai góc liên tiếp là $\frac{2\pi}{3}$ (tức $\frac{1}{3}$ vòng tròn, hay $120^\circ$). Do đó sau $3$ bước nhảy, góc tăng thêm đúng $2\pi$ và quay về điểm cũ:
- $k = 0$: $x_0 = -\frac{\pi}{6}$ (điểm $M_0$ ở góc phần tư IV).
- $k = 1$: $x_1 = -\frac{\pi}{6} + \frac{2\pi}{3} = \frac{\pi}{2}$ (điểm $M_1(0; 1)$).
- $k = 2$: $x_2 = -\frac{\pi}{6} + \frac{4\pi}{3} = \frac{7\pi}{6}$ (điểm $M_2$ ở góc phần tư III).
- $k = 3$: $x_3 = \frac{11\pi}{6} = -\frac{\pi}{6} + 2\pi$, trùng lại $M_0$.
::
::step{number="2" title="Tính diện tích đa giác tạo thành"}
Ba điểm $M_0, M_1, M_2$ chia đường tròn đơn vị (bán kính $R = 1$) thành $3$ cung bằng nhau nên $\triangle M_0 M_1 M_2$ là tam giác đều nội tiếp đường tròn bán kính $R = 1$.
Ba tâm tam giác tạo với nhau góc ở tâm $120^\circ$, nên diện tích bằng tổng $3$ tam giác cân cạnh $1$:
$$S = 3 \cdot \frac{1}{2} \cdot 1 \cdot 1 \cdot \sin 120^\circ = \frac{3\sqrt{3}}{4}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề cho họ góc với bước nhảy k pi trên 2 thì có mấy điểm?"}
Bước nhảy $\frac{\pi}{2}$ bằng $\frac{1}{4}$ vòng tròn, nên có $4$ điểm biểu diễn cách đều nhau $90^\circ$, tạo thành một hình vuông nội tiếp đường tròn bán kính $1$ có diện tích bằng $2$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một bánh xe đạp có đường kính $68\text{ cm}$ quay đều theo chiều ngược kim đồng hồ với tốc độ $2{,}5$ vòng mỗi giây. Giả sử tại thời điểm $t = 0$, đầu van xe đang nằm ở vị trí gốc $A(1; 0)$ trên đường tròn lượng giác gắn với bánh xe. Sau $4{,}3$ giây, hãy tìm góc phần tư chứa vị trí mới của van xe và tính quãng đường xe đã lăn được (coi bánh xe lăn không trượt, làm tròn đến hàng phần chục cm).

:::method-compare
::method-tab{title="Góc nhìn 1: Đếm số vòng quay nguyên và phần dư"}
- Sau $4{,}3$ giây, bánh xe quay được số vòng là:
  $$N = 2{,}5 \times 4{,}3 = 10{,}75\text{ (vòng)}.$$
- Tách phần nguyên và phần lẻ: $10{,}75 = 10 + \frac{3}{4}$ vòng.
- Quay tròn $10$ vòng đưa van xe trở lại đúng vị trí ban đầu $A(1; 0)$. Quay thêm $\frac{3}{4}$ vòng theo chiều dương ($+270^\circ = \frac{3\pi}{2}\text{ rad}$) đưa van xe nằm đúng ở điểm $B'(0; -1)$ (nằm trên phần âm trục tung, ranh giới giữa góc phần tư III và IV, không thuộc riêng góc phần tư nào).
- Quãng đường xe đi được bằng tổng độ dài cung lăn:
  $$s = 10{,}75 \cdot (2\pi R) = 10{,}75 \cdot \pi \cdot 68 = 731\pi \approx 2296{,}5\text{ (cm)}.$$
::
::method-tab{title="Góc nhìn 2: Dùng vận tốc góc theo radian"}
- Mỗi giây quay $2{,}5$ vòng tương ứng góc quay $\omega = 2{,}5 \cdot 2\pi = 5\pi\text{ (rad/s)}$.
- Tổng góc lượng giác quét được sau $4{,}3$ giây là:
  $$\alpha = \omega \cdot t = 5\pi \cdot 4{,}3 = 21{,}5\pi = 20\pi + \frac{3\pi}{2} = \frac{3\pi}{2} + 10\cdot 2\pi\text{ (rad)}.$$
- Đối chiếu góc đại diện $\frac{3\pi}{2}$ trên đường tròn lượng giác: điểm cuối nằm tại $(0; -1)$ trên trục $\sin$.
- Quãng đường lăn không trượt dùng trực tiếp $l = R\alpha$ với $R = 34\text{ cm}$:
  $$l = 34 \cdot 21{,}5\pi = 731\pi \approx 2296{,}5\text{ (cm)}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 2: Giá trị lượng giác và biến đổi công thức" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học thuộc lòng 20 công thức lượng giác một cách rời rạc. Toàn bộ hệ thống công thức đều mọc lên từ đúng **3 hạt giống gốc**:

1. **Định lý Pythagoras trên đường tròn đơn vị:** $\sin^2\alpha + \cos^2\alpha = 1$. Chỉ cần biết một giá trị và biết góc đang nằm ở góc phần tư nào (trên/dưới cho $\sin$, phải/trái cho $\cos$), em suy ra ngay các giá trị còn lại.
2. **Tính đối xứng trên đường tròn:** Góc đối ($\pm\alpha$), góc bù ($\pi - \alpha$), góc hơn kém $\pi$ ($\alpha + \pi$) hay góc phụ ($\frac{\pi}{2} - \alpha$) thực chất chỉ là lấy đối xứng qua trục hoành, trục tung, tâm $O$ hoặc đường chéo $y = x$.
3. **Công thức cộng $\cos(a - b) = \cos a\cos b + \sin a\sin b$:** Từ một dòng này, thay $b$ bằng $-b$ hay $\frac{\pi}{2} - b$, em tự sinh ra công thức cộng của $\sin$, công thức nhân đôi ($\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$, $\sin 2a = 2\sin a\cos a$), công thức hạ bậc và biến đổi tích thành tổng chỉ trong vài giây.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho $\sin\alpha = \frac{3}{5}$ và $\frac{\pi}{2} < \alpha < \pi$. Tính $\cos\alpha$, $\tan\alpha$ và $\sin 2\alpha$.

**Cùng nghĩ trước khi làm.** Khi bình phương $\cos^2\alpha = 1 - \sin^2\alpha$, kết quả có hai dấu $\pm$. Dữ kiện $\frac{\pi}{2} < \alpha < \pi$ cho em biết điểm cuối nằm ở nửa bên trái hay bên phải trục tung?

:::step-walkthrough
::step{number="1" title="Tính cos alpha và chọn đúng dấu theo góc phần tư"}
Ta có $\cos^2\alpha = 1 - \sin^2\alpha = 1 - \frac{9}{25} = \frac{16}{25} \implies \cos\alpha = \pm\frac{4}{5}$.
Vì $\frac{\pi}{2} < \alpha < \pi$, điểm biểu diễn $\alpha$ nằm ở góc phần tư II (bên trái trục tung), nên hoành độ âm, suy ra $\cos\alpha = -\frac{4}{5}$.
::
::step{number="2" title="Tính tan alpha và sin 2 alpha"}
- $\tan\alpha = \frac{\sin\alpha}{\cos\alpha} = \frac{3/5}{-4/5} = -\frac{3}{4}$.
- $\sin 2\alpha = 2\sin\alpha\cos\alpha = 2 \cdot \frac{3}{5} \cdot \left(-\frac{4}{5}\right) = -\frac{24}{25}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Không dùng máy tính, tính giá trị chính xác của $\cos 15^\circ$ và rút gọn biểu thức $A = \frac{\sin 2x}{1 + \cos 2x}$ (với điều kiện biểu thức xác định).

:::step-walkthrough
::step{number="1" title="Tách góc lạ 15 độ thành hiệu hai góc đặc biệt"}
Nhận thấy $15^\circ = 45^\circ - 30^\circ$ (hoặc $60^\circ - 45^\circ$). Dùng công thức cộng cho hiệu hai góc:
$$\cos 15^\circ = \cos(45^\circ - 30^\circ) = \cos 45^\circ \cos 30^\circ + \sin 45^\circ \sin 30^\circ$$
$$= \frac{\sqrt{2}}{2}\cdot\frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2}\cdot\frac{1}{2} = \frac{\sqrt{6} + \sqrt{2}}{4}.$$
::
::step{number="2" title="Chọn công thức nhân đôi làm biến mất số 1 ở mẫu"}
Trong ba dạng của $\cos 2x$, chọn $\cos 2x = 2\cos^2 x - 1$ để triệt tiêu số $1$ ở mẫu $1 + \cos 2x$:
$$A = \frac{2\sin x\cos x}{1 + (2\cos^2 x - 1)} = \frac{2\sin x\cos x}{2\cos^2 x} = \frac{\sin x}{\cos x} = \tan x.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tính biểu thức khi biết sin x + cos x = 1/2"}
Bình phương hai vế: $(\sin x + \cos x)^2 = \sin^2 x + \cos^2 x + 2\sin x\cos x = 1 + \sin 2x = \frac{1}{4}$, suy ra ngay $\sin 2x = -\frac{3}{4}$ mà không cần tìm góc $x$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Không dùng máy tính bỏ túi, hãy tính giá trị đúng của tích:
$$P = \cos\frac{\pi}{7}\cos\frac{2\pi}{7}\cos\frac{3\pi}{7}.$$

:::method-compare
::method-tab{title="Góc nhìn 1: Nhân mồi sin để tạo hiệu ứng domino nhân đôi"}
Nhận xét ba góc $\frac{\pi}{7}, \frac{2\pi}{7}, \frac{3\pi}{7}$ tạo thành cấp số nhân công bội $2$ (trừ góc cuối liên hệ bù với $\frac{4\pi}{7}$). Nhân cả hai vế với $2\sin\frac{\pi}{7} \neq 0$:
$$2\sin\frac{\pi}{7}\cdot P = \left(2\sin\frac{\pi}{7}\cos\frac{\pi}{7}\right)\cos\frac{2\pi}{7}\cos\frac{3\pi}{7}$$
$$= \sin\frac{2\pi}{7}\cos\frac{2\pi}{7}\cos\frac{3\pi}{7} = \frac{1}{2}\sin\frac{4\pi}{7}\cos\frac{3\pi}{7}.$$
Vì $\frac{4\pi}{7} + \frac{3\pi}{7} = \pi$ nên hai góc bù nhau có $\sin\frac{4\pi}{7} = \sin\frac{3\pi}{7}$. Thay vào tiếp tục gom nhân đôi:
$$2\sin\frac{\pi}{7}\cdot P = \frac{1}{4}\left(2\sin\frac{3\pi}{7}\cos\frac{3\pi}{7}\right) = \frac{1}{4}\sin\frac{6\pi}{7} = \frac{1}{4}\sin\frac{\pi}{7}.$$
Chia hai vế cho $2\sin\frac{\pi}{7}$, ta thu được ngay $P = \frac{1}{8}$.
::
::method-tab{title="Góc nhìn 2: Biến đổi tích thành tổng và khử đối xứng"}
Áp dụng công thức tích thành tổng cho hai thừa số đầu:
$$2\cos\frac{\pi}{7}\cos\frac{2\pi}{7} = \cos\frac{3\pi}{7} + \cos\frac{\pi}{7}.$$
Nhân tiếp với $\frac{1}{2}\cos\frac{3\pi}{7}$ và hạ bậc $\cos^2\frac{3\pi}{7} = \frac{1 + \cos\frac{6\pi}{7}}{2}$:
$$P = \frac{1}{4}\left(1 + \cos\frac{6\pi}{7}\right) + \frac{1}{4}\left(\cos\frac{4\pi}{7} + \cos\frac{2\pi}{7}\right).$$
Dùng tính chất góc bù $\cos\frac{6\pi}{7} = -\cos\frac{\pi}{7}$ và $\cos\frac{4\pi}{7} = -\cos\frac{3\pi}{7}$, ta viết lại:
$$P = \frac{1}{4} - \frac{1}{4}\left(\cos\frac{\pi}{7} - \cos\frac{2\pi}{7} + \cos\frac{3\pi}{7}\right).$$
Đặt $S = \cos\frac{\pi}{7} - \cos\frac{2\pi}{7} + \cos\frac{3\pi}{7}$. Nhân $S$ với $2\sin\frac{\pi}{7}$ và tách thành hiệu các cặp $\sin$ triệt tiêu liên tiếp:
$$2\sin\frac{\pi}{7}\cdot S = \sin\frac{2\pi}{7} - \left(\sin\frac{3\pi}{7} - \sin\frac{\pi}{7}\right) + \left(\sin\frac{4\pi}{7} - \sin\frac{2\pi}{7}\right) = \sin\frac{\pi}{7}$$
(vì $\sin\frac{4\pi}{7} = \sin\frac{3\pi}{7}$). Do đó $S = \frac{1}{2}$, suy ra $P = \frac{1}{4}\left(1 - \frac{1}{2}\right) = \frac{1}{8}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Tính chất, cực trị và đồ thị hàm số lượng giác" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đồ thị của $y = \sin x$ và $y = \cos x$ là những làn sóng lượn nhịp nhàng bị kẹp chặt giữa hai bức tường ngang $y = -1$ và $y = 1$. Từ hình ảnh làn sóng này, mọi tính chất đều đọc ra tự nhiên:

- **Tập xác định:** $\sin x$ và $\cos x$ luôn sống khỏe với mọi $x \in \mathbb{R}$. Riêng $\tan x = \frac{\sin x}{\cos x}$ hỏng ở nơi mẫu $\cos x = 0$ ($x = \frac{\pi}{2} + k\pi$), còn $\cot x = \frac{\cos x}{\sin x}$ hỏng ở nơi $\sin x = 0$ ($x = k\pi$).
- **Chu kỳ cơ sở:** Hàm $\sin x, \cos x$ lặp lại sau mỗi vòng $2\pi$, còn $\tan x, \cot x$ lặp lại sau mỗi nửa vòng $\pi$. Nếu bên trong góc bị nén nhanh gấp $|a|$ lần thành $\sin(ax + b)$, sóng lặp nhanh gấp $|a|$ lần nên chu kỳ co lại thành $T = \frac{2\pi}{|a|}$ (và $\frac{\pi}{|a|}$ cho $\tan, \cot$).
- **Giá trị lớn nhất và nhỏ nhất:** Mọi biểu thức chỉ phụ thuộc $\sin x$ hoặc $\cos x$ đều có thể đặt $t = \sin x \in [-1; 1]$ để đưa về tìm cực trị hàm quen thuộc trên đoạn $[-1; 1]$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm tập xác định và chu kỳ tuần hoàn cơ sở của hàm số $y = \tan\left(2x - \frac{\pi}{3}\right)$.

:::step-walkthrough
::step{number="1" title="Đặt điều kiện để mẫu cos khác 0"}
Hàm $\tan u$ xác định khi $u \neq \frac{\pi}{2} + k\pi$ ($k \in \mathbb{Z}$). Thay $u = 2x - \frac{\pi}{3}$:
$$2x - \frac{\pi}{3} \neq \frac{\pi}{2} + k\pi \iff 2x \neq \frac{5\pi}{6} + k\pi \iff x \neq \frac{5\pi}{12} + \frac{k\pi}{2}.$$
Vậy tập xác định là $D = \mathbb{R} \setminus \left\{\frac{5\pi}{12} + \frac{k\pi}{2} \;\middle|\; k \in \mathbb{Z}\right\}$.
::
::step{number="2" title="Tính chu kỳ cơ sở theo hệ số của x"}
Chu kỳ cơ sở của $\tan u$ là $\pi$. Vì hệ số trước $x$ là $a = 2$, chu kỳ cơ sở của hàm số đã cho là $T = \frac{\pi}{|2|} = \frac{\pi}{2}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \cos^2 x - 2\sin x + 3$.

:::step-walkthrough
::step{number="1" title="Đưa toàn bộ biểu thức về cùng một hàm sin x"}
Thay $\cos^2 x = 1 - \sin^2 x$ vào biểu thức:
$$y = (1 - \sin^2 x) - 2\sin x + 3 = -\sin^2 x - 2\sin x + 4.$$
::
::step{number="2" title="Đặt ẩn phụ t trên đoạn [-1; 1] rồi đánh giá tam thức bậc hai"}
Đặt $t = \sin x$, vì $-1 \le \sin x \le 1$ nên $t \in [-1; 1]$. Khi đó $y = -t^2 - 2t + 4 = -(t + 1)^2 + 5$.
Nhận thấy đỉnh parabol $t = -1$ nằm ngay trong đoạn $[-1; 1]$:
- Vì $(t + 1)^2 \ge 0$, nên $y \le 5$. Dấu bằng đạt khi $t = -1$ (tức $\sin x = -1$).
- Với $t \in [-1; 1]$, ta có $0 \le t + 1 \le 2 \implies (t + 1)^2 \le 4 \implies y \ge 5 - 4 = 1$. Dấu bằng đạt khi $t = 1$ (tức $\sin x = 1$).
Vậy $\max y = 5$ và $\min y = 1$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu hàm số chỉ xét trên khoảng (0; pi) thì min và max có đổi không?"}
Có! Khi $x \in (0; \pi)$ thì $t = \sin x \in (0; 1]$. Lúc đó hàm vẫn đạt $\min y = 1$ tại $t = 1$ ($x = \frac{\pi}{2}$), nhưng $t$ không chạm tới $0$ hay $-1$, nên hàm tiến sát $4$ khi $x \to 0^+$ hoặc $\pi^-$ mà không có giá trị lớn nhất!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = 3\sin x + 4\cos x + 2$ trên $\mathbb{R}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Gom tổng sin và cos về một hàm sin duy nhất"}
Nhận thấy $\sqrt{3^2 + 4^2} = 5$. Chia và nhân với $5$ ở phần biến:
$$3\sin x + 4\cos x = 5\left(\frac{3}{5}\sin x + \frac{4}{5}\cos x\right).$$
Vì $\left(\frac{3}{5}\right)^2 + \left(\frac{4}{5}\right)^2 = 1$, luôn tồn tại góc phụ $\alpha$ sao cho $\cos\alpha = \frac{3}{5}$ và $\sin\alpha = \frac{4}{5}$. Áp dụng công thức cộng:
$$y = 5\sin(x + \alpha) + 2.$$
Do $-1 \le \sin(x + \alpha) \le 1$ với mọi $x \in \mathbb{R}$, nên $-3 \le y \le 7$.
- $\max y = 7$ khi $\sin(x + \alpha) = 1$.
- $\min y = -3$ khi $\sin(x + \alpha) = -1$.
::
::method-tab{title="Góc nhìn 2: Dùng bất đẳng thức Bunhiacopxki"}
Áp dụng bất đẳng thức $(a u + b v)^2 \le (a^2 + b^2)(u^2 + v^2)$ cho hai cặp $(3; 4)$ và $(\sin x; \cos x)$:
$$(3\sin x + 4\cos x)^2 \le (3^2 + 4^2)(\sin^2 x + \cos^2 x) = 25 \cdot 1 = 25.$$
Suy ra $-5 \le 3\sin x + 4\cos x \le 5$. Cộng thêm $2$ vào các vế được $-3 \le y \le 7$.
Kiểm tra dấu bằng: xảy ra khi $\frac{\sin x}{3} = \frac{\cos x}{4}$, tức tồn tại $x$ sao cho $(\sin x; \cos x) = \left(\frac{3}{5}; \frac{4}{5}\right)$ (đạt $\max y = 7$) và $\left(-\frac{3}{5}; -\frac{4}{5}\right)$ (đạt $\min y = -3$).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Phương trình lượng giác cơ bản và quy về cơ bản" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vì sao phương trình $\sin x = \sin\alpha$ cho hai họ nghiệm là $\alpha + k2\pi$ và $\pi - \alpha + k2\pi$, trong khi $\cos x = \cos\alpha$ lại cho $\alpha + k2\pi$ và $-\alpha + k2\pi$? Hãy nhìn đường tròn đơn vị:

- $\sin x$ là **tung độ**. Kẻ đường thẳng nằm ngang $y = \sin\alpha$, nó cắt đường tròn tại hai điểm đối xứng nhau qua trục tung: một điểm góc $\alpha$ và điểm đối xứng bên kia có góc $\pi - \alpha$.
- $\cos x$ là **hoành độ**. Kẻ đường thẳng thẳng đứng $x = \cos\alpha$, nó cắt đường tròn tại hai điểm đối xứng nhau qua trục hoành: một điểm góc $\alpha$ và điểm đối xứng phía dưới có góc $-\alpha$.

Với các phương trình phức tạp hơn, mạch suy luận luôn đi theo hai câu hỏi: *"Đã đưa được về cùng một góc và cùng một tên hàm chưa?"* và *"Nếu cần đếm nghiệm trên đoạn $[a; b]$, cung $[a; b]$ quét qua mấy lần các điểm nghiệm trên đường tròn?"*.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giải phương trình $\sin\left(2x - \frac{\pi}{6}\right) = \frac{\sqrt{3}}{2}$.

:::step-walkthrough
::step{number="1" title="Đưa vế phải về giá trị sin của góc đặc biệt"}
Nhận biết $\frac{\sqrt{3}}{2} = \sin\frac{\pi}{3}$. Phương trình trở thành $\sin\left(2x - \frac{\pi}{6}\right) = \sin\frac{\pi}{3}$.
::
::step{number="2" title="Tách hai họ nghiệm và rút x cẩn thận"}
Phương trình tương đương với hai trường hợp ($k \in \mathbb{Z}$):
- Trường hợp 1: $2x - \frac{\pi}{6} = \frac{\pi}{3} + k2\pi \iff 2x = \frac{\pi}{2} + k2\pi \iff x = \frac{\pi}{4} + k\pi$.
- Trường hợp 2: $2x - \frac{\pi}{6} = \pi - \frac{\pi}{3} + k2\pi = \frac{2\pi}{3} + k2\pi \iff 2x = \frac{5\pi}{6} + k2\pi \iff x = \frac{5\pi}{12} + k\pi$.
(Nhớ chia cả đuôi $k2\pi$ cho $2$ để thành $k\pi$!).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Giải phương trình $\cos 2x + 3\sin x - 2 = 0$ và tính tổng tất cả các nghiệm thuộc đoạn $[0; 2\pi]$.

:::step-walkthrough
::step{number="1" title="Đưa về một góc và một hàm sin x"}
Thay $\cos 2x = 1 - 2\sin^2 x$ để toàn bộ phương trình chỉ còn $\sin x$:
$$(1 - 2\sin^2 x) + 3\sin x - 2 = 0 \iff 2\sin^2 x - 3\sin x + 1 = 0.$$
::
::step{number="2" title="Giải phương trình bậc hai theo sin x"}
Đặt $t = \sin x$ ($-1 \le t \le 1$), ta có $(2t - 1)(t - 1) = 0 \implies t = 1$ hoặc $t = \frac{1}{2}$ (cả hai đều thỏa mãn $[-1; 1]$).
- Với $\sin x = 1$: $x = \frac{\pi}{2} + k2\pi$.
- Với $\sin x = \frac{1}{2}$: $x = \frac{\pi}{6} + k2\pi$ hoặc $x = \frac{5\pi}{6} + k2\pi$ ($k \in \mathbb{Z}$).
::
::step{number="3" title="Lọc nghiệm trên đúng đoạn [0; 2 pi]"}
Vì $[0; 2\pi]$ là đúng một vòng tròn bắt đầu từ $0$, mỗi họ nghiệm cho đúng $1$ nghiệm ứng với $k = 0$:
$$x \in \left\{\frac{\pi}{6}; \frac{\pi}{2}; \frac{5\pi}{6}\right\}.$$
Tổng các nghiệm bằng $\frac{\pi}{6} + \frac{\pi}{2} + \frac{5\pi}{6} = \frac{3\pi}{2}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề đổi đoạn [0; 2pi] thành [0; 3pi] thì có thêm nghiệm nào?"}
Từ $2\pi$ đến $3\pi$ quét thêm nửa vòng tròn phía trên (nơi $\sin x \ge 0$), nên cả $3$ nghiệm ở vòng đầu đều lặp lại thêm $1$ lần ứng với $k = 1$: $\frac{13\pi}{6}$, $\frac{5\pi}{2}$, $\frac{17\pi}{6}$. Tổng cộng có $6$ nghiệm!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để phương trình
$$2\cos^2 x - (2m + 1)\cos x + m = 0$$
có đúng $3$ nghiệm phân biệt thuộc đoạn $\left[-\frac{\pi}{2}; \pi\right]$.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích nhân tử và bảng biến thiên"}
Nhận xét tổng hệ số với $\cos x = \frac{1}{2}$ bằng $2\cdot\frac{1}{4} - (2m+1)\cdot\frac{1}{2} + m = 0$, nên phương trình phân tích thành:
$$(2\cos x - 1)(\cos x - m) = 0 \iff \cos x = \frac{1}{2} \quad \text{hoặc} \quad \cos x = m.$$
Trên đoạn $\left[-\frac{\pi}{2}; \pi\right]$:
- Nhánh $\cos x = \frac{1}{2}$ có hai nghiệm cố định là $x_1 = -\frac{\pi}{3}$ và $x_2 = \frac{\pi}{3}$.
- Để cả phương trình có đúng $3$ nghiệm, nhánh $\cos x = m$ phải sinh ra đúng $1$ nghiệm mới (khác $\pm\frac{\pi}{3}$) thuộc $\left[-\frac{\pi}{2}; \pi\right]$.
Xét sự biến thiên của $t = \cos x$: trên $\left[-\frac{\pi}{2}; 0\right]$, $\cos x$ tăng từ $0$ lên $1$; trên $[0; \pi]$, $\cos x$ giảm từ $1$ xuống $-1$. Do đó đường ngang $y = m$ cắt đồ thị $\cos x$ tại đúng $1$ điểm khi $m = 1$ (cho nghiệm $x = 0$) hoặc $-1 \le m < 0$ (cho $1$ nghiệm thuộc $\left(\frac{\pi}{2}; \pi\right]$). Các giá trị này đều khác $\frac{1}{2}$ nên không bị trùng nghiệm.
Vậy $m \in [-1; 0) \cup \{1\}$.
::
::method-tab{title="Góc nhìn 2: Trượt đường thẳng trên đường tròn lượng giác"}
Biểu diễn cung $\left[-\frac{\pi}{2}; \pi\right]$ trực tiếp lên đường tròn đơn vị: xuất phát từ $B'(0; -1)$ ứng với $-\frac{\pi}{2}$, đi ngược kim đồng hồ qua $A(1; 0)$, qua $B(0; 1)$, dừng tại $A'(-1; 0)$ ứng với $\pi$. Cung này phủ qua ba góc phần tư IV, I và II (bỏ trống góc phần tư III).
Trượt đường thẳng đứng $x = m$ (vuông góc trục $\cos$) từ trái sang phải:
- Đường $x = \frac{1}{2}$ cắt cung tô đậm tại $2$ điểm (cố định $2$ nghiệm).
- Khi $-1 \le m < 0$: đường $x = m$ chỉ cắt cung tô đậm tại đúng $1$ điểm ở góc phần tư II (góc phần tư III bị bỏ trống). Nhận miền $[-1; 0)$.
- Khi $m = 0$: cắt tại cả hai đầu mút $B'$ và $B$ ($2$ nghiệm mới, tổng $4$ nghiệm, loại).
- Khi $0 < m < 1$: cắt tại $2$ điểm ở góc phần tư I và IV (loại; riêng $m = \frac{1}{2}$ trùng nghiệm nên chỉ còn $2$ nghiệm).
- Khi $m = 1$: tiếp xúc cung tô đậm tại đúng $1$ điểm $A(1; 0)$. Nhận thêm $m = 1$.
Kết luận nhanh gọn: $m \in [-1; 0) \cup \{1\}$.
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nhanh hai đầu mút m = 0 và m = 1 bằng Casio"}
- Bước 1: Nhấn `SHIFT` `MENU` `2` `2` để đưa máy tính về chế độ Radian (`R`).
- Bước 2: Mở `MENU` `8` (`Table`), nhập $f(x) = \cos(X)$, đặt `Start = -pi/2`, `End = pi`, `Step = pi/12`.
- Bước 3: Quan sát cột $f(x)$: giá trị $0$ xuất hiện hai lần (tại $-\frac{\pi}{2}$ và $\frac{\pi}{2}$, nên loại $m = 0$); giá trị $1$ chỉ xuất hiện đúng một lần tại $x = 0$ (nên nhận $m = 1$), còn các giá trị trong $[-1; 0)$ chỉ xuất hiện đúng một lần.
::

::::

::::problem-type-tab{title="Dạng 5: Mô hình hóa thực tiễn bằng hàm lượng giác" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi một đại lượng tự nhiên dao động tuần hoàn quanh mức cân bằng $B$ với biên độ $A$ và chu kỳ $T$, mô hình của nó luôn có dạng $h(t) = B + A\sin(\omega t + \varphi)$ (hoặc $\cos$), trong đó tần số góc $\omega = \frac{2\pi}{T}$ gắn chu kỳ thời gian thật $T$ với chu kỳ $2\pi$ của đường tròn lượng giác. Mọi câu hỏi thực tế về "lúc nào đạt độ cao $H$" hay "ở trên ngưỡng $H$ trong bao lâu" đều quy về giải phương trình hoặc bất phương trình lượng giác cơ bản trên miền thời gian $[0; T_0]$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Độ cao (mét) của một cabin vòng đu quay so với mặt đất theo thời gian $t$ (phút, $0 \le t \le 12$) là $h(t) = 28 + 25\sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right)$. Hỏi cabin đạt độ cao tối đa là bao nhiêu mét và ở những thời điểm nào trong vòng quay đầu tiên thì cabin đi ngang độ cao tâm vòng quay ($28\text{ m}$)?

:::step-walkthrough
::step{number="1" title="Tìm độ cao tối đa từ chặn trên của hàm sin"}
Vì $\sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right) \le 1$, độ cao tối đa là $h_{\max} = 28 + 25 \cdot 1 = 53\text{ (m)}$.
::
::step{number="2" title="Giải phương trình h(t) = 28 trong đoạn [0; 12]"}
Ta có $28 + 25\sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right) = 28 \iff \sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right) = 0$.
Suy ra $\frac{\pi}{6}t - \frac{\pi}{2} = k\pi \iff t = 3 + 6k$ ($k \in \mathbb{Z}$).
Với $t \in [0; 12]$, chọn $k = 0$ và $k = 1$ được $t = 3$ phút và $t = 9$ phút.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Vẫn với vòng đu quay $h(t) = 28 + 25\sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right)$ ở Ví dụ 1, người vận hành cần kích hoạt cảnh báo gió lớn khi cabin ở độ cao **lớn hơn $40{,}5\text{ m}$**. Hỏi trong một vòng quay đầu tiên ($t \in [0; 12]$ phút), hành khách ở trên ngưỡng $40{,}5\text{ m}$ trong tổng cộng bao nhiêu phút?

:::step-walkthrough
::step{number="1" title="Thiết lập bất phương trình lượng giác"}
Điều kiện $h(t) > 40{,}5$ tương đương:
$$28 + 25\sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right) > 40{,}5 \iff \sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right) > \frac{12{,}5}{25} = \frac{1}{2}.$$
::
::step{number="2" title="Chuyển miền thời gian t sang miền góc u"}
Đặt $u = \frac{\pi}{6}t - \frac{\pi}{2}$. Khi $t$ chạy từ $0$ đến $12$, góc $u$ chạy đúng một vòng tròn từ $-\frac{\pi}{2}$ đến $\frac{3\pi}{2}$.
Trên khoảng $\left[-\frac{\pi}{2}; \frac{3\pi}{2}\right]$, miền làm cho $\sin u > \frac{1}{2}$ nằm gọn ở nửa trên đường tròn từ $\frac{\pi}{6}$ đến $\frac{5\pi}{6}$:
$$\frac{\pi}{6} < \frac{\pi}{6}t - \frac{\pi}{2} < \frac{5\pi}{6} \iff \frac{2\pi}{3} < \frac{\pi}{6}t < \frac{4\pi}{3} \iff 4 < t < 8.$$
Vậy trong một vòng quay $12$ phút, cabin ở trên độ cao $40{,}5\text{ m}$ từ phút thứ $4$ đến phút thứ $8$, tức trong khoảng thời gian là $8 - 4 = 4$ phút.
::
:::

::spoiler{title="Mẹo nhẩm nhanh trên đường tròn lượng giác không cần giải bất phương trình"}
Góc $u$ có $\sin u > \frac{1}{2}$ chiếm cung từ $\frac{\pi}{6}$ đến $\frac{5\pi}{6}$, độ dài cung bằng $\frac{4\pi}{6} = \frac{2\pi}{3}$, tức đúng $\frac{1}{3}$ cả vòng tròn $2\pi$. Vì vậy thời gian chiếm đúng $\frac{1}{3}$ chu kỳ $12$ phút, ra ngay $4$ phút!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Mực nước biển tại một cảng dao động theo thủy triều với chiều cao (tính bằng mét) tại giờ thứ $t$ trong ngày ($0 \le t \le 24$) là $h(t) = 3 + 1{,}6\cos\left(\frac{\pi}{6}t - \frac{\pi}{3}\right)$. Một tàu hàng chỉ ra vào cảng an toàn khi mực nước đạt từ $3{,}8\text{ m}$ trở lên. Hỏi trong một ngày $24$ giờ, tàu có tổng cộng bao nhiêu giờ ra vào cảng an toàn?

:::method-compare
::method-tab{title="Góc nhìn 1: Giải bất phương trình trên [0; 24]"}
Điều kiện an toàn $h(t) \ge 3{,}8$ tương đương:
$$3 + 1{,}6\cos\left(\frac{\pi}{6}t - \frac{\pi}{3}\right) \ge 3{,}8 \iff \cos\left(\frac{\pi}{6}t - \frac{\pi}{3}\right) \ge 0{,}5 = \frac{1}{2}.$$
Trên đường tròn lượng giác, $\cos u \ge \frac{1}{2}$ ứng với $-\frac{\pi}{3} + k2\pi \le u \le \frac{\pi}{3} + k2\pi$ ($k \in \mathbb{Z}$).
Thay $u = \frac{\pi}{6}t - \frac{\pi}{3}$:
$$-\frac{\pi}{3} + k2\pi \le \frac{\pi}{6}t - \frac{\pi}{3} \le \frac{\pi}{3} + k2\pi \iff 12k \le t \le 4 + 12k.$$
Lấy giao với $[0; 24]$:
- $k = 0$: $0 \le t \le 4$ (khoảng thời gian dài $4$ giờ).
- $k = 1$: $12 \le t \le 16$ (khoảng thời gian dài $4$ giờ).
- $k = 2$: $24 \le t \le 28$, giao với $[0; 24]$ chỉ còn đúng một thời điểm $t = 24$ (độ dài $0$ giờ).
Tổng thời gian tàu ra vào an toàn trong ngày là $4 + 4 = 8$ giờ.
::
::method-tab{title="Góc nhìn 2: Phân tích chu kỳ và tỷ lệ cung đường tròn"}
Chu kỳ dao động của thủy triều là $T = \frac{2\pi}{\pi/6} = 12$ giờ, nên một ngày $24$ giờ gồm đúng $2$ chu kỳ trọn vẹn.
Trong mỗi chu kỳ trọn vẹn ($2\pi$ radian), bất phương trình $\cos u \ge \frac{1}{2}$ tương ứng với cung từ $-\frac{\pi}{3}$ đến $\frac{\pi}{3}$, có độ dài $\frac{2\pi}{3}$, chiếm đúng $\frac{2\pi/3}{2\pi} = \frac{1}{3}$ chu kỳ.
Do $24$ giờ bằng $2$ chu kỳ nguyên vẹn, tổng thời gian thỏa mãn không phụ thuộc pha ban đầu $\varphi$ mà luôn bằng:
$$2 \times \left(\frac{1}{3} \cdot 12\right) = 8\text{ (giờ)}.$$
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều bạn làm bài Chương 1 hiểu được hướng giải nhưng vẫn mất điểm đáng tiếc vì vài thói quen nhỏ. Em hãy giữ sẵn bốn bước tự kiểm tra dưới đây trước khi chốt đáp số.

::trap-alert{title="Vướng 1: Nhầm giữa 'chu kỳ' và 'chu kỳ cơ sở' ở hàm bậc chẵn"}
Nhiều bạn thấy $\sin x$ có chu kỳ $2\pi$ nên kết luận ngay $y = \sin^2 x$ cũng có chu kỳ cơ sở là $2\pi$. Thực chất $\sin^2 x = \frac{1 - \cos 2x}{2}$ lặp lại sau mỗi $\pi$ đơn vị, nên **chu kỳ cơ sở** (số dương $T$ nhỏ nhất) chỉ là $\pi$. Tuy nhiên, nếu một mệnh đề chỉ viết "$y = \sin^2 x$ tuần hoàn với chu kỳ $2\pi$" (không có chữ "nhỏ nhất" hay "cơ sở") thì về mặt định nghĩa $f(x + 2\pi) = f(x)$ vẫn đúng. Khi đọc đề, hãy gạch chân ngay xem câu hỏi có chữ "cơ sở" hoặc "nhỏ nhất" hay không, và luôn hạ bậc trước khi tính chu kỳ.
::

::trap-alert{title="Vướng 2: Quên điều kiện xác định khi rút gọn phương trình chứa phân thức"}
Khi gặp phương trình $\frac{\sin 2x}{\cos x} = 0$, nếu em giải vội $\sin 2x = 0 \iff x = \frac{k\pi}{2}$ rồi đếm trên $[0; 2\pi]$ sẽ ra $5$ nghiệm ($0, \frac{\pi}{2}, \pi, \frac{3\pi}{2}, 2\pi$). Nhưng điều kiện mẫu $\cos x \neq 0$ đã loại hai điểm $\frac{\pi}{2}$ và $\frac{3\pi}{2}$, chỉ còn đúng $3$ nghiệm! Tương tự, hàm $y = \tan x$ chỉ đồng biến trên **từng khoảng** $\left(-\frac{\pi}{2} + k\pi; \frac{\pi}{2} + k\pi\right)$ chứ không đồng biến trên toàn tập xác định (vì $\frac{\pi}{4} < \frac{3\pi}{4}$ nhưng $\tan\frac{\pi}{4} = 1 > \tan\frac{3\pi}{4} = -1$). Tự gỡ trong 3 giây: viết điều kiện xác định lên dòng đầu tiên và chấm dấu X lên đường tròn ở những góc bị cấm.
::

::trap-alert{title="Vướng 3: Lẫn lộn Độ và Radian trong cùng công thức hoặc trên Casio"}
Một biểu thức nghiệm như $x = 30^\circ + k2\pi$ là sai hoàn toàn vì trộn hai đơn vị khác nhau: $30^\circ$ là độ, còn $2\pi$ là radian. Nếu đề cho độ ($30^\circ$), đuôi chu kỳ phải là $k360^\circ$ (hoặc đổi hết $30^\circ = \frac{\pi}{6}$ rồi cộng $k2\pi$). Khi dùng Casio để kiểm tra giá trị lượng giác hay tính tổng nghiệm thập phân, hãy liếc nhìn mép trên màn hình máy tính xem đang hiện chữ `R` (Radian) hay `D` (Degree) trước khi bấm `=`.
::

::trap-alert{title="Vướng 4: Lấy nhầm dấu theo góc phần tư và nhầm ngoặc đầu mút [a; b]"}
Khi tính $\cos\alpha = \pm\sqrt{1 - \sin^2\alpha}$ với $\frac{\pi}{2} < \alpha < \pi$, đừng vội bỏ dấu trừ ở phía trước vì góc phần tư II có $\cos\alpha < 0$. Còn khi đếm số nghiệm của $\sin x = 0$ trên $[0; 2\pi]$, $(0; 2\pi]$ và $(0; 2\pi)$, kết quả lần lượt là $3$, $2$ và $1$ nghiệm. Cách tự kiểm tra nhanh nhất là thay trực tiếp hai giá trị đầu mút $a$ và $b$ vào phương trình xem có thỏa mãn không rồi đối chiếu ngoặc vuông hay ngoặc tròn.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này dành cho đội ngũ biên tập viên và kỹ sư Ahademy khi thiết kế học liệu, tương tác và kiểm thử hiển thị cho Chương 1 Toán 11:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (tiêu đề, bảng GFM, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`, `::casio-steps`), `StemMarkdownRenderer` (`\sin`, `\cos`, `\tan`, `\cot`, `\arcsin`, `\arccos`, `\arctan`, `\pi`, `^\circ`, `\frac`, `\sqrt`, `\mathbb{Z}`, `\begin{cases}...\end{cases}`), và `math-2d` (vẽ đồ thị cơ bản có pan/zoom).
- **Giới hạn hiện tại trong mã nguồn:**
  - `computeCartesianAxisTicks` trong `math-2d` chỉ chia lưới thập phân `1, 2, 5`, chưa hỗ trợ chia trục hoành theo bội số $\pi$ như $-\pi, -\frac{\pi}{2}, \frac{\pi}{2}, \pi, 2\pi$.
  - `tokenizeMathExpression` trong `StemMarkdownRenderer.tsx` chưa hỗ trợ `cot`; `math-2d` chưa vẽ tiệm cận đứng nét đứt cho $\tan x, \cot x$.
  - `stem-math-tokens.ts` thiếu `arccot` trong `STEM_UPRIGHT_FUNCTIONS`, thiếu ngoặc vuông trái "hoặc" (`\begin{orcases}...\end{orcases}`), thiếu `\begin{aligned}`, `\varnothing`, `\emptyset`.
  - `ParameterSandboxManipulative` mới hỗ trợ hàm tuyến tính $y = kx$, chưa mô phỏng được sóng $y = A\sin(\omega x + \varphi) + B$.
- **Khối mới đề xuất (`trig-unit-circle`, nâng cấp `math-2d` với trục $\pi$/tiệm cận/thanh trượt sóng, và `::casio-steps`):**

````markdown
```trig-unit-circle
{
  "arcs": [
    { "fromRad": "-pi/2", "toRad": "pi", "label": "[-pi/2; pi]", "highlight": true }
  ],
  "referenceLines": [
    { "axis": "cos", "value": 0.5, "labelLatex": "\\cos x = \\frac{1}{2}" },
    { "axis": "cos", "value": -0.4, "labelLatex": "\\cos x = m", "interactiveParam": "m" }
  ],
  "points": [
    { "angleRad": "pi/3", "status": "accepted", "labelLatex": "\\frac{\\pi}{3}" },
    { "angleRad": "-pi/3", "status": "accepted", "labelLatex": "-\\frac{\\pi}{3}" },
    { "angleRad": "pi/2", "status": "excluded", "labelLatex": "\\frac{\\pi}{2}" }
  ],
  "showAxes": ["sin", "cos"]
}
```
````

````markdown
```math-2d
{
  "xDomain": [-6.2832, 6.2832],
  "yDomain": [-3, 3],
  "xTickMode": "pi_fraction",
  "xTickStepPi": 0.5,
  "params": [
    { "name": "A", "min": 0.5, "max": 2.5, "step": 0.5, "initial": 1 },
    { "name": "w", "min": 0.5, "max": 3, "step": 0.5, "initial": 1 },
    { "name": "phi", "min": -3.1416, "max": 3.1416, "step": 0.7854, "initial": 0 }
  ],
  "functions": [
    { "id": "wave", "expression": "A*sin(w*x + phi)", "labelLatex": "y = A\\sin(\\omega x + \\varphi)" }
  ],
  "asymptotes": [
    { "axis": "x", "positions": [-1.5708, 1.5708], "style": "dashed" }
  ],
  "vectors": []
}
```
````

```markdown
::casio-steps{model="fx-580VN X" angleUnit="RAD"}
- Bước 1: Nhấn `SHIFT` `MENU` `2` `2` để bật chế độ Radian (hiển thị chữ `R` trên màn hình).
- Bước 2: Nhấn `MENU` `8` (Table), nhập `f(x) = cos(X)`.
- Bước 3: Đặt `Start = -pi/2`, `End = pi`, `Step = pi/12` rồi đối chiếu cột `f(x)`.
::
```

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Tỷ trọng và độ khó | Liên kết chương sau |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I (NB/TH về nghiệm phương trình cơ bản, tập giá trị, chu kỳ); xuất hiện trong bài toán thực tế Phần II hoặc Phần III (vòng đu quay, thủy triều, sóng điều hòa) | 4% đến 6% trực tiếp | Đạo hàm và nguyên hàm lượng giác Toán 12 |
| ĐGNL HSA | Điền đáp án số nghiệm trên đoạn $[a; b]$, tính tổng nghiệm, và câu hỏi đồ thị sóng $y = A\sin(\omega x + \varphi) + B$ | 8% đến 10% (TH đến VD) | Giải tích và bài toán dao động |
| ĐGNL V-ACT | Biến đổi công thức lượng giác, tính giá trị biểu thức, và bài toán thực tiễn chu kỳ theo tháng hoặc giờ | 6% đến 8% (NB đến VD) | Đọc hiểu đồ thị chu kỳ |
| ĐGTD TSA | Kéo thả hoặc Đúng/Sai kiểm tra chu kỳ hàm hợp, ghép đồ thị hàm lượng giác, và mô hình hóa dao động điện cơ | 8% đến 10% (TH đến VDC) | Bài toán cực trị và mô hình kỹ thuật |

- **Khung sinh đề tương tự:**
  - Biến thể tham số an toàn: giữ cấu trúc $a\cos^2 x + b\cos x + c = 0$, đổi tên hàm ($\cos x \leftrightarrow \sin x$), đổi miền đếm nghiệm ($[-\frac{\pi}{2}; \pi] \leftrightarrow [0; \frac{3\pi}{2}]$ hoặc $[-\pi; \frac{\pi}{2}]$) và đổi ngưỡng tham số.
  - Chuỗi `checkpointSteps`: (1) Kiểm tra ĐKXĐ nếu có $\tan, \cot$ hoặc mẫu số; (2) Chọn công thức đưa về cùng một góc và một tên hàm; (3) Chọn số điểm biểu diễn nghiệm đúng trên đường tròn trước khi kết luận tổng nghiệm.
  - Chuỗi `whatIfTwist`: đổi đầu mút đóng thành mở, đổi đơn vị radian sang độ, hoặc nhân đôi tần số góc $x \to 2x$ để học sinh dự đoán chu kỳ và số nghiệm mới.

### Điểm mù kỹ thuật cần lưu ý

1. **Đứt gãy giữa lượng giác Toán 11 và Dao động điều hòa Vật lí 11:** GDPT 2018 dạy Dao động điều hòa $x = A\cos(\omega t + \varphi)$ ngay Chương I Vật lí 11, song song với Chương I Toán 11. Ahademy cần gắn thẻ liên kết chéo trực tiếp giữa `math-11-ch01` và `physics-11-ch01` (vòng tròn Fresnel chính là đường tròn lượng giác).
2. **Ngộ nhận tuyến tính hóa $\sin(a + b) = \sin a + \sin b$ và $\sin 2x = 2\sin x$:** Cần phản ví dụ số cụ thể ($\sin(30^\circ + 60^\circ) = 1 \neq \frac{1}{2} + \frac{\sqrt{3}}{2}$) ngay trong bài học công thức cộng.
3. **Hiển thị di động 360px đến 390px:** `math-2d` hiện cố định `viewBox="0 0 360 240"` nên trục $-\frac{3\pi}{2}, -\frac{\pi}{2}, \frac{\pi}{2}, \frac{3\pi}{2}$ dễ đè nhãn; các phương án trắc nghiệm chứa họ nghiệm dài dễ tràn ngang nếu không xuống dòng gọn.
4. **Render nhãn và chấm điểm `ShortResponseQuestion`:** `StemMarkdownRenderer.tsx` đang in thô `fn.labelLatex` vào `<span>` và `vec.labelLatex` vào `<text>` thay vì render LaTeX. Với câu trả lời ngắn có nghiệm chứa $\pi$, bắt buộc quy đổi câu hỏi sang dạng "tổng nghiệm có dạng $\frac{a\pi}{b}$ với $\frac{a}{b}$ tối giản, tính $a + b$" hoặc làm tròn thập phân (cho phép nhập cả `,` và `.`).
5. **Cầu nối lên Toán 12:** Nhấn mạnh kỹ năng giải bất phương trình lượng giác trực quan bằng đường tròn ($\sin x > \frac{1}{2}$ trên $[0; 2\pi]$) để học sinh không bị khựng khi xét dấu đạo hàm $f'(x) = 2\cos x - 1$ ở lớp 12.
