---
topicId: math-12-ch01-ung-dung-dao-ham
subject: math
grade: 12
chapterNumber: 1
title: Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số
gdpt2018Textbooks:
  kntt: "Chương I (Bài 1 đến Bài 5): Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số"
  ctst: "Chương I (Bài 1 đến Bài 4): Ứng dụng đạo hàm để khảo sát hàm số"
  cd: "Chương I (Bài 1 đến Bài 4): Ứng dụng đạo hàm để khảo sát và vẽ đồ thị của hàm số"
examWeight:
  thptQuocGia: "25% đến 30% tổng điểm (thường 3 đến 4 câu Phần I, 1 đến 2 câu Phần II Đúng/Sai, 1 đến 2 câu Phần III Trả lời ngắn về tối ưu thực tế hoặc tham số)"
  hsa: "18% đến 22% phần Tư duy định lượng"
  vact: "15% đến 20% phần Toán học"
  tsa: "20% đến 25% phần Tư duy Toán học"
estimatedStudyHours: 24
prerequisites:
  - math-10-ch03-ham-so-bac-hai
  - math-11-ch05-gioi-han-ham-so-lien-tuc
  - math-11-ch09-dao-ham
unlocks:
  - math-12-ch04-nguyen-ham-tich-phan
  - math-12-ch05-phuong-phap-toa-do-oxyz
  - physics-12-dao-dong-song-dien-xoay-chieu
---

# Chương 1. Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Học sinh lớp 11 thường nhìn đạo hàm $f'(x_0)$ như một công thức giới hạn trừu tượng. Chương 1 lớp 12 biến đạo hàm thành một chiếc đồng hồ đo độ dốc và tốc độ thay đổi theo thời gian thực.

Hãy tưởng tượng bạn đang đạp xe trên một cung đường đồi núi biểu diễn bởi đồ thị $y = f(x)$.
- Nếu $f'(x) > 0$, bạn đang leo dốc (hàm số đồng biến).
- Nếu $f'(x) < 0$, bạn đang đổ dốc (hàm số nghịch biến).
- Tại đỉnh đồi hoặc đáy thung lũng trơn, ghi đông xe nằm ngang nên độ dốc bằng $0$ ($f'(x_0) = 0$) và dấu của độ dốc đổi chiều ngay khi bạn vượt qua điểm đó. Tuy nhiên, nếu gặp một chóp nhọn như đồ thị $y = |x|$, xe vẫn đổi từ xuống dốc sang lên dốc dù đạo hàm không xác định tại đỉnh nhọn.
- Nếu con đường dài vô tận nhưng bám sát một hàng rào thẳng tắp mà không bao giờ chạm hẳn (hoặc cắt rồi tiệm cận dần ở vô cực), hàng rào đó chính là đường tiệm cận (đứng, ngang, hoặc xiên).

### Câu chuyện mở đầu thực tế

Một xưởng sản xuất cần đóng các thùng carton không nắp hình hộp chữ nhật có thể tích đúng $32\text{ dm}^3$ với đáy là hình vuông cạnh $x$ (dm). Diện tích bìa cần dùng là $S(x) = x^2 + \frac{128}{x}$ với $x > 0$. Làm thế nào chọn kích thước $x$ để tốn ít bìa nhất mà không cần cắt thử hàng trăm mẫu? Đạo hàm $S'(x) = 2x - \frac{128}{x^2} = 0$ cho ngay nghiệm tối ưu $x = 4\text{ dm}$, tiết kiệm vật liệu ở quy mô hàng triệu thùng mỗi năm.

### Mục tiêu năng lực học sinh cần đạt

Sau khi học xong chương này, học sinh phải làm chủ năm năng lực sau:
1. Đọc ngược và đọc xuôi giữa ba biểu diễn của một hàm số gồm công thức giải tích, bảng biến thiên, và đồ thị phẳng.
2. Nhận biết và phân biệt rành mạch bốn khái niệm dễ trộn lẫn là điểm cực đại ($x_0$), giá trị cực đại ($y_{CD}$), điểm cực đại của đồ thị hàm số ($M(x_0; y_{CD})$), và giá trị lớn nhất trên miền $D$ ($\max_D f(x)$).
3. Khảo sát thành thạo và vẽ đúng dáng điệu ba họ hàm bắt buộc của GDPT 2018 gồm hàm bậc ba $y = ax^3 + bx^2 + cx + d$, hàm phân thức bậc nhất trên bậc nhất $y = \frac{ax+b}{cx+d}$, và hàm phân thức bậc hai trên bậc nhất $y = \frac{ax^2+bx+c}{px+q}$ (có tiệm cận xiên).
4. Sử dụng thành thạo công cụ nâng cao cho hàm hợp $g(x) = f(u(x))$ (phương pháp ghép trục) và các phép biến đổi đồ thị hàm trị tuyệt đối $|f(x)|$, $f(|x|)$ ở mức vận dụng cao.
5. Mô hình hóa được bài toán thực tế (tối ưu hình học, kinh tế biên, vận tốc, nồng độ) thành một hàm số một biến kèm đúng miền xác định thực tế trước khi lấy đạo hàm.

### So sánh ba bộ sách giáo khoa GDPT 2018

GDPT 2018 có hai thay đổi cấu trúc rất lớn so với chương trình 2006 cũ. Thứ nhất, chương trình chuẩn đưa **tiệm cận xiên** và **hàm phân thức bậc hai trên bậc nhất** quay trở lại. Thứ hai, chương trình chuẩn **bỏ mục khảo sát riêng hàm trùng phương** $y = ax^4 + bx^2 + c$ khỏi bài Khảo sát và vẽ đồ thị (dù hàm bậc bốn vẫn có thể xuất hiện ở dạng bài xét đơn điệu, cực trị và hàm hợp mức VD và VDC).

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 5 bài. Tách riêng Bài 5 cho Ứng dụng đạo hàm giải quyết vấn đề thực tiễn. | 4 bài. Lồng bài toán thực tiễn vào từng bài và phần Hoạt động thực hành GeoGebra. | 4 bài. Nhấn mạnh quy trình lập bảng biến thiên và đọc đồ thị ở cuối mỗi bài. |
| Cách dạy cực trị | Gộp chung Bài 1 với Tính đơn điệu, dùng bảng biến thiên làm dấu hiệu duy nhất. | Gộp chung Bài 1, bổ sung nhận xét về điểm không có đạo hàm nhưng vẫn đạt cực trị. | Tách rõ dấu hiệu đổi dấu $f'(x)$ qua $x_0$, hạn chế dùng quy tắc đạo hàm cấp 2 cho hàm phức tạp. |
| Định nghĩa tiệm cận xiên | Tính $a = \lim_{x \to \pm\infty} \frac{f(x)}{x}$ và $b = \lim_{x \to \pm\infty} [f(x) - ax]$, kết hợp chia đa thức cho hàm hữu tỉ. | Ưu tiên tách phần nguyên $f(x) = ax + b + \frac{r}{px+q}$ trước khi giới thiệu công thức giới hạn tổng quát. | Trình bày định nghĩa $\lim_{x \to \pm\infty} [f(x) - (ax+b)] = 0$, sau đó hướng dẫn chia đa thức nhanh. |
| Điểm cần lưu ý khi dạy | Học sinh theo KNTT quen bài toán kinh tế (chi phí biên, doanh thu biên). | Học sinh theo CTST tiếp xúc sớm với tham số trượt trên đồ thị động. | Học sinh theo CD vững kỹ năng đọc bảng biến thiên nhưng cần tăng cường bài toán mô hình hóa thực tế. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Tính đơn điệu của hàm số

- **Dạng 1.1. Xét đơn điệu từ bảng biến thiên hoặc đồ thị $f(x)$, $f'(x)$ cho trước** (Mức độ NB và TH). Dấu hiệu nhận biết là đề cho sẵn bảng xét dấu, bảng biến thiên, hoặc đồ thị $y = f'(x)$ và hỏi khoảng đồng biến hoặc nghịch biến.
- **Dạng 1.2. Xét đơn điệu của hàm tường minh không tham số** (Mức độ NB và TH). Gồm đa thức, phân thức bậc nhất trên bậc nhất, phân thức bậc hai trên bậc nhất, hàm chứa căn thức hoặc logarit.
- **Dạng 1.3. Tìm tham số $m$ để hàm số đơn điệu trên $\mathbb{R}$ hoặc từng khoảng xác định** (Mức độ TH và VD). Dấu hiệu nhận biết là hàm bậc ba ($a$ có thể chứa $m$, phải xét riêng $a = 0$) hoặc hàm nhất biến $y = \frac{ax+b}{cx+d}$ (yêu cầu $ad - bc > 0$ nghiêm ngặt, không lấy dấu bằng).
- **Dạng 1.4. Tìm tham số $m$ để hàm số đơn điệu trên một khoảng $(a; b)$ hoặc đoạn có độ dài cho trước** (Mức độ VD và VDC). Dấu hiệu nhận biết là yêu cầu đồng biến trên $(1; +\infty)$ hoặc nghịch biến trên khoảng có độ dài bằng $2$. Kỹ thuật cốt lõi là cô lập tham số $m$ (đưa về GTLN và GTNN) hoặc dùng định lý đảo dấu tam thức bậc hai kèm Viete khi không cô lập được $m$.
- **Dạng 1.5. Đơn điệu của hàm hợp $g(x) = f(u(x)) + h(x)$** (Mức độ VD và VDC). Dấu hiệu nhận biết là đề cho đồ thị $f'(x)$ (không cho công thức $f(x)$) và hỏi khoảng đồng biến của $y = f(2-x)$ hoặc $y = f(x^2-2x) + x^2 - 2x$.

### Dạng 2. Cực trị của hàm số

- **Dạng 2.1. Nhận diện cực trị từ bảng biến thiên, đồ thị $f(x)$, đồ thị $f'(x)$ hoặc công thức $f'(x)$ dạng tích** (Mức độ NB và TH). Đặc biệt lưu ý nghiệm bội chẵn không đổi dấu đạo hàm và điểm không tồn tại đạo hàm nhưng hàm liên tục và $f'(x)$ đổi dấu.
- **Dạng 2.2. Tham số $m$ liên quan đến điều kiện tồn tại cực trị và tính chất hình học điểm cực trị** (Mức độ TH và VD). Gồm hàm bậc ba có hai cực trị thỏa mãn hệ thức Viete, đường thẳng đi qua hai điểm cực trị (chia đa thức $f(x)$ cho $f'(x)$ lấy phần dư), cực trị hàm bậc hai trên bậc nhất (đường thẳng nối hai điểm cực trị là $y = \frac{u'(x)}{v'(x)}$).
- **Dạng 2.3. Cực trị hàm hợp $y = f(u(x))$ bằng phương pháp ghép trục và giải phương trình $u'(x)f'(u(x)) = 0$** (Mức độ VD và VDC). Dấu hiệu nhận biết là hàm lồng nhiều lớp như $f(|x^2 - 2x| + m)$ hoặc $f(\sin x + \cos x)$.
- **Dạng 2.4. Cực trị hàm trị tuyệt đối $y = |f(x)|$, $y = f(|x|)$, $y = |f(x) + m|$** (Mức độ VD và VDC). Dấu hiệu nhận biết là đếm số điểm cực trị theo tham số $m$. Công thức đếm nhanh: số cực trị của $|f(x)|$ bằng số cực trị của $f(x)$ cộng số nghiệm bội lẻ của phương trình $f(x) = 0$; số cực trị của $f(|x|)$ bằng $2k + 1$ với $k$ là số điểm cực trị dương của $f(x)$ (giả sử $f$ liên tục tại $0$).

### Dạng 3. Giá trị lớn nhất và giá trị nhỏ nhất (GTLN và GTNN)

- **Dạng 3.1. Tìm GTLN và GTNN trên đoạn $[a; b]$ của hàm liên tục** (Mức độ NB và TH). Quy trình 3 bước tính $f'(x) = 0$, lọc nghiệm thuộc $(a; b)$, so sánh $f(a), f(b), f(x_i)$.
- **Dạng 3.2. Tìm GTLN và GTNN trên khoảng mở $(a; b)$ hoặc nửa khoảng** (Mức độ TH và VD). Bắt buộc lập bảng biến thiên và tính giới hạn biên vì có thể không tồn tại cực trị tuyệt đối.
- **Dạng 3.3. GTLN và GTNN của hàm hợp và hàm có trị tuyệt đối chứa tham số $m$** (Mức độ VD và VDC). Dấu hiệu nhận biết là tìm $m$ để $\max_{[a;b]} |f(x) + m|$ đạt giá trị nhỏ nhất. Dùng định lý cân bằng biên $\min_m \max_{[a;b]} |f(x)+m| = \frac{M - m_0}{2}$ đạt được khi $m = -\frac{M + m_0}{2}$, với $M = \max_{[a;b]} f(x)$ và $m_0 = \min_{[a;b]} f(x)$.

### Dạng 4. Đường tiệm cận của đồ thị hàm số

- **Dạng 4.1. Tìm tiệm cận đứng và tiệm cận ngang từ bảng biến thiên hoặc hàm phân thức, căn thức** (Mức độ NB và TH). Bắt buộc kiểm tra tập xác định trước khi xét $x \to +\infty$ và $x \to -\infty$ (nhiều hàm căn chỉ có giới hạn một phía như $\sqrt{4 - x^2}$ không có tiệm cận ngang).
- **Dạng 4.2. Tìm tiệm cận xiên của hàm bậc hai trên bậc nhất và hàm chứa căn bậc hai** (Mức độ TH và VD). Chú ý trường hợp $\sqrt{x^2 + ax + b}$ có hai tiệm cận xiên khác nhau khi $x \to +\infty$ và $x \to -\infty$ vì $\sqrt{x^2} = |x|$.
- **Dạng 4.3. Tìm tham số $m$ liên quan đến số đường tiệm cận và tính chất hình học (giao điểm hai tiệm cận, diện tích tam giác tạo bởi tiệm cận và trục tọa độ)** (Mức độ VD và VDC). Bẫy kinh điển là nghiệm của mẫu trùng nghiệm của tử làm triệt tiêu tiệm cận đứng.

### Dạng 5. Khảo sát sự biến thiên, nhận dạng đồ thị và tương giao

- **Dạng 5.1. Đọc dấu hệ số $a, b, c, d$ từ đồ thị hàm bậc ba, nhất biến và bậc hai trên bậc nhất** (Mức độ NB và TH). Dựa vào nhánh cuối bên phải, giao trục $Oy$, tâm đối xứng (giao hai tiệm cận hoặc điểm uốn $x_u = -\frac{b}{3a}$), và vị trí hai điểm cực trị.
- **Dạng 5.2. Suy luận đồ thị biến đổi (tịnh tiến, đối xứng trục, trị tuyệt đối)** (Mức độ TH và VD). Phân biệt rạch ròi $|f(x)|$ (lật phần dưới trục $Ox$ lên trên) với $f(|x|)$ (bỏ phần bên trái trục $Oy$, lấy đối xứng phần bên phải sang trái).
- **Dạng 5.3. Biện luận số nghiệm phương trình $f(x) = g(m)$ hoặc $f(u(x)) = m$ bằng tương giao đồ thị** (Mức độ TH, VD và VDC).

### Dạng 6. Bài toán tối ưu thực tế (trọng tâm mới của GDPT 2018 và THPT 2025)

- **Dạng 6.1. Tối ưu hình học phẳng và không gian** (Mức độ VD). Gấp hộp không nắp, thiết kế lon trụ tối thiểu vật liệu, dẫn dây cáp qua sông với đơn giá trên cạn và dưới nước khác nhau, cửa sổ hình chữ nhật ghép nửa hình tròn.
- **Dạng 6.2. Tối ưu kinh tế và tài chính doanh nghiệp** (Mức độ VD). Hàm chi phí $C(x)$, hàm doanh thu $R(x) = x \cdot p(x)$, hàm lợi nhuận $P(x) = R(x) - C(x)$, chi phí trung bình $\bar{C}(x) = \frac{C(x)}{x}$, bài toán tối ưu giá vé hoặc tiền thuê phòng khi số khách thay đổi tuyến tính theo giá.
- **Dạng 6.3. Tối ưu vật lý, sinh học và kỹ thuật** (Mức độ VD và VDC). Nồng độ thuốc trong máu $C(t) = \frac{kt}{t^2+a}$, tốc độ dòng máu trong mạch, thời gian chuyển động nhanh nhất (quy luật Snell), cường độ chiếu sáng của đèn treo trên trục vuông góc mặt bàn.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu mức VDC (Cực trị hàm hợp chứa trị tuyệt đối và tham số)

**Đề bài.** Cho hàm số bậc ba $y = f(x)$ có đồ thị đạt cực đại tại $x = -1$ với $f(-1) = 4$ và đạt cực tiểu tại $x = 3$ với $f(3) = 0$. Hỏi có bao nhiêu giá trị nguyên của tham số $m \in [-10; 10]$ để hàm số $g(x) = f(|x^2 - 4x + m|)$ có đúng $5$ điểm cực trị?

### Cách 1. Phương pháp chuẩn tự luận (đạo hàm kết hợp biến đổi đồ thị)

1. Đặt $h(x) = x^2 - 4x + m$. Xét hàm $k(x) = f(u)$ với $u = |h(x)| \ge 0$.
2. Trước tiên xét hàm $y = f(u)$ trên $[0; +\infty)$. Vì $f(x)$ là hàm bậc ba đạt cực đại tại $x = -1$ và cực tiểu tại $x = 3$, trên $[0; +\infty)$ hàm $f(u)$ chỉ có đúng một điểm cực trị dương là $u = 3$ (cực tiểu) và giảm trên $(0; 3)$, tăng trên $(3; +\infty)$.
3. Đạo hàm $g'(x) = \frac{h'(x) \cdot h(x)}{|h(x)|} \cdot f'(|h(x)|)$ với $h(x) \neq 0$. Các điểm cực trị của $g(x)$ phát sinh từ nghiệm bội lẻ của $h'(x) = 0$, nghiệm bội lẻ của $h(x) = 0$ (nơi đạo hàm đổi dấu qua đỉnh nhọn và $f'(0^+) < 0$), và nghiệm bội lẻ của $|h(x)| = 3$.
4. Phương trình $h'(x) = 2x - 4 = 0$ luôn cho $1$ nghiệm đơn $x = 2$, với giá trị $h(2) = m - 4$.
5. Biện luận số nghiệm bội lẻ của hệ phương trình $h(x) = 0$, $h(x) = 3$, $h(x) = -3$ theo đỉnh parabol $y_{min} = m - 4$:
   - Nếu $m - 4 \ge 3$ (tức $m \ge 7$), phương trình $h(x) = 0$ và $h(x) = -3$ vô nghiệm, $h(x) = 3$ có tối đa $1$ nghiệm kép nên $g(x)$ chỉ có $1$ cực trị (loại).
   - Nếu $0 \le m - 4 < 3$ (tức $4 \le m < 7$), $h(x) = 3$ có $2$ nghiệm phân biệt, $h(x) = 0$ có tối đa $1$ nghiệm kép nên $g(x)$ có $1 + 2 = 3$ cực trị (loại).
   - Nếu $-3 \le m - 4 < 0$ (tức $1 \le m < 4$), $h(x) = 3$ có $2$ nghiệm phân biệt, $h(x) = 0$ có $2$ nghiệm phân biệt, $h(x) = -3$ có tối đa $1$ nghiệm kép nên tổng số điểm cực trị là $1 + 2 + 2 = 5$ (nhận).
   - Nếu $m - 4 < -3$ (tức $m < 1$), cả ba phương trình đều có $2$ nghiệm phân biệt nên tổng số cực trị là $1 + 2 + 2 + 2 = 7$ (loại).
6. Suy ra $m \in \{1; 2; 3\}$, có $3$ giá trị nguyên thỏa mãn.

- **Khi nào dùng.** Dùng khi cần trình bày bài tự luận chặt chẽ, chứng minh điểm nhọn có đổi dấu đạo hàm hay không, hoặc khi đề bài cho nhiều tham số lồng nhau.
- **Ưu điểm.** Không bỏ sót trường hợp biên $m - 4 = 0$ hay $m - 4 = -3$, minh bạch về nghiệm bội chẵn và bội lẻ.
- **Giới hạn dễ sai.** Dễ quên kiểm tra xem tại $h(x) = 0$ hàm $g(x)$ có thực sự đổi dấu không (nếu $u = 0$ là điểm cực trị của $f(u)$ thì $h(x) = 0$ có thể tạo nghiệm bội chẵn không phải cực trị).

### Cách 2. Kỹ thuật ghép trục trực quan (tối ưu tốc độ thi trắc nghiệm)

1. Lập bảng biến thiên của lõi $u(x) = |x^2 - 4x + m|$. Đỉnh parabol gốc $h(x)$ nằm tại $x = 2$ với tung độ $t = m - 4$.
2. Xét trực tiếp đồ thị đối xứng $F(v) = f(|v|)$ với $v = x^2 - 4x + m$. Vì $f(u)$ có $1$ cực trị dương $u = 3$, đồ thị $F(v)$ có đúng $3$ điểm cực trị tại $v = -3$, $v = 0$, và $v = 3$ (lần lượt là cực tiểu, cực đại nhọn, cực tiểu).
3. Bây giờ bài toán quy về hàm hợp không trị tuyệt đối $g(x) = F(v(x))$ với $v(x) = x^2 - 4x + m \in [t; +\infty)$.
4. Vẽ một dòng ghép trục duy nhất cho $v(x)$ đi từ $+\infty$ xuống $t = m - 4$ rồi lên $+\infty$. Để $g(x) = F(v(x))$ có đúng $5$ cực trị, trên mỗi nhánh đối xứng $(t; +\infty)$ phải quét qua đúng $2$ cực trị của $F(v)$ (tạo $2 \times 2 = 4$ cực trị) cộng thêm $1$ cực trị tại đáy $x = 2$.
5. Hai cực trị lớn nhất của $F(v)$ là $v = 3$ và $v = 0$. Do đó đáy $t = m - 4$ phải nằm trong nửa khoảng $[-3; 0)$, tức $-3 \le m - 4 < 0$, suy ra $1 \le m < 4$. Đáp số có $3$ giá trị nguyên.

- **Khi nào dùng.** Dùng trong mọi bài toán cực trị, đơn điệu và tương giao hàm hợp $f(u(x))$ ở kỳ thi THPT và ĐGNL cần xử lý dưới 90 giây.
- **Ưu điểm.** Gom biến đổi trị tuyệt đối vào hàm ngoài $F(v) = f(|v|)$ giúp tránh hoàn toàn việc chia trường hợp phức tạp. Thấy ngay dấu bằng tại biên $t = -3$ (khi $t = -3$ thì điểm $v = -3$ trùng đáy $x = 2$ nên không sinh thêm cực trị mới, còn tại $t = 0$ thì điểm $v = 0$ trùng đáy nên chỉ còn $3$ cực trị).
- **Giới hạn dễ sai.** Nếu học sinh đặt sai chiều tăng giảm khi chèn các điểm cực trị của $f(u)$ vào đoạn $[a; b]$ của $u(x)$, kết quả đếm cực đại và cực tiểu sẽ bị lộn ngược.

### Cách 3. Kiểm chứng bằng Casio và chọn hàm đại diện

1. Vì giả thiết chỉ cho hai cực trị của hàm bậc ba tại $x = -1$ ($y=4$) và $x = 3$ ($y=0$), ta dựng ngay hàm bậc ba cụ thể có $f'(x) = a(x+1)(x-3) = a(x^2 - 2x - 3)$. Chọn $a > 0$ sao cho $f(-1) - f(3) = 4$. Tích phân $\int_{-1}^3 (x^2 - 2x - 3)\,dx = -\frac{32}{3}$, vậy chọn $a = \frac{3}{8}$.
2. Suy ra hàm đại diện $f(x) = \frac{1}{8}x^3 - \frac{3}{8}x^2 - \frac{9}{8}x + \frac{27}{8}$ (kiểm tra $f(-1) = 4$ và $f(3) = 0$).
3. Dùng tính năng `TABLE` (`MENU 8` trên Casio fx-580VN X hoặc `Home -> Table` trên fx-880BTG) thử trực tiếp hai giá trị biên nghi ngờ là $m = 1$ (đáy $t = -3$) và $m = 4$ (đáy $t = 0$) với $g(x) = f(|x^2 - 4x + m|)$ trên đoạn $[-2; 6]$, bước nhảy `Step = 0.25`.
4. Quan sát cột $g(x)$ đổi chiều tăng giảm: với $m = 1$ đếm đúng $5$ lần đổi chiều, với $m = 0$ đếm ra $7$ lần, với $m = 4$ chỉ còn $3$ lần. Khẳng định chắc chắn đoạn nghiệm nguyên là $\{1; 2; 3\}$.

- **Khi nào dùng.** Dùng để kiểm chứng dấu bằng tại các giá trị biên (như $m = 1$ và $m = 4$) trong câu hỏi Phần III Trả lời ngắn, nơi sai lệch đúng $1$ giá trị nguyên sẽ mất trọn điểm.
- **Ưu điểm.** Phát hiện ngay lỗi dấu $<$ so với $\le$ chỉ trong 40 giây.
- **Giới hạn dễ sai.** Bước nhảy `Step` quá thưa có thể nhảy qua một cực trị rất hẹp quanh đỉnh parabol, nên cần thu hẹp miền khảo sát quanh $x = 2$ với `Step = 0.1`.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Câu hỏi Đúng/Sai)

Trong cấu trúc đề THPT 2025 và 2026, Phần II chấm điểm phi tuyến (đúng 1 ý được 0,1 điểm, đúng 2 ý được 0,25 điểm, đúng 3 ý được 0,5 điểm, đúng cả 4 ý được 1,0 điểm). Sai một ý tinh vi làm mất ngay một nửa số điểm của cả câu.

1. **Bẫy ký hiệu dấu hợp $\cup$ thay cho từ "và" trong khoảng đơn điệu.** Mệnh đề kiểu "Hàm số $y = \frac{2x-1}{x-1}$ nghịch biến trên $(-\infty; 1) \cup (1; +\infty)$" là **Sai**. Đáp án đúng phải ghi "nghịch biến trên từng khoảng $(-\infty; 1)$ và $(1; +\infty)$", vì $f(0) = 1 < f(2) = 3$ vi phạm định nghĩa nghịch biến trên tập hợp.
2. **Bẫy hàm hằng tại $y' = 0$ với mọi $x$.** Với hàm bậc nhất trên bậc nhất $y = \frac{mx + 1}{x + m}$, điều kiện đồng biến trên từng khoảng xác định là $m^2 - 1 > 0$, tuyệt đối không có dấu bằng vì khi $m = \pm 1$ hàm suy biến thành hàm hằng. Với hàm bậc ba $y = ax^3 + bx^2 + cx + d$, nếu $a$ chứa tham số $m$, bỏ quên xét $a = 0$ dẫn đến sai đáp án.
3. **Bẫy trộn lẫn đồ thị $f(x)$ và đồ thị $f'(x)$.** Đề cho đồ thị $y = f'(x)$ nhưng mệnh đề bẫy hỏi "Hàm số $f(x)$ đạt cực đại tại $x = 1$" trong khi $x = 1$ là điểm cực đại của đồ thị $f'(x)$ chứ không phải điểm $f'(x)$ đổi dấu từ dương sang âm.
4. **Bẫy tiệm cận đứng bị triệt tiêu bởi nghiệm tử.** Hàm $y = \frac{\sqrt{x+2} - 2}{x^2 - 4}$ có mẫu bằng $0$ tại $x = 2$ và $x = -2$, nhưng $x = 2$ triệt tiêu với tử (giới hạn hữu hạn bằng $\frac{1}{16}$), còn $x = -2$ nằm ở biên tập xác định $[-2; +\infty)$ nhưng tử khác $0$ nên có tiệm cận đứng $x = -2$ (giới hạn một phía $x \to -2^+$). Học sinh chỉ giải mẫu bằng $0$ sẽ kết luận sai số tiệm cận.
5. **Bẫy đọc cực trị của hàm không có đạo hàm tại $x_0$.** Mệnh đề "Nếu hàm số đạt cực trị tại $x_0$ thì $f'(x_0) = 0$" là **Sai** (phản ví dụ $y = |x|$ đạt cực tiểu tại $x = 0$ nhưng không có đạo hàm tại $0$). Mệnh đề đúng phải kèm điều kiện "hàm số có đạo hàm tại $x_0$".

### Bẫy trong Phần III (Câu hỏi Trả lời ngắn)

Phiếu tô Phần III chỉ nhận tối đa **4 ký tự** (kể cả dấu trừ `-` và dấu phẩy thập phân `,`).

1. **Bẫy bỏ qua miền xác định thực tế trong bài toán tối ưu.** Trong bài toán chi phí sản xuất với số lượng sản phẩm $x$ là số nguyên dương, nghiệm đạo hàm $x_0 = 12{,}4$ không thể làm đáp số nếu đề yêu cầu số sản phẩm nguyên; phải so sánh trực tiếp $f(12)$ và $f(13)$.
2. **Bẫy nhầm đơn vị đo trước khi làm tròn.** Bài toán cho bán kính bằng cm nhưng hỏi thể tích tối đa bằng lít ($\text{dm}^3$), hoặc cho hàm lợi nhuận đơn vị "triệu đồng" nhưng hỏi theo "nghìn đồng".
3. **Bẫy đếm thiếu hoặc thừa một đầu mút nguyên của tham số $m$.** Khi nghiệm của bất phương trình là $m \in (-3{,}2; 4]$ và đề đòi số nguyên dương, học sinh đếm cả $0$ hoặc đếm nhầm $-3$.
4. **Bẫy hàm bậc hai trên bậc nhất bị suy biến thành đường thẳng.** Hàm $y = \frac{x^2 + mx + 1}{x - 1}$ không có tiệm cận xiên khi tử chia hết cho mẫu (tức $1 + m + 1 = 0 \Leftrightarrow m = -2$).

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

Một bài học Chương 1 trên Ahademy không nên mở đầu bằng chuỗi định lý dài. Mẫu trình bày tối ưu gồm 6 khối tuần tự sau:

1. **Hook trực quan tương tác (30 giây).** Một bài toán thực tế ngắn kèm đồ thị động cho học sinh kéo thử điểm $x$ và nhìn thấy trực tiếp hệ số góc tiếp tuyến $f'(x)$ đổi màu (xanh khi tăng, đỏ khi giảm, vàng khi nằm ngang).
2. **Bản đồ song ánh Công thức, Bảng biến thiên và Đồ thị.** Trình bày song song ba cột để học sinh thấy một sự kiện (như $f'(x)$ đổi dấu từ $+$ sang $-$) hiển thị đồng thời ở cả ba ngôn ngữ.
3. **Khung phân dạng kèm "Cây quyết định chọn cách giải".** Trước khi vào ví dụ, cho học sinh sơ đồ phân nhánh: bài cho hàm tường minh hay đồ thị $f'(x)$, có cô lập được $m$ hay không, có trị tuyệt đối trong hay ngoài hàm $f$.
4. **Hộp "Cùng một bài toán, ba góc nhìn".** Với mỗi dạng VD và VDC, hiển thị dạng thẻ tab gồm Chuẩn tự luận, Ghép trục nhanh, và Kiểm chứng Casio, kèm so sánh thời gian làm bài thực tế.
5. **Thẻ cảnh báo bẫy (Trap Alert) gắn nhãn Phần II và Phần III.** Mỗi bài học chỉ đặt 2 đến 3 bẫy sát sườn nhất ngay sau ví dụ tương ứng, buộc học sinh bấm chọn Đúng hoặc Sai trước khi mở giải thích.
6. **Góc luyện tập thích ứng 3 tầng.** Tầng 1 kiểm tra đọc bảng biến thiên (NB và TH), Tầng 2 biến đổi tham số và ghép trục (VD), Tầng 3 mô hình hóa tối ưu thực tế với ô nhập Trả lời ngắn 4 ký tự mô phỏng đúng phiếu thi THPT.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer` (`packages/ui/src/stem/ComarkMarkdownRenderer.tsx`): hỗ trợ đầy đủ tiêu đề `h1` đến `h4`, bảng GFM để so sánh 3 bộ SGK hoặc dấu hệ số, 5 hộp callout (`tip`, `note`, `important`, `warning`, `caution`) dùng để gắn cảnh báo điều kiện xác định và bẫy đề thi, mục lục TOC tự động.
- Parser LaTeX nội bộ (`packages/ui/src/stem/StemMarkdownRenderer.tsx`): hiển thị tốt `\frac`, `\sqrt`, `\lim_{x \to +\infty}`, lũy thừa, chỉ số dưới, `\begin{cases}` cho hàm từng khúc và hệ điều kiện.
- Fence `math-2d` (`packages/domain/src/stem-blocks.ts`): vẽ được đường cong tường minh `f(x)` cơ bản như `x^3 - 3*x` trên miền `xDomain`, `yDomain` cố định.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Khối `variation-table` (Bảng biến thiên và Ghép trục) [Ưu tiên P0, xây mới]

Đây là khối quan trọng nhất của toàn bộ chương trình Toán 12 nhưng hệ thống hiện tại chưa có. GFM table không vẽ được mũi tên chéo đi lên, đi xuống, vạch sổ đôi `||` cho điểm không xác định, và không hỗ trợ cấu trúc 3 tầng của bảng ghép trục ($x$, $u(x)$, $f(u(x))$).

````markdown
```variation-table
{
  "mode": "composite",
  "xRow": ["-\\infty", "-1", "0", "1", "+\\infty"],
  "rows": [
    {
      "label": "u(x) = x^2 - 2x",
      "kind": "variation",
      "values": ["+\\infty", "3", "0", "-1", "+\\infty"],
      "criticalInsertions": [
        { "between": [0, 1], "value": "3" },
        { "between": [3, 4], "value": "3" }
      ]
    },
    {
      "label": "f'(u)",
      "kind": "sign",
      "marks": ["+", "0", "-", "||", "+", "0", "-"]
    },
    {
      "label": "f(u(x))",
      "kind": "variation",
      "nodes": [
        { "value": "+\\infty", "position": "top" },
        { "value": "0", "position": "bottom", "extrema": "min" },
        { "value": "4", "position": "top", "extrema": "max" },
        { "value": "0", "position": "bottom", "extrema": "min" },
        { "value": "+\\infty", "position": "top" }
      ]
    }
  ]
}
```
````

#### 2. Nâng cấp `math-2d` v2 [Ưu tiên P0, nâng cấp]

Bổ sung bốn thuộc tính cho `Math2DBlockSpec` trong `packages/domain/src/stem-blocks.ts` gồm `asymptotes` (đứng, ngang, xiên nét đứt), `points` (đánh dấu cực đại, cực tiểu, điểm uốn, tâm đối xứng, chấm tròn rỗng cho điểm loại trừ), `tangents` (tiếp tuyến tại $x_0$), và `sliders` (thanh trượt tham số $m$ tương tác ngay trong đồ thị để học sinh kéo đường thẳng $y = m$ kiểm tra tương giao).

````markdown
```math-2d
{
  "xDomain": [-5, 5],
  "yDomain": [-6, 6],
  "functions": [
    { "id": "f1", "expression": "(x^2 - 2*x + 2)/(x - 1)", "labelLatex": "y = \\frac{x^2-2x+2}{x-1}", "discontinuities": [1] }
  ],
  "asymptotes": [
    { "kind": "vertical", "x": 1, "style": "dashed", "labelLatex": "x = 1" },
    { "kind": "oblique", "expression": "x - 1", "style": "dashed", "labelLatex": "y = x - 1" }
  ],
  "points": [
    { "x": 0, "y": -2, "kind": "local_max", "label": "CĐ (0;-2)" },
    { "x": 2, "y": 2, "kind": "local_min", "label": "CT (2;2)" },
    { "x": 1, "y": 0, "kind": "symmetry_center", "label": "I(1;0)" }
  ],
  "sliders": [
    { "symbol": "m", "min": -5, "max": 5, "step": 0.5, "initial": 1, "lineExpression": "m" }
  ]
}
```
````

#### 3. Khối MDC `::method-compare` và `::casio-steps` [Ưu tiên P1, xây mới]

`ComarkMarkdownRenderer` đã nạp plugin `comark/plugins/components`, chỉ cần đăng ký component UI dạng tab so sánh nhiều cách giải và mô phỏng phím bấm Casio fx-580VN X / fx-880BTG.

````markdown
::method-compare{problemId="math12-ch1-ghep-truc-01"}
#tab{label="Cách 1. Tự luận chuẩn" time="4 phút"}
Nội dung giải bằng đạo hàm và biện luận hệ phương trình.
#tab{label="Cách 2. Ghép trục nhanh" time="90 giây"}
Nội dung giải bằng sơ đồ ghép trục 3 dòng.
#tab{label="Cách 3. Kiểm chứng Casio" time="45 giây"}
::casio-steps{model="fx-580VNX"}
- Nhấn `MENU` `8` để mở chế độ Table.
- Nhập `f(x) = 1/8*X^3 - 3/8*X^2 - 9/8*X + 27/8` với `X` thay bằng `Abs(X^2 - 4X + 1)`.
- Đặt `Start = -2`, `End = 6`, `Step = 0.25` rồi đếm số lần đổi chiều.
::
::
````

#### 4. Nâng cấp Interactive Lab thành `FunctionTransformLab` [Ưu tiên P1, xây mới]

`ParameterSandboxManipulative` hiện tại chỉ tính tuyến tính `multiplier * x`, không thể minh họa phép lật đồ thị $|f(x)|$, đối xứng $f(|x|)$, hay kéo kích thước hộp $x$ xem thể tích $V(x)$ đạt cực đại. Cần một lab mới cho phép gạt công tắc biến đổi đồ thị và thấy ngay số cực trị cập nhật trực tiếp.

#### 5. Mở rộng parser LaTeX [Ưu tiên P1, nâng cấp]

`StemMarkdownRenderer.tsx` cần bổ sung `\begin{aligned}` (căn thẳng dấu `=` khi giải hệ phương trình cực trị), `\boxed{}` (đóng khung đáp số cuối), `\xrightarrow` và `\cancel{}` (rút gọn nhân tử chung khi kiểm tra tiệm cận đứng bị triệt tiêu).

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự theo dạng và mức độ

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C1-D1` (Đơn điệu) | 12 bài (4 NB, 4 TH, 2 VD, 2 VDC) | NB đến VDC | Phần I, Phần II |
| `M12-C1-D2` (Cực trị và ghép trục) | 16 bài (3 NB, 4 TH, 5 VD, 4 VDC) | NB đến VDC | Phần I, Phần II, Phần III |
| `M12-C1-D3` (GTLN và GTNN) | 10 bài (3 NB, 3 TH, 2 VD, 2 VDC) | NB đến VDC | Phần I, Phần III |
| `M12-C1-D4` (Tiệm cận đứng, ngang, xiên) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Phần I, Phần II |
| `M12-C1-D5` (Nhận dạng đồ thị và tương giao) | 12 bài (4 NB, 4 TH, 4 VD) | NB đến VD | Phần I, Phần II |
| `M12-C1-D6` (Tối ưu thực tế) | 12 bài (2 TH, 6 VD, 4 VDC) | TH đến VDC | Phần II, Phần III |

### Liên kết đặc trưng các kỳ thi lớn

- **Kỳ thi tốt nghiệp THPT (từ 2025 theo QĐ 764/QĐ-BGDĐT).** Chương 1 chiếm tỷ trọng lớn nhất trong toàn đề. Phần I kiểm tra đọc đồ thị, tiệm cận xiên, cực trị cơ bản. Phần II luôn có ít nhất 1 câu 4 ý kiểm tra liên hoàn từ khảo sát hàm số (thường là hàm bậc hai trên bậc nhất hoặc hàm thực tế như nồng độ, vận tốc, doanh thu). Phần III gần như chắc chắn có 1 câu tối ưu thực tế yêu cầu làm tròn đến hàng phần mười hoặc hàng đơn vị.
- **ĐGNL ĐHQG Hà Nội (HSA).** Thường gài bẫy mạnh ở phần đồ thị $f'(x)$ và câu hỏi điền đáp án về số giá trị nguyên của tham số $m$ liên quan đến hàm hợp và trị tuyệt đối.
- **ĐGNL ĐHQG TP.HCM (V-ACT).** Ưa chuộng các bài toán mô hình hóa thực tế (kinh tế, nông nghiệp, vật lý) đòi hỏi đọc hiểu đoạn văn bản dài 4 đến 6 dòng rồi mới rút ra hàm số cần tối ưu.
- **Đánh giá tư duy ĐHBK Hà Nội (TSA).** Nhấn mạnh dạng kéo thả và Đúng/Sai kiểm tra tư duy bản chất về tiệm cận, điều kiện đủ của cực trị, và ghép trục hàm hợp nhiều tầng.

### Nguyên tắc thiết kế bộ đề tương tự (Isomorphic Generator)

Mỗi bài học trên Ahademy cần lưu metadata liên kết trực tiếp giữa sub-type (ví dụ `M12-C1-D2-ghep-truc`) với 3 mức bài tương tự gồm: bài đồng dạng chỉ đổi số liệu (củng cố phản xạ), bài đảo giả thiết (cho bảng biến thiên thay vì đồ thị), và bài trích đề thật có gắn nguồn (năm thi, mã đề, kỳ thi) để học sinh mở ngay vào `ExamSimulator`.

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Hiển thị bảng biến thiên và bảng ghép trục trên màn hình điện thoại 375px.** Bảng ghép trục thường có 7 đến 11 cột. Nếu nén vừa khít màn hình điện thoại, chữ số và mũi tên sẽ đè lên nhau không đọc nổi. Cần thiết kế container cuộn ngang có cột tiêu đề trái ($x, u, f'(u), f(u)$) ghim cố định (`position: sticky; left: 0`), kèm nút mở toàn màn hình xoay ngang hoặc thu phóng hai ngón tay.
2. **Độ trễ chuyển đổi giữa hàm trùng phương cũ và hàm bậc hai trên bậc nhất mới.** Rất nhiều ngân hàng đề trên mạng vẫn tràn ngập hàm trùng phương $y = ax^4 + bx^2 + c$ trong khi thiếu hụt bài tập chất lượng về tiệm cận xiên và cực trị hàm bậc hai trên bậc nhất của GDPT 2018. Đội nội dung cần kiểm duyệt tỷ lệ phủ đúng trọng tâm mới.
3. **Thiếu cầu nối kiến thức nền (Prerequisite Bridge) cho phần giới hạn và bất phương trình bậc hai.** Hơn 60% lỗi sai ở Chương 1 lớp 12 không đến từ đạo hàm mà đến từ việc học sinh quên xét dấu tam thức bậc hai (lớp 10) hoặc quên tính giới hạn vô định $\frac{\infty}{\infty}, \frac{0}{0}$ (lớp 11). Cần gắn chip kiến thức tiên quyết (`::prerequisite-chip`) cho phép xem nhanh thẻ nhắc công thức trong 15 giây mà không rời khỏi trang bài học.
4. **Học sinh lệ thuộc máy tính Casio nhưng không biết tự kiểm chứng giới hạn.** Nhiều học sinh dùng `CALC` với $x = 10^9$ cho hàm chứa $e^x$ bị tràn số `Math ERROR` rồi kết luận sai không có tiệm cận ngang. Cần hướng dẫn rõ ngưỡng an toàn (như $x = 50$ cho hàm mũ, $x = 10^6$ cho đa thức và phân thức).
5. **Liên kết liên môn chưa được khai thác.** Khái niệm cực trị và tốc độ biến thiên của Chương 1 nối trực tiếp sang Vật lý 12 (cực đại vận tốc và gia tốc trong dao động điều hòa, công suất cực đại mạch điện) và Hóa học 12 (tốc độ phản ứng tức thời). Thêm một thẻ nhỏ "Góc liên môn" sẽ giúp học sinh thi khối A00 và A01 nhớ bản chất đạo hàm lâu hơn rất nhiều.
6. **Khả năng tương phản chế độ tối (Dark mode) cho đồ thị nhiều màu.** Khi vẽ đồng thời đồ thị $f(x)$, $f'(x)$, hai đường tiệm cận và đường ngang $y = m$, bảng màu phải dùng token ngữ nghĩa tách biệt nét liền, nét đứt, nét chấm gạch thay vì chỉ dựa vào màu sắc, bảo đảm học sinh mù màu nhẹ hoặc đọc ở chế độ tối vẫn phân biệt rõ từng đường.
