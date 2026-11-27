---
topicId: phys-11-ch1-oscillations
subject: physics
grade: 11
chapterNumber: 1
title: Dao động
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: high
estimatedStudyHours: 16
prerequisites:
  - phys-10-ch2-kinematics
  - phys-10-ch4-work-energy-power
  - phys-10-ch6-circular-motion-deformation
  - math-11-trigonometric-functions
unlocks:
  - phys-11-ch2-waves
  - phys-12-ch3-magnetic-field-induction
---

# Chương 1: Dao động

## 1. Bắt đầu nhẹ nhàng: Vì sao dao động điều hòa gần gũi hơn em nghĩ?

Khi mới bước vào Chương 1 Vật lí 11 và thấy hàng loạt ký hiệu như $\omega$, $\varphi$, phương trình hàm $\cos$ rồi đến vòng tròn lượng giác pha, việc em hơi ngợp ở vài buổi đầu là chuyện hết sức bình thường. Tin vui là ngay cả khi đầu học kì I Toán 11 em chưa học đến đạo hàm hàm lượng giác, em vẫn có thể hiểu trọn vẹn chương này bằng một hình ảnh đời thường cực kì trực quan.

Hãy tưởng tượng một chiếc đĩa tròn quay đều, trên mép đĩa gắn một chiếc chốt nhỏ, và ta rọi một ngọn đèn chiếu ngang để cái bóng của chiếc chốt in lên bức tường phẳng. Khi chiếc chốt quay tròn đều trên đĩa, cái bóng trên tường chỉ chạy qua chạy lại quanh điểm giữa:

- **Ở chính giữa (vị trí cân bằng):** cái bóng lao qua nhanh nhất nên tốc độ đạt cực đại, nhưng lúc này lực kéo quay lại đang tạm nghỉ nên gia tốc bằng $0$.
- **Ở hai đầu mút (hai biên):** cái bóng dừng lại trong tích tắc để đổi chiều quay đầu nên vận tốc bằng $0$, nhưng lực kéo quay lại đang căng hết cỡ nên độ lớn gia tốc đạt cực đại.
- **Độ lớn góc quay trên đĩa chính là pha dao động $(\omega t + \varphi)$:** Thay vì phải nhớ hàng tá công thức thời gian rời rạc, em chỉ cần nhìn chiếc chốt đang quay ở góc nào trên vòng tròn, chiếu thẳng xuống trục ngang là thấy ngay li độ $x$ và chiều chuyển động của vật.

Chính trực giác từ "cái bóng của chuyển động tròn đều" này là chìa khóa mở khóa cả Chương 2 Sóng ở lớp 11 và Dòng điện xoay chiều ở lớp 12. Trong đời sống, nguyên lí dao động tắt dần tới hạn giúp giảm xóc ô tô không bị nhún nhảy kéo dài sau khi qua gờ giảm tốc, còn hiện tượng cộng hưởng vừa tạo nên âm vang cho đàn guitar, vừa là điều kỹ sư cầu đường phải tính kỹ để cầu không rung lắc nguy hiểm khi gió thổi nhịp đều.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều đưa Dao động xuống đầu lớp 11 và thống nhất hệ đơn vị SI: li độ $x$, biên độ $A$ tính bằng $\text{m}$ (hoặc $\text{cm}$, nhưng phải đổi sang $\text{m}$ khi tính cơ năng $W$ hay lực), $\omega$ ($\text{rad/s}$), $T$ ($\text{s}$), $f$ ($\text{Hz}$), pha ban đầu $\varphi$ thuộc $(-\pi; \pi]$, $k$ ($\text{N/m}$), năng lượng ($\text{J}$).

- **Kết nối tri thức (KNTT):** Triển khai 6 bài từ Dao động điều hòa, Mô tả dao động, Vận tốc và gia tốc, đến Động năng và thế năng, Dao động tắt dần, cưỡng bức và cộng hưởng. Con lắc lò xo và con lắc đơn được lồng vào bài năng lượng và bài tập ứng dụng.
- **Chân trời sáng tạo (CTST):** Gồm 4 bài lớn, đi trực diện từ đồ thị thực nghiệm $(x - t)$ rồi mới xây dựng phương trình hàm $\cos$.
- **Cánh diều (CD):** Gồm 4 bài, nhấn mạnh tính vuông pha giữa $x$ với $v$, ngược pha giữa $x$ với $a$, cùng đọc đồ thị năng lượng theo thời gian và theo li độ.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ dạng bài bên dưới, em hãy đọc phần **Hiểu gốc vấn đề** trước để nắm mạch suy luận tự nhiên, rồi đi qua ba ví dụ tăng dần độ khó. Làm chắc từ Ví dụ 1 lên Ví dụ 3, em sẽ thấy các câu hỏi tưởng như hóc búa thực chất chỉ là ghép nối vài ý tưởng rất gọn.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Đại cương dao động điều hòa và quan hệ x, v, a" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một dao động điều hòa được gói gọn trong phương trình chuẩn $x = A\cos(\omega t + \varphi)$ với $A > 0$ và $\omega > 0$. Nếu đề bài viết dưới dạng $\sin$ hoặc đặt dấu trừ phía trước, ta chỉ việc xoay pha thêm một góc tương ứng trên vòng tròn lượng giác để đưa về dạng chuẩn $\cos$ rồi mới đọc biên độ và pha ban đầu.

Tại sao lại có các hệ thức độc lập thời gian? Trên vòng tròn pha, vectơ vận tốc luôn đi trước vectơ li độ một góc vuông $\frac{\pi}{2}$ (vì qua vị trí cân bằng vận tốc mới lớn nhất, sớm hơn lúc ra tới biên đúng một phần tư chu kì), còn gia tốc $\vec{a} = -\omega^2 \vec{x}$ luôn hướng ngược lại về vị trí cân bằng (ngược pha $\pi$ với $x$). Bởi vì $\cos^2\alpha + \sin^2\alpha = 1$, hai đại lượng vuông pha $x$ và $v$ luôn ràng buộc với nhau qua phương trình đường elip:
$$\left(\frac{x}{A}\right)^2 + \left(\frac{v}{\omega A}\right)^2 = 1 \Leftrightarrow A^2 = x^2 + \frac{v^2}{\omega^2}.$$
Công thức này cho phép em tính ngay tốc độ hoặc biên độ ở bất kì thời điểm nào mà không cần biết thời gian $t$ bằng bao nhiêu.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một chất điểm dao động điều hòa theo phương trình $x = -6\sin\left(4\pi t + \frac{\pi}{6}\right)\text{ cm}$ ($t$ tính bằng giây). Hãy đưa phương trình về dạng chuẩn $\cos$, xác định biên độ $A$, chu kì $T$, tần số $f$, và trạng thái của vật tại thời điểm $t = 0$.

**Cùng nghĩ trước khi làm.** Biên độ luôn là số dương, nên việc đầu tiên là khử dấu trừ và đổi $\sin$ sang $\cos$ bằng cung liên kết lượng giác.

:::step-walkthrough
::step{number="1" title="Đưa phương trình về dạng chuẩn cosin dương"}
Áp dụng công thức lượng giác $-\sin\alpha = \cos\left(\alpha + \frac{\pi}{2}\right)$:
$$x = 6\cos\left(4\pi t + \frac{\pi}{6} + \frac{\pi}{2}\right) = 6\cos\left(4\pi t + \frac{2\pi}{3}\right)\text{ cm}.$$
Từ đây đọc ngay $A = 6\text{ cm}$, $\omega = 4\pi\text{ rad/s}$ và pha ban đầu $\varphi = \frac{2\pi}{3}\text{ rad}$.
::
::step{number="2" title="Tính chu kì, tần số và trạng thái lúc đầu"}
Chu kì $T = \frac{2\pi}{\omega} = \frac{2\pi}{4\pi} = 0{,}5\text{ s}$, tần số $f = \frac{1}{T} = 2\text{ Hz}$.
Tại $t = 0$: li độ $x(0) = 6\cos\left(\frac{2\pi}{3}\right) = -3\text{ cm}$. Vận tốc $v(0) = -\omega A\sin\left(\frac{2\pi}{3}\right) = -24\pi \cdot \frac{\sqrt{3}}{2} = -12\pi\sqrt{3}\text{ cm/s} < 0$, tức vật đang đi theo chiều âm về phía biên âm.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một vật dao động điều hòa. Khi vật có li độ $x_1 = 3\text{ cm}$ thì vận tốc có độ lớn $v_1 = 40\text{ cm/s}$; khi vật có li độ $x_2 = 4\text{ cm}$ thì tốc độ là $v_2 = 30\text{ cm/s}$. Hãy tính tần số góc $\omega$, biên độ $A$ và gia tốc cực đại $a_{\max}$ của vật.

:::step-walkthrough
::step{number="1" title="Khử biên độ từ hai thời điểm bằng hệ thức độc lập"}
Vì $A^2 = x_1^2 + \frac{v_1^2}{\omega^2} = x_2^2 + \frac{v_2^2}{\omega^2}$, ta chuyển vế để tách riêng $\omega^2$:
$$\omega^2 = \frac{v_1^2 - v_2^2}{x_2^2 - x_1^2} = \frac{40^2 - 30^2}{4^2 - 3^2} = \frac{1600 - 900}{16 - 9} = \frac{700}{7} = 100 \Rightarrow \omega = 10\text{ rad/s}.$$
::
::step{number="2" title="Tính biên độ và gia tốc cực đại"}
Thay $\omega = 10\text{ rad/s}$ trở lại hệ thức độc lập:
$$A = \sqrt{x_1^2 + \frac{v_1^2}{\omega^2}} = \sqrt{3^2 + \frac{40^2}{10^2}} = \sqrt{9 + 16} = 5\text{ cm}.$$
Gia tốc cực đại là $a_{\max} = \omega^2 A = 100 \cdot 5 = 500\text{ cm/s}^2 = 5\text{ m/s}^2$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Độ lớn gia tốc tại x = 3 cm bằng bao nhiêu?"}
Không cần tính thời gian $t$, dùng thẳng định nghĩa $a = -\omega^2 x$. Tại $x_1 = 3\text{ cm}$, độ lớn gia tốc là $|a_1| = 100 \cdot 3 = 300\text{ cm/s}^2 = 3\text{ m/s}^2$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Hai chất điểm dao động điều hòa trên hai đường thẳng song song sát nhau (cùng gốc tọa độ $O$) có phương trình lần lượt là $x_1 = 6\cos\left(2\pi t - \frac{\pi}{6}\right)\text{ cm}$ và $x_2 = 6\sqrt{3}\cos\left(2\pi t + \frac{\pi}{3}\right)\text{ cm}$. Hãy tìm khoảng cách cực đại giữa hai chất điểm theo phương dao động và thời điểm đầu tiên sau $t = 0$ chúng có cùng li độ.

:::method-compare
::method-tab{title="Góc nhìn 1: Biến đổi lượng giác trực tiếp"}
Nhận xét độ lệch pha giữa hai dao động là $\Delta\varphi = \frac{\pi}{3} - \left(-\frac{\pi}{6}\right) = \frac{\pi}{2}$ (hai dao động vuông pha).
Đặt $\alpha = 2\pi t - \frac{\pi}{6}$, khi đó $x_1 = 6\cos\alpha$ và $x_2 = 6\sqrt{3}\cos\left(\alpha + \frac{\pi}{2}\right) = -6\sqrt{3}\sin\alpha$.
Độ lệch li độ theo phương dao động là:
$$x_2 - x_1 = -6\cos\alpha - 6\sqrt{3}\sin\alpha = 12\left(-\frac{1}{2}\cos\alpha - \frac{\sqrt{3}}{2}\sin\alpha\right) = 12\cos\left(\alpha + \frac{2\pi}{3}\right).$$
Thay $\alpha = 2\pi t - \frac{\pi}{6}$ vào, ta được:
$$x_2 - x_1 = 12\cos\left(2\pi t + \frac{\pi}{2}\right) = -12\sin(2\pi t)\text{ cm}.$$
Vậy khoảng cách cực đại giữa hai chất điểm là $d_{\max} = |x_2 - x_1|_{\max} = 12\text{ cm}$.
Hai chất điểm có cùng li độ khi $x_2 - x_1 = 0 \Leftrightarrow \sin(2\pi t) = 0 \Leftrightarrow t = \frac{k}{2}\text{ s}$. Tại $t = 0$ chúng đang gặp nhau ở $x = 3\sqrt{3}\text{ cm}$, nên lần đầu tiên gặp lại sau $t = 0$ là $t = 0{,}5\text{ s}$.
::
::method-tab{title="Góc nhìn 2: Giản đồ vectơ quay trên mặt phẳng pha"}
Biểu diễn $x_1, x_2$ bằng hai vectơ quay có độ dài $A_1 = 6\text{ cm}$ (lệch góc $-\frac{\pi}{6}$) và $A_2 = 6\sqrt{3}\text{ cm}$ (lệch góc $+\frac{\pi}{3}$).
Vì hai vectơ hợp với nhau đúng góc $90^\circ$ và quay cùng tốc độ góc $\omega = 2\pi\text{ rad/s}$, vectơ hiệu $\vec{A}_d = \vec{A}_2 - \vec{A}_1$ là cạnh huyền của tam giác vuông tạo bởi hai cạnh góc vuông $A_1, A_2$:
$$d_{\max} = \sqrt{A_1^2 + A_2^2} = \sqrt{6^2 + (6\sqrt{3})^2} = \sqrt{36 + 108} = 12\text{ cm}.$$
Tại $t = 0$, hình chiếu của cả hai vectơ lên trục $Ox$ đều bằng $6\cos\left(-\frac{\pi}{6}\right) = 6\sqrt{3}\cos\left(\frac{\pi}{3}\right) = 3\sqrt{3}\text{ cm}$, nghĩa là vectơ $\vec{A}_d$ đang nằm thẳng đứng vuông góc với $Ox$. Vectơ $\vec{A}_d$ quay thêm đúng nửa vòng ($\pi\text{ rad}$) để lại vuông góc với $Ox$ một lần nữa, mất thời gian $\Delta t = \frac{T}{2} = 0{,}5\text{ s}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Thời gian, số lần qua vị trí và quãng đường" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vật dao động điều hòa đi qua vị trí cân bằng rất nhanh và chậm dần khi ra sát hai biên, nên không thể lấy quãng đường chia cho thời gian như chuyển động thẳng đều. Cách suy nghĩ tự nhiên nhất là trả bài toán về lại **chiếc chốt quay tròn đều trên vòng tròn lượng giác bán kính $A$**: trên vòng tròn, chiếc chốt quay với tốc độ góc $\omega$ hoàn toàn đều đặn!

Vì thế, muốn biết thời gian ngắn nhất đi từ $x_1$ đến $x_2$, em chỉ cần xác định điểm xuất phát và điểm đích trên đường tròn (nhớ quy ước: nửa trên ứng với $v < 0$ đi theo chiều âm, nửa dưới ứng với $v > 0$ đi theo chiều dương), đo góc quét $\Delta\varphi$ theo chiều ngược kim đồng hồ, rồi chia cho $\omega$:
$$\Delta t = \frac{\Delta\varphi}{\omega}.$$
Còn với bài toán quãng đường, cứ mỗi chu kì $T$ vật quay hết $1$ vòng nên luôn đi được đúng $4A$, và cứ mỗi nửa chu kì $\frac{T}{2}$ vật luôn đi được đúng $2A$ dù xuất phát ở đâu. Vì vậy với thời gian $\Delta t$ lớn, ta luôn tách bớt phần nguyên lần $\frac{T}{2}$ rồi chỉ cần chiếu phần thời gian lẻ còn dư lên vòng tròn pha.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một vật dao động điều hòa với biên độ $A = 10\text{ cm}$ và chu kì $T = 1{,}2\text{ s}$. Tính khoảng thời gian ngắn nhất để vật đi từ vị trí cân bằng $x = 0$ đến $x = 5\text{ cm}$, và từ $x = 5\text{ cm}$ ra đến biên dương $x = 10\text{ cm}$.

:::step-walkthrough
::step{number="1" title="Tính khoảng thời gian từ 0 đến 5 cm"}
Vì $5\text{ cm} = \frac{A}{2}$, góc pha của vật đi từ $\frac{\pi}{2}$ về $\frac{\pi}{3}$ (hoặc $-\frac{\pi}{2}$ lên $-\frac{\pi}{3}$), ứng với góc quét $\Delta\varphi_1 = \frac{\pi}{6}\text{ rad}$.
Thời gian tương ứng: $\Delta t_1 = \frac{\pi/6}{2\pi/T} = \frac{T}{12} = \frac{1{,}2}{12} = 0{,}1\text{ s}$.
::
::step{number="2" title="Tính khoảng thời gian từ 5 cm ra biên 10 cm"}
Từ $x = \frac{A}{2}$ ra đến biên dương $x = A$ (pha $0$), góc quét là $\Delta\varphi_2 = \frac{\pi}{3}\text{ rad}$.
Thời gian tương ứng: $\Delta t_2 = \frac{T}{6} = \frac{1{,}2}{6} = 0{,}2\text{ s}$.
Nhận xét: dù cùng đi một đoạn $5\text{ cm}$, nửa trong gần vị trí cân bằng đi nhanh gấp đôi nửa ngoài sát biên.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một vật dao động điều hòa với phương trình $x = 6\cos\left(2\pi t - \frac{\pi}{4}\right)\text{ cm}$. Tính thời điểm vật đi qua vị trí $x = -3\sqrt{2}\text{ cm}$ theo chiều dương lần thứ $2025$ kể từ lúc $t = 0$.

:::step-walkthrough
::step{number="1" title="Xác định điểm xuất phát và điểm đích trên vòng tròn pha"}
Chu kì dao động $T = \frac{2\pi}{2\pi} = 1\text{ s}$. Tại $t = 0$, pha ban đầu $\varphi_0 = -\frac{\pi}{4}$ nằm ở góc phần tư thứ IV.
Vị trí $x = -3\sqrt{2} = -\frac{A\sqrt{2}}{2}$ nhưng có kèm điều kiện **đi theo chiều dương ($v > 0$)** nên chỉ có duy nhất một điểm ở nửa dưới đường tròn, ứng với góc pha $-\frac{3\pi}{4}$ (hay viết dương liên tục theo chiều quay là $+\frac{5\pi}{4}$).
::
::step{number="2" title="Tìm thời điểm lần đầu tiên và suy ra lần thứ 2025"}
Quay ngược chiều kim đồng hồ từ $-\frac{\pi}{4}$ đến $+\frac{5\pi}{4}$, vectơ quay quét góc:
$$\Delta\varphi_1 = \frac{5\pi}{4} - \left(-\frac{\pi}{4}\right) = \frac{3\pi}{2}\text{ rad} \Rightarrow t_1 = \frac{3\pi/2}{2\pi} = 0{,}75\text{ s}.$$
Trong mỗi chu kì tiếp theo, vật qua đúng điểm này theo chiều dương thêm $1$ lần. Vậy từ lần 1 đến lần $2025$ cần thêm $2024$ chu kì:
$$t_{2025} = 0{,}75 + 2024 \cdot 1 = 2024{,}75\text{ s}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu bỏ chữ 'theo chiều dương' thì sao?"}
Khi chỉ hỏi qua vị trí $x = -3\sqrt{2}\text{ cm}$ (không kể chiều), mỗi chu kì vật đi qua tới $2$ lần (cả điểm $+\frac{3\pi}{4}$ ở nửa trên và $+\frac{5\pi}{4}$ ở nửa dưới). Lúc đó hãy tính số chu kì nguyên theo nhóm $2$ lần một chu kì rồi cộng phần dư cho $1$ lần cuối.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một chất điểm dao động điều hòa theo phương trình $x = 8\cos\left(2\pi t - \frac{\pi}{3}\right)\text{ cm}$. Hãy tìm:
1) Khoảng thời gian ngắn nhất từ lúc $t = 0$ đến khi chất điểm đi qua vị trí có tốc độ $v = 8\pi\sqrt{3}\text{ cm/s}$ lần thứ $3$ (không tính mốc $t = 0$).
2) Quãng đường vật đi được trong khoảng thời gian $\Delta t = \frac{7}{6}\text{ s}$ kể từ $t = 0$.

:::method-compare
::method-tab{title="Góc nhìn 1: Vòng tròn lượng giác pha"}
Từ phương trình có $T = 1\text{ s}$, $v_{\max} = \omega A = 16\pi\text{ cm/s}$.
1) Điều kiện tốc độ $|v| = 8\pi\sqrt{3} = \frac{\sqrt{3}}{2}v_{\max}$ tương ứng với $|x| = \frac{A}{2} = 4\text{ cm}$. Trên vòng tròn pha có $4$ điểm thỏa mãn là $\pm\frac{\pi}{3}$ và $\pm\frac{2\pi}{3}$.
Tại $t = 0$, vật đứng ở pha $-\frac{\pi}{3}$. Quay ngược chiều kim đồng hồ qua các điểm sau $t = 0$:
- Lần 1 gặp tại $+\frac{\pi}{3}$ (góc quét $\frac{2\pi}{3}$).
- Lần 2 gặp tại $+\frac{2\pi}{3}$ (góc quét $\pi$).
- Lần 3 gặp tại $-\frac{2\pi}{3}$, tức $+\frac{4\pi}{3}$ (góc quét $\Delta\varphi = \frac{4\pi}{3} - \left(-\frac{\pi}{3}\right) = \frac{5\pi}{3}$).
Vậy thời điểm cần tìm là $t_3 = \frac{\Delta\varphi}{\omega} = \frac{5\pi/3}{2\pi} = \frac{5}{6}\text{ s}$.
2) Ta tách $\Delta t = \frac{7}{6}\text{ s} = 1T + \frac{T}{6}$. Trong $1T$ vật đi được $4A = 32\text{ cm}$. Trong $\frac{T}{6}$ tiếp theo, pha quay thêm góc $\frac{\pi}{3}$ từ $-\frac{\pi}{3}$ về $0$ (vật đi thẳng từ $x = 4\text{ cm}$ tới biên dương $x = 8\text{ cm}$), đi thêm $4\text{ cm}$. Tổng quãng đường $S = 32 + 4 = 36\text{ cm}$.
::
::method-tab{title="Góc nhìn 2: Giải phương trình lượng giác và trục thời gian"}
1) Giải điều kiện $\left|\sin\left(2\pi t - \frac{\pi}{3}\right)\right| = \frac{\sqrt{3}}{2} \Rightarrow 2\pi t - \frac{\pi}{3} = \pm\frac{\pi}{3} + k\pi$ ($k \in \mathbb{Z}$).
- Họ 1: $2\pi t = \frac{2\pi}{3} + k\pi \Rightarrow t = \frac{1}{3} + \frac{k}{2}$, cho các nghiệm dương $\frac{1}{3}; \frac{5}{6}; \frac{4}{3}\text{ s}$.
- Họ 2: $2\pi t = k\pi \Rightarrow t = \frac{k}{2}$, cho các nghiệm dương $\frac{1}{2}; 1; \frac{3}{2}\text{ s}$.
Xếp thứ tự tăng dần các nghiệm lớn hơn $0$: $\frac{1}{3} < \frac{1}{2} < \frac{5}{6}$, nên lần thứ $3$ đúng tại $t_3 = \frac{5}{6}\text{ s}$.
2) Trên trục thời gian, tại $t = 0$ vật ở $+\frac{A}{2} = 4\text{ cm}$ đi theo chiều dương. Khoảng thời gian đi từ $+\frac{A}{2}$ ra biên $+A$ đúng bằng $\frac{T}{6}$, nên sau $1T + \frac{T}{6}$ vật đứng đúng tại biên $+A = 8\text{ cm}$, đi được $4A + 4 = 36\text{ cm}$.
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm tra nhanh bằng chế độ TABLE (nhớ chuyển máy sang RAD)"}
Bấm `SHIFT MENU` $\to$ `2` (Angle Unit) $\to$ `2` (Radian). Vào `MENU 8`, nhập $f(X) = -16\pi\sin(2\pi X - \pi/3)$, chọn `Start = 0`, `End = 1`, `Step = 1/12` để dò giá trị $|f(X)| \approx 8\pi\sqrt{3} \approx 43{,}53$ xuất hiện tại $X = 0{,}333$; $X = 0{,}5$ và $X = 0{,}8333$ ($\frac{5}{6}\text{ s}$).
::

::::

::::problem-type-tab{title="Dạng 3: Đọc và khai thác đồ thị dao động điều hòa" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đồ thị không phải là một câu đố đánh lạc hướng, mà chính là "bức ảnh chụp nhịp tim" của dao động. Khi đứng trước bất kì đồ thị nào, em hãy đọc theo đúng bốn câu hỏi tự nhiên:
1. Trục hoành đang là thời gian $t$ hay li độ $x$? Trục tung đang là $x, v, a$ hay năng lượng $W_{\text{t}}, W_{\text{đ}}$?
2. Đường cong lặp lại hoàn chỉnh sau bao nhiêu ô? (Lưu ý cực quan trọng: đồ thị $x, v, a$ theo $t$ lặp lại sau chu kì $T$, còn đồ thị động năng và thế năng theo $t$ lặp lại nhanh gấp đôi, tức sau chu kì $T' = \frac{T}{2}$).
3. Giá trị biên (đỉnh và đáy) bằng bao nhiêu?
4. Tại $t = 0$, vật đứng ở mức nào và đường đồ thị đang đi lên (tăng) hay đi xuống (giảm)? Chỉ cần chấm đúng điểm đó lên vòng tròn pha, phương trình hiện ra ngay lập tức.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Đồ thị $(x - t)$ của một dao động điều hòa có đỉnh cao nhất là $+4\text{ cm}$ và đáy thấp nhất là $-4\text{ cm}$. Tại $t = 0$, vật đi qua li độ $x = +2\text{ cm}$ và đường đồ thị đang dốc lên; đến thời điểm $t = 0{,}2\text{ s}$ vật lên tới đỉnh $+4\text{ cm}$ lần đầu tiên. Viết phương trình dao động $x(t)$.

:::step-walkthrough
::step{number="1" title="Đọc biên độ và pha ban đầu tại t = 0"}
Từ đỉnh và đáy đọc ngay $A = 4\text{ cm}$.
Tại $t = 0$: $x(0) = +2\text{ cm} = \frac{A}{2}$ và đồ thị đang dốc lên (tức $v > 0$), nên điểm pha nằm ở nửa dưới đường tròn: $\varphi = -\frac{\pi}{3}\text{ rad}$.
::
::step{number="2" title="Tìm chu kì từ quãng đường pha tới đỉnh đầu tiên"}
Đỉnh $+4\text{ cm}$ ứng với pha $0$. Vật đi từ pha $-\frac{\pi}{3}$ đến $0$ quét đúng góc $\frac{\pi}{3}$, mất khoảng thời gian $\frac{T}{6} = 0{,}2\text{ s} \Rightarrow T = 1{,}2\text{ s}$.
Suy ra $\omega = \frac{2\pi}{1{,}2} = \frac{5\pi}{3}\text{ rad/s}$. Phương trình dao động là $x = 4\cos\left(\frac{5\pi}{3}t - \frac{\pi}{3}\right)\text{ cm}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Đồ thị biểu diễn sự phụ thuộc của gia tốc $a$ theo li độ $x$ của một chất điểm dao động điều hòa là một đoạn thẳng đi qua gốc tọa độ với hai đầu mút có tọa độ $(-5\text{ cm}; +20\text{ m/s}^2)$ và $(+5\text{ cm}; -20\text{ m/s}^2)$. Tìm biên độ $A$, tần số góc $\omega$ và tốc độ của vật khi đi qua li độ $x = 3\text{ cm}$.

:::step-walkthrough
::step{number="1" title="Đọc biên độ và tần số góc từ hai đầu mút đoạn thẳng"}
Li độ nằm trong đoạn $[-5\text{ cm}; +5\text{ cm}]$ nên biên độ $A = 5\text{ cm} = 0{,}05\text{ m}$.
Tại biên âm $x = -0{,}05\text{ m}$, gia tốc đạt cực đại $a_{\max} = +20\text{ m/s}^2$. Áp dụng $a = -\omega^2 x$:
$$\omega^2 = \frac{20}{0{,}05} = 400 \Rightarrow \omega = 20\text{ rad/s}.$$
::
::step{number="2" title="Tính tốc độ tại x = 3 cm"}
Dùng hệ thức độc lập giữa $x$ và $v$:
$$|v| = \omega\sqrt{A^2 - x^2} = 20\sqrt{5^2 - 3^2} = 20 \cdot 4 = 80\text{ cm/s} = 0{,}8\text{ m/s}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề cho đồ thị elip (v - x) thì đọc gì?"}
Hai đỉnh cắt trục hoành của hình elip cho ngay $\pm A$, hai đỉnh cắt trục tung cho $\pm v_{\max} = \pm \omega A$. Chỉ cần lấy $\frac{v_{\max}}{A}$ là ra ngay $\omega$ trong ba giây.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (theo cấu trúc Đúng/Sai THPT mới).** Một vật nhỏ khối lượng $m = 200\text{ g}$ dao động điều hòa. Theo đồ thị thế năng $W_{\text{t}}(t)$, thế năng cực đại bằng $40\text{ mJ}$; tại $t = 0$ thế năng bằng $20\text{ mJ}$ và đang tăng; thời điểm đầu tiên thế năng bằng $0$ là $t = 0{,}15\text{ s}$. Lấy $\pi^2 \approx 10$. Xét tính đúng sai của bốn nhận định sau:
- a) Chu kì biến thiên của thế năng là $0{,}2\text{ s}$.
- b) Tần số góc dao động của vật là $5\pi\text{ rad/s}$.
- c) Biên độ dao động của vật bằng $4\text{ cm}$.
- d) Tốc độ cực đại của vật là $20\pi\text{ cm/s}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Theo dõi trực tiếp trên vòng tròn thế năng (chu kì T')"}
Thế năng $W_{\text{t}} = \frac{W}{2} + \frac{W}{2}\cos(2\omega t + 2\varphi)$ biến thiên điều hòa quanh mức trung bình $\frac{W}{2} = 20\text{ mJ}$ với tần số góc $\omega' = 2\omega$ và chu kì $T' = \frac{T}{2}$.
Tại $t = 0$, $W_{\text{t}} = 20\text{ mJ}$ (mức cân bằng của thế năng) và đang tăng về đỉnh $40\text{ mJ}$, tức pha của thế năng đang ở $-\frac{\pi}{2}$.
Từ $-\frac{\pi}{2}$ đi qua đỉnh ($0$) rồi xuống đáy $W_{\text{t}} = 0$ (pha $+\pi$), pha thế năng quét góc $\frac{3\pi}{2}$, tức mất $\frac{3}{4}T' = 0{,}15\text{ s} \Rightarrow T' = 0{,}2\text{ s}$! (Vậy ý **a) Đúng**).
Từ $T' = 0{,}2\text{ s}$ suy ra chu kì dao động của vật là $T = 2T' = 0{,}4\text{ s}$, nên $\omega = \frac{2\pi}{0{,}4} = 5\pi\text{ rad/s}$ (ý **b) Đúng**).
Từ $W = \frac{1}{2}m\omega^2 A^2 = 0{,}04\text{ J}$, với $m = 0{,}2\text{ kg}$ và $\omega^2 = 25\pi^2 \approx 250$:
$$A^2 = \frac{2 \cdot 0{,}04}{0{,}2 \cdot 250} = 0{,}0016 \Rightarrow A = 0{,}04\text{ m} = 4\text{ cm}.$$
(Ý **c) Đúng**).
Tốc độ cực đại $v_{\max} = \omega A = 5\pi \cdot 4 = 20\pi\text{ cm/s}$ (ý **d) Đúng**).
::
::method-tab{title="Góc nhìn 2: Quy đổi về chuyển động thực của vật trên quỹ đạo"}
Tại $t = 0$, $W_{\text{t}} = \frac{1}{2}W$ nghĩa là $|x| = \frac{A}{\sqrt{2}}$ (vật ở góc $\frac{\pi}{4}$ so với biên). Vì thế năng đang tăng, vật đang đi từ $\frac{A}{\sqrt{2}}$ ra biên (tốn $\frac{T}{8}$), chạm biên rồi quay đầu chạy về vị trí cân bằng $x = 0$ nơi $W_{\text{t}} = 0$ (tốn thêm $\frac{T}{4}$).
Tổng thời gian đến lúc $W_{\text{t}} = 0$ lần đầu là $\frac{T}{8} + \frac{T}{4} = \frac{3T}{8} = 0{,}15\text{ s} \Rightarrow T = 0{,}4\text{ s}$.
Từ $T = 0{,}4\text{ s}$ tìm ra ngay $T' = 0{,}2\text{ s}$, $\omega = 5\pi\text{ rad/s}$, $A = 4\text{ cm}$ và $v_{\max} = 20\pi\text{ cm/s}$. Cả bốn nhận định đều **Đúng**.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Năng lượng, con lắc lò xo và con lắc đơn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi dao động không ma sát, cơ năng $W = W_{\text{đ}} + W_{\text{t}} = \frac{1}{2}m\omega^2 A^2$ được bảo toàn hoàn toàn. Điểm hay nhất là động năng và thế năng tỉ lệ bậc hai với $v$ và $x$:
$$W_{\text{t}} = W\left(\frac{x}{A}\right)^2, \qquad W_{\text{đ}} = W\left(\frac{v}{v_{\max}}\right)^2.$$
Cho nên hễ biết tỉ số $W_{\text{đ}} = n W_{\text{t}}$, em chia cơ năng thành $n + 1$ phần bằng nhau, thế năng chiếm $1$ phần nên $|x| = \frac{A}{\sqrt{n+1}}$ ngay lập tức.

Với **con lắc lò xo treo thẳng đứng**, điều quan trọng nhất là tách bạch hai mốc: **vị trí tự nhiên** (nơi lò xo không dãn không nén, lực đàn hồi $F_{\text{đh}} = 0$) và **vị trí cân bằng** (nơi lò xo đã dãn sẵn một đoạn $\Delta l_0 = \frac{mg}{k}$ để đỡ lấy vật, tại đây lực kéo về $F_{\text{kv}} = -kx = 0$). Lực kéo về chỉ quan tâm độ lệch $x$ so với vị trí cân bằng, còn lực đàn hồi lại đo độ biến dạng tổng cộng tính từ chiều dài tự nhiên.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một con lắc lò xo nằm ngang có độ cứng $k = 100\text{ N/m}$, vật nặng $m = 400\text{ g}$ dao động điều hòa với biên độ $A = 5\text{ cm}$. Tính cơ năng của con lắc và tìm độ lớn li độ tại nơi động năng bằng $3$ lần thế năng.

:::step-walkthrough
::step{number="1" title="Đổi đơn vị sang SI và tính cơ năng"}
Đổi $A = 5\text{ cm} = 0{,}05\text{ m}$. Cơ năng dao động là:
$$W = \frac{1}{2}kA^2 = \frac{1}{2} \cdot 100 \cdot (0{,}05)^2 = 0{,}125\text{ J}.$$
::
::step{number="2" title="Tìm li độ khi động năng bằng 3 lần thế năng"}
Ta có $W = W_{\text{đ}} + W_{\text{t}} = 3W_{\text{t}} + W_{\text{t}} = 4W_{\text{t}}$.
Vì $W_{\text{t}} \propto x^2$ và $W \propto A^2$, suy ra $\frac{x^2}{A^2} = \frac{1}{4} \Rightarrow |x| = \frac{A}{2} = 2{,}5\text{ cm}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một con lắc đơn chiều dài $l = 1{,}0\text{ m}$, vật nặng $m = 100\text{ g}$ dao động nhỏ tại nơi có $g = \pi^2 \approx 10\text{ m/s}^2$ với biên độ góc $\alpha_0 = 6^\circ$. Tính chu kì $T$, biên độ cong $S_0$ và tốc độ cực đại của vật khi qua vị trí cân bằng.

:::step-walkthrough
::step{number="1" title="Tính chu kì và đổi biên độ góc sang radian"}
Chu kì con lắc đơn: $T = 2\pi\sqrt{\frac{l}{g}} = 2\pi\sqrt{\frac{1{,}0}{\pi^2}} = 2\text{ s}$, suy ra $\omega = \pi\text{ rad/s}$.
Đổi góc sang radian: $\alpha_0 = 6 \cdot \frac{\pi}{180} = \frac{\pi}{30}\text{ rad}$.
::
::step{number="2" title="Tính biên độ cong và tốc độ cực đại"}
Biên độ cong: $S_0 = l\alpha_0 = 1{,}0 \cdot \frac{\pi}{30} \approx 0{,}105\text{ m} = 10{,}5\text{ cm}$.
Tốc độ cực đại tại vị trí cân bằng: $v_{\max} = \omega S_0 = \pi \cdot \frac{\pi}{30} = \frac{\pi^2}{30} \approx \frac{10}{30} \approx 0{,}33\text{ m/s}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Chu kì con lắc đơn có phụ thuộc khối lượng m không?"}
Không. Trong công thức $T = 2\pi\sqrt{\frac{l}{g}}$, khối lượng $m$ bị triệt tiêu hoàn toàn vì trọng lực kéo vật về cũng tỉ lệ thuận với $m$. Nếu thay quả nặng $100\text{ g}$ bằng $500\text{ g}$ cùng chiều dài dây, chu kì vẫn là $2\text{ s}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Treo vật khối lượng $m = 500\text{ g}$ vào một lò xo nhẹ thẳng đứng độ cứng $k = 50\text{ N/m}$, lấy $g = 10\text{ m/s}^2$. Từ vị trí cân bằng, kéo vật thẳng đứng xuống dưới một đoạn $20\text{ cm}$ rồi thả nhẹ.
1) Tính lực đàn hồi cực đại và cực tiểu tác dụng lên vật trong quá trình dao động.
2) Tính thời gian lò xo bị nén trong một chu kì.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích trục tọa độ hướng xuống và vòng tròn pha"}
Độ dãn của lò xo tại vị trí cân bằng $O$:
$$\Delta l_0 = \frac{mg}{k} = \frac{0{,}5 \cdot 10}{50} = 0{,}10\text{ m} = 10\text{ cm}.$$
Kéo xuống $20\text{ cm}$ rồi thả nhẹ nên biên độ $A = 20\text{ cm} > \Delta l_0$.
1) Lực đàn hồi cực đại ở biên dưới (dãn nhiều nhất): $F_{\text{đh max}} = k(\Delta l_0 + A) = 50(0{,}10 + 0{,}20) = 15\text{ N}$.
Vì $A > \Delta l_0$, khi đi lên trên quá vị trí cân bằng một đoạn $10\text{ cm}$, vật đi qua vị trí lò xo không biến dạng nên $F_{\text{đh min}} = 0$.
2) Chọn chiều dương hướng xuống dưới. Chu kì $T = 2\pi\sqrt{\frac{m}{k}} = 2\pi\sqrt{\frac{0{,}5}{50}} = \frac{\pi}{5}\text{ s}$.
Lò xo bị nén khi vật nằm phía trên vị trí tự nhiên, tức $x < -\Delta l_0 = -10\text{ cm} = -\frac{A}{2}$. Trên vòng tròn pha, vùng $x \in [-A; -\frac{A}{2}]$ trải từ góc $\frac{2\pi}{3}$ đến $\frac{4\pi}{3}$, góc quét bằng $\frac{2\pi}{3}$, nên thời gian lò xo nén trong một chu kì là:
$$t_{\text{nén}} = \frac{2\pi/3}{2\pi}T = \frac{T}{3} = \frac{\pi}{15}\text{ s} \approx 0{,}209\text{ s}.$$
::
::method-tab{title="Góc nhìn 2: Dùng trục thời gian đối xứng quanh biên trên"}
Khi đã xác định được vị trí lò xo tự nhiên nằm tại $x = -\frac{A}{2}$ và biên trên tại $x = -A$:
- Vật đi từ $-\frac{A}{2}$ lên đến biên trên $-A$ mất $\frac{T}{6}$.
- Sau đó vật quay đầu từ $-A$ xuống lại $-\frac{A}{2}$ mất thêm $\frac{T}{6}$.
Tổng thời gian lò xo nén trong một chu kì là $\frac{T}{6} + \frac{T}{6} = \frac{T}{3} = \frac{\pi}{15}\text{ s} \approx 0{,}209\text{ s}$.
Chú ý nếu đề hỏi thời gian lò xo **giãn** trong một chu kì, chỉ việc lấy phần còn lại $T - \frac{T}{3} = \frac{2T}{3} = \frac{2\pi}{15}\text{ s}$.
::
:::

::::

::::problem-type-tab{title="Dạng 5: Dao động tắt dần, cưỡng bức và cộng hưởng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong thực tế luôn có lực cản và ma sát nên dao động tự do sẽ giảm dần biên độ theo thời gian (**dao động tắt dần**). Muốn duy trì dao động hoặc điều khiển hệ dao động mãi, ta phải tác dụng ngoại lực tuần hoàn $F = F_0\cos(2\pi f_{\text{nl}} t)$. Khi hệ đã chạy ổn định (**dao động cưỡng bức**), hệ bắt buộc phải rung theo nhịp của ngoại lực chứ không chạy theo nhịp riêng của nó nữa, tức $f_{\text{cưỡng bức}} = f_{\text{nl}}$. Biên độ chỉ vọt lên cực đại (**cộng hưởng**) khi nhịp đẩy của ngoại lực trùng khớp với nhịp riêng của hệ ($f_{\text{nl}} = f_0$).

Với bài toán tắt dần có ma sát khô không đổi (lực ma sát trượt $F_{\text{ms}} = \mu mg$), bản chất nằm ở định luật bảo toàn năng lượng: mỗi lần đi qua hết một nửa chu kì, vật mất một lượng thế năng đúng bằng công của lực ma sát, làm biên độ thụt lùi đi một khoảng đều đặn $\Delta A_{1/2} = \frac{2\mu mg}{k}$, và vị trí đạt tốc độ lớn nhất bị kéo lệch sang phía ma sát một đoạn $x_0 = \frac{\mu mg}{k}$ nơi lực đàn hồi vừa cân bằng lực ma sát.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một con lắc đơn có chiều dài $l = 0{,}64\text{ m}$ treo trong toa tàu hỏa tại nơi có $g = \pi^2 \approx 10\text{ m/s}^2$. Biết mỗi thanh ray dài $L = 12{,}8\text{ m}$ và cứ qua chỗ nối hai thanh ray, toa tàu lại nhận một xung kích thích. Hỏi tàu chạy với tốc độ bằng bao nhiêu thì con lắc dao động mạnh nhất?

:::step-walkthrough
::step{number="1" title="Tính chu kì riêng của con lắc"}
Chu kì riêng của con lắc là $T_0 = 2\pi\sqrt{\frac{l}{g}} = 2\pi\sqrt{\frac{0{,}64}{\pi^2}} = 1{,}6\text{ s}$.
::
::step{number="2" title="Áp dụng điều kiện cộng hưởng"}
Thời gian giữa hai lần liên tiếp tàu qua mối nối ray chính là chu kì ngoại lực cưỡng bức: $T_{\text{nl}} = \frac{L}{v}$.
Để dao động mạnh nhất (cộng hưởng), cần $T_{\text{nl}} = T_0 \Rightarrow v = \frac{L}{T_0} = \frac{12{,}8}{1{,}6} = 8\text{ m/s} = 28{,}8\text{ km/h}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một hệ dao động có tần số riêng $f_0 = 4\text{ Hz}$ chịu tác dụng lần lượt của hai ngoại lực cưỡng bức có cùng biên độ $F_0$ nhưng tần số khác nhau là $f_1 = 3{,}5\text{ Hz}$ và $f_2 = 5{,}0\text{ Hz}$. Khi dao động đã ổn định, tần số dao động của hệ trong hai trường hợp là bao nhiêu và trường hợp nào biên độ lớn hơn?

:::step-walkthrough
::step{number="1" title="Xác định tần số dao động ổn định"}
Khi đã ổn định, dao động cưỡng bức luôn lấy đúng tần số của ngoại lực cưỡng bức: trường hợp 1 hệ dao động với tần số $3{,}5\text{ Hz}$, trường hợp 2 hệ dao động với tần số $5{,}0\text{ Hz}$ (không phải $4\text{ Hz}$).
::
::step{number="2" title="So sánh biên độ bằng độ gần tần số riêng"}
Xét độ chênh lệch so với tần số riêng $f_0 = 4\text{ Hz}$:
$|f_1 - f_0| = |3{,}5 - 4| = 0{,}5\text{ Hz}$, còn $|f_2 - f_0| = |5{,}0 - 4| = 1{,}0\text{ Hz}$.
Vì $f_1$ gần $f_0$ hơn nên biên độ ở trường hợp 1 ($f_1 = 3{,}5\text{ Hz}$) lớn hơn biên độ ở trường hợp 2.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu tăng lực cản môi trường thì đỉnh cộng hưởng thay đổi thế nào?"}
Khi lực cản tăng, đỉnh đường cong cộng hưởng $A(f)$ hạ thấp xuống và tù rộng ra, nhưng đỉnh cộng hưởng vẫn nằm ngay sát vị trí $f_{\text{nl}} \approx f_0$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một con lắc lò xo nằm ngang gồm lò xo độ cứng $k = 100\text{ N/m}$ và vật nhỏ $m = 100\text{ g}$, hệ số ma sát trượt giữa vật và mặt sàn là $\mu = 0{,}1$, lấy $g = 10\text{ m/s}^2$. Kéo vật cho lò xo dãn $A = 10\text{ cm}$ rồi thả nhẹ.
1) Tính độ giảm biên độ sau nửa chu kì đầu tiên và tốc độ cực đại vật đạt được trong quá trình dao động.
2) Tính tổng quãng đường vật đi được từ lúc thả đến khi dừng hẳn.

:::method-compare
::method-tab{title="Góc nhìn 1: Theo dõi từng nửa chu kì và vị trí cân bằng tạm"}
Lực ma sát trượt $F_{\text{ms}} = \mu m g = 0{,}1 \cdot 0{,}1 \cdot 10 = 0{,}1\text{ N}$.
Độ lệch vị trí cân bằng tạm (nơi lực đàn hồi cân bằng với ma sát): $x_0 = \frac{F_{\text{ms}}}{k} = \frac{0{,}1}{100} = 0{,}001\text{ m} = 0{,}1\text{ cm}$.
1) Trong nửa chu kì đầu tiên, vật dao động quanh vị trí cân bằng tạm $x_0 = +0{,}1\text{ cm}$ với biên độ hiệu dụng $A_{\text{tạm}} = A - x_0 = 9{,}9\text{ cm}$. Vì vậy vật dừng tạm ở bên kia tại $x' = x_0 - 9{,}9 = -9{,}8\text{ cm}$. Độ giảm biên độ là $\Delta A_{1/2} = 10 - 9{,}8 = 2x_0 = 0{,}2\text{ cm}$.
Tốc độ cực đại đạt được ngay lần đầu tiên vật đi qua $x_0$:
$$v_{\max} = \omega(A - x_0) = \sqrt{\frac{100}{0{,}1}} \cdot 0{,}099 = 10\sqrt{10} \cdot 0{,}099 \approx 3{,}13\text{ m/s}.$$
2) Số nửa chu kì vật đi được cho đến khi dừng hẳn là $N = \frac{A}{2x_0} = \frac{10}{0{,}2} = 50$ nửa chu kì (chia hết vừa khít nên vật dừng đúng tại $x = 0$).
Tổng quãng đường bằng tổng dãy cấp số cộng $50$ nửa chu kì:
$$S = (10 + 9{,}8) + (9{,}8 + 9{,}6) + \dots + (0{,}2 + 0) = 50 \cdot 10 = 500\text{ cm} = 5\text{ m}.$$
::
::method-tab{title="Góc nhìn 2: Bảo toàn năng lượng toàn phần"}
Vì tỉ số $\frac{A}{2x_0} = 50$ là một số nguyên chẵn đúng, vật chắc chắn dừng lại ngay tại vị trí lò xo không biến dạng ($x = 0$), tức toàn bộ thế năng đàn hồi ban đầu chuyển hóa thành công của lực ma sát:
$$\frac{1}{2}kA^2 = F_{\text{ms}} \cdot S \Rightarrow S = \frac{kA^2}{2\mu mg} = \frac{100 \cdot (0{,}1)^2}{2 \cdot 0{,}1} = \frac{1}{0{,}2} = 5\text{ m}.$$
Lưu ý quan trọng: công thức bảo toàn năng lượng này cho kết quả chính xác tuyệt đối khi $A$ là bội nguyên của $2x_0$; nếu còn dư một đoạn nhỏ chưa hết nửa chu kì cuối, vẫn cần trừ lại thế năng dư tại điểm dừng thực tế.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều bạn mất điểm ở Chương 1 không phải vì quên công thức, mà vì một vài chỗ tráo đổi đơn vị hay ký hiệu tinh vi. Em chỉ cần rà nhanh bốn điểm dưới đây trước khi khoanh đáp án.

::trap-alert{title="Vướng 1: Quên đổi biên độ từ cm sang m khi tính cơ năng và lực"}
Biên độ trong bài dao động rất hay viết là $A = 5\text{ cm}$, nhưng công thức $W = \frac{1}{2}kA^2$ hay $F_{\text{kv max}} = kA$ đòi hỏi đơn vị chuẩn $\text{m}$ nếu muốn ra kết quả $\text{J}$ và $\text{N}$. Nếu quên đổi $5\text{ cm} = 0{,}05\text{ m}$ trước khi bình phương, đáp số cơ năng sẽ vọt lên sai lệch $10\,000$ lần! Trước khi bấm máy tính $W$ hoặc $F$, luôn thầm kiểm tra lại hai chữ: "đã ra mét chưa?".
::

::trap-alert{title="Vướng 2: Nhầm vận tốc (có dấu) với tốc độ (không âm), lực kéo về với lực đàn hồi"}
Câu hỏi "qua vị trí có vận tốc $v = -v_{\max}/2$" chỉ có $2$ điểm ở nửa trên vòng tròn, trong khi "qua vị trí có tốc độ $|v| = v_{\max}/2$" có tới $4$ điểm trên cả hai nửa đường tròn. Tương tự ở con lắc lò xo treo thẳng đứng: lực kéo về $F_{\text{kv}} = -kx$ luôn bằng $0$ tại vị trí cân bằng $O$, còn lực đàn hồi bằng $0$ tại vị trí lò xo không biến dạng cách $O$ một đoạn $\Delta l_0$ (nếu $A < \Delta l_0$ thì lò xo luôn giãn và lực đàn hồi nhỏ nhất là $k(\Delta l_0 - A) > 0$).
::

::trap-alert{title="Vướng 3: Nhầm chu kì của năng lượng và tần số dao động cưỡng bức"}
Động năng và thế năng không tuần hoàn theo chu kì $T$ mà biến thiên với chu kì $T' = \frac{T}{2}$ (tần số $f' = 2f$), nên khoảng thời gian ngắn nhất giữa hai lần liên tiếp $W_{\text{đ}} = W_{\text{t}}$ là $\frac{T}{4}$ chứ không phải $\frac{T}{2}$. Còn trong câu Đúng/Sai về dao động cưỡng bức ổn định, hệ luôn dao động với tần số của **ngoại lực cưỡng bức** $f_{\text{nl}}$, tuyệt đối không phải tần số riêng $f_0$ (chỉ khi cộng hưởng hai tần số mới trùng nhau).
::

::trap-alert{title="Vướng 4: Dùng nhầm chế độ DEG trên Casio và quên vật quay đầu ở biên"}
Bấm $\cos(2\pi \cdot 0{,}25 - \pi/3)$ khi màn hình máy tính đang hiện chữ `D` (độ) thay vì `R` (radian) là lỗi khiến toàn bộ kết quả sai hoàn toàn. Hãy tập phản xạ liếc lên mép trên màn hình máy tính thấy đúng chữ `R` trước khi bấm nút `=` bất kì phép tính pha nào. Đồng thời, khi tính quãng đường từ $t_1$ đến $t_2$, không bao giờ lấy $|x_2 - x_1|$ nếu vật đã chạy chạm biên rồi quay ngược lại.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp thông số kỹ thuật dành cho đội ngũ biên tập và kỹ sư Ahademy khi xây dựng bài học tương tác Chương 1:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM đối chiếu $x, v, a$, so sánh 3 loại dao động tắt dần/duy trì/cưỡng bức, các khối `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`, `::casio-steps`) và `StemMarkdownRenderer` (hỗ trợ `\omega`, `\varphi`, `\Delta\varphi`, `\pi`, `\sqrt{...}`, hệ thức độc lập). `math-2d` mới vẽ được đường sin tĩnh, chưa vẽ được vòng tròn pha đồng bộ.
- **Khối fence mới đề xuất `physics-phasor` (P0, dùng chung cho Dao động 11 và Điện xoay chiều 12):** Hiển thị đồng bộ vòng tròn pha bên trái và đồ thị $x(t)$ bên phải, tô cung góc quét $\Delta\varphi$ và chấm sáng điểm cắt với $x = x_0$.

````markdown
```physics-phasor
{
  "amplitude": 8,
  "unit": "cm",
  "omegaExpr": "2*pi",
  "phi0Rad": -1.0472,
  "showVelocityHalfLabels": true,
  "highlightX": [-4, 4],
  "sweepArc": { "fromRad": -1.0472, "toRad": 4.1888, "label": "\\Delta\\varphi = 5\\pi/3" },
  "syncWavePanel": { "tMax": 1.5, "showVelocityCurve": false }
}
```
````

- **Các khối đề xuất bổ sung (P1):** Khối fence `physics-motion-graph` vẽ đồ thị năng lượng $W_{\text{đ}}, W_{\text{t}}$ theo $t$ và $x$ kèm nhiều đường cộng hưởng $A(f)$ ứng với lực cản nhỏ/lớn; nâng cấp `ParameterSandboxManipulative` sang đa tham số phi tuyến để học sinh chỉnh $k, m, l, g$ thấy chu kì biến đổi theo căn bậc hai; hỗ trợ kiểm tra công thức cộng hai dao động trên Casio `MENU 2` ($A_1\angle\varphi_1 + A_2\angle\varphi_2$) ở thẻ mở rộng ĐGNL.

### Mẫu trình bày và liên kết đề thi

- **Cấu trúc trực quan cốt lõi:** Đặt sẵn bản đồ vòng tròn pha với 12 tia đặc biệt đánh dấu nửa trên ($v < 0$) và nửa dưới ($v > 0$); sơ đồ 3 vị trí mốc ($l_0$, $l_0 + \Delta l_0$, $l_0 + \Delta l_0 + x$) cho con lắc lò xo treo thẳng đứng; quy trình 4 bước đọc đồ thị $(x - t)$ có bước thay điểm mốc kiểm chứng ngược lại phương trình.

| Kỳ thi | Dạng bài trọng tâm | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 điểm) | Đọc đồ thị $(x - t)$ hoặc $W_{\text{t}}(t)$, câu Đúng/Sai năng lượng và dao động cưỡng bức, bài toán thời gian ngắn | NB đến VDC | Vòng tròn pha dùng lại trực tiếp cho suất điện động và dòng điện xoay chiều Vật lí 12 |
| ĐGNL HSA, V-ACT, TSA | Đọc độ lệch pha hai đường hình sin, đồ thị $W_{\text{đ}}(x)$ và $W_{\text{t}}(x)$, ứng dụng cộng hưởng và khoảng cách cực đại hai vật | TH đến VDC | Chương 2 Sóng cơ và Sóng điện từ lớp 11 |

- **Khung sinh đề 4 nhóm bài tập tương tự:**
  - **Nhóm A (NB, 4 câu):** Đọc $A, \omega, \varphi$ từ phương trình chuẩn, quan hệ pha $x, v, a$, chu kì biến thiên $W_{\text{đ}}, W_{\text{t}}$, đặc điểm tần số dao động cưỡng bức và cộng hưởng.
  - **Nhóm B (TH, 5 câu):** Viết phương trình từ đồ thị $(x - t)$ cơ bản, hệ thức độc lập, chu kì con lắc lò xo và con lắc đơn, tốc độ tàu qua mối ray gây cộng hưởng.
  - **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai):** Đồ thị hai dao động cùng tần số hoặc đồ thị $W_{\text{t}}(t)$ kèm 4 nhận định; bài thực hành đo $T$ con lắc đơn kiểm tra $T^2$ tỉ lệ $l$.
  - **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn):** Thời điểm qua vị trí $x_0$ lần thứ $n$, quãng đường $S$ trong $\Delta t$ lẻ, thời gian lò xo nén trong một chu kì hoặc tốc độ cực đại khi tắt dần ma sát khô.

### Điểm mù kỹ thuật cần lưu ý

1. **Tổng hợp hai dao động cùng phương cùng tần số:** GDPT 2018 bỏ bài riêng về tổng hợp dao động ở lõi nhưng đề ĐGNL và bài khoảng cách cực đại $d_{\max} = \sqrt{A_1^2 + A_2^2 - 2A_1 A_2 \cos\Delta\varphi}$ vẫn xuất hiện; cần gắn nhãn rõ là chuyên đề mở rộng.
2. **Độ lệch tiến độ Toán 11 và Vật lí 11:** Đầu kì I học sinh chưa học đạo hàm hàm lượng giác ở môn Toán, nên bài giảng bắt buộc đi từ hình chiếu chuyển động tròn đều trước khi liên hệ $v = x'$.
3. **Bố cục trên màn hình 375px:** Khối `physics-phasor` cần tự động chuyển từ xếp ngang sang xếp dọc (vòng tròn trên, đồ thị sóng dưới) trên di động mà vẫn giữ đường gióng đồng bộ.
4. **Con lắc lò xo treo thẳng đứng khi $A > \Delta l_0$:** Do SGK mới gộp vào bài năng lượng nên nhiều em thiếu bài tập về giai đoạn lò xo nén; cần giữ trọn ví dụ dạng này ở tab Dạng 4.
5. **Chế độ góc `RAD` trên máy tính cầm tay:** Mọi ví dụ tính $\cos, \sin$ theo $\pi$ phải nhắc rõ kiểm tra biểu tượng `R` trên máy tính.
