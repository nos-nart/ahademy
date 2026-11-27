---
topicId: phys-12-ch2-ideal-gas
subject: physics
grade: 12
chapterNumber: 2
title: Khí lí tưởng
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: very_high
  hocKy: high
  dgnl: high
estimatedStudyHours: 18
prerequisites:
  - phys-10-ch3-dynamics
  - phys-10-ch5-momentum
  - phys-12-ch1-thermal-physics
unlocks:
  - phys-12-ch4-nuclear-physics
---

# Chương 2: Khí lí tưởng

## 1. Bắt đầu nhẹ nhàng: Hai góc nhìn cùng kể một câu chuyện

Khi mới bước vào Chương 2, nhiều bạn thường ngợp trước một loạt tên định luật (Boyle, Charles, Clapeyron), ba hệ tọa độ đồ thị xoay vòng $(p-V)$, $(p-T)$, $(V-T)$ và đủ kiểu đơn vị từ $\text{Pa}$, $\text{atm}$, $\text{mmHg}$ đến $\text{bar}$. Nhưng nếu lùi lại một bước nhìn từ trên cao, toàn bộ Chương 2 thực chất chỉ kể một câu chuyện rất gọn: **cùng một khối khí nhưng có hai cách nhìn song song bổ sung cho nhau**.

Hãy thử hình dung căn phòng kín chứa đầy hàng triệu quả bóng tennis bật nảy hỗn loạn không ngừng và đập vào bốn bức tường:

- **Áp suất chính là mức độ "dội bom" lên tường.** Muốn áp suất tăng lên, em chỉ có ba cách tự nhiên: (1) ép căn phòng hẹp lại để bóng va chạm vào tường dày đặc hơn (định luật Boyle: $V$ giảm thì $p$ tăng), (2) bơm thêm nhiều bóng vào phòng (tăng số mol $n$ hoặc mật độ $\mu$), hoặc (3) làm các quả bóng bay nhanh hơn bằng cách tăng nhiệt độ $T$, khiến mỗi cú va chạm vừa mạnh hơn vừa thường xuyên hơn.
- **Nhiệt độ tuyệt đối $T$ chính là đồng hồ đo tốc độ chuyển động của các phân tử.** Động năng tịnh tiến trung bình của mỗi phân tử khí $E_{\text{đ}} = \frac{3}{2} k_B T$ chỉ phụ thuộc duy nhất vào $T$, hoàn toàn không quan tâm đó là phân tử hiđrô nhẹ tênh hay ôxi nặng gấp 16 lần.

Cơ chế đơn giản đó điều khiển hàng loạt thiết bị quen thuộc quanh em: bóng thám không khí tượng chỉ được bơm căng một phần ở mặt đất để khi lên tầng bình lưu (áp suất ngoài giảm mạnh) bóng nở rộng ra mà không nổ sớm; khinh khí cầu bay lên nhờ đốt nóng không khí làm khối lượng riêng giảm xuống nhỏ hơn không khí lạnh bên ngoài; cảm biến áp suất lốp ô tô (TPMS), bình dưỡng khí thợ lặn và túi khí an toàn đều tính toán trực tiếp từ các phương trình của chương này.

Trước khi mở các thẻ bài tập, em nhớ nhanh ba quy chuẩn đổi đơn vị để không bao giờ trượt chân:
- **Áp suất $p$:** $1\text{ atm} \approx 1{,}013 \cdot 10^5\text{ Pa} \approx 760\text{ mmHg}$; $1\text{ bar} = 10^5\text{ Pa}$; $1\text{ mmHg} \approx 133{,}3\text{ Pa}$.
- **Thể tích $V$ và nhiệt độ $T$:** $1\text{ lít} = 1\text{ dm}^3 = 10^{-3}\text{ m}^3$; $1\text{ cm}^3 = 1\text{ mL} = 10^{-6}\text{ m}^3$; nhiệt độ luôn đổi sang Kelvin $T = t(^\circ\text{C}) + 273$ (hoặc $+273{,}15$).
- **Hằng số đi cặp:** Dùng chuẩn SI ($\text{Pa}$, $\text{m}^3$) thì lấy $R = 8{,}31\text{ J/(mol}\cdot\text{K)}$; dùng bộ thực dụng ($\text{atm}$, $\text{lít}$) thì lấy $R = 0{,}082\text{ atm}\cdot\text{lít/(mol}\cdot\text{K)}$. Hằng số Boltzmann $k_B = \frac{R}{N_A} \approx 1{,}38 \cdot 10^{-23}\text{ J/K}$ với $N_A = 6{,}02 \cdot 10^{23}\text{ mol}^{-1}$. Khi tính tốc độ căn quân phương $v_{\text{rms}} = \sqrt{\frac{3RT}{M}}$, khối lượng mol $M$ bắt buộc đổi sang $\text{kg/mol}$ (ví dụ $\text{O}_2$ có $M = 32 \cdot 10^{-3}\text{ kg/mol}$).

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều đi qua 4 trụ cột: Mô hình động học phân tử, Các đẳng quá trình (Boyle, Charles, đẳng tích), Phương trình trạng thái / Clapeyron, và Áp suất động học kèm động năng phân tử:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách thành 5 bài trong Chương II, có bài thực hành khảo sát định luật Boyle hoặc Charles.
- **Chân trời sáng tạo (CTST):** Gồm 4 bài trong Chương 2, trình bày rất kĩ bài toán ống thủy tinh chứa giọt thủy ngân và phép chuyển đổi giữa ba hệ tọa độ đồ thị $(p-V)$, $(p-T)$, $(V-T)$.
- **Cánh diều (CD):** Trình bày Chủ đề 2 gồm 4 bài, chú trọng thí nghiệm đo áp suất theo thể tích bằng xi-lanh kết nối cảm biến áp suất số và tuyến tính hóa đồ thị $(p - \frac{1}{V})$.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ bên dưới, em sẽ thấy các công thức không còn là những mảnh rời rạc phải học vẹt nữa, mà đều mọc ra tự nhiên từ bảo toàn số mol, cân bằng lực và hình học đồ thị.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Đẳng quá trình, ống thủy ngân và pít-tông" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi lượng khí bị giam kín không thoát ra ngoài ($n$ không đổi), phương trình Clapeyron $pV = nRT$ biến thành một đại lượng bất biến cực gọn:
$$\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}.$$
Em không cần nhớ rời từng tên định luật miễn hiểu rằng: đại lượng nào được giữ không đổi thì cứ gạch bỏ nó ở hai vế là xong (chẳng hạn $T$ không đổi thì còn $p_1 V_1 = p_2 V_2$). Riêng với các bài có giọt thủy ngân hay pít-tông di chuyển, thông số áp suất $p$ không cho sẵn mà được giấu trong **điều kiện cân bằng lực**: vật ngăn cách đứng yên khi lực khí bên trong đẩy ra cân bằng đúng với lực khí quyển bên ngoài cộng trọng lượng (và lực lò xo nếu có) ép vào.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một bọt khí nổi lên từ đáy hồ sâu $h = 10\text{ m}$ lên sát mặt hồ. Nhiệt độ ở đáy hồ là $7^\circ\text{C}$, ở mặt hồ là $27^\circ\text{C}$. Áp suất khí quyển trên mặt hồ là $p_0 = 10^5\text{ Pa}$, khối lượng riêng của nước là $\rho = 1000\text{ kg/m}^3$, gia tốc trọng trường $g = 10\text{ m/s}^2$. Thể tích bọt khí khi lên sát mặt hồ tăng lên bao nhiêu lần so với ở đáy hồ?

**Cùng nghĩ trước khi làm.** Dưới đáy hồ sâu $10\text{ m}$, bọt khí chịu áp suất của những lớp nào đè lên? Và nhiệt độ đã đổi sang Kelvin chưa?

:::step-walkthrough
::step{number="1" title="Xác định trạng thái ở đáy hồ (1) và sát mặt hồ (2)"}
- Ở đáy hồ: $p_1 = p_0 + \rho g h = 10^5 + 1000 \cdot 10 \cdot 10 = 2 \cdot 10^5\text{ Pa}$; $T_1 = 7 + 273 = 280\text{ K}$.
- Ở sát mặt hồ: $p_2 = p_0 = 10^5\text{ Pa}$; $T_2 = 27 + 273 = 300\text{ K}$.
::
::step{number="2" title="Áp dụng phương trình trạng thái tìm tỉ số thể tích"}
$$\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2} \Rightarrow \frac{V_2}{V_1} = \frac{p_1}{p_2} \cdot \frac{T_2}{T_1} = \frac{2 \cdot 10^5}{10^5} \cdot \frac{300}{280} = \frac{15}{7} \approx 2{,}14\text{ lần}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một ống thủy tinh tiết diện đều, một đầu kín một đầu hở, đặt nằm ngang. Bên trong có cột không khí dài $l_1 = 20\text{ cm}$ bị giam bởi một cột thủy ngân dài $h = 15\text{ cm}$. Áp suất khí quyển là $p_0 = 75\text{ cmHg}$ và nhiệt độ không đổi. Dựng ống thẳng đứng sao cho miệng ống hướng xuống dưới (giả sử ống đủ dài để thủy ngân không chảy ra ngoài). Tìm chiều dài cột không khí lúc này.

:::step-walkthrough
::step{number="1" title="Xác định áp suất cột khí bằng cân bằng lực theo từng tư thế"}
- Khi ống đặt nằm ngang: trọng lực cột thủy ngân hướng xuống vuông góc với trục ống nên không ép vào cột khí. Áp suất khí bên trong đúng bằng áp suất khí quyển: $p_1 = p_0 = 75\text{ cmHg}$.
- Khi dựng thẳng đứng miệng hướng xuống dưới: khí quyển từ dưới đẩy cột thủy ngân lên, còn trọng lực cột thủy ngân kéo nó tụt xuống phụ với khí bên trong, nên $p_2 + h = p_0 \Rightarrow p_2 = p_0 - h = 75 - 15 = 60\text{ cmHg}$.
::
::step{number="2" title="Áp dụng định luật Boyle ($T$ không đổi, $V = S \cdot l$)"}
Vì tiết diện $S$ không đổi, tỉ số thể tích chính là tỉ số chiều dài cột khí:
$$p_1 l_1 = p_2 l_2 \Rightarrow l_2 = \frac{75 \cdot 20}{60} = 25\text{ cm}.$$
(Chú ý: nếu miệng ống hướng lên trên thì cột thủy ngân đè thêm lên cột khí nên $p = p_0 + h = 90\text{ cmHg}$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Ống thủy tinh phải dài tối thiểu bao nhiêu để thủy ngân không chảy ra khi lật úp?"}
Cột khí dãn ra tới $l_2 = 25\text{ cm}$, cộng với đoạn thủy ngân dài $15\text{ cm}$, nên ống phải dài tối thiểu $25 + 15 = 40\text{ cm}$. Nếu ống ban đầu chỉ dài $36\text{ cm}$, thủy ngân sẽ bị tràn ra một phần khi lật úp.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một xi-lanh đặt thẳng đứng chứa một lượng khí lí tưởng dưới một pít-tông khối lượng $M = 2\text{ kg}$, tiết diện $S = 20\text{ cm}^2$. Pít-tông được nối với đáy dưới của xi-lanh bằng một lò xo nhẹ có độ cứng $k = 100\text{ N/m}$ nằm bên trong khoang khí. Ban đầu ở nhiệt độ $27^\circ\text{C}$, lò xo không biến dạng và pít-tông cách đáy dưới $h_1 = 30\text{ cm}$. Áp suất khí quyển là $p_0 = 10^5\text{ Pa}$, lấy $g = 10\text{ m/s}^2$. Cần đun nóng khí lên tới nhiệt độ nào (theo $^\circ\text{C}$) để pít-tông dịch chuyển lên thêm đoạn $x = 10\text{ cm}$?

:::method-compare
::method-tab{title="Góc nhìn 1: Cân bằng lực pít-tông rồi lập phương trình trạng thái"}
Đổi $S = 20 \cdot 10^{-4}\text{ m}^2 = 2 \cdot 10^{-3}\text{ m}^2$.
- Trạng thái 1 ($T_1 = 300\text{ K}$, $h_1 = 0{,}3\text{ m}$): lò xo chưa biến dạng, pít-tông cân bằng dưới khí quyển và trọng lực:
  $$p_1 = p_0 + \frac{Mg}{S} = 10^5 + \frac{2 \cdot 10}{2 \cdot 10^{-3}} = 1{,}1 \cdot 10^5\text{ Pa}.$$
- Trạng thái 2 ($h_2 = 0{,}4\text{ m}$): lò xo bị kéo dãn đoạn $x = 0{,}1\text{ m}$, kéo pít-tông xuống thêm một lực $F_{\text{đh}} = kx = 100 \cdot 0{,}1 = 10\text{ N}$. Khí phải đẩy mạnh hơn để cân bằng:
  $$p_2 = p_1 + \frac{kx}{S} = 1{,}1 \cdot 10^5 + \frac{10}{2 \cdot 10^{-3}} = 1{,}15 \cdot 10^5\text{ Pa}.$$
Áp dụng $\frac{p_1 h_1}{T_1} = \frac{p_2 h_2}{T_2}$:
$$T_2 = 300 \cdot \frac{1{,}15 \cdot 10^5}{1{,}1 \cdot 10^5} \cdot \frac{0{,}4}{0{,}3} \approx 418{,}2\text{ K} \Rightarrow t_2 \approx 145{,}2^\circ\text{C}.$$
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh áp suất tăng thêm do lò xo"}
Khi pít-tông đi lên đoạn $x$, các thành phần không đổi gồm khí quyển $p_0$ và trọng lượng $Mg/S$ giữ nguyên mức $p_1 = 1{,}1 \cdot 10^5\text{ Pa}$. Chỉ có lực đàn hồi tăng tuyến tính theo độ dãn $x$, đóng góp phần áp suất phụ $\Delta p = \frac{kx}{S} = 0{,}05 \cdot 10^5\text{ Pa}$. Nhờ tách riêng $p_2 = p_1 + \Delta p$ như vậy, em kiểm tra lại cực nhanh: chiều cao tăng $\frac{4}{3}$ lần, áp suất tăng $\frac{23}{22}$ lần, nên $T_2 = 300 \cdot \frac{4}{3} \cdot \frac{23}{22} = \frac{4600}{11} \approx 418{,}2\text{ K}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Lượng khí thay đổi, bơm khí và khinh khí cầu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một sai lầm phổ biến là hễ thấy chữ "khí lí tưởng" lại viết ngay $\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}$. Hãy nhớ: công thức đó chỉ đúng khi **số phân tử khí bị nhốt không đổi**. Hễ có thao tác bơm thêm khí, xì bớt khí, mở van thông hai bình hay đốt nóng khinh khí cầu hở miệng (làm không khí tràn bớt ra ngoài), số mol $n$ đã thay đổi. Lúc này hãy dùng đại lượng bảo toàn thực sự là **số mol $n = \frac{pV}{RT}$**:
- Tổng số mol sau bằng tổng số mol của các phần khí trước khi gộp lại (bài bơm bóng, nối hai bình).
- Khối lượng riêng của khí ở trạng thái $(p, T)$ luôn là $\rho = \frac{m}{V} = \frac{pM}{RT}$ (dùng ngay cho khinh khí cầu hở miệng).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một bình thép chứa khí ôxi ($\text{O}_2$, $M = 32\text{ g/mol}$) có dung tích $V = 10\text{ lít}$, ở áp suất $p = 15\text{ atm}$ và nhiệt độ $27^\circ\text{C}$. Tính khối lượng khí ôxi chứa trong bình (lấy $R = 0{,}082\text{ atm}\cdot\text{lít/(mol}\cdot\text{K)}$).

**Cùng nghĩ trước khi làm.** Đã chọn $R = 0{,}082$ thì đơn vị $p$ và $V$ phải là gì, và khối lượng thu được sau khi nhân $M = 32\text{ g/mol}$ mang đơn vị nào?

:::step-walkthrough
::step{number="1" title="Tính số mol khí bằng phương trình Clapeyron"}
Đổi $T = 27 + 273 = 300\text{ K}$.
$$n = \frac{pV}{RT} = \frac{15 \cdot 10}{0{,}082 \cdot 300} \approx 6{,}098\text{ mol}.$$
::
::step{number="2" title="Tính khối lượng khí"}
$$m = n \cdot M \approx 6{,}098 \cdot 32 \approx 195{,}1\text{ g} \approx 0{,}195\text{ kg}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Dùng một bơm tay có dung tích mỗi lần bơm là $V_0 = 80\text{ cm}^3$ để bơm không khí ở áp suất khí quyển $p_0 = 1\text{ atm}$ vào một săm xe đạp có thể tích không đổi $V = 2\text{ lít}$. Ban đầu săm xe đã chứa không khí ở áp suất $p_0 = 1\text{ atm}$. Coi nhiệt độ không khí không đổi trong quá trình bơm. Sau $50$ lần bơm, áp suất không khí trong săm xe bằng bao nhiêu $\text{atm}$?

:::step-walkthrough
::step{number="1" title="Gom toàn bộ lượng khí trước khi bơm bằng bảo toàn số mol"}
Đổi $V_0 = 80\text{ cm}^3 = 0{,}08\text{ lít}$.
Gồm hai phần khí: lượng khí có sẵn trong săm ($n_{\text{sẵn}} = \frac{p_0 V}{RT}$) và lượng khí của cả $50$ nhát bơm ($50 \cdot n_{\text{bơm}} = 50 \cdot \frac{p_0 V_0}{RT}$).
::
::step{number="2" title="Đặt bằng số mol cuối cùng trong săm và rút gọn $RT$"}
$$\frac{p_0 V}{RT} + 50 \cdot \frac{p_0 V_0}{RT} = \frac{p_{\text{sau}} V}{RT} \Rightarrow p_{\text{sau}} = p_0 \left(1 + \frac{50 V_0}{V}\right).$$
Thay số:
$$p_{\text{sau}} = 1 \cdot \left(1 + \frac{50 \cdot 0{,}08}{2}\right) = 1 + 2 = 3\text{ atm}.$$
(Cách gom số mol này giải quyết trọn vẹn trong một dòng, kể cả khi nhiệt độ sau bơm bị nóng lên khác $T_0$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Còn nếu dùng bơm hút chân không rút khí từ bình $V$ với xi-lanh hút $V_0$ thì sao?"}
Khi hút ra chứ không phải đẩy vào, sau mỗi lần kéo pít-tông, lượng khí ban đầu trong $V$ giãn đẳng nhiệt ra thể tích $(V + V_0)$ rồi bị xả bỏ phần $V_0$. Sau $1$ lần hút, áp suất còn $p_1 = p_0 \frac{V}{V + V_0}$. Sau $N$ lần hút: $p_N = p_0 \left(\frac{V}{V + V_0}\right)^N$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một khinh khí cầu có vỏ hở phía dưới với dung tích cố định $V = 400\text{ m}^3$, tổng khối lượng vỏ và giỏ (không tính không khí bên trong) là $m_v = 120\text{ kg}$. Không khí xung quanh có áp suất $p_0 = 10^5\text{ Pa}$, nhiệt độ $t_0 = 27^\circ\text{C}$, khối lượng mol trung bình $M = 29\text{ g/mol} = 0{,}029\text{ kg/mol}$. Lấy $R = 8{,}31\text{ J/(mol}\cdot\text{K)}$. Hỏi cần đốt nóng không khí bên trong khinh khí cầu lên tới nhiệt độ tối thiểu bao nhiêu $^\circ\text{C}$ để khinh khí cầu bắt đầu rời khỏi mặt đất?

:::method-compare
::method-tab{title="Góc nhìn 1: Cân bằng lực đẩy Archimedes và trọng lượng"}
Vì miệng khinh khí cầu hở, áp suất khí nóng bên trong luôn cân bằng với áp suất khí quyển bên ngoài ($p_{\text{trong}} = p_0 = 10^5\text{ Pa}$).
- Khối lượng không khí lạnh bên ngoài chiếm thể tích $V$ (tại $T_0 = 300\text{ K}$) là:
  $$m_{\text{ngoài}} = \frac{p_0 V M}{R T_0} = \frac{10^5 \cdot 400 \cdot 0{,}029}{8{,}31 \cdot 300} \approx 465{,}3\text{ kg}.$$
- Để khinh khí cầu bắt đầu nhấc lên, lực đẩy Archimedes $F_A = m_{\text{ngoài}} g$ phải đạt ít nhất bằng tổng trọng lượng vỏ và khí nóng bên trong $(m_v + m_{\text{trong}})g$:
  $$m_{\text{ngoài}} \ge m_v + m_{\text{trong}} \Rightarrow m_{\text{trong}} \le 465{,}3 - 120 = 345{,}3\text{ kg}.$$
Vì $m_{\text{trong}} = \frac{p_0 V M}{R T}$ tỉ lệ nghịch với $T$:
$$\frac{T}{T_0} = \frac{m_{\text{ngoài}}}{m_{\text{trong}}} \ge \frac{465{,}3}{345{,}3} \Rightarrow T \ge 300 \cdot \frac{465{,}3}{345{,}3} \approx 404{,}3\text{ K} \approx 131{,}3^\circ\text{C}.$$
::
::method-tab{title="Góc nhìn 2: Dùng trực tiếp độ giảm khối lượng riêng"}
Tách phần khối lượng riêng không khí lạnh: $\rho_0 = \frac{p_0 M}{R T_0} = \frac{10^5 \cdot 0{,}029}{8{,}31 \cdot 300} \approx 1{,}163\text{ kg/m}^3$.
Mỗi mét khối khí cầu cần tạo ra lực nâng tương ứng độ hụt khối lượng riêng $\Delta\rho \ge \frac{m_v}{V} = \frac{120}{400} = 0{,}300\text{ kg/m}^3$.
Do đó khối lượng riêng khí nóng bên trong tối đa là $\rho = 1{,}163 - 0{,}300 = 0{,}863\text{ kg/m}^3$.
Vì $\rho \propto \frac{1}{T}$, ta thu ngay:
$$T = T_0 \cdot \frac{\rho_0}{\rho} = 300 \cdot \frac{1{,}163}{0{,}863} \approx 404{,}3\text{ K} \approx 131{,}3^\circ\text{C}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đồ thị chu trình khí và công cơ học" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đồ thị khí lí tưởng chỉ vẽ hai trục, nhưng trạng thái khí có tới ba thông số $(p, V, T)$. Bí quyết đọc thông số thứ ba trong $3$ giây là **kẻ một đường phụ cắt hai trạng thái**:
- Trên hệ $(p-V)$: đường đẳng nhiệt là các đường cong hypebol $pV = \text{const}$; đường nào nằm xa gốc tọa độ hơn thì có tích $pV$ lớn hơn, tức là nhiệt độ $T$ cao hơn.
- Trên hệ $(p-T)$: các đường đẳng tích là đường thẳng kéo dài đi qua gốc tọa độ $T = 0\text{ K}$. Hệ số góc $\frac{p}{T} = \frac{nR}{V}$ nên đường nào dốc hơn thì thể tích $V$ nhỏ hơn.
- Trên hệ $(V-T)$: các đường đẳng áp đi qua gốc tọa độ $T = 0\text{ K}$. Đường nào dốc hơn thì áp suất $p$ nhỏ hơn.
- Về công cơ học trên $(p-V)$: khi khí đi từ trái sang phải ($V$ tăng), khí giãn nở thực hiện công ($A < 0$, độ lớn $|A|$ đúng bằng diện tích hình phẳng dưới đường biểu diễn). Với một chu trình khép kín đi theo chiều kim đồng hồ, phần diện tích ở nhánh giãn nở bên trên lớn hơn nhánh nén bên dưới, nên cả chu trình thực hiện công ra ngoài (nguyên lí động cơ nhiệt) có độ lớn đúng bằng diện tích hình khép kín bên trong chu trình.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một khối khí lí tưởng giãn nở đẳng áp ở áp suất không đổi $p = 2 \cdot 10^5\text{ Pa}$ từ thể tích $V_1 = 2\text{ lít}$ lên $V_2 = 5\text{ lít}$. Trong quá trình này khối khí nhận được nhiệt lượng $Q = 900\text{ J}$. Tính công khí nhận được (hoặc thực hiện) và độ biến thiên nội năng của khối khí.

:::step-walkthrough
::step{number="1" title="Đổi thể tích sang $\text{m}^3$ và tính công"}
$\Delta V = (5 - 2)\text{ lít} = 3 \cdot 10^{-3}\text{ m}^3$.
Vì khí giãn nở đẩy môi trường, công theo quy ước Định luật I là:
$$A = -p\Delta V = -2 \cdot 10^5 \cdot 3 \cdot 10^{-3} = -600\text{ J}.$$
(Tức là khối khí thực hiện một công có độ lớn $600\text{ J}$).
::
::step{number="2" title="Tính độ biến thiên nội năng"}
Khí nhận nhiệt nên $Q = +900\text{ J}$. Suy ra:
$$\Delta U = A + Q = -600 + 900 = +300\text{ J}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một lượng khí lí tưởng thực hiện chu trình khép kín $(1) \to (2) \to (3) \to (1)$ trên hệ tọa độ $(p-V)$ như sau:
- Từ $(1)$ có $(p_1 = 1\text{ bar}; V_1 = 2\text{ lít})$ đun nóng đẳng tích lên $(2)$ có $(p_2 = 3\text{ bar}; V_2 = 2\text{ lít})$.
- Từ $(2)$ giãn đẳng áp sang $(3)$ có $(p_3 = 3\text{ bar}; V_3 = 6\text{ lít})$.
- Từ $(3)$ biến đổi theo đoạn thẳng nối về $(1)$.
Tính độ lớn công tổng cộng mà khối khí thực hiện sau một chu trình và so sánh nhiệt độ tại ba đỉnh $(1), (2), (3)$.

:::step-walkthrough
::step{number="1" title="So sánh nhiệt độ tại ba đỉnh"}
Từ $T \propto pV$:
- Tại $(1)$: $p_1 V_1 = 1 \cdot 2 = 2$.
- Tại $(2)$: $p_2 V_2 = 3 \cdot 2 = 6$.
- Tại $(3)$: $p_3 V_3 = 3 \cdot 6 = 18$.
Vậy $T_3 = 3 T_2 = 9 T_1$, tức $T_1 < T_2 < T_3$.
::
::step{number="2" title="Tính công của cả chu trình qua diện tích tam giác"}
Chú ý $1\text{ bar} = 10^5\text{ Pa}$ và $1\text{ lít} = 10^{-3}\text{ m}^3$, nên $1\text{ bar}\cdot\text{lít} = 100\text{ J}$.
Tam giác vuông $(1)-(2)-(3)$ có hai cạnh góc vuông dài $\Delta p = 3 - 1 = 2\text{ bar}$ và $\Delta V = 6 - 2 = 4\text{ lít}$.
Vì chu trình đi theo chiều $(1) \to (2) \to (3) \to (1)$ là **chiều kim đồng hồ** (nhánh giãn nở $2\to 3$ nằm trên ở áp suất $3\text{ bar}$, nhánh nén $3\to 1$ nằm dưới), khí sinh công dương ra ngoài với độ lớn bằng diện tích tam giác:
$$|A_{\text{chu trình}}| = \frac{1}{2} \Delta p \cdot \Delta V = \frac{1}{2} \cdot 2 \cdot 4 \cdot 100 = 400\text{ J}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi chuyển chu trình tam giác trên sang hệ $(p-T)$, hình dạng ba cạnh biến thành gì?"}
Cạnh $(1)\to(2)$ đẳng tích là đoạn thẳng kéo dài đi qua gốc tọa độ $(0, 0)$. Cạnh $(2)\to(3)$ đẳng áp là đoạn nằm ngang ($p = 3\text{ bar}$ không đổi, $T$ tăng gấp 3 lần). Cạnh $(3)\to(1)$ có $p$ giảm tuyến tính theo $V$ nhưng không đẳng tích hay đẳng áp nên biến thành một đường cong parabol nối từ $(3)$ về $(1)$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một khối khí lí tưởng gồm $n = 0{,}5\text{ mol}$ biến đổi từ trạng thái $(1)$ có $p_1 = 3 \cdot 10^5\text{ Pa}, V_1 = 2\text{ lít}$ sang trạng thái $(2)$ có $p_2 = 1 \cdot 10^5\text{ Pa}, V_2 = 6\text{ lít}$ theo một đoạn thẳng nối từ $(1)$ đến $(2)$ trên đồ thị $(p-V)$. Lấy $R = 8{,}31\text{ J/(mol}\cdot\text{K)}$.
1) Tính công khối khí thực hiện trong quá trình $(1) \to (2)$.
2) Tìm nhiệt độ lớn nhất $T_{\max}$ mà khối khí đạt được trong quá trình đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập hàm bậc hai $p(V)\cdot V$ tìm đỉnh parabol"}
1) Đồ thị là đoạn thẳng đi từ trái sang phải nên khí giãn nở thực hiện công bằng diện tích hình thang bên dưới:
$$|A| = \frac{p_1 + p_2}{2}(V_2 - V_1) = \frac{(3 + 1)\cdot 10^5}{2} \cdot (6 - 2)\cdot 10^{-3} = 800\text{ J}.$$
2) Đặt $p$ tính theo $10^5\text{ Pa}$ và $V$ tính theo lít. Đường thẳng qua $(2; 3)$ và $(6; 1)$ có dạng:
$$p = -0{,}5V + 4 \quad (2 \le V \le 6).$$
Nhiệt độ $T = \frac{pV}{nR}$ lớn nhất khi tích $f(V) = pV = -0{,}5V^2 + 4V$ đạt cực đại.
Đỉnh parabol nằm tại $V_m = -\frac{4}{2(-0{,}5)} = 4\text{ lít} \in [2; 6]$.
Khi đó $p_m = -0{,}5(4) + 4 = 2 \cdot 10^5\text{ Pa}$, suy ra $(pV)_{\max} = 2\cdot 10^5 \cdot 4\cdot 10^{-3} = 800\text{ J}$.
Vậy:
$$T_{\max} = \frac{800}{0{,}5 \cdot 8{,}31} \approx 192{,}5\text{ K}.$$
::
::method-tab{title="Góc nhìn 2: Đối xứng đường đẳng nhiệt tiếp xúc và bất đẳng thức Cauchy"}
Kiểm tra nhanh hai đầu mút: $p_1 V_1 = 3 \cdot 2 = 6$ và $p_2 V_2 = 1 \cdot 6 = 6$, nghĩa là $T_1 = T_2$ (hai đầu mút nằm trên cùng một đường đẳng nhiệt hypebol).
Do tính đối xứng của hypebol $pV = \text{const}$ (hay theo bất đẳng thức Cauchy cho tổng $p + 0{,}5V = 4$ không đổi), đường đẳng nhiệt cao nhất sẽ tiếp xúc với đoạn thẳng $(1)-(2)$ tại đúng **trung điểm** của đoạn thẳng đó:
$$p_m = \frac{3 + 1}{2} = 2 \cdot 10^5\text{ Pa}, \qquad V_m = \frac{2 + 6}{2} = 4\text{ lít}.$$
Từ đây tính ngay $T_{\max} = \frac{800}{0{,}5 \cdot 8{,}31} \approx 192{,}5\text{ K}$ trong chưa đầy $10$ giây. (Lưu ý: mẹo trung điểm đoạn $(1)-(2)$ chỉ dùng khi $T_1 = T_2$; nếu $T_1 \ne T_2$, điểm tiếp xúc là trung điểm đoạn thẳng kéo dài cắt hai trục tọa độ $Op$ và $OV$, miễn điểm đó nằm trong đoạn $(1)-(2)$).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Thuyết động học phân tử và tốc độ căn quân phương" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Thuyết động học phân tử gắn kết hai lớp thế giới thông qua một chuỗi đẳng thức rất đẹp:
$$p = \frac{1}{3}\mu m \overline{v^2} = \frac{2}{3}\mu E_{\text{đ}} = \mu k_B T,$$
trong đó $\mu = \frac{N}{V}$ là mật độ phân tử ($\text{m}^{-3}$), $m$ là khối lượng một phân tử ($\text{kg}$), và $E_{\text{đ}} = \frac{1}{2} m \overline{v^2} = \frac{3}{2} k_B T$ là động năng tịnh tiến trung bình của một phân tử.
Từ $E_{\text{đ}} = \frac{3}{2} k_B T$, ta rút ra ngay tốc độ căn quân phương:
$$v_{\text{rms}} = \sqrt{\overline{v^2}} = \sqrt{\frac{3 k_B T}{m}} = \sqrt{\frac{3 R T}{M}}.$$
Hãy ghi nhớ: ở cùng một nhiệt độ, mọi loại phân tử khí đều có **cùng động năng tịnh tiến trung bình**, nhưng phân tử nhẹ hơn sẽ phải chạy **nhanh hơn** để bù lại khối lượng nhỏ.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính động năng tịnh tiến trung bình của một phân tử không khí và mật độ phân tử không khí trong một căn phòng ở nhiệt độ $27^\circ\text{C}$ và áp suất $10^5\text{ Pa}$. Lấy $k_B = 1{,}38 \cdot 10^{-23}\text{ J/K}$.

:::step-walkthrough
::step{number="1" title="Đổi nhiệt độ sang Kelvin và tính $E_{\text{đ}}$"}
$T = 27 + 273 = 300\text{ K}$.
$$E_{\text{đ}} = \frac{3}{2} k_B T = 1{,}5 \cdot 1{,}38 \cdot 10^{-23} \cdot 300 = 6{,}21 \cdot 10^{-21}\text{ J}.$$
::
::step{number="2" title="Tính mật độ phân tử $\mu$"}
Từ $p = \mu k_B T$:
$$\mu = \frac{p}{k_B T} = \frac{10^5}{1{,}38 \cdot 10^{-23} \cdot 300} \approx 2{,}42 \cdot 10^{25}\text{ phân tử/m}^3.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính tốc độ căn quân phương $v_{\text{rms}}$ của phân tử khí ôxi ($\text{O}_2$, $M = 32\text{ g/mol}$) ở nhiệt độ $27^\circ\text{C}$ (lấy $R = 8{,}31\text{ J/(mol}\cdot\text{K)}$). Muốn $v_{\text{rms}}$ của phân tử ôxi tăng lên gấp đôi thì phải đun nóng khí tới nhiệt độ bao nhiêu $^\circ\text{C}$?

:::step-walkthrough
::step{number="1" title="Đổi $M$ sang $\text{kg/mol}$ và tính $v_{\text{rms}}$"}
$M = 32\text{ g/mol} = 0{,}032\text{ kg/mol}$; $T_1 = 27 + 273 = 300\text{ K}$.
$$v_{\text{rms}} = \sqrt{\frac{3 R T_1}{M}} = \sqrt{\frac{3 \cdot 8{,}31 \cdot 300}{0{,}032}} \approx 483{,}4\text{ m/s}.$$
::
::step{number="2" title="Tìm nhiệt độ để tốc độ tăng gấp đôi"}
Vì $v_{\text{rms}} \propto \sqrt{T}$, để $v_{\text{rms}}$ tăng $2$ lần thì nhiệt độ tuyệt đối $T$ phải tăng $2^2 = 4$ lần:
$$T_2 = 4 T_1 = 4 \cdot 300 = 1200\text{ K} \Rightarrow t_2 = 1200 - 273 = 927^\circ\text{C}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Cảm giác số để phát hiện lỗi đơn vị $M$"}
Tốc độ phân tử không khí ở nhiệt độ phòng nằm vào khoảng $450$ đến $500\text{ m/s}$ (gần gấp rưỡi tốc độ âm thanh trong không khí, còn hiđrô nhẹ hơn chạy tới gần $1900\text{ m/s}$). Nếu bấm máy ra $15\text{ m/s}$ (chỉ ngang người đi xe đạp), chắc chắn em đã quên đổi $M$ từ $\text{g/mol}$ sang $\text{kg/mol}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai chuẩn THPT 2025).** Một bình kín thể tích $V$ chứa hỗn hợp gồm $1\text{ mol}$ khí heli ($\text{He}$, $M = 4\text{ g/mol}$) và $1\text{ mol}$ khí ôxi ($\text{O}_2$, $M = 32\text{ g/mol}$) đang ở trạng thái cân bằng nhiệt tại $27^\circ\text{C}$. Xét bốn phát biểu sau:

- a) Động năng tịnh tiến trung bình của mỗi phân tử $\text{He}$ bằng động năng tịnh tiến trung bình của mỗi phân tử $\text{O}_2$.
- b) Tốc độ căn quân phương của phân tử $\text{He}$ lớn gấp $2\sqrt{2}$ lần tốc độ căn quân phương của phân tử $\text{O}_2$.
- c) Nếu tách riêng hai khí vào hai bình giống hệt nhau có cùng thể tích $V$ và nhiệt độ $27^\circ\text{C}$ thì áp suất trong bình $\text{O}_2$ lớn hơn áp suất trong bình $\text{He}$ do phân tử $\text{O}_2$ nặng hơn.
- d) Khi tăng nhiệt độ hỗn hợp từ $27^\circ\text{C}$ lên $327^\circ\text{C}$, động năng tịnh tiến trung bình của mỗi phân tử tăng gấp $2$ lần, còn tốc độ căn quân phương tăng gấp $\sqrt{2}$ lần.

:::method-compare
::method-tab{title="Góc nhìn 1: So sánh trực tiếp từ công thức vi mô"}
- Ý a) Đúng. Vì $E_{\text{đ}} = \frac{3}{2} k_B T$ chỉ phụ thuộc vào $T$, cả hai khí cùng ở $300\text{ K}$ nên $E_{\text{đ}}$ bằng nhau.
- Ý b) Đúng. Tỉ số tốc độ:
  $$\frac{v_{\text{rms}}(\text{He})}{v_{\text{rms}}(\text{O}_2)} = \sqrt{\frac{M_{\text{O}_2}}{M_{\text{He}}}} = \sqrt{\frac{32}{4}} = \sqrt{8} = 2\sqrt{2}.$$
- Ý c) Sai. Theo $p = \frac{nRT}{V}$ (hoặc $p = \frac{2}{3}\mu E_{\text{đ}}$), hai bình có cùng $n = 1\text{ mol}$, cùng $V$, cùng $T$ nên áp suất hai bình **bằng nhau** (phân tử $\text{O}_2$ nặng hơn nhưng chạy chậm hơn đúng bằng tỉ lệ để động năng va chạm vào thành bình y hệt $\text{He}$).
- Ý d) Đúng. Nhiệt độ tuyệt đối tăng từ $300\text{ K}$ lên $600\text{ K}$ (gấp $2$ lần), nên $E_{\text{đ}} \propto T$ tăng $2$ lần và $v_{\text{rms}} \propto \sqrt{T}$ tăng $\sqrt{2}$ lần.
::
::method-tab{title="Góc nhìn 2: Bổ sung ranh giới nội năng đơn nguyên tử và lưỡng nguyên tử"}
Một điểm mở rộng rất hay nếu đề hỏi sâu hơn về **nội năng**: dù động năng **tịnh tiến** trung bình $\frac{3}{2}k_B T$ của $\text{He}$ và $\text{O}_2$ bằng nhau, nội năng của $1\text{ mol}$ $\text{He}$ (khí đơn nguyên tử) là $U_{\text{He}} = \frac{3}{2}RT$, còn với $\text{O}_2$ (khí lưỡng nguyên tử) phân tử còn có thêm chuyển động quay nên nội năng lớn hơn: $U_{\text{O}_2} = \frac{5}{2}RT$. Phân biệt rạch ròi "động năng tịnh tiến trung bình" và "nội năng toàn phần" giúp em không bao giờ bị gài ở câu hỏi mức vận dụng cao.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Để tránh mất điểm oan ở Chương 2, em hãy rà nhanh bốn điểm dễ vướng nhất dưới đây mỗi khi giải bài:

::trap-alert{title="Vướng 1: Quên đổi độ C sang độ Kelvin khi lập tỉ số"}
Khi đun nóng đẳng tích một bình khí từ $20^\circ\text{C}$ lên $40^\circ\text{C}$, áp suất **không** tăng gấp đôi. Áp suất tỉ lệ với nhiệt độ tuyệt đối $T(\text{K})$, nên thực tế áp suất chỉ tăng $\frac{40 + 273}{20 + 273} = \frac{313}{293} \approx 1{,}068$ lần. Tương tự, trên đồ thị $(p-t^\circ\text{C})$ hoặc $(V-t^\circ\text{C})$, đường đẳng tích hay đẳng áp kéo dài không đi qua gốc $(0^\circ\text{C}, 0)$ mà cắt trục hoành tại $-273^\circ\text{C}$.
::

::trap-alert{title="Vướng 2: Lệch 1000 lần vì nhầm M (g/mol sang kg/mol) hoặc R (8,31 và 0,082)"}
Hai cặp đơn vị của $R$ không bao giờ được trộn chéo nhau: dùng $R = 8{,}31$ thì bắt buộc $p$ là $\text{Pa}$ và $V$ là $\text{m}^3$; dùng $R = 0{,}082$ thì bắt buộc $p$ là $\text{atm}$ và $V$ là $\text{lít}$. Ngoài ra, trong $v_{\text{rms}} = \sqrt{\frac{3RT}{M}}$, nếu thay $M = 32$ thay vì $0{,}032\text{ kg/mol}$ cho khí $\text{O}_2$, tốc độ tính ra sẽ nhỏ hơn $\sqrt{1000} \approx 31{,}6$ lần. Cách tự kiểm tra trong $1$ giây: tốc độ phân tử khí ở nhiệt độ phòng luôn cỡ vài trăm đến hơn một nghìn $\text{m/s}$.
::

::trap-alert{title="Vướng 3: Nhầm áp suất dư trên đồng hồ với áp suất tuyệt đối"}
Đồng hồ đo áp suất lốp ô tô chỉ $2{,}2\text{ bar}$ thường đo **áp suất dư** (độ chênh lệch so với áp suất khí quyển $1\text{ bar}$ bên ngoài). Khi đưa vào phương trình khí lí tưởng, áp suất tuyệt đối trong lốp là $2{,}2 + 1 = 3{,}2\text{ bar}$. Hãy đọc thật kĩ đề xem số liệu cho là "áp suất khí" (tuyệt đối) hay "số chỉ áp kế đo chênh lệch so với khí quyển" (áp suất dư).
::

::trap-alert{title="Vướng 4: Áp dụng nhầm định luật khối khí xác định cho khinh khí cầu hở miệng"}
Khi đốt nóng không khí trong khinh khí cầu có miệng hở phía dưới, không khí giãn nở tràn bớt ra ngoài nên số mol $n$ bên trong giảm đi, không còn là khối khí xác định. Vì vậy không được viết $\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}$ cho phần khí trong vỏ cầu, mà phải viết $m = \frac{pVM}{RT}$ hoặc dùng khối lượng riêng $\rho = \frac{pM}{RT}$ với áp suất bằng áp suất khí quyển bên ngoài.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi phát triển bài học, mô phỏng và ngân hàng câu hỏi cho Chương 2 Vật lí 12:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:**
  - `ComarkMarkdownRenderer`: bảng GFM đổi đơn vị áp suất và thể tích, bảng so sánh 3 đẳng quá trình, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`.
  - `StemMarkdownRenderer`: hỗ trợ `\overline{v^2}`, `\sqrt{\frac{3RT}{M}}`, `\mu`, `\rho`, `\Delta V`, chỉ số `k_B`, `v_{\text{rms}}`.
  - `math-2d`: chỉ vẽ được đường hypebol tĩnh, chưa vẽ được mũi tên chiều biến đổi chu trình, chưa tô màu diện tích công khép kín và chưa đồng bộ chuyển đổi sang hệ trục $(p-T)$ và $(V-T)$.
- **Mẫu trình bày nội dung tối ưu cần đưa vào bài học:**
  1. Ma trận $3 \times 3$ chuyển đổi đồ thị Đẳng nhiệt, Đẳng áp, Đẳng tích qua 3 hệ trục $(p-V)$, $(p-T)$, $(V-T)$ kèm mẹo kẻ đường thẳng đứng cắt ngang hai đường để so sánh thông số thứ ba.
  2. Sơ đồ 4 tư thế ống thủy ngân kinh điển (nằm ngang, miệng lên, miệng xuống, nghiêng góc $\alpha$) kèm điều kiện thủy ngân không chảy ra ngoài.
  3. Thang kiểm tra cảm giác số (Sanity Check): $p_{\text{kq}} \approx 10^5\text{ Pa}$, $\mu \approx 2{,}5 \cdot 10^{25}\text{ m}^{-3}$, $v_{\text{rms}}$ không khí $\approx 500\text{ m/s}$ (hiđrô $\approx 1900\text{ m/s}$).
  4. Cầu nối Định luật I vào chu trình $(p-V)$ theo 4 hướng đi (sang phải $A < 0$, sang trái $A > 0$, xa gốc $\Delta U > 0$, chu trình thuận chiều kim đồng hồ sinh công tổng $|A| > 0$).
- **Khối mới đề xuất cần xây dựng hoặc nâng cấp:**
  - **Fence mới `physics-thermo-pv` chế độ chu trình khí đa hệ trục (P0):** Vẽ chu trình có mũi tên hướng quá trình, đường đẳng nhiệt tham chiếu nét đứt, tô màu diện tích công $A$, và cho phép chuyển tab xem đồng bộ cùng chu trình trên $(p-V)$, $(p-T)$ và $(V-T)$.
  - **Khối MDC mới `::unit-checklist` (P0):** Kiểm tra bộ ba khớp đơn vị $(p, V, R)$ và đơn vị $M$ ($\text{kg/mol}$).
  - **Khối MDC mới `::experiment-lab-card` (P0):** Dành cho thí nghiệm khảo sát định luật Boyle (xi-lanh gắn áp kế số, bảng đo $(V_i, p_i)$, vẽ đồ thị $(p - 1/V)$ và phân tích sai số thể tích chết của ống dẫn $V_{\text{ống}}$).
  - **Nâng cấp `ParameterSandboxManipulative` sang đa tham số phi tuyến (P1):** Mô phỏng xi-lanh khí lí tưởng với thanh trượt $V$ và $T$ làm các hạt chuyển động nhanh chậm trực quan và kim áp kế quay theo $p = \frac{nRT}{V}$.

````markdown
```physics-thermo-pv
{
  "mode": "gas_process_diagram",
  "views": ["p-V", "p-T", "V-T"],
  "defaultView": "p-V",
  "states": [
    { "id": "1", "p": 3, "V": 2, "T": 144.4 },
    { "id": "2", "p": 1, "V": 6, "T": 144.4 }
  ],
  "processes": [
    { "from": "1", "to": "2", "kind": "linear", "shadeWork": true, "workLabel": "|A| = 800 J" }
  ],
  "referenceIsotherms": [
    { "T": 144.4, "label": "T_1 = T_2", "style": "dashed" },
    { "T": 192.5, "label": "T_max (tiếp xúc)", "style": "dotted", "highlightPoint": { "p": 2, "V": 4 } }
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 đ) | Chương có biên độ phân hóa cao nhất (khoảng $25\%$ điểm); luôn có Phần II Đúng/Sai thực tế (bóng thám không, lốp xe, xi-lanh, thợ lặn) và Phần III phối hợp Cơ học lớp 10 | NB đến VDC | Nền tảng xác định số mol và trạng thái khí |
| ĐGNL HSA | Đọc đồ thị $(p-V)$, tính lượng khí thoát ra khi mở van và thuyết động học phân tử | TH đến VD | Tổng hợp liên chương cơ nhiệt |
| ĐGNL V-ACT | Phân tích tình huống biến đổi áp suất, nhiệt độ trong đời sống và thí nghiệm cảm biến | TH đến VD | Đọc hiểu khoa học tự nhiên |
| ĐGTD TSA | Bài toán pít-tông gắn lò xo, chu trình khí kết hợp Định luật I và tìm $T_{\max}$ | VD đến VDC | Tối ưu hóa hàm bậc hai trên đồ thị |

- **Ma trận sinh đề biến thể:**
  - **Nhóm A (NB, 4 câu):** Mô hình động học phân tử, nhận diện đường đẳng nhiệt/đẳng áp/đẳng tích trên 3 hệ trục, công thức $E_{\text{đ}} = \frac{3}{2}k_B T$, liên hệ áp suất và mật độ phân tử.
  - **Nhóm B (TH, 5 câu):** Áp dụng trực tiếp Boyle, Charles, phương trình trạng thái; tính số mol và khối lượng khí trong bình thép; tính $E_{\text{đ}}$ và $v_{\text{rms}}$ của $\text{O}_2, \text{N}_2, \text{He}$.
  - **Nhóm C (VD, 4 câu Phần II Đúng/Sai chuẩn THPT 2025):** (1) Thí nghiệm kiểm chứng định luật Boyle có bảng số liệu $(V, p)$ (kiểm tra tích $pV$, sai số $V_{\text{ống}}$, nén chậm để đẳng nhiệt); (2) Bóng thám không bay lên cao hoặc bình dưỡng khí thợ lặn; (3) Chu trình khí trên $(p-V)$ kết hợp Định luật I nhiệt động lực học.
  - **Nhóm D (VDC, 3 câu Phần III Trả lời ngắn):** Nhiệt độ tối thiểu để khinh khí cầu bay lên; $T_{\max}$ trên đoạn thẳng chéo $(p-V)$; độ dịch chuyển pít-tông gắn lò xo hoặc giọt thủy ngân khi xoay ống.

### Điểm mù kỹ thuật cần lưu ý

1. **Sai số thể tích chết ($V_{\text{ống}}$) trong thí nghiệm định luật Boyle:** Khi nối xi-lanh qua ống nhựa tới áp kế, thể tích khí thật là $V_{\text{thật}} = V_{\text{đọc}} + V_{\text{ống}}$. Do đó đồ thị $\frac{1}{p}$ theo $V_{\text{đọc}}$ không đi qua gốc tọa độ mà cắt trục hoành tại $-V_{\text{ống}}$. Đây là chi tiết phân hóa 9+ hay gặp ở Phần II Đúng/Sai.
2. **Thao tác nén/giãn "rất chậm" so với "rất nhanh":** Nén chậm giúp khí kịp trao đổi nhiệt với môi trường (đẳng nhiệt $T = \text{const}$). Nén nhanh (như bơm xe đạp bị nóng ống bơm hay kì nén động cơ diesel) làm khí không kịp tỏa nhiệt nên nhiệt độ tăng vọt (đoạn nhiệt), khiến áp suất tăng mạnh hơn định luật Boyle.
3. **Liên kết sang Hóa học ($V_m = 24{,}79\text{ lít/mol}$ ở điều kiện chuẩn $25^\circ\text{C}$, $1\text{ bar}$):** Kiểm chứng trực tiếp bằng Clapeyron $V_m = \frac{8{,}314 \cdot 298{,}15}{10^5} \approx 24{,}79 \cdot 10^{-3}\text{ m}^3 = 24{,}79\text{ lít}$ giúp nối liền Vật lí 12 với Hóa học GDPT 2018.
4. **Phân biệt nội năng khí đơn nguyên tử ($U = \frac{3}{2}nRT$) và lưỡng nguyên tử ($U = \frac{5}{2}nRT$):** Động năng tịnh tiến trung bình $E_{\text{đ}} = \frac{3}{2}k_B T$ đúng cho mọi khí lí tưởng, nhưng tổng nội năng $U$ của khí lưỡng nguyên tử ($\text{O}_2, \text{N}_2, \text{H}_2$) có thêm bậc tự do quay nên bằng $\frac{5}{2}nRT$.
5. **Chế độ hằng số sẵn trên Casio (`CONST`):** Hằng số lưu sẵn trên Casio fx-580VN X và fx-880BTG có nhiều chữ số hơn mức làm tròn gọn trong đề THPT ($R = 8{,}31$, $k_B = 1{,}38 \cdot 10^{-23}$, $N_A = 6{,}02 \cdot 10^{23}$). Cần nhắc học sinh ưu tiên bấm đúng giá trị đề bài cho ở Phần III để tránh lệch chữ số làm tròn cuối.
