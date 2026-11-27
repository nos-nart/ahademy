---
topicId: inf-12-01-tri-tue-nhan-tao-va-ung-dung
subject: informatics
grade: 12
chapterNumber: 1
title: Trí tuệ nhân tạo và ứng dụng trong đời sống
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 1: Máy tính và xã hội tri thức, Làm quen với Trí tuệ nhân tạo; Chủ đề 3: Giữ gìn tính nhân văn trong thế giới ảo)
  - Chân trời sáng tạo (Chủ đề A: Máy tính và xã hội tri thức, Giới thiệu Trí tuệ nhân tạo; Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số)
  - Cánh diều (Chủ đề A: Giới thiệu Trí tuệ nhân tạo và tác động xã hội; Chủ đề D: Ứng xử nhân văn trong không gian mạng)
examWeight: "THPT Tin học: 12-16% (3-4 câu Phần I về đặc trưng AI, phân loại AI hẹp/tổng quát, ứng dụng và cảnh báo rủi ro; có thể xuất hiện trong Phần II chung về đánh giá hệ thống AI)"
estimatedStudyHours: 10
prerequisites:
  - inf-10-02-mang-may-tinh-va-an-toan-thong-tin
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
unlocks:
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Trí tuệ nhân tạo và ứng dụng trong đời sống

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Trí tuệ nhân tạo (Artificial Intelligence, AI) là khả năng của hệ thống máy tính thực hiện những nhiệm vụ vốn đòi hỏi trí tuệ con người như học từ dữ liệu, nhận thức môi trường qua ảnh và âm thanh, suy luận từ tri thức, hiểu và sinh ngôn ngữ tự nhiên, cũng như giải quyết vấn đề trong điều kiện chưa có quy tắc cứng định sẵn. Điểm phân biệt bản chất giữa AI với phần mềm tự động hóa truyền thống là khả năng **thích nghi và tổng quát hóa từ dữ liệu mới** thay vì chỉ lặp lại một chuỗi câu lệnh `if-else` cố định do lập trình viên viết cứng.

### Giải thích trực quan (ELI5)
Một chiếc máy bán nước tự động truyền thống hoạt động theo luật cứng: thả đúng tờ 10 nghìn và bấm nút số 3 thì nhả chai nước số 3; nếu tờ tiền hơi nhăn hoặc khác mẫu mới, nó không biết tự học mà chỉ báo lỗi. Một hệ thống AI giống như một người học việc thông minh: bạn cho xem 50 nghìn bức ảnh X-quang có bệnh và không có bệnh, hệ thống tự rút ra đặc trưng mờ nhạt khó thấy bằng mắt thường để dự đoán ảnh X-quang của bệnh nhân hoàn toàn mới chưa từng gặp. Tuy nhiên, nếu tập ảnh học ban đầu bị thiên lệch hoặc sai nhãn, "người học việc" AI sẽ học thuộc cả sai lầm đó với sự tự tin rất cao.

### Điểm chạm thực tế
Học sinh lớp 12 tiếp xúc hằng ngày với trợ lý ngôn ngữ lớn (ChatGPT, Gemini), hệ thống gợi ý video ngắn trên TikTok/YouTube, nhận diện khuôn mặt mở khóa điện thoại (FaceID), dịch máy tức thời, xe tự hành và công cụ tạo ảnh/giọng nói. Hiểu rõ cách AI hoạt động ở mức khái niệm, giới hạn thực sự (ảo giác thông tin, thiên lệch dữ liệu, Deepfake) và nguyên tắc kiểm chứng nguồn tin là kỹ năng bắt buộc cho công dân thế kỷ 21 và là mảng câu hỏi rất mới của đề thi THPT từ năm 2025.

### Phân hóa định hướng CS và ICT
- **Phần cốt lõi chung (thi THPT Phần I và Phần II chung).** Cả hai nhánh đều phải nắm chắc 5 đặc trưng của AI theo chuẩn GDPT 2018, phân biệt AI hẹp (ANI) với AI tổng quát (AGI), nhận diện ứng dụng AI tiêu biểu theo lĩnh vực, nhận diện rủi ro an ninh, quyền riêng tư, thiên lệch và chuẩn mực ứng xử nhân văn trên không gian mạng.
- **Nhánh CS.** Đóng vai trò mở màn trực giác trước khi học toán học và thuật toán đằng sau AI ở Chương 4 (Học máy có giám sát, không giám sát, Hồi quy, k-NN, Ma trận nhầm lẫn).
- **Nhánh ICT.** Tập trung vào khai thác công cụ AI có trách nhiệm trong học tập và công việc (kỹ thuật đặt câu lệnh có ngữ cảnh, kiểm chứng chéo thông tin tránh ảo giác, tôn trọng bản quyền và liêm chính học thuật).

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Liệt kê mạch lạc 5 đặc trưng cơ bản của AI (khả năng học, khả năng suy luận, khả năng nhận thức, khả năng hiểu ngôn ngữ, khả năng giải quyết vấn đề), phân tích 2 loại hình AI (AI yếu/hẹp và AI mạnh/tổng quát), nêu các ví dụ kinh điển như MYCIN, AlphaGo, trợ lý ảo và dành hẳn một chủ đề về giao tiếp nhân văn trong không gian mạng.
- **Chân trời sáng tạo (CTST).** Khai thác mạnh các lĩnh vực ứng dụng AI hiện đại (Thị giác máy tính, Xử lý ngôn ngữ tự nhiên, Robot, Y tế, Giáo dục, Giao thông thông minh) cùng bảng phân tích hai mặt lợi ích và thách thức đạo đức xã hội.
- **Cánh diều (CD).** Chú trọng phân biệt hệ thống có yếu tố AI với hệ thống tự động hóa thông thường qua tình huống cụ thể (nồi cơm điện hẹn giờ, cửa cảm biến hồng ngoại so với robot hút bụi lập bản đồ phòng và tránh chướng ngại vật bằng thị giác máy tính), đồng thời nhấn mạnh bài toán kiểm chứng thông tin do AI tạo sinh (Generative AI).

### Mục tiêu học sinh cần đạt
- Trình bày và ghép nối đúng 5 đặc trưng cốt lõi của AI với các ví dụ thực tế cụ thể.
- Phân biệt rạch ròi AI hẹp (ANI, hiện hữu rộng rãi) với AI tổng quát (AGI, đang trong giai đoạn nghiên cứu) và phân biệt thiết bị tích hợp AI với thiết bị tự động hóa theo luật cố định.
- Nhận diện đúng các nhóm rủi ro và thách thức của AI: ảo giác thông tin (Hallucination), thiên lệch thuật toán (Bias), giả mạo danh tính bằng Deepfake, xâm phạm dữ liệu cá nhân, thất nghiệp chuyển dịch lao động và vấn đề trách nhiệm pháp lý.
- Vận dụng nguyên tắc ứng xử nhân văn, kiểm chứng thông tin và liêm chính học thuật khi giao tiếp trong môi trường số có sự tham gia của AI.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Khái niệm, 5 đặc trưng của AI và phân loại AI
- **Dạng 1.1: Ghép ví dụ thực tế với 5 đặc trưng của AI (NB/TH).** Dấu hiệu nhận biết là đề nêu một hành vi của hệ thống (ví dụ "hệ thống camera tự động đọc biển số xe trong trời mưa", "hệ chuyên gia MYCIN chẩn đoán nhiễm khuẩn dựa trên tập luật và triệu chứng", "chatbot tóm tắt văn bản") và hỏi thể hiện đặc trưng nào (Nhận thức, Suy luận, Hiểu ngôn ngữ, Học, Giải quyết vấn đề).
- **Dạng 1.2: Phân biệt AI hẹp (ANI) với AI tổng quát (AGI) (NB/TH).** Dấu hiệu nhận biết là câu hỏi về phạm vi năng lực (AlphaGo đánh cờ vây thắng kỳ thủ thế giới nhưng không thể lái xe hay dịch văn bản, nên vẫn là AI hẹp).
- **Dạng 1.3: Phân biệt hệ thống AI với tự động hóa lập trình cứng (TH/VD).** Dấu hiệu nhận biết là danh sách 4 thiết bị (máy giặt chạy theo hẹn giờ, cửa kính tự mở bằng cảm biến hồng ngoại, máy điều hòa giữ đúng $26^\circ\text{C}$ bằng rơ-le nhiệt so với hệ thống đề xuất tuyến đường tránh kẹt xe theo dữ liệu thời gian thực).

### Dạng 2: Các lĩnh vực ứng dụng và công nghệ AI tiêu biểu
- **Dạng 2.1: Nhận diện nhánh công nghệ AI tương ứng bài toán (NB/TH).** Dấu hiệu nhận biết là ghép bài toán vào đúng nhóm: Thị giác máy tính (nhận diện khuôn mặt, phát hiện khối u trên ảnh X-quang), Xử lý ngôn ngữ tự nhiên NLP (dịch máy, chatbot, chuyển giọng nói thành văn bản), Hệ chuyên gia (chẩn đoán y khoa, tư vấn tài chính), Hệ gợi ý (Recommender System).
- **Dạng 2.2: Đánh giá vai trò và giới hạn của AI trong từng ngành (TH/VD).** Dấu hiệu nhận biết là tình huống ứng dụng AI trong y tế hoặc giáo dục và hỏi AI đóng vai trò "công cụ hỗ trợ ra quyết định" hay "thay thế hoàn toàn trách nhiệm bác sĩ/giáo viên".

### Dạng 3: Rủi ro, đạo đức AI và giữ gìn tính nhân văn trong không gian mạng
- **Dạng 3.1: Nhận diện loại rủi ro AI từ tình huống thực tế (TH/VD).** Dấu hiệu nhận biết là kịch bản chatbot bịa ra trích dẫn sách không có thật (Ảo giác thông tin / Hallucination), hệ thống tuyển dụng AI đánh rớt ứng viên nữ vì học từ dữ liệu quá khứ mất cân bằng (Thiên lệch dữ liệu / Algorithmic Bias), hay cuộc gọi video giả mặt người thân mượn tiền (Deepfake).
- **Dạng 3.2: Đánh giá hành vi giao tiếp nhân văn và sử dụng AI có trách nhiệm (TH/VD).** Dấu hiệu nhận biết là câu hỏi Phần II Đúng/Sai về liêm chính học thuật (nộp nguyên bài văn do AI viết không kiểm chứng và không ghi nhận), bảo mật dữ liệu (không dán số CCCD, hồ sơ bệnh án mật vào chatbot công cộng), và văn hóa bình luận, đồng cảm trên mạng xã hội.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán tình huống phân tích chuyên sâu (chuẩn Phần II Đúng/Sai): **Một công ty sử dụng một mô hình AI hỗ trợ sàng lọc hồ sơ ứng tuyển nhân sự (học từ 10 năm dữ liệu tuyển dụng cũ của công ty) kết hợp với một mô hình ngôn ngữ lớn (LLM) để tóm tắt kỹ năng ứng viên. Khi triển khai thực tế, hệ thống đánh giá thấp nhiều ứng viên có năng lực đến từ các trường đại học mới thành lập và thỉnh thoảng ghi thêm các chứng chỉ không hề xuất hiện trong CV gốc của ứng viên.**

### Cách 1: Phân tích theo chuỗi dữ liệu và vòng đời mô hình AI (Data -> Model -> Output)
- **Các bước thực hiện.**
  1. Xét nguồn dữ liệu huấn luyện (Input Data): dữ liệu quá khứ 10 năm phản ánh xu hướng tuyển dụng cũ vốn ít ứng viên từ trường mới, dẫn đến **Thiên lệch dữ liệu (Historical Bias)**. Mô hình chỉ tối ưu khớp dữ liệu lịch sử chứ không tự có khái niệm "công bằng".
  2. Xét cơ chế sinh văn bản của LLM (Model Mechanism): LLM dự đoán từ tiếp theo theo xác suất thống kê chứ không tra cứu chân lý tuyệt đối, nên dễ sinh thông tin nghe hợp lý nhưng sai sự thật (**Ảo giác thông tin / Hallucination**).
  3. Xét cơ chế quản trị đầu ra (Human-in-the-loop): AI chỉ được phép đóng vai trò sàng lọc hỗ trợ, quyết định cuối cùng và kiểm định dữ liệu nhạy cảm bắt buộc có sự giám sát của con người.
- **Khi nào dùng.** Khi phân tích các câu hỏi Phần II Đúng/Sai yêu cầu chẩn đoán nguyên nhân sâu xa của sự cố AI và đánh giá giải pháp khắc phục nào thực sự hiệu quả.
- **Ưu điểm.** Hiểu tận gốc vấn đề thay vì học thuộc danh sách nhược điểm rời rạc; nhận ra ngay vì sao chỉ "nâng cấp máy chủ mạnh hơn" không giải quyết được thiên lệch dữ liệu.
- **Giới hạn dễ sai.** Dễ nhầm "AI bị lỗi lập trình (bug phần mềm thông thường)" với "thiên lệch do dữ liệu huấn luyện mất cân bằng".

### Cách 2: Đối chiếu nhanh bằng bộ lọc 3 câu hỏi kiểm chứng cho trắc nghiệm tốc độ
- **Bộ lọc 3 câu hỏi.**
  1. Hệ thống có **tự học hoặc tổng quát hóa** trên dữ liệu chưa gặp trước đó không? (Nếu chỉ làm theo ngưỡng cố định như cảm biến bật đèn khi trời tối -> Không phải AI).
  2. Hệ thống làm giỏi **một nhóm tác vụ cụ thể** hay có năng lực suy luận linh hoạt như con người trên mọi lĩnh vực? (Mọi hệ thống thương mại hiện tại kể cả ChatGPT, AlphaGo, xe tự hành đều thuộc **AI hẹp** ở cấp độ phân loại SGK GDPT 2018).
  3. Lỗi xảy ra thuộc nhóm nào: **Sai do dữ liệu học méo mó** (Bias), **Sai do tự bịa nội dung** (Hallucination), hay **Sai do con người lạm dụng ác ý** (Deepfake / Xâm phạm riêng tư)?
- **Khi nào dùng.** Khi cần chốt nhanh đáp án cho 3 đến 4 câu Phần I trong chưa đầy 2 phút.
- **Ưu điểm.** Loại bỏ hoàn toàn các phương án nhiễu mang tính thổi phồng khoa học viễn tưởng ("AI hiện nay đã có ý thức độc lập và thay thế hoàn toàn con người").
- **Giới hạn dễ sai.** Cần đọc kỹ ngữ cảnh đề khi nhắc tới LLM hiện đại vì nhiều học sinh lầm tưởng LLM trò chuyện đa chủ đề đã đạt mức AGI hoàn chỉnh.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy nhầm thiết bị tự động hóa đơn giản là Trí tuệ nhân tạo.** Máy điều hòa bật/tắt máy nén theo nhiệt độ cài đặt, cửa kính tự mở bằng cảm biến hồng ngoại hay máy tính bỏ túi giải phương trình bậc hai bằng công thức $\Delta$ đều **không phải AI** vì chúng vận hành theo thuật toán cố định không có khả năng học và thích nghi.
2. **Bẫy nhầm hệ thống AI đa năng (như ChatGPT hoặc AlphaGo) là AI tổng quát (AGI).** Theo chuẩn SGK GDPT 2018, mọi hệ thống AI ứng dụng hiện nay dù rất ấn tượng vẫn là **AI hẹp (ANI)** (hoặc AI yếu) vì chúng không có nhận thức tự thân, không tự hiểu thế giới thực và không tự học liên ngành độc lập như trí tuệ con người; AGI hiện vẫn là mục tiêu nghiên cứu tương lai.
3. **Bẫy tin tuyệt đối vào kết quả của AI tạo sinh.** Mệnh đề "Thông tin do chatbot AI cung cấp luôn chính xác vì được huấn luyện trên kho dữ liệu khổng lồ" là **Sai**. Mô hình ngôn ngữ lớn có thể gặp hiện tượng ảo giác (Hallucination), đặc biệt với số liệu mới, trích dẫn điều luật và bài toán suy luận nhiều bước.
4. **Bẫy "AI hoàn toàn khách quan vì là máy móc không có cảm xúc".** Đây là ngộ nhận kinh điển. AI học từ dữ liệu do con người tạo ra; nếu dữ liệu lịch sử chứa định kiến giới tính, vùng miền hay chủng tộc, mô hình AI không những tái hiện mà còn khuếch đại định kiến đó trên quy mô lớn.
5. **Bẫy tách rời bảo mật dữ liệu khi sử dụng công cụ AI miễn phí.** Nhiều học sinh không nhận ra rằng việc dán dữ liệu cá nhân nhạy cảm (số điện thoại, hồ sơ bệnh án, tài liệu mật) vào một số dịch vụ AI trực tuyến có thể bị lưu lại để huấn luyện phiên bản mô hình tiếp theo nếu không tắt tùy chọn chia sẻ dữ liệu.
6. **Bẫy đánh đồng AI là "công nghệ duy nhất" gây mất việc làm mà bỏ qua khía cạnh chuyển dịch kỹ năng.** Các câu hỏi THPT đánh giá thái độ cân bằng: AI thay thế nhiều tác vụ lặp lại nhưng đồng thời tạo ra nghề mới và nâng cao năng suất khi con người biết làm chủ công cụ.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Bảng đối chiếu 3 cột: Tự động hóa truyền thống vs AI hẹp (ANI) vs AI tổng quát (AGI).** Dùng cùng một ví dụ gần gũi (như phân loại rác hoặc hỗ trợ y tế) đi qua cả 3 cột để học sinh thấy ranh giới sắc nét thay vì học thuộc định nghĩa trừu tượng.
2. **Bản đồ 5 đặc trưng của AI gắn ví dụ đời thực Việt Nam.** Trình bày 5 thẻ ngắn gọn (Học, Suy luận, Nhận thức, Hiểu ngôn ngữ, Giải quyết vấn đề), mỗi thẻ có 1 ví dụ cụ thể quen thuộc (ví dụ camera phạt nguội giao thông, trợ lý ảo tiếng Việt, lọc spam tin nhắn ngân hàng).
3. **Bộ sưu tập "Hồ sơ sự cố AI" (Case Study Cards).** Dùng 3 tình huống thật có cấu trúc thống nhất: Sự cố xảy ra -> Nguyên nhân kỹ thuật (Bias / Hallucination / Deepfake) -> Quy tắc phòng vệ của người dùng.
4. **Danh sách kiểm tra sử dụng AI có trách nhiệm trong học tập (Task List).** Giúp học sinh phân biệt rõ dùng AI để giải thích khái niệm, gợi ý lỗi sai (nên làm) với dùng AI làm hộ bài nộp nguyên bản (vi phạm liêm chính).

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table và Alert Callouts (`ComarkMarkdownRenderer`).** Đáp ứng tốt bảng so sánh 5 đặc trưng AI, bảng ANI vs AGI, bảng rủi ro đạo đức và cảnh báo quyền riêng tư.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Cực kỳ hữu ích để dùng ngay cho bài kéo thả phân loại 12 ứng dụng thực tế vào 2 giỏ "Tự động hóa theo luật cứng" và "Ứng dụng Trí tuệ nhân tạo", hoặc phân loại theo 5 đặc trưng AI.

### Các khối cần xây mới hoặc nâng cấp
- **`ai-fact-check-lab` (hoặc `::hallucination-inspector`) [Ưu tiên P1, Xây mới].** Khối mô phỏng một đoạn trả lời ngắn của chatbot AI có cài sẵn 2 chi tiết đúng và 2 chi tiết "ảo giác" (sai năm lịch sử, bịa tên văn bản hoặc nhầm công thức). Học sinh bấm đánh dấu các câu nghi vấn và chọn cách kiểm chứng nguồn gốc để rèn kỹ năng phản biện đầu ra AI.

```ai-fact-check-lab
{
  "prompt": "Hãy tóm tắt ngắn gọn về giao thức IPv4 và Luật An ninh mạng Việt Nam.",
  "responseSegments": [
    { "id": "s1", "text": "Địa chỉ IPv4 có độ dài 32 bit, thường viết thành 4 số thập phân cách nhau bởi dấu chấm.", "isHallucination": false, "explanation": "Chính xác theo chuẩn RFC 791." },
    { "id": "s2", "text": "Nhờ dùng 32 bit, IPv4 cung cấp đủ hơn 4 nghìn tỷ địa chỉ duy nhất cho mọi thiết bị IoT.", "isHallucination": true, "explanation": "Ảo giác số liệu: 2^32 chỉ khoảng 4,29 tỷ địa chỉ, không phải 4 nghìn tỷ." },
    { "id": "s3", "text": "Luật An ninh mạng Việt Nam được Quốc hội thông qua năm 2018 và có hiệu lực từ 01/01/2019.", "isHallucination": false, "explanation": "Chính xác." }
  ]
}
```

- **`::tf-statement-drill` [Ưu tiên P0, Xây mới].** Luyện tập câu hỏi Phần II Đúng/Sai chuẩn THPT với phản hồi giải thích từng ý a, b, c, d.
- **`::comparison-cards` [Ưu tiên P2, Xây mới].** Khối thẻ so sánh 3 cột (Tự động hóa cứng / AI hẹp / AI tổng quát) có bố cục thích ứng tốt trên màn hình điện thoại (chuyển thành vuốt ngang hoặc thẻ xếp dọc gọn gàng thay vì bảng GFM bị ép chữ chật chội).

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Mức NB (40%).** Nêu tên 5 đặc trưng AI, nhận diện ứng dụng AI trong đời sống (y tế, giao thông, giáo dục, trợ lý ảo), nhận diện tên các nguy cơ cơ bản của AI.
- **Mức TH (40%).** Phân biệt hệ thống AI với thiết bị tự động hóa thông thường, phân biệt AI hẹp với AI tổng quát, xác định đúng đặc trưng AI nổi bật nhất trong một ví dụ.
- **Mức VD (20%).** Câu hỏi Phần II Đúng/Sai phân tích tình huống ứng dụng AI trong trường học/bệnh viện/doanh nghiệp, chẩn đoán nguyên nhân thiên lệch/ảo giác và chọn phương án ứng xử nhân văn, an toàn dữ liệu.

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (từ năm 2025).** Chủ đề Trí tuệ nhân tạo là nội dung mới hoàn toàn của GDPT 2018 và xuất hiện rất ổn định ở **Phần I (3 đến 4 câu = 0,75 đến 1,0 điểm)**; kết hợp với chủ đề Đạo đức số có thể tạo thành các ý Đúng/Sai thực tiễn trong Phần II.
- **Kỳ thi ĐGNL (HSA, V-ACT, TSA).** Thường lồng ghép vào các bài đọc hiểu liên môn về công nghệ, tác động xã hội của AI tạo sinh và tư duy phê phán khoa học.

## 8. Những điểm có thể đang bỏ sót

1. **Nội dung nhanh lỗi thời nếu chỉ nêu ví dụ AI cũ từ trước năm 2022.** SGK xuất bản giai đoạn đầu còn nhấn mạnh nhiều vào hệ chuyên gia MYCIN (thập niên 1970) hay AlphaGo (2016). Ahademy cần giữ đủ các ví dụ chuẩn SGK để phục vụ thi THPT, nhưng phải cập nhật song song hệ thống AI tạo sinh (LLM, tạo ảnh, giọng nói) để học sinh nắm vững các khái niệm thực tế như Hallucination và Deepfake.
2. **Liên kết thực hành trực tiếp với chính trợ lý AI BYOK của Ahademy.** Ahademy đã có tính năng `ByokFollowUpChatCard` cho phép học sinh hỏi đáp với AI. Chương này là cơ hội sư phạm hiếm có để dạy học sinh cách đặt câu hỏi tốt và tự kiểm chứng câu trả lời của chính gia sư AI ngay trong quá trình học, biến lý thuyết đạo đức AI thành thói quen thực hành.
3. **Nhầm lẫn ngôn ngữ khi dịch khái niệm tiếng Anh sang tiếng Việt.** Một số đề dùng "AI yếu / AI mạnh" (KNTT), số khác dùng "AI hẹp / AI tổng quát" (ANI / AGI). Cần ghi song song cả hai cặp thuật ngữ để học sinh không bỡ ngỡ khi đọc đề thi thử của các tỉnh khác nhau.
4. **Cần phân biệt rạch ròi bài học AI lớp 12 Chương 1 (định tính, chung cho cả CS và ICT) với bài Học máy Chương 4 (định lượng, nhánh CS).** Tránh nhồi công thức đạo hàm, hồi quy tuyến tính vào chương này làm quá tải học sinh nhánh ICT, thay vào đó gắn thẻ liên kết "Tìm hiểu thuật toán Học máy phía sau -> Chương 4 nhánh CS".
5. **Thiếu bài tập rèn phản xạ nhận diện nội dung giả mạo đa phương tiện.** Học sinh chỉ đọc chữ về Deepfake sẽ vẫn dễ bị lừa. Bổ sung 1 kịch bản checklist xác minh cuộc gọi video hoặc tin nhắn giả mạo (gọi lại qua số điện thoại gốc, đặt câu hỏi bí mật gia đình, không chuyển tiền vội) mang lại giá trị bảo vệ thực tế rất cao.
