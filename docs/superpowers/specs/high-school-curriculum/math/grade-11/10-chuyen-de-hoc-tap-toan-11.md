---
topicId: "math-11-ch10-elective-topics"
subject: "math"
grade: 11
chapterNumber: 10
title: "Chuyên đề học tập Toán 11"
gdpt2018Textbooks:
  kntt: "Sách Chuyên đề học tập Toán 11 (Chuyên đề 1: Phép biến hình trong mặt phẳng; Chuyên đề 2: Làm quen với một vài khái niệm của Lý thuyết đồ thị; Chuyên đề 3: Một số yếu tố vẽ kĩ thuật)"
  ctst: "Sách Chuyên đề học tập Toán 11 (Chuyên đề 1: Phép biến hình trong mặt phẳng; Chuyên đề 2: Làm quen với một vài khái niệm của Lý thuyết đồ thị; Chuyên đề 3: Một số yếu tố vẽ kĩ thuật)"
  cd: "Sách Chuyên đề học tập Toán 11 (Chuyên đề 1: Phép biến hình trong mặt phẳng; Chuyên đề 2: Làm quen với một vài khái niệm của Lý thuyết đồ thị; Chuyên đề 3: Một số yếu tố vẽ kĩ thuật)"
examWeight:
  thpt: "0% đến 2% trực tiếp (Chuyên đề 35 tiết không nằm trong lõi bắt buộc thi Tốt nghiệp THPT chung, nhưng tư duy Phép biến hình và Lý thuyết đồ thị xuất hiện khá thường xuyên trong câu vận dụng thực tế của ĐGNL và câu hỏi tối ưu hóa đường đi)"
  hsa: "4% đến 6% (tập trung ở Phép biến hình tọa độ Oxy và bài toán đường đi trên đồ thị)"
  vact: "2% đến 4%"
  tsa: "6% đến 10% (rất chuộng bài toán Lý thuyết đồ thị, đường đi ngắn nhất, chu trình Euler/Hamilton và hình chiếu vật thể 3D)"
estimatedStudyHours: 24
prerequisites:
  - "math-10-ch07-oxy-coordinate-geometry"
  - "math-11-ch05-parallel-relations-in-space"
unlocks:
  - "informatics-11-graph-algorithms"
  - "technology-10-11-technical-drawing"
  - "math-12-ch10-elective-topics"
---

# Chương 10. Chuyên đề học tập Toán 11

## 1. Bắt đầu nhẹ nhàng: Vì sao chuyên đề này vừa thực tế vừa thú vị?

Trước tiên em hãy yên tâm một điều: đây là **cụm Chuyên đề học tập tự chọn (35 tiết)** dành cho học sinh định hướng Tự nhiên, Kỹ thuật hoặc Công nghệ, tách riêng khỏi 105 tiết cốt lõi của đề thi Tốt nghiệp THPT. Nếu em đang theo học phần này hoặc chuẩn bị cho kỳ thi Đánh giá tư duy (TSA), Đánh giá năng lực (HSA, V-ACT), tin vui là cả ba chuyên đề đều rất gần gũi với những thứ em dùng hàng ngày trên điện thoại và ngoài đời sống.

Em có thể hình dung gọn ba chuyên đề qua ba hình ảnh rất đời thường:

- **Chuyên đề 1 (Phép biến hình trong mặt phẳng)** giống hệt thanh công cụ trên phần mềm chỉnh sửa ảnh: kéo dịch chuyển ảnh sang chỗ khác (**tịnh tiến**), lật gương đối xứng (**đối xứng trục, đối xứng tâm**), xoay ảnh một góc (**phép quay**), và kéo góc phóng to hoặc thu nhỏ đúng tỉ lệ (**phép vị tự, phép đồng dạng**).
- **Chuyên đề 2 (Lý thuyết đồ thị)** giống như sơ đồ tuyến tàu điện ngầm hay ứng dụng chỉ đường GPS: bỏ qua hình dạng ngoằn ngoèo hay kích thước thật, chỉ giữ lại các ga tàu (**đỉnh**), đường ray nối giữa hai ga (**cạnh**) và thời gian chạy trên từng đoạn (**trọng số**). Nhờ mô hình này, từ bài toán 7 cây cầu thành phố Königsberg năm 1736 đến lộ trình giao hàng ngắn nhất của shipper (thuật toán Dijkstra) đều quy về một mạng lưới nút và cạnh rất gọn.
- **Chuyên đề 3 (Một số yếu tố vẽ kĩ thuật)** giống như chụp ảnh một chi tiết máy từ $3$ góc cố định (nhìn thẳng từ trước, từ trên xuống, từ bên trái sang) rồi đặt cạnh nhau thẳng hàng để người thợ đọc đúng từng milimét, kèm thêm một hình nhìn chéo $3$ chiều (**hình chiếu trục đo**) để thấy ngay dáng thật của vật thể.

Đi hết bốn thẻ dạng bài dưới đây, em sẽ thấy phần chuyên đề này không hề khô khan mà chính là cây cầu nối Toán học với Đồ họa, Tin học và Kỹ thuật.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách KNTT, CTST và Cánh diều đều bám sát chính xác 3 chuyên đề cùng thời lượng 35 tiết theo quy định của Bộ GD&ĐT, chỉ khác nhẹ cách gộp bài:

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Chuyên đề 1 (Phép biến hình) | Tách chi tiết thành 7 bài nhỏ (mỗi phép biến hình một bài riêng, dễ tra cứu công thức tọa độ). | Gộp thành 4 bài lớn (Phép dời hình, Phép vị tự, Phép đồng dạng và Ứng dụng nghệ thuật đối xứng). | Gộp gọn thành 3 đến 4 bài, nhấn mạnh biểu thức tọa độ trong mặt phẳng $Oxy$. |
| Chuyên đề 2 (Lý thuyết đồ thị) | Trình bày bảng dán nhãn Dijkstra từng bước rất chi tiết, kèm bài toán Người đưa thư Trung Hoa và Người du lịch (TSP). | Minh họa mạnh mạng giao thông, mạng máy tính và thuật toán tìm chu trình Euler. | Đi thẳng vào định lý bậc chẵn lẻ Euler, điều kiện đủ Hamilton và bảng nhãn ngắn gọn cho Dijkstra. |
| Chuyên đề 3 (Vẽ kĩ thuật) | Tập trung vào hình chiếu vuông góc khối đa diện, khối tròn xoay và 2 loại hình chiếu trục đo TCVN. | Gắn với mô hình vật thể kiến trúc thực tế và chi tiết có rãnh khoét, lỗ rỗng. | Nối trực tiếp từ Phép chiếu song song sang hệ số biến dạng $p, q, r$ và kích thước bản vẽ. |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ bên dưới tập trung vào một mạch tư duy cốt lõi của 3 chuyên đề. Em hãy đọc phần gốc vấn đề để nắm quy luật tự kiểm tra trong vài giây thay vì học vẹt công thức.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Phép biến hình trong mặt phẳng Oxy" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mọi phép biến hình chỉ làm một việc: nhận vào điểm cũ $M(x; y)$ và trả ra điểm mới $M'(x'; y')$.
- Các **phép dời hình** (tịnh tiến, đối xứng trục, đối xứng tâm, quay) luôn bảo toàn khoảng cách và kích thước, nên biến đoạn thẳng $AB$ thành $A'B' = AB$, biến đường tròn bán kính $R$ thành đường tròn có bán kính giữ nguyên bằng $R$.
- **Phép vị tự** $V_{(I, k)}$ phóng đại khoảng cách từ tâm $I$ lên $|k|$ lần ($\overrightarrow{IM'} = k\overrightarrow{IM}$), nên biến đường tròn bán kính $R$ thành đường tròn bán kính $|k|R$ và làm diện tích nhân lên $k^2$ lần.
- Đừng học vẹt công thức phép quay $Q_{(O, 90^\circ)}$ hay $Q_{(O, -90^\circ)}$ vì rất dễ đảo nhầm dấu trừ. Chỉ cần nhắm mắt hình dung điểm đơn vị $A(1; 0)$ trên trục $Ox$: quay $+90^\circ$ (ngược chiều kim đồng hồ) nó bay lên $B(0; 1) = (-y; x)$, còn quay $-90^\circ$ (cùng chiều kim đồng hồ) nó rơi xuống $C(0; -1) = (y; -x)$. Mất đúng 2 giây kiểm tra là không bao giờ nhầm!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong mặt phẳng $Oxy$, cho điểm $M(2; -3)$ và vectơ $\vec{v} = (1; 4)$.
1. Tìm tọa độ ảnh $M_1$ của $M$ qua phép tịnh tiến $T_{\vec{v}}$.
2. Tìm tọa độ ảnh $M_2$ của $M$ qua phép quay $Q_{(O, 90^\circ)}$.

:::step-walkthrough
::step{number="1" title="Thực hiện phép tịnh tiến bằng cách cộng tọa độ vectơ"}
Với $T_{\vec{v}}$, ta cộng trực tiếp tọa độ của $\vec{v}$ vào $M$:
$$M_1 = (2 + 1; -3 + 4) = (3; 1).$$
::
::step{number="2" title="Áp dụng quy tắc quay +90 độ đã kiểm chứng bằng điểm (1; 0)"}
Phép quay $Q_{(O, 90^\circ)}$ biến $(x; y) \mapsto (-y; x)$.
Thay $x = 2, y = -3$: $M_2 = (-(-3); 2) = (3; 2)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong mặt phẳng $Oxy$, tìm phương trình đường tròn $(C')$ là ảnh của đường tròn $(C): (x - 1)^2 + (y + 2)^2 = 4$ qua phép vị tự tâm $I(3; 1)$ tỉ số $k = -2$.

:::step-walkthrough
::step{number="1" title="Tìm tâm mới của đường tròn ảnh"}
Đường tròn $(C)$ có tâm $A(1; -2)$ và bán kính $R = \sqrt{4} = 2$.
Ảnh $A'(x'; y')$ của tâm $A$ qua $V_{(I, -2)}$ thỏa $\overrightarrow{IA'} = -2\overrightarrow{IA}$:
$$\begin{cases} x' - 3 = -2(1 - 3) = 4 \\ y' - 1 = -2(-2 - 1) = 6 \end{cases} \implies \begin{cases} x' = 7 \\ y' = 7 \end{cases} \implies A'(7; 7).$$
::
::step{number="2" title="Tính bán kính mới bằng giá trị tuyệt đối của k"}
Bán kính ảnh là $R' = |k|\cdot R = |-2|\cdot 2 = 4$.
Vậy phương trình đường tròn ảnh là $(C'): (x - 7)^2 + (y - 7)^2 = 16$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao bán kính mới là |k|R mà diện tích hình ảnh nhân lên k^2?"}
Khi tỉ số vị tự âm ($k = -2$), điểm ảnh nằm ngược phía qua tâm vị tự $I$ nhưng độ dài đoạn thẳng vẫn luôn dương nên bán kính gấp $|-2| = 2$ lần. Chiều dài và chiều rộng của một hình đều tăng gấp $|k|$ lần, nên diện tích tăng gấp $|k|\cdot |k| = k^2$ lần (ví dụ với $k = -3$, tam giác diện tích $4$ biến thành tam giác diện tích $(-3)^2 \cdot 4 = 36$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong mặt phẳng $Oxy$, cho đường thẳng $d: 2x - y + 3 = 0$. Tìm phương trình đường thẳng $d'$ là ảnh của $d$ qua phép đồng dạng có được bằng cách thực hiện liên tiếp phép quay $Q_{(O, 90^\circ)}$ rồi đến phép tịnh tiến theo vectơ $\vec{v} = (1; -2)$ (ký hiệu $T_{\vec{v}} \circ Q_{(O, 90^\circ)}$). Nếu đảo ngược thứ tự hai phép biến hình trên thì ảnh thu được có giống nhau không?

:::method-compare
::method-tab{title="Góc nhìn 1: Lấy 2 điểm trên d rồi đi qua từng bước"}
Chọn hai điểm đẹp trên $d$: $A(0; 3)$ và $B(-1; 1)$.
- Bước 1 (Quay $Q_{(O, 90^\circ)}: (x; y) \mapsto (-y; x)$): $A_1(-3; 0)$, $B_1(-1; -1)$.
- Bước 2 (Tịnh tiến $T_{\vec{v}}$ với $\vec{v} = (1; -2)$): $A'(-2; -2)$, $B'(0; -3)$.
Đường thẳng $d'$ đi qua $A'(-2; -2)$ và $B'(0; -3)$ có vectơ chỉ phương $\overrightarrow{A'B'} = (2; -1)$, suy ra vectơ pháp tuyến $\vec{n} = (1; 2)$.
Phương trình $d'$: $1(x - 0) + 2(y + 3) = 0 \Leftrightarrow x + 2y + 6 = 0$.
::
::method-tab{title="Góc nhìn 2: Dùng biểu thức thế ngược tọa độ và kiểm tra giao hoán"}
Gọi $M'(x'; y')$ là ảnh của $M(x; y) \in d$ qua $Q_{(O, 90^\circ)}$ rồi $T_{\vec{v}}$:
$$(x; y) \xrightarrow{Q} (-y; x) \xrightarrow{T_{\vec{v}}} (-y + 1; x - 2) = (x'; y').$$
Rút $x, y$ theo $x', y'$: $x = y' + 2$ và $y = 1 - x'$. Thay vào $2x - y + 3 = 0$:
$$2(y' + 2) - (1 - x') + 3 = 0 \Leftrightarrow x' + 2y' + 6 = 0.$$
Nếu làm ngược lại ($T_{\vec{v}}$ trước rồi $Q_{(O, 90^\circ)}$ sau): $(x; y) \to (x+1; y-2) \to (2-y; x+1) = (x''; y'')$, rút ra $x = y'' - 1, y = 2 - x''$, thay vào $d$ được $x'' + 2y'' - 1 = 0 \neq x + 2y + 6 = 0$. Khẳng định phép biến hình nói chung **không giao hoán**!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Bậc đỉnh, định lý bắt tay và Euler, Hamilton" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đồ thị chỉ quan tâm đến hai câu hỏi: "có bao nhiêu điểm (**đỉnh**) và điểm nào nối với điểm nào (**cạnh**)?".
- Vì mỗi cạnh nối đúng $2$ đầu mút, nên khi đếm số đầu cạnh chạm vào tất cả các đỉnh (gọi là tổng bậc $\sum \deg(v)$), mỗi cạnh được đếm đúng $2$ lần:
  $$\sum_{v \in V} \deg(v) = 2|E|.$$
  Từ đây suy ngay ra hai hệ quả bất di bất dịch: tổng bậc mọi đỉnh luôn là số chẵn, và số đỉnh có bậc lẻ luôn phải chẵn (như $0, 2, 4,\dots$).
- Muốn vẽ một nét liền đi qua hết mọi **cạnh** đúng $1$ lần (**Euler**) trên một đồ thị liên thông: cứ mỗi lần bút đi xuyên qua một đỉnh trung gian, em đi vào $1$ cạnh và đi ra $1$ cạnh, tức là dùng hết $2$ cạnh tại đỉnh đó. Vì thế mọi đỉnh nằm giữa đường đi đều phải có **bậc chẵn**! Nếu đồ thị không có đỉnh bậc lẻ nào thì xuất phát ở đâu cũng quay về đúng chỗ đó (**chu trình Euler**); nếu có đúng $2$ đỉnh bậc lẻ thì em bắt buộc phải xuất phát ở một đỉnh bậc lẻ và kết thúc ở đỉnh bậc lẻ còn lại (**đường đi Euler**). Còn **Hamilton** là hành trình đi qua mỗi **đỉnh** đúng $1$ lần.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.**
1. Một giải cờ vua có $8$ kỳ thủ thi đấu vòng tròn một lượt (hai kỳ thủ bất kỳ gặp nhau đúng $1$ ván). Hỏi có tất cả bao nhiêu ván đấu?
2. Có thể vẽ được một đơn đồ thị vô hướng có $5$ đỉnh mà bậc các đỉnh lần lượt là $4, 3, 3, 2, 1$ hay không?

:::step-walkthrough
::step{number="1" title="Tính tổng số cạnh bằng định lý bắt tay"}
Mỗi kỳ thủ đấu với $7$ người còn lại nên có bậc $\deg(v) = 7$. Tổng bậc của $8$ đỉnh là $8 \cdot 7 = 56$.
Theo định lý bắt tay $2|E| = 56 \implies |E| = 28$ ván đấu.
::
::step{number="2" title="Kiểm tra tính chẵn của tổng bậc"}
Tổng bậc của dãy $(4, 3, 3, 2, 1)$ là $4 + 3 + 3 + 2 + 1 = 13$, là số lẻ (hoặc thấy có $3$ đỉnh bậc lẻ là $3, 3, 1$). Theo định lý bắt tay, tổng bậc phải là số chẵn nên **không tồn tại** đồ thị nào như vậy.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho đồ thị vô hướng liên thông gồm $5$ đỉnh $A, B, C, D, E$ và $8$ cạnh: $AB, AC, BC, BD, CD, CE, DE, BE$. Xét xem đồ thị có chu trình Euler hoặc đường đi Euler hay không; nếu có, hãy chỉ ra một hành trình hợp lệ.

:::step-walkthrough
::step{number="1" title="Đếm bậc từng đỉnh và kiểm chứng tổng bậc"}
Liệt kê số cạnh nối tại từng đỉnh:
$$\deg(A) = 2, \quad \deg(B) = 4, \quad \deg(C) = 4, \quad \deg(D) = 3, \quad \deg(E) = 3.$$
Tổng bậc bằng $2 + 4 + 4 + 3 + 3 = 16 = 2 \times 8$ (khớp đúng $8$ cạnh).
::
::step{number="2" title="Kết luận điều kiện Euler và dựng nét vẽ liền"}
Vì đồ thị liên thông và có **đúng $2$ đỉnh bậc lẻ** là $D$ và $E$:
- Không tồn tại chu trình Euler (vì còn đỉnh bậc lẻ).
- Tồn tại đường đi Euler, bắt buộc xuất phát tại $D$ và kết thúc tại $E$ (hoặc ngược lại). Một đường đi qua hết đúng $8$ cạnh là:
$$D \to B \to A \to C \to B \to E \to C \to D \to E.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một nhân viên giao hàng cần xuất phát từ kho $A$, đi thăm đúng một lần qua tất cả các điểm giao hàng $B, C, D$ rồi quay về $A$ (bài toán Người du lịch TSP tìm chu trình Hamilton ngắn nhất). Biết thời gian di chuyển (tính bằng phút) giữa các điểm là: $AB = 2$, $AC = 5$, $AD = 7$, $BC = 3$, $BD = 4$, $CD = 6$. Hãy tìm hành trình có tổng thời gian nhỏ nhất.

:::method-compare
::method-tab{title="Góc nhìn 1: Liệt kê các chu trình Hamilton xuất phát từ A"}
Vì đồ thị có $4$ đỉnh đầy đủ và hành trình khép kín đi theo hai chiều ngược nhau có cùng tổng thời gian, chỉ có $3$ chu trình phân biệt (không tính chiều đảo ngược):
- $A \to B \to C \to D \to A$: $2 + 3 + 6 + 7 = 18$ phút.
- $A \to B \to D \to C \to A$: $2 + 4 + 6 + 5 = 17$ phút.
- $A \to C \to B \to D \to A$: $5 + 3 + 4 + 7 = 19$ phút.
Vậy hành trình tối ưu là $A \to B \to D \to C \to A$ (hoặc chiều ngược lại $A \to C \to D \to B \to A$) với tổng thời gian **$17$ phút**.
::
::method-tab{title="Góc nhìn 2: Phân tích bẫy tham lam ở cạnh nhỏ nhất"}
Nếu dùng lối nghĩ tham lam tại $A$ chọn cạnh nhỏ nhất $AB = 2$, tới $B$ chọn cạnh nhỏ nhất còn lại $BC = 3$, rồi bắt buộc đi $C \to D \to A$ ($6 + 7$), ta thu được $18$ phút (không tối ưu!).
Nguyên nhân là ở chặng cuối bị ép đi cạnh rất dài $DA = 7$. Khi đi $A \to B \to D \to C \to A$, ta chấp nhận bỏ cạnh $BC = 3$ để đi $BD = 4$ nhằm né được cạnh đắt nhất $AD = 7$, thay bằng $AC = 5$, nên tổng giảm xuống còn $17$ phút.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Tìm đường đi ngắn nhất bằng thuật toán Dijkstra" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi tìm đường đi ngắn nhất từ $A$ đến $E$ trên bản đồ có nhiều ngã tư và thời gian di chuyển không âm, đừng vội chọn đại con đường nhìn có vẻ ngắn ở bước đầu tiên (bẫy tham lam). Thuật toán Dijkstra giải bài toán này chắc chắn 100% nhờ nguyên lý **"vết dầu loang"**:
- Ở mỗi bước, trong số các đỉnh chưa chốt, ta luôn chọn đỉnh có tổng khoảng cách tạm thời từ $A$ **nhỏ nhất** để chốt vĩnh viễn (vì mọi cạnh đều dương hoặc không âm, nên không thể có đường vòng qua một đỉnh xa hơn mà lại quay về gần hơn được!).
- Từ đỉnh vừa chốt đó, kiểm tra các đỉnh kề xem nếu đi qua nó có ngắn hơn nhãn cũ không; nếu ngắn hơn thì cập nhật nhãn mới `(khoảng cách mới, đỉnh trước)`.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho đồ thị $4$ đỉnh $A, B, C, D$ với trọng số các cạnh là $AB = 3$, $AC = 1$, $CB = 1$, $BD = 2$, $CD = 5$. Tìm độ dài đường đi ngắn nhất từ $A$ đến $D$ bằng cách cập nhật nhãn từ $A$.

:::step-walkthrough
::step{number="1" title="Khởi tạo từ A và chốt đỉnh gần nhất C"}
Từ $A(0)$, hai đỉnh kề nhận nhãn $B(3, A)$ và $C(1, A)$. Đỉnh nhỏ nhất chưa chốt là $C(1)$, chốt $C$.
::
::step{number="2" title="Cập nhật từ C rồi chốt tiếp sang B và D"}
Từ $C(1)$, đi sang $B$ có tổng $1 + 1 = 2 < 3$, nên cập nhật $B(2, C)$; đi sang $D$ được $1 + 5 = 6 \implies D(6, C)$.
Tiếp theo chốt $B(2)$: từ $B$ đi sang $D$ được $2 + 2 = 4 < 6$, cập nhật $D(4, B)$ rồi chốt $D(4)$.
Đường đi ngắn nhất là $A \to C \to B \to D$ dài $4$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho đồ thị vô hướng gồm $5$ đỉnh $A, B, C, D, E$ với $8$ cạnh có trọng số: $AB = 4$, $AC = 2$, $BC = 3$, $BD = 4$, $CD = 7$, $CE = 11$, $DE = 2$, $BE = 8$. Tìm đường đi ngắn nhất và độ dài ngắn nhất từ $A$ đến $E$.

:::step-walkthrough
::step{number="1" title="Lập bảng nhãn Dijkstra qua 4 bước chốt"}
Ký hiệu nhãn `(khoảng cách, đỉnh trước)`, dấu `*` đánh dấu đỉnh vừa chốt cố định:

| Bước | Tập đỉnh đã chốt | $A$ | $B$ | $C$ | $D$ | $E$ |
| --- | --- | --- | --- | --- | --- | --- |
| Khởi tạo | $\emptyset$ | **(0, -)\*** | $(\infty, -)$ | $(\infty, -)$ | $(\infty, -)$ | $(\infty, -)$ |
| Bước 1 (chốt $A = 0$) | $\{A\}$ | chốt | $(4, A)$ | **(2, A)\*** | $(\infty, -)$ | $(\infty, -)$ |
| Bước 2 (chốt $C = 2$) | $\{A, C\}$ | chốt | **(4, A)\*** | chốt | $(9, C)$ | $(13, C)$ |
| Bước 3 (chốt $B = 4$) | $\{A, C, B\}$ | chốt | chốt | chốt | **(8, B)\*** | $(12, B)$ |
| Bước 4 (chốt $D = 8$) | $\{A, C, B, D\}$ | chốt | chốt | chốt | chốt | **(10, D)\*** |
::
::step{number="2" title="Đọc các bước cập nhật tinh tế và truy ngược đường đi"}
- Ở Bước 2: từ $C(2)$ đi qua $B$ dài $2 + 3 = 5 > 4$, nên nhãn của $B$ **giữ nguyên** là $(4, A)$ chứ không đổi!
- Ở Bước 3: từ $B(4)$ qua $D$ dài $4 + 4 = 8 < 9$, nên cập nhật $D(8, B)$; qua $E$ dài $4 + 8 = 12 < 13$, cập nhật $E(12, B)$.
- Ở Bước 4: từ $D(8)$ qua $E$ dài $8 + 2 = 10 < 12$, cập nhật $E(10, D)$.
Truy ngược $E \leftarrow D \leftarrow B \leftarrow A$: đường đi ngắn nhất là **$A \to B \to D \to E$**, độ dài **$10$**.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trên mạng lưới $5$ đỉnh ở Ví dụ 2, tuyến đường $BC$ được mở rộng nên trọng số giảm từ $3$ xuống còn **$1$** (các cạnh khác giữ nguyên: $AB = 4, AC = 2, BD = 4, CD = 7, CE = 11, DE = 2, BE = 8$). Hãy tìm lại đường đi ngắn nhất từ $A$ đến $E$ và độ dài mới.

:::method-compare
::method-tab{title="Góc nhìn 1: Chạy lại bảng nhãn Dijkstra"}
- Bước 1 (chốt $A = 0$): $B(4, A)$, $C(2, A)^*$.
- Bước 2 (chốt $C = 2$): từ $C$ qua $B$ có tổng $2 + 1 = 3 < 4$, nên cập nhật $B(3, C)^*$; đồng thời $D(9, C)$, $E(13, C)$.
- Bước 3 (chốt $B = 3$): từ $B$ qua $D$ dài $3 + 4 = 7 < 9 \Rightarrow D(7, B)^*$; qua $E$ dài $3 + 8 = 11 < 13 \Rightarrow E(11, B)$.
- Bước 4 (chốt $D = 7$): từ $D$ qua $E$ dài $7 + 2 = 9 < 11 \Rightarrow E(9, D)^*$.
Truy ngược được hành trình mới là **$A \to C \to B \to D \to E$** với độ dài **$9$** (tốt hơn đường cũ $10$).
::
::method-tab{title="Góc nhìn 2: Cắt nhánh bằng cận trên trong trắc nghiệm nhanh"}
Nhìn nhanh lộ trình $A \to C \to B \to D \to E$ cho tổng $2 + 1 + 4 + 2 = 9$. Đặt cận trên $U = 9$.
Mọi cạnh có trọng số $\ge 9$ (như $CE = 11$) bị loại ngay.
Để vào đích $E$ chỉ có hai cửa $BE = 8$ hoặc $DE = 2$:
- Nếu đi qua $BE = 8$, vì đường từ $A$ đến $B$ dài ít nhất $\min(4, 2 + 1) = 3$, tổng sẽ ít nhất $3 + 8 = 11 > 9$ (loại ngay cửa $BE$).
- Bắt buộc vào $E$ qua $DE = 2$, quy về tìm đường ngắn nhất từ $A$ tới $D$ (cần $< 7$ nếu muốn phá kỷ lục $9$). Khoảng cách ngắn nhất tới $D$ là $A \to C \to B \to D = 7$. Chốt ngay đáp án $9$ trong 15 giây!
::
:::

::::

::::problem-type-tab{title="Dạng 4: Hình chiếu vuông góc và hình chiếu trục đo trong vẽ kĩ thuật" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Bản vẽ kĩ thuật dùng quy ước cực kỳ chặt chẽ để không ai hiểu nhầm hình khối:
1. **Ba hình chiếu vuông góc (phương pháp chiếu góc thứ nhất):** Hình chiếu **đứng** (nhìn từ trước) đặt ở góc trên bên trái; hình chiếu **bằng** (nhìn từ trên xuống) đặt thẳng ngay bên dưới để khớp chiều dài; hình chiếu **cạnh** (nhìn từ trái sang) đặt ngang bên phải hình chiếu đứng để khớp chiều cao. Mọi cạnh bị khuất phía sau mặt nhìn đều phải vẽ bằng **nét đứt**.
2. **Hình chiếu trục đo:**
   - **Vuông góc đều:** Ba trục $O'X', O'Y', O'Z'$ lệch nhau đều $120^\circ$, cả ba hệ số biến dạng $p = q = r = 1$ (kích thước vẽ bằng $100\%$ kích thước thật).
   - **Xiên góc cân:** $\widehat{X'O'Z'} = 90^\circ$, $\widehat{X'O'Y'} = \widehat{Y'O'Z'} = 135^\circ$, hệ số biến dạng $p = r = 1$ nhưng **$q = 0{,}5$** (đoạn song song với trục $O'Y'$ chỉ vẽ dài bằng một nửa kích thước thật!).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một khối hộp chữ nhật có kích thước thật là dài $60\text{ mm}$ (theo trục $OX$), rộng $40\text{ mm}$ (theo trục $OY$) và cao $30\text{ mm}$ (theo trục $OZ$). Hãy xác định kích thước vẽ theo ba trục trên:
1. Hình chiếu trục đo vuông góc đều.
2. Hình chiếu trục đo xiên góc cân.

:::step-walkthrough
::step{number="1" title="Tính kích thước trên hình chiếu trục đo vuông góc đều"}
Vì $p = q = r = 1$, kích thước vẽ giữ nguyên so với kích thước thật: dài $60\text{ mm}$, rộng $40\text{ mm}$, cao $30\text{ mm}$.
::
::step{number="2" title="Tính kích thước trên hình chiếu trục đo xiên góc cân"}
Vì $p = r = 1$ và $q = 0{,}5$: chiều dài theo $O'X'$ là $60\text{ mm}$, chiều cao theo $O'Z'$ là $30\text{ mm}$, còn chiều rộng theo $O'Y'$ phải nhân với $0{,}5$: $40 \cdot 0{,}5 = 20\text{ mm}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một khối hộp dài $60\text{ mm}$, rộng $40\text{ mm}$, cao $40\text{ mm}$ được phay một rãnh hình hộp ở chính giữa mặt trên theo phương chiều rộng (rãnh rộng $20\text{ mm}$, sâu $15\text{ mm}$). Trên ba hình chiếu đứng (nhìn theo phương chiều rộng), bằng (nhìn từ trên xuống) và cạnh (nhìn từ trái sang), đường nét biểu diễn đáy rãnh là nét liền hay nét đứt?

:::step-walkthrough
::step{number="1" title="Phân tích hướng nhìn trên hình chiếu đứng và hình chiếu bằng"}
- Khi nhìn thẳng từ trước (hình chiếu đứng): rãnh khoét lộ thiên ngay trên đỉnh hình chữ nhật $60 \times 40$, thấy rõ vệt lõm sâu $15\text{ mm}$, nên toàn bộ viền rãnh vẽ bằng **nét liền đậm**.
- Khi nhìn thẳng từ trên xuống (hình chiếu bằng): hai mép miệng rãnh hiện rõ hai đường thẳng song song bằng **nét liền đậm** chia hình chữ nhật $60 \times 40$ thành ba phần bằng nhau ($20 - 20 - 20\text{ mm}$).
::
::step{number="2" title="Phân tích hướng nhìn bị che khuất trên hình chiếu cạnh"}
Khi nhìn từ bên trái sang (hình chiếu cạnh): vách ngoài cao $40\text{ mm}$ che hoàn toàn đáy rãnh nằm sâu ở giữa khối ở độ cao $40 - 15 = 25\text{ mm}$. Vì vậy, trên hình chiếu cạnh, đáy rãnh ở độ cao $25\text{ mm}$ bắt buộc phải vẽ bằng **nét đứt** nằm ngang!
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một chi tiết cơ khí bằng nhôm có hình dáng ban đầu là khối hộp chữ nhật dài $60\text{ mm}$, rộng $40\text{ mm}$, cao $40\text{ mm}$. Từ $3$ hình chiếu vuông góc đọc được các phần gia công như sau: góc trên bên phải bị cắt bậc mất một phần có chiều dài $20\text{ mm}$, rộng hết $40\text{ mm}$, cao $15\text{ mm}$; đồng thời ở phần bậc thấp còn lại (cao $25\text{ mm}$), khoan một lỗ trụ tròn đứng xuyên suốt từ trên xuống dưới có đường kính $16\text{ mm}$. Tính thể tích phần nhôm còn lại của chi tiết (làm tròn đến hàng đơn vị $\text{mm}^3$, lấy $\pi \approx 3{,}1416$).

:::method-compare
::method-tab{title="Góc nhìn 1: Lấy khối hộp nguyên trừ phần cắt bậc và lỗ trụ"}
- Thể tích khối hộp ban đầu: $V_0 = 60 \cdot 40 \cdot 40 = 96\,000\text{ mm}^3$.
- Thể tích phần cắt bậc hình hộp ở góc trên phải: $V_{\text{cắt}} = 20 \cdot 40 \cdot 15 = 12\,000\text{ mm}^3$.
- Lỗ trụ khoan xuyên suốt phần bậc thấp có bán kính $R = \frac{16}{2} = 8\text{ mm}$ và chiều cao đúng bằng chiều cao phần bậc thấp $h = 40 - 15 = 25\text{ mm}$:
  $$V_{\text{trụ}} = \pi R^2 h = \pi \cdot 8^2 \cdot 25 = 1600\pi \approx 5\,027\text{ mm}^3.$$
Thể tích nhôm còn lại:
$$V = 96\,000 - 12\,000 - 1600\pi = 84\,000 - 1600\pi \approx 78\,973\text{ mm}^3.$$
::
::method-tab{title="Góc nhìn 2: Tách hai khối đứng từ mặt cắt hình chiếu đứng"}
Nhìn vào hình chiếu đứng, phần mặt cắt hình chữ L ngược gồm hai khối hộp đứng:
- Khối cao bên trái (dài $40$, rộng $40$, cao $40$): $V_1 = 40 \cdot 40 \cdot 40 = 64\,000\text{ mm}^3$.
- Khối thấp bên phải (dài $20$, rộng $40$, cao $25$): $V_2 = 20 \cdot 40 \cdot 25 = 20\,000\text{ mm}^3$.
Tổng trước khi khoan lỗ trụ: $V_1 + V_2 = 84\,000\text{ mm}^3$.
Trừ đi thể tích lỗ trụ khoan xuyên khối bên phải ($1600\pi \approx 5\,027\text{ mm}^3$), ta thu được đúng $78\,973\text{ mm}^3$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Cả ba chuyên đề đều có những chi tiết nhỏ rất hay bị đánh tráo trong câu hỏi trắc nghiệm Đúng/Sai và đề thi TSA. Em hãy rà lại bốn điểm sau:

::trap-alert{title="Vướng 1: Nhầm điều kiện Euler (cạnh) với Hamilton (đỉnh), và quên tính liên thông"}
Định lý mọi đỉnh đều bậc chẵn là điều kiện của chu trình **Euler** (đi hết mọi cạnh), hoàn toàn không phải Hamilton (đi hết mọi đỉnh): hai hình tam giác dính chung 1 đỉnh có mọi đỉnh bậc chẵn ($2, 2, 4, 2, 2$) nhưng không thể đi qua đỉnh chung đúng $1$ lần để tạo chu trình Hamilton. Tương tự, đồ thị có $2$ đỉnh bậc lẻ thì đường đi Euler **bắt buộc** phải đi từ một đỉnh bậc lẻ tới đỉnh bậc lẻ kia, và đồ thị gồm $2$ hình tam giác tách rời tuy mọi đỉnh đều bậc $2$ nhưng **không liên thông** nên không có chu trình Euler.
::

::trap-alert{title="Vướng 2: Đảo dấu phép quay 90 độ, quên trị tuyệt đối bán kính và sai thứ tự hợp thành"}
Nhiều bạn hay lẫn $Q_{(O, 90^\circ)}(x; y) = (-y; x)$ với $Q_{(O, -90^\circ)}(x; y) = (y; -x)$. Quy tắc kiểm tra trong 2 giây: thử quay điểm $(1; 0)$ ngược chiều kim đồng hồ $+90^\circ$ phải lên $(0; 1) = (-y; x)$. Với phép vị tự tỉ số $k < 0$, nhớ bán kính ảnh là $|k|R > 0$ (không bao giờ âm). Và hợp thành $F_2 \circ F_1$ luôn thực hiện $F_1$ trước rồi $F_2$ sau.
::

::trap-alert{title="Vướng 3: Chọn nhánh tham lam ở bước đầu trong thuật toán Dijkstra"}
Ở Ví dụ 2 Dạng 3, nếu từ $A$ thấy cạnh $AC = 2$ nhỏ hơn $AB = 4$ nên vội chọn đi qua $C$, em sẽ bị đẩy vào các đường $A \to C \to B \to D \to E = 11$ hoặc $A \to C \to D \to E = 11$, thua đường tối ưu $A \to B \to D \to E = 10$. Hãy kiên nhẫn chốt từng đỉnh nhỏ nhất trong bảng nhãn Dijkstra hoặc kiểm tra cận trên đầy đủ.
::

::trap-alert{title="Vướng 4: Quên hệ số q = 0,5 ở trục O'Y' và quên nét đứt cạnh khuất"}
Trên hình chiếu trục đo xiên góc cân, đoạn song song trục $OY$ dài $40\text{ mm}$ chỉ được vẽ bằng **$20\text{ mm}$** (vì $q = 0{,}5$), khác hoàn toàn hình chiếu trục đo vuông góc đều ($p = q = r = 1$). Còn trên $3$ hình chiếu vuông góc, cạnh hoặc mặt của rãnh khoét bị che bởi vách phía trước vẫn phải vẽ rõ bằng **nét đứt**.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ kiến trúc trình bày, đặc tả các khối đồ họa tương tác (`cs-graph`, `geo-transform-2d`, `tech-drawing-views`), ma trận kỳ thi và các điểm mù kỹ thuật cho đội ngũ Ahademy.

### Mẫu trình bày sư phạm tối ưu cho Chương 10

1. **Chuyên đề 1 (Phép biến hình):** Dùng mô hình **"Trước và Sau song song"** theo thẻ 4 bước: Hình ảnh trên lưới tọa độ $Oxy$ $\to$ Quy tắc thử nhanh 2 điểm cơ sở $(1; 0), (0; 1)$ $\to$ Biểu thức tọa độ $\to$ Bảng ảnh Đường thẳng và Đường tròn.
2. **Chuyên đề 2 (Lý thuyết đồ thị):** Tách bạch 3 khung trực quan: (a) Thẻ Bắt tay và Bậc đỉnh (tô màu đỏ đỉnh bậc lẻ, xanh đỉnh bậc chẵn); (b) Bảng 2 cột đối chiếu Euler (Cạnh) vs Hamilton (Đỉnh); (c) Hoạt ảnh từng bước Dijkstra làm sáng đỉnh vừa chốt, cạnh cập nhật nhãn và giữ nguyên bảng trạng thái.
3. **Chuyên đề 3 (Vẽ kĩ thuật):** Bố cục **"4 góc phần tư chuẩn TCVN"** (trên trái: Đứng; dưới trái: Bằng gióng thẳng dọc; trên phải: Cạnh gióng thẳng ngang; dưới phải: Khối 3D trục đo xoay được) với tương tác hover đồng bộ làm sáng mặt tương ứng trên cả 4 khung.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `cs-graph` đã có sẵn trong `packages/domain/src/stem-blocks.ts` hỗ trợ `directed`, `nodes(x, y)` và `edges` có `weight`. `math-2d`, `math-3d` vẽ tĩnh được một số hình cơ bản; `ComarkMarkdownRenderer` hỗ trợ bảng Dijkstra tĩnh.
  - Giới hạn thực tế: `cs-graph` chưa hỗ trợ tô màu nổi bật đỉnh/cạnh, chưa hiện huy hiệu bậc đỉnh `deg(v)`, chưa hỗ trợ chạy từng bước thuật toán Dijkstra/Euler (`steps`), và chưa vẽ được **đa cạnh cong (multigraph)** cho bài toán 7 cây cầu Königsberg. `math-2d` chưa hỗ trợ vẽ đường tròn, đa giác và hoạt ảnh biến hình. `math-3d` chưa hỗ trợ chế độ 3 hình chiếu vuông góc liên kết với hình chiếu trục đo.

- **Đặc tả nâng cấp `cs-graph` (hỗ trợ đa cạnh cong, bậc đỉnh và từng bước Dijkstra/Euler):**

````markdown
```cs-graph
{
  "directed": false,
  "showDegreeBadges": true,
  "algorithm": "dijkstra",
  "startNode": "A",
  "targetNode": "E",
  "nodes": [
    { "id": "A", "label": "A", "x": 40, "y": 100 },
    { "id": "B", "label": "B", "x": 140, "y": 40 },
    { "id": "C", "label": "C", "x": 140, "y": 160 },
    { "id": "D", "label": "D", "x": 240, "y": 50 },
    { "id": "E", "label": "E", "x": 300, "y": 120 }
  ],
  "edges": [
    { "from": "A", "to": "B", "weight": 4 },
    { "from": "A", "to": "C", "weight": 2 },
    { "from": "B", "to": "C", "weight": 3 },
    { "from": "B", "to": "D", "weight": 4 },
    { "from": "C", "to": "D", "weight": 7 },
    { "from": "C", "to": "E", "weight": 11 },
    { "from": "D", "to": "E", "weight": 2 },
    { "from": "B", "to": "E", "weight": 8 }
  ],
  "steps": [
    { "locked": ["A"], "labels": { "A": "0", "B": "4,A", "C": "2,A" }, "caption": "Khởi tạo tại A và cập nhật kề B, C." },
    { "locked": ["A", "C"], "labels": { "B": "4,A", "D": "9,C", "E": "13,C" }, "caption": "Chốt C(2). Đi C->B tổng 5 > 4 nên giữ B(4,A)." },
    { "locked": ["A", "C", "B"], "labels": { "D": "8,B", "E": "12,B" }, "caption": "Chốt B(4), cải thiện D xuống 8 và E xuống 12." },
    { "locked": ["A", "C", "B", "D", "E"], "highlightPath": ["A", "B", "D", "E"], "caption": "Chốt D(8) cập nhật E(10,D). Đường ngắn nhất dài 10." }
  ]
}
```
````

- **Đặc tả khối mới `geo-transform-2d`:**

````markdown
```geo-transform-2d
{
  "xDomain": [-6, 6],
  "yDomain": [-6, 6],
  "shape": {
    "kind": "polygon",
    "vertices": [[1, 1], [3, 1], [2, 3]],
    "labels": ["A", "B", "C"]
  },
  "transforms": [
    { "kind": "rotate", "center": [0, 0], "angleDeg": 90 },
    { "kind": "homothety", "center": [0, 0], "ratio": 1.5 }
  ],
  "showConstructionRays": true,
  "animateTransition": true
}
```
````

- **Đặc tả khối mới `tech-drawing-views`:**

````markdown
```tech-drawing-views
{
  "projectionStandard": "TCVN_first_angle",
  "axonometricMode": "isometric",
  "solidModel": "stepped_block_with_slot",
  "dimensionsMm": { "length": 60, "width": 40, "height": 40, "slotWidth": 20, "slotDepth": 15 },
  "showHiddenLines": true,
  "showAlignmentGuides": true,
  "interactiveFaceHighlight": true
}
```
````

### Liên kết đề thi chuẩn hóa và khung sinh bài tập tương tự

- **Các bộ sinh biến thể:**
  - Chuyên đề 1: Giữ một đường tròn $(C): (x - 1)^2 + (y + 2)^2 = 4$, xoay vòng 5 phép biến hình và thêm `whatIfTwist` đảo thứ tự hợp thành để kiểm chứng tính không giao hoán.
  - Chuyên đề 2: Tự động đổi trọng số 1 cạnh (như giảm $BC$ từ $3$ xuống $1$) để đổi đường đi ngắn nhất từ $10$ sang $9$, chống học thuộc đường đi.
  - Chuyên đề 3: Sinh 4 phương án chọn hình chiếu cạnh đúng (nhiễu 1 thiếu nét đứt; nhiễu 2 đổi nét đứt thành nét liền; nhiễu 3 sai chiều cao rãnh).

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Không thuộc lõi bắt buộc ra đề trực tiếp, nhưng tư duy tối ưu đường đi và đối xứng giúp xử lý bài toán thực tế Phần III. | 0% đến 2% trực tiếp (giá trị bổ trợ tư duy vận dụng cao). |
| ĐGNL HSA | Phép tịnh tiến/quay/vị tự trên $Oxy$, bài toán đếm đường đi và bậc đỉnh đồ thị. | 4% đến 6% (TH đến VD). |
| ĐGNL V-ACT | Tư duy logic mạng lưới kết nối, lịch trình giao hàng, đọc hình 3D từ hình chiếu phẳng. | 2% đến 4% (TH đến VD). |
| ĐGTD TSA | **Trọng điểm khai thác mạnh:** thuật toán Dijkstra, chu trình Euler/Hamilton (người đưa thư, người du lịch), đọc 3 hình chiếu vuông góc tính thể tích vật thể 3D. | 6% đến 10% (lợi thế cạnh tranh lớn cho thí sinh TSA). |

### Điểm mù kỹ thuật, UX và liên môn cần lưu ý

1. **Phân biệt rõ lộ trình lõi 105 tiết và `curriculumTrack: "elective_topic"` (35 tiết):** Schema `ConceptPack` trong `packages/domain/src/curriculum.ts` cần bổ sung cờ `curriculumTrack: "core" | "elective_topic"` và `textbookMapping: { kntt, ctst, cd }` để `StudentScheduleMachine` không trộn nhầm chuyên đề tự chọn vào lộ trình bắt buộc thi Tốt nghiệp THPT, nhưng tự động bật gợi ý cho thí sinh mục tiêu **TSA**.
2. **Tái sử dụng kho học liệu liên môn:** Chuyên đề 2 trùng khớp phần lớn với Tin học 11 (định hướng Khoa học máy tính), còn Chuyên đề 3 trùng khớp với Công nghệ 10-11 (Vẽ kĩ thuật cơ sở). Cần dùng chung các khối `cs-graph` và `tech-drawing-views` giữa ba môn Toán, Tin, Công nghệ.
3. **UX mobile cho bảng Dijkstra và bản vẽ 4 góc phần tư:** Ghim gọn hình đồ thị ở nửa trên màn hình và đặt thẻ bước Dijkstra trượt từng bước ở nửa dưới (`stepped card viewer`) thay vì để người dùng cuộn lên xuống trên điện thoại 375px.
4. **Dạng câu hỏi tương tác nhấp chọn cạnh trên đồ thị:** Nâng cấp `ExamQuestion` để hỗ trợ học sinh nhấp chọn trực tiếp chuỗi cạnh tạo đường đi Euler hoặc đường đi ngắn nhất trên `cs-graph` thay vì chỉ nhập một con số `10`.
