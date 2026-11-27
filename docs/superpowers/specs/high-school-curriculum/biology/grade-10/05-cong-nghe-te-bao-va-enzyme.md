---
topicId: bio-10-05
subject: biology
grade: 10
chapterNumber: 5
title: "Công nghệ tế bào và enzyme"
gdpt2018Textbooks:
  kntt: "Bài 19 (Công nghệ tế bào trong SGK cốt lõi) và Chuyên đề học tập Sinh học 10 (Chuyên đề 1: Công nghệ tế bào và một số thành tựu; Chuyên đề 2: Công nghệ enzyme và ứng dụng; Chuyên đề 3: Công nghệ vi sinh vật xử lí ô nhiễm môi trường)"
  ctst: "Bài 21 (Công nghệ tế bào trong SGK cốt lõi) và Chuyên đề học tập Sinh học 10 (Chuyên đề 1: Công nghệ tế bào; Chuyên đề 2: Công nghệ enzyme với thực hành bromelain/papain; Chuyên đề 3: Công nghệ vi sinh vật xử lí môi trường)"
  cd: "Chủ đề 7 Bài 16 (Công nghệ tế bào trong SGK cốt lõi) và Chuyên đề học tập Sinh học 10 (3 chuyên đề về Công nghệ tế bào, Công nghệ enzyme theo 6 nhóm ngành công nghiệp, và Công nghệ vi sinh vật xử lí môi trường)"
examWeight:
  thptQuocGia2025: "Trọng số trực tiếp 4-6% (tập trung ở công nghệ tế bào thực vật, động vật, nhân bản vô tính và ứng dụng enzyme trong sản xuất), thường xuất hiện trong các câu tích hợp di truyền và công nghệ sinh học lớp 12"
  dgnl: "Xuất hiện đều trong HSA, V-ACT và TSA (2-3 câu mỗi đề) dưới dạng tình huống chọn giống (tế bào trần, hạt phấn, tế bào gốc iPSC) và bài toán tối ưu quy trình enzyme cố định"
estimatedStudyHours: 10
prerequisites:
  - bio-10-01
  - bio-10-02
  - bio-10-03
  - bio-10-04
unlocks:
  - bio-11-04
  - bio-11-05
  - bio-12-01
  - bio-12-02
  - bio-12-04
---

# Chương 5: Công nghệ tế bào và enzyme

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Chương cuối của Sinh học 10 thực chất không đưa thêm một lý thuyết hoàn toàn xa lạ nào, mà chính là nơi em thấy toàn bộ bốn chương trước **biến thành sản phẩm ngoài đời thật**. Nguyên phân biến thành kỹ thuật nhân giống hàng triệu cây lan sạch bệnh; giảm phân kết hợp colchicine biến thành kỹ thuật tạo giống thuần chỉ sau 1 thế hệ; màng sinh chất biến thành dung hợp tế bào trần; còn động học enzyme biến thành dây chuyền cố định enzyme trong nhà máy thực phẩm.

Hãy hình dung câu chuyện công nghệ bằng hai hình ảnh rất dễ nhớ:

- **Công nghệ tế bào thực vật giống như mở khóa lại bản thiết kế tòa nhà.** Một tế bào lá bình thường vẫn mang trọn bộ gene của cả cây, giống người kỹ sư giữ trọn bản vẽ cả tòa nhà dù đang chuyên làm nhiệm vụ làm cửa sổ. Khi đặt vào môi trường vô trùng và gạt công tắc hormone (**tỉ lệ auxin trên cytokinin**), tế bào đó xóa vai trò cũ (phản biệt hóa thành mô sẹo callus) rồi mọc lại thành một cây con hoàn chỉnh giống hệt cây mẹ.
- **Công nghệ cố định enzyme giống như buộc chặt dụng cụ vào bàn làm việc.** Nếu thả tự do bột enzyme vào bồn sữa, xong một mẻ em đành bỏ luôn lượng enzyme đó. Ngược lại, nếu gắn chặt enzyme lên hạt gel hoặc cột lọc (enzyme cố định), dòng sữa chảy qua được biến đổi thành sữa không lactose tinh khiết, còn enzyme vẫn ở lại cột dùng tiếp hàng chục mẻ sau.

Nhờ hai ý tưởng cốt lõi đó, em sẽ giải thích ngay cách người ta nhân giống chuối tiêu hồng và lan hồ điệp hàng loạt, cách tạo ra sữa cho người không tiêu hóa được lactose, cách bột giặt sinh học đánh bay vết dầu mỡ và vết máu ngay trong nước lạnh $30^\circ\text{C}$, hay cách tạo tế bào gốc đa năng cảm ứng (iPSC) tránh được cả rào cản đạo đức lẫn thải ghép miễn dịch.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều) và Chuyên đề 10"}
Phần **Công nghệ tế bào** nằm trong SGK cốt lõi, còn toàn bộ mảng **Công nghệ enzyme** (sản xuất chế phẩm, cố định enzyme) và phần nâng cao về **tế bào gốc, xử lí môi trường** nằm trong **Chuyên đề học tập Sinh học 10**:

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Công nghệ tế bào cốt lõi | Bài 19 đặt ngay cuối Chương 5 (sau Giảm phân) | Bài 21 đặt cuối Chương 4 (sau phân bào) | Chủ đề 7 Bài 16 tách thành chủ đề ứng dụng độc lập |
| Chuyên đề 1 (Công nghệ tế bào) | Phân tích sâu tế bào gốc phôi, trưởng thành, iPSC và đạo đức sinh học | Nhấn mạnh dự án vi nhân giống và sơ đồ chỉnh tỉ lệ auxin/cytokinin | Đối chiếu quy trình thực vật với động vật kèm thành tựu tại Việt Nam |
| Chuyên đề 2 (Công nghệ enzyme) | Quy trình 5 bước sản xuất chế phẩm và 4 kỹ thuật cố định enzyme | Thực hành tách bromelain (dứa) và papain (đu đủ) làm mềm thịt | Hệ thống hóa ứng dụng enzyme theo 6 nhóm ngành công nghiệp |
| Chuyên đề 3 (Môi trường) | Liên kết vi sinh vật và enzyme trong xử lí nước thải, làm phân compost | Dự án xử lí ô nhiễm địa phương bằng chế phẩm vi sinh | Nhấn mạnh bùn hoạt tính hiếu khí, hầm biogas kị khí và phân hủy dầu mỏ |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dạng bài dưới đây đi từ **Hiểu gốc vấn đề** đến ba ví dụ tăng dần độ khó (gồm cả phần cốt lõi và phần Chuyên đề 10).

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Công nghệ tế bào thực vật (vi nhân giống, tế bào trần, hạt phấn)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đằng sau ba kỹ thuật thực vật kinh điển chỉ có đúng ba cơ chế tế bào mà em đã quen từ các chương trước:

1. **Vi nhân giống (nuôi cấy mô):** Dựa trên **tính toàn năng** và cơ chế **nguyên phân**, nên cây con giữ nguyên kiểu gene cây mẹ. Điểm mấu chốt không nằm ở nồng độ riêng lẻ của từng hormone mà ở **tỉ lệ $\text{auxin/cytokinin}$**: auxin (sinh ra ở ngọn đi xuống) kích thích **ra rễ**, còn cytokinin (sinh ra ở rễ đi lên) kích thích **ra chồi**. Vì vậy tỉ lệ $\text{auxin/cytokinin}$ cân bằng tạo mô sẹo (callus); tỉ lệ thấp (giàu cytokinin) đẩy ra chồi; tỉ lệ cao (giàu auxin) đẩy ra rễ.
2. **Dung hợp tế bào trần (lai tế bào sinh dưỡng):** Muốn hai tế bào thực vật hòa làm một thì phải bóc bỏ lớp tường cứng bên ngoài bằng hỗn hợp **cellulase và pectinase** để tạo tế bào trần (protoplast), rồi dùng chất PEG hoặc xung điện cho chúng hòa nhập. Kết quả cộng gộp toàn bộ bộ NST lưỡng bội của hai loài thành **$2n_A + 2n_B$ (thể song nhị bội hữu thụ)**, giúp lai được hai loài khác nhau hoàn toàn.
3. **Nuôi cấy hạt phấn/noãn kết hợp lưỡng bội hóa:** Cây dị hợp $k$ cặp gene ($AaBbDd$) có $2^k$ loại hạt phấn đơn bội ($n$). Nếu chỉ nuôi hạt phấn thành cây $n$, cây yếu và **bất thụ** (vì không có cặp tương đồng để giảm phân). Xử lí thêm **colchicine** (chặn thoi phân bào như Chương 3) sẽ nhân đôi thành $2^k$ dòng thuần chủng $2n$ đồng hợp tất cả các cặp gene chỉ trong 1 thế hệ, đẩy xác suất dòng đồng hợp trội $AABBDD$ lên $\frac{1}{2^k}$ (cao gấp $2^k$ lần so với $\frac{1}{4^k}$ khi tự thụ phấn!).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong phòng nuôi cấy mô thực vật, mô sẹo (callus) của cây hoa cúc được chuyển vào 3 bình môi trường MS có bổ sung các nồng độ hormone sinh trưởng như sau:
- Bình 1: $2{,}0\text{ mg/L}$ auxin và $0{,}2\text{ mg/L}$ cytokinin.
- Bình 2: $0{,}2\text{ mg/L}$ auxin và $2{,}0\text{ mg/L}$ cytokinin.
- Bình 3: $1{,}0\text{ mg/L}$ auxin và $1{,}0\text{ mg/L}$ cytokinin.
Hãy dự đoán hình thái phát triển chủ yếu ở từng bình và cho biết phương pháp nhân giống này có tạo ra các cây con đồng nhất kiểu gene hay không.

:::step-walkthrough
::step{number="1" title="Tính tỉ lệ auxin/cytokinin ở từng bình"}
- Bình 1: tỉ lệ $\text{auxin/cytokinin} = \frac{2{,}0}{0{,}2} = 10$ (rất cao, ưu thế auxin) $\implies$ kích thích **ra rễ**.
- Bình 2: tỉ lệ $\text{auxin/cytokinin} = \frac{0{,}2}{2{,}0} = 0{,}1$ (rất thấp, ưu thế cytokinin) $\implies$ kích thích **phát sinh chồi**.
- Bình 3: tỉ lệ $\text{auxin/cytokinin} = \frac{1{,}0}{1{,}0} = 1$ (cân bằng) $\implies$ tiếp tục tăng sinh **mô sẹo (callus)**.
::
::step{number="2" title="Kết luận đặc điểm di truyền của cây con"}
Vi nhân giống chỉ dựa trên **nguyên phân** từ tế bào soma ban đầu (không qua giảm phân và thụ tinh), nên toàn bộ các cây hoa cúc con đều có **kiểu gene đồng nhất giống hệt cây mẹ**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Để tạo giống cây lai giữa khoai tây ($2n_A = 24$) và cà chua ($2n_B = 24$), các nhà khoa học tiến hành dung hợp tế bào trần. Trả lời hai câu hỏi: (a) Cần dùng cặp enzyme nào để loại bỏ thành tế bào thực vật? (b) Cây lai sinh dưỡng thu được có bộ NST bằng bao nhiêu và có khả năng sinh sản hữu tính (hữu thụ) bình thường hay không? So sánh với con lai thu được nếu đem thụ phấn hữu tính trực tiếp hai loài này (giả sử có thể thụ tinh).

:::step-walkthrough
::step{number="1" title="Chọn enzyme tách thành tế bào và tính bộ NST tế bào lai"}
- Thành tế bào thực vật cấu tạo từ sợi cellulose và chất gắn pectin, nên cần dùng hỗn hợp **cellulase và pectinase** để giải phóng tế bào trần.
- Khi dung hợp hai tế bào soma nguyên vẹn, bộ NST của tế bào lai là tổng bộ NST lưỡng bội của cả hai loài: $2n_A + 2n_B = 24 + 24 = \mathbf{48\text{ NST}}$.
::
::step{number="2" title="Phân tích khả năng sinh sản hữu tính"}
Cây lai tế bào trần ($2n_A + 2n_B = 48$) chứa đủ cả cặp tương đồng của khoai tây ($2n_A$) lẫn cặp tương đồng của cà chua ($2n_B$) nên giảm phân bình thường tạo giao tử $n_A + n_B$ và **hữu thụ**. Ngược lại, nếu thụ phấn hữu tính khác loài (giao tử $n_A + n_B = 24$), các NST không có cặp tương đồng nên cây lai bị **bất thụ**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi nuôi hạt phấn của cây có kiểu gene AaBBddEe rồi lưỡng bội hóa bằng colchicine, tạo tối đa bao nhiêu dòng thuần chủng?"}
Số cặp dị hợp của cây là $k = 2$ (gồm $Aa$ và $Ee$; còn $BB$ và $dd$ đã đồng hợp). Cây tạo tối đa $2^2 = 4$ loại hạt phấn ($ABdE, ABde, aBdE, abde$... cụ thể là $ABdE, ABde, aBdE, aBde$), nên lưỡng bội hóa tạo tối đa **$4$ dòng thuần chủng**.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một trung tâm công nghệ sinh học thực hiện đồng thời hai quy trình trên thực vật:
- **Quy trình 1 (Nuôi cấy hạt phấn và lưỡng bội hóa):** Lấy hạt phấn từ cây cà chua dị hợp 3 cặp gene phân li độc lập có kiểu gene $AaBbDd$ ($2n = 24$), nuôi cấy tạo mô đơn bội rồi xử lí colchicine lưỡng bội hóa $100\%$ thành cây hoàn chỉnh.
- **Quy trình 2 (Dung hợp tế bào trần):** Tách thành tế bào cây A ($2n_A = 24$, kiểu gene nhân $AAbb$, lục lạp mang gene kháng thuốc diệt cỏ $R^+$) và cây B ($2n_B = 48$, kiểu gene nhân $ddEE$, lục lạp nhạy cảm $R^-$), dung hợp bằng chất PEG và tái sinh cây lai soma.
Hãy xác định: (a) Số kiểu gene tối đa và tỉ lệ dòng cây $AABBDD$ ở Quy trình 1, so sánh hiệu quả tạo dòng đồng hợp trội này với việc cho $AaBbDd$ tự thụ phấn 1 đời; (b) Bộ NST và kiểu gene nhân của cây lai ở Quy trình 2, cùng hiện tượng có thể xảy ra ở hệ gene lục lạp khi các chồi tái sinh phân chia.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích chi tiết từng quy trình"}
- **Quy trình 1:** Cây $AaBbDd$ giảm phân tạo $2^3 = 8$ loại hạt phấn đơn bội ($n = 12$) có tỉ lệ bằng nhau $\frac{1}{8}$ mỗi loại. Xử lí colchicine nhân đôi toàn bộ bộ NST đơn bội thành lưỡng bội đồng hợp ($2n = 24$). Vậy thu được tối đa **8 kiểu gene khác nhau** và $100\%$ là dòng thuần chủng. Tỉ lệ dòng $AABBDD$ đúng bằng tỉ lệ hạt phấn $ABD$ là $\frac{1}{8} = 12{,}5\%$. Trong khi đó, nếu cho $AaBbDd$ tự thụ phấn 1 đời, tỉ lệ $AABBDD$ chỉ là $\left(\frac{1}{4}\right)^3 = \frac{1}{64} \approx 1{,}56\%$ (**thấp hơn 8 lần**).
- **Quy trình 2:** Tế bào lai soma mang tổng bộ NST $2n_A + 2n_B = 24 + 48 = \mathbf{72\text{ NST}}$ (thể song nhị bội hữu thụ) với kiểu gene nhân $AAbbddEE$. Sau giai đoạn tăng sinh mô sẹo, giảm tỉ lệ $\text{auxin/cytokinin}$ để kích thích ra chồi rồi tăng tỉ lệ $\text{auxin/cytokinin}$ để kích thích ra rễ.
::
::method-tab{title="Góc nhìn 2: Soi hiện tượng phân li tế bào chất ở lục lạp"}
Điểm nâng cao rất hay ra trong đề Đúng/Sai của Quy trình 2 nằm ở **tế bào chất**:
- Khi dung hợp tế bào trần A và B, không chỉ hai nhân hòa nhập mà **tế bào chất của A (chứa lục lạp $R^+$) và B (chứa lục lạp $R^-$) cũng trộn lẫn vào nhau**.
- Qua các lần nguyên phân liên tiếp tạo mô sẹo và chồi, các lục lạp phân chia ngẫu nhiên về hai tế bào con (phân li tế bào chất). Nhờ vậy từ cùng một khối tế bào lai, ta có thể sàng lọc được các chồi cây lai vừa mang bộ gene nhân kết hợp $AAbbddEE$, vừa mang lục lạp kháng thuốc diệt cỏ $R^+$ khi nuôi trên môi trường có thuốc diệt cỏ!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Công nghệ tế bào động vật, nhân bản vô tính và tế bào gốc" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn không bao giờ nhầm vai trò các cá thể trong bài toán nhân bản vô tính hay cấy truyền phôi, em hãy tách bài toán thành đúng **3 câu hỏi gọn**:
1. **Nhân tế bào đến từ đâu?** Toàn bộ **hệ gene nhân** (quyết định đại đa số kiểu hình và **giới tính XX/XY**) của con sinh ra giống $100\%$ cá thể cho nhân này.
2. **Tế bào trứng (đã hút bỏ nhân) đến từ đâu?** Phần **tế bào chất** của trứng chứa rất nhiều **ty thể**, nên **hệ gene ty thể** của con sinh ra giống cá thể cho trứng. (Vì thế nói con nhân bản "giống hệt $100\%$ cá thể cho nhân về toàn bộ vật chất di truyền" là **Sai**!).
3. **Cá thể mang thai hộ là ai?** Chỉ cung cấp tử cung nuôi dưỡng phôi phát triển, **không đóng góp vật chất di truyền** nào cho con.

Còn với **tế bào gốc**, độ "đa tài" (tiềm năng biệt hóa) giảm dần theo 4 bậc: **Toàn năng** (hợp tử đến phôi 8 tế bào: tạo được cả phôi lẫn nhau thai) $\to$ **Vạn năng** (tế bào gốc phôi ESC và tế bào gốc đa năng cảm ứng iPSC: tạo mọi tế bào cơ thể trừ nhau thai) $\to$ **Đa năng** (tế bào gốc trưởng thành tủy xương tạo các dòng tế bào máu) $\to$ **Đơn năng** (chỉ tạo đúng 1 loại tế bào). Trong đó, **iPSC** được tái lập trình từ tế bào soma trưởng thành của chính bệnh nhân nên tránh được cả vấn đề đạo đức phá hủy phôi lẫn nguy cơ thải ghép miễn dịch.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xếp bốn loại tế bào gốc sau vào đúng bậc tiềm năng biệt hóa (toàn năng, vạn năng, đa năng):
1. Tế bào của phôi người giai đoạn 4 tế bào.
2. Tế bào gốc lấy từ khối tế bào bên trong (ICM) của phôi nang (ESC).
3. Tế bào gốc tạo máu nằm trong tủy xương người trưởng thành.
4. Tế bào gốc đa năng cảm ứng (iPSC) tạo bằng cách tái lập trình tế bào da người trưởng thành.

:::step-walkthrough
::step{number="1" title="Phân biệt ranh giới giữa toàn năng và vạn năng"}
- **Phôi giai đoạn 4 tế bào:** Thuộc nhóm **tế bào gốc toàn năng (totipotent)** vì mỗi tế bào vẫn đủ khả năng phát triển thành cả cơ thể hoàn chỉnh lẫn các mô ngoài phôi (nhau thai).
- **ESC (khối tế bào trong phôi nang) và iPSC:** Thuộc nhóm **tế bào gốc vạn năng (pluripotent)**, biệt hóa được thành mọi loại tế bào thuộc 3 lá phôi của cơ thể nhưng không tạo được nhau thai.
::
::step{number="2" title="Xác định nhóm đa năng và ưu điểm của iPSC"}
- **Tế bào gốc tạo máu tủy xương:** Thuộc nhóm **tế bào gốc đa năng (multipotent)**, chuyên biệt hóa thành các tế bào máu (hồng cầu, bạch cầu, tiểu cầu).
- **Ưu điểm của iPSC so với ESC:** Tạo ra từ tế bào da/máu của chính bệnh nhân nên **không phải phá hủy phôi người** (tránh tranh cãi đạo đức) và **không bị hệ miễn dịch bệnh nhân thải ghép**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Các nhà khoa học nhân bản vô tính một chú cừu bằng cách lấy nhân tế bào tuyến vú của cừu cái mặt trắng X ($2n = 54$, kiểu gene nhân $WW$, DNA ty thể $mt_X$) chuyển vào tế bào trứng đã loại bỏ nhân của cừu cái mặt đen Y (kiểu gene nhân $ww$, DNA ty thể $mt_Y$). Phôi phát triển từ tế bào lai được cấy vào tử cung của cừu cái mang thai hộ Z (mặt nâu, kiểu gene nhân $ww$, DNA ty thể $mt_Z$). Hãy xác định kiểu hình mặt, giới tính, kiểu gene nhân và DNA ty thể của cừu con sinh ra.

:::step-walkthrough
::step{number="1" title="Truy nguồn hệ gene nhân để chốt kiểu hình và giới tính"}
Nhân tế bào của cừu con có nguồn gốc $100\%$ từ nhân tế bào tuyến vú cừu X, nên cừu con có bộ NST $2n = 54$, kiểu gene nhân **$WW$**, kiểu hình **mặt trắng** và giới tính **cái** giống hệt cừu X.
::
::step{number="2" title="Truy nguồn tế bào chất để chốt DNA ty thể"}
Tế bào chất chứa hàng nghìn ty thể đến từ tế bào trứng đã loại nhân của cừu Y, nên hệ gene ty thể của cừu con chủ yếu là **$mt_Y$**. Cừu Z chỉ mang thai hộ nên không truyền DNA nhân hay ty thể cho cừu con.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thay cừu X bằng một chú cừu ĐỰC mặt trắng ($WW, XY$) cho nhân tế bào da vào trứng loại nhân của cừu cái Y thì cừu con sinh ra có giới tính gì?"}
Giới tính do cặp NST giới tính trong **nhân** quyết định, nên cừu con sẽ là **cừu đực ($XY$)** mặt trắng (không bị ảnh hưởng bởi việc tế bào trứng ban đầu đến từ con cái Y).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một trang trại ứng dụng hai kỹ thuật sinh sản hiện đại trên đàn bò sữa cao sản:
- *Kỹ thuật I (Cấy truyền phôi):* Thu một phôi sớm từ bò cái cao sản mẹ A phối với bò đực giống B, tách phôi thành 4 phôi nhỏ rồi cấy vào tử cung của 4 bò cái nhận phôi khác nhau (C1, C2, C3, C4).
- *Kỹ thuật II (Chuyển nhân nhân bản vô tính):* Lấy nhân tế bào xôma của bò cái cao sản A chuyển vào trứng đã loại nhân của bò cái địa phương D rồi cấy vào bò mang thai hộ E.
Xét tính đúng sai của bốn nhận định sau:

- a) Bốn con bê sinh ra từ Kỹ thuật I có cùng giới tính và cùng hệ gene nhân, nhưng mang một nửa vật chất di truyền nhân từ bò đực B.
- b) Con bê sinh ra từ Kỹ thuật II có toàn bộ vật chất di truyền (cả nhân và tế bào chất) giống hệt $100\%$ bò cái A.
- c) Nếu tách phôi sớm ở Kỹ thuật I khi phôi mới chỉ ở giai đoạn 4 tế bào, mỗi tế bào tách ra có tiềm năng phát triển thành một phôi hoàn chỉnh nhờ tính toàn năng.
- d) Bò mang thai hộ E trong Kỹ thuật II quyết định màu lông của con bê sinh ra thông qua quá trình nuôi dưỡng thai.

:::method-compare
::method-tab{title="Góc nhìn 1: Ma trận Nhân - Tế bào chất - Phôi"}
- Ý a) **Đúng.** Bốn phôi tách từ cùng một hợp tử (nhận nhân từ tinh trùng bò B và trứng bò A) giống hệt sinh đôi cùng trứng nhân tạo: cùng giới tính và cùng hệ gene nhân.
- Ý b) **Sai.** Con bê Kỹ thuật II giống bò A về **hệ gene nhân**, nhưng phần lớn **DNA ty thể (tế bào chất)** nhận từ tế bào trứng của bò cái địa phương D.
- Ý c) **Đúng.** Tế bào phôi giai đoạn 1-8 tế bào vẫn là tế bào gốc toàn năng.
- Ý d) **Sai.** Bò mang thai hộ E chỉ cung cấp dinh dưỡng qua nhau thai, không làm thay đổi hệ gene quy định màu lông từ bò A.
::
::method-tab{title="Góc nhìn 2: Kiểm tra 2 từ khóa bẫy kinh điển"}
- Bẫy 1 ở ý b): cụm từ **"toàn bộ vật chất di truyền giống hệt $100\%$**" gần như luôn là bẫy trong câu hỏi chuyển nhân vô tính vì bỏ quên DNA ty thể ở tế bào trứng cho nhân.
- Bẫy 2 ở ý a): đừng nhầm cấy truyền phôi với nhân bản vô tính. Cấy truyền phôi vẫn xuất phát từ **thụ tinh hữu tính (A $\times$ B)** nên con mang vật chất di truyền của cả bố lẫn mẹ, chỉ là các con trong cùng ổ phôi thì giống nhau.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Nguồn thu nhận và 4 phương pháp cố định enzyme (Chuyên đề 10)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong công nghiệp, **vi sinh vật** vượt xa thực vật và động vật khi làm nguồn thu nhận enzyme vì 4 lý do kinh tế rất thực tế: sinh sản cực nhanh (vài chục phút một thế hệ), ăn được phụ phẩm nông nghiệp rẻ tiền (rỉ đường, cám gạo), sản xuất quanh năm không phụ thuộc mùa vụ hay đất đai, và rất dễ chỉnh sửa gene tăng năng suất.

Khi đã thu được enzyme, muốn dùng đi dùng lại nhiều mẻ mà không thất thoát theo sản phẩm, kỹ sư dùng **4 cách cố định enzyme** lên giá thể, mỗi cách đánh đổi giữa **độ bền giữ enzyme**, **nguy cơ che mất trung tâm hoạt động** và **độ thoáng cho cơ chất lớn đi vào**:
1. **Hấp phụ vật lí:** Dán nhẹ enzyme lên bề mặt hạt mang bằng lực tĩnh điện/Van der Waals $\to$ nhẹ nhàng giữ nguyên hoạt tính, dễ làm, thoáng cho cơ chất lớn nhưng dễ bị rửa trôi nếu pH hay nồng độ muối đổi.
2. **Liên kết cộng hóa trị:** Khóa chặt bằng liên kết hóa học bền vững $\to$ bền nhất, không rơi rụng, nhưng phản ứng gắn dễ vô tình khóa trúng trung tâm hoạt động.
3. **Tạo liên kết ngang (cross-linking):** Dán các phân tử enzyme với nhau thành mạng lưới không cần chất mang ngoài $\to$ mật độ cao nhưng có thể giảm hoạt tính.
4. **Nhốt trong gel hoặc vi nang (như hạt gel calcium alginate):** Nhốt enzyme vào lồng lưới polymer $\to$ enzyme tự do nguyên vẹn bên trong không bị biến đổi hóa học, rất hợp với **cơ chất phân tử nhỏ** (như lactose, glucose), nhưng **thất bại với cơ chất khổng lồ** (tinh bột, protein lớn) vì phân tử cơ chất không chui lọt lỗ gel!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Chọn đúng loại enzyme ứng dụng tương ứng với bốn tình huống thực tế sau: (1) làm trong nước ép táo, cam bị đục lợn cợn pectin, (2) sản xuất sữa không đường lactose cho người bị đau bụng khi uống sữa bò, (3) trộn vào bột giặt sinh học giúp tẩy sạch vết trứng, máu và dầu mỡ ở nước lạnh, (4) dùng trong cấp cứu làm tan cục máu đông ở bệnh nhân nhồi máu cơ tim.

:::step-walkthrough
::step{number="1" title="Khớp cơ chất cần phá hủy với tên enzyme tương ứng"}
- **(1) Làm trong nước quả:** Cần phân giải chất pectin gây đục $\implies$ dùng **pectinase**.
- **(2) Sữa tách lactose:** Cần thủy phân đường đôi lactose thành glucose và galactose dễ tiêu $\implies$ dùng **lactase ($\beta$-galactosidase)**.
::
::step{number="2" title="Xác định enzyme bột giặt và y dược"}
- **(3) Bột giặt sinh học:** Vết máu, trứng giàu protein và dầu mỡ giàu lipid $\implies$ dùng **protease và lipase** chịu kiềm, hoạt động tốt ở nhiệt độ thấp.
- **(4) Tan cục máu đông:** Dùng enzyme y dược như **streptokinase** (hoặc urokinase) kích hoạt phân hủy sợi fibrin của cục máu đông.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong bài thực hành Chuyên đề 2, một học sinh đổ nước ép dứa tươi vào cốc thạch gelatin đã đông cứng (Ống 1) và đổ nước dứa đóng hộp đã qua thanh trùng nhiệt vào cốc thạch gelatin thứ hai (Ống 2). Sau 1 giờ ở nhiệt độ phòng, thạch ở Ống 1 hóa lỏng hoàn toàn còn thạch ở Ống 2 vẫn đông cứng bình thường. Hãy giải thích kết quả thí nghiệm này. Ngoài ra, trong sản xuất sữa tách lactose bằng enzyme lactase, tại sao sữa thành phẩm lại có vị **ngọt hơn** sữa tươi ban đầu dù không hề cho thêm đường?

:::step-walkthrough
::step{number="1" title="Giải thích thí nghiệm dứa tươi và dứa đóng hộp trên gelatin"}
Thạch gelatin có bản chất là protein (collagen thủy phân) tạo mạng lưới giữ nước đông đặc. Nước ép dứa tươi chứa enzyme protease **bromelain** còn hoạt tính nên thủy phân đứt các chuỗi protein gelatin làm thạch hóa lỏng. Trong nước dứa đóng hộp, quá trình gia nhiệt thanh trùng đã làm **biến tính mất hoạt tính bromelain** nên thạch vẫn đông cứng.
::
::step{number="2" title="Giải thích độ ngọt tăng lên của sữa tách lactose"}
Một phân tử đường lactose bị lactase cắt thành **glucose và galactose**. Về mặt cảm quan, hỗn hợp đường đơn glucose + galactose có độ ngọt cao hơn hẳn đường đôi lactose ban đầu, nên sữa tách lactose tự nhiên có vị ngọt hơn.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Sắp xếp 5 bước chuẩn sản xuất một chế phẩm enzyme công nghiệp từ vi sinh vật"}
(1) Tuyển chọn/cải biến chủng vi sinh vật cho năng suất cao $\to$ (2) Lên men nuôi cấy trong nồi bioreactor $\to$ (3) Tách chiết thu dịch enzyme thô $\to$ (4) Tinh sạch (kết tủa, lọc màng, sắc kí) $\to$ (5) Cố định enzyme hoặc đóng gói chế phẩm thương mại.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một nhà máy muốn chuyển đổi từ việc sử dụng enzyme **nhốt trong hạt gel calcium alginate** (đang dùng rất tốt để thủy phân đường lactose $342\text{ Da}$ thành glucose và galactose) sang áp dụng chính phương pháp nhốt gel đó để thủy phân **tinh bột có khối lượng phân tử lớn** thành đường maltose ở quy mô công nghiệp. Tuy nhiên sau khi thử nghiệm, tốc độ phản ứng gần như bằng 0 dù hoạt độ enzyme amylase trước khi nhốt vẫn rất cao. Hãy giải thích nguyên nhân thất bại và đề xuất phương pháp cố định thay thế phù hợp hơn nếu dòng dịch chảy qua cột có tốc độ cao và pH dao động nhẹ.

:::method-compare
::method-tab{title="Góc nhìn 1: Đối chiếu 3 tiêu chí khuếch tán, độ bền và hoạt tính"}
- **Nguyên nhân thất bại với nhốt gel:** Hạt gel calcium alginate tạo mạng lưới lỗ xốp kích thước nhỏ. Phân tử lactose ($342\text{ Da}$) rất nhỏ nên dễ chui qua lỗ gel vào gặp lactase, nhưng phân tử tinh bột (polysaccharide hàng chục nghìn Da) **quá cồng kềnh không thể khuếch tán qua màng gel** để tiếp cận amylase nằm bên trong.
- **Lựa chọn thay thế:** Cần chuyển enzyme amylase ra **bề mặt ngoài chất mang rắn** thay vì nhốt vào trong lòng gel. Vì dòng dịch chảy tốc độ cao và pH dao động nhẹ (nếu dùng hấp phụ vật lí yếu thì enzyme dễ bị rửa trôi mất), phương pháp tối ưu là **liên kết cộng hóa trị trên bề mặt hạt mang xốp** (giữ chặt enzyme trước dòng chảy và pH thay đổi, đồng thời lộ trung tâm hoạt động ra ngoài cho tinh bột tiếp xúc trực tiếp).
::
::method-tab{title="Góc nhìn 2: Phân tích đồ thị bền nhiệt và giới hạn cố định"}
Một điểm cần lưu ý khi đánh giá enzyme cố định trên đồ thị hoạt độ theo nhiệt độ:
- Thao tác cố định thường làm **giảm nhẹ hoạt độ riêng tức thì** ở mẻ đầu (ví dụ còn $70\% - 80\%$ so với enzyme tự do) do cản trở không gian hoặc giảm độ linh hoạt phân tử.
- Bù lại, khung chất mang giống như bộ giáp nâng đỡ cấu trúc bậc 3 của enzyme, giúp đường cong nhiệt độ của enzyme cố định **dịch đỉnh $T_{opt}$ sang phải** (bền nhiệt hơn $5 - 10^\circ\text{C}$) và kéo dài thời gian tái sử dụng hàng chục mẻ. Tuy nhiên enzyme cố định vẫn biến tính nếu đun sôi $100^\circ\text{C}$ chứ không "bất tử".
::
:::

::::

::::problem-type-tab{title="Dạng 4: Định lượng hiệu suất và điểm hòa vốn cột enzyme cố định" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Bài toán kinh tế kỹ thuật của enzyme cố định (Chuyên đề 2 và đề ĐGNL/TSA) thực chất chỉ ghép đúng hai công thức Toán rất quen thuộc:

1. **Suy giảm hoạt độ theo cấp số nhân ở mẻ thứ $k$:** Gọi $A_1$ là tổng hoạt độ hữu hiệu ở **mẻ đầu tiên ($k = 1$)** và $r$ là tỉ lệ hoạt độ mất đi sau mỗi mẻ tái sử dụng. Vì ở mẻ thứ $k$, cột enzyme mới trải qua đúng **$(k - 1)$** lần rửa và chạy lại từ mẻ 1, nên:
   $$A_k = A_1 \cdot (1 - r)^{k-1}.$$
   Chú ý đừng nhầm số mũ thành $(1 - r)^k$ ở mẻ 1!
2. **Tìm điểm hòa vốn giữa hai phương án:**
   - **Enzyme tự do** dùng xong 1 mẻ bỏ luôn nên chi phí cộng dồn tăng đều theo đường thẳng: $C_1(k) = c_{\text{mẻ}} \cdot k$.
   - **Enzyme cố định** tốn tiền đầu tư ban đầu cao hơn ($C_2$ cố định cho cả cột), nhưng chạy nhiều mẻ tiếp theo không phải mua thêm enzyme. Chỉ cần giải bất phương trình $C_1(k) > C_2$, em tìm ra ngay từ mẻ thứ mấy phương án cố định bắt đầu có lãi.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một cột enzyme cố định có tổng hoạt độ hữu hiệu ở mẻ chạy đầu tiên ($k = 1$) là $A_1 = 20.000\text{ U}$. Biết sau mỗi mẻ sử dụng, hoạt độ của cột giảm đi $10\%$ so với mẻ ngay trước đó. Tính hoạt độ hữu hiệu còn lại của cột ở mẻ thứ $4$.

:::step-walkthrough
::step{number="1" title="Xác định đúng số mũ tái sử dụng từ mẻ 1 đến mẻ 4"}
Từ mẻ 1 đến mẻ 4, cột enzyme đã bị suy giảm qua $k - 1 = 4 - 1 = 3$ lần chuyển mẻ. Tỉ lệ hoạt độ giữ lại mỗi lần là $1 - 0{,}10 = 0{,}90$.
::
::step{number="2" title="Tính hoạt độ ở mẻ thứ 4"}
$$A_4 = 20.000 \times (0{,}90)^3 = 20.000 \times 0{,}729 = \mathbf{14.580\text{ U}}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một cơ sở sản xuất nước ép quả cân nhắc dùng enzyme pectinase theo hai cách: dùng enzyme tự do tốn $300.000\text{ đồng}$ cho mỗi mẻ; hoặc đầu tư một cột enzyme cố định hết tổng chi phí $1.400.000\text{ đồng}$ (đủ hoạt độ dùng tối đa $12$ mẻ liên tiếp). Hỏi bắt đầu từ mẻ thứ mấy thì phương án dùng enzyme cố định tiết kiệm chi phí hơn, và nếu chạy đủ $10$ mẻ thì tiết kiệm được bao nhiêu phần trăm chi phí enzyme?

:::step-walkthrough
::step{number="1" title="Thiết lập bất phương trình tìm điểm hòa vốn"}
Gọi $k$ là số mẻ sản xuất ($k \in \mathbb{N}^*, k \le 12$). Chi phí dùng enzyme tự do cho $k$ mẻ là $300.000 \cdot k$.
Để phương án cố định rẻ hơn:
$$300.000 \cdot k > 1.400.000 \implies k > \frac{14}{3} \approx 4{,}67.$$
Vậy bắt đầu từ **mẻ thứ 5 trở đi**, cột enzyme cố định rẻ hơn.
::
::step{number="2" title="Tính mức tiết kiệm sau 10 mẻ"}
- Chi phí tự do 10 mẻ: $10 \times 300.000 = 3.000.000\text{ đồng}$.
- Chi phí cố định 10 mẻ: $1.400.000\text{ đồng}$.
- Số tiền tiết kiệm được là $1.600.000\text{ đồng}$, tương ứng mức tiết kiệm $\frac{1.600.000}{3.000.000} \times 100\% \approx \mathbf{53{,}3\%}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao cột enzyme cố định thường giúp sản phẩm sạch hơn và giữ dinh dưỡng tốt hơn enzyme tự do?"}
Vì enzyme được giữ lại trên cột phản ứng nên sản phẩm đầu ra **không bị lẫn protein enzyme lạ** và **không cần bước đun nóng $85^\circ\text{C}$ để bất hoạt enzyme**, giúp giữ nguyên vitamin và hương vị tự nhiên.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một xưởng thực phẩm cần xử lí $10.000\text{ lít}$ sữa bò tươi (chia thành 10 mẻ liên tiếp, mỗi mẻ $1000\text{ lít}$) bằng enzyme lactase ($\beta$-galactosidase) ở $45^\circ\text{C}$, $\text{pH } 6{,}5$. Giá chế phẩm enzyme thương mại (hoạt độ riêng $50\text{ U/g}$) là $120.000\text{ đồng/100 g}$. Yêu cầu kỹ thuật tối thiểu để hoàn tất 1 mẻ $1000\text{ lít}$ trong 4 giờ là tổng hoạt độ hữu hiệu trong mẻ phải đạt ít nhất $10.000\text{ U}$. So sánh hai phương án:
- **Phương án 1 (Enzyme tự do):** Mỗi mẻ cho $200\text{ g}$ enzyme tự do vào bồn sữa; cuối mẻ gia nhiệt $85^\circ\text{C}$ bất hoạt enzyme nên không tái sử dụng được.
- **Phương án 2 (Enzyme cố định nhốt trong hạt gel calcium alginate):** Nạp một lần $500\text{ g}$ enzyme vào cột; chi phí hóa chất và công cố định là $400.000\text{ đồng}$. Hoạt độ biểu kiến sau cố định còn $80\%$ so với enzyme tự do (tức $40\text{ U/g}$), và sau mỗi mẻ tái sử dụng cột mất $5\%$ hoạt độ so với mẻ ngay trước đó.
Hỏi: (a) Cột cố định có đủ hoạt độ chạy trọn 10 mẻ không? (b) Tổng chi phí mỗi phương án cho 10 mẻ là bao nhiêu và từ mẻ thứ mấy Phương án 2 bắt đầu tiết kiệm hơn? (c) Số mẻ tối đa $k_{\max}$ cột chạy được trước khi tụt dưới ngưỡng $10.000\text{ U}$ là bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính cấp số nhân từng mẻ và hạch toán chi phí"}
- **Phương án 1 (Enzyme tự do):**
  - Tổng hoạt độ mỗi mẻ: $200\text{ g} \times 50\text{ U/g} = 10.000\text{ U}$ (đủ chuẩn).
  - Chi phí 1 mẻ: $\frac{200}{100} \times 120.000 = 240.000\text{ đồng}$ $\implies$ tổng 10 mẻ: **$2.400.000\text{ đồng}$**.
- **Phương án 2 (Enzyme cố định):**
  - Tổng hoạt độ ở mẻ 1: $A_1 = 500\text{ g} \times 40\text{ U/g} = 20.000\text{ U}$.
  - Tại mẻ thứ 10: $A_{10} = 20.000 \times (0{,}95)^9 \approx 20.000 \times 0{,}6302 = \mathbf{12.605\text{ U}} > 10.000\text{ U}$. Vậy cột **đủ hoạt độ chạy trọn 10 mẻ**.
  - Tổng chi phí đầu tư 1 lần của Phương án 2: $\frac{500}{100} \times 120.000 + 400.000 = \mathbf{1.000.000\text{ đồng}}$ (tiết kiệm $1.400.000\text{ đồng}$, tức giảm $58{,}3\%$).
  - Điểm hòa vốn: $240.000 \cdot k > 1.000.000 \implies k > 4{,}17$, nên từ **mẻ thứ 5** Phương án 2 bắt đầu tiết kiệm hơn.
::
::method-tab{title="Góc nhìn 2: Giao điểm đường thẳng và quy tắc bán rã nhẩm kmax"}
- Vẽ nhanh hai hàm chi phí: $C_1(k) = 240k$ đi qua gốc tọa độ cắt đường ngang $C_2(k) = 1000$ tại $k = 1000/240 \approx 4{,}17$ (chốt ngay mẻ 5).
- Để nhẩm **tuổi thọ tối đa $k_{\max}$** của cột trước khi tụt dưới $10.000\text{ U}$ (tức tụt còn một nửa so với $A_1 = 20.000\text{ U}$), dùng quy tắc bán rã nhanh cho tỉ lệ giảm nhỏ $r = 5\% = 0{,}05$:
  $$k - 1 \le \frac{0{,}693}{0{,}05} \approx 13{,}86 \implies k_{\max} = \mathbf{14\text{ mẻ}}.$$
  Kiểm chứng lại: $(0{,}95)^{13} \approx 0{,}513 > 0{,}5$ (mẻ 14 đạt $10.267\text{ U}$, vẫn đạt chuẩn), còn $(0{,}95)^{14} \approx 0{,}488 < 0{,}5$ (mẻ 15 tụt xuống $9.753\text{ U}$, không đạt).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Ở Chương 5, chỉ cần tránh bốn cái bẫy rất quen thuộc dưới đây là em giữ trọn điểm cả phần cốt lõi lẫn Chuyên đề 10.

::trap-alert{title="Vướng 1: Nhớ ngược tỉ lệ auxin/cytokinin và quên lưỡng bội hóa hạt phấn"}
Cách nhớ tự nhiên không bao giờ lộn: **auxin** sinh ra ở ngọn chảy xuống dưới để mọc **rễ** ($\text{auxin/cytokinin}$ cao $\to$ ra rễ), còn **cytokinin** sinh ra ở rễ đi lên trên để mọc **chồi** ($\text{auxin/cytokinin}$ thấp $\to$ ra chồi). Với nuôi cấy hạt phấn, nhớ rằng cây mọc từ hạt phấn đơn bội ($n$) là cây **bất thụ**, bắt buộc phải xử lí **colchicine** mới ra được cây lưỡng bội ($2n$) đồng hợp hữu thụ.
::

::trap-alert{title="Vướng 2: Nghĩ cừu nhân bản vô tính giống hệt 100% cừu cho nhân và nhầm ESC với iPSC"}
Cừu nhân bản vô tính giống $100\%$ cá thể cho nhân về **hệ gene nhân và giới tính**, nhưng **DNA ty thể** trong tế bào chất lại lấy từ cá thể **cho trứng đã loại nhân**. Còn về tế bào gốc, lấy tế bào gốc phôi (ESC) gây tranh cãi đạo đức phá hủy phôi và nguy cơ thải ghép; chỉ có **tế bào gốc đa năng cảm ứng (iPSC)** tạo từ tế bào soma của chính bệnh nhân mới giải quyết được cả hai rào cản này.
::

::trap-alert{title="Vướng 3: Tính nhầm số NST lai tế bào trần và số dòng thuần từ hạt phấn"}
Khi lai **tế bào trần (soma)** của loài $2n_A = 24$ và $2n_B = 48$, đừng lấy $n_A + n_B = 36$ như lai hữu tính; hai tế bào sinh dưỡng hòa vào nhau nên tổng số NST phải là **$2n_A + 2n_B = 72$**. Còn khi tính số dòng thuần tối đa từ nuôi cấy hạt phấn của kiểu gene như $AaBBddEe$, chỉ đếm **số cặp dị hợp** ($k = 2 \implies 2^2 = 4$ dòng), đừng đếm cả các cặp đồng hợp.
::

::trap-alert{title="Vướng 4: Lệch số mũ (k - 1) ở cột enzyme cố định và tưởng cố định làm enzyme 'bất tử'"}
Ở mẻ thứ $k$, cột enzyme mới trải qua $(k - 1)$ lần tái sử dụng nên công thức là $A_1(1 - r)^{k-1}$ (mẻ 10 với $r = 5\%$ phải tính $0{,}95^9$ chứ không phải $0{,}95^{10}$). Ngoài ra, cố định enzyme thường làm **giảm nhẹ hoạt độ biểu kiến tức thì** ban đầu do cản trở khuếch tán, nhưng bù lại tăng độ bền nhiệt, độ bền pH (nhờ giá đỡ bảo vệ) và tái sử dụng nhiều mẻ. Tuy vậy enzyme cố định vẫn bị biến tính nếu đun ở $90 - 100^\circ\text{C}$ chứ không chống nhiệt tuyệt đối.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài học và bài tập cho `bio-10-05`:

### Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Khối bản đồ cầu nối từ lý thuyết sang nhà máy (`ConceptReader`).** Sơ đồ 1 dòng nối kiến thức 4 chương trước sang ứng dụng: Nguyên phân $\to$ Vi nhân giống; Giảm phân + Colchicine $\to$ Hạt phấn tạo dòng thuần; Màng sinh chất $\to$ Tế bào trần; Động học enzyme $\to$ Cố định enzyme công nghiệp.
2. **Khối sơ đồ quy trình có công tắc quyết định (`bio-biotech-flow`).** Sơ đồ 4-5 bước ngắn làm rõ hóa chất then chốt ở mỗi mũi tên (cellulase + pectinase, PEG, colchicine, auxin/cytokinin, hạt alginate).
3. **Khối thí nghiệm chỉnh tỉ lệ hormone tương tác (`NonlinearBioSandboxManipulative`).** Hai thanh trượt độc lập `Auxin (mg/L)` và `Cytokinin (mg/L)` hiển thị tỉ số `A/C` và trạng thái ống nghiệm (mô sẹo, chồi xanh, rễ trắng).
4. **Khối so sánh 4 phương pháp cố định enzyme (`::enzyme-immobilization-grid`).** 4 ô lát cắt minh họa kèm 3 thuộc tính (độ bền gắn, bảo toàn hoạt tính, độ thoáng cho cơ chất lớn).
5. **Khối bài toán kinh tế kỹ thuật và đạo đức sinh học (`BackwardStepperDrill` + `ByokFollowUpChatCard`).** Luyện tính điểm hòa vốn, tuổi thọ cột và thảo luận ranh giới đạo đức sinh học trong nhân bản vô tính người.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `ComarkMarkdownRenderer`, `LogicTileSorterManipulative` (ghép 8 enzyme vào sản phẩm thực tế, phân loại 4 cấp độ tế bào gốc) và `BarModelManipulative` (so sánh tỉ trọng chi phí hai phương án enzyme) dùng tốt ngay.
  - `bio-diagram` hiện tại (`StemMarkdownRenderer.tsx` dòng 2663-2780) chỉ hỗ trợ `"pathway"` 1 hàng tối đa 4 hộp chữ nhật trong `viewBox="0 0 320 120"`, không vẽ được sơ đồ hội tụ 3 cá thể X, Y, Z trong chuyển nhân vô tính hay 4 hình thái cố định enzyme.
  - `ParameterSandboxManipulative` chỉ nhận 1 thanh trượt tuyến tính `value * multiplier`, chưa hỗ trợ 2 thanh trượt tỉ số (`auxin / cytokinin`) hay suy giảm cấp số nhân $A_k = A_1(1 - r)^{k-1}$ kèm điểm hòa vốn.
- **Khối cần xây mới hoặc nâng cấp:**
  1. **Xây mới `bio-biotech-flow`** hỗ trợ luồng hội tụ (`converging_pipeline`) cho chuyển nhân tế bào soma, dung hợp tế bào trần và dây chuyền cố định enzyme.
  2. **Xây mới khối MDC `::enzyme-immobilization-grid`** hiển thị lưới $2 \times 2$ trên desktop và 1 cột trên 375px với 3 thanh chỉ báo thuộc tính.
  3. **Mở rộng `NonlinearBioSandboxManipulative` thêm `DualSliderRatioSandbox`** cho tỉ số `Auxin/Cytokinin` và mô phỏng cột bioreactor enzyme cố định.

````markdown
```bio-biotech-flow
{
  "title": "Quy trình nhân bản vô tính bằng chuyển nhân tế bào soma (cừu Dolly)",
  "layout": "converging_pipeline",
  "inputs": [
    { "id": "donor_x", "label": "Cừu cho nhân X (mặt trắng, WW, mtX)", "extract": "Tách nhân tế bào tuyến vú (2n)" },
    { "id": "egg_y", "label": "Cừu cho trứng Y (mặt đen, ww, mtY)", "extract": "Loại bỏ nhân tế bào trứng, giữ tế bào chất (mtY)" }
  ],
  "steps": [
    { "id": "fusion", "label": "Chuyển nhân X vào trứng loại nhân Y", "agent": "Xung điện kích hoạt" },
    { "id": "embryo", "label": "Nuôi cấy tạo phôi sớm in vitro", "agent": "Nguyên phân" },
    { "id": "surrogate", "label": "Cấy phôi vào tử cung cừu mang thai hộ Z (mặt nâu, mtZ)", "agent": "Mang thai hộ" },
    { "id": "clone", "label": "Cừu con mặt trắng (cái, nhân WW giống X, ty thể mtY giống Y)", "highlight": true }
  ]
}
```
````

````markdown
::enzyme-immobilization-grid
---
methods:
  - id: "adsorption"
    name: "Hấp phụ vật lí"
    bindingStrength: 2
    activityRetention: 5
    largeSubstrateAccess: 5
    note: "Chi phí thấp, dễ làm nhưng enzyme dễ rửa trôi khi đổi pH hoặc nồng độ muối."
  - id: "covalent"
    name: "Liên kết cộng hóa trị"
    bindingStrength: 5
    activityRetention: 3
    largeSubstrateAccess: 4
    note: "Bám rất chặt vào chất mang, nhưng phản ứng gắn có thể che trung tâm hoạt động."
  - id: "crosslinking"
    name: "Tạo liên kết ngang"
    bindingStrength: 4
    activityRetention: 3
    largeSubstrateAccess: 3
    note: "Không cần chất mang ngoài, tạo cụm enzyme kết mạng bền cơ học."
  - id: "entrapment"
    name: "Nhốt trong gel hoặc vi nang"
    bindingStrength: 4
    activityRetention: 5
    largeSubstrateAccess: 2
    note: "Bảo vệ tốt trung tâm hoạt động, phù hợp cơ chất phân tử nhỏ như lactose hoặc glucose."
---
::
````

### Cấu trúc bài tập tương tự và liên kết đề thi

| Template bài toán | Tham số sinh tự động | Ràng buộc hợp lệ bắt buộc | Biến thể chống học vẹt |
| --- | --- | --- | --- |
| Nuôi cấy hạt phấn kết hợp lưỡng bội hóa | $k \in \{2, 3, 4\}$ cặp dị hợp và $m \in \{0, 1, 2\}$ cặp đồng hợp | Các gene phân li độc lập; tỉ lệ mỗi dòng thuần $\frac{1}{2^k}$ | So sánh số thế hệ hoặc tỉ số xác suất đồng hợp trội giữa hạt phấn và tự thụ phấn ($2^k$ lần) |
| Chuyển nhân nhân bản vô tính | Đổi loài (cừu, bò sữa, lợn, ngựa); hoán vị kiểu hình và giới tính cá thể cho nhân | Giới tính và tính trạng nhân theo cá thể cho nhân; DNA ty thể theo cá thể cho trứng | Cho cá thể cho nhân là con **đực** ($XY$) để bẫy thói quen nhớ cừu Dolly là con cái |
| Dung hợp tế bào trần và tỉ lệ auxin/cytokinin | $2n_A \in \{14, 20, 24\}$, $2n_B \in \{18, 28, 48\}$; bảng nồng độ 4 ống nghiệm | Tỉ số $A/C$ tách rõ 3 vùng ($< 0{,}5$ chồi; $\approx 1$ mô sẹo; $> 2$ rễ) | Nhân nồng độ tuyệt đối lên 5 lần nhưng giữ tỉ lệ $A/C = 1:1$ |
| Hạch toán cột enzyme cố định vs tự do | Số mẻ $M \in \{8, 10, 12\}$; suy giảm $r \in \{4\%, 5\%, 8\%\}$; giá và phí cố định | Hoạt độ mẻ cuối so rõ với ngưỡng; điểm hòa vốn $k \in [3, 7]$ | Đổi từ sữa tách lactose (cơ chất nhỏ) sang thủy phân tinh bột (cơ chất lớn) |

- **Liên kết kỳ thi:**
  - **THPT Quốc gia 2025:** Lồng ghép công nghệ tế bào thực vật/động vật vào các câu chọn giống và di truyền Phần I, II (vi nhân giống, lai tế bào trần, hạt phấn, chuyển nhân và phân biệt di truyền nhân với tế bào chất).
  - **HSA (ĐHQG Hà Nội):** Ứng dụng enzyme trong đời sống (bột giặt sinh học, chế biến thực phẩm, làm mềm thịt) và ưu thế nuôi cấy mô so với giâm chiết cành.
  - **V-ACT (ĐHQG TP.HCM):** Cụm đọc hiểu 3-4 câu về tế bào gốc đa năng cảm ứng iPSC (Nobel Y sinh 2012 của Shinya Yamanaka) hoặc enzyme cố định sản xuất xi-rô fructose (HFCS), xử lí nước thải.
  - **TSA (ĐHBK Hà Nội):** Tối ưu hóa quy trình sản xuất enzyme (đọc bảng hoạt độ theo nhiệt độ, pH, tái sử dụng và tính điểm hòa vốn kinh tế kỹ thuật).
- **Mạch kết nối Sinh học 11 và 12:** Nối sang `bio-11-04` và `bio-11-05` (hormone auxin, cytokinin, gibberellin, ethylene, ABA và sinh sản vô tính thực vật), `bio-12-01` và `bio-12-02` (chuyển gene, protein tái tổ hợp insulin/vaccine, thể song nhị bội dị đa bội), `bio-12-04` (liệu pháp tế bào gốc kết hợp chỉnh sửa gene).

### Điểm mù kỹ thuật cần lưu ý

1. **Đứt gãy giữa SGK cốt lõi và Chuyên đề học tập Sinh học 10:** Cần gắn nhãn phân tầng rõ `Nền tảng cốt lõi` và `Mở rộng Chuyên đề 10` ngay trong bài học để vừa phục vụ đại trà vừa đáp ứng ôn thi khối B, HSG và ĐGNL.
2. **Hiển thị sơ đồ hội tụ trên màn hình 375px:** `bio-biotech-flow` cho quy trình chuyển nhân cần dùng dòng chảy dọc từ trên xuống (2 thẻ đầu vào X, Y xếp song song nửa chiều rộng rồi hợp nhất thành 1 luồng dọc) để không bị vỡ chữ `WW` và `mtY`.
3. **Visual literacy về thao tác vô trùng và bioreactor:** Bổ sung lát cắt buồng cấy vô trùng (laminar flow hood) và cột phản ứng enzyme cố định (packed-bed bioreactor) có dòng cơ chất vào và sản phẩm sạch ra.
4. **Khoảng trống thí nghiệm thực hành chiết enzyme thô:** Tích hợp checklist thực hành tách bromelain (dứa tươi) hoặc papain (đu đủ xanh) thử trên thạch gelatin/thịt bò kèm bảng dự đoán có đối chứng nước cất và đối chứng đun sôi.
5. **Liên kết liên môn:** Hóa học (liên kết cộng hóa trị vs lực Van der Waals/tĩnh điện, phản ứng tạo gel calcium alginate trao đổi $Na^+$ bằng $Ca^{2+}$), Toán học (cấp số nhân $(1-r)^{k-1}$, điểm hòa vốn tuyến tính, tối ưu chi phí), Đạo đức sinh học và Pháp luật (phân biệt nhân bản vô tính trị liệu tạo mô/cơ quan với nhân bản vô tính sinh sản ở người bị cấm toàn cầu).
