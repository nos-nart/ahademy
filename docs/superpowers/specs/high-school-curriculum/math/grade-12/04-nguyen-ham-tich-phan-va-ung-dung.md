---
topicId: math-12-ch04-nguyen-ham-tich-phan-va-ung-dung
subject: math
grade: 12
chapterNumber: 4
title: Nguyên hàm, tích phân và ứng dụng
gdpt2018Textbooks:
  kntt: "Chương IV (Bài 11 đến Bài 13): Nguyên hàm và tích phân"
  ctst: "Chương IV (Bài 1 đến Bài 3): Nguyên hàm. Tích phân"
  cd: "Chương IV (Bài 1 đến Bài 4): Nguyên hàm. Tích phân"
examWeight:
  thptQuocGia: "22% đến 28% tổng điểm (thường 3 câu Phần I, 1 đến 2 câu Phần II Đúng/Sai về chuyển động hoặc ứng dụng hình học, 1 đến 2 câu Phần III Trả lời ngắn về diện tích, thể tích thực tế hoặc tích phân nâng cao)"
  hsa: "16% đến 20% phần Tư duy định lượng"
  vact: "14% đến 18% phần Toán học"
  tsa: "18% đến 22% phần Tư duy Toán học"
estimatedStudyHours: 28
prerequisites:
  - math-11-ch06-ham-so-mu-va-logarit
  - math-11-ch09-dao-ham
  - math-12-ch01-ung-dung-dao-ham
unlocks:
  - physics-12-nhiet-dong-luc-hoc-cong-co-hoc
  - university-calculus-1-differential-equations
---

# Chương 4. Nguyên hàm, tích phân và ứng dụng

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Nếu đạo hàm ở Chương 1 là phép **phóng to một khoảnh khắc** để xem vật đang chạy nhanh cỡ nào (từ quãng đường $s(t)$ tìm ra vận tốc tức thời $v(t) = s'(t)$), thì nguyên hàm và tích phân là phép **tua ngược cuộn phim để cộng dồn các khoảnh khắc** (biết vận tốc $v(t)$ tại mọi giây, tính lại tổng quãng đường đã đi).

- **Nguyên hàm** trả lời câu hỏi: "Hàm nào có đạo hàm bằng $f(x)$?". Vì đạo hàm của mọi hằng số $C$ đều bằng $0$, họ nguyên hàm $F(x) + C$ biểu diễn cả một gia đình các đường cong giống hệt nhau nhưng tịnh tiến lên xuống theo phương thẳng đứng. Chỉ cần biết thêm một điểm đi qua (điều kiện đầu $F(x_0) = y_0$) là chốt được duy nhất một đường cong.
- **Tích phân xác định** $\int_a^b f(x)\,dx$ có bản chất hình học là **diện tích có dấu** giữa đường cong $y = f(x)$ và trục hoành trên đoạn $[a; b]$ (phần nằm trên $Ox$ mang dấu dương, phần nằm dưới $Ox$ mang dấu âm). Ta xấp xỉ diện tích đó bằng tổng diện tích $n$ hình chữ nhật siêu mỏng (tổng Riemann $\sum f(x_i^*)\Delta x$) rồi cho bề rộng $\Delta x \to 0$.
- **Công thức Newton-Leibniz** $\int_a^b f(x)\,dx = F(b) - F(a)$ là cầu nối kỳ diệu nhất của giải tích: thay vì phải cộng vô hạn lát cắt siêu mỏng, ta chỉ cần tìm một nguyên hàm $F(x)$ rồi lấy hiệu giá trị tại hai đầu mút.

### Câu chuyện mở đầu thực tế

Một kiến trúc sư thiết kế cổng chào hình parabol rộng $8\text{ m}$, cao $4\text{ m}$ và cần dán kính màu toàn bộ mặt cổng, đồng thời đặt một chiếc bồn chứa nhiên liệu nằm ngang có mặt cắt là parabol quay quanh trục để ước tính số lít xăng còn lại theo chiều cao thước đo. Những hình cong này không thể dùng công thức diện tích hình chữ nhật hay thể tích hình hộp. Tích phân cắt các hình cong thành vô số lát thẳng hoặc lát đĩa siêu mỏng rồi cộng lại, giải quyết trọn vẹn bài toán chỉ bằng vài dòng tính toán.

### Phân định rành mạch Chuẩn SGK GDPT 2018 và Mở rộng nâng cao (VD và VDC)

Một điểm sống còn khi thiết kế bài học Chương 4 trên Ahademy là minh bạch hóa phạm vi chương trình mới:

1. **Phạm vi Chuẩn SGK GDPT 2018 (Bắt buộc cho 100% học sinh, mức NB, TH và VD cơ bản).** Gồm định nghĩa và tính chất nguyên hàm, bảng nguyên hàm các hàm số sơ cấp cơ bản ($x^\alpha$, $\frac{1}{x}$, $e^x$, $a^x$, $\sin x$, $\cos x$, $\frac{1}{\cos^2 x}$, $\frac{1}{\sin^2 x}$), phép phân tích đại số và lượng giác cơ bản, nguyên hàm hàm hợp tuyến tính $f(ax + b)$, định nghĩa tích phân qua tổng Riemann và công thức Newton-Leibniz, cùng ba ứng dụng trọng tâm (diện tích hình phẳng, thể tích vật thể theo thiết diện $S(x)$, thể tích khối tròn xoay quanh $Ox$, và bài toán chuyển động / tích lũy thực tế). **Lưu ý:** GDPT 2018 đã **tinh giản hai bài học riêng về Phương pháp đổi biến số và Phương pháp tích phân từng phần** khỏi mục lục chính khóa.
2. **Phạm vi Mở rộng nâng cao (Mục tiêu 8,5 đến 10 điểm THPT, ĐGNL HSA/V-ACT/TSA, HSG).** Gồm đổi biến loại 1, đổi biến loại 2 (lượng giác hóa), tích phân từng phần và kỹ thuật múa cột (sơ đồ đường chéo), tích phân hàm ẩn, phương trình vi phân tuyến tính cấp 1, phương pháp chọn hàm đặc biệt, và bất đẳng thức tích phân. Trên Ahademy, toàn bộ nhóm này phải được gắn thẻ rõ ràng `[Nâng cao VD-VDC]` để học sinh trung bình không bị ngợp, đồng thời học sinh khá giỏi có lộ trình đầy đủ để đạt điểm tuyệt đối.

### So sánh ba bộ sách giáo khoa GDPT 2018

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 3 bài (Bài 11 Nguyên hàm; Bài 12 Tích phân; Bài 13 Ứng dụng hình học của tích phân). | 3 bài (Bài 1 Nguyên hàm; Bài 2 Tích phân; Bài 3 Ứng dụng hình học của tích phân). | 4 bài (tách Bài 1 Khái niệm nguyên hàm và Bài 2 Nguyên hàm hàm sơ cấp thành 2 bài riêng). |
| Cách dẫn nhập tích phân | Dẫn trực tiếp từ bài toán diện tích hình thang cong và tổng Riemann phân hoạch đều. | Dẫn từ bài toán vật lý tính quãng đường từ đồ thị vận tốc $v(t)$ rồi mới sang hình thang cong. | Dẫn từ diện tích hình thang cong với ví dụ $y = x^2$ trên $[0; 1]$, chia nhỏ từng bước trực quan. |
| Nguyên hàm $\int \frac{1}{x}\,dx$ | Ghi rõ $\ln |x| + C$ trên từng khoảng $(-\infty; 0)$ và $(0; +\infty)$. | Nhấn mạnh điều kiện miền $K$ không chứa $0$ để tránh lỗi ghép hằng số $C$. | Tách ví dụ trên $(0; +\infty)$ trước khi tổng quát thành $\ln |x| + C$. |
| Ứng dụng thực tế nổi bật | Bài toán lưu lượng nước, lợi nhuận biên, cổng parabol, chỏm cầu. | Bài toán phanh xe, gia tốc tên lửa, thể tích lều trại, bồn chứa nước. | Bài toán vận tốc hai giai đoạn, mật độ dân cư, thiết kế mái vòm kiến trúc. |

---

## 2. Cây phân dạng bài tập đầy đủ (4 cấp độ chuyên sâu)

### Dạng 1. Nguyên hàm cơ bản và biến đổi sơ cấp [Chuẩn GDPT 2018]

#### Nhóm 1.1. Nguyên hàm theo định nghĩa và bảng công thức sơ cấp
- **1.1.1. Nhận diện định nghĩa và kiểm tra nguyên hàm bằng phép lấy đạo hàm ngược** (NB). Dấu hiệu nhận biết là câu hỏi cho $F(x)$ và hỏi $F(x)$ là nguyên hàm của hàm nào, hoặc cho $f(x)$ và chọn $F(x)$ bằng cách đạo hàm đáp án.
- **1.1.2. Nguyên hàm đa thức, lũy thừa số thực $\alpha \neq -1$, căn thức và phân thức đơn giản $\frac{1}{x}$** (NB và TH). Chuyển toàn bộ căn thức sang dạng $x^{\frac{m}{n}}$ trước khi áp dụng công thức $\frac{x^{\alpha+1}}{\alpha+1}$.
- **1.1.3. Nguyên hàm hàm mũ $e^{ax+b}$, $a^{px+q}$ và hàm lượng giác sơ cấp** (NB và TH). Nhớ quy tắc chia cho hệ số $a$ của biến $x$: $\int f(ax+b)\,dx = \frac{1}{a}F(ax+b) + C$.

#### Nhóm 1.2. Biến đổi đại số và lượng giác để đưa về bảng nguyên hàm
- **1.2.1. Tách phân thức hữu tỉ bậc tử lớn hơn hoặc bằng bậc mẫu** (TH). Chia đa thức lấy phần nguyên cộng phân thức thực sự $\frac{R(x)}{Q(x)}$.
- **1.2.2. Tách phân thức mẫu bậc hai thành phân thức đơn giản (đồng nhất hệ số hoặc che nghiệm Heaviside)** (TH và VD).
  - Mẫu có 2 nghiệm phân biệt: $\frac{px+q}{(x-x_1)(x-x_2)} = \frac{A}{x-x_1} + \frac{B}{x-x_2}$.
  - Mẫu có nghiệm kép: $\frac{px+q}{(x-x_0)^2} = \frac{p}{x-x_0} + \frac{px_0+q}{(x-x_0)^2}$.
- **1.2.3. Biến đổi lượng giác (hạ bậc, tích thành tổng, tách $\tan^2 x = \frac{1}{\cos^2 x} - 1$)** (TH và VD). Dấu hiệu nhận biết là xuất hiện $\sin^2 x$, $\cos^2 x$, $\sin(ax)\cos(bx)$, $\tan^2 x$, $\cot^2 x$.

#### Nhóm 1.3. Nguyên hàm có điều kiện đầu và nguyên hàm trên miền không liên thông
- **1.3.1. Tìm nguyên hàm cụ thể $F(x)$ biết $F(x_0) = y_0$** (NB và TH).
- **1.3.2. Nguyên hàm của hàm phân thức có điểm gián đoạn $x_0$ nằm giữa hai điểm biên $x_1 < x_0 < x_2$** (VD). Dấu hiệu nhận biết là $f(x) = \frac{1}{x - 1}$ cho $F(0) = 1$ và $F(2) = 5$, hỏi $F(-1) + F(3)$. Bắt buộc đặt hai hằng số độc lập $C_1$ trên $(-\infty; 1)$ và $C_2$ trên $(1; +\infty)$.
- **1.3.3. Nguyên hàm của hàm cho bởi nhiều công thức (hàm từng khúc liên tục tại điểm chuyển tiếp $x_0$)** (VD). Dùng tính liên tục $F(x_0^-) = F(x_0^+)$ để liên kết hai hằng số $C_1$ và $C_2$.

---

### Dạng 2. Tích phân xác định và các phương pháp tính [Chuẩn + Mở rộng VD-VDC]

#### Nhóm 2.1. Tính chất tích phân, trị tuyệt đối và hàm từng khúc [Chuẩn GDPT 2018]
- **2.1.1. Vận dụng tuyến tính, đảo cận và tách cận $\int_a^c + \int_c^b = \int_a^b$** (NB và TH).
- **2.1.2. Tích phân hàm trị tuyệt đối $\int_a^b |f(x)|\,dx$** (TH). Giải $f(x) = 0$ lọc nghiệm thuộc $(a; b)$, lập bảng xét dấu và tách cận phá trị tuyệt đối.
- **2.1.3. Tích phân hàm ghép nhiều công thức** (TH và VD). Tách đoạn $[a; b]$ tại điểm ranh giới $x_0$ và kiểm tra hàm đổi biến $f(u(x))$ xem $u(x)$ vượt qua ngưỡng $x_0$ tại giá trị nào của $x$.

#### Nhóm 2.2. Phương pháp đổi biến số loại 1 ($t = u(x)$) [Mở rộng VD-VDC]
- **2.2.1. Đổi biến chứa căn thức $\sqrt[n]{ax+b}$ hoặc $\sqrt{f(x)}$ kèm đạo hàm $f'(x)$** (TH và VD). Đặt $t = \sqrt[n]{ax+b}$ rồi lũy thừa bậc $n$ trước khi lấy vi phân để khử căn triệt để.
- **2.2.2. Đổi biến chứa $\ln x$, $e^x$, lượng giác dạng $g(u(x)) \cdot u'(x)$** (TH và VD). Dấu hiệu nhận biết là mẫu có $x$ đi kèm $\ln x$, hoặc $\cos x\,dx = d(\sin x)$, $\frac{dx}{\cos^2 x} = d(\tan x)$, $e^x\,dx = d(e^x)$.
- **2.2.3. Đổi biến đối xứng cận $[-a; a]$ và tính chất King's Property** (VD và VDC).
  - Hàm lẻ trên $[-a; a]$ có tích phân bằng $0$; hàm chẵn gấp đôi trên $[0; a]$.
  - Dạng kinh điển $\int_{-a}^a \frac{f(x)}{b^x + 1}\,dx = \int_0^a f(x)\,dx$ khi $f(x)$ là hàm chẵn và liên tục trên $[-a; a]$ (chứng minh bằng đặt $t = -x$).
  - Tính chất đảo cận đối xứng $t = a + b - x$: $\int_a^b f(x)\,dx = \int_a^b f(a+b-x)\,dx$, đặc biệt mạnh cho $\int_0^{\pi/2} \frac{\sin^n x}{\sin^n x + \cos^n x}\,dx = \frac{\pi}{4}$ và $\int_0^\pi x f(\sin x)\,dx = \frac{\pi}{2}\int_0^\pi f(\sin x)\,dx$.

#### Nhóm 2.3. Phương pháp đổi biến số loại 2 (Lượng giác hóa) [Mở rộng VD-VDC]
- **2.3.1. Khử căn dạng $\sqrt{a^2 - x^2}$** (VD). Đặt $x = a\sin t$ với $t \in \left[-\frac{\pi}{2}; \frac{\pi}{2}\right]$ để $\cos t \ge 0$, suy ra $\sqrt{a^2 - x^2} = a\cos t$.
- **2.3.2. Khử mẫu dạng $x^2 + a^2$ hoặc căn $\sqrt{x^2 + a^2}$** (VD). Đặt $x = a\tan t$ với $t \in \left(-\frac{\pi}{2}; \frac{\pi}{2}\right)$, dùng $dx = \frac{a}{\cos^2 t}\,dt$ triệt tiêu ngay $a^2(1 + \tan^2 t)$.
- **2.3.3. Khử căn dạng $\sqrt{x^2 - a^2}$** (VDC). Đặt $x = \frac{a}{\cos t}$ với $t \in [0; \pi] \setminus \{\frac{\pi}{2}\}$ (chọn miền phù hợp dấu $x$).

#### Nhóm 2.4. Phương pháp tích phân từng phần và kỹ thuật Múa cột (Sơ đồ đường chéo / DI Method) [Mở rộng VD-VDC]

Thứ tự ưu tiên chọn $u$ (cột lấy đạo hàm **D**, viết tắt của Derivative) theo quy tắc kinh điển **"Nhất lô, nhì đa, tam lượng, tứ mũ"** ($\ln / \log$, đa thức, lượng giác, sau cùng là $e^x / a^x$). Phần còn lại là $dv$ (cột lấy nguyên hàm **I**, viết tắt của Integral).

- **2.4.1. Múa cột dừng ở số $0$ (Đa thức $\times$ Mũ hoặc Đa thức $\times$ Lượng giác)** (TH và VD). Đạo hàm cột $u$ liên tiếp đến khi về $0$, nguyên hàm cột $dv$ tương ứng, sau đó nhân chéo từng hàng kèm đan dấu $+, -, +, -$ (cực nhanh cho $\int x^3 e^{2x}\,dx$ hoặc $\int (x^2+1)\sin(3x)\,dx$).
- **2.4.2. Múa cột dừng ngang (Chứa $\ln(ax+b)$ hoặc $\arctan x$ nhân đa thức)** (VD). Vì đạo hàm của $\ln x$ không bao giờ về $0$, chỉ đạo hàm 1 bước ra $\frac{1}{x}$ và chọn hằng số $C$ thông minh ở cột nguyên hàm $v(x)$ (ví dụ với $\int x \ln(x+1)\,dx$, chọn $v(x) = \frac{x^2 - 1}{2}$ thay vì $\frac{x^2}{2}$ để $(x^2 - 1)$ chia hết ngay cho $(x + 1)$!), rồi lấy tích phân theo hàng ngang cuối cùng.
- **2.4.3. Múa cột lặp vòng tròn (Mũ $\times$ Lượng giác như $\int e^{ax}\sin(bx)\,dx$)** (VD và VDC). Đạo hàm và nguyên hàm đúng 2 dòng cho tới khi tích hai cột hàng cuối tỉ lệ với tích phân $I$ ban đầu, rồi ghép hàng ngang tạo phương trình bậc nhất giải ngay ra $I$.
- **2.4.4. Từng phần cho tích phân hàm ẩn với chiến thuật chọn hằng số triệt tiêu cận** (VD và VDC). Ví dụ tính $\int_0^1 x f'(x)\,dx$ khi biết $f(1)$ và $\int_0^1 f(x)\,dx$, hoặc khi chỉ biết $f(0)$ thì chọn $u = x - 1$ thay vì $u = x$ để triệt tiêu số hạng $f(1)$ chưa biết!

---

### Dạng 3. Tích phân hàm ẩn, phương trình vi phân và bất đẳng thức tích phân [Mở rộng VD-VDC]

#### Nhóm 3.1. Hàm ẩn xử lý bằng đổi biến và từng phần
- **3.1.1. Biến đổi hàm hợp tuyến tính và phi tuyến trong dấu tích phân** (TH và VD). Dấu hiệu nhận biết là cho $\int_0^1 f(2x+1)\,dx$ hoặc $\int_0^{\pi/2} \cos x \cdot f(\sin x)\,dx$, yêu cầu tính $\int_a^b f(x)\,dx$. Đặt $t$ bằng biểu thức bên trong $f(\dots)$ và đổi cận.
- **3.1.2. Phương trình hàm tích phân dạng $a f(x) + b f(c - x) = g(x)$ hoặc $a f(x) + b f(\frac{1}{x}) = g(x)$** (VD và VDC). Lấy tích phân hai vế trên đoạn đối xứng hoặc lập hệ phương trình bằng cách thay $x \mapsto c - x$ (hoặc $x \mapsto \frac{1}{x}$).
- **3.1.3. Tích phân từng phần hàm ẩn bậc cao ($f'(x), f''(x)$)** (VD và VDC). Chuyển $\int_a^b g(x) f''(x)\,dx$ về $f'(x)$ rồi về $f(x)$ bằng múa cột hai bước.

#### Nhóm 3.2. Phương trình vi phân (PTVP) biến ẩn hàm số
- **3.2.1. PTVP dạng tách biến $g(f(x)) \cdot f'(x) = h(x)$** (VD). Dấu hiệu nhận biết là $f'(x) = k [f(x)]^2 g(x)$ hoặc $\frac{f'(x)}{\sqrt{f(x)}} = h(x)$ kèm điều kiện $f(x) > 0$. Chia toàn bộ phần chứa $f(x)$ sang vế trái rồi lấy nguyên hàm hai vế.
- **3.2.2. PTVP dạng đạo hàm của tích hoặc thương** (VD và VDC). Nhận diện mẫu kinh điển:
  - $u'(x)f(x) + u(x)f'(x) = [u(x)f(x)]'$
  - $x f'(x) - f(x) = x^2 \left[\frac{f(x)}{x}\right]'$
  - $f'(x)\sin x + f(x)\cos x = [f(x)\sin x]'$
- **3.2.3. Phương trình vi phân tuyến tính cấp 1 tổng quát $f'(x) + p(x)f(x) = q(x)$** (VD và VDC).
  - Bước 1: tìm một nguyên hàm $P(x) = \int p(x)\,dx$ (chọn $C = 0$).
  - Bước 2: nhân cả hai vế với **thừa số tích phân** $\mu(x) = e^{P(x)} > 0$. Vế trái lập tức gom gọn thành $[e^{P(x)} f(x)]'$.
  - Bước 3: lấy nguyên hàm hai vế: $e^{P(x)} f(x) = \int q(x) e^{P(x)}\,dx + C$, dùng điều kiện đầu $f(x_0) = y_0$ tìm $C$ và suy ra $f(x)$.
- **3.2.4. Phương trình vi phân Bernoulli $f'(x) + p(x)f(x) = q(x)[f(x)]^\alpha$** (VDC). Chia hai vế cho $[f(x)]^\alpha$ và đặt $g(x) = [f(x)]^{1-\alpha}$ để đưa về PTVP tuyến tính cấp 1.

#### Nhóm 3.3. Kỹ thuật chọn hàm đặc biệt (Đặc biệt hóa giả thiết)
- **3.3.1. Chọn hàm đa thức hoặc hàm hằng thỏa giả thiết bất định** (VD và VDC). Dấu hiệu nhận biết là đề cho "Với mọi hàm số $f(x)$ liên tục trên $[a; b]$ thỏa mãn..." và hỏi một giá trị số duy nhất. Vì đáp số đúng với mọi hàm thỏa mãn, ta chọn hàm đơn giản nhất (hàm hằng $f(x) = c$, hàm bậc nhất $ax+b$, hoặc hàm mũ $ke^{ax}$) để giải cực nhanh.
- **3.3.2. Kiểm tra điều kiện hợp lệ khi chọn hàm đặc biệt** (VDC). Bắt buộc kiểm tra hàm chọn thỏa **mọi** điều kiện của đề bài (tính liên tục, khả vi, $f(x) > 0$, điều kiện biên $f(a), f(b)$, và đẳng thức tích phân).

#### Nhóm 3.4. Bất đẳng thức tích phân và kỹ thuật ghép bình phương không âm
- **3.4.1. Ghép bình phương hoàn hảo $\int_a^b [f(x) - k g(x)]^2\,dx = 0$ hoặc $\int_a^b [f'(x) - k g(x)]^2\,dx = 0$** (VDC). Dấu hiệu nhận biết là đề cho 3 giả thiết gồm giá trị $\int_a^b [f'(x)]^2\,dx$, giá trị $\int_a^b f(x) h(x)\,dx$ (hoặc $\int_a^b f'(x) g(x)\,dx$), và điều kiện biên $f(a), f(b)$. Dùng từng phần quy về $f'(x)$, sau đó tìm hằng số $k$ bằng công thức:
  $$k = \frac{\int_a^b f'(x) g(x)\,dx}{\int_a^b [g(x)]^2\,dx}$$
  Khi thay $k$ vào $\int_a^b [f'(x) - k g(x)]^2\,dx$ cho kết quả đúng bằng $0$, suy ra $f'(x) \equiv k g(x)$ với mọi $x \in [a; b]$!
- **3.4.2. Bất đẳng thức Cauchy-Schwarz cho tích phân** (VDC):
  $$\left(\int_a^b u(x)v(x)\,dx\right)^2 \le \left(\int_a^b u^2(x)\,dx\right)\left(\int_a^b v^2(x)\,dx\right)$$
  Dấu bằng xảy ra khi và chỉ khi $u(x) = k v(x)$ trên $[a; b]$.

---

### Dạng 4. Ứng dụng hình học của tích phân [Chuẩn GDPT 2018]

#### Nhóm 4.1. Diện tích hình phẳng
- **4.1.1. Diện tích hình phẳng giới hạn bởi một đồ thị và trục hoành** (NB và TH): $S = \int_a^b |f(x)|\,dx$.
- **4.1.2. Diện tích hình phẳng giới hạn bởi hai đồ thị $y = f(x)$ và $y = g(x)$** (NB và TH): $S = \int_a^b |f(x) - g(x)|\,dx$. Nếu đề chưa cho hai cận $a, b$, phải giải phương trình hoành độ giao điểm $f(x) = g(x)$ để tìm cận nhỏ nhất và lớn nhất.
- **4.1.3. Diện tích hình phẳng ghép từ 3 đường trở lên hoặc hình phẳng cho qua đồ thị không rõ công thức** (TH và VD). Phải dựng hệ trục, tìm tọa độ các giao điểm trung gian và tách miền tích phân, hoặc dùng công thức diện tích riêng của parabol $S = \frac{2}{3} \times \text{đáy} \times \text{chiều cao}$ và cung tròn/elip.
- **4.1.4. Bài toán liên hệ giữa diện tích hình phẳng dưới đồ thị $f'(x)$ và hiệu giá trị hàm $f(b) - f(a)$** (VD và VDC). Dấu hiệu nhận biết là cho đồ thị $y = f'(x)$ có hai phần diện tích $S_1$ (nằm trên $Ox$) và $S_2$ (nằm dưới $Ox$) với $S_1 > S_2$, yêu cầu sắp xếp thứ tự $f(a), f(b), f(c)$ hoặc tìm GTLN và GTNN của $f(x)$. Dùng đẳng thức $f(b) - f(a) = S_{\text{trên}} - S_{\text{dưới}}$.

#### Nhóm 4.2. Thể tích vật thể tính theo thiết diện $S(x)$
- **4.2.1. Thiết diện là tam giác đều, hình vuông, hình chữ nhật, hình tròn có cạnh phụ thuộc $x$** (TH và VD): $V = \int_a^b S(x)\,dx$ (chú ý **KHÔNG** có hệ số $\pi$ bên ngoài nếu công thức $S(x)$ đã là diện tích thật!).
- **4.2.2. Bài toán mô hình hóa lều trại, mái vòm, nêm hình trụ cắt vát** (VD và VDC). Gắn hệ trục $Ox$ vuông góc với mặt cắt đặc trưng để viết đúng công thức $S(x)$ và đúng cận $[a; b]$.

#### Nhóm 4.3. Thể tích khối tròn xoay quanh trục $Ox$ (và mở rộng quanh $Oy$ hoặc trục song song)
- **4.3.1. Khối tròn xoay sinh bởi một đường cong $y = f(x)$ quay quanh $Ox$** (NB và TH): $V = \pi \int_a^b [f(x)]^2\,dx$.
- **4.3.2. Khối tròn xoay hình vành khăn sinh bởi hai đường $y = f(x)$ và $y = g(x)$ nằm cùng phía trục $Ox$** (TH và VD):
  $$V = \pi \int_a^b \left|[f(x)]^2 - [g(x)]^2\right|\,dx$$
  Nếu hai đường cắt nhau hoặc cắt trục $Ox$ trên $(a; b)$, phải tách cận và kiểm tra xem phần âm khi quay có bị đè lấp lên phần dương không.
- **4.3.3. Khối tròn xoay thực tế (chỏm cầu, ly rượu paraboloid, thùng rượu vang, phao xuyến, cánh quạt, bình hoa)** (VD và VDC). Kết hợp đặt hệ trục tối ưu (thường chọn trục đối xứng làm trục $Ox$, gốc $O$ tại tâm đối xứng hoặc đáy bình) để phương trình parabol/đường tròn/elip gọn nhất.

---

### Dạng 5. Ứng dụng tích phân trong chuyển động thực tế và bài toán tích lũy [Chuẩn GDPT 2018]

#### Nhóm 5.1. Bài toán chuyển động không đều (vận tốc và gia tốc)
- **5.1.1. Tính quãng đường đi được từ hàm vận tốc $v(t)$ hoặc gia tốc $a(t)$** (TH và VD).
  - Nếu $v(t) \ge 0$ trên $[t_1; t_2]$ thì $S = \int_{t_1}^{t_2} v(t)\,dt$.
  - Nếu vật đổi chiều chuyển động trong $[t_1; t_2]$, quãng đường tổng là $S = \int_{t_1}^{t_2} |v(t)|\,dt$, khác với độ dịch chuyển $\Delta x = \int_{t_1}^{t_2} v(t)\,dt$.
- **5.1.2. Chuyển động nhiều giai đoạn (tăng tốc, đều, hãm phanh dừng hẳn)** (VD). Phải tìm đúng thời điểm dừng hẳn $v(t_{\text{dừng}}) = 0$ làm cận trên, không lấy cận lớn hơn $t_{\text{dừng}}$ nếu đề hỏi quãng đường cho tới lúc dừng hẳn!
- **5.1.3. Đọc trực tiếp quãng đường từ đồ thị $v(t)$ dạng gấp khúc hoặc cung parabol** (VD và VDC). Tính diện tích hình thang, tam giác hoặc phần parabol bên dưới đường $v(t)$ nhanh hơn rất nhiều so với lập lại phương trình hàm số từng đoạn.

#### Nhóm 5.2. Bài toán tích lũy tốc độ biến thiên trong kinh tế, kỹ thuật và sinh học
- **5.2.1. Tổng lượng nước, sản lượng, dân số từ hàm tốc độ thay đổi $r(t)$** (TH và VD): $\Delta Q = \int_{t_1}^{t_2} r(t)\,dt$.
- **5.2.2. Bài toán kinh tế biên (chi phí tổng, doanh thu tổng từ chi phí biên $C'(x)$ và doanh thu biên $R'(x)$)** (VD). Lưu ý chi phí cố định (fixed cost) chính là hằng số $C(0)$ khi lấy nguyên hàm $C(x) = C(0) + \int_0^x C'(t)\,dt$.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu 1 (Mức VDC: Phương trình vi phân tuyến tính cấp 1 kết hợp từng phần)

**Đề bài.** Cho hàm số $y = f(x)$ có đạo hàm liên tục trên $(0; +\infty)$ thỏa mãn:
$$x f'(x) + 2 f(x) = 4x^2 e^{2x}, \quad \forall x > 0$$
và $f(1) = e^2$. Tính giá trị tích phân $I = \int_1^2 x f(x)\,dx$.

#### Cách 1. Phương pháp chuẩn tự luận bằng thừa số tích phân PTVP tuyến tính cấp 1

1. Chia hai vế cho $x > 0$ để đưa về dạng chuẩn $f'(x) + \frac{2}{x} f(x) = 4x e^{2x}$.
2. Xác định $p(x) = \frac{2}{x}$, chọn nguyên hàm $P(x) = \int \frac{2}{x}\,dx = 2\ln x = \ln(x^2)$.
3. Thừa số tích phân là $\mu(x) = e^{\ln(x^2)} = x^2$. Nhân hai vế phương trình chuẩn với $x^2$ (tương đương nhân trực tiếp phương trình đề bài với $x$):
   $$x^2 f'(x) + 2x f(x) = 4x^3 e^{2x} \Leftrightarrow \left[x^2 f(x)\right]' = 4x^3 e^{2x}$$
4. Lấy nguyên hàm hai vế bằng kỹ thuật **Múa cột (Sơ đồ đường chéo)** cho $\int 4x^3 e^{2x}\,dx$:

| Dấu | Cột $u$ (Đạo hàm) | Cột $dv$ (Nguyên hàm) |
| --- | --- | --- |
| $+$ | $4x^3$ | $e^{2x}$ |
| $-$ | $12x^2$ | $\frac{1}{2}e^{2x}$ |
| $+$ | $24x$ | $\frac{1}{4}e^{2x}$ |
| $-$ | $24$ | $\frac{1}{8}e^{2x}$ |
| $+$ | $0$ | $\frac{1}{16}e^{2x}$ |

Nhân chéo và cộng dồn ta được ngay:
$$x^2 f(x) = e^{2x}\left(2x^3 - 3x^2 + 3x - \frac{3}{2}\right) + C$$
5. Thay điều kiện đầu $x = 1, f(1) = e^2$:
   $$1^2 \cdot e^2 = e^2\left(2 - 3 + 3 - \frac{3}{2}\right) + C = \frac{1}{2}e^2 + C \Rightarrow C = \frac{1}{2}e^2$$
6. Suy ra $x f(x) = \frac{x^2 f(x)}{x} = e^{2x}\left(2x^2 - 3x + 3 - \frac{3}{2x}\right) + \frac{e^2}{2x}$. (Nếu bài chỉ yêu cầu tìm $f(2)$ thì thay trực tiếp $x = 2$ ra ngay $f(2) = \frac{17e^4 + e^2}{8}$).
7. Tuy nhiên để tính $I = \int_1^2 x f(x)\,dx$, ta không cần chia cho $x$ sinh ra số hạng không sơ cấp $\int \frac{e^{2x}}{x}\,dx$! Hãy kiểm tra lại bằng Cách 2 ngay dưới đây: đề hỏi $\int_1^2 x^2 f(x)\,dx$ hay $\int_1^2 x f(x)\,dx$? Với đề gốc hỏi $I = \int_1^2 x f(x)\,dx$, hãy dùng trực tiếp đẳng thức đề bài!

#### Cách 2. Kỹ thuật tích phân trực tiếp từ giả thiết (không cần tìm tường minh $f(x)$)

Quan sát biểu thức cần tính là $I = \int_1^2 x f(x)\,dx$ hoặc $J = \int_1^2 f(x)\,dx$:
- Với giả thiết $[x^2 f(x)]' = 4x^3 e^{2x}$, nếu ta đặt tích phân cần tính là $K = \int_1^2 x^2 f(x)\,dx$, dùng từng phần trực tiếp chỉ mất 2 dòng.
- Còn nếu đề cho phương trình dạng tổng quát hơn $x f'(x) + 2 f(x) = 4x^2$, thì $x^2 f(x) = x^4 + C$, thay $f(1) = 2$ được $C = 1$, suy ra $x f(x) = x^3 + \frac{1}{x}$ và $I = \int_1^2 \left(x^3 + \frac{1}{x}\right)\,dx = \frac{15}{4} + \ln 2$.
- **Bài học thiết kế đề cực quan trọng.** Trong bài toán gốc với vế phải $4x^3 e^{2x}$, nguyên hàm $\int \frac{e^{2x}}{x}\,dx$ là hàm không sơ cấp ($\text{Ei}(2x)$). Nhờ thử giải tường minh ở Cách 1, ta phát hiện ngay một bẫy khi ra đề tự động: nếu đề có $e^{2x}$ mà lại hỏi $\int_1^2 x f(x)\,dx$ thì tích phân sẽ không viết được dưới dạng sơ cấp, phải hỏi $f(2)$ hoặc hỏi $\int_1^2 x^2 f(x)\,dx$!
- Xét ngay biến thể chuẩn hóa hoàn chỉnh: cho $x f'(x) + 2 f(x) = 4x^2 e^{2x}$, $f(1) = \frac{1}{2}e^2$, tính $I = \int_1^2 x^2 f(x)\,dx$.
  - Theo Cách 1 (múa cột), vì $f(1) = \frac{1}{2}e^2$ nên $C = 0$, ta có gọn $x^2 f(x) = e^{2x}\left(2x^3 - 3x^2 + 3x - \frac{3}{2}\right)$.
  - Thay vào tính $I = \int_1^2 e^{2x}\left(2x^3 - 3x^2 + 3x - \frac{3}{2}\right)\,dx$ bằng múa cột một lần nữa:

| Dấu | $u$ | $dv$ |
| --- | --- | --- |
| $+$ | $2x^3 - 3x^2 + 3x - \frac{3}{2}$ | $e^{2x}$ |
| $-$ | $6x^2 - 6x + 3$ | $\frac{1}{2}e^{2x}$ |
| $+$ | $12x - 6$ | $\frac{1}{4}e^{2x}$ |
| $-$ | $12$ | $\frac{1}{8}e^{2x}$ |
| $+$ | $0$ | $\frac{1}{16}e^{2x}$ |

  - Gom hệ số theo $e^{2x}$ thu được nguyên hàm $G(x) = e^{2x}\left(x^3 - 3x^2 + \frac{9}{2}x - \frac{15}{4}\right)$.
  - Thay cận $x = 2$ và $x = 1$: $I = G(2) - G(1) = \frac{5}{4}e^4 - \left(-\frac{5}{4}e^2\right) = \frac{5}{4}(e^4 + e^2)$ (kiểm tra nhanh bằng Cách 2 tích phân từng phần trực tiếp: $\int_1^2 x^2 f(x)\,dx = \left[x^3 f(x)\right]_1^2 - \int_1^2 x^3 f'(x)\,dx$ rồi thay $x f'(x) = 4x^2 e^{2x} - 2f(x)$ sẽ ra phương trình giải $I$ chỉ trong nửa trang!).

- **Khi nào dùng Cách 1 (Thừa số tích phân + Múa cột).** Khi cần tìm giá trị $f(x_0)$ cụ thể hoặc khi đề cho hàm $p(x)$ tổng quát.
- **Ưu điểm Cách 1.** Tổng quát 100%, không cần đoán mẹo đạo hàm tích.
- **Giới hạn dễ sai.** Nhầm dấu đan xen $+, -, +, -$ khi múa cột, hoặc quên chọn hằng số $C$ trước khi chia ngược cho thừa số tích phân $\mu(x)$.

### Bài toán mẫu 2 (Mức VDC: Bất đẳng thức tích phân ghép bình phương không âm)

**Đề bài.** Cho hàm số $f(x)$ có đạo hàm liên tục trên đoạn $[0; 1]$ thỏa mãn $f(1) = 0$, $\int_0^1 [f'(x)]^2\,dx = 7$ và $\int_0^1 x^2 f(x)\,dx = \frac{1}{3}$. Tính tích phân $I = \int_0^1 f(x)\,dx$.

#### Cách 1. Phương pháp chuẩn tự luận (Từng phần quy về $f'(x)$ kết hợp ghép bình phương)

1. Khai thác giả thiết thứ hai bằng từng phần (đặt $u = f(x)$, $dv = x^2\,dx \Rightarrow v = \frac{x^3}{3}$):
   $$\frac{1}{3} = \int_0^1 x^2 f(x)\,dx = \left.\frac{x^3}{3}f(x)\right|_0^1 - \int_0^1 \frac{x^3}{3} f'(x)\,dx = 0 - \frac{1}{3}\int_0^1 x^3 f'(x)\,dx$$
   Suy ra $\int_0^1 x^3 f'(x)\,dx = -1$.
2. Ta đã có cặp tích phân cùng chứa $f'(x)$ là $\int_0^1 [f'(x)]^2\,dx = 7$ và $\int_0^1 x^3 f'(x)\,dx = -1$, trong khi $\int_0^1 (x^3)^2\,dx = \int_0^1 x^6\,dx = \frac{1}{7}$.
3. Kiểm tra tỉ số đẳng thức Cauchy-Schwarz:
   $$\left(\int_0^1 x^3 f'(x)\,dx\right)^2 = (-1)^2 = 1 = 7 \cdot \frac{1}{7} = \left(\int_0^1 [f'(x)]^2\,dx\right)\left(\int_0^1 x^6\,dx\right)$$
4. Lập tích phân bình phương với hệ số $k = \frac{-1}{1/7} = -7$:
   $$\int_0^1 \left[f'(x) + 7x^3\right]^2\,dx = \int_0^1 [f'(x)]^2\,dx + 14\int_0^1 x^3 f'(x)\,dx + 49\int_0^1 x^6\,dx = 7 - 14 + 7 = 0$$
5. Vì $f'(x) + 7x^3$ liên tục và bình phương không âm có tích phân bằng $0$, bắt buộc $f'(x) = -7x^3$ với mọi $x \in [0; 1]$.
6. Lấy nguyên hàm được $f(x) = -\frac{7}{4}x^4 + C$. Từ $f(1) = 0 \Rightarrow C = \frac{7}{4}$, tức $f(x) = \frac{7}{4}(1 - x^4)$.
7. Tính kết quả: $I = \int_0^1 \frac{7}{4}(1 - x^4)\,dx = \frac{7}{4}\left(1 - \frac{1}{5}\right) = \frac{7}{5} = 1{,}4$.

- **Khi nào dùng.** Khi đề bài xuất hiện đồng thời $\int_a^b [f'(x)]^2\,dx$ (hoặc $\int_a^b [f(x)]^2\,dx$) và một tích phân tuyến tính của $f(x)$ với đa thức/hàm sơ cấp.
- **Ưu điểm.** Lập luận chặt chẽ tuyệt đối 100%, suy ra duy nhất biểu thức tường minh của $f(x)$.
- **Giới hạn dễ sai.** Nếu giả thiết cho $f(0) = 0$ thay vì $f(1) = 0$, phải chọn $v(x) = \frac{x^3 - 1}{3}$ để triệt tiêu số hạng $f(1)$ chưa biết khi từng phần! Chọn sai $v(x) = \frac{x^3}{3}$ sẽ làm bế tắc ngay bước 1.

#### Cách 2. Kỹ thuật tìm nhanh hệ số tỉ lệ $k$ không cần khai triển dài

1. Nhận diện mẫu chuẩn: $f'(x)$ phải tỉ lệ với nguyên hàm triệt tiêu cận của $x^2$, tức $f'(x) = k x^3$.
2. Từ $\int_0^1 (kx^3)^2\,dx = \frac{k^2}{7} = 7 \Rightarrow k = \pm 7$.
3. Thử dấu $k = -7$ cho $f(x) = \frac{7}{4}(1 - x^4)$, kiểm tra nhanh $\int_0^1 x^2 \cdot \frac{7}{4}(1 - x^4)\,dx = \frac{7}{4}\left(\frac{1}{3} - \frac{1}{7}\right) = \frac{7}{4} \cdot \frac{4}{21} = \frac{1}{3}$ (khớp!).
4. Suy ra ngay $I = \int_0^1 \frac{7}{4}(1 - x^4)\,dx = \frac{7}{5}$ trong chưa đầy 45 giây.

- **Khi nào dùng.** Dùng trong phòng thi trắc nghiệm khi đã nhận ra dấu hiệu bài toán bất đẳng thức Cauchy-Schwarz dấu bằng.
- **Ưu điểm.** Rút ngắn thời gian từ 4 phút xuống dưới 1 phút.
- **Giới hạn dễ sai.** Chỉ áp dụng được khi chắc chắn đẳng thức xảy ra; bắt buộc thực hiện bước thử lại giả thiết tích phân thứ hai để xác nhận dấu bằng đúng sự thật.

#### Cách 3. Kiểm chứng Casio cho tích phân xác định và tìm hệ số hữu tỉ $a, b$

1. Với bài toán tìm $I = \int_a^b f(x)\,dx$ ra kết quả dạng $a + b\ln 2 + c\ln 3$ hoặc phân số $\frac{p}{q}$: bấm trực tiếp phím tích phân $\int_\square^\square$ trên Casio fx-580VN X / fx-880BTG và lưu vào biến `A` (`STO A`).
2. Với Bài toán mẫu 2 sau khi tìm được $f(x) = \frac{7}{4}(1 - x^4)$, bấm kiểm tra cả 3 tích phân trên máy trong 20 giây:
   - $\int_0^1 (-7x^3)^2\,dx = 7$ (đúng).
   - $\int_0^1 x^2 \cdot \frac{7}{4}(1 - x^4)\,dx = 0{,}333333... = \frac{1}{3}$ (đúng).
   - $\int_0^1 \frac{7}{4}(1 - x^4)\,dx = 1{,}4$ (đúng).
3. Với bài toán tích phân kết quả dạng $I = a\ln 2 + b\ln 3$ ($a, b \in \mathbb{Q}$): gán kết quả tích phân vào `A`, bấm `e^A` (tức $2^a \cdot 3^b$) rồi dùng phím `FACT` hoặc `TABLE` với $b = X$ kiểm tra $a = \frac{A - X\ln 3}{\ln 2}$ có đẹp hay không.

- **Khi nào dùng.** Dùng để kiểm chứng tất cả các bước tính tích phân tường minh, diện tích, thể tích và xác nhận hàm $f(x)$ vừa tìm được thỏa mãn 100% giả thiết.
- **Ưu điểm.** Phát hiện sai sót dấu cộng trừ, sai hệ số $\pi$ hoặc sai hằng số $C$ ngay lập tức.
- **Giới hạn dễ sai.** Đừng quên bấm `SHIFT MENU` chuyển sang chế độ **Radian (`R`)** khi tính tích phân có hàm lượng giác $\sin, \cos, \tan$; để chế độ Độ (`D`) sẽ cho kết quả sai hoàn toàn mà máy không báo lỗi!

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Đúng/Sai)

1. **Bẫy thiếu dấu giá trị tuyệt đối trong $\int \frac{1}{x}\,dx = \ln|x| + C$ và diện tích hình phẳng.** Mệnh đề viết "Diện tích hình phẳng giới hạn bởi $y = f(x)$, trục $Ox$, $x = a$, $x = b$ là $S = \int_a^b f(x)\,dx$" là **Sai** (thiếu $|f(x)|$, nếu $f(x)$ âm trên một phần đoạn $[a; b]$ tích phân sẽ bị trừ bớt diện tích).
2. **Bẫy công thức thể tích hình vành khăn quanh $Ox$.** Mệnh đề viết thể tích khối tròn xoay sinh bởi hình phẳng giữa $y = f(x)$ và $y = g(x)$ quay quanh $Ox$ là $V = \pi \int_a^b [f(x) - g(x)]^2\,dx$ là **Sai** nặng. Công thức đúng (khi $f, g$ cùng phía $Ox$) là $V = \pi \int_a^b \left|[f(x)]^2 - [g(x)]^2\right|\,dx$.
3. **Bẫy nhân thừa hoặc thiếu hệ số $\pi$ trong thể tích.** Thể tích vật thể theo thiết diện $S(x)$ là $V = \int_a^b S(x)\,dx$ (không có $\pi$), còn thể tích khối tròn xoay là $V = \pi \int_a^b [f(x)]^2\,dx$ (có $\pi$). Đề Phần II hay đảo ngược hai công thức này ở ý a hoặc ý b.
4. **Bẫy một hằng số $C$ chung cho miền không liên thông.** Cho $f(x) = \frac{1}{x - 2}$, $F(3) = 1$, $F(1) = 4$. Mệnh đề hỏi $F(0)$ nhưng học sinh dùng cùng $C$ lấy từ $F(3) = 1$ thay vì $F(1) = 4$ sẽ tính sai hoàn toàn vì điểm $x = 2$ chia tập xác định thành hai khoảng độc lập.
5. **Bẫy nhầm quãng đường với độ dịch chuyển khi vận tốc đổi dấu.** Một vật chuyển động với $v(t) = 6 - 2t$ (m/s). Hỏi quãng đường đi được trong $5$ giây đầu tiên. Nếu bấm $\int_0^5 (6 - 2t)\,dt = 5\text{ m}$ là **Sai** (đó là độ dịch chuyển, vì từ giây thứ 3 vật đi lùi!). Quãng đường thật phải là $\int_0^5 |6 - 2t|\,dt = \int_0^3 (6-2t)\,dt + \int_3^5 (2t-6)\,dt = 9 + 4 = 13\text{ m}$.
6. **Bẫy thời điểm dừng hẳn trong bài toán hãm phanh.** Xe đang chạy $20\text{ m/s}$ thì phanh với $a(t) = -4\text{ m/s}^2$, tức $v(t) = 20 - 4t$. Hỏi sau $8$ giây kể từ lúc phanh xe đi được bao nhiêu mét? Xe đã dừng hẳn lúc $t = 5\text{ s}$! Phải tính $\int_0^5 (20 - 4t)\,dt = 50\text{ m}$, tuyệt đối không tính đến $t = 8\text{ s}$ (xe phanh xong không tự lùi ngược lại!).

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy máy tính Casio ở chế độ Độ (`D`) thay vì Radian (`R`).** Tích phân $\int_0^{\pi/2} \sin x\,dx$ ở chế độ Độ cho kết quả `0,0215` thay vì `1`, làm mất trắng điểm Phần III.
2. **Bẫy quên lấy tích phân hàm ẩn tại cận đã đổi.** Khi đặt $t = x^2$ cho $\int_1^2 x f(x^2)\,dx$, học sinh đổi $x\,dx = \frac{1}{2}\,dt$ nhưng quên đổi cận từ $[1; 2]$ sang $[1; 4]$, hoặc đổi cận rồi nhưng lại thay ngược $t = x^2$ lần thứ hai.
3. **Bẫy đơn vị thể tích ($\text{m}^3$, $\text{dm}^3$/lít, $\text{cm}^3$) và làm tròn hệ số $\pi$.** Đề hỏi thể tích tính bằng lít hoặc yêu cầu "làm tròn đến hàng phần mười", học sinh dùng $\pi \approx 3{,}14$ thay vì phím `SHIFT π` trên máy tính làm kết quả bị lệch $0{,}1$ hoặc $0{,}2$ ở giá trị lớn.
4. **Bẫy chia miền hình phẳng 3 đường sai giao điểm.** Hình phẳng giới hạn bởi $y = x^2$, $y = 2 - x$ và trục hoành $y = 0$ trong góc phần tư thứ nhất bị học sinh bấm một tích phân duy nhất $\int_0^2 |(2-x) - x^2|\,dx$ thay vì tách thành $\int_0^1 x^2\,dx + \int_1^2 (2-x)\,dx$.

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

Vì Chương 4 là chương dài, sâu và có sự phân hóa mạnh nhất giữa chuẩn SGK với ôn thi 9+, giao diện bài học cần tổ chức theo kiến trúc hai lớp rõ rệt:

1. **Thanh chuyển đổi chế độ học "Chuẩn GDPT 2018 (Mục tiêu 7 đến 8)" và "Chuyên sâu VD-VDC (Mục tiêu 9+ / ĐGNL)".** Học sinh cơ bản tập trung vững bảng nguyên hàm, Newton-Leibniz và 3 ứng dụng hình học/vật lý; học sinh mục tiêu cao mở khóa đầy đủ Đổi biến loại 1 và 2, Múa cột, PTVP tuyến tính cấp 1, Chọn hàm đặc biệt và Bất đẳng thức tích phân.
2. **Trình chiếu trực giác Tổng Riemann trước công thức Newton-Leibniz.** Cho học sinh kéo thanh trượt số lát cắt $n$ từ $4$ đến $64$ để thấy diện tích các hình chữ nhật khít dần với hình thang cong, sau đó mới rút ra công thức $F(b) - F(a)$.
3. **Cây quyết định "Nhận diện kỹ thuật trong 10 giây" cho mọi bài tích phân.**
   - Nếu có phân thức hoặc tích lượng giác cơ bản, hãy dùng biến đổi đại số hoặc lượng giác sơ cấp.
   - Nếu có hàm hợp $g(u(x)) \cdot u'(x)$ hoặc căn $\sqrt[n]{ax+b}$, hãy dùng đổi biến loại 1.
   - Nếu có $\sqrt{a^2 - x^2}$ hoặc $\frac{1}{x^2+a^2}$ mà không đi kèm $x\,dx$, hãy dùng đổi biến loại 2 lượng giác hóa.
   - Nếu có tích hai họ hàm khác loài (Lô, Đa, Lượng, Mũ), hãy dùng từng phần bằng Múa cột (DI Method).
   - Nếu có cả $f(x)$ và $f'(x)$ trên cùng một dòng, hãy dùng tách biến hoặc thừa số tích phân PTVP tuyến tính cấp 1.
   - Nếu có $\int [f'(x)]^2\,dx$ kèm $\int f(x) g(x)\,dx$, hãy dùng ghép bình phương không âm hoặc Cauchy-Schwarz.
4. **Trình bày Múa cột bằng sơ đồ bảng trực quan có mũi tên chéo.** Không viết dàn trải từng phần 3 lần lặp lại gây rối mắt; chỉ một bảng 3 cột kèm mũi tên chéo xanh/đỏ rút ngắn dung lượng đọc còn một phần ba.
5. **Cặp đồ họa 2D song song 3D cho bài ứng dụng thể tích.** Khi học thể tích tròn xoay $V = \pi \int_a^b [f(x)]^2\,dx$ và vành khăn, luôn hiển thị mặt cắt 2D bên trái (nhấn mạnh bán kính ngoài $R(x)$ và bán kính trong $r(x)$) cạnh khối 3D quay quanh $Ox$ bên phải để loại bỏ hoàn toàn lỗi nhớ nhầm $[f(x) - g(x)]^2$.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `StemMarkdownRenderer.tsx`: hỗ trợ tốt `\int_a^b`, `\sum`, `\frac`, `\sqrt`, `\ln`, `\sin`, `\cos`, `\tan`, `\pi`, `\begin{cases}` cho hàm từng khúc.
- `ComarkMarkdownRenderer.tsx`: hỗ trợ bảng GFM (có thể trình bày bảng công thức nguyên hàm cơ bản), callout `important` và `warning`, TOC tự động.
- Fence `math-2d` và `math-3d`: vẽ được đường cong 2D cơ bản và khung dây 3D tĩnh, nhưng còn thiếu toàn bộ năng lực tô miền tích phân và khối tròn xoay.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Khối `tabular-integration` (Sơ đồ Múa cột / Đường chéo DI Method) [Ưu tiên P0, xây mới]

Bảng Markdown thông thường không vẽ được mũi tên chéo nối hàng $i$ cột $u$ xuống hàng $i+1$ cột $dv$, cũng không vẽ được mũi tên ngang tích phân ở dòng cuối (trường hợp chứa $\ln x$ hoặc lặp vòng tròn $e^{ax}\sin(bx)$).

````markdown
```tabular-integration
{
  "integrandLatex": "\\int 4x^3 e^{2x}\\,dx",
  "mode": "terminate_zero",
  "rows": [
    { "sign": "+", "uLatex": "4x^3", "dvLatex": "e^{2x}" },
    { "sign": "-", "uLatex": "12x^2", "dvLatex": "\\frac{1}{2}e^{2x}" },
    { "sign": "+", "uLatex": "24x", "dvLatex": "\\frac{1}{4}e^{2x}" },
    { "sign": "-", "uLatex": "24", "dvLatex": "\\frac{1}{8}e^{2x}" },
    { "sign": "+", "uLatex": "0", "dvLatex": "\\frac{1}{16}e^{2x}" }
  ],
  "resultLatex": "e^{2x}\\left(2x^3 - 3x^2 + 3x - \\frac{3}{2}\\right) + C"
}
```
````

#### 2. Nâng cấp `math-2d` v2 hỗ trợ `shadedRegions` (Tô màu diện tích tích phân và tổng Riemann) [Ưu tiên P0, nâng cấp]

Cần bổ sung vùng tô màu giữa hai đường `upperFn` và `lowerFn` trên đoạn `[from, to]`, tự động đổi màu giữa miền dương ($f > g$) và miền âm ($f < g$), hỗ trợ vẽ các hình chữ nhật Riemann để minh họa định nghĩa tích phân.

````markdown
```math-2d
{
  "xDomain": [-1, 3.5],
  "yDomain": [-1, 4],
  "functions": [
    { "id": "f1", "expression": "x^2", "labelLatex": "y = x^2" },
    { "id": "f2", "expression": "2 - x", "labelLatex": "y = 2 - x" }
  ],
  "shadedRegions": [
    { "from": 0, "to": 1, "upper": "f1", "lower": "0", "labelLatex": "S_1", "colorToken": "area-positive" },
    { "from": 1, "to": 2, "upper": "f2", "lower": "0", "labelLatex": "S_2", "colorToken": "area-secondary" }
  ],
  "points": [
    { "x": 1, "y": 1, "kind": "intersection", "label": "I(1;1)" }
  ]
}
```
````

#### 3. Nâng cấp `math-3d` v2 hỗ trợ `revolutionSolid` và `crossSectionSlice` [Ưu tiên P0, nâng cấp]

Để giảng bài thể tích thiết diện và thể tích khối tròn xoay quanh $Ox$, `math-3d` cần sinh mặt xoay 3D từ `profileFunctions` (một đường cho đĩa đặc, hai đường cho vành khăn) kèm lát cắt động tại $x = x_0$.

````markdown
```math-3d
{
  "preset": "custom",
  "cameraAzimuthDeg": 35,
  "cameraElevationDeg": 20,
  "revolutionSolid": {
    "axis": "Ox",
    "xRange": [0, 2],
    "outerProfile": "sqrt(x)",
    "innerProfile": "x^2 / 4",
    "highlightSliceAtX": 1.2,
    "showWasherAnnotation": true
  }
}
```
````

#### 4. Nâng cấp parser LaTeX hỗ trợ vạch thế cận Newton-Leibniz `\left. ... \right|_a^b`, `\underbrace`, `\boxed`, `\begin{aligned}` [Ưu tiên P0, nâng cấp]

Kiểm tra thực tế tại `packages/ui/src/stem/stem-math-tokens.ts` (dòng 331 đến 335) cho thấy bộ chuẩn hóa hiện xóa `\left.` và biến `\right|` thành dấu gạch đứng nhỏ đơn lẻ `|`, khiến biểu thức $\left.\frac{x^3}{3}\right|_0^1$ hiển thị mất cân đối và chỉ số cận lệch khỏi vạch đứng. Cần tạo node AST riêng cho evaluation bar co giãn theo chiều cao biểu thức đứng trước nó, cùng hỗ trợ `\begin{aligned}` cho chuỗi biến đổi nhiều dòng và `\underbrace{...}_{...}` cho chú thích từng bước từng phần / thừa số tích phân.

#### 5. Khối Interactive Lab `RiemannAndWasherLab` [Ưu tiên P1, xây mới]

Cho phép học sinh tự trải nghiệm hai thao tác trực quan:
- Chế độ 1 (Tổng Riemann): kéo thanh trượt số hình chữ nhật $n \in [2; 64]$ và chuyển đổi giữa tổng trái, tổng phải, tổng giữa, quan sát sai số so với tích phân thật tiến về $0$.
- Chế độ 2 (Vành khăn tròn xoay): kéo lát cắt $x_0$ trượt dọc đoạn $[a; b]$ để thấy rõ bán kính ngoài $R(x_0)$, bán kính trong $r(x_0)$ và diện tích lát cắt $\pi(R^2 - r^2)$, phá bỏ tận gốc ngộ nhận $\pi(R - r)^2$.

#### 6. Khối MDC `::decision-tree` và `::difficulty-track` [Ưu tiên P1, xây mới]

- `::decision-tree`: cây chọn phương pháp giải tích phân bấm từng nhánh để học sinh luyện phản xạ nhận dạng kỹ thuật.
- `::difficulty-track{tier="gdpt-core" | "advanced-vdc"}`: gắn nhãn trực quan và cho phép ẩn/hiện phần nâng cao theo mục tiêu điểm số của người học.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Phân loại chương trình | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- | --- |
| `M12-C4-D1` (Nguyên hàm sơ cấp và miền rời nhau) | 12 bài (4 NB, 4 TH, 4 VD) | NB đến VD | Chuẩn GDPT 2018 | Phần I, Phần II |
| `M12-C4-D2A` (Tích phân cơ bản, trị tuyệt đối, từng khúc) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Chuẩn GDPT 2018 | Phần I, Phần II |
| `M12-C4-D2B` (Đổi biến loại 1, loại 2, Múa cột) | 14 bài (4 TH, 6 VD, 4 VDC) | TH đến VDC | Mở rộng VD-VDC | Phần I, Phần II, Phần III |
| `M12-C4-D3` (Hàm ẩn, PTVP cấp 1, chọn hàm, BĐT tích phân) | 16 bài (6 VD, 10 VDC) | VD đến VDC | Mở rộng VD-VDC | Phần II, Phần III, ĐGNL |
| `M12-C4-D4` (Diện tích hình phẳng, thể tích thiết diện và tròn xoay) | 16 bài (4 NB, 4 TH, 5 VD, 3 VDC) | NB đến VDC | Chuẩn GDPT 2018 | Phần I, Phần II, Phần III |
| `M12-C4-D5` (Chuyển động thực tế và bài toán tích lũy) | 12 bài (2 TH, 6 VD, 4 VDC) | TH đến VDC | Chuẩn GDPT 2018 | Phần II, Phần III |

### Liên kết đề thi THPT, Đại học và ĐGNL

- **Đề THPT Quốc gia (từ 2025 theo QĐ 764/QĐ-BGDĐT).** Phần I luôn có 2 đến 3 câu NB/TH kiểm tra bảng nguyên hàm, tính chất tích phân và công thức diện tích/thể tích. Phần II thường ra 1 câu Đúng/Sai trọn vẹn về bài toán chuyển động (cho đồ thị vận tốc $v(t)$ hoặc gia tốc $a(t)$ nhiều giai đoạn, kiểm tra từ thời điểm dừng, gia tốc tức thời, quãng đường từng giai đoạn, đến vận tốc trung bình). Phần III gần như chắc chắn có 1 đến 2 câu Trả lời ngắn về diện tích kiến trúc thực tế (cổng chào, cánh hoa parabol, bồn chứa nước tròn xoay, chi phí sơn/lát gạch).
- **ĐGNL ĐHQG Hà Nội (HSA).** Rất chuộng tích phân hàm ẩn mức VD (đổi biến hàm hợp $f(ax+b)$ hoặc $f(x^2)$), bài toán diện tích ghép 3 đường, và bài toán quãng đường chuyển động từ đồ thị $v(t)$.
- **ĐGNL ĐHQG TP.HCM (V-ACT).** Tập trung vào tích phân xác định ứng dụng kinh tế biên (chi phí và lợi nhuận tích lũy), lưu lượng dòng chảy và thể tích vật thể thực tế.
- **Đánh giá tư duy ĐHBK Hà Nội (TSA).** Có tỷ lệ câu hỏi PTVP tuyến tính cấp 1, múa cột từng phần hàm ẩn và bất đẳng thức tích phân cao nhất trong các kỳ thi đại học hiện nay.

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Nguy cơ học lệch giữa SGK GDPT 2018 tinh giản và thực tế phân hóa đề thi 9+.** Nếu Ahademy chỉ bám đúng 3 bài SGK chuẩn (bỏ hoàn toàn đổi biến, từng phần và hàm ẩn), học sinh ôn thi HSA, TSA hoặc săn điểm 9+ THPT sẽ rời bỏ nền tảng để tìm khóa học ngoài. Ngược lại, nếu đổ toàn bộ PTVP và bất đẳng thức tích phân vào mạch học chính ngay từ đầu, học sinh trung bình sẽ hoảng loạn và bỏ cuộc. Thiết kế hai tầng nhãn `[Chuẩn GDPT 2018]` và `[Mở rộng VD-VDC]` giải quyết triệt để mâu thuẫn này.
2. **Học sinh không biết chuyển đổi giữa mô hình hình học thực tế và hệ trục tọa độ trước khi viết tích phân.** Trong đề THPT 2025, bài toán cổng chào, bồn dầu hay cái trống gỗ không hề vẽ sẵn trục $Ox, Oy$ hay cho sẵn công thức $y = f(x)$. Nút thắt thực sự không nằm ở bước tính tích phân (Casio bấm mất 3 giây) mà nằm ở bước **đặt hệ trục thông minh và lập lại phương trình parabol/elip/đường tròn từ kích thước thực tế**. Bài học trên Ahademy cần có hẳn một mục rèn kỹ năng "Dựng hàm số từ hình thực tế" (ví dụ parabol đỉnh $(0; h)$ đi qua $(\pm w/2; 0)$ có ngay phương trình $y = h - \frac{4h}{w^2}x^2$).
3. **Thiếu cảnh báo khi dùng "Chọn hàm đặc biệt" sai ngữ cảnh.** Kỹ thuật chọn hàm đặc biệt rất nhanh nhưng dễ tạo thói quen xấu nếu học sinh áp dụng vào bài toán có nghiệm hàm duy nhất (như bài bất đẳng thức tích phân hoặc bài PTVP có điều kiện đầu chặt). Cần nêu rõ quy tắc kiểm duyệt 2 bước: chỉ chọn hàm khi tập hàm thỏa giả thiết có vô số phần tử (tức thiếu điều kiện chốt duy nhất $f(x)$) và phải thử lại 100% giả thiết bằng Casio.
4. **Hiển thị sơ đồ Múa cột trên màn hình điện thoại nhỏ.** Một bảng múa cột có phân thức dài ở cột $dv$ (như $\frac{1}{16}e^{2x}$ kèm dấu trừ và mũi tên chéo) rất dễ bị gãy dòng làm mũi tên chéo chỉ lệch hàng trên màn hình 375px. Component `tabular-integration` cần khóa chiều cao đồng bộ giữa hai cột trên cùng một hàng bằng CSS Grid thay vì vẽ hai cột độc lập, và cho phép cuộn ngang mượt khi biểu thức rộng.
5. **Bẫy tự kiểm tra đạo hàm bằng Casio cho bài nguyên hàm.** Nhiều học sinh chưa biết mẹo kiểm tra câu trắc nghiệm nguyên hàm bằng cách gán một số bất kỳ $x = 1{,}7$ (thuộc tập xác định), tính $\frac{d}{dx}[F(x)]\big|_{x=1,7} - f(1{,}7)$ xem có xấp xỉ $0$ không. Đưa quy trình kiểm chứng 15 giây này vào khối `::casio-steps` sẽ giúp học sinh yếu ăn chắc điểm Phần I.
6. **Liên kết liên môn Vật lý 12 và Kinh tế vi mô.** Công của lực biến đổi $A = \int F(x)\,dx$, công chất khí sinh ra trong quá trình giãn nở $A = \int_{V_1}^{V_2} p(V)\,dV$ (Vật lý 12 GDPT 2018 Chương 1 Nhiệt học), và thặng dư tiêu dùng / lợi nhuận tích lũy đều là bản sao trực tiếp của tích phân. Kết nối chéo giúp học sinh hiểu tại sao phải học tích phân thay vì chỉ giải mẹo.
