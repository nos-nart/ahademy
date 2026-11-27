---
topicId: "math-11-ch03-grouped-data-central-tendency"
subject: "math"
grade: 11
chapterNumber: 3
title: "Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương III (Bài 8: Mẫu số liệu ghép nhóm; Bài 9: Các số đặc trưng đo xu thế trung tâm)"
  ctst: "Tập 1, Chương V (Bài 1: Số trung bình và mốt của mẫu số liệu ghép nhóm; Bài 2: Trung vị và tứ phân vị của mẫu số liệu ghép nhóm)"
  cd: "Tập 2, Chương V (Bài 1: Các số đặc trưng đo xu thế trung tâm cho mẫu số liệu ghép nhóm)"
examWeight:
  thpt: "4% đến 6% (gần như chắc chắn có 1 câu Phần I NB/TH và thường ghép cùng số đo phân tán lớp 12 trong 1 câu Phần II Đúng/Sai)"
  hsa: "4% đến 6%"
  vact: "6% đến 8% (hay gắn vào nhóm câu phân tích số liệu)"
  tsa: "4% đến 6%"
estimatedStudyHours: 10
prerequisites:
  - "math-10-ch05-ungrouped-statistics"
unlocks:
  - "math-12-ch03-grouped-data-dispersion"
  - "geography-11-data-charts"
---

# Chương 3: Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Ở lớp 10, khi chỉ có 10 đến 20 con số rời rạc, em dễ dàng cộng hết lại chia ra để tìm trung bình hay xếp từ bé đến lớn để chỉ mặt đặt tên người đứng giữa. Nhưng ngoài thực tế, nếu trường đo chiều cao của $4000$ học sinh, không ai in ra danh sách $4000$ dòng cả. Người ta sẽ gom lại thành từng khúc gọi là **mẫu số liệu ghép nhóm** (chẳng hạn khúc $[160; 165)$ có $15$ bạn).

Lúc mới nhìn thấy công thức dài của $Q_k$ hay $M_o$, nhiều bạn nghĩ mình phải học thuộc lòng hàng loạt ký hiệu khó nhớ. Thực ra cả chương này chỉ đứng trên **một hình dung cực kỳ đơn giản**:

Hãy tưởng tượng $40$ bạn học sinh xếp hàng theo chiều cao và đi vào $5$ căn phòng dài $5\text{ cm}$ nối tiếp nhau, chẳng hạn phòng $[160; 165)$ có $15$ bạn và cửa phòng đóng lại nên em không thấy chính xác từng bạn cao bao nhiêu. Muốn ước lượng các con số đại diện, em làm đúng hai việc tự nhiên:

- **Tìm số trung bình ($\bar{x}$):** Tạm coi cả $15$ bạn trong phòng đó đều cao đúng bằng điểm chính giữa phòng là $162{,}5\text{ cm}$, rồi cộng có trọng số lại.
- **Tìm bạn đứng giữa (trung vị $M_e$, hay tứ phân vị $Q_k$):** Đếm xem trước phòng $[160; 165)$ đã có $13$ bạn, vậy để tới bạn thứ $20$ (vị trí $\frac{n}{2}$), em cần đi sâu thêm $20 - 13 = 7$ bạn trong tổng số $15$ bạn của phòng đó, tức là tiến thêm tỷ lệ $\frac{7}{15}$ chiều dài căn phòng ($5\text{ cm}$) tính từ mép cửa trái $160\text{ cm}$.

Khi hiểu được "quy tắc bước vào căn phòng" đó, em sẽ không bao giờ sợ quên công thức hay thay nhầm số liệu nữa.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
**Ranh giới quan trọng với lớp 12:** Chương 3 Toán 11 chỉ học các số đo **xu thế trung tâm** ($\bar{x}, M_e, Q_1, Q_2, Q_3, M_o$). Các số đo mức độ phân tán (khoảng biến thiên $R$, khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$, phương sai $s^2$, độ lệch chuẩn $s$) nằm ở **Chương III Toán 12**, nhưng kết quả $Q_1, Q_3$ của lớp 11 là đầu vào trực tiếp để tính $\Delta_Q$ ở lớp 12.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Vị trí chương | Tập 1, Chương III (ngay sau Dãy số). | Tập 1, Chương V (cuối Học kỳ 1, sau Quan hệ song song). | Tập 2, Chương V (gộp chung với Xác suất trong cùng một chương). |
| Hiệu chỉnh khoảng nguyên | Dạy rất kỹ quy tắc hiệu chỉnh $\pm 0{,}5$ ở Bài 8 (ví dụ `10-19` đổi thành `[9,5; 19,5)`). | Có hướng dẫn hiệu chỉnh khi số liệu rời rạc, tập trung sớm vào bảng đã chia sẵn $[a_i; a_{i+1})$. | Đặt trọng tâm vào quy trình lập bảng tần số ghép nhóm với độ dài các nhóm bằng nhau. |
| Ký hiệu công thức | Dùng $[a_i; a_{i+1})$ cho nhóm, $u_m$ và $u_{m+1}$ là hai đầu mút nhóm chứa $Q_k$ hoặc $M_o$, $C$ là tần số tích lũy trước nhóm $m$. | Dùng $[u_m; u_{m+1})$, ghi $cf_{m-1}$ hoặc $C$, tách riêng hai bài (Trung bình và Mốt, Trung vị và Tứ phân vị). | Ký hiệu tương đồng KNTT, nêu rõ quy ước $n_0 = 0$ khi nhóm mốt ở đầu và $n_{k+1} = 0$ khi nhóm mốt ở cuối. |
| Nhóm độ dài không đều | Lưu ý không dùng công thức mốt thông thường khi các nhóm không cùng độ dài. | Chú thích rõ khi nào một mẫu có nhiều mốt hoặc không có mốt. | Nêu mối liên hệ giữa biểu đồ cột và hình ảnh nội suy của mốt. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dưới đây giải quyết một nhóm câu hỏi chính của chương. Em hãy đọc phần gốc vấn đề trước để nắm ý nghĩa từng đại lượng trong công thức, rồi tự nhẩm qua các ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Ghép nhóm, hiệu chỉnh khoảng và đọc biểu đồ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công thức nội suy của trung vị và mốt đòi hỏi các căn phòng $[a_i; a_{i+1})$ phải **nối khít nhau liên tục**, tức mép phải của phòng trước chạm đúng mép trái của phòng sau. Nếu bảng số liệu thô đang ghi theo số nguyên kiểu `[10; 19]`, `[20; 29]`, giữa $19$ và $20$ đang bị hở một khe rộng $1$ đơn vị. Để lấp kín khe hở một cách công bằng nhất, ta chia đôi khe hở đó ($0{,}5$ cho mỗi bên): lùi đầu trái xuống $0{,}5$ và đẩy đầu phải lên $0{,}5$ để thành nửa khoảng liên tục `[9,5; 19,5)`, `[19,5; 29,5)`. Nhờ thế, khoảng cách nhóm mới đúng bằng $10$ và trung điểm nhóm vẫn giữ nguyên không đổi!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Thời gian hoàn thành một bài kiểm tra (làm tròn đến phút) của một nhóm học sinh được ghi theo các nhóm rời `[10; 19]`, `[20; 29]`, `[30; 39]`. Hãy hiệu chỉnh về dạng nửa khoảng liên tục $[a_i; a_{i+1})$, xác định độ dài nhóm $h$ và giá trị đại diện $c_i$ của mỗi nhóm.

:::step-walkthrough
::step{number="1" title="Chia đôi khe hở giữa hai nhóm liên tiếp"}
Khe hở giữa $19$ và $20$ là $20 - 19 = 1$, nên nửa khe hở là $0{,}5$. Trừ $0{,}5$ ở đầu trái và cộng $0{,}5$ ở đầu phải, ta thu được các nhóm liên tục:
`[9,5; 19,5)`, `[19,5; 29,5)`, `[29,5; 39,5)`.
::
::step{number="2" title="Tính độ dài nhóm h và giá trị đại diện c_i"}
- Độ dài mỗi nhóm là $h = 19{,}5 - 9{,}5 = 10$ (chú ý: nếu quên hiệu chỉnh mà lấy $19 - 10 = 9$ sẽ sai!).
- Giá trị đại diện $c_i = \frac{a_i + a_{i+1}}{2}$ lần lượt là $14{,}5$; $24{,}5$; $34{,}5$ (khớp hoàn toàn với $\frac{10 + 19}{2} = 14{,}5$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Thời gian tự học (phút) trong một buổi tối của $20$ học sinh được ghi lại như sau:
$32, 45, 50, 38, 62, 71, 48, 55, 60, 41, 35, 58, 66, 74, 49, 52, 61, 44, 57, 68$.
Hãy ghép số liệu thành $4$ nhóm có độ dài $15$ phút bắt đầu từ $30$ phút, rồi lập bảng tần số ghép nhóm kèm tần số tích lũy.

:::step-walkthrough
::step{number="1" title="Thiết lập 4 nửa khoảng liên tiếp và giá trị đại diện"}
Các nhóm dài $15$ phút bắt đầu từ $30$ là: `[30; 45)`, `[45; 60)`, `[60; 75)`, `[75; 90)` (hoặc có thể chọn `[30; 42)`, ... nếu độ dài $12$; ở đây đề cho độ dài $15$ thì $3$ nhóm `[30; 45)`, `[45; 60)`, `[60; 75)` đã phủ hết giá trị lớn nhất $74$, nhóm thứ $4$ `[75; 90)` có tần số $0$, hoặc chọn bắt đầu từ $30$ với độ dài $12$ để $4$ nhóm vừa khít $78$). Theo đúng yêu cầu đề bài: `[30; 45)`, `[45; 60)`, `[60; 75)`, `[75; 90)` (lưu ý quy ước nửa khoảng lấy đầu trái, không lấy đầu phải: số $45$ vào nhóm `[45; 60)`).
::
::step{number="2" title="Đếm tần số từng nhóm và cộng dồn tần số tích lũy"}
- Nhóm `[30; 45)`: $\{32, 35, 38, 41, 44\}$ có $5$ số.
- Nhóm `[45; 60)`: $\{45, 48, 49, 50, 52, 55, 57, 58\}$ có $8$ số.
- Nhóm `[60; 75)`: $\{60, 61, 62, 66, 68, 71, 74\}$ có $7$ số.
- Nhóm `[75; 90)`: $0$ số.
Tổng kiểm tra: $5 + 8 + 7 + 0 = 20$. Tần số tích lũy tương ứng lần lượt là $5$, $13$, $20$, $20$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao số 45 và 60 phải xếp vào nhóm đứng sau?"}
Vì nhóm được viết dưới dạng nửa khoảng $[a_i; a_{i+1})$, ngoặc vuông `[` ở đầu trái nghĩa là lấy dấu $\ge a_i$, còn ngoặc tròn `)` ở đầu phải nghĩa là lấy dấu $< a_{i+1}$. Do đó $45 \in [45; 60)$ và $60 \in [60; 75)$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một biểu đồ tần suất ghép nhóm về thời gian chờ khám bệnh (phút) của $n = 80$ bệnh nhân cho các tỷ lệ phần trăm trên $4$ nhóm: `[0; 10)` chiếm $15\%$, `[10; 20)` chiếm $35\%$, `[20; 30)` chiếm $30\%$, `[30; 40)` chiếm $20\%$. Hãy tính số trung bình $\bar{x}$ và xác định nhóm chứa tứ phân vị $Q_3$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đổi tỷ lệ phần trăm sang tần số tuyệt đối"}
Với cỡ mẫu $n = 80$, tần số từng nhóm là $n_i = 80 \cdot f_i$:
- `[0; 10)` ($c_1 = 5$): $n_1 = 80 \cdot 15\% = 12$ ($cf_1 = 12$).
- `[10; 20)` ($c_2 = 15$): $n_2 = 80 \cdot 35\% = 28$ ($cf_2 = 40$).
- `[20; 30)` ($c_3 = 25$): $n_3 = 80 \cdot 30\% = 24$ ($cf_3 = 64$).
- `[30; 40)` ($c_4 = 35$): $n_4 = 80 \cdot 20\% = 16$ ($cf_4 = 80$).
Số trung bình: $\bar{x} = \frac{12\cdot 5 + 28\cdot 15 + 24\cdot 25 + 16\cdot 35}{80} = \frac{1640}{80} = 20{,}5$ (phút).
Với $Q_3$: $\frac{3n}{4} = \frac{3\cdot 80}{4} = 60$. Vì $40 < 60 \le 64$, nên $Q_3$ nằm trong nhóm `[20; 30)`.
::
::method-tab{title="Góc nhìn 2: Tính trực tiếp trên phần trăm (không cần n)"}
Vì cả $\bar{x}$ và vị trí $Q_3$ chỉ phụ thuộc tỷ trọng chứ không phụ thuộc cỡ mẫu, ta tính thẳng bằng tần suất $f_i$:
- $\bar{x} = 0{,}15\cdot 5 + 0{,}35\cdot 15 + 0{,}30\cdot 25 + 0{,}20\cdot 35 = 0{,}75 + 5{,}25 + 7{,}5 + 7 = 20{,}5$ (phút).
- Tần suất tích lũy: $15\%$, $50\%$, $80\%$, $100\%$. Ngưỡng của $Q_3$ là $75\%$. Vì $50\% < 75\% \le 80\%$, nên $Q_3$ thuộc nhóm `[20; 30)`.
Cách này giải quyết gọn mọi đề thi cho bảng phần trăm mà cố tình ẩn cỡ mẫu $n$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Số trung bình cộng và bài toán ngược" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi chỉ biết có $n_i$ phần tử nằm trong phòng $[a_i; a_{i+1})$ mà không biết từng con số cụ thể, giá trị đại diện $c_i = \frac{a_i + a_{i+1}}{2}$ là điểm cân bằng hợp lý nhất (nếu các số phân bố đều trong phòng, phần lớn hơn $c_i$ và phần nhỏ hơn $c_i$ sẽ bù trừ cho nhau). Vì thế:
$$\bar{x} = \frac{n_1 c_1 + n_2 c_2 + \dots + n_k c_k}{n}.$$
Cũng giống bài toán trung bình có trọng số quen thuộc: biết tổng cỡ mẫu $n$ và biết $\bar{x}$, em nắm được ngay tổng điểm toàn mẫu $n \cdot \bar{x} = \sum n_i c_i$ để lập hệ tìm các tần số còn thiếu.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Bảng số liệu đo chiều cao (cm) của $40$ học sinh lớp 11A cho như sau:

| Chiều cao (cm) | $[150; 155)$ | $[155; 160)$ | $[160; 165)$ | $[165; 170)$ | $[170; 175)$ |
| --- | --- | --- | --- | --- | --- |
| Số học sinh | $4$ | $9$ | $15$ | $8$ | $4$ |

Tính chiều cao trung bình $\bar{x}$ của mẫu số liệu trên.

:::step-walkthrough
::step{number="1" title="Tính giá trị đại diện c_i cho cả 5 nhóm"}
$c_1 = 152{,}5$; $c_2 = 157{,}5$; $c_3 = 162{,}5$; $c_4 = 167{,}5$; $c_5 = 172{,}5$.
::
::step{number="2" title="Tính trung bình có trọng số"}
$$\bar{x} = \frac{4\cdot 152{,}5 + 9\cdot 157{,}5 + 15\cdot 162{,}5 + 8\cdot 167{,}5 + 4\cdot 172{,}5}{40} = \frac{6495}{40} = 162{,}375\text{ (cm)}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Khảo sát quãng đường đi học (km) của $50$ học sinh, người ta thu được bảng ghép nhóm bị khuyết hai tần số $x, y$ như sau:

| Quãng đường (km) | $[10; 14)$ | $[14; 18)$ | $[18; 22)$ | $[22; 26)$ |
| --- | --- | --- | --- | --- |
| Số học sinh | $10$ | $x$ | $y$ | $6$ |

Biết quãng đường trung bình $\bar{x} = 17{,}28\text{ km}$. Tìm $x$ và $y$.

:::step-walkthrough
::step{number="1" title="Lập phương trình tổng cỡ mẫu và phương trình tổng giá trị"}
Giá trị đại diện của $4$ nhóm lần lượt là $12, 16, 20, 24$.
- Phương trình cỡ mẫu: $10 + x + y + 6 = 50 \iff x + y = 34$.
- Phương trình số trung bình:
  $$\frac{10\cdot 12 + 16x + 20y + 6\cdot 24}{50} = 17{,}28 \iff 264 + 16x + 20y = 864 \iff 16x + 20y = 600 \iff 4x + 5y = 150.$$
::
::step{number="2" title="Giải hệ phương trình hai ẩn"}
Từ $x + y = 34 \implies x = 34 - y$. Thay vào phương trình thứ hai:
$$4(34 - y) + 5y = 150 \iff 136 + y = 150 \iff y = 14.$$
Suy ra $x = 34 - 14 = 20$. (Cả hai đều là số nguyên dương nên thỏa mãn).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề chỉ khuyết 1 tần số ở giữa nhưng không cho cỡ mẫu n trước thì có tìm được không?"}
Được! Lúc đó phương trình $\frac{10\cdot 12 + 16x + 20\cdot 14 + 6\cdot 24}{10 + x + 14 + 6} = 17{,}28$ chỉ có đúng một ẩn $x$, nhân chéo lên là giải ra ngay $x = 20$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Lớp 11A có $40$ học sinh với chiều cao trung bình $\bar{x}_A = 162{,}375\text{ cm}$, lớp 11B có $45$ học sinh với chiều cao trung bình $\bar{x}_B = 164{,}2\text{ cm}$. Khi gộp chung hai lớp thành một mẫu số liệu $85$ học sinh, hãy tính chiều cao trung bình chung $\bar{x}$ và cho biết nếu sau một học kỳ mọi học sinh cả hai lớp đều cao thêm đúng $2\text{ cm}$ thì trung bình chung mới bằng bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính tổng độ dài gộp chung rồi chia tổng cỡ mẫu"}
Tổng chiều cao ước lượng của $40$ học sinh lớp 11A là $40 \cdot 162{,}375 = 6495\text{ (cm)}$.
Tổng chiều cao ước lượng của $45$ học sinh lớp 11B là $45 \cdot 164{,}2 = 7389\text{ (cm)}$.
Khi gộp hai mẫu lại, tổng chiều cao của $85$ học sinh là $6495 + 7389 = 13884\text{ (cm)}$, suy ra:
$$\bar{x} = \frac{13884}{85} \approx 163{,}34\text{ (cm)}.$$
(Lưu ý: không thể lấy trung bình cộng $\frac{162{,}375 + 164{,}2}{2} = 163{,}2875$ vì sĩ số hai lớp khác nhau!).
Khi mọi học sinh đều cao thêm $2\text{ cm}$, tổng chiều cao tăng thêm $85 \cdot 2$, nên trung bình chung mới tăng đúng $2\text{ cm}$ thành $\approx 165{,}34\text{ cm}$.
::
::method-tab{title="Góc nhìn 2: Tách phần chênh lệch so với một mốc chuẩn"}
Chọn mốc chuẩn $164{,}2\text{ cm}$ của lớp 11B để giảm bớt phép nhân số lớn:
- Mỗi học sinh lớp 11A lệch so với mốc chuẩn là $162{,}375 - 164{,}2 = -1{,}825\text{ (cm)}$.
- Chia đều tổng độ lệch $-40 \cdot 1{,}825 = -73\text{ (cm)}$ cho cả $85$ học sinh:
  $$\bar{x} = 164{,}2 - \frac{73}{85} \approx 164{,}2 - 0{,}86 = 163{,}34\text{ (cm)}.$$
Nếu cả hai lớp tăng thêm $2\text{ cm}$, mọi giá trị đại diện $c_i$ tăng $2$, nên trung bình mới là $163{,}34 + 2 = 165{,}34\text{ cm}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Trung vị và các tứ phân vị (Q1, Q2, Q3)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tứ phân vị $Q_1, Q_2, Q_3$ chia toàn bộ mẫu số liệu đã sắp xếp thành $4$ phần bằng nhau (mỗi phần $25\%$ số phần tử), trong đó $Q_2$ chính là trung vị $M_e$. Hãy đọc công thức dưới đây theo ngôn ngữ "bước vào căn phòng thứ $m$" thay vì học thuộc mặt chữ:
$$Q_k = u_m + \underbrace{\frac{\frac{kn}{4} - C}{n_m}}_{\text{tỷ lệ bước sâu vào phòng}} \cdot \underbrace{(u_{m+1} - u_m)}_{\text{chiều dài phòng}}.$$
- **Bước 1:** Tính ngưỡng vị trí $\frac{kn}{4}$ (với $Q_1$ là $\frac{n}{4}$, $Q_2$ là $\frac{n}{2}$, $Q_3$ là $\frac{3n}{4}$).
- **Bước 2:** Lập dòng tần số tích lũy $cf_i$ để biết mở đến cửa phòng nào thì chứa được người thứ $\frac{kn}{4}$ (tức nhóm $m$ đầu tiên có $cf_m \ge \frac{kn}{4}$).
- **Bước 3:** Đứng tại cửa trái $u_m$ của phòng $m$, trừ đi số người $C = cf_{m-1}$ đã đứng ở các phòng trước đó để biết còn thiếu bao nhiêu người, chia cho sức chứa $n_m$ của phòng $m$, rồi nhân với chiều rộng $h = u_{m+1} - u_m$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Dùng lại bảng chiều cao của $40$ học sinh lớp 11A ở Dạng 2 ($4, 9, 15, 8, 4$). Hãy tìm trung vị $M_e = Q_2$ và tứ phân vị thứ nhất $Q_1$.

:::step-walkthrough
::step{number="1" title="Lập bảng tần số tích lũy"}
| Nhóm | $[150; 155)$ | $[155; 160)$ | $[160; 165)$ | $[165; 170)$ | $[170; 175)$ |
| --- | --- | --- | --- | --- | --- |
| Tần số $n_i$ | $4$ | $9$ | $15$ | $8$ | $4$ |
| Tần số tích lũy $cf_i$ | $4$ | $13$ | $28$ | $36$ | $40$ |
::
::step{number="2" title="Tính Q_1 và Q_2 theo quy tắc bước vào phòng"}
- Với $Q_1$: vị trí $\frac{n}{4} = 10$. Vì $4 < 10 \le 13$, nên $Q_1 \in [155; 160)$ với $u_2 = 155$, $C = 4$, $n_2 = 9$, $h = 5$:
  $$Q_1 = 155 + \frac{10 - 4}{9}\cdot 5 = 155 + \frac{10}{3} = \frac{475}{3} \approx 158{,}33\text{ (cm)}.$$
- Với $Q_2$: vị trí $\frac{n}{2} = 20$. Vì $13 < 20 \le 28$, nên $Q_2 \in [160; 165)$ với $u_3 = 160$, $C = 13$, $n_3 = 15$, $h = 5$:
  $$Q_2 = 160 + \frac{20 - 13}{15}\cdot 5 = 160 + \frac{7}{3} = \frac{487}{3} \approx 162{,}33\text{ (cm)}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tiếp tục với bảng số liệu $40$ học sinh trên, nhà trường muốn trao học bổng thể thao cho $25\%$ học sinh cao nhất lớp. Cần chọn ngưỡng chiều cao tối thiểu bằng bao nhiêu? Ngoài ra, nếu một mẫu khác có $n = 40$ và tần số tích lũy hai nhóm đầu đúng bằng $10$, thì $Q_1$ bằng bao nhiêu?

:::step-walkthrough
::step{number="1" title="Tìm Q_3 cho ngưỡng 25% cao nhất"}
Nhóm $25\%$ cao nhất ứng với phần phía trên tứ phân vị thứ ba $Q_3$. Ta có $\frac{3n}{4} = 30$.
Vì $28 < 30 \le 36$, $Q_3 \in [165; 170)$ với $u_4 = 165$, $C = 28$, $n_4 = 8$, $h = 5$:
$$Q_3 = 165 + \frac{30 - 28}{8}\cdot 5 = 165 + 1{,}25 = 166{,}25\text{ (cm)}.$$
Vậy ngưỡng tối thiểu là $166{,}25\text{ cm}$ (từ đó cũng tính sẵn hiệu $Q_3 - Q_1 \approx 7{,}92\text{ cm}$ làm bước đệm cho Chương 3 Toán 12).
::
::step{number="2" title="Xử lý trường hợp đặc biệt vị trí kn/4 rơi đúng ranh giới hai nhóm"}
Giả sử $cf_2 = 10$ (nhóm $2$ kết thúc tại đầu mút $160$) và $Q_1$ cần vị trí $\frac{n}{4} = 10$.
- Nếu chọn nhóm $2$ ($cf_2 = 10$), ta bước tới tận cuối phòng $2$: $u_2 + \frac{10 - cf_1}{n_2}(160 - u_2) = u_2 + 1\cdot(160 - u_2) = 160$.
- Nếu chọn nhóm $3$ bắt đầu từ $160$, số người cần bước thêm là $10 - 10 = 0$: $160 + \frac{0}{n_3}h = 160$.
Cả hai cách đều khớp đúng tại ranh giới chung $Q_1 = 160$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Sau khi tính Q_k làm sao biết trong 2 giây mình có thay nhầm C không?"}
Kiểm tra điều kiện kẹp $u_m \le Q_k \le u_{m+1}$. Ở Ví dụ 1, $Q_2 \approx 162{,}33$ nằm gọn trong $[160; 165)$ nên hợp lý. Nếu em lỡ lấy nhầm $C = 28$ (của nhóm $3$) thì tử số $20 - 28 = -8$ bị âm, đẩy $Q_2$ tụt ra ngoài mốc $160$ và báo lỗi ngay!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong bảng chiều cao $40$ học sinh lớp 11A ở Ví dụ 1, giả sử bị mờ mất tần số ở nhóm $[155; 160)$ (gọi là $x$) và nhóm $[165; 170)$ (gọi là $y$), nhưng biết tổng sĩ số $n = 40$ và trung vị $Q_2 = \frac{487}{3}\text{ cm}$. Hãy khôi phục lại $x$ và $y$.

:::method-compare
::method-tab{title="Góc nhìn 1: Xác định nhóm chứa Q_2 rồi giải công thức nội suy"}
Vì $Q_2 = \frac{487}{3} = 162\frac{1}{3} \in [160; 165)$, nhóm chứa trung vị chắc chắn là nhóm thứ $3$ ($[160; 165)$) có $u_3 = 160$, $n_3 = 15$, $h = 5$.
Tần số tích lũy đứng trước nhóm $3$ là $C = 4 + x$. Áp dụng công thức với $\frac{n}{2} = 20$:
$$160 + \frac{20 - (4 + x)}{15}\cdot 5 = \frac{487}{3} = 160 + \frac{7}{3}.$$
Rút gọn hai vế cho $160$ rồi thu gọn phân số:
$$\frac{16 - x}{3} = \frac{7}{3} \iff 16 - x = 7 \iff x = 9.$$
Từ tổng sĩ số $4 + x + 15 + y + 4 = 40$, suy ra $y = 40 - 32 = 8$.
::
::method-tab{title="Góc nhìn 2: Nội suy tỷ lệ đoạn thẳng trên đường gấp khúc Ogive"}
Đoạn thẳng tần số tích lũy trên nhóm $[160; 165)$ nối từ điểm $(160; 4 + x)$ đến điểm $(165; 19 + x)$ tăng đều $15$ học sinh trên chiều rộng $5\text{ cm}$ (tức tốc độ $3$ học sinh mỗi cm).
Điểm trung vị có hoành độ $\frac{487}{3} = 160 + \frac{7}{3}$, tức tiến sâu vào nhóm $3$ một đoạn $\frac{7}{3}\text{ cm}$.
Nhân với tốc độ $3$ học sinh/cm, số học sinh nằm từ $160$ đến trung vị là $3 \cdot \frac{7}{3} = 7$ bạn.
Do tổng từ đầu đến trung vị là $20$ bạn, số bạn đứng trước mốc $160$ phải là $4 + x = 20 - 7 = 13 \implies x = 9$, và từ đó $y = 8$.
::
:::

::casio-steps{model="fx-580VN X" title="Dùng Casio kiểm tra x̄ nhưng tuyệt đối tránh đọc nhầm Q1, Med, Q3"}
- Bước 1: Bật cột tần số: `SHIFT` `MENU` `Xuống` `3 (Statistics)` `1 (On)`.
- Bước 2: Vào `MENU` `6` `1 (1-Variable)`, nhập cột `x` là $152{,}5; 157{,}5; 162{,}5; 167{,}5; 172{,}5$ và cột `Freq` là $4; 9; 15; 8; 4$.
- Bước 3: Nhấn `OPTN` `2 (1-Variable Calc)` để xác nhận `n = 40` và `\bar{x} = 162.375`. **Lưu ý cực kỳ quan trọng:** máy tính sẽ báo `Q1 = 157.5`, `Med = 162.5`, `Q3 = 167.5` theo dữ liệu rời rạc gồm $5$ giá trị đại diện, **không phải** đáp án nội suy ghép nhóm ($158{,}33$; $162{,}33$; $166{,}25$).
::

::::

::::problem-type-tab{title="Dạng 4: Mốt và lựa chọn số đo đại diện thực tiễn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mốt ($M_o$) là giá trị phổ biến nhất, xuất hiện nhiều nhất. Trong bảng ghép nhóm có độ dài bằng nhau, ta chọn cột cao nhất (tần số $n_m$ lớn nhất). Nếu hai cột hàng xóm hai bên cao bằng nhau, điểm mốt nằm ngay chính giữa cột $m$. Nhưng nếu cột bên trái cao gần bằng cột $m$ hơn cột bên phải, đỉnh mốt bị kéo lệch về phía cột bên trái! Sự kéo lệch đó được đo bằng hai độ chênh lệch $d_1 = n_m - n_{m-1}$ và $d_2 = n_m - n_{m+1}$:
$$M_o = u_m + \frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m).$$
Về mặt hình học, đó chính là giao điểm của hai đường chéo nối đỉnh cột $m$ sang đỉnh hai cột kề cạnh trên biểu đồ Histogram.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính mốt $M_o$ của mẫu số liệu chiều cao $40$ học sinh lớp 11A (tần số các nhóm $[150; 155), [155; 160), [160; 165), [165; 170), [170; 175)$ lần lượt là $4, 9, 15, 8, 4$).

:::step-walkthrough
::step{number="1" title="Xác định nhóm chứa mốt và hai hàng xóm"}
Tần số lớn nhất là $n_3 = 15$ ở nhóm $[160; 165)$, nên $u_m = 160$, $h = 5$, hàng xóm trái $n_2 = 9$, hàng xóm phải $n_4 = 8$.
::
::step{number="2" title="Tính hai độ chênh và thay vào công thức"}
$d_1 = 15 - 9 = 6$ và $d_2 = 15 - 8 = 7$.
$$M_o = 160 + \frac{6}{6 + 7} \cdot 5 = 160 + \frac{30}{13} = \frac{2110}{13} \approx 162{,}31\text{ (cm)}.$$
(Kiểm tra: vì $n_2 = 9 > n_4 = 8$ một chút, $M_o \approx 162{,}31$ lệch nhẹ về bên trái so với tâm $162{,}5$!).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Khảo sát số giờ chơi thể thao mỗi tuần của $30$ bạn học sinh thu được bảng: `[0; 2)` có $12$ bạn, `[2; 4)` có $9$ bạn, `[4; 6)` có $6$ bạn, `[6; 8)` có $3$ bạn. Hãy tính mốt $M_o$ của mẫu số liệu này.

:::step-walkthrough
::step{number="1" title="Xử lý nhóm mốt nằm ngay ở đầu bảng"}
Nhóm có tần số lớn nhất là nhóm đầu tiên `[0; 2)` với $n_1 = 12$. Vì không có nhóm đứng trước nó, theo quy ước ta đặt tần số hàng xóm bên trái bằng $n_0 = 0$, còn hàng xóm bên phải là $n_2 = 9$.
::
::step{number="2" title="Áp dụng công thức với u_1 = 0, h = 2"}
$$M_o = 0 + \frac{12 - 0}{(12 - 0) + (12 - 9)} \cdot 2 = \frac{12}{12 + 3} \cdot 2 = 1{,}6\text{ (giờ)}.$$
Tương tự, nếu nhóm mốt nằm ở cuối bảng, ta đặt $n_{k+1} = 0$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu một xưởng may muốn chọn cỡ áo nhập nhiều vải nhất thì dùng x̄, M_e hay M_o?"}
Dùng **Mốt ($M_o$)** vì mốt phản ánh cỡ áo có đông người mặc nhất! Ngược lại, khi muốn chia đôi tập khách hàng thành $50\%$ thấp hơn và $50\%$ cao hơn, người ta dùng Trung vị ($M_e$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Bảng thu nhập hàng tháng (triệu đồng) của $40$ nhân sự tại Công ty X cho như sau: `[8; 12)` có $16$ người, `[12; 16)` có $18$ người, `[16; 20)` có $5$ người, và nhóm `[88; 92)` có $1$ người (giám đốc điều hành). Một ứng viên muốn biết mức thu nhập đại diện thực tế của đa số nhân viên công ty. Hãy tính $\bar{x}$, $M_e$, $M_o$ và giải thích nên dùng số đo nào.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính định lượng x̄, M_e và M_o để đối chiếu"}
- Số trung bình (giá trị đại diện $10, 14, 18, 90$):
  $$\bar{x} = \frac{16\cdot 10 + 18\cdot 14 + 5\cdot 18 + 1\cdot 90}{40} = \frac{592}{40} = 14{,}8\text{ (triệu đồng)}.$$
- Trung vị $M_e$ ($\frac{n}{2} = 20$, rơi vào nhóm `[12; 16)` có $C = 16, n_2 = 18$):
  $$M_e = 12 + \frac{20 - 16}{18}\cdot 4 = 12 + \frac{8}{9} \approx 12{,}89\text{ (triệu đồng)}.$$
- Mốt $M_o$ (nhóm `[12; 16)` có $n_2 = 18$, $n_1 = 16$, $n_3 = 5$):
  $$M_o = 12 + \frac{18 - 16}{(18 - 16) + (18 - 5)}\cdot 4 = 12 + \frac{8}{15} \approx 12{,}53\text{ (triệu đồng)}.$$
Nhìn thấy ngay $\bar{x} = 14{,}8$ bị kéo vọt lên cao hơn hẳn $M_e \approx 12{,}89$ và $M_o \approx 12{,}53$.
::
::method-tab{title="Góc nhìn 2: Phân tích độ nhạy với giá trị ngoại lệ (outlier)"}
Quan sát mẫu số liệu thấy $34/40$ người ($85\%$ công ty) có thu nhập dưới $16$ triệu, chỉ có duy nhất $1$ giá trị ngoại lệ ở `[88; 92)` làm tổng lương đội lên bất thường.
- Số trung bình $\bar{x}$ cộng trực tiếp giá trị $90$ vào tử số nên cực kỳ nhạy cảm với ngoại lệ, khiến con số $14{,}8$ triệu tạo cảm giác ảo rằng thu nhập chung khá cao.
- Trung vị $M_e \approx 12{,}89$ triệu chỉ đếm thứ tự người đứng giữa nên hoàn toàn miễn nhiễm với mức lương $90$ triệu (dù giám đốc nhận $90$ triệu hay $900$ triệu thì $M_e$ vẫn là $12{,}89$).
Do đó khi mẫu lệch mạnh và có ngoại lệ, **trung vị $M_e$** (kèm $M_o$) phản ánh đúng thực tế thu nhập của đa số nhân viên hơn hẳn số trung bình $\bar{x}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Công thức Chương 3 không khó, nhưng một con số sai ở bước chuẩn bị sẽ kéo sai dây chuyền cả bài. Em hãy rà lại bốn chỗ vướng phổ biến dưới đây.

::trap-alert{title="Vướng 1: Quên hiệu chỉnh bảng khoảng rời bằng số nguyên trước khi tính Q_k và M_o"}
Nếu bảng ghi các lớp `[10; 19]`, `[20; 29]`, `[30; 39]` mà em giữ nguyên đầu mút $u_m = 20$ và lấy độ dài $h = 19 - 10 = 9$, cả $Q_1, Q_2, Q_3, M_o$ đều sai! Điều đánh lừa ở đây là giá trị đại diện $c_i$ vẫn giữ nguyên ($\frac{10+19}{2} = \frac{9{,}5+19{,}5}{2} = 14{,}5$), nên số trung bình $\bar{x}$ vẫn đúng, làm em chủ quan không hiệu chỉnh. Cách tự gỡ: hễ thấy đầu phải nhóm trước khác đầu trái nhóm sau (ví dụ $19 \neq 20$), lập tức hiệu chỉnh $\pm 0{,}5$ trước khi làm bất kỳ câu hỏi nào về $Q_k$ hay $M_o$.
::

::trap-alert{title="Vướng 2: Chép nhầm Q1, Med, Q3 từ chế độ 1-Variable của Casio"}
Khi em nhập bảng ghép nhóm vào Casio bằng cách gõ giá trị đại diện $c_i$ vào cột `x` và tần số vào cột `Freq`, máy tính hiển thị `Q1, Med, Q3` ở màn hình kết quả là của mẫu rời rạc gồm $5$ con số $c_i$, hoàn toàn không phải kết quả nội suy tuyến tính của mẫu ghép nhóm! Đề thi Đúng/Sai rất hay cài đúng con số từ Casio (như `162,5` thay vì `162,33`) để bẫy. Cách tự gỡ: chỉ dùng Casio `1-Variable` để kiểm chứng `n` và `\bar{x}`, tuyệt đối tính tay công thức nội suy cho $Q_1, Q_2, Q_3, M_o$.
::

::trap-alert{title="Vướng 3: Lấy nhầm C là tần số tích lũy của chính nhóm m thay vì nhóm m - 1"}
Lỗi bấm nhầm $C = cf_m$ thay vì $cf_{m-1}$ sẽ khiến tử số $\frac{kn}{4} - C$ bị âm, đẩy kết quả $Q_k$ tụt xuống thấp hơn đầu mút trái $u_m$. Tự kiểm tra trong 2 giây: sau khi ra đáp số $Q_k$ hoặc $M_o$, luôn đối chiếu xem số đó có nằm gọn giữa $[u_m; u_{m+1}]$ hay không. Nếu lọt ra ngoài khoảng nhóm vừa chọn, chắc chắn em đã lấy nhầm $C$ hoặc nhầm dấu ở mẫu.
::

::trap-alert{title="Vướng 4: Lấy trung bình cộng hai trung bình hoặc trung vị khi gộp hai mẫu"}
Khi gộp lớp A ($n_A = 40, \bar{x}_A$) và lớp B ($n_B = 45, \bar{x}_B$), số trung bình chung là $\frac{n_A\bar{x}_A + n_B\bar{x}_B}{n_A + n_B}$ chứ không phải $\frac{\bar{x}_A + \bar{x}_B}{2}$. Đặc biệt, với trung vị $M_e$ hay mốt $M_o$, không được phép cộng trung bình hai trung vị cũ mà bắt buộc cộng tần số từng nhóm của hai mẫu lại thành một bảng mới rồi nội suy từ đầu.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ các đặc tả kỹ thuật, ma trận kỳ thi và điểm mù hiển thị để đội ngũ biên tập và kỹ sư Ahademy phát triển Chương 3:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM cho bảng tần số và tần số tích lũy, các khối `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `::casio-steps`) và `StemMarkdownRenderer` (phân số lồng nhau $\frac{\frac{3n}{4} - C}{n_m}$, `\bar{x}`).
- **Giới hạn hiện tại trong mã nguồn:**
  - Chưa có khối biểu đồ thống kê (`histogram`, `ogive` đường tần số tích lũy, `boxplot`); `math-2d` chỉ vẽ hàm liên tục và vectơ.
  - `BarModelManipulative` chia đoạn theo số nguyên đơn vị, chưa biểu diễn được nội suy tuyến tính liên tục bên trong một nhóm ghép.
  - Chưa có khối bảng tương tác tự tính tổng $n$, giá trị đại diện $c_i$ và tần số tích lũy $cf_i$ theo từng bước.
- **Khối mới đề xuất (`stat-grouped-chart`, `::formula-anatomy`, và `InteractiveLabBlock`: `GroupedInterpolationLab`):**

````markdown
```stat-grouped-chart
{
  "mode": "histogram_with_mode_and_ogive",
  "unitLabel": "cm",
  "groups": [
    { "lower": 150, "upper": 155, "freq": 4 },
    { "lower": 155, "upper": 160, "freq": 9 },
    { "lower": 160, "upper": 165, "freq": 15 },
    { "lower": 165, "upper": 170, "freq": 8 },
    { "lower": 170, "upper": 175, "freq": 4 }
  ],
  "overlays": {
    "showMidpoints": true,
    "showMeanLine": true,
    "showModeDiagonals": true,
    "showQuartilesOnOgive": ["Q1", "Q2", "Q3"]
  },
  "interactive": {
    "allowToggleView": ["histogram", "ogive", "boxplot"]
  }
}
```
````

```markdown
::formula-anatomy{formula="Q_k = u_m + \\frac{\\frac{kn}{4} - C}{n_m}(u_{m+1} - u_m)"}
- `u_m`: Đầu mút trái của nhóm chứa tứ phân vị thứ k.
- `C`: Tần số tích lũy của toàn bộ các nhóm đứng TRƯỚC nhóm m.
- `n_m`: Tần số của riêng nhóm m.
- `u_{m+1} - u_m`: Độ dài (độ rộng) của nhóm m.
::
```

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Tỷ trọng và độ khó | Liên kết chương sau |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I (NB/TH tính $\bar{x}, M_e, M_o, Q_1, Q_3$) và thường là 2/4 ý trong 1 câu Phần II Đúng/Sai kết hợp với độ lệch chuẩn và khoảng tứ phân vị lớp 12 | 4% đến 6% | Chương III Toán 12 (Số đo mức độ phân tán) |
| ĐGNL HSA | Tính $M_e, Q_3, M_o$ làm tròn hàng phần chục từ biểu đồ cột tần số ghép nhóm hoặc bảng tần suất | 4% đến 6% (NB đến TH) | Đọc biểu đồ phân phối tần số |
| ĐGNL V-ACT | Cụm 3 đến 4 câu Phân tích số liệu (doanh thu, dân số, y tế) yêu cầu ước lượng trung vị và trung bình | 6% đến 8% (TH đến VD) | Phân tích số liệu tổng hợp |
| ĐGTD TSA | Bài toán ngược khôi phục tần số thiếu hoặc nhận xét hợp lý khi gộp hai mẫu số liệu ghép nhóm | 4% đến 6% (TH đến VD) | Thống kê suy diễn cơ bản |

- **Khung sinh đề tương tự:**
  - Bộ bảng dữ liệu thực tế đa ngành 5 đến 6 nhóm cùng độ dài với ba kịch bản: chuẩn ($Q_1, Q_2, Q_3$ rơi vào 3 nhóm tách biệt), biên mốt (nhóm mốt ở đầu hoặc cuối bảng), và bảng khoảng rời `[a; b]` buộc hiệu chỉnh $\pm 0{,}5$.
  - Chuỗi `checkpointSteps` chống lấy nhầm $C$: (1) Kiểm tra khoảng liên tục hay cần hiệu chỉnh; (2) Điền cột $cf_i$ và chọn nhóm $m$; (3) Xác nhận $C = cf_{m-1}$ và hậu kiểm $u_m \le Q_k \le u_{m+1}$.

### Điểm mù kỹ thuật cần lưu ý

1. **Đứt gãy khi gộp hai mẫu và mẫu đa mốt:** Cần nhấn mạnh rằng khi gộp hai mẫu chỉ có $\bar{x}$ tính được bằng trung bình có trọng số, còn $M_e$ phải gộp bảng tính lại; ngoài ra cần minh họa rõ trường hợp hai nhóm đạt tần số lớn nhất bằng nhau (mẫu đa mốt).
2. **Hiển thị bảng ngang 6 đến 8 cột trên điện thoại (360px):** Trên mobile, cần mặc định xoay dọc bảng mẫu số liệu ghép nhóm thành 4 cột (`Nhóm`, `Đại diện c_i`, `Tần số n_i`, `Tích lũy cf_i`) để tránh cuộn ngang gây nhầm cột.
3. **Làm tròn số thập phân và chuẩn 4 ô phiếu tô THPT 2025:** `ShortResponseQuestion` cần chấp nhận cả dấu phẩy `,` và dấu chấm `.`, đồng thời ghi rõ quy tắc làm tròn (ví dụ với đáp án $162{,}33$ gồm 6 ký tự, đề chuẩn Bộ GD&ĐT sẽ yêu cầu làm tròn đến hàng đơn vị `162` hoặc chọn thang số liệu nhỏ hơn như `16,2` để vừa tối đa 4 ký tự).
4. **Cầu nối liên môn và tái sử dụng ID bảng mẫu:** Gắn mã định danh cho các bảng mẫu Chương 3 Toán 11 để tái sử dụng nguyên trạng ở Chương III Toán 12 khi học $\Delta_Q$ và $s$, đồng thời liên kết sang Địa lí 11 (tháp dân số) và Sinh học 11 (phân bố kích thước quần thể).
