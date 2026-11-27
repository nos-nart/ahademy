---
topicId: "math-11-ch01-trigonometric-functions-equations"
subject: "math"
grade: 11
chapterNumber: 1
title: "Hàm số lượng giác và phương trình lượng giác"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương I (Bài 1: Giá trị lượng giác của góc lượng giác; Bài 2: Công thức lượng giác; Bài 3: Hàm số lượng giác; Bài 4: Phương trình lượng giác cơ bản)"
  ctst: "Tập 1, Chương I (Bài 1: Góc lượng giác; Bài 2: Giá trị lượng giác của một góc lượng giác; Bài 3: Các công thức lượng giác; Bài 4: Hàm số lượng giác và đồ thị; Bài 5: Phương trình lượng giác cơ bản)"
  cd: "Tập 1, Chương I (Bài 1: Góc lượng giác. Giá trị lượng giác của góc lượng giác; Bài 2: Các phép biến đổi lượng giác; Bài 3: Hàm số lượng giác và đồ thị; Bài 4: Phương trình lượng giác cơ bản)"
examWeight:
  thpt: "4% đến 6% trực tiếp (1 câu nhiều lựa chọn, thường xuất hiện trong 1 ý thực tế Phần II hoặc Phần III), nền tảng cho 15% đến 20% câu giải tích lớp 12"
  hsa: "8% đến 10%"
  vact: "6% đến 8%"
  tsa: "8% đến 10%"
estimatedStudyHours: 18
prerequisites:
  - "math-10-ch04-triangle-trigonometry"
  - "math-10-ch03-functions-and-quadratics"
unlocks:
  - "math-11-ch04-limits-continuity"
  - "math-11-ch07-derivatives"
  - "math-12-ch04-antiderivatives-integrals"
  - "physics-11-ch01-harmonic-oscillation"
---

# Chương 1. Hàm số lượng giác và phương trình lượng giác

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Lượng giác ở lớp 10 chỉ xét góc hình học tĩnh trong đoạn $[0^\circ; 180^\circ]$ gắn với tam giác. Lượng giác ở lớp 11 mở rộng góc thành một chuyển động quay có hướng (dương ngược chiều kim đồng hồ, âm cùng chiều kim đồng hồ) với số vòng quay bất kỳ trên đường tròn đơn vị tâm $O$, bán kính $R = 1$. Khi điểm $M$ quay đều quanh đường tròn đơn vị, tung độ của $M$ vẽ ra sóng $\sin x$ và hoành độ của $M$ vẽ ra sóng $\cos x$. Toàn bộ chương này là ngôn ngữ toán học để mô tả mọi hiện tượng tuần hoàn trong tự nhiên và kỹ thuật.

### Giải thích đơn giản (ELI5)

Hãy tưởng tượng một cabin trên vòng đu quay khổng lồ quay đều theo chiều ngược kim đồng hồ. Góc lượng giác cho biết cabin đã quay được bao nhiêu độ (kể cả khi quay qua nhiều vòng). Hàm $\sin$ đo độ cao của cabin so với tâm vòng quay tại từng thời điểm, còn hàm $\cos$ đo khoảng lệch trái phải của cabin so với tâm. Giải phương trình $\sin x = m$ chính là trả lời câu hỏi: ở những thời điểm nào cabin đạt đúng độ cao $m$?

### Tình huống thực tế (Real-World Hook)

Một vòng đu quay (Ferris wheel) có bán kính $25\text{ m}$, tâm nằm ở độ cao $28\text{ m}$ so với mặt đất và quay đều hết một vòng trong $12$ phút. Độ cao của một cabin tính theo thời gian $t$ (phút) được mô tả bởi $h(t) = 28 + 25\sin\left(\frac{\pi}{6}t - \frac{\pi}{2}\right)$. Người vận hành cần biết trong một vòng quay đầu tiên, hành khách ở độ cao trên $40,5\text{ m}$ trong bao lâu để kích hoạt cảnh báo gió lớn. Bài toán nối trực tiếp công thức hàm sin, biến đổi góc pha và giải phương trình lượng giác trên đoạn $[0; 12]$.

### Yêu cầu cần đạt theo GDPT 2018

- Đổi thành thạo giữa đơn vị độ và radian, hiểu bản chất $1\text{ rad}$ là góc ở tâm chắn cung có độ dài bằng bán kính, tính được độ dài cung tròn $l = R\alpha$.
- Xác định được vị trí điểm biểu diễn góc lượng giác trên đường tròn lượng giác, hiểu bản chất chu kỳ $k2\pi$ và hệ thức Chasles.
- Vận dụng linh hoạt các nhóm công thức lượng giác: giá trị lượng giác của góc liên quan đặc biệt (đối, bù, phụ, hơn kém $\pi$), công thức cộng, công thức nhân đôi, công thức hạ bậc, công thức biến đổi tích thành tổng và tổng thành tích.
- Nhận biết được tập xác định, tập giá trị, tính chẵn lẻ, tính tuần hoàn (chu kỳ cơ sở), khoảng đồng biến nghịch biến và đồ thị của bốn hàm số $y = \sin x$, $y = \cos x$, $y = \tan x$, $y = \cot x$.
- Giải được bốn phương trình lượng giác cơ bản ($\sin x = m$, $\cos x = m$, $\tan x = m$, $\cot x = m$) và các phương trình quy về cơ bản (phân tích nhân tử, đặt ẩn phụ bậc hai, dùng công thức biến đổi), đặc biệt thành thạo lọc nghiệm trên một đoạn $[a; b]$ cho trước.
- Mô hình hóa và giải quyết bài toán thực tiễn có tính tuần hoàn (dao động điều hòa, mực nước thủy triều, số giờ nắng trong năm, dòng điện xoay chiều).

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

So với chương trình 2006, GDPT 2018 đẩy toàn bộ phần "Góc lượng giác và công thức lượng giác" từ cuối lớp 10 lên đầu lớp 11 để học liền mạch với "Hàm số lượng giác và phương trình lượng giác". Đồng thời, chương trình bỏ yêu cầu giải nặng nề các lớp phương trình lượng giác nhân tạo (như phương trình bậc nhất theo $\sin x$ và $\cos x$ dạng $a\sin x + b\cos x = c$, phương trình đẳng cấp bậc hai dạng tổng quát, phương trình đối xứng phản đối xứng) khỏi khung lý thuyết bắt buộc, thay vào đó tập trung vào bản chất đồ thị sóng và bài toán mô hình hóa thực tiễn.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 4 bài. Gộp góc lượng giác và giá trị lượng giác vào Bài 1. | 5 bài. Tách riêng Bài 1 (Góc lượng giác) và Bài 2 (Giá trị lượng giác). | 4 bài. Gộp giống KNTT, đổi tên Bài 2 thành "Các phép biến đổi lượng giác". |
| Ký hiệu góc lượng giác | Dùng $(Ou, Ov)$ và số đo $\text{sđ}(Ou, Ov) = \alpha + k360^\circ$. | Nhấn mạnh hệ thức Chasles rõ ràng với ký hiệu tia gốc và tia cuối. | Trình bày ngắn gọn, chuyển nhanh sang biểu diễn điểm $M$ trên đường tròn lượng giác. |
| Trọng tâm ứng dụng | Gắn sớm với sóng âm, thủy triều, vòng đu quay và dao động con lắc. | Làm nổi bật đồ thị biến đổi $y = A\sin(\omega x + \varphi) + B$ phục vụ Vật lí 11. | Nhấn mạnh đối xứng chẵn lẻ và biến đổi tịnh tiến đồ thị từ $\sin x$ sang $\cos x$. |
| Cách viết công thức nghiệm | Dùng đồng thời độ và radian tùy theo dữ kiện đầu bài, tách rõ trường hợp đặc biệt $m = 0, \pm 1$. | Nhấn mạnh dùng $\arcsin m, \arccos m, \arctan m, \text{arccot } m$ khi không phải góc đặc biệt. | Đưa ví dụ thực tế ngay sau mỗi phương trình cơ bản để luyện lọc nghiệm theo miền thời gian $t$. |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Góc lượng giác, đơn vị radian và cung tròn

1. **Dạng 1.1. Đổi đơn vị độ sang radian và ngược lại, tính độ dài cung tròn.** Mức độ: `NB`. Dấu hiệu nhận biết: đề cho góc $\alpha^\circ$ hoặc $\alpha\text{ rad}$, bán kính $R$, yêu cầu tính độ dài cung $l = R\alpha$ hoặc góc quay kim đồng hồ.
2. **Dạng 1.2. Xác định điểm biểu diễn họ góc $\alpha + \frac{k2\pi}{n}$ trên đường tròn lượng giác.** Mức độ: `TH`. Dấu hiệu nhận biết: đề hỏi số điểm biểu diễn phân biệt, đa giác tạo thành hoặc góc phần tư chứa điểm cuối $M$.

### Dạng 2. Giá trị lượng giác và rút gọn biểu thức

1. **Dạng 2.1. Tính các giá trị lượng giác còn lại khi biết một giá trị và góc phần tư.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: cho $\sin\alpha = a$ với $\frac{\pi}{2} < \alpha < \pi$, tính $\cos\alpha, \tan\alpha, \sin 2\alpha, \cos(\alpha + \frac{\pi}{3})$.
2. **Dạng 2.2. Rút gọn và tính giá trị biểu thức bằng công thức góc liên quan đặc biệt, cộng, nhân đôi, hạ bậc, tích thành tổng.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: biểu thức chứa các góc lẻ như $15^\circ, 75^\circ, \frac{\pi}{8}, \frac{\pi}{12}$, tổng chuỗi $\cos x + \cos 3x + \dots + \cos(2n-1)x$, hoặc tích $\cos\frac{\pi}{7}\cos\frac{2\pi}{7}\cos\frac{3\pi}{7}$ (nhân thêm $2\sin\frac{\pi}{7}$).
3. **Dạng 2.3. Chứng minh đẳng thức lượng giác trong tam giác hoặc biểu thức không phụ thuộc biến $x$.** Mức độ: `VD`. Dấu hiệu nhận biết: có điều kiện $A + B + C = \pi$ hoặc yêu cầu rút gọn về hằng số.

### Dạng 3. Khảo sát tính chất và đồ thị hàm số lượng giác

1. **Dạng 3.1. Tìm tập xác định của hàm số lượng giác.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: xuất hiện $\tan u(x)$, $\cot u(x)$, mẫu thức $\sin u(x) - c$, hoặc căn bậc hai $\sqrt{a - b\sin x}$.
2. **Dạng 3.2. Xét tính chẵn lẻ và tìm chu kỳ tuần hoàn cơ sở.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: hàm hợp $y = \sin(\omega x + \varphi)$, tổng hai hàm tuần hoàn $y = \sin(ax) + \cos(bx)$ (tìm BCNN của hai chu kỳ $T_1, T_2$).
3. **Dạng 3.3. Tìm giá trị lớn nhất và nhỏ nhất (GTLN, GTNN) của biểu thức lượng giác.** Mức độ: `TH`, `VD`, `VDC`. Dấu hiệu nhận biết: dùng đánh giá $-1 \le \sin x, \cos x \le 1$, đặt ẩn phụ $t = \sin x$ đưa về tam thức bậc hai trên $[-1; 1]$, hoặc dùng bất đẳng thức Bunhiacopxki cho $a\sin x + b\cos x$ (mức `VD`/`VDC`).
4. **Dạng 3.4. Đọc đồ thị hàm số lượng giác và nhận dạng tham số $A, \omega, \varphi, B$.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: đề cho hình vẽ đồ thị sóng hình sin trên hệ trục $Oxy$, hỏi chu kỳ, biên độ, khoảng đồng biến nghịch biến hoặc giá trị tại điểm $x_0$.

### Dạng 4. Phương trình lượng giác cơ bản và quy về cơ bản

1. **Dạng 4.1. Giải phương trình lượng giác cơ bản.** Mức độ: `NB`. Dấu hiệu nhận biết: $\sin(ax+b) = m$, $\cos(ax+b) = m$, $\tan(ax+b) = m$, $\cot(ax+b) = m$, kể cả trường hợp dùng $\arcsin, \arccos$ hoặc hai vế cùng tên hàm ($\sin u = \sin v$, $\sin u = \cos v$).
2. **Dạng 4.2. Giải phương trình quy về cơ bản bằng phân tích nhân tử hoặc đặt ẩn phụ bậc hai.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: xuất hiện $\cos 2x$ đi cùng $\sin x$ hoặc $\cos x$, $\sin 2x$ đi cùng $\sin x + \cos x$, hoặc dạng $a\sin^2 x + b\sin x + c = 0$, $a\tan^2 x + b\tan x + c = 0$.
3. **Dạng 4.3. Tìm số nghiệm, tổng nghiệm, hoặc nghiệm lớn nhất và nhỏ nhất trên đoạn $[a; b]$.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: đề yêu cầu đếm số nghiệm thuộc $[0; 2\pi]$ hoặc tính tổng các nghiệm thuộc $[-\pi; 3\pi]$, thường xuất hiện ở Phần III Trả lời ngắn.
4. **Dạng 4.4. Biện luận số nghiệm theo tham số $m$ trên một đoạn cho trước.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: phương trình chứa $m$, yêu cầu có đúng $k$ nghiệm trên $[a; b]$ (kết hợp phân tích nhân tử, đặt $t = \sin x$ hoặc $t = \cos x$ và đếm số giao điểm trên đường tròn lượng giác).
5. **Dạng 4.5. Bài toán mô hình hóa thực tiễn (sóng, thủy triều, vòng đu quay, nhiệt độ, ánh sáng).** Mức độ: `VD`. Dấu hiệu nhận biết: đề cho công thức $h(t) = A\cos(\omega t + \varphi) + B$, yêu cầu tìm thời điểm đầu tiên, số lần đạt ngưỡng trong một ngày, hoặc tổng thời gian vượt ngưỡng.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD/VDC).** Tìm tất cả các giá trị thực của tham số $m$ để phương trình
$$2\cos^2 x - (2m + 1)\cos x + m = 0$$
có đúng $3$ nghiệm thuộc đoạn $\left[-\frac{\pi}{2}; \pi\right]$.

### Cách 1. Chuẩn tự luận bằng phân tích nhân tử và bảng biến thiên

Bước 1. Phân tích vế trái thành tích. Nhận thấy tổng các hệ số là $2 - (2m+1) + m = 1 - m$, còn khi thay $\cos x = \frac{1}{2}$ vế trái bằng $2 \cdot \frac{1}{4} - (2m+1)\cdot \frac{1}{2} + m = 0$. Do đó phương trình tương đương với:
$$(2\cos x - 1)(\cos x - m) = 0 \iff \cos x = \frac{1}{2} \quad \text{hoặc} \quad \cos x = m.$$

Bước 2. Đếm nghiệm của phương trình cố định $\cos x = \frac{1}{2}$ trên $\left[-\frac{\pi}{2}; \pi\right]$.
Ta có $x = \pm \frac{\pi}{3} + k2\pi$ ($k \in \mathbb{Z}$).
Giải bất phương trình $-\frac{\pi}{2} \le \frac{\pi}{3} + k2\pi \le \pi \iff -\frac{5}{12} \le k \le \frac{1}{3}$, suy ra $k = 0$ cho $x = \frac{\pi}{3}$.
Giải $-\frac{\pi}{2} \le -\frac{\pi}{3} + k2\pi \le \pi \iff -\frac{1}{12} \le k \le \frac{2}{3}$, suy ra $k = 0$ cho $x = -\frac{\pi}{3}$.
Vậy nhánh $\cos x = \frac{1}{2}$ cho đúng $2$ nghiệm phân biệt là $x_1 = -\frac{\pi}{3}$ và $x_2 = \frac{\pi}{3}$.

Bước 3. Thiết lập điều kiện cho nhánh $\cos x = m$.
Để phương trình ban đầu có đúng $3$ nghiệm phân biệt thuộc $\left[-\frac{\pi}{2}; \pi\right]$, phương trình $\cos x = m$ phải có đúng $1$ nghiệm mới (khác $\pm \frac{\pi}{3}$) thuộc $\left[-\frac{\pi}{2}; \pi\right]$.
Xét sự biến thiên của $t = \cos x$ trên $\left[-\frac{\pi}{2}; \pi\right]$:
- Trên $\left[-\frac{\pi}{2}; 0\right]$, $\cos x$ tăng từ $0$ lên $1$.
- Trên $[0; \pi]$, $\cos x$ giảm từ $1$ xuống $-1$.

Từ bảng biến thiên của $\cos x$, đường thẳng nằm ngang $y = m$ cắt đồ thị $y = \cos x$ trên $\left[-\frac{\pi}{2}; \pi\right]$ tại đúng $1$ điểm khi và chỉ khi $m = 1$ (cho nghiệm duy nhất $x = 0$) hoặc $-1 \le m < 0$ (cho nghiệm duy nhất thuộc $\left(\frac{\pi}{2}; \pi\right]$).
Kiểm tra trùng nghiệm: với $m \in [-1; 0) \cup \{1\}$, giá trị $m$ khác $\frac{1}{2}$ nên nghiệm mới không trùng với $\pm \frac{\pi}{3}$.
Kết luận: $m \in [-1; 0) \cup \{1\}$.

### Cách 2. Kỹ thuật trực quan trên đường tròn lượng giác

Bước 1. Phân tích nhanh phương trình thành $\cos x = \frac{1}{2}$ hoặc $\cos x = m$.

Bước 2. Biểu diễn miền nghiệm $\left[-\frac{\pi}{2}; \pi\right]$ trực tiếp lên đường tròn đơn vị. Bắt đầu từ điểm $B'(0; -1)$ ứng với $-\frac{\pi}{2}$, quét ngược chiều kim đồng hồ qua điểm $A(1; 0)$ ứng với $0$, qua $B(0; 1)$ ứng với $\frac{\pi}{2}$, dừng tại $A'(-1; 0)$ ứng với $\pi$. Cung tô đậm đi qua ba góc phần tư IV, I và II.

Bước 3. Trượt đường thẳng đứng $x = m$ (vuông góc trục $\cos$) từ trái sang phải và đếm giao điểm với cung tô đậm:
- Đường $x = \frac{1}{2}$ cắt cung tô đậm tại $2$ điểm ở góc phần tư I và IV (cố định $2$ nghiệm).
- Khi $-1 \le m < 0$, đường $x = m$ chỉ cắt cung tô đậm tại đúng $1$ điểm ở góc phần tư II (vì góc phần tư III không nằm trong cung tô đậm). Nhận miền $[-1; 0)$.
- Khi $m = 0$, đường $x = 0$ cắt tại đúng $2$ đầu mút $B'$ và $B$ (loại vì tạo $4$ nghiệm).
- Khi $0 < m < 1$, đường $x = m$ cắt cung tô đậm tại $2$ điểm (loại, riêng $m = \frac{1}{2}$ bị trùng nghiệm nên chỉ còn $2$ nghiệm).
- Khi $m = 1$, đường $x = 1$ tiếp xúc cung tô đậm tại duy nhất điểm $A(1; 0)$. Nhận thêm điểm đơn lẻ $m = 1$.

Cách này giải gọn trong dưới $45$ giây và ngăn chặn triệt để lỗi quên đầu mút $m = 1$ hoặc nhầm dấu ngoặc tại $m = 0$.

### Cách 3. Kiểm chứng bằng máy tính Casio fx-580VN X và bảng giá trị

Bước 1. Chuyển máy tính sang chế độ Radian (`SHIFT MENU -> 2 -> 2`).

Bước 2. Mở chế độ `TABLE` (`MENU 8`), nhập $f(x) = \cos x$. Đặt `Start = -pi/2`, `End = pi`, `Step = pi/12`. Quan sát cột $f(x)$: giá trị $0$ xuất hiện hai lần (tại $-\frac{\pi}{2}$ và $\frac{\pi}{2}$), các giá trị trong $(0; 1)$ đều xuất hiện hai lần, giá trị $1$ chỉ xuất hiện một lần tại $x = 0$, còn các giá trị trong $[-1; 0)$ chỉ xuất hiện một lần.

Bước 3. Nếu đây là câu trắc nghiệm chọn đáp án hoặc mệnh đề Đúng/Sai, thử trực tiếp hai giá trị biên dễ nhầm nhất là $m = 0$ và $m = 1$ vào phương trình gốc. Với $m = 0$, phương trình thành $\cos x(2\cos x - 1) = 0$ có $4$ nghiệm là $-\frac{\pi}{2}, -\frac{\pi}{3}, \frac{\pi}{3}, \frac{\pi}{2}$, loại ngay các phương án chứa ngoặc vuông tại $0$. Với $m = 1$, nghiệm gồm $-\frac{\pi}{3}, 0, \frac{\pi}{3}$ (đúng $3$ nghiệm), loại ngay các phương án bỏ sót $m = 1$.

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Chuẩn tự luận | Cách 2. Đường tròn lượng giác | Cách 3. Kiểm chứng Casio |
| --- | --- | --- | --- |
| Khi nào dùng | Học lần đầu, trình bày tự luận, hoặc bài biến đổi phức tạp với hàm $t = f(x)$ không đơn điệu đơn giản. | Làm trắc nghiệm nhanh THPT và ĐGNL cho mọi bài biện luận nghiệm $\sin x, \cos x, \tan x$ trên đoạn $[a; b]$. | Soát lại đầu mút biên (ngoặc tròn hay ngoặc vuông), kiểm tra nghiệm trùng và loại phương án nhiễu. |
| Ưu điểm | Chặt chẽ logic, dễ tổng quát sang hàm bậc ba hoặc hàm hợp lớp 12. | Tốc độ rất nhanh, nhìn thấy ngay điểm tiếp xúc $m = \pm 1$ và điểm cắt hai nhánh. | Phát hiện ngay sai sót dấu ngoặc tại biên như $m = 0$ hoặc $m = -1$. |
| Giới hạn dễ sai | Rất dễ đếm nhầm số vòng khi miền $[a; b]$ rộng hơn $2\pi$ (ví dụ $[0; 5\pi]$) nếu không vẽ bảng biến thiên đủ chu kỳ. | Nếu miền $[a; b]$ dài hơn $2\pi$, cung tô đậm quấn chồng lên nhau (cung đôi, cung ba) nên cần vẽ hình xoắn ốc để không đếm thiếu lớp. | Máy tính để nhầm chế độ Độ (`DEG`) sẽ ra kết quả sai hoàn toàn; bước `Step` thô có thể bỏ sót nghiệm sát biên. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy chu kỳ cơ sở của hàm bậc chẵn và trị tuyệt đối.**
   Mệnh đề hay gặp: "Hàm số $y = \sin^2 x$ là hàm số tuần hoàn với chu kỳ $T = 2\pi$."
   Sai lầm phổ biến: học sinh thấy $\sin x$ có chu kỳ $2\pi$ nên chọn Đúng, hoặc nghĩ bình phương không đổi chu kỳ.
   Bản chất đúng: $\sin^2 x = \frac{1 - \cos 2x}{2}$ nên chu kỳ cơ sở là $T = \frac{2\pi}{2} = \pi$. Trong đề thi, nếu câu hỏi viết "tuần hoàn với chu kỳ $2\pi$" (không có từ "nhỏ nhất" hoặc "cơ sở") thì về mặt định nghĩa $f(x + 2\pi) = f(x)$ vẫn đúng, nhưng nếu viết "chu kỳ cơ sở là $2\pi$" thì Sai. Học sinh phải đọc kỹ cụm từ "chu kỳ" và "chu kỳ cơ sở" (hay "số dương $T$ nhỏ nhất").

2. **Bẫy thiếu điều kiện xác định khi rút gọn phương trình chứa $\tan x, \cot x$ hoặc mẫu thức.**
   Mệnh đề hay gặp: cho phương trình $\frac{\sin 2x}{\cos x} = 0$, hỏi "Phương trình có $5$ nghiệm trên đoạn $[0; 2\pi]$."
   Sai lầm phổ biến: giải $\sin 2x = 0 \iff x = \frac{k\pi}{2}$, đếm trên $[0; 2\pi]$ ra $0, \frac{\pi}{2}, \pi, \frac{3\pi}{2}, 2\pi$ (5 nghiệm) rồi khoanh Đúng.
   Bản chất đúng: điều kiện $\cos x \neq 0$ loại bỏ hai nghiệm $\frac{\pi}{2}$ và $\frac{3\pi}{2}$, chỉ còn đúng $3$ nghiệm là $0, \pi, 2\pi$.

3. **Bẫy lẫn lộn đơn vị độ và radian trong cùng một công thức nghiệm.**
   Mệnh đề hay gặp: "Nghiệm của phương trình $\sin\left(x + 30^\circ\right) = \frac{1}{2}$ là $x = k2\pi$ hoặc $x = \frac{2\pi}{3} + k2\pi$."
   Sai lầm phổ biến: viết $x + 30^\circ = \frac{\pi}{6} + k2\pi$ rồi rút gọn đúng kết quả nhưng ở dạng hỗn hợp $x = 30^\circ + k2\pi$ trong một mệnh đề khác lại nhầm là đúng.
   Bản chất đúng: một biểu thức nghiệm chỉ được dùng duy nhất một đơn vị. Phải đổi toàn bộ sang độ ($k360^\circ$) hoặc toàn bộ sang radian ($k2\pi$).

4. **Bẫy chọn sai dấu $\sin, \cos$ theo góc phần tư.**
   Mệnh đề hay gặp: cho $\sin\alpha = \frac{3}{5}$ và $\frac{\pi}{2} < \alpha < \pi$, mệnh đề nói "$\cos\alpha = \frac{4}{5}$ và $\tan\alpha = \frac{3}{4}$."
   Sai lầm phổ biến: lấy ngay căn dương $\sqrt{1 - \sin^2\alpha} = \frac{4}{5}$ mà quên góc phần tư II có $\cos\alpha < 0$.
   Bản chất đúng: trên $\left(\frac{\pi}{2}; \pi\right)$, $\cos\alpha = -\frac{4}{5}$ và $\tan\alpha = -\frac{3}{4}$.

5. **Bẫy hàm $\tan x$ đồng biến trên từng khoảng xác định, không phải trên toàn miền xác định.**
   Mệnh đề hay gặp: "Hàm số $y = \tan x$ đồng biến trên tập xác định $D = \mathbb{R} \setminus \left\{\frac{\pi}{2} + k\pi\right\}$."
   Bản chất đúng: mệnh đề này Sai. Lấy $x_1 = \frac{\pi}{4} < x_2 = \frac{3\pi}{4}$ nhưng $\tan\frac{\pi}{4} = 1 > \tan\frac{3\pi}{4} = -1$. Chỉ được nói đồng biến trên từng khoảng $\left(-\frac{\pi}{2} + k\pi; \frac{\pi}{2} + k\pi\right)$.

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy hỏi "tổng các nghiệm" nhưng yêu cầu nhập theo $\pi$ hoặc số thập phân làm tròn.**
   Ví dụ: tổng các nghiệm là $\frac{7\pi}{3}$, đề hỏi dạng $\frac{a\pi}{b}$ rồi yêu cầu tính $a + b$, hoặc hỏi tổng nghiệm làm tròn đến hàng phần trăm ($7,33$). Nếu học sinh bấm ở chế độ `DEG` sẽ ra $420$ thay vì $7,33$.
2. **Bẫy đầu mút đóng mở $(a; b)$ so với $[a; b]$ khi đếm số nghiệm.**
   Với $\sin x = 0$, đoạn $[0; 2\pi]$ có $3$ nghiệm ($0, \pi, 2\pi$), nửa khoảng $[0; 2\pi)$ có $2$ nghiệm, khoảng $(0; 2\pi)$ chỉ có $1$ nghiệm. Chỉ sai một đầu mút là mất trọn điểm câu trả lời ngắn.
3. **Bẫy đổi đơn vị thời gian trong bài toán thực tế.**
   Bài toán thủy triều hoặc đu quay cho $t$ tính bằng giờ nhưng câu hỏi cuối lại hỏi "sau bao nhiêu phút" hoặc "vào lúc mấy giờ trong ngày" (tính từ mốc 0 giờ). Học sinh tìm ra $t = 2,5$ rồi điền `2,5` trong khi đề hỏi số phút (`150`).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Nhịp sư phạm 4 chặng cho mỗi ConceptPack của Chương 1

1. **Chặng 1. Trực quan chuyển động tròn trước công thức đại số.** Mở bài bằng `RealWorldHook` (vòng đu quay hoặc sóng thủy triều) kết hợp hoạt ảnh liên kết giữa điểm quay trên đường tròn đơn vị và sóng hình sin trải ra theo trục hoành. Không ném bảng 20 công thức lượng giác ngay trang đầu.
2. **Chặng 2. Gom công thức theo cây suy diễn (không học vẹt).** Trong `ConceptReader`, mọi công thức phải xuất phát từ $3$ gốc duy nhất: $\sin^2 x + \cos^2 x = 1$, công thức cộng $\cos(a - b)$, và tính đối xứng trên đường tròn đơn vị. Dùng bảng suy diễn ngắn để học sinh tự sinh ra công thức nhân đôi, hạ bậc và tích thành tổng trong 10 giây khi quên trong phòng thi.
3. **Chặng 3. Tư duy ngược (BackwardTree) theo 3 câu hỏi khóa.**
   - Đối với bài rút gọn: "Đích cần tính có góc gấp đôi hay góc lệch $\frac{\pi}{2}, \frac{\pi}{3}$ so với giả thiết?"
   - Đối với phương trình: "Phương trình đã cùng một góc và cùng một tên hàm chưa?"
   - Đối với bài lọc nghiệm: "Nên giải bất phương trình $k \in \mathbb{Z}$ hay vẽ cung xoắn trên đường tròn lượng giác?"
4. **Chặng 4. Luyện phản xạ bẫy qua `whatIfTwist`.** Ngay sau bài tập mẫu giải trên $[0; 2\pi]$, bật ngay biến thể đảo điều kiện: "Nếu đổi đoạn $[0; 2\pi]$ thành khoảng $(0; 2\pi)$ hoặc thêm mẫu thức $\cos x$, số nghiệm thay đổi thế nào?"

### Sơ đồ quyết định chọn hướng giải phương trình lượng giác

```text
Phương trình lượng giác
  |-- Đã có dạng sin(u) = m, cos(u) = m, tan(u) = m, cot(u) = m
  |     -> Kiểm tra |m| <= 1 (với sin, cos) và ĐKXĐ -> Áp công thức nghiệm cơ bản
  |-- Chứa nhiều bậc của cùng một hàm (hoặc sin x và cos 2x)
  |     -> Dùng cos 2x = 1 - 2sin^2 x hoặc 2cos^2 x - 1 -> Đặt ẩn phụ t in [-1; 1]
  |-- Có thừa số chung sau khi dùng nhân đôi / tổng thành tích
  |     -> Đặt nhân tử chung A(x).B(x) = 0 -> Tách nhánh và đối chiếu ĐKXĐ
  |-- Có tham số m và yêu cầu số nghiệm trên [a; b]
        -> Cô lập m hoặc tách nhánh -> Vẽ cung [a; b] trên đường tròn lượng giác / bảng biến thiên
```

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `ComarkMarkdownRenderer` đã hỗ trợ tiêu đề, bảng GFM (phù hợp cho bảng giá trị lượng giác đặc biệt và bảng so sánh công thức), danh sách, 5 khung cảnh báo (`tip`, `note`, `important`, `warning`, `caution`) rất hợp để đóng khung bẫy điều kiện xác định và bẫy chế độ `RAD/DEG`.
- `StemMarkdownRenderer` hỗ trợ `\sin`, `\cos`, `\tan`, `\cot`, `\arcsin`, `\arccos`, `\arctan`, ký hiệu `\pi`, `^\circ`, `\frac`, `\sqrt`, `\mathbb{Z}`, `\in`, `\neq`, và môi trường `\begin{cases}...\end{cases}` (dấu ngoặc nhọn "và").
- `math-2d` đã hỗ trợ vẽ đồ thị $y = \sin x, \cos x, \tan x$ với tương tác kéo (pan) và phóng to thu nhỏ (zoom).

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- Trục hoành `math-2d` (`computeCartesianAxisTicks`) chỉ chia lưới theo số thập phân `1, 2, 5` (ví dụ `-3, -2, -1, 0, 1, 2, 3`), chưa hỗ trợ chia lưới theo bội số của $\pi$ như $-\pi, -\frac{\pi}{2}, \frac{\pi}{2}, \pi, 2\pi$. Khi vẽ $y = \sin x$, học sinh không nhìn thấy mốc cực đại tại $\frac{\pi}{2}$ và chu kỳ tại $2\pi$.
- Bộ tính biểu thức `tokenizeMathExpression` trong `StemMarkdownRenderer.tsx` chưa hỗ trợ hàm `cot` (chỉ có `sin`, `cos`, `tan`). Ngoài ra `math-2d` chưa vẽ được đường tiệm cận đứng nét đứt tại $x = \frac{\pi}{2} + k\pi$ cho $y = \tan x$ và $x = k\pi$ cho $y = \cot x$.
- Bộ phân tích LaTeX (`stem-math-tokens.ts`) thiếu hàm `arccot` trong `STEM_UPRIGHT_FUNCTIONS`, thiếu ký hiệu ngoặc vuông trái "hoặc" (`[`) dùng cực kỳ phổ biến trong lời giải phương trình lượng giác tại Việt Nam (ví dụ $\sin x = \sin\alpha \iff [ x = \alpha + k2\pi \text{ hoặc } x = \pi - \alpha + k2\pi$), thiếu `\begin{aligned}` để căn thẳng dấu `=` và `\iff`, và thiếu `\varnothing` / `\emptyset`.
- `ParameterSandboxManipulative` chỉ cho phép hàm tuyến tính $y = k \cdot x$, không mô phỏng được sóng $y = A\sin(\omega x + \varphi) + B$.

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Khối mới `trig-unit-circle` (Đường tròn lượng giác tương tác).**
   Cần hiển thị đường tròn đơn vị với bốn trục ($\cos, \sin, \tan, \cot$), tô đậm cung nghiệm $[a; b]$ (kể cả dạng xoắn ốc khi độ dài lớn hơn $2\pi$), kẻ đường gióng $x = m$ hoặc $y = m$, đánh dấu điểm nghiệm nhận (chấm đặc) và điểm bị loại bởi ĐKXĐ (dấu chéo).

````markdown
```trig-unit-circle
{
  "arcs": [
    { "fromRad": "-pi/2", "toRad": "pi", "label": "[-pi/2; pi]", "highlight": true }
  ],
  "referenceLines": [
    { "axis": "cos", "value": 0.5, "labelLatex": "\\cos x = \\frac{1}{2}" },
    { "axis": "cos", "value": -0.4, "labelLatex": "\\cos x = m", "interactiveParam": "m" }
  ],
  "points": [
    { "angleRad": "pi/3", "status": "accepted", "labelLatex": "\\frac{\\pi}{3}" },
    { "angleRad": "-pi/3", "status": "accepted", "labelLatex": "-\\frac{\\pi}{3}" },
    { "angleRad": "pi/2", "status": "excluded", "labelLatex": "\\frac{\\pi}{2}" }
  ],
  "showAxes": ["sin", "cos"]
}
```
````

2. **Nâng cấp `math-2d` thêm trục bội số $\pi$, tiệm cận nét đứt và thanh trượt tham số sóng.**

````markdown
```math-2d
{
  "xDomain": [-6.2832, 6.2832],
  "yDomain": [-3, 3],
  "xTickMode": "pi_fraction",
  "xTickStepPi": 0.5,
  "params": [
    { "name": "A", "min": 0.5, "max": 2.5, "step": 0.5, "initial": 1 },
    { "name": "w", "min": 0.5, "max": 3, "step": 0.5, "initial": 1 },
    { "name": "phi", "min": -3.1416, "max": 3.1416, "step": 0.7854, "initial": 0 }
  ],
  "functions": [
    { "id": "wave", "expression": "A*sin(w*x + phi)", "labelLatex": "y = A\\sin(\\omega x + \\varphi)" }
  ],
  "asymptotes": [
    { "axis": "x", "positions": [-1.5708, 1.5708], "style": "dashed" }
  ],
  "vectors": []
}
```
````

3. **Khối nâng cấp LaTeX và `::mdc` cho ngoặc vuông "hoặc" và khối bấm máy Casio.**
   Bổ sung môi trường `\begin{orcases}...\end{orcases}` (vẽ ngoặc vuông trái `[` giống `cases` vẽ `{`) và `arccot`, `\begin{aligned}`, `\varnothing` vào `stem-math-tokens.ts`. Đồng thời bổ sung khối `::casio-steps` để trình bày tổ hợp phím bấm Casio mạch lạc, tách rõ chế độ `RAD` và `DEG`.

```markdown
::casio-steps{model="fx-580VN X" angleUnit="RAD"}
- Bước 1: Nhấn `SHIFT` `MENU` `2` `2` để bật chế độ Radian (hiển thị chữ `R` trên màn hình).
- Bước 2: Nhấn `MENU` `8` (Table), nhập `f(x) = cos(X)`.
- Bước 3: Đặt `Start = -pi/2`, `End = pi`, `Step = pi/12` rồi đối chiếu cột `f(x)`.
::
```

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự (Isomorphic Practice Design)

- **Biến thể tham số an toàn.** Giữ nguyên cấu trúc phương trình $a\cos^2 x + b\cos x + c = 0$, đổi tên hàm ($\cos x \leftrightarrow \sin x$), đổi miền đếm nghiệm ($[-\frac{\pi}{2}; \pi] \leftrightarrow [0; \frac{3\pi}{2}]$ hoặc $[-\pi; \frac{\pi}{2}]$), và đổi ngưỡng tham số để kiểm tra xem học sinh thực sự hiểu cách trượt đường thẳng trên đường tròn lượng giác hay chỉ nhớ thuộc lòng đáp án.
- **Chuỗi `checkpointSteps` chống giải tắt.**
  - Checkpoint 1: Xác định điều kiện xác định (nếu có $\tan, \cot$ hoặc mẫu số).
  - Checkpoint 2: Chọn đúng công thức biến đổi đưa về cùng một góc và một tên hàm.
  - Checkpoint 3: Chọn số điểm biểu diễn nghiệm đúng trên đường tròn lượng giác trước khi kết luận tổng nghiệm.
- **Chuỗi `whatIfTwist` (Câu hỏi phản chứng).** Đổi đầu mút đóng thành mở, đổi đơn vị từ radian sang độ, hoặc nhân đôi tần số góc $x \to 2x$ để học sinh dự đoán chu kỳ và số nghiệm mới tăng gấp đôi.

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I (NB/TH về nghiệm phương trình cơ bản, tập giá trị, chu kỳ); xuất hiện trong bài toán thực tế Phần II hoặc Phần III (vòng đu quay, thủy triều, sóng điều hòa); là công cụ tính đạo hàm và nguyên hàm lượng giác lớp 12. | 4% đến 6% trực tiếp, nhưng là điều kiện bắt buộc cho giải tích lớp 12. |
| HSA (ĐHQG Hà Nội) | Hay ra câu hỏi điền đáp án số nghiệm trên đoạn $[a; b]$, tính tổng nghiệm, và câu hỏi đồ thị sóng $y = A\sin(\omega x + \varphi) + B$. | 8% đến 10% phần Tư duy định lượng (mức TH đến VD). |
| V-ACT (ĐHQG TP.HCM) | Tập trung biến đổi công thức lượng giác, tính giá trị biểu thức, và bài toán thực tiễn chu kỳ theo tháng hoặc giờ. | 6% đến 8% phần Toán học (mức NB đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | Hay ra câu hỏi Kéo thả hoặc Đúng/Sai kiểm tra hiểu bản chất chu kỳ hàm hợp, ghép đồ thị hàm lượng giác, và mô hình hóa kỹ thuật (dao động điện cơ). | 8% đến 10% phần Tư duy Toán học (mức TH đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Đứt gãy giữa lượng giác Toán 11 và Dao động điều hòa Vật lí 11.** Chương trình GDPT 2018 dạy Dao động điều hòa $x = A\cos(\omega t + \varphi)$ ngay Chương I Vật lí 11, song song với Chương I Toán 11. Nếu học sinh chưa nắm radian và đường tròn lượng giác từ 2 tuần đầu năm, các em sẽ bị hổng ngay môn Vật lí. Ahademy cần gắn thẻ liên kết chéo trực tiếp giữa `math-11-ch01` và `physics-11-ch01` (vòng tròn Fresnel chính là đường tròn lượng giác!).
- **Ngộ nhận $\sin(a + b) = \sin a + \sin b$ và $\sin 2x = 2\sin x$.** Đây là lỗi phản xạ tuyến tính hóa cực kỳ dai dẳng ở học sinh trung bình. Cần một khối phản ví dụ trực quan bằng số cụ thể ($\sin(30^\circ + 60^\circ) = 1 \neq \frac{1}{2} + \frac{\sqrt{3}}{2}$) ngay trước bảng công thức cộng.

### UX và hiển thị di động

- **Đồ thị lượng giác bị nén ngang trên màn hình điện thoại (360px đến 390px).** `math-2d` hiện đặt cố định `viewBox="0 0 360 240"` và `h-56`. Khi hiển thị từ $-2\pi$ đến $2\pi$ kèm nhãn phân số $-\frac{3\pi}{2}, -\frac{\pi}{2}, \frac{\pi}{2}, \frac{3\pi}{2}$, nhãn trục sẽ đè lên nhau nếu không hỗ trợ xoay ngang hoặc bước nhảy nhãn tự co giãn theo mức zoom.
- **Công thức nghiệm hai nhánh và họ nghiệm dài bị tràn ngang.** Hiện `ComarkMathComponent` bọc `overflow-x-auto` cho block math nhưng inline math trong đáp án trắc nghiệm 4 cột có thể bị cắt chữ khi viết $x = -\frac{\pi}{6} + \frac{k2\pi}{3}$ ($k \in \mathbb{Z}$). Cần định dạng xuống dòng gọn cho cặp phương án dài.

### Kỹ thuật dữ liệu và chấm điểm

- **Nhãn `labelLatex` trong `math-2d` chưa được render thành công thức.** Hiện `StemMarkdownRenderer.tsx` in thẳng chuỗi raw `fn.labelLatex` vào `<span>` và `vec.labelLatex` vào `<text>`, nên viết `\sin x` sẽ hiện nguyên dấu gạch chéo `\sin x` trên giao diện.
- **Chấm điểm câu trả lời ngắn có chứa $\pi$ hoặc nhiều cách viết nghiệm.** `ShortResponseQuestion` chỉ nhận một số thực `expectedNumericAnswer`. Các bài hỏi nghiệm theo $\pi$ bắt buộc phải chuyển đổi câu hỏi sang dạng "tổng nghiệm có dạng $\frac{a\pi}{b}$ với $\frac{a}{b}$ tối giản, tính $a + b$" hoặc làm tròn thập phân (cần ghi rõ quy ước làm tròn và cho phép nhập cả dấu phẩy `,` lẫn dấu chấm `.` theo thói quen học sinh Việt Nam).

### Liên môn và cầu nối kiến thức

- Nếu không nhấn mạnh kỹ năng giải bất phương trình lượng giác cơ bản trực quan bằng đường tròn ($\sin x > \frac{1}{2}$ trên $[0; 2\pi]$), học sinh sẽ gặp khó khăn lớn khi sang lớp 12 xét dấu đạo hàm $f'(x) = 2\cos x - 1$ để tìm cực trị và khoảng đơn điệu hàm lượng giác.
