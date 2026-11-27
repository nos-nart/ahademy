---
topicId: phys-10-ch3-dynamics
subject: physics
grade: 10
chapterNumber: 3
title: Động lực học
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: high
estimatedStudyHours: 18
prerequisites:
  - phys-10-ch2-kinematics
  - math-10-vectors-trigonometry
unlocks:
  - phys-10-ch4-work-energy-power
  - phys-10-ch5-momentum
  - phys-10-ch6-circular-motion-deformation
  - phys-11-ch1-oscillations
  - phys-11-ch3-electric-field
  - phys-12-ch3-magnetic-field-induction
---

# Chương 3: Động lực học

## 1. Bắt đầu nhẹ nhàng: Lực không giữ tốc độ, lực chỉ làm đổi tốc độ

Nếu Động học giúp em trả lời "vật chạy nhanh chậm thế nào", thì Động lực học trả lời câu hỏi sâu hơn: **tại sao chuyển động đó lại thay đổi?** Điều dễ gây ngạc nhiên nhất khi mới học định luật Newton là nó hơi ngược với cảm giác hàng ngày của mình. Trong cuộc sống, ta thấy muốn đẩy chiếc tủ đi đều trên sàn thì phải đẩy mãi, hễ buông tay là tủ dừng. Từ đó ta tưởng nhầm rằng "muốn có vận tốc thì phải có lực đẩy".

Sự thật mà Newton phát hiện ra hoàn toàn khác:

- **Lực đẩy tủ đều đặn chỉ để triệt tiêu ma sát.** Khi em đẩy một thùng gỗ trượt đều trên sàn nhà, tổng lực kéo của em và lực ma sát của mặt sàn vừa khít bằng $0$. Không có lực nào giúp vật tự chạy, vật giữ nguyên tốc độ hiện có chính vì nó có **quán tính**. Ngoài vũ trụ không ma sát, chỉ cần một cú đẩy nhẹ rồi buông tay, con tàu sẽ trôi thẳng đều mãi mãi! Lực chỉ cần thiết khi ta muốn bẻ cong hướng đi hoặc làm vật chạy nhanh hơn hay chậm lại (tức là tạo ra gia tốc $\vec{a} = \frac{\vec{F}_{\text{hl}}}{m}$).
- **Lực đặt lệch khỏi trục quay sẽ làm vật xoay.** Khi em đẩy cánh cửa gần bản lề, cửa nặng trịch khó mở; nhưng đẩy đúng ở tay nắm xa bản lề, chỉ cần một lực nhỏ cửa đã quay nhẹ tênh. Hiệu quả làm quay đó được đo bằng **moment lực** $M = F \cdot d$ với $d$ là cánh tay đòn vuông góc tới trục quay.

Các đơn vị chuẩn SI dùng xuyên suốt chương là niutơn ($\text{N}$, với $1\text{ N} = 1\text{ kg}\cdot\text{m/s}^2$) cho mọi lực $F, P, N, T, F_{\text{ms}}, F_A$; hệ số ma sát $\mu$ không có đơn vị; moment lực $M$ tính bằng $\text{N}\cdot\text{m}$; khối lượng riêng $\rho$ tính bằng $\text{kg/m}^3$ và áp suất $p$ tính bằng pascan ($\text{Pa} = \text{N/m}^2$). Trước khi vào các dạng bài, em có thể xem nhanh sự khác biệt giữa 3 bộ sách giáo khoa bên dưới.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy cùng một hệ thống định luật Newton, các lực cơ học và cân bằng vật rắn:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách thành $10$ bài chi tiết từ Tổng hợp lực, Ba định luật Newton, Trọng lực và lực căng, Lực ma sát, Lực cản và lực nâng (lồng lực đẩy Archimedes và áp suất chất lưu), Thực hành tổng hợp lực đến Moment lực và cân bằng vật rắn.
- **Chân trời sáng tạo (CTST):** Gom thành $6$ bài trong Chủ đề Động lực học (Tổng hợp lực, Ba định luật Newton, Một số lực trong thực tiễn có lồng áp suất chất lỏng và lực đẩy Archimedes, Moment lực và điều kiện cân bằng), nhấn mạnh phân biệt trọng lượng với trọng lực.
- **Cánh diều (CD):** Trình bày Chủ đề 2 Lực và chuyển động gồm $7$ bài, đưa bài Chuyển động ném vào ngay sau Ba định luật Newton và tách riêng bài Áp suất chất lỏng cùng khối lượng riêng.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Bí quyết để làm chủ toàn bộ Động lực học không nằm ở việc nhớ hàng chục công thức cho từng tình huống mặt ngang, dốc nghiêng, thang máy hay ròng rọc. Mọi bài toán đều giải ra từ đúng một quy trình tự nhiên: **vẽ đủ các lực thật đang chạm vào vật $\to$ chọn trục $Ox$ trùng hướng chuyển động (gia tốc) $\to$ chiếu các mũi tên lực lên hai trục**. Em hãy đi qua 5 dạng bài dưới đây để thấy quy trình này chạy mượt ra sao.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Tổng hợp lực và cân bằng chất điểm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Lực là đại lượng có hướng (vectơ), nên hai lực $3\text{ N}$ và $4\text{ N}$ kéo cùng lúc có thể cho hợp lực từ $1\text{ N}$ (kéo ngược nhau) đến $7\text{ N}$ (kéo cùng phía), còn kéo vuông góc sẽ ra $5\text{ N}$ theo định lí Pythagore. Khi một vật đứng yên cân bằng dưới tác dụng của các lực, tổng tất cả các mũi tên lực nối đuôi nhau phải khép kín thành một đa giác đóng kín (tổng hình chiếu theo phương ngang và phương đứng đều bằng $0$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hai lực đồng quy $\vec{F}_1$ và $\vec{F}_2$ có độ lớn lần lượt là $F_1 = 6\text{ N}$ và $F_2 = 8\text{ N}$. Tính độ lớn hợp lực $F$ khi góc hợp bởi hai vectơ lực là:
1. $\alpha = 90^\circ$.
2. $\alpha = 60^\circ$.

:::step-walkthrough
::step{number="1" title="Áp dụng quy tắc hình bình hành khi hai lực vuông góc"}
Khi $\alpha = 90^\circ$, quy tắc hình bình hành thu về tam giác vuông:
$$F = \sqrt{F_1^2 + F_2^2} = \sqrt{6^2 + 8^2} = 10\text{ N}.$$
::
::step{number="2" title="Áp dụng định lí cosin cho góc 60 độ"}
$$F = \sqrt{F_1^2 + F_2^2 + 2F_1 F_2 \cos 60^\circ} = \sqrt{36 + 64 + 2\cdot 6 \cdot 8 \cdot 0{,}5} = \sqrt{148} = 2\sqrt{37} \approx 12{,}17\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một chiếc đèn chùm nặng $P = 20\text{ N}$ được treo đứng yên bởi hai sợi dây nhẹ giống nhau, mỗi dây tạo với trần nhà nằm ngang một góc $\alpha = 30^\circ$. Tìm lực căng $T$ của mỗi dây.

:::step-walkthrough
::step{number="1" title="Vẽ đủ 3 lực tại điểm nút treo đèn"}
Điểm nút chịu trọng lực $\vec{P}$ hướng thẳng đứng xuống dưới và hai lực căng dây $\vec{T}_1, \vec{T}_2$ hướng dọc theo hai dây lên trên. Vì hai dây đối xứng nhau nên $T_1 = T_2 = T$.
::
::step{number="2" title="Chiếu điều kiện cân bằng lên trục thẳng đứng"}
Tổng thành phần kéo lên của hai dây phải cân bằng với trọng lực kéo xuống:
$$T\sin 30^\circ + T\sin 30^\circ = P \Rightarrow 2 \cdot T \cdot 0{,}5 = 20 \Rightarrow T = 20\text{ N}.$$
(Chú ý: nếu dây treo càng căng ngang tức $\alpha$ càng nhỏ thì $\sin\alpha$ càng nhỏ, khiến lực căng $T$ tăng vọt rất dễ đứt dây!)
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một quả cầu đồng chất trọng lượng $P = 40\text{ N}$ được giữ đứng yên tựa vào một bức tường thẳng đứng nhẵn (không ma sát) nhờ một sợi dây nhẹ gắn từ quả cầu lên tường, dây hợp với tường góc $\alpha = 30^\circ$ (phương của dây đi qua tâm quả cầu). Tìm lực căng dây $T$ và áp lực của quả cầu ép lên tường.

:::method-compare
::method-tab{title="Góc nhìn 1: Chiếu lực lên hai trục ngang và dọc"}
Quả cầu chịu $3$ lực đồng quy tại tâm: trọng lực $\vec{P}$ (thẳng đứng xuống), phản lực $\vec{N}$ từ tường (nằm ngang hướng ra ngoài) và lực căng $\vec{T}$ (hướng dọc dây lên tường, hợp phương đứng góc $30^\circ$).
- Chiếu phương thẳng đứng: $T\cos 30^\circ = P \Rightarrow T = \frac{40}{\sqrt{3}/2} = \frac{80}{\sqrt{3}} \approx 46{,}19\text{ N}$.
- Chiếu phương ngang: $N = T\sin 30^\circ = \frac{80}{\sqrt{3}} \cdot \frac{1}{2} = \frac{40}{\sqrt{3}} \approx 23{,}09\text{ N}$.
Theo định luật III Newton, áp lực của quả cầu lên tường có độ lớn bằng đúng $N \approx 23{,}09\text{ N}$.
::
::method-tab{title="Góc nhìn 2: Tam giác lực khép kín"}
Ba lực $\vec{P} + \vec{N} + \vec{T} = \vec{0}$ ghép nối đuôi nhau tạo thành một tam giác vuông có cạnh đứng là $P$, cạnh ngang là $N$, cạnh huyền là $T$, và góc nhọn giữa $P$ và $T$ đúng bằng $\alpha = 30^\circ$.
Đọc ngay tỉ số lượng giác trên tam giác vuông:
$$N = P\tan 30^\circ = \frac{40}{\sqrt{3}} \approx 23{,}09\text{ N}, \qquad T = \frac{P}{\cos 30^\circ} = \frac{80}{\sqrt{3}} \approx 46{,}19\text{ N}.$$
Cách này nhìn một cái ra ngay kết quả mà không cần lập hệ phương trình.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Định luật II Newton cho một vật (mặt ngang, dốc, thang máy)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi viết $\sum \vec{F} = m\vec{a}$, hai chi tiết quyết định đúng sai cả bài nằm ở **phản lực $N$** và **bản chất ma sát**:
1. **Phản lực $N$ tự điều chỉnh theo lực ép lên bề mặt:** Mặt bàn không có mức lực cố định; nó chỉ đẩy ngược lên vừa đủ để vật không xuyên thủng xuống. Nếu em kéo chếch lên trên, em đang đỡ hộ mặt bàn một phần trọng lượng nên $N = mg - F\sin\alpha$ giảm đi, kéo theo ma sát trượt $F_{\text{ms}} = \mu N$ cũng giảm theo! Trên dốc nghiêng góc $\alpha$, chỉ có thành phần $P\cos\alpha$ ép vuông góc xuống dốc nên $N = mg\cos\alpha$, còn thành phần $P\sin\alpha$ kéo vật tụt dọc mặt dốc.
2. **Ma sát nghỉ khác ma sát trượt:** Khi vật chưa trượt, lực ma sát nghỉ chỉ chống trả bằng đúng lực kéo dọc bề mặt (ví dụ kéo $5\text{ N}$ thì ma sát nghỉ đẩy ngược $5\text{ N}$), chỉ khi lực kéo vượt qua giới hạn cực đại $\mu_n N$ vật mới bắt đầu trượt và chuyển sang ma sát trượt $\mu_t N$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một thùng hàng khối lượng $m = 5\text{ kg}$ đặt yên trên sàn ngang có hệ số ma sát trượt $\mu = 0{,}2$. Người ta tác dụng lực kéo nằm ngang $F = 20\text{ N}$ lên thùng. Lấy $g = 10\text{ m/s}^2$. Tính gia tốc của thùng và quãng đường thùng đi được sau $4\text{ s}$.

:::step-walkthrough
::step{number="1" title="Tính phản lực và lực ma sát trượt"}
Theo phương thẳng đứng vật không nhấc lên hay lún xuống nên $N = P = mg = 5 \cdot 10 = 50\text{ N}$.
Lực ma sát trượt: $F_{\text{ms}} = \mu N = 0{,}2 \cdot 50 = 10\text{ N}$.
::
::step{number="2" title="Tính gia tốc và quãng đường"}
Theo phương ngang:
$$a = \frac{F - F_{\text{ms}}}{m} = \frac{20 - 10}{5} = 2\text{ m/s}^2.$$
Quãng đường đi được từ trạng thái nghỉ sau $4\text{ s}$:
$$s = \frac{1}{2}at^2 = \frac{1}{2} \cdot 2 \cdot 4^2 = 16\text{ m}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một khối gỗ khối lượng $m = 4\text{ kg}$ đặt trên mặt phẳng nghiêng góc $\alpha = 30^\circ$ so với phương ngang. Biết hệ số ma sát trượt là $\mu_t = 0{,}2$ và hệ số ma sát nghỉ cực đại là $\mu_n = 0{,}6$, lấy $g = 10\text{ m/s}^2$.
1. Nếu đặt nhẹ khối gỗ nằm yên trên dốc, nó có tự trượt xuống không? Khi đó lực ma sát tác dụng lên khối gỗ bằng bao nhiêu?
2. Nếu đẩy nhẹ cho khối gỗ bắt đầu trượt xuống dốc, tính gia tốc của nó.

:::step-walkthrough
::step{number="1" title="So sánh lực kéo xuống dốc với ngưỡng ma sát nghỉ cực đại"}
Phản lực mặt dốc là $N = mg\cos 30^\circ = 4 \cdot 10 \cdot \frac{\sqrt{3}}{2} = 20\sqrt{3} \approx 34{,}64\text{ N}$.
Thành phần trọng lực kéo vật tụt xuống dốc: $P_x = mg\sin 30^\circ = 40 \cdot 0{,}5 = 20\text{ N}$.
Ngưỡng ma sát nghỉ cực đại: $F_{\text{msn max}} = \mu_n N = 0{,}6 \cdot 20\sqrt{3} = 12\sqrt{3} \approx 20{,}78\text{ N}$.
Vì $P_x = 20\text{ N} < F_{\text{msn max}}$, khối gỗ **đứng yên không tự trượt**. Khi đó lực ma sát nghỉ bằng đúng lực kéo nó phải giữ lại: $F_{\text{msn}} = P_x = 20\text{ N}$ (chú ý không lấy $20{,}78\text{ N}$!).
::
::step{number="2" title="Tính gia tốc khi vật đã trượt xuống dốc"}
Khi được đẩy cho trượt xuống, ma sát chuyển sang ma sát trượt $F_{\text{mst}} = \mu_t N = 0{,}2 \cdot 20\sqrt{3} = 4\sqrt{3}\text{ N} < 20\text{ N}$, nên vật trượt nhanh dần đều xuống dốc với gia tốc:
$$a = \frac{P_x - F_{\text{mst}}}{m} = g(\sin 30^\circ - \mu_t \cos 30^\circ) = 10\left(0{,}5 - 0{,}2\cdot\frac{\sqrt{3}}{2}\right) \approx 3{,}27\text{ m/s}^2.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một người khối lượng $m = 60\text{ kg}$ đứng trên một chiếc cân lò xo đặt trên sàn thang máy, lấy $g = 10\text{ m/s}^2$. Biết từ tầng trệt, thang máy đi lên nhanh dần đều với gia tốc $a_1 = 2\text{ m/s}^2$ trong $2\text{ s}$, sau đó đi lên thẳng đều, và gần tới tầng cao nhất thì đi lên chậm dần đều với độ lớn gia tốc $a_3 = 2\text{ m/s}^2$. Tính số chỉ của cân (trọng lượng biểu kiến) trong từng giai đoạn, đồng thời tìm góc kéo chếch lên $\alpha$ tối ưu nếu dùng một lực kéo trên mặt ngang có hệ số ma sát $\mu = 0{,}75$ để lực kéo vật chuyển động đều là nhỏ nhất.

:::method-compare
::method-tab{title="Góc nhìn 1: Chiếu định luật II Newton trong thang máy"}
Số chỉ cân bằng độ lớn phản lực $N$ mà sàn cân đẩy lên chân người. Chọn chiều dương hướng lên (chiều chuyển động đi lên):
- Giai đoạn nhanh dần đều đi lên ($\vec{a}_1$ hướng lên, $a_1 = +2\text{ m/s}^2$):
  $$N_1 - P = ma_1 \Rightarrow N_1 = m(g + a_1) = 60(10 + 2) = 720\text{ N} \text{ (cân chỉ } 72\text{ kg)}.$$
- Giai đoạn thẳng đều ($a_2 = 0$): $N_2 = mg = 600\text{ N}$ (cân chỉ $60\text{ kg}$).
- Giai đoạn chậm dần đều đi lên ($\vec{a}_3$ hướng xuống, $a_3 = -2\text{ m/s}^2$):
  $$N_3 - P = ma_3 \Rightarrow N_3 = m(g - 2) = 60 \cdot 8 = 480\text{ N} \text{ (cân chỉ } 48\text{ kg)}.$$
::
::method-tab{title="Góc nhìn 2: Tối ưu góc kéo bằng lực kéo nhỏ nhất"}
Khi kéo đều vật trên sàn ngang bằng lực kéo chếch lên góc $\alpha$, ta có $N = mg - F\sin\alpha$ và $F\cos\alpha = \mu N = \mu(mg - F\sin\alpha)$, suy ra:
$$F = \frac{\mu mg}{\cos\alpha + \mu\sin\alpha}.$$
Theo bất đẳng thức Cauchy-Schwarz, mẫu số $\cos\alpha + \mu\sin\alpha \le \sqrt{1 + \mu^2}$, dấu bằng đạt khi $\tan\alpha = \mu = 0{,}75 \Rightarrow \alpha \approx 36{,}87^\circ$.
Kéo hơi chếch lên vừa đúng góc ma sát giúp giảm áp lực ma sát mà không làm mất quá nhiều thành phần kéo ngang.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Hệ nhiều vật nối dây và chồng lên nhau" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi hai vật nối với nhau bằng một sợi dây nhẹ không giãn vắt qua ròng rọc lí tưởng, dây là **nội lực**: nó kéo vật sau tới phía trước bao nhiêu thì kéo ghì vật trước lại bấy nhiêu. Nếu hai vật chuyển động cùng độ lớn gia tốc:
- **Bước 1 (Duỗi thẳng hệ):** Coi cả hệ như một đoàn tàu có tổng khối lượng $(m_1 + m_2)$. Hai lực căng dây ở giữa triệt tiêu lẫn nhau nên gia tốc chung tính ra trong đúng một dòng: $a = \frac{\sum F_{\text{kéo}} - \sum F_{\text{cản}}}{m_1 + m_2}$.
- **Bước 2 (Tách một vật):** Sau khi biết $a$, tách riêng vật đơn giản hơn để tính ngay lực căng dây $T$.

Riêng với bài toán hai vật đặt chồng lên nhau, mấu chốt là kiểm tra xem lực ma sát nghỉ ở mặt tiếp xúc giữa hai vật có đủ sức kéo vật đặt bên trên tăng tốc theo vật dưới hay không.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hai khối hộp $m_1 = 2\text{ kg}$ và $m_2 = 3\text{ kg}$ đặt trên mặt sàn nằm ngang nhẵn (bỏ qua ma sát), nối với nhau bằng sợi dây nhẹ không giãn. Kéo khối $m_2$ theo phương ngang bằng lực $F = 20\text{ N}$. Tính gia tốc của mỗi vật và lực căng dây nối giữa hai khối.

:::step-walkthrough
::step{number="1" title="Coi hai khối như một hệ thống nhất để tìm gia tốc"}
Vì dây không giãn, hai khối có cùng gia tốc $a$. Hai lực căng dây $T$ đối nhau ở giữa bị triệt tiêu khi xét cả hệ:
$$a = \frac{F}{m_1 + m_2} = \frac{20}{2 + 3} = 4\text{ m/s}^2.$$
::
::step{number="2" title="Tách riêng vật đi sau để tính lực căng dây"}
Xét riêng khối $m_1$: lực duy nhất kéo nó về phía trước theo phương ngang là lực căng dây $T$:
$$T = m_1 a = 2 \cdot 4 = 8\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Vật $m_1 = 3\text{ kg}$ đặt trên mặt bàn nằm ngang có hệ số ma sát trượt $\mu = 0{,}2$, được nối qua một sợi dây nhẹ không giãn vắt qua ròng rọc cố định ở mép bàn với vật $m_2 = 2\text{ kg}$ treo thẳng đứng. Lấy $g = 10\text{ m/s}^2$, bỏ qua ma sát ở ròng rọc. Thả cho hệ chuyển động. Tính gia tốc của hệ, lực căng dây $T$ và độ lớn áp lực của dây ép lên trục ròng rọc.

:::step-walkthrough
::step{number="1" title="Duỗi thẳng hệ theo chiều chuyển động để tìm gia tốc"}
Lực kéo hệ trượt là trọng lực $P_2 = m_2 g = 20\text{ N}$. Lực cản giữ hệ lại là lực ma sát trên $m_1$: $F_{\text{ms1}} = \mu m_1 g = 0{,}2 \cdot 3 \cdot 10 = 6\text{ N}$.
Vì $P_2 > F_{\text{ms1}}$, hệ chuyển động với gia tốc:
$$a = \frac{P_2 - F_{\text{ms1}}}{m_1 + m_2} = \frac{20 - 6}{3 + 2} = 2{,}8\text{ m/s}^2.$$
::
::step{number="2" title="Tìm lực căng dây T và áp lực lên trục ròng rọc"}
Xét riêng vật $m_2$ đang đi xuống: $P_2 - T = m_2 a \Rightarrow T = m_2(g - a) = 2(10 - 2{,}8) = 14{,}4\text{ N}$.
Hai nhánh dây ở ròng rọc tạo với nhau góc $90^\circ$ (một nhánh ngang, một nhánh thẳng đứng) và đều có lực căng $T$, nên tổng hợp lực ép lên trục ròng rọc là:
$$F_{\text{trục}} = \sqrt{T^2 + T^2} = T\sqrt{2} = 14{,}4\sqrt{2} \approx 20{,}36\text{ N}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một tấm ván khối lượng $m_2 = 4\text{ kg}$ nằm trên mặt sàn ngang nhẵn. Trên tấm ván có đặt một khối gỗ nhỏ khối lượng $m_1 = 1\text{ kg}$. Hệ số ma sát nghỉ cực đại và ma sát trượt giữa khối gỗ và tấm ván đều là $\mu = 0{,}4$. Lấy $g = 10\text{ m/s}^2$. Tác dụng lực kéo ngang $F$ vào tấm ván $m_2$.
1. Tìm giá trị lớn nhất của lực $F$ để khối gỗ $m_1$ vẫn đứng yên trên tấm ván (hai vật cùng chạy chung gia tốc).
2. Nếu tăng lực kéo lên $F = 30\text{ N}$, tính gia tốc riêng của từng vật.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm gia tốc giới hạn của vật ở trên"}
Lực duy nhất đẩy khối gỗ $m_1$ chạy tới cùng tấm ván là lực ma sát nghỉ $F_{\text{msn}}$ giữa hai vật. Lực này không thể vượt quá:
$$F_{\text{ms max}} = \mu m_1 g = 0{,}4 \cdot 1 \cdot 10 = 4\text{ N}.$$
Vì vậy gia tốc lớn nhất mà $m_1$ có thể theo kịp là:
$$a_{\max} = \frac{F_{\text{ms max}}}{m_1} = \mu g = 4\text{ m/s}^2.$$
Để cả hệ $(m_1 + m_2)$ đạt gia tốc chung tối đa này trên sàn nhẵn:
$$F_{\max} = (m_1 + m_2) a_{\max} = (1 + 4) \cdot 4 = 20\text{ N}.$$
Khi $F = 30\text{ N} > 20\text{ N}$, hai vật trượt lên nhau: $m_1$ chạy với $a_1 = \mu g = 4\text{ m/s}^2$, còn $m_2$ chạy nhanh hơn với:
$$a_2 = \frac{F - F_{\text{ms}}}{m_2} = \frac{30 - 4}{4} = 6{,}5\text{ m/s}^2.$$
::
::method-tab{title="Góc nhìn 2: Tách hai vật xét lực tương tác từ đầu"}
Nếu hai vật còn gắn với nhau ở gia tốc $a = \frac{F}{m_1 + m_2} = \frac{F}{5}$, lực ma sát nghỉ cần phải có lên $m_1$ là $F_{\text{msn}} = m_1 a = \frac{F}{5}$.
Điều kiện chưa trượt là $F_{\text{msn}} \le \mu m_1 g \Leftrightarrow \frac{F}{5} \le 4 \Rightarrow F \le 20\text{ N}$.
Khi $F = 30\text{ N}$, lực ma sát bị bão hòa ở $4\text{ N}$ kéo $m_1$ tiến lên ($a_1 = 4/1 = 4\text{ m/s}^2$) và kéo ngược lại $m_2$ ($a_2 = (30 - 4)/4 = 6{,}5\text{ m/s}^2$).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Lực cản chất lưu, áp suất thủy tĩnh và lực đẩy Archimedes" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Áp suất chất lỏng $p = p_0 + \rho g h$ và lực đẩy Archimedes $F_A = \rho g V_{\text{chìm}}$:** Càng xuống sâu dưới nước, cột nước phía trên đè xuống càng nặng nên áp suất tăng tuyến tính theo độ sâu $h$. Vì mặt đáy của vật chìm nằm sâu hơn mặt trên nên nước đẩy đáy lên mạnh hơn đẩy nắp xuống, phần chênh lệch đó tạo ra lực nâng hướng lên đúng bằng trọng lượng phần chất lỏng bị vật chiếm chỗ.
2. **Lực cản chất lưu và vận tốc giới hạn:** Khi thả một giọt mưa hay vận động viên nhảy dù, ban đầu lực cản gần bằng $0$ nên vật rơi nhanh dần. Càng rơi nhanh, lực cản tăng lên cho tới khi cân bằng khít với trọng lực (và lực đẩy Archimedes nếu trong chất lỏng). Từ lúc đó hợp lực bằng $0$, vật rơi đều ở một **vận tốc giới hạn** không đổi.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một thợ lặn đang ở độ sâu $15\text{ m}$ dưới mặt nước biển có khối lượng riêng $\rho = 1030\text{ kg/m}^3$. Biết áp suất khí quyển trên mặt biển là $p_0 = 1{,}01 \cdot 10^5\text{ Pa}$, lấy $g = 10\text{ m/s}^2$. Tính áp suất tuyệt đối tại vị trí thợ lặn và lực đẩy Archimedes tác dụng lên một khối hộp kín thể tích $V = 0{,}05\text{ m}^3$ chìm hoàn toàn tại đó.

:::step-walkthrough
::step{number="1" title="Tính áp suất tại độ sâu h"}
Áp suất toàn phần bằng áp suất khí quyển cộng áp suất cột nước phía trên:
$$p = p_0 + \rho g h = 1{,}01 \cdot 10^5 + 1030 \cdot 10 \cdot 15 = 1{,}01 \cdot 10^5 + 1{,}545 \cdot 10^5 = 2{,}555 \cdot 10^5\text{ Pa}.$$
::
::step{number="2" title="Tính lực đẩy Archimedes"}
Khối hộp chìm hoàn toàn nên $V_{\text{chìm}} = V = 0{,}05\text{ m}^3$:
$$F_A = \rho g V = 1030 \cdot 10 \cdot 0{,}05 = 515\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một khối gỗ hình lập phương cạnh $a = 10\text{ cm}$, khối lượng riêng $\rho_{\text{gỗ}} = 800\text{ kg/m}^3$, được thả nổi trên mặt nước ($\rho_{\text{nước}} = 1000\text{ kg/m}^3$). Sau đó người ta đổ nhẹ lên mặt nước một lớp dầu ($\rho_{\text{dầu}} = 600\text{ kg/m}^3$) dày đủ để ngập hoàn toàn phần nhô lên của khối gỗ. Tìm chiều cao phần khối gỗ nằm trong nước trước và sau khi đổ dầu.

:::step-walkthrough
::step{number="1" title="Tìm phần chìm trong nước khi chưa đổ dầu"}
Khi nổi cân bằng chỉ trong nước, trọng lực bằng lực đẩy Archimedes:
$$\rho_{\text{gỗ}} \cdot S a \cdot g = \rho_{\text{nước}} \cdot S h_1 \cdot g \Rightarrow h_1 = a \cdot \frac{\rho_{\text{gỗ}}}{\rho_{\text{nước}}} = 10 \cdot \frac{800}{1000} = 8\text{ cm}.$$
::
::step{number="2" title="Tìm phần chìm trong nước sau khi đổ lớp dầu ngập khối gỗ"}
Khi ngập hoàn toàn trong hai chất lỏng không hòa tan, gọi chiều cao chìm trong nước là $h_2$ thì phần nằm trong dầu là $(a - h_2)$. Tổng lực đẩy Archimedes từ cả hai chất lỏng cân bằng trọng lực:
$$\rho_{\text{nước}} h_2 + \rho_{\text{dầu}} (a - h_2) = \rho_{\text{gỗ}} a.$$
Thay số:
$$1000 h_2 + 600(10 - h_2) = 800 \cdot 10 \Rightarrow 400 h_2 = 2000 \Rightarrow h_2 = 5\text{ cm}.$$
Lớp dầu đã đẩy phụ giúp khối gỗ nổi lên thêm $3\text{ cm}$!
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một khối kim loại treo vào lực kế ngoài không khí thì lực kế chỉ $7{,}8\text{ N}$. Khi nhúng ngập hoàn toàn khối kim loại vào nước ($\rho_0 = 1000\text{ kg/m}^3$), lực kế chỉ $6{,}8\text{ N}$. Lấy $g = 10\text{ m/s}^2$. Tính khối lượng riêng của khối kim loại, đồng thời xét một viên bi thép nhỏ thả rơi trong dầu nhớt có lực cản tỉ lệ với vận tốc $F_c = k v$: tốc độ viên bi có tăng mãi không và khi đạt tốc độ giới hạn thì lực cản bằng bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Cân bằng lực trên lực kế và trong dầu"}
Ngoài không khí, lực kế cân đúng trọng lượng: $P = 7{,}8\text{ N}$.
Trong nước, nước đỡ phụ một lực $F_A$ nên lực kế giảm đi:
$$F_A = P - F = 7{,}8 - 6{,}8 = 1{,}0\text{ N}.$$
Từ $F_A = \rho_0 g V$, tìm được thể tích $V = \frac{1{,}0}{1000 \cdot 10} = 10^{-4}\text{ m}^3$.
Khối lượng vật là $m = \frac{P}{g} = 0{,}78\text{ kg}$, suy ra:
$$\rho = \frac{m}{V} = \frac{0{,}78}{10^{-4}} = 7800\text{ kg/m}^3.$$
Với viên bi rơi trong dầu, khi đạt vận tốc giới hạn, gia tốc bằng $0$ nên $F_c = P - F_A$ (chú ý trong chất lỏng có cả lực đẩy Archimedes $F_A$ hướng lên cùng $F_c$!).
::
::method-tab{title="Góc nhìn 2: Dùng trực tiếp tỉ số trọng lượng và lực đẩy"}
Vì cùng thể tích $V$ và cùng gia tốc $g$:
$$\frac{\rho}{\rho_0} = \frac{\rho g V}{\rho_0 g V} = \frac{P}{F_A} = \frac{P}{P - F} = \frac{7{,}8}{7{,}8 - 6{,}8} = 7{,}8.$$
Suy ra ngay $\rho = 7{,}8 \cdot 1000 = 7800\text{ kg/m}^3$ chỉ trong $5$ giây, không cần đổi qua bước trung gian tính $V$ và $m$.
::
:::

::::

::::problem-type-tab{title="Dạng 5: Moment lực và cân bằng vật rắn có trục quay" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một vật rắn có kích thước không những có thể trượt đi mà còn có thể bị xoay tròn hoặc lật đổ. Để nó đứng yên hoàn toàn, hai điều kiện phải thỏa cùng lúc:
1. **Không tịnh tiến:** Tổng vectơ ngoại lực bằng $\vec{0}$ (chiếu ngang và đứng đều triệt tiêu).
2. **Không quay:** Tổng moment lực làm quay thuận chiều kim đồng hồ bằng tổng moment lực làm quay ngược chiều kim đồng hồ quanh một trục quay tùy chọn.

**Mẹo chọn trục quay thông minh:** Vì trục quay do mình tự chọn để viết phương trình cân bằng, hãy luôn đặt trục quay đi qua **điểm có nhiều ẩn lực khó chịu nhất** (bản lề, chân thang tiếp đất). Lực nào đi qua trục quay có cánh tay đòn bằng $0$, biến mất ngay khỏi phương trình moment!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một thanh nhẹ $AB$ dài $1{,}2\text{ m}$ có trục quay cố định gắn ở đầu $A$. Tại đầu $B$ người ta treo một vật nặng $P = 30\text{ N}$. Để thanh nằm ngang cân bằng, cần tác dụng tại trung điểm $C$ của thanh một lực $\vec{F}$ hướng thẳng đứng lên trên có độ lớn bằng bao nhiêu?

:::step-walkthrough
::step{number="1" title="Xác định chiều quay của hai lực quanh trục A"}
Trọng lực $\vec{P}$ đặt tại $B$ kéo thanh quay thuận chiều kim đồng hồ quanh $A$ với cánh tay đòn $d_P = AB = 1{,}2\text{ m}$.
Lực $\vec{F}$ đặt tại trung điểm $C$ kéo thanh quay ngược chiều kim đồng hồ quanh $A$ với cánh tay đòn $d_F = AC = 0{,}6\text{ m}$.
::
::step{number="2" title="Áp dụng quy tắc moment lực"}
$$M_F = M_P \Rightarrow F \cdot 0{,}6 = 30 \cdot 1{,}2 \Rightarrow F = \frac{36}{0{,}6} = 60\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một thanh đồng chất $AB$ dài $L = 2\text{ m}$, khối lượng $m = 4\text{ kg}$, đầu $A$ gắn bản lề vào tường thẳng đứng. Đầu $B$ được giữ nằm ngang nhờ một sợi dây $BC$ buộc vào tường phía trên bản lề $A$, tạo với thanh góc $\alpha = 30^\circ$. Lấy $g = 10\text{ m/s}^2$. Tính lực căng dây $T$ và độ lớn phản lực của bản lề lên thanh tại $A$.

:::step-walkthrough
::step{number="1" title="Chọn trục quay tại bản lề A để tìm lực căng dây T"}
Thanh đồng chất có trọng tâm ở trung điểm $G$ ($AG = \frac{L}{2} = 1\text{ m}$), trọng lực $P = mg = 40\text{ N}$.
Đặt trục quay tại $A$ để phản lực $\vec{Q}$ ở bản lề có moment bằng $0$. Từ $A$ hạ vuông góc xuống đường dây $BC$ được cánh tay đòn của lực căng dây là $d_T = AB\sin 30^\circ = L\sin 30^\circ$.
Cân bằng moment quanh $A$:
$$T \cdot L\sin 30^\circ = P \cdot \frac{L}{2} \Rightarrow T = \frac{40}{2\cdot 0{,}5} = 40\text{ N}.$$
::
::step{number="2" title="Dùng cân bằng lực tìm hai thành phần phản lực tại A"}
Phản lực $\vec{Q}$ của bản lề gồm hai thành phần $Q_x$ (đẩy ngang ra ngoài) và $Q_y$ (nâng thẳng đứng lên):
- Chiếu phương ngang: $Q_x = T\cos 30^\circ = 40 \cdot \frac{\sqrt{3}}{2} = 20\sqrt{3}\text{ N}$.
- Chiếu phương đứng: $Q_y + T\sin 30^\circ = P \Rightarrow Q_y = 40 - 40 \cdot 0{,}5 = 20\text{ N}$.
Độ lớn phản lực bản lề: $Q = \sqrt{Q_x^2 + Q_y^2} = \sqrt{(20\sqrt{3})^2 + 20^2} = 40\text{ N}$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một chiếc thang đồng chất khối lượng $m = 20\text{ kg}$, chiều dài $L = 4\text{ m}$ tựa vào một bức tường thẳng đứng nhẵn (không ma sát) và chân thang đặt trên sàn ngang có hệ số ma sát nghỉ $\mu = 0{,}5$. Lấy $g = 10\text{ m/s}^2$. Tìm góc nghiêng nhỏ nhất $\alpha_{\min}$ giữa thang và mặt sàn để thang đứng yên mà không bị trượt.

:::method-compare
::method-tab{title="Góc nhìn 1: Chọn trục quay tại chân thang"}
Phân tích $4$ lực tác dụng lên thang: trọng lực $\vec{P}$ tại trung điểm, phản lực $\vec{N}_1$ và ma sát nghỉ $\vec{F}_{\text{ms}}$ tại chân thang $A$, phản lực ngang $\vec{N}_2$ từ tường tại đầu thang $B$.
- Cân bằng lực ngang và dọc: $N_1 = P = mg$ và $N_2 = F_{\text{ms}}$.
- Đặt trục quay tại chân thang $A$ để khử ngay hai ẩn $\vec{N}_1, \vec{F}_{\text{ms}}$:
$$P \cdot \frac{L}{2}\cos\alpha = N_2 \cdot L\sin\alpha \Rightarrow N_2 = \frac{P}{2\tan\alpha}.$$
Điều kiện không trượt $F_{\text{ms}} = N_2 \le \mu N_1 = \mu P$ cho:
$$\frac{1}{2\tan\alpha} \le \mu \Rightarrow \tan\alpha \ge \frac{1}{2\mu} = \frac{1}{2\cdot 0{,}5} = 1 \Rightarrow \alpha_{\min} = 45^\circ.$$
::
::method-tab{title="Góc nhìn 2: Quy về ba lực đồng quy"}
Gộp $\vec{N}_1$ và $\vec{F}_{\text{ms}}$ tại sàn thành một phản lực toàn phần $\vec{R}_1$ hợp với phương đứng góc $\varphi$ thỏa $\tan\varphi = \frac{F_{\text{ms}}}{N_1} \le \mu$.
Thang chịu đúng $3$ lực không song song ($\vec{P}$, $\vec{N}_2$, $\vec{R}_1$) nên chúng bắt buộc đồng quy tại giao điểm $I$ của đường đứng qua trung điểm thang và đường ngang qua đầu thang $B$.
Xét tam giác vuông tại chân thang có cạnh đứng $L\sin\alpha$ và cạnh ngang $\frac{L}{2}\cos\alpha$:
$$\tan\varphi = \frac{\frac{L}{2}\cos\alpha}{L\sin\alpha} = \frac{1}{2\tan\alpha} \le \mu \Rightarrow \tan\alpha \ge \frac{1}{2\mu} = 1 \Rightarrow \alpha_{\min} = 45^\circ.$$
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học sinh thường không mất điểm vì quên công thức $F = ma$, mà hay vướng vào $5$ lỗi nhỏ trong bước vẽ lực và chiếu trục.

::trap-alert{title="Vướng 1: Nhầm cặp lực cân bằng với cặp lực tương tác (Định luật III Newton)"}
Nhiều bạn thấy quyển sách nằm yên trên bàn có $\vec{P} + \vec{N} = \vec{0}$ liền kết luận $\vec{P}$ và $\vec{N}$ là cặp lực và phản lực của định luật III Newton. Thực chất chúng **cùng đặt lên quyển sách** nên chỉ là cặp lực cân bằng. Cặp lực và phản lực luôn đặt lên **hai vật khác nhau** (ví dụ Trái Đất hút sách và sách hút ngược lại Trái Đất; bàn đẩy sách và sách ép xuống bàn) nên không bao giờ triệt tiêu nhau.
::

::trap-alert{title="Vướng 2: Mặc định phản lực luôn bằng trọng lượng $N = mg$"}
Nếu em kéo vật chếch lên một góc $\alpha$, phản lực giảm xuống còn $N = mg - F\sin\alpha$; nếu vật ở trên mặt dốc nghiêng góc $\alpha$, $N = mg\cos\alpha$. Nếu cứ thay $N = mg$ vào $F_{\text{ms}} = \mu N$, sai số ở $N$ sẽ làm sai dây chuyền cả bài toán. **Cách tự gỡ:** Luôn viết phương trình chiếu trục vuông góc với mặt tiếp xúc ($Oy$) trước khi viết bất cứ biểu thức ma sát nào.
::

::trap-alert{title="Vướng 3: Dùng bừa công thức $F_{\text{ms}} = \mu N$ cho vật đang đứng yên"}
Một thùng hàng nặng $20\text{ N}$ có ma sát nghỉ cực đại $8\text{ N}$, nhưng em chỉ đẩy ngang nhẹ một lực $5\text{ N}$. Thùng đứng yên, vậy lực ma sát là $5\text{ N}$ chứ không phải $8\text{ N}$ (nếu ma sát đẩy ngược $8\text{ N}$ thì thùng đã tự chạy lùi về phía em rồi!). **Cách tự gỡ:** Chỉ khi đề nói vật **đang trượt** hoặc **bắt đầu trượt** mới được thay bằng $\mu N$.
::

::trap-alert{title="Vướng 4: Nhầm $P_x = P\cos\alpha$ và $P_y = P\sin\alpha$ trên mặt phẳng nghiêng"}
Dưới áp lực phòng thi, rất dễ bị lộn ngược $\sin$ và $\cos$ khi chiếu trọng lực lên dốc. **Cách tự gỡ (kiểm tra trong 2 giây):** Hãy tưởng tượng hạ góc dốc $\alpha$ về $0^\circ$ (thành mặt phẳng ngang). Khi $\alpha = 0^\circ$, thành phần kéo tụt dọc dốc $P_x$ phải biến mất về $0$. Vì $\sin 0^\circ = 0$ còn $\cos 0^\circ = 1$, chắc chắn thành phần kéo trượt xuống dốc phải là $P\sin\alpha$ và thành phần ép vuông góc xuống dốc là $P\cos\alpha$.
::

::trap-alert{title="Vướng 5: Lấy nhầm cánh tay đòn của moment lực"}
Cánh tay đòn $d$ là khoảng cách **vuông góc** từ trục quay đến giá của lực (đường thẳng kéo dài của mũi tên lực), chứ không phải độ dài thanh từ trục quay đến điểm đặt lực. **Cách tự gỡ:** Trước khi nhân, hãy dùng bút chì chấm dài đường thẳng chứa mũi tên lực ra hai phía rồi hạ đường vuông góc từ trục quay xuống đường thẳng đó.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp yêu cầu hiển thị tương tác, ma trận đề thi và các lưu ý kỹ thuật cho đội ngũ Ahademy ở Chương 3 Vật lí 10:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (quy trình 4 bước, bảng GFM đặc điểm 5 loại lực cơ học, `::trap-alert`, `::spoiler`, `:::step-walkthrough`, `:::method-compare`), `StemMarkdownRenderer` (vectơ `\vec{P}, \vec{N}, \vec{F}_{\text{ms}}`, `\sum \vec{F}`, hệ `cases`), `BalanceScaleManipulative` (trực quan cân bằng moment trên đòn bẩy đơn giản), `LogicTileSorterManipulative` (phân loại cặp lực cân bằng so với cặp lực trực đối).
- **Khối mới cần xây dựng (`physics-fbd` P0 và `physics-fbd` chế độ vật rắn P1):** `math-2d` không vẽ được khối hộp trên dốc, ròng rọc, dây căng, cánh tay đòn và bật tắt lớp thành phần chiếu $P_x, P_y$. Lưu ý đặt $\vec{a}$ tách ra ngoài vật bằng nét đôi để học sinh không nhầm $m\vec{a}$ là một lực tác dụng lên vật.

```physics-fbd
{
  "scene": "inclined_plane",
  "angleDeg": 30,
  "body": { "label": "m", "shape": "box" },
  "axes": { "origin": "center", "xDir": "down_slope", "yDir": "normal_up" },
  "forces": [
    { "id": "P", "label": "\\vec{P}", "dirDeg": -90, "length": 1.0, "decompose": ["Px", "Py"] },
    { "id": "N", "label": "\\vec{N}", "dirDeg": 60, "length": 0.866 },
    { "id": "Fms", "label": "\\vec{F}_{ms}", "dirDeg": 150, "length": 0.3 }
  ],
  "acceleration": { "label": "\\vec{a}", "dirDeg": -30, "placedOutsideBody": true }
}
```

- **Nâng cấp `ParameterSandboxManipulative` (P1):** Cho phép kéo góc nghiêng $\alpha \in [0^\circ, 60^\circ]$ và hệ số ma sát $\mu$ để quan sát trực tiếp ngưỡng $P\sin\alpha$ thắng được $\mu P\cos\alpha$.

### Trình tự bài giảng gợi ý và liên kết đề thi

1. **Chuẩn trực quan xuyên suốt lớp 10 đến 12:** Quy trình 4 bước giải mọi bài động lực học; bảng mã màu nhất quán cho từng loại lực (với $\vec{a}$ vẽ tách bên ngoài); đồ thị ranh giới ma sát nghỉ ($45^\circ$) và ma sát trượt; câu kiểm tra nhanh giới hạn $\alpha = 0^\circ$ sau mỗi công thức.

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Cân bằng vật chịu nhiều lực làm nền cho Điện trường 11, Khí lí tưởng 12 (pít-tông có ma sát) và Từ trường 12 (thanh dẫn trên ray nghiêng) | NB đến VDC | Khí lí tưởng 12, Từ trường 12 |
| ĐGNL HSA, V-ACT, TSA | Phân tích lực trong đời sống (xe vào cua, thùng hàng khi xe phanh, tàu đi từ sông ra biển thay đổi mớn nước, lật khối hộp) | TH đến VDC | Cụm câu hỏi Khoa học tự nhiên |

- **Ma trận bài tập tương tự:** Nhóm A (NB, 4 câu: quán tính, phân biệt cặp cân bằng/tương tác, điều kiện cân bằng lực và moment, áp suất thủy tĩnh); Nhóm B (TH, 5 câu: tổng hợp 2 lực, kéo ngang có ma sát, phản lực trên dốc, lực đẩy Archimedes, moment thanh nhẹ); Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai: kéo xiên góc $\alpha$, thang máy hoặc ròng rọc); Nhóm D (VDC, 2 câu Phần III Trả lời ngắn: góc kéo tối ưu $\tan\alpha = \mu$, hai vật chồng lên nhau, thang tựa tường tìm $\alpha_{\min}$).

### Điểm mù kỹ thuật cần lưu ý

1. **Vật lí 12 dùng lại trực tiếp FBD của Động lực học 10:** Các bài pít-tông khí lí tưởng và thanh dây dẫn trên hai ray nghiêng đặt trong từ trường đều thực chất là Động lực học lớp 10 gắn thêm lực khí áp hoặc lực từ; cần liên kết `unlocks` để học sinh 12 mở lại thẻ ôn FBD khi vấp.
2. **Thuật ngữ "trọng lượng" và "trọng lực":** Cần phân biệt rõ trọng lượng (độ lớn trọng lực $mg$) với trọng lượng biểu kiến (số chỉ cân hoặc lực căng dây trong thang máy tăng tốc).
3. **Cầu nối áp suất thủy tĩnh lên lớp 12:** Đặt bảng quy đổi nhanh đơn vị $\text{mmHg}$ sang $\text{Pa}$ và công thức $p = p_0 + \rho g h$ để chuẩn bị trực tiếp cho bài ống thủy ngân ở chương Khí lí tưởng lớp 12.
4. **Chống chồng nhãn trên màn hình 375px:** `physics-fbd` cần nút bật tắt giữa "Chỉ hiện lực thật" và "Hiện thành phần chiếu $P_x, P_y$".
5. **Bài toán trượt hay lật trước:** Bổ sung thêm tình huống đẩy ngang khối hộp chữ nhật để xét ranh giới bị trượt trước ($F > \mu mg$) hay bị lật quanh cạnh đáy trước ($F \cdot h > mg \cdot \frac{a}{2}$), rất hay xuất hiện trong đề ĐGNL.
