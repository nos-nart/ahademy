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

# Dao động

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Dao động điều hòa là chuyển động lặp đi lặp lại quanh vị trí cân bằng dưới tác dụng của một lực kéo về tỉ lệ thuận với độ lệch khỏi vị trí cân bằng và luôn hướng về vị trí cân bằng ($F_{\text{kv}} = -kx$). Trong chương trình GDPT 2018, chương Dao động được đưa từ lớp 12 cũ xuống ngay đầu lớp 11 để làm ngôn ngữ nền cho cả sóng cơ, sóng ánh sáng ở lớp 11 lẫn dòng điện xoay chiều ở lớp 12.

Giải thích dễ hiểu: hãy đặt một bóng đèn rọi ngang vào một chiếc đĩa quay tròn đều có gắn một cái chốt ở mép đĩa. Bóng của cái chốt in trên tường sẽ chạy lên chạy xuống theo quy luật hàm cosin. Ở giữa (vị trí cân bằng), cái bóng lao qua nhanh nhất nên tốc độ cực đại và gia tốc bằng 0. Ở hai đầu mút (hai biên), cái bóng dừng lại trong tích tắc để quay đầu nên vận tốc bằng 0 nhưng lực kéo quay lại đang căng hết cỡ nên độ lớn gia tốc đạt cực đại.

### Móc nối thực tế

Hệ thống giảm xóc ô tô được thiết kế ở trạng thái tắt dần tới hạn để xe không bị nhún nhảy kéo dài sau khi đi qua gờ giảm tốc. Hiện tượng cộng hưởng cơ học vừa được khai thác có lợi trong hộp cộng hưởng đàn guitar, máy chụp cộng hưởng từ và cân phân tích tần số, vừa là mối nguy hiểm phải triệt tiêu khi thiết kế cầu treo, tòa nhà chọc trời chống động đất và khung máy giặt ở chế độ vắt.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Triển khai 6 bài trong Chương I: Dao động điều hòa, Mô tả dao động điều hòa, Vận tốc và gia tốc trong dao động điều hòa, Bài tập về dao động điều hòa, Động năng và thế năng trong dao động điều hòa, Dao động tắt dần, dao động cưỡng bức và cộng hưởng. Con lắc lò xo và con lắc đơn được lồng vào bài Động năng, thế năng và bài tập ứng dụng thay vì tách chương lớn.
- **Chân trời sáng tạo (CTST).** Gồm 4 bài lớn là Mô tả dao động, Phương trình dao động điều hòa, Năng lượng trong dao động điều hòa, và Dao động tắt dần cùng hiện tượng cộng hưởng. Sách đi trực diện từ đồ thị thực nghiệm $(x-t)$ rồi mới đưa ra phương trình hàm cosin.
- **Cánh diều (CD).** Trình bày Chủ đề 1 Dao động gồm 4 bài tương đồng cấu trúc với CTST, chú trọng rõ mối liên hệ vuông pha giữa li độ và vận tốc, ngược pha giữa li độ và gia tốc, cùng phần đọc đồ thị năng lượng theo thời gian và theo li độ.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Li độ $x$ và biên độ $A$: mét ($\text{m}$, hay dùng $\text{cm}$ trong bài toán nhỏ nhưng bắt buộc đổi sang $\text{m}$ khi tính cơ năng và lực).
- Tần số góc $\omega$: $\text{rad/s}$; chu kì $T$: $\text{s}$; tần số $f$: $\text{Hz}$.
- Pha dao động $(\omega t + \varphi)$ và pha ban đầu $\varphi$: $\text{rad}$ (quy ước chuẩn $-\pi < \varphi \le \pi$).
- Vận tốc $v = -\omega A\sin(\omega t + \varphi)$: $\text{m/s}$ (hoặc $\text{cm/s}$); gia tốc $a = -\omega^2 x$: $\text{m/s}^2$.
- Độ cứng $k$: $\text{N/m}$; động năng $W_{\text{đ}}$, thế năng $W_{\text{t}}$, cơ năng $W = \frac{1}{2}m\omega^2 A^2$: $\text{J}$.

### Mục tiêu năng lực cần đạt

1. Đọc chính xác biên độ $A$, chu kì $T$, tần số góc $\omega$, pha ban đầu $\varphi$ và viết phương trình $x(t), v(t), a(t)$ từ đồ thị $(x-t)$, $(v-t)$, $(a-t)$ hoặc dữ kiện thực nghiệm.
2. Vận dụng thành thạo các hệ thức độc lập thời gian (vuông pha giữa $x$ và $v$, vuông pha giữa $v$ và $a$, ngược pha giữa $x$ và $a$) và độ lệch pha $\Delta\varphi$ giữa hai dao động cùng tần số.
3. Sử dụng vòng tròn lượng giác pha để giải nhanh bài toán khoảng thời gian ngắn nhất, thời điểm vật qua vị trí $x$ lần thứ $n$, và quãng đường đi được trong thời gian $\Delta t$.
4. Phân tích biến thiên tuần hoàn của $W_{\text{đ}}, W_{\text{t}}$ với chu kì $T' = \frac{T}{2}$, giải bài con lắc lò xo, con lắc đơn cơ bản, và đọc đường cong cộng hưởng của dao động cưỡng bức.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Đại cương dao động điều hòa và quan hệ giữa $x, v, a$

- **Dạng 1.1. Đọc thông số từ phương trình và đổi từ $\sin$, $-\cos$ về dạng chuẩn $\cos$ (Mức độ NB, TH).** Dấu hiệu nhận biết: đề cho $x = -6\sin(4\pi t + \frac{\pi}{6})\text{ cm}$ yêu cầu xác định biên độ, chu kì, pha ban đầu và trạng thái tại $t = 0$.
- **Dạng 1.2. Hệ thức độc lập thời gian và quan hệ pha giữa $x, v, a$ (Mức độ TH, VD).** Dấu hiệu nhận biết: biết $(x_1, v_1)$ và $(x_2, v_2)$ tại hai thời điểm khác nhau (hoặc tại hai thời điểm vuông pha), yêu cầu tìm $\omega, A, v_{\max}, a_{\max}$.
- **Dạng 1.3. Độ lệch pha giữa hai dao động điều hòa cùng tần số (Mức độ TH, VD).** Dấu hiệu nhận biết: đề cho đồ thị hai đường hình sin trên cùng hệ trục thời gian, yêu cầu xác định dao động nào sớm pha hơn bao nhiêu radian và tìm khoảng cách cực đại giữa hai vật.

### Dạng 2. Bài toán thời gian, số lần qua vị trí và quãng đường

- **Dạng 2.1. Tìm khoảng thời gian ngắn nhất đi từ $x_1$ đến $x_2$ (Mức độ TH, VD).** Dấu hiệu nhận biết: vật đi từ vị trí cân bằng ra $\frac{A}{2}$, hoặc từ $-\frac{A\sqrt{2}}{2}$ đến $\frac{A\sqrt{3}}{2}$, tính $\Delta t$ theo chu kì $T$.
- **Dạng 2.2. Tìm thời điểm vật đi qua vị trí $x_0$ lần thứ $n$ (có hoặc không kèm điều kiện chiều) (Mức độ VD).** Dấu hiệu nhận biết: hỏi thời điểm vật qua $x = 2\text{ cm}$ theo chiều âm lần thứ 2025 kể từ $t = 0$.
- **Dạng 2.3. Quãng đường đi được, tốc độ trung bình và bài toán $S_{\max}, S_{\min}$ (Mức độ VD, VDC).** Dấu hiệu nhận biết: tìm quãng đường đi được trong $\Delta t$ bất kì (tách $\Delta t = k\frac{T}{2} + \Delta t'$), hoặc tìm quãng đường lớn nhất và nhỏ nhất trong thời gian $\Delta t < \frac{T}{2}$.

### Dạng 3. Đọc và khai thác đồ thị dao động điều hòa

- **Dạng 3.1. Viết phương trình từ đồ thị $(x-t)$, $(v-t)$ và $(a-t)$ (Mức độ TH, VD).** Dấu hiệu nhận biết: đồ thị cho các điểm đặc biệt cắt trục thời gian hoặc đạt cực trị kèm lưới ô vuông tỉ lệ, không nhất thiết cho giá trị tại $t = 0$ là số đẹp.
- **Dạng 3.2. Đồ thị hình elip $(v-x)$, $(a-v)$ và đoạn thẳng $(a-x)$ (Mức độ VD).** Dấu hiệu nhận biết: cho đường cong elip biểu diễn $v$ theo $x$ hoặc đoạn thẳng đi qua gốc tọa độ biểu diễn $a$ theo $x$ có hệ số góc $-\omega^2$.
- **Dạng 3.3. Đồ thị động năng và thế năng theo thời gian hoặc theo li độ (Mức độ VD, VDC).** Dấu hiệu nhận biết: đường cong hình sin nằm hoàn toàn phía trên trục hoành $Ot$ (chu kì $\frac{T}{2}$), hoặc đồ thị parabol $W_{\text{t}}(x)$ và $W_{\text{đ}}(x)$ giao nhau tại $x = \pm \frac{A}{\sqrt{2}}$.

### Dạng 4. Năng lượng dao động, con lắc lò xo và con lắc đơn

- **Dạng 4.1. Chuyển hóa $W_{\text{đ}} \leftrightarrow W_{\text{t}}$ và tìm vị trí $W_{\text{đ}} = n W_{\text{t}}$ (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: đề cho tỉ số $W_{\text{đ}}/W_{\text{t}}$ suy ra ngay $|x| = \frac{A}{\sqrt{n+1}}$ và $|v| = v_{\max}\sqrt{\frac{n}{n+1}}$.
- **Dạng 4.2. Chu kì, lực đàn hồi và lực kéo về của con lắc lò xo (ngang và treo thẳng đứng) (Mức độ TH, VD, VDC).** Dấu hiệu nhận biết: tìm độ giãn ban đầu $\Delta l_0 = \frac{mg}{k}$, phân biệt lực kéo về cực đại $kA$ với lực đàn hồi cực đại $k(\Delta l_0 + A)$ và cực tiểu ($0$ nếu $A \ge \Delta l_0$, hoặc $k(\Delta l_0 - A)$ nếu $A < \Delta l_0$), thời gian lò xo nén trong một chu kì.
- **Dạng 4.3. Con lắc đơn dao động nhỏ (Mức độ TH, VD).** Dấu hiệu nhận biết: tính chu kì $T = 2\pi\sqrt{\frac{l}{g}}$, biến thiên chu kì theo chiều dài $l$ hoặc vị trí địa lí có $g$ thay đổi, liên hệ li độ cong $s = l\alpha$ và cơ năng $W = \frac{1}{2}mgl\alpha_0^2$.

### Dạng 5. Dao động tắt dần, dao động cưỡng bức và cộng hưởng

- **Dạng 5.1. Nhận diện đặc điểm tắt dần, duy trì và cưỡng bức (Mức độ NB, TH).** Dấu hiệu nhận biết: hỏi tần số dao động cưỡng bức bằng tần số ngoại lực $f_{\text{nl}}$ (không phải $f_0$), điều kiện cộng hưởng $f_{\text{nl}} = f_0$.
- **Dạng 5.2. Đọc đồ thị cộng hưởng và tính tốc độ gây rung lắc cực đại (Mức độ TH, VD).** Dấu hiệu nhận biết: đoàn tàu chạy qua các mối nối thanh ray cách nhau $L$ (tính $v = L/T_0$), người xách xô nước đi đều bước dài $L$, so sánh biên độ hai điểm trên đồ thị cộng hưởng $A(f)$ đối xứng gần $f_0$.
- **Dạng 5.3. Độ giảm biên độ và số dao động của dao động tắt dần có ma sát khô không đổi (Mức độ VDC).** Dấu hiệu nhận biết: con lắc lò xo ngang có hệ số ma sát $\mu$, độ giảm biên độ sau mỗi nửa chu kì $\Delta A_{1/2} = \frac{2\mu mg}{k}$ và tốc độ cực đại đạt được tại vị trí cân bằng tạm $x_0 = \frac{\mu mg}{k}$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một chất điểm dao động điều hòa theo phương trình $x = 8\cos\left(2\pi t - \frac{\pi}{3}\right)\text{ cm}$. Hãy tìm:
1) Khoảng thời gian ngắn nhất từ lúc $t = 0$ đến khi chất điểm đi qua vị trí có tốc độ $v = 8\pi\sqrt{3}\text{ cm/s}$ lần thứ 3.
2) Quãng đường vật đi được trong khoảng thời gian $\Delta t = \frac{7}{6}\text{ s}$ kể từ $t = 0$.

### Cách 1. Phương pháp đại số giải phương trình lượng giác

- **Các bước thực hiện:**
  Chu kì $T = \frac{2\pi}{2\pi} = 1\text{ s}$, vận tốc cực đại $v_{\max} = \omega A = 16\pi\text{ cm/s}$.
  1) Điều kiện tốc độ $|v| = 8\pi\sqrt{3} = \frac{\sqrt{3}}{2}v_{\max} \Rightarrow \left|\sin\left(2\pi t - \frac{\pi}{3}\right)\right| = \frac{\sqrt{3}}{2}$.
  Suy ra $2\pi t - \frac{\pi}{3} = \pm \frac{\pi}{3} + k\pi$ với $k \in \mathbb{Z}$.
  Giải hai họ nghiệm với $t > 0$:
  Họ 1: $2\pi t = \frac{2\pi}{3} + k\pi \Rightarrow t = \frac{1}{3} + \frac{k}{2}$ cho các nghiệm dương $\frac{1}{3}; \frac{5}{6}; \frac{4}{3}\text{ s}$.
  Họ 2: $2\pi t = k\pi \Rightarrow t = \frac{k}{2}$ cho các nghiệm dương $\frac{1}{2}; 1; \frac{3}{2}\text{ s}$ (chú ý $t = 0$ có $|v| = 8\pi\sqrt{3}$ nhưng đề hỏi thời gian ngắn nhất kể từ $t = 0$, cần xác định rõ có tính mốc $t = 0$ hay không; nếu chỉ tính các lần sau $t = 0$, sắp xếp thứ tự tăng dần: lần 1 tại $\frac{1}{3}\text{ s}$, lần 2 tại $\frac{1}{2}\text{ s}$, lần 3 tại $\frac{5}{6}\text{ s}$).
  2) Với $\Delta t = \frac{7}{6}\text{ s} = T + \frac{T}{6}$, tính vị trí đầu $x(0) = 4\text{ cm}$ ($v > 0$), vị trí cuối $x(\frac{1}{6}) = 8\cos(0) = 8\text{ cm}$, nên quãng đường trong $\frac{T}{6}$ là $8 - 4 = 4\text{ cm}$, tổng quãng đường $S = 4A + 4 = 36\text{ cm}$.
- **Khi nào dùng:** Khi góc pha lẻ không nằm trên các cung đặc biệt ($\frac{\pi}{6}, \frac{\pi}{4}, \frac{\pi}{3}$) và cần viết lời giải tự luận chặt chẽ.
- **Ưu điểm:** Chính xác tuyệt đối với mọi góc pha bất kì.
- **Giới hạn dễ sai:** Rất dễ sắp xếp nhầm thứ tự thời gian giữa hai họ nghiệm $\pm \alpha + k\pi$ hoặc đếm nhầm mốc $t = 0$ khi $|v(0)|$ trùng đúng giá trị cần tìm.

### Cách 2. Phương pháp vòng tròn lượng giác pha (Khuyên dùng làm công cụ chủ lực)

- **Các bước thực hiện:**
  Vẽ đường tròn bán kính $A = 8\text{ cm}$, tốc độ góc $\omega = 2\pi\text{ rad/s}$ (quay ngược chiều kim đồng hồ).
  Tại $t = 0$, pha $\varphi_0 = -\frac{\pi}{3}$ (nằm ở góc phần tư IV, $x = +4\text{ cm}$, đang đi theo chiều dương).
  Điều kiện $|v| = \frac{\sqrt{3}}{2}v_{\max}$ tương ứng $|x| = \frac{A}{2} = 4\text{ cm}$, là 4 điểm trên đường tròn có pha $\pm \frac{\pi}{3}$ và $\pm \frac{2\pi}{3}$.
  Quay ngược chiều kim đồng hồ từ $-\frac{\pi}{3}$:
  - Điểm 1 gặp tại $+\frac{\pi}{3}$ (góc quét $\frac{2\pi}{3}$).
  - Điểm 2 gặp tại $+\frac{2\pi}{3}$ (góc quét $\pi$).
  - Điểm 3 gặp tại $-\frac{2\pi}{3}$ (tức $+\frac{4\pi}{3}$, tổng góc quét $\Delta\varphi = \frac{4\pi}{3} - (-\frac{\pi}{3}) = \frac{5\pi}{3}$).
  Suy ra ngay $t_3 = \frac{\Delta\varphi}{\omega} = \frac{5\pi/3}{2\pi} = \frac{5}{6}\text{ s}$.
  Cho câu 2: $\Delta t = \frac{7}{6}\text{ s} = 1T + \frac{T}{6}$. Một chu kì đi đúng $4A = 32\text{ cm}$. Trong $\frac{T}{6}$, vectơ quét thêm góc $\frac{\pi}{3}$ từ pha $-\frac{\pi}{3}$ đến pha $0$ (từ $x = 4\text{ cm}$ tới biên dương $x = 8\text{ cm}$), đi thêm đúng $4\text{ cm}$. Tổng $S = 32 + 4 = 36\text{ cm}$.
- **Khi nào dùng:** Gần như mọi bài toán thời gian, số lần qua vị trí, quãng đường và độ lệch pha trong đề thi trắc nghiệm THPT và ĐGNL.
- **Ưu điểm:** Trực quan 100%, không bao giờ phải sắp xếp họ nghiệm và thấy ngay vật có quay đầu ở biên hay không để không cộng nhầm độ dịch chuyển thành quãng đường.
- **Giới hạn dễ sai:** Quên quy ước chiều quay ngược chiều kim đồng hồ (nửa trên ứng với $v < 0$ đi theo chiều âm, nửa dưới ứng với $v > 0$ đi theo chiều dương).

### Cách 3. Phương pháp trục thời gian kết hợp kiểm chứng bằng bảng `TABLE` Casio

- **Các bước thực hiện:** Trên trục thẳng từ $-A$ đến $+A$, ghi nhớ các khoảng thời gian chuẩn: $0 \to \frac{A}{2}$ mất $\frac{T}{12}$, $\frac{A}{2} \to A$ mất $\frac{T}{6}$. Đi từ $+\frac{A}{2}$ theo chiều dương sang $+A$ ($\frac{T}{6}$), quay về $+\frac{A}{2}$ ($\frac{T}{6}$, lần 1), đi tiếp qua $0$ sang $-\frac{A}{2}$ ($\frac{T}{12} + \frac{T}{12} = \frac{T}{6}$, lần 2), ra $-A$ rồi vòng về $-\frac{A}{2}$ ($\frac{T}{6} + \frac{T}{6} = \frac{T}{3}$, lần 3). Tổng thời gian $\frac{T}{6} + \frac{T}{6} + \frac{T}{6} + \frac{T}{3} = \frac{5T}{6} = \frac{5}{6}\text{ s}$.
- **Khi nào dùng:** Khi chỉ hỏi các mốc đặc biệt $0, \pm\frac{A}{2}, \pm\frac{A\sqrt{2}}{2}, \pm\frac{A\sqrt{3}}{2}, \pm A$.
- **Ưu điểm:** Nhẩm miệng cực nhanh mà không cần vẽ đường tròn.
- **Giới hạn dễ sai:** Bó tay với các li độ lẻ (như $x = 3\text{ cm}$ khi $A = 8\text{ cm}$) và dễ sót chiều chuyển động tại mốc biên.

## 4. Các bẫy đề thi kinh điển

1. **Nhầm đơn vị $\text{cm}$ và $\text{m}$ khi tính cơ năng và lực kéo về.** Đề luôn cho biên độ $A$ tính bằng $\text{cm}$ (ví dụ $A = 5\text{ cm}$) rồi hỏi cơ năng tính bằng $\text{J}$ hoặc $\text{mJ}$. Nếu quên đổi $5\text{ cm} = 0,05\text{ m}$ trước khi bình phương, đáp số sẽ sai lệch $10^4$ lần.
2. **Nhầm giữa vận tốc $v$ (có dấu) và tốc độ $|v|$ (không âm), gia tốc $a$ và độ lớn gia tốc $|a|$.** Đề hỏi "lần đầu tiên vận tốc bằng $-v_{\max}/2$" chỉ có 2 điểm trên đường tròn (nửa trên), còn "tốc độ bằng $v_{\max}/2$" có tới 4 điểm trên cả hai nửa đường tròn.
3. **Nhầm giữa lực kéo về và lực đàn hồi ở con lắc lò xo treo thẳng đứng.** Lực kéo về luôn bằng $-kx$ (triệt tiêu tại vị trí cân bằng $O$), còn lực đàn hồi bằng $k|\Delta l_0 \pm x|$ (triệt tiêu tại vị trí lò xo không biến dạng cách $O$ một đoạn $\Delta l_0$). Nếu $A < \Delta l_0$, lực đàn hồi không bao giờ bằng $0$ mà cực tiểu là $k(\Delta l_0 - A)$.
4. **Nhầm chu kì biến thiên của động năng và thế năng với chu kì dao động.** Động năng và thế năng biến thiên tuần hoàn với chu kì $T' = \frac{T}{2}$ và tần số $f' = 2f$, đồng thời khoảng thời gian ngắn nhất giữa hai lần liên tiếp $W_{\text{đ}} = W_{\text{t}}$ là $\frac{T}{4}$ chứ không phải $\frac{T}{2}$.
5. **Bẫy tần số dao động cưỡng bức (Phần II Đúng/Sai).** Đề gài câu "Khi xảy ra dao động cưỡng bức ổn định, hệ dao động với tần số riêng $f_0$" (Sai, hệ luôn dao động với tần số của ngoại lực cưỡng bức $f_{\text{nl}}$; chỉ khi cộng hưởng mới có $f_{\text{nl}} = f_0$).
6. **Bẫy tính quãng đường khi quên vật đổi chiều tại biên.** Học sinh lấy $|x(t_2) - x(t_1)|$ làm quãng đường trong khi vật đã chạy tới biên rồi quay ngược lại.
7. **Bẫy chuyển động nhanh dần và chậm dần trong dao động điều hòa.** Vật chuyển động nhanh dần khi đi từ biên về vị trí cân bằng (không phải nhanh dần đều vì gia tốc biến thiên theo li độ!), và chậm dần khi đi từ vị trí cân bằng ra biên.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Bản đồ vòng tròn lượng giác pha gắn sẵn 12 tia đặc biệt.** Đặt một hình tham chiếu chuẩn với các góc $0, \pm\frac{\pi}{6}, \pm\frac{\pi}{4}, \pm\frac{\pi}{3}, \pm\frac{\pi}{2}, \pm\frac{2\pi}{3}, \pm\frac{3\pi}{4}, \pm\frac{5\pi}{6}, \pi$, đánh dấu rõ nửa trên ($v < 0$) và nửa dưới ($v > 0$).
2. **Khung đối chiếu 3 đại lượng đồng thời $x, v, a$.** Trình bày theo 3 hàng đồng bộ về pha: $v$ sớm pha $\frac{\pi}{2}$ so với $x$, $a$ sớm pha $\frac{\pi}{2}$ so với $v$, và $a$ ngược pha $\pi$ so với $x$. Nhấn mạnh hai hình học quen thuộc: cặp vuông pha tạo phương trình elip $\left(\frac{u}{U_0}\right)^2 + \left(\frac{w}{W_0}\right)^2 = 1$, cặp ngược pha tạo đoạn thẳng qua gốc $a = -\omega^2 x$.
3. **Sơ đồ 3 vị trí mốc cho con lắc lò xo treo thẳng đứng.** Vẽ song song lò xo ở 3 trạng thái: tự nhiên ($l_0$), cân bằng ($l_0 + \Delta l_0$), và đang dao động ($l_0 + \Delta l_0 + x$) để triệt tiêu tận gốc nhầm lẫn giữa $F_{\text{kv}}$ và $F_{\text{đh}}$.
4. **Quy trình đọc đồ thị $(x-t)$ trong 4 bước.** Bước 1 đọc biên độ $A$ từ đỉnh và đáy; Bước 2 tìm $T$ từ hai đỉnh, hai nút hoặc hai điểm cùng trạng thái; Bước 3 xác định $x(0)$ và chiều tăng giảm ngay sau $t = 0$ để chấm đúng điểm trên đường tròn suy ra $\varphi$; Bước 4 thay lại 1 điểm mốc khác trên đồ thị để tự kiểm tra phương trình.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM đối chiếu $x, v, a$, bảng so sánh 3 loại dao động (tắt dần, duy trì, cưỡng bức), alerts cảnh báo đổi $\text{cm} \to \text{m}$.
- `StemMarkdownRenderer`: hỗ trợ tốt `\omega`, `\varphi`, `\Delta\varphi`, `\pi`, `\sqrt{...}`, phân số và hệ thức độc lập thời gian.
- `math-2d`: vẽ được đường hàm cosin đơn giản tĩnh như $8\cos(2\pi x - \pi/3)$, nhưng không vẽ được vòng tròn pha đồng bộ và không đánh dấu góc quét $\Delta\varphi$.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-phasor` (P0, tối quan trọng cho cả lớp 11 và dòng xoay chiều lớp 12).** Hiển thị song song vòng tròn lượng giác pha bên trái và đồ thị $x(t)$ (hoặc hai dao động lệch pha) bên phải, có điểm quay đồng bộ, tô cung góc quét $\Delta\varphi$ và chấm sáng các điểm giao với đường thẳng $x = x_0$.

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

2. **Khối fence mới `physics-motion-graph` hỗ trợ đồ thị năng lượng $(W_{\text{đ}}, W_{\text{t}})$ theo $t$ và theo $x$ kèm đường cong cộng hưởng $A(f)$ (P1).** Vẽ đồ thị $A(f)$ nhiều đường ứng với lực cản nhỏ và lực cản lớn (đỉnh cộng hưởng nhọn cao so với đỉnh tù thấp).
3. **Khối MDC mới `::casio-verify` (P1).** Hướng dẫn kiểm tra thời điểm giao điểm bằng chế độ `TABLE` (`MENU 8`) trên Casio fx-580VN X và tính tổng hợp hai dao động bằng số phức `CMPLX` (`MENU 2`, cú pháp $A_1 \angle \varphi_1 + A_2 \angle \varphi_2$).
4. **Nâng cấp `ParameterSandboxManipulative` sang đa tham số phi tuyến (P1).** Cho phép học sinh chỉnh độ cứng $k$, khối lượng $m$ (hoặc chiều dài $l$, gia tốc $g$) để thấy $T = 2\pi\sqrt{\frac{m}{k}}$ thay đổi theo hàm căn bậc hai chứ không phải tuyến tính.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Đọc $A, \omega, \varphi$ từ phương trình chuẩn, mối liên hệ pha giữa $x, v, a$, chu kì biến thiên $W_{\text{đ}}$ và $W_{\text{t}}$, đặc điểm tần số dao động cưỡng bức và điều kiện cộng hưởng.
- **Nhóm B (TH, 5 câu).** Viết phương trình từ đồ thị $(x-t)$ cơ bản, tính tốc độ và gia tốc bằng hệ thức độc lập, tính chu kì con lắc lò xo và con lắc đơn, tính tốc độ gây cộng hưởng trên đường ray.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Đồ thị hai dao động cùng tần số $x_1(t), x_2(t)$ hoặc đồ thị $W_{\text{t}}(t)$ kèm 4 nhận định (đọc chu kì, tính độ lệch pha, tính tốc độ cực đại, xác định thời điểm gặp nhau); bài thực hành đo chu kì con lắc đơn kiểm tra $T^2$ tỉ lệ $l$.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Tìm thời điểm qua vị trí $x_0$ lần thứ $n$, tìm quãng đường $S$ trong $\Delta t$ lẻ, tính thời gian lò xo bị nén trong một chu kì hoặc tốc độ cực đại trong dao động tắt dần ma sát khô.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia 2025 trở đi.** Theo cấu trúc đề tham khảo của Bộ GD&ĐT, kiến thức lớp 11 (đặc biệt Dao động và Sóng) chiếm khoảng $10\%$ đến $15\%$ đề thi THPT, thường rơi vào câu đọc đồ thị $(x-t)$ hoặc $W_{\text{t}}(t)$ và bài tính nhanh Phần III. Ngoài ra, vòng tròn pha từ chương này được dùng lại trực tiếp cho bài suất điện động và dòng điện xoay chiều ở Chương 3 Vật lí 12.
- **ĐGNL HSA, V-ACT và TSA.** Tỉ trọng câu hỏi Dao động lớp 11 rất lớn (thường 2 đến 3 câu), đặc biệt chuộng dạng đồ thị năng lượng, đọc độ lệch pha từ hai đường hình sin và bài toán ứng dụng cộng hưởng kỹ thuật.

## 8. Những điểm có thể đang bỏ sót

1. **Tổng hợp hai dao động điều hòa cùng phương cùng tần số bị giảm tải trong SGK lõi nhưng vẫn có mặt trong đề ĐGNL và câu mở rộng.** GDPT 2018 không tách bài Tổng hợp dao động riêng như lớp 12 cũ, chỉ dạy độ lệch pha hai dao động; tuy nhiên học sinh thi HSA, V-ACT, TSA và học sinh giỏi vẫn gặp bài khoảng cách cực đại giữa hai vật $d_{\max} = \sqrt{A_1^2 + A_2^2 - 2A_1 A_2 \cos\Delta\varphi}$. Cần đặt mục này thành chuyên đề mở rộng có gắn nhãn rõ để tránh gây hoang mang cho học sinh chỉ ôn thi cơ bản.
2. **Học sinh lớp 11 chưa vững đạo hàm hàm lượng giác ở đầu học kì I.** Trong Toán 11, chương Đạo hàm học ở tận học kì II, trong khi đầu học kì I Vật lí 11 đã dùng ngay $v = x' = -\omega A\sin(\omega t + \varphi)$ và $a = v' = -\omega^2 x$. Nếu giảng Vật lí bằng ngôn ngữ đạo hàm sớm, học sinh sẽ bị "đơ". Cần giải thích trực giác bằng hình chiếu chuyển động tròn đều trước, rồi mới ghi chú liên hệ đạo hàm khi học sinh sang kì II.
3. **Trình bày đồ thị hình sin và vòng tròn pha cạnh nhau trên màn hình điện thoại.** Trên màn hình rộng máy tính, đặt vòng tròn bên trái và sóng $x(t)$ bên phải rất đẹp; nhưng trên điện thoại 375px phải chuyển sang xếp dọc (vòng tròn trên, đồ thị dưới) nhưng vẫn giữ đường gióng đồng bộ hoặc nút tua thời gian $t$ chạm tay.
4. **Con lắc lò xo có chiều dài và lực kéo ở trạng thái nén/giãn bị lướt nhanh trong một số bộ sách.** Vì SGK mới gộp con lắc lò xo vào bài năng lượng, nhiều học sinh không được luyện kỹ trường hợp $A > \Delta l_0$ (có giai đoạn lò xo bị nén) dẫn đến mất điểm khi gặp câu phân hóa. Cần giữ trọn dạng bài này trong cây phân dạng VD/VDC.
5. **Lỗi nhầm đơn vị góc giữa độ và radian trên Casio.** Học sinh hay bấm $\cos(2\pi \cdot 0,25 - \pi/3)$ khi máy đang ở chế độ `DEG` dẫn đến sai toàn bộ kết quả. Mọi ví dụ mẫu dùng hàm lượng giác cần nhắc biểu tượng kiểm tra `RAD` ngay ở dòng nhập máy.
