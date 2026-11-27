---
topicId: inf-11-02-co-so-du-lieu-quan-he-va-sql
subject: informatics
grade: 11
chapterNumber: 2
title: Cơ sở dữ liệu quan hệ và ngôn ngữ truy vấn SQL
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 5: Giới thiệu các hệ cơ sở dữ liệu)
  - Chân trời sáng tạo (Chủ đề F: Giới thiệu các hệ cơ sở dữ liệu)
  - Cánh diều (Chủ đề F: Giới thiệu các hệ cơ sở dữ liệu)
examWeight: "THPT Tin học: 18-24% (trọng tâm lớn ở cả Phần I và 1 câu chung bắt buộc của Phần II Đúng/Sai về thiết kế bảng, khóa và câu lệnh SQL)"
estimatedStudyHours: 18
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
unlocks:
  - inf-11-04-ict-thuc-hanh-he-quan-tri-csdl
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Cơ sở dữ liệu quan hệ và ngôn ngữ truy vấn SQL

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Khi dữ liệu phình to lên hàng chục nghìn học sinh hay hàng triệu đơn hàng, việc nhét toàn bộ thông tin vào một bảng tính Excel khổng lồ sẽ sụp đổ vì ba bệnh kinh niên: dư thừa dữ liệu (lặp đi lặp lại tên và địa chỉ khách hàng ở mọi hóa đơn), mất nhất quán khi cập nhật (sửa số điện thoại ở dòng này nhưng quên dòng kia) và mất dữ liệu ngoài ý muốn khi xóa. Cơ sở dữ liệu quan hệ (Relational Database) giải quyết tận gốc vấn đề đó bằng cách tách thực thể độc lập thành các bảng gọn sạch, gắn định danh duy nhất cho từng dòng bằng **Khóa chính (Primary Key)** và nối các bảng lại với nhau bằng **Khóa ngoại (Foreign Key)**. Ngôn ngữ SQL (Structured Query Language) là ngôn ngữ khai báo giúp ta mô tả **muốn lấy kết quả gì** (thay vì viết vòng lặp `for` chỉ dẫn từng bước như Python), còn Hệ quản trị CSDL (DBMS) tự tính toán cách truy xuất tối ưu nhất.

### Giải thích trực quan (ELI5)
Hãy tưởng tượng thư viện trường học ghi sổ mượn sách. Nếu mỗi lần một bạn mượn sách, thủ thư phải chép lại toàn bộ họ tên, ngày sinh, lớp, số điện thoại phụ huynh của bạn đó cùng tên sách, tác giả, nhà xuất bản, thì quyển sổ vừa dày cộp vừa dễ ghi nhầm. Thay vào đó, thư viện lập 3 cuốn sổ riêng: Sổ Độc Giả (mỗi bạn có 1 Mã Thẻ duy nhất), Sổ Sách (mỗi cuốn có 1 Mã Sách duy nhất) và Sổ Mượn Trả (chỉ cần ghi Mã Thẻ, Mã Sách, Ngày Mượn). Mã Thẻ trong Sổ Độc Giả là Khóa chính; Mã Thẻ ghi trong Sổ Mượn Trả là Khóa ngoại nối ngược về Sổ Độc Giả.

### Điểm chạm thực tế
Mọi ứng dụng web và di động hiện đại như hệ thống quản lý điểm VNEDU, đặt vé máy bay, ngân hàng số, thương mại điện tử và chính nền tảng Ahademy đều lưu trạng thái người dùng, bài học và lịch sử làm bài trong CSDL quan hệ (PostgreSQL, MySQL, SQLite). Hiểu đúng quan hệ `1:N`, `N:M` và viết truy vấn `JOIN`, `GROUP BY` là kỹ năng thiết yếu bậc nhất của cả sinh viên CNTT lẫn chuyên viên phân tích dữ liệu.

### Phân hóa định hướng CS và ICT
- **Phần cốt lõi chung (bắt buộc thi THPT Phần I và Phần II chung).** Cả hai nhánh đều phải nắm vững khái niệm CSDL, Hệ quản trị CSDL, các thuộc tính cơ bản của CSDL, mô hình CSDL quan hệ (bảng, bản ghi, trường, khóa chính, khóa cấm/ứng viên, khóa ngoại, liên kết giữa các bảng) và các câu lệnh SQL nền tảng (DDL, DML, DQL).
- **Nhánh ICT.** Học tiếp chuyên sâu thực hành thao tác trên Hệ quản trị CSDL cụ thể (MySQL/HeidiSQL hoặc SQLite/Access) ở chương `04-ict-thuc-hanh-he-quan-tri-csdl`, chú trọng truy vấn nối nhiều bảng, biểu mẫu, báo cáo và sao lưu phục hồi.
- **Nhánh CS.** Tiếp cận sâu hơn góc nhìn cấu trúc dữ liệu đằng sau bảng và chỉ mục (Index / B-Tree giúp tìm nhanh thay vì quét tuần tự toàn bảng), tính toán đại số quan hệ (chọn, chiếu, kết nối) và tương tác SQL từ chương trình Python.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Dùng hệ thống ví dụ xuyên suốt về CSDL Quản lý âm nhạc (`nhacsi`, `banthuam`, `bannhac`, `casi`) và Quản lý học sinh/thư viện; giới thiệu đầy đủ 3 nhóm lệnh SQL (DDL, DML, DCL), phân biệt khóa chính đơn và khóa chính tổ hợp, nhấn mạnh tính toàn vẹn tham chiếu.
- **Chân trời sáng tạo (CTST).** Khai thác ví dụ quản lý bán hàng và quản lý điểm trường học, nhấn mạnh sơ đồ liên kết bảng và quá trình chuyển từ nhu cầu quản lý thực tế sang tập hợp các bảng quan hệ không dư thừa.
- **Cánh diều (CD).** Chú trọng trực quan hóa các dị thường dữ liệu khi lưu 1 bảng phẳng duy nhất để học sinh tự nhận ra nhu cầu tách bảng và thiết lập khóa ngoài, trình bày cú pháp SQL tinh gọn theo chuẩn SQL-92.

### Mục tiêu học sinh cần đạt
- Phân tích đúng các tính chất của CSDL (tính cấu trúc, không dư thừa, độc lập dữ liệu, toàn vẹn, nhất quán, bảo mật và an toàn) và phân biệt CSDL, Hệ quản trị CSDL với Hệ CSDL.
- Xác định chính xác Khóa chính (đơn hoặc tổ hợp), Khóa ứng viên và Khóa ngoại trong một lược đồ nhiều bảng, biết cách tách quan hệ nhiều-nhiều (`N:M`) thành hai quan hệ một-nhiều (`1:N`) qua bảng trung gian.
- Đọc hiểu, viết và truy vết chính xác kết quả bảng trả về của câu lệnh SQL chứa `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `SELECT`, `DISTINCT`, `WHERE`, `INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING`, `ORDER BY` và truy vấn lồng.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Khái niệm CSDL, Hệ quản trị CSDL và tính chất CSDL
- **Dạng 1.1: Phân biệt CSDL, Hệ quản trị CSDL (DBMS), Phần mềm ứng dụng CSDL và Hệ CSDL (NB).** Dấu hiệu nhận biết là câu hỏi nhận diện MySQL, PostgreSQL, SQLite, Microsoft Access là Hệ quản trị CSDL chứ không phải bản thân dữ liệu.
- **Dạng 1.2: Nhận diện tính chất và cơ chế bảo vệ CSDL (NB/TH).** Dấu hiệu nhận biết là tình huống phân quyền truy cập, sao lưu định kỳ, kiểm soát truy cập đồng thời (tránh bán cùng một ghế xem phim cho hai người) hoặc ràng buộc điểm thi nằm trong $[0, 10]$.

### Dạng 2: Thiết kế mô hình quan hệ, Khóa chính và Khóa ngoại
- **Dạng 2.1: Chọn Khóa chính và phân biệt Khóa ứng viên, Khóa chính tổ hợp (TH).** Dấu hiệu nhận biết là bảng có nhiều cột duy nhất (như `MaHS` và `SoCCCD`), hoặc bảng trung gian `BangDiem(MaHS, MaMon, HocKy, Diem)` cần khóa chính tổ hợp `(MaHS, MaMon, HocKy)`.
- **Dạng 2.2: Xác định Khóa ngoại và kiểm tra toàn vẹn tham chiếu (TH/VD).** Dấu hiệu nhận biết là đề cho 2 đến 4 bảng và hỏi thứ tự hợp lệ khi thêm (`INSERT`) hoặc xóa (`DELETE`) bản ghi mà không vi phạm ràng buộc khóa ngoại.
- **Dạng 2.3: Tách bảng loại bỏ dư thừa và dị thường cập nhật (VD/VDC).** Dấu hiệu nhận biết là câu hỏi Phần II cho một bảng phẳng bị lặp dữ liệu (ví dụ bảng Hóa Đơn chứa cả Tên Hàng, Đơn Giá, Tên Khách) và đánh giá phương án tách thành 2 hoặc 3 bảng kèm khóa nối.

### Dạng 3: Ngôn ngữ SQL định nghĩa (DDL) và cập nhật dữ liệu (DML)
- **Dạng 3.1: Phân loại nhóm lệnh DDL, DML, DCL và đọc câu lệnh `CREATE TABLE` (NB/TH).** Dấu hiệu nhận biết là lệnh `CREATE`, `ALTER`, `DROP` (DDL) so với `INSERT`, `UPDATE`, `DELETE` (DML) và `GRANT`, `REVOKE` (DCL).
- **Dạng 3.2: Truy vết tác động của `INSERT`, `UPDATE`, `DELETE` có `WHERE` (TH/VD).** Dấu hiệu nhận biết là yêu cầu xác định số dòng bị ảnh hưởng hoặc trạng thái bảng sau khi chạy lệnh cập nhật/xóa (bao gồm bẫy thiếu mệnh đề `WHERE`).

### Dạng 4: Truy vấn dữ liệu (DQL) với `SELECT`, `JOIN`, `GROUP BY` và `HAVING`
- **Dạng 4.1: Lọc, sắp xếp và loại trùng cơ bản (`WHERE`, `AND`/`OR`, `LIKE`, `BETWEEN`, `IN`, `DISTINCT`, `ORDER BY`) (TH).** Dấu hiệu nhận biết là truy vấn trên 1 bảng duy nhất, tìm chuỗi bắt đầu bằng ký tự cho trước (`LIKE 'Ng%'`) hoặc sắp xếp nhiều tiêu chí.
- **Dạng 4.2: Kết nối nhiều bảng (`INNER JOIN`, `LEFT JOIN`) (VD).** Dấu hiệu nhận biết là yêu cầu lấy thông tin nằm rải rác trên 2 đến 3 bảng (ví dụ tên học sinh ở bảng `HocSinh`, tên lớp ở bảng `Lop`, điểm ở bảng `Diem`).
- **Dạng 4.3: Thống kê gom nhóm (`GROUP BY`, `HAVING`) và truy vấn lồng (Subquery) (VD/VDC).** Dấu hiệu nhận biết là yêu cầu tính tổng/trung bình/đếm theo từng nhóm, lọc nhóm có số lượng lớn hơn ngưỡng (phải dùng `HAVING` chứ không dùng `WHERE`), hoặc tìm bản ghi có giá trị lớn nhất theo từng nhóm.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán truy vấn khó kinh điển (chuẩn mực câu VD/VDC Phần II đề THPT): **Cho hai bảng `HocSinh(MaHS, HoTen, MaLop)` và `DiemThi(MaHS, MaMon, Diem)`. Hãy viết câu lệnh SQL tìm danh sách các học sinh chưa có bất kỳ bản ghi điểm thi nào trong bảng `DiemThi`, và tính số môn đã có điểm của từng học sinh (kể cả học sinh có 0 môn).**

### Cách 1: Dùng `LEFT JOIN` kết hợp kiểm tra `IS NULL` và hàm `COUNT(cột)`
- **Đoạn mã SQL.**

```sql
-- 1. Tìm học sinh chưa có điểm nào
SELECT hs.MaHS, hs.HoTen
FROM HocSinh AS hs
LEFT JOIN DiemThi AS dt ON hs.MaHS = dt.MaHS
WHERE dt.MaHS IS NULL;

-- 2. Đếm số môn đã có điểm cho mọi học sinh (kể cả 0 môn)
SELECT hs.MaHS, hs.HoTen, COUNT(dt.MaMon) AS SoMonCoDiem
FROM HocSinh AS hs
LEFT JOIN DiemThi AS dt ON hs.MaHS = dt.MaHS
GROUP BY hs.MaHS, hs.HoTen;
```

- **Khi nào dùng.** Khi cần giữ lại toàn bộ bản ghi ở bảng bên trái (như liệt kê mọi học sinh kể cả người vắng thi, mọi sản phẩm kể cả món bán được 0 đơn) và tổng hợp trên cùng một lượt kết nối.
- **Ưu điểm.** Rất tự nhiên khi mở rộng sang thống kê đếm/tổng (như yêu cầu 2), hoạt động ổn định ngay cả khi bảng `DiemThi` có giá trị `NULL` ở cột khác.
- **Giới hạn dễ sai.** Nếu dùng `COUNT(*)` thay vì `COUNT(dt.MaMon)`, học sinh chưa có điểm nào vẫn bị đếm thành `1` vì `LEFT JOIN` tạo ra một dòng ghép toàn `NULL` ở phía bảng `DiemThi`.

### Cách 2: Dùng truy vấn lồng (Subquery) với `NOT EXISTS` hoặc `NOT IN`
- **Đoạn mã SQL.**

```sql
-- Cách 2a: NOT EXISTS (an toàn tuyệt đối với NULL)
SELECT hs.MaHS, hs.HoTen
FROM HocSinh AS hs
WHERE NOT EXISTS (
    SELECT 1
    FROM DiemThi AS dt
    WHERE dt.MaHS = hs.MaHS
);

-- Cách 2b: NOT IN (cẩn thận bẫy NULL!)
SELECT MaHS, HoTen
FROM HocSinh
WHERE MaHS NOT IN (
    SELECT MaHS
    FROM DiemThi
    WHERE MaHS IS NOT NULL
);
```

- **Khi nào dùng.** Khi bài toán chỉ cần kiểm tra tồn tại hoặc không tồn tại ở bảng thứ hai mà không cần lấy thêm cột nào từ bảng thứ hai.
- **Ưu điểm.** Đọc gần sát với câu tiếng Việt ("chọn học sinh mà không tồn tại dòng điểm tương ứng"), không bị nhân bản dòng khi một học sinh có nhiều dòng điểm.
- **Giới hạn dễ sai.** Trong cách `NOT IN`, nếu truy vấn con lỡ trả về dù chỉ một giá trị `NULL` (khi quên lọc `IS NOT NULL`), toàn bộ biểu thức `MaHS NOT IN (..., NULL)` đánh giá thành `UNKNOWN` theo logic 3 trị của SQL nên kết quả trả về **0 dòng** (rỗng hoàn toàn).

### Cách 3: Tư duy theo thứ tự thực thi logic của SQL để truy vết tay trong phòng thi
- **Quy tắc ghi nhớ.** Thứ tự **viết** SQL là `SELECT -> FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT`, nhưng thứ tự **máy thực thi** thực sự là:
  1. `FROM` và `JOIN` (tạo bảng ghép thô).
  2. `WHERE` (lọc từng dòng trước khi gom nhóm).
  3. `GROUP BY` (chia các dòng thành từng xô nhóm).
  4. `HAVING` (lọc từng xô nhóm sau khi tính hàm gộp).
  5. `SELECT` và `DISTINCT` (chọn cột hiển thị và gắn bí danh `AS`).
  6. `ORDER BY` và `LIMIT` (sắp xếp và cắt kết quả).
- **Khi nào dùng.** Mọi khi học sinh cần kiểm tra một câu SQL trong đề Đúng/Sai có chạy lỗi cú pháp hay không (ví dụ dùng bí danh cột định nghĩa trong `SELECT` để lọc ngay ở `WHERE` sẽ báo lỗi, hoặc lọc điều kiện trên bảng phải của `LEFT JOIN` đặt ở `WHERE` thay vì `ON` sẽ biến `LEFT JOIN` thành `INNER JOIN`).

## 4. Các bẫy đề thi kinh điển

1. **Bẫy `NULL` trong `COUNT(*)` so với `COUNT(ten_cot)` và phép so sánh `= NULL`.** Trong SQL, `NULL` nghĩa là "chưa biết giá trị", không phải số `0` hay chuỗi rỗng `''`. Do đó `WHERE Diem = NULL` luôn sai (phải viết `IS NULL`). Đồng thời `COUNT(*)` đếm mọi dòng kể cả dòng chứa `NULL`, còn `COUNT(Diem)` chỉ đếm các dòng có `Diem` khác `NULL`; hàm `AVG(Diem)` cũng bỏ qua dòng `NULL` ở mẫu số thay vì chia cho tổng số dòng.
2. **Bẫy nhầm `WHERE` và `HAVING`.** Học sinh hay viết `WHERE COUNT(MaHS) > 30` hoặc `WHERE AVG(Diem) >= 8`. Các hàm gộp (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) không được phép nằm trong `WHERE` vì `WHERE` chạy trước `GROUP BY`; phải viết trong `HAVING`.
3. **Bẫy tích Đề-các (Cartesian Product) do quên điều kiện `ON` khi nối bảng.** Viết `SELECT * FROM HocSinh, Lop` mà quên `WHERE HocSinh.MaLop = Lop.MaLop` sẽ ghép mọi học sinh với mọi lớp (nếu có 500 học sinh và 15 lớp sẽ sinh ra 7500 dòng vô nghĩa).
4. **Bẫy thứ tự thao tác vi phạm toàn vẹn tham chiếu khóa ngoại.** Xóa một lớp trong bảng `Lop` khi vẫn còn học sinh thuộc lớp đó trong bảng `HocSinh` (nếu không cấu hình `ON DELETE CASCADE`) sẽ bị DBMS từ chối. Tương tự, chèn bản ghi vào bảng con (`DiemThi`) với `MaHS` chưa hề tồn tại ở bảng cha (`HocSinh`) cũng bị từ chối.
5. **Bẫy đặt điều kiện lọc bảng phải vào `WHERE` làm hỏng `LEFT JOIN`.** Khi cần liệt kê mọi lớp và số học sinh nữ, nếu viết `LEFT JOIN HocSinh ON ... WHERE GioiTinh = 'Nữ'` thì những lớp không có học sinh nữ (có `GioiTinh` là `NULL`) sẽ bị `WHERE` loại bỏ sạch. Phải chuyển điều kiện `AND hs.GioiTinh = 'Nữ'` lên mệnh đề `ON`.
6. **Bẫy thiếu `WHERE` trong `UPDATE` hoặc `DELETE`, và bẫy độ ưu tiên `AND` cao hơn `OR`.** Viết `WHERE Lop = '11A1' OR Lop = '11A2' AND Diem >= 8` được máy hiểu là `Lop = '11A1' OR (Lop = '11A2' AND Diem >= 8)`, chọn luôn cả học sinh điểm thấp của lớp 11A1. Bắt buộc phải bọc ngoặc đơn `(Lop = '11A1' OR Lop = '11A2') AND Diem >= 8`.
7. **Bẫy chọn sai cột làm Khóa chính.** Chọn `HoTen` hoặc `NgaySinh` làm khóa chính của bảng `HocSinh` là sai vì có thể trùng nhau; hoặc chọn khóa chính tổ hợp dư thừa cột không cần thiết (không tối thiểu).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Bộ dữ liệu mẫu xuyên suốt chương (Mini-Database 3 bảng).** Dùng cùng một lược đồ nhỏ gọn (3 bảng, mỗi bảng 4 đến 6 dòng có chủ ý cài 1 dòng `NULL` và 1 thực thể chưa có liên kết con) xuyên suốt mọi ví dụ `SELECT`, `INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING` để học sinh không mất công học lại ngữ cảnh mới ở mỗi mục.
2. **Sơ đồ đường nối Khóa ngoại đi kèm bảng dữ liệu thu nhỏ.** Đặt các bảng cạnh nhau với nhãn `PK` (biểu tượng chìa khóa hoặc badge chữ đậm) và mũi tên rõ nét từ `FK` chỉ vào `PK` đích cùng ký hiệu lực lượng `1` và `N`.
3. **Biểu đồ băng chuyền 6 bước thực thi SQL.** Minh họa trực quan bảng dữ liệu ban đầu bị thu hẹp hoặc gom nhóm thế nào sau từng bước `FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`.
4. **Bảng so sánh cặp dễ nhầm.** Đặt cạnh nhau `INNER JOIN` vs `LEFT JOIN`, `WHERE` vs `HAVING`, `COUNT(*)` vs `COUNT(col)`, `DELETE` vs `DROP` với đúng một bộ dữ liệu đầu vào và kết quả đầu ra khác biệt rõ rệt.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table (`ComarkMarkdownRenderer`).** Hiển thị tốt bảng dữ liệu đầu vào và bảng kết quả truy vấn tĩnh.
- **Alert Callouts (`> [!WARNING]`, `> [!IMPORTANT]`).** Nhấn mạnh bẫy `NULL`, bẫy `AND`/`OR` và quy tắc toàn vẹn tham chiếu.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Dùng ngay để học sinh phân loại câu lệnh SQL vào 3 nhóm DDL / DML / DCL, hoặc ghép thuộc tính với loại khóa (PK / FK / Khóa ứng viên / Thuộc tính thường).
- **Plain `<pre>` code block.** Hiện chưa có tô màu từ khóa SQL (`SELECT`, `FROM`, `JOIN`, `GROUP BY`), chưa có số dòng và chưa chạy được câu lệnh.

### Các khối cần xây mới hoặc nâng cấp
- **Nâng cấp code block `sql` (syntax highlight, line numbers, copy button) [Ưu tiên P0, Nâng cấp].** Giúp học sinh tách biệt rõ từ khóa SQL, tên bảng, chuỗi hằng và chú thích.
- **`er-diagram` / `sql-schema` [Ưu tiên P0, Xây mới].** `cs-graph` hiện chỉ vẽ nút tròn tĩnh, hoàn toàn không biểu diễn được cấu trúc bảng (tên bảng, danh sách cột, kiểu dữ liệu, nhãn `PK`/`FK`/`NOT NULL`) và đường nối lực lượng `1:1`, `1:N`, `N:M`.

```sql-schema
{
  "tables": [
    {
      "name": "Lop",
      "columns": [
        { "name": "MaLop", "type": "VARCHAR(10)", "pk": true },
        { "name": "TenLop", "type": "VARCHAR(50)", "notNull": true }
      ]
    },
    {
      "name": "HocSinh",
      "columns": [
        { "name": "MaHS", "type": "VARCHAR(10)", "pk": true },
        { "name": "HoTen", "type": "VARCHAR(100)", "notNull": true },
        { "name": "MaLop", "type": "VARCHAR(10)", "fk": "Lop.MaLop" }
      ]
    },
    {
      "name": "DiemThi",
      "columns": [
        { "name": "MaHS", "type": "VARCHAR(10)", "pk": true, "fk": "HocSinh.MaHS" },
        { "name": "MaMon", "type": "VARCHAR(10)", "pk": true },
        { "name": "Diem", "type": "DECIMAL(4,2)" }
      ]
    }
  ],
  "relations": [
    { "from": "Lop.MaLop", "to": "HocSinh.MaLop", "cardinality": "1:N" },
    { "from": "HocSinh.MaHS", "to": "DiemThi.MaHS", "cardinality": "1:N" }
  ]
}
```

- **`sql-sandbox` (Thực thi SQL thật trên trình duyệt bằng SQLite WASM / `sql.js`) [Ưu tiên P0, Xây mới].** Cho phép học sinh chạy trực tiếp câu lệnh `SELECT`/`JOIN`/`GROUP BY` trên bộ bảng nạp sẵn, xem kết quả tức thì, nút "Khôi phục dữ liệu gốc" sau khi thử `UPDATE`/`DELETE`, và chế độ chấm tự động so sánh tập kết quả (result set comparison) với đáp án chuẩn.

```sql-sandbox
{
  "seedSql": "CREATE TABLE Lop(MaLop TEXT PRIMARY KEY, TenLop TEXT); CREATE TABLE HocSinh(MaHS TEXT PRIMARY KEY, HoTen TEXT, MaLop TEXT REFERENCES Lop(MaLop)); INSERT INTO Lop VALUES ('11A1','Lớp 11A1'),('11A2','Lớp 11A2'); INSERT INTO HocSinh VALUES ('HS01','Nguyễn An','11A1'),('HS02','Trần Bình',NULL);",
  "starterQuery": "SELECT hs.HoTen, l.TenLop\nFROM HocSinh AS hs\nLEFT JOIN Lop AS l ON hs.MaLop = l.MaLop;",
  "expectedColumns": ["HoTen", "TenLop"],
  "enableForeignKeys": true
}
```

- **`sql-pipeline-trace` [Ưu tiên P1, Xây mới].** Khối bấm từng bước xem bảng trung gian sau `FROM/JOIN`, sau `WHERE`, sau `GROUP BY`, sau `HAVING` và sau `SELECT` giúp xóa triệt để nhầm lẫn `WHERE` và `HAVING`.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Dạng nhận diện khái niệm và ràng buộc (NB/TH, 30%).** Phân biệt CSDL/DBMS, chọn khóa chính/khóa ngoại hợp lệ, kiểm tra lệnh thêm/xóa nào bị lỗi toàn vẹn tham chiếu.
- **Dạng đọc câu SQL suy ra bảng kết quả (Trace SQL, 30%).** Cho sẵn 2 bảng nhỏ (4 đến 5 dòng) có chứa `NULL` và một câu lệnh `SELECT ... JOIN ... GROUP BY ... HAVING`, yêu cầu xác định chính xác số dòng và giá trị trả về.
- **Dạng Phần II Đúng/Sai tích hợp ngữ cảnh thực tế (25%).** Cho tình huống quản lý (thư viện, bán hàng, phòng khám, âm nhạc) gồm 3 bảng, kèm 4 mệnh đề đánh giá thiết kế khóa, toàn vẹn tham chiếu và một câu lệnh SQL cho sẵn.
- **Dạng tự viết truy vấn trên `sql-sandbox` (15%).** Yêu cầu học sinh viết truy vấn giải bài toán thật, chấm tự động theo tập kết quả trên cả dữ liệu công khai lẫn dữ liệu ẩn chứa `NULL` và bảng rỗng.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (cực kỳ trọng tâm).** Xuất hiện dày đặc ở Phần I (3 đến 5 câu cốt lõi chung) và gần như chắc chắn chiếm **1 trong 2 câu chung bắt buộc của Phần II (1,0 điểm)** về thiết kế bảng quan hệ, khóa chính/khóa ngoại và đọc hiểu SQL, đồng thời mở rộng thêm ở 2 câu Phần II riêng nhánh ICT.
- **Kỳ thi ĐGNL và phỏng vấn ngành CNTT/Dữ liệu.** Tư duy tổ chức bảng chuẩn hóa và truy vấn tổng hợp là nội dung đánh giá trực tiếp trong nhiều chương trình học bổng và tuyển sinh công nghệ.

## 8. Những điểm có thể đang bỏ sót

1. **Khác biệt phương ngữ SQL (MySQL trong KNTT vs SQLite trong trình duyệt vs Access trong CD).** Ví dụ SQLite mặc định tắt kiểm tra khóa ngoại trừ khi chạy `PRAGMA foreign_keys = ON;`, chuỗi ghép dùng `||` thay vì `CONCAT()`, và MySQL cho phép `AUTO_INCREMENT` còn SQLite dùng `AUTOINCREMENT`. Nếu `sql-sandbox` chạy SQLite WASM, bắt buộc bật sẵn `PRAGMA foreign_keys = ON` và gắn một chú thích nhỏ "Lưu ý chuẩn SQL-92 vs MySQL/SQLite" để học sinh không bị lỗi khi so với SGK.
2. **Hiển thị phân biệt trực quan `NULL` với chuỗi rỗng `""` và chữ `"NULL"`.** Trong bảng kết quả của `sql-sandbox` và bảng Markdown, ô giá trị `NULL` cần được hiển thị bằng nhãn chữ nghiêng mờ `NULL` khác hoàn toàn ô trống để học sinh nhận ra ngay vì sao `COUNT(col)` bỏ qua ô đó.
3. **Thiếu bài luyện phát hiện thiết kế bảng tồi (Anti-patterns).** Học sinh thường chỉ được cho xem lược đồ đã thiết kế sẵn đẹp đẽ. Nên có dạng bài "Bác sĩ CSDL": đưa ra một bảng bị thiết kế xấu (nhét danh sách mã môn học cách nhau bằng dấu phẩy `'TOAN, LY, HOA'` vào một ô duy nhất, vi phạm dạng chuẩn 1NF) để học sinh thấy vì sao không thể viết câu SQL thống kê sạch sẽ nếu không tách bảng.
4. **Sơ đồ ER và bảng rộng bị vỡ trên màn hình điện thoại.** Bảng nhiều cột trên màn hình 375px cần thanh cuộn ngang mượt kèm khóa cố định cột khóa chính đầu tiên; sơ đồ `sql-schema` cần hỗ trợ chế độ thu gọn chỉ hiển thị tên bảng và cột PK/FK kèm nút chạm phóng to toàn màn hình.
5. **Bẫy so sánh chuỗi tiếng Việt không dấu/có dấu và phân biệt chữ hoa/chữ thường (Collation).** Trong MySQL mặc định `utf8mb4_0900_ai_ci` không phân biệt hoa thường (`'an' = 'AN'`), còn SQLite mặc định `=` phân biệt hoa thường nhưng `LIKE` không phân biệt chữ ASCII. Bài học nên nhắc ngắn gọn quy tắc dùng chuẩn định dạng thống nhất hoặc `LOWER()` để tránh bất ngờ khi thực hành.
