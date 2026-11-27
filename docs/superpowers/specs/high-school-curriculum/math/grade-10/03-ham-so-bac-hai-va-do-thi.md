---
topicId: "math-10-ch03-ham-so-bac-hai-va-do-thi"
subject: "math"
grade: 10
chapterNumber: 3
title: "Hàm số, hàm số bậc hai, dấu tam thức bậc hai và phương trình quy về bậc hai"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 2, Chương VI: Hàm số, đồ thị và ứng dụng (Bài 15, Bài 16, Bài 17, Bài 18)"
  ctst: "Toán 10, Tập 1, Chương III: Hàm số bậc hai và đồ thị (Bài 1, Bài 2) và Tập 2, Chương VII: Bất phương trình bậc hai một ẩn (Bài 1, Bài 2, Bài 3)"
  cd: "Toán 10, Tập 1, Chương III: Hàm số và đồ thị (Bài 1, Bài 2, Bài 3, Bài 4, Bài 5)"
examWeight:
  thptNational: "Nền tảng trực tiếp cho 35% đến 40% đề thi THPT (cực trị, đồng biến nghịch biến, tương giao đồ thị, bất phương trình mũ/logarit đặt ẩn phụ, bài toán tối ưu doanh thu và parabol thực tế trong Phần II và Phần III)"
  dgnl: "2 đến 3 câu trực tiếp về mô hình hóa parabol (cổng vòm, cầu treo, tối ưu lợi nhuận) và bất phương trình bậc hai chứa tham số trong HSA, V-ACT, TSA"
  schoolTests: "35% đến 45% đề thi giữa kỳ hoặc cuối kỳ (HK1 với CD, trải cả HK1 và HK2 với CTST, HK2 với KNTT)"
estimatedStudyHours:
  core: 16
  mastery: 26
prerequisites:
  - "math-10-ch01-menh-de-va-tap-hop"
  - "Đồ thị hàm số y = ax^2, công thức nghiệm phương trình bậc hai và định lí Vi-ét (Toán 9)"
unlocks:
  - "math-11-ham-so-luong-giac"
  - "math-11-ham-so-mu-va-logarit"
  - "math-12-khao-sat-ham-so-va-ung-dung-dao-ham"
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
---

# Chương 3: Hàm số, hàm số bậc hai, dấu tam thức bậc hai và phương trình quy về bậc hai

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Hàm số là một quy tắc gán mỗi giá trị đầu vào $x$ thuộc tập xác định $D$ với duy nhất một giá trị đầu ra $y = f(x)$. Hàm số bậc hai $y = ax^2 + bx + c$ ($a \neq 0$) là mô hình phi tuyến đơn giản nhất có đúng một điểm đổi chiều tăng giảm (đỉnh parabol $I\left(-\frac{b}{2a}; -\frac{\Delta}{4a}\right)$). Mọi bài toán về dấu của tam thức bậc hai và bất phương trình bậc hai thực chất chỉ là câu hỏi hình học: phần đồ thị parabol nằm phía trên trục hoành ($f(x) > 0$) hay phía dưới trục hoành ($f(x) < 0$).

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5): hãy tưởng tượng một chiếc máy bán hàng tự động, nhấn một nút $x$ chỉ có thể rơi ra đúng một món $y$ (một $x$ không thể cho hai $y$ khác nhau, dù hai nút $x_1, x_2$ có thể cùng rơi ra một loại nước giống nhau). Đồ thị hàm bậc hai giống như quỹ đạo ném quả bóng rổ lên cao rồi rơi xuống (khi $a < 0$) hoặc hình đáy chiếc bát (khi $a > 0$). Chỗ parabol chìm xuống dưới mặt đất (trục $Ox$) mang dấu âm, chỗ nhô lên khỏi mặt đất mang dấu dương. Nhìn thấy cái bát đó trong đầu, học sinh sẽ hiểu ngay quy tắc "trong trái, ngoài cùng" mà không cần học vẹt.

### Điểm chạm thực tế (Real-world hook)

Parabol xuất hiện trong ba nhóm bài toán thực tế lớn của đề thi THPT 2025:
1. **Kiến trúc và kỹ thuật:** dây cáp chính của cầu treo (cầu Mỹ Thuận, cầu Cổng Vàng), cổng chào hình parabol, vòm cầu và quỹ đạo vòi phun nước.
2. **Vật lí chuyển động:** chuyển động ném xiên và ném ngang có phương trình độ cao theo thời gian $h(t) = -\frac{1}{2}gt^2 + v_{0y}t + h_0$ là một hàm bậc hai.
3. **Kinh tế học vi mô:** bài toán định giá bán để tối đa hóa doanh thu hoặc lợi nhuận. Khi giảm giá bán mỗi sản phẩm $x$ nghìn đồng, lượng khách tăng thêm $kx$ người, làm doanh thu $R(x) = (p_0 - x)(q_0 + kx)$ trở thành hàm bậc hai có $a < 0$ đạt cực đại duy nhất tại đỉnh parabol.

### Mục tiêu học sinh cần đạt

- Tìm được tập xác định $D$ của hàm số chứa mẫu thức, căn bậc chẵn và hàm số cho bởi nhiều công thức (hàm từng khúc).
- Xác định khoảng đồng biến, nghịch biến của hàm số từ đồ thị, bảng biến thiên và bằng định nghĩa.
- Lập được bảng biến thiên, vẽ đồ thị parabol $y = ax^2 + bx + c$, xác định đúng tọa độ đỉnh, trục đối xứng, tập giá trị và điểm cắt hai trục tọa độ.
- Lập được phương trình hàm số bậc hai từ điều kiện hình học hoặc mô hình thực tế (gắn hệ trục $Oxy$ hợp lý vào cổng vòm, dây cáp, quỹ đạo ném).
- Vận dụng định lí về dấu tam thức bậc hai để xét dấu, giải bất phương trình bậc hai một ẩn và biện luận điều kiện $f(x) > 0, \ge 0, < 0, \le 0$ trên $\mathbb{R}$ hoặc trên một đoạn $[p; q]$.
- Giải thành thạo hai dạng phương trình quy về phương trình bậc hai: $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$ và $\sqrt{ax^2 + bx + c} = dx + e$ theo quy trình bình phương suy ra rồi thử lại nghiệm (hoặc đặt điều kiện tương đương chặt chẽ).

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Thời điểm giảng dạy trong năm học | Dạy trọn cụm ở **Học kỳ 2** (Tập 2, Chương VI, gồm 4 bài liên tiếp). | **Tách đôi qua hai học kỳ**: Hàm số bậc hai ở HK1 (Tập 1, Chương III), Dấu tam thức bậc hai và PT quy về bậc hai ở HK2 (Tập 2, Chương VII). | Dạy trọn cụm ngay **Học kỳ 1** (Tập 1, Chương III, gồm 5 bài liên tiếp). |
| Tiếp cận dấu tam thức bậc hai | Rút ra định lí dấu tam thức trực tiếp từ hình ảnh đồ thị parabol nằm trên hoặc dưới trục $Ox$. | Dẫn dắt bằng bảng giá trị và quan sát vị trí parabol tương ứng 3 trường hợp của $\Delta$. | Trình bày định lí dấu gắn với bảng xét dấu chuẩn và tách riêng Bài 4 Giải bất phương trình bậc hai một ẩn. |
| Cách trình bày phương trình chứa căn | Dạy quy trình 3 bước: bình phương hai vế tạo phương trình hệ quả $\Rightarrow$ giải phương trình bậc hai $\Rightarrow$ thử lại nghiệm vào phương trình gốc. | Dạy tương tự theo hướng phương trình hệ quả rồi thử lại để tránh học sinh rối vì điều kiện căn bậc hai dài dòng. | Nêu cả phép thử lại lẫn điều kiện không âm $dx + e \ge 0$ giúp học sinh giải bài có tham số $m$. |
| Điểm cắt giảm so với CT 2006 | Bỏ xét tính chẵn lẻ tổng quát ở chương này (chuyển sang Hàm số lượng giác lớp 11), bỏ bảng xét dấu nhị thức và tích thương bậc cao phức tạp. | Tương tự KNTT; tập trung sâu vào ứng dụng mô hình hóa parabol thực tiễn. | Tương tự KNTT; giảm tải các bất phương trình chứa dấu trị tuyệt đối và căn thức phức tạp. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Đại cương về hàm số (tập xác định, tập giá trị, tính đơn điệu)

1. **Dạng 1.1: Nhận diện hàm số qua bảng giá trị, biểu đồ và đồ thị**
   - Mức độ: NB.
   - Dấu hiệu nhận biết: Cho bảng cặp $(x, y)$ hoặc đường cong trên $Oxy$, hỏi đường cong nào là đồ thị của một hàm số $y = f(x)$.
   - Kỹ năng cốt lõi: Phép thử đường thẳng đứng (mọi đường thẳng song song trục $Oy$ cắt đồ thị tại tối đa 1 điểm).

2. **Dạng 1.2: Tìm tập xác định của hàm số (kể cả hàm cho bởi nhiều công thức và chứa tham số)**
   - Mức độ: NB đến VD.
   - Dấu hiệu nhận biết: Biểu thức có mẫu số, căn bậc chẵn $\sqrt{A(x)}$, hoặc câu hỏi "Tìm $m$ để hàm số xác định trên khoảng $(a; b)$ hoặc trên $\mathbb{R}$".
   - Kỹ năng cốt lõi: Đặt điều kiện $B(x) \neq 0$, $A(x) \ge 0$, giao tập điều kiện; với bài tham số, chuyển về điều kiện tam thức bậc hai không âm trên khoảng đã cho.

3. **Dạng 1.3: Xét tính đồng biến, nghịch biến và đọc tập giá trị từ đồ thị**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho đồ thị hoặc bảng biến thiên, hỏi hàm số đồng biến trên khoảng nào, hoặc hỏi tập giá trị $T$ trên đoạn $[a; b]$.
   - Kỹ năng cốt lõi: Đọc khoảng đồng biến theo trục $Ox$ (từ trái sang phải đồ thị đi lên), đọc tập giá trị theo trục $Oy$ (từ điểm thấp nhất đến điểm cao nhất).

### Dạng 2: Hàm số bậc hai và đồ thị parabol

1. **Dạng 2.1: Xác định đỉnh, trục đối xứng, khoảng đơn điệu và vẽ parabol**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho $y = ax^2 + bx + c$, tìm tọa độ đỉnh $I$, trục đối xứng $x = -\frac{b}{2a}$, GTLN/GTNN trên $\mathbb{R}$ hoặc trên đoạn $[p; q]$.

2. **Dạng 2.2: Xác định hệ số $a, b, c$ của parabol từ giả thiết hình học hoặc đồ thị**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho đồ thị parabol cắt $Oy$, có đỉnh $I$, qua 3 điểm, hoặc yêu cầu xét dấu các hệ số $a, b, c, \Delta, a + b + c$ từ hình vẽ.
   - Kỹ năng cốt lõi: $a$ theo chiều bề lõm, $c = y(0)$ là tung độ giao với $Oy$, dấu $b$ suy từ hoành độ đỉnh $-\frac{b}{2a}$ (cùng phía hay khác phía $Oy$).

3. **Dạng 2.3: Tương giao giữa parabol và đường thẳng, bài toán tham số và Vi-ét**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Tìm $m$ để đường thẳng $d: y = kx + m$ cắt $(P)$ tại hai điểm phân biệt thỏa mãn $x_1^2 + x_2^2 = S$, $AB = L$, tam giác $OAB$ vuông, hoặc cắt $(P)$ tại hai điểm có hoành độ dương.
   - Kỹ năng cốt lõi: Lập phương trình hoành độ giao điểm, đặt $\Delta > 0$ rồi dùng hệ thức Vi-ét.

4. **Dạng 2.4: Mô hình hóa bài toán thực tế bằng hàm số bậc hai**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Cổng vòm parabol (hỏi chiều cao, bề rộng, xe tải cao $h$ rộng $w$ có đi lọt không), dây cáp cầu treo, quỹ đạo bóng/tên lửa nước, bài toán tối ưu giá vé hoặc giá bán.
   - Kỹ năng cốt lõi: Chọn hệ trục tọa độ $Oxy$ tối ưu (ưu tiên đặt đỉnh parabol trên trục $Oy$ hoặc trùng gốc $O$ để triệt tiêu hệ số $b$, đưa về $y = ax^2 + c$ hoặc $y = ax^2$).

### Dạng 3: Dấu của tam thức bậc hai và bất phương trình bậc hai một ẩn

1. **Dạng 3.1: Xét dấu tam thức bậc hai và giải bất phương trình bậc hai không chứa tham số**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Giải $ax^2 + bx + c > 0$ ($\ge, <, \le$), giải hệ bất phương trình bậc hai, hoặc tìm miền xác định của $\sqrt{ax^2 + bx + c}$.

2. **Dạng 3.2: Tìm tham số $m$ để tam thức bậc hai luôn giữ một dấu trên $\mathbb{R}$**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Yêu cầu $f(x) = a(m)x^2 + b(m)x + c(m) > 0$ (hoặc $\ge 0, < 0, \le 0$) đúng với mọi $x \in \mathbb{R}$, hoặc bất phương trình vô nghiệm.
   - Kỹ năng cốt lõi: Xét riêng trường hợp $a(m) = 0$ trước khi áp dụng bộ điều kiện $\begin{cases} a > 0 \\ \Delta < 0 \end{cases}$ (hoặc $\Delta \le 0$ khi có dấu bằng).

3. **Dạng 3.3: Bất phương trình bậc hai chứa tham số đúng trên một đoạn/khoảng $[p; q]$**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Tìm $m$ để $f(x) > 0$ nghiệm đúng với mọi $x \in [p; q]$ hoặc có nghiệm thuộc $[p; q]$.
   - Kỹ năng cốt lõi: Dùng GTLN/GTNN của parabol trên $[p; q]$ theo vị trí trục đối xứng so với $[p; q]$, hoặc cô lập tham số $m$ về một vế.

### Dạng 4: Phương trình quy về phương trình bậc hai

1. **Dạng 4.1: Phương trình $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Hai vế đều là căn bậc hai của đa thức bậc không quá hai.
   - Kỹ năng cốt lõi: Bình phương hai vế ra phương trình bậc hai rồi thử lại nghiệm vào biểu thức dưới dấu căn (đảm bảo cả hai vế không âm).

2. **Dạng 4.2: Phương trình $\sqrt{ax^2 + bx + c} = dx + e$**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Một vế là căn bậc hai, vế kia là biểu thức bậc nhất (không chứa hoặc có chứa tham số $m$).
   - Kỹ năng cốt lõi: Khi không có tham số, bình phương suy ra rồi thử lại nghiệm. Khi có tham số $m$, bắt buộc dùng phép biến đổi tương đương $\begin{cases} dx + e \ge 0 \\ ax^2 + bx + c = (dx + e)^2 \end{cases}$ để không bị lẫn nghiệm ngoại lai.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC)

Tìm tất cả các giá trị thực của tham số $m$ để bất phương trình $(m - 1)x^2 - 2(m - 1)x + m + 3 > 0$ nghiệm đúng với mọi $x \in [0; 3]$.

### Cách 1: Giải chuẩn tự luận (Biện luận theo dấu hệ số $a = m - 1$ và bảng biến thiên trên đoạn $[0; 3]$)

Đặt $f(x) = (m - 1)x^2 - 2(m - 1)x + m + 3$. Yêu cầu bài toán tương đương với $\min_{x \in [0; 3]} f(x) > 0$.

- **Trường hợp 1:** $m - 1 = 0 \Leftrightarrow m = 1$.
  Khi đó $f(x) = 4 > 0$ đúng với mọi $x \in [0; 3]$. Nhận $m = 1$.

- **Trường hợp 2:** $m - 1 > 0 \Leftrightarrow m > 1$.
  Đồ thị $y = f(x)$ là parabol bề lõm quay lên, có hoành độ đỉnh $x_I = \frac{2(m - 1)}{2(m - 1)} = 1 \in [0; 3]$.
  Do đó $\min_{x \in [0; 3]} f(x) = f(1) = (m - 1) - 2(m - 1) + m + 3 = 4 > 0$, luôn đúng với mọi $m > 1$. Nhận $m > 1$.

- **Trường hợp 3:** $m - 1 < 0 \Leftrightarrow m < 1$.
  Đồ thị $y = f(x)$ là parabol bề lõm quay xuống, có trục đối xứng $x = 1 \in [0; 3]$.
  Trên đoạn $[0; 3]$, giá trị nhỏ nhất của parabol quay xuống đạt tại đầu mút xa trục đối xứng $x = 1$ hơn. Vì $|3 - 1| = 2 > |0 - 1| = 1$, ta có:
  $$\min_{x \in [0; 3]} f(x) = f(3) = 9(m - 1) - 6(m - 1) + m + 3 = 4m.$$
  Điều kiện bài toán tương đương $4m > 0 \Leftrightarrow m > 0$. Kết hợp $m < 1$ ta được $0 < m < 1$.

Hợp kết quả cả ba trường hợp, ta thu được $m > 0$.

- **Khi nào dùng:** Khi hệ số $a$ phụ thuộc tham số và trục đối xứng $x_I$ cố định (hoặc dễ so sánh với đoạn $[p; q]$), hoặc khi trình bày tự luận cần lập luận chặt chẽ.
- **Ưu điểm:** Áp dụng được cả khi tham số $m$ xuất hiện bậc hai trong các hệ số (không cô lập được $m$).
- **Giới hạn dễ sai:** Học sinh thường nhầm với bài toán "nghiệm đúng với mọi $x \in \mathbb{R}$" nên đặt ngay $\begin{cases} m - 1 > 0 \\ \Delta' < 0 \end{cases}$ ra kết quả sai $m \ge 1$, bỏ sót toàn bộ khoảng $(0; 1)$.

### Cách 2: Kỹ thuật nhanh cô lập tham số $m$

Nhóm tất cả số hạng chứa $m$ sang một vế:
$$m(x^2 - 2x + 1) - x^2 + 2x + 3 > 0 \Leftrightarrow m(x - 1)^2 > (x - 1)^2 - 4.$$

- Với $x = 1 \in [0; 3]$: bất đẳng thức trở thành $0 > -4$, luôn đúng với mọi $m \in \mathbb{R}$.
- Với $x \in [0; 3] \setminus \{1\}$: vì $(x - 1)^2 > 0$, chia cả hai vế không đổi chiều ta được:
  $$m > 1 - \frac{4}{(x - 1)^2}.$$

Đặt $g(x) = 1 - \frac{4}{(x - 1)^2}$. Trên $[0; 3] \setminus \{1\}$, ta có $x - 1 \in [-1; 2] \setminus \{0\}$, suy ra $0 < (x - 1)^2 \le 4$.
Biểu thức $g(x)$ đạt giá trị lớn nhất khi $(x - 1)^2$ đạt lớn nhất là $4$ (tại $x = 3$), khi đó:
$$\max_{x \in [0; 3]\setminus\{1\}} g(x) = 1 - \frac{4}{4} = 0.$$
Để $m > g(x)$ với mọi $x \in [0; 3] \setminus \{1\}$, điều kiện cần và đủ là $m > 0$.

- **Khi nào dùng:** Khi tham số $m$ chỉ xuất hiện bậc nhất trong bất phương trình.
- **Ưu điểm:** Triệt tiêu hoàn toàn việc phải chia 3 trường hợp $a = 0, a > 0, a < 0$; giải xong trong 4 dòng tính toán.
- **Giới hạn dễ sai:** Quên xét riêng điểm làm triệt tiêu hệ số của $m$ (ở đây là $x = 1$), hoặc chia cho một biểu thức đổi dấu trên $[0; 3]$ mà quên tách hai khoảng dương và âm.

### Cách 3: Kiểm chứng nhanh bằng Casio fx-580VN X (Chế độ Table Menu 8)

Để đối chiếu giữa đáp án đúng $m > 0$ và đáp án bẫy $m \ge 1$ hoặc $m \ge 0$:
1. Vào `MENU 8` (Table), nhập $f(x)$ với $m = 0{,}5$: `f(x) = -0.5X^2 + X + 3.5`, thiết lập `Start = 0`, `End = 3`, `Step = 0.5`. Bảng trả về giá trị nhỏ nhất là $2 > 0$, chứng minh ngay đáp án bẫy $m \ge 1$ là Sai.
2. Đổi sang $m = 0$: `f(x) = -X^2 + 2X + 3`, tại $x = 3$ bảng trả về $f(3) = 0$ (không thỏa mãn $> 0$), loại ngay dấu bằng tại $m = 0$.
3. Đổi sang $m = -0{,}1$: tại $x = 3$ bảng trả về $f(3) = -0{,}4 < 0$, xác nhận $m$ không thể âm.

- **Khi nào dùng:** Kiểm tra cuối giờ cho các câu hỏi Phần I (4 phương án trắc nghiệm) và câu Phần II Đúng/Sai chứa tham số.
- **Ưu điểm:** Phát hiện tức thì bẫy dấu bằng và bẫy sót trường hợp $a < 0$ trong 30 giây.
- **Giới hạn dễ sai:** Nếu bước nhảy `Step` quá thưa, có thể bỏ lọt điểm đỉnh rơi vào giữa hai bước nhảy khi trục đối xứng không nguyên (ví dụ $x_I = 1{,}25$).

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy gộp hai khoảng đồng biến thành phép hợp $\cup$.** Hàm số $y = \frac{1}{x}$ hoặc một hàm từng khúc nghịch biến trên $(-\infty; 0)$ và $(0; +\infty)$, nhưng phát biểu "Hàm số nghịch biến trên $(-\infty; 0) \cup (0; +\infty)$" là **Sai**. Phải nói "nghịch biến trên từng khoảng $(-\infty; 0)$ và $(0; +\infty)$".
2. **Bẫy quên kiểm tra hệ số $a = 0$ khi biện luận dấu tam thức bậc hai.** Trong câu "Với $m = 1$, bất phương trình $(m - 1)x^2 - 2(m - 1)x + m + 3 > 0$ vô nghiệm", học sinh áp công thức $a > 0, \Delta < 0$ mà không thay trực tiếp $m = 1$ vào $f(x) = 4 > 0$.
3. **Bẫy phân biệt "$\Delta < 0$" với "$\Delta \le 0$" khi bất phương trình có dấu bằng ($\ge, \le$).** Với $f(x) \ge 0, \forall x \in \mathbb{R}$, điều kiện là $a > 0$ và $\Delta \le 0$ (chấp nhận nghiệm kép vì tại đó $f(x) = 0$ vẫn thỏa mãn $\ge 0$). Với $f(x) > 0, \forall x \in \mathbb{R}$ thì bắt buộc $\Delta < 0$ chặt.
4. **Bẫy đặt nhầm dấu của $b$ khi đọc đồ thị parabol.** Học sinh hay nghĩ "đỉnh nằm bên phải $Oy$ thì $b > 0$". Thực tế hoành độ đỉnh là $x_I = -\frac{b}{2a}$: đỉnh bên phải $Oy$ nghĩa là $a$ và $b$ **trái dấu** ($ab < 0$), đỉnh bên trái $Oy$ nghĩa là $a$ và $b$ **cùng dấu** ($ab > 0$).

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy quên thử lại nghiệm ngoại lai của phương trình $\sqrt{ax^2 + bx + c} = dx + e$.** Bình phương hai vế thu được 2 nghiệm, cộng tổng hai nghiệm (hoặc đếm số nghiệm) mà quên loại nghiệm làm cho vế phải $dx + e < 0$.
2. **Bẫy chọn sai gốc tọa độ và sai khoảng cách trong bài toán cổng vòm parabol.** Ví dụ cổng parabol rộng $8\text{ m}$, cao $6\text{ m}$; xe tải rộng $4\text{ m}$ đi chính giữa cổng thì hai mép xe ở hoành độ $x = \pm 2$, không phải $x = 4$. Nhiều học sinh thay $x = 4$ vào phương trình parabol dẫn đến chiều cao bằng $0$.
3. **Bẫy nhầm câu hỏi trong bài toán tối ưu doanh thu.** Đề hỏi "phải định giá bán là bao nhiêu nghìn đồng để doanh thu lớn nhất" nhưng học sinh điền giá trị ẩn $x$ (mức giảm giá) thay vì giá bán mới $p_0 - x$, hoặc điền giá trị doanh thu cực đại thay vì giá bán.
4. **Bẫy quên điều kiện nguyên của $x$ trong bài toán đếm nghiệm nguyên của bất phương trình bậc hai.** Ví dụ nghiệm của bất phương trình là $x \in (-1{,}2; 3{,}8)$ thì số nghiệm nguyên là $\{-1; 0; 1; 2; 3\}$ gồm 5 số, học sinh hay làm tròn lệch đầu âm thành $0$.

---

## 5. Mẫu trình bày nội dung tối ưu

Nội dung Chương 3 có dung lượng lớn nhất HK1/HK2 Toán 10, nên được trình bày theo 4 khuôn mẫu trực quan sau:

1. **Song hành 3 biểu diễn của một hàm số bậc hai (Triple View).** Luôn đặt cạnh nhau 3 mảnh ghép cho cùng một hàm $y = ax^2 + bx + c$: (i) Công thức đại số dạng chính tắc $a(x - h)^2 + k$, (ii) Bảng biến thiên có mũi tên tăng giảm và tọa độ đỉnh $I$, (iii) Đồ thị parabol đánh dấu giao điểm $Ox, Oy$ và trục đối xứng nét đứt.
2. **Phòng thí nghiệm kéo tham số $(a, b, c)$ trực tiếp trên đồ thị parabol.** Trước khi học thuộc định lí dấu tam thức bậc hai, cho học sinh tự kéo hệ số $c$ dịch chuyển parabol lên xuống so với trục hoành để tự thấy 3 tình huống $\Delta > 0$ (cắt 2 điểm, lộ phần trái dấu ở giữa), $\Delta = 0$ (chạm 1 điểm), $\Delta < 0$ (lơ lửng hoàn toàn trên hoặc dưới $Ox$).
3. **Sơ đồ quyết định 2 nhánh cho bài toán cổng vòm và tối ưu doanh thu (`BackwardTree`).**
   - Nhánh mô hình hình học: Chọn trục $Oy$ là trục đối xứng $\Rightarrow$ Viết $y = ax^2 + c$ $\Rightarrow$ Thay tọa độ chân cổng tìm $a$ $\Rightarrow$ Thay hoành độ mép vật thể để kiểm tra chiều cao.
   - Nhánh tối ưu kinh tế: Đặt ẩn $x$ là số lần tăng/giảm giá $\Rightarrow$ Lập hai thừa số `(Giá mới)` và `(Sản lượng mới)` $\Rightarrow$ Tìm hoành độ đỉnh $x_I$ $\Rightarrow$ Kiểm tra câu hỏi đang hỏi $x$, hỏi giá mới hay hỏi doanh thu lớn nhất.
4. **Cột kiểm tra nghiệm ngoại lai bắt buộc.** Ở Dạng 4 phương trình chứa căn, mọi ví dụ giải mẫu đều có một bảng 2 dòng ở cuối: giá trị vế trái, giá trị vế phải và trạng thái "Nhận / Loại (ngoại lai)".

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `math-2d` (`packages/domain/src/stem-blocks.ts`): đã vẽ được đồ thị hàm số bậc hai $y = ax^2 + bx + c$ và đường thẳng tương giao $y = kx + m$ trên miền `xDomain`, `yDomain`.
- `ComarkMarkdownRenderer`: bảng GFM, hộp cảnh báo (`warning`, `caution`, `tip`) và đọc thời gian ước tính.
- `StemMarkdownRenderer`: hỗ trợ `\sqrt{...}`, `\frac{...}{...}`, `\begin{cases}`, `\Delta`, `\pm`, `\le`, `\ge`, `\infty`.

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Khối mới: Bảng biến thiên và bảng xét dấu (`variation-table` fence)

Đây là khối thiếu hụt nghiêm trọng nhất cho toàn bộ Giải tích THPT (lớp 10, 11, 12). Bảng GFM không vẽ được mũi tên chéo đi lên / đi xuống, đường kẻ thẳng đứng biểu diễn điểm không xác định (`||`), các ô dấu `+`, `-`, `0` căn đúng theo trục $x$, và giá trị tại cực trị ở đỉnh mũi tên.

Ví dụ cú pháp fence đề xuất:

````markdown
```variation-table
{
  "variable": "x",
  "points": ["-\\infty", "-1", "1", "3", "+\\infty"],
  "rows": [
    {
      "kind": "sign",
      "label": "f(x) = -x^2 + 2x + 3",
      "values": ["-", "0", "+", "0", "-"]
    },
    {
      "kind": "variation",
      "label": "y",
      "nodes": [
        { "at": 0, "y": "low", "latex": "-\\infty" },
        { "at": 2, "y": "high", "latex": "4" },
        { "at": 4, "y": "low", "latex": "-\\infty" }
      ],
      "highlightDomain": [1.5, 3]
    }
  ]
}
```
````

#### 2. Nâng cấp `math-2d` cho hàm bậc hai, hàm từng khúc và mô hình cổng vòm

`math-2d` hiện thiếu:
- Đánh dấu điểm đặc biệt (đỉnh $I$, giao trục, điểm rỗng/đặc của hàm từng khúc).
- Đường thẳng đứng nét đứt cho trục đối xứng $x = -\frac{b}{2a}$ và hai mép đoạn $[p; q]$.
- Tô bóng phần đồ thị thỏa mãn $f(x) > 0$ hoặc hình chữ nhật minh họa xe tải đi qua cổng parabol.

Ví dụ mở rộng payload `math-2d`:

````markdown
```math-2d
{
  "xDomain": [-5, 5],
  "yDomain": [-1, 7],
  "functions": [
    { "id": "arch", "expression": "-3/8 * x^2 + 6", "domain": [-4, 4], "labelLatex": "y = -\\frac{3}{8}x^2 + 6" }
  ],
  "verticalGuides": [
    { "x": 0, "style": "dashed", "labelLatex": "x = 0" }
  ],
  "points": [
    { "coords": [0, 6], "labelLatex": "I(0;6)", "style": "solid" },
    { "coords": [-2, 4.5], "labelLatex": "M(-2;4.5)", "style": "solid" },
    { "coords": [2, 4.5], "labelLatex": "N(2;4.5)", "style": "solid" }
  ],
  "rectangles": [
    { "xMin": -2, "xMax": 2, "yMin": 0, "yMax": 4.2, "label": "Xe tải (rộng 4m, cao 4.2m)" }
  ],
  "vectors": []
}
```
````

#### 3. Nâng cấp `InteractiveLabBlock`: `FunctionParameterLab` thay cho giới hạn tuyến tính của `ParameterSandboxManipulative`

`ParameterSandboxManipulative` trong `packages/domain/src/interactive-lab.ts` chỉ tính duy nhất một tham số với phép nhân `value * multiplier`. Cần một lab đa thanh trượt $(a, b, c)$ hoặc $(m)$ cập nhật trực tiếp đồ thị parabol $y = (m - 1)x^2 - 2(m - 1)x + m + 3$ trên đoạn tô sáng $[0; 3]$ và hiển thị ngay $\Delta'$, đỉnh $I$ và $\min_{[0; 3]} f(x)$ theo thời gian thực.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần III về mô hình cổng vòm parabol, dây cáp cầu treo, quỹ đạo bóng ném hoặc tối ưu lợi nhuận bán hàng; tích hợp dấu tam thức bậc hai trong bài toán đơn điệu hàm bậc ba lớp 12 ($y' \ge 0, \forall x \in \mathbb{R}$). | TH đến VDC | Là công cụ bắt buộc của Chương I Giải tích 12 (xét dấu đạo hàm $y' = 3ax^2 + 2bx + c$) và bài toán đặt ẩn phụ $t = 2^x, t = \log_2 x$. |
| ĐGNL ĐHQG Hà Nội (HSA) | Xác định hệ số $a, b, c$ từ đồ thị parabol; tìm tham số $m$ cho bất phương trình bậc hai; giải bài toán tối ưu doanh thu/lợi nhuận. | TH đến VD | Gắn trực tiếp với kỹ năng đọc đồ thị và tính nhanh đỉnh parabol. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán thực tiễn hàm bậc hai (quỹ đạo ném vật, diện tích tối đa rào vườn) và giải phương trình chứa căn quy về bậc hai. | NB đến VD | Kết hợp kiến thức Vật lí 10 về chuyển động ném ngang, ném xiên. |
| ĐGTD ĐHBK Hà Nội (TSA) | Câu hỏi kéo thả, điền số về hàm số từng khúc (piecewise), số nghiệm nguyên của bất phương trình chứa tham số và mô hình hóa kiến trúc parabol. | VD đến VDC | Nối thẳng sang hàm số liên tục lớp 11 và tích phân tính diện tích cổng vòm parabol lớp 12. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Cổng vòm và cầu treo parabol):** Giữ hình học parabol úp ngược hoặc ngửa lên, xoay 4 yêu cầu: (i) tính chiều cao cổng tại khoảng cách $d$ từ tâm, (ii) tìm chiều cao tối đa của xe tải rộng $w$, (iii) tính tổng độ dài $k$ thanh cáp treo thẳng đứng cách đều nhau (chuỗi cộng bậc hai), (iv) tính khoảng cách tiếp đất của vật ném xiên.
2. **Template B (Tối ưu giá bán và lợi nhuận):** Xoay 3 ngữ cảnh (vé xem phim, phòng khách sạn, nông sản), đổi giữa mục tiêu tối đa hóa **doanh thu** $R(x) = p(x)\cdot q(x)$ và tối đa hóa **lợi nhuận** $L(x) = (p(x) - c_0)\cdot q(x)$ (bẫy quên trừ giá vốn $c_0$).
3. **Template C (Bất phương trình chứa tham số trên miền con vs trên $\mathbb{R}$):** Sinh song song hai đề chỉ khác đúng miền xét ("với mọi $x \in \mathbb{R}$" vs "với mọi $x \in [0; 3]$") cho cùng một tam thức để luyện phản xạ không áp nhầm công thức $\Delta < 0$.

---

## 8. Những điểm có thể đang bỏ sót

1. **Lệch thứ tự học kỳ rất lớn giữa 3 bộ SGK.** Cánh diều học trọn Chương 3 ngay HK1, KNTT học trọn ở HK2, còn CTST chẻ làm hai nửa qua hai học kỳ. Nếu lộ trình Ahademy xếp cứng Chương 3 vào một học kỳ duy nhất mà không cho học sinh chọn bộ SGK (KNTT / CTST / CD) khi thiết lập hồ sơ, lộ trình ôn thi giữa kỳ và cuối kỳ của 2 trong 3 nhóm học sinh sẽ bị lệch pha.
2. **Khó khăn khi nối cầu giữa phương pháp thử lại nghiệm (lớp 10) và điều kiện tương đương (ôn thi THPT có tham số).** Ba bộ sách GDPT 2018 khuyến khích học sinh bình phương suy ra rồi thử lại khi giải $\sqrt{f(x)} = g(x)$ không tham số. Nhưng khi sang bài toán chứa tham số $m$ (ví dụ tìm $m$ để phương trình có hai nghiệm phân biệt), phương pháp thử lại vô tác dụng và bắt buộc phải quay về hệ tương đương $g(x) \ge 0$ kết hợp đồ thị hoặc Vi-ét. Bài học trên Ahademy cần chỉ rõ ranh giới này.
3. **Thiếu liên kết dọc từ parabol lớp 10 lên tích phân cổng vòm lớp 12 và đạo hàm bậc ba lớp 12.** Nhiều học sinh lớp 12 quên sạch cách chọn hệ trục $Oxy$ lập phương trình cổng parabol khi tính diện tích mặt cắt bằng tích phân. Gắn tag tái sử dụng giữa Chương 3 Toán 10 và Chương Ứng dụng tích phân Toán 12 giúp hệ thống gợi ý ôn tập ngược đúng lỗ hổng.
4. **Hàm từng khúc (piecewise function) bị giảng sơ sài nhưng hay xuất hiện ở bài toán bậc thang tiền điện, cước taxi.** GDPT 2018 đưa rất nhiều ví dụ thực tế tính tiền điện sinh hoạt, cước gọi điện thoại hoặc phí gửi xe theo bậc thang (hàm từng khúc bậc nhất). Học sinh thường lúng túng khi tính $f(x_0)$ do thay vào nhầm nhánh, hoặc không biết biểu diễn điểm đầu mút rỗng/đặc trên đồ thị.
5. **Lỗi hiển thị bảng biến thiên trên màn hình nhỏ.** Bảng biến thiên rộng 5 đến 7 cột có mũi tên chéo và công thức phân số $-\frac{\Delta}{4a}$ sẽ bị co chữ quá nhỏ nếu chỉ thu nhỏ SVG theo chiều ngang. Cần thiết kế khối `variation-table` có cơ chế cuộn ngang mượt kèm ghim cột đầu tiên (`x`, `f(x)`, `y`).
