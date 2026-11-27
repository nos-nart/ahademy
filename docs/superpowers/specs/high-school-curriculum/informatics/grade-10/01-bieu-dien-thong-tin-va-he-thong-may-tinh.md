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

# Biểu diễn thông tin và hệ thống máy tính

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Mọi thông tin trong thế giới thực như văn bản, giọng nói, ảnh chụp hay video đều tồn tại ở dạng liên tục hoặc có ngữ nghĩa với con người. Máy tính điện tử lại chỉ đọc được hai trạng thái vật lý ổn định của dòng điện là bật và tắt, tương ứng với hai chữ số $0$ và $1$ (bit). Toàn bộ chương này trả lời câu hỏi cốt lõi rằng làm thế nào để biến đổi mọi dạng thông tin thành dãy bit mà không làm mất khả năng tái tạo, và phần cứng máy tính xử lý dãy bit đó theo quy trình nào.

### Giải thích trực quan (ELI5)
Hãy tưởng tượng bạn ở bên bờ sông muốn gửi một bức tranh cho bạn ở bờ bên kia trong đêm tối bằng một chiếc đèn pin duy nhất. Bạn không thể ném bức tranh sang được. Thay vào đó, bạn chia bức tranh thành một lưới ô vuông nhỏ, quy ước trước mã nhấp nháy đèn cho từng màu sắc (số hóa), gửi lần lượt từng tín hiệu bật tắt (truyền dữ liệu), và bạn ở bờ bên kia vẽ lại từng ô theo đúng bảng quy ước để hiểu nội dung (giải mã thông tin).

### Điểm chạm thực tế
Khi chụp một bức ảnh 12 MP bằng điện thoại, tệp ảnh gốc RAW có thể nặng hơn 24 MB nhưng tệp JPEG gửi qua ứng dụng nhắn tin chỉ còn khoảng 1,5 MB. Sự chênh lệch này xuất phát trực tiếp từ độ sâu màu (bit/pixel), độ phân giải và thuật toán nén dữ liệu. Tương tự, lỗi "tràn số" trong trò chơi điện tử hoặc hiện tượng chữ tiếng Việt bị vỡ thành ký tự lạ khi mở tệp CSV bằng Excel đều bắt nguồn từ độ rộng bit lưu trữ số nguyên và bảng mã UTF-8.

### Phân hóa định hướng CS và ICT
Ở lớp 10, tất cả học sinh học chung chương trình cốt lõi. Tuy nhiên, chương này gieo hạt giống cho hai nhánh ở lớp 11 và 12.
- Nhánh Khoa học máy tính (CS) cần nắm chắc phép toán logic trên bit, số nguyên có dấu mã bù 2, biểu diễn nhị phân để học tiếp mạch logic (cổng AND, OR, NOT), kiến trúc CPU ở lớp 11 và tối ưu bộ nhớ trong thuật toán.
- Nhánh Tin học ứng dụng (ICT) cần nắm vững đơn vị đo dung lượng (KB, MB, GB, TB), quy chuẩn bảng mã Unicode/UTF-8, phân biệt thông số số hóa ảnh và âm thanh để chọn định dạng tệp và cấu hình thiết bị thực tế.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Đi sâu vào biểu diễn số nguyên có dấu bằng mã bù 2, phép cộng nhị phân, phép nhân nhị phân, bảng mã ASCII mở rộng và Unicode (UTF-8), cùng công thức tính dung lượng âm thanh lấy mẫu và ảnh số hóa.
- **Chân trời sáng tạo (CTST).** Tập trung mạnh hơn vào mối quan hệ Dữ liệu, Thông tin, Tri thức, vai trò thiết bị thông minh trong cuộc cách mạng công nghiệp 4.0, giảm nhẹ phép nhân nhị phân nhưng tăng ví dụ trực quan về số hóa văn bản và ảnh.
- **Cánh diều (CD).** Nhấn mạnh phân biệt thông tin và dữ liệu qua tình huống quản lý đời sống, trình bày gọn hệ nhị phân, chuyển đổi hệ 2 sang hệ 10 và ngược lại, đi kèm bài thực hành ước lượng dung lượng lưu trữ thực tế.

### Mục tiêu học sinh cần đạt
- Phân biệt rạch ròi giữa dữ liệu (vật mang tin), thông tin (ý nghĩa rút ra) và vật mang tin trong một tình huống cụ thể.
- Quy đổi thành thạo giữa các đơn vị lưu trữ theo cả hai hệ quy ước IEC nhị phân ($1\text{ KiB} = 2^{10}\text{ B}$) và SI thập phân ($1\text{ KB} = 10^3\text{ B}$) mà đề thi phổ thông hay dùng.
- Chuyển đổi chính xác giữa hệ thập phân, hệ nhị phân (số không dấu và số nguyên có dấu mã bù 2 trên 8 bit), hệ thập lục phân và thực hiện cộng hai số nhị phân.
- Tính được dung lượng chưa nén của văn bản (ASCII/UTF-8), ảnh bitmap (độ phân giải nhân độ sâu màu) và âm thanh số (tần số lấy mẫu nhân độ sâu bit nhân số kênh nhân thời gian).

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Phân biệt Thông tin, Dữ liệu và Quy trình xử lý thông tin
- **Dạng 1.1: Nhận diện thành phần trong chuỗi xử lý thông tin (NB).** Dấu hiệu nhận biết là đề cho một tình huống thực tế (máy đo thân nhiệt, bảng điểm, đèn giao thông) và hỏi đâu là dữ liệu, đâu là thông tin, đâu là thiết bị vào/ra.
- **Dạng 1.2: Phân tích ưu thế của thiết bị số và dữ liệu số hóa (TH).** Dấu hiệu nhận biết là câu hỏi so sánh lưu trữ giấy với lưu trữ số, hoặc vai trò của điện toán đám mây và IoT.

### Dạng 2: Đơn vị đo lường dữ liệu và bài toán dung lượng lưu trữ
- **Dạng 2.1: Quy đổi đơn vị cơ bản (NB).** Dấu hiệu nhận biết là yêu cầu đổi từ bit sang Byte, KB, MB, GB, TB hoặc tính số tệp tối đa chứa được trên một thẻ nhớ.
- **Dạng 2.2: Tính dung lượng ảnh số, âm thanh số và văn bản chưa nén (TH/VD).** Dấu hiệu nhận biết là đề cho kích thước ảnh theo pixel (ví dụ $1920 \times 1080$), độ sâu màu (1 bit, 8 bit, 24 bit), hoặc tần số lấy mẫu âm thanh (44,1 kHz, 16 bit, stereo 2 kênh) và yêu cầu tính dung lượng theo MB hoặc thời lượng ghi tối đa.
- **Dạng 2.3: Bài toán phối hợp tốc độ truyền tải (bps vs Bps) và nén dữ liệu (VD).** Dấu hiệu nhận biết là đề cho băng thông mạng theo Mbps (megabit trên giây) và kích thước tệp theo MB (megabyte), hỏi thời gian tải tệp hoặc tỉ lệ nén.

### Dạng 3: Hệ đếm nhị phân và phép toán trên bit
- **Dạng 3.1: Đổi số tự nhiên giữa hệ 10, hệ 2 và hệ 16 (NB/TH).** Dấu hiệu nhận biết là biểu thức dạng $173_{10} = ?_2$ hoặc $10110110_2 = ?_{16}$.
- **Dạng 3.2: Biểu diễn số nguyên âm theo mã bù 2 trên $k$ bit (TH/VD).** Dấu hiệu nhận biết là yêu cầu tìm dãy 8 bit của số âm như $-45$ hoặc xác định giá trị thập phân của dãy bit có bit dấu bằng 1.
- **Dạng 3.3: Cộng, trừ nhị phân và phát hiện tràn số (Overflow) (VD/VDC).** Dấu hiệu nhận biết là bài toán cộng hai số 8 bit có dấu hoặc không dấu và yêu cầu kiểm tra kết quả có bị sai lệch do vượt miền biểu diễn $[-128, 127]$ hoặc $[0, 255]$ hay không.

### Dạng 4: Mã hóa ký tự (ASCII, Unicode, UTF-8) và logic nhị phân
- **Dạng 4.1: Tra cứu và suy luận mã ASCII liên tiếp (TH).** Dấu hiệu nhận biết là đề cho mã ASCII của `'A'` là 65 (hoặc `'a'` là 97, `'0'` là 48) và yêu cầu tìm mã nhị phân của ký tự khác như `'G'` hoặc `'m'`.
- **Dạng 4.2: Tính dung lượng chuỗi ký tự tiếng Việt trong UTF-8 và UTF-16 (VD).** Dấu hiệu nhận biết là câu hỏi so sánh số byte của chuỗi chỉ gồm ký tự Latinh cơ bản với chuỗi có dấu tiếng Việt.
- **Dạng 4.3: Biểu thức logic nhị phân cơ bản AND, OR, NOT, XOR (TH/VD).** Dấu hiệu nhận biết là yêu cầu tính kết quả theo từng bit của hai byte dữ liệu (nền tảng cho mặt nạ mạng ở lớp 12 và phép toán bit trong Python/C++).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán khó điển hình: **Cho số nguyên $x = -75$ và $y = -60$ được biểu diễn trong thanh ghi 8 bit có dấu theo mã bù 2. Hãy tìm biểu diễn nhị phân của $x$, $y$, thực hiện phép cộng $x + y$ trên 8 bit và giải thích hiện tượng xảy ra.**

### Cách 1: Thuật toán chuẩn sách giáo khoa (Đảo bit rồi cộng 1)
- **Các bước thực hiện.**
  1. Đổi $75_{10} = 64 + 8 + 2 + 1 = 01001011_2$.
  2. Đảo toàn bộ 8 bit thành mã bù 1 là $10110100_2$.
  3. Cộng thêm 1 vào bit cuối cùng thu được mã bù 2 của $-75$ là $10110101_2$.
  4. Tương tự, $60_{10} = 00111100_2$, đảo bit thành $11000011_2$, cộng 1 thành $11000100_2$.
  5. Cộng cột $10110101_2 + 11000100_2 = (1)01111001_2$. Bỏ bit nhớ thứ 9, thanh ghi 8 bit còn $01111001_2 = +121_{10}$. Hai số âm cộng nhau ra số dương, chứng tỏ xảy ra tràn số có dấu (signed overflow) vì $-135 < -128$.
- **Khi nào dùng.** Khi học sinh mới học hoặc cần trình bày tự luận đầy đủ từng bước theo SGK KNTT.
- **Ưu điểm.** Quy trình máy móc, dễ lập trình lại bằng thuật toán, ít nhầm lẫn khi viết ra giấy.
- **Giới hạn dễ sai.** Dễ quên cộng 1 sau khi đảo bit, hoặc nhầm lẫn giữa bit nhớ ra ngoài (Carry) với cờ tràn số có dấu (Overflow).

### Cách 2: Phương pháp trọng số âm cho bit dấu (Tư duy nhanh)
- **Các bước thực hiện.** Trên 8 bit có dấu, bit cao nhất mang trọng số $-128$, bảy bit còn lại mang trọng số dương $64, 32, 16, 8, 4, 2, 1$.
  1. Để viết $-75$, ta tách $-75 = -128 + 53$. Biểu diễn $53 = 32 + 16 + 4 + 1 = 0110101_2$. Ghép bit dấu 1 ở đầu thu ngay $10110101_2$.
  2. Để viết $-60$, ta tách $-60 = -128 + 68$. Biểu diễn $68 = 64 + 4 = 1000100_2$. Ghép bit dấu 1 ở đầu thu ngay $11000100_2$.
  3. Kiểm tra nhanh tràn số bằng bất đẳng thức $-75 + (-60) = -135 \notin [-128, 127]$, và giá trị bị cuộn vòng modulo $256$ thành $-135 + 256 = +121$.
- **Khi nào dùng.** Khi làm trắc nghiệm tốc độ cao hoặc kiểm tra câu Đúng/Sai trong đề THPT và ĐGNL.
- **Ưu điểm.** Giải thích tận gốc bản chất toán học vì sao miền 8 bit có dấu bất đối xứng ($-128$ đến $+127$) và chỉ mất 10 giây để quy đổi.
- **Giới hạn dễ sai.** Học sinh hay tính nhầm phép cộng bù $128 - |x|$ nếu tính nhẩm vội.

### Cách 3: Mẹo quét từ phải sang trái để đổi nhanh sang mã bù 2 và kiểm chứng bằng phép nhân lũy thừa
- **Các bước thực hiện.** Muốn tìm mã bù 2 của $x$ từ biểu diễn dương $|x|$, giữ nguyên mọi bit từ phải sang trái cho đến khi gặp bit $1$ đầu tiên (giữ luôn bit $1$ đó), sau đó đảo toàn bộ các bit còn lại bên trái nó.
  1. Với $60 = 00111\mathbf{100}_2$, giữ nguyên đuôi `100`, đảo phần đầu `00111` thành `11000`, ghép lại được `11000100`.
  2. Kiểm chứng kết quả bằng phép cộng $x + (-x)$ trên 8 bit phải ra đúng $00000000_2$ (bỏ bit nhớ thứ 9).
- **Khi nào dùng.** Khi cần kiểm chứng chéo đáp án ở phòng thi không có máy tính cầm tay hỗ trợ chế độ BASE-N, hoặc khi số có nhiều bit 0 ở cuối.
- **Ưu điểm.** Tránh hoàn toàn phép cộng nhớ dây chuyền khi cộng thêm 1.
- **Giới hạn dễ sai.** Quên giữ lại chính bit $1$ đầu tiên mà đảo luôn cả bit đó.

## 4. Các bẫy đề thi kinh điển

1. **Nhầm lẫn bit (`b`) và Byte (`B`) trong tốc độ mạng và dung lượng tệp.** Đề cho mạng có tốc độ 100 Mbps và tệp nặng 100 MB. Học sinh thường chia $100 / 100 = 1$ giây mà quên nhân 8 để đổi MB sang Mb (đáp án đúng là 8 giây lý thuyết).
2. **Nhầm hệ số quy đổi 1000 (SI) và 1024 (nhị phân IEC).** Trong SGK GDPT 2018, bảng đơn vị thường dùng quy ước $1\text{ KB} = 1024\text{ B}$ hoặc xấp xỉ $10^3\text{ B}$ tùy ngữ cảnh. Đề thi chuẩn luôn ghi rõ quy ước nếu cần tính chính xác, nhưng học sinh hay dùng sai hệ số khi tính dung lượng đĩa cứng ghi trên nhãn nhà sản xuất (dùng hệ 1000) so với dung lượng hệ điều hành báo (dùng hệ 1024).
3. **Quên số kênh âm thanh (Mono vs Stereo) hoặc nhầm đơn vị Hz với kHz.** Khi tính dung lượng tệp WAV, học sinh hay bỏ sót hệ số 2 của âm thanh nổi Stereo, hoặc quên đổi 44,1 kHz thành 44100 mẫu/giây.
4. **Ngộ nhận mọi ký tự Unicode UTF-8 đều chiếm 2 byte.** Đây là lỗi rất phổ biến do nhầm với UTF-16 (hoặc UCS-2 cũ). Trong UTF-8, ký tự ASCII chỉ chiếm 1 byte, ký tự tiếng Việt có dấu chiếm từ 2 đến 3 byte (ví dụ chữ `'ệ'` chiếm 3 byte), còn biểu tượng cảm xúc chiếm 4 byte.
5. **Nhầm bit nhớ ra ngoài (Carry-out) là tràn số (Overflow) trong phép cộng mã bù 2.** Ví dụ $(-1) + (-1) = 11111111_2 + 11111111_2 = (1)11111110_2 = -2$. Có bit nhớ thứ 9 nhưng kết quả $-2$ vẫn nằm gọn trong $[-128, 127]$ nên không tràn số. Ngược lại, $(+100) + (+50)$ không có bit nhớ thứ 9 nhưng tạo ra bit dấu 1 (ra số âm) nên lại bị tràn số.
6. **Sai dấu trong câu Phần II Đúng/Sai khi chuyển đổi ảnh màu 24-bit.** Học sinh hay nghĩ 24 bit biểu diễn được $24$ màu hoặc $24 \times 3$ màu thay vì $2^{24} \approx 16,7$ triệu màu (mỗi kênh R, G, B chiếm 8 bit tức 256 mức cường độ).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Khối mở đầu bằng hiện tượng thực tế (Hook).** Đặt một câu hỏi ngắn có số liệu thật như "Vì sao ổ cứng ghi 1 TB nhưng Windows chỉ báo 931 GB?" kèm khung dự đoán nhanh trước khi đưa định nghĩa.
2. **Sơ đồ 3 tầng chuyển hóa (Thế giới thực sang Bit sang Thiết bị).** Luôn đặt bảng ánh xạ trực quan nối 3 cột: Đối tượng (Văn bản, Ảnh, Âm thanh, Số), Quy ước số hóa (UTF-8, Pixel RGB, Lấy mẫu PCM, Mã bù 2), và Công thức ước lượng dung lượng.
3. **Hộp công thức và kiểm chứng đơn vị.** Mỗi công thức tính dung lượng phải có dòng phân tích thứ nguyên rõ ràng (ví dụ $\text{pixel} \times \frac{\text{bit}}{\text{pixel}} \div 8 = \text{Byte}$) để học sinh tự kiểm tra lỗi thiếu chia 8.
4. **Ví dụ cộng nhị phân có căn thẳng cột bit.** Không bao giờ viết phép cộng nhị phân trên một dòng văn bản rời rạc. Phải trình bày dạng bảng có hàng Bit nhớ (Carry), Số hạng 1, Số hạng 2, Tổng và chú thích bit dấu.
5. **Thẻ so sánh nhanh 3 SGK.** Đặt một hộp `> [!NOTE]` ngắn ở cuối phần lý thuyết nêu rõ điểm khác biệt ký hiệu giữa KNTT, CTST và CD (chẳng hạn cách gọi KB/KiB hoặc phạm vi mã bù 2).

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table (`ComarkMarkdownRenderer`).** Đáp ứng tốt bảng đơn vị lưu trữ (bit, B, KB, MB, GB, TB), bảng mã ASCII cơ bản, bảng chân trị cổng logic tĩnh và bảng so sánh 3 bộ SGK.
- **Custom LaTeX (`StemMarkdownRenderer`).** Hiển thị tốt lũy thừa $2^{10}$, chỉ số hệ đếm $10110_2$, $A5_{16}$ và phân số quy đổi đơn vị $\frac{1920 \times 1080 \times 24}{8 \times 1024^2}$.
- **Alert Callouts (`> [!WARNING]`, `> [!TIP]`, `> [!NOTE]`).** Dùng để đóng khung các bẫy đổi bit/Byte và ghi chú quy ước đề thi.
- **`ParameterSandboxManipulative` và `LogicTileSorterManipulative` (`interactive-lab.ts`).** Có thể tái sử dụng ngay `LogicTileSorterManipulative` để học sinh phân loại Dữ liệu vs Thông tin hay Thiết bị vào vs Thiết bị ra, và dùng `BarModelManipulative` để minh họa phân bổ byte trong một gói dữ liệu.

### Các khối cần xây mới hoặc nâng cấp
- **`bit-visualizer` [Ưu tiên P0, Xây mới].** Bộ hiển thị thanh ghi bit tương tác cho phép học sinh bấm lật từng bit `0`/`1`, xem ngay trọng số $2^k$, chuyển chế độ xem Không dấu (Unsigned), Mã bù 2 (Two's complement), Hex và ký tự ASCII tương ứng.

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

- **`binary-addition-stepper` [Ưu tiên P1, Xây mới].** Khối cộng nhị phân từng bước từ phải sang trái, làm nổi bật hàng bit nhớ (Carry-in, Carry-out) và bật cờ cảnh báo Overflow khi tràn miền biểu diễn có dấu.

```binary-addition-stepper
{
  "bitWidth": 8,
  "signed": true,
  "operandA": -75,
  "operandB": -60,
  "stepByStep": true
}
```

- **`digitization-calc` (hoặc nâng cấp `ParameterSandboxManipulative` thành đa tham số) [Ưu tiên P1, Nâng cấp].** `ParameterSandboxManipulative` hiện tại chỉ hỗ trợ một thanh trượt tuyến tính duy nhất (`multiplier * value`), không đủ để minh họa bài toán ảnh số (chiều rộng, chiều cao, độ sâu màu) hay âm thanh số (tần số lấy mẫu, độ sâu bit, số kênh, thời lượng).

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

- **`::tf-statement-drill` [Ưu tiên P0, Xây mới].** Khối luyện 4 mệnh đề Đúng/Sai chuẩn đề THPT 2025 có chấm điểm phi tuyến (0,1 / 0,25 / 0,5 / 1,0) và mở lời giải từng ý.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự theo dạng
- **Mức NB (Nhận biết, 40% bài luyện khởi đầu).** Phân biệt dữ liệu và thông tin, đổi đơn vị KB/MB/GB, nhận diện cổng logic và thiết bị phần cứng thông minh.
- **Mức TH (Thông hiểu, 35%).** Chuyển đổi qua lại giữa hệ 10, hệ 2, hệ 16, tra mã ASCII liên tiếp, tính dung lượng ảnh bitmap và văn bản ASCII.
- **Mức VD (Vận dụng, 20%).** Tính dung lượng âm thanh stereo kết hợp thời gian tải qua mạng Mbps, biểu diễn số âm mã bù 2 trên 8 bit, giải thích mã hóa UTF-8 tiếng Việt.
- **Mức VDC (Vận dụng cao, 5%).** Phát hiện tràn số trong phép cộng/trừ 8 bit có dấu, tối ưu nén đơn giản RLE (Run-Length Encoding) cho ảnh nhị phân.

### Liên kết trực tiếp với các kỳ thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học (từ năm 2025).** Kiến thức chương này xuất hiện ở Phần I (2 đến 3 câu trong tổng 24 câu cốt lõi chung, chiếm khoảng 0,5 đến 0,75 điểm), xoay quanh số hóa dữ liệu, đơn vị lưu trữ, bảng mã Unicode và thiết bị số trong xã hội tri thức.
- **Kỳ thi HSG Tin học (cấp tỉnh và quốc gia).** Hiểu rõ biểu diễn 32-bit (`int`, tối đa $2^{31}-1 \approx 2,14 \times 10^9$) và 64-bit (`long long`) giúp thí sinh tránh lỗi tràn số kinh điển khi nhân hai số nguyên $10^5 \times 10^5$ trong C++ và mở đường cho kỹ thuật Bitmask DP.
- **Kỳ thi ĐGNL (HSA, V-ACT, TSA).** Thường lồng ghép vào bài đọc hiểu khoa học kỹ thuật (tính dung lượng ảnh vệ tinh, tốc độ truyền dữ liệu IoT hoặc giải mã bản tin nhị phân ngắn).

## 8. Những điểm có thể đang bỏ sót

1. **Hiển thị bảng bit trên màn hình điện thoại 375px.** Một chuỗi 16 bit hoặc bảng cộng nhị phân có thêm cột nhãn sẽ tràn ngang trên màn hình nhỏ. Nếu không thiết kế nhóm 4 bit (nibble) có khoảng cách trực quan và hỗ trợ cuộn ngang kèm chỉ báo, học sinh trên di động rất dễ đọc lệch cột bit.
2. **Phân biệt rõ hệ số 1000 và 1024 trong hệ thống chấm bài tự động.** Nếu bài tập tự luyện không ghi rõ "Quy ước $1\text{ MB} = 1024\text{ KB}$" hay "$1\text{ MB} = 1000\text{ KB}$", học sinh tính đúng bản chất vẫn bị chấm sai. Bộ dữ liệu bài tập cần có trường metadata `unitConvention: "binary_1024" | "decimal_1000"` hiển thị tường minh trong đề.
3. **Thiếu cầu nối trực tiếp sang lỗi tràn số trong lập trình thực tế.** Học sinh lớp 10 học mã bù 2 xong thường quên ngay khi chuyển sang Python vì Python có kiểu `int` độ chính xác tùy ý không bị tràn. Bài học cần chỉ ra rõ sự khác biệt giữa `int` trong Python và `int32`/`int64` trong C++, CSDL SQL và bộ nhớ phần cứng.
4. **Trải nghiệm trợ năng (Accessibility) cho bảng bit.** Các ô bit tương tác cần gán nhãn ARIA rõ vị trí trọng số (ví dụ `Bit 7, bit dấu, trọng số -128, giá trị hiện tại 1`) và cho phép điều hướng bằng phím mũi tên cùng phím Space để lật bit.
5. **Nhầm lẫn giữa bảng mã ký tự (Unicode Code Point) và phương thức mã hóa (UTF-8, UTF-16).** Nhiều tài liệu viết tắt "Unicode dùng 2 byte" gây hiểu sai kéo dài sang tận chương HTML/CSS và CSDL ở lớp 11-12. Bài học cần tách rạch ròi khái niệm "bảng ánh xạ ký tự thành số" và "cách ghi con số đó ra các byte".
