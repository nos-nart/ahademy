---
topicId: inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
subject: informatics
grade: 12
chapterNumber: 2
title: Mạng máy tính, thiết bị mạng và giao thức truyền thông
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 2: Mạng máy tính và Internet, Thiết bị mạng, Giao thức mạng, Thực hành thiết bị và chia sẻ tài nguyên)
  - Chân trời sáng tạo (Chủ đề B: Mạng máy tính và Internet, Thiết bị kết nối, Giao thức TCP/IP, Chia sẻ tài nguyên trong mạng)
  - Cánh diều (Chủ đề B: Mạng máy tính và Internet, Cơ sở về mạng, Giao thức truyền thông, Thực hành kết nối và chia sẻ tài nguyên)
examWeight: "THPT Tin học: 16-22% (4-5 câu Phần I và thường chiếm 1 câu Phần II Đúng/Sai chung hoặc nhánh ICT về thiết bị mạng, IP/Subnet, TCP/IP và chia sẻ tài nguyên)"
estimatedStudyHours: 14
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
  - inf-10-02-mang-may-tinh-va-an-toan-thong-tin
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
unlocks:
  - inf-12-03-tao-trang-web-html-va-css
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Mạng máy tính, thiết bị mạng và giao thức truyền thông

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Nếu lớp 10 chỉ dừng ở việc phân biệt LAN với Internet ở mức vĩ mô, thì chương Mạng máy tính lớp 12 mở nắp hộp kỹ thuật để giải thích **một gói tin thực sự đi từ máy tính của bạn tới máy chủ ở nửa kia Trái Đất bằng cách nào**. Toàn bộ kiến thức đứng trên hai trụ cột vững chắc. Trụ cột thứ nhất là **Thiết bị mạng** (Hub, Switch, Access Point, Router, Modem, cáp xoắn đôi, cáp quang), mỗi thiết bị giải quyết đúng một bài toán truyền dẫn ở phạm vi vật lý, nội mạng hay liên mạng. Trụ cột thứ hai là **Giao thức truyền thông (Protocol)**, đặc biệt là bộ giao thức **TCP/IP**: địa chỉ vật lý MAC định danh trong nội bộ LAN, địa chỉ logic IP (IPv4 32-bit, IPv6 128-bit) cùng mặt nạ mạng (Subnet Mask) định danh và định tuyến giữa các mạng, còn TCP đảm bảo dữ liệu cắt thành gói gửi đi đến nơi đầy đủ đúng thứ tự.

### Giải thích trực quan (ELI5)
Hãy coi việc gửi một cuốn sách dày 100 trang qua bưu điện quốc tế giống như truyền dữ liệu trên bộ giao thức TCP/IP. Bạn xé cuốn sách thành từng phong bì nhỏ đánh số từ 1 đến 100 (chia gói tin của TCP); nếu phong bì số 42 bị thất lạc giữa đường, người nhận sẽ nhắn gửi lại đúng phong bì 42 rồi ghép lại nguyên vẹn theo đúng thứ tự. Trên mỗi phong bì có địa chỉ đường phố và thành phố (địa chỉ IP) để các bưu cục trung chuyển (Router) quyết định rẽ hướng nào ra đường lớn. Khi phong bì tới đúng tòa nhà chung cư đích, bảo vệ tòa nhà (Switch) tra đúng số căn hộ cố định khắc trên cửa từng nhà (địa chỉ MAC) để trao tận tay đúng người nhận thay vì đọc oang oang lên loa phát thanh toàn tòa nhà (như thiết bị Hub đời cũ).

### Điểm chạm thực tế
Khi điện thoại bắt được sóng Wi-Fi nhưng báo "Đã kết nối, không có Internet", nguyên nhân có thể nằm ở đường cáp quang từ Modem ra nhà mạng ISP, lỗi cấp phát IP của DHCP hoặc lỗi phân giải tên miền DNS. Khi hai máy tính trong phòng thực hành cắm chung một Switch nhưng không chia sẻ được thư mục hoặc máy in, nguyên nhân nằm ở việc đặt khác lớp mạng (Subnet Mask), bật tường lửa chặn cổng hoặc chưa cấp quyền chia sẻ (Read/Change). Hiểu bản chất thiết bị và giao thức giúp học sinh tự chẩn đoán và khắc phục sự cố mạng thật tại nhà và trường học.

### Phân hóa định hướng CS và ICT
- **Phần cốt lõi chung (bắt buộc thi THPT Phần I và Phần II chung).** Cả hai nhánh đều phải phân biệt chính xác chức năng của Hub, Switch, Access Point (WAP), Router, Modem; hiểu cấu trúc và vai trò của bộ giao thức TCP/IP (IP, TCP, UDP, HTTP/HTTPS, DNS, SMTP), địa chỉ IPv4/IPv6, địa chỉ MAC và quy trình chia sẻ tệp/máy in trong mạng LAN.
- **Nhánh CS.** Đi sâu hơn vào tính toán nhị phân địa chỉ IPv4 với Mặt nạ mạng (Subnet Mask), phép AND theo bit để kiểm tra hai máy có cùng mạng LAN không, cơ chế bắt tay 3 bước của TCP, so sánh độ tin cậy TCP và tốc độ UDP, và đóng gói dữ liệu qua 4 tầng TCP/IP.
- **Nhánh ICT.** Tập trung mạnh vào quy hoạch kết nối thiết bị mạng thực tế cho gia đình/văn phòng nhỏ (chọn cáp UTP hay cáp quang, đặt vị trí Access Point, nối dây LAN qua cổng LAN vs cổng WAN của Router Wi-Fi), thiết lập địa chỉ IP tĩnh/DHCP và cấu hình phân quyền chia sẻ thư mục, máy in mạng an toàn.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Trình bày rất hệ thống từ thiết bị mạng cơ bản (Switch, WAP, Router, Modem, Hub, cáp UTP/quang), sang nguyên lý giao thức IP (IPv4 32-bit, IPv6 128-bit), TCP (chia gói, đánh số thứ tự, kiểm soát lỗi) và một bài thực hành trọn vẹn về kết nối thiết bị mạng, chia sẻ thư mục và máy in trên Windows.
- **Chân trời sáng tạo (CTST).** Đưa rõ sơ đồ mô hình 4 tầng TCP/IP, so sánh các giao thức tầng ứng dụng (HTTP, HTTPS, DNS, FTP, SMTP/POP3/IMAP), kèm thực hành kiểm tra cấu hình mạng bằng lệnh dòng lệnh (`ipconfig`, `ping`).
- **Cánh diều (CD).** Chú trọng tình huống lắp đặt mạng gia đình và mạng phòng học thực tế (kết hợp Modem quang nhà mạng với bộ phát Wi-Fi / Switch mở rộng cổng LAN), giải thích trực quan vai trò địa chỉ MAC so với địa chỉ IP và quy trình chia sẻ tài nguyên có phân quyền.

### Mục tiêu học sinh cần đạt
- Phân biệt chính xác chức năng, ưu nhược điểm và phạm vi hoạt động của 5 thiết bị mạng trụ cột: Hub, Switch, Access Point (WAP), Router và Modem.
- Giải thích cơ chế hoạt động của giao thức IP (định danh, định tuyến), giao thức TCP (chia gói, đánh số, xác nhận, truyền lại khi mất gói) và các giao thức ứng dụng phổ biến (HTTP/HTTPS, DNS, DHCP, SMTP).
- Xác định hợp lệ của địa chỉ IPv4/IPv6, thực hiện phép AND nhị phân với Subnet Mask để biết hai máy có thuộc cùng một mạng con (cùng LAN) hay cần đi qua Default Gateway (Router).
- Thiết lập và chẩn đoán đúng quy trình kết nối mạng có dây/không dây, chia sẻ tệp/thư mục và chia sẻ máy in trong mạng cục bộ kèm phân quyền đọc/ghi.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Thiết bị mạng và phương tiện truyền dẫn
- **Dạng 1.1: Nhận diện chức năng của Hub, Switch, Access Point, Router, Modem (NB).** Dấu hiệu nhận biết là câu hỏi mô tả tình huống thực tế như "chuyển đổi tín hiệu số sang tín hiệu tương tự/quang để truyền qua hạ tầng viễn thông của ISP" (Modem), "kết nối các thiết bị không dây vào mạng LAN" (Access Point), "định tuyến gói tin giữa các mạng khác nhau" (Router).
- **Dạng 1.2: So sánh kỹ thuật Hub vs Switch và Router gia đình tích hợp (TH).** Dấu hiệu nhận biết là câu hỏi vì sao Switch giảm xung đột tín hiệu và bảo mật hơn Hub (Switch lưu bảng địa chỉ MAC theo từng cổng để chuyển khung dữ liệu trực tiếp tới cổng đích, còn Hub phát tán mù ra mọi cổng còn lại), hoặc nhận diện thiết bị "Wi-Fi Router" ở nhà thực chất tích hợp 3 chức năng (Router + Switch + Access Point).
- **Dạng 1.3: Thiết kế sơ đồ kết nối mạng LAN cho phòng máy hoặc nhà nhiều tầng (VD).** Dấu hiệu nhận biết là câu hỏi Phần II cho sơ đồ phòng học/văn phòng cần kết nối 24 máy bàn và 10 laptop, yêu cầu đánh giá cách chọn Switch, Access Point, cổng WAN/LAN trên Router và loại cáp (UTP tối đa 100 m vs cáp quang đường dài chống nhiễu điện từ).

### Dạng 2: Địa chỉ IP, địa chỉ MAC và Tính toán Subnet Mask
- **Dạng 2.1: Nhận diện cấu trúc hợp lệ của IPv4, IPv6 và MAC (NB/TH).** Dấu hiệu nhận biết là chọn địa chỉ IPv4 sai (có octet lớn hơn 255 như `192.168.256.1` hoặc thiếu/thừa nhóm số), phân biệt IPv4 (32 bit, 4 nhóm thập phân) với IPv6 (128 bit, 8 nhóm thập lục phân cách nhau bởi dấu `:`) và MAC (48 bit, 6 cặp hex gắn cứng trên card mạng NIC).
- **Dạng 2.2: Xác định hai máy cùng mạng LAN bằng Subnet Mask và phép AND bit (TH/VD).** Dấu hiệu nhận biết là đề cho máy A có IP `192.168.1.20/24` (hoặc Subnet Mask `255.255.255.0`), máy B có IP `192.168.2.20/24` và hỏi hai máy có giao tiếp trực tiếp qua Switch không hay bắt buộc phải định tuyến qua Router.
- **Dạng 2.3: Chia mạng con (Subnetting cơ bản với `/24`, `/25`, `/26`), tính số lượng host tối đa $2^h - 2$, địa chỉ mạng và địa chỉ quảng bá (Broadcast) (VD/VDC).** Dấu hiệu nhận biết là bài toán cấp phát địa chỉ cho phòng có 50 máy tính cần tối thiểu bao nhiêu bit phần Host ($2^6 - 2 = 62 \ge 50$).

### Dạng 3: Bộ giao thức TCP/IP và các giao thức ứng dụng
- **Dạng 3.1: Phân biệt vai trò của IP, TCP, UDP, DNS, HTTP/HTTPS, DHCP, SMTP (NB/TH).** Dấu hiệu nhận biết là ghép tên giao thức với nhiệm vụ (DNS dịch tên miền sang IP, DHCP cấp phát IP động tự động, HTTPS bổ sung mã hóa TLS/SSL cho HTTP, TCP đảm bảo truyền tin cậy còn UDP ưu tiên tốc độ thời gian thực như gọi video/game).
- **Dạng 3.2: Truy vết đường đi của gói tin và quá trình đóng gói dữ liệu (VD).** Dấu hiệu nhận biết là câu hỏi theo dõi một yêu cầu mở trang web từ trình duyệt: hỏi DNS lấy IP máy chủ -> TCP thiết lập kết nối và cắt gói -> IP gắn địa chỉ nguồn/đích -> Router chọn chặng tiếp theo (hop-by-hop) mà không cần biết trước toàn bộ đường đi cố định.

### Dạng 4: Thực hành kết nối, chia sẻ tài nguyên và chẩn đoán lỗi mạng LAN
- **Dạng 4.1: Phân quyền chia sẻ thư mục và máy in trong LAN (TH/VD).** Dấu hiệu nhận biết là tình huống chia sẻ thư mục bài tập chỉ cho phép học sinh đọc và tải về nhưng không được xóa (`Read` thay vì `Full Control` / `Change`), hoặc chia sẻ máy in nối cổng USB với máy giáo viên (máy giáo viên tắt thì các máy khác không in được, khác với máy in mạng có card mạng độc lập).
- **Dạng 4.2: Chẩn đoán sự cố mạng qua thông số `ipconfig` và kết quả `ping` (VD).** Dấu hiệu nhận biết là máy A có IP `169.254.x.x` (APIPA do không nhận được IP từ DHCP server), hoặc `ping 8.8.8.8` thành công nhưng `ping google.com` thất bại (lỗi máy chủ DNS).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán khó điển hình về IPv4 và Mặt nạ mạng (thường dùng phân hóa VD/VDC cho Phần II nhánh CS/ICT hoặc ĐGNL): **Trong một phòng thực hành, máy A được cấu hình IP `192.168.10.120` và máy B được cấu hình IP `192.168.10.135`, cả hai đều dùng Subnet Mask `255.255.255.192` (`/26`). Hai máy này cắm chung vào một Switch Layer 2 duy nhất (không có Router). Hãy xác định hai máy có `ping` thấy nhau trực tiếp được không, và mỗi mạng con `/26` chứa được tối đa bao nhiêu máy trạm (host)?**

### Cách 1: Phương pháp chuẩn nhị phân (Phép AND theo bit ở octet khác 255)
- **Các bước thực hiện.**
  1. Ba octet đầu của Subnet Mask là `255.255.255`, nên 3 octet đầu của địa chỉ mạng giữ nguyên là `192.168.10`. Ta chỉ cần xử lý octet thứ tư!
  2. Đổi octet thứ tư sang 8 bit nhị phân:
     - Mask `192` = `11000000` (2 bit mạng, 6 bit host).
     - Máy A `120` = `01111000`. Lấy `120 AND 192` = `01000000` = `64`. Địa chỉ mạng của A là `192.168.10.64/26`.
     - Máy B `135` = `10000111`. Lấy `135 AND 192` = `10000000` = `128`. Địa chỉ mạng của B là `192.168.10.128/26`.
  3. Vì `192.168.10.64` khác `192.168.10.128`, hai máy thuộc **hai mạng con khác nhau**. Cắm chung một Switch Layer 2 không có Router định tuyến thì hai máy **không `ping` trực tiếp thấy nhau được**.
  4. Số bit phần Host là $h = 32 - 26 = 6$. Tổng số địa chỉ là $2^6 = 64$. Trừ đi 2 địa chỉ đặc biệt (địa chỉ mạng `.64` và địa chỉ quảng bá `.127`), mỗi mạng con chứa tối đa $2^6 - 2 = 62$ máy trạm.
- **Khi nào dùng.** Khi trình bày giải thích bản chất hoặc khi gặp mặt nạ lẻ bất kỳ (`/27`, `/28`, `/29`, `/22`).
- **Ưu điểm.** Hiểu trọn vẹn cơ chế phần cứng mà nhân hệ điều hành và Router thực sự thực thi bằng phép toán Bitwise AND.
- **Giới hạn dễ sai.** Đổi nhị phân nhầm một bit ở octet thứ 4 nếu tính vội.

### Cách 2: Phương pháp bước nhảy khối (Block Size Trick) tính nhẩm trong 10 giây
- **Các bước thực hiện.**
  1. Tính bước nhảy khối ở octet thú vị: $\text{Block Size} = 256 - 192 = 64$.
  2. Các mạng con sẽ bắt đầu tại các bội số của 64: `.0` (từ `0` đến `63`), `.64` (từ `64` đến `127`), `.128` (từ `128` đến `191`), `.192` (từ `192` đến `255`).
  3. Nhìn ngay thấy `120` rơi vào khối `[64, 127]`, còn `135` rơi vào khối `[128, 191]` -> Khác mạng con ngay lập tức!
  4. Số host khả dụng mỗi khối luôn là $\text{Block Size} - 2 = 64 - 2 = 62$.
- **Khi nào dùng.** Khi làm trắc nghiệm tốc độ cao hoặc kiểm tra chéo nhanh trong phòng thi THPT.
- **Ưu điểm.** Không cần đổi sang nhị phân, tốc độ cực nhanh, gần như không thể sai số học.
- **Giới hạn dễ sai.** Quên trừ 2 (địa chỉ mạng đầu khối và địa chỉ broadcast cuối khối) khi đề hỏi số lượng máy trạm tối đa có thể gán IP.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy nhầm chức năng của Modem, Router, Switch và Access Point.** Học sinh ở nhà thường chỉ thấy một cục màu trắng duy nhất của nhà mạng cấp rồi gọi chung là "cục Wi-Fi" hoặc "cục Modem". Trong đề thi THPT, mỗi thiết bị có ranh giới rất rạch ròi: **Modem** chỉ chuyển đổi tín hiệu giữa mạng nhà cung cấp ISP và mạng cục bộ; **Router** định tuyến gói tin giữa các mạng khác nhau (nối LAN ra Internet); **Switch** kết nối có dây các thiết bị trong cùng một mạng LAN dựa trên bảng MAC; **Access Point (WAP)** mở rộng kết nối không dây (Wi-Fi) vào mạng LAN có sẵn.
2. **Bẫy nghĩ rằng TCP đảm bảo các gói tin luôn đi theo cùng một tuyến đường vật lý duy nhất.** Mệnh đề này **Sai**. Trên Internet chuyển mạch gói (packet switching), các gói tin của cùng một tệp có thể đi theo những tuyến đường khác nhau qua các Router tùy tình trạng nghẽn mạng; TCP ở máy nhận sẽ dựa vào số thứ tự (sequence number) để sắp xếp lại cho đúng.
3. **Bẫy quên trừ 2 khi tính số lượng máy trạm từ $h$ bit Host, hoặc gán nhầm địa chỉ mạng / địa chỉ Broadcast cho máy tính.** Với mạng `192.168.1.0/24`, có $2^8 = 256$ địa chỉ, nhưng `192.168.1.0` là địa chỉ mạng và `192.168.1.255` là địa chỉ quảng bá, nên chỉ gán được cho tối đa `254` máy (từ `.1` đến `.254`).
4. **Bẫy nhầm địa chỉ IP với địa chỉ MAC.** Địa chỉ MAC (48 bit) gắn vật lý trên card mạng, không đổi khi mang laptop sang mạng khác và chỉ dùng truyền khung tin trong phạm vi cùng mạng LAN. Địa chỉ IP (32 bit với IPv4) là địa chỉ logic có thể thay đổi linh hoạt khi chuyển sang mạng Wi-Fi khác (qua DHCP) và dùng để định tuyến xuyên mạng toàn cầu.
5. **Bẫy nhầm quyền chia sẻ tệp và cơ chế chia sẻ máy in qua máy trung gian.** Trong Windows, nếu máy in kết nối trực tiếp vào PC1 qua dây USB rồi PC1 bật chế độ chia sẻ cho PC2 in nhờ qua mạng LAN, thì khi PC1 tắt nguồn hoặc ngắt mạng, PC2 **không thể in được**. Ngược lại, máy in mạng có cổng RJ45/Wi-Fi cắm trực tiếp vào Switch/Router hoạt động độc lập không phụ thuộc PC1.
6. **Bẫy chẩn đoán lỗi "Mất mạng" khi chỉ nhìn dấu chấm than trình duyệt.** Không vào được `google.com` chưa chắc đã mất kết nối vật lý; nếu `ping` tới địa chỉ IP công cộng (`8.8.8.8`) vẫn phản hồi bình thường thì đường truyền Internet và định tuyến IP vẫn thông, lỗi nằm ở cấu hình máy chủ phân giải tên miền **DNS**.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Bảng phân vai 5 thiết bị mạng theo cùng 4 cột.** Tên thiết bị, Tầng hoạt động / Địa chỉ sử dụng (Vật lý / MAC / IP), Nhiệm vụ duy nhất, và Tình huống cần mua thiết bị này (kèm hình biểu tượng chuẩn mạng).
2. **Sơ đồ kiến trúc mạng gia đình bóc tách cục "Router Wi-Fi đa năng".** Vẽ 1 hình hộp lớn ghi "Thiết bị nhà mạng cấp" và bóc tách 3 khối bên trong (Modem quang + Router định tuyến + Switch 4 cổng + Access Point Wi-Fi) để hóa giải triệt để nhầm lẫn từ trải nghiệm đời thực của học sinh.
3. **Khung đối chiếu dọc phép AND bit Subnet Mask.** Đặt 3 hàng thẳng cột: IPv4 nhị phân, Subnet Mask nhị phân, Kết quả AND (Network ID), tách rõ vùng bit Mạng (tô màu xanh) và vùng bit Host (tô màu cam).
4. **Hành trình 1 cú nhấp chuột mở trang web (Timeline 5 bước).** Trình bày tuần tự DNS -> TCP 3-way handshake -> HTTP Request -> Router định tuyến từng chặng -> TCP tái lắp ráp phản hồi HTML, nối thẳng sang Chương 3 Tạo trang web.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table và Alert Callouts (`ComarkMarkdownRenderer`).** Tốt cho bảng so sánh 5 thiết bị mạng, bảng so sánh IPv4/IPv6/MAC, bảng TCP vs UDP và bảng giao thức tầng ứng dụng.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Rất hiệu quả cho bài kéo thả phân loại giao thức (HTTP, HTTPS, DNS, TCP, UDP, IP, Ethernet) vào 4 tầng của mô hình TCP/IP, hoặc phân loại địa chỉ IPv4 hợp lệ vs không hợp lệ.
- **`cs-graph` (`stem-blocks.ts`).** Hiện chỉ vẽ được nút tròn đồng nhất và cạnh tĩnh, **chưa phân biệt được thiết bị mạng (Router/Switch/AP/Modem/PC), chưa gán được IP/MAC lên từng cổng kết nối, và chưa mô phỏng được đường đi gói tin**.

### Các khối cần xây mới hoặc nâng cấp
- **`network-topology` (kèm mô phỏng truyền gói tin & kiểm tra ping) [Ưu tiên P1, Xây mới].** Cho phép vẽ sơ đồ mạng LAN/WAN với biểu tượng thiết bị chuẩn, hiện nhãn IP/Subnet/MAC trên từng nút, và chạy hoạt họa so sánh Hub (phát tán gói tin ra tất cả các cổng, gây đụng độ) với Switch (chỉ gửi tới đúng cổng có MAC đích) và Router (định tuyến giữa hai mạng con khác nhau).

```network-topology
{
  "title": "So sánh Switch nội mạng và Router liên mạng",
  "mode": "packet-sim",
  "nodes": [
    { "id": "pc1", "type": "pc", "label": "PC1", "ip": "192.168.1.10/24", "mac": "AA:01" },
    { "id": "pc2", "type": "pc", "label": "PC2", "ip": "192.168.1.20/24", "mac": "AA:02" },
    { "id": "sw1", "type": "switch", "label": "Switch LAN 1" },
    { "id": "r1", "type": "router", "label": "Router (GW .1.1 / .2.1)" },
    { "id": "pc3", "type": "pc", "label": "PC3", "ip": "192.168.2.15/24", "mac": "BB:03" }
  ],
  "links": [
    { "from": "pc1", "to": "sw1" },
    { "from": "pc2", "to": "sw1" },
    { "from": "sw1", "to": "r1" },
    { "from": "r1", "to": "pc3" }
  ],
  "simulation": {
    "source": "pc1",
    "destination": "pc3",
    "steps": [
      "PC1 AND Subnet Mask thấy 192.168.2.15 khác mạng 192.168.1.0/24 nên gửi khung tới Default Gateway (Router).",
      "Switch đọc MAC đích của Router và chuyển thẳng sang cổng nối r1, không gửi nhầm sang PC2.",
      "Router tra bảng định tuyến, đóng gói khung mới và chuyển gói IP sang mạng 192.168.2.0/24 tới PC3."
    ]
  }
}
```

- **`subnet-bit-lab` (hoặc chế độ `ipv4-subnet` của `bit-visualizer`) [Ưu tiên P0, Xây mới].** Nhập 2 địa chỉ IPv4 và độ dài tiền tố `/24` đến `/30`, tự động hiển thị 32 bit nhị phân phân màu phần Network/Host, tính phép AND bit, Network ID, Broadcast ID, số host tối đa và kết luận ngay "Cùng mạng LAN" hay "Khác mạng con (cần Router)".

```bit-visualizer
{
  "mode": "ipv4-subnet",
  "ipA": "192.168.10.120",
  "ipB": "192.168.10.135",
  "prefixLength": 26,
  "showBinaryAnd": true,
  "showHostRange": true
}
```

- **`packet-inspector` [Ưu tiên P2, Xây mới].** Hoạt họa mô tả quá trình đóng gói (Encapsulation) từ Dữ liệu HTTP -> Đoạn TCP (Cổng nguồn/đích, Seq) -> Gói IP (IP nguồn/đích) -> Khung Ethernet (MAC nguồn/đích) khi đi qua từng tầng TCP/IP.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Mức NB (35%).** Nhận diện tên và chức năng của Hub, Switch, Access Point, Router, Modem; nhận diện cấu trúc IPv4/IPv6/MAC; ghép tên giao thức (HTTP, HTTPS, DNS, TCP, IP, DHCP).
- **Mức TH (35%).** Phân biệt Switch và Hub, TCP và UDP, cáp xoắn đôi và cáp quang; xác định địa chỉ IP hợp lệ; giải thích vai trò phân quyền khi chia sẻ thư mục/máy in.
- **Mức VD (20%).** Đọc kịch bản lắp đặt mạng phòng học/văn phòng (Phần II Đúng/Sai) đánh giá thiết bị cần mua, cách nối dây và cấu hình chia sẻ tài nguyên; kiểm tra hai máy có cùng lớp mạng `/24` hoặc `/26`.
- **Mức VDC (10%).** Chẩn đoán chuỗi lỗi kết hợp (`ipconfig` + `ping` IP vs tên miền + kiểm tra Subnet Mask + tường lửa) và quy hoạch chia mạng con tối ưu cho nhiều phòng ban.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học.** Đây là một trong ba trụ cột nặng ký nhất của đề thi lớp 12 (cùng CSDL và HTML/CSS): xuất hiện **4 đến 5 câu ở Phần I** (1,0 đến 1,25 điểm) và thường xuất hiện trong **Phần II Đúng/Sai** (nhất là các tình huống lắp đặt mạng gia đình/trường học, thiết bị kết nối, giao thức TCP/IP và chia sẻ tài nguyên).
- **Kỳ thi ĐGNL và Định hướng nghề Quản trị mạng.** Nền tảng cho chứng chỉ mạng cơ bản (CCNA nhập môn) và nhóm nghề Quản trị hệ thống ở Chủ đề G.

## 8. Những điểm có thể đang bỏ sót

1. **Khác biệt thực tế giữa "cục Wi-Fi gia đình" và "Access Point thuần" không được giải thích thấu đáo.** Học sinh mua thêm một bộ phát Wi-Fi phụ đặt ở tầng 2 rồi cắm dây từ Router tầng 1 vào cổng **WAN** thay vì cổng **LAN** (và quên tắt DHCP) sẽ tạo ra hai mạng con tách biệt (Double NAT), khiến máy tính tầng 2 không thấy máy in chia sẻ ở tầng 1! Đưa tình huống đời thực này vào bài học giúp học sinh hiểu sâu bản chất Router vs Access Point hơn mọi định nghĩa sách vở.
2. **Học sinh không có quyền quản trị (Admin) trên máy phòng thực hành để tự chạy bài tập chia sẻ mạng.** Trên trường, tài khoản học sinh thường bị khóa quyền chỉnh IP tĩnh hoặc chia sẻ thư mục Windows. Một khối mô phỏng cấu hình hộp thoại IP/Subnet (`subnet-bit-lab`) và hộp thoại phân quyền chia sẻ (`Read` / `Change` / `Full Control`) trên Ahademy giúp học sinh thực hành không giới hạn trên mọi thiết bị kể cả điện thoại.
3. **Bỏ sót liên kết giữa địa chỉ IPv4/DNS với bài học bảo mật Phishing lớp 10 và Web lớp 12.** Cần chỉ rõ DNS chính là "danh bạ điện thoại" biến tên miền `ahademy.vn` thành địa chỉ IP máy chủ để trình duyệt tải mã HTML/CSS ở Chương 3; và nếu DNS bị giả mạo (DNS Spoofing), gõ đúng tên miền vẫn có thể bị dẫn tới máy chủ kẻ tấn công.
4. **Hiển thị chuỗi 32 bit IPv4 trên màn hình 375px.** 32 chữ số nhị phân cộng 3 dấu chấm (35 ký tự) không thể xếp thẳng 1 hàng trên điện thoại mà không bị cắt nhỏ li ti. `subnet-bit-lab` cần hiển thị chế độ 4 thẻ Octet xếp 2x2 trên màn hình nhỏ (hoặc mở rộng riêng Octet đang chia mạng con) để dễ đọc.
5. **Thiếu chuẩn thuật ngữ về cổng mạng vật lý và cổng logic (Port).** Học sinh hay nhầm "cổng mạng (Port)" cắm dây cáp RJ45 trên Switch với "cổng giao vận (TCP Port 80/443)" trong giao thức HTTP/HTTPS. Cần tách rõ một hộp ghi chú phân biệt "Cổng vật lý (Interface)" và "Cổng logic dịch vụ (Service Port)".
