---
topicId: phys-12-ch4-nuclear-physics
subject: physics
grade: 12
chapterNumber: 4
title: Vật lí hạt nhân
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: very_high
  hocKy: high
  dgnl: high
estimatedStudyHours: 16
prerequisites:
  - phys-10-ch4-work-energy-power
  - phys-10-ch5-momentum
  - phys-11-ch2-waves
  - phys-11-ch3-electric-field
  - math-11-exponential-logarithmic-functions
unlocks:
  - uni-modern-physics-nuclear-engineering
---

# Chương 4: Vật lí hạt nhân

## 1. Bắt đầu nhẹ nhàng: Bí mật bên trong lõi nhỏ hơn nguyên tử hàng vạn lần

Khi nhìn thấy các công thức $\Delta m c^2$, chuỗi phân rã $\alpha, \beta^-, \beta^+, \gamma$ hay hàm mũ $2^{-t/T}$, nhiều bạn thường có cảm giác Chương 4 rất xa lạ vì ta không thể nhìn thấy hạt nhân bằng mắt thường. Nhưng tin vui là về mặt tính toán và logic, Vật lí hạt nhân lại là một trong những chương **dễ ghi điểm chắc chắn nhất** của Vật lí 12, vì mọi bài toán đều xoay quanh một vài nguyên tắc bảo toàn và sự bền vững cực kỳ mạch lạc.

Hãy giữ trong đầu đúng hai hình ảnh đơn giản sau để thấy mọi công thức tự động xếp hàng ngay ngắn:

- **Lực hạt nhân giống như "keo siêu dính tầm siêu ngắn":** Trong một hạt nhân nhỏ cỡ $10^{-15}\text{ m}$, hàng chục proton cùng mang điện dương đáng lẽ phải đẩy nhau vỡ tung vì lực Coulomb ở cự li gần. Thứ giữ chúng gắn chặt với các neutron thành một khối bền vững là **lực hạt nhân** (tương tác mạnh), chỉ bám ở tầm cực ngắn nhưng mạnh gấp hàng trăm lần lực đẩy điện. Vì các nucleon hút chặt lấy nhau như vậy, khối lượng của hạt nhân tạo thành luôn **nhỏ hơn** tổng khối lượng các proton và neutron đứng riêng rẽ một lượng gọi là độ hụt khối $\Delta m$; phần khối lượng hụt đi ấy chính là năng lượng liên kết $E_{\text{lk}} = \Delta m c^2$ đã giải phóng ra khi chúng ghép lại.
- **Năng lượng liên kết riêng $E_{\text{lkr}} = \frac{E_{\text{lk}}}{A}$ giống như "mức độ gắn kết trung bình của mỗi thành viên":** Hạt nhân cỡ trung bình quanh sắt $^{56}\text{Fe}$ là bền vững nhất. Vì vậy tự nhiên có hai con đường tỏa ra năng lượng khổng lồ để các hạt nhân khác tiến về vùng bền vững: ghép các hạt rất nhẹ (như hiđrô) thành hạt nặng hơn (**nhiệt hạch**) hoặc tách hạt rất nặng (như $^{235}\text{U}$) thành hai hạt trung bình (**phân hạch**). Riêng **phóng xạ** là sự tự phân rã ngẫu nhiên của hạt nhân kém bền, hoàn toàn không bị ảnh hưởng bởi nhiệt độ, áp suất hay phản ứng hóa học bên ngoài.

Những quy luật vi mô ấy đang phục vụ trực tiếp cho cuộc sống mỗi ngày: y học hạt nhân dùng đồng vị $^{131}\text{I}$ điều trị tuyến giáp, $^{99m}\text{Tc}$ chẩn đoán hình ảnh PET/CT, $^{60}\text{Co}$ xạ trị; khảo cổ học dùng cacbon $^{14}\text{C}$ ($T \approx 5730\text{ năm}$) định tuổi cổ vật; địa chất học dùng chuỗi $^{238}\text{U} \to {}^{206}\text{Pb}$ đo tuổi Trái Đất; còn nhà máy điện hạt nhân và Mặt Trời giải phóng năng lượng từ phân hạch và nhiệt hạch.

Một vài quy chuẩn kí hiệu mới của GDPT 2018 em cần nắm gọn ngay từ đầu:
- Kí hiệu hạt nhân $^{A}_{Z}\text{X}$: $Z$ là số proton, $A$ là số khối (tổng nucleon), $N = A - Z$ là số neutron; bán kính hạt nhân $R \approx 1{,}2 \cdot 10^{-15} A^{1/3}\text{ m}$.
- Đơn vị khối lượng nguyên tử chuẩn mới viết là **$\text{amu}$** (thay cho chữ $\text{u}$ cũ), với $1\text{ amu} \approx 1{,}66055 \cdot 10^{-27}\text{ kg} \approx 931{,}5\text{ MeV}/c^2$.
- Năng lượng hạt nhân thường tính theo $\text{MeV}$ ($1\text{ MeV} = 1{,}6 \cdot 10^{-13}\text{ J}$).
- Độ phóng xạ $H = \lambda N$ ($\lambda = \frac{\ln 2}{T}$) tính theo becơren ($\text{Bq} = \text{phân rã/s}$), liên hệ curi $1\text{ Ci} = 3{,}7 \cdot 10^{10}\text{ Bq}$. Khi tính $H$ theo $\text{Bq}$, chu kì bán rã $T$ bắt buộc đổi sang **giây**.
- Số hạt nhân trong $m$ (gam) chất có số khối $A$ là $N = \frac{m}{A} N_A$ với $N_A = 6{,}02 \cdot 10^{23}\text{ mol}^{-1}$.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều bám sát 4 mạch nội dung (Cấu trúc hạt nhân, Năng lượng liên kết và phản ứng hạt nhân, Phóng xạ, Công nghiệp và an toàn hạt nhân):

- **Kết nối tri thức với cuộc sống (KNTT):** Triển khai 5 bài trong Chương IV, đi sâu thí nghiệm tán xạ hạt $\alpha$ của Rutherford, công thức bán kính hạt nhân $R = 1{,}2 \cdot 10^{-15} A^{1/3}\text{ m}$, năng lượng liên kết, phóng xạ và an toàn phóng xạ.
- **Chân trời sáng tạo (CTST):** Gồm 4 bài lớn, nhấn mạnh phân biệt phản ứng hạt nhân kích thích với phân rã phóng xạ tự phát, cùng bảng đơn vị độ phóng xạ $\text{Bq}$ và $\text{Ci}$.
- **Cánh diều (CD):** Trình bày Chủ đề 4 gồm 3 bài lớn, dùng thống nhất đơn vị $\text{amu}$ và nhấn mạnh 3 nguyên tắc an toàn phóng xạ (giảm thời gian tiếp xúc, tăng khoảng cách, dùng vật liệu che chắn).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở bốn thẻ bài tập dưới đây, thay vì nhớ vẹt các dấu cộng trừ trong phản ứng hạt nhân hay phóng xạ, em sẽ thấy mọi công thức đều suy ra trực tiếp từ bảo toàn năng lượng, bảo toàn số khối/điện tích và quy luật giảm một nửa theo thời gian.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Cấu trúc hạt nhân, độ hụt khối và độ bền vững" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Khối lượng riêng của mọi hạt nhân đều gần như bằng nhau:** Vì bán kính hạt nhân tỉ lệ với $A^{1/3}$ ($R = 1{,}2 \cdot 10^{-15} A^{1/3}\text{ m}$), thể tích hình cầu của hạt nhân $V = \frac{4}{3}\pi R^3$ tỉ lệ thuận trực tiếp với số khối $A$. Khối lượng hạt nhân cũng tỉ lệ với $A$, nên tỉ số $\rho = \frac{m}{V}$ gần như là một hằng số cực lớn (khoảng $2{,}3 \cdot 10^{17}\text{ kg/m}^3$) cho mọi hạt nhân từ nhẹ đến nặng.
2. **Tại sao tổng $E_{\text{lk}}$ lớn chưa chắc bền vững hơn?** Một đội kéo co $200$ người tất nhiên có tổng lực nắm tay lớn hơn một đội $50$ người, nhưng muốn biết đội nào gắn kết chặt chẽ hơn phải chia bình quân cho từng thành viên. Tương tự, **năng lượng liên kết riêng** $E_{\text{lkr}} = \frac{E_{\text{lk}}}{A}$ mới là thước đo độ bền vững của hạt nhân.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính độ hụt khối, năng lượng liên kết và năng lượng liên kết riêng của hạt nhân $^{4}_{2}\text{He}$, biết khối lượng proton $m_p = 1{,}0073\text{ amu}$, khối lượng neutron $m_n = 1{,}0087\text{ amu}$, khối lượng hạt nhân heli $m_{\text{He}} = 4{,}0015\text{ amu}$ và $1\text{ amu} = 931{,}5\text{ MeV}/c^2$.

**Cùng nghĩ trước khi làm.** Hạt nhân $^{4}_{2}\text{He}$ chứa bao nhiêu proton và bao nhiêu neutron?

:::step-walkthrough
::step{number="1" title="Tính độ hụt khối $\Delta m$"}
Hạt nhân $^{4}_{2}\text{He}$ có $Z = 2$ proton và $N = 4 - 2 = 2$ neutron.
$$\Delta m = Z m_p + N m_n - m_{\text{He}} = 2(1{,}0073) + 2(1{,}0087) - 4{,}0015 = 0{,}0305\text{ amu}.$$
::
::step{number="2" title="Tính năng lượng liên kết và năng lượng liên kết riêng"}
$$E_{\text{lk}} = \Delta m c^2 = 0{,}0305 \cdot 931{,}5 \approx 28{,}41\text{ MeV}.$$
$$E_{\text{lkr}} = \frac{E_{\text{lk}}}{A} = \frac{28{,}41}{4} \approx 7{,}10\text{ MeV/nucleon}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.**
1) Tính số hạt nhân và tổng số neutron có trong $10\text{ g}$ nhôm nguyên chất $^{27}_{13}\text{Al}$ (lấy $N_A = 6{,}02 \cdot 10^{23}\text{ mol}^{-1}$).
2) Cho năng lượng liên kết của $^{4}_{2}\text{He}$, $^{56}_{26}\text{Fe}$ và $^{235}_{92}\text{U}$ lần lượt là $28{,}4\text{ MeV}$, $492{,}2\text{ MeV}$ và $1786\text{ MeV}$. Sắp xếp ba hạt nhân này theo thứ tự **tăng dần** độ bền vững.

:::step-walkthrough
::step{number="1" title="Đếm số hạt nhân và số neutron trong $10\text{ g}$ nhôm"}
Số hạt nhân nhôm:
$$N_{\text{Al}} = \frac{m}{A} N_A = \frac{10}{27} \cdot 6{,}02 \cdot 10^{23} \approx 2{,}23 \cdot 10^{23}\text{ hạt}.$$
Mỗi hạt nhân $^{27}_{13}\text{Al}$ chứa $27 - 13 = 14$ neutron, nên tổng số neutron trong $10\text{ g}$ nhôm là:
$$N_{\text{n}} = 14 \cdot N_{\text{Al}} \approx 3{,}12 \cdot 10^{24}\text{ neutron}.$$
::
::step{number="2" title="Tính $E_{\text{lkr}}$ để xếp thứ tự độ bền vững"}
- $^{4}_{2}\text{He}$: $E_{\text{lkr}} = \frac{28{,}4}{4} = 7{,}10\text{ MeV/nucleon}$.
- $^{235}_{92}\text{U}$: $E_{\text{lkr}} = \frac{1786}{235} \approx 7{,}60\text{ MeV/nucleon}$.
- $^{56}_{26}\text{Fe}$: $E_{\text{lkr}} = \frac{492{,}2}{56} \approx 8{,}79\text{ MeV/nucleon}$.
Vậy thứ tự tăng dần độ bền vững là: $^{4}_{2}\text{He}$, $^{235}_{92}\text{U}$, $^{56}_{26}\text{Fe}$ (dù tổng $E_{\text{lk}}$ của $^{235}\text{U}$ lớn nhất nhưng lại kém bền hơn sắt).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tỉ số bán kính giữa hạt nhân $^{216}\text{Po}$ và $^{27}\text{Al}$ bằng bao nhiêu?"}
Áp dụng $R = 1{,}2 \cdot 10^{-15} A^{1/3}$: $\frac{R_1}{R_2} = \left(\frac{216}{27}\right)^{1/3} = 8^{1/3} = 2$. Dù số khối gấp $8$ lần nhưng bán kính chỉ gấp $2$ lần.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai về cấu trúc hạt nhân và độ hụt khối).** Xét bốn phát biểu sau:

- a) Trong thí nghiệm tán xạ hạt $\alpha$ lên lá vàng mỏng của Rutherford, đa số hạt $\alpha$ đi thẳng chứng tỏ nguyên tử có cấu trúc rỗng, phần mang điện dương tập trung ở hạt nhân có kích thước rất nhỏ ở tâm.
- b) Hạt nhân nặng có số khối càng lớn thì khối lượng riêng của chất hạt nhân bên trong nó càng cao.
- c) Nếu đề bài cho khối lượng **nguyên tử** $m_{\text{nguyên tử}}(^A_Z\text{X})$ và khối lượng nguyên tử hiđrô $m(^1_1\text{H})$, ta tính được đúng độ hụt khối hạt nhân bằng $\Delta m = Z m(^1_1\text{H}) + (A - Z) m_n - m_{\text{nguyên tử}}(^A_Z\text{X})$ mà không bị lệch khối lượng electron.
- d) Để tính độ hụt khối $\Delta m$ khi đề cho khối lượng nguyên tử $m_{\text{nguyên tử}}(^A_Z\text{X})$ và khối lượng proton trần $m_p$, không cần quan tâm đến $Z m_e$.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích chi tiết từng phát biểu"}
- Ý a) Đúng. Kết quả lệch góc lớn rất hiếm nhưng có tồn tại của Rutherford đã lật đổ mô hình "bánh pudding mận" và phát hiện ra hạt nhân nguyên tử.
- Ý b) Sai. Vì $V = \frac{4}{3}\pi R_0^3 A$ và $m \approx A\text{ amu}$, khối lượng riêng $\rho = \frac{m}{V}$ gần như không đổi cho mọi hạt nhân bất kể $A$ lớn hay nhỏ.
- Ý c) Đúng. Nguyên tử $^A_Z\text{X}$ gồm hạt nhân và $Z$ electron, còn $Z$ nguyên tử $^1_1\text{H}$ cũng gồm $Z$ proton và $Z$ electron. Khi lấy hiệu, $Z m_e$ ở hai số hạng tự triệt tiêu hoàn toàn (bỏ qua năng lượng liên kết electron rất nhỏ cỡ eV).
- Ý d) Sai. Nếu dùng $m_p$ (không kèm electron) trừ cho $m_{\text{nguyên tử}}$ (đã chứa $Z$ electron), biểu thức sẽ bị hụt mất $Z m_e$ (phải cộng thêm $Z m_e$ hoặc dùng $m_{\text{hạt nhân}} = m_{\text{nguyên tử}} - Z m_e$).
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh ranh giới proton $m_p$ và nguyên tử $^1\text{H}$"}
Một mẹo cực gọn khi đọc đề: cứ nhìn thấy chữ $m(^1_1\text{H})$ là hiểu đã có $1$ electron đi kèm ($1{,}0078\text{ amu}$), nên phải ghép với khối lượng **nguyên tử** chất $\text{X}$. Còn hễ thấy chữ $m_p$ ($1{,}0073\text{ amu}$) thì phải ghép với khối lượng **hạt nhân** chất $\text{X}$ (không có electron). Đọc nhầm cặp này ở phân rã $\beta^+$ dễ làm lệch đáp số $\Delta E$ đi $2 m_e c^2 \approx 1{,}022\text{ MeV}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Phản ứng hạt nhân, năng lượng tỏa/thu và lò phản ứng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Cân bằng phản ứng:** Tổng số khối $A$ và tổng điện tích $Z$ hai vế luôn bằng nhau (chú ý trong phản ứng có phân rã beta, số proton và số neutron riêng lẻ không bảo toàn vì chúng chuyển hóa qua lại cho nhau).
2. **Vì sao không bao giờ nhầm dấu trong 3 công thức tính $\Delta E$?** Hãy nhớ bản chất của phản ứng tỏa năng lượng ($\Delta E > 0$): hạt nhân đi từ trạng thái **kém bền** (nặng hơn, liên kết lỏng hơn, chuyển động chậm hơn) sang trạng thái **bền hơn** (nhẹ hơn, liên kết chặt hơn, các hạt sản phẩm văng ra nhanh hơn). Do đó:
   - Khối lượng nghỉ giảm đi $\Rightarrow \Delta E = (m_{\text{trước}} - m_{\text{sau}})c^2$ (**Trước trừ Sau**).
   - Độ hụt khối, năng lượng liên kết và động năng đều tăng lên $\Rightarrow \Delta E = (\Delta m_{\text{sau}} - \Delta m_{\text{trước}})c^2 = E_{\text{lk sau}} - E_{\text{lk trước}} = K_{\text{sau}} - K_{\text{trước}}$ (**Sau trừ Trước**).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xét phản ứng hạt nhân: $^{14}_{7}\text{N} + {}^{4}_{2}\text{He} \to {}^{17}_{8}\text{O} + \text{X}$.
1) Xác định hạt nhân $\text{X}$.
2) Cho khối lượng các hạt $m_{\text{N}} = 13{,}9992\text{ amu}$, $m_{\text{He}} = 4{,}0015\text{ amu}$, $m_{\text{O}} = 16{,}9947\text{ amu}$, $m_{\text{X}} = 1{,}0073\text{ amu}$, $1\text{ amu} = 931{,}5\text{ MeV}/c^2$. Phản ứng này tỏa hay thu bao nhiêu $\text{MeV}$ năng lượng?

:::step-walkthrough
::step{number="1" title="Cân bằng số khối và điện tích tìm hạt $\text{X}$"}
- Bảo toàn số khối: $14 + 4 = 17 + A_{\text{X}} \Rightarrow A_{\text{X}} = 1$.
- Bảo toàn điện tích: $7 + 2 = 8 + Z_{\text{X}} \Rightarrow Z_{\text{X}} = 1$.
Vậy $\text{X}$ là hạt proton $^{1}_{1}\text{p}$ (hay $^{1}_{1}\text{H}$).
::
::step{number="2" title="Tính năng lượng phản ứng theo Trước trừ Sau"}
$$\Delta m = (m_{\text{N}} + m_{\text{He}}) - (m_{\text{O}} + m_{\text{X}}) = (13{,}9992 + 4{,}0015) - (16{,}9947 + 1{,}0073) = -0{,}0013\text{ amu}.$$
$$\Delta E = -0{,}0013 \cdot 931{,}5 \approx -1{,}21\text{ MeV}.$$
Vì $\Delta E < 0$, đây là phản ứng **thu năng lượng** một lượng $1{,}21\text{ MeV}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một nhà máy điện hạt nhân dùng nhiên liệu $^{235}_{92}\text{U}$ có công suất phát điện $P_{\text{điện}} = 900\text{ MW}$, với hiệu suất chuyển hóa năng lượng hạt nhân thành điện năng là $H = 30\%$. Biết trung bình mỗi phản ứng phân hạch một hạt nhân $^{235}\text{U}$ tỏa ra năng lượng $\Delta E = 200\text{ MeV}$. Lấy $N_A = 6{,}02 \cdot 10^{23}\text{ mol}^{-1}$, $1\text{ MeV} = 1{,}6 \cdot 10^{-13}\text{ J}$. Tính khối lượng $^{235}\text{U}$ mà lò phản ứng tiêu thụ trong $1\text{ ngày}$ ($86\,400\text{ s}$).

:::step-walkthrough
::step{number="1" title="Tính tổng năng lượng hạt nhân lò cần tạo ra trong 1 ngày"}
Điện năng phát ra trong $1\text{ ngày}$: $A_{\text{điện}} = P_{\text{điện}} \cdot t = 900 \cdot 10^6 \cdot 86\,400 = 7{,}776 \cdot 10^{13}\text{ J}$.
Vì hiệu suất chỉ đạt $30\%$, năng lượng toàn phần do phân hạch phải sinh ra là:
$$E_{\text{toàn phần}} = \frac{A_{\text{điện}}}{H} = \frac{7{,}776 \cdot 10^{13}}{0{,}3} = 2{,}592 \cdot 10^{14}\text{ J}.$$
::
::step{number="2" title="Tính số phản ứng và khối lượng $^{235}\text{U}$"}
Năng lượng mỗi phản ứng tính theo jun: $\Delta E = 200 \cdot 1{,}6 \cdot 10^{-13} = 3{,}2 \cdot 10^{-11}\text{ J}$.
Số hạt nhân $^{235}\text{U}$ đã phân hạch:
$$N = \frac{E_{\text{toàn phần}}}{\Delta E} = \frac{2{,}592 \cdot 10^{14}}{3{,}2 \cdot 10^{-11}} = 8{,}1 \cdot 10^{24}\text{ hạt}.$$
Khối lượng $^{235}\text{U}$ tiêu thụ:
$$m = \frac{N}{N_A} A = \frac{8{,}1 \cdot 10^{24}}{6{,}02 \cdot 10^{23}} \cdot 235 \approx 3162\text{ g} \approx 3{,}16\text{ kg}.$$
(So sánh trực quan: chỉ khoảng $3{,}16\text{ kg}$ urani mỗi ngày để cấp điện cho cả một thành phố lớn, trong khi nhà máy nhiệt điện cùng công suất cần hàng nghìn tấn than đá mỗi ngày).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phân biệt chất làm chậm neutron và thanh điều khiển trong lò phản ứng"}
- **Chất làm chậm** (nước nặng, nước thường hoặc than chì): giúp hãm bớt các neutron nhanh sinh ra từ phân hạch xuống thành neutron nhiệt (chậm) để chúng dễ bị hạt nhân $^{235}\text{U}$ bắt giữ và gây phân hạch tiếp.
- **Thanh điều khiển** (chứa Bo hoặc Cadimi): dùng để **hấp thụ bớt neutron thừa**, giữ hệ số nhân neutron $k = 1$ để phản ứng dây chuyền chạy ổn định an toàn, tránh bùng nổ.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Bắn một hạt proton có động năng $K_p = 5{,}45\text{ MeV}$ vào hạt nhân $^{9}_{4}\text{Be}$ đang đứng yên, gây ra phản ứng: $\text{p} + {}^{9}_{4}\text{Be} \to {}^{6}_{3}\text{Li} + \alpha$. Sau phản ứng, hạt nhân $\alpha$ bay ra với động năng $K_\alpha = 4{,}0\text{ MeV}$ theo hướng **vuông góc** với hướng chuyển động của proton ban đầu. Coi khối lượng mỗi hạt tính theo $\text{amu}$ xấp xỉ bằng số khối của nó ($m_p = 1$, $m_{\text{Be}} = 9$, $m_{\text{Li}} = 6$, $m_\alpha = 4$). Tính năng lượng tỏa ra của phản ứng.

:::method-compare
::method-tab{title="Góc nhìn 1: Tam giác vuông bảo toàn động lượng $p^2 = 2mK$"}
Theo định luật bảo toàn động lượng, vì hạt $\text{Be}$ đứng yên nên $\vec{p}_p = \vec{p}_{\text{Li}} + \vec{p}_\alpha$.
Vì $\vec{p}_\alpha \perp \vec{p}_p$, ba vectơ lập thành một tam giác vuông với $\vec{p}_{\text{Li}}$ là cạnh huyền:
$$p_{\text{Li}}^2 = p_p^2 + p_\alpha^2.$$
Thay liên hệ $p^2 = 2mK$ (vì thừa số $2$ rút gọn được ở cả hai vế nên không cần đổi đơn vị khối lượng hay năng lượng):
$$m_{\text{Li}} K_{\text{Li}} = m_p K_p + m_\alpha K_\alpha \Rightarrow 6 K_{\text{Li}} = 1 \cdot 5{,}45 + 4 \cdot 4{,}0 = 21{,}45.$$
Suy ra $K_{\text{Li}} = \frac{21{,}45}{6} = 3{,}575\text{ MeV}$.
Năng lượng tỏa ra của phản ứng là:
$$\Delta E = (K_\alpha + K_{\text{Li}}) - K_p = (4{,}0 + 3{,}575) - 5{,}45 = 2{,}125\text{ MeV}.$$
::
::method-tab{title="Góc nhìn 2: Kiểm tra nếu hai hạt bay hợp góc bất kì $\theta$"}
Trường hợp tổng quát khi biết góc $\varphi$ giữa $\vec{p}_p$ và $\vec{p}_\alpha$ (hoặc góc giữa hai hạt sau), dùng định lí cosin trong tam giác động lượng:
$$p_{\text{Li}}^2 = p_p^2 + p_\alpha^2 - 2 p_p p_\alpha \cos\varphi,$$
từ đó thế $p = \sqrt{2mK}$ tìm ra $K_{\text{Li}}$ rồi lấy $K_{\text{sau}} - K_{\text{trước}}$. Khi $\varphi = 90^\circ$, $\cos 90^\circ = 0$ quay về đúng định lí Pythagore ở Góc nhìn 1.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Các tia phóng xạ và chuỗi phân rã" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Bốn loại tia phóng xạ có bản chất và "dấu vân tay" rất rạch ròi:
- **Tia $\alpha$ ($^{4}_{2}\text{He}$):** Mang điện $+2e$, khối lượng lớn nên ion hóa không khí cực mạnh nhưng đâm xuyên rất kém (tờ giấy dày hoặc vài cm không khí đã chặn được). Khi phóng xạ $\alpha$, hạt nhân giảm số khối $A$ đi $4$ và giảm điện tích $Z$ đi $2$.
- **Tia $\beta^-$ ($e^-$ kèm phản neutrino $\tilde{\nu}$) và tia $\beta^+$ ($e^+$ kèm neutrino $\nu$):** Mang điện $\pm e$, nhẹ hơn hạt $\alpha$ khoảng $7300$ lần nên bị điện trường và từ trường làm lệch mạnh hơn rất nhiều, đâm xuyên qua tấm nhôm mỏng vài mm. Phóng xạ beta giữ nguyên số khối $A$, còn $Z$ tăng $1$ (với $\beta^-$) hoặc giảm $1$ (với $\beta^+$).
- **Tia $\gamma$:** Là sóng điện từ (photon) bước sóng cực ngắn, không mang điện nên **đi thẳng không lệch** trong điện trường và từ trường, đâm xuyên mạnh nhất (phải dùng bê tông dày hoặc tấm chì dày vài cm mới chắn được). Phóng xạ $\gamma$ không làm thay đổi $A$ và $Z$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hạt nhân urani $^{238}_{92}\text{U}$ sau một chuỗi phóng xạ chỉ gồm các phân rã $\alpha$ và $\beta^-$ biến đổi thành hạt nhân chì bền $^{206}_{82}\text{Pb}$. Tính số lần phóng xạ $\alpha$ và số lần phóng xạ $\beta^-$ trong chuỗi phân rã này.

**Cùng nghĩ trước khi làm.** Phóng xạ $\beta^-$ có làm thay đổi số khối $A$ không? Vậy đại lượng nào giúp em tìm số hạt $\alpha$ ngay lập tức?

:::step-walkthrough
::step{number="1" title="Tìm số hạt $\alpha$ từ độ giảm số khối $A$"}
Gọi số lần phóng xạ $\alpha$ là $x$, số lần phóng xạ $\beta^-$ là $y$. Vì hạt $\beta^-$ có $A = 0$, chỉ có phóng xạ $\alpha$ mới làm giảm số khối:
$$238 = 206 + 4x \Rightarrow 4x = 32 \Rightarrow x = 8.$$
::
::step{number="2" title="Tìm số hạt $\beta^-$ từ bảo toàn điện tích $Z$"}
Mỗi hạt $\alpha$ mang điện $+2$, mỗi hạt $\beta^-$ mang điện $-1$:
$$92 = 82 + 2(8) - y \Rightarrow 92 = 98 - y \Rightarrow y = 6.$$
Vậy chuỗi phân rã gồm $8$ lần phóng xạ $\alpha$ và $6$ lần phóng xạ $\beta^-$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một chùm tia phóng xạ hẹp chứa hỗn hợp ba loại tia $\alpha$, $\beta^-$ và $\gamma$ cùng bay theo phương thẳng đứng từ dưới lên trên vào khoảng không gian giữa hai bản kim loại đặt thẳng đứng song song: bản bên trái tích điện dương, bản bên phải tích điện âm. Hãy mô tả quỹ đạo và mức độ lệch của từng tia.

:::step-walkthrough
::step{number="1" title="Xác định chiều lực điện tác dụng lên từng tia"}
- **Tia $\gamma$** không mang điện nên không chịu lực điện, tiếp tục **đi thẳng** lên trên.
- **Tia $\alpha$** mang điện dương ($+2e$) nên bị đẩy về phía bản **âm** (lệch sang phải).
- **Tia $\beta^-$** mang điện âm ($-e$) nên bị hút về phía bản **dương** (lệch sang trái).
::
::step{number="2" title="So sánh độ lệch của tia $\alpha$ và tia $\beta^-$"}
Dù điện tích hạt $\alpha$ gấp đôi hạt $\beta^-$, khối lượng hạt $\alpha$ lại nặng gấp khoảng $7300$ lần electron, nên gia tốc lệch ngang $a = \frac{|q|E}{m}$ của tia $\beta^-$ lớn hơn rất nhiều. Kết quả là trên màn hứng ở trên, tia $\beta^-$ lệch mạnh sang trái, tia $\gamma$ đi thẳng ở giữa, còn tia $\alpha$ chỉ hơi cong nhẹ sang phải.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thay điện trường bằng từ trường đều $\vec{B}$ đâm vào mặt giấy ($\otimes$) thì sao?"}
Tia $\gamma$ vẫn đi thẳng. Dùng quy tắc bàn tay trái (nhớ đảo chiều ngón giữa cho điện tích âm $\beta^-$): tia $\alpha$ mang điện dương uốn cong sang trái, tia $\beta^-$ mang điện âm uốn cong sang phải với bán kính cong $R = \frac{mv}{|q|B}$ nhỏ hơn nhiều so với tia $\alpha$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai về phân rã beta và neutrino theo SGK GDPT 2018).** Xét phương trình phân rã $\beta^-$ của cacbon: $^{14}_{6}\text{C} \to {}^{14}_{7}\text{N} + {}^{0}_{-1}e + \tilde{\nu}$. Xét bốn phát biểu sau:

- a) Trong phân rã $\beta^-$, thực chất một neutron trong hạt nhân $^{14}_{6}\text{C}$ đã biến đổi thành một proton, một electron và một phản neutrino $\tilde{\nu}$.
- b) Hạt phản neutrino $\tilde{\nu}$ có điện tích bằng $0$ và số khối bằng $0$ nên không làm thay đổi cân bằng $A$ và $Z$.
- c) Vì mọi hạt nhân $^{14}_{6}\text{C}$ đều giải phóng cùng một mức năng lượng như nhau khi phân rã, mọi electron bắn ra đều có cùng một giá trị động năng duy nhất.
- d) Khi nung nóng mẫu $^{14}_{6}\text{C}$ lên nhiệt độ $1000^\circ\text{C}$, tốc độ phân rã $\beta^-$ tăng lên nhanh chóng.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra từ phương trình biến đổi nucleon"}
- Ý a) Đúng. Phương trình cơ bản ở mức nucleon là $^{1}_{0}n \to {}^{1}_{1}p + {}^{0}_{-1}e + \tilde{\nu}$ (còn với phân rã $\beta^+$ là $^{1}_{1}p \to {}^{1}_{0}n + {}^{0}_{+1}e + \nu$).
- Ý b) Đúng. Chính vì $A = 0, Z = 0$ nên chương trình cũ hay viết tắt bỏ qua, nhưng GDPT 2018 yêu cầu viết đầy đủ $\tilde{\nu}$ và $\nu$.
- Ý c) Sai. Chính sự tồn tại của hạt thứ ba là $\tilde{\nu}$ cùng chia sẻ năng lượng và động lượng với electron làm phổ năng lượng của tia $\beta^-$ là phổ liên tục từ $0$ đến một giá trị cực đại $K_{\max}$.
- Ý d) Sai. Phóng xạ là quá trình hoàn toàn bên trong hạt nhân, không chịu tác động của nhiệt độ, áp suất hay hóa học.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng lịch sử phát hiện neutrino"}
Nếu chỉ có hai hạt $^{14}_{7}\text{N}$ và $e^-$ sinh ra sau phân rã của hạt nhân đứng yên, bảo toàn động lượng và năng lượng bắt buộc electron chỉ được phép mang **đúng một mức động năng cố định** (giống hệt tia $\alpha$ có phổ năng lượng gián đoạn). Thực nghiệm lại đo được phổ năng lượng liên tục của electron, điều đó buộc Pauli và Fermi phải đề xuất hạt thứ ba không mang điện là neutrino để giữ vững định luật bảo toàn năng lượng.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Định luật phóng xạ, định tuổi cổ vật và y học hạt nhân" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định luật phóng xạ có một quy luật nhân tỉ lệ rất gọn: cứ qua mỗi chu kì bán rã $T$, số hạt nhân mẹ còn lại và độ phóng xạ giảm đi một nửa:
$$N(t) = N_0 \cdot 2^{-t/T}, \qquad H(t) = \lambda N(t) = H_0 \cdot 2^{-t/T}, \qquad \lambda = \frac{\ln 2}{T}.$$
Nếu một hạt nhân mẹ phân rã sinh ra đúng một hạt nhân con (ở trạng thái bền), số hạt nhân con sinh ra bằng đúng số hạt nhân mẹ đã phân rã:
$$N_{\text{con}} = \Delta N = N_0 \left(1 - 2^{-t/T}\right) \Rightarrow \frac{N_{\text{con}}}{N_{\text{mẹ}}} = 2^{t/T} - 1.$$
Cẩn thận một bước nhỏ nhưng rất dễ nhầm: tỉ số **khối lượng** hạt nhân con trên mẹ phải nhân thêm tỉ số số khối $\frac{m_{\text{con}}}{m_{\text{mẹ}}} = \frac{A_{\text{con}}}{A_{\text{mẹ}}}\left(2^{t/T} - 1\right)$ vì hạt nhân con nhẹ hơn hạt nhân mẹ (ví dụ trong phóng xạ $\alpha$ từ $^{210}\text{Po}$ sang $^{206}\text{Pb}$, số khối thay đổi từ $210$ xuống $206$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Chất phóng xạ pôlôni $^{210}_{84}\text{Po}$ phóng xạ $\alpha$ biến thành chì $^{206}_{82}\text{Pb}$ với chu kì bán rã $T = 138\text{ ngày}$. Ban đầu có $m_0 = 100\text{ g}$ $^{210}\text{Po}$ nguyên chất. Sau thời gian $t = 276\text{ ngày}$, tính khối lượng $^{210}\text{Po}$ còn lại và khối lượng chì $^{206}\text{Pb}$ tạo thành.

:::step-walkthrough
::step{number="1" title="Tính khối lượng $^{210}\text{Po}$ còn lại"}
Số chu kì bán rã đã trôi qua: $\frac{t}{T} = \frac{276}{138} = 2$.
$$m_{\text{Po}} = m_0 \cdot 2^{-2} = \frac{100}{4} = 25\text{ g}.$$
::
::step{number="2" title="Tính khối lượng chì $^{206}\text{Pb}$ tạo thành"}
Lượng pôlôni đã bị phân rã là $\Delta m_{\text{Po}} = 100 - 25 = 75\text{ g}$.
Vì cứ $1$ hạt $^{210}\text{Po}$ phân rã sinh ra $1$ hạt $^{206}\text{Pb}$ (kèm hạt $\alpha$ bay đi mất $4$ đơn vị số khối):
$$m_{\text{Pb}} = \frac{A_{\text{Pb}}}{A_{\text{Po}}} \Delta m_{\text{Po}} = \frac{206}{210} \cdot 75 \approx 73{,}57\text{ g}.$$
(Tuyệt đối không lấy $m_{\text{Pb}} = 75\text{ g}$ vì đã bỏ quên khối lượng của các hạt $\alpha$ sinh ra).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.**
1) Một mẫu gỗ cổ vật tìm thấy trong di tích khảo cổ có độ phóng xạ của đồng vị $^{14}\text{C}$ tính trên cùng một đơn vị khối lượng cacbon chỉ bằng $25\%$ so với mẫu gỗ tươi mới chặt cùng loại. Biết chu kì bán rã của $^{14}\text{C}$ là $T = 5730\text{ năm}$. Tính tuổi của mẫu gỗ cổ vật đó.
2) Trong một thí nghiệm khác đo độ phóng xạ theo thời gian, đồ thị tuyến tính hóa $\ln H$ theo $t$ (giây) là một đường thẳng đi xuống qua điểm $(0; 10)$ và điểm $(100; 9)$. Tính chu kì bán rã $T$ của chất phóng xạ này.

:::step-walkthrough
::step{number="1" title="Tính tuổi mẫu gỗ cổ vật"}
Độ phóng xạ ban đầu lúc cây mới bị chặt bằng độ phóng xạ mẫu gỗ tươi ($H_0$). Ta có:
$$\frac{H}{H_0} = 2^{-t/T} = 0{,}25 = \frac{1}{4} = 2^{-2} \Rightarrow \frac{t}{T} = 2 \Rightarrow t = 2 \cdot 5730 = 11\,460\text{ năm}.$$
::
::step{number="2" title="Đọc chu kì bán rã từ đồ thị bán logarit $\ln H(t)$"}
Từ $H(t) = H_0 e^{-\lambda t}$, lấy logarit tự nhiên hai vế:
$$\ln H(t) = \ln H_0 - \lambda t.$$
Đây là phương trình đường thẳng có hệ số góc là $-\lambda$. Từ hai điểm $(0; 10)$ và $(100; 9)$:
$$\lambda = \frac{10 - 9}{100 - 0} = 0{,}01\text{ s}^{-1} \Rightarrow T = \frac{\ln 2}{\lambda} = \frac{\ln 2}{0{,}01} \approx 69{,}3\text{ s}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi máy đếm xung Geiger đếm trong thời gian rất ngắn $\Delta t \ll T$"}
Chẳng hạn đồng vị có $T = 10\text{ năm}$ mà ta đếm số hạt phóng xạ phát ra trong $\Delta t = 60\text{ s}$. Nếu bấm trực tiếp $1 - 2^{-\Delta t/T}$ trên máy tính dễ bị sai số làm tròn (do số mũ quá nhỏ sát $0$). Hãy dùng phép xấp xỉ bậc nhất: $\Delta N = N_0(1 - e^{-\lambda \Delta t}) \approx \lambda N_0 \Delta t = H \cdot \Delta t$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Y học hạt nhân).** Đồng vị phóng xạ $^{131}_{53}\text{I}$ (chu kì bán rã vật lí $T_{\text{vl}} = 8\text{ ngày}$) được dùng để điều trị ung thư tuyến giáp. Một bệnh nhân được uống liều thuốc ban đầu chứa lượng $^{131}\text{I}$ có độ phóng xạ $H_0 = 20\text{ mCi}$ (cho $1\text{ Ci} = 3{,}7 \cdot 10^{10}\text{ Bq}$, $N_A = 6{,}02 \cdot 10^{23}\text{ mol}^{-1}$).
1) Tính khối lượng đồng vị $^{131}\text{I}$ nguyên chất ban đầu (theo đơn vị nanôgam, $\text{ng}$) có trong liều thuốc đó.
2) Thực tế cơ thể còn đào thải sinh học iốt ra ngoài với chu kì bán thải sinh học $T_{\text{sh}} = 24\text{ ngày}$. Hỏi sau $t = 12\text{ ngày}$, độ phóng xạ trong cơ thể bệnh nhân còn lại bao nhiêu $\text{mCi}$?

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng chu kì bán rã hiệu dụng và chuẩn hóa SI"}
1) Đổi toàn bộ sang đơn vị SI:
- $H_0 = 20 \cdot 10^{-3} \cdot 3{,}7 \cdot 10^{10} = 7{,}4 \cdot 10^8\text{ Bq}$.
- $T_{\text{vl}} = 8 \cdot 86\,400 = 691\,200\text{ s}$.
Từ $H_0 = \frac{\ln 2}{T_{\text{vl}}} N_0$, ta giữ gọn biểu thức bấm một lần tránh làm tròn trung gian:
$$m_0 = \frac{N_0}{N_A} A = \frac{H_0 \cdot T_{\text{vl}} \cdot A}{N_A \cdot \ln 2} = \frac{7{,}4 \cdot 10^8 \cdot 691\,200 \cdot 131}{6{,}02 \cdot 10^{23} \cdot \ln 2} \approx 1{,}606 \cdot 10^{-7}\text{ g} = 160{,}6\text{ ng}.$$
2) Vì cả phân rã vật lí ($\lambda_{\text{vl}}$) và đào thải sinh học ($\lambda_{\text{sh}}$) đều làm giảm lượng iốt, hằng số suy giảm tổng hợp là $\lambda_{\text{hd}} = \lambda_{\text{vl}} + \lambda_{\text{sh}}$, dẫn tới:
$$\frac{1}{T_{\text{hd}}} = \frac{1}{T_{\text{vl}}} + \frac{1}{T_{\text{sh}}} = \frac{1}{8} + \frac{1}{24} = \frac{1}{6} \Rightarrow T_{\text{hd}} = 6\text{ ngày}.$$
Sau $t = 12\text{ ngày} = 2 T_{\text{hd}}$, độ phóng xạ còn lại trong cơ thể là:
$$H = 20 \cdot 2^{-12/6} = \frac{20}{4} = 5\text{ mCi}.$$
::
::method-tab{title="Góc nhìn 2: Nhân trực tiếp hai hệ số suy giảm độc lập ở ý 2"}
Không cần nhớ công thức nghịch đảo chu kì $T_{\text{hd}}$: sau $12\text{ ngày}$, riêng phân rã vật lí làm lượng thuốc còn tỉ lệ $2^{-12/8} = 2^{-1{,}5}$, còn riêng đào thải sinh học làm lượng thuốc còn tỉ lệ $2^{-12/24} = 2^{-0{,}5}$.
Vì hai cơ chế diễn ra song song và độc lập theo hàm mũ từ $t = 0$, hệ số còn lại tổng hợp là tích của hai hệ số:
$$H = H_0 \cdot 2^{-1{,}5} \cdot 2^{-0{,}5} = 20 \cdot 2^{-2} = 5\text{ mCi}.$$
(Chú ý: cách nhân hai hệ số này chỉ áp dụng khi cả hai quá trình cùng bắt đầu từ $t = 0$; nếu bệnh nhân uống thêm liều thứ hai ở ngày thứ $6$ thì phải tách riêng hai liều rồi cộng lượng còn lại của từng liều).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 4 có nhiều con số rất lớn và nhiều chữ kí hiệu gần giống nhau. Em chỉ cần rà nhanh bốn chốt kiểm tra sau là tránh được gần như toàn bộ lỗi mất điểm ở đề thi:

::trap-alert{title="Vướng 1: Đánh đồng tổng năng lượng liên kết với độ bền vững hạt nhân"}
Hạt nhân $^{238}\text{U}$ có tổng năng lượng liên kết gần $1800\text{ MeV}$, lớn gấp hơn 3 lần $^{56}\text{Fe}$ (khoảng $492\text{ MeV}$), nhưng $^{56}\text{Fe}$ lại bền vững hơn nhiều vì năng lượng liên kết **riêng** của $^{56}\text{Fe}$ ($\approx 8{,}8\text{ MeV/nucleon}$) cao hơn $^{238}\text{U}$ ($\approx 7{,}6\text{ MeV/nucleon}$). Muốn so sánh độ bền vững hai hạt nhân, luôn phải chia cho số khối $A$ trước.
::

::trap-alert{title="Vướng 2: Quên đổi chu kì T sang giây khi tính độ phóng xạ Bq"}
Đơn vị becơren ($\text{Bq}$) có nghĩa là số phân rã trên **mỗi giây**. Nếu đề cho $T = 8\text{ ngày}$ hoặc $T = 5730\text{ năm}$ mà em quên nhân $86\,400\text{ s}$ (hoặc $365 \cdot 86\,400\text{ s}$) khi thay vào $\lambda = \frac{\ln 2}{T}$ trong $H = \lambda N$, kết quả sẽ lệch hàng chục nghìn đến hàng chục triệu lần. Cách kiểm tra nhanh: hễ nhìn thấy chữ $\text{Bq}$ hoặc $\text{Ci}$, hãy kiểm tra ngay xem $T$ đã quy về giây chưa.
::

::trap-alert{title="Vướng 3: Nhầm tỉ số số hạt con/mẹ với tỉ số khối lượng con/mẹ"}
Khi một hạt mẹ phân rã sinh đúng một hạt con, tỉ số **số hạt** là $\frac{N_{\text{con}}}{N_{\text{mẹ}}} = 2^{t/T} - 1$. Nhưng tỉ số **khối lượng** bắt buộc phải nhân thêm tỉ số số khối: $\frac{m_{\text{con}}}{m_{\text{mẹ}}} = \frac{A_{\text{con}}}{A_{\text{mẹ}}}\left(2^{t/T} - 1\right)$. Với phân rã $\alpha$ như $^{210}\text{Po} \to {}^{206}\text{Pb}$, nếu quên hệ số $\frac{206}{210}$, kết quả Phần III sẽ sai ngay ở chữ số thứ hai.
::

::trap-alert{title="Vướng 4: Nhầm phần còn lại với phần đã phân rã và viết ngược dấu Delta E"}
Khi đề nói "sau thời gian $t$, có $75\%$ lượng chất đã bị phân rã", phần còn lại chỉ là $25\% = \frac{1}{4}$ ($t = 2T$), tuyệt đối không gán $N/N_0 = 75\%$. Còn với năng lượng phản ứng hạt nhân $\Delta E$, chỉ có duy nhất **khối lượng nghỉ** lấy Trước trừ Sau: $\Delta E = (m_{\text{trước}} - m_{\text{sau}})c^2$; cả ba đại lượng còn lại là độ hụt khối $\Delta m$, năng lượng liên kết $E_{\text{lk}}$ và động năng $K$ đều lấy **Sau trừ Trước**.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng nội dung tương tác, sửa lỗi hiển thị đồng vị và sinh đề cho Chương 4 Vật lí 12:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:**
  - `ComarkMarkdownRenderer`: bảng GFM so sánh 4 tia phóng xạ, bảng quy đổi đơn vị ($\text{amu}, \text{MeV}, \text{Bq}, \text{Ci}$), `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`.
  - `StemMarkdownRenderer`: hỗ trợ phân số, `\ln 2`, `\lambda`, `\alpha`, `\beta`, `\gamma`, chỉ số sau chữ cái (`N_0`, `2^{-t/T}`). **Lưu ý kỹ thuật P0:** `StemMarkdownRenderer.tsx` hiện chưa hỗ trợ **chỉ số trái (prescript)** dạng `^{235}_{92}\text{U}` căn thẳng hàng bên trái tên nguyên tố (hiện bị nhảy lệch ngang hàng).
- **Mẫu trình bày nội dung tối ưu cần đưa vào bài học:**
  1. Thẻ đối chiếu dấu của 4 công thức $\Delta E$ đặt trong khung 2 cột: cột trái "Trước trừ Sau" (khối lượng nghỉ $m$), cột phải "Sau trừ Trước" ($\Delta m, E_{\text{lk}}, K$).
  2. Đồ thị đường cong năng lượng liên kết riêng $E_{\text{lkr}}(A)$ có đỉnh $^{56}\text{Fe}$ và hai mũi tên hướng lên đỉnh (Nhiệt hạch từ trái, Phân hạch từ phải).
  3. Bảng so sánh 4 tia phóng xạ $\alpha, \beta^-, \beta^+, \gamma$ theo 6 tiêu chí (bản chất, biến đổi $A/Z$, tốc độ, ion hóa, đâm xuyên và vật liệu che chắn, hướng lệch trong điện/từ trường).
  4. Sơ đồ cặp đường cong mẹ $N(t) = N_0 2^{-t/T}$ và con $\Delta N(t) = N_0(1 - 2^{-t/T})$ giao nhau tại $t = T$.
- **Khối mới đề xuất cần xây dựng hoặc nâng cấp:**
  - **Nâng cấp parser LaTeX `StemMarkdownRenderer.tsx` (P0, bắt buộc cho Vật lí 12 và Hóa học 10):** Hỗ trợ cú pháp đồng vị xếp chồng thẳng cột bên trái nguyên tố (`\isotope{235}{92}{U}` hoặc tự nhận diện `^{A}_{Z}\text{X}` / `{}^{A}_{Z}\text{X}`), đồng thời hỗ trợ `\tilde{\nu}` (phản neutrino) và `\xrightarrow` có nhãn điều kiện.
  - **Fence mới `physics-nuclear` (P0):** Hỗ trợ 3 chế độ `decay_curve` (đồ thị $N(t), \Delta N(t), H(t)$ hoặc $\ln H(t)$ tuyến tính hóa), `binding_energy_curve` ($E_{\text{lkr}}$ theo $A$), và `reaction_balance` (kiểm tra tự động $\sum A$ và $\sum Z$).
  - **Fence mới `physics-field-2d` (P1):** Chế độ phân tách chùm tia $\alpha, \beta^-, \beta^+, \gamma$ trong điện trường đều và từ trường đều (thể hiện độ lệch lớn của $\beta^-$ nhẹ hơn $\alpha$ khoảng $7300$ lần).
  - **Nâng cấp `ParameterSandboxManipulative` sang hàm mũ suy giảm (P1):** Thanh trượt $t$ và $T$ điều khiển lưới $10 \times 10$ hạt nhân đổi màu ngẫu nhiên đồng bộ với đồ thị.

````markdown
```physics-nuclear
{
  "mode": "decay_curve",
  "isotope": { "symbol": "I", "A": 131, "Z": 53 },
  "halfLife": { "value": 8, "unit": "ngày" },
  "initialActivity": { "value": 20, "unit": "mCi" },
  "tMax": 32,
  "showDaughterCurve": true,
  "markHalfLifeTicks": [1, 2, 3],
  "probeTimes": [
    { "t": 8, "label": "T: còn 10 mCi" },
    { "t": 24, "label": "3T: còn 2,5 mCi" }
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết liên môn |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 đ) | Chiếm $20\%$ đến $25\%$ tổng điểm; xác suất xuất hiện gần $100\%$ ở cả 3 phần; tăng ngữ cảnh y học hạt nhân, định tuổi cổ vật, điện hạt nhân và đồ thị $\ln H(t)$ | NB đến VDC | Toán 11 (Hàm số mũ và logarit) |
| ĐGNL HSA | Đọc hiểu thực tế chu trình nhiên liệu hạt nhân, độ phóng xạ môi trường, thí nghiệm Rutherford và hàm mũ phân rã | TH đến VD | Hóa học 10 (Đồng vị và nguyên tử khối) |
| ĐGNL V-ACT | Phân tích số liệu bảng phóng xạ, cân bằng phản ứng và ứng dụng đồng vị y sinh | TH đến VD | Sinh học y sinh và Khoa học tự nhiên |
| ĐGTD TSA | Định tuổi quặng cổ từ tỉ số $\frac{m_{\text{Pb}}}{m_{\text{U}}}$, đếm xung Geiger ở hai thời điểm và bảo toàn động lượng hạt nhân | VD đến VDC | Tư duy định lượng hàm mũ |

- **Ma trận sinh đề biến thể:**
  - **Nhóm A (NB, 4 câu):** Cấu trúc $^{A}_{Z}\text{X}$, lực hạt nhân, so sánh độ bền vững bằng $E_{\text{lkr}}$, tính chất đâm xuyên và lệch hướng tia $\alpha, \beta^-, \beta^+, \gamma$, nguyên tắc an toàn phóng xạ (thời gian, khoảng cách, che chắn).
  - **Nhóm B (TH, 5 câu):** Cân bằng phản ứng hạt nhân; độ hụt khối, $E_{\text{lk}}, E_{\text{lkr}}$; năng lượng $\Delta E$ một phản ứng phân hạch/nhiệt hạch; tính $N, m, H$ tại $t = kT$; đọc $T$ từ đồ thị $H(t)$ hoặc $\ln H(t)$.
  - **Nhóm C (VD, 4 câu Phần II Đúng/Sai chuẩn THPT 2025):** (1) Ứng dụng $^{131}\text{I}$ hoặc $^{60}\text{Co}$ trong y học (phương trình, tính khối lượng vết từ $H_0$, tính $H$ có đào thải sinh học, an toàn chiếu xạ); (2) Phân hạch $^{235}\text{U}$ trong lò phản ứng (số neutron sinh ra, năng lượng 1 phân hạch, nhiên liệu tiêu thụ 1 ngày, vai trò thanh điều khiển và chất làm chậm); (3) Định tuổi cổ vật bằng $^{14}\text{C}$.
  - **Nhóm D (VDC, 3 câu Phần III Trả lời ngắn):** Tính tuổi quặng cổ từ $\frac{m_{\text{Pb}}}{m_{\text{U}}}$; góc bay giữa hai hạt sản phẩm dùng $p^2 = 2mK$; đếm xung Geiger trong hai khoảng thời gian $\Delta t$ cách nhau $\tau$.

### Điểm mù kỹ thuật cần lưu ý

1. **Chuyển dịch ký hiệu `u` sang `amu` và sự khác biệt hằng số giữa các bộ SGK:** GDPT 2018 dùng `amu`, một số đề lấy $1\text{ amu} = 931{,}5\text{ MeV}/c^2$ và $N_A = 6{,}02 \cdot 10^{23}$, trong khi nguồn khác lấy $931{,}494$ hoặc $6{,}022 \cdot 10^{23}$. Với Phần III cần độ chính xác 3 đến 4 chữ số có nghĩa, sai lệch $0{,}1\%$ ở hằng số có thể làm nhảy chữ số cuối. Hệ thống Ahademy cần ghi rõ bộ hằng số đi kèm từng bài.
2. **Đồ thị tuyến tính hóa $\ln H(t) = \ln H_0 - \lambda t$ (hoặc $\log_2 H$):** Đang xuất hiện ngày càng nhiều trong đề thi mới; cần dạy rõ cách lấy trị tuyệt đối hệ số góc bằng $\lambda = \frac{\ln 2}{T}$.
3. **Bản chất neutrino ($\nu$) và phản neutrino ($\tilde{\nu}$) trong phân rã beta:** Cả 3 bộ SGK GDPT 2018 đều viết đầy đủ $\beta^-$ kèm $\tilde{\nu}$ và $\beta^+$ kèm $\nu$ (giải thích phổ năng lượng liên tục của tia beta).
4. **Phân biệt "chất làm chậm" và "thanh điều khiển" trong lò phản ứng:** Chất làm chậm (nước nặng, than chì) giảm tốc neutron nhanh thành neutron nhiệt để duy trì phân hạch; thanh điều khiển (Bo, Cadimi) hấp thụ bớt neutron thừa để giữ $k = 1$.
5. **Lỗi hiển thị đồng vị $^{A}_{Z}\text{X}$ trên trình duyệt di động và `StemMarkdownRenderer.tsx`:** Công thức dạng `^{235}_{92}\text{U}` sẽ bị lệch chỉ số trên/dưới nếu không thêm quy tắc prescript xếp chồng thẳng cột. Đây là hạng mục nâng cấp P0 ảnh hưởng đồng thời tới cả Vật lí 12 và Hóa học 10 trên Ahademy.
