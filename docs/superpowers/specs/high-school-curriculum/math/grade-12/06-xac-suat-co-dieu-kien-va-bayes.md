---
topicId: math-12-ch06-xac-suat-co-dieu-kien-va-bayes
subject: math
grade: 12
chapterNumber: 6
title: Xác suất có điều kiện và công thức Bayes
gdpt2018Textbooks:
  kntt: "Chương VI (Bài 18 và Bài 19): Xác suất có điều kiện"
  ctst: "Chương VI (Bài 1 và Bài 2): Xác suất có điều kiện"
  cd: "Chương VI (Bài 1 và Bài 2): Xác suất có điều kiện"
examWeight:
  thptQuocGia: "10% đến 15% tổng điểm (thường 1 câu Phần I, 1 câu Phần II Đúng/Sai cực kỳ phổ biến về xét nghiệm y học hoặc dây chuyền sản xuất, và 1 câu Phần III Trả lời ngắn tính xác suất Bayes)"
  hsa: "8% đến 12% phần Tư duy định lượng"
  vact: "10% đến 14% phần Toán học và Tư duy khoa học"
  tsa: "8% đến 12% phần Tư duy Toán học"
estimatedStudyHours: 14
prerequisites:
  - math-10-ch06-to-hop-xac-suat-co-dien
  - math-11-ch08-quy-tac-tinh-xac-suat
unlocks:
  - math-12-ch07-chuyen-de-bien-ngau-nhien
  - informatics-12-ai-naive-bayes-classification
---

# Chương 6. Xác suất có điều kiện và công thức Bayes

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Học sinh thường sợ cụm từ "xác suất có điều kiện" $P(A \mid B)$ vì nhìn công thức phân số rắc rối. Bản chất của $P(A \mid B)$ cực kỳ đời thường: đó là **cập nhật lại niềm tin sau khi có thêm một mẩu manh mối mới**.

Khi bạn chưa biết gì về một học sinh chọn ngẫu nhiên trong trường, không gian mẫu là toàn bộ $1000$ học sinh ($\Omega$). Nếu có người tiết lộ thêm manh mối $B$ rằng "bạn đó là nữ" (chỉ có $480$ bạn nữ), bạn lập tức vứt bỏ hoàn toàn $520$ bạn nam ra khỏi đầu. Thế giới bây giờ thu hẹp chỉ còn $480$ bạn nữ, và xác suất để bạn đó đeo kính ($A$) khi đã biết là nữ ($B$) đơn giản là đếm số bạn vừa là nữ vừa đeo kính chia cho $480$:
$$P(A \mid B) = \frac{n(A \cap B)}{n(B)} = \frac{P(A \cap B)}{P(B)}$$

Còn **công thức Bayes** chẳng qua là **lật ngược mũi tên thời gian (suy luận ngược nguyên nhân từ hậu quả)**. Ví dụ bạn biết chiều xuôi: "nếu bị bệnh thì $95\%$ sẽ dương tính". Công thức Bayes trả lời câu hỏi chiều ngược mà bác sĩ thực sự cần: "bệnh nhân vừa nhận phiếu dương tính, vậy khả năng người đó thực sự bị bệnh là bao nhiêu phần trăm?".

### Câu chuyện mở đầu thực tế (Nghịch lý tỷ lệ nền trong xét nghiệm y học)

Một loại test nhanh bệnh hiếm có độ chính xác cực kỳ ấn tượng: nếu người mắc bệnh đi test thì $99\%$ ra dương tính (độ nhạy $99\%$), nếu người khỏe mạnh đi test thì $99\%$ ra âm tính (độ đặc hiệu $99\%$, tức dương tính giả chỉ $1\%$). Giả sử tỷ lệ mắc bệnh này trong cộng đồng là $0{,}1\%$ (1 trên 1000 người). Một người đi khám tổng quát ngẫu nhiên nhận kết quả **dương tính**. Trực giác số đông hét lên rằng người đó $99\%$ bị bệnh.

Hãy thử đổi sang **tần số tự nhiên trên $100\,000$ người**:
- Có đúng $100$ người thực sự mắc bệnh; trong số này $99$ người test dương tính.
- Có tới $99\,900$ người khỏe mạnh; $1\%$ bị dương tính giả tức là có tới $999$ người khỏe mạnh vẫn nhận phiếu dương tính!
- Tổng số phiếu dương tính là $99 + 999 = 1098$ phiếu, nhưng chỉ có $99$ người thật sự mang bệnh. Xác suất mắc bệnh thật chỉ là $\frac{99}{1098} \approx 9{,}02\%$!

Cú sốc trực giác này khiến học sinh nhớ suốt đời lý do phải dùng công thức Bayes thay vì đoán bằng cảm tính.

### Mục tiêu năng lực học sinh cần đạt

1. Phân biệt rành mạch hai đại lượng dễ đảo lộn nhất chương là $P(A \mid B)$ và $P(B \mid A)$, cùng tính chất biến cố đối $P(\bar{A} \mid B) = 1 - P(A \mid B)$.
2. Thành thạo song song hai công cụ biểu diễn trực quan là **sơ đồ hình cây** (tree diagram) và **bảng tần số tự nhiên $2 \times 2$** để chuyển bài toán lời văn dài thành phép tính không bao giờ sai chiều điều kiện.
3. Vận dụng thành thạo quy tắc nhân xác suất, công thức xác suất toàn phần (2 nhánh và $n$ nhánh hệ đầy đủ) và công thức Bayes cho các ngữ cảnh xét nghiệm y học, kiểm định sản phẩm nhiều phân xưởng, lọc thư rác, và rút mẫu không hoàn lại nhiều bước.
4. Giải thích đúng ý nghĩa các thuật ngữ thực tiễn xuất hiện dày đặc trong đề THPT 2025 như độ nhạy, độ đặc hiệu, dương tính giả, âm tính giả, tỷ lệ mắc bệnh nền, và cập nhật Bayes nhiều vòng.

### So sánh ba bộ sách giáo khoa GDPT 2018

Đây là **chương hoàn toàn mới** trong Toán 12 GDPT 2018 (trước đây chỉ học ở bậc đại học). Cả ba bộ sách đều đưa sơ đồ hình cây và bài toán xét nghiệm y học vào trọng tâm, nhưng khác nhau ở mức độ nhấn mạnh bảng thống kê $2 \times 2$.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 2 bài (Bài 18 Xác suất có điều kiện; Bài 19 Công thức xác suất toàn phần và công thức Bayes). | 2 bài (Bài 1 Xác suất có điều kiện; Bài 2 Công thức xác suất toàn phần và công thức Bayes). | 2 bài (Bài 1 Xác suất có điều kiện; Bài 2 Công thức xác suất toàn phần. Công thức Bayes). |
| Công cụ trực quan ưu tiên | Nhấn mạnh **sơ đồ hình cây** ngay trong Bài 18 và bài toán xét nghiệm y tế, lọc email spam. | Trình bày cân bằng **bảng dữ liệu $2 \times 2$** song song với sơ đồ hình cây. | Chú trọng ví dụ sản xuất công nghiệp (tỷ lệ phế phẩm 2 đến 3 nhà máy) và bài toán rút bi không hoàn lại. |
| Cách diễn đạt công thức Bayes | Dạng 2 nhánh $B, \bar{B}$ làm chuẩn, kèm chú thích tổng quát cho nhiều nhánh. | Đưa thêm sơ đồ suy ngược từ nút lá về nút gốc trên sơ đồ hình cây. | Khai thác sâu bước kiểm chứng tính độc lập thông qua $P(A \mid B) = P(A)$. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Xác suất có điều kiện cơ bản và bảng thống kê $2 \times 2$

- **Dạng 1.1. Tính $P(A \mid B)$ từ các xác suất cho sẵn hoặc thu hẹp không gian mẫu** (Mức độ NB và TH). Gồm tung xúc xắc, rút bài, rút bi không hoàn lại 2 lần liên tiếp (tính $P(A \mid B)$ trực tiếp bằng quy tắc đếm sau khi đã cố định kết quả lần 1).
- **Dạng 1.2. Đọc bảng thống kê chéo $2 \times 2$ (hoặc $m \times n$) để tính xác suất có điều kiện** (Mức độ NB và TH). Dấu hiệu nhận biết là bảng phân loại theo 2 tiêu chí (ví dụ Nam/Nữ với Đạt/Chưa đạt, Tiêm vaccine/Chưa tiêm với Nhiễm/Không nhiễm). Chỉ cần khoanh đúng 1 hàng hoặc 1 cột tương ứng với điều kiện $B$ làm mẫu số.
- **Dạng 1.3. Áp dụng công thức nhân xác suất và kiểm tra tính độc lập của hai biến cố** (Mức độ TH). Kiểm tra $P(A \cap B) = P(A)P(B)$ hoặc $P(A \mid B) = P(A)$.

### Dạng 2. Công thức xác suất toàn phần (2 nhánh và nhiều nhánh)

- **Dạng 2.1. Bài toán hai phân xưởng, hai hộp bi, hai nhóm đối tượng ($B$ và $\bar{B}$)** (Mức độ TH). Dấu hiệu nhận biết là chọn ngẫu nhiên một hộp/nhà máy rồi lấy ra một sản phẩm, hỏi xác suất sản phẩm đó đạt chuẩn (hoặc phế phẩm).
- **Dạng 2.2. Bài toán hệ đầy đủ từ 3 nhánh trở lên ($B_1, B_2, B_3, \dots$)** (Mức độ TH và VD). Dấu hiệu nhận biết là nhà máy có 3 dây chuyền đóng góp $30\%, 45\%, 25\%$ tổng sản lượng với tỷ lệ phế phẩm riêng biệt.
- **Dạng 2.3. Bài toán chuỗi trạng thái chuyển mẫu (rút bi từ hộp I bỏ sang hộp II rồi mới rút ở hộp II)** (Mức độ VD). Phải liệt kê đầy đủ các kịch bản chuyển ở bước 1 làm hệ biến cố đầy đủ (ví dụ chuyển 2 bi thì có 3 nhánh: 2 đỏ, 1 đỏ 1 xanh, 2 xanh).

### Dạng 3. Công thức Bayes (suy luận ngược nguyên nhân)

- **Dạng 3.1. Bayes y học và sàng lọc bệnh lý** (Mức độ TH và VD). Dấu hiệu nhận biết là xuất hiện các tỷ lệ: tỷ lệ nhiễm bệnh trong cộng đồng, tỷ lệ dương tính thật (độ nhạy), tỷ lệ dương tính giả hoặc âm tính thật (độ đặc hiệu). Hỏi $P(\text{Bệnh} \mid \text{Dương tính})$ hoặc $P(\text{Không bệnh} \mid \text{Âm tính})$.
- **Dạng 3.2. Bayes kiểm định chất lượng, lọc spam email, chẩn đoán lỗi kỹ thuật** (Mức độ TH và VD). Biết sản phẩm chọn ra là phế phẩm (hoặc email chứa từ khóa nhạy cảm), tính xác suất nó do dây chuyền $k$ sản xuất (hoặc thực sự là spam).
- **Dạng 3.3. Bài toán ngược tìm tham số tỷ lệ $p$ hoặc số lượng bi khi biết trước kết quả xác suất toàn phần hay Bayes** (Mức độ VD). Thiết lập phương trình bậc nhất hoặc bậc hai theo ẩn $p = P(B)$ hoặc số viên bi $x$.

### Dạng 4. Bayes đa tầng và bài toán kết hợp tổ hợp, chuỗi lặp (mức VD và VDC)

- **Dạng 4.1. Cập nhật Bayes liên tiếp qua 2 lần xét nghiệm độc lập** (Mức độ VD và VDC). Dấu hiệu nhận biết là một người làm xét nghiệm lần 1 cho kết quả dương tính, sau đó làm tiếp xét nghiệm lần 2 (độc lập có điều kiện khi đã biết tình trạng bệnh). Có thể cập nhật tuần tự (lấy hậu nghiệm vòng 1 làm tiên nghiệm vòng 2) hoặc tính trực tiếp xác suất hai lần đều dương tính trên từng nhánh bệnh và khỏe.
- **Dạng 4.2. Bayes kết hợp phép thử lặp Bernoulli / tổ hợp lấy nhiều sản phẩm cùng lúc** (Mức độ VD và VDC). Ví dụ chọn ngẫu nhiên 1 trong 3 hộp rồi rút đồng thời 2 sản phẩm (hoặc kiểm tra 3 sản phẩm độc lập thấy đúng 2 sản phẩm đạt chuẩn), hỏi xác suất đó là hộp loại I.
- **Dạng 4.3. Bài toán chuỗi thời tiết / chuỗi Markov 2 trạng thái đơn giản theo ngày** (Mức độ VD và VDC). Dấu hiệu nhận biết là "nếu hôm nay mưa thì xác suất ngày mai mưa là $0{,}6$, nếu hôm nay nắng thì xác suất ngày mai mưa là $0{,}2$", hỏi xác suất ngày thứ 3 mưa hoặc biết ngày thứ 3 mưa thì tính xác suất ngày thứ 2 mưa.

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu mức VDC (Bayes y học 2 vòng xét nghiệm độc lập có điều kiện)

**Đề bài.** Tỷ lệ mắc một loại bệnh hiếm $X$ trong cộng đồng là $2\%$. Bộ kit xét nghiệm nhanh có độ nhạy $95\%$ (người mắc bệnh cho kết quả dương tính với xác suất $0{,}95$) và độ đặc hiệu $90\%$ (người không mắc bệnh cho kết quả âm tính với xác suất $0{,}90$). Giả sử khi đã biết tình trạng bệnh của một người, kết quả của các lần xét nghiệm độc lập với nhau. Một người đi khám ngẫu nhiên làm xét nghiệm $2$ lần liên tiếp và **cả hai lần đều cho kết quả dương tính**. Tính xác suất để người đó thực sự mắc bệnh $X$ (làm tròn đến hàng phần trăm).

### Cách 1. Phương pháp chuẩn tự luận (Sơ đồ hình cây 2 tầng kết hợp Công thức Bayes)

1. Gọi $B$ là biến cố "người đó thực sự mắc bệnh $X$", suy ra $P(B) = 0{,}02$ và $P(\bar{B}) = 0{,}98$.
2. Gọi $D_1, D_2$ lần lượt là biến cố "lần xét nghiệm thứ nhất dương tính" và "lần xét nghiệm thứ hai dương tính", và đặt $E = D_1 \cap D_2$ là biến cố "cả hai lần đều dương tính".
3. Từ giả thiết độ nhạy $95\%$ và độ đặc hiệu $90\%$:
   - Với người mắc bệnh ($B$): $P(D_1 \mid B) = P(D_2 \mid B) = 0{,}95$. Do hai lần xét nghiệm độc lập có điều kiện trên nhóm bệnh:
     $$P(E \mid B) = 0{,}95 \times 0{,}95 = 0{,}9025$$
   - Với người không mắc bệnh ($\bar{B}$): xác suất dương tính giả mỗi lần là $1 - 0{,}90 = 0{,}10$. Do hai lần xét nghiệm độc lập có điều kiện trên nhóm khỏe:
     $$P(E \mid \bar{B}) = 0{,}10 \times 0{,}10 = 0{,}01$$
4. Áp dụng công thức xác suất toàn phần để tính $P(E)$:
   $$P(E) = P(B)P(E \mid B) + P(\bar{B})P(E \mid \bar{B}) = 0{,}02 \times 0{,}9025 + 0{,}98 \times 0{,}01 = 0{,}01805 + 0{,}0098 = 0{,}02785$$
5. Áp dụng công thức Bayes để tính $P(B \mid E)$:
   $$P(B \mid E) = \frac{P(B)P(E \mid B)}{P(E)} = \frac{0{,}01805}{0{,}02785} = \frac{361}{557} \approx 0{,}6481 \approx 0{,}65$$

- **Khi nào dùng.** Dùng để trình bày bài tự luận chuẩn mực, hoặc khi có từ 3 lần xét nghiệm trở lên (chỉ cần nâng lũy thừa $0{,}95^k$ và $0{,}10^k$).
- **Ưu điểm.** Cực kỳ tổng quát, cho thấy rõ cấu trúc cập nhật hậu nghiệm (sau 1 lần dương tính xác suất mắc bệnh chỉ là $\frac{0{,}02 \times 0{,}95}{0{,}02 \times 0{,}95 + 0{,}98 \times 0{,}10} \approx 16{,}24\%$, nhưng sau 2 lần dương tính liên tiếp đã nhảy vọt lên $64{,}81\%$!).
- **Giới hạn dễ sai.** Một lỗi kinh điển rất tinh vi là học sinh giả sử sai rằng $D_1$ và $D_2$ độc lập vô điều kiện rồi tính $P(E) = [P(D_1)]^2 = (0{,}117)^2 = 0{,}013689$, hoàn toàn sai lệch so với giá trị đúng $0{,}02785$! ($D_1$ và $D_2$ chỉ độc lập **có điều kiện** trên $B$ và trên $\bar{B}$, chứ không độc lập toàn cục vì chúng cùng chia sẻ nguyên nhân chung là tình trạng bệnh!).

### Cách 2. Kỹ thuật Bảng tần số tự nhiên $2 \times 2$ (Giả định $N = 100\,000$ người)

1. Giả sử chọn một quần thể tiêu chuẩn $N = 100\,000$ người để mọi con số trở thành số nguyên sạch sẽ:
   - Số người mắc bệnh ($B$): $2\% \times 100\,000 = 2\,000$ người.
   - Số người khỏe mạnh ($\bar{B}$): $98\,000$ người.
2. Điền kết quả 2 lần xét nghiệm trực tiếp vào bảng tần số tự nhiên:

| Tình trạng thực tế | Dương tính 2 lần ($E$) | Kết quả khác ($\bar{E}$) | Tổng số người |
| --- | --- | --- | --- |
| Mắc bệnh ($B$) | $2000 \times 0{,}95 \times 0{,}95 = 1805$ | $195$ | $2\,000$ |
| Không mắc bệnh ($\bar{B}$) | $98000 \times 0{,}10 \times 0{,}10 = 980$ | $97\,020$ | $98\,000$ |
| Tổng cộng | $1805 + 980 = 2785$ | $97\,215$ | $100\,000$ |

3. Đọc thẳng đáp án từ cột đầu tiên mà không cần nhớ bất kỳ ký hiệu $P(A \mid B)$ nào: trong $2785$ người dương tính cả 2 lần, có $1805$ người thực sự mắc bệnh. Vậy xác suất là $\frac{1805}{2785} = \frac{361}{557} \approx 0{,}65$.

- **Khi nào dùng.** Phương pháp tối ưu nhất cho mọi bài toán Bayes y học, kiểm định sản phẩm, lọc email, và đặc biệt giúp học sinh trung bình hoặc đang áp lực phòng thi không bao giờ nhầm chiều điều kiện.
- **Ưu điểm.** Biến xác suất thành phép đếm số người cụ thể, loại trừ 100% sai lầm nhầm $P(B \mid E)$ với $P(E \mid B)$, đồng thời dùng cùng một bảng trả lời liền lúc 4 ý Đúng/Sai của Phần II (như xác suất âm tính giả, xác suất ít nhất 1 lần dương tính).
- **Giới hạn dễ sai.** Nếu tỷ lệ cho dạng phân số như $\frac{1}{3}, \frac{2}{7}$, nên chọn $N$ là bội chung nhỏ nhất (ví dụ $N = 2100$) thay vì cố ép $N = 100\,000$ để giữ số nguyên đẹp.

### Cách 3. Kiểm chứng nhanh bằng tỷ số Odds (Tỷ lệ cược Bayes) và Casio

1. Dùng dạng **Odds của định lý Bayes**:
   $$\text{Odds}_{\text{sau}} = \text{Odds}_{\text{trước}} \times \left(\frac{\text{Độ nhạy}}{1 - \text{Độ đặc hiệu}}\right)^2$$
   - Tỷ lệ cược trước (Prior Odds): $\frac{P(B)}{P(\bar{B})} = \frac{0{,}02}{0{,}98} = \frac{1}{49}$.
   - Hệ số khả dĩ dương tính (Likelihood Ratio $+$) của một lần test: $LR_+ = \frac{0{,}95}{0{,}10} = 9{,}5$.
   - Sau 2 lần test dương tính: $\text{Odds}_{\text{sau}} = \frac{1}{49} \times (9{,}5)^2 = \frac{90{,}25}{49} = \frac{361}{196}$.
2. Đổi ngược từ Odds về xác suất trên Casio bằng đúng một phép chia $\frac{Ans}{Ans + 1}$:
   $$P(B \mid E) = \frac{361}{361 + 196} = \frac{361}{557} \approx 0{,}6481$$
3. Lưu biến nhớ trên Casio: `0.02 * 0.95^2 STO A`, `0.98 * 0.1^2 STO B`, kiểm tra `A / (A + B)` ra ngay `361/557`.

- **Khi nào dùng.** Cực mạnh để kiểm chứng nhanh bài toán Bayes lặp nhiều lần (ví dụ sau 3 lần test hoặc kết hợp 2 bộ kit khác độ chính xác: chỉ cần nhân thêm $LR_1 \times LR_2$!).
- **Ưu điểm.** Cho thấy trực giác cập nhật thông tin nhân tính, bấm máy mất chưa đến 10 giây.
- **Giới hạn dễ sai.** Chỉ áp dụng trực tiếp cho bài toán 2 trạng thái ($B$ và $\bar{B}$); với 3 phân xưởng trở lên quay về lưu biến `A, B, C` trên Casio rồi tính `A / (A + B + C)`.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Đúng/Sai)

1. **Bẫy đảo ngược điều kiện $P(A \mid B)$ và $P(B \mid A)$ (lỗi phổ biến số 1 toàn chương).** Đề ghi "Trong số các người mắc bệnh, có $90\%$ cho kết quả dương tính" (tức $P(+ \mid B) = 0{,}9$), nhưng mệnh đề Phần II viết "Xác suất để một người có kết quả dương tính thực sự mắc bệnh là $0{,}9$" (tức nhầm sang $P(B \mid +)$). Học sinh đọc lướt chữ sẽ chọn Đúng và mất ngay nửa số điểm câu đó!
2. **Bẫy dùng sai quy tắc phần bù cho biến cố điều kiện.** Quy tắc đúng là $P(\bar{A} \mid B) = 1 - P(A \mid B)$ (cùng một điều kiện $B$ phía sau vạch đứng). Tuy nhiên học sinh rất hay viết nhầm $P(A \mid \bar{B}) = 1 - P(A \mid B)$, hoàn toàn **Sai**! Ví dụ: độ nhạy $P(+ \mid B) = 0{,}95$ hoàn toàn không suy ra dương tính giả $P(+ \mid \bar{B}) = 0{,}05$ (dương tính giả bằng $1 - \text{Độ đặc hiệu}$, hai con số này độc lập nhau).
3. **Bẫy dịch sai thuật ngữ "dương tính giả" và "âm tính giả".**
   - Dương tính giả là $P(+ \mid \text{Không bệnh}) = 1 - \text{Độ đặc hiệu}$, KHÔNG phải $P(\text{Không bệnh} \mid +)$ và KHÔNG phải $P(+ \cap \text{Không bệnh})$.
   - Tỷ lệ "kết luận đúng" của bộ kit là xác suất toàn phần $P(\text{Đúng}) = P(B)P(+ \mid B) + P(\bar{B})P(- \mid \bar{B})$, không phải trung bình cộng đơn thuần của độ nhạy và độ đặc hiệu!
4. **Bẫy nhầm độc lập có điều kiện với độc lập toàn cục trong bài toán lặp 2 lần.** Như đã chứng minh ở Phần 3, kết quả 2 lần test $D_1, D_2$ của cùng một người không độc lập toàn cục nên $P(D_1 \cap D_2) \neq P(D_1)P(D_2)$.
5. **Bẫy quên cập nhật mẫu số khi rút không hoàn lại.** Rút liên tiếp 2 sản phẩm không hoàn lại từ lô 10 sản phẩm có 3 phế phẩm: xác suất lần 2 ra phế phẩm biết lần 1 ra phế phẩm là $\frac{2}{9}$, không phải $\frac{3}{10}$.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy hỏi "xác suất" (số thập phân thuộc $[0; 1]$) so với hỏi "bao nhiêu phần trăm" (số thuộc $[0; 100]$).** Nếu đáp số là $0{,}65$ mà đề hỏi "bằng bao nhiêu phần trăm" thì phải điền `65`, còn hỏi "xác suất bằng bao nhiêu (làm tròn đến hàng phần trăm)" thì điền `0,65`. Đây là lỗi mất điểm oan uổng nhất ở Phần III Chương 6.
2. **Bẫy làm tròn $P(A)$ ở bước Xác suất toàn phần rồi mới đem chia trong công thức Bayes.** Ví dụ $P(E) = 0{,}02785$ mà học sinh làm tròn thành $0{,}03$ rồi mới tính $\frac{0{,}01805}{0{,}03} \approx 0{,}60$ (sai lệch tới $0{,}05$ so với đáp án đúng $0{,}65$!). Luôn giữ nguyên phân số hoặc biến nhớ `Ans` đến bước cuối cùng.
3. **Bẫy bỏ sót nhánh trung gian trong bài chuyển 2 bi từ hộp I sang hộp II.** Quên chia làm 3 nhánh (2 đỏ, 1 đỏ 1 xanh, 2 xanh) hoặc quên rằng khi rút đồng thời 2 bi từ 10 bi thì số cách tính bằng tổ hợp $C_{10}^2$ chứ không phải nhân tuần tự quên nhân hệ số hoán vị $2$.

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Mở đầu bằng "Thử thách trực giác 10 giây" về Nghịch lý tỷ lệ nền.** Hỏi học sinh đoán ngay kết quả xét nghiệm $99\%$ trước khi học công thức; sau khi hé lộ đáp án thực chỉ là $9\%$, sự bất ngờ tự nhiên kéo sự tập trung lên tối đa.
2. **Song hành 2 biểu diễn chuẩn trên cùng một ví dụ.** Mỗi bài toán Bayes chuẩn được giải song song hai bên: bên trái là **Sơ đồ hình cây 2 tầng** (chuẩn KNTT và trình bày tự luận), bên phải là **Bảng tần số tự nhiên $2 \times 2$ trên $N = 10\,000$** (chuẩn CTST và chống nhầm chiều điều kiện).
3. **Từ điển dịch lời văn tiếng Việt sang ký hiệu xác suất.** Một bảng tra cứu ngắn quy chuẩn hóa các từ khóa hay gặp trong đề thi:
   - "Biết rằng $B$ đã xảy ra", "Trong số các đối tượng thỏa $B$", "Giả sử chọn được $B$" tương ứng dấu vạch đứng $\mid B$.
   - "Đồng thời", "vừa $A$ vừa $B$", "và" tương ứng phép giao $A \cap B$.
   - "Độ nhạy" là $P(+ \mid \text{Bệnh})$, "Độ đặc hiệu" là $P(- \mid \text{Khỏe})$, "Dương tính giả" là $P(+ \mid \text{Khỏe})$, "Âm tính giả" là $P(- \mid \text{Bệnh})$.
4. **Hộp kiểm tra tự động tổng nhánh bằng $1$.** Nhắc học sinh kiểm tra hai bất biến mọi lúc: tổng xác suất các nhánh xuất phát từ cùng một nút luôn bằng $1$, và tổng tất cả các nút lá ở tầng cuối luôn bằng $1$.

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer.tsx`: bảng GFM vẽ tốt **bảng tần số tự nhiên $2 \times 2$** (tĩnh), 5 callout (`warning`, `caution`, `tip`) hỗ trợ tốt việc nhấn mạnh bẫy đảo chiều điều kiện.
- `StemMarkdownRenderer.tsx`: hỗ trợ tốt `\mid` (vạch điều kiện $P(A \mid B)$), `\cap`, `\cup`, `\overline{B}`, `\frac`.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Khối `probability-tree` (Sơ đồ hình cây xác suất có điều kiện và Bayes) [Ưu tiên P0, xây mới]

Hệ thống hiện có `cs-graph` (`packages/domain/src/stem-blocks.ts`) chỉ vẽ đồ thị tổng quát với tọa độ $(x, y)$ thủ công và nhãn trọng số số đơn thuần, không tự bố cục dạng cây từ trái sang phải, không hỗ trợ nhãn LaTeX trên nhánh như $P(A \mid B) = 0{,}95$, không tự tính tích nhánh ở nút lá, và không tô sáng các nhánh tham gia mẫu số so với tử số trong công thức Bayes.

````markdown
```probability-tree
{
  "rootLabel": "Quần thể",
  "highlightBayesTarget": {
    "numeratorLeaves": ["B_E"],
    "denominatorLeaves": ["B_E", "notB_E"]
  },
  "branches": [
    {
      "id": "B",
      "label": "Mắc bệnh (B)",
      "probLatex": "0{,}02",
      "children": [
        { "id": "B_E", "label": "Dương tính 2 lần (E)", "probLatex": "0{,}9025", "leafProductLatex": "0{,}01805" },
        { "id": "B_notE", "label": "Khác (\\overline{E})", "probLatex": "0{,}0975", "leafProductLatex": "0{,}00195" }
      ]
    },
    {
      "id": "notB",
      "label": "Không bệnh (\\overline{B})",
      "probLatex": "0{,}98",
      "children": [
        { "id": "notB_E", "label": "Dương tính 2 lần (E)", "probLatex": "0{,}01", "leafProductLatex": "0{,}00980" },
        { "id": "notB_notE", "label": "Khác (\\overline{E})", "probLatex": "0{,}99", "leafProductLatex": "0{,}97020" }
      ]
    }
  ]
}
```
````

#### 2. Khối `natural-frequency-grid` (Bảng tần số $2 \times 2$ kết hợp biểu đồ diện tích Mosaic / Icon Array) [Ưu tiên P1, xây mới]

Minh họa đồng thời bảng $2 \times 2$ và lưới $10 \times 10$ (hoặc biểu đồ diện tích hình chữ nhật chia tỷ lệ theo $P(B)$ và $P(A \mid B)$) giúp học sinh thấy bằng mắt thường diện tích "Dương tính thật" nhỏ hơn rất nhiều so với "Dương tính giả" khi bệnh hiếm.

````markdown
```natural-frequency-grid
{
  "populationSize": 100000,
  "rowLabels": ["Mắc bệnh (B)", "Không bệnh (\\overline{B})"],
  "colLabels": ["Dương tính 2 lần (E)", "Kết quả khác (\\overline{E})"],
  "cells": [
    [1805, 195],
    [980, 97020]
  ],
  "highlightColumn": 0,
  "highlightNumeratorCell": [0, 0]
}
```
````

#### 3. Khối Interactive Lab `BayesBaseRateLab` [Ưu tiên P1, xây mới]

Cho phép học sinh kéo ba thanh trượt thực tế là Tỷ lệ bệnh nền $P(B)$ (từ $0{,}1\%$ đến $50\%$), Độ nhạy $P(+ \mid B)$, và Độ đặc hiệu $P(- \mid \bar{B})$, đồng thời gạt công tắc "1 lần test" so với "2 lần test liên tiếp". Lưới tần số tự nhiên và xác suất hậu nghiệm $P(B \mid +)$ cập nhật tức thời để học sinh tự nghiệm ra nghịch lý tỷ lệ nền.

#### 4. Khối MDC `::word-to-symbol-drill` [Ưu tiên P2, xây mới]

Bài tập nhỏ ghép câu văn tiếng Việt với ký hiệu xác suất tương ứng ($P(A \mid B)$, $P(B \mid A)$, $P(A \cap B)$) nhằm tiêu diệt tận gốc lỗi dịch nhầm đề trước khi vào bước bấm máy tính.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C6-D1` (Xác suất có điều kiện, bảng $2 \times 2$, độc lập) | 10 bài (4 NB, 4 TH, 2 VD) | NB đến VD | Phần I, Phần II |
| `M12-C6-D2` (Xác suất toàn phần 2 nhánh, 3 nhánh, chuyển bi) | 12 bài (3 TH, 6 VD, 3 VDC) | TH đến VDC | Phần I, Phần II, Phần III |
| `M12-C6-D3` (Bayes y học, kiểm định, lọc spam, tìm tham số) | 14 bài (4 TH, 6 VD, 4 VDC) | TH đến VDC | Phần II, Phần III |
| `M12-C6-D4` (Bayes lặp 2 vòng, tổ hợp nhiều sản phẩm, chuỗi trạng thái) | 10 bài (4 VD, 6 VDC) | VD đến VDC | Phần III, ĐGNL |

### Liên kết đề thi THPT và ĐGNL

- **Đề THPT Quốc gia (từ 2025 theo QĐ 764/QĐ-BGDĐT).** Xác suất có điều kiện và Bayes là ngôi sao mới của cấu trúc đề thi từ 2025. Gần như mọi đề minh họa và đề thi thử các Sở đều bố trí ít nhất 1 câu Phần II Đúng/Sai trọn vẹn 4 ý (ý a: đọc xác suất có điều kiện cơ bản; ý b: xác suất giao; ý c: xác suất toàn phần; ý d: công thức Bayes suy ngược) và/hoặc 1 câu Phần III Trả lời ngắn về bài toán chuyển bi hoặc xét nghiệm y học làm tròn đến hàng phần trăm.
- **ĐGNL HSA và V-ACT.** Khai thác mạnh bài toán đọc bảng số liệu $2 \times 2$ thực tế về y tế công cộng, giáo dục, thị trường lao động và áp dụng công thức Bayes.
- **Đánh giá tư duy TSA.** Rất chuộng dạng bài Bayes kết hợp tổ hợp chọn nhiều vật hoặc bài toán chuỗi trạng thái 3 ngày liên tiếp (mưa/nắng, thắng/thua).

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Rào cản ngôn ngữ tiếng Việt lớn hơn rào cản toán học.** 80% học sinh làm sai Chương 6 không phải vì quên công thức $P(B \mid A) = \frac{P(B)P(A \mid B)}{P(A)}$, mà vì **đọc câu văn dài 4 dòng không phân biệt được đâu là biến cố điều kiện (đã biết) và đâu là biến cố cần tính**. Nội dung Ahademy cần dành hẳn một bước rèn kỹ năng "tô màu câu hỏi" (gạch chân xanh cụm điều kiện sau dấu `|`, gạch chân cam cụm mục tiêu trước dấu `|`) ngay trong mọi ví dụ mẫu.
2. **Dạy sơ đồ hình cây mà thiếu bảng tần số tự nhiên $2 \times 2$ (hoặc ngược lại).** Với bài 2 tầng y học, bảng $2 \times 2$ tần số tự nhiên nhanh và ít sai hơn hẳn sơ đồ cây; nhưng với bài rút bi chuyển hộp 3 nhánh hoặc chuỗi 3 ngày thời tiết, sơ đồ hình cây lại rõ ràng hơn nhiều. Cần chỉ rõ tiêu chí chọn công cụ để học sinh không dùng cứng nhắc một cách duy nhất.
3. **Đề bài thực tế hay trộn hai tỷ lệ dễ gây hiểu nhầm giữa "tỷ lệ dương tính giả trong người khỏe" và "tỷ lệ dương tính giả trên toàn mẫu".** Đề bài phải diễn đạt chuẩn xác tiếng Việt khoa học (ví dụ ghi rõ "trong số những người không mắc bệnh, có $5\%$ cho kết quả dương tính" thay vì ghi mơ hồ "tỷ lệ dương tính giả là $5\%$"). Đồng thời cần nhắc học sinh đọc thật kỹ mẫu số ngữ cảnh trong câu chữ đề thi.
4. **Hiển thị sơ đồ hình cây nhiều nhánh trên màn hình điện thoại 375px.** Sơ đồ hình cây nằm ngang 3 tầng (gốc, tầng 1, tầng 2, tích nút lá) rất dễ bị bóp nhỏ chữ trên màn hình dọc. Component `probability-tree` nên tự động chuyển sang bố cục **cây dọc thu gọn (accordion/vertical tree)** hoặc cho phép cuộn ngang có nút phóng to trên màn hình nhỏ hơn 640px.
5. **Thiếu cầu nối sang Tin học 12 (Trí tuệ nhân tạo) và Sinh học 12 (Di truyền y học).** Công thức Bayes chính là nền tảng của bộ phân loại thư rác Naive Bayes (Tin học 12) và tính xác suất mang gen lặn gây bệnh từ phả hệ khi biết người con đầu bình thường (Sinh học 12). Đặt liên kết chéo giúp học sinh thi tổ hợp KHTN và khối D07/A01 kết nối kiến thức giữa các môn.
