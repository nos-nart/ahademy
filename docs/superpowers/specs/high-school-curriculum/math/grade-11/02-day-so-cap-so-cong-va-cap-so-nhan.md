---
topicId: "math-11-ch02-sequences-arithmetic-geometric-progressions"
subject: "math"
grade: 11
chapterNumber: 2
title: "Dãy số, cấp số cộng và cấp số nhân"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương II (Bài 5: Dãy số; Bài 6: Cấp số cộng; Bài 7: Cấp số nhân)"
  ctst: "Tập 1, Chương II (Bài 1: Dãy số; Bài 2: Cấp số cộng; Bài 3: Cấp số nhân)"
  cd: "Tập 1, Chương II (Bài 1: Dãy số; Bài 2: Cấp số cộng; Bài 3: Cấp số nhân)"
examWeight:
  thpt: "4% đến 6% (thường gồm 1 câu Phần I NB/TH và 1 câu bài toán thực tế lãi kép hoặc tăng trưởng ở Phần II hoặc Phần III)"
  hsa: "6% đến 8%"
  vact: "6% đến 8%"
  tsa: "8% đến 10%"
estimatedStudyHours: 14
prerequisites:
  - "math-10-ch03-functions-and-quadratics"
  - "math-10-ch01-logic-and-sets"
unlocks:
  - "math-11-ch04-limits-continuity"
  - "math-11-ch06-exponential-logarithmic-functions"
  - "informatics-11-recursion-dynamic-programming"
---

# Chương 2. Dãy số, cấp số cộng và cấp số nhân

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Dãy số là một hàm số đặc biệt có tập xác định là tập số nguyên dương $\mathbb{N}^*$ (dãy vô hạn) hoặc $\{1; 2; \dots; m\}$ (dãy hữu hạn), thay vì chạy liên tục trên trục số thực $\mathbb{R}$. Thay vì vẽ một đường cong liền nét, dãy số là chuỗi các chấm rời rạc $(n, u_n)$ ghi lại trạng thái của một quá trình theo từng bước thời gian $n = 1, 2, 3, \dots$. Trong thế giới rời rạc đó, có hai quy luật tăng trưởng nền tảng nhất: tăng đều theo phép cộng (cấp số cộng, tương ứng hàm bậc nhất rời rạc) và tăng nhân theo tỷ lệ phần trăm (cấp số nhân, tương ứng hàm số mũ rời rạc).

### Giải thích đơn giản (ELI5)

Cấp số cộng giống như một cầu thang có các bậc cao bằng nhau: mỗi bước lên, độ cao tăng thêm đúng một lượng cố định $d$. Cấp số nhân giống như gấp đôi một tờ giấy nhiều lần: mỗi lần gấp, độ dày nhân lên gấp $q$ lần. Ban đầu cầu thang tăng có vẻ nhanh hơn, nhưng chỉ sau vài chục bước, phép nhân của cấp số nhân sẽ vượt xa phép cộng hàng triệu lần.

### Tình huống thực tế (Real-World Hook)

Hai người bạn cùng bắt đầu đi làm ở tuổi 22. Người A bỏ ống heo đúng $5$ triệu đồng mỗi tháng (cấp số cộng, tổng sau $n$ tháng tăng tuyến tính). Người B gửi tiết kiệm đều đặn $5$ triệu đồng vào đầu mỗi tháng với lãi suất kép $0,6\%$/tháng (tổng tiền là tổng của một cấp số nhân). Sau $36$ tháng, người A có đúng $180$ triệu đồng, còn người B nhận được $201,5$ triệu đồng. Sau $20$ năm ($240$ tháng), người A có $1,2$ tỷ đồng nhưng người B đã vượt mức $2,68$ tỷ đồng nhờ hiệu ứng cộng dồn của công bội $q = 1 + r$.

### Yêu cầu cần đạt theo GDPT 2018

- Nhận biết được dãy số hữu hạn, dãy số vô hạn và ba cách cho dãy số phổ biến: liệt kê, công thức số hạng tổng quát $u_n = f(n)$, và hệ thức truy hồi (cho $u_1$ và công thức tính $u_{n+1}$ theo $u_n$).
- Xét được tính tăng, giảm và tính bị chặn (bị chặn trên, bị chặn dưới, bị chặn) của dãy số bằng biến đổi đại số trực tiếp.
- Nhận biết cấp số cộng $(u_n)$, xác định số hạng đầu $u_1$, công sai $d$, tính chất $u_k = \frac{u_{k-1} + u_{k+1}}{2}$, công thức số hạng tổng quát $u_n = u_1 + (n - 1)d$ và tổng $n$ số hạng đầu $S_n = \frac{n(u_1 + u_n)}{2} = \frac{n[2u_1 + (n - 1)d]}{2}$.
- Nhận biết cấp số nhân $(u_n)$, xác định số hạng đầu $u_1$, công bội $q$, tính chất $u_k^2 = u_{k-1}\cdot u_{k+1}$, công thức số hạng tổng quát $u_n = u_1 q^{n-1}$ và tổng $n$ số hạng đầu $S_n = u_1\frac{1 - q^n}{1 - q}$ (với $q \neq 1$) và $S_n = n u_1$ (với $q = 1$).
- Giải quyết được bài toán thực tiễn gắn với cấp số cộng (xếp ghế rạp hát, xếp ống nước, tăng lương định kỳ, khấu hao tuyến tính) và cấp số nhân (lãi kép, gửi góp hàng tháng, trả góp ngân hàng, tăng trưởng vi khuẩn, chu kỳ bán rã, diện tích hình phân dạng fractal).

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

Thay đổi lớn nhất của GDPT 2018 là **bỏ bài Phương pháp quy nạp toán học** khỏi chương trình Toán 11 bắt buộc (chuyển sang Chuyên đề học tập Toán 10). Vì vậy, ở Chương 2 lớp 11, học sinh không bắt buộc chứng minh công thức $u_n$ bằng quy nạp mà ưu tiên dự đoán quy luật, biến đổi dãy phụ tuyến tính, xét hiệu $u_{n+1} - u_n$ hoặc xét thương $\frac{u_{n+1}}{u_n}$ (với $u_n > 0$). Khối lượng bài toán thực tiễn tài chính và sinh học tăng mạnh ở cả ba bộ sách.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 3 bài (Bài 5, 6, 7). Đưa ví dụ dãy Fibonacci và mô hình gửi tiết kiệm trực tiếp trong bài. | 3 bài (Bài 1, 2, 3). Trình bày rõ định nghĩa dãy số là ánh xạ từ $\mathbb{N}^*$ vào $\mathbb{R}$, có minh họa chấm rời rạc. | 3 bài (Bài 1, 2, 3). Kết nối chặt tổng $S_n$ của CSN với bài toán bàn cờ vua và bài toán khấu hao máy móc. |
| Xét tính tăng giảm | Chủ yếu dùng xét hiệu $u_{n+1} - u_n$ và xét thương $\frac{u_{n+1}}{u_n}$ khi $u_n > 0$. | Nhấn mạnh thêm nhận xét dãy đan dấu không tăng không giảm (ví dụ $u_n = (-1)^n$). | Kết hợp kiểm tra vài số hạng đầu để dự đoán rồi mới biến đổi hiệu hoặc thương tổng quát. |
| Quy ước $S_n$ khi $q = 1$ | Nêu tách bạch $q \neq 1$ và $q = 1$ ngay trong khung định lý. | Tương tự KNTT, nhấn mạnh lỗi chia cho $0$ nếu quên xét $q = 1$. | Lồng ví dụ tính tổng dãy hằng $u_n = c$ vừa là CSC ($d = 0$) vừa là CSN ($q = 1$). |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Dãy số tổng quát

1. **Dạng 1.1. Tìm các số hạng đầu và tìm công thức số hạng tổng quát từ dãy liệt kê hoặc truy hồi đơn giản.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: cho $u_1$ và công thức truy hồi $u_{n+1} = f(u_n)$, hỏi $u_4, u_5$ hoặc dự đoán $u_n$.
2. **Dạng 1.2. Xét tính đơn điệu (tăng, giảm) của dãy số.** Mức độ: `TH`. Dấu hiệu nhận biết: so sánh $u_{n+1} - u_n$ với $0$ (dạng đa thức, phân thức, căn thức) hoặc $\frac{u_{n+1}}{u_n}$ với $1$ (dạng lũy thừa, giai thừa, $u_n > 0$).
3. **Dạng 1.3. Xét tính bị chặn của dãy số.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: đánh giá $m \le u_n \le M$ bằng chia đa thức (tách phần nguyên), bất đẳng thức Cô-si, hoặc tính chất $-1 \le \sin n \le 1$.
4. **Dạng 1.4. Tìm số hạng tổng quát của dãy truy hồi tuyến tính cấp 1 ($u_{n+1} = a u_n + b$).** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: cho $u_{n+1} = a u_n + b$ với $a \neq 0, a \neq 1$, đặt dãy phụ $v_n = u_n - c$ sao cho $v_n$ là cấp số nhân.

### Dạng 2. Cấp số cộng (CSC)

1. **Dạng 2.1. Nhận diện CSC và xác định các yếu tố $u_1, d, u_n, S_n$.** Mức độ: `NB`. Dấu hiệu nhận biết: cho 2 trong 5 yếu tố $(u_1, d, n, u_n, S_n)$, tính các yếu tố còn lại.
2. **Dạng 2.2. Giải hệ phương trình tìm $(u_1, d)$ từ các hệ thức liên hệ.** Mức độ: `TH`. Dấu hiệu nhận biết: cho hệ hai phương trình dạng $u_3 + u_7 = 24$ và $u_2 \cdot u_5 = 72$, biểu diễn tất cả theo $u_1$ và $d$.
3. **Dạng 2.3. Tìm điều kiện của tham số để ba số lập thành CSC.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: dùng tính chất $a + c = 2b$ (hoặc phương trình bậc ba có ba nghiệm lập thành CSC theo định lý Vi-ét: $x_1 + x_2 + x_3 = 3x_2$).
4. **Dạng 2.4. Tính tổng có quy luật quy về CSC và bài toán thực tế CSC.** Mức độ: `VD`. Dấu hiệu nhận biết: xếp ghế rạp chiếu phim mỗi hàng sau hơn hàng trước $d$ ghế, vật rơi tự do quãng đường mỗi giây tăng thêm $g$, đào giếng tính tiền lũy tiến theo mét.

### Dạng 3. Cấp số nhân (CSN)

1. **Dạng 3.1. Nhận diện CSN và tính $u_1, q, u_n, S_n$.** Mức độ: `NB`. Dấu hiệu nhận biết: biết hai số hạng hoặc $u_1, q$, tính $u_k$ và tổng $S_n$.
2. **Dạng 3.2. Giải hệ phương trình tìm $(u_1, q)$ và điều kiện ba số lập thành CSN.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: dùng $b^2 = ac$, hoặc rút gọn tỷ số để khử $u_1$ rồi giải phương trình bậc hai, bậc ba theo $q$.
3. **Dạng 3.3. Kết hợp CSC và CSN.** Mức độ: `VD`. Dấu hiệu nhận biết: ba số lập thành CSC, nếu cộng hoặc trừ một lượng ở số thứ ba thì lập thành CSN.
4. **Dạng 3.4. Tính tổng dãy quy về CSN.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: tổng dạng $S = 9 + 99 + 999 + \dots + \underbrace{99\dots 9}_{n\text{ chữ số}}$ hoặc tổng $S = 1 + 2x + 3x^2 + \dots + nx^{n-1}$ (nhân hai vế với $x$ rồi trừ vế theo vế).
5. **Dạng 3.5. Bài toán mô hình hóa tài chính, sinh học và hình học phân dạng.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: gửi góp đều đặn đầu kỳ hoặc cuối kỳ, vay trả góp giảm dần dư nợ (annuity), dãy tam giác hoặc hình vuông nội tiếp liên tiếp có diện tích lập thành CSN.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu 1 (Mức độ VD, bài toán thực tế tài chính kiểu THPT Phần III).** Một kỹ sư gửi tiết kiệm vào ngân hàng đầu mỗi tháng số tiền $A = 5$ triệu đồng với lãi suất $r = 0,6\%$/tháng theo thể thức lãi kép (tiền lãi cuối mỗi tháng nhập vào gốc để tính lãi tháng tiếp theo). Hỏi sau đúng $36$ tháng (ngay trước khi gửi khoản thứ $37$), tổng số tiền cả gốc và lãi người đó nhận được là bao nhiêu triệu đồng (làm tròn đến hàng phần chục)?

### Cách 1. Chuẩn tự luận bằng liệt kê các khoản tiền riêng lẻ (CSN trực tiếp)

Mỗi khoản gửi $A = 5$ triệu đồng sinh lãi độc lập theo số tháng nó nằm trong ngân hàng:
- Khoản gửi đầu tháng thứ $1$ nằm trong ngân hàng trọn $36$ tháng, tạo ra $A(1 + r)^{36}$.
- Khoản gửi đầu tháng thứ $2$ nằm trong ngân hàng trọn $35$ tháng, tạo ra $A(1 + r)^{35}$.
- Khoản gửi đầu tháng thứ $36$ nằm trong ngân hàng trọn $1$ tháng, tạo ra $A(1 + r)^1$.

Tổng số tiền sau $36$ tháng là tổng của một cấp số nhân có $36$ số hạng với số hạng đầu $u_1 = A(1 + r)$ và công bội $q = 1 + r$:
$$T_{36} = A(1 + r) + A(1 + r)^2 + \dots + A(1 + r)^{36} = A(1 + r)\cdot \frac{(1 + r)^{36} - 1}{r}.$$

Thay $A = 5$, $r = 0,006$, $n = 36$:
$$T_{36} = 5 \cdot 1,006 \cdot \frac{1,006^{36} - 1}{0,006} \approx 201,452846 \text{ (triệu đồng)}.$$
Làm tròn đến hàng phần chục ta được $201,5$ triệu đồng.

### Cách 2. Kỹ thuật dãy truy hồi tuyến tính $T_{n+1} = a T_n + b$

Đặt $T_n$ là tổng số tiền ở cuối tháng thứ $n$ (với $T_0 = 0$).
Đầu tháng thứ $n+1$, người đó gửi thêm $A$ triệu nên tổng gốc đầu tháng là $T_n + A$. Cuối tháng thứ $n+1$, số tiền này sinh lãi suất $r$, suy ra hệ thức truy hồi:
$$T_{n+1} = (1 + r)(T_n + A) = (1 + r)T_n + A(1 + r).$$

Đặt $v_n = T_n + c$. Chọn hằng số $c$ sao cho $v_{n+1} = (1 + r)v_n$:
$$T_{n+1} + c = (1 + r)(T_n + c) \iff (1 + r)T_n + A(1 + r) + c = (1 + r)T_n + c + cr \iff c = \frac{A(1 + r)}{r}.$$

Khi đó $(v_n)$ là cấp số nhân với $v_0 = T_0 + c = c$ và công bội $q = 1 + r$, nên $v_n = c(1 + r)^n$.
Suy ra ngay công thức tổng quát:
$$T_n = v_n - c = c\left[(1 + r)^n - 1\right] = \frac{A(1 + r)}{r}\left[(1 + r)^n - 1\right].$$

**Mở rộng quan trọng.** Kỹ thuật dãy truy hồi ở Cách 2 xử lý được ngay bài toán tổng quát mà Cách 1 rất dễ rối, ví dụ: vừa gửi thêm vừa rút ra, hoặc bài toán vay trả góp hàng tháng $T_{n+1} = (1 + r)T_n - M$, hay bài toán thuần đại số $u_1 = 5, u_{n+1} = 3u_n - 4$ (đặt $v_n = u_n - 2$ ra $v_n = 3^n$, suy ra $u_{10} = 3^{10} + 2 = 59051$ và $S_{10} = \sum_{k=1}^{10} (3^k + 2) = 88592$).

### Cách 3. Kiểm chứng trực tiếp bằng vòng lặp `ANS` hoặc phím $\sum$ trên Casio fx-580VN X

Bước 1. Kiểm chứng công thức bằng phím tổng Sigma (`SHIFT x`). Nhập $\sum_{x=1}^{36} \left(5 \cdot 1,006^x\right)$ rồi nhấn `=`. Máy tính trả thẳng kết quả `201.4528461` mà không cần nhớ công thức $S_n$.

Bước 2. Đối chiếu mô phỏng từng tháng bằng vòng lặp truy hồi `ANS` (rất hữu ích khi số kỳ nhỏ hoặc kiểm tra logic đầu kỳ so với cuối kỳ):
- Nhập `0` nhấn `=` (gán $T_0 = 0$).
- Nhập `(Ans + 5) * 1.006` rồi nhấn `=` đúng $3$ lần để kiểm tra khớp với $T_1 = 5,03$, $T_2 = 10,09018$, $T_3 = 15,18072$ theo công thức ở Cách 1 và Cách 2. Nếu lệch ngay từ $T_1$, lập tức phát hiện lỗi nhầm mốc đầu tháng với cuối tháng.

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Tách khoản CSN | Cách 2. Dãy truy hồi tuyến tính | Cách 3. Casio phím $\sum$ và vòng lặp `ANS` |
| --- | --- | --- | --- |
| Khi nào dùng | Bài gửi góp đều đặn không đổi lãi suất, cần chứng minh rõ ràng nguồn gốc từng khoản tiền. | Bài vay trả góp, bài rút tiền định kỳ, hoặc dãy truy hồi $u_{n+1} = au_n + b$ trong đề ĐGNL và HSG. | Kiểm chứng nhanh số học trong phòng thi, kiểm tra mốc đầu kỳ và cuối kỳ khi làm câu Phần III. |
| Ưu điểm | Dễ hiểu trực quan, ít thao tác đặt ẩn phụ. | Một công thức duy nhất bao quát cả gửi tiết kiệm, vay trả góp và dãy số đại số. | Không cần nhớ thuộc lòng công thức $S_n$, giảm tối đa lỗi nhầm lũy thừa $n$ hay $n-1$. |
| Giới hạn dễ sai | Rất dễ sai số mũ đầu tiên ($1$ hay $0$) khi đề đổi từ "gửi đầu tháng" sang "gửi cuối tháng". | Nếu giải nhầm hằng số cân bằng $c$ (nhầm dấu $+c$ và $-c$) thì cả công thức sai theo. | Phím $\sum$ trên Casio chạy chậm nếu $n$ lớn (trên $500$), và không giải được bài có tham số chữ $m$ hoặc cần tìm ẩn $n$. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy mốc đầu kỳ và cuối kỳ trong bài toán gửi góp.**
   Mệnh đề hay gặp: "Gửi đều đặn $A$ đồng vào đầu mỗi tháng với lãi suất $r$/tháng thì cuối tháng thứ $n$ có $A\frac{(1+r)^n - 1}{r}$ đồng."
   Bản chất đúng: công thức $A\frac{(1+r)^n - 1}{r}$ ứng với trường hợp gửi **cuối** mỗi tháng (khoản cuối nằm $0$ tháng). Nếu gửi **đầu** mỗi tháng thì thiếu thừa số $(1+r)$. Với $A = 5, r = 0,6\%, n = 36$, thiếu $(1+r)$ ra $200,3$ thay vì $201,5$.

2. **Bẫy điều kiện công bội $q = 1$ và $q = 0$ trong cấp số nhân.**
   Mệnh đề hay gặp: "Tổng $n$ số hạng đầu của mọi cấp số nhân có công bội $q$ đều bằng $S_n = u_1\frac{1 - q^n}{1 - q}$."
   Bản chất đúng: Sai vì khi $q = 1$ mẫu thức bằng $0$, lúc đó $S_n = n u_1$. Ngoài ra, dãy $5, 0, 0, 0, \dots$ có là cấp số nhân không? Có, với $u_1 = 5, q = 0$, nhưng không được dùng phép chia $\frac{u_{n+1}}{u_n}$ để kiểm tra vì mẫu bằng $0$.

3. **Bẫy suy ngược sai từ tính chất ba số $u_k^2 = u_{k-1} u_{k+1}$.**
   Mệnh đề hay gặp: "Nếu dãy số $(u_n)$ thỏa mãn $u_k^2 = u_{k-1}u_{k+1}$ với mọi $k \ge 2$ thì $(u_n)$ là cấp số nhân."
   Bản chất đúng: Sai! Phản ví dụ: dãy $1, 0, 0, 5, 0, 0, \dots$ hoặc $0, 0, 1, \dots$ không phải cấp số nhân nhưng khi $u_2 = 0$ thì $u_2^2 = u_1 u_3$ vẫn đúng mà không kéo theo tỷ số không đổi. Phải có thêm điều kiện $u_n \neq 0$ với mọi $n$ mới suy ngược được.

4. **Bẫy công bội âm làm mất tính đơn điệu của cấp số nhân.**
   Mệnh đề hay gặp: "Mọi cấp số nhân có $u_1 > 0$ và $|q| > 1$ đều là dãy số tăng."
   Bản chất đúng: Sai! Khi $q = -2$, dãy $1, -2, 4, -8, 16, \dots$ đan dấu nên không tăng và cũng không giảm. Chỉ tăng khi $u_1 > 0, q > 1$ (hoặc $u_1 < 0, 0 < q < 1$).

5. **Bẫy nhầm số số hạng khi đếm tổng không bắt đầu từ $u_1$.**
   Mệnh đề hay gặp: cho CSC có $u_1 = 2, d = 3$, tính tổng $S = u_5 + u_6 + \dots + u_{20}$.
   Sai lầm phổ biến: lấy $20 - 5 = 15$ số hạng thay vì $20 - 5 + 1 = 16$ số hạng.

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy nhầm chỉ số $n$ và $n - 1$ trong công thức số hạng tổng quát.**
   Ví dụ: cho $u_1 = 3, q = 2$, hỏi $u_{10}$ nhưng học sinh tính $3 \cdot 2^{10} = 3072$ thay vì $3 \cdot 2^9 = 1536$.
2. **Bẫy làm tròn trung gian khi tính lãi kép.**
   Nếu học sinh tính $1,006^{36} \approx 1,24$ rồi mới thay vào công thức $T_{36}$, sai số nhân với $\frac{5 \cdot 1,006}{0,006} \approx 838$ sẽ làm kết quả lệch hàng triệu đồng (ra $201,2$ thay vì $201,5$). Phải giữ nguyên độ chính xác của máy tính và chỉ làm tròn ở bước cuối cùng.
3. **Bẫy "lãi suất năm ghép lãi theo tháng hoặc quý".**
   Đề cho lãi suất $7,2\%$/năm, kỳ hạn ghép lãi theo tháng. Nhiều học sinh nhập nhầm $r = 7,2\%$ và $n = 36$, trong khi lãi suất mỗi kỳ ghép là $r = \frac{7,2\%}{12} = 0,6\%$/tháng.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Cấu trúc trực quan hóa theo 4 lớp

1. **Lớp 1. Đặt cạnh nhau CSC và CSN dạng bảng song song.** Mọi bảng tổng kết lý thuyết Chương 2 nên đặt cột CSC bên trái và cột CSN bên phải để học sinh thấy tính đối ngẫu hoàn hảo giữa phép cộng và phép nhân: $d \leftrightarrow q$, $u_1 + (n-1)d \leftrightarrow u_1 \cdot q^{n-1}$, trung bình cộng $\leftrightarrow$ trung bình nhân, đồ thị điểm thẳng hàng $\leftrightarrow$ đồ thị điểm cong hàm mũ.
2. **Lớp 2. Đồ thị chấm rời rạc $(n, u_n)$ thay vì đường cong liền.** Học sinh lớp 11 thường nhầm dãy số với hàm số liên tục. Cần vẽ từng điểm chấm tại $n = 1, 2, 3, \dots$ kèm đoạn gióng thẳng đứng (stem plot) để nhấn mạnh tính rời rạc và nhìn thấy ngay đường chặn trên $y = M$, đường chặn dưới $y = m$.
3. **Lớp 3. Dòng thời gian tài chính (Cashflow Timeline).** Mọi bài toán lãi kép, gửi góp, trả góp bắt buộc có sơ đồ trục thời gian đánh dấu mốc $t = 0, 1, 2, \dots, n$, mũi tên đi xuống (tiền gửi vào hoặc trả nợ) và mũi tên cong nhân hệ số $(1+r)$. Một dòng thời gian đúng xóa sổ 90% lỗi nhầm đầu kỳ và cuối kỳ.
4. **Lớp 4. Hai kịch bản `BackwardTree` chuẩn.**
   - Cây tìm công thức tổng quát: Đích $u_n \leftarrow$ Xác định loại dãy (CSC, CSN, hay truy hồi tuyến tính) $\leftarrow$ Tìm cặp thông số gốc $(u_1, d)$ hoặc $(u_1, q)$ từ giả thiết.
   - Cây tài chính: Đích $T_n \leftarrow$ Vẽ mốc $t = 0, 1, 2$ để lập hệ thức $T_{n+1} = (1+r)T_n \pm A$ $\leftarrow$ Đưa về tổng CSN.

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `ComarkMarkdownRenderer` hỗ trợ tốt bảng so sánh song song CSC và CSN, công thức lớn `\sum_{k=1}^{n}` trong `StemMarkdownRenderer`, và các hộp callout cảnh báo (`warning`, `caution`) cho bẫy $q = 1$ và bẫy làm tròn trung gian.
- `BarModelManipulative` có thể dùng cho bài tập minh họa sơ cấp về cấp số cộng hữu hạn, nhưng không phù hợp với tăng trưởng theo lũy thừa của cấp số nhân.

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- `math-2d` chỉ vẽ đường gấp khúc liên tục `polyline` trên miền số thực `xDomain`, **không hỗ trợ biểu diễn dãy chấm rời rạc (discrete stem/scatter plot)** theo biến nguyên $n \in \mathbb{N}^*$ và đường ngang biểu diễn cận trên, cận dưới.
- `ParameterSandboxManipulative` chỉ hỗ trợ hàm bậc nhất $y = k \cdot x$, **không cho phép học sinh kéo thanh trượt công bội $q$ (kể cả $q < 0$, $0 < q < 1$, $q > 1$)** để quan sát trực tiếp 4 dáng điệu hoàn toàn khác nhau của cấp số nhân: phân kỳ tăng, hội tụ về $0$, đan dấu phóng đại, đan dấu tắt dần.
- Chưa có khối dựng **trục dòng tiền tài chính (cashflow timeline)** để phân biệt trực quan gửi đầu kỳ và gửi cuối kỳ.
- Bộ LaTeX parser (`stem-math-tokens.ts`) thiếu `\underbrace{...}_{...}` và `\overbrace{...}^{...}` (rất cần khi giải thích tổng dạng $9 + 99 + \dots + \underbrace{99\dots 9}_{n\text{ chữ số}}$ hoặc đếm $n - 1$ bước cộng $d$).

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Khối mới `math-sequence` (Biểu đồ dãy số rời rạc và so sánh CSC với CSN).**

````markdown
```math-sequence
{
  "nRange": [1, 12],
  "series": [
    { "id": "csc", "kind": "formula", "expression": "2 + (n - 1) * 3", "labelLatex": "u_n = 2 + 3(n-1)", "plotStyle": "stem" },
    { "id": "csn", "kind": "formula", "expression": "2 * (1.4)^(n - 1)", "labelLatex": "v_n = 2 \\cdot 1,4^{n-1}", "plotStyle": "dot" }
  ],
  "bounds": [
    { "value": 40, "label": "Ngưỡng M = 40", "style": "dashed" }
  ],
  "showTable": true
}
```
````

2. **Khối mới `finance-timeline` (Sơ đồ dòng tiền theo kỳ hạn).**

````markdown
```finance-timeline
{
  "periods": 36,
  "displayTicks": [0, 1, 2, 3, "...", 35, 36],
  "ratePerPeriod": "0,6%",
  "timing": "beginning_of_period",
  "cashflows": [
    { "atTick": 0, "amountLabel": "+5 tr", "compoundsToTick": 36, "factorLatex": "(1+r)^{36}" },
    { "atTick": 1, "amountLabel": "+5 tr", "compoundsToTick": 36, "factorLatex": "(1+r)^{35}" },
    { "atTick": 35, "amountLabel": "+5 tr", "compoundsToTick": 36, "factorLatex": "(1+r)^{1}" }
  ]
}
```
````

3. **Nâng cấp `InteractiveLabBlock` với kiểu mới `SequenceGrowthLab`.**
   Cho phép kéo hai thanh trượt đồng thời: công sai $d$ (từ $-5$ đến $5$) và công bội $q$ (từ $-2$ đến $2$, bước $0,1$), hiển thị song song đồ thị chấm rời rạc $(n, u_n)$, tổng cộng dồn $S_n$, và tự động gắn nhãn trạng thái ("Tăng không bị chặn", "Đan dấu tắt dần", "Giảm bị chặn dưới bởi 0").

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Biến thể đa cấu trúc trên cùng ngữ cảnh thực tế.** Từ bài toán gửi tiết kiệm $5$ triệu/tháng, sinh ra $4$ biến thể nâng dần độ khó:
  - Biến thể 1 (TH): Gửi một lần duy nhất $P$ đồng, tính sau $n$ tháng (CSN đơn).
  - Biến thể 2 (VD): Gửi đều đặn $A$ đồng vào đầu mỗi tháng, tính tổng sau $n$ tháng.
  - Biến thể 3 (VD): Gửi đều đặn vào cuối mỗi tháng (so sánh độ chênh đúng hệ số $1 + r$).
  - Biến thể 4 (VDC): Vay $P$ đồng, trả đều $M$ đồng mỗi cuối tháng, tìm $M$ để hết nợ sau $n$ tháng (tư duy ngược cùng hệ thức truy hồi).
- **Khai thác `whatIfTwist`.** Thay đổi lãi suất từ ghép theo tháng sang ghép theo quý, hoặc tăng lãi suất sau năm đầu tiên, giúp học sinh hiểu rằng bản chất là tách dòng tiền thành hai đoạn truy hồi nối tiếp nhau chứ không thể áp một công thức đóng khung duy nhất.

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I nhận biết $u_n, d, q, S_n$; rất hay xuất hiện 1 câu Phần III Trả lời ngắn về bài toán lãi kép, tăng trưởng dân số, khấu hao hoặc xếp hình theo quy luật CSC/CSN. | 4% đến 6% (tập trung mạnh vào năng lực mô hình hóa thực tiễn). |
| HSA (ĐHQG Hà Nội) | Bài toán tìm số hạng $u_k$ từ hệ thức truy hồi, tính tổng dãy có quy luật, và bài toán hình học có diện tích các hình nối tiếp lập thành CSN. | 6% đến 8% (mức TH đến VD). |
| V-ACT (ĐHQG TP.HCM) | Bài toán câu chuyện thực tế (nhóm 2 đến 3 câu đọc hiểu số liệu liên quan tăng trưởng doanh thu theo CSC hoặc CSN). | 6% đến 8% (mức TH đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | Dãy truy hồi kết hợp tư duy thuật toán (tìm chữ số tận cùng, tính chu kỳ dãy dư, tổng phân hình fractal) và tối ưu tài chính. | 8% đến 10% (mức VD đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Sự đứt gãy khi mất "Quy nạp toán học" ở lớp 11.** Nhiều tài liệu luyện thi cũ vẫn nhét quy nạp vào giữa bài Dãy số lớp 11 làm học sinh không học Chuyên đề Toán 10 bị sốc. Ahademy cần tách sạch: bài giảng chính khóa dùng biến đổi trực tiếp và dãy phụ; phần mở rộng chuyên sâu mới liên kết về Chuyên đề Toán 10.
- **Lỗ hổng kỹ năng nhận diện "truy hồi ẩn" trong bài văn bản dài.** Học sinh giải tốt khi đề viết sẵn $u_1 = 5, q = 1,006$, nhưng hoàn toàn lúng túng khi phải tự dịch câu văn "mỗi năm sản lượng tăng $8\%$ so với năm liền trước" thành $u_{n+1} = 1,08 u_n$. Cần bài tập riêng kiểu "Dịch câu văn sang công thức truy hồi" bằng `LogicTileSorterManipulative`.

### UX và hiển thị di động

- **Bảng liệt kê nhiều số hạng dễ bị vỡ cột trên màn hình nhỏ.** Khi so sánh $n = 1, 2, \dots, 10$ của hai dãy số trong bảng GFM ngang, màn hình điện thoại bị cuộn ngang khó theo dõi. Khối `math-sequence` nên hỗ trợ chuyển đổi gọn giữa chế độ biểu đồ và bảng dọc 3 cột (`n`, `u_n`, `S_n`).
- **Tạo cảm giác trực quan về "tốc độ bùng nổ" của CSN.** Trên đồ thị trục tung tuyến tính, nếu $u_{10} = 50000$ thì các điểm $u_1, u_2, u_3$ dính bệt xuống trục hoành. Khối `math-sequence` nên có nút bật thang đo logarit ở trục tung (đồng thời tạo cầu nối sớm cho Chương 6 Lôgarit).

### Kỹ thuật dữ liệu và chấm điểm

- **Sai số làm tròn ở bài toán tài chính Phần III.** Trong `ShortResponseQuestion`, cần kiểm định nghiêm ngặt tham số `tolerance` theo yêu cầu làm tròn của đề (ví dụ đề yêu cầu làm tròn đến hàng phần chục ra `201,5` thì `tolerance` nên là `0` hoặc `0.01`, không để `0.5` khiến đáp án sai mốc đầu/cuối kỳ `200,3` hay làm tròn ẩu bị chấm đúng nhầm).
- **Trợ giúp nhập phân số lớn.** Nhiều bài CSC/CSN có kết quả phân số tối giản $\frac{a}{b}$, cần quy chuẩn đề Phần III chuyển sang số thập phân gọn tối đa 4 ký tự đúng định dạng phiếu trả lời THPT 2025.

### Liên môn và cầu nối kiến thức

- **Cầu nối trực tiếp sang Tin học 11 (Đệ quy và Quy hoạch động).** Hệ thức truy hồi $u_{n+1} = f(u_n)$ chính là công thức chuyển trạng thái trong Quy hoạch động (Dynamic Programming), còn dãy Fibonacci là ví dụ kinh điển của cả Toán 11 và Tin học 11.
- **Cầu nối sang Chương 4 (Giới hạn dãy số) và Chương 6 (Hàm số mũ và lôgarit).** Cần gắn ghi chú sớm: bài toán "sau ít nhất bao nhiêu tháng thì tiền vượt $500$ triệu" ở Chương 2 mới giải bằng thử Casio `TABLE`, còn khi học Chương 6 học sinh sẽ giải chính xác bằng $\log_{1+r}$.
