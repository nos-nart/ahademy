---
topicId: inf-11-03-cs-cau-truc-du-lieu-va-thuat-toan
subject: informatics
grade: 11
chapterNumber: 3
title: Cấu trúc dữ liệu và thuật toán (Định hướng Khoa học máy tính)
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Tin học 11, Khoa học máy tính, Chủ đề 6: Kỹ thuật lập trình)
  - Chân trời sáng tạo (Tin học 11, Khoa học máy tính, Chủ đề FCS: Giải quyết vấn đề với sự trợ giúp của máy tính)
  - Cánh diều (Tin học 11, Khoa học máy tính, Chủ đề FCS: Thiết kế thuật toán và cấu trúc dữ liệu)
examWeight: "THPT Tin học: 15-20% cho thí sinh chọn nhánh CS (2 câu Phần II riêng nhánh CS = 2,0 điểm, cùng 1-2 câu nền tảng Phần I); HSG Tin học: 70%+ nội dung cốt lõi"
estimatedStudyHours: 28
prerequisites:
  - inf-10-04-lap-trinh-python-co-ban
  - math-10-dai-so-to-hop-va-xac-suat-co-dien
unlocks:
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Cấu trúc dữ liệu và thuật toán (Định hướng Khoa học máy tính)

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Viết một chương trình "chạy ra kết quả đúng với $n = 10$" rất dễ, nhưng để chương trình đó vẫn chạy dưới 1 giây khi $n = 10^5$ hoặc $10^6$ thì cần đến **Cấu trúc dữ liệu** (cách tổ chức dữ liệu trong bộ nhớ sao cho thao tác truy vấn thường dùng nhất tốn ít bước nhất) và **Thiết kế thuật toán** (cách cắt bỏ các phép tính thừa bằng sắp xếp, chia để trị, tìm kiếm nhị phân, hai con trỏ hoặc quy hoạch động). Chương này biến học sinh từ người biết gõ cú pháp Python lớp 10 thành người biết phân tích độ phức tạp thời gian $O(\cdot)$, không gian bộ nhớ và chọn đúng thuật toán cho từng ràng buộc dữ liệu.

### Giải thích trực quan (ELI5)
Giả sử bạn cần tìm tên một người trong cuốn danh bạ dày 1000 trang. Nếu danh bạ ghi lộn xộn không theo thứ tự, bạn buộc phải lật từ trang 1 đến trang 1000 (tìm kiếm tuần tự $O(n)$). Nếu danh bạ đã sắp xếp theo vần chữ cái, bạn mở ngay trang giữa 500, loại bỏ một nửa cuốn sách chỉ sau một lần nhìn, rồi lặp lại, tối đa chỉ cần 10 lần lật trang thay vì 1000 lần (tìm kiếm nhị phân $O(\log_2 n)$). Còn Quy hoạch động giống như việc ghi kết quả phép cộng `1+1+1+1+1 = 5` vào giấy nháp: khi ai đó hỏi thêm `+1` nữa bằng mấy, bạn chỉ cần đọc số 5 đã lưu và cộng thêm 1 thay vì đếm lại từ đầu.

### Điểm chạm thực tế
Từ điển tự động gợi ý khi gõ tìm kiếm (dùng tìm kiếm nhị phân và cấu trúc cây), nút Hoàn tác `Ctrl+Z` trong trình soạn thảo (Ngăn xếp Stack), hàng chờ in tài liệu và điều phối gói tin mạng (Hàng đợi Queue), bảng tính đường đi ngắn nhất trên bản đồ giao thông (Đồ thị và Quy hoạch động), cho đến bộ máy lập chỉ mục CSDL SQL đều xây trực tiếp trên các cấu trúc dữ liệu và thuật toán của chương này.

### Phân hóa định hướng CS và ICT
- **Đây là chương chuyên biệt của định hướng Khoa học máy tính (CS).** Thí sinh đăng ký thi Tốt nghiệp THPT theo nhánh CS bắt buộc phải làm chủ chương này để ăn trọn 2 câu Phần II riêng nhánh CS (2,0 điểm).
- **Đối chiếu với nhánh ICT.** Học sinh nhánh ICT không học sâu phần này ở lớp 11 (thay vào đó học `04-ict-thuc-hanh-he-quan-tri-csdl`), nhưng vẫn cần nắm tư duy cơ bản về mảng, tìm kiếm và sắp xếp ở mức nhận biết/thông hiểu nếu muốn mở rộng kỹ năng lập trình.
- **Song ngữ Python và C++ cho HSG.** Theo chuẩn GDPT 2018, SGK dùng Python để dạy bản chất thuật toán nhanh gọn. Tuy nhiên học sinh ôn HSG Tin học (cấp tỉnh, quốc gia VOI) cần ánh xạ song song sang C++ (STL `vector`, `stack`, `queue`, `sort`, `lower_bound`, `unordered_map`) để vượt qua giới hạn thời gian 1 giây với $n \le 2 \times 10^5$.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Cấu trúc cực kỳ rõ ràng: Mảng 1 chiều và 2 chiều (ma trận), Tìm kiếm tuần tự và Tìm kiếm nhị phân, 3 thuật toán Sắp xếp cơ bản (Chèn Insertion, Chọn Selection, Nổi bọt Bubble), Đánh giá độ phức tạp thời gian (khái niệm $O(1)$, $O(\log n)$, $O(n)$, $O(n^2)$), Làm mịn dần, Chia để trị (QuickSort / MergeSort), Kiểm thử và gỡ lỗi nâng cao.
- **Chân trời sáng tạo (CTST).** Đưa sâu cấu trúc dữ liệu trừu tượng gồm Ngăn xếp (Stack), Hàng đợi (Queue), danh sách liên kết ý niệm, kết hợp đệ quy, quay lui cơ bản và Quy hoạch động mở đầu (Fibonacci có nhớ, dãy con tăng hoặc bài toán đổi tiền/cái túi đơn giản).
- **Cánh diều (CD).** Chú trọng kỹ thuật thiết kế thuật toán theo tư duy Top-down (thiết kế từ trên xuống), đệ quy, chia để trị, sắp xếp nhanh, tìm kiếm nhị phân và kỹ năng viết bộ sinh test để kiểm chứng tính đúng đắn của chương trình.

### Mục tiêu học sinh cần đạt
- Thao tác thành thạo mảng 1 chiều, mảng 2 chiều (duyệt hàng, cột, đường chéo chính, đường chéo phụ, chuyển vị) và cài đặt được Ngăn xếp (LIFO), Hàng đợi (FIFO).
- Truy vết chính xác từng vòng lặp (từng trạng thái mảng sau mỗi lượt) của Tìm kiếm nhị phân, Sắp xếp chọn (Selection Sort), Sắp xếp chèn (Insertion Sort), Sắp xếp nổi bọt (Bubble Sort), Sắp xếp trộn (Merge Sort) và Sắp xếp nhanh (Quick Sort).
- Ước lượng đúng độ phức tạp thời gian $O(\cdot)$ và không gian của một đoạn mã có vòng lặp đơn, vòng lặp lồng, chia đôi phạm vi hoặc đệ quy cơ bản.
- Vận dụng kỹ thuật thiết kế thuật toán (Chia để trị, Hai con trỏ, Mảng cộng dồn Prefix Sum, Quy hoạch động cơ bản) để giảm độ phức tạp từ $O(n^2)$ xuống $O(n \log n)$ hoặc $O(n)$.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Mảng 1 chiều, Mảng 2 chiều và Cấu trúc dữ liệu cơ bản
- **Dạng 1.1: Duyệt và biến đổi ma trận 2 chiều (TH).** Dấu hiệu nhận biết là yêu cầu tính tổng đường chéo chính ($i = j$), đường chéo phụ ($i + j = n - 1$), tìm phần tử yên ngựa hoặc xoay ma trận $90^\circ$.
- **Dạng 1.2: Ứng dụng Ngăn xếp (Stack) và Hàng đợi (Queue) (TH/VD).** Dấu hiệu nhận biết là bài toán kiểm tra dãy ngoặc đúng `([{}])`, đổi số thập phân sang nhị phân, tính biểu thức hậu tố (RPN) bằng Stack, hoặc mô phỏng hàng chờ xử lý tác vụ bằng Queue (`collections.deque` trong Python).
- **Dạng 1.3: Đếm tần suất và tra cứu nhanh bằng Từ điển / Bảng băm (`dict` / `set`) (VD).** Dấu hiệu nhận biết là bài toán cần kiểm tra tồn tại phần tử hoặc đếm số lần xuất hiện với giá trị lớn hoặc chuỗi ký tự trong thời gian trung bình $O(1)$.

### Dạng 2: Tìm kiếm tuần tự và Tìm kiếm nhị phân
- **Dạng 2.1: Truy vết Tìm kiếm nhị phân trên mảng đã sắp xếp (TH).** Dấu hiệu nhận biết là đề cho mảng tăng dần dài 8 đến 15 phần tử và hỏi chuỗi chỉ số `mid` hoặc số lần so sánh tối đa để tìm khóa `k`.
- **Dạng 2.2: Tìm biên trái/biên phải (`lower_bound` / `upper_bound`) và Tìm kiếm nhị phân trên tập đáp án (Binary Search on Answer) (VD/VDC).** Dấu hiệu nhận biết là mảng có nhiều phần tử trùng nhau cần tìm vị trí xuất hiện đầu tiên/cuối cùng, hoặc bài toán tối ưu dạng "tìm giá trị lớn nhất của cái nhỏ nhất / nhỏ nhất của cái lớn nhất" thỏa tính đơn điệu (như chặt gỗ, chia đoạn có tổng nhỏ nhất).

### Dạng 3: Các thuật toán Sắp xếp (Sorting) và Phân tích độ phức tạp
- **Dạng 3.1: Truy vết trạng thái mảng sau $k$ bước của Selection, Insertion, Bubble Sort (TH/VD).** Dấu hiệu nhận biết là câu hỏi Phần II cho mảng `[5, 2, 8, 1, 4]` và hỏi trạng thái mảng ngay sau vòng lặp `i = 2`, số phép so sánh và số phép hoán đổi.
- **Dạng 3.2: Chia để trị với Merge Sort, Quick Sort và tính ổn định (Stability) (VD).** Dấu hiệu nhận biết là câu hỏi phân tích hàm trộn hai mảng đã sắp xếp, chọn phần tử chốt (pivot) xấu nhất khiến Quick Sort suy biến thành $O(n^2)$, hoặc so sánh độ phức tạp bộ nhớ phụ ($O(n)$ của Merge Sort vs $O(\log n)$ của Quick Sort).
- **Dạng 3.3: Đánh giá độ phức tạp Big-O từ đoạn mã nguồn (TH/VD).** Dấu hiệu nhận biết là cho đoạn mã có vòng lặp biến nhảy `i *= 2` ($O(\log n)$), vòng lồng tam giác `for j in range(i + 1, n)` ($O(n^2)$), hoặc vòng lặp ngoài $n$ và trong $\log n$ ($O(n \log n)$).

### Dạng 4: Đệ quy, Hai con trỏ, Mảng cộng dồn và Quy hoạch động cơ bản
- **Dạng 4.1: Truy vết cây lời gọi đệ quy và phát hiện đệ quy vô hạn (TH/VD).** Dấu hiệu nhận biết là hàm tự gọi chính nó (`f(n)` gọi `f(n-1)` và `f(n-2)`, hoặc tính lũy thừa nhanh `pow(a, n)` trong $O(\log n)$).
- **Dạng 4.2: Mảng cộng dồn (Prefix Sum) và Hai con trỏ / Cửa sổ trượt (Sliding Window) (VD).** Dấu hiệu nhận biết là đề yêu cầu trả lời $Q$ truy vấn tính tổng đoạn $[L, R]$ hoặc tìm đoạn con liên tiếp ngắn nhất/dài nhất có tổng thỏa ngưỡng cho trước trên dãy số dương.
- **Dạng 4.3: Quy hoạch động 1 chiều và 2 chiều cơ bản (VD/VDC).** Dấu hiệu nhận biết là bài toán đếm số cách leo cầu thang, dãy con tăng dài nhất (LIS), bài toán đổi xu ít đồng nhất hoặc bài toán Cái túi 0/1 (Knapsack).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán kinh điển phân hóa rõ 3 đẳng cấp tư duy: **Cho mảng `a` gồm $n$ số nguyên ($n \le 2 \times 10^5$) và một số nguyên $S$. Hãy đếm hoặc tìm một cặp chỉ số $(i, j)$ với $i < j$ sao cho $a[i] + a[j] = S$.**

### Cách 1: Vét cạn hai vòng lặp lồng nhau ($O(n^2)$ thời gian, $O(1)$ bộ nhớ phụ)
- **Đoạn mã minh họa.**

```python
def tim_cap_v1(a, S):
    n = len(a)
    for i in range(n):
        for j in range(i + 1, n):
            if a[i] + a[j] == S:
                return (i, j)
    return None
```

- **Khi nào dùng.** Khi $n \le 2000$, hoặc dùng làm chương trình chuẩn chậm (brute-force oracle) để sinh kết quả đối chiếu kiểm thử (stress testing) cho thuật toán nhanh ở các test nhỏ.
- **Ưu điểm.** Ngắn gọn tuyệt đối, không làm thay đổi thứ tự mảng, không tốn thêm bộ nhớ, khó sai điều kiện biên.
- **Giới hạn dễ sai.** Với $n = 2 \times 10^5$, số phép kiểm tra lên tới $\approx 2 \times 10^{10}$ phép toán, vượt xa ngưỡng $\approx 10^7$ phép/giây của Python và $\approx 10^8$ phép/giây của C++ (gây lỗi quá thời gian TLE).

### Cách 2: Sắp xếp kết hợp Hai con trỏ ($O(n \log n)$ thời gian, $O(1)$ hoặc $O(n)$ bộ nhớ)
- **Đoạn mã minh họa.**

```python
def tim_cap_hai_con_tro(a, S):
    # Lưu cặp (giá trị, chỉ số gốc) để không mất chỉ số sau khi sắp xếp
    b = sorted((val, idx) for idx, val in enumerate(a))
    l, r = 0, len(b) - 1
    while l < r:
        tong = b[l][0] + b[r][0]
        if tong == S:
            return (b[l][1], b[r][1])
        if tong < S:
            l += 1
        else:
            r -= 1
    return None
```

- **Khi nào dùng.** Khi bài toán đòi hỏi tìm tổng gần $S$ nhất (Two Sum Closest), hoặc mở rộng sang bộ ba số có tổng bằng $S$ (3SUM), hoặc cần tránh va chạm bảng băm trong các bộ test chống hash (anti-hash test) ở thi HSG C++.
- **Ưu điểm.** Độ phức tạp ổn định $O(n \log n)$ trong mọi trường hợp xấu nhất; bất biến rất đẹp là tại mọi thời điểm nếu tồn tại nghiệm trong đoạn $[l, r]$ thì loại bỏ biên $l$ (khi tổng nhỏ hơn $S$) hoặc biên $r$ (khi tổng lớn hơn $S$) không bao giờ đánh mất nghiệm.
- **Giới hạn dễ sai.** Quên giữ chỉ số gốc trước khi sắp xếp (khi đề hỏi vị trí ban đầu), hoặc xử lý sai số cặp khi có nhiều phần tử trùng giá trị (phải đếm số phần tử giống nhau ở hai đầu thay vì chỉ `l += 1`).

### Cách 3: Bảng băm / Từ điển một lượt duyệt ($O(n)$ trung bình, $O(n)$ bộ nhớ phụ)
- **Đoạn mã minh họa.**

```python
def tim_cap_hash(a, S):
    da_gap = {}
    for j, x in enumerate(a):
        can_tim = S - x
        if can_tim in da_gap:
            return (da_gap[can_tim], j)
        da_gap[x] = j
    return None
```

- **Khi nào dùng.** Khi chỉ cần kiểm tra bằng chính xác $S$ với tốc độ tối ưu $O(n)$ trên Python và dữ liệu không bị cài bẫy va chạm băm.
- **Ưu điểm.** Chỉ duyệt mảng đúng một lần, chạy nhanh nhất trên thực tế với $n = 2 \times 10^5$ ngay cả trên Python.
- **Giới hạn dễ sai.** Chèn `da_gap[x] = j` **trước** khi kiểm tra `S - x in da_gap` sẽ làm một phần tử tự ghép với chính nó khi $S = 2x$ (vi phạm $i < j$).

## 4. Các bẫy đề thi kinh điển

1. **Bẫy vòng lặp vô hạn trong Tìm kiếm nhị phân do cập nhật `l = mid` hoặc `r = mid`.** Khi viết `mid = (l + r) // 2` (làm tròn xuống), nếu đoạn còn 2 phần tử `l = 4, r = 5` thì `mid = 4`. Cập nhật `l = mid` sẽ giữ nguyên `l = 4, r = 5` mãi mãi! Nếu giữ `l = mid`, bắt buộc phải tính `mid = (l + r + 1) // 2` (làm tròn lên) hoặc chuẩn nhất là dùng mẫu `l = mid + 1`, `r = mid - 1` kèm biến `ans` lưu nghiệm tốt nhất.
2. **Bẫy áp dụng Tìm kiếm nhị phân trên mảng CHƯA sắp xếp.** Đây là ý nhiễu kinh điển trong Phần II Đúng/Sai đề thi THPT nhánh CS: mã nguồn cài tìm kiếm nhị phân hoàn toàn đúng cú pháp, nhưng mảng đầu vào chưa tăng dần (hoặc giảm dần ngược chiều so sánh) khiến thuật toán trả kết quả sai.
3. **Bẫy tạo mảng 2 chiều trong Python bằng toán tử nhân `a = [[0] * m] * n`.** Lệnh này tạo ra `n` tham chiếu trỏ chung vào **cùng một hàng danh sách**. Gán `a[0][1] = 5` sẽ làm toàn bộ cột 1 của mọi hàng biến thành `5`! Cách đúng duy nhất là dùng list comprehension `a = [[0] * m for _ in range(n)]`.
4. **Bẫy tràn số khi tính `mid = (l + r) // 2` trong C++ và giới hạn đệ quy trong Python.** Trong C++, nếu `l` và `r` gần $2 \times 10^9$ thì `l + r` tràn kiểu `int` 32-bit (phải viết `l + (r - l) / 2`). Trong Python, giới hạn độ sâu đệ quy mặc định chỉ là `1000` (`RecursionError`); hàm đệ quy với $n = 5000$ sẽ sập nếu không khử đệ quy sang vòng lặp hoặc gọi `sys.setrecursionlimit(...)`.
5. **Bẫy nhầm độ phức tạp `list.pop(0)` và `x in list` trong Python.** `list.pop()` ở cuối mảng là $O(1)$, nhưng `list.pop(0)` ở đầu mảng là $O(n)$ vì phải dồn toàn bộ phần tử còn lại sang trái! Dùng `list.pop(0)` để làm Hàng đợi (Queue) sẽ biến thuật toán $O(n)$ thành $O(n^2)$; bắt buộc phải dùng `collections.deque` với `popleft()` đạt $O(1)$.
6. **Bẫy nhầm giữa Insertion Sort và Selection Sort khi truy vết từng bước.** Selection Sort luôn chọn phần tử nhỏ nhất ở đoạn chưa sắp đưa về đầu (tối đa 1 phép hoán đổi mỗi bước ngoài, nhưng luôn duyệt hết đoạn sau ngay cả khi mảng đã tăng dần nên tốt nhất vẫn là $O(n^2)$). Insertion Sort chèn phần tử hiện tại vào đoạn đã sắp bên trái (nếu mảng đã gần sắp xếp, vòng `while` dừng ngay nên tốt nhất đạt $O(n)$).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Khung "Tư duy trước, Mã nguồn sau" (Intuition -> Invariant -> Code -> Complexity).** Mọi thuật toán phải nêu rõ 1 câu **Bất biến vòng lặp** (ví dụ: sau bước `i` của Selection Sort, `i + 1` phần tử đầu mảng đã đứng đúng vị trí cuối cùng) rồi mới đưa mã nguồn.
2. **Bảng so sánh độ phức tạp gắn ngưỡng $n$ thực tế.** Đừng chỉ ghi công thức $O(n^2)$ hay $O(n \log n)$ trừu tượng. Luôn kèm cột "Ngưỡng $n$ chạy an toàn dưới 1 giây" (C++ vs Python): $O(n^2)$ chỉ chạy tốt với $n \le 3000$ (Python) / $10^4$ (C++); $O(n \log n)$ chạy mượt tới $n \approx 2 \times 10^5$.
3. **Bảng đối chiếu 3 thuật toán sắp xếp cơ bản + 2 thuật toán chia để trị.** So sánh trên 5 tiêu chí cố định: Độ phức tạp tốt nhất, trung bình, xấu nhất, Bộ nhớ phụ và Tính ổn định (Stable).
4. **Hộp song ngữ Python / C++ có thể chuyển đổi (Tabs).** Giữ Python làm mã chuẩn học trên lớp và thi THPT, kèm tab C++ chuẩn STL cho học sinh đội tuyển HSG muốn so sánh tốc độ và kiểu dữ liệu.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **`cs-graph` (`stem-blocks.ts`).** Hiện chỉ hỗ trợ vẽ đồ thị tĩnh có tọa độ $(x, y)$ cố định, không hỗ trợ tự động dàn cây (như cây lời gọi đệ quy Fibonacci hay cây chia để trị Merge Sort), không có màu trạng thái đỉnh/cạnh và không chạy được từng bước.
- **`math-2d` (`stem-blocks.ts`).** Có thể vẽ tạm các đường cong tăng trưởng độ phức tạp $y = x$, $y = x \log_2(x)$, $y = x^2$ trên trục dương để học sinh nhìn thấy khoảng cách bùng nổ khi $x$ tăng.
- **GFM Table và Custom LaTeX (`StemMarkdownRenderer`).** Đủ tốt cho bảng Big-O và các công thức truy hồi $T(n) = 2T(n/2) + O(n)$ hay $dp[i] = \max(dp[i-1], dp[i-2] + a[i])$.

### Các khối cần xây mới hoặc nâng cấp
- **`algo-visualizer` (Trực quan hóa Mảng, Con trỏ, Stack/Queue, Bảng DP 2D theo từng khung hình) [Ưu tiên P0, Xây mới].** Đây là khối quan trọng bậc nhất cho nhánh CS. Hỗ trợ thanh tua bước (Prev/Next/Play), tô màu phần tử đang so sánh, phần tử đã chốt vị trí, nhãn con trỏ (`l`, `r`, `mid`, `i`, `j`) và mũi tên phụ thuộc giữa các ô trong bảng Quy hoạch động.

```algo-visualizer
{
  "kind": "array-pointers",
  "title": "Tìm kiếm nhị phân k = 23",
  "array": [3, 7, 11, 15, 19, 23, 29, 34],
  "frames": [
    { "pointers": { "l": 0, "r": 7, "mid": 3 }, "highlight": [3], "note": "a[3] = 15 < 23, dịch l = mid + 1 = 4" },
    { "pointers": { "l": 4, "r": 7, "mid": 5 }, "highlight": [5], "found": [5], "note": "a[5] = 23 == k, tìm thấy tại chỉ số 5" }
  ]
}
```

- **Nâng cấp `cs-graph` lên v2 (hỗ trợ `layout: "tree" | "dag"`, `nodeState`, `steps`) [Ưu tiên P1, Nâng cấp].** Để vẽ cây lời gọi đệ quy (tô đỏ các nhánh bị tính lặp lại trong Fibonacci ngây thơ) và cây chia/trộn của Merge Sort mà tác giả bài học không phải tính tay tọa độ `(x, y)` cho từng nút.

```cs-graph
{
  "directed": true,
  "layout": "tree",
  "nodes": [
    { "id": "f4", "label": "F(4)", "state": "active" },
    { "id": "f3", "label": "F(3)", "state": "default" },
    { "id": "f2a", "label": "F(2)", "state": "duplicate" },
    { "id": "f2b", "label": "F(2)", "state": "duplicate" },
    { "id": "f1", "label": "F(1)", "state": "base" }
  ],
  "edges": [
    { "from": "f4", "to": "f3" },
    { "from": "f4", "to": "f2a" },
    { "from": "f3", "to": "f2b" },
    { "from": "f3", "to": "f1" }
  ]
}
```

- **`::method-compare` (Tab so sánh đa phương pháp + bảng Complexity + `py-sandbox` tích hợp) [Ưu tiên P0, Xây mới].** Cho phép đặt 3 lời giải ($O(n^2)$, $O(n \log n)$, $O(n)$) trong cùng một khung gọn gàng có thẻ độ phức tạp thời gian/không gian và nút bấm chạy đo số phép toán thực tế trên dữ liệu mẫu.
- **`code-trace` & `py-sandbox` [Ưu tiên P0, Xây mới].** Kế thừa từ lớp 10, bổ sung thêm chỉ báo đếm số bước thực thi (operation counter) để học sinh thấy tận mắt sự chênh lệch số vòng lặp khi $n$ tăng từ 10 lên 1000.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Dạng truy vết thuật toán trên giấy (Algorithm Dry-Run, 30%).** Xác định trạng thái mảng sau $k$ bước sắp xếp, chuỗi `mid` của tìm kiếm nhị phân, trạng thái Stack sau chuỗi lệnh `push`/`pop`, giá trị trả về của hàm đệ quy.
- **Dạng Phần II Đúng/Sai chuẩn đề THPT nhánh CS (30%).** Cho một hàm Python 15 đến 25 dòng (sắp xếp, tìm kiếm, đếm đoạn con hoặc xử lý ma trận), yêu cầu đánh giá 4 mệnh đề về kết quả chạy, độ phức tạp Big-O, điều kiện đúng của dữ liệu đầu vào và đề xuất tối ưu/sửa lỗi.
- **Dạng so sánh và chọn cấu trúc dữ liệu/thuật toán theo giới hạn $n$ (15%).** Cho bài toán kèm giới hạn $n = 10^5$ và thời gian 1 giây, yêu cầu chọn giải pháp không bị TLE.
- **Dạng lập trình trực tiếp chấm test có giới hạn thời gian và bộ nhớ (25%).** Chia bộ test thành Subtask 1 ($n \le 10^3$ để cách vét cạn qua được 40% điểm) và Subtask 2 ($n \le 2 \times 10^5$ ép học sinh dùng hai con trỏ, tìm kiếm nhị phân, bảng băm hoặc DP).

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (nhánh CS).** Trọng tâm tuyệt đối của **2 câu Phần II riêng nhánh CS (2,0 điểm)**, nơi thí sinh phải đọc mã nguồn thuật toán, truy vết đầu ra, đánh giá độ phức tạp và phát hiện lỗi biên/cải tiến hiệu năng.
- **Kỳ thi HSG Tin học (cấp tỉnh, quốc gia VOI).** Là xương sống của toàn bộ đề thi (chiếm trên 70% khối lượng kiến thức cơ bản trước khi nâng lên đồ thị nâng cao và cây phân đoạn Segment Tree).
- **Kỳ thi ĐGNL (TSA Đại học Bách khoa Hà Nội).** Nhiều câu hỏi tư duy giải quyết vấn đề sử dụng mã giả đệ quy, sắp xếp và đếm số phép so sánh.

## 8. Những điểm có thể đang bỏ sót

1. **Chấm bài không phân tách Subtask khiến học sinh mất động lực.** Trong hệ thống luyện tập trực tuyến, nếu bài tập chỉ trả về "Đúng hết" hoặc "Quá thời gian (TLE)", học sinh lớp 11 viết đúng logic $O(n^2)$ sẽ tưởng mình làm sai hoàn toàn. Cần cấu trúc bài luyện giống chuẩn thi HSG (Subtask 1 nhỏ để xác nhận đúng logic, Subtask 2 lớn để kiểm tra độ phức tạp).
2. **Đo thời gian chạy thô trên trình duyệt (Pyodide) không ổn định giữa máy mạnh và máy yếu.** Thay vì chỉ đo mili-giây phụ thuộc CPU thiết bị học sinh, hệ thống nên bổ sung **bộ đếm số phép so sánh/số lần lặp** độc lập với phần cứng để học sinh so sánh khách quan $O(n^2)$ với $O(n \log n)$.
3. **Thiếu cầu nối từ Quy hoạch động trên bảng giấy sang tối ưu bộ nhớ 1 chiều.** Học sinh rất dễ bị ngợp khi xem ngay công thức `dp[i][w]` của bài Cái túi. Phải dạy theo 3 nấc: Đệ quy thuần -> Đệ quy có nhớ (Memoization, tô màu trên cây đệ quy) -> Bảng DP lặp (Tabulation) trên `algo-visualizer`.
4. **Bỏ quên sự khác biệt hiệu năng ẩn của Python khi học sinh thi HSG.** Học sinh chuyển từ Python sang bài toán lớn thường vướng tốc độ `input()` (chậm hơn `sys.stdin.readline()`), nối chuỗi bằng `s += ch` trong vòng lặp (tốn $O(n^2)$ thay vì `"".join(parts)` tốn $O(n)$) và `list.pop(0)` tốn $O(n)$. Cần có một bảng tra cứu nhanh "Bẫy độ phức tạp ẩn của hàm dựng sẵn Python".
5. **Trải nghiệm bảng DP 2D và ma trận trên màn hình di động.** Bảng quy hoạch động 10x10 cần hỗ trợ phóng to, khóa dòng tiêu đề/cột tiêu đề và chạm vào ô `dp[i][j]` để tô sáng chính xác 2 đến 3 ô nguồn tạo ra giá trị của nó.
