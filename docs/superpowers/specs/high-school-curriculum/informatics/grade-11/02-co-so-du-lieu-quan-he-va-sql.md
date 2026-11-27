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

# Chương 2: Cơ sở dữ liệu quan hệ và ngôn ngữ truy vấn SQL

## 1. Bắt đầu nhẹ nhàng: Vì sao người ta không nhét mọi thứ vào một bảng Excel khổng lồ?

Nếu mới bước vào chương Cơ sở dữ liệu (CSDL) và thấy hàng loạt thuật ngữ như Khóa chính, Khóa ngoại, Toàn vẹn tham chiếu rồi câu lệnh SQL `INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING`, việc em thấy hơi ngợp lúc đầu là chuyện hết sức bình thường. Nhưng tin vui là toàn bộ mô hình CSDL quan hệ không phải thứ gì trừu tượng xa rời đời sống. Thực chất nó chỉ là **cách sắp xếp sổ sách khoa học để không phải chép đi chép lại một thông tin nhiều lần**, còn SQL chỉ là **câu mô tả kết quả em muốn lấy ra**, không bắt em viết vòng lặp rắc rối như Python.

Hãy thử hình dung bằng **hệ thống sổ sách của thư viện trường học**:

- Nếu thủ thư chỉ dùng **một quyển sổ khổng lồ**, mỗi lần có bạn mượn sách lại phải chép tay đầy đủ: Họ tên bạn đó, Ngày sinh, Lớp, Số điện thoại phụ huynh, Tên cuốn sách, Tác giả, Nhà xuất bản, Ngày mượn. Kết quả là quyển sổ vừa phình to dư thừa, vừa dễ lệch thông tin (khi bạn đó đổi số điện thoại, sửa dòng này mà quên sửa 10 dòng cũ), lại dễ mất sạch thông tin cuốn sách nếu lỡ gạch nhầm dòng mượn cuối cùng.
- Giải pháp thông minh của **CSDL quan hệ** là tách thành **3 cuốn sổ gọn gàng**: Sổ Độc Giả (mỗi bạn có đúng 1 `MaThe` duy nhất), Sổ Sách (mỗi cuốn có 1 `MaSach` duy nhất), và Sổ Mượn Trả (chỉ cần ghi `MaThe`, `MaSach`, `NgayMuon`). Ở đây, `MaThe` trong Sổ Độc Giả là **Khóa chính (Primary Key)** để nhận diện duy nhất một người, còn `MaThe` ghi trong Sổ Mượn Trả là **Khóa ngoại (Foreign Key)** móc nối sang Sổ Độc Giả.

Đây cũng là một trong những chương chiếm tỉ trọng cao nhất trong đề thi Tốt nghiệp THPT môn Tin học (cả ở Phần I chung lẫn 1 câu chung bắt buộc của Phần II Đúng/Sai). Từ nền tảng chung này, nhánh **ICT** sẽ thực hành sâu hơn trên hệ quản trị CSDL (MySQL, SQLite hoặc Access) ở chương sau, còn nhánh **CS** sẽ nhìn sâu xuống cấu trúc chỉ mục B-Tree và kết nối SQL từ chương trình Python.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều dạy cùng hệ thống kiến thức CSDL quan hệ và SQL, chỉ khác bộ dữ liệu ví dụ minh họa:

- **Kết nối tri thức với cuộc sống (KNTT):** Dùng ví dụ xuyên suốt về CSDL Quản lý âm nhạc (`nhacsi`, `banthuam`, `bannhac`, `casi`) và Quản lý học sinh/thư viện; giới thiệu đầy đủ 3 nhóm lệnh SQL (DDL, DML, DCL), khóa chính tổ hợp và toàn vẹn tham chiếu.
- **Chân trời sáng tạo (CTST):** Khai thác ví dụ quản lý bán hàng và quản lý điểm trường học, nhấn mạnh sơ đồ liên kết bảng và quá trình chuyển từ nhu cầu quản lý sang hệ các bảng không dư thừa.
- **Cánh diều (CD):** Trực quan hóa các dị thường dữ liệu khi lưu 1 bảng phẳng duy nhất để học sinh tự nhận ra nhu cầu tách bảng và thiết lập khóa ngoài, trình bày cú pháp SQL tinh gọn theo chuẩn SQL-92.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Để làm chủ hoàn toàn phần thiết kế bảng lẫn truy vết câu lệnh SQL trong phòng thi, em hãy đi từng bước qua 4 dạng bài bên dưới, đọc kỹ phần gốc vấn đề trước khi thử làm 3 ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Hệ CSDL, Hệ quản trị CSDL và các tính chất" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Nhiều bạn hay nhầm giữa "dữ liệu được lưu" và "phần mềm quản lý dữ liệu". Hãy tách bạch ba lớp khái niệm như trong một nhà kho thông minh:

1. **Cơ sở dữ liệu (Database - CSDL)** là bản thân **kho hàng dữ liệu** đã được tổ chức có cấu trúc và lưu trên thiết bị nhớ.
2. **Hệ quản trị CSDL (DBMS)** là **bộ máy phần mềm quản lý kho** (như MySQL, PostgreSQL, SQLite, Microsoft Access, SQL Server) giúp tạo bảng, truy vấn, kiểm soát quyền truy cập, sao lưu và đảm bảo nhiều người dùng cùng lúc không đụng độ nhau.
3. **Phần mềm ứng dụng CSDL** là **cửa sổ giao dịch dành cho người dùng cuối** (như trang web tra cứu điểm hay app đặt vé xem phim) gửi yêu cầu tới DBMS. Cả ba lớp hợp lại tạo thành một **Hệ CSDL**.

Từ cấu trúc tách lớp đó sinh ra các tính chất quan trọng của CSDL: **tính cấu trúc**, **hạn chế dư thừa**, **độc lập dữ liệu** (sửa giao diện app không phải đập lại bảng dữ liệu), **tính toàn vẹn** (ràng buộc miền giá trị như điểm nằm trong $[0; 10]$), **tính nhất quán** và **an toàn bảo mật**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong một hệ thống quản lý điểm của trường học gồm: (1) Tập hợp các bảng dữ liệu học sinh, môn học, điểm thi lưu trên máy chủ; (2) Phần mềm `PostgreSQL` cài trên máy chủ để lưu trữ và xử lý câu lệnh SQL; (3) Giao diện web cho giáo viên nhập điểm trên trình duyệt. Hãy gọi đúng tên vai trò của từng thành phần (1), (2), (3).

**Cùng nghĩ trước khi làm.** Thành phần nào là bản thân kho dữ liệu, thành phần nào là phần mềm lõi quản trị kho, và thành phần nào là giao diện phục vụ người dùng?

:::step-walkthrough
::step{number="1" title="Phân biệt CSDL và Hệ quản trị CSDL"}
- (1) Tập hợp các bảng điểm có cấu trúc lưu trên máy chủ là **Cơ sở dữ liệu (CSDL)**.
- (2) Phần mềm `PostgreSQL` (giống MySQL, SQLite, Access) là **Hệ quản trị CSDL (DBMS)**.
::
::step{number="2" title="Xác định phần mềm ứng dụng"}
- (3) Giao diện web giúp giáo viên nhập và xem điểm dễ dàng mà không cần gõ lệnh SQL trực tiếp là **Phần mềm ứng dụng CSDL**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Hãy xác định tính chất hoặc cơ chế bảo vệ dữ liệu tương ứng với mỗi tình huống thực tế sau trong một hệ thống bán vé xem phim: (1) Hệ thống từ chối lưu một đơn đặt vé nếu số ghế nhập vào nhỏ hơn $1$ hoặc đã có người đặt trước; (2) Khi hai khách hàng bấm đặt cùng một ghế `G12` vào đúng một mili-giây, hệ thống chỉ cho phép một giao dịch thành công và báo ghế đã hết cho người còn lại; (3) Chỉ quản lý rạp mới xem được báo cáo doanh thu, nhân viên bán vé chỉ được xem sơ đồ ghế.

:::step-walkthrough
::step{number="1" title="Nhận diện tính toàn vẹn và kiểm soát truy cập đồng thời"}
- Tình huống (1) kiểm tra điều kiện hợp lệ trước khi ghi $\to$ **Tính toàn vẹn dữ liệu** (ràng buộc miền giá trị và duy nhất).
- Tình huống (2) ngăn hai người mua trùng một ghế $\to$ **Kiểm soát truy cập đồng thời** để giữ **tính nhất quán**.
::
::step{number="2" title="Nhận diện cơ chế bảo mật"}
- Tình huống (3) giới hạn phạm vi xem/sửa theo vai trò người dùng $\to$ **Tính bảo mật (phân quyền truy cập)**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao tính 'độc lập dữ liệu' giúp ứng dụng di động và trang web dễ nâng cấp?"}
Nhờ DBMS đứng trung gian, người lập trình có thể thay đổi giao diện ứng dụng hoặc bổ sung thêm cột mới vào bảng mà không làm sụp đổ các phần mềm đang chạy ổn định trước đó.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một cửa hàng ban đầu dùng một bảng phẳng duy nhất tên `DonHang(MaDH, NgayMua, TenKH, SDT_KH, TenSP, DonGia, SoLuong)` để ghi toàn bộ giao dịch. Mỗi lần khách hàng cũ quay lại mua một sản phẩm mới, nhân viên lại phải nhập lại cả `TenKH`, `SDT_KH` và `DonGia`. Xét tính đúng sai của bốn nhận định sau:

- a) Thiết kế 1 bảng phẳng như trên gây ra hiện tượng dư thừa dữ liệu vì thông tin khách hàng và sản phẩm bị lặp lại ở nhiều dòng.
- b) Nếu khách hàng đổi số điện thoại, nhân viên chỉ cần sửa ở dòng hóa đơn mới nhất là toàn bộ các hóa đơn cũ của khách hàng đó tự động cập nhật theo.
- c) Nếu xóa nhầm dòng đơn hàng duy nhất có chứa một sản phẩm mới nhập, thông tin về `TenSP` và `DonGia` của sản phẩm đó cũng có nguy cơ bị mất sạch khỏi hệ thống.
- d) Giải pháp chuẩn là tách thành các bảng riêng cho Khách hàng, Sản phẩm và Đơn hàng rồi nối chúng lại bằng khóa chính và khóa ngoại.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích 3 dị thường của bảng phẳng"}
- Ý a) Đúng. Cùng một khách hàng mua 10 lần thì tên và số điện thoại lặp lại 10 lần.
- Ý b) Sai. Vì dữ liệu không tách bảng tham chiếu, sửa dòng mới nhất sẽ làm các dòng cũ vẫn giữ số điện thoại cũ, gây ra **dị thường cập nhật và mất nhất quán dữ liệu**.
- Ý c) Đúng. Khi gộp chung thông tin sản phẩm vào dòng đơn hàng, xóa đơn hàng duy nhất làm mất luôn hồ sơ sản phẩm (**dị thường xóa**).
- Ý d) Đúng. Tách mỗi thực thể thành một bảng độc lập rồi liên kết qua khóa chính và khóa ngoại giải quyết triệt để cả ba dị thường trên.
::
::method-tab{title="Góc nhìn 2: Kiểm tra bằng nguyên tắc 'Mỗi bảng một việc'"}
Khi thấy tên bảng là `DonHang` nhưng bên trong lại chứa cả thuộc tính của `KhachHang` (`TenKH, SDT_KH`) và `SanPham` (`TenSP, DonGia`), em kết luận ngay bảng đang bị nhồi nhét (dư thừa $\to$ ý a đúng), dẫn đến sửa không đồng bộ (ý b sai) và xóa nhầm mất thông tin (ý c đúng). Phải tách thành từng thực thể riêng (ý d đúng).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Thiết kế bảng, Khóa chính, Khóa ngoại và toàn vẹn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Để thiết kế bảng đúng và không bị DBMS báo lỗi khi thêm xóa dữ liệu, em hãy nắm chắc ý nghĩa của ba loại khóa và hai chiều mũi tên liên kết:

1. **Khóa ứng viên (Candidate Key)** là một cột (hoặc nhóm ít cột nhất) có giá trị **duy nhất và không rỗng** cho từng dòng trong bảng (ví dụ trong bảng `HocSinh`, cả `MaHS` và `SoCCCD` đều có thể phân biệt từng học sinh). Người thiết kế chọn **một** trong các khóa ứng viên làm **Khóa chính (Primary Key - PK)**.
2. **Khóa chính tổ hợp:** Ở bảng trung gian nối hai thực thể (như `DiemThi(MaHS, MaMon, Diem)`), một học sinh thi nhiều môn và một môn có nhiều học sinh thi, nên `MaHS` hay `MaMon` đứng riêng đều bị lặp. Chỉ có **cặp `(MaHS, MaMon)`** mới duy nhất cho từng dòng! Đây cũng là cách chuẩn để tách quan hệ **nhiều-nhiều (`N:M`)** thành hai quan hệ **một-nhiều (`1:N`)**.
3. **Khóa ngoại (Foreign Key - FK) và Toàn vẹn tham chiếu:** Khóa ngoại ở bảng con trỏ tới Khóa chính ở bảng cha. Muốn giữ liên kết không bị "treo lơ lửng":
   - Khi **thêm (`INSERT`)**: phải có bản ghi ở **bảng cha trước** rồi mới được thêm bản ghi tham chiếu ở **bảng con**.
   - Khi **xóa (`DELETE`)**: phải xóa hoặc gỡ tham chiếu ở **bảng con trước** rồi mới được xóa bản ghi ở **bảng cha** (nếu không bật tự động xóa dây chuyền).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Bảng `HocSinh(MaHS, SoCCCD, HoTen, NgaySinh, MaLop)` lưu thông tin học sinh toàn trường. Tại sao không được chọn cột `HoTen` hoặc `NgaySinh` làm Khóa chính? Trong hai cột `MaHS` và `SoCCCD`, cột nào là Khóa ứng viên và nên chọn cột nào làm Khóa chính?

**Cùng nghĩ trước khi làm.** Một trường học có thể có hai học sinh trùng họ tên hoặc trùng ngày sinh không?

:::step-walkthrough
::step{number="1" title="Loại các cột có thể trùng giá trị"}
Nhiều học sinh khác nhau hoàn toàn có thể trùng `HoTen` (ví dụ cùng tên "Nguyễn Minh Anh") hoặc trùng `NgaySinh`, nên cả hai cột này không đảm bảo tính duy nhất để làm khóa chính.
::
::step{number="2" title="Chọn giữa hai Khóa ứng viên MaHS và SoCCCD"}
Cả `MaHS` và `SoCCCD` đều phân biệt duy nhất từng học sinh nên đều là **Khóa ứng viên**. Tuy nhiên, nên ưu tiên chọn **`MaHS`** làm **Khóa chính** vì mã học sinh gọn nhẹ, ổn định do nhà trường chủ động cấp (tránh trường hợp học sinh lớp 10 mới nhập học chưa kịp có số CCCD khiến giá trị bị rỗng `NULL`).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hai bảng ở trường học: `Lop(MaLop, TenLop)` (PK là `MaLop`) và `HocSinh(MaHS, HoTen, MaLop)` (PK là `MaHS`, FK là `MaLop` tham chiếu tới `Lop.MaLop`). Trong bảng `Lop` hiện mới có lớp `'11A1'` và `'11A2'`; trong bảng `HocSinh` có bạn `HS01` đang học lớp `'11A1'`. Hãy xét xem hai thao tác sau có hợp lệ về toàn vẹn tham chiếu không:
1. Thêm học sinh `('HS05', 'Lê An', '11A3')` vào bảng `HocSinh`.
2. Xóa lớp `'11A1'` khỏi bảng `Lop` ngay lúc này.

:::step-walkthrough
::step{number="1" title="Kiểm tra thao tác thêm (INSERT) vào bảng con"}
Thao tác (1) **bị từ chối** vì `MaLop = '11A3'` chưa hề tồn tại trong bảng cha `Lop`. Muốn hợp lệ, phải thêm `'11A3'` vào bảng `Lop` trước.
::
::step{number="2" title="Kiểm tra thao tác xóa (DELETE) ở bảng cha"}
Thao tác (2) **bị từ chối** vì vẫn còn học sinh `HS01` ở bảng con `HocSinh` đang trỏ tới `'11A1'`. Nếu xóa `'11A1'` ngay, hồ sơ của `HS01` sẽ trỏ vào một lớp không tồn tại. Phải chuyển lớp hoặc xóa `HS01` trước rồi mới xóa được `'11A1'`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi tách quan hệ N:M giữa Sách và Tác giả (một cuốn sách có nhiều tác giả, một tác giả viết nhiều cuốn), bảng trung gian `VietSach` cần Khóa chính gì?"}
Bảng trung gian `VietSach(MaSach, MaTacGia, VaiTro)` sẽ dùng **khóa chính tổ hợp `(MaSach, MaTacGia)`**, trong đó `MaSach` là khóa ngoại trỏ về bảng `Sach` và `MaTacGia` là khóa ngoại trỏ về bảng `TacGia`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một câu lạc bộ lưu thông tin đăng ký môn thi đấu của học sinh vào một bảng duy nhất `DangKy(MaHS, HoTen, DanhSachMon)` với dữ liệu mẫu một dòng là `('HS01', 'Trần Bình', 'Boi, CauLong, CoVua')`. Hãy chỉ ra lỗi thiết kế ở cột `DanhSachMon` và so sánh hai cách thiết kế lại thành lược đồ chuẩn.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích lỗi vi phạm nguyên tử (1NF) của bảng gốc"}
Việc nhét nhiều giá trị cách nhau bởi dấu phẩy (`'Boi, CauLong, CoVua'`) vào cùng một ô vi phạm nguyên tắc giá trị đơn (dạng chuẩn 1NF). Hệ quả là em gần như không thể dùng khóa ngoại kiểm tra xem tên môn có gõ sai chính tả không, và rất khó viết câu SQL đếm xem mỗi môn có bao nhiêu bạn đăng ký bằng `GROUP BY`.
::
::method-tab{title="Góc nhìn 2: Tách thành 3 bảng tách biệt quan hệ N:M"}
Vì một học sinh đăng ký nhiều môn và một môn có nhiều học sinh tham gia, ta tách thành 3 bảng sạch:
- `HocSinh(MaHS [PK], HoTen)`
- `MonThiDau(MaMon [PK], TenMon)`
- `DangKy(MaHS [PK, FK], MaMon [PK, FK], NgayDangKy)`
Mỗi ô chỉ chứa đúng một giá trị đơn, dễ dàng ràng buộc khóa ngoại và thống kê bằng `JOIN` + `GROUP BY`.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Câu lệnh SQL định nghĩa (DDL) và cập nhật (DML)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Ngôn ngữ SQL chia lệnh thành ba nhóm rõ rệt theo đối tượng tác động:

1. **DDL (Định nghĩa cấu trúc - làm việc với vỏ bảng):** `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`. Các lệnh này tạo, sửa cột hay xóa hẳn cả khung bảng khỏi CSDL.
2. **DML (Thao tác dữ liệu - làm việc với các dòng bên trong bảng):** `INSERT INTO`, `UPDATE`, `DELETE`. Các lệnh này thêm, sửa hoặc xóa các bản ghi dữ liệu.
3. **DCL (Điều khiển quyền hạn):** `GRANT`, `REVOKE`.

Khi chạy `UPDATE` hoặc `DELETE`, bộ lọc `WHERE` giống như chốt an toàn: nếu quên viết `WHERE`, toàn bộ các dòng trong bảng sẽ bị sửa hoặc xóa sạch sẽ trong tích tắc!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho các câu lệnh SQL sau:
- (1) `CREATE TABLE Lop (MaLop VARCHAR(10) PRIMARY KEY, TenLop VARCHAR(50) NOT NULL);`
- (2) `INSERT INTO Lop VALUES ('11A1', 'Lớp 11A1');`
- (3) `GRANT SELECT ON Lop TO giao_vien;`
Hãy xếp từng lệnh vào đúng nhóm DDL, DML, DCL.

**Cùng nghĩ trước khi làm.** Lệnh nào dựng khung bảng, lệnh nào nhét dòng dữ liệu vào bảng, và lệnh nào trao quyền xem cho người dùng?

:::step-walkthrough
::step{number="1" title="Phân loại lệnh tạo khung và thêm dòng"}
- (1) `CREATE TABLE` tạo ra cấu trúc bảng mới $\to$ **DDL** (Data Definition Language).
- (2) `INSERT INTO` thêm một dòng bản ghi vào bảng đã có $\to$ **DML** (Data Manipulation Language).
::
::step{number="2" title="Phân loại lệnh cấp quyền"}
- (3) `GRANT SELECT` cấp quyền đọc dữ liệu $\to$ **DCL** (Data Control Language).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Bảng `HocSinh` có $3$ dòng: `('HS01', 'An', 7.5)`, `('HS02', 'Bình', 8.0)`, `('HS03', 'Chi', 6.5)` ứng với các cột `(MaHS, HoTen, Diem)`. Xác định trạng thái bảng sau khi chạy tuần tự hai lệnh sau:

```sql
UPDATE HocSinh SET Diem = Diem + 0.5 WHERE Diem < 8.0;
DELETE FROM HocSinh WHERE MaHS = 'HS03';
```

:::step-walkthrough
::step{number="1" title="Truy vết lệnh UPDATE"}
Điều kiện `WHERE Diem < 8.0` khớp với `HS01` ($7{,}5$) và `HS03` ($6{,}5$). Sau khi cộng $0{,}5$, điểm của `HS01` thành $8{,}0$, `HS02` giữ nguyên $8{,}0$, `HS03` thành $7{,}0$.
::
::step{number="2" title="Truy vết lệnh DELETE"}
Điều kiện `WHERE MaHS = 'HS03'` xóa đúng dòng `HS03`. Bảng cuối cùng còn $2$ dòng là `('HS01', 'An', 8.0)` và `('HS02', 'Bình', 8.0)`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: `DELETE FROM HocSinh;` (không có WHERE) khác gì `DROP TABLE HocSinh;`?"}
`DELETE FROM HocSinh;` xóa sạch toàn bộ **các dòng dữ liệu** bên trong nhưng cái khung bảng rỗng `HocSinh` (cùng tên cột, khóa) vẫn tồn tại để thêm dữ liệu mới. Còn `DROP TABLE HocSinh;` xóa sổ vĩnh viễn **cả khung bảng lẫn dữ liệu** khỏi CSDL.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Xét câu lệnh tạo bảng `DiemThi` sau đây:

```sql
CREATE TABLE DiemThi (
    MaHS VARCHAR(10),
    MaMon VARCHAR(10),
    Diem DECIMAL(4, 2) CHECK (Diem >= 0 AND Diem <= 10),
    PRIMARY KEY (MaHS, MaMon),
    FOREIGN KEY (MaHS) REFERENCES HocSinh(MaHS)
);
```

Xét tính đúng sai của bốn nhận định sau:
- a) Khóa chính của bảng `DiemThi` là khóa chính tổ hợp gồm hai cột `(MaHS, MaMon)`, nên một học sinh có thể có nhiều dòng điểm ứng với các môn khác nhau nhưng không thể có hai dòng cùng một mã môn.
- b) Cột `Diem` có thể nhận giá trị `NULL` vì câu lệnh trên chưa ghi ràng buộc `NOT NULL` cho cột `Diem`.
- c) Nếu chạy lệnh `INSERT INTO DiemThi VALUES ('HS01', 'TOAN', 11.5);`, hệ quản trị CSDL sẽ chấp nhận và tự làm tròn xuống `10.0`.
- d) Nếu chạy lệnh `UPDATE DiemThi SET Diem = 9.0;` mà quên viết mệnh đề `WHERE`, toàn bộ các dòng điểm trong bảng `DiemThi` đều bị đổi thành `9.0`.

:::method-compare
::method-tab{title="Góc nhìn 1: Đọc kỹ từng ràng buộc trong DDL và DML"}
- Ý a) Đúng. `PRIMARY KEY (MaHS, MaMon)` đảm bảo cặp `(MaHS, MaMon)` là duy nhất.
- Ý b) Đúng. Khóa chính mặc định tự có `NOT NULL`, còn cột thường như `Diem` nếu không ghi `NOT NULL` thì vẫn cho phép chứa `NULL` (chẳng hạn học sinh vắng thi chưa có điểm).
- Ý c) Sai. Ràng buộc `CHECK (Diem >= 0 AND Diem <= 10)` sẽ từ chối và báo lỗi ngay khi chèn `11.5`, chứ không tự sửa số liệu.
- Ý d) Đúng. Lệnh `UPDATE` không có `WHERE` áp dụng lên mọi bản ghi trong bảng.
::
::method-tab{title="Góc nhìn 2: Kiểm tra bằng nguyên tắc phòng thủ dữ liệu của DBMS"}
Hệ quản trị CSDL không bao giờ "tự ý sửa điểm của học sinh" khi vi phạm điều kiện `CHECK`; nguyên tắc của toàn vẹn dữ liệu là **từ chối thẳng giao dịch vi phạm** (ý c sai). Còn khi thiếu bộ lọc `WHERE` ở `UPDATE`, DBMS thực hiện đúng lệnh được giao lên toàn bộ bảng (ý d đúng).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Truy vấn SQL (SELECT, JOIN, GROUP BY, HAVING)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn truy vết bất kỳ câu lệnh `SELECT` nào trong đề thi mà không bao giờ bị loạn giữa `WHERE` với `HAVING` hay `INNER JOIN` với `LEFT JOIN`, em chỉ cần thuộc một bí quyết duy nhất: **máy tính không chạy câu lệnh theo thứ tự từ trên xuống dưới như cách mình viết!**.

Thứ tự máy thực thi thực sự luôn đi qua băng chuyền 6 bước sau:
1. **`FROM` và `JOIN`**: Lấy bảng và nối các bảng thành một bảng ghép thô. (`INNER JOIN` chỉ giữ các cặp khớp nhau ở cả hai bảng; `LEFT JOIN` giữ lại toàn bộ bảng bên trái, chỗ nào bên phải không khớp thì điền `NULL`).
2. **`WHERE`**: Lọc **từng dòng đơn lẻ** trước khi gom nhóm (không được dùng hàm gộp `COUNT`, `SUM`, `AVG` ở đây).
3. **`GROUP BY`**: Xếp các dòng đạt chuẩn vào từng nhóm.
4. **`HAVING`**: Lọc **từng nhóm** sau khi đã tính hàm gộp (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`).
5. **`SELECT` và `DISTINCT`**: Chọn cột hiển thị, đặt bí danh `AS` và loại trùng nếu có.
6. **`ORDER BY` và `LIMIT`**: Sắp xếp kết quả cuối cùng và cắt số dòng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho bảng `HocSinh(MaHS, HoTen, MaLop, Diem)` có 4 dòng:
`('HS01', 'Nguyễn An', '11A1', 8.5)`, `('HS02', 'Trần Bình', '11A1', 7.0)`, `('HS03', 'Nguyễn Chi', '11A2', 9.0)`, `('HS04', 'Lê Dũng', '11A2', 6.5)`.
Hãy xác định kết quả của câu lệnh sau và giải thích nếu bỏ cặp ngoặc đơn trong `WHERE` thì sai ở đâu:

```sql
SELECT HoTen, Diem
FROM HocSinh
WHERE (MaLop = '11A1' OR MaLop = '11A2') AND Diem >= 8.0
ORDER BY Diem DESC;
```

**Cùng nghĩ trước khi làm.** Lọc từng dòng theo điều kiện lớp và điểm `>= 8.0`, rồi sắp xếp điểm giảm dần (`DESC`).

:::step-walkthrough
::step{number="1" title="Lọc theo điều kiện WHERE"}
Chỉ có `HS01` (lớp 11A1, điểm $8{,}5$) và `HS03` (lớp 11A2, điểm $9{,}0$) thỏa mãn vừa thuộc 11A1 hoặc 11A2 vừa có điểm $\ge 8{,}0$.
::
::step{number="2" title="Sắp xếp giảm dần và kiểm tra bẫy thiếu ngoặc đơn"}
Sắp theo `Diem DESC`, bảng kết quả trả về $2$ dòng theo thứ tự: `('Nguyễn Chi', 9.0)` rồi đến `('Nguyễn An', 8.5)`.
Nếu bỏ dấu ngoặc đơn, vì `AND` ưu tiên cao hơn `OR`, máy sẽ hiểu là `MaLop = '11A1' OR (MaLop = '11A2' AND Diem >= 8.0)`, lấy nhầm luôn cả bạn `HS02` (11A1, điểm $7{,}0$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hai bảng:
- `Lop(MaLop, TenLop)` gồm `('11A1', 'Lớp 11A1')`, `('11A2', 'Lớp 11A2')`, `('11A3', 'Lớp 11A3')`.
- `HocSinh(MaHS, HoTen, MaLop)` gồm `('HS01', 'An', '11A1')`, `('HS02', 'Bình', '11A1')`, `('HS03', 'Chi', '11A2')`.
(Chú ý lớp `11A3` chưa có học sinh nào).
So sánh số dòng kết quả của hai câu truy vấn sau và giải thích sự khác biệt:

```sql
-- Câu 1
SELECT l.TenLop, COUNT(hs.MaHS) AS SiSo
FROM Lop AS l
INNER JOIN HocSinh AS hs ON l.MaLop = hs.MaLop
GROUP BY l.MaLop, l.TenLop;

-- Câu 2
SELECT l.TenLop, COUNT(hs.MaHS) AS SiSo
FROM Lop AS l
LEFT JOIN HocSinh AS hs ON l.MaLop = hs.MaLop
GROUP BY l.MaLop, l.TenLop;
```

:::step-walkthrough
::step{number="1" title="Truy vết Câu 1 (INNER JOIN)"}
`INNER JOIN` chỉ giữ các cặp lớp có học sinh khớp nhau, nên lớp `'11A3'` bị rớt ra ngoài ngay từ bước 1. Kết quả chỉ có $2$ dòng: `('Lớp 11A1', 2)` và `('Lớp 11A2', 1)`.
::
::step{number="2" title="Truy vết Câu 2 (LEFT JOIN và đếm cột cụ thể)"}
`LEFT JOIN` giữ nguyên toàn bộ bảng bên trái `Lop`, ghép với `'11A3'` một dòng giả mà phía `hs.MaHS` mang giá trị **`NULL`**. Sau đó `COUNT(hs.MaHS)` bỏ qua giá trị `NULL` và trả về đúng `0`. Kết quả có đủ $3$ dòng: `('Lớp 11A1', 2)`, `('Lớp 11A2', 1)`, `('Lớp 11A3', 0)`.
(Nếu viết nhầm `COUNT(*)` thì dòng `11A3` sẽ bị đếm sai thành `1`!).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Muốn chỉ lấy những lớp có sĩ số từ 2 học sinh trở lên, thêm điều kiện `COUNT(hs.MaHS) >= 2` vào `WHERE` hay `HAVING`?"}
Bắt buộc đặt ở **`HAVING COUNT(hs.MaHS) >= 2`** (đứng sau `GROUP BY`) vì phải gom nhóm đếm xong sĩ số từng lớp rồi mới lọc được các nhóm đạt ngưỡng.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Chuẩn VD/VDC Phần II đề THPT).** Cho hai bảng `HocSinh(MaHS, HoTen, MaLop)` và `DiemThi(MaHS, MaMon, Diem)`. Hãy viết câu lệnh SQL tìm danh sách học sinh **chưa có bất kỳ bản ghi điểm thi nào** trong bảng `DiemThi`, đồng thời đối chiếu hai cách viết phổ biến và chỉ ra bẫy `NULL` cực kỳ nguy hiểm ở cách truy vấn lồng `NOT IN`.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng LEFT JOIN kết hợp kiểm tra IS NULL"}
```sql
SELECT hs.MaHS, hs.HoTen
FROM HocSinh AS hs
LEFT JOIN DiemThi AS dt ON hs.MaHS = dt.MaHS
WHERE dt.MaHS IS NULL;
```
**Vì sao luôn chạy đúng và an toàn:** `LEFT JOIN` giữ lại mọi học sinh bên trái. Học sinh nào chưa có điểm trong `DiemThi` sẽ không tìm được dòng ghép tương ứng, nên mọi cột của bảng `dt` bên phải bị điền thành `NULL`. Sau đó `WHERE dt.MaHS IS NULL` nhặt chính xác các học sinh đó ra. Cách này cũng dễ dàng mở rộng sang đếm số môn có điểm (`COUNT(dt.MaMon)`) kể cả học sinh có `0` môn.
::
::method-tab{title="Góc nhìn 2: Dùng truy vấn lồng NOT EXISTS và tránh bẫy NOT IN"}
```sql
-- An toàn tuyệt đối với NULL:
SELECT hs.MaHS, hs.HoTen
FROM HocSinh AS hs
WHERE NOT EXISTS (
    SELECT 1 FROM DiemThi AS dt WHERE dt.MaHS = hs.MaHS
);

-- Nếu dùng NOT IN bắt buộc phải lọc NULL:
SELECT MaHS, HoTen FROM HocSinh
WHERE MaHS NOT IN (SELECT MaHS FROM DiemThi WHERE MaHS IS NOT NULL);
```
**Cảnh báo bẫy `NULL` ở `NOT IN`:** Nếu quên `WHERE MaHS IS NOT NULL` và bảng `DiemThi` lỡ có dù chỉ một dòng chứa `MaHS` là `NULL`, toàn bộ phép so sánh `MaHS NOT IN (..., NULL)` trong SQL cho ra kết quả `UNKNOWN`, khiến truy vấn trả về **0 dòng (rỗng hoàn toàn)**! Do đó ưu tiên dùng `LEFT JOIN ... IS NULL` hoặc `NOT EXISTS`.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Phần lớn lỗi mất điểm trong câu Đúng/Sai môn SQL đến từ những quy tắc nhỏ nhưng cực kỳ khắt khe của chuẩn SQL. Em rà nhanh bốn điểm sau khi đọc truy vấn.

::trap-alert{title="Vướng 1: Dùng `= NULL` thay cho `IS NULL` và nhầm `COUNT(*)` với `COUNT(ten_cot)`"}
Trong SQL, `NULL` nghĩa là "chưa biết giá trị", không phải số `0` hay chuỗi rỗng `''`. Vì vậy `WHERE Diem = NULL` luôn cho kết quả sai (bắt buộc phải viết `IS NULL` hoặc `IS NOT NULL`). Đồng thời `COUNT(*)` đếm mọi dòng kể cả dòng có `NULL`, trong khi `COUNT(Diem)` và `AVG(Diem)` tự động **bỏ qua** các dòng có `Diem` là `NULL`.
::

::trap-alert{title="Vướng 2: Nhét hàm gộp vào WHERE hoặc đặt điều kiện bảng phải của LEFT JOIN vào WHERE"}
Các hàm gộp (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) không bao giờ được đứng trong `WHERE` vì `WHERE` chạy trước `GROUP BY`; phải đưa xuống `HAVING`. Tương tự, khi dùng `LEFT JOIN` để đếm học sinh nữ của mọi lớp (kể cả lớp có 0 bạn nữ), nếu đặt `WHERE hs.GioiTinh = 'Nữ'`, các lớp có 0 bạn nữ (giá trị `NULL`) sẽ bị `WHERE` xóa sạch và biến `LEFT JOIN` thành `INNER JOIN`. Phải đưa điều kiện `AND hs.GioiTinh = 'Nữ'` lên ngay mệnh đề `ON`.
::

::trap-alert{title="Vướng 3: Quên điều kiện ON sinh tích Đề-các và quên ngoặc đơn khi trộn AND với OR"}
Khi nối hai bảng `HocSinh` (500 dòng) và `Lop` (15 dòng) mà quên điều kiện `ON HocSinh.MaLop = Lop.MaLop`, máy sẽ ghép mọi học sinh với mọi lớp thành $500 \times 15 = 7500$ dòng vô nghĩa (tích Đề-các). Ngoài ra, `AND` luôn được thực thi trước `OR`; hễ kết hợp cả hai trong `WHERE`, phải bọc ngoặc đơn rõ ràng quanh nhóm `OR`.
::

::trap-alert{title="Vướng 4: Thiếu WHERE trong UPDATE/DELETE và vi phạm toàn vẹn khóa ngoại"}
Chạy `DELETE FROM` hay `UPDATE` quên `WHERE` sẽ sửa hoặc xóa sạch cả bảng. Đồng thời khi thao tác trên nhiều bảng có liên kết khóa ngoại, luôn nhớ nguyên tắc: **Thêm cha trước con sau; Xóa con trước cha sau** (trừ khi khai báo xóa dây chuyền).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng học liệu và sandbox thực hành SQL cho Chương 2 Tin học 11.

### Khối Markdown và tương tác cần hỗ trợ

- **Các khối đã có sẵn trong Ahademy:**
  - GFM Table (`ComarkMarkdownRenderer`): Hiển thị bảng dữ liệu đầu vào và bảng kết quả truy vấn tĩnh.
  - Alert Callouts: Nhấn mạnh bẫy `NULL`, bẫy `AND`/`OR` và quy tắc toàn vẹn tham chiếu.
  - `LogicTileSorterManipulative` (`interactive-lab.ts`): Dùng cho bài phân loại câu lệnh SQL vào 3 nhóm DDL / DML / DCL, hoặc ghép thuộc tính với loại khóa (PK / FK / Khóa ứng viên / Thuộc tính thường).
  - Plain `<pre>` code block hiện tại: Chưa có tô màu từ khóa SQL, chưa có số dòng và chưa chạy tương tác được.
- **Các khối cần xây mới hoặc nâng cấp:**
  - **Nâng cấp code block `sql` [Ưu tiên P0, Nâng cấp]:** Tô màu cú pháp SQL (`SELECT`, `FROM`, `JOIN`, `GROUP BY`, `HAVING`), đánh số dòng và nút sao chép.
  - **`sql-schema` / `er-diagram` [Ưu tiên P0, Xây mới]:** `cs-graph` hiện chỉ vẽ nút tròn tĩnh, không biểu diễn được cấu trúc bảng (tên bảng, cột, kiểu dữ liệu, nhãn `PK`/`FK`/`NOT NULL`) và đường nối lực lượng `1:1`, `1:N`, `N:M`.
  - **`sql-sandbox` [Ưu tiên P0, Xây mới]:** Chạy SQL trực tiếp trên trình duyệt bằng SQLite WASM (`sql.js`), nạp bộ bảng mẫu có sẵn, nút "Khôi phục dữ liệu gốc" sau khi thử `UPDATE`/`DELETE`, và chế độ chấm tự động theo tập kết quả (result set comparison).
  - **`sql-pipeline-trace` [Ưu tiên P1, Xây mới]:** Khối bấm từng bước xem bảng trung gian sau `FROM/JOIN`, sau `WHERE`, sau `GROUP BY`, sau `HAVING` và sau `SELECT`.

````markdown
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
````

````markdown
```sql-sandbox
{
  "seedSql": "CREATE TABLE Lop(MaLop TEXT PRIMARY KEY, TenLop TEXT); CREATE TABLE HocSinh(MaHS TEXT PRIMARY KEY, HoTen TEXT, MaLop TEXT REFERENCES Lop(MaLop)); INSERT INTO Lop VALUES ('11A1','Lớp 11A1'),('11A2','Lớp 11A2'); INSERT INTO HocSinh VALUES ('HS01','Nguyễn An','11A1'),('HS02','Trần Bình',NULL);",
  "starterQuery": "SELECT hs.HoTen, l.TenLop\nFROM HocSinh AS hs\nLEFT JOIN Lop AS l ON hs.MaLop = l.MaLop;",
  "expectedColumns": ["HoTen", "TenLop"],
  "enableForeignKeys": true
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | 3 đến 5 câu Phần I (trong 24 câu chung), **1 trong 2 câu chung bắt buộc của Phần II (1,0 điểm)** về thiết kế bảng, khóa và SQL, mở rộng ở 2 câu Phần II nhánh ICT | NB đến VDC | Thực hành Hệ quản trị CSDL (lớp 11), Dự án số & kết nối dữ liệu (lớp 12) |
| ĐGNL & Tuyển sinh CNTT | Tổ chức bảng chuẩn hóa không dư thừa và truy vấn tổng hợp trên nhiều bảng | TH đến VD | Phân tích dữ liệu và hệ thống thông tin |

- **Khung sinh đề biến thể:**
  - **Nhận diện khái niệm và ràng buộc (NB/TH, 30%):** Phân biệt CSDL/DBMS, chọn khóa chính/khóa ngoại hợp lệ, kiểm tra lệnh thêm/xóa lỗi toàn vẹn tham chiếu.
  - **Đọc câu SQL suy ra bảng kết quả (Trace SQL, 30%):** Cho 2 bảng nhỏ có cài `NULL` và một câu `SELECT ... JOIN ... GROUP BY ... HAVING`, hỏi số dòng và giá trị trả về.
  - **Phần II Đúng/Sai tích hợp ngữ cảnh thực tế (25%):** Tình huống quản lý (thư viện, bán hàng, phòng khám, âm nhạc) gồm 3 bảng kèm 4 mệnh đề đánh giá khóa, toàn vẹn và SQL.
  - **Viết truy vấn trên `sql-sandbox` (15%):** Chấm tự động theo tập kết quả trên cả dữ liệu công khai lẫn dữ liệu biên ẩn chứa `NULL` và bảng rỗng.

### Điểm mù kỹ thuật cần lưu ý

1. **Khác biệt phương ngữ SQL (MySQL trong KNTT vs SQLite trong trình duyệt vs Access trong CD):** SQLite mặc định tắt kiểm tra khóa ngoại trừ khi bật `PRAGMA foreign_keys = ON;`, ghép chuỗi dùng `||` thay cho `CONCAT()`, và dùng `AUTOINCREMENT` thay vì `AUTO_INCREMENT`. Trong `sql-sandbox`, bắt buộc bật sẵn `PRAGMA foreign_keys = ON` và gắn chú thích ngắn so với chuẩn SGK.
2. **Hiển thị phân biệt `NULL` với chuỗi rỗng `""` và chữ `"NULL"`:** Bảng kết quả cần hiển thị ô `NULL` bằng nhãn chữ nghiêng mờ riêng biệt để học sinh thấy ngay vì sao `COUNT(col)` bỏ qua ô đó.
3. **Bổ sung bài luyện phát hiện thiết kế bảng tồi (Anti-patterns):** Cho một bảng vi phạm dạng chuẩn 1NF (như lưu `'TOAN, LY, HOA'` trong 1 ô) để học sinh thấy tận mắt vì sao không thể thống kê sạch nếu không tách bảng.
4. **Hiển thị sơ đồ ER và bảng nhiều cột trên màn hình 375px:** Cần thanh cuộn ngang mượt kèm khóa cố định cột khóa chính đầu tiên; `sql-schema` cần chế độ thu gọn chỉ hiện tên bảng và cột PK/FK kèm nút phóng to.
5. **Bẫy so sánh chuỗi phân biệt hoa/thường (Collation) và dấu tiếng Việt:** MySQL mặc định không phân biệt hoa thường ở `=`, còn SQLite mặc định `=` phân biệt hoa thường nhưng `LIKE` không phân biệt ASCII; nên nhắc quy tắc dùng `LOWER()` hoặc định dạng thống nhất khi thực hành.
