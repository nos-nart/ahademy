---
topicId: math-12-ch02-vecto-he-toa-do-oxyz
subject: math
grade: 12
chapterNumber: 2
title: Vectơ và hệ trục tọa độ trong không gian Oxyz
gdpt2018Textbooks:
  kntt: "Chương II (Bài 6 đến Bài 8): Vectơ và hệ trục tọa độ trong không gian"
  ctst: "Chương II (Bài 1 đến Bài 3): Vectơ và hệ tọa độ trong không gian"
  cd: "Chương II (Bài 1 đến Bài 3): Tọa độ của vectơ trong không gian"
examWeight:
  thptQuocGia: "10% đến 15% tổng điểm trực tiếp (1 đến 2 câu Phần I, 1 câu Phần II hoặc Phần III mô hình hóa thực tế 3D), đồng thời là nền bắt buộc cho toàn bộ Chương 5"
  hsa: "8% đến 10% phần Tư duy định lượng"
  vact: "8% đến 10% phần Toán học"
  tsa: "10% đến 12% phần Tư duy Toán học"
estimatedStudyHours: 14
prerequisites:
  - math-10-ch04-vecto-trong-mat-phang
  - math-10-ch07-phuong-phap-toa-do-oxy
  - math-11-ch07-quan-he-vuong-goc-khong-gian
unlocks:
  - math-12-ch05-phuong-phap-toa-do-oxyz
  - physics-12-tu-truong-luc-tu
---

# Chương 2. Vectơ và hệ trục tọa độ trong không gian Oxyz

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Ở lớp 10, bạn đã quen dùng hai tọa độ $(x; y)$ để chỉ vị trí một quán cà phê trên bản đồ phẳng. Trong không gian thực, một chiếc drone bay phía trên quán cà phê đó cần thêm thông số thứ ba là độ cao $z$. Hệ trục tọa độ $Oxyz$ đơn giản là ghép thêm một thước đo thẳng đứng $Oz$ vuông góc với bản đồ phẳng $Oxy$.

Vectơ trong không gian đóng vai trò như lệnh di chuyển 3 chiều. Khi bạn nói $\overrightarrow{AB} = (3; -2; 5)$, điều đó có nghĩa để đi từ $A$ đến $B$, bạn tiến $3$ đơn vị theo hướng trục $Ox$, lùi $2$ đơn vị theo hướng trục $Oy$, và bay lên $5$ đơn vị theo hướng trục $Oz$. Nhờ gán ba con số này, mọi câu hỏi khó nhìn bằng mắt thường như "hai thanh giằng trong giàn không gian có vuông góc với nhau không" biến thành một phép nhân cộng số học đơn giản là tích vô hướng bằng $0$.

### Câu chuyện mở đầu thực tế

Một chiếc đèn chùm nặng $30\text{ N}$ được treo cân bằng bởi ba sợi dây cáp đối xứng gắn vào trần nhà tạo với phương thẳng đứng một góc $30^\circ$. Làm sao tính chính xác lực căng trên từng sợi cáp để chọn đúng loại dây chịu tải an toàn? Bằng cách đặt hệ trục $Oxyz$ tại điểm treo và phân tích ba vectơ lực căng $\vec{F}_1, \vec{F}_2, \vec{F}_3$ theo tọa độ, điều kiện cân bằng $\vec{F}_1 + \vec{F}_2 + \vec{F}_3 + \vec{P} = \vec{0}$ lập tức cho kết quả lực căng mà không cần vẽ hình chiếu không gian rắc rối.

### Mục tiêu năng lực học sinh cần đạt

1. Nắm chắc các phép toán vectơ thuần túy trong không gian gồm quy tắc ba điểm, quy tắc hình bình hành, **quy tắc hình hộp** ($\overrightarrow{AB} + \overrightarrow{AD} + \overrightarrow{AA'} = \overrightarrow{AC'}$), tích vectơ với một số và tích vô hướng hai vectơ $\vec{u} \cdot \vec{v} = |\vec{u}||\vec{v}|\cos(\vec{u}, \vec{v})$.
2. Xác định chính xác tọa độ của điểm và vectơ từ hình vẽ không gian hoặc từ mô tả thực tế (hướng Đông, Tây, Nam, Bắc và độ cao), nắm chắc tọa độ hình chiếu vuông góc và điểm đối xứng qua các trục, các mặt phẳng tọa độ.
3. Thực hiện không sai dấu biểu thức tọa độ của tổng, hiệu, tích với số, tích vô hướng, độ dài vectơ, khoảng cách giữa hai điểm, trung điểm đoạn thẳng, trọng tâm tam giác và góc giữa hai vectơ.
4. Vận dụng được đẳng thức vectơ (như đẳng thức trọng tâm tứ diện, tâm tỉ cự) để tìm tọa độ điểm thỏa mãn điều kiện hình học hoặc cực trị độ dài vectơ cơ bản.

### So sánh ba bộ sách giáo khoa GDPT 2018

Thay đổi lớn của GDPT 2018 là chuyển toàn bộ bài "Vectơ trong không gian" từ lớp 11 (chương trình 2006) lên đầu lớp 12 và ghép liền mạch với "Hệ trục tọa độ $Oxyz$" ngay trong Học kỳ I. Lưu ý quan trọng: **tích có hướng của hai vectơ chưa được dạy ở Chương 2** mà chuyển sang Chương 5 khi học phương trình mặt phẳng.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 3 bài (Bài 6, 7, 8). Đi từ vectơ không gian, sang hệ trục, rồi biểu thức tọa độ. | 3 bài (Bài 1, 2, 3). Giữ cùng trình tự, tăng bài tập định vị địa lý và góc nhìn camera. | 3 bài (Bài 1, 2, 3). Nhấn mạnh phân tích lực 3D và ứng dụng trong xây dựng, hàng không. |
| Quy ước trục tọa độ $Oxyz$ | Dùng quy tắc bàn tay phải tiêu chuẩn ($Ox$ hướng ra trước, $Oy$ sang phải, $Oz$ lên trên). | Dùng cùng hệ tọa độ thuận nhưng nhiều bài tập gán $Ox$ hướng Nam, $Oy$ hướng Đông, $Oz$ thẳng đứng. | Nhấn mạnh tính linh hoạt chọn gốc $O$ sao cho nhiều điểm nằm trên trục tọa độ nhất. |
| Trọng tâm vận dụng thực tế | Bài toán tổng hợp lực kéo vật thể 3D, định vị máy bay bằng radar. | Bài toán tọa độ hóa phòng học, mái nhà, cảm biến chuyển động. | Bài toán vận tốc máy bay kết hợp vận tốc gió, cân bằng lực treo cáp. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Phép toán vectơ thuần túy trong không gian (chưa gắn tọa độ)

- **Dạng 1.1. Biến đổi đẳng thức vectơ dùng quy tắc ba điểm, quy tắc hình bình hành và quy tắc hình hộp** (Mức độ NB và TH). Dấu hiệu nhận biết là cho hình hộp $ABCD.A'B'C'D'$, hình lăng trụ hoặc tứ diện và yêu cầu rút gọn tổng vectơ hoặc biểu diễn một vectơ theo ba vectơ không đồng phẳng.
- **Dạng 1.2. Chứng minh ba vectơ đồng phẳng và bài toán trung điểm, trọng tâm tứ diện** (Mức độ TH và VD). Dấu hiệu nhận biết là tìm hệ số $x, y, z$ để $\overrightarrow{AM} = x\overrightarrow{AB} + y\overrightarrow{AC} + z\overrightarrow{AD}$ và kiểm tra điều kiện $M \in (BCD)$ là $x + y + z = 1$.
- **Dạng 1.3. Tính góc và tích vô hướng giữa hai vectơ trong hình không gian** (Mức độ TH và VD). Dấu hiệu nhận biết là tính $\cos(\overrightarrow{AB}, \overrightarrow{CD})$ trong tứ diện đều hoặc hình lập phương bằng cách phân tích về các cạnh đã biết góc (như $\overrightarrow{CD} = \overrightarrow{AD} - \overrightarrow{AC}$).
- **Dạng 1.4. Bài toán tổng hợp lực cân bằng trong không gian 3D** (Mức độ VD). Dấu hiệu nhận biết là đèn chùm, khinh khí cầu, cần cẩu hoặc vật treo bởi 3 đến 4 sợi dây cáp tạo góc bằng nhau với phương thẳng đứng.

### Dạng 2. Xác định tọa độ điểm và tọa độ vectơ trong $Oxyz$

- **Dạng 2.1. Tìm tọa độ vectơ từ tổ hợp $\vec{i}, \vec{j}, \vec{k}$ và từ hai điểm đầu cuối** (Mức độ NB). Lưu ý lỗi kinh điển học sinh viết thiếu số $0$ khi khuyết một vectơ đơn vị (ví dụ $\vec{u} = 2\vec{i} - 5\vec{k} \Rightarrow \vec{u} = (2; 0; -5)$).
- **Dạng 2.2. Hình chiếu vuông góc và điểm đối xứng qua trục tọa độ, mặt phẳng tọa độ** (Mức độ NB và TH). Quy tắc nhớ nhanh: chiếu lên cái gì thì giữ nguyên tọa độ cái đó, phần còn lại cho bằng $0$; đối xứng qua cái gì thì giữ nguyên tọa độ cái đó, phần còn lại đổi dấu.
- **Dạng 2.3. Tìm điểm thứ tư của hình bình hành, hình hộp, trọng tâm tam giác, trọng tâm tứ diện, chân đường phân giác** (Mức độ TH và VD). Dùng đẳng thức $\overrightarrow{AB} = \overrightarrow{DC}$ cho hình bình hành $ABCD$ (chú ý thứ tự đỉnh liên tiếp), tính chất chân phân giác trong $\frac{DB}{DC} = \frac{AB}{AC}$ suy ra $\overrightarrow{DB} = -\frac{AB}{AC}\overrightarrow{DC}$.

### Dạng 3. Biểu thức tọa độ của các phép toán vectơ và ứng dụng hình học

- **Dạng 3.1. Tính tổng, hiệu, tích vô hướng, độ dài và góc giữa hai vectơ** (Mức độ NB và TH). Kiểm tra điều kiện vuông góc $\vec{u} \cdot \vec{v} = 0$ và cùng phương $\vec{u} = k\vec{v}$.
- **Dạng 3.2. Kiểm tra tính chất tam giác, ba điểm thẳng hàng và tìm điểm thuộc trục hoặc mặt phẳng tọa độ thỏa điều kiện khoảng cách hay vuông góc** (Mức độ TH và VD). Ví dụ tìm $M \in Ox$ sao cho tam giác $MAB$ vuông tại $M$ hoặc cân tại $M$.
- **Dạng 3.3. Tính diện tích tam giác và chiều cao bằng tích vô hướng** (Mức độ VD). Dùng $S_{\triangle ABC} = \frac{1}{2}\sqrt{|\overrightarrow{AB}|^2|\overrightarrow{AC}|^2 - (\overrightarrow{AB}\cdot\overrightarrow{AC})^2}$ (rất hữu ích trong Chương 2 khi học sinh chưa học tích có hướng).

### Dạng 4. Mô hình hóa bài toán thực tế bằng hệ trục tọa độ $Oxyz$

- **Dạng 4.1. Bài toán định vị hàng không, radar, drone chuyển động thẳng đều** (Mức độ VD). Dấu hiệu nhận biết là cho vị trí tại thời điểm $t_0$, vận tốc (hoặc hướng bay và độ lớn vận tốc), yêu cầu tìm tọa độ sau $t$ phút hoặc khoảng cách ngắn nhất giữa hai máy bay.
- **Dạng 4.2. Bài toán kiến trúc và thiết kế công trình 3D** (Mức độ VD). Gắn hệ trục vào mái nhà, kim tự tháp kính, cột ăng ten, sân vận động để tính độ dài dây nối và góc nghiêng giữa các thanh xà.

### Dạng 5. Cực trị tọa độ vectơ cơ bản (bước đệm sang Chương 5)

- **Dạng 5.1. Tìm điểm $M$ thuộc trục hoặc mặt phẳng tọa độ để $|\alpha\overrightarrow{MA} + \beta\overrightarrow{MB} + \gamma\overrightarrow{MC}|$ đạt GTNN** (Mức độ VD và VDC). Kỹ thuật tâm tỉ cự $I$ thỏa $\alpha\overrightarrow{IA} + \beta\overrightarrow{IB} + \gamma\overrightarrow{IC} = \vec{0}$, rút gọn biểu thức thành $|\alpha+\beta+\gamma| \cdot MI$.
- **Dạng 5.2. Tìm điểm $M$ thuộc mặt phẳng tọa độ để $MA + MB$ nhỏ nhất hoặc $|MA - MB|$ lớn nhất** (Mức độ VD và VDC). Kiểm tra vị trí tương đối cùng phía hay khác phía của $A, B$ so với mặt phẳng tọa độ (dựa vào dấu của tích hai tọa độ tương ứng như $z_A \cdot z_B$), sau đó lấy điểm đối xứng.
- **Dạng 5.3. Tìm điểm $M$ thuộc trục hoặc mặt phẳng tọa độ để $\alpha MA^2 + \beta MB^2 + \gamma MC^2$ nhỏ nhất** (Mức độ VD và VDC). Dùng chèn điểm tâm tỉ cự hoặc khai triển trực tiếp thành tam thức bậc hai theo $x, y$.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu mức VDC (Bài toán thực tế kết hợp cực trị tổng khoảng cách trên mặt phẳng tọa độ)

**Đề bài.** Trên một mặt đất phẳng gắn hệ trục tọa độ $Oxy$ (mặt đất là mặt phẳng $z = 0$, đơn vị là mét), có hai trạm phát tín hiệu đặt trên đỉnh hai cột tại $A(10; 20; 15)$ và $B(40; 60; 25)$. Một cảm biến di động $M$ chạy trên một rãnh thẳng dọc theo trục $Ox$ sao cho tổng độ dài hai đoạn nối $MA + MB$ đạt giá trị nhỏ nhất. Tìm hoành độ của điểm $M$ và giá trị nhỏ nhất của $MA + MB$ (làm tròn đến hàng phần mười).

### Cách 1. Phương pháp chuẩn tự luận (khai triển đại số kết hợp đạo hàm hoặc bất đẳng thức Minkowski)

1. Vì $M \in Ox$, gọi $M(x; 0; 0)$. Ta tính trực tiếp độ dài hai đoạn thẳng:
   $$MA = \sqrt{(x - 10)^2 + 20^2 + 15^2} = \sqrt{(x - 10)^2 + 25^2}$$
   $$MB = \sqrt{(x - 40)^2 + 60^2 + 25^2} = \sqrt{(x - 40)^2 + 65^2}$$
2. Đưa hai điểm về cùng mặt phẳng giả lập chứa trục $Ox$: đặt $f(x) = \sqrt{(x - 10)^2 + 25^2} + \sqrt{(40 - x)^2 + 65^2}$.
3. Áp dụng bất đẳng thức vectơ (Minkowski) cho $\vec{u} = (x - 10; 25)$ và $\vec{v} = (40 - x; 65)$:
   $$f(x) = |\vec{u}| + |\vec{v}| \ge |\vec{u} + \vec{v}| = \sqrt{30^2 + 90^2} = \sqrt{9000} = 30\sqrt{10} \approx 94{,}9\text{ m}$$
4. Dấu bằng xảy ra khi $\vec{u}$ và $\vec{v}$ cùng hướng, tức $\frac{x - 10}{25} = \frac{40 - x}{65}$ với $10 \le x \le 40$. Giải phương trình tuyến tính được $65(x - 10) = 25(40 - x) \Leftrightarrow 90x = 1650 \Leftrightarrow x = \frac{55}{3} \approx 18{,}3\text{ m}$.

- **Khi nào dùng.** Dùng cho mọi bài tối ưu $MA + MB$ khi $M$ chạy trên một trục tọa độ (cách này vượt trội hơn lấy đạo hàm trực tiếp vì không phải bình phương khử căn bậc hai rắc rối).
- **Ưu điểm.** Biến bài toán không gian 3D thành bài toán 2D chỉ trong hai dòng nhờ gộp $\sqrt{y_A^2 + z_A^2} = d(A, Ox)$.
- **Giới hạn dễ sai.** Học sinh hay đặt nhầm $\vec{v} = (x - 40; 65)$ thay vì $(40 - x; 65)$ làm triệt tiêu sai biến $x$.

### Cách 2. Kỹ thuật trải phẳng (quay quanh trục $Ox$) trực quan

1. Xét mặt phẳng $(Ox, A)$ và mặt phẳng $(Ox, B)$. Khoảng cách từ $A$ đến trục $Ox$ là $d_1 = \sqrt{20^2 + 15^2} = 25$ (chân đường vuông góc là $H_1(10; 0; 0)$). Khoảng cách từ $B$ đến trục $Ox$ là $d_2 = \sqrt{60^2 + 25^2} = 65$ (chân đường vuông góc là $H_2(40; 0; 0)$).
2. Quay mặt phẳng $(Ox, A)$ và $(Ox, B)$ quanh trục $Ox$ sao cho chúng mở ra thành một mặt phẳng duy nhất với $A'$ và $B'$ nằm khác phía đối với đường thẳng $Ox$.
3. Khi quay quanh $Ox$, độ dài $MA$ và $MB$ hoàn toàn không đổi. Tổng $MA' + MB'$ nhỏ nhất khi $M$ là giao điểm của đoạn $A'B'$ với trục $Ox$.
4. Theo định lý Talet trong hai tam giác vuông đồng dạng $\triangle MH_1A' \sim \triangle MH_2B'$, ta có $\frac{MH_1}{MH_2} = \frac{d_1}{d_2} = \frac{25}{65} = \frac{5}{13}$.
5. Chia đoạn $H_1H_2 = 40 - 10 = 30$ theo tỉ số $5 : 13$, ta có ngay $x_M = 10 + 30 \cdot \frac{5}{5+13} = 10 + \frac{25}{3} = \frac{55}{3}$. Và $(MA+MB)_{\min} = \sqrt{30^2 + (25+65)^2} = 30\sqrt{10}$.

- **Khi nào dùng.** Dùng khi cần tư duy hình học cực nhanh trong phòng thi trắc nghiệm hoặc giải bài toán có dây dẫn vắt qua cạnh một hình hộp.
- **Ưu điểm.** Không cần nhớ bất đẳng thức Minkowski, chỉ dùng định lý Pythagoras và tỉ số Talet lớp 8, tính nhẩm ra ngay trong 30 giây.
- **Giới hạn dễ sai.** Chỉ áp dụng trực tiếp khi $M$ chạy trên một đường thẳng cố định; nếu $M$ chạy trên một mặt phẳng thì dùng phép đối xứng qua mặt phẳng thay cho phép quay quanh trục.

### Cách 3. Kiểm chứng bằng Casio (`TABLE` và đạo hàm số `d/dx`)

1. Nhập hàm $f(x) = \sqrt{(x - 10)^2 + 625} + \sqrt{(x - 40)^2 + 4225}$ vào chế độ `TABLE` (`MENU 8`) trên đoạn $[10; 40]$ với `Step = 2`. Thấy giá trị nhỏ nhất nằm quanh $x = 18$, giá trị xấp xỉ $94{,}87$.
2. Chuyển sang chế độ tính toán thường (`MENU 1`), dùng phím giải phương trình `SHIFT CALC` (`SOLVE`) cho phương trình đạo hàm bằng $0$: nhập $\frac{d}{dx}(f(x))\big|_{x=X} = 0$ với giá trị khởi tạo `X = 18`. Máy trả về $X = 18{,}33333333$, khớp đúng $\frac{55}{3}$.
3. Thay `Ans` vào $f(x)$ được $94{,}86832981$, làm tròn đến hàng phần mười là $94{,}9$.

- **Khi nào dùng.** Dùng để kiểm chứng chắc chắn đáp số thập phân ở Phần III Trả lời ngắn và phát hiện lỗi cộng nhầm $25^2 + 65^2$.
- **Ưu điểm.** Tốc độ cao, miễn nhiễm với sai sót đại số.
- **Giới hạn dễ sai.** Lệnh `SOLVE` kết hợp `d/dx` có thể chạy chậm (5 đến 8 giây) nếu chọn giá trị khởi tạo quá xa nghiệm hoặc hàm có nhiều biến phức tạp.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Đúng/Sai)

1. **Bẫy thứ tự đỉnh hình bình hành $ABCD$.** Mệnh đề hỏi tọa độ đỉnh $D$ của hình bình hành $ABCD$, học sinh lấy $\overrightarrow{AB} = \overrightarrow{CD}$ thay vì $\overrightarrow{AB} = \overrightarrow{DC}$ (hoặc $\overrightarrow{AD} = \overrightarrow{BC}$), dẫn đến lệch dấu toàn bộ tọa độ điểm $D$.
2. **Bẫy khuyết thành phần vectơ đơn vị.** Cho $\vec{a} = 3\vec{i} - 2\vec{k}$, học sinh đọc vội thành $(3; -2; 0)$ thay vì $(3; 0; -2)$. Đây là lỗi sai phổ biến nhất ở ý a (mức NB) của Phần II.
3. **Bẫy dấu trừ của phép lấy góc giữa hai vectơ so với góc giữa hai đường thẳng.** Hai vectơ $\overrightarrow{AB}$ và $\overrightarrow{BC}$ trong tam giác đều $ABC$ có góc bằng $120^\circ$, không phải $60^\circ$, vì gốc của chúng chưa chập nhau ($\overrightarrow{AB} = -\overrightarrow{BA}$). Do đó $\overrightarrow{AB} \cdot \overrightarrow{BC} = -a^2/2$ (mang dấu âm).
4. **Bẫy hướng địa lý Đông, Tây, Nam, Bắc trong bài toán thực tế.** Đề quy ước trục $Ox$ hướng về phía Đông, trục $Oy$ hướng về phía Bắc, một máy bay bay theo hướng Tây Nam hợp với phương Tây góc $30^\circ$. Học sinh dễ lấy sai dấu âm cho cả $x$ và $y$, hoặc nhầm $\sin$ và $\cos$ của góc phương vị.
5. **Bẫy nhầm công thức đối xứng và hình chiếu.** Điểm đối xứng của $M(1; -2; 3)$ qua trục $Oy$ là $M'(-1; -2; -3)$ (đổi dấu $x$ và $z$), nhưng học sinh thường nhầm với đối xứng qua mặt phẳng $(Oxz)$ nên chỉ đổi dấu $y$.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy đơn vị góc (độ so với radian) khi tính góc giữa hai vectơ.** Máy tính đang ở chế độ Radian (`R`) khi bấm $\arccos$, dẫn đến điền đáp số `1,05` thay vì `60` độ.
2. **Bẫy làm tròn quá sớm ở bước trung gian trong bài toán tọa độ máy bay hoặc lực căng dây.** Nếu làm tròn tọa độ trung gian ở bước 1 đến 1 chữ số thập phân rồi mới tính khoảng cách ở bước 2, kết quả cuối có thể lệch $0{,}1$ và bị tính sai hoàn toàn trên phiếu chấm tự động.
3. **Bẫy quên đổi đơn vị km và m.** Độ cao máy bay cho bằng $10\text{ km}$ nhưng khoảng cách mặt đất cho bằng $5000\text{ m}$ (hoặc ngược lại).

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Khối khởi động chuyển chiều 2D sang 3D.** Đặt hai bảng công thức song song $Oxy$ (lớp 10) và $Oxyz$ (lớp 12) để học sinh thấy 90% công thức chỉ là thêm một cột tọa độ $z$, giảm ngay cảm giác choáng ngợp công thức mới.
2. **Hình ảnh 3D xoay được kèm đường gióng tọa độ.** Mỗi khi định nghĩa tọa độ điểm $M(x_0; y_0; z_0)$, phải hiển thị hộp chữ nhật gióng vuông góc xuống $H(x_0; y_0; 0) \in (Oxy)$ và sang ba trục để học sinh hình dung rõ ý nghĩa hình học.
3. **Thẻ "Mẹo nhớ hình chiếu và đối xứng trong 10 giây".** Gom 6 công thức hình chiếu và 7 công thức đối xứng (qua gốc $O$, 3 trục, 3 mặt phẳng) vào đúng một bảng quy tắc "Giữ nguyên phần được nhắc tên".
4. **Quy trình 4 bước giải bài toán thực tế gắn trục $Oxyz$.** Chuẩn hóa thành bốn bước bắt buộc gồm: (1) Đọc kỹ quy ước trục và đơn vị, (2) Ghi tọa độ các mốc cố định, (3) Viết phương trình vectơ (cân bằng lực hoặc chuyển động $\vec{r}(t) = \vec{r}_0 + t\vec{v}$), (4) Tính đại lượng yêu cầu và kiểm tra đơn vị.
5. **Khung so sánh Vectơ thuần túy so với Tọa độ hóa.** Với cùng một hình lập phương hoặc hình hộp chữ nhật, cho thấy khi nào quy tắc hình hộp nhanh hơn và khi nào gắn trục $Oxyz$ giúp giải bài trong một phép nhân vô hướng.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `StemMarkdownRenderer.tsx`: hỗ trợ `\vec{u}`, `\vec{i}`, `\vec{j}`, `\vec{k}`, `\cdot`, `\perp`, `\parallel`, `\sqrt`, `\frac`, góc `\angle`, độ `^\circ`.
- Fence `math-3d` (`packages/domain/src/stem-blocks.ts`): đã có sẵn preset `axes_oxyz`, `pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1` và khung dây `vertices` kèm `edges` nét liền hoặc nét đứt.
- `ComarkMarkdownRenderer.tsx`: bảng GFM để so sánh $Oxy$ với $Oxyz$, các callout `warning` và `tip`.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Nâng cấp parser LaTeX hỗ trợ `\overrightarrow{AB}` và `\widehat{(\vec{u}, \vec{v})}` [Ưu tiên P0, nâng cấp]

Kiểm tra thực tế tại `packages/ui/src/stem/stem-math-tokens.ts` (dòng 336) cho thấy parser hiện chỉ chuẩn hóa `\vec{u}` cho 1 ký tự, chưa hỗ trợ mũi tên dài `\overrightarrow{AB}` cho vectơ nối hai điểm và dấu mũ góc rộng `\widehat{(\vec{u}, \vec{v})}`. Đây là ký hiệu xuất hiện dày đặc nhất trong Chương 2 và Chương 5.

#### 2. Nâng cấp `math-3d` v2 cho vectơ 3D, hình hộp gióng tọa độ và cung góc [Ưu tiên P0, nâng cấp]

`Math3DBlockSpec` hiện tại chỉ vẽ được đoạn thẳng nối hai đỉnh, chưa có đầu mũi tên vectơ, chưa vẽ được đường gióng hình chiếu tự động xuống mặt phẳng $(Oxy)$, và chưa vẽ được cung góc giữa hai vectơ trong không gian.

````markdown
```math-3d
{
  "preset": "axes_oxyz",
  "cameraAzimuthDeg": 38,
  "cameraElevationDeg": 24,
  "interactiveOrbit": true,
  "points": [
    { "id": "M", "position": [2, 3, 2.5], "labelLatex": "M(2; 3; 2{,}5)", "dropProjectionTo": ["Oxy", "Ox", "Oy", "Oz"] }
  ],
  "vectors": [
    { "id": "u", "from": [0, 0, 0], "to": [2, 3, 2.5], "labelLatex": "\\overrightarrow{OM}", "colorToken": "primary" },
    { "id": "f1", "from": [0, 0, 3], "to": [1.5, 0, 0], "labelLatex": "\\vec{F}_1", "colorToken": "accent" }
  ],
  "angles": [
    { "vertex": "O", "rayA": "X", "rayB": "M", "labelLatex": "\\alpha" }
  ]
}
```
````

#### 3. Khối Interactive Lab `OxyzCoordinateExplorerLab` [Ưu tiên P1, xây mới]

Cho phép học sinh kéo ba thanh trượt $x, y, z$ để di chuyển điểm $M(x; y; z)$ trong hệ trục 3D, bật hoặc tắt phép chiếu lên từng trục và mặt phẳng tọa độ, và quan sát phép cộng hai vectơ theo quy tắc hình hộp thay đổi trực tiếp.

#### 4. Khối MDC `::casio-vector-ops` [Ưu tiên P1, xây mới]

Trình bày trực quan thao tác chế độ `VECTOR` (`MENU 5`) trên Casio fx-580VN X và fx-880BTG (nhập 3 chiều `Dim = 3`, bấm `OPTN -> Dot Product` tính tích vô hướng, `Angle` tính góc giữa hai vectơ, `Abs` tính độ dài vectơ) nhằm loại bỏ lỗi tính nhẩm sai dấu.

````markdown
::casio-steps{model="fx-580VNX" mode="VECTOR"}
- Bấm `MENU` `5` chọn `1: Define Vector` -> `1: VctA` -> chọn kích thước `3`.
- Nhập tọa độ $\vec{u} = (2; -1; 3)$, lặp lại với `VctB`.
- Bấm `AC`, sau đó `OPTN` -> mũi tên xuống -> `2: Dot Product` để tính `VctA · VctB` hoặc `3: Angle` để tính góc giữa hai vectơ.
::
````

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C2-D1` (Vectơ thuần túy không gian) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Phần I, Phần II |
| `M12-C2-D2` (Tọa độ điểm, hình chiếu, đối xứng) | 10 bài (4 NB, 4 TH, 2 VD) | NB đến VD | Phần I, Phần II |
| `M12-C2-D3` (Biểu thức tọa độ và tích vô hướng) | 12 bài (3 NB, 4 TH, 5 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C2-D4` (Mô hình hóa 3D thực tế) | 10 bài (2 TH, 5 VD, 3 VDC) | TH đến VDC | Phần II, Phần III |
| `M12-C2-D5` (Cực trị tọa độ cơ bản) | 8 bài (4 VD, 4 VDC) | VD đến VDC | Phần III |

### Liên kết đề thi THPT và ĐGNL

- **Đề THPT Quốc gia 2025 và đề minh họa của Bộ GD&ĐT.** Nhóm câu hỏi mô hình hóa 3D (như radar kiểm soát không lưu theo dõi máy bay, hệ thống cáp treo, camera giám sát trong phòng hình hộp) xuất hiện trực tiếp trong Phần II Đúng/Sai và Phần III Trả lời ngắn ngay từ Chương 2, không cần đợi đến phương trình mặt phẳng hay mặt cầu.
- **ĐGNL HSA và V-ACT.** Thường ghép bài toán tổng hợp lực vật lý 3D (ba sợi dây treo vật nặng, kéo tàu thủy) vào phần Tư duy định lượng, đòi hỏi chuyển nhanh từ góc nghiêng sang tọa độ vectơ lực.
- **Đánh giá tư duy TSA.** Ưa thích các câu hỏi trắc nghiệm về quy tắc hình hộp, biểu diễn một vectơ theo bộ ba cạnh tứ diện, và kiểm tra tính đồng phẳng của bốn điểm.

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Học sinh bị ảo giác thị giác trên hình vẽ 3D phẳng tĩnh.** Trên giấy hoặc màn hình phẳng, ba trục $Ox, Oy, Oz$ vẽ góc $135^\circ$ và $90^\circ$ khiến nhiều học sinh nhìn điểm $M(2; 2; 2)$ trông giống như nằm ngay trên trục $Oz$. Nếu block `math-3d` không cho kéo xoay góc nhìn bằng ngón tay hoặc chuột (`interactiveOrbit`), học sinh yếu hình học không gian vẫn không cảm nhận được độ sâu.
2. **Đứt gãy ký hiệu giữa Chương 2 và Chương 5 về tích có hướng.** Nhiều tài liệu luyện thi dạy học sinh dùng ngay tích có hướng trong Chương 2 để tính diện tích tam giác, trong khi SGK GDPT 2018 đến Chương 5 mới giới thiệu. Bài học Chương 2 trên Ahademy cần dạy cách tính diện tích bằng tích vô hướng làm chuẩn, đồng thời đặt một thẻ gợi ý mở rộng sang tích có hướng (khi học sinh ôn thi tổng hợp cuối năm).
3. **Thiếu chuẩn hóa bài toán chuyển đổi hướng địa lý (La bàn) sang hệ $Oxyz$.** Học sinh rất lúng túng khi đề bài không vẽ sẵn trục mà mô tả bằng lời kiểu "hướng Đông Bắc lệch Bắc $30^\circ$, bay lên hợp phương ngang góc $15^\circ$". Cần có một bảng quy đổi góc phương vị và góc nâng sang vectơ chỉ phương đơn vị $\vec{u} = (\cos\beta\cos\alpha; \cos\beta\sin\alpha; \sin\beta)$.
4. **Cơ chế phân biệt dấu `,` thập phân với dấu `;` ngăn cách tọa độ.** Trong Toán Việt Nam, tọa độ điểm bắt buộc viết dấu chấm phẩy $M(1{,}5; -2; 3{,}2)$ để không nhầm với dấu phẩy thập phân. Nhiều công cụ sinh đề tự động bằng tiếng Anh viết `M(1.5, -2, 3.2)` gây rối mắt cho học sinh lớp 12. Cần thống nhất quy chuẩn định dạng tọa độ dùng dấu `;` trong toàn bộ nội dung tiếng Việt trên Ahademy.
5. **Tác động của thao tác xoay 3D lên cuộn trang trên thiết bị di động.** Nếu canvas `math-3d` bắt toàn bộ sự kiện chạm (`touch-action: none`) mà chiếm hết chiều ngang màn hình điện thoại, học sinh sẽ bị kẹt không thể cuộn bài học xuống dưới. Cần cơ chế khóa tương tác 3D mặc định với nút "Chạm để xoay 3D" hoặc chừa vùng đệm cuộn rõ ràng.
