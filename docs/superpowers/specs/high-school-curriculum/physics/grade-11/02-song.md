---
topicId: phys-11-ch2-waves
subject: physics
grade: 11
chapterNumber: 2
title: Sóng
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
  - phys-11-ch1-oscillations
unlocks:
  - phys-12-ch3-magnetic-field-induction
  - phys-12-ch4-nuclear-physics
---

# Chương 2: Sóng

## 1. Bắt đầu nhẹ nhàng: Mọi con sóng quanh ta đều nói cùng một ngôn ngữ

Từ sóng nước lăn tăn ngoài hồ, tiếng nhạc từ loa, mạng Wi-Fi cho đến ánh sáng mặt trời và tia X trong bệnh viện, thoạt nhìn chúng chẳng liên quan gì đến nhau. Thế nhưng điểm hay nhất của Chương 2 Vật lí 11 theo chương trình mới là gom cả sóng cơ và sóng điện từ vào chung một bức tranh thống nhất. Khi hiểu được quy luật của một sợi dây đang rung, em sẽ hiểu ngay tại sao tai nghe chống ồn khử được tiếng động cơ máy bay, hay vì sao tia sáng đi qua hai khe hẹp lại tạo thành những dải vân sáng tối xen kẽ.

Để bắt đầu thật tự nhiên, hãy nhớ cảnh "làn sóng người" trên khán đài sân vận động:

- **Vật chất tại chỗ, năng lượng truyền đi:** Mỗi cổ động viên chỉ đứng lên rồi ngồi xuống ngay tại đúng chiếc ghế của mình (dao động quanh vị trí cân bằng), không ai chạy dọc theo hàng ghế cả. Thế nhưng nhìn từ xa, ta lại thấy một ngọn sóng chạy vòng quanh sân rất nhanh (lan truyền pha và năng lượng).
- **Bước sóng $\lambda$ là khoảng cách đồng điệu:** Đó là khoảng cách giữa hai cổ động viên gần nhau nhất đang cùng giơ tay cao hết cỡ tại cùng một thời điểm, và cũng chính là quãng đường ngọn sóng chạy được trong đúng một chu kì $T$ ($\lambda = vT = \frac{v}{f}$).
- **Sóng dừng là hai đoàn sóng đi ngược chiều nhau gặp lại:** Khi sóng chạy tới đầu dây cố định rồi phản xạ quay lại, sóng tới và sóng phản xạ gặp nhau tạo ra những điểm đứng yên mãi (nút sóng) và những điểm rung mạnh hết cỡ (bụng sóng) giống như dây đàn guitar đang gảy.

Chỉ cần giữ vững ba hình ảnh trên, em đã có sẵn chiếc chìa khóa trực giác để bước vào bốn dạng bài cốt lõi của toàn chương.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều hợp nhất sóng cơ, sóng điện từ, giao thoa khe Young và sóng dừng vào cùng một chương, dùng thống nhất đơn vị SI: $\lambda$ ($\text{m}$, ánh sáng dùng $\mu\text{m} = 10^{-6}\text{ m}$ hoặc $\text{nm} = 10^{-9}\text{ m}$), $v$ ($\text{m/s}$, sóng điện từ trong chân không truyền với $c \approx 3 \cdot 10^8\text{ m/s}$), cường độ sóng $I = \frac{\mathcal{P}}{S}$ ($\text{W/m}^2$). Mẹo đơn vị nhất quán cho khe Young: nếu $a$ tính bằng $\text{mm}$, $D$ tính bằng $\text{m}$, $\lambda$ tính bằng $\mu\text{m}$ thì khoảng vân $i = \frac{\lambda D}{a}$ tự động ra ngay đơn vị $\text{mm}$.

- **Kết nối tri thức (KNTT):** Gồm 6 bài, gộp sóng nước và giao thoa ánh sáng khe Young vào chung bài Giao thoa sóng, kèm bài thực hành đo tần số sóng âm bằng dao động kí.
- **Chân trời sáng tạo (CTST):** Gồm 5 bài, đưa rõ phương trình truyền sóng $u(x,t) = A\cos\left(\frac{2\pi}{T}t - \frac{2\pi}{\lambda}x\right)$ và công thức cường độ sóng cầu $I = \frac{\mathcal{P}}{4\pi r^2}$.
- **Cánh diều (CD):** Gồm 4 bài lớn và bài thực hành đo tốc độ truyền âm bằng ống cộng hưởng sóng dừng cột khí.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đọc phần **Hiểu gốc vấn đề** ở mỗi dạng trước để thấy công thức tự nhiên sinh ra từ hình ảnh sóng, rồi lần lượt thử sức từ Ví dụ 1 lên Ví dụ 3.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Đại cương sóng, đồ thị sợi dây và thang sóng điện từ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một điểm nằm phía sau trên đường truyền sóng luôn lặp lại đúng động tác của điểm phía trước, nhưng bị trễ hơn một khoảng thời gian $\Delta t = \frac{d}{v}$. Khoảng trễ thời gian đó quy đổi sang góc pha thành độ lệch pha $\Delta\varphi = \omega \Delta t = \frac{2\pi d}{\lambda}$. Vì vậy cứ cách nhau đúng một bước sóng $\lambda$ thì hai điểm lại dao động đồng bộ hệt nhau (cùng pha), còn cách nhau $\frac{\lambda}{2}$ thì luôn lên xuống ngược chiều (ngược pha).

Khi gặp hình ảnh sợi dây $(u - x)$ tại một thời điểm, em không cần vội viết phương trình đạo hàm để đoán một điểm đang đi lên hay đi xuống. Hãy dùng mẹo "đẩy ngọn sóng": tưởng tượng kéo nhẹ cả đường sóng dịch một chút theo chiều truyền sóng; điểm nào trên sợi dây nằm dưới đường sóng vừa dịch chuyển thì ngay khoảnh khắc tiếp theo nó phải **đi lên**, còn nằm trên đường vừa dịch thì nó đang **đi xuống**.

Với sóng điện từ (từ sóng vô tuyến dài hàng ki-lô-mét đến tia gamma ngắn hơn kích thước nguyên tử), bản chất đều là điện trường và từ trường biến thiên lan truyền với cùng tốc độ $c \approx 3 \cdot 10^8\text{ m/s}$ trong chân không. Bước sóng càng ngắn thì tần số $f = \frac{c}{\lambda}$ càng cao và khả năng đâm xuyên càng mạnh.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một người quan sát trên mặt hồ thấy khoảng cách giữa $5$ ngọn sóng liên tiếp là $12\text{ m}$ và một chiếc phao nhỏ nhô lên cao nhất $10$ lần trong $18\text{ s}$. Tính bước sóng $\lambda$, tần số $f$ và tốc độ truyền sóng trên mặt hồ. Ngoài ra, một đài phát thanh phát sóng vô tuyến tần số $100\text{ MHz}$ vào không khí ($c = 3 \cdot 10^8\text{ m/s}$) sẽ có bước sóng bằng bao nhiêu?

:::step-walkthrough
::step{number="1" title="Đếm đúng số khoảng bước sóng và số chu kì"}
Giữa $5$ ngọn sóng liên tiếp chỉ có $5 - 1 = 4$ khoảng bước sóng, nên $4\lambda = 12\text{ m} \Rightarrow \lambda = 3\text{ m}$.
Tương tự, giữa $10$ lần phao nhô lên cao nhất liên tiếp chỉ có $10 - 1 = 9$ chu kì, nên $9T = 18\text{ s} \Rightarrow T = 2\text{ s}$, suy ra $f = \frac{1}{T} = 0{,}5\text{ Hz}$.
::
::step{number="2" title="Tính tốc độ truyền sóng và bước sóng vô tuyến"}
Tốc độ truyền sóng mặt hồ: $v = \lambda f = 3 \cdot 0{,}5 = 1{,}5\text{ m/s}$.
Với sóng điện từ tần số $100\text{ MHz} = 10^8\text{ Hz}$, bước sóng là $\lambda_{\text{vô tuyến}} = \frac{c}{f} = \frac{3 \cdot 10^8}{10^8} = 3\text{ m}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một nguồn âm nhỏ đặt tại $O$ phát sóng cầu đẳng hướng ra không gian với công suất không đổi $\mathcal{P} = 4\pi \cdot 10^{-2}\text{ W}$ (bỏ qua sự hấp thụ của không khí).
1) Tính cường độ âm tại điểm $M$ cách nguồn $r_1 = 2\text{ m}$.
2) Điểm $N$ có cường độ âm nhỏ hơn tại $M$ đúng $9$ lần thì $N$ cách nguồn bao xa, và biên độ dao động của phần tử không khí tại $N$ giảm mấy lần so với tại $M$?

:::step-walkthrough
::step{number="1" title="Tính cường độ âm tại M trên mặt cầu bán kính r1"}
Năng lượng tỏa đều ra mặt cầu diện tích $S = 4\pi r_1^2$:
$$I_1 = \frac{\mathcal{P}}{4\pi r_1^2} = \frac{4\pi \cdot 10^{-2}}{4\pi \cdot 2^2} = 2{,}5 \cdot 10^{-3}\text{ W/m}^2.$$
::
::step{number="2" title="Dùng tỉ lệ nghịch bình phương khoảng cách để tìm r2 và biên độ"}
Vì $I \propto \frac{1}{r^2}$, khi $I$ giảm $9$ lần thì khoảng cách tăng $\sqrt{9} = 3$ lần, suy ra $r_2 = 3 \cdot 2 = 6\text{ m}$.
Mặt khác năng lượng sóng tỉ lệ với bình phương biên độ ($I \propto A^2$), nên khi $I$ giảm $9$ lần thì biên độ tại $N$ giảm $\sqrt{9} = 3$ lần so với tại $M$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thang sóng điện từ xếp theo bước sóng giảm dần"}
Sóng vô tuyến ($> 1\text{ mm}$) $\to$ Vi sóng $\to$ Tia hồng ngoại ($760\text{ nm}$ đến $1\text{ mm}$) $\to$ Ánh sáng nhìn thấy (Đỏ $760\text{ nm}$ đến Tím $380\text{ nm}$) $\to$ Tia tử ngoại $\to$ Tia X $\to$ Tia gamma ($< 10^{-11}\text{ m}$). Chiều bước sóng giảm dần cũng chính là chiều tần số và năng lượng tăng dần.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một sóng cơ hình sin truyền theo chiều dương trục $Ox$ với bước sóng $\lambda = 24\text{ cm}$, biên độ $A = 4\text{ cm}$, tốc độ truyền sóng $v = 48\text{ cm/s}$. Xét phương trình dao động của phần tử tại $O$ là $u_O = 4\cos(4\pi t)\text{ cm}$. Tại thời điểm $t = 0$, xét hai phần tử $M$ ($x_M = 4\text{ cm}$) và $N$ ($x_N = 10\text{ cm}$). Hãy xác định chiều chuyển động của $M$ tại $t = 0$, khoảng cách hình học $MN$ tại $t = 0$, và tỉ số giữa tốc độ dao động cực đại của phần tử với tốc độ truyền sóng.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng độ lệch pha và quy tắc đẩy ngọn sóng"}
Độ trễ pha của $M$ so với nguồn $O$: $\Delta\varphi_M = \frac{2\pi x_M}{\lambda} = \frac{2\pi \cdot 4}{24} = \frac{\pi}{3}$, nên tại $t = 0$ pha của $M$ là $-\frac{\pi}{3}$.
Suy ra tại $t = 0$: $u_M = 4\cos\left(-\frac{\pi}{3}\right) = +2\text{ cm}$, nằm ở nửa dưới vòng tròn pha nên $M$ đang đi lên theo chiều dương ($v_M > 0$). (Kiểm tra bằng cách dịch đường sóng tại $t=0$ sang phải một chút: đỉnh sóng ở $x=0$ dịch về phía $M$, kéo $M$ đi lên!).
Độ lệch pha giữa $N$ và $M$: $\Delta\varphi_{MN} = \frac{2\pi(10 - 4)}{24} = \frac{\pi}{2}$ (vuông pha). Suy ra pha của $N$ tại $t = 0$ là $-\frac{\pi}{3} - \frac{\pi}{2} = -\frac{5\pi}{6}$, nên $u_N = 4\cos\left(-\frac{5\pi}{6}\right) = -2\sqrt{3}\text{ cm}$.
Khoảng cách hai điểm $M, N$ tại $t = 0$ tạo bởi cạnh ngang $6\text{ cm}$ và độ chênh thẳng đứng $|u_M - u_N| = 2 + 2\sqrt{3}\text{ cm}$:
$$MN = \sqrt{6^2 + (2 + 2\sqrt{3})^2} = \sqrt{52 + 8\sqrt{3}} \approx 8{,}12\text{ cm}.$$
Tốc độ dao động cực đại $v_{\text{pt max}} = \omega A = 4\pi \cdot 4 = 16\pi\text{ cm/s}$, nên tỉ số $\frac{v_{\text{pt max}}}{v} = \frac{16\pi}{48} = \frac{\pi}{3} \approx 1{,}05$.
::
::method-tab{title="Góc nhìn 2: Viết phương trình sóng đầy đủ u(x, t)"}
Phương trình sóng tại điểm có tọa độ $x$:
$$u(x, t) = 4\cos\left(4\pi t - \frac{2\pi x}{24}\right) = 4\cos\left(4\pi t - \frac{\pi x}{12}\right)\text{ cm}.$$
Thay $t = 0$:
- Tại $x_M = 4\text{ cm}$: $u_M(0) = 4\cos\left(-\frac{\pi}{3}\right) = +2\text{ cm}$, vận tốc $v_M(0) = -16\pi\sin\left(-\frac{\pi}{3}\right) = +8\pi\sqrt{3}\text{ cm/s} > 0$ (đang đi lên).
- Tại $x_N = 10\text{ cm}$: $u_N(0) = 4\cos\left(-\frac{5\pi}{6}\right) = -2\sqrt{3}\text{ cm}$.
Từ tọa độ $(4; 2)$ và $(10; -2\sqrt{3})$ trong mặt phẳng $(x, u)$, khoảng cách $MN = \sqrt{(10 - 4)^2 + (-2\sqrt{3} - 2)^2} = \sqrt{52 + 8\sqrt{3}} \approx 8{,}12\text{ cm}$.
Nhận xét thêm: công thức tổng quát cho tỉ số tốc độ luôn là $\frac{v_{\text{pt max}}}{v} = \frac{2\pi A}{\lambda}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Giao thoa sóng cơ hai nguồn kết hợp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi hai nguồn sóng $S_1, S_2$ dao động cùng tần số và cùng pha phát sóng gặp nhau tại một điểm $M$, sóng từ $S_1$ đi quãng đường $d_1$ và sóng từ $S_2$ đi quãng đường $d_2$. Sự chênh lệch đường đi $\Delta d = d_2 - d_1$ quyết định hai sóng đến $M$ có đồng điệu với nhau hay không:
- Nếu $d_2 - d_1 = k\lambda$ (lệch nhau một số nguyên lần bước sóng), hai ngọn sóng luôn gặp ngọn sóng, hợp lại thành **cực đại giao thoa**.
- Nếu $d_2 - d_1 = (k + 0{,}5)\lambda$ (lệch nhau một số bán nguyên lần bước sóng), ngọn sóng này luôn đụng đáy sóng kia, triệt tiêu nhau thành **cực tiểu giao thoa**.

Để đếm số đường cực đại và cực tiểu cắt một đoạn thẳng bất kì $MN$, em chỉ cần kẹp hiệu đường đi tại hai đầu mút $M$ và $N$, rồi đếm xem có bao nhiêu giá trị nguyên $k$ lọt vào giữa hai đầu mút đó. Riêng trên đoạn thẳng nối hai nguồn $S_1 S_2$, hiệu đường đi luôn bị kẹp chặt trong khoảng $(-S_1 S_2; +S_1 S_2)$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên mặt nước có hai nguồn sóng kết hợp $A, B$ dao động cùng pha với tần số $f = 20\text{ Hz}$, tốc độ truyền sóng là $v = 60\text{ cm/s}$. Điểm $M$ trên mặt nước cách $A$ một đoạn $d_1 = 15\text{ cm}$ và cách $B$ một đoạn $d_2 = 21\text{ cm}$. Hỏi tại $M$ có biên độ cực đại hay cực tiểu, thuộc bậc (hoặc thứ) mấy?

:::step-walkthrough
::step{number="1" title="Tính bước sóng"}
Bước sóng truyền trên mặt nước là $\lambda = \frac{v}{f} = \frac{60}{20} = 3\text{ cm}$.
::
::step{number="2" title="Xét tỉ số hiệu đường đi trên bước sóng"}
Ta tính tỉ số:
$$\frac{d_2 - d_1}{\lambda} = \frac{21 - 15}{3} = 2.$$
Vì $2$ là một số nguyên, hai sóng đến $M$ cùng pha nhau nên $M$ là một **cực đại giao thoa bậc $2$**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Hai nguồn kết hợp $A, B$ dao động cùng pha cách nhau $AB = 20\text{ cm}$, phát ra sóng có bước sóng $\lambda = 3\text{ cm}$. Hỏi trên đoạn thẳng nối hai nguồn $AB$ (không tính hai điểm $A, B$) có bao nhiêu điểm dao động với biên độ cực đại và bao nhiêu điểm đứng yên (cực tiểu)?

:::step-walkthrough
::step{number="1" title="Kẹp hiệu đường đi cho các điểm cực đại"}
Với mọi điểm nằm trên đoạn $AB$ (bỏ hai nguồn), hiệu đường đi $d_2 - d_1$ nằm chặt trong khoảng $(-AB; AB) = (-20; 20)$.
Điều kiện cực đại $d_2 - d_1 = k\lambda$ cho:
$$-20 < 3k < 20 \Rightarrow -6{,}67 < k < 6{,}67.$$
Có $13$ giá trị nguyên $k \in \{-6; -5; \dots; 0; \dots; 6\}$, vậy có **$13$ cực đại**.
::
::step{number="2" title="Kẹp hiệu đường đi cho các điểm cực tiểu"}
Điều kiện cực tiểu $d_2 - d_1 = (k + 0{,}5)\lambda$ cho:
$$-6{,}67 < k + 0{,}5 < 6{,}67 \Rightarrow -7{,}17 < k < 6{,}17.$$
Các giá trị nguyên là $k \in \{-7; -6; \dots; 6\}$, gồm $6 - (-7) + 1 = 14$ giá trị. Vậy có **$14$ cực tiểu**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khoảng cách giữa một cực đại và cực tiểu liền kề trên AB"}
Trên đoạn nối hai nguồn $AB$, khoảng cách giữa hai cực đại liên tiếp là $\frac{\lambda}{2} = 1{,}5\text{ cm}$, nên từ một cực đại đến cực tiểu ngay sát cạnh nó chỉ bằng $\frac{\lambda}{4} = 0{,}75\text{ cm}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên mặt nước có hai nguồn sóng kết hợp $S_1, S_2$ dao động cùng pha, cách nhau $S_1 S_2 = 16\text{ cm}$, bước sóng $\lambda = 3\text{ cm}$. Gọi $d$ là đường thẳng nằm trên mặt nước đi qua $S_1$ và vuông góc với $S_1 S_2$. Tìm khoảng cách ngắn nhất từ $S_1$ đến một điểm $M$ nằm trên đường thẳng $d$ mà tại đó sóng dao động với biên độ cực đại.

:::method-compare
::method-tab{title="Góc nhìn 1: Đại số kết hợp bất đẳng thức tam giác vuông"}
Khi điểm $M$ trên đường thẳng vuông góc tiến lại càng gần $S_1$, hiệu đường đi $d_2 - d_1 = MS_2 - MS_1$ càng tăng tiến sát tới giới hạn lớn nhất là $S_1 S_2 = 16\text{ cm}$ (vì trong tam giác vuông $MS_1 S_2$ luôn có hiệu hai cạnh $MS_2 - MS_1 < S_1 S_2$).
Do đó điểm cực đại gần $S_1$ nhất phải ứng với bậc $k$ lớn nhất có thể:
$$d_2 - d_1 = k\lambda < 16 \Rightarrow k < \frac{16}{3} = 5{,}33 \Rightarrow k_{\max} = 5.$$
Vậy $d_2 - d_1 = 5 \cdot 3 = 15\text{ cm}$.
Kết hợp định lí Pythagoras cho tam giác vuông tại $S_1$:
$$d_2^2 - d_1^2 = S_1 S_2^2 = 16^2 = 256.$$
Chia hai vế cho $d_2 - d_1 = 15$ thu được $d_2 + d_1 = \frac{256}{15}\text{ cm}$.
Từ hệ tổng hiệu, suy ra khoảng cách ngắn nhất cần tìm:
$$d_1 = \frac{1}{2}\left(\frac{256}{15} - 15\right) = \frac{256 - 225}{30} = \frac{31}{30} \approx 1{,}03\text{ cm}.$$
::
::method-tab{title="Góc nhìn 2: Hình học họ đường hypebol giao thoa"}
Mỗi đường cực đại bậc $k$ là một nhánh hypebol nhận hai nguồn $S_1, S_2$ làm hai tiêu điểm (nửa tiêu cự $c = \frac{S_1 S_2}{2} = 8\text{ cm}$, bán trục thực $a = \frac{k\lambda}{2}$).
Phác nhanh họ hypebol đối xứng qua đường trung trực ($k = 0$): nhánh bậc $k = 1$ choãi rộng ra xa nhất cắt đường thẳng đứng $d$ ở điểm xa $S_1$ nhất, còn nhánh bậc cao nhất $k_{\max} = 5$ uốn cong gắt ôm sát lấy tiêu điểm $S_1$ nhất.
Khi $k = 5$, bán trục thực $a = \frac{5 \cdot 3}{2} = 7{,}5\text{ cm}$. Đoạn vuông góc kẻ từ tiêu điểm $S_1$ cắt nhánh hypebol tại $M$ chính là bán thông tiêu của hypebol:
$$d_1 = \frac{b^2}{a} = \frac{c^2 - a^2}{a} = \frac{8^2 - 7{,}5^2}{7{,}5} = \frac{64 - 56{,}25}{7{,}5} = \frac{31}{30} \approx 1{,}03\text{ cm}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Giao thoa ánh sáng đơn sắc khe Young" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Giao thoa ánh sáng ở thí nghiệm khe Young thực chất là bài toán giao thoa hai nguồn kết hợp $S_1, S_2$ trên mặt nước nhưng được dựng đứng thành màn quan sát ở phía xa. Vì khoảng cách từ hai khe tới màn $D$ (tính bằng mét) lớn hơn gấp hàng nghìn lần khoảng cách giữa hai khe $a$ (tính bằng milimet), hiệu đường đi từ $S_1, S_2$ tới điểm có tọa độ $x$ trên màn rút gọn đẹp thành $\Delta d = \frac{ax}{D}$.

- Điểm là **vân sáng** khi $\frac{ax}{D} = k\lambda \Rightarrow x_{\text{sáng}} = k\frac{\lambda D}{a} = k i$, trong đó $i = \frac{\lambda D}{a}$ gọi là **khoảng vân** (khoảng cách giữa hai vân sáng liên tiếp hoặc hai vân tối liên tiếp).
- Điểm là **vân tối** khi $\frac{ax}{D} = (k + 0{,}5)\lambda \Rightarrow x_{\text{tối}} = (k + 0{,}5)i$. Vì thế vân tối thứ nhất gần vân trung tâm nhất nằm ngay ở tọa độ $\pm 0{,}5i$ (chứ không phải $1{,}5i$), và vân tối thứ $n$ nằm ở $(n - 0{,}5)i$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong thí nghiệm Young về giao thoa ánh sáng đơn sắc, khoảng cách giữa hai khe là $a = 1{,}2\text{ mm}$, khoảng cách từ mặt phẳng chứa hai khe đến màn là $D = 1{,}5\text{ m}$, bước sóng ánh sáng là $\lambda = 0{,}6\text{ }\mu\text{m}$. Tính khoảng vân $i$ và khoảng cách từ vân sáng bậc $3$ đến vân tối thứ $4$ nằm ở hai phía khác nhau của vân sáng trung tâm.

:::step-walkthrough
::step{number="1" title="Tính khoảng vân bằng quy ước đơn vị đồng bộ"}
Với $a$ ($\text{mm}$), $D$ ($\text{m}$), $\lambda$ ($\mu\text{m}$), khoảng vân tự động ra đơn vị $\text{mm}$:
$$i = \frac{\lambda D}{a} = \frac{0{,}6 \cdot 1{,}5}{1{,}2} = 0{,}75\text{ mm}.$$
::
::step{number="2" title="Xác định tọa độ hai vân ở hai phía khác nhau"}
Chọn vân sáng trung tâm làm gốc $O$. Vân sáng bậc $3$ ở phía dương có tọa độ $x_1 = +3i$.
Vân tối thứ $4$ ở phía âm có tọa độ $x_2 = -(4 - 0{,}5)i = -3{,}5i$.
Khoảng cách giữa hai vân là $\Delta x = |x_1 - x_2| = 3i + 3{,}5i = 6{,}5 \cdot 0{,}75 = 4{,}875\text{ mm}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Dùng lại các thông số $i = 0{,}75\text{ mm}$ ở Ví dụ 1. Nếu bề rộng vùng giao thoa đối xứng qua vân trung tâm trên màn là $L = 9\text{ mm}$ (từ $-4{,}5\text{ mm}$ đến $+4{,}5\text{ mm}$), hãy đếm số vân sáng và số vân tối quan sát được trên màn (tính cả hai mép vùng giao thoa).

:::step-walkthrough
::step{number="1" title="Đếm số vân sáng trên đoạn đối xứng"}
Xét tỉ số nửa bề rộng trường giao thoa trên khoảng vân: $\frac{L}{2i} = \frac{4{,}5}{0{,}75} = 6$.
Vân sáng thỏa $-6 \le k \le 6$, tức $k \in \{-6; -5; \dots; 0; \dots; 6\}$. Có $2 \cdot 6 + 1 = 13$ vân sáng (hai mép ngoài cùng trùng đúng vân sáng bậc $6$).
::
::step{number="2" title="Đếm số vân tối trên đoạn đối xứng"}
Vân tối thỏa $-6 \le k + 0{,}5 \le 6 \Leftrightarrow -6{,}5 \le k \le 5{,}5$.
Các giá trị nguyên là $k \in \{-6; -5; \dots; 5\}$, gồm $5 - (-6) + 1 = 12$ vân tối.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi chuyển cả bộ thí nghiệm vào nước chiết suất n = 4/3"}
Tần số ánh sáng không đổi, nhưng bước sóng trong nước giảm đi $n$ lần ($\lambda' = \frac{\lambda}{n}$), kéo theo khoảng vân co lại $n$ lần ($i' = \frac{i}{n}$). Khi đó số vân quan sát được trên cùng bề rộng màn $L$ sẽ tăng lên.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Chiếu đồng thời hai ánh sáng đơn sắc có bước sóng $\lambda_1 = 0{,}45\text{ }\mu\text{m}$ và $\lambda_2 = 0{,}60\text{ }\mu\text{m}$ vào hai khe Young có $a = 1\text{ mm}$, $D = 2\text{ m}$.
1) Tìm vị trí vân sáng cùng màu với vân sáng trung tâm nằm gần vân trung tâm nhất.
2) Trong khoảng giữa vân sáng trung tâm và vân trùng màu nói trên (không tính hai đầu), có bao nhiêu vân sáng đơn sắc riêng của mỗi bức xạ?

:::method-compare
::method-tab{title="Góc nhìn 1: Rút gọn tỉ số bậc vân k1 và k2"}
1) Hai vân sáng trùng nhau khi $x_1 = x_2 \Leftrightarrow k_1 \frac{\lambda_1 D}{a} = k_2 \frac{\lambda_2 D}{a}$, suy ra:
$$\frac{k_1}{k_2} = \frac{\lambda_2}{\lambda_1} = \frac{0{,}60}{0{,}45} = \frac{4}{3}.$$
Vì $\frac{4}{3}$ đã là phân số tối giản, cặp số nguyên dương nhỏ nhất ứng với vân trùng đầu tiên là $k_1 = 4$ và $k_2 = 3$.
Khoảng vân của bức xạ 1 là $i_1 = \frac{0{,}45 \cdot 2}{1} = 0{,}9\text{ mm}$, nên vị trí vân trùng gần nhất cách vân trung tâm là $x_{\text{trùng}} = 4 \cdot 0{,}9 = 3{,}6\text{ mm}$.
2) Từ gốc $0$ đến vị trí trùng $k_1 = 4, k_2 = 3$, không còn điểm trùng nào ở giữa vì phân số đã tối giản. Do đó ở khoảng giữa có:
- $3$ vân sáng đơn sắc của $\lambda_1$ (ứng với $k_1 = 1, 2, 3$).
- $2$ vân sáng đơn sắc của $\lambda_2$ (ứng với $k_2 = 1, 2$).
::
::method-tab{title="Góc nhìn 2: Tìm bội chung nhỏ nhất của hai khoảng vân"}
Tính hai khoảng vân riêng: $i_1 = 0{,}9\text{ mm}$ và $i_2 = \frac{0{,}60 \cdot 2}{1} = 1{,}2\text{ mm}$.
Hai vân sáng trùng nhau tại tọa độ $x$ phải vừa là bội nguyên của $0{,}9\text{ mm}$, vừa là bội nguyên của $1{,}2\text{ mm}$.
Bội chung nhỏ nhất của $9$ và $12$ là $36$, nên vị trí trùng đầu tiên là $x_{\text{trùng}} = 3{,}6\text{ mm}$.
Từ $0$ đến $3{,}6\text{ mm}$:
- Bức xạ 1 chia thành $\frac{3{,}6}{0{,}9} = 4$ khoảng vân, nên ở giữa có $4 - 1 = 3$ vân sáng đơn sắc.
- Bức xạ 2 chia thành $\frac{3{,}6}{1{,}2} = 3$ khoảng vân, nên ở giữa có $3 - 1 = 2$ vân sáng đơn sắc.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Sóng dừng trên dây và trong cột khí" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Sóng dừng hình thành các múi (bó sóng) tròn đều xen kẽ nhau dọc theo dây. Khoảng cách giữa hai nút liên tiếp (hoặc hai bụng liên tiếp) bằng đúng một nửa bước sóng $\frac{\lambda}{2}$, còn khoảng cách từ một nút đến bụng gần nhất bằng một phần tư bước sóng $\frac{\lambda}{4}$.

Khi đếm số nút và số bụng, em chỉ cần vẽ nháp một đoạn dây gồm $2$ bó sóng trong đầu để không bao giờ học thuộc nhầm:
- **Hai đầu cố định:** $k$ bó sóng dài $l = k\frac{\lambda}{2}$, có $k$ bụng và $k + 1$ nút (vì hai đầu dây đều là nút).
- **Một đầu cố định, một đầu tự do (hoặc ống sáo một đầu bịt kín, một đầu hở):** đầu tự do là một bụng sóng, nên ngoài $k$ bó nguyên ở phía đầu cố định còn dư thêm nửa bó $\frac{\lambda}{4}$ ở đầu tự do. Chiều dài là $l = k\frac{\lambda}{2} + \frac{\lambda}{4} = (2k + 1)\frac{\lambda}{4}$, lúc này có $k + 1$ bụng và $k + 1$ nút.

Đặc biệt, tất cả các điểm nằm trong **cùng một bó sóng** luôn dao động **cùng pha** với nhau, còn hai điểm nằm ở **hai bó sóng kề nhau** luôn dao động **ngược pha** nhau (trái ngược hẳn với sóng chạy vốn có độ lệch pha biến thiên liên tục).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một sợi dây đàn dài $l = 90\text{ cm}$ có hai đầu cố định đang rung với tần số $f = 50\text{ Hz}$, trên dây quan sát thấy $3$ bó sóng rõ rệt. Xác định số nút, số bụng trên dây, bước sóng $\lambda$ và tốc độ truyền sóng $v$ trên dây.

:::step-walkthrough
::step{number="1" title="Đếm nút, bụng và tìm bước sóng"}
Dây hai đầu cố định có $k = 3$ bó sóng, nên trên dây có $3$ bụng sóng và $3 + 1 = 4$ nút sóng (kể cả hai đầu).
Chiều dài dây $l = 3\frac{\lambda}{2} = 90\text{ cm} \Rightarrow \lambda = \frac{2 \cdot 90}{3} = 60\text{ cm} = 0{,}6\text{ m}$.
::
::step{number="2" title="Tính tốc độ truyền sóng"}
Tốc độ truyền sóng trên dây là $v = \lambda f = 0{,}6 \cdot 50 = 30\text{ m/s}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong bài thí nghiệm đo tốc độ truyền âm trong không khí bằng ống cộng hưởng sóng dừng cột khí, người ta đặt một âm thoa rung với tần số $f = 680\text{ Hz}$ ngay trên miệng ống thủy tinh hình trụ thẳng đứng có pít-tông điều chỉnh độ cao cột khí ở bên trong. Khi kéo pít-tông xuống từ từ, hai lần liên tiếp nghe được âm cộng hưởng to nhất ứng với chiều cao cột khí $l_1 = 12{,}0\text{ cm}$ và $l_2 = 37{,}0\text{ cm}$. Tính bước sóng $\lambda$, tốc độ truyền âm $v$, và giải thích vì sao không tính thẳng $\lambda = 4 l_1$.

:::step-walkthrough
::step{number="1" title="Tính bước sóng và tốc độ truyền âm từ hiệu hai vị trí"}
Mỗi lần tăng thêm chiều dài cột khí để chuyển sang trạng thái cộng hưởng kế tiếp tương ứng với việc thêm đúng một bó sóng $\frac{\lambda}{2}$:
$$\frac{\lambda}{2} = l_2 - l_1 = 37{,}0 - 12{,}0 = 25{,}0\text{ cm} \Rightarrow \lambda = 50{,}0\text{ cm} = 0{,}5\text{ m}.$$
Tốc độ truyền âm đo được: $v = \lambda f = 0{,}5 \cdot 680 = 340\text{ m/s}$.
::
::step{number="2" title="Giải thích lý do không dùng trực tiếp l1 = lambda/4"}
Nhìn vào số liệu thấy $\frac{\lambda}{4} = 12{,}5\text{ cm}$ trong khi $l_1 = 12{,}0\text{ cm}$! Nguyên nhân là trong thực tế bụng sóng không nằm khít ngay mép miệng ống mà nhích nhẹ ra ngoài không khí một đoạn hiệu chỉnh $\Delta l_0 \approx 0{,}5\text{ cm}$. Khi lấy hiệu $l_2 - l_1$, sai số hệ thống $\Delta l_0$ bị triệt tiêu hoàn toàn.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao khi cộng hưởng âm nghe to nhất?"}
Tại mặt pít-tông là nút sóng, tại vùng miệng ống là bụng sóng nơi các phân tử khí dao động mạnh nhất, tạo ra sóng âm có biên độ lớn nhất truyền ra tai người nghe.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên một sợi dây có sóng dừng ổn định với bước sóng $\lambda = 24\text{ cm}$ và biên độ tại bụng sóng là $A_{\text{bụng}} = 4\text{ mm}$. Xét một đầu dây là nút $O$. Điểm $M$ nằm cách $O$ một đoạn $4\text{ cm}$ và điểm $N$ nằm cách $O$ một đoạn $16\text{ cm}$. Hãy tìm biên độ dao động tại $M, N$, xét pha dao động giữa $M$ và $N$, rồi tính khoảng cách lớn nhất giữa hai điểm $M$ và $N$ trong quá trình dao động.

:::method-compare
::method-tab{title="Góc nhìn 1: Công thức biên độ theo khoảng cách tới nút"}
Biên độ của điểm cách nút một đoạn $d$ là $A(d) = A_{\text{bụng}}\left|\sin\frac{2\pi d}{\lambda}\right|$:
- Tại $M$ ($d_M = 4\text{ cm}$): $A_M = 4\left|\sin\frac{2\pi \cdot 4}{24}\right| = 4\sin\frac{\pi}{3} = 2\sqrt{3}\text{ mm}$.
- Tại $N$ ($d_N = 16\text{ cm}$): $A_N = 4\left|\sin\frac{2\pi \cdot 16}{24}\right| = 4\left|\sin\frac{4\pi}{3}\right| = 2\sqrt{3}\text{ mm}$.
Độ dài mỗi bó sóng là $\frac{\lambda}{2} = 12\text{ cm}$. Điểm $M$ ($4\text{ cm}$) nằm ở bó thứ $1$ (bó lẻ), còn điểm $N$ ($16\text{ cm}$) nằm ở bó thứ $2$ (bó chẵn, từ $12\text{ cm}$ đến $24\text{ cm}$). Vì thuộc hai bó kề nhau, $M$ và $N$ dao động **ngược pha**.
Do ngược pha, khi $M$ đạt li độ $+2\sqrt{3}\text{ mm}$ thì $N$ xuống tận $-2\sqrt{3}\text{ mm}$, độ chênh lệch li độ lớn nhất là $\Delta u_{\max} = 4\sqrt{3}\text{ mm} = 0{,}4\sqrt{3}\text{ cm}$.
Khoảng cách theo phương sợi dây ở trạng thái cân bằng là $\Delta x = 16 - 4 = 12\text{ cm}$.
Vậy khoảng cách hình học lớn nhất giữa $M$ và $N$ là:
$$MN_{\max} = \sqrt{12^2 + (0{,}4\sqrt{3})^2} = \sqrt{144 + 0{,}48} = \sqrt{144{,}48} \approx 12{,}02\text{ cm}.$$
::
::method-tab{title="Góc nhìn 2: Khai thác tính đối xứng của bó sóng và quy tắc bó lẻ/chẵn"}
Mỗi bó dài $\frac{\lambda}{2} = 12\text{ cm}$. Ta thấy $M$ cách nút $O$ ($0\text{ cm}$) đúng $4\text{ cm}$, còn $N$ ở tọa độ $16\text{ cm}$ cũng cách nút giữa ($12\text{ cm}$) đúng $16 - 12 = 4\text{ cm}$.
Vì nằm đối xứng ở khoảng cách $\frac{1}{3}$ bó ($\frac{\lambda}{6}$), cả hai điểm đều có biên độ $\frac{\sqrt{3}}{2}A_{\text{bụng}} = 2\sqrt{3}\text{ mm}$.
Theo quy tắc bó sóng: cùng bó thì cùng pha, bó $1$ và bó $2$ đối diện nhau qua một nút nên dao động ngược pha. Suy ra hiệu li độ cực đại bằng $A_M + A_N = 4\sqrt{3}\text{ mm}$, ghép tam giác vuông với $\Delta x = 12\text{ cm}$ ra ngay $MN_{\max} \approx 12{,}02\text{ cm}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương Sóng có nhiều bài thực nghiệm và đồ thị giống nhau về hình dáng nhưng khác nhau hoàn toàn về trục tọa độ. Em hãy rà lại bốn lỗi rất phổ biến dưới đây để tự kiểm tra trước khi chốt đáp án.

::trap-alert{title="Vướng 1: Nhầm ảnh chụp sợi dây (u - x) với đồ thị dao động (u - t)"}
Cả hai đồ thị đều là một đường hình sin đẹp mắt, nhưng ý nghĩa trục hoành khác hẳn nhau. Nếu trục hoành là tọa độ không gian $x$ ($\text{cm}$ hoặc $\text{m}$), một vòng hình sin là **bước sóng $\lambda$**. Nếu trục hoành là thời gian $t$ ($\text{s}$), một vòng hình sin lại là **chu kì $T$**. Trước khi đọc số liệu từ đồ thị hình sin, hãy khoanh tròn chữ cái ở đầu mũi tên trục ngang xem là $x$ hay $t$.
::

::trap-alert{title="Vướng 2: Đếm nhầm khoảng cách giữa n ngọn sóng, n vân sáng hoặc n nút sóng"}
Khoảng cách giữa $5$ ngọn sóng liên tiếp chỉ là $4\lambda$ (không phải $5\lambda$). Khoảng cách giữa $6$ vân sáng liên tiếp chỉ là $5i$. Một sợi dây sóng dừng có $5$ nút thì chỉ có $4$ bó sóng ($l = 4 \cdot \frac{\lambda}{2} = 2\lambda$). Cách tự kiểm tra mất 2 giây: giơ $3$ ngón tay ra đếm số khe ở giữa sẽ thấy $3$ ngón tay chỉ có $2$ khoảng trống, luôn lấy $n - 1$.
::

::trap-alert{title="Vướng 3: Nhầm tốc độ truyền sóng với tốc độ phần tử, và nhầm vị trí vân tối thứ n"}
Tốc độ truyền sóng $v$ là hằng số trong cùng một môi trường đồng nhất, còn tốc độ dao động của phần tử môi trường $v_{\text{pt}}$ liên tục đổi chiều từ $0$ đến $\omega A$. Còn ở bài giao thoa khe Young, đừng quên **vân tối thứ nhất** nằm ngay ở $0{,}5i$ (không phải $1{,}5i$), nên vân tối thứ $4$ nằm ở $3{,}5i$ chứ không phải $4{,}5i$.
::

::trap-alert{title="Vướng 4: Nhầm khoảng cách hai bụng/hai nút liên tiếp với bước sóng"}
Trong sóng dừng, khoảng cách giữa hai nút liên tiếp (hoặc hai bụng liên tiếp) chỉ bằng **nửa bước sóng $\frac{\lambda}{2}$**, không phải $1\lambda$; từ nút đến bụng gần nhất là $\frac{\lambda}{4}$. Ngoài ra, khi ánh sáng truyền từ không khí vào nước chiết suất $n$, tần số $f$ giữ nguyên, còn tốc độ $v = \frac{c}{n}$, bước sóng $\lambda' = \frac{\lambda}{n}$ và khoảng vân $i' = \frac{i}{n}$ đều giảm đi $n$ lần.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu trữ các yêu cầu kỹ thuật và ma trận đề thi phục vụ biên tập viên và kỹ sư Ahademy khi dựng nội dung Chương 2:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM thang sóng điện từ, bảng so sánh sóng cơ với sóng điện từ và 2 loại sóng dừng, các khối `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`) và `StemMarkdownRenderer` (hỗ trợ `\lambda`, `\Delta\varphi`, `\frac{\lambda D}{a}`, bất đẳng thức kẹp $k$). `math-2d` hiện chỉ vẽ được đường sin 1D tĩnh, chưa vẽ được hệ vân giao thoa 2D hay bao hình sóng dừng.
- **Khối fence mới đề xuất `physics-wave` (P0):** Hỗ trợ các chế độ `traveling_wave` (ảnh chụp hai thời điểm kèm mũi tên chiều dao động), `interference_2d` (hệ vân cực đại nét liền và cực tiểu nét đứt), `young_slits` (sơ đồ hai khe, màn quan sát và thước tọa độ $x$), `standing_wave` (hình bao sóng dừng có nút, bụng và tô màu pha đối nghịch hai bó kề) và `em_spectrum` (P1, dải phổ theo thang $\log_{10}\lambda$ liên kết sang Vật lí hạt nhân 12 và Hóa học).

````markdown
```physics-wave
{
  "mode": "standing_wave",
  "boundary": "fixed_fixed",
  "harmonics": 3,
  "lengthCm": 60,
  "highlightNodes": true,
  "highlightAntinodes": true,
  "phaseColoring": true,
  "probePoints": [
    { "label": "M", "xCm": 5 },
    { "label": "N", "xCm": 25 }
  ]
}
```
````

- **Khối MDC mới `::experiment-lab-card` (P0):** Dùng cho hai bài thực hành bắt buộc GDPT 2018 là đo tần số sóng âm trên dao động kí (Oscilloscope, đếm số ô ngang nhân `TIME/DIV` tìm $T$ và $f$) và đo tốc độ truyền âm bằng ống cộng hưởng cột khí (xử lí hiệu chỉnh miệng ống $\Delta l_0$).

### Mẫu trình bày và liên kết đề thi

- **Mẫu trình bày trực quan:** Đặt song song đồ thị ảnh chụp sợi dây $(u - x)$ và dao động tại một điểm $(u - t)$; dải băng thang sóng điện từ có chiều $\lambda$ ngược chiều $f$; hộp công thức "đơn vị vàng" $i\,(\text{mm}) = \frac{\lambda\,(\mu\text{m})\cdot D\,(\text{m})}{a\,(\text{mm})}$; hộp đối chiếu sóng dừng hai đầu cố định với một đầu cố định, một đầu tự do.

| Kỳ thi | Dạng bài trọng tâm | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 điểm) | Thang sóng điện từ, đọc đồ thị sóng cơ, thí nghiệm khe Young, đo tốc độ truyền âm ống cộng hưởng | NB đến VDC | Phóng xạ tia gamma (Vật lí 12 Chương 4) và sóng điện từ (Chương 3) |
| ĐGNL HSA, V-ACT, TSA | Đo khoảng cách bằng siêu âm/radar ($2d = vt$), đọc màn hình dao động kí, ống sáo cộng hưởng, giao thoa nhiều bức xạ | TH đến VDC | Ứng dụng sóng và quang phổ |

- **Khung sinh đề 4 nhóm bài tập tương tự:**
  - **Nhóm A (NB, 4 câu):** Phân biệt sóng ngang và sóng dọc, thứ tự thang sóng điện từ, điều kiện giao thoa hai nguồn kết hợp, đếm nút và bụng sóng dừng.
  - **Nhóm B (TH, 5 câu):** Tính $v, \lambda, f$ từ $n$ ngọn sóng, tính khoảng vân $i$ và tọa độ vân sáng/vân tối khe Young, chiều dài dây sóng dừng, đọc tần số âm từ lưới dao động kí.
  - **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai):** Bài thí nghiệm đo tốc độ âm trong ống trụ có bảng số liệu $l_1, l_2, l_3$ (bản chất bụng/nút ở miệng ống, hiệu chỉnh sai số, ảnh hưởng nhiệt độ); thí nghiệm giao thoa khe Young kết hợp dịch chuyển màn.
  - **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn):** Điểm cực đại gần nguồn nhất trên đường vuông góc $S_1 S_2$, đếm vân trùng của hai bức xạ $\lambda_1, \lambda_2$ trên trường giao thoa $L$, đồ thị $(u - x)$ tính tỉ số tốc độ dao động cực đại trên tốc độ truyền sóng.

### Điểm mù kỹ thuật cần lưu ý

1. **Kỹ năng đọc lưới dao động kí (Oscilloscope):** Học sinh tự học hay bỏ qua cách nhân số ô ngang với thang `TIME/DIV` (`ms/div`), dễ mất điểm ở câu Đúng/Sai thực nghiệm.
2. **Hiệu chỉnh miệng ống trong thí nghiệm cộng hưởng cột khí:** Bụng sóng nhích nhẹ ra ngoài miệng ống một đoạn $\Delta l_0$, nên dùng $l_1 = \frac{\lambda}{4}$ sẽ bị sai số hệ thống; phải nhấn mạnh phép trừ $l_2 - l_1 = \frac{\lambda}{2}$ trong câu thực nghiệm.
3. **Liên môn Hóa và Hạt nhân:** Đánh dấu rõ vị trí tia gamma từ hạt nhân (Vật lí 12) và quang phổ vạch nguyên tử (Hóa học) ngay trên thang `em_spectrum`.
4. **Thẻ mở rộng trực giác hiệu ứng Doppler:** Không bắt buộc trong lõi SGK nhưng hay xuất hiện trong bài đọc hiểu ĐGNL (còi xe cứu thương chạy lại gần hoặc ra xa).
5. **Độ tương phản dải vân khe Young ở chế độ Dark Mode và Light Mode:** Vùng màn quan sát vân sáng/tối trong `physics-wave` phải luôn giữ nền tối như phòng thí nghiệm thật để màu sắc vân đỏ/tím hiển thị rõ ở cả hai giao diện.
