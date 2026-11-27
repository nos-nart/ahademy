---
topicId: phys-12-ch3-magnetic-field-induction
subject: physics
grade: 12
chapterNumber: 3
title: Từ trường và cảm ứng điện từ
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: very_high
  hocKy: high
  dgnl: high
estimatedStudyHours: 20
prerequisites:
  - phys-10-ch3-dynamics
  - phys-11-ch1-oscillations
  - phys-11-ch2-waves
  - phys-11-ch4-electric-current-circuits
unlocks:
  - phys-12-ch4-nuclear-physics
---

# Chương 3: Từ trường và cảm ứng điện từ

## 1. Bắt đầu nhẹ nhàng: Hai mặt của cùng một dòng điện

Nhiều bạn khi bước vào Chương 3 thường ngại vì phải vừa tưởng tượng hình không gian 3D (dấu chấm $\odot$, dấu nhân $\otimes$), vừa áp dụng quy tắc tay trái, nắm tay phải rồi lại gặp thêm dòng điện xoay chiều. Đừng lo, cảm giác rối tay ở vài buổi đầu là điều ai học phần Từ học cũng trải qua. Bí quyết để chương này bỗng dưng sáng rõ nằm ở hai hình ảnh rất đời thường:

- **Kí hiệu $\odot$ và $\otimes$ giống hệt chiếc mũi tên bắn cung:** Khi mũi tên bay thẳng về phía mắt em, em nhìn thấy đầu nhọn ở giữa hình tròn ($\odot$, tức đường sức hướng **từ trong giấy ra ngoài**). Khi mũi tên bay rời xa mắt em đâm vào tờ giấy, em nhìn thấy phần lông đuôi hình chữ X ($\otimes$, tức đường sức hướng **từ ngoài vào trong giấy**).
- **Định luật Lenz giống như "tính bảo thủ" của một khung dây kín:** Một từ trường đứng yên không tự sinh ra dòng điện trong khung dây đứng yên. Nhưng hễ số đường sức từ xuyên qua khung (gọi là từ thông $\Phi$) **thay đổi**, khung dây lập tức tự sinh dòng điện cảm ứng để **chống lại sự thay đổi đó**. Đẩy cực Bắc nam châm lại gần làm số đường sức tăng lên thì mặt khung đối diện tự biến thành cực Bắc để đẩy ra; kéo nam châm ra xa làm số đường sức giảm đi thì mặt khung liền đổi chiều dòng điện thành cực Nam để kéo níu lại.

Chính nguyên lí này đang chạy âm thầm trong vô số thiết bị quanh em: bếp từ dùng từ trường biến thiên sinh dòng điện xoáy (Foucault) làm nóng trực tiếp đáy nồi sắt từ; đàn guitar điện dùng cảm biến từ thu dao động dây đàn thép; sạc không dây, máy phát điện thủy điện, máy biến áp đường dây 500 kV Bắc Nam và máy chụp cộng hưởng từ (MRI) đều sinh ra từ đây.

Và một tin vui rất lớn cho học sinh GDPT 2018: **toàn bộ phần mạch điện xoay chiều RLC nối tiếp phức tạp và các bài cực trị cộng hưởng cũ đã được lược bỏ khỏi chương trình Vật lí 12 lõi**. Em chỉ cần nắm chắc 5 công thức trụ cột sau:
- Cảm ứng từ $B$ ($\text{T}$, với $1\text{ mT} = 10^{-3}\text{ T}$); lực từ lên đoạn dây dẫn mang dòng điện $F = BIL\sin\alpha$ ($\alpha$ là góc giữa $\vec{I}$ và $\vec{B}$).
- Từ thông $\Phi = NBS\cos\alpha$ ($\text{Wb}$, chú ý $\alpha$ là góc giữa **pháp tuyến $\vec{n}$** của khung dây và $\vec{B}$).
- Suất điện động cảm ứng theo định luật Faraday: $e_c = -\frac{\Delta\Phi}{\Delta t}$ ($\text{V}$).
- Dòng điện xoay chiều hình sin: giá trị hiệu dụng $I = \frac{I_0}{\sqrt{2}}$, $U = \frac{U_0}{\sqrt{2}}$, $E = \frac{E_0}{\sqrt{2}} = \frac{\omega NBS}{\sqrt{2}}$; công suất tỏa nhiệt trên điện trở thuần $\mathcal{P} = I^2 R = UI$.
- Máy biến áp lí tưởng: $\frac{U_1}{U_2} = \frac{N_1}{N_2} = \frac{I_2}{I_1}$.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều bỏ mảng mạch điện xoay chiều RLC ghép nối tiếp cũ và tập trung vào từ trường, cảm ứng điện từ, đại cương dòng xoay chiều và ứng dụng:

- **Kết nối tri thức với cuộc sống (KNTT):** Gồm 6 bài (Từ trường, Lực từ và cảm ứng từ, Từ thông và cảm ứng điện từ, Máy phát điện xoay chiều, Ứng dụng hiện tượng cảm ứng điện từ như bếp từ, guitar điện, sạc không dây, truyền tải điện năng, Điện từ trường và sóng điện từ), kèm bài Thực hành đo $B$ bằng cân "dòng điện".
- **Chân trời sáng tạo (CTST):** Gồm 5 bài lớn trong Chương 3, trình bày rõ phương trình $i = I_0\cos(\omega t + \varphi)$, giá trị hiệu dụng, máy biến áp và thực hành đo $B$ bằng lực kế/cân điện tử.
- **Cánh diều (CD):** Trình bày Chủ đề 3 gồm 4 bài chính tập trung sâu vào quy tắc nắm tay phải, quy tắc bàn tay trái, định luật Faraday và dòng điện xoay chiều.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đi chậm qua phần gốc vấn đề của từng thẻ để nắm chắc bản chất không gian 3D và dấu của các đại lượng trước khi làm 3 ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Từ trường, lực từ và thí nghiệm cân điện tử" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Quy tắc bàn tay trái tìm lực từ $\vec{F}$:** Khi đặt đoạn dây có dòng điện $I$ trong từ trường $\vec{B}$, em xòe bàn tay trái sao cho đường sức $\vec{B}$ đâm thẳng vào lòng bàn tay (nếu $\otimes$ đi vào giấy thì ngửa lòng bàn tay lên trần; nếu $\odot$ đi ra mặt giấy thì úp lòng bàn tay xuống trang giấy). Chiều từ cổ tay đến bốn ngón tay chỉ chiều dòng điện $I$, khi đó ngón cái choãi $90^\circ$ chỉ hướng lực từ $\vec{F}$. Độ lớn lực từ luôn là $F = N B I L \sin\alpha$ (nếu khung có $N$ vòng đặt cạnh $L$ trong từ trường).
2. **Vì sao số chỉ cân điện tử thay đổi trong thí nghiệm đo $B$?** Trong bộ thí nghiệm đặt nam châm chữ U trên đĩa cân điện tử còn khung dây mang dòng điện kẹp cố định trên giá bên ngoài, cân chỉ đo **lực ép xuống nam châm**. Theo định luật III Newton, nếu từ trường nam châm đẩy đoạn dây hướng **lên trên**, thì đoạn dây cũng ép ngược trở lại nam châm một lực bằng độ lớn hướng **xuống dưới**, làm số chỉ cân **tăng lên**. Đọc kĩ vật nào đang đặt trên đĩa cân là chìa khóa mở mọi câu hỏi thực nghiệm dạng này.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một đoạn dây dẫn thẳng dài $L = 0{,}4\text{ m}$ mang dòng điện cường độ $I = 5\text{ A}$ đặt trong từ trường đều có cảm ứng từ $B = 0{,}2\text{ T}$. Biết dây dẫn hợp với vectơ cảm ứng từ $\vec{B}$ một góc $30^\circ$. Tính độ lớn lực từ tác dụng lên đoạn dây dẫn.

**Cùng nghĩ trước khi làm.** Góc $30^\circ$ giữa đoạn dây và $\vec{B}$ đưa vào hàm $\sin$ hay hàm $\cos$?

:::step-walkthrough
::step{number="1" title="Kiểm tra công thức lực từ"}
Góc $\alpha = (\vec{I}, \vec{B}) = 30^\circ$, công thức lực từ dùng $\sin\alpha$:
$$F = B I L \sin\alpha.$$
::
::step{number="2" title="Thay số chuẩn đơn vị SI"}
$$F = 0{,}2 \cdot 5 \cdot 0{,}4 \cdot \sin 30^\circ = 0{,}4 \cdot 0{,}5 = 0{,}2\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một thanh kim loại đồng chất khối lượng $m = 20\text{ g}$, chiều dài $L = 0{,}25\text{ m}$ được treo nằm ngang bằng hai sợi dây mảnh nhẹ song song, thẳng đứng. Hệ thống đặt trong từ trường đều có phương thẳng đứng hướng lên với cảm ứng từ $B = 0{,}4\text{ T}$. Cho dòng điện không đổi cường độ $I = 2\text{ A}$ chạy qua thanh. Lấy $g = 10\text{ m/s}^2$. Khi thanh nằm cân bằng ổn định, hai dây treo lệch khỏi phương thẳng đứng một góc $\theta$ bằng bao nhiêu độ?

:::step-walkthrough
::step{number="1" title="Xác định phương chiều lực từ và trọng lực"}
Vì thanh nằm ngang còn $\vec{B}$ thẳng đứng hướng lên, ta có $\vec{I} \perp \vec{B}$ ($\alpha = 90^\circ$).
Theo quy tắc bàn tay trái (dòng $I$ đi ngang, $\vec{B}$ đâm từ dưới lên), lực từ $\vec{F}$ có phương **nằm ngang** (vuông góc với cả thanh và $\vec{B}$), độ lớn:
$$F = B I L = 0{,}4 \cdot 2 \cdot 0{,}25 = 0{,}2\text{ N}.$$
Trọng lực của thanh hướng thẳng đứng xuống dưới: $P = mg = 0{,}02 \cdot 10 = 0{,}2\text{ N}$.
::
::step{number="2" title="Cân bằng lực suy ra góc lệch dây treo"}
Tổng hợp lực căng dây cân bằng với hợp lực của $\vec{P}$ (thẳng đứng) và $\vec{F}$ (nằm ngang), nên:
$$\tan\theta = \frac{F}{P} = \frac{0{,}2}{0{,}2} = 1 \Rightarrow \theta = 45^\circ.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thanh đặt trên hai thanh ray nghiêng góc $\beta$ thì điều kiện cân bằng viết thế nào?"}
Phân tích trọng lực $P$ và lực từ $F$ theo hai phương song song và vuông góc với mặt phẳng nghiêng. Nếu $\vec{B}$ thẳng đứng, lực từ $\vec{F}$ nằm ngang nên có thành phần đẩy lên mặt nghiêng là $F\cos\beta$ và thành phần ép xuống mặt nghiêng là $F\sin\beta$ (ảnh hưởng đến áp lực $N$ nếu có ma sát).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai chuẩn THPT 2025).** Trong thí nghiệm đo cảm ứng từ $B$ của nam châm chữ U: nam châm được đặt cố định trên đĩa cân điện tử, cực Bắc (N) bên trái và cực Nam (S) bên phải (với $\vec{B}$ trong lòng nam châm hướng ngang từ trái sang phải). Một khung dây hình chữ nhật gồm $N = 100$ vòng dây, cạnh nằm ngang dưới cùng dài $L = 5\text{ cm}$ đặt vuông góc với $\vec{B}$ và được kẹp cố định vào giá đỡ bên ngoài. Khi cho dòng điện $I = 1{,}5\text{ A}$ chạy qua cạnh dưới theo chiều đi vào mặt phẳng trang giấy ($\otimes$), lấy $g = 9{,}8\text{ m/s}^2$. Sau đó đảo chiều dòng điện thành đi ra ngoài ($\odot$) với cùng độ lớn $I = 1{,}5\text{ A}$, thấy số chỉ cân thay đổi một lượng tổng cộng là $\Delta m = 3{,}06\text{ g}$. Xét bốn phát biểu sau:

- a) Khi dòng điện đi vào ($\otimes$), lực từ tác dụng lên cạnh dưới khung dây hướng thẳng đứng xuống dưới.
- b) Khi dòng điện đi vào ($\otimes$), số chỉ trên cân điện tử giảm đi so với lúc chưa bật dòng điện.
- c) Việc đảo chiều dòng điện rồi lấy độ chênh lệch số chỉ hai lần đo giúp tăng gấp đôi độ nhạy và khử ảnh hưởng của từ trường Trái Đất.
- d) Độ lớn cảm ứng từ $B$ đo được từ thí nghiệm là $2{,}0\text{ mT}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích lực và phản lực theo Định luật III Newton"}
- Ý a) Đúng. Áp dụng bàn tay trái: $\vec{B}$ hướng từ trái sang phải (đâm vào lòng bàn tay trái quay sang trái), bốn ngón tay hướng vào trong ($\otimes$), ngón cái chỉ **xuống dưới**.
- Ý b) Đúng. Vì nam châm kéo khung dây **xuống dưới**, theo định luật III Newton khung dây kéo ngược nam châm **lên trên**, làm nam châm đè nhẹ xuống đĩa cân hơn nên số chỉ cân **giảm đi**.
- Ý c) Đúng. Nếu có thêm tác động cố định từ môi trường, phép trừ hai trạng thái ngược chiều dòng điện sẽ triệt tiêu sai số cộng thêm và cho hiệu lực $2F_{\text{từ}}$.
- Ý d) Đúng. Khi đảo chiều dòng điện, lực tác dụng lên nam châm đổi từ kéo lên thành đè xuống, nên độ biến thiên trọng lượng biểu kiến trên cân bằng $2 F_{\text{từ}}$:
  $$2 N B I L = \Delta m \cdot g \Rightarrow B = \frac{3{,}06 \cdot 10^{-3} \cdot 9{,}8}{2 \cdot 100 \cdot 1{,}5 \cdot 0{,}05} \approx 0{,}002\text{ T} = 2{,}0\text{ mT}.$$
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh công thức tổng quát $\Delta m \cdot g = 2NBIL$"}
Nếu chưa bật điện cân chỉ $m_0$. Khi bật dòng $\otimes$, cân chỉ $m_1 = m_0 - \frac{F}{g}$. Khi đảo chiều dòng thành $\odot$, lực từ lên dây hướng lên, phản lực đè lên nam châm hướng xuống nên cân chỉ $m_2 = m_0 + \frac{F}{g}$. Hiệu số $m_2 - m_1 = \frac{2F}{g}$ không phụ thuộc vào $m_0$ (khối lượng nam châm và các lực nền không đổi). Kiểm tra số $B = \frac{0{,}03}{15} = 0{,}002\text{ T}$ khớp hoàn toàn.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Từ thông, định luật Lenz và cảm ứng điện từ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Suất điện động cảm ứng sinh ra bất cứ khi nào từ thông $\Phi = NBS\cos\alpha$ thay đổi theo thời gian:
$$e_c = -\frac{\Delta\Phi}{\Delta t}.$$
Nếu mạch kín có tổng điện trở $R$, cường độ dòng điện cảm ứng là $i_c = \frac{|e_c|}{R}$, và điện lượng chuyển qua tiết diện dây trong thời gian $\Delta t$ chỉ phụ thuộc vào **độ biến thiên từ thông đầu cuối** mà không phụ thuộc nhanh hay chậm:
$$q = i_c \Delta t = \frac{|\Delta\Phi|}{R}.$$
Còn để tìm chiều dòng điện cảm ứng bằng định luật Lenz, em cứ đi đúng 4 bước vàng không bao giờ sai: (1) Vẽ chiều $\vec{B}_0$ ban đầu xuyên qua khung; (2) Xem từ thông đang tăng hay giảm; (3) Vẽ $\vec{B}_c$ chống lại sự thay đổi đó (tăng thì $\vec{B}_c$ ngược chiều $\vec{B}_0$, giảm thì $\vec{B}_c$ cùng chiều $\vec{B}_0$); (4) Nắm bàn tay phải sao cho ngón cái chỉ theo $\vec{B}_c$, bốn ngón tay khum lại là chiều dòng $I_c$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một khung dây phẳng gồm $N = 50$ vòng dây, diện tích mỗi vòng là $S = 20\text{ cm}^2$, đặt trong từ trường đều sao cho **mặt phẳng khung dây** hợp với vectơ cảm ứng từ $\vec{B}$ một góc $30^\circ$. Cho cảm ứng từ giảm đều từ $0{,}4\text{ T}$ về $0$ trong khoảng thời gian $\Delta t = 0{,}05\text{ s}$. Tính độ lớn suất điện động cảm ứng xuất hiện trong khung.

**Cùng nghĩ trước khi làm.** Góc $30^\circ$ đề cho là góc của mặt phẳng khung dây hay của vectơ pháp tuyến $\vec{n}$?

:::step-walkthrough
::step{number="1" title="Tìm góc $\alpha = (\vec{n}, \vec{B})$ và đổi diện tích"}
Vì pháp tuyến $\vec{n}$ vuông góc với mặt phẳng khung dây nên khi mặt phẳng khung hợp với $\vec{B}$ góc $30^\circ$, thì $\alpha = 90^\circ - 30^\circ = 60^\circ$.
Đổi $S = 20\text{ cm}^2 = 20 \cdot 10^{-4}\text{ m}^2 = 2 \cdot 10^{-3}\text{ m}^2$.
::
::step{number="2" title="Tính độ biến thiên từ thông và suất điện động"}
Từ thông ban đầu: $\Phi_1 = N B_1 S \cos 60^\circ = 50 \cdot 0{,}4 \cdot 2 \cdot 10^{-3} \cdot 0{,}5 = 0{,}02\text{ Wb}$.
Từ thông lúc sau: $\Phi_2 = 0$.
Độ lớn suất điện động cảm ứng:
$$|e_c| = \frac{|\Delta\Phi|}{\Delta t} = \frac{0{,}02}{0{,}05} = 0{,}4\text{ V}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một khung dây kín gồm $N = 100$ vòng, diện tích mỗi vòng $S = 100\text{ cm}^2$, có tổng điện trở $R = 4\text{ }\Omega$, đặt cố định sao cho $\vec{B}$ vuông góc với mặt phẳng khung dây. Cảm ứng từ $B(t)$ biến thiên theo thời gian như sau: trong $0{,}2\text{ s}$ đầu tiên, $B$ tăng đều từ $0$ lên $0{,}6\text{ T}$; trong $0{,}3\text{ s}$ tiếp theo, $B$ giữ nguyên ở $0{,}6\text{ T}$; và trong $0{,}1\text{ s}$ cuối, $B$ giảm đều từ $0{,}6\text{ T}$ về $0$. Tính tổng nhiệt lượng tỏa ra trên khung dây trong cả $0{,}6\text{ s}$.

:::step-walkthrough
::step{number="1" title="Tính suất điện động và dòng điện trên từng giai đoạn"}
Vì $\vec{B}$ vuông góc mặt phẳng khung, $\alpha = 0^\circ$ ($\cos\alpha = 1$), $N S = 100 \cdot 100 \cdot 10^{-4} = 1\text{ m}^2$.
- Giai đoạn 1 ($t_1 = 0{,}2\text{ s}$): $|e_1| = N S \frac{\Delta B_1}{t_1} = 1 \cdot \frac{0{,}6}{0{,}2} = 3\text{ V} \Rightarrow i_1 = \frac{3}{4} = 0{,}75\text{ A}$.
- Giai đoạn 2 ($t_2 = 0{,}3\text{ s}$): $B$ không đổi nên $e_2 = 0 \Rightarrow i_2 = 0$.
- Giai đoạn 3 ($t_3 = 0{,}1\text{ s}$): $|e_3| = 1 \cdot \frac{0{,}6}{0{,}1} = 6\text{ V} \Rightarrow i_3 = \frac{6}{4} = 1{,}5\text{ A}$.
::
::step{number="2" title="Cộng nhiệt lượng tỏa ra trên từng đoạn (tuyệt đối không lấy trung bình dòng điện)"}
$$Q = i_1^2 R t_1 + i_2^2 R t_2 + i_3^2 R t_3 = 0{,}75^2 \cdot 4 \cdot 0{,}2 + 0 + 1{,}5^2 \cdot 4 \cdot 0{,}1 = 0{,}45 + 0{,}90 = 1{,}35\text{ J}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tổng điện lượng $q$ chạy qua khung trong giai đoạn 1 và giai đoạn 3 là bao nhiêu?"}
Ở giai đoạn 1: $q_1 = \frac{|\Delta\Phi_1|}{R} = \frac{0{,}6}{4} = 0{,}15\text{ C}$. Ở giai đoạn 3: $q_3 = \frac{0{,}6}{4} = 0{,}15\text{ C}$ (chạy theo chiều ngược lại). Nhận xét thú vị: điện lượng không hề phụ thuộc tốc độ tăng giảm nhanh hay chậm, nhưng nhiệt lượng tỏa ra ở giai đoạn 3 ($0{,}90\text{ J}$) lớn gấp đôi giai đoạn 1 ($0{,}45\text{ J}$) vì $B$ giảm nhanh gấp đôi làm công suất tỏa nhiệt $i^2 R$ tăng gấp $4$ lần.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Hai thanh ray kim loại song song đặt nằm ngang, cách nhau $l = 0{,}5\text{ m}$, nối một đầu với điện trở $R = 2\text{ }\Omega$ (bỏ qua điện trở ray và thanh). Toàn bộ hệ đặt trong từ trường đều thẳng đứng hướng xuống có $B = 0{,}8\text{ T}$. Đặt một thanh kim loại $MN$ (đầu $M$ ở ray trên, đầu $N$ ở ray dưới) vuông góc với hai ray, trượt không ma sát trên ray. Dùng lực kéo ngang $\vec{F}_k$ kéo thanh $MN$ trượt đều sang phải với vận tốc không đổi $v = 5\text{ m/s}$.
1) Xác định chiều và cường độ dòng điện cảm ứng qua thanh $MN$.
2) Tính độ lớn lực kéo $F_k$ và công suất cơ học của lực kéo.

:::method-compare
::method-tab{title="Góc nhìn 1: Định luật Faraday, Lenz và bàn tay trái"}
1) Trong thời gian $\Delta t$, thanh đi sang phải được $v\Delta t$, diện tích vòng mạch tăng thêm $\Delta S = l \cdot v \Delta t$:
$$|e_c| = \frac{B \Delta S}{\Delta t} = B l v = 0{,}8 \cdot 0{,}5 \cdot 5 = 2\text{ V} \Rightarrow I = \frac{2}{2} = 1\text{ A}.$$
Khi thanh dịch sang phải, từ thông hướng xuống qua mạch **tăng lên**. Theo định luật Lenz, $\vec{B}_c$ hướng **lên trên** để chống lại sự tăng đó. Áp dụng nắm tay phải thấy dòng chạy ngược chiều kim đồng hồ trong vòng mạch, tức đi từ $N$ lên $M$ qua thanh.
2) Dùng quy tắc bàn tay trái cho thanh $MN$ mang dòng từ $N$ lên $M$ trong $\vec{B}$ hướng xuống: lực từ $\vec{F}_t$ hướng **sang trái** (cản trở chuyển động sang phải), độ lớn $F_t = B I l = 0{,}8 \cdot 1 \cdot 0{,}5 = 0{,}4\text{ N}$.
Vì thanh trượt đều, lực kéo cân bằng lực từ: $F_k = 0{,}4\text{ N}$, và công suất lực kéo $\mathcal{P}_k = F_k \cdot v = 0{,}4 \cdot 5 = 2\text{ W}$.
::
::method-tab{title="Góc nhìn 2: Bảo toàn năng lượng (Công cơ học biến thành nhiệt Joule-Lenz)"}
Vì thanh trượt thẳng đều (động năng không đổi) và không có ma sát, toàn bộ công suất do lực kéo ngoài cung cấp phải biến hết thành công suất tỏa nhiệt trên điện trở $R$:
$$\mathcal{P}_k = \mathcal{P}_{\text{nhiệt}} = \frac{e_c^2}{R} = \frac{(Blv)^2}{R} = \frac{2^2}{2} = 2\text{ W}.$$
Từ $\mathcal{P}_k = F_k \cdot v$, suy ra ngay trong một dòng:
$$F_k = \frac{\mathcal{P}_k}{v} = \frac{B^2 l^2 v}{R} = \frac{0{,}8^2 \cdot 0{,}5^2 \cdot 5}{2} = 0{,}4\text{ N}.$$
Và chắc chắn lực từ luôn cản lại chuyển động kéo vì hệ không thể tự sinh thêm điện mà không tốn công cơ học.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Dòng điện xoay chiều, máy phát và máy biến áp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Nguồn gốc hình sin và độ lệch pha $\frac{\pi}{2}$:** Khi khung dây $N$ vòng quay đều với tốc độ góc $\omega$, góc giữa pháp tuyến $\vec{n}$ và $\vec{B}$ biến thiên đều $\alpha = \omega t + \varphi_0$, làm từ thông biến thiên điều hòa $\Phi(t) = \Phi_0 \cos(\omega t + \varphi_0)$ với $\Phi_0 = NBS$. Theo định luật Faraday, $e(t) = -\Phi'(t) = \omega \Phi_0 \sin(\omega t + \varphi_0) = E_0 \cos(\omega t + \varphi_0 - \frac{\pi}{2})$. Vì vậy suất điện động luôn **trễ pha $\frac{\pi}{2}$** so với từ thông (khi mặt phẳng khung song song với $\vec{B}$ thì $\Phi = 0$, nhưng chính lúc đó tốc độ cắt đường sức nhanh nhất nên $|e|$ đạt cực đại).
2. **Vì sao có $\sqrt{2}$ ở giá trị hiệu dụng?** Cường độ hiệu dụng $I = \frac{I_0}{\sqrt{2}}$ được định nghĩa sao cho dòng xoay chiều tỏa ra **cùng một nhiệt lượng** trên điện trở $R$ trong một chu kì với một dòng một chiều có độ lớn $I$.
3. **Vì sao tăng điện áp truyền tải lại giảm hao phí theo bình phương?** Để truyền đi công suất phát $\mathcal{P} = U I$ cố định, nếu dùng máy biến áp nâng điện áp $U$ lên $k$ lần thì dòng điện chạy trên dây $I = \frac{\mathcal{P}}{U}$ giảm đi $k$ lần. Công suất tỏa nhiệt hao phí trên đường dây $\Delta\mathcal{P} = I^2 R_{\text{dây}} = \frac{\mathcal{P}^2 R_{\text{dây}}}{U^2}$ nhờ đó giảm tới $k^2$ lần.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một dòng điện xoay chiều chạy qua điện trở thuần $R = 50\text{ }\Omega$ có biểu thức $i = 2\sqrt{2}\cos\left(100\pi t + \frac{\pi}{3}\right)\text{ (A)}$ (với $t$ tính bằng giây).
1) Xác định cường độ cực đại, cường độ hiệu dụng, tần số và số lần dòng điện đổi chiều trong mỗi giây.
2) Tính công suất tỏa nhiệt trung bình trên điện trở $R$.

:::step-walkthrough
::step{number="1" title="Đọc các thông số từ biểu thức tức thời"}
- Cường độ cực đại $I_0 = 2\sqrt{2}\text{ A}$; cường độ hiệu dụng $I = \frac{I_0}{\sqrt{2}} = 2\text{ A}$.
- Tần số góc $\omega = 100\pi\text{ rad/s} \Rightarrow$ tần số $f = \frac{\omega}{2\pi} = 50\text{ Hz}$ (chu kì $T = 0{,}02\text{ s}$).
- Trong mỗi chu kì dòng điện đổi chiều $2$ lần, nên trong $1\text{ s}$ dòng điện đổi chiều $2f = 100$ lần.
::
::step{number="2" title="Tính công suất tỏa nhiệt bằng giá trị hiệu dụng"}
$$\mathcal{P} = I^2 R = 2^2 \cdot 50 = 200\text{ W}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trạm phát điện truyền đi công suất không đổi $\mathcal{P} = 100\text{ kW}$ trên đường dây tải điện có tổng điện trở $R_{\text{dây}} = 10\text{ }\Omega$.
1) Nếu phát điện ở điện áp hiệu dụng $U_1 = 5\text{ kV}$, tính công suất hao phí trên đường dây và hiệu suất truyền tải.
2) Nếu đặt ở nơi phát một máy biến áp lí tưởng có tỉ số vòng dây $\frac{N_2}{N_1} = 4$ để nâng điện áp lên $U_2$ rồi mới truyền đi, công suất hao phí trên đường dây giảm đi bao nhiêu lần và hiệu suất truyền tải mới bằng bao nhiêu phần trăm?

:::step-walkthrough
::step{number="1" title="Tính hao phí ở mức điện áp $U_1 = 5\text{ kV}$"}
Đổi $\mathcal{P} = 10^5\text{ W}$, $U_1 = 5000\text{ V}$.
Cường độ dòng điện trên dây: $I_1 = \frac{\mathcal{P}}{U_1} = \frac{10^5}{5000} = 20\text{ A}$.
Công suất hao phí: $\Delta\mathcal{P}_1 = I_1^2 R_{\text{dây}} = 20^2 \cdot 10 = 4000\text{ W} = 4\text{ kW}$.
Hiệu suất truyền tải: $H_1 = 1 - \frac{\Delta\mathcal{P}_1}{\mathcal{P}} = 1 - \frac{4}{100} = 96\%$.
::
::step{number="2" title="Nâng điện áp qua máy biến áp lên $4$ lần"}
Theo công thức máy biến áp lí tưởng: $U_2 = U_1 \frac{N_2}{N_1} = 5 \cdot 4 = 20\text{ kV}$.
Khi $U$ tăng $4$ lần, công suất hao phí giảm $4^2 = 16$ lần:
$$\Delta\mathcal{P}_2 = \frac{4000}{16} = 250\text{ W} = 0{,}25\text{ kW}.$$
Hiệu suất truyền tải mới: $H_2 = 1 - \frac{0{,}25}{100} = 99{,}75\%$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu cuộn thứ cấp $N_2$ lỡ bị quấn ngược $k$ vòng thì sao?"}
Khi $k$ vòng dây bị quấn ngược chiều so với $(N_2 - k)$ vòng còn lại, suất điện động của $k$ vòng ngược sẽ triệt tiêu với suất điện động của $k$ vòng thuận. Vì vậy số vòng dây có tác dụng sinh điện áp chỉ còn $N_2 - 2k$ vòng (mỗi vòng quấn ngược làm hụt đi $2$ vòng hiệu dụng).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một mạch điện cho dòng điện xoay chiều có cường độ hiệu dụng $I_{\text{gốc}} = 4\text{ A}$ đi qua một diode lí tưởng (chỉ cho dòng điện đi qua ở nửa chu kì dương, chặn hoàn toàn nửa chu kì âm) rồi đi qua điện trở $R$. Mặt khác, một khung dây đặt trong từ trường biến thiên tạo ra dòng điện xung vuông tuần hoàn chu kì $T = 0{,}6\text{ s}$: trong $0{,}2\text{ s}$ đầu dòng không đổi bằng $3\text{ A}$, trong $0{,}3\text{ s}$ giữa dòng bằng $0$, trong $0{,}1\text{ s}$ cuối dòng không đổi bằng $-6\text{ A}$. Tìm giá trị hiệu dụng của dòng điện sau diode ($I_{\text{diode}}$) và của dòng xung vuông ($I_{\text{xung}}$).

:::method-compare
::method-tab{title="Góc nhìn 1: Định nghĩa tác dụng nhiệt $I_{\text{hd}}^2 R T = Q_{\text{1 chu kì}}$"}
1) Với mạch chỉnh lưu nửa chu kì qua diode:
Trong một chu kì $T$, nửa đầu chạy bình thường nên tỏa ra đúng $\frac{1}{2}$ nhiệt lượng của dòng xoay chiều gốc, nửa sau bị chặn nên tỏa nhiệt bằng $0$:
$$I_{\text{diode}}^2 R T = \frac{1}{2} I_{\text{gốc}}^2 R T \Rightarrow I_{\text{diode}} = \frac{I_{\text{gốc}}}{\sqrt{2}} = \frac{4}{\sqrt{2}} = 2\sqrt{2}\text{ A}.$$
2) Với dòng xung vuông chu kì $T = 0{,}6\text{ s}$:
$$I_{\text{xung}}^2 R \cdot 0{,}6 = (3^2 R \cdot 0{,}2) + 0 + ((-6)^2 R \cdot 0{,}1).$$
Chia hai vế cho $R$:
$$0{,}6\, I_{\text{xung}}^2 = 1{,}8 + 3{,}6 = 5{,}4 \Rightarrow I_{\text{xung}}^2 = 9 \Rightarrow I_{\text{xung}} = 3\text{ A}.$$
::
::method-tab{title="Góc nhìn 2: Kiểm chứng nhanh tỉ trọng bình phương theo thời gian"}
Giá trị hiệu dụng chính là **căn bậc hai của trung bình bình phương theo thời gian** (Root Mean Square):
- Dòng qua diode có bình phương bằng $0$ trong $50\%$ thời gian, nên trung bình bình phương chỉ còn một nửa ($I_{\text{diode}} = \frac{I_{\text{gốc}}}{\sqrt{2}}$).
- Dòng xung vuông ở ví dụ trên tương ứng đúng với bài đồ thị $B(t)$ ở Dạng 2 (Ví dụ 2): $I_{\text{xung}} = \sqrt{\frac{3^2 \cdot 0{,}2 + 6^2 \cdot 0{,}1}{0{,}6}} = 3\text{ A}$, tỏa ra đúng $Q = 3^2 \cdot 4 \cdot 0{,}6 = 21{,}6\text{ J}$ (nếu $I$ gấp 4 lần ví dụ trước).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Điện từ trường và sóng điện từ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Không gian có từ trường biến thiên sẽ sinh ra điện trường xoáy bao quanh, và ngược lại điện trường biến thiên sẽ sinh ra từ trường. Hai trường này tự nuôi nhau lan truyền thành sóng điện từ với tốc độ ánh sáng $c \approx 3 \cdot 10^8\text{ m/s}$ trong chân không (bước sóng $\lambda = \frac{c}{f}$).
Để không bao giờ lẫn lộn giữa phương và pha của sóng điện từ, em nhớ đúng hai câu ngắn:
- **Về không gian: Vuông phương theo tam diện thuận.** Ba vectơ $\vec{E}$, $\vec{B}$, $\vec{v}$ đôi một vuông góc nhau. Xòe bàn tay phải đặt theo chiều $\vec{E}$ rồi nắm các ngón tay xoay $90^\circ$ sang chiều $\vec{B}$ thì ngón cái chỉ chiều truyền sóng $\vec{v}$ (hoặc đặt bàn tay phải hứng $\vec{B}$ hướng vào lòng bàn tay, ngón cái chỉ theo $\vec{E}$, bốn ngón tay chỉ chiều truyền sóng $\vec{v}$).
- **Về thời gian: Luôn cùng pha.** Tại một điểm trên phương truyền sóng, $E$ và $B$ biến thiên cùng tần số, cùng đạt cực đại dương, cùng về $0$ và cùng đổi chiều ở cùng một thời điểm: $\frac{E}{E_0} = \frac{B}{B_0}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một sóng điện từ có tần số $f = 100\text{ MHz}$ lan truyền trong chân không (lấy $c = 3 \cdot 10^8\text{ m/s}$). Tính bước sóng $\lambda$ của sóng này. Tại điểm $M$ trên phương truyền sóng, vào thời điểm cường độ điện trường có độ lớn bằng nửa giá trị cực đại $0{,}5 E_0$ thì cảm ứng từ tại $M$ có độ lớn bằng bao nhiêu phần giá trị cực đại $B_0$?

:::step-walkthrough
::step{number="1" title="Tính bước sóng $\lambda$"}
Đổi $f = 100\text{ MHz} = 100 \cdot 10^6\text{ Hz} = 10^8\text{ Hz}$.
$$\lambda = \frac{c}{f} = \frac{3 \cdot 10^8}{10^8} = 3\text{ m}.$$
::
::step{number="2" title="Dùng tính chất cùng pha theo thời gian"}
Vì điện trường và từ trường luôn dao động **cùng pha** với nhau nên $\frac{B}{B_0} = \frac{E}{E_0} = 0{,}5$. Cảm ứng từ lúc này đúng bằng $0{,}5 B_0$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một sóng điện từ lan truyền theo phương nằm ngang từ Tây sang Đông. Tại điểm $M$ vào một thời điểm nào đó, vectơ cường độ điện trường $\vec{E}$ đang có hướng thẳng đứng từ dưới lên trên. Hỏi tại thời điểm đó vectơ cảm ứng từ $\vec{B}$ đang hướng về phía nào?

:::step-walkthrough
::step{number="1" title="Dùng quy tắc nắm bàn tay phải (hoặc tam diện thuận $(\vec{E}, \vec{B}, \vec{v})$)"}
Đặt bàn tay phải mở thẳng sao cho bốn ngón tay chỉ chiều truyền sóng $\vec{v}$ (từ Tây sang Đông, tức hướng sang phải), ngón cái choãi $90^\circ$ chỉ chiều vectơ $\vec{E}$ (thẳng đứng lên trên).
::
::step{number="2" title="Đọc hướng xuyên vào lòng bàn tay"}
Lúc này lòng bàn tay phải đang hướng về phía trước (quay về hướng Bắc) để hứng đường sức $\vec{B}$ đi từ Bắc vào Nam, hay theo góc quay từ $\vec{E}$ (lên trên) sang $\vec{B}$ để ngón cái xoay được sang Đông (sang phải) thì $\vec{B}$ phải hướng về phía **Nam**!
Kiểm tra lại bằng tay phải: đặt ngón trỏ hướng Lên ($\vec{E}$), ngón giữa hướng Nam ($\vec{B}$ - tức hướng ra phía em nhìn bản đồ nếu Bắc ở trên, Đông bên phải, Nam ở dưới/phía trước), ngón cái sẽ chỉ đúng sang Đông (bên phải). Vậy $\vec{B}$ hướng về phía **Nam**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi $\vec{E}$ đảo chiều hướng xuống dưới thì $\vec{B}$ hướng về đâu?"}
Vì $\vec{E}$ và $\vec{B}$ cùng pha và chiều truyền sóng $\vec{v}$ không đổi (vẫn từ Tây sang Đông), khi $\vec{E}$ đảo chiều xuống dưới thì $\vec{B}$ cũng đồng thời đảo chiều hướng về phía **Bắc** để giữ nguyên tam diện thuận.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai về ứng dụng cảm ứng điện từ và sóng điện từ).** Xét bốn phát biểu sau:

- a) Bếp từ làm nóng thức ăn nhờ dòng điện cảm ứng (dòng Foucault) sinh ra trực tiếp ở đáy nồi có tính chất từ, chứ không phải đốt nóng mặt kính rồi truyền nhiệt lên nồi.
- b) Trong đàn guitar điện, cuộn dây cảm biến (pickup) phát hiện rung động của dây đàn bằng thép nhờ từ thông xuyên qua cuộn dây biến thiên khi dây thép bị từ hóa dao động gần cuộn dây.
- c) Khi sóng điện từ truyền qua không khí, tại một điểm bất kì cường độ điện trường và cảm ứng từ vuông pha nhau nên khi $E$ đạt cực đại thì $B = 0$.
- d) Sóng điện từ là sóng ngang và có thể truyền được trong chân không, còn sóng âm không truyền được trong chân không.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra cơ chế vật lí từng ứng dụng"}
- Ý a) Đúng. Mặt kính bếp từ chỉ nóng lên một phần do nhiệt truyền ngược lại từ đáy nồi.
- Ý b) Đúng. Dây đàn bằng thép (sắt từ) nằm trong từ trường của nam châm nhỏ bên trong pickup; khi dây rung, từ trường tổng hợp qua cuộn dây biến thiên tạo ra suất điện động cảm ứng đúng bằng tần số rung của dây đàn.
- Ý c) Sai. Đây là bẫy kinh điển: $\vec{E}$ và $\vec{B}$ **vuông phương** trong không gian, nhưng **cùng pha** về thời gian, nên khi $E$ cực đại thì $B$ cũng đạt cực đại.
- Ý d) Đúng. Cả $\vec{E}$ và $\vec{B}$ đều vuông góc với phương truyền $\vec{v}$ nên là sóng ngang, và tự cảm ứng nhau truyền qua chân không.
::
::method-tab{title="Góc nhìn 2: Liên hệ năng lượng sóng điện từ"}
Một cách tự kiểm chứng cho ý c): mật độ năng lượng điện trường tỉ lệ với $E^2$ và mật độ năng lượng từ trường tỉ lệ với $B^2$. Trong sóng điện từ tự do đang lan truyền, hai phần năng lượng này luôn bằng nhau ở mọi thời điểm ($E$ tăng thì $B$ cùng tăng, $E = 0$ thì $B = 0$), khác hoàn toàn với mạch dao động tụ điện và cuộn cảm đứng yên.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 3 chiếm tỉ trọng điểm rất lớn trong đề THPT 2025 và dễ gài bẫy ở các chi tiết nhỏ về góc, chiều và pha. Em hãy ghi nhớ bốn điểm rà soát nhanh dưới đây:

::trap-alert{title="Vướng 1: Nhầm góc alpha giữa sin (lực từ) và cos (từ thông)"}
Trong công thức lực từ $F = BIL\sin\alpha$, $\alpha$ là góc giữa đoạn dây dẫn và $\vec{B}$, nên dùng $\sin\alpha$ (vuông góc thì lực lớn nhất). Trong công thức từ thông $\Phi = NBS\cos\alpha$, $\alpha$ lại là góc giữa **vectơ pháp tuyến $\vec{n}$** và $\vec{B}$, nên dùng $\cos\alpha$. Nếu đề nói "mặt phẳng khung dây hợp với $\vec{B}$ một góc $30^\circ$", phải lấy $\alpha = 90^\circ - 30^\circ = 60^\circ$ rồi mới tính $\cos 60^\circ$. Quên trừ $90^\circ$ là lỗi mất điểm nhiều nhất chương này.
::

::trap-alert{title="Vướng 2: Đọc ngược tăng hay giảm số chỉ cân điện tử đo cảm ứng từ B"}
Khi gặp bài thí nghiệm cân điện tử trong Phần II Đúng/Sai, bước đầu tiên luôn phải gạch chân xem **cái gì đang đặt trên đĩa cân**. Nếu nam châm đặt trên cân, khung dây kẹp cố định bên ngoài, và quy tắc bàn tay trái cho thấy từ trường đẩy khung dây hướng **lên**, thì theo định luật III Newton khung dây ép ngược xuống nam châm một lực hướng **xuống**, làm số chỉ cân **tăng lên**. Đừng bao giờ suy đoán cảm tính mà không xét rõ vật nào nằm trên đĩa cân.
::

::trap-alert{title="Vướng 3: Thay nhầm giá trị cực đại vào công thức công suất và thông số 220 V"}
Các vôn kế, ampe kế xoay chiều và nhãn thông số trên thiết bị gia dụng ($220\text{ V}, 50\text{ Hz}$) đều ghi giá trị **hiệu dụng** ($U = 220\text{ V}$, còn điện áp cực đại $U_0 = 220\sqrt{2} \approx 311\text{ V}$). Khi tính công suất tỏa nhiệt $\mathcal{P} = I^2 R$, phải lấy giá trị hiệu dụng $I = \frac{I_0}{\sqrt{2}}$; nếu thay nhầm $I_0$ vào thì kết quả sai gấp đôi. Ngoài ra, đừng quên nhân số vòng dây $N$ khi tính từ thông, suất điện động hay lực từ lên khung nhiều vòng.
::

::trap-alert{title="Vướng 4: Nhầm 'vuông phương' thành 'vuông pha' trong sóng điện từ"}
Trong sóng điện từ, $\vec{E}$ và $\vec{B}$ luôn vuông góc với nhau về **phương trong không gian**, nhưng luôn **cùng pha** với nhau về mặt **thời gian**. Hãy kiểm tra ngay bằng biểu thức $\frac{E}{E_0} = \frac{B}{B_0}$ chứ không phải hệ thức vuông pha bình phương cộng lại bằng $1$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng nội dung tương tác và kiểm soát chuẩn GDPT 2018 cho Chương 3 Vật lí 12:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:**
  - `ComarkMarkdownRenderer`: bảng GFM đối chiếu quy tắc bàn tay trái và nắm tay phải, bảng công thức dòng điện xoay chiều (tức thời, cực đại, hiệu dụng), `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`.
  - `StemMarkdownRenderer`: hỗ trợ `\Phi`, `\vec{B}`, `\vec{n}`, `\Delta\Phi`, phân số và căn thức. Lưu ý bảng `STEM_LATEX_SYMBOL_MAP` trong `stem-math-tokens.ts` hiện chưa ánh xạ `\odot`, `\otimes`, `\mathcal{E}`, `\mathcal{P}` và dấu đạo hàm `\Phi'(t)`.
  - `math-3d`: chỉ vẽ được khung dây wireframe tĩnh, chưa có đầu mũi tên vectơ 3D, mặt phẳng bán trong suốt cho khung dây, vectơ pháp tuyến $\vec{n}$ hay mô hình sóng điện từ $(\vec{E}, \vec{B}, \vec{v})$.
- **Mẫu trình bày nội dung tối ưu cần đưa vào bài học:**
  1. Bộ kí hiệu 3D thống nhất $\odot$ (đầu mũi tên hướng ra) và $\otimes$ (đuôi mũi tên đi vào) minh họa bằng chiếc mũi tên bắn cung.
  2. Thẻ đối chiếu góc $\alpha$ của Lực từ ($\sin\alpha$ với dây) đặt cạnh Từ thông ($\cos\alpha$ với pháp tuyến $\vec{n}$).
  3. Sơ đồ 4 bước vàng áp dụng định luật Lenz ($\vec{B}_0 \to$ tăng/giảm $\to \vec{B}_c \to$ nắm tay phải đọc $I_c$).
  4. Mô phỏng trực quan cân dòng điện tách rõ 2 vật (Nam châm trên cân và Khung dây trên giá cố định) kèm cặp lực trực đối định luật III Newton.
- **Khối mới đề xuất cần xây dựng hoặc nâng cấp:**
  - **Nâng cấp parser LaTeX (`stem-math-tokens.ts`, P0):** Bổ sung `\odot`, `\otimes`, `\mathcal{E}`, `\mathcal{P}`, `\Phi'(t)`.
  - **Fence mới `physics-3d-em` (P0):** Hỗ trợ 4 cảnh xoay 3D tương tác: `wire_force_3d`, `rotating_coil_flux`, `sliding_rod_rails`, `em_wave_3d`.
  - **Fence mới `physics-field-2d` (P0):** Mặt cắt 2D có lưới $\odot / \otimes$ cho cân dòng điện, hai thanh ray nghiêng góc $\beta$ và khung dây quay nhìn từ trục.
  - **Khối MDC mới `::experiment-lab-card` (P0):** Dành cho bài thực hành bắt buộc đo độ lớn cảm ứng từ $B$ bằng cân dòng điện (bảng 5 cặp $(I_i, \Delta F_i)$ hoặc $(I_i, \Delta m_i)$, đồ thị tuyến tính $\Delta F(I)$ suy ra $B = \frac{\text{hệ số góc}}{NL}$).

````markdown
```physics-3d-em
{
  "scene": "sliding_rod_rails",
  "railTiltDeg": 0,
  "magneticField": { "dir": [0, 0, -1], "label": "\\vec{B}", "symbol2D": "otimes" },
  "rod": {
    "label": "MN",
    "velocityDir": [1, 0, 0],
    "inducedCurrentDir": [0, 1, 0],
    "magneticForceDir": [-1, 0, 0],
    "pullForceDir": [1, 0, 0]
  },
  "resistor": { "label": "R = 2\\,\\Omega" },
  "cameraAzimuthDeg": 38,
  "cameraElevationDeg": 28
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 đ) | Chiếm $25\%$ đến $30\%$ số câu; trọng điểm ở Phần II Đúng/Sai thí nghiệm cân đo $B$ và Phần III cảm ứng điện từ, thanh trượt, dòng xoay chiều | NB đến VDC | Nền tảng nghiên cứu chuyển động hạt tích điện trong thí nghiệm hạt nhân |
| ĐGNL HSA | Tư duy không gian 3D ($\vec{F}, \vec{B}, \vec{I}_c$, sóng điện từ), đồ thị $B(t) \to e_c(t)$ và lực Lorentz mở rộng | TH đến VDC | Quỹ đạo tròn $R = \frac{mv}{|q|B}$ trong khối phổ kế |
| ĐGNL V-ACT | Ứng dụng đời sống (bếp từ, sạc không dây, guitar điện, phanh điện từ, máy biến áp) | TH đến VD | Đọc hiểu liên ngành công nghệ |
| ĐGTD TSA | Thanh trượt trên ray nghiêng, nhiệt lượng từ đồ thị $B(t)$ gấp khúc, truyền tải điện năng nâng cấp hiệu suất | VD đến VDC | Tối ưu hệ thống điện |

- **Ma trận sinh đề biến thể:**
  - **Nhóm A (NB, 4 câu):** Đặc điểm đường sức từ, chiều lực từ bàn tay trái, khái niệm từ thông và định luật Lenz, đọc $I_0, I, f$ từ biểu thức xoay chiều, nguyên lí máy biến áp, tính chất sóng điện từ.
  - **Nhóm B (TH, 5 câu):** Lực từ $F = BIL\sin\alpha$, suất điện động cảm ứng khi $B$ tăng giảm đều, tỉ số vòng dây máy biến áp và công suất hao phí đường dây, công suất tỏa nhiệt dòng xoay chiều qua $R$.
  - **Nhóm C (VD, 4 câu Phần II Đúng/Sai chuẩn THPT 2025):** (1) Thí nghiệm đo cảm ứng từ $B$ bằng cân điện tử đặt nam châm chữ U; (2) Khung dây quay đều tạo dòng xoay chiều hoặc đọc $e(t)$ trên dao động kí; (3) Nguyên lí bếp từ, guitar điện, máy phát kết hợp truyền tải điện.
  - **Nhóm D (VDC, 3 câu Phần III Trả lời ngắn):** Thanh dẫn trượt đều trên hai ray nghiêng tìm vận tốc giới hạn hoặc dòng điện; tính nhiệt lượng tỏa ra từ đồ thị $B(t)$ gấp khúc; truyền tải điện thay đổi tỉ số máy biến áp tìm hiệu suất mới.

### Điểm mù kỹ thuật cần lưu ý

1. **Ranh giới giữa GDPT 2018 và kho đề thi cũ 2006 về Dòng điện xoay chiều:** Ngân hàng đề cũ tràn ngập mạch RLC nối tiếp, cộng hưởng $Z_L = Z_C$, cực trị $C, L, \omega$ biến thiên và đồ thị $u_R, u_L, u_C$. Chương trình GDPT 2018 **đã bỏ hoàn toàn** mảng mạch RLC này khỏi Vật lí 12 lõi. Cần gắn quy tắc kiểm duyệt CMS chặn các câu hỏi RLC lệch chuẩn khỏi lộ trình THPT 2025 lõi.
2. **Học sinh yếu hình học không gian 3D trên màn hình điện thoại:** Trên màn hình 375px phẳng, hình vẽ mũi tên xiên $45^\circ$ dễ gây hiểu nhầm hướng. Khối `physics-3d-em` cần hỗ trợ xoay tương tác nhẹ bằng ngón tay hoặc chuyển nhanh sang góc chiếu 2D dùng $\odot / \otimes$.
3. **Lực Lorentz ($f = |q|vB\sin\alpha$) và khối phổ kế (Mass Spectrometer):** Đã giảm tải khỏi phần lõi nhiều bộ sách, nhưng đề ĐGNL HSA, TSA và HSG vẫn khai thác mạnh quỹ đạo tròn bán kính $R = \frac{mv}{|q|B}$ của hạt $\alpha$, proton, electron. Cần tách thành bài mở rộng gắn nhãn rõ "Mở rộng cho ĐGNL và HSG".
4. **Tính giá trị hiệu dụng của dòng xung không sin từ đồ thị $B(t)$ răng cưa:** Dòng điện xung vuông bậc thang không đối xứng là dạng phân hóa mới nổi rất hay, đòi hỏi học sinh tính trung bình bình phương theo thời gian $I_{\text{hd}} = \sqrt{\frac{I_1^2 t_1 + I_2^2 t_2}{t_1 + t_2}}$.
5. **Khử từ trường Trái Đất và sai số dây nối trong bài đo $B$:** Ở câu Phần II Đúng/Sai thực nghiệm, lưu ý thao tác bật/tắt dòng điện và đảo chiều dòng lấy trung bình $\frac{|F_1| + |F_2|}{2}$ để triệt tiêu sai số hệ thống.
