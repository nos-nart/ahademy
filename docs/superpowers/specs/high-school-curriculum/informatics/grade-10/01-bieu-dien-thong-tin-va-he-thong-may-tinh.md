---
topicId: inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
subject: informatics
grade: 10
chapterNumber: 1
title: Biểu diễn thông tin và hệ thống máy tính
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 1: Máy tính và xã hội tri thức)
  - Chân trời sáng tạo (Chủ đề A: Máy tính và xã hội tri thức)
  - Cánh diều (Chủ đề A: Máy tính và xã hội tri thức)
examWeight: "THPT Tin học: 8-12% (chủ yếu Phần I, 2-3 câu về đơn vị lưu trữ, số hóa và thiết bị thông minh); ĐGNL/HSG: nền tảng bit và xử lý số nguyên"
estimatedStudyHours: 10
prerequisites:
  - inf-09-khai-niem-thong-tin-du-lieu
  - math-06-luy-thua-so-tu-nhien
unlocks:
  - inf-10-03-thiet-ke-do-hoa-so
  - inf-10-04-lap-trinh-python-co-ban
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
  - inf-12-02-mang-may-tinh-va-giao-thuc-truyen-thong
---

# Chương 1: Biểu diễn thông tin và hệ thống máy tính

## 1. Bắt đầu nhẹ nhàng: Vì sao mọi thứ trên máy tính đều quy về 0 và 1?

Khi mới mở bài đầu tiên của Tin học 10 và nhìn thấy dãy số nhị phân `10110101`, bảng mã UTF-8, rồi lại tính dung lượng ảnh và âm thanh, em rất dễ có cảm giác mọi thứ rời rạc và khô khan. Thực ra toàn bộ chương này chỉ xoay quanh một câu chuyện rất tự nhiên: **máy tính không có mắt để nhìn màu sắc hay tai để nghe âm thanh, nó chỉ biết hai trạng thái có điện (1) và không có điện (0), gọi là bit**. Nhiệm vụ của con người là đặt ra những quy ước gọn gàng để biến chữ viết, hình ảnh, giọng nói và con số thành các chuỗi bật tắt đó sao cho khi mở lại vẫn nguyên vẹn.

Hãy thử hình dung theo hai tình huống quen thuộc mỗi ngày:

- **Truyền bức tranh bằng một chiếc đèn pin.** Giả sử em đứng bên này sông muốn gửi một bức tranh cho bạn ở bờ bên kia trong đêm tối chỉ bằng một chiếc đèn pin. Em không thể ném tờ giấy qua sông, nhưng em có thể chia bức tranh thành lưới ô vuông nhỏ, quy ước trước mã nhấp nháy cho từng màu (số hóa), gửi từng tín hiệu sáng tắt (truyền dữ liệu) để bạn bên kia vẽ lại đúng bức tranh (giải mã thông tin).
- **Vì sao cùng một tấm ảnh 12 MP nhưng dung lượng lại khác nhau?** Ảnh gốc RAW từ máy ảnh có thể nặng hơn 24 MB, còn ảnh JPEG gửi qua tin nhắn chỉ còn khoảng 1,5 MB. Sự chênh lệch đó đến từ độ sâu màu (bao nhiêu bit cho một điểm ảnh), kích thước lưới điểm ảnh và thuật toán nén. Tương tự, lỗi chữ tiếng Việt bị vỡ khi mở tệp CSV hay lỗi tràn số trong trò chơi điện tử đều bắt nguồn từ cách máy tính quy ước độ rộng bit và bảng mã.

Từ nền tảng chung ở lớp 10 này, nếu sau này em chọn định hướng **Khoa học máy tính (CS)**, phần bit và mã bù 2 sẽ nối thẳng sang cổng logic, kiến trúc CPU ở lớp 11 và tối ưu bộ nhớ trong thuật toán. Nếu em chọn định hướng **Tin học ứng dụng (ICT)**, phần đơn vị lưu trữ, chuẩn Unicode và thông số số hóa sẽ giúp em làm chủ định dạng tệp, thiết bị thông minh và xử lý đa phương tiện ngoài thực tế.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều học chung các khái niệm cốt lõi của Chủ đề A / Chủ đề 1, chỉ khác nhau ở độ sâu từng phần:

- **Kết nối tri thức với cuộc sống (KNTT):** Trình bày kỹ biểu diễn số nguyên có dấu bằng mã bù 2, phép cộng và nhân nhị phân, bảng mã ASCII mở rộng và Unicode (UTF-8), cùng công thức tính dung lượng âm thanh lấy mẫu và ảnh số hóa.
- **Chân trời sáng tạo (CTST):** Nhấn mạnh mối quan hệ Dữ liệu, Thông tin, Tri thức và vai trò thiết bị thông minh trong cách mạng công nghiệp 4.0; giảm nhẹ phép nhân nhị phân nhưng tăng ví dụ trực quan về số hóa văn bản và ảnh.
- **Cánh diều (CD):** Phân biệt thông tin và dữ liệu qua tình huống đời sống, trình bày gọn hệ nhị phân, cách đổi giữa hệ 2 và hệ 10, kèm bài thực hành ước lượng dung lượng lưu trữ thực tế.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng dưới đây, em hãy đọc phần giải thích gốc vấn đề trước để thấy cách suy luận tự nhiên, rồi tự nhẩm thử qua ba ví dụ tăng dần độ khó. Khi hiểu quy ước đằng sau con số, em sẽ không cần học thuộc lòng công thức rời rạc nữa.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Thông tin, dữ liệu và xử lý thông tin" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học vẹt định nghĩa theo kiểu thuộc mặt chữ. Hãy tách ba lớp khái niệm bằng một câu hỏi đơn giản: **Cái gì đang nằm trên giấy hoặc trong bộ nhớ, vật gì đang chứa nó, và đầu óc con người rút ra được điều gì?**

1. **Dữ liệu (Data)** là những con số, chữ cái, âm thanh hay hình ảnh thô được ghi lại hoặc truyền đi (ví dụ dãy số `38,5` hiện trên màn hình nhiệt kế).
2. **Vật mang tin** là phương tiện vật lý giữ dữ liệu đó (tờ giấy, thẻ nhớ, sóng điện từ, màn hình).
3. **Thông tin (Information)** là **ý nghĩa** mà con người hoặc hệ thống rút ra được khi đặt dữ liệu vào đúng ngữ cảnh (biết rằng bạn mình đang bị sốt cần nghỉ ngơi và đo lại nhiệt độ).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cuối buổi học, lớp trưởng ghi lên bảng dòng chữ `10A1: 42/45` rồi gửi ảnh chụp bảng đó vào nhóm lớp. Hãy xác định đâu là dữ liệu, đâu là vật mang tin và đâu là thông tin mà giáo viên chủ nhiệm rút ra được.

**Cùng nghĩ trước khi làm.** Hãy tách riêng ký hiệu được ghi lại, phương tiện chứa ký hiệu, và kết luận có ích cho người đọc.

:::step-walkthrough
::step{number="1" title="Nhận diện dữ liệu và vật mang tin"}
Dòng ký tự `10A1: 42/45` và bức ảnh chụp chứa các điểm ảnh của dòng chữ đó là **dữ liệu**. Tấm bảng viết phấn và tệp ảnh lưu trong bộ nhớ điện thoại là **vật mang tin**.
::
::step{number="2" title="Rút ra thông tin theo ngữ cảnh"}
Khi giáo viên chủ nhiệm đọc ảnh và hiểu rằng hôm nay lớp 10A1 có 42 học sinh đi học, vắng 3 bạn để kịp thời hỏi thăm phụ huynh, ý nghĩa phục vụ quyết định đó chính là **thông tin**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một trạm quan trắc thời tiết tự động dùng cảm biến đo nhiệt độ không khí mỗi 5 phút, lưu chuỗi số liệu lên máy chủ đám mây và bật cảnh báo đỏ trên điện thoại người quản lý khi nhiệt độ vượt $40^\circ\text{C}$. Hãy ghép các thành phần sau vào 4 bước của quá trình xử lý thông tin (Thu nhận, Lưu trữ, Xử lý, Truyền/Xuất): (1) Cảm biến đọc điện áp từ môi trường, (2) Ghi bảng số liệu vào ổ đĩa máy chủ, (3) So sánh giá trị đo với ngưỡng $40^\circ\text{C}$, (4) Gửi thông báo lên màn hình điện thoại.

:::step-walkthrough
::step{number="1" title="Theo dõi đường đi tự nhiên của dữ liệu"}
Quá trình xử lý luôn đi từ thế giới thực vào thiết bị, ở lại thiết bị để tính toán, rồi quay ra phục vụ con người:
- Cảm biến đọc tín hiệu môi trường là **Thu nhận** (đầu vào).
- Ghi vào ổ đĩa máy chủ là **Lưu trữ**.
::
::step{number="2" title="Xác định bước tính toán và bước trả kết quả"}
- Máy tính so sánh nhiệt độ với ngưỡng $40^\circ\text{C}$ để quyết định có báo động hay không là **Xử lý**.
- Gửi thông báo hiện lên màn hình điện thoại cho người quản lý là **Truyền và Xuất** (đầu ra).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Vì sao thiết bị số giúp việc xử lý thông tin hiệu quả hơn sổ giấy?"}
Thiết bị số biến mọi dạng tin thành bit nên có thể sao chép không suy giảm chất lượng, tìm kiếm tức thì trong hàng triệu bản ghi, tự động hóa bước so sánh/cảnh báo và truyền đi toàn cầu qua mạng trong vài phần nghìn giây.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một hệ thống điểm danh bằng thẻ từ NFC ở cổng trường hoạt động như sau: học sinh quét thẻ, đầu đọc gửi mã thẻ về phần mềm, phần mềm đối chiếu mã thẻ với danh sách học sinh rồi hiển thị dòng chữ "Nguyễn Minh An - 07:02 - Đúng giờ" trên màn hình bảo vệ và gửi tin nhắn cho phụ huynh. Xét tính đúng sai của bốn nhận định sau:

- a) Dãy số mã thẻ lưu trong con chip NFC là dữ liệu thô, chưa mang lại tri thức đầy đủ nếu tách khỏi cơ sở dữ liệu học sinh.
- b) Con chip trong thẻ từ đóng vai trò là thiết bị xử lý trung tâm của cả hệ thống.
- c) Tin nhắn gửi về điện thoại phụ huynh giúp phụ huynh biết con đã đến trường an toàn là thông tin đối với phụ huynh.
- d) Nếu mất kết nối Internet ở cổng trường nhưng đầu đọc vẫn lưu tạm mã thẻ và thời gian vào bộ nhớ trong rồi đồng bộ lại sau, hệ thống đã tận dụng bước lưu trữ dữ liệu để không mất thông tin điểm danh.

:::method-compare
::method-tab{title="Góc nhìn 1: Lần theo vai trò từng thành phần"}
- Ý a) Đúng. Một mã số như `04A89F12` tự nó chưa cho biết tên học sinh hay trạng thái đi học nếu không có bảng tra cứu.
- Ý b) Sai. Con chip thẻ NFC chỉ là vật mang tin lưu mã định danh; phần mềm trên máy tính mới thực hiện bước xử lý đối chiếu.
- Ý c) Đúng. Nội dung có ý nghĩa xác nhận và hỗ trợ phụ huynh yên tâm chính là thông tin.
- Ý d) Đúng. Bộ nhớ đệm cục bộ giữ dữ liệu tạm thời trong lúc chờ đường truyền khôi phục, đảm bảo tính toàn vẹn của quy trình.
::
::method-tab{title="Góc nhìn 2: Kiểm tra bằng cặp khái niệm đối lập"}
Hãy thử đặt câu hỏi phản biện nhanh cho từng ý:
- Ý a) và c) đều hỏi ranh giới dữ liệu vs thông tin: mã chip đứng một mình là dữ liệu, thông báo đến tay người cần biết là thông tin. Cả hai đều khớp.
- Ý b) đánh tráo "vật mang tin" (chip lưu mã) thành "bộ xử lý" (CPU/máy chủ đối chiếu), nên sai rõ ràng.
- Ý d) kiểm tra tính liên kết giữa khâu Lưu trữ và Truyền: lưu tạm trước khi truyền chính là cách máy tính xử lý khi mạng gián đoạn.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Đơn vị dung lượng, số hóa và tốc độ truyền" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng học thuộc hàng chục công thức rời rạc. Mọi bài toán dung lượng đều chỉ là **đếm tổng số bit rồi chia cho $8$ để ra Byte**.

1. **Đổi từ bit sang Byte và các bội số:** $1\text{ Byte} = 8\text{ bit}$. Khi làm bài tập phổ thông, theo quy ước nhị phân truyền thống thường gặp trong SGK Tin học: $1\text{ KB} = 1024\text{ B}$, $1\text{ MB} = 1024\text{ KB}$, $1\text{ GB} = 1024\text{ MB}$. (Nếu đề bài ghi rõ quy ước hệ thập phân SI thì dùng lũy thừa $1000$).
2. **Ảnh bitmap:** Một bức ảnh kích thước $W \times H$ điểm ảnh, mỗi điểm ảnh cần $d$ bit để mã hóa màu, vậy tổng số bit là $W \times H \times d$.
3. **Âm thanh số (PCM chưa nén):** Mỗi giây cắt thành $f_s$ lát mẫu (Hz), mỗi mẫu ghi bằng $d$ bit, nhân với số kênh $k$ (Mono là $1$, Stereo là $2$) và thời lượng $t$ giây, vậy tổng số bit là $f_s \times d \times k \times t$.
4. **Tốc độ mạng:** Mạng luôn đo bằng **bit trên giây** (bps, Mbps), còn tệp lưu trữ đo bằng **Byte** (B, MB). Phải đưa cả hai về cùng đơn vị bit hoặc cùng đơn vị Byte trước khi chia.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một bức ảnh chụp màn hình chưa nén có độ phân giải $1920 \times 1080$ điểm ảnh, sử dụng hệ màu $24\text{ bit}$ (True Color). Tính dung lượng của bức ảnh theo đơn vị MB (lấy quy ước $1\text{ MB} = 1024\text{ KB}$, $1\text{ KB} = 1024\text{ B}$, làm tròn đến 2 chữ số thập phân).

**Cùng nghĩ trước khi làm.** Có bao nhiêu ô vuông màu trên toàn bộ bức ảnh, mỗi ô tốn mấy Byte, rồi đổi từ Byte lên MB chia cho $1024^2$.

:::step-walkthrough
::step{number="1" title="Tính tổng số bit và đổi sang Byte"}
Tổng số điểm ảnh là $1920 \times 1080 = 2\,073\,600$ pixel.
Mỗi điểm ảnh dùng $24\text{ bit} = \frac{24}{8} = 3\text{ Byte}$.
Tổng dung lượng theo Byte là:
$$2\,073\,600 \times 3 = 6\,220\,800\text{ Byte}.$$
::
::step{number="2" title="Đổi sang Megabyte theo hệ nhị phân 1024"}
Chia cho $1024 \times 1024 = 1\,048\,576$:
$$\frac{6\,220\,800}{1\,048\,576} \approx 5{,}93\text{ MB}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một đoạn ghi âm chuẩn CD ở chế độ âm thanh nổi (Stereo, 2 kênh) có tần số lấy mẫu $44{,}1\text{ kHz}$, độ sâu bit là $16\text{ bit}$ cho mỗi mẫu, kéo dài đúng $3$ phút. Tính dung lượng tệp âm thanh WAV chưa nén theo đơn vị MB (quy ước $1\text{ MB} = 1024^2\text{ B}$, làm tròn đến 1 chữ số thập phân).

:::step-walkthrough
::step{number="1" title="Quy đổi toàn bộ đại lượng về đơn vị gốc"}
- Tần số lấy mẫu: $44{,}1\text{ kHz} = 44\,100\text{ mẫu/giây}$.
- Độ sâu bit mỗi mẫu: $16\text{ bit} = 2\text{ Byte}$.
- Số kênh: $2$ kênh.
- Thời lượng: $3\text{ phút} = 180\text{ giây}$.
::
::step{number="2" title="Nhân lại để tìm tổng Byte rồi đổi ra MB"}
Dung lượng theo Byte là:
$$44\,100 \times 2 \times 2 \times 180 = 31\,752\,000\text{ Byte}.$$
Đổi sang MB:
$$\frac{31\,752\,000}{1024^2} \approx 30{,}3\text{ MB}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi mở tệp trên ổ đĩa, vì sao ổ cứng ghi 1 TB nhưng hệ điều hành chỉ báo khoảng 931 GB?"}
Nhà sản xuất ổ đĩa dùng hệ thập phân SI ($1\text{ TB} = 10^{12}\text{ Byte}$), còn hệ điều hành Windows đo theo hệ nhị phân ($1\text{ GB}$ theo cách hiển thị thực tế là $2^{30}\text{ Byte}$). Lấy $\frac{10^{12}}{2^{30}} \approx 931{,}3\text{ GB}$. Dữ liệu không hề bị mất, chỉ khác thước đo.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một camera an ninh quay video ở độ phân giải $1280 \times 720$, độ sâu màu $24\text{ bit}$, tốc độ $30$ khung hình/giây. Nhờ thuật toán nén video, dung lượng thực tế sau khi nén chỉ bằng $2\%$ dung lượng gốc chưa nén. Camera truyền video trực tiếp qua mạng có băng thông tải lên ổn định là $12\text{ Mbps}$ (quy ước truyền mạng $1\text{ Mbps} = 10^6\text{ bit/giây}$). Hỏi hệ thống có truyền kịp theo thời gian thực hay không, và trong $1$ giờ ghi hình thì tốn bao nhiêu GB bộ nhớ (theo $1\text{ GB} = 1024^3\text{ Byte}$, làm tròn 2 chữ số thập phân)?

:::method-compare
::method-tab{title="Góc nhìn 1: Đưa mọi thứ về bit trên giây (bps)"}
1. Dung lượng gốc của $1$ giây video chưa nén (30 khung hình):
$$1280 \times 720 \times 24 \times 30 = 663\,552\,000\text{ bit/giây} \approx 663{,}55\text{ Mbps}.$$
2. Sau khi nén còn $2\%$:
$$663\,552\,000 \times 0{,}02 = 13\,271\,040\text{ bit/giây} \approx 13{,}27\text{ Mbps}.$$
Vì $13{,}27\text{ Mbps} > 12\text{ Mbps}$ nên đường truyền **không kịp** thời gian thực (sẽ bị giật hoặc trễ).
3. Dung lượng lưu trữ trong $1$ giờ ($3600\text{ giây}$):
$$\frac{13\,271\,040 \times 3600}{8 \times 1024^3} \approx 5{,}56\text{ GB}.$$
::
::method-tab{title="Góc nhìn 2: So sánh theo dung lượng Byte mỗi giây"}
1. Mỗi khung hình nặng $\frac{1280 \times 720 \times 24}{8} = 2\,764\,800\text{ Byte}$.
2. Một giây video chưa nén nặng $2\,764\,800 \times 30 = 82\,944\,000\text{ Byte}$. Sau khi nén $2\%$ còn $1\,658\,880\text{ Byte/giây} \approx 1{,}58\text{ MB/giây}$.
3. Băng thông mạng $12\text{ Mbps}$ tương đương $\frac{12 \times 10^6}{8} = 1\,500\,000\text{ Byte/giây}$.
Vì lượng sinh ra ($1\,658\,880\text{ B/s}$) lớn hơn lượng truyền được ($1\,500\,000\text{ B/s}$), mạng bị quá tải. Trong $3600\text{ s}$, tổng dữ liệu là $\frac{1\,658\,880 \times 3600}{1024^3} \approx 5{,}56\text{ GB}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Hệ nhị phân, thập lục phân và mã bù 2" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hệ thập phân quen thuộc dùng $10$ chữ số và trọng số là lũy thừa của $10$. Hệ nhị phân dùng $2$ chữ số (`0` và `1`) với trọng số là lũy thừa của $2$ ($1, 2, 4, 8, 16, 32, 64, 128\dots$). Hệ thập lục phân (hệ 16) dùng $16$ ký tự (`0..9` và `A..F` ứng với $10..15$) thực chất là **cách viết gom gọn cứ 4 bit thành 1 ký tự** vì $2^4 = 16$.

Với **số nguyên có dấu 8 bit theo mã bù 2**, phần cứng không có dấu trừ riêng ở ngoài. Thay vào đó, người ta quy ước **bit ngoài cùng bên trái mang trọng số âm là $-128$**, còn $7$ bit phía sau vẫn mang trọng số dương bình thường ($64, 32, 16, 8, 4, 2, 1$). Nhờ quy ước thông minh này, máy tính dùng đúng một mạch cộng duy nhất cho cả số dương lẫn số âm, và miền biểu diễn tự nhiên trải từ $-128$ (tức `10000000`) đến $+127$ (tức `01111111`).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Đổi số $173_{10}$ sang hệ nhị phân (8 bit không dấu) và hệ thập lục phân (hệ 16).

**Cùng nghĩ trước khi làm.** Em có thể chia liên tiếp cho $2$ lấy số dư đọc ngược lên, hoặc tách $173$ thành tổng các lũy thừa của $2$ từ lớn đến bé ($128, 64, 32, 16, 8, 4, 2, 1$).

:::step-walkthrough
::step{number="1" title="Phân tích theo trọng số lũy thừa của 2"}
$173 = 128 + 32 + 8 + 4 + 1 = 1\cdot 2^7 + 0\cdot 2^6 + 1\cdot 2^5 + 0\cdot 2^4 + 1\cdot 2^3 + 1\cdot 2^2 + 0\cdot 2^1 + 1\cdot 2^0$.
Viết liền các hệ số từ trái sang phải, ta thu được: $173_{10} = 10101101_2$.
::
::step{number="2" title="Gom nhóm 4 bit để đọc nhanh ra hệ 16"}
Tách $10101101_2$ thành hai cụm 4 bit: `1010` và `1101`.
- `1010` $= 8 + 2 = 10$, ký hiệu là `A`.
- `1101` $= 8 + 4 + 1 = 13$, ký hiệu là `D`.
Vậy $173_{10} = \text{AD}_{16}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm biểu diễn 8 bit theo mã bù 2 của số nguyên $-45$, và xác định giá trị thập phân của dãy 8 bit có dấu `11101010`.

:::step-walkthrough
::step{number="1" title="Tìm mã bù 2 của -45 theo quy trình đảo bit cộng 1"}
Biểu diễn 8 bit của $+45$: $45 = 32 + 8 + 4 + 1 = 00101101_2$.
Đảo toàn bộ 8 bit (mã bù 1): `11010010`.
Cộng thêm $1$ vào bit cuối: `11010010 + 1 = 11010011`.
Kiểm tra bằng trọng số âm: $-128 + 64 + 16 + 2 + 1 = -45$ (chính xác).
::
::step{number="2" title="Đọc giá trị của dãy 11101010"}
Bit đầu là `1` nên đây là số âm. Áp dụng trọng số từng vị trí từ trái sang phải:
$$-128 + 64 + 32 + 0 + 8 + 0 + 2 + 0 = -22.$$
(Hoặc đảo bit `00010101` rồi cộng 1 thành `00010110` $= 22$, gắn dấu trừ ra $-22$).
::
:::

::spoiler{title="Mẹo quét từ phải sang trái để đổi sang mã bù 2 không cần cộng nhớ"}
Với $45 = 0010110\mathbf{1}_2$, quét từ phải sang trái và giữ nguyên mọi bit cho tới khi gặp bit `1` đầu tiên (ở ngay vị trí cuối cùng), rồi đảo toàn bộ phần bên trái nó: `0010110` thành `1101001`, ghép bit `1` lại ra ngay `11010011`. Với $60 = 00111\mathbf{100}_2$, giữ nguyên `100`, đảo `00111` thành `11000`, ra ngay `11000100`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong một thanh ghi 8 bit có dấu dùng mã bù 2, thực hiện phép cộng $x + y$ với $x = -75$ và $y = -60$. Hãy viết dạng 8 bit của $x, y$, thực hiện phép cộng nhị phân và giải thích hiện tượng xảy ra với kết quả trên thanh ghi.

:::method-compare
::method-tab{title="Góc nhìn 1: Thực hiện cộng cột theo quy trình chuẩn"}
1. Đổi $75 = 01001011_2 \Rightarrow$ đảo bit thành `10110100`, cộng 1 ra $x = 10110101_2$.
2. Đổi $60 = 00111100_2 \Rightarrow$ đảo bit thành `11000011`, cộng 1 ra $y = 11000100_2$.
3. Cộng từng cột từ phải sang trái:

| Thành phần | Bit 7 | Bit 6 | Bit 5 | Bit 4 | Bit 3 | Bit 2 | Bit 1 | Bit 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Số nhớ (Carry) | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| $x = -75$ | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 1 |
| $y = -60$ | 1 | 1 | 0 | 0 | 0 | 1 | 0 | 0 |
| Tổng 8 bit | 0 | 1 | 1 | 1 | 1 | 0 | 0 | 1 |

Có bit nhớ thứ 9 bằng `1` thoát ra ngoài thanh ghi 8 bit nên bị bỏ đi. Kết quả còn lại là `01111001` $= +121_{10}$. Hai số âm cộng nhau lại ra số dương, chứng tỏ đã xảy ra **tràn số có dấu (signed overflow)**.
::
::method-tab{title="Góc nhìn 2: Phân tích trọng số âm và cuộn vòng modulo 256"}
1. Tách theo trọng số $-128$:
   $-75 = -128 + 53 = -128 + (32 + 16 + 4 + 1) \Rightarrow 10110101_2$.
   $-60 = -128 + 68 = -128 + (64 + 4) \Rightarrow 11000100_2$.
2. Cộng toán học thật: $(-75) + (-60) = -135$.
3. Vì thanh ghi 8 bit có dấu chỉ chứa được miền $[-128, 127]$, giá trị $-135$ bị vượt xuống dưới $-128$ nên kết quả cuộn vòng theo chu kỳ $2^8 = 256$:
$$-135 + 256 = +121_{10} = 01111001_2.$$
Kết quả sai dấu hoàn toàn dù phép cộng nhị phân của phần cứng chạy hoàn toàn bình thường.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Mã hóa ký tự (ASCII, UTF-8) và phép toán bit" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Máy tính không lưu chữ cái `'A'` dưới dạng nét vẽ mà lưu bằng một **con số nguyên** rồi tra bảng quy ước để vẽ chữ lên màn hình. Bảng **ASCII** dùng 7 bit (nằm trong 1 byte, giá trị từ $0$ đến $127$), sắp xếp chữ cái hoa `'A'..'Z'` ($65..90$), chữ cái thường `'a'..'z'` ($97..122$) và chữ số `'0'..'9'` ($48..57$) theo thứ tự liên tiếp nhau. Để biểu diễn hơn 100 nghìn ký tự của mọi ngôn ngữ trên thế giới (trong đó có tiếng Việt có dấu), chuẩn **Unicode** cấp cho mỗi ký tự một mã số (Code Point), còn phương thức **UTF-8** quy định cách ghi mã số đó thành chuỗi 1 đến 4 byte một cách tiết kiệm.

Ngoài văn bản, phần cứng còn thao tác trực tiếp trên từng cặp bit bằng các phép toán logic **AND** (chỉ ra 1 khi cả hai đều 1), **OR** (ra 1 khi có ít nhất một bit 1), **NOT** (đảo 0 thành 1 và 1 thành 0), và **XOR** (ra 1 khi hai bit khác nhau).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Biết trong bảng mã ASCII, ký tự `'A'` có mã thập phân là $65$ và ký tự `'a'` có mã thập phân là $97$. Hãy tìm mã thập phân và mã nhị phân 8 bit của ký tự `'F'` và ký tự `'d'`.

**Cùng nghĩ trước khi làm.** Các chữ cái tiếng Anh đứng liền kề nhau trong bảng mã nên chỉ cần đếm khoảng cách từ `'A'` tới `'F'` và từ `'a'` tới `'d'`.

:::step-walkthrough
::step{number="1" title="Đếm vị trí tương đối trong bảng chữ cái"}
- Từ `'A'` (thứ 1) đến `'F'` (thứ 6) cách nhau $5$ vị trí: $65 + 5 = 70$.
- Từ `'a'` (thứ 1) đến `'d'` (thứ 4) cách nhau $3$ vị trí: $97 + 3 = 100$.
::
::step{number="2" title="Chuyển sang dãy 8 bit"}
- $70 = 64 + 4 + 2 = 01000110_2$.
- $100 = 64 + 32 + 4 = 01100100_2$.
Nhận xét thú vị: `'A'` và `'a'` chênh nhau đúng $97 - 65 = 32 = 2^5$, tức là chỉ khác nhau đúng bit thứ 5!
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong mã hóa UTF-8, các ký tự ASCII cơ bản (không dấu, dấu cách) chiếm $1\text{ byte}$; các ký tự Latinh mở rộng như `'Đ'`, `'ă'` chiếm $2\text{ byte}$; các ký tự tiếng Việt ghép nhiều dấu như `'ệ'`, `'ấ'`, `'ữ'` chiếm $3\text{ byte}$. Hãy tính tổng số byte tối thiểu để lưu chuỗi `"Tin hoc 10"` so với chuỗi `"Tin học 10"` (chữ `'ọ'` chiếm 3 byte trong UTF-8).

:::step-walkthrough
::step{number="1" title="Đếm độ dài từng ký tự theo nhóm byte"}
- Chuỗi `"Tin hoc 10"` có $10$ ký tự (kể cả 2 dấu cách), toàn bộ đều nằm trong bảng ASCII nên mỗi ký tự tốn $1\text{ byte}$. Tổng là $10 \times 1 = 10\text{ byte}$.
- Chuỗi `"Tin học 10"` cũng có $10$ ký tự, trong đó $9$ ký tự đầu/cuối là ASCII ($1\text{ byte}$ mỗi ký tự) và riêng ký tự `'ọ'` (mã Unicode `U+1ECD`) chiếm $3\text{ byte}$.
::
::step{number="2" title="Tính kết quả và rút ra ý nghĩa"}
Tổng số byte của `"Tin học 10"` là $9 \times 1 + 3 = 12\text{ byte}$.
Chính vì cơ chế độ dài biến thiên (1 đến 4 byte) của UTF-8 mà số ký tự nhìn thấy trên màn hình thường nhỏ hơn số byte thật lưu trên ổ đĩa khi có dấu tiếng Việt.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Chuyển ký tự 'H' (mã 72) sang chữ thường 'h' bằng phép toán bit như thế nào?"}
Vì $72 = 01001000_2$ và $104 = 01101000_2$, chỉ cần bật bit có trọng số $32$ (`00100000`) lên $1$ bằng phép `OR`: `01001000 OR 00100000 = 01101000`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hai dãy 8 bit $A = 11001010_2$ và $B = 10101100_2$. Tính kết quả của $A \text{ AND } B$, $A \text{ OR } B$, $A \text{ XOR } B$, và xác định phát biểu Đúng/Sai: "Phép toán `(A XOR B) XOR B` luôn trả về đúng lại $A$ với mọi dãy bit $A, B$."

:::method-compare
::method-tab{title="Góc nhìn 1: Tính từng cột bit song song"}
So từng cặp bit từ trái sang phải:

| Phép toán | Kết quả 8 bit | Giá trị thập phân không dấu |
| --- | --- | --- |
| $A$ | `11001010` | 202 |
| $B$ | `10101100` | 172 |
| $A \text{ AND } B$ | `10001000` | 136 |
| $A \text{ OR } B$ | `11101110` | 238 |
| $A \text{ XOR } B$ | `01100110` | 102 |

Bây giờ lấy $(A \text{ XOR } B) \text{ XOR } B = 01100110_2 \text{ XOR } 10101100_2 = 11001010_2$, khớp hoàn toàn với $A$.
::
::method-tab{title="Góc nhìn 2: Lý giải tính chất tự triệt tiêu của XOR"}
Với từng bit đơn lẻ $a, b \in \{0, 1\}$, phép `XOR` có tính chất kết hợp và $b \text{ XOR } b = 0$, $a \text{ XOR } 0 = a$.
Do đó:
$$(a \text{ XOR } b) \text{ XOR } b = a \text{ XOR } (b \text{ XOR } b) = a \text{ XOR } 0 = a.$$
Tính chất này đúng cho mọi bit nên luôn đúng cho cả dãy 8 bit bất kỳ. Đây chính là nguyên lý nền của nhiều thuật toán mã hóa đối xứng và khôi phục dữ liệu (RAID) trong thực tế.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Nhiều bạn mất điểm ở Chương 1 không phải vì tính toán yếu, mà vì vướng ở các quy ước viết tắt rất nhỏ giữa đời thường và kỹ thuật. Em chỉ cần rà nhanh bốn điểm sau khi làm bài.

::trap-alert{title="Vướng 1: Nhầm bit (b) và Byte (B) khi tính thời gian tải tệp"}
Đề cho mạng tốc độ $100\text{ Mbps}$ và tệp nặng $100\text{ MB}$, nhiều bạn chia ngay $100 / 100 = 1\text{ giây}$. Thực ra chữ `b` viết thường là bit, chữ `B` viết hoa là Byte ($1\text{ B} = 8\text{ b}$). Cách tự gỡ trong 3 giây: hễ thấy câu hỏi ghép tốc độ mạng với kích thước tệp, hãy viết chữ "nhân 8" ngay cạnh dung lượng MB ($100\text{ MB} = 800\text{ Mb}$) rồi mới chia cho $100\text{ Mbps}$ để ra đáp án đúng là $8\text{ giây}$.
::

::trap-alert{title="Vướng 2: Quên số kênh Stereo hoặc nhầm kHz sang Hz trong bài âm thanh"}
Khi tính dung lượng tệp âm thanh Stereo $44{,}1\text{ kHz}$, $16\text{ bit}$, nhiều bạn bấm $44{,}1 \times 16 \times t$ mà quên nhân $1000$ cho chữ `k` (kilo) và quên nhân $2$ cho 2 kênh trái phải của Stereo. Hãy luôn kiểm tra đủ 4 thừa số trước khi bấm máy: Tần số lấy mẫu (đã đổi về Hz) $\times$ Số bit/mẫu $\times$ Số kênh (1 hay 2) $\times$ Số giây.
::

::trap-alert{title="Vướng 3: Nghĩ rằng mọi ký tự Unicode UTF-8 đều tốn 2 Byte"}
Nhiều tài liệu cũ viết vắn tắt "Unicode 2 byte" khiến nhiều bạn nhầm với bảng mã UTF-16/UCS-2. Trong **UTF-8** (chuẩn phổ biến nhất trên web và Python hiện đại), ký tự tiếng Anh không dấu chỉ tốn $1\text{ byte}$, ký tự có dấu tiếng Việt tốn $2$ đến $3\text{ byte}$, còn biểu tượng cảm xúc tốn $4\text{ byte}$. Đừng bao giờ nhân số ký tự với $2$ khi đề hỏi về UTF-8.
::

::trap-alert{title="Vướng 4: Nhầm bit nhớ ra ngoài (Carry-out) với tràn số có dấu (Overflow), hoặc nhầm số màu 24-bit"}
Trong phép cộng mã bù 2 trên 8 bit, phép tính $(-1) + (-1) = 11111111_2 + 11111111_2 = (1)11111110_2 = -2$ có sinh ra bit nhớ thứ 9 nhưng kết quả $-2$ vẫn nằm gọn trong $[-128, 127]$ nên **không tràn số**. Cách kiểm tra nhanh nhất: chỉ bị tràn số có dấu khi cộng hai số cùng dấu mà kết quả bị lật sang dấu ngược lại (dương + dương ra âm, hoặc âm + âm ra dương). Ngoài ra, với ảnh màu $24\text{ bit}$, số màu tối đa là $2^{24} \approx 16{,}7$ triệu màu (không phải $24$ màu hay $24 \times 3$).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập nội dung và kỹ sư phát triển nền tảng Ahademy khi xây dựng học liệu tương tác cho Chương 1 Tin học 10.

### Khối Markdown và tương tác cần hỗ trợ

- **Các khối đã có sẵn trong Ahademy:**
  - GFM Table (`ComarkMarkdownRenderer`): Đáp ứng tốt bảng đơn vị lưu trữ (bit, B, KB, MB, GB, TB), bảng mã ASCII cơ bản, bảng chân trị cổng logic tĩnh và bảng đối chiếu 3 bộ SGK.
  - Custom LaTeX (`StemMarkdownRenderer`): Hiển thị tốt lũy thừa $2^{10}$, chỉ số hệ đếm $10110_2$, $A5_{16}$ và phân số quy đổi đơn vị $\frac{1920 \times 1080 \times 24}{8 \times 1024^2}$.
  - `ParameterSandboxManipulative` và `LogicTileSorterManipulative` (`interactive-lab.ts`): Tái sử dụng `LogicTileSorterManipulative` cho bài tập phân loại Dữ liệu vs Thông tin hoặc Thiết bị vào vs Thiết bị ra, và `BarModelManipulative` để minh họa phân bổ byte trong gói dữ liệu.
- **Các khối cần xây mới hoặc nâng cấp:**
  - **`bit-visualizer` [Ưu tiên P0, Xây mới]:** Thanh ghi bit tương tác cho phép học sinh bấm lật từng bit `0`/`1`, xem trọng số $2^k$, chuyển chế độ xem Unsigned, Two's complement, Hex và ASCII.
  - **`binary-addition-stepper` [Ưu tiên P1, Xây mới]:** Khối cộng nhị phân từng bước từ phải sang trái, làm nổi bật hàng bit nhớ (Carry-in, Carry-out) và bật cờ Overflow khi tràn miền có dấu.
  - **`digitization-calc` [Ưu tiên P1, Nâng cấp từ `ParameterSandboxManipulative` thành đa tham số]:** Minh họa bài toán ảnh số và âm thanh số nhiều tham số.
  - **`::tf-statement-drill` [Ưu tiên P0, Xây mới]:** Khối luyện 4 mệnh đề Đúng/Sai chuẩn đề THPT 2025 chấm điểm phi tuyến (0,1 / 0,25 / 0,5 / 1,0).

````markdown
```bit-visualizer
{
  "mode": "twos-complement",
  "bitWidth": 8,
  "initialBits": "10110101",
  "showWeights": true,
  "interactive": true,
  "highlightSignBit": true,
  "caption": "Lật bit dấu và các bit trọng số để quan sát miền [-128, 127]"
}
```
````

````markdown
```binary-addition-stepper
{
  "bitWidth": 8,
  "signed": true,
  "operandA": -75,
  "operandB": -60,
  "stepByStep": true
}
```
````

````markdown
```digitization-calc
{
  "mediaType": "audio",
  "params": [
    { "id": "sampleRate", "label": "Tần số lấy mẫu", "unit": "Hz", "options": [8000, 22050, 44100, 48000], "default": 44100 },
    { "id": "bitDepth", "label": "Độ sâu bit", "unit": "bit", "options": [8, 16, 24], "default": 16 },
    { "id": "channels", "label": "Số kênh", "unit": "kênh", "options": [1, 2], "default": 2 },
    { "id": "duration", "label": "Thời lượng", "unit": "giây", "min": 10, "max": 600, "step": 10, "default": 180 }
  ],
  "outputUnit": "MB",
  "binaryBase": 1024
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | 2 đến 3 câu Phần I (trong 24 câu chung) về số hóa ảnh/âm thanh, đơn vị lưu trữ, Unicode, thiết bị số | NB đến VD | Thiết kế đồ họa số (lớp 10), Kiến trúc phần cứng và cổng logic (lớp 11) |
| HSG Tin học (Tỉnh/Quốc gia) | Tràn số `int` ($2^{31}-1$) và `long long`, tối ưu bộ nhớ và kỹ thuật Bitmask | VD đến VDC | Lập trình Python/C++, Cấu trúc dữ liệu và Giải thuật lớp 11 |
| ĐGNL (HSA, V-ACT, TSA) | Bài đọc hiểu khoa học kỹ thuật tính dung lượng ảnh vệ tinh, tốc độ truyền IoT hoặc giải mã bản tin nhị phân | TH đến VD | Mạng máy tính và giao thức truyền thông lớp 12 |

- **Khung sinh đề biến thể theo 4 mức:**
  - **NB (40%):** Phân biệt dữ liệu và thông tin, đổi đơn vị KB/MB/GB, nhận diện cổng logic và thiết bị thông minh.
  - **TH (35%):** Chuyển đổi giữa hệ 10, hệ 2, hệ 16, tra mã ASCII liên tiếp, tính dung lượng ảnh bitmap và văn bản ASCII.
  - **VD (20%):** Tính dung lượng âm thanh Stereo kết hợp thời gian tải mạng Mbps, biểu diễn số âm mã bù 2 trên 8 bit, giải thích độ dài biến thiên UTF-8 tiếng Việt.
  - **VDC (5%):** Phát hiện tràn số trong phép cộng/trừ 8 bit có dấu, nén đơn giản RLE (Run-Length Encoding) cho ảnh nhị phân.

### Điểm mù kỹ thuật cần lưu ý

1. **Hiển thị bảng bit trên màn hình điện thoại 375px:** Chuỗi 16 bit hoặc bảng cộng nhị phân dễ tràn ngang; cần chia nhóm 4 bit (nibble) có khoảng cách trực quan và hỗ trợ cuộn ngang kèm chỉ báo.
2. **Phân biệt rõ quy ước 1000 và 1024 trong chấm bài tự động:** Bộ dữ liệu bài tập cần trường metadata `unitConvention: "binary_1024" | "decimal_1000"` và hiển thị tường minh ngay trong đề bài.
3. **Cầu nối sang tràn số trong lập trình thực tế:** Python dùng `int` độ chính xác tùy ý nên không tràn số, dễ khiến học sinh quên kiến thức 8/32/64 bit khi học sang `int32`/`int64` ở C++ hoặc cột `INT` trong SQL.
4. **Trợ năng (Accessibility) cho bảng bit:** Các ô bit tương tác cần gắn nhãn ARIA rõ trọng số và hỗ trợ điều hướng bằng phím mũi tên cùng phím Space.
5. **Tách rạch ròi Unicode Code Point và UTF-8/UTF-16:** Tránh viết tắt "Unicode dùng 2 byte" gây hiểu nhầm sang HTML/CSS và CSDL ở lớp 11, 12.
