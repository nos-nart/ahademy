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

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Nếu Chương 2 cung cấp lý thuyết về mô hình quan hệ và ngôn ngữ SQL trên giấy, thì chương chuyên biệt của định hướng Tin học ứng dụng (ICT) này đưa toàn bộ quy trình vận hành một Hệ quản trị CSDL (DBMS) thực tế vào tay học sinh. Học sinh không chỉ viết truy vấn đọc dữ liệu mà còn phải đóng vai người quản trị CSDL: khởi tạo CSDL với bảng mã UTF-8 chuẩn tiếng Việt, chọn đúng kiểu dữ liệu và kích thước cho từng trường, thiết lập khóa chính tự tăng (`AUTO_INCREMENT`), ràng buộc khóa cấm (`UNIQUE`), ràng buộc khóa ngoại kèm chính sách xóa/cập nhật (`RESTRICT`, `CASCADE`), nhập liệu đúng thứ tự cha trước con sau, tạo truy vấn tổng hợp nhiều bảng, xuất biểu mẫu/báo cáo (trên Access hoặc từ kết quả truy vấn), sao lưu tệp `.sql` và phục hồi khi gặp sự cố.

### Giải thích trực quan (ELI5)
Chương 2 giống như bản vẽ kiến trúc của một nhà kho thông minh. Chương 4 nhánh ICT chính là công đoạn xây dựng nhà kho thật: chọn đúng kích thước kệ cho từng loại hàng (kiểu dữ liệu `INT`, `VARCHAR`, `DATE`, `DECIMAL`), lắp ổ khóa kiểm tra không cho bỏ hai mã hàng giống nhau vào cùng kệ (`PRIMARY KEY` / `UNIQUE`), lắp dây nối giữa kệ đơn hàng và kệ khách hàng để không thể bán hàng cho một khách hàng không tồn tại (`FOREIGN KEY`), lập sổ nhập nhanh cho nhân viên (Form), in bảng kê cuối tháng cho giám đốc (Report) và định kỳ sao chép sổ cái sang tủ chống cháy (Backup & Restore).

### Điểm chạm thực tế
Các bài toán thực hành trong SGK như Quản lý danh sách âm nhạc (`mymusic` với bảng `nhacsi`, `casi`, `bannhac`, `banthuam`), Quản lý thư viện trường học (`thuvien` với `nguoidoc`, `sach`, `muontra`) hay Quản lý điểm thi đều là phiên bản thu nhỏ của hệ thống quản trị doanh nghiệp (ERP), phần mềm bán hàng (POS) và hệ thống thông tin trường học ngoài đời thực. Chỉ một quyết định sai khi thiết kế như lưu số điện thoại bằng kiểu `INT` (làm mất số `0` ở đầu) hay dùng `FLOAT` lưu tiền tệ (gây sai số lẻ) đều để lại hậu quả thật trong vận hành.

### Phân hóa định hướng CS và ICT
- **Đây là chương chuyên biệt của định hướng Tin học ứng dụng (ICT).** Thí sinh đăng ký thi Tốt nghiệp THPT theo nhánh ICT sẽ trực tiếp gặp 2 câu Phần II riêng nhánh ICT (2,0 điểm) xoay quanh cấu trúc bảng thực tế, ràng buộc khóa ngoại, câu truy vấn nối nhiều bảng, sao lưu phục hồi và phân tích thao tác trên Hệ quản trị CSDL.
- **Đối chiếu với nhánh CS.** Học sinh nhánh CS học Cấu trúc dữ liệu và Thuật toán thay cho chương thực hành DBMS này; khi thi THPT, thí sinh nhánh CS làm 2 câu Phần II nhánh CS còn thí sinh nhánh ICT làm 2 câu Phần II nhánh ICT.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Sử dụng phần mềm nguồn mở **MySQL** (hoặc MariaDB) làm máy chủ CSDL và **HeidiSQL** làm phần mềm khách giao diện đồ họa, xoay quanh CSDL mẫu `mymusic` (Quản lý âm nhạc) và quản lý thẻ thư viện; dạy chi tiết tạo bảng, khóa `AUTO_INCREMENT`, `UNIQUE`, `FOREIGN KEY`, truy vấn `INNER JOIN` 2 đến 3 bảng, tạo người dùng và sao lưu/phục hồi bằng tệp kết xuất `.sql`.
- **Chân trời sáng tạo (CTST).** Hỗ trợ linh hoạt cả MySQL/HeidiSQL và công cụ trực quan, chú trọng thao tác tạo biểu mẫu nhập liệu (Form), báo cáo thống kê (Report) và kiểm thử tính toàn vẹn dữ liệu qua tình huống quản lý điểm học sinh và quản lý kinh doanh nhỏ.
- **Cánh diều (CD).** Cho phép chọn thực hành trên **Microsoft Access** (mạnh về công cụ kéo thả tạo Relationships, Query Design QBE, Form Wizard, Report Wizard) hoặc Hệ quản trị CSDL nguồn mở tương đương, nhấn mạnh quy trình khép kín từ tạo bảng đến xuất báo cáo in ấn.

### Mục tiêu học sinh cần đạt
- Chọn chính xác kiểu dữ liệu (`INT`, `BIGINT`, `DECIMAL`, `VARCHAR`, `CHAR`, `DATE`, `DATETIME`, `BOOLEAN`) và ràng buộc (`PRIMARY KEY`, `AUTO_INCREMENT`, `NOT NULL`, `UNIQUE`, `DEFAULT`, `FOREIGN KEY`) cho từng trường thực tế.
- Thực hiện đúng trình tự tạo bảng, thiết lập khóa ngoại, nhập/sửa/xóa bản ghi và giải thích chính xác lý do DBMS báo lỗi khi vi phạm toàn vẹn khóa chính, khóa cấm hoặc khóa ngoại.
- Viết và đọc hiểu câu truy vấn `SELECT` kết hợp `INNER JOIN` 2 đến 4 bảng, `LEFT JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY` trên lược đồ thực tế như `mymusic` hoặc `thuvien`.
- Hiểu rõ vai trò, quy trình thực hiện và rủi ro của sao lưu dữ liệu (Backup/Export `.sql`), phục hồi dữ liệu (Restore/Import), phân quyền tài khoản người dùng và phân biệt chức năng của Bảng (Table), Truy vấn (Query), Biểu mẫu (Form) và Báo cáo (Report).

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Thiết kế trường dữ liệu, kiểu dữ liệu và ràng buộc trong DBMS
- **Dạng 1.1: Chọn kiểu dữ liệu phù hợp cho trường thực tế (NB/TH).** Dấu hiệu nhận biết là yêu cầu chọn kiểu cho `SoDienThoai` (`VARCHAR`, không phải `INT`), `SoCCCD` (`CHAR(12)`/`VARCHAR(12)`), `NgaySinh` (`DATE`), `DonGia`/`Luong` (`DECIMAL` hoặc `BIGINT`, tránh `FLOAT`), `MaTuTang` (`INT AUTO_INCREMENT`).
- **Dạng 1.2: Phân biệt và thiết lập các loại khóa/ràng buộc trong HeidiSQL hoặc Access (TH).** Dấu hiệu nhận biết là câu hỏi phân biệt `PRIMARY KEY` (duy nhất và không được `NULL`, mỗi bảng chỉ có 1) với `UNIQUE` (chống trùng lặp như cặp `(tenBannhac, idNhacsi)`, có thể có nhiều ràng buộc `UNIQUE` trên một bảng) và `FOREIGN KEY`.

### Dạng 2: Nhập liệu, cập nhật và kiểm soát toàn vẹn tham chiếu thực tế
- **Dạng 2.1: Xác định thứ tự tạo bảng, nhập dữ liệu và xóa dữ liệu hợp lệ (TH/VD).** Dấu hiệu nhận biết là lược đồ 3 đến 4 bảng nối dây chuyền (ví dụ `nhacsi` -> `bannhac` -> `banthuam` <- `casi`) và đề hỏi phải tạo/nhập bảng nào trước, hoặc xóa bảng nào trước để không lỗi ràng buộc khóa ngoại.
- **Dạng 2.2: Phân tích hành vi `ON DELETE RESTRICT` vs `ON DELETE CASCADE` vs `ON DELETE SET NULL` (VD).** Dấu hiệu nhận biết là câu hỏi dự đoán điều gì xảy ra với các dòng bản thu âm khi xóa một nhạc sĩ khỏi bảng `nhacsi`.

### Dạng 3: Truy vấn khai thác dữ liệu nhiều bảng (Trọng tâm đề thi ICT)
- **Dạng 3.1: Truy vấn nối 2 đến 3 bảng qua khóa ngoại (`INNER JOIN` chuỗi) (TH/VD).** Dấu hiệu nhận biết là lược đồ `mymusic` (lấy `tenBannhac`, `tenNhacsi`, `tenCasi` bằng cách nối `banthuam` với `bannhac`, `nhacsi` và `casi`).
- **Dạng 3.2: Truy vấn thống kê kết hợp lọc nhóm và sắp xếp top $k$ (`GROUP BY`, `HAVING`, `ORDER BY ... DESC LIMIT k`) (VD/VDC).** Dấu hiệu nhận biết là yêu cầu tìm 3 cuốn sách được mượn nhiều nhất trong tháng, hoặc danh sách nhạc sĩ có từ 5 bản nhạc trở lên.

### Dạng 4: Quản trị CSDL, Biểu mẫu, Báo cáo, Sao lưu và Phục hồi
- **Dạng 4.1: Phân biệt vai trò của Table, Query, Form và Report (NB/TH).** Dấu hiệu nhận biết là tình huống giao diện nhập liệu thân thiện chống gõ sai cho nhân viên (Form), trích lọc dữ liệu theo điều kiện (Query) và xuất bản tổng hợp nhóm in ấn cuối kỳ (Report).
- **Dạng 4.2: Quy trình Sao lưu (Backup), Phục hồi (Restore) và Phân quyền truy cập (TH/VD).** Dấu hiệu nhận biết là câu hỏi về tùy chọn khi kết xuất tệp `.sql` trên HeidiSQL (chỉ xuất cấu trúc, chỉ xuất dữ liệu, hay xuất cả cấu trúc và dữ liệu kèm `DROP TABLE IF EXISTS`), nguyên tắc lưu bản sao lưu sang thiết bị/đám mây độc lập, và nguyên tắc phân quyền tối thiểu (`SELECT` cho người tra cứu, `INSERT/UPDATE` cho thủ thư).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán khai thác CSDL nhiều bảng chuẩn mực của nhánh ICT (mô phỏng trực tiếp lược đồ `mymusic` KNTT hoặc `thuvien` trong đề THPT): **Cho 4 bảng `nhacsi(idNhacsi, tenNhacsi)`, `casi(idCasi, tenCasi)`, `bannhac(idBannhac, tenBannhac, idNhacsi)`, `banthuam(idBanthuam, idBannhac, idCasi)`. Hãy liệt kê tên từng nhạc sĩ cùng tổng số bản thu âm của các sáng tác do nhạc sĩ đó viết (chỉ lấy những nhạc sĩ có ít nhất 2 bản thu âm), sắp xếp giảm dần theo số bản thu âm.**

### Cách 1: Nối chuỗi `INNER JOIN` tường minh theo sơ đồ khóa ngoại rồi `GROUP BY` theo khóa chính
- **Đoạn mã SQL.**

```sql
SELECT ns.idNhacsi, ns.tenNhacsi, COUNT(bt.idBanthuam) AS SoBanThuAm
FROM nhacsi AS ns
INNER JOIN bannhac AS bn ON ns.idNhacsi = bn.idNhacsi
INNER JOIN banthuam AS bt ON bn.idBannhac = bt.idBannhac
GROUP BY ns.idNhacsi, ns.tenNhacsi
HAVING COUNT(bt.idBanthuam) >= 2
ORDER BY SoBanThuAm DESC;
```

- **Khi nào dùng.** Cách chuẩn mực nhất cho cả viết tay SQL lẫn đọc hiểu câu hỏi Phần II nhánh ICT, hoạt động đồng nhất trên MySQL, PostgreSQL, SQLite và Access SQL.
- **Ưu điểm.** Rõ ràng từng cặp khóa nối (`ns.idNhacsi = bn.idNhacsi`, `bn.idBannhac = bt.idBannhac`), tách biệt hoàn toàn điều kiện nối (`ON`) với điều kiện lọc (`WHERE`/`HAVING`). Gom nhóm theo cả `ns.idNhacsi, ns.tenNhacsi` giúp tránh gộp nhầm hai nhạc sĩ trùng tên!
- **Giới hạn dễ sai.** Học sinh hay gom nhóm chỉ theo `tenNhacsi` (gây gộp nhầm người trùng họ tên), hoặc nối thừa cả bảng `casi` dù câu hỏi không dùng thông tin ca sĩ (dễ gây sai số nếu khóa ngoại `idCasi` cho phép `NULL` hoặc làm câu truy vấn phức tạp không cần thiết).

### Cách 2: Phân tích từng chặng bằng truy vấn trung gian (CTEs / View hoặc tách bước QBE trong Access)
- **Đoạn mã minh họa (dùng CTE `WITH` hoặc tách Query con trên Access).**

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

- **Khi nào dùng.** Khi làm việc trên Access (tạo Query 1 nối `bannhac` và `banthuam`, rồi tạo Query 2 thống kê từ Query 1) hoặc khi bài toán có 4 đến 5 bảng cần kiểm tra trung gian tránh rối mắt.
- **Ưu điểm.** Chia nhỏ bài toán lớn thành hai bước đơn giản, kiểm chứng được bảng kết quả bước 1 trước khi gom nhóm ở bước 2.
- **Giới hạn dễ sai.** Cú pháp `WITH` cần MySQL 8.0+ hoặc SQLite 3.8.3+; một số bản MySQL 5.7 cũ ở phòng máy trường học chưa hỗ trợ CTE.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy chọn kiểu `INT` cho `SoDienThoai`, `MaSoThue`, `SoCCCD`, `MaBuuChinh`.** Nếu lưu số điện thoại `0912345678` bằng kiểu `INT`, Hệ quản trị CSDL lập tức cắt mất chữ số `0` ở đầu thành `912345678`, thậm chí số CCCD 12 chữ số vượt quá ngưỡng $2,14 \times 10^9$ của `INT` 32-bit gây lỗi tràn số! Nguyên tắc vàng là chỉ dùng kiểu số (`INT`/`DECIMAL`) cho dữ liệu thực sự đem đi cộng trừ nhân chia; mọi mã định danh có số 0 đầu hoặc dài đều dùng `VARCHAR` hoặc `CHAR`.
2. **Bẫy dùng `GROUP BY tenNhacsi` thay vì `GROUP BY idNhacsi, tenNhacsi`.** Nếu có hai nhạc sĩ khác nhau cùng tên "Nguyễn Văn A", gom nhóm chỉ theo cột tên sẽ cộng dồn thành tích của hai người thành một và sai chuẩn `ONLY_FULL_GROUP_BY` của MySQL 8.
3. **Bẫy không đồng bộ kiểu dữ liệu và thuộc tính `UNSIGNED` khi tạo Khóa ngoại.** Trong MySQL/HeidiSQL, nếu cột khóa chính `idNhacsi` khai báo là `INT UNSIGNED` nhưng cột khóa ngoại ở bảng `bannhac` lại khai báo `INT` (có dấu), MySQL sẽ báo lỗi không tạo được ràng buộc khóa ngoại (`errno 150`). Khóa ngoại bắt buộc phải trùng khớp chính xác kiểu dữ liệu với khóa chính tham chiếu.
4. **Bẫy lỗi tiếng Việt trong MySQL/HeidiSQL khi quên chọn bộ ký tự `utf8mb4`.** Chọn sai bộ mã `latin1` làm toàn bộ dấu tiếng Việt biến thành dấu chấm hỏi `???` ngay sau khi lưu.
5. **Bẫy sao lưu sai chế độ và lưu bản sao lưu trên cùng ổ cứng bị hỏng.** Khi kết xuất `.sql` trong HeidiSQL, nếu tích chọn "Chỉ xuất cấu trúc" (`Structure only`) mà quên chọn dữ liệu (`Data`), tệp sao lưu sẽ rỗng sạch bản ghi khi phục hồi. Ngoài ra, lưu tệp backup trên cùng phân vùng ổ cứng của máy chủ CSDL sẽ mất trắng cả hai nếu ổ cứng hỏng hoặc bị Ransomware mã hóa.
6. **Bẫy không chỉ định tiền tố tên bảng khi nối 2 bảng có cột trùng tên.** Nếu cả `nhacsi` và `bannhac` đều có cột `idNhacsi`, viết `SELECT idNhacsi FROM nhacsi JOIN bannhac ...` sẽ báo lỗi `Ambiguous column name` (cột mơ hồ). Bắt buộc ghi rõ `nhacsi.idNhacsi` hoặc dùng bí danh `ns.idNhacsi`.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Lược đồ thực tế 4 bảng đặt cố định làm bản đồ dẫn đường.** Hiển thị sơ đồ `mymusic` hoặc `thuvien` ở đầu bài học với đầy đủ kiểu dữ liệu (`INT AUTO_INCREMENT`, `VARCHAR(255)`, `DATE`), biểu tượng `PK`, `UQ` (`UNIQUE`), `FK` và mũi tên tham chiếu.
2. **Thẻ "Cài đặt bảng -> Nhập dữ liệu -> Thử phá ràng buộc".** Thay vì chỉ trình bày thao tác thành công, mỗi phần thực hành đều thiết kế 1 bài thử cố tình làm sai (nhập trùng khóa cấm, nhập khóa ngoại không tồn tại, xóa bản ghi cha đang có con) kèm thông báo lỗi thật của MySQL/SQLite và giải thích nguyên nhân.
3. **Bảng đối chiếu thao tác 2 công cụ phổ biến (HeidiSQL/MySQL vs Microsoft Access).** Một bảng nhỏ 2 cột giúp học sinh dù học bộ KNTT, CTST hay CD đều ánh xạ ngay được tên nút bấm và lệnh SQL tương đương.
4. **Quy trình kiểm thử bản sao lưu (Backup & Restore Drill).** Nhấn mạnh nguyên tắc quản trị thực chiến là một bản sao lưu chưa từng thử phục hồi thì chưa chắc đã dùng được.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table và Task List (`ComarkMarkdownRenderer`).** Tốt cho bảng chọn kiểu dữ liệu, bảng so sánh HeidiSQL vs Access và danh sách kiểm tra quy trình tạo CSDL và sao lưu.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Rất hợp cho bài tập kéo thả chọn đúng kiểu dữ liệu (`INT` / `DECIMAL` / `VARCHAR` / `DATE` / `BOOLEAN`) cho 12 trường thực tế, hoặc phân loại tác vụ thuộc Table / Query / Form / Report.
- **Alert Callouts (`> [!WARNING]`, `> [!CAUTION]`).** Cảnh báo lỗi mất số 0 của số điện thoại, lỗi xóa nhầm không có `WHERE` và lỗi sai kiểu khóa ngoại.

### Các khối cần xây mới hoặc nâng cấp
- **`sql-schema` (kèm ràng buộc `UQ`, `AUTO_INCREMENT`, `ON DELETE`) [Ưu tiên P0, Xây mới].** Mở rộng từ Chương 2 để hiển thị đầy đủ thuộc tính thực hành của DBMS (`AUTO_INCREMENT`, `UNIQUE`, chính sách xóa khóa ngoại `RESTRICT`/`CASCADE`).
- **`sql-sandbox` (chế độ Đa thao tác DDL + DML + DQL + Export/Restore) [Ưu tiên P0, Xây mới].** Nâng cấp thêm nút "Kiểm tra ràng buộc" (chạy một loạt câu `INSERT`/`DELETE` thử nghiệm và hiện thông báo lỗi `FOREIGN KEY constraint failed` / `UNIQUE constraint failed` bằng tiếng Việt) và nút "Kết xuất tệp `.sql` mô phỏng" để học sinh đọc tận mắt cấu trúc một tệp backup gồm `CREATE TABLE` và `INSERT INTO`.

```sql-sandbox
{
  "title": "Thực hành CSDL Quản lý âm nhạc (mymusic)",
  "enableForeignKeys": true,
  "allowExportDump": true,
  "seedSql": "CREATE TABLE nhacsi(idNhacsi INTEGER PRIMARY KEY AUTOINCREMENT, tenNhacsi TEXT NOT NULL); CREATE TABLE bannhac(idBannhac INTEGER PRIMARY KEY AUTOINCREMENT, tenBannhac TEXT NOT NULL, idNhacsi INTEGER NOT NULL REFERENCES nhacsi(idNhacsi) ON DELETE RESTRICT, UNIQUE(tenBannhac, idNhacsi)); INSERT INTO nhacsi(tenNhacsi) VALUES ('Văn Cao'),('Phạm Tuyên'); INSERT INTO bannhac(tenBannhac, idNhacsi) VALUES ('Tiến quân ca',1),('Làng tôi',1),('Chiếc đèn ông sao',2);",
  "starterQuery": "-- Thử xóa nhạc sĩ 1 để quan sát cơ chế bảo vệ ON DELETE RESTRICT\nDELETE FROM nhacsi WHERE idNhacsi = 1;"
}
```

- **`db-gui-walkthrough` (hoặc `::step-walkthrough` có thẻ giao diện mô phỏng bảng thiết kế cột) [Ưu tiên P1, Xây mới].** Cho phép học sinh thực hành điền bảng thiết kế cấu trúc (Tên trường, Kiểu dữ liệu, Độ dài, Cho phép NULL, Khóa, Giá trị mặc định) như trong HeidiSQL/Access ngay trên trình duyệt mà không cần cài máy chủ MySQL.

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

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Dạng thiết kế bảng và kiểu dữ liệu (NB/TH, 25%).** Chọn kiểu dữ liệu, thiết lập `AUTO_INCREMENT`, `UNIQUE`, xác định khóa chính/khóa ngoại cho bài toán quản lý thư viện, phòng khám, cửa hàng, rạp chiếu phim.
- **Dạng Phần II Đúng/Sai chuyên biệt nhánh ICT (35%).** Cho ngữ cảnh một hệ thống quản lý thực tế kèm lược đồ 3 đến 4 bảng, yêu cầu đánh giá 4 phát biểu về: cách thiết kế thêm bảng/khóa mới, câu lệnh truy vấn nối 3 bảng, thao tác cập nhật/xóa vi phạm ràng buộc, và giải pháp sao lưu/phân quyền.
- **Dạng truy vấn thực hành trên `sql-sandbox` (25%).** Tự viết câu lệnh `JOIN` 2 đến 3 bảng và thống kê `GROUP BY` / `HAVING` trên bộ dữ liệu mẫu (`mymusic`, `thuvien`, `banhang`).
- **Dạng chẩn đoán sự cố quản trị (15%).** Đọc thông báo lỗi của DBMS (trùng khóa chính, thiếu giá trị khóa ngoại, lỗi cột mơ hồ `ambiguous column`, lỗi mất dữ liệu khi restore) và chọn đúng cách khắc phục.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (nhánh ICT).** Đây là vùng ăn điểm lớn nhất của thí sinh chọn định hướng ICT, trực tiếp chiếm **2 câu Phần II riêng nhánh ICT (2,0 điểm)** và củng cố vững chắc cho câu chung CSDL ở Phần II (1,0 điểm) cùng các câu Phần I.
- **Dự án thực hành và chứng chỉ Tin học ứng dụng.** Là nền tảng cho phần triển khai dự án số cuối cấp ở lớp 12 và các chứng chỉ dữ liệu cơ bản.

## 8. Những điểm có thể đang bỏ sót

1. **Rào cản cài đặt MySQL + HeidiSQL trên máy học sinh ở nhà.** Việc cài đặt MySQL Server trên Windows (đặc biệt lỗi xung đột cổng 3306, quên mật khẩu `root`, lỗi dịch vụ không khởi động) hoặc dùng macOS/Chromebook (HeidiSQL chủ yếu chạy trên Windows) là rào cản số một khiến học sinh ICT bỏ thực hành ở nhà. Tích hợp `sql-sandbox` và `db-gui-walkthrough` chạy hoàn toàn trong trình duyệt giải quyết triệt để rào cản này.
2. **Đứt gãy thuật ngữ giữa nhánh Access (Cánh diều) và nhánh MySQL/HeidiSQL (KNTT/CTST).** Đề thi Tốt nghiệp THPT là đề chung quốc gia cho cả 3 bộ SGK nên đề thi chính thức sẽ không hỏi mẹo bấm nút riêng của một phần mềm cụ thể mà kiểm tra bản chất thiết kế bảng, khóa, toàn vẹn dữ liệu, SQL chuẩn và tư duy quản trị (sao lưu, phân quyền, biểu mẫu, báo cáo). Bài học trên Ahademy cần tách rõ phần "Bản chất chuẩn thi THPT" và phần "Thao tác trên công cụ (Tab HeidiSQL / Tab Access)".
3. **Thiếu thực hành về phân quyền tối thiểu và sao lưu có kiểm chứng.** Học sinh thường làm quen với tài khoản `root` toàn quyền nên quên mất trong thực tế ứng dụng chỉ cấp quyền đọc (`SELECT`) cho khách tra cứu và quyền hạn chế cho nhân viên nhập liệu để giảm rủi ro xóa nhầm hoặc rò rỉ dữ liệu.
4. **Dữ liệu mẫu quá sạch, không phản ánh lỗi thực tế.** Nếu mọi dòng dữ liệu mẫu đều không trùng tên và không có `NULL`, học sinh sẽ không bao giờ hiểu vì sao cần `GROUP BY id, ten` thay vì `GROUP BY ten`. Bộ dữ liệu mẫu trong `sql-sandbox` phải cố ý cài sẵn hai nhạc sĩ trùng tên hoặc hai sách cùng tựa nhưng khác tác giả.
5. **Chưa kết nối dữ liệu xuất từ CSDL sang phân tích và trực quan hóa ở lớp 12.** Bổ sung một bước nhỏ xuất kết quả truy vấn thống kê ra định dạng CSV giúp học sinh ICT thấy rõ đường nối từ Hệ quản trị CSDL lớp 11 sang dự án số và phân tích dữ liệu lớp 12.
