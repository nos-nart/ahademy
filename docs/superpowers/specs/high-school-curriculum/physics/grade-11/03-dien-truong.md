---
topicId: phys-11-ch3-electric-field
subject: physics
grade: 11
chapterNumber: 3
title: Điện trường
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: high
estimatedStudyHours: 16
prerequisites:
  - phys-10-ch2-kinematics
  - phys-10-ch3-dynamics
  - phys-10-ch4-work-energy-power
unlocks:
  - phys-11-ch4-electric-current-circuits
  - phys-12-ch3-magnetic-field-induction
  - phys-12-ch4-nuclear-physics
---

# Chương 3: Điện trường

## 1. Bắt đầu nhẹ nhàng: Điện trường giống hệt "đồi dốc" trọng lực em đã học ở lớp 10

Mới nhìn vào hàng loạt công thức có số mũ $-19$, $-6$, vectơ $\vec{E}$, rồi thế năng, điện thế và tụ điện, nhiều bạn cảm thấy Chương 3 hơi trừu tượng vì ta không nhìn thấy điện trường bằng mắt thường. Nhưng thật ra em đã làm chủ hơn một nửa chương này từ tận lớp 10 qua trọng lực và chuyển động ném ngang rồi.

Hãy đặt hai bức tranh cạnh nhau để thấy sự giống nhau đến ngạc nhiên:

- **Trọng trường gần mặt đất:** có gia tốc $\vec{g}$ hướng thẳng xuống. Một vật khối lượng $m$ đặt vào đó sẽ chịu lực $\vec{P} = m\vec{g}$, có thế năng $mgh$ phụ thuộc độ cao $h$, và nếu ném ngang vật sẽ vẽ quỹ đạo parabol.
- **Điện trường đều giữa hai bản tụ phẳng:** có cường độ $\vec{E}$ hướng từ bản dương sang bản âm. Một điện tích $q$ đặt vào đó chịu lực $\vec{F} = q\vec{E}$, có thế năng $qEd$, và nếu bắn electron bay ngang vào giữa hai bản tụ thì electron cũng uốn cong theo đường parabol hệt như bài ném ngang! Điểm khác duy nhất em cần lưu tâm là khối lượng $m$ luôn dương, còn điện tích $q$ có thể **âm** (khi $q < 0$, lực điện kéo ngược chiều $\vec{E}$).
- **Hiệu điện thế $U$ giống như độ chênh lệch độ cao:** Nước chảy từ nơi cao xuống nơi thấp thế nào, thì điện tích dương cũng tự nhiên bị đẩy từ nơi có điện thế cao về nơi có điện thế thấp thế ấy.

Trong công nghệ hằng ngày, chính những nguyên lí tĩnh điện này vận hành màn hình cảm ứng điện dung trên điện thoại, máy khử rung tim phóng xung năng lượng tụ điện cứu người, hay máy lọc bụi và công nghệ sơn tĩnh điện.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Hệ đơn vị SI chuẩn trong chương: điện tích $q$ ($\text{C}$, hay gặp $\text{mC} = 10^{-3}$, $\mu\text{C} = 10^{-6}$, $\text{nC} = 10^{-9}$, $\text{pC} = 10^{-12}$, điện tích nguyên tố $e = 1{,}6 \cdot 10^{-19}\text{ C}$), hằng số $k = \frac{1}{4\pi\varepsilon_0} \approx 9 \cdot 10^9\text{ N}\cdot\text{m}^2/\text{C}^2$, cường độ điện trường $E$ ($\text{V/m}$ hay $\text{N/C}$), điện thế và hiệu điện thế ($\text{V}$), điện dung $C$ ($\text{F}$, hay dùng $\mu\text{F}, \text{nF}, \text{pF}$) và năng lượng tụ ($\text{J}$).

- **Kết nối tri thức (KNTT):** Gồm 6 bài từ Lực tương tác giữa hai điện tích, Khái niệm điện trường, Điện trường đều (trình bày chi tiết chuyển động hạt mang điện), Thế năng điện và điện thế, Tụ điện, đến Năng lượng điện trường.
- **Chân trời sáng tạo (CTST):** Gồm 5 bài lớn, nhấn mạnh biểu thức hằng số điện $k = \frac{1}{4\pi\varepsilon_0}$ song song với giá trị số $9 \cdot 10^9$.
- **Cánh diều (CD):** Trình bày Chủ đề Trường tĩnh điện gồm 5 bài, tách riêng bài Cường độ điện trường với Công của lực điện và đưa ghép tụ nối tiếp, song song vào ví dụ chính.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đọc phần **Hiểu gốc vấn đề** trước ở từng dạng để nắm quy luật dấu và cách vẽ hình vectơ, rồi giải tuần tự qua ba ví dụ từ nhẹ nhàng đến thử thách.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Định luật Coulomb và cân bằng điện tích" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hai điện tích điểm đứng yên tương tác với nhau theo định luật Coulomb: lực tỉ lệ thuận với tích độ lớn hai điện tích và giảm nhanh theo bình phương khoảng cách ($F = k\frac{|q_1 q_2|}{\varepsilon r^2}$). Hai điện tích cùng dấu đẩy nhau, trái dấu hút nhau. Khi hai quả cầu kim loại giống hệt nhau chạm vào nhau rồi tách ra, điện tích tổng cộng được chia đều lại cho cả hai bên ($q_1' = q_2' = \frac{q_1 + q_2}{2}$), nhớ cộng đại số cả dấu âm dương trước khi chia đôi.

Khi tìm vị trí đặt điện tích thứ ba $q_3$ để nó đứng yên cân bằng dưới tác dụng của $q_1$ và $q_2$, hai lực $\vec{F}_{13}$ và $\vec{F}_{23}$ bắt buộc phải nằm trên cùng đường thẳng $AB$, ngược chiều nhau và bằng nhau về độ lớn:
- Nếu $q_1, q_2$ **cùng dấu**, chỉ khi đứng ở **giữa đoạn $AB$** thì $q_3$ mới bị hai bên cùng kéo (hoặc cùng đẩy) ngược chiều nhau.
- Nếu $q_1, q_2$ **trái dấu**, đứng ở giữa sẽ bị một bên đẩy, một bên hút về cùng một phía không thể cân bằng được! Vì vậy $q_3$ phải ra **ngoài đoạn $AB$**, và nằm gần phía điện tích có độ lớn $|q|$ nhỏ hơn để khoảng cách nhỏ bù lại cho điện tích yếu hơn.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hai quả cầu kim loại nhỏ giống nhau mang điện tích $q_1 = +6\text{ }\mu\text{C}$ và $q_2 = -2\text{ }\mu\text{C}$ đặt cách nhau $r = 30\text{ cm}$ trong chân không. Tính lực tương tác giữa chúng ban đầu. Nếu cho hai quả cầu tiếp xúc với nhau rồi đưa trở lại khoảng cách cũ thì lực tương tác lúc sau bằng bao nhiêu?

:::step-walkthrough
::step{number="1" title="Tính lực tương tác ban đầu (hút nhau)"}
Đổi $r = 30\text{ cm} = 0{,}3\text{ m}$, $q_1 = +6 \cdot 10^{-6}\text{ C}$, $q_2 = -2 \cdot 10^{-6}\text{ C}$.
$$F_1 = 9 \cdot 10^9 \cdot \frac{|6 \cdot 10^{-6} \cdot (-2 \cdot 10^{-6})|}{0{,}3^2} = \frac{9 \cdot 12 \cdot 10^{-3}}{0{,}09} = 1{,}2\text{ N}.$$
Vì trái dấu nên hai quả cầu hút nhau với lực $1{,}2\text{ N}$.
::
::step{number="2" title="Tính điện tích sau tiếp xúc và lực lúc sau (đẩy nhau)"}
Khi cho tiếp xúc rồi tách ra, mỗi quả cầu mang điện tích:
$$q_1' = q_2' = \frac{6 + (-2)}{2} = +2\text{ }\mu\text{C} = +2 \cdot 10^{-6}\text{ C}.$$
Lực tương tác lúc sau:
$$F_2 = 9 \cdot 10^9 \cdot \frac{(2 \cdot 10^{-6})^2}{0{,}3^2} = \frac{36 \cdot 10^{-3}}{0{,}09} = 0{,}4\text{ N}.$$
Lúc này hai quả cầu cùng dấu dương nên đẩy nhau với lực $0{,}4\text{ N}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Đặt hai điện tích điểm cố định $q_1 = +4\text{ }\mu\text{C}$ tại $A$ và $q_2 = -9\text{ }\mu\text{C}$ tại $B$ cách nhau $AB = 20\text{ cm}$ trong chân không. Phải đặt điện tích thứ ba $q_3$ tại đâu để nó nằm cân bằng?

:::step-walkthrough
::step{number="1" title="Xác định vùng đặt điện tích dựa vào dấu của q1, q2"}
Vì $q_1$ và $q_2$ trái dấu, vị trí cân bằng phải nằm trên đường thẳng $AB$, ở phía ngoài đoạn $AB$ và gần phía điện tích có độ lớn nhỏ hơn ($|q_1| = 4\text{ }\mu\text{C} < |q_2| = 9\text{ }\mu\text{C}$), tức nằm ngoài về phía $A$.
::
::step{number="2" title="Giải phương trình cân bằng độ lớn hai lực"}
Gọi $x$ ($\text{cm}$) là khoảng cách từ $q_3$ đến $A$, khi đó khoảng cách đến $B$ là $x + 20$.
Điều kiện $F_{13} = F_{23} \Leftrightarrow \frac{|q_1|}{x^2} = \frac{|q_2|}{(x + 20)^2}$. Khai căn hai vế (vì các đại lượng đều dương):
$$\frac{2}{x} = \frac{3}{x + 20} \Rightarrow 3x = 2x + 40 \Rightarrow x = 40\text{ cm}.$$
Vậy đặt $q_3$ trên đường thẳng $AB$, ngoài đoạn $AB$, cách $A$ $40\text{ cm}$ và cách $B$ $60\text{ cm}$ (với giá trị và dấu $q_3$ bất kì).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu muốn cả 3 điện tích tự do đều đứng yên cân bằng thì sao?"}
Khi $q_1, q_2$ cũng được thả tự do, $q_3$ phải có dấu trái với điện tích đứng gần nó nhất (tức $q_3 < 0$, trái dấu với $q_1$) và độ lớn thỏa điều kiện cân bằng lực tại $A$: $\frac{|q_3|}{40^2} = \frac{|q_2|}{20^2}$ hay tìm ra $q_3 = -36\text{ }\mu\text{C}$? Khoan, kiểm tra tại $A$: $q_1$ nằm giữa $q_3$ và $q_2$, bị $q_2$ hút về phải, nên $q_3$ phải hút $q_1$ về trái ($q_3 < 0$) không! $q_2 < 0$ hút $q_1$ sang phải; muốn $q_3$ kéo $q_1$ sang trái thì $q_3$ cũng phải âm ($q_3 < 0$), với $\frac{|q_3|}{40^2} = \frac{9}{20^2} \Rightarrow q_3 = -36\text{ }\mu\text{C}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một quả cầu nhỏ khối lượng $m = 2\text{ g}$, mang điện tích $q = +2 \cdot 10^{-7}\text{ C}$ được treo vào đầu một sợi dây nhẹ, không dãn trong một điện trường đều nằm ngang có cường độ $E = 10^5\text{ V/m}$. Lấy $g = 10\text{ m/s}^2$. Khi quả cầu đứng cân bằng, hãy tính góc lệch $\alpha$ của dây treo so với phương thẳng đứng và lực căng dây $T$.

:::method-compare
::method-tab{title="Góc nhìn 1: Chiếu điều kiện cân bằng ba lực lên hai trục"}
Quả cầu chịu ba lực cân bằng: trọng lực $\vec{P}$ hướng thẳng đứng xuống dưới, lực điện $\vec{F}_{\text{đ}} = q\vec{E}$ hướng nằm ngang theo chiều $\vec{E}$, và lực căng dây $\vec{T}$ dọc theo dây treo.
Độ lớn từng lực:
$$P = mg = 0{,}002 \cdot 10 = 0{,}02\text{ N}, \qquad F_{\text{đ}} = |q|E = 2 \cdot 10^{-7} \cdot 10^5 = 0{,}02\text{ N}.$$
Chiếu $\vec{P} + \vec{F}_{\text{đ}} + \vec{T} = \vec{0}$ lên hai trục đứng và ngang:
$$T\cos\alpha = P, \qquad T\sin\alpha = F_{\text{đ}}.$$
Chia hai phương trình vế theo vế:
$$\tan\alpha = \frac{F_{\text{đ}}}{P} = \frac{0{,}02}{0{,}02} = 1 \Rightarrow \alpha = 45^\circ.$$
Bình phương cộng hai phương trình:
$$T = \sqrt{P^2 + F_{\text{đ}}^2} = \sqrt{0{,}02^2 + 0{,}02^2} = 0{,}02\sqrt{2}\text{ N}.$$
::
::method-tab{title="Góc nhìn 2: Quy về trọng trường hiệu dụng"}
Gộp hai lực không đổi $\vec{P}$ và $\vec{F}_{\text{đ}}$ thành một trọng lực biểu kiến $\vec{P}' = m\vec{g}_{\text{hd}}$, trong đó $\vec{g}_{\text{hd}} = \vec{g} + \frac{q\vec{E}}{m}$.
Khi cân bằng, sợi dây bắt buộc phải nằm trùng dọc theo phương của $\vec{g}_{\text{hd}}$:
- Góc lệch $\alpha$ đúng bằng góc hợp bởi $\vec{g}_{\text{hd}}$ và phương thẳng đứng: $\tan\alpha = \frac{|q|E}{mg} = 1 \Rightarrow \alpha = 45^\circ$.
- Lực căng dây đúng bằng trọng lượng hiệu dụng $T = mg_{\text{hd}} = \sqrt{(mg)^2 + (|q|E)^2} = 0{,}02\sqrt{2}\text{ N}$.
Góc nhìn này giúp giải ngay được cả chu kì dao động nhỏ nếu kéo lệch quả cầu rồi thả nhẹ: $T_{\text{dao động}} = 2\pi\sqrt{\frac{l}{g_{\text{hd}}}}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Cường độ điện trường và chuyển động hạt mang điện" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Cường độ điện trường $\vec{E}$ tại một điểm là đặc trưng của riêng nguồn sinh ra điện trường, không phụ thuộc vào việc ta đặt điện tích thử nào vào đó. Quy tắc vẽ vectơ rất đơn giản: **điện tích dương $q > 0$ đẩy vectơ $\vec{E}$ hướng ra xa nó; điện tích âm $q < 0$ kéo vectơ $\vec{E}$ hướng vào tâm nó**. Khi có nhiều điện tích cùng lúc, ta chỉ việc cộng các vectơ thành phần theo quy tắc hình bình hành: $\vec{E} = \vec{E}_1 + \vec{E}_2$.

Khi bắn một hạt mang điện vào khoảng giữa hai bản tụ phẳng tích điện trái dấu, hạt chịu lực không đổi $\vec{F} = q\vec{E}$ nên có gia tốc không đổi $a = \frac{|q|E}{m}$ hướng vuông góc với vận tốc ban đầu $\vec{v}_0$. Trên phương ngang không có lực nào nên hạt bay thẳng đều ($x = v_0 t$), còn theo phương thẳng đứng hạt chạy biến đổi đều ($y = \frac{1}{2}at^2$). Hai chuyển động ghép lại tạo nên đúng bài toán ném ngang ở lớp 10.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hai bản kim loại phẳng đặt song song nằm ngang cách nhau $d = 4\text{ cm}$, nối vào hiệu điện thế $U = 200\text{ V}$ (bản trên dương, bản dưới âm). Tính cường độ điện trường đều giữa hai bản và lực điện tác dụng lên một electron ($e = -1{,}6 \cdot 10^{-19}\text{ C}$) đặt vào khoảng giữa hai bản.

:::step-walkthrough
::step{number="1" title="Tính cường độ điện trường đều giữa hai bản tụ"}
Đổi $d = 4\text{ cm} = 0{,}04\text{ m}$. Cường độ điện trường giữa hai bản là:
$$E = \frac{U}{d} = \frac{200}{0{,}04} = 5000\text{ V/m},$$
hướng thẳng đứng từ bản dương (trên) xuống bản âm (dưới).
::
::step{number="2" title="Tính lực điện và xác định chiều lực"}
Độ lớn lực điện tác dụng lên electron:
$$F = |q|E = 1{,}6 \cdot 10^{-19} \cdot 5000 = 8 \cdot 10^{-16}\text{ N}.$$
Vì electron mang điện âm, lực điện $\vec{F} = q\vec{E}$ hướng ngược chiều điện trường, tức hướng thẳng đứng lên trên về phía bản dương.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tại hai đỉnh $A$ và $B$ của một tam giác đều $ABC$ cạnh $a = 30\text{ cm}$ đặt trong chân không có hai điện tích điểm $q_1 = +4\text{ nC}$ và $q_2 = -4\text{ nC}$. Xác định độ lớn và hướng của vectơ cường độ điện trường tổng hợp tại đỉnh $C$.

:::step-walkthrough
::step{number="1" title="Tính độ lớn từng thành phần E1, E2 tại đỉnh C"}
Đổi $a = 0{,}3\text{ m}$, $|q_1| = |q_2| = 4 \cdot 10^{-9}\text{ C}$.
$$E_1 = E_2 = 9 \cdot 10^9 \cdot \frac{4 \cdot 10^{-9}}{0{,}3^2} = \frac{36}{0{,}09} = 400\text{ V/m}.$$
::
::step{number="2" title="Xác định góc giữa hai vectơ và cộng vectơ"}
Vì $q_1 > 0$ nên $\vec{E}_1$ nằm trên đường $AC$ hướng ra xa $A$. Vì $q_2 < 0$ nên $\vec{E}_2$ nằm trên đường $BC$ hướng vào $B$.
Trong tam giác đều $ABC$, góc $\widehat{ACB} = 60^\circ$, nên góc kề bù hợp bởi $\vec{E}_1$ và $\vec{E}_2$ là $180^\circ - 60^\circ = 120^\circ$.
Do $E_1 = E_2$ và góc xen giữa bằng $120^\circ$, hình bình hành tạo thành gồm hai tam giác đều ghép lại, suy ra:
$$E_C = \sqrt{E_1^2 + E_2^2 + 2E_1 E_2\cos 120^\circ} = E_1 = 400\text{ V/m},$$
có hướng song song với cạnh $AB$ (từ $A$ sang $B$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu q2 đổi thành +4 nC thì góc và E_C bằng bao nhiêu?"}
Khi cả hai điện tích đều dương, $\vec{E}_1$ hướng ra xa $A$ và $\vec{E}_2$ hướng ra xa $B$, tạo góc đối đỉnh đúng bằng $60^\circ$. Lúc đó $E_C = 2E_1\cos 30^\circ = 400\sqrt{3}\text{ V/m}$, hướng thẳng ra xa trung điểm cạnh $AB$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một electron ($m = 9{,}1 \cdot 10^{-31}\text{ kg}$, $q = -1{,}6 \cdot 10^{-19}\text{ C}$) bay vào vùng điện trường đều giữa hai bản tụ phẳng nằm ngang (bản trên tích điện dương, bản dưới tích điện âm) với vận tốc ban đầu $v_0 = 2 \cdot 10^7\text{ m/s}$ hướng dọc theo trục đối xứng nằm ngang ở chính giữa hai bản. Chiều dài mỗi bản là $L = 6\text{ cm}$, khoảng cách hai bản là $d = 2\text{ cm}$, hiệu điện thế giữa hai bản là $U = 91\text{ V}$. Bỏ qua tác dụng của trọng lực.
1) Electron có thoát ra khỏi khoảng giữa hai bản tụ không? Nếu có, tìm độ lệch dọc $y$ và góc lệch hướng bay khi vừa ra khỏi bản tụ.
2) Tìm tốc độ của electron ngay khi rời khỏi tụ điện.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích hai trục động học như ném ngang"}
Cường độ điện trường hướng thẳng đứng xuống dưới: $E = \frac{U}{d} = \frac{91}{0{,}02} = 4550\text{ V/m}$.
Vì electron mang điện âm, lực điện hướng thẳng đứng lên trên (về phía bản dương), tạo gia tốc hướng lên:
$$a_y = \frac{|q|E}{m} = \frac{1{,}6 \cdot 10^{-19} \cdot 4550}{9{,}1 \cdot 10^{-31}} = 8 \cdot 10^{14}\text{ m/s}^2.$$
1) Chọn $Ox$ nằm ngang theo $\vec{v}_0$, $Oy$ hướng lên trên. Thời gian bay hết chiều dài bản tụ là $t = \frac{L}{v_0} = \frac{0{,}06}{2 \cdot 10^7} = 3 \cdot 10^{-9}\text{ s}$.
Độ dịch chuyển dọc khi vừa ra khỏi tụ:
$$y = \frac{1}{2}a_y t^2 = \frac{1}{2} \cdot 8 \cdot 10^{14} \cdot (3 \cdot 10^{-9})^2 = 3{,}6 \cdot 10^{-3}\text{ m} = 3{,}6\text{ mm}.$$
Vì $y = 3{,}6\text{ mm} < \frac{d}{2} = 10\text{ mm}$, electron thoát hoàn toàn ra ngoài mà không chạm bản dương.
Thành phần vận tốc dọc khi rời tụ: $v_y = a_y t = 8 \cdot 10^{14} \cdot 3 \cdot 10^{-9} = 2{,}4 \cdot 10^6\text{ m/s}$.
Góc lệch hướng bay: $\tan\alpha = \frac{v_y}{v_0} = \frac{2{,}4 \cdot 10^6}{2 \cdot 10^7} = 0{,}12 \Rightarrow \alpha \approx 6{,}84^\circ$.
2) Tốc độ khi rời khỏi tụ: $v = \sqrt{v_0^2 + v_y^2} = \sqrt{(2 \cdot 10^7)^2 + (2{,}4 \cdot 10^6)^2} \approx 2{,}014 \cdot 10^7\text{ m/s}$.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng tốc độ bằng định lí động năng"}
Khi đã có độ lệch dọc $y = 3{,}6\text{ mm}$ về phía bản dương (ngược chiều đường sức $\vec{E}$), hình chiếu độ dịch chuyển lên phương đường sức là $d_{\text{chiếu}} = -y$.
Do $q < 0$, công của lực điện là $A = qE(-y) = |q|Ey > 0$ (công phát động làm tăng tốc electron).
Áp dụng định lí động năng:
$$\frac{1}{2}mv^2 - \frac{1}{2}mv_0^2 = |q|Ey \Rightarrow v = \sqrt{v_0^2 + \frac{2|q|Ey}{m}}.$$
Thay số: $v = \sqrt{4 \cdot 10^{14} + 2 \cdot 8 \cdot 10^{14} \cdot 3{,}6 \cdot 10^{-3}} = \sqrt{4{,}0576 \cdot 10^{14}} \approx 2{,}014 \cdot 10^7\text{ m/s}$.
Cách này kiểm tra chéo cực nhanh mà không cần tính $t$ và $v_y$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Công của lực điện, thế năng và hiệu điện thế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công của lực điện trong điện trường đều tuân theo công thức $A_{MN} = q E d_{MN} = q U_{MN}$. Điều đặc biệt nhất giống hệt trọng lực là công này **không phụ thuộc vào hình dạng đường đi** (đi thẳng hay đi vòng vèo đều cho kết quả như nhau), mà chỉ phụ thuộc vào vị trí điểm đầu $M$ và điểm cuối $N$.

Trong công thức $A_{MN} = q E d_{MN}$, cả $q$ lẫn $d_{MN}$ đều là **giá trị đại số có dấu**:
- $d_{MN} = MN\cos\alpha$ là hình chiếu của vectơ đường đi $\overrightarrow{MN}$ lên phương và chiều của đường sức $\vec{E}$. Đi thuận chiều $\vec{E}$ thì $d > 0$, đi ngược chiều $\vec{E}$ thì $d < 0$, còn đi vuông góc với $\vec{E}$ thì $d = 0$ (lực điện không sinh công).
- Dấu của $A_{MN}$ là dấu tích của hai số $(q)$ và $(d_{MN})$. Khi $A > 0$ (công phát động), hạt tăng tốc và động năng tăng thêm đúng một lượng bằng $A$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong điện trường đều cường độ $E = 2000\text{ V/m}$, một điện tích điểm $q = +5\text{ }\mu\text{C}$ di chuyển thẳng từ $M$ đến $N$ với đoạn $MN = 10\text{ cm}$ hợp với hướng của đường sức điện một góc $60^\circ$. Tính công của lực điện $A_{MN}$ và hiệu điện thế $U_{MN}$.

:::step-walkthrough
::step{number="1" title="Tính hình chiếu d_MN trên đường sức điện"}
Đổi $MN = 0{,}1\text{ m}$. Hình chiếu dọc theo chiều đường sức là:
$$d_{MN} = MN\cos 60^\circ = 0{,}1 \cdot 0{,}5 = 0{,}05\text{ m}.$$
::
::step{number="2" title="Tính hiệu điện thế và công của lực điện"}
Hiệu điện thế: $U_{MN} = E \cdot d_{MN} = 2000 \cdot 0{,}05 = 100\text{ V}$.
Công của lực điện: $A_{MN} = q U_{MN} = 5 \cdot 10^{-6} \cdot 100 = 5 \cdot 10^{-4}\text{ J} = 0{,}5\text{ mJ}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tam giác $ABC$ vuông tại $A$ đặt trong điện trường đều $\vec{E}$ có cường độ $E = 5000\text{ V/m}$ và hướng từ $A$ đến $B$. Biết $AB = 8\text{ cm}$, $AC = 6\text{ cm}$. Tính công của lực điện khi một electron ($e = -1{,}6 \cdot 10^{-19}\text{ C}$) di chuyển theo đường gấp khúc $A \to C \to B$, rồi tính công khi electron đi thẳng từ $B \to A$ (biểu diễn cả theo đơn vị $\text{J}$ và $\text{eV}$).

:::step-walkthrough
::step{number="1" title="Dùng tính chất không phụ thuộc đường đi cho quãng A -> C -> B"}
Vì công lực điện chỉ phụ thuộc điểm đầu $A$ và điểm cuối $B$, ta có $A_{ACB} = A_{AB}$.
Đoạn $AB$ hướng cùng chiều $\vec{E}$ nên $d_{AB} = +0{,}08\text{ m}$.
Lưu ý electron mang điện âm ($q = -1{,}6 \cdot 10^{-19}\text{ C}$):
$$A_{ACB} = (-1{,}6 \cdot 10^{-19}) \cdot 5000 \cdot 0{,}08 = -6{,}4 \cdot 10^{-17}\text{ J}.$$
Chia cho $1\text{ eV} = 1{,}6 \cdot 10^{-19}\text{ J}$, công là $-400\text{ eV}$ (công cản).
::
::step{number="2" title="Tính công khi đi ngược lại từ B về A"}
Khi đi từ $B$ về $A$, hình chiếu đảo dấu thành $d_{BA} = -0{,}08\text{ m}$. Nhân với $q < 0$ cho dấu dương:
$$A_{BA} = (-1{,}6 \cdot 10^{-19}) \cdot 5000 \cdot (-0{,}08) = +6{,}4 \cdot 10^{-17}\text{ J} = +400\text{ eV}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Trong đường gấp khúc A -> C -> B, đoạn A -> C sinh công bao nhiêu?"}
Vì $\vec{E}$ dọc theo $AB$ và $AC \perp AB$, cạnh $AC$ vuông góc hoàn toàn với đường sức điện nên $d_{AC} = 0$ và công $A_{AC} = 0$. Toàn bộ công chỉ thực hiện trên hình chiếu $CB$ xuống $AB$ (tức đúng đoạn $AB$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một electron ($m = 9{,}1 \cdot 10^{-31}\text{ kg}$, $q = -1{,}6 \cdot 10^{-19}\text{ C}$) được bắn dọc theo một đường sức điện trong điện trường đều $E = 910\text{ V/m}$ với vận tốc ban đầu $v_0 = 4 \cdot 10^6\text{ m/s}$ hướng **cùng chiều** vectơ $\vec{E}$.
1) Electron đi được quãng đường tối đa bao nhiêu trước khi dừng lại và quay ngược trở lại?
2) Nếu giữ nguyên điện trường $E$ nhưng tăng tốc độ ban đầu $v_0$ lên gấp đôi thì quãng đường tối đa đó thay đổi thế nào?

:::method-compare
::method-tab{title="Góc nhìn 1: Định lí động năng (ngắn gọn nhất)"}
Vì electron mang điện âm và bay cùng chiều $\vec{E}$, lực điện $\vec{F} = q\vec{E}$ kéo ngược chiều chuyển động, đóng vai trò lực hãm sinh công âm $A = -|q| E s_{\max}$.
Tại điểm dừng lại, vận tốc bằng $0$ nên động năng cuối bằng $0$. Theo định lí động năng:
$$0 - \frac{1}{2}mv_0^2 = -|q| E s_{\max} \Rightarrow s_{\max} = \frac{mv_0^2}{2|q|E}.$$
Thay số:
$$s_{\max} = \frac{9{,}1 \cdot 10^{-31} \cdot (4 \cdot 10^6)^2}{2 \cdot 1{,}6 \cdot 10^{-19} \cdot 910} = \frac{9{,}1 \cdot 16 \cdot 10^{-19}}{3{,}2 \cdot 9{,}1 \cdot 10^{-17}} = 0{,}05\text{ m} = 5\text{ cm}.$$
Từ biểu thức $s_{\max} = \frac{mv_0^2}{2|q|E}$, thấy rõ $s_{\max}$ tỉ lệ thuận với $v_0^2$. Do đó khi $v_0$ tăng gấp $2$ lần, quãng đường đi được tăng gấp $4$ lần lên $20\text{ cm}$.
::
::method-tab{title="Góc nhìn 2: Phương trình động học gia tốc âm"}
Chọn chiều dương theo $\vec{v}_0$. Lực điện ngược chiều chuyển động gây gia tốc hãm:
$$a = \frac{qE}{m} = -\frac{1{,}6 \cdot 10^{-19} \cdot 910}{9{,}1 \cdot 10^{-31}} = -1{,}6 \cdot 10^{14}\text{ m/s}^2.$$
Áp dụng công thức độc lập thời gian $v^2 - v_0^2 = 2as$ với $v = 0$:
$$s_{\max} = \frac{-v_0^2}{2a} = \frac{-(4 \cdot 10^6)^2}{2 \cdot (-1{,}6 \cdot 10^{14})} = \frac{16 \cdot 10^{12}}{3{,}2 \cdot 10^{14}} = 0{,}05\text{ m} = 5\text{ cm}.$$
Nếu $v_0' = 2v_0$, tử số tăng $4$ lần trong khi gia tốc $a$ giữ nguyên, suy ra $s_{\max}' = 4 s_{\max} = 20\text{ cm}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Tụ điện, ghép tụ và năng lượng điện trường" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Điện dung $C = \frac{Q}{U}$ đo khả năng "chứa điện" của một tụ điện ở mỗi $1\text{ V}$ hiệu điện thế. Với một tụ điện đã chế tạo xong, $C = \frac{\varepsilon S}{4\pi k d}$ chỉ phụ thuộc vào hình dáng bản cực và chất điện môi ở giữa, hoàn toàn **không thay đổi** khi ta tăng hay giảm hiệu điện thế đặt vào tụ.

Khi ghép nhiều tụ điện, em nhớ ngược lại hoàn toàn với ghép điện trở ở Chương 4:
- **Ghép nối tiếp:** các tụ xếp nối đuôi nhau nên điện tích dịch chuyển qua mọi tụ bằng nhau ($Q_b = Q_1 = Q_2$), hiệu điện thế cộng lại ($U_b = U_1 + U_2$), làm điện dung tương đương nhỏ đi ($\frac{1}{C_b} = \frac{1}{C_1} + \frac{1}{C_2}$).
- **Ghép song song:** các tụ nối chung hai đầu nên cùng hiệu điện thế ($U_b = U_1 = U_2$), điện tích tổng cộng lại ($Q_b = Q_1 + Q_2$), làm điện dung tương đương lớn lên ($C_b = C_1 + C_2$).

Với các bài toán thay đổi khoảng cách $d$ hoặc nhúng điện môi vào tụ phẳng, bí quyết không bao giờ rối là nhìn xem **đại lượng nào bị khóa cố định**: nếu tụ vẫn nối nguồn thì **$U$ không đổi** (hãy dùng $W = \frac{1}{2}CU^2$); nếu tụ đã ngắt khỏi nguồn thì điện tích không có đường chạy đi đâu được nên **$Q$ không đổi** (hãy dùng $W = \frac{Q^2}{2C}$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên vỏ một tụ điện có ghi $100\text{ }\mu\text{F} - 25\text{ V}$. Khi mắc tụ vào hiệu điện thế $U = 12\text{ V}$, hãy tính điện tích $Q$ và năng lượng điện trường $W$ tích trữ trong tụ. Lúc này điện dung của tụ có giảm theo hiệu điện thế hay không?

:::step-walkthrough
::step{number="1" title="Đọc ý nghĩa thông số trên vỏ tụ"}
Con số $100\text{ }\mu\text{F}$ là điện dung cố định của tụ, còn $25\text{ V}$ là hiệu điện thế giới hạn tối đa để tụ không bị đánh thủng lớp điện môi. Khi đặt vào $12\text{ V}$, điện dung của tụ vẫn giữ nguyên bằng $100\text{ }\mu\text{F} = 10^{-4}\text{ F}$.
::
::step{number="2" title="Tính điện tích và năng lượng"}
Điện tích tích được: $Q = C U = 10^{-4} \cdot 12 = 1{,}2 \cdot 10^{-3}\text{ C} = 1{,}2\text{ mC}$.
Năng lượng điện trường: $W = \frac{1}{2}CU^2 = \frac{1}{2} \cdot 10^{-4} \cdot 12^2 = 7{,}2 \cdot 10^{-3}\text{ J} = 7{,}2\text{ mJ}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Có hai tụ điện $C_1 = 2\text{ }\mu\text{F}$ (chịu được hiệu điện thế tối đa $U_{\text{gh}1} = 100\text{ V}$) và $C_2 = 6\text{ }\mu\text{F}$ (chịu được hiệu điện thế tối đa $U_{\text{gh}2} = 100\text{ V}$) ghép nối tiếp với nhau thành một bộ tụ. Tính điện dung tương đương $C_b$ và hiệu điện thế giới hạn tối đa $U_{\max}$ có thể đặt vào hai đầu bộ tụ để không tụ nào bị hỏng.

:::step-walkthrough
::step{number="1" title="Tính điện dung tương đương của bộ ghép nối tiếp"}
$$\frac{1}{C_b} = \frac{1}{2} + \frac{1}{6} = \frac{4}{6} \Rightarrow C_b = 1{,}5\text{ }\mu\text{F}.$$
::
::step{number="2" title="Tìm điện tích giới hạn chung để xác định U_max"}
Điện tích tối đa từng tụ chịu được là:
$$Q_{\text{gh}1} = C_1 U_{\text{gh}1} = 2 \cdot 100 = 200\text{ }\mu\text{C}, \qquad Q_{\text{gh}2} = C_2 U_{\text{gh}2} = 6 \cdot 100 = 600\text{ }\mu\text{C}.$$
Vì ghép nối tiếp nên hai tụ có cùng điện tích $Q_b = Q_1 = Q_2$. Để không tụ nào bị đánh thủng, điện tích chung không được vượt quá tụ yếu hơn: $Q_b \le 200\text{ }\mu\text{C}$.
Suy ra hiệu điện thế giới hạn của cả bộ là:
$$U_{\max} = \frac{Q_{b\max}}{C_b} = \frac{200}{1{,}5} \approx 133{,}3\text{ V}$$
(nhỏ hơn nhiều so với con số cộng vội $100 + 100 = 200\text{ V}$!).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại U = 133,3 V thì hiệu điện thế trên mỗi tụ bằng bao nhiêu?"}
$U_1 = \frac{200}{2} = 100\text{ V}$ (vừa chạm ngưỡng hỏng của tụ 1), trong khi $U_2 = \frac{200}{6} \approx 33{,}3\text{ V}$ (còn rất an toàn). Cộng lại $100 + 33{,}3 = 133{,}3\text{ V}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một tụ điện phẳng không khí có điện dung $C_0 = 2\text{ }\mu\text{F}$ được nạp đầy dưới hiệu điện thế $U_0 = 100\text{ V}$. Người ta kéo dãn khoảng cách giữa hai bản tụ tăng gấp đôi ($d' = 2d$) trong hai tình huống độc lập:
- Tình huống A: Vẫn giữ tụ nối với nguồn điện $U_0$ trong lúc kéo dãn.
- Tình huống B: Ngắt tụ ra khỏi nguồn rồi mới kéo dãn hai bản tụ.
Hãy so sánh sự thay đổi của điện dung $C$, điện tích $Q$, hiệu điện thế $U$, cường độ điện trường $E$ và năng lượng $W$ của tụ trong cả hai tình huống.

:::method-compare
::method-tab{title="Góc nhìn 1: Khóa đúng đại lượng bất biến ở từng tình huống"}
Khi khoảng cách tăng gấp đôi ($d' = 2d$), điện dung của tụ phẳng tỉ lệ nghịch với $d$ nên luôn giảm đi một nửa trong cả hai tình huống: $C' = \frac{C_0}{2} = 1\text{ }\mu\text{F}$. Ban đầu $Q_0 = 200\text{ }\mu\text{C}$ và $W_0 = \frac{1}{2}C_0 U_0^2 = 10\text{ mJ}$.
- **Tình huống A (vẫn nối nguồn, $U = U_0 = 100\text{ V}$ bất biến):**
  + $Q' = C' U_0 = 100\text{ }\mu\text{C}$ (giảm 2 lần, một phần điện tích trả về nguồn).
  + $E' = \frac{U_0}{2d} = \frac{E_0}{2}$ (giảm 2 lần).
  + Dùng công thức chứa $U$ bất biến: $W' = \frac{1}{2}C' U_0^2 = 5\text{ mJ}$ (giảm 2 lần).
- **Tình huống B (đã ngắt nguồn, $Q = Q_0 = 200\text{ }\mu\text{C}$ bất biến):**
  + $U' = \frac{Q_0}{C'} = 200\text{ V}$ (tăng 2 lần).
  + $E' = \frac{U'}{2d} = \frac{2U_0}{2d} = E_0$ (không đổi!).
  + Dùng công thức chứa $Q$ bất biến: $W' = \frac{Q_0^2}{2C'} = 20\text{ mJ}$ (tăng 2 lần).
::
::method-tab{title="Góc nhìn 2: Giải thích vật lí bằng công cơ học"}
Vì hai bản tụ tích điện trái dấu nên chúng **hút nhau**. Để kéo dãn chúng ra xa nhau thêm một đoạn $\Delta d$, tay người (hoặc cơ cấu máy) bắt buộc phải thắng lực hút tĩnh điện và sinh một công cơ học dương.
- Trong tình huống B (hệ cô lập về điện tích $Q$), toàn bộ công cơ học đó được tích thẳng vào trường tĩnh điện giữa hai bản tụ, làm năng lượng tụ tăng vọt từ $10\text{ mJ}$ lên $20\text{ mJ}$. Cường độ điện trường giữa hai bản phẳng lớn chỉ phụ thuộc mật độ điện tích $\sigma = \frac{Q}{S}$, nên khi $Q$ không đổi thì $E$ cũng không đổi.
- Trong tình huống A (vẫn nối nguồn $U_0$), vừa kéo dãn bản tụ vừa đẩy bớt $100\text{ }\mu\text{C}$ điện tích ngược về nguồn điện làm năng lượng trong tụ giảm đi một nửa còn $5\text{ mJ}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Trong Chương 3, đa số lỗi sai xuất phát từ dấu âm của điện tích $q$ và việc nhầm lẫn công thức giữa tụ điện với điện trở. Em hãy ghi chú bốn điểm rà soát nhanh sau.

::trap-alert{title="Vướng 1: Quên dấu âm của electron và nhầm hình chiếu d với quãng đường"}
Công thức $A_{MN} = q E d_{MN}$ đòi hỏi lấy dấu cả $q$ lẫn $d_{MN}$. Electron mang điện âm ($q < 0$), nên khi nó bay ngược chiều đường sức $\vec{E}$ thì $d_{MN} < 0$, hai dấu trừ nhân nhau ra công **dương** (hạt chuyển động nhanh dần). Ngược lại nếu electron đi vuông góc với đường sức điện thì $d_{MN} = 0$ và công bằng $0$, bất kể quãng đường đi dài bao nhiêu.
::

::trap-alert{title="Vướng 2: Nghĩ điện dung C thay đổi khi tăng hiệu điện thế U"}
Từ công thức $C = \frac{Q}{U}$, nhiều bạn đọc nhầm rằng tăng $U$ thì $C$ giảm. Thực ra $C$ là đặc trưng cấu tạo cố định của tụ ($C = \frac{\varepsilon S}{4\pi k d}$); khi tăng $U$ lên gấp đôi thì $Q$ cũng tăng gấp đôi theo để tỉ số $C$ giữ nguyên không đổi. Đây là bẫy rất quen thuộc trong câu hỏi Đúng/Sai Phần II.
::

::trap-alert{title="Vướng 3: Cộng thẳng hiệu điện thế giới hạn khi ghép nối tiếp hai tụ khác nhau"}
Ghép nối tiếp tụ $C_1$ ($U_{\text{gh}1} = 100\text{ V}$) và $C_2$ ($U_{\text{gh}2} = 100\text{ V}$), hiệu điện thế giới hạn của bộ **không phải** $200\text{ V}$. Vì nối tiếp có cùng điện tích $Q_1 = Q_2$, tụ nào có $C$ nhỏ hơn sẽ bị tăng $U$ nhanh hơn và chạm ngưỡng thủng trước. Hãy luôn tìm $Q_{\min} = \min(C_1 U_{\text{gh}1}; C_2 U_{\text{gh}2})$ rồi mới chia cho $C_b$.
::

::trap-alert{title="Vướng 4: Lỗi bấm máy lũy thừa vi mô và bỏ qua trọng lực với hạt vĩ mô"}
Khi thay $r = 2\text{ cm}$ hay $q = 4\text{ }\mu\text{C}$ vào công thức $k = 9 \cdot 10^9$, rất dễ quên ngoặc đơn ở mẫu số khi chia cho $r^2$ hoặc đổi sai $\text{pF} = 10^{-12}\text{ F}$. Đồng thời cần nhớ quy tắc phân biệt trọng lực: với hạt vi mô ($e, p, \alpha$, ion) lực điện áp đảo trọng lực hàng tỉ lần nên bỏ qua trọng lực; còn với giọt dầu, hạt bụi hay quả cầu treo dây thì tuyệt đối không được bỏ qua trọng lực $\vec{P}$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu trữ các quy chuẩn hiển thị và cấu trúc ngân hàng câu hỏi dành cho đội ngũ Ahademy ở Chương 3:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng đối chiếu trọng trường và điện trường, bảng so sánh tụ nối nguồn và tụ ngắt nguồn, các khối `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`) và `StemMarkdownRenderer` (hỗ trợ `\vec{E}`, `\varepsilon`, `\mu`, lũy thừa âm $10^{-19}$). `math-2d` hiện vẽ được parabol tĩnh nhưng chưa vẽ được đường sức điện cong, bản cực $+ / -$ hay đường đẳng thế.
- **Khối fence mới đề xuất `physics-field-2d` (P0):** Vẽ bản đồ đường sức điện của 1 hoặc 2 điện tích điểm (kèm dấu `+`/`-` ở tâm để thân thiện với người mù màu), và mô phỏng hai bản tụ phẳng kèm quỹ đạo parabol của hạt mang điện cùng các vectơ $\vec{v}_0, \vec{v}_y, \vec{F}_{\text{đ}}$.

````markdown
```physics-field-2d
{
  "mode": "uniform_plates_trajectory",
  "topPlate": { "polarity": "+", "lengthCm": 6 },
  "bottomPlate": { "polarity": "-", "distanceCm": 2 },
  "fieldLines": { "direction": "down", "label": "\\vec{E}" },
  "particle": {
    "label": "e^-",
    "chargeSign": -1,
    "entryY": 0,
    "v0Dir": "right",
    "deflectionYCm": 0.36,
    "showForceVector": true,
    "showExitVelocityAngle": true
  }
}
```
````

- **Các khối bổ sung (P1):** Nâng cấp `physics-circuit` (dùng chung Chương 3 và 4) hỗ trợ sơ đồ bộ tụ nối tiếp/song song/hỗn hợp có khóa chuyển mạch $K$; bổ sung `::unit-checklist` chuyên nhắc đổi đơn vị vi mô ($\mu\text{C}, \text{nC}, \text{pF}, \text{cm}$); nâng cấp `ParameterSandboxManipulative` minh họa luật nghịch đảo bình phương $\frac{1}{r^2}$ và độ lệch chùm electron theo $U$.

### Mẫu trình bày và liên kết đề thi

- **Mẫu trình bày trực quan:** Bảng tương đồng 5 dòng giữa Trọng trường đều và Điện trường đều; ma trận dấu $2 \times 2$ của công $A_{MN} = q E d_{MN}$ theo dấu của $q$ và hướng dịch chuyển so với $\vec{E}$; thẻ song sinh cho tụ nối nguồn ($U = \text{const}$) và ngắt nguồn ($Q = \text{const}$); hộp nhắc nhớ công thức ghép tụ ngược với ghép điện trở trước khi chuyển sang Chương 4.

| Kỳ thi | Dạng bài trọng tâm | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 điểm) | Tương tác Coulomb, tụ điện thay đổi $d$ (Đúng/Sai), công lực điện và đơn vị $\text{eV}$, chuyển động hạt mang điện trong tụ phẳng | NB đến VDC | Dòng điện (Chương 4 lớp 11) và gia tốc hạt bằng hiệu điện thế $eU$ trong Vật lí hạt nhân 12 |
| ĐGNL HSA, V-ACT, TSA | Tụ điện máy khử rung tim ($W = \frac{1}{2}CU^2$ và công suất xung), thí nghiệm giọt dầu Millikan, máy lọc bụi tĩnh điện | TH đến VDC | Ứng dụng cảm biến điện dung và liên môn Hóa, Sinh |

- **Khung sinh đề 4 nhóm bài tập tương tự:**
  - **Nhóm A (NB, 4 câu):** Định luật Coulomb, chiều $\vec{E}$ và tính chất đường sức, thông số tụ điện và $C$ độc lập với $U$.
  - **Nhóm B (TH, 5 câu):** Lực điện sau tiếp xúc hai quả cầu, tổng hợp $\vec{E}$ hai điện tích điểm, công $A = qEd$ trên cạnh tam giác vuông, $Q, W$ và $C_b$ đơn giản.
  - **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai):** Electron bay vào hai bản tụ phẳng (4 nhận định chiều $\vec{E}$, chiều lực, điều kiện thoát tụ, động năng); tụ phẳng đổi khoảng cách $d$ khi nối nguồn và ngắt nguồn.
  - **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn):** Con lắc tĩnh điện trong điện trường ngang/xiên, hiệu điện thế giới hạn bộ tụ ghép nối tiếp/hỗn hợp, nối hai tụ đã tích điện tìm nhiệt lượng tia lửa điện.

### Điểm mù kỹ thuật cần lưu ý

1. **Giới thiệu sớm đơn vị $\text{eV}$ ngay tại bài Công của lực điện:** Tính công dịch chuyển $1$ electron qua hiệu điện thế $1\text{ V}$ để chốt $1\text{ eV} = 1{,}6 \cdot 10^{-19}\text{ J}$, giúp học sinh không bỡ ngỡ khi gặp $\text{MeV}$ ở Vật lí hạt nhân 12.
2. **Thao tác bấm máy tính cầm tay với tiền tố vi mô:** Cần hướng dẫn dùng phím `×10^x` và phím phân số trên Casio fx-580VN X trong `::casio-steps` để tránh sai thứ tự phép toán khi chia cho $r^2$.
3. **Liên kết liên môn Hóa và Sinh:** Nhắc bản chất điện môi phân cực của nước ($\varepsilon \approx 81$) làm yếu lực hút tĩnh điện giữa $\text{Na}^+$ và $\text{Cl}^-$, và điện thế màng tế bào đóng vai trò tụ điện lớp kép phospholipid.
4. **Quy tắc phân biệt có giữ trọng lực $\vec{P}$ hay không:** Hạt sơ cấp ($e, p, \alpha$, ion) luôn bỏ qua $\vec{P}$ trừ khi đề yêu cầu riêng; vật vĩ mô (hạt bụi, giọt dầu, quả cầu treo dây) luôn giữ $\vec{P}$.
5. **Khả năng đọc sơ đồ trên màn hình nhỏ và thân thiện mù màu:** Luôn in đậm dấu `+` và `-` ngay trong tâm điện tích cùng mũi tên rõ nét trên đường sức trong `physics-field-2d`, không chỉ dựa vào màu đỏ và xanh.
