---
topicId: inf-12-01-tri-tue-nhan-tao-va-ung-dung
subject: informatics
grade: 12
chapterNumber: 1
title: Trí tuệ nhân tạo và ứng dụng trong đời sống
gdpt2018Textbooks:
  - "Kết nối tri thức với cuộc sống (Chủ đề 1: Máy tính và xã hội tri thức, Làm quen với Trí tuệ nhân tạo; Chủ đề 3: Giữ gìn tính nhân văn trong thế giới ảo)"
  - "Chân trời sáng tạo (Chủ đề A: Máy tính và xã hội tri thức, Giới thiệu Trí tuệ nhân tạo; Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số)"
  - "Cánh diều (Chủ đề A: Giới thiệu Trí tuệ nhân tạo và tác động xã hội; Chủ đề D: Ứng xử nhân văn trong không gian mạng)"
examWeight: "THPT Tin học: 12-16% (3-4 câu Phần I về đặc trưng AI, phân loại AI hẹp/tổng quát, ứng dụng và cảnh báo rủi ro; có thể xuất hiện trong Phần II chung về đánh giá hệ thống AI)"
estimatedStudyHours: 10
prerequisites:
  - inf-10-02-mang-may-tinh-va-an-toan-thong-tin
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
unlocks:
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Trí tuệ nhân tạo và ứng dụng trong đời sống

## 1. Bắt đầu nhẹ nhàng: Nhìn thấu Trí tuệ nhân tạo sau lớp vỏ "thần kỳ"

Hầu như ngày nào em cũng chạm mặt Trí tuệ nhân tạo (Artificial Intelligence, AI): từ việc mở khóa điện thoại bằng khuôn mặt, YouTube gợi ý đúng video em đang thích, cho đến những cuộc trò chuyện với ChatGPT hay Gemini. Nhưng khi bước vào bài học chính thức, nhiều bạn lại băn khoăn: "Cửa tự động ở siêu thị cũng tự biết mở khi có người bước tới, vậy nó có phải AI không?" hay "ChatGPT nói chuyện trôi chảy đủ mọi chủ đề thì đã phải AI tổng quát chưa?".

Tin vui là em không cần phải hiểu toán học phức tạp để phân biệt rạch ròi mọi câu hỏi của chương này. Em chỉ cần nắm đúng một điểm khác biệt cốt lõi sau:

- **Máy bán nước tự động truyền thống làm việc theo luật cứng:** Thả đúng tờ 10 nghìn và bấm nút số 3 thì nhả chai nước số 3. Nếu tờ tiền hơi nhăn hoặc đổi mẫu mới, nó không thể tự rút kinh nghiệm mà chỉ báo lỗi, vì lập trình viên đã đóng đinh sẵn mọi câu lệnh `if-else` từ trước.
- **Hệ thống AI giống như một người học việc biết rút ra quy luật từ dữ liệu:** Khi cho xem 50 nghìn bức ảnh X-quang phổi (có nhãn bệnh và khỏe mạnh), hệ thống tự tìm ra những dấu hiệu rất mảnh để dự đoán chính xác ảnh của một bệnh nhân mới hoàn toàn chưa từng gặp. Tuy nhiên, nếu 50 nghìn bức ảnh ban đầu bị gắn nhãn sai hoặc thiếu đại diện một nhóm người, "người học việc" AI sẽ học thuộc cả sai lầm đó với sự tự tin rất cao!

Chính vì vậy, hiểu AI vừa giúp em lấy trọn 3 đến 4 câu rất chắc ăn ở Phần I đề thi THPT, vừa trang bị cho em bộ lọc phản biện cực kỳ cần thiết trước tin giả, Deepfake và "ảo giác thông tin" trong cuộc sống số.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều thuộc phần kiến thức chung bắt buộc cho cả nhánh Khoa học máy tính (CS) và Tin học ứng dụng (ICT):

- **Kết nối tri thức với cuộc sống (KNTT):** Liệt kê mạch lạc 5 đặc trưng cơ bản của AI (khả năng học, khả năng suy luận, khả năng nhận thức, khả năng hiểu ngôn ngữ, khả năng giải quyết vấn đề), phân tích 2 loại hình AI (AI yếu/AI hẹp và AI mạnh/AI tổng quát), các ví dụ kinh điển như MYCIN, AlphaGo, trợ lý ảo và chủ đề giữ gìn tính nhân văn trong thế giới ảo.
- **Chân trời sáng tạo (CTST):** Khai thác mạnh các lĩnh vực ứng dụng AI hiện đại (Thị giác máy tính, Xử lý ngôn ngữ tự nhiên, Robot, Y tế, Giáo dục, Giao thông) kèm phân tích lợi ích và thách thức đạo đức xã hội.
- **Cánh diều (CD):** Chú trọng phân biệt thiết bị tích hợp AI với hệ thống tự động hóa theo luật cố định (nồi cơm điện hẹn giờ, cửa cảm biến hồng ngoại so với robot hút bụi lập bản đồ phòng) và bài toán kiểm chứng thông tin do AI tạo sinh (Generative AI).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ba thẻ dưới đây giúp em đi từ nhận diện bản chất AI và 5 đặc trưng, sang các nhánh ứng dụng thực tế, rồi đến phần hấp dẫn nhất là phân tích rủi ro, ảo giác và ứng xử có trách nhiệm.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Bản chất, 5 đặc trưng và phân loại AI" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Để không bao giờ bị các phương án nhiễu đánh lừa, em chỉ cần kiểm tra hai câu hỏi bản chất:

1. **Đây là AI hay tự động hóa theo luật cứng?** Một thiết bị tự động hóa thông thường (như máy điều hòa giữ đúng $26^\circ\text{C}$ nhờ rơ-le nhiệt, cửa kính tự mở bằng cảm biến hồng ngoại, máy giặt chạy theo hẹn giờ) chỉ phản ứng cố định theo một ngưỡng do con người cài sẵn, **không có khả năng học và thích nghi với tình huống mới** nên không phải AI. Ngược lại, AI biết học từ dữ liệu, nhận thức môi trường phức tạp hoặc suy luận linh hoạt.
2. **Đây là AI hẹp (ANI / AI yếu) hay AI tổng quát (AGI / AI mạnh)?** Mọi hệ thống AI thương mại mà con người đang dùng hiện nay (kể cả AlphaGo đánh thắng kỳ thủ cờ vây, xe tự hành, hay các mô hình ngôn ngữ lớn như ChatGPT, Gemini) đều chỉ xử lý một nhóm nhiệm vụ cụ thể dựa trên dữ liệu đã học, chưa có ý thức tự thân và năng lực suy luận liên ngành như con người, nên theo chuẩn GDPT 2018 đều thuộc **AI hẹp (ANI)**. AI tổng quát (AGI) hiện vẫn là mục tiêu nghiên cứu tương lai.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong 4 thiết bị hoạt động trong gia đình dưới đây, thiết bị nào thể hiện rõ yếu tố Trí tuệ nhân tạo (AI)?
- A. Nồi cơm điện tự ngắt sang chế độ giữ ấm khi đáy nồi đạt nhiệt độ $100^\circ\text{C}$.
- B. Cửa kính siêu thị tự động mở khi cảm biến hồng ngoại phát hiện có người đến gần.
- C. Robot hút bụi tự quét không gian phòng bằng camera/cảm biến để lập bản đồ, nhận diện dây điện hoặc vật cản và tự tính đường lau tối ưu.
- D. Máy bơm nước tự động bật khi phao cơ tụt xuống dưới mức quy định.

**Cùng nghĩ trước khi làm.** Thiết bị nào chỉ thực hiện một phản xạ vật lý đóng ngắt theo ngưỡng cố định, còn thiết bị nào biết nhận thức môi trường và tự quyết định đường đi tối ưu?

:::step-walkthrough
::step{number="1" title="Loại các thiết bị tự động hóa theo ngưỡng cứng"}
Phương án A (cảm biến nhiệt rơ-le), B (cảm biến hồng ngoại có người/không có người) và D (công tắc phao cơ) đều hoạt động theo một quy tắc cứng duy nhất không hề có quá trình học hay nhận thức phức tạp.
::
::step{number="2" title="Xác nhận thiết bị có yếu tố AI"}
Phương án C (Robot hút bụi thông minh) sử dụng thị giác máy tính và thuật toán lập bản đồ (SLAM) để nhận diện vật cản (dép, dây điện, cầu thang) và liên tục thích nghi đường đi trong những căn phòng khác nhau. Đáp án đúng là **C**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Ghép mỗi hệ thống hoặc hành vi sau với **đặc trưng cốt lõi nổi bật nhất** trong 5 đặc trưng của AI (Khả năng học, Khả năng suy luận, Khả năng nhận thức, Khả năng hiểu ngôn ngữ, Khả năng giải quyết vấn đề):
1. Hệ thống camera giao thông nhận diện và đọc đúng chữ số biển số xe máy trong điều kiện trời mưa nhòe.
2. Hệ chuyên gia y học MYCIN hỏi các triệu chứng xét nghiệm rồi áp dụng tập luật logic để kết luận loại vi khuẩn gây nhiễm trùng máu và liều kháng sinh phù hợp.
3. Trợ lý ảo chuyển lời nói tiếng Việt tự nhiên của người dùng thành yêu cầu đặt báo thức lúc 6 giờ sáng.
4. Hệ thống lọc thư rác (Spam) tự động cải thiện độ chính xác ngày càng cao sau khi xem hàng triệu email người dùng gắn nhãn "Rác" hoặc "Hợp lệ".

:::step-walkthrough
::step{number="1" title="Ghép hành vi tiếp nhận môi trường và giao tiếp con người"}
- (1) đọc biển số xe từ hình ảnh -> **Khả năng nhận thức** (cảm nhận và hiểu dữ liệu thị giác từ môi trường).
- (3) hiểu lời nói tiếng Việt tự nhiên -> **Khả năng hiểu ngôn ngữ**.
::
::step{number="2" title="Ghép hành vi rút tri thức từ dữ liệu và vận dụng luật logic"}
- (2) dựa vào tập luật logic để đi từ triệu chứng đến kết luận bệnh -> **Khả năng suy luận** (kết hợp giải quyết vấn đề chẩn đoán).
- (4) tự cải thiện hiệu suất nhờ kinh nghiệm từ hàng triệu mẫu dữ liệu mới -> **Khả năng học**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: AlphaGo đánh thắng nhà vô địch cờ vây thế giới Lee Sedol có phải là AI tổng quát (AGI) không?"}
Không. Dù siêu việt trên bàn cờ $19 \times 19$, AlphaGo không thể tự lái ô tô, không thể dịch một trang sách hay chẩn đoán bệnh. Nó giải quyết xuất sắc một miền bài toán hẹp nên vẫn thuộc **AI hẹp (AI yếu / ANI)**.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT).** Một trường THPT thử nghiệm hệ thống trợ lý học tập dùng mô hình ngôn ngữ lớn (LLM) để giải đáp thắc mắc môn Lịch sử và tự động điểm danh học sinh qua camera ở cổng trường. Xét tính đúng sai của các phát biểu sau:
- a) Camera điểm danh qua khuôn mặt thể hiện khả năng nhận thức của AI, thuộc lĩnh vực Thị giác máy tính.
- b) Vì trợ lý AI này vừa giải được Toán, vừa viết được văn và dịch được tiếng Anh, nên nó là hệ thống AI tổng quát (AGI) hoàn chỉnh có ý thức độc lập.
- c) Nếu thay camera nhận diện khuôn mặt bằng đầu đọc thẻ từ (quẹt thẻ RFID để mở cổng), đầu đọc thẻ từ vẫn được xem là một hệ thống AI.
- d) Hệ thống trợ lý giải đáp môn Lịch sử cần được tích hợp khả năng hiểu ngôn ngữ tự nhiên (NLP) để phân tích ý định câu hỏi của học sinh.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra bằng bộ lọc 3 câu hỏi bản chất"}
- **Ý a) Đúng:** Nhận diện khuôn mặt phân tích đặc trưng hình ảnh thu từ camera, đúng bản chất Thị giác máy tính và khả năng nhận thức.
- **Ý b) Sai:** Các mô hình ngôn ngữ lớn (LLM) hiện nay tuy xử lý nhiều tác vụ văn bản ấn tượng nhưng vẫn hoạt động dựa trên xác suất dự đoán ngôn ngữ trong phạm vi AI hẹp (ANI), không có ý thức tự thân hay nhận thức thế giới thực như AGI.
- **Ý c) Sai:** Quẹt thẻ từ chỉ so khớp mã ID cứng đã lưu trong danh sách, không có khả năng học, suy luận hay nhận thức thông minh nên chỉ là tự động hóa truyền thống.
- **Ý d) Đúng:** Hiểu câu hỏi tiếng Việt đa dạng của học sinh và sinh câu trả lời tự nhiên chính là cốt lõi của Xử lý ngôn ngữ tự nhiên (NLP).
::
::method-tab{title="Góc nhìn 2: Phân tích bẫy từ khóa thường gặp"}
Các phương án gây nhiễu hay dùng chữ "toàn diện", "có ý thức độc lập" hoặc đánh đồng cảm biến phần cứng (thẻ từ, hồng ngoại, vân tay so khớp cứng) với AI. Chỉ cần nhớ quy tắc: theo SGK GDPT 2018, chưa có bất kỳ sản phẩm thương mại nào hiện nay đạt mức AI mạnh / AI tổng quát (AGI).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Các lĩnh vực ứng dụng và giới hạn của AI" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mỗi lĩnh vực ứng dụng AI thực chất là việc mang năng lực học từ dữ liệu giải quyết một bài toán đặc thù trong đời sống:
- **Thị giác máy tính (Computer Vision):** Đọc hiểu hình ảnh và video (nhận diện khuôn mặt mở khóa điện thoại, đọc ảnh X-quang/MRI phát hiện sớm khối u, xe tự hành nhận diện làn đường và biển báo).
- **Xử lý ngôn ngữ tự nhiên (NLP):** Đọc hiểu và tạo sinh ngôn ngữ người (dịch máy tức thời, chatbot chăm sóc khách hàng, tóm tắt văn bản, chuyển giọng nói thành chữ viết).
- **Hệ chuyên gia và Hệ gợi ý:** Tư vấn chẩn đoán dựa trên kho tri thức (y tế, tài chính) hoặc gợi ý sản phẩm, bài học, video phù hợp thói quen người dùng.

Một nguyên tắc quan trọng trong mọi đề thi về ứng dụng AI: trong các lĩnh vực có rủi ro cao như y tế, giáo dục, pháp luật hay tuyển dụng, AI luôn giữ vai trò **công cụ hỗ trợ con người ra quyết định** (tăng tốc và giảm sai sót chủ quan), chứ không thay thế hoàn toàn trách nhiệm pháp lý và đạo đức của bác sĩ, giáo viên hay thẩm phán.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hãy ghép các ứng dụng sau vào đúng nhánh công nghệ AI tương ứng (`Thị giác máy tính`, `Xử lý ngôn ngữ tự nhiên`, `Hệ gợi ý`):
1. Ứng dụng xem video tự động đề xuất các bài giảng Tin học phù hợp sau khi thấy em hay tìm kiếm chủ đề thuật toán.
2. Phần mềm quét ảnh chụp trang sách viết tay và chuyển thành văn bản có thể chỉnh sửa (OCR).
3. Công cụ dịch trực tiếp bài báo khoa học từ tiếng Anh sang tiếng Việt mượt mà theo ngữ cảnh.

**Cùng nghĩ trước khi làm.** Dữ liệu đầu vào của từng ứng dụng là gì: hình ảnh, văn bản/ngôn ngữ, hay lịch sử hành vi người dùng?

:::step-walkthrough
::step{number="1" title="Xác định loại dữ liệu đầu vào"}
- Ứng dụng (1) phân tích lịch sử xem và tìm kiếm để đề xuất nội dung phù hợp -> **Hệ gợi ý (Recommender System)**.
- Ứng dụng (2) xử lý đầu vào là bức ảnh chụp trang giấy để nhận dạng mặt chữ -> **Thị giác máy tính (Computer Vision)**.
::
::step{number="2" title="Chốt ứng dụng xử lý ngữ nghĩa văn bản"}
- Ứng dụng (3) hiểu ngữ cảnh câu tiếng Anh và diễn đạt lại bằng tiếng Việt -> **Xử lý ngôn ngữ tự nhiên (NLP)**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một bệnh viện tuyến tỉnh triển khai phần mềm AI đọc phim chụp X-quang phổi để sàng lọc dấu hiệu lao phổi với độ nhạy rất cao. Hãy đánh giá nhận định: *"Nhờ phần mềm AI này, bệnh viện có thể cho bác sĩ chẩn đoán hình ảnh nghỉ việc hoàn toàn vì máy làm chính xác và không biết mệt."*

:::step-walkthrough
::step{number="1" title="Nhìn nhận giá trị hỗ trợ của AI"}
AI rất giỏi quét hàng nghìn tấm phim nhanh chóng, đánh dấu những vùng mờ bất thường để bác sĩ khỏi bỏ sót khi làm việc quá tải.
::
::step{number="2" title="Chỉ ra lý do không thể thay thế hoàn toàn bác sĩ"}
AI không biết khám hỏi triệu chứng lâm sàng trực tiếp, có thể gặp sai sót khi máy chụp khác chuẩn hoặc ca bệnh hiếm chưa từng có trong dữ liệu học, và máy tính không thể chịu trách nhiệm pháp lý hay y đức trước tính mạng bệnh nhân. Vì vậy nhận định trên là **Sai**: AI chỉ đóng vai trò trợ lý hỗ trợ, quyết định chẩn đoán cuối cùng thuộc về bác sĩ.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Trong giáo dục, cách dùng AI nào giúp học sinh tiến bộ thật sự?"}
Dùng AI để đóng vai gia sư giải thích từng bước khi em bí, kiểm tra lại bài tự làm hoặc tạo đề ôn luyện tương tự. Ngược lại, chép nguyên bài văn hay lời giải của AI đem nộp sẽ làm mất năng lực tư duy và vi phạm liêm chính học thuật.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một nền tảng học trực tuyến muốn xây dựng bộ công cụ hỗ trợ học sinh ôn thi THPT gồm 3 tính năng: (1) Chấm và giải thích lỗi sai khi học sinh chụp ảnh bài làm tự luận viết tay trên giấy; (2) Gợi ý lộ trình bài ôn tiếp theo dựa trên các câu em vừa làm sai; (3) Trò chuyện giải đáp thắc mắc bài học theo ngữ cảnh. Hãy phân tích sự phối hợp giữa các nhánh công nghệ AI và vai trò con người trong hệ thống này.

:::method-compare
::method-tab{title="Góc nhìn 1: Chuỗi công nghệ AI phối hợp (Pipeline)"}
1. **Tính năng (1):** Kết hợp **Thị giác máy tính** (đọc chữ viết tay và công thức từ ảnh chụp) với **Xử lý ngôn ngữ tự nhiên / Suy luận** (đối chiếu từng bước giải để chỉ ra vị trí sai).
2. **Tính năng (2):** Dùng **Hệ gợi ý và Học máy** phân tích mẫu lỗ hổng kiến thức để ưu tiên đưa dạng bài em đang yếu lên trước.
3. **Tính năng (3):** Dùng **Xử lý ngôn ngữ tự nhiên (NLP)** để giữ mạch đối thoại tự nhiên và trả lời theo đúng phạm vi kiến thức THPT.
::
::method-tab{title="Góc nhìn 2: Thiết kế chốt kiểm soát con người (Human-in-the-loop)"}
Vì mô hình đọc ảnh chữ viết tay có thể nhìn nhầm số `3` thành số `8`, và chatbot có thể giải thích lan man ngoài chương trình GDPT 2018, hệ thống cần:
- Hiển thị lại phần chữ máy vừa nhận diện từ ảnh để **học sinh xác nhận hoặc sửa nhanh** trước khi chấm.
- Ràng buộc nội dung trả lời dựa trên kho đặc tả bài học chuẩn của giáo viên biên soạn (giảm ảo giác thông tin) và vẫn cho phép gửi câu hỏi khó tới thầy cô thật khi cần.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Rủi ro, đạo đức AI và tính nhân văn trên mạng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao một công nghệ thông minh như AI lại có thể gây hại ngoài ý muốn? Mọi rủi ro của AI thường rơi vào đúng ba nguyên nhân gốc rễ dễ nhớ:

1. **Ảo giác thông tin (Hallucination):** Các chatbot tạo sinh (LLM) hoạt động bằng cách đoán từ tiếp theo sao cho câu văn trôi chảy và hợp lý nhất, chứ không phải tra từ điển chân lý. Vì thế khi gặp câu hỏi hóc búa hoặc số liệu mới, nó có thể "tự tin bịa" ra tên văn bản luật, năm lịch sử hoặc công thức không hề tồn tại.
2. **Thiên lệch thuật toán (Algorithmic Bias):** Máy móc không có cảm xúc, nhưng nó học từ dữ liệu lịch sử do con người tạo ra. Nếu dữ liệu tuyển dụng 10 năm qua của một công ty đa số là nam giới, mô hình AI sẽ tự học ngầm quy luật "ưu tiên hồ sơ nam" và vô tình loại bỏ các ứng viên nữ xuất sắc.
3. **Lạm dụng ác ý và xâm phạm riêng tư:** Kẻ xấu dùng công nghệ **Deepfake** giả mạo khuôn mặt và giọng nói người thân qua cuộc gọi video để lừa chuyển tiền; hoặc người dùng vô tư dán số CCCD, hồ sơ bệnh án mật vào chatbot miễn phí mà không biết dữ liệu có thể bị lưu lại để huấn luyện tiếp.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Khi em nhờ một chatbot AI viết bài thuyết trình về Luật An ninh mạng Việt Nam, chatbot viết một đoạn rất trôi chảy trong đó khẳng định: *"Theo Điều 99 của Luật An ninh mạng 2018 ban hành năm 2020..."* (trong khi Luật An ninh mạng được Quốc hội thông qua năm 2018 và có hiệu lực từ 01/01/2019, đồng thời nội dung điều luật đó không có thật). Hiện tượng này gọi là gì và cách xử lý đúng nhất là gì?

**Cùng nghĩ trước khi làm.** Chatbot bị lỗi phần cứng hay đang tự sinh ra thông tin nghe hợp tai nhưng sai sự thật?

:::step-walkthrough
::step{number="1" title="Gọi đúng tên hiện tượng"}
Đây là hiện tượng **Ảo giác thông tin (Hallucination)** đặc trưng của AI tạo sinh: tự bịa ra trích dẫn điều luật, số liệu hoặc năm tháng sai sự thật với giọng văn cực kỳ thuyết phục.
::
::step{number="2" title="Nêu nguyên tắc kiểm chứng nguồn tin"}
Không bao giờ sao chép trực tiếp số liệu, trích dẫn luật hay sự kiện lịch sử từ chatbot vào bài thuyết trình. Cần đối chiếu lại trên cổng thông tin chính thức của cơ quan nhà nước hoặc sách giáo khoa trước khi sử dụng.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một công ty dùng mô hình AI sàng lọc hồ sơ ứng tuyển nhân sự được huấn luyện từ 10 năm dữ liệu tuyển dụng cũ của chính công ty đó. Khi đưa vào sử dụng, hệ thống liên tục chấm điểm thấp nhiều ứng viên giỏi đến từ các trường đại học mới thành lập. Hãy giải thích vì sao tình trạng này xảy ra và liệu chỉ cần "mua máy chủ mạnh hơn" có sửa được lỗi này không?

:::step-walkthrough
::step{number="1" title="Truy nguyên nhân từ dữ liệu huấn luyện"}
Đây là hiện tượng **Thiên lệch lịch sử (Historical Bias)**. Trong 10 năm trước, các trường đại học mới thành lập chưa có nhiều sinh viên tốt nghiệp nên dữ liệu hồ sơ trúng tuyển cũ gần như vắng bóng tên các trường này. Mô hình AI chỉ bắt chước quy luật quá khứ nên tự động đánh rớt ứng viên trường mới dù năng lực thực tế tốt.
::
::step{number="2" title="Đánh giá giải pháp kỹ thuật"}
Mua máy chủ mạnh hơn chỉ giúp AI chạy nhanh hơn chứ **không sửa được thiên lệch**, vì nguồn gốc sai lệch nằm ở **dữ liệu đầu vào** và thiếu sự giám sát của con người. Muốn khắc phục, phải làm sạch, cân bằng lại dữ liệu huấn luyện (bỏ các đặc trưng dễ gây định kiến như tên trường, giới tính khi đánh giá kỹ năng) và luôn có chuyên viên nhân sự xem xét lại các hồ sơ bị loại.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi nhận cuộc gọi video có hình mặt và giọng nói giống hệt người thân đang hỏi mượn tiền gấp, em cần làm gì ngay?"}
Cảnh giác nguy cơ giả mạo bằng **Deepfake**: giữ bình tĩnh, không chuyển tiền ngay, tắt cuộc gọi và chủ động gọi lại qua số điện thoại liên lạc gốc quen thuộc hoặc đặt một câu hỏi bí mật riêng của gia đình mà dữ liệu mạng xã hội không thể biết.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai tổng hợp chuẩn THPT).** Một học sinh lớp 12 tên Minh thực hiện dự án nghiên cứu khoa học về bảo vệ dữ liệu cá nhân và ứng xử trên mạng. Xét tính đúng sai của 4 hành động sau:
- a) Minh dán toàn bộ danh sách gồm họ tên, số CCCD và kết quả khám bệnh của 50 bạn trong lớp vào một công cụ chatbot công cộng miễn phí để nhờ tóm tắt thành bảng.
- b) Khi đọc thấy một bình luận xúc phạm ngoại hình một bạn cùng lớp dưới một bức ảnh đã qua chỉnh sửa AI, Minh không hùa theo chia sẻ mà nhắn tin riêng động viên bạn và báo cáo bài viết vi phạm.
- c) Minh dùng AI tạo sinh để gợi ý dàn ý cho bài báo cáo, sau đó tự tìm tài liệu chính thống kiểm chứng số liệu, tự viết nội dung hoàn chỉnh và ghi rõ phần công cụ AI đã hỗ trợ.
- d) Minh tin rằng mọi câu trả lời của chatbot AI đều khách quan tuyệt đối vì máy tính không có cảm xúc cá nhân.

:::method-compare
::method-tab{title="Góc nhìn 1: Đánh giá theo 4 trụ cột Đạo đức và An toàn số"}
- **Ý a) Sai:** Dữ liệu CCCD và hồ sơ sức khỏe là **dữ liệu cá nhân nhạy cảm** được pháp luật bảo vệ. Dán dữ liệu này lên chatbot công cộng có nguy cơ rò rỉ thông tin riêng tư của 50 bạn và có thể bị lưu lại để huấn luyện mô hình.
- **Ý b) Đúng:** Thể hiện tính nhân văn, sự đồng cảm trong thế giới ảo, không tiếp tay phát tán nội dung bắt nạt qua mạng (cyberbullying).
- **Ý c) Đúng:** Sử dụng AI có trách nhiệm và giữ vững liêm chính học thuật (AI đóng vai công cụ tham khảo ý tưởng, người học tự kiểm chứng và minh bạch việc sử dụng).
- **Ý d) Sai:** AI học từ dữ liệu do con người tạo ra nên hoàn toàn có thể nhiễm thiên lệch (Bias) và tự bịa thông tin (Hallucination), không hề khách quan tuyệt đối.
::
::method-tab{title="Góc nhìn 2: Checklist 3 nguyên tắc vàng khi dùng AI hằng ngày"}
1. **Quy tắc riêng tư:** Tuyệt đối không đưa mật khẩu, số CCCD, địa chỉ nhà, hồ sơ bệnh án hoặc tài liệu mật vào chatbot công cộng.
2. **Quy tắc kiểm chứng:** Luôn nghi ngờ và kiểm tra chéo các con số, mốc thời gian, trích dẫn luật do AI viết ra.
3. **Quy tắc nhân văn:** Đứng sau mỗi tài khoản trên mạng là một con người thật có cảm xúc; không chế tạo hoặc chia sẻ ảnh/video Deepfake bôi nhọ người khác.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều câu trắc nghiệm ở chương này hỏi về ranh giới giữa các khái niệm tưởng chừng giống nhau. Em chỉ cần nhớ 4 điểm vướng hay gặp nhất sau:

::trap-alert{title="Vướng 1: Nhầm thiết bị tự động hóa thông thường là Trí tuệ nhân tạo"}
Điều hòa tự tắt khi phòng đủ lạnh, nồi cơm điện tự nhảy nấc hay cửa siêu thị tự mở bằng cảm biến hồng ngoại đều **không phải AI**. Chúng chỉ là mạch điện hoặc chương trình chạy theo quy tắc cố định mà con người lập trình sẵn. Cách kiểm tra nhanh: tự hỏi "Thiết bị này có tự học hay phân tích dữ liệu phức tạp để thích nghi với tình huống mới không?". Nếu chỉ đóng ngắt theo 1 ngưỡng cố định, chọn Không phải AI.
::

::trap-alert{title="Vướng 2: Nhầm AI trò chuyện đa chủ đề hiện nay là AI tổng quát (AGI)"}
Nhiều bạn thấy ChatGPT vừa làm thơ vừa giải thích code nên chọn ngay đó là AI tổng quát (AI mạnh / AGI). Theo chuẩn SGK GDPT 2018, mọi hệ thống AI ứng dụng hiện có đều vẫn thuộc **AI hẹp (AI yếu / ANI)** vì chúng không có nhận thức tự thân, không hiểu thế giới thực như con người và vẫn phụ thuộc dữ liệu huấn luyện thống kê; AGI hiện vẫn chỉ là mục tiêu nghiên cứu tương lai.
::

::trap-alert{title="Vướng 3: Tin rằng AI máy móc luôn khách quan và thông tin luôn chính xác"}
Hai mệnh đề hay bẫy nhất trong Phần II Đúng/Sai là *"AI không có cảm xúc nên luôn công bằng tuyệt đối"* và *"AI học từ dữ liệu khổng lồ nên không bao giờ sai sự thật"*. Cả hai đều **Sai**: dữ liệu đầu vào thiên lệch sẽ sinh ra mô hình thiên lệch (Bias), còn cơ chế sinh từ theo xác suất sẽ dẫn đến ảo giác thông tin (Hallucination).
::

::trap-alert{title="Vướng 4: Nhầm lẫn khi đọc thuật ngữ tiếng Việt giữa 3 bộ sách"}
Một số đề dùng cặp thuật ngữ "AI yếu / AI mạnh" (KNTT), số khác dùng "AI hẹp / AI tổng quát" hoặc viết tắt tiếng Anh "ANI / AGI". Thực chất chúng chỉ cùng hai khái niệm tương ứng: AI yếu = AI hẹp = ANI; AI mạnh = AI tổng quát = AGI.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 1 Tin học 12 (phần chung cho cả hai nhánh CS và ICT):

### Mẫu trình bày nội dung tối ưu

1. **Bảng đối chiếu 3 cột: Tự động hóa truyền thống vs AI hẹp (ANI) vs AI tổng quát (AGI).** Dùng cùng một ví dụ (như phân loại rác hoặc hỗ trợ y tế) đi qua cả 3 cột để học sinh thấy ranh giới sắc nét thay vì học thuộc định nghĩa trừu tượng.
2. **Bản đồ 5 đặc trưng AI gắn ví dụ đời thực Việt Nam.** Camera phạt nguội giao thông, trợ lý ảo tiếng Việt, lọc tin nhắn rác ngân hàng, hệ chuyên gia chẩn đoán.
3. **Bộ sưu tập "Hồ sơ sự cố AI" (Case Study Cards).** Cấu trúc thống nhất 3 phần: Sự cố xảy ra -> Nguyên nhân kỹ thuật (Bias / Hallucination / Deepfake) -> Quy tắc phòng vệ của người dùng.
4. **Danh sách kiểm tra sử dụng AI có trách nhiệm (Task List).** Phân biệt dùng AI để giải thích khái niệm, gợi ý lỗi sai với hành vi dùng AI làm hộ bài nộp nguyên bản.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** GFM Table, Alert Callouts (`ComarkMarkdownRenderer`) và `LogicTileSorterManipulative` (`interactive-lab.ts`, dùng cho bài kéo thả phân loại 12 ứng dụng vào 2 giỏ "Tự động hóa theo luật cứng" và "Ứng dụng AI", hoặc phân loại theo 5 đặc trưng AI).
- **Khối mới đề xuất (`ai-fact-check-lab` - P1):** Mô phỏng đoạn trả lời ngắn của chatbot AI có cài sẵn chi tiết đúng và chi tiết "ảo giác" để học sinh bấm đánh dấu và kiểm chứng nguồn gốc.
- **Khối mới đề xuất (`::tf-statement-drill` - P0 và `::comparison-cards` - P2):** Luyện câu hỏi Phần II Đúng/Sai giải thích từng ý a, b, c, d và hiển thị thẻ so sánh 3 cột thích ứng tốt trên màn hình di động.

````markdown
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
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | 3 đến 4 câu ở Phần I (0,75 đến 1,0 điểm) và tình huống đạo đức AI / kiểm chứng thông tin ở Phần II chung | NB đến VD | Chương 4 lớp 12 nhánh CS (Học máy định lượng) |
| ĐGNL (HSA, V-ACT, TSA) | Bài đọc hiểu liên môn về công nghệ AI tạo sinh, tác động xã hội và tư duy phê phán khoa học | TH đến VD | Phân tích dữ liệu và lập luận logic |

- **Tỷ lệ ngân hàng bài tập tương tự:** Mức NB (40%, nêu tên 5 đặc trưng, nhận diện ứng dụng và rủi ro cơ bản); Mức TH (40%, phân biệt AI với tự động hóa cứng, phân biệt ANI/AGI, xác định đặc trưng nổi bật); Mức VD (20%, câu hỏi Phần II Đúng/Sai chẩn đoán nguyên nhân thiên lệch/ảo giác và ứng xử an toàn dữ liệu).

### Điểm mù kỹ thuật cần lưu ý

1. **Nội dung nhanh lỗi thời nếu chỉ nêu ví dụ AI trước năm 2022.** Cần giữ đủ ví dụ chuẩn SGK (MYCIN, AlphaGo) để phục vụ thi THPT, nhưng phải song hành với AI tạo sinh (LLM, tạo ảnh, giọng nói) để minh họa Hallucination và Deepfake.
2. **Liên kết thực hành trực tiếp với chính `ByokFollowUpChatCard` của Ahademy.** Dùng chính gia sư AI của nền tảng để dạy học sinh kỹ năng đặt câu hỏi có ngữ cảnh và kiểm chứng chéo câu trả lời ngay trong lúc học.
3. **Chuẩn hóa thuật ngữ giữa 3 bộ sách.** Ghi song song cả "AI yếu / AI mạnh" và "AI hẹp / AI tổng quát (ANI / AGI)" để học sinh không bỡ ngỡ với đề thi thử các tỉnh.
4. **Phân tách rạch ròi Chương 1 lớp 12 (định tính, chung CS và ICT) với Chương 4 nhánh CS (Học máy định lượng).** Không nhồi công thức hồi quy tuyến tính hay đạo hàm vào Chương 1 làm quá tải học sinh nhánh ICT.
5. **Bổ sung kịch bản checklist xác minh nội dung giả mạo đa phương tiện.** Tạo bài thực hành phản xạ trước cuộc gọi Deepfake (gọi lại số gốc, đặt câu hỏi bí mật gia đình, không chuyển tiền vội).
