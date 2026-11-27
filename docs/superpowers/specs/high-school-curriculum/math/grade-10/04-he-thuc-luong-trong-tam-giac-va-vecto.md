---
topicId: "math-10-ch04-he-thuc-luong-trong-tam-giac-va-vecto"
subject: "math"
grade: 10
chapterNumber: 4
title: "Hệ thức lượng trong tam giác và vectơ"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương III: Hệ thức lượng trong tam giác (Bài 5, Bài 6) và Chương IV: Vectơ (Bài 7, Bài 8, Bài 9, Bài 10, Bài 11)"
  ctst: "Toán 10, Tập 1, Chương IV: Hệ thức lượng trong tam giác (Bài 1, Bài 2, Bài 3) và Chương V: Vectơ (Bài 1, Bài 2, Bài 3, Bài 4)"
  cd: "Toán 10, Tập 1, Chương IV: Hệ thức lượng trong tam giác. Vectơ (Bài 1, Bài 2, Bài 3, Bài 4, Bài 5, Bài 6)"
examWeight:
  thptNational: "1 câu ứng dụng thực tế giải tam giác đo đạc/hàng hải hoặc tổng hợp lực vectơ (Phần I/II/III), đồng thời là nền tảng bắt buộc cho Hình học không gian lớp 11 và Tọa độ vectơ Oxyz lớp 12"
  dgnl: "1 đến 2 câu giải tam giác thực tế, tính khoảng cách không tới được và tích vô hướng trong HSA, V-ACT, TSA"
  schoolTests: "40% đến 50% đề kiểm tra cuối kỳ 1 lớp 10"
estimatedStudyHours:
  core: 18
  mastery: 28
prerequisites:
  - "Tỉ số lượng giác của góc nhọn và hệ thức lượng trong tam giác vuông (Toán 9)"
  - "Tính chất trung điểm, trọng tâm tam giác, hình bình hành ở THCS"
unlocks:
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
  - "math-11-ham-so-luong-giac"
  - "math-11-quan-he-vuong-goc-trong-khong-gian"
  - "math-12-vecto-va-he-toa-do-oxyz"
  - "physics-10-tong-hop-va-phan-tich-luc"
---

# Chương 4: Hệ thức lượng trong tam giác và vectơ

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Phần Hệ thức lượng trong tam giác mở rộng định lí Py-ta-go và tỉ số lượng giác từ tam giác vuông lớp 9 sang **mọi tam giác bất kỳ** (kể cả góc tù từ $90^\circ$ đến $180^\circ$). Định lí côsin ($a^2 = b^2 + c^2 - 2bc\cos A$) thực chất là định lí Py-ta-go có thêm số hạng hiệu chỉnh $-2bc\cos A$ khi góc $A$ không vuông; định lí sin ($\frac{a}{\sin A} = 2R$) nối độ dài cạnh với bán kính đường tròn ngoại tiếp.

Phần Vectơ mang đến một đối tượng toán học mới mang đồng thời hai thông tin: **độ lớn** và **hướng**. Thay vì cộng trừ đơn thuần các con số vô hướng, phép cộng vectơ mô tả sự nối tiếp các độ dịch chuyển (quy tắc ba điểm) hoặc sự cộng hưởng đồng thời của hai lực cùng đặt vào một vật (quy tắc hình bình hành). Tích vô hướng $\vec{u}\cdot\vec{v} = |\vec{u}||\vec{v}|\cos(\vec{u}, \vec{v})$ đo mức độ "cùng hướng" của hai vectơ, bằng $0$ khi vuông góc và biến bài toán góc, độ dài hình học thành phép biến đổi đại số thuần túy.

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5): nếu bạn đi bộ 3 km về hướng Đông rồi đi tiếp 4 km về hướng Bắc, tổng quãng đường là 7 km nhưng vị trí cuối cùng chỉ cách điểm xuất phát 5 km theo hướng Đông Bắc. Vectơ chính là mũi tên nối thẳng từ điểm bắt đầu đến điểm kết thúc, giữ nguyên cả hướng đi lẫn độ dài. Còn tích vô hướng giống như việc bạn kéo một chiếc vali trên sàn: chỉ có phần lực kéo song song với mặt sàn (nhân thêm $\cos\alpha$) mới thực sự làm vali di chuyển tiến về phía trước.

### Điểm chạm thực tế (Real-world hook)

1. **Đo đạc trắc địa và hàng hải (Hệ thức lượng):** Kỹ sư đo chiều cao một ngọn núi hay khoảng cách giữa hai hòn đảo mà không thể kéo thước dây qua biển bằng giác kế (đo hai góc nâng hoặc góc phương vị từ hai mốc cố định rồi giải tam giác bằng định lí sin và định lí côsin).
2. **Cơ học và kỹ thuật (Vectơ):** Cân bằng lực trên dây cáp treo đèn giao thông, tính hợp lực khi hai tàu kéo một con tàu lớn vào cảng, tính vận tốc thực của máy bay khi có gió thổi ngang và tính công cơ học $A = \vec{F}\cdot\vec{d}$ trong Vật lí 10.

### Mục tiêu học sinh cần đạt

- Tính được các giá trị lượng giác $\sin\alpha, \cos\alpha, \tan\alpha, \cot\alpha$ của góc từ $0^\circ$ đến $180^\circ$, vận dụng thành thạo quan hệ hai góc phụ nhau và hai góc bù nhau (đặc biệt nhớ $\cos(180^\circ - \alpha) = -\cos\alpha$ âm khi góc tù).
- Vận dụng linh hoạt định lí côsin, định lí sin, 5 công thức diện tích tam giác (bao gồm Heron $S = \sqrt{p(p-a)(p-b)(p-c)}$ và $S = \frac{abc}{4R} = pr$) để giải tam giác và giải quyết bài toán đo đạc thực tế.
- Hiểu đúng khái niệm vectơ, độ dài, giá, hai vectơ cùng phương, cùng hướng, bằng nhau, đối nhau và vectơ không $\vec{0}$.
- Thực hiện thành thạo phép cộng (quy tắc ba điểm, quy tắc hình bình hành), phép trừ (quy tắc hiệu $\overrightarrow{OB} - \overrightarrow{OA} = \overrightarrow{AB}$), phép nhân vectơ với một số, tính chất trung điểm và trọng tâm tam giác.
- Biểu thị (phân tích) một vectơ theo hai vectơ không cùng phương, chứng minh ba điểm thẳng hàng và xác định điểm thỏa mãn đẳng thức vectơ.
- Tính được góc giữa hai vectơ và tích vô hướng $\vec{a}\cdot\vec{b}$, ứng dụng để tính độ dài đoạn thẳng, chứng minh vuông góc và tìm cực trị biểu thức vectơ.

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Tổ chức chương | Tách thành 2 chương riêng: Chương III (Hệ thức lượng) và Chương IV (Vectơ). | Tách thành 2 chương riêng: Chương IV (Hệ thức lượng) và Chương V (Vectơ). | **Gộp chung vào 1 chương lớn** Chương IV (Hệ thức lượng trong tam giác. Vectơ) gồm 6 bài. |
| Vị trí phần Tọa độ vectơ | Dạy **Vectơ trong mặt phẳng tọa độ ngay tại Bài 10 Chương IV (HK1)**, trước khi học Tích vô hướng (Bài 11), nên tích vô hướng có ngay cả biểu thức hình học lẫn tọa độ $x_1 x_2 + y_1 y_2$. | Để phần tọa độ vectơ sang **HK2 (Tập 2, Chương IX)**; trong HK1 chỉ học tích vô hướng dạng hình học thuần túy. | Để phần tọa độ vectơ sang **HK2 (Tập 2, Chương VII)**; HK1 tập trung tích vô hướng hình học và tính chất phân phối. |
| Công thức đường trung tuyến | Đưa công thức $m_a^2 = \frac{2(b^2+c^2)-a^2}{4}$ vào phần bài tập vận dụng (không đóng khung định lí chính thức). | Đưa vào mục bài tập chứng minh bằng định lí côsin hoặc tích vô hướng. | Đưa vào bài tập chứng minh và mở rộng. |
| Liên hệ Vật lí | Gắn rõ bài toán tổng hợp lực cân bằng và công cơ học $A = \vec{F}\cdot\vec{d}$ ngay trong bài học Tích vô hướng. | Nhấn mạnh quy tắc hình bình hành lực, vận tốc ca nô qua sông và tính công. | Nhiều bài tập trắc địa đo chiều cao tháp, khoảng cách hai tàu biển có hình vẽ thực tế. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Giá trị lượng giác của góc từ $0^\circ$ đến $180^\circ$

1. **Dạng 1.1: Tính giá trị lượng giác còn lại khi biết một giá trị và loại góc (nhọn/tù)**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho $\sin\alpha = \frac{3}{5}$ ($90^\circ < \alpha < 180^\circ$) hoặc $\tan\alpha = -2$, yêu cầu tính $\cos\alpha$ hoặc giá trị biểu thức phân thức bậc nhất/bậc hai theo $\sin\alpha, \cos\alpha$.
   - Kỹ năng cốt lõi: Dùng $\sin^2\alpha + \cos^2\alpha = 1$, xét dấu $\cos\alpha < 0$ khi góc tù, chia cả tử và mẫu cho $\cos\alpha$ hoặc $\cos^2\alpha$ khi biết $\tan\alpha$.

2. **Dạng 1.2: Rút gọn và tính tổng biểu thức lượng giác bằng hai góc phụ nhau, bù nhau**
   - Mức độ: TH.
   - Dấu hiệu nhận biết: Tổng dạng $\sin^2 10^\circ + \sin^2 20^\circ + \dots + \sin^2 80^\circ$ hoặc $\cos 20^\circ + \cos 40^\circ + \dots + \cos 160^\circ$.
   - Kỹ năng cốt lõi: Ghép cặp góc phụ nhau ($\sin^2\alpha + \sin^2(90^\circ - \alpha) = 1$) hoặc bù nhau ($\cos\alpha + \cos(180^\circ - \alpha) = 0$).

### Dạng 2: Hệ thức lượng trong tam giác và ứng dụng thực tế

1. **Dạng 2.1: Giải tam giác cơ bản (tính cạnh, góc, $S, R, r, h_a, m_a$)**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho 2 cạnh và 1 góc xen giữa (dùng côsin), cho 3 cạnh (dùng hệ quả côsin và Heron), hoặc cho 1 cạnh và 2 góc (dùng định lí sin).

2. **Dạng 2.2: Nhận dạng tam giác và chứng minh hệ thức lượng giác trong tam giác**
   - Mức độ: VD.
   - Dấu hiệu nhận biết: Cho đẳng thức giữa các cạnh và góc như $a\cos B = b\cos A$ hoặc $\sin A = 2\sin B\cos C$, hỏi tam giác là tam giác cân, vuông hay đều.
   - Kỹ năng cốt lõi: Đồng nhất hóa toàn bộ về cạnh bằng định lí sin ($\sin A = \frac{a}{2R}$) và định lí côsin ($\cos A = \frac{b^2 + c^2 - a^2}{2bc}$).

3. **Dạng 2.3: Bài toán đo đạc thực tế và hàng hải (chiều cao, khoảng cách không tới được)**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Ngắm đỉnh tháp/ngọn núi từ hai điểm $A, B$ với góc nâng $\alpha, \beta$; hai tàu xuất phát cùng lúc theo hai hướng lệch góc $\theta$ với vận tốc $v_1, v_2$.
   - Kỹ năng cốt lõi: Tách đúng tam giác chứa cạnh đã biết, dùng tổng góc trong tam giác tìm góc xen đối diện, áp định lí sin rồi chuyển sang tam giác vuông tìm chiều cao.

### Dạng 3: Các phép toán vectơ thuần hình học

1. **Dạng 3.1: Khái niệm, đếm vectơ, tổng, hiệu và tính độ dài vectơ tổng/hiệu**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho hình vuông, hình chữ nhật, tam giác đều, lục giác đều; yêu cầu tính $|\overrightarrow{AB} + \overrightarrow{AD}|$, $|\overrightarrow{AB} - \overrightarrow{AC}|$, $|\overrightarrow{AB} + \overrightarrow{AC}|$.
   - Kỹ năng cốt lõi: Đưa về quy tắc hình bình hành, quy tắc trung điểm ($\overrightarrow{AB} + \overrightarrow{AC} = 2\overrightarrow{AM}$) hoặc quy tắc hiệu ($\overrightarrow{AB} - \overrightarrow{AC} = \overrightarrow{CB}$).

2. **Dạng 3.2: Phân tích vectơ theo hai vectơ không cùng phương và chứng minh thẳng hàng**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho điểm $M, N, P$ chia các cạnh tam giác theo tỉ số cho trước, yêu cầu biểu thị $\overrightarrow{MN}$ theo $\overrightarrow{AB}, \overrightarrow{AC}$ và chứng minh $M, N, P$ thẳng hàng hoặc tìm vị trí điểm để thẳng hàng.
   - Kỹ năng cốt lõi: Chọn cặp vectơ gốc $(\overrightarrow{AB}, \overrightarrow{AC})$, dùng quy tắc chèn điểm đưa mọi vectơ về cặp gốc rồi lập tỉ lệ $\overrightarrow{MN} = k\overrightarrow{MP}$.

3. **Dạng 3.3: Ứng dụng vectơ vào bài toán tổng hợp lực và vận tốc Vật lí**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Hai hoặc ba lực đồng quy giữ vật đứng yên ($\vec{F}_1 + \vec{F}_2 + \vec{F}_3 = \vec{0}$), tính độ lớn hợp lực $|\vec{F}_1 + \vec{F}_2| = \sqrt{F_1^2 + F_2^2 + 2F_1 F_2 \cos\theta}$.

### Dạng 4: Tích vô hướng và bài toán cực trị độ dài vectơ

1. **Dạng 4.1: Xác định góc giữa hai vectơ và tính tích vô hướng**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Tính $\overrightarrow{AB}\cdot\overrightarrow{AC}$, $\overrightarrow{AB}\cdot\overrightarrow{BC}$ trong tam giác, hình vuông, hình thang vuông.
   - Kỹ năng cốt lõi: Đưa hai vectơ về **chung điểm gốc** trước khi xác định góc; sử dụng công thức liên kết tam giác $\overrightarrow{AB}\cdot\overrightarrow{AC} = \frac{AB^2 + AC^2 - BC^2}{2}$.

2. **Dạng 4.2: Chứng minh vuông góc và tính góc giữa hai đường thẳng bằng tích vô hướng**
   - Mức độ: VD.
   - Dấu hiệu nhận biết: Chứng minh hai đường thẳng $AM \perp BN$ (như hai trung tuyến vuông góc) hoặc tính $\cos(\overrightarrow{AM}, \overrightarrow{BN})$.
   - Kỹ năng cốt lõi: Biểu thị cả hai vectơ qua cặp vectơ gốc $(\overrightarrow{AB}, \overrightarrow{AC})$ rồi nhân phân phối kiểm tra tích bằng $0$.

3. **Dạng 4.3: Tìm tập hợp điểm và cực trị biểu thức độ dài vectơ (kỹ thuật tâm tỉ cự)**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Cho điểm $M$ di động trên đường thẳng $d$ hoặc đường tròn $(C)$, tìm GTNN của $T = |\alpha\overrightarrow{MA} + \beta\overrightarrow{MB} + \gamma\overrightarrow{MC}|$ hoặc $S = \alpha MA^2 + \beta MB^2 + \gamma MC^2$.
   - Kỹ năng cốt lõi: Dựng điểm tâm tỉ cự $I$ sao cho $\alpha\overrightarrow{IA} + \beta\overrightarrow{IB} + \gamma\overrightarrow{IC} = \vec{0}$, thu gọn $T = |\alpha + \beta + \gamma|\cdot MI$ và đưa về khoảng cách từ điểm cố định $I$ đến đường thẳng $d$ (hình chiếu vuông góc).

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC)

Cho tam giác $ABC$ có $AB = 4$, $AC = 6$ và $\widehat{BAC} = 60^\circ$. Gọi $M$ là điểm di động trên đường thẳng $BC$. Tìm giá trị nhỏ nhất của biểu thức $T = |2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC}|$ (làm tròn kết quả đến hàng phần trăm).

### Cách 1: Giải chuẩn tự luận (Kỹ thuật tâm tỉ cự kết hợp hệ thức lượng tam giác)

**Bước 1.** Tính độ dài cạnh $BC$ và đường cao $h_A$ hạ từ $A$ xuống $BC$:
Áp dụng định lí côsin trong tam giác $ABC$:
$$BC^2 = AB^2 + AC^2 - 2\cdot AB\cdot AC\cdot \cos 60^\circ = 16 + 36 - 2\cdot 4\cdot 6\cdot \frac{1}{2} = 28 \Rightarrow BC = 2\sqrt{7}.$$
Diện tích tam giác $ABC$ là $S = \frac{1}{2}\cdot AB\cdot AC\cdot \sin 60^\circ = \frac{1}{2}\cdot 4\cdot 6\cdot \frac{\sqrt{3}}{2} = 6\sqrt{3}$.
Suy ra đường cao $h_A = d(A, BC) = \frac{2S}{BC} = \frac{12\sqrt{3}}{2\sqrt{7}} = \frac{6\sqrt{21}}{7}$.

**Bước 2.** Gọi $I$ là tâm tỉ cự thỏa mãn $2\overrightarrow{IA} + \overrightarrow{IB} + 3\overrightarrow{IC} = \vec{0}$.
Chèn điểm $I$ vào biểu thức $T$:
$$2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC} = 6\overrightarrow{MI} + (2\overrightarrow{IA} + \overrightarrow{IB} + 3\overrightarrow{IC}) = 6\overrightarrow{MI} \Rightarrow T = 6MI.$$
Do $M$ di động trên đường thẳng $BC$ nên $MI$ nhỏ nhất khi $M$ là hình chiếu vuông góc của $I$ lên $BC$, tức $T_{\min} = 6\cdot d(I, BC)$.

**Bước 3.** Tìm mối liên hệ giữa $d(I, BC)$ và $h_A$:
Từ $2\overrightarrow{IA} + \overrightarrow{IB} + 3\overrightarrow{IC} = \vec{0}$, chèn điểm $B$ ta được:
$$2(\overrightarrow{BA} - \overrightarrow{BI}) - \overrightarrow{BI} + 3(\overrightarrow{BC} - \overrightarrow{BI}) = \vec{0} \Leftrightarrow 6\overrightarrow{BI} = 2\overrightarrow{BA} + 3\overrightarrow{BC} \Leftrightarrow \overrightarrow{BI} = \frac{1}{3}\overrightarrow{BA} + \frac{1}{2}\overrightarrow{BC}.$$
Vì thành phần $\frac{1}{2}\overrightarrow{BC}$ song song với đường thẳng $BC$ nên khoảng cách từ $I$ đến $BC$ bằng đúng $\frac{1}{3}$ khoảng cách từ $A$ đến $BC$:
$$d(I, BC) = \frac{1}{3} h_A \Rightarrow T_{\min} = 6\cdot \frac{1}{3} h_A = 2h_A = \frac{12\sqrt{21}}{7} \approx 7{,}86.$$

- **Khi nào dùng:** Khi điểm $M$ di động trên đường thẳng, đoạn thẳng hoặc đường tròn và muốn thấy rõ bản chất hình học của điểm cực tiểu.
- **Ưu điểm:** Tính toán cực ngắn sau khi tìm thấy tỉ lệ $\frac{1}{3} h_A$, không cần khai triển bình phương cồng kềnh.
- **Giới hạn dễ sai:** Nếu đề đổi giả thiết từ "trên **đường thẳng** $BC$" sang "trên **đoạn thẳng** $BC$", phải kiểm tra thêm hình chiếu $H$ của $I$ có nằm trong đoạn $BC$ hay không. (Ở bài này hình chiếu nằm trong đoạn $BC$ nên kết quả vẫn giữ nguyên).

### Cách 2: Kỹ thuật nhanh bằng phương pháp tọa độ hóa trục $Ox \equiv BC$

Chọn hệ trục tọa độ $Oxy$ sao cho gốc $O$ trùng $B(0; 0)$ và tia $Ox$ trùng tia $BC$, suy ra $C(2\sqrt{7}; 0)$ và điểm $M$ di động trên trục $Ox$ có tọa độ $M(x; 0)$.
Điểm $A$ có tung độ chính là đường cao $y_A = h_A = \frac{6\sqrt{21}}{7}$ (không cần tính $x_A$ nếu chỉ tìm GTNN trên đường thẳng $BC$!).
Khi đó các vectơ thành phần là $\overrightarrow{MA} = (x_A - x; y_A)$, $\overrightarrow{MB} = (-x; 0)$, $\overrightarrow{MC} = (2\sqrt{7} - x; 0)$.
Cộng lại:
$$\vec{u} = 2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC} = (2x_A + 6\sqrt{7} - 6x;\; 2y_A).$$
Nhận thấy tung độ của $\vec{u}$ luôn cố định bằng $2y_A$, còn hoành độ là hàm bậc nhất theo $x$ luôn có thể cho bằng $0$ tại $x = \frac{2x_A + 6\sqrt{7}}{6}$. Do đó:
$$T = |\vec{u}| = \sqrt{(2x_A + 6\sqrt{7} - 6x)^2 + (2y_A)^2} \ge 2y_A = 2h_A = \frac{12\sqrt{21}}{7} \approx 7{,}86.$$

- **Khi nào dùng:** Khi làm trắc nghiệm tốc độ cao và muốn bỏ qua hoàn toàn bước dựng điểm tâm tỉ cự $I$.
- **Ưu điểm:** Chỉ mất 2 dòng tọa độ để phát hiện kết quả tổng quát $T_{\min} = |\alpha|\cdot h_A$ bất chấp giá trị hệ số $\beta, \gamma$ (miễn $\alpha + \beta + \gamma \neq 0$ và $M$ chạy trên cả đường thẳng $BC$).
- **Giới hạn dễ sai:** Mất tác dụng tức thì nếu $M$ bị giới hạn trên **đoạn thẳng** $BC$ mà không tính $x_A$ để kiểm tra xem $x = \frac{2x_A + 6\sqrt{7}}{6}$ có thuộc $[0; 2\sqrt{7}]$ hay không.

### Cách 3: Tham số hóa theo tích vô hướng và kiểm chứng bằng Casio fx-580VN X

Đặt $\overrightarrow{BM} = t\overrightarrow{BC}$ ($t \in \mathbb{R}$). Biểu diễn mọi vectơ theo $\overrightarrow{BA}, \overrightarrow{BC}$:
$$2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC} = 2(\overrightarrow{BA} - t\overrightarrow{BC}) - t\overrightarrow{BC} + 3(1 - t)\overrightarrow{BC} = 2\overrightarrow{BA} + (3 - 6t)\overrightarrow{BC}.$$
Đặt $u = 3 - 6t$. Ta có $\overrightarrow{BA}\cdot\overrightarrow{BC} = \frac{BA^2 + BC^2 - AC^2}{2} = \frac{16 + 28 - 36}{2} = 4$.
Bình phương hai vế:
$$T^2 = 4BA^2 + 4u(\overrightarrow{BA}\cdot\overrightarrow{BC}) + u^2 BC^2 = 28u^2 + 16u + 64.$$
Bấm Casio fx-580VN X: vào `MENU 9 -> 2 -> 2` (phương trình bậc hai) nhập `28 = 16 = 64 =`, nhấn `=` liên tiếp để máy báo trực tiếp tọa độ cực tiểu của tam thức bậc hai: $u_{\min} = -\frac{2}{7}$ và giá trị nhỏ nhất $T^2_{\min} = \frac{432}{7}$.
Lấy căn ở `MENU 1`: $\sqrt{432 / 7} = \frac{12\sqrt{21}}{7} \approx 7{,}8558 \approx 7{,}86$.

- **Khi nào dùng:** Học sinh mạnh đại số, hoặc cần kiểm chứng độc lập không phụ thuộc vào diện tích tam giác và đường cao $h_A$; đặc biệt lợi hại khi bài toán giới hạn $M$ trên đoạn thẳng $BC$ (chỉ cần xét $t \in [0; 1] \Leftrightarrow u \in [-3; 3]$).
- **Ưu điểm:** Chỉ dùng thuần kiến thức HK1 (tích vô hướng + tam thức bậc hai), tự động kiểm tra luôn điều kiện $t = \frac{3 - u}{6} = \frac{23}{42} \in [0; 1]$ nên biết chắc $M$ thuộc đoạn $BC$.
- **Giới hạn dễ sai:** Tính nhầm dấu tích vô hướng $\overrightarrow{BA}\cdot\overrightarrow{BC}$ nếu viết nhầm thành $\overrightarrow{AB}\cdot\overrightarrow{BC}$ (bị ngược dấu thành $-4$).

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy góc giữa hai vectơ chưa chung gốc.** Trong tam giác đều $ABC$, đề hỏi $(\overrightarrow{AB}, \overrightarrow{BC})$ bằng bao nhiêu. Học sinh nhìn góc trong tam giác chọn $60^\circ$, nhưng đáp án đúng là **$120^\circ$** vì điểm đầu của $\overrightarrow{BC}$ trùng điểm cuối của $\overrightarrow{AB}$ (cần tịnh tiến về chung gốc mới lấy góc kề bù $180^\circ - 60^\circ = 120^\circ$). Lỗi này làm sai dấu mọi phép tính tích vô hướng.
2. **Bẫy dấu của $\cos\alpha$ khi $90^\circ < \alpha < 180^\circ$.** Từ $\sin\alpha = \frac{3}{5}$, máy móc suy ra $\cos\alpha = \frac{4}{5}$ mà quên đọc giả thiết góc tù nên $\cos\alpha = -\frac{4}{5}$.
3. **Bẫy "cùng phương" vs "cùng hướng" và vai trò đặc biệt của vectơ không $\vec{0}$.** Vectơ $\vec{0}$ cùng phương và cùng hướng với **mọi** vectơ; phát biểu "Nếu $\vec{a}$ cùng phương với $\vec{b}$ và $\vec{b}$ cùng phương với $\vec{c}$ thì $\vec{a}$ cùng phương với $\vec{c}$" là **Sai** nếu thiếu điều kiện $\vec{b} \neq \vec{0}$.
4. **Bẫy nhầm tính chất chia tỉ số vectơ với chia đoạn thẳng.** Đề cho điểm $M$ thuộc đường thẳng $AB$ sao cho $MA = 2MB$ nhưng chưa nói $M$ nằm trong hay ngoài đoạn $AB$. Chỉ viết một trường hợp $\overrightarrow{MA} = -2\overrightarrow{MB}$ sẽ bỏ sót trường hợp $\overrightarrow{MA} = 2\overrightarrow{MB}$.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy đơn vị đo góc Độ (DEG) và Radian (RAD) trên máy tính Casio.** Học sinh quên chuyển máy về chế độ `D` (Degree) khi bấm $\sin 60^\circ$ hoặc $\cos 120^\circ$, dẫn đến toàn bộ giá trị giải tam giác và tích vô hướng sai lệch hoàn toàn.
2. **Bẫy nghiệm mập mờ trong định lí sin (trường hợp góc tù).** Khi tính được $\sin B = 0{,}8$ bằng định lí sin, có tới hai góc thỏa mãn là $\widehat{B} \approx 53{,}13^\circ$ (nhọn) và $\widehat{B} \approx 126{,}87^\circ$ (tù). Học sinh bấm `SHIFT SIN` máy chỉ trả về góc nhọn, cần kiểm tra thêm $b^2$ so với $a^2 + c^2$ hoặc kiểm tra tổng góc để không chọn nhầm góc nhọn thay vì góc tù.
3. **Bẫy làm tròn trung gian quá sớm trong bài toán trắc địa nhiều bước.** Ví dụ tính $BC \approx 2{,}65$ làm tròn 2 chữ số rồi lại dùng $2{,}65$ để nhân tiếp ra chiều cao $h$, gây sai số lệch $0{,}02$ đến $0{,}05$ ở chữ số cuối của đáp án Trả lời ngắn. Bắt buộc lưu giá trị vào biến nhớ `STO A`, `STO B` trên Casio và chỉ làm tròn ở bước cuối cùng.
4. **Bẫy cộng đại số thay vì cộng vectơ trong bài toán tổng hợp lực và độ dài.** Cho $|\vec{a}| = 3, |\vec{b}| = 4$, nhiều học sinh nhầm $|\vec{a} + \vec{b}| = 7$ bất chấp góc xen giữa.

---

## 5. Mẫu trình bày nội dung tối ưu

1. **Tấm bản đồ "Chọn vũ khí giải tam giác" (Decision Matrix).** Đặt ngay đầu bài Hệ thức lượng một bảng 4 hàng rõ ràng: Biết 3 cạnh $\Rightarrow$ Côsin + Heron; Biết 2 cạnh và góc xen giữa $\Rightarrow$ Côsin; Biết 1 cạnh và 2 góc $\Rightarrow$ Sin; Biết 2 cạnh và góc đối một cạnh $\Rightarrow$ Sin kèm cảnh báo kiểm tra góc tù.
2. **Hoạt ảnh tịnh tiến gốc vectơ để xác định góc $(\vec{u}, \vec{v})$.** Khi giảng về $(\overrightarrow{AB}, \overrightarrow{BC})$, hiển thị bước trượt mũi tên $\overrightarrow{AB}$ đến khi gốc $A$ chạm vào gốc $B$, lộ ra ngay góc ngoài $120^\circ$. Một hình động 3 giây trị dứt điểm lỗi kinh điển kéo dài suốt 3 năm THPT.
3. **Cầu nối song song Toán 10 và Vật lí 10.** Với các bài tập tổng hợp lực và công cơ học, luôn hiển thị hai lớp ký hiệu cạnh nhau: hình vẽ thực tế (hai dây cáp treo vật nặng, góc hợp với phương ngang) và sơ đồ vectơ tự do (hình bình hành lực).
4. **Hộp công thức nén nhanh "Tích vô hướng không cần góc".** Nhấn mạnh công thức cực kỳ hữu ích $\overrightarrow{AB}\cdot\overrightarrow{AC} = \frac{AB^2 + AC^2 - BC^2}{2}$ (suy ra từ định lí côsin) để học sinh tính tích vô hướng tức thì khi đề cho độ dài 3 cạnh tam giác.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `StemMarkdownRenderer` (`packages/ui/src/stem/StemMarkdownRenderer.tsx`): **đã hỗ trợ tốt** `\overrightarrow{AB}`, `\vec{u}`, `\widehat{BAC}`, `^\circ`, `\sin`, `\cos`, `\tan`, `\cot`, `\triangle`, `\perp`, `\parallel`, `\angle`, `\sqrt{...}`, `\frac{...}{...}`. Đây là điểm mạnh rõ rệt của parser hiện tại cho Chương 4.
- `math-2d` (`packages/domain/src/stem-blocks.ts`): đã có trường `vectors: [{ id, tail, tip, labelLatex }]`, vẽ được vectơ mũi tên trên hệ trục $Oxy$. Tuy nhiên `math-2d` luôn ép hiển thị lưới tọa độ $Oxy$ và không hỗ trợ tam giác, vòng cung góc, ký hiệu vuông góc hay đường tròn ngoại tiếp/nội tiếp.

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Khối mới: Hình học phẳng 2D phi tọa độ (`geo-2d` fence)

Hệ thức lượng tam giác và Vectơ ở HK1 (đặc biệt theo CTST và Cánh diều) là hình học tổng hợp không gắn lưới $Oxy$. Học sinh cần nhìn thấy tam giác $ABC$ có nhãn độ dài cạnh $a, b, c$, cung đánh dấu góc $60^\circ$, ký hiệu góc vuông ở chân đường cao $H$, đường tròn ngoại tiếp tâm $O$ bán kính $R$, và các vectơ có thể vẽ mũi tên trực tiếp trên cạnh hoặc tịnh tiến trượt gốc.

Ví dụ cú pháp fence đề xuất:

````markdown
```geo-2d
{
  "viewBox": [0, 0, 360, 240],
  "points": [
    { "id": "A", "x": 110, "y": 40, "label": "A", "labelPos": "top" },
    { "id": "B", "x": 50, "y": 200, "label": "B", "labelPos": "bottom-left" },
    { "id": "C", "x": 310, "y": 200, "label": "C", "labelPos": "bottom-right" },
    { "id": "H", "x": 110, "y": 200, "label": "H", "labelPos": "bottom" },
    { "id": "I", "x": 190, "y": 147, "label": "I", "labelPos": "top-right", "highlight": true }
  ],
  "segments": [
    { "from": "A", "to": "B", "label": "4" },
    { "from": "A", "to": "C", "label": "6" },
    { "from": "B", "to": "C", "label": "2\\sqrt{7}" },
    { "from": "A", "to": "H", "style": "dashed", "label": "h_A" }
  ],
  "angles": [
    { "vertex": "A", "ray1": "B", "ray2": "C", "label": "60^\\circ", "arcCount": 1 },
    { "vertex": "H", "ray1": "A", "ray2": "C", "rightAngle": true }
  ],
  "vectors": [
    { "from": "B", "to": "I", "label": "\\overrightarrow{BI}", "color": "accent" }
  ]
}
```
````

#### 2. Khối Interactive Lab mới: `VectorParallelogramLab` và `AngleTranslationLab`

4 lab hiện có trong `packages/domain/src/interactive-lab.ts` không xử lý được phép cộng 2D hay góc giữa hai vectơ. Cần thêm 1 lab tương tác cho phép học sinh:
- Kéo đầu mút hai vectơ lực $\vec{F}_1, \vec{F}_2$, tự động dựng hình bình hành và cập nhật độ lớn hợp lực $|\vec{F}_1 + \vec{F}_2|$ cùng tích vô hướng $\vec{F}_1\cdot\vec{F}_2$ (chuyển màu xanh khi dương, xám khi bằng $0$ vuông góc, đỏ khi âm góc tù).
- Kéo nút "Tịnh tiến chung gốc" để trực quan hóa góc $(\overrightarrow{AB}, \overrightarrow{BC}) = 180^\circ - \widehat{B}$.

#### 3. Nâng cấp parser LaTeX (`stem-math-tokens.ts`)

- Hỗ trợ `\begin{aligned}` cho chuỗi biến đổi đẳng thức vectơ nhiều dòng dài.
- Kiểm tra hiển thị CSS khi lồng `\overrightarrow{AB}` kèm chỉ số dưới hoặc dấu gạch trị tuyệt đối `|\overrightarrow{MA} + 2\overrightarrow{MB}|` (hiện `\left|` và `\right|` bị bỏ co giãn nên dấu `|` thấp hơn mũi tên vectơ trên đầu).

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Bài toán thực tế giải tam giác (đo chiều cao tháp, khoảng cách hai tàu, góc nâng hạ) và ứng dụng tổng hợp lực vectơ trong Phần II Đúng/Sai hoặc Phần III Trả lời ngắn. | TH đến VD | Chuyển thẳng sang Vectơ trong không gian $Oxyz$ (Toán 12) với quy tắc hình hộp và góc giữa hai vectơ lực 3D. |
| ĐGNL ĐHQG Hà Nội (HSA) | Tính góc, độ dài đường trung tuyến, bán kính $R, r$ bằng hệ thức lượng; bài toán tích vô hướng và tính chất tâm tỉ cự đơn giản. | TH đến VD | Liên kết mật thiết với Hình học tọa độ $Oxy$ và bài toán lực Vật lí. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán đo đạc hàng hải, khoảng cách giữa hai vật chuyển động trên hai tuyến đường hợp góc $\alpha$; câu hỏi đọc kết quả từ định lí sin/côsin. | TH đến VD | Thường đi kèm bối cảnh thực tế nhiều dữ kiện văn bản. |
| ĐGTD ĐHBK Hà Nội (TSA) | Bài toán cực trị độ dài vectơ trên đường thẳng/đường tròn, chứng minh thẳng hàng và bài toán trắc địa kết hợp nhiều tam giác ghép. | VD đến VDC | Nối sang Hình học giải tích và Cơ học kỹ thuật năm nhất đại học. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Đo đạc hai trạm quan sát):** Thay đổi bối cảnh (tháp truyền hình, khinh khí cầu, ngọn hải đăng, đỉnh núi), giữ cấu trúc 2 góc nâng $\alpha, \beta$ từ hai điểm $A, B$ cách nhau $d$ (biến thể nâng cao: hai điểm $A, B$ nằm ở hai bên khác nhau của tháp, hoặc có thêm chiều cao giác kế $1{,}5\text{ m}$).
2. **Template B (Hai tàu / hai máy bay di chuyển theo phương vị):** Cho thời gian di chuyển $t$, vận tốc $v_1, v_2$ và hai hướng la bàn (ví dụ $N30^\circ E$ và $S40^\circ E$), hỏi khoảng cách sau $t$ giờ hoặc tìm thời điểm hai tàu gần nhau nhất (nối sang cực trị hàm bậc hai Chương 3!).
3. **Template C (Cực trị tổng vectơ tâm tỉ cự):** Giữ tam giác $ABC$ biết 2 cạnh và 1 góc, thay đổi bộ hệ số $(\alpha, \beta, \gamma)$ và quỹ tích của $M$ (đường thẳng $BC$, đường thẳng $AB$, hoặc đường tròn ngoại tiếp $(ABC)$).

---

## 8. Những điểm có thể đang bỏ sót

1. **Lệch thứ tự giảng dạy "Tọa độ vectơ" giữa KNTT với CTST và Cánh diều.** KNTT dạy tọa độ vectơ ngay Chương IV HK1 (trước tích vô hướng), trong khi CTST và Cánh diều đẩy tọa độ vectơ sang tận HK2 (Chương Phương pháp tọa độ $Oxy$). Nếu đề kiểm tra cuối kỳ 1 trên Ahademy ra bài dùng tọa độ $(x_A; y_A)$ cho học sinh học CTST hoặc Cánh diều, học sinh sẽ chưa được học. Cần gắn cờ phạm vi `includesCoordinateVectors: boolean` theo bộ SGK.
2. **Không đồng nhất ký hiệu góc phương vị la bàn trong bài toán hàng hải.** Các bài toán thực tế GDPT 2018 hay dùng hướng la bàn kiểu "$S30^\circ E$" (lệch $30^\circ$ về phía Đông so với hướng Nam) hoặc góc phương vị $0^\circ$ đến $360^\circ$ tính từ hướng Bắc theo chiều kim đồng hồ. Nhiều học sinh không đọc được hai chuẩn ký hiệu này nên vẽ sai hoàn toàn góc xen giữa hai hướng đi. Cần một hộp minh họa la bàn chuẩn ngay đầu Dạng 2.3.
3. **Liên kết hai chiều với Vật lí 10 bị tách rời trong hệ thống bài học.** Học sinh học quy tắc hình bình hành tổng hợp lực ở Vật lí 10 gần như song song (thậm chí sớm hơn 2 đến 3 tuần) so với bài Tổng hai vectơ ở Toán 10. Hệ thống nên chia sẻ chung một ngân hàng tình huống lực (cân bằng 3 lực, mặt phẳng nghiêng, kéo vali) giữa hai môn để củng cố trực giác liên môn.
4. **Sốc chuyển tiếp khi lên Toán 12 Vectơ trong không gian $Oxyz$.** Toàn bộ công thức tổng, hiệu, tích vô hướng và ứng dụng cân bằng lực 3D (ví dụ đèn chùm treo bằng 3 sợi dây cáp đối xứng trong đề minh họa THPT 2025) đều dùng đúng tư duy Chương 4 Toán 10. Đưa một ví dụ mở rộng nhẹ về cân bằng 3 lực đồng phẳng ở lớp 10 sẽ tạo bước đệm rất tốt.
5. **Thiếu hướng dẫn dùng bộ nhớ biến `STO A, B, C` trên Casio cho bài toán giải tam giác chuỗi dài.** Nếu không dạy học sinh lưu biến trung gian, các bài Phần III có 3 bước tính liên tiếp (tìm $BC \to$ tìm góc $B \to$ tính $h_A$) rất dễ bị mất trọn điểm chỉ vì sai số $0{,}01$ do làm tròn từng bước.
