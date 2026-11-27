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

## 1. Bắt đầu nhẹ nhàng: Theo dấu một gói tin đi xuyên nửa vòng Trái Đất

Ở nhà, chắc hẳn em từng nhìn thấy cục màu trắng có hai cái râu của nhà mạng lắp trên tường và quen gọi chung nó là "cục Wi-Fi" hoặc "cục Modem". Vì thế khi vào lớp 12 thấy sách giáo khoa tách ra tận năm cái tên gồm **Modem, Router, Switch, Access Point và Hub**, cộng thêm hàng loạt chữ viết tắt như **MAC, IPv4, Subnet Mask, TCP, DNS**, cảm giác hơi rối là chuyện rất tự nhiên. Nhưng tin vui là mọi thiết bị và giao thức mạng đều sinh ra từ những vai trò cực kỳ rõ ràng, không hề chồng chéo lên nhau.

Hãy hình dung việc em gửi một cuốn sách dày 100 trang từ Hà Nội sang cho một người bạn ở thành phố khác qua bưu điện:

- **TCP là khâu đóng gói và kiểm đếm cẩn thận:** Thay vì gửi nguyên cuốn sách nặng trịch dễ rơi mất cả cuốn, em tách sách thành 100 phong bì đánh số thứ tự từ `1` đến `100`. Nếu phong bì số `42` bị thất lạc giữa đường, người nhận nhắn em gửi lại đúng phong bì `42` rồi ghép đủ 100 tờ theo đúng thứ tự ban đầu.
- **Địa chỉ IP và Router là địa chỉ đường phố và các bưu cục trung chuyển:** Trên mỗi phong bì ghi rõ số nhà, tên đường, tên thành phố (địa chỉ IP). Khi phong bì rời bưu cục quận này sang tỉnh khác, từng bưu cục trên đường đi (**Router**) chỉ cần nhìn tên thành phố đích để quyết định rẽ hướng nào ra đường lớn.
- **Switch và địa chỉ MAC là bác bảo vệ tòa nhà chung cư:** Khi bưu kiện đã tới đúng tòa nhà đích (mạng LAN), bác bảo vệ (**Switch**) không cần nhìn bản đồ cả nước nữa, mà tra đúng số căn hộ khắc cố định trên cửa từng phòng (**địa chỉ MAC**) để trao tận tay đúng người nhận, chứ không đọc oang oang lên loa phát thanh toàn tòa nhà như thiết bị **Hub** đời cũ.
- **Modem là người phiên dịch ra đường dây viễn thông:** Còn cái hộp nhà mạng lắp trong nhà em thực ra là thiết bị "4 trong 1": bên trong nó vừa có **Modem** dịch tín hiệu ánh sáng cáp quang, vừa có **Router** dẫn đường ra Internet, vừa có **Switch** chia mấy cổng cắm dây sau lưng, lại thêm **Access Point** phát sóng Wi-Fi không dây!

Chỉ cần nắm chắc câu chuyện này rồi đi qua 4 dạng bài bên dưới, em sẽ không bao giờ bị lẫn chức năng các thiết bị, tính được ngay hai máy có cùng mạng LAN không và tự chẩn đoán được lỗi "Có Wi-Fi nhưng không vào được web".

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều bám chung cốt lõi cho đề THPT (chiếm 4 đến 5 câu Phần I và thường góp mặt trong Phần II Đúng/Sai):

- **Kết nối tri thức với cuộc sống (KNTT):** Trình bày hệ thống từ thiết bị mạng cơ bản (Hub, Switch, WAP, Router, Modem, cáp xoắn đôi UTP/cáp quang), nguyên lý giao thức IP (IPv4 32-bit, IPv6 128-bit) và TCP, đến bài thực hành kết nối thiết bị, chia sẻ thư mục và máy in trên Windows.
- **Chân trời sáng tạo (CTST):** Giới thiệu rõ mô hình 4 tầng TCP/IP, so sánh các giao thức tầng ứng dụng (HTTP, HTTPS, DNS, FTP, SMTP/POP3/IMAP) kèm thực hành kiểm tra mạng bằng lệnh `ipconfig` và `ping`.
- **Cánh diều (CD):** Chú trọng tình huống lắp đặt mạng gia đình và phòng học thực tế (kết hợp Modem quang với bộ phát Wi-Fi / Switch mở rộng cổng), làm rõ sự khác biệt giữa địa chỉ MAC và địa chỉ IP cùng phân quyền chia sẻ tài nguyên.
- **Lưu ý CS và ICT:** Nhánh CS đi sâu thêm vào phép toán nhị phân AND với Subnet Mask và cơ chế TCP; nhánh ICT tập trung quy hoạch sơ đồ nối dây (cổng LAN vs cổng WAN), cấu hình IP/DHCP và phân quyền chia sẻ tài nguyên.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng dưới đây, em hãy bắt đầu từ lý do kỹ thuật vì sao thiết bị hay giao thức đó tồn tại, rồi thử tự nhẩm đáp án trước khi mở phần hướng dẫn chi tiết ở 3 ví dụ.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Thiết bị mạng và sơ đồ kết nối LAN/WAN" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao không thể dùng một loại thiết bị duy nhất cho mọi chỗ trong mạng? Vì mỗi đoạn đường truyền đặt ra một bài toán vật lý và logic khác nhau:

- **Hub và Switch (trong nội bộ LAN có dây):** Hub nhận tín hiệu từ một cổng rồi phát tán mù ra tất cả các cổng còn lại, nên dễ gây đụng độ dữ liệu và ai cắm chung cũng nghe lén được. Switch thông minh hơn: nó ghi nhớ bảng địa chỉ MAC gắn với từng cổng để chuyển khung dữ liệu đến đúng cổng đích, giúp mạng nhanh và an toàn hơn hẳn.
- **Access Point (WAP - Điểm truy cập không dây):** Đóng vai trò "cầu nối Wi-Fi" biến tín hiệu sóng vô tuyến thành tín hiệu dây cắm vào mạng LAN sẵn có.
- **Router (Bộ định tuyến):** Đứng ở ranh giới giữa hai mạng khác nhau (ví dụ giữa mạng LAN nhà trường và mạng Internet), đọc địa chỉ IP đích để tìm đường chuyển gói tin đi đúng hướng.
- **Modem (Bộ điều chế/giải điều chế):** Chuyển đổi qua lại giữa tín hiệu số của mạng máy tính và tín hiệu truyền dẫn (ánh sáng cáp quang hoặc sóng điện từ) của nhà cung cấp dịch vụ Internet (ISP).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ghép đúng chức năng cốt lõi với tên thiết bị mạng tương ứng trong bốn mô tả sau:
1. Chuyển đổi tín hiệu số từ mạng cục bộ sang tín hiệu quang/tương tự truyền trên hạ tầng viễn thông của nhà mạng ISP và ngược lại.
2. Mở rộng kết nối không dây (Wi-Fi) cho điện thoại và laptop truy cập vào mạng LAN có sẵn.
3. Kết nối có dây nhiều máy tính trong cùng mạng LAN và chuyển khung dữ liệu chính xác tới cổng đích dựa trên bảng địa chỉ MAC.
4. Định tuyến các gói tin đi qua ranh giới giữa các mạng khác nhau trên Internet dựa trên địa chỉ IP.

**Cùng nghĩ trước khi làm.** Thiết bị nào làm việc ở ranh giới nhà mạng, thiết bị nào phát sóng không dây, thiết bị nào đọc MAC trong nội mạng, và thiết bị nào đọc IP giữa các mạng?

:::step-walkthrough
::step{number="1" title="Ghép thiết bị cửa ngõ ISP và thiết bị phát không dây"}
- (1) Chuyển đổi tín hiệu qua hạ tầng viễn thông -> **Modem**.
- (2) Kết nối không dây vào mạng LAN -> **Access Point (WAP)**.
::
::step{number="2" title="Ghép thiết bị chuyển mạch nội mạng và định tuyến liên mạng"}
- (3) Dựa vào bảng MAC chuyển đúng cổng trong LAN -> **Switch**.
- (4) Dựa vào IP dẫn đường giữa các mạng khác nhau -> **Router**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Phòng thực hành Tin học của một trường THPT có 24 máy tính để bàn đặt cố định và 1 máy in mạng, cần kết nối tất cả vào cùng một mạng LAN và ra Internet qua đường truyền cáp quang của nhà mạng. Khi mua thiết bị mở rộng cổng dây mạng có dây cho 24 máy bàn, cô giáo phân vân giữa **Hub 24 cổng** và **Switch 24 cổng**. Em hãy giải thích vì sao Switch 24 cổng vượt trội hơn hẳn Hub 24 cổng trong phòng máy 24 máy này.

:::step-walkthrough
::step{number="1" title="So sánh cách chuyển dữ liệu của Hub và Switch"}
Khi Máy 1 gửi một tệp tin lớn cho Máy 2:
- Nếu dùng **Hub**: Hub phát bản sao tín hiệu tới toàn bộ 23 cổng còn lại. Trong lúc đó nếu Máy 3 cũng gửi dữ liệu cho Máy 4, tín hiệu đụng độ (collision) trên đường truyền chung khiến cả hai phải dừng chờ và gửi lại, băng thông bị chia sẻ chung nên mạng chậm đi rất nhiều.
- Nếu dùng **Switch**: Switch đọc địa chỉ MAC của Máy 2 và nối mạch logic trực tiếp từ cổng Máy 1 sang cổng Máy 2; đồng thời Máy 3 và Máy 4 vẫn truyền song song với tốc độ tối đa trên cặp cổng khác.
::
::step{number="2" title="Kiểm tra yếu tố bảo mật và khoảng cách cáp"}
Nhờ chỉ gửi đúng cổng đích, Switch tránh việc các máy khác dễ dàng nghe lén lưu lượng nội bộ như Hub. Ngoài ra, với phòng máy thông thường cáp xoắn đôi UTP (tối đa $100\text{ m}$ mỗi đoạn) từ Switch tới từng máy hoàn toàn đáp ứng tốt; chỉ khi nối sang tòa nhà khác xa trên $100\text{ m}$ hoặc ngoài trời dễ nhiễu điện từ mới cần kéo cáp quang.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi cắm dây mạng từ Router tầng 1 lên một bộ phát Wi-Fi phụ ở tầng 2 để mọi máy chung một mạng LAN nhìn thấy máy in, ta nên cắm vào cổng nào của cục tầng 2?"}
Cách đơn giản hay được kỹ thuật viên dùng để biến cục Wi-Fi phụ thành Access Point thuần túy là: **tắt DHCP** trên cục phụ, đặt IP tĩnh cho nó không trùng với Router chính, rồi cắm dây mạng từ tầng 1 vào **cổng LAN** (thường màu vàng) của cục tầng 2 thay vì cổng WAN (thường màu xanh). Nếu cắm vào cổng WAN mà giữ nguyên DHCP, cục tầng 2 sẽ hoạt động như một Router thứ hai tạo ra mạng con tách biệt (Double NAT), khiến máy tầng 2 không thấy máy in chia sẻ ở tầng 1!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT).** Một gia đình lắp đặt mạng Internet cáp quang ở tầng 1 bằng một thiết bị đa năng do nhà mạng cấp (tích hợp Modem quang + Router + Switch 4 cổng + Access Point). Để dùng mạng ở phòng làm việc tầng 3 có 3 máy tính để bàn không có Wi-Fi và thêm sóng Wi-Fi cho điện thoại, gia đình kéo một sợi cáp xoắn đôi UTP dài 25 m từ cổng LAN của thiết bị tầng 1 lên tầng 3. Xét tính đúng sai của các phát biểu sau:
- a) Độ dài 25 m hoàn toàn nằm trong giới hạn truyền dẫn tiêu chuẩn (tối đa 100 m) của cáp xoắn đôi UTP.
- b) Nếu ở tầng 3 chỉ đặt một chiếc Switch 5 cổng, cả 3 máy tính để bàn đều nối được mạng có dây, nhưng điện thoại sẽ không bắt được thêm sóng Wi-Fi từ tầng 3.
- c) Nếu nối thêm một Access Point vào Switch tầng 3, ta có thể mở rộng vùng phủ sóng Wi-Fi tầng 3 vào chung mạng LAN với tầng 1.
- d) Thiết bị đa năng ở tầng 1 không cần chứa chức năng Modem vì bên trong nhà đã dùng địa chỉ IP.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra vai trò từng thiết bị trong chuỗi kết nối"}
- **Ý a) Đúng:** Cáp đồng xoắn đôi chuẩn Ethernet (UTP Cat5e/Cat6) truyền ổn định tối đa $100\text{ m}$; khoảng cách 25 m hoàn toàn đạt chuẩn.
- **Ý b) Đúng:** Switch thuần chỉ có các cổng cắm dây Ethernet (RJ45) để mở rộng mạng có dây, không có bộ phát sóng vô tuyến Wi-Fi.
- **Ý c) Đúng:** Cắm Access Point (WAP) vào Switch tầng 3 sẽ nối các thiết bị không dây tầng 3 vào chung mạng LAN với tầng 1.
- **Ý d) Sai:** Địa chỉ IP là địa chỉ logic của gói tin, còn đường dây từ nhà mạng vào nhà là cáp quang truyền xung ánh sáng; bắt buộc phải có **Modem** (cụ thể là bộ chuyển đổi quang-điện tích hợp trong ONT) thì mới giao tiếp được với hạ tầng ISP.
::
::method-tab{title="Góc nhìn 2: Phân tích sơ đồ vật lý từ ngoài vào trong"}
Chuỗi truyền dẫn chuẩn luôn đi theo thứ tự:
`Cáp quang ISP` -> `Modem (chuyển đổi tín hiệu)` -> `Router (định tuyến WAN-LAN)` -> `Switch (chia cổng LAN dây)` -> `Cáp UTP 25 m lên tầng 3` -> `Switch tầng 3` -> `3 máy bàn + Access Point Wi-Fi`.
Mọi mắt xích thiếu một khâu đều khiến hệ thống mất kết nối tương ứng.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Địa chỉ IP, địa chỉ MAC và Subnet Mask" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trên mạng máy tính, mỗi thiết bị thường mang đồng thời hai loại "giấy tờ":
- **Địa chỉ MAC (48 bit, ví dụ `00:1A:2B:3C:4D:5E`):** Giống như số khung/số máy khắc cứng trên card mạng (NIC) từ nhà máy. Mang laptop từ nhà lên trường, địa chỉ MAC không đổi, và nó chỉ dùng để nhận mặt nhau trong phạm vi **cùng mạng LAN**.
- **Địa chỉ IP (IPv4 dài 32 bit gồm 4 số từ `0` đến `255` cách nhau bởi dấu chấm; IPv6 dài 128 bit gồm 8 nhóm hệ thập lục phân cách nhau bởi dấu `:`):** Giống như địa chỉ tạm trú của ngôi nhà đang ở, có thể thay đổi linh hoạt khi sang mạng Wi-Fi khác (do DHCP cấp phát).

Nhưng làm sao máy tính A biết máy tính B đang ở **cùng một mạng LAN** (gửi thẳng qua Switch) hay ở **mạng khác** (phải gửi nhờ Router / Default Gateway)? Máy tính lấy địa chỉ IP đem **AND theo bit** với **Mặt nạ mạng (Subnet Mask)**. Phần bit bên trái tương ứng với các bit `1` của Subnet Mask gọi là **Phần mạng (Network ID)**; hai máy cùng mạng LAN khi và chỉ khi có Network ID giống hệt nhau. Phần còn lại là $h$ bit **Phần trạm (Host ID)**: vì địa chỉ đầu tiên (tất cả bit host bằng 0) làm địa chỉ mạng và địa chỉ cuối cùng (tất cả bit host bằng 1) làm địa chỉ quảng bá Broadcast, nên số máy trạm tối đa gán được là $2^h - 2$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong các địa chỉ sau đây, địa chỉ nào là **địa chỉ IPv4 hợp lệ**, và vì sao các địa chỉ còn lại không hợp lệ?
1. `192.168.1.25`
2. `172.16.258.1`
3. `10.0.5`
4. `2001:0db8:85a3:0000:0000:8a2e:0370:7334`

**Cùng nghĩ trước khi làm.** Một địa chỉ IPv4 chuẩn gồm mấy nhóm số (octet), mỗi nhóm nằm trong khoảng giá trị nào ($0$ đến $255$)?

:::step-walkthrough
::step{number="1" title="Kiểm tra số lượng octet và giới hạn giá trị 8 bit"}
- (1) `192.168.1.25`: Có đủ 4 số thập phân, mọi số đều nằm trong đoạn `[0, 255]` -> **IPv4 hợp lệ**.
- (2) `172.16.258.1`: Octet thứ ba là `258 > 255` (vượt quá giá trị lớn nhất $2^8 - 1 = 255$ của 1 byte) -> **Không hợp lệ**.
::
::step{number="2" title="Phân biệt IPv4 thiếu nhóm với địa chỉ IPv6"}
- (3) `10.0.5`: Chỉ có 3 nhóm số (thiếu 1 octet) -> **Không phải IPv4 hợp lệ**.
- (4) `2001:0db8:...`: Có 8 nhóm hệ thập lục phân (16 bit mỗi nhóm, tổng 128 bit) cách nhau bởi dấu hai chấm `:` -> đây là **địa chỉ IPv6**, không phải IPv4.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một phòng thực hành có địa chỉ mạng `192.168.1.0/24` (tương ứng Subnet Mask `255.255.255.0`). Máy 1 được gán IP `192.168.1.20`, Máy 2 được gán IP `192.168.2.20`. Hai máy cắm chung vào một Switch Layer 2 (chưa đấu qua Router). Hỏi:
1. Mạng `192.168.1.0/24` có thể gán IP cho tối đa bao nhiêu máy trạm?
2. Máy 1 và Máy 2 có `ping` thông trực tiếp với nhau qua Switch được không? Vì sao?

:::step-walkthrough
::step{number="1" title="Tính số máy trạm tối đa với /24"}
Tiền tố `/24` nghĩa là có $24$ bit làm phần Mạng, còn lại $h = 32 - 24 = 8$ bit làm phần Host.
Tổng số địa chỉ là $2^8 = 256$. Trừ đi 2 địa chỉ đặc biệt (`192.168.1.0` là địa chỉ mạng và `192.168.1.255` là địa chỉ Broadcast), số máy trạm gán được tối đa là $2^8 - 2 = 254$ máy (từ `.1` đến `.254`).
::
::step{number="2" title="Kiểm tra hai máy có cùng mạng LAN không"}
Với Subnet Mask `255.255.255.0`, ba nhóm số đầu tiên quy định địa chỉ mạng:
- Máy 1 thuộc mạng `192.168.1.0`.
- Máy 2 thuộc mạng `192.168.2.0`.
Vì khác địa chỉ mạng, hai máy thuộc **hai mạng LAN khác nhau**. Khi Máy 1 muốn gửi gói tin cho Máy 2, nó không gửi thẳng qua Switch mà bắt buộc phải tìm Default Gateway (Router). Vì không có Router định tuyến giữa hai mạng nên hai máy **không `ping` thấy nhau được**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu cần chia một mạng con đủ gán IP cho ít nhất 50 máy tính trong một phòng, ta cần ít nhất bao nhiêu bit phần Host?"}
Thử lũy thừa của 2 trừ 2:
- Với $h = 5$ bit: $2^5 - 2 = 30 < 50$ (thiếu).
- Với $h = 6$ bit: $2^6 - 2 = 62 \ge 50$ (đủ!).
Vậy cần tối thiểu $h = 6$ bit phần Host, tương ứng tiền tố mạng là `/26` ($32 - 6 = 26$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong một phòng thí nghiệm, máy A được cấu hình IP `192.168.10.120` và máy B được cấu hình IP `192.168.10.135`, cả hai cùng dùng Subnet Mask `255.255.255.192` (`/26`) và cắm chung vào một Switch Layer 2 duy nhất (không có Router). Hãy xác định hai máy có giao tiếp trực tiếp được với nhau không, và mỗi mạng con `/26` chứa tối đa bao nhiêu máy trạm?

:::method-compare
::method-tab{title="Góc nhìn 1: Phép toán AND theo bit chuẩn hệ điều hành"}
Ba octet đầu của Subnet Mask đều là `255`, nên 3 octet đầu của địa chỉ mạng giữ nguyên là `192.168.10`. Ta đổi riêng octet thứ tư sang nhị phân 8 bit:
- Mặt nạ `192` = `11000000` (2 bit mạng, 6 bit host).
- Máy A `120` = `01111000` $\rightarrow$ `120 AND 192` = `01000000` = `64`. Mạng của A là `192.168.10.64/26`.
- Máy B `135` = `10000111` $\rightarrow$ `135 AND 192` = `10000000` = `128`. Mạng của B là `192.168.10.128/26`.

Vì `192.168.10.64` khác `192.168.10.128`, hai máy ở **hai mạng con khác nhau**, cắm chung Switch không có Router nên **không giao tiếp trực tiếp được**. Số máy trạm tối đa mỗi mạng con `/26` là $2^{32 - 26} - 2 = 2^6 - 2 = 62$ máy.
::
::method-tab{title="Góc nhìn 2: Phương pháp bước nhảy khối (Block Size) trong 10 giây"}
Ở octet thứ tư đang có mặt nạ `192`, kích thước mỗi khối mạng con là:
$$\text{Block Size} = 256 - 192 = 64.$$
Do đó các mạng con chia đều thành các dải liên tiếp bắt đầu từ bội số của `64`:
- Khối 1: `0 .. 63` (địa chỉ mạng `.0`)
- Khối 2: `64 .. 127` (địa chỉ mạng `.64`)
- Khối 3: `128 .. 191` (địa chỉ mạng `.128`)
- Khối 4: `192 .. 255` (địa chỉ mạng `.192`)

Nhìn ngay thấy `120` nằm trong khối `[64..127]`, còn `135` nằm trong khối `[128..191]`. Hai máy thuộc hai khối khác nhau nên không thể thấy nhau qua Switch; và số host khả dụng mỗi khối là $64 - 2 = 62$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Bộ giao thức TCP/IP và đường đi của gói tin" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao cần cả một "bộ" nhiều giao thức như DNS, HTTP/HTTPS, TCP, UDP, IP thay vì gộp hết làm một? Vì mỗi tầng đảm nhận một phần việc riêng để dễ nâng cấp mà không phá vỡ tầng khác:
- **IP (Giao thức Internet):** Gắn nhãn địa chỉ nguồn và đích, rồi giao cho các Router chuyển gói tin qua từng chặng (hop-by-hop). Trên mạng chuyển mạch gói, các gói tin của cùng một bức ảnh hoàn toàn có thể đi theo những tuyến đường khác nhau tùy lúc mạng nghẽn hay thông!
- **TCP và UDP (Tầng Giao vận):** TCP lo sự **tin cậy** (thiết lập kết nối, chia gói, đánh số thứ tự, xác nhận đã nhận và truyền lại gói mất). Ngược lại, **UDP** không cần kiểm tra mất gói để đổi lấy **tốc độ thời gian thực** (rất hợp cho gọi video trực tuyến hoặc chơi game, nơi một khung hình trễ thà bỏ qua còn hơn dừng cả cuộc gọi để chờ gửi lại).
- **Các giao thức ứng dụng:** **DNS** dịch tên miền dễ nhớ (`ahademy.vn`) thành địa chỉ IP; **DHCP** tự động cấp phát IP cho máy mới vào mạng; **HTTP/HTTPS** tải trang web (HTTPS bổ sung mã hóa TLS/SSL bảo mật); **SMTP / IMAP / POP3** gửi và nhận thư điện tử.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ghép đúng 4 giao thức (**DNS**, **DHCP**, **HTTPS**, **TCP**) với 4 công việc sau đây khi một chiếc điện thoại kết nối vào mạng Wi-Fi trường học và mở trang tra cứu điểm:
1. Tự động cấp một địa chỉ IP rảnh, Subnet Mask và địa chỉ Default Gateway cho điện thoại ngay khi vừa nhập mật khẩu Wi-Fi.
2. Dịch tên miền `tradiem.edu.vn` mà người dùng gõ trên trình duyệt thành địa chỉ IP của máy chủ web.
3. Chia nhỏ dữ liệu trang web thành các gói đánh số thứ tự và yêu cầu gửi lại nếu có gói bị thất lạc trên đường truyền.
4. Truyền tải nội dung trang web đã được mã hóa an toàn giữa trình duyệt và máy chủ web.

**Cùng nghĩ trước khi làm.** Việc nào diễn ra lúc mới kết nối Wi-Fi, việc nào tìm số IP từ tên chữ, việc nào đảm bảo gói tin không mất, và việc nào bảo mật dữ liệu trang web?

:::step-walkthrough
::step{number="1" title="Ghép hai giao thức khởi tạo mạng và phân giải tên"}
- (1) Tự động cấp cấu hình IP -> **DHCP**.
- (2) Dịch tên miền chữ sang IP -> **DNS**.
::
::step{number="2" title="Ghép giao thức truyền tin cậy và truyền web bảo mật"}
- (3) Chia gói, đánh số, truyền lại khi mất -> **TCP**.
- (4) Truyền tải trang web có mã hóa -> **HTTPS**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong hai ứng dụng sau, ứng dụng nào nên ưu tiên giao thức **TCP**, ứng dụng nào ưu tiên **UDP**, và vì sao?
1. Tải về một tệp đề thi PDF hoặc trang web ngân hàng trực tuyến.
2. Cuộc gọi video trực tiếp (Livestream / Video Call) giữa bác sĩ và bệnh nhân.

:::step-walkthrough
::step{number="1" title="Tác vụ đòi hỏi toàn vẹn tuyệt đối từng byte"}
Khi tải tệp PDF hoặc giao dịch ngân hàng, chỉ cần sai lệch hoặc mất một gói tin duy nhất là tệp PDF sẽ lỗi không mở được. Vì vậy bắt buộc phải dùng **TCP** để đảm bảo đầy đủ, đúng thứ tự và không sai sót.
::
::step{number="2" title="Tác vụ ưu tiên độ trễ thấp theo thời gian thực"}
Trong cuộc gọi video trực tiếp, nếu một gói âm thanh bị rớt nửa giây trước mà hệ thống dừng hình để chờ TCP truyền lại thì cuộc trò chuyện bị giật cục khó nghe. Dùng **UDP** gửi liên tục các gói mới nhất giúp hình ảnh và tiếng nói trôi chảy theo thời gian thực.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Có đúng là các gói tin TCP của cùng một trang web luôn đi qua đúng một dãy Router cố định từ đầu đến cuối không?"}
Không! Mạng Internet dùng kỹ thuật **chuyển mạch gói (packet switching)**. Giao thức IP cho phép mỗi gói tin tự chọn tuyến đường tốt nhất tại thời điểm đi qua từng Router, nên gói 1 và gói 2 có thể đi hai đường khác nhau rồi được TCP ở máy đích xếp lại theo đúng số thứ tự.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Khi người dùng mở trình duyệt trên máy tính trong mạng LAN, gõ địa chỉ `https://ahademy.vn` và nhấn Enter, một chuỗi hoạt động của bộ giao thức TCP/IP diễn ra âm thầm sau hậu trường. Hãy sắp xếp lại đúng trình tự logic 4 sự kiện sau và giải thích vai trò của từng bước:
- (I) Trình duyệt gửi yêu cầu HTTP GET qua kết nối được mã hóa TLS để lấy mã HTML của trang web.
- (II) Máy tính gửi truy vấn tới máy chủ DNS để tìm địa chỉ IPv4/IPv6 tương ứng với tên miền `ahademy.vn`.
- (III) Các gói tin IP mang đoạn dữ liệu TCP đi qua Router mặc định (Default Gateway) và nhiều Router trung chuyển trên Internet tới máy chủ đích.
- (IV) Giao thức TCP thực hiện thiết lập kết nối tin cậy (bắt tay 3 bước) với máy chủ web tại cổng dịch vụ 443.

:::method-compare
::method-tab{title="Góc nhìn 1: Lần theo trình tự thời gian từ lúc nhấn Enter"}
Trình tự đúng là **(II) $\rightarrow$ (IV) $\rightarrow$ (I) $\rightarrow$ (III)** (về mặt tầng gói tin, bước (III) là cơ chế chuyển phát gói IP phục vụ cho cả (II), (IV) và (I) đi qua mạng):
1. **(II) Hỏi DNS:** Chưa có IP của `ahademy.vn` thì không thể gửi gói tin đi đâu được, nên bước đầu tiên là hỏi DNS để lấy IP máy chủ.
2. **(IV) Thiết lập TCP (và phiên TLS):** Có IP rồi, TCP mở kết nối đáng tin cậy tới cổng `443` (cổng chuẩn của HTTPS).
3. **(I) Gửi yêu cầu HTTPS:** Lớp ứng dụng gửi yêu cầu lấy nội dung trang chủ.
4. **(III) Định tuyến IP từng chặng:** Ở tầng mạng, từng đoạn dữ liệu TCP đều được bọc địa chỉ IP nguồn/đích để Router chuyển qua từng chặng tới đúng máy chủ và trả về.
::
::method-tab{title="Góc nhìn 2: Liên hệ bảo mật khi DNS bị giả mạo"}
Hiểu đúng bước (II) giải thích vì sao **DNS** giống như "cuốn danh bạ điện thoại" của Internet: nếu kẻ tấn công lừa máy tính dùng máy chủ DNS giả mạo (DNS Spoofing), khi em gõ đúng chữ `ahademy.vn` hay trang ngân hàng thật, DNS giả có thể trả về IP máy chủ lừa đảo! Đó là lý do HTTPS kết hợp chứng chỉ số (SSL/TLS) rất quan trọng để trình duyệt phát hiện và cảnh báo ngay nếu máy chủ đích không phải chủ sở hữu thật của tên miền.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Chia sẻ tài nguyên và chẩn đoán sự cố mạng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong thực hành kết nối mạng LAN ở trường học hay văn phòng, hai bài toán thực tế hay gặp nhất là **chia sẻ thư mục / máy in có phân quyền** và **bắt bệnh khi máy mất mạng**.

- **Chia sẻ thư mục và máy in:** Khi chia sẻ một thư mục bài tập, nguyên tắc an toàn là chỉ cấp quyền **Read (Đọc)** cho học sinh để các em xem và sao chép về, tuyệt đối không cấp **Full Control / Change** nếu không muốn một bạn lỡ tay xóa sạch tài liệu của cả lớp. Với máy in, nếu máy in cắm dây USB vào máy thầy giáo rồi bật chia sẻ, thì máy thầy giáo chính là "người gác cổng": tắt máy thầy giáo là cả lớp không in được. Ngược lại, máy in mạng có cổng RJ45/Wi-Fi cắm thẳng vào Switch sẽ hoạt động độc lập.
- **Chẩn đoán bằng `ipconfig` và `ping`:** Hai lệnh này giúp em bóc tách đúng tầng bị hỏng chỉ trong 10 giây: nhìn `ipconfig` để xem máy đã được cấp IP hợp lệ chưa (nếu hiện `169.254.x.x` nghĩa là không liên lạc được với DHCP server); `ping` tới IP ngoài như `8.8.8.8` để kiểm tra đường truyền mạng, rồi `ping` tên miền như `google.com` để kiểm tra DNS.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giáo viên Tin học đặt một thư mục tên `TaiLieuOnTap` trên máy chủ phòng thực hành để 30 học sinh trong mạng LAN lấy đề cương về máy làm bài. Thầy cô nên cấp quyền chia sẻ nào cho nhóm người dùng `Everyone` (hoặc tài khoản học sinh): `Read` hay `Full Control`? Vì sao?

**Cùng nghĩ trước khi làm.** Học sinh chỉ cần mở xem và chép tệp về máy mình; điều gì xảy ra nếu 1 bạn vô tình bấm nhầm nút Delete khi thư mục để quyền `Full Control`?

:::step-walkthrough
::step{number="1" title="So sánh phạm vi quyền Read và Full Control"}
- Quyền **Read (Đọc):** Cho phép xem danh sách tệp, mở đọc và sao chép tệp về máy cá nhân, nhưng chặn mọi thao tác sửa nội dung, đổi tên hay xóa tệp trên thư mục gốc.
- Quyền **Full Control / Change:** Cho phép sửa, ghi đè và xóa vĩnh viễn tệp trên máy chủ chia sẻ.
::
::step{number="2" title="Chốt phương án an toàn"}
Phải chọn quyền **`Read`** cho học sinh để bảo vệ tài liệu chung không bị xóa nhầm hoặc chỉnh sửa sai lệch; chỉ giữ quyền `Full Control` cho tài khoản giáo viên.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong phòng thực hành có 2 máy tính PC1 và PC2 nối chung một Switch. Một chiếc máy in thường được cắm trực tiếp vào cổng USB của máy PC1 và đã bật chế độ chia sẻ (Share Printer) để PC2 có thể in qua mạng LAN. Hãy đánh giá hai tình huống:
1. Máy PC1 đang tắt nguồn, máy PC2 có gửi lệnh in sang máy in kia được không?
2. Nếu muốn máy PC2 vẫn in được bình thường ngay cả khi PC1 tắt nguồn, nhà trường cần thay đổi phương án thiết bị hoặc kết nối như thế nào?

:::step-walkthrough
::step{number="1" title="Phân tích sự phụ thuộc vào máy chủ chia sẻ USB"}
Khi máy in nối qua cổng USB vào PC1, bản thân máy in không có địa chỉ IP riêng trên mạng LAN; PC1 đóng vai trò máy trung gian nhận lệnh in qua mạng rồi đẩy xuống cáp USB. Vì thế khi **PC1 tắt nguồn**, PC2 **không thể in được**.
::
::step{number="2" title="Đề xuất phương án in độc lập qua mạng"}
Có hai giải pháp chuẩn thực tế: hoặc chuyển sang dùng **máy in mạng** (có sẵn cổng Ethernet RJ45 hoặc Wi-Fi để gắn trực tiếp vào Switch/Router với một địa chỉ IP riêng), hoặc kết nối máy in USB kia vào một bộ điều khiển in mạng (Print Server) hoặc máy chủ luôn bật.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi gõ lệnh ipconfig trên Windows mà thấy địa chỉ IPv4 là 169.254.45.12, điều đó báo hiệu lỗi gì?"}
Dải `169.254.x.x` là địa chỉ tự cấp tạm thời (**APIPA**) khi máy tính cài chế độ nhận IP tự động nhưng **không nhận được phản hồi từ máy chủ DHCP** (do hỏng dây mạng, tắt dịch vụ DHCP trên Router hoặc mất kết nối tới Switch/Access Point). Với IP này máy không thể ra Internet.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Chẩn đoán sự cố tổng hợp chuẩn Phần II THPT).** Một học sinh bật máy tính trong phòng thực hành và thấy trình duyệt báo *"Không thể truy cập trang web này"* khi gõ `google.com`. Để kiểm tra, bạn mở cửa sổ dòng lệnh và thu được kết quả sau:
- Chạy `ipconfig`: thấy IPv4 là `192.168.1.45`, Subnet Mask `255.255.255.0`, Default Gateway `192.168.1.1`.
- Chạy `ping 192.168.1.1`: nhận đủ 4 gói phản hồi (`Reply from 192.168.1.1...`, `0% loss`).
- Chạy `ping 8.8.8.8`: nhận đủ 4 gói phản hồi (`Reply from 8.8.8.8...`, `0% loss`).
- Chạy `ping google.com`: báo lỗi `Ping request could not find host google.com`.

Hãy chẩn đoán chính xác nguyên nhân sự cố và đánh giá 4 nhận định sau:
- a) Card mạng và dây cáp nối từ máy tính tới Switch/Router đang bị đứt hoặc hỏng.
- b) Máy tính đã nhận đúng IP từ mạng LAN và đường truyền kết nối ra mạng Internet vẫn thông suốt.
- c) Nguyên nhân trực tiếp khiến trình duyệt không mở được `google.com` là lỗi cấu hình máy chủ phân giải tên miền (DNS).
- d) Nếu đổi địa chỉ IP của máy tính sang `192.168.1.255` thì máy sẽ tự sửa được lỗi và vào web bình thường.

:::method-compare
::method-tab{title="Góc nhìn 1: Bóc tách từng chặng từ dữ liệu đo kiểm"}
- **Ý a) Sai:** `ping 192.168.1.1` (tới Router) đạt `0% loss` chứng tỏ dây cáp, Switch và card mạng hoạt động hoàn toàn bình thường.
- **Ý b) Đúng:** IP `192.168.1.45` cùng lớp mạng với Gateway `.1.1`, và `ping 8.8.8.8` (IP công cộng trên Internet) thành công chứng tỏ đường truyền ra Internet thông suốt.
- **Ý c) Đúng:** `ping` bằng số IP (`8.8.8.8`) chạy được nhưng `ping` bằng tên miền chữ (`google.com`) báo không tìm thấy máy chủ -> hỏng khâu dịch tên miền sang IP, tức lỗi **DNS**.
- **Ý d) Sai:** `192.168.1.255` là **địa chỉ quảng bá (Broadcast)** của mạng `192.168.1.0/24`, không hợp lệ để gán cho một máy trạm đơn lẻ, và việc đổi IP không sửa được cấu hình DNS sai. (Cách sửa đúng là kiểm tra hoặc đặt DNS sang `8.8.8.8` / `1.1.1.1`).
::
::method-tab{title="Góc nhìn 2: Quy trình 4 bước bắt bệnh mạng trong 15 giây"}
Khi gặp máy không vào được web, kiểm tra theo đúng thứ tự bậc thang từ thấp lên cao:
1. `ipconfig` (kiểm tra có IP hợp lệ không, tránh `169.254.x.x`).
2. `ping <Default Gateway>` (kiểm tra dây cáp / Wi-Fi trong mạng LAN).
3. `ping 8.8.8.8` (kiểm tra Modem + Router + đường truyền ISP ra Internet).
4. `ping <tên miền>` (kiểm tra DNS).
Hỏng ở bậc nào thì sửa đúng bậc đó, không bao giờ đoán mò!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học sinh làm bài tập chương Mạng máy tính thường nhầm ở các ranh giới khái niệm quen thuộc trong sinh hoạt hằng ngày. Em nhớ 4 điểm tự rà sau:

::trap-alert{title="Vướng 1: Đánh đồng cục Wi-Fi ở nhà với Modem hoặc Router đơn thuần"}
Ở nhà chỉ có một thiết bị nhà mạng cấp, nhưng trong đề thi THPT, 4 thiết bị có nhiệm vụ rạch ròi: **Modem** chuyển đổi tín hiệu với đường truyền ISP; **Router** định tuyến giữa các mạng dựa trên IP; **Switch** nối có dây trong cùng mạng LAN dựa trên MAC; **Access Point** phát sóng không dây nối vào LAN. Khi đọc câu hỏi, hãy bám vào **nhiệm vụ cụ thể** được mô tả trong đề chứ đừng nhớ theo tên gọi dân gian "cục Wi-Fi".
::

::trap-alert{title="Vướng 2: Quên trừ 2 khi tính số máy trạm tối đa từ h bit Host"}
Với mạng `/24` ($h = 8$ bit host), tổng số địa chỉ là $2^8 = 256$, nhưng em tuyệt đối không được chọn đáp án `256` nếu đề hỏi **"số lượng máy tính tối đa có thể gán IP"**. Luôn phải trừ đi 2 địa chỉ dành riêng (địa chỉ mạng đầu khối và địa chỉ Broadcast cuối khối) để ra `254` (hoặc $2^h - 2$).
::

::trap-alert{title="Vướng 3: Nhầm lẫn giữa địa chỉ IP và địa chỉ MAC, cũng như Cổng vật lý và Cổng dịch vụ"}
Địa chỉ **MAC** (48 bit) gắn cứng trên phần cứng và chỉ dùng nội bộ LAN; địa chỉ **IP** (32 bit / 128 bit) là địa chỉ logic dùng định tuyến toàn cầu và có thể đổi khi sang mạng khác. Tương tự, "cổng mạng" cắm dây RJ45 trên Switch là **cổng vật lý (Interface)**, hoàn toàn khác với "cổng 80 / 443" của giao thức HTTP/HTTPS là **cổng logic dịch vụ (Service Port)** trong phần mềm.
::

::trap-alert{title="Vướng 4: Nghĩ rằng chỉ cần 'ping google.com không được' là đứt cáp hoặc hỏng Modem"}
Nếu `ping` tên miền thất bại nhưng `ping 8.8.8.8` vẫn thông, đường truyền Internet và Modem vẫn sống bình thường; nguyên nhân chỉ nằm ở máy chủ **DNS** chưa phân giải được tên chữ thành số IP.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng sơ đồ mạng tương tác, phòng thí nghiệm bit Subnet và ngân hàng đề cho Chương 2 Tin học 12:

### Mẫu trình bày nội dung tối ưu

1. **Bảng phân vai 5 thiết bị mạng theo cùng 4 cột.** Tên thiết bị, Tầng / Địa chỉ sử dụng (Vật lý / MAC / IP), Nhiệm vụ duy nhất, và Tình huống sử dụng.
2. **Sơ đồ bóc tách thiết bị "Router Wi-Fi đa năng" gia đình.** Vẽ một hộp lớn chứa 4 khối chức năng bên trong (Modem quang + Router + Switch 4 cổng + Access Point Wi-Fi) để hóa giải triệt để nhầm lẫn từ trải nghiệm đời thực.
3. **Khung đối chiếu dọc phép AND bit Subnet Mask.** Đặt 3 hàng thẳng cột: IPv4 nhị phân, Subnet Mask nhị phân, Kết quả AND (Network ID), tách rõ vùng bit Mạng và vùng bit Host.
4. **Hành trình 1 cú nhấp chuột mở trang web (Timeline 5 bước).** Trình bày tuần tự DNS -> TCP 3-way handshake -> HTTP/HTTPS Request -> Router định tuyến từng chặng -> TCP tái lắp ráp phản hồi HTML, nối thẳng sang Chương 3 Tạo trang web.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** GFM Table, Alert Callouts (`ComarkMarkdownRenderer`), `LogicTileSorterManipulative` (kéo thả phân loại giao thức vào 4 tầng TCP/IP hoặc kiểm tra IPv4 hợp lệ), và `cs-graph` (hiện chưa có biểu tượng riêng cho Router/Switch/AP/Modem/PC và chưa mô phỏng được đường đi gói tin).
- **Khối mới đề xuất (`network-topology` - P1):** Vẽ sơ đồ mạng LAN/WAN với biểu tượng thiết bị chuẩn, nhãn IP/Subnet/MAC và hoạt họa so sánh Hub (phát tán mù ra mọi cổng), Switch (chuyển đúng cổng MAC đích) và Router (định tuyến liên mạng).
- **Khối mới đề xuất (`bit-visualizer` chế độ `ipv4-subnet` - P0):** Nhập 2 IPv4 và độ dài tiền tố `/24` đến `/30`, hiển thị 32 bit phân màu Network/Host, phép AND bit, Network ID, Broadcast ID, số host tối đa và kết luận cùng mạng LAN hay cần Router.
- **Khối mới đề xuất (`packet-inspector` - P2):** Hoạt họa quá trình đóng gói (Encapsulation) từ Dữ liệu HTTP -> Đoạn TCP -> Gói IP -> Khung Ethernet.

````markdown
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
````

````markdown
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
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học | 4 đến 5 câu Phần I (1,0 đến 1,25 điểm) và thường xuất hiện trong Phần II Đúng/Sai về thiết bị mạng, IP/Subnet, TCP/IP và chia sẻ tài nguyên | NB đến VDC | Chương 3 Tạo trang web (HTTP/HTTPS, tên miền, lưu trữ) và Chương 4 Bảo trì mạng |
| ĐGNL và Định hướng nghề Quản trị mạng | Chẩn đoán lỗi qua `ipconfig` + `ping`, chia mạng con tối ưu cho nhiều phòng ban | TH đến VDC | Chủ đề G Hướng nghiệp (Quản trị mạng và An toàn thông tin) |

- **Tỷ lệ ngân hàng bài tập tương tự:** Mức NB (35%, chức năng 5 thiết bị, cấu trúc IPv4/IPv6/MAC, tên giao thức); Mức TH (35%, Switch vs Hub, TCP vs UDP, cáp UTP vs cáp quang, phân quyền chia sẻ); Mức VD (20%, kịch bản lắp đặt mạng phòng học/văn phòng và kiểm tra cùng lớp mạng `/24`, `/26`); Mức VDC (10%, chẩn đoán chuỗi lỗi kết hợp và quy hoạch chia mạng con).

### Điểm mù kỹ thuật cần lưu ý

1. **Tình huống thực tế "cắm cổng WAN của cục Wi-Fi phụ" gây Double NAT.** Đưa ví dụ thực tế cắm nhầm vào cổng WAN so với cắm cổng LAN (tắt DHCP) giúp học sinh phân biệt sâu Router và Access Point.
2. **Học sinh không có quyền Admin trên máy trường để chạy bài tập chia sẻ mạng.** Mô phỏng `subnet-bit-lab` và hộp thoại phân quyền (`Read` / `Change` / `Full Control`) trên trình duyệt giúp luyện tập mọi lúc.
3. **Cầu nối với Phishing lớp 10 và Web lớp 12.** Chỉ rõ vai trò "danh bạ" của DNS và rủi ro DNS Spoofing dẫn tới trang web giả mạo.
4. **Hiển thị chuỗi 32 bit IPv4 trên màn hình 375px.** `bit-visualizer` cần bố cục 4 thẻ Octet xếp 2x2 trên điện thoại để không bị vỡ dòng hay co chữ quá nhỏ.
5. **Tách rõ thuật ngữ "Cổng vật lý (Interface)" và "Cổng logic dịch vụ (Service Port)".** Tránh nhầm lẫn giữa cổng cắm dây RJ45 trên Switch với cổng TCP 80/443 của HTTP/HTTPS.
