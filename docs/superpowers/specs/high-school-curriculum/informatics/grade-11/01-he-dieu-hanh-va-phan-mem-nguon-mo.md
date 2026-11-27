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

# Hệ điều hành, phần mềm nguồn mở và kiến trúc phần cứng

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Phần cứng máy tính gồm CPU, RAM, ổ đĩa và thiết bị ngoại vi bản chất chỉ là các mạch điện tử thực thi lệnh nhị phân rời rạc. Hệ điều hành (Operating System) là lớp phần mềm hệ thống đứng ở giữa làm nhiệm vụ điều phối tài nguyên công bằng (chia thời gian CPU cho hàng chục ứng dụng, cô lập vùng nhớ RAM để ứng dụng này không ghi đè ứng dụng kia, tổ chức dữ liệu thành hệ thống tệp tin có phân quyền) và cung cấp giao diện thống nhất cho người dùng lẫn phần mềm ứng dụng. Song song đó, học sinh hiểu cấu tạo bên trong máy tính từ mức cổng logic (AND, OR, NOT, XOR) cho đến khối xử lý CPU, cũng như mô hình kinh tế và pháp lý của phần mềm nguồn mở (FOSS) so với phần mềm thương mại và phần mềm chạy trên Internet.

### Giải thích trực quan (ELI5)
Hãy hình dung phần cứng máy tính là một gian bếp lớn với bếp ga (CPU), mặt bàn sơ chế (RAM), tủ lạnh lưu trữ dài hạn (SSD/HDD) và nhân viên giao nhận (thiết bị vào/ra). Các ứng dụng như trình duyệt web, trình nghe nhạc hay trình soạn thảo là các đầu bếp muốn cùng nấu ăn. Hệ điều hành chính là vị bếp trưởng điều phối xem đầu bếp nào được dùng bếp ga trong 10 mili-giây tiếp theo, khoanh vùng mặt bàn cho từng người không lẫn đồ ăn của nhau và mở khóa tủ lạnh đúng quyền hạn. Còn phần mềm nguồn mở giống như một công thức nấu ăn công khai cho phép mọi người xem từng nguyên liệu, tự cải tiến và chia sẻ lại theo quy định của giấy phép.

### Điểm chạm thực tế
Khi mua laptop hoặc nâng cấp máy tính học tập, học sinh cần đọc hiểu thông số thực tế như xung nhịp CPU (GHz), số lõi xử lý, dung lượng RAM (GB), tốc độ đọc ghi SSD thay vì chỉ nhìn giá tiền. Khi doanh nghiệp hoặc trường học chọn hệ quản trị cơ sở dữ liệu (MySQL/PostgreSQL nguồn mở so với SQL Server/Oracle thương mại) hay chọn công cụ chỉnh sửa tài liệu (LibreOffice, Google Docs so với Microsoft Office), mọi quyết định chi phí và bảo mật đều quay về kiến thức của chương này.

### Phân hóa định hướng CS và ICT
- **Định hướng CS.** Nhấn mạnh cơ chế bên trong máy tính (kiến trúc Von Neumann, ALU, CU, thanh ghi, chu kỳ tìm nạp và thực thi lệnh, cổng logic AND/OR/NOT/XOR, mạch cộng nửa Half-Adder và mạch cộng đầy đủ Full-Adder), phân cấp bộ nhớ (Register, Cache, RAM, SSD) và quản lý tiến trình của hệ điều hành.
- **Định hướng ICT.** Nhấn mạnh phân biệt hệ điều hành máy tính cá nhân với hệ điều hành thiết bị di động (Android, iOS), kỹ năng kết nối và cấu hình thiết bị số (Bluetooth, HDMI, USB-C, máy in qua mạng), sử dụng hiệu quả phần mềm chạy trên Internet và tuân thủ giấy phép phần mềm nguồn mở (GNU GPL, MIT).

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Trình bày rất sâu phần bên trong máy tính: sơ đồ cổng logic AND, OR, NOT, XOR, mạch cộng nhị phân 2 bit bằng cổng logic, phân tích thông số kỹ thuật RAM/ROM/CPU và so sánh chi tiết phần mềm nguồn mở với phần mềm thương mại theo giấy phép GNU GPL.
- **Chân trời sáng tạo (CTST).** Tăng cường so sánh lịch sử phát triển giao diện hệ điều hành (CLI vs GUI), hệ điều hành di động và thực hành tinh chỉnh tiện ích hệ thống, kết nối thiết bị ngoại vi thông minh trong đời sống.
- **Cánh diều (CD).** Chú trọng mối quan hệ ba tầng (Phần cứng, Hệ điều hành, Phần mềm ứng dụng), thực hành trực tiếp với phần mềm trực tuyến và lưu trữ đám mây (Google Drive, OneDrive) cùng các nguyên tắc bảo trì thiết bị số an toàn.

### Mục tiêu học sinh cần đạt
- Trình bày chính xác 5 nhóm chức năng cốt lõi của hệ điều hành và phân biệt đặc điểm nổi bật giữa HĐH máy tính cá nhân (Windows, Linux, macOS) với HĐH di động (Android, iOS).
- Phân biệt rạch ròi phần mềm thương mại (đóng nguồn), phần mềm miễn phí đóng nguồn (Freeware), phần mềm nguồn mở (Open Source như Linux, Inkscape, GIMP, MySQL) và phần mềm chạy trên Internet (SaaS).
- Lập bảng chân trị và suy luận đầu ra cho mạch tổ hợp gồm các cổng logic cơ bản AND, OR, NOT, XOR và mạch cộng nhị phân 1 bit (Half-Adder).
- Giải thích đúng vai trò và phân biệt đặc trưng kỹ thuật của CPU (ALU, CU, thanh ghi), bộ nhớ trong (RAM, ROM), bộ nhớ ngoài (SSD, HDD) và các cổng kết nối ngoại vi thông dụng.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Hệ điều hành và cơ chế quản lý tài nguyên
- **Dạng 1.1: Nhận diện chức năng của hệ điều hành (NB).** Dấu hiệu nhận biết là câu hỏi ghép tình huống thực tế (cấp phát RAM, quản lý thư mục/tệp, điều khiển máy in qua trình điều khiển Driver) với nhóm chức năng tương ứng của HĐH.
- **Dạng 1.2: So sánh HĐH máy tính cá nhân và HĐH thiết bị di động (TH).** Dấu hiệu nhận biết là yêu cầu chỉ ra điểm đặc trưng của Android/iOS (tối ưu giao diện cảm ứng, quản lý năng lượng pin chặt chẽ, tích hợp cảm biến gia tốc/GPS/kết nối di động, kho ứng dụng kiểm duyệt tập trung).

### Dạng 2: Phần mềm nguồn mở, giấy phép và phần mềm chạy trên Internet
- **Dạng 2.1: Phân loại phần mềm theo mô hình bản quyền và mã nguồn (NB/TH).** Dấu hiệu nhận biết là đề liệt kê Linux, Inkscape, GIMP, LibreOffice, MySQL, Windows, Photoshop, Google Docs, Unikey và yêu cầu xác định đâu là phần mềm nguồn mở, đâu là phần mềm miễn phí đóng nguồn, đâu là phần mềm thương mại.
- **Dạng 2.2: Phân tích điều khoản giấy phép nguồn mở (GNU GPL vs giấy phép thoáng như MIT) (TH/VD).** Dấu hiệu nhận biết là tình huống một lập trình viên lấy mã nguồn mở theo giấy phép GPL để sửa đổi rồi bán thương mại mà đóng kín mã nguồn và hỏi hành vi đó có hợp lệ không.

### Dạng 3: Kiến trúc phần cứng và cổng kết nối thiết bị số
- **Dạng 3.1: Phân biệt thành phần phần cứng CPU, RAM, ROM, SSD/HDD (NB/TH).** Dấu hiệu nhận biết là câu hỏi về tính khả biến (RAM mất dữ liệu khi tắt nguồn, ROM lưu firmware khởi động không mất dữ liệu), đơn vị xung nhịp GHz và vai trò của bộ số học logic ALU với bộ điều khiển CU.
- **Dạng 3.2: Đọc hiểu thông số kỹ thuật và chẩn đoán nghẽn cổ chai phần cứng (TH/VD).** Dấu hiệu nhận biết là đề cho bảng thông số hai máy tính hoặc tình huống máy bị chậm khi mở nhiều tab trình duyệt và yêu cầu chọn phương án nâng cấp hiệu quả (nâng RAM, thay HDD sang SSD).

### Dạng 4: Cổng logic và mạch số học nhị phân (Trọng tâm KNTT và nhánh CS)
- **Dạng 4.1: Tính đầu ra của mạch cổng logic tổ hợp (TH/VD).** Dấu hiệu nhận biết là sơ đồ kết nối 2 đến 4 cổng AND, OR, NOT, XOR với giá trị đầu vào nhị phân cho trước.
- **Dạng 4.2: Phân tích mạch cộng nhị phân Half-Adder và Full-Adder (VD/VDC).** Dấu hiệu nhận biết là câu hỏi xác định cổng tạo bit tổng $S = A \oplus B$ (XOR) và cổng tạo bit nhớ $C = A \land B$ (AND), hoặc suy ngược đầu vào $(A, B)$ từ kết quả $(S, C)$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán khó điển hình (nhánh CS / KNTT): **Cho mạch logic có 3 đầu vào nhị phân $A, B, C_{in}$ thực hiện phép cộng đầy đủ (Full-Adder) tạo ra bit tổng $S$ và bit nhớ ra $C_{out}$ theo biểu thức $S = (A \oplus B) \oplus C_{in}$ và $C_{out} = (A \land B) \lor ((A \oplus B) \land C_{in})$. Hãy kiểm chứng hoạt động của mạch khi cộng hai số 2 bit $11_2 + 01_2$ và rút gọn nhận định đúng/sai về trạng thái $C_{out}$.**

### Cách 1: Lập bảng chân trị vét cạn (8 dòng cho 3 biến)
- **Các bước thực hiện.**
  1. Liệt kê đủ $2^3 = 8$ tổ hợp $(A, B, C_{in})$ từ `000` đến `111`.
  2. Tính cột trung gian $P = A \oplus B$, cột $G = A \land B$, rồi tính $S = P \oplus C_{in}$ và $C_{out} = G \lor (P \land C_{in})$.
  3. Ghép hai tầng Full-Adder nối tiếp (bit nhớ $C_{out}$ của tầng bit thấp nối vào $C_{in}$ của tầng bit cao) để tra kết quả $11_2 + 01_2 = 100_2$.
- **Khi nào dùng.** Khi số biến đầu vào nhỏ ($\le 3$ biến) và cần chứng minh hai mạch logic khác hình dạng nhưng tương đương nhau hoàn toàn.
- **Ưu điểm.** Không bỏ sót trường hợp nào, độ chính xác tuyệt đối, dễ đối chiếu trong câu hỏi Đúng/Sai.
- **Giới hạn dễ sai.** Khi tăng lên 4 biến ($16$ dòng) dễ tính nhầm một ô và mất nhiều thời gian trong phòng thi.

### Cách 2: Suy luận theo bản chất số học (Đếm số lượng bit 1 ở đầu vào)
- **Các bước thực hiện.** Thay vì nhớ công thức cổng logic cồng kềnh, hãy nhớ ý nghĩa cộng 3 bit $A + B + C_{in}$:
  1. Bit tổng $S = 1$ khi và chỉ khi có số **lẻ** bit 1 trong $(A, B, C_{in})$ (tức tổng bằng 1 hoặc 3).
  2. Bit nhớ $C_{out} = 1$ khi và chỉ khi có **ít nhất 2** bit 1 trong $(A, B, C_{in})$ (hàm đa số Majority function, tổng bằng 2 hoặc 3).
  3. Kiểm tra ngay với tầng 0 của $11_2 + 01_2$: đầu vào $(1, 1, 0)$ có hai bit 1 nên $S_0 = 0, C_1 = 1$. Tầng 1 có đầu vào $(1, 0, 1)$ cũng có hai bit 1 nên $S_1 = 0, C_2 = 1$. Kết quả là $C_2 S_1 S_0 = 100_2$.
- **Khi nào dùng.** Khi làm trắc nghiệm nhanh, truy vết mạch cộng nhiều bit hoặc trả lời câu hỏi định tính về vai trò mạch cộng trong ALU.
- **Ưu điểm.** Rút gọn thời gian tính xuống vài giây, không bao giờ quên bảng chân trị Full-Adder.
- **Giới hạn dễ sai.** Chỉ áp dụng trực tiếp cho mạch cộng đối xứng; với mạch tổ hợp bất kỳ không đối xứng vẫn phải lần theo từng cổng hoặc đại số Boole.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy "Phần mềm nguồn mở chắc chắn là miễn phí tiền và không được bán".** Đây là hiểu lầm phổ biến nhất. "Nguồn mở" (Open Source) nghĩa là công khai mã nguồn và cấp quyền tự do xem, sửa, phân phối lại theo giấy phép. Doanh nghiệp hoàn toàn được phép bán dịch vụ hỗ trợ, đóng gói thương mại phần mềm nguồn mở (như Red Hat Enterprise Linux). Ngược lại, nhiều phần mềm miễn phí hoàn toàn (như Zalo, Chrome bản phân phối, Unikey bản đóng hoặc Adobe Reader) lại là **phần mềm nguồn đóng** (Freeware), không phải nguồn mở.
2. **Bẫy giấy phép GNU GPL (Copyleft).** Học sinh hay tưởng lấy mã nguồn mở theo giấy phép GPL về sửa lại thì được phép giữ kín mã nguồn sản phẩm phái sinh. Thực tế GNU GPL bắt buộc mọi sản phẩm phái sinh phân phối ra bên ngoài cũng phải mở mã nguồn theo cùng giấy phép GPL.
3. **Nhầm lẫn giữa RAM và ổ cứng SSD/HDD khi nói về "bộ nhớ đầy".** Khi máy tính báo "hết dung lượng lưu trữ để tải video", đó là đầy bộ nhớ ngoài (SSD/HDD). Khi máy tính mở 40 tab trình duyệt bị giật lag và tải lại trang cũ, đó là cạn bộ nhớ trong (RAM). Ngoài ra, học sinh hay nhầm ROM cũng mất dữ liệu khi tắt máy như RAM.
4. **Nhầm lẫn vai trò của ALU và CU trong CPU.** ALU (Arithmetic Logic Unit) thực hiện phép toán số học và logic trên bit. CU (Control Unit) giải mã lệnh và phát tín hiệu điều phối mọi thành phần khác hoạt động đúng nhịp xung đồng hồ.
5. **Nhầm ký hiệu cổng OR và cổng XOR trên sơ đồ mạch.** Cổng XOR có thêm một đường cong phụ song song ở phía đầu vào so với cổng OR, và đặc biệt khi cả hai đầu vào đều là 1 thì OR cho ra 1 còn XOR cho ra 0.
6. **Bẫy "Máy tính không có hệ điều hành vẫn cài và chạy được trình duyệt web bình thường".** Sai, vì trình duyệt web và mọi phần mềm ứng dụng đều phải gọi dịch vụ hệ thống (system calls) thông qua hệ điều hành để truy cập màn hình, mạng và bộ nhớ.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Sơ đồ 4 tầng phần cứng đến người dùng.** Luôn mở đầu phần Hệ điều hành bằng sơ đồ khối phân tầng thẳng đứng: Phần cứng -> Nhân HĐH và Trình điều khiển (Driver) -> Hệ thống quản lý tài nguyên -> Ứng dụng -> Người dùng, kèm ví dụ một cú nhấp chuột mở tệp đi xuyên qua từng tầng.
2. **Ma trận 2x2 phân loại phần mềm (Trục X: Đóng nguồn vs Mở nguồn; Trục Y: Trả phí vs Miễn phí).** Biểu đồ 4 góc phần tư giúp xóa tan hoàn toàn sự nhầm lẫn giữa Freeware và Open Source chỉ trong một cái nhìn.
3. **Bảng đối chiếu 4 cổng logic với 4 cột thống nhất.** Ký hiệu hình học chuẩn IEC/ANSI, Biểu thức Boole, Bảng chân trị 4 dòng và Ứng dụng trực quan (như khóa an toàn hai chìa cho AND, hai công tắc cầu thang cho XOR).
4. **Thẻ đọc thông số cấu hình máy tính thực tế.** Lấy một bảng cấu hình laptop phổ thông thực tế (CPU Core i5 10 nhân 4,4 GHz, RAM 16 GB DDR4, SSD 512 GB NVMe, màn hình Full HD 60 Hz) và gắn chú thích ngay trên từng thông số.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table (`ComarkMarkdownRenderer`).** Đáp ứng tốt bảng chân trị tĩnh, bảng so sánh RAM/ROM/SSD, bảng so sánh HĐH máy tính và di động, bảng giấy phép phần mềm.
- **Custom LaTeX (`StemMarkdownRenderer`).** Hiển thị biểu thức đại số Boole ($S = A \oplus B$, $C = A \land B$, $\overline{A \lor B} = \overline{A} \land \overline{B}$).
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Rất hiệu quả để tạo bài kéo thả phân loại 12 phần mềm quen thuộc vào 4 nhóm (Nguồn mở, Thương mại đóng nguồn, Miễn phí đóng nguồn, Phần mềm trực tuyến SaaS) hoặc phân loại chức năng HĐH.

### Các khối cần xây mới hoặc nâng cấp
- **`logic-gate-sim` [Ưu tiên P1, Xây mới].** Khối mô phỏng mạch cổng logic tương tác với ký hiệu cổng chuẩn (AND, OR, NOT, XOR), cho phép bấm công tắc đầu vào `A`, `B`, `C_in` bật/tắt `0`/`1`, đường dây dẫn tự đổi màu theo mức điện áp (cao/thấp) và tự động tô sáng hàng tương ứng trong bảng chân trị bên cạnh.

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

- **`hardware-spec-annotator` (hoặc `::annotated-card`) [Ưu tiên P2, Xây mới].** Thẻ cấu hình phần cứng hoặc sơ đồ kiến trúc Von Neumann có các điểm nhấn bấm mở chú giải (CPU, ALU, CU, Thanh ghi, Bus dữ liệu, RAM, ROM, Thiết bị vào/ra) hỗ trợ hoạt họa luồng tìm nạp lệnh cơ bản.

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

- **`::quadrant-matrix` [Ưu tiên P2, Xây mới].** Ma trận 2x2 trực quan cho trục Đóng nguồn/Mở nguồn và Miễn phí/Trả phí, tái sử dụng được cho nhiều chủ đề lý thuyết khác.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Mức NB (45%).** Nhận diện chức năng hệ điều hành, tên hệ điều hành máy tính/di động, nhận diện phần mềm nguồn mở phổ biến, nêu chức năng ALU/CU/RAM/ROM.
- **Mức TH (35%).** Phân biệt phần mềm nguồn mở với phần mềm miễn phí đóng nguồn, so sánh RAM với SSD, tính đầu ra mạch 2 đến 3 cổng logic cơ bản.
- **Mức VD (20%).** Phân tích tình huống tuân thủ giấy phép GNU GPL, chọn cấu hình nâng cấp máy tính hợp lý theo ngân sách, phân tích mạch cộng nhị phân nhiều bit.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học.** Đóng góp 2 đến 3 câu ở Phần I (tập trung vào hệ điều hành, phần mềm nguồn mở, thiết bị phần cứng cơ bản) và cung cấp khái niệm nền về phần mềm dịch vụ (SaaS) liên kết sang chủ đề Cloud và Dự án số lớp 12.
- **Kỳ thi ĐGNL (TSA, HSA).** Phần tư duy logic và khoa học thỉnh thoảng khai thác mạch cổng logic tổ hợp (tương đương bài toán đại số mệnh đề Toán 10).
- **Kỳ thi HSG Tin học.** Hiểu kiến trúc phân cấp bộ nhớ (Cache L1/L2, RAM) và phép toán bit (bitwise `&`, `|`, `^`, `~`, `<<`, `>>`) giúp học sinh tối ưu hằng số chạy nhanh hơn gấp nhiều lần khi giải bài C++ giới hạn chặt.

## 8. Những điểm có thể đang bỏ sót

1. **Sự mơ hồ giữa "phần mềm nguồn mở" và "giấy phép nguồn mở khác nhau".** Nhiều học sinh chỉ nghe nhắc đến GNU GPL mà không biết còn nhóm giấy phép thoáng (Permissive như MIT, Apache 2.0, BSD) cho phép tích hợp vào phần mềm đóng nguồn mà không bắt buộc mở toàn bộ mã nguồn dự án. Bổ sung một ghi chú ngắn về 2 họ giấy phép (Copyleft vs Permissive) giúp học sinh tránh tranh cãi khi làm bài thực tế.
2. **Chưa nối mạch cổng logic với phép toán Bitwise trong Python và C++.** Học sinh học cổng AND, OR, XOR ở chương 1 nhưng khi lên chương thuật toán lớp 11 lại thấy lạ lẫm với toán tử `&`, `|`, `^` trong Python/C++. Liên kết trực tiếp bảng chân trị cổng logic với phép toán bit sẽ củng cố cả hai chương.
3. **Thiếu cảnh báo an toàn về Driver và kết nối thiết bị ngoại vi.** Kết nối USB lạ hoặc cài Driver từ nguồn trôi nổi là nguyên nhân phổ biến gây nhiễm mã độc và lỗi màn hình xanh; cần liên kết ngược lại bài An toàn thông tin lớp 10.
4. **Sơ đồ cổng logic cần chuẩn hóa kích thước đường nét cho Dark Mode và trợ năng.** Các đường dây mức 1 và mức 0 trong `logic-gate-sim` không chỉ đổi màu (xanh/xám) mà phải gắn thêm nhãn số `1`/`0` hoặc độ dày nét khác nhau để người mù màu vẫn đọc rõ tín hiệu.
5. **Thuật ngữ tiếng Việt chưa thống nhất giữa các SGK.** Ví dụ "phần mềm nguồn mở" (KNTT) đôi khi gọi là "phần mềm mã nguồn mở", "bộ nhớ ngoài" vs "thiết bị lưu trữ". Bài học cần giữ thuật ngữ chuẩn GDPT 2018 và chú thích từ đồng nghĩa ở lần xuất hiện đầu tiên.
