---
topicId: math-12-ch03-do-muc-do-phan-tan-mau-so-lieu-ghep-nhom
subject: math
grade: 12
chapterNumber: 3
title: Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm
gdpt2018Textbooks:
  kntt: "Chương III (Bài 9 và Bài 10): Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm"
  ctst: "Chương III (Bài 1 và Bài 2): Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm"
  cd: "Chương III (Bài 1 và Bài 2): Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm"
examWeight:
  thptQuocGia: "8% đến 12% tổng điểm (thường 1 đến 2 câu Phần I, 1 câu Phần II Đúng/Sai hoặc 1 câu Phần III Trả lời ngắn yêu cầu tính độ lệch chuẩn hoặc khoảng tứ phân vị làm tròn)"
  hsa: "6% đến 10% phần Tư duy định lượng"
  vact: "8% đến 12% phần Toán học và Phân tích số liệu"
  tsa: "6% đến 8% phần Tư duy Toán học"
estimatedStudyHours: 10
prerequisites:
  - math-10-ch05-thong-ke-khong-ghep-nhom
  - math-11-ch03-so-dac-trung-xu-the-trung-tam-ghep-nhom
unlocks:
  - math-12-ch07-chuyen-de-bien-ngau-nhien-tai-chinh
---

# Chương 3. Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Số trung bình cộng ở lớp 11 chỉ cho biết tâm của dữ liệu nhưng giấu mất độ rủi ro. Giả sử hai cây cầu đều có chiều sâu sông trung bình là $1{,}2\text{ m}$. Cây cầu thứ nhất nằm trên đoạn sông sâu đều từ $1{,}1\text{ m}$ đến $1{,}3\text{ m}$. Cây cầu thứ hai nằm trên đoạn sông có chỗ cạn $0{,}2\text{ m}$ và có hố sâu $3{,}5\text{ m}$. Nếu chỉ nhìn số trung bình, người đi bộ sẽ tưởng hai con sông an toàn như nhau.

Các số đo mức độ phân tán sinh ra để đo độ rộng và độ bất ổn của dữ liệu quanh mức trung bình:
- **Khoảng biến thiên ($R$)** đo sải cánh rộng nhất từ mép trái nhóm đầu đến mép phải nhóm cuối (chỉ xét các nhóm có tần số khác $0$). Nó tính cực nhanh nhưng chỉ cần một giá trị đột biến ở đầu mút là $R$ phình to ngay.
- **Khoảng tứ phân vị ($\Delta_Q = Q_3 - Q_1$)** đo bề rộng của $50\%$ số liệu nằm ở phần lõi giữa, cắt bỏ $25\%$ thấp nhất và $25\%$ cao nhất. Nhờ vậy $\Delta_Q$ miễn nhiễm với giá trị ngoại lệ (outlier).
- **Phương sai ($s^2$) và độ lệch chuẩn ($s = \sqrt{s^2}$)** đo khoảng cách trung bình bình phương từ mỗi giá trị đại diện đến số trung bình $\bar{x}$. Độ lệch chuẩn $s$ có cùng đơn vị đo với dữ liệu gốc, nên càng nhỏ thì mẫu số liệu càng đồng đều và ít rủi ro.

### Câu chuyện mở đầu thực tế

Một nhà đầu tư đang cân nhắc giữa hai quỹ cổ phiếu A và B dựa trên bảng thống kê ghép nhóm lợi suất hằng tháng trong 5 năm gần nhất. Cả hai quỹ đều đạt lợi suất trung bình khoảng $8\%$/năm. Tuy nhiên, quỹ A có độ lệch chuẩn $s_A = 1{,}8\%$, còn quỹ B có độ lệch chuẩn $s_B = 6{,}4\%$ (có tháng lãi $20\%$ nhưng có tháng lỗ nặng). Chương 3 cung cấp công cụ định lượng chính xác để đánh giá rủi ro và lựa chọn phương án ổn định hơn.

### Mục tiêu năng lực học sinh cần đạt

1. Tính chính xác khoảng biến thiên $R$, tứ phân vị $Q_1, Q_3$ bằng nội suy tuyến tính, và khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$ của mẫu số liệu ghép nhóm (kể cả khi cần hiệu chỉnh biên liên tục cho dữ liệu nguyên).
2. Tính chính xác phương sai $s^2$ và độ lệch chuẩn $s$ theo đúng công thức phương sai mẫu không hiệu chỉnh của SGK GDPT 2018:
   $$s^2 = \frac{1}{n}\sum_{i=1}^{k} m_i (c_i - \bar{x})^2 = \frac{1}{n}\left(\sum_{i=1}^{k} m_i c_i^2\right) - \bar{x}^2, \quad s = \sqrt{s^2}$$
3. Đọc ngược bảng số liệu từ biểu đồ tần số ghép nhóm (histogram) hoặc biểu đồ cột ghép để so sánh mức độ phân tán và độ ổn định của hai nhóm đối tượng.
4. Nhận diện được giá trị ngoại lệ (outlier) bằng quy tắc $1{,}5\Delta_Q$ và giải thích khi nào nên dùng $\Delta_Q$ thay cho $R$ và $s$.
5. Sử dụng thành thạo chế độ thống kê `1-Variable` có cột tần số (`Frequency: ON`) trên Casio fx-580VN X / fx-880BTG và chọn đúng ký hiệu $\sigma_x^2, \sigma_x$ thay vì $s_x^2, s_x$.

### So sánh ba bộ sách giáo khoa GDPT 2018

Đây là **chương hoàn toàn mới** trong Toán 12 GDPT 2018 (không có trong chương trình Toán 12 năm 2006). Cả ba bộ sách thống nhất sử dụng phương sai chia cho $n$ (không chia $n - 1$), nhưng khác nhau nhẹ về ký hiệu và cách tiếp cận biểu đồ.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 2 bài (Bài 9: $R$ và $\Delta_Q$; Bài 10: $s^2$ và $s$). | 2 bài (Bài 1: $R$ và $\Delta_Q$; Bài 2: $s^2$ và $s$). | 2 bài (Bài 1: $R$ và $\Delta_Q$; Bài 2: $s^2$ và $s$). |
| Ký hiệu tần số và giá trị đại diện | Tần số $m_1, \dots, m_k$; giá trị đại diện $x_1, \dots, x_k$ (hoặc $c_i$). | Tần số $n_1, \dots, n_k$; giá trị đại diện $c_1, \dots, c_k$. | Tần số $n_1, \dots, n_k$; giá trị đại diện $x_1, \dots, x_k$. |
| Hiệu chỉnh nhóm rời rạc | Nhắc quy tắc mở rộng hai đầu mút $0{,}5$ đơn vị khi gặp nhóm đóng nguyên $[a; b]$. | Nhấn mạnh đọc trực tiếp từ biểu đồ tần số ghép nhóm có các cột liền kề nhau. | Trình bày chi tiết cách hiệu chỉnh biên $[a - 0{,}5; b + 0{,}5)$ ngay trước khi tính $Q_1, Q_3$. |
| Định nghĩa khoảng biến thiên | Lưu ý rõ $u_{k+1} - u_1$ chỉ tính trên nhóm đầu và nhóm cuối có tần số khác $0$. | Đồng nhất quy tắc bỏ các nhóm trống ở hai đầu bảng. | Đồng nhất quy tắc và kèm bài tập so sánh $R$ gốc với $R$ của mẫu ghép nhóm ($R_{ghép} \ge R_{gốc}$). |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Khoảng biến thiên và khoảng tứ phân vị

- **Dạng 1.1. Tính khoảng biến thiên $R$ từ bảng tần số hoặc biểu đồ cột ghép nhóm** (Mức độ NB). Dấu hiệu nhận biết là bảng có sẵn các nửa khoảng $[a_i; a_{i+1})$; học sinh kiểm tra xem nhóm đầu và nhóm cuối có tần số bằng $0$ hay không rồi lấy $R = a_{cuối} - a_{đầu}$.
- **Dạng 1.2. Tính tứ phân vị $Q_1, Q_3$ và khoảng tứ phân vị $\Delta_Q$** (Mức độ TH). Công thức chuẩn:
  $$Q_r = u_m + \frac{\frac{rn}{4} - C}{n_m}(u_{m+1} - u_m), \quad r \in \{1; 3\}$$
  trong đó $[u_m; u_{m+1})$ là nhóm đầu tiên có tần số tích lũy lớn hơn hoặc bằng $\frac{rn}{4}$, $C$ là tần số tích lũy của nhóm liền trước nó, $n_m$ là tần số của nhóm chứa $Q_r$.
- **Dạng 1.3. Tính $R$ và $\Delta_Q$ khi dữ liệu đầu vào là các nhóm rời rạc nguyên** (Mức độ TH và VD). Dấu hiệu nhận biết là bảng ghi $[10; 14], [15; 19], [20; 24]$ có khoảng hở $1$ đơn vị giữa các nhóm. Bắt buộc hiệu chỉnh sang $[9{,}5; 14{,}5), [14{,}5; 19{,}5), [19{,}5; 24{,}5)$ trước khi tính $R$ và $\Delta_Q$.
- **Dạng 1.4. Kiểm tra giá trị ngoại lệ và đánh giá độ nhạy của $R$ so với $\Delta_Q$** (Mức độ TH và VD). Áp dụng ngưỡng $[Q_1 - 1{,}5\Delta_Q;\ Q_3 + 1{,}5\Delta_Q]$ để kết luận một quan sát cụ thể có phải ngoại lệ hay không.

### Dạng 2. Phương sai và độ lệch chuẩn của mẫu số liệu ghép nhóm

- **Dạng 2.1. Tính số trung bình $\bar{x}$, phương sai $s^2$ và độ lệch chuẩn $s$ từ bảng cho sẵn** (Mức độ NB và TH). Dấu hiệu nhận biết là cho bảng tần số hoặc bảng tần số tương đối ($f_i = m_i / n$ hoặc phần trăm $\%$).
- **Dạng 2.2. Đọc số liệu từ biểu đồ tần số (histogram) hoặc biểu đồ cột kép để tính và so sánh $s_A, s_B$** (Mức độ TH và VD). Dấu hiệu nhận biết là câu hỏi Phần II yêu cầu kết luận "Lớp 12A có điểm đồng đều hơn lớp 12B" hoặc "Cổ phiếu A ít rủi ro hơn cổ phiếu B".
- **Dạng 2.3. Tính phương sai khi chỉ biết bảng tần số tương đối (phần trăm)** (Mức độ TH). Không cần biết cỡ mẫu $n$: dùng trực tiếp $\bar{x} = \sum f_i c_i$ và $s^2 = \sum f_i c_i^2 - \bar{x}^2$ với $\sum f_i = 1$.

### Dạng 3. Bài toán ngược, biến đổi tuyến tính và gộp mẫu (mức VD và VDC)

- **Dạng 3.1. Tìm tần số ẩn $x, y$ hoặc đầu mút nhóm khi biết trước cỡ mẫu $n$, số trung bình $\bar{x}$, tứ phân vị $Q_r$ hoặc phương sai $s^2$** (Mức độ VD). Thiết lập hệ phương trình từ tổng tần số và công thức $\bar{x}, s^2$ hoặc $Q_r$.
- **Dạng 3.2. Tác động của phép biến đổi tuyến tính $Y = aX + b$ lên các số đo phân tán** (Mức độ VD). Dấu hiệu nhận biết là bài toán tăng lương đồng loạt thêm $b$ triệu đồng, cộng thêm điểm khuyến khích, hoặc đổi đơn vị đo (từ độ C sang độ F theo $F = 1{,}8C + 32$, từ USD sang VND). Quy tắc bất biến:
  - Phép tịnh tiến cộng thêm $b$ không làm thay đổi $R$, $\Delta_Q$, $s^2$, $s$.
  - Phép nhân với $a \neq 0$ làm $R_Y = |a|R_X$, $\Delta_{Q,Y} = |a|\Delta_{Q,X}$, $s_Y = |a|s_X$, và $s_Y^2 = a^2 s_X^2$.
- **Dạng 3.3. Gộp hai mẫu số liệu ghép nhóm (tính phương sai mẫu gộp không cần lập lại bảng chi tiết)** (Mức độ VD và VDC). Khi gộp mẫu 1 $(n_1, \bar{x}_1, s_1^2)$ và mẫu 2 $(n_2, \bar{x}_2, s_2^2)$ thành mẫu chung có cỡ $n = n_1 + n_2$ và trung bình $\bar{x} = \frac{n_1\bar{x}_1 + n_2\bar{x}_2}{n}$:
  $$s^2 = \frac{n_1(s_1^2 + \bar{x}_1^2) + n_2(s_2^2 + \bar{x}_2^2)}{n} - \bar{x}^2$$
- **Dạng 3.4. So sánh khoảng tứ phân vị và độ lệch chuẩn của mẫu ghép nhóm với mẫu gốc chưa ghép nhóm** (Mức độ VD). Xác định cận trên và cận dưới cho phương sai hoặc trung bình của mẫu gốc khi biết dữ liệu đã bị gom vào các nhóm $[a_i; a_{i+1})$.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu mức VD (Bài toán ngược tìm tần số ẩn kết hợp đánh giá phân tán)

**Đề bài.** Thống kê thời gian (đơn vị: phút) hoàn thành một bài kiểm tra online của $n = 40$ học sinh cho bởi bảng ghép nhóm sau:

| Thời gian (phút) | $[10; 15)$ | $[15; 20)$ | $[20; 25)$ | $[25; 30)$ | $[30; 35)$ |
| --- | --- | --- | --- | --- | --- |
| Số học sinh | $4$ | $a$ | $14$ | $b$ | $4$ |

Biết rằng số trung bình của mẫu số liệu ghép nhóm là $\bar{x} = 22{,}25$ phút. Tính độ lệch chuẩn $s$ (làm tròn đến hàng phần trăm) và kiểm tra xem một học sinh làm bài mất $34{,}5$ phút có phải là giá trị ngoại lệ của mẫu ghép nhóm hay không.

### Cách 1. Phương pháp chuẩn tự luận (giải hệ phương trình kết hợp công thức khai triển)

1. Lập bảng giá trị đại diện $c_i$ của 5 nhóm lần lượt là $12{,}5;\ 17{,}5;\ 22{,}5;\ 27{,}5;\ 32{,}5$.
2. Từ tổng tần số $n = 40$, ta có phương trình thứ nhất:
   $$4 + a + 14 + b + 4 = 40 \Leftrightarrow a + b = 18$$
3. Từ số trung bình $\bar{x} = 22{,}25$, tổng giá trị $\sum m_i c_i = 40 \times 22{,}25 = 890$:
   $$4(12{,}5) + 17{,}5a + 14(22{,}5) + 27{,}5b + 4(32{,}5) = 890$$
   $$50 + 315 + 130 + 17{,}5a + 27{,}5b = 890 \Leftrightarrow 17{,}5a + 27{,}5b = 395$$
4. Thay $b = 18 - a$ vào phương trình trên được $17{,}5a + 27{,}5(18 - a) = 395 \Leftrightarrow -10a = -100 \Leftrightarrow a = 10$, suy ra $b = 8$.
5. Tính phương sai theo công thức thu gọn $s^2 = \frac{1}{n}\sum m_i c_i^2 - \bar{x}^2$:
   $$\sum m_i c_i^2 = 4(12{,}5)^2 + 10(17{,}5)^2 + 14(22{,}5)^2 + 8(27{,}5)^2 + 4(32{,}5)^2 = 625 + 3062{,}5 + 7087{,}5 + 6050 + 4225 = 21050$$
   $$s^2 = \frac{21050}{40} - 22{,}25^2 = 526{,}25 - 495{,}0625 = 31{,}1875 \Rightarrow s = \sqrt{31{,}1875} \approx 5{,}58\text{ phút}$$
6. Tính $Q_1, Q_3$ và kiểm tra ngoại lệ:
   - $\frac{n}{4} = 10$, nhóm chứa $Q_1$ là $[15; 20)$ (vì tần số tích lũy từ $4$ lên $14$): $Q_1 = 15 + \frac{10 - 4}{10} \cdot 5 = 18$.
   - $\frac{3n}{4} = 30$, nhóm chứa $Q_3$ là $[25; 30)$ (vì tần số tích lũy từ $28$ lên $36$): $Q_3 = 25 + \frac{30 - 28}{8} \cdot 5 = 26{,}25$.
   - $\Delta_Q = 26{,}25 - 18 = 8{,}25$. Ngưỡng trên ngoại lệ là $Q_3 + 1{,}5\Delta_Q = 26{,}25 + 12{,}375 = 38{,}625$. Vì $34{,}5 < 38{,}625$, giá trị $34{,}5$ phút không phải ngoại lệ.

- **Khi nào dùng.** Dùng khi trình bày tự luận hoặc giải tay để không bị nhầm bước tính tổng bình phương.
- **Ưu điểm.** Rõ ràng từng bước, dễ kiểm tra đối chiếu với bảng tần số tích lũy.
- **Giới hạn dễ sai.** Khi giá trị $c_i$ lớn (như $1250; 1750$), việc tính $\sum m_i c_i^2$ bằng tay rất dễ sai số làm tròn hoặc bấm nhầm chữ số.

### Cách 2. Kỹ thuật dời gốc và đổi tỉ lệ (Coding Method $u_i = \frac{c_i - c_0}{h}$)

1. Nhận thấy các nhóm có độ dài đều $h = 5$ và giá trị đại diện ở giữa là $c_0 = 22{,}5$. Đặt biến mã hóa $u_i = \frac{c_i - 22{,}5}{5}$, bảng 5 giá trị $u_i$ rút gọn thành các số nguyên cực nhỏ: $-2;\ -1;\ 0;\ 1;\ 2$.
2. Trung bình của $u$ là $\bar{u} = \frac{\bar{x} - 22{,}5}{5} = \frac{22{,}25 - 22{,}5}{5} = -0{,}05$, suy ra tổng $\sum m_i u_i = 40(-0{,}05) = -2$.
3. Nhờ tính đối xứng $4(-2) + 4(2) = 0$ và $14(0) = 0$, phương trình trung bình thu gọn còn đúng một dòng: $-a + b = -2$. Kết hợp $a + b = 18$, nhẩm ngay $a = 10, b = 8$ trong 5 giây!
4. Tính phương sai của $u$ hoàn toàn bằng nhẩm số nguyên:
   $$\sum m_i u_i^2 = 4(4) + 10(1) + 14(0) + 8(1) + 4(4) = 16 + 10 + 8 + 16 = 50$$
   $$s_u^2 = \frac{50}{40} - (-0{,}05)^2 = 1{,}25 - 0{,}0025 = 1{,}2475$$
5. Nhân ngược lại với $h^2 = 25$ (do tính chất $s_X^2 = h^2 s_u^2$):
   $$s^2 = 25 \times 1{,}2475 = 31{,}1875 \Rightarrow s = 5\sqrt{1{,}2475} \approx 5{,}58$$

- **Khi nào dùng.** Cực kỳ hiệu quả khi tất cả các nhóm có cùng độ rộng $h$ và số liệu gốc có giá trị lớn (như mức lương triệu đồng, chiều cao cm, doanh thu tỷ đồng).
- **Ưu điểm.** Biến toàn bộ phép tính thập phân lớn thành phép nhân số nguyên $\{-2, -1, 0, 1, 2\}$, cắt 70% thời gian tính và loại bỏ sai số làm tròn trung gian.
- **Giới hạn dễ sai.** Chỉ dùng phép chia $h$ khi các khoảng nhóm có cùng độ dài; nếu độ rộng nhóm không đều chỉ nên dùng phép dời gốc $u_i = c_i - c_0$.

### Cách 3. Kiểm chứng trực tiếp bằng chế độ Thống kê trên Casio fx-580VN X và fx-880BTG

1. Bật cột tần số một lần duy nhất bằng cách bấm `SHIFT`, `MENU`, nhấn mũi tên xuống, chọn `3: Statistics` rồi chọn `1: On` (trên fx-880BTG vào `Settings`, chọn `Calc Settings`, chọn `Statistics`, chọn `Frequency` rồi chọn `On`).
2. Vào `MENU`, chọn `6` rồi chọn `1: 1-Variable`. Nhập cột `x` là các giá trị đại diện `12.5, 17.5, 22.5, 27.5, 32.5` và cột `Freq` là `4, 10, 14, 8, 4`.
3. Bấm `OPTN` rồi chọn `2: 1-Variable Calc` (trên fx-880BTG bấm `OK` rồi chọn `1-Var Results`).
4. Đọc trực tiếp ba kết quả trên màn hình:
   - $\bar{x} = 22{,}25$ (khớp giả thiết, xác nhận tìm $a = 10, b = 8$ đúng 100%).
   - $\sigma_x^2 = 31{,}1875$ (đây chính là phương sai $s^2$ của SGK GDPT 2018!).
   - $\sigma_x = 5{,}584576976$ (đây chính là độ lệch chuẩn $s$ của SGK GDPT 2018, làm tròn ra $5{,}58$).

- **Khi nào dùng.** Bắt buộc dùng trong mọi câu hỏi trắc nghiệm và Trả lời ngắn Chương 3 để tránh sai số số học.
- **Ưu điểm.** Chống sai sót cộng trừ nhân chia, ra ngay đồng thời $\bar{x}, \sum x, \sum x^2, \sigma_x^2, \sigma_x$ trong 25 giây.
- **Giới hạn dễ sai.** Bẫy lớn nhất là đọc nhầm dòng $s_x^2 = 31{,}98718$ và $s_x = 5{,}6557$ (độ lệch chuẩn mẫu hiệu chỉnh chia cho $n - 1$) ngay bên dưới $\sigma_x^2$ và $\sigma_x$, đồng thời máy tính Casio **KHÔNG** tính đúng $Q_1, Q_3$ của mẫu ghép nhóm (máy chỉ tính $Q_1, Q_3$ của các giá trị đại diện rời rạc, sai hoàn toàn so với công thức nội suy tuyến tính của SGK!).

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Đúng/Sai)

1. **Bẫy ký hiệu Casio $\sigma_x$ với $s_x$.** Đề cho bảng số liệu có $n = 20$ và gài mệnh đề "Độ lệch chuẩn của mẫu số liệu ghép nhóm (làm tròn đến hàng phần trăm) bằng $5{,}73$" (vốn là giá trị của $s_x$ chia cho $n - 1 = 19$), trong khi đáp án đúng theo SGK là $\sigma_x = 5{,}58$ (chia cho $n = 20$). Học sinh bấm máy nhưng nhìn nhầm chữ $s$ trên màn hình Casio sẽ chọn sai ngay lập tức.
2. **Bẫy lấy $Q_1, Q_3$ từ màn hình `1-Variable Calc` của Casio.** Máy tính trả về `Q1 = 17.5` và `Q3 = 27.5` (giá trị đại diện rời rạc) thay vì giá trị nội suy tuyến tính $Q_1 = 18$ và $Q_3 = 26{,}25$. Mệnh đề Phần II rất hay dùng chính kết quả sai của Casio để gài bẫy.
3. **Bẫy nhóm trống (tần số bằng $0$) ở đầu hoặc cuối bảng khi tính khoảng biến thiên $R$.** Ví dụ bảng có 5 cột từ $[0; 10)$ đến $[40; 50)$ nhưng cột $[40; 50)$ có tần số bằng $0$. Khoảng biến thiên đúng là $40 - 0 = 40$, không phải $50 - 0 = 50$.
4. **Bẫy so sánh độ phân tán ngược chiều.** Mệnh đề nói "Mẫu A có độ lệch chuẩn lớn hơn mẫu B nên mẫu A đồng đều hơn mẫu B" là **Sai**. Độ lệch chuẩn càng nhỏ thì dữ liệu càng tập trung và ổn định hơn.
5. **Bẫy nhầm lẫn khi ghép nhóm với mẫu gốc.** Mệnh đề nói "Khoảng biến thiên của mẫu số liệu ghép nhóm luôn bằng khoảng biến thiên của mẫu số liệu gốc" là **Sai**. Khoảng biến thiên mẫu ghép nhóm luôn lớn hơn hoặc bằng khoảng biến thiên mẫu gốc ($R_{ghép} \ge R_{gốc}$) vì đầu mút nhóm bao trùm giá trị lớn nhất và nhỏ nhất thực tế.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy dùng $\bar{x}$ đã làm tròn để tính $s^2 = \frac{1}{n}\sum m_i c_i^2 - \bar{x}^2$.** Nếu $\bar{x} = \frac{100}{3} \approx 33{,}3$ mà học sinh đem $33{,}3^2$ trừ đi thay vì giữ nguyên phân số $\left(\frac{100}{3}\right)^2$, phương sai bị lệch tới $2{,}22$ đơn vị!
2. **Bẫy quên hiệu chỉnh biên $0{,}5$ đơn vị cho bảng số liệu nguyên rời rạc.** Khi bảng cho nhóm $[1; 5], [6; 10], [11; 15]$, nếu không hiệu chỉnh sang $[0{,}5; 5{,}5), [5{,}5; 10{,}5), [10{,}5; 15{,}5)$ thì độ dài nhóm $h$ bị lấy nhầm thành $4$ thay vì $5$, kéo sai toàn bộ $R$, $Q_1$, $Q_3$ và $\Delta_Q$.
3. **Bẫy hỏi phương sai nhưng điền độ lệch chuẩn (hoặc ngược lại).** Hai đại lượng này có đơn vị bình phương và bậc nhất khác hẳn nhau, học sinh vội vàng thường quên lấy căn hoặc lỡ bấm căn thừa một lần.

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Biểu đồ đối chiếu trực quan ngay đầu bài.** Đặt hai biểu đồ tần số ghép nhóm có cùng trung bình $\bar{x}$ nhưng một biểu đồ nhọn hẹp (độ lệch chuẩn nhỏ) và một biểu đồ dẹt rộng (độ lệch chuẩn lớn) để học sinh thấy ý nghĩa phân tán trước khi đọc bất kỳ công thức tổng $\sum$ nào.
2. **Bảng "Từ điển 2 cột: Ký hiệu SGK Việt Nam đối chiếu Ký hiệu Casio".** Đóng khung cảnh báo đỏ đặt cố định ở mục Phương sai: viết rõ $s^2_{\text{SGK}} \equiv \sigma_x^2\text{ (Casio)}$ và $s_{\text{SGK}} \equiv \sigma_x\text{ (Casio)}$, đồng thời gạch chéo đỏ cảnh báo không lấy $Q_1, Q_3$ từ Casio.
3. **Sơ đồ hộp và râu (Box-and-Whisker) ghép phía trên Histogram.** Giúp học sinh nhìn thấy ngay khoảng tứ phân vị $\Delta_Q$ chính là chiều dài phần thân hộp chứa $50\%$ dữ liệu giữa, và vùng ngoài râu $1{,}5\Delta_Q$ chính là vùng ngoại lệ.
4. **Quy trình 3 bước tính nhanh không sai số.** Bước 1 kiểm tra biên liên tục và nhóm tần số $0$; Bước 2 chọn công cụ (nội suy tay cho $Q_1, Q_3$, bấm Casio hoặc dời gốc cho $s^2, s$); Bước 3 kiểm tra lại đơn vị và làm tròn ở đúng bước cuối cùng.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer.tsx`: bảng GFM hiển thị bảng tần số ghép nhóm rất rõ ràng; hộp `caution` và `warning` làm nổi bật cảnh báo $\sigma_x$ so với $s_x$ trên Casio.
- `StemMarkdownRenderer.tsx`: hỗ trợ tốt `\sum_{i=1}^{k}`, `\frac`, `\sqrt`, `\Delta_Q`, `\overline{x}`, dấu chấm phẩy và dấu phẩy thập phân.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Khối `stats-chart` (Biểu đồ tần số ghép nhóm, Histogram kép và Boxplot) [Ưu tiên P0, xây mới]

`math-2d` hiện tại chỉ vẽ đường cong hàm số liên tục, hoàn toàn không vẽ được biểu đồ cột ghép nhóm (histogram có trục hoành chia đoạn $[a_i; a_{i+1})$ liền kề), biểu đồ so sánh 2 mẫu số liệu, và biểu đồ hộp (boxplot) thể hiện $Q_1, Q_2, Q_3$ và ngưỡng ngoại lệ $1{,}5\Delta_Q$.

````markdown
```stats-chart
{
  "chartType": "histogram_with_boxplot",
  "xLabel": "Thời gian làm bài (phút)",
  "yLabel": "Số học sinh",
  "bins": [
    { "from": 10, "to": 15, "freq": 4 },
    { "from": 15, "to": 20, "freq": 10 },
    { "from": 20, "to": 25, "freq": 14 },
    { "from": 25, "to": 30, "freq": 8 },
    { "from": 30, "to": 35, "freq": 4 }
  ],
  "overlays": {
    "mean": 22.25,
    "stdDevBand": [16.67, 27.83],
    "quartiles": [18, 22.14, 26.25],
    "outlierFences": [5.625, 38.625]
  }
}
```
````

#### 2. Nâng cấp parser LaTeX hỗ trợ `\bar{x}` tương đương `\overline{x}` [Ưu tiên P1, nâng cấp]

Tài liệu toán thống kê thường xuyên viết `\bar{x}` thay cho `\overline{x}`. Hiện tại `stem-math-tokens.ts` chưa có quy tắc map `\bar{...}`, dễ gây hiển thị thô chữ `\bar` nếu giáo viên soạn nhanh.

#### 3. Khối Interactive Lab `GroupedDataOutlierLab` [Ưu tiên P1, xây mới]

Cho phép học sinh kéo thêm 1 hoặc 2 quan sát cực đoan vào nhóm ngoài cùng bên phải (ví dụ thêm một người thu nhập 200 triệu/tháng vào bảng lương công nhân) và nhìn đồng thời bốn chỉ số $R$, $\Delta_Q$, $s$, $\bar{x}$ nhảy số theo thời gian thực. Học sinh lập tức hiểu sâu bản chất vì sao $R$ và $s$ tăng vọt còn $\Delta_Q$ gần như đứng yên.

#### 4. Khối MDC `::casio-stats-mapping` [Ưu tiên P1, xây mới]

Hiển thị mô phỏng màn hình LCD của Casio fx-580VN X / fx-880BTG sau lệnh `1-Variable Calc`, tô màu xanh vào dòng $\sigma_x^2$ và $\sigma_x$ (chọn), tô màu đỏ gạch chéo vào dòng $s_x^2$, $s_x$, `Q1`, `Q3` (không dùng cho mẫu ghép nhóm THPT Việt Nam).

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C3-D1` (Khoảng biến thiên, tứ phân vị, ngoại lệ) | 10 bài (3 NB, 4 TH, 3 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C3-D2` (Phương sai, độ lệch chuẩn, đọc histogram) | 12 bài (3 NB, 5 TH, 4 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C3-D3` (Bài toán ngược, dời gốc, gộp mẫu, đổi đơn vị) | 8 bài (4 VD, 4 VDC) | VD đến VDC | Phần II, Phần III |

### Liên kết đề thi THPT và ĐGNL

- **Đề THPT Quốc gia (từ 2025).** Chương 3 là "mỏ điểm chắc chắn" cho học sinh mục tiêu 7 đến 9 điểm. Thường có 1 câu Phần I mức NB/TH về khoảng biến thiên hoặc công thức phương sai, cộng 1 câu Phần II Đúng/Sai so sánh hai mẫu số liệu ghép nhóm (ví dụ tuổi thọ bóng đèn của 2 nhà máy, điểm thi của 2 lớp) kiểm tra liên hoàn cả $R$, $\Delta_Q$, $\bar{x}$ và $s$.
- **ĐGNL V-ACT (ĐHQG TP.HCM).** Phần Tư duy khoa học và Phân tích số liệu khai thác rất mạnh dạng đọc biểu đồ cột ghép nhóm và suy luận mức độ ổn định từ số liệu thực tế về kinh tế, y tế, môi trường.
- **ĐGNL HSA và TSA.** Hay đặt câu hỏi Trả lời ngắn về giá trị ngoại lệ, hiệu chỉnh nhóm dữ liệu rời rạc, và bài toán tìm tần số khuyết.

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Bỏ qua bước kiểm tra độ dài nhóm không đều.** Phần lớn ví dụ mẫu trên mạng dùng các nhóm có độ dài bằng nhau ($h = 5$ hoặc $h = 10$), khiến học sinh mặc định $h$ là hằng số. Khi đề thi thực tế cho bảng tuổi có các nhóm $[0; 15), [15; 30), [30; 60), [60; 80)$, học sinh lấy nhầm $h$ của nhóm đầu đi thay vào công thức $Q_3$ và sai toàn bộ. Cần chèn ít nhất 2 ví dụ mẫu có độ rộng nhóm không đều và nhấn mạnh lấy đúng $u_{m+1} - u_m$ của chính nhóm chứa $Q_r$.
2. **Mâu thuẫn âm thầm giữa Toán THPT Việt Nam và Excel / Python / Đại học.** Ở bậc đại học, chuẩn thực hành (và hàm `VAR.S` trong Excel, `ddof=1` trong pandas) dùng phương sai mẫu hiệu chỉnh chia cho $n - 1$, trong khi SGK GDPT 2018 dùng phương sai chia cho $n$ (tương ứng `VAR.P` và `ddof=0`). Cần đặt một hộp `note` ngắn giải thích sự khác nhau này để học sinh giỏi hoặc học sinh dùng Excel không bị hoang mang khi tự kiểm tra bài ở nhà.
3. **Học sinh không biết xử lý trường hợp $\frac{rn}{4}$ rơi đúng vào mốc tần số tích lũy.** Nếu $\frac{n}{4} = 10$ và tổng tần số hai nhóm đầu đúng bằng $10$, theo công thức $Q_1 = u_3 + \frac{10 - 10}{n_3}(u_4 - u_3) = u_3$ (hoặc tính ở nhóm 2 cũng cho $u_2 + \frac{10 - C_1}{n_2}(u_3 - u_2) = u_3$). Học sinh thường lúng túng không biết chọn nhóm 2 hay nhóm 3; cần chứng minh nhanh cả hai cách đều cho cùng điểm biên $u_3$.
4. **Trải nghiệm bảng tần số nhiều cột trên điện thoại.** Bảng ghép nhóm có 6 đến 8 cột ngang (tên nhóm, tần số, giá trị đại diện, tần số tích lũy) rất dễ bị tràn hoặc bóp chữ theo chiều dọc trên màn hình 375px. Trên mobile, bảng số liệu mẫu nên có chế độ xoay bảng thành dạng dọc (mỗi hàng là một nhóm $[a_i; a_{i+1})$) để hiển thị thoải mái chỉ với 3 đến 4 cột hẹp.
5. **Thiếu cầu nối liên môn sang Chuyên đề tài chính (Chương 7) và Tin học 12.** Độ lệch chuẩn $s$ chính là thước đo rủi ro danh mục đầu tư trong Chuyên đề tài chính lớp 12 và là nền tảng chuẩn hóa dữ liệu (Z-score) trong Học máy ở Tin học 12. Gắn liên kết chéo giúp học sinh thấy thống kê không phải phép bấm máy khô khan.
