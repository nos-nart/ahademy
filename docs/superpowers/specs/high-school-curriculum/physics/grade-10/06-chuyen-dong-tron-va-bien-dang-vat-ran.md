---
topicId: phys-10-ch6-circular-motion-deformation
subject: physics
grade: 10
chapterNumber: 6
title: Chuyển động tròn đều và biến dạng của vật rắn
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: medium
estimatedStudyHours: 10
prerequisites:
  - phys-10-ch2-kinematics
  - phys-10-ch3-dynamics
  - phys-10-ch4-work-energy-power
unlocks:
  - phys-11-ch1-oscillations
  - phys-12-ch3-magnetic-field-induction
---

# Chương 6: Chuyển động tròn đều và biến dạng của vật rắn

## 1. Bắt đầu nhẹ nhàng: Đi vòng tròn với tốc độ không đổi nhưng vẫn có gia tốc!

Nghe có vẻ hơi nghịch lí đúng không? Em chạy xe máy vòng quanh bùng binh giữ kim đồng hồ đúng $30\text{ km/h}$ không nhích lên xuống chút nào, vậy mà Vật lí vẫn khẳng định xe đang có gia tốc khác không! Lí do rất giản dị: gia tốc đo sự thay đổi của **vectơ vận tốc** (cả độ lớn lẫn **hướng**). Dù tốc độ giữ nguyên, mũi tên vận tốc phải liên tục bẻ ngoặt hướng theo tiếp tuyến đường tròn. Gia tốc bẻ cong hướng đi đó luôn chĩa thẳng vào tâm đường tròn nên gọi là **gia tốc hướng tâm**.

Và phần thứ hai của chương là **biến dạng của vật rắn** cũng trực quan chẳng kém:

- **Lực hướng tâm không phải một lực mới sinh thêm.** Nó chỉ là tên gọi "vai trò" của một lực thật có sẵn (như ma sát giữ bánh xe không văng ra khỏi khúc cua, lực căng dây giữ viên bi quay vòng, hay lực hấp dẫn giữ vệ tinh quay quanh Trái Đất) đang làm nhiệm vụ kéo vật vòng vào tâm quỹ đạo.
- **Vật rắn như hàng tỷ lò xo siêu nhỏ nối các nguyên tử.** Khi em kéo hoặc nén một thanh thép hay lò xo trong giới hạn đàn hồi, các "lò xo nguyên tử" giãn ra hoặc nén lại đều đặn tạo lực kéo ngược về hình dáng ban đầu tỉ lệ thuận với độ biến dạng (định luật Hooke). Kéo quá giới hạn đó, các mối nối trượt vĩnh viễn khiến thanh bị méo luôn hoặc đứt gãy.

Các đơn vị chuẩn SI cần nhớ gồm radian ($\text{rad}$, với $2\pi\text{ rad} = 360^\circ$) cho độ dịch chuyển góc $\theta$; $\text{rad/s}$ cho tốc độ góc $\omega$; giây ($\text{s}$) cho chu kì $T$ và $\text{Hz}$ ($\text{vòng/s}$) cho tần số $f$ (chú ý quy đổi tốc độ quay kỹ thuật $n$ $\text{vòng/phút}$ hay $\text{rpm}$ thành $f = \frac{n}{60}\text{ Hz}$); $\text{m/s}^2$ cho $a_{\text{ht}}$; và $\text{N/m}$ cho độ cứng $k$ của lò xo.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy cùng hai mạch Chuyển động tròn đều và Biến dạng đàn hồi (định luật Hooke), chỉ khác số chương tách ghép ở cuối năm lớp 10:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách thành Chương VI Chuyển động tròn đều ($2$ bài: Động học chuyển động tròn đều, Lực hướng tâm và gia tốc hướng tâm) và Chương VII Biến dạng của vật rắn và áp suất chất lỏng ($3$ bài).
- **Chân trời sáng tạo (CTST):** Tách thành Chương 8 Chuyển động tròn đều ($2$ bài) và Chương 9 Biến dạng của vật rắn ($1$ bài lớn gộp biến dạng kéo nén và định luật Hooke; phần áp suất chất lỏng dạy ở Động lực học).
- **Cánh diều (CD):** Trình bày Chủ đề 5 Chuyển động tròn ($2$ bài) và Chủ đề 6 Biến dạng của vật rắn ($1$ bài có thực hành đo độ cứng $k$ của lò xo).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Cả chương này thực chất mở đường thẳng lên Dao động điều hòa lớp 11 (nơi vòng tròn lượng giác và con lắc lò xo là "ngôi sao" của đề thi). Hãy đi chắc qua 4 dạng bài dưới đây.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Động học chuyển động tròn đều (v, omega, T, f, a_ht)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đo góc bằng radian ($\theta = \frac{s}{r}$) là cách thông minh nhất để nối chuyển động quay với chuyển động thẳng: chỉ cần lấy độ dài cung tròn chia bán kính là ra góc $\theta$ (1 vòng tròn có chu vi $2\pi r$ nên đúng bằng $2\pi\text{ rad}$). Chia cả hai vế cho thời gian $t$, ta thấy ngay cầu nối vàng:
$$v = \omega r, \qquad \omega = \frac{2\pi}{T} = 2\pi f, \qquad a_{\text{ht}} = \frac{v^2}{r} = \omega^2 r.$$
Cùng nằm trên một bánh xe hoặc đĩa đang quay (hoặc Trái Đất tự quay), mọi điểm có cùng tốc độ góc $\omega$, nhưng điểm nào xa trục quay hơn ($r$ lớn hơn) thì chạy nhanh hơn ($v = \omega r$ lớn hơn).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một cánh quạt trần quay đều với tốc độ $300\text{ vòng/phút}$. Tính chu kì $T$, tần số $f$, tốc độ góc $\omega$, cùng tốc độ dài và gia tốc hướng tâm tại một điểm nằm ở đầu cánh quạt cách trục quay $r = 0{,}5\text{ m}$ (lấy $\pi \approx 3{,}14$).

:::step-walkthrough
::step{number="1" title="Đổi vòng/phút sang tần số Hz và chu kì, tốc độ góc"}
$$f = \frac{300}{60} = 5\text{ Hz}, \qquad T = \frac{1}{f} = 0{,}2\text{ s}.$$
Tốc độ góc: $\omega = 2\pi f = 2\pi \cdot 5 = 10\pi \approx 31{,}4\text{ rad/s}$.
::
::step{number="2" title="Tính tốc độ dài và gia tốc hướng tâm"}
- Tốc độ dài: $v = \omega r = 10\pi \cdot 0{,}5 = 5\pi \approx 15{,}7\text{ m/s}$.
- Gia tốc hướng tâm: $a_{\text{ht}} = \omega^2 r = (10\pi)^2 \cdot 0{,}5 = 50\pi^2 \approx 493\text{ m/s}^2$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Coi Trái Đất là hình cầu bán kính $R = 6400\text{ km}$ tự quay đều quanh trục Bắc Nam với chu kì $24\text{ giờ}$.
1. Tính tốc độ dài của một người đứng ở xích đạo và một người đứng ở vĩ độ $60^\circ$ Bắc.
2. Trên mặt đồng hồ kim, kim phút quay nhanh hơn kim giờ. Sau đúng $12\text{ giờ}$ trưa khi hai kim trùng nhau, hỏi sau bao lâu thì hai kim vuông góc với nhau lần đầu tiên?

:::step-walkthrough
::step{number="1" title="Xác định bán kính quỹ đạo tròn theo vĩ độ"}
Tốc độ góc của Trái Đất: $\omega = \frac{2\pi}{24 \cdot 3600} \approx 7{,}27 \cdot 10^{-5}\text{ rad/s}$.
- Tại xích đạo, bán kính quỹ đạo đúng bằng $R = 6{,}4 \cdot 10^6\text{ m}$: $v_{\text{xđ}} = \omega R \approx 465\text{ m/s}$.
- Tại vĩ độ $\varphi = 60^\circ$, điểm quay theo vòng tròn vĩ tuyến có bán kính $r = R\cos 60^\circ = 0{,}5R$, nên tốc độ dài chỉ bằng một nửa: $v_{60^\circ} \approx 232{,}5\text{ m/s}$.
::
::step{number="2" title="Tính thời điểm kim phút và kim giờ vuông góc lần đầu"}
Chu kì kim phút là $T_1 = 1\text{ giờ}$, chu kì kim giờ là $T_2 = 12\text{ giờ}$.
Lần đầu hai kim vuông góc ứng với kim phút vượt trước kim giờ đúng $\frac{1}{4}$ vòng tròn:
$$\frac{t}{T_1} - \frac{t}{T_2} = \frac{1}{4} \Rightarrow t\left(1 - \frac{1}{12}\right) = \frac{1}{4} \Rightarrow \frac{11}{12}t = \frac{1}{4} \Rightarrow t = \frac{3}{11}\text{ giờ} \approx 16\text{ phút } 22\text{ giây}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một vệ tinh viễn thông địa tĩnh chuyển động tròn đều trên mặt phẳng xích đạo Trái Đất sao cho người đứng trên mặt đất luôn thấy vệ tinh đứng yên trên bầu trời (chu kì quay của vệ tinh đúng bằng chu kì tự quay của Trái Đất $T = 24\text{ giờ}$). Biết vệ tinh bay ở bán kính quỹ đạo $r = 42\,200\text{ km}$ tính từ tâm Trái Đất. Tính tốc độ dài, gia tốc hướng tâm của vệ tinh (tức gia tốc rơi tự do tại quỹ đạo đó) và so sánh với gia tốc trọng trường $g_0 = 9{,}8\text{ m/s}^2$ trên mặt đất (lấy $\pi \approx 3{,}1416$).

:::method-compare
::method-tab{title="Góc nhìn 1: Tính trực tiếp từ T và r"}
Đổi $T = 24 \cdot 3600 = 86\,400\text{ s}$ và $r = 4{,}22 \cdot 10^7\text{ m}$.
Tốc độ góc của vệ tinh:
$$\omega = \frac{2\pi}{T} = \frac{2\pi}{86\,400} \approx 7{,}272 \cdot 10^{-5}\text{ rad/s}.$$
Tốc độ dài trên quỹ đạo:
$$v = \omega r \approx 7{,}272 \cdot 10^{-5} \cdot 4{,}22 \cdot 10^7 \approx 3069\text{ m/s} \approx 3{,}07\text{ km/s}.$$
Gia tốc hướng tâm:
$$a_{\text{ht}} = \omega^2 r \approx (7{,}272 \cdot 10^{-5})^2 \cdot 4{,}22 \cdot 10^7 \approx 0{,}223\text{ m/s}^2.$$
::
::method-tab{title="Góc nhìn 2: Kiểm chứng nhanh bằng tỉ số trọng lực theo khoảng cách"}
Bán kính Trái Đất là $R \approx 6400\text{ km}$, nên vệ tinh cách tâm Trái Đất khoảng $\frac{r}{R} = \frac{42\,200}{6400} \approx 6{,}59$ lần bán kính Trái Đất.
Vì gia tốc trọng trường giảm tỉ lệ nghịch với bình phương khoảng cách tới tâm Trái Đất:
$$g_h = \frac{g_0}{(r/R)^2} \approx \frac{9{,}8}{6{,}59^2} \approx 0{,}225\text{ m/s}^2.$$
Hai cách tính cho kết quả khớp sát nhau quanh $0{,}223\text{ m/s}^2$, chứng tỏ chính lực hấp dẫn của Trái Đất đóng vai trò lực hướng tâm giữ vệ tinh trên quỹ đạo!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Lực hướng tâm trong các bối cảnh cầu, cua và con lắc nón" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn không bao giờ nhầm khi giải bài toán lực hướng tâm, em làm đúng $2$ bước sau:
1. **Tìm chính xác tâm quỹ đạo tròn $O$ nằm ở đâu trong không gian:** Khi ô tô đi qua đỉnh cầu vồng, tâm cầu nằm thẳng đứng phía dưới mặt cầu. Nhưng khi ô tô ôm một khúc cua nghiêng hoặc quả cầu quay thành con lắc nón, vòng tròn chuyển động nằm trên **mặt phẳng nằm ngang**, nên tâm $O$ nằm ngang cùng độ cao với vật (chứ không nằm ở chân dốc hay ở đỉnh dây treo!).
2. **Vẽ toàn bộ lực thật (không vẽ thêm lực hướng tâm!) và chiếu về hướng tâm $O$:** Hợp của mọi lực theo phương xuyên tâm chính là lực hướng tâm $F_{\text{ht}} = m\frac{v^2}{r} = m\omega^2 r$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một ô tô khối lượng $m = 1200\text{ kg}$ chạy qua điểm cao nhất của một chiếc cầu vồng lên dạng cung tròn bán kính $r = 50\text{ m}$ với tốc độ $v = 36\text{ km/h}$ (lấy $g = 10\text{ m/s}^2$).
1. Tính áp lực của ô tô nén lên mặt cầu tại đỉnh cầu.
2. Tốc độ của xe qua đỉnh cầu không được vượt quá bao nhiêu để xe không bị bay bổng tách khỏi mặt cầu?

:::step-walkthrough
::step{number="1" title="Chiếu trọng lực và phản lực về tâm cầu bên dưới"}
Đổi $v = \frac{36}{3{,}6} = 10\text{ m/s}$. Tại đỉnh cầu vồng, trọng lực $\vec{P}$ hướng xuống tâm cầu, còn phản lực $\vec{N}$ đẩy lên ngược tâm cầu, nên hợp lực hướng tâm là $P - N$:
$$P - N = m\frac{v^2}{r} \Rightarrow N = mg - m\frac{v^2}{r} = 1200 \cdot 10 - 1200 \cdot \frac{10^2}{50} = 12\,000 - 2400 = 9600\text{ N}.$$
Áp lực xe nén lên cầu đúng bằng $9600\text{ N}$ (người ngồi trên xe qua đỉnh cầu vồng sẽ thấy mình hơi "nhẹ bẫng" đi). Ngược lại, nếu qua điểm thấp nhất của cầu lõm, ta có $N = P + m\frac{v^2}{r}$ nên thấy "bị ép nặng xuống ghế".
::
::step{number="2" title="Tìm tốc độ giới hạn để xe không tách khỏi mặt cầu"}
Xe bắt đầu rời cầu khi $N = 0$:
$$mg = m\frac{v_{\max}^2}{r} \Rightarrow v_{\max} = \sqrt{gr} = \sqrt{10 \cdot 50} = 10\sqrt{5} \approx 22{,}36\text{ m/s} \approx 80{,}5\text{ km/h}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.**
1. Một xe máy chạy vào khúc cua phẳng nằm ngang có bán kính $r = 40\text{ m}$, hệ số ma sát nghỉ cực đại giữa bánh xe và mặt đường là $\mu = 0{,}4$. Lấy $g = 10\text{ m/s}^2$. Tìm tốc độ cực đại để xe ôm cua không bị trượt văng ra ngoài.
2. Một con lắc nón gồm vật nhỏ khối lượng $m = 0{,}5\text{ kg}$ buộc vào sợi dây nhẹ dài $l = 1\text{ m}$ quay tròn đều trong mặt phẳng ngang sao cho dây tạo với phương thẳng đứng góc $\alpha = 30^\circ$. Tính lực căng dây và tốc độ góc $\omega$ của vật.

:::step-walkthrough
::step{number="1" title="Ma sát nghỉ đóng vai trò lực hướng tâm ở khúc cua ngang"}
Trên đường ngang, trọng lực cân bằng phản lực ($N = mg$), chỉ có lực ma sát nghỉ hướng ngang vào tâm giữ xe đi vòng:
$$F_{\text{msn}} = m\frac{v^2}{r} \le \mu mg \Rightarrow v_{\max} = \sqrt{\mu g r} = \sqrt{0{,}4 \cdot 10 \cdot 40} = 4\sqrt{10} \approx 12{,}65\text{ m/s}.$$
::
::step{number="2" title="Chiếu lực cho con lắc nón và nhớ đúng bán kính quỹ đạo"}
Con lắc nón quay theo vòng tròn nằm ngang có bán kính $r = l\sin 30^\circ = 1 \cdot 0{,}5 = 0{,}5\text{ m}$ (không phải $l$!).
- Phương thẳng đứng: $T\cos 30^\circ = mg \Rightarrow T = \frac{0{,}5 \cdot 10}{\sqrt{3}/2} = \frac{10}{\sqrt{3}} \approx 5{,}77\text{ N}$.
- Phương ngang hướng vào tâm: $T\sin 30^\circ = m\omega^2 r = m\omega^2 l\sin 30^\circ$, rút gọn $\sin 30^\circ$ hai vế:
  $$\omega = \sqrt{\frac{g}{l\cos 30^\circ}} = \sqrt{\frac{10}{1 \cdot \frac{\sqrt{3}}{2}}} \approx 3{,}40\text{ rad/s}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một ô tô khối lượng $m = 1200\text{ kg}$ chạy vào khúc cua tròn bán kính $r = 100\text{ m}$. Mặt đường ở khúc cua được đắp nghiêng vào tâm một góc $\alpha$ so với phương ngang sao cho ở tốc độ thiết kế $v_0 = 72\text{ km/h}$ ($20\text{ m/s}$), xe ôm cua hoàn toàn an toàn ngay cả khi đường đóng băng không có ma sát. Lấy $g = 10\text{ m/s}^2$.
1. Tính góc nghiêng $\alpha$ của mặt đường.
2. Khi đường khô có hệ số ma sát nghỉ ngang $\mu = 0{,}5$, tìm tốc độ cực đại $v_{\max}$ để xe không trượt văng ra mép ngoài.

:::method-compare
::method-tab{title="Góc nhìn 1: Chọn trục Ox hướng ngang vào tâm, Oy thẳng đứng"}
Vì tâm vòng tròn quỹ đạo nằm ngang, gia tốc hướng tâm $\vec{a}_{\text{ht}}$ hoàn toàn nằm ngang (tuyệt đối không chọn trục dọc mặt dốc!).
1) Khi không có ma sát, chiếu hai lực $\vec{P}$ và $\vec{N}$:
- Trục đứng $Oy$: $N\cos\alpha = mg$.
- Trục ngang $Ox$: $N\sin\alpha = m\frac{v_0^2}{r}$.
Chia hai phương trình thu được:
$$\tan\alpha = \frac{v_0^2}{gr} = \frac{20^2}{10 \cdot 100} = 0{,}4 \Rightarrow \alpha \approx 21{,}8^\circ.$$
2) Khi chạy ở $v_{\max} > v_0$, xe muốn văng ra mép ngoài nên ma sát nghỉ cực đại $F_{\text{ms}} = \mu N$ hướng xuống dọc theo mặt nghiêng (giúp kéo vào tâm):
- Trục $Oy$: $N\cos\alpha - \mu N\sin\alpha = mg$.
- Trục $Ox$: $N\sin\alpha + \mu N\cos\alpha = m\frac{v_{\max}^2}{r}$.
Chia hai phương trình và chia tử mẫu cho $\cos\alpha$:
$$\frac{v_{\max}^2}{gr} = \frac{\tan\alpha + \mu}{1 - \mu\tan\alpha} = \frac{0{,}4 + 0{,}5}{1 - 0{,}5 \cdot 0{,}4} = \frac{0{,}9}{0{,}8} = 1{,}125 \Rightarrow v_{\max} = \sqrt{1125} \approx 33{,}54\text{ m/s} \approx 120{,}7\text{ km/h}.$$
::
::method-tab{title="Góc nhìn 2: Phương pháp góc ma sát gộp phản lực toàn phần"}
Đặt góc ma sát $\varphi$ thỏa $\tan\varphi = \mu$. Tại giới hạn sắp trượt ra ngoài, gộp $\vec{N}$ và $\vec{F}_{\text{ms}}$ thành một phản lực toàn phần $\vec{R}$ nghiêng thêm góc $\varphi$ về phía tâm so với $\vec{N}$, tức là $\vec{R}$ hợp với phương thẳng đứng tổng góc $(\alpha + \varphi)$.
Áp dụng ngay công thức ở ý 1 cho vectơ $\vec{R}$ thay cho $\vec{N}$:
$$\frac{v_{\max}^2}{gr} = \tan(\alpha + \varphi) = \frac{\tan\alpha + \tan\varphi}{1 - \tan\alpha \tan\varphi} = \frac{\tan\alpha + \mu}{1 - \mu\tan\alpha} = 1{,}125.$$
Ra ngay $v_{\max} \approx 33{,}54\text{ m/s}$ chỉ trong hai dòng tính!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Chuyển động tròn trong mặt phẳng thẳng đứng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi một vật chuyển động trên vòng tròn thẳng đứng (như xô nước quay vòng hay xe chạy trong vòng xiếc), trọng lực vừa kéo vật tăng tốc khi đi xuống vừa hãm vật chậm lại khi đi lên. Vì vậy tốc độ ở đáy và ở đỉnh **không bằng nhau**. Để giải dạng này, em luôn ghép hai công cụ:
- **Bảo toàn cơ năng** để nối tốc độ ở điểm cao nhất, điểm ngang tâm và điểm thấp nhất.
- **Phương trình lực hướng tâm** tại điểm đang xét (ở đỉnh: $P + N = m\frac{v_{\text{đỉnh}}^2}{R}$; ở đáy: $N - P = m\frac{v_{\text{đáy}}^2}{R}$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một vật nhỏ khối lượng $m = 0{,}2\text{ kg}$ buộc vào đầu sợi dây nhẹ dài $l = 0{,}5\text{ m}$, đầu kia giữ cố định để vật quay tròn trong mặt phẳng thẳng đứng. Lấy $g = 10\text{ m/s}^2$. Khi vật đi qua vị trí thấp nhất với tốc độ $v = 4\text{ m/s}$, hãy tính lực căng dây tại vị trí đó.

:::step-walkthrough
::step{number="1" title="Vẽ lực và xác định hướng tâm tại vị trí thấp nhất"}
Tại điểm thấp nhất, tâm vòng tròn nằm thẳng đứng phía trên vật. Trọng lực $\vec{P}$ hướng xuống (xa tâm), còn lực căng dây $\vec{T}$ hướng lên (vào tâm), nên lực hướng tâm là $T - P$.
::
::step{number="2" title="Tính lực căng dây"}
$$T - mg = m\frac{v^2}{l} \Rightarrow T = m\left(g + \frac{v^2}{l}\right) = 0{,}2\left(10 + \frac{4^2}{0{,}5}\right) = 0{,}2(10 + 32) = 8{,}4\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một diễn viên xiếc đi xe mô tô (tổng khối lượng $m = 150\text{ kg}$) biểu diễn chạy bên trong một vòng tròn thẳng đứng bán kính $R = 4\text{ m}$. Lấy $g = 10\text{ m/s}^2$.
1. Tìm tốc độ tối thiểu của xe khi đi qua điểm cao nhất của vòng xiếc để xe không bị rơi khỏi đường ray.
2. Khi xe chạy qua điểm thấp nhất với tốc độ $v_{\text{đáy}} = 15\text{ m/s}$, áp lực xe nén lên đường ray lúc đó là bao nhiêu?

:::step-walkthrough
::step{number="1" title="Điều kiện không rơi tại điểm cao nhất"}
Tại đỉnh vòng xiếc, $\vec{P}$ và $\vec{N}$ cùng hướng xuống tâm vòng tròn: $P + N = m\frac{v_{\text{đỉnh}}^2}{R}$.
Điều kiện không rơi là $N \ge 0$:
$$v_{\text{đỉnh min}} = \sqrt{gR} = \sqrt{10 \cdot 4} = 2\sqrt{10} \approx 6{,}32\text{ m/s}.$$
::
::step{number="2" title="Áp lực tại điểm thấp nhất"}
$$N_{\text{đáy}} = mg + m\frac{v_{\text{đáy}}^2}{R} = 150 \cdot 10 + 150 \cdot \frac{15^2}{4} = 1500 + 8437{,}5 = 9937{,}5\text{ N}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một quả cầu nhỏ khối lượng $m = 0{,}1\text{ kg}$ được thả trượt không ma sát từ độ cao $h$ vào một đường ray tròn thẳng đứng bán kính $R = 0{,}8\text{ m}$, lấy $g = 10\text{ m/s}^2$. Biết quả cầu chỉ vừa đủ đi qua được đỉnh vòng tròn. Tính hiệu giữa áp lực cực đại (tại đáy) và áp lực cực tiểu (tại đỉnh) mà đường ray tác dụng lên quả cầu.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính qua bảo toàn cơ năng từ đỉnh xuống đáy"}
Vừa đủ qua đỉnh nên $N_{\text{đỉnh}} = 0$ và $v_{\text{đỉnh}}^2 = gR$.
Bảo toàn cơ năng từ đỉnh vòng (độ cao $2R$) xuống đáy vòng (độ cao $0$):
$$\frac{1}{2}mv_{\text{đáy}}^2 = \frac{1}{2}mv_{\text{đỉnh}}^2 + mg(2R) = \frac{1}{2}mgR + 2mgR = \frac{5}{2}mgR \Rightarrow v_{\text{đáy}}^2 = 5gR.$$
Tại đáy vòng:
$$N_{\text{đáy}} = mg + m\frac{v_{\text{đáy}}^2}{R} = mg + 5mg = 6mg.$$
Hiệu áp lực: $N_{\text{đáy}} - N_{\text{đỉnh}} = 6mg - 0 = 6 \cdot 0{,}1 \cdot 10 = 6\text{ N}$.
::
::method-tab{title="Góc nhìn 2: Quy luật bất biến $\Delta N = 6mg$ cho mọi tốc độ"}
Dù vật chạy nhanh cỡ nào (miễn là luôn bám kín suốt vòng tròn), hiệu áp lực giữa điểm thấp nhất và cao nhất luôn bằng:
$$N_{\text{đáy}} - N_{\text{đỉnh}} = \left(mg + \frac{mv_{\text{đáy}}^2}{R}\right) - \left(\frac{mv_{\text{đỉnh}}^2}{R} - mg\right) = 2mg + \frac{m(v_{\text{đáy}}^2 - v_{\text{đỉnh}}^2)}{R}.$$
Mà theo bảo toàn cơ năng, $v_{\text{đáy}}^2 - v_{\text{đỉnh}}^2 = 4gR$, thay vào ra ngay:
$$N_{\text{đáy}} - N_{\text{đỉnh}} = 2mg + 4mg = 6mg = 6\text{ N},$$
không phụ thuộc vào bán kính $R$ hay tốc độ ban đầu!
::
:::

::::

::::problem-type-tab{title="Dạng 4: Biến dạng vật rắn, định luật Hooke và đồ thị (F - l)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định luật Hooke nói rằng trong giới hạn đàn hồi, độ lớn lực đàn hồi tỉ lệ thuận với **độ biến dạng** (độ dãn thêm hoặc nén bớt $\Delta l = |l - l_0|$), chứ không phải chiều dài tổng cộng $l$:
$$F_{\text{đh}} = k|\Delta l|.$$
Khi gặp đồ thị thực nghiệm biểu diễn lực kéo $F$ theo chiều dài $l$ của lò xo:
- Giao điểm của đường thẳng với trục chiều dài $l$ (tại $F = 0$) chính là chiều dài tự nhiên $l_0$.
- Độ dốc của đoạn thẳng tuyến tính là độ cứng $k = \frac{\Delta F}{\Delta l}$.
- Nếu thấy đoạn cuối của đồ thị bị uốn cong đi (không còn thẳng nữa), nghĩa là lò xo đã bị kéo vượt quá **giới hạn đàn hồi** và không còn tuân theo định luật Hooke nữa.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một lò xo nhẹ có chiều dài tự nhiên $l_0 = 20\text{ cm}$ được treo thẳng đứng. Khi treo vào đầu dưới một quả nặng khối lượng $m_1 = 200\text{ g}$ thì lò xo cân bằng ở chiều dài $l_1 = 24\text{ cm}$ (lấy $g = 10\text{ m/s}^2$). Tính độ cứng $k$ của lò xo và chiều dài của lò xo khi treo quả nặng $m_2 = 500\text{ g}$ (vẫn trong giới hạn đàn hồi).

:::step-walkthrough
::step{number="1" title="Tính độ cứng k từ độ giãn $\Delta l_1$"}
Đổi $m_1 = 0{,}2\text{ kg}$; độ giãn là $\Delta l_1 = l_1 - l_0 = 24 - 20 = 4\text{ cm} = 0{,}04\text{ m}$.
Khi cân bằng, $F_{\text{đh}} = P_1$:
$$k \Delta l_1 = m_1 g \Rightarrow k = \frac{0{,}2 \cdot 10}{0{,}04} = 50\text{ N/m}.$$
::
::step{number="2" title="Tính chiều dài mới khi treo 500 g"}
$$\Delta l_2 = \frac{m_2 g}{k} = \frac{0{,}5 \cdot 10}{50} = 0{,}10\text{ m} = 10\text{ cm}.$$
Chiều dài lò xo lúc này là $l_2 = l_0 + \Delta l_2 = 20 + 10 = 30\text{ cm}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong bài thí nghiệm đo độ cứng lò xo treo thẳng đứng, học sinh không đo trước $l_0$ mà treo lần lượt các quả nặng và ghi lại chiều dài lò xo $l$ ($g = 10\text{ m/s}^2$):
- Lần 1: $m_1 = 100\text{ g} \to l_1 = 22{,}0\text{ cm}$
- Lần 2: $m_2 = 300\text{ g} \to l_2 = 26{,}0\text{ cm}$
- Lần 3: $m_3 = 500\text{ g} \to l_3 = 30{,}0\text{ cm}$
- Lần 4: $m_4 = 900\text{ g} \to l_4 = 41{,}5\text{ cm}$

Hãy xác định chiều dài tự nhiên $l_0$, độ cứng $k$ của lò xo và nhận xét xem ở lần 4 lò xo còn trong giới hạn đàn hồi không.

:::step-walkthrough
::step{number="1" title="Dùng hiệu giữa hai lần đo trong vùng tuyến tính để khử $l_0$"}
Nhìn nhanh thấy khi tăng thêm $200\text{ g}$ (từ $100\text{ g} \to 300\text{ g}$ và $300\text{ g} \to 500\text{ g}$), lò xo giãn thêm đều đặn đúng $4{,}0\text{ cm}$. Vậy $3$ lần đầu hoàn toàn nằm trong vùng đàn hồi:
$$k = \frac{(m_2 - m_1)g}{l_2 - l_1} = \frac{(0{,}3 - 0{,}1)\cdot 10}{0{,}26 - 0{,}22} = \frac{2}{0{,}04} = 50\text{ N/m}.$$
::
::step{number="2" title="Tìm $l_0$ và kiểm tra lần đo thứ 4"}
Với $100\text{ g}$ ($1\text{ N}$), lò xo giãn $\Delta l_1 = \frac{1}{50} = 0{,}02\text{ m} = 2{,}0\text{ cm}$, nên:
$$l_0 = l_1 - \Delta l_1 = 22{,}0 - 2{,}0 = 20{,}0\text{ cm}.$$
Nếu còn trong giới hạn đàn hồi, ở $m_4 = 900\text{ g}$ ($9\text{ N}$) lò xo chỉ dài $20{,}0 + 9 \cdot 2{,}0 = 38{,}0\text{ cm}$. Vì thực tế đã vọt lên $41{,}5\text{ cm}$, lò xo ở lần 4 **đã vượt quá giới hạn đàn hồi**.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một vật nhỏ khối lượng $m = 0{,}5\text{ kg}$ gắn vào đầu một lò xo nhẹ có độ cứng $k = 100\text{ N/m}$, chiều dài tự nhiên $l_0 = 20\text{ cm}$. Đầu kia của lò xo gắn vào trục quay thẳng đứng trên mặt bàn ngang nhẵn (bỏ qua ma sát). Cho trục quay đều với tốc độ góc $\omega = 10\text{ rad/s}$ khiến lò xo giãn ra và vật chuyển động tròn đều trên mặt bàn. Tính độ giãn của lò xo khi ổn định và tìm điều kiện giới hạn cho tốc độ góc $\omega$ (giả sử lò xo đủ bền trong miền đàn hồi).

:::method-compare
::method-tab{title="Góc nhìn 1: Lập phương trình lực hướng tâm với bán kính thực $r = l_0 + \Delta l$"}
Khi lò xo giãn thêm đoạn $\Delta l$, khoảng cách từ vật tới trục quay chính là chiều dài thực tế của lò xo: $r = l_0 + \Delta l$.
Lực đàn hồi của lò xo đóng vai trò lực hướng tâm kéo vật vào trục quay:
$$k\Delta l = m\omega^2 (l_0 + \Delta l).$$
Thay $k = 100$, $m = 0{,}5$, $\omega = 10$, $l_0 = 0{,}2\text{ m}$:
$$100\,\Delta l = 0{,}5 \cdot 100 \cdot (0{,}2 + \Delta l) \Leftrightarrow 100\,\Delta l = 10 + 50\,\Delta l \Rightarrow 50\,\Delta l = 10 \Rightarrow \Delta l = 0{,}2\text{ m} = 20\text{ cm}.$$
(Lúc này chiều dài lò xo tăng gấp đôi lên $40\text{ cm}$!)
::
::method-tab{title="Góc nhìn 2: Phân tích ngưỡng tốc độ góc tới hạn"}
Giải biểu thức tổng quát cho $\Delta l$:
$$\Delta l (k - m\omega^2) = m\omega^2 l_0 \Rightarrow \Delta l = \frac{m\omega^2 l_0}{k - m\omega^2}.$$
Để mẫu số dương và tồn tại trạng thái cân bằng quay tròn ổn định, bắt buộc $k - m\omega^2 > 0$, tức là:
$$\omega < \sqrt{\frac{k}{m}} = \sqrt{\frac{100}{0{,}5}} = 10\sqrt{2} \approx 14{,}14\text{ rad/s}.$$
Nếu quay nhanh chạm ngưỡng $10\sqrt{2}\text{ rad/s}$, lực đàn hồi không đuổi kịp đà tăng của lực hướng tâm khi bán kính tăng theo độ giãn, làm lò xo giãn bung vô hạn tới khi đứt!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 6 có rất nhiều hình ảnh trực giác đời sống dễ làm mình hiểu nhầm so với Vật lí chính xác. Em xem qua $5$ chỗ dễ vướng dưới đây để tự kiểm tra bài nhé.

::trap-alert{title="Vướng 1: Vẽ thêm một mũi tên 'lực hướng tâm' bên cạnh các lực thật"}
Trong bài ô tô qua cầu vồng hay vật buộc dây quay tròn, nhiều bạn vẽ trọng lực $\vec{P}$, phản lực $\vec{N}$ rồi vẽ thêm một mũi tên thứ ba tên là $\vec{F}_{\text{ht}}$! Làm vậy là đếm lặp gấp đôi và chắc chắn viết sai phương trình. **Cách tự gỡ:** Lực hướng tâm là **kết quả tổng hợp** của các lực thật hướng về tâm (ví dụ $P - N = F_{\text{ht}}$), tuyệt đối không vẽ thêm vào sơ đồ lực như một lực độc lập.
::

::trap-alert{title="Vướng 2: Chiếu nhầm phản lực $N = mg\cos\alpha$ trên đường cua nghiêng"}
Ở Chương 3 vật đứng yên hay trượt dọc dốc thì có $N = mg\cos\alpha$. Nhưng khi ô tô chạy tròn đều trên đường cua nghiêng, gia tốc hướng tâm nằm ngang chứ không nằm dọc dốc, nên trục thẳng đứng cân bằng hoàn toàn: $N\cos\alpha = mg \Rightarrow N = \frac{mg}{\cos\alpha} > mg$! **Cách tự gỡ:** Trước khi chọn hệ trục tọa độ, luôn hỏi: "Vectơ gia tốc lúc này chĩa về đâu?" rồi đặt một trục trùng hướng gia tốc đó.
::

::trap-alert{title="Vướng 3: Dùng nhầm $l$ thay cho $r = l\sin\alpha$ hoặc $l_0$ thay cho $l_0 + \Delta l$"}
Trong con lắc nón dây dài $l$, bán kính vòng tròn ngang là $r = l\sin\alpha$; ở vĩ độ $\varphi$ trên Trái Đất, bán kính vòng quay là $r = R\cos\varphi$; còn với lò xo quay trên mặt bàn ngang, bán kính quay là $r = l_0 + \Delta l$ chứ không phải $l_0$. **Cách tự gỡ:** Vẽ nét đứt vòng tròn nằm ngang đi qua đúng vật đang quay rồi đo từ tâm vòng tròn đó tới vật.
::

::trap-alert{title="Vướng 4: Thay chiều dài $l$ thay cho độ biến dạng $\Delta l$ vào định luật Hooke"}
Đề cho treo $100\text{ g}$ lò xo dài $24\text{ cm}$, nhiều bạn lấy luôn $0{,}24\text{ m}$ thay vào $F = k\Delta l$ mà quên trừ $l_0$. Tương tự, trên đồ thị $(F - l)$ có đoạn cong cuối, định luật Hooke chỉ đúng trên đoạn thẳng tuyến tính bên trong giới hạn đàn hồi. **Cách tự gỡ:** Luôn viết rõ $\Delta l = |l - l_0|$ ở dòng đầu tiên trước khi bấm máy.
::

::trap-alert{title="Vướng 5: Quên chuyển chế độ máy tính giữa `DEG` và `RAD` và nhầm đơn vị $\text{rpm}$"}
Chương 6 là nơi em bắt đầu gặp $\omega$ tính bằng $\text{rad/s}$ song song với góc nghiêng $\alpha$ tính bằng độ. Nếu bấm nhầm chế độ `DEG` và `RAD` trên Casio (nhất là khi nối tiếp sang Dao động điều hòa lớp 11), kết quả hàm $\sin, \cos$ sẽ sai hoàn toàn. **Cách tự gỡ:** Luôn liếc mắt nhìn chữ `D` hay `R` trên mép trên màn hình máy tính trước khi bấm nút `=`.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng sơ đồ tương tác, sinh đề luyện tập và kiểm soát chuẩn GDPT 2018 cho Chương 6 Vật lí 10:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (lưới bảng $2\times 2$ so sánh $4$ bối cảnh lực hướng tâm: cầu vồng, cầu lõm, cua ngang, cua nghiêng; `::trap-alert`, `::spoiler`, `:::step-walkthrough`, `:::method-compare`), `StemMarkdownRenderer` (`\omega`, `\theta`, `\varphi`, `\Delta l`, `a_{\text{ht}}`, `F_{\text{đh}}`, phân số, căn thức), `ParameterSandboxManipulative` (minh họa trực tiếp định luật Hooke $F_{\text{đh}} = k\cdot \Delta l$ theo dạng tuyến tính `multiplier * x`).
- **Khối mới cần xây dựng (`physics-fbd` chế độ chuyển động tròn P0, `physics-motion-graph` cho $(F - l)$ P1, `::experiment-lab-card` P0 và `::formula-bridge` P1):**
  - `physics-fbd` chế độ chuyển động tròn đều cần hỗ trợ các cảnh `banked_curve` (đánh dấu tâm $O$ nằm ngang), `conical_pendulum` (vẽ rõ $r = l\sin\alpha$ khác $l$), `curved_bridge` và `vertical_loop`.

```physics-fbd
{
  "scene": "banked_curve",
  "angleDeg": 21.8,
  "centerDirection": "left_horizontal",
  "axes": { "origin": "center", "xDir": "left_horizontal", "yDir": "vertical_up" },
  "forces": [
    { "id": "P", "label": "\\vec{P}", "dirDeg": -90, "length": 1.0 },
    { "id": "N", "label": "\\vec{N}", "dirDeg": 111.8, "length": 1.08, "decompose": ["Nx", "Ny"] }
  ],
  "acceleration": { "label": "\\vec{a}_{ht}", "dirDeg": 180, "placedOutsideBody": true }
}
```

- **`physics-motion-graph` cho đồ thị thực nghiệm $(F - l)$ (P1):** Hiển thị đường thẳng cắt trục hoành tại $(l_0; 0)$ với độ dốc $k$ và đoạn cong dẻo nét đứt sau giới hạn đàn hồi.
- **`::experiment-lab-card` (P0) & `::formula-bridge` (P1):** Thực hành đo độ cứng $k$ lò xo với bộ quả cân $50\text{ g}$ và cầu nối $(\omega, T, f, r)$ sang Dao động điều hòa 11, lực Lorentz 12 ($R = \frac{mv}{|q|B}$).

### Trình tự bài giảng gợi ý và liên kết đề thi

1. **Cách bày nội dung tối ưu:** Quy tắc $2$ bước nhận diện lực hướng tâm (tìm tâm $O$ trước, vẽ lực thật sau); lưới $2\times 2$ bốn bối cảnh cầu và cua kinh điển; đồ thị thực nghiệm $(F-l)$ tô màu vùng đàn hồi; hộp cầu nối cuối bài cho thấy hình chiếu chuyển động tròn đều lên đường kính chính là dao động điều hòa.

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Công cụ vòng tròn pha cho Dao động điều hòa 11, con lắc lò xo 11 và quỹ đạo tròn hạt mang điện trong từ trường | NB đến VDC | Dao động 11, Từ trường 12 |
| ĐGNL HSA, V-ACT, TSA | Vệ tinh địa tĩnh, tốc độ góc kim đồng hồ, góc nghiêng đường đua và đọc đồ thị $(F - l)$ tìm vùng đàn hồi | TH đến VDC | Cụm bài đọc Khoa học tự nhiên |

- **Ma trận bài tập tương tự:** Nhóm A (NB, 4 câu: radian, $v = \omega r$, $a_{\text{ht}} = \omega^2 r$, bản chất lực hướng tâm, Hooke); Nhóm B (TH, 5 câu: bánh xe/vệ tinh, áp lực cầu vồng/cầu lõm, tìm $l_0$ và $k$ từ hai lần treo); Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai: bảng số liệu $(m, l)$ có điểm vượt giới hạn đàn hồi và ô tô ôm cua nghiêng có ma sát); Nhóm D (VDC, 2 câu Phần III Trả lời ngắn: $v_{\max}$ cua nghiêng, lò xo quay trên bàn xoay, $h_{\min}$ vòng xiếc).

### Điểm mù kỹ thuật cần lưu ý

1. **Ranh giới GDPT 2018 về Định luật vạn vật hấp dẫn:** Định luật vạn vật hấp dẫn đã chuyển sang Chuyên đề học tập Trường hấp dẫn; bài chuẩn chỉ dùng $g$ ở độ cao $h$ hoặc bán kính $r$ đã cho sẵn, không bắt thuộc $G$, nhưng mở liên kết tới Chuyên đề cho nhóm ôn ĐGNL/HSG.
2. **Nhầm lẫn "lực li tâm" trong đời sống với lực hướng tâm:** Cần mục giải thích ngắn rõ ràng rằng cảm giác bị văng ra khi ngồi ô tô ôm cua là do quán tính muốn đi thẳng theo tiếp tuyến, còn ghế xe phải đẩy ngược vào tâm để tạo lực hướng tâm.
3. **Suất Young $E$ trong biến dạng kéo nén ($k = E\frac{S}{l_0}$):** GDPT 2018 giảm tải phần tính toán suất Young đại trà nhưng đề trường chuyên/ĐGNL vẫn có thể hỏi; cần gắn nhãn rõ phần mở rộng để không làm quá tải lớp 10 cơ bản.
4. **Cắt và ghép lò xo nối tiếp/song song:** Dạy sớm trực giác $k_1 l_1 = k_2 l_2 = k_0 l_0$ giúp học sinh bước vào con lắc lò xo lớp 11 nhẹ nhàng hơn nhiều.
5. **Chế độ máy tính `DEG` và `RAD`:** Cần đặt nhắc kiểm tra `D` và `R` ngay trong bài giảng và các ví dụ có $\omega$.
