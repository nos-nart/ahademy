---
topicId: inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
subject: informatics
grade: 12
chapterNumber: 4
title: Định hướng chuyên sâu CS (Mô phỏng, Khoa học dữ liệu, Học máy), ICT (Dự án trang web, Bảo trì hệ thống) và Hướng nghiệp Tin học
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 5: Hướng nghiệp với Tin học; Nhánh CS Chủ đề 6: Máy tính và Khoa học dữ liệu; Nhánh ICT Chủ đề 6: Thực hành tạo trang web và quản trị dự án số)
  - Chân trời sáng tạo (Chủ đề G: Hướng nghiệp với Tin học; Nhánh CS Chủ đề FCS: Mô phỏng, Khoa học dữ liệu và Học máy; Nhánh ICT Chủ đề FICT: Thực hành thiết kế trang web hoàn chỉnh)
  - Cánh diều (Chủ đề G: Hướng nghiệp với Tin học; Nhánh CS Chủ đề FCS: Mô phỏng kỹ thuật, Phân tích dữ liệu và Học máy; Nhánh ICT Chủ đề FICT: Bảo trì máy tính, Cài đặt mạng và Dự án làm web)
examWeight: "THPT Tin học: 18-24% (Chủ đề G Hướng nghiệp chiếm 2-3 câu Phần I; Nhánh CS hoặc ICT chiếm trọng tâm trong 2 câu Phần II riêng = 2,0 điểm cùng kiến thức lớp 11)"
estimatedStudyHours: 24
prerequisites:
  - inf-10-04-lap-trinh-python-co-ban
  - inf-11-02-co-so-du-lieu-quan-he-va-sql
  - inf-11-03-cs-cau-truc-du-lieu-va-thuat-toan
  - inf-11-04-ict-thuc-hanh-he-quan-tri-csdl
  - inf-12-01-tri-tue-nhan-tao-va-ung-dung
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
  - inf-12-03-tao-trang-web-html-va-css
unlocks:
  - university-cs-ai-data-science
  - university-it-web-systems
---

# Định hướng chuyên sâu CS (Mô phỏng, Khoa học dữ liệu, Học máy), ICT (Dự án trang web, Bảo trì hệ thống) và Hướng nghiệp Tin học

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Chương tổng kết lớp 12 hợp nhất toàn bộ năng lực Tin học THPT qua ba mảnh ghép rõ rệt, thể hiện trọn vẹn tinh thần phân hóa nghề nghiệp của chương trình GDPT 2018:
- **Mảnh ghép chung (Chủ đề G: Hướng nghiệp với Tin học).** Giúp học sinh định vị bản đồ nghề nghiệp CNTT theo hai nhóm trụ cột là **Nhóm nghề Dịch vụ** (sửa chữa và bảo trì máy tính, quản trị mạng, bảo mật hệ thống) và **Nhóm nghề Quản trị, Phát triển phần mềm và Dữ liệu** (phát triển phần mềm, kiểm thử, phân tích dữ liệu, kỹ sư AI), hiểu nhu cầu nhân lực và lộ trình học tập liên ngành.
- **Mảnh ghép chuyên sâu nhánh Khoa học máy tính (CS).** Chuyển từ tư duy lập trình luật cứng sang tư duy **Mô phỏng số (Simulation)** (dùng mô hình toán học và số ngẫu nhiên như Monte Carlo để khảo sát hiện tượng đắt đỏ hoặc nguy hiểm khi thí nghiệm thật), **Khoa học dữ liệu (Data Science)** (thu thập, làm sạch, khám phá, trực quan hóa dữ liệu) và **Học máy (Machine Learning)** (để máy tự tìm hàm ánh xạ từ dữ liệu qua Học có giám sát như Hồi quy tuyến tính, Phân lớp k-NN/Cây quyết định, và Học không giám sát như Phân cụm k-Means, đánh giá nghiêm ngặt bằng tập Train/Test và Ma trận nhầm lẫn).
- **Mảnh ghép chuyên sâu nhánh Tin học ứng dụng (ICT).** Chuyển từ từng đoạn thẻ HTML/CSS rời rạc sang quy trình **kỹ thuật sản phẩm số hoàn chỉnh**: lên cấu trúc kiến trúc thông tin (Header, Navigation, Banner, Main, Footer), thiết kế trang web đa trang bằng công cụ trực quan (Google Sites, Mobirise hoặc kết hợp HTML/CSS), xuất bản, quản trị bảo trì máy tính và kết nối mạng thực tiễn.

### Giải thích trực quan (ELI5)
- **Mô phỏng (CS).** Trước khi đóng một chiếc máy bay thật trị giá hàng nghìn tỷ, kỹ sư tạo một mô hình khí động học trên máy tính và cho nó bay thử trong một triệu cơn bão ảo để sửa lỗi an toàn mà không tốn một giọt xăng.
- **Học máy và Quá khớp (CS).** Chia dữ liệu thành tập Huấn luyện (Train) và tập Kiểm thử (Test) giống như việc ôn thi. Nếu bạn chỉ học thuộc lòng đáp án từng câu trong sách bài tập cũ (Overfitting), bạn đạt 10/10 trên sách cũ nhưng vào phòng thi gặp câu đổi số liệu thì làm sai. Học tốt (Tổng quát hóa) là rút ra quy luật chung để làm đúng trên đề mới chưa từng thấy.
- **Dự án trang web (ICT).** Viết từng thẻ HTML ở Chương 3 giống như biết đóng từng viên gạch và trộn vữa; dự án trang web ở Chương 4 là công việc của người kiến trúc sư quy hoạch toàn khu nhà: lối vào ở đâu, bảng chỉ dẫn đặt chỗ nào để khách mới vào tìm thấy thông tin trong 3 giây, và làm thế nào để căn nhà đẹp trên cả màn hình lớn lẫn điện thoại nhỏ.

### Điểm chạm thực tế
Dự báo thời tiết, mô phỏng lây lan dịch bệnh, chấm điểm tín dụng ngân hàng, phát hiện giao dịch thẻ gian lận hay lọc email rác đều vận hành bằng đường ống Khoa học dữ liệu và Học máy của nhánh CS. Trong khi đó, hầu hết doanh nghiệp vừa và nhỏ, trường học, tổ chức xã hội đều cần trang web truyền thông chuẩn UX/Responsive, biểu mẫu thu thập dữ liệu nối bảng tính và đội ngũ kỹ thuật bảo trì hạ tầng CNTT thuộc nhánh ICT.

### Phân hóa định hướng CS và ICT (Tường minh cho ôn thi THPT)
- **Phần chung bắt buộc cho cả CS và ICT.** Chủ đề G (Hướng nghiệp với Tin học: 2 nhóm nghề Dịch vụ và Quản trị/Phát triển, phẩm chất và kỹ năng từng vị trí, nhu cầu nhân lực CNTT trong chuyển đổi số).
- **Phần riêng nhánh CS (gắn trực tiếp với 2 câu Phần II riêng nhánh CS).** Mô phỏng kỹ thuật/xác suất, quy trình Khoa học dữ liệu, phân biệt Học có giám sát (Hồi quy vs Phân lớp) và Học không giám sát (Phân cụm), tính toán khoảng cách Euclidean cho k-NN, tính Accuracy/Precision/Recall từ Ma trận nhầm lẫn, nhận diện Overfitting/Underfitting và rò rỉ dữ liệu (Data Leakage).
- **Phần riêng nhánh ICT (gắn trực tiếp với 2 câu Phần II riêng nhánh ICT).** Thiết kế cấu trúc trang web hoàn chỉnh (bố cục 5 vùng chuẩn, thanh điều hướng nhất quán, nhúng bản đồ/biểu mẫu/đa phương tiện, tên miền và xuất bản web), bảo trì phần cứng/phần mềm (vệ sinh, kiểm tra nhiệt độ, cập nhật bản vá, sao lưu, khắc phục lỗi mạng LAN cơ bản) và phân công quản trị dự án số.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Tách rõ 2 cuốn sách (Tin học 12, Khoa học máy tính và Tin học 12, Tin học ứng dụng). Cuốn CS đi sâu vào kỹ thuật mô phỏng (tìm số $\pi$ bằng Monte Carlo, mô phỏng bài toán giao thông/sinh học), Khoa học dữ liệu (quy trình, Big Data 3V/5V) và Học máy (Hồi quy tuyến tính, Phân lớp, Phân cụm k-Means, đánh giá mô hình). Cuốn ICT dạy bài bản tạo trang web dự án bằng **Mobirise** kết hợp kiến thức HTML/CSS và quản trị thiết bị/mạng thực tế.
- **Chân trời sáng tạo (CTST).** Cuốn CS tích hợp thực hành trực tiếp trên Python (`pandas`, `matplotlib`, `scikit-learn` ở mức nhập môn) để trực quan hóa dữ liệu và chạy phân lớp/hồi quy mẫu. Cuốn ICT sử dụng **Google Sites** (hoặc công cụ kéo thả trực tuyến tương đương) gắn với dự án truyền thông trường học và tối ưu tương tác người dùng.
- **Cánh diều (CD).** Cuốn CS nhấn mạnh mô phỏng tương tác trực quan (phần mềm mô phỏng vật lý/hóa học/mạch điện như PhET, Crocodile Physics, thuật toán mô phỏng) đi kèm khái niệm Học máy và phân tích dữ liệu bảng. Cuốn ICT dành dung lượng đáng kể cho thực hành sửa chữa, bảo trì máy tính, cài đặt phần mềm, kết nối mạng văn phòng và hoàn thiện dự án trang web.

### Mục tiêu học sinh cần đạt
- **Chung (Chủ đề G).** Phân loại chính xác các vị trí việc làm vào nhóm nghề Dịch vụ hay nhóm nghề Quản trị và Phát triển CNTT, nêu đúng nhiệm vụ và yêu cầu chuyên môn cốt lõi của từng vị trí.
- **Nhánh CS.** Chọn đúng loại bài toán Học máy (Hồi quy, Phân lớp hay Phân cụm) cho tình huống thực tế; tính tay được dự đoán của thuật toán k-NN trên tập điểm 2D nhỏ; lập và tính đúng Accuracy, Precision, Recall từ Ma trận nhầm lẫn $2 \times 2$; nhận diện Overfitting/Underfitting và phân tích vai trò bước làm sạch dữ liệu.
- **Nhánh ICT.** Thiết kế đúng cấu trúc phân cấp trang web nhiều trang (Sitemap, Header, Navigation, Banner, Content, Footer); chẩn đoán lỗi bố cục, liên kết, đa phương tiện khi xuất bản web; lập quy trình bảo trì máy tính và xử lý sự cố phần cứng/phần mềm/mạng an toàn.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Hướng nghiệp với Tin học (Chung cho cả CS và ICT)
- **Dạng 1.1: Phân loại nhóm nghề Dịch vụ và nhóm nghề Quản trị, Phát triển (NB/TH).** Dấu hiệu nhận biết là đề nêu mô tả công việc ("lắp đặt hệ thống mạng LAN, nâng cấp RAM, xử lý lỗi khởi động hệ điều hành" -> Sửa chữa và bảo trì máy tính thuộc nhóm Dịch vụ; "thiết kế lược đồ CSDL, viết API, kiểm thử tự động" -> Quản trị/Phát triển phần mềm).
- **Dạng 1.2: Kết nối Tin học với các ngành nghề liên ngành (TH).** Dấu hiệu nhận biết là tình huống Tin sinh học, Y tế số, Nông nghiệp thông minh, Tài chính công nghệ (Fintech), Truyền thông đa phương tiện.

### Dạng 2: Mô phỏng và Khoa học dữ liệu (Nhánh CS)
- **Dạng 2.1: Nhận diện ưu nhược điểm của mô phỏng máy tính và ứng dụng (NB/TH).** Dấu hiệu nhận biết là so sánh mô phỏng số với thí nghiệm thực tế (tiết kiệm chi phí, an toàn, tua nhanh/chậm thời gian, nhưng kết quả phụ thuộc độ chính xác của mô hình toán giả định).
- **Dạng 2.2: Truy vết thuật toán mô phỏng xác suất (Monte Carlo ước lượng $\pi$, tung xúc xắc) (TH/VD).** Dấu hiệu nhận biết là đoạn mã Python sinh $N$ điểm ngẫu nhiên $(x, y) \in [0, 1]^2$, đếm số điểm $M$ thỏa $x^2 + y^2 \le 1$ rồi ước lượng $\pi \approx 4M / N$.
- **Dạng 2.3: Quy trình Khoa học dữ liệu và xử lý dữ liệu bẩn (TH/VD).** Dấu hiệu nhận biết là bảng dữ liệu có giá trị thiếu (`NaN`), giá trị ngoại lai vô lý (tuổi học sinh bằng `180` hoặc `-5`), bản ghi trùng lặp hoặc đơn vị đo không đồng nhất.

### Dạng 3: Học máy (Machine Learning) và Đánh giá mô hình (Nhánh CS)
- **Dạng 3.1: Phân loại bài toán Học có giám sát (Hồi quy vs Phân lớp) và Học không giám sát (Phân cụm) (NB/TH).** Dấu hiệu nhận biết là câu hỏi xác định đầu ra: dự đoán giá nhà là số thực liên tục (**Hồi quy**), phân loại email rác/thường có nhãn sẵn (**Phân lớp**), tự động chia nhóm khách hàng theo hành vi mua sắm chưa có nhãn trước (**Phân cụm**).
- **Dạng 3.2: Truy vết thuật toán k-NN và Phân cụm k-Means trên dữ liệu nhỏ (VD/VDC).** Dấu hiệu nhận biết là bảng tọa độ 6 đến 8 điểm $(x, y)$ đã gán nhãn và 1 điểm mới $P$, yêu cầu tính khoảng cách Euclidean $d = \sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2}$ để gán nhãn với $k = 3$ hoặc $k = 5$, hoặc cập nhật tâm cụm mới (centroid) sau 1 vòng k-Means.
- **Dạng 3.3: Tính toán và phân tích Ma trận nhầm lẫn (Confusion Matrix) cùng Overfitting/Underfitting (VD/VDC).** Dấu hiệu nhận biết là đề cho 4 số `TP`, `FP`, `TN`, `FN` (hoặc bảng $2 \times 2$) trong bài toán sàng lọc bệnh/lọc thư rác, yêu cầu tính Accuracy, Precision, Recall và giải thích vì sao Accuracy 99% vẫn có thể là mô hình tệ trên dữ liệu mất cân bằng!

### Dạng 4: Thực hành tạo dự án trang web và Bảo trì hệ thống (Nhánh ICT)
- **Dạng 4.1: Kiến trúc trang web, bố cục 5 vùng và điều hướng đa trang (NB/TH).** Dấu hiệu nhận biết là đánh giá thành phần Header (logo, tên trang), Navigation bar (menu liên kết cố định giữa các trang), Banner/Hero, Main Content (cột nội dung), Footer (thông tin liên hệ, bản quyền).
- **Dạng 4.2: Phân tích tình huống thiết kế, kiểm thử và xuất bản dự án trang web (TH/VD).** Dấu hiệu nhận biết là câu hỏi Phần II nhánh ICT đánh giá việc tối ưu dung lượng ảnh trước khi đưa lên web, nhúng Google Forms/Maps, kiểm tra liên kết gãy (broken links), kiểm thử hiển thị trên di động và chọn tên miền/lưu trữ.
- **Dạng 4.3: Bảo trì thiết bị số, cài đặt hệ thống và khắc phục sự cố cơ bản (TH/VD).** Dấu hiệu nhận biết là quy trình chẩn đoán máy không lên hình, máy quá nhiệt, xung đột phần mềm, lập lịch sao lưu và cập nhật bản vá bảo mật.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán khó đặc trưng của **Nhánh CS**: **Một mô hình AI sàng lọc một căn bệnh hiếm (chỉ có 2% dân số mắc bệnh) được đánh giá trên tập kiểm thử gồm 1000 người (20 người thực sự bị bệnh, 980 người khỏe mạnh). Mô hình A dự đoán tất cả 1000 người đều "Khỏe mạnh". Mô hình B dự đoán đúng 18/20 người bị bệnh (`TP = 18`, `FN = 2`), nhưng chẩn đoán nhầm 40 người khỏe mạnh thành bị bệnh (`FP = 40`, `TN = 940`). Hãy so sánh hai mô hình và chọn mô hình phù hợp cho mục đích sàng lọc ban đầu.**

### Cách 1: Phương pháp định lượng bằng Ma trận nhầm lẫn (Accuracy vs Precision vs Recall)
- **Các bước thực hiện.**
  1. Với **Mô hình A** (luôn đoán Âm tính): `TP = 0, FP = 0, TN = 980, FN = 20`.
     - Độ chính xác tổng thể $\text{Accuracy}_A = \frac{0 + 980}{1000} = 98\%$.
     - Độ phủ (Recall / Độ nhạy) $\text{Recall}_A = \frac{TP}{TP + FN} = \frac{0}{20} = 0\%$. (Bỏ sót toàn bộ 100% bệnh nhân!).
  2. Với **Mô hình B**: `TP = 18, FP = 40, TN = 940, FN = 2`.
     - $\text{Accuracy}_B = \frac{18 + 940}{1000} = 95,8\%$ (thấp hơn Mô hình A!).
     - $\text{Recall}_B = \frac{18}{18 + 2} = 90\%$ (phát hiện được 90% ca bệnh thực sự).
     - Độ chuẩn xác $\text{Precision}_B = \frac{18}{18 + 40} \approx 31\%$ (trong số ca bị cảnh báo, 31% thực sự mắc bệnh, các ca còn lại sẽ đi xét nghiệm chuyên sâu xác nhận).
  3. **Kết luận.** Với bài toán sàng lọc y tế, chi phí bỏ sót người bệnh (`FN`) nguy hiểm hơn nhiều so với chi phí báo nhầm đi khám lại (`FP`). Vì vậy **Mô hình B vượt trội hoàn toàn** dù có Accuracy thấp hơn.
- **Khi nào dùng.** Khi làm câu hỏi Phần II Đúng/Sai nhánh CS hoặc bài phân tích đánh giá mô hình Học máy trên dữ liệu mất cân bằng (bệnh hiếm, phát hiện gian lận ngân hàng, phát hiện email rác).
- **Ưu điểm.** Định lượng sắc bén, phá tan ngộ nhận chỉ nhìn vào một con số Accuracy duy nhất.
- **Giới hạn dễ sai.** Học sinh hay nhớ lộn mẫu số của Precision ($TP + FP$, trên những ca **máy đoán Dương**) và Recall ($TP + FN$, trên những ca **thực tế là Dương**).

### Cách 2: Đối chiếu chi phí sai lầm theo ngữ cảnh bài toán (Error Cost Analysis)
- **Nguyên tắc suy luận nhanh.** Không cần thuộc vẹt công thức trước khi hiểu câu hỏi:
  - Bài toán sợ **Bỏ sót (`FN`)** (sàng lọc ung thư, phát hiện cháy nổ, phát hiện gian lận thẻ): Ưu tiên tối đa hóa **Recall**.
  - Bài toán sợ **Bắt nhầm (`FP`)** (lọc email quan trọng vào thùng rác Spam, gợi ý nội dung cho trẻ em, khóa nhầm tài khoản khách hàng tốt): Ưu tiên tối đa hóa **Precision**.
  - Khi cả hai loại sai đều đáng ngại tương đương nhau: Dùng điểm trung bình điều hòa $F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$.
- **Khi nào dùng.** Khi cần chốt nhanh nhận định trong đề thi THPT hoặc thiết kế bài toán thực tế.

### Chiến lược đa hướng cho bài khó **Nhánh ICT** (Chọn công cụ triển khai dự án trang web)
- **Hướng 1: Công cụ kéo thả không mã (Google Sites / Mobirise).**
  - **Khi nào dùng.** Cần ra sản phẩm truyền thông (web câu lạc bộ, báo tường, giới thiệu trường học) trong thời gian ngắn, nhóm nhiều thành viên không chuyên lập trình, cần tự động thích ứng màn hình di động.
  - **Giới hạn.** Khó tùy biến sâu hành vi tương tác phức tạp hoặc kết nối trực tiếp CSDL quan hệ tùy biến.
- **Hướng 2: Tự viết HTML/CSS thuần kết hợp xuất bản tĩnh (GitHub Pages / Cloudflare Pages).**
  - **Khi nào dùng.** Cần toàn quyền kiểm soát bố cục Box Model, Flexbox/Grid, tối ưu tốc độ tải tối đa và kiểm soát chặt mã nguồn.
  - **Giới hạn.** Tốn công thiết kế ban đầu và cần quy trình kiểm thử đa trình duyệt/đa thiết bị chặt chẽ.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy "Nghịch lý Độ chính xác (Accuracy Paradox)" (CS).** Một mô hình đạt Accuracy 98% trên tập dữ liệu mất cân bằng (98% âm tính, 2% dương tính) vẫn có thể vô dụng hoàn toàn nếu chỉ dự đoán một nhãn duy nhất (`Recall = 0%`).
2. **Bẫy Rò rỉ dữ liệu (Data Leakage) và đánh giá ngay trên tập Huấn luyện (Train) (CS).** Nếu đánh giá mô hình trên chính dữ liệu nó vừa học (hoặc chuẩn hóa trung bình/độ lệch chuẩn trên toàn bộ dữ liệu trước khi tách Train/Test), điểm số sẽ cao ảo nhưng mô hình thực tế bị **Overfitting** và sụp đổ trên dữ liệu mới.
3. **Bẫy quên chuẩn hóa thang đo (Feature Scaling) trong thuật toán k-NN và k-Means (CS).** Nếu thuộc tính 1 là "Thu nhập theo đồng" (từ $5.000.000$ đến $50.000.000$) còn thuộc tính 2 là "Số năm kinh nghiệm" (từ $1$ đến $10$), phép tính khoảng cách Euclidean $\sqrt{\Delta x^2 + \Delta y^2}$ sẽ bị cột Thu nhập áp đảo hoàn toàn và bỏ qua cột Kinh nghiệm. Phải chuẩn hóa các đặc trưng về cùng thang đo (ví dụ $[0, 1]$) trước khi tính khoảng cách.
4. **Bẫy chọn $k$ chẵn trong k-NN cho bài toán phân lớp 2 nhãn và chọn $k = 1$ (CS).** Chọn $k$ chẵn (ví dụ $k = 4$) trong bài phân lớp nhị phân dễ gây hòa phiếu `2-2`; chọn $k = 1$ làm mô hình cực nhạy với điểm nhiễu (Overfitting mạnh); chọn $k = N$ (bằng toàn bộ tập huấn luyện) lại luôn đoán nhãn đa số (Underfitting mạnh).
5. **Bẫy thiết kế trang web dự án trên máy tính nhưng bỏ quên trải nghiệm di động và dung lượng tài nguyên (ICT).** Tải ảnh gốc 12 MB trực tiếp lên Banner làm trang web tải mất 10 giây trên mạng 4G, hoặc đặt chữ màu vàng nhạt trên nền ảnh sáng khiến người đọc không thấy nội dung (vi phạm tương phản WCAG).
6. **Bẫy nhầm phạm vi công việc giữa nhóm nghề Dịch vụ và nhóm nghề Quản trị/Phát triển (Chủ đề G).** Quản trị mạng và An toàn thông tin bảo vệ hạ tầng vận hành thường được xếp gắn với nhóm quản trị/hệ thống, trong khi Kỹ thuật viên sửa chữa và bảo trì máy tính thuộc nhóm Dịch vụ; học sinh cần bám sát phân nhóm cụ thể trong SGK GDPT 2018 (Chủ đề G: 2 nhóm nghề "Dịch vụ" và "Quản trị" theo KNTT, hoặc đối chiếu nhiệm vụ cụ thể trong mô tả đề bài).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Tách thẻ định hướng rõ ràng ngay đầu bài (`[Chung - Chủ đề G]` / `[Nhánh CS]` / `[Nhánh ICT]`).** Giúp học sinh chọn đúng đường dẫn ôn tập theo môn thi đã đăng ký mà không bị ngập trong kiến thức của nhánh còn lại, nhưng vẫn thấy tổng thể bức tranh toàn ngành Tin học.
2. **Sơ đồ đường ống Khoa học dữ liệu 5 bước có cổng chặn Data Leakage (CS).** Vẽ rõ vạch ngăn "Tách Train / Test trước khi học và chuẩn hóa" ngay trên sơ đồ luồng xử lý.
3. **Bảng Ma trận nhầm lẫn $2 \times 2$ tô màu theo hàng (Recall) và theo cột (Precision) (CS).** Biểu diễn trực quan: Precision nhìn theo **cột Dự đoán Dương**, Recall nhìn theo **hàng Thực tế Dương**; học sinh nhìn hình sẽ nhớ vĩnh viễn không bao giờ nhầm mẫu số.
4. **Khung kiểm duyệt dự án trang web (Web QA Checklist) 6 tiêu chí (ICT).** Dùng Task List kiểm tra: Cấu trúc 5 vùng rõ ràng, Menu nhất quán mọi trang, Ảnh đã nén và có `alt`, Liên kết hoạt động 100%, Hiển thị tốt ở màn hình 375px, Ghi rõ bản quyền và nguồn trích dẫn.

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table, Task List và Alert Callouts (`ComarkMarkdownRenderer`).** Tốt cho bảng phân loại nghề nghiệp Chủ đề G, bảng so sánh Học có giám sát/Không giám sát, bảng Ma trận nhầm lẫn tĩnh và Checklist QA dự án trang web ICT.
- **`BarModelManipulative` và `LogicTileSorterManipulative` (`interactive-lab.ts`).** Có thể dùng ngay `BarModelManipulative` để minh họa chia tỷ lệ tập dữ liệu 70% Train / 15% Validation / 15% Test, và dùng `LogicTileSorterManipulative` để phân loại bài toán vào Hồi quy / Phân lớp / Phân cụm hoặc phân loại vị trí công việc vào nhóm Dịch vụ / Quản trị.
- **`math-2d` (`stem-blocks.ts`).** Chỉ vẽ được hàm giải tích liên tục (như đường thẳng $y = ax + b$), **không vẽ được tập điểm dữ liệu phân tán (scatter plot), không phân màu nhãn lớp, không tô vùng biên quyết định k-NN/k-Means và không có thanh kéo thay đổi $k$**.

### Các khối cần xây mới hoặc nâng cấp
- **`ml-sandbox` (Mô phỏng tương tác k-NN, Hồi quy tuyến tính, Phân cụm k-Means và Monte Carlo) [Ưu tiên P1, Xây mới].** Biểu đồ 2D cho phép học sinh chấm thêm điểm dữ liệu mới bằng chuột/chạm tay, kéo thanh trượt chọn số láng giềng $k \in \{1, 3, 5, 7\}$, quan sát vòng tròn bán kính đến $k$ điểm gần nhất, tô vùng quyết định (decision boundary) và xem sự chuyển dịch giữa Overfitting ($k=1$) với Underfitting ($k$ quá lớn).

```ml-sandbox
{
  "algorithm": "knn",
  "title": "Khám phá ảnh hưởng của tham số k trong k-NN",
  "kDefault": 3,
  "kOptions": [1, 3, 5, 7],
  "metric": "euclidean",
  "points": [
    { "x": 1.2, "y": 2.0, "label": "Đạt" },
    { "x": 2.0, "y": 2.8, "label": "Đạt" },
    { "x": 2.5, "y": 1.5, "label": "Chưa đạt" },
    { "x": 4.2, "y": 4.5, "label": "Đạt" },
    { "x": 1.0, "y": 4.2, "label": "Chưa đạt" },
    { "x": 3.0, "y": 3.1, "label": "Chưa đạt" }
  ],
  "queryPoint": { "x": 2.2, "y": 2.6 },
  "allowClickAddQuery": true,
  "showDistanceLines": true
}
```

- **`confusion-matrix-lab` [Ưu tiên P1, Xây mới].** Cho phép học sinh kéo chỉnh 4 ô `TP`, `FP`, `TN`, `FN` (hoặc kéo thanh ngưỡng quyết định threshold từ 0.1 đến 0.9) và quan sát lập tức đường đánh đổi giữa `Precision` và `Recall` cùng cảnh báo khi rơi vào Nghịch lý Độ chính xác (Accuracy Paradox).

```confusion-matrix-lab
{
  "title": "Đánh giá mô hình sàng lọc bệnh hiếm (1000 mẫu)",
  "positiveLabel": "Mắc bệnh",
  "negativeLabel": "Khỏe mạnh",
  "initial": { "tp": 18, "fp": 40, "tn": 940, "fn": 2 },
  "showFormulas": true,
  "presets": [
    { "name": "Mô hình A (Đoán toàn khỏe)", "tp": 0, "fp": 0, "tn": 980, "fn": 20 },
    { "name": "Mô hình B (Sàng lọc tốt)", "tp": 18, "fp": 40, "tn": 940, "fn": 2 }
  ]
}
```

- **`wireframe-layout-builder` (hoặc mở rộng `web-sandbox` cho ICT) [Ưu tiên P2, Xây mới].** Khối kéo thả/kiểm thử bố cục 5 vùng trang web (Header, Nav, Banner, Main, Footer) có nút bật chế độ xem Desktop/Mobile và bảng điểm tự động đánh giá kiến trúc thông tin, độ tương phản màu và tính nhất quán điều hướng cho học sinh nhánh ICT.
- **`::track-switcher` (Bộ chuyển đổi nhánh `[Chung | CS | ICT]`) [Ưu tiên P0, Xây mới].** Thành phần MDC cấp bài học giúp học sinh chọn định hướng CS hoặc ICT ngay đầu bài (đồng bộ với hồ sơ môn thi của người dùng trên Ahademy) để ưu tiên hiển thị phần chuyên sâu tương ứng và ẩn bớt nhiễu từ nhánh còn lại.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Phần Chung (Chủ đề G, 25%).** Câu hỏi nhận diện nhóm nghề CNTT, phân tích nhiệm vụ vị trí công việc và ứng dụng liên ngành (phục vụ Phần I).
- **Phần Riêng CS (40%).** Phân loại bài toán Hồi quy/Phân lớp/Phân cụm, truy vết mã Python mô phỏng Monte Carlo, tính tay khoảng cách k-NN và tâm cụm k-Means, tính Accuracy/Precision/Recall từ Ma trận nhầm lẫn và đánh giá 4 mệnh đề Phần II Đúng/Sai về một bài toán Học máy hoàn chỉnh.
- **Phần Riêng ICT (35%).** Thiết kế cấu trúc trang web dự án nhiều trang, chẩn đoán lỗi bố cục/liên kết/đa phương tiện/Responsive, lập phương án bảo trì máy tính và khắc phục sự cố mạng văn phòng theo chuẩn 4 mệnh đề Phần II Đúng/Sai nhánh ICT.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (từ năm 2025).**
  - **Phần I (24 câu chung).** Chủ đề G (Hướng nghiệp) đóng góp đều đặn **2 đến 3 câu** (0,5 đến 0,75 điểm).
  - **Phần II (Chọn 2 trong 4 câu riêng: 2 câu nhánh CS HOẶC 2 câu nhánh ICT = 2,0 điểm).** Nhánh CS kết hợp kiến thức Cấu trúc dữ liệu & Thuật toán lớp 11 với Mô phỏng/Khoa học dữ liệu/Học máy lớp 12. Nhánh ICT kết hợp Thực hành Hệ quản trị CSDL lớp 11 với Tạo dự án trang web/Kết nối và bảo trì hệ thống lớp 12.
- **Kỳ thi ĐGNL (HSA, V-ACT, TSA) và xét tuyển ngành AI/KHMT.** Các câu hỏi đọc biểu đồ phân tán, ma trận nhầm lẫn và mô phỏng xác suất Monte Carlo nối trực tiếp giữa Toán Xác suất Thống kê lớp 12 với Tin học 12 CS.

## 8. Những điểm có thể đang bỏ sót

1. **Thiếu công tắc chọn nhánh CS / ICT ở cấp nền tảng người dùng trên Ahademy.** Trong kỳ thi THPT Tin học 2025, một thí sinh chỉ thi **hoặc nhánh CS, hoặc nhánh ICT** (tuyệt đối không làm cả 4 câu riêng Phần II, nếu làm cả hai nhánh sẽ bị mất điểm hoặc vi phạm quy chế tùy hướng dẫn chấm). Hiện nền tảng cần lưu lựa chọn `informaticsTrack: "cs" | "ict" | "both"` trong hồ sơ học tập để tự động cá nhân hóa lộ trình bài học lớp 11-12 và cấu hình chính xác đề thi thử trong `ExamSimulator` (24 câu Phần I + 2 câu Phần II chung + 2 câu Phần II đúng nhánh đã chọn!).
2. **Đứt gãy liên môn giữa Tin học 12 CS (Học máy) và Toán 12 (Thống kê, Xác suất có điều kiện, Công thức Bayes).** Ma trận nhầm lẫn (`Precision`, `Recall`) thực chất chính là Xác suất có điều kiện $P(\text{Bệnh} \mid \text{Dương tính})$ và $P(\text{Dương tính} \mid \text{Bệnh})$ trong chương Xác suất Toán 12! Tạo liên kết chéo hai chiều giữa bài Học máy Tin 12 và bài Công thức Bayes Toán 12 giúp học sinh hiểu sâu vượt trội cả hai môn.
3. **Đánh giá sai vai trò của nhánh ICT trong hệ thống bài tập.** Nhiều nền tảng học trực tuyến chỉ đầu tư mạnh cho lập trình thuật toán (CS) mà làm rất sơ sài nhánh ICT (chỉ đưa vài câu trắc nghiệm học thuộc lòng). Thực tế một tỷ lệ rất lớn học sinh THPT trên toàn quốc chọn thi nhánh ICT; việc xây dựng đủ `sql-sandbox`, `web-sandbox` và kịch bản bảo trì/dự án số thực chiến sẽ là lợi thế khác biệt lớn của Ahademy.
4. **Cần kiểm soát độ nặng tài nguyên khi chạy mô phỏng Học máy trên trình duyệt di động.** Không nên tải nặng toàn bộ thư viện `scikit-learn` hay `numpy` qua Pyodide chỉ để vẽ 10 điểm k-NN hay k-Means. Các khối `ml-sandbox` và `confusion-matrix-lab` nên cài đặt thuật toán tính toán nhẹ bằng TypeScript thuần (chỉ vài kilobyte, phản hồi mượt 60 khung hình/giây trên mọi điện thoại), còn `py-sandbox` chỉ nạp khi học sinh thực sự muốn viết và chạy mã Python mô phỏng Monte Carlo.
5. **Thiếu tiêu chí tự chấm điểm (Rubric) cho sản phẩm dự án cuối khóa ICT.** Học sinh làm xong một trang web báo tường hoặc trang giới thiệu trường học thường không biết thế nào là đạt điểm cao. Bổ sung một mẫu Rubric 10 điểm có thể tích chọn trực tiếp (Cấu trúc thông tin, Thẩm mỹ & Tương phản, Responsive di động, Tối ưu tài nguyên, Nội dung & Bản quyền) giúp cả học sinh tự kiểm tra lẫn giáo viên chấm điểm dễ dàng.
