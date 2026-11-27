---
topicId: "chem-11-01-can-bang-hoa-hoc"
subject: "chemistry"
grade: 11
chapterNumber: 1
title: "Cân bằng hóa học"
gdpt2018Textbooks:
  kntt: "Chương 1: Cân bằng hóa học (Bài 1 đến Bài 3)"
  ctst: "Chương 1: Cân bằng hóa học (Bài 1 đến Bài 3)"
  cd: "Chủ đề 1: Cân bằng hóa học (Bài 1 đến Bài 3)"
examWeight: "Rất cao (chiếm khoảng 8% đến 12% đề THPT, là trọng tâm của câu hỏi chuẩn độ acid-base, pH đất/nước, thủy phân muối và nguyên lý Le Chatelier trong sản xuất công nghiệp)"
estimatedStudyHours: 12
prerequisites:
  - "chem-10-05-nang-luong-hoa-hoc-enthalpy"
  - "chem-10-06-toc-do-phan-ung-hoa-hoc"
  - "Toán 11: Hàm số logarit thập phân (log)"
unlocks:
  - "chem-11-02-nitrogen-va-sulfur"
  - "chem-11-06-hop-chat-carbonyl-va-carboxylic-acid"
  - "chem-12-ester-lipid"
  - "chem-12-amine-amino-acid-protein"
---

# Chương 1 (Hóa học 11): Cân bằng hóa học

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và giải thích đơn giản (ELI5)

Hầu hết học sinh cấp 2 nghĩ phản ứng hóa học đi theo đường một chiều cho đến khi chất phản ứng cạn sạch. Trên thực tế, rất nhiều phản ứng là **phản ứng thuận nghịch**: sản phẩm vừa sinh ra lại tự phản ứng ngược trở về chất ban đầu.

Hãy tưởng tượng một cửa hàng có khách đi vào (tốc độ phản ứng thuận $v_t$) và khách đi ra (tốc độ phản ứng nghịch $v_n$). Khi số khách bước vào mỗi phút bằng đúng số khách bước ra mỗi phút ($v_t = v_n > 0$), tổng số người bên trong cửa hàng giữ nguyên không đổi dù dòng người vẫn liên tục ra vào. Đó chính là bản chất của **cân bằng động (dynamic equilibrium)**: phản ứng không dừng lại, nhưng nồng độ mọi chất trở nên không đổi.

Khi ta tác động từ bên ngoài làm xáo trộn hệ cân bằng (thêm bớt nồng độ, thay đổi nhiệt độ, ép áp suất), hệ sẽ phản ứng giống như một chiếc lò xo theo **nguyên lý Le Chatelier**: luôn tự dịch chuyển theo chiều **chống lại** sự thay đổi mà ta vừa gây ra để thiết lập trạng thái cân bằng mới.

Ở nửa sau chương, chương trình GDPT 2018 nâng cấp toàn diện tư duy về acid và base từ định nghĩa hẹp Arrhenius sang **thuyết Brønsted-Lowry**: acid là chất **cho proton ($\text{H}^+$)**, base là chất **nhận proton ($\text{H}^+$)**. Nhờ định nghĩa này, học sinh hiểu ngay vì sao $\text{NH}_3$ và ion $\text{CO}_3^{2-}$ không hề có nhóm $\text{OH}^-$ trong công thức nhưng vẫn làm quỳ tím hóa xanh (chúng giật $\text{H}^+$ từ $\text{H}_2\text{O}$ để giải phóng $\text{OH}^-$), và vì sao ion $\text{Al}^{3+}, \text{Fe}^{3+}$ trong phèn chua tạo môi trường acid (tạo phức aqua nhường $\text{H}^+$).

### Móc nối thực tế (Real-world hook)

- **Thích nghi độ cao và hemoglobin trong máu.** Sự gắn kết oxygen với hemoglobin là một cân bằng thuận nghịch: $\text{Hb} + \text{O}_2 \rightleftharpoons \text{HbO}_2$. Khi leo núi cao, áp suất riêng phần $\text{O}_2$ giảm làm cân bằng dịch sang trái gây thiếu oxy; cơ thể phản ứng theo Le Chatelier bằng cách tăng sinh hồng cầu (tăng nồng độ $\text{Hb}$) để kéo cân bằng trở lại chiều thuận.
- **Bón vôi sống/vôi tôi khử chua đất phèn và kiểm soát pH ao nuôi tôm.** Đất phèn chứa nhiều muối $\text{Al}^{3+}, \text{Fe}^{3+}$ bị thủy phân tạo $\text{H}^+$ làm $\text{pH}$ tụt xuống dưới $4,5$. Nông dân đo $\text{pH}$ đất và bón $\text{CaO}, \text{Ca(OH)}_2$ hoặc $\text{CaCO}_3$ để trung hòa $\text{H}^+$ và kết tủa bớt ion nhôm độc hại.
- **Thuốc kháng acid dạ dày (Antacid) và chuẩn độ acid-base.** Dịch vị dạ dày có $\text{pH} \approx 1,5$ đến $2,5$ (chứa $\text{HCl}$). Thuốc chữa đau dạ dày chứa $\text{NaHCO}_3$, $\text{Mg(OH)}_2$ hoặc $\text{Al(OH)}_3$ trung hòa bớt $\text{H}^+$ dư mà không đẩy $\text{pH}$ lên kiềm quá mức. Trong phòng kiểm nghiệm, phương pháp chuẩn độ dung dịch $\text{NaOH}$ bằng $\text{HCl}$ chuẩn (hoặc chuẩn độ giấm ăn) là thao tác định lượng nền tảng của hóa phân tích.

### Đối chiếu danh pháp GDPT 2018 (IUPAC) và chương trình cũ (2006)

| Khái niệm | Danh pháp GDPT 2018 (chuẩn IUPAC) | Tên cũ (CT 2006) | Lưu ý sử dụng |
| --- | --- | --- | --- |
| Hằng số cân bằng | equilibrium constant ($K_C$) | $K_C$ (trước chỉ học ở Ban Nâng cao) | Chỉ phụ thuộc vào bản chất phản ứng và **nhiệt độ**; không đưa chất rắn $(s)$ vào biểu thức |
| Thuyết acid - base | Brønsted - Lowry (cho và nhận $\text{H}^+$) | Arrhenius (phân li $\text{H}^+ / \text{OH}^-$) | Giải thích được ngay tính acid/base của phân tử không chứa OH ($\text{NH}_3$) và các ion muối ($\text{CO}_3^{2-}, \text{NH}_4^+, \text{Al}^{3+}, \text{Fe}^{3+}$) |
| Chuẩn độ | acid - base titration | chuẩn độ axit - bazơ (chỉ ở lớp 11 Nâng cao cũ) | Đưa vào bắt buộc cho mọi học sinh với kỹ thuật dùng burette, pipette, bình tam giác và chất chỉ thị phenolphthalein |
| Thang đo pH | $\text{pH} = -\lg[\text{H}^+]$ | $\text{pH} = -\lg[\text{H}^+]$ | Chú ý ký hiệu logarit thập phân trong sách Toán VN có thể là $\log$ hoặc $\lg$ |
| Sự thủy phân ion | hydrolysis of $\text{Al}^{3+}, \text{Fe}^{3+}, \text{CO}_3^{2-}$ | sự thủy phân của muối | Trình bày theo cơ chế phức aqua $[\text{Al(H}_2\text{O)}_6]^{3+}$ (hoặc viết gọn $\text{Al}^{3+} + \text{H}_2\text{O} \rightleftharpoons \text{Al(OH)}^{2+} + \text{H}^+$) |

### Khác biệt giữa 3 bộ sách giáo khoa (KNTT, CTST, CD)

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Số lượng bài và cấu trúc | 3 bài lớn: Khái niệm cân bằng hóa học (Bài 1), Cân bằng trong dung dịch nước (Bài 2), Ôn tập chương 1 (Bài 3) | 3 bài: Khái niệm cân bằng (Bài 1), Cân bằng trong dung dịch nước (Bài 2), Luyện tập | Tách gọn Khái niệm cân bằng (Bài 1), Sự điện li và thuyết Brønsted-Lowry (Bài 2), pH và chuẩn độ acid-base (Bài 3) |
| Cách viết thủy phân $\text{Al}^{3+}, \text{Fe}^{3+}$ | Viết dạng đơn giản $\text{M}^{3+} + \text{H}_2\text{O} \rightleftharpoons \text{M(OH)}^{2+} + \text{H}^+$ kèm giải thích ứng dụng phèn chua làm trong nước | Giới thiệu cấu trúc hydrate $[\text{Al(H}_2\text{O)}_6]^{3+}$ nhường proton cho $\text{H}_2\text{O}$ | Nhấn mạnh ứng dụng thực tiễn của $\text{Na}_2\text{CO}_3$ (soda giặt tẩy), $\text{Al}_2(\text{SO}_4)_3$ (phèn nhôm) và kiểm soát pH |
| Thí nghiệm chuẩn độ | Thực hành chuẩn độ dung dịch $\text{NaOH}$ chưa biết nồng độ bằng dung dịch chuẩn $\text{HCl } 0,1\text{ M}$ với chỉ thị phenolphthalein (chuyển từ không màu sang hồng nhạt bền hoặc ngược lại) | Mô tả kỹ thao tác tráng burette, đọc vạch chia mắt ngang đáy mặt cong (meniscus) và lặp lại 3 lần lấy trung bình | Bổ sung phân tích đường cong chuẩn độ pH theo thể tích dung dịch chuẩn thêm vào ở phần mở rộng |

### Mục tiêu đầu ra cần đạt

1. Thiết lập biểu thức hằng số cân bằng $K_C$ đúng quy tắc (loại bỏ chất rắn), tính được $K_C$, nồng độ cân bằng và hiệu suất phản ứng qua bảng 3 dòng (ICE).
2. Vận dụng nguyên lý Le Chatelier dự đoán chính xác chiều chuyển dịch cân bằng khi thay đổi nhiệt độ (cần nhìn dấu $\Delta_r H$), áp suất/thể tích (cần đếm tổng hệ số chất khí hai vế), nồng độ, và hiểu rõ vai trò không làm chuyển dịch cân bằng của chất xúc tác.
3. Phân loại chất điện li mạnh, yếu, không điện li; xác định đúng acid, base và chất lưỡng tính ($\text{HCO}_3^-, \text{HS}^-, \text{H}_2\text{O}, \text{Al(OH)}_3$) theo thuyết Brønsted-Lowry.
4. Tính thành thạo $\text{pH}$ của dung dịch acid mạnh, base mạnh, pha loãng dung dịch và trộn dung dịch acid với base.
5. Giải thích quy trình thực hành chuẩn độ acid-base và tính chính xác nồng độ mẫu từ bảng số liệu 3 lần chuẩn độ.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Hằng số cân bằng $K_C$ và tính toán bảng 3 dòng (ICE)

- **Dạng 1.1: Viết biểu thức $K_C$ và nhận xét ý nghĩa độ lớn $K_C$ (NB).**
  - *Dấu hiệu nhận biết.* Cho phương trình dị thể có chứa chất rắn $(s)$ như $\text{CaCO}_3(s) \rightleftharpoons \text{CaO}(s) + \text{CO}_2(g)$ hoặc $\text{C}(s) + \text{H}_2\text{O}(g) \rightleftharpoons \text{CO}(g) + \text{H}_2(g)$.
  - *Cốt lõi.* Chỉ ghi chất khí $(g)$ và chất tan $(aq)$ vào $K_C$. $K_C$ càng lớn thì phản ứng thuận diễn ra càng hoàn toàn (nồng độ sản phẩm lớn hơn nhiều chất đầu). Nếu nhân đôi phương trình thì $K_C' = K_C^2$; nếu đảo ngược phương trình thì $K_C' = 1 / K_C$.
- **Dạng 1.2: Tính $K_C$ từ nồng độ ban đầu và hiệu suất/nồng độ cân bằng (TH - VD).**
  - *Dấu hiệu nhận biết.* Cho số mol nạp vào bình có dung tích $V$ lít (chú ý $V \neq 1\text{ L}$!) và nồng độ hoặc số mol một chất lúc cân bằng.
  - *Cốt lõi.* **Bước 0 bắt buộc:** Đổi tất cả số mol sang nồng độ mol/L ($C = n / V$) trước khi điền vào bảng 3 dòng (Ban đầu - Phản ứng - Cân bằng) và thay vào $K_C$.
- **Dạng 1.3: Cho $K_C$, tính nồng độ cân bằng, hiệu suất hoặc lượng chất cần thêm để nâng hiệu suất (VD - VDC).**
  - *Dấu hiệu nhận biết.* Đề cho sẵn $K_C$ ở nhiệt độ $T$, yêu cầu tìm $H\%$ hoặc tìm số mol chất phản ứng cần nạp thêm để hiệu suất đạt $85\%, 90\%$.
  - *Cốt lõi.* Giữ nguyên $K_C$ (do $T$ không đổi), thiết lập phương trình bậc nhất hoặc bậc hai theo lượng biến thiên $x$ (loại nghiệm $x$ vượt quá nồng độ ban đầu hoặc âm).

### Dạng 2: Nguyên lý chuyển dịch cân bằng Le Chatelier và tối ưu sản xuất công nghiệp

- **Dạng 2.1: Xác định chiều chuyển dịch cân bằng khi thay đổi $T, P, C$ và xúc tác (NB - TH).**
  - *Dấu hiệu nhận biết.* Cho cân bằng kèm $\Delta_r H$ (ví dụ $\text{N}_2 + 3\text{H}_2 \rightleftharpoons 2\text{NH}_3, \Delta_r H = -92\text{ kJ}$; $2\text{NO}_2 \text{ (nâu đỏ)} \rightleftharpoons \text{N}_2\text{O}_4 \text{ (không màu)}, \Delta_r H = -58\text{ kJ}$), hỏi màu sắc bình khí thay đổi thế nào khi ngâm vào nước đá hoặc nước nóng, hoặc khi nén pit-tông.
  - *Cốt lõi.* Tăng $T \rightarrow$ chiều thu nhiệt ($\Delta H > 0$); giảm $T \rightarrow$ chiều tỏa nhiệt ($\Delta H < 0$). Tăng $P$ (giảm $V$) $\rightarrow$ chiều giảm tổng số mol khí. Nếu tổng số mol khí hai vế bằng nhau ($\text{H}_2 + \text{I}_2 \rightleftharpoons 2\text{HI}$), áp suất không làm chuyển dịch cân bằng. Xúc tác làm tăng cả $v_t$ và $v_n$ như nhau nên **không làm chuyển dịch cân bằng** và không đổi $K_C$.
- **Dạng 2.2: Lý giải điều kiện dung hòa trong công nghiệp (VD).**
  - *Dấu hiệu nhận biết.* Tại sao tổng hợp $\text{NH}_3$ (Haber-Bosch) hay oxi hóa $\text{SO}_2 \rightarrow \text{SO}_3$ đều tỏa nhiệt (nhiệt độ thấp mới lợi cân bằng) nhưng thực tế nhà máy vẫn phải chạy ở $400^\circ\text{C}$ đến $450^\circ\text{C}$ kèm xúc tác?
  - *Cốt lõi.* Đánh đổi giữa **nhiệt động (cân bằng)** và **động học (tốc độ)**: nếu hạ nhiệt độ quá thấp, phản ứng đạt cân bằng mất hàng ngày nên năng suất kinh tế bằng 0; tăng lên $450^\circ\text{C}$ cùng xúc tác giúp phản ứng đạt cân bằng nhanh, còn áp suất chọn $200\text{ bar}$ thay vì $1000\text{ bar}$ để tiết kiệm chi phí thiết bị chịu lực.

### Dạng 3: Sự điện li, thuyết Brønsted-Lowry, thủy phân muối và bảo toàn điện tích

- **Dạng 3.1: Phân loại chất điện li mạnh, yếu, không điện li và viết phương trình điện li (NB - TH).**
  - *Dấu hiệu nhận biết.* Phân biệt mũi tên $\rightarrow$ (điện li mạnh: acid mạnh, base mạnh, hầu hết muối tan) và $\rightleftharpoons$ (điện li yếu: $\text{CH}_3\text{COOH}, \text{HF}, \text{H}_2\text{CO}_3, \text{NH}_3$).
  - *Cốt lõi.* Tính nồng độ ion trong dung dịch chất điện li mạnh; dùng định luật bảo toàn điện tích ($\sum n_{\text{cation}} \cdot z_+ = \sum n_{\text{anion}} \cdot z_-$) để tìm nồng độ ion ẩn hoặc khối lượng muối khan khi cô cạn dung dịch.
- **Dạng 3.2: Xác định acid, base, lưỡng tính theo Brønsted-Lowry và môi trường dung dịch muối (TH - VD).**
  - *Dấu hiệu nhận biết.* Cho cân bằng cho-nhận $\text{H}^+$ (ví dụ $\text{HCO}_3^- + \text{H}_2\text{O} \rightleftharpoons \text{CO}_3^{2-} + \text{H}_3\text{O}^+$) hoặc cho dãy muối $\text{Na}_2\text{CO}_3, \text{NH}_4\text{Cl}, \text{AlCl}_3, \text{Fe}_2(\text{SO}_4)_3, \text{KNO}_3, \text{CH}_3\text{COONa}$, yêu cầu dự đoán màu quỳ tím / khoảng pH.
  - *Cốt lõi.* Ion gốc acid yếu ($\text{CO}_3^{2-}, \text{S}^{2-}, \text{CH}_3\text{COO}^-$) nhận $\text{H}^+$ từ nước $\Rightarrow$ môi trường base ($\text{pH} > 7$). Cation từ base yếu ($\text{NH}_4^+, \text{Al}^{3+}, \text{Fe}^{3+}, \text{Cu}^{2+}$) nhường $\text{H}^+$ $\Rightarrow$ môi trường acid ($\text{pH} < 7$).

### Dạng 4: Tính pH dung dịch và bài toán chuẩn độ acid-base

- **Dạng 4.1: Tính pH của acid mạnh, base mạnh và bài toán pha loãng (NB - TH).**
  - *Dấu hiệu nhận biết.* Cho nồng độ $\text{HCl}, \text{H}_2\text{SO}_4, \text{NaOH}, \text{Ba(OH)}_2$ (chú ý nhân hệ số $2$ với $\text{H}_2\text{SO}_4$ và $\text{Ba(OH)}_2$!), hoặc hỏi cần thêm bao nhiêu mL nước vào dung dịch acid có $\text{pH} = 2$ để thu được dung dịch có $\text{pH} = 3$.
  - *Cốt lõi.* $\text{pH} = -\lg[\text{H}^+]$, $\text{pOH} = -\lg[\text{OH}^-]$, $\text{pH} + \text{pOH} = 14$ (ở $25^\circ\text{C}$). Muốn tăng pH của acid mạnh lên $k$ đơn vị (hoặc giảm pH của base mạnh đi $k$ đơn vị), phải pha loãng thể tích gấp $10^k$ lần (tức thêm lượng nước bằng $(10^k - 1)V_0$).
- **Dạng 4.2: Trộn dung dịch acid mạnh với base mạnh và phản ứng ion rút gọn (TH - VD).**
  - *Dấu hiệu nhận biết.* Trộn $V_1$ lít hỗn hợp acid mạnh với $V_2$ lít hỗn hợp base mạnh, tính pH dung dịch sau trộn hoặc tính tỷ lệ thể tích $V_1 / V_2$ để dung dịch sau phản ứng có $\text{pH} = a$.
  - *Cốt lõi.* Quy toàn bộ bài toán về một phương trình ion duy nhất: $\text{H}^+ + \text{OH}^- \rightarrow \text{H}_2\text{O}$. So sánh tổng $n_{\text{H}^+}$ và tổng $n_{\text{OH}^-}$, tính nồng độ ion dư trên **tổng thể tích $(V_1 + V_2)$**.
- **Dạng 4.3: Bài toán chuẩn độ acid-base từ số liệu thí nghiệm lặp lại 3 lần (TH - VD).**
  - *Dấu hiệu nhận biết.* Cho bảng thể tích burette của 3 lần chuẩn độ (lưu ý có khi 1 lần sai số quá lớn bị loại bỏ hoặc lấy trung bình cả 3 lần), yêu cầu tính $C_M$ của dung dịch mẫu $\text{NaOH}$, nồng độ $\text{CH}_3\text{COOH}$ trong giấm ăn, hoặc độ tinh khiết viên thuốc kháng acid.
  - *Cốt lõi.* Tính thể tích trung bình $\overline{V} = \frac{V_1 + V_2 + V_3}{3}$, sau đó áp dụng bảo toàn mol tại điểm tương đương ($n_{\text{H}^+} = n_{\text{OH}^-}$) và lưu ý hệ số pha loãng nếu mẫu ban đầu bị pha loãng trong bình định mức $100\text{ mL}$ rồi mới hút $10\text{ mL}$ đi chuẩn độ!

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu 1: Cân bằng hóa học $K_C$ kết hợp bài toán thêm chất nâng hiệu suất

**Đề bài.** Trong một bình kín dung tích $2\text{ L}$ ở nhiệt độ không đổi, nạp $0,8\text{ mol}$ khí $\text{SO}_2$ và $0,6\text{ mol}$ khí $\text{O}_2$ (có xúc tác $\text{V}_2\text{O}_5$) thực hiện phản ứng thuận nghịch:
$$2\text{SO}_2(g) + \text{O}_2(g) \rightleftharpoons 2\text{SO}_3(g) \quad (\Delta_r H^\circ_{298} = -198\text{ kJ})$$
Khi hệ đạt trạng thái cân bằng, hiệu suất phản ứng tính theo $\text{SO}_2$ đạt $75\%$.
1. Tính hằng số cân bằng $K_C$ của phản ứng ở nhiệt độ trên.
2. Ở cùng nhiệt độ đó, cần nạp thêm vào bình bao nhiêu mol khí $\text{O}_2$ để hiệu suất chuyển hóa của $\text{SO}_2$ tăng lên đến $90\%$?

#### Cách 1: Lập bảng 3 dòng nồng độ (ICE) cho hai trạng thái cân bằng nối tiếp (chuẩn tự luận)

- **Ý 1 (Trạng thái cân bằng 1):**
  - Chuyển số mol sang nồng độ mol/L ($V = 2\text{ L}$): $[\text{SO}_2]_0 = \frac{0,8}{2} = 0,4\text{ M}$; $[\text{O}_2]_0 = \frac{0,6}{2} = 0,3\text{ M}$.
  - Lượng $\text{SO}_2$ phản ứng: $\Delta[\text{SO}_2] = 0,4 \times 75\% = 0,3\text{ M}$.
  - Bảng ICE trạng thái 1 (đơn vị M):
    - $[\text{SO}_2]_{\text{cb1}} = 0,4 - 0,3 = 0,1\text{ M}$.
    - $[\text{O}_2]_{\text{cb1}} = 0,3 - \frac{0,3}{2} = 0,15\text{ M}$.
    - $[\text{SO}_3]_{\text{cb1}} = 0,3\text{ M}$.
  - Hằng số cân bằng:
    $$K_C = \frac{[\text{SO}_3]^2}{[\text{SO}_2]^2 \cdot [\text{O}_2]} = \frac{0,3^2}{0,1^2 \times 0,15} = \frac{0,09}{0,0015} = 60$$
- **Ý 2 (Trạng thái cân bằng 2):**
  - Gọi số mol $\text{O}_2$ cần nạp thêm là $a\text{ mol}$ (tức nồng độ ban đầu tổng của $\text{O}_2$ là $0,3 + \frac{a}{2}$).
  - Do $T$ không đổi nên $K_C = 60$ giữ nguyên. Để $H(\text{SO}_2) = 90\%$:
    - $\Delta[\text{SO}_2]_2 = 0,4 \times 90\% = 0,36\text{ M}$.
    - $[\text{SO}_2]_{\text{cb2}} = 0,4 - 0,36 = 0,04\text{ M}$; $[\text{SO}_3]_{\text{cb2}} = 0,36\text{ M}$; $[\text{O}_2]_{\text{cb2}} = 0,3 + \frac{a}{2} - 0,18 = 0,12 + \frac{a}{2}$.
  - Thế vào $K_C = 60$:
    $$\frac{0,36^2}{0,04^2 \cdot \left(0,12 + \frac{a}{2}\right)} = 60 \Rightarrow 0,12 + \frac{a}{2} = \frac{81}{60} = 1,35 \Rightarrow \frac{a}{2} = 1,23 \Rightarrow a = 2,46\text{ mol}$$

#### Cách 2: Biến đổi nhanh tỷ số hiệu suất $\frac{H}{1 - H}$ (tối ưu trắc nghiệm)

- Nhận xét cấu trúc $K_C$: Vì hệ số của $\text{SO}_3$ và $\text{SO}_2$ bằng nhau (cùng bằng 2), nên:
  $$\frac{[\text{SO}_3]}{[\text{SO}_2]} = \frac{H}{1 - H} \Rightarrow K_C = \left(\frac{H}{1 - H}\right)^2 \cdot \frac{1}{[\text{O}_2]_{\text{cb}}}$$
- Áp dụng trực tiếp cho hai trạng thái:
  - Trạng thái 1 ($H_1 = 0,75 \Rightarrow \frac{H_1}{1-H_1} = 3$): $K_C = \frac{3^2}{0,15} = 60$.
  - Trạng thái 2 ($H_2 = 0,90 \Rightarrow \frac{H_2}{1-H_2} = 9$): $[\text{O}_2]_{\text{cb2}} = \frac{9^2}{60} = 1,35\text{ M}$.
  - Nồng độ $\text{O}_2$ cần nạp thêm: $\Delta C_{\text{thêm}} = [\text{O}_2]_{\text{cb2}} + [\text{O}_2]_{\text{pư2}} - [\text{O}_2]_0 = 1,35 + 0,18 - 0,3 = 1,23\text{ M} \Rightarrow a = 1,23 \times 2 = 2,46\text{ mol}$.
- **Khi nào dùng.** Cách 1 chuẩn để tránh sót bước khi viết tự luận; Cách 2 cực gọn cho mọi cân bằng kiểu $2\text{SO}_2 + \text{O}_2 \rightleftharpoons 2\text{SO}_3$ hoặc $\text{CO} + \text{H}_2\text{O} \rightleftharpoons \text{CO}_2 + \text{H}_2$.
- **Ưu điểm của Cách 2.** Không cần bấm bình phương số thập phân nhỏ $0,36^2$ hay $0,04^2$, tính nhẩm ra ngay con số nguyên $3^2 = 9$ và $9^2 = 81$.
- **Giới hạn dễ sai.** Quên nhân lại với thể tích bình $V = 2\text{ L}$ ở bước cuối (rất nhiều học sinh ra $1,23$ rồi dừng lại điền `1,23` thay vì `2,46`), hoặc quên quy đổi số mol sang nồng độ ngay từ đầu khi tính $K_C$ (nếu thay thẳng số mol vào $K_C$ khi $V = 2\text{ L}$, giá trị $K_C$ sẽ bị sai đi $2$ lần vì $\Delta n_{\text{khí}} = 2 - 3 = -1 \neq 0$!).

### Bài toán mẫu 2: Trộn hỗn hợp nhiều acid mạnh và nhiều base mạnh tính pH

**Đề bài.** Trộn $200\text{ mL}$ dung dịch X chứa $\text{HCl } 0,1\text{ M}$ và $\text{H}_2\text{SO}_4\ 0,05\text{ M}$ với $300\text{ mL}$ dung dịch Y chứa $\text{NaOH } 0,05\text{ M}$ và $\text{Ba(OH)}_2\ 0,05\text{ M}$. Tính $\text{pH}$ của dung dịch thu được sau phản ứng (ở $25^\circ\text{C}$) và khối lượng kết tủa tạo thành.

- **Cách 1 (Viết 4 phương trình phân tử $\text{HCl/H}_2\text{SO}_4$ với $\text{NaOH/Ba(OH)}_2$):** Cực kỳ rối rắm và không thể xác định thứ tự phân bổ giữa 4 phản ứng song song. **Tuyệt đối không dùng!**
- **Cách 2 (Phương trình ion rút gọn độc lập $\text{H}^+ + \text{OH}^-$ và $\text{Ba}^{2+} + \text{SO}_4^{2-}$):**
  - Tổng $n_{\text{H}^+} = 0,2 \times (0,1 + 2 \times 0,05) = 0,04\text{ mol}$.
  - Tổng $n_{\text{OH}^-} = 0,3 \times (0,05 + 2 \times 0,05) = 0,045\text{ mol}$.
  - So sánh: $n_{\text{OH}^-} > n_{\text{H}^+} \Rightarrow n_{\text{OH}^-\text{ dư}} = 0,045 - 0,04 = 0,005\text{ mol}$.
  - Tổng thể tích dung dịch: $V = 0,2 + 0,3 = 0,5\text{ L} \Rightarrow [\text{OH}^-] = \frac{0,005}{0,5} = 0,01 = 10^{-2}\text{ M}$.
  - Suy ra $\text{pOH} = 2 \Rightarrow \text{pH} = 14 - 2 = 12$.
  - Song song và độc lập: $n_{\text{SO}_4^{2-}} = 0,2 \times 0,05 = 0,01\text{ mol}$; $n_{\text{Ba}^{2+}} = 0,3 \times 0,05 = 0,015\text{ mol} \Rightarrow n_{\text{BaSO}_4} = 0,01\text{ mol} \Rightarrow m_{\downarrow} = 2,33\text{ g}$.
- **Giới hạn dễ sai.** Học sinh hay tưởng phản ứng tạo kết tủa $\text{BaSO}_4$ làm tiêu hao $\text{H}^+$ hoặc $\text{OH}^-$, hoặc quên chia cho tổng thể tích $0,5\text{ L}$, hoặc tính ra $\text{pOH} = 2$ rồi điền ngay $\text{pH} = 2$!

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai 4 ý)

1. **Bẫy "Tại trạng thái cân bằng, phản ứng dừng lại và nồng độ chất đầu bằng nồng độ sản phẩm".** Kết luận: **Sai cả hai ý**. Phản ứng thuận và nghịch vẫn tiếp diễn với tốc độ bằng nhau ($v_t = v_n > 0$), còn nồng độ các chất chỉ *không đổi theo thời gian* chứ không nhất thiết phải bằng nhau.
2. **Bẫy "Thêm chất xúc tác hoặc tăng áp suất làm tăng giá trị $K_C$".** Kết luận: **Sai**. Hằng số cân bằng $K_C$ của một phản ứng chỉ phụ thuộc duy nhất vào **nhiệt độ**! Thay đổi nồng độ, áp suất hay xúc tác không bao giờ làm thay đổi giá trị $K_C$.
3. **Bẫy "Thêm chất rắn làm chuyển dịch cân bằng dị thể".** Phát biểu bẫy: "Trong cân bằng $\text{CaCO}_3(s) \rightleftharpoons \text{CaO}(s) + \text{CO}_2(g)$, thêm bột $\text{CaCO}_3$ rắn vào bình kín làm cân bằng chuyển dịch theo chiều thuận". Kết luận: **Sai**. Chất rắn không xuất hiện trong biểu thức $K_C = [\text{CO}_2]$ nên thêm bớt lượng chất rắn (miễn là vẫn còn chất rắn trong hệ) không làm chuyển dịch cân bằng.
4. **Bẫy thao tác thí nghiệm chuẩn độ acid-base.** Phát biểu bẫy: "Khi chuẩn độ dung dịch $\text{NaOH}$ (trong bình tam giác có vài giọt phenolphthalein màu hồng) bằng dung dịch $\text{HCl}$ từ burette, điểm kết thúc chuẩn độ là lúc dung dịch chuyển sang màu xanh lam". Kết luận: **Sai**. Phenolphthalein trong môi trường base có màu hồng, khi nhỏ $\text{HCl}$ đến điểm tương đương dung dịch vừa **mất màu hồng** (chuyển sang không màu) bền vững. Ngược lại, nếu đặt $\text{HCl}$ ở dưới bình tam giác và nhỏ $\text{NaOH}$ từ burette, điểm kết thúc là lúc xuất hiện **màu hồng nhạt** bền trong khoảng 20 đến 30 giây.
5. **Bẫy tráng bình tam giác bằng dung dịch mẫu cần chuẩn độ.** Tráng burette bằng dung dịch chuẩn (để tránh loãng dung dịch chuẩn) là **Đúng**, nhưng tráng bình tam giác bằng dung dịch mẫu cần chuẩn độ là **Sai** (vì làm tăng thêm lượng mol chất mẫu bám trên thành bình gây sai số thừa!). Bình tam giác chỉ được tráng bằng nước cất (lượng nước cất dư không làm thay đổi số mol chất tan cần chuẩn độ).
6. **Bẫy độ pH của acid yếu ($\text{CH}_3\text{COOH } 0,1\text{ M}$).** Phát biểu bẫy: "Dung dịch $\text{CH}_3\text{COOH } 0,1\text{ M}$ có $\text{pH} = 1$". Kết luận: **Sai**. $\text{CH}_3\text{COOH}$ là acid yếu chỉ điện li một phần nhỏ nên $[\text{H}^+] < 0,1\text{ M} \Rightarrow \text{pH} > 1$ (thực tế khoảng $2,88$).

### Bẫy Phần III (Trả lời ngắn)

1. **Quên chia thể tích bình $V$ khi tính $K_C$.** Khi $\Delta n_{\text{khí}} \neq 0$, lấy trực tiếp số mol thay vào biểu thức $K_C$ sẽ làm sai hẳn kết quả.
2. **Điền giá trị $\text{pOH}$ thay vì $\text{pH}$ khi $\text{OH}^-$ dư.** Phải luôn kiểm tra sanity check: dung dịch còn dư base $\Rightarrow \text{pH}$ bắt buộc nằm trong khoảng từ $7$ đến $14$.
3. **Quên nhân hệ số pha loãng trong bài chuẩn độ thực tế.** Ví dụ đề cho pha $10\text{ mL}$ giấm ăn thành $100\text{ mL}$ trong bình định mức, sau đó lấy $10\text{ mL}$ dung dịch đã pha loãng đi chuẩn độ bằng $\text{NaOH } 0,1\text{ M}$. Kết quả tính trực tiếp là nồng độ dung dịch đã pha loãng, phải nhân hệ số $10$ mới ra nồng độ giấm ăn ban đầu!
4. **Tính sai pH khi pha loãng acid rất loãng ($10^{-8}\text{ M}$).** Dù ít ra trực tiếp ở đề cơ bản, học sinh vẫn cần biết pha loãng dung dịch $\text{HCl}$ bằng nước cất không bao giờ đẩy được $\text{pH}$ vượt qua $7$ (vì có đóng góp $\text{H}^+$ từ sự tự điện li của nước).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này (Content Patterns)

1. **Đồ thị song sinh "Tốc độ vs Nồng độ" đạt trạng thái cân bằng.** Đặt hai đồ thị nhỏ cạnh nhau theo cùng trục thời gian $t$: bên trái là $v_t$ giảm dần và $v_n$ tăng dần gặp nhau tại một đường ngang duy nhất ở $t_{\text{cb}}$; bên phải là nồng độ chất phản ứng giảm và sản phẩm tăng đi ngang thành hai đường song song (không nhất thiết cắt nhau). Hình này tiêu diệt tận gốc ngộ nhận "cân bằng là nồng độ bằng nhau".
2. **Ma trận chuyển dịch Le Chatelier dạng 4 công tắc tương tác.** Cho một cân bằng kinh điển ($2\text{NO}_2 \text{ (nâu đỏ)} \rightleftharpoons \text{N}_2\text{O}_4 \text{ (không màu)}, \Delta_r H < 0$ hoặc Haber-Bosch) kèm 4 nút tác động (Tăng $T$, Tăng $P$, Thêm chất đầu, Thêm xúc tác) hiển thị ngay: Chiều dịch chuyển $\rightarrow$ Nồng độ từng chất thay đổi thế nào $\rightarrow$ $K_C$ đổi hay giữ nguyên.
3. **Thang màu pH thực tế kèm 3 chất chỉ thị chuẩn (Quỳ tím, Phenolphthalein, Giấy pH vạn năng).** Trình bày thanh phổ màu liên tục từ $\text{pH} = 0$ đến $14$ gắn các mốc đời sống (dịch vị dạ dày $1,5$, chanh $2,2$, giấm $3$, nước mưa sạch $5,6$, máu người $7,35$ đến $7,45$, nước biển $8,1$, nước xà phòng $10$, nước Javel $12$) để học sinh nhớ pH bằng trực giác.
4. **Quy trình chuẩn độ 5 bước dạng hoạt ảnh / bảng thao tác kèm checklist chống sai số.** Nêu rõ bước tráng pipette, tráng burette, đọc đáy mặt cong meniscus, và quy tắc chọn 3 lần đo khớp nhau (loại bỏ giá trị lệch ngoại lai nếu có).

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: Bảng GFM cho bảng ICE, bảng số liệu 3 lần chuẩn độ, bảng chất điện li mạnh/yếu, callout `warning` cho bẫy xúc tác và pha loãng.
- `StemMarkdownRenderer.tsx`: Đã có sẵn ký hiệu `\rightleftharpoons` ($\rightleftharpoons$), `\lg` / `\log` (hàm đứng trong `STEM_UPRIGHT_FUNCTIONS`), phân số `\frac`, số mũ và chỉ số.
- `InteractiveLabBlock`:
  - `BalanceScaleManipulative`: Có thể minh họa trạng thái cân bằng $v_t = v_n$ và phản ứng chống lại xáo trộn của Le Chatelier.
  - `LogicTileSorterManipulative`: Phân loại chất điện li mạnh / yếu / không điện li, hoặc phân loại muối tạo môi trường $\text{pH} < 7$, $\text{pH} = 7$, $\text{pH} > 7$.

### Cần xây mới hoặc nâng cấp (so với baseline hiện tại)

| Ưu tiên | Khối / Năng lực thiếu | Hạn chế của baseline hiện tại | Đề xuất mở rộng cụ thể |
| --- | --- | --- | --- |
| **P0** | Khối đồ thị cân bằng và xung nhiễu Le Chatelier (`chem-equilibrium-chart`) | `math-2d` không vẽ được bước nhảy đột ngột (vertical spike) khi bơm thêm nồng độ tại $t = t_1$ rồi cong dần về trạng thái cân bằng mới ở $t_2$, hay cặp đồ thị $v_t/v_n$ và $C(t)$ | Tạo fence `chem-equilibrium-chart` vẽ các đường nồng độ/tốc độ có mốc sự kiện nhiễu (`disturbanceAt`, `label: "Tăng áp suất"` hoặc `"Thêm O2"`) |
| **P0** | Khối đường cong chuẩn độ pH và bộ dụng cụ chuẩn độ (`chem-titration-curve` và preset `titration` của `chem-apparatus`) | Không có thành phần nào vẽ đường cong chuẩn độ $\text{pH}$ theo $V_{\text{NaOH}}$ có bước nhảy $\text{pH}$ quanh điểm tương đương và dải màu chuyển đổi của chất chỉ thị (phenolphthalein $8,2$ đến $10,0$; methyl da cam $3,1$ đến $4,4$) | Tạo fence `chem-titration-curve` hiển thị điểm tương đương $(V_{\text{tđ}}, \text{pH}_{\text{tđ}})$ và dải vùng đổi màu chỉ thị overlay |
| **P0** | Bảng ICE có cấu trúc (`::ice-table` MDC hoặc fence `chem-ice-table`) | Dùng bảng GFM thông thường không tự căn thẳng hàng mũi tên $\rightleftharpoons$ theo từng cột chất, không hỗ trợ ẩn/hiện từng dòng (Ban đầu $\rightarrow$ Phản ứng $\rightarrow$ Cân bằng) để học sinh tự điền trước khi xem đáp án | Bổ sung MDC component `::ice-table` (tránh dùng `:prop` vì sanitizer của `ComarkMarkdownRenderer` xóa thuộc tính bắt đầu bằng dấu hai chấm!) |
| **P1** | Thanh phổ pH trực quan (`chem-ph-scale`) | Không có thành phần hiển thị dải màu pH 0 đến 14 gắn chốt thực tế và khoảng đổi màu chỉ thị | Tạo fence `chem-ph-scale` hiển thị thang màu và các điểm đánh dấu dung dịch cụ thể trong bài |
| **P2** | Lab chuẩn độ ảo (`TitrationLabManipulative`) | 4 lab hiện tại chưa mô phỏng mở khóa burette nhỏ từng giọt $\text{NaOH}$ làm dung dịch chuyển sang hồng nhạt tại điểm tương đương và tự ghi bảng số liệu 3 lần đo | Bổ sung lab chuẩn độ tương tác vào `InteractiveLabBlock` |

**Ví dụ cú pháp đề xuất cho `chem-titration-curve`:**

````markdown
```chem-titration-curve
{
  "title": "Đường cong chuẩn độ 25 mL dung dịch HCl 0,1 M bằng NaOH 0,1 M",
  "analyte": { "formula": "HCl", "concentrationM": 0.1, "volumeMl": 25, "strength": "strong" },
  "titrant": { "formula": "NaOH", "concentrationM": 0.1, "strength": "strong" },
  "equivalencePoint": { "volumeMl": 25, "pH": 7.0 },
  "indicators": [
    { "name": "Phenolphthalein", "pHRange": [8.2, 10.0], "lowColor": "transparent", "highColor": "#f472b6" },
    { "name": "Methyl đỏ", "pHRange": [4.4, 6.2], "lowColor": "#ef4444", "highColor": "#facc15" }
  ]
}
```
````

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT / Đại học / ĐGNL

### Liên kết các kỳ thi chuẩn hóa

| Kỳ thi | Tỷ trọng dự kiến | Dạng câu hỏi đặc trưng |
| --- | --- | --- |
| **THPT Quốc gia (từ 2025)** | 2 câu Phần I + rất thường xuyên có 1 câu Phần II Đúng/Sai về thực hành chuẩn độ hoặc thủy phân muối / Le Chatelier + 1 câu Phần III tính $K_C$ hoặc kết quả chuẩn độ | Chuẩn độ $\text{NaOH}$ bằng $\text{HCl}$ (bảng 3 lần đo), giải thích quy trình sản xuất $\text{NH}_3 / \text{H}_2\text{SO}_4$ theo Le Chatelier, xác định cặp acid-base Brønsted-Lowry, tính pH dung dịch thực tế |
| **ĐGNL ĐHQG Hà Nội (HSA)** | 2 câu | Đọc đồ thị nồng độ theo thời gian có điểm nhiễu đột ngột để đoán tác nhân vừa tác động (thêm chất, tăng nhiệt độ hay nén áp suất); bài toán pha loãng/trộn dung dịch tính pH |
| **ĐGNL ĐHQG TP.HCM (V-ACT)** | 1 đến 2 câu | Đọc đoạn thông tin về hệ đệm máu ($\text{H}_2\text{CO}_3 / \text{HCO}_3^-$), hiện tượng acid hóa đại dương do hấp thụ $\text{CO}_2$, hoặc xử lý đất phèn bằng vôi |
| **ĐGTD ĐH Bách Khoa HN (TSA)** | 1 đến 2 câu | Đọc đường cong chuẩn độ acid yếu bằng base mạnh ($\text{CH}_3\text{COOH} + \text{NaOH}$) giải thích vì sao điểm tương đương có $\text{pH} > 7$ nên chọn phenolphthalein thay vì methyl da cam |

### Khung sinh bài tập tương tự cho ngân hàng câu hỏi Ahademy

1. **Template bảng 3 lần chuẩn độ thực nghiệm:** Tham số hóa chất mẫu ($\text{NaOH}$, $\text{CH}_3\text{COOH}$ trong giấm ăn, $\text{HCl}$ trong nước tẩy rửa), thể tích mẫu hút bằng pipette ($10\text{ mL}$ hoặc $25\text{ mL}$), hệ số pha loãng ($1\times$ hoặc $10\times$), và 3 số đọc burette lệch nhau $\pm 0,05\text{ mL}$, yêu cầu tính nồng độ mol hoặc $C\%$ ($D \approx 1,0\text{ g/mL}$) ở Phần III.
2. **Template bảng ICE + Le Chatelier:** Chọn 1 trong 5 cân bằng kinh điển ($2\text{SO}_2 + \text{O}_2$, $\text{N}_2 + 3\text{H}_2$, $\text{H}_2 + \text{I}_2$, $\text{CO} + \text{H}_2\text{O}$, $\text{PCl}_5 \rightleftharpoons \text{PCl}_3 + \text{Cl}_2$), tham số hóa $V$ bình ($1\text{ L}, 2\text{ L}, 5\text{ L}$), số mol đầu và $H\%$, sinh câu hỏi kép tính $K_C$ và dự đoán 4 chiều dịch chuyển.
3. **Template xác định pH dung dịch muối và bảo toàn điện tích:** Sinh một dung dịch chứa 4 ion (ví dụ $\text{Na}^+, \text{Ca}^{2+}, \text{Cl}^-, \text{HCO}_3^-$ hoặc $\text{NH}_4^+, \text{K}^+, \text{SO}_4^{2-}, \text{NO}_3^-$) với 1 nồng độ ẩn $x$, yêu cầu tìm $x$, khối lượng muối khan và dự đoán môi trường pH.

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Quên kiểm tra xem phản ứng chuẩn độ giữa acid yếu + base mạnh có điểm tương đương tại $\text{pH} \neq 7$.** Nhiều học sinh mặc định "điểm tương đương chuẩn độ luôn có $\text{pH} = 7$". Khi chuẩn độ giấm ăn ($\text{CH}_3\text{COOH}$) bằng $\text{NaOH}$, tại điểm tương đương dung dịch chứa $\text{CH}_3\text{COONa}$ bị thủy phân tạo môi trường base ($\text{pH} \approx 8,7 > 7$), đó là lý do thực sự phải chọn **phenolphthalein** (chuyển màu vùng $8,2$ đến $10,0$).
2. **Cách đọc vạch chia burette (ngược từ trên xuống dưới) và sai số bọt khí ở đầu khóa burette.** Trên burette, vạch $0\text{ mL}$ nằm ở **trên cùng**, còn vạch $25\text{ mL}$ hoặc $50\text{ mL}$ nằm ở dưới. Ngoài ra, nếu quên xả bỏ bọt khí ở mũi khóa burette trước khi chuẩn độ, khi mở khóa bọt khí thoát ra làm thể tích đọc trên burette lớn hơn thể tích thực nhỏ xuống bình tam giác $\Rightarrow$ kết quả tính nồng độ mẫu bị **cao hơn thực tế**. Đây là câu hỏi thực nghiệm sắc bén rất dễ xuất hiện ở Phần II THPT 2025+ và TSA.
3. **Liên môn Toán 11 (Hàm logarit) xảy ra lệch nhịp tiến độ học kỳ.** Hóa học 11 học ngay khái niệm $\text{pH} = -\lg[\text{H}^+]$ ở **Chương 1 (tháng 9)**, trong khi môn Toán 11 thường đến **Học kỳ II (tháng 1 đến tháng 2)** mới dạy chính thức Hàm số mũ và Logarit! Học sinh lớp 11 đầu năm rất sốc khi phải bấm `log` và đổi ngược $[\text{H}^+] = 10^{-\text{pH}}$. Ahademy bắt buộc phải chèn một hộp "Cầu nối Toán siêu nhanh 2 phút: Logarit cơ số 10 và bấm máy Casio" ngay trước phần tính pH!
4. **Ảnh hưởng của pha loãng khí bằng khí trơ ($\text{Ar}, \text{He}$) ở thể tích không đổi vs áp suất không đổi.** Khi bơm thêm khí trơ $\text{Ar}$ vào bình kín giữ nguyên thể tích $V$: áp suất toàn phần tăng nhưng nồng độ (và áp suất riêng phần) của các khí phản ứng **không đổi**, nên cân bằng **không chuyển dịch**! Ngược lại, nếu bơm khí trơ trong xi-lanh giữ áp suất ngoài không đổi thì thể tích bình giãn ra làm giảm áp suất riêng phần các khí phản ứng, cân bằng dịch sang chiều tăng số mol khí. Đây là điểm mù kinh điển phân loại học sinh 9+ và thi HSG/TSA.
5. **Khái niệm tích số phản ứng $Q_C$ so với $K_C$ để biết chiều tự diễn biến ngay khi vừa trộn cả chất đầu lẫn sản phẩm.** Khi bài toán cho sẵn nồng độ ban đầu của cả $\text{SO}_2, \text{O}_2$ lẫn $\text{SO}_3$ trong bình, học sinh không biết trừ $x$ bên trái hay trừ $x$ bên phải nếu không so sánh $Q_C$ với $K_C$ ($Q_C < K_C$: đi theo chiều thuận; $Q_C > K_C$: đi theo chiều nghịch). Nên bổ sung hộp mẹo ngắn $Q_C$ vs $K_C$ cho dạng bài nâng cao.
