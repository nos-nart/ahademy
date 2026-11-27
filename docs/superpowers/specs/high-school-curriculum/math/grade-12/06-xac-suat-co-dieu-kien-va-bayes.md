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

# Chương 6: Xác suất có điều kiện và công thức Bayes

## 1. Bắt đầu nhẹ nhàng: Cập nhật lại niềm tin khi có thêm một mẩu manh mối mới

Nhiều bạn thấy ký hiệu $P(A \mid B)$ có vạch đứng ở giữa liền tưởng đây là công thức trừu tượng khó nhớ. Thực ra bản chất của xác suất có điều kiện lại cực kỳ gần gũi với suy nghĩ hằng ngày của chúng ta: đó chỉ là việc **thu hẹp lại thế giới đang xét sau khi nghe thêm một manh mối chắc chắn**.

Hãy thử hình dung trường em có $1000$ học sinh, trong đó có $480$ bạn nữ. Khi chưa biết thông tin gì, nếu hỏi xác suất chọn trúng một bạn đeo kính, em phải chia cho cả $1000$ người. Nhưng nếu có ai đó nói nhỏ với em manh mối $B$: **"Bạn đó là nữ"**, em lập tức gạt toàn bộ $520$ bạn nam ra khỏi suy nghĩ! Thế giới bây giờ chỉ còn thu gọn lại đúng $480$ bạn nữ, và xác suất để bạn đó đeo kính ($A$) khi đã biết là nữ ($B$) đơn giản là lấy số bạn vừa là nữ vừa đeo kính chia cho $480$:
$$P(A \mid B) = \frac{n(A \cap B)}{n(B)} = \frac{P(A \cap B)}{P(B)}.$$

Còn **công thức Bayes** là công cụ giúp em **suy luận ngược từ kết quả về nguyên nhân**. Chiều xuôi em thường biết trước: "nếu bị bệnh thì $99\%$ kết quả test sẽ dương tính". Nhưng ngoài đời, bác sĩ và bệnh nhân luôn hỏi câu chiều ngược lại: "tôi vừa cầm trên tay tờ phiếu dương tính, vậy khả năng tôi thực sự bị bệnh là bao nhiêu phần trăm?". Chỉ cần vẽ **sơ đồ hình cây** hoặc lập một **bảng tần số tự nhiên trên $10\,000$ hay $100\,000$ người**, câu hỏi tưởng hóc búa này sẽ hiện ra rõ mồn một bằng những phép đếm số nguyên rất dễ chịu.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Đây là chương hoàn toàn mới trong Toán 12 GDPT 2018. Cả ba bộ sách đều đưa sơ đồ hình cây và bài toán xét nghiệm y tế vào trọng tâm, chỉ khác nhau ở mức độ nhấn mạnh bảng $2 \times 2$ hay bài toán công nghiệp.

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 2 bài (Bài 18 Xác suất có điều kiện; Bài 19 Công thức xác suất toàn phần và Bayes). | 2 bài (Bài 1 Xác suất có điều kiện; Bài 2 Công thức xác suất toàn phần và Bayes). | 2 bài (Bài 1 Xác suất có điều kiện; Bài 2 Xác suất toàn phần. Công thức Bayes). |
| Công cụ trực quan ưu tiên | Nhấn mạnh **sơ đồ hình cây** và ngữ cảnh xét nghiệm y tế, lọc thư rác. | Trình bày song song **bảng dữ liệu $2 \times 2$** và sơ đồ hình cây. | Chú trọng ví dụ sản xuất (tỷ lệ phế phẩm 2 đến 3 nhà máy) và rút bi không hoàn lại. |
| Cách diễn đạt công thức Bayes | Dạng 2 nhánh $B, \bar{B}$ làm chuẩn kèm mở rộng nhiều nhánh. | Đưa thêm sơ đồ truy ngược từ nút lá về nút gốc trên sơ đồ cây. | Khai thác sâu bước kiểm tra tính độc lập qua $P(A \mid B) = P(A)$. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

80% khó khăn ở Chương 6 nằm ở việc đọc câu văn tiếng Việt sao cho không đảo ngược giữa $P(A \mid B)$ và $P(B \mid A)$. Trong từng dạng dưới đây, em hãy tập thói quen gạch chân hai phần: **"Điều kiện đã biết nằm sau dấu `|`"** và **"Mục tiêu cần hỏi nằm trước dấu `|`"** trước khi viết bất kỳ con số nào.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Xác suất có điều kiện và bảng thống kê $2 \times 2$" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi đọc một đề bài có cụm từ **"biết rằng $B$ đã xảy ra"**, **"trong số các bạn thuộc nhóm $B$"**, hay **"giả sử đã chọn được $B$"**, biến cố $B$ chính là **không gian mẫu mới** (nằm ở mẫu số và đứng phía sau vạch điều kiện `|`). Nếu đề cho bảng thống kê $2 \times 2$, em chỉ cần lấy tay che toàn bộ các hàng hoặc các cột không thuộc $B$, rồi chia số ô giao nhau cho tổng của đúng hàng hoặc cột $B$ vừa khoanh lại.

Ngoài ra, hai biến cố $A$ và $B$ gọi là **độc lập** khi việc biết $B$ xảy ra chẳng làm thay đổi chút nào cơ hội xảy ra của $A$, nghĩa là $P(A \mid B) = P(A)$ (tương đương $P(A \cap B) = P(A)P(B)$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tung một con xúc xắc cân đối đồng chất một lần. Gọi $A$ là biến cố "số chấm xuất hiện lớn hơn $3$" và $B$ là biến cố "số chấm xuất hiện là số chẵn". Tính $P(A \mid B)$ và cho biết hai biến cố $A, B$ có độc lập không.

:::step-walkthrough
::step{number="1" title="Thu hẹp không gian mẫu theo điều kiện $B$"}
Vì đã biết $B$ xảy ra, kết quả tung chỉ có thể nằm trong tập $B = \{2; 4; 6\}$ gồm $n(B) = 3$ khả năng.
::
::step{number="2" title="Đếm phần tử vừa thỏa $A$ vừa thỏa $B$ và kiểm tra độc lập"}
Biến cố $A = \{4; 5; 6\}$ có xác suất gốc $P(A) = \frac{3}{6} = \frac{1}{2}$.
Trong tập $B = \{2; 4; 6\}$, các số lớn hơn $3$ là $A \cap B = \{4; 6\}$, có $2$ kết quả.
Do đó $P(A \mid B) = \frac{2}{3}$. Vì $P(A \mid B) = \frac{2}{3} \neq P(A) = \frac{1}{2}$, hai biến cố $A$ và $B$ không độc lập.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Khảo sát $200$ học sinh về thói quen đọc sách và kết quả học tập thu được bảng sau:

| Nhóm học sinh | Đạt học sinh giỏi | Chưa đạt học sinh giỏi | Tổng |
| --- | --- | --- | --- |
| Có thói quen đọc sách | $72$ | $48$ | $120$ |
| Không có thói quen đọc sách | $28$ | $52$ | $80$ |

Chọn ngẫu nhiên $1$ học sinh trong $200$ bạn trên. Tính:
a) Xác suất bạn đó đạt học sinh giỏi, biết rằng bạn đó có thói quen đọc sách.
b) Xác suất bạn đó có thói quen đọc sách, biết rằng bạn đó đạt học sinh giỏi.

:::step-walkthrough
::step{number="1" title="Khoanh đúng hàng 'Có thói quen đọc sách' cho câu a)"}
Điều kiện là "có thói quen đọc sách", nên mẫu số thu hẹp còn hàng 1 gồm $120$ bạn:
$$P(\text{Giỏi} \mid \text{Đọc sách}) = \frac{72}{120} = 0{,}6.$$
::
::step{number="2" title="Khoanh đúng cột 'Đạt học sinh giỏi' cho câu b)"}
Điều kiện là "đạt học sinh giỏi", nên mẫu số thu hẹp còn cột 1 gồm $72 + 28 = 100$ bạn:
$$P(\text{Đọc sách} \mid \text{Giỏi}) = \frac{72}{100} = 0{,}72.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một hộp đựng $6$ viên bi đỏ và $4$ viên bi xanh. Rút ngẫu nhiên liên tiếp không hoàn lại $2$ viên bi từ hộp. Gọi $A$ là biến cố "viên thứ nhất màu đỏ" và $B$ là biến cố "viên thứ hai màu đỏ". Tính $P(B \mid A)$, $P(B)$ và $P(A \mid B)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đếm trên hai bước rút liên tiếp"}
- Nếu biết lần 1 đã rút ra $1$ viên bi đỏ ($A$ xảy ra), trong hộp chỉ còn $9$ viên bi, trong đó có $5$ viên đỏ. Vậy $P(B \mid A) = \frac{5}{9}$.
- Tính xác suất viên thứ hai màu đỏ $P(B)$ bằng cách chia $2$ trường hợp của lần 1:
  $$P(B) = P(A)P(B \mid A) + P(\bar{A})P(B \mid \bar{A}) = \frac{6}{10}\cdot\frac{5}{9} + \frac{4}{10}\cdot\frac{6}{9} = \frac{30 + 24}{90} = \frac{54}{90} = 0{,}6.$$
- Tính ngược $P(A \mid B)$ theo định nghĩa:
  $$P(A \mid B) = \frac{P(A \cap B)}{P(B)} = \frac{30/90}{54/90} = \frac{5}{9}.$$
::
::method-tab{title="Góc nhìn 2: Tính đối xứng vị trí trong phép rút không hoàn lại"}
Hãy tưởng tượng em rút sẵn $2$ viên rồi úp xuống bàn ở vị trí 1 và vị trí 2. Khi chưa lật viên nào lên, hai vị trí hoàn toàn bình đẳng như nhau nên xác suất viên ở vị trí 2 màu đỏ cũng đúng bằng xác suất viên ở vị trí 1 màu đỏ: $P(B) = \frac{6}{10} = 0{,}6$.
Tương tự, nếu em lật vị trí 2 lên thấy màu đỏ, trong $9$ viên còn lại vẫn có đúng $5$ viên đỏ cho vị trí 1, nên $P(A \mid B) = \frac{5}{9}$ không khác gì $P(B \mid A)$!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Công thức xác suất toàn phần" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi muốn tính xác suất của một kết cục $A$, nhưng $A$ có thể đến từ nhiều "cánh cửa" nguyên nhân khác nhau $B_1, B_2, \dots, B_k$ (tạo thành một hệ đầy đủ không chồng lấn lên nhau và phủ kín toàn bộ khả năng), công thức xác suất toàn phần bảo em chỉ cần tính xác suất đi qua từng cánh cửa rồi cộng tất cả lại:
$$P(A) = P(B_1)P(A \mid B_1) + P(B_2)P(A \mid B_2) + \dots + P(B_k)P(A \mid B_k).$$
Trên **sơ đồ hình cây**, mỗi kịch bản từ gốc ra tới lá là một phép nhân dọc theo nhánh; để tính $P(A)$, em chỉ việc khoanh tất cả các nút lá mang kết quả $A$ rồi cộng các tích nhánh đó lại.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một nhà máy có hai phân xưởng I và II. Phân xưởng I sản xuất $60\%$ tổng sản lượng với tỷ lệ phế phẩm là $2\%$; phân xưởng II sản xuất $40\%$ tổng sản lượng với tỷ lệ phế phẩm là $3\%$. Chọn ngẫu nhiên $1$ sản phẩm của nhà máy, tính xác suất chọn được phế phẩm.

:::step-walkthrough
::step{number="1" title="Chia hai nhánh phân xưởng và ghi xác suất từng nhánh"}
- Nhánh I: $P(I) = 0{,}6$, tỷ lệ phế phẩm $P(A \mid I) = 0{,}02$.
- Nhánh II: $P(II) = 0{,}4$, tỷ lệ phế phẩm $P(A \mid II) = 0{,}03$.
::
::step{number="2" title="Cộng hai nhánh phế phẩm"}
$$P(A) = 0{,}6 \times 0{,}02 + 0{,}4 \times 0{,}03 = 0{,}012 + 0{,}012 = 0{,}024.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Có ba hộp bi giống hệt nhau: Hộp I có $4$ bi đỏ, $6$ bi xanh; Hộp II có $5$ bi đỏ, $5$ bi xanh; Hộp III có $7$ bi đỏ, $3$ bi xanh. Chọn ngẫu nhiên $1$ hộp rồi rút từ hộp đó $1$ viên bi. Tính xác suất rút được viên bi đỏ.

:::step-walkthrough
::step{number="1" title="Xác định hệ đầy đủ 3 hộp"}
Gọi $H_1, H_2, H_3$ là biến cố chọn được Hộp I, II, III. Vì ba hộp giống nhau nên $P(H_1) = P(H_2) = P(H_3) = \frac{1}{3}$.
::
::step{number="2" title="Áp dụng công thức xác suất toàn phần cho 3 nhánh"}
$$P(Đ) = \frac{1}{3}\cdot\frac{4}{10} + \frac{1}{3}\cdot\frac{5}{10} + \frac{1}{3}\cdot\frac{7}{10} = \frac{1}{3}\cdot\frac{16}{10} = \frac{8}{15}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Hộp I có $4$ viên bi đỏ và $6$ viên bi xanh. Hộp II có $3$ viên bi đỏ và $5$ viên bi xanh. Lấy ngẫu nhiên đồng thời $2$ viên bi từ hộp I bỏ sang hộp II, sau đó từ hộp II lấy ngẫu nhiên $1$ viên bi. Tính xác suất viên bi lấy ra từ hộp II là viên bi đỏ.

:::method-compare
::method-tab{title="Góc nhìn 1: Liệt kê đủ 3 kịch bản chuyển bi từ hộp I sang hộp II"}
Số cách chọn $2$ bi từ $10$ bi của hộp I là $C_{10}^2 = 45$. Số bi đỏ chuyển sang hộp II tạo ra đúng $3$ nhánh:
- $B_0$ ($0$ đỏ, $2$ xanh): $P(B_0) = \frac{C_6^2}{45} = \frac{15}{45}$. Khi đó hộp II có $3$ đỏ, $7$ xanh $\Rightarrow P(Đ \mid B_0) = \frac{3}{10}$.
- $B_1$ ($1$ đỏ, $1$ xanh): $P(B_1) = \frac{C_4^1 C_6^1}{45} = \frac{24}{45}$. Khi đó hộp II có $4$ đỏ, $6$ xanh $\Rightarrow P(Đ \mid B_1) = \frac{4}{10}$.
- $B_2$ ($2$ đỏ, $0$ xanh): $P(B_2) = \frac{C_4^2}{45} = \frac{6}{45}$. Khi đó hộp II có $5$ đỏ, $5$ xanh $\Rightarrow P(Đ \mid B_2) = \frac{5}{10}$.

Áp dụng công thức xác suất toàn phần:
$$P(Đ) = \frac{15}{45}\cdot\frac{3}{10} + \frac{24}{45}\cdot\frac{4}{10} + \frac{6}{45}\cdot\frac{5}{10} = \frac{45 + 96 + 30}{450} = \frac{171}{450} = \frac{19}{50} = 0{,}38.$$
::
::method-tab{title="Góc nhìn 2: Kiểm chứng bằng giá trị kỳ vọng chuyển sang"}
Trong hộp I, tỷ lệ bi đỏ là $\frac{4}{10} = 0{,}4$. Khi bốc ngẫu nhiên $2$ viên từ hộp I sang hộp II, số bi đỏ trung bình được chuyển sang là $2 \times 0{,}4 = 0{,}8$ viên.
Sau khi nhận thêm $2$ viên, hộp II có tổng cộng $8 + 2 = 10$ viên, với số bi đỏ trung bình là $3 + 0{,}8 = 3{,}8$ viên.
Do tính tuyến tính của kỳ vọng và xác suất, xác suất rút được bi đỏ ở hộp II đúng bằng $\frac{3{,}8}{10} = 0{,}38$!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Công thức Bayes suy ngược nguyên nhân" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công thức Bayes không hề là thứ gì xa lạ mới mẻ: nó chính là ghép công thức xác suất có điều kiện với công thức xác suất toàn phần vừa học ở trên:
$$P(B_i \mid A) = \frac{P(B_i)P(A \mid B_i)}{P(A)}.$$
Trên sơ đồ hình cây, nếu xác suất toàn phần là **cộng tất cả các nhánh đi tới kết quả $A$**, thì công thức Bayes đơn giản là lấy **tỉ trọng của riêng nhánh $B_i$ chia cho tổng tất cả các nhánh đi tới $A$**!

Với bài toán y học hoặc lọc thư rác có 2 nhóm ($B$ và $\bar{B}$), em còn có thêm một công cụ cực kỳ an toàn là **Bảng tần số tự nhiên $2 \times 2$ trên $N = 100\,000$ đối tượng**: biến toàn bộ tỷ lệ phần trăm thành số người cụ thể để đọc thẳng đáp án mà không bao giờ nhầm chiều điều kiện.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ở dây chuyền sản xuất trong Ví dụ 1 của Dạng 2 (Phân xưởng I chiếm $60\%$ sản lượng với $2\%$ phế phẩm; Phân xưởng II chiếm $40\%$ sản lượng với $3\%$ phế phẩm). Chọn ngẫu nhiên $1$ sản phẩm và thấy đó là phế phẩm. Tính xác suất phế phẩm đó do Phân xưởng I sản xuất.

:::step-walkthrough
::step{number="1" title="Xác định nhánh tử số và tổng toàn phần mẫu số"}
Ở Dạng 2, ta đã tính được nhánh phế phẩm của Phân xưởng I là $0{,}6 \times 0{,}02 = 0{,}012$, và tổng xác suất phế phẩm toàn nhà máy là $P(A) = 0{,}024$.
::
::step{number="2" title="Chia tỷ trọng nhánh I cho tổng"}
$$P(I \mid A) = \frac{0{,}012}{0{,}024} = 0{,}5.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tỷ lệ mắc một căn bệnh hiếm trong cộng đồng là $0{,}1\%$. Một bộ test nhanh có độ nhạy $99\%$ (người mắc bệnh cho kết quả dương tính với xác suất $99\%$) và độ đặc hiệu $99\%$ (người không mắc bệnh cho kết quả âm tính với xác suất $99\%$). Một người đi khám tổng quát ngẫu nhiên nhận kết quả dương tính. Tính xác suất người đó thực sự mắc bệnh (làm tròn đến hàng phần trăm theo đơn vị phần trăm).

:::step-walkthrough
::step{number="1" title="Đổi tỷ lệ sang bảng tần số tự nhiên trên $100\,000$ người"}
- Nhóm mắc bệnh ($0{,}1\% \times 100\,000 = 100$ người): có $99$ người dương tính thật, $1$ người âm tính giả.
- Nhóm khỏe mạnh ($99\,900$ người): có $1\%$ dương tính giả, tức $999$ người khỏe vẫn ra phiếu dương tính!
::
::step{number="2" title="Đọc thẳng tỷ lệ mắc bệnh trong nhóm dương tính"}
Tổng số người nhận phiếu dương tính là $99 + 999 = 1098$ người, nhưng chỉ có $99$ người thực sự mắc bệnh:
$$P(\text{Bệnh} \mid +) = \frac{99}{1098} = \frac{11}{122} \approx 9{,}02\%.$$
::
:::

::spoiler{title="Vì sao trực giác ban đầu lại bị lừa con số 99%?"}
Vì căn bệnh rất hiếm ($0{,}1\%$), nhóm người khỏe áp đảo nhóm người bệnh tới $999$ lần! Nên chỉ cần $1\%$ nhóm người khỏe bị dương tính giả thôi cũng đủ tạo ra $999$ ca dương tính giả, nhiều gấp $10$ lần số ca dương tính thật ($99$ ca).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một bộ lọc thư rác đánh dấu đúng $90\%$ thư rác và đánh dấu nhầm $5\%$ thư bình thường (không phải thư rác) vào mục Spam. Biết rằng trong số các thư nằm trong mục Spam, xác suất thư đó thực sự là thư rác bằng $\frac{18}{23}$. Hỏi tỷ lệ thư rác ban đầu trong hộp thư đến là bao nhiêu phần trăm?

:::method-compare
::method-tab{title="Góc nhìn 1: Lập phương trình Bayes theo ẩn $p = P(\text{Spam})$"}
Gọi $p$ ($0 < p < 1$) là tỷ lệ thư rác ban đầu, nên tỷ lệ thư bình thường là $1 - p$.
Theo công thức Bayes:
$$P(\text{Spam} \mid \text{Bị lọc}) = \frac{0{,}9p}{0{,}9p + 0{,}05(1 - p)} = \frac{18}{23}.$$
Nhân chéo để giải phương trình bậc nhất theo $p$:
$$23 \cdot 0{,}9p = 18(0{,}85p + 0{,}05) \Leftrightarrow 20{,}7p = 15{,}3p + 0{,}9 \Leftrightarrow 5{,}4p = 0{,}9 \Leftrightarrow p = \frac{1}{6} \approx 16{,}67\%.$$
::
::method-tab{title="Góc nhìn 2: Dùng tỷ số Odds ngược (cập nhật nhanh)"}
Hệ số khả dĩ dương tính của bộ lọc là $LR_+ = \frac{0{,}90}{0{,}05} = 18$.
Từ xác suất sau khi lọc là $\frac{18}{23}$, tỷ số Odds sau (tỷ số giữa thư rác và thư thường trong mục Spam) là $\frac{18}{23 - 18} = \frac{18}{5}$.
Vì $\text{Odds}_{\text{sau}} = \text{Odds}_{\text{trước}} \times LR_+$, ta chia ngược lại:
$$\text{Odds}_{\text{trước}} = \frac{18/5}{18} = \frac{1}{5}.$$
Suy ra tỷ lệ thư rác ban đầu là $\frac{1}{1 + 5} = \frac{1}{6} \approx 16{,}67\%$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Bayes đa tầng, xét nghiệm lặp và chuỗi trạng thái" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong đề thi phân hóa, các bài toán thường cho **2 lần thử lặp lại** (test y tế 2 lần liên tiếp, tung đồng xu 2 lần, hoặc dự báo thời tiết qua 3 ngày). Một bẫy tư duy rất tinh vi ở đây là: kết quả của 2 lần xét nghiệm $D_1, D_2$ trên cùng một bệnh nhân **không độc lập với nhau** khi chưa biết người đó có bệnh hay không (vì nếu lần 1 dương tính, khả năng người đó mang bệnh tăng vọt nên xác suất lần 2 dương tính cũng tăng theo!). Chúng chỉ **độc lập có điều kiện** khi ta đã tách riêng hai nhánh "Người bệnh" và "Người khỏe". Vì vậy bắt buộc phải tính tích $0{,}95^2$ trên nhánh bệnh và $0{,}10^2$ trên nhánh khỏe rồi mới gộp lại.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một hộp đựng $2$ đồng xu: đồng xu I cân đối (xác suất sấp $0{,}5$), đồng xu II bị lệch có xác suất ra mặt sấp là $0{,}8$. Chọn ngẫu nhiên $1$ đồng xu trong hộp rồi tung $2$ lần độc lập, thấy cả $2$ lần đều ra mặt sấp. Tính xác suất đồng xu được chọn là đồng xu II (làm tròn đến hàng phần trăm).

:::step-walkthrough
::step{number="1" title="Tính xác suất ra 2 mặt sấp trên từng đồng xu"}
$P(C_1) = P(C_2) = 0{,}5$.
- Trên nhánh đồng xu I: $P(SS \mid C_1) = 0{,}5 \times 0{,}5 = 0{,}25$.
- Trên nhánh đồng xu II: $P(SS \mid C_2) = 0{,}8 \times 0{,}8 = 0{,}64$.
::
::step{number="2" title="Áp dụng công thức Bayes"}
$$P(C_2 \mid SS) = \frac{0{,}5 \times 0{,}64}{0{,}5 \times 0{,}25 + 0{,}5 \times 0{,}64} = \frac{0{,}64}{0{,}25 + 0{,}64} = \frac{64}{89} \approx 0{,}72.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Ở một vùng biển, nếu hôm nay trời nắng thì xác suất ngày mai trời nắng là $0{,}8$; nếu hôm nay trời mưa thì xác suất ngày mai trời mưa là $0{,}6$. Biết thứ Hai trời nắng. Tính xác suất thứ Tư trời mưa, và nếu thứ Tư trời mưa thì xác suất thứ Ba trời mưa là bao nhiêu (làm tròn đến hàng phần trăm)?

:::step-walkthrough
::step{number="1" title="Vẽ cây hai ngày từ thứ Hai sang thứ Ba rồi thứ Tư"}
Biết thứ Hai nắng ($N_1$). Sang thứ Ba: $P(N_2) = 0{,}8$ và $P(M_2) = 0{,}2$.
Từ thứ Ba sang thứ Tư, có hai nhánh dẫn tới thứ Tư mưa ($M_3$):
- Thứ Ba nắng rồi thứ Tư mưa: $0{,}8 \times (1 - 0{,}8) = 0{,}8 \times 0{,}2 = 0{,}16$.
- Thứ Ba mưa rồi thứ Tư mưa: $0{,}2 \times 0{,}6 = 0{,}12$.

Vậy $P(M_3) = 0{,}16 + 0{,}12 = 0{,}28$.
::
::step{number="2" title="Dùng Bayes suy ngược từ thứ Tư sang thứ Ba"}
$$P(M_2 \mid M_3) = \frac{0{,}12}{0{,}28} = \frac{3}{7} \approx 0{,}43.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tỷ lệ mắc một loại bệnh hiếm $X$ trong cộng đồng là $2\%$. Bộ kit xét nghiệm nhanh có độ nhạy $95\%$ (người mắc bệnh test ra dương tính với xác suất $0{,}95$) và độ đặc hiệu $90\%$ (người không mắc bệnh test ra âm tính với xác suất $0{,}90$). Giả sử khi đã biết tình trạng bệnh của một người, kết quả các lần xét nghiệm độc lập với nhau. Một người đi khám ngẫu nhiên xét nghiệm $2$ lần liên tiếp và **cả hai lần đều cho kết quả dương tính**. Tính xác suất người đó thực sự mắc bệnh $X$ (làm tròn đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Sơ đồ hình cây 2 tầng và công thức Bayes"}
Gọi $B$ là biến cố "mắc bệnh $X$" ($P(B) = 0{,}02$, $P(\bar{B}) = 0{,}98$) và $E = D_1 \cap D_2$ là biến cố "cả 2 lần đều dương tính".
Vì 2 lần test độc lập có điều kiện trên từng nhóm:
- Nhóm mắc bệnh ($B$): $P(E \mid B) = 0{,}95 \times 0{,}95 = 0{,}9025$.
- Nhóm không bệnh ($\bar{B}$): xác suất dương tính giả mỗi lần là $1 - 0{,}90 = 0{,}10$, nên $P(E \mid \bar{B}) = 0{,}10 \times 0{,}10 = 0{,}01$.

Xác suất toàn phần của $E$:
$$P(E) = 0{,}02 \times 0{,}9025 + 0{,}98 \times 0{,}01 = 0{,}01805 + 0{,}0098 = 0{,}02785.$$
Công thức Bayes:
$$P(B \mid E) = \frac{0{,}01805}{0{,}02785} = \frac{361}{557} \approx 0{,}6481 \approx 0{,}65.$$
::
::method-tab{title="Góc nhìn 2: Bảng tần số tự nhiên trên $100\,000$ người"}
Xét quần thể $100\,000$ người:
- Có $2000$ người mắc bệnh ($2\%$): số người dương tính cả 2 lần là $2000 \times 0{,}95^2 = 1805$ người.
- Có $98\,000$ người khỏe mạnh ($98\%$): số người dương tính giả cả 2 lần là $98\,000 \times 0{,}10^2 = 980$ người.

Tổng cộng có $1805 + 980 = 2785$ người có cả 2 phiếu dương tính, trong đó có $1805$ người thực sự mắc bệnh. Xác suất cần tìm là:
$$P(B \mid E) = \frac{1805}{2785} = \frac{361}{557} \approx 0{,}65.$$
(Sau 1 lần test dương tính xác suất bệnh mới ở mức $16{,}2\%$, nhưng qua 2 lần dương tính liên tiếp đã nhảy lên $65\%$.)
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Bài toán Chương 6 gần như không khó về tính toán, mà hay gài bẫy ở cách đọc đề và làm tròn số. Em hãy kiểm tra bốn điểm sau mỗi lần làm bài.

::trap-alert{title="Vướng 1: Đảo ngược chiều $P(A \mid B)$ và $P(B \mid A)$"}
Đề ghi "trong số người mắc bệnh có $90\%$ dương tính" tức là $P(+ \mid \text{Bệnh}) = 0{,}9$. Nhưng câu hỏi Phần II hay đảo thành "xác suất người có kết quả dương tính thực sự mắc bệnh là $0{,}9$" (tức hỏi $P(\text{Bệnh} \mid +)$). Cách tự gỡ cực đơn giản: trước khi bấm máy, luôn viết rõ bằng lời tiếng Việt **"Mẫu số đang xét là nhóm nào?"** và đối chiếu với đề bài xem chữ "trong số..." hay "biết rằng..." gắn với nhóm nào.
::

::trap-alert{title="Vướng 2: Lấy $1 - P(A \mid B)$ để tính nhầm sang $P(A \mid \bar{B})$"}
Quy tắc phần bù chỉ áp dụng khi **cùng một điều kiện đứng sau vạch đứng**: $P(\bar{A} \mid B) = 1 - P(A \mid B)$. Em không được viết $P(+ \mid \text{Khỏe}) = 1 - P(+ \mid \text{Bệnh})$! Dương tính giả của người khỏe bằng $1 - \text{Độ đặc hiệu}$, hai chỉ số độ nhạy và độ đặc hiệu hoàn toàn độc lập với nhau.
::

::trap-alert{title="Vướng 3: Làm tròn $P(A)$ quá sớm ở bước xác suất toàn phần"}
Nếu xác suất toàn phần $P(E) = 0{,}02785$ mà em vội làm tròn thành $0{,}03$ rồi mới đem chia trong công thức Bayes, đáp án sẽ lệch tới $0{,}05$ đơn vị ($0{,}60$ thay vì $0{,}65$). Hãy giữ nguyên phân số hoặc lưu kết quả vào biến nhớ `A, B` trên Casio rồi mới bấm `A / (A + B)` và làm tròn đúng một lần ở bước cuối cùng.
::

::trap-alert{title="Vướng 4: Nhầm giữa số thập phân $[0; 1]$ và đơn vị phần trăm $[0; 100]$ ở Phần III"}
Nếu kết quả là $0{,}65$, nhưng đề Phần III hỏi "xác suất bằng bao nhiêu phần trăm (làm tròn đến hàng đơn vị)?" thì phải điền `65`, còn hỏi "tính xác suất (làm tròn đến hàng phần trăm)" thì điền `0,65`. Đọc kỹ 5 chữ cuối của câu hỏi trước khi tô phiếu.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 6:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer.tsx` (bảng GFM cho bảng tần số tự nhiên $2 \times 2$, callout `warning` và `caution`); `StemMarkdownRenderer.tsx` (`\mid`, `\cap`, `\cup`, `\overline{B}`, `\frac`).
- **Đề xuất trình bày học liệu:** Khởi đầu bằng thử thách trực giác 10 giây về Nghịch lý tỷ lệ nền; song hành hai biểu diễn (Sơ đồ hình cây chuẩn KNTT và Bảng tần số tự nhiên $2 \times 2$ chuẩn CTST); từ điển dịch tiếng Việt sang ký hiệu xác suất; kiểm tra bất biến tổng nhánh xuất phát từ một nút luôn bằng $1$.
- **Khối mới đề xuất (`probability-tree` thay thế nhu cầu cây ngang từ `cs-graph`, `natural-frequency-grid`, `BayesBaseRateLab`, `::word-to-symbol-drill`):**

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

### Ma trận bài tập và liên kết đề thi

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C6-D1` (Xác suất có điều kiện, bảng $2 \times 2$, độc lập) | 10 bài (4 NB, 4 TH, 2 VD) | NB đến VD | Phần I, Phần II |
| `M12-C6-D2` (Xác suất toàn phần 2 nhánh, 3 nhánh, chuyển bi) | 12 bài (3 TH, 6 VD, 3 VDC) | TH đến VDC | Phần I, Phần II, Phần III |
| `M12-C6-D3` (Bayes y học, kiểm định, lọc spam, tìm tham số) | 14 bài (4 TH, 6 VD, 4 VDC) | TH đến VDC | Phần II, Phần III |
| `M12-C6-D4` (Bayes lặp 2 vòng, tổ hợp nhiều sản phẩm, chuỗi trạng thái) | 10 bài (4 VD, 6 VDC) | VD đến VDC | Phần III, ĐGNL |

- **THPT từ 2025, HSA, V-ACT và TSA:** Phần II Đúng/Sai rất hay bố trí 1 câu 4 ý liên hoàn đi từ xác suất có điều kiện cơ bản -> giao -> toàn phần -> Bayes; Phần III thường hỏi chuyển bi hoặc xét nghiệm y học làm tròn hàng phần trăm.

### Điểm mù kỹ thuật cần lưu ý

1. **Rào cản đọc hiểu tiếng Việt:** Cần bước tô màu câu hỏi trong mọi ví dụ mẫu (tách cụm điều kiện sau dấu `|` và cụm mục tiêu trước dấu `|`).
2. **Tiêu chí chọn công cụ trực quan:** Bài 2 tầng y học ưu tiên bảng $2 \times 2$ tần số tự nhiên; bài chuyển bi 3 nhánh hoặc chuỗi nhiều ngày ưu tiên sơ đồ hình cây.
3. **Diễn đạt chuẩn thuật ngữ tỷ lệ dương tính giả:** Luôn ghi rõ "trong số những người không mắc bệnh, có $x\%$ dương tính" để tránh mơ hồ mẫu số.
4. **Hiển thị `probability-tree` trên mobile 375px:** Tự động chuyển thành bố cục cây dọc thu gọn hoặc cuộn ngang có nút phóng to khi chiều rộng nhỏ hơn 640px.
5. **Liên kết liên môn:** Nối sang Tin học 12 (bộ phân loại Naive Bayes trong AI) và Sinh học 12 (xác suất di truyền phả hệ).
