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

# Sóng

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Sóng là quá trình lan truyền dao động và năng lượng trong không gian theo thời gian, trong khi các phần tử môi trường (với sóng cơ) không bị cuốn trôi theo sóng mà chỉ dao động tại chỗ quanh vị trí cân bằng của chúng. Một điểm thay đổi lớn của GDPT 2018 là gom chung sóng cơ, sóng điện từ (từ sóng vô tuyến đến tia gamma), giao thoa sóng nước, giao thoa ánh sáng khe Young và sóng dừng vào cùng một chương Sóng ở lớp 11 để làm nổi bật bản chất thống nhất của mọi hiện tượng sóng.

Giải thích dễ hiểu: hãy nhớ cảnh làn sóng người trên khán đài sân vận động. Mỗi cổ động viên chỉ đứng lên rồi ngồi xuống tại đúng chiếc ghế của mình (dao động tại chỗ), nhưng nhìn từ xa ta thấy một ngọn sóng chạy vòng quanh sân với tốc độ nhanh (lan truyền pha và năng lượng). Bước sóng $\lambda$ là khoảng cách giữa hai người gần nhau nhất đang cùng giơ tay cao hết cỡ tại cùng một khoảnh khắc, và cũng chính là quãng đường ngọn sóng chạy được trong đúng một chu kì $T$.

### Móc nối thực tế

Công nghệ tai nghe chống ồn chủ động (ANC) tạo ra sóng âm ngược pha để giao thoa triệt tiêu tiếng ồn động cơ máy bay ngay tại màng nhĩ. Thang sóng điện từ chi phối toàn bộ đời sống hiện đại từ mạng 5G (sóng vô tuyến tần số cao), lò vi sóng, điều khiển hồng ngoại, cáp quang ánh sáng nhìn thấy, khử khuẩn tia tử ngoại đến chụp X-quang và xạ trị tia gamma. Sóng dừng là cơ chế tạo ra cao độ nốt nhạc trên dây đàn guitar, sáo trúc và ống cộng hưởng âm thanh.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành 6 bài trong Chương II: Mô tả sóng, Sóng ngang, sóng dọc và sự truyền năng lượng của sóng cơ, Sóng điện từ, Giao thoa sóng (gộp cả sóng nước và thí nghiệm khe Young ánh sáng), Sóng dừng, và Thực hành đo tần số sóng âm (dùng dao động kí) hoặc đo tốc độ truyền âm.
- **Chân trời sáng tạo (CTST).** Gồm 5 bài trong Chương 2 (Mô tả sóng, Sóng ngang, sóng dọc và sóng điện từ, Thực hành đo tần số sóng âm và bước sóng ánh sáng, Giao thoa sóng, Sóng dừng). Sách đưa rõ phương trình sóng $u(x,t) = A\cos\left(\frac{2\pi}{T}t - \frac{2\pi}{\lambda}x\right)$ và bảng cường độ sóng $I = \frac{\mathcal{P}}{4\pi r^2}$.
- **Cánh diều (CD).** Trình bày Chủ đề 2 Sóng gồm 4 bài lớn (Sóng và sự truyền sóng, Giao thoa sóng, Sóng dừng, Sóng điện từ) cùng phần thực hành đo tốc độ truyền âm bằng ống cộng hưởng sóng dừng cột khí.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Bước sóng $\lambda$: mét ($\text{m}$); với ánh sáng nhìn thấy hay dùng micrômet ($\mu\text{m} = 10^{-6}\text{ m}$) và nanômet ($\text{nm} = 10^{-9}\text{ m}$).
- Tốc độ truyền sóng $v = \lambda f = \frac{\lambda}{T}$: $\text{m/s}$; trong chân không mọi sóng điện từ đều truyền với tốc độ $c \approx 3 \cdot 10^8\text{ m/s}$.
- Trong giao thoa khe Young: khoảng cách hai khe $a$ ($\text{mm}$), khoảng cách màn $D$ ($\text{m}$), khoảng vân $i = \frac{\lambda D}{a}$ ($\text{mm}$). Mẹo đơn vị nhất quán: nếu $a$ tính bằng $\text{mm}$, $D$ tính bằng $\text{m}$, $\lambda$ tính bằng $\mu\text{m}$ thì $i$ tự động ra ngay đơn vị $\text{mm}$!
- Cường độ sóng $I = \frac{E}{S \cdot \Delta t} = \frac{\mathcal{P}}{S}$: $\text{W/m}^2$.

### Mục tiêu năng lực cần đạt

1. Phân biệt rõ sóng cơ với sóng điện từ, sóng ngang với sóng dọc, tốc độ truyền sóng $v$ (không đổi trong môi trường đồng nhất) với tốc độ dao động của phần tử môi trường $v_{\text{pt}} = \omega A$.
2. Đọc được biên độ, bước sóng $\lambda$, chiều truyền sóng và chiều dao động của một điểm bất kì trên đồ thị hình dạng sợi dây $(u - x)$ tại một thời điểm $t$.
3. Sắp xếp đúng thứ tự bước sóng, tần số và nêu ứng dụng của 7 vùng trong thang sóng điện từ.
4. Giải thành thạo bài toán giao thoa sóng cơ hai nguồn cùng pha, giao thoa ánh sáng đơn sắc khe Young (tính $i$, tọa độ vân sáng/vân tối, số vân trên vùng giao thoa) và sóng dừng trên dây (hai đầu cố định và một đầu cố định, một đầu tự do).

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Đại cương sóng cơ, truyền sóng và thang sóng điện từ

- **Dạng 1.1. Công thức liên hệ $v = \lambda f$, độ lệch pha $\Delta\varphi = \frac{2\pi d}{\lambda}$ và tính chất sóng ngang, sóng dọc (Mức độ NB, TH).** Dấu hiệu nhận biết: đề cho khoảng cách giữa $n$ ngọn sóng liên tiếp là $(n-1)\lambda$, hoặc cho hai điểm trên phương truyền sóng dao động cùng pha, ngược pha, vuông pha.
- **Dạng 1.2. Nhận diện và tính toán trên thang sóng điện từ (Mức độ NB, TH).** Dấu hiệu nhận biết: cho tần số hoặc bước sóng của sóng Wi-Fi, tia X, ánh sáng đỏ/tím, yêu cầu phân loại vùng bức xạ và so sánh khả năng xuyên thấu, năng lượng hoặc bước sóng trong chân không.
- **Dạng 1.3. Đọc đồ thị hình ảnh sợi dây $(u - x)$ tại hai thời điểm (Mức độ VD, VDC).** Dấu hiệu nhận biết: cho hai đường cong sóng tại $t_1$ và $t_2$ trên cùng trục $Ox$, yêu cầu xác định chiều truyền sóng, tốc độ truyền sóng $v$, chiều chuyển động của điểm $M$ và tỉ số tốc độ dao động cực đại trên tốc độ truyền sóng $\frac{v_{\text{pt max}}}{v} = \frac{2\pi A}{\lambda}$.
- **Dạng 1.4. Cường độ sóng và sự truyền năng lượng sóng cầu (Mức độ TH, VD).** Dấu hiệu nhận biết: nguồn sóng âm đẳng hướng công suất $\mathcal{P}$, tính cường độ sóng $I = \frac{\mathcal{P}}{4\pi r^2}$ tại khoảng cách $r$ và so sánh biên độ sóng ở hai vị trí (năng lượng tỉ lệ $A^2$ nên $A \propto \frac{1}{r}$).

### Dạng 2. Giao thoa sóng cơ hai nguồn kết hợp

- **Dạng 2.1. Kiểm tra cực đại, cực tiểu tại điểm $M$ và xác định bậc giao thoa (Mức độ NB, TH).** Dấu hiệu nhận biết: cho hai nguồn cùng pha cách nhau $AB$, biết $d_1, d_2$ và bước sóng $\lambda$, xét tỉ số $\frac{d_2 - d_1}{\lambda}$ là số nguyên (cực đại) hay bán nguyên (cực tiểu).
- **Dạng 2.2. Đếm số cực đại và cực tiểu trên đoạn nối hai nguồn hoặc trên đoạn thẳng bất kì (Mức độ TH, VD).** Dấu hiệu nhận biết: dùng bất đẳng thức chặn $-\frac{AB}{\lambda} < k < \frac{AB}{\lambda}$ cho cực đại, hoặc kẹp $\Delta d$ tại hai đầu mút $M, N$ trên một đường thẳng song song hoặc vuông góc $AB$.
- **Dạng 2.3. Tìm điểm cực đại, cực tiểu gần nhất, xa nhất trên đường thẳng vuông góc hoặc đường tròn (Mức độ VD, VDC).** Dấu hiệu nhận biết: tìm điểm cực đại gần nguồn $A$ nhất trên tia $Ax \perp AB$ (dùng định lí Pythagoras $d_2^2 - d_1^2 = AB^2$ kết hợp $d_2 - d_1 = k_{\max}\lambda$).

### Dạng 3. Giao thoa ánh sáng đơn sắc khe Young

- **Dạng 3.1. Tính khoảng vân $i$, bước sóng $\lambda$, vị trí vân sáng và vân tối (Mức độ NB, TH).** Dấu hiệu nhận biết: cho $a, D, \lambda$, hỏi khoảng cách giữa 5 vân sáng liên tiếp ($4i$), khoảng cách từ vân sáng bậc 3 đến vân tối thứ 4 cùng phía hoặc khác phía vân trung tâm.
- **Dạng 3.2. Xác định tính chất vân tại tọa độ $x_M$ và đếm số vân trên trường giao thoa $L$ (Mức độ TH, VD).** Dấu hiệu nhận biết: tính tỉ số $\frac{x_M}{i}$ để phân biệt vân sáng/vân tối, hoặc đếm số vân trên đoạn đối xứng $[-L/2; L/2]$ và đoạn lệch $[x_1; x_2]$.
- **Dạng 3.3. Dịch chuyển màn $D$ hoặc thay đổi bước sóng $\lambda$ (giao thoa hai bức xạ trùng vân) (Mức độ VD, VDC).** Dấu hiệu nhận biết: tịnh tiến màn lại gần hoặc ra xa thêm $\Delta D$ làm điểm $M$ chuyển từ vân sáng bậc $k$ sang vân tối, hoặc chiếu đồng thời hai bức xạ $\lambda_1, \lambda_2$ tìm vị trí vân trùng đầu tiên $k_1 \lambda_1 = k_2 \lambda_2$.

### Dạng 4. Sóng dừng trên dây và trong cột khí

- **Dạng 4.1. Điều kiện chiều dài dây và đếm số nút, số bụng (Mức độ NB, TH).** Dấu hiệu nhận biết: dây hai đầu cố định $l = k\frac{\lambda}{2}$ (có $k$ bó sóng, $k$ bụng, $k+1$ nút) so với dây một đầu cố định một đầu tự do $l = (2k+1)\frac{\lambda}{4}$ (có $k+1$ nút và $k+1$ bụng).
- **Dạng 4.2. Biên độ và pha dao động của các điểm bất kì trên dây có sóng dừng (Mức độ VD).** Dấu hiệu nhận biết: biên độ điểm $M$ cách nút đoạn $d$ là $A_M = A_{\text{bụng}} \left|\sin\frac{2\pi d}{\lambda}\right|$, tìm khoảng cách giữa các điểm liên tiếp có cùng biên độ ($\frac{\lambda}{4}$ khi $A_M = \frac{A_{\text{bụng}}}{\sqrt{2}}$), và quy tắc bó lẻ bó chẵn (cùng bó cùng pha, hai bó kề nhau ngược pha).
- **Dạng 4.3. Sóng dừng cột khí đo tốc độ truyền âm trong phòng thí nghiệm (Mức độ TH, VD).** Dấu hiệu nhận biết: ống trụ có pít-tông kéo dài tạo ra âm nghe to nhất (cộng hưởng âm, miệng ống là bụng, mặt pít-tông là nút), khoảng cách giữa hai lần liên tiếp nghe âm to nhất đúng bằng $\frac{\lambda}{2}$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Trên mặt nước có hai nguồn sóng kết hợp $S_1, S_2$ dao động cùng pha, cách nhau $S_1 S_2 = 16\text{ cm}$, phát ra sóng có bước sóng $\lambda = 3\text{ cm}$. Gọi $d$ là đường thẳng nằm trên mặt nước đi qua $S_1$ và vuông góc với $S_1 S_2$. Tìm khoảng cách ngắn nhất từ $S_1$ đến một điểm $M$ nằm trên đường thẳng $d$ mà tại đó sóng dao động với biên độ cực đại.

### Cách 1. Phương pháp đại số kết hợp bất đẳng thức cực đại bậc lớn nhất

- **Các bước thực hiện:**
  Điểm $M$ nằm trên tia vuông góc $S_1 x$ càng gần $S_1$ thì hiệu đường đi $d_2 - d_1 = MS_2 - MS_1$ càng tiến sát giá trị lớn nhất là $S_1 S_2 = 16\text{ cm}$ (vì trong tam giác vuông $MS_1 S_2$ luôn có $MS_2 - MS_1 < S_1 S_2$).
  Điều kiện cực đại cùng pha: $d_2 - d_1 = k\lambda < 16 \Rightarrow k < \frac{16}{3} = 5,33$.
  Vậy bậc cực đại lớn nhất có thể cắt tia $S_1 x$ là $k_{\max} = 5$, ứng với $d_2 - d_1 = 5 \cdot 3 = 15\text{ cm}$.
  Kết hợp định lí Pythagoras cho tam giác vuông tại $S_1$:
$$d_2^2 - d_1^2 = S_1 S_2^2 = 16^2 = 256$$
  Chia cho $d_2 - d_1 = 15$ thu được $d_2 + d_1 = \frac{256}{15}\text{ cm}$.
  Trừ hai phương trình tổng và hiệu:
$$d_1 = \frac{1}{2}\left(\frac{256}{15} - 15\right) = \frac{256 - 225}{30} = \frac{31}{30} \approx 1,03\text{ cm}$$
- **Khi nào dùng:** Mọi bài toán tìm cực đại hoặc cực tiểu gần nguồn nhất và xa nguồn nhất trên đường vuông góc với $S_1 S_2$ (lưu ý: nếu tìm điểm xa nguồn $S_1$ nhất thì lấy bậc nhỏ nhất $k = 1$, thu được $d_1 = \frac{16^2 - 3^2}{2 \cdot 3} \approx 41,17\text{ cm}$).
- **Ưu điểm:** Chỉ dùng hằng đẳng thức $(d_2 - d_1)(d_2 + d_1) = L^2$, rút gọn ra công thức tổng quát $d_1 = \frac{L^2 - (k\lambda)^2}{2 k\lambda}$ không cần khai căn.
- **Giới hạn dễ sai:** Học sinh thường quên $d_2 - d_1$ tăng khi $M$ lại gần $S_1$ nên chọn nhầm $k = 1$ cho khoảng cách ngắn nhất thay vì $k_{\max} = 5$.

### Cách 2. Phương pháp hình học họ đường hypebol giao thoa

- **Các bước thực hiện:** Phác nhanh họ hypebol cực đại đối xứng qua đường trung trực ($k = 0$). Nhìn hình vẽ thấy ngay vân bậc $k = 1$ mở rộng ra xa nhất cắt $S_1 x$ tại điểm xa nhất, còn các vân bậc lớn hơn cong gắt ôm sát lấy tiêu điểm $S_1$. Vân bậc $k = 5$ là nhánh hypebol nằm sát $S_1$ nhất nên cắt đường thẳng đứng qua $S_1$ tại điểm gần $S_1$ nhất. Khi đó $M$ chính là đầu mút bán thông tiêu (latus rectum) của hypebol $k = 5$ có bán trục thực $a = \frac{k\lambda}{2} = 7,5\text{ cm}$ và nửa tiêu cự $c = \frac{S_1 S_2}{2} = 8\text{ cm}$. Theo hình học giải tích hypebol, khoảng cách từ tiêu điểm vuông góc lên nhánh hypebol bằng đúng:
$$d_1 = \frac{b^2}{a} = \frac{c^2 - a^2}{a} = \frac{8^2 - 7,5^2}{7,5} = \frac{64 - 56,25}{7,5} = \frac{7,75}{7,5} = \frac{31}{30} \approx 1,03\text{ cm}$$
- **Khi nào dùng:** Khi bài toán giao thoa nằm trên đường tròn, hình vuông, hình chữ nhật hoặc cần phán đoán tức thì số giao điểm của một đường thẳng bất kì với các vân cực đại.
- **Ưu điểm:** Nhìn thấy ngay trực giác hình học bậc nào gần nguồn, bậc nào xa nguồn, không bao giờ chọn ngược $k = 1$ và $k = 5$.
- **Giới hạn dễ sai:** Nếu hai nguồn lệch pha bất kì $\Delta\varphi \ne 0$, họ hypebol bị lệch khỏi đường trung trực nên phải cẩn thận chọn đúng nhánh chứa $S_1$.

### Cách 3. So sánh với phương pháp đồ thị pha truyền sóng (cho bài đồ thị sóng cơ khó)

- **Ý tưởng cốt lõi:** Khi gặp bài cho ảnh chụp sợi dây $(u - x)$ tại $t_1$ và yêu cầu tìm chiều chuyển động của điểm $M$, thay vì viết phương trình sóng rồi đạo hàm tìm dấu $v_M$, ta dùng "quy tắc tịnh tiến ngọn sóng một chút $\Delta x$ theo chiều truyền sóng": vẽ đường sóng nét đứt dịch nhẹ sang phải (nếu truyền sang phải); nếu đường nét đứt tại hoành độ $x_M$ nằm cao hơn đường liền thì điểm $M$ đang đi lên ($v_M > 0$), nằm thấp hơn thì $M$ đang đi xuống ($v_M < 0$). Sau đó chiếu ngay lên vòng tròn pha để tìm góc lệch giữa hai điểm $M, N$.
- **Khi nào dùng:** Mọi bài đọc đồ thị sóng cơ $(u - x)$ ở mức VD và VDC.
- **Ưu điểm:** Xác định chiều dao động trong 3 giây mà không cần nhớ dấu trừ trong $\omega t - \frac{2\pi x}{\lambda}$.
- **Giới hạn dễ sai:** Cần phân biệt rõ trục hoành là tọa độ không gian $x$ (ảnh chụp sợi dây) hay trục thời gian $t$ (đồ thị dao động của một điểm) trước khi áp dụng quy tắc dịch sóng.

## 4. Các bẫy đề thi kinh điển

1. **Nhầm đồ thị sóng $(u - x)$ với đồ thị dao động $(u - t)$.** Hai đồ thị đều có hình sin giống hệt nhau! Nếu trục hoành là $x$ ($\text{cm}$), một chu kì không gian là bước sóng $\lambda$; nếu trục hoành là $t$ ($\text{s}$), một chu kì là $T$. Rất nhiều học sinh đọc nhầm $T$ thành $\lambda$ hoặc dùng quy tắc dịch sóng cho đồ thị $(u - t)$.
2. **Đếm sai khoảng giữa $n$ ngọn sóng hoặc $n$ vân sáng liên tiếp.** Khoảng cách giữa 5 ngọn sóng liên tiếp là $4\lambda$ (không phải $5\lambda$). Khoảng cách giữa 6 vân sáng liên tiếp là $5i$. Trong sóng dừng hai đầu cố định có 5 nút thì chỉ có 4 bó sóng ($l = 4 \cdot \frac{\lambda}{2} = 2\lambda$).
3. **Nhầm tốc độ truyền sóng $v$ với tốc độ dao động của phần tử môi trường $v_{\text{pt}}$.** Trong cùng môi trường đồng nhất, tốc độ truyền sóng $v$ là hằng số (phụ thuộc tính chất môi trường), trong khi tốc độ phần tử $v_{\text{pt}}$ biến thiên điều hòa theo thời gian từ $0$ đến $\omega A$.
4. **Nhầm vị trí hai bên vân trung tâm trong giao thoa khe Young.** Khoảng cách giữa vân sáng bậc 3 ($+3i$) và vân tối thứ 4 ở hai phía khác nhau của vân trung tâm ($-3,5i$) là $|3i - (-3,5i)| = 6,5i$, còn nếu cùng phía là $|3,5i - 3i| = 0,5i$. Đặc biệt chú ý vân tối thứ $n$ có tọa độ $\left(n - \frac{1}{2}\right)i$ (vân tối thứ nhất là $0,5i$, không phải $1,5i$!).
5. **Nhầm khoảng cách hai bụng liên tiếp (hoặc hai nút liên tiếp) trong sóng dừng bằng $\lambda$.** Khoảng cách hai nút hoặc hai bụng liên tiếp là $\frac{\lambda}{2}$, khoảng cách từ nút đến bụng gần nhất là $\frac{\lambda}{4}$.
6. **Bẫy ánh sáng truyền từ không khí vào nước (hoặc thủy tinh) chiết suất $n$.** Khi sóng đi từ môi trường này sang môi trường khác, tần số $f$ (và màu sắc ánh sáng) KHÔNG ĐỔI, nhưng tốc độ $v = \frac{c}{n}$ và bước sóng $\lambda' = \frac{\lambda}{n}$ giảm đi $n$ lần, làm khoảng vân $i' = \frac{i}{n}$ co lại $n$ lần.
7. **Bẫy thứ tự thang sóng điện từ trong Phần II Đúng/Sai.** Học sinh hay nhầm thứ tự tia hồng ngoại và tia tử ngoại, hoặc nghĩ sóng âm là sóng điện từ (sóng âm là sóng cơ học, không truyền được trong chân không!).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Sơ đồ so sánh song song Ảnh chụp sợi dây $(u-x)$ và Quá trình của một điểm $(u-t)$.** Đặt 2 đồ thị cạnh nhau với ghi chú nổi bật "Cố định thời gian $t$ đọc được $\lambda$" và "Cố định vị trí $x$ đọc được $T$".
2. **Dải băng Thang sóng điện từ liên tục theo trục $\log_{10}\lambda$.** Vẽ thanh ngang từ sóng vô tuyến ($> 1\text{ mm}$) đến tia gamma ($< 10^{-11}\text{ m}$), đánh dấu vùng ánh sáng nhìn thấy ($380\text{ nm}$ tím đến $760\text{ nm}$ đỏ) kèm mũi tên tăng dần tần số $f$ ngược chiều tăng dần bước sóng $\lambda$.
3. **Bảng quy ước đơn vị "vàng" cho khe Young.** Hiển thị công thức $i\,(\text{mm}) = \frac{\lambda\,(\mu\text{m}) \cdot D\,(\text{m})}{a\,(\text{mm})}$ ngay đầu dạng bài giao thoa ánh sáng để học sinh tính nhẩm nhanh mà không bị rối lũy thừa $10^{-3}$ và $10^{-6}$.
4. **Hộp đối chiếu hai trường hợp sóng dừng.** Cột 1: Hai đầu cố định ($l = k\frac{\lambda}{2}$, $k$ bụng, $k+1$ nút). Cột 2: Một đầu cố định, một đầu tự do ($l = (2k+1)\frac{\lambda}{4}$, $k+1$ bụng, $k+1$ nút), kèm hình vẽ rõ 3 bó sóng tương ứng.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM phân loại thang sóng điện từ, bảng so sánh sóng cơ với sóng điện từ và 2 loại sóng dừng, alerts cảnh báo bẫy $n-1$ khoảng.
- `StemMarkdownRenderer`: hỗ trợ `\lambda`, `\Delta\varphi`, `\frac{\lambda D}{a}`, trị tuyệt đối và bất đẳng thức kẹp $k$.
- `math-2d`: chỉ vẽ được đường sin tĩnh của 1 sóng đơn lẻ; không vẽ được hình giao thoa 2D hypebol, không vẽ được bao hình sóng dừng có nút và bụng, không có thanh trượt thời gian $t$.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-wave` (P0).** Hỗ trợ 4 chế độ trực quan đặc thù của chương Sóng: `traveling_wave` (ảnh chụp 2 thời điểm $t_1, t_2$ và mũi tên chỉ chiều dao động từng điểm), `interference_2d` (hệ vân cực đại nét liền và cực tiểu nét đứt của 2 nguồn kết hợp), `young_slits` (sơ đồ khe $S_1, S_2$, màn $E$, dải vân sáng tối có thước tọa độ $x$), và `standing_wave` (hình bao sóng dừng có đánh dấu nút, bụng và pha đối nghịch hai bó kề).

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

2. **Khối fence mới `physics-wave` chế độ `em_spectrum` (P1).** Vẽ dải phổ sóng điện từ tương tác theo thang logarit, bấm vào từng vùng hiện khoảng bước sóng, khoảng tần số, nguồn phát và ứng dụng thực tế.
3. **Khối MDC mới `::experiment-lab-card` (P0).** Trình bày hai bài thực hành cốt lõi GDPT 2018: đo tần số sóng âm trên màn hình dao động kí (đếm số ô ngang nhân hệ số `TIME/DIV` để ra $T$ rồi tính $f$) và đo tốc độ truyền âm bằng ống cộng hưởng sóng dừng cột khí (bảng số liệu $l_1, l_2$ và sai số).

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Phân biệt sóng ngang và sóng dọc, sắp xếp thứ tự thang sóng điện từ, điều kiện giao thoa hai nguồn kết hợp, số nút và số bụng của sóng dừng.
- **Nhóm B (TH, 5 câu).** Tính $v, \lambda, f$ từ khoảng cách $n$ ngọn sóng, tính khoảng vân $i$ và vị trí vân sáng/vân tối khe Young, tính chiều dài dây hoặc tần số cơ bản sóng dừng, đọc tần số âm từ lưới dao động kí.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Bài thí nghiệm đo tốc độ truyền âm bằng ống trụ cộng hưởng có bảng đo vị trí pít-tông $l_1, l_2, l_3$ (4 mệnh đề về bản chất bụng/nút ở miệng ống, tính $\lambda$, tính $v$, đánh giá ảnh hưởng nhiệt độ không khí); bài thí nghiệm giao thoa khe Young kèm dịch chuyển màn.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Tìm điểm cực đại gần nguồn nhất trên đường vuông góc $S_1 S_2$, đếm số vân sáng trùng nhau của hai bức xạ $\lambda_1, \lambda_2$ trên trường giao thoa $L$, đọc đồ thị hai ảnh sóng $(u - x)$ tìm tỉ số tốc độ cực đại trên tốc độ truyền sóng.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Đề thi THPT mới giữ câu hỏi Sóng lớp 11 tập trung mạnh vào thang sóng điện từ, đọc đồ thị sóng cơ, thí nghiệm khe Young và đo tốc độ truyền âm trong ống cộng hưởng.
- **ĐGNL HSA, V-ACT và TSA.** Chương Sóng là mỏ câu hỏi thực tế rất phong phú: đo khoảng cách bằng sóng siêu âm/radar (quãng đường đi và về $2d = v t$), đọc hình dao động kí (oscilloscope), ống sáo cộng hưởng và thí nghiệm Young.

## 8. Những điểm có thể đang bỏ sót

1. **Kĩ năng đọc màn hình dao động kí (Oscilloscope) bị học sinh tự học bỏ qua.** Bài thực hành đo tần số sóng âm trong cả KNTT và CTST yêu cầu biết cách nhân số ô ngang với thang thời gian (`ms/div`) để tìm chu kì $T$. Nhiều học sinh không hiểu nút vặn `TIME/DIV` nên mất trắng điểm câu Phần II Đúng/Sai khi đề in ảnh lưới ô vuông dao động kí.
2. **Bẫy phần cộng hưởng âm ở miệng ống cột khí (hiệu chỉnh đầu miệng ống).** Trong thực nghiệm đo tốc độ truyền âm bằng ống cộng hưởng, vị trí bụng sóng nằm nhích nhẹ ra ngoài miệng ống một đoạn $\Delta l_0$ nhỏ. Vì thế khi đo chỉ một vị trí $l_1 = \frac{\lambda}{4}$ sẽ bị sai số hệ thống, phải đo hiệu hai vị trí liên tiếp $l_2 - l_1 = \frac{\lambda}{2}$ để triệt tiêu sai số đầu miệng ống. Đây là ý cực đắt cho câu Phần II Đúng/Sai thực nghiệm.
3. **Liên kết ngược từ thang sóng điện từ sang Vật lí hạt nhân và Hóa học.** Tia gamma phát ra từ hạt nhân phóng xạ (Vật lí 12 Chương 4) và quang phổ vạch nguyên tử, bức xạ điện từ trong Hóa học 10/11 đều nằm trên cùng dải phổ này. Nên hiển thị dấu mốc liên môn ngay trên khối `em_spectrum`.
4. **Hiệu ứng Doppler không nằm trong lõi bắt buộc nhưng hay xuất hiện trong ĐGNL.** Bài toán còi xe cứu thương chạy lại gần hoặc ra xa gây thay đổi cao độ âm thanh rất hay được dùng làm bài đọc hiểu trong HSA và V-ACT. Có thể đặt một thẻ đọc mở rộng ngắn về trực giác nén giãn bước sóng Doppler mà không ép công thức nặng.
5. **Độ tương phản màu sắc của vân giao thoa khe Young ở chế độ Dark Mode.** Khi vẽ dải vân sáng đỏ hoặc tím trên nền tối và nền sáng trong khối `physics-wave`, cần giữ nền khay chiếu vân luôn là nền tối (như màn quan sát phòng tối thật) để học sinh thấy rõ vân sáng và vân tối ở cả giao diện Light Mode lẫn Dark Mode.
