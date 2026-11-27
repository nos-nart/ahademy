---
topicId: phys-10-ch1-intro-measurement
subject: physics
grade: 10
chapterNumber: 1
title: Mở đầu, an toàn phòng thí nghiệm và sai số phép đo
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: low
  hocKy: medium
  dgnl: medium
estimatedStudyHours: 6
prerequisites:
  - math-09-basic-algebra-rounding
  - sci-09-basic-measurement
unlocks:
  - phys-10-ch2-kinematics
  - phys-10-ch3-dynamics
  - phys-11-ch1-oscillations
  - phys-12-ch1-thermal-physics
---

# Chương 1: Mở đầu, an toàn phòng thí nghiệm và sai số phép đo

## 1. Bắt đầu nhẹ nhàng: Vì sao phép đo nào cũng có "khoảng tin cậy"?

Bước vào Vật lí 10, thấy ngay những cụm từ như "thứ nguyên", "sai số ngẫu nhiên", "sai số tỉ đối" hay cách viết $g = 9{,}80 \pm 0{,}12\text{ m/s}^2$, em rất dễ nghĩ chương mở đầu toàn lý thuyết khô khan và phép tính lắt léo. Thật ra đây lại là chương gần đời sống nhất trong cả năm học, vì nó chỉ trả lời một câu hỏi rất tự nhiên: **khi đo một thứ ngoài đời thực, ta đáng tin con số đó tới mức nào?**

Hãy thử hình dung bằng hai cảnh quen thuộc:

- **Đo chiều dài mặt bàn không bao giờ ra một số tuyệt đối.** Khi em dùng thước kẻ chia vạch milimét đo mặt bàn, mắt nhìn hơi nghiêng một chút đã lệch vài phần mười milimét, bản thân cây thước nhựa cũng co giãn nhẹ theo nhiệt độ. Vì thế, kết quả đo thực tế không phải một chấm duy nhất trên trục số mà là một **khoảng tin cậy** xung quanh giá trị thật. Ghi kết quả đo mà thiếu phần $\pm \Delta A$ giống như báo giá một món hàng mà quên nói đơn vị tiền tệ.
- **Trò chơi ném phi tiêu giải thích toàn bộ phân loại sai số.** Nếu $5$ mũi tên em ném chụm sát nhau ở góc trên bên phải, lệch hẳn khỏi hồng tâm, đó là **sai số hệ thống** (dụng cụ bị lệch chuẩn hoặc thói quen đọc lệch một phía). Nếu $5$ mũi tên rải quanh hồng tâm lúc lệch trái lúc lệch phải, đó là **sai số ngẫu nhiên** (do tay run nhẹ hay gió thoảng qua, đo lặp nhiều lần rồi lấy trung bình sẽ đỡ hẳn).

Trong Vật lí THPT, bộ quy ước chuẩn giúp mọi người trên thế giới đọc hiểu kết quả của nhau là **hệ đơn vị SI** với $7$ đơn vị cơ bản: mét ($\text{m}$), kilôgam ($\text{kg}$), giây ($\text{s}$), ampe ($\text{A}$), kenvin ($\text{K}$), mol ($\text{mol}$) và candela ($\text{cd}$), cùng các tiền tố quen thuộc như $\text{k}$ ($10^3$), $\text{c}$ ($10^{-2}$), $\text{m}$ ($10^{-3}$), $\mu$ ($10^{-6}$), $\text{n}$ ($10^{-9}$). Nắm chắc gốc gác đó, em sẽ đi qua 4 dạng bài bên dưới rất nhẹ nhàng và dùng được kỹ năng này cho suốt cả Hóa học và Sinh học.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy chung mạch phương pháp nghiên cứu Vật lí, an toàn phòng thí nghiệm, đơn vị SI và xử lí sai số, chỉ khác nhẹ ở cách sắp xếp:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách thành 3 bài gồm Làm quen với Vật lí, Các quy tắc an toàn trong phòng thực hành, và Thực hành tính sai số trong phép đo cùng ghi kết quả đo. Nhấn mạnh phân biệt sai số dụng cụ bằng một nửa hoặc một độ chia nhỏ nhất tùy dụng cụ.
- **Chân trời sáng tạo (CTST):** Gồm 3 bài Khái quát về môn Vật lí, Vấn đề an toàn trong Vật lí, và Đơn vị và sai số trong Vật lí. Đưa khái niệm thứ nguyên đại lượng vật lí vào sớm và có bài tập kiểm tra công thức bằng thứ nguyên.
- **Cánh diều (CD):** Gom vào Chủ đề Mở đầu với hai mục lớn là Làm quen với Vật lí và Sai số phép đo các đại lượng vật lí, chú trọng quy trình 5 bước của phương pháp thực nghiệm (quan sát, đặt câu hỏi, xây dựng giả thuyết, kiểm chứng, rút kết luận).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng dưới đây, em hãy đọc phần **Hiểu gốc vấn đề** để nắm mạch suy luận tự nhiên trước khi bấm máy tính. Sau đó tự nháp nhanh qua 3 ví dụ từ dễ tới khó để cảm giác làm bài tự tin tăng dần.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Phương pháp thực nghiệm, an toàn và hệ đơn vị SI" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Phương pháp thực nghiệm và an toàn:** Mọi quy trình khám phá tự nhiên đều đi theo mạch hợp lí: nhìn thấy hiện tượng lạ $\to$ đặt câu hỏi vì sao $\to$ dự đoán câu trả lời (giả thuyết) $\to$ làm thí nghiệm kiểm tra $\to$ rút ra kết luận (nếu sai thì chỉnh lại giả thuyết). Khi vào phòng thí nghiệm, quy tắc an toàn chỉ xoay quanh việc cách li nguồn nguy hiểm (ngắt điện trước khi sửa mạch, không nhìn thẳng tia laser, đọc nhãn hóa chất trước khi pha).
2. **Đổi đơn vị và phân tích thứ nguyên:** Hãy coi đơn vị như "ngôn ngữ" của hai vế trong một phương trình vật lí. Em không thể cộng $3\text{ mét}$ với $5\text{ giây}$ để ra một con số có nghĩa. Vì vậy, hai vế của bất kì công thức đúng nào cũng bắt buộc phải rút gọn về cùng một **thứ nguyên** (tổ hợp từ $3$ thứ nguyên cơ học cốt lõi là chiều dài $\text{L}$, khối lượng $\text{M}$ và thời gian $\text{T}$). Nhờ ý tưởng này, ngay cả khi quên hệ số công thức, em vẫn kiểm tra được ngay biểu thức nào vô lí.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Quy đổi các đại lượng sau sang đơn vị chuẩn SI:
1. Tốc độ xe máy chạy trên đường là $54\text{ km/h}$.
2. Khối lượng riêng của nhôm là $2{,}7\text{ g/cm}^3$.
3. Khoảng thời gian phát xung điện là $25\text{ ms}$.

**Cùng nghĩ trước khi làm.** Thay từng tiền tố và đơn vị cũ bằng đơn vị $\text{m}$, $\text{kg}$, $\text{s}$ ngay tại đúng vị trí tử số hoặc mẫu số của nó.

:::step-walkthrough
::step{number="1" title="Đổi tốc độ từ km/h sang m/s"}
Ta thay $1\text{ km} = 1000\text{ m}$ và $1\text{ h} = 3600\text{ s}$:
$$54\text{ km/h} = 54 \cdot \frac{1000\text{ m}}{3600\text{ s}} = \frac{54}{3{,}6}\text{ m/s} = 15\text{ m/s}.$$
::
::step{number="2" title="Đổi khối lượng riêng và thời gian"}
- Với khối lượng riêng, chú ý $1\text{ cm}^3 = (10^{-2}\text{ m})^3 = 10^{-6}\text{ m}^3$ và $1\text{ g} = 10^{-3}\text{ kg}$:
  $$2{,}7\text{ g/cm}^3 = 2{,}7 \cdot \frac{10^{-3}\text{ kg}}{10^{-6}\text{ m}^3} = 2700\text{ kg/m}^3.$$
- Với thời gian, tiền tố mili ($\text{m}$) là $10^{-3}$:
  $$25\text{ ms} = 25 \cdot 10^{-3}\text{ s} = 0{,}025\text{ s}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Lực cản của không khí tác dụng lên một vật chuyển động nhanh có dạng $F_c = k \cdot S \cdot v^2$, trong đó $F_c$ là lực (đơn vị $\text{N} = \text{kg}\cdot\text{m/s}^2$), $S$ là diện tích mặt cản ($\text{m}^2$) và $v$ là tốc độ ($\text{m/s}$). Hãy xác định thứ nguyên và đơn vị SI của hệ số $k$, từ đó đoán xem $k$ liên quan tới đại lượng vật lí quen thuộc nào.

:::step-walkthrough
::step{number="1" title="Biến đổi công thức để cô lập đại lượng chưa biết"}
Rút $k$ ra từ biểu thức:
$$k = \frac{F_c}{S \cdot v^2}.$$
::
::step{number="2" title="Thay đơn vị cơ bản của từng đại lượng rồi rút gọn"}
Thay $\text{N} = \text{kg}\cdot\text{m/s}^2$, $S$ tính bằng $\text{m}^2$ và $v^2$ tính bằng $\text{m}^2/\text{s}^2$:
$$[k] = \frac{\text{M}\cdot\text{L}\cdot\text{T}^{-2}}{\text{L}^2 \cdot (\text{L}\cdot\text{T}^{-1})^2} = \frac{\text{M}\cdot\text{L}\cdot\text{T}^{-2}}{\text{L}^4\cdot\text{T}^{-2}} = \text{M}\cdot\text{L}^{-3}.$$
Đơn vị SI của $k$ là $\text{kg/m}^3$, chính là đơn vị của khối lượng riêng không khí.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Công thức $s = v_0 t + \frac{1}{2} a t^3$ có hợp lí về mặt vật lí không?"}
Xét đơn vị từng số hạng: $[s] = \text{m}$, $[v_0 t] = \frac{\text{m}}{\text{s}} \cdot \text{s} = \text{m}$, còn $[a t^3] = \frac{\text{m}}{\text{s}^2} \cdot \text{s}^3 = \text{m}\cdot\text{s}$. Không thể cộng mét với mét nhân giây, nên công thức đó chắc chắn sai.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Khi khảo sát dao động nhỏ của một con lắc đơn, học sinh dự đoán chu kì $T$ (đơn vị $\text{s}$) chỉ phụ thuộc vào chiều dài dây $l$ (đơn vị $\text{m}$) và gia tốc trọng trường $g$ (đơn vị $\text{m/s}^2$) theo công thức $T = C \cdot l^x g^y$, với $C$ là hằng số không thứ nguyên. Hãy tìm cặp số mũ $(x; y)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập hệ phương trình số mũ thứ nguyên"}
Viết thứ nguyên hai vế theo $\text{L}$ (chiều dài) và $\text{T}$ (thời gian):
$$[T] = \text{T}^1 = \text{L}^x \cdot (\text{L}\cdot\text{T}^{-2})^y = \text{L}^{x + y} \cdot \text{T}^{-2y}.$$
Đồng nhất số mũ hai vế:
- Với $\text{T}$: $-2y = 1 \Rightarrow y = -\frac{1}{2}$.
- Với $\text{L}$: $x + y = 0 \Rightarrow x = -y = \frac{1}{2}$.
Vậy $T = C \cdot l^{1/2} g^{-1/2} = C\sqrt{\frac{l}{g}}$.
::
::method-tab{title="Góc nhìn 2: Khử dần đơn vị theo trực giác"}
Muốn vế phải chỉ còn lại giây ($\text{s}$), mà $g$ lại có $\text{s}^2$ nằm dưới mẫu ($\text{m/s}^2$), ta bắt buộc phải đảo $g$ lên tử số dưới dạng $\frac{1}{g}$ (đơn vị $\text{s}^2/\text{m}$).
Để hết đơn vị mét ($\text{m}$) ở mẫu, ta nhân thêm chiều dài $l$ thành tỉ số $\frac{l}{g}$ (đơn vị $\text{s}^2$).
Cuối cùng, lấy căn bậc hai $\sqrt{\frac{l}{g}}$ để từ $\text{s}^2$ hạ về đúng $\text{s}$, tức là $x = \frac{1}{2}$ và $y = -\frac{1}{2}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Xử lí sai số phép đo trực tiếp và làm tròn chuẩn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi em đo trực tiếp cùng một đại lượng $A$ nhiều lần liên tiếp ($A_1, A_2, \dots, A_n$):
- **Giá trị trung bình** $\overline{A} = \frac{A_1 + A_2 + \dots + A_n}{n}$ đứng ở chính giữa đám mây số liệu, giúp các lần bấm hơi nhanh và hơi chậm triệt tiêu lẫn nhau.
- **Sai số ngẫu nhiên tuyệt đối trung bình** $\overline{\Delta A} = \frac{|A_1 - \overline{A}| + |A_2 - \overline{A}| + \dots + |A_n - \overline{A}|}{n}$ đo xem trung bình mỗi lần đo lệch khỏi tâm bao xa.
- **Sai số dụng cụ $\Delta A_{\text{dc}}$** là giới hạn đọc tối thiểu của chính chiếc thước hay đồng hồ (thường lấy bằng $0{,}5$ hoặc $1$ độ chia nhỏ nhất tùy quy ước của đề). Vì không loại trừ được sự trùng hợp xấu nhất giữa hai nguồn lệch, **sai số tuyệt đối** là tổng của hai thành phần: $\Delta A = \overline{\Delta A} + \Delta A_{\text{dc}}$.
- **Quy tắc khớp hàng thập phân:** Nếu sai số $\Delta A$ đã làm tròn tới hàng phần trăm (ví dụ $0{,}12$), thì chữ số hàng phần nghìn của $\overline{A}$ hoàn toàn vô nghĩa vì vùng bất định đã rộng tới hàng phần trăm rồi. Do đó, chữ số cuối cùng của $\overline{A}$ phải dừng đúng ở hàng thập phân của $\Delta A$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một học sinh dùng thước thẳng có độ chia nhỏ nhất $1\text{ mm}$ đo chiều dài quyển sách $4$ lần được kết quả: $24{,}1\text{ cm}$; $24{,}2\text{ cm}$; $24{,}0\text{ cm}$; $24{,}1\text{ cm}$. Lấy sai số dụng cụ bằng một nửa độ chia nhỏ nhất. Hãy viết kết quả đo $l = \overline{l} \pm \Delta l$ theo đơn vị $\text{cm}$.

:::step-walkthrough
::step{number="1" title="Tính giá trị trung bình và sai số ngẫu nhiên"}
$$\overline{l} = \frac{24{,}1 + 24{,}2 + 24{,}0 + 24{,}1}{4} = 24{,}10\text{ cm}.$$
Độ lệch tuyệt đối từng lần đo lần lượt là $0{,}00$; $0{,}10$; $0{,}10$; $0{,}00\text{ cm}$, nên:
$$\overline{\Delta l} = \frac{0 + 0{,}10 + 0{,}10 + 0}{4} = 0{,}05\text{ cm}.$$
::
::step{number="2" title="Cộng sai số dụng cụ và viết kết quả khớp hàng thập phân"}
ĐCNN là $1\text{ mm} = 0{,}1\text{ cm}$, nên $\Delta l_{\text{dc}} = \frac{0{,}1}{2} = 0{,}05\text{ cm}$.
Suy ra $\Delta l = \overline{\Delta l} + \Delta l_{\text{dc}} = 0{,}05 + 0{,}05 = 0{,}10\text{ cm}$ (làm tròn $1$ hoặc $2$ chữ số có nghĩa đều là $0{,}1\text{ cm}$).
Vì $\Delta l = 0{,}1\text{ cm}$ dừng ở hàng phần mười, giá trị trung bình cũng viết dừng ở hàng phần mười:
$$l = 24{,}1 \pm 0{,}1\text{ cm}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong bài thực hành đo thời gian rơi của viên bi từ một độ cao cố định bằng đồng hồ hiện số có ĐCNN $0{,}001\text{ s}$ (lấy $\Delta t_{\text{dc}} = 0{,}001\text{ s}$), học sinh ghi lại $5$ lần đo: $0{,}451\text{ s}$; $0{,}453\text{ s}$; $0{,}580\text{ s}$; $0{,}450\text{ s}$; $0{,}454\text{ s}$. Hãy xử lí bảng số liệu hợp lí và tính sai số tỉ đối $\delta t$.

:::step-walkthrough
::step{number="1" title="Kiểm tra và loại bỏ số liệu nhiễu bất thường"}
Bốn lần đo $1, 2, 4, 5$ đều nằm quanh $0{,}452\text{ s}$, riêng lần $3$ là $0{,}580\text{ s}$ vọt lên tới gần $0{,}13\text{ s}$ (rộng gấp hơn $30$ lần độ phân tán bình thường của $4$ lần còn lại). Đây là lỗi thao tác thả bi hoặc bấm nhầm, cần loại bỏ lần $3$ và tính trên $n = 4$ lần đo hợp lệ.
::
::step{number="2" title="Tính trung bình, sai số tuyệt đối và sai số tỉ đối"}
$$\overline{t} = \frac{0{,}451 + 0{,}453 + 0{,}450 + 0{,}454}{4} = 0{,}452\text{ s}.$$
Các độ lệch là $0{,}001$; $0{,}001$; $0{,}002$; $0{,}002$, nên:
$$\overline{\Delta t} = \frac{0{,}001 + 0{,}001 + 0{,}002 + 0{,}002}{4} = 0{,}0015\text{ s}.$$
Cộng thêm sai số dụng cụ: $\Delta t = 0{,}0015 + 0{,}001 = 0{,}0025\text{ s}$ (nếu làm tròn lên $1$ chữ số có nghĩa là $0{,}003\text{ s}$, viết $t = 0{,}452 \pm 0{,}003\text{ s}$).
Sai số tỉ đối:
$$\delta t = \frac{\Delta t}{\overline{t}} \cdot 100\% = \frac{0{,}003}{0{,}452} \cdot 100\% \approx 0{,}66\%.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu giữ nhầm số liệu nhiễu $0{,}580\text{ s}$ thì chuyện gì xảy ra?"}
Nếu không loại $0{,}580\text{ s}$, giá trị trung bình bị kéo lệch hẳn lên $0{,}478\text{ s}$ và sai số ngẫu nhiên vọt lên hơn $0{,}04\text{ s}$ (sai số tỉ đối tăng vọt gần $10\%$), làm hỏng toàn bộ kết quả thí nghiệm.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Bạn An đo đường kính một viên bi thép bằng thước kẹp thu được $d = 12{,}40 \pm 0{,}05\text{ mm}$. Bạn Bình đo chiều dài sân trường bằng thước cuộn thu được $L = 45{,}2 \pm 0{,}1\text{ m}$. Xét tính đúng sai của hai nhận định: (1) Phép đo của bạn An chính xác hơn vì sai số tuyệt đối chỉ là $0{,}05\text{ mm}$ rất nhỏ so với $0{,}1\text{ m}$; (2) Nếu bạn An đo lặp thêm 10 lần nữa thì vẫn không thể triệt tiêu hết phần sai số $0{,}05\text{ mm}$ nếu đó chủ yếu là sai số dụng cụ.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính chính xác sai số tỉ đối để so sánh"}
Sai số tuyệt đối không dùng để so sánh độ chính xác giữa hai phép đo khác cỡ kích thước; phải dùng sai số tỉ đối:
- Bạn An: $\delta d = \frac{0{,}05}{12{,}40} \cdot 100\% \approx 0{,}40\%$.
- Bạn Bình: $\delta L = \frac{0{,}1}{45{,}2} \cdot 100\% \approx 0{,}22\%$.
Vì $\delta L < \delta d$, phép đo sân trường của bạn Bình có độ chính xác cao hơn. Nhận định (1) là **Sai**.
::
::method-tab{title="Góc nhìn 2: Phân tích nguồn sai số cho nhận định (2)"}
Nhận định (2) là **Đúng**. Việc đo lặp nhiều lần và lấy trung bình chỉ thu nhỏ thành phần sai số ngẫu nhiên $\overline{\Delta d}$ chứ không thể làm nhỏ độ chia của thước kẹp hay độ lệch điểm 0 ($\Delta d_{\text{dc}}$). Vì vậy, $\Delta d$ luôn bị chặn dưới bởi sai số dụng cụ và sai số hệ thống.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Sai số phép đo gián tiếp (tổng, hiệu, tích, thương, lũy thừa)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi không đo trực tiếp mà tính qua công thức từ các đại lượng đo được $X, Y$, vì sao sai số **luôn cộng dồn** dù công thức là phép trừ hay phép chia?

1. **Dạng tổng hoặc hiệu ($F = X \pm Y$):** Giả sử em đo hai đoạn $L_1 = 10 \pm 0{,}1\text{ cm}$ và $L_2 = 15 \pm 0{,}1\text{ cm}$, rồi tính hiệu $L = L_2 - L_1$. Trường hợp xấu nhất có thể xảy ra là $L_2$ bị đo vống lên tới $15{,}1\text{ cm}$ trong khi $L_1$ lại bị đo hụt xuống $9{,}9\text{ cm}$, làm hiệu $L$ vọt lên $5{,}2\text{ cm}$ (lệch $+0{,}2\text{ cm}$). Ngược lại cũng có thể lệch $-0{,}2\text{ cm}$. Vì hai sai số độc lập không hề biết đường triệt tiêu nhau, nên $\Delta F = \Delta X + \Delta Y$ cho cả phép cộng lẫn phép trừ!
2. **Dạng tích, thương hoặc lũy thừa ($F = c \cdot X^a Y^b Z^{-d}$):** Mỗi thừa số lệch một tỉ lệ phần trăm nhỏ; khi nhân hay chia nhiều thừa số, phần trăm sai lệch cộng lại với nhau. Riêng thừa số bậc $n$ (như $t^2 = t \cdot t$) đóng góp sai số tỉ đối $n$ lần, nên:
   $$\delta F = |a|\delta X + |b|\delta Y + |d|\delta Z.$$

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Dùng đồng hồ bấm giây và thước mét đo chuyển động thẳng đều của một xe đồ chơi, thu được quãng đường $s = 2{,}40 \pm 0{,}02\text{ m}$ và thời gian $t = 4{,}0 \pm 0{,}1\text{ s}$. Tính kết quả tốc độ trung bình $v = \frac{s}{t}$ (làm tròn $\Delta v$ lấy $2$ chữ số có nghĩa).

:::step-walkthrough
::step{number="1" title="Tính giá trị trung bình và sai số tỉ đối"}
$$\overline{v} = \frac{\overline{s}}{\overline{t}} = \frac{2{,}40}{4{,}0} = 0{,}60\text{ m/s}.$$
Sai số tỉ đối của phép chia vẫn là phép cộng:
$$\delta v = \delta s + \delta t = \frac{0{,}02}{2{,}40} + \frac{0{,}1}{4{,}0} \approx 0{,}00833 + 0{,}025 = 0{,}03333 \text{ (tức } 3{,}33\%\text{)}.$$
::
::step{number="2" title="Suy ra sai số tuyệt đối và ghi kết quả"}
$$\Delta v = \delta v \cdot \overline{v} = 0{,}03333 \cdot 0{,}60 = 0{,}020\text{ m/s}.$$
Làm tròn $2$ chữ số có nghĩa được $\Delta v = 0{,}020\text{ m/s}$ (hoặc $1$ chữ số có nghĩa là $0{,}02\text{ m/s}$), khớp hàng phần trăm với $\overline{v} = 0{,}60\text{ m/s}$:
$$v = 0{,}60 \pm 0{,}02\text{ m/s}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Để đo khối lượng riêng của một khối trụ kim loại đặc, học sinh đo được khối lượng $m = 540 \pm 2\text{ g}$, đường kính đáy $d = 4{,}00 \pm 0{,}02\text{ cm}$ và chiều cao $h = 15{,}9 \pm 0{,}1\text{ cm}$. Biết $\rho = \frac{4m}{\pi d^2 h}$ (lấy $\pi \approx 3{,}1416$, coi sai số của $\pi$ bằng $0$). Tính sai số tỉ đối $\delta \rho$ và kết quả đo $\rho$ theo $\text{g/cm}^3$.

:::step-walkthrough
::step{number="1" title="Tính giá trị trung bình khối lượng riêng"}
$$\overline{\rho} = \frac{4 \cdot 540}{\pi \cdot 4{,}00^2 \cdot 15{,}9} \approx \frac{2160}{799{,}22} \approx 2{,}703\text{ g/cm}^3.$$
::
::step{number="2" title="Cộng sai số tỉ đối chú ý số mũ 2 ở đường kính"}
$$\delta \rho = \delta m + 2\delta d + \delta h = \frac{2}{540} + 2\cdot\frac{0{,}02}{4{,}00} + \frac{0{,}1}{15{,}9} \approx 0{,}37\% + 1{,}00\% + 0{,}63\% = 2{,}00\%.$$
Suy ra $\Delta \rho = 2{,}00\% \cdot 2{,}703 \approx 0{,}054\text{ g/cm}^3$. Lấy $\Delta \rho$ đến hàng phần trăm ($0{,}05$ hoặc $0{,}06$ nếu làm tròn lên), giá trị trung bình dừng ở hàng phần trăm:
$$\rho = 2{,}70 \pm 0{,}05\text{ g/cm}^3.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thành phần nào đóng góp nhiều sai số nhất cho phép đo $\rho$?"}
Đường kính $d$ dù đo rất cẩn thận đến $0{,}02\text{ cm}$ nhưng vì nằm ở lũy thừa bậc $2$ nên sai số tỉ đối nhân đôi thành $1{,}00\%$, chiếm đúng một nửa tổng sai số $2{,}00\%$ của phép đo $\rho$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong thí nghiệm đo gia tốc rơi tự do $g = \frac{2h}{t^2}$, học sinh đo được độ cao $h = 0{,}800 \pm 0{,}002\text{ m}$ và thời gian rơi $t = 0{,}404 \pm 0{,}002\text{ s}$. Hãy tính kết quả đo $g$ (lấy $\Delta g$ có $2$ chữ số có nghĩa) và chỉ ra nên nâng cấp dụng cụ đo $h$ hay đo $t$ để giảm sai số của $g$ hiệu quả nhất.

:::method-compare
::method-tab{title="Góc nhìn 1: Quy tắc cộng sai số tỉ đối"}
Tính giá trị trung bình:
$$\overline{g} = \frac{2 \cdot 0{,}800}{0{,}404^2} \approx 9{,}803\text{ m/s}^2.$$
Tính sai số tỉ đối:
$$\delta g = \delta h + 2\delta t = \frac{0{,}002}{0{,}800} + 2\cdot\frac{0{,}002}{0{,}404} \approx 0{,}25\% + 0{,}99\% = 1{,}24\%.$$
Suy ra $\Delta g = 1{,}24\% \cdot 9{,}803 \approx 0{,}1216\text{ m/s}^2$. Làm tròn $\Delta g$ lấy $2$ chữ số có nghĩa được $0{,}12\text{ m/s}^2$, đồng bộ $\overline{g}$ về hàng phần trăm:
$$g = 9{,}80 \pm 0{,}12\text{ m/s}^2.$$
Vì đóng góp của $t$ ($0{,}99\%$) gấp gần $4$ lần đóng góp của $h$ ($0{,}25\%$), cần ưu tiên nâng cấp phép đo thời gian $t$.
::
::method-tab{title="Góc nhìn 2: Chặn khoảng cực đại và cực tiểu"}
Để tìm giá trị lớn nhất của phân số $g$, lấy tử số lớn nhất và mẫu số nhỏ nhất; ngược lại cho giá trị nhỏ nhất:
- $g_{\max} = \frac{2(0{,}800 + 0{,}002)}{(0{,}404 - 0{,}002)^2} \approx 9{,}925\text{ m/s}^2$.
- $g_{\min} = \frac{2(0{,}800 - 0{,}002)}{(0{,}404 + 0{,}002)^2} \approx 9{,}682\text{ m/s}^2$.
Tâm khoảng: $\overline{g} = \frac{g_{\max} + g_{\min}}{2} \approx 9{,}804\text{ m/s}^2$; bán kính khoảng: $\Delta g = \frac{g_{\max} - g_{\min}}{2} \approx 0{,}122\text{ m/s}^2$.
Làm tròn giống cách trên cũng thu được $g = 9{,}80 \pm 0{,}12\text{ m/s}^2$. Cách này cực kì hữu ích khi gặp biểu thức phức tạp vừa có cộng trừ vừa có nhân chia hoặc hàm lượng giác.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Bảng số liệu và đồ thị tuyến tính hóa thực nghiệm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong đề thi THPT mới, bài toán thực nghiệm rất hay cho bảng nhiều cặp đo $(h_i; t_i)$ thay vì chỉ một độ cao cố định. Vì $h = \frac{1}{2}g t^2$ là đường cong parabol nên nhìn bằng mắt rất khó ước lượng đúng $g$ hay phát hiện lỗi hệ thống. Bí quyết của nhà thực nghiệm là **tuyến tính hóa**: đặt trục tung là $h$ và trục hoành là $t^2$. Khi đó công thức trở thành đường thẳng $y = a x$ với hệ số góc $a = \frac{1}{2}g$. Nếu các điểm đo xếp thành đường thẳng đẹp nhưng lại cắt trục tung ở một điểm khác $0$, ta phát hiện ngay thiết bị đang bị lệch điểm $0$ (sai số hệ thống).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên mặt một ampe kế có các vạch chia liên tiếp ghi số $0; 0{,}5; 1{,}0; 1{,}5; 2{,}0\text{ A}$, giữa $0$ và $0{,}5\text{ A}$ được chia đều làm $5$ khoảng nhỏ. Kim chỉ thị đứng đúng vạch thứ $3$ sau số $1{,}0\text{ A}$. Hãy xác định độ chia nhỏ nhất, giới hạn đo (nếu vạch cuối là $2{,}0\text{ A}$) và giá trị cường độ dòng điện đọc được kèm sai số dụng cụ bằng một nửa ĐCNN.

:::step-walkthrough
::step{number="1" title="Xác định ĐCNN và giá trị chỉ trên thang đo"}
Mỗi khoảng nhỏ ứng với $\frac{0{,}5}{5} = 0{,}1\text{ A}$, vậy ĐCNN là $0{,}1\text{ A}$ và giới hạn đo là $2{,}0\text{ A}$.
Kim ở vạch thứ $3$ sau $1{,}0\text{ A}$ nên giá trị đọc là $1{,}0 + 3 \cdot 0{,}1 = 1{,}3\text{ A}$.
::
::step{number="2" title="Ghi kết quả kèm sai số dụng cụ"}
Sai số dụng cụ $\Delta I_{\text{dc}} = \frac{0{,}1}{2} = 0{,}05\text{ A}$. Vì sai số ở hàng phần trăm, giá trị đọc viết khớp hàng phần trăm là $1{,}30 \pm 0{,}05\text{ A}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một nhóm học sinh thả rơi bi thép từ $4$ độ cao khác nhau và vẽ đồ thị sự phụ thuộc của $h$ ($\text{m}$) theo $t^2$ ($\text{s}^2$). Đường thẳng khớp tốt nhất đi qua gốc tọa độ $(0; 0)$ và đi qua điểm $(0{,}16\text{ s}^2; 0{,}784\text{ m})$. Hãy tính gia tốc rơi tự do $g$ từ độ dốc đồ thị này.

:::step-walkthrough
::step{number="1" title="Liên hệ độ dốc đường thẳng với đại lượng vật lí"}
Từ $h = \frac{1}{2}g \cdot t^2$, nếu xem $y = h$ và $x = t^2$ thì hệ số góc đường thẳng là:
$$a = \frac{\Delta h}{\Delta (t^2)} = \frac{1}{2}g.$$
::
::step{number="2" title="Tính gia tốc rơi tự do từ hai điểm trên đường thẳng"}
$$a = \frac{0{,}784 - 0}{0{,}16 - 0} = 4{,}9\text{ m/s}^2 \Rightarrow g = 2a = 9{,}8\text{ m/s}^2.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai bối cảnh thí nghiệm).** Một học sinh đo gia tốc rơi tự do $g$ bằng cổng quang điện ở các độ cao $h$ khác nhau, thu được bảng số liệu sau:
- $h = 0{,}45\text{ m}$: $t = 0{,}302\text{ s}$
- $h = 0{,}80\text{ m}$: $t = 0{,}403\text{ s}$
- $h = 1{,}25\text{ m}$: $t = 0{,}504\text{ s}$

Xét tính đúng sai của bốn phát biểu:
- a) Phép đo $g$ từ thí nghiệm này là phép đo gián tiếp.
- b) Nếu vẽ đồ thị $h$ theo $t^2$, các điểm đo gần như thẳng hàng với hệ số góc khoảng $4{,}9\text{ m/s}^2$.
- c) Nếu đo lặp lại tại $h = 0{,}80\text{ m}$ thêm $20$ lần thì sai số hệ thống do cổng quang bị đặt lệch $2\text{ mm}$ sẽ biến mất.
- d) Khi tăng độ cao $h$ gấp đôi thì thời gian rơi $t$ tăng gấp đôi.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo tuyến tính hóa và bản chất sai số"}
- Ý a) **Đúng**, vì $g$ được tính qua công thức $g = \frac{2h}{t^2}$ từ hai phép đo trực tiếp $h$ và $t$.
- Ý b) **Đúng**. Tính các giá trị $t^2$ lần lượt là $0{,}0912$; $0{,}1624$; $0{,}2540\text{ s}^2$. Tỉ số $\frac{h}{t^2}$ xấp xỉ $4{,}93$; $4{,}93$; $4{,}92\text{ m/s}^2$, tức hệ số góc gần $4{,}9\text{ m/s}^2$ (ứng với $g \approx 9{,}85\text{ m/s}^2$).
- Ý c) **Sai**, vì độ lệch vị trí cổng quang $2\text{ mm}$ là sai số hệ thống; đo lặp nhiều lần chỉ giảm sai số ngẫu nhiên chứ không sửa được vị trí cổng quang.
- Ý d) **Sai**, vì $h \propto t^2$ nên khi $h$ tăng $2$ lần thì $t$ chỉ tăng $\sqrt{2}$ lần.
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh tỉ lệ từ bảng số liệu"}
Nhìn nhanh hai dòng đầu và dòng cuối của bảng:
- Độ cao $0{,}45\text{ m} \to 1{,}25\text{ m}$ tăng khoảng $2{,}78$ lần, trong khi thời gian từ $0{,}302\text{ s} \to 0{,}504\text{ s}$ chỉ tăng $1{,}67$ lần ($\approx \sqrt{2{,}78}$). Điều này bác bỏ ngay ý d) mà không cần lập bảng bình phương hết toàn bộ.
- Lấy dòng $h = 0{,}80\text{ m}, t = 0{,}403\text{ s}$ tính nhẩm $t^2 \approx 0{,}1624 \Rightarrow \frac{h}{t^2} \approx 4{,}93$, xác nhận ngay ý b) Đúng.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều bạn tính đúng hết cả bài thực hành nhưng vẫn mất điểm ở dòng cuối cùng chỉ vì bốn thói quen nhỏ dưới đây. Em đọc qua một lượt để biết cách tự rà lại bài trong vài giây.

::trap-alert{title="Vướng 1: Lệch hàng thập phân khi viết kết quả đo"}
Nhiều bạn tính được $\overline{g} = 9{,}803$ và $\Delta g = 0{,}12$ rồi chép nguyên xi thành $9{,}803 \pm 0{,}12$. Nhưng nếu vùng không chắc chắn đã rộng $\pm 0{,}12$ (ở hàng phần trăm), con số $3$ ở hàng phần nghìn không còn ý nghĩa đo lường. **Cách tự gỡ:** Luôn chốt $\Delta A$ trước (thường lấy $1$ hoặc $2$ chữ số có nghĩa), xem chữ số cuối của $\Delta A$ đứng ở hàng nào rồi cắt làm tròn $\overline{A}$ dừng ở đúng hàng đó ($9{,}80 \pm 0{,}12$).
::

::trap-alert{title="Vướng 2: Trừ sai số ở phép trừ hoặc phép chia"}
Khi gặp $L = L_2 - L_1$ hay $v = \frac{s}{t}$, nhiều bạn theo quán tính viết $\Delta L = \Delta L_2 - \Delta L_1$ (ra sai số bằng $0$ nếu dùng cùng một cây thước!) hoặc $\delta v = \delta s - \delta t$. **Cách tự gỡ:** Nhớ một nguyên tắc duy nhất là mọi nguồn bất định chỉ có thể làm kết quả mù mờ thêm chứ không tự triệt tiêu giúp ta, nên sai số tuyệt đối (với tổng, hiệu) và sai số tỉ đối (với tích, thương) **luôn mang dấu cộng**.
::

::trap-alert{title="Vướng 3: Quên sai số dụng cụ hoặc bỏ quên số mũ"}
Có hai chỗ hay bị rơi rụng lúc bấm máy: một là tính xong $\overline{\Delta A}$ rồi quên cộng $\Delta A_{\text{dc}}$ để ra $\Delta A$; hai là gặp $g = \frac{2h}{t^2}$ lại viết $\delta g = \delta h + \delta t$ mà quên nhân $2$ trước $\delta t$. **Cách tự gỡ:** Viết khung công thức có chữ "dc" ở cuối ($\Delta A = \overline{\Delta A} + \Delta A_{\text{dc}}$) và khoanh tròn mọi số mũ ở mẫu hay tử trước khi cộng $\delta$.
::

::trap-alert{title="Vướng 4: Nhầm rằng đo nhiều lần sẽ giảm được sai số hệ thống"}
Trong câu hỏi Đúng/Sai thực nghiệm, rất hay gặp phát biểu: "Để khắc phục việc thước bị mòn mất $1\text{ mm}$ ở đầu số $0$, học sinh đo lặp lại $10$ lần rồi lấy trung bình". **Cách tự gỡ:** Tự hỏi xem phép đo thứ $11$ có làm đầu thước mọc dài lại $1\text{ mm}$ không. Nếu câu trả lời là Không, đó là sai số hệ thống, chỉ sửa được bằng cách hiệu chuẩn dụng cụ hoặc đổi mốc đọc (ví dụ đo từ vạch $1{,}0\text{ cm}$ rồi trừ đi $1{,}0\text{ cm}$).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi thiết kế bài học tương tác, sinh đề luyện tập và kiểm tra hiển thị cho Chương 1 Vật lí 10:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM cho bảng số liệu đo 5 lần, bảng 7 đơn vị cơ bản SI và tiền tố thập phân; các hộp cảnh báo, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`), `StemMarkdownRenderer` (hỗ trợ `\overline{A}`, `\Delta A`, `\pm`, `\frac`, `\delta`, `\mu`, `\pi`, lũy thừa $10^{-6}$), và `LogicTileSorterManipulative` (phân loại tình huống vào Sai số hệ thống / Sai số ngẫu nhiên hoặc ghép biển báo an toàn thí nghiệm).
- **Nâng cấp parser LaTeX (`StemMarkdownRenderer.tsx`):** Bổ sung `\begin{aligned}` cho biến đổi nhiều dòng, `\cancel{...}` để gạch giản ước đơn vị khi phân tích thứ nguyên, và `\si{...}` (hoặc khoảng trắng mỏng chuẩn giữa số và đơn vị đứng thẳng).
- **Khối mới đề xuất (`::experiment-lab-card` P0, `::unit-checklist` P1, và `ExperimentDataLabManipulative` P1):**

````markdown
::experiment-lab-card{id="lab-10-freefall-error" title="Đo gia tốc rơi tự do bằng cổng quang điện"}
- Dụng cụ: Thước có ĐCNN $1\text{ mm}$, đồng hồ đo thời gian hiện số có ĐCNN $0{,}001\text{ s}$.
- Bảng số liệu: $h = 0{,}800\text{ m}$; 5 lần đo $t$ lần lượt $0{,}403; 0{,}405; 0{,}404; 0{,}406; 0{,}402\text{ s}$.
- Yêu cầu: Xác định $\overline{t}$, $\Delta t$, $\delta g$ và viết kết quả $g = \overline{g} \pm \Delta g$.
::
````

````markdown
::unit-checklist{topic="sai-so-do-luong"}
- [ ] Đổi toàn bộ chiều dài về $\text{m}$, thời gian về $\text{s}$, khối lượng về $\text{kg}$.
- [ ] Kiểm tra sai số dụng cụ đề cho bằng $0{,}5$ ĐCNN hay $1$ ĐCNN.
- [ ] Đối chiếu hàng thập phân cuối cùng của $\overline{A}$ và $\Delta A$.
::
````

- **`ExperimentDataLabManipulative` (P1):** Cho phép học sinh tích chọn hoặc loại bỏ điểm đo nhiễu trên bảng số liệu, quan sát đường thẳng tuyến tính hóa $(h - t^2)$ cập nhật hệ số góc và sai số theo thời gian thực.

### Trình tự bài giảng gợi ý và liên kết đề thi

1. **Trình tự gợi ý 5 bước:** Mở bài 30 giây bằng ảnh 2 cây thước ĐCNN $1\text{ cm}$ và $1\text{ mm}$ $\to$ Thẻ bia phi tiêu 4 góc minh họa sai số hệ thống và ngẫu nhiên $\to$ Bảng 2 cột (phép đo trực tiếp so với gián tiếp) $\to$ Checklist ghi kết quả 3 bước $\to$ Thực hành mini lọc 1 điểm đo nhiễu.

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Lồng ghép đọc ĐCNN thước/nhiệt kế, xử lí bảng số liệu và sai số vào Phần II Đúng/Sai | NB đến VD | Thực hành Vật lí nhiệt 12, Dao động 11 |
| ĐGNL HSA, V-ACT | Bài đọc ngắn có bảng số liệu thực nghiệm, suy luận nguyên nhân lệch lí thuyết, lọc điểm nhiễu | TH đến VD | Phân tích số liệu Khoa học tự nhiên |
| ĐGTD TSA | Phân tích thứ nguyên suy ra cấu trúc công thức mới (chu kì con lắc, lực cản chất lưu) | VD đến VDC | Toàn bộ Cơ học và Nhiệt học |

- **Ma trận bài tập tương tự:** Nhóm A (NB, 4 câu: biển báo an toàn, 7 đơn vị SI, phân biệt trực tiếp/gián tiếp, sai số ngẫu nhiên/hệ thống); Nhóm B (TH, 4 câu Phần I và III: tính $\overline{x}, \Delta x, \delta A$, làm tròn chuẩn); Nhóm C (VD, 2 câu Phần II Đúng/Sai bối cảnh thí nghiệm đo tốc độ, khối lượng riêng hoặc bước sóng); Nhóm D (VD đến VDC, 2 câu Phần III Trả lời ngắn tính $\Delta g$ hoặc $\Delta \rho$ làm tròn đúng hàng thập phân).

### Điểm mù kỹ thuật cần lưu ý

1. **Quy ước sai số dụng cụ khác nhau giữa các trường và bộ sách:** Có nơi lấy $\Delta A_{\text{dc}} = 0{,}5$ ĐCNN, có nơi lấy $1$ ĐCNN (đặc biệt với đồng hồ hiện số). Đề bài trên Ahademy phải luôn nêu rõ quy ước này để học sinh không phải đoán.
2. **Dấu phẩy thập phân `,` và dấu chấm `.` ở `ShortResponseQuestion`:** Giao diện luyện Phần III nên chấp nhận cả dấu phẩy và dấu chấm khi chấm, đồng thời nhắc học sinh quy tắc phiếu thi thật dùng dấu phẩy `,` và tối đa $4$ kí tự (kể cả dấu trừ và dấu phẩy).
3. **Liên kết chéo liên môn Hóa học và Sinh học 10:** Kỹ năng đọc vạch chia ống đong, cân phân tích, chữ số có nghĩa dùng chung trực tiếp với Hóa 10 và thực hành Sinh 10; nên gắn thẻ tái sử dụng liên môn.
4. **Bảng số liệu 6 cột trên màn hình 375px:** Cần cuộn ngang có cố định cột đầu tiên (`sticky first column`) và dùng `tabular-nums` để học sinh đối chiếu các chữ số thập phân thẳng hàng.
5. **Thiếu kho ảnh đọc dụng cụ đo thật:** Nên bổ sung kho hình SVG sắc nét cho thước kẹp du xích, panme, ampe kế nhiều thang đo để học sinh rèn bước đọc số liệu thô.
