---
topicId: "math-10-ch08-chuyen-de-hoc-tap-toan-10"
subject: "math"
grade: 10
chapterNumber: 8
title: "Chuyên đề học tập Toán 10 (Hệ 3 ẩn, Quy nạp và Nhị thức Newton, Ba đường conic nâng cao)"
gdpt2018Textbooks:
  kntt: "Chuyên đề học tập Toán 10 (KNTT): Chuyên đề 1 (Bài 1, 2), Chuyên đề 2 (Bài 3, 4), Chuyên đề 3 (Bài 5, 6, 7, 8)"
  ctst: "Chuyên đề học tập Toán 10 (CTST): Chuyên đề 1 (Bài 1, 2), Chuyên đề 2 (Bài 1, 2), Chuyên đề 3 (Bài 1, 2, 3)"
  cd: "Chuyên đề học tập Toán 10 (CD): Chuyên đề 1 (Hệ PT bậc nhất ba ẩn), Chuyên đề 2 (Quy nạp toán học. Nhị thức Newton), Chuyên đề 3 (Ba đường conic và ứng dụng)"
examWeight:
  thptNational: "Đề thi Tốt nghiệp THPT chính thức bám chuẩn nội dung cốt lõi (không bắt buộc Chuyên đề), nhưng kỹ thuật Nhị thức Newton tổng quát, giải hệ 3 ẩn và bán kính qua tiêu conic là vũ khí rút ngắn thời gian ở các câu VD/VDC"
  dgnl: "2 đến 3 câu xuất hiện thường xuyên trong ĐGNL HSA, V-ACT và đặc biệt ĐGTD TSA (tìm hệ số nhị thức bậc cao, lập hệ 3 ẩn ứng dụng liên môn, tâm sai và đường chuẩn conic)"
  schoolTests: "100% điểm đánh giá cụm Chuyên đề tự chọn Toán 10 (35 tiết/năm) cho học sinh định hướng khối Khoa học Tự nhiên (A00, A01, B00, D07)"
estimatedStudyHours:
  core: 15
  mastery: 25
prerequisites:
  - "math-10-ch03-ham-so-bac-hai-va-do-thi"
  - "math-10-ch06-dai-so-to-hop-va-xac-suat-co-dien"
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
unlocks:
  - "math-11-day-so-cap-so-cong-cap-so-nhan"
  - "math-12-phuong-phap-toa-do-trong-khong-gian-oxyz"
  - "chemistry-10-can-bang-phuong-trinh-hoa-hoc"
  - "physics-11-mach-dien-kirchhoff"
---

# Chương 8: Chuyên đề học tập Toán 10

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và ELI5

Bộ Chuyên đề học tập Toán 10 (35 tiết/năm theo chương trình GDPT 2018) không phải phần học thêm rời rạc mà là 3 mảnh ghép nâng tầm tư duy đại số, chứng minh và hình học giải tích cho học sinh định hướng khối STEM:

1. **Chuyên đề 1 (Hệ phương trình bậc nhất ba ẩn):** Mở rộng giải hệ từ 2 ẩn lên 3 ẩn bằng **phương pháp khử Gauss** (biến đổi sơ cấp đưa hệ về dạng tam giác trên rồi giải ngược từ dưới lên). Đây là cánh cửa đầu tiên bước vào Đại số tuyến tính đại học và mô hình hóa bài toán đa biến trong Vật lí (mạch điện), Hóa học (cân bằng phản ứng) và Kinh tế.
2. **Chuyên đề 2 (Phương pháp quy nạp toán học và Nhị thức Newton tổng quát):** Quy nạp toán học là cỗ máy chứng minh mệnh đề đúng cho **vô hạn** số tự nhiên $n \ge n_0$ chỉ bằng hai kiểm chứng hữu hạn (viên domino đầu tiên đổ, và hễ viên thứ $k$ đổ thì viên thứ $k + 1$ chắc chắn đổ). Nhị thức Newton nâng cấp từ $n = 4, 5$ ở SGK chuẩn lên công thức tổng quát $(a + b)^n = \sum_{k=0}^{n} C_n^k a^{n-k} b^k$ cho mọi $n \in \mathbb{N}^*$.
3. **Chuyên đề 3 (Ba đường conic và ứng dụng):** Trả lời câu hỏi sâu sắc nhất của Hình học giải tích phẳng: tại sao Elip, Parabol và Hypebol tuy có 3 định nghĩa khoảng cách khác nhau ở Chương 7 nhưng lại cùng là một họ đường cong? Câu trả lời nằm ở **tâm sai $e = \frac{MF}{d(M, \Delta)}$**: khi $0 < e < 1$ ta có Elip, khi $e = 1$ ta có Parabol, và khi $e > 1$ ta có Hypebol.

Cách giải thích đơn giản cho học sinh lớp 10 (ELI5):
- **Khử Gauss** giống như xếp bậc thang: bước 1 xóa sạch ẩn $x$ ở dòng 2 và dòng 3, bước 2 xóa sạch ẩn $y$ ở dòng 3 để còn một mình ẩn $z$, tìm ra $z$ rồi trèo ngược lên bậc thang tìm $y$ và $x$.
- **Quy nạp toán học** giống như xếp một hàng vô tận quân cờ domino: bạn chỉ cần chứng minh hai việc là (1) đẩy ngã được quân đầu tiên $n_0$ và (2) khoảng cách giữa hai quân bất kỳ đủ gần để quân thứ $k$ ngã sẽ kéo ngã quân thứ $k + 1$.
- **Tâm sai $e$** là thước đo "độ dẹt hay độ mở" của quỹ đạo hành tinh và sao chổi quanh Mặt Trời: $e = 0$ là vòng tròn hoàn hảo, $0 < e < 1$ là quỹ đạo elip khép kín (Trái Đất có $e \approx 0{,}0167$, sao chổi Halley có $e \approx 0{,}967$), còn $e \ge 1$ là sao chổi bay ngang qua Mặt Trời một lần rồi thoát ra ngoài vũ trụ vĩnh viễn theo quỹ đạo parabol hoặc hypebol.

### Điểm chạm thực tế (Real-world hook)

1. **Kỹ thuật điện và Hóa học (Chuyên đề 1):** Tính cường độ dòng điện 3 nhánh mạch kín theo định luật Kirchhoff; cân bằng phương trình hóa học phức tạp bằng ẩn số hệ số tỉ lượng; phân bổ vốn đầu tư vào 3 danh mục lãi suất khác nhau.
2. **Thiên văn học và Quang học (Chuyên đề 3):** Định luật I Kepler khẳng định mọi hành tinh chuyển động theo quỹ đạo elip có Mặt Trời nằm tại một tiêu điểm (tính điểm cận nhật $a - c$ và viễn nhật $a + c$ nhờ bán kính qua tiêu); tính chất phản xạ của gương elip (máy tán sỏi thận ngoài cơ thể phát sóng siêu âm từ tiêu điểm $F_1$ hội tụ vỡ viên sỏi tại $F_2$) và kính thiên văn phản xạ Cassegrain kết hợp gương parabol và hypebol.

### Mục tiêu học sinh cần đạt

- Giải thành thạo hệ phương trình bậc nhất ba ẩn bằng phương pháp khử Gauss (nhận diện đầy đủ 3 trạng thái: nghiệm duy nhất, vô nghiệm, vô số nghiệm biểu diễn theo tham số $t$) và giải nhanh bằng máy tính cầm tay; mô hình hóa được bài toán liên môn Vật lí, Hóa học, Kinh tế, Tìm parabol qua 3 điểm.
- Thực hiện chặt chẽ 2 bước chứng minh bằng quy nạp toán học cho đẳng thức tổng, bài toán chia hết và bất đẳng thức số tự nhiên (chú ý điểm khởi đầu $n_0$ có thể khác $1$, như $n \ge 4$ hoặc $n \ge 5$).
- Vận dụng công thức số hạng tổng quát $T_{k+1} = C_n^k a^{n-k} b^k$ của Nhị thức Newton tổng quát để tìm hệ số $x^m$, tìm số hạng không chứa $x$, tính tổng hệ số và giải phương trình tổ hợp tìm $n$.
- Nắm vững công thức bán kính qua tiêu ($MF_1, MF_2$), tâm sai $e = \frac{c}{a}$, đường chuẩn $\Delta: x = \pm \frac{a}{e}$ (với Elip, Hypebol) và $x = -\frac{p}{2}$ (với Parabol), định nghĩa thống nhất qua tỉ số $\frac{MF}{d(M, \Delta)} = e$, và vận dụng vào bài toán hình học và thiên văn/quang học thực tế.

### Khác biệt giữa 3 bộ sách GDPT 2018 (KNTT, CTST, Cánh diều)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc Chuyên đề 1 | 2 bài: Hệ PT bậc nhất 3 ẩn (trình bày bảng ma trận hệ số mở rộng sơ khai) và Ứng dụng (mạch điện, hóa học, dinh dưỡng, parabol). | 2 bài: nhấn mạnh trình bày khử Gauss trực tiếp trên hệ phương trình, đa dạng bài toán kinh tế và phân bổ dòng chảy giao thông. | Trình bày phương pháp Gauss tuần tự, tập trung ứng dụng vật lí, hóa học và phân tích phân thức hữu tỉ. |
| Cấu trúc Chuyên đề 2 | 2 bài: Bài 3 Quy nạp toán học; Bài 4 Nhị thức Newton (có hệ quả $\sum C_n^k = 2^n$ và tổng đan dấu bằng $0$). | 2 bài: Quy nạp (nhấn mạnh cả bài toán hình học và bất đẳng thức Bernoulli) và Nhị thức Newton. | 2 bài: chú trọng liên hệ tam giác Pascal và kỹ thuật tách số hạng tổng quát. |
| Cấu trúc Chuyên đề 3 | **4 bài tách biệt**: Bài 5 Elip, Bài 6 Hypebol, Bài 7 Parabol, và **Bài 8 Sự thống nhất giữa ba đường conic** (nhấn mạnh tính chất quang học và định nghĩa chung bằng tâm sai $e$). | 3 bài: lồng ghép tâm sai, đường chuẩn và tính chất quang học trực tiếp vào từng đường Elip, Hypebol, Parabol. | Gộp mạch Elip, Hypebol, Parabol và nhấn mạnh mặt cắt hình nón tròn xoay (mặt nón cắt bởi mặt phẳng tạo ra 3 đường conic). |

---

## 2. Cây phân dạng bài tập đầy đủ

### Cụm A (Chuyên đề 1): Hệ phương trình bậc nhất ba ẩn

1. **Dạng A.1: Giải hệ ba ẩn bằng phương pháp Gauss và biện luận số nghiệm**
   - Mức độ: NB đến VD.
   - Dấu hiệu nhận biết: Cho hệ 3 phương trình 3 ẩn (có thể thiếu 1 phương trình hoặc chứa tham số $m$), yêu cầu giải, phân loại vô nghiệm / vô số nghiệm và viết công thức nghiệm tổng quát theo tham số $t$.
   - Kỹ năng cốt lõi: Khử cột 1 ở dòng 2 và 3, khử cột 2 ở dòng 3; phát hiện dòng $0x + 0y + 0z = d$ ($d \neq 0 \Rightarrow$ vô nghiệm; $d = 0 \Rightarrow$ vô số nghiệm phụ thuộc $z = t$).

2. **Dạng A.2: Ứng dụng hệ ba ẩn giải bài toán liên môn và thực tiễn**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Xác định parabol $y = ax^2 + bx + c$ đi qua 3 điểm, tìm đường tròn đi qua 3 điểm, mạch điện 3 nhánh (Kirchhoff), pha trộn 3 loại dung dịch/thức ăn, phân bổ ngân sách 3 hạng mục, cân bằng phản ứng hóa học có 4 chất (chọn 1 hệ số làm chuẩn $d = 1$ để còn 3 ẩn).

### Cụm B (Chuyên đề 2): Quy nạp toán học và Nhị thức Newton tổng quát

1. **Dạng B.1: Chứng minh đẳng thức tổng, bài toán chia hết và bất đẳng thức bằng quy nạp**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Yêu cầu chứng minh mệnh đề $P(n)$ đúng với mọi $n \in \mathbb{N}^*$ hoặc mọi $n \ge n_0$ (như $2^n > n^2$ với mọi $n \ge 5$, hay $n^3 + 11n$ chia hết cho $6$).
   - Kỹ năng cốt lõi: Kiểm tra chính xác mốc khởi đầu $n_0$; ở bước quy nạp, luôn tách biểu thức tại $k + 1$ để làm lộ rõ giả thiết quy nạp tại $k$.

2. **Dạng B.2: Tìm hệ số, số hạng chứa $x^m$ hoặc số hạng không chứa $x$ trong khai triển $(A + B)^n$**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho $(ax^p + bx^q)^n$ với $n$ cho trước hoặc ẩn $n$ cần giải từ một phương trình tổ hợp như $C_n^1 + C_n^2 = 55$, hỏi hệ số của $x^m$.
   - Kỹ năng cốt lõi: Viết số hạng tổng quát $T_{k+1} = C_n^k a^{n-k} b^k x^{p(n-k) + qk}$, giải phương trình mũ $p(n - k) + qk = m$ và kiểm tra điều kiện nguyên $0 \le k \le n, k \in \mathbb{N}$.

3. **Dạng B.3: Khai triển tích/tổng nhiều nhị thức, đa thức 3 số hạng $(a + b + c)^n$ và tính tổng hệ số**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Tìm hệ số $x^m$ trong $(1 + x + 2x^2)^8$ hoặc $(1 - 2x)^6 + (1 + 3x)^7$; tính tổng $S = C_n^0 + 2C_n^1 + 2^2 C_n^2 + \dots + 2^n C_n^n$ hoặc tổng các hệ số chỉ số chẵn/lẻ.
   - Kỹ năng cốt lõi: Thay giá trị đặc biệt $x = 1, x = -1, x = 2$ vào đồng nhất thức khai triển; ghép cặp nhóm $(1 + (x + 2x^2))^n$ khai triển hai tầng cho tam thức.

### Cụm C (Chuyên đề 3): Ba đường conic và ứng dụng

1. **Dạng C.1: Tính tâm sai $e$, viết phương trình đường chuẩn và tính bán kính qua tiêu**
   - Mức độ: NB đến TH.
   - Dấu hiệu nhận biết: Cho phương trình chính tắc $(E), (H), (P)$ và một điểm $M$ thuộc conic biết hoành độ $x_M$ (hoặc biết $MF_1$), tính $e$, phương trình đường chuẩn $\Delta_1, \Delta_2$ và độ dài $MF_1, MF_2$.
   - Kỹ năng cốt lõi: Elip: $MF_1 = a + ex$, $MF_2 = a - ex$, $\Delta: x = \pm \frac{a}{e}$; Hypebol: $MF_1 = |a + ex|$, $MF_2 = |a - ex|$, $\Delta: x = \pm \frac{a}{e}$; Parabol: $MF = x + \frac{p}{2}$, $\Delta: x = -\frac{p}{2}$.

2. **Dạng C.2: Bài toán điểm $M$ trên conic kết hợp điều kiện góc $\widehat{F_1 M F_2}$, diện tích và khoảng cách đường chuẩn**
   - Mức độ: VD đến VDC.
   - Dấu hiệu nhận biết: Tìm $M \in (E)$ hoặc $(H)$ sao cho $\widehat{F_1 M F_2} = 90^\circ$ (hoặc $60^\circ, 120^\circ$), $MF_1 = 2MF_2$, $S_{\triangle MF_1 F_2} = S_0$, hoặc tìm điểm trên conic thỏa mãn tỉ số khoảng cách đến tiêu điểm và đường chuẩn.

3. **Dạng C.3: Bài toán thiên văn (quỹ đạo Kepler) và quang học phản xạ gương conic**
   - Mức độ: TH đến VD.
   - Dấu hiệu nhận biết: Cho khoảng cách cận nhật $r_{\min} = a - c$ và viễn nhật $r_{\max} = a + c$ (hoặc tâm sai $e$ và bán trục lớn $a$ theo đơn vị thiên văn AU), tìm phương trình quỹ đạo hành tinh/vệ tinh; bài toán tia sáng đi qua tiêu điểm phản xạ trên gương parabol/elip.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Đề bài mẫu (Mức độ VD/VDC, Chuyên đề 3 Conic nâng cao)

Trong mặt phẳng tọa độ $Oxy$, cho elip $(E): \frac{x^2}{25} + \frac{y^2}{9} = 1$ có hai tiêu điểm $F_1, F_2$ (với $x_{F_1} < 0 < x_{F_2}$). Gọi $M$ là điểm thuộc $(E)$ nằm ở góc phần tư thứ nhất ($x_M > 0, y_M > 0$) sao cho $\widehat{F_1 M F_2} = 90^\circ$. Tính khoảng cách từ $M$ đến đường chuẩn $\Delta_2$ ứng với tiêu điểm $F_2$ (làm tròn kết quả đến hàng phần trăm).

### Cách 1: Giải chuẩn tự luận (Hệ giao điểm đường tròn đường kính $F_1 F_2$ và khoảng cách tọa độ)

**Bước 1.** Từ phương trình $(E): \frac{x^2}{25} + \frac{y^2}{9} = 1$, ta có $a = 5$, $b = 3$, suy ra $c = \sqrt{a^2 - b^2} = 4$.
Hai tiêu điểm là $F_1(-4; 0)$ và $F_2(4; 0)$. Tâm sai là $e = \frac{c}{a} = \frac{4}{5}$.
Đường chuẩn ứng với tiêu điểm $F_2$ có phương trình $\Delta_2: x = \frac{a}{e} = \frac{25}{4} = 6{,}25$.

**Bước 2.** Điểm $M(x; y)$ thỏa mãn $\widehat{F_1 M F_2} = 90^\circ \Leftrightarrow \overrightarrow{MF_1}\cdot\overrightarrow{MF_2} = 0 \Leftrightarrow (-4 - x)(4 - x) + (-y)(-y) = 0 \Leftrightarrow x^2 + y^2 = 16$.
Kết hợp $M \in (E)$, ta có hệ phương trình theo hai ẩn $x^2, y^2$:
$$\begin{cases} \frac{x^2}{25} + \frac{y^2}{9} = 1 \\ x^2 + y^2 = 16 \end{cases} \Leftrightarrow \begin{cases} 9x^2 + 25y^2 = 225 \\ 9x^2 + 9y^2 = 144 \end{cases} \Leftrightarrow \begin{cases} 16y^2 = 81 \\ x^2 = 16 - y^2 \end{cases} \Leftrightarrow \begin{cases} y^2 = \frac{81}{16} \\ x^2 = \frac{175}{16} \end{cases}$$
Vì $M$ thuộc góc phần tư thứ nhất ($x > 0, y > 0$), ta thu được $x_M = \frac{5\sqrt{7}}{4}$ và $y_M = \frac{9}{4}$.

**Bước 3.** Khoảng cách từ $M$ đến đường thẳng đứng $\Delta_2: x = \frac{25}{4}$ là:
$$d(M, \Delta_2) = \left|x_M - \frac{25}{4}\right| = \frac{25 - 5\sqrt{7}}{4} \approx 2{,}94.$$

- **Khi nào dùng:** Khi làm tự luận cần tìm tường minh đầy đủ cả hai tọa độ $(x_M; y_M)$ và dùng được cho cả học sinh chưa nhớ công thức bán kính qua tiêu.
- **Ưu điểm:** Ý tưởng hình học đơn giản ($M$ là giao của $(E)$ với đường tròn tâm $O$ bán kính $c$), chỉ giải một hệ bậc nhất hai ẩn theo $x^2$ và $y^2$.
- **Giới hạn dễ sai:** Mất tác dụng nhanh nếu đề đổi $\widehat{F_1 M F_2} = 90^\circ$ thành $60^\circ$ hoặc $120^\circ$ (khi đó không còn phương trình $x^2 + y^2 = c^2$ đơn giản nữa).

### Cách 2: Kỹ thuật nhanh dùng bán kính qua tiêu và định nghĩa thống nhất của Conic

Theo công thức bán kính qua tiêu của Elip: $MF_1 = a + ex = 5 + \frac{4}{5}x$ và $MF_2 = a - ex = 5 - \frac{4}{5}x$.
Áp dụng định lí Py-ta-go cho tam giác vuông $MF_1 F_2$ ($F_1 F_2 = 2c = 8$):
$$MF_1^2 + MF_2^2 = F_1 F_2^2 \Leftrightarrow \left(5 + \frac{4}{5}x\right)^2 + \left(5 - \frac{4}{5}x\right)^2 = 64.$$
Thu gọn bằng hằng đẳng thức $(u + v)^2 + (u - v)^2 = 2(u^2 + v^2)$:
$$2\left(25 + \frac{16}{25}x^2\right) = 64 \Leftrightarrow \frac{16}{25}x^2 = 7 \Leftrightarrow x = \frac{5\sqrt{7}}{4} \quad (\text{do } x > 0).$$
Theo định nghĩa thống nhất qua tâm sai $e = \frac{MF_2}{d(M, \Delta_2)}$, không cần viết phương trình đường chuẩn $\Delta_2$:
$$d(M, \Delta_2) = \frac{MF_2}{e} = \frac{5 - \frac{4}{5}\cdot \frac{5\sqrt{7}}{4}}{4/5} = \frac{5 - \sqrt{7}}{4/5} = \frac{25 - 5\sqrt{7}}{4} \approx 2{,}94.$$

- **Khi nào dùng:** Mọi bài toán góc $\widehat{F_1 M F_2} = \alpha$ bất kỳ (thay Py-ta-go bằng định lí côsin $MF_1^2 + MF_2^2 - 2MF_1 MF_2 \cos\alpha = 4c^2$) và bài toán yêu cầu tính nhanh $MF_1, MF_2, d(M, \Delta)$.
- **Ưu điểm:** Không phải tìm $y_M$, mở rộng tức thì cho góc $60^\circ, 120^\circ$ và cho cả Hypebol trong 3 dòng đại số.
- **Giới hạn dễ sai:** Học sinh hay quên dấu trị tuyệt đối khi chuyển công thức sang Hypebol ($MF_1 = |a + ex|, MF_2 = |a - ex|$ vì $|x| \ge a$ và $e > 1$, nên trên nhánh trái dấu của $a + ex$ bị âm).

### Cách 3: Kiểm chứng nhanh bằng Casio fx-580VN X (Menu 9 và bộ nhớ biến)

1. Bấm `MENU 9 -> 1 -> 2` nhập hệ ẩn $(X, Y) = (x^2, y^2)$: `1/25 = 1/9 = 1 = 1 = 1 = 16 =` $\Rightarrow$ thu ngay $X = \frac{175}{16}$, $Y = \frac{81}{16}$.
2. Chuyển sang `MENU 1`, tính $\sqrt{175/16}$ rồi lưu vào biến `A` (`STO A`).
3. Kiểm tra kép hai vế: bấm `(5 + 0.8A)^2 + (5 - 0.8A)^2` xác nhận đúng bằng `64` (khẳng định $\widehat{F_1 M F_2} = 90^\circ$); bấm `(5 - 0.8A) ÷ 0.8` và so sánh với `25/4 - A`, cả hai đều trả về `2.942810...` $\approx 2{,}94$.

*Ghi chú kiểm chứng Casio cho 2 chuyên đề còn lại:*
- **Chuyên đề 1 (Hệ 3 ẩn):** Dùng `MENU 9 -> 1 -> 3` kiểm tra kết quả sau khi khử Gauss bằng tay; máy báo `No Solution` (vô nghiệm) hoặc `Infinite Sol` (vô số nghiệm).
- **Chuyên đề 2 (Nhị thức Newton):** Khi giải phương trình tổ hợp tìm $n$ (ví dụ $C_n^1 + C_n^2 = 55$), vào `MENU 8` (Table) nhập `XC1 + XC2 - 55` quét `Start = 2, End = 20, Step = 1` tìm ngay $n = 10$ trong 5 giây.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy bỏ qua bước cơ sở trong Quy nạp toán học (Chuyên đề 2).** Một chứng minh quy nạp kinh điển bị gài bẫy: chứng minh mệnh đề sai "$1 + 2 + \dots + n = \frac{n(n+1)}{2} + 5$". Bước quy nạp ($k \Rightarrow k + 1$) biến đổi hoàn toàn đúng đại số, nhưng bước cơ sở $n = 1$ sai ($1 \neq 6$)! Đề Đúng/Sai hay cho sẵn lời giải quy nạp bị thiếu hoặc sai bước cơ sở để kiểm tra tư duy logic.
2. **Bẫy phân biệt vô nghiệm và vô số nghiệm khi khử Gauss (Chuyên đề 1).** Sau khi khử ẩn ở phương trình cuối ra dạng $0z = m - 2$, học sinh hay nhầm $m = 2$ là "vô nghiệm" thay vì "vô số nghiệm" (vì $0z = 0$ đúng với mọi $z \in \mathbb{R}$, còn $m \neq 2$ mới là vô nghiệm).
3. **Bẫy tâm sai $e$ của Elip với Hypebol (Chuyên đề 3).** Cả hai đều dùng công thức $e = \frac{c}{a}$ và đường chuẩn $x = \pm \frac{a}{e}$, nhưng học sinh hay nhầm Elip có $e > 1$ hoặc lấy nhầm $e = \frac{a}{c}$. Nhớ bất biến: $0 < e_{\text{Elip}} < 1 = e_{\text{Parabol}} < e_{\text{Hypebol}}$.
4. **Bẫy chọn sai dấu bán kính qua tiêu trên hai nhánh Hypebol (Chuyên đề 3).** Trên nhánh phải ($x \ge a$), $MF_1 = ex + a$ và $MF_2 = ex - a$ (chú ý là $ex - a$, không phải $a - ex$ như Elip vì $ex \ge ea = c > a$!).

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy tìm hệ số $x^m$ trong Nhị thức Newton quên dấu âm hoặc quên lũy thừa của hệ số đi kèm $x$ (Chuyên đề 2).** Ví dụ trong $(2x - \frac{1}{x^2})^9$, số hạng tổng quát là $C_9^k (2x)^{9-k}(-x^{-2})^k = C_9^k \cdot 2^{9-k} \cdot (-1)^k \cdot x^{9 - 3k}$. Học sinh cực kỳ hay quên thừa số $2^{9-k}$ hoặc quên dấu $(-1)^k$ khi $k$ lẻ.
2. **Bẫy kiểm tra điều kiện góc vuông $\widehat{F_1 M F_2} = 90^\circ$ trên Elip có tồn tại hay không (Chuyên đề 3).** Không phải mọi Elip đều có điểm $M$ sao cho $\widehat{F_1 M F_2} = 90^\circ$! Điều kiện tồn tại là góc lớn nhất $\widehat{F_1 B_2 F_2} \ge 90^\circ \Leftrightarrow c \ge b \Leftrightarrow e \ge \frac{\sqrt{2}}{2}$. Nếu $c < b$ thì đường tròn đường kính $F_1 F_2$ nằm lọt hẳn bên trong Elip và không có điểm $M$ nào thỏa mãn!
3. **Bẫy hệ phương trình 3 ẩn có phương trình phụ thuộc tuyến tính trong bài toán thực tế (Chuyên đề 1).** Ví dụ bài toán cân bằng phản ứng hóa học $a\text{Fe} + b\text{O}_2 \to c\text{Fe}_3\text{O}_4$ là hệ thuần nhất luôn có vô số nghiệm tỉ lệ; học sinh nhập thẳng hệ thuần nhất vào Casio `MENU 9 -> 1 -> 3` máy ra nghiệm tầm thường $(0; 0; 0)$ thay vì cố định 1 hệ số (chọn $c = 1$) rồi quy đồng ra số nguyên tối giản.
4. **Bẫy điểm cận nhật và viễn nhật trong bài toán quỹ đạo hành tinh (Chuyên đề 3).** Khoảng cách gần nhất từ hành tinh đến Mặt Trời là $a - c = a(1 - e)$ và xa nhất là $a + c = a(1 + e)$ (tính đến **tiêu điểm** $F$, không phải đến tâm $O$ của Elip!).

---

## 5. Mẫu trình bày nội dung tối ưu

Vì đây là 3 chuyên đề độc lập có bản chất rất khác nhau, Ahademy cần tổ chức thành 3 mô-đun chọn lọc rõ ràng thay vì gộp chung một bài đọc dài:

1. **Chuyên đề 1 (Hệ 3 ẩn):** Trình bày khử Gauss dưới dạng **bảng bước biến đổi tương đương song song** (cột trái là hệ phương trình đang biến đổi, cột phải ghi rõ phép biến đổi sơ cấp như `Pt(2) <- Pt(2) - 2*Pt(1)` và tô màu hệ số vừa được triệt tiêu về `0`). Sau mỗi bài toán khử Gauss, đính kèm 1 hộp `::casio-steps` đối chiếu nhanh với `MENU 9 -> 1 -> 3`.
2. **Chuyên đề 2 (Quy nạp và Nhị thức Newton):**
   - Với Quy nạp: dùng mẫu khung 2 khóa bắt buộc ("Khóa 1: Bước cơ sở $n = n_0$" và "Khóa 2: Bước quy nạp $n = k \Rightarrow n = k + 1$") kèm một ví dụ phản chứng "Bước 2 đúng nhưng Bước 1 sai thì mệnh đề vẫn sai" để học sinh hiểu thực chất phép chứng minh.
   - Với Nhị thức Newton: luôn tách 3 tầng rõ ràng khi tìm hệ số $x^m$: (Tầng 1) Viết $T_{k+1}$ tách riêng **phần hệ số** $C_n^k a^{n-k} b^k$ và **phần biến** $x^{f(k)}$; (Tầng 2) Giải $f(k) = m$ và kiểm tra $k \in \mathbb{N}, 0 \le k \le n$; (Tầng 3) Thay $k$ chỉ vào **phần hệ số** (không viết kèm $x^m$).
3. **Chuyên đề 3 (Ba đường conic nâng cao):** Đặt **Thanh trượt tâm sai thống nhất ($e$ từ $0{,}1$ đến $2{,}5$)** ngay đầu chuyên đề: giữ cố định một tiêu điểm $F$ và một đường chuẩn $\Delta$, khi học sinh kéo $e$ vượt qua mốc $e = 1$, đường cong biến hình mượt mà từ Elip khép kín $\to$ Parabol mở ra vô cực $\to$ Hypebol tách hai nhánh! Một trải nghiệm trực quan 5 giây truyền tải trọn vẹn tinh thần Bài 8 KNTT "Sự thống nhất giữa ba đường conic".

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (đối chiếu codebase hiện tại)

- `StemMarkdownRenderer`: hỗ trợ `\begin{cases}` (viết hệ 3 ẩn), `\begin{bmatrix}` / `\begin{pmatrix}` (viết ma trận hệ số mở rộng sơ khai của khử Gauss), `\sum_{k=0}^{n}`, `\binom{n}{k}`, `C_n^k`, `\frac{...}{...}`, `\sqrt{...}`.
- `ComarkMarkdownRenderer`: bảng GFM, 5 hộp cảnh báo (`warning`, `caution`, `tip`, `important`, `note`).

### Thiếu hụt cần nâng cấp hoặc xây mới

#### 1. Khối mới: Trình diễn từng bước khử Gauss (`gauss-stepper` fence)

Hiển thị ma trận/hệ phương trình 3 ẩn theo từng bước khử cột, tô sáng phần tử trục (pivot), gạch mờ các số hạng vừa bị khử về $0$ và hiển thị rõ chú thích phép biến đổi dòng (`D2 <- D2 - 2D1`). Trên `StemMarkdownRenderer` hiện tại, viết 4 hệ `\begin{cases}` nối tiếp bằng tay rất dài và không có dấu mũi tên phép biến đổi dòng.

Ví dụ cú pháp fence đề xuất:

````markdown
```gauss-stepper
{
  "variables": ["x", "y", "z"],
  "steps": [
    {
      "caption": "Hệ ban đầu",
      "matrix": [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
      "pivot": [0, 0]
    },
    {
      "caption": "Khử x ở dòng 2 và dòng 3",
      "operations": ["D2 <- D2 - 2D1", "D3 <- D3 - D1"],
      "matrix": [[1, 1, 1, 6], [0, -3, -1, -9], [0, 1, -2, -4]],
      "pivot": [1, 1],
      "eliminatedCells": [[1, 0], [2, 0]]
    },
    {
      "caption": "Khử y ở dòng 3 thu dạng tam giác",
      "operations": ["D3 <- 3D3 + D2"],
      "matrix": [[1, 1, 1, 6], [0, -3, -1, -9], [0, 0, -7, -21]],
      "eliminatedCells": [[2, 1]]
    }
  ],
  "solutionLatex": "(x; y; z) = (1; 2; 3)"
}
```
````

#### 2. Mở rộng `analytic-2d` (từ Chương 7) cho Đường chuẩn, Bán kính qua tiêu và Tia phản xạ quang học

Thêm các thuộc tính chuyên biệt cho Chuyên đề 3 vào khối `analytic-2d`:
- `showDirectrices: true` (vẽ hai đường chuẩn nét đứt $x = \pm \frac{a}{e}$ kèm nhãn).
- `focalRadii`: nối từ $M$ đến $F_1, F_2$ và kẻ đường vuông góc từ $M$ đến $\Delta_2$, hiển thị ngay tỉ số $\frac{MF_2}{d(M, \Delta_2)} = e$.
- `opticalRays`: vẽ chùm tia tới song song trục đối xứng phản xạ vào tiêu điểm $F$ (Parabol) hoặc từ $F_1$ đập thành gương hội tụ về $F_2$ (Elip).

#### 3. Khối mới: Bảng tam giác Pascal và khai triển nhị thức có tô sáng số hạng (`pascal-binomial` fence) hoặc Interactive Lab `EccentricitySliderLab`

- `EccentricitySliderLab`: nâng cấp từ `InteractiveLabBlock` cho phép kéo thanh trượt tâm sai $e \in [0{,}2; 2{,}2]$ với tiêu điểm $F$ và đường chuẩn $\Delta$ cố định để trực quan hóa sự chuyển pha Elip $\to$ Parabol $\to$ Hypebol.
- Vá parser LaTeX (`stem-math-tokens.ts`): thêm `\begin{aligned}` (cần cho chứng minh quy nạp dài nhiều bước tương đương) và `\underbrace{...}_{...}` (cần để đánh dấu "giả thiết quy nạp" ngay bên dưới vế trái tại bước $n = k + 1$!).

Ví dụ ứng dụng `\underbrace` trong bước quy nạp:
$$1 + 2 + \dots + k + (k + 1) = \underbrace{\frac{k(k + 1)}{2}}_{\text{giả thiết quy nạp}} + (k + 1) = \frac{(k + 1)(k + 2)}{2}.$$
Hiện `StemMarkdownRenderer.tsx` chưa có nhánh xử lý `\underbrace`, nếu viết công thức trên sẽ hiển thị nguyên chuỗi raw `\underbrace` bị vỡ giao diện.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Không bắt buộc trực tiếp nội dung riêng của Chuyên đề (vì là cụm học tự chọn), nhưng bài toán tìm hệ số đa thức, giải hệ 3 ẩn lập parabol/mặt phẳng và tính chất tiêu điểm conic giúp giải nhanh nhiều câu Phần III. | TH đến VDC | Tái sử dụng mạnh ở Toán 12 (hệ 3 ẩn tìm phương trình mặt cầu qua 4 điểm, mặt phẳng qua 3 điểm; tích phân mặt cắt elip). |
| ĐGNL ĐHQG Hà Nội (HSA) | Tìm hệ số $x^m$ trong Nhị thức Newton bậc $n \ge 6$; bài toán thực tế lập hệ phương trình bậc nhất 3 ẩn (hỗn hợp, kinh tế, chuyển động). | TH đến VD | Rất thường gặp trong phần Tư duy định lượng của HSA (độ dài 1 đến 2 câu/đề). |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán hệ 3 ẩn kinh tế/pha trộn và bài toán quỹ đạo hành tinh elip (tính khoảng cách cận nhật, viễn nhật, chu kỳ). | TH đến VD | Kết hợp tư duy đọc hiểu văn bản khoa học liên môn Toán và Vật lí thiên văn. |
| ĐGTD ĐHBK Hà Nội (TSA) | Tìm hệ số trong khai triển nhị thức/tam thức bậc cao, bài toán quy nạp dãy số/chia hết và tính chất đường chuẩn, tâm sai conic. | VD đến VDC | Là nhóm bài phân loại mạnh cho thí sinh thi vào các ngành kỹ thuật, công nghệ. |

### Cấu trúc nhóm bài tập tương tự (Isomorphic Problem Templates)

1. **Template A (Hệ 3 ẩn liên môn có 1 ràng buộc ẩn):** Xoay 4 bối cảnh (mạch điện 3 nhánh, cân bằng phản ứng hóa học, phối trộn 3 loại phân bón NPK, đầu tư 3 gói tiết kiệm/trái phiếu), có thêm biến thể chứa tham số $m$ biện luận vô nghiệm / vô số nghiệm.
2. **Template B (Tìm hệ số Nhị thức Newton kết hợp giải $n$):** Bước 1 cho một đẳng thức tổ hợp ($C_n^2 + C_n^1 = 45$ hoặc tổng hệ số khai triển bằng $1024$) để tìm $n$, Bước 2 tìm hệ số $x^m$ hoặc số hạng không chứa $x$ trong $(ax^p + bx^q)^n$ (cài sẵn bẫy số âm $(-b)^k$).
3. **Template C (Góc $\widehat{F_1 M F_2}$ và tâm sai Conic):** Giữ $(E)$ hoặc $(H)$ chính tắc, xoay góc $\widehat{F_1 M F_2} \in \{60^\circ, 90^\circ, 120^\circ\}$ hoặc tỉ số $MF_1 = k\cdot MF_2$, hỏi diện tích $\triangle MF_1 F_2$, tọa độ $M$, hoặc khoảng cách đến đường chuẩn $\Delta_1, \Delta_2$.

---

## 8. Những điểm có thể đang bỏ sót

1. **Schema chương trình của Ahademy (`packages/domain/src/curriculum.ts`) chưa phân tách "Chương trình cốt lõi" với "Chuyên đề học tập tự chọn".** Theo GDPT 2018, không phải học sinh lớp 10 nào cũng chọn cụm Chuyên đề Toán (học sinh theo khối C00/Xã hội có thể chọn Chuyên đề Văn, Sử, Địa). `ConceptPack` hiện chỉ có `gradeOrTrack: "grade_10"` và `subject: "math"`. Cần bổ sung trường phân loại `curriculumTrack: "core" | "elective_specialty"` để học sinh theo khối Tự nhiên bật trọn bộ 3 Chuyên đề, còn học sinh chỉ học cốt lõi không bị báo thiếu tiến độ.
2. **Quy nạp toán học là dạng bài thuần chứng minh tự luận, khó kiểm tra thực chất bằng trắc nghiệm 4 đáp án đơn thuần.** Nếu chỉ hỏi trắc nghiệm "Bước cơ sở thử với $n$ bằng mấy?", học sinh không rèn được kỹ năng biến đổi từ $k$ sang $k + 1$. Giải pháp phù hợp với kiến trúc Ahademy là dùng bài tập **sắp xếp khối bước chứng minh (`LogicTileSorter` mở rộng thành `ProofStepOrderingLab`)** và **tìm lỗi sai trong một lời giải quy nạp mẫu** (trúng chuẩn câu hỏi Phần II Đúng/Sai và ĐGTD TSA).
3. **Liên kết liên môn trực tiếp giữa Chuyên đề 1 và Hóa học 10 / Vật lí 11 bị bỏ ngỏ.** Hệ phương trình bậc nhất 3 ẩn phục vụ ngay cho cân bằng phản ứng oxi hóa khử ở Hóa 10 và định luật Kirchhoff ở Vật lí. Nếu ngân hàng ví dụ của Chuyên đề 1 lấy luôn 1 bài mạch điện Vật lí và 1 bài cân bằng phản ứng Hóa học có gắn link chéo sang hai môn kia, học sinh sẽ thấy ngay sức mạnh thực sự của khử Gauss.
4. **Cảnh báo ranh giới thi THPT Quốc gia vs thi ĐGNL/ĐGTD.** Cần gắn huy hiệu rõ trên đầu mỗi bài Chuyên đề: "Chuyên đề tự chọn Toán 10 | Xuất hiện nhiều trong HSA / TSA / HSG". Điều này giúp học sinh lớp 12 ôn nước rút Tốt nghiệp THPT biết ưu tiên phân bổ thời gian hợp lý, đồng thời giúp học sinh thi ĐHBK Hà Nội (TSA) hoặc ĐHQG (HSA) không chủ quan bỏ qua Nhị thức Newton tổng quát và tâm sai Conic.
5. **Chưa có xử lý hiển thị dấu ngoặc ôm dưới `\underbrace` trong `StemMarkdownRenderer.tsx`.** Đây là ký hiệu cực kỳ hữu ích không chỉ cho bước thay giả thiết quy nạp ở Chuyên đề 2 mà còn cho toàn bộ phần tổng hữu hạn, khai triển nhị thức và phân tích đa thức từ lớp 10 đến lớp 12.
