---
topicId: inf-10-02-mang-may-tinh-va-an-toan-thong-tin
subject: informatics
grade: 10
chapterNumber: 2
title: Mạng máy tính, Internet và an toàn thông tin
gdpt2018Textbooks:
  - "Kết nối tri thức với cuộc sống (Chủ đề 2: Mạng máy tính và Internet; Chủ đề 3: Đạo đức, pháp luật và văn hóa trong môi trường số)"
  - "Chân trời sáng tạo (Chủ đề B: Mạng máy tính và Internet; Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số)"
  - "Cánh diều (Chủ đề B: Mạng máy tính và Internet; Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số)"
examWeight: "THPT Tin học: 10-14% (3-4 câu Phần I về LAN/Internet, điện toán đám mây, IoT, an toàn số và luật sở hữu trí tuệ/an ninh mạng)"
estimatedStudyHours: 9
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
unlocks:
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
  - inf-12-03-tao-trang-web-html-va-css
---

# Chương 2: Mạng máy tính, Internet và an toàn thông tin

## 1. Bắt đầu nhẹ nhàng: Internet thực chất là gì và vì sao em cần hiểu luật chơi của nó?

Mỗi ngày em mở điện thoại nhắn tin, lưu bài tập lên Google Drive hay kết nối Wi-Fi ở trường mà không cần để ý đến dây cáp hay máy chủ. Nhưng chính sự tiện lợi đó dễ khiến nhiều bạn nghĩ Internet là một "đám mây" vô hình không ai quản lý và mọi thứ miễn phí trên đó đều có thể tải về tùy ý. Tin vui là kiến thức Chương 2 không bắt em học thuộc lòng những giao thức kỹ thuật khô khan; chương này chỉ giúp em nhìn rõ **mạng máy tính kết nối nhau ra sao** và **làm thế nào để tự bảo vệ mình cũng như tôn trọng người khác trên mạng**.

Hãy thử hình dung theo những cảnh quen thuộc trong đời sống:

- **LAN và Internet giống như liên lạc nội bộ chung cư và mạng bưu điện toàn cầu.** Trong một khu chung cư, cư dân gửi đồ cho nhau trực tiếp qua bảo vệ mà không cần ra đường lớn, đó là mạng cục bộ (**LAN**). Khi muốn gửi thư đi tỉnh khác hay nước ngoài, bưu kiện phải đi qua mạng lưới bưu điện liên kết toàn cầu không thuộc sở hữu của riêng ai, đó là **Internet**.
- **Điện toán đám mây (Cloud Computing) giống như dùng lưới điện quốc gia.** Thay vì tự mua máy phát điện đặt trong nhà (tự mua máy chủ tốn kém), em dùng điện từ lưới chung và dùng bao nhiêu trả bấy nhiêu.
- **Phần mềm độc hại và lừa đảo giống như kẻ giả danh giao hàng.** Kẻ xấu có thể đóng giả nhân viên ngân hàng gửi đường dẫn giả để xin mật khẩu, hoặc giấu mã độc bên trong món quà "phần mềm miễn phí" để lẻn vào nhà.

Từ nền tảng chung ở lớp 10, nếu sau này em chọn định hướng **Khoa học máy tính (CS)**, sự phân biệt giữa LAN, Internet và cơ chế lây lan của mã độc sẽ nối thẳng lên tầng giao vận và giao thức TCP/IP ở lớp 12. Nếu em chọn định hướng **Tin học ứng dụng (ICT)**, em sẽ đi sâu hơn vào mô hình dịch vụ đám mây (SaaS, PaaS, IaaS), bảo vệ tài khoản bằng xác thực hai lớp (2FA), sao lưu dữ liệu và thực hành đúng chuẩn mực bản quyền số.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều dạy chung mạch kiến thức về mạng và an toàn thông tin, chỉ khác cách sắp xếp ví dụ:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách rõ Chủ đề 2 (LAN, Internet, Cloud, IoT, phòng chống phần mềm độc hại) và Chủ đề 3 (Đạo đức, pháp luật, bản quyền và ứng xử văn hóa số).
- **Chân trời sáng tạo (CTST):** Đưa nhiều tình huống thực hành kiểm tra đường dẫn giả mạo, nhận diện giấy phép tài nguyên số trên Internet và đánh giá tác động xã hội của mạng máy tính.
- **Cánh diều (CD):** Nhấn mạnh bảng so sánh mạng LAN với Internet qua 4 tiêu chí (quy mô địa lý, phương thức kết nối, quyền sở hữu, tốc độ và chi phí) cùng các hành vi bị nghiêm cấm theo Luật An ninh mạng.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Thay vì học thuộc mẹo từng câu chữ, em hãy đọc phần gốc vấn đề để hiểu bản chất kỹ thuật và pháp lý đằng sau mỗi khái niệm, sau đó thử sức qua ba ví dụ từ cơ bản đến tình huống tổng hợp chuẩn đề thi.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Mạng LAN, Internet, Cloud và IoT" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn không bao giờ nhầm giữa LAN, Internet, Cloud và IoT, em hãy nhìn vào **phạm vi kết nối** và **ai là người vận hành**:

1. **Mạng LAN** kết nối các thiết bị trong phạm vi hẹp (phòng máy, tòa nhà, gia đình) thuộc quyền quản lý của một cá nhân hay tổ chức cụ thể, giao tiếp nhanh qua cáp mạng hoặc Wi-Fi nội bộ.
2. **Internet** là mạng của các mạng trên quy mô toàn cầu, kết nối thông qua nhà cung cấp dịch vụ (ISP) và hoàn toàn **không thuộc quyền sở hữu của bất kỳ quốc gia hay tổ chức đơn lẻ nào**.
3. **Điện toán đám mây (Cloud)** là mô hình cho thuê tài nguyên tính toán qua Internet. Nếu em dùng trực tiếp ứng dụng hoàn chỉnh trên trình duyệt (như Google Docs, Canva), đó là **SaaS** (Phần mềm như một dịch vụ). Nếu lập trình viên thuê môi trường sẵn sàng để chạy mã nguồn, đó là **PaaS**. Nếu thuê hẳn máy chủ ảo hay ổ lưu trữ thô, đó là **IaaS**.
4. **Internet vạn vật (IoT)** là mạng lưới các đồ vật thường ngày được gắn cảm biến và kết nối mạng để tự thu thập dữ liệu, trao đổi thông tin và điều khiển từ xa (như hệ thống tưới tiêu thông minh, đồng hồ đo nhịp tim).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Phòng thực hành Tin học có 30 máy tính nối dây tới một thiết bị Switch trung tâm và chia sẻ chung một máy in đặt ở góc phòng, chưa kết nối với nhà mạng bên ngoài. Hệ thống đó là mạng LAN hay Internet? Nếu máy in vẫn in được bài từ 30 máy khi cáp quang ra ngoài bị đứt thì điều đó chứng tỏ tính chất gì?

**Cùng nghĩ trước khi làm.** Hãy kiểm tra phạm vi địa lý của 30 máy tính và xem luồng dữ liệu in ấn có cần đi ra khỏi tòa nhà không.

:::step-walkthrough
::step{number="1" title="Xác định loại mạng dựa vào phạm vi và quyền quản lý"}
30 máy tính và máy in nằm gói gọn trong một phòng học, kết nối trực tiếp qua Switch nội bộ và thuộc quản lý của nhà trường, nên đây là **mạng LAN** (mạng cục bộ).
::
::step{number="2" title="Giải thích khả năng hoạt động độc lập"}
Việc vẫn in được tài liệu khi mất kết nối ra ngoài chứng tỏ mạng LAN vận hành độc lập trong phạm vi nội bộ để chia sẻ tài nguyên cục bộ (tệp, máy in), không bắt buộc phải có Internet mới liên lạc được giữa các máy trong cùng LAN.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trang trại trồng rau sạch lắp đặt các cảm biến độ ẩm đất gửi số liệu mỗi 10 phút lên ứng dụng quản lý đặt trên máy chủ đám mây, đồng thời tự động bật máy bơm khi đất khô. Nhân viên nông trại xem báo cáo hàng ngày qua trình duyệt web bằng Google Sheets. Hãy chỉ ra thành phần thuộc IoT và thành phần thuộc dịch vụ SaaS của điện toán đám mây.

:::step-walkthrough
::step{number="1" title="Nhận diện hệ thống IoT"}
Hệ thống gồm các cảm biến độ ẩm (thu nhận dữ liệu môi trường), bộ truyền mạng gửi số liệu và cơ cấu tự động bật/tắt máy bơm tạo thành một hệ thống **Internet vạn vật (IoT)** vì kết nối các thiết bị vật lý để giám sát và điều khiển tự động.
::
::step{number="2" title="Nhận diện mô hình dịch vụ đám mây SaaS"}
Google Sheets là phần mềm bảng tính chạy hoàn toàn trên trình duyệt qua Internet; người dùng chỉ việc mở lên sử dụng mà không cần cài đặt hay tự quản trị máy chủ. Đó là điển hình của **SaaS** (Software as a Service).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Lưu bài tập lên máy chủ nội bộ trong phòng máy trường học có phải là dùng đám mây công cộng không?"}
Không. Lưu trên máy chủ nội bộ qua mạng LAN của trường là lưu trữ cục bộ nội bộ, khác với dịch vụ đám mây công cộng truy cập qua Internet (như Google Drive hay OneDrive) vốn cung cấp tài nguyên co giãn mọi lúc mọi nơi.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Trường THPT A thiết lập hệ thống mạng gồm mạng nội bộ kết nối 40 máy tính phòng máy qua Switch đến Router, từ Router đi ra ngoài qua nhà cung cấp dịch vụ ISP để sử dụng phần mềm quản lý điểm trực tuyến. Xét tính đúng sai của bốn nhận định sau:

- a) Router đóng vai trò cầu nối giúp các gói tin từ mạng LAN nội bộ của trường đi ra mạng Internet bên ngoài.
- b) Phần mềm quản lý điểm chạy trên trình duyệt web thuộc loại dịch vụ hạ tầng IaaS.
- c) Internet là mạng toàn cầu được điều hành tập trung và thuộc sở hữu độc quyền của một cơ quan tại Hoa Kỳ.
- d) Khi chuyển dữ liệu sao lưu lên dịch vụ lưu trữ đám mây uy tín, dữ liệu vẫn an toàn ngay cả khi ổ cứng máy tính ở phòng thực hành bị hỏng vật lý.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra trực tiếp theo từng khái niệm"}
- Ý a) Đúng. Trong mô hình kết nối mạng, Switch gom kết nối trong LAN, còn Router định tuyến gói tin giữa LAN và mạng ngoài thông qua ISP.
- Ý b) Sai. Phần mềm hoàn chỉnh dùng ngay trên trình duyệt cho người dùng cuối là **SaaS**, không phải IaaS (cho thuê máy chủ ảo, ổ đĩa hạ tầng).
- Ý c) Sai. Internet không thuộc sở hữu của riêng cá nhân, tổ chức hay quốc gia nào; các tổ chức quốc tế như ICANN hay IETF chỉ điều phối tên miền và chuẩn kỹ thuật chung.
- Ý d) Đúng. Dữ liệu trên đám mây được lưu phân tán tại các trung tâm dữ liệu chuyên biệt, không phụ thuộc vào phần cứng cục bộ của một máy cá nhân.
::
::method-tab{title="Góc nhìn 2: Rà soát các từ khóa dễ đánh lừa"}
Khi đọc nhanh câu Đúng/Sai, hãy cảnh giác với ba từ khóa xuất hiện trong bài:
- Ở ý b), thấy "trên trình duyệt web" thì người dùng cuối chỉ chạm tới phần mềm hoàn chỉnh (Software $\to$ SaaS), không chạm tới phần cứng hạ tầng (Infrastructure $\to$ IaaS).
- Ở ý c), cụm từ "sở hữu độc quyền" luôn sai với bản chất phi tập trung của Internet.
- Ở ý d), tách biệt được nơi lưu trữ cục bộ (ổ cứng tại chỗ) với nơi lưu trữ từ xa (đám mây) giúp kết luận ngay lợi ích dự phòng rủi ro phần cứng.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Nhận diện mã độc và lừa đảo trực tuyến" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Để phân biệt đúng các loại phần mềm độc hại mà không cần đoán mò, em hãy đặt đúng hai câu hỏi: **Nó tự chui vào máy bằng cách nào?** và **Sau khi vào rồi nó làm gì?**

1. **Virus** giống như ký sinh trùng: bắt buộc phải bám vào một tệp hoặc chương trình sạch (vật chủ) và chỉ lây lan khi người dùng mở tệp đó.
2. **Worm (Sâu máy tính)** là chương trình độc lập: tự động tìm lỗ hổng mạng để nhân bản sang máy khác mà **không cần tệp vật chủ** hay người dùng bấm mở.
3. **Trojan (Ngựa thành Troy)** đánh lừa tâm lý: đóng giả làm phần mềm hữu ích (game miễn phí, công cụ bẻ khóa) để người dùng tự tay cài vào, bên trong mở cửa hậu đánh cắp thông tin.
4. **Ransomware (Mã độc tống tiền)** khóa hoặc mã hóa toàn bộ dữ liệu trên máy rồi hiện bảng đòi tiền chuộc để đổi lấy khóa giải mã.
5. **Phishing (Lừa đảo giả mạo)** không tấn công trực tiếp vào lỗ hổng phần mềm mà đánh vào sự mất cảnh giác của con người bằng tin nhắn, email hoặc trang web có giao diện và tên miền gần giống hệt trang thật.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một buổi sáng, toàn bộ máy tính trong văn phòng đang nối cùng mạng LAN đột ngột bị chậm rì dù nhân viên không hề chia sẻ USB hay gửi tệp đính kèm nào cho nhau. Kiểm tra lưu lượng mạng thấy hàng loạt gói tin quét cổng đang tự động lan truyền từ máy này sang máy khác. Đây là đặc trưng của loại mã độc nào?

**Cùng nghĩ trước khi làm.** Chú ý chi tiết "không cần tệp vật chủ, không cần thao tác chia sẻ tệp của người dùng nhưng vẫn tự lây lan khắp mạng LAN".

:::step-walkthrough
::step{number="1" title="Đối chiếu cơ chế lây lan"}
Virus cần bám vào một tệp vật chủ và cần người dùng mở tệp mới lây. Trojan ngụy trang thành ứng dụng để lừa người dùng tự cài.
::
::step{number="2" title="Chốt loại mã độc phù hợp"}
Chỉ có **Worm (Sâu máy tính)** có khả năng tồn tại độc lập, tự động quét lỗ hổng kết nối mạng và tự nhân bản hàng loạt sang các máy khác trong mạng LAN.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Em nhận được tin nhắn chứa đường dẫn `https://cong-hocsinh.edu.vn.xacminh-hoso.example/login` báo phải đăng nhập ngay để không bị khóa tài khoản. Thấy có biểu tượng ổ khóa `https://` và chữ `edu.vn` ở đầu, nhiều bạn cho rằng đây là trang chính thức của ngành giáo dục. Nhận định đó đúng hay sai, vì sao?

:::step-walkthrough
::step{number="1" title="Đọc tên miền gốc từ dấu gạch chéo đầu tiên ngược sang trái"}
Bỏ qua phần giao thức `https://` và phần đường dẫn `/login`. Phần tên miền đầy đủ là `cong-hocsinh.edu.vn.xacminh-hoso.example`.
Hai nhãn cuối cùng sát dấu `/` là `xacminh-hoso.example` mới là **tên miền chính** thuộc quyền sở hữu của người lập trang web; cụm `cong-hocsinh.edu.vn` phía trước chỉ là tên miền phụ (subdomain) do kẻ lừa đảo tự viết thêm để đánh lừa mắt nhìn.
::
::step{number="2" title="Giải thích ý nghĩa thực của ổ khóa HTTPS"}
Giao thức `https://` chỉ đảm bảo kết nối giữa trình duyệt của em và máy chủ của kẻ tấn công được **mã hóa trên đường truyền** để người thứ ba không nghe lén được, chứ hoàn toàn không chứng minh chủ sở hữu trang web là cơ quan chính thống. Kẻ xấu có thể đăng ký chứng chỉ bảo mật cho tên miền giả trong vài phút.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tệp đính kèm tên `DanhSachDiem.pdf.exe` thực chất là tệp gì?"}
Tên tệp được phân định loại bởi phần mở rộng sau dấu chấm cuối cùng. Ở đây phần mở rộng thực sự là `.exe` (chương trình thực thi trên Windows có thể chứa mã độc Trojan), còn chữ `.pdf` đứng trước chỉ để đánh lừa người dùng khi hệ điều hành ẩn phần đuôi mở rộng mặc định.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một học sinh nhận được email tự xưng phòng đào tạo gửi kèm tệp `LichThi_2025.pdf.exe` và đường dẫn `https://portal-truonghoc.vn.login-verify.example/dangnhap` yêu cầu nhập mật khẩu tài khoản Google để xem điểm. Ngay sau khi tải tệp về và chạy trên máy tính phòng thực hành nối mạng LAN, nhiều máy khác trong phòng bắt đầu xuất hiện màn hình đòi tiền chuộc và không mở được tệp bài tập. Hãy phân tích cơ chế tấn công kép đã xảy ra và xác định quy trình ứng cứu đúng thứ tự.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích dấu hiệu kỹ thuật của chuỗi tấn công"}
Sự cố trên là một cuộc tấn công phối hợp gồm ba mắt xích rõ rệt:
1. **Lừa đảo đánh cắp thông tin (Phishing):** Đường dẫn có tên miền thật là `login-verify.example`, giả mạo tên miền phụ `portal-truonghoc.vn` cùng giao diện đăng nhập Google để lấy cắp mật khẩu.
2. **Ngụy trang phát tán (Trojan):** Tệp `LichThi_2025.pdf.exe` giả dạng tài liệu PDF nhưng thực chất là tệp thực thi `.exe` lừa học sinh tự tay kích hoạt.
3. **Lây lan và tống tiền (Worm + Ransomware):** Sau khi kích hoạt, mã độc lợi dụng kết nối mạng LAN để tự lây sang các máy khác (hành vi Worm) và mã hóa tệp bài tập đòi tiền chuộc (hành vi Ransomware).
::
::method-tab{title="Góc nhìn 2: Xác định chuỗi hành động ứng cứu chuẩn"}
Khi sự cố đã xảy ra, thứ tự xử lý bắt buộc đi từ **cô lập** đến **khắc phục** và **phục hồi**:
1. **Ngắt kết nối mạng ngay lập tức** (rút dây LAN, tắt Wi-Fi trên các máy nghi nhiễm) để chặn đứng đường lây lan sang máy chủ và các phòng máy khác. Không cắm USB chứa bản sao lưu vào máy đang nhiễm kẻo lây ngược sang bản sao lưu.
2. **Đổi mật khẩu trên một thiết bị sạch khác** và bật xác thực hai yếu tố (2FA) cho tài khoản Google vừa nhập vào trang giả mạo.
3. **Không trả tiền chuộc** (không có gì đảm bảo kẻ xấu sẽ trả khóa giải mã), tiến hành quét xử lý hoặc cài lại hệ điều hành sạch rồi khôi phục dữ liệu từ bản sao lưu ngoại tuyến.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đạo đức, bản quyền số và pháp luật mạng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Không gian mạng không phải là "vùng vô luật". Mọi hành vi sao chép, chia sẻ hay bình luận trực tuyến đều chịu sự điều chỉnh của **quyền tác giả** và **pháp luật về an ninh mạng, bảo vệ dữ liệu cá nhân**.

1. **Tác phẩm đăng công khai trên mạng vẫn có bản quyền mặc định.** Miễn phí xem hoặc tải về (Freeware) không đồng nghĩa với việc được phép chỉnh sửa, xóa tên tác giả hay đem đi kinh doanh. Muốn sử dụng hợp pháp cần xin phép hoặc tuân thủ đúng giấy phép mở mà tác giả gắn kèm (như **Creative Commons**: `BY` là phải ghi nguồn, `NC` là phi thương mại, `ND` là không sửa đổi, `SA` là chia sẻ tương tự).
2. **Dữ liệu cá nhân là tài sản được bảo vệ.** Tự ý đăng ảnh nhạy cảm, công khai số điện thoại, địa chỉ nhà của người khác (doxxing), tung tin sai sự thật hay xúc phạm danh dự đều là hành vi vi phạm đạo đức và pháp luật.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Khi làm bài thuyết trình cho môn Lịch sử, Minh lên mạng tìm được một bức ảnh đẹp có gắn dấu bản quyền (watermark) mờ ở góc. Minh dùng phần mềm chỉnh sửa cắt bỏ phần dấu bản quyền đó đi rồi đưa vào bài và ghi "Ảnh tự sưu tầm". Hành vi của Minh có đúng về mặt bản quyền và đạo đức số không?

**Cùng nghĩ trước khi làm.** Việc tự ý xóa dấu nhận diện tác giả và không ghi nguồn ảnh hưởng thế nào tới quyền nhân thân của người sáng tạo?

:::step-walkthrough
::step{number="1" title="Đánh giá hành vi cắt xóa watermark"}
Hành vi cắt bỏ dấu bản quyền là **sai**, vì nó cố tình che giấu thông tin quản lý quyền tác giả đối với tác phẩm số.
::
::step{number="2" title="Đề xuất cách làm đúng chuẩn"}
Minh nên tìm các kho ảnh có giấy phép mở (như Creative Commons CC0/CC-BY) hoặc liên hệ xin phép tác giả, và luôn ghi rõ nguồn gốc, tên tác giả ở góc trang trình chiếu.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trang web chia sẻ tài nguyên đồ họa gắn nhãn giấy phép `CC BY-NC` cho bộ biểu tượng minh họa. Nhóm học sinh lớp 10 muốn dùng bộ biểu tượng này để thiết kế áp phích tuyên truyền bảo vệ môi trường cho trường (không bán thu tiền) và ghi rõ tên tác giả ở chân áp phích. Nhóm làm vậy có hợp pháp không? Nếu một công ty dùng chính bộ biểu tượng đó in lên áo thun đem bán thì có vi phạm không?

:::step-walkthrough
::step{number="1" title="Giải mã từng ký hiệu trong CC BY-NC"}
- `BY` (Attribution): Phải ghi nhận tên tác giả gốc.
- `NC` (Non-Commercial): Chỉ được sử dụng cho mục đích phi thương mại.
::
::step{number="2" title="Áp dụng vào hai tình huống"}
- Nhóm học sinh dùng làm áp phích phi lợi nhuận cho trường và đã ghi tên tác giả: **hoàn toàn hợp pháp** theo đúng điều khoản `CC BY-NC`.
- Công ty in lên áo bán thu lợi nhuận: **vi phạm điều khoản NC**, trừ khi liên hệ thương lượng mua giấy phép thương mại riêng với tác giả.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phần mềm miễn phí (Freeware) khác gì phần mềm nguồn mở (Open Source)?"}
Freeware cho phép tải và dùng không mất tiền nhưng thường đóng kín mã nguồn và cấm sửa đổi hay phân phối lại. Phần mềm nguồn mở công khai mã nguồn cho phép xem, sửa và chia sẻ lại theo quy định của giấy phép nguồn mở.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Sau một cuộc tranh luận căng thẳng trong nhóm học tập, bạn H. chụp màn hình tin nhắn riêng tư của bạn K., kèm số điện thoại cá nhân và địa chỉ nhà của bạn K. đăng công khai lên trang mạng xã hội kèm lời kêu gọi mọi người vào nhắn tin công kích. Xét tính đúng sai của bốn nhận định sau:

- a) Vì đoạn tin nhắn có liên quan đến bạn H. nên bạn H. có toàn quyền công khai số điện thoại và địa chỉ của bạn K. lên mạng.
- b) Hành vi tung thông tin định danh cá nhân (số điện thoại, địa chỉ) để kêu gọi người khác quấy rối trực tuyến là vi phạm pháp luật về an ninh mạng và bảo vệ dữ liệu cá nhân.
- c) Nếu bạn H. xóa bài đăng sau 10 phút thì hành vi đó không còn gây hậu quả hay rủi ro gì trên không gian mạng nữa.
- d) Khi chứng kiến sự việc, cách ứng xử văn minh và đúng quy định là không chia sẻ lại bài đăng công kích, giữ bằng chứng cần thiết và báo cho người lớn hoặc cơ quan quản lý hỗ trợ.

:::method-compare
::method-tab{title="Góc nhìn 1: Đối chiếu chuẩn mực pháp lý và an toàn số"}
- Ý a) Sai. Số điện thoại và địa chỉ nhà là dữ liệu cá nhân thuộc quyền riêng tư của bạn K., không ai được phép tự ý phát tán công khai khi chưa có sự đồng ý.
- Ý b) Đúng. Hành vi phát tán thông tin riêng tư (doxxing) và kích động bắt nạt qua mạng (cyberbullying) bị nghiêm cấm trong Luật An ninh mạng và quy định bảo vệ dữ liệu cá nhân.
- Ý c) Sai. Dữ liệu số trên mạng có thể bị người khác chụp màn hình, lưu lại và phát tán tiếp chỉ trong vài giây nên dấu vết số vẫn tồn tại dù bài gốc đã xóa.
- Ý d) Đúng. Không tiếp tay lan truyền nội dung tiêu cực và tìm kênh hỗ trợ phù hợp là cách bảo vệ nạn nhân an toàn nhất.
::
::method-tab{title="Góc nhìn 2: Kiểm tra theo 3 câu hỏi trước khi chia sẻ"}
1. **Có dữ liệu riêng tư của người khác không?** Có (số điện thoại, địa chỉ, tin nhắn riêng) $\to$ ý a) chắc chắn sai, ý b) chắc chắn đúng.
2. **Xóa trên mạng có xóa hết dấu vết không?** Không, vì cơ chế sao chép tức thời của môi trường số $\to$ ý c) sai.
3. **Hành động giúp giảm thiệt hại là gì?** Chặn lan truyền và báo kênh có trách nhiệm $\to$ ý d) đúng.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều câu hỏi Chương 2 không khó về tính toán nhưng lại cài những hiểu lầm rất tự nhiên trong thói quen dùng Internet hằng ngày. Em nhớ kiểm tra bốn điểm sau trước khi chốt đáp án.

::trap-alert{title="Vướng 1: Tin tuyệt đối vào biểu tượng ổ khóa HTTPS"}
Nhiều bạn thấy địa chỉ bắt đầu bằng `https://` liền kết luận trang web đó chính thống và an toàn. Thực chất HTTPS chỉ mã hóa đường truyền từ máy em đến máy chủ của trang web đó (kẻ lừa đảo cũng tự tạo ổ khóa cho trang giả mạo được). Cách tự gỡ: luôn đọc tên miền chính nằm ngay trước dấu `/` đầu tiên sau phần tên miền, chứ đừng chỉ nhìn chữ `https://` hay tên miền phụ đứng đầu.
::

::trap-alert{title="Vướng 2: Nghĩ rằng Internet có một ông chủ tập trung"}
Đề thi rất hay hỏi câu kiểu "Internet thuộc quyền sở hữu của một tổ chức tại Mỹ". Câu này luôn **Sai**. Internet là mạng liên kết hàng triệu mạng độc lập trên thế giới, không thuộc sở hữu riêng của quốc gia hay công ty nào; các tổ chức quốc tế chỉ làm nhiệm vụ điều phối tiêu chuẩn kỹ thuật và tên miền chung.
::

::trap-alert{title="Vướng 3: Đánh đồng Virus và Sâu máy tính (Worm)"}
Cả hai đều là phần mềm độc hại nhưng cách lây khác hẳn nhau. **Virus** phải bám vào một tệp hay chương trình vật chủ (giống ký sinh trùng) và chờ người dùng mở tệp đó. **Worm** là chương trình độc lập tự chui qua lỗ hổng mạng để lây từ máy này sang máy khác mà không cần vật chủ.
::

::trap-alert{title="Vướng 4: Nhầm 'miễn phí trên mạng' nghĩa là 'không có bản quyền'"}
Một bài hát nghe miễn phí, một tấm ảnh tải được trên Google hay một phần mềm miễn phí (Freeware) vẫn đang được bảo hộ quyền tác giả mặc định. Em chỉ được tái sử dụng hoặc chỉnh sửa tự do nếu tác phẩm đó hết thời hạn bảo hộ hoặc tác giả gắn giấy phép cho phép rõ ràng (như Creative Commons).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng học liệu tương tác cho Chương 2 Tin học 10.

### Khối Markdown và tương tác cần hỗ trợ

- **Các khối đã có sẵn trong Ahademy:**
  - GFM Table và Alert Callouts (`ComarkMarkdownRenderer`): Dùng cho bảng so sánh LAN vs Internet, bảng phân loại Virus/Worm/Trojan/Ransomware, bảng SaaS/PaaS/IaaS và hộp cảnh báo Luật An ninh mạng.
  - `LogicTileSorterManipulative` (`interactive-lab.ts`): Phù hợp cho bài tập kéo thả phân loại SaaS/PaaS/IaaS, phân loại mã độc hoặc phân loại hành vi hợp pháp vs vi phạm bản quyền.
  - `cs-graph` (`stem-blocks.ts`): Chỉ vẽ được các nút tròn đơn điệu, chưa phân biệt được biểu tượng Router, Switch, Máy chủ, Đám mây và Thiết bị IoT.
- **Các khối cần xây mới hoặc nâng cấp:**
  - **`url-phishing-inspector` [Ưu tiên P0, Xây mới]:** Phân tích cấu trúc URL và email tương tác, tách màu `scheme`, `subdomain`, `rootDomain`, `path`, `extension` và cho học sinh bấm chọn vùng nghi vấn giả mạo.
  - **`network-topology` [Ưu tiên P1, Xây mới hoặc nâng cấp `cs-graph`]:** Bổ sung `deviceType` (`router`, `switch`, `ap`, `server`, `pc`, `iot-sensor`, `cloud`) và vùng bao (`zone: "LAN" | "Internet"`).
  - **`::scenario-decision` [Ưu tiên P1, Xây mới]:** Khối tình huống rẽ nhánh 2 đến 3 bước giúp học sinh thực hành ứng cứu sự cố mã độc và xử lý tình huống bản quyền.

````markdown
```url-phishing-inspector
{
  "url": "https://portal-truonghoc.vn.login-verify.example/tai-lieu/LichThi.pdf.exe",
  "highlights": [
    { "part": "scheme", "value": "https://", "verdict": "neutral", "note": "HTTPS chỉ mã hóa đường truyền, không bảo chứng trang chính thống." },
    { "part": "subdomain", "value": "portal-truonghoc.vn", "verdict": "trap", "note": "Tên miền phụ giả mạo thương hiệu trường học." },
    { "part": "rootDomain", "value": "login-verify.example", "verdict": "danger", "note": "Tên miền thực sự sở hữu trang web này." },
    { "part": "extension", "value": ".exe", "verdict": "danger", "note": "Tệp thực thi giả dạng tài liệu PDF." }
  ]
}
```
````

````markdown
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
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | 3 đến 4 câu Phần I về ứng xử nhân văn, tuân thủ pháp luật, phòng tránh lừa đảo, LAN/Internet, Cloud và IoT | NB đến VD | Hệ điều hành & Phần mềm nguồn mở (lớp 11), Giao thức mạng & HTML/CSS (lớp 12) |
| ĐGNL (HSA, V-ACT, TSA) | Câu hỏi lý luận xã hội số, an ninh thông tin hoặc đánh giá độ tin cậy của nguồn tin số | TH đến VD | Đọc hiểu văn bản khoa học công nghệ |
| HSG Tin học | Tiền đề tư duy luồng dữ liệu qua mạng cho học sinh định hướng an toàn thông tin (CTF cơ bản) | Mở rộng | Kiến trúc mạng và bảo mật ứng dụng |

- **Khung sinh đề biến thể:**
  - **Nhận diện khái niệm (NB, 45%):** Phân biệt LAN và Internet, nhận diện SaaS/PaaS/IaaS, thiết bị IoT, hành vi bị cấm trên mạng.
  - **Phân loại và so sánh (TH, 35%):** Phân biệt Virus/Worm/Trojan/Ransomware, xác định bản quyền và giấy phép Creative Commons, bắt lỗi URL giả mạo.
  - **Xử lý tình huống tích hợp (VD, 20%):** Kịch bản 4 ý Đúng/Sai chẩn đoán nguyên nhân lây lan, đánh giá rủi ro và sắp xếp thứ tự ứng cứu an toàn.

### Điểm mù kỹ thuật cần lưu ý

1. **Cập nhật tình huống an toàn mạng thực tế tại Việt Nam:** Bên cạnh điều luật năm 2018, cần đưa ví dụ cập nhật như giả mạo giọng nói/khuôn mặt (Deepfake), lừa cài tệp `.apk` giả danh ứng dụng công trên Android, và chiêu trò đánh cắp mã OTP.
2. **Bảo mật khi hiển thị URL lừa đảo mẫu trong Markdown:** `ComarkMarkdownRenderer` bật `linkify`. Mọi URL ví dụ trong văn bản phải bọc trong backtick hoặc khối `url-phishing-inspector` và dùng tên miền dành riêng cho tài liệu (`example`, `example.com`) theo RFC 2606 để tránh tạo thẻ `<a>` bấm nhầm.
3. **Giữ ranh giới lớp 10 và lớp 12:** Không nhồi nhét IPv4, Subnet Mask, MAC hay TCP/IP xuống lớp 10; thay vào đó dùng thẻ liên kết mạch kiến thức từ lớp 10 lên lớp 12.
4. **Bổ sung giấy phép Creative Commons (BY, NC, ND, SA):** Thiết thực cho dự án học tập và là nguồn câu hỏi vận dụng phổ biến.
5. **Tối ưu hiển thị tình huống email dài trên màn hình 375px:** Khung giả lập email cần cuộn gọn và giữ sạch bố cục trên điện thoại.
