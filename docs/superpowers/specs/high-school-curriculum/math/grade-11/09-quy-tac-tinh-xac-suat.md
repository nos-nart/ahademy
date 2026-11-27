---
topicId: "math-11-ch09-probability-rules"
subject: "math"
grade: 11
chapterNumber: 9
title: "Các quy tắc tính xác suất"
gdpt2018Textbooks:
  kntt: "Tập 2, Chương VIII (Bài 28: Biến cố hợp, biến cố giao, biến cố độc lập; Bài 29: Công thức cộng xác suất; Bài 30: Công thức nhân xác suất cho hai biến cố độc lập)"
  ctst: "Tập 2, Chương IX (Bài 1: Biến cố giao và quy tắc nhân xác suất; Bài 2: Biến cố hợp và quy tắc cộng xác suất)"
  cd: "Tập 2, Chương V (Bài 2: Biến cố hợp và biến cố giao. Biến cố độc lập. Các quy tắc tính xác suất)"
examWeight:
  thpt: "4% đến 6% trực tiếp (1 câu Phần I và thường là nền tảng cho 1 câu Phần II Đúng/Sai hoặc Phần III về xác suất kết hợp với xác suất có điều kiện và Bayes lớp 12)"
  hsa: "6% đến 8%"
  vact: "6% đến 8%"
  tsa: "6% đến 10%"
estimatedStudyHours: 12
prerequisites:
  - "math-10-ch06-combinatorics-classical-probability"
  - "math-10-ch01-logic-and-sets"
unlocks:
  - "math-12-ch06-conditional-probability-bayes"
  - "biology-12-mendelian-genetics-probability"
---

# Chương 9. Các quy tắc tính xác suất

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Ở lớp 10, muốn tính xác suất của một biến cố, em gần như luôn phải đếm thủ công từng phần tử của $n(A)$ và $n(\Omega)$. Cách làm đó nhanh chóng bế tắc khi gặp các tình huống thực tế như ba cầu thủ sút luân lưu với tỉ lệ trúng khác nhau, hay một mạch điện có nhiều linh kiện độc lập, bởi lúc này ta không hề có không gian mẫu gồm các kết quả đồng khả năng để đếm. Chương 9 sẽ tháo gỡ nút thắt đó theo một cách nhẹ đầu hơn nhiều: thay vì đếm từng phần tử, em chỉ cần dịch câu văn tiếng Việt sang ba phép toán quen thuộc **"hoặc" ($\cup$), "và" ($\cap$), "không" ($\bar{A}$)** rồi áp dụng hai quy tắc cộng và nhân.

Hãy hình dung ngay hai tình huống quen thuộc ở trường:

- **Quy tắc cộng giống như đếm sĩ số hai câu lạc bộ.** Trường có CLB Bóng đá ($A$) và CLB Bóng rổ ($B$). Muốn tìm số bạn tham gia **ít nhất một** CLB ($A \cup B$), nếu em cộng thẳng $n(A) + n(B)$, những bạn tham gia cả hai CLB ($AB$) đã bị đếm hai lần, nên phải trừ bớt một lần phần giao: $P(A \cup B) = P(A) + P(B) - P(AB)$. Chỉ khi nhà trường quy định mỗi bạn chỉ được vào tối đa một CLB (**xung khắc**, $A \cap B = \emptyset$), lúc đó mới cộng thẳng không cần trừ.
- **Quy tắc nhân độc lập giống như hai người ném rổ ở hai sân cạnh nhau.** Việc bạn A ném trúng hay trượt hoàn toàn không làm thay đổi tỉ lệ ném trúng của bạn B. Khi đó, xác suất để cả hai cùng ném trúng chính bằng tích hai xác suất riêng lẻ: $P(AB) = P(A)\cdot P(B)$.

Trong kỹ thuật dự phòng ngoài đời thực, nguyên lý này tạo nên sức mạnh an toàn đáng kinh ngạc: một hệ thống máy chủ cảnh báo cháy gắn $3$ cảm biến khói độc lập nhau với xác suất phát hiện đám cháy lần lượt là $0{,}6$; $0{,}7$; $0{,}8$. Chỉ cần **ít nhất một** cảm biến kêu là còi báo động reo. Nhờ tính qua biến cố đối ("cả ba cảm biến cùng im lặng"), độ tin cậy của cả hệ thống nhảy vọt lên $1 - 0{,}4\cdot 0{,}3\cdot 0{,}2 = 0{,}976$ ($97{,}6\%$), cao hơn hẳn bất kỳ cảm biến đơn lẻ nào.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Trong chương trình GDPT 2018, mảng Xác suất được phân tầng rõ qua 3 lớp: Lớp 10 học xác suất cổ điển; Lớp 11 (Chương 9) học biến cố hợp, giao, độc lập, **công thức cộng tổng quát $P(A \cup B) = P(A) + P(B) - P(AB)$** (điểm mới nổi bật so với chương trình 2006) và công thức nhân độc lập; Lớp 12 học tiếp xác suất có điều kiện và công thức Bayes.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 2, Chương VIII (3 bài: Bài 28, 29, 30, tách riêng Công thức cộng và Công thức nhân). | Tập 2, Chương IX (chương cuối lớp 11, gồm 2 bài: dạy Nhân trước ở Bài 1, Cộng sau ở Bài 2). | Tập 2, Chương V (gộp chung với Thống kê ghép nhóm; toàn bộ quy tắc xác suất nằm trong Bài 2). |
| Trình tự học | Dạy Công thức cộng tổng quát trước (Bài 29), sau đó mới dạy Công thức nhân độc lập (Bài 30). | Dạy Biến cố giao và Quy tắc nhân trước (Bài 1), sau đó mới dạy Biến cố hợp và Quy tắc cộng (Bài 2). | Dạy liền mạch hợp, giao, độc lập rồi phát biểu đồng thời hai quy tắc cộng và nhân. |
| Công cụ trực quan | Nhấn mạnh sơ đồ Venn và bảng tần số hai chiều. | Nhấn mạnh sơ đồ hình cây (tree diagram) từ Bài 1. | Kết hợp bảng khảo sát thực tế hai tiêu chí để suy ra công thức cộng tổng quát. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng dưới đây, em hãy đọc kỹ gốc vấn đề để phân biệt rạch ròi các khái niệm hay gây nhầm lẫn, rồi thử tự lập biểu thức trước khi mở phần hướng dẫn.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Ngôn ngữ biến cố, xung khắc và độc lập" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trước khi tính một con số nào, em cần phân biệt rõ hai khái niệm hay bị đánh đồng nhất của chương này:
- **Xung khắc ($A \cap B = \emptyset$):** Nói về mối quan hệ **loại trừ nhau về mặt kết quả** trong cùng một phép thử. Hễ $A$ xảy ra thì $B$ tuyệt đối không thể xảy ra (ví dụ tung một con xúc xắc ra mặt chẵn và ra mặt $5$).
- **Độc lập ($P(AB) = P(A)\cdot P(B)$):** Nói về chuyện **không ảnh hưởng lẫn nhau về mặt xác suất**. Việc $A$ đã xảy ra hay chưa không làm thay đổi cơ hội xảy ra của $B$.

Từ hai định nghĩa này lộ ra một sự thật cực kỳ quan trọng: nếu hai biến cố $A$ và $B$ đều có khả năng xảy ra ($P(A) > 0, P(B) > 0$) mà lại **xung khắc** nhau, thì $P(AB) = 0 \neq P(A)P(B)$, tức là chúng **KHÔNG BAO GIỜ độc lập**! Thực tế chúng ràng buộc nhau rất chặt: biết $A$ xảy ra là biết ngay $B$ chắc chắn tịt ($0\%$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hai xạ thủ cùng bắn vào bia. Gọi $A$ là biến cố "Xạ thủ thứ nhất bắn trúng", $B$ là biến cố "Xạ thủ thứ hai bắn trúng". Hãy biểu diễn các biến cố sau theo $A, B$ và các biến cố đối $\bar{A}, \bar{B}$:
1. $E_1$: "Cả hai người đều bắn trúng".
2. $E_2$: "Có ít nhất một người bắn trúng".
3. $E_3$: "Chỉ có đúng một người bắn trúng".

:::step-walkthrough
::step{number="1" title="Dịch chữ 'và', 'ít nhất một' sang giao và hợp"}
- "Cả hai đều trúng" nghĩa là người 1 trúng **và** người 2 trúng: $E_1 = AB$ (hoặc $A \cap B$).
- "Ít nhất một người trúng" nghĩa là người 1 trúng **hoặc** người 2 trúng (hoặc cả hai): $E_2 = A \cup B$.
::
::step{number="2" title="Tách 'đúng một người trúng' thành hai trường hợp rời nhau"}
Để có đúng một người trúng, hoặc người 1 trúng còn người 2 trượt ($A\bar{B}$), hoặc người 1 trượt còn người 2 trúng ($\bar{A}B$). Vậy $E_3 = A\bar{B} \cup \bar{A}B$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Gieo một con xúc xắc cân đối đồng chất một lần. Xét ba biến cố:
- $A$: "Xuất hiện mặt có số chấm chẵn".
- $B$: "Xuất hiện mặt có số chấm chia hết cho $3$".
- $C$: "Xuất hiện mặt có số chấm là số nguyên tố".
Hỏi cặp $(A, B)$ và cặp $(A, C)$ có xung khắc không, có độc lập không?

:::step-walkthrough
::step{number="1" title="Liệt kê tập kết quả và tính xác suất từng biến cố"}
Không gian mẫu $\Omega = \{1; 2; 3; 4; 5; 6\}$ có $6$ kết quả đồng khả năng:
- $A = \{2; 4; 6\} \implies P(A) = \frac{3}{6} = \frac{1}{2}$.
- $B = \{3; 6\} \implies P(B) = \frac{2}{6} = \frac{1}{3}$.
- $C = \{2; 3; 5\} \implies P(C) = \frac{3}{6} = \frac{1}{2}$.
::
::step{number="2" title="Kiểm tra giao và đẳng thức tích P(AB) = P(A)P(B)"}
- Với $(A, B)$: $A \cap B = \{6\} \neq \emptyset$ nên $A$ và $B$ **không xung khắc**. Mặt khác $P(AB) = \frac{1}{6} = \frac{1}{2}\cdot\frac{1}{3} = P(A)P(B)$, nên $A$ và $B$ **độc lập**.
- Với $(A, C)$: $A \cap C = \{2\} \neq \emptyset$ nên $A$ và $C$ **không xung khắc**. Mặt khác $P(AC) = \frac{1}{6} \neq \frac{1}{2}\cdot\frac{1}{2} = P(A)P(C)$, nên $A$ và $C$ **không độc lập** (nếu biết số chấm là số nguyên tố $\{2; 3; 5\}$, tỉ lệ số chẵn giảm từ $\frac{1}{2}$ xuống còn $\frac{1}{3}$).
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Chọn ngẫu nhiên một số nguyên từ tập $S = \{1; 2; \dots; 20\}$. Gọi $A, B, C$ lần lượt là các biến cố số được chọn chia hết cho $2$, chia hết cho $5$, và chia hết cho $3$. Hãy xét tính độc lập của hai cặp biến cố $(A, B)$ và $(A, C)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đếm trực tiếp để kiểm chứng P(XY) = P(X)P(Y)"}
Tổng số phần tử là $n(\Omega) = 20$. Đếm từng tập:
- $A$ (bội của $2$): $10$ số $\implies P(A) = \frac{10}{20} = \frac{1}{2}$.
- $B$ (bội của $5$): $4$ số ($\{5; 10; 15; 20\}$) $\implies P(B) = \frac{4}{20} = \frac{1}{5}$.
- $C$ (bội của $3$): $6$ số ($\{3; 6; 9; 12; 15; 18\}$) $\implies P(C) = \frac{6}{20} = \frac{3}{10}$.
Kiểm tra giao:
- $A \cap B$ (chia hết cho $10$): $\{10; 20\}$ có $2$ số $\implies P(AB) = \frac{2}{20} = \frac{1}{10}$. Vì $\frac{1}{2}\cdot\frac{1}{5} = \frac{1}{10}$, nên **$A$ và $B$ độc lập**.
- $A \cap C$ (chia hết cho $6$): $\{6; 12; 18\}$ có $3$ số $\implies P(AC) = \frac{3}{20}$. Vì $P(A)P(C) = \frac{1}{2}\cdot\frac{3}{10} = \frac{3}{20}$, khoan: $\frac{3}{20} = \frac{3}{20}$! Thú vị chưa? Trong $\{1..20\}$, dù $20$ không chia hết cho $3$ hay $6$, tập $C$ có $3$ số chẵn và $3$ số lẻ nên $A$ và $C$ **vẫn độc lập**!
::
::method-tab{title="Góc nhìn 2: Thử thu hẹp tập mẫu xem tính độc lập còn giữ không"}
Thử đổi $S$ thành $\{1; 2; \dots; 10\}$ để hiểu sâu bản chất số học:
- Khi đó $P(A) = \frac{5}{10} = \frac{1}{2}$, $P(C) = \frac{3}{10}$ ($\{3; 6; 9\}$), nhưng $A \cap C = \{6\}$ chỉ có $1$ số $\implies P(AC) = \frac{1}{10} \neq \frac{3}{20}$ (không còn độc lập vì $10$ không chia hết cho $2\cdot 3 = 6$ và phần dư làm lệch chẵn/lẻ trong bội của $3$!).
Bài học rút ra: muốn biết hai biến cố có độc lập hay không trên không gian mẫu rời rạc, **tuyệt đối phải kiểm tra bằng phép nhân $P(XY) = P(X)P(Y)$**, không đoán bằng cảm tính "hai tính chất nghe có vẻ không liên quan".
::
:::

::::

::::problem-type-tab{title="Dạng 2: Công thức cộng xác suất tổng quát và bảng 2x2" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công thức cộng tổng quát $P(A \cup B) = P(A) + P(B) - P(AB)$ hoàn toàn tương đương với công thức lực lượng tập hợp: khi gộp hai nhóm $A$ và $B$, phần giao $AB$ bị cộng hai lần nên phải trừ đi một lần.
- Nếu đề cho sẵn bảng khảo sát theo hai tiêu chí (Toán và Vật lí, Nam và Nữ, Đạt và Chưa đạt), cách chống nhầm tốt nhất là vẽ ngay **bảng $2 \times 2$** có dòng Tổng và cột Tổng. Bảng này chia toàn bộ không gian mẫu thành $4$ ô rời nhau hoàn toàn ($AB$, $A\bar{B}$, $\bar{A}B$, $\bar{A}\bar{B}$), giúp em đọc thẳng mọi câu hỏi mà không bao giờ cộng lặp.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Chọn ngẫu nhiên một số nguyên dương từ $1$ đến $30$. Tính xác suất để số được chọn chia hết cho $3$ hoặc chia hết cho $5$.

:::step-walkthrough
::step{number="1" title="Đặt biến cố và tính từng xác suất thành phần"}
Gọi $A$ là biến cố số chọn chia hết cho $3$, $B$ là biến cố số chọn chia hết cho $5$.
Từ $1$ đến $30$:
- Số chia hết cho $3$ có $30 : 3 = 10$ số $\implies P(A) = \frac{10}{30}$.
- Số chia hết cho $5$ có $30 : 5 = 6$ số $\implies P(B) = \frac{6}{30}$.
- Số chia hết cho cả $3$ và $5$ (tức chia hết cho $15$) là $\{15; 30\}$ có $2$ số $\implies P(AB) = \frac{2}{30}$.
::
::step{number="2" title="Áp dụng công thức cộng xác suất tổng quát"}
$$P(A \cup B) = P(A) + P(B) - P(AB) = \frac{10}{30} + \frac{6}{30} - \frac{2}{30} = \frac{14}{30} = \frac{7}{15}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một lớp có $40$ học sinh, trong đó có $24$ bạn thích môn Toán, $20$ bạn thích môn Vật lí và $10$ bạn không thích môn nào trong hai môn đó. Chọn ngẫu nhiên $1$ học sinh của lớp. Tính xác suất để bạn đó thích **đúng một** trong hai môn Toán hoặc Vật lí.

:::step-walkthrough
::step{number="1" title="Tìm số bạn thích ít nhất một môn và số bạn thích cả hai môn"}
Gọi $T$ là biến cố thích Toán, $L$ là biến cố thích Vật lí.
Số bạn thích ít nhất một môn là $n(T \cup L) = 40 - 10 = 30$, suy ra $P(T \cup L) = \frac{30}{40}$.
Áp dụng công thức cộng để tìm phần giao:
$$P(TL) = P(T) + P(L) - P(T \cup L) = \frac{24}{40} + \frac{20}{40} - \frac{30}{40} = \frac{14}{40}.$$
(Tức có $14$ bạn thích cả hai môn Toán và Vật lí).
::
::step{number="2" title="Tính phần chỉ thích duy nhất một môn"}
- Chỉ thích Toán (không thích Lí): $24 - 14 = 10$ bạn.
- Chỉ thích Vật lí (không thích Toán): $20 - 14 = 6$ bạn.
Xác suất bạn được chọn thích đúng một môn là $\frac{10 + 6}{40} = \frac{16}{40} = 0{,}4$.
::
:::

::spoiler{title="Tự kiểm tra nhanh bằng Bảng 2x2"}
| | Thích Lí ($L$) | Không thích Lí ($\bar{L}$) | Tổng |
| --- | --- | --- | --- |
| **Thích Toán ($T$)** | $14$ | $10$ | $24$ |
| **Không thích Toán ($\bar{T}$)** | $6$ | $10$ | $16$ |
| **Tổng** | $20$ | $20$ | $40$ |

Nhìn vào hai ô đường chéo ngược nhau: $10 + 6 = 16$ bạn thích đúng $1$ môn!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho $A$ và $B$ là hai biến cố độc lập. Biết $P(A \cup B) = 0{,}76$ và $P(A) = 0{,}4$. Tính $P(B)$ và xác suất xảy ra biến cố $E = A\bar{B} \cup \bar{A}B$.

:::method-compare
::method-tab{title="Góc nhìn 1: Thay P(AB) = P(A)P(B) vào công thức cộng"}
Vì $A, B$ độc lập nên $P(AB) = P(A)P(B) = 0{,}4\,P(B)$.
Thay vào công thức cộng tổng quát:
$$P(A \cup B) = P(A) + P(B) - P(AB) \Leftrightarrow 0{,}76 = 0{,}4 + P(B) - 0{,}4\,P(B).$$
Thu gọn được $0{,}6\,P(B) = 0{,}36 \Leftrightarrow P(B) = 0{,}6$.
Khi đó $P(\bar{A}) = 0{,}6$, $P(\bar{B}) = 0{,}4$. Hai biến cố $A\bar{B}$ và $\bar{A}B$ xung khắc, đồng thời $(A, \bar{B})$ và $(\bar{A}, B)$ đều độc lập:
$$P(E) = P(A)P(\bar{B}) + P(\bar{A})P(B) = 0{,}4\cdot 0{,}4 + 0{,}6\cdot 0{,}6 = 0{,}16 + 0{,}36 = 0{,}52.$$
::
::method-tab{title="Góc nhìn 2: Lật sang biến cố đối của A hợp B"}
Biến cố đối của $A \cup B$ là $\overline{A \cup B} = \bar{A}\bar{B}$ (cả $A$ và $B$ đều không xảy ra).
Vì $A, B$ độc lập nên $\bar{A}, \bar{B}$ cũng độc lập:
$$P(\bar{A}\bar{B}) = 1 - P(A \cup B) = 1 - 0{,}76 = 0{,}24.$$
Mà $P(\bar{A}) = 1 - 0{,}4 = 0{,}6$, suy ra ngay $P(\bar{B}) = \frac{0{,}24}{0{,}6} = 0{,}4 \implies P(B) = 0{,}6$.
Để tính $P(E)$ cực nhanh: $E$ là phần của $A \cup B$ trừ đi phần giao $AB$, nên $P(E) = P(A \cup B) - P(AB) = 0{,}76 - 0{,}4\cdot 0{,}6 = 0{,}52$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Công thức nhân độc lập và sơ đồ hình cây" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi một hệ thống gồm nhiều thành phần hoạt động độc lập (nhiều người bắn, nhiều cảm biến, nhiều linh kiện trong mạch điện), xác suất một kịch bản cụ thể xảy ra chính là tích các xác suất trên từng mắt xích của kịch bản đó.
- Nếu là hệ thống **nối tiếp** (cần **tất cả** đều tốt): $P = p_1 \cdot p_2 \cdots p_n$.
- Nếu là hệ thống **song song** (cần **ít nhất một** nhánh tốt): thay vì tính phép hợp nhiều tập hợp rất dài dòng, hãy dùng **biến cố đối** ("tất cả các nhánh cùng hỏng"), công thức gọn xuống còn $P = 1 - (1 - p_1)(1 - p_2)\cdots(1 - p_n)$.
- Với bài yêu cầu đếm đúng $k$ thành công, vẽ **sơ đồ hình cây** hoặc viết khai triển phân phối giúp không bao giờ sót nhánh.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một phòng máy chủ lắp $3$ cảm biến báo cháy hoạt động độc lập nhau. Xác suất để mỗi cảm biến phát hiện kịp thời đám cháy lần lượt là $0{,}6$; $0{,}7$; $0{,}8$. Tính xác suất để có ít nhất một cảm biến báo cháy khi có sự cố.

:::step-walkthrough
::step{number="1" title="Chuyển sang biến cố đối để tránh công thức bù trừ 7 số hạng"}
Biến cố đối của "có ít nhất $1$ cảm biến báo cháy" là "cả $3$ cảm biến đều không báo cháy" ($\bar{A}\bar{B}\bar{C}$).
Xác suất hỏng của từng cảm biến lần lượt là $1 - 0{,}6 = 0{,}4$; $1 - 0{,}7 = 0{,}3$; $1 - 0{,}8 = 0{,}2$.
::
::step{number="2" title="Nhân các biến cố đối độc lập rồi lấy 1 trừ đi"}
$$P(\bar{A}\bar{B}\bar{C}) = 0{,}4 \cdot 0{,}3 \cdot 0{,}2 = 0{,}024.$$
Suy ra xác suất ít nhất một cảm biến hoạt động là $1 - 0{,}024 = 0{,}976$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một mạch điện gồm linh kiện $A$ mắc nối tiếp với cụm mắc song song gồm hai linh kiện $B$ và $C$. Các linh kiện hoạt động độc lập với xác suất hoạt động tốt lần lượt là $0{,}9$; $0{,}8$; $0{,}7$. Tính xác suất để cả mạch điện hoạt động bình thường.

:::step-walkthrough
::step{number="1" title="Tính xác suất cụm song song B và C thông mạch"}
Cụm song song $\{B, C\}$ hoạt động khi có ít nhất một trong hai nhánh $B$ hoặc $C$ tốt.
Dùng biến cố đối (cả $B$ và $C$ cùng hỏng):
$$P(\text{cụm BC tốt}) = 1 - (1 - 0{,}8)(1 - 0{,}7) = 1 - 0{,}2\cdot 0{,}3 = 0{,}94.$$
::
::step{number="2" title="Nhân với nhánh nối tiếp A"}
Để cả mạch thông từ đầu đến cuối, linh kiện $A$ phải tốt **và** cụm $\{B, C\}$ phải tốt:
$$P(\text{mạch tốt}) = P(A) \cdot P(\text{cụm BC tốt}) = 0{,}9 \cdot 0{,}94 = 0{,}846.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ba xạ thủ $A, B, C$ cùng bắn độc lập vào một mục tiêu, mỗi người bắn $1$ viên với xác suất bắn trúng lần lượt là $0{,}6$; $0{,}7$; $0{,}8$. Tính xác suất để có **đúng $2$ người** bắn trúng mục tiêu, đồng thời xác định phân phối xác suất cho cả $4$ trường hợp ($0, 1, 2, 3$ người trúng).

:::method-compare
::method-tab{title="Góc nhìn 1: Phân hoạch thành 3 nhánh xung khắc trên sơ đồ cây"}
Biến cố $E$ ("đúng $2$ người trúng") gồm $3$ kịch bản rời nhau hoàn toàn: $AB\bar{C}$, $A\bar{B}C$, và $\bar{A}BC$.
Do $A, B, C$ độc lập và $P(\bar{A}) = 0{,}4$, $P(\bar{B}) = 0{,}3$, $P(\bar{C}) = 0{,}2$:
$$P(E) = 0{,}6\cdot 0{,}7\cdot 0{,}2 + 0{,}6\cdot 0{,}3\cdot 0{,}8 + 0{,}4\cdot 0{,}7\cdot 0{,}8$$
$$= 0{,}084 + 0{,}144 + 0{,}224 = 0{,}452.$$
Tương tự tính cho các trường hợp còn lại:
- $0$ người trúng: $p_0 = 0{,}4\cdot 0{,}3\cdot 0{,}2 = 0{,}024$.
- $1$ người trúng: $p_1 = 0{,}6\cdot 0{,}3\cdot 0{,}2 + 0{,}4\cdot 0{,}7\cdot 0{,}2 + 0{,}4\cdot 0{,}3\cdot 0{,}8 = 0{,}188$.
- $3$ người trúng: $p_3 = 0{,}6\cdot 0{,}7\cdot 0{,}8 = 0{,}336$.
::
::method-tab{title="Góc nhìn 2: Dùng đa thức sinh gom trọn 4 kết quả"}
Viết tích $3$ nhị thức tương ứng $3$ xạ thủ (gắn biến hình thức $x$ cho mỗi phát trúng):
$$G(x) = (0{,}4 + 0{,}6x)(0{,}3 + 0{,}7x)(0{,}2 + 0{,}8x).$$
Khai triển hai ngoặc đầu trước: $(0{,}12 + 0{,}46x + 0{,}42x^2)(0{,}2 + 0{,}8x)$
$$= 0{,}024 + (0{,}096 + 0{,}092)x + (0{,}368 + 0{,}084)x^2 + 0{,}336x^3$$
$$= 0{,}024 + 0{,}188x + 0{,}452x^2 + 0{,}336x^3.$$
Hệ số của $x^2$ cho ngay xác suất đúng $2$ người trúng là $0{,}452$, đồng thời nhìn ra trọn bộ $(p_0, p_1, p_2, p_3)$ để trả lời câu Đúng/Sai nhiều ý cực nhanh!
::
:::

::casio-steps{model="fx-580VN X" title="Hậu kiểm vàng tổng xác suất phải bằng đúng 1"}
1. Lưu $0{,}6 \to \text{STO A}$, $0{,}7 \to \text{STO B}$, $0{,}8 \to \text{STO C}$.
2. Tính tổng $p_0 + p_1 + p_2 + p_3 = 0{,}024 + 0{,}188 + 0{,}452 + 0{,}336$.
3. Nếu tổng ra đúng `1`, em không bỏ sót nhánh nào; nếu lệch dù chỉ `0.001`, kiểm tra lại ngay phép nhân $p$ và $1 - p$.
::

::::

::::problem-type-tab{title="Dạng 4: Rút có hoàn lại và bài toán thi đấu dừng sớm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một phép lặp lại chỉ được coi là **độc lập** qua các lần nếu điều kiện ban đầu được khôi phục y nguyên sau mỗi bước (như tung đồng xu, gieo xúc xắc, hoặc rút bi **có hoàn lại**). Ngược lại, nếu rút **không hoàn lại**, xác suất ở lượt sau thay đổi theo kết quả lượt trước nên chưa được nhân trực tiếp theo quy tắc độc lập lớp 11 (phải đếm không gian mẫu cổ điển lớp 10 hoặc học xác suất có điều kiện ở lớp 12).

Riêng với bài toán thi đấu thể thao "chạm $k$ ván thắng trước", trận đấu **dừng ngay khi một đội đủ $k$ trận thắng**. Vì vậy, ở kịch bản dừng tại ván cuối cùng của chuỗi, **bắt buộc đội vô địch phải thắng ở đúng ván kết thúc đó**, còn các ván trước đó phân phối $k - 1$ trận thắng bất kỳ.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tung một đồng xu cân đối đồng chất $3$ lần liên tiếp. Tính xác suất để xuất hiện ít nhất $2$ lần mặt ngửa.

:::step-walkthrough
::step{number="1" title="Tách thành hai trường hợp xung khắc"}
Mỗi lần tung độc lập có xác suất ra ngửa là $\frac{1}{2}$, ra sấp là $\frac{1}{2}$.
"Ít nhất $2$ lần ngửa" gồm: đúng $2$ lần ngửa (có $C_3^2 = 3$ vị trí) hoặc cả $3$ lần ngửa ($1$ cách).
::
::step{number="2" title="Tính tổng xác suất"}
$$P = 3\cdot\left(\frac{1}{2}\right)^3 + 1\cdot\left(\frac{1}{2}\right)^3 = \frac{4}{8} = 0{,}5.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một hộp có $5$ viên bi đỏ và $3$ viên bi xanh. An rút ngẫu nhiên $1$ viên bi, xem màu rồi **bỏ lại vào hộp**, sau đó Bình rút ngẫu nhiên $1$ viên bi. Tính xác suất để hai bạn rút được hai viên bi cùng màu.

:::step-walkthrough
::step{number="1" title="Kiểm tra tính độc lập nhờ thao tác bỏ lại bi"}
Vì An bỏ lại viên bi vào hộp trước khi Bình rút, số bi trong hộp vẫn nguyên là $5$ đỏ và $3$ xanh. Hai lần rút hoàn toàn độc lập với nhau: ở mỗi lượt, $P(\text{Đỏ}) = \frac{5}{8}$ và $P(\text{Xanh}) = \frac{3}{8}$.
::
::step{number="2" title="Cộng hai kịch bản xung khắc (cùng đỏ hoặc cùng xanh)"}
$$P(\text{cùng màu}) = P(\text{Đỏ}_1 \cap \text{Đỏ}_2) + P(\text{Xanh}_1 \cap \text{Xanh}_2) = \frac{5}{8}\cdot\frac{5}{8} + \frac{3}{8}\cdot\frac{3}{8} = \frac{25 + 9}{64} = \frac{34}{64} = \frac{17}{32}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề bỏ chữ 'bỏ lại vào hộp' (rút không hoàn lại) thì sao?"}
Khi không bỏ lại, nếu An rút được bi đỏ thì lượt của Bình chỉ còn $4$ đỏ trên $7$ bi! Khi đó xác suất cùng màu tính bằng đếm cổ điển lớp 10: $\frac{C_5^2 + C_3^2}{C_8^2} = \frac{10 + 3}{28} = \frac{13}{28}$ (nhỏ hơn $\frac{17}{32} = 0{,}53125$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Hai đội $A$ và $B$ thi đấu bóng bàn chạm $3$ ván thắng trước (tối đa $5$ ván, không có ván hòa). Xác suất để đội $A$ thắng mỗi ván độc lập là $0{,}6$. Tính xác suất đội $A$ giành chiến thắng chung cuộc.

:::method-compare
::method-tab{title="Góc nhìn 1: Tách theo thời điểm kết thúc trận đấu"}
Đội $A$ có thể thắng chung cuộc ở ván thứ $3$, thứ $4$ hoặc thứ $5$ (3 biến cố xung khắc nhau), với điều kiện **ván cuối cùng $A$ bắt buộc thắng**:
- **Thắng sau $3$ ván ($AAA$):** $0{,}6^3 = 0{,}216$.
- **Thắng sau $4$ ván:** $3$ ván đầu $A$ thắng $2$ thua $1$ (có $C_3^2 = 3$ thứ tự), và ván $4$ $A$ thắng:
  $$P_4 = C_3^2 \cdot 0{,}6^2 \cdot 0{,}4^1 \cdot 0{,}6 = 3\cdot 0{,}216\cdot 0{,}4 = 0{,}2592.$$
- **Thắng sau $5$ ván:** $4$ ván đầu hòa $2 - 2$ (có $C_4^2 = 6$ thứ tự), và ván $5$ $A$ thắng:
  $$P_5 = C_4^2 \cdot 0{,}6^2 \cdot 0{,}4^2 \cdot 0{,}6 = 6\cdot 0{,}216\cdot 0{,}16 = 0{,}20736.$$
Tổng xác suất đội $A$ vô địch:
$$P(A\text{ thắng}) = 0{,}216 + 0{,}2592 + 0{,}20736 = 0{,}68256.$$
::
::method-tab{title="Góc nhìn 2: Kiểm chứng đối xứng với xác suất đội B thắng"}
Trong thể thức chạm $3$ thắng trước không có hòa, chắc chắn hoặc $A$ thắng chung cuộc, hoặc $B$ thắng chung cuộc.
Đội $B$ thắng mỗi ván với xác suất $0{,}4$, tính tương tự:
- Thắng sau $3$ ván: $0{,}4^3 = 0{,}064$.
- Thắng sau $4$ ván: $3\cdot 0{,}4^3\cdot 0{,}6 = 0{,}1152$.
- Thắng sau $5$ ván: $6\cdot 0{,}4^3\cdot 0{,}6^2 = 0{,}13824$.
Tổng $P(B\text{ thắng}) = 0{,}064 + 0{,}1152 + 0{,}13824 = 0{,}31744$.
Cộng thử hai kết quả: $0{,}68256 + 0{,}31744 = 1{,}00000$, xác nhận tuyệt đối không sót hay đếm thừa nhánh nào!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Hầu hết lỗi sai ở Chương 9 không phải lỗi tính nhầm cộng nhân, mà là dùng đúng công thức cho sai loại biến cố. Em hãy rà lại bốn điểm dễ vướng dưới đây:

::trap-alert{title="Vướng 1: Đánh đồng hai biến cố 'xung khắc' và 'độc lập'"}
Rất nhiều bạn đọc câu "Nếu $A$ và $B$ xung khắc thì $A$ và $B$ độc lập" rồi chọn Đúng. Thực tế, khi $P(A) > 0$ và $P(B) > 0$, xung khắc ($A \cap B = \emptyset$) làm cho $P(AB) = 0 \neq P(A)P(B)$, nên chúng **không bao giờ độc lập**. Ngược lại, nếu $A$ và $B$ độc lập thì $P(AB) = P(A)P(B) > 0$, nên công thức cộng bắt buộc phải trừ phần giao: $P(A \cup B) = P(A) + P(B) - P(A)P(B)$, tuyệt đối không cộng thẳng.
::

::trap-alert{title="Vướng 2: Áp dụng công thức nhân độc lập cho phép rút KHÔNG hoàn lại"}
Khi hộp có $5$ bi đỏ, $3$ bi xanh và rút lần lượt $2$ viên **không bỏ lại**, biến cố lượt 1 đỏ và lượt 2 đỏ không còn độc lập nữa vì thành phần hộp đã đổi sang $4$ đỏ, $3$ xanh. Luôn tìm cụm từ khóa "có hoàn lại / bỏ lại" hay "không hoàn lại" trước khi đặt bút nhân hai phân số giống nhau.
::

::trap-alert{title="Vướng 3: Nhầm biến cố đối của 'ít nhất 2', hoặc đếm thừa chuỗi ở trận đấu dừng sớm"}
Biến cố đối của "cả $3$ người đều trúng" là **"có ít nhất $1$ người trượt"** (chứ không phải cả $3$ người trượt). Biến cố đối của "có ít nhất $2$ người trúng" là **"có tối đa $1$ người trúng"** (gồm $0$ trúng và $1$ trúng). Còn trong trận đấu chạm $k$ ván thắng trước, nhớ nguyên tắc vàng: ván cuối cùng bắt buộc đội thắng phải giành điểm quyết định, không dùng bừa tổ hợp $C_5^3$ cho phép một chuỗi thắng sớm $AAABB$ bị đếm thành $5$ ván!
::

::trap-alert{title="Vướng 4: Nhầm 'thích Toán' với 'chỉ thích Toán', hoặc ra xác suất lớn hơn 1 mà không giật mình"}
Trong bài khảo sát lớp $40$ học sinh, con số "$24$ bạn thích Toán" luôn bao gồm cả những bạn thích cả Toán lẫn Vật lí; muốn lấy phần "chỉ thích Toán" phải trừ đi phần giao $14$. Và một phép kiểm tra sinh tử trong 1 giây: bất kỳ xác suất nào cũng phải nằm trong $[0; 1]$, nếu cộng hai biến cố ra $1{,}3$ thì chắc chắn em vừa quên trừ đi $P(AB)$!
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ nguyên tắc sư phạm, đặc tả khối sơ đồ cây và Venn, ma trận đề thi và các điểm mù kỹ thuật phục vụ biên tập viên và kỹ sư Ahademy.

### Mẫu trình bày sư phạm cốt lõi cho Chương 9

1. **Bảng đối chiếu trực quan "Xung khắc vs Độc lập":** Đặt hai sơ đồ Venn cạnh nhau ngay đầu bài: Xung khắc = hai hình tròn tách rời hoàn toàn ($A \cap B = \emptyset$, dùng đơn giản hóa Quy tắc cộng); Độc lập = hai hình tròn cắt nhau sao cho tỉ lệ diện tích giao trong $B$ bằng tỉ lệ của $A$ trong toàn khung ($P(AB) = P(A)P(B)$, dùng cho Quy tắc nhân).
2. **Dạy Bảng $2 \times 2$ (Contingency Table) song song Sơ đồ Venn:** Chia toàn bộ không gian mẫu thành $4$ ô rời nhau ($AB, A\bar{B}, \bar{A}B, \bar{A}\bar{B}$) có dòng Tổng và cột Tổng, làm bàn đạp trực tiếp sang Xác suất có điều kiện ở lớp 12.
3. **Từ điển dịch "Tiếng Việt $\to$ Ký hiệu tập hợp":** "và / đồng thời / cả hai" $\to \cap$; "hoặc / ít nhất một" $\to \cup$; "chỉ A" $\to A\bar{B}$; "không xảy ra" $\to \bar{A}$.
4. **Hậu kiểm bắt buộc ở bước cuối `ForwardExecution`:** Mọi bài giải dùng sơ đồ cây đều kết thúc bằng bước kiểm tra $0 \le P \le 1$ và $\sum P(\text{nhánh}) = 1$.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `ComarkMarkdownRenderer` hỗ trợ bảng GFM cho bảng $2\times 2$; `StemMarkdownRenderer` hỗ trợ `\cup`, `\cap`, `\overline{A}`, `\Omega`, `\frac`, `\begin{cases}`; `cs-graph` hỗ trợ vẽ tĩnh đồ thị có trọng số nhưng phải gõ tọa độ thủ công.
  - Giới hạn thực tế: Ahademy chưa có khối `venn-diagram` tô bóng miền tương tác, chưa có khối `prob-tree` tự dàn tầng từ trái sang phải và tự tính tích lá, và bộ `stem-math-tokens.ts` đang thiếu `\emptyset` và `\varnothing` (làm in thô chữ `emptyset` trong bài Biến cố xung khắc).

- **Đặc tả khối mới `prob-tree` (Sơ đồ hình cây xác suất tự tính nhánh và kiểm chứng tổng bằng 1):**

````markdown
```prob-tree
{
  "orientation": "left_to_right",
  "stages": ["Xạ thủ A", "Xạ thủ B", "Xạ thủ C"],
  "rootLabel": "Bắt đầu",
  "branches": [
    {
      "label": "A", "prob": 0.6,
      "children": [
        {
          "label": "B", "prob": 0.7,
          "children": [
            { "label": "C", "prob": 0.8, "tag": "3_hits" },
            { "label": "C̄", "prob": 0.2, "tag": "2_hits", "highlight": true }
          ]
        },
        {
          "label": "B̄", "prob": 0.3,
          "children": [
            { "label": "C", "prob": 0.8, "tag": "2_hits", "highlight": true },
            { "label": "C̄", "prob": 0.2, "tag": "1_hit" }
          ]
        }
      ]
    },
    {
      "label": "Ā", "prob": 0.4,
      "children": [
        {
          "label": "B", "prob": 0.7,
          "children": [
            { "label": "C", "prob": 0.8, "tag": "2_hits", "highlight": true },
            { "label": "C̄", "prob": 0.2, "tag": "1_hit" }
          ]
        },
        {
          "label": "B̄", "prob": 0.3,
          "children": [
            { "label": "C", "prob": 0.8, "tag": "1_hit" },
            { "label": "C̄", "prob": 0.2, "tag": "0_hits" }
          ]
        }
      ]
    }
  ],
  "showLeafProduct": true,
  "showHighlightedSum": true,
  "verifySumToOne": true
}
```
````

- **Đặc tả khối mới `venn-diagram`:**

````markdown
```venn-diagram
{
  "universeLabel": "Ω (40 HS)",
  "sets": [
    { "id": "T", "label": "Toán (24)" },
    { "id": "L", "label": "Vật lí (20)" }
  ],
  "regions": {
    "T_only": { "value": "10", "highlight": true },
    "L_only": { "value": "6", "highlight": true },
    "T_and_L": { "value": "14", "highlight": false },
    "neither": { "value": "10", "highlight": false }
  },
  "caption": "Vùng tô sáng biểu diễn biến cố thích đúng một môn (10 + 6 = 16 học sinh)."
}
```
````

- **Bản vá parser LaTeX:** Bổ sung `\emptyset` và `\varnothing` $\to$ `∅` vào `STEM_LATEX_SYMBOL_MAP` trong `stem-math-tokens.ts`.

### Liên kết đề thi chuẩn hóa và khung sinh bài tập tương tự

- **Các bộ sinh biến thể:**
  - Bộ 1 (Hệ thống song song và nối tiếp): thay đổi mô hình từ 3 xạ thủ sang 3 cảm biến báo cháy, 3 đèn giao thông, hoặc mạch điện hỗn hợp.
  - Bộ 2 (Bảng $2 \times 2$ và sơ đồ Venn): sinh dữ liệu 4 ô nguyên dương ngẫu nhiên rồi ẩn 2 ô, hỏi $P(A \cup B)$, $P(AB)$, $P(A\bar{B})$.
  - Bộ 3 (`whatIfTwist` nối lớp 12): ngay sau bài rút 2 bi có hoàn lại, bật biến thể rút không hoàn lại để học sinh thấy giới hạn của công thức nhân độc lập và nhu cầu Xác suất có điều kiện lớp 12.

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I (NB/TH về công thức cộng, độc lập, xung khắc); xuất hiện thường xuyên trong Phần II Đúng/Sai và Phần III kết hợp Xác suất có điều kiện và Bayes lớp 12 (tổng mảng Xác suất 11+12 chiếm 10% đến 15%). | 4% đến 6% trực tiếp; nền tảng trực tiếp của Xác suất 12. |
| ĐGNL HSA | Bài toán 3 xạ thủ/cầu thủ, mạch điện độc lập, thi đấu chạm $k$ ván thắng trước, sơ đồ Venn 2 đến 3 tiêu chí. | 6% đến 8% (TH đến VD). |
| ĐGNL V-ACT | Xác suất độc lập, quy tắc cộng tổng quát, bài toán y tế và kiểm định sản phẩm. | 6% đến 8% (NB đến VD). |
| ĐGTD TSA | Xác suất nhiều bước có quy luật dừng (trò chơi, mạch dự phòng, truyền tin nhiều trạm) và phản chứng Xung khắc vs Độc lập. | 6% đến 10% (TH đến VDC). |

### Điểm mù kỹ thuật, UX và liên môn cần lưu ý

1. **Ảo giác "ngẫu nhiên có trí nhớ" (Gambler's Fallacy) và độc lập đôi một vs độc lập toàn phần:** Cần giải tỏa thiên kiến "tung 4 lần ngửa thì lần 5 dễ sấp hơn" ngay đầu bài. Với nhóm học sinh giỏi/TSA, thêm ghi chú ngắn về 2 đồng xu ($A$: xu 1 ngửa, $B$: xu 2 ngửa, $C$: hai xu cùng mặt) để phân biệt độc lập từng đôi với độc lập toàn phần.
2. **Hiển thị `prob-tree` trên mobile 375px:** Cây 3 đến 4 tầng ($8$ đến $16$ lá) dễ chật trên màn hình nhỏ; cần hỗ trợ thu gọn/mở rộng từng nhánh chính và nút lọc "Chỉ hiện các nhánh thỏa điều kiện $E$".
3. **Định dạng đáp án Phần III (tối đa 4 ký tự):** Với xác suất có 3 chữ số thập phân như $0{,}452$ hay phân số $\frac{7}{12} \approx 0{,}5833\dots$, đề Phần III THPT 2025 phải ghi rõ làm tròn đến hàng phần trăm (`0,45` hoặc `0,58`) hoặc hỏi theo đơn vị phần trăm (`45,2`).
4. **Cầu nối Sinh học 12 và Toán 12 Chương VI:** Quy luật phân li độc lập Mendel ($P(AaBb) = P(Aa)\cdot P(Bb) = \frac{1}{4}$) có thể liên kết chéo `prob-tree` với `bio-diagram` (`punnett_square`). Đồng thời `prob-tree` thiết kế ở Chương 9 cần tái sử dụng nguyên vẹn cho Toán 12 Chương VI khi nhánh tầng 2 chuyển sang xác suất có điều kiện $P(B|A)$ và $P(B|\bar{A})$.
