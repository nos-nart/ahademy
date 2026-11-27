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

## 1. Bắt đầu nhẹ nhàng: Vì sao thuật toán thông minh dễ hiểu hơn em nghĩ?

Ở lớp 10, em đã biết gõ những đoạn mã Python chạy ra kết quả đúng với vài con số nhỏ. Sang lớp 11 nhánh Khoa học máy tính, khi thấy những cụm từ như "độ phức tạp $O(n \log n)$", "ngăn xếp", "tìm kiếm nhị phân" hay "quy hoạch động", rất nhiều bạn sẽ có cảm giác hơi choáng ngợp. Thực ra, em không cần phải học thuộc lòng hàng chục đoạn mã dài ngoằng đâu. Toàn bộ chương này chỉ xoay quanh một câu hỏi rất gần gũi: **Làm sao sắp xếp đồ đạc thật gọn để lúc cần là lấy được ngay, và làm sao cắt bớt những công đoạn tính đi tính lại thừa thãi?**

Hãy thử hình dung qua hai tình huống quen thuộc mỗi ngày:

- **Tìm kiếm nhị phân giống như lật từ điển hay tìm tên trong danh bạ.** Nếu em tìm một từ bắt đầu bằng chữ "M" trong cuốn từ điển dày 1000 trang, chẳng ai lại lật từng trang 1, trang 2, trang 3 cho đến trang 500 cả. Em sẽ mở ngay khoảng giữa cuốn sách: nếu thấy đang ở chữ "P", em gạt phăng toàn bộ nửa sau vì chắc chắn chữ "M" nằm ở nửa trước. Chỉ sau vài lần chia đôi như vậy, em đã thu hẹp phạm vi từ 1000 trang xuống còn 1 trang duy nhất.
- **Cấu trúc dữ liệu giống như cách xếp đồ và ghi giấy nháp.** Nút hoàn tác `Ctrl+Z` khi soạn văn bản luôn lấy lại thao tác vừa làm gần nhất (như chồng đĩa, đặt lên sau thì lấy ra trước: Ngăn xếp Stack). Hàng người chờ in tài liệu thì ai gửi lệnh trước được in trước (Hàng đợi Queue). Còn Quy hoạch động đơn giản là thói quen ghi kết quả trung gian ra giấy nháp để lần sau cần thì đọc lại, không phải ngồi đếm lại từ đầu.

Khi đi qua 4 dạng bài bên dưới, em sẽ thấy mình tự nhiên đọc được "nhịp chạy" của từng dòng mã, tự tay truy vết được trạng thái mảng sau mỗi vòng lặp và biết cách biến một lời giải chậm chạp thành lời giải chạy mượt trong chớp mắt.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều trang bị tư duy thuật toán cốt lõi cho thí sinh thi nhánh Khoa học máy tính (CS), chỉ khác nhẹ ở độ sâu từng phần:

- **Kết nối tri thức với cuộc sống (KNTT):** Trình bày cực kỳ mạch lạc từ mảng 1 chiều, mảng 2 chiều (ma trận), tìm kiếm tuần tự và tìm kiếm nhị phân, 3 thuật toán sắp xếp cơ bản (Chèn Insertion, Chọn Selection, Nổi bọt Bubble), đánh giá độ phức tạp thời gian $O(1), O(\log n), O(n), O(n^2)$, làm mịn dần, chia để trị (QuickSort / MergeSort) và kiểm thử nâng cao.
- **Chân trời sáng tạo (CTST):** Đi sâu thêm về cấu trúc dữ liệu trừu tượng gồm Ngăn xếp (Stack), Hàng đợi (Queue), ý niệm danh sách liên kết, kết hợp đệ quy, quay lui cơ bản và Quy hoạch động mở đầu (Fibonacci có nhớ, bài toán đổi tiền hoặc cái túi đơn giản).
- **Cánh diều (CD):** Chú trọng kỹ thuật thiết kế thuật toán từ trên xuống (Top-down), đệ quy, chia để trị, sắp xếp nhanh, tìm kiếm nhị phân và kỹ năng viết bộ sinh test kiểm chứng tính đúng đắn.
- **Lưu ý phân hóa CS và ICT:** Đây là chương chuyên biệt của nhánh CS (chiếm 2 câu Phần II riêng nhánh CS = 2,0 điểm trong đề THPT). Với học sinh ôn thi HSG Tin học, SGK dùng Python để hiểu bản chất, còn khi thi HSG nên đối chiếu song song sang C++ STL (`vector`, `stack`, `queue`, `sort`, `lower_bound`, `unordered_map`).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ dạng bài bên dưới, em hãy đọc phần **Hiểu gốc vấn đề** trước để nắm "bất biến" (điều luôn đúng sau mỗi bước chạy), rồi làm lần lượt từ Ví dụ 1 lên Ví dụ 3. Đừng vội xem đáp án ngay, hãy thử nháp vài bước chạy của mảng trên giấy để cảm nhận trực tiếp thuật toán đang làm gì.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Mảng 2 chiều, Stack, Queue và Bảng băm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao lại cần nhiều kiểu lưu trữ khác nhau trong khi danh sách `list` của Python cái gì cũng chứa được? Vì mỗi thao tác thường dùng sẽ có một kiểu tổ chức dữ liệu phù hợp nhất để không phải dời chỗ dữ liệu thừa:

1. **Mảng 2 chiều (ma trận):** Là bảng gồm các hàng $i$ và cột $j$. Trên ma trận vuông cỡ $n \times n$, mọi ô nằm trên đường chéo chính đều có chỉ số hàng bằng chỉ số cột ($i = j$), còn mọi ô nằm trên đường chéo phụ đều có tổng hai chỉ số không đổi ($i + j = n - 1$). Khi khai báo bảng 2 chiều trong Python, mỗi hàng phải là một danh sách độc lập thực sự (`[[0] * m for _ in range(n)]`).
2. **Ngăn xếp (Stack - LIFO) và Hàng đợi (Queue - FIFO):** Nếu chỉ thêm và rút ở một đầu cuối (`append` và `pop` ở cuối `list`), máy tính không cần dịch chuyển phần tử nào nên chỉ mất $O(1)$. Ngược lại, nếu rút ở đầu `list` bằng `pop(0)`, toàn bộ phần tử phía sau phải nhích sang trái một ô mất $O(n)$, nên để làm Hàng đợi nhanh ta dùng `collections.deque` với `popleft()`.
3. **Từ điển và Tập hợp (`dict` / `set`):** Hoạt động như bảng băm cho phép hỏi "phần tử $x$ có xuất hiện chưa" hoặc "xuất hiện mấy lần" gần như ngay lập tức ($O(1)$ trung bình) thay vì phải dò lại cả danh sách ($O(n)$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho ma trận vuông `a` kích thước $3 \times 3$:
```python
a = [
    [2, 5, 1],
    [4, 7, 3],
    [8, 6, 9]
]
```
Hãy tính tổng các phần tử trên đường chéo chính và tổng các phần tử trên đường chéo phụ của ma trận `a`.

**Cùng nghĩ trước khi làm.** Chỉ số hàng và cột trong Python đánh số từ $0$ đến $2$. Những cặp `(i, j)` nào rơi vào hai đường chéo?

:::step-walkthrough
::step{number="1" title="Xác định các phần tử trên đường chéo chính"}
Đường chéo chính gồm các phần tử thỏa $i = j$: `a[0][0] = 2`, `a[1][1] = 7`, `a[2][2] = 9`.
Tổng đường chéo chính là $2 + 7 + 9 = 18$.
::
::step{number="2" title="Xác định các phần tử trên đường chéo phụ"}
Với $n = 3$, đường chéo phụ gồm các phần tử thỏa $i + j = 3 - 1 = 2$:
`a[0][2] = 1`, `a[1][1] = 7`, `a[2][0] = 8`.
Tổng đường chéo phụ là $1 + 7 + 8 = 16$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một ngăn xếp `st` ban đầu rỗng. Thực hiện lần lượt chuỗi thao tác sau:
`push(4)`, `push(9)`, `pop()`, `push(2)`, `push(7)`, `pop()`, `push(5)`.
Hỏi sau chuỗi thao tác trên, trong ngăn xếp còn lại những phần tử nào từ đáy lên đỉnh, và giá trị ở đỉnh ngăn xếp là bao nhiêu?

:::step-walkthrough
::step{number="1" title="Theo dõi từng lệnh push và pop theo nguyên tắc vào sau ra trước"}
- `push(4)` -> `[4]`
- `push(9)` -> `[4, 9]`
- `pop()` lấy phần tử ở đỉnh (`9`) ra -> `[4]`
- `push(2)` -> `[4, 2]`
- `push(7)` -> `[4, 2, 7]`
- `pop()` lấy `7` ra -> `[4, 2]`
- `push(5)` -> `[4, 2, 5]`
::
::step{number="2" title="Chốt trạng thái cuối cùng"}
Từ đáy lên đỉnh, ngăn xếp chứa `[4, 2, 5]`. Phần tử nằm ở đỉnh ngăn xếp hiện tại là `5`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thay cấu trúc bằng Hàng đợi (Queue) thì kết quả là gì?"}
Với cùng chuỗi lệnh trên nhưng dùng Hàng đợi (vào sau, ra ở đầu kia - FIFO):
`[4]` -> `[4, 9]` -> bỏ `4` còn `[9]` -> `[9, 2]` -> `[9, 2, 7]` -> bỏ `9` còn `[2, 7]` -> `[2, 7, 5]`. Phần tử đứng đầu hàng đợi là `2`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho chuỗi ngoặc `s = "([{}])()"`. Hãy kiểm tra chuỗi `s` có phải dãy ngoặc hợp lệ hay không, và phân tích cách tổ chức thuật toán kiểm tra dãy ngoặc đúng cho chuỗi độ dài $n \le 10^5$.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng Ngăn xếp (Stack) khớp cặp gần nhất"}
Mỗi dấu ngoặc đóng luôn phải khớp với dấu ngoặc mở **chưa được đóng gần nhất** đứng ngay trước nó, đúng hệt cơ chế vào sau ra trước của Ngăn xếp:
- Gặp `(`, `[`, `{`: đẩy vào `st`.
- Gặp `)`, `]`, `}`: nếu `st` rỗng hoặc đỉnh `st` không phải ngoặc mở tương ứng thì trả về `False`; ngược lại lấy đỉnh `st` ra.
- Sau khi duyệt hết chuỗi, chuỗi hợp lệ khi và chỉ khi `st` rỗng.

Truy vết với `"([{}])()"`:
`(` -> `([` -> `([{` -> gặp `}` khớp `{` còn `([` -> gặp `]` khớp `[` còn `(` -> gặp `)` khớp `(` còn `[]` -> `(` -> gặp `)` khớp `(` còn `[]`. Kết quả: `True` với độ phức tạp $O(n)$.
::
::method-tab{title="Góc nhìn 2: Sai lầm thường gặp nếu chỉ dùng biến đếm"}
Nhiều bạn nghĩ chỉ cần 3 biến đếm `dem_tron`, `dem_vuong`, `dem_nhon` tăng khi gặp mở và giảm khi gặp đóng. Với chuỗi `s = "([)]"`, số lượng từng loại ngoặc đều cân bằng (`dem = 0`), nhưng thứ tự lồng nhau bị đan chéo nên vẫn **không hợp lệ**!
Vì vậy biến đếm chỉ dùng được khi chuỗi chỉ có **1 loại ngoặc** duy nhất `(` và `)`, còn từ 2 loại ngoặc trở lên bắt buộc phải dùng Ngăn xếp để lưu thứ tự mở gần nhất.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tìm kiếm tuần tự và Tìm kiếm nhị phân" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tìm kiếm tuần tự kiểm tra từng phần tử từ đầu đến cuối, nên luôn chạy đúng với mọi mảng (kể cả mảng lộn xộn) nhưng tốn tới $n$ bước trong trường hợp xấu nhất.

Tìm kiếm nhị phân chỉ hoạt động khi dãy dữ liệu có **tính đơn điệu** (đã sắp xếp tăng dần hoặc giảm dần). Lý do rất tự nhiên: khi em đứng ở vị trí giữa `mid` và thấy `a[mid] < k` trên mảng tăng dần, toàn bộ nửa bên trái từ `l` đến `mid` đều nhỏ hơn hoặc bằng `a[mid] < k`, nên em chắc chắn 100% không đánh mất nghiệm khi dịch `l = mid + 1`. Mỗi bước loại bỏ ít nhất một nửa số phần tử, nên với mảng $n$ phần tử, số lần kiểm tra tối đa chỉ cỡ $\lfloor \log_2 n \rfloor + 1$.

Không chỉ tìm một số trong mảng có sẵn, tư duy chia đôi còn áp dụng được lên **tập đáp án** (Binary Search on Answer): hễ đáp án lớn hơn thì luôn thỏa (hoặc luôn hỏng) một cách đơn điệu, ta có thể đoán thử giá trị ở giữa rồi thu hẹp dần khoảng đáp án.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho mảng đã sắp xếp tăng dần `a = [3, 7, 11, 15, 19, 23, 29, 34]`. Dùng tìm kiếm nhị phân chuẩn với `mid = (l + r) // 2` để tìm giá trị `k = 23`. Hãy liệt kê dãy các chỉ số `mid` được kiểm tra và kết luận tìm thấy ở bước thứ mấy.

**Cùng nghĩ trước khi làm.** Ban đầu `l = 0`, `r = 7`. Tại mỗi bước so sánh `a[mid]` với `23` để quyết định cập nhật `l = mid + 1` hay `r = mid - 1`.

:::step-walkthrough
::step{number="1" title="Bước 1 với l = 0, r = 7"}
Tính `mid = (0 + 7) // 2 = 3`.
Giá trị `a[3] = 15 < 23`, nên ta loại bỏ nửa trái bằng cách đặt `l = 3 + 1 = 4`.
::
::step{number="2" title="Bước 2 với l = 4, r = 7"}
Tính `mid = (4 + 7) // 2 = 5`.
Giá trị `a[5] = 23 == 23`. Dừng thuật toán! Vậy dãy chỉ số `mid` đã kiểm tra là `3, 5`, tìm thấy ở bước thứ 2 tại chỉ số `5`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho mảng đã sắp xếp tăng dần có phần tử trùng lặp `a = [2, 4, 4, 4, 6, 8, 10]`. Nếu dùng hàm tìm kiếm nhị phân chuẩn dừng ngay khi `a[mid] == 4`, ta trả về chỉ số `3`. Hãy viết cách chỉnh thuật toán tìm kiếm nhị phân để luôn tìm được **chỉ số xuất hiện đầu tiên** của `4` (tức `lower_bound`, kết quả phải là `1`).

:::step-walkthrough
::step{number="1" title="Không dừng vội khi gặp giá trị bằng k"}
Khi `a[mid] == 4`, vị trí `mid` là một đáp án hợp lệ, nhưng bên trái `mid` vẫn có thể còn số `4` khác đứng sớm hơn. Vì vậy ta lưu tạm `ans = mid` rồi tiếp tục ép tìm sang bên trái bằng lệnh `r = mid - 1`.
::
::step{number="2" title="Truy vết trên mảng mẫu"}
- `l = 0, r = 6 -> mid = 3`, `a[3] = 4` -> lưu `ans = 3`, đặt `r = 2`.
- `l = 0, r = 2 -> mid = 1`, `a[1] = 4` -> lưu `ans = 1`, đặt `r = 0`.
- `l = 0, r = 0 -> mid = 0`, `a[0] = 2 < 4` -> đặt `l = 1`.
- Lúc này `l > r`, vòng lặp dừng và trả về `ans = 1`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Số lần so sánh tối đa để tìm kiếm nhị phân trong mảng 1000 phần tử là bao nhiêu?"}
Vì $2^9 = 512 < 1000 < 1024 = 2^{10}$, mỗi lần chia đôi phạm vi từ 1000 xuống còn khoảng 500, 250, 125, ..., 1 chỉ mất tối đa $\lfloor \log_2 1000 \rfloor + 1 = 10$ lần kiểm tra, nhanh hơn gấp 100 lần so với tìm kiếm tuần tự.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT nhánh CS).** Xét hàm Python tìm kiếm sau trên danh sách `a` gồm $n$ số nguyên:
```python
def tim_kiem(a, k):
    l, r = 0, len(a) - 1
    while l <= r:
        mid = (l + r) // 2
        if a[mid] == k:
            return mid
        elif a[mid] < k:
            l = mid + 1
        else:
            r = mid - 1
    return -1
```
Xét tính đúng sai của các phát biểu sau:
- a) Với `a = [10, 4, 8, 12, 15]` và `k = 4`, hàm luôn trả về chỉ số `1`.
- b) Nếu `a` là dãy tăng dần gồm $n$ phần tử, độ phức tạp thời gian trong trường hợp xấu nhất của hàm là $O(\log n)$.
- c) Nếu thay `l = mid + 1` bằng `l = mid`, hàm có thể rơi vào vòng lặp vô hạn khi `l = 4, r = 5` và `a[mid] < k`.
- d) Nếu `a` được sắp xếp **giảm dần** và giữ nguyên phần thân hàm như trên thì hàm vẫn tìm đúng mọi phần tử có trong `a`.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra điều kiện bất biến và biên vòng lặp"}
- **Ý a) Sai:** Mảng `[10, 4, 8, 12, 15]` **chưa được sắp xếp**. Ở bước đầu `mid = 2` (`a[2] = 8 > 4`), thuật toán sẽ dịch `r = 1`, rồi `mid = 0` (`a[0] = 10 > 4`), dịch `r = -1` và trả về `-1` (bỏ sót số `4` ở vị trí `1`).
- **Ý b) Đúng:** Trên mảng tăng dần, sau mỗi lần lặp độ dài đoạn `[l, r]` giảm ít nhất một nửa nên chạy tối đa $O(\log n)$ bước.
- **Ý c) Đúng:** Khi `l = 4, r = 5`, phép chia nguyên `mid = (4 + 5) // 2 = 4`. Nếu `a[4] < k` mà cập nhật `l = mid` thì `l` vẫn bằng `4` và `r` vẫn bằng `5`, vòng lặp `while l <= r` chạy vô tận!
- **Ý d) Sai:** Với mảng giảm dần, khi `a[mid] < k`, các phần tử lớn hơn `a[mid]` lại nằm ở bên **trái** chứ không phải bên phải. Muốn chạy đúng trên mảng giảm dần phải đảo điều kiện sang `r = mid - 1`.
::
::method-tab{title="Góc nhìn 2: Thử nhanh với bộ test cụ thể"}
- Thử ý d) với `a = [20, 15, 10, 5]` và `k = 20`:
  `l = 0, r = 3 -> mid = 1`, `a[1] = 15 < 20`. Hàm giữ nguyên nhánh `elif a[mid] < k: l = mid + 1 = 2`, nhảy sang đoạn `[10, 5]` và trả về `-1` dù `20` nằm ngay đầu mảng!
- Nhớ quy tắc vàng: mọi đoạn mã tìm kiếm nhị phân phải đi kèm một câu kiểm tra chiều sắp xếp của mảng đầu vào.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Các thuật toán sắp xếp và độ phức tạp Big-O" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Ba thuật toán sắp xếp cơ bản trong SGK thực ra mô phỏng đúng 3 cách con người xếp bài trên tay:

- **Sắp xếp chọn (Selection Sort):** Ở mỗi lượt $i$, quét toàn bộ phần còn lại để tìm đúng quân bài nhỏ nhất rồi đổi chỗ một phát về đầu đoạn chưa xếp. Vì luôn quét hết đoạn sau để chắc chắn đó là số nhỏ nhất, nên dù mảng đã xếp sẵn nó vẫn mất $O(n^2)$ phép so sánh.
- **Sắp xếp chèn (Insertion Sort):** Coi phần bên trái đã xếp ngay ngắn, nhặt quân bài tiếp theo và đẩy lùi các quân lớn hơn sang phải để chèn nó vào đúng khe hở. Nếu mảng đã gần xếp sẵn, vòng lùi dừng ngay sau 1 bước nên chạy nhanh tới $O(n)$!
- **Sắp xếp nổi bọt (Bubble Sort):** So sánh từng cặp đứng sát nhau, nếu cặp nào ngược thứ tự thì đổi chỗ ngay để phần tử lớn nhất từ từ "nổi" về cuối dãy.

Khi dữ liệu lớn lên tới $n = 10^5$, thuật toán $O(n^2)$ mất khoảng $10^{10}$ phép tính (treo hàng chục giây), trong khi thuật toán chia để trị như **Merge Sort** hoặc **Quick Sort** chỉ tốn $O(n \log n)$ (khoảng vài triệu phép tính, xong trong chưa tới 0,2 giây).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho mảng `a = [5, 2, 8, 1, 4]`. Thực hiện **Sắp xếp chọn (Selection Sort)** tăng dần. Hãy ghi trạng thái của mảng ngay sau bước ngoài `i = 0` và `i = 1`.

**Cùng nghĩ trước khi làm.** Ở lượt `i`, ta tìm phần tử nhỏ nhất trong đoạn từ `i` đến cuối mảng rồi hoán đổi nó với `a[i]`.

:::step-walkthrough
::step{number="1" title="Lượt i = 0"}
Trong đoạn `[5, 2, 8, 1, 4]`, phần tử nhỏ nhất là `1` (ở vị trí `3`).
Đổi chỗ `a[0]` và `a[3]`: mảng trở thành `[1, 2, 8, 5, 4]`. Số `1` đã đứng cố định ở đầu.
::
::step{number="2" title="Lượt i = 1"}
Trong đoạn chưa sắp từ vị trí `1` là `[2, 8, 5, 4]`, phần tử nhỏ nhất là chính `2` (ở vị trí `1`).
Không cần đổi chỗ (hoặc đổi với chính nó). Mảng sau lượt `i = 1` vẫn là `[1, 2, 8, 5, 4]`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xác định độ phức tạp thời gian theo ký hiệu Big-O của hai đoạn mã sau:
```python
# Đoạn A
s = 0
for i in range(n):
    for j in range(i + 1, n):
        s += a[i] + a[j]

# Đoạn B
k = 1
while k < n:
    s += k
    k *= 2
```

:::step-walkthrough
::step{number="1" title="Đếm số lần lặp của Đoạn A"}
Với $i = 0$, vòng trong chạy $n - 1$ lần; với $i = 1$, chạy $n - 2$ lần; ...; với $i = n - 2$, chạy $1$ lần.
Tổng số lần cộng là $(n - 1) + (n - 2) + \dots + 1 = \frac{n(n - 1)}{2} = \frac{1}{2}n^2 - \frac{1}{2}n$.
Khi $n$ rất lớn, giữ lại bậc cao nhất và bỏ hằng số nhân, độ phức tạp là $O(n^2)$.
::
::step{number="2" title="Đếm số lần lặp của Đoạn B"}
Giá trị `k` tăng theo cấp số nhân: $1, 2, 4, 8, \dots, 2^t$.
Vòng lặp dừng khi $2^t \ge n \Leftrightarrow t \approx \log_2 n$. Vậy độ phức tạp của Đoạn B là $O(\log n)$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: So sánh độ phức tạp và tính ổn định của Merge Sort và Quick Sort"}
- **Merge Sort:** Luôn chia đôi đều nên độ phức tạp luôn là $O(n \log n)$ ở mọi trường hợp (tốt, trung bình, xấu nhất), có tính ổn định (giữ nguyên thứ tự tương đối của các phần tử bằng nhau), nhưng cần thêm $O(n)$ bộ nhớ phụ để trộn.
- **Quick Sort:** Trung bình đạt $O(n \log n)$ và chỉ tốn khoảng $O(\log n)$ bộ nhớ ngăn xếp đệ quy, nhưng nếu chọn chốt (pivot) xui xẻo luôn là phần tử lớn nhất hoặc nhỏ nhất trên mảng đã sắp sẵn thì suy biến thành $O(n^2)$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho mảng `a` gồm $n \le 2 \times 10^5$ số nguyên và số nguyên $S$. Hãy tìm một cặp chỉ số $(i, j)$ với $i < j$ sao cho $a[i] + a[j] = S$ sao cho chương trình chạy dưới 1 giây trong kỳ thi.

:::method-compare
::method-tab{title="Góc nhìn 1: Sắp xếp kết hợp Hai con trỏ O(n log n)"}
Nếu giữ nguyên mảng lộn xộn và thử mọi cặp $(i, j)$, hai vòng lặp lồng nhau mất $O(n^2) \approx 2 \times 10^{10}$ phép toán, chắc chắn quá thời gian (TLE).
Thay vào đó, ta lưu cặp `(giá trị, chỉ số gốc)` rồi sắp xếp tăng dần theo giá trị (mất $O(n \log n)$). Đặt hai con trỏ `l = 0` và `r = len(b) - 1`:
```python
def tim_cap_hai_con_tro(a, S):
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
Vì tổng nhỏ hơn $S$ thì tăng `l` (không thể ghép `b[l]` với phần tử nào nhỏ hơn `b[r]` được nữa), còn tổng lớn hơn $S$ thì giảm `r`. Thuật toán ổn định $O(n \log n)$ ở mọi bộ test.
::
::method-tab{title="Góc nhìn 2: Dùng Từ điển / Bảng băm một lượt duyệt O(n)"}
Với mỗi phần tử `x` đang đứng tại chỉ số `j`, thay vì đi tìm bạn ghép trong tương lai, ta hỏi ngược lại: "Số `can_tim = S - x` đã từng xuất hiện trước vị trí `j` chưa?".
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
Lưu ý phải kiểm tra `can_tim in da_gap` **trước** khi ghi `da_gap[x] = j` để tránh trường hợp phần tử tự ghép với chính nó khi $S = 2x$. Độ phức tạp trung bình chỉ là $O(n)$ thời gian và $O(n)$ bộ nhớ.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Đệ quy, Mảng cộng dồn, Hai con trỏ và Quy hoạch động" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đệ quy giống như trò búp bê Nga: muốn giải bài toán cỡ $n$, ta tin rằng mình đã biết lời giải của bài toán cỡ nhỏ hơn ($n - 1$ hoặc $n / 2$), rồi cộng thêm một bước ghép nối, miễn sao phải có **điểm dừng (Base Case)** để không rơi vô tận.

Tuy nhiên, đệ quy ngây thơ đôi khi tự gọi lặp lại cùng một bài toán con hàng triệu lần (như tính `F(4)` lại phải tính `F(2)` nhiều lần). Nếu ta lưu lại các kết quả đã tính vào một bảng nhớ (Memoization hoặc Quy hoạch động lặp), mỗi bài toán con chỉ tính đúng một lần! Tương tự, **Mảng cộng dồn (Prefix Sum)** tính trước tổng từ đầu đến vị trí $i$ để bất kỳ truy vấn tổng đoạn $[L, R]$ nào cũng trả lời ngay trong một phép trừ $O(1)$ thay vì cộng lại từng phần tử.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho mảng `a = [3, 1, 4, 2, 5, 6]` (chỉ số từ $0$ đến $5$). Hãy lập mảng cộng dồn `pref` với `pref[0] = 0` và `pref[i + 1] = pref[i] + a[i]`, sau đó dùng `pref` để tính nhanh tổng đoạn từ chỉ số $L = 2$ đến $R = 4$ (tức `a[2] + a[3] + a[4]`).

**Cùng nghĩ trước khi làm.** Tổng từ $0$ đến $R$ trừ đi phần dư từ $0$ đến $L - 1$ sẽ ra đúng đoạn $[L, R]$.

:::step-walkthrough
::step{number="1" title="Xây dựng mảng cộng dồn pref"}
Bắt đầu với `pref = [0]`. Cộng dồn lần lượt:
- `pref[1] = 0 + 3 = 3`
- `pref[2] = 3 + 1 = 4`
- `pref[3] = 4 + 4 = 8`
- `pref[4] = 8 + 2 = 10`
- `pref[5] = 10 + 5 = 15`
- `pref[6] = 15 + 6 = 21`
Ta có `pref = [0, 3, 4, 8, 10, 15, 21]`.
::
::step{number="2" title="Trả lời truy vấn đoạn [2, 4] trong O(1)"}
Tổng `a[2..4] = pref[4 + 1] - pref[2] = pref[5] - pref[2] = 15 - 4 = 11`.
Kiểm tra lại bằng tay: $4 + 2 + 5 = 11$, khớp hoàn toàn!
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một chiếc cầu thang có $n = 6$ bậc. Mỗi bước em có thể bước lên $1$ bậc hoặc $2$ bậc. Có bao nhiêu cách khác nhau để bước từ chân cầu thang (bậc $0$) lên tới đúng bậc $6$?

:::step-walkthrough
::step{number="1" title="Tìm quy luật bước cuối cùng"}
Để chạm chân vào bậc thứ $i$, bước cuối cùng của em chỉ có thể xuất phát từ bậc $i - 1$ (bước 1 bậc) hoặc từ bậc $i - 2$ (bước 2 bậc). Vì hai khả năng này rời nhau hoàn toàn, số cách lên bậc $i$ là:
$$dp[i] = dp[i - 1] + dp[i - 2].$$
::
::step{number="2" title="Điền bảng quy hoạch động từ bài toán cơ sở"}
- Bậc $0$: $dp[0] = 1$ (đứng yên là 1 cách); bậc $1$: $dp[1] = 1$.
- $dp[2] = 1 + 1 = 2$
- $dp[3] = 2 + 1 = 3$
- $dp[4] = 3 + 2 = 5$
- $dp[5] = 5 + 3 = 8$
- $dp[6] = 8 + 5 = 13$ cách.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Vì sao không nên viết hàm đệ quy thuần return f(n-1) + f(n-2) khi n = 50?"}
Hàm đệ quy thuần không lưu kết quả sẽ tách thành cây nhị phân có cỡ $O(2^n)$ lời gọi, với $n = 50$ là hơn $10^{15}$ phép tính khiến máy bị treo. Chỉ cần điền bảng lặp từ $2$ đến $n$ như trên, ta chỉ mất đúng $50$ phép cộng ($O(n)$)!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Có các đồng xu mệnh giá $\{1, 3, 4\}$. Hãy tìm **số lượng đồng xu ít nhất** để đổi được tổng số tiền $S = 6$, và so sánh vì sao cách chọn tham lam (cứ lấy đồng lớn nhất trước) lại bị sai ở bài toán này.

:::method-compare
::method-tab{title="Góc nhìn 1: Quy hoạch động 1 chiều tính từ nhỏ lên lớn"}
Gọi `dp[x]` là số đồng xu ít nhất để đổi ra số tiền `x` (`dp[0] = 0`). Để tạo số tiền `x`, đồng xu cuối cùng được chọn có thể là `1`, `3`, hoặc `4`, nên:
$$dp[x] = 1 + \min_{c \in \{1, 3, 4\},\ c \le x} dp[x - c].$$
Điền bảng lần lượt:
- `dp[1] = 1` (dùng xu 1)
- `dp[2] = 1 + dp[1] = 2` (1 + 1)
- `dp[3] = 1 + min(dp[2], dp[0]) = 1` (dùng 1 xu 3)
- `dp[4] = 1 + min(dp[3], dp[1], dp[0]) = 1` (dùng 1 xu 4)
- `dp[5] = 1 + min(dp[4], dp[2], dp[1]) = 2` (xu 4 + xu 1)
- `dp[6] = 1 + min(dp[5], dp[3], dp[2]) = 1 + dp[3] = 2` (gồm **2 đồng xu 3**).
::
::method-tab{title="Góc nhìn 2: Chỉ ra điểm gãy của thuật toán Tham lam"}
Nếu dùng tư duy Tham lam (ưu tiên bốc đồng xu lớn nhất có thể trước):
Với $S = 6$, tham lam bốc ngay đồng xu `4`, còn dư `6 - 4 = 2`, buộc phải bốc thêm hai đồng xu `1`. Tổng cộng tốn tới **3 đồng xu** (`4 + 1 + 1`), kém tối ưu hơn phương án `3 + 3` chỉ cần **2 đồng xu**!
Quy hoạch động thử mọi lựa chọn cuối cùng kết hợp lưu bảng nên luôn bảo đảm tìm được nghiệm tối ưu toàn cục.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Khi lập trình hoặc làm câu hỏi truy vết mã nguồn trong đề thi nhánh CS, nhiều bạn bị mất điểm vì những lỗi biên rất nhỏ. Em hãy nhớ 4 điểm tự kiểm tra dưới đây trước khi chốt đáp án:

::trap-alert{title="Vướng 1: Lỗi vòng lặp vô hạn hoặc thiếu sắp xếp trong Tìm kiếm nhị phân"}
Nếu viết `mid = (l + r) // 2` (chia lấy phần nguyên làm tròn xuống), khi đoạn thu hẹp còn đúng 2 phần tử `l = 4, r = 5` thì `mid = 4`. Nếu em cập nhật `l = mid` thì `l` vẫn bằng `4` và vòng lặp chạy mãi không dừng! Hãy dùng mẫu chuẩn `l = mid + 1`, `r = mid - 1` kèm biến `ans` lưu nghiệm tốt nhất, và luôn kiểm tra ngay dòng đầu tiên xem mảng đầu vào đã sắp xếp đúng chiều chưa (ý nhiễu kinh điển trong Phần II đề THPT).
::

::trap-alert{title="Vướng 2: Tạo mảng 2 chiều trong Python bằng toán tử nhân [[0] * m] * n"}
Viết `a = [[0] * 3] * 3` không tạo ra 3 hàng riêng biệt mà tạo ra 3 biến trỏ chung vào **cùng một danh sách duy nhất**. Vì thế chỉ cần gán `a[0][1] = 5`, toàn bộ `a[1][1]` và `a[2][1]` cũng tự động biến thành `5`! Cách tự kiểm tra nhanh: luôn khởi tạo ma trận bằng list comprehension `a = [[0] * m for _ in range(n)]`.
::

::trap-alert{title="Vướng 3: Nhầm lẫn độ phức tạp ẩn của hàm list.pop(0) và tràn giới hạn đệ quy"}
Lệnh `list.pop()` ở cuối danh sách chỉ mất $O(1)$, nhưng `list.pop(0)` ở đầu danh sách tốn $O(n)$ vì Python phải dời toàn bộ các phần tử còn lại sang trái! Nếu dùng `list.pop(0)` để làm Hàng đợi, thuật toán $O(n)$ sẽ tụt xuống $O(n^2)$ và bị quá thời gian khi $n = 10^5$. Hãy dùng `collections.deque` với `popleft()`. Ngoài ra, Python giới hạn độ sâu đệ quy mặc định là `1000` lần gọi (`RecursionError`), nên với $n$ lớn cần chuyển sang vòng lặp hoặc quy hoạch động bảng.
::

::trap-alert{title="Vướng 4: Lẫn lộn giữa Selection Sort và Insertion Sort khi truy vết từng bước"}
Cách phân biệt trong 3 giây: **Selection Sort** ở lượt `i` chỉ hoán đổi tối đa 1 lần để chốt phần tử nhỏ nhất toàn đoạn sau về vị trí `i`, nhưng không bao giờ chạy nhanh hơn $O(n^2)$ kể cả trên mảng đã sắp sẵn. **Insertion Sort** nhặt phần tử ở vị trí `i` đẩy dần sang trái vào đoạn đã sắp; nếu mảng ban đầu đã tăng dần sẵn, vòng `while` dừng ngay nên đạt $O(n)$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác, bộ mô phỏng thuật toán và ngân hàng câu hỏi cho Chương 3 Tin học 11 (nhánh Khoa học máy tính):

### Mẫu trình bày nội dung và định hướng song ngữ

1. **Khung "Tư duy trước, Mã nguồn sau" (Intuition -> Invariant -> Code -> Complexity).** Mọi thuật toán cần nêu rõ 1 câu bất biến vòng lặp (ví dụ: sau bước `i` của Selection Sort, `i + 1` phần tử đầu mảng đã đứng đúng vị trí cuối cùng) rồi mới trình bày mã nguồn.
2. **Bảng so sánh độ phức tạp gắn ngưỡng $n$ thực tế.** Luôn kèm cột "Ngưỡng $n$ chạy an toàn dưới 1 giây" (C++ vs Python): $O(n^2)$ chạy an toàn với $n \le 3000$ (Python) / $10^4$ (C++); $O(n \log n)$ chạy mượt tới $n \approx 2 \times 10^5$.
3. **Bảng đối chiếu 5 thuật toán sắp xếp (Selection, Insertion, Bubble, Merge, Quick).** So sánh trên 5 tiêu chí cố định: Tốt nhất, Trung bình, Xấu nhất, Bộ nhớ phụ và Tính ổn định (Stable).
4. **Hộp song ngữ Python / C++ có thể chuyển đổi.** Giữ Python làm mã chuẩn học trên lớp và thi THPT, kèm tab C++ chuẩn STL (`vector`, `stack`, `queue`, `sort`, `lower_bound`, `unordered_map`) cho học sinh đội tuyển HSG.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (GFM Table, Custom LaTeX cho công thức truy hồi $T(n) = 2T(n/2) + O(n)$ và $dp[i] = \max(dp[i-1], dp[i-2] + a[i])$), `cs-graph` (`stem-blocks.ts`, hiện mới vẽ đồ thị tĩnh có tọa độ $(x, y)$ cố định, chưa hỗ trợ tự động dàn cây đệ quy), `math-2d` (vẽ các đường tăng trưởng độ phức tạp $y = x$, $y = x \log_2 x$, $y = x^2$).
- **Khối mới đề xuất (`algo-visualizer` - P0):** Trực quan hóa mảng, con trỏ (`l`, `r`, `mid`, `i`, `j`), Stack/Queue, bảng DP 2D theo từng khung hình với thanh tua bước (Prev/Next/Play).
- **Nâng cấp `cs-graph` v2 (P1):** Hỗ trợ `layout: "tree" | "dag"`, `nodeState` (`active`, `duplicate`, `base`) và `steps` để vẽ cây lời gọi đệ quy Fibonacci hoặc cây Merge Sort mà không phải tính tay tọa độ.
- **Tích hợp `code-trace` & `py-sandbox` (P0):** Bổ sung bộ đếm số phép so sánh / số lần lặp (operation counter) độc lập với phần cứng trình duyệt.

````markdown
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
````

````markdown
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
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (nhánh CS) | Trọng tâm của 2 câu Phần II riêng nhánh CS (2,0 điểm): đọc mã nguồn, truy vết mảng/Stack, đánh giá Big-O, bắt lỗi biên và tối ưu | TH đến VDC | Chương 4 lớp 12 nhánh CS (Mô phỏng Monte Carlo, k-NN, k-Means) |
| HSG Tin học (Tỉnh, VOI) | Chiếm trên 70% khối lượng nền tảng: Tìm kiếm nhị phân trên đáp án, Hai con trỏ, Prefix Sum, Quy hoạch động | VD đến VDC | Đồ thị nâng cao và Segment Tree |
| ĐGTD TSA (ĐHBK Hà Nội) | Đọc hiểu mã giả đệ quy, sắp xếp và đếm số phép so sánh | TH đến VD | Tư duy thuật toán giải quyết vấn đề |

- **Tỷ lệ ngân hàng bài tập tương tự:** (1) Truy vết thuật toán trên giấy (Algorithm Dry-Run, 30%); (2) Câu hỏi Phần II Đúng/Sai chuẩn đề THPT nhánh CS với hàm Python 15 đến 25 dòng (30%); (3) Chọn cấu trúc dữ liệu/thuật toán theo giới hạn $n$ để không bị TLE (15%); (4) Lập trình chấm test có Subtask 1 ($n \le 10^3$) và Subtask 2 ($n \le 2 \times 10^5$) (25%).

### Điểm mù kỹ thuật cần lưu ý

1. **Chấm bài không phân tách Subtask khiến học sinh mất động lực.** Nếu chỉ trả về "Đúng hết" hoặc "TLE", học sinh viết đúng logic $O(n^2)$ sẽ tưởng mình sai hoàn toàn. Cần cấu trúc Subtask 1 nhỏ để xác nhận đúng logic và Subtask 2 lớn để kiểm tra độ phức tạp.
2. **Đo thời gian chạy thô trên trình duyệt (Pyodide) không ổn định giữa máy mạnh và máy yếu.** Cần dùng bộ đếm số phép so sánh / số lần lặp độc lập với CPU thiết bị học sinh.
3. **Thiếu cầu nối từ Quy hoạch động lên bảng sang tối ưu bộ nhớ 1 chiều.** Phải dẫn qua 3 nấc: Đệ quy thuần -> Đệ quy có nhớ (tô màu trên cây `cs-graph`) -> Bảng DP lặp trên `algo-visualizer`.
4. **Hiệu năng ẩn của Python trong bài thi lớn.** Bổ sung bảng tra cứu nhanh tốc độ `input()` so với `sys.stdin.readline()`, nối chuỗi bằng `s += ch` ($O(n^2)$) so với `"".join(parts)` ($O(n)$) và `list.pop(0)` ($O(n)$).
5. **Trải nghiệm bảng DP 2D và ma trận trên màn hình 375px.** Bảng quy hoạch động 10x10 cần hỗ trợ phóng to, khóa dòng/cột tiêu đề và chạm vào ô `dp[i][j]` để tô sáng chính xác 2 đến 3 ô nguồn tạo ra giá trị của nó.
