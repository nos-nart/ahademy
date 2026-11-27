---
topicId: inf-11-04-ict-thuc-hanh-he-quan-tri-csdl
subject: informatics
grade: 11
chapterNumber: 4
title: Thực hành tạo và khai thác Hệ quản trị cơ sở dữ liệu (Định hướng Tin học ứng dụng)
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Tin học 11, Tin học ứng dụng, Chủ đề 7: Thực hành tạo và khai thác cơ sở dữ liệu với HeidiSQL và MySQL)
  - Chân trời sáng tạo (Tin học 11, Tin học ứng dụng, Chủ đề FICT: Thực hành tạo lập và khai thác CSDL với MySQL/SQLite hoặc Access)
  - Cánh diều (Tin học 11, Tin học ứng dụng, Chủ đề FICT: Thực hành tạo và khai thác CSDL quan hệ với Microsoft Access hoặc MySQL/HeidiSQL)
examWeight: "THPT Tin học: 15-20% cho thí sinh chọn nhánh ICT (2 câu Phần II riêng nhánh ICT = 2,0 điểm, cùng nền tảng câu chung CSDL)"
estimatedStudyHours: 24
prerequisites:
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
  - inf-11-02-co-so-du-lieu-quan-he-va-sql
unlocks:
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Thực hành tạo và khai thác Hệ quản trị cơ sở dữ liệu (Định hướng Tin học ứng dụng)

## 1. Bắt đầu nhẹ nhàng: Xây dựng "nhà kho dữ liệu" an toàn và chuẩn xác

Nếu ở Chương 2 em đã làm quen với bản vẽ thiết kế cơ sở dữ liệu trên giấy và những câu lệnh SQL đầu tiên, thì sang Chương 4 nhánh Tin học ứng dụng (ICT), em sẽ thực sự đóng vai người quản trị vận hành cả một hệ thống dữ liệu sống động. Nghe tới "Hệ quản trị CSDL", "ràng buộc khóa ngoại", "HeidiSQL" hay "Access" có thể hơi rắc rối lúc đầu, nhưng thực chất mọi thao tác trong chương này đều xuất phát từ một mục tiêu rất đời thường: **giữ cho dữ liệu sạch sẽ, nối khớp nhau không bị sai lệch và không bao giờ bị mất trắng khi máy tính gặp sự cố**.

Hãy hình dung toàn bộ công việc của người quản trị CSDL giống như xây dựng và vận hành một **nhà kho thông minh**:

- **Chọn kiểu dữ liệu giống như đóng kích thước kệ hàng.** Số lượng hay đơn giá đem đi cộng trừ thì mới chọn kiểu số (`INT`, `DECIMAL`). Còn số điện thoại hay mã căn cước công dân tuy toàn chữ số nhưng không ai lấy hai số điện thoại cộng lại bao giờ; nếu lỡ lưu bằng kiểu số `INT`, số `0` ở đầu của `0912345678` sẽ bị cắt mất ngay lập tức! Vì thế chúng luôn phải là chuỗi ký tự (`VARCHAR` hoặc `CHAR`).
- **Ràng buộc khóa giống như ổ khóa bảo vệ tự động.** Khóa chính (`PRIMARY KEY`) đảm bảo mỗi món hàng có một mã duy nhất; khóa cấm trùng (`UNIQUE`) không cho nhập hai bài hát trùng tên của cùng một nhạc sĩ; còn khóa ngoại (`FOREIGN KEY`) giống như dây nối giữa kệ Đơn hàng và kệ Khách hàng để hệ thống tự động chặn lại nếu ai đó định tạo đơn cho một khách hàng không tồn tại, hoặc định xóa một nhạc sĩ khi trong kho vẫn còn bản nhạc gắn tên người đó.
- **Biểu mẫu, Báo cáo và Sao lưu:** Nhân viên mới cần một màn hình nhập liệu rõ ràng để tránh gõ nhầm (Form), cuối tháng quản lý cần bảng tổng kết in ra giấy (Report), và mỗi tuần ta phải chép toàn bộ sổ cái sang một tủ chống cháy ở nơi khác (Backup tệp `.sql`).

Sau khi đi qua 4 dạng bài trong chương này, em sẽ hoàn toàn làm chủ cách thiết kế bảng không mất dữ liệu, viết truy vấn nối nhiều bảng tự tin và nắm chắc 2 câu Phần II riêng nhánh ICT trong đề thi THPT.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Đề thi Tốt nghiệp THPT là đề chung quốc gia nên sẽ kiểm tra bản chất thiết kế bảng, khóa, toàn vẹn dữ liệu, SQL chuẩn và tư duy quản trị chứ không đánh đố tên nút bấm riêng của từng phần mềm:

- **Kết nối tri thức với cuộc sống (KNTT):** Dùng **MySQL** (hoặc MariaDB) làm máy chủ CSDL và **HeidiSQL** làm giao diện đồ họa, thực hành xoay quanh CSDL `mymusic` (Quản lý âm nhạc: `nhacsi`, `casi`, `bannhac`, `banthuam`) và quản lý thư viện; dạy chi tiết `AUTO_INCREMENT`, `UNIQUE`, `FOREIGN KEY`, truy vấn `INNER JOIN`, tạo người dùng và sao lưu/phục hồi bằng tệp `.sql`.
- **Chân trời sáng tạo (CTST):** Hỗ trợ linh hoạt MySQL/HeidiSQL và công cụ trực quan, chú trọng tạo biểu mẫu nhập liệu (Form), báo cáo thống kê (Report) và kiểm thử tính toàn vẹn dữ liệu.
- **Cánh diều (CD):** Cho phép thực hành trên **Microsoft Access** (kéo thả Relationships, Query Design QBE, Form Wizard, Report Wizard) hoặc Hệ quản trị CSDL nguồn mở tương đương, nhấn mạnh quy trình khép kín từ tạo bảng đến in báo cáo.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dưới đây đi từ nguyên lý vận hành thực tế của Hệ quản trị CSDL đến 3 ví dụ tăng dần độ khó. Khi làm bài tập thiết kế hay SQL, em hãy tập thói quen tự đặt câu hỏi: "Nếu nhập dữ liệu lỗi hoặc trùng tên người thì Hệ quản trị CSDL sẽ phản ứng thế nào?".

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Thiết kế trường dữ liệu, kiểu và ràng buộc" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao Hệ quản trị CSDL bắt buộc ta phải khai báo trước tên cột, kiểu dữ liệu và các ràng buộc trước khi cho nhập dòng dữ liệu đầu tiên? Vì máy tính cần biết **cách lưu trữ chính xác** và **ranh giới cho phép** để tự động gác cổng cho em:

1. **Nguyên tắc chọn kiểu dữ liệu:** Chỉ dùng `INT`, `BIGINT`, `DECIMAL` cho những đại lượng thật sự đem đi tính toán đại số hoặc so sánh lớn nhỏ (như số lượng, điểm số, số tiền; lưu ý dùng `DECIMAL` hoặc `BIGINT` cho tiền tệ thay vì `FLOAT` để tránh sai số làm tròn nhị phân). Mọi mã định danh có số `0` đứng đầu hoặc cần ghép ký tự như `SoDienThoai`, `SoCCCD`, `MaSoThue` đều dùng `VARCHAR` hoặc `CHAR`.
2. **Nguyên tắc chọn khóa và ràng buộc:** Mỗi bảng có duy nhất một **Khóa chính (`PRIMARY KEY`)** luôn khác `NULL` và không trùng lặp (thường gắn `AUTO_INCREMENT` để máy tự đánh số `1, 2, 3...`). Ngoài khóa chính, một bảng có thể đặt nhiều ràng buộc **`UNIQUE`** (khóa cấm trùng lặp) cho những cột hoặc cặp cột không được phép lặp lại trong thực tế (ví dụ không có hai quyển sách trùng mã ISBN, hoặc một nhạc sĩ không đặt hai bản nhạc trùng tên).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Khi tạo bảng `nguoidoc` quản lý bạn đọc thư viện gồm các cột: `soThe` (mã thẻ có dạng `TV001`), `hoTen`, `ngaySinh`, `soDienThoai` (ví dụ `0987654321`), `soLanMuon` (số nguyên không âm). Hãy chọn kiểu dữ liệu và thuộc tính khóa phù hợp nhất cho từng cột trong MySQL.

**Cùng nghĩ trước khi làm.** Cột nào cần tính toán cộng trừ? Cột nào có thể có chữ cái hoặc số `0` ở đầu? Cột nào định danh duy nhất một bạn đọc?

:::step-walkthrough
::step{number="1" title="Phân loại nhóm định danh và chuỗi văn bản"}
- `soThe` chứa cả chữ và số (`TV001`), định danh duy nhất mỗi bạn đọc -> chọn `VARCHAR(20) PRIMARY KEY`.
- `hoTen` là chữ tiếng Việt độ dài thay đổi -> chọn `VARCHAR(100) NOT NULL`.
- `soDienThoai` bắt đầu bằng chữ số `0` (`0987654321`) và không đem đi cộng trừ -> chọn `VARCHAR(15)` (thường gắn thêm `UNIQUE`), tuyệt đối không dùng `INT`.
::
::step{number="2" title="Chọn kiểu ngày tháng và số lượng đếm"}
- `ngaySinh` là ngày lịch -> chọn `DATE`.
- `soLanMuon` là số nguyên đem đi cộng tăng dần mỗi lần mượn -> chọn `INT DEFAULT 0`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong bảng `bannhac(idBannhac, tenBannhac, idNhacsi)` của CSDL `mymusic`, người thiết kế muốn:
1. `idBannhac` là khóa chính tự động tăng khi thêm bài hát mới.
2. Hai nhạc sĩ khác nhau vẫn có thể sáng tác bài hát trùng tên (ví dụ cùng có bài "Quê hương"), nhưng **một nhạc sĩ không được có hai bản nhạc trùng tên nhau**.

Hãy giải thích cách đặt ràng buộc tối ưu nhất cho bảng `bannhac`.

:::step-walkthrough
::step{number="1" title="Đặt khóa chính tự tăng cho cột định danh"}
Cột `idBannhac` được khai báo `INT AUTO_INCREMENT PRIMARY KEY`. Nhờ khóa chính là mã số nội bộ, hai bản nhạc cùng tên "Quê hương" của hai nhạc sĩ khác nhau vẫn được cấp hai mã khác nhau hoàn toàn.
::
::step{number="2" title="Đặt ràng buộc UNIQUE kết hợp trên hai cột"}
Nếu chỉ đặt `UNIQUE(tenBannhac)` riêng lẻ, nhạc sĩ thứ hai sẽ bị chặn không được thêm bài trùng tên. Thay vào đó, ta đặt ràng buộc tổng hợp **`UNIQUE(tenBannhac, idNhacsi)`**: hệ thống chỉ báo lỗi nếu có hai dòng trùng **đồng thời** cả tên bản nhạc lẫn mã nhạc sĩ.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Vì sao phải chọn bộ mã utf8mb4 khi tạo CSDL trong MySQL/HeidiSQL?"}
Nếu để mặc định bộ ký tự `latin1`, hệ thống không lưu được dấu tiếng Việt khiến chuỗi như `"Tiến quân ca"` bị biến thành `"Ti?n quân ca"` hoặc báo lỗi ngay khi `INSERT`. Luôn chọn `utf8mb4` (collation `utf8mb4_unicode_ci`) ngay từ lúc tạo CSDL để hỗ trợ trọn vẹn tiếng Việt có dấu.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai chuẩn THPT nhánh ICT).** Một cửa hàng thiết kế bảng `sanpham(idSP, tenSP, donGia, maVach)` trong MySQL. Xét tính đúng sai của 4 phát biểu sau:
- a) Khai báo `maVach INT` giúp tiết kiệm bộ nhớ hơn và vẫn giữ nguyên được mã vạch 13 chữ số có số `0` ở đầu như `0893456123456`.
- b) Nếu `donGia` dùng kiểu `DECIMAL(12, 0)` (hoặc `BIGINT`) sẽ tính tổng tiền chính xác hơn so với dùng kiểu dấu phẩy động `FLOAT`.
- c) Một bảng chỉ được phép có tối đa 1 khóa chính (`PRIMARY KEY`), nhưng có thể có nhiều ràng buộc `UNIQUE` khác nhau trên các cột khác.
- d) Khi tạo khóa ngoại `idDanhMuc` trên bảng `sanpham` tham chiếu tới `idDanhMuc INT UNSIGNED` của bảng `danhmuc`, có thể khai báo cột khóa ngoại ở bảng `sanpham` là `INT` (có dấu) miễn là cùng tên cột.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo chuẩn kiểu dữ liệu và ràng buộc DBMS"}
- **Ý a) Sai:** Kiểu `INT` 32-bit chỉ chứa được tối đa khoảng $2{,}14 \times 10^9$ (10 chữ số), nên mã vạch 13 chữ số bị tràn số ngay lập tức, và các số `0` ở đầu cũng bị cắt mất. Phải dùng `CHAR(13)` hoặc `VARCHAR(20)`.
- **Ý b) Đúng:** Kiểu `FLOAT` biểu diễn số thực theo nhị phân gần đúng nên dễ lệch vài đồng khi cộng dồn hàng nghìn hóa đơn; tiền tệ phải dùng `DECIMAL` hoặc số nguyên `BIGINT`.
- **Ý c) Đúng:** `PRIMARY KEY` định danh hàng duy nhất của bảng (chỉ 1), còn `UNIQUE` bảo vệ tính không trùng lặp cho nhiều thuộc tính khác (ví dụ vừa `UNIQUE(maVach)` vừa `UNIQUE(tenSP)`).
- **Ý d) Sai:** Khóa ngoại và khóa chính tham chiếu bắt buộc phải **trùng khớp hoàn toàn kiểu dữ liệu và thuộc tính dấu** (`INT UNSIGNED` phải nối với `INT UNSIGNED`, nếu lệch sẽ báo lỗi `errno 150` khi tạo khóa ngoại).
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh bằng kịch bản phá lỗi thực tế"}
Khi chạy thử câu lệnh tạo bảng trên MySQL/SQLite:
1. Thử chèn `'0893456123456'` vào cột `INT` -> tràn giới hạn.
2. Thử cộng `0.1 + 0.2` ở dạng `FLOAT` -> ra `0.30000000000000004`.
3. Thử nối `INT` sang `INT UNSIGNED` -> MySQL từ chối `Cannot add foreign key constraint`.
Cả 3 thử nghiệm đều khớp hoàn toàn với kết luận ở góc nhìn 1.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Thứ tự tạo bảng, nhập liệu và toàn vẹn tham chiếu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hãy tưởng tượng quan hệ giữa bảng cha (`nhacsi`) và bảng con (`bannhac` chứa `idNhacsi`): mỗi bản nhạc sinh ra bắt buộc phải có một nhạc sĩ cha đã nằm sẵn trong danh bạ. Từ quy tắc tự nhiên này, mọi thứ tự thao tác đều suy ra được mà không cần học vẹt:

- **Khi tạo bảng và nhập liệu:** Phải làm **cha trước, con sau**. Chưa có bảng `nhacsi` thì bảng `bannhac` không biết trỏ khóa ngoại đi đâu; chưa có nhạc sĩ mã số `1` trong bảng `nhacsi` thì không thể nhập một bản nhạc có `idNhacsi = 1`.
- **Khi xóa dữ liệu hoặc xóa bảng:** Phải làm ngược lại, **con trước, cha sau** (trừ khi cố tình cài cơ chế tự động xóa dây chuyền `CASCADE`). Nếu trong `bannhac` vẫn còn 3 bài hát gắn mã `idNhacsi = 1` mà hệ thống cho phép xóa thẳng nhạc sĩ `1`, thì 3 bài hát kia lập tức trở thành "dữ liệu mồ côi" trỏ vào khoảng không!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho lược đồ CSDL `mymusic` gồm 4 bảng:
- `nhacsi(idNhacsi, tenNhacsi)`
- `casi(idCasi, tenCasi)`
- `bannhac(idBannhac, tenBannhac, idNhacsi)` với `idNhacsi` là khóa ngoại tham chiếu `nhacsi`.
- `banthuam(idBanthuam, idBannhac, idCasi)` với `idBannhac` tham chiếu `bannhac` và `idCasi` tham chiếu `casi`.

Hãy sắp xếp một thứ tự hợp lệ để **tạo mới 4 bảng** và **nhập dữ liệu mẫu** vào cả 4 bảng sao cho không gặp lỗi khóa ngoại.

**Cùng nghĩ trước khi làm.** Bảng nào không có mũi tên khóa ngoại trỏ đi đâu là bảng gốc (cha), làm trước nhất.

:::step-walkthrough
::step{number="1" title="Xác định các bảng độc lập không phụ thuộc bảng khác"}
`nhacsi` và `casi` không chứa khóa ngoại nào, nên phải tạo và nhập dữ liệu cho `nhacsi` và `casi` trước tiên (tạo bảng nào trước trong hai bảng này đều được).
::
::step{number="2" title="Xác định các tầng phụ thuộc tiếp theo"}
- Sau khi có `nhacsi`, mới tạo và nhập được bảng `bannhac` (vì `bannhac` cần `idNhacsi`).
- Cuối cùng, khi đã có cả `bannhac` lẫn `casi`, mới tạo và nhập được bảng `banthuam`.
Một thứ tự chuẩn là: `nhacsi` -> `casi` -> `bannhac` -> `banthuam`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong CSDL `mymusic` trên, bảng `nhacsi` có nhạc sĩ Văn Cao (`idNhacsi = 1`), và bảng `bannhac` đang có hai bản nhạc `"Tiến quân ca"` và `"Làng tôi"` đều có `idNhacsi = 1`. Nếu người quản trị chạy lệnh `DELETE FROM nhacsi WHERE idNhacsi = 1;` thì chuyện gì xảy ra trong ba trường hợp cài đặt khóa ngoại khác nhau: `ON DELETE RESTRICT`, `ON DELETE CASCADE`, và `ON DELETE SET NULL`?

:::step-walkthrough
::step{number="1" title="Trường hợp ON DELETE RESTRICT (mặc định an toàn)"}
Hệ quản trị CSDL từ chối thực hiện lệnh xóa và báo lỗi vi phạm ràng buộc khóa ngoại (`FOREIGN KEY constraint failed`), bảo vệ dữ liệu không bị mất vô tình. Muốn xóa Văn Cao, bắt buộc phải xóa hoặc chuyển chủ hai bản nhạc kia trước.
::
::step{number="2" title="Trường hợp ON DELETE CASCADE và ON DELETE SET NULL"}
- Với `ON DELETE CASCADE`: Hệ quản trị CSDL xóa nhạc sĩ Văn Cao và **tự động xóa luôn** hai bản nhạc `"Tiến quân ca"`, `"Làng tôi"` (và kéo theo các bản thu âm của chúng nếu `banthuam` cũng đặt `CASCADE`).
- Với `ON DELETE SET NULL`: Nhạc sĩ Văn Cao bị xóa, còn cột `idNhacsi` ở hai bản nhạc trong bảng `bannhac` được đổi thành `NULL` (chỉ chạy được nếu cột khóa ngoại `idNhacsi` cho phép nhận giá trị `NULL`).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu muốn xóa sạch toàn bộ 4 bảng của mymusic bằng DROP TABLE thì xóa theo thứ tự nào?"}
Ngược hoàn toàn với thứ tự tạo bảng (xóa bảng con trước, bảng cha sau): `banthuam` -> `bannhac` -> `casi` -> `nhacsi`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong hệ thống thư viện `thuvien` có 3 bảng:
- `nguoidoc(soThe, hoTen)`
- `sach(maSach, tenSach)`
- `muontra(idMuon, soThe, maSach, ngayMuon, ngayTra)`

Hiện tại bảng `muontra` đang lưu lịch sử 200 lượt mượn cũ của sinh viên khóa trước có `soThe = 'SV099'` (đã trả hết sách). Nhà trường muốn chuyển sang chính sách dùng `ON DELETE RESTRICT` để giữ trọn vẹn lịch sử mượn trả lâu dài, nhưng lại muốn xóa sinh viên `'SV099'` khỏi danh sách đang hoạt động. Nếu chạy `DELETE FROM nguoidoc WHERE soThe = 'SV099'` thì bị lỗi. Hãy phân tích hai cách giải quyết đúng kỹ thuật CSDL thực tế.

:::method-compare
::method-tab{title="Góc nhìn 1: Xóa mềm (Soft Delete) bằng cột trạng thái"}
Trong quản trị CSDL thực tế, lịch sử giao dịch (`muontra`, `hoadon`) là chứng từ không được phép xóa bừa bãi, và cũng không được đổi sang `ON DELETE CASCADE` vì sẽ làm bốc hơi toàn bộ thống kê số lượt mượn sách năm cũ!
Giải pháp chuẩn mực nhất là giữ nguyên bản ghi `'SV099'` và bổ sung một cột `trangThai BOOLEAN DEFAULT TRUE` (hoặc `ngayHetHan`) vào bảng `nguoidoc`. Khi bạn đọc ra trường, chỉ cần chạy:
```sql
UPDATE nguoidoc SET trangThai = FALSE WHERE soThe = 'SV099';
```
Các truy vấn mượn sách mới chỉ lọc `WHERE trangThai = TRUE`, vừa bảo vệ toàn vẹn 200 dòng lịch sử cũ, vừa không vi phạm khóa ngoại.
::
::method-tab{title="Góc nhìn 2: Phân tích rủi ro nếu cố tình xóa vật lý"}
Nếu nhất định muốn xóa dòng `'SV099'` khỏi `nguoidoc`:
- Nếu dùng `ON DELETE CASCADE`: Mất sạch 200 dòng lịch sử mượn sách -> sai lệch báo cáo số lần sách được mượn trong năm!
- Nếu dùng `ON DELETE SET NULL`: Phải gỡ ràng buộc `NOT NULL` trên `muontra.soThe`, dẫn đến có 200 phiếu mượn không biết ai đã mượn.
Vì vậy, đối chiếu hai phương án cho thấy: dùng khóa ngoại `RESTRICT` kết hợp cột đánh dấu trạng thái (Xóa mềm) là thiết kế an toàn duy nhất giữ được cả lịch sử lẫn tính toàn vẹn.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Truy vấn khai thác dữ liệu nhiều bảng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi dữ liệu được tách ra nhiều bảng để tránh dư thừa (tên nhạc sĩ ở bảng `nhacsi`, tên bản nhạc ở bảng `bannhac`, bản thu âm ở bảng `banthuam`), muốn nhìn lại bức tranh đầy đủ trên một bảng kết quả, ta phải **ghép các bảng lại dọc theo sợi dây khóa ngoại** bằng `INNER JOIN`.

Một mẹo tư duy giúp em không bao giờ viết rối câu SQL dài: hãy đọc truy vấn theo **đúng thứ tự máy tính thực thi**, chứ không phải thứ tự chữ cái viết trên giấy:
1. `FROM ... INNER JOIN ... ON ...`: Lắp ghép các bảng thành một bảng lớn tạm thời (nhớ gắn bí danh ngắn như `ns`, `bn`, `bt` và luôn ghi rõ `ns.idNhacsi` nếu hai bảng trùng tên cột).
2. `WHERE`: Lọc bỏ các dòng thô không thỏa điều kiện trước khi gom nhóm.
3. `GROUP BY`: Xếp các dòng còn lại vào từng nhóm (luôn gom theo cả `id` và `ten` để không gộp nhầm người trùng tên!).
4. `HAVING`: Lọc trên các nhóm đã gom (dùng cho điều kiện chứa `COUNT`, `SUM`, `AVG`).
5. `SELECT` và `ORDER BY ... LIMIT k`: Chọn các cột cần hiện, sắp xếp và lấy Top $k$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên CSDL `mymusic` gồm `nhacsi(idNhacsi, tenNhacsi)` và `bannhac(idBannhac, tenBannhac, idNhacsi)`, hãy viết câu lệnh SQL liệt kê danh sách gồm `tenBannhac` và `tenNhacsi` tương ứng của tất cả các bản nhạc.

**Cùng nghĩ trước khi làm.** Hai bảng này liên kết với nhau qua cột chung nào? Khi viết tên cột cần chỉ rõ thuộc bảng nào bằng bí danh.

:::step-walkthrough
::step{number="1" title="Xác định bảng và điều kiện nối"}
Bảng `bannhac` (bí danh `bn`) nối với bảng `nhacsi` (bí danh `ns`) qua điều kiện `bn.idNhacsi = ns.idNhacsi`.
::
::step{number="2" title="Viết câu lệnh SELECT hoàn chỉnh"}
```sql
SELECT bn.tenBannhac, ns.tenNhacsi
FROM bannhac AS bn
INNER JOIN nhacsi AS ns ON bn.idNhacsi = ns.idNhacsi;
```
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho thêm bảng `casi(idCasi, tenCasi)` và `banthuam(idBanthuam, idBannhac, idCasi)`. Hãy viết câu lệnh SQL liệt kê `idBanthuam`, `tenBannhac`, `tenNhacsi`, `tenCasi` của tất cả các bản thu âm do ca sĩ tên `'Lê Dung'` thể hiện.

:::step-walkthrough
::step{number="1" title="Vẽ đường nối chuỗi qua 4 bảng"}
Xuất phát từ `banthuam AS bt`:
- Nối sang `bannhac AS bn` theo `bt.idBannhac = bn.idBannhac`.
- Từ `bn` nối tiếp sang `nhacsi AS ns` theo `bn.idNhacsi = ns.idNhacsi`.
- Từ `bt` nối sang `casi AS cs` theo `bt.idCasi = cs.idCasi`.
::
::step{number="2" title="Gắn điều kiện lọc ở WHERE"}
```sql
SELECT bt.idBanthuam, bn.tenBannhac, ns.tenNhacsi, cs.tenCasi
FROM banthuam AS bt
INNER JOIN bannhac AS bn ON bt.idBannhac = bn.idBannhac
INNER JOIN nhacsi AS ns ON bn.idNhacsi = ns.idNhacsi
INNER JOIN casi AS cs ON bt.idCasi = cs.idCasi
WHERE cs.tenCasi = 'Lê Dung';
```
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao câu lệnh trên phải viết `bt.idBannhac` mà không viết gọn `idBannhac`?"}
Vì cả hai bảng `banthuam` và `bannhac` đều có cột tên là `idBannhac`. Nếu viết trống không, Hệ quản trị CSDL không biết em muốn lấy từ bảng nào và sẽ báo lỗi `Ambiguous column name` (tên cột mơ hồ).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Chuẩn Phần II nhánh ICT).** Trên lược đồ 4 bảng `mymusic` trên, hãy viết truy vấn liệt kê mã và tên từng nhạc sĩ cùng **tổng số bản thu âm** các sáng tác của nhạc sĩ đó (chỉ lấy những nhạc sĩ có ít nhất 2 bản thu âm), sắp xếp giảm dần theo số bản thu âm.

:::method-compare
::method-tab{title="Góc nhìn 1: Nối chuỗi INNER JOIN rồi GROUP BY theo khóa chính"}
```sql
SELECT ns.idNhacsi, ns.tenNhacsi, COUNT(bt.idBanthuam) AS SoBanThuAm
FROM nhacsi AS ns
INNER JOIN bannhac AS bn ON ns.idNhacsi = bn.idNhacsi
INNER JOIN banthuam AS bt ON bn.idBannhac = bt.idBannhac
GROUP BY ns.idNhacsi, ns.tenNhacsi
HAVING COUNT(bt.idBanthuam) >= 2
ORDER BY SoBanThuAm DESC;
```
Chú ý ba điểm quan trọng:
1. Chỉ nối 3 bảng cần thiết (`nhacsi`, `bannhac`, `banthuam`), **không nối thừa** bảng `casi` vì truy vấn không dùng thông tin ca sĩ.
2. Gom nhóm theo cả `ns.idNhacsi, ns.tenNhacsi` để không cộng dồn nhầm hai nhạc sĩ trùng tên, đồng thời tuân thủ chuẩn `ONLY_FULL_GROUP_BY` của MySQL 8.
3. Điều kiện `COUNT(...) >= 2` là điều kiện sau khi gom nhóm nên bắt buộc đặt ở `HAVING`, không được đặt ở `WHERE`.
::
::method-tab{title="Góc nhìn 2: Tách hai chặng bằng CTE hoặc Query trung gian trên Access"}
Khi dùng Microsoft Access (QBE) hoặc muốn tách bước kiểm tra trên bảng lớn, ta làm 2 chặng:
```sql
WITH BanThuAmTheoNhacSi AS (
    SELECT bn.idNhacsi, bt.idBanthuam
    FROM bannhac AS bn
    INNER JOIN banthuam AS bt ON bn.idBannhac = bt.idBannhac
)
SELECT ns.idNhacsi, ns.tenNhacsi, COUNT(t.idBanthuam) AS SoBanThuAm
FROM nhacsi AS ns
INNER JOIN BanThuAmTheoNhacSi AS t ON ns.idNhacsi = t.idNhacsi
GROUP BY ns.idNhacsi, ns.tenNhacsi
HAVING COUNT(t.idBanthuam) >= 2
ORDER BY SoBanThuAm DESC;
```
Chặng 1 giúp em kiểm tra ngay từng bản thu âm đã gắn đúng về `idNhacsi` chưa; chặng 2 mới ghép thêm tên nhạc sĩ và đếm tổng hợp. (Lưu ý cú pháp `WITH` cần MySQL 8.0+ hoặc tách thành 2 Query nối nhau trong Access).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Biểu mẫu, Báo cáo, Sao lưu và Phân quyền" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một Hệ quản trị CSDL hoàn chỉnh không chỉ có các bảng dữ liệu thô mà cần 4 lớp công cụ phối hợp với nhau:
- **Table (Bảng):** Nơi cất giữ dữ liệu gốc.
- **Query (Truy vấn):** Bộ lọc và tính toán, gom dữ liệu từ nhiều bảng theo yêu cầu.
- **Form (Biểu mẫu):** Màn hình giao tiếp thân thiện để nhân viên nhập/sửa từng hồ sơ một cách an toàn mà không chạm trực tiếp vào cấu trúc bảng.
- **Report (Báo cáo):** Bản trình bày đẹp, có phân nhóm, tổng hợp số liệu và tiêu đề để xuất in ấn định kỳ.

Đi kèm với vận hành là **Sao lưu (Backup)**, **Phục hồi (Restore)** và **Phân quyền tối thiểu (Least Privilege)**: chỉ cấp đúng quyền mà mỗi người cần để làm việc, và luôn cất bản sao lưu ở nơi tách rời máy chủ đang chạy.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Thư viện trường học có 4 công việc sau đây cần thực hiện bằng Hệ quản trị CSDL:
1. Chứa toàn bộ thông tin đầu sách và mã sách.
2. Tạo màn hình giao diện cho thủ thư nhập nhanh thông tin bạn đọc mới kèm danh sách xổ xuống chọn lớp.
3. Lọc ra danh sách các bạn đọc đang quá hạn trả sách tính đến hôm nay.
4. Xuất bảng thống kê tổng số lượt mượn theo từng tháng có logo trường để in nộp Ban Giám hiệu.

Hãy ghép 4 công việc trên với đúng 4 thành phần: **Table**, **Query**, **Form**, **Report**.

**Cùng nghĩ trước khi làm.** Việc nào lưu trữ thô, việc nào hỏi tìm dữ liệu, việc nào giúp nhập liệu, việc nào để in ấn tổng hợp?

:::step-walkthrough
::step{number="1" title="Ghép thành phần lưu trữ và truy xuất"}
- Việc (1) chứa dữ liệu gốc -> **Table (Bảng)**.
- Việc (3) trích lọc dữ liệu theo điều kiện ngày tháng -> **Query (Truy vấn)**.
::
::step{number="2" title="Ghép thành phần giao diện nhập và xuất in"}
- Việc (2) hỗ trợ giao diện nhập từng bản ghi an toàn -> **Form (Biểu mẫu)**.
- Việc (4) trình bày số liệu tổng hợp theo định dạng in ấn -> **Report (Báo cáo)**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Khi kết xuất (Export) CSDL `mymusic` thành tệp `.sql` trên HeidiSQL để sao lưu định kỳ, hộp thoại hiển thị hai nhóm tùy chọn cho **Table(s)** và **Data**:
- Ở mục Table(s): có các lựa chọn `No create`, `Create`, `Drop + Create`.
- Ở mục Data: có các lựa chọn `No data`, `Insert`, `Delete + Insert`.

Nếu em muốn tạo một tệp sao lưu **hoàn chỉnh** có thể mang sang một máy chủ mới tinh để phục hồi y nguyên cả cấu trúc bảng lẫn dữ liệu, em phải chọn tổ hợp nào? Điều gì xảy ra nếu lỡ để Data là `No data`?

:::step-walkthrough
::step{number="1" title="Chọn tổ hợp xuất cấu trúc kèm dữ liệu đầy đủ"}
Để phục hồi được trên máy mới hoặc ghi đè an toàn lên máy cũ bị lỗi, ta chọn **`Create`** (hoặc **`Drop + Create`** để xóa bản lỗi trước khi tạo lại) ở mục Table(s), và **`Insert`** ở mục Data.
::
::step{number="2" title="Hậu quả nếu chọn No data"}
Nếu để Data là `No data` (chỉ xuất cấu trúc / `Structure only`), tệp `.sql` chỉ chứa các lệnh `CREATE TABLE` tạo ra những cái vỏ bảng rỗng không có một dòng dữ liệu nào bên trong. Khi sự cố mất dữ liệu thật xảy ra, tệp backup đó hoàn toàn vô dụng!
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao không nên lưu tệp sao lưu .sql ở ngay cùng ổ cứng chứa MySQL?"}
Nếu ổ cứng đó bị hỏng vật lý hoặc bị mã độc mã hóa dữ liệu (Ransomware) tấn công, cả CSDL gốc lẫn tệp sao lưu sẽ bị mất cùng một lúc. Nguyên tắc an toàn là luôn lưu bản sao lưu sang một thiết bị nhớ độc lập hoặc dịch vụ lưu trữ đám mây riêng biệt, và thỉnh thoảng phải thử chạy phục hồi (Restore) để chắc chắn tệp backup không bị lỗi.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Phân tích tình huống quản trị thực tế).** Một nhà sách triển khai CSDL bán hàng trên MySQL cho ba nhóm người dùng: (1) Khách hàng tra cứu sách trên ki-ốt tại cửa hàng; (2) Nhân viên thu ngân lập hóa đơn; (3) Quản trị viên hệ thống. Hiện tại, chủ cửa hàng dùng chung một tài khoản `root` (toàn quyền) cho cả phần mềm tra cứu ở ki-ốt lẫn máy thu ngân, và đặt sao lưu tự động lúc 0 giờ hằng đêm lưu thẳng vào thư mục `D:\Backup` trên cùng máy chủ đó. Hãy phân tích ít nhất 3 rủi ro nghiêm trọng của cấu hình trên và đề xuất phương án khắc phục chuẩn mực.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo nguyên tắc Phân quyền tối thiểu"}
1. **Rủi ro dùng chung tài khoản `root`:** Máy tra cứu ở ki-ốt chỉ cần đọc danh sách sách, nhưng vì đăng nhập bằng `root` nên nếu có lỗ hổng hoặc ai đó nghịch phá, họ có thể chạy `DROP DATABASE` xóa sạch toàn bộ dữ liệu kinh doanh!
2. **Rủi ro thu ngân được quyền xóa hóa đơn cũ:** Nhân viên thu ngân chỉ cần `SELECT` (xem thông tin sách) và `INSERT` (tạo hóa đơn mới), không nên cấp quyền `DELETE` hay `DROP TABLE` để tránh gian lận hoặc xóa nhầm dữ liệu.
**Khắc phục:** Tạo 3 tài khoản riêng: `kiosk_user` chỉ có quyền `SELECT`; `cashier_user` chỉ có `SELECT, INSERT` trên bảng hóa đơn; chỉ giữ `admin` có quyền quản trị cấu trúc (`CREATE, ALTER, DROP`) và chỉ đăng nhập khi bảo trì.
::
::method-tab{title="Góc nhìn 2: Kiểm tra quy trình Sao lưu và Phục hồi (3-2-1)"}
3. **Rủi ro đặt sao lưu ở `D:\Backup` trên cùng máy chủ vật lý:** Nếu máy chủ cháy nguồn, hỏng ổ cứng, bị trộm hoặc dính virus mã hóa toàn bộ ổ đĩa, cả CSDL đang chạy lẫn thư mục `D:\Backup` đều mất sạch.
**Khắc phục:** Áp dụng sao lưu tách rời (gửi bản sao `.sql` sang ổ đĩa mạng, USB chuyên dụng cất ngoài hoặc đám mây được mã hóa) và thực hiện kiểm thử phục hồi (Restore Drill) định kỳ sang một máy thử nghiệm để xác nhận tệp `.sql` hoạt động trọn vẹn (đủ cả `CREATE TABLE`, `INSERT INTO`, bộ mã `utf8mb4` và ràng buộc khóa ngoại).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Khi thực hành trên HeidiSQL/Access hoặc làm câu hỏi Đúng/Sai nhánh ICT, học sinh thường vấp phải 4 tình huống rất dễ sửa dưới đây:

::trap-alert{title="Vướng 1: Chọn kiểu INT cho Số điện thoại, Mã số thuế hoặc Số CCCD"}
Nhiều bạn thấy số điện thoại chỉ toàn chữ số nên chọn `INT`. Ngay khi lưu `0912345678`, chữ số `0` ở đầu biến mất thành `912345678`; còn số CCCD 12 chữ số vượt quá ngưỡng $2{,}14 \times 10^9$ của `INT` 32-bit khiến hệ thống báo lỗi tràn số! Mẹo tự kiểm tra trong 2 giây: tự hỏi "Mình có bao giờ lấy hai giá trị của cột này cộng lại hay tính trung bình không?". Nếu câu trả lời là Không, chắc chắn phải dùng `VARCHAR` hoặc `CHAR`.
::

::trap-alert{title="Vướng 2: Chỉ GROUP BY theo cột tên mà quên kèm khóa chính ID"}
Nếu viết `GROUP BY tenNhacsi` thay vì `GROUP BY idNhacsi, tenNhacsi`, hệ thống sẽ gộp thành tích của hai nhạc sĩ khác nhau trùng tên thành một người duy nhất, đồng thời bị MySQL 8 từ chối chạy nếu trong `SELECT` có lấy `idNhacsi` (`ONLY_FULL_GROUP_BY`). Luôn đưa khóa chính vào `GROUP BY` trước rồi mới tới cột tên.
::

::trap-alert{title="Vướng 3: Quên chỉ định tiền tố bảng khi cột trùng tên và lệch kiểu khóa ngoại"}
Khi nối `nhacsi` và `bannhac`, cả hai bảng đều có cột `idNhacsi`. Nếu không viết rõ `ns.idNhacsi` hay `bn.idNhacsi`, câu SQL sẽ chết ngay với lỗi `Ambiguous column name`. Ngoài ra, khi tạo khóa ngoại, kiểu dữ liệu (kể cả `UNSIGNED` hay độ dài `VARCHAR`) phải khớp y hệt với khóa chính của bảng cha, nếu không MySQL sẽ báo lỗi `errno 150`.
::

::trap-alert{title="Vướng 4: Quên chọn Data khi Export backup và quên bộ mã utf8mb4"}
Xuất tệp `.sql` mà vô tình chọn `Structure only` (`No data`) sẽ chỉ giữ được khung bảng rỗng tuếch. Tương tự, tạo bảng mà quên chọn `utf8mb4` sẽ làm hỏng toàn bộ dấu tiếng Việt thành `???`. Luôn mở nhanh tệp `.sql` xuất ra bằng trình soạn thảo văn bản để kiểm tra xem bên trong đã có cả `CREATE TABLE`, `INSERT INTO` và chữ tiếng Việt hiển thị bình thường chưa.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài thực hành SQL tương tác, mô phỏng giao diện DBMS và ngân hàng đề thi cho Chương 4 Tin học 11 (nhánh ICT):

### Mẫu trình bày nội dung tối ưu và cầu nối công cụ

1. **Lược đồ thực tế 4 bảng đặt cố định làm bản đồ dẫn đường.** Hiển thị sơ đồ `mymusic` hoặc `thuvien` ở đầu bài học với đầy đủ kiểu dữ liệu (`INT AUTO_INCREMENT`, `VARCHAR(255)`, `DATE`), ký hiệu `PK`, `UQ`, `FK` và mũi tên tham chiếu.
2. **Chuỗi "Cài đặt bảng -> Nhập dữ liệu -> Thử phá ràng buộc".** Mỗi bài thực hành nên kèm 1 tình huống cố tình làm sai (trùng `UNIQUE`, nhập khóa ngoại không tồn tại, xóa bản ghi cha đang có con) kèm thông báo lỗi thật của MySQL/SQLite và giải thích nguyên nhân.
3. **Bảng đối chiếu thao tác HeidiSQL/MySQL với Microsoft Access.** Giúp học sinh dù học KNTT, CTST hay Cánh diều đều ánh xạ ngay được tên nút bấm sang câu lệnh SQL chuẩn thi THPT.
4. **Quy trình kiểm thử bản sao lưu (Backup & Restore Drill).** Nhấn mạnh nguyên tắc bản sao lưu chưa từng thử phục hồi thì chưa chắc đã dùng được.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** GFM Table, Task List, Alert Callouts (`ComarkMarkdownRenderer`) và `LogicTileSorterManipulative` (`interactive-lab.ts`, dùng cho kéo thả chọn kiểu dữ liệu hoặc phân loại Table/Query/Form/Report).
- **Khối mới đề xuất (`sql-schema` nâng cấp - P0):** Hiển thị đầy đủ thuộc tính thực hành của DBMS (`AUTO_INCREMENT`, `UNIQUE`, chính sách xóa `RESTRICT`/`CASCADE`).
- **Khối mới đề xuất (`sql-sandbox` chế độ DDL + DML + DQL + Export/Restore - P0):** Nâng cấp thêm nút "Kiểm tra ràng buộc" (hiển thị lỗi `FOREIGN KEY constraint failed` / `UNIQUE constraint failed` bằng tiếng Việt) và nút "Kết xuất tệp `.sql` mô phỏng".
- **Khối mới đề xuất (`db-gui-walkthrough` - P1):** Mô phỏng bảng thiết kế cột (Tên trường, Kiểu dữ liệu, Độ dài, Nullable, Khóa, Giá trị mặc định) như trong HeidiSQL/Access ngay trên trình duyệt.

````markdown
```sql-sandbox
{
  "title": "Thực hành CSDL Quản lý âm nhạc (mymusic)",
  "enableForeignKeys": true,
  "allowExportDump": true,
  "seedSql": "CREATE TABLE nhacsi(idNhacsi INTEGER PRIMARY KEY AUTOINCREMENT, tenNhacsi TEXT NOT NULL); CREATE TABLE bannhac(idBannhac INTEGER PRIMARY KEY AUTOINCREMENT, tenBannhac TEXT NOT NULL, idNhacsi INTEGER NOT NULL REFERENCES nhacsi(idNhacsi) ON DELETE RESTRICT, UNIQUE(tenBannhac, idNhacsi)); INSERT INTO nhacsi(tenNhacsi) VALUES ('Văn Cao'),('Phạm Tuyên'); INSERT INTO bannhac(tenBannhac, idNhacsi) VALUES ('Tiến quân ca',1),('Làng tôi',1),('Chiếc đèn ông sao',2);",
  "starterQuery": "-- Thử xóa nhạc sĩ 1 để quan sát cơ chế bảo vệ ON DELETE RESTRICT\nDELETE FROM nhacsi WHERE idNhacsi = 1;"
}
```
````

````markdown
```db-gui-walkthrough
{
  "tableName": "nguoidoc",
  "mode": "schema-builder",
  "fields": [
    { "name": "soThe", "expectedType": "VARCHAR", "expectedKey": "PRIMARY", "nullable": false },
    { "name": "hoTen", "expectedType": "VARCHAR", "expectedKey": "NONE", "nullable": false },
    { "name": "ngaySinh", "expectedType": "DATE", "expectedKey": "NONE", "nullable": true },
    { "name": "soDienThoai", "expectedType": "VARCHAR", "expectedKey": "UNIQUE", "nullable": false }
  ]
}
```
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (nhánh ICT) | Vùng ăn điểm lớn nhất của thí sinh ICT: 2 câu Phần II riêng nhánh ICT (2,0 điểm) và củng cố câu chung CSDL Phần II (1,0 điểm) | NB đến VD | Dự án số và quản trị dữ liệu lớp 12 nhánh ICT |
| Thực hành dự án số | Thiết kế lược đồ, kiểm thử ràng buộc toàn vẹn, xuất báo cáo và sao lưu | TH đến VD | Chứng chỉ Tin học ứng dụng và dự án cuối cấp |

- **Tỷ lệ ngân hàng bài tập tương tự:** (1) Thiết kế bảng, kiểu dữ liệu, `AUTO_INCREMENT`, `UNIQUE`, khóa ngoại (25%); (2) Câu hỏi Phần II Đúng/Sai chuyên biệt nhánh ICT quanh lược đồ 3 đến 4 bảng thực tế (35%); (3) Truy vấn thực hành trên `sql-sandbox` với `JOIN` 2 đến 3 bảng và `GROUP BY`/`HAVING` (25%); (4) Chẩn đoán sự cố quản trị từ thông báo lỗi DBMS (15%).

### Điểm mù kỹ thuật cần lưu ý

1. **Rào cản cài đặt MySQL + HeidiSQL trên máy học sinh ở nhà.** Lỗi xung đột cổng 3306, quên mật khẩu `root` hoặc dùng macOS/Chromebook (HeidiSQL chủ yếu chạy trên Windows) khiến nhiều em bỏ thực hành. `sql-sandbox` và `db-gui-walkthrough` chạy trên trình duyệt giải quyết triệt để vấn đề này.
2. **Đứt gãy thuật ngữ giữa nhánh Access (Cánh diều) và MySQL/HeidiSQL (KNTT/CTST).** Cần tách rõ phần "Bản chất chuẩn thi THPT" và phần "Thao tác trên công cụ (Tab HeidiSQL / Tab Access)".
3. **Thiếu thực hành về phân quyền tối thiểu và sao lưu có kiểm chứng.** Học sinh quen dùng tài khoản `root` toàn quyền nên dễ quên nguyên tắc chỉ cấp `SELECT` cho khách tra cứu.
4. **Dữ liệu mẫu quá sạch, không phản ánh lỗi thực tế.** Bộ dữ liệu mẫu trong `sql-sandbox` phải cố ý cài sẵn hai nhạc sĩ trùng tên hoặc hai sách cùng tựa khác tác giả để học sinh thấy giá trị của `GROUP BY id, ten`.
5. **Chưa kết nối dữ liệu xuất từ CSDL sang phân tích và trực quan hóa ở lớp 12.** Bổ sung nút xuất kết quả truy vấn thống kê ra tệp CSV để nối sang dự án số lớp 12.
