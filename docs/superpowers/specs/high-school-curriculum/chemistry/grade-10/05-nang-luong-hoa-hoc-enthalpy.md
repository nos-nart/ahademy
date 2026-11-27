---
topicId: "chem-10-05-nang-luong-hoa-hoc-enthalpy"
subject: "chemistry"
grade: 10
chapterNumber: 5
title: "Năng lượng hóa học (Enthalpy)"
gdpt2018Textbooks:
  kntt: "Chương 5: Năng lượng hóa học (Bài 17 và Bài 18)"
  ctst: "Chương 5: Năng lượng hóa học (Bài 13 và Bài 14)"
  cd: "Chủ đề 5: Năng lượng hóa học (Bài 13 và Bài 14)"
examWeight: "Cao (chương hoàn toàn mới trong GDPT 2018, xuất hiện đều đặn 2 đến 3 câu ở cả THPT 2025+ lẫn HSA, V-ACT, TSA)"
estimatedStudyHours: 8
prerequisites:
  - "chem-10-03-lien-ket-hoa-hoc"
  - "chem-10-04-phan-ung-oxi-hoa-khu"
unlocks:
  - "chem-10-06-toc-do-phan-ung-hoa-hoc"
  - "chem-11-01-can-bang-hoa-hoc"
  - "chem-11-04-hydrocarbon"
---

# Chương 5 (Hóa học 10): Năng lượng hóa học (Enthalpy)

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và giải thích đơn giản (ELI5)

Mọi phản ứng hóa học đều là một quá trình "tháo dỡ nhà cũ để xây nhà mới". Để bẻ gãy các liên kết hóa học cũ trong chất phản ứng, ta luôn phải **bỏ vốn năng lượng vào** (thu nhiệt). Khi các nguyên tử ghép lại tạo thành liên kết mới trong sản phẩm, năng lượng được **trả ra ngoài** (tỏa nhiệt).

Biến thiên enthalpy ($\Delta_r H$) chính là bản tổng kết lãi lỗ năng lượng của toàn hệ phản ứng (tính theo góc nhìn của **hệ hóa chất**, không phải góc nhìn của tay người sờ vào cốc):

- **Phản ứng tỏa nhiệt ($\Delta_r H < 0$):** Hệ hóa chất xả bớt năng lượng ra môi trường xung quanh nên năng lượng dự trữ của chính hệ giảm xuống (mang dấu âm), còn nhiệt độ môi trường và bình phản ứng tăng lên (tay sờ thấy nóng). Ví dụ: đốt cháy than, gas, vôi sống $\text{CaO}$ tác dụng với nước.
- **Phản ứng thu nhiệt ($\Delta_r H > 0$):** Hệ hóa chất hút năng lượng từ môi trường vào để dự trữ nên năng lượng của hệ tăng lên (mang dấu dương), còn môi trường xung quanh bị mất nhiệt nên lạnh đi (tay sờ thấy lạnh). Ví dụ: nung đá vôi $\text{CaCO}_3$, nhiệt phân $\text{KClO}_3$, túi chườm lạnh chứa $\text{NH}_4\text{NO}_3$ hòa tan trong nước.

### Móc nối thực tế (Real-world hook)

- **Lẩu tự sôi và túi chườm nóng/lạnh y tế.** Gói tự sôi trong hộp đồ ăn chứa vôi sống ($\text{CaO}$) hoặc hỗn hợp bột Mg-Fe phản ứng tỏa nhiệt mạnh với nước làm sôi nước dùng đến gần $100^\circ\text{C}$ trong vài phút. Ngược lại, túi chườm lạnh thể thao chứa muối $\text{NH}_4\text{NO}_3$ khô và túi nước nhỏ bên trong; khi bóp vỡ túi nước, quá trình hòa tan thu nhiệt làm giảm nhiệt độ xuống gần $0^\circ\text{C}$ tức thì.
- **So sánh nhiên liệu xanh Hydrogen ($\text{H}_2$) và khí thiên nhiên ($\text{CH}_4$).** Tính nhiệt lượng tỏa ra trên mỗi $1\text{ gam}$ nhiên liệu (năng suất tỏa nhiệt) cho thấy $\text{H}_2$ tỏa ra khoảng $143\text{ kJ/g}$, gấp gần $2,6$ lần methane ($\approx 55,5\text{ kJ/g}$) và gấp $3$ lần xăng dầu, đồng thời chỉ thải ra hơi nước.
- **Tính giá trị năng lượng (kcal / kJ) trên nhãn dinh dưỡng thực phẩm.** Phản ứng đốt cháy glucose ($\text{C}_6\text{H}_{12}\text{O}_6$) trong cơ thể có cùng biến thiên enthalpy với đốt cháy trong nhiệt lượng kế (định luật bảo toàn năng lượng), giải thích vì sao 1 gam đường cung cấp khoảng $16\text{ kJ}$ ($\approx 4\text{ kcal}$).

### Đối chiếu danh pháp GDPT 2018 (IUPAC) và chương trình cũ (2006)

| Khái niệm | Danh pháp GDPT 2018 (chuẩn IUPAC) | Tên cũ (CT 2006) | Lưu ý sử dụng |
| --- | --- | --- | --- |
| Biến thiên enthalpy chuẩn của phản ứng | $\Delta_r H^\circ_{298}$ (standard enthalpy change of reaction, đơn vị $\text{kJ}$) | Hiệu ứng nhiệt phản ứng ($\Delta H$, hầu như không dạy ở chương trình chuẩn 2006) | Chỉ số $r$ là reaction, $298$ là $298\text{ K}$ ($25^\circ\text{C}$), dấu $^\circ$ là áp suất chuẩn $1\text{ bar}$ và nồng độ $1\text{ M}$ |
| Enthalpy tạo thành chuẩn | $\Delta_f H^\circ_{298}$ (standard enthalpy of formation, đơn vị $\text{kJ/mol}$) | Nhiệt tạo thành chuẩn | Chỉ số $f$ là formation; đơn chất bền nhất ở điều kiện chuẩn có $\Delta_f H^\circ_{298} = 0$ |
| Trạng thái vật lý trong phương trình nhiệt hóa học | $(s)$ rắn, $(l)$ lỏng, $(g)$ khí, $(aq)$ dung dịch nước | (r), (l), (k), (dd) | Bắt buộc viết ký hiệu tiếng Anh $(s), (l), (g), (aq)$ và không được lược bỏ vì trạng thái làm thay đổi mạnh giá trị $\Delta_f H^\circ_{298}$ |
| Năng lượng liên kết | $E_b$ (bond energy, đơn vị $\text{kJ/mol}$) | Năng lượng liên kết | Luôn mang giá trị dương (năng lượng cần cung cấp để phá vỡ $1\text{ mol}$ liên kết ở thể khí) |

### Khác biệt giữa 3 bộ sách giáo khoa (KNTT, CTST, CD)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Ký hiệu chuẩn | Dùng $\Delta_r H^\circ_{298}$ và $\Delta_f H^\circ_{298}$ nhất quán | Dùng $\Delta_r H^\circ_{298}$ và $\Delta_f H^\circ_{298}$, có thêm bảng giá trị phụ lục rất đầy đủ cuối sách | Dùng $\Delta_r H^\circ_{298}$ và $\Delta_f H^\circ_{298}$, nhấn mạnh cách đọc giản đồ biến thiên năng lượng của phản ứng |
| Công thức theo năng lượng liên kết | Viết rõ điều kiện áp dụng: các chất tham gia và sản phẩm **đều ở thể khí** và chứa liên kết cộng hóa trị | Minh họa chi tiết cách đếm từng loại liên kết trong phân tử hữu cơ ($\text{CH}_4, \text{C}_2\text{H}_4, \text{C}_2\text{H}_5\text{OH}$) | Đặt hai bài tính $\Delta_r H^\circ_{298}$ theo $\Delta_f H^\circ_{298}$ và theo $E_b$ cạnh nhau để học sinh thấy ngay dấu trừ đảo ngược giữa hai công thức |
| Bài toán thực tiễn nhiên liệu | Rất nhiều bài toán bình gas gia đình (propane/butane), xăng sinh học E5, và đốt than | Tập trung bài toán so sánh nhiên liệu tên lửa, đun nước bằng nhiệt lượng tỏa ra ($Q = m \cdot c \cdot \Delta t$) | Liên hệ chặt chẽ với bảo vệ môi trường (lượng khí $\text{CO}_2$ phát thải trên mỗi $1000\text{ kJ}$ nhiệt thu được) |

### Mục tiêu đầu ra cần đạt

1. Phân biệt rõ phản ứng tỏa nhiệt ($\Delta_r H^\circ_{298} < 0$) và phản ứng thu nhiệt ($\Delta_r H^\circ_{298} > 0$), đọc và vẽ được giản đồ biến thiên enthalpy theo tiến trình phản ứng.
2. Viết đúng phương trình nhiệt hóa học kèm trạng thái $(s), (l), (g), (aq)$ và hiểu rõ sự phụ thuộc của $\Delta_r H^\circ_{298}$ vào hệ số cân bằng cũng như chiều phản ứng.
3. Tính thành thạo $\Delta_r H^\circ_{298}$ bằng hai phương pháp độc lập: theo enthalpy tạo thành chuẩn $\Delta_f H^\circ_{298}$ và theo năng lượng liên kết $E_b$.
4. Giải các bài toán nhiệt lượng thực tế kết hợp hiệu suất sử dụng nhiệt ($H\%$), bài toán nhiệt dung riêng đun nước ($Q = m \cdot c \cdot \Delta t$) và so sánh hiệu quả nhiên liệu.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Nhận biết phản ứng tỏa nhiệt, thu nhiệt và đọc giản đồ enthalpy

- **Dạng 1.1: Phân loại quá trình thực tiễn và dấu của $\Delta_r H^\circ_{298}$ (NB - TH).**
  - *Dấu hiệu nhận biết.* Cho danh sách quá trình (đốt cháy nhiên liệu, nung vôi, tôi vôi, quang hợp, hô hấp, hòa tan $\text{H}_2\text{SO}_4$ đặc vào nước, nhiệt phân muối) yêu cầu phân loại tỏa nhiệt hay thu nhiệt.
  - *Cốt lõi.* Phản ứng đốt cháy, trung hòa acid-base, tạo gỉ, tôi vôi hầu hết tỏa nhiệt ($\Delta H < 0$). Phản ứng nhiệt phân, quang hợp, điện phân hầu hết thu nhiệt ($\Delta H > 0$). Lưu ý: phản ứng tỏa nhiệt vẫn có thể cần đun nóng ban đầu để khơi mào (vượt qua năng lượng hoạt hóa $E_a$, như bật lửa đốt tờ giấy).
- **Dạng 1.2: Đọc và khai thác giản đồ biến thiên enthalpy (NB - TH).**
  - *Dấu hiệu nhận biết.* Cho biểu đồ trục tung là năng lượng (Enthalpy $H$), trục hoành là tiến trình phản ứng, có bậc chất đầu (cđ) và bậc sản phẩm (sp) chênh lệch nhau.
  - *Cốt lõi.* Bậc sản phẩm thấp hơn chất đầu $\Rightarrow$ tỏa nhiệt ($\Delta_r H < 0$, mũi tên hướng xuống). Bậc sản phẩm cao hơn chất đầu $\Rightarrow$ thu nhiệt ($\Delta_r H > 0$, mũi tên hướng lên). Chú ý năng lượng hoạt hóa $E_a$ (chiều cao đỉnh nhô lên so với mức chất đầu) không làm thay đổi giá trị $\Delta_r H$.

### Dạng 2: Tính $\Delta_r H^\circ_{298}$ từ enthalpy tạo thành chuẩn ($\Delta_f H^\circ_{298}$)

- **Dạng 2.1: Tính xuôi $\Delta_r H^\circ_{298}$ của phương trình đã cân bằng (NB - TH).**
  - *Dấu hiệu nhận biết.* Cho bảng giá trị $\Delta_f H^\circ_{298}$ của các chất và một phương trình hóa học.
  - *Cốt lõi.* Lấy **Sản phẩm trừ Chất đầu** (nhớ nhân đúng hệ số cân bằng):
    $$\Delta_r H^\circ_{298} = \sum \nu_{\text{sp}} \cdot \Delta_f H^\circ_{298}(\text{sp}) - \sum \nu_{\text{cđ}} \cdot \Delta_f H^\circ_{298}(\text{cđ})$$
    Đơn chất bền nhất ở $25^\circ\text{C}, 1\text{ bar}$ như $\text{O}_2(g), \text{H}_2(g), \text{N}_2(g), \text{Cl}_2(g), \text{Br}_2(l), \text{I}_2(s), \text{C}(\text{graphite}), \text{Fe}(s)$ có $\Delta_f H^\circ_{298} = 0$.
- **Dạng 2.2: Bài toán ngược tìm $\Delta_f H^\circ_{298}$ của một chất chưa biết hoặc tổ hợp phương trình (định luật Hess) (VD).**
  - *Dấu hiệu nhận biết.* Cho $\Delta_r H^\circ_{298}$ của phản ứng tổng và $\Delta_f H^\circ_{298}$ của các chất còn lại, hoặc cho 2 đến 3 phương trình nhiệt hóa học thành phần rồi yêu cầu tính $\Delta_r H^\circ_{298}$ của phương trình đích.
  - *Cốt lõi.* Khi đảo chiều phương trình thì đổi dấu $\Delta_r H$; khi nhân phương trình với hệ số $k$ thì nhân $\Delta_r H$ với $k$; khi cộng hai phương trình thì cộng hai giá trị $\Delta_r H$.

### Dạng 3: Tính $\Delta_r H^\circ_{298}$ từ năng lượng liên kết ($E_b$)

- **Dạng 3.1: Đếm liên kết từ công thức cấu tạo và tính $\Delta_r H^\circ_{298}$ (TH - VD).**
  - *Dấu hiệu nhận biết.* Cho bảng năng lượng liên kết $E_b(\text{C-H}), E_b(\text{C-C}), E_b(\text{C=C}), E_b(\text{O=O}), E_b(\text{C=O}), E_b(\text{O-H})$ và phương trình phản ứng giữa các chất khí.
  - *Cốt lõi.* Lấy **Chất đầu trừ Sản phẩm** (ngược hoàn toàn với công thức $\Delta_f H$!):
    $$\Delta_r H^\circ_{298} = \sum E_b(\text{cđ}) - \sum E_b(\text{sp})$$
    Bắt buộc vẽ công thức cấu tạo triển khai để không đếm thiếu liên kết (ví dụ $1\text{ phân tử CO}_2$ có $2$ liên kết $\text{C=O}$; $1\text{ phân tử H}_2\text{O}$ có $2$ liên kết $\text{O-H}$; $1\text{ phân tử CH}_4$ có $4$ liên kết $\text{C-H}$).
- **Dạng 3.2: Tính năng lượng một liên kết chưa biết (VD).**
  - *Dấu hiệu nhận biết.* Cho $\Delta_r H^\circ_{298}$ và tất cả $E_b$ trừ một liên kết (ví dụ tìm $E_b(\text{N}\equiv\text{N})$ hoặc $E_b(\text{C=C})$).
  - *Cốt lõi.* Thay vào công thức $\sum E_b(\text{cđ}) - \sum E_b(\text{sp}) = \Delta_r H^\circ_{298}$ và giải phương trình bậc nhất; có thể rút gọn trước các liên kết không bị phá vỡ và không đổi ở cả hai vế.

### Dạng 4: Bài toán nhiệt lượng thực tế, hiệu suất nhiệt và so sánh nhiên liệu

- **Dạng 4.1: Tính nhiệt lượng tỏa ra hoặc thu vào theo khối lượng / thể tích chất phản ứng (TH - VD).**
  - *Dấu hiệu nhận biết.* Cho khối lượng than, gas, xăng, đá vôi hoặc thể tích khí (đkc $24,79\text{ L/mol}$), yêu cầu tính nhiệt lượng $Q$ kèm phần trăm tinh khiết hoặc hiệu suất phản ứng.
  - *Cốt lõi.* Chia số mol thực tế cho hệ số cân bằng của chất đó trong phương trình nhiệt hóa học rồi nhân với $|\Delta_r H^\circ_{298}|$: $Q = \frac{n_{\text{chất}}}{\nu_{\text{chất}}} \cdot |\Delta_r H^\circ_{298}|$.
- **Dạng 4.2: Bài toán tích hợp Vật lý (đun sôi nước $Q = m \cdot c \cdot \Delta t$), hỗn hợp gas và phát thải $\text{CO}_2$ (VD - VDC).**
  - *Dấu hiệu nhận biết.* Bình gas 12 kg gồm propane và butane theo tỷ lệ phần trăm khối lượng (hoặc tỷ lệ mol), biết hiệu suất bếp gas $H\%$, tính số ngày dùng hoặc lượng gas cần để đun sôi $V$ lít nước từ $25^\circ\text{C}$ lên $100^\circ\text{C}$ ($c_{\text{H}_2\text{O}} = 4,18\text{ hoặc } 4,2\text{ J/(g}\cdot\text{K)}$).
  - *Cốt lõi.* Quy đổi đồng nhất đơn vị $\text{J}$ và $\text{kJ}$ ($1\text{ kJ} = 1000\text{ J}$), chú ý chiều nhân chia hiệu suất: $Q_{\text{có ích}} = Q_{\text{tỏa}} \times H\%$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu: Đốt cháy propane bằng hai phương pháp và bài toán bình gas thực tế

**Đề bài.** Xét phản ứng đốt cháy hoàn toàn khí propane:
$$\text{C}_3\text{H}_8(g) + 5\text{O}_2(g) \rightarrow 3\text{CO}_2(g) + 4\text{H}_2\text{O}(g)$$
Cho các dữ liệu chuẩn ở $25^\circ\text{C}, 1\text{ bar}$:
- Năng lượng liên kết ($E_b$, $\text{kJ/mol}$): $\text{C-C} = 347$; $\text{C-H} = 413$; $\text{O=O} = 498$; $\text{C=O (trong CO}_2\text{)} = 799$; $\text{O-H} = 467$.
- Enthalpy tạo thành chuẩn ($\Delta_f H^\circ_{298}$, $\text{kJ/mol}$): $\text{C}_3\text{H}_8(g) = -104,7$; $\text{CO}_2(g) = -393,5$; $\text{H}_2\text{O}(g) = -241,8$; $\text{H}_2\text{O}(l) = -285,8$.

1. Tính $\Delta_r H^\circ_{298}$ của phản ứng trên theo hai cách (dùng $E_b$ và dùng $\Delta_f H^\circ_{298}$) và giải thích vì sao hai kết quả hơi khác nhau.
2. Một bình gas dân dụng chứa $12\text{ kg}$ khí hóa lỏng gồm 40% propane ($\text{C}_3\text{H}_8$) và 60% butane ($\text{C}_4\text{H}_{10}$) về khối lượng. Biết khi đốt cháy hoàn toàn $1\text{ mol C}_4\text{H}_{10}(g)$ tạo $\text{CO}_2(g)$ và $\text{H}_2\text{O}(l)$ tỏa ra $2877\text{ kJ}$. Nếu hiệu suất sử dụng nhiệt của bếp gas là 60% và mỗi ngày gia đình cần $10\,000\text{ kJ}$ nhiệt để nấu ăn, bình gas dùng được khoảng bao nhiêu ngày (biết sản phẩm cháy ngưng tụ tạo $\text{H}_2\text{O}(l)$)?

#### Cách 1: Tính $\Delta_r H^\circ_{298}$ theo năng lượng liên kết $E_b$ (nhìn vào sự đứt và tạo liên kết)

- Triển khai khung liên kết của các chất (đều ở thể khí):
  - $\text{C}_3\text{H}_8$ ($\text{CH}_3\text{-CH}_2\text{-CH}_3$): gồm $2$ liên kết $\text{C-C}$ và $8$ liên kết $\text{C-H}$.
  - $5\text{O}_2$: gồm $5$ liên kết $\text{O=O}$.
  - $3\text{CO}_2$: gồm $3 \times 2 = 6$ liên kết $\text{C=O}$.
  - $4\text{H}_2\text{O}$: gồm $4 \times 2 = 8$ liên kết $\text{O-H}$.
- Áp dụng công thức $\Delta_r H^\circ_{298} = \sum E_b(\text{cđ}) - \sum E_b(\text{sp})$:
  $$\sum E_b(\text{cđ}) = 2(347) + 8(413) + 5(498) = 694 + 3304 + 2490 = 6488\text{ kJ}$$
  $$\sum E_b(\text{sp}) = 6(799) + 8(467) = 4794 + 3736 = 8530\text{ kJ}$$
  $$\Delta_r H^\circ_{298}(E_b) = 6488 - 8530 = -2042\text{ kJ}$$
- **Khi nào dùng.** Khi đề chỉ cho bảng năng lượng liên kết và mọi chất đều ở trạng thái khí (cộng hóa trị).
- **Ưu điểm.** Giúp học sinh hiểu sâu bản chất vi mô tại sao phản ứng lại tỏa nhiệt (liên kết $\text{C=O}$ và $\text{O-H}$ mới tạo thành bền hơn rất nhiều so với liên kết cũ bị bẻ gãy).
- **Giới hạn dễ sai.** Chỉ cho giá trị **gần đúng** vì $E_b(\text{C-H}), E_b(\text{C-C})$ là giá trị trung bình đo trên nhiều phân tử khác nhau; tuyệt đối không dùng công thức $E_b$ khi trong phản ứng có chất rắn, chất lỏng (như $\text{H}_2\text{O}(l)$) hoặc hợp chất ion!

#### Cách 2: Tính $\Delta_r H^\circ_{298}$ theo enthalpy tạo thành chuẩn $\Delta_f H^\circ_{298}$ (chính xác thực nghiệm)

- Với sản phẩm là $\text{H}_2\text{O}(g)$:
  $$\Delta_r H^\circ_{298} = [3(-393,5) + 4(-241,8)] - [(-104,7) + 5(0)] = -1180,5 - 967,2 + 104,7 = -2043,0\text{ kJ}$$
  (Kết quả lệch $1,0\text{ kJ}$ so với Cách 1 vì $\Delta_f H^\circ_{298}$ là dữ liệu nhiệt động chính xác riêng cho phân tử propane, còn $E_b$ là năng lượng liên kết trung bình).
- Với sản phẩm là $\text{H}_2\text{O}(l)$ (dùng cho ý 2):
  $$\Delta_r H^\circ_{298}(\text{C}_3\text{H}_8 \rightarrow \text{H}_2\text{O}(l)) = 3(-393,5) + 4(-285,8) - (-104,7) = -2219,0\text{ kJ/mol}$$
- Tính bài toán bình gas $12\text{ kg} = 12\,000\text{ g}$:
  - $m_{\text{C}_3\text{H}_8} = 12\,000 \times 40\% = 4800\text{ g} \Rightarrow n_{\text{C}_3\text{H}_8} = \frac{4800}{44} \approx 109,091\text{ mol}$.
  - $m_{\text{C}_4\text{H}_{10}} = 12\,000 \times 60\% = 7200\text{ g} \Rightarrow n_{\text{C}_4\text{H}_{10}} = \frac{7200}{58} \approx 124,138\text{ mol}$.
  - Tổng nhiệt lượng tỏa ra khi đốt hết bình gas:
    $$Q_{\text{tỏa}} = 109,091 \times 2219,0 + 124,138 \times 2877 \approx 242\,073 + 357\,145 = 599\,218\text{ kJ}$$
  - Nhiệt lượng thực tế có ích (hiệu suất 60%):
    $$Q_{\text{có ích}} = 599\,218 \times 60\% \approx 359\,531\text{ kJ}$$
  - Số ngày sử dụng: $\frac{359\,531}{10\,000} \approx 35,95\text{ ngày}$ (làm tròn đến hàng đơn vị là $36\text{ ngày}$; nếu đề hỏi "đủ dùng trọn vẹn tối đa bao nhiêu ngày" thì lấy phần nguyên là $35\text{ ngày}$).
- **Khi nào dùng.** Dùng cho mọi trạng thái vật lý (rắn, lỏng, khí, dung dịch) và mọi bài toán định lượng nhiệt thực tế đòi hỏi độ chính xác cao.
- **Ưu điểm.** Nhanh gọn, không cần vẽ công thức cấu tạo và không sợ đếm thiếu liên kết.
- **Giới hạn dễ sai.** Hai lỗi cực phổ biến: (1) Đảo ngược dấu thành "Chất đầu trừ Sản phẩm" (lẫn với công thức $E_b$); (2) Tra nhầm $\Delta_f H^\circ_{298}$ của $\text{H}_2\text{O}(g) = -241,8$ với $\text{H}_2\text{O}(l) = -285,8$ làm kết quả lệch ngay $4 \times 44 = 176\text{ kJ/mol}$!

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai 4 ý)

1. **Bẫy "Phản ứng tỏa nhiệt không cần đun nóng ban đầu".** Phát biểu bẫy: "Phản ứng đốt cháy methane cần mồi lửa ban đầu nên đây là phản ứng thu nhiệt". Kết luận: **Sai**. Mồi lửa chỉ cung cấp năng lượng hoạt hóa ban đầu; sau khi cháy, phản ứng tự duy trì và tỏa ra rất nhiều nhiệt ($\Delta_r H^\circ_{298} = -890\text{ kJ} < 0$).
2. **Bẫy "Đơn chất bất kỳ luôn có $\Delta_f H^\circ_{298} = 0$".** Phát biểu bẫy: "Ở điều kiện chuẩn, $\Delta_f H^\circ_{298}$ của $\text{O}_3(g)$, $\text{C}(\text{kim cương})$ và $\text{H}_2\text{O}(l)$ đều bằng 0". Kết luận: **Sai**. Chỉ dạng thù hình và trạng thái bền nhất của đơn chất mới bằng 0 ($\text{O}_2(g) = 0$ nhưng $\text{O}_3(g) = +142,7\text{ kJ/mol}$; $\text{C}(\text{graphite}) = 0$ nhưng $\text{C}(\text{kim cương}) = +1,9\text{ kJ/mol}$; $\text{Br}_2(l) = 0$ nhưng $\text{Br}_2(g) = +30,9\text{ kJ/mol}$).
3. **Bẫy hệ số phương trình khi đọc nhiệt tạo thành chuẩn.** Phát biểu bẫy: "Cho phương trình $\text{H}_2(g) + \text{Cl}_2(g) \rightarrow 2\text{HCl}(g)$ có $\Delta_r H^\circ_{298} = -184,6\text{ kJ}$, suy ra nhiệt tạo thành chuẩn của $\text{HCl}(g)$ là $-184,6\text{ kJ/mol}$". Kết luận: **Sai**. Enthalpy tạo thành chuẩn tính cho **1 mol** chất tạo thành từ các đơn chất bền, nên $\Delta_f H^\circ_{298}(\text{HCl}, g) = \frac{-184,6}{2} = -92,3\text{ kJ/mol}$.
4. **Bẫy đọc ngược chiều tỏa/thu nhiệt trên giản đồ năng lượng.** Nhìn thấy dấu $\Delta_r H < 0$ nhưng nhầm là "nhiệt độ môi trường giảm" thay vì "năng lượng của hệ hóa chất giảm, môi trường nóng lên".
5. **Bẫy công thức ngược dấu giữa $\Delta_f H$ và $E_b$.** Đề cố tình đặt sẵn đáp án nhiễu tính bằng $(\text{Cđ} - \text{Sp})$ cho $\Delta_f H$ hoặc $(\text{Sp} - \text{Cđ})$ cho $E_b$, làm đảo dấu âm thành dương.

### Bẫy Phần III (Trả lời ngắn)

1. **Quên dấu trừ `-` hoặc thừa dấu `-` trong bài hỏi "nhiệt lượng tỏa ra" so với "biến thiên enthalpy".**
   - Nếu đề hỏi: *"Biến thiên enthalpy chuẩn $\Delta_r H^\circ_{298}$ của phản ứng là bao nhiêu kJ?"* $\rightarrow$ Phải ghi kèm dấu âm (ví dụ `-890`).
   - Nếu đề hỏi: *"Nhiệt lượng tỏa ra khi đốt cháy $m$ gam nhiên liệu là bao nhiêu kJ?"* $\rightarrow$ Ghi giá trị dương (ví dụ `890`), vì từ "tỏa ra" đã mang nghĩa dấu âm.
2. **Đơn vị $\text{J}$ và $\text{kJ}$, $\text{g}$ và $\text{kg}$, độ C và Kelvin.** Trong bài tích hợp đun nước $Q = m \cdot c \cdot \Delta t$, $c = 4,18\text{ J/(g}\cdot\text{K)}$ cho kết quả theo $\text{J}$, phải chia $1000$ sang $\text{kJ}$ trước khi chia cho $|\Delta_r H|$ (đơn vị $\text{kJ/mol}$).
3. **Làm tròn số ngày dùng gas và quy tắc 4 ký tự.** Ví dụ ra $35,95$ ngày: phải đọc cực kỹ đề yêu cầu *"làm tròn đến hàng đơn vị"* (`36`) hay *"đủ dùng tối đa bao nhiêu ngày trọn vẹn"* (`35`). Với kết quả như `-1234` (5 ký tự gồm dấu trừ), phiếu tô THPT 2025 chỉ có 4 ô nên đề chuẩn sẽ yêu cầu tính theo $\text{MJ}$ hoặc hỏi trị tuyệt đối hoặc chọn số liệu 3 chữ số (`-890`).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này (Content Patterns)

1. **Cặp giản đồ năng lượng đặt cạnh nhau (Side-by-side Enthalpy Profiles).** Bên trái là phản ứng tỏa nhiệt (chất đầu cao $\rightarrow$ đỉnh hoạt hóa $\rightarrow$ sản phẩm thấp, mũi tên xanh hướng xuống ghi $\Delta_r H < 0$, nhiệt tỏa ra ngoài làm nhiệt kế tăng); bên phải là phản ứng thu nhiệt (chất đầu thấp $\rightarrow$ sản phẩm cao, mũi tên đỏ hướng lên ghi $\Delta_r H > 0$, nhiệt kế giảm).
2. **Mẹo nhớ 2 chiều trừ không bao giờ lộn (Memory Anchor).** Khung so sánh lớn:
   - Dùng **$\Delta_f H$ (Thành tạo)**: **Sau trừ Trước** ($\text{Sản phẩm} - \text{Chất đầu}$).
   - Dùng **$E_b$ (Bẻ gãy liên kết)**: **Bẻ trừ Tạo** ($\text{Chất đầu} - \text{Sản phẩm}$).
3. **Chuẩn hóa 3 bước tính theo $E_b$ kèm đếm liên kết trực quan.** Bước 1: Vẽ bung công thức cấu tạo từng chất và tô màu từng loại liên kết. Bước 2: Gạch bỏ các liên kết giống hệt nhau ở hai vế (nếu có, ví dụ phản ứng cộng $\text{H}_2$ vào alkene chỉ cần xét $\text{C=C} + \text{H-H} \rightarrow \text{C-C} + 2\text{C-H}$). Bước 3: Thay số vào công thức Bẻ trừ Tạo.
4. **Sơ đồ chuỗi tính toán bài toán thực tế nhiên liệu.** Vẽ luồng 4 hộp rõ đơn vị: `m nhiên liệu (g)` $\rightarrow$ `n nhiên liệu (mol)` $\rightarrow$ `Q tỏa (kJ)` $\xrightarrow{\times H\%}$ `Q có ích (kJ)` $\rightarrow$ `m nước / số ngày`.

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: Bảng GFM cho bảng tra cứu $\Delta_f H^\circ_{298}$ và $E_b$, callout `caution` phân biệt $\text{H}_2\text{O}(g)$ với $\text{H}_2\text{O}(l)$ và bẫy dấu âm/dương.
- `StemMarkdownRenderer.tsx`: Hỗ trợ `\Delta_r H^\circ_{298}`, `\Delta_f H^\circ_{298}`, `\sum`, `\frac`. Lưu ý cần kiểm tra việc hiển thị đồng thời cả chỉ số dưới và chỉ số trên (`H^\circ_{298}`) để ký hiệu $^\circ$ và $298$ căn thẳng hàng đẹp.
- `InteractiveLabBlock`: `ParameterSandboxManipulative` có thể mô phỏng mối quan hệ tuyến tính giữa số mol nhiên liệu và tổng nhiệt lượng tỏa ra $Q = k \cdot n$.

### Cần xây mới hoặc nâng cấp (so với baseline hiện tại)

| Ưu tiên | Khối / Năng lực thiếu | Hạn chế của baseline hiện tại | Đề xuất mở rộng cụ thể |
| --- | --- | --- | --- |
| **P0** | Khối giản đồ biến thiên enthalpy và năng lượng hoạt hóa (`chem-energy-profile`) | `math-2d` chỉ vẽ hàm giải tích $f(x)$, không thể vẽ đường cong tiến trình phản ứng chuẩn có hai mặt phẳng nằm ngang (Chất đầu / Sản phẩm), mũi tên dọc hai đầu đo $\Delta_r H$ và $E_a$, cùng nút bật/tắt đường có xúc tác (dùng chung cho Chương 6) | Tạo fence `chem-energy-profile` nhận nhãn chất đầu, sản phẩm, mức năng lượng tương đối, giá trị $\Delta_r H^\circ_{298}$, $E_a$ (và tùy chọn $E_{a,\text{cat}}$ khi có xúc tác) |
| **P0** | Phương trình nhiệt hóa học tích hợp thẻ $\Delta_r H^\circ_{298}$ bên phải (`chem-equation`) | Baseline hiện tại không hỗ trợ `\xrightarrow`, trạng thái pha `(g)/(l)/(s)` tự động đứng và căn lề phải giá trị $\Delta_r H^\circ_{298}$ với màu xanh/đỏ theo dấu tỏa/thu nhiệt | Bổ sung `chem-equation` hoặc nâng cấp parser hỗ trợ `\ce{C3H8(g) + 5O2(g) -> 3CO2(g) + 4H2O(g)}` kèm badge enthalpy |
| **P1** | Khối đếm liên kết trực quan từ phân tử (`chem-bond-counter` hoặc nâng cấp `chem-2d`) | `chem-2d` chỉ vẽ phân tử tĩnh từ SMILES mà không tô màu phân loại từng loại liên kết ($\text{C-H}$, $\text{C-C}$, $\text{C=O}$) và không hiển thị bảng đếm số liên kết để tính $E_b$ | Nâng cấp `chem-2d` thêm tùy chọn `highlightBonds` và hiển thị tường minh nguyên tử H (explicit hydrogens) vì SMILES mặc định ẩn H khiến học sinh không thấy liên kết $\text{C-H}$! |
| **P2** | Lab nhiệt lượng kế ảo (`CalorimetryLab`) | 4 lab hiện tại chưa mô phỏng trộn hóa chất vào cốc nhiệt lượng kế kèm đồ thị nhiệt độ theo thời gian và tính $\Delta_r H$ từ $\Delta T$ | Thiết kế lab tương tác đo nhiệt độ phản ứng trung hòa $\text{HCl} + \text{NaOH}$ hoặc hòa tan $\text{NH}_4\text{NO}_3$ |

**Ví dụ cú pháp đề xuất cho `chem-energy-profile`:**

````markdown
```chem-energy-profile
{
  "title": "Giản đồ biến thiên enthalpy phản ứng đốt cháy methane",
  "reactionType": "exothermic",
  "reactantsLabel": "CH4(g) + 2O2(g)",
  "productsLabel": "CO2(g) + 2H2O(l)",
  "reactantsLevel": 100,
  "peakLevel": 165,
  "productsLevel": 25,
  "deltaHLabel": "ΔrH°298 = -890,3 kJ (Tỏa nhiệt)",
  "eaLabel": "Năng lượng hoạt hóa Ea"
}
```
````

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT / Đại học / ĐGNL

### Liên kết các kỳ thi chuẩn hóa

| Kỳ thi | Tỷ trọng dự kiến | Dạng câu hỏi đặc trưng |
| --- | --- | --- |
| **THPT Quốc gia (từ 2025)** | 1 câu Phần I + 1 câu Phần III (tính $\Delta_r H^\circ_{298}$ hoặc bài toán bình gas, xăng sinh học E5, đốt than đá) | Rất chuộng bài toán thực tế tính lượng nhiên liệu tiêu thụ, so sánh xăng E5 với xăng thường, tính nhiệt phân đá vôi trong lò nung vôi kèm hiệu suất nhiệt |
| **ĐGNL ĐHQG Hà Nội (HSA)** | 1 đến 2 câu | Đọc giản đồ năng lượng (có hoặc không có xúc tác), tính $\Delta_r H^\circ_{298}$ theo $E_b$ của phản ứng cộng hoặc thế hữu cơ |
| **ĐGNL ĐHQG TP.HCM (V-ACT)** | 1 đến 2 câu | Bài đọc hiểu liên môn về năng lượng sạch (hydrogen, biogas, methanol) yêu cầu tính năng suất tỏa nhiệt ($\text{kJ/g}$) và tỷ lệ phát thải $\text{CO}_2$ trên $1000\text{ kJ}$ |
| **ĐGTD ĐH Bách Khoa HN (TSA)** | 1 đến 2 câu | Chu trình Hess nhiều bước (tổ hợp 2 đến 3 phương trình nhiệt hóa học) và phân tích dữ liệu nhiệt lượng kế đo $\Delta T$ của phản ứng trung hòa |

### Khung sinh bài tập tương tự cho ngân hàng câu hỏi Ahademy

1. **Template bình gas / nhiên liệu hỗn hợp:** Tham số hóa thành phần hỗn hợp ($\text{C}_3\text{H}_8 / \text{C}_4\text{H}_{10}$, hoặc xăng sinh học E5 gồm 5% ethanol + 95% octane về thể tích kèm khối lượng riêng $D$), khối lượng bình, hiệu suất bếp $H\%$, và mục tiêu (số ngày đun nấu hoặc số lít nước đun sôi từ $t_1$ lên $t_2$).
2. **Template tính $\Delta_r H^\circ_{298}$ kép (so sánh $\Delta_f H$ và $E_b$):** Chọn phản ứng khí đơn giản ($\text{H}_2 + \text{Cl}_2$, $\text{N}_2 + 3\text{H}_2$, $\text{C}_2\text{H}_4 + \text{H}_2$, $\text{CH}_4 + \text{Cl}_2$), cho bảng dữ kiện và sinh sẵn 4 phát biểu Phần II kiểm tra dấu tỏa/thu nhiệt, chiều thuận lợi năng lượng và sai khác trạng thái pha.
3. **Template chu trình Hess 2 bước:** Ví dụ tính nhiệt đốt cháy $\text{C}(s) \rightarrow \text{CO}(g)$ từ 2 phương trình đốt cháy $\text{C}(s) \rightarrow \text{CO}_2(g)$ và $\text{CO}(g) \rightarrow \text{CO}_2(g)$.

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Lỗi ẩn nguyên tử Hydrogen trong renderer `chem-2d` (SMILES).** Khi vẽ công thức để học sinh đếm liên kết tính $E_b$, công thức khung xương (skeletal formula) của `chem-2d` ẩn toàn bộ liên kết $\text{C-H}$ khiến học sinh rất dễ đếm sót liên kết $\text{C-H}$! Bắt buộc phải có chế độ hiển thị đầy đủ nguyên tử H (`showExplicitHydrogens: true`) khi dùng `chem-2d` trong Chương 5.
2. **Độ lệch dấu và ý nghĩa khi nhiệt phân hay phản ứng tỏa nhiệt có liên hệ đến tự diễn biến.** Nhiều học sinh ngộ nhận "cứ $\Delta_r H < 0$ là phản ứng tự xảy ra ngay ở nhiệt độ thường, còn $\Delta_r H > 0$ thì không bao giờ xảy ra". Cần làm rõ: $\Delta_r H < 0$ chỉ là yếu tố *thuận lợi về mặt năng lượng*, không phải điều kiện đủ (ví dụ đốt giấy hay tổng hợp $\text{H}_2\text{O}$ từ $\text{H}_2 + \text{O}_2$ tỏa nhiệt rất mạnh nhưng hỗn hợp khí $\text{H}_2 + \text{O}_2$ ở $25^\circ\text{C}$ không tự nổ nếu không có tia lửa điện vì rào cản năng lượng hoạt hóa $E_a$ lớn; ngược lại hòa tan $\text{NH}_4\text{NO}_3$ thu nhiệt vẫn tự xảy ra do tăng độ hỗn loạn entropy).
3. **Liên môn Vật lý 12 (Nhiệt học) và Địa lý / Môi trường.** Bài toán đun nước bằng bếp gas dùng trực tiếp công thức $Q = m \cdot c \cdot \Delta t$ và nhiệt hóa hơi riêng ở Vật lý 12. Ngoài ra, câu hỏi "Cùng thu được $1000\text{ kJ}$ nhiệt thì đốt $\text{CH}_4$ hay đốt than (C) phát thải ít khí nhà kính $\text{CO}_2$ hơn?" là dạng câu hỏi tích hợp môi trường đang lên ngôi trong đề THPT 2025+.
4. **Nhiệt lượng kế đo trực tiếp trong phòng thí nghiệm (An toàn và kỹ thuật).** Khi dạy thí nghiệm đo nhiệt phản ứng trung hòa $\text{HCl} + \text{NaOH}$ trong cốc xốp (coffee-cup calorimeter), cần nhắc giả định gần đúng: khối lượng riêng dung dịch loãng lấy bằng $1\text{ g/mL}$, nhiệt dung riêng lấy bằng nước $4,18\text{ J/(g}\cdot\text{K)}$, và mất mát nhiệt ra môi trường khiến $|\Delta_r H_{\text{thực nghiệm}}|$ luôn nhỏ hơn giá trị lý thuyết một chút.
5. **Chính xác trạng thái khí của $\text{C}_6\text{H}_6$, $\text{C}_2\text{H}_5\text{OH}$, $\text{H}_2\text{O}$.** Ở điều kiện chuẩn $25^\circ\text{C}$, ethanol, octane, benzene và nước đều ở **thể lỏng $(l)$**, không phải thể khí $(g)$. Nếu đề dùng $E_b$ cho ethanol hoặc nước thì đề phải ghi rõ phương trình ở thể khí $(g)$, hoặc cung cấp thêm nhiệt hóa hơi ($\Delta_{\text{vap}} H$) để chuyển đổi.
