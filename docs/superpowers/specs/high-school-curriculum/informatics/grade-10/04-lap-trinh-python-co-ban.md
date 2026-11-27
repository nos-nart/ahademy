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

# Lập trình Python cơ bản và giải quyết vấn đề

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Lập trình không phải là học thuộc cú pháp một ngôn ngữ cụ thể mà là năng lực phân rã một bài toán thực tế thành trạng thái dữ liệu (biến, danh sách, xâu) và các bước biến đổi trạng thái xác định (tuần tự, rẽ nhánh, lặp, hàm). Chương trình Python lớp 10 rèn luyện mô hình tư duy máy tính (Computational Thinking): biết dự đoán chính xác từng biến đổi trong bộ nhớ khi chạy từng dòng lệnh, biết tách bài toán lớn thành hàm nhỏ có tham số và giá trị trả về, và biết gỡ lỗi có hệ thống thay vì sửa mò.

### Giải thích trực quan (ELI5)
Hãy coi bộ nhớ máy tính như một dãy hộp có dán nhãn (biến). Lệnh gán `x = x + 1` không phải là một phương trình toán học vô nghiệm mà là hành động mở hộp `x`, lấy số bên trong cộng thêm 1, rồi cất số mới trở lại hộp `x`. Vòng lặp `for` giống như việc đếm từng phong bì trong khay có sẵn số lượng; vòng lặp `while` giống như việc tiếp tục đổ nước vào bình cho tới khi vạch nước chạm mốc đầy. Còn hàm (`def`) giống như một cỗ máy đóng gói sẵn: bạn đưa nguyên liệu vào qua tham số, cỗ máy xử lý độc lập bên trong rồi trả sản phẩm ra qua `return`.

### Điểm chạm thực tế
Từ những kịch bản đơn giản như tự động chuẩn hóa họ tên học sinh trong bảng điểm, lọc danh sách số điện thoại hợp lệ, tính tiền điện bậc thang, cho đến việc tiền xử lý dữ liệu và huấn luyện mô hình AI ở lớp 12, tất cả đều sử dụng trực tiếp cấu trúc rẽ nhánh, vòng lặp, thao tác xâu `str`, danh sách `list` và hàm trong Python.

### Phân hóa định hướng CS và ICT
- **Định hướng CS.** Chương này là bệ phóng bắt buộc. Học sinh phải thành thạo mô hình bộ nhớ (tham chiếu đối tượng khả biến `list` vs bất biến `int`/`str`), phạm vi biến cục bộ và toàn cục, phân tích vòng lặp lồng nhau và khả năng đọc mã chuyển đổi tương đương sang C++ nếu tham gia đội tuyển HSG Tin học.
- **Định hướng ICT.** Trọng tâm là đọc hiểu kịch bản ngắn, xử lý văn bản và bảng dữ liệu cơ bản bằng `list` và `str`, biết gọi hàm có sẵn và kiểm thử dữ liệu đầu vào hợp lệ để phục vụ làm dự án số.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Dạy Python chuẩn mực theo tiến trình chặt chẽ: biến và phép gán, biểu thức, `if-elif-else`, `for` với `range()`, `while`, kiểu `list`, kiểu `str` (nhấn mạnh `split()`, `join()`, `find()`), hàm `def` (phân biệt tham số, đối số, biến cục bộ/toàn cục) và một bài riêng về nhận diện lỗi (SyntaxError, RuntimeError, LogicError) cùng kiểm thử chương trình.
- **Chân trời sáng tạo (CTST).** Đưa tư duy thiết kế thuật toán bằng lưu đồ và mã giả đi kèm Python, có thêm ví dụ trực quan về danh sách 2 chiều đơn giản và bài tập thực hành phân tích lỗi chạy thử từng bước.
- **Cánh diều (CD).** Chú trọng kỹ thuật chia để trị bằng hàm (modularization), phân tách rõ thủ tục không trả về giá trị (`None`) và hàm có `return`, có mục thực hành gỡ lỗi bằng cách chèn câu lệnh in trạng thái và kiểm thử bộ dữ liệu biên.

### Mục tiêu học sinh cần đạt
- Biết thứ tự ưu tiên toán tử số học (`**`, `*`, `/`, `//`, `%`, `+`, `-`) và logic (`not`, `and`, `or`), đặc biệt là phép chia lấy nguyên `//` và lấy dư `%` trên số âm trong Python.
- Đọc hiểu và truy vết chính xác kết quả đầu ra của đoạn mã chứa `if-elif-else`, `for`, `while`, `break`, `continue`, cắt lát (slicing) trên `str` và `list`.
- Viết được hàm hoàn chỉnh có `return`, hiểu rạch ròi phạm vi biến cục bộ, toàn cục và tác dụng phụ khi truyền `list` vào hàm.
- Phân loại đúng 3 nhóm lỗi chương trình (lỗi cú pháp, lỗi thực thi ngoại lệ, lỗi ngữ nghĩa/logic) và thiết kế bộ test case phủ trường hợp biên để phát hiện lỗi.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Biểu thức, kiểu dữ liệu và nhập xuất cơ bản
- **Dạng 1.1: Tính giá trị biểu thức số học và logic (NB/TH).** Dấu hiệu nhận biết là yêu cầu tính kết quả của biểu thức chứa `//`, `%`, `**`, toán tử so sánh chuỗi `1 < x <= 5` và ép kiểu `int()`, `float()`, `str()`.
- **Dạng 1.2: Đọc dữ liệu nhiều giá trị trên một dòng và định dạng đầu ra (TH).** Dấu hiệu nhận biết là thao tác `input().split()`, `map(int, ...)` và in với tham số `sep`, `end` của `print()`.

### Dạng 2: Cấu trúc rẽ nhánh (`if`, `elif`, `else`)
- **Dạng 2.1: Bài toán phân loại bậc thang và kiểm tra điều kiện hình học/số học (NB/TH).** Dấu hiệu nhận biết là bài tính tiền điện, xếp loại học lực, kiểm tra năm nhuận, kiểm tra 3 cạnh tam giác.
- **Dạng 2.2: Truy vết rẽ nhánh lồng nhau và điều kiện ngắn mạch (short-circuit) (TH/VD).** Dấu hiệu nhận biết là chuỗi `if` độc lập đặt liên tiếp so với `if-elif-else`, hoặc biểu thức `x != 0 and 10 / x > 2`.

### Dạng 3: Cấu trúc lặp (`for`, `while`) và bài toán số học
- **Dạng 3.1: Tổng tích lũy, đếm điều kiện, tìm min/max qua một lượt duyệt (TH).** Dấu hiệu nhận biết là biến tích lũy `s = 0`, `cnt = 0` cập nhật bên trong vòng lặp.
- **Dạng 3.2: Tách chữ số, đảo số, kiểm tra số nguyên tố, ước chung lớn nhất (TH/VD).** Dấu hiệu nhận biết là vòng lặp `while n > 0` kết hợp `n % 10` và `n //= 10`, hoặc vòng lặp kiểm tra ước tới $\sqrt{n}$.
- **Dạng 3.3: Vòng lặp lồng nhau và ảnh hưởng của `break` / `continue` (VD).** Dấu hiệu nhận biết là hai vòng `for` lồng nhau in hình, đếm cặp chỉ số $(i, j)$ thỏa mãn điều kiện, hoặc câu hỏi Phần II yêu cầu xác định giá trị biến sau vòng lặp có `break`.

### Dạng 4: Kiểu xâu ký tự (`str`) và kiểu danh sách (`list`)
- **Dạng 4.1: Chỉ số dương, chỉ số âm và cắt lát `s[start:stop:step]` (TH).** Dấu hiệu nhận biết là biểu thức cắt xâu đảo ngược `s[::-1]`, bước nhảy âm hoặc chỉ số âm `a[-1]`.
- **Dạng 4.2: Chuẩn hóa xâu, tách từ và đếm tần suất (TH/VD).** Dấu hiệu nhận biết là dùng `split()`, `join()`, `strip()`, `replace()`, `find()`, đếm số từ, kiểm tra xâu đối xứng (palindrome), mã hóa Caesar.
- **Dạng 4.3: Biến đổi danh sách, thêm/xóa phần tử và bẫy tham chiếu (VD/VDC).** Dấu hiệu nhận biết là lệnh `append()`, `insert()`, `pop()`, `remove()`, `b = a` vs `b = a.copy()`, hoặc xóa phần tử ngay trong lúc đang duyệt danh sách.

### Dạng 5: Hàm (`def`), phạm vi biến và gỡ lỗi chương trình
- **Dạng 5.1: Truy vết hàm có tham số, giá trị trả về và hàm gọi nhau (TH/VD).** Dấu hiệu nhận biết là phân biệt hàm in kết quả bằng `print()` (trả về `None`) với hàm trả kết quả qua `return`, hoặc biến cục bộ trùng tên biến toàn cục.
- **Dạng 5.2: Phân tích lỗi và sửa lỗi đoạn mã (VD/VDC).** Dấu hiệu nhận biết là dạng đề cho sẵn đoạn mã Python 10 đến 20 dòng kèm 4 phát biểu Đúng/Sai về kết quả chạy, ngoại lệ xảy ra hoặc cách sửa lỗi.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán kinh điển: **Cho danh sách `a` gồm $n$ số nguyên dương ($n \le 10^5$). Hãy kiểm tra số lượng số nguyên tố có trong danh sách, hoặc tìm cặp hai phần tử khác vị trí trong danh sách có tổng bằng $S$ cho trước.** Ta minh họa trên bài toán con tiêu biểu lớp 10: **Kiểm tra một số nguyên dương $n$ có phải là số nguyên tố không, và mở rộng đếm số nguyên tố trong danh sách.**

### Cách 1: Duyệt vét cạn theo đúng định nghĩa (O(n) cho một số)
- **Đoạn mã minh họa.**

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

- **Khi nào dùng.** Khi học sinh mới làm quen vòng lặp, cần đối chiếu trực tiếp với định nghĩa toán học "số nguyên tố chỉ có đúng 2 ước dương là 1 và chính nó".
- **Ưu điểm.** Rất dễ hiểu, hầu như không mắc lỗi điều kiện biên với $n = 0, 1, 2$.
- **Giới hạn dễ sai.** Quá chậm khi $n = 10^9$ hoặc khi phải kiểm tra $10^4$ số trong danh sách (chạy quá thời gian cho phép TLE).

### Cách 2: Tối ưu toán học bằng chặn trên căn bậc hai và thoát sớm ($O(\sqrt{n})$)
- **Đoạn mã minh họa.**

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

- **Khi nào dùng.** Cách chuẩn mực cho mọi bài kiểm tra học kỳ, đề thi THPT phần CS và bài toán cơ bản HSG khi $n \le 10^{12}$.
- **Ưu điểm.** Nếu $n = a \times b$ thì ít nhất một trong hai thừa số không vượt quá $\sqrt{n}$. Giảm từ $10^9$ phép chia xuống tối đa $31622$ phép chia, và thoát ngay khi gặp ước đầu tiên. Dùng `math.isqrt(n)` tránh sai số dấu phẩy động của `int(n ** 0.5)`.
- **Giới hạn dễ sai.** Quên cộng 1 trong `range(2, gioi_han + 1)` khiến số chính phương của số nguyên tố (như $n = 4, 9, 25, 49$) bị nhận nhầm thành số nguyên tố.

### Cách 3: Truy vết tay kết hợp kiểm chứng bằng bất biến (khi giải bài toán đọc hiểu mã nguồn đề thi)
- **Phương pháp.** Thay vì chạy mù từng bước cho $n = 100$, học sinh thử trên 4 giá trị biên nhỏ ($n = 1, 2, 4, 9$) để dò lỗi `range` và lỗi khởi tạo, đồng thời xác định **bất biến vòng lặp** (sau bước $i$, mọi số từ $2$ đến $i$ đều không chia hết cho $n$).
- **Khi nào dùng.** Khi làm câu hỏi Phần II Đúng/Sai dạng "Cho đoạn mã kiểm tra số nguyên tố của một học sinh viết, xác định đoạn mã chạy đúng với mọi $n$ hay sai ở trường hợp nào".
- **Ưu điểm.** Phát hiện ngay lỗi `range(2, int(n**0.5))` bị sai ở $n = 4$ và $n = 9$ chỉ trong 15 giây mà không cần chạy máy.
- **Giới hạn dễ sai.** Chỉ thử số đẹp (như $n = 7$ hoặc $n = 12$) mà bỏ qua số biên $n = 1, 2$ và số chính phương $n = 4, 9$.

## 4. Các bẫy đề thi kinh điển

1. **Lỗi lệch một đơn vị (Off-by-one) của `range(a, b)`.** Hàm `range(a, b)` sinh dãy số từ `a` đến `b - 1`, không bao gồm `b`. Học sinh viết `for i in range(1, n)` để tính tổng từ $1$ đến $n$ sẽ luôn thiếu số hạng cuối `n`.
2. **Bẫy tham chiếu danh sách khả biến (Mutable List Aliasing).** Khi viết `b = a`, cả `a` và `b` cùng trỏ tới một vùng nhớ danh sách duy nhất. Thay đổi `b[0] = 99` sẽ làm `a[0]` cũng đổi thành `99`. Muốn sao chép độc lập phải viết `b = a.copy()` hoặc `b = a[:]`.
3. **Bẫy xóa phần tử của `list` ngay trong vòng lặp `for`.** Viết `for x in a: if x % 2 == 0: a.remove(x)` sẽ bỏ sót phần tử chẵn đứng ngay sau phần tử vừa xóa vì các chỉ số phía sau bị dịch sang trái trong khi bộ lặp vẫn tăng chỉ số lên 1.
4. **Nhầm `print()` với `return` trong hàm.** Nếu định nghĩa `def tong(a, b): print(a + b)` rồi gọi `kq = tong(3, 4) * 2`, chương trình báo lỗi `TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'` vì hàm không có `return` sẽ trả về `None`.
5. **Lỗi sửa biến toàn cục trong hàm mà không khai báo `global` (`UnboundLocalError`).** Một hàm có thể đọc biến toàn cục `x`, nhưng nếu trong thân hàm xuất hiện dòng `x = x + 1` mà không có `global x`, Python coi `x` là biến cục bộ trên toàn bộ hàm và báo lỗi tham chiếu trước khi gán.
6. **Bẫy phép chia `//` và `%` với số âm cùng tính bất biến của xâu `str`.** Trong Python, `-7 // 3` bằng `-3` (làm tròn xuống $-\infty$), khác với C++ ra `-2` (làm tròn về 0). Ngoài ra, viết `s[0] = 'A'` trên xâu `str` sẽ gây `TypeError` vì xâu trong Python là bất biến.
7. **Bẫy `=` (phép gán) với `==` (phép so sánh), `is` với `==`, và thụt lề (`IndentationError`).** Trong câu hỏi Đúng/Sai, chỉ một dòng `return True` thụt sai vào bên trong vòng lặp `for` sẽ khiến hàm kết luận ngay sau lần lặp đầu tiên.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Cấu trúc 3 khung song hành (Ý tưởng thuật toán, Mã Python có số dòng, Bảng truy vết bộ nhớ).** Không bao giờ đưa một khối mã dài rồi chỉ viết một dòng kết quả cuối. Mỗi ví dụ vòng lặp hoặc hàm phải chỉ rõ giá trị biến thay đổi ở từng vòng lặp.
2. **Mục "Chẩn đoán lỗi trước khi chạy" (Predict-Run-Inspect).** Yêu cầu học sinh tự đoán đầu ra của một đoạn mã 6 dòng có cài bẫy (ví dụ `b = a` hoặc thụt lề sai) trước khi mở đáp án hoặc bấm chạy trên trình duyệt.
3. **Sơ đồ hộp và mũi tên cho bộ nhớ `list`.** Khi giải thích `b = a` so với `b = a.copy()`, dùng sơ đồ hai nhãn tên trỏ vào cùng một mảng ô nhớ so với hai mảng ô nhớ tách biệt.
4. **Cầu nối song ngữ Python và C++ dạng tab tùy chọn cho học sinh định hướng HSG.** Giữ Python làm mặc định theo chuẩn GDPT 2018, bổ sung tab phụ chú thích nhanh sự khác biệt với C++ (ví dụ `//` trên số âm, mảng cố định vs `list`, truyền tham trị vs tham chiếu).

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **Plain `<pre>` code block (`ComarkMarkdownRenderer`).** Hiện chỉ in chữ thô đơn sắc, **chưa có tô màu cú pháp Python, chưa có số dòng, chưa có nút sao chép, chưa đánh dấu được dòng bị lỗi**. Điều này gây khó đọc nghiêm trọng vì Python phụ thuộc tuyệt đối vào khoảng trắng thụt lề.
- **GFM Table và Alert Callouts.** Dùng cho bảng toán tử, bảng phân loại 3 nhóm lỗi và cảnh báo bẫy `range()`.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Có thể dùng ngay cho bài tập phân loại lỗi SyntaxError / RuntimeError / LogicError hoặc phân loại kiểu dữ liệu bất biến / khả biến.

### Các khối cần xây mới hoặc nâng cấp
- **Nâng cấp code block chuẩn (`python` với syntax highlight, line numbers, highlight lines, copy button, diff) [Ưu tiên P0, Nâng cấp].** Bắt buộc để chỉ rõ chính xác "Lỗi nằm ở dòng 5" và hiển thị đường gióng thụt lề (indent guides) cho Python.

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

- **`code-trace` (Bộ truy vết chạy tay từng dòng) [Ưu tiên P0, Xây mới].** Cho phép học sinh bấm "Bước tiếp" / "Bước lùi", tô sáng dòng lệnh đang thực thi, cập nhật bảng biến cục bộ/toàn cục, hiển thị khung tham chiếu `list` trong vùng Heap và luồng xuất `stdout`.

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

- **`py-sandbox` (Thực thi Python trên trình duyệt bằng Pyodide WASM) [Ưu tiên P0, Xây mới].** Cho phép học sinh sửa trực tiếp đoạn mã ngay trong bài học, nhập `stdin` mẫu, chạy bộ kiểm thử (test cases) với giới hạn thời gian chống vòng lặp vô hạn (`Web Worker` timeout 3 giây) và dịch thông báo lỗi Traceback phổ biến sang giải thích tiếng Việt dễ hiểu.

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

- **`flowchart-block` [Ưu tiên P1, Xây mới].** Vẽ lưu đồ thuật toán chuẩn khối hình học (Bắt đầu/Kết thúc, Nhập/Xuất, Xử lý, Điều kiện hình thoi rẽ nhánh Đúng/Sai) mà `cs-graph` hiện tại không vẽ được.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Dạng đọc mã đoán kết quả (Trace-to-Output, 30%).** Rèn kỹ năng truy vết `range`, slicing, `list`, `str` và hàm không cần máy tính.
- **Dạng điền khuyết vào khung mã (Fill-in-the-Blank / Parsons Problem, 25%).** Cho sẵn khung thuật toán, học sinh sắp xếp dòng lệnh hoặc điền đúng điều kiện vòng lặp để tránh quá tải cú pháp ở giai đoạn mới học.
- **Dạng săn lỗi và phản biện Đúng/Sai (Debug & True/False, 25%).** Cho đoạn mã có cài sẵn 1 lỗi tinh vi (off-by-one, quên khởi tạo, sai thụt lề), kèm 4 mệnh đề Đúng/Sai đánh giá hành vi trên các bộ dữ liệu đầu vào khác nhau.
- **Dạng lập trình chấm test tự động (Coding Judge, 20%).** Đề xuất bài toán có giới hạn $n$ và chấm trên nhiều test biên ($n = 0$, danh sách rỗng, chuỗi nhiều dấu cách thừa, số âm).

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học.** Trực tiếp cung cấp năng lực đọc hiểu mã Python ở Phần I và là điều kiện tiên quyết cho 2 câu Phần II nhánh Khoa học máy tính (CS) khi phân tích thuật toán tìm kiếm, sắp xếp hoặc hàm xử lý danh sách.
- **Kỳ thi HSG Tin học (cấp trường, cấp tỉnh).** Toàn bộ kiến thức số học cơ bản, xử lý xâu và mảng 1 chiều ở chương này là bài Câu 1 (bài gỡ điểm) trong hầu hết các đề HSG Tin học THPT.
- **Kỳ thi ĐGNL (TSA, HSA).** Xuất hiện trong các câu hỏi tư duy thuật toán dạng đọc lưu đồ hoặc mã giả (pseudocode) tìm giá trị biến đầu ra sau vòng lặp.

## 8. Những điểm có thể đang bỏ sót

1. **Học sinh bị "hẫng" khi phải chạy mã trên trình duyệt mà không có máy tính.** Không có `py-sandbox` tích hợp (chạy bằng Pyodide trong Web Worker) khiến học sinh chỉ đọc mã thụ động như đọc văn bản, không tự trải nghiệm cảm giác sửa dòng 4 và thấy kết quả đổi ngay lập tức. Cần tải lười (lazy-load) gói Pyodide để không làm nặng thời gian mở trang ban đầu.
2. **Bảo vệ trình duyệt khỏi vòng lặp vô hạn `while True:`.** Nếu triển khai `py-sandbox` trên luồng chính (main thread), một vòng lặp quên tăng biến `i += 1` của học sinh sẽ treo cứng toàn bộ tab trình duyệt. Bắt buộc chạy trình thông dịch Python trong một Web Worker riêng biệt và có cơ chế `worker.terminate()` sau 3 giây kèm nút "Dừng chương trình".
3. **Thông báo lỗi tiếng Anh gây nản lòng cho học sinh lớp 10.** Khi gặp `IndexError: list index out of range` hoặc `TypeError: 'str' object does not support item assignment`, học sinh mới học rất dễ bỏ cuộc. Sandbox nên có lớp ánh xạ 15 lỗi Python phổ biến sang giải thích ngắn bằng tiếng Việt kèm gợi ý dòng nghi vấn.
4. **Khoảng trống về bộ test case biên khi dạy kiểm thử.** SGK có bài kiểm thử nhưng ít học sinh biết cách tự nghĩ test khó. Mỗi bài tập lập trình cần tách công khai 2 test mẫu và ẩn 5 test biên (danh sách 1 phần tử, chuỗi toàn khoảng trắng, giá trị âm, phần tử trùng nhau) có phản hồi gợi ý khi sai mà không lộ hết đáp án.
5. **Thụt lề vỡ khi sao chép mã từ Markdown hoặc xem trên điện thoại.** Trình render code cần dùng phông chữ đơn cách (monospace) nhất quán, tắt tự động ngắt dòng phá cấu trúc thụt lề (cho phép cuộn ngang gọn gàng) và giữ nguyên chính xác khoảng trắng khi bấm nút Sao chép.
