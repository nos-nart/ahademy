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

# Điện trường

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Điện trường là môi trường vật chất bao quanh mọi điện tích và truyền lực điện từ điện tích này sang điện tích khác mà không cần tiếp xúc trực tiếp. Thay vì chỉ nói "điện tích $q_1$ hút $q_2$", vật lí hiện đại tách làm hai bước: $q_1$ tạo ra một trường $\vec{E}$ trong không gian xung quanh nó (đặc trưng cho sức mạnh đẩy/kéo trên mỗi $1\text{ C}$ điện tích thử), và khi đặt $q_2$ vào trường đó thì trường tác dụng lên $q_2$ lực $\vec{F} = q_2 \vec{E}$.

Giải thích dễ hiểu: hãy so sánh điện trường đều giữa hai bản tụ phẳng với trường trọng lực gần mặt đất. Trọng trường đều có gia tốc $g$ hướng thẳng xuống, nên mỗi kilôgam vật chịu lực $1 \cdot g$ và có thế năng trọng trường $mgh$ tỉ lệ với độ cao $h$. Tương tự, điện trường đều có cường độ $E$ hướng từ bản dương sang bản âm, mỗi culông điện tích dương chịu lực $1 \cdot E$ và có thế năng điện $qEd$ phụ thuộc vào vị trí dọc theo đường sức; hiệu điện thế $U$ giữa hai điểm đóng vai trò hoàn toàn giống "chênh lệch độ cao" đẩy dòng điện tích chảy từ nơi điện thế cao sang nơi điện thế thấp.

### Móc nối thực tế

Màn hình cảm ứng điện dung trên điện thoại thông minh hoạt động bằng cách phát hiện thay đổi nhỏ về điện dung khi ngón tay chạm vào lưới tụ điện siêu nhỏ trên mặt kính. Máy khử rung tim (AED) dùng tụ điện tích trữ năng lượng điện trường rồi phóng xung điện cực ngắn để tái khởi động nhịp tim. Trong công nghiệp, máy lọc bụi tĩnh điện và công nghệ sơn tĩnh điện tận dụng lực điện trường đều để hút hạt bụi hoặc hạt sơn bám đều lên bề mặt kim loại, còn đèn tia âm cực và máy in phun mực điều khiển chùm hạt mang điện bay theo quỹ đạo parabol hệt như chuyển động ném ngang.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Triển khai 6 bài trong Chương III: Lực tương tác giữa hai điện tích, Khái niệm điện trường, Điện trường đều (có mục chuyển động điện tích trong điện trường đều rất chi tiết), Thế năng điện và điện thế, Tụ điện, Năng lượng điện trường và ứng dụng của tụ điện.
- **Chân trời sáng tạo (CTST).** Gồm 5 bài trong Chương 3 (Định luật Coulomb, Điện trường, Điện thế và thế năng điện, Tụ điện, Năng lượng và ứng dụng của tụ điện). Sách nhấn mạnh rõ biểu thức hằng số điện $k = \frac{1}{4\pi\varepsilon_0}$ bên cạnh giá trị số $9 \cdot 10^9\text{ N}\cdot\text{m}^2/\text{C}^2$.
- **Cánh diều (CD).** Trình bày Chủ đề 3 Trường tĩnh điện gồm 5 bài, đặt riêng bài Cường độ điện trường tách với bài Công của lực điện và điện thế, đồng thời đưa phần ghép tụ nối tiếp và song song vào hệ thống bài tập và ví dụ chính.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Điện tích $q$: culông ($\text{C}$), thường gặp tiền tố nhỏ $\text{mC}$ ($10^{-3}$), $\mu\text{C}$ ($10^{-6}$), $\text{nC}$ ($10^{-9}$), $\text{pC}$ ($10^{-12}$); điện tích nguyên tố $e = 1,6 \cdot 10^{-19}\text{ C}$.
- Hằng số điện $k = \frac{1}{4\pi\varepsilon_0} \approx 9 \cdot 10^9\text{ N}\cdot\text{m}^2/\text{C}^2$; hằng số điện môi $\varepsilon \ge 1$ (không thứ nguyên).
- Cường độ điện trường $E$: vôn trên mét ($\text{V/m}$, tương đương $\text{N/C}$).
- Điện thế $V$ và hiệu điện thế $U_{MN} = V_M - V_N$: vôn ($\text{V}$, với $1\text{ V} = 1\text{ J/C}$).
- Điện dung $C$: fara ($\text{F}$), thực tế dùng $\mu\text{F}, \text{nF}, \text{pF}$; năng lượng tụ $W = \frac{1}{2}CU^2 = \frac{1}{2}QU = \frac{Q^2}{2C}$: $\text{J}$.

### Mục tiêu năng lực cần đạt

1. Áp dụng định luật Coulomb và nguyên lí chồng chất lực điện để tính lực tương tác, tìm vị trí cân bằng của điện tích thứ ba và giải bài toán con lắc tĩnh điện treo dây.
2. Vẽ đúng đường sức điện của điện tích điểm dương/âm, cặp điện tích cùng/trái dấu và điện trường đều; tính vectơ cường độ điện trường tổng hợp $\vec{E} = \vec{E}_1 + \vec{E}_2$.
3. Tính chính xác công của lực điện $A_{MN} = qEd_{MN}$ (chú ý dấu đại số của cả $q$ lẫn hình chiếu $d_{MN}$), liên hệ $U = E \cdot d$, và giải chuyển động hạt mang điện trong điện trường đều (tương đương ném ngang lớp 10).
4. Tính điện tích, hiệu điện thế, năng lượng của tụ điện đơn và bộ tụ ghép nối tiếp, song song, phân biệt hai trạng thái quan trọng là tụ vẫn nối nguồn ($U = \text{const}$) và tụ đã ngắt nguồn ($Q = \text{const}$).

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Định luật Coulomb và cân bằng hệ điện tích

- **Dạng 1.1. Tương tác giữa hai điện tích điểm trong chân không và điện môi (Mức độ NB, TH).** Dấu hiệu nhận biết: tính lực $F = k\frac{|q_1 q_2|}{\varepsilon r^2}$, bài toán hai quả cầu kim loại giống nhau tiếp xúc rồi tách ra (điện tích sau tiếp xúc bằng $q_1' = q_2' = \frac{q_1 + q_2}{2}$).
- **Dạng 1.2. Tổng hợp lực điện tác dụng lên điện tích thứ ba (Mức độ TH, VD).** Dấu hiệu nhận biết: ba điện tích đặt trên đường thẳng, đỉnh tam giác vuông, tam giác đều hoặc hình vuông, yêu cầu tìm hợp lực tại một đỉnh.
- **Dạng 1.3. Tìm vị trí cân bằng của điện tích thứ ba và bài toán cân bằng hệ 3 điện tích tự do (Mức độ VD).** Dấu hiệu nhận biết: hai điện tích $q_1, q_2$ cố định, tìm vị trí đặt $q_3$ để nó đứng yên (nằm trong đoạn $AB$ nếu $q_1 q_2 > 0$, nằm ngoài về phía điện tích có độ lớn nhỏ hơn nếu $q_1 q_2 < 0$).
- **Dạng 1.4. Con lắc tĩnh điện (treo dây trong điện trường hoặc hai quả cầu treo chung một điểm) (Mức độ VD, VDC).** Dấu hiệu nhận biết: hai quả cầu tích điện treo cùng điểm đẩy nhau lệch góc $\alpha$, hoặc một quả cầu tích điện treo trong điện trường đều ngang ($\tan\alpha = \frac{|q|E}{mg}$).

### Dạng 2. Cường độ điện trường và nguyên lí chồng chất

- **Dạng 2.1. Cường độ điện trường của một điện tích điểm và tổng hợp $\vec{E}$ (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: xác định hướng $\vec{E}$ hướng ra xa điện tích dương và hướng vào điện tích âm, tìm điểm có $\vec{E} = \vec{0}$ hoặc tính $E$ tại trung điểm, đỉnh tam giác.
- **Dạng 2.2. Điện trường đều giữa hai bản phẳng song song và quỹ đạo hạt mang điện (Mức độ TH, VD, VDC).** Dấu hiệu nhận biết: electron hoặc proton bay vuông góc với đường sức điện trường đều giữa hai bản tụ dài $L$, cách nhau $d$, hỏi độ lệch khỏi phương ban đầu, điều kiện để hạt không đập vào bản tụ và vận tốc khi ra khỏi tụ.

### Dạng 3. Công của lực điện, thế năng điện và hiệu điện thế

- **Dạng 3.1. Tính công $A_{MN} = qEd_{MN}$ trong tam giác đặt trong điện trường đều (Mức độ NB, TH).** Dấu hiệu nhận biết: điện tích di chuyển theo đường gấp khúc $M \to N \to P$ trong điện trường đều, xác định $d_{MN} = MN\cos\alpha$ (mang dấu âm nếu đi ngược chiều đường sức).
- **Dạng 3.2. Áp dụng định lí động năng cho hạt mang điện tăng tốc hoặc hãm trong điện trường (Mức độ TH, VD).** Dấu hiệu nhận biết: electron được gia tốc từ trạng thái nghỉ qua hiệu điện thế $U$ đạt động năng $\frac{1}{2}mv^2 = |e|U$ (hoặc tính quãng đường đi tối đa khi bay ngược chiều lực điện trước khi đổi chiều).

### Dạng 4. Tụ điện, bộ tụ và năng lượng điện trường

- **Dạng 4.1. Đọc thông số tụ điện, tính $Q = CU$ và năng lượng tụ $W$ (Mức độ NB, TH).** Dấu hiệu nhận biết: trên vỏ tụ ghi $100\text{ }\mu\text{F} - 25\text{ V}$, hỏi điện tích cực đại, điện tích khi đặt vào $12\text{ V}$ và năng lượng tích trữ.
- **Dạng 4.2. Ghép tụ điện nối tiếp, song song và hỗn hợp (Mức độ TH, VD).** Dấu hiệu nhận biết: tìm điện dung tương đương $C_b$, hiệu điện thế và điện tích trên từng tụ, tính hiệu điện thế giới hạn tối đa có thể đặt vào bộ tụ để không tụ nào bị đánh thủng.
- **Dạng 4.3. Thay đổi khoảng cách bản tụ hoặc điện môi khi vẫn nối nguồn và khi đã ngắt nguồn (Mức độ VD, VDC).** Dấu hiệu nhận biết: tụ phẳng $C = \frac{\varepsilon S}{4\pi k d}$ được tích điện rồi (a) giữ nguyên nguồn ($U$ không đổi) hoặc (b) ngắt khỏi nguồn ($Q$ không đổi), sau đó kéo giãn bản tụ hoặc nhúng một phần vào điện môi, hỏi $C, Q, U, E, W$ tăng hay giảm bao nhiêu lần.
- **Dạng 4.4. Nối hai tụ đã tích điện lại với nhau (Mức độ VDC).** Dấu hiệu nhận biết: tụ $C_1$ tích điện $U_1$ nối song song với tụ $C_2$ tích điện $U_2$ (nối bản cùng dấu hoặc nối bản trái dấu), dùng bảo toàn điện tích tìm $U_{\text{chung}}$ và năng lượng tiêu hao (tia lửa điện).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một electron ($m = 9,1 \cdot 10^{-31}\text{ kg}$, $q = -1,6 \cdot 10^{-19}\text{ C}$) bay vào vùng điện trường đều giữa hai bản tụ phẳng nằm ngang (bản trên tích điện dương, bản dưới tích điện âm) với vận tốc ban đầu $v_0 = 2 \cdot 10^7\text{ m/s}$ hướng dọc theo trục đối xứng nằm ngang ở chính giữa hai bản. Chiều dài mỗi bản là $L = 6\text{ cm}$, khoảng cách hai bản là $d = 2\text{ cm}$, hiệu điện thế giữa hai bản là $U = 91\text{ V}$. Bỏ qua tác dụng của trọng lực.
1) Electron có thoát ra khỏi khoảng giữa hai bản tụ không? Nếu có, tìm độ lệch dọc $y$ và góc lệch hướng bay khi vừa ra khỏi bản tụ.
2) Tìm tốc độ của electron ngay khi rời khỏi tụ điện.

### Cách 1. Phương pháp phân tích hai trục động học tương tự chuyển động ném ngang

- **Các bước thực hiện:**
  Cường độ điện trường hướng thẳng đứng xuống dưới với $E = \frac{U}{d} = \frac{91}{0,02} = 4550\text{ V/m}$.
  Vì $q < 0$, lực điện $\vec{F} = q\vec{E}$ hướng thẳng đứng lên trên (về phía bản dương), tạo gia tốc hướng lên:
$$a_y = \frac{|q|E}{m} = \frac{1,6 \cdot 10^{-19} \cdot 4550}{9,1 \cdot 10^{-31}} = 8 \cdot 10^{14}\text{ m/s}^2$$
  1) Chọn $Ox$ nằm ngang theo $\vec{v}_0$, $Oy$ hướng lên trên.
  Thời gian bay hết chiều dài bản tụ: $t = \frac{L}{v_0} = \frac{0,06}{2 \cdot 10^7} = 3 \cdot 10^{-9}\text{ s}$.
  Độ dịch chuyển dọc sau thời gian $t$:
$$y = \frac{1}{2}a_y t^2 = \frac{1}{2} \cdot 8 \cdot 10^{14} \cdot (3 \cdot 10^{-9})^2 = 3,6 \cdot 10^{-3}\text{ m} = 3,6\text{ mm}$$
  Vì $y = 3,6\text{ mm} < \frac{d}{2} = 10\text{ mm}$, electron thoát ra ngoài mà không chạm bản dương.
  Thành phần vận tốc dọc khi ra khỏi tụ: $v_y = a_y t = 8 \cdot 10^{14} \cdot 3 \cdot 10^{-9} = 2,4 \cdot 10^6\text{ m/s}$.
  Góc lệch vận tốc: $\tan\alpha = \frac{v_y}{v_0} = \frac{2,4 \cdot 10^6}{2 \cdot 10^7} = 0,12 \Rightarrow \alpha \approx 6,84^\circ$.
  2) Tốc độ ra khỏi tụ: $v = \sqrt{v_0^2 + v_y^2} = \sqrt{(2 \cdot 10^7)^2 + (2,4 \cdot 10^6)^2} \approx 2,014 \cdot 10^7\text{ m/s}$.
- **Khi nào dùng:** Khi đề hỏi quỹ đạo, độ lệch $y$, góc lệch $\alpha$ và điều kiện hạt không chạm bản tụ.
- **Ưu điểm:** Nối liền trực giác với chuyển động ném ngang lớp 10 (chỉ thay $g$ bằng $\frac{|q|E}{m}$).
- **Giới hạn dễ sai:** Hay quên đổi $L = 6\text{ cm}, d = 2\text{ cm}$ ra mét và hay nhầm chiều lực điện lên electron (bay lệch về bản dương, ngược chiều $\vec{E}$).

### Cách 2. Phương pháp định lí động năng cho câu hỏi tốc độ (kiểm chứng câu 2)

- **Các bước thực hiện:** Khi electron lệch lên một đoạn $y = 3,6\text{ mm}$ về phía bản dương (ngược chiều đường sức $\vec{E}$), hình chiếu độ dịch chuyển theo chiều $\vec{E}$ là $d_{\text{chiếu}} = -y$. Công của lực điện là $A = q E (-y) = |q| E y > 0$ (công phát động làm tăng tốc electron).
  Theo định lí động năng:
$$\frac{1}{2}mv^2 - \frac{1}{2}mv_0^2 = |q| E y \Rightarrow v = \sqrt{v_0^2 + \frac{2|q|Ey}{m}} = \sqrt{4 \cdot 10^{14} + 2 \cdot 8 \cdot 10^{14} \cdot 3,6 \cdot 10^{-3}} = \sqrt{4,0576 \cdot 10^{14}} \approx 2,014 \cdot 10^7\text{ m/s}$$
- **Khi nào dùng:** Khi đề hỏi thẳng tốc độ hoặc động năng của hạt tại một điểm có biết hiệu điện thế $U_{MN}$ hoặc độ lệch $y$ mà không cần tính $t$ và $v_y$.
- **Ưu điểm:** Tính cực nhanh và kiểm tra chéo được độ chính xác của $y$ và $v_y$ từ Cách 1.
- **Giới hạn dễ sai:** Định lí động năng chỉ cho độ lớn vận tốc $v$, không cho góc lệch $\alpha$ hay điều kiện thoát tụ.

### Cách 3. So sánh trạng thái tụ điện bằng bảng bất biến $U = \text{const}$ so với $Q = \text{const}$ (cho Dạng 4.3)

- **Ý tưởng cốt lõi:** Khi gặp bài thay đổi khoảng cách $d$ của tụ phẳng tăng 2 lần, học sinh hay đoán nhầm năng lượng $W$ tăng hay giảm. Chiến lược nhanh là chọn công thức năng lượng chứa đúng đại lượng BẤT BIẾN:
  - Nếu vẫn nối nguồn ($U$ bất biến): dùng $W = \frac{1}{2}CU^2 \Rightarrow C$ giảm 2 lần thì $W$ giảm 2 lần.
  - Nếu đã ngắt nguồn ($Q$ bất biến): dùng $W = \frac{Q^2}{2C} \Rightarrow C$ giảm 2 lần thì $W$ tăng 2 lần (cơ học bên ngoài đã phải sinh công kéo hai bản tụ hút nhau ra xa!).
- **Khi nào dùng:** Toàn bộ bài định tính và định lượng biến đổi thông số tụ điện (rất hay ra Phần II Đúng/Sai).
- **Ưu điểm:** Quyết định đúng chiều tăng giảm trong 3 giây, không bao giờ bị rối vì cả $Q$ và $U$ cùng đổi.

## 4. Các bẫy đề thi kinh điển

1. **Quên dấu âm của điện tích $q$ khi tính công lực điện $A = qEd$ và chiều lực điện $\vec{F} = q\vec{E}$.** Electron ($q < 0$) chịu lực ngược chiều $\vec{E}$, nên khi electron bay ngược chiều đường sức $\vec{E}$ thì lực điện sinh công dương (chuyển động nhanh dần), còn bay cùng chiều $\vec{E}$ thì sinh công âm (chậm dần).
2. **Đánh đồng hình chiếu $d$ trong $A = qEd$ với quãng đường đi $s$.** $d_{MN}$ là độ dài đại số hình chiếu của vectơ $\overrightarrow{MN}$ lên phương đường sức điện. Nếu điện tích đi vuông góc với đường sức điện thì $d = 0$ và công lực điện bằng $0$, bất kể đi xa bao nhiêu.
3. **Bẫy điện dung $C$ phụ thuộc vào $Q$ và $U$.** Công thức $C = \frac{Q}{U}$ là công thức định nghĩa, KHÔNG có nghĩa là tăng $U$ thì $C$ giảm! Với một tụ cố định, $C$ chỉ phụ thuộc cấu tạo hình học và chất điện môi ($C = \frac{\varepsilon S}{4\pi k d}$); khi tăng $U$ thì $Q$ tăng tỉ lệ thuận để $C$ không đổi. Đây là bẫy siêu kinh điển của câu lý thuyết và Phần II Đúng/Sai.
4. **Ngược công thức ghép tụ điện với ghép điện trở.** Ghép nối tiếp hai tụ giống nhau làm điện dung tương đương giảm một nửa ($\frac{1}{C_b} = \frac{1}{C_1} + \frac{1}{C_2}$), còn ghép song song làm điện dung tăng gấp đôi ($C_b = C_1 + C_2$), ngược hoàn toàn với điện trở ở Chương 4.
5. **Bẫy hiệu điện thế giới hạn khi ghép nối tiếp hai tụ khác nhau.** Ghép nối tiếp tụ $C_1$ ($U_{\text{gh}1} = 100\text{ V}$) và $C_2$ ($U_{\text{gh}2} = 100\text{ V}$), học sinh hay cộng ngay thành $200\text{ V}$. Thực tế vì nối tiếp nên $Q_1 = Q_2 \le \min(Q_{\text{gh}1}, Q_{\text{gh}2})$, do đó $U_{\max} = Q_{\max}\left(\frac{1}{C_1} + \frac{1}{C_2}\right)$ thường nhỏ hơn $U_{\text{gh}1} + U_{\text{gh}2}$ rất nhiều.
6. **Quên đổi tiền tố $\mu\text{C}, \text{nC}, \text{pF}$ và quên tính lực điện khi hai quả cầu tiếp xúc mang điện trái dấu.** Khi tiếp xúc $q_1 = +6\text{ }\mu\text{C}$ và $q_2 = -2\text{ }\mu\text{C}$, điện tích mỗi quả cầu sau tiếp xúc là $\frac{6 + (-2)}{2} = +2\text{ }\mu\text{C}$, chứ không phải cộng trị tuyệt đối.
7. **Quên đánh giá độ lớn trọng lực so với lực điện trong bài hạt cơ bản và giọt dầu.** Với electron và proton, lực điện lớn hơn trọng lực cỡ $10^{12}$ đến $10^{15}$ lần nên bỏ qua trọng lực. Nhưng với giọt dầu Millikan hoặc hạt bụi tích điện khối lượng cỡ miligam, trọng lực cân bằng trực tiếp với lực điện ($|q|E = mg$), tuyệt đối không được bỏ qua!

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Bảng tương đồng Trọng trường đều và Điện trường đều.** Một bảng 5 dòng đối chiếu $(m \leftrightarrow q)$, $(\vec{g} \leftrightarrow \vec{E})$, $(\vec{P} = m\vec{g} \leftrightarrow \vec{F} = q\vec{E})$, $(W_{\text{t}} = mgh \leftrightarrow W_{\text{t}} = qEd)$, (ném ngang $\leftrightarrow$ electron bay vào bản tụ) giúp học sinh dùng lại toàn bộ trực giác lớp 10 chỉ cần bổ sung lưu ý về dấu âm của $q$.
2. **Sơ đồ 4 quy tắc dấu của công $A_{MN} = qEd_{MN}$.** Trình bày ma trận $2 \times 2$ theo dấu của $q$ ($+ / -$) và hướng đi so với $\vec{E}$ (xuôi / ngược) để học sinh xác định dấu công lực điện và chiều chuyển động nhanh/chậm dần không bị rối.
3. **Thẻ song sinh cho bài toán biến đổi tụ điện.** Đặt hai cột cạnh nhau: Cột trái "Giữ nguyên nối nguồn ($U$ không đổi, chọn $W = \frac{1}{2}CU^2$)" và Cột phải "Ngắt khỏi nguồn ($Q$ không đổi, chọn $W = \frac{Q^2}{2C}$)".
4. **Chuẩn hóa công thức nhớ ngược tụ điện và điện trở.** Gắn hộp nhắc trước khi sang Chương 4 để học sinh không bị lẫn giữa công thức ghép $C$ và ghép $R$.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng đối chiếu trọng trường và điện trường, bảng so sánh tụ nối nguồn và ngắt nguồn, alerts cảnh báo bẫy $C$ độc lập với $U$.
- `StemMarkdownRenderer`: hỗ trợ đầy đủ `\vec{E}`, `\varepsilon`, `\mu`, `10^{-19}`, phân số và căn thức.
- `math-2d`: chỉ vẽ được parabol quỹ đạo đơn thuần nhưng không vẽ được đường sức cong của cặp điện tích điểm, bản cực tích điện $+ / -$ và các đường đẳng thế.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-field-2d` (P0).** Vẽ bản đồ đường sức điện của 1 hoặc 2 điện tích điểm (có mũi tên chiều $\vec{E}$ và mật độ đường sức), mặt phẳng hai bản tụ điện trường đều kèm quỹ đạo parabol của electron/proton và các vectơ $\vec{v}_0, \vec{v}_y, \vec{F}_{\text{đ}}$.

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

2. **Khối fence mới `physics-circuit` chế độ bộ tụ điện (P1).** Vẽ sơ đồ mạch ghép tụ nối tiếp, song song, hỗn hợp kèm công tắc chuyển mạch $K$ (vị trí 1 nối nguồn tích điện, vị trí 2 nối sang tụ khác hoặc tải phóng điện) để phục vụ cả Chương 3 và Chương 4.
3. **Khối MDC mới `::unit-checklist` (P1).** Chuyên kiểm tra các lũy thừa vi mô ($\mu\text{C} \to 10^{-6}$, $\text{nC} \to 10^{-9}$, $\text{pF} \to 10^{-12}$, $\text{cm} \to 10^{-2}\text{ m}$) trước khi thay vào công thức $k = 9 \cdot 10^9$.
4. **Nâng cấp `ParameterSandboxManipulative` sang đa tham số phi tuyến (P1).** Cho phép kéo khoảng cách $r$ trong định luật Coulomb để thấy lực giảm theo luật nghịch đảo bình phương $\frac{1}{r^2}$, hoặc kéo $U$ giữa hai bản tụ xem độ lệch $y$ của chùm electron thay đổi đến khi chạm bản dương.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Định luật Coulomb, khái niệm và chiều vectơ cường độ điện trường, đặc điểm đường sức điện, ý nghĩa thông số ghi trên vỏ tụ điện và bản chất $C$ không phụ thuộc $U$.
- **Nhóm B (TH, 5 câu).** Tính lực tương tác sau khi hai quả cầu tiếp xúc, tổng hợp $\vec{E}$ của hai điện tích điểm, tính công lực điện $A = qEd$ trên cạnh tam giác vuông, tính $Q, W$ của tụ và $C_b$ của bộ tụ đơn giản.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Bài toán electron bay vào giữa hai bản tụ phẳng (4 mệnh đề kiểm tra chiều $\vec{E}$, chiều lực điện, điều kiện thoát tụ và động năng khi ra khỏi tụ); bài toán tụ phẳng thay đổi khoảng cách $d$ khi nối nguồn và khi ngắt nguồn.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Con lắc tĩnh điện đặt trong điện trường ngang hoặc xiên, tính hiệu điện thế giới hạn đặt vào bộ tụ ghép nối tiếp/hỗn hợp, bài toán nối hai tụ đã tích điện tìm năng lượng tỏa nhiệt.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Điện trường là cầu nối trực tiếp sang Dòng điện (Chương 4 lớp 11), đồng thời cung cấp khái niệm hiệu điện thế hãm/tăng tốc $eU$ và đơn vị electron-vôn ($1\text{ eV} = 1,6 \cdot 10^{-19}\text{ J}$) dùng xuyên suốt trong Vật lí hạt nhân lớp 12.
- **ĐGNL HSA, V-ACT và TSA.** Rất hay ra câu hỏi ứng dụng thực tế về tụ điện máy khử rung tim (tính năng lượng phóng điện $W = \frac{1}{2}CU^2$ và công suất xung), thí nghiệm giọt dầu Millikan đo điện tích nguyên tố và máy lọc bụi tĩnh điện.

## 8. Những điểm có thể đang bỏ sót

1. **Đơn vị năng lượng electron-vôn ($\text{eV}$) cần được giới thiệu rõ ngay ở bài Công của lực điện.** Khi tính công lực điện dịch chuyển 1 electron qua hiệu điện thế $1\text{ V}$, kết quả chính là $1\text{ eV} = 1,6 \cdot 10^{-19}\text{ J}$. Đặt sẵn nền tảng này ở lớp 11 giúp học sinh lớp 12 bước vào chương Vật lí hạt nhân ($\text{MeV}$) hoàn toàn tự nhiên, không cảm thấy đơn vị lạ.
2. **Bài toán tiếp xúc điện tích kết hợp đổi đơn vị vi mô dễ gây tràn lỗi bấm máy.** Học sinh hay nhập nhầm `10^-6` thành `*10^-6` trong mẫu số mà quên ngoặc đơn khi chia $k q_1 q_2 / r^2$. Khối `::casio-verify` nên dạy dùng phím `×10^x` (trên Casio fx-580VN X) và phím phân số chuẩn để tránh lỗi thứ tự phép toán.
3. **Liên kết sang Hóa học và Sinh học.** Bản chất điện môi phân cực (nước có $\varepsilon \approx 81$ làm yếu mạnh lực hút tĩnh điện giữa các ion $\text{Na}^+$ và $\text{Cl}^-$, giải thích vì sao muối ăn dễ tan trong nước!) liên kết trực tiếp với Hóa học 10; điện thế màng tế bào và tụ điện lớp kép phospholipid liên kết thẳng với Sinh học 11. Đưa các ví dụ ngắn này làm tăng độ ghi nhớ bản chất vượt trội.
4. **Dấu hiệu phân biệt bài toán tĩnh điện cần giữ trọng lực với bài bỏ qua trọng lực.** Cần một bảng quy tắc nhận diện nhanh: hạt sơ cấp ($e, p, \alpha$, ion) luôn bỏ qua trọng lực trừ khi đề nói khác; vật vĩ mô (hạt bụi, giọt dầu, quả cầu bấc treo dây) luôn phải vẽ đầy đủ trọng lực $\vec{P}$.
5. **Khả năng đọc sơ đồ đường sức điện trên màn hình nhỏ và người mù màu.** Khi vẽ điện tích dương (đỏ) và âm (xanh) trên `physics-field-2d`, bắt buộc luôn in rõ dấu `+` và `-` ngay trong tâm điện tích cùng đầu mũi tên đậm trên đường sức, không dựa duy nhất vào màu sắc.
