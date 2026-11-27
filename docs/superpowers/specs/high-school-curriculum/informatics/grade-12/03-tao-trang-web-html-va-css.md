---
topicId: inf-12-03-tao-trang-web-html-va-css
subject: informatics
grade: 12
chapterNumber: 3
title: Tạo trang web với HTML và CSS
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 4: Giải quyết vấn đề với sự trợ giúp của máy tính, Tạo trang web với HTML và CSS)
  - Chân trời sáng tạo (Chủ đề F: Giải quyết vấn đề với sự trợ giúp của máy tính, Tạo trang web)
  - Cánh diều (Chủ đề F: Giải quyết vấn đề với sự trợ giúp của máy tính, HTML và CSS)
examWeight: "THPT Tin học: 22-30% (tỷ trọng cao nhất đề thi THPT Tin học: 5-7 câu Phần I và gần như chắc chắn 1 câu Phần II chung bắt buộc = 1,0 điểm về đọc hiểu, dự đoán hiển thị và sửa mã HTML/CSS)"
estimatedStudyHours: 22
prerequisites:
  - inf-10-03-thiet-ke-do-hoa-so
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
unlocks:
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Tạo trang web với HTML và CSS

## 1. Bắt đầu nhẹ nhàng: Vì sao HTML và CSS là phần "dễ ăn điểm" nhất đề thi Tin học?

Với tỷ trọng từ 22% đến 30% tổng số điểm (gồm 5 đến 7 câu Phần I và gần như chắc chắn 1 câu Phần II chung bắt buộc cho cả nhánh CS lẫn ICT), HTML và CSS chính là chương quan trọng nhất của kỳ thi Tốt nghiệp THPT môn Tin học. Nghe đến viết mã trang web, nhiều bạn lo lắng phải nhớ hàng trăm tên thẻ và thuộc tính tiếng Anh khó thuộc. Thực ra, HTML và CSS trực quan hơn rất nhiều so với lập trình thuật toán, vì mọi dòng mã em gõ đều đại diện cho một thứ em nhìn thấy ngay bằng mắt trên màn hình!

Hãy hình dung việc xây một trang web giống hệt việc **xây và trang trí một ngôi nhà**:

- **HTML là phần khung gạch và sơ đồ công năng từng căn phòng:** Thẻ nào là tiêu đề lớn (`<h1>`), đoạn văn (`<p>`), danh sách (`<ul>`), bảng biểu (`<table>`), khung ảnh (`<img>`), cửa nối sang phòng khác (`<a>`) hay hòm thư góp ý (`<form>`). HTML chỉ trả lời câu hỏi *"Cái này là cái gì?"*, không lo chuyện sơn màu hay căn lề.
- **CSS là phần nội thất, màu sơn và cách sắp xếp đồ đạc:** Sơn chữ màu gì (`color`), khoảng đệm bên trong khung (`padding`), viền khung (`border`), khoảng cách đẩy các khối ra xa nhau (`margin`), hay xếp các thẻ bài nằm ngang hàng (`display: flex`). Tách riêng HTML và CSS giúp em đổi toàn bộ giao diện từ sáng sang tối hay từ máy tính sang điện thoại chỉ bằng một tệp CSS mà không phải đập xây lại khung HTML.

Và điểm thú vị nhất của CSS nằm ở chữ **Cascading (Xếp tầng)**: khi nhiều quy tắc CSS cùng đòi tô màu cho một dòng chữ, trình duyệt không hề chọn ngẫu nhiên mà có một bảng chấm điểm công bằng tuyệt đối. Chỉ cần nắm vững 4 dạng bài dưới đây, em sẽ đọc mã HTML/CSS đến đâu là thấy ngay giao diện hiện ra trong đầu đến đó.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy chuẩn HTML5 và CSS3 cho cả nhánh CS và ICT, chỉ khác ở cách nhấn mạnh:

- **Kết nối tri thức với cuộc sống (KNTT):** Dạy cực kỳ bài bản từ cấu trúc HTML5, định dạng văn bản, danh sách, bảng (`rowspan`/`colspan`), liên kết (đường dẫn tương đối `../`, liên kết nội bộ `#id`), đa phương tiện (`img`, `audio`, `video`, `iframe`), biểu mẫu (`form`, `input`, `radio`, `checkbox`, `label`), 3 cách khai báo CSS, bộ chọn tổ hợp và giả lớp (`>`, `+`, `~`, `[attr]`, `:hover`), Box Model và thứ tự ưu tiên CSS.
- **Chân trời sáng tạo (CTST):** Nhấn mạnh các thẻ ngữ nghĩa HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) gắn với dự án trang web tĩnh và bố cục chia cột bằng CSS.
- **Cánh diều (CD):** Nhấn mạnh phân loại phần tử khối (`block`) với nội tuyến (`inline`), thuộc tính `display`, `margin`/`padding`/`border`, bảng, biểu mẫu và bài tập tìm lỗi thiếu thẻ đóng hoặc sai đường dẫn.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dạng bài dưới đây nối trực tiếp đoạn mã nguồn với cách trình duyệt thật suy nghĩ và vẽ ra màn hình. Em hãy đọc kỹ phần gốc vấn đề trước rồi tự nháp câu trả lời cho 3 ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Cấu trúc HTML5, khối vs nội tuyến và Bảng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tài liệu HTML được trình duyệt đọc và dựng thành một **cây phân cấp (DOM Tree)** gồm thẻ gốc `<html>` chia thành hai nhánh lớn: `<head>` (chứa thông tin cấu hình ẩn như `<meta charset="UTF-8">`, `<title>`, `<link>` nối CSS) và `<body>` (chứa toàn bộ nội dung hiển thị ra màn hình).

Khi vẽ các thẻ trong `<body>`, trình duyệt chia chúng thành hai tính cách tự nhiên:
- **Phần tử khối (`block`, như `<h1>`, `<p>`, `<div>`, `<ul>`, `<table>`):** Luôn chiếm trọn một hàng ngang riêng, tự động đẩy phần tử tiếp theo xuống dòng mới, và cho phép chỉnh `width`, `height`, `margin` theo cả bốn phía.
- **Phần tử nội tuyến (`inline`, như `<span>`, `<a>`, `<strong>`, `<em>`):** Nằm nối tiếp nhau trên cùng một dòng như những từ trong câu văn, chỉ rộng vừa khít nội dung bên trong và **phớt lờ** thuộc tính `width`, `height` (muốn chỉnh kích thước phải đổi sang `display: inline-block` hoặc `block`).

Còn với bảng `<table>`, nguyên tắc vàng để không bao giờ viết lệch cột khi gộp ô (`colspan`, `rowspan`) là **đếm đủ tổng số ô quy đổi trên mỗi hàng**: một ô có `rowspan="2"` ở hàng 1 sẽ chiếm sẵn 1 chỗ ở hàng 2, nên hàng 2 phải khai báo bớt đi 1 thẻ `<td>`.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xét đoạn mã HTML sau nằm trong `<body>`:
```html
<h2>Thông báo</h2>
<p>Học sinh lớp <span>12A</span> nộp bài trước <strong>thứ Sáu</strong>.</p>
```
Khi trình duyệt hiển thị đoạn mã trên (chưa có CSS bổ sung), nội dung sẽ được chia thành mấy dòng độc lập? Những thẻ nào nằm chung trên một dòng?

**Cùng nghĩ trước khi làm.** Thẻ nào có tính chất `block` tự xuống dòng, và thẻ nào có tính chất `inline` đi tiếp trên cùng dòng?

:::step-walkthrough
::step{number="1" title="Phân loại từng thẻ theo tính chất block và inline"}
- `<h2>` và `<p>` là hai phần tử **khối (`block`)**, mỗi thẻ tạo một khối xuống dòng mới.
- `<span>` và `<strong>` nằm bên trong `<p>` đều là phần tử **nội tuyến (`inline`)**, nên không tự ngắt dòng.
::
::step{number="2" title="Chốt số dòng hiển thị"}
Nội dung hiển thị thành **2 dòng** (2 khối) riêng biệt: dòng 1 là `Thông báo`, dòng 2 là cả câu `Học sinh lớp 12A nộp bài trước thứ Sáu.` với chữ `thứ Sáu` in đậm nằm liền mạch trên cùng dòng.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Muốn tạo bảng thời khóa biểu gồm 3 cột (Tiết, Thứ 2, Thứ 3) và 2 hàng dữ liệu sao cho ô `"Chào cờ"` ở cột Thứ 2 gộp cả Tiết 1 và Tiết 2 thành một ô dọc (`rowspan="2"`), còn Tiết 1 Thứ 3 học Toán, Tiết 2 Thứ 3 học Văn:
```html
<table border="1">
  <tr>
    <td>Tiết 1</td>
    <td rowspan="2">Chào cờ</td>
    <td>Toán</td>
  </tr>
  <tr>
    <!-- Hàng 2 cần điền những thẻ <td> nào? -->
  </tr>
</table>
```
Hãy viết chính xác các thẻ `<td>` cần đặt vào hàng 2 để bảng thẳng 3 cột không bị lồi ra ngoài.

:::step-walkthrough
::step{number="1" title="Đếm số vị trí cột còn trống ở hàng 2"}
Bảng có 3 cột. Ở hàng 1, ô giữa (`Chào cờ`) đặt `rowspan="2"`, nghĩa là nó kéo dài xuống chiếm luôn **cột số 2** của hàng 2. Vì thế hàng 2 chỉ còn đúng 2 chỗ trống ở cột 1 (`Tiết 2`) và cột 3 (`Văn`).
::
::step{number="2" title="Viết chính xác cặp thẻ cho hàng 2"}
Hàng 2 chỉ được khai báo **2 thẻ `<td>`**:
```html
  <tr>
    <td>Tiết 2</td>
    <td>Văn</td>
  </tr>
```
Nếu lỡ viết đủ 3 thẻ `<td>`, ô thứ 3 sẽ bị đẩy lồi sang cột thứ 4 làm hỏng khung bảng.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thẻ <link rel=\"stylesheet\" href=\"style.css\"> và <title> phải đặt trong vùng nào của tài liệu HTML?"}
Cả hai đều là thông tin cấu hình và nạp tài nguyên của trang web chứ không phải nội dung văn bản hiển thị trực tiếp trong khung trình duyệt, nên bắt buộc đặt bên trong thẻ `<head>...</head>`. Lưu ý thẻ `<link>` là thẻ rỗng (không có `</link>`) và dùng thuộc tính `href` (không phải `src`).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai chuẩn THPT).** Xét đoạn mã HTML5 sau đây:
```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Câu lạc bộ Tin học</title>
  <link rel="stylesheet" href="css/main.css">
</head>
<body>
  <header>
    <h1>Chào mừng đến với CLB Tin học</h1>
  </header>
  <main>
    <p>Xem lịch sinh hoạt <span style="width: 200px; display: inline;">tại đây</span>.</p>
  </main>
</body>
</html>
```
Xét tính đúng sai của 4 phát biểu sau:
- a) Thẻ `<h1>` và `<p>` là các phần tử nội tuyến (`inline`), nên cụm `"tại đây"` sẽ nằm cùng một hàng ngang với `"Chào mừng đến với CLB Tin học"`.
- b) Thẻ `<link>` trong `<head>` khai báo đúng chuẩn để gắn tệp định dạng CSS ngoài nằm trong thư mục `css`.
- c) Thuộc tính `width: 200px` gắn trên thẻ `<span>` ở chế độ `display: inline` giúp ô chữ `"tại đây"` rộng cố định đúng 200 pixel.
- d) Các thẻ `<header>` và `<main>` là các thẻ ngữ nghĩa HTML5 giúp phân chia rõ cấu trúc vùng đầu trang và nội dung chính của trang web.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo chuẩn cây DOM và chế độ hiển thị"}
- **Ý a) Sai:** `<h1>`, `<p>`, `<header>`, `<main>` đều là phần tử **khối (`block`)**, tự động xuống dòng mới, nên `<h1>` và `<p>` nằm ở hai hàng khác nhau.
- **Ý b) Đúng:** `<link rel="stylesheet" href="css/main.css">` là cú pháp chuẩn xác đặt trong `<head>`.
- **Ý c) Sai:** Phần tử đang ở chế độ `display: inline` sẽ **bỏ qua** thuộc tính `width` và `height`; bề rộng của `<span>` vẫn chỉ co vừa khít hai chữ `"tại đây"` trừ khi đổi sang `inline-block` hoặc `block`.
- **Ý d) Đúng:** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>` là các thẻ ngữ nghĩa (Semantic HTML5) chuẩn GDPT 2018.
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh các lỗi chính tả thẻ hay bẫy"}
Khi đọc mã HTML trong đề thi, rà nhanh 4 điểm sau trong 10 giây:
1. `<meta charset="UTF-8">` có đúng chữ `charset` không?
2. `<link>` có đúng `rel="stylesheet"` và `href="..."` (không nhầm `src`) không?
3. Có thẻ rỗng nào (`<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`) bị viết nhầm thẻ đóng hay không?
4. Có thuộc tính `width`/`height`/`margin-top` nào đặt nhầm lên thẻ `inline` như `<span>`, `<a>` không?
::
:::

::::

::::problem-type-tab{title="Dạng 2: Đường dẫn liên kết và Biểu mẫu (<form>)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một trang web thật hiếm khi chỉ có một tệp duy nhất; ảnh, CSS và các trang con thường được sắp gọn vào các thư mục riêng. Để viết đường dẫn tương đối (`href` hoặc `src`) không bao giờ nhầm, em hãy tưởng tượng **mình đang đứng ngay tại tệp HTML hiện tại** và tìm đường đi bộ tới tệp đích:
- Đi thẳng xuống thư mục con bên cạnh: viết `ten_thu_muc/ten_tep`.
- Lùi ngược ra thư mục cha bên ngoài một cấp: viết `../`, lùi hai cấp viết `../../`.
- Nhảy tới một vị trí ngay trong cùng trang web: đặt `id="muc2"` ở thẻ đích và liên kết tới `href="#muc2"`.

Với biểu mẫu `<form>`, hai nút rất hay bị nhầm là `radio` (chọn duy nhất 1 trong nhóm) và `checkbox` (tích nhiều lựa chọn). Bí mật kỹ thuật của `radio` nằm ở thuộc tính **`name`**: trình duyệt chỉ coi các nút tròn thuộc cùng một nhóm "chọn 1 bỏ các nút còn lại" khi chúng có **giá trị `name` giống hệt nhau**! Còn thẻ `<label for="abc">` giúp khi người dùng bấm vào chữ nhãn cũng tự động tích trúng ô `<input id="abc">`.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một dự án web có cấu trúc thư mục như sau:
- Thư mục gốc `website/` chứa:
  - Tệp `index.html`
  - Thư mục `pages/` chứa tệp `gioithieu.html`
  - Thư mục `images/` chứa tệp `logo.png`

Hãy viết giá trị thuộc tính `src` đúng để chèn ảnh `logo.png` vào trong trang `index.html`, và viết giá trị `src` đúng để chèn chính ảnh `logo.png` đó vào trong trang `pages/gioithieu.html`.

**Cùng nghĩ trước khi làm.** Từ `index.html` đi tới `logo.png` có cần lùi thư mục không? Còn từ `pages/gioithieu.html` muốn sang `images/logo.png` thì phải đi thế nào?

:::step-walkthrough
::step{number="1" title="Đường dẫn xuất phát từ index.html"}
`index.html` và thư mục `images/` nằm ngay cùng cấp trong `website/`, nên từ `index.html` chỉ việc bước thẳng vào thư mục `images`:
`<img src="images/logo.png" alt="Logo trường">`
::
::step{number="2" title="Đường dẫn xuất phát từ pages/gioithieu.html"}
Đang đứng ở bên trong thư mục `pages/`, muốn sang `images/` phải lùi ngược ra thư mục cha `website/` một bước bằng `../`, rồi mới đi vào `images/logo.png`:
`<img src="../images/logo.png" alt="Logo trường">`
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một học sinh viết biểu mẫu chọn khối thi như sau:
```html
<form>
  <p>Chọn định hướng thi Tin học:</p>
  <input type="radio" id="cs" name="chon_cs" value="CS">
  <label for="cs">Khoa học máy tính (CS)</label>
  <input type="radio" id="ict" name="chon_ict" value="ICT">
  <label for="ict">Tin học ứng dụng (ICT)</label>
</form>
```
Khi mở trên trình duyệt, học sinh phát hiện một lỗi vô lý: người dùng có thể tích chọn **đồng thời cả hai** nút CS và ICT và không thể bỏ chọn được! Hãy chỉ ra lỗi trong đoạn mã trên và sửa lại cho đúng.

:::step-walkthrough
::step{number="1" title="Tìm nguyên nhân hai nút radio không loại trừ nhau"}
Nút thứ nhất đặt `name="chon_cs"`, còn nút thứ hai đặt `name="chon_ict"`. Vì khác giá trị `name`, trình duyệt hiểu đây là hai nhóm câu hỏi độc lập nhau chứ không phải 2 lựa chọn của cùng 1 câu hỏi!
::
::step{number="2" title="Sửa lại cùng một thuộc tính name chung"}
Đổi cả hai thẻ `<input type="radio">` về cùng một tên nhóm, ví dụ `name="dinh_huong"`:
```html
  <input type="radio" id="cs" name="dinh_huong" value="CS">
  <label for="cs">Khoa học máy tính (CS)</label>
  <input type="radio" id="ict" name="dinh_huong" value="ICT">
  <label for="ict">Tin học ứng dụng (ICT)</label>
```
Lúc này bấm chọn ICT thì nút CS sẽ tự động bỏ chọn ngay lập tức.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thuộc tính alt trên thẻ <img> ngoài việc hiện chữ khi ảnh lỗi còn có vai trò gì rất quan trọng?"}
Thuộc tính `alt` là văn bản thay thế giúp **trình đọc màn hình (Screen Reader)** đọc mô tả bức ảnh cho người khiếm thị (tiêu chuẩn trợ năng web), đồng thời giúp bộ máy tìm kiếm hiểu nội dung bức ảnh.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét đoạn mã `<form>` đăng ký tham gia câu lạc bộ:
```html
<form action="/dangky" method="post">
  <label for="hoten">Họ và tên:</label>
  <input type="text" id="hoten" name="fullname" required>

  <p>Sở thích (chọn nhiều):</p>
  <input type="checkbox" id="laptrinh" name="sothich" value="code">
  <label for="code">Lập trình</label>
  <input type="checkbox" id="thietke" name="sothich" value="design">
  <label for="thietke">Thiết kế đồ họa</label>

  <button type="submit">Gửi đăng ký</button>
</form>
```
Hãy phân tích đoạn mã trên qua hai góc nhìn: khả năng dùng của người dùng (trợ năng và tương tác) và luồng dữ liệu gửi đi khi bấm nút Gửi.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra liên kết nhãn, trợ năng và sửa lỗi tinh vi"}
Đoạn mã trên có một lỗi nhỏ rất dễ bị bỏ qua ở dòng `<label for="code">Lập trình</label>`:
- Ô kiểm có `id="laptrinh"` nhưng thẻ `<label>` lại ghi `for="code"` (nhầm với `value="code"`). Vì `for` phải khớp chính xác với **`id`** của ô nhập chứ không phải `value`, nên khi người dùng bấm vào chữ "Lập trình" sẽ không kích hoạt được ô kiểm! Sửa lại thành `<label for="laptrinh">`.
- Các mục còn lại dùng đúng: `type="checkbox"` cho phép chọn nhiều; `required` ở ô họ tên bắt buộc không được bỏ trống khi bấm nút `submit`.
::
::method-tab{title="Góc nhìn 2: Dữ liệu thực tế gửi lên máy chủ"}
Khi người dùng nhập `"An"` vào ô họ tên và tích cả hai sở thích rồi bấm Gửi:
- Nhờ `method="post"`, dữ liệu được đặt gọn vào phần thân (body) của yêu cầu HTTP chứ không phơi lên thanh địa chỉ URL như `method="get"` (an toàn và chứa được nhiều dữ liệu hơn).
- Tên cặp khóa-giá trị gửi đi dựa vào thuộc tính **`name`** và **`value`** (chứ không phải `id`): `fullname=An`, `sothich=code`, `sothich=design`.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Bộ chọn CSS, Kế thừa và Độ ưu tiên (Specificity)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đây là dạng bài phân hóa mạnh nhất ở Phần II Đúng/Sai đề THPT. Để không bao giờ đoán mò xem một dòng chữ cuối cùng hiển thị màu gì, em chỉ cần nhớ đúng **hai tầng luật phân xử** rõ ràng của trình duyệt:

**Luật 1: Áp dụng trực tiếp luôn thắng Kế thừa.**
Một số thuộc tính chữ (`color`, `font-family`, `font-size`, `text-align`) tự động chảy xuống từ thẻ cha sang thẻ con (gọi là kế thừa), còn thuộc tính khung hộp (`border`, `padding`, `margin`, `background-color`) thì **không kế thừa**. Nhưng hãy nhớ: bất kỳ quy tắc nào chọn **trực tiếp** vào thẻ con (dù chỉ là bộ chọn thẻ đơn giản nhất `p { color: blue; }`) luôn **đánh bại** giá trị kế thừa từ thẻ cha (kể cả khi thẻ cha dùng `#id` hay `style="..."`)!

**Luật 2: Khi nhiều quy tắc cùng nhắm trực tiếp vào một thẻ, chấm điểm theo thứ tự từ trái sang phải:**
1. Quy tắc có `!important` thắng tất cả quy tắc thường.
2. Nếu cùng mức `!important` (hoặc đều không có), tính bộ 4 điểm `(Inline, ID, Class/Attr/Pseudo-class, Tag/Pseudo-element)` và so sánh từ cột trái sang phải (1 `#id` luôn thắng 100 `.class`, tuyệt đối không có chuyện nhớ sang cột bên trái).
3. Nếu bộ 4 điểm bằng hệt nhau, quy tắc nào **viết sau cùng** trong tài liệu sẽ thắng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho đoạn HTML và CSS sau:
```html
<div id="hop" class="khung">
  <h2>Tin tức</h2>
  <p>Bản tin sáng nay.</p>
  <section>
    <p>Bản tin buổi trưa.</p>
  </section>
</div>
```
```css
div > p { color: red; }
h2 + p { background-color: yellow; }
```
Hỏi đoạn văn nào (`"Bản tin sáng nay."` hay `"Bản tin buổi trưa."`) sẽ có chữ màu đỏ, và đoạn văn nào có nền màu vàng?

**Cùng nghĩ trước khi làm.** Dấu `>` chọn con trực tiếp hay mọi hậu duệ sâu bên trong? Dấu `+` chọn thẻ anh em nằm liền kề hay tất cả các thẻ phía sau?

:::step-walkthrough
::step{number="1" title="Phân tích bộ chọn con trực tiếp div > p"}
Trong cây DOM, thẻ `<p>Bản tin sáng nay.</p>` là **con trực tiếp** của `<div>`, nên nhận màu chữ **đỏ**. Còn thẻ `<p>Bản tin buổi trưa.</p>` nằm lọt vào bên trong `<section>` (là cháu của `<div>`, không phải con trực tiếp), nên **không** khớp `div > p` (trừ khi viết `div p` có dấu cách).
::
::step{number="2" title="Phân tích bộ chọn anh em liền kề h2 + p"}
`h2 + p` chỉ chọn thẻ `<p>` đứng **ngay sát liền kề sau** thẻ `<h2>` và cùng cha. Vì `<p>Bản tin sáng nay.</p>` đứng ngay sau `<h2>`, nên nó có nền màu **vàng**. Đoạn văn thứ hai nằm trong `<section>` không khớp.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho đoạn HTML và CSS sau:
```html
<div id="box" style="color: red; border: 2px solid black;">
  <p>Chào mừng em đến với Ahademy!</p>
</div>
```
```css
p { color: blue; }
```
Khi mở trên trình duyệt:
1. Dòng chữ `"Chào mừng em đến với Ahademy!"` có màu đỏ hay màu xanh dương?
2. Thẻ `<p>` bên trong có tự động có đường viền đen dày 2px quanh nó hay không?

:::step-walkthrough
::step{number="1" title="Áp dụng Luật 1: Trực tiếp thắng Kế thừa"}
Thuộc tính `style="color: red;"` được viết trên thẻ cha `<div>`, nên nó chỉ truyền xuống thẻ `<p>` theo đường **kế thừa**. Trong khi đó quy tắc `p { color: blue; }` nhắm **trực tiếp** vào thẻ `<p>`. Vì áp dụng trực tiếp luôn thắng kế thừa, dòng chữ hiển thị **màu xanh dương (blue)**.
::
::step{number="2" title="Phân biệt thuộc tính có kế thừa và không kế thừa"}
Thuộc tính `border` thuộc nhóm mô hình hộp nên **không được kế thừa** sang thẻ con. Đường viền đen bao quanh khung `<div>` ở ngoài, còn bản thân thẻ `<p>` bên trong không có viền riêng.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phân biệt hai bộ chọn viết gần giống nhau: `p.note` (không dấu cách) và `p .note` (có dấu cách)"}
- `p.note` (viết liền): chọn chính thẻ `<p>` nào **đồng thời** có `class="note"` (ví dụ `<p class="note">`).
- `p .note` (có khoảng trắng ở giữa): là bộ chọn hậu duệ, chọn phần tử bất kỳ có `class="note"` nằm **bên trong** thẻ `<p>` (ví dụ `<p><span class="note">...</span></p>`). Chỉ một dấu cách làm đổi hoàn toàn đối tượng!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Xung đột bộ chọn CSS chuẩn Phần II THPT).** Cho đoạn mã HTML:
```html
<div id="main" class="box">
  <p class="note" style="color: green;">Xin chào</p>
</div>
```
Cùng 4 quy tắc CSS trong thẻ `<style>`:
1. `div p { color: blue; }`
2. `#main p { color: red; }`
3. `.box .note { color: purple; }`
4. `p { color: orange !important; }`

Hãy xác định màu cuối cùng của chữ `"Xin chào"`, và chỉ ra màu sẽ thay đổi như thế nào nếu lần lượt bỏ quy tắc (4), rồi bỏ tiếp Inline `style="color: green;"`.

:::method-compare
::method-tab{title="Góc nhìn 1: Chấm điểm bộ 4 số Specificity (Inline, ID, Class, Tag)"}
1. **Khi đủ cả 4 quy tắc và Inline:** Quy tắc (4) có `!important` vượt qua mọi quy tắc thường (kể cả Inline style không có `!important`), nên màu cuối cùng là **orange (cam)**.
2. **Nếu bỏ quy tắc (4) `!important`:** Lập bảng 4 số `(Inline, ID, Class, Tag)` cho các quy tắc còn lại cùng nhắm vào `<p>`:
   - Inline `style="color: green;"`: `(1, 0, 0, 0)` -> Thắng (**green / xanh lá**).
   - `#main p`: `(0, 1, 0, 1)`
   - `.box .note`: `(0, 0, 2, 0)`
   - `div p`: `(0, 0, 0, 2)`
3. **Nếu bỏ tiếp Inline `style="color: green;"`:** So sánh `#main p` `(0, 1, 0, 1)` với `.box .note` `(0, 0, 2, 0)` từ trái sang phải: ở cột ID, `1 > 0`, nên `#main p` thắng tuyệt đối (**red / đỏ**) dù `.box .note` có tới 2 class.
::
::method-tab{title="Góc nhìn 2: Thứ tự ưu tiên khi cùng điểm số"}
Giả sử trong `<style>` có thêm một quy tắc nữa là `.card .highlight { color: teal; }` cũng có điểm `(0, 0, 2, 0)` ngang bằng với `.box .note { color: purple; }` và cùng nhắm vào thẻ `<p>` đó (không có `!important`, Inline hay `#id`):
- Khi bộ 4 số bằng hệt nhau `(0, 0, 2, 0)`, trình duyệt áp dụng luật **Cascading theo thứ tự**: quy tắc nào viết ở dòng dưới (nạp sau cùng) sẽ đè lên quy tắc viết trước.
- Lưu ý: khi tệp CSS ngoài được gắn qua `<link>` trước thẻ `<style>` trong `<head>`, quy tắc cùng điểm số viết trong `<style>` sẽ nằm sau nên thắng quy tắc trong tệp `<link>`.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Mô hình hộp (Box Model) và Bố cục trang web" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mọi phần tử khối trên trang web đều được trình duyệt bọc trong một chiếc hộp 4 lớp đồng tâm từ trong ra ngoài: **Content (Nội dung) -> Padding (Đệm trong) -> Border (Đường viền) -> Margin (Lề đẩy các hộp khác ra xa)**.

Một điểm cực kỳ hay bị hỏi trong đề thi là cách thuộc tính `width` hoạt động:
- Ở chế độ mặc định **`box-sizing: content-box`**, con số `width: 200px` chỉ đo đúng phần **Content** ở lõi. Nếu em thêm `padding` và `border`, chiếc hộp phình to ra hai bên:
  $$\text{Chiều rộng khung nhìn thấy} = \text{width} + 2 \cdot \text{padding} + 2 \cdot \text{border}.$$
  (Chú ý `margin` nằm ngoài `border`, tạo khoảng trống giữa các hộp chứ không làm khung viền to ra).
- Ở chế độ **`box-sizing: border-box`**, `width: 200px` khóa luôn **tổng chiều rộng tính từ mép ngoài của `border`**, tự động co phần lõi `Content` vào trong nên khung không bao giờ bị phình tràn ra ngoài màn hình!

Khi xếp nhiều hộp cạnh nhau, ta chọn **Flexbox** (`display: flex`) cho dàn hàng hoặc cột theo **1 trục** (thanh điều hướng, căn giữa nút bấm), và **CSS Grid** (`display: grid`) cho **lưới 2 chiều** thẳng hàng thẳng cột (lưới thẻ khóa học, bộ khung trang).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một hộp `<div>` có cấu hình CSS mặc định (`box-sizing: content-box`):
```css
.card {
  width: 200px;
  padding: 15px;
  border: 5px solid #333;
  margin: 10px;
}
```
Tính chiều rộng hiển thị của khung viền chiếc hộp (tính từ mép ngoài `border` bên trái sang mép ngoài `border` bên phải), và tổng không gian ngang cả hộp cộng lề chiếm chỗ.

**Cùng nghĩ trước khi làm.** `padding` và `border` nằm ở cả hai bên trái và phải của lõi `width = 200px`.

:::step-walkthrough
::step{number="1" title="Tính chiều rộng khung viền của hộp"}
Chiều rộng khung viền gồm lõi + 2 bên padding + 2 bên border:
$200 + 2 \cdot 15 + 2 \cdot 5 = 200 + 30 + 10 = 240\text{ px}$.
::
::step{number="2" title="Tính thêm lề ngoài (margin)"}
Khoảng không gian ngang bao gồm cả `margin` trái phải là:
$240 + 2 \cdot 10 = 260\text{ px}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Với cùng thông số `.card` ở Ví dụ 1 (`width: 200px; padding: 15px; border: 5px solid #333;`), nếu ta thêm một dòng **`box-sizing: border-box;`**, thì:
1. Chiều rộng khung viền ngoài cùng bây giờ bằng bao nhiêu pixel?
2. Chiều rộng vùng chứa chữ (`Content`) bên trong còn lại bao nhiêu pixel?

:::step-walkthrough
::step{number="1" title="Chốt tổng chiều rộng khung viền trong border-box"}
Vì `box-sizing: border-box` ép `width` đại diện cho toàn bộ kích thước từ mép ngoài `border` bên trái sang mép ngoài `border` bên phải, nên chiều rộng khung viền giữ nguyên đúng **`200 px`**.
::
::step{number="2" title="Tính lại bề rộng vùng lõi Content bị co vào"}
Trừ đi 2 bên `border` và 2 bên `padding` từ `200 px`:
$200 - 2 \cdot 15 - 2 \cdot 5 = 200 - 30 - 10 = 160\text{ px}$.
Chính vì không làm vỡ kích thước khung khi thêm đệm và viền, `border-box` được hầu hết lập trình viên web hiện đại sử dụng!
::
:::

::spoiler{title="Tự kiểm tra nhanh: Hai đoạn văn <p> xếp trên dưới nhau, đoạn trên có margin-bottom: 20px, đoạn dưới có margin-top: 30px. Khoảng cách thực tế giữa hai đoạn văn là 50px hay 30px?"}
Là **`30 px`**! Trong CSS chuẩn, hai lề dọc (`margin-top` và `margin-bottom`) của các phần tử khối liền nhau sẽ bị **sụp đổ lề dọc (Margin Collapse)** và gộp lại lấy giá trị **lớn hơn** trong hai giá trị (`max(20, 30) = 30 px`) chứ không cộng dồn.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Em cần dựng phần danh sách gồm 6 thẻ bài học trên trang chủ: trên màn hình máy tính rộng, 6 thẻ xếp gọn thành lưới 3 cột đều nhau (2 hàng, mỗi hàng 3 thẻ); trên màn hình điện thoại hẹp (`375px`), các thẻ tự động xếp thành 1 cột dọc vừa khít mà không bị thanh cuộn ngang. Hãy so sánh hai giải pháp CSS dùng **Flexbox** và **CSS Grid**.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng Flexbox (display: flex; flex-wrap: wrap)"}
```css
.list-flex {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.list-flex .card {
  flex: 1 1 240px;
}
```
- **Ưu điểm:** Căn chỉnh cực nhanh theo trục chính (`justify-content`) và trục phụ (`align-items`), tự động xuống dòng khi hết chỗ. Phù hợp nhất cho bố cục **1 chiều** (thanh menu ngang, hàng nút bấm).
- **Điểm cần cẩn thận:** Nếu danh sách có 5 thẻ (hàng cuối lẻ 2 thẻ) và đặt `flex: 1`, 2 thẻ ở hàng cuối sẽ tự giãn rộng ra chiếm hết hàng, không còn thẳng mép cột với 3 thẻ ở hàng trên.
::
::method-tab{title="Góc nhìn 2: Dùng CSS Grid (Lưới 2 chiều tự thích ứng)"}
```css
.list-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
```
- **Ưu điểm:** Là bố cục **2 chiều** đúng nghĩa, giữ mọi hàng và cột thẳng tắp từ trên xuống dưới kể cả khi số thẻ ở hàng cuối bị lẻ. Với câu lệnh `repeat(auto-fit, minmax(240px, 1fr))`, trên máy tính tự chia đều 3 cột, còn xuống màn hình điện thoại 375px tự gập thành 1 cột mượt mà không cần viết thêm nhiều `@media` query.
- **Kết luận chọn lựa:** Thanh điều hướng, nhóm nút bấm -> chọn **Flexbox**; Lưới thẻ sản phẩm/bài học, khung trang web tổng thể -> chọn **CSS Grid**.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Hầu hết lỗi sai khi làm bài trắc nghiệm HTML/CSS đều lặp lại ở đúng 4 chiếc bẫy nhỏ sau đây. Trước khi chọn đáp án, em hãy kiểm tra nhanh theo danh sách này:

::trap-alert{title="Vướng 1: Nhầm giá trị kế thừa từ cha có #id hoặc Inline style với quy tắc nhắm trực tiếp"}
Gặp `<div id="box" style="color: red;"><p>Chữ</p></div>` và CSS `p { color: blue; }`, rất nhiều bạn thấy chữ `style="color: red;"` của `<div>` nên chọn ngay màu đỏ. Hãy nhớ quy tắc bất biến: màu đỏ trên `<div>` chỉ **kế thừa** gián tiếp xuống `<p>`, nên luôn thua quy tắc `p` nhắm **trực tiếp** vào `<p>`! Ngoài ra, `border`, `margin`, `padding`, `background-color` không bao giờ kế thừa xuống thẻ con.
::

::trap-alert{title="Vướng 2: Quên cùng thuộc tính name ở radio và lệch id/for ở label"}
Muốn một nhóm lựa chọn `radio` chỉ cho phép chọn 1 đáp án duy nhất, tất cả các `<input type="radio">` trong nhóm đó bắt buộc phải có **cùng giá trị `name`**. Còn thuộc tính `for` của `<label>` phải khớp chính xác với **`id`** của `<input>`, không phải `name` hay `value`.
::

::trap-alert{title="Vướng 3: Quên giảm số ô <td> ở hàng dưới khi hàng trên có rowspan"}
Khi hàng 1 đặt `<td rowspan="2">` trong một bảng có 4 cột, hàng 2 đã bị chiếm sẵn 1 cột từ trên xuống nên chỉ được viết **3 thẻ `<td>`** (không phải 4). Khi đọc mã `<table>` trong đề thi, hãy vẽ nhanh một lưới ô vuông ra nháp và gạch chéo các ô bị `colspan`/`rowspan` chiếm chỗ để kiểm tra bảng có bị lệch không.
::

::trap-alert{title="Vướng 4: Nhầm khoảng trắng trong bộ chọn CSS và quên border-box"}
Viết `p.note` (liền nhau) là thẻ `<p>` mang lớp `note`; viết `p .note` (có dấu cách) là phần tử mang lớp `note` nằm bên trong `<p>`. Đồng thời luôn nhìn xem đề có khai báo `box-sizing: border-box` không: nếu không ghi gì thì mặc định trình duyệt là `content-box`, kích thước thực của khung viền phải cộng thêm `2*padding + 2*border`.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi xây dựng phòng thực hành HTML/CSS cô lập an toàn và ngân hàng đề cho Chương 3 Tin học 12 (chương có tỷ trọng cao nhất đề thi THPT):

### Mẫu trình bày nội dung tối ưu

1. **Nguyên tắc "Mã ở bên trái, Kết quả hiển thị ngay bên phải" (Side-by-Side Live Preview).** Mọi ví dụ về bảng `rowspan`/`colspan`, `<form>`, bộ chọn CSS, Box Model và Flexbox/Grid đều hiển thị trực tiếp kết quả render thực tế đi kèm mã nguồn có số dòng.
2. **Sơ đồ cây DOM song hành với cây mã HTML.** Với bộ chọn tổ hợp (`div p`, `div > p`, `h2 + p`, `h2 ~ p`), tô sáng chính xác các nút được bộ chọn đánh trúng trên cây DOM.
3. **Hộp tính Specificity 4 ô trực quan `[Inline | ID | Class | Tag]`.** Luôn biểu diễn điểm ưu tiên cạnh từng quy tắc CSS để học sinh rèn thói quen so sánh từ trái sang phải.
4. **Sơ đồ 4 vòng đồng tâm Box Model có số đo pixel thật.** Dùng bảng màu quen thuộc của Chrome DevTools (Content, Padding, Border, Margin) để học sinh kết nối trực tiếp khi mở F12.

### Khối Markdown, tương tác và yêu cầu bảo mật bắt buộc

- **Lưu ý bảo mật XSS từ `AGENTS.md`:** `ComarkMarkdownRenderer` chặn tuyệt đối các thẻ `style`, `iframe`, `form`, `button`, `select`, `textarea`, `audio`, `video`, `script`, `svg` (`BLOCKED_COMARK_HTML_TAGS`). **Không bao giờ nới lỏng bộ lọc để cho mã HTML/CSS bài học chạy thẳng vào DOM chính của Ahademy.**
- **Đã có sẵn:** `LogicTileSorterManipulative` (`interactive-lab.ts`, dùng phân loại thẻ `block` vs `inline`, thuộc tính CSS kế thừa vs không kế thừa, hoặc thẻ ngữ nghĩa HTML5).
- **Nâng cấp code block `html` và `css` (P0):** Bổ sung tô màu cú pháp, số dòng, tô sáng dòng trọng tâm và nút sao chép.
- **Khối mới đề xuất (`web-sandbox` - P0):** Render mã HTML/CSS bài học bên trong `<iframe>` cô lập hoàn toàn bằng `srcdoc` và `sandbox=""` (tắt hoàn toàn JavaScript, không cấp `allow-same-origin`, áp dụng CSP `default-src 'none'; style-src 'unsafe-inline'; img-src data:;`), kèm nút đổi khung nhìn `375px Mobile / 768px Tablet / 100% Desktop` và nút khôi phục mã gốc.
- **Khối mới đề xuất (`css-specificity-lab` - P1 và `box-model-inspector` - P1):** Tính điểm `(Inline, ID, Class, Tag)` và gạch ngang thuộc tính bị ghi đè giống DevTools; thanh trượt `width`, `padding`, `border`, `margin` chuyển đổi giữa `content-box` và `border-box`.

````markdown
```web-sandbox
{
  "title": "Thực hành gộp ô bảng và độ ưu tiên CSS",
  "height": 260,
  "editable": true,
  "viewportToggle": true,
  "html": "<div id=\"main\" class=\"card\">\n  <p class=\"highlight\">Đoạn văn kiểm tra Specificity</p>\n  <p>Đoạn văn chỉ nhận kế thừa từ cha</p>\n</div>",
  "css": "#main { color: #dc2626; padding: 12px; border: 2px solid #94a3b8; }\np { color: #2563eb; }\n.card .highlight { color: #7c3aed; font-weight: 700; }"
}
```
````

````markdown
```css-specificity-lab
{
  "targetElement": "<p class=\"note\" id=\"intro\">Xin chào</p>",
  "rules": [
    { "selector": "div p", "declaration": "color: blue;", "specificity": [0, 0, 0, 2] },
    { "selector": ".box .note", "declaration": "color: purple;", "specificity": [0, 0, 2, 0] },
    { "selector": "#main p", "declaration": "color: red;", "specificity": [0, 1, 0, 1] }
  ]
}
```
````

````markdown
```box-model-inspector
{
  "boxSizing": "content-box",
  "width": 200,
  "padding": 16,
  "border": 4,
  "margin": 12,
  "allowToggleBoxSizing": true
}
```
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (Trọng tâm số 1) | Chiếm 5 đến 7 câu Phần I (1,25 đến 1,75 điểm) và gần như chắc chắn 1 trong 2 câu chung bắt buộc của Phần II (1,0 điểm) cho cả CS và ICT (tổng 2,25 đến 2,75 điểm) | NB đến VDC | Chương 4 nhánh ICT (Dự án thiết kế trang web hoàn chỉnh) |
| Dự án số và hướng nghiệp | Kiểm tra trợ năng, đường dẫn, biểu mẫu và bố cục Responsive đa thiết bị | TH đến VD | Lập trình Web hiện đại bậc Đại học |

- **Tỷ lệ ngân hàng bài tập tương tự:** (1) Nhận diện thẻ, thuộc tính `alt`/`href`/`src`/`target="_blank"`, cú pháp chèn CSS, `block`/`inline` (30%); (2) Đọc mã `<table>`, `<form>`, xung đột CSS dự đoán hiển thị (30%); (3) Câu hỏi Phần II Đúng/Sai trên đoạn mã HTML + `<style>` 15 đến 25 dòng (25%); (4) Sửa lỗi trực tiếp trên `web-sandbox` (15%).

### Điểm mù kỹ thuật cần lưu ý

1. **Bảo mật cô lập tuyệt đối cho `web-sandbox`.** Bắt buộc `sandbox=""` không có `allow-same-origin` và chặn tải tài nguyên mạng ngoài qua CSP để bảo vệ token phiên đăng nhập và `localStorage` của Ahademy.
2. **Dark Mode của Ahademy so với nền trắng mặc định của trình duyệt.** Khung `iframe` xem trước HTML cần đặt nền trắng chữ đen mặc định (giống trình duyệt mở tệp `.html` mới) trừ khi ví dụ chủ động đặt `background-color`, tránh chữ đen bị chìm trên nền tối.
3. **Thuộc tính trợ năng (`alt`, `<label for="...">`, phân cấp `h1..h6`).** Thường xuất hiện trực tiếp trong câu hỏi lý thuyết đề THPT, cần nhấn mạnh cả giá trị nhân văn cho người khiếm thị lẫn yêu cầu thi cử.
4. **Chấm bài thực hành CSS bằng `getComputedStyle` thay vì so khớp chuỗi.** Học sinh viết `color: red;`, `color: #ff0000;` hay `color: rgb(255, 0, 0);` đều đúng như nhau; hệ thống chấm cần kiểm tra cây DOM và giá trị style đã tính toán.
5. **Trải nghiệm gõ cặp thẻ `<...></...>` trên điện thoại.** Bổ sung dạng bài ghép khối thẻ (Parsons / Fill-in-the-blank tags) cho người học trên di động bên cạnh trình soạn thảo mã tự do trên máy tính.
