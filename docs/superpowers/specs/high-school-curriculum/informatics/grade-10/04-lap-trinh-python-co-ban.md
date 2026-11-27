---
topicId: inf-10-04-lap-trinh-python-co-ban
subject: informatics
grade: 10
chapterNumber: 4
title: Lập trình Python cơ bản và giải quyết vấn đề
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 5: Giải quyết vấn đề với sự trợ giúp của máy tính)
  - Chân trời sáng tạo (Chủ đề F: Giải quyết vấn đề với sự trợ giúp của máy tính)
  - Cánh diều (Chủ đề F: Giải quyết vấn đề với sự trợ giúp của máy tính)
examWeight: "THPT Tin học: 12-18% (nền tảng đọc hiểu mã nguồn ở Phần I và Phần II nhánh CS); HSG Tin học & ĐGNL: trọng tâm cốt lõi"
estimatedStudyHours: 24
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
unlocks:
  - inf-11-03-cs-cau-truc-du-lieu-va-thuat-toan
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Chương 4: Lập trình Python cơ bản và giải quyết vấn đề

## 1. Bắt đầu nhẹ nhàng: Lập trình không phải là học vẹt cú pháp

Nếu lần đầu mở trình soạn thảo Python và thấy hàng loạt chữ tiếng Anh như `def`, `elif`, `range`, `append`, `None`, việc em thấy rối lúc mới bắt đầu là điều hoàn toàn bình thường. Nhưng tin vui là em không cần học thuộc lòng cả cuốn từ điển lệnh để viết được chương trình chạy tốt. Bản chất của lập trình chỉ là **chia một bài toán thành các bước rõ ràng như công thức nấu ăn, rồi giữ mọi dữ liệu trung gian trong những chiếc hộp có dán nhãn**.

Hãy thử hình dung các khái niệm cốt lõi qua bốn đồ vật rất quen:

- **Biến là một chiếc hộp dán nhãn.** Dòng lệnh `x = x + 1` trong Python không phải phương trình toán học vô nghiệm, mà là hành động: mở hộp `x`, lấy con số đang có cộng thêm `1`, rồi cất kết quả mới trở lại đúng hộp `x`.
- **Vòng lặp `for` giống như phát từng tờ bài tập theo danh sách đếm sẵn.** Em biết trước số lượng cần đi qua. Còn vòng lặp `while` giống như tiếp tục rót nước vào chai cho đến khi vạch nước chạm mốc đầy, dừng lại ngay khi điều kiện không còn đúng.
- **Hàm (`def`) giống như chiếc máy xay sinh tố đóng gói gọn gàng.** Em đưa nguyên liệu vào qua tham số, bên trong máy xử lý độc lập rồi trả ly sinh tố ra ngoài qua `return`. Nếu em chỉ viết `print()` bên trong hàm mà quên `return`, giống như em chỉ chụp ảnh ly sinh tố đưa ra màn hình chứ không hề giao ly thật cho người gọi hàm cầm về tính tiếp.

Từ nền tảng Python lớp 10, nếu em theo định hướng **Khoa học máy tính (CS)**, tư duy truy vết bộ nhớ (`list` khả biến so với `int`/`str` bất biến), phạm vi biến và độ phức tạp vòng lặp sẽ là bệ phóng thẳng sang Cấu trúc dữ liệu và Giải thuật lớp 11 cũng như kỳ thi HSG. Nếu em theo định hướng **Tin học ứng dụng (ICT)**, kỹ năng xử lý xâu văn bản, danh sách dữ liệu và kiểm thử đầu vào sẽ giúp em tự động hóa bảng số liệu và dự án số rất nhẹ nhàng.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều chọn ngôn ngữ **Python** làm chuẩn thống nhất ở lớp 10, chỉ khác nhau nhẹ ở nhịp triển khai:

- **Kết nối tri thức với cuộc sống (KNTT):** Đi theo tiến trình chặt chẽ từ biến, phép gán, `if-elif-else`, `for` với `range()`, `while`, kiểu `list`, kiểu `str` (`split()`, `join()`, `find()`), hàm `def` (tham số, đối số, phạm vi biến cục bộ/toàn cục) đến một bài riêng phân loại 3 nhóm lỗi và kiểm thử.
- **Chân trời sáng tạo (CTST):** Gắn chặt thiết kế thuật toán bằng lưu đồ và mã giả đi kèm Python, có thêm ví dụ trực quan về danh sách 2 chiều đơn giản và bài thực hành lần vết từng bước.
- **Cánh diều (CD):** Nhấn mạnh kỹ thuật chia để trị bằng hàm (modularization), phân biệt rạch ròi thủ tục không trả giá trị (`None`) với hàm có `return`, cùng kỹ năng chèn lệnh in trạng thái để tự gỡ lỗi.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng dưới đây, em hãy nắm mạch tư duy đằng sau câu lệnh trước, rồi tự nhẩm chạy tay kết quả ở từng ví dụ trước khi xem lời giải chi tiết. Thói quen "đoán trước kết quả rồi mới đối chiếu" giúp em tiến bộ nhanh gấp đôi so với việc chỉ chép lại code.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Biểu thức, phép gán và nhập xuất dữ liệu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi viết công thức toán học lên Python, em chỉ cần chú ý hai điểm khác biệt tự nhiên: thứ nhất là **thứ tự ưu tiên toán tử** (`**` lũy thừa làm trước, rồi đến `*`, `/`, `//`, `%`, cuối cùng mới tới `+`, `-`, rồi phép so sánh và logic `not`, `and`, `or`); thứ hai là **kiểu dữ liệu của đầu vào**. Hàm `input()` luôn đọc mọi thứ người dùng gõ từ bàn phím thành **xâu ký tự (`str`)**, kể cả khi người dùng gõ số `15`. Muốn cộng trừ nhân chia, em phải chuyển xâu đó thành số bằng `int()` hoặc `float()`.

Đặc biệt, với hai phép chia lấy nguyên `//` và chia lấy dư `%`, Python luôn làm tròn thương số **xuống phía âm vô cực ($-\infty$)** sao cho luôn giữ đúng hệ thức `a == (a // b) * b + (a % b)`. Nhờ quy tắc nhất quán này, số dư `% b` với số chia dương luôn nằm đẹp trong đoạn từ `0` đến `b - 1`.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính giá trị của các biến `a`, `b`, `c` sau khi chạy đoạn lệnh sau:

```python
a = 17 // 5
b = 17 % 5
c = 2 + 3 * 2 ** 2
```

**Cùng nghĩ trước khi làm.** Luỹ thừa `**` chạy trước phép nhân `*`, còn `//` lấy phần nguyên và `%` lấy phần dư.

:::step-walkthrough
::step{number="1" title="Tính phép chia lấy nguyên và lấy dư"}
$17$ chia $5$ được $3$ dư $2$, nên `a = 3` (kiểu `int`) và `b = 2` (kiểu `int`).
::
::step{number="2" title="Tính biểu thức theo đúng thứ tự ưu tiên"}
Ở biểu thức `2 + 3 * 2 ** 2`:
- Tính lũy thừa trước: `2 ** 2` $= 4$.
- Tính phép nhân tiếp theo: `3 * 4` $= 12$.
- Cuối cùng tính phép cộng: `2 + 12` $= 14$. Vậy `c = 14`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Viết đoạn lệnh đọc ba số nguyên nằm trên cùng một dòng cách nhau bởi dấu cách (ví dụ người dùng nhập `12 5 8`), tính trung bình cộng của ba số đó và in kết quả làm tròn $2$ chữ số thập phân theo định dạng `TB = <giá trị>`.

:::step-walkthrough
::step{number="1" title="Tách chuỗi nhập vào và ép kiểu sang số nguyên"}
Hàm `input().split()` cắt chuỗi `"12 5 8"` theo khoảng trắng thành danh sách `["12", "5", "8"]`. Dùng `map(int, ...)` để biến cả ba chuỗi thành ba số nguyên:
```python
x, y, z = map(int, input().split())
```
::
::step{number="2" title="Tính trung bình và định dạng đầu ra"}
```python
tb = (x + y + z) / 3
print(f"TB = {tb:.2f}")
```
Với đầu vào `12 5 8`, tổng là $25$, phép chia `/` luôn trả về `float` là `8.3333...`, và `{tb:.2f}` in ra đúng `TB = 8.33`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Kết quả của print('5' + '3', 5 + 3, sep='-') là gì?"}
`'5' + '3'` là ghép hai xâu thành `'53'`; `5 + 3` là cộng hai số thành `8`. Tham số `sep='-'` đặt dấu gạch nối giữa các đối số khi in, nên kết quả là `53-8`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xác định giá trị của `p`, `q`, `r` sau khi chạy đoạn mã Python sau, và giải thích vì sao `p` lại khác với kết quả chia cắt phần thập phân thông thường:

```python
p = -7 // 3
q = -7 % 3
x = 4
r = (1 < x <= 5) and (x % 2 == 0)
```

:::method-compare
::method-tab{title="Góc nhìn 1: Tính theo quy tắc làm tròn xuống của Python"}
1. Phép chia thực tế: $-7 / 3 = -2{,}333...$ Python làm tròn **xuống** số nguyên nhỏ hơn hoặc bằng $-2{,}333...$, đó là `-3`. Vậy `p = -3`.
2. Áp dụng bất biến `a == (a // b) * b + (a % b)`:
   $-7 = (-3) \times 3 + q \Rightarrow q = -7 - (-9) = 2$. Vậy `q = 2` (số dư không âm!).
3. Với `x = 4`: Python cho phép so sánh chuỗi `1 < x <= 5` tương đương `(1 < 4) and (4 <= 5)` $\to$ `True`; và `4 % 2 == 0` $\to$ `True`. Vậy `r = True`.
::
::method-tab{title="Góc nhìn 2: Đối chiếu với phép chia số âm trong C++ để tránh nhầm"}
Nếu em từng học C++ hoặc dùng máy tính bỏ túi cắt phần thập phân (truncate về $0$), $-7 / 3$ lấy phần nguyên về $0$ sẽ ra $-2$ dư $-1$. Nhưng Python thiết kế `//` luôn làm tròn xuống $-\infty$ để phép lấy dư `% 3` (như tính thứ trong tuần hoặc chỉ số vòng tròn mảng) **không bao giờ bị âm**. Đây là câu bẫy rất hay gặp trong phần đọc mã đề thi THPT và ĐGNL.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Cấu trúc rẽ nhánh (if, elif, else)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Cấu trúc rẽ nhánh giúp chương trình đưa ra quyết định tùy theo dữ liệu đầu vào. Điểm cốt lõi để không bao giờ viết sai logic phân loại bậc thang là hiểu sự khác nhau giữa **một chuỗi `if` độc lập** và **một khối `if - elif - else` liên hoàn**:

- Trong khối **`if - elif - else`**, các nhánh giống như các cánh cửa loại trừ nhau: hễ một điều kiện đúng thì Python chạy nhánh đó rồi **nhảy thẳng ra khỏi cả khối**, không xét các nhánh `elif` hay `else` bên dưới nữa.
- Ngược lại, nếu viết nhiều lệnh **`if` nối tiếp nhau**, Python sẽ kiểm tra độc lập từng câu hỏi một, nên có thể chạy vào nhiều nhánh cùng lúc.
- Với phép nối logic `and` / `or`, Python đánh giá **ngắn mạch (short-circuit)**: trong `A and B`, nếu `A` đã sai thì Python không cần chạy `B` nữa. Nhờ vậy ta đặt điều kiện bảo vệ ở bên trái (như `x != 0 and 10 / x > 2`) để tránh lỗi chia cho `0`.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho ba số dương `a, b, c`. Viết điều kiện `if` kiểm tra xem ba số đó có lập thành ba cạnh của một tam giác không, và xác định đầu ra nếu `a = 3, b = 4, c = 8`.

**Cùng nghĩ trước khi làm.** Ba đoạn thẳng ghép được thành tam giác khi và chỉ khi tổng độ dài hai cạnh bất kỳ luôn lớn hơn hẳn cạnh còn lại.

:::step-walkthrough
::step{number="1" title="Viết đủ cả ba bất đẳng thức tam giác"}
```python
if a + b > c and a + c > b and b + c > a:
    print("La tam giac")
else:
    print("Khong la tam giac")
```
::
::step{number="2" title="Thử với bộ số 3, 4, 8"}
Kiểm tra điều kiện đầu tiên `3 + 4 > 8`: thấy `7 > 8` là `False`. Do dùng `and`, biểu thức rẽ sang nhánh `else` và in ra `Khong la tam giac`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một bạn viết đoạn mã xếp loại học lực từ biến `diem` (thang 10) như sau, nhưng khi nhập `diem = 9.0` thì màn hình lại in ra cả ba dòng `Gioi`, `Kha`, `Trung binh`. Hãy chỉ ra chỗ sai và sửa lại cho đúng.

```python
diem = float(input())
if diem >= 8.0:
    print("Gioi")
if diem >= 6.5:
    print("Kha")
if diem >= 5.0:
    print("Trung binh")
else:
    print("Chua dat")
```

:::step-walkthrough
::step{number="1" title="Tìm lỗi từ việc dùng các if rời rạc"}
Vì bạn dùng ba lệnh `if` độc lập nhau, khi `diem = 9.0` thì cả ba điều kiện `9.0 >= 8.0`, `9.0 >= 6.5` và `9.0 >= 5.0` đều đúng, nên cả ba lệnh `print` đều chạy.
::
::step{number="2" title="Sửa bằng cấu trúc if - elif - else"}
Đổi hai lệnh `if` ở giữa thành `elif`:
```python
if diem >= 8.0:
    print("Gioi")
elif diem >= 6.5:
    print("Kha")
elif diem >= 5.0:
    print("Trung binh")
else:
    print("Chua dat")
```
Lúc này khi `diem = 9.0`, nhánh đầu đúng sẽ in `Gioi` và thoát ngay khỏi toàn bộ khối rẽ nhánh.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu giữ `if - elif - else` nhưng đảo `if diem >= 5.0` lên đầu tiên thì chuyện gì xảy ra với `diem = 9.0`?"}
Vì `9.0 >= 5.0` đúng ngay ở cửa đầu tiên, chương trình sẽ in nhầm là `Trung binh` rồi thoát luôn. Trong rẽ nhánh bậc thang dùng ngưỡng một chiều, luôn phải xếp ngưỡng chặt nhất (cao nhất hoặc thấp nhất) lên trên cùng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Xét đoạn chương trình kiểm tra năm nhuận và xét điều kiện chia hết sau đây:

```python
nam = 2100
x = 0
if (nam % 400 == 0) or (nam % 4 == 0 and nam % 100 != 0):
    kq_nam = "Nhuan"
else:
    kq_nam = "Khong nhuan"

if x != 0 and (100 // x) > 5:
    kq_chia = "Lon"
else:
    kq_chia = "An toan"
```

Xét tính đúng sai của bốn nhận định sau:
- a) Biến `kq_nam` nhận giá trị `"Nhuan"` vì $2100$ chia hết cho $4$.
- b) Nếu bỏ dấu ngoặc đơn quanh `(nam % 4 == 0 and nam % 100 != 0)`, kết quả logic vẫn giữ nguyên vì `and` có độ ưu tiên cao hơn `or`.
- c) Ở khối `if` thứ hai với `x = 0`, chương trình bị dừng lỗi `ZeroDivisionError` tại biểu thức `100 // x`.
- d) Khi kết thúc đoạn mã, giá trị của `kq_chia` là `"An toan"`.

:::method-compare
::method-tab{title="Góc nhìn 1: Truy vết trực tiếp từng điều kiện"}
- Ý a) Sai. Với `nam = 2100`: `2100 % 400 == 0` là `False`; bên phải `2100 % 4 == 0` là `True` nhưng `2100 % 100 != 0` là `False`, nên cả ngoặc bên phải là `False`. Vậy `kq_nam = "Khong nhuan"`.
- Ý b) Đúng. Độ ưu tiên toán tử logic trong Python là `not` $\to$ `and` $\to$ `or`, nên vế `and` vẫn được gom nhóm trước `or`.
- Ý c) Sai. Nhờ cơ chế **ngắn mạch (short-circuit)** của `and`, khi vế trái `x != 0` đã là `False`, Python bỏ qua không tính vế phải `100 // x` nên không hề phát sinh lỗi chia cho `0`.
- Ý d) Đúng. Vì điều kiện `if` cho `False`, chương trình rẽ sang nhánh `else` và gán `kq_chia = "An toan"`.
::
::method-tab{title="Góc nhìn 2: Kiểm tra bằng nguyên tắc toán tử và ngắn mạch"}
Khi đọc mã có điều kiện phức tạp, hãy áp dụng 2 quy tắc kiểm nhanh:
1. **Quy tắc năm nhuận dương lịch:** Năm tròn thế kỷ (chia hết cho 100) chỉ nhuận khi chia hết cho 400; năm $2100$ không chia hết cho $400$ nên chắc chắn không nhuận.
2. **Quy tắc bảo vệ trái sang phải:** Luôn kiểm tra vế trái của `and` trước; nếu vế trái đã `False` thì vế phải coi như "tàng hình" không được thực thi.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Vòng lặp (for, while) và bài toán số học" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vòng lặp sinh ra để làm tự động những việc lặp đi lặp lại. Để viết đúng vòng lặp ngay từ lần đầu, em chỉ cần kiểm soát ba thứ: **giá trị khởi tạo trước vòng lặp**, **ranh giới dừng** và **bước cập nhật bên trong**.

1. Hàm `range(a, b)` luôn sinh ra các số từ `a` đến `b - 1` (dừng ngay trước `b`). Muốn đếm đủ từ $1$ tới $n$, bắt buộc phải viết `range(1, n + 1)`.
2. Khi làm việc với **chữ số của một số nguyên dương $n$** (không chuyển sang xâu), em dùng cặp phép tính vàng `n % 10` (bóc lấy chữ số hàng đơn vị cuối cùng) và `n //= 10` (chặt bỏ chữ số cuối đó đi) lặp lại trong `while n > 0:`.
3. Khi kiểm tra tính chất trên khoảng lớn (như kiểm tra **số nguyên tố**), nếu $n = a \times b$ thì không thể cả hai thừa số đều lớn hơn $\sqrt{n}$. Vì vậy chỉ cần dò ước từ $2$ đến `math.isqrt(n)` là đủ kết luận, vừa chạy nhanh gấp hàng nghìn lần vừa tránh sai số dấu phẩy động.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho số nguyên dương `n = 6`. Truy vết giá trị các biến `i` và `s` sau mỗi bước lặp của đoạn mã sau để biết kết quả in ra màn hình:

```python
n = 6
s = 0
for i in range(1, n + 1):
    if i % 2 == 0:
        s += i
print(s)
```

**Cùng nghĩ trước khi làm.** `range(1, 7)` sinh các số từ `1` đến `6`, và `s` chỉ cộng dồn những số `i` chẵn.

:::step-walkthrough
::step{number="1" title="Lập bảng truy vết từng vòng lặp"}
| Lần lặp | Giá trị `i` | Điều kiện `i % 2 == 0` | Giá trị `s` sau bước |
| --- | --- | --- | --- |
| Trước lặp | - | - | 0 |
| 1 | 1 | False | 0 |
| 2 | 2 | True | 2 |
| 3 | 3 | False | 2 |
| 4 | 4 | True | 6 |
| 5 | 5 | False | 6 |
| 6 | 6 | True | 12 |
::
::step{number="2" title="Đọc kết quả cuối cùng"}
Vòng lặp kết thúc sau `i = 6`, lệnh `print(s)` in ra `12`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Viết đoạn mã Python tính tổng các chữ số của một số nguyên dương `n` nhập từ bàn phím bằng vòng lặp `while`, và truy vết tay với `n = 407`.

:::step-walkthrough
::step{number="1" title="Viết hàm bóc từng chữ số từ phải sang trái"}
```python
n = int(input())
tong = 0
while n > 0:
    tong += n % 10
    n //= 10
print(tong)
```
::
::step{number="2" title="Truy vết với n = 407"}
- Lần 1: `n = 407 > 0` $\to$ `407 % 10 = 7`, `tong = 7`, `n = 407 // 10 = 40`.
- Lần 2: `n = 40 > 0` $\to$ `40 % 10 = 0`, `tong = 7`, `n = 40 // 10 = 4`.
- Lần 3: `n = 4 > 0` $\to$ `4 % 10 = 4`, `tong = 11`, `n = 4 // 10 = 0`.
- Kiểm tra `n > 0`: `0 > 0` là `False` $\to$ dừng vòng lặp, in ra `11`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi `break` hoặc `continue` xuất hiện trong vòng lặp `for`, hai lệnh đó khác nhau chỗ nào?"}
`break` thoát hẳn ra khỏi vòng lặp chứa nó ngay lập tức. `continue` chỉ bỏ qua phần lệnh còn lại của lượt lặp hiện tại để nhảy sang lượt tiếp theo.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một bài toán yêu cầu kiểm tra một số nguyên dương $n$ ($n \le 10^{12}$) có phải là số nguyên tố không, và mở rộng đếm số lượng số nguyên tố trong một danh sách lớn. Hãy so sánh cách cài đặt vét cạn theo định nghĩa với cách tối ưu theo căn bậc hai, và chỉ ra lỗi ẩn nếu viết nhầm cận trên vòng lặp.

:::method-compare
::method-tab{title="Góc nhìn 1: Duyệt vét cạn theo định nghĩa O(n)"}
```python
def la_nguyen_to_v1(n):
    if n < 2:
        return False
    dem = 0
    for i in range(1, n + 1):
        if n % i == 0:
            dem += 1
    return dem == 2
```
Cách này bám sát định nghĩa "chỉ có đúng 2 ước dương là 1 và chính nó", cực kỳ an toàn với biên $n = 0, 1, 2$. Tuy nhiên nếu $n = 10^9$, máy tính phải lặp tới một tỉ lần cho một số duy nhất và bị quá thời gian (TLE).
::
::method-tab{title="Góc nhìn 2: Tối ưu căn bậc hai O(sqrt(n)) và săn lỗi biên"}
```python
import math

def la_nguyen_to_v2(n):
    if n < 2:
        return False
    gioi_han = math.isqrt(n)
    for i in range(2, gioi_han + 1):
        if n % i == 0:
            return False
    return True
```
Chỉ mất tối đa $10^6$ phép chia cho $n = 10^{12}$ và thoát sớm ngay khi gặp ước đầu tiên. **Điểm cần kiểm thử biên:** nếu viết thiếu `+ 1` thành `range(2, gioi_han)`, các số chính phương của số nguyên tố như $n = 4, 9, 25, 49$ sẽ bị kết luận nhầm thành `True`! Dùng `math.isqrt(n)` cũng an toàn hơn `int(n ** 0.5)` vì không bị sai số số thực với số rất lớn.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Xâu ký tự (str) và Danh sách (list)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Xâu `str` và danh sách `list` đều lưu một dãy phần tử có thứ tự, đánh chỉ số từ `0` từ trái sang phải và từ `-1` từ phải sang trái. Tuy nhiên chúng có **một khác biệt sống còn**:

- **`str` là kiểu bất biến (immutable):** Em đọc từng ký tự hay cắt lát `s[start:stop:step]` thoải mái, nhưng không bao giờ sửa trực tiếp kiểu `s[0] = 'A'` được; muốn đổi phải tạo xâu mới.
- **`list` là kiểu khả biến (mutable):** Em có thể thêm (`append`), chèn (`insert`), xóa (`pop`, `remove`) ngay trên danh sách đang có. Và vì danh sách có thể rất lớn, khi em viết `b = a`, Python không nhân bản thêm một danh sách mới mà cho cả hai tên `a` và `b` **trỏ vào chung một vùng nhớ**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho xâu `s = "TinHoc10"`. Hãy cho biết kết quả của các biểu thức cắt lát sau: `s[0:3]`, `s[-2:]`, và `s[::-1]`.

**Cùng nghĩ trước khi làm.** Chỉ số `0, 1, 2, ...` đi từ đầu, `-1, -2, ...` đi từ cuối, còn bước nhảy `-1` lật ngược chiều đọc.

:::step-walkthrough
::step{number="1" title="Đọc lát cắt xuôi và lát cắt theo chỉ số âm"}
- `s[0:3]` lấy các ký tự ở vị trí `0, 1, 2` (không lấy vị trí `3`) $\to$ `"Tin"`.
- `s[-2:]` bắt đầu từ ký tự thứ 2 đếm từ cuối (`'1'`) lấy đến hết xâu $\to$ `"10"`.
::
::step{number="2" title="Đọc lát cắt bước nhảy âm"}
- `s[::-1]` duyệt từ cuối về đầu với bước `-1` $\to$ đảo ngược cả xâu thành `"01coHniT"`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho xâu họ tên chưa chuẩn hóa `s = "   nGuyEn   vAn   An  "`. Hãy viết các bước bằng phương thức xâu Python để chuẩn hóa thành `"Nguyen Van An"` (bỏ khoảng trắng thừa hai đầu, giữa các từ chỉ cách nhau đúng 1 dấu cách, và viết hoa chữ cái đầu mỗi từ).

:::step-walkthrough
::step{number="1" title="Tách từ bằng split() để tự động dọn sạch mọi khoảng trắng thừa"}
Gọi `tu_tach = s.split()`. Khi không truyền tham số vào `split()`, Python tự bỏ toàn bộ khoảng trắng ở đầu, ở cuối và gom nhiều khoảng trắng liên tiếp ở giữa thành một ranh giới duy nhất, thu được danh sách `["nGuyEn", "vAn", "An"]`.
::
::step{number="2" title="Chuẩn hóa từng từ rồi nối lại bằng join()"}
Biến mỗi từ về dạng chữ cái đầu hoa, các chữ sau thường bằng `.capitalize()` (hoặc gọi `.title()` sau khi ghép):
```python
chuan = " ".join(w.capitalize() for w in s.split())
print(chuan)  # "Nguyen Van An"
```
(Hoặc đơn giản hơn: `" ".join(s.split()).title()` cũng cho ra `"Nguyen Van An"`).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao `s.replace('  ', ' ')` một lần chưa chắc dọn sạch khoảng trắng thừa?"}
Nếu giữa hai từ có $3$ hoặc $4$ dấu cách liên tiếp, gọi `replace('  ', ' ')` một lần chỉ rút bớt một nửa số dấu cách chứ chưa rút hẳn về $1$ dấu cách. Dùng `split()` rồi `' '.join(...)` giải quyết triệt để chỉ trong một dòng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một học sinh viết hai đoạn mã sau để sao chép và lọc bỏ các số chẵn khỏi danh sách `a = [2, 4, 5, 6, 8]`, nhưng kết quả đầu ra lại sai hoàn toàn so với ý định. Hãy truy vết bộ nhớ để giải thích vì sao sai và viết lại cách xử lý an toàn.

```python
# Đoạn A
a = [2, 4, 5, 6]
b = a
b.append(8)
print(a)

# Đoạn B
c = [2, 4, 5, 6, 8]
for x in c:
    if x % 2 == 0:
        c.remove(x)
print(c)
```

:::method-compare
::method-tab{title="Góc nhìn 1: Truy vết tham chiếu và dịch chuyển chỉ số"}
- **Ở Đoạn A:** Lệnh `b = a` khiến `a` và `b` cùng trỏ vào đúng một danh sách trong vùng nhớ Heap. Khi chạy `b.append(8)`, cả `a` lẫn `b` đều thành `[2, 4, 5, 6, 8]`. Muốn tạo bản sao độc lập phải viết `b = a.copy()` hoặc `b = a[:]`.
- **Ở Đoạn B:** Vòng `for` ngầm tăng chỉ số từ `0, 1, 2...`. Ở chỉ số `0`, xóa `2` khiến `4` bị tụt xuống vị trí `0`, `5` tụt xuống vị trí `1`! Đến lượt tiếp theo `for` nhảy sang vị trí `1` (tức số `5`), nên số `4` đã bị **nhảy cóc bỏ sót**. Tương tự, khi xóa `6` thì `8` bị bỏ sót, kết quả sai thành `[4, 5, 8]`.
::
::method-tab{title="Góc nhìn 2: Cách viết sạch và an toàn trong Python"}
Thay vì vừa lặp vừa rút gạch dưới chân mình trong danh sách gốc, hãy tạo một danh sách mới chỉ giữ những phần tử đạt yêu cầu:
```python
c = [2, 4, 5, 6, 8]
c_le = [x for x in c if x % 2 != 0]
print(c_le)  # [5]
```
Cách tạo danh sách mới (hoặc duyệt trên bản sao `for x in c.copy():`) giữ nguyên trật tự chỉ số và tránh triệt để lỗi bỏ sót phần tử.
::
:::

::::

::::problem-type-tab{title="Dạng 5: Hàm (def), phạm vi biến và gỡ lỗi" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hàm (`def`) giúp em đóng gói một công việc trọn vẹn để tái sử dụng nhiều lần. Để không bị vướng lỗi khi viết và đọc hiểu hàm, em chỉ cần nhớ ba nguyên tắc:

1. **Giá trị trả về (`return`) khác hẳn việc in ra màn hình (`print`).** Một hàm có `return x` đưa kết quả `x` trả lại cho biểu thức đã gọi nó. Một hàm không có `return` luôn âm thầm trả về `None`.
2. **Phạm vi biến cục bộ và toàn cục:** Biến tạo bên trong hàm là biến **cục bộ**, chỉ sống trong lúc hàm chạy và biến mất khi hàm xong. Hàm có thể **đọc** biến toàn cục bên ngoài, nhưng nếu bên trong hàm có lệnh gán `x = ...` mà không khai báo `global x`, Python mặc định `x` là biến cục bộ mới hoàn toàn.
3. **Ba nhóm lỗi kinh điển:** Lỗi cú pháp (`SyntaxError` - sai chính tả, thiếu dấu `:`, sai thụt lề, chương trình không chạy được dòng nào), Lỗi thực thi (`RuntimeError` như `ZeroDivisionError`, `IndexError`, `TypeError` - chạy đến dòng đó mới văng lỗi), và Lỗi logic (`LogicError` - chạy êm ru tới cuối nhưng ra sai đáp số).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Dự đoán kết quả khi chạy đoạn mã sau và giải thích nếu có lỗi:

```python
def cong(a, b):
    print(a + b)

kq = cong(3, 4)
print("Gia tri kq:", kq)
```

**Cùng nghĩ trước khi làm.** Hàm `cong` dùng `print()` chứ có dùng `return` không? Vậy biến `kq` nhận được thứ gì?

:::step-walkthrough
::step{number="1" title="Theo dõi lúc hàm cong(3, 4) chạy"}
Bên trong hàm, dòng `print(a + b)` in ra màn hình số `7`. Nhưng hàm không gặp lệnh `return` nào nên tự động trả về giá trị đặc biệt `None` cho biến `kq`.
::
::step{number="2" title="Đọc kết quả cuối cùng"}
Màn hình in hai dòng:
```text
7
Gia tri kq: None
```
Nếu viết tiếp `kq * 2`, chương trình sẽ báo lỗi `TypeError` vì không thể nhân `None` với `2`. Muốn dùng tiếp kết quả, phải đổi `print(a + b)` thành `return a + b`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét hai đoạn mã sau về biến toàn cục `x = 10` và giải thích vì sao đoạn A chạy bình thường còn đoạn B lại báo lỗi `UnboundLocalError`:

```python
# Đoạn A
x = 10
def f():
    print(x + 5)
f()

# Đoạn B
x = 10
def g():
    x = x + 5
    print(x)
g()
```

:::step-walkthrough
::step{number="1" title="Phân tích Đoạn A (Chỉ đọc biến toàn cục)"}
Trong thân hàm `f()`, không có bất kỳ phép gán nào cho `x`. Python hiểu ngay `x` đang mượn từ phạm vi toàn cục bên ngoài, lấy `10 + 5` và in ra `15`.
::
::step{number="2" title="Phân tích Đoạn B (Gán biến trùng tên mà thiếu global)"}
Ngay khi thấy lệnh gán `x = ...` trong thân hàm `g()`, Python đánh dấu `x` là **biến cục bộ** trên toàn bộ thân hàm `g()`. Vì vậy khi tính vế phải `x + 5`, Python đi tìm biến cục bộ `x` trước khi nó được gán giá trị, dẫn tới `UnboundLocalError`. Muốn sửa biến toàn cục thật, phải viết `global x` ở dòng đầu trong hàm (hoặc tốt nhất là truyền `x` làm tham số và `return x + 5`).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi truyền một biến `k = 5` (kiểu `int`) vào hàm `def tang(k): k += 1`, giá trị `k` bên ngoài sau khi gọi `tang(k)` có đổi thành 6 không?"}
Không. Kiểu `int` là bất biến và tham số `k` bên trong là nhãn cục bộ riêng; gán `k += 1` chỉ đổi nhãn cục bộ bên trong trỏ sang số `6`, còn biến `k` bên ngoài vẫn giữ nguyên `5`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một học sinh viết hàm tìm giá trị lớn nhất trong một danh sách số nguyên `a` như sau:

```python
def tim_max(a):
    m = 0
    for x in a:
        if x > m:
            m = x
        return m
```

Xét tính đúng sai của bốn nhận định sau:
- a) Đoạn mã trên bị lỗi cú pháp (`SyntaxError`) nên Python từ chối chạy ngay từ đầu.
- b) Khi gọi `tim_max([3, 8, 2])`, hàm trả về kết quả là `3` thay vì `8`.
- c) Nếu sửa thụt lề dòng `return m` ra ngang hàng với `for x in a:`, hàm sẽ chạy đúng với mọi danh sách số nguyên, kể cả danh sách toàn số âm như `[-5, -2, -9]`.
- d) Để hàm đúng với mọi danh sách khác rỗng kể cả toàn số âm, cần vừa đặt `return m` ngang hàng với `for`, vừa khởi tạo `m = a[0]`.

:::method-compare
::method-tab{title="Góc nhìn 1: Truy vết từng dòng và thụt lề"}
- Ý a) Sai. Thụt lề của `return m` vẫn đúng quy tắc cú pháp khối `for`, chỉ sai logic thuật toán nên đây là **LogicError**, chương trình vẫn chạy.
- Ý b) Đúng. Ở lượt lặp đầu tiên với `x = 3`: `3 > 0` đúng nên `m = 3`, ngay sau đó gặp lệnh `return m` nằm **bên trong vòng `for`** nên hàm thoát ngay và trả về `3`.
- Ý c) Sai. Dù đã đưa `return m` ra ngoài vòng `for`, nhưng vì khởi tạo `m = 0`, với danh sách `[-5, -2, -9]` không có số nào lớn hơn `0`, hàm lại trả về `0` (một giá trị không hề có trong danh sách!).
- Ý d) Đúng. Khởi tạo `m = a[0]` lấy phần tử đầu tiên làm mốc so sánh rồi đẩy `return m` ra sau vòng lặp sẽ đúng cho mọi danh sách khác rỗng.
::
::method-tab{title="Góc nhìn 2: Kiểm thử bằng bộ dữ liệu biên"}
Khi phản biện một hàm trên danh sách, hãy luôn thử 3 bộ test biên nhỏ:
1. Danh sách tăng dần `[3, 8, 2]` (phát hiện ngay lỗi `return` sớm ở phần tử đầu).
2. Danh sách toàn số âm `[-5, -2, -9]` (phát hiện ngay lỗi khởi tạo `m = 0`).
3. Danh sách 1 phần tử `[7]` hoặc danh sách rỗng `[]` (kiểm tra lỗi `IndexError` nếu dùng `a[0]` mà chưa kiểm tra `len(a) == 0`).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Khi mới viết hoặc đọc hiểu mã Python, phần lớn lỗi mất điểm không nằm ở thuật toán cao siêu mà nằm ở bốn chi tiết đặc thù của ngôn ngữ Python dưới đây.

::trap-alert{title="Vướng 1: Lệch một đơn vị (Off-by-one) với range(a, b)"}
`range(a, b)` sinh dãy số từ `a` đến `b - 1`, **không bao gồm `b`**. Nhiều bạn viết `for i in range(1, n):` để tính tổng từ $1$ đến $n$ khiến kết quả luôn thiếu đúng số hạng cuối `n`. Cách tự gỡ trong 2 giây: mỗi khi viết `range(a, b)`, hãy thử nhẩm với `n = 3`: nếu viết `range(1, 3)` chỉ ra `1, 2` (thiếu `3`), vậy muốn lấy tới `n` phải viết `range(1, n + 1)`.
::

::trap-alert{title="Vướng 2: Sao chép danh sách bằng b = a hoặc xóa phần tử ngay trong vòng for"}
Viết `b = a` không tạo danh sách mới mà làm `a` và `b` dùng chung một vùng nhớ, sửa `b` là `a` cũng đổi theo; muốn tách riêng phải dùng `b = a.copy()`. Đồng thời, tuyệt đối không dùng `a.remove(x)` ngay trong khi đang lặp `for x in a:` vì chỉ số bị tụt làm bỏ sót phần tử đứng kế sau phần tử vừa xóa. Hãy tạo danh sách mới giữ lại các phần tử thỏa điều kiện.
::

::trap-alert{title="Vướng 3: Nhầm print() với return trong hàm và lỗi UnboundLocalError"}
Hàm chỉ có `print(...)` mà không có `return` sẽ trả về `None`; đem giá trị trả về đó đi cộng nhân sẽ văng lỗi `TypeError`. Ngoài ra, nếu trong hàm có lệnh gán `x = x + 1` trùng tên với biến toàn cục `x` bên ngoài mà thiếu `global x`, Python báo lỗi `UnboundLocalError`. Tốt nhất luôn truyền biến vào qua tham số và trả kết quả ra bằng `return`.
::

::trap-alert{title="Vướng 4: Nhầm phép chia // trên số âm và cố sửa trực tiếp ký tự của xâu str"}
Trong Python, `-7 // 3` bằng `-3` (làm tròn xuống $-\infty$), khác với thói quen cắt phần thập phân ra `-2`. Ngoài ra, xâu `str` là bất biến nên viết `s[0] = 'A'` sẽ lập tức báo lỗi `TypeError`; muốn đổi ký tự phải ghép tạo xâu mới bằng cắt lát.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng và môi trường thực hành Python cho Chương 4 Tin học 10.

### Khối Markdown và tương tác cần hỗ trợ

- **Các khối đã có sẵn trong Ahademy:**
  - GFM Table và Alert Callouts (`ComarkMarkdownRenderer`): Dùng cho bảng thứ tự ưu tiên toán tử, bảng phân loại 3 nhóm lỗi và cảnh báo bẫy `range()`.
  - `LogicTileSorterManipulative` (`interactive-lab.ts`): Phù hợp cho bài kéo thả phân loại 3 nhóm lỗi (SyntaxError / RuntimeError / LogicError) hoặc phân loại kiểu dữ liệu bất biến / khả biến.
  - Plain `<pre>` code block hiện tại: Chưa có tô màu cú pháp Python, chưa có số dòng, nút sao chép và đánh dấu dòng lỗi; cần nâng cấp khẩn cấp vì Python phụ thuộc tuyệt đối vào khoảng trắng thụt lề.
- **Các khối cần xây mới hoặc nâng cấp:**
  - **Nâng cấp code block `python` [Ưu tiên P0, Nâng cấp]:** Thêm syntax highlight, line numbers, highlight lines, copy button và indent guides để chỉ rõ dòng lỗi (ví dụ dòng `return` thụt sai).
  - **`code-trace` [Ưu tiên P0, Xây mới]:** Bộ truy vết chạy tay từng dòng cho phép bấm "Bước tiếp" / "Bước lùi", cập nhật bảng biến cục bộ/toàn cục, hiển thị tham chiếu `list` trong Heap và luồng xuất `stdout`.
  - **`py-sandbox` [Ưu tiên P0, Xây mới]:** Thực thi Python trên trình duyệt bằng Pyodide WASM trong Web Worker riêng (timeout 3000 ms chống `while True:`), hỗ trợ nhập `stdin` mẫu, chạy test cases và dịch thông báo Traceback phổ biến sang tiếng Việt.
  - **`flowchart-block` [Ưu tiên P1, Xây mới]:** Vẽ lưu đồ thuật toán chuẩn hình học (Elip Bắt đầu/Kết thúc, Hình bình hành Nhập/Xuất, Hình chữ nhật Xử lý, Hình thoi Điều kiện rẽ nhánh Đúng/Sai).

````markdown
```python title="kiem_tra_nguyen_to.py" showLineNumbers highlight="4,6"
import math

def la_nguyen_to(n):
    if n < 2:
        return False
    for i in range(2, math.isqrt(n) + 1):
        if n % i == 0:
            return False
    return True
```
````

````markdown
```code-trace
{
  "language": "python",
  "code": "a = [2, 4, 6]\nb = a\nb.append(8)\nprint(len(a), a[-1])",
  "steps": [
    { "line": 1, "vars": { "a": "ref#1" }, "heap": { "ref#1": [2, 4, 6] }, "stdout": "" },
    { "line": 2, "vars": { "a": "ref#1", "b": "ref#1" }, "heap": { "ref#1": [2, 4, 6] }, "stdout": "", "note": "b và a cùng trỏ vào ref#1" },
    { "line": 3, "vars": { "a": "ref#1", "b": "ref#1" }, "heap": { "ref#1": [2, 4, 6, 8] }, "stdout": "" },
    { "line": 4, "vars": { "a": "ref#1", "b": "ref#1" }, "heap": { "ref#1": [2, 4, 6, 8] }, "stdout": "4 8" }
  ]
}
```
````

````markdown
```py-sandbox
{
  "starterCode": "n = int(input())\ns = 0\nfor i in range(1, n + 1):\n    if i % 2 == 0:\n        s += i\nprint(s)",
  "tests": [
    { "input": "6", "expected": "12" },
    { "input": "1", "expected": "0" },
    { "input": "10", "expected": "30" }
  ],
  "timeoutMs": 3000
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | Đọc hiểu mã Python ở Phần I (trong 24 câu chung) và nền tảng cho 2 câu Phần II nhánh CS | NB đến VD | Cấu trúc dữ liệu và thuật toán tìm kiếm/sắp xếp lớp 11, Học máy lớp 12 |
| HSG Tin học (Trường/Tỉnh) | Số học cơ bản, xử lý xâu và mảng 1 chiều ở Câu 1 (bài gỡ điểm) | TH đến VDC | Chuyển đổi tư duy sang C++ và thuật toán tối ưu |
| ĐGNL (TSA, HSA) | Đọc lưu đồ hoặc mã giả tìm giá trị biến đầu ra sau vòng lặp | TH đến VD | Tư duy thuật toán và giải quyết vấn đề |

- **Khung sinh đề biến thể:**
  - **Đọc mã đoán kết quả (Trace-to-Output, 30%):** Truy vết `range`, slicing, `list`, `str` và hàm không cần máy tính.
  - **Điền khuyết khung mã (Fill-in-the-Blank / Parsons Problem, 25%):** Sắp xếp dòng lệnh hoặc điền đúng điều kiện vòng lặp.
  - **Săn lỗi và phản biện Đúng/Sai (Debug & True/False, 25%):** Đoạn mã 10 đến 20 dòng cài sẵn 1 lỗi tinh vi (off-by-one, thụt lề, `m = 0`, `b = a`) kèm 4 mệnh đề Đúng/Sai.
  - **Lập trình chấm test tự động (Coding Judge, 20%):** Chấm qua test công khai và test biên ẩn ($n = 0$, danh sách rỗng, chuỗi nhiều khoảng trắng, số âm).

### Điểm mù kỹ thuật cần lưu ý

1. **Lazy-load Pyodide trong `py-sandbox`:** Tránh làm nặng tốc độ mở bài học ban đầu cho học sinh chỉ đọc lý thuyết trên điện thoại.
2. **Chống treo tab khi học sinh viết vòng lặp vô hạn:** Bắt buộc chạy trình thông dịch Python trong một Web Worker tách biệt và có cơ chế `worker.terminate()` sau 3 giây kèm nút "Dừng chương trình".
3. **Việt hóa thông báo Traceback phổ biến:** Ánh xạ tối thiểu 15 lỗi thường gặp (`IndexError`, `TypeError`, `IndentationError`, `UnboundLocalError`...) sang giải thích tiếng Việt ngắn gọn kèm gợi ý dòng nghi vấn.
4. **Tách test mẫu công khai và test biên ẩn:** Mỗi bài tập code nên có 2 test mẫu công khai và 5 test biên ẩn (1 phần tử, chuỗi toàn khoảng trắng, giá trị âm, phần tử trùng) kèm gợi ý hướng kiểm tra khi sai.
5. **Giữ chuẩn thụt lề khi xem trên màn hình nhỏ:** Dùng phông chữ đơn cách nhất quán, không tự động ngắt dòng (wrap) làm vỡ trực giác thụt lề của Python mà dùng thanh cuộn ngang gọn gàng, đồng thời giữ nguyên khoảng trắng khi bấm nút Sao chép.
