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

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Một trang web hiện đại được xây dựng trên nguyên tắc **tách biệt mối quan tâm (Separation of Concerns)**: **HTML** (HyperText Markup Language) không phải ngôn ngữ lập trình mà là ngôn ngữ đánh dấu siêu văn bản quy định **cấu trúc cây ngữ nghĩa (DOM Tree)** của nội dung (đâu là tiêu đề, đoạn văn, danh sách, bảng, liên kết, biểu mẫu); còn **CSS** (Cascading Style Sheets) là ngôn ngữ định dạng quy định **hình thức hiển thị và bố cục** (màu sắc, phông chữ, kích thước hộp Box Model, Flexbox/Grid, phản hồi theo kích thước màn hình). Chữ **Cascading (xếp tầng)** trong CSS là trái tim của toàn bộ chương: khi nhiều quy tắc CSS cùng nhắm vào một phần tử HTML, trình duyệt áp dụng thuật toán phân xử rõ ràng dựa trên nguồn định nghĩa, độ ưu tiên bộ chọn (Specificity) và thứ tự xuất hiện để quyết định kiểu hiển thị cuối cùng.

### Giải thích trực quan (ELI5)
Hãy tưởng tượng việc xây một ngôi nhà. **HTML** là phần khung cột bê tông và sơ đồ công năng từng căn phòng: phòng nào là phòng khách (`<main>`), đâu là cửa ra vào (`<a>`), đâu là khung cửa sổ (`<img>`), đâu là hòm thư nhận góp ý (`<form>`). **CSS** là phần kiến trúc nội thất và sơn tường: tường sơn màu kem, phòng khách đặt hai chiếc ghế nằm ngang nhau (`display: flex`), khung tranh cách mép tường 20 cm (`margin`) và có khung gỗ dày 2 cm (`border`). Tách rời hai phần giúp bạn đổi toàn bộ phong cách ngôi nhà (giao diện sáng sang tối, màn hình máy tính sang điện thoại) chỉ bằng cách thay một tệp CSS duy nhất mà không phải đập xây lại khung HTML.

### Điểm chạm thực tế
Đây là chương chiếm tỷ trọng điểm cao nhất trong kỳ thi Tốt nghiệp THPT môn Tin học (chung cho cả hai định hướng CS và ICT), đồng thời là kỹ năng ứng dụng thực tế trực quan nhất của chương trình phổ thông: học sinh mở trình duyệt là nhìn thấy ngay thành quả trang giới thiệu câu lạc bộ, báo tường điện tử hay hồ sơ học tập cá nhân. Nắm chắc Box Model, độ ưu tiên CSS và biểu mẫu HTML giúp học sinh bước ngay vào lập trình giao diện Web hiện đại (React, Tailwind CSS, Vue).

### Phân hóa định hướng CS và ICT
- **Phần cốt lõi chung (rất nặng ký trong Phần I và Phần II chung của đề THPT).** Cả hai nhánh đều phải nắm trọn bộ thẻ HTML5 cơ bản (văn bản, danh sách, bảng với `rowspan`/`colspan`, siêu liên kết đường dẫn tương đối/tuyệt đối, ảnh/âm thanh/video/`iframe`, biểu mẫu `form`/`input`/`label`/`select`/`textarea`) và CSS cốt lõi (3 cách chèn CSS, bộ chọn cơ bản và tổ hợp, tính kế thừa, độ ưu tiên Specificity, Box Model, phần tử khối `block` vs nội tuyến `inline`, giả lớp `:hover`).
- **Nhánh CS.** Chú ý sâu cấu trúc cây phân cấp DOM (nút cha, nút con, hậu duệ, anh em) giải thích trực tiếp bộ chọn tổ hợp (`A B`, `A > B`, `A + B`, `A ~ B`), quy tắc tính điểm Specificity dạng bộ 4 số và bố cục linh hoạt Flexbox/Grid bằng mã thuần.
- **Nhánh ICT.** Gắn kết mã HTML/CSS với phần mềm thiết kế web trực quan (ở Chương 4 nhánh ICT), hiểu cách tùy chỉnh CSS bổ sung, tối ưu ảnh, biểu mẫu thu thập dữ liệu và kiểm thử hiển thị trên màn hình điện thoại (Responsive).

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Dạy cực kỳ bài bản và sâu: cấu trúc HTML5, định dạng văn bản, danh sách và bảng, liên kết (nhấn mạnh đường dẫn tương đối `../`, liên kết nội bộ tới `#id`), đa phương tiện (`img`, `audio`, `video`, `iframe`), biểu mẫu (`form`, `input`, `radio`, `checkbox`, `label`), 3 cách khai báo CSS, bộ chọn nâng cao (`>`, `+`, `~`, `[attr]`, `:hover`, `::first-letter`), Box Model, thứ tự ưu tiên `!important` -> Inline -> `#id` -> `.class` -> thẻ -> kế thừa.
- **Chân trời sáng tạo (CTST).** Trình bày song song tạo trang web tĩnh theo dự án nhóm, nhấn mạnh các thẻ ngữ nghĩa HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) và ứng dụng bố cục chia cột trực quan bằng CSS.
- **Cánh diều (CD).** Nhấn mạnh phân loại phần tử khối (`block`) và phần tử nội tuyến (`inline`), thuộc tính `display`, `margin`/`padding`/`border`, bảng và biểu mẫu, đi kèm nhiều bài tập nhận diện lỗi thiếu thẻ đóng hoặc sai đường dẫn tệp.

### Mục tiêu học sinh cần đạt
- Viết và đọc hiểu đúng cấu trúc cây tài liệu HTML5, phân biệt chính xác thẻ có cặp đóng mở với thẻ rỗng (`<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`).
- Xây dựng và truy vết chính xác cấu trúc bảng có gộp ô (`colspan`, `rowspan`), đường dẫn tương đối giữa các thư mục, và biểu mẫu có nhóm nút chọn một (`type="radio"` bắt buộc chung thuộc tính `name`) so với chọn nhiều (`checkbox`).
- Tính chính xác kiểu hiển thị cuối cùng của một phần tử HTML dưới tác động của nhiều quy tắc CSS xung đột (Specificity, thứ tự khai báo, kế thừa và `!important`).
- Tính chính xác kích thước chiếm chỗ thực tế của phần tử theo mô hình hộp CSS (`content-box` vs `border-box`) và chọn đúng mô hình bố cục (Block/Inline, Flexbox, Grid) cho bài toán dàn trang.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Cấu trúc HTML5, Văn bản, Danh sách và Bảng
- **Dạng 1.1: Nhận diện thẻ ngữ nghĩa, thẻ khối (`block`) và thẻ nội tuyến (`inline`) (NB).** Dấu hiệu nhận biết là câu hỏi xác định thẻ xuống dòng mới (`<h1>`, `<p>`, `<div>`, `<ul>`) so với thẻ nằm chung dòng (`<span>`, `<a>`, `<strong>`, `<em>`, `<img>`), hoặc vị trí đặt `<title>`, `<meta charset="UTF-8">`, `<link>` trong `<head>`.
- **Dạng 1.2: Danh sách lồng nhau và Bảng có gộp cột/gộp hàng (`colspan`, `rowspan`) (TH/VD).** Dấu hiệu nhận biết là đề cho hình một bảng thời khóa biểu có ô gộp 2 hàng hoặc 3 cột và yêu cầu chọn đoạn mã `<table>` đúng (hoặc đếm đúng số cặp `<td>` cần có ở hàng tiếp theo sau khi hàng trên có `rowspan="2"`).

### Dạng 2: Siêu liên kết, Đường dẫn, Đa phương tiện và Biểu mẫu (`<form>`)
- **Dạng 2.1: Xác định đường dẫn tương đối và tuyệt đối (`href`, `src`) (TH/VD).** Dấu hiệu nhận biết là sơ đồ cây thư mục dự án (ví dụ `index.html` ở gốc, `pages/about.html`, `images/logo.png`) và hỏi đường dẫn đúng từ `about.html` trỏ tới `logo.png` (`../images/logo.png`), hoặc liên kết nhảy tới vị trí cùng trang (`href="#muc2"` với `id="muc2"`).
- **Dạng 2.2: Thiết kế và sửa lỗi Biểu mẫu HTML (`<form>`) (TH/VD).** Dấu hiệu nhận biết là nhóm nút `radio` cho phép chọn đồng thời cả hai đáp án vì quên đặt cùng giá trị `name`, quên thuộc tính `for` khớp `id` trên `<label>`, hoặc nhầm `type="checkbox"` với `type="radio"`.

### Dạng 3: Bộ chọn CSS (Selectors), Kế thừa và Độ ưu tiên (Specificity)
- **Dạng 3.1: Xác định tập phần tử khớp bộ chọn tổ hợp và giả lớp (TH/VD).** Dấu hiệu nhận biết là phân biệt `div p` (mọi `<p>` hậu duệ bên trong `<div>` ở mọi cấp), `div > p` (chỉ `<p>` con trực tiếp), `h2 + p` (thẻ `<p>` nằm liền kề ngay sau `<h2>`) và `h2 ~ p` (mọi `<p>` anh em đứng sau `<h2>`).
- **Dạng 3.2: Xác định màu/kiểu thắng cuộc khi nhiều quy tắc CSS xung đột (VD/VDC).** Dấu hiệu nhận biết là câu hỏi Phần II kinh điển cho 1 cây HTML ngắn và 4 quy tắc CSS (gồm Inline style, `#id`, `.class`, thẻ, thứ tự ghi trong `<style>` và `<link>`, cùng thuộc tính kế thừa) rồi hỏi đoạn văn hiển thị màu gì.

### Dạng 4: Mô hình hộp (Box Model) và Bố cục (Flexbox / Grid / Responsive)
- **Dạng 4.1: Tính kích thước tổng chiều rộng/chiều cao của hộp (TH/VD).** Dấu hiệu nhận biết là đề cho `width: 200px; padding: 15px; border: 5px solid; margin: 10px;` và hỏi chiều rộng hiển thị của khung viền trong chế độ mặc định `box-sizing: content-box` ($200 + 2 \times 15 + 2 \times 5 = 240\text{ px}$) so với `border-box` ($200\text{ px}$).
- **Dạng 4.2: Dàn trang bằng Flexbox và CSS Grid (VD).** Dấu hiệu nhận biết là yêu cầu căn giữa ngang dọc một thẻ sản phẩm, tạo thanh điều hướng dàn đều (`justify-content: space-between`), hoặc chia lưới 3 cột đều nhau (`grid-template-columns: repeat(3, 1fr)`).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét hai bài toán khó tiêu biểu nhất của HTML/CSS trong đề THPT và thực chiến:
- **Bài toán A (Xung đột bộ chọn CSS).** Cho đoạn HTML `<div id="main" class="box"><p class="note" style="color: green;">Xin chào</p></div>` cùng các quy tắc CSS: `div p { color: blue; }`, `#main p { color: red; }`, `.box .note { color: purple; }`, `p { color: orange !important; }`. Xác định màu hiển thị cuối cùng và phân tích điều gì thay đổi nếu bỏ `!important` hoặc bỏ Inline style.
- **Bài toán B (Chọn mô hình bố cục cho danh sách 6 thẻ bài học trên cả máy tính và điện thoại).** So sánh 2 hướng tiếp cận bố cục: Flexbox 1 chiều so với CSS Grid 2 chiều.

### Đối với Bài toán A: Phương pháp tính điểm Bộ 4 số Specificity `(a, b, c, d)`
- **Các bước thực hiện.**
  1. Kiểm tra `!important` trước tiên: quy tắc nào có `!important` đánh bại mọi quy tắc thường (kể cả Inline style không có `!important`). Vì `p { color: orange !important; }` có `!important`, màu cuối cùng là **orange**.
  2. Nếu bỏ `!important`, tính bộ 4 số `(Inline, ID, Class/Attr/Pseudo-class, Element/Pseudo-element)` và so sánh từ trái sang phải (giống so sánh số tự nhiên, **không bao giờ nhớ sang cột trái**, tức 100 `.class` vẫn thua 1 `#id`):
     - Inline `style="..."`: `(1, 0, 0, 0)` -> Thắng khi không có `!important` (**green**).
     - `#main p`: `(0, 1, 0, 1)` -> Thắng nếu bỏ cả `!important` và Inline (**red**).
     - `.box .note`: `(0, 0, 2, 0)` -> Thua `#main p` dù có 2 class vì cột ID là `0 < 1`.
     - `div p`: `(0, 0, 0, 2)` -> Thấp nhất trong 4 quy tắc trên.
  3. Nếu hai quy tắc có cùng bộ điểm Specificity hoàn toàn bằng nhau, quy tắc **viết sau cùng** trong thứ tự nạp tài liệu (tính cả `<link>` và `<style>`) sẽ thắng.
- **Khi nào dùng.** Áp dụng cho mọi câu hỏi Phần I và Phần II Đúng/Sai về xung đột CSS.
- **Ưu điểm.** Tuyệt đối chính xác 100%, không bao giờ đoán mò theo cảm tính "quy tắc dài hơn thì thắng".
- **Giới hạn dễ sai.** Nhầm tưởng quy tắc kế thừa từ `#main { color: red; }` có điểm ID lên thẻ `<p>` con. Thực tế **giá trị kế thừa có độ ưu tiên thấp hơn cả bộ chọn thẻ `p { color: black; }` nhắm trực tiếp vào phần tử**, bất kể thẻ cha là `#id` hay Inline!

### Đối với Bài toán B: So sánh Flexbox vs CSS Grid trong dàn trang
- **Cách 1: Dùng Flexbox (`display: flex; flex-wrap: wrap; gap: 16px;`).**
  - **Khi nào dùng.** Khi bố cục chủ yếu theo **một trục duy nhất** (1D): thanh điều hướng ngang, nhóm nút bấm, căn giữa biểu tượng và nhãn chữ, hoặc các thẻ có kích thước tự co giãn theo nội dung.
  - **Ưu điểm.** Căn chỉnh cực nhanh theo trục chính (`justify-content`) và trục phụ (`align-items`), dễ đảo chiều trên mobile bằng `flex-direction: column`.
  - **Giới hạn dễ sai.** Khi dùng `flex-wrap: wrap` cho lưới thẻ 2 chiều, hàng cuối còn lẻ 1 hoặc 2 thẻ sẽ dễ bị kéo dãn lệch cột so với hàng trên nếu dùng `flex: 1`.
- **Cách 2: Dùng CSS Grid (`display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px;`).**
  - **Khi nào dùng.** Khi bố cục là **lưới 2 chiều** (cả hàng và cột đều phải thẳng tắp): bộ khung trang web (Header, Sidebar, Main, Footer), thư viện ảnh, lưới thẻ khóa học.
  - **Ưu điểm.** Tự động xếp đều hàng và cột, hàng cuối luôn thẳng cột với hàng trên, thậm chí đáp ứng Responsive đa màn hình mà không cần viết nhiều `@media` query.
  - **Giới hạn dễ sai.** Quá cồng kềnh nếu chỉ dùng để xếp 2 nút bấm nằm ngang trên một dòng.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy thẻ `<link>` khai báo CSS ngoài đặt sai vị trí hoặc sai thuộc tính.** Thẻ chuẩn là `<link rel="stylesheet" href="style.css">` đặt trong `<head>`, là thẻ rỗng không có `</link>`. Học sinh hay viết nhầm `src="style.css"` thay vì `href`, hoặc quên `rel="stylesheet"` làm trình duyệt không áp dụng CSS.
2. **Bẫy tính kế thừa CSS thua bộ chọn trực tiếp.** Cho `<div id="box" style="color: red;"><p>Chữ</p></div>` và CSS `p { color: blue; }`. Nhiều học sinh thấy Inline style trên `<div>` nên chọn màu đỏ. Đáp án đúng là **màu xanh dương (blue)** vì màu đỏ trên `<div>` chỉ là kế thừa xuống `<p>`, luôn thua quy tắc `p` áp trực tiếp lên thẻ `<p>`. Lưu ý thêm là `border`, `margin`, `padding`, `background-color` **không được kế thừa** sang con, còn `color`, `font-family`, `font-size`, `text-align` thì có kế thừa.
3. **Bẫy `radio` khác `name` và `label` lệch `id`.** Muốn 3 lựa chọn Nam / Nữ / Khác chỉ được chọn duy nhất 1 phương án, cả 3 thẻ `<input type="radio">` bắt buộc phải có **cùng giá trị thuộc tính `name`** (ví dụ `name="gioitinh"`). Nếu đặt `name="nam"`, `name="nu"`, người dùng sẽ tích chọn được cùng lúc cả hai!
4. **Bẫy gộp ô `rowspan` trong `<table>` gây thừa cột bị đẩy lệch bảng.** Nếu hàng 1 có ô `<td rowspan="2">Tiết 1-2</td>` và bảng có 4 cột, thì hàng 2 chỉ được khai báo **3 thẻ `<td>`** thay vì 4. Khai báo đủ 4 thẻ `<td>` ở hàng 2 sẽ làm cột thừa lồi ra ngoài khung bảng.
5. **Bẫy tính chiều rộng hộp trong `box-sizing: content-box` (mặc định của trình duyệt) và sụp đổ lề dọc (Margin Collapse).** Trong `content-box`, `width: 200px` chỉ là chiều rộng vùng nội dung; `padding` và `border` cộng thêm ra ngoài khiến khung phình to hơn 200px. Ngoài ra, hai đoạn văn `<p>` đặt trên dưới có `margin-bottom: 20px` và `margin-top: 30px` không cách nhau $50\text{ px}$ mà sụp đổ lấy giá trị lớn hơn là **$30\text{ px}$**.
6. **Bẫy đường dẫn tương đối đi ngược thư mục (`../`) và phần tử `inline` phớt lờ `width`/`height`.** Gán `width: 200px; height: 50px; margin-top: 30px;` lên thẻ `<span>` hoặc `<a>` (mặc định là `display: inline`) sẽ **không có tác dụng** trừ khi đổi sang `display: inline-block` hoặc `block`.
7. **Bẫy dấu cách trong bộ chọn CSS.** Viết `p.note` (không dấu cách) nghĩa là thẻ `<p>` **đồng thời** mang lớp `note`; còn `p .note` (có dấu cách) nghĩa là phần tử bất kỳ mang lớp `note` nằm **bên trong** thẻ `<p>`. Một khoảng trắng thay đổi hoàn toàn ý nghĩa!

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Nguyên tắc "Mã ở bên trái, Kết quả hiển thị ngay bên phải" (Side-by-Side Live Preview).** Học HTML/CSS mà chỉ nhìn mã chữ đen trên nền trắng là cách học kém hiệu quả nhất. Mọi ví dụ về bảng `rowspan`, `form`, bộ chọn CSS, Box Model và Flexbox đều phải hiển thị trực tiếp kết quả render thực tế đi kèm mã nguồn có số dòng.
2. **Sơ đồ cây DOM song hành với cây mã HTML.** Với các bài bộ chọn tổ hợp (`div p` vs `div > p` vs `h2 + p`), vẽ cây nút cha/con ngay cạnh mã HTML và tô sáng chính xác các nút được bộ chọn đánh trúng.
3. **Hộp tính Specificity 4 ô trực quan `[Inline | ID | Class | Tag]`.** Luôn biểu diễn điểm ưu tiên dưới dạng 4 thẻ số xếp ngang rõ ràng cạnh từng quy tắc CSS để học sinh luyện thói quen so sánh từ trái sang phải.
4. **Sơ đồ 4 vòng đồng tâm Box Model có số đo pixel thật.** Vẽ rõ vùng Content (xanh dương), Padding (xanh lá), Border (vàng), Margin (cam) giống y hệt bảng DevTools của trình duyệt để học sinh dùng được kiến thức đó ngay khi mở F12.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy (và lưu ý bảo mật cực kỳ quan trọng)
- **`ComarkMarkdownRenderer` (`packages/ui/src/stem/ComarkMarkdownRenderer.tsx`).** Hiện có danh sách `BLOCKED_COMARK_HTML_TAGS` chặn tuyệt đối các thẻ `style`, `iframe`, `form`, `button`, `select`, `textarea`, `audio`, `video`, `script`, `svg` để chống XSS (quy tắc bảo mật bắt buộc trong `AGENTS.md`). **Điều này có nghĩa là KHÔNG BAO GIỜ được nới lỏng bộ lọc để cho mã HTML/CSS bài học chạy thẳng vào DOM chính của Ahademy.**
- **Plain `<pre>` code block.** Hiện chưa có tô màu cú pháp HTML/CSS, chưa có số dòng và chưa có khung xem trước trực quan.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Có thể tận dụng ngay cho bài tập phân loại thẻ `block` vs `inline`, phân loại thuộc tính CSS kế thừa vs không kế thừa, hoặc phân loại thẻ ngữ nghĩa vào đúng vùng trang web (`header`/`nav`/`main`/`footer`).

### Các khối cần xây mới hoặc nâng cấp
- **Nâng cấp code block `html` và `css` (syntax highlight, line numbers, highlight lines, copy button) [Ưu tiên P0, Nâng cấp].** Phân biệt rõ tên thẻ, thuộc tính, giá trị chuỗi, bộ chọn và thuộc tính CSS.
- **`web-sandbox` (Khung xem trước HTML/CSS cô lập an toàn) [Ưu tiên P0, Xây mới].** Render mã HTML và CSS của bài học vào một `<iframe>` cô lập hoàn toàn bằng thuộc tính `srcdoc` và `sandbox=""` (chỉ HTML/CSS tĩnh, tắt hoàn toàn JavaScript và không cấp `allow-same-origin` để giữ nguyên 100% lớp bảo vệ chống XSS của Ahademy). Tích hợp 2 tab/cột mã HTML + CSS, nút sửa mã thử nghiệm trực tiếp, công tắc mô phỏng kích thước màn hình (375px Mobile / 768px Tablet / 100% Desktop) và nút "Khôi phục mã gốc".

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

- **`css-specificity-lab` [Ưu tiên P1, Xây mới].** Cho sẵn một cây DOM nhỏ và danh sách các quy tắc CSS cạnh tranh; tự động tính bảng điểm `(Inline, ID, Class, Tag)` cho từng quy tắc, gạch ngang thuộc tính bị ghi đè giống Chrome DevTools và cho học sinh bật/tắt từng quy tắc để quan sát phần tử đổi màu ngay lập tức.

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

- **`box-model-inspector` [Ưu tiên P1, Xây mới].** Thanh trượt chỉnh `width`, `padding`, `border`, `margin` và công tắc chuyển qua lại giữa `content-box` và `border-box`, cập nhật đồng thời hình vẽ 4 lớp hộp và phép tính tổng chiều rộng hiển thị theo pixel.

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

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Dạng nhận diện thẻ, thuộc tính và cú pháp (NB, 30%).** Chọn thẻ HTML phù hợp yêu cầu, chọn cú pháp chèn CSS, nhận diện phần tử `block`/`inline`, thuộc tính `alt`, `href`, `src`, `target="_blank"`.
- **Dạng đọc mã dự đoán hiển thị (Code-to-Visual, 30%).** Cho đoạn mã `<table>` có `rowspan`/`colspan`, đoạn `<form>` hoặc tổ hợp bộ chọn CSS xung đột, yêu cầu chọn hình ảnh/mô tả hiển thị đúng nhất.
- **Dạng Phần II Đúng/Sai chuẩn đề THPT (25%).** Cho một đoạn mã hoàn chỉnh 15 đến 25 dòng gồm HTML và `<style>` CSS của một trang giới thiệu câu lạc bộ hoặc biểu mẫu đăng ký, kèm 4 mệnh đề kiểm tra: cấu trúc hiển thị, kết quả màu sắc theo Specificity/kế thừa, hành vi tương tác của `form`/`a`, và cách chỉnh sửa CSS để đạt bố cục mới.
- **Dạng thực hành sửa lỗi trực tiếp trên `web-sandbox` (15%).** Cho trang web mẫu đang bị lỗi (nhóm `radio` chọn được cả hai, bảng bị lệch cột, hộp bị tràn khung ngang), học sinh sửa trực tiếp HTML/CSS đến khi vượt qua kiểm tra DOM/computed-style tự động.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (Trọng tâm số 1 toàn cấp).** Chiếm **5 đến 7 câu ở Phần I** (1,25 đến 1,75 điểm) và gần như chắc chắn chiếm **1 trong 2 câu chung bắt buộc của Phần II (1,0 điểm)** cho tất cả thí sinh dù thi nhánh CS hay nhánh ICT. Tổng đóng góp có thể đạt từ **2,25 đến 2,75 điểm trên thang 10**.
- **Thực hành dự án số và hướng nghiệp.** Kết nối thẳng sang bài tạo trang web hoàn chỉnh nhánh ICT ở Chương 4 và là kiến thức nền cho lập trình Web ở bậc Đại học.

## 8. Những điểm có thể đang bỏ sót

1. **Rủi ro bảo mật nghiêm trọng nếu nhúng HTML/CSS không cô lập.** Việc cho phép học sinh gõ HTML/CSS tự do trong `web-sandbox` phải đảm bảo `iframe` không có `allow-same-origin`, chặn tải tài nguyên mạng ngoài trái phép (CSP `default-src 'none'; style-src 'unsafe-inline'; img-src data:;`) và tuyệt đối không cho phép thoát hộp cát truy cập token phiên đăng nhập hay `localStorage` của ứng dụng Ahademy.
2. **Sự khác biệt giữa Dark Mode của Ahademy với nền trắng mặc định của trình duyệt khi xem trước HTML.** Nếu trang web Ahademy đang bật giao diện tối (Dark Mode), khung `iframe` xem trước HTML mẫu vẫn cần đặt nền trắng chữ đen mặc định (giống trình duyệt chuẩn mở tệp `.html` mới) trừ khi ví dụ cố tình chỉnh màu nền, để tránh chữ đen mặc định bị tàng hình trên nền tối.
3. **Bẫy thuộc tính trợ năng (`alt` trên ảnh, `<label for="...">`, phân cấp `h1` đến `h6` không nhảy cóc) thường bị dạy qua loa.** Không chỉ giúp trang web chuẩn mực cho người khiếm thị dùng trình đọc màn hình, thuộc tính `alt` của `<img>` và `<label>` trong `<form>` còn hay xuất hiện trực tiếp trong câu hỏi lý thuyết đề thi THPT.
4. **Cần kiểm tra tự động bằng thuộc tính tính toán (`getComputedStyle`) thay vì so khớp chuỗi CSS cứng nhắc.** Khi chấm bài thực hành HTML/CSS trên `web-sandbox`, học sinh có thể viết `color: red;`, `color: #ff0000;` hoặc `color: rgb(255, 0, 0);` đều đúng như nhau. Bộ chấm bài cần kiểm tra DOM structure và giá trị `computedStyle` trong iframe thay vì so sánh văn bản chính xác từng dấu cách.
5. **Khó thao tác gõ cặp thẻ đóng mở `<...></...>` trên điện thoại.** Nếu học sinh ôn tập trên di động, trải nghiệm gõ HTML thủ công rất vất vả. Cần cung cấp dạng bài ghép khối thẻ (Parsons / Fill-in-the-blank tags) bên cạnh trình soạn thảo mã tự do cho người dùng máy tính.
