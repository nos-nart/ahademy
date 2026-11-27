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

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu vừa lật Chương 5 ra và thấy vừa có pin Galvani, vừa có bình điện phân, nơi thì Anode là cực âm, nơi lại thành cực dương, việc em thấy rối trí lúc đầu là rất bình thường. Tin vui là toàn bộ Chương 5 thực chất chỉ là **hai mặt đối ngược của cùng một đồng xu**, và chỉ cần nhớ đúng một quy tắc bất biến thì em sẽ không bao giờ bị đảo lộn giữa hai cực nữa.

Hãy hình dung câu chuyện điện hóa qua hai hình ảnh quen thuộc:

- **Pin điện hóa giống như một dòng thác tự chảy từ cao xuống thấp để quay tuabin phát điện.** Kim loại có thế điện cực chuẩn $E^\circ$ nhỏ hơn (như kẽm) đứng ở đỉnh thác, sẵn sàng nhường electron (quá trình oxi hóa) đẩy qua dây dẫn ngoài xuống cho ion có $E^\circ$ lớn hơn (như đồng) nhận lấy. Cầu muối nối hai cốc dung dịch giống như đường ống hồi giúp cân bằng điện tích để dòng điện không bị tắc nghẽn sau vài giây.
- **Điện phân giống như chiếc máy bơm điện cưỡng bức nước chảy ngược từ dưới thấp lên bể cao.** Nguồn điện một chiều bên ngoài ép electron chảy vào cực nối với cực âm của nguồn, bắt các ion dương phải xếp hàng nhận electron theo thứ tự từ ion dễ nhận nhất ($E^\circ$ lớn nhất) rồi mới đến nước bị khử sinh khí $H_2$.
- **Quy tắc bất biến không bao giờ đổi tên:** Dù ở pin điện hay bình điện phân, **Anode luôn xảy ra sự oxi hóa (nhường electron), Cathode luôn xảy ra sự khử (nhận electron)**. Chỉ có dấu `(+)` và `(-)` đổi chỗ vì trong pin điện, anode tự đẻ ra electron nên mang dấu âm `(-)`; còn trong bình điện phân, nguồn ngoài bơm electron vào cathode nên cathode mang dấu âm `(-)`.

Giữ vững quy tắc tên điện cực đó cùng thước đo thế điện cực chuẩn $E^\circ$, em sẽ thấy cả pin nhiên liệu, luyện nhôm, mạ điện lẫn đồ thị điện phân đều giải quyết rất mạch lạc.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dùng thước thế điện cực chuẩn $E^\circ$ (tại $25^\circ\text{C}$, $1\text{ bar}$, nồng độ $1\text{ M}$) làm trục xương sống cho cả Pin điện và Điện phân:

- **Kết nối tri thức (KNTT):** Trình bày cặp oxi hóa khử, điện cực hydrogen chuẩn (SHE), bảng $E^\circ$ rồi sang pin Galvani; phần điện phân tách rõ nóng chảy và dung dịch, nhấn mạnh tinh luyện đồng, sản xuất nhôm và mạ điện (thường dùng $F = 96500\text{ C/mol}$).
- **Chân trời sáng tạo (CTST):** Nêu rõ liên hệ nhiệt động học $\Delta_r G^\circ = -nFE^\circ$, mở rộng sâu về pin nhiên liệu và pin Li-ion; sắp xếp thứ tự điện phân theo đúng giá trị $E^\circ$ kèm sơ đồ điện phân $NaCl$ có màng ngăn xốp (dùng $F = 96485\text{ C/mol}$ và ghi chú làm tròn $96500$ tùy bài).
- **Cánh diều (CD):** Gắn với thí nghiệm lắp pin đơn giản (quả chanh/khoai tây nối lá $Zn$ và $Cu$); dùng sơ đồ chuyển động từng ion trong bình điện phân kèm bài toán tính điện năng tiêu thụ (kWh) và bề dày lớp mạ điện.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ bài tập dưới đây đều bắt đầu từ lý do sâu xa của quy luật điện hóa, rồi nâng dần từ bài tập khởi động đến bài toán đồ thị và công nghiệp mức thi thật. Em hãy tự thử phác thảo hướng đi trước khi mở xem phần phân tích chi tiết.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Thế điện cực chuẩn, quy tắc alpha và dự đoán phản ứng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Thế điện cực chuẩn $E^\circ_{Ox/Kh}$ đo mức độ "ham nhận electron" của dạng oxi hóa $Ox$ so với điện cực hydrogen chuẩn ($0{,}00\text{ V}$).
- $E^\circ$ **càng lớn** nghĩa là dạng oxi hóa $Ox$ **càng mạnh** (càng dễ hút electron), đồng thời dạng khử $Kh$ đi kèm **càng yếu** (càng khó nhường electron).
- Khi đặt cặp có $E^\circ$ nhỏ hơn (bên trái) cạnh cặp có $E^\circ$ lớn hơn (bên phải), dạng oxi hóa mạnh hơn (bên phải) tự nhiên sẽ lấy electron của dạng khử mạnh hơn (bên trái) để tạo thành dạng oxi hóa yếu hơn và dạng khử yếu hơn. Đó chính là toàn bộ bản chất của **quy tắc alpha ($\alpha$)** mà không cần học vẹt hình vẽ.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho thế điện cực chuẩn của ba cặp oxi hóa khử: $E^\circ_{Zn^{2+}/Zn} = -0{,}763\text{ V}$, $E^\circ_{Cu^{2+}/Cu} = +0{,}340\text{ V}$ và $E^\circ_{Ag^+/Ag} = +0{,}799\text{ V}$.
1. Sắp xếp các kim loại $Zn, Cu, Ag$ theo chiều tính khử tăng dần.
2. Viết phương trình ion rút gọn của phản ứng tự xảy ra ở điều kiện chuẩn giữa kim loại $Cu$ và dung dịch chứa $Ag^+$.

**Cùng nghĩ trước khi làm.** Hãy nhớ $E^\circ$ càng nhỏ thì dạng kim loại càng dễ nhường electron (tính khử càng mạnh)!

:::step-walkthrough
::step{number="1" title="So sánh giá trị $E^\circ$ để xếp chiều tính khử"}
Ta có $-0{,}763 < +0{,}340 < +0{,}799$. Vì tính khử của kim loại ngược chiều với $E^\circ$, chiều tăng dần tính khử là:
$$Ag < Cu < Zn.$$
::
::step{number="2" title="Áp dụng quy tắc alpha cho cặp $Cu^{2+}/Cu$ và $Ag^+/Ag$"}
Dạng oxi hóa mạnh hơn ($Ag^+$) oxi hóa được dạng khử mạnh hơn ($Cu$):
$$Cu(s) + 2Ag^+(aq) \to Cu^{2+}(aq) + 2Ag(s).$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho các giá trị thế điện cực chuẩn: $E^\circ_{Fe^{2+}/Fe} = -0{,}440\text{ V}$, $E^\circ_{Cu^{2+}/Cu} = +0{,}340\text{ V}$, $E^\circ_{Fe^{3+}/Fe^{2+}} = +0{,}771\text{ V}$, $E^\circ_{Ag^+/Ag} = +0{,}799\text{ V}$. Viết phương trình ion rút gọn xảy ra trong hai thí nghiệm sau:
1. Cho bột $Cu$ dư vào dung dịch $Fe_2(SO_4)_3$.
2. Cho dung dịch $Fe(NO_3)_2$ vào dung dịch $AgNO_3$ dư.

:::step-walkthrough
::step{number="1" title="Đặt 4 cặp lên trục $E^\circ$ để không bị đánh lừa vị trí của $Fe^{3+}/Fe^{2+}$"}
Thứ tự tăng dần $E^\circ$ là: $Fe^{2+}/Fe\ (-0{,}440) < Cu^{2+}/Cu\ (+0{,}340) < Fe^{3+}/Fe^{2+}\ (+0{,}771) < Ag^+/Ag\ (+0{,}799)$.
- Ở thí nghiệm 1: $Fe^{3+}$ mạnh hơn $Cu^{2+}$ nên oxi hóa được $Cu$, nhưng $Cu$ không khử được $Fe^{2+}$ về $Fe$:
$$Cu + 2Fe^{3+} \to Cu^{2+} + 2Fe^{2+}.$$
::
::step{number="2" title="Xử lí thí nghiệm $Fe^{2+}$ gặp $Ag^+$"}
Vì $E^\circ_{Ag^+/Ag} (+0{,}799\text{ V}) > E^\circ_{Fe^{3+}/Fe^{2+}} (+0{,}771\text{ V})$, ion $Ag^+$ đủ mạnh để đẩy $Fe^{2+}$ lên $Fe^{3+}$:
$$Fe^{2+} + Ag^+ \to Fe^{3+} + Ag\downarrow.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ghép ba kim loại $X, Y, Z$ (tạo ion $X^{2+}, Y^{2+}, Z^+$ trong dung dịch) thành các pin Galvani chuẩn. Pin $X-Y$ có sức điện động chuẩn $E^\circ_{\text{pin}} = 1{,}103\text{ V}$ với thanh $X$ đóng vai trò cực âm (anode); pin $Y-Z$ có $E^\circ_{\text{pin}} = 0{,}459\text{ V}$ với thanh $Y$ đóng vai trò cực âm. Biết $E^\circ_{Y^{2+}/Y} = +0{,}340\text{ V}$. Hãy xác định thế điện cực chuẩn của cặp $X^{2+}/X$, cặp $Z^+/Z$ và tính sức điện động chuẩn của pin $X-Z$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính lần lượt qua công thức $E^\circ_{\text{pin}} = E^\circ_{(+)} - E^\circ_{(-)}$"}
- Ở pin $X-Y$: cực âm là $X$, cực dương là $Y$, nên:
  $$1{,}103 = E^\circ_{Y^{2+}/Y} - E^\circ_{X^{2+}/X} \implies E^\circ_{X^{2+}/X} = 0{,}340 - 1{,}103 = \mathbf{-0{,}763\text{ V}}.$$
- Ở pin $Y-Z$: cực âm là $Y$, cực dương là $Z$, nên:
  $$0{,}459 = E^\circ_{Z^+/Z} - E^\circ_{Y^{2+}/Y} \implies E^\circ_{Z^+/Z} = 0{,}340 + 0{,}459 = \mathbf{+0{,}799\text{ V}}.$$
- Với pin $X-Z$: do $E^\circ(X) < E^\circ(Z)$, cực âm là $X$ và cực dương là $Z$, suy ra:
  $$E^\circ_{\text{pin}(X-Z)} = 0{,}799 - (-0{,}763) = \mathbf{1{,}562\text{ V}}.$$
::
::method-tab{title="Góc nhìn 2: Cộng khoảng cách trên thước thế điện cực"}
Trên thước số $E^\circ$, cực âm luôn nằm bên trái cực dương. Thứ tự từ trái sang phải là $X \to Y \to Z$. Khoảng cách giữa $X$ và $Z$ bằng tổng hai đoạn kề nhau:
$$E^\circ_{\text{pin}(X-Z)} = E^\circ_{\text{pin}(X-Y)} + E^\circ_{\text{pin}(Y-Z)} = 1{,}103 + 0{,}459 = 1{,}562\text{ V}.$$
Từ gốc $Y$ ($+0{,}340\text{ V}$), dịch sang trái $1{,}103\text{ V}$ ra $X$ ($-0{,}763\text{ V}$) và dịch sang phải $0{,}459\text{ V}$ ra $Z$ ($+0{,}799\text{ V}$).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Cấu tạo pin Galvani, cầu muối và pin nhiên liệu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong pin Galvani (như pin $Zn-Cu$):
1. **Electron chạy theo dây dẫn kim loại từ cực âm (anode) sang cực dương (cathode)**, tuyệt đối không bao giờ bơi qua dung dịch hay cầu muối.
2. Trong khi đó, ở cốc anode, các ion dương ($Zn^{2+}$) liên tục sinh ra làm dung dịch dư điện dương; còn ở cốc cathode, ion dương ($Cu^{2+}$) liên tục bị rút ra bám lên thanh đồng làm dung dịch dư điện âm. Để hai cốc không bị lệch điện tích và dừng phản ứng, **cầu muối** (chứa $KCl$ hoặc $KNO_3$) đưa **anion âm ($Cl^-, NO_3^-$) chạy vào cốc anode**, và đưa **cation dương ($K^+$) chạy vào cốc cathode** để trung hòa điện!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Thiết lập một pin Galvani chuẩn gồm điện cực $Zn$ nhúng trong $ZnSO_4\ 1\text{ M}$ và điện cực $Cu$ nhúng trong $CuSO_4\ 1\text{ M}$, nối bằng cầu muối chứa $KCl$ bão hòa (biết $E^\circ_{Zn^{2+}/Zn} = -0{,}763\text{ V}$, $E^\circ_{Cu^{2+}/Cu} = +0{,}340\text{ V}$).
1. Viết kí hiệu pin chuẩn và tính sức điện động chuẩn của pin.
2. Cho biết chiều di chuyển của electron trên dây dẫn và chiều di chuyển của ion $K^+$, $Cl^-$ trong cầu muối.

**Cùng nghĩ trước khi làm.** Hãy nhớ quy ước viết kí hiệu pin: bên trái là cực âm (anode bị oxi hóa), ở giữa là dấu hai gạch dọc `||` biểu diễn cầu muối, bên phải là cực dương (cathode bị khử).

:::step-walkthrough
::step{number="1" title="Viết kí hiệu pin và tính sức điện động chuẩn"}
Do $-0{,}763 < +0{,}340$, $Zn$ là anode (cực âm) và $Cu$ là cathode (cực dương).
Kí hiệu pin: $Zn(s) \mid Zn^{2+}(aq) \parallel Cu^{2+}(aq) \mid Cu(s)$.
Sức điện động chuẩn: $E^\circ_{\text{pin}} = 0{,}340 - (-0{,}763) = \mathbf{1{,}103\text{ V}}$.
::
::step{number="2" title="Xác định dòng electron và dòng ion cầu muối"}
- Trên dây dẫn ngoài: electron chạy từ thanh **$Zn$ (anode) sang thanh $Cu$ (cathode)**.
- Trong cầu muối: ion dương **$K^+$** di chuyển sang cốc chứa **$CuSO_4$ (cathode)** để bù lượng $Cu^{2+}$ mất đi; ion âm **$Cl^-$** di chuyển sang cốc chứa **$ZnSO_4$ (anode)** để cân bằng lượng $Zn^{2+}$ mới tan ra.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Sau một thời gian hoạt động, thấy khối lượng thanh kẽm (anode) trong pin $Zn-Cu$ ở Ví dụ 1 giảm đi $3{,}25\text{ gam}$. Tính số mol electron đã đi qua dây dẫn ngoài và khối lượng kim loại đồng bám thêm lên thanh đồng (cathode), giả sử toàn bộ đồng sinh ra đều bám hết lên thanh đồng.

:::step-walkthrough
::step{number="1" title="Tính số mol electron trao đổi từ độ giảm khối lượng anode"}
Ở anode: $Zn \to Zn^{2+} + 2e$.
$n_{Zn\text{ tan}} = \frac{3{,}25}{65} = 0{,}05\text{ mol} \implies n_e = 2 \times 0{,}05 = \mathbf{0{,}10\text{ mol}}$.
::
::step{number="2" title="Tính khối lượng đồng bám lên cathode"}
Ở cathode: $Cu^{2+} + 2e \to Cu$.
Với $n_e = 0{,}10\text{ mol}$, số mol $Cu$ bám lên là $\frac{0{,}10}{2} = 0{,}05\text{ mol}$, suy ra:
$$m_{Cu\text{ tăng}} = 0{,}05 \times 64 = \mathbf{3{,}20\text{ gam}}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một pin nhiên liệu hydrogen-oxygen sử dụng chất điện li acid hoạt động theo phản ứng tổng cộng $2H_2(g) + O_2(g) \to 2H_2O(l)$ có $\Delta_r H^\circ_{298} = -571{,}6\text{ kJ}$ và $E^\circ_{\text{pin}} = 1{,}23\text{ V}$.
1. Viết hai bán phản ứng tại anode và cathode của pin nhiên liệu này.
2. Để tạo ra $1{,}00\text{ kWh}$ điện năng ($1\text{ kWh} = 3600\text{ kJ}$) với hiệu suất chuyển hóa năng lượng thành điện năng là $60\%$ (tính theo $\Delta_r H^\circ_{298}$), cần tiêu thụ tối thiểu bao nhiêu gam khí $H_2$ và bao nhiêu lít khí $O_2$ ở điều kiện chuẩn ($25^\circ\text{C}$, $1\text{ bar}$)?

:::method-compare
::method-tab{title="Góc nhìn 1: Quy đổi năng lượng từ biến thiên enthalpy"}
- **Ý 1:**
  + Anode (-): $H_2(g) \to 2H^+(aq) + 2e$ (oxi hóa $H_2$).
  + Cathode (+): $O_2(g) + 4H^+(aq) + 4e \to 2H_2O(l)$ (khử $O_2$).
- **Ý 2:** Điện năng cần cung cấp là $A = 1{,}00 \times 3600 = 3600\text{ kJ}$.
  Vì hiệu suất chuyển hóa là $60\%$, tổng nhiệt lượng phản ứng hóa học phải giải phóng là:
  $$Q = \frac{3600}{0{,}60} = 6000\text{ kJ}.$$
  Theo phương trình, đốt $2\text{ mol } H_2$ và $1\text{ mol } O_2$ giải phóng $571{,}6\text{ kJ}$:
  + $n_{O_2} = \frac{6000}{571{,}6} \approx 10{,}497\text{ mol} \implies V_{O_2} = 10{,}497 \times 24{,}79 \approx \mathbf{260{,}2\text{ lít}}$.
  + $n_{H_2} = 2 \times 10{,}497 \approx 20{,}994\text{ mol} \implies m_{H_2} = 20{,}994 \times 2 \approx \mathbf{42{,}0\text{ gam}}$.
::
::method-tab{title="Góc nhìn 2: Đối chiếu tính thực tế và kiểm tra tỉ lệ 2:1"}
Mỗi mol $O_2$ ($24{,}79\text{ L}$) ứng với $2\text{ mol } H_2$ ($4\text{ g}$), tạo ra $571{,}6 \times 0{,}60 = 342{,}96\text{ kJ}$ điện năng hữu ích. Để đạt $3600\text{ kJ}$, số chu kỳ phản ứng là $\frac{3600}{342{,}96} \approx 10{,}497$, nhân ngay với $4\text{ g } H_2$ ra $41{,}99 \approx 42{,}0\text{ g}$ và nhân với $24{,}79\text{ L } O_2$ ra $260{,}2\text{ L}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Cơ chế điện phân và bài toán luyện nhôm, mạ điện" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi đặt một bình điện phân vào nguồn điện một chiều, em hãy tách riêng hai mặt trận độc lập:
- **Tại Cathode (cực âm `-`, nơi nhận electron):** Các cation kim loại xếp hàng chờ nhận electron theo đúng thứ tự **$E^\circ$ từ lớn xuống nhỏ**. Cation nào dễ nhận electron hơn ($Ag^+ > Fe^{3+} > Cu^{2+} > H^+ > Fe^{2+} > \dots$) thì được khử trước. Các ion nhóm IA, IIA và $Al^{3+}$ rất khó bị khử trong nước nên đứng yên nhường cho **nước bị khử** ($2H_2O + 2e \to H_2\uparrow + 2OH^-$).
- **Tại Anode (cực dương `+`, nơi nhường electron):** Nếu anode làm bằng kim loại không trơ (như thanh $Cu$ hoặc $Ag$ trong mạ điện, tinh luyện kim loại), chính thanh kim loại đó **dễ nhường electron nhất nên bị hòa tan** ($Cu \to Cu^{2+} + 2e$). Nếu anode làm bằng vật liệu trơ (graphite, Pt), thứ tự ưu tiên nhường electron là $I^- > Br^- > Cl^- > H_2O$ ($2H_2O \to O_2\uparrow + 4H^+ + 4e$); riêng $SO_4^{2-}$ và $NO_3^-$ không bị điện phân trong dung dịch nước.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** So sánh sản phẩm sinh ra ở hai điện cực và sự thay đổi pH của dung dịch khi điện phân dung dịch $CuSO_4$ trong hai trường hợp:
1. Dùng cả hai điện cực bằng graphite (điện cực trơ).
2. Dùng cathode bằng đồng tinh khiết và anode bằng đồng thô (tinh luyện đồng).

**Cùng nghĩ trước khi làm.** Sự khác biệt duy nhất nằm ở anode: khi anode bằng $Cu$, liệu nước có còn phải hy sinh nhường electron nữa không?

:::step-walkthrough
::step{number="1" title="Trường hợp điện cực trơ graphite"}
- Cathode (-): $Cu^{2+} + 2e \to Cu$.
- Anode (+): $SO_4^{2-}$ không điện phân, nên $2H_2O \to O_2\uparrow + 4H^+ + 4e$.
Do sinh ra $H^+$ ($H_2SO_4$), **pH của dung dịch giảm dần** và nồng độ $Cu^{2+}$ giảm.
::
::step{number="2" title="Trường hợp anode tan bằng đồng"}
- Cathode (-): $Cu^{2+} + 2e \to Cu$.
- Anode (+): $Cu \to Cu^{2+} + 2e$ (chính anode đồng tan ra, nước không bị oxi hóa!).
Lượng $Cu^{2+}$ sinh ra ở anode bằng đúng lượng $Cu^{2+}$ bám vào cathode, nên **nồng độ $CuSO_4$ và pH dung dịch hầu như không đổi**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Điện phân nóng chảy $Al_2O_3$ (hòa tan trong cryolite $Na_3AlF_6$ ở khoảng $900^\circ\text{C}$) với cường độ dòng điện $I = 19300\text{ A}$ trong thời gian $10\text{ giờ}$, hiệu suất dòng điện đạt $90\%$. Tính khối lượng nhôm (theo kg) thu được ở cathode (lấy $F = 96500\text{ C/mol}$, $Al = 27$).

:::step-walkthrough
::step{number="1" title="Tính số mol electron lý thuyết đi qua bình điện phân"}
Đổi thời gian sang giây: $t = 10 \times 3600 = 36000\text{ giây}$.
$$n_e = \frac{I \cdot t}{F} = \frac{19300 \times 36000}{96500} = 0{,}2 \times 36000 = 7200\text{ mol}.$$
::
::step{number="2" title="Tính khối lượng nhôm theo hiệu suất $90\%$"}
Tại cathode: $Al^{3+} + 3e \to Al$, nên $n_{Al} = \frac{7200}{3} \times 0{,}90 = 2160\text{ mol}$.
$$m_{Al} = 2160 \times 27 = 58320\text{ gam} = \mathbf{58{,}32\text{ kg}}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Để mạ một lớp bạc dày $0{,}02\text{ mm}$ phủ đều lên bề mặt một chiếc huy chương kim loại có tổng diện tích $S = 54\text{ cm}^2$, người ta tiến hành điện phân dung dịch $AgNO_3$ với cường độ dòng điện $I = 0{,}965\text{ A}$ (hiệu suất dòng điện $100\%$). Biết khối lượng riêng của bạc là $D = 10{,}5\text{ g/cm}^3$, $Ag = 108$, $F = 96500\text{ C/mol}$.
1. Huy chương phải nối vào cực nào của nguồn điện một chiều? Thanh bạc nguyên chất nối vào cực nào?
2. Tính thời gian điện phân cần thiết (theo giây và phút).

:::method-compare
::method-tab{title="Góc nhìn 1: Tính tuần tự qua thể tích lớp mạ và định luật Faraday"}
- **Ý 1:** Phải gắn chiếc huy chương vào **cực âm (cathode)** để ion $Ag^+$ nhận electron tạo lớp bạc bám lên bề mặt huy chương; gắn thanh bạc tinh khiết vào **cực dương (anode)** để bù lại lượng $Ag^+$ vào dung dịch.
- **Ý 2:** Đổi độ dày lớp mạ $d = 0{,}02\text{ mm} = 0{,}002\text{ cm}$.
  Thể tích bạc cần mạ: $V = S \cdot d = 54 \times 0{,}002 = 0{,}108\text{ cm}^3$.
  Khối lượng bạc cần mạ: $m_{Ag} = V \cdot D = 0{,}108 \times 10{,}5 = 1{,}134\text{ gam}$.
  Số mol bạc (bằng đúng $n_e$ vì $Ag^+ + 1e \to Ag$): $n_e = n_{Ag} = \frac{1{,}134}{108} = 0{,}0105\text{ mol}$.
  Thời gian điện phân:
  $$t = \frac{n_e \cdot F}{I} = \frac{0{,}0105 \times 96500}{0{,}965} = \mathbf{1050\text{ giây}} = \mathbf{17{,}5\text{ phút}}.$$
::
::method-tab{title="Góc nhìn 2: Dùng một biểu thức hợp nhất kiểm tra nhanh"}
Gộp toàn bộ dữ kiện vào công thức $t = \frac{S \cdot d \cdot D \cdot n \cdot F}{A \cdot I}$ (lưu ý đổi $d$ về $\text{cm}$ để khớp với $S$ tính bằng $\text{cm}^2$ và $D$ tính bằng $\text{g/cm}^3$):
$$t = \frac{54 \times 0{,}002 \times 10{,}5 \times 1 \times 96500}{108 \times 0{,}965} = 1050\text{ giây}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 4: Điện phân dung dịch hỗn hợp và đồ thị điện phân" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đồ thị điện phân thực chất không hề đáng sợ nếu em hiểu **độ dốc (hệ số góc)** của từng giai đoạn chỉ là số mol khí sinh ra trên mỗi $1\text{ mol}$ electron đi qua bình ($k = \frac{\Delta n_{\text{khí}}}{\Delta n_e}$):
- Giai đoạn 1 (cả $Cu^{2+}$ và $Cl^-$ cùng điện phân tạo $Cu + Cl_2$): $2e$ chỉ tạo $1\text{ mol } Cl_2 \implies \mathbf{k_1 = 0{,}5}$.
- Giai đoạn 2, nếu **$Cl^-$ hết trước** (chỉ anode điện phân $H_2O$ tạo $O_2$, cathode vẫn tạo $Cu$): $4e$ tạo $1\text{ mol } O_2 \implies \mathbf{k_{2A} = 0{,}25}$ (đồ thị **bẻ ngang thoải xuống**).
- Giai đoạn 2, nếu **$Cu^{2+}$ hết trước** (cathode điện phân $H_2O$ tạo $H_2$, anode vẫn tạo $Cl_2$): $2e$ tạo $1\text{ mol } H_2 + 1\text{ mol } Cl_2 = 2\text{ mol khí} \implies \mathbf{k_{2B} = 1{,}00}$ (đồ thị **dựng đứng dốc lên**).
- Giai đoạn 3 (cả hai cực điện phân $H_2O$ tạo $H_2 + O_2$): $4e$ tạo $2\text{ mol } H_2 + 1\text{ mol } O_2 = 3\text{ mol khí} \implies \mathbf{k_3 = 0{,}75}$.

Chỉ cần liếc mắt xem đoạn giữa thoải xuống hay dốc lên là em biết ngay ion nào hết trước mà không cần đoán mò!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Điện phân $200\text{ mL}$ dung dịch $CuSO_4\ 1\text{ M}$ với điện cực trơ, cường độ dòng điện $I = 9{,}65\text{ A}$ trong thời gian $2000\text{ giây}$ ($F = 96500\text{ C/mol}$). Tính khối lượng kim loại bám ở cathode và thể tích khí (đkc, $25^\circ\text{C}$, $1\text{ bar}$) thoát ra ở anode.

**Cùng nghĩ trước khi làm.** Luôn kiểm tra xem tổng số mol electron đi qua có vượt quá $2n_{Cu^{2+}}$ hay không để biết cực âm đã sinh khí $H_2$ chưa.

:::step-walkthrough
::step{number="1" title="Tính số mol electron và so sánh với $Cu^{2+}$"}
$n_e = \frac{9{,}65 \times 2000}{96500} = 0{,}20\text{ mol}$.
Số mol $Cu^{2+}$ ban đầu là $0{,}20 \times 1 = 0{,}20\text{ mol}$ (cần tới $0{,}40\text{ mol } e$ mới hết), nên $Cu^{2+}$ còn dư, cathode chưa có khí $H_2$.
::
::step{number="2" title="Tính sản phẩm tại hai điện cực"}
- Cathode: $n_{Cu} = \frac{0{,}20}{2} = 0{,}10\text{ mol} \implies m_{Cu} = 0{,}10 \times 64 = \mathbf{6{,}4\text{ gam}}$.
- Anode ($2H_2O \to O_2 + 4H^+ + 4e$): $n_{O_2} = \frac{0{,}20}{4} = 0{,}05\text{ mol} \implies V_{O_2} = 0{,}05 \times 24{,}79 = \mathbf{1{,}2395\text{ lít}}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Điện phân $200\text{ mL}$ dung dịch chứa $Cu(NO_3)_2\ 1{,}0\text{ M}$ ($0{,}20\text{ mol}$) và $NaCl\ 1{,}0\text{ M}$ ($0{,}20\text{ mol}$) bằng điện cực trơ, màng ngăn xốp với $I = 5\text{ A}$ trong $5790\text{ giây}$ ($F = 96500$).
1. Tính tổng thể tích khí thoát ra ở cả hai cực (đkc) và độ giảm khối lượng dung dịch.
2. Cho thanh $Fe$ dư vào dung dịch thu được sau điện phân đến phản ứng hoàn toàn. Tính khối lượng thanh sắt thay đổi và số mol khí $NO$ (sản phẩm khử duy nhất của $N^{+5}$) thoát ra.

:::step-walkthrough
::step{number="1" title="Theo dõi hai bán phản ứng đến mốc $n_e = 0{,}30\text{ mol}$"}
$n_e = \frac{5 \times 5790}{96500} = 0{,}30\text{ mol}$.
- Cathode (-): $Cu^{2+}$ cần $0{,}40\text{ mol } e$ mới hết, nên $Cu^{2+}$ chỉ mới phản ứng $0{,}15\text{ mol}$ tạo $0{,}15\text{ mol } Cu$ ($9{,}6\text{ g}$), còn dư $0{,}05\text{ mol } Cu^{2+}$.
- Anode (+): $0{,}20\text{ mol } Cl^-$ hết trước nhường $0{,}20\text{ mol } e$ tạo $0{,}10\text{ mol } Cl_2$ ($7{,}1\text{ g}$); còn $0{,}10\text{ mol } e$ do nước nhường tạo $0{,}025\text{ mol } O_2$ ($0{,}8\text{ g}$) và **$0{,}10\text{ mol } H^+$**.
Tổng thể tích khí: $(0{,}10 + 0{,}025) \times 24{,}79 = \mathbf{3{,}09875\text{ lít}}$.
Độ giảm khối lượng dung dịch: $\Delta m_{\text{dd}} = 9{,}6 + 7{,}1 + 0{,}8 = \mathbf{17{,}5\text{ gam}}$.
::
::step{number="2" title="Cho thanh $Fe$ dư tác dụng với dung dịch sau điện phân"}
Dung dịch sau điện phân chứa $0{,}05\text{ mol } Cu^{2+}$, $0{,}10\text{ mol } H^+$ và $0{,}40\text{ mol } NO_3^-$.
Vì $Fe$ dùng dư nên toàn bộ sắt chỉ dừng ở $Fe^{2+}$:
- $3Fe + 8H^+ + 2NO_3^- \to 3Fe^{2+} + 2NO\uparrow + 4H_2O$: hết $0{,}10\text{ mol } H^+$ tạo **$0{,}025\text{ mol } NO$**, làm tan $0{,}0375\text{ mol } Fe$ ($2{,}1\text{ g}$).
- $Fe + Cu^{2+} \to Fe^{2+} + Cu$: tan $0{,}05\text{ mol } Fe$ ($2{,}8\text{ g}$) và bám lên thanh sắt $0{,}05\text{ mol } Cu$ ($3{,}2\text{ g}$).
Độ biến thiên khối lượng thanh sắt: $\Delta m = +3{,}2 - (2{,}1 + 2{,}8) = -1{,}7\text{ gam}$, tức thanh sắt **giảm $1{,}7\text{ gam}$**.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Điện phân dung dịch chứa $x\text{ mol } CuSO_4$ và $y\text{ mol } NaCl$ bằng điện cực trơ, màng ngăn xốp với cường độ dòng điện không đổi $I = 5\text{ A}$. Sự phụ thuộc của tổng số mol khí thoát ra ở cả hai điện cực ($n_{\text{khí}}$) theo thời gian $t$ (giây) có các mốc gãy khúc như sau:
- Từ $t = 0$ đến $t = t_1$: tổng số mol khí tăng đều từ $0$ đến $0{,}10\text{ mol}$.
- Từ $t = t_1$ đến $t = t_2$: tổng số mol khí tăng từ $0{,}10\text{ mol}$ lên $0{,}15\text{ mol}$, biết $t_2 - t_1 = 3860\text{ giây}$.
- Từ $t_2$ đến $t_3 = t_2 + 1930\text{ giây}$: tổng số mol khí tăng từ $0{,}15\text{ mol}$ lên $0{,}225\text{ mol}$.
Tìm giá trị của $x$, $y$ và thời điểm $t_1$ ($F = 96500\text{ C/mol}$).

:::method-compare
::method-tab{title="Góc nhìn 1: Xác định hệ số góc từng đoạn đồ thị"}
- Từ $t_1$ đến $t_2$: $\Delta n_e = \frac{5 \times 3860}{96500} = 0{,}20\text{ mol}$, $\Delta n_{\text{khí}} = 0{,}05\text{ mol} \implies k_2 = \frac{0{,}05}{0{,}20} = \mathbf{0{,}25}$. Vì $k_2 = 0{,}25$, chắc chắn $Cl^-$ đã hết trước tại $t_1$ và đoạn này đang điện phân tạo $Cu + O_2$!
- Kiểm tra đoạn $t_2 \to t_3$: $\Delta n_e = \frac{5 \times 1930}{96500} = 0{,}10\text{ mol}$, $\Delta n_{\text{khí}} = 0{,}225 - 0{,}15 = 0{,}075\text{ mol} \implies k_3 = 0{,}75$ (cả hai cực điện phân $H_2O$ sau khi $Cu^{2+}$ hết tại $t_2$).
- Từ đoạn 1 ($0 \to t_1$, chỉ tạo $Cl_2$): $n_{Cl_2} = 0{,}10\text{ mol} \implies y = n_{NaCl} = 2(0{,}10) = \mathbf{0{,}20\text{ mol}}$, và $n_{e(1)} = 0{,}20\text{ mol} \implies t_1 = \frac{0{,}20 \times 96500}{5} = \mathbf{3860\text{ giây}}$.
- Tại $t_2$, tổng $n_e = 0{,}20 + 0{,}20 = 0{,}40\text{ mol} \implies x = n_{CuSO_4} = \frac{0{,}40}{2} = \mathbf{0{,}20\text{ mol}}$.
::
::method-tab{title="Góc nhìn 2: Tách hai bán phản ứng theo trục $n_e$"}
Viết công thức khí tổng hợp tại mọi điểm $n_e$ sau khi hết $Cl^-$ ($n_e \ge y$) và hết $Cu^{2+}$ ($n_e \ge 2x$):
- Ở anode: $n_{Cl_2} = \frac{y}{2}$ và $n_{O_2} = \frac{n_e - y}{4}$.
- Ở cathode (từ sau $t_2$): $n_{H_2} = \frac{n_e - 2x}{2}$.
Vì $Cl^-$ hết tại $t_1$ khi mới tạo $0{,}10\text{ mol } Cl_2$, suy ra ngay $y = 0{,}20\text{ mol}$ và $n_e(t_1) = 0{,}20\text{ mol} \implies t_1 = 3860\text{ s}$.
Tại $t_2$, $n_e = 0{,}20 + 0{,}20 = 0{,}40\text{ mol}$ vừa hết $Cu^{2+}$, nên $2x = 0{,}40 \implies x = 0{,}20\text{ mol}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Ở Chương 5, chỉ cần nhầm một dấu cực âm/dương hoặc quên đổi phút sang giây là toàn bộ câu trả lời bị đảo ngược. Em hãy giữ sẵn 4 chốt kiểm tra nhanh này.

::trap-alert{title="Vướng 1: Đảo dấu điện cực giữa Pin điện và Bình điện phân"}
Trong **pin điện**, Anode là cực âm `(-)` và Cathode là cực dương `(+)`. Trong **bình điện phân**, Anode lại là cực dương `(+)` và Cathode là cực âm `(-)`. Khi đọc đề Phần II Đúng/Sai, hãy gạch chân ngay cụm từ xem đề đang nói **pin điện** hay **bình điện phân** trước khi xét xem câu "sự khử xảy ra ở cực âm" là Đúng hay Sai!
::

::trap-alert{title="Vướng 2: Quên tính dương của $E^\circ_{\text{pin}}$ và nhầm anode tan bằng $Cu$"}
- Khi tính $E^\circ_{\text{pin}} = E^\circ_{\text{cathode}} - E^\circ_{\text{anode}}$, nếu gặp thế điện cực âm như $E^\circ_{Zn^{2+}/Zn} = -0{,}763\text{ V}$, nhớ giữ đúng hai dấu trừ: $0{,}340 - (-0{,}763) = +1{,}103\text{ V}$. Sức điện động của một pin hoạt động luôn phải **dương**.
- Khi điện phân dung dịch $CuSO_4$ bằng **anode bằng đồng** (anode tan), $Cu$ tan ra bù đúng lượng $Cu$ bám vào cathode, nên **không có khí $O_2$** và **pH dung dịch không đổi**. Đừng dùng nhầm kết quả của điện cực trơ!
::

::trap-alert{title="Vướng 3: Nhầm khí anode khi điện phân nóng chảy $Al_2O_3$ và phân biệt màng ngăn $NaCl$"}
- Điện phân nóng chảy $Al_2O_3$ ở $900^\circ\text{C}$ dùng anode than chì (carbon): khí $O_2$ sinh ra lập tức đốt cháy một phần cực dương thành hỗn hợp **$CO_2$, $CO$ và $O_2$ dư**, làm anode bị mòn và phải thay thế định kỳ.
- Điện phân dung dịch $NaCl$ **có màng ngăn** sinh $NaOH + H_2 + Cl_2$, còn **không màng ngăn** thì $Cl_2$ phản ứng với $NaOH$ tạo nước Javel ($NaCl + NaClO$) nên khí thoát ra chỉ còn $H_2$!
::

::trap-alert{title="Vướng 4: Quên đổi thời gian sang giây, lệch $F$ ($96500$ vs $96485$) và sai độ giảm dung dịch"}
- Trong công thức $n_e = \frac{It}{F}$, thời gian $t$ bắt buộc đổi sang **giây**, và đọc kỹ xem đề cho $F = 96500$ hay $96485\text{ C/mol}$.
- Độ giảm khối lượng dung dịch điện phân là tổng khối lượng **chất tách khỏi dung dịch** gồm kim loại bám cathode cộng **tất cả khí thoát ra ở cả 2 cực** ($\Delta m_{\text{dd}} = m_{\text{KL}} + m_{\text{khí}}$), không phải khối lượng muối bị điện phân!
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng và hệ thống luyện tập Chương 5:

### Mẫu trình bày nội dung tối ưu cho chủ đề này (Content Patterns)

1. **Bảng đối chiếu 2 cột vàng "Pin Galvani vs Bình điện phân" (Dual-Column Mirror Table):** So sánh song song 7 thuộc tính (chiều chuyển hóa năng lượng, dấu anode, dấu cathode, phản ứng tại anode, phản ứng tại cathode, tự xảy ra vs cưỡng bức, vai trò cầu muối vs màng ngăn).
2. **Thước thế điện cực chuẩn $E^\circ$ trực quan (Interactive Standard Potential Ruler):** Từ $-3{,}04\text{ V}$ qua $0{,}00\text{ V}$ đến $+1{,}50\text{ V}$, đánh dấu nổi vị trí đặc biệt của cặp $Fe^{3+}/Fe^{2+}$ ($+0{,}771\text{ V}$) nằm giữa $Cu^{2+}/Cu$ ($+0{,}340\text{ V}$) và $Ag^+/Ag$ ($+0{,}799\text{ V}$).
3. **Bản đồ 4 hệ số góc đồ thị điện phân (Electrolysis Slope Cheat Sheet):** Đối chiếu trực quan $k = 0{,}5; 0{,}25; 1{,}00; 0{,}75$ kèm hai nhánh kịch bản ($Cl^-$ hết trước vs $Cu^{2+}$ hết trước).
4. **Hộp sơ đồ 2 cực song song cho bài tập Faraday (Two-Electrode Ledger) và thẻ công nghiệp:** Luyện nhôm Hall-Heroult, Tinh luyện đồng và Mạ điện.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (GFM Tables, 5 hộp alert callout), `ParameterSandboxManipulative` (trực quan hóa lượng kim loại bám theo $I$ và $t$ trong giai đoạn 1), `LogicTileSorterManipulative` (kéo thả phân loại ion bị điện phân trước $H_2O$ và không bị điện phân), và `StemMarkdownRenderer` (viết kí hiệu pin $Zn(s) \mid Zn^{2+}(aq) \parallel Cu^{2+}(aq) \mid Cu(s)$).
- **Cần nâng cấp `StemMarkdownRenderer` và `math-2d` (Ưu tiên P0):**
  - Thêm `\ce{...}` và mũi tên điều kiện `\xrightarrow{\text{đpnc}}`, `\xrightarrow[\text{cmn}]{\text{đpdd}}`.
  - Nâng cấp `math-2d` hỗ trợ đồ thị gấp khúc nhiều đoạn (`piecewiseSegments`), nhãn trục (`xAxisLabel`, `yAxisLabel`), đường gióng (`dropLines`) và nhãn hệ số góc trên từng đoạn.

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

- **Khối mới đề xuất (`electrochem-cell` fence, `redox-potential-scale` fence):**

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

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài chủ đạo của Chương 5 | Tỉ trọng ước tính | Đặc thù đề thi cần chú ý |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I: Tính $E^\circ_{\text{pin}}$, quy tắc alpha, sản phẩm điện phân, pin thực tế. Phần II: Thí nghiệm lắp pin Galvani (chiều electron, cầu muối, khối lượng điện cực) hoặc điện phân $CuSO_4/NaCl$/mạ điện. Phần III: Tính $E^\circ$, thời gian mạ, sản lượng $Al$, điện năng kWh, đồ thị điện phân. | 15% đến 18% (tỉ trọng cao nhất khối Vô cơ và Hóa lí 12) | Trọng tâm lớn vào tính $E^\circ_{\text{pin}}$, pin thực tế (pin nhiên liệu, acquy chì, Li-ion) và điện phân gắn số liệu công nghiệp. |
| ĐGNL ĐHQG Hà Nội (HSA) | Đọc hiểu số liệu pin nhiên liệu hydrogen, hiệu suất chuyển hóa năng lượng, luyện nhôm Hall-Heroult và mạ điện. | 2 đến 3 câu | Hay tích hợp Hóa 10 ($\Delta_r H^\circ_{298}$) và Vật lí 11 ($A = UIt$, $Q = It$) trong cùng bài toán. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Thí nghiệm điện phân đo pH theo thời gian, công nghệ pin Li-ion, tái chế pin xe điện và ảnh hưởng nồng độ đến thế điện cực. | 1 cụm 3 câu | Đòi hỏi suy luận từ bảng $E^\circ$ cho sẵn kể cả các cặp lạ ($MnO_4^-/Mn^{2+}$, $Cr_2O_7^{2-}/Cr^{3+}$). |
| ĐGTD ĐHBK Hà Nội (TSA) | Đọc hiểu đồ thị gấp khúc điện phân, kết hợp Faraday với công suất nguồn điện và suy luận $E^\circ$ từ vôn kế của 3 cặp kim loại ẩn danh. | 2 câu Tư duy Khoa học | Rất ưa chuộng đồ thị gấp khúc và kéo thả lắp sơ đồ pin Galvani / bình mạ điện. |

- **Khung sinh đề biến thể (Similar Exercises Engine):** (1) Ghép pin suy ngược $E^\circ$ của 4 kim loại ẩn danh; (2) Faraday gắn bối cảnh kỹ thuật (mạ bạc bề dày $d$, luyện $1$ tấn $Al$ tính kWh và lượng than chì anode bị cháy, tinh luyện đồng, nhà máy chlor-alkali); (3) Đồ thị điện phân 3 mức (đọc $t_1, t_2$, tính $\Delta m_{\text{dd}}$ trung gian, thả $Fe$ vào dung dịch sau điện phân sinh $NO$).

### Điểm mù kỹ thuật cần lưu ý

1. **Chưa chuẩn hóa cảnh báo về hằng số Faraday ($96500$ vs $96485\text{ C/mol}$) trong hệ thống chấm Phần III:** Luôn hiển thị rõ giá trị $F$ trong từng đề bài và kiểm tra độ nhạy làm tròn.
2. **Thiếu cầu nối liên môn trực tiếp với Vật lí 11 ($Q = It$, $A = UIt$, $1\text{ kWh} = 3{,}6 \times 10^6\text{ J}$):** Cần hộp nhắc nhanh 3 công thức điện học ngay đầu bài Điện phân cho học sinh khối B00.
3. **Bỏ sót bài toán ảnh hưởng định tính của nồng độ đến sức điện động pin (Le Chatelier):** Ví dụ pha loãng $Cu^{2+}$ ở cathode hay tăng nồng độ $Zn^{2+}$ ở anode đều làm giảm $E_{\text{pin}}$.
4. **Chưa mô phỏng hiện tượng rút cầu muối trong `electrochem-cell`:** Cần công tắc "Rút cầu muối" cho thấy kim vôn kế tụt về `0.00 V` để học sinh hiểu mạch kín điện hóa.
5. **Thiếu phân biệt sắc nét điện phân $NaCl$ có màng ngăn với không màng ngăn trong bài toán tính số mol khí thoát ra.**
6. **Chưa có trình kiểm tra tương thích độ dốc đồ thị điện phân cho CMS tác giả (Author Graph Validator):** Tự động sinh tọa độ các điểm gãy từ $(x, y, I, t_{\max})$ để đồ thị luôn hợp lệ vật lí.
