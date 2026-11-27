---
topicId: "math-11-ch05-parallel-relations-in-space"
subject: "math"
grade: 11
chapterNumber: 5
title: "Quan hệ song song trong không gian"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương IV (Bài 10: Đường thẳng và mặt phẳng trong không gian; Bài 11: Hai đường thẳng song song; Bài 12: Đường thẳng và mặt phẳng song song; Bài 13: Hai mặt phẳng song song; Bài 14: Phép chiếu song song)"
  ctst: "Tập 1, Chương IV (Bài 1: Điểm, đường thẳng và mặt phẳng trong không gian; Bài 2: Hai đường thẳng song song; Bài 3: Đường thẳng và mặt phẳng song song; Bài 4: Hai mặt phẳng song song; Bài 5: Phép chiếu song song)"
  cd: "Tập 1, Chương IV (Bài 1: Đường thẳng và mặt phẳng trong không gian; Bài 2: Hai đường thẳng song song trong không gian; Bài 3: Đường thẳng và mặt phẳng song song; Bài 4: Hai mặt phẳng song song; Bài 5: Hình lăng trụ và hình hộp; Bài 6: Phép chiếu song song. Hình biểu diễn của một hình không gian)"
examWeight:
  thpt: "2% đến 4% trực tiếp (nhận biết hình chóp, lăng trụ, hình hộp, phép chiếu song song), là nền tảng dựng hình bắt buộc cho toàn bộ Hình học không gian 11 và 12 (15% đến 20%)"
  hsa: "6% đến 8%"
  vact: "4% đến 6%"
  tsa: "6% đến 8%"
estimatedStudyHours: 22
prerequisites:
  - "math-10-ch04-triangle-trigonometry"
  - "math-08-thales-and-similar-triangles"
unlocks:
  - "math-11-ch08-perpendicular-relations-in-space"
  - "math-11-ch10-elective-topics-technical-drawing"
  - "math-12-ch02-vectors-and-oxyz"
---

# Chương 5. Quan hệ song song trong không gian

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Chương 5 là bước nhảy tư duy lớn nhất của học sinh THPT: rời khỏi tờ giấy phẳng 2 chiều để suy luận trong không gian 3 chiều, nơi hai đường thẳng không cắt nhau chưa chắc đã song song (chúng có thể **chéo nhau**). Toàn bộ kỹ thuật của chương này xoay quanh một chiến lược cốt lõi: **giảm chiều bài toán từ 3D về 2D bằng cách nhốt các đối tượng vào một mặt phẳng phụ thích hợp**. Khi đã nằm trong cùng một mặt phẳng, toàn bộ công cụ quen thuộc của hình học phẳng (giao điểm, đường trung bình, định lý Thales, định lý Menelaus) hoạt động trở lại bình thường. Quan hệ song song (đường song song đường, đường song song mặt, mặt song song mặt) là cây cầu cho phép ta "dịch chuyển" giao tuyến và bảo toàn tỷ số đoạn thẳng giữa các mặt phẳng khác nhau.

### Giải thích đơn giản (ELI5)

Hãy nhìn một căn phòng hình hộp chữ nhật. Đường mép trần trước mặt và đường mép sàn bên tường phải không bao giờ cắt nhau, nhưng cũng không hề song song vì một đường chạy ngang còn một đường chạy sâu vào trong: đó là hai đường thẳng **chéo nhau**. Muốn biết một tia laser đâm xuyên qua tấm kính (giao điểm đường thẳng và mặt phẳng) ở đúng chỗ nào, bạn chỉ cần chiếu một tấm màn phẳng chứa tia laser đó cắt qua tấm kính thành một vạch thẳng (giao tuyến), rồi xem tia laser cắt vạch thẳng ấy tại đâu.

### Tình huống thực tế (Real-World Hook)

Khi ánh nắng mặt trời (coi là chùm tia song song) chiếu xuống một khung cửa sổ hình vuông hoặc một chiếc bàn hình tròn, bóng đổ trên nền sân phẳng biến hình vuông thành hình bình hành và biến hình tròn thành hình elip. Dù góc vuông bị bóp méo và độ dài cạnh thay đổi, trung điểm của cạnh khung cửa sổ vẫn đổ bóng vào đúng trung điểm của cạnh bóng, và hai thanh song song vẫn cho hai bóng song song. Đó chính là bản chất của **phép chiếu song song**, cơ sở toán học để vẽ mọi hình 3D trên giấy 2D và dựng bản vẽ kiến trúc, kỹ thuật.

### Yêu cầu cần đạt theo GDPT 2018

- Nắm vững các tính chất thừa nhận của hình học không gian, bốn cách xác định một mặt phẳng, khái niệm hình chóp, hình tứ diện và cách vẽ hình biểu diễn (nét liền cho cạnh nhìn thấy, nét đứt cho cạnh bị khuất).
- Phân biệt rõ bốn vị trí tương đối của hai đường thẳng trong không gian (trùng nhau, cắt nhau, song song, chéo nhau); vận dụng định lý về giao tuyến của ba mặt phẳng (định lý ba giao tuyến).
- Xác định được giao tuyến hai mặt phẳng, giao điểm đường thẳng và mặt phẳng, chứng minh ba điểm thẳng hàng và ba đường thẳng đồng quy.
- Vận dụng dấu hiệu nhận biết và tính chất của đường thẳng song song với mặt phẳng, hai mặt phẳng song song; vận dụng định lý Thales trong không gian.
- Nhận biết và vận dụng tính chất của hình lăng trụ, hình hộp, hình chóp cụt; tìm được thiết diện (phần cắt chung) của mặt phẳng với hình chóp, lăng trụ trong các tình huống song song cơ bản.
- Hiểu tính chất phép chiếu song song (bảo toàn tính thẳng hàng, thứ tự điểm, tính song song và tỷ số hai đoạn thẳng trên hai đường thẳng song song hoặc cùng đường thẳng) và vẽ đúng hình biểu diễn của tam giác, hình bình hành, hình thang, hình tròn.

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

So với chương trình 2006, GDPT 2018 đưa **Phép biến hình trong mặt phẳng** ra khỏi chương trình bắt buộc (chuyển sang Chuyên đề học tập Toán 11), nên học sinh bước thẳng vào Hình học không gian ngay giữa Học kỳ 1. Ngoài ra, cả ba bộ sách đều nhấn mạnh hơn vào bài **Phép chiếu song song** và tính chất bảo toàn tỷ số, làm nền cho Chuyên đề 3 (Vẽ kỹ thuật) và giảm nhẹ các bài toán dựng thiết diện quá đánh đố.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 5 bài (Bài 10 đến Bài 14). Gộp hình lăng trụ, hình hộp vào Bài 13 (Hai mặt phẳng song song). | 5 bài (Bài 1 đến Bài 5). Gộp hình lăng trụ, hình hộp, hình chóp cụt trong Bài 4 (Hai mặt phẳng song song). | 6 bài (Bài 1 đến Bài 6). Tách riêng hẳn Bài 5 (Hình lăng trụ và hình hộp) trước khi học Phép chiếu song song. |
| Thuật ngữ "Thiết diện" | Dùng cách diễn đạt "hình tạo bởi các đoạn giao tuyến của mặt phẳng với các mặt của hình chóp" kết hợp thuật ngữ thiết diện trong bài tập. | Trình bày rõ các ví dụ cắt khối đa diện bằng mặt phẳng song song với một mặt hoặc hai đường thẳng chéo nhau. | Minh họa trực quan mặt cắt khối gỗ, bánh kem, tòa nhà kiến trúc trước khi phát biểu định lý. |
| Phép chiếu song song | Bài 14. Làm rõ tính chất bảo toàn tỷ số $\frac{A'B'}{C'D'} = \frac{AB}{CD}$ và quy tắc vẽ hình biểu diễn đa giác, đường tròn. | Bài 5. Nhấn mạnh ảnh của các hình phẳng cơ bản và bài tập thực tế bóng đổ dưới ánh nắng mặt trời. | Bài 6. Kết nối chặt với Vẽ kỹ thuật (hình chiếu song song vật thể 3D). |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Đại cương đường thẳng và mặt phẳng trong không gian

1. **Dạng 1.1. Tìm giao tuyến của hai mặt phẳng (không dùng yếu tố song song).** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: tìm hai điểm chung phân biệt (điểm chung thứ nhất lộ sẵn tên đỉnh, điểm chung thứ hai là giao điểm của hai đường thẳng đồng phẳng nằm trong hai mặt phẳng).
2. **Dạng 1.2. Tìm giao điểm của đường thẳng $d$ và mặt phẳng $(P)$.** Mức độ: `TH`. Dấu hiệu nhận biết: chọn mặt phẳng phụ $(Q) \supset d$, tìm giao tuyến $\Delta = (Q) \cap (P)$, khi đó $I = d \cap \Delta$.
3. **Dạng 1.3. Chứng minh ba điểm thẳng hàng và ba đường thẳng đồng quy.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: chứng minh ba điểm cùng thuộc giao tuyến của hai mặt phẳng phân biệt; chứng minh hai đường cắt nhau tại $I$ rồi chỉ ra đường thứ ba cũng đi qua $I$ (hoặc dùng định lý ba giao tuyến).
4. **Dạng 1.4. Tìm thiết diện của mặt phẳng $(P)$ với hình chóp bằng phương pháp kéo dài giao tuyến.** Mức độ: `VD`. Dấu hiệu nhận biết: $(P)$ đi qua 3 điểm cho trước trên các cạnh hoặc mặt của hình chóp, lần lượt tìm các đoạn giao tuyến khép kín tạo thành đa giác thiết diện.

### Dạng 2. Hai đường thẳng song song trong không gian

1. **Dạng 2.1. Chứng minh hai đường thẳng song song.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: dùng đường trung bình, định lý Thales đảo trong một mặt phẳng, tính chất hình bình hành, hoặc tính chất bắc cầu ($a \parallel c, b \parallel c \implies a \parallel b$).
2. **Dạng 2.2. Tìm giao tuyến hai mặt phẳng chứa hai đường thẳng song song.** Mức độ: `TH`. Dấu hiệu nhận biết: $(P)$ chứa $a$, $(Q)$ chứa $b$ với $a \parallel b$ và có điểm chung $S$; giao tuyến là đường thẳng qua $S$ song song với $a$ và $b$.
3. **Dạng 2.3. Tìm giao điểm và thiết diện sử dụng giao tuyến song song.** Mức độ: `VD`. Dấu hiệu nhận biết: mặt phẳng $(P)$ qua điểm $M$ và song song với một cạnh (ví dụ cạnh đáy $BC$), tạo giao tuyến song song liên tiếp với các mặt.

### Dạng 3. Đường thẳng song song với mặt phẳng

1. **Dạng 3.1. Chứng minh đường thẳng $d$ song song với mặt phẳng $(P)$.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: tìm một đường thẳng $d' \subset (P)$ sao cho $d \parallel d'$ và $d \not\subset (P)$ (thường tạo ra nhờ trung điểm, trọng tâm, hoặc đường trung bình).
2. **Dạng 3.2. Dựng thiết diện qua điểm $M$ song song với hai đường thẳng chéo nhau $a, b$ (hoặc song song với $d$ và chứa đường $c$).** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: mỗi khi thiết diện đi qua một điểm thuộc mặt chứa $a$, kẻ giao tuyến song song với $a$; xác định hình dạng thiết diện (hình bình hành, hình thang) và tính diện tích thiết diện theo tham số.

### Dạng 4. Hai mặt phẳng song song, lăng trụ, hình hộp và định lý Thales

1. **Dạng 4.1. Chứng minh hai mặt phẳng $(P)$ và $(Q)$ song song.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: chỉ ra hai đường thẳng cắt nhau nằm trong $(P)$ cùng song song với $(Q)$ (hoặc cùng song song với hai đường cắt nhau trong $(Q)$).
2. **Dạng 4.2. Dựng thiết diện song song với một mặt phẳng cho trước.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: mặt phẳng $(\alpha)$ qua điểm $M$ và song song mặt $(SBC)$; giao tuyến của $(\alpha)$ với từng mặt của hình chóp lần lượt song song với các cạnh của tam giác $SBC$, tạo thiết diện đồng dạng với $\triangle SBC$ theo tỷ số $k$, suy ra $S_{\text{thiết diện}} = k^2 S_{SBC}$.
3. **Dạng 4.3. Tính tỷ số đoạn thẳng trong không gian bằng định lý Thales, đường phụ song song hoặc Menelaus.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: tính $\frac{IM}{IN}$ hoặc $\frac{SK}{SD}$ khi biết giao điểm của đường thẳng hoặc mặt phẳng cắt cạnh của hình chóp, hình lăng trụ, hình hộp.

### Dạng 5. Phép chiếu song song và hình biểu diễn

1. **Dạng 5.1. Xác định ảnh của điểm, đoạn thẳng, đa giác qua phép chiếu song song theo phương $l$ lên mặt phẳng $(P)$.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: bài toán tìm bóng đổ trên đáy, hoặc xác định tính chất bất biến (tỷ số chia đoạn thẳng, trung điểm, trọng tâm).
2. **Dạng 5.2. Nhận diện hình biểu diễn đúng của hình không gian và tính tỷ số nhờ phép chiếu song song.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: các câu hỏi lý thuyết Đúng/Sai về ảnh của hình vuông, hình thoi, hình thang cân, đường tròn qua phép chiếu song song.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD/VDC).** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$ là trung điểm cạnh $SC$, $N$ là trọng tâm tam giác $SAB$.
1. Tìm giao điểm $I$ của đường thẳng $MN$ với mặt phẳng $(ABCD)$ và xác định vị trí điểm $I$ so với đoạn $AD$.
2. Tính tỷ số $\dfrac{IM}{IN}$.

### Cách 1. Chuẩn tự luận bằng mặt phẳng phụ và đường phụ song song (định lý Thales)

Bước 1. Dựng mặt phẳng phụ chứa $MN$.
Gọi $E$ là trung điểm cạnh $AB$. Vì $N$ là trọng tâm tam giác $SAB$ nên $N$ nằm trên trung tuyến $SE$ và $\frac{SN}{SE} = \frac{2}{3}$.
Xét mặt phẳng phụ $(SEC)$. Ta có $M \in SC \subset (SEC)$ và $N \in SE \subset (SEC)$, nên $MN \subset (SEC)$.

Bước 2. Tìm giao tuyến và giao điểm $I$.
Giao tuyến của $(SEC)$ và $(ABCD)$ là đường thẳng $EC$. Trong mặt phẳng $(SEC)$, gọi $I = MN \cap EC$. Vì $I \in EC \subset (ABCD)$ nên $I$ chính là giao điểm của $MN$ với mặt phẳng $(ABCD)$.

Bước 3. Tính tỷ số bằng kẻ đường phụ song song trong $\triangle SEC$.
Trong mặt phẳng $(SEC)$, từ $N$ kẻ đường thẳng song song với $SC$ cắt $EC$ tại $K$ (hoặc từ $E$ kẻ $EP \parallel MN$ cắt $SC$ tại $P$). Dùng cách kẻ $EP \parallel MN$ ($P \in SC$):
- Trong $\triangle SEP$ có $MN \parallel EP$ không trực tiếp bằng $NK \parallel SC$, ta dùng $NK \parallel SC$ ($K \in EC$) gọn hơn:
  Trong $\triangle SEC$ có $NK \parallel SC$, theo định lý Thales:
  $$\frac{NK}{SC} = \frac{EN}{ES} = \frac{1}{3} \quad \text{và} \quad \frac{EK}{EC} = \frac{EN}{ES} = \frac{1}{3}.$$
- Vì $M$ là trung điểm $SC$ nên $MC = \frac{1}{2}SC$. Do đó $\frac{NK}{MC} = \frac{\frac{1}{3}SC}{\frac{1}{2}SC} = \frac{2}{3}$.
- Trong $\triangle IMC$ có $NK \parallel MC$, theo định lý Thales:
  $$\frac{IN}{IM} = \frac{IK}{IC} = \frac{NK}{MC} = \frac{2}{3} \implies \frac{IM}{IN} = \frac{3}{2}.$$
- Từ $\frac{IK}{IC} = \frac{2}{3}$ suy ra $KC = \frac{1}{3}IC$. Mà $KC = EC - EK = \frac{2}{3}EC$, nên $\frac{1}{3}IC = \frac{2}{3}EC \implies IC = 2EC$. Vì $E$ nằm giữa $I$ và $C$ nên $E$ là trung điểm của $IC$.

Bước 4. Xác định vị trí điểm $I$ so với $AD$.
Trong mặt phẳng đáy $(ABCD)$, vì $ABCD$ là hình bình hành và $E$ là trung điểm $AB$ nên $AE \parallel DC$ và $AE = \frac{1}{2}DC$. Trong tam giác $ICD$, $E$ là trung điểm $IC$ và $EA \parallel CD$ nên $EA$ là đường trung bình, suy ra **$A$ là trung điểm của $ID$** (tức $I$ là điểm đối xứng với $D$ qua $A$).

### Cách 2. Kỹ thuật nhanh bằng định lý Menelaus hoặc biểu diễn vectơ phẳng hóa

- **Nhánh Menelaus (trong mặt phẳng $(SEC)$).** Ba điểm $M, N, I$ thẳng hàng và lần lượt nằm trên ba cạnh (kéo dài) $SC, SE, EC$ của tam giác $SEC$. Áp dụng ngay định lý Menelaus:
  $$\frac{IE}{IC}\cdot \frac{MC}{MS}\cdot \frac{NS}{NE} = 1 \iff \frac{IE}{IC}\cdot 1 \cdot 2 = 1 \implies \frac{IE}{IC} = \frac{1}{2}.$$
  Vì $I$ nằm ngoài đoạn $EC$ về phía $E$, suy ra ngay $E$ là trung điểm $IC$. Tương tự, áp dụng Menelaus cho tam giác $M I C$ với cát tuyến $S, N, E$:
  $$\frac{SM}{SC}\cdot \frac{EC}{EI}\cdot \frac{NI}{NM} = 1 \iff \frac{1}{2}\cdot 1 \cdot \frac{NI}{NM} = 1 \implies NI = 2NM \implies \frac{IM}{IN} = \frac{3}{2}.$$
- **Nhánh Vectơ tâm tỷ cự.** Ta có $\overrightarrow{SM} = \frac{1}{2}\overrightarrow{SC}$ và $\overrightarrow{SN} = \frac{2}{3}\overrightarrow{SE}$. Khử mẫu để cân bằng hệ số theo $S$:
  $$3\overrightarrow{SN} - 2\overrightarrow{SM} = 2\overrightarrow{SE} - \overrightarrow{SC}.$$
  Nhận xét hai vế đều có tổng hệ số bằng $3 - 2 = 2 - 1 = 1$. Đặt điểm $I$ thỏa $\overrightarrow{SI} = 3\overrightarrow{SN} - 2\overrightarrow{SM} = 2\overrightarrow{SE} - \overrightarrow{SC}$. Từ vế phải suy ra $I \in EC$ và $E$ là trung điểm $IC$; từ vế trái suy ra $I \in MN$ và $\overrightarrow{IM} = \frac{3}{2}\overrightarrow{IN}$, tức $\frac{IM}{IN} = \frac{3}{2}$ chỉ trong 3 dòng!

### Cách 3. Kiểm chứng bằng Đặc biệt hóa hình chóp và tọa độ (dựa trên tính bất biến của phép chiếu song song)

Vì toàn bộ giả thiết và kết luận của bài toán chỉ liên quan đến **trung điểm, trọng tâm, tính song song và tỷ số đoạn thẳng** (đều bất biến qua phép biến đổi afin / phép chiếu song song), tỷ số $\frac{IM}{IN}$ và vị trí $I$ hoàn toàn không phụ thuộc độ dài cạnh hay góc của hình chóp $S.ABCD$.
Ta chọn hệ tọa độ đẹp nhất (đặc biệt hóa đáy thành hình vuông cạnh $2$, $SA$ vuông góc đáy độ dài $6$):
- $A(0; 0; 0)$, $B(2; 0; 0)$, $C(2; 2; 0)$, $D(0; 2; 0)$, $S(0; 0; 6)$.
- $M$ là trung điểm $SC \implies M(1; 1; 3)$.
- $N$ là trọng tâm $\triangle SAB \implies N\left(\frac{2}{3}; 0; 2\right)$.
- Điểm $I$ trên đường thẳng $MN$ có dạng $I = M + t(N - M) = \left(1 - \frac{t}{3}; 1 - t; 3 - t\right)$.
- Vì $I \in (ABCD)$ nên cao độ $z_I = 0 \implies 3 - t = 0 \implies t = 3$.
- Thay $t = 3$: $I(0; -2; 0)$. Đối chiếu với $A(0; 0; 0)$ và $D(0; 2; 0)$, thấy ngay $A$ là trung điểm $ID$.
- Đối chiếu tham số: $M$ ứng $t = 0$, $N$ ứng $t = 1$, $I$ ứng $t = 3$, suy ra tức thì $\frac{IM}{IN} = \frac{|3 - 0|}{|3 - 1|} = \frac{3}{2}$ (bấm kiểm tra bằng Casio trong 15 giây, không thể nhầm dấu hay nhầm tỷ số).

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Mặt phẳng phụ và Thales | Cách 2. Menelaus và Vectơ tâm tỷ cự | Cách 3. Đặc biệt hóa tọa độ |
| --- | --- | --- | --- |
| Khi nào dùng | Bắt buộc trong bài tự luận lớp 11 để đạt đủ điểm dựng hình và lập luận. | Cần tính nhanh tỷ số đoạn thẳng trong bài trắc nghiệm, ĐGNL và bài tập thiết diện khó. | Kiểm chứng đáp số câu Phần III Trả lời ngắn và các câu trắc nghiệm tỷ số song song thuần túy. |
| Ưu điểm | Bám sát 100% SGK lớp 11, rèn năng lực tưởng tượng không gian vững chắc. | Rất ngắn gọn, gần như không cần kẻ thêm đường phụ phức tạp. | Triệt tiêu hoàn toàn sai sót do nhìn nhầm hình vẽ 2D bị lệch tỷ lệ; kiểm chứng được cả độ đồng phẳng và đồng quy. |
| Giới hạn dễ sai | Chọn sai mặt phẳng phụ (chọn mặt phẳng không tìm được giao tuyến dễ) sẽ làm bài kéo dài và bế tắc. | Viết ngược tỷ số trong công thức Menelaus (nhầm thứ tự đỉnh và điểm chia) là lỗi cực kỳ phổ biến. | Chỉ áp dụng cho bài toán bảo toàn tính afin (song song, trung điểm, tỷ số, tỷ số thể tích); **không được** đặc biệt hóa góc vuông khi đề có giả thiết góc hoặc khoảng cách cụ thể. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy mở rộng sai tính chất hình học phẳng sang không gian (bẫy "tưởng tượng phẳng").**
   - Mệnh đề sai kinh điển 1: "Hai đường thẳng không có điểm chung thì song song với nhau." (Sai vì chúng có thể chéo nhau).
   - Mệnh đề sai kinh điển 2: "Hai đường thẳng cùng song song với một mặt phẳng thì song song với nhau." (Sai vì chúng có thể cắt nhau, song song, trùng nhau hoặc chéo nhau).
   - Mệnh đề sai kinh điển 3: "Hai mặt phẳng phân biệt cùng song song với một đường thẳng thì song song với nhau." (Sai vì hai mặt phẳng có thể cắt nhau theo giao tuyến song song với đường thẳng đó).
   - Mệnh đề sai kinh điển 4: "Nếu đường thẳng $a$ song song với mặt phẳng $(P)$ thì $a$ song song với mọi đường thẳng nằm trong $(P)$." (Sai vì $a$ có thể chéo với đường thẳng trong $(P)$; $a$ chỉ song song với giao tuyến của $(P)$ và mặt phẳng chứa $a$).

2. **Bẫy vẽ cắt nhau trên hình phẳng cho hai đường thẳng chéo nhau.**
   Trong hình chóp $S.ABCD$, học sinh thường nối $MN$ (với $M \in SB, N \in SD$) rồi cho cắt thẳng $AC$ trên hình vẽ mà không kiểm tra xem $MN$ và $AC$ có cùng thuộc một mặt phẳng hay không. Thực tế $MN \subset (SBD)$ chỉ có thể cắt đường $BD$ (thuộc $(SBD)$), không cắt $AC$ trừ khi điểm cắt rơi đúng vào tâm $O = AC \cap BD$.

3. **Bẫy về hình biểu diễn qua phép chiếu song song.**
   Mệnh đề hay gặp: "Qua phép chiếu song song, hình chiếu của hai đường thẳng cắt nhau luôn là hai đường thẳng cắt nhau" (Sai, nếu mặt phẳng chứa hai đường thẳng đó song song với phương chiếu thì ảnh của chúng trùng thành một đường thẳng!).
   Mệnh đề hay gặp 2: "Hình chiếu song song của một hình vuông luôn là hình vuông hoặc hình bình hành." (Sai, có thể suy biến thành một đoạn thẳng nếu mặt phẳng hình vuông song song với phương chiếu; ngược lại, hình bình hành bất kỳ có thể biểu diễn cho hình vuông, hình chữ nhật, hình thoi).

4. **Bẫy định nghĩa hình lăng trụ và hình hộp.**
   Mệnh đề hay gặp: "Các mặt bên của hình lăng trụ luôn là hình chữ nhật" (Sai, tổng quát là hình bình hành; chỉ là hình chữ nhật ở lăng trụ đứng). "Hình hộp có đáy là hình thoi là hình lập phương" (Sai, các cạnh bên có thể xiên hoặc khác độ dài cạnh đáy).

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy tính tỷ số diện tích thiết diện quên bình phương tỷ số đồng dạng.**
   Thiết diện song song với mặt đáy $(ABCD)$ cắt $SA$ tại $M$ sao cho $\frac{SM}{SA} = \frac{1}{3}$. Học sinh lấy ngay $S_{\text{thiết diện}} = \frac{1}{3} S_{ABCD}$ thay vì $\left(\frac{1}{3}\right)^2 S_{ABCD} = \frac{1}{9} S_{ABCD}$.
2. **Bẫy đếm số cạnh của đa giác thiết diện.**
   Khi mặt phẳng cắt một hình chóp tứ giác $S.ABCD$ qua 3 điểm trên 3 cạnh, thiết diện có thể là tam giác, tứ giác hoặc ngũ giác tùy vị trí 3 điểm. Học sinh chỉ dừng lại ở 3 điểm cho sẵn và kết luận thiết diện là tam giác mà quên kéo dài giao tuyến để tìm các giao điểm trên cạnh còn lại.
3. **Bẫy nhầm chiều tỷ số $\frac{IM}{IN}$ và $\frac{IN}{IM}$ hoặc $\frac{IM}{MN}$.**
   Trong bài toán mẫu ở Mục 3, $\frac{IM}{IN} = \frac{3}{2} = 1,5$, nhưng $\frac{IM}{MN} = 3$ và $\frac{IN}{MN} = 2$. Rất nhiều học sinh giải đúng bước tìm $I$ nhưng đọc lướt yêu cầu cuối nên điền sai phân số.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Quy tắc "Vẽ từng lớp, không đổ cả hình 3D rối rắm cùng lúc"

1. **Hoạt ảnh dựng hình theo từng bước (Step-by-step Construction).** Một hình vẽ cuối cùng của bài thiết diện có tới 15 đoạn thẳng cắt chồng chéo nhau làm học sinh mới học choáng ngợp. Mỗi bài giải mẫu trong Ahademy cần tách thành 3 đến 4 bước hình ảnh cộng dồn:
   - Bước 1: Khung hình chóp cơ bản (chỉ vẽ các cạnh gốc và các điểm $M, N$ giả thiết).
   - Bước 2: Tô màu mờ mặt phẳng phụ $(SEC)$ và làm nổi giao tuyến $EC$.
   - Bước 3: Kéo dài $MN$ và $EC$ cùng màu để xuất hiện giao điểm $I$.
   - Bước 4: Tô bóng mờ đa giác thiết diện (nếu là bài thiết diện) và tắt các đường phụ không cần thiết.
2. **Bảng "Đèn giao thông đồng phẳng" (Coplanarity Check).** Trước khi cho hai đường thẳng $a$ và $b$ cắt nhau trong `BackwardTree`, bắt buộc có một câu hỏi kiểm tra: "Đường $a$ và đường $b$ cùng nằm trong mặt phẳng nào?". Nếu học sinh không chỉ ra được tên mặt phẳng chung, hệ thống báo đỏ ngay lập tức lỗi "hai đường thẳng có thể chéo nhau".
3. **Mô hình đối chiếu phản ví dụ 3D cho các mệnh đề Đúng/Sai.** Dùng một hình hộp chữ nhật $ABCD.A'B'C'D'$ cố định làm "bộ thí nghiệm vạn năng": mọi mệnh đề sai kiểu "hai đường cùng song song với mặt phẳng thì song song" đều được bác bỏ ngay trên hai cạnh $A'B'$ và $A'D'$ cùng song song mặt $(ABCD)$ nhưng cắt nhau tại $A'$.

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `math-3d` hiện đã có 4 hình dựng sẵn (`pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`, `axes_oxyz`), hỗ trợ vẽ đỉnh `vertices` và cạnh `edges` với nét liền `solid` và nét đứt `dashed`.
- `ComarkMarkdownRenderer` hỗ trợ tốt bảng và callout, còn `StemMarkdownRenderer` hỗ trợ ký hiệu `\parallel`, `\subset`, `\cap`, `\in`, `\triangle`.

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại (`StemMarkdownRenderer.tsx` và `math-3d-projector.ts`):**
- Nút `"Xoay 3D"` trong `StemMarkdownRenderer.tsx` (dòng 2443) hiện **chỉ đổi thuộc tính `data-mode`**, chưa có thao tác kéo chuột/chạm tay để xoay góc nhìn (`cameraAzimuthDeg`, `cameraElevationDeg`) theo thời gian thực!
- `math-3d` **chưa có khái niệm mặt phẳng (faces) và đa giác tô màu bán trong suốt** nên hoàn toàn không thể tô mặt phẳng phụ $(SEC)$ hay tô thiết diện cắt qua hình chóp.
- Thuật toán nét đứt tự động `auto` trong `math-3d-projector.ts` chỉ kiểm tra thô `from.depth < -0.5 || to.depth < -0.5`, không tính che khuất theo mặt (back-face/occlusion culling), nên khi xoay khối đa diện, nét đứt và nét liền sẽ bị hiển thị sai quy ước hình học không gian.
- `math-3d` **chưa có preset cho hình hộp (cuboid/parallelepiped) và hình chóp cụt (frustum)**, chưa có lớp bước dựng hình (`constructionSteps`), và chưa hỗ trợ tô màu riêng cho các đường thẳng song song hoặc tia chiếu song song.
- `vertex.labelLatex` đang được in thẳng dưới dạng chuỗi thô trong `<text>{vertex.labelLatex}</text>` thay vì render LaTeX (nên nhãn như `A_1` hoặc `M'` không hiển thị chỉ số dưới đẹp).
- Bộ LaTeX parser thiếu ký hiệu `\not\subset`, `\not\parallel` (in thô chữ `not`), và `\varnothing`.

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Nâng cấp `math-3d` lên v2 (Tô mặt phẳng, thiết diện, bước dựng hình, preset mới và xoay tương tác thực sự).**

````markdown
```math-3d
{
  "preset": "pyramid_sabcd",
  "interactiveOrbit": true,
  "cameraAzimuthDeg": 35,
  "cameraElevationDeg": 24,
  "extraVertices": [
    { "id": "M", "position": [0.6, 0.6, 1.5], "label": "M" },
    { "id": "E", "position": [0, -1.2, 0], "label": "E" },
    { "id": "N", "position": [0, -0.8, 1.0], "label": "N" },
    { "id": "I", "position": [-1.2, -3.6, 0], "label": "I" }
  ],
  "faces": [
    { "id": "aux_plane", "vertices": ["S", "E", "C"], "fill": "accent", "opacity": 0.16, "step": 1, "label": "(SEC)" }
  ],
  "extraEdges": [
    { "from": "S", "to": "E", "style": "dashed", "color": "accent", "step": 1 },
    { "from": "E", "to": "C", "style": "dashed", "color": "accent", "step": 1 },
    { "from": "M", "to": "I", "style": "solid", "color": "primary", "step": 2 },
    { "from": "E", "to": "I", "style": "solid", "color": "primary", "step": 2 }
  ],
  "stepCaptions": [
    "Khung hình chóp S.ABCD với M là trung điểm SC, N là trọng tâm tam giác SAB.",
    "Bước 1: Dựng mặt phẳng phụ (SEC) chứa MN và xác định giao tuyến EC.",
    "Bước 2: Trong (SEC), kéo dài MN cắt EC tại giao điểm I cần tìm."
  ]
}
```
````

2. **Khối mới `parallel-projection-lab` (Phòng thí nghiệm phép chiếu song song tương tác).**
   Cho học sinh xoay góc chiếu ánh sáng mặt trời (phương chiếu $l$) lên một hình vuông hoặc đường tròn đặt trong không gian, quan sát bóng đổ biến đổi thành hình bình hành hoặc elip trên sàn, đồng thời hiển thị số đo tỷ số $\frac{A'M'}{A'B'} = \frac{AM}{AB}$ luôn không đổi bằng $0,5$ bất kể góc chiếu thay đổi.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Tách riêng 3 tầng năng lực trong `PracticeExercise`:**
  - Tầng 1 (`basic`): Đúng/Sai kiểm chứng quan hệ song song trên mô hình hình hộp $ABCD.A'B'C'D'$ và nhận diện cặp đường thẳng chéo nhau.
  - Tầng 2 (`intermediate`): Tìm giao tuyến, giao điểm và dựng thiết diện song song với một mặt phẳng hoặc một cạnh (có `checkpointSteps` yêu cầu chọn đúng mặt phẳng phụ trước khi tìm giao tuyến).
  - Tầng 3 (`advanced`): Tính tỷ số đoạn thẳng $\frac{IM}{IN}$ hoặc tỷ số diện tích thiết diện khi điểm chia thay đổi (đổi $M$ từ trung điểm sang $\frac{SM}{SC} = \frac{1}{3}$, đổi đáy từ hình bình hành sang hình thang có $AB = 2CD$ làm `whatIfTwist`).
- **Tạo biến thể `whatIfTwist` kiểm tra bẫy hình thang.** Trong bài toán mẫu Mục 3, nếu đổi đáy hình bình hành thành hình thang $ABCD$ có $AD \parallel BC$ và $AD = 2BC$ thì $A$ không còn là trung điểm $ID$ nhưng $\frac{IM}{IN}$ vẫn bằng $\frac{3}{2}$ vì tam giác $SEC$ không phụ thuộc cạnh $AD$! Hỏi câu phản chứng này giúp học sinh phân biệt chính xác giả thiết nào thực sự quyết định kết quả.

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I nhận biết lý thuyết quan hệ song song, hình lăng trụ, hình hộp hoặc phép chiếu song song; đồng thời là bước phụ trợ bắt buộc trong bài khoảng cách hai đường chéo nhau (dựng mặt phẳng song song) ở Chương 8 và bài Oxyz lớp 12. | 2% đến 4% trực tiếp, ảnh hưởng dây chuyền tới 15% đến 20% hình học không gian. |
| HSA (ĐHQG Hà Nội) | Hay ra câu tính tỷ số đoạn thẳng trên hình chóp hoặc hình hộp, tính diện tích thiết diện song song, và nhận diện số cạnh của thiết diện. | 6% đến 8% (mức TH đến VD). |
| V-ACT (ĐHQG TP.HCM) | Câu hỏi lý thuyết vị trí tương đối trong không gian và bài toán hình hộp, lăng trụ gắn bối cảnh kiến trúc, mái nhà, bóng đổ. | 4% đến 6% (mức NB đến TH). |
| TSA (ĐH Bách khoa Hà Nội) | Rất chuộng bài toán tư duy không gian trực quan: cắt khối lập phương, hình hộp bằng mặt phẳng qua 3 điểm, đếm số mặt/cạnh thiết diện và tính tỷ số chia thể tích. | 6% đến 8% (mức VD đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Khủng hoảng mất hình không gian ở 2 tuần đầu Chương 5.** Rất nhiều học sinh học tốt Đại số nhưng "sợ hình không gian" vĩnh viễn chỉ vì ngay bài đầu tiên không vẽ nổi hình chóp và không hiểu tại sao hai đường vẽ cắt nhau trên giấy lại là chéo nhau trong không gian. Ahademy không nên dạy định lý khô khan trước mà phải cho học sinh xoay một hình chóp 3D thật (từ góc nhìn thẳng bị trùng cạnh sang góc nhìn lệch lộ rõ hai đường chéo nhau) trong 60 giây đầu tiên của bài học.
- **Lạm dụng việc vẽ "đáy hình bình hành bị biến dạng thành hình chữ nhật thẳng đứng" hoặc "ba cạnh bên trùng nhau".** Cần một bài hướng dẫn ngắn "3 lỗi vẽ hình chóp khiến tự làm mù mắt mình" (cạnh bên trùng nhau, đỉnh $S$ nằm thẳng trên đường chéo đáy che khuất giao điểm $O$, quên vẽ nét đứt).

### UX và hiển thị di động

- **Tương tác xoay 3D xung đột với cử chỉ cuộn trang dọc trên điện thoại.** Khi thêm `interactiveOrbit: true` cho `math-3d`, nếu để chạm 1 ngón xoay ngay lập tức thì người dùng mobile vuốt đọc bài sẽ bị kẹt màn hình vào khối hình 3D. Giải pháp UX bắt buộc: mặc định khóa ở chế độ xem (hoặc hiển thị nút "Chạm để xoay 3D" với khung điều khiển thanh trượt bước dựng hình rõ ràng), chỉ chiếm `touch-none` khi người dùng chủ động bật chế độ xoay.
- **Chữ nhãn đỉnh $A, B, C, D, S, M, N, I$ chồng đè nhau khi xoay hình.** Cần offset tự động theo hướng pháp tuyến tâm khối hoặc cho phép ẩn hiện nhãn điểm phụ theo từng bước dựng hình.

### Kỹ thuật dữ liệu và chấm điểm

- **Thiếu bộ kiểm chứng độ đồng phẳng tự động cho nội dung `math-3d`.** Khi giáo viên hoặc AI viết JSON cho một khối `math-3d` chứa mặt phẳng thiết diện `faces`, rất dễ gõ sai tọa độ khiến 4 đỉnh của một mặt thiết diện không thực sự đồng phẳng. Schema xác thực ở `packages/domain/src/stem-blocks.ts` nên có bước kiểm tra định thức đồng phẳng (trong sai số $10^{-3}$) để bắt lỗi ngay lúc biên soạn bài.

### Liên môn và cầu nối kiến thức

- **Cầu nối bắt buộc sang Chương 8 (Quan hệ vuông góc).** Trong bài tính khoảng cách hai đường thẳng chéo nhau $a$ và $b$ ở Chương 8, kỹ thuật phổ biến nhất là dựng mặt phẳng $(\alpha)$ chứa $b$ và **song song với $a$** để chuyển về $d(a, b) = d(a, (\alpha))$. Nếu học sinh hổng Chương 5 thì sẽ gãy hoàn toàn phần khoảng cách Chương 8.
- **Cầu nối sang Chuyên đề 3 Toán 11 và môn Công nghệ (Vẽ kỹ thuật).** Toàn bộ quy tắc phép chiếu song song và hình chiếu trục đo dùng chung nền tảng với bản vẽ cơ khí và kiến trúc.
