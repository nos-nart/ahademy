---
topicId: inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
subject: informatics
grade: 11
chapterNumber: 1
title: Hệ điều hành, phần mềm nguồn mở và kiến trúc phần cứng
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 1: Máy tính và xã hội tri thức)
  - Chân trời sáng tạo (Chủ đề A: Máy tính và xã hội tri thức)
  - Cánh diều (Chủ đề A: Máy tính và xã hội tri thức)
examWeight: "THPT Tin học: 8-12% (2-3 câu Phần I về vai trò HĐH, phần mềm nguồn mở, mạch logic và thông số phần cứng)"
estimatedStudyHours: 10
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
  - inf-10-02-mang-may-tinh-va-an-toan-thong-tin
unlocks:
  - inf-11-02-co-so-du-lieu-quan-he-va-sql
  - inf-11-04-ict-thuc-hanh-he-quan-tri-csdl
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
---

# Chương 1: Hệ điều hành, phần mềm nguồn mở và kiến trúc phần cứng

## 1. Bắt đầu nhẹ nhàng: Hệ điều hành và phần cứng phối hợp nhịp nhàng thế nào?

Khi bật một chiếc laptop hoặc điện thoại lên, em bấm mở trình duyệt, vừa nghe nhạc vừa gõ văn bản mà không thấy các ứng dụng dẫm chân lên nhau. Nhưng nếu mở bảng thông số máy tính ra đọc, nào là CPU đa nhân, RAM DDR4, ROM, SSD NVMe, rồi đến hệ điều hành, giấy phép GNU GPL và cổng logic AND, OR, XOR, em rất dễ cảm thấy như bị lạc vào một cửa hàng linh kiện rối rắm. Thực ra mọi mảnh ghép trong chương này đều xoay quanh một bức tranh gọn gàng gồm **bộ khung phần cứng bên dưới**, **người quản gia điều phối ở giữa (Hệ điều hành)**, và **quyền dùng chung mã nguồn ở trên (Phần mềm nguồn mở)**.

Hãy thử hình dung cả hệ thống máy tính như **một gian bếp lớn bận rộn**:

- **Phần cứng là trang thiết bị trong bếp.** Bếp ga là **CPU** (trực tiếp nấu và tính toán), mặt bàn sơ chế ngay tầm tay là **RAM** (chỗ để nguyên liệu đang nấu, tắt bếp dọn đi là sạch trơn), tủ lạnh lưu trữ lâu dài là **ổ cứng SSD/HDD** (tắt điện đồ vẫn còn), còn tờ công thức mặc định dán sẵn trên tường để biết cách bật bếp là **ROM**.
- **Hệ điều hành là vị bếp trưởng điều phối.** Các ứng dụng như trình duyệt web, trình nghe nhạc hay soạn thảo văn bản là các đầu bếp muốn cùng đứng nấu. Nếu không có bếp trưởng (hệ điều hành), hai đầu bếp sẽ giành nhau bếp ga và đổ lẫn đồ ăn vào đĩa của nhau. Hệ điều hành chia lượt dùng CPU từng mili-giây, khoanh vùng RAM riêng cho từng ứng dụng, quản lý cây thư mục trên ổ đĩa và nói chuyện với máy in qua trình điều khiển (Driver).
- **Phần mềm nguồn mở giống như công thức nấu ăn công khai.** Mọi người có thể đọc từng dòng nguyên liệu, tự cải tiến cho ngon hơn và chia sẻ lại theo đúng quy định của giấy phép (như GNU GPL hoặc MIT), thay vì phải mua món đóng hộp kín bưng không biết bên trong làm từ gì.

Từ kiến thức chung ở lớp 11, nếu em theo định hướng **Khoa học máy tính (CS)**, phần cổng logic (AND, OR, NOT, XOR), mạch cộng Half-Adder, Full-Adder và chu kỳ lệnh của CPU sẽ giải thích tận gốc cách vi xử lý thực hiện phép toán nhị phân bằng phần cứng. Nếu em theo định hướng **Tin học ứng dụng (ICT)**, em sẽ nắm vững cách đọc thông số chọn mua máy tính, phân biệt hệ điều hành di động và máy tính cá nhân, kết nối thiết bị ngoại vi an toàn và vận dụng phần mềm trực tuyến hiệu quả.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều triển khai Chủ đề 1 / Chủ đề A lớp 11 với cùng mạch lõi, khác nhau ở độ sâu kỹ thuật phần cứng:

- **Kết nối tri thức với cuộc sống (KNTT):** Đi rất sâu vào bên trong máy tính với sơ đồ cổng logic AND, OR, NOT, XOR, mạch cộng nhị phân 2 bit, phân tích thông số kỹ thuật RAM/ROM/CPU và so sánh chi tiết phần mềm nguồn mở theo giấy phép GNU GPL.
- **Chân trời sáng tạo (CTST):** Nhấn mạnh lịch sử phát triển giao diện hệ điều hành (dòng lệnh CLI vs đồ họa GUI), hệ điều hành thiết bị di động và thực hành tinh chỉnh tiện ích hệ thống, kết nối thiết bị ngoại vi thông minh.
- **Cánh diều (CD):** Tập trung mô hình 3 tầng (Phần cứng, Hệ điều hành, Phần mềm ứng dụng), thực hành trực tiếp phần mềm trực tuyến và lưu trữ đám mây (Google Drive, OneDrive) cùng bảo trì thiết bị an toàn.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng bài dưới đây, em hãy nắm quy luật tự nhiên của hệ thống trước, rồi thử suy luận qua ba ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Hệ điều hành và cơ chế quản lý tài nguyên" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hệ điều hành (HĐH) là cầu nối bắt buộc nằm giữa phần cứng và mọi phần mềm ứng dụng. Không có HĐH, một trình duyệt web hay trò chơi điện tử không thể tự nói chuyện trực tiếp với màn hình, ổ đĩa hay card mạng. Mọi hoạt động của HĐH quy về **5 chức năng cốt lõi**: quản lý tiến trình (chia lượt CPU), quản lý bộ nhớ trong (cấp phát và cô lập RAM), quản lý hệ thống tệp trên bộ nhớ ngoài, quản lý thiết bị ngoại vi (qua Driver), và cung cấp giao diện làm việc cho người dùng cùng dịch vụ hệ thống cho ứng dụng.

Còn khi so sánh **HĐH máy tính cá nhân** (Windows, macOS, Linux) với **HĐH thiết bị di động** (Android, iOS), sự khác biệt đến thẳng từ hoàn cảnh sử dụng: điện thoại dùng màn hình cảm ứng nhỏ, chạy bằng pin hạn chế và luôn di chuyển, nên HĐH di động phải tối ưu cảm ứng đa chạm, quản lý pin cực gắt (tạm dừng ứng dụng nền), tích hợp sẵn cảm biến GPS/gia tốc và kiểm soát chặt ứng dụng qua kho tải tập trung.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ghép mỗi tình huống thực tế sau với đúng chức năng quản lý cốt lõi của hệ điều hành: (1) Báo lỗi "Không đủ dung lượng bộ nhớ" khi mở quá nhiều ứng dụng nặng cùng lúc; (2) Tự động nhận diện và truyền lệnh in tới máy in mới cắm vào cổng USB thông qua Driver; (3) Tổ chức bài tập theo cây thư mục `D:\Lop11\TinHoc\Bai1.py` và phân quyền chỉ đọc cho người dùng khác.

**Cùng nghĩ trước khi làm.** Hãy xem tình huống đó đang tác động tới CPU, RAM, ổ đĩa chứa tệp, hay thiết bị gắn ngoài.

:::step-walkthrough
::step{number="1" title="Xác định chức năng ở tình huống (1) và (2)"}
- Tình huống (1) liên quan đến không gian chứa các chương trình đang chạy $\to$ **Quản lý bộ nhớ trong (RAM)** (và tài nguyên tiến trình).
- Tình huống (2) giao tiếp với thiết bị phần cứng gắn ngoài thông qua trình điều khiển $\to$ **Quản lý thiết bị ngoại vi**.
::
::step{number="2" title="Xác định chức năng ở tình huống (3)"}
- Tình huống (3) sắp xếp đường dẫn lưu trữ dữ liệu lâu dài và kiểm soát quyền truy cập $\to$ **Quản lý hệ thống tệp và bảo vệ hệ thống**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tại sao cùng một trò chơi hoặc ứng dụng nhắn tin nhưng phiên bản trên Android/iOS lại có cách quản lý khác hẳn phiên bản trên Windows? Hãy nêu 3 điểm khác biệt xuất phát từ đặc trưng phần cứng và thói quen sử dụng của thiết bị di động.

:::step-walkthrough
::step{number="1" title="Khác biệt về giao diện tương tác và cảm biến"}
HĐH di động được thiết kế ưu tiên cho **giao diện cảm ứng chạm/vuốt** thay vì chuột và bàn phím vật lý, đồng thời cung cấp sẵn giao diện lập trình để ứng dụng đọc cảm biến GPS, con quay hồi chuyển, camera và kết nối 4G/5G.
::
::step{number="2" title="Khác biệt về quản lý năng lượng và bảo mật kho ứng dụng"}
Vì dùng pin dung lượng nhỏ, HĐH di động kiểm soát chặt các tiến trình chạy ngầm (tự đóng băng ứng dụng khi thu nhỏ) và thường chỉ cho phép cài đặt phần mềm thông qua kho ứng dụng tập trung (App Store, Google Play) có kiểm duyệt quyền truy cập dữ liệu riêng tư (vị trí, micro, danh bạ).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Giao diện dòng lệnh (CLI) khác gì giao diện đồ họa (GUI)?"}
**GUI** (Graphical User Interface) dùng cửa sổ, biểu tượng và chuột/cảm ứng trực quan, dễ làm quen cho số đông. **CLI** (Command Line Interface) giao tiếp bằng gõ lệnh văn bản thuần túy, ít tốn tài nguyên và rất mạnh khi quản trị máy chủ hoặc tự động hóa hàng loạt thao tác lặp lại.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một máy tính văn phòng bị lỗi hỏng ổ cứng cài đặt hệ điều hành Windows nhưng phần cứng CPU, RAM, bàn phím và màn hình vẫn hoạt động bình thường. Xét tính đúng sai của bốn nhận định sau:

- a) Nếu không cài bất kỳ hệ điều hành nào lên ổ cứng mới, người dùng vẫn có thể chạy trực tiếp tệp cài đặt trình duyệt web Chrome từ USB để lướt web bình thường.
- b) Khi cắm USB có chứa bộ cài Linux (Live USB) và khởi động từ USB đó, máy tính vẫn chạy được vì hệ điều hành được nạp tạm vào RAM để điều khiển phần cứng.
- c) Chương trình cơ bản kiểm tra phần cứng ban đầu ngay khi bấm nút nguồn (BIOS/UEFI) được lưu trong bộ nhớ ROM trên bo mạch chủ chứ không nằm trong ổ cứng.
- d) Một trình điều khiển thiết bị (Driver) đóng vai trò là lớp phiên dịch giúp hệ điều hành hiểu và điều khiển đúng từng dòng phần cứng chuyên biệt (như card đồ họa hay máy in).

:::method-compare
::method-tab{title="Góc nhìn 1: Lần theo phân tầng Phần cứng - HĐH - Ứng dụng"}
- Ý a) Sai. Trình duyệt web là phần mềm ứng dụng, mọi thao tác vẽ cửa sổ, đọc chuột, gửi gói tin mạng đều phải gọi dịch vụ hệ thống qua hệ điều hành; thiếu HĐH thì ứng dụng không thể chạy.
- Ý b) Đúng. Hệ điều hành không bắt buộc phải nằm trên ổ cứng cố định; miễn là có một HĐH hợp lệ nạp từ USB vào RAM (Live OS), toàn bộ phần cứng vẫn vận hành bình thường.
- Ý c) Đúng. Phần mềm khởi động ban đầu (firmware BIOS/UEFI) nằm sẵn trong chip nhớ không khả biến (ROM/Flash trên mainboard) để máy biết cách tìm và nạp HĐH lúc mới bật điện.
- Ý d) Đúng. Hệ điều hành không thể biết sẵn hàng triệu loại máy in hay card màn hình trên thế giới nên cần Driver làm cầu nối phiên dịch chuẩn hóa.
::
::method-tab{title="Góc nhìn 2: Kiểm tra trình tự khởi động từ lúc bấm nút nguồn"}
Nhớ chuỗi 3 nhịp khi bật máy tính:
1. Bấm nút nguồn $\to$ **ROM (BIOS/UEFI)** thức dậy kiểm tra phần cứng (nên ý c đúng).
2. ROM đi tìm **Hệ điều hành** trên ổ đĩa hoặc USB để nạp vào **RAM** (nên ý b đúng).
3. Hệ điều hành dùng **Driver** quản lý thiết bị (ý d đúng) rồi mới cho phép **Phần mềm ứng dụng** chạy (nên ý a sai).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Phần mềm nguồn mở, giấy phép và SaaS" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng bao giờ đánh đồng chữ **"Miễn phí tiền"** với chữ **"Nguồn mở"**. Hãy chia phần mềm theo hai trục độc lập: **Tiền (Miễn phí vs Trả phí)** và **Mã nguồn (Đóng nguồn vs Mở nguồn)**.

1. **Phần mềm thương mại đóng nguồn:** Trả tiền mua bản quyền sử dụng, mã nguồn bị giấu kín, cấm sửa đổi (Microsoft Windows, Adobe Photoshop).
2. **Phần mềm miễn phí đóng nguồn (Freeware):** Dùng miễn phí nhưng mã nguồn vẫn đóng kín, người dùng không được xem hay sửa mã (Zalo, Unikey bản phân phối đóng, Google Chrome bản chuẩn, Adobe Reader).
3. **Phần mềm nguồn mở (Open Source):** Công khai mã nguồn và cấp quyền tự do xem, học hỏi, sửa đổi và chia sẻ lại theo giấy phép (Linux, Inkscape, GIMP, LibreOffice, Python, MySQL).
4. **Hai họ giấy phép nguồn mở chính:** Nhóm **Copyleft** (như **GNU GPL**) cho phép dùng, sửa, thậm chí bán dịch vụ hỗ trợ, nhưng **bắt buộc** nếu phân phối sản phẩm sửa đổi ra ngoài thì sản phẩm đó cũng phải mở mã nguồn theo đúng giấy phép GPL. Nhóm **thoáng (Permissive)** (như **MIT, BSD, Apache 2.0**) cho phép lấy mã nguồn mở tích hợp vào cả phần mềm đóng nguồn thương mại miễn giữ lại ghi nhận bản quyền tác giả gốc.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Phân loại các phần mềm quen thuộc sau vào ba nhóm (Nguồn mở, Miễn phí đóng nguồn, Thương mại đóng nguồn): `Linux`, `Inkscape`, `GIMP`, `Microsoft Office`, `Adobe Photoshop`, `Zalo`.

**Cùng nghĩ trước khi làm.** Hãy tự hỏi hai câu cho mỗi phần mềm: có phải trả tiền mua giấy phép không, và cộng đồng có được phép tải mã nguồn về chỉnh sửa không?

:::step-walkthrough
::step{number="1" title="Nhóm Phần mềm nguồn mở (Open Source)"}
`Linux`, `Inkscape`, `GIMP`: đều công khai toàn bộ mã nguồn cho phép cộng đồng xem, sửa lỗi và phát triển tiếp theo giấy phép nguồn mở.
::
::step{number="2" title="Nhóm Đóng nguồn (Miễn phí và Thương mại)"}
- **Miễn phí đóng nguồn (Freeware):** `Zalo` (tải và dùng miễn phí, nhưng người dùng không có quyền xem hay sửa mã nguồn).
- **Thương mại đóng nguồn:** `Microsoft Office`, `Adobe Photoshop` (phải mua bản quyền sử dụng và mã nguồn hoàn toàn đóng kín).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một công ty phần mềm nhỏ tải mã nguồn của một trình soạn thảo văn bản được phát hành theo giấy phép **GNU GPL**, sau đó lập trình thêm vài tính năng tiếng Việt rất hay, đóng gói thành phần mềm mới, bán thu tiền và **từ chối công bố phần mã nguồn đã chỉnh sửa** cho khách hàng. Công ty đó đúng hay sai ở điểm nào theo giấy phép GNU GPL?

:::step-walkthrough
::step{number="1" title="Kiểm tra quyền bán thu tiền"}
Giấy phép nguồn mở **không cấm** thu tiền dịch vụ, đóng gói hay phân phối bản sao; doanh nghiệp hoàn toàn có thể bán phần mềm nguồn mở kèm hỗ trợ kỹ thuật.
::
::step{number="2" title="Kiểm tra nghĩa vụ mở mã nguồn phái sinh (Copyleft)"}
Điều sai phạm nghiêm trọng là **từ chối công bố mã nguồn**. Giấy phép GNU GPL mang tính lan truyền (Copyleft): bất kỳ ai phân phối sản phẩm phái sinh từ mã nguồn GPL đều **bắt buộc phải công khai toàn bộ mã nguồn của phiên bản phái sinh đó** dưới cùng giấy phép GPL cho người nhận.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phần mềm chạy trên Internet (như Google Docs, Canva) có cần cài đặt vào ổ cứng máy cá nhân không, và thuộc loại dịch vụ gì?"}
Không cần cài đặt bộ phần mềm đầy đủ vào ổ cứng; người dùng chạy trực tiếp qua trình duyệt web và dữ liệu lưu trên máy chủ nhà cung cấp. Đây là mô hình **SaaS** (Phần mềm như một dịch vụ) trong điện toán đám mây.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Trường THPT B quyết định thay thế toàn bộ bộ phần mềm văn phòng và chỉnh sửa ảnh có bản quyền đắt đỏ trên 50 máy thực hành bằng hệ điều hành Ubuntu Linux, bộ văn phòng LibreOffice và phần mềm đồ họa Inkscape, đồng thời ký hợp đồng trả phí cho một đơn vị kỹ thuật địa phương để cài đặt, bảo trì và tập huấn giáo viên. Xét tính đúng sai của bốn nhận định sau:

- a) Việc một đơn vị kỹ thuật thu phí dịch vụ cài đặt, bảo trì cho Ubuntu Linux và LibreOffice là vi phạm bản chất của phần mềm nguồn mở.
- b) Ubuntu Linux, LibreOffice và Inkscape đều là các phần mềm nguồn mở giúp nhà trường tiết kiệm chi phí bản quyền hợp pháp và tránh sử dụng phần mềm bẻ khóa trái phép.
- c) Nếu giáo viên dùng trình duyệt trên máy chạy Ubuntu mở Google Docs để soạn giáo án trực tuyến, giáo viên đang kết hợp phần mềm nguồn mở (HĐH, trình duyệt nguồn mở) với phần mềm chạy trên Internet (SaaS).
- d) Một trình đọc PDF tải về miễn phí nhưng nhà sản xuất cấm tháo gỡ mã hay chỉnh sửa vẫn được xếp vào nhóm phần mềm nguồn mở vì người dùng không mất tiền mua.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích theo đúng định nghĩa bản quyền và mô hình kinh tế"}
- Ý a) Sai. Mô hình kinh doanh phổ biến nhất của phần mềm nguồn mở là miễn phí mã nguồn nhưng thu phí dịch vụ triển khai, bảo trì, tùy biến và đào tạo (như Red Hat).
- Ý b) Đúng. Dùng phần mềm nguồn mở uy tín là giải pháp hợp pháp, an toàn (không dính mã độc từ file bẻ khóa) và tiết kiệm ngân sách.
- Ý c) Đúng. Phần mềm chạy trên Internet (Google Docs) hoạt động độc lập với hệ điều hành bên dưới, chạy mượt mà trên cả Windows, macOS lẫn Ubuntu Linux.
- Ý d) Sai. Miễn phí nhưng đóng kín mã nguồn và cấm sửa đổi là **Freeware (miễn phí đóng nguồn)**, tuyệt đối không phải phần mềm nguồn mở.
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh qua ma trận 2x2"}
Đặt từng cái tên lên 2 trục **Giá (0đ vs Trả tiền)** và **Mã nguồn (Đóng vs Mở)**:
- Ubuntu, LibreOffice, Inkscape nằm ở ô **(0đ, Mở nguồn)** $\to$ hoàn toàn hợp pháp khi dùng miễn phí, và bán dịch vụ cài đặt hoàn toàn hợp lệ (ý a sai, ý b đúng).
- Trình đọc PDF miễn phí cấm sửa nằm ở ô **(0đ, Đóng nguồn)** $\to$ là Freeware, không phải Open Source (ý d sai).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Kiến trúc phần cứng và chẩn đoán cấu hình" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn đọc bảng thông số cấu hình máy tính như một người hiểu nghề chứ không nhìn hoa mắt vào con số quảng cáo, em hãy nắm **đường đi của dữ liệu trong kiến trúc Von Neumann**:

1. **CPU (Bộ xử lý trung tâm)** là bộ não tính toán, gồm hai khối chính: **CU (Bộ điều khiển)** đóng vai trò nhạc trưởng đọc và giải mã lệnh rồi phát tín hiệu điều phối, và **ALU (Bộ số học và logic)** trực tiếp thực hiện phép cộng trừ và so sánh bit; đi kèm các **Thanh ghi (Register)** siêu nhỏ nhưng tốc độ cực nhanh ngay bên trong CPU.
2. **Bộ nhớ trong (RAM và ROM):** **RAM** chứa chương trình và dữ liệu **đang chạy** để CPU lấy nhanh, nhưng bị mất sạch khi mất điện (khả biến). **ROM** chỉ lưu phần mềm khởi động ban đầu của nhà sản xuất, không bị mất khi tắt máy.
3. **Bộ nhớ ngoài (SSD và HDD):** Lưu trữ dữ liệu lâu dài (hệ điều hành, tài liệu, video) không bị mất khi tắt nguồn. Ổ cứng thể rắn **SSD** nhanh hơn ổ đĩa từ **HDD** gấp nhiều lần nên quyết định tốc độ mở máy và mở phần mềm.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho các linh kiện: `ALU`, `CU`, `RAM`, `ROM`, `SSD`. Hãy ghép đúng tên linh kiện với từng mô tả sau: (1) Lưu dữ liệu tạm thời của các ứng dụng đang mở, mất sạch khi ngắt điện đột ngột; (2) Thực hiện phép cộng nhị phân và phép so sánh logic trong CPU; (3) Giải mã lệnh máy và điều khiển các bộ phận khác phối hợp đúng nhịp xung; (4) Lưu trữ lâu dài hệ điều hành và hàng trăm gigabyte ảnh, video ngay cả khi rút dây nguồn.

**Cùng nghĩ trước khi làm.** Hãy tách giữa "nằm trong CPU tính toán/điều phối", "bộ nhớ chạy tạm", và "kho chứa dài hạn".

:::step-walkthrough
::step{number="1" title="Xác định hai bộ phận bên trong CPU"}
- Thực hiện phép cộng và logic: **ALU** (Arithmetic Logic Unit).
- Giải mã lệnh và điều phối tín hiệu: **CU** (Control Unit).
::
::step{number="2" title="Xác định bộ nhớ tạm và bộ nhớ lưu trữ lâu dài"}
- Mất dữ liệu khi mất điện, chứa chương trình đang chạy: **RAM**.
- Lưu trữ lâu dài hàng trăm GB không mất khi tắt máy: **SSD** (ổ cứng thể rắn bộ nhớ ngoài).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Đọc bảng cấu hình một máy tính xách tay: `CPU Intel Core i5 (10 nhân, xung nhịp tối đa 4,4 GHz) | RAM 8 GB DDR4 | SSD 512 GB NVMe | Màn hình 15,6 inch Full HD`. Hãy giải thích ý nghĩa thực tế của thông số `4,4 GHz`, `8 GB RAM` và `512 GB SSD NVMe`.

:::step-walkthrough
::step{number="1" title="Giải thích tốc độ xung nhịp CPU"}
`4,4 GHz` nghĩa là bộ đồng hồ nhịp bên trong CPU dao động tới $4{,}4$ tỉ chu kỳ mỗi giây; xung nhịp càng cao và nhiều nhân xử lý thì máy thực thi các tác vụ tính toán càng nhanh.
::
::step{number="2" title="Giải thích RAM và SSD"}
- `8 GB RAM`: Không gian bàn làm việc cho phép mở đồng thời hệ điều hành và nhiều ứng dụng cùng lúc (đáp ứng tốt học tập, gõ văn bản, lướt web vừa phải).
- `512 GB SSD NVMe`: Kho chứa dài hạn dung lượng $512\text{ GB}$ dùng công nghệ SSD tốc độ cao NVMe giúp khởi động máy và mở phần mềm trong vài giây.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Chuẩn USB-C và HDMI dùng để làm gì khi kết nối thiết bị ngoại vi?"}
**HDMI** truyền tín hiệu hình ảnh và âm thanh độ phân giải cao từ máy tính ra màn hình hoặc máy chiếu. **USB-C** là chuẩn kết nối đa năng nhỏ gọn có thể cắm hai chiều, vừa truyền dữ liệu tốc độ cao, vừa sạc nguồn điện lớn, vừa xuất hình ảnh qua cùng một sợi cáp.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Máy tính bàn của bạn Nam có cấu hình: `CPU Core i5 đời cũ, RAM 4 GB, ổ cứng cơ HDD 1 TB, trống 700 GB`. Gần đây Nam than phiền rằng mỗi lần bật máy phải đợi hơn 2 phút mới vào được màn hình chính, và khi mở cùng lúc trình duyệt web 15 thẻ (tab) kèm phần mềm lập trình thì máy bị khựng, chuyển thẻ phải tải lại từ đầu. Tuy nhiên khi kiểm tra ổ `C:` vẫn còn dư 700 GB dung lượng. Với ngân sách tiết kiệm, Nam nên nâng cấp bộ phận nào để giải quyết đúng cả hai vấn đề trên?

:::method-compare
::method-tab{title="Góc nhìn 1: Chẩn đoán hai điểm nghẽn cổ chai riêng biệt"}
1. **Triệu chứng khởi động mất hơn 2 phút:** Do hệ điều hành đang cài trên ổ đĩa từ **HDD** có tốc độ đọc ghi chậm (chỉ khoảng 100 MB/s). Việc còn dư 700 GB chỉ chứng tỏ "kho còn chỗ" chứ không làm tốc độ quay đĩa nhanh lên. Giải pháp đúng là **nâng cấp/cài hệ điều hành lên ổ SSD** (nhanh hơn 5 đến 10 lần).
2. **Triệu chứng mở 15 thẻ web bị khựng và tải lại:** Do **RAM 4 GB** đã bị tràn. Hệ điều hành hết mặt bàn RAM nên phải liên tục đẩy dữ liệu tạm xuống ổ cứng HDD chậm chạp (paging/swapping). Giải pháp đúng là **nâng cấp RAM lên 8 GB hoặc 16 GB**.
::
::method-tab{title="Góc nhìn 2: Loại trừ phương án nâng cấp sai lầm"}
Nhiều bạn thấy máy chậm liền khuyên "xóa bớt ảnh cho trống ổ cứng" hoặc "thay CPU đắt tiền hơn". Phân tích thực tế:
- Xóa bớt tệp khi ổ đang dư 700 GB hoàn toàn vô tác dụng với tốc độ đọc ghi của HDD.
- Thay CPU đắt tiền trong khi vẫn giữ RAM 4 GB và ổ HDD sẽ vẫn bị khựng y nguyên vì CPU phải ngồi chờ dữ liệu nạp từ HDD và RAM đầy. Vì vậy nâng thêm **SSD + RAM** là phương án tối ưu chi phí nhất.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Cổng logic và mạch cộng nhị phân (Trọng tâm KNTT & CS)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đằng sau phép tính $3 + 5 = 8$ trên máy tính thực chất chỉ là hàng triệu công tắc điện tử siêu nhỏ gọi là **cổng logic** ghép lại với nhau. Để nhớ trọn đời 4 cổng cơ bản không bao giờ nhầm, hãy gắn mỗi cổng với một tình huống công tắc thực tế:

1. **Cổng AND ($A \land B$):** Như khóa an toàn có 2 chìa nối tiếp nhau: chỉ sáng đèn (`1`) khi **cả hai** đầu vào đều bằng `1`.
2. **Cổng OR ($A \lor B$):** Như 2 công tắc mắc song song: đèn sáng (`1`) hễ **có ít nhất một** đầu vào bằng `1`.
3. **Cổng NOT ($\overline{A}$):** Công tắc đảo ngược: vào `1` ra `0`, vào `0` ra `1`.
4. **Cổng XOR ($A \oplus B$):** Công tắc "khác nhau mới sáng": đầu ra bằng `1` khi **hai đầu vào khác nhau** (`0` và `1`), còn nếu giống nhau (`0` và `0`, hoặc `1` và `1`) thì ra `0`.

Từ 2 cổng **XOR** và **AND**, con người dựng ngay được **mạch cộng nửa (Half-Adder)** để cộng 2 bit $A, B$:
- Bit tổng $S = A \oplus B$ (vì $0+0=0$, $0+1=1$, $1+0=1$, còn $1+1=10_2$ nên bit hàng đơn vị là $0$!).
- Bit nhớ sang hàng tiếp theo $C = A \land B$ (chỉ khi $1+1$ mới sinh ra nhớ $1$).

Khi cộng nhiều bit từ cột thứ hai trở đi phải nhận thêm bit nhớ từ cột trước gửi sang ($C_{in}$), ta ghép thành **mạch cộng đầy đủ (Full-Adder)** với 3 đầu vào $(A, B, C_{in})$:
$$S = (A \oplus B) \oplus C_{in}, \qquad C_{out} = (A \land B) \lor ((A \oplus B) \land C_{in}).$$

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho mạch tổ hợp gồm một cổng `AND` nhận hai đầu vào $A, B$ để tạo ra tín hiệu $X = A \land B$, sau đó $X$ đi qua một cổng `NOT` để tạo ra đầu ra $Y = \overline{X}$ (đây chính là cổng `NAND`). Hãy tính giá trị của $Y$ trong hai trường hợp: $(A=1, B=0)$ và $(A=1, B=1)$.

**Cùng nghĩ trước khi làm.** Tính cổng phía trước trước, rồi lấy kết quả đó đưa vào cổng phía sau.

:::step-walkthrough
::step{number="1" title="Tính cho trường hợp (A=1, B=0)"}
- Qua cổng `AND`: $X = 1 \land 0 = 0$.
- Qua cổng `NOT`: $Y = \overline{0} = 1$.
::
::step{number="2" title="Tính cho trường hợp (A=1, B=1)"}
- Qua cổng `AND`: $X = 1 \land 1 = 1$.
- Qua cổng `NOT`: $Y = \overline{1} = 0$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một mạch cộng nửa (Half-Adder) nhận hai bit đầu vào $A, B$ và trả ra bit tổng $S = A \oplus B$ cùng bit nhớ $C = A \land B$. Hỏi nếu quan sát đầu ra thấy $(S = 0, C = 1)$ thì hai bit đầu vào $(A, B)$ bắt buộc bằng bao nhiêu? Nếu thấy $(S = 1, C = 0)$ thì có những cặp đầu vào nào thỏa mãn?

:::step-walkthrough
::step{number="1" title="Suy ngược từ trạng thái C = 1"}
Vì $C = A \land B = 1$, cả hai đầu vào bắt buộc phải đồng thời bằng $1$: tức là $A = 1, B = 1$. Kiểm tra lại bit tổng: $S = 1 \oplus 1 = 0$ (khớp hoàn toàn, ứng với $1 + 1 = 10_2$).
::
::step{number="2" title="Suy ngược từ trạng thái S = 1, C = 0"}
Vì $S = A \oplus B = 1$, hai bit $A$ và $B$ phải **khác nhau**. Vậy có hai cặp đầu vào thỏa mãn là $(A = 1, B = 0)$ hoặc $(A = 0, B = 1)$ (cả hai cặp này đều cho $C = A \land B = 0$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phép toán bit trên cổng logic liên kết gì với lập trình Python/C++?"}
Trong Python và C++, toán tử bitwise `&`, `|`, `^` thực hiện chính xác từng cổng `AND`, `OR`, `XOR` lên từng cặp bit tương ứng của hai số nguyên!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ghép hai tầng mạch cộng đầy đủ (Full-Adder) nối tiếp nhau để thực hiện phép cộng hai số nhị phân 2 bit: $11_2 + 01_2$ (tức $A_1 A_0 = 11_2$, $B_1 B_0 = 01_2$, tầng 0 có bit nhớ vào ban đầu $C_0 = 0$, bit nhớ ra của tầng 0 nối sang $C_1$ của tầng 1). Hãy kiểm chứng đầu ra $(C_2, S_1, S_0)$ bằng hai cách.

:::method-compare
::method-tab{title="Góc nhìn 1: Thay trực tiếp vào biểu thức cổng logic từng tầng"}
Biểu thức Full-Adder: $S = (A \oplus B) \oplus C_{in}$ và $C_{out} = (A \land B) \lor ((A \oplus B) \land C_{in})$.
- **Tầng bit 0** với $(A_0=1, B_0=1, C_0=0)$:
  $P_0 = 1 \oplus 1 = 0$; $G_0 = 1 \land 1 = 1$.
  $S_0 = 0 \oplus 0 = 0$; $C_1 = 1 \lor (0 \land 0) = 1$.
- **Tầng bit 1** với $(A_1=1, B_1=0, C_1=1)$:
  $P_1 = 1 \oplus 0 = 1$; $G_1 = 1 \land 0 = 0$.
  $S_1 = 1 \oplus 1 = 0$; $C_2 = 0 \lor (1 \land 1) = 1$.
Ghép lại thu được kết quả $C_2 S_1 S_0 = 100_2$ (đúng bằng $3 + 1 = 4_{10}$).
::
::method-tab{title="Góc nhìn 2: Suy luận nhanh bằng đếm số bit 1 ở đầu vào"}
Với mạch cộng 3 bit $(A, B, C_{in})$, giá trị thập phân tổng nằm từ $0$ đến $3$:
- Bit tổng $S = 1$ khi và chỉ khi tổng có số **lẻ** bit `1` (tổng bằng $1$ hoặc $3$).
- Bit nhớ $C_{out} = 1$ khi và chỉ khi có **ít nhất 2** bit `1` (tổng bằng $2$ hoặc $3$).
Kiểm tra ngay:
- Tầng 0 nhận $(1, 1, 0)$ có hai bit `1` (chẵn, $\ge 2$) $\Rightarrow$ viết $0$ ($S_0=0$), nhớ $1$ ($C_1=1$).
- Tầng 1 nhận $(1, 0, 1)$ cũng có hai bit `1` $\Rightarrow$ viết $0$ ($S_1=0$), nhớ $1$ ($C_2=1$).
Kết quả ra ngay $100_2$ chỉ trong 5 giây mà không cần thuộc công thức cổng lồng nhau.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Ở Chương 1 Tin học 11, các câu hỏi trắc nghiệm thường xoay quanh những cặp khái niệm nghe na ná nhau nhưng khác hẳn về bản chất pháp lý hoặc kỹ thuật. Em rà nhanh bốn điểm sau để không mất điểm oan.

::trap-alert{title="Vướng 1: Nghĩ phần mềm nguồn mở luôn miễn phí tiền và nhầm Freeware là nguồn mở"}
"Nguồn mở" nói về **quyền xem, sửa và chia sẻ mã nguồn**, không phải về giá bán. Doanh nghiệp hoàn toàn được phép bán gói hỗ trợ thương mại cho phần mềm nguồn mở (như Red Hat Enterprise Linux). Ngược lại, nhiều phần mềm dùng miễn phí hoàn toàn (như Zalo, Chrome bản chuẩn, Adobe Reader) vẫn là **phần mềm đóng nguồn (Freeware)** vì không công khai mã nguồn cho người dùng sửa.
::

::trap-alert{title="Vướng 2: Hiểu nhầm giấy phép GNU GPL cho phép đóng kín bản sửa đổi"}
Nhiều bạn nghĩ tải mã nguồn mở về sửa lại thì thành sản phẩm riêng của mình và muốn đóng kín nguồn bán cũng được. Điều này đúng với giấy phép thoáng (MIT/BSD) nhưng **sai hoàn toàn với GNU GPL (Copyleft)**. GNU GPL bắt buộc mọi phần mềm phái sinh khi phát hành ra ngoài cũng phải mở mã nguồn theo đúng giấy phép GPL.
::

::trap-alert{title="Vướng 3: Nhầm RAM với SSD/HDD khi máy báo đầy, và tưởng ROM mất dữ liệu khi tắt nguồn"}
Khi điện thoại báo "không đủ dung lượng tải video", đó là đầy bộ nhớ ngoài (SSD/bộ nhớ lưu trữ). Khi laptop mở 30 tab web bị giật và tự tải lại trang, đó là thiếu **RAM** (bộ nhớ trong đang chạy). Đồng thời nhớ tách rạch ròi: **RAM** mất dữ liệu khi tắt nguồn, còn **ROM** vẫn giữ nguyên phần mềm khởi động ban đầu khi tắt nguồn.
::

::trap-alert{title="Vướng 4: Nhầm vai trò ALU với CU trong CPU, và nhầm cổng OR với cổng XOR"}
Trong CPU, **ALU** làm toán và so sánh bit, còn **CU** giải mã lệnh và điều phối nhịp hoạt động. Trên sơ đồ mạch, cổng **XOR** có thêm một đường cong phụ song song ở phía đầu vào so với cổng **OR**, và khi cả hai đầu vào đều là `1` thì `OR` cho ra `1` còn `XOR` cho ra `0`.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng học liệu tương tác cho Chương 1 Tin học 11.

### Khối Markdown và tương tác cần hỗ trợ

- **Các khối đã có sẵn trong Ahademy:**
  - GFM Table (`ComarkMarkdownRenderer`): Dùng cho bảng chân trị tĩnh, bảng so sánh RAM/ROM/SSD, bảng so sánh HĐH máy tính và di động, bảng phân loại giấy phép phần mềm.
  - Custom LaTeX (`StemMarkdownRenderer`): Hiển thị biểu thức đại số Boole ($S = A \oplus B$, $C = A \land B$, $\overline{A \lor B} = \overline{A} \land \overline{B}$).
  - `LogicTileSorterManipulative` (`interactive-lab.ts`): Dùng cho bài kéo thả phân loại 12 phần mềm quen thuộc vào 4 nhóm (Nguồn mở, Thương mại đóng nguồn, Miễn phí đóng nguồn, SaaS) hoặc phân loại chức năng HĐH.
- **Các khối cần xây mới hoặc nâng cấp:**
  - **`logic-gate-sim` [Ưu tiên P1, Xây mới]:** Khối mô phỏng mạch cổng logic tương tác với ký hiệu chuẩn (AND, OR, NOT, XOR), cho phép bấm công tắc đầu vào `A`, `B`, `C_in`, dây dẫn đổi màu kèm nhãn `1`/`0` và tự động tô sáng hàng tương ứng trong bảng chân trị.
  - **`hardware-spec-annotator` (hoặc `::annotated-card`) [Ưu tiên P2, Xây mới]:** Thẻ cấu hình phần cứng hoặc sơ đồ Von Neumann có điểm nhấn bấm mở chú giải (CPU, ALU, CU, Thanh ghi, Bus dữ liệu, RAM, ROM, Thiết bị vào/ra).
  - **`::quadrant-matrix` [Ưu tiên P2, Xây mới]:** Ma trận 2x2 trực quan cho trục Đóng nguồn/Mở nguồn và Miễn phí/Trả phí.

````markdown
```logic-gate-sim
{
  "title": "Mạch cộng nửa (Half-Adder)",
  "inputs": [
    { "id": "A", "label": "Bit A", "default": 1 },
    { "id": "B", "label": "Bit B", "default": 1 }
  ],
  "gates": [
    { "id": "g1", "type": "XOR", "in": ["A", "B"], "out": "S" },
    { "id": "g2", "type": "AND", "in": ["A", "B"], "out": "C" }
  ],
  "outputs": [
    { "id": "S", "label": "Bit tổng (S)" },
    { "id": "C", "label": "Bit nhớ (C)" }
  ],
  "showTruthTable": true
}
```
````

````markdown
```hardware-spec-annotator
{
  "layout": "von-neumann",
  "blocks": [
    { "id": "cu", "group": "CPU", "label": "Bộ điều khiển (CU)", "note": "Giải mã lệnh và điều phối tín hiệu." },
    { "id": "alu", "group": "CPU", "label": "Bộ số học và logic (ALU)", "note": "Thực hiện phép cộng nhị phân và so sánh bit." },
    { "id": "ram", "group": "Memory", "label": "Bộ nhớ trong (RAM)", "note": "Lưu chương trình và dữ liệu đang chạy, mất khi tắt nguồn." }
  ],
  "flows": [
    { "from": "ram", "to": "cu", "label": "Nạp lệnh" },
    { "from": "cu", "to": "alu", "label": "Tín hiệu điều khiển" }
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | 2 đến 3 câu Phần I (trong 24 câu chung) về chức năng HĐH, phần mềm nguồn mở, thiết bị phần cứng cơ bản | NB đến VD | Hệ quản trị CSDL lớp 11, Mạng máy tính và Dự án số (SaaS) lớp 12 |
| ĐGNL (TSA, HSA) | Câu hỏi tư duy logic khai thác mạch cổng logic tổ hợp (tương đương đại số mệnh đề) | TH đến VD | Mệnh đề logic và thuật toán |
| HSG Tin học | Phân cấp bộ nhớ (Cache L1/L2, RAM) và phép toán bitwise `&`, `|`, `^`, `~`, `<<`, `>>` để tối ưu hằng số C++ | VD đến VDC | Cấu trúc dữ liệu và giải thuật nâng cao |

- **Khung sinh đề biến thể:**
  - **NB (45%):** Nhận diện chức năng HĐH, tên HĐH máy tính/di động, phần mềm nguồn mở phổ biến, chức năng ALU/CU/RAM/ROM.
  - **TH (35%):** Phân biệt phần mềm nguồn mở với Freeware, so sánh RAM với SSD, tính đầu ra mạch 2 đến 3 cổng logic cơ bản.
  - **VD (20%):** Phân tích tình huống tuân thủ GNU GPL, chọn phương án nâng cấp máy tính tối ưu theo ngân sách, phân tích mạch cộng nhị phân nhiều bit.

### Điểm mù kỹ thuật cần lưu ý

1. **Tách biệt hai họ giấy phép nguồn mở (Copyleft vs Permissive):** Bổ sung ghi chú ngắn phân biệt GNU GPL với MIT/Apache 2.0 để học sinh tránh tranh cãi khi gặp tình huống thực tế.
2. **Nối mạch cổng logic với toán tử Bitwise trong Python/C++:** Liên kết trực tiếp bảng chân trị cổng `AND`, `OR`, `XOR` với `&`, `|`, `^` giúp học sinh không thấy bỡ ngỡ ở chương thuật toán tiếp theo.
3. **Cảnh báo an toàn Driver và thiết bị ngoại vi lạ:** Gắn liên kết ngược lại bài An toàn thông tin lớp 10 (USB lạ, cài Driver không rõ nguồn gốc).
4. **Trợ năng và Dark Mode cho `logic-gate-sim`:** Dây dẫn mức `1` và `0` không chỉ đổi màu mà phải gắn thêm nhãn số `1`/`0` hoặc độ dày nét phân biệt để người mù màu vẫn đọc rõ.
5. **Thống nhất thuật ngữ giữa 3 SGK:** Chú thích từ đồng nghĩa ở lần xuất hiện đầu tiên (ví dụ "phần mềm nguồn mở" và "phần mềm mã nguồn mở", "bộ nhớ ngoài" và "thiết bị lưu trữ").
