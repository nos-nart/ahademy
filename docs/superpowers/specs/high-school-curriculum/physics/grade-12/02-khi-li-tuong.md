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

# Khí lí tưởng

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Chương Khí lí tưởng nối hai tầng nhìn song song về cùng một khối khí: tầng vĩ mô gồm 3 thông số trạng thái áp suất $p$, thể tích $V$, nhiệt độ tuyệt đối $T$ liên hệ qua phương trình trạng thái $pV = nRT$, và tầng vi mô gồm hàng tỉ tỉ phân tử chuyển động hỗn loạn không ngừng va chạm đàn hồi vào thành bình tạo ra áp suất $p = \frac{1}{3}\mu m \overline{v^2}$. Nhiệt độ tuyệt đối $T$ về bản chất chính là thước đo trực tiếp động năng tịnh tiến trung bình của mỗi phân tử khí $E_{\text{đ}} = \frac{3}{2} k_B T$, hoàn toàn không phụ thuộc bản chất khí là hiđrô hay ôxi.

Giải thích dễ hiểu: hãy tưởng tượng một căn phòng kín có hàng triệu quả bóng tennis bật nảy hỗn loạn liên tục đập vào bốn bức tường. Áp suất khí lên tường tăng lên khi bạn làm một trong ba việc: (1) thu hẹp căn phòng lại để bóng đập vào tường dày đặc hơn (định luật Boyle, $V$ giảm thì $p$ tăng), (2) bơm thêm nhiều bóng vào phòng (tăng số mol $n$ hoặc mật độ $\mu$), hoặc (3) làm các quả bóng bay nhanh hơn (tăng nhiệt độ $T$ khiến mỗi cú đập vừa mạnh hơn vừa thường xuyên hơn).

### Móc nối thực tế

Bóng thám không khí tượng được bơm khí heli hoặc hiđrô chỉ căng một phần ở mặt đất để khi bay lên tầng bình lưu (nơi áp suất khí quyển giảm mạnh), bóng giãn nở to gấp nhiều lần mà không nổ sớm. Khinh khí cầu bay lên nhờ đốt nóng không khí bên trong khiến khối lượng riêng giảm xuống nhỏ hơn không khí lạnh bên ngoài, tạo ra lực đẩy Archimedes lớn hơn tổng trọng lượng vỏ và giỏ. Cảm biến áp suất lốp ô tô (TPMS), bình dưỡng khí thợ lặn (tính lượng khí nén ở áp suất $200\text{ atm}$ đủ thở trong bao lâu dưới độ sâu $30\text{ m}$), túi khí ô tô và động cơ đốt trong đều vận hành trực tiếp trên các định luật khí lí tưởng.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành 5 bài trong Chương II: Mô hình động học phân tử chất khí, Định luật Boyle, Định luật Charles, Phương trình trạng thái của khí lí tưởng, Áp suất khí theo mô hình động học phân tử và quan hệ giữa động năng phân tử với nhiệt độ (kèm thực hành khảo sát định luật Boyle hoặc Charles).
- **Chân trời sáng tạo (CTST).** Gồm 4 bài trong Chương 2 (Mô hình động học phân tử, Định luật Boyle và định luật Charles, Phương trình trạng thái khí lí tưởng, Áp suất và động năng phân tử khí). Sách trình bày rất kỹ cách dùng ống thủy tinh kín có cột thủy ngân và bài toán chuyển đổi giữa ba hệ tọa độ đồ thị $(p-V)$, $(p-T)$, $(V-T)$.
- **Cánh diều (CD).** Trình bày Chủ đề 2 Khí lí tưởng gồm 4 bài tương đương, chú trọng thí nghiệm đo áp suất theo thể tích bằng xi-lanh kết nối cảm biến áp suất số và xử lí đồ thị $(p - \frac{1}{V})$ tuyến tính hóa.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Áp suất $p$: pascan ($\text{Pa} = \text{N/m}^2$). Các đơn vị ngoài SI cực hay gặp trong đề thi: $1\text{ atm} \approx 1,013 \cdot 10^5\text{ Pa} \approx 760\text{ mmHg}$; $1\text{ bar} = 10^5\text{ Pa}$; $1\text{ mmHg} \approx 133,3\text{ Pa}$.
- Thể tích $V$: $\text{m}^3$, với $1\text{ lít} = 1\text{ dm}^3 = 10^{-3}\text{ m}^3$ và $1\text{ cm}^3 = 1\text{ mL} = 10^{-6}\text{ m}^3$.
- Nhiệt độ tuyệt đối $T$: kenvin ($\text{K}$), bắt buộc đổi $T = t(^\circ\text{C}) + 273$ (hoặc $273,15$).
- Hằng số khí lí tưởng $R = 8,31\text{ J/(mol}\cdot\text{K)}$ (khi $p$ là $\text{Pa}$, $V$ là $\text{m}^3$), hoặc $R = 0,082\text{ atm}\cdot\text{lít/(mol}\cdot\text{K)}$ (chú ý ghi rõ hệ đơn vị để không nhầm!).
- Hằng số Boltzmann $k_B = \frac{R}{N_A} \approx 1,38 \cdot 10^{-23}\text{ J/K}$; số Avogadro $N_A = 6,02 \cdot 10^{23}\text{ mol}^{-1}$.
- Mật độ phân tử $\mu = \frac{N}{V}$: $\text{m}^{-3}$; tốc độ căn quân phương $v_{\text{rms}} = \sqrt{\overline{v^2}} = \sqrt{\frac{3RT}{M}} = \sqrt{\frac{3k_B T}{m}}$: $\text{m/s}$ (với khối lượng mol $M$ bắt buộc đổi sang $\text{kg/mol}$, ví dụ ôxi $M = 32 \cdot 10^{-3}\text{ kg/mol}$!).

### Mục tiêu năng lực cần đạt

1. Nắm chắc điều kiện áp dụng từng định luật: Boyle ($T, n$ không đổi), Charles ($p, n$ không đổi), đẳng tích ($V, n$ không đổi), phương trình trạng thái $\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}$ (khối lượng khí xác định $n = \text{const}$), và phương trình Clapeyron $pV = nRT$ (khi lượng khí thay đổi do bơm, xả hoặc rò rỉ).
2. Chuyển đổi thành thạo đồ thị chu trình kín giữa ba hệ trục $(p-V)$, $(p-T)$ và $(V-T)$, đồng thời tính được công khí thực hiện $A = -p\Delta V$ (đẳng áp) hoặc bằng diện tích chu trình trên $(p-V)$ kết hợp định luật I nhiệt động lực học.
3. Giải thành thạo các bài toán cơ nhiệt thực tế: ống thủy tinh chứa giọt thủy ngân xoay nhiều tư thế, pít-tông chuyển động cân bằng lực có ma sát hoặc lò xo, bơm bóng/bơm lốp xe, bọt khí nổi từ đáy hồ, khí cầu nóng và bóng thám không.
4. Vận dụng công thức thuyết động học phân tử $p = \frac{1}{3}\mu m \overline{v^2} = \frac{2}{3}\mu E_{\text{đ}} = \mu k_B T$ để tính mật độ phân tử, động năng trung bình và tốc độ căn quân phương $v_{\text{rms}}$.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Các đẳng quá trình và phương trình trạng thái cho khối khí xác định

- **Dạng 1.1. Định luật Boyle, Charles, đẳng tích và phương trình trạng thái cơ bản (Mức độ NB, TH).** Dấu hiệu nhận biết: khối khí kín không rò rỉ chuyển giữa hai trạng thái $(p_1, V_1, T_1)$ và $(p_2, V_2, T_2)$, tìm thông số còn thiếu hoặc độ thay đổi phần trăm.
- **Dạng 1.2. Bài toán cột thủy ngân trong ống thủy tinh và bọt khí nổi từ đáy hồ (Mức độ TH, VD).** Dấu hiệu nhận biết: ống nghiệm dài $L$ giam cột khí bằng đoạn thủy ngân dài $h$ đặt nằm ngang ($p = p_0$), dựng thẳng đứng miệng hướng lên ($p = p_0 + h$), dựng úp ngược miệng hướng xuống ($p = p_0 - h$), hoặc bọt khí từ độ sâu $H$ nổi lên mặt nước có tính kèm chênh lệch nhiệt độ đáy và mặt hồ.
- **Dạng 1.3. Bài toán xi-lanh pít-tông cân bằng lực (có khối lượng, nghiêng góc $\alpha$, gắn lò xo hoặc hai ngăn khí) (Mức độ VD, VDC).** Dấu hiệu nhận biết: pít-tông tiết diện $S$, khối lượng $M$ (cộng lực khí quyển $p_0 S$ và lực lò xo $kx$ hoặc ma sát nghỉ) chuyển động cân bằng khi đun nóng hoặc xoay xi-lanh; hoặc xi-lanh chia hai ngăn khí ngăn cách bởi pít-tông tự do di chuyển.

### Dạng 2. Bài toán lượng khí thay đổi (Phương trình Clapeyron $pV = nRT$)

- **Dạng 2.1. Tính số mol, khối lượng khí, khối lượng riêng và bài toán bơm/hút khí nhiều lần (Mức độ TH, VD).** Dấu hiệu nhận biết: dùng bơm tay mỗi lần bơm thể tích $V_0$ ở áp suất khí quyển $p_0$ bơm $N$ lần vào săm xe thể tích $V$ (hoặc bơm hút chân không rút khí từng nhát $p_N = p_0 \left(\frac{V}{V + V_0}\right)^N$).
- **Dạng 2.2. Bài toán rò rỉ khí, mở van thông hai bình và nạp khí từ bình mẹ sang nhiều bình nhỏ (Mức độ VD).** Dấu hiệu nhận biết: bình khí bị hở van hoặc nối thông hai bình $(p_1, V_1, T_1)$ và $(p_2, V_2, T_2)$ qua ống nhỏ có khóa $K$, dùng bảo toàn số mol $n_{\text{sau}} = n_1 + n_2 \Leftrightarrow \frac{p(V_1 + V_2)}{T} = \frac{p_1 V_1}{T_1} + \frac{p_2 V_2}{T_2}$.
- **Dạng 2.3. Khinh khí cầu không khí nóng, bóng thám không và cân bằng lực đẩy Archimedes (Mức độ VD, VDC).** Dấu hiệu nhận biết: khinh khí cầu có vỏ hở phía dưới nên áp suất khí trong bằng áp suất khí quyển bên ngoài ($p_{\text{trong}} = p_{\text{ngoài}}$), đốt nóng lên $T_2$ làm một phần khí thoát ra ngoài khiến khối lượng riêng $\rho = \frac{pM}{RT}$ giảm xuống để lực đẩy Archimedes thắng tổng trọng lượng.

### Dạng 3. Đồ thị các quá trình biến đổi trạng thái và chu trình khí

- **Dạng 3.1. Nhận dạng đẳng quá trình và so sánh thông số trên $(p-V)$, $(p-T)$, $(V-T)$ (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: cho 2 đường đẳng nhiệt trên $(p-V)$ (đường xa gốc tọa độ có $T$ lớn hơn), 2 đường đẳng tích trên $(p-T)$ (đường dốc hơn có $V$ nhỏ hơn vì $\tan\alpha = \frac{nR}{V}$), 2 đường đẳng áp trên $(V-T)$ (đường dốc hơn có $p$ nhỏ hơn vì $\tan\alpha = \frac{nR}{p}$).
- **Dạng 3.2. Chuyển đổi đồ thị chu trình giữa 3 hệ trục và tính công, nhiệt lượng, nội năng chu trình (Mức độ VD, VDC).** Dấu hiệu nhận biết: cho chu trình tam giác hoặc chữ nhật trên $(p-V)$, yêu cầu vẽ lại sang $(p-T)$, tìm trạng thái có nhiệt độ cực đại $T_{\max}$ (điểm tiếp xúc của hypebol đẳng nhiệt với cạnh chéo!), tính công tổng chu trình (bằng diện tích hình khép kín trên $p-V$) và hiệu suất chu trình (với khí đơn nguyên tử $U = \frac{3}{2}nRT$ nếu đề cung cấp).

### Dạng 4. Áp suất theo thuyết động học phân tử và động năng, tốc độ phân tử

- **Dạng 4.1. Tính mật độ phân tử $\mu$, động năng tịnh tiến trung bình $E_{\text{đ}}$ và tốc độ căn quân phương $v_{\text{rms}}$ (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: cho nhiệt độ $t(^\circ\text{C})$, áp suất $p$ và loại khí ($\text{O}_2, \text{N}_2, \text{He}, \text{H}_2$), tính $E_{\text{đ}} = \frac{3}{2}k_B T$, $\mu = \frac{p}{k_B T}$ và $v_{\text{rms}} = \sqrt{\frac{3RT}{M}}$.
- **Dạng 4.2. Liên hệ áp suất, mật độ và động năng khi nén/đun nóng khối khí (Mức độ TH, VD).** Dấu hiệu nhận biết: tăng nhiệt độ từ $27^\circ\text{C}$ lên $327^\circ\text{C}$ (tức $T$ tăng từ $300\text{ K}$ lên $600\text{ K}$, gấp 2 lần) hỏi $E_{\text{đ}}$ tăng mấy lần (2 lần) và $v_{\text{rms}}$ tăng mấy lần ($\sqrt{2}$ lần).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một khối khí lí tưởng gồm $n = 0,5\text{ mol}$ thực hiện một quá trình biến đổi từ trạng thái $(1)$ có $p_1 = 3 \cdot 10^5\text{ Pa}, V_1 = 2\text{ lít}$ sang trạng thái $(2)$ có $p_2 = 1 \cdot 10^5\text{ Pa}, V_2 = 6\text{ lít}$ sao cho đồ thị biểu diễn trên hệ trục $(p-V)$ là một đoạn thẳng nối từ $(1)$ đến $(2)$. Lấy $R = 8,31\text{ J/(mol}\cdot\text{K)}$.
1) Tính công mà khối khí thực hiện trong cả quá trình $(1) \to (2)$.
2) Tìm nhiệt độ lớn nhất $T_{\max}$ mà khối khí đạt được trong suốt quá trình biến đổi đó.

### Cách 1. Phương pháp đại số lập hàm $p(V)$ và tìm cực đại hàm bậc hai

- **Các bước thực hiện:**
  1) Trên đồ thị $(p-V)$, công khí thực hiện có độ lớn bằng diện tích hình thang dưới đoạn thẳng nối $(1)$ và $(2)$ (vì $V$ tăng nên khí giãn nở thực hiện công, $A_{\text{nhận}} < 0$ và công thực hiện là $|A|$):
$$|A| = \frac{p_1 + p_2}{2}(V_2 - V_1) = \frac{(3 + 1) \cdot 10^5}{2} \cdot (6 - 2) \cdot 10^{-3} = 800\text{ J}$$
  2) Phương trình đoạn thẳng qua $(2\text{ lít}, 3\text{ bar})$ và $(6\text{ lít}, 1\text{ bar})$ (tính $p$ theo $10^5\text{ Pa}$, $V$ theo lít):
$$p = -0,5 V + 4 \quad (2 \le V \le 6)$$
  Từ phương trình Clapeyron $T = \frac{pV}{nR}$, nhiệt độ $T$ đạt cực đại khi tích $f(V) = p \cdot V = (-0,5V + 4)V = -0,5V^2 + 4V$ đạt cực đại.
  Đỉnh parabol nằm tại $V_m = -\frac{b}{2a} = -\frac{4}{2(-0,5)} = 4\text{ lít}$ (nằm gọn trong đoạn $[2; 6]$).
  Khi đó $p_m = -0,5(4) + 4 = 2 \cdot 10^5\text{ Pa}$, nên $(pV)_{\max} = 2 \cdot 10^5 \cdot 4 \cdot 10^{-3} = 800\text{ J}$.
  Suy ra:
$$T_{\max} = \frac{(pV)_{\max}}{nR} = \frac{800}{0,5 \cdot 8,31} \approx 192,5\text{ K}$$
- **Khi nào dùng:** Mọi bài toán đoạn thẳng chéo trên $(p-V)$ bất kì (kể cả khi trạng thái đầu và cuối không cùng nhiệt độ).
- **Ưu điểm:** Chặt chẽ, xử lí được trường hợp đỉnh parabol rơi ngoài đoạn $[V_1; V_2]$ (khi đó cực đại rơi vào một trong hai đầu mút).
- **Giới hạn dễ sai:** Hay quên đổi $V$ từ lít sang $\text{m}^3$ ($10^{-3}$) trước khi chia cho $R = 8,31$, làm đáp số lệch $1000$ lần.

### Cách 2. Phương pháp đối xứng đường đẳng nhiệt và bất đẳng thức Cauchy trên đồ thị $(p-V)$

- **Các bước thực hiện:**
  Nhận xét cực nhanh: tại trạng thái $(1)$ có $p_1 V_1 = 3 \cdot 2 = 6$ (đơn vị $10^2\text{ J}$), tại trạng thái $(2)$ có $p_2 V_2 = 1 \cdot 6 = 6$, tức là $T_1 = T_2$ (hai đầu mút nằm trên cùng một đường đẳng nhiệt hypebol!).
  Vẽ họ đường đẳng nhiệt $pV = \text{const}$ cắt đoạn thẳng $(1)-(2)$: đường đẳng nhiệt cao nhất sẽ TIẾP XÚC với đoạn thẳng $(1)-(2)$ tại đúng trung điểm $M$ của đoạn thẳng đó (theo tính chất hình học hypebol và bất đẳng thức Cauchy vì $p + 0,5V = 4$ không đổi nên $p \cdot (0,5V)$ lớn nhất khi $p = 0,5V = 2$)!
  Suy ra ngay không cần viết phương trình đường thẳng:
$$p_m = \frac{p_1 + p_2}{2} = 2 \cdot 10^5\text{ Pa}, \qquad V_m = \frac{V_1 + V_2}{2} = 4\text{ lít}$$
  Và tính ngay $T_{\max} = \frac{p_m V_m}{nR} = \frac{800}{0,5 \cdot 8,31} \approx 192,5\text{ K}$ (cũng thấy ngay $T_{\max} = \frac{8}{6} T_1 = \frac{4}{3} T_1$).
- **Khi nào dùng:** Khi hai đầu mút đoạn thẳng trên $(p-V)$ có $p_1 V_1 = p_2 V_2$ (rất phổ biến trong đề thi THPT và ĐGNL).
- **Ưu điểm:** Tìm ra trạng thái $T_{\max}$ trong 5 giây bằng trung điểm đoạn thẳng.
- **Giới hạn dễ sai:** Chỉ dùng được phép lấy trung điểm $(1)-(2)$ khi $T_1 = T_2$. Nếu $T_1 \ne T_2$, điểm tiếp xúc không phải trung điểm của đoạn $(1)-(2)$ mà là trung điểm của đoạn thẳng kéo dài cắt hai trục $Op$ và $OV$! (Tức $p_m = \frac{p_{\text{cắt }Op}}{2}$ và $V_m = \frac{V_{\text{cắt }OV}}{2}$).

### Cách 3. Phương pháp "Coi mọi khối khí trước và sau là số mol bảo toàn" (cho Dạng 2 bơm khí và thông bình)

- **Ý tưởng cốt lõi:** Thay vì vật lộn với từng nhát bơm $1, 2, \dots, N$, ta gom toàn bộ lượng khí trong bình ban đầu ($n_0$) cộng với toàn bộ lượng khí của $N$ nhát bơm ($N \cdot n_{\text{bơm}}$) thành một tổng duy nhất bằng số mol khí trong bình sau khi bơm xong ($n_{\text{sau}}$):
$$\frac{p_0 V}{T_0} + N \frac{p_{\text{kq}} V_{\text{bơm}}}{T_{\text{kq}}} = \frac{p_{\text{sau}} V}{T_{\text{sau}}}$$
- **Khi nào dùng:** Mọi bài bơm lốp xe, bơm bóng đá, nạp bình khí lặn và thông hai bình qua van (kể cả khi nhiệt độ thay đổi trong quá trình bơm).
- **Ưu điểm:** Thay hoàn toàn quy nạp từng bước bằng đúng một dòng cộng số mol, chấp nhận cả trường hợp nhiệt độ sau bơm tăng lên do ma sát khí.

## 4. Các bẫy đề thi kinh điển

1. **Dùng nhiệt độ độ C ($t^\circ\text{C}$) trực tiếp trong định luật Charles, đẳng tích và $pV = nRT$.** Đây là lỗi sai phổ biến nhất của toàn bộ Chương 2. Khi đun khí đẳng tích từ $20^\circ\text{C}$ lên $40^\circ\text{C}$, áp suất KHÔNG tăng gấp đôi! Áp suất chỉ tăng theo tỉ số $\frac{40 + 273}{20 + 273} = \frac{313}{293} \approx 1,068$ lần.
2. **Nhầm đơn vị khối lượng mol $M$ ($\text{g/mol}$ so với $\text{kg/mol}$) khi tính tốc độ căn quân phương $v_{\text{rms}} = \sqrt{\frac{3RT}{M}}$.** Với khí $\text{O}_2$, $M = 32\text{ g/mol} = 0,032\text{ kg/mol}$. Nếu thay $M = 32$, tốc độ tính ra nhỏ hơn thực tế $\sqrt{1000} \approx 31,6$ lần (ra cỡ $15\text{ m/s}$ thay vì gần $480\text{ m/s}$, học sinh cần nhớ tốc độ phân tử khí ở nhiệt độ phòng cỡ vài trăm đến hơn nghìn $\text{m/s}$ để tự phát hiện ngay lỗi đơn vị!).
3. **Nhầm hai giá trị hằng số $R = 8,31$ và $R = 0,082$.** Nếu lấy $p$ theo $\text{atm}$ và $V$ theo $\text{lít}$ thì dùng $R = 0,082$; nếu lấy chuẩn SI ($p$ theo $\text{Pa}$ và $V$ theo $\text{m}^3$) thì dùng $R = 8,31$. Rất nhiều học sinh lấy $p$ theo $\text{Pa}$ và $V$ theo $\text{lít}$ rồi nhân $8,31$ gây lệch $10^3$ lần.
4. **Nhầm áp suất đọc trên đồng hồ đo áp suất lốp (áp suất dư) với áp suất tuyệt đối.** Đồng hồ đo áp suất lốp ô tô chỉ $2,2\text{ bar}$ thường đo áp suất dư (hiệu giữa áp suất bên trong lốp và áp suất khí quyển $1\text{ bar}$), nên áp suất tuyệt đối trong phương trình khí lí tưởng là $2,2 + 1 = 3,2\text{ bar}$ (cần đọc cực kỹ câu chữ đề bài là "áp suất tuyệt đối" hay "đồng hồ đo áp suất dư / chênh lệch so với khí quyển").
5. **Nhầm chiều đường thẳng đẳng tích trên $(p-T)$ và đẳng áp trên $(V-T)$ khi kéo dài không qua gốc tọa độ.** Đường đẳng tích chỉ đi qua gốc tọa độ khi trục hoành là nhiệt độ tuyệt đối $T(\text{K})$; nếu đề gài trục hoành là $t(^\circ\text{C})$ thì đường đẳng tích cắt trục hoành tại $-273^\circ\text{C}$, KHÔNG đi qua điểm $(0^\circ\text{C}, 0)$!
6. **Quên đổi thể tích khí cầu hoặc diện tích pít-tông khi tính công và lực.** Khi pít-tông dịch chuyển đoạn $h$, công khí đẩy pít-tông chống lại khí quyển và trọng lượng pít-tông là $|A| = (p_0 S + Mg)h = p\Delta V$. Nhiều bạn quên áp suất khí quyển $p_0$ tác dụng từ mặt ngoài pít-tông!
7. **Bẫy chiều lực và khối lượng khí trong bài khinh khí cầu (Phần II Đúng/Sai).** Học sinh hay áp dụng nhầm $\frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}$ cho khinh khí cầu hở miệng. Vì miệng khinh khí cầu hở nên khi đốt nóng, không khí thoát bớt ra ngoài làm số mol $n$ giảm đi, do đó KHÔNG phải khối khí xác định mà phải dùng $m = \frac{pVM}{RT}$ hoặc $\rho = \frac{pM}{RT}$.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Ma trận $3 \times 3$ chuyển đổi đồ thị Đẳng nhiệt, Đẳng áp, Đẳng tích.** Một lưới 3 hàng (3 đẳng quá trình) nhân 3 cột (3 hệ trục $(p-V)$, $(p-T)$, $(V-T)$) kèm mũi tên tăng giảm và mẹo so sánh hai đường đẳng quá trình bằng cách kẻ đường thẳng đứng cắt ngang hai đường.
2. **Sơ đồ 4 tư thế ống thủy ngân kinh điển.** Vẽ song song 4 hình ống thủy tinh chứa giọt thủy ngân dài $h$: Nằm ngang ($p = p_0$), Miệng lên ($p = p_0 + h$), Miệng xuống ($p = p_0 - h$), Nghiêng góc $\alpha$ ($p = p_0 \pm h\sin\alpha$), kèm điều kiện thủy ngân không chảy ra ngoài khi lật úp.
3. **Thang kiểm tra cảm giác số (Sanity Check) cho khí lí tưởng.** Đóng khung 3 mốc thực tế giúp học sinh phát hiện ngay lỗi bấm máy: áp suất khí quyển $\approx 10^5\text{ Pa} = 760\text{ mmHg}$; mật độ phân tử không khí ở điều kiện chuẩn $\approx 2,5 \cdot 10^{25}\text{ m}^{-3}$; tốc độ căn quân phương không khí ở phòng $\approx 500\text{ m/s}$ (hiđrô $\approx 1900\text{ m/s}$).
4. **Cầu nối Định luật I Nhiệt động lực học vào chu trình $(p-V)$.** Ghi chú rõ dấu của $\Delta U, A, Q$ theo 4 hướng đi cơ bản trên $(p-V)$: sang phải giãn nở ($A < 0$), sang trái bị nén ($A > 0$), lên trên xa gốc tọa độ ($T$ tăng $\Rightarrow \Delta U > 0$), chu trình cùng chiều kim đồng hồ sinh công tổng ($A_{\text{tổng}} < 0$, động cơ nhiệt).

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM đổi đơn vị áp suất và thể tích, bảng so sánh 3 đẳng quá trình, alerts cảnh báo bắt buộc đổi sang độ $\text{K}$ và $M$ sang $\text{kg/mol}$.
- `StemMarkdownRenderer`: hỗ trợ `\overline{v^2}`, `\sqrt{\frac{3RT}{M}}`, `\mu`, `\rho`, `\Delta V`, chỉ số `k_B`, `v_{\text{rms}}`.
- `math-2d`: chỉ vẽ được đường hypebol $y = 6/x$ tĩnh nhưng không vẽ được mũi tên chiều biến đổi chu trình, không tô màu diện tích công khép kín, không đồng bộ chuyển đổi sang hệ trục $(p-T)$ và $(V-T)$.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-thermo-pv` chế độ chu trình khí đa hệ trục (P0, tối quan trọng cho Chương 2 Vật lí 12).** Vẽ chu trình $(1) \to (2) \to (3) \to (1)$ có mũi tên hướng quá trình, vẽ kèm đường đẳng nhiệt tham chiếu nét đứt, tô màu diện tích công $A$, và cho phép chuyển tab xem ngay cùng chu trình đó trên hệ trục $(p-V)$, $(p-T)$ và $(V-T)$!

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

2. **Khối MDC mới `::unit-checklist` (P0).** Kiểm tra bộ ba khớp đơn vị $(p, V, R)$ trước khi thay số: cặp SI ($\text{Pa}, \text{m}^3, 8,31$), cặp thực dụng ($\text{atm}, \text{lít}, 0,082$) và cặp $M$ ($\text{kg/mol}$ trong $v_{\text{rms}}$).
3. **Khối MDC mới `::experiment-lab-card` (P0).** Dành cho thí nghiệm khảo sát định luật Boyle (xi-lanh gắn áp kế số, bảng đo 5 cặp $(V_i, p_i)$, vẽ đồ thị $(p - 1/V)$ kiểm chứng đường thẳng qua gốc và đánh giá sai số do thể tích phần ống dẫn nối với áp kế $V_{\text{ống}}$!).
4. **Nâng cấp `ParameterSandboxManipulative` sang đa tham số phi tuyến (P1).** Mô phỏng xi-lanh khí lí tưởng có thanh trượt thể tích $V$ và nhiệt độ $T$ làm các hạt chuyển động nhanh chậm trực quan và kim áp kế quay theo $p = \frac{nRT}{V}$.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Nội dung mô hình động học phân tử, nhận diện đường đẳng nhiệt/đẳng áp/đẳng tích trên 3 hệ trục, công thức $E_{\text{đ}} = \frac{3}{2}k_B T$, nhận biết mối quan hệ áp suất và mật độ phân tử.
- **Nhóm B (TH, 5 câu).** Áp dụng trực tiếp Boyle, Charles, phương trình trạng thái, tính số mol và khối lượng khí trong bình thép, tính động năng trung bình và $v_{\text{rms}}$ của phân tử $\text{O}_2, \text{N}_2, \text{He}$.
- **Nhóm C (VD, 4 câu Phần II Đúng/Sai chuẩn định dạng THPT 2025).**
  - Bộ 1: Thí nghiệm kiểm chứng định luật Boyle có bảng số liệu $(V, p)$ (4 mệnh đề kiểm tra tích $pV$, sai số do thể tích ống nối, yêu cầu nén chậm để giữ đẳng nhiệt, dự đoán áp suất tại thể tích mới).
  - Bộ 2: Bài toán bóng thám không bay lên cao hoặc bình dưỡng khí thợ lặn (4 mệnh đề về biến đổi áp suất theo độ cao/độ sâu, thể tích bóng cực đại trước khi nổ, số mol khí heli, khối lượng riêng khí).
  - Bộ 3: Chu trình khí trên đồ thị $(p-V)$ kết hợp Định luật I nhiệt động lực học (xác định từng đẳng quá trình, dấu công $A$, dấu $\Delta U$, so sánh nhiệt độ tại các đỉnh).
- **Nhóm D (VDC, 3 câu Phần III Trả lời ngắn).** Tìm nhiệt độ tối thiểu để khinh khí cầu bắt đầu bay lên, tìm $T_{\max}$ trên đoạn thẳng chéo $(p-V)$, tìm độ dịch chuyển pít-tông gắn lò xo hoặc độ dịch chuyển giọt thủy ngân khi thay đổi nhiệt độ và tư thế ống.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia 2025 trở đi.** Khí lí tưởng là chương có biên độ phân hóa cao nhất trong 4 chương lớp 12 (chiếm khoảng $25\%$ tổng điểm đề thi), luôn có ít nhất 1 câu Phần II Đúng/Sai thực tế (bóng thám không, lốp xe, xi-lanh y tế, thợ lặn) và 1 đến 2 câu Phần III Trả lời ngắn đòi hỏi phối hợp Cơ học lớp 10 (lực đẩy Archimedes, cân bằng pít-tông) với Khí lí tưởng.
- **ĐGNL HSA, V-ACT và TSA.** Tần suất xuất hiện cực dày với bài toán đọc đồ thị $(p-V)$, tính lượng khí thoát ra khi mở van và câu hỏi thuyết động học phân tử.

## 8. Những điểm có thể đang bỏ sót

1. **Sai số thể tích chết ($V_{\text{ống}}$) trong thí nghiệm định luật Boyle.** Khi dùng xi-lanh nối ống nhựa tới áp kế, thể tích khí thực tế là $V_{\text{thật}} = V_{\text{đọc trên xi-lanh}} + V_{\text{ống}}$. Do đó đồ thị $(1/p)$ theo $V_{\text{đọc}}$ không đi qua gốc tọa độ mà cắt trục hoành ở $-V_{\text{ống}}$! Đây là chi tiết thực nghiệm rất tinh tế hay dùng để phân hóa thí sinh 9+ trong Phần II Đúng/Sai.
2. **Thao tác nén/giãn "rất chậm" so với "rất nhanh" trong thí nghiệm khí.** Khi nén khí thật chậm, khí kịp trao đổi nhiệt với môi trường nên là quá trình đẳng nhiệt ($T = \text{const}$). Khi nén thật nhanh (như bơm xe đạp bị nóng ống bơm hay kì nén trong xi-lanh động cơ diesel), khí không kịp tỏa nhiệt nên nhiệt độ tăng vọt (đoạn nhiệt) khiến áp suất tăng mạnh hơn định luật Boyle. Cần nhấn mạnh điều kiện thực nghiệm "thay đổi chậm" của định luật Boyle.
3. **Liên kết sang Hóa học (thể tích mol khí $24,79\text{ lít/mol}$ ở điều kiện chuẩn $25^\circ\text{C}, 1\text{ bar}$).** GDPT 2018 môn Hóa học đã đổi từ $22,4\text{ lít}$ ($0^\circ\text{C}, 1\text{ atm}$) sang $24,79\text{ lít}$ ($25^\circ\text{C}, 1\text{ bar}$). Dạy học sinh kiểm chứng ngay $V_m = \frac{RT}{p} = \frac{8,314 \cdot 298,15}{10^5} \approx 24,79 \cdot 10^{-3}\text{ m}^3 = 24,79\text{ lít}$ bằng chính phương trình Clapeyron giúp nối liền Vật lí và Hóa học và nhớ sâu đơn vị $\text{bar}$.
4. **Cảnh báo về nội năng khí đơn nguyên tử so với khí lưỡng nguyên tử.** Công thức $U = \frac{3}{2}nRT$ chỉ đúng với khí đơn nguyên tử ($\text{He}, \text{Ne}, \text{Ar}$); với khí lưỡng nguyên tử ($\text{O}_2, \text{N}_2, \text{H}_2$) có thêm động năng quay nên $U = \frac{5}{2}nRT$ (còn động năng TỊNH TIẾN trung bình $E_{\text{đ}} = \frac{3}{2}k_B T$ thì đúng cho mọi khí lí tưởng!). Cần phân biệt cực rạch ròi "động năng tịnh tiến trung bình" và "nội năng toàn phần" để tránh mất điểm ở câu lý thuyết sâu.
5. **Chế độ lưu hằng số vật lí sẵn trên Casio (`CONST`).** Máy Casio fx-580VN X và fx-880BTG có sẵn $R, k_B, N_A$, nhưng đề thi THPT thường làm tròn gọn $R = 8,31$, $k_B = 1,38 \cdot 10^{-23}$, $N_A = 6,02 \cdot 10^{23}$. Cần nhắc học sinh ưu tiên dùng đúng giá trị đề cho ở Phần III để tránh lệch chữ số làm tròn cuối.
