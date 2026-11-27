---
topicId: "chem-12-ch05-electrochemistry-electrolysis"
subject: "chemistry"
grade: 12
chapterNumber: 5
title: "Pin điện và điện phân"
gdpt2018Textbooks:
  kntt: "Chương 5: Pin điện và điện phân (Bài 15: Thế điện cực và nguồn điện hóa học; Bài 16: Điện phân)"
  ctst: "Chủ đề 5: Pin điện và điện phân (Bài 12: Thế điện cực và nguồn điện hóa học; Bài 13: Điện phân)"
  cd: "Chủ đề 5: Pin điện và điện phân (Bài 11: Nguồn điện hóa học; Bài 12: Điện phân)"
examWeight: "15% đến 18% tổng số câu Hóa học trong đề tốt nghiệp THPT (chương mới trọng tâm của GDPT 2018; thường gồm 4 đến 5 câu Phần I, 1 cụm câu hỏi cấu tạo pin Galvani hoặc điện phân Phần II Đúng/Sai, 1 câu tính sức điện động chuẩn hoặc định luật Faraday/đồ thị điện phân Phần III Trả lời ngắn)"
estimatedStudyHours: 14
prerequisites:
  - "chem-10-ch04-redox-reactions"
  - "chem-10-ch05-chemical-energy"
  - "chem-11-ch01-chemical-equilibrium"
  - "phys-11-ch04-direct-current"
unlocks:
  - "chem-12-ch06-metals-ia-iia"
  - "chem-12-ch08-transition-metals-complexes"
---

# Chương 5: Pin điện và điện phân

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Chương 5 đặt hai quá trình đối nghịch nhưng thống nhất cùng một quy luật điện hóa lên cùng một bàn cân. **Pin điện hóa (pin Galvani)** khai thác một phản ứng oxi hóa khử tự xảy ra để biến hóa năng thành điện năng. **Điện phân** dùng dòng điện một chiều từ nguồn ngoài để cưỡng bức một phản ứng oxi hóa khử không tự xảy ra, biến điện năng thành hóa năng.

Toàn bộ chiều phản ứng và thứ tự ưu tiên trên điện cực đều quy về một thước đo định lượng duy nhất của GDPT 2018 là **thế điện cực chuẩn ($E^\circ_{M^{n+}/M}$)**, đo bằng volt (V) so với điện cực hydrogen chuẩn quy ước bằng $0{,}00\text{ V}$ ở nồng độ ion $1\text{ M}$, áp suất khí $1\text{ bar}$ và nhiệt độ $25^\circ C$. Giá trị $E^\circ$ càng lớn nghĩa là dạng oxi hóa ($M^{n+}$) càng ham nhận electron (tính oxi hóa càng mạnh) và dạng khử ($M$) càng khó nhường electron (tính khử càng yếu). Khi ghép hai cặp oxi hóa khử bất kỳ thành pin Galvani, cặp có $E^\circ$ nhỏ hơn bị oxi hóa đóng vai trò **anode (cực âm)**, giải phóng electron chạy theo dây dẫn ngoài sang **cathode (cực dương)** là nơi cặp có $E^\circ$ lớn hơn nhận electron bị khử. Hiệu điện thế tối đa giữa hai cực chính là sức điện động chuẩn:
$$E^\circ_{\text{pin}} = E^\circ_{\text{cathode}} - E^\circ_{\text{anode}} = E^\circ_{(+)} - E^\circ_{(-)}$$

Điểm khiến nhiều học sinh nhầm lẫn nhất giữa hai nửa của chương là **dấu điện cực bị đảo ngược, nhưng bản chất phản ứng tại tên điện cực KHÔNG BAO GIỜ ĐỔI**. Hãy khắc cốt một quy tắc bất biến cho cả pin điện lẫn bình điện phân: **Anode luôn xảy ra sự oxi hóa (nhường electron), Cathode luôn xảy ra sự khử (nhận electron)**. Chỉ có dấu điện cực đổi chiều vì trong pin điện, anode tự đẻ ra electron nên mang dấu âm `(-)`; còn trong bình điện phân, nguồn ngoài nối cực âm `(-)` vào cathode để bơm ép electron xuống khử cation, và nối cực dương `(+)` vào anode để hút electron ra oxi hóa anion hoặc thanh kim loại tan.

### Giải thích đơn giản (ELI5)
Pin điện giống như một dòng thác tự chảy từ hồ trên cao xuống hồ dưới thấp để quay tuabin phát điện. Kim loại có $E^\circ$ nhỏ hơn (như kẽm) đứng ở đỉnh thác sẵn sàng đẩy electron xuống cho ion có $E^\circ$ lớn hơn (như đồng). Cầu muối nằm giữa hai cốc dung dịch giống như đường ống hồi nước giúp cân bằng điện tích để thác không bị tắc nghẽn sau vài giây.

Điện phân giống như một chiếc máy bơm điện cưỡng bức nước chảy ngược từ dưới thấp lên bể cao. Nguồn điện ngoài đẩy mạnh electron vào cực âm (cathode) bắt các ion dương phải xếp hàng nhận electron theo đúng thứ tự từ ion dễ bị khử nhất ($E^\circ$ lớn nhất) xuống yếu dần, rồi cuối cùng mới đến nước bị khử sinh khí $H_2$.

### Điểm neo thực tiễn
- Pin kẽm-carbon và pin kiềm trong điều khiển tivi, pin lithium-ion trong điện thoại và xe điện, acquy chì khởi động ô tô xe máy, và pin nhiên liệu hydrogen-oxygen trên tàu vũ trụ hay xe xanh thế hệ mới đều vận hành theo nguyên lí pin điện hóa.
- Công nghiệp luyện nhôm toàn cầu dùng quy trình Hall-Heroult điện phân nóng chảy $Al_2O_3$ hòa tan trong cryolite ($Na_3AlF_6$) ở khoảng $900^\circ C$ để hạ nhiệt độ nóng chảy từ $2050^\circ C$ xuống mức tiết kiệm điện năng.
- Tinh luyện đồng đạt độ tinh khiết $99{,}99\%$ cho dây dẫn điện dùng phương pháp điện phân dung dịch $CuSO_4$ với anode làm bằng đồng thô và cathode làm bằng đồng tinh khiết.
- Công nghệ mạ điện phủ lớp chromium sáng bóng lên tay lái xe máy, mạ bạc lên đồ trang sức hoặc mạ kẽm chống gỉ cho bu-lông luôn đặt vật cần mạ ở cực âm cathode.

### Mục tiêu học sinh cần đạt theo GDPT 2018
- Viết được dạng cặp oxi hóa khử ($Ox/Kh$), nửa phản ứng khử, hiểu ý nghĩa của thế điện cực chuẩn $E^\circ$ và áp dụng đúng quy tắc alpha ($\alpha$) để dự đoán chiều tự diễn biến của phản ứng oxi hóa khử.
- Trình bày cấu tạo pin Galvani chuẩn (ví dụ pin $Zn-Cu$), viết đúng kí hiệu pin theo chuẩn IUPAC ($Zn(s) \mid Zn^{2+}(aq) \parallel Cu^{2+}(aq) \mid Cu(s)$), xác định đúng chiều dòng electron mạch ngoài, vai trò và chiều di chuyển ion trong cầu muối, và tính chính xác $E^\circ_{\text{pin}}$.
- Phân tích ưu, nhược điểm của các nguồn điện hóa học thực tế: acquy chì, pin nhiên liệu, pin lithium-ion và phân biệt chúng với pin mặt trời (chuyển quang năng thành điện năng, không phải pin hóa học).
- Viết chính xác quá trình xảy ra ở cathode và anode khi điện phân nóng chảy ($NaCl, MgCl_2, Al_2O_3$) và điện phân dung dịch ($CuSO_4, NaCl, CuCl_2, AgNO_3$, hỗn hợp muối) với điện cực trơ và điện cực tan.
- Áp dụng thành thạo định luật Faraday ($m = \frac{AIt}{nF}$, $n_e = \frac{It}{F}$) để giải bài toán mạ điện, luyện nhôm, điện phân dung dịch hỗn hợp nhiều giai đoạn và đọc hiểu đồ thị điện phân.

### Khác biệt giữa 3 bộ sách giáo khoa GDPT 2018
| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cách tiếp cận $E^\circ$ và pin | Giới thiệu cặp oxi hóa khử, điện cực hydrogen chuẩn (SHE), bảng $E^\circ$ tiêu biểu rồi chuyển sang pin Galvani và sức điện động chuẩn. | Nêu rõ mối liên hệ nhiệt động học giữa sức điện động và biến thiên năng lượng tự do ($\Delta_r G^\circ = -nFE^\circ$), mở rộng khá sâu về pin nhiên liệu và pin Li-ion. | Gắn chặt bài học với thí nghiệm lắp pin đơn giản (quả chanh/khoai tây nối lá $Zn$ và lá $Cu$ đo bằng volt kế) trước khi xây dựng khái niệm pin chuẩn. |
| Trình bày điện phân | Tách rõ 2 mục điện phân nóng chảy và điện phân dung dịch, nhấn mạnh quy trình tinh luyện đồng, sản xuất nhôm và mạ điện. | Trình bày bảng thứ tự khử ở cathode và thứ tự oxi hóa ở anode theo đúng giá trị $E^\circ$, chú trọng sơ đồ bình điện phân $NaCl$ có màng ngăn xốp. | Dùng sơ đồ mô phỏng chuyển động từng ion ($Cu^{2+}, SO_4^{2-}, Na^+, Cl^-, H_2O$) về hai điện cực kèm bài tập thực tế tính điện năng tiêu thụ kWh khi luyện nhôm. |
| Hằng số Faraday và công thức | Dùng $F = 96500\text{ C/mol}$ trong phần lớn ví dụ vận dụng. | Đưa giá trị chính xác $F = 96485\text{ C/mol}$ (và ghi chú làm tròn $96500$ tùy bài). | Đưa bài toán tính thời gian mạ điện, bề dày lớp mạ (liên kết diện tích bề mặt và khối lượng riêng $D$) và sản lượng $Al$ theo hiệu suất dòng điện. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Thế điện cực chuẩn $E^\circ$, quy tắc alpha và so sánh tính oxi hóa, tính khử
- **Dạng con 1.1: Sắp xếp thứ tự tính khử, tính oxi hóa và dự đoán chiều phản ứng từ bảng $E^\circ$**
  - Mức độ: NB đến TH.
  - Dấu hiệu nhận biết: Đề cho 3 đến 5 giá trị $E^\circ$ (thường gài cặp $Fe^{3+}/Fe^{2+}$ có $E^\circ = +0{,}771\text{ V}$ nằm giữa $Cu^{2+}/Cu$ $+0{,}340\text{ V}$ và $Ag^+/Ag$ $+0{,}799\text{ V}$), hỏi kim loại nào khử được $Fe^{3+}$ về $Fe^{2+}$ hay về $Fe$, hoặc phản ứng nào tự xảy ra ở điều kiện chuẩn.
- **Dạng con 1.2: Tính $E^\circ$ chưa biết của một cặp dựa vào $E^\circ_{\text{pin}}$ của chuỗi pin ghép nối**
  - Mức độ: TH.
  - Dấu hiệu nhận biết: Cho sức điện động chuẩn của pin $X-Y$ là $1{,}10\text{ V}$, pin $Y-Z$ là $0{,}46\text{ V}$, biết $E^\circ_{Y^{2+}/Y}$, yêu cầu tìm $E^\circ_{X^{2+}/X}$ và sức điện động của pin $X-Z$ (cẩn thận xác định đúng cực dương/cực âm của từng pin!).

### Dạng 2: Cấu tạo, cơ chế hoạt động và tính toán pin Galvani
- **Dạng con 2.1: Xác định anode, cathode, phương trình phản ứng trong pin, chiều dòng electron và cầu muối**
  - Mức độ: NB đến TH.
  - Dấu hiệu nhận biết: Cho hình vẽ pin $Zn-Cu$, $Fe-Ag$, $Mg-Cu$ hoặc kí hiệu pin $Al(s) \mid Al^{3+}(aq) \parallel Cu^{2+}(aq) \mid Cu(s)$, hỏi thanh nào mòn đi (anode), thanh nào tăng khối lượng (cathode), ion $K^+$ và $NO_3^-$ trong cầu muối chạy về cốc nào, nồng độ ion trong từng cốc tăng hay giảm.
- **Dạng con 2.2: Bài toán biến thiên khối lượng hai điện cực trong pin Galvani và pin nhiên liệu thực tế**
  - Mức độ: TH đến VD.
  - Dấu hiệu nhận biết: Sau một thời gian hoạt động, khối lượng thanh anode giảm $a$ gam, yêu cầu tính khối lượng thanh cathode tăng bao nhiêu gam, số mol electron truyền qua mạch ngoài, hoặc tính thể tích khí $H_2$ và $O_2$ tiêu thụ trong pin nhiên liệu tạo ra năng lượng $Q$ kJ với hiệu suất chuyển hóa điện năng $H\%$.

### Dạng 3: Cơ chế điện phân nóng chảy, điện phân dung dịch và ứng dụng thực tiễn
- **Dạng con 3.1: Xác định sản phẩm tại cathode, anode và sự biến đổi pH dung dịch khi điện phân**
  - Mức độ: NB đến TH.
  - Dấu hiệu nhận biết: Điện phân dung dịch $CuSO_4$ (pH giảm vì sinh $H^+$ ở anode), $NaCl$ có màng ngăn (pH tăng vì sinh $OH^-$ ở cathode), $NaCl$ không màng ngăn (tạo nước Javel $NaClO$), $Na_2SO_4$ (thực chất điện phân $H_2O$, pH giữ bằng 7, nồng độ muối tăng), $CuSO_4$ dùng anode bằng $Cu$ (nồng độ $CuSO_4$ không đổi, pH không đổi!).
- **Dạng con 3.2: Bài toán điện phân nóng chảy sản xuất nhôm ($Al_2O_3$), mạ điện và tinh luyện đồng**
  - Mức độ: TH đến VD.
  - Dấu hiệu nhận biết: Tính khối lượng $Al$ thu được, lượng điện năng tiêu thụ (kWh) với hiệu điện thế $U$ và hiệu suất dòng điện $H\%$, lượng anode than chì bị tiêu hao (khi khí anode là hỗn hợp $CO, CO_2, O_2$), hoặc tính bề dày lớp mạ bạc/đồng ($d = \frac{m}{D \cdot S}$) sau thời gian $t$ với cường độ dòng điện $I$.

### Dạng 4: Bài toán điện phân dung dịch hỗn hợp nhiều giai đoạn (dùng định luật Faraday)
- **Dạng con 4.1: Điện phân dung dịch $CuSO_4 + NaCl$ hoặc $Cu(NO_3)_2 + NaCl$ đến thời điểm $t$ xác định**
  - Mức độ: VD.
  - Dấu hiệu nhận biết: Cho cường độ dòng điện $I$, thời gian $t$ (hoặc cho khối lượng kim loại bám ở cathode, thể tích khí ở anode hoặc khối lượng dung dịch giảm $\Delta m_{\text{dd}}$), yêu cầu xác định dung dịch sau điện phân chứa ion gì, có hòa tan được thêm $Fe$ hay $Al_2O_3$ không.
- **Dạng con 4.2: Bài toán kết hợp điện phân dung dịch với phản ứng của dung dịch sau điện phân**
  - Mức độ: VD đến VDC.
  - Dấu hiệu nhận biết: Điện phân dung dịch $Cu(NO_3)_2$ và $NaCl$ một thời gian rồi dừng điện phân, thả thanh $Fe$ hoặc bột $Mg$ vào dung dịch sau điện phân thấy sinh khí $NO$ (chứng tỏ ở anode đã điện phân $H_2O$ sinh $H^+$ kết hợp $NO_3^-$!).

### Dạng 5: Đồ thị điện phân (Mức VD/VDC trọng tâm phân loại điểm 9 đến 10)
- **Dạng con 5.1: Đồ thị biểu diễn tổng số mol khí thoát ra ở cả hai điện cực theo thời gian $t$ (hoặc theo $n_e$)**
  - Mức độ: VD đến VDC.
  - Dấu hiệu nhận biết: Đồ thị gồm 3 đoạn thẳng gấp khúc với độ dốc (hệ số góc $\tan \alpha = \Delta n_{\text{khí}} / \Delta n_e$) thay đổi rõ rệt tại hai thời điểm chuyển pha $t_1$ và $t_2$.
- **Dạng con 5.2: Đồ thị biểu diễn khối lượng dung dịch giảm $\Delta m_{\text{dd}}$ hoặc khối lượng chất rắn bám ở cathode theo $t$**
  - Mức độ: VD đến VDC.
  - Dấu hiệu nhận biết: Đường gấp khúc bắt đầu từ gốc tọa độ, gãy khúc khi $Cl^-$ hết (độ dốc thay đổi từ mất $CuCl_2$ sang mất $CuO$ hoặc $HCl$) và gãy khúc lần nữa khi $Cu^{2+}$ hết (chuyển sang điện phân $H_2O$).

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu tiêu biểu (Mức VD/VDC, đồ thị điện phân hỗn hợp $CuSO_4$ và $NaCl$)
Điện phân dung dịch chứa $x\text{ mol } CuSO_4$ và $y\text{ mol } NaCl$ bằng điện cực trơ, màng ngăn xốp với cường độ dòng điện không đổi $I = 5\text{ A}$. Sự phụ thuộc của tổng số mol khí thoát ra ở cả hai điện cực ($n_{\text{khí}}$) theo thời gian điện phân $t$ (giây) có các mốc gãy khúc như sau:
- Từ $t = 0$ đến $t = t_1$: tổng số mol khí tăng đều từ $0$ đến $0{,}10\text{ mol}$.
- Từ $t = t_1$ đến $t = t_2$: tổng số mol khí tăng từ $0{,}10\text{ mol}$ lên $0{,}15\text{ mol}$, biết $t_2 - t_1 = 3860\text{ giây}$.
- Sau $t_2$ đến $t_3 = t_2 + 1930\text{ giây}$: tổng số mol khí tăng từ $0{,}15\text{ mol}$ lên $0{,}225\text{ mol}$.
Tìm giá trị của $x$, $y$ và thời điểm $t_1$ (lấy $F = 96500\text{ C/mol}$).

### Cách 1: Phương pháp truyền thống (Viết phương trình điện phân tuần tự từng giai đoạn)
- **Cách triển khai:**
  - Xét tỉ lệ biến thiên số mol khí trên số mol electron ($\Delta n_{\text{khí}} / \Delta n_e$) ở từng đoạn để biết thứ tự hết của $Cu^{2+}$ và $Cl^-$:
    - Trong khoảng từ $t_1$ đến $t_2$: $\Delta n_e = \frac{I(t_2 - t_1)}{F} = \frac{5 \times 3860}{96500} = 0{,}20\text{ mol}$, còn $\Delta n_{\text{khí}} = 0{,}15 - 0{,}10 = 0{,}05\text{ mol}$. Tỉ số $\Delta n_{\text{khí}} / \Delta n_e = 0{,}05 / 0{,}20 = 1/4$.
    - So sánh các cặp điện phân khả dĩ ở giai đoạn giữa:
      - Nếu $Cu^{2+}$ hết trước ($Cl^-$ còn dư): cực âm sinh $H_2$ ($2e \to 1H_2$), cực dương sinh $Cl_2$ ($2e \to 1Cl_2$), tổng cứ $2\text{ mol } e$ sinh $2\text{ mol khí}$, tỉ số bằng $1$ (loại!).
      - Nếu $Cl^-$ hết trước ($Cu^{2+}$ còn dư): cực âm vẫn tạo $Cu$ (không có khí), cực dương điện phân $H_2O$ sinh $O_2$ ($4e \to 1O_2$), tổng cứ $4\text{ mol } e$ sinh $1\text{ mol khí}$, tỉ số bằng **$1/4$** (khớp hoàn toàn!).
    - Kiểm tra đoạn sau $t_2$ (từ $t_2$ đến $t_3$): $\Delta n_e = \frac{5 \times 1930}{96500} = 0{,}10\text{ mol}$. Cả hai cực điện phân $H_2O$: cực âm sinh $0{,}05\text{ mol } H_2$, cực dương sinh $0{,}025\text{ mol } O_2$, tổng $\Delta n_{\text{khí}} = 0{,}075\text{ mol}$, khớp tuyệt đối với $0{,}225 - 0{,}15 = 0{,}075\text{ mol}$!
  - Suy ngược về đoạn 1 ($0$ đến $t_1$): điện phân $CuCl_2 \to Cu + Cl_2$. Tổng khí chỉ có $Cl_2$ nên $n_{Cl_2} = 0{,}10\text{ mol} \implies n_{NaCl} = y = 2n_{Cl_2} = 0{,}20\text{ mol}$ và $n_{e(1)} = 2 \times 0{,}10 = 0{,}20\text{ mol} \implies t_1 = \frac{0{,}20 \times 96500}{5} = 3860\text{ giây}$.
  - Tổng số mol electron đến hết $Cu^{2+}$ (tại $t_2$) là $n_{e(1)} + n_{e(2)} = 0{,}20 + 0{,}20 = 0{,}40\text{ mol} \implies n_{CuSO_4} = x = 0{,}40 / 2 = 0{,}20\text{ mol}$.
- **Khi nào dùng:** Khi cần trình bày lời giải rõ ràng từng phương trình phản ứng và chắc chắn không chọn nhầm kịch bản "$Cu^{2+}$ hết trước" vs "$Cl^-$ hết trước".
- **Ưu điểm:** Khẳng định tuyệt đối đúng bản chất điện hóa của cả 3 giai đoạn, kiểm chứng được chéo ngay ở đoạn 3.
- **Giới hạn dễ sai:** Học sinh thường giả sử ngay từ đầu "$Cl^-$ hết trước" mà không kiểm tra hệ số góc, dẫn đến sai toàn tập nếu đề đổi kịch bản sang "$Cu^{2+}$ hết trước".

### Cách 2: Kỹ thuật "Đọc nhanh bảng hệ số góc chuẩn" (Slope Signature Method)
- **Cách triển khai:** Ghi nhớ 4 hệ số góc chuẩn $k = \Delta n_{\text{khí}} / \Delta n_e$ của mọi đoạn đồ thị điện phân hỗn hợp $Cu^{2+} + Cl^-$:
  - Đoạn 1 (luôn là $Cu + Cl_2$): $k_1 = \mathbf{0{,}5}$ (cứ $1\text{ mol } e$ sinh $0{,}5\text{ mol } Cl_2$).
  - Đoạn 2 trường hợp A ($Cl^-$ hết trước, tạo $Cu + O_2$): $k_{2A} = \mathbf{0{,}25}$ (đồ thị **bẻ ngang thoải xuống**).
  - Đoạn 2 trường hợp B ($Cu^{2+}$ hết trước, tạo $H_2 + Cl_2$): $k_{2B} = \mathbf{1{,}00}$ (đồ thị **dựng đứng dốc lên**).
  - Đoạn 3 (luôn là điện phân $H_2O$ tạo $H_2 + O_2$): $k_3 = \mathbf{0{,}75}$ (cứ $1\text{ mol } e$ sinh $0{,}5\text{ mol } H_2 + 0{,}25\text{ mol } O_2$).
  - Áp dụng trong 15 giây: Nhìn hình đồ thị thấy đoạn 2 thoải hơn đoạn 1 ($0{,}25 < 0{,}5$), chốt ngay không cần thử là $Cl^-$ hết trước tại $t_1$ và $Cu^{2+}$ hết tại $t_2$!
  - Đọc trực tiếp kết quả: $n_e(t_1) = 0{,}10 / 0{,}5 = 0{,}20 \implies y = 0{,}20$ và $t_1 = 3860\text{ s}$; $n_e(t_2) = 0{,}20 + (0{,}15 - 0{,}10) / 0{,}25 = 0{,}40 \implies x = 0{,}40 / 2 = 0{,}20$.
- **Khi nào dùng:** Khi giải trắc nghiệm Phần I, Phần II hoặc Phần III có sẵn hình vẽ đồ thị điện phân.
- **Ưu điểm:** Nhận diện kịch bản trong 3 giây chỉ bằng mắt thường (đoạn giữa thoải xuống hay dốc lên so với đoạn 1!), rút ngắn thời gian bấm máy xuống dưới 30 giây.
- **Giới hạn dễ sai:** Chỉ áp dụng cho hỗn hợp cation kim loại hóa trị không đổi + $Cl^-$. Nếu đề thay $CuSO_4$ bằng $FeCl_3$ (có giai đoạn khử $Fe^{3+} + 1e \to Fe^{2+}$ ở cực âm và tạo $Cl_2$ ở cực dương thì vẫn $k = 0{,}5$, nhưng $n_{Fe}$ khác $n_e/2$) hoặc thêm $HCl$ vào đầu vào thì phải viết lại nửa phản ứng hai cực.

### Cách 3: Tách riêng 2 bán phản ứng Cathode và Anode theo trục $n_e$ (Universal Half-Cell Tracking)
- **Cách triển khai:** Không quan tâm phương trình phân tử tổng! Vẽ hai dòng song song theo cùng tổng $n_e$:
  - **Cathode (-):** $Cu^{2+} + 2e \to Cu$ (nhận tối đa $2x$ mol $e$), sau đó $2H_2O + 2e \to H_2 + 2OH^-$ (mỗi $2e$ cho $1H_2$).
  - **Anode (+):** $2Cl^- \to Cl_2 + 2e$ (nhường tối đa $y$ mol $e$), sau đó $2H_2O \to O_2 + 4H^+ + 4e$ (mỗi $4e$ cho $1O_2$).
  - Tại bất kỳ mốc $n_e$ nào, tổng mol khí luôn bằng $n_{Cl_2} + n_{O_2} + n_{H_2}$, trong đó mỗi thành phần tính trực tiếp bằng phần dư tuyến tính của $n_e$ vượt qua ngưỡng $y$ và $2x$:
    - Khi $n_e \ge y$: $n_{Cl_2} = y/2$ và $n_{O_2} = (n_e - y)/4$.
    - Khi $n_e \ge 2x$: $n_{H_2} = (n_e - 2x)/2$.
  - Thay hai mốc $(n_e = 0{,}40; n_{\text{khí}} = 0{,}15)$ và $(n_e = 0{,}50; n_{\text{khí}} = 0{,}225)$ vào phương trình trên sẽ giải đồng thời ra $x$ và $y$ mà không cần phân chia trường hợp dài dòng!
- **Khi nào dùng:** Khi bài toán có hỗn hợp phức tạp hơn (như $Cu(NO_3)_2 + Fe(NO_3)_3 + HCl + NaCl$ hoặc bài cho dữ kiện khối lượng dung dịch giảm $\Delta m_{\text{dd}}$ tại hai thời điểm bất kỳ $t$ và $2t$).
- **Ưu điểm:** Hoạt động tổng quát cho mọi bài toán điện phân khó nhất; đặc biệt mạnh khi đề cho mốc thời gian $t$ và $2t$ không rơi đúng vào điểm gãy khúc.
- **Giới hạn dễ sai:** Dễ nhầm hệ số $4$ trong $O_2$ thành $2$, hoặc quên trừ khối lượng kết tủa phụ nếu $OH^-$ sinh ra ở cathode phản ứng với ion trong dung dịch khi không có màng ngăn.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)
1. **Bẫy đảo dấu Anode/Cathode giữa Pin điện và Bình điện phân (Bẫy số 1 toàn chương!).**
   - Trong **pin điện**: Anode là cực âm `(-)`, Cathode là cực dương `(+)`. Trong **bình điện phân**: Anode là cực dương `(+)`, Cathode là cực âm `(-)`. Đề Phần II liên tục gài câu "Trong bình điện phân dung dịch $CuSO_4$, quá trình khử $Cu^{2+}$ xảy ra ở cực dương (cathode)". Phát biểu này SAI vì cathode trong bình điện phân là cực âm!
2. **Bẫy chiều di chuyển của ion trong cầu muối và chiều electron mạch ngoài.**
   - Trong pin $Zn-Cu$: electron chạy từ anode $Zn$ sang cathode $Cu$ qua **dây dẫn ngoài** (electron KHÔNG bao giờ chạy trong dung dịch hay cầu muối!). Trong cầu muối $KCl$: cation $K^+$ chạy về cốc cathode ($Cu^{2+}$ đang giảm điện tích dương) và anion $Cl^-$ chạy về cốc anode ($Zn^{2+}$ đang tăng điện tích dương). Đề hay đổi ngược "electron chạy qua cầu muối" hoặc "anion $Cl^-$ chạy sang cực dương $Cu$".
3. **Bẫy pin mặt trời và pin nhiên liệu.**
   - Đề thường khẳng định "Pin mặt trời là một loại pin điện hóa hoạt động dựa trên phản ứng oxi hóa khử". SAI! Pin mặt trời (quang điện) biến đổi trực tiếp quang năng thành điện năng nhờ hiệu ứng quang điện trong bán dẫn silicon, không phải phản ứng oxi hóa khử.
4. **Bẫy điện phân dung dịch với Anode tan (tinh luyện đồng và mạ điện).**
   - Khi điện phân dung dịch $CuSO_4$ với **anode bằng đồng** (không phải graphite/Pt trơ): ở anode xảy ra phản ứng hòa tan $Cu \to Cu^{2+} + 2e$, nước KHÔNG bị oxi hóa tạo $O_2$! Do đó nồng độ $CuSO_4$ và pH dung dịch **không thay đổi**, khối lượng đồng tan ra ở anode đúng bằng khối lượng đồng bám vào cathode. Học sinh hay áp dụng máy móc trường hợp điện cực trơ sẽ chọn sai cả 2 ý về khí $O_2$ và độ pH.
5. **Bẫy vị trí gắn vật cần mạ trong kỹ thuật mạ điện.**
   - Để mạ một chiếc chìa khóa bằng bạc (hoặc đồng), phải gắn chiếc chìa khóa vào **cathode (cực âm)** để ion $Ag^+$ (hoặc $Cu^{2+}$) nhận electron kết tủa bám đều lên bề mặt chìa khóa; còn thanh $Ag$ (hoặc $Cu$) tinh khiết gắn vào **anode (cực dương)**.
6. **Bẫy sản phẩm khí anode trong điện phân nóng chảy $Al_2O_3$.**
   - Ở nhiệt độ khoảng $900^\circ C$, khí $O_2$ vừa sinh ra ở anode bằng than chì (carbon) lập tức đốt cháy chính điện cực carbon thành hỗn hợp khí $CO_2$ và $CO$ (kèm một ít $O_2$ dư). Vì vậy cực dương than chì bị hao mòn liên tục và phải thay thế định kỳ; khí thoát ra ở anode KHÔNG chỉ có duy nhất $O_2$ tinh khiết!

### Bẫy Phần III (Trả lời ngắn 4 ký tự)
1. **Bẫy quên đổi thời gian từ phút/giờ sang giây ($t$) và lệch hằng số Faraday ($96500$ vs $96485$).**
   - Công thức $n_e = \frac{It}{F}$ bắt buộc $t$ tính bằng **giây**. Ngoài ra, học sinh cần đọc kỹ đề bài cho $F = 96500$ hay $F = 96485\text{ C/mol}$ để tránh lệch chữ số cuối cùng khi làm tròn 4 ký tự.
2. **Bẫy tính sức điện động chuẩn $E^\circ_{\text{pin}}$ nhầm dấu âm của thế điện cực chuẩn.**
   - Ví dụ pin $Zn-Cu$ với $E^\circ_{Zn^{2+}/Zn} = -0{,}763\text{ V}$ và $E^\circ_{Cu^{2+}/Cu} = +0{,}340\text{ V}$. Nhiều học sinh bấm nhầm $0{,}340 - 0{,}763 = -0{,}423$ thay vì $0{,}340 - (-0{,}763) = +1{,}103\text{ V}$! Lưu ý: $E^\circ_{\text{pin}}$ của một pin hoạt động luôn **dương** ($> 0$).
3. **Bẫy tính sai độ giảm khối lượng dung dịch ($\Delta m_{\text{dd}}$) khi điện phân.**
   - $\Delta m_{\text{dd}} = m_{\text{kim loại bám cathode}} + m_{\text{khí thoát ra ở cả 2 cực}}$. Học sinh hay quên cộng khối lượng $O_2$ hoặc $H_2$ ở giai đoạn điện phân nước, hoặc nhầm trừ khối lượng $CuSO_4$ bị điện phân thay vì trừ $m_{Cu} + m_{O_2}$!
4. **Bẫy tính hiệu suất dòng điện và điện năng tiêu thụ (kWh) khi luyện nhôm.**
   - Đổi đơn vị: $1\text{ kWh} = 3{,}6 \times 10^6\text{ J} = 3600\text{ kJ}$, và điện năng $A = U \cdot I \cdot t = U \cdot Q$ (với $Q = n_e \cdot F$ tính bằng Coulomb). Học sinh quên chia cho hiệu suất dòng điện $H$ hoặc đổi sai từ Joule sang kWh sẽ lệch kết quả gấp hàng nghìn lần.

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này (Content Patterns)

1. **Bảng đối chiếu 2 cột vàng "Pin Galvani vs Bình điện phân" (Dual-Column Mirror Table):** Đặt hai sơ đồ song song cùng một màn hình so sánh 7 thuộc tính (chiều chuyển hóa năng lượng, dấu anode, dấu cathode, phản ứng tại anode, phản ứng tại cathode, tự xảy ra hay cưỡng bức, vai trò cầu muối/màng ngăn). Tô cùng một màu xanh dương cho "Oxi hóa tại Anode" và màu cam cho "Khử tại Cathode" ở cả hai cột để học sinh thấy tên cực và bản chất phản ứng không đổi, chỉ có dấu `(+)/(-)` đảo ngược.
2. **Thước thế điện cực chuẩn $E^\circ$ trực quan (Interactive Standard Potential Ruler):** Vẽ trục số dọc hoặc ngang từ $-3{,}04\text{ V}$ ($Li^+/Li$) qua mốc đỏ $0{,}00\text{ V}$ ($2H^+/H_2$) đến $+1{,}50\text{ V}$ ($Au^{3+}/Au$), gài nổi bật vị trí đặc biệt của cặp $Fe^{3+}/Fe^{2+}$ ($+0{,}771\text{ V}$) nằm kẹp giữa $Cu^{2+}/Cu$ ($+0{,}340\text{ V}$) và $Ag^+/Ag$ ($+0{,}799\text{ V}$).
3. **Bản đồ 4 hệ số góc đồ thị điện phân (Electrolysis Slope Cheat Sheet):** Một hình đồ thị 3 đoạn đặt cạnh nhau hai nhánh kịch bản (Nhánh A: $Cl^-$ hết trước, đoạn giữa thoải $k = 0{,}25$; Nhánh B: $Cu^{2+}$ hết trước, đoạn giữa dốc $k = 1{,}00$) giúp học sinh đọc đồ thị chỉ bằng trực giác hình học.
4. **Hộp sơ đồ 2 cực song song cho bài tập Faraday (Two-Electrode Ledger):** Mọi bài giải mẫu điện phân đều trình bày bằng bảng 2 cột `Cathode (-)` và `Anode (+)` liệt kê thứ tự ion kèm sức chứa mol electron tối đa ở từng nấc, giúp học sinh theo dõi cực kỳ sạch sẽ mà không bị rối.
5. **Thẻ ứng dụng công nghiệp kèm thông số thật (Industrial Electrochemistry Cards):** Ba thẻ ngắn gọn cho Luyện nhôm Hall-Heroult (vai trò 3 công dụng của cryolite), Tinh luyện đồng (anode đồng thô, bùn anode chứa $Au, Ag, Pt$), và Mạ điện (công thức tính bề dày lớp mạ $d = m / (D \cdot S)$).

---

## 6. Các khối Markdown Render cần hỗ trợ

### Đã có sẵn trong Ahademy (Dùng được ngay)
- **GFM Tables và 5 Alert callouts trong `ComarkMarkdownRenderer`:** Dùng rất tốt cho bảng đối chiếu Pin điện vs Điện phân, bảng $E^\circ$ chuẩn, bảng thứ tự điện phân và các hộp `caution` chống đảo dấu điện cực.
- **`ParameterSandboxManipulative` (`packages/domain/src/interactive-lab.ts`):** Do hàm đầu ra của nó có dạng tuyến tính $y = k \cdot x$, có thể tận dụng ngay cho bài tập thực hành kéo thanh trượt thời gian $t$ (hoặc cường độ dòng điện $I$) để quan sát khối lượng đồng bám ở cathode tăng tuyến tính theo định luật Faraday ở giai đoạn 1!
- **`LogicTileSorterManipulative`:** Dùng tốt cho bài kéo thả các ion ($Ag^+, Cu^{2+}, Fe^{3+}, H^+, Na^+, Al^{3+}, Cl^-, Br^-, SO_4^{2-}, NO_3^-$) vào đúng nhóm "Bị điện phân trước $H_2O$" vs "Không bị điện phân trong dung dịch nước".
- **Toán học inline/block trong `StemMarkdownRenderer`:** Hỗ trợ `\frac`, `\Delta`, `^\circ`, `\mid`, `\parallel`, `\rightleftharpoons`, giúp viết được kí hiệu pin $Zn(s) \mid Zn^{2+}(aq) \parallel Cu^{2+}(aq) \mid Cu(s)$ (nhưng vẫn cần bọc `\text{}` để tên nguyên tố không bị in nghiêng).

### Cần xây mới hoặc nâng cấp (Kèm đề xuất cú pháp cụ thể)

#### 1. Khối fence `electrochem-cell` (Sơ đồ tương tác Pin Galvani và Bình điện phân) [Ưu tiên P0]
Hiện Ahademy hoàn toàn chưa có khối vẽ tế bào điện hóa. Khối `electrochem-cell` cần hỗ trợ cả 2 chế độ (`mode: "galvanic"` có cầu muối, volt kế đo $E^\circ_{\text{pin}}$, mũi tên dòng $e^-$ và chiều di chuyển ion trong cầu muối; `mode: "electrolytic"` có nguồn DC, màng ngăn xốp tùy chọn, bọt khí nổi lên ở điện cực và chế độ anode trơ vs anode tan).

````markdown
```electrochem-cell
{
  "mode": "galvanic",
  "title": "Pin Galvani Zn - Cu ở điều kiện chuẩn",
  "anode": {
    "electrode": "Zn(s)",
    "electrolyte": "ZnSO4 1 M",
    "halfReaction": "Zn -> Zn2+ + 2e",
    "e0": -0.763,
    "polarity": "-"
  },
  "cathode": {
    "electrode": "Cu(s)",
    "electrolyte": "CuSO4 1 M",
    "halfReaction": "Cu2+ + 2e -> Cu",
    "e0": 0.340,
    "polarity": "+"
  },
  "saltBridge": {
    "electrolyte": "KCl bão hòa",
    "toAnodeIon": "Cl-",
    "toCathodeIon": "K+"
  },
  "showElectronFlow": true,
  "computedCellVoltage": 1.103
}
```
````

#### 2. Khối fence `redox-potential-scale` (Thước thế điện cực chuẩn tương tác vẽ quy tắc alpha) [Ưu tiên P1]
Cho phép học sinh chọn bất kỳ 2 cặp $Ox/Kh$ nào trên thước $E^\circ$ để hệ thống tự động vẽ mũi tên hình chữ $\alpha$, xuất phương trình phản ứng tự diễn biến và tính ngay $E^\circ_{\text{pin}}$.

````markdown
```redox-potential-scale
{
  "couples": [
    { "ox": "Mg2+", "red": "Mg", "e0": -2.356 },
    { "ox": "Zn2+", "red": "Zn", "e0": -0.763 },
    { "ox": "Fe2+", "red": "Fe", "e0": -0.440 },
    { "ox": "2H+", "red": "H2", "e0": 0.000, "reference": true },
    { "ox": "Cu2+", "red": "Cu", "e0": 0.340 },
    { "ox": "Fe3+", "red": "Fe2+", "e0": 0.771 },
    { "ox": "Ag+", "red": "Ag", "e0": 0.799 }
  ],
  "defaultPair": ["Cu2+/Cu", "Fe3+/Fe2+"],
  "showAlphaRule": true
}
```
````

#### 3. Nâng cấp `math-2d` hỗ trợ đồ thị gấp khúc nhiều đoạn (`piecewiseSegments`) kèm nhãn trục, điểm gãy và chú thích hệ số góc [Ưu tiên P0]
Hiện `Math2DBlockSpec` (`packages/domain/src/stem-blocks.ts`) chỉ nhận mảng `functions` dạng biểu thức giải tích liên tục trên toàn `xDomain`, không hỗ trợ đặt tên trục (ví dụ trục hoành `t (s)` hoặc `n_e (mol)`, trục tung `n_khí (mol)`), không vẽ được đường gióng nét đứt vuông góc xuống điểm gãy $(t_1, 0{,}10)$, $(t_2, 0{,}15)$ và không gắn nhãn hệ số góc $k = 0{,}5$, $k = 0{,}25$, $k = 0{,}75$ lên từng đoạn!

````markdown
```math-2d
{
  "xDomain": [0, 0.6],
  "yDomain": [0, 0.25],
  "xAxisLabel": "n_e (mol)",
  "yAxisLabel": "n_khí (mol)",
  "piecewiseSegments": [
    { "from": [0, 0], "to": [0.2, 0.1], "label": "Cu + Cl2 (k = 0,5)" },
    { "from": [0.2, 0.1], "to": [0.4, 0.15], "label": "Cu + O2 (k = 0,25)" },
    { "from": [0.4, 0.15], "to": [0.5, 0.225], "label": "H2 + O2 (k = 0,75)" }
  ],
  "dropLines": [
    { "point": [0.2, 0.1], "xTick": "0,2", "yTick": "0,10" },
    { "point": [0.4, 0.15], "xTick": "0,4", "yTick": "0,15" }
  ]
}
```
````

#### 4. Nâng cấp `StemMarkdownRenderer` hỗ trợ `\ce{...}` cho bán phản ứng điện cực có số oxi hóa và điều kiện `\xrightarrow{\text{đpnc}}`, `\xrightarrow[\text{cmn}]{\text{đpdd}}` [Ưu tiên P0]
Viết phương trình điện phân nóng chảy (`đpnc`) và điện phân dung dịch có màng ngăn (`đpdd, cmn`) đòi hỏi ký hiệu chuẩn ngay trên và dưới mũi tên.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT / Đại học / ĐGNL

### Ma trận phân bổ câu hỏi theo kỳ thi mục tiêu
| Kỳ thi | Dạng bài chủ đạo của Chương 5 | Tỉ trọng ước tính | Đặc thù đề thi cần chú ý |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I: Tính $E^\circ_{\text{pin}}$, quy tắc alpha, sản phẩm điện phân, pin thực tế. Phần II: Cụm 4 ý Đúng/Sai về thí nghiệm lắp pin Galvani (chiều electron, cầu muối, khối lượng điện cực) hoặc điện phân $CuSO_4$/$NaCl$/mạ điện. Phần III: Tính $E^\circ$, tính thời gian điện phân/lớp mạ/sản lượng $Al$/điện năng kWh, hoặc đồ thị điện phân. | 15% đến 18% (tỉ trọng cao nhất khối Vô cơ và Hóa lí 12) | Trọng tâm cực lớn vào bài tập tính $E^\circ_{\text{pin}}$, sơ đồ pin thực tế (pin nhiên liệu, acquy chì, pin Li-ion) và điện phân gắn số liệu công nghiệp. |
| ĐGNL ĐHQG Hà Nội (HSA) | Chùm câu hỏi đọc hiểu số liệu thực nghiệm về pin nhiên liệu hydrogen, hiệu suất chuyển hóa năng lượng (so sánh pin nhiên liệu vs động cơ đốt trong), sản xuất nhôm Hall-Heroult và ăn mòn/mạ điện. | 2 đến 3 câu | Hay kết hợp cả kiến thức Hóa 10 ($\Delta_r H^\circ_{298}$) và Vật lí 11 ($A = UIt$, $P = UI$, $Q = It$) trong cùng một bài toán pin hoặc điện phân. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Phân tích thí nghiệm điện phân dung dịch muối có đo pH theo thời gian hoặc bài đọc về công nghệ pin Li-ion, tái chế pin xe điện và ảnh hưởng nồng độ đến thế điện cực (ý niệm phương trình Nernst mức định tính). | 1 cụm 3 câu | Kiểm tra mạnh khả năng suy luận từ bảng giá trị $E^\circ$ cho sẵn trong bài đọc (kể cả những cặp lạ như $MnO_4^-/Mn^{2+}$, $Cr_2O_7^{2-}/Cr^{3+}$). |
| ĐGTD ĐHBK Hà Nội (TSA) | Đọc hiểu đồ thị điện phân ($n_{\text{khí}}$ theo $t$, $\Delta m_{\text{dd}}$ theo $t$), bài toán kết hợp định luật Faraday với công suất nguồn điện và bài tập kéo thả lắp ráp đúng sơ đồ pin Galvani / bình mạ điện. | 2 câu trong phần Tư duy Khoa học | Rất ưa chuộng dạng đồ thị gấp khúc và câu hỏi suy luận logic từ kết quả đo volt kế của 3 cặp kim loại chưa biết tên $X, Y, Z$. |

### Cấu trúc bài tập tương tự (Similar Exercises Engine)
- **Bộ bài tập "Ghép pin suy ngược $E^\circ$" (Unknown Electrode Triangulation):** Cho 4 kim loại ẩn danh $X, Y, Z, T$ và số đo volt kế của 3 pin ghép đôi kèm chiều dòng electron trên mạch ngoài; tự động sinh đề yêu cầu sắp xếp tính khử và tính $E^\circ_{\text{pin}}$ của cặp còn lại.
- **Bộ bài tập Faraday gắn thực tế kỹ thuật (Engineering Faraday Drills):** Biến thiên trên 4 bối cảnh thực tế: mạ bạc lên thìa diện tích $S$ bề dày $d$, điện phân luyện $1$ tấn nhôm tính điện năng kWh và khối lượng anode than chì bị cháy, tinh luyện đồng tính độ tăng khối lượng cathode, và sản xuất khí $Cl_2$ kèm $NaOH$ trong nhà máy chlor-alkali.
- **Bộ bài tập đồ thị điện phân phân tầng 3 mức:** Mức 1 (đọc trực tiếp 2 mốc gãy khúc $t_1, t_2$), Mức 2 (tìm khối lượng dung dịch giảm tại một điểm trung gian), Mức 3 (điện phân xong thả thanh $Fe$ vào dung dịch sau điện phân sinh khí $NO$).

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Chưa chuẩn hóa cảnh báo về giá trị hằng số Faraday ($96500$ vs $96485\text{ C/mol}$) trong hệ thống chấm Phần III.**
   - SGK KNTT hay dùng $96500$, trong khi CTST và nhiều đề thi thử dùng $96485$. Sai lệch tương đối là $0{,}016\%$, nhưng ở các bài toán có đáp án lớn như `2500` hoặc ở ranh giới làm tròn như `12,45` vs `12,44`, hai giá trị $F$ có thể cho hai đáp án Phần III khác nhau! Mọi bài tập Faraday trên Ahademy phải luôn hiển thị rõ đề cho $F$ bằng bao nhiêu ngay trong đề bài và máy chấm kiểm tra tính nhạy cảm làm tròn.
2. **Thiếu cầu nối liên môn trực tiếp với Vật lí 11 (Dòng điện không đổi, suất điện động, công và công suất điện).**
   - Nhiều học sinh khối B00 (Toán-Hóa-Sinh) quên mất công thức Vật lí $Q = It$, $A = UIt$, $1\text{ kWh} = 3{,}6 \times 10^6\text{ J}$ khi gặp bài toán tính tiền điện luyện $1$ tấn nhôm hay tính công suất pin nhiên liệu. Cần một hộp nhắc nhanh `::physics-bridge` 3 công thức điện học ngay đầu bài Điện phân.
3. **Bỏ sót bài toán ảnh hưởng định tính của nồng độ đến thế điện cực (dạng câu hỏi mở rộng ĐGNL/TSA).**
   - Mặc dù phương trình Nernst không bắt buộc học thuộc định lượng trong chương trình chuẩn, đề thi HSA/TSA và bài tập vận dụng cao rất hay hỏi định tính: "Khi pha loãng dung dịch $CuSO_4$ ở bán pin cathode hoặc tăng nồng độ $Zn^{2+}$ ở bán pin anode thì sức điện động của pin $Zn-Cu$ tăng hay giảm?" (theo nguyên lí chuyển dịch cân bằng Le Chatelier, cả hai đều làm giảm $E_{\text{pin}}$!).
4. **Chưa mô phỏng hiện tượng đoản mạch hoặc rút cầu muối trong pin Galvani.**
   - Một câu hỏi Đúng/Sai rất hay là "Khi rút cầu muối ra khỏi hai cốc của pin $Zn-Cu$, kim volt kế chỉ ngay về $0\text{ V}$ vì mạch hở và không còn sự cân bằng điện tích". Nếu khối `electrochem-cell` có công tắc "Bật/Rút cầu muối" cho thấy volt kế tụt về `0.00 V`, học sinh sẽ hiểu sâu bản chất mạch kín điện hóa thay vì học thuộc câu chữ.
5. **Thiếu phân biệt sắc nét giữa màng ngăn xốp (điện phân $NaCl$ ra $NaOH + Cl_2 + H_2$) và không có màng ngăn (ra nước Javel $NaCl + NaClO$).**
   - Học sinh hay nhầm lẫn phương trình điện phân dung dịch $NaCl$ hai trường hợp này khi giải toán tính số mol khí thoát ra (khi không có màng ngăn, $Cl_2$ phản ứng hết với $NaOH$ nên khí thoát ra chỉ còn $H_2$!).
6. **Chưa có trình kiểm tra tương thích chiều đồ thị điện phân cho tác giả nội dung (Author Graph Validator).**
   - Khi tác giả tự chế số liệu bài toán đồ thị $n_{\text{khí}}$ theo $t$, rất dễ gõ sai tỉ lệ độ dốc (ví dụ vẽ đoạn 2 dốc $0{,}4$ thay vì đúng $0{,}25$ hoặc $1{,}00$, khiến bài toán vô nghiệm vật lí). Trình soạn thảo CMS nên sinh tự động tọa độ các đoạn gấp khúc từ đầu vào $(x\text{ mol } CuSO_4, y\text{ mol } NaCl, I, t_{\max})$ để đảm bảo đồ thị luôn đúng 100% về mặt vật lí và hóa học.
