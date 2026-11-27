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

# Chương 4: Dòng điện và mạch điện

## 1. Bắt đầu nhẹ nhàng: Hiểu dòng điện qua hình ảnh chiếc máy bơm nước

Nhiều bạn nghĩ rằng khi bật công tắc đèn, các hạt electron trong dây đồng phải lao vun vút từ công tắc tới bóng đèn với tốc độ ánh sáng. Sự thật thú vị hơn nhiều: vận tốc trôi trung bình của từng electron trong dây dẫn chỉ chậm rì vài phần mười milimet mỗi giây, chậm hơn cả tốc độ con ốc sên bò! Đèn sáng tức thì là vì ngay khi đóng mạch, **điện trường** lan truyền dọc theo dây dẫn gần bằng tốc độ ánh sáng và "huých" toàn bộ biển electron có sẵn trong dây cùng nhúc nhích đồng loạt.

Để hình dung thật dễ về nguồn điện, suất điện động $\mathcal{E}$ và điện trở trong $r$, hãy coi mạch điện kín giống như một hệ thống ống nước tuần hoàn:

- **Suất điện động $\mathcal{E}$** là lực đẩy tối đa mà chiếc máy bơm (pin, ắc quy) tạo ra được khi chưa cấp nước đi đâu cả (mạch hở).
- **Điện trở trong $r$** chính là ma sát của cánh quạt và các van nằm ngay bên trong ruột máy bơm. Nếu dòng nước chảy càng mạnh (cường độ dòng điện $I$ càng lớn), máy bơm bị hao tổn bên trong ruột một phần áp suất là $I \cdot r$, nên độ chênh áp thực tế đẩy ra mạch ngoài chỉ còn lại là $U = \mathcal{E} - I r$.

Trong đời sống, chính những nguyên lí mạch điện này giúp nhiệt điện trở NTC đo nhiệt độ trong pin điện thoại, điều hòa; quang điện trở LDR tự bật đèn đường khi trời tối; và giúp ta hiểu vì sao pin điện thoại bị chai lại nóng lên rất nhanh và sụt áp mạnh (vì điện trở trong $r$ tăng vọt). Nền tảng của chương này cũng nối thẳng sang thí nghiệm nhiệt lượng kế điện $Q = UIt$ ở ngay đầu Vật lí 12.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Hệ đơn vị SI chuẩn trong chương: cường độ dòng điện $I$ ($\text{A}$), mật độ hạt tải $n$ ($\text{m}^{-3}$), tiết diện $S$ ($\text{m}^2$, hay gặp $\text{mm}^2 = 10^{-6}\text{ m}^2$), vận tốc trôi $v$ ($\text{m/s}$), điện trở $R$ và điện trở trong $r$ ($\Omega$), suất điện động $\mathcal{E}$ và hiệu điện thế $U$ ($\text{V}$), công suất $\mathcal{P}$ ($\text{W}$), điện năng $A$ ($\text{J}$ hoặc $\text{kWh}$ với $1\text{ kWh} = 3{,}6 \cdot 10^6\text{ J}$).

- **Kết nối tri thức (KNTT):** Gồm 6 bài từ Cường độ dòng điện ($I = Snve$), Điện trở và định luật Ohm (so sánh đặc tuyến vôn-ampe của điện trở kim loại, đèn sợi đốt, NTC, LDR), Nguồn điện, Năng lượng và công suất điện, đến Thực hành đo $\mathcal{E}$ và $r$.
- **Chân trời sáng tạo (CTST):** Gồm 4 bài lớn, giữ công thức hệ số nhiệt điện trở $R = R_0[1 + \alpha(t - t_0)]$ ở phần mở rộng và vận dụng.
- **Cánh diều (CD):** Gồm 5 bài, chú trọng thực nghiệm vẽ đường đặc trưng $I - U$, phân tích mạch hỗn hợp và hiện tượng đoản mạch.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở từng thẻ dạng bài bên dưới, em hãy đi qua phần **Hiểu gốc vấn đề** để nắm nguyên lí mạch và đặc tính linh kiện, rồi luyện tuần tự qua ba ví dụ có độ khó tăng dần.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Cường độ dòng điện, vận tốc trôi và đặc tuyến vôn-ampe" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Cường độ dòng điện $I = \frac{\Delta q}{\Delta t}$ cho biết tổng lượng điện tích chạy ngang qua mặt cắt sợi dây trong mỗi giây. Nếu mỗi mét khối kim loại chứa $n$ electron tự do cùng trôi với vận tốc $v$ qua tiết diện $S$, thì trong $1$ giây khối electron trôi qua tiết diện đó có thể tích $S \cdot v$, chứa $n S v$ hạt, mang tổng điện tích đúng bằng $I = S n v |e|$.

Khi đọc đồ thị vôn-ampe của một linh kiện, điều cần chú ý đầu tiên là tên hai trục:
- Với điện trở kim loại ở nhiệt độ ổn định, dòng $I$ tỉ lệ thuận với $U$ (định luật Ohm) nên đồ thị là đường thẳng đi qua gốc tọa độ.
- Với bóng đèn sợi đốt, dòng tăng làm dây tóc nóng sáng, kim loại nóng lên khiến điện trở tăng vọt, nên đồ thị $I - U$ cong xuống về phía trục $U$.
- Với cảm biến bán dẫn **nhiệt điện trở NTC**, khi nhiệt độ tăng lại có thêm nhiều hạt tải điện hơn nên điện trở **giảm** mạnh; còn **quang điện trở LDR** khi có ánh sáng chiếu vào thì điện trở giảm mạnh.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một dòng điện không đổi cường độ $I = 3{,}2\text{ A}$ chạy qua một dây dẫn kim loại trong thời gian $t = 5\text{ s}$. Tính điện lượng chuyển qua tiết diện thẳng của dây dẫn và số electron đã đi qua tiết diện đó trong khoảng thời gian trên (biết $|e| = 1{,}6 \cdot 10^{-19}\text{ C}$).

:::step-walkthrough
::step{number="1" title="Tính điện lượng chuyển qua tiết diện dây"}
Từ định nghĩa $I = \frac{\Delta q}{\Delta t}$, điện lượng đi qua trong $5\text{ s}$ là:
$$\Delta q = I \cdot t = 3{,}2 \cdot 5 = 16\text{ C}.$$
::
::step{number="2" title="Quy đổi điện lượng ra số hạt electron"}
Mỗi electron mang điện tích có độ lớn $|e| = 1{,}6 \cdot 10^{-19}\text{ C}$, nên số electron là:
$$N = \frac{\Delta q}{|e|} = \frac{16}{1{,}6 \cdot 10^{-19}} = 10^{20}\text{ hạt}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một dây dẫn bằng đồng có tiết diện thẳng $S = 1{,}0\text{ mm}^2$, mật độ electron tự do $n = 8{,}5 \cdot 10^{28}\text{ m}^{-3}$, đang mang dòng điện không đổi $I = 3{,}4\text{ A}$. Tính vận tốc trôi trung bình của các electron tự do và thời gian cần thiết để một electron đi hết đoạn dây dài $1\text{ m}$.

:::step-walkthrough
::step{number="1" title="Đổi tiết diện sang mét vuông và tính vận tốc trôi"}
Đổi cẩn thận $S = 1{,}0\text{ mm}^2 = 10^{-6}\text{ m}^2$. Từ công thức $I = S n v |e|$:
$$v = \frac{I}{S n |e|} = \frac{3{,}4}{10^{-6} \cdot 8{,}5 \cdot 10^{28} \cdot 1{,}6 \cdot 10^{-19}} = \frac{3{,}4}{1{,}36 \cdot 10^4} = 2{,}5 \cdot 10^{-4}\text{ m/s} = 0{,}25\text{ mm/s}.$$
::
::step{number="2" title="Tính thời gian electron đi hết đoạn dây 1 m"}
Thời gian trôi: $t = \frac{l}{v} = \frac{1}{2{,}5 \cdot 10^{-4}} = 4000\text{ s} \approx 66{,}7\text{ phút}$.
Con số hơn $1$ giờ cho $1$ mét dây chứng minh rõ rằng tốc độ trôi của electron rất chậm, khác hẳn tốc độ lan truyền tín hiệu điện trường.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi tiết diện dây đồng tăng gấp đôi và giữ nguyên dòng I"}
Từ $v = \frac{I}{S n |e|}$, khi $S$ tăng $2$ lần mà $I$ không đổi thì vận tốc trôi của electron giảm đi $2$ lần.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một mạch cảm biến báo cháy đơn giản gồm nguồn điện lí tưởng $U = 12\text{ V}$ mắc nối tiếp với điện trở cố định $R_0 = 2\text{ k}\Omega$ và một nhiệt điện trở NTC. Ở nhiệt độ phòng $25^\circ\text{C}$, điện trở của NTC là $R_{\text{NTC}} = 4\text{ k}\Omega$. Khi nhiệt độ tăng lên $60^\circ\text{C}$, điện trở của NTC giảm xuống còn $1\text{ k}\Omega$. Biết còi báo động nối song song với $R_0$ sẽ kêu khi hiệu điện thế $U_{R_0}$ vượt quá $7\text{ V}$. Hỏi ở $25^\circ\text{C}$ và $60^\circ\text{C}$ hiệu điện thế hai đầu NTC thay đổi thế nào và còi có kêu ở $60^\circ\text{C}$ không?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính trực tiếp cường độ dòng và sụt áp"}
- **Ở $25^\circ\text{C}$:** Tổng trở $R = 2 + 4 = 6\text{ k}\Omega$. Dòng qua mạch $I = \frac{12}{6 \cdot 10^3} = 2\text{ mA}$.
  Khi đó $U_{\text{NTC}} = 2 \cdot 4 = 8\text{ V}$ và $U_{R_0} = 2 \cdot 2 = 4\text{ V} < 7\text{ V}$ (còi tắt).
- **Ở $60^\circ\text{C}$:** $R_{\text{NTC}}$ giảm còn $1\text{ k}\Omega$, tổng trở hạ xuống $R' = 2 + 1 = 3\text{ k}\Omega$, nên dòng tăng vọt lên $I' = \frac{12}{3 \cdot 10^3} = 4\text{ mA}$.
  Lúc này $U_{\text{NTC}}' = 4 \cdot 1 = 4\text{ V}$ (giảm từ $8\text{ V}$ xuống $4\text{ V}$), còn $U_{R_0}' = 4 \cdot 2 = 8\text{ V} > 7\text{ V}$, đủ ngưỡng kích hoạt còi kêu.
::
::method-tab{title="Góc nhìn 2: Dùng quy tắc cầu phân áp"}
Với hai điện trở mắc nối tiếp, điện áp nguồn $U = 12\text{ V}$ luôn chia tỉ lệ thuận theo giá trị điện trở:
$$U_{R_0} = U \cdot \frac{R_0}{R_0 + R_{\text{NTC}}}, \qquad U_{\text{NTC}} = U \cdot \frac{R_{\text{NTC}}}{R_0 + R_{\text{NTC}}}.$$
Khi nhiệt độ tăng, $R_{\text{NTC}}$ giảm nên phần điện áp dành cho NTC bị sụt theo (từ $\frac{4}{6} \cdot 12 = 8\text{ V}$ xuống $\frac{1}{3} \cdot 12 = 4\text{ V}$), nhường phần điện áp cho $R_0$ tăng từ $4\text{ V}$ lên $8\text{ V} > 7\text{ V}$ để bật còi báo cháy.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Định luật Ohm toàn mạch và mạch điện hỗn hợp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định luật Ohm cho toàn mạch kín $I = \frac{\mathcal{E}}{R_N + r}$ nói một điều hết sức tự nhiên: tổng lực đẩy của nguồn $\mathcal{E}$ phải chia đều để đẩy dòng điện đi qua cả điện trở mạch ngoài $R_N$ lẫn điện trở bên trong nguồn $r$. Từ đó $U_{\text{ngoài}} = I R_N = \mathcal{E} - I r$.

Khi gặp mạch điện hỗn hợp phức tạp có khóa $K$, ampe kế, vôn kế hay tụ điện, đừng vội nhớ mẹo vặt. Em chỉ cần nhớ đúng tính chất của từng thiết bị lý tưởng để đơn giản hóa sơ đồ mạch trước khi tính:
- **Ampe kế lí tưởng ($R_A \approx 0$):** giống như một đoạn dây nối thẳng, chập hai đầu ampe kế lại thành cùng một nút điện thế.
- **Vôn kế lí tưởng ($R_V \to \infty$):** không cho dòng điện chạy qua, nên cứ tạm xóa bỏ nhánh vôn kế đi khi tính $R_N$.
- **Tụ điện trong mạch một chiều ổn định:** khi đã nạp đầy, tụ chặn hoàn toàn dòng một chiều ($I_C = 0$), ta tạm bỏ nhánh chứa tụ để tính dòng các nhánh còn lại, rồi lấy hiệu điện thế giữa hai nút mắc tụ nhân với $C$ để tìm điện tích tụ.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một nguồn điện có suất điện động $\mathcal{E} = 12\text{ V}$, điện trở trong $r = 1\text{ }\Omega$ mắc vào mạch ngoài gồm $R_1 = 3\text{ }\Omega$ nối tiếp với $R_2 = 2\text{ }\Omega$ qua một khóa $K$. Một vôn kế lí tưởng mắc vào hai cực của nguồn. Tính số chỉ của vôn kế khi khóa $K$ mở và khi khóa $K$ đóng, cùng cường độ dòng điện qua mạch khi $K$ đóng.

:::step-walkthrough
::step{number="1" title="Xét trường hợp khóa K mở (mạch hở)"}
Khi $K$ mở, mạch ngoài bị ngắt nên $I = 0$.
Số chỉ vôn kế đo hiệu điện thế hai cực nguồn lúc này là $U_{\text{mở}} = \mathcal{E} - 0 \cdot r = 12\text{ V}$ (đúng bằng suất điện động $\mathcal{E}$).
::
::step{number="2" title="Xét trường hợp khóa K đóng (mạch kín)"}
Điện trở mạch ngoài $R_N = R_1 + R_2 = 3 + 2 = 5\text{ }\Omega$.
Cường độ dòng điện mạch chính: $I = \frac{\mathcal{E}}{R_N + r} = \frac{12}{5 + 1} = 2\text{ A}$.
Số chỉ vôn kế khi $K$ đóng: $U_{\text{đóng}} = \mathcal{E} - I r = 12 - 2 \cdot 1 = 10\text{ V}$ (cũng bằng $I R_N = 2 \cdot 5 = 10\text{ V}$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho mạch điện gồm nguồn $(\mathcal{E} = 15\text{ V}, r = 1\text{ }\Omega)$ mắc với điện trở $R_0 = 1\text{ }\Omega$ nối tiếp một cụm song song gồm bóng đèn dây tóc Đ (ghi $12\text{ V} - 12\text{ W}$) và một biến trở $R_x$. Hỏi phải điều chỉnh biến trở $R_x$ đến giá trị bao nhiêu để bóng đèn sáng bình thường?

:::step-walkthrough
::step{number="1" title="Đọc thông số định mức của bóng đèn"}
Bóng đèn sáng bình thường khi hiệu điện thế đặt vào nó đúng bằng $U_{\text{đm}} = 12\text{ V}$ và dòng qua đèn bằng $I_{\text{đm}} = \frac{\mathcal{P}_{\text{đm}}}{U_{\text{đm}}} = \frac{12}{12} = 1\text{ A}$.
(Điện trở định mức của đèn là $R_{\text{đ}} = \frac{U_{\text{đm}}^2}{\mathcal{P}_{\text{đm}}} = 12\text{ }\Omega$).
::
::step{number="2" title="Tính dòng mạch chính và dòng qua biến trở"}
Vì hiệu điện thế trên cụm song song là $U_{\text{Đ}} = 12\text{ V}$, độ sụt áp trên hai phần nối tiếp $(R_0 + r)$ bắt buộc bằng $\mathcal{E} - U_{\text{Đ}} = 15 - 12 = 3\text{ V}$.
Suy ra dòng mạch chính là $I = \frac{3}{R_0 + r} = \frac{3}{1 + 1} = 1{,}5\text{ A}$.
Theo định luật nút, dòng rẽ qua biến trở là $I_x = I - I_{\text{Đ}} = 1{,}5 - 1 = 0{,}5\text{ A}$.
Vậy giá trị biến trở cần chỉnh là $R_x = \frac{U_{\text{Đ}}}{I_x} = \frac{12}{0{,}5} = 24\text{ }\Omega$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu mắc thêm 4 pin giống nhau nối tiếp mà lỡ lắp ngược 1 pin"}
Nếu bộ gồm 4 pin mỗi pin $(\mathcal{E}_0, r_0)$ mắc nối tiếp mà 1 pin quay ngược cực, thì pin ngược triệt tiêu 1 pin xuôi, nên suất điện động bộ nguồn chỉ còn $(3 - 1)\mathcal{E}_0 = 2\mathcal{E}_0$ (giảm đi $2\mathcal{E}_0$ chứ không phải $1\mathcal{E}_0$!), nhưng điện trở trong của cả 4 pin vẫn cộng dồn bằng $4r_0$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho mạch điện có nguồn $(\mathcal{E} = 12\text{ V}, r = 2\text{ }\Omega)$ mắc với mạch ngoài gồm $R_1 = 4\text{ }\Omega$ nối tiếp với $R_2 = 6\text{ }\Omega$. Mắc một tụ điện $C = 5\text{ }\mu\text{F}$ song song với $R_2$, đồng thời mắc thêm một nhánh gồm điện trở $R_3 = 6\text{ }\Omega$ nối tiếp khóa $K$ cũng song song với $R_2$. Tính điện tích trên tụ điện khi dòng điện đã ổn định trong hai trường hợp:
1) Khóa $K$ mở.
2) Khóa $K$ đóng.

:::method-compare
::method-tab{title="Góc nhìn 1: Giải mạch chính sau khi tách nhánh tụ"}
Trong chế độ một chiều ổn định, nhánh chứa tụ điện $C$ không có dòng điện chạy qua nên bỏ qua nhánh tụ khi tính $I$.
1) Khi $K$ mở, nhánh $R_3$ bị ngắt, mạch chỉ còn $R_1$ nối tiếp $R_2$:
$$I_1 = \frac{12}{2 + 4 + 6} = 1\text{ A}.$$
Hiệu điện thế hai đầu tụ đúng bằng hiệu điện thế hai đầu $R_2$: $U_C = U_2 = I_1 R_2 = 1 \cdot 6 = 6\text{ V}$.
Điện tích tụ: $Q_1 = C U_C = 5 \cdot 10^{-6} \cdot 6 = 30\text{ }\mu\text{C}$.
2) Khi $K$ đóng, $R_2$ mắc song song với $R_3$, điện trở cụm song song là $R_{23} = \frac{6 \cdot 6}{6 + 6} = 3\text{ }\Omega$.
Dòng mạch chính lúc này: $I_2 = \frac{12}{2 + 4 + 3} = \frac{4}{3}\text{ A}$.
Hiệu điện thế hai đầu tụ lúc sau: $U_C' = I_2 R_{23} = \frac{4}{3} \cdot 3 = 4\text{ V}$.
Điện tích tụ: $Q_2 = 5 \cdot 10^{-6} \cdot 4 = 20\text{ }\mu\text{C}$ (tụ đã phóng bớt $10\text{ }\mu\text{C}$ qua mạch).
::
::method-tab{title="Góc nhìn 2: Tỉ lệ cầu phân áp theo tổng trở nguồn"}
Coi $r + R_1 = 2 + 4 = 6\text{ }\Omega$ là một điện trở nội cụm phía trước, nối tiếp với cụm tải phía sau (nơi đặt tụ $C$):
- Khi $K$ mở: cụm tải là $R_2 = 6\text{ }\Omega$, chia đôi đúng $12\text{ V}$ với phần $(r + R_1) = 6\text{ }\Omega$, suy ra ngay $U_C = \frac{12}{2} = 6\text{ V} \Rightarrow Q_1 = 30\text{ }\mu\text{C}$.
- Khi $K$ đóng: cụm tải là $R_{23} = 3\text{ }\Omega$, chiếm tỉ lệ $\frac{3}{6 + 3} = \frac{1}{3}$ tổng trở toàn mạch, nên $U_C' = \frac{1}{3} \cdot 12 = 4\text{ V} \Rightarrow Q_2 = 20\text{ }\mu\text{C}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Công suất, hiệu suất và cực trị biến trở" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Nguồn điện sinh ra công suất tổng cộng $\mathcal{P}_{\text{nguồn}} = \mathcal{E} I$, nhưng một phần $\mathcal{P}_{\text{hao phí}} = I^2 r$ bị biến thành nhiệt làm nóng chính viên pin, chỉ còn phần $\mathcal{P}_{\text{ngoài}} = U I = I^2 R_N$ được đưa ra ngoài phục vụ thiết bị. Vì thế hiệu suất của nguồn là $H = \frac{\mathcal{P}_{\text{ngoài}}}{\mathcal{P}_{\text{nguồn}}} = \frac{U}{\mathcal{E}} = \frac{R_N}{R_N + r}$.

Tại sao công suất mạch ngoài không phải cứ tăng $R_N$ lên mãi là lớn mãi, hay giảm $R_N$ về $0$ là lớn nhất? Nếu $R_N$ quá lớn thì dòng $I$ nhỏ xíu; nếu $R_N$ quá nhỏ thì $U$ tụt xuống gần $0$. Hai xu hướng đối nghịch đó cân bằng hoàn hảo nhất ngay tại **$R_N = r$** (suy ra trực tiếp từ bất đẳng thức Cauchy trên mẫu số $\left(\sqrt{R_N} + \frac{r}{\sqrt{R_N}}\right)^2$). Đáng chú ý, tại điểm công suất cực đại này, một nửa năng lượng bị giữ lại đốt nóng chính nguồn điện nên hiệu suất chỉ đạt $H = 50\%$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một ấm điện có ghi $220\text{ V} - 1100\text{ W}$ được sử dụng đúng ở hiệu điện thế $220\text{ V}$ đều đặn mỗi ngày $15$ phút. Tính điện năng tiêu thụ của ấm trong $30$ ngày theo đơn vị $\text{kWh}$ và nhiệt lượng ấm tỏa ra trong mỗi giây.

:::step-walkthrough
::step{number="1" title="Đổi công suất sang kW và tổng thời gian sang giờ"}
Vì dùng đúng hiệu điện thế định mức nên công suất thực tế là $\mathcal{P} = 1100\text{ W} = 1{,}1\text{ kW}$.
Tổng thời gian sử dụng trong $30$ ngày: $t = 30 \cdot \frac{15}{60} = 7{,}5\text{ giờ}$.
::
::step{number="2" title="Tính điện năng kWh và nhiệt lượng mỗi giây"}
Điện năng tiêu thụ: $A = \mathcal{P} \cdot t = 1{,}1 \cdot 7{,}5 = 8{,}25\text{ kWh}$ (tức $8{,}25$ số điện).
Nhiệt lượng ấm tỏa ra trong mỗi giây đúng bằng công suất theo chuẩn SI: $Q = 1100 \cdot 1 = 1100\text{ J}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Mắc một biến trở $R$ trực tiếp vào hai cực của nguồn điện có $\mathcal{E} = 12\text{ V}$, $r = 2\text{ }\Omega$.
1) Tìm giá trị của $R$ để công suất tiêu thụ mạch ngoài đạt cực đại, tính công suất cực đại và hiệu suất của nguồn lúc đó.
2) Khi $R_1 = 1\text{ }\Omega$, công suất mạch ngoài là $16\text{ W}$. Hỏi còn một giá trị $R_2$ nào khác cũng cho đúng công suất $16\text{ W}$?

:::step-walkthrough
::step{number="1" title="Tìm công suất cực đại và hiệu suất tương ứng"}
Công suất mạch ngoài $\mathcal{P} = \frac{\mathcal{E}^2 R}{(R + r)^2} = \frac{\mathcal{E}^2}{\left(\sqrt{R} + \frac{r}{\sqrt{R}}\right)^2}$ đạt cực đại khi $R = r = 2\text{ }\Omega$.
Lúc đó $\mathcal{P}_{\max} = \frac{\mathcal{E}^2}{4r} = \frac{12^2}{4 \cdot 2} = 18\text{ W}$, và hiệu suất $H = \frac{R}{R + r} = \frac{2}{2 + 2} = 50\%$.
::
::step{number="2" title="Tìm giá trị R2 bằng định lí Viète"}
Biến đổi phương trình $\mathcal{P} = \frac{\mathcal{E}^2 R}{(R + r)^2} \Leftrightarrow R^2 + \left(2r - \frac{\mathcal{E}^2}{\mathcal{P}}\right)R + r^2 = 0$.
Theo định lí Viète, hai giá trị $R_1, R_2$ cho cùng công suất thỏa $R_1 R_2 = r^2$.
Thay số: $1 \cdot R_2 = 2^2 \Rightarrow R_2 = 4\text{ }\Omega$. (Thử lại: với $R_2 = 4\text{ }\Omega$, $I = \frac{12}{6} = 2\text{ A}$, $\mathcal{P} = 2^2 \cdot 4 = 16\text{ W}$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu mạch có thêm điện trở nối tiếp R0 = 3 ohm > r = 2 ohm"}
Nếu đề hỏi công suất **cả mạch ngoài** $(R_0 + R_x)$ cực đại, mà $R_0 = 3\text{ }\Omega$ đã lớn hơn $r = 2\text{ }\Omega$ sẵn rồi, thì không thể chỉnh $R_0 + R_x = r$ được nữa! Lúc đó hàm công suất giảm dần khi tăng $R_x \ge 0$, nên công suất đạt cực đại tại biên $R_x = 0$ chứ không dùng Cauchy.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho mạch điện kín gồm nguồn điện $(\mathcal{E} = 12\text{ V}, r = 1\text{ }\Omega)$. Mạch ngoài gồm một điện trở cố định $R_0 = 2\text{ }\Omega$ mắc nối tiếp với một cụm song song gồm điện trở $R_1 = 6\text{ }\Omega$ và biến trở $R_x$. Tìm giá trị của $R_x$ để công suất tiêu thụ trên **chính biến trở $R_x$** đạt cực đại và tính giá trị cực đại đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Biến đổi đại số trực tiếp và bất đẳng thức Cauchy"}
Gộp điện trở nhánh nối tiếp và nguồn: $R_{\text{nt}} = R_0 + r = 2 + 1 = 3\text{ }\Omega$.
Điện trở toàn mạch: $R_{\text{tm}} = 3 + \frac{6 R_x}{6 + R_x} = \frac{18 + 9 R_x}{6 + R_x}$.
Dòng mạch chính: $I = \frac{\mathcal{E}}{R_{\text{tm}}} = \frac{12(6 + R_x)}{18 + 9 R_x} = \frac{4(6 + R_x)}{6 + 3 R_x}$.
Hiệu điện thế hai đầu cụm song song (cũng là $U_x$):
$$U_x = I \cdot \frac{6 R_x}{6 + R_x} = \frac{24 R_x}{6 + 3 R_x} = \frac{8 R_x}{2 + R_x}.$$
Công suất trên riêng biến trở $R_x$:
$$\mathcal{P}_x = \frac{U_x^2}{R_x} = \frac{64 R_x}{(2 + R_x)^2} = \frac{64}{\left(\frac{2}{\sqrt{R_x}} + \sqrt{R_x}\right)^2}.$$
Theo bất đẳng thức Cauchy, $\frac{2}{\sqrt{R_x}} + \sqrt{R_x} \ge 2\sqrt{2}$. Dấu bằng xảy ra khi $\frac{2}{\sqrt{R_x}} = \sqrt{R_x} \Rightarrow R_x = 2\text{ }\Omega$.
Giá trị cực đại là $\mathcal{P}_{x\max} = \frac{64}{(2\sqrt{2})^2} = 8\text{ W}$.
::
::method-tab{title="Góc nhìn 2: Quy đổi phần còn lại thành một nguồn tương đương (Thévenin)"}
Tháo tạm biến trở $R_x$ khỏi hai nút $A, B$. Toàn bộ phần mạch còn lại gồm nguồn $(\mathcal{E} = 12\text{ V}, r = 1\text{ }\Omega)$, $R_0 = 2\text{ }\Omega$ và $R_1 = 6\text{ }\Omega$ hoạt động giống hệt một nguồn tương đương duy nhất $(\mathcal{E}_{\text{th}}, r_{\text{th}})$:
- Suất điện động hở mạch $U_{AB}$ (khi tháo $R_x$): mạch chỉ còn $R_0$ nối tiếp $R_1$, nên
$$\mathcal{E}_{\text{th}} = \mathcal{E} \cdot \frac{R_1}{R_1 + R_0 + r} = 12 \cdot \frac{6}{6 + 2 + 1} = 8\text{ V}.$$
- Điện trở trong tương đương $r_{\text{th}}$ (chập tắt suất điện động $\mathcal{E} = 0$, giữ lại $r$, nhìn từ $A, B$ thấy $R_1$ song song với $(R_0 + r)$):
$$r_{\text{th}} = \frac{R_1(R_0 + r)}{R_1 + R_0 + r} = \frac{6 \cdot 3}{6 + 3} = 2\text{ }\Omega.$$
Bây giờ chỉ còn $R_x$ nối thẳng với nguồn $(\mathcal{E}_{\text{th}} = 8\text{ V}, r_{\text{th}} = 2\text{ }\Omega)$, nên công suất trên $R_x$ cực đại ngay tại:
$$R_x = r_{\text{th}} = 2\text{ }\Omega, \qquad \mathcal{P}_{x\max} = \frac{\mathcal{E}_{\text{th}}^2}{4 r_{\text{th}}} = \frac{8^2}{4 \cdot 2} = 8\text{ W}.$$
::
:::

::casio-steps{model="fx-580VN X" title="Kiểm chứng nhanh đỉnh công suất bằng chế độ TABLE"}
Vào `MENU 8`, nhập $f(X) = \frac{64X}{(2+X)^2}$, thiết lập `Start = 0.5`, `End = 5`, `Step = 0.5`. Nhìn bảng giá trị thấy $f(X)$ tăng dần tới đỉnh đúng tại $X = 2$ cho $f(2) = 8$, rồi giảm dần về sau.
::

::::

::::problem-type-tab{title="Dạng 4: Thực hành đo suất điện động và điện trở trong qua đồ thị (U - I)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Không thể lấy đồng hồ vạn năng kẹp thẳng vào pin để đo trực tiếp điện trở trong $r$ nằm bên trong phản ứng hóa học của pin. Thay vào đó, trong bài thực hành bắt buộc của lớp 11, ta thay đổi biến trở để lấy nhiều cặp số $(I; U)$ rồi vẽ lên mặt phẳng tọa độ dựa theo phương trình đường thẳng:
$$U = \mathcal{E} - r \cdot I.$$
Trên đồ thị có trục tung là $U$ và trục hoành là $I$, phương trình này là một **đường thẳng dốc xuống** với hai ý nghĩa hình học cực đẹp:
- Nơi đường thẳng cắt trục tung ($I = 0$, mạch hở): tung độ gốc chính là **suất điện động $\mathcal{E}$**.
- Độ dốc của đường thẳng chính là **$-r$**: cứ tăng dòng $I$ thêm $1\text{ A}$ thì hiệu điện thế sụt xuống đúng $r$ vôn. Nếu kéo dài cắt trục hoành ($U = 0$), hoành độ giao điểm là dòng đoản mạch $I_{\text{đm}} = \frac{\mathcal{E}}{r}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Từ số liệu thực hành đo suất điện động và điện trở trong của một viên pin tiểu, học sinh vẽ được đường thẳng biểu diễn sự phụ thuộc của hiệu điện thế $U$ hai cực pin theo cường độ dòng điện $I$. Đường thẳng này cắt trục tung ($I = 0$) tại $U = 1{,}50\text{ V}$ và nếu kéo dài sẽ cắt trục hoành ($U = 0$) tại $I = 3{,}0\text{ A}$. Hãy đọc suất điện động $\mathcal{E}$ và tính điện trở trong $r$ của viên pin.

:::step-walkthrough
::step{number="1" title="Đọc suất điện động tại giao điểm trục tung"}
Khi $I = 0$, phương trình $U = \mathcal{E} - Ir$ cho $U = \mathcal{E}$. Vậy $\mathcal{E} = 1{,}50\text{ V}$.
::
::step{number="2" title="Tính điện trở trong từ giao điểm trục hoành"}
Khi $U = 0$, ta có $0 = \mathcal{E} - I_{\text{đm}} r \Rightarrow r = \frac{\mathcal{E}}{I_{\text{đm}}} = \frac{1{,}50}{3{,}0} = 0{,}5\text{ }\Omega$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong một thí nghiệm đo $(\mathcal{E}, r)$ của một nguồn điện, đường thẳng thực nghiệm $(U - I)$ đi qua hai điểm rõ nét trên lưới tọa độ là $(I_1 = 0{,}4\text{ A}; U_1 = 2{,}8\text{ V})$ và $(I_2 = 1{,}0\text{ A}; U_2 = 2{,}5\text{ V})$. Hãy tính suất điện động $\mathcal{E}$, điện trở trong $r$ và cường độ dòng điện đoản mạch của nguồn.

:::step-walkthrough
::step{number="1" title="Tính điện trở trong từ độ dốc giữa hai điểm đo"}
Lấy hiệu phương trình $U_1 = \mathcal{E} - I_1 r$ và $U_2 = \mathcal{E} - I_2 r$ để khử $\mathcal{E}$:
$$r = \frac{U_1 - U_2}{I_2 - I_1} = \frac{2{,}8 - 2{,}5}{1{,}0 - 0{,}4} = \frac{0{,}3}{0{,}6} = 0{,}5\text{ }\Omega.$$
::
::step{number="2" title="Thay ngược tìm suất điện động và dòng đoản mạch"}
Suất điện động của nguồn: $\mathcal{E} = U_1 + I_1 r = 2{,}8 + 0{,}4 \cdot 0{,}5 = 3{,}0\text{ V}$.
Cường độ dòng đoản mạch (khi nối tắt hai cực bằng dây có điện trở bằng $0$):
$$I_{\text{đm}} = \frac{\mathcal{E}}{r} = \frac{3{,}0}{0{,}5} = 6{,}0\text{ A}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao trong thực tế luôn mắc thêm điện trở bảo vệ R0?"}
Nếu chỉ nối trực tiếp pin với biến trở, khi học sinh vô tình kéo biến trở về gần $0\text{ }\Omega$ thì dòng đoản mạch $6{,}0\text{ A}$ sẽ vọt lên làm nóng chảy pin và cháy cầu chì của ampe kế. Điện trở bảo vệ $R_0$ mắc nối tiếp với biến trở đóng vai trò chốt chặn an toàn để dòng không bao giờ vượt quá ngưỡng nguy hiểm.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một nhóm học sinh lắp mạch đo nguồn điện có thông số thực $\mathcal{E} = 3{,}0\text{ V}$, $r = 0{,}6\text{ }\Omega$, mắc nối tiếp điện trở bảo vệ $R_0 = 1{,}0\text{ }\Omega$ và biến trở $R_x$. Tuy nhiên, ampe kế có điện trở đáng kể $R_A = 0{,}2\text{ }\Omega$ lại được mắc nằm giữa cực dương pin và chốt dương của vôn kế lí tưởng (tức vôn kế đo điện áp sau khi dòng đã đi qua ampe kế).
1) Viết biểu thức liên hệ giữa số chỉ vôn kế $U_V$ và số chỉ ampe kế $I$. Nếu nhóm học sinh vẽ đồ thị $(U_V - I)$ và lấy độ dốc làm điện trở trong thì giá trị $r_{\text{đo}}$ bị sai lệch thế nào so với $r$ thật?
2) Tính cường độ dòng điện lớn nhất có thể chạy qua ampe kế khi kéo con chạy biến trở về $R_x = 0$.

:::method-compare
::method-tab{title="Góc nhìn 1: Định luật Ohm cho cụm nguồn kèm ampe kế"}
1) Vì ampe kế nằm chung nhánh phía trong hai chốt đo của vôn kế, vôn kế không đo hiệu điện thế hai cực pin nữa mà đo hiệu điện thế sau cả nguồn lẫn ampe kế:
$$U_V = \mathcal{E} - I(r + R_A) = 3{,}0 - (0{,}6 + 0{,}2)I = 3{,}0 - 0{,}8I.$$
Khi vẽ đường thẳng $U_V$ theo $I$:
- Tung độ gốc ($I = 0$) vẫn cho đúng suất điện động thật $\mathcal{E}_{\text{đo}} = 3{,}0\text{ V}$ (vì vôn kế lí tưởng không tiêu thụ dòng lúc hở mạch).
- Độ dốc lại cho ra $r_{\text{đo}} = r + R_A = 0{,}8\text{ }\Omega$, lớn hơn giá trị thật $0{,}2\text{ }\Omega$ (sai số hệ thống dương).
2) Khi kéo biến trở về $R_x = 0$, tổng trở toàn mạch còn $(r + R_A + R_0) = 0{,}6 + 0{,}2 + 1{,}0 = 1{,}8\text{ }\Omega$, nên dòng cực đại được giới hạn an toàn ở mức:
$$I_{\max} = \frac{3{,}0}{1{,}8} = \frac{5}{3} \approx 1{,}67\text{ A}.$$
::
::method-tab{title="Góc nhìn 2: Đối chiếu với cách mắc vôn kế sát hai cực pin"}
Nếu muốn đo đúng $r = 0{,}6\text{ }\Omega$ không bị cộng thêm $R_A$, ta phải chuyển chốt vôn kế ra kẹp sát ngay hai cực pin (nằm trước ampe kế). Khi đó $U_V = \mathcal{E} - I_{\text{pin}} r$.
Tuy nhiên cách mắc sát hai cực lại có nhược điểm khác nếu vôn kế không lí tưởng ($R_V$ hữu hạn): dòng qua ampe kế không còn bằng toàn bộ dòng qua pin nữa ($I_A = I_{\text{pin}} - I_V$), làm giá trị đo bị lệch nhẹ về phía âm. So sánh hai sơ đồ mắc mạch này giúp em giải quyết gọn mọi câu Đúng/Sai về sai số thực nghiệm.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Mạch điện một chiều rất rõ ràng về logic, nhưng chỉ cần đọc nhầm một trục đồ thị hay đổi thiếu một lũy thừa của $\text{mm}^2$ là kết quả sẽ lệch đi hàng nghìn lần. Em hãy kiểm tra bốn điểm dễ vướng dưới đây.

::trap-alert{title="Vướng 1: Đọc nhầm trục hoành và trục tung trên đồ thị vôn-ampe"}
Nếu trục tung là $I$ và trục hoành là $U$, độ dốc $\tan\alpha = \frac{I}{U} = \frac{1}{R}$, nên đường càng **dốc đứng** thì điện trở càng **nhỏ**. Ngược lại nếu trục tung là $U$ và trục hoành là $I$, độ dốc $\tan\alpha = \frac{U}{I} = R$, đường càng dốc đứng thì điện trở mới càng **lớn**. Luôn nhìn kỹ tên hai trục trước khi so sánh điện trở hai dây dẫn!
::

::trap-alert{title="Vướng 2: Nhầm hiệu điện thế mạch ngoài U với suất điện động E"}
Khi mạch đang đóng có dòng $I > 0$, hiệu điện thế đo ở hai cực nguồn luôn nhỏ hơn suất điện động ($U = \mathcal{E} - I r < \mathcal{E}$). Chỉ khi mạch ngoài hở ($I = 0$) thì vôn kế lí tưởng mới chỉ đúng $\mathcal{E}$. Và khi mạch ngoài đạt công suất cực đại ($R_N = r$), hiệu suất nguồn chỉ là $H = 50\%$, không phải $100\%$.
::

::trap-alert{title="Vướng 3: Nhầm chiều biến đổi của nhiệt điện trở NTC và lỗi đổi mm2 sang m2"}
Kim loại nóng lên thì điện trở tăng, nhưng nhiệt điện trở NTC (chất bán dẫn) nóng lên thì điện trở **giảm mạnh**! Trong mạch phân áp nối tiếp gồm NTC và điện trở cố định $R_0$, khi nhiệt độ tăng thì $R_{\text{NTC}}$ giảm $\to$ dòng $I$ tăng $\to$ $U_{R_0}$ tăng còn $U_{\text{NTC}}$ giảm. Ngoài ra khi tính $v = \frac{I}{S n |e|}$, nhớ $1\text{ mm}^2 = 10^{-6}\text{ m}^2$ (rất nhiều bạn đổi nhầm thành $10^{-3}\text{ m}^2$).
::

::trap-alert{title="Vướng 4: Quên kiểm tra điều kiện R0 > r trong bài cực trị công suất"}
Công thức kinh điển $\mathcal{P}_{\max} = \frac{\mathcal{E}^2}{4r}$ chỉ dùng được khi điện trở mạch ngoài $R_N$ có thể chỉnh xuống bằng đúng $r$. Nếu mạch ngoài đã có sẵn điện trở cố định $R_0 > r$ mắc nối tiếp với biến trở $R_x$, không bao giờ có chuyện $R_0 + R_x = r$ được; lúc đó công suất cả mạch ngoài cực đại ngay tại biên $R_x = 0$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp đặc tả kỹ thuật, cấu trúc ma trận và lưu ý hiển thị dành cho đội ngũ Ahademy ở Chương 4:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM đối chiếu công thức ghép nối tiếp và song song của điện trở so với tụ điện, bảng thông số linh kiện, các khối `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`, `::casio-steps`) và `StemMarkdownRenderer` (hỗ trợ `\Omega`, `\rho`, `\Delta q`, lưu ý bảo đảm render ổn định ký hiệu `\mathcal{E}` và `\mathcal{P}`). `math-2d` vẽ được đường thẳng $U = \mathcal{E} - Ir$ tĩnh nhưng chưa vẽ được sơ đồ mạch điện chuẩn IEC.
- **Khối fence mới đề xuất `physics-circuit` (P0, dùng chung cho Điện học 11 và Cảm ứng điện từ 12):** Vẽ sơ đồ mạch điện chuẩn IEC (nguồn $(\mathcal{E}, r)$, điện trở, biến trở con chạy, đèn, NTC, tụ điện, khóa $K$, ampe kế $A$, vôn kế $V$), có chế độ tô màu nút đồng thế và mũi tên chiều dòng điện từng nhánh.

````markdown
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
````

- **Các khối bổ sung:** Khối `::experiment-lab-card` (P0) cho bài thực hành đo $\mathcal{E}$ và $r$ theo 2 phương án mắc vôn kế kèm phân tích sai số hệ thống; `ExperimentDataLabManipulative` (P1) cho phép kéo con chạy biến trở ảo ghi 5 cặp $(I, U)$ và khớp đường thẳng đọc $\mathcal{E}, r$.

### Mẫu trình bày và liên kết đề thi

- **Mẫu trình bày trực quan:** Quy trình vẽ lại mạch (Redrawing Circuit) bằng cách tô màu các nút đồng thế; thẻ song sánh 4 đường $(I - U)$ (điện trở thuần, đèn sợi đốt, NTC ở 2 nhiệt độ, LDR khi sáng và tối); sơ đồ 3 khung cho bài thực hành đo $\mathcal{E}, r$ (mạch điện, bảng số liệu, đồ thị); cầu nối thẳng sang định luật Joule-Lenz $Q = \mathcal{P}t$ dùng trong nhiệt lượng kế điện Vật lí 12 Chương 1.

| Kỳ thi | Dạng bài trọng tâm | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 điểm) | Đồ thị $(U - I)$ đo $\mathcal{E}, r$, công suất và nhiệt lượng $Q = UIt$, mạch điện có biến trở | NB đến VDC | Nhiệt lượng kế điện (Vật lí 12 Chương 1) và mạch khung dây cảm ứng điện từ (Chương 3) |
| ĐGNL HSA, V-ACT, TSA | Mạch cảm biến NTC/LDR, đọc đường cong $(I - U)$ phi tuyến của đèn/diode, hóa đơn tiền điện bậc thang | TH đến VDC | Ứng dụng mạch điều khiển tự động và an toàn điện |

- **Khung sinh đề 4 nhóm bài tập tương tự:**
  - **Nhóm A (NB, 4 câu):** Bản chất dòng điện kim loại, công thức tốc độ trôi $I = Snve$, định nghĩa $\mathcal{E}, r$, đặc điểm NTC/LDR, năng lượng và công suất điện.
  - **Nhóm B (TH, 5 câu):** Tính tốc độ trôi trong dây đồng, đọc $R$ từ đồ thị $(I - U)$, giải mạch kín hỗn hợp 3 điện trở, tính tiền điện sinh hoạt, đọc $\mathcal{E}, r$ từ đồ thị $(U - I)$.
  - **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai):** Bài thực hành đo $\mathcal{E}, r$ của pin cũ/pin mới qua đồ thị $(U - I)$ kèm vai trò điện trở bảo vệ $R_0$ và sai số ampe kế; bài mạch phân áp cảm biến NTC/LDR tự động bật đèn/còi.
  - **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn):** Cực trị công suất trên biến trở nhánh (Cauchy hoặc Thévenin), mạch điện có tụ điện ổn định khi đóng/mở khóa $K$, bài toán hai giá trị $R_1, R_2$ cùng công suất.

### Điểm mù kỹ thuật cần lưu ý

1. **Vai trò điện trở bảo vệ $R_0$ và hai kiểu mắc vôn kế trong bài thực hành đo $\mathcal{E}, r$:** Cần làm rõ $R_0$ giúp tránh đoản mạch khi kéo biến trở về $0$, và nếu ampe kế mắc giữa pin với vôn kế thì độ dốc đo được là $r + R_A$.
2. **Định lí Kirchhoff và vôn kế thực cho nhóm HSG/TSA:** Cần có thẻ mở rộng ngắn hướng dẫn quy tắc nút, quy tắc vòng khi gặp hai nguồn mắc đối nhau trên hai nhánh song song hoặc vôn kế có điện trở hữu hạn $R_V$.
3. **An toàn điện gia đình thực tế Việt Nam:** Giải thích cơ chế đoản mạch, vai trò cầu chì và aptomat (CB), lý do tránh cắm nhiều thiết bị công suất lớn (bếp từ, ấm siêu tốc) vào cùng một ổ cắm dây mảnh.
4. **Phân biệt nhất quán ký hiệu $\mathcal{E}$ và $E$:** Chương 3 dùng $E$ cho cường độ điện trường ($\text{V/m}$), Chương 4 phải dùng thống nhất $\mathcal{E}$ cho suất điện động ($\text{V}$) trên toàn hệ thống Ahademy để học sinh không nhầm lẫn.
5. **Khả năng đọc sơ đồ mạch điện trên màn hình 375px:** Các mạch cầu hoặc mạch 5 điện trở xếp ngang dễ bị thu nhỏ chữ $R_1, R_2, R_3$; `physics-circuit` cần hỗ trợ chạm vào từng linh kiện để hiện tooltip thông số và nút phóng to toàn màn hình.
