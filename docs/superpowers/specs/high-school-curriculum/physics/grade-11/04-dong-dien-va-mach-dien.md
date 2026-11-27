---
topicId: phys-11-ch4-electric-current-circuits
subject: physics
grade: 11
chapterNumber: 4
title: Dòng điện và mạch điện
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
  - phys-10-ch1-intro-measurement
  - phys-10-ch4-work-energy-power
  - phys-11-ch3-electric-field
unlocks:
  - phys-12-ch1-thermal-physics
  - phys-12-ch3-magnetic-field-induction
---

# Dòng điện và mạch điện

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Dòng điện trong kim loại là dòng dịch chuyển có hướng của các electron tự do dưới tác dụng của điện trường (quy ước chiều dòng điện ngược chiều dịch chuyển của electron). Một hiểu nhầm phổ biến là khi bật công tắc điện, các electron lao từ công tắc đến bóng đèn với tốc độ ánh sáng. Thực tế, tốc độ trôi trung bình $v$ của electron trong dây đồng cực chậm (chỉ khoảng vài phần mười milimet mỗi giây!), nhưng điện trường truyền dọc theo dây dẫn gần bằng tốc độ ánh sáng nên toàn bộ electron trong dây bắt đầu nhúc nhích đồng loạt gần như tức thì.

Giải thích dễ hiểu về nguồn điện và điện trở trong: hãy tưởng tượng mạch điện kín như đường ống nước tuần hoàn. Nguồn điện giống như một máy bơm tạo ra độ chênh áp tối đa gọi là suất điện động $\mathcal{E}$. Nhưng bản thân bên trong máy bơm cũng có van và cánh quạt gây ma sát (điện trở trong $r$), nên càng bơm nước chảy mạnh (cường độ dòng điện $I$ càng lớn), độ chênh áp đo được ở hai đầu ra của máy bơm ($U = \mathcal{E} - I r$) càng bị sụt giảm so với $\mathcal{E}$.

### Móc nối thực tế

Cảm biến nhiệt điện trở NTC được gắn trong điều hòa không khí, pin điện thoại và ấm siêu tốc để đo nhiệt độ dựa trên sự giảm mạnh điện trở khi nóng lên. Quang điện trở LDR tự động bật tắt đèn đường khi trời tối dựa trên cường độ ánh sáng chiếu vào. Pin xe điện và pin điện thoại khi chai pin không chỉ giảm dung lượng lưu trữ mà còn tăng vọt điện trở trong $r$, làm điện áp sụt mạnh và pin nóng lên nhanh khi tải nặng. Trong Vật lí 12 Chương 1, dây đốt nóng điện trở được dùng trực tiếp để cung cấp nhiệt lượng $Q = UIt$ đo nhiệt dung riêng và nhiệt nóng chảy riêng.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành 6 bài trong Chương IV: Cường độ dòng điện (có công thức $I = Snve$), Điện trở và định luật Ohm (so sánh đường đặc trưng vôn-ampe của điện trở kim loại, đèn sợi đốt và nhiệt điện trở, quang điện trở), Nguồn điện, Năng lượng điện và công suất điện, Thực hành đo suất điện động và điện trở trong của pin điện hóa.
- **Chân trời sáng tạo (CTST).** Gồm 4 bài trong Chương 4 (Cường độ dòng điện, Điện trở và định luật Ohm, Nguồn điện và năng lượng điện cùng công suất điện, Thực hành đo $\mathcal{E}$ và $r$). Sách trình bày rõ hệ số nhiệt điện trở $\alpha$ trong công thức $R = R_0[1 + \alpha(t - t_0)]$ ở mục mở rộng/vận dụng.
- **Cánh diều (CD).** Trình bày Chủ đề 4 Dòng điện và mạch điện gồm 5 bài, trong đó nhấn mạnh thực nghiệm vẽ đường đặc trưng $I-U$ của điện trở và bóng đèn dây tóc, đồng thời giữ mạch bài tập phân tích mạch hỗn hợp và hiện tượng đoản mạch khá chặt chẽ.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Cường độ dòng điện $I$: ampe ($\text{A}$), mật độ hạt tải $n$: $\text{m}^{-3}$, tiết diện $S$: $\text{m}^2$, vận tốc trôi $v$: $\text{m/s}$.
- Điện trở $R$ và điện trở trong $r$: ôm ($\Omega$); điện trở suất $\rho$: $\Omega\cdot\text{m}$.
- Suất điện động $\mathcal{E}$ và hiệu điện thế mạch ngoài $U$: vôn ($\text{V}$).
- Năng lượng điện (điện năng tiêu thụ) $A = UIt$: $\text{J}$ hoặc $\text{kWh}$ ($1\text{ kWh} = 3,6 \cdot 10^6\text{ J}$).
- Công suất điện $\mathcal{P} = UI$: $\text{W}$; nhiệt lượng tỏa ra trên điện trở thuần $Q = I^2 R t$: $\text{J}$.

### Mục tiêu năng lực cần đạt

1. Phân biệt rõ tốc độ trôi $v = \frac{I}{Sn|e|}$ với tốc độ lan truyền điện trường, và tính chính xác số electron chuyển qua tiết diện dây dẫn trong thời gian $t$.
2. Đọc và giải thích đường đặc trưng vôn-ampe $(I-U)$ của điện trở thuần (đường thẳng qua gốc), đèn sợi đốt (uốn cong xuống vì nóng lên làm $R$ tăng) và cảm biến NTC/LDR.
3. Vận dụng định luật Ohm toàn mạch $I = \frac{\mathcal{E}}{R_N + r}$ và $U = \mathcal{E} - I r$ cho các mạch hỗn hợp (nối tiếp, song song, mạch cầu cân bằng, có ampe kế và vôn kế lí tưởng/thực).
4. Tính công suất nguồn, công suất tiêu thụ mạch ngoài, hiệu suất nguồn điện, tìm điều kiện cực trị công suất mạch ngoài ($R_N = r$), và xử lí đồ thị $(U - I)$ trong bài thực hành đo $\mathcal{E}$ và $r$.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Cường độ dòng điện, vận tốc trôi và điện trở

- **Dạng 1.1. Định nghĩa $I = \frac{\Delta q}{\Delta t}$, số electron dịch chuyển và tốc độ trôi $I = Snve$ (Mức độ NB, TH).** Dấu hiệu nhận biết: cho dây đồng tiết diện $S$ (tính bằng $\text{mm}^2$), mật độ electron tự do $n \approx 8,5 \cdot 10^{28}\text{ m}^{-3}$, dòng $I$, tính vận tốc trôi $v$ hoặc thời gian electron đi hết đoạn dây $1\text{ m}$.
- **Dạng 1.2. Đường đặc trưng vôn-ampe $(I-U)$ và điện trở phụ thuộc nhiệt độ, ánh sáng (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: cho đồ thị $(I-U)$ của 2 linh kiện yêu cầu so sánh điện trở từ độ dốc ($\tan\alpha = \frac{1}{R}$ trên trục $I$ tung, $U$ hoành), hoặc bài toán mạch phân áp chứa nhiệt điện trở NTC / quang điện trở LDR dùng đóng ngắt rơ-le tự động.

### Dạng 2. Mạch điện một chiều và định luật Ohm toàn mạch

- **Dạng 2.1. Tính điện trở tương đương mạch hỗn hợp, cường độ dòng điện và số chỉ ampe kế, vôn kế (Mức độ TH, VD).** Dấu hiệu nhận biết: mạch gồm 3 đến 5 điện trở mắc hỗn hợp, có khóa $K$ đóng mở hoặc dây nối có ampe kế lí tưởng ($R_A = 0$, chập hai đầu nối lại) và vôn kế lí tưởng ($R_V \to \infty$, bỏ nhánh vôn kế khi tính $R_N$).
- **Dạng 2.2. Mạch điện chứa bóng đèn ghi thông số định mức và điều kiện đèn sáng bình thường (Mức độ TH, VD).** Dấu hiệu nhận biết: bóng đèn ghi $12\text{ V} - 6\text{ W}$ (suy ra $R_{\text{đ}} = \frac{U_{\text{đm}}^2}{\mathcal{P}_{\text{đm}}} = 24\text{ }\Omega$ và $I_{\text{đm}} = 0,5\text{ A}$), tìm biến trở $R_x$ để đèn sáng bình thường.
- **Dạng 2.3. Bộ nguồn ghép nối tiếp, song song và hỗn hợp đối xứng (Mức độ TH, VD).** Dấu hiệu nhận biết: ghép $n$ pin giống nhau nối tiếp ($\mathcal{E}_b = n\mathcal{E}, r_b = nr$) hoặc song song ($\mathcal{E}_b = \mathcal{E}, r_b = r/n$), chú ý trường hợp lắp ngược cực một pin trong bộ nối tiếp (làm giảm $\mathcal{E}_b$ đi $2\mathcal{E}$ nhưng tổng $r_b$ vẫn cộng thêm!).
- **Dạng 2.4. Mạch chứa tụ điện trong chế độ một chiều ổn định (Mức độ VD, VDC).** Dấu hiệu nhận biết: mạch điện trở có gắn thêm tụ điện $C$; khi dòng ổn định, nhánh tụ không có dòng chạy qua ($I_C = 0$), điện tích tụ xác định từ hiệu điện thế giữa hai nút nối tụ $U_C$.

### Dạng 3. Năng lượng điện, công suất, hiệu suất và bài toán cực trị biến trở

- **Dạng 3.1. Tính tiền điện sinh hoạt, công suất tiêu thụ, công suất nguồn và hiệu suất (Mức độ NB, TH).** Dấu hiệu nhận biết: tính $\mathcal{P}_{\text{nguồn}} = \mathcal{E} I$, $\mathcal{P}_{\text{ngoài}} = U I = I^2 R_N$, hiệu suất $H = \frac{U}{\mathcal{E}} = \frac{R_N}{R_N + r}$, và tính tiền điện theo đơn vị $\text{kWh}$.
- **Dạng 3.2. Bài toán cực trị công suất khi thay đổi biến trở $R$ (Mức độ VD, VDC).** Dấu hiệu nhận biết: điều chỉnh biến trở $R$ để công suất mạch ngoài (hoặc công suất trên riêng $R$) đạt cực đại (áp dụng bất đẳng thức Cauchy ra $R_N = r$ hoặc $R = R_0 + r$), và hai giá trị $R_1, R_2$ cho cùng một công suất mạch ngoài thỏa định lí Viète $R_1 R_2 = r^2$ (hoặc $(R_0 + r)^2$).

### Dạng 4. Thực hành đo suất điện động và điện trở trong qua đồ thị $(U - I)$

- **Dạng 4.1. Đọc $\mathcal{E}$ và $r$ từ đồ thị thẳng $U = \mathcal{E} - I r$ hoặc $\frac{1}{I} = \frac{1}{\mathcal{E}}R + \frac{r}{\mathcal{E}}$ (Mức độ TH, VD).** Dấu hiệu nhận biết: cho bảng số liệu hoặc đường thẳng đi xuống trên hệ trục $(U - I)$, giao điểm trục tung ($I = 0$) là $\mathcal{E}$, trị tuyệt đối hệ số góc là $r$, giao điểm trục hoành ($U = 0$) là dòng đoản mạch $I_{\text{đm}} = \frac{\mathcal{E}}{r}$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Cho mạch điện kín gồm nguồn điện có suất điện động $\mathcal{E} = 12\text{ V}$, điện trở trong $r = 1\text{ }\Omega$. Mạch ngoài gồm một điện trở cố định $R_0 = 2\text{ }\Omega$ mắc nối tiếp với một cụm song song gồm điện trở $R_1 = 6\text{ }\Omega$ và biến trở $R_x$. Tìm giá trị của biến trở $R_x$ để công suất tiêu thụ trên chính biến trở $R_x$ đạt cực đại và tính giá trị cực đại đó.

### Cách 1. Biến đổi đại số trực tiếp kết hợp bất đẳng thức Cauchy (AM-GM)

- **Các bước thực hiện:**
  Đặt $R_{\text{nt}} = R_0 + r = 3\text{ }\Omega$. Điện trở tương đương toàn mạch là $R_{\text{tm}} = 3 + \frac{6 R_x}{6 + R_x} = \frac{18 + 9 R_x}{6 + R_x}$.
  Dòng mạch chính: $I = \frac{\mathcal{E}}{R_{\text{tm}}} = \frac{12(6 + R_x)}{18 + 9 R_x} = \frac{4(6 + R_x)}{6 + 3 R_x}$.
  Hiệu điện thế hai đầu cụm song song (cũng là $U_x$):
$$U_x = I \cdot \frac{6 R_x}{6 + R_x} = \frac{24 R_x}{6 + 3 R_x} = \frac{8 R_x}{2 + R_x}$$
  Công suất tiêu thụ trên biến trở $R_x$:
$$\mathcal{P}_x = \frac{U_x^2}{R_x} = \frac{64 R_x}{(2 + R_x)^2} = \frac{64}{\left(\frac{2}{\sqrt{R_x}} + \sqrt{R_x}\right)^2}$$
  Theo bất đẳng thức Cauchy cho mẫu số: $\frac{2}{\sqrt{R_x}} + \sqrt{R_x} \ge 2\sqrt{2}$, dấu bằng xảy ra khi $\frac{2}{\sqrt{R_x}} = \sqrt{R_x} \Rightarrow R_x = 2\text{ }\Omega$.
  Công suất cực đại: $\mathcal{P}_{x\max} = \frac{64}{(2\sqrt{2})^2} = 8\text{ W}$.
- **Khi nào dùng:** Khi trình bày bài tự luận học sinh giỏi hoặc lớp 11 chuẩn SGK không cần kiến thức mở rộng ngoài chương trình.
- **Ưu điểm:** Hoàn toàn dùng kiến thức sơ cấp, an toàn khi chấm thi tự luận.
- **Giới hạn dễ sai:** Biểu thức phân thức rất dài khi mạch có 4 đến 5 điện trở, dễ sai dấu hoặc rút gọn nhầm giữa chừng.

### Cách 2. Định lí nguồn tương đương Thévenin (biến toàn bộ phần còn lại thành một nguồn duy nhất)

- **Các bước thực hiện:** Tách biến trở $R_x$ ra khỏi hai đầu $A, B$. Phần mạch còn lại gồm nguồn $(\mathcal{E} = 12\text{ V}, r = 1\text{ }\Omega)$, $R_0 = 2\text{ }\Omega$ và $R_1 = 6\text{ }\Omega$ hoàn toàn tương đương với một nguồn điện duy nhất $(\mathcal{E}_{\text{th}}, r_{\text{th}})$:
  - Suất điện động hở mạch $U_{AB}$ (khi tháo $R_x$): mạch chỉ còn $R_0$ nối tiếp $R_1$ nối nguồn, nên $\mathcal{E}_{\text{th}} = \mathcal{E} \cdot \frac{R_1}{R_1 + R_0 + r} = 12 \cdot \frac{6}{6 + 2 + 1} = 8\text{ V}$.
  - Điện trở trong tương đương $r_{\text{th}}$ (ngắn mạch nguồn lí tưởng $\mathcal{E}$, nhìn từ $A, B$ thấy $R_1$ song song với $(R_0 + r)$): $r_{\text{th}} = \frac{R_1 (R_0 + r)}{R_1 + R_0 + r} = \frac{6 \cdot 3}{6 + 3} = 2\text{ }\Omega$.
  Bây giờ $R_x$ mắc trực tiếp vào nguồn đơn $(\mathcal{E}_{\text{th}} = 8\text{ V}, r_{\text{th}} = 2\text{ }\Omega)$! Công suất trên $R_x$ cực đại ngay khi:
$$R_x = r_{\text{th}} = 2\text{ }\Omega, \qquad \mathcal{P}_{x\max} = \frac{\mathcal{E}_{\text{th}}^2}{4 r_{\text{th}}} = \frac{8^2}{4 \cdot 2} = 8\text{ W}$$
- **Khi nào dùng:** Mọi bài toán cực trị công suất trên một điện trở nhánh bất kì trong mạch hỗn hợp phức tạp ở đề thi trắc nghiệm, ĐGNL và HSG.
- **Ưu điểm:** Rút bài toán 10 dòng biến đổi đại số xuống 3 dòng tính nhẩm, giảm gần như bằng 0 rủi ro tính sai phân thức.
- **Giới hạn dễ sai:** Khi tính $r_{\text{th}}$, học sinh hay quên chập nguồn lí tưởng ($\mathcal{E} = 0$) và giữ lại điện trở trong $r$, dẫn đến ghép nhầm $R_1$ nối tiếp thay vì song song với $(R_0 + r)$.

### Cách 3. Kiểm chứng số bằng chế độ `TABLE` trên Casio

- **Các bước thực hiện:** Sau khi lập được hàm $f(X) = \frac{64X}{(2 + X)^2}$, vào `TABLE` chạy $X$ từ $0,5$ đến $5$ với bước $0,5$ để nhìn ngay đỉnh cực đại rơi đúng vào $X = 2$ tại giá trị $8$, xác nhận không bị nhầm hệ số.
- **Khi nào dùng:** Kiểm tra lại đáp số cho Phần III Trả lời ngắn chỉ mất 15 giây.

## 4. Các bẫy đề thi kinh điển

1. **Đọc nhầm trục trên đồ thị vôn-ampe $(I-U)$ và $(U-I)$.** Nếu trục tung là $I$ và trục hoành là $U$, đường nào dốc hơn có điện trở NHỎ hơn ($\tan\alpha = \frac{I}{U} = \frac{1}{R}$). Nếu đề đảo ngược trục tung là $U$ và trục hoành là $I$, đường dốc hơn mới có điện trở LỚN hơn ($\tan\alpha = R$). Đây là bẫy nhìn nhanh cực hiểm!
2. **Nhầm hiệu điện thế mạch ngoài $U$ với suất điện động $\mathcal{E}$.** Vôn kế mắc vào hai cực của nguồn khi mạch đang đóng chỉ đo $U = \mathcal{E} - Ir < \mathcal{E}$, chỉ khi mạch ngoài hở ($I = 0$) thì vôn kế lí tưởng mới chỉ đúng $\mathcal{E}$.
3. **Bẫy chiều thay đổi của biến trở khi có nhiệt điện trở NTC.** Khi nhiệt độ tăng, điện trở của dây kim loại tăng, nhưng điện trở của nhiệt điện trở NTC (chất bán dẫn) lại GIẢM mạnh. Đề Phần II Đúng/Sai rất hay khai thác mạch cảnh báo cháy dùng NTC nối tiếp với điện trở cố định và hỏi hiệu điện thế trên NTC tăng hay giảm khi nhiệt độ phòng tăng (khi $T$ tăng $\to R_{\text{NTC}}$ giảm $\to I$ tăng $\to U_{R_0}$ tăng và $U_{\text{NTC}}$ giảm!).
4. **Dùng công thức $\mathcal{P}_{\max} = \frac{\mathcal{E}^2}{4r}$ khi mạch ngoài có thêm điện trở nối tiếp $R_0 > r$.** Nếu mạch ngoài gồm $R_0$ nối tiếp biến trở $R_x$ và đề hỏi công suất CẢ MẠCH NGOÀI cực đại, điều kiện là $R_0 + R_x = r$. Nếu $R_0 > r$ sẵn rồi thì hàm công suất nghịch biến với $R_x \ge 0$, nên cực đại đạt tại biên $R_x = 0$ chứ không dùng dấu bằng Cauchy được!
5. **Quên đổi tiết diện dây từ $\text{mm}^2$ sang $\text{m}^2$ trong công thức $I = Snve$ và $R = \rho\frac{l}{S}$.** $1\text{ mm}^2 = 10^{-6}\text{ m}^2$, học sinh rất hay đổi nhầm thành $10^{-3}\text{ m}^2$ (lệch $1000$ lần).
6. **Lắp ngược cực một pin trong bộ nguồn nối tiếp.** Nếu 4 pin giống nhau mắc nối tiếp nhưng 1 pin mắc ngược, suất điện động bộ nguồn là $(3 - 1)\mathcal{E} = 2\mathcal{E}$ (giảm $2\mathcal{E}$, không phải giảm $1\mathcal{E}$!), còn điện trở trong bộ nguồn vẫn là $4r$ (không trừ $r$).
7. **Bẫy đoản mạch và hiệu suất nguồn tại công suất cực đại.** Khi mạch ngoài đạt công suất cực đại ($R_N = r$), hiệu suất của nguồn điện chỉ là $H = \frac{r}{r + r} = 50\%$, KHÔNG phải $100\%$. Nhiều câu Đúng/Sai gài bẫy rằng công suất cực đại ứng với hiệu suất cao nhất.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Quy trình vẽ lại mạch điện (Redrawing Circuit) bằng phương pháp đánh dấu tên nút cùng điện thế.** Khi gặp mạch rối có dây nối tắt và ampe kế lí tưởng, tô cùng một màu cho mọi đoạn dây nối trực tiếp (không đi qua điện trở hay nguồn), gán cùng tên nút $A, B, C$ rồi trải thẳng mạch từ cực dương sang cực âm để nhìn ra ngay cấu trúc nối tiếp hay song song.
2. **Thẻ song sánh 4 linh kiện trên cùng hệ trục $(I-U)$.** Đặt 4 đồ thị mini cạnh nhau: Điện trở thuần (đường thẳng), Đèn sợi đốt (cong xuống về phía trục $U$), Nhiệt điện trở NTC ở 2 mức nhiệt độ, Quang điện trở LDR ở trạng thái sáng và tối.
3. **Sơ đồ 3 biểu đồ của bài thực hành đo $\mathcal{E}$ và $r$.** Bên trái là sơ đồ mạch thí nghiệm (pin, biến trở, điện trở bảo vệ $R_0$, ampe kế, vôn kế), ở giữa là bảng đo 5 cặp $(I_i, U_i)$, bên phải là đồ thị đường thẳng $U = \mathcal{E} - I r$ chỉ rõ tung độ gốc $\mathcal{E}$ và độ dốc $-r$.
4. **Cầu nối thẳng sang Nhiệt học lớp 12.** Ghi chú rõ định luật Joule-Lenz $Q = UIt = I^2 R t$ chính là nguồn cấp nhiệt chuẩn dùng trong nhiệt lượng kế điện ở Vật lí 12 Chương 1.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM đối chiếu công thức ghép nối tiếp và song song (điện trở so với tụ điện), bảng thông số linh kiện, alerts cảnh báo bẫy $R_0 > r$ và bẫy đảo trục đồ thị $(I-U)$.
- `StemMarkdownRenderer`: hỗ trợ đầy đủ `\Omega`, `\rho`, `\Delta q`, phân số, căn thức. Lưu ý cần bổ sung `\mathcal{E}` và `\mathcal{P}` như đã chỉ ra ở Lớp 10 Chương 4.
- `math-2d`: vẽ được đường thẳng $U = \mathcal{E} - Ir$ tĩnh và đường cong đèn sợi đốt nhưng không vẽ được sơ đồ mạch điện có ký hiệu chuẩn IEC.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-circuit` (P0, tối quan trọng cho toàn bộ phần Điện học 11 và Cảm ứng điện từ 12).** Vẽ sơ đồ mạch điện chuẩn ký hiệu quốc tế IEC (nguồn $(\mathcal{E}, r)$, điện trở, biến trở có con chạy, đèn, nhiệt điện trở NTC, tụ điện, khóa $K$, ampe kế $A$, vôn kế $V$), hỗ trợ chế độ tô màu các nút đồng thế (equipotential nodes) và hiển thị mũi tên chiều dòng điện từng nhánh.

```physics-circuit
{
  "nodes": [
    { "id": "P", "x": 0, "y": 1, "label": "+" },
    { "id": "A", "x": 2, "y": 1, "label": "A" },
    { "id": "B", "x": 4, "y": 1, "label": "B" },
    { "id": "N", "x": 0, "y": 3, "label": "-" }
  ],
  "components": [
    { "type": "source", "from": "N", "to": "P", "label": "\\mathcal{E} = 12\\text{ V}, r = 1\\,\\Omega" },
    { "type": "resistor", "from": "P", "to": "A", "label": "R_0 = 2\\,\\Omega" },
    { "type": "resistor", "from": "A", "to": "B", "branchOffset": -0.6, "label": "R_1 = 6\\,\\Omega" },
    { "type": "rheostat", "from": "A", "to": "B", "branchOffset": 0.6, "label": "R_x" },
    { "type": "wire", "from": "B", "to": "N" }
  ],
  "showCurrentArrows": true,
  "highlightNodeColors": false
}
```

2. **Khối MDC mới `::experiment-lab-card` (P0).** Dành cho bài thực hành bắt buộc đo suất điện động $\mathcal{E}$ và điện trở trong $r$ của pin điện hóa bằng 2 phương án mạch (vôn kế mắc hai cực nguồn so với vôn kế mắc hai đầu biến trở, phân tích sai số hệ thống do điện trở ampe kế và vôn kế không lí tưởng!).
3. **Khối MDC mới `::method-compare` (P0).** So sánh cách giải Cauchy đại số và cách giải nguồn tương đương Thévenin cho bài cực trị công suất $R_x$.
4. **Interactive Lab mới `ExperimentDataLabManipulative` (P1).** Cho phép học sinh kéo con chạy biến trở trên mạch ảo để ghi lại 5 cặp số liệu $(I, U)$, tự động chấm điểm lên đồ thị $(U - I)$ và kéo đường thẳng khớp để đọc ra $\mathcal{E}$ và $r$.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Bản chất dòng điện trong kim loại, công thức tốc độ trôi $I = Snve$, định nghĩa suất điện động và điện trở trong, đặc điểm cảm biến NTC/LDR, phân biệt năng lượng và công suất điện.
- **Nhóm B (TH, 5 câu).** Tính tốc độ trôi của electron trong dây đồng, đọc $R$ từ đồ thị $(I-U)$, giải mạch kín hỗn hợp 3 điện trở tìm $I, U, H$, tính tiền điện gia đình theo bậc thang đơn giản, xác định $\mathcal{E}$ và $r$ từ hai điểm trên đồ thị $(U - I)$.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Bài thực hành đo $\mathcal{E}$ và $r$ của pin cũ/pin mới có đồ thị $(U-I)$ kèm 4 nhận định (đọc $\mathcal{E}$, tính $r$, tính dòng đoản mạch, giải thích vai trò điện trở bảo vệ $R_0$); bài mạch phân áp dùng cảm biến nhiệt NTC hoặc quang điện trở LDR tự động bật đèn.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Cực trị công suất trên biến trở nhánh (dùng Cauchy hoặc Thévenin), bài toán mạch có tụ điện ổn định tìm điện tích tụ khi đóng/mở khóa $K$, bài toán hai giá trị $R_1, R_2$ cùng công suất mạch ngoài.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Kiến thức Chương 4 lớp 11 xuất hiện đều trong nhóm câu lớp 11 của đề thi THPT mới (đặc biệt bài mạch điện có đồ thị $U-I$ đo $\mathcal{E}, r$ và bài tính công suất nhiệt lượng) và kết hợp chặt với Chương 1 (nhiệt lượng kế điện $Q = \mathcal{P}t$) và Chương 3 Vật lí 12 (mạch khung dây có suất điện động cảm ứng và thanh dẫn trượt tạo dòng điện cảm ứng!).
- **ĐGNL HSA, V-ACT và TSA.** Rất ưa chuộng mạch cảm biến thực tế (NTC, LDR, cầu Wheatstone cảm biến lực), đọc đường cong $(I-U)$ phi tuyến của bóng đèn/diode và tính toán hóa đơn điện năng.

## 8. Những điểm có thể đang bỏ sót

1. **Vai trò của điện trở bảo vệ $R_0$ và hai kiểu mắc mạch đo $\mathcal{E}, r$ trong thí nghiệm thực tế.** Trong bài thực hành SGK mới, luôn có một điện trở bảo vệ $R_0$ mắc nối tiếp với biến trở để khi kéo biến trở về $0$ không gây đoản mạch hỏng pin và cháy ampe kế. Ngoài ra, nếu ampe kế có điện trở $R_A$ đáng kể mắc giữa pin và vôn kế, độ dốc đồ thị đo được là $r + R_A$ (sai số hệ thống dương). Điểm này rất hay xuất hiện trong câu Phần II Đúng/Sai thực nghiệm nhưng tài liệu luyện thi cũ thường bỏ sót.
2. **Định lí Kirchhoff và điện trở vôn kế thực trong các đề phân hóa cao.** Dù GDPT 2018 giữ mạch cơ bản, các đề HSG và TSA vẫn cho vôn kế có điện trở hữu hạn $R_V$ hoặc hai nguồn mắc đối nhau trên hai nhánh song song. Nên có một hộp mở rộng ngắn hướng dẫn quy tắc nút và quy tắc vòng cơ bản cho nhóm mục tiêu 9+.
3. **Liên kết an toàn điện gia đình với thực tế Việt Nam.** Học sinh cần hiểu bản chất đoản mạch, vì sao dây chảy cầu chì và aptomat (CB) cắt mạch khi dòng vượt định mức, và vì sao không được cắm nhiều thiết bị công suất lớn (bếp từ, ấm siêu tốc) vào cùng một ổ cắm kéo dài dây mảnh. Nội dung này vừa đúng định hướng phát triển năng lực GDPT 2018 vừa hay ra đề ĐGNL.
4. **Cẩn thận kí hiệu $\mathcal{E}$ (suất điện động) và $E$ (cường độ điện trường).** Chương 3 vừa học $E$ là cường độ điện trường ($\text{V/m}$), sang Chương 4 lại dùng $E$ cho suất điện động ($\text{V}$) ở một số sách. Trong toàn hệ thống Ahademy, nên dùng nhất quán $\mathcal{E}$ (hoặc ghi rõ kí hiệu kèm đơn vị $\text{V}$ và $\text{V/m}$) để không bao giờ lẫn lộn.
5. **Khả năng đọc sơ đồ mạch điện trên màn hình dọc điện thoại.** Các mạch cầu hoặc mạch 5 điện trở vẽ ngang dài dễ bị thu nhỏ chữ đến mức không đọc nổi chỉ số $R_1, R_2, R_3$ trên màn hình 375px. Khối `physics-circuit` cần hỗ trợ nhấn vào từng linh kiện để hiện tooltip giá trị và cho phép phóng to toàn màn hình.
