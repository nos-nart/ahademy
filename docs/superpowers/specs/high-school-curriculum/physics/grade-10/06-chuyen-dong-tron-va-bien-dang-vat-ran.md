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

# Chuyển động tròn đều và biến dạng của vật rắn

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Chuyển động tròn đều ẩn chứa một nghịch lí thú vị cho người mới học: tốc độ của vật không hề thay đổi nhưng vật vẫn có gia tốc khác không. Lí do là vectơ vận tốc luôn đổi hướng liên tục để tiếp tuyến với đường tròn, và gia tốc hướng tâm $\vec{a}_{\text{ht}}$ chính là gia tốc bẻ cong quỹ đạo đó hướng vào tâm. Đồng thời, lực hướng tâm không phải một loại lực vật lí mới phát minh thêm, mà là tên gọi vai trò của một lực có sẵn (hoặc hợp của nhiều lực như ma sát, lực căng, trọng lực, lực hấp dẫn) đang kéo vật hướng vào tâm quỹ đạo.

Giải thích dễ hiểu cho phần biến dạng vật rắn: hãy tưởng tượng các nguyên tử bên trong thanh thép như những viên bi nối nhau bằng các lò xo siêu nhỏ. Khi bạn kéo giãn thanh thép trong giới hạn đàn hồi, các lò xo vi mô bị kéo căng ra và sinh lực đàn hồi kéo ngược về vị trí cũ tỉ lệ thuận với độ biến dạng (định luật Hooke). Nếu kéo vượt qua giới hạn đàn hồi, các mối nối nguyên tử trượt khỏi vị trí cũ khiến thanh bị biến dạng dẻo vĩnh viễn và cuối cùng đứt gãy.

### Móc nối thực tế

Các đoạn đường đua xe công thức 1 và đường cao tốc ở khúc cua gấp luôn được thiết kế nghiêng vào trong tâm cua để thành phần nằm ngang của phản lực mặt đường hỗ trợ làm lực hướng tâm, giúp xe ôm cua an toàn ở tốc độ cao ngay cả khi mặt đường trơn ướt. Vệ tinh địa tĩnh bay quanh Trái Đất dùng chính lực hấp dẫn làm lực hướng tâm. Trong kỹ thuật cơ khí, hệ thống giảm xóc lò xo ô tô, cầu treo cáp thép và cân lực kế đều thiết kế dựa trên vùng đàn hồi tuyến tính của định luật Hooke.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành hai chương cuối sách lớp 10: Chương VI Chuyển động tròn đều (2 bài: Động học chuyển động tròn đều, Lực hướng tâm và gia tốc hướng tâm) và Chương VII Biến dạng của vật rắn và áp suất chất lỏng (3 bài: Biến dạng kéo nén và đặc tính lò xo, Định luật Hooke, Áp suất chất lỏng).
- **Chân trời sáng tạo (CTST).** Tách thành Chương 8 Chuyển động tròn đều (2 bài: Mô tả chuyển động tròn và Lực hướng tâm) và Chương 9 Biến dạng của vật rắn (1 bài lớn gộp biến dạng kéo nén, giới hạn đàn hồi và định luật Hooke, trong khi áp suất chất lỏng đã dạy ở phần Động lực học).
- **Cánh diều (CD).** Trình bày Chủ đề 5 Chuyển động tròn (2 bài) và Chủ đề 6 Biến dạng của vật rắn (1 bài gộp đặc tính đàn hồi và định luật Hooke có thực hành đo độ cứng $k$ của lò xo).

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Độ dịch chuyển góc $\theta$ (hoặc $\Delta\varphi$): radian ($\text{rad}$, với $2\pi\text{ rad} = 360^\circ$).
- Tốc độ góc $\omega$: $\text{rad/s}$; chu kì $T$: $\text{s}$; tần số $f$: $\text{Hz}$ ($\text{vòng/s}$). Chú ý quy đổi tốc độ quay kỹ thuật $\text{rpm}$ (vòng/phút): $f = \frac{n}{60}\text{ Hz}$.
- Gia tốc hướng tâm $a_{\text{ht}} = \frac{v^2}{r} = \omega^2 r$: $\text{m/s}^2$; lực hướng tâm $F_{\text{ht}} = m a_{\text{ht}}$: $\text{N}$.
- Độ cứng lò xo $k$: $\text{N/m}$; độ biến dạng $\Delta l = |l - l_0|$: $\text{m}$; lực đàn hồi $F_{\text{đh}} = k|\Delta l|$: $\text{N}$.

### Mục tiêu năng lực cần đạt

1. Nắm chắc khái niệm radian, chuyển đổi linh hoạt giữa $v, \omega, T, f, r$ và tính gia tốc hướng tâm cho các bài toán kim đồng hồ, đĩa quay, bánh xe, vệ tinh.
2. Nhận diện đúng lực (hoặc hợp lực) nào đóng vai trò lực hướng tâm trong các tình huống thực tế: xe qua cầu vồng, xe qua cầu lõm, xe chạy trên đường cua ngang có ma sát, đường cua nghiêng, con lắc nón và vòng xiếc đứng.
3. Phân biệt biến dạng kéo, biến dạng nén, giới hạn đàn hồi và ứng dụng định luật Hooke $F_{\text{đh}} = k|\Delta l|$ cho lò xo treo thẳng đứng, lò xo trên mặt phẳng nghiêng, ghép nối tiếp và song song cơ bản.
4. Đọc và xử lí đồ thị $(F_{\text{đh}} - \Delta l)$ hoặc $(F_{\text{đh}} - l)$ để xác định chiều dài tự nhiên $l_0$ và độ cứng $k$ (kèm sai số thí nghiệm).

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Động học chuyển động tròn đều

- **Dạng 1.1. Tính $v, \omega, T, f, a_{\text{ht}}$ và đổi đơn vị radian, vòng/phút (Mức độ NB, TH).** Dấu hiệu nhận biết: đề cho cánh quạt quay $300\text{ vòng/phút}$, bánh xe đường kính $d$ chạy tốc độ $v$, hoặc đầu kim giờ và kim phút đồng hồ.
- **Dạng 1.2. Bài toán hai vật chuyển động tròn đều gặp nhau (Mức độ VD).** Dấu hiệu nhận biết: kim giờ và kim phút trùng nhau hoặc vuông góc nhau sau bao lâu; hai vận động viên chạy cùng chiều hoặc ngược chiều trên sân tròn.
- **Dạng 1.3. Chuyển động quay của Trái Đất và vệ tinh nhân tạo (Mức độ TH, VD).** Dấu hiệu nhận biết: tính tốc độ dài của một điểm trên vĩ độ $\varphi$ ($r = R_{\text{TĐ}}\cos\varphi$), hoặc vệ tinh địa tĩnh có chu kì đúng bằng $24\text{ giờ}$.

### Dạng 2. Động lực học chuyển động tròn đều và lực hướng tâm

- **Dạng 2.1. Ô tô chuyển động qua cầu vồng (lồi) và cầu võng (lõm) (Mức độ TH, VD).** Dấu hiệu nhận biết: tìm áp lực của xe lên mặt cầu tại điểm cao nhất của cầu vồng ($N = P - \frac{mv^2}{r}$) hoặc điểm thấp nhất của cầu lõm ($N = P + \frac{mv^2}{r}$), và tốc độ giới hạn để xe không bay khỏi cầu vồng.
- **Dạng 2.2. Ô tô vào khúc cua ngang có ma sát và khúc cua nghiêng (Mức độ VD, VDC).** Dấu hiệu nhận biết: tìm tốc độ an toàn cực đại để xe không trượt văng ra ngoài cua ngang ($v_{\max} = \sqrt{\mu g r}$), hoặc tìm góc nghiêng mặt đường $\theta$ để xe ôm cua tốc độ $v$ không cần lực ma sát ngang ($\tan\theta = \frac{v^2}{gr}$).
- **Dạng 2.3. Con lắc nón và vật quay trên bàn xoay có ma sát hoặc lò xo (Mức độ VD, VDC).** Dấu hiệu nhận biết: vật treo dây quay thành hình nón góc lệch $\alpha$ so với phương thẳng đứng, hoặc vật đặt trên đĩa quay ngang tìm $\omega_{\max}$ để vật không trượt.
- **Dạng 2.4. Vật quay trong mặt phẳng thẳng đứng (dây treo và vòng xiếc) (Mức độ VDC).** Dấu hiệu nhận biết: tìm lực căng dây ở điểm cao nhất và thấp nhất, kết hợp bảo toàn cơ năng để tìm tốc độ tối thiểu tại đỉnh vòng xiếc $v_{\text{đỉnh min}} = \sqrt{gr}$.

### Dạng 3. Biến dạng vật rắn và định luật Hooke

- **Dạng 3.1. Xác định độ cứng $k$, chiều dài tự nhiên $l_0$ và độ biến dạng lò xo (Mức độ NB, TH).** Dấu hiệu nhận biết: treo lần lượt hai quả nặng $m_1, m_2$ cho chiều dài $l_1, l_2$ của cùng một lò xo, lập tỉ số tìm $l_0$ và $k$.
- **Dạng 3.2. Đọc đồ thị lực đàn hồi theo chiều dài $(F - l)$ hoặc $(F - \Delta l)$ (Mức độ TH, VD).** Dấu hiệu nhận biết: đồ thị là đường thẳng không đi qua gốc tọa độ cắt trục hoành tại $l_0$, có đoạn cong ở cuối báo hiệu vượt quá giới hạn đàn hồi.
- **Dạng 3.3. Cân bằng vật gắn lò xo trên mặt phẳng nghiêng, trong thang máy hoặc trên đĩa quay (Mức độ VD, VDC).** Dấu hiệu nhận biết: lò xo giữ vật đứng yên trên mặt dốc có hoặc không có ma sát, hoặc lò xo đóng vai trò lực hướng tâm kéo vật chuyển động tròn đều trên mặt bàn nhẵn ($k(l - l_0) = m\omega^2 l$).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một ô tô khối lượng $m = 1200\text{ kg}$ chạy vào khúc cua tròn bán kính $r = 100\text{ m}$. Mặt đường ở khúc cua được đắp nghiêng vào tâm một góc $\alpha$ so với phương ngang sao cho ở tốc độ thiết kế $v_0 = 72\text{ km/h}$ ($20\text{ m/s}$), xe ôm cua hoàn toàn an toàn ngay cả khi đường đóng băng không có ma sát. Lấy $g = 10\text{ m/s}^2$.
1) Tính góc nghiêng $\alpha$ của mặt đường.
2) Nếu đường khô có hệ số ma sát nghỉ ngang $\mu = 0,5$, tìm tốc độ cực đại $v_{\max}$ để xe không bị trượt văng ra mép ngoài.

### Cách 1. Chọn hệ trục chuẩn của chuyển động tròn đều (Ox hướng ngang vào tâm, Oy thẳng đứng)

- **Các bước thực hiện:**
  Vì tâm quỹ đạo tròn nằm trên mặt phẳng nằm ngang, vectơ gia tốc hướng tâm $\vec{a}_{\text{ht}}$ hoàn toàn nằm ngang, KHÔNG dọc theo mặt nghiêng. Do đó chọn $Ox$ nằm ngang hướng vào tâm và $Oy$ thẳng đứng lên trên là bước then chốt.
  1) Khi không có ma sát, chỉ có trọng lực $\vec{P}$ (hướng thẳng xuống) và phản lực $\vec{N}$ (vuông góc mặt đường, hợp phương thẳng đứng góc $\alpha$).
  Chiếu lên $Oy$: $N\cos\alpha = mg$.
  Chiếu lên $Ox$: $N\sin\alpha = m\frac{v_0^2}{r}$.
  Chia hai phương trình thu được $\tan\alpha = \frac{v_0^2}{gr} = \frac{20^2}{10 \cdot 100} = 0,4 \Rightarrow \alpha \approx 21,8^\circ$.
  2) Khi chạy ở $v_{\max} > v_0$, xe có xu hướng trượt lên mép ngoài nên ma sát nghỉ cực đại $F_{\text{ms}} = \mu N$ hướng xuống dọc theo mặt nghiêng.
  Chiếu lên $Oy$: $N\cos\alpha - \mu N\sin\alpha = mg$.
  Chiếu lên $Ox$: $N\sin\alpha + \mu N\cos\alpha = m\frac{v_{\max}^2}{r}$.
  Chia vế theo vế và chia cả tử mẫu cho $\cos\alpha$:
$$\frac{v_{\max}^2}{gr} = \frac{\tan\alpha + \mu}{1 - \mu\tan\alpha} = \frac{0,4 + 0,5}{1 - 0,5 \cdot 0,4} = \frac{0,9}{0,8} = 1,125 \Rightarrow v_{\max} = \sqrt{1,125 \cdot 1000} \approx 33,54\text{ m/s} \approx 120,7\text{ km/h}$$
- **Khi nào dùng:** Mọi bài toán chuyển động tròn đều trên mặt nón, đường cua nghiêng và con lắc nón.
- **Ưu điểm:** Không phải phân tích vectơ gia tốc $\vec{a}_{\text{ht}}$ thành hai thành phần, biểu thức cuối rút gọn cực đẹp theo $\tan\alpha$ và $\mu$.
- **Giới hạn dễ sai:** Học sinh quen tay từ Chương 3 chọn trục $Ox$ dọc theo mặt nghiêng, dẫn tới quên chiếu gia tốc hướng tâm $a_{\text{ht}}$ lên cả hai trục và ra sai đáp án $N = mg\cos\alpha$ (thực tế ở câu 1, $N = \frac{mg}{\cos\alpha} > mg$!).

### Cách 2. Phương pháp góc ma sát gộp phản lực toàn phần

- **Các bước thực hiện:** Đặt góc ma sát $\varphi$ thỏa $\tan\varphi = \mu$. Tại giới hạn trượt ra ngoài, phản lực toàn phần $\vec{R} = \vec{N} + \vec{F}_{\text{ms}}$ nghiêng thêm góc $\varphi$ về phía tâm so với pháp tuyến $\vec{N}$, tức là $\vec{R}$ tạo với phương thẳng đứng tổng góc $(\alpha + \varphi)$. Áp dụng ngay kết quả câu 1 cho vectơ $\vec{R}$ thay cho $\vec{N}$:
$$\frac{v_{\max}^2}{gr} = \tan(\alpha + \varphi) = \frac{\tan\alpha + \tan\varphi}{1 - \tan\alpha \tan\varphi} = \frac{\tan\alpha + \mu}{1 - \mu\tan\alpha}$$
  Tương tự, nếu hỏi tốc độ nhỏ nhất $v_{\min}$ để xe không trượt tụt vào mép trong khi $\tan\alpha > \mu$, chỉ cần đổi dấu thành $\tan(\alpha - \varphi)$.
- **Khi nào dùng:** Giải nhanh câu hỏi trắc nghiệm mức VDC hoặc kiểm chứng công thức của Cách 1.
- **Ưu điểm:** Không cần giải hệ chiếu lực dài dòng, nhớ đúng một công thức lượng giác $\tan(\alpha \pm \varphi)$ và nhìn thấy ngay điều kiện $1 - \mu\tan\alpha \le 0$ thì xe không bao giờ bị trượt văng dù tốc độ lớn đến đâu (chỉ lo bị lật).
- **Giới hạn dễ sai:** Chỉ đúng khi lực ma sát nằm hoàn toàn trong mặt phẳng vuông góc đường đi (xe chạy đều, không tăng hay giảm tốc độ tiếp tuyến).

## 4. Các bẫy đề thi kinh điển

1. **Vẽ thêm "lực hướng tâm" vào sơ đồ phân tích lực cùng lúc với các lực thật.** Đây là sai lầm nghiêm trọng nhất khi học chuyển động tròn đều. Trong bài cầu vồng, học sinh vẽ 3 lực: $\vec{P}$, $\vec{N}$ và thêm một mũi tên $\vec{F}_{\text{ht}}$ rồi viết sai phương trình. Lực hướng tâm là hợp lực của $\vec{P}$ và $\vec{N}$ hướng vào tâm, tức là $P - N = F_{\text{ht}}$, không phải một lực thứ ba độc lập.
2. **Chiếu sai phản lực $N$ trên đường cua nghiêng.** Như đã phân tích ở Mục 3, vật đứng yên trên dốc có $N = mg\cos\alpha$, nhưng xe chạy tròn đều trên đường cua nghiêng không ma sát có $N = \frac{mg}{\cos\alpha}$ vì thành phần $N\cos\alpha$ cân bằng với $mg$.
3. **Nhầm bán kính quỹ đạo $r$ với chiều dài dây $l$ trong con lắc nón và Trái Đất quay.** Trong con lắc nón góc lệch $\alpha$, bán kính vòng tròn ngang là $r = l\sin\alpha$, không phải $l$. Với điểm ở vĩ độ $\varphi$ trên Trái Đất, bán kính là $r = R\cos\varphi$.
4. **Dùng bán kính thay đổi khi lò xo quay tròn trên bàn ngang.** Khi lò xo gắn vật quay đều với tốc độ góc $\omega$, chiều dài lò xo lúc quay là $l = l_0 + \Delta l$ chính là bán kính quỹ đạo $r$. Học sinh rất hay viết nhầm $k\Delta l = m\omega^2 l_0$ thay vì $k\Delta l = m\omega^2 (l_0 + \Delta l)$, dẫn tới bỏ sót điều kiện cộng hưởng phá hủy $\omega < \sqrt{\frac{k}{m}}$.
5. **Đổi sai đơn vị $\text{vòng/phút}$ và nhầm chiều dài $l$ với độ giãn $\Delta l$ trong định luật Hooke.** Khi đề cho lò xo dài $l_1 = 24\text{ cm}$ lúc treo $100\text{ g}$, học sinh thay thẳng $0,24\text{ m}$ vào công thức $F = k\Delta l$ mà quên trừ $l_0$.
6. **Bẫy đồ thị $(F - \Delta l)$ vượt giới hạn đàn hồi (Phần II Đúng/Sai).** Đề cho đồ thị lực kéo theo độ giãn gồm đoạn thẳng tuyến tính $OA$ và đoạn cong $AB$, rồi hỏi "Hệ số góc tại mọi điểm trên đường cong đều bằng độ cứng $k$ của lò xo" (Sai, định luật Hooke chỉ đúng trên đoạn thẳng tuyến tính trong giới hạn đàn hồi).
7. **Bẫy chiều lực đàn hồi khi lò xo bị nén so với bị giãn.** Khi lò xo nén, lực đàn hồi đẩy vật ra hai đầu; khi giãn, lực đàn hồi kéo vật vào trong. Trong bài toán vật trên mặt phẳng nghiêng, cần xem đầu nào của lò xo được giữ cố định để xác định chính xác trạng thái giãn hay nén.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Quy tắc 2 bước nhận diện lực hướng tâm.** Bước 1 xác định chính xác vị trí tâm quỹ đạo $O$ nằm ở đâu trong không gian (đặc biệt trên đường cua nghiêng và con lắc nón, tâm nằm cùng độ cao với vật chứ không nằm ở đỉnh dây treo hay chân dốc). Bước 2 vẽ mọi lực thật và lấy tổng hình chiếu hướng về tâm $O$ đặt bằng $m\frac{v^2}{r}$ hoặc $m\omega^2 r$.
2. **Sơ đồ 4 bối cảnh cầu và cua kinh điển đặt trong lưới 2x2.** Ô 1 cầu vồng ($N = P - F_{\text{ht}}$), Ô 2 cầu lõm ($N = P + F_{\text{ht}}$), Ô 3 cua ngang ($F_{\text{msn}} = F_{\text{ht}}$), Ô 4 cua nghiêng ($N\sin\alpha = F_{\text{ht}}$). Đặt cạnh nhau giúp học sinh so sánh trực diện vì sao lên cầu vồng thấy "nhẹ bẫng" còn qua cầu lõm thấy "bị ép xuống ghế".
3. **Đồ thị thực nghiệm $(F - l)$ có vùng tô màu giới hạn đàn hồi.** Chỉ rõ giao điểm trục hoành là $l_0$, độ dốc đoạn tuyến tính là $k = \tan\beta$, và điểm uốn là giới hạn đàn hồi.
4. **Cầu nối mở đường lên Dao động điều hòa lớp 11.** Đặt ngay ở cuối bài Chuyển động tròn đều một hộp nhỏ minh họa hình chiếu của chất điểm chuyển động tròn đều lên đường kính chính là dao động điều hòa với cùng $\omega, T, f$.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: lưới bảng so sánh 4 bối cảnh lực hướng tâm, alerts cảnh báo lỗi vẽ thừa vectơ lực hướng tâm.
- `StemMarkdownRenderer`: hỗ trợ đầy đủ `\omega`, `\theta`, `\varphi`, `\Delta l`, `a_{\text{ht}}`, `F_{\text{đh}}`, phân số và căn thức.
- `ParameterSandboxManipulative`: minh họa trực tiếp định luật Hooke $F_{\text{đh}} = k \cdot \Delta l$ vì đây chính xác là quan hệ tuyến tính `multiplier * x` mà lab hiện tại đang hỗ trợ sẵn!

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-fbd` chế độ chuyển động tròn đều (P0).** Cần hỗ trợ các cảnh `banked_curve` (đường cua nghiêng có đánh dấu tâm $O$ nằm ngang bên trái/phải), `conical_pendulum` (con lắc nón vẽ rõ bán kính $r = l\sin\alpha$ khác $l$), `curved_bridge` (cầu lồi và cầu lõm) và `vertical_loop` (vòng xiếc).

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

2. **Khối fence mới `physics-motion-graph` hỗ trợ đồ thị thực nghiệm $(F - l)$ có đoạn tuyến tính và đoạn phi tuyến (P1).** Vẽ đoạn thẳng đi qua $(l_0, 0)$ với nhãn độ dốc $k$ và đoạn cong dẻo nét đứt sau giới hạn đàn hồi.
3. **Khối MDC mới `::experiment-lab-card` (P0).** Trình bày thí nghiệm đo độ cứng $k$ của lò xo bằng thước thẳng và bộ quả cân chuẩn $50\text{ g}$, kèm bảng 5 cặp $(m_i, l_i)$ để học sinh vẽ đường khớp tuyến tính tìm $l_0$ và $k$.
4. **Khối MDC mới `::formula-bridge` (P1).** Nối trực tiếp $(\omega, T, f, r)$ của Chuyển động tròn đều lớp 10 sang Dao động điều hòa lớp 11 và Chuyển động hạt mang điện trong từ trường lớp 12 ($R = \frac{mv}{|q|B}$).

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Định nghĩa radian, mối liên hệ $v = \omega r$ và $a_{\text{ht}} = \omega^2 r$, bản chất lực hướng tâm, phân biệt biến dạng kéo nén và định luật Hooke.
- **Nhóm B (TH, 5 câu).** Tính tốc độ dài và gia tốc hướng tâm của bánh xe hoặc vệ tinh, tính áp lực ô tô tại đỉnh cầu vồng và đáy cầu lõm, tìm $l_0$ và $k$ từ hai lần treo quả nặng.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Bài thí nghiệm đo độ cứng lò xo cho bảng $(m, l)$ kèm 4 mệnh đề (tìm $l_0$, tính $k$, nhận xét giới hạn đàn hồi khi thấy điểm đo cuối lệch tuyến tính, tính chiều dài khi treo vật trong thang máy); bài ô tô ôm khúc cua nghiêng có ma sát.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Tìm tốc độ an toàn cực đại trên đường cua nghiêng góc $\alpha$ có ma sát $\mu$, tìm tốc độ quay giới hạn của vật gắn lò xo trên bàn xoay, tìm độ cao tối thiểu thả vật vào vòng xiếc bán kính $R$.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Chuyển động tròn đều là công cụ số một để giải nhanh toàn bộ chương Dao động điều hòa lớp 11 bằng vòng tròn lượng giác pha, và định luật Hooke là nền trực tiếp cho con lắc lò xo lớp 11. Ngoài ra, bài toán hạt mang điện bay vuông góc vào từ trường đều (mở rộng Vật lí 12 và ĐGNL) dùng chính lực Lorentz làm lực hướng tâm.
- **ĐGNL HSA, V-ACT và TSA.** Rất hay hỏi bài thực tế về vệ tinh địa tĩnh, tốc độ góc kim đồng hồ, thiết kế góc nghiêng đường đua và đọc đồ thị $(F - l)$ tìm vùng đàn hồi.

## 8. Những điểm có thể đang bỏ sót

1. **Vật lí 10 GDPT 2018 đã bỏ chương Định luật vạn vật hấp dẫn khỏi nội dung cốt lõi (chuyển sang Chuyên đề học tập Trường hấp dẫn).** Tuy nhiên nhiều bài tập vệ tinh ở chương Chuyển động tròn đều vẫn cho gia tốc trọng trường ở độ cao $h$ hoặc bán kính quỹ đạo $r$. Cần giữ ranh giới chương trình rõ ràng: không đòi học sinh thuộc hằng số $G$ trong bài chuẩn nếu đề không cho, nhưng mở liên kết tới Chuyên đề học tập cho nhóm học sinh ôn ĐGNL và HSG.
2. **Nhầm lẫn khái niệm lực li tâm trong đời sống với lực hướng tâm trong hệ quy chiếu quán tính.** Học sinh đi ô tô qua cua luôn cảm thấy "có lực đẩy mình văng ra ngoài", nên rất dễ tin lực li tâm là lực thật. Cần một mục giải thích ngắn rõ ràng: cảm giác bị văng ra là do quán tính muốn đi thẳng theo tiếp tuyến, còn ghế xe phải đẩy ngược vào tâm để tạo lực hướng tâm.
3. **Biến dạng kéo nén của thanh trụ và ứng suất cơ học trong các bộ sách khác nhau.** Một số đề trường chuyên vẫn khai thác công thức $k = E\frac{S}{l_0}$ (suất Young $E$) dù GDPT 2018 giảm tải phần tính toán suất Young đại trà. Cần gắn nhãn rõ đây là phần mở rộng/ĐGNL để tránh làm quá tải học sinh lớp 10 cơ bản.
4. **Cắt và ghép lò xo chưa được nối mạch mượt giữa lớp 10 và lớp 11.** Khi học định luật Hooke lớp 10, dạy sớm trực giác "cắt đôi lò xo thì độ cứng tăng gấp đôi ($k_1 l_1 = k_2 l_2 = k_0 l_0$)" và ghép nối tiếp, song song ở mức đơn giản sẽ giúp học sinh bước vào con lắc lò xo lớp 11 nhẹ nhàng hơn rất nhiều.
5. **Chế độ máy tính `DEG` và `RAD`.** Chương 6 là chương đầu tiên học sinh làm việc mạnh với đơn vị góc radian. Cần nhắc nổi bật nguyên tắc kiểm tra biểu tượng `D` hay `R` trên màn hình Casio mỗi khi bấm hàm lượng giác kết hợp tốc độ góc $\omega$.
