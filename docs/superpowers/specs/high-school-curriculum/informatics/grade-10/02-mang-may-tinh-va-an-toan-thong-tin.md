---
topicId: inf-10-02-mang-may-tinh-va-an-toan-thong-tin
subject: informatics
grade: 10
chapterNumber: 2
title: Mạng máy tính, Internet và an toàn thông tin
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 2: Mạng máy tính và Internet; Chủ đề 3: Đạo đức, pháp luật và văn hóa trong môi trường số)
  - Chân trời sáng tạo (Chủ đề B: Mạng máy tính và Internet; Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số)
  - Cánh diều (Chủ đề B: Mạng máy tính và Internet; Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số)
examWeight: "THPT Tin học: 10-14% (3-4 câu Phần I về LAN/Internet, điện toán đám mây, IoT, an toàn số và luật sở hữu trí tuệ/an ninh mạng)"
estimatedStudyHours: 9
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
unlocks:
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
  - inf-12-03-tao-trang-web-html-va-css
---

# Mạng máy tính, Internet và an toàn thông tin

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Mạng máy tính không phải một đám mây trừu tượng mà là hệ thống các nút tính toán kết nối qua môi trường truyền dẫn để chia sẻ tài nguyên và trao đổi gói tin. Chương này xây dựng cho học sinh hai năng lực sống còn của công dân số. Một là hiểu ranh giới kỹ thuật giữa mạng cục bộ (LAN), mạng toàn cầu (Internet), điện toán đám mây (Cloud Computing) và Internet vạn vật (IoT). Hai là nhận diện rủi ro an toàn thông tin (phần mềm độc hại, lừa đảo giả mạo, rò rỉ dữ liệu) cùng chuẩn mực đạo đức, bản quyền và pháp luật Việt Nam trên không gian mạng.

### Giải thích trực quan (ELI5)
Mạng LAN giống như hệ thống liên lạc nội bộ trong một khu chung cư, cư dân gửi đồ cho nhau trực tiếp qua bảo vệ mà không cần ra đường lớn. Internet giống như mạng lưới bưu điện liên kết hàng triệu khu chung cư trên toàn cầu, không thuộc sở hữu của riêng ai. Điện toán đám mây giống như việc bạn thuê điện từ lưới điện quốc gia và dùng bao nhiêu trả bấy nhiêu, thay vì tự mua máy phát điện đặt trong nhà. Còn phần mềm độc hại giống như người lạ giả danh nhân viên giao hàng hoặc giấu gián điệp trong gói quà miễn phí để lấy chìa khóa nhà bạn.

### Điểm chạm thực tế
Học sinh dùng mạng Wi-Fi công cộng ở quán cà phê để đăng nhập tài khoản ngân hàng, bấm vào đường link nhận học bổng rút gọn (phishing), tải phần mềm bẻ khóa có đính kèm mã độc đánh cắp cookie phiên đăng nhập, hoặc đăng ảnh bạn bè chưa xin phép lên mạng xã hội. Mọi quyết định sai lầm đó đều liên quan trực tiếp đến kiến thức kỹ thuật và pháp lý trong chương này.

### Phân hóa định hướng CS và ICT
- **Định hướng CS.** Nắm kiến trúc phân tách giữa mạng cục bộ và Internet, bản chất cơ chế lây lan của từng loại mã độc (Virus cần vật chủ tệp, Worm tự nhân bản qua lỗ hổng mạng, Trojan ngụy trang) để học sâu tầng giao vận và giao thức TCP/IP ở lớp 12.
- **Định hướng ICT.** Nắm chắc các mô hình dịch vụ đám mây (SaaS, PaaS, IaaS), quy trình cấu hình bảo vệ tài khoản cá nhân (2FA, trình quản lý mật khẩu, sao lưu 3-2-1), quy tắc trích dẫn bản quyền số (Creative Commons) và các điều khoản cơ bản của Luật An ninh mạng, Luật Sở hữu trí tuệ.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành 2 chủ đề rõ ràng (Chủ đề 2 về LAN, Internet, Cloud, IoT, mã độc; Chủ đề 3 về nghĩa vụ tuân thủ pháp luật, bản quyền và ứng xử văn hóa số), có bài riêng về phòng chống phần mềm độc hại.
- **Chân trời sáng tạo (CTST).** Đưa nhiều tình huống mô phỏng thực hành kiểm tra đường dẫn giả mạo, phân biệt bản quyền tài nguyên số trên Internet và đánh giá tác động xã hội của mạng máy tính.
- **Cánh diều (CD).** Nhấn mạnh so sánh cụ thể mạng LAN với Internet qua 4 tiêu chí (quy mô địa lý, phương thức kết nối, quyền sở hữu, tốc độ và chi phí) và phân tích sâu các hành vi vi phạm pháp luật trong Luật An ninh mạng 2018.

### Mục tiêu học sinh cần đạt
- So sánh chính xác mạng LAN và Internet theo phạm vi, quyền sở hữu, cấu trúc kết nối và mục đích sử dụng.
- Phân loại đúng dịch vụ đám mây phổ biến (Google Docs là SaaS, hạ tầng máy chủ ảo là IaaS) và nhận diện hệ thống IoT thực tế.
- Phân biệt cơ chế hoạt động của Virus, Worm (sâu máy tính), Trojan (ngựa thành Troy), Ransomware (mã độc tống tiền) và Spyware.
- Xác định đúng hành vi vi phạm hay tuân thủ pháp luật về bản quyền phần mềm, chia sẻ thông tin cá nhân và ứng xử có văn hóa trên mạng.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Phân biệt mạng LAN, Internet, Cloud và IoT
- **Dạng 1.1: So sánh đặc trưng LAN và Internet (NB).** Dấu hiệu nhận biết là câu hỏi chọn phát biểu đúng/sai về quyền sở hữu Internet, phạm vi địa lý hoặc cách kết nối qua nhà cung cấp dịch vụ ISP.
- **Dạng 1.2: Nhận diện dịch vụ Điện toán đám mây và mô hình SaaS/PaaS/IaaS (NB/TH).** Dấu hiệu nhận biết là đề liệt kê Google Drive, Gmail, Canva, AWS EC2, Microsoft 365 và hỏi lợi ích hoặc phân loại mô hình dịch vụ.
- **Dạng 1.3: Phân tích hệ thống IoT và tác động xã hội của Internet (TH).** Dấu hiệu nhận biết là tình huống nhà thông minh, nông nghiệp thông minh có cảm biến thu thập dữ liệu, truyền qua mạng và điều khiển tự động.

### Dạng 2: Nhận diện mối đe dọa an toàn thông tin và phần mềm độc hại
- **Dạng 2.1: Phân loại mã độc theo cơ chế lây lan và phá hoại (NB/TH).** Dấu hiệu nhận biết là mô tả hành vi như "tự sao chép qua mạng không cần tệp vật chủ" (Worm), "giả dạng phần mềm tiện ích miễn phí mở cửa hậu" (Trojan), "mã hóa toàn bộ tệp đòi tiền chuộc" (Ransomware).
- **Dạng 2.2: Phát hiện tấn công phi kỹ thuật (Social Engineering, Phishing) (TH/VD).** Dấu hiệu nhận biết là đề cho ảnh chụp hoặc nội dung một email, tin nhắn giả mạo ngân hàng có tên miền sai lệch tinh vi (typosquatting như `vietcombank-login.xyz`) và hỏi dấu hiệu bất thường.
- **Dạng 2.3: Xử lý sự cố an toàn thông tin và phòng vệ nhiều lớp (VD).** Dấu hiệu nhận biết là tình huống máy bị nhiễm mã độc hoặc tài khoản có dấu hiệu bị chiếm quyền, yêu cầu sắp xếp thứ tự hành động ứng cứu đúng (ngắt mạng trước, đổi mật khẩu trên thiết bị sạch, quét mã độc, khôi phục bản sao lưu).

### Dạng 3: Đạo đức, bản quyền và pháp luật trong môi trường số
- **Dạng 3.1: Nhận diện vi phạm quyền tác giả và bản quyền số (NB/TH).** Dấu hiệu nhận biết là tình huống sao chép bài viết, nhạc, phần mềm bẻ khóa, xóa watermark ảnh hoặc dùng tài nguyên không ghi nguồn theo giấy phép Creative Commons.
- **Dạng 3.2: Phân tích tình huống pháp luật về an ninh mạng và dữ liệu cá nhân (TH/VD).** Dấu hiệu nhận biết là câu hỏi Đúng/Sai về hành vi tung tin giả, bôi nhọ danh dự (cyberbullying), công khai số điện thoại và địa chỉ người khác (doxxing), hoặc mua bán dữ liệu cá nhân.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán tình huống khó (dạng Phần II Đúng/Sai hoặc phân tích kịch bản thực tế): **Một học sinh nhận được email tự xưng từ phòng đào tạo gửi kèm tệp `LichThi_2025.pdf.exe` và một đường dẫn `https://portal-truonghoc.vn.login-verify.net/dangnhap` yêu cầu nhập mật khẩu tài khoản Google để xem điểm. Ngay sau khi tải tệp về và chạy trên máy tính phòng thực hành nối mạng LAN, nhiều máy khác trong phòng bắt đầu xuất hiện màn hình đòi tiền chuộc và không mở được tệp bài tập.**

### Cách 1: Phân tích theo ma trận dấu hiệu kỹ thuật (URL, phần mở rộng tệp, hành vi lây lan)
- **Các bước thực hiện.**
  1. Kiểm tra tên miền gốc (root domain) bằng cách đọc từ dấu `/` đầu tiên sau giao thức ngược sang trái qua hai nhãn cuối: `login-verify.net` mới là máy chủ thật, còn `portal-truonghoc.vn` chỉ là tên miền phụ giả mạo.
  2. Kiểm tra phần mở rộng thực tế sau dấu chấm cuối cùng: `.exe` là tệp thực thi Windows, phần `.pdf` phía trước chỉ để đánh lừa khi hệ điều hành ẩn đuôi tệp mặc định.
  3. Đối chiếu cơ chế tấn công kép: giả mạo lừa đảo để đánh cắp mật khẩu (Phishing) kết hợp mã độc ngụy trang (Trojan) có mang thành phần tự lây qua LAN (Worm) và mã hóa dữ liệu tống tiền (Ransomware).
- **Khi nào dùng.** Khi làm các câu hỏi phân tích kịch bản an ninh mạng chi tiết hoặc câu hỏi Phần II Đúng/Sai nhiều ý.
- **Ưu điểm.** Chỉ ra bằng chứng kỹ thuật không thể chối cãi, không trả lời dựa trên cảm tính.
- **Giới hạn dễ sai.** Học sinh thường thấy tiền tố `https://` có biểu tượng ổ khóa nên vội kết luận trang web an toàn. Thực tế `https://` chỉ chứng tỏ kết nối giữa trình duyệt và máy chủ kẻ tấn công được mã hóa, không chứng minh chủ sở hữu trang web đáng tin cậy.

### Cách 2: Phân tích theo chuỗi ứng cứu sự cố (Containment, Eradication, Recovery)
- **Các bước thực hiện.**
  1. Cô lập ngay máy nhiễm khỏi mạng LAN (rút cáp mạng, tắt Wi-Fi) để cắt đường lây lan của Worm/Ransomware sang máy chủ và các máy khác.
  2. Không vội tắt nguồn đột ngột nếu cần điều tra hoặc không trả tiền chuộc (trả tiền không đảm bảo lấy lại khóa giải mã).
  3. Dùng một thiết bị sạch khác để đổi mật khẩu và bật xác thực hai yếu tố (2FA) nếu lỡ nhập mật khẩu vào trang Phishing.
  4. Cài lại hệ điều hành sạch và phục hồi dữ liệu từ bản sao lưu ngoại tuyến (offline backup).
- **Khi nào dùng.** Khi đề bài hỏi thứ tự ưu tiên xử lý sự cố hoặc đánh giá phương án ứng phó nào hợp lý nhất.
- **Ưu điểm.** Tư duy có hệ thống, tránh phản ứng sai làm sự cố lan rộng (như cắm USB chứa bản sao lưu trực tiếp vào máy đang nhiễm mã độc khiến bản sao lưu cũng bị mã hóa).
- **Giới hạn dễ sai.** Nhầm bước "quét diệt virus ngay trên máy đang cắm mạng" trước bước "ngắt kết nối mạng".

## 4. Các bẫy đề thi kinh điển

1. **Bẫy biểu tượng ổ khóa HTTPS.** Câu hỏi hay đưa mệnh đề "Mọi trang web bắt đầu bằng `https://` đều là trang web chính thống và an toàn tuyệt đối". Mệnh đề này **Sai**, vì kẻ lừa đảo dễ dàng đăng ký chứng chỉ SSL miễn phí cho tên miền giả mạo.
2. **Bẫy quyền sở hữu Internet.** Mệnh đề "Internet thuộc quyền sở hữu và quản lý tập trung của một tổ chức duy nhất tại Hoa Kỳ" là **Sai**. Internet là mạng của các mạng, không thuộc sở hữu của bất kỳ cá nhân, tổ chức hay quốc gia nào; các tổ chức như ICANN hay IETF chỉ điều phối tên miền và chuẩn giao thức.
3. **Nhầm lẫn Virus và Worm.** Virus bắt buộc phải bám vào một tệp hoặc chương trình vật chủ và cần hành động người dùng kích hoạt mới lây lan. Worm (sâu máy tính) là chương trình độc lập có thể tự động nhân bản và lan truyền qua lỗ hổng mạng mà không cần tệp vật chủ.
4. **Bẫy "miễn phí nghĩa là không có bản quyền".** Nhiều học sinh chọn sai khi gặp câu hỏi về tải nhạc, ảnh đăng công khai trên mạng hoặc phần mềm miễn phí (Freeware). Tác phẩm đăng công khai trên Internet vẫn được bảo hộ quyền tác giả mặc định trừ khi tác giả gắn giấy phép cho phép sử dụng lại (như Creative Commons CC0/CC-BY) hoặc hết thời hạn bảo hộ.
5. **Nhầm lẫn giữa điện toán đám mây và ổ đĩa gắn ngoài / lưu trữ cục bộ.** Lưu tệp trên máy chủ nội bộ trong phòng máy trường học thuộc về mạng LAN nội bộ (hoặc đám mây riêng nếu có hạ tầng ảo hóa cung cấp dịch vụ tự phục vụ), không đồng nhất với dịch vụ đám mây công cộng qua Internet.
6. **Bẫy cấu trúc tên miền con (Subdomain spoofing).** Đề ghi `https://bo-gddt.gov.vn.xacnhan.com`. Học sinh nhìn thoáng phần đầu tưởng trang chính phủ, bỏ qua phần tên miền chính `xacnhan.com` ở cuối.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Thẻ mô phỏng phân tích URL và Email thật giả (Phishing Anatomy).** Trình bày nguyên mẫu một email hoặc thanh địa chỉ trình duyệt có các điểm nóng (hotspot) giải thích từng thành phần: giao thức, tên miền phụ, tên miền gốc, đường dẫn và đuôi tệp đính kèm.
2. **Bảng đối chiếu 2 chiều có tiêu chí cố định.** Luôn dùng bảng so sánh LAN vs Internet (4 tiêu chí), Virus vs Worm vs Trojan vs Ransomware (Vật chủ, Tự nhân bản, Cách ngụy trang, Hậu quả), và SaaS vs PaaS vs IaaS (Người dùng quản lý gì, Nhà cung cấp quản lý gì, Ví dụ quen thuộc).
3. **Cây quyết định xử lý tình huống đạo đức và pháp luật.** Dẫn học sinh qua 3 câu hỏi trước khi chia sẻ hoặc tải tài nguyên: Ai là tác giả và giấy phép là gì, Thông tin này có chứa dữ liệu riêng tư của người khác không, Thông tin đã được kiểm chứng từ nguồn tin cậy chưa.
4. **Hộp tình huống Đúng/Sai gắn đời sống học đường.** Mỗi bài học kết thúc bằng 1 kịch bản 4 ý (chẩn đoán nguyên nhân, đánh giá rủi ro, chọn biện pháp phòng ngừa, nhận định pháp lý) mô phỏng đúng nhịp đọc Phần II đề thi THPT.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table và Alert Callouts (`ComarkMarkdownRenderer`).** Đủ tốt cho bảng so sánh LAN/Internet, bảng phân loại mã độc và hộp cảnh báo luật an ninh mạng.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Rất phù hợp dùng ngay cho bài tập kéo thả phân loại dịch vụ SaaS/PaaS/IaaS, phân loại Virus/Worm/Trojan/Ransomware, hoặc phân loại Hành vi hợp pháp vs Vi phạm bản quyền.
- **`cs-graph` (`stem-blocks.ts`).** Có thể vẽ tạm sơ đồ kết nối tĩnh giữa các nút mạng cơ bản, nhưng hạn chế lớn là tất cả các nút đều là hình tròn đơn điệu, không phân biệt được Router, Switch, Máy chủ, Đám mây hay Thiết bị IoT.

### Các khối cần xây mới hoặc nâng cấp
- **`url-phishing-inspector` [Ưu tiên P0, Xây mới].** Khối phân tích cấu trúc URL và email tương tác: tự động tô màu tách biệt `scheme`, `subdomain`, `registrable domain`, `path`, `file extension` và cho học sinh bấm chọn vùng nghi vấn giả mạo để nhận phản hồi tức thì.

```url-phishing-inspector
{
  "url": "https://portal-truonghoc.vn.login-verify.net/tai-lieu/LichThi.pdf.exe",
  "highlights": [
    { "part": "scheme", "value": "https://", "verdict": "neutral", "note": "HTTPS chỉ mã hóa đường truyền, không bảo chứng trang chính thống." },
    { "part": "subdomain", "value": "portal-truonghoc.vn", "verdict": "trap", "note": "Tên miền phụ giả mạo thương hiệu trường học." },
    { "part": "rootDomain", "value": "login-verify.net", "verdict": "danger", "note": "Tên miền thực sự sở hữu trang web này." },
    { "part": "extension", "value": ".exe", "verdict": "danger", "note": "Tệp thực thi giả dạng tài liệu PDF." }
  ]
}
```

- **`network-topology` [Ưu tiên P1, Xây mới hoặc nâng cấp `cs-graph`].** Bổ sung thuộc tính `deviceType` (`router`, `switch`, `ap`, `server`, `pc`, `iot-sensor`, `cloud`) và vùng bao (`zone: "LAN" | "Internet"`) để phân tách trực quan mạng nội bộ, nhà cung cấp ISP và dịch vụ đám mây.

```network-topology
{
  "zones": [
    { "id": "lan", "label": "Mạng LAN trường học", "nodes": ["pc1", "pc2", "sw1", "r1"] },
    { "id": "inet", "label": "Internet và Đám mây", "nodes": ["isp", "cloud"] }
  ],
  "nodes": [
    { "id": "pc1", "type": "pc", "label": "Máy trạm 1" },
    { "id": "pc2", "type": "pc", "label": "Máy trạm 2" },
    { "id": "sw1", "type": "switch", "label": "Switch" },
    { "id": "r1", "type": "router", "label": "Router/Modem" },
    { "id": "isp", "type": "router", "label": "ISP" },
    { "id": "cloud", "type": "cloud", "label": "Google Drive (SaaS)" }
  ],
  "links": [
    { "from": "pc1", "to": "sw1", "medium": "ethernet" },
    { "from": "pc2", "to": "sw1", "medium": "ethernet" },
    { "from": "sw1", "to": "r1", "medium": "ethernet" },
    { "from": "r1", "to": "isp", "medium": "fiber" },
    { "from": "isp", "to": "cloud", "medium": "wan" }
  ]
}
```

- **`::scenario-decision` [Ưu tiên P1, Xây mới].** Khối tình huống rẽ nhánh 2 đến 3 bước giúp học sinh chọn hành động ứng phó khi gặp mã độc hoặc vi phạm bản quyền, xem hậu quả trực tiếp của lựa chọn sai trước khi chốt quy trình đúng.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Nhóm câu hỏi nhận diện khái niệm (NB, 45%).** Phân biệt LAN và Internet, nhận diện dịch vụ đám mây, nêu tên thiết bị IoT, nhận biết các hành vi bị cấm trên không gian mạng.
- **Nhóm câu hỏi phân loại và so sánh (TH, 35%).** Phân biệt Virus/Worm/Trojan/Ransomware, xác định quyền tác giả đối với phần mềm và tác phẩm số, nhận diện dấu hiệu lừa đảo trực tuyến.
- **Nhóm câu hỏi xử lý tình huống tích hợp (VD, 20%).** Đọc kịch bản sự cố an toàn thông tin (4 ý Đúng/Sai) để đánh giá nguyên nhân, rủi ro và thứ tự xử lý an toàn.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học.** Chủ đề này đóng góp trực tiếp 3 đến 4 câu ở Phần I (đặc biệt về ứng xử nhân văn, tuân thủ pháp luật, phòng tránh lừa đảo, điện toán đám mây) và làm nền tảng cho câu hỏi chung về Mạng máy tính ở lớp 12.
- **Kỳ thi ĐGNL (HSA, V-ACT, TSA).** Đôi khi xuất hiện dưới dạng câu hỏi lý luận xã hội số, an ninh thông tin hoặc đánh giá tính xác thực của nguồn tin kỹ thuật số.
- **Kỳ thi HSG Tin học.** Không thi trực tiếp lý thuyết chủ đề này, nhưng tư duy về luồng dữ liệu qua mạng là tiền đề cho học sinh chuyên khi làm quen với an toàn thông tin (CTF cơ bản).

## 8. Những điểm có thể đang bỏ sót

1. **Quá lý thuyết suông về pháp luật, thiếu trích dẫn tình huống cập nhật tại Việt Nam.** Nếu bài học chỉ liệt kê khô khan các điều luật năm 2018 mà không cập nhật các thủ đoạn mới (giả giọng nói/khuôn mặt Deepfake, lừa cài ứng dụng `.apk` giả mạo VNeID trên Android, đánh cắp OTP), học sinh sẽ học thuộc lòng đối phó mà không phòng vệ được ngoài đời thực.
2. **Cảnh báo bảo mật khi nhúng mẫu URL lừa đảo trong bài học Markdown.** `ComarkMarkdownRenderer` bật plugin `linkify`. Nếu tác giả viết một URL giả mạo mẫu trực tiếp trong văn bản thường, `linkify` có thể tự động biến nó thành thẻ `<a>` bấm được. Hệ thống cần quy định bắt buộc bọc URL ví dụ trong backtick hoặc khối `url-phishing-inspector` và dùng tên miền chuẩn dành riêng cho tài liệu (`example.com`, `example.vn`) theo RFC 2606.
3. **Thiếu ranh giới rõ giữa An toàn thông tin lớp 10 và Giao thức mạng lớp 12.** Nhiều giáo án nhồi nhét địa chỉ IPv4, Subnet Mask, MAC, TCP/IP xuống lớp 10 khiến học sinh quá tải, hoặc ngược lại ở lớp 10 dạy quá sơ sài khiến lên lớp 12 không hình dung được vì sao LAN cần Router mới ra Internet. Cần gắn thẻ `prerequisite-chip` liên kết mạch kiến thức 10 lên 12.
4. **Bỏ sót giấy phép Creative Commons và quyền trích dẫn trong học tập.** Học sinh lớp 10 rất cần biết 4 ký hiệu cơ bản (BY, NC, ND, SA) khi làm bài thuyết trình và dự án số ở các môn học khác, đồng thời đây là nguồn câu hỏi vận dụng rất hay cho đề THPT.
5. **Khả năng đọc nhanh trên di động cho tình huống dài.** Các bài tập phân tích email lừa đảo thường nhiều chữ. Cần thiết kế thẻ khung giao diện email thu gọn sạch sẽ, cuộn độc lập và không phóng vỡ bố cục trên màn hình 375px.
