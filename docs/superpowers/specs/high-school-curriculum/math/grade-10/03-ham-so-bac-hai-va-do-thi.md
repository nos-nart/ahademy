---
topicId: "math-10-ch03-ham-so-bac-hai-va-do-thi"
subject: "math"
grade: 10
chapterNumber: 3
title: "Hàm số, hàm số bậc hai, dấu tam thức bậc hai và phương trình quy về bậc hai"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 2, Chương VI: Hàm số, đồ thị và ứng dụng (Bài 15, Bài 16, Bài 17, Bài 18)"
  ctst: "Toán 10, Tập 1, Chương III: Hàm số bậc hai và đồ thị (Bài 1, Bài 2) và Tập 2, Chương VII: Bất phương trình bậc hai một ẩn (Bài 1, Bài 2, Bài 3)"
  cd: "Toán 10, Tập 1, Chương III: Hàm số và đồ thị (Bài 1, Bài 2, Bài 3, Bài 4, Bài 5)"
examWeight:
  thptNational: "Nền tảng trực tiếp cho 35% đến 40% đề thi THPT (cực trị, đồng biến nghịch biến, tương giao đồ thị, bất phương trình mũ/logarit đặt ẩn phụ, bài toán tối ưu doanh thu và parabol thực tế trong Phần II và Phần III)"
  dgnl: "2 đến 3 câu trực tiếp về mô hình hóa parabol (cổng vòm, cầu treo, tối ưu lợi nhuận) và bất phương trình bậc hai chứa tham số trong HSA, V-ACT, TSA"
  schoolTests: "35% đến 45% đề thi giữa kỳ hoặc cuối kỳ (HK1 với CD, trải cả HK1 và HK2 với CTST, HK2 với KNTT)"
estimatedStudyHours:
  core: 16
  mastery: 26
prerequisites:
  - "math-10-ch01-menh-de-va-tap-hop"
  - "Đồ thị hàm số y = ax^2, công thức nghiệm phương trình bậc hai và định lí Vi-ét (Toán 9)"
unlocks:
  - "math-11-ham-so-luong-giac"
  - "math-11-ham-so-mu-va-logarit"
  - "math-12-khao-sat-ham-so-va-ung-dung-dao-ham"
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
---

# Chương 3: Hàm số, hàm số bậc hai, dấu tam thức bậc hai và phương trình quy về bậc hai

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu nhìn thấy chương này ghép cả hàm số, đồ thị parabol, dấu tam thức bậc hai rồi phương trình chứa căn, em có thể nghĩ khối lượng kiến thức hơi nặng. Nhưng tin vui là cả bốn phần đó thực ra đều xoay quanh **một hình ảnh duy nhất**: đường cong hình chiếc bát (hoặc vòm cổng) của parabol $y = ax^2 + bx + c$.

Hãy hình dung mọi ý tưởng lớn của chương qua hai ví dụ đời thường:

- **Hàm số giống như chiếc máy bán hàng tự động.** Em bấm một mã số $x$ hợp lệ (thuộc tập xác định $D$), máy trả ra **duy nhất một** kết quả $y = f(x)$. Một nút $x$ không thể lúc thì rơi ra nước cam, lúc thì rơi ra trà sữa (nhưng hai nút khác nhau $x_1, x_2$ có thể cùng trả ra một loại nước giống nhau). Trên đồ thị, điều đó có nghĩa là bất kỳ đường thẳng đứng nào cũng cắt đồ thị tại tối đa $1$ điểm.
- **Dấu của tam thức bậc hai chính là độ cao của chiếc bát so với mặt đất.** Mặt đất là trục hoành $Ox$ (nơi $y = 0$). Khi parabol nhô lên phía trên mặt đất thì $f(x) > 0$; khi parabol chìm xuống dưới mặt đất thì $f(x) < 0$. Ví dụ chiếc bát ngửa ($a > 0$) cắt mặt đất tại hai điểm $x_1 < x_2$: phần đáy bát ở giữa hai nghiệm chìm xuống dưới đất nên trái dấu với $a$ (mang dấu âm), còn hai bên vành bát ở ngoài hai nghiệm vươn lên trên mặt đất nên cùng dấu với $a$ (mang dấu dương). Nhớ hình ảnh cái bát đó, em sẽ hiểu ngay quy tắc "trong trái, ngoài cùng" mà không bao giờ cần học vẹt.

Đi hết bốn dạng bài trong các tab bên dưới, em sẽ thấy mình tự đọc được bảng biến thiên, biết chọn hệ trục tọa độ khéo léo để tính nhanh bài toán cổng vòm hay tối ưu giá bán, và giải gọn phương trình chứa căn mà không bị sót hay dư nghiệm.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy cùng lõi kiến thức nhưng xếp vị trí học kỳ khác nhau khá rõ:

- **Kết nối tri thức (KNTT):** Dạy trọn 4 bài liên tiếp (Bài 15 đến Bài 18) ở **Học kỳ 2** (Tập 2, Chương VI), dẫn dắt định lí dấu tam thức trực tiếp từ hình ảnh đồ thị parabol.
- **Chân trời sáng tạo (CTST):** **Tách đôi qua hai học kỳ**: Hàm số và hàm số bậc hai học ở HK1 (Tập 1, Chương III); Dấu tam thức bậc hai và phương trình quy về bậc hai học ở HK2 (Tập 2, Chương VII).
- **Cánh diều (CD):** Dạy trọn 5 bài liên tiếp ngay **Học kỳ 1** (Tập 1, Chương III), trình bày kỹ bảng xét dấu và cả hai cách xử lý phương trình chứa căn (thử lại và điều kiện tương đương).
- **Điểm chung so với chương trình cũ:** Cả ba bộ sách đều bỏ xét tính chẵn lẻ tổng quát ở chương này (chuyển sang lớp 11) và giảm tải các bất phương trình tích thương bậc cao phức tạp.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi tab bên dưới bắt đầu từ mạch tư duy tự nhiên, sau đó đi qua ba ví dụ từ khởi động đến mức đề thi thật. Em hãy tự nhẩm ý tưởng trước khi mở từng bước hoặc phần kiểm chứng.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Đại cương về hàm số và hàm từng khúc" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi gặp một công thức hàm số $y = f(x)$, câu hỏi đầu tiên là: **"Những số $x$ nào được phép nạp vào máy mà không làm máy báo lỗi?"** Trong toán sơ cấp ở lớp 10, chỉ có hai nguồn gây lỗi chính: mẫu số bằng $0$ (không chia cho $0$ được) và biểu thức dưới căn bậc hai bị âm (căn bậc hai trên $\mathbb{R}$ không nhận số âm). Với hàm từng khúc (cho bởi nhiều nhánh công thức như bảng giá điện hay cước taxi), em chỉ cần xem $x_0$ rơi vào khoảng nào thì thay đúng vào công thức của nhánh đó.

Khi đọc đồ thị để tìm khoảng đồng biến, nghịch biến, hãy luôn nhìn **từ trái sang phải** theo chiều tăng của $x$: đồ thị đi lên là đồng biến, đi xuống là nghịch biến, và khoảng trả lời luôn lấy theo **trục hoành $Ox$**. Ngược lại, **tập giá trị** là vùng quét của đồ thị chiếu lên **trục tung $Oy$** (từ điểm thấp nhất đến điểm cao nhất).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tìm tập xác định của hàm số $y = \frac{\sqrt{x + 2}}{x - 1}$ và tính giá trị $f(3)$ của hàm số từng khúc:
$$f(x) = \begin{cases} 2x + 1 & \text{khi } x \le 1 \\ x^2 - 3 & \text{khi } x > 1 \end{cases}$$

:::step-walkthrough
::step{number="1" title="Kiểm tra hai điều kiện an toàn cho tập xác định"}
Để biểu thức có nghĩa, biểu thức trong căn không âm ($x + 2 \ge 0 \Leftrightarrow x \ge -2$) và mẫu thức khác không ($x - 1 \neq 0 \Leftrightarrow x \neq 1$).
Vậy tập xác định là $D = [-2; +\infty) \setminus \{1\}$.
::
::step{number="2" title="Chọn đúng nhánh cho giá trị x = 3"}
Vì $3 > 1$, giá trị $x = 3$ thuộc nhánh thứ hai. Thay vào nhánh dưới: $f(3) = 3^2 - 3 = 6$. (Không thay vào nhánh $2x + 1$ vì nhánh đó chỉ dành cho $x \le 1$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để hàm số $y = \frac{x + 1}{\sqrt{x - m + 2}} + \sqrt{2m + 4 - x}$ xác định trên đoạn $[1; 3]$.

:::step-walkthrough
::step{number="1" title="Tìm tập xác định D theo tham số m"}
Điều kiện để cả hai biểu thức có nghĩa (chú ý căn thứ nhất nằm ở mẫu nên phải dương hẳn):
$$\begin{cases} x - m + 2 > 0 \\ 2m + 4 - x \ge 0 \end{cases} \Leftrightarrow \begin{cases} x > m - 2 \\ x \le 2m + 4 \end{cases}$$
Để $D \neq \emptyset$ thì $m - 2 < 2m + 4 \Leftrightarrow m > -6$, lúc đó $D = (m - 2; 2m + 4]$.
::
::step{number="2" title="Ép đoạn [1; 3] nằm trọn trong tập D"}
Muốn $[1; 3] \subset (m - 2; 2m + 4]$, đầu trái của $D$ phải nhỏ hơn hẳn $1$ (vì tại $m - 2$ là ngoặc tròn, không chứa được số $1$ nếu $m - 2 = 1$), còn đầu phải của $D$ lớn hơn hoặc bằng $3$ (ngoặc vuông chứa được $3$):
$$\begin{cases} m - 2 < 1 \\ 2m + 4 \ge 3 \end{cases} \Leftrightarrow \begin{cases} m < 3 \\ m \ge -\frac{1}{2} \end{cases}$$
Kết hợp $m > -6$, ta thu được $-\frac{1}{2} \le m < 3$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử mốc biên m = 3 xem điều gì xảy ra"}
Nếu thay $m = 3$, căn ở mẫu trở thành $\sqrt{x - 1}$. Tại $x = 1 \in [1; 3]$, mẫu số bằng $0$ nên hàm số không xác định trên $[1; 3]$. Vậy $m = 3$ bị loại là hoàn toàn chính xác.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Bảng giá cước một hãng taxi như sau: giá mở cửa cho $0{,}5\text{ km}$ đầu tiên là $10\,000$ đồng; từ trên $0{,}5\text{ km}$ đến hết $20\text{ km}$ tính $14\,000$ đồng/km; từ trên $20\text{ km}$ tính $12\,000$ đồng/km. Gọi $y = f(x)$ (nghìn đồng) là số tiền phải trả khi đi quãng đường $x\text{ km}$ ($x > 0$). Hãy viết công thức hàm số từng khúc $f(x)$ và cho biết bác An đi hết $364$ nghìn đồng thì quãng đường đã đi dài bao nhiêu km?

:::method-compare
::method-tab{title="Góc nhìn 1: Cộng dồn từng bậc thang để lập hàm f(x)"}
- Với $0 < x \le 0{,}5$: $f(x) = 10$.
- Với $0{,}5 < x \le 20$: trả $10$ nghìn cho $0{,}5\text{ km}$ đầu, cộng phần vượt $(x - 0{,}5)$ nhân $14$:
  $$f(x) = 10 + 14(x - 0{,}5) = 14x + 3.$$
  Tại mốc $x = 20$: $f(20) = 14(20) + 3 = 283$ (nghìn đồng).
- Với $x > 20$: trả trọn $283$ nghìn cho $20\text{ km}$ đầu, cộng phần vượt $(x - 20)$ nhân $12$:
  $$f(x) = 283 + 12(x - 20) = 12x + 43.$$
::
::method-tab{title="Góc nhìn 2: Lọc ngược theo khoảng tiền để giải phương trình"}
Kiểm tra các mốc tiền ở đầu mút từng bậc:
- Hết $0{,}5\text{ km}$ là $10$ nghìn đồng.
- Hết $20\text{ km}$ là $283$ nghìn đồng.
Vì $364 > 283$, quãng đường $x$ chắc chắn nằm ở bậc thứ ba ($x > 20$). Giải phương trình ở nhánh ba:
$$12x + 43 = 364 \Leftrightarrow 12x = 321 \Leftrightarrow x = 26{,}75\text{ km}.$$
(Chú ý không lấy $12x$ trực tiếp trên cả $26{,}75\text{ km}$ mà quên phần chênh lệch bậc đầu).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Hàm số bậc hai, parabol và bài toán thực tế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Từ công thức $y = ax^2 + bx + c$ ($a \neq 0$), bằng cách gom bình phương đúng $y = a\left(x + \frac{b}{2a}\right)^2 - \frac{\Delta}{4a}$, ta thấy ngay vì sao parabol có **đúng một đỉnh** tại $I\left(-\frac{b}{2a}; -\frac{\Delta}{4a}\right)$ và đối xứng hoàn toàn qua đường thẳng đứng $x = -\frac{b}{2a}$.
- Khi $a > 0$: bề lõm hướng lên trên (hình cái bát ngửa), đồ thị giảm xuống tới đáy $I$ rồi tăng lên.
- Khi $a < 0$: bề lõm hướng xuống dưới (hình vòm cổng), đồ thị tăng lên tới đỉnh $I$ rồi giảm xuống.

Khi gặp bài toán thực tế có hình parabol (cổng vòm, cầu treo, quỹ đạo bóng), mẹo giúp bài toán nhẹ đi một nửa là **tự đặt hệ trục $Oxy$ sao cho trục $Oy$ trùng đúng trục đối xứng của parabol** (tức hoành độ đỉnh bằng $0$). Khi đó $b = 0$, phương trình parabol rút gọn còn $y = ax^2 + c$ chỉ còn đúng 2 ẩn $a, c$ rất dễ tìm.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hàm số bậc hai $y = x^2 - 4x + 3$. Hãy tìm tọa độ đỉnh $I$, trục đối xứng, khoảng đồng biến, nghịch biến và giá trị nhỏ nhất của hàm số trên đoạn $[0; 3]$.

:::step-walkthrough
::step{number="1" title="Tìm đỉnh và trục đối xứng"}
Ta có $a = 1 > 0, b = -4, c = 3$. Hoành độ đỉnh $x_I = -\frac{b}{2a} = \frac{4}{2} = 2$.
Tung độ đỉnh $y_I = 2^2 - 4(2) + 3 = -1$.
Vậy đỉnh $I(2; -1)$, trục đối xứng là đường thẳng $x = 2$.
::
::step{number="2" title="Đọc chiều biến thiên và giá trị nhỏ nhất trên [0; 3]"}
Vì $a = 1 > 0$, hàm số nghịch biến trên $(-\infty; 2)$ và đồng biến trên $(2; +\infty)$.
Vì hoành độ đỉnh $x_I = 2$ nằm trong đoạn $[0; 3]$, điểm thấp nhất của đồ thị trên $[0; 3]$ chính là đỉnh $I(2; -1)$. Vậy $\min_{[0; 3]} y = -1$ tại $x = 2$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một cổng chào hình parabol có chiều cao $6\text{ m}$ (tính từ mặt đất tới đỉnh cổng) và khoảng cách giữa hai chân cổng là $8\text{ m}$. Một chiếc xe tải thùng hộp chữ nhật có bề rộng $4\text{ m}$ đi chính giữa cổng. Hỏi chiều cao tối đa của xe tải để có thể đi lọt qua cổng (không chạm vòm cổng) là bao nhiêu mét?

:::step-walkthrough
::step{number="1" title="Đặt hệ trục tọa độ khéo léo để triệt tiêu hệ số b"}
Đặt gốc $O$ tại trung điểm hai chân cổng trên mặt đất, trục $Ox$ nằm dọc mặt đất, trục $Oy$ hướng thẳng đứng lên qua đỉnh cổng.
Khi đó đỉnh cổng là $I(0; 6)$, hai chân cổng ở hai bên đối xứng là $A(-4; 0)$ và $B(4; 0)$.
Phương trình parabol có dạng $y = ax^2 + 6$ (vì $x_I = 0 \Rightarrow b = 0$, và $y(0) = 6 \Rightarrow c = 6$).
Thay $B(4; 0)$ vào: $0 = a\cdot 4^2 + 6 \Leftrightarrow a = -\frac{6}{16} = -\frac{3}{8}$. Vậy $(P): y = -\frac{3}{8}x^2 + 6$.
::
::step{number="2" title="Kiểm tra tại đúng mép xe tải, không phải tâm xe"}
Xe tải rộng $4\text{ m}$ đi chính giữa cổng nên hai mép bên của xe nằm ở hoành độ $x = -2$ và $x = 2$. Chiều cao cổng ngay tại mép xe là:
$$y(2) = -\frac{3}{8}\cdot 2^2 + 6 = -\frac{3}{2} + 6 = 4{,}5\text{ m}.$$
Vậy xe tải phải có chiều cao nhỏ hơn $4{,}5\text{ m}$ (chiều cao tối đa cho phép không chạm vòm là dưới $4{,}5\text{ m}$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao không thay x = 4?"}
Tại $x = 4$ là chân cổng chạm đất nên chiều cao bằng $0\text{ m}$. Còn một xe tải rộng $4\text{ m}$ thì tính từ tâm đối xứng sang mỗi bên chỉ dài $\frac{4}{2} = 2\text{ m}$, nên hai thành xe tương ứng với $x = \pm 2$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một rạp chiếu phim bán vé với giá $100$ nghìn đồng/vé thì trung bình mỗi suất chiếu có $180$ khán giả. Theo khảo sát, cứ giảm giá vé $5$ nghìn đồng thì lượng khán giả tăng thêm $15$ người. Chi phí vận hành cố định cho mỗi suất chiếu là $4$ triệu đồng và không tốn thêm chi phí theo từng khán giả. Hỏi rạp nên đặt giá vé bao nhiêu nghìn đồng để **lợi nhuận** mỗi suất chiếu đạt lớn nhất?

:::method-compare
::method-tab{title="Góc nhìn 1: Đặt ẩn x là số lần giảm giá 5 nghìn đồng"}
Gọi $x$ là số lần giảm giá $5$ nghìn đồng ($x \in \mathbb{R}$, $0 \le x < 20$).
- Giá bán mới mỗi vé (nghìn đồng): $p(x) = 100 - 5x$.
- Số khán giả mới: $q(x) = 180 + 15x$.
- Doanh thu (nghìn đồng): $R(x) = (100 - 5x)(180 + 15x)$.
- Lợi nhuận (nghìn đồng): $L(x) = R(x) - 4000 = -75x^2 + 600x + 14000$.
Vì $a = -75 < 0$, $L(x)$ đạt cực đại tại đỉnh:
$$x_I = -\frac{600}{2(-75)} = 4.$$
Với $x = 4$, số khán giả $180 + 15(4) = 240$ nguyên đẹp, và **giá vé mới** là $100 - 5(4) = 80$ nghìn đồng.
::
::method-tab{title="Góc nhìn 2: Đặt trực tiếp giá vé p làm ẩn để tránh điền nhầm"}
Đặt $p$ là giá vé (nghìn đồng). Khi giảm từ $100$ xuống $p$, mức giảm là $100 - p$ nghìn đồng, ứng với số khán giả tăng thêm $\frac{15}{5}(100 - p) = 3(100 - p)$.
Tổng số khán giả là $q(p) = 180 + 3(100 - p) = 480 - 3p$.
Hàm lợi nhuận theo $p$ là:
$$L(p) = p(480 - 3p) - 4000 = -3p^2 + 480p - 4000.$$
(Chú ý chi phí cố định $4000$ là hằng số nên không làm thay đổi hoành độ đỉnh!).
Đỉnh parabol nằm tại $p_I = -\frac{480}{2(-3)} = 80$ (nghìn đồng). Kết quả ra thẳng giá vé $80$ nghìn đồng, lợi nhuận tối đa $L(80) = 15\,200$ nghìn đồng ($15{,}2$ triệu).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Dấu tam thức bậc hai và bất phương trình bậc hai" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định lí dấu tam thức bậc hai $f(x) = ax^2 + bx + c$ ($a \neq 0$) không hề là một bảng quy tắc phải học thuộc lòng; nó chỉ mô tả lại vị trí parabol so với trục hoành $Ox$:
- Nếu $\Delta < 0$: parabol không cắt $Ox$, toàn bộ đồ thị nằm hẳn một phía của $Ox$ nên $f(x)$ **luôn cùng dấu với $a$** với mọi $x \in \mathbb{R}$.
- Nếu $\Delta = 0$: parabol chạm nhẹ $Ox$ tại nghiệm kép $x_0 = -\frac{b}{2a}$ và phần còn lại vẫn cùng dấu với $a$.
- Nếu $\Delta > 0$: parabol cắt $Ox$ tại hai nghiệm $x_1 < x_2$, xuyên sang phía bên kia ở khoảng giữa $(x_1; x_2)$ (**trái dấu với $a$**) và nằm cùng phía ban đầu ở hai khoảng ngoài (**cùng dấu với $a$**).

Đặc biệt chú ý hai bẫy kinh điển: (1) Nếu hệ số $a$ chứa tham số $m$, phải xét riêng trường hợp $a = 0$ trước vì lúc đó đồ thị là đường thẳng, không còn là parabol nữa; (2) Nếu đề chỉ hỏi đúng trên một **đoạn $[p; q]$** (chứ không phải trên toàn $\mathbb{R}$), chiếc bát không cần lơ lửng hoàn toàn trên $Ox$, chỉ cần đáy thấp nhất của phần đồ thị nằm trên $[p; q]$ cao hơn $Ox$ là đủ!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giải bất phương trình $-x^2 + 2x + 3 \ge 0$ và tìm tập xác định của hàm số $y = \sqrt{x^2 - 5x + 4}$.

:::step-walkthrough
::step{number="1" title="Giải bất phương trình bậc hai thứ nhất"}
Tam thức $f(x) = -x^2 + 2x + 3$ có $a = -1 < 0$ và hai nghiệm $x_1 = -1$, $x_2 = 3$.
Theo quy tắc "trong trái (dương), ngoài cùng (âm)", bất phương trình $f(x) \ge 0$ lấy khoảng giữa kể cả hai đầu mút: $S = [-1; 3]$.
::
::step{number="2" title="Tìm tập xác định thông qua bất phương trình bậc hai thứ hai"}
Điều kiện xác định: $x^2 - 5x + 4 \ge 0$. Tam thức có $a = 1 > 0$ và hai nghiệm $x_1 = 1, x_2 = 4$, nên lấy hai khoảng ngoài:
$$D = (-\infty; 1] \cup [4; +\infty).$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để bất phương trình $(m - 2)x^2 + 2(m - 2)x + 3 > 0$ nghiệm đúng với mọi $x \in \mathbb{R}$.

:::step-walkthrough
::step{number="1" title="Kiểm tra trường hợp suy biến a = 0 trước"}
Khi $m - 2 = 0 \Leftrightarrow m = 2$, vế trái trở thành $0x^2 + 0x + 3 = 3 > 0$, luôn đúng với mọi $x \in \mathbb{R}$. Vậy **nhận $m = 2$** (rất nhiều bạn quên bước này!).
::
::step{number="2" title="Xét trường hợp a khác 0 (tam thức bậc hai thực sự)"}
Với $m \neq 2$, để parabol nằm lơ lửng hoàn toàn phía trên trục $Ox$, bề lõm phải hướng lên ($a > 0$) và không cắt/chạm trục $Ox$ ($\Delta' < 0$):
$$\begin{cases} m - 2 > 0 \\ \Delta' = (m - 2)^2 - 3(m - 2) < 0 \end{cases} \Leftrightarrow \begin{cases} m > 2 \\ (m - 2)(m - 5) < 0 \end{cases} \Leftrightarrow 2 < m < 5.$$
Hợp cả hai trường hợp ($m = 2$ và $2 < m < 5$), ta thu được $2 \le m < 5$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề đổi thành '>=' thì đáp số đổi thế nào?"}
Nếu đề hỏi $\ge 0$ với mọi $x \in \mathbb{R}$, điều kiện đổi thành $\Delta' \le 0$, nên nhận thêm dấu bằng tại $m = 5$ (lúc đó $3x^2 + 6x + 3 = 3(x + 1)^2 \ge 0$ đúng với mọi $x$). Kết quả sẽ là $2 \le m \le 5$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để bất phương trình $(m - 1)x^2 - 2(m - 1)x + m + 3 > 0$ nghiệm đúng với mọi $x \in [0; 3]$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm min f(x) trên [0; 3] theo dấu của a = m - 1"}
Đặt $f(x) = (m - 1)x^2 - 2(m - 1)x + m + 3$. Yêu cầu tương đương $\min_{[0; 3]} f(x) > 0$:
- Nếu $m = 1$: $f(x) = 4 > 0$ (đúng với mọi $x \in [0; 3]$, nhận $m = 1$).
- Nếu $m > 1$ ($a > 0$, bát ngửa): đỉnh $x_I = \frac{2(m-1)}{2(m-1)} = 1 \in [0; 3]$, nên $\min_{[0; 3]} f(x) = f(1) = 4 > 0$ (đúng với mọi $m > 1$).
- Nếu $m < 1$ ($a < 0$, vòm úp): trục đối xứng $x = 1 \in [0; 3]$. Giá trị nhỏ nhất của vòm úp rơi vào đầu mút xa trục đối xứng hơn, đó là $x = 3$ (vì $|3 - 1| = 2 > |0 - 1| = 1$):
  $$\min_{[0; 3]} f(x) = f(3) = 9(m - 1) - 6(m - 1) + m + 3 = 4m.$$
  Cần $4m > 0 \Leftrightarrow m > 0$, kết hợp $m < 1$ cho $0 < m < 1$.
Hợp cả 3 trường hợp ta được $m > 0$. (Nếu áp nhầm $\Delta' < 0$ sẽ mất sạch khoảng $(0; 1)$!).
::
::method-tab{title="Góc nhìn 2: Cô lập tham số m về một vế"}
Gom các số hạng chứa $m$:
$$m(x^2 - 2x + 1) - x^2 + 2x + 3 > 0 \Leftrightarrow m(x - 1)^2 > (x - 1)^2 - 4.$$
- Tại $x = 1 \in [0; 3]$: bất đẳng thức thành $0 > -4$, luôn đúng với mọi $m$.
- Với $x \in [0; 3] \setminus \{1\}$: vì $(x - 1)^2 > 0$, chia không đổi chiều được:
  $$m > 1 - \frac{4}{(x - 1)^2}.$$
Trên $[0; 3] \setminus \{1\}$, có $x - 1 \in [-1; 2] \setminus \{0\} \Rightarrow 0 < (x - 1)^2 \le 4$. Biểu thức vế phải lớn nhất khi $(x - 1)^2$ lớn nhất là $4$ (tại $x = 3$), cho $\max g(x) = 1 - \frac{4}{4} = 0$. Vậy điều kiện cần và đủ là $m > 0$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Phương trình quy về phương trình bậc hai" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi giải phương trình có căn thức dạng $\sqrt{A(x)} = \sqrt{B(x)}$ hay $\sqrt{A(x)} = B(x)$, phép bình phương hai vế giúp mất căn để quay về phương trình bậc hai quen thuộc. Tuy nhiên, hãy cẩn thận một điều: **bình phương hai vế là phép biến đổi một chiều**, tức mọi nghiệm thật của phương trình gốc đều là nghiệm của phương trình mới, nhưng chiều ngược lại có thể sinh thêm "nghiệm ngoại lai" (ví dụ $-3 \neq 3$, nhưng $(-3)^2 = 3^2$).

Vì thế:
- Với bài **không chứa tham số**, cách nhanh nhất theo cả ba bộ SGK GDPT 2018 là bình phương trực tiếp tạo phương trình hệ quả, giải tìm các nghiệm $x$, rồi **thay ngược lại từng nghiệm vào phương trình ban đầu** để lọc xem vế không âm và hai vế bằng nhau thật không.
- Với bài **chứa tham số $m$** (như tìm $m$ để phương trình có 2 nghiệm phân biệt), em không thể thử lại bằng số cụ thể nên bắt buộc giữ điều kiện không âm $B(x) \ge 0$ đi kèm sau khi bình phương.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Giải phương trình $\sqrt{2x^2 - 3x - 1} = \sqrt{x^2 - x + 2}$.

:::step-walkthrough
::step{number="1" title="Bình phương hai vế đưa về phương trình bậc hai"}
Bình phương hai vế ta thu được phương trình hệ quả:
$$2x^2 - 3x - 1 = x^2 - x + 2 \Leftrightarrow x^2 - 2x - 3 = 0.$$
Giải phương trình bậc hai thu được hai nghiệm $x = 3$ hoặc $x = -1$.
::
::step{number="2" title="Thử lại trực tiếp vào phương trình ban đầu"}
- Với $x = 3$: hai biểu thức dưới căn đều bằng $2(9) - 9 - 1 = 8 \ge 0$ và $9 - 3 + 2 = 8 \ge 0$. Hai vế bằng $\sqrt{8}$ (nhận $x = 3$).
- Với $x = -1$: hai biểu thức dưới căn đều bằng $2(1) + 3 - 1 = 4 \ge 0$ và $1 + 1 + 2 = 4 \ge 0$. Hai vế bằng $2$ (nhận $x = -1$).
Vậy tập nghiệm của phương trình là $S = \{-1; 3\}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Giải phương trình $\sqrt{3x^2 - 6x + 1} = x - 1$.

:::step-walkthrough
::step{number="1" title="Bình phương hai vế và giải phương trình hệ quả"}
Bình phương hai vế:
$$3x^2 - 6x + 1 = (x - 1)^2 \Leftrightarrow 3x^2 - 6x + 1 = x^2 - 2x + 1 \Leftrightarrow 2x^2 - 4x = 0.$$
Giải ra $x = 0$ hoặc $x = 2$.
::
::step{number="2" title="Thử lại để loại nghiệm ngoại lai"}
- Thử $x = 0$: vế trái là $\sqrt{1} = 1$, nhưng vế phải là $0 - 1 = -1$. Vì $1 \neq -1$, **$x = 0$ bị loại** (nghiệm ngoại lai!).
- Thử $x = 2$: vế trái là $\sqrt{12 - 12 + 1} = 1$, vế phải là $2 - 1 = 1$. Hai vế bằng nhau (nhận $x = 2$).
Vậy phương trình có nghiệm duy nhất $x = 2$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nhìn ngay vế phải trước khi thử"}
Ở phương trình $\sqrt{A(x)} = x - 1$, vế trái không âm nên muốn có nghiệm thì bắt buộc $x - 1 \ge 0 \Leftrightarrow x \ge 1$. Thấy $x = 0 < 1$ là biết ngay bị loại trước cả khi tính biểu thức trong căn.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tìm tất cả các giá trị thực của tham số $m$ để phương trình $\sqrt{2x^2 + 3x + m} = x + 1$ có đúng $2$ nghiệm thực phân biệt.

:::method-compare
::method-tab{title="Góc nhìn 1: Chuyển thành hệ tương đương và đặt t = x + 1"}
Do có tham số $m$, ta dùng phép biến đổi tương đương chặt chẽ:
$$\sqrt{2x^2 + 3x + m} = x + 1 \Leftrightarrow \begin{cases} x + 1 \ge 0 \\ 2x^2 + 3x + m = (x + 1)^2 \end{cases}$$
Thu gọn phương trình dưới: $x^2 + x + m - 1 = 0$ với điều kiện $x \ge -1$.
(Lưu ý: khi $x + 1 \ge 0$, vế trái $2x^2 + 3x + m = (x+1)^2 \ge 0$ tự động không âm nên không cần đặt thêm điều kiện cho biểu thức dưới dấu căn!).
Đặt $t = x + 1 \ge 0 \Leftrightarrow x = t - 1$. Thay vào phương trình:
$$(t - 1)^2 + (t - 1) + m - 1 = 0 \Leftrightarrow t^2 - t + m - 1 = 0.$$
Phương trình gốc có 2 nghiệm phân biệt $x \ge -1$ khi và chỉ khi phương trình theo $t$ có 2 nghiệm phân biệt không âm ($0 \le t_1 < t_2$).
::
::method-tab{title="Góc nhìn 2: Dùng Vi-ét hoặc cô lập m bằng bảng biến thiên"}
Dùng Vi-ét cho $t^2 - t + m - 1 = 0$ có hai nghiệm $0 \le t_1 < t_2$:
$$\begin{cases} \Delta = 1 - 4(m - 1) > 0 \\ S = t_1 + t_2 = 1 > 0 \\ P = t_1 t_2 = m - 1 \ge 0 \end{cases} \Leftrightarrow \begin{cases} m < \frac{5}{4} \\ m \ge 1 \end{cases} \Leftrightarrow 1 \le m < \frac{5}{4}.$$
Hoặc cô lập $m = -x^2 - x + 1$ trên $[-1; +\infty)$: parabol úp ngược có đỉnh $x_I = -\frac{1}{2} \in [-1; +\infty)$ với $y\left(-\frac{1}{2}\right) = \frac{5}{4}$ và tại biên $x = -1$ thì $y(-1) = 1$. Đường thẳng ngang $y = m$ cắt nhánh parabol trên $[-1; +\infty)$ tại 2 điểm phân biệt khi và chỉ khi $1 \le m < \frac{5}{4}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 3 chiếm tỷ trọng rất lớn trong đề thi học kỳ và là nền cho giải tích lớp 11, 12. Em chỉ cần nhớ bốn điểm kiểm tra ngắn sau là tránh được phần lớn lỗi mất điểm đáng tiếc.

::trap-alert{title="Vướng 1: Gộp hai khoảng đồng biến/nghịch biến bằng dấu hợp U"}
Khi thấy hàm số $y = \frac{1}{x}$ hoặc một hàm từng khúc nghịch biến trên $(-\infty; 0)$ và $(0; +\infty)$, nhiều bạn viết gọn thành "nghịch biến trên $(-\infty; 0) \cup (0; +\infty)$". Cách viết này là **Sai** về định nghĩa, vì lấy $x_1 = -1$ và $x_2 = 1$ (thuộc tập hợp vừa gộp) thì $x_1 < x_2$ nhưng $f(-1) = -1 < f(1) = 1$ (lại tăng lên chứ không giảm!). Cách tự gỡ: luôn tách bằng chữ **"và"** hoặc dấu phẩy: "nghịch biến trên từng khoảng $(-\infty; 0)$ và $(0; +\infty)$", tuyệt đối không nối bằng dấu $\cup$.
::

::trap-alert{title="Vướng 2: Nhầm dấu hệ số b khi nhìn vị trí đỉnh parabol"}
Thấy đỉnh parabol nằm bên phải trục $Oy$, nhiều bạn đoán ngay "$b > 0$". Thực ra hoành độ đỉnh là $x_I = -\frac{b}{2a}$ có dấu trừ phía trước! Khi $x_I > 0$ (bên phải $Oy$), $\frac{b}{2a} < 0$ tức $a$ và $b$ **trái dấu** ($ab < 0$); ngược lại đỉnh bên trái $Oy$ thì $a$ và $b$ **cùng dấu** ($ab > 0$). Cách tự gỡ trong 2 giây: nhẩm câu thần chú "phải trái, trái cùng", hoặc đọc ngay công thức $x_I = -\frac{b}{2a}$ và thay dấu $a$ từ bề lõm để kiểm chứng dấu của $b$.
::

::trap-alert{title="Vướng 3: Quên xét trường hợp a = 0 và nhầm '<' với '<=' ở tham số"}
Với bài toán $a(m)x^2 + b(m)x + c(m) > 0, \forall x \in \mathbb{R}$, nếu em nhảy thẳng vào công thức $a > 0, \Delta < 0$, em sẽ bỏ sót nghiệm $m$ làm cho $a(m) = 0$ (như $m = 2$ ở Ví dụ 2 Dạng 3). Ngoài ra, với dấu $\ge 0$ hay $\le 0$, parabol được phép chạm nhẹ trục $Ox$ tại $1$ điểm nên điều kiện là $\Delta \le 0$ (chứ không phải $\Delta < 0$). Cách tự gỡ: luôn viết "TH1: $a = 0$" thành dòng đầu tiên trước khi nghĩ tới $\Delta$, và dùng Casio Mode `Table` (`MENU 8`) thử một con số $x$ tại biên nghi ngờ.
::

::trap-alert{title="Vướng 4: Bấm nhầm kết quả ở bài thực tế (giá vé vs số lần giảm, và thử lại căn)"}
Ở bài toán tối ưu doanh thu, khi giải ra đỉnh $x_I = 4$ (số lần giảm giá), nhiều bạn điền luôn số `4` vào ô đáp án trong khi đề hỏi **giá vé mới** ($80$ nghìn) hoặc **lợi nhuận tối đa**. Ở phương trình chứa căn $\sqrt{A} = B$, nhiều bạn giải ra 2 nghiệm của phương trình bậc hai rồi cộng tổng ngay mà quên kiểm tra $B \ge 0$. Cách tự gỡ: luôn gạch chân chính xác từ khóa cuối cùng của câu hỏi, và với phương trình căn thì thay trực tiếp từng nghiệm vào vế không chứa căn trước khi kết luận.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật, các khối Markdown đề xuất, ma trận kỳ thi và các điểm mù cần xử lý trên hệ thống Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `ComarkMarkdownRenderer` (bảng GFM, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`), `StemMarkdownRenderer` (`\sqrt{...}`, `\frac{...}{...}`, `\begin{cases}`, `\Delta`, `\pm`, `\le`, `\ge`, `\infty`), và `math-2d` (vẽ đồ thị hàm bậc hai $y = ax^2 + bx + c$ và đường thẳng tương giao).
- **Khối mới ưu tiên cao (`variation-table` fence):** Cần cho bảng biến thiên và bảng xét dấu ở cả lớp 10, 11, 12 (hỗ trợ mũi tên chéo lên/xuống, vạch đôi `||`, căn ô dấu `+`, `-`, `0`, và cuộn ngang ghim cột đầu trên màn hình nhỏ).
- **Mở rộng `math-2d` và `FunctionParameterLab`:** Bổ sung đánh dấu điểm đặc biệt (rỗng/đặc cho hàm từng khúc), đường nét đứt trục đối xứng, hình chữ nhật xe tải trong bài toán cổng vòm, và lab kéo đồng thời $(a, b, c)$ hoặc tham số $m$ cập nhật ngay đồ thị trên đoạn $[0; 3]$.

````markdown
```variation-table
{
  "variable": "x",
  "points": ["-\\infty", "-1", "1", "3", "+\\infty"],
  "rows": [
    {
      "kind": "sign",
      "label": "f(x) = -x^2 + 2x + 3",
      "values": ["-", "0", "+", "0", "-"]
    },
    {
      "kind": "variation",
      "label": "y",
      "nodes": [
        { "at": 0, "y": "low", "latex": "-\\infty" },
        { "at": 2, "y": "high", "latex": "4" },
        { "at": 4, "y": "low", "latex": "-\\infty" }
      ],
      "highlightDomain": [1.5, 3]
    }
  ]
}
```
````

````markdown
```math-2d
{
  "xDomain": [-5, 5],
  "yDomain": [-1, 7],
  "functions": [
    { "id": "arch", "expression": "-3/8 * x^2 + 6", "domain": [-4, 4], "labelLatex": "y = -\\frac{3}{8}x^2 + 6" }
  ],
  "verticalGuides": [
    { "x": 0, "style": "dashed", "labelLatex": "x = 0" }
  ],
  "points": [
    { "coords": [0, 6], "labelLatex": "I(0;6)", "style": "solid" },
    { "coords": [-2, 4.5], "labelLatex": "M(-2;4.5)", "style": "solid" },
    { "coords": [2, 4.5], "labelLatex": "N(2;4.5)", "style": "solid" }
  ],
  "rectangles": [
    { "xMin": -2, "xMax": 2, "yMin": 0, "yMax": 4.2, "label": "Xe tải (rộng 4m, cao 4.2m)" }
  ],
  "vectors": []
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần III về cổng vòm parabol, dây cáp cầu treo, quỹ đạo bóng ném hoặc tối ưu lợi nhuận bán hàng; tích hợp dấu tam thức bậc hai trong đơn điệu hàm bậc ba lớp 12 ($y' \ge 0, \forall x \in \mathbb{R}$). | TH đến VDC | Công cụ bắt buộc của Chương I Giải tích 12 và bất phương trình mũ/logarit đặt ẩn phụ. |
| ĐGNL ĐHQG Hà Nội (HSA) | Xác định dấu $a, b, c$ từ đồ thị parabol; tìm tham số $m$ cho bất phương trình bậc hai; tối ưu doanh thu/lợi nhuận. | TH đến VD | Gắn với kỹ năng đọc đồ thị và tính nhanh đỉnh parabol. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán thực tiễn hàm bậc hai (quỹ đạo ném vật, diện tích tối đa rào vườn) và phương trình chứa căn quy về bậc hai. | NB đến VD | Kết hợp Vật lí 10 về chuyển động ném ngang, ném xiên. |
| ĐGTD ĐHBK Hà Nội (TSA) | Hàm số từng khúc (piecewise), số nghiệm nguyên của bất phương trình chứa tham số và mô hình hóa kiến trúc parabol. | VD đến VDC | Nối sang hàm liên tục lớp 11 và tích phân cổng vòm parabol lớp 12. |

- **Khung sinh đề biến thể:** (1) Cổng vòm và cầu treo parabol xoay 4 câu hỏi (chiều cao tại khoảng cách $d$, xe tải rộng $w$, tổng độ dài $k$ thanh cáp thẳng đứng, tầm xa ném xiên); (2) Tối ưu giá bán tách rạch ròi doanh thu vs lợi nhuận; (3) Bất phương trình tham số ghép cặp "trên $\mathbb{R}$" và "trên $[p; q]$".

### Điểm mù kỹ thuật cần lưu ý

1. **Lệch thứ tự học kỳ giữa 3 bộ SGK:** Cánh diều học trọn ở HK1, KNTT học trọn ở HK2, CTST tách đôi qua 2 học kỳ; cần cho phép chọn bộ sách khi thiết lập hồ sơ học sinh trên Ahademy.
2. **Ranh giới giữa thử lại nghiệm và điều kiện tương đương:** Chỉ rõ với học sinh rằng phép thử lại dùng cho bài không tham số, còn khi có tham số $m$ bắt buộc giữ hệ tương đương $dx + e \ge 0$.
3. **Liên kết dọc lên Toán 12:** Gắn tag tái sử dụng sang Chương Ứng dụng tích phân (diện tích mặt cắt parabol) và Chương Khảo sát hàm số (dấu đạo hàm bậc hai $y'$).
4. **Hàm từng khúc (piecewise) trong bài toán thực tế:** Bổ sung thêm bài luyện tính tiền điện bậc thang, cước taxi, kèm đồ thị hiển thị đúng đầu mút rỗng và đặc.
5. **Hiển thị bảng biến thiên trên màn hình nhỏ 375px:** Ghim cột đầu tiên (`x`, `f(x)`, `y`) và cho cuộn ngang mượt khi bảng có 5 đến 7 cột.
