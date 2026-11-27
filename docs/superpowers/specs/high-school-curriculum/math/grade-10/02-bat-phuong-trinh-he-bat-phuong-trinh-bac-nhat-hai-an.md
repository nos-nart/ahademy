---
topicId: "math-10-ch02-bat-phuong-trinh-he-bat-phuong-trinh-bac-nhat-hai-an"
subject: "math"
grade: 10
chapterNumber: 2
title: "Bất phương trình và hệ bất phương trình bậc nhất hai ẩn"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn (Bài 3, Bài 4)"
  ctst: "Toán 10, Tập 1, Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn (Bài 1, Bài 2)"
  cd: "Toán 10, Tập 1, Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn (Bài 1, Bài 2)"
examWeight:
  thptNational: "1 câu mức VD/VDC dạng bài toán tối ưu thực tiễn (Phần II Đúng/Sai hoặc Phần III Trả lời ngắn), là một trong các nguồn bài toán thực tế chủ lực của đề THPT từ 2025"
  dgnl: "1 câu tối ưu hóa kinh tế, sản xuất hoặc đọc miền nghiệm trong HSA, V-ACT, TSA"
  schoolTests: "25% đến 30% đề kiểm tra giữa kỳ 1 lớp 10"
estimatedStudyHours:
  core: 9
  mastery: 15
prerequisites:
  - "math-10-ch01-menh-de-va-tap-hop"
  - "Vẽ đường thẳng y = ax + b trên mặt phẳng tọa độ Oxy và giải hệ hai phương trình bậc nhất hai ẩn (Toán 9)"
unlocks:
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
  - "math-12-bai-toan-toi-uu-thuc-te"
  - "math-10-ch08-chuyen-de-he-phuong-trinh-bac-nhat-ba-an"
---

# Chương 2: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Một phương trình bậc nhất hai ẩn $ax + by = c$ (với $a, b$ không đồng thời bằng $0$) cắt mặt phẳng tọa độ $Oxy$ thành hai nửa tách biệt. Bất phương trình bậc nhất hai ẩn chọn lấy một trong hai nửa mặt phẳng đó làm miền nghiệm. Khi ta ghép nhiều bất phương trình lại thành một hệ, miền nghiệm chung là phần giao của các nửa mặt phẳng, thường tạo thành một miền đa giác lồi khép kín (hoặc miền đa giác mở không bị chặn).

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5): hãy hình dung một mảnh đất phẳng, mỗi bất phương trình là một hàng rào thẳng cấm bước sang phía bên kia. Có 4 hay 5 hàng rào cắt nhau sẽ quây lại một mảnh sân hình đa giác. Nếu mảnh sân đó nghiêng đều về một hướng (như mặt bàn nghiêng tượng trưng cho biểu thức lợi nhuận $F(x, y) = px + qy$), thì điểm cao nhất và điểm thấp nhất của mặt bàn luôn nằm ở một trong các góc (đỉnh) của mảnh sân chứ không bao giờ nằm trơ trọi giữa sân.

### Điểm chạm thực tế (Real-world hook)

Đây là phiên bản sơ khai của Quy hoạch tuyến tính (Linear Programming), công cụ cốt lõi trong vận trù học và quản trị chuỗi cung ứng. Các nhà máy dùng mô hình này mỗi ngày để quyết định sản xuất bao nhiêu sản phẩm loại A và loại B nhằm tối đa hóa lợi nhuận dưới giới hạn giờ máy, nguyên liệu và nhân công. Trong nông nghiệp hoặc dinh dưỡng, mô hình giúp pha trộn khẩu phần ăn đạt đủ lượng đạm và vitamin tối thiểu với chi phí thấp nhất.

### Mục tiêu học sinh cần đạt

- Nhận biết bất phương trình bậc nhất hai ẩn, hệ bất phương trình bậc nhất hai ẩn và kiểm tra một cặp số $(x_0; y_0)$ có phải là nghiệm hay không.
- Biểu diễn chính xác miền nghiệm của một bất phương trình và một hệ bất phương trình bậc nhất hai ẩn trên mặt phẳng tọa độ $Oxy$, phân biệt rõ đường bờ nét liền ($\le, \ge$) và nét đứt ($<, >$).
- Đọc ngược được bất phương trình hoặc hệ bất phương trình từ một hình vẽ miền nghiệm cho sẵn.
- Chuyển hóa bài toán thực tiễn (sản xuất, vận tải, pha chế, phân bổ nguồn lực) thành hệ bất phương trình ràng buộc và hàm mục tiêu $F(x, y) = px + qy$.
- Tìm giá trị lớn nhất, giá trị nhỏ nhất của $F(x, y) = px + qy$ trên miền đa giác lồi, bao gồm việc xử lý điều kiện nghiệm nguyên $x, y \in \mathbb{N}$ và trường hợp miền nghiệm không bị chặn.

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Quy ước biểu diễn miền nghiệm | Gạch bỏ phần không thuộc miền nghiệm; phần trắng không bị gạch là miền nghiệm. | Gạch bỏ phần không là miền nghiệm; phần không bị gạch là miền nghiệm. | Sử dụng cả tô màu trực tiếp miền nghiệm (tô xanh/vàng) ở bài đơn lẫn gạch bỏ ở hệ, học sinh cần đọc kỹ chú thích từng hình. |
| Cách gọi miền đa giác | Gọi "miền đa giác $A_1A_2\dots A_n$" bao gồm cả các cạnh biên. | Nhấn mạnh phân biệt miền đa giác bị chặn và miền nghiệm không bị chặn (chỉ có GTNN hoặc chỉ có GTLN). | Trình bày ngắn gọn, nêu định lí thừa nhận giá trị cực trị đạt tại đỉnh của miền đa giác. |
| Ngữ cảnh thực tiễn chủ đạo | Bài toán sản xuất, dinh dưỡng, gian hàng hội chợ và thuê xe vận chuyển. | Bài toán kinh doanh, nông nghiệp và bài toán cho vay, đầu tư vốn. | Bài toán sản xuất hai loại sản phẩm, pha chế nước giải khát và trồng cây ăn quả. |
| Trình tự so với chương trình 2006 | Trước đây là một mục nhỏ ở Chương IV Đại số 10 (HK2); nay tách thành trọn Chương II ngay đầu HK1 và trở thành trọng tâm ứng dụng thực tế. | Tương tự, đặt ngay Chương II HK1. | Tương tự, đặt ngay Chương II HK1. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Nhận diện bất phương trình, hệ bất phương trình và kiểm tra nghiệm

1. **Dạng 1.1: Nhận diện dạng chuẩn bậc nhất hai ẩn**
   - Mức độ: NB.
   - Dấu hiệu nhận biết: Cho 4 biểu thức chứa $x^2, xy, \frac{1}{x}, \sqrt{y}$ lẫn với biểu thức tuyến tính $ax + by \le c$.
   - Kỹ năng cốt lõi: Kiểm tra bậc của $x$ và $y$ đều bằng 1, không có tích $xy$, hệ số $a, b$ không đồng thời bằng 0.

2. **Dạng 1.2: Kiểm tra điểm $(x_0; y_0)$ thuộc miền nghiệm**
   - Mức độ: NB.
   - Dấu hiệu nhận biết: Cho hệ bất phương trình và 4 điểm tọa độ, hỏi điểm nào thuộc hoặc không thuộc miền nghiệm.
   - Kỹ năng cốt lõi: Thay lần lượt tọa độ vào từng bất phương trình trong hệ; chỉ cần vi phạm 1 bất phương trình là loại ngay.

### Dạng 2: Biểu diễn hình học miền nghiệm và đọc ngược hệ từ hình vẽ

1. **Dạng 2.1: Vẽ miền nghiệm của một bất phương trình và một hệ bất phương trình**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Yêu cầu biểu diễn miền nghiệm trên mặt phẳng $Oxy$, tính diện tích miền nghiệm hoặc đếm số đỉnh của đa giác miền nghiệm.
   - Kỹ năng cốt lõi: Vẽ bờ $d: ax + by = c$ qua 2 giao điểm với trục tọa độ, thử điểm mẫu $O(0; 0)$ nếu $c \neq 0$ (hoặc $(1; 0)$ nếu $d$ đi qua $O$), gạch bỏ miền không thỏa mãn.

2. **Dạng 2.2: Đọc ngược hệ bất phương trình từ hình vẽ cho trước**
   - Mức độ: TH.
   - Dấu hiệu nhận biết: Cho hình vẽ sẵn có các đường thẳng đi qua điểm cắt trục rõ ràng và phần gạch chéo/tô màu, hỏi đó là miền nghiệm của hệ nào.
   - Kỹ năng cốt lõi: Viết phương trình đoạn chắn $\frac{x}{x_0} + \frac{y}{y_0} = 1$ cho từng đường bờ, kiểm tra nét liền hay nét đứt, lấy một điểm nằm trong miền không bị gạch để xác định chiều bất đẳng thức.

3. **Dạng 2.3: Bài toán chứa tham số $m$ liên quan miền nghiệm**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Tìm $m$ để miền nghiệm chứa một điểm cố định, chứa trọn một đoạn thẳng/tam giác, có diện tích bằng $S_0$, hoặc để hệ vô nghiệm.
   - Kỹ năng cốt lõi: Xét vị trí tương đối giữa đường bờ chứa $m$ và các đỉnh cố định của miền phần còn lại.

### Dạng 3: Tìm GTLN và GTNN của biểu thức tuyến tính $F(x, y) = px + qy$

1. **Dạng 3.1: Miền nghiệm là đa giác lồi khép kín cho sẵn hệ**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho trực tiếp hệ 3 đến 5 bất phương trình, tìm $\max F$ và $\min F$.
   - Kỹ năng cốt lõi: Tìm tọa độ tất cả các đỉnh của miền đa giác (giải hệ giao điểm từng cặp đường bờ kề nhau và lọc theo các bất phương trình còn lại), thay vào $F(x, y)$ rồi so sánh.

2. **Dạng 3.2: Miền nghiệm không bị chặn (đa giác mở)**
   - Mức độ: VD.
   - Dấu hiệu nhận biết: Hệ có các bất phương trình dạng $x \ge 0, y \ge 0, a_1 x + b_1 y \ge c_1, a_2 x + b_2 y \ge c_2$ mở rộng ra vô cực ở góc phần tư thứ nhất; thường yêu cầu tìm GTNN (chi phí thấp nhất).
   - Kỹ năng cốt lõi: Xác định các đỉnh góc phía dưới, kiểm tra hướng tăng của đường mức $px + qy = k$ để khẳng định $F$ có GTNN tại đỉnh và không có GTLN.

3. **Dạng 3.3: Miền nghiệm chứa tham số trong hàm mục tiêu hoặc ràng buộc**
   - Mức độ: VDC.
   - Dấu hiệu nhận biết: Cho $F(x, y) = mx + y$ đạt GTLN duy nhất tại một đỉnh $C$, hoặc đạt GTLN trên cả một cạnh $BC$, tìm tham số $m$.
   - Kỹ năng cốt lõi: Dùng điều kiện so sánh giá trị tại đỉnh $F(C) > F(A), F(C) > F(B)$ hoặc so sánh hệ số góc đường mức $mx + y = k$ với hệ số góc hai cạnh kề đỉnh $C$.

### Dạng 4: Mô hình hóa bài toán tối ưu thực tiễn (Quy hoạch tuyến tính)

1. **Dạng 4.1: Bài toán tối ưu lợi nhuận, doanh thu, sản lượng (cực đại trên miền bị chặn)**
   - Mức độ: VD.
   - Dấu hiệu nhận biết: Phân bổ nguyên liệu, thời gian, diện tích trồng trọt, sản xuất 2 mặt hàng $X$ và $Y$ có ràng buộc "tối đa", "không vượt quá".

2. **Dạng 4.2: Bài toán tối thiểu hóa chi phí (pha chế, dinh dưỡng, vận tải)**
   - Mức độ: VD.
   - Dấu hiệu nhận biết: Ràng buộc dạng "ít nhất", "tối thiểu phải đạt", thuê hai loại xe chở khách và hàng, phối trộn hai loại thức ăn gia súc.

3. **Dạng 4.3: Bài toán tối ưu có ràng buộc nghiệm nguyên $x, y \in \mathbb{N}$ khi đỉnh đa giác có tọa độ không nguyên**
   - Mức độ: VDC.
   - Dấu hiệu nhận biết: Số chiếc máy, số xe thuê, số sản phẩm nguyên chiếc; đỉnh tối ưu liên tục ra phân số (ví dụ $x = 3{,}4; y = 5{,}2$).
   - Kỹ năng cốt lõi: Không được làm tròn cơ học đỉnh sang số nguyên gần nhất vì điểm làm tròn có thể rơi ra ngoài miền nghiệm; phải xét tất cả các điểm lưới nguyên nằm trong miền nghiệm gần đường mức cực trị nhất.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC)

Một xưởng mộc sản xuất hai loại bàn học $X$ và $Y$. Để hoàn thiện một bàn loại $X$ cần 2 giờ cắt gỗ và 3 giờ lắp ráp, mang lại lợi nhuận 400 nghìn đồng. Để hoàn thiện một bàn loại $Y$ cần 4 giờ cắt gỗ và 2 giờ lắp ráp, mang lại lợi nhuận 500 nghìn đồng. Trong một tuần, xưởng có tối đa 40 giờ cắt gỗ và 36 giờ lắp ráp. Theo hợp đồng sẵn có, mỗi tuần xưởng phải làm ít nhất 2 bàn loại $X$ và tổng số bàn cả hai loại không vượt quá 13 chiếc. Tìm lợi nhuận lớn nhất (đơn vị: triệu đồng) mà xưởng có thể thu được trong một tuần.

### Cách 1: Giải chuẩn tự luận (Vẽ miền nghiệm đa giác lồi và tính giá trị tại các đỉnh)

**Bước 1.** Gọi $x, y$ lần lượt là số bàn loại $X$ và loại $Y$ sản xuất trong tuần ($x, y \in \mathbb{N}$).
Hàm mục tiêu lợi nhuận (đơn vị triệu đồng) là $F(x, y) = 0{,}4x + 0{,}5y$.
Hệ bất phương trình ràng buộc:
$$\begin{cases} 2x + 4y \le 40 \\ 3x + 2y \le 36 \\ x + y \le 13 \\ x \ge 2 \\ y \ge 0 \end{cases} \Leftrightarrow \begin{cases} x + 2y \le 20 \quad (d_1) \\ 3x + 2y \le 36 \quad (d_2) \\ x + y \le 13 \quad (d_3) \\ x \ge 2 \quad (d_4) \\ y \ge 0 \quad (d_5) \end{cases}$$

**Bước 2.** Vẽ 5 đường thẳng bờ trên mặt phẳng $Oxy$, gạch bỏ các miền không thỏa mãn. Miền nghiệm là miền ngũ giác lồi $ABCDE$ với tọa độ các đỉnh:
- $A(2; 0)$ là giao của $d_4$ và $d_5$.
- $B(12; 0)$ là giao của $d_2$ và $d_5$ (thỏa mãn $d_1, d_3, d_4$).
- $C(10; 3)$ là giao của $d_2$ và $d_3$ (kiểm tra $d_1: 10 + 6 = 16 \le 20$, thỏa mãn).
- $D(6; 7)$ là giao của $d_3$ và $d_1$ (kiểm tra $d_2: 3\cdot 6 + 2\cdot 7 = 32 \le 36$, thỏa mãn).
- $E(2; 9)$ là giao của $d_1$ và $d_4$ (kiểm tra $d_2: 24 \le 36$, $d_3: 11 \le 13$, thỏa mãn).

**Bước 3.** Tính giá trị $F(x, y) = 0{,}4x + 0{,}5y$ tại 5 đỉnh:
- $F(A) = 0{,}4(2) + 0{,}5(0) = 0{,}8$.
- $F(B) = 0{,}4(12) + 0{,}5(0) = 4{,}8$.
- $F(C) = 0{,}4(10) + 0{,}5(3) = 5{,}5$.
- $F(D) = 0{,}4(6) + 0{,}5(7) = 5{,}9$.
- $F(E) = 0{,}4(2) + 0{,}5(9) = 5{,}3$.

Vì tọa độ đỉnh $D(6; 7)$ đều là số tự nhiên nên lợi nhuận lớn nhất là $5{,}9$ triệu đồng khi sản xuất 6 bàn loại $X$ và 7 bàn loại $Y$.

- **Khi nào dùng:** Khi làm bài tự luận yêu cầu vẽ hình hoặc khi số ràng buộc từ 3 đến 5 đường thẳng cần quan sát trực tiếp cấu trúc đa giác.
- **Ưu điểm:** Trực quan, chắc chắn không bỏ sót đỉnh nếu vẽ đúng tỉ lệ trên lưới ô vuông.
- **Giới hạn dễ sai:** Nếu vẽ lệch tỉ lệ trên giấy nháp, học sinh dễ nhận nhầm giao điểm $d_1 \cap d_2 = (8; 6)$ là một đỉnh của miền nghiệm dù $(8; 6)$ vi phạm ràng buộc $x + y \le 13$ (tạo ra đáp án sai $6{,}2$ triệu đồng).

### Cách 2: Kỹ thuật nhanh tổ hợp tuyến tính theo hệ số góc đường mức

So sánh tỉ số hệ số của $x$ trên hệ số của $y$ trong hàm mục tiêu và các bất phương trình chặn trên:
- Hàm mục tiêu $F$: $\frac{0{,}4}{0{,}5} = 0{,}8$.
- Đường $d_1$ ($x + 2y \le 20$): $\frac{1}{2} = 0{,}5$.
- Đường $d_3$ ($x + y \le 13$): $\frac{1}{1} = 1$.
- Đường $d_2$ ($3x + 2y \le 36$): $\frac{3}{2} = 1{,}5$.

Nhận thấy tỉ số $0{,}8$ kẹp giữa $0{,}5$ (của $d_1$) và $1$ (của $d_3$). Ta tìm hai hệ số dương $\alpha, \beta$ sao cho:
$$0{,}4x + 0{,}5y = \alpha(x + 2y) + \beta(x + y) \Leftrightarrow \begin{cases} \alpha + \beta = 0{,}4 \\ 2\alpha + \beta = 0{,}5 \end{cases} \Leftrightarrow \begin{cases} \alpha = 0{,}1 > 0 \\ \beta = 0{,}3 > 0 \end{cases}$$

Suy ra trực tiếp:
$$F(x, y) = 0{,}1(x + 2y) + 0{,}3(x + y) \le 0{,}1(20) + 0{,}3(13) = 2 + 3{,}9 = 5{,}9.$$
Dấu bằng xảy ra khi và chỉ khi $x + 2y = 20$ và $x + y = 13$, giải ra $(x; y) = (6; 7)$. Thay $(6; 7)$ vào các điều kiện còn lại ($3\cdot 6 + 2\cdot 7 = 32 \le 36$, $x = 6 \ge 2$, $y = 7 \ge 0$, nguyên) thấy đều thỏa mãn. Kết luận ngay $\max F = 5{,}9$.

- **Khi nào dùng:** Phòng thi trắc nghiệm THPT hoặc ĐGNL muốn giải trong 30 giây mà không cần vẽ hệ trục tọa độ.
- **Ưu điểm:** Không cần kẻ hình, không sợ nhìn nhầm đỉnh trên hình nháp, chứng minh bất đẳng thức tuyệt đối chặt chẽ.
- **Giới hạn dễ sai:** Nếu cặp đường bờ kẹp tỉ số cho giao điểm vi phạm một bất phương trình khác (hoặc tọa độ giao điểm không nguyên trong bài toán nguyên), cần chuyển sang cặp đường kề kế tiếp.

### Cách 3: Kiểm chứng nhanh bằng máy tính Casio fx-580VN X (Menu 9 kết hợp lệnh CALC)

1. Dùng `MENU 9 -> 1 -> 2` (Hệ phương trình bậc nhất 2 ẩn) để giải nhanh giao điểm của các cặp đường bờ có khả năng tạo đỉnh ngoài cùng:
   - $d_1 \cap d_2 \Rightarrow (8; 6)$. Kiểm tra $d_3$: $8 + 6 = 14 > 13$ (loại ngay điểm bẫy).
   - $d_1 \cap d_3 \Rightarrow (6; 7)$. Kiểm tra $d_2$: $3(6) + 2(7) = 32 \le 36$ (nhận).
   - $d_2 \cap d_3 \Rightarrow (10; 3)$. Kiểm tra $d_1$: $10 + 6 = 16 \le 20$ (nhận).
2. Nhập biểu thức `0.4X + 0.5Y` ở chế độ tính thường (`MENU 1`), nhấn `CALC` lần lượt cho các đỉnh hợp lệ $(6; 7)$, $(10; 3)$, $(2; 9)$, $(12; 0)$ để đối chiếu kết quả $5{,}9 > 5{,}5 > 5{,}3 > 4{,}8$.

- **Khi nào dùng:** Kiểm tra lại toàn bộ tọa độ đỉnh và tránh cộng trừ nhẩm sai trong Phần III Trả lời ngắn.
- **Ưu điểm:** Loại trừ 100% lỗi bấm nhầm hệ phương trình và phát hiện ngay giao điểm "ma" nằm ngoài miền nghiệm.
- **Giới hạn dễ sai:** Với $k$ đường bờ có tới $C_k^2$ cặp giao điểm; học sinh không vẽ phác thảo sơ bộ sẽ mất thời gian bấm các cặp giao điểm vô nghĩa.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy không đồng nhất quy ước tô màu và gạch bỏ trên hình vẽ.** Đề cho sẵn hình vẽ nhưng trong câu dẫn ghi "phần tô đậm (kể cả bờ) là miền nghiệm" thay vì quy ước "phần không bị gạch là miền nghiệm". Học sinh làm theo thói quen chọn điểm $O(0; 0)$ sẽ đảo ngược toàn bộ chiều bất đẳng thức.
2. **Bẫy chọn nhầm điểm thử $O(0; 0)$ khi đường thẳng bờ đi qua gốc tọa độ.** Với bất phương trình $2x - 3y \ge 0$, gốc $O(0; 0)$ nằm ngay trên bờ nên không thể dùng để phân định nửa mặt phẳng. Phải đổi điểm thử sang $(1; 0)$ hoặc $(0; 1)$.
3. **Bẫy biên nét liền và biên nét đứt.** Đề Phần II hay gài một mệnh đề như "Điểm $M(2; 1)$ thuộc miền nghiệm của hệ" trong khi $M$ nằm đúng trên bờ của một bất phương trình chặt ($x + y < 3$).
4. **Bẫy khẳng định miền nghiệm không bị chặn vẫn có cả GTLN và GTNN.** Miền nghiệm mở ra vô cực theo tia $Ox, Oy$ dương thường chỉ có GTNN của $F = px + qy$ (với $p, q > 0$) và không tồn tại GTLN.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy đổi đơn vị tiền tệ và thời gian.** Đề cho lợi nhuận theo "nghìn đồng" nhưng câu hỏi yêu cầu "đơn vị: triệu đồng" hoặc cho thời gian máy bằng "phút" trong khi giới hạn tuần cho bằng "giờ".
2. **Bẫy bỏ sót ràng buộc ẩn $x \ge 0, y \ge 0$ hoặc bỏ sót giao điểm "ma".** Nhiều bài có 3 đường bờ nghiêng cắt nhau tạo ra một giao điểm cho $F$ lớn hơn, nhưng điểm đó nằm ngoài miền nghiệm vì vi phạm bất phương trình thứ tư (như điểm $(8; 6)$ ở ví dụ Mục 3).
3. **Bẫy làm tròn cơ học khi đỉnh đa giác không nguyên.** Ví dụ bài toán thuê số xe $x, y \in \mathbb{N}$ có đỉnh tối ưu là $(3{,}6; 4{,}4)$. Nếu làm tròn thành $(4; 4)$ có thể vi phạm ràng buộc tổng tải trọng; phải kiểm tra các điểm nguyên lân cận $(3; 4), (4; 4), (3; 5), (4; 3)$ xem điểm nào thực sự thuộc miền nghiệm và tối ưu $F$.
4. **Bẫy đọc nhầm chữ "nhiều nhất" vs "ít nhất" và "không ít hơn" vs "không quá".** Đổi nhầm một chiều bất đẳng thức khiến miền nghiệm bị thu về tập rỗng hoặc trượt sang góc đối diện.

---

## 5. Mẫu trình bày nội dung tối ưu

Bài học Chương 2 trên Ahademy nên được tổ chức theo 4 khối chuẩn gắn với luồng tư duy thực nghiệm:

1. **Bảng ánh xạ câu chữ sang bất đẳng thức (Translation Table).** Đặt ngay đầu mục bài toán thực tế một bảng 2 cột ánh xạ trực tiếp các cụm từ đời sống ("tối đa", "không vượt quá", "ít nhất", "không ít hơn", "tỉ lệ ít nhất 2:1") sang biểu thức đại số tương ứng.
2. **Trình diễn từng lớp nửa mặt phẳng (Layer-by-layer reveal).** Thay vì hiển thị ngay một hình chằng chịt 5 đường kẻ khiến học sinh lớp 10 bị rối mắt, cho phép bật lần lượt từng bất phương trình từ $d_1$ đến $d_5$ để học sinh nhìn miền đa giác bị cắt gọn dần sau mỗi ràng buộc.
3. **Hoạt ảnh đường mức trượt song song (Sliding objective line $px + qy = k$).** Đây là chìa khóa sư phạm quan trọng nhất của chương: khi trượt thanh $k$, đường thẳng $px + qy = k$ di chuyển song song quét qua đa giác $ABCDE$ và chạm vào điểm cuối cùng chính là đỉnh $D(6; 7)$. Học sinh lập tức hiểu tại sao định lí khẳng định cực trị luôn rơi vào đỉnh, thay vì học thuộc lòng máy móc.
4. **Hộp kiểm nghiệm đỉnh (`BackwardTree` + checklist lọc giao điểm).** Mọi ví dụ mẫu đều tách rõ 2 cột: "Ứng viên giao điểm" và "Trạng thái kiểm tra các ràng buộc còn lại (Nhận / Loại vì vi phạm bất phương trình nào)".

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `ComarkMarkdownRenderer`: bảng GFM (hiển thị bảng phân bổ tài nguyên đầu vào và bảng tính giá trị $F(x, y)$ tại từng đỉnh), 5 hộp cảnh báo (`warning`/`caution` cho bẫy quy ước gạch bỏ và bẫy nghiệm nguyên), danh sách có thứ tự.
- `StemMarkdownRenderer`: hỗ trợ đầy đủ `\begin{cases}` để viết hệ bất phương trình, các phép so sánh `\le`, `\ge`, `<`, `>`, và hệ phương trình tìm tọa độ đỉnh.
- `math-2d` (`packages/domain/src/stem-blocks.ts`): hiện chỉ vẽ được đường thẳng dạng tường minh $y = f(x)$ (tức phải biến đổi $ax + by = c$ sang $y = \frac{c - ax}{b}$) và vectơ. **Không thể vẽ đường thẳng đứng $x = 2$, không tô được nửa mặt phẳng, không đánh dấu được đa giác miền nghiệm và đỉnh $A, B, C, D, E$.**

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Nâng cấp `math-2d` hoặc xây khối mới `linear-programming-2d` (ưu tiên cao nhất cho Chương 2)

Khối `math-2d` hiện tại có schema quá hẹp (`functions` chỉ nhận hàm tường minh $f(x)$). Cần mở rộng `math-2d` hoặc thêm fence `linear-programming-2d` hỗ trợ:
- Biểu diễn bất phương trình dạng tổng quát $ax + by \le c$ (tự vẽ được đường đứng $x = x_0$ và đường ngang $y = y_0$).
- Kiểu nét bờ `solid` ($\le, \ge$) hoặc `dashed` ($<, >$).
- Chế độ hiển thị `shadeMode: "exclude_hatch" | "include_fill"` để tương thích cả 3 bộ sách KNTT, CTST và Cánh diều.
- Đánh dấu đa giác miền nghiệm, tọa độ các đỉnh, điểm lưới nguyên (integer lattice) và đường mức mục tiêu $px + qy = k$.

Ví dụ cú pháp fence đề xuất:

````markdown
```linear-programming-2d
{
  "xDomain": [-1, 15],
  "yDomain": [-1, 12],
  "shadeMode": "exclude_hatch",
  "constraints": [
    { "id": "d1", "a": 1, "b": 2, "op": "<=", "c": 20, "label": "x + 2y <= 20" },
    { "id": "d2", "a": 3, "b": 2, "op": "<=", "c": 36, "label": "3x + 2y <= 36" },
    { "id": "d3", "a": 1, "b": 1, "op": "<=", "c": 13, "label": "x + y <= 13" },
    { "id": "d4", "a": 1, "b": 0, "op": ">=", "c": 2, "label": "x >= 2" },
    { "id": "d5", "a": 0, "b": 1, "op": ">=", "c": 0, "label": "y >= 0" }
  ],
  "vertices": [
    { "label": "A", "coords": [2, 0] },
    { "label": "B", "coords": [12, 0] },
    { "label": "C", "coords": [10, 3] },
    { "label": "D", "coords": [6, 7], "optimal": true },
    { "label": "E", "coords": [2, 9] }
  ],
  "objective": {
    "p": 0.4,
    "q": 0.5,
    "kInitial": 4.0,
    "kOptimal": 5.9,
    "interactiveSlider": true
  },
  "showIntegerGrid": true
}
```
````

#### 2. Khối MDC mới: Phím bấm máy tính cầm tay (`::casio-steps`)

Cả Chương 2 và nhiều chương Toán 10 dùng thao tác máy tính Casio fx-580VN X hoặc fx-880BTG để kiểm chứng nhanh. Hiện `ComarkMarkdownRenderer` chỉ có `<pre>` thuần không định dạng nút bấm. Một khối MDC tĩnh an toàn giúp học sinh nhìn rõ từng phím bấm và chế độ máy.

Ví dụ cú pháp MDC đề xuất:

```markdown
::casio-steps{model="fx-580VN X" title="Tìm giao điểm d1 và d3 rồi tính F(x, y)"}
1. Chọn chế độ hệ 2 ẩn: [MENU] [9] [1] [2]
2. Nhập hệ số d1 và d3: `1 = 2 = 20 = 1 = 1 = 13 =` -> Nhấn [=] thu được `x = 6`, `y = 7`.
3. Chuyển về chế độ tính thường [MENU] [1], nhập `0.4X + 0.5Y`, bấm [CALC] nhập `6 = 7 =` thu được `5.9`.
::
```

#### 3. Khối MDC so sánh đa phương pháp (`::method-tabs`)

Trong các bài tối ưu khó (như Mục 3), học sinh cần chuyển tab gọn gàng giữa "Cách 1: Vẽ đa giác", "Cách 2: Tổ hợp tuyến tính" và "Cách 3: Kiểm chứng Casio" mà không phải cuộn trang quá dài trên mobile.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần III Trả lời ngắn (1 đến 2 điểm quy đổi mức VD) về bài toán tối ưu lợi nhuận, chi phí vận tải, sản xuất, pha chế; đôi khi kết hợp với điều kiện nguyên. | VD đến VDC | Là mảnh ghép song hành với bài toán cực trị đạo hàm lớp 12 trong nhóm bài toán tối ưu thực tế. |
| ĐGNL ĐHQG Hà Nội (HSA) | Bài toán phân bổ nguồn lực 2 sản phẩm hoặc đọc miền nghiệm đa giác lồi tính diện tích và cực trị. | TH đến VD | Kết hợp kỹ năng lập hệ phương trình và tính diện tích đa giác tọa độ. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán kinh tế ứng dụng yêu cầu mô hình hóa bảng dữ liệu thành hệ ràng buộc để tối ưu doanh thu. | TH đến VD | Liên kết với nhóm câu hỏi xử lý bảng số liệu thực tế. |
| ĐGTD ĐHBK Hà Nội (TSA) | Bài toán quy hoạch tuyến tính có điều kiện nguyên hoặc thêm tham số $m$ thay đổi độ dốc hàm lợi nhuận. | VD đến VDC | Nối thẳng sang tư duy tối ưu hóa rời rạc và toán ứng dụng bậc đại học. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Sản xuất 2 sản phẩm có nút thắt ẩn):** Giữ 2 tài nguyên chính và thêm 1 ràng buộc phụ (tổng số lượng, tỉ lệ tối thiểu $x \ge k$ hoặc $x \le 2y$) sao cho giao điểm hai tài nguyên chính bị loại bởi ràng buộc phụ. Template này luyện đúng kỹ năng phát hiện đỉnh "ma".
2. **Template B (Pha chế / Dinh dưỡng tối thiểu hóa chi phí):** Miền nghiệm không bị chặn ở góc phần tư thứ nhất với 2 đến 3 ràng buộc $\ge$, hàm mục tiêu chi phí tìm GTNN. Có thể biến thể bằng cách thay đổi đơn giá một nguyên liệu để đỉnh tối ưu nhảy từ đỉnh này sang đỉnh khác.
3. **Template C (Quy hoạch nguyên trên lưới nhỏ):** Thiết kế đỉnh tối ưu liên tục có tọa độ dạng bán nguyên như $(2{,}5; 4{,}5)$ để học sinh phải bật chế độ lưới nguyên, thử 4 điểm nguyên xung quanh và chọn điểm hợp lệ tốt nhất.

---

## 8. Những điểm có thể đang bỏ sót

1. **Xung đột trực giác hình vẽ giữa 3 bộ SGK (gạch bỏ vs tô màu).** Nếu nội dung Ahademy chỉ mặc định một quy ước gạch bỏ mà không có nút chuyển đổi quy ước (toggle "Gạch phần loại (KNTT/CTST)" vs "Tô miền nghiệm (CD)"), học sinh học sách Cánh diều rất dễ đọc ngược hình vẽ khi làm đề kiểm tra trên lớp.
2. **Chưa phân biệt rõ trong bài dạy giữa tối ưu liên tục và tối ưu nguyên.** Đa số bài giảng đại trà áp dụng định lí đỉnh đa giác lồi cho mọi bài toán sản xuất mà bỏ qua chuyện $x, y \in \mathbb{N}$. Khi đề thi nâng cấp lên mức VDC với đỉnh có tọa độ phân số (như $x = \frac{17}{3}$), học sinh sẽ hoang mang hoặc làm tròn bừa ra ngoài miền nghiệm.
3. **Thiếu cầu nối từ miền nghiệm 2 ẩn sang Hình học giải tích Oxy (Chương 7).** Công thức tính diện tích đa giác miền nghiệm và kiểm tra hai điểm cùng phía hay khác phía so với đường thẳng $ax + by + c = 0$ trong Chương 7 chính là hệ quả trực tiếp của bất phương trình bậc nhất hai ẩn. Nên gắn liên kết hai chiều giữa Chương 2 và Chương 7 trong đồ thị kiến thức Ahademy.
4. **Trải nghiệm chạm trên mobile khi vẽ và đọc miền nghiệm.** Trên màn hình nhỏ, 5 đường thẳng cắt nhau kèm 5 nhãn phương trình dễ chồng chéo chữ. Khối `linear-programming-2d` cần cho phép chạm vào từng hàng trong chú giải để làm nổi bật đúng 1 đường bờ và miền gạch của nó, tránh dồn hết nhãn chữ lên trực tiếp mặt phẳng tọa độ.
5. **Rủi ro làm tròn trong `ShortResponseQuestion` với đơn vị tiền tệ và số thập phân.** Cần quy định rõ trong đề bài Phần III đơn vị đo và yêu cầu làm tròn (nếu có), đồng thời hỗ trợ học sinh nhập cả dấu phẩy `,` và dấu chấm `.` trên bàn phím Việt Nam mà không bị hệ thống chấm sai định dạng.
