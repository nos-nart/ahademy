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

## 1. Bắt đầu nhẹ nhàng: Vì sao cụm chuyên đề này đáng học hơn em nghĩ?

Nếu em chọn học cụm Chuyên đề học tập Toán 10 (dành cho các bạn thiên hướng Khoa học Tự nhiên và Công nghệ), đừng nghĩ đây là phần "học thêm nặng nề". Ngược lại, cả ba chuyên đề này đều trả lời những câu hỏi rất đẹp và thực tế mà chương trình đại trà chưa kịp nói hết:

- **Chuyên đề 1 (Hệ phương trình bậc nhất ba ẩn) giống như xếp bậc thang.** Khi có $3$ ẩn $(x; y; z)$, phương pháp khử Gauss chỉ làm đúng một việc rất gọn: biến đổi để dòng 2 mất ẩn $x$, dòng 3 mất cả $x$ lẫn $y$ chỉ còn mỗi $z$. Tìm được $z$ rồi, em trèo ngược bậc thang lên tìm $y$ và $x$. Công cụ này giải ngay bài mạch điện $3$ nhánh ở Vật lí hay cân bằng phương trình hóa học phức tạp.
- **Chuyên đề 2 (Quy nạp toán học và Nhị thức Newton tổng quát) giống như xếp một hàng vô tận quân cờ domino.** Muốn chứng minh một mệnh đề đúng cho **vô hạn** số tự nhiên $n \ge n_0$, em không thể thử từng số mãi được. Em chỉ cần làm đúng hai việc hữu hạn: (1) đẩy ngã được quân đầu tiên $n_0$, và (2) chứng minh hễ quân thứ $k$ ngã thì nó chắc chắn kéo ngã quân thứ $k + 1$. Kèm theo đó, Nhị thức Newton mở rộng lên bậc $n$ bất kỳ giúp em tìm hệ số của $x^m$ chỉ bằng một công thức số hạng tổng quát duy nhất.
- **Chuyên đề 3 (Ba đường conic nâng cao) giống như tìm ra "ADN chung" của quỹ đạo hành tinh.** Ở Chương 7, Elip, Parabol và Hypebol có 3 định nghĩa tách biệt. Ở đây em sẽ thấy cả ba thực ra là cùng một họ đường cong xác định bởi một tỉ số duy nhất gọi là **tâm sai $e = \frac{MF}{d(M, \Delta)}$**: khi $0 < e < 1$ quỹ đạo khép kín thành Elip (như Trái Đất có $e \approx 0{,}0167$), khi $e = 1$ đường cong mở ra vô cực thành Parabol, và khi $e > 1$ nó tách thành hai nhánh Hypebol.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách Chuyên đề học tập Toán 10 đều có tổng thời lượng 35 tiết/năm chia thành 3 chuyên đề giống nhau:

- **Kết nối tri thức (KNTT):** Chuyên đề 1 (2 bài, có giới thiệu bảng ma trận hệ số mở rộng sơ khai cho khử Gauss), Chuyên đề 2 (Bài 3 Quy nạp, Bài 4 Nhị thức Newton), Chuyên đề 3 (4 bài tách biệt, nổi bật là Bài 8 Sự thống nhất giữa ba đường conic bằng tâm sai $e$).
- **Chân trời sáng tạo (CTST):** Chuyên đề 1 (2 bài, khử Gauss trực tiếp trên hệ phương trình), Chuyên đề 2 (2 bài, nhấn mạnh bất đẳng thức Bernoulli), Chuyên đề 3 (3 bài, lồng ghép tâm sai và đường chuẩn vào từng đường).
- **Cánh diều (CD):** Chuyên đề 1 (Hệ PT 3 ẩn ứng dụng liên môn), Chuyên đề 2 (Quy nạp và Nhị thức Newton gắn tam giác Pascal), Chuyên đề 3 (nhấn mạnh mặt cắt hình nón tròn xoay tạo ra 3 đường conic).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi tab bên dưới ứng với một trụ cột của cụm Chuyên đề Toán 10, bắt đầu từ trực giác gốc vấn đề và đi qua 3 ví dụ từ khởi động đến mức độ đề thi HSA/TSA.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Hệ bậc nhất ba ẩn bằng khử Gauss và ứng dụng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao phương pháp **khử Gauss** luôn giải được mọi hệ phương trình bậc nhất $3$ ẩn mà không bao giờ bị xoay vòng? Vì ta đi theo một hướng duy nhất để đưa hệ về **dạng tam giác trên**:
1. Dùng phương trình (1) để khử sạch ẩn $x$ ở phương trình (2) và (3).
2. Dùng phương trình (2) mới (chỉ còn $y, z$) để khử sạch ẩn $y$ ở phương trình (3).
3. Lúc này phương trình (3) chỉ còn dạng $A z = B$:
   - Nếu $A \neq 0$: giải ra $z$ duy nhất rồi thế ngược lên tìm $y$ và $x$.
   - Nếu $A = 0$ và $B \neq 0$ (dòng vô lý $0z = B$): hệ **vô nghiệm**.
   - Nếu $A = 0$ và $B = 0$ (dòng luôn đúng $0z = 0$): đặt $z = t \in \mathbb{R}$ rồi rút $y, x$ theo tham số $t$, thu được **vô số nghiệm**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giải hệ phương trình bậc nhất ba ẩn sau bằng phương pháp khử Gauss:
$$\begin{cases} x + y + z = 6 \quad (1) \\ 2x - y + z = 3 \quad (2) \\ x + 2y - z = 2 \quad (3) \end{cases}$$

:::step-walkthrough
::step{number="1" title="Khử ẩn x ở phương trình (2) và (3)"}
- Lấy $(2) - 2\cdot (1)$: $(2x - y + z) - 2(x + y + z) = 3 - 12 \Rightarrow -3y - z = -9 \Leftrightarrow 3y + z = 9$ (2').
- Lấy $(3) - (1)$: $(x + 2y - z) - (x + y + z) = 2 - 6 \Rightarrow y - 2z = -4$ (3').
::
::step{number="2" title="Khử ẩn y ở phương trình (3') và thế ngược"}
Lấy $3\cdot(3') - (2')$: $3(y - 2z) - (3y + z) = -12 - 9 \Rightarrow -7z = -21 \Leftrightarrow z = 3$.
Thế $z = 3$ vào (3'): $y = 2(3) - 4 = 2$.
Thế $y = 2, z = 3$ vào (1): $x = 6 - 2 - 3 = 1$.
Vậy hệ có nghiệm duy nhất $(x; y; z) = (1; 2; 3)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Giải và biện luận theo tham số $m$ hệ phương trình sau:
$$\begin{cases} x + y + z = 3 \quad (1) \\ 2x + 3y + 2z = 7 \quad (2) \\ x + 2y + mz = 4 \quad (3) \end{cases}$$

:::step-walkthrough
::step{number="1" title="Thực hiện khử Gauss đưa về dạng tam giác"}
- Lấy $(2) - 2\cdot(1)$: $y = 1$ (2').
- Lấy $(3) - (1)$: $y + (m - 1)z = 1$ (3').
- Thế $y = 1$ từ (2') xuống (3') (tức lấy $(3') - (2')$): $(m - 1)z = 0$.
::
::step{number="2" title="Biện luận đầy đủ 3 trạng thái nghiệm tại phương trình cuối"}
Xét phương trình $(m - 1)z = 0$:
- Nếu $m \neq 1$: suy ra $z = 0$, $y = 1$, $x = 3 - 1 - 0 = 2$. Hệ có nghiệm duy nhất $(2; 1; 0)$.
- Nếu $m = 1$: phương trình cuối trở thành $0z = 0$ (đúng với mọi $z \in \mathbb{R}$). Đặt $z = t \in \mathbb{R}$, có $y = 1$ và $x = 3 - 1 - t = 2 - t$. Hệ có vô số nghiệm dạng $(2 - t;\; 1;\; t)$ với $t \in \mathbb{R}$.
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng hệ 3 ẩn nhanh"}
1. Chọn chế độ hệ 3 ẩn: `[MENU] [9] [1] [3]`.
2. Nhập lần lượt 4 hệ số mỗi phương trình (bấm `[=]` sau mỗi số). Với hệ có nghiệm duy nhất ở Ví dụ 1, máy trả ngay `x = 1, y = 2, z = 3`.
3. Với $m = 1$ ở Ví dụ 2, nhập hệ số dòng cuối là `1 = 2 = 1 = 4 =`, máy báo **`Infinite Sol`** (vô số nghiệm).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Liên môn Kinh tế và Hóa học).** Một nhà đầu tư chia $600$ triệu đồng vào ba kênh: gửi tiết kiệm (lãi suất $6\%$/năm), trái phiếu ($8\%$/năm) và cổ phiếu ($12\%$/năm). Biết tổng tiền lãi thu được sau $1$ năm là $52$ triệu đồng, và số tiền gửi tiết kiệm nhiều gấp đôi số tiền mua trái phiếu. Hãy tìm số tiền đầu tư vào từng kênh.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập hệ 3 ẩn từ 3 giả thiết rõ ràng"}
Gọi $x, y, z$ (triệu đồng) lần lượt là số tiền gửi tiết kiệm, trái phiếu và cổ phiếu ($x, y, z \ge 0$).
Ta có hệ phương trình:
$$\begin{cases} x + y + z = 600 \quad (1) \\ 0{,}06x + 0{,}08y + 0{,}12z = 52 \quad (2) \\ x - 2y = 0 \quad (3) \end{cases}$$
Nhân $(2)$ với $100$ cho gọn số nguyên: $6x + 8y + 12z = 5200 \Leftrightarrow 3x + 4y + 6z = 2600$.
Từ (3) thế $x = 2y$ vào (1) và (2'):
$$\begin{cases} 3y + z = 600 \\ 10y + 6z = 2600 \Leftrightarrow 5y + 3z = 1300 \end{cases}$$
::
::method-tab{title="Góc nhìn 2: Khử Gauss giải nốt và kiểm tra cân bằng phản ứng"}
Từ $z = 600 - 3y$, thay vào $5y + 3(600 - 3y) = 1300 \Leftrightarrow -4y = -500 \Leftrightarrow y = 125$.
Suy ra $x = 2y = 250$, và $z = 600 - 250 - 125 = 225$.
Kiểm tra: $250(0{,}06) + 125(0{,}08) + 225(0{,}12) = 15 + 10 + 27 = 52$ triệu đồng (khớp 100%).
*Mẹo liên môn Hóa học:* Khi cân bằng $a\text{Cu} + b\text{HNO}_3 \to c\text{Cu(NO}_3)_2 + d\text{NO} + e\text{H}_2\text{O}$ (hệ thuần nhất vô số nghiệm tỉ lệ), chọn cố định $c = 1$ (hoặc $a = 1$) trước để giảm về hệ 3 ẩn có nghiệm duy nhất rồi quy đồng mẫu số thành số nguyên tối giản $(3; 8; 3; 2; 4)$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Quy nạp toán học" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Chứng minh bằng **quy nạp toán học** là cỗ máy hai tầng giúp em khẳng định một mệnh đề $P(n)$ đúng với vô hạn giá trị nguyên $n \ge n_0$:
1. **Bước cơ sở:** Kiểm tra trực tiếp $P(n_0)$ đúng (cẩn thận mốc khởi đầu $n_0$ không phải lúc nào cũng là $1$; có thể là $n_0 = 4$ hoặc $n_0 = 5$!).
2. **Bước quy nạp:** Giả sử $P(k)$ đã đúng với một số nguyên $k \ge n_0$ (gọi là **giả thiết quy nạp**), ta phải dùng chính nó để chứng minh $P(k + 1)$ cũng đúng. Bí quyết không bao giờ tắc ở bước này là: **viết biểu thức tại $k + 1$ rồi tách khéo léo để làm lộ nguyên khối biểu thức tại $k$**, sau đó thay giả thiết quy nạp vào!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Chứng minh rằng với mọi số nguyên dương $n \ge 1$, ta luôn có:
$$1 + 3 + 5 + \dots + (2n - 1) = n^2.$$

:::step-walkthrough
::step{number="1" title="Bước cơ sở với n = 1"}
Với $n = 1$: vế trái bằng $1$, vế phải bằng $1^2 = 1$. Hai vế bằng nhau, mệnh đề đúng với $n = 1$.
::
::step{number="2" title="Bước quy nạp: tách biểu thức tại k + 1 để lộ khối tại k"}
Giả sử đẳng thức đúng với $n = k \ge 1$, tức là $1 + 3 + \dots + (2k - 1) = k^2$.
Xét vế trái tại $n = k + 1$:
$$VT = \underbrace{1 + 3 + \dots + (2k - 1)}_{= k^2\text{ (giả thiết quy nạp)}} + (2k + 1) = k^2 + 2k + 1 = (k + 1)^2 = VP.$$
Vậy đẳng thức đúng với $n = k + 1$, suy ra đúng với mọi $n \in \mathbb{N}^*$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Chứng minh rằng với mọi số tự nhiên $n \ge 1$, biểu thức $A_n = 7^n - 1$ luôn chia hết cho $6$.

:::step-walkthrough
::step{number="1" title="Kiểm tra bước cơ sở tại n = 1"}
Với $n = 1$: $A_1 = 7^1 - 1 = 6$, chia hết cho $6$ (đúng).
::
::step{number="2" title="Biến đổi A_{k+1} để làm lộ khối A_k = 7^k - 1"}
Giả sử $A_k = 7^k - 1$ chia hết cho $6$ với một số nguyên $k \ge 1$.
Ta biến đổi $A_{k+1}$:
$$A_{k+1} = 7^{k+1} - 1 = 7\cdot 7^k - 1 = 7(7^k - 1) + 7 - 1 = 7(7^k - 1) + 6.$$
Vì $7^k - 1$ chia hết cho $6$ (theo giả thiết quy nạp) và $6$ chia hết cho $6$, nên $A_{k+1}$ chia hết cho $6$. Vậy $7^n - 1$ chia hết cho $6$ với mọi $n \ge 1$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao không được bỏ qua bước cơ sở?"}
Xét phát biểu sai: "$1 + 2 + \dots + n = \frac{n(n+1)}{2} + 5$". Nếu làm bước quy nạp từ $k$ sang $k+1$: $\frac{k(k+1)}{2} + 5 + (k+1) = \frac{(k+1)(k+2)}{2} + 5$ vẫn biến đổi đúng tuyệt đối! Nhưng quân domino đầu tiên ($n = 1$) không đổ vì $1 \neq 6$, nên cả hàng domino chẳng bao giờ đổ.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm số nguyên dương $n_0$ nhỏ nhất để bất đẳng thức $2^n > n^2 + 4n + 5$ đúng với mọi $n \ge n_0$, và chứng minh điều đó bằng quy nạp toán học.

:::method-compare
::method-tab{title="Góc nhìn 1: Thử dần để tìm mốc khởi đầu n_0"}
Thử các giá trị đầu tiên:
- $n = 5$: $2^5 = 32 < 25 + 20 + 5 = 50$ (sai).
- $n = 6$: $2^6 = 64 < 36 + 24 + 5 = 65$ (sai, thiếu đúng $1$ đơn vị!).
- $n = 7$: $2^7 = 128 > 49 + 28 + 5 = 82$ (đúng!).
Vậy mốc khởi đầu nhỏ nhất có thể là $n_0 = 7$. Ta kiểm tra bước quy nạp với $k \ge 7$ ở góc nhìn bên cạnh.
::
::method-tab{title="Góc nhìn 2: Chứng minh bước quy nạp cho k >= 7"}
Giả sử $2^k > k^2 + 4k + 5$ với $k \ge 7$. Xét $n = k + 1$:
$$2^{k+1} = 2\cdot 2^k > 2(k^2 + 4k + 5) = 2k^2 + 8k + 10.$$
Ta cần biểu thức này lớn hơn $(k+1)^2 + 4(k+1) + 5 = k^2 + 6k + 10$.
Xét hiệu:
$$(2k^2 + 8k + 10) - (k^2 + 6k + 10) = k^2 + 2k > 0 \quad (\text{đúng với mọi } k \ge 7).$$
Do đó $2^{k+1} > (k+1)^2 + 4(k+1) + 5$. Theo nguyên lí quy nạp, bất đẳng thức đúng với mọi $n \ge 7$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Nhị thức Newton tổng quát" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công thức tổng quát $(a + b)^n = \sum_{k=0}^{n} C_n^k a^{n-k} b^k$ có $n + 1$ số hạng, trong đó số hạng thứ $k + 1$ là $T_{k+1} = C_n^k a^{n-k} b^k$.

Khi gặp bài toán tìm hệ số của $x^m$ trong khai triển phức tạp như $\left(2x - \frac{1}{x^2}\right)^9$, đừng khai triển cả đa thức dài dằng dặc. Hãy tách $T_{k+1}$ thành đúng **hai phần rõ rệt**:
- **Phần hệ số:** gom toàn bộ con số, dấu trừ $(-1)^k$, và tổ hợp $C_n^k$ đứng một chỗ.
- **Phần biến $x$:** gom tất cả lũy thừa của $x$ về dạng $x^{f(k)}$.

Sau đó chỉ cần giải phương trình số mũ $f(k) = m$, kiểm tra xem $k$ có là số tự nhiên thỏa $0 \le k \le n$ không, rồi thay $k$ vào **duy nhất phần hệ số** (không viết kèm $x^m$ nếu đề chỉ hỏi "hệ số"!).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm hệ số của $x^3$ trong khai triển $(2x - 3)^7$.

:::step-walkthrough
::step{number="1" title="Viết số hạng tổng quát tách riêng phần số và phần x"}
$$T_{k+1} = C_7^k (2x)^{7-k} (-3)^k = \underbrace{C_7^k \cdot 2^{7-k} \cdot (-3)^k}_{\text{phần hệ số}} \cdot x^{7-k}.$$
::
::step{number="2" title="Giải phương trình số mũ và tính hệ số"}
Số hạng chứa $x^3$ ứng với $7 - k = 3 \Leftrightarrow k = 4$ (thỏa $0 \le 4 \le 7$).
Hệ số của $x^3$ là: $C_7^4 \cdot 2^3 \cdot (-3)^4 = 35 \cdot 8 \cdot 81 = 22\,680$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Biết tổng các hệ số trong khai triển nhị thức $\left(2x^2 - \frac{1}{x}\right)^n$ bằng $1$ (với $n \in \mathbb{N}^*$ và thỏa mãn $C_n^1 + C_n^2 = 45$). Tìm số hạng **không chứa $x$** trong khai triển đó.

:::step-walkthrough
::step{number="1" title="Giải phương trình tổ hợp tìm n"}
Với $n \ge 2, n \in \mathbb{N}$:
$$C_n^1 + C_n^2 = 45 \Leftrightarrow n + \frac{n(n - 1)}{2} = 45 \Leftrightarrow n^2 + n - 90 = 0 \Leftrightarrow n = 9 \text{ (loại } -10\text{)}.$$
(Kiểm tra nhanh tổng hệ số bằng cách thay $x = 1$: $(2 - 1)^9 = 1^9 = 1$, khớp hoàn toàn).
::
::step{number="2" title="Tìm k ứng với x^0 (không chứa x)"}
Số hạng tổng quát của $\left(2x^2 - x^{-1}\right)^9$:
$$T_{k+1} = C_9^k (2x^2)^{9-k} (-x^{-1})^k = C_9^k \cdot 2^{9-k} \cdot (-1)^k \cdot x^{18 - 3k}.$$
Số hạng không chứa $x$ ứng với $18 - 3k = 0 \Leftrightarrow k = 6$.
Do đề hỏi "số hạng" (chính là hằng số tự do), ta có: $T_7 = C_9^6 \cdot 2^3 \cdot (-1)^6 = 84 \cdot 8 \cdot 1 = 672$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề sửa thành (2x^2 - 1/x)^8 thì có số hạng không chứa x không?"}
Với $n = 8$, số mũ của $x$ là $2(8 - k) - k = 16 - 3k = 0 \Rightarrow k = \frac{16}{3} \notin \mathbb{N}$. Vậy khai triển bậc $8$ hoàn toàn **không có** số hạng không chứa $x$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm hệ số của $x^4$ trong khai triển đa thức $P(x) = (1 + x + 2x^2)^7$.

:::method-compare
::method-tab{title="Góc nhìn 1: Nhóm nhị thức hai tầng (1 + u)^7"}
Viết $P(x) = \left[1 + x(1 + 2x)\right]^7 = \sum_{k=0}^{7} C_7^k x^k (1 + 2x)^k$.
Muốn thu được $x^4$, chỉ số $k$ chỉ có thể nhận các giá trị $0 \le k \le 4$:
- $k = 0, 1$: bậc cao nhất của $x^k(1 + 2x)^k$ mới là $x^2$, không tạo ra $x^4$.
- $k = 2$: $C_7^2 x^2 (1 + 2x)^2 = 21x^2(1 + 4x + 4x^2) \to$ hệ số của $x^4$ là $21 \cdot 4 = 84$.
- $k = 3$: $C_7^3 x^3 (1 + 2x)^3 \to$ cần số hạng chứa $x^1$ trong $(1+2x)^3$, đó là $C_3^1 (2x)^1 = 6x \to$ hệ số góp là $35 \cdot 6 = 210$.
- $k = 4$: $C_7^4 x^4 (1 + 2x)^4 \to$ cần hằng số tự do $1$ trong $(1+2x)^4 \to$ hệ số góp là $35 \cdot 1 = 35$.
Tổng hệ số của $x^4$ là $84 + 210 + 35 = 329$.
::
::method-tab{title="Góc nhìn 2: Tổ hợp lặp (chọn số mũ trong 7 ngoặc)"}
Mỗi số hạng $x^4$ được tạo ra bằng cách lấy $k_0$ lần số $1$, $k_1$ lần số $x$, và $k_2$ lần số $2x^2$ từ $7$ nhân tử sao cho $k_0 + k_1 + k_2 = 7$ và $k_1 + 2k_2 = 4$:
- $(k_2 = 2, k_1 = 0, k_0 = 5)$: số cách chọn là $C_7^2 \cdot 2^2 = 21 \cdot 4 = 84$.
- $(k_2 = 1, k_1 = 2, k_0 = 4)$: chọn 1 ngoặc lấy $2x^2$ ($C_7^1 = 7$), chọn 2 ngoặc lấy $x$ ($C_6^2 = 15$), phần góp là $7 \cdot 15 \cdot 2^1 = 210$.
- $(k_2 = 0, k_1 = 4, k_0 = 3)$: chọn 4 ngoặc lấy $x$ ($C_7^4 = 35$), phần góp là $35 \cdot 2^0 = 35$.
Cộng lại: $84 + 210 + 35 = 329$. Hai góc nhìn khớp nhau tuyệt đối!
::
:::

::::

::::problem-type-tab{title="Dạng 4: Tâm sai, đường chuẩn và bán kính qua tiêu Conic" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đằng sau công thức bán kính qua tiêu rất gọn của Elip và Hypebol là định nghĩa thống nhất qua **tâm sai $e = \frac{c}{a}$** và **đường chuẩn $\Delta_{1,2}: x = \pm \frac{a}{e}$**:
- Với **Elip** ($0 < e < 1$): vì $|x| \le a$ và $e < 1$ nên $a + ex > 0$ và $a - ex > 0$, nên khoảng cách từ $M(x; y)$ đến hai tiêu điểm luôn là $MF_1 = a + ex$ và $MF_2 = a - ex$ (cộng lại đúng bằng $2a$!).
- Với **Hypebol** ($e > 1$): vì $|x| \ge a$ và $e > 1$, nên trên nhánh phải ($x \ge a$) thì $MF_1 = ex + a$, $MF_2 = ex - a$ (chú ý là $ex - a$ chứ không phải $a - ex$!); tổng quát hơn là $MF_1 = |a + ex|, MF_2 = |a - ex|$.
- Trong **Thiên văn học (Định luật I Kepler)**, hành tinh quay quanh Mặt Trời theo quỹ đạo elip có Mặt Trời nằm tại **một tiêu điểm** (chứ không phải tâm $O$), nên khoảng cách gần nhất (cận nhật) là $a - c = a(1 - e)$ và xa nhất (viễn nhật) là $a + c = a(1 + e)$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho elip $(E): \frac{x^2}{25} + \frac{y^2}{16} = 1$. Tính tâm sai $e$, viết phương trình hai đường chuẩn $\Delta_1, \Delta_2$, và tính độ dài hai bán kính qua tiêu $MF_1, MF_2$ tại điểm $M \in (E)$ có hoành độ $x_M = 2{,}5$.

:::step-walkthrough
::step{number="1" title="Tính a, b, c, tâm sai e và đường chuẩn"}
Từ phương trình $(E)$, có $a = 5, b = 4 \Rightarrow c = \sqrt{25 - 16} = 3$.
Tâm sai của elip là $e = \frac{c}{a} = \frac{3}{5} = 0{,}6$.
Hai đường chuẩn ứng với hai tiêu điểm $F_1(-3; 0), F_2(3; 0)$ là:
$$\Delta_1: x = -\frac{a}{e} = -\frac{25}{3}, \qquad \Delta_2: x = \frac{a}{e} = \frac{25}{3}.$$
::
::step{number="2" title="Tính nhanh bán kính qua tiêu không cần tìm tung độ y_M"}
$$MF_1 = a + ex_M = 5 + 0{,}6\cdot 2{,}5 = 6{,}5, \qquad MF_2 = a - ex_M = 5 - 0{,}6\cdot 2{,}5 = 3{,}5.$$
(Kiểm tra: $MF_1 + MF_2 = 6{,}5 + 3{,}5 = 10 = 2a$, đúng chuẩn).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán (Thiên văn học).** Trái Đất chuyển động quanh Mặt Trời theo quỹ đạo elip với Mặt Trời tại một tiêu điểm. Biết bán trục lớn quỹ đạo là $a \approx 149{,}6$ triệu $\text{km}$ và tâm sai $e \approx 0{,}0167$. Tính khoảng cách ngắn nhất (điểm cận nhật) và dài nhất (điểm viễn nhật) từ Trái Đất tới Mặt Trời (làm tròn đến hàng phần chục triệu $\text{km}$).

:::step-walkthrough
::step{number="1" title="Tính nửa tiêu cự c từ a và tâm sai e"}
Vì $e = \frac{c}{a}$, ta có $c = a\cdot e \approx 149{,}6 \cdot 0{,}0167 \approx 2{,}4983$ triệu $\text{km}$.
::
::step{number="2" title="Tính điểm cận nhật (a - c) và điểm viễn nhật (a + c)"}
- Khoảng cách ngắn nhất (cận nhật): $r_{\min} = a - c \approx 149{,}6 - 2{,}4983 \approx 147{,}1$ triệu $\text{km}$.
- Khoảng cách dài nhất (viễn nhật): $r_{\max} = a + c \approx 149{,}6 + 2{,}4983 \approx 152{,}1$ triệu $\text{km}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao điểm cận nhật là a - c chứ không phải a?"}
Đỉnh gần tiêu điểm $F_2(c; 0)$ là $A_2(a; 0)$, khoảng cách giữa $A_2$ và $F_2$ chính là $a - c$. Tương tự từ $A_1(-a; 0)$ đến $F_2(c; 0)$ là $a + c$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Mức độ VD/VDC).** Trong mặt phẳng $Oxy$, cho elip $(E): \frac{x^2}{25} + \frac{y^2}{9} = 1$ có hai tiêu điểm $F_1, F_2$ ($x_{F_1} < 0 < x_{F_2}$). Gọi $M$ là điểm thuộc $(E)$ ở góc phần tư thứ nhất ($x_M > 0, y_M > 0$) sao cho $\widehat{F_1 M F_2} = 90^\circ$. Tính khoảng cách từ $M$ đến đường chuẩn $\Delta_2$ ứng với tiêu điểm $F_2$ (làm tròn đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Giao điểm với đường tròn đường kính F1F2"}
Có $a = 5, b = 3 \Rightarrow c = 4$, tâm sai $e = \frac{4}{5}$, $F_1(-4; 0), F_2(4; 0)$, và $\Delta_2: x = \frac{a}{e} = \frac{25}{4} = 6{,}25$.
Vì $\widehat{F_1 M F_2} = 90^\circ$, $M$ nằm trên đường tròn đường kính $F_1 F_2$: $x^2 + y^2 = 16$.
Giải hệ $\begin{cases} \frac{x^2}{25} + \frac{y^2}{9} = 1 \\ x^2 + y^2 = 16 \end{cases} \Rightarrow \begin{cases} y^2 = \frac{81}{16} \\ x^2 = \frac{175}{16} \end{cases}$.
Vì $x_M > 0$, có $x_M = \frac{5\sqrt{7}}{4}$.
Khoảng cách tới đường thẳng đứng $\Delta_2: x = \frac{25}{4}$ là:
$$d(M, \Delta_2) = \left|\frac{25}{4} - \frac{5\sqrt{7}}{4}\right| = \frac{25 - 5\sqrt{7}}{4} \approx 2{,}94.$$
::
::method-tab{title="Góc nhìn 2: Bán kính qua tiêu + định nghĩa thống nhất (mở rộng mọi góc)"}
Viết $MF_1 = 5 + \frac{4}{5}x_M$ và $MF_2 = 5 - \frac{4}{5}x_M$.
Áp dụng Py-ta-go trong tam giác vuông $MF_1 F_2$ ($F_1 F_2 = 2c = 8$):
$$\left(5 + \frac{4}{5}x_M\right)^2 + \left(5 - \frac{4}{5}x_M\right)^2 = 64 \Leftrightarrow 2\left(25 + \frac{16}{25}x_M^2\right) = 64 \Rightarrow x_M = \frac{5\sqrt{7}}{4}.$$
Không cần viết phương trình đường chuẩn $\Delta_2$, dùng ngay $\frac{MF_2}{d(M, \Delta_2)} = e$:
$$d(M, \Delta_2) = \frac{MF_2}{e} = \frac{5 - \frac{4}{5}\cdot \frac{5\sqrt{7}}{4}}{4/5} = \frac{25 - 5\sqrt{7}}{4} \approx 2{,}94.$$
(Nếu đề đổi thành góc $60^\circ$ hay $120^\circ$, chỉ việc thay Py-ta-go bằng định lí côsin!).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Cụm Chuyên đề Toán 10 thường xuyên xuất hiện trong các đề thi đánh giá năng lực HSA, V-ACT và TSA. Em hãy rà lại bốn lỗi nhỏ nhưng rất hay mất điểm dưới đây:

::trap-alert{title="Vướng 1: Nhầm vô nghiệm với vô số nghiệm ở phương trình cuối khi khử Gauss"}
Khi khử ẩn xong ở dòng thứ ba và thu được $(m - 2)z = m^2 - 4$, nhiều bạn thấy vế trái có nhân tử $(m - 2) = 0$ tại $m = 2$ là kết luận ngay "vô nghiệm". Sai! Tại $m = 2$, phương trình trở thành $0z = 0$, đúng với mọi $z \in \mathbb{R}$, tức là **vô số nghiệm**! Chỉ khi $0z = d$ với $d \neq 0$ (ví dụ $0z = 5$) thì hệ mới vô nghiệm. Cách tự gỡ: luôn thay thử trực tiếp giá trị $m$ vừa tìm vào cả hai vế của phương trình cuối trước khi gọi tên số nghiệm.
::

::trap-alert{title="Vướng 2: Quên dấu âm (-1)^k hoặc lũy thừa của hệ số đi kèm x trong Nhị thức Newton"}
Trong khai triển $(2x - \frac{1}{x^2})^9$, số hạng tổng quát là $C_9^k (2x)^{9-k} (-x^{-2})^k = C_9^k \cdot 2^{9-k} \cdot (-1)^k \cdot x^{9 - 3k}$. Rất nhiều bạn quên nhân $2^{9-k}$ hoặc quên dấu $(-1)^k$ khi $k$ lẻ (cộng thêm lỗi viết kèm cả $x^m$ vào câu trả lời khi đề chỉ hỏi **hệ số**!). Cách tự gỡ: luôn đóng ngoặc vuông quanh toàn bộ "phần hệ số" trước khi tính, và gạch chân xem câu hỏi cuối đòi "hệ số" (chỉ lấy số) hay "số hạng" (cả số và biến $x$).
::

::trap-alert{title="Vướng 3: Quên kiểm tra điều kiện tồn tại góc vuông F1MF2 = 90 độ trên Elip"}
Không phải mọi elip đều có điểm $M$ tạo góc $\widehat{F_1 M F_2} = 90^\circ$! Góc lớn nhất $\widehat{F_1 M F_2}$ trên elip đạt tại đỉnh trục nhỏ $B_2(0; b)$; để góc này lớn hơn hoặc bằng $90^\circ$ thì bắt buộc $c \ge b$ (tức $e \ge \frac{\sqrt{2}}{2}$). Nếu $c < b$, đường tròn đường kính $F_1 F_2$ nằm lọt thỏm bên trong elip và không cắt tại điểm nào cả. Cách tự gỡ: kiểm tra nhanh $c$ và $b$ trước khi bấm hệ phương trình.
::

::trap-alert{title="Vướng 4: Nhầm dấu bán kính qua tiêu của Hypebol và quên bước cơ sở quy nạp"}
Trên nhánh phải Hypebol ($x \ge a$), vì $e > 1$ nên $ex \ge ea = c > a$; do đó $MF_2 = ex - a$ (chứ không phải $a - ex$ như Elip!). Còn với Quy nạp toán học, luôn kiểm tra quân domino đầu tiên $n_0$ thật kỹ (có bài bắt đầu từ $n_0 = 5$ hoặc $n_0 = 7$ chứ không phải $1$).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `StemMarkdownRenderer` (`\begin{cases}`, `\begin{bmatrix}`, `\sum_{k=0}^{n}`, `\binom{n}{k}`, `C_n^k`), `ComarkMarkdownRenderer` (`::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`, `::casio-steps`).
- **Khối mới đề xuất (`gauss-stepper` fence, mở rộng `analytic-2d`, `EccentricitySliderLab`, `ProofStepOrderingLab`):**
  - `gauss-stepper`: trình diễn từng bước khử Gauss, tô sáng phần tử trục (pivot) và hiển thị phép biến đổi dòng `D2 <- D2 - 2D1`.
  - Mở rộng `analytic-2d` (từ Chương 7) thêm `showDirectrices`, `focalRadii`, `opticalRays`.
  - `EccentricitySliderLab`: thanh trượt tâm sai $e \in [0{,}2; 2{,}2]$ giữ cố định tiêu điểm $F$ và đường chuẩn $\Delta$ để học sinh kéo thấy đường cong chuyển pha Elip $\to$ Parabol $\to$ Hypebol.
- **Vá parser `stem-math-tokens.ts`:** Thêm `\begin{aligned}` và `\underbrace{...}_{...}` (hiện `StemMarkdownRenderer.tsx` chưa có nhánh xử lý `\underbrace`).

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

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Không bắt buộc trực tiếp nội dung riêng Chuyên đề, nhưng giải hệ 3 ẩn, tìm hệ số đa thức và bán kính qua tiêu conic giúp giải nhanh nhiều câu Phần III. | TH đến VDC | Tái sử dụng ở Toán 12 (tìm mặt cầu qua 4 điểm, mặt phẳng qua 3 điểm, tích phân mặt cắt elip). |
| ĐGNL ĐHQG Hà Nội (HSA) | Tìm hệ số $x^m$ trong Nhị thức Newton bậc $n \ge 6$; bài toán thực tế hệ 3 ẩn (hỗn hợp, kinh tế, chuyển động). | TH đến VD | Thường gặp 1 đến 2 câu/đề ở phần Tư duy định lượng. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Hệ 3 ẩn kinh tế/pha trộn và bài toán quỹ đạo hành tinh elip (cận nhật, viễn nhật, chu kỳ). | TH đến VD | Kết hợp đọc hiểu văn bản khoa học liên môn Toán và Vật lí thiên văn. |
| ĐGTD ĐHBK Hà Nội (TSA) | Hệ số khai triển nhị thức/tam thức bậc cao, quy nạp dãy số/chia hết và đường chuẩn, tâm sai conic. | VD đến VDC | Phân loại mạnh cho thí sinh thi vào các ngành kỹ thuật, công nghệ. |

- **Khung sinh đề biến thể:** (1) Hệ 3 ẩn liên môn (mạch điện Kirchhoff, cân bằng phản ứng, phân bón NPK, đầu tư 3 gói, kèm biện luận tham số $m$); (2) Giải phương trình tổ hợp tìm $n$ rồi tìm hệ số $x^m$ cài dấu âm $(-b)^k$; (3) Góc $\widehat{F_1 M F_2} \in \{60^\circ, 90^\circ, 120^\circ\}$ hoặc tỉ số $MF_1 = k\cdot MF_2$ và khoảng cách đường chuẩn.

### Điểm mù kỹ thuật cần lưu ý

1. **Phân tách `curriculumTrack: "core" | "elective_specialty"` trong `packages/domain/src/curriculum.ts`:** Tránh báo thiếu tiến độ cho học sinh khối xã hội không chọn cụm Chuyên đề Toán.
2. **Kiểm tra Quy nạp toán học bằng tương tác `ProofStepOrderingLab`:** Thay vì hỏi trắc nghiệm 4 đáp án đơn thuần, cho học sinh sắp xếp thứ tự bước chứng minh và tìm lỗi sai trong lời giải mẫu (như thiếu bước cơ sở).
3. **Liên kết liên môn chéo sang Hóa học 10 và Vật lí 11:** Gắn link chéo trực tiếp tại bài cân bằng phản ứng oxi hóa khử và mạch điện Kirchhoff.
4. **Huy hiệu ranh giới thi THPT vs ĐGNL/TSA:** Gắn rõ "Chuyên đề tự chọn Toán 10 | Xuất hiện nhiều trong HSA / TSA / HSG" ở đầu bài.
5. **Hỗ trợ `\underbrace` trong `StemMarkdownRenderer.tsx`:** Rất cần cho phần chú thích giả thiết quy nạp và tổng hữu hạn từ lớp 10 đến lớp 12.
