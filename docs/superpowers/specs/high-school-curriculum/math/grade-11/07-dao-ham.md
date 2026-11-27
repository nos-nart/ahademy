---
topicId: "math-11-ch07-derivatives"
subject: "math"
grade: 11
chapterNumber: 7
title: "Đạo hàm"
gdpt2018Textbooks:
  kntt: "Tập 2, Chương IX (Bài 31: Định nghĩa và ý nghĩa của đạo hàm; Bài 32: Các quy tắc tính đạo hàm; Bài 33: Đạo hàm cấp hai)"
  ctst: "Tập 2, Chương VII (Bài 1: Đạo hàm; Bài 2: Các quy tắc tính đạo hàm)"
  cd: "Tập 2, Chương VII (Bài 1: Định nghĩa đạo hàm. Ý nghĩa hình học của đạo hàm; Bài 2: Các quy tắc tính đạo hàm; Bài 3: Đạo hàm cấp hai)"
examWeight:
  thpt: "4% đến 6% trực tiếp (tính đạo hàm hàm hợp, tiếp tuyến, vận tốc và gia tốc tức thời), và là công cụ cốt lõi quyết định 25% đến 30% điểm Khảo sát hàm số và Tích phân Toán 12"
  hsa: "8% đến 10%"
  vact: "6% đến 8%"
  tsa: "8% đến 10%"
estimatedStudyHours: 16
prerequisites:
  - "math-11-ch04-limits-continuity"
  - "math-11-ch01-trigonometric-functions-equations"
  - "math-11-ch06-exponential-logarithmic-functions"
unlocks:
  - "math-12-ch01-monotonicity-extrema-optimization"
  - "math-12-ch04-antiderivatives-integrals"
  - "physics-11-ch01-velocity-acceleration"
  - "chemistry-11-reaction-rate"
---

# Chương 7. Đạo hàm

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Đạo hàm là thước đo **tốc độ biến thiên tức thời** của một đại lượng theo một đại lượng khác. Nếu lấy hiệu chia hiệu $\frac{f(x) - f(x_0)}{x - x_0}$ trên một khoảng rộng, ta chỉ biết tốc độ trung bình (về mặt hình học là hệ số góc của cát tuyến nối hai điểm trên đồ thị). Khi thu hẹp khoảng cách $x \to x_0$ bằng phép lấy giới hạn, cát tuyến quay dần và trùng khít vào **tiếp tuyến** của đồ thị tại điểm $M_0(x_0; f(x_0))$, còn tốc độ trung bình hội tụ thành tốc độ tức thời $f'(x_0)$. Mọi bài toán tìm cực đại, cực tiểu, tối ưu chi phí ở lớp 12 và mô tả chuyển động trong Vật lí đều dựa trên viên gạch này.

### Giải thích đơn giản (ELI5)

Khi bạn đi xe máy từ nhà đến trường cách nhau $10\text{ km}$ hết $20$ phút, tốc độ trung bình của bạn là $30\text{ km/h}$, nhưng con số đó không nói lên được tại giây thứ $150$ bạn đang dừng đèn đỏ hay đang chạy $45\text{ km/h}$. Chiếc đồng hồ công-tơ-mét trên xe máy chính là "máy đo đạo hàm" ngoài đời thực: nó đo quãng đường đi được trong một khoảnh khắc cực nhỏ $\Delta t \to 0$ để báo vận tốc tức thời $v(t) = s'(t)$. Đạo hàm cấp hai $a(t) = v'(t) = s''(t)$ là cảm giác người bạn bị đẩy dính vào lưng ghế khi tăng ga (gia tốc tức thời).

### Tình huống thực tế (Real-World Hook)

Một chiếc ô tô thử nghiệm phanh chuyển động theo phương trình quãng đường $s(t) = 20t - 2,5t^2$ (m), với $t$ tính bằng giây kể từ lúc đạp phanh. Vận tốc tức thời của xe là $v(t) = s'(t) = 20 - 5t$ (m/s), gia tốc phanh là $a(t) = s''(t) = -5\text{ m/s}^2$. Xe dừng hẳn khi $v(t) = 0 \iff t = 4$ giây, đi thêm được quãng đường phanh $s(4) = 40\text{ m}$. Bài toán cho thấy ngay tại sao đạo hàm biến công thức vị trí thành công cụ dự báo an toàn giao thông.

### Yêu cầu cần đạt theo GDPT 2018

- Hiểu định nghĩa đạo hàm tại một điểm $f'(x_0) = \lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$, ý nghĩa vật lí (vận tốc tức thời, cường độ dòng điện tức thời) và ý nghĩa hình học (hệ số góc tiếp tuyến).
- Viết được phương trình tiếp tuyến của đồ thị hàm số $y = f(x)$ tại điểm $M_0(x_0; f(x_0))$: $y = f'(x_0)(x - x_0) + f(x_0)$ và các bài toán tiếp tuyến suy rộng (biết hệ số góc, đi qua điểm cho trước).
- Ghi nhớ và vận dụng thành thạo bảng đạo hàm các hàm số sơ cấp cơ bản: lũy thừa $(x^n)'$, căn thức $(\sqrt{x})'$, lượng giác $(\sin x)', (\cos x)', (\tan x)', (\cot x)'$, **hàm số mũ và hàm số lôgarit** $(e^x)', (a^x)', (\ln x)', (\log_a x)'$.
- Vận dụng quy tắc tính đạo hàm của tổng, hiệu, tích, thương và **quy tắc đạo hàm hàm hợp** $(f(u(x)))' = f'(u)\cdot u'(x)$.
- Tính được đạo hàm cấp hai $f''(x)$ và vận dụng ý nghĩa cơ học (gia tốc tức thời $a(t) = s''(t)$).

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

Có hai thay đổi mang tính bước ngoặt của GDPT 2018 ở Chương 7:
1. **Đưa đạo hàm hàm mũ và hàm lôgarit xuống Toán 11.** Do Chương 6 (Mũ và Lôgarit) đã chuyển xuống lớp 11, bảng đạo hàm cơ bản lớp 11 nay bao gồm đầy đủ $(e^x)' = e^x$, $(a^x)' = a^x \ln a$, $(\ln x)' = \frac{1}{x}$, $(\log_a x)' = \frac{1}{x \ln a}$.
2. **Bỏ bài Vi phân ($dy = f'(x)dx$)** khỏi chương trình bắt buộc lớp 11.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 2, Chương IX (chương cuối cùng của lớp 11, học sau Quan hệ vuông góc và Xác suất). | Tập 2, Chương VII (ngay sau Mũ và Lôgarit, trước Quan hệ vuông góc). | Tập 2, Chương VII (ngay sau Mũ và Lôgarit, giống CTST). |
| Số bài học | 3 bài (Bài 31, 32, 33). Tách riêng Bài 33 cho Đạo hàm cấp hai. | 2 bài (Bài 1, Bài 2). Gộp Đạo hàm cấp hai vào mục cuối Bài 2. | 3 bài (Bài 1, 2, 3). Tách riêng Bài 3 cho Đạo hàm cấp hai. |
| Tiếp cận ý nghĩa | Dẫn từ 3 bài toán thực tế (vận tốc, dòng điện, tiếp tuyến) trước khi định nghĩa giới hạn. | Làm nổi bật trực quan cát tuyến quay thành tiếp tuyến và tốc độ tăng trưởng quần thể. | Chú trọng quy trình tính đạo hàm hàm hợp nhiều tầng và bài toán thực tế hóa học, kinh tế. |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Tính đạo hàm bằng định nghĩa và ý nghĩa cơ học

1. **Dạng 1.1. Tính đạo hàm tại $x_0$ bằng định nghĩa giới hạn (và xét tính có đạo hàm của hàm phân nhánh).** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: hàm cho bởi nhiều công thức tại $x_0$ hoặc chứa trị tuyệt đối $|x - x_0|$, cần kiểm tra tính liên tục trước rồi so sánh đạo hàm trái và đạo hàm phải.
2. **Dạng 1.2. Bài toán vận tốc tức thời, gia tốc tức thời, cường độ dòng điện và chi phí cận biên.** Mức độ: `NB`, `TH`, `VD`. Dấu hiệu nhận biết: cho $s(t)$ hoặc $q(t)$ hoặc hàm chi phí $C(x)$, yêu cầu tính $v(t_0) = s'(t_0)$, $a(t_0) = s''(t_0)$, tìm thời điểm xe dừng ($v = 0$) hoặc vận tốc lớn nhất (khi $s(t)$ là hàm bậc ba, $v(t)$ là parabol bậc hai).

### Dạng 2. Quy tắc tính đạo hàm sơ cấp và đạo hàm hàm hợp

1. **Dạng 2.1. Tính đạo hàm đa thức, phân thức bậc nhất trên bậc nhất ($\frac{ax+b}{cx+d}$), tích và thương.** Mức độ: `NB`. Dấu hiệu nhận biết: áp dụng nhanh công thức $\left(\frac{ax+b}{cx+d}\right)' = \frac{ad - bc}{(cx+d)^2}$ và quy tắc $(uv)', (u/v)'$.
2. **Dạng 2.2. Tính đạo hàm hàm hợp lượng giác, căn thức, mũ và lôgarit (1 tầng và nhiều tầng).** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: $y = \sin^3(2x + 1)$, $y = \ln(x^2 + \sqrt{x^2 + 1})$, $y = 2^{\cos 3x}$, $y = e^{-x}\sin 2x$.
3. **Dạng 2.3. Giải phương trình và bất phương trình liên quan đến $f'(x)$ (chứng minh đẳng thức đạo hàm).** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: giải $f'(x) = 0$, $f'(x) \ge 0$, hoặc chứng minh $y' + 2y = 0$, $x y' + 1 = e^y$.

### Dạng 3. Đạo hàm cấp hai và đạo hàm cấp cao

1. **Dạng 3.1. Tính $f''(x)$ và chứng minh hệ thức liên hệ giữa $y, y', y''$.** Mức độ: `TH`. Dấu hiệu nhận biết: chứng minh $y'' + \omega^2 y = 0$ (phương trình dao động điều hòa cho $y = A\cos(\omega t + \varphi)$), hoặc chứng minh $y'' - 2y' + y = 0$ cho $y = (x + 1)e^x$.
2. **Dạng 3.2. Tính đạo hàm cấp $n$ của hàm sơ cấp có quy luật.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: tính $y^{(n)}$ của $y = \frac{1}{ax+b}$, $y = \sin(ax + b)$, $y = e^{ax}$, $y = \ln(ax + b)$ (thường hỏi $y^{(2025)}(0)$ trong đề ĐGNL).

### Dạng 4. Phương trình tiếp tuyến của đồ thị hàm số

1. **Dạng 4.1. Tiếp tuyến tại điểm $M_0(x_0; y_0)$ thuộc đồ thị $(C)$ (biết $x_0$, biết $y_0$, hoặc tại giao điểm với trục tọa độ).** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: từ khóa **"tại điểm"**, tính trực tiếp $k = f'(x_0)$ rồi viết $y = k(x - x_0) + y_0$.
2. **Dạng 4.2. Tiếp tuyến biết hệ số góc $k$ (song song, vuông góc với đường thẳng $d$, tạo góc $\alpha$ với trục $Ox$).** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: giải $f'(x_0) = k$ tìm $x_0$, kiểm tra điều kiện không trùng đường thẳng $d$ khi đề yêu cầu "song song".
3. **Dạng 4.3. Tiếp tuyến đi qua một điểm $A(x_A; y_A)$ cho trước (có thể $A \notin (C)$ hoặc $A \in (C)$).** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: từ khóa **"đi qua điểm"** (hoặc "kẻ từ điểm"), giải phương trình ẩn tiếp điểm $x_0$: $f'(x_0)(x_A - x_0) + f(x_0) = y_A$.
4. **Dạng 4.4. Biện luận số tiếp tuyến kẻ từ điểm $A$ đến đồ thị $(C)$ hoặc tìm điểm trên $(C)$ để tiếp tuyến thỏa điều kiện hình học.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: tiếp tuyến cắt hai trục tọa độ tạo tam giác có diện tích $S$, hoặc cắt hai đường tiệm cận (kết nối lớp 12).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD, chứa bẫy kinh điển "đi qua điểm thuộc đồ thị").** Cho đồ thị $(C)$ của hàm số $y = x^3 - 3x^2 + 2$ và điểm $M(2; -2)$. Viết phương trình tất cả các tiếp tuyến của $(C)$ **đi qua** điểm $M$, từ đó tính tổng các hệ số góc của chúng.

### Cách 1. Chuẩn tự luận bằng ẩn tiếp điểm $x_0$

Bước 1. Tính đạo hàm $f'(x) = 3x^2 - 6x$. Gọi $N(x_0; x_0^3 - 3x_0^2 + 2)$ là tiếp điểm của tiếp tuyến cần tìm.
Phương trình tiếp tuyến của $(C)$ tại $N$ là:
$$y = (3x_0^2 - 6x_0)(x - x_0) + x_0^3 - 3x_0^2 + 2.$$

Bước 2. Vì tiếp tuyến **đi qua** $M(2; -2)$ nên tọa độ của $M$ thỏa mãn phương trình trên:
$$-2 = (3x_0^2 - 6x_0)(2 - x_0) + x_0^3 - 3x_0^2 + 2$$
$$\iff -2 = -2x_0^3 + 9x_0^2 - 12x_0 + 2$$
$$\iff 2x_0^3 - 9x_0^2 + 12x_0 - 4 = 0.$$

Bước 3. Phân tích nhân tử. Nhận thấy $x_0 = 2$ là nghiệm (vì $M(2; -2) \in (C)$), chia đa thức cho $(x_0 - 2)$ ta được:
$$(x_0 - 2)(2x_0^2 - 5x_0 + 2) = 0 \iff (x_0 - 2)^2(2x_0 - 1) = 0 \iff x_0 = 2 \quad \text{hoặc} \quad x_0 = \frac{1}{2}.$$

Bước 4. Thay từng $x_0$ để viết các tiếp tuyến:
- Với $x_0 = 2$: $k_1 = f'(2) = 0$, tiếp tuyến là $d_1: y = -2$ (tiếp xúc ngay tại $M$).
- Với $x_0 = \frac{1}{2}$: $y_0 = \left(\frac{1}{2}\right)^3 - 3\left(\frac{1}{2}\right)^2 + 2 = \frac{11}{8}$, $k_2 = f'\left(\frac{1}{2}\right) = -\frac{9}{4}$, tiếp tuyến là:
  $$d_2: y = -\frac{9}{4}\left(x - \frac{1}{2}\right) + \frac{11}{8} \iff y = -\frac{9}{4}x + \frac{5}{2}.$$

Tổng các hệ số góc của hai tiếp tuyến là $k_1 + k_2 = 0 + \left(-\frac{9}{4}\right) = -\frac{9}{4} = -2,25$.

### Cách 2. Kỹ thuật nhanh bằng hệ số góc $k$ và điều kiện nghiệm kép của phương trình hoành độ giao điểm

Đường thẳng đi qua $M(2; -2)$ có hệ số góc $k$ mang phương trình $d: y = k(x - 2) - 2$.
Xét phương trình hoành độ giao điểm giữa $(C)$ và $d$:
$$x^3 - 3x^2 + 2 = k(x - 2) - 2 \iff x^3 - 3x^2 + 4 - k(x - 2) = 0.$$

Phân tích nhanh $x^3 - 3x^2 + 4 = (x - 2)(x^2 - x - 2)$, phương trình thành:
$$(x - 2)\left(x^2 - x - 2 - k\right) = 0.$$

Vì hàm bậc ba chỉ tiếp xúc đường thẳng $d$ khi phương trình hoành độ giao điểm có **nghiệm kép**, có đúng hai khả năng:
- Khả năng 1: $x = 2$ là nghiệm kép, tức $x = 2$ cũng là nghiệm của $x^2 - x - 2 - k = 0 \implies 4 - 2 - 2 - k = 0 \implies k_1 = 0$.
- Khả năng 2: tam thức $x^2 - x - 2 - k = 0$ tự có nghiệm kép $\iff \Delta = (-1)^2 - 4(-2 - k) = 9 + 4k = 0 \implies k_2 = -\frac{9}{4}$.

Ra ngay tổng hệ số góc $k_1 + k_2 = -\frac{9}{4}$ chỉ trong 4 dòng, không cần khai triển đa thức bậc ba dài!

### Cách 3. Kiểm chứng nhanh bằng Casio fx-580VN X (phím đạo hàm $\frac{d}{dx}$ và giải phương trình bậc ba)

Bước 1. Kiểm chứng nghiệm phương trình tiếp điểm $2x_0^3 - 9x_0^2 + 12x_0 - 4 = 0$ bằng `MENU 9 -> 2 -> 3`, máy báo $x_1 = 2$ và $x_2 = 0,5$.

Bước 2. Kiểm chứng hệ số góc mà không cần tính tay $f'(x)$: dùng phím đạo hàm tại điểm `SHIFT ∫` nhập $\left.\frac{d}{dx}(x^3 - 3x^2 + 2)\right|_{x=0,5}$, máy trả về `-2.25` (khớp $-\frac{9}{4}$). Với $x = 2$, máy trả về `0`.

Bước 3. Hậu kiểm đường thẳng $y = -2,25x + 2,5$: thay $x = 2$ ra $y = -2$ (đúng đi qua $M$) và thay $x = 0,5$ ra $y = 1,375 = \frac{11}{8}$ (đúng đi qua tiếp điểm $N$).

**Lưu ý thêm về Casio cho bài tính đạo hàm hàm hợp phức tạp.** Để kiểm tra xem công thức đạo hàm $g(x)$ mình vừa tính tay cho $f(x) = \ln(x^2 + \sqrt{x^2+1})$ có đúng không, bấm $\left.\frac{d}{dx}f(x)\right|_{x=1,7} - g(1,7)$: nếu kết quả xấp xỉ $0$ (cỡ $10^{-10}$) thì phép đạo hàm chính xác 100%, phát hiện tức thì lỗi thiếu $u'(x)$ hoặc thiếu $\ln a$!

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Ẩn tiếp điểm $x_0$ | Cách 2. Điều kiện nghiệm kép theo $k$ | Cách 3. Casio phím $\frac{d}{dx}$ |
| --- | --- | --- | --- |
| Khi nào dùng | Chuẩn tự luận cho mọi loại hàm số (đa thức, phân thức, căn thức, mũ, lôgarit). | Giải siêu nhanh cho đồ thị hàm đa thức bậc ba khi điểm $M$ nằm sẵn trên $(C)$ hoặc có tọa độ đẹp. | Hậu kiểm mọi biểu thức đạo hàm hàm hợp phức tạp và kiểm chứng hệ số góc tiếp tuyến. |
| Ưu điểm | Tổng quát cho mọi hàm số, dễ đếm số tiếp tuyến bằng số nghiệm phân biệt $x_0$. | Không cần khai triển phép nhân $f'(x_0)(x_A - x_0)$, quy thẳng về $\Delta = 0$ lớp 10. | Bắt sống tức thì lỗi thiếu nhân tử $u'(x)$, thiếu dấu trừ ở $(\cos u)'$ hay thiếu $\ln a$ ở $(a^u)'$. |
| Giới hạn dễ sai | Học sinh hay đọc nhầm "đi qua $M$" thành "tại $M$" rồi chỉ viết mỗi $d_1: y = -2$, bỏ sót mất tiếp tuyến $d_2$. | Phương pháp $\Delta = 0$ chỉ áp dụng cho đa thức bậc 2 và bậc 3 (lưu ý cần kiểm tra thêm khả năng $d$ thẳng đứng nếu không phải hàm đa thức, và với hàm bậc 4 nghiệm kép có thể tạo tiếp tuyến chung tại 2 điểm). | Phím $\frac{d}{dx}$ của Casio tính xấp xỉ sai phân trung tâm, sẽ báo sai nếu kiểm tra tại điểm không có đạo hàm (như $|x|$ tại $x = 0$) hoặc gần tiệm cận đứng. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy nhầm giữa tiếp tuyến "tại điểm $M$" và tiếp tuyến "đi qua điểm $M$".**
   Như bài toán mẫu ở Mục 3: dù $M(2; -2)$ thuộc đồ thị $(C)$, tiếp tuyến **tại** $M$ chỉ có $1$ đường ($y = -2$), còn tiếp tuyến **đi qua** $M$ có tới $2$ đường ($y = -2$ và $y = -\frac{9}{4}x + \frac{5}{2}$). Câu Đúng/Sai rất hay đặt mệnh đề "Có duy nhất một tiếp tuyến của $(C)$ đi qua $M(2; -2)$" để bẫy học sinh.

2. **Bẫy thiếu nhân tử $u'(x)$ trong đạo hàm hàm hợp (lỗi số 1 của học sinh lớp 11).**
   - $(\sin 2x)'$ viết nhầm thành $\cos 2x$ (đúng là $2\cos 2x$).
   - $(e^{x^2})'$ viết nhầm thành $e^{x^2}$ (đúng là $2x e^{x^2}$).
   - $(\ln(2x + 1))'$ viết nhầm thành $\frac{1}{2x + 1}$ (đúng là $\frac{2}{2x + 1}$).
   - Đặc biệt: học sinh hay nhầm $(2^x)' = x \cdot 2^{x-1}$ (áp công thức lũy thừa $x^\alpha$ sang hàm mũ $a^x$!). Bản chất đúng: $(2^x)' = 2^x \ln 2$.

3. **Bẫy "song song với đường thẳng $d$" nhưng tiếp tuyến tìm được lại TRÙNG với $d$.**
   Ví dụ yêu cầu viết tiếp tuyến của $(C)$ song song với $d: y = -3x + 2$. Giải $f'(x_0) = -3$ tìm ra hai nghiệm $x_0 = 1$ và $x_0 = -1$. Khi viết phương trình tiếp tuyến, nếu một đường ra đúng $y = -3x + 2$ thì **phải loại** vì trùng với $d$, không song song với $d$!

4. **Bẫy điều kiện "liên tục chưa chắc có đạo hàm".**
   Mệnh đề hay gặp: "Hàm số $y = |x - 1|$ liên tục tại $x = 1$ nên có đạo hàm tại $x = 1$."
   Bản chất đúng: Sai! Tại $x = 1$, đồ thị tạo góc nhọn (chữ V): đạo hàm phải bằng $+1$, đạo hàm trái bằng $-1$, nên không tồn tại đạo hàm tại $x = 1$. Ngược lại, "có đạo hàm tại $x_0 \implies$ liên tục tại $x_0$" thì Đúng.

5. **Bẫy đơn vị góc trong đạo hàm lượng giác.**
   Công thức $(\sin x)' = \cos x$ chỉ đúng khi $x$ tính bằng **radian**. Nếu $x$ tính bằng độ ($x^\circ = \frac{\pi}{180}x$), đạo hàm phải nhân thêm hệ số $\frac{\pi}{180}$. Máy tính Casio khi bấm $\frac{d}{dx}(\sin X)$ nếu quên chuyển sang `RAD` sẽ ra số sai lệch hoàn toàn!

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy dấu trừ của $(\cos x)'$ và $(\cot x)'$, cùng hệ số $\ln a$ nằm ở tử hay ở mẫu.**
   - $(a^x)' = a^x \cdot \ln a$ ($\ln a$ ở **tử**).
   - $(\log_a x)' = \frac{1}{x \cdot \ln a}$ ($\ln a$ ở **mẫu**).
   Nhầm vị trí $\ln a$ trong bài tính $f'(1)$ sẽ cho ra số thập phân lệch đi đúng hệ số $(\ln a)^2$.
2. **Bẫy bài toán chuyển động: hỏi quãng đường khi vận tốc cực đại vs hỏi thời điểm dừng hẳn.**
   Cho $s(t) = -t^3 + 6t^2 + 15t$. Học sinh thấy đề hỏi "vận tốc lớn nhất" nhưng giải nhầm $s'(t) = 0$ (thời điểm dừng) thay vì giải $v'(t) = s''(t) = 0$ ($-6t + 12 = 0 \implies t = 2$, rồi thay vào $v(2) = 27\text{ m/s}$).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### 4 mẫu trình bày giúp học sinh không học vẹt đạo hàm

1. **Hoạt ảnh "Cát tuyến biến thành Tiếp tuyến" trước khi xuất hiện công thức $f'(x_0)$.** Cho học sinh kéo điểm $M(x_0 + h; f(x_0 + h))$ trượt sát về $M_0(x_0; f(x_0))$ trên đồ thị parabol $y = x^2$. Hiển thị trực tiếp hệ số góc cát tuyến $\frac{(x_0 + h)^2 - x_0^2}{h} = 2x_0 + h$ tiến về đúng $2x_0$ khi $h \to 0$.
2. **Bảng đối chiếu 2 cột "Hàm cơ bản $x$" và "Hàm hợp $u(x)$" với quy tắc "Bóc vỏ hành" (Chain Rule).**
   Dạy hàm hợp bằng cơ chế bóc từng lớp từ ngoài vào trong thay vì nhồi công thức rời rạc:
   - Ví dụ $y = \sin^3(2x^2 + 1)$ có 3 lớp vỏ: `Lũy thừa bậc 3` $\to$ `Hàm sin` $\to$ `Đa thức 2x^2 + 1`.
   - Đạo hàm từng lớp nhân liên tiếp: $3\sin^2(2x^2+1) \cdot \cos(2x^2+1) \cdot (4x)$.
3. **Khối phân biệt dứt khoát 2 công thức hay nhầm nhất lớp 11:** đặt cạnh nhau `(x^n)' = n x^{n-1}` (biến ở cơ số, mũ là hằng số) với `(a^x)' = a^x \ln a` (hằng số ở cơ số, biến ở số mũ).
4. **Cây quyết định 3 dạng bài tiếp tuyến cho `BackwardTree`:**
   - Nhánh 1 (`Tại điểm M_0`): Đã có $x_0$ $\to$ Tính thẳng $f'(x_0)$ và $y_0$.
   - Nhánh 2 (`Biết hệ số góc k`): Giải $f'(x_0) = k$ $\to$ Tìm $x_0$ $\to$ Viết tiếp tuyến và loại đường trùng (nếu song song).
   - Nhánh 3 (`Đi qua điểm A`): Lập $y_A = f'(x_0)(x_A - x_0) + f(x_0)$ $\to$ Giải tìm mọi $x_0$ $\to$ Viết đủ tất cả các tiếp tuyến (dù $A$ có nằm trên $(C)$).

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `ComarkMarkdownRenderer` hỗ trợ bảng GFM (đủ tốt cho bảng 2 cột đạo hàm cơ bản và hàm hợp) và callout cảnh báo lỗi $u'(x)$, bẫy song song/trùng.
- `StemMarkdownRenderer` hỗ trợ tốt ký hiệu dấu phẩy đạo hàm $f'(x), f''(x)$, lũy thừa bậc cao $y^{(n)}$, phân số, căn thức, `\ln`, `\log`, `\sin`, `\cos`.
- `math-2d` có thể vẽ tĩnh đường cong $y = x^3 - 3x^2 + 2$ cùng hai đường thẳng $y = -2$ và $y = -2.25*x + 2.5$ trên cùng một hình để minh họa 2 tiếp tuyến đi qua $M(2; -2)$!

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- `math-2d` **chưa hỗ trợ kéo điểm $x_0$ trực tiếp trên đường cong** để tự động vẽ cát tuyến nối $(x_0, f(x_0))$ với $(x_0 + h, f(x_0 + h))$ và tiếp tuyến động tại $x_0$, cũng như hiển thị tam giác vuông đo hệ số góc ($\Delta y / \Delta x$).
- `math-2d` **chưa hiển thị đồng thời hai khung đồ thị đồng bộ (linked dual-plot)** $y = f(x)$ ở trên và $y = f'(x)$ ở dưới để học sinh thấy khi $f(x)$ đi lên thì $f'(x) > 0$, khi tiếp tuyến nằm ngang thì $f'(x) = 0$ (cầu nối vàng lên Chương 1 Toán 12!).
- Bộ LaTeX parser (`stem-math-tokens.ts`) thiếu ký hiệu gạch đứng thế cận `\Big|_{x=x_0}` cho phép bấm đạo hàm Casio $\left.\frac{d}{dx}f(x)\right|_{x=0,5}$ (hiện `\left.` bị xóa sạch nhưng `\right|` chỉ in ký tự `|` nhỏ thấp không kéo giãn theo chiều cao phân số $\frac{d}{dx}$).

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Khối mới `tangent-secant-lab` (Phòng thí nghiệm cát tuyến và tiếp tuyến tương tác, thuộc `InteractiveLabBlock` hoặc fence block).**

````markdown
```tangent-secant-lab
{
  "expression": "x^3 - 3*x^2 + 2",
  "derivativeExpression": "3*x^2 - 6*x",
  "xDomain": [-1.5, 3.5],
  "yDomain": [-4, 4],
  "initialX0": 0.5,
  "initialH": 1.2,
  "showSecant": true,
  "showTangent": true,
  "showSlopeTriangle": true,
  "linkedDerivativePlot": true,
  "pinPoints": [
    { "x": 2, "y": -2, "label": "M(2; -2)" }
  ]
}
```
````

2. **Khối mới `::chain-rule-peel` (Hiển thị trực quan "bóc từng lớp vỏ" của đạo hàm hàm hợp).**

```markdown
::chain-rule-peel{expression="y = \\sin^3(2x^2 + 1)"}
- Lớp ngoài (Lũy thừa bậc 3): `u^3 -> 3u^2` cho `3\\sin^2(2x^2 + 1)`
- Lớp giữa (Hàm sin): `\\sin(v) -> \\cos(v)` cho `\\cos(2x^2 + 1)`
- Lớp trong (Đa thức): `(2x^2 + 1)'` cho `4x`
- Kết quả nhân 3 lớp: `y' = 12x \\sin^2(2x^2 + 1)\\cos(2x^2 + 1)`
::
```

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Các bộ bài tập tương tự phân tầng:**
  - Bộ 1 (Luyện phản xạ hàm hợp không sót $u'(x)$): tự động sinh 4 dạng hàm hợp trên cùng lõi $u(x) = x^2 - 3x + 1$ lần lượt bọc ngoài bởi $\sqrt{u}$, $\sin u$, $e^u$, $\ln u$, kèm câu hỏi kiểm tra Casio.
  - Bộ 2 (Phân biệt "tại điểm" và "đi qua điểm"): dùng cùng một đồ thị bậc ba $y = ax^3 + bx^2 + c$, sinh cặp câu đối xứng: Câu A hỏi tiếp tuyến **tại** $M(x_0; y_0)$ và Câu B (`whatIfTwist`) hỏi tất cả tiếp tuyến **đi qua** $M(x_0; y_0)$.
  - Bộ 3 (Đạo hàm thực tế vật lí và kinh tế): thay đổi $s(t)$ thành hàm bậc ba (tìm vận tốc cực đại bằng $s''(t) = 0$), hàm sin/cos (tìm gia tốc cực đại trong dao động điều hòa $a_{\max} = \omega^2 A$), hoặc hàm nồng độ thuốc $C(t) = t e^{-0,5t}$ (tốc độ thay đổi nồng độ tại $t = 2$ giờ).

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Trực tiếp 1 câu Phần I (tính đạo hàm hàm mũ/lôgarit/lượng giác hoặc phương trình tiếp tuyến) và hay lồng vào bài toán chuyển động Phần II/III ($v(t) = s'(t), a(t) = v'(t)$); đồng thời quyết định toàn bộ mảng Khảo sát hàm số và Tối ưu thực tế lớp 12. | 4% đến 6% trực tiếp; đòn bẩy cho 25% đến 30% điểm Giải tích lớp 12. |
| HSA (ĐHQG Hà Nội) | Rất chuộng bài tiếp tuyến đi qua điểm ngoài đồ thị, đạo hàm hàm hợp mũ lôgarit, và bài toán chuyển động vật lí kết hợp đạo hàm cấp hai. | 8% đến 10% (mức TH đến VD). |
| V-ACT (ĐHQG TP.HCM) | Tập trung vào tính đạo hàm tại điểm, giải bất phương trình $f'(x) \le 0$, viết tiếp tuyến biết hệ số góc, và ý nghĩa tốc độ biến thiên thực tế. | 6% đến 8% (mức NB đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | Hay ra câu đạo hàm cấp cao $y^{(n)}$, đạo hàm hàm ẩn/hàm hợp trừu tượng $g(x) = f(x^2 - 2x)$ (cầu nối cực sát với lớp 12), và bài toán tiếp tuyến cắt trục tọa độ. | 8% đến 10% (mức TH đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Sự lệch pha lịch học giữa Toán 11 KNTT và các môn Khoa học tự nhiên.** Trong bộ sách KNTT, Chương Đạo hàm nằm ở tận **Chương IX (cuối tháng 4, đầu tháng 5 lớp 11)**, trong khi Vật lí 11 đã dùng vận tốc $v = x'$, gia tốc $a = v'$ từ **tháng 9 (Chương I)** và Hóa học 11 dùng khái niệm tốc độ phản ứng tức thời! Ahademy nên có một "Mô-đun tăng tốc Đạo hàm 15 phút cho Vật lí 11" đặt sẵn thẻ giới thiệu ngay đầu năm học lớp 11 để học sinh theo sách KNTT không phải học vẹt đạo hàm $\cos(\omega t + \varphi)$ bên môn Vật lí.
- **Lỗ hổng kỹ năng rút gọn biểu thức $f'(x)$ để xét dấu.** Nhiều học sinh tính đúng $(u/v)'$ nhưng để nguyên tử số rối tung không quy đồng hoặc không nhóm nhân tử chung (ví dụ quên đặt nhân tử chung $e^x$ trong $(x e^x)' = e^x(x + 1)$). Sang lớp 12, không rút gọn được $f'(x)$ nghĩa là không thể lập bảng biến thiên. Mỗi lời giải mẫu Chương 7 cần có thêm 1 bước cuối: "Dạng rút gọn chuẩn để xét dấu".

### UX và hiển thị di động

- **Đồ thị kép $f(x)$ và $f'(x)$ trên điện thoại.** Khi thiết kế khối `tangent-secant-lab` với `linkedDerivativePlot: true`, trên máy tính có thể đặt cạnh nhau hoặc xếp dọc, nhưng trên điện thoại 375px cần xếp dọc với **cùng chung một trục hoành $Ox$ thẳng hàng theo chiều dọc** (synchronized vertical crosshair line) để học sinh chạm một ngón tay kéo theo $x$ là thấy ngay giao điểm trên cả hai đồ thị.

### Kỹ thuật dữ liệu và chấm điểm

- **Kiểm tra tương đương đại số cho câu hỏi đạo hàm nếu mở rộng sang tự luận/điền biểu thức.** Với câu trắc nghiệm hiện tại, các phương án nhiễu nên được thiết kế sinh tự động đúng theo 4 lỗi kinh điển của học sinh: (A) đáp án đúng, (B) quên nhân $u'(x)$, (C) sai dấu trừ của $(\cos u)'$ hoặc $(\frac{1}{u})'$, (D) nhầm $\ln a$ từ tử xuống mẫu. Cách tạo nhiễu có chủ đích này giúp hệ thống phân tích ngay lỗ hổng nhận thức của từng học sinh thay vì chỉ báo "Sai".

### Liên môn và cầu nối kiến thức

- **Cầu nối vàng sang Toán 12 Chương I.** Ngay cuối bài Đạo hàm, nên có bài đọc ngắn 3 phút "Xem trước Toán 12: Tại sao đỉnh đồi luôn có tiếp tuyến nằm ngang ($f'(x_0) = 0$)?" để chuyển hóa kỹ năng tính đạo hàm thành tư duy tối ưu hóa trước khi học sinh bước sang lớp 12.
